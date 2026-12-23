import type { ConnectProblem, Link, Network } from '../../net/link.ts'
import { Logic } from './logic.js'

/** Steigt, wenn ältere Fassungen der Seite nicht mehr mitspielen können, auch bei geänderter Reihenfolge erlaubter Züge. */
const protocolVersion = 1
const pingMs = 5000
const silenceMs = 16_000

export type ClassicId = 'vier' | 'muehle' | 'dame' | 'ludo'

/** Spielstand der Regeln: reines JSON. */
export interface ClassicState {
  turn: number
  winner: number | 'draw' | null
  [field: string]: unknown
}

export interface ClassicRules {
  init(players: number): ClassicState
  /** Alle erlaubten Züge, immer in derselben Reihenfolge. */
  moves(state: ClassicState): unknown[]
  apply(state: ClassicState, move: unknown): ClassicState
}

export const classicRules: Record<ClassicId, ClassicRules> = { vier: Logic.fourInARow, muehle: Logic.muehle, dame: Logic.dame, ludo: Logic.ludo }

const isClassic = (value: unknown): value is ClassicId => typeof value === 'string' && Object.hasOwn(classicRules, value)
const isOver = ({ winner }: ClassicState) => winner !== null && winner !== undefined

interface Seat {
  type: 'human' | 'ai'
  name: string
  /** Schlüssel des Browsers, dem der Platz gehört. null: frei oder Computer. */
  token: string | null
}

/** Partie, wie sie im Browser des Gastgebers liegt. */
export interface MatchRecord {
  code: string
  game: ClassicId
  level: string
  hostSeat: number
  seats: Seat[]
  state: ClassicState
  revision: number
  updatedAt: number
}

/** Partie, wie sie alle sehen. */
export interface MatchView {
  game: ClassicId
  level: string
  seats: { type: 'human' | 'ai'; name: string; isTaken: boolean; isPresent: boolean }[]
  /** Eigener Platz, null beim Zuschauen. */
  ownSeat: number | null
  state: ClassicState
  revision: number
}

const maxName = 20
const cleanName = (name: string) => name.replace(/\s+/g, ' ').trim().slice(0, maxName)

export function createMatch(code: string, game: ClassicId, level: string, seats: { type: 'human' | 'ai'; name: string }[], hostSeat: number): MatchRecord {
  return {
    code,
    game,
    level,
    hostSeat,
    seats: seats.map(({ type, name }, index) => ({ type, name: cleanName(name), token: index === hostSeat ? 'host' : null })),
    state: classicRules[game].init(seats.length),
    revision: 1,
    updatedAt: Date.now(),
  }
}

interface HostEvents {
  save(record: MatchRecord): void
  onView(view: MatchView): void
  /** Zahl von 1 bis 6. */
  roll(): number
}

/** Die Partie im Browser des Gastgebers. Nur hier gelten Züge, und nur hier wird gewürfelt. */
export class MatchHost {
  private readonly record: MatchRecord
  private readonly events: HostEvents
  private readonly guests = new Map<Link, { token: string | null; lastSeen: number }>()
  private readonly heartbeat: ReturnType<typeof setInterval>

  constructor(record: MatchRecord, events: HostEvents) {
    this.record = record
    this.events = events
    this.heartbeat = setInterval(() => {
      for (const [link, { lastSeen }] of this.guests) if (Date.now() - lastSeen > silenceMs) this.drop(link)
    }, pingMs)
  }

  get view(): MatchView {
    return this.viewFor('host')
  }

  attach(link: Link) {
    this.guests.set(link, { token: null, lastSeen: Date.now() })
    link.listen({ onMessage: (message) => this.receive(link, message), onClose: () => this.drop(link) })
  }

  /** Zug für einen Platz an diesem Gerät: der eigene oder ein Computer. */
  play(seat: number, move: number): boolean {
    const { game, state, seats } = this.record
    const rules = classicRules[game]
    if (isOver(state) || state.turn !== seat || seats.some(({ type, token }) => type === 'human' && token === null)) return false
    const chosen = rules.moves(state)[move]
    if (chosen === undefined) return false
    const isRoll = typeof chosen === 'object' && chosen !== null && 't' in chosen && chosen.t === 'roll'
    this.record.state = rules.apply(state, isRoll ? { ...chosen, value: this.events.roll() } : chosen)
    this.changed()
    return true
  }

  restart() {
    this.record.state = classicRules[this.record.game].init(this.record.seats.length)
    this.changed()
  }

  /** Macht einen Platz wieder frei, etwa nach einem Gerätewechsel. */
  release(seat: number) {
    const chosen = this.record.seats[seat]
    if (!chosen || chosen.type === 'ai' || seat === this.record.hostSeat) return
    chosen.token = null
    chosen.name = ''
    this.changed()
  }

  close() {
    clearInterval(this.heartbeat)
    for (const link of this.guests.keys()) link.close()
    this.guests.clear()
  }

  private receive(link: Link, message: unknown) {
    const guest = this.guests.get(link)
    if (!guest || !isObject(message)) return
    guest.lastSeen = Date.now()
    if (message.type === 'ping') link.send({ type: 'pong' })
    if (message.type === 'hello') {
      if (message.version !== protocolVersion) return link.send({ type: 'outdated' })
      if (typeof message.token !== 'string' || !/^[0-9a-f]{40}$/.test(message.token)) return
      guest.token = message.token
      this.share()
    }
    const { token } = guest
    if (token === null) return
    const { seats, revision } = this.record
    const ownSeat = seats.findIndex((seat) => seat.token === token)
    if (message.type === 'join' && typeof message.name === 'string') {
      const free = seats.find((seat) => seat.type === 'human' && seat.token === null)
      if (ownSeat < 0 && free) {
        free.token = token
        free.name = cleanName(message.name)
        this.changed()
      } else this.sendView(link, token)
    }
    if (message.type === 'move' && ownSeat >= 0) {
      const isValid = message.revision === revision && Number.isInteger(message.move) && this.play(ownSeat, message.move as number)
      if (!isValid) this.sendView(link, token)
    }
  }

  private drop(link: Link) {
    if (!this.guests.delete(link)) return
    link.close()
    this.share()
  }

  private changed() {
    this.record.revision++
    this.record.updatedAt = Date.now()
    this.events.save(this.record)
    this.share()
  }

  private share() {
    for (const [link, { token }] of this.guests) if (token !== null) this.sendView(link, token)
    this.events.onView(this.view)
  }

  private sendView(link: Link, token: string) {
    link.send({ type: 'match', view: this.viewFor(token) })
  }

  /** Schlüssel anderer Browser verlassen den Gastgeber nie. */
  private viewFor(token: string): MatchView {
    const { game, level, seats, state, revision } = this.record
    const present = new Set(['host', ...[...this.guests.values()].map((guest) => guest.token)])
    const ownSeat = seats.findIndex((seat) => seat.token === token)
    return {
      game,
      level,
      seats: seats.map((seat) => ({ type: seat.type, name: seat.name, isTaken: seat.type === 'ai' || seat.token !== null, isPresent: seat.type === 'ai' || present.has(seat.token) })),
      ownSeat: ownSeat < 0 ? null : ownSeat,
      state: structuredClone(state),
      revision,
    }
  }
}

export type MatchProblem = ConnectProblem | 'outdated'

interface GuestEvents {
  onView(view: MatchView): void
  /** null: Verbindung steht. */
  onProblem(problem: MatchProblem | null): void
}

/** Ein Gast. Verbindet sich nach einem Abbruch von selbst neu. */
export class MatchGuest {
  private readonly code: string
  private readonly token: string
  private readonly network: Pick<Network, 'connect'>
  private readonly events: GuestEvents
  private readonly retryMs: number
  private readonly heartbeat: ReturnType<typeof setInterval>
  private link: Link | null = null
  private lastSeen = 0
  private isClosed = false
  private cancel: (() => void) | null = null
  private retryTimer: ReturnType<typeof setTimeout> | undefined

  constructor(code: string, token: string, network: Pick<Network, 'connect'>, events: GuestEvents, retryMs = 3000) {
    this.code = code
    this.token = token
    this.network = network
    this.events = events
    this.retryMs = retryMs
    this.heartbeat = setInterval(() => {
      if (!this.link) return
      if (Date.now() - this.lastSeen > silenceMs) this.link.close()
      else this.link.send({ type: 'ping' })
    }, pingMs)
    this.open()
  }

  join(name: string) {
    this.link?.send({ type: 'join', name })
  }

  move(revision: number, move: number) {
    this.link?.send({ type: 'move', revision, move })
  }

  close() {
    this.isClosed = true
    clearInterval(this.heartbeat)
    clearTimeout(this.retryTimer)
    this.cancel?.()
    this.link?.close()
  }

  private open() {
    this.cancel = this.network.connect(this.code, {
      onOpen: (link) => {
        this.cancel = null
        this.link = link
        this.lastSeen = Date.now()
        link.listen({
          onMessage: (message) => this.receive(message),
          onClose: () => {
            if (this.link !== link) return
            this.link = null
            this.retry('missing')
          },
        })
        link.send({ type: 'hello', version: protocolVersion, token: this.token })
      },
      onFail: (problem) => {
        this.cancel = null
        this.retry(problem)
      },
    })
  }

  private retry(problem: ConnectProblem) {
    if (this.isClosed) return
    this.events.onProblem(problem)
    this.retryTimer = setTimeout(() => this.open(), this.retryMs)
  }

  private receive(message: unknown) {
    this.lastSeen = Date.now()
    if (this.isClosed || !isObject(message)) return
    if (message.type === 'outdated') {
      this.close()
      this.events.onProblem('outdated')
    }
    if (message.type === 'match' && isMatchView(message.view)) {
      this.events.onProblem(null)
      this.events.onView(message.view)
    }
  }
}

// Auch der Gastgeber ist ein fremder Browser. Seine Nachrichten landen in SVG und HTML, deshalb nur bekannte Felder und harmloser Text.

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

function isPlain(value: unknown, depth = 0): boolean {
  if (value === null || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) return true
  if (typeof value === 'string') return value.length <= 200 && !/[<>&"'`]/.test(value)
  if (depth > 4) return false
  if (Array.isArray(value)) return value.length <= 100 && value.every((entry) => isPlain(entry, depth + 1))
  return isObject(value) && Object.entries(value).every(([name, entry]) => /^[a-z]{1,12}$/i.test(name) && isPlain(entry, depth + 1))
}

function isState(value: unknown, game: ClassicId, players: number): value is ClassicState {
  if (!isObject(value) || !isPlain(value)) return false
  const start = classicRules[game].init(players)
  const lists = Object.entries(start).filter(([, entry]) => Array.isArray(entry)) as [string, unknown[]][]
  const { turn, winner } = value
  return (
    Object.keys(value).every((name) => name in start || name === 'blocked') &&
    // Nur die Liste der Platzierten wächst während der Partie.
    lists.every(([name, entries]) => name === 'done' ? Array.isArray(value[name]) : Array.isArray(value[name]) && value[name].length === entries.length) &&
    Number.isInteger(turn) && (turn as number) >= 0 && (turn as number) < players &&
    (winner === null || winner === 'draw' || (Number.isInteger(winner) && (winner as number) >= 0 && (winner as number) < players))
  )
}

export function isMatchView(value: unknown): value is MatchView {
  if (!isObject(value)) return false
  const { game, level, seats, ownSeat, state, revision } = value
  return (
    isClassic(game) &&
    typeof level === 'string' && level.length <= maxName &&
    Array.isArray(seats) && seats.length >= 2 && seats.length <= (game === 'ludo' ? 4 : 2) &&
    seats.every((seat) => isObject(seat) && (seat.type === 'human' || seat.type === 'ai') && typeof seat.name === 'string' && seat.name.length <= maxName && typeof seat.isTaken === 'boolean' && typeof seat.isPresent === 'boolean') &&
    (ownSeat === null || (Number.isInteger(ownSeat) && (ownSeat as number) >= 0 && (ownSeat as number) < seats.length)) &&
    Number.isInteger(revision) &&
    isState(state, game, seats.length)
  )
}
