import type { GameCommand, GameState, Note } from '../engine/index.ts'
import type { Member } from './protocol.ts'

/** Mauszeiger auf dem Tisch und Blickrichtung, in Millimetern und Bogenmaß. */
export interface Pointer {
  /** null, solange die Maus nicht über dem Tisch ist. */
  spot: { x: number; z: number } | null
  /** Richtung, aus der jemand auf den Tisch schaut. */
  angle: number
}

/** Wer an einem gemeinsamen Tisch sitzt. */
export interface Room {
  code: string
  /** Der Tisch liegt in diesem Browser. */
  isHost: boolean
  members: Member[]
  /** Plätze, die gerade verbunden sind. */
  presentSeatIds: string[]
  /** Gast: mit dem Gastgeber verbunden. Gastgeber: für andere erreichbar. */
  isConnected: boolean
  /** Ein eigener Zug, dessen Ergebnis nur der Gastgeber kennt, ist noch unterwegs. */
  isWaiting: boolean
}

export interface TransportListener {
  /** Neuer Gesamtstand. An einem gemeinsamen Tisch enthält er nur, was der eigene Platz wissen darf. */
  onState(state: GameState): void
  onRoom?(room: Room): void
  onPointer?(seatId: string, pointer: Pointer): void
  /** Der eigene Platz ist weg. */
  onClosed?(message: string): void
}

/**
 * Verbindet die Oberfläche mit dem Ort, an dem die Engine läuft: im selben Browser oder beim
 * Gastgeber. Die Oberfläche kennt nur diese Schnittstelle.
 */
export interface TransportAdapter {
  readonly kind: 'local' | 'live'
  /** Aktueller Stand, auch vor connect. */
  readonly state: GameState
  /** Meldet Änderungen, bis die zurückgegebene Funktion aufgerufen wird. */
  connect(listener: TransportListener): () => void
  /**
   * Führt einen Befehl aus. Wirft EngineError, wenn er sofort als unzulässig erkennbar ist.
   * Ein Promise steht für die Antwort des Gastgebers und wird abgelehnt, wenn der Zug nicht zählt.
   */
  send(command: GameCommand, seatId: string): void | Promise<void>
  /** Wirft EngineError bei ungültigen Notizen. */
  saveNotes(seatId: string, notes: Note[]): void
  movePointer(pointer: Pointer): void
  /** Gastgeber: macht einen Platz frei. */
  release?(seatId: string): Promise<void>
}
