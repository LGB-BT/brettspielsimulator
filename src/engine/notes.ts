import { lookup } from './draft.ts'
import { invalid, notAllowed } from './errors.ts'
import type { GameState, Note } from './types/index.ts'
import { validateDocument } from './validation/validate.ts'

/**
 * Ersetzt die Notizzettel eines Platzes. Notizen sind kein Spielzug: Sie erzeugen keinen
 * Log-Eintrag, damit niemand sieht, dass jemand schreibt, und Undo sie nicht verändert.
 */
export function setNotes(state: GameState, seatId: string, notes: Note[]): GameState {
  const seat = lookup(state.seats, seatId) ?? notAllowed('Dieser Platz ist nicht besetzt.')
  const changed = { ...seat, notes }
  // Der Verlauf ist unverändert und muss nicht bei jedem Tastendruck geprüft werden.
  const issue = validateDocument('privateState', { ...changed, actionLog: [] })[0]
  if (issue) invalid(`Ungültige Notiz: ${issue.message}`)
  return { ...state, seats: { ...state.seats, [seatId]: changed } }
}
