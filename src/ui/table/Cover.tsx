import { useGameSession } from '../../app/game-session.ts'
import { useSession } from '../../app/hooks.ts'
import { seatName } from '../../app/names.ts'
import { buttonStyle, headingStyle, panelStyle, primaryButtonStyle } from '../styles.ts'

/** Sichtschutz, während das Gerät weitergegeben wird. */
export function Cover() {
  const { manifest, state, seatId } = useSession()
  const { uncover, leave } = useGameSession.getState()
  const name = seatName(manifest, state.table, seatId)
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-room/80 p-4">
      <div role="dialog" aria-labelledby="cover-title" className={`${panelStyle} max-w-sm space-y-4 p-7 text-center`}>
        <h1 id="cover-title" className={`${headingStyle} text-2xl`}>
          {name} ist dran
        </h1>
        <p>Gib das Gerät an {name}. Niemand sonst sollte jetzt auf den Bildschirm schauen.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className={buttonStyle} onClick={leave}>
            Zur Bibliothek
          </button>
          <button type="button" autoFocus className={primaryButtonStyle} onClick={uncover}>
            Ich bin {name}
          </button>
        </div>
      </div>
    </div>
  )
}
