// Öffentliche Typen der Engine. Quelle sind die JSON-Schemas, siehe scripts/generate-types.mjs.
export type * from './generated.ts'

import type { ActionLogEntry, GameCommand, SeatPrivateState, ServerPrivateState, TableState } from './generated.ts'

export type PatchOperation = ActionLogEntry['patch'][number]

/**
 * Vollständiger Spielstand samt Geheimnissen. Existiert nur dort, wo die Engine läuft:
 * in Live-Runden im Browser des Gastgebers, sonst lokal.
 */
export interface GameState {
  table: TableState
  /** Seat-ID → privater Stand, nur für besetzte Plätze. */
  seats: Record<string, SeatPrivateState>
  server: ServerPrivateState
}

export type StatusTarget = Extract<GameCommand, { type: 'SET_STATUS_TOKEN' }>['target']
