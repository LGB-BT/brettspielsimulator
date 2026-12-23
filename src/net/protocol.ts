import type { ActionLogEntry, GameCommand, GameManifest, Note, SeatPrivateState, TableState } from '../engine/index.ts'
import type { Pointer } from './transport.ts'

/** Steigt, wenn ältere Fassungen der Seite nicht mehr mitspielen können. */
export const protocolVersion = 1

export interface Member {
  seatId: string
  displayName: string
}

/** Anfragen mit Antwort. release und start darf nur der Gastgeber. */
export type TableAction =
  | { type: 'join'; seatId: string; displayName: string }
  | { type: 'leave' }
  | { type: 'release'; seatId: string }
  | { type: 'start' }
  /** revision: Stand, den die Person vor sich hatte. */
  | { type: 'command'; command: GameCommand; revision: number }

/** Vom Gast zum Tisch. Welcher Platz gemeint ist, ergibt sich aus dem Token, nie aus der Nachricht. */
export type GuestMessage =
  | { type: 'hello'; version: number; token: string }
  | { type: 'request'; requestId: string; action: TableAction }
  | { type: 'notes'; notes: Note[] }
  | { type: 'pointer'; pointer: Pointer }
  | { type: 'ping' }

/** Was Eingeladene vor dem Beitritt sehen. */
export interface Invitation {
  title: string
  scenarioName: string
  hostName: string
  isRunning: boolean
  seats: { id: string; name: string; color: string; displayName: string | null; isFree: boolean }[]
}

/** Tisch aus Sicht eines Platzes. Fremde Hände und Stapel sind nicht enthalten. */
export interface SharedTable {
  manifest: GameManifest
  scenarioId: string
  hostSeatId: string
  seatId: string
  members: Member[]
  presentSeatIds: string[]
  /** null, solange die Runde nicht begonnen hat. */
  state: TableState | null
  seat: SeatPrivateState | null
}

/** Vom Tisch zum Gast. */
export type HostMessage =
  | { type: 'outdated' }
  | { type: 'invitation'; invitation: Invitation }
  | { type: 'table'; table: SharedTable }
  /** Ein Zug und der eigene geheime Stand danach. */
  | { type: 'step'; requestId: string; entry: ActionLogEntry; seat: SeatPrivateState }
  | { type: 'present'; seatIds: string[] }
  | { type: 'pointers'; pointers: Record<string, Pointer> }
  /** error: Meldung für die Anzeige, null bei Erfolg. */
  | { type: 'answer'; requestId: string; error: string | null }
  | { type: 'pong' }

// Beide Seiten bekommen Nachrichten von fremden Browsern und prüfen deshalb ihre Form.
// Manifest, Befehle, Spielstände und Notizen prüft danach die Engine gegen ihre Schemas.

type Check = (value: unknown) => boolean
type Shape = Record<string, Check>

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isText: Check = (value) => typeof value === 'string' && value.length <= 200
const isFlag: Check = (value) => typeof value === 'boolean'
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value)
const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.length <= 500 && value.every(check)
const shaped =
  (shape: Shape): Check =>
  (value) =>
    isObject(value) && Object.entries(shape).every(([name, check]) => check(value[name]))
const oneOf =
  (shapes: Record<string, Shape>): Check =>
  (value) =>
    isObject(value) && typeof value.type === 'string' && Object.hasOwn(shapes, value.type) && shaped(shapes[value.type]!)(value)

const isPointer = shaped({ spot: orNull(shaped({ x: Number.isFinite, z: Number.isFinite })), angle: Number.isFinite })

const isGuestMessage = oneOf({
  hello: { version: Number.isInteger, token: isText },
  request: {
    requestId: isText,
    action: oneOf({
      join: { seatId: isText, displayName: isText },
      leave: {},
      release: { seatId: isText },
      start: {},
      command: { command: isObject, revision: Number.isInteger },
    }),
  },
  notes: { notes: Array.isArray },
  pointer: { pointer: isPointer },
  ping: {},
})

const isHostMessage = oneOf({
  outdated: {},
  invitation: {
    invitation: shaped({
      title: isText,
      scenarioName: isText,
      hostName: isText,
      isRunning: isFlag,
      seats: listOf(shaped({ id: isText, name: isText, color: isText, displayName: orNull(isText), isFree: isFlag })),
    }),
  },
  table: {
    table: shaped({
      manifest: isObject,
      scenarioId: isText,
      hostSeatId: isText,
      seatId: isText,
      members: listOf(shaped({ seatId: isText, displayName: isText })),
      presentSeatIds: listOf(isText),
      state: orNull(isObject),
      seat: orNull(isObject),
    }),
  },
  step: { requestId: isText, entry: isObject, seat: isObject },
  present: { seatIds: listOf(isText) },
  pointers: { pointers: (value) => isObject(value) && Object.values(value).every(isPointer) },
  answer: { requestId: isText, error: orNull((value) => typeof value === 'string') },
  pong: {},
})

export const readGuestMessage = (data: unknown) => (isGuestMessage(data) ? (data as GuestMessage) : null)
export const readHostMessage = (data: unknown) => (isHostMessage(data) ? (data as HostMessage) : null)
