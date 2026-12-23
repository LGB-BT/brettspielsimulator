import {
  applyEntry,
  checkManifestReferences,
  createSecureRandom,
  EngineError,
  execute,
  setNotes,
  validateDocument,
  type ActionLogEntry,
  type GameCommand,
  type GameState,
  type Note,
  type SeatPrivateState,
  type TableState,
} from '../engine/index.ts'
import type { ConnectProblem, Link } from './link.ts'
import { protocolVersion, readHostMessage, type GuestMessage, type HostMessage, type Invitation, type SharedTable, type TableAction } from './protocol.ts'
import { pointerMs } from './table-host.ts'
import type { Pointer, Room, TransportAdapter, TransportListener } from './transport.ts'

/** Startet einen Verbindungsversuch zum Tisch und liefert eine Funktion zum Abbrechen. */
export type Connect = (events: { onOpen(link: Link): void; onFail(problem: ConnectProblem): void }) => () => void

/** Wo man gerade steht, von der Einladung bis zum Platz. */
export type Phase =
  | { kind: 'connecting' }
  /** Gastgeber und Gast benutzen verschiedene Fassungen der Seite. */
  | { kind: 'outdated' }
  | { kind: 'invited'; invitation: Invitation }
  | { kind: 'seated'; table: SharedTable }

interface Pending {
  requestId: string
  action: TableAction
  isPredicted: boolean
  /** Der Zug ist angekommen, nur die Antwort fehlt noch. */
  isApplied: boolean
  resolve(): void
  reject(error: Error): void
}

/** Diese Züge brauchen weder Zufall noch Geheimnisse. Ihr Ergebnis lässt sich sofort zeigen. */
const predictable = new Set<GameCommand['type']>(['MOVE_PIECE', 'UPDATE_COUNTER', 'SET_STATUS_TOKEN', 'MOVE_STATUS_TOKEN', 'SET_PHASE'])
const random = createSecureRandom()

interface Timing {
  /** Pausen vor dem nächsten Verbindungsversuch. Die letzte wiederholt sich. */
  retryMs: readonly number[]
  pingMs: number
  /** Ohne Antwort gilt die Verbindung nach dieser Zeit als tot. */
  silenceMs: number
  notesMs: number
}
const defaultTiming: Timing = { retryMs: [1000, 3000, 6000, 10_000], pingMs: 5000, silenceMs: 16_000, notesMs: 800 }

/**
 * Ein Platz an einem gemeinsamen Tisch, beim Gast wie beim Gastgeber.
 *
 * Der Tisch beim Gastgeber entscheidet. confirmed ist sein letzter bekannter Stand; eigene Züge,
 * die noch unterwegs sind, werden darauf vorgerechnet, damit sich alles direkt anfühlt. Reißt die
 * Verbindung ab, baut der Client sie neu auf und lässt sich den ganzen Stand schicken.
 */
export class TableClient implements TransportAdapter {
  readonly kind = 'live'
  readonly code: string
  /** Letzter gescheiterter Versuch, null bei bestehender Verbindung. */
  problem: ConnectProblem | null = null
  phase: Phase = { kind: 'connecting' }
  private readonly connectTo: Connect
  private readonly token: string
  private readonly isHost: boolean
  private readonly timing: Timing
  private readonly watchers = new Set<() => void>()
  private listener: TransportListener | null = null
  private confirmed: GameState | null = null
  /** null, bis sie zum ersten Mal vom Tisch kommen. Danach gilt die eigene Fassung. */
  private notes: Note[] | null = null
  private hasUnsentNotes = false
  private pending: Pending[] = []
  private link: Link | null = null
  private isReachable = false
  /** Seit dem letzten hello kam schon eine Antwort. */
  private isSynced = false
  private isClosed = false
  private attempts = 0
  private lastSeen = 0
  private cancel: (() => void) | null = null
  private retryTimer: ReturnType<typeof setTimeout> | undefined
  private notesTimer: ReturnType<typeof setTimeout> | undefined
  private pointerTimer: ReturnType<typeof setTimeout> | undefined
  private nextPointer: Pointer | null = null
  private readonly heartbeat: ReturnType<typeof setInterval>

  constructor(code: string, token: string, connect: Connect, { isHost = false, ...timing }: Partial<Timing> & { isHost?: boolean } = {}) {
    this.code = code
    this.token = token
    this.connectTo = connect
    this.isHost = isHost
    this.timing = { ...defaultTiming, ...timing }
    this.heartbeat = setInterval(() => this.beat(), this.timing.pingMs)
    this.open()
  }

  // --- Verbindung ---

  private open() {
    this.cancel = this.connectTo({
      onOpen: (link) => {
        this.cancel = null
        this.link = link
        this.attempts = 0
        this.problem = null
        this.lastSeen = Date.now()
        link.listen({
          onMessage: (data) => {
            this.lastSeen = Date.now()
            const message = readHostMessage(data)
            if (message && this.link === link) this.receive(message)
          },
          onClose: () => this.lost(link),
        })
        this.post({ type: 'hello', version: protocolVersion, token: this.token })
      },
      onFail: (problem) => {
        this.cancel = null
        this.problem = problem
        this.retry()
        this.changed()
      },
    })
  }

  private lost(link: Link) {
    if (this.link !== link || this.isClosed) return
    this.link = null
    this.retry()
    this.changed()
  }

  private retry() {
    if (this.isClosed) return
    const { retryMs } = this.timing
    const delay = retryMs[Math.min(this.attempts++, retryMs.length - 1)]
    clearTimeout(this.retryTimer)
    this.retryTimer = setTimeout(() => this.open(), delay)
  }

  /** Sofort neu versuchen, etwa auf Knopfdruck oder wenn der Tab wieder sichtbar wird. */
  wake() {
    if (this.link) return this.beat()
    if (this.isClosed || this.cancel) return
    clearTimeout(this.retryTimer)
    this.attempts = 0
    this.open()
  }

  private beat() {
    const { link } = this
    if (!link || this.isHost) return
    if (Date.now() - this.lastSeen > this.timing.silenceMs) {
      link.close()
      this.lost(link)
    } else this.post({ type: 'ping' })
  }

  /** Gastgeber: Können andere den Tisch gerade finden? */
  setReachable(isReachable: boolean) {
    this.isReachable = isReachable
    this.changed()
  }

  close() {
    if (this.isClosed) return
    this.flushNotes()
    this.isClosed = true
    clearInterval(this.heartbeat)
    clearTimeout(this.retryTimer)
    clearTimeout(this.pointerTimer)
    this.cancel?.()
    this.link?.close()
    this.link = null
    this.listener = null
    this.watchers.clear()
    for (const { reject } of this.pending.splice(0)) reject(new EngineError('NOT_ALLOWED', 'Du hast den Tisch verlassen.'))
  }

  // --- Für die Oberfläche ---

  get isConnected(): boolean {
    return this.link !== null && (!this.isHost || this.isReachable)
  }

  /** Meldet jede Änderung an phase, problem und Verbindung. */
  watch(watcher: () => void): () => void {
    this.watchers.add(watcher)
    return () => this.watchers.delete(watcher)
  }

  /** Beitreten, gehen, freigeben oder beginnen. Wird abgelehnt, wenn der Gastgeber Nein sagt. */
  request(action: TableAction, isPredicted = false): Promise<void> {
    if (!this.link) return Promise.reject(new EngineError('NOT_ALLOWED', unreachable))
    return new Promise<void>((resolve, reject) => {
      const request: Pending = { requestId: crypto.randomUUID(), action, isPredicted, isApplied: false, resolve, reject }
      this.pending.push(request)
      this.submit(request)
      if (action.type === 'command') this.emit()
    })
  }

  release(seatId: string): Promise<void> {
    return this.request({ type: 'release', seatId })
  }

  // --- TransportAdapter ---

  get seatId(): string {
    if (this.phase.kind !== 'seated') throw new Error('Noch kein Platz am Tisch.')
    return this.phase.table.seatId
  }

  get state(): GameState {
    let state = this.confirmed
    if (!state) throw new Error('Die Runde hat noch nicht begonnen.')
    for (const { action, isPredicted, isApplied } of this.pending) {
      if (!isPredicted || isApplied || action.type !== 'command') continue
      try {
        state = this.predict(state, action.command)
      } catch {
        // Inzwischen nicht mehr möglich. Der Gastgeber lehnt den Zug ebenfalls ab.
      }
    }
    const seat = { ...state.seats[this.seatId]!, notes: this.notes ?? [] }
    return { ...state, seats: { [this.seatId]: seat } }
  }

  connect(listener: TransportListener): () => void {
    this.listener = listener
    listener.onRoom?.(this.room())
    return () => {
      if (this.listener === listener) this.listener = null
    }
  }

  send(command: GameCommand): Promise<void> {
    // Ohne Verbindung wäre offen, ob der Zug später noch passt.
    if (!this.link) throw new EngineError('NOT_ALLOWED', unreachable)
    const isPredicted = predictable.has(command.type)
    if (isPredicted) this.predict(this.state, command) // wirft bei unzulässigen Zügen
    return this.request({ type: 'command', command, revision: this.confirmed!.table.revision }, isPredicted)
  }

  saveNotes(seatId: string, notes: Note[]) {
    this.notes = setNotes(this.state, seatId, notes).seats[seatId]!.notes
    this.hasUnsentNotes = true
    this.emit()
    clearTimeout(this.notesTimer)
    this.notesTimer = setTimeout(() => this.flushNotes(), this.timing.notesMs)
  }

  private flushNotes() {
    clearTimeout(this.notesTimer)
    if (!this.hasUnsentNotes || !this.notes || !this.link) return
    this.hasUnsentNotes = false
    this.post({ type: 'notes', notes: this.notes })
  }

  movePointer(pointer: Pointer) {
    this.nextPointer = pointer
    if (this.pointerTimer !== undefined) return
    const flush = () => {
      this.pointerTimer = undefined
      const { link, nextPointer } = this
      // Allein am Tisch sieht niemand den Zeiger.
      if (!link || !nextPointer || this.room().presentSeatIds.length < 2) return
      this.nextPointer = null
      this.post({ type: 'pointer', pointer: nextPointer })
      this.pointerTimer = setTimeout(flush, pointerMs(link))
    }
    flush()
  }

  // --- Nachrichten vom Tisch ---

  private receive(message: HostMessage) {
    switch (message.type) {
      case 'outdated':
        this.phase = { kind: 'outdated' }
        return this.changed()
      case 'invitation':
        if (this.phase.kind === 'seated') this.confirmed = this.notes = null
        this.phase = { kind: 'invited', invitation: message.invitation }
        this.resubmit()
        this.changed()
        return this.listener?.onClosed?.('Dein Platz wurde freigegeben. Über den Link kannst du einen freien Platz nehmen.')
      case 'table':
        return this.receiveTable(message.table)
      case 'step':
        return this.receiveStep(message.requestId, message.entry, message.seat)
      case 'present':
        if (this.phase.kind !== 'seated') return
        this.phase = { kind: 'seated', table: { ...this.phase.table, presentSeatIds: message.seatIds } }
        return this.changed()
      case 'pointers':
        for (const [seatId, pointer] of Object.entries(message.pointers)) this.listener?.onPointer?.(seatId, pointer)
        return
      case 'answer': {
        const request = this.pending.find(({ requestId }) => requestId === message.requestId)
        if (!request) return
        this.pending = this.pending.filter((other) => other !== request)
        if (message.error === null) request.resolve()
        else request.reject(new EngineError('NOT_ALLOWED', message.error))
        if (request.action.type === 'command') this.emit()
        return
      }
      case 'pong':
    }
  }

  private receiveTable(table: SharedTable) {
    const isKnown = this.phase.kind === 'seated' && this.phase.table.seatId === table.seatId
    try {
      // Der Gastgeber könnte alles schicken. Ungeprüftes kommt nicht an den Tisch.
      if (!isKnown && (validateDocument('manifest', table.manifest).length > 0 || checkManifestReferences(table.manifest).length > 0)) invalidState()
      this.confirmed = table.state && table.seat ? toGameState(table.state, table.seat, table.seatId) : null
    } catch (error) {
      console.error(error)
      this.link?.close() // Beim nächsten Aufbau kommt der Stand noch einmal.
      return
    }
    if (!isKnown || this.notes === null) this.notes = table.seat?.notes ?? null
    this.phase = { kind: 'seated', table }
    this.resubmit()
    this.flushNotes()
    if (this.confirmed) this.emit()
    this.changed()
  }

  private receiveStep(requestId: string, entry: ActionLogEntry, seat: SeatPrivateState) {
    if (!this.confirmed) return
    try {
      const { table } = this.confirmed
      if (validateDocument('tableState', { ...table, actionLog: [entry] }).length > 0) invalidState()
      const next = applyEntry(table, entry)
      this.confirmed = toGameState(next, seat, this.seatId, [entry])
    } catch {
      // Passt nicht zum eigenen Stand: alles neu schicken lassen.
      return this.post({ type: 'hello', version: protocolVersion, token: this.token })
    }
    for (const request of this.pending) if (request.requestId === requestId) request.isApplied = true
    this.emit()
  }

  // --- Hilfen ---

  /** Anfragen, die beim Abbruch unterwegs waren. Schon ausgeführte erkennt der Gastgeber an der requestId. */
  private resubmit() {
    if (this.isSynced) return
    this.isSynced = true
    for (const request of this.pending) this.submit(request)
  }

  private submit({ requestId, action }: Pending) {
    this.post({ type: 'request', requestId, action })
  }

  private post(message: GuestMessage) {
    if (message.type === 'hello') this.isSynced = false
    this.link?.send(message)
  }

  private predict(state: GameState, command: GameCommand): GameState {
    return execute(state, command, { manifest: this.sharedTable().manifest, seatId: this.seatId, now: new Date().toISOString(), random })
  }

  private sharedTable(): SharedTable {
    if (this.phase.kind !== 'seated') throw new Error('Noch kein Platz am Tisch.')
    return this.phase.table
  }

  private room(): Room {
    const { members, presentSeatIds } = this.sharedTable()
    return {
      code: this.code,
      isHost: this.isHost,
      members,
      presentSeatIds: this.link ? presentSeatIds : [],
      isConnected: this.isConnected,
      isWaiting: this.pending.some(({ action, isPredicted, isApplied }) => action.type === 'command' && !isPredicted && !isApplied),
    }
  }

  private emit() {
    if (!this.listener || !this.confirmed) return
    this.listener.onState(this.state)
    this.listener.onRoom?.(this.room())
  }

  private changed() {
    if (this.listener && this.phase.kind === 'seated') this.listener.onRoom?.(this.room())
    for (const watcher of [...this.watchers]) watcher()
  }
}

const unreachable = 'Gerade besteht keine Verbindung zum Tisch. Es geht weiter, sobald sie wieder da ist.'

/**
 * Spielstand, soweit ihn dieser Platz kennt: fremde Hände fehlen, der Teil für die Stapel bleibt leer.
 * unchecked nennt die Schritte, die noch nicht geprüft sind. Wirft, wenn etwas nicht zusammenpasst.
 */
function toGameState(table: TableState, seat: SeatPrivateState, seatId: string, unchecked = table.actionLog): GameState {
  const isValid = validateDocument('tableState', { ...table, actionLog: unchecked }).length === 0 && validateDocument('privateState', seat).length === 0
  if (!isValid || seat.seatId !== seatId || seat.revision !== table.revision) invalidState()
  if (table.actionLog.length !== table.revision || table.actionLog.some(({ seq }, i) => seq !== i + 1)) invalidState()
  return {
    table,
    seats: { [seatId]: seat },
    server: { schemaVersion: 1, scope: 'server', tableId: table.tableId, revision: table.revision, piles: {}, knownObjects: {}, actionLog: [] },
  }
}

function invalidState(): never {
  throw new EngineError('INVALID_COMMAND', 'Der Spielstand vom Gastgeber ist unvollständig oder beschädigt.')
}
