import { useMemo, useRef } from 'react'
import { getVisibleStateForPlayer, redoSeat, undoSeat, type PlayerView } from '../engine/index.ts'
import { isSandbox, shownSession, useGameSession, viewOf, type Session } from './game-session.ts'

/**
 * Die gezeigte Partie, im Replay also ein früherer Stand.
 * Nur innerhalb des Spieltischs verwenden, dort ist immer eine Partie offen.
 */
export function useSession(): Session {
  return shownSession(useCurrentSession())
}

/** Die Partie in der Gegenwart, auch während eines Replays. */
export function useCurrentSession(): Session {
  const session = useGameSession((store) => store.session)
  const last = useRef(session)
  // Die 3D-Szene zeichnet beim Verlassen noch einmal, bevor React sie abbaut.
  if (session) last.current = session
  if (!last.current) throw new Error('Keine Partie geöffnet.')
  return last.current
}

export function usePlayerView(): PlayerView {
  const session = useSession()
  return useMemo(() => viewOf(session), [session])
}

/** Sicht jedes besetzten Platzes. Nur am Testtisch, sonst leer. */
export function useAllViews(): PlayerView[] {
  const session = useSession()
  return useMemo(
    () => (isSandbox(session) ? Object.keys(session.state.seats).map((id) => getVisibleStateForPlayer(session.state, id)) : []),
    [session],
  )
}

/** Was die Person am Gerät gerade zurücknehmen und wiederholen darf. */
export function useUndo(): { canUndo: boolean; canRedo: boolean } {
  const session = useCurrentSession()
  return useMemo(() => {
    const { table } = session.state
    const isReady = session.replayRevision === null && !session.room?.isWaiting
    const isAllowed = (owner: string | null) => isReady && owner !== null && (isSandbox(session) || owner === session.seatId)
    return { canUndo: isAllowed(undoSeat(table)), canRedo: isAllowed(redoSeat(table)) }
  }, [session])
}
