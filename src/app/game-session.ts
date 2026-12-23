import { create } from 'zustand'
import {
  buildPlayerView,
  createGame,
  createSecureRandom,
  EngineError,
  find,
  gameAt,
  redoSeat,
  undoSeat,
  getVisibleStateForPlayer,
  validateDocument,
  type Face,
  type GameCommand,
  type GameManifest,
  type GameState,
  type Note,
  type PlayerView,
  type TableState,
} from '../engine/index.ts'
import { LocalSandboxAdapter, type Pointer, type Room, type TransportAdapter } from '../net/index.ts'
import { createAssetUrls, packageKey, type GamePackage, type SavedGame } from '../library/index.ts'
import type { LiveTable } from './live-tables.ts'

export type Selection = { kind: 'object' | 'pile' | 'zone'; id: string }

/** Handkarte, für die gerade ein Platz auf dem Tisch gesucht wird. */
export interface Placing {
  hiddenZoneId: string
  cardId: string
  faceDown: boolean
}

/** Karte oder Plan unter der Lupe. */
export interface Inspected {
  face: Face
  size: { width: number; depth: number }
  name: string
  /** Per Klick geöffnet, nicht nur überfahren. */
  isPinned: boolean
}

export interface Session {
  manifest: GameManifest
  assets: ReturnType<typeof createAssetUrls>
  /** Weg zur Engine: hier im Browser oder beim Gastgeber. */
  transport: TransportAdapter
  /** Mitspielende an anderen Geräten. null, wenn alle an diesem Gerät spielen. */
  room: Room | null
  /** Gesamtstand samt Geheimnissen, an einem gemeinsamen Tisch nur, soweit der eigene Platz ihn kennt. Die Oberfläche nutzt ihn nur über usePlayerView. */
  state: GameState
  /** Wer gerade am Gerät ist. */
  seatId: string
  /** Sichtschutz beim Weitergeben des Geräts: Es sind keine Geheimnisse zu sehen. */
  isCovered: boolean
  /** Früherer Stand, der gerade gezeigt wird. null für die Gegenwart. */
  replayRevision: number | null
}

export type LocalMode = Extract<TableState['mode'], 'local' | 'sandbox'>

interface GameSessionStore {
  session: Session | null
  selection: Selection | null
  placing: Placing | null
  notice: string | null
  inspected: Inspected | null
  start(gamePackage: GamePackage, scenarioId: string, players: { seatId: string; displayName: string }[], mode?: LocalMode): void
  resume(gamePackage: GamePackage, saved: SavedGame): void
  /** Setzt sich an einen gemeinsamen Tisch, dessen Runde läuft. leave schließt auch die Verbindung. */
  joinLive(gamePackage: GamePackage, table: LiveTable): void
  leave(): void
  /**
   * Führt einen Befehl für die Person am Gerät aus. Liefert false, wenn er sofort als unzulässig
   * erkannt wurde. Lehnt ihn erst der Gastgeber ab, erscheint ein Hinweis.
   */
  dispatch(command: GameCommand): boolean
  /** Zeigt einen früheren Stand, null oder der neueste Stand führt zurück in die Gegenwart. */
  showRevision(revision: number | null): void
  /** An einen anderen Platz wechseln, außer in der Sandbox mit Sichtschutz. */
  passTo(seatId: string): void
  uncover(): void
  select(selection: Selection | null): void
  startPlacing(placing: Placing | null): void
  notify(message: string | null): void
  inspect(inspected: Inspected | null): void
  setNotes(notes: Note[]): void
}

const random = createSecureRandom()
const now = () => new Date().toISOString()
const cleared = { selection: null, placing: null, notice: null, inspected: null }

export const useGameSession = create<GameSessionStore>()((set, get) => ({
  session: null,
  ...cleared,

  start(gamePackage, scenarioId, players, mode = 'local') {
    const { manifest } = gamePackage
    const state = createGame({
      manifest,
      scenarioId,
      tableId: crypto.randomUUID(),
      mode,
      players: players.map((player) => ({ ...player, playerId: crypto.randomUUID() })),
      now: now(),
      random,
    })
    openLocal(gamePackage, state, state.table.activeSeatId!)
  },

  resume(gamePackage, { state, seatId }) {
    if (validateDocument('tableState', state.table).length > 0) {
      throw new EngineError('INVALID_COMMAND', 'Dieser Spielstand ist beschädigt oder stammt aus einer anderen Version.')
    }
    openLocal(gamePackage, withNoteList(state), seatId)
  },

  joinLive(gamePackage, { client, close }) {
    open(gamePackage, client, client.seatId, false)
    const stop = disconnect
    disconnect = () => {
      stop?.()
      close()
    }
  },

  leave() {
    disconnect?.()
    disconnect = null
    usePointers.setState({ pointers: {} })
    get().session?.assets.dispose()
    set({ session: null, ...cleared })
  },

  dispatch(command) {
    const { session } = get()
    if (!session || session.isCovered) return false
    if (session.replayRevision !== null) {
      set({ notice: 'Du siehst einen früheren Stand. Kehre zur Gegenwart zurück, um weiterzuspielen.' })
      return false
    }
    const before = session.state.table
    try {
      const answer = session.transport.send(command, actingSeat(session, command))
      set({ notice: null })
      answer?.catch((error: unknown) => {
        // Nur melden, solange man noch an diesem Tisch sitzt.
        if (get().session?.transport === session.transport) set({ notice: messageOf(error) })
      })
      if (session.room) return true
      const { activeSeatId } = get().session!.state.table
      const isHandover = command.type === 'END_TURN' || (isSandbox(session) && activeSeatId !== before.activeSeatId)
      if (isHandover && activeSeatId !== null) get().passTo(activeSeatId)
      return true
    } catch (error) {
      if (!(error instanceof EngineError)) throw error
      set({ notice: error.message })
      return false
    }
  },

  passTo(seatId) {
    const { session } = get()
    if (!session || session.room || seatId === session.seatId) return
    // Beim Weitergeben sieht die nächste Person die Gegenwart, am Testtisch bleibt der gewählte Stand.
    const handover = isSandbox(session) ? {} : { isCovered: true, replayRevision: null }
    set({ session: { ...session, seatId, ...handover }, ...cleared })
  },

  showRevision(revision) {
    const { session } = get()
    if (!session || session.isCovered) return
    const isPresent = revision === null || revision >= session.state.table.revision
    // Vor Schritt 1 ist der Tisch noch nicht aufgebaut.
    set({ session: { ...session, replayRevision: isPresent ? null : Math.max(1, revision) }, ...cleared })
  },

  uncover() {
    const { session } = get()
    if (session) set({ session: { ...session, isCovered: false } })
  },

  select: (selection) => set({ selection, placing: null }),
  startPlacing: (placing) => set({ placing, selection: null }),
  notify: (notice) => set({ notice }),
  inspect: (inspected) => set({ inspected }),

  setNotes(notes) {
    const { session } = get()
    if (!session || session.isCovered) return
    session.transport.saveNotes(session.seatId, notes)
  },
}))

/** Mauszeiger und Blickrichtung der anderen in Live-Runden. Getrennt, weil sie sich ständig ändern. */
export const usePointers = create<{ pointers: Record<string, Pointer> }>()(() => ({ pointers: {} }))

/** Partien aus älteren Versionen haben statt der Notizzettel einen Text. */
function withNoteList(state: GameState): GameState {
  const seats = Object.entries(state.seats).map(([id, seat]) => [id, Array.isArray(seat.notes) ? seat : { ...seat, notes: [] }])
  return { ...state, seats: Object.fromEntries(seats) }
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

function openLocal(gamePackage: GamePackage, state: GameState, seatId: string) {
  open(gamePackage, new LocalSandboxAdapter(gamePackage.manifest, state, random), seatId, state.table.mode !== 'sandbox')
}

/** Trennt die offene Partie von ihrem Adapter. */
let disconnect: (() => void) | null = null

function open(gamePackage: GamePackage, transport: TransportAdapter, seatId: string, isCovered: boolean) {
  const { getState, setState } = useGameSession
  getState().leave()
  const { manifest } = gamePackage
  setState({ session: { manifest, assets: createAssetUrls(gamePackage), transport, room: null, state: transport.state, seatId, isCovered, replayRevision: null } })
  const update = (change: Partial<Session>) => {
    const { session } = getState()
    if (session?.transport === transport) setState({ session: { ...session, ...change } })
  }
  disconnect = transport.connect({
    onState: (state) => update({ state }),
    onRoom: (room) => update({ room }),
    onPointer: (id, pointer) => usePointers.setState(({ pointers }) => ({ pointers: { ...pointers, [id]: pointer } })),
    onClosed: (message) => {
      getState().leave()
      setState({ notice: message })
    },
  })
}

export function toSavedGame({ manifest, state, seatId }: Pick<Session, 'manifest' | 'state' | 'seatId'>): SavedGame {
  return {
    tableId: state.table.tableId,
    packageKey: packageKey(manifest),
    title: manifest.title,
    scenarioName: find(manifest.scenarios, state.table.scenarioId, 'Szenario').name,
    updatedAt: state.table.actionLog.at(-1)?.at ?? now(),
    seatId,
    state,
  }
}

/** Testtisch für eigene Spiele: kein Sichtschutz, alle Plätze spielbar. */
export const isSandbox = ({ state }: Pick<Session, 'state'>) => state.table.mode === 'sandbox'

/** In der Sandbox lässt sich jede letzte Aktion zurücknehmen, egal von welchem Platz sie kam. */
function actingSeat(session: Session, command: GameCommand): string {
  const { table } = session.state
  const owner = command.type === 'UNDO' ? undoSeat(table) : command.type === 'REDO' ? redoSeat(table) : null
  return (isSandbox(session) ? owner : null) ?? session.seatId
}

const rewound = new WeakMap<Session, Session>()

/** Die Partie, wie sie gerade gezeigt wird: die Gegenwart oder der im Replay gewählte Stand. */
export function shownSession(session: Session): Session {
  if (session.replayRevision === null) return session
  let shown = rewound.get(session)
  if (!shown) rewound.set(session, (shown = { ...session, state: gameAt(session.state, session.replayRevision) }))
  return shown
}

/** Was die Person am Gerät sehen darf. Unter dem Sichtschutz nur Öffentliches. */
export function viewOf({ state, seatId, isCovered }: Session): PlayerView {
  return isCovered ? buildPlayerView(state.table, null) : getVisibleStateForPlayer(state, seatId)
}
