import { useGameSession, type Session } from '../app/game-session.ts'

/** Wer den Tisch erstellt hat, hält ihn für alle offen. */
export const holdsOthers = ({ room }: Pick<Session, 'room'>) => room !== null && room.isHost && room.presentSeatIds.length > 1

export function leaveTable() {
  const { session, leave } = useGameSession.getState()
  const question = 'Der Tisch liegt in deinem Browser. Wenn du ihn verlässt, pausiert die Runde für alle, bis du ihn wieder öffnest. Verlassen?'
  if (session && holdsOthers(session) && !confirm(question)) return
  leave()
}
