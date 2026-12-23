import {
  createGame,
  createSecureRandom,
  EngineError,
  execute,
  setNotes,
  type GameManifest,
  type GameState,
  type Random,
} from '../engine/index.ts'
import type { Link } from './link.ts'
import { protocolVersion, readGuestMessage, type GuestMessage, type HostMessage, type Invitation, type TableAction } from './protocol.ts'
import type { Pointer } from './transport.ts'

/** Ein Tisch, wie ihn der Browser des Gastgebers speichert. Enthält alle Geheimnisse. */
export interface HostedTable {
  code: string
  manifest: GameManifest
  scenarioId: string
  hostSeatId: string
  /** token ist der Schlüssel eines Gasts zu seinem Platz. Er steht nie im Spielstand. */
  members: { seatId: string; playerId: string; displayName: string; token: string | null }[]
  /** null, solange die Runde nicht begonnen hat. */
  state: GameState | null
  /** Zuletzt ausgeführte Züge. Fragt ein Gast nach einer Unterbrechung noch einmal, zählt sein Zug nicht doppelt. */
  recentRequests: string[]
  updatedAt: string
}

export interface TableHostOptions {
  save(table: HostedTable): void
  now?: () => string
  random?: Random
  /** Ohne Lebenszeichen gilt ein Gast nach dieser Zeit als weg. */
  silenceMs?: number
}

interface Guest {
  link: Link
  isHost: boolean
  token: string | null
  lastSeen: number
  /** Zeiger, die noch nicht verschickt sind. */
  pointers: Record<string, Pointer>
  pointerTimer: ReturnType<typeof setTimeout> | undefined
}

/** Pausen zwischen zwei Zeigern: direkt und über fremde Server. */
export const pointerMs = (link: Link) => (link.isRelayed ? 500 : 80)
const maxGuests = 40
const maxRecentRequests = 50

/**
 * Der Tisch im Browser des Gastgebers. Hier läuft die Engine, hier wird gemischt und gewürfelt.
 *
 * Jeder Gast bekommt nur den öffentlichen Stand und seinen eigenen Platz. Das gilt auch für den
 * Gastgeber selbst: Er sitzt über eine Strecke im selben Browser an seinem Tisch.
 */
export class TableHost {
  private table: HostedTable
  private readonly guests = new Set<Guest>()
  private readonly save: TableHostOptions['save']
  private readonly now: () => string
  private readonly random: Random
  private readonly sweeper: ReturnType<typeof setInterval>

  constructor(table: HostedTable, { save, now = () => new Date().toISOString(), random = createSecureRandom(), silenceMs = 40_000 }: TableHostOptions) {
    this.table = table
    this.save = save
    this.now = now
    this.random = random
    this.sweeper = setInterval(() => {
      for (const { link, isHost, lastSeen } of this.guests) if (!isHost && Date.now() - lastSeen > silenceMs) link.close()
    }, silenceMs / 4)
  }

  /** isHost: Strecke zum eigenen Platz in diesem Browser. */
  attach(link: Link, isHost = false) {
    if (this.guests.size >= maxGuests) return link.close()
    const guest: Guest = { link, isHost, token: null, lastSeen: Date.now(), pointers: {}, pointerTimer: undefined }
    this.guests.add(guest)
    link.listen({
      onMessage: (data) => {
        guest.lastSeen = Date.now()
        const message = readGuestMessage(data)
        if (message) this.receive(guest, message)
      },
      onClose: () => {
        clearTimeout(guest.pointerTimer)
        if (this.guests.delete(guest)) this.sendPresent()
      },
    })
  }

  close() {
    clearInterval(this.sweeper)
    for (const { link } of this.guests) link.close()
  }

  private receive(guest: Guest, message: GuestMessage) {
    switch (message.type) {
      case 'hello':
        if (message.version !== protocolVersion) return this.send(guest, { type: 'outdated' })
        // Zu kurze Token ließen sich raten.
        guest.token = message.token.length >= 32 ? message.token : null
        this.greet(guest)
        return this.sendPresent()
      case 'ping':
        return this.send(guest, { type: 'pong' })
      case 'request': {
        const { requestId, action } = message
        let error: string | null = null
        try {
          const { recentRequests } = this.table
          if (!recentRequests.includes(requestId)) {
            this.table = { ...this.table, recentRequests: [...recentRequests, requestId].slice(-maxRecentRequests) }
            this.perform(guest, requestId, action)
          }
        } catch (cause) {
          // Ein abgelehnter Zug hat nichts verändert und darf wiederholt werden.
          this.table = { ...this.table, recentRequests: this.table.recentRequests.filter((id) => id !== requestId) }
          if (!(cause instanceof EngineError)) console.error(cause)
          error = cause instanceof EngineError ? cause.message : 'Am Tisch ist ein unerwarteter Fehler aufgetreten.'
        }
        return this.send(guest, { type: 'answer', requestId, error })
      }
      case 'notes': {
        const seatId = this.seatOf(guest)
        const { state } = this.table
        if (!seatId || !state) return
        try {
          this.update({ state: setNotes(state, seatId, message.notes) })
        } catch {
          // Ungültige Notizen verwirft schon der Gast, hier bleiben die alten stehen.
        }
        return
      }
      case 'pointer': {
        const seatId = this.seatOf(guest)
        if (!seatId) return
        for (const other of this.guests) if (other !== guest && this.seatOf(other)) this.queuePointer(other, seatId, message.pointer)
      }
    }
  }

  private perform(guest: Guest, requestId: string, action: TableAction) {
    switch (action.type) {
      case 'join':
        return this.join(guest, action.seatId, action.displayName)
      case 'leave':
        if (this.table.state) notAllowed('Die Runde läuft schon.')
        if (guest.isHost) notAllowed('Dein Platz gehört zum Tisch. Löschen kannst du ihn auf der Startseite.')
        return this.free(this.requireSeat(guest))
      case 'release':
        if (!guest.isHost) notAllowed('Plätze freigeben darf nur, wer den Tisch erstellt hat.')
        if (action.seatId === this.table.hostSeatId) notAllowed('Deinen eigenen Platz kannst du nicht freigeben.')
        return this.free(action.seatId)
      case 'start':
        if (!guest.isHost) notAllowed('Beginnen darf nur, wer den Tisch erstellt hat.')
        return this.start()
      case 'command': {
        const seatId = this.requireSeat(guest)
        const { state, manifest } = this.table
        if (!state) notAllowed('Die Runde hat noch nicht begonnen.')
        const { command, revision } = action
        const next = execute(state, command, {
          manifest,
          seatId,
          now: this.now(),
          random: this.random,
          // Zurücknehmen meint genau den Schritt, den man gesehen hat. Andere Züge gelten auch auf dem neuesten Stand.
          ...((command.type === 'UNDO' || command.type === 'REDO') && { expectedRevision: revision }),
        })
        this.update({ state: next })
        const entry = next.table.actionLog.at(-1)!
        for (const other of this.guests) {
          const seat = next.seats[this.seatOf(other) ?? '']
          if (seat) this.send(other, { type: 'step', requestId, entry, seat })
        }
      }
    }
  }

  private join(guest: Guest, seatId: string, displayName: string) {
    const { members, state, manifest } = this.table
    if (this.seatOf(guest)) notAllowed('Du sitzt schon an diesem Tisch.')
    const { token } = guest
    if (!token) notAllowed('Die Anmeldung am Tisch hat nicht geklappt. Bitte die Seite neu laden.')
    const name = checkName(displayName)
    if (!manifest.seats.some(({ id }) => id === seatId)) notAllowed('Diesen Platz gibt es nicht.')
    if (members.some((member) => member.seatId === seatId)) notAllowed('Der Platz ist nicht mehr frei.')
    if (!state && members.length >= this.range().max) notAllowed('Der Tisch ist voll.')
    if (state && !Object.hasOwn(state.seats, seatId)) notAllowed('Die Runde läuft schon ohne diesen Platz.')

    const playerId = crypto.randomUUID()
    this.update({
      members: [...members, { seatId, playerId, displayName: name, token }],
      // Wer nachrückt, übernimmt Hand und Zähler, aber nicht die Notizen.
      state: state && {
        ...state,
        table: { ...state.table, seats: { ...state.table.seats, [seatId]: { ...state.table.seats[seatId]!, playerId, displayName: name } } },
        seats: { ...state.seats, [seatId]: { ...state.seats[seatId]!, notes: [] } },
      },
    })
    this.greetAll()
  }

  private free(seatId: string) {
    this.update({ members: this.table.members.filter((member) => member.seatId !== seatId) })
    this.greetAll()
  }

  private start() {
    const { state, manifest, scenarioId, members } = this.table
    if (state) return // schon begonnen, etwa nach einem Doppelklick
    const order = manifest.seats.map(({ id }) => id)
    this.update({
      state: createGame({
        manifest,
        scenarioId,
        tableId: crypto.randomUUID(),
        mode: 'live',
        players: members.map(({ seatId, playerId, displayName }) => ({ seatId, playerId, displayName })).toSorted((a, b) => order.indexOf(a.seatId) - order.indexOf(b.seatId)),
        now: this.now(),
        random: this.random,
      }),
    })
    this.greetAll()
  }

  private update(change: Partial<HostedTable>) {
    this.table = { ...this.table, ...change, updatedAt: this.now() }
    this.save(this.table)
  }

  // --- Nachrichten an die Gäste ---

  /** Schickt, was dieser Gast vom Tisch wissen darf. */
  private greet(guest: Guest) {
    const { manifest, scenarioId, hostSeatId, members, state } = this.table
    const seatId = this.seatOf(guest)
    if (!seatId) return this.send(guest, { type: 'invitation', invitation: this.invitation() })
    this.send(guest, {
      type: 'table',
      table: {
        manifest,
        scenarioId,
        hostSeatId,
        seatId,
        members: members.map((member) => ({ seatId: member.seatId, displayName: member.displayName })),
        presentSeatIds: this.presentSeatIds(),
        state: state?.table ?? null,
        seat: state?.seats[seatId] ?? null,
      },
    })
  }

  private greetAll() {
    for (const guest of this.guests) if (guest.isHost || guest.token) this.greet(guest)
  }

  private invitation(): Invitation {
    const { manifest, scenarioId, hostSeatId, members, state } = this.table
    return {
      title: manifest.title,
      scenarioName: manifest.scenarios.find(({ id }) => id === scenarioId)!.name,
      hostName: members.find(({ seatId }) => seatId === hostSeatId)!.displayName,
      isRunning: state !== null,
      seats: manifest.seats
        .filter(({ id }) => !state || Object.hasOwn(state.seats, id))
        .map(({ id, name, color }) => {
          const member = members.find(({ seatId }) => seatId === id)
          return { id, name, color, displayName: member?.displayName ?? null, isFree: member === undefined }
        }),
    }
  }

  private presentSeatIds(): string[] {
    return [...new Set([...this.guests].flatMap((guest) => this.seatOf(guest) ?? []))]
  }

  private sendPresent() {
    const seatIds = this.presentSeatIds()
    for (const guest of this.guests) if (this.seatOf(guest)) this.send(guest, { type: 'present', seatIds })
  }

  /** Zeiger bewegen sich oft. Verschickt wird nur der letzte Stand, für alle Plätze zusammen. */
  private queuePointer(guest: Guest, seatId: string, pointer: Pointer) {
    guest.pointers[seatId] = pointer
    guest.pointerTimer ??= setTimeout(() => {
      this.send(guest, { type: 'pointers', pointers: guest.pointers })
      guest.pointers = {}
      guest.pointerTimer = undefined
    }, pointerMs(guest.link) / 2)
  }

  private send({ link }: Guest, message: HostMessage) {
    link.send(message)
  }

  // --- Prüfungen ---

  private seatOf({ isHost, token }: Guest): string | null {
    if (isHost) return this.table.hostSeatId
    return token === null ? null : (this.table.members.find((member) => member.token === token)?.seatId ?? null)
  }

  private requireSeat(guest: Guest): string {
    return this.seatOf(guest) ?? notAllowed('Du sitzt nicht an diesem Tisch.')
  }

  private range() {
    const { manifest, scenarioId } = this.table
    return manifest.scenarios.find(({ id }) => id === scenarioId)?.players ?? manifest.players
  }
}

/** Neuer Tisch, an dem nur der Gastgeber sitzt. */
export function createHostedTable(code: string, manifest: GameManifest, scenarioId: string, hostSeatId: string, displayName: string): HostedTable {
  return {
    code,
    manifest,
    scenarioId,
    hostSeatId,
    members: [{ seatId: hostSeatId, playerId: crypto.randomUUID(), displayName: checkName(displayName), token: null }],
    state: null,
    recentRequests: [],
    updatedAt: new Date().toISOString(),
  }
}

function checkName(name: string): string {
  const trimmed = name.trim()
  if (trimmed.length < 1 || trimmed.length > 40) notAllowed('Bitte einen Namen mit höchstens 40 Zeichen angeben.')
  return trimmed
}

function notAllowed(message: string): never {
  throw new EngineError('NOT_ALLOWED', message)
}
