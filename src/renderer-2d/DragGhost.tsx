import { useDrag } from '../app/drag.ts'
import { usePlayerView, useSession } from '../app/hooks.ts'
import { find } from '../engine/index.ts'
import { CardFace } from './CardFace.tsx'
import { cardFace } from './faces.ts'

/** Karte oder Marker am Zeiger, solange gezogen wird. */
export function DragGhost() {
  const { manifest, seatId } = useSession()
  const { hiddenZones } = usePlayerView()
  const { item, pointer, landing } = useDrag()
  if (!item) return null
  const card = item.kind === 'card' ? hiddenZones[seatId]?.[item.hiddenZoneId]?.find((c) => c.kind === 'face' && c.cardId === item.cardId) : null
  return (
    <div className="pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-1/2" style={{ left: pointer.x, top: pointer.y }} aria-hidden>
      {item.kind === 'token' && (
        <span
          className="block size-7 rounded-full border-2 border-white shadow-lg"
          style={{ backgroundColor: find(manifest.statusTokens, item.statusTokenId, 'Marker').color }}
        />
      )}
      {item.kind === 'card' && card?.kind === 'face' && (
        <div className={`rotate-3 transition-transform ${landing ? 'scale-75 opacity-85' : ''}`}>
          <CardFace face={cardFace(manifest, card.deckId, item.faceDown ? undefined : card.componentId)} width="5.5rem" hasDetails={false} />
        </div>
      )}
    </div>
  )
}
