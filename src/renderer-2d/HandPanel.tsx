import { useState } from 'react'
import { startDrag, startHover, stopHover, useDrag } from '../app/drag.ts'
import { useGameSession } from '../app/game-session.ts'
import { usePlayerView, useSession } from '../app/hooks.ts'
import { find, type CardComponent, type GameManifest } from '../engine/index.ts'
import { CardFace } from './CardFace.tsx'
import { buttonStyle, panelStyle, primaryButtonStyle } from '../ui/styles.ts'

/** Eigene verdeckte Zonen: Handkarten, Rolle, geheime Ziele. */
export function HandPanel() {
  const { manifest, seatId, replayRevision } = useSession()
  const { hiddenZones, table } = usePlayerView()
  const placing = useGameSession((store) => store.placing)
  const { startPlacing, inspect } = useGameSession.getState()
  const draggedId = useDrag(({ item }) => (item?.kind === 'card' ? item.cardId : null))
  const [openCardId, setOpenCardId] = useState<string | null>(null)
  const [isFaceDown, setFaceDown] = useState(false)

  const zones = Object.entries(hiddenZones[seatId] ?? {}).map(([id, cards]) => {
    const zone = find(manifest.hiddenZones, id, 'Verdeckte Zone')
    return {
      zone,
      cards: (cards ?? []).filter((card) => card.kind === 'face'),
      // Im Replay liegt hier eine frühere Hand, nur zum Ansehen.
      canPlay: replayRevision === null && (zone.reveal === 'owner-choice' || (zone.reveal === 'game-end' && table.status === 'finished')),
    }
  })
  if (zones.length === 0) return null
  const open = zones.flatMap((entry) => entry.cards.map((card) => ({ ...entry, card }))).find(({ card }) => card.cardId === openCardId)

  const place = (faceDown: boolean) => {
    if (open) startPlacing({ hiddenZoneId: open.zone.id, cardId: open.card.cardId, faceDown })
    setOpenCardId(null)
  }
  return (
    <div className="relative flex shrink-0 justify-center">
      {placing && (
        <div className={`${panelStyle} absolute bottom-full z-10 mb-2 flex items-center gap-3 p-3`} role="status">
          <p>Klicke auf den Tisch, um die Karte {placing.faceDown ? 'verdeckt' : 'offen'} abzulegen.</p>
          <button type="button" className={buttonStyle} onClick={() => startPlacing(null)}>
            Abbrechen
          </button>
        </div>
      )}
      {open && !placing && !draggedId && (
        <div className={`${panelStyle} absolute bottom-full z-10 mb-2 flex flex-wrap items-center justify-center gap-4 p-4`}>
          <CardFace face={cardOf(manifest, open.card.componentId).front} width="14rem" />
          <div className="flex flex-col gap-2">
            {open.canPlay && (
              <>
                <button type="button" className={primaryButtonStyle} onClick={() => place(false)}>
                  Offen ausspielen
                </button>
                <button type="button" className={buttonStyle} onClick={() => place(true)}>
                  Verdeckt ausspielen
                </button>
              </>
            )}
            {!open.canPlay && replayRevision === null && <p className="max-w-40 text-sm">{open.zone.reveal === 'never' ? 'Bleibt geheim.' : 'Bleibt bis zum Spielende geheim.'}</p>}
            <button type="button" className={buttonStyle} onClick={() => setOpenCardId(null)}>
              Schließen
            </button>
          </div>
        </div>
      )}
      <div className={`${panelStyle} flex max-w-full gap-5 overflow-x-auto px-3 py-2`}>
        {zones.map(({ zone, cards, canPlay }) => (
          <section key={zone.id} aria-label={zone.name} data-hidden-zone={zone.id}>
            <div className="mb-1 flex items-center gap-3 text-xs text-ink-soft">
              <h2 className="font-medium">
                {zone.name}
                {zone.capacity !== undefined && zone.capacity > 1 && ` ${cards.length}/${zone.capacity}`}
              </h2>
              {canPlay && cards.length > 0 && (
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={isFaceDown} onChange={(event) => setFaceDown(event.target.checked)} />
                  verdeckt ablegen
                </label>
              )}
            </div>
            <ul className="flex min-h-16 gap-2">
              {cards.length === 0 && <li className="text-sm text-ink-soft">Leer</li>}
              {cards.map(({ cardId, componentId }) => {
                const { name, front } = cardOf(manifest, componentId)
                const lens = (isPinned: boolean) => inspect({ face: front, size: { width: 63, depth: 88 }, name, isPinned })
                return (
                  <li key={cardId}>
                    <button
                      type="button"
                      // Seitwärts wischen blättert, nach oben ziehen spielt aus.
                      className={`block cursor-grab touch-pan-x rounded-md outline-offset-2 select-none hover:outline-2 hover:outline-felt ${cardId === draggedId ? 'opacity-30' : ''}`}
                      aria-label={`${name} ansehen`}
                      aria-expanded={cardId === openCardId}
                      onClick={() => {
                        stopHover()
                        setOpenCardId(cardId === openCardId ? null : cardId)
                      }}
                      onPointerEnter={(event) => startHover(event, () => lens(false))}
                      onPointerLeave={stopHover}
                      onPointerDown={(event) => {
                        stopHover()
                        if (event.button !== 0 || !canPlay) return
                        startDrag(event, { kind: 'card', hiddenZoneId: zone.id, cardId, faceDown: isFaceDown })
                      }}
                      onContextMenu={(event) => {
                        event.preventDefault()
                        lens(true)
                      }}
                    >
                      <CardFace face={front} width="5.5rem" hasDetails={false} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

const cardOf = (manifest: GameManifest, id: string) => find(manifest.components, id, 'Karte') as CardComponent
