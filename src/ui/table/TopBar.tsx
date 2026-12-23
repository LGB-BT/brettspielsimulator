import { isSandbox, useGameSession } from '../../app/game-session.ts'
import { usePlayerView, useSession, useUndo } from '../../app/hooks.ts'
import { seatName } from '../../app/names.ts'
import { find } from '../../engine/index.ts'
import { CopyLink } from '../CopyLink.tsx'
import { leaveTable } from '../leave-table.ts'
import { Icon } from '../Icon.tsx'
import { buttonStyle, fieldStyle, headingStyle, panelStyle, primaryButtonStyle, quietButtonStyle, turnBadgeStyle } from '../styles.ts'

/** Nur, was in fast jedem Zug gebraucht wird. Alles andere liegt in den Werkzeugen. */
export function TopBar() {
  const session = useSession()
  const { manifest, seatId, replayRevision, room } = session
  const { table } = usePlayerView()
  const { canUndo, canRedo } = useUndo()
  const { dispatch } = useGameSession.getState()
  const isReplay = replayRevision !== null
  const isActive = table.activeSeatId === seatId && !isReplay
  const isWaiting = room?.isWaiting ?? false
  const isOwnTurn = isActive && !isSandbox(session)
  const activeName = table.activeSeatId === null ? null : seatName(manifest, table, table.activeSeatId)
  const dice = Object.entries(table.objects).flatMap(([id, object]) =>
    object.kind === 'open' && find(manifest.components, object.componentId, 'Material').kind === 'die' ? [id] : [],
  )
  return (
    <header className={`${panelStyle} flex shrink-0 flex-wrap items-center gap-1.5 p-1.5`}>
      <button type="button" className={`${quietButtonStyle} px-2`} aria-label="Zur Bibliothek" title="Zur Bibliothek" onClick={leaveTable}>
        <Icon name="back" />
      </button>
      <div className="mr-auto min-w-0 px-1">
        <h1 className={`${headingStyle} truncate leading-tight`}>{manifest.title}</h1>
        <p className="text-xs text-ink-soft">
          {isReplay
            ? 'Früherer Stand'
            : activeName === null
              ? 'Partie beendet'
              : `Runde ${table.roundNumber}${isOwnTurn ? '' : `, ${activeName} ist am Zug`}`}
          {room && !room.isConnected && (room.isHost ? ' · Für neue Gäste gerade nicht erreichbar' : ' · Verbindung wird neu aufgebaut …')}
        </p>
      </div>
      <p role="status" className="empty:hidden">
        {isOwnTurn && <span className={turnBadgeStyle}>Du bist dran</span>}
      </p>
      {room && <CopyLink code={room.code} />}
      <button type="button" className={`${quietButtonStyle} px-2`} aria-label="Rückgängig" title="Rückgängig" disabled={!canUndo} onClick={() => dispatch({ type: 'UNDO' })}>
        <Icon name="undo" />
      </button>
      <button type="button" className={`${quietButtonStyle} px-2`} aria-label="Wiederholen" title="Wiederholen" disabled={!canRedo} onClick={() => dispatch({ type: 'REDO' })}>
        <Icon name="redo" />
      </button>
      {!isReplay && table.status === 'running' && (
        <div className="flex flex-wrap items-center gap-1.5 max-md:w-full">
          {isActive && manifest.phases && (
            <select aria-label="Phase" className={fieldStyle} value={table.phaseId ?? ''} onChange={(event) => dispatch({ type: 'SET_PHASE', phaseId: event.target.value })}>
              {manifest.phases.map(({ id, name }) => (
                <option key={id} value={id}>
                  Phase: {name}
                </option>
              ))}
            </select>
          )}
          {dice.length > 0 && (
            <button type="button" className={buttonStyle} disabled={isWaiting} onClick={() => dispatch({ type: 'ROLL_DICE', objectIds: dice })}>
              Würfeln
            </button>
          )}
          {isActive && (
            <button type="button" className={primaryButtonStyle} disabled={isWaiting} onClick={() => dispatch({ type: 'END_TURN' })}>
              Zug beenden
            </button>
          )}
        </div>
      )}
    </header>
  )
}
