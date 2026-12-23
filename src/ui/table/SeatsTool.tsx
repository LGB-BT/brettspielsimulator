import { isSandbox, useGameSession } from '../../app/game-session.ts'
import { useAllViews, usePlayerView, useSession } from '../../app/hooks.ts'
import { seatName } from '../../app/names.ts'
import { find, type PlayerView } from '../../engine/index.ts'
import { formatCode, type Room } from '../../net/index.ts'
import { CardFace } from '../../renderer-2d/CardFace.tsx'
import { cardFace } from '../../renderer-2d/faces.ts'
import { seatedIds } from '../../renderer-3d/views.ts'
import { CopyLink } from '../CopyLink.tsx'
import { describeError } from '../describe-error.ts'
import { buttonStyle, headingStyle } from '../styles.ts'

export function SeatsTool() {
  const { room } = useSession()
  return room ? <LiveSeats room={room} /> : <LocalSeats />
}

/** Platz wechseln. Am Testtisch liegen hier außerdem alle Hände und Rollen offen. */
function LocalSeats() {
  const session = useSession()
  const { manifest, seatId } = session
  const { table } = usePlayerView()
  const views = useAllViews()
  const passTo = useGameSession((store) => store.passTo)
  const isTest = isSandbox(session)
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">
        {isTest ? 'Am Testtisch siehst du alle Hände und Rollen.' : 'Beim Wechsel wird der Bildschirm verdeckt, bis die nächste Person übernimmt.'}
      </p>
      <ul className="space-y-4">
        {seatedIds(manifest, table).map((id) => {
          const name = seatName(manifest, table, id)
          const view = views.find((other) => other.seatId === id)
          return (
            <li key={id} className="space-y-2 border-t border-line pt-3">
              <div className="flex items-center gap-2">
                <span className="size-3 shrink-0 rounded-full border border-black/20" style={{ backgroundColor: find(manifest.seats, id, 'Sitzplatz').color }} />
                <h3 className={`${headingStyle} min-w-0 flex-1 truncate`}>{name}</h3>
                {id === seatId ? (
                  <span className="py-1 text-sm text-ink-soft">sitzt hier</span>
                ) : (
                  <button type="button" className={`${buttonStyle} py-1`} aria-label={isTest ? `Als ${name} spielen` : `Gerät an ${name} geben`} onClick={() => passTo(id)}>
                    {isTest ? 'Übernehmen' : 'Weitergeben'}
                  </button>
                )}
              </div>
              {view && <Secrets view={view} />}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Wer an welchem Gerät sitzt. */
function LiveSeats({ room }: { room: Room }) {
  const { manifest, seatId, transport } = useSession()
  const { table } = usePlayerView()
  const { code, isHost, members, presentSeatIds } = room

  async function release(id: string, name: string) {
    if (!confirm(`Platz von ${name} freigeben? Wer ihn danach über den Link nimmt, übernimmt auch die verdeckten Karten.`)) return
    try {
      await transport.release?.(id)
    } catch (error) {
      useGameSession.getState().notify(describeError(error)[0]!.message)
    }
  }
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">Mit dem Link oder dem Raumcode {formatCode(code)} kommen alle an ihren Platz zurück, solange sie denselben Browser benutzen. Freie Plätze kann jede Person mit dem Link nehmen.</p>
      <CopyLink code={code} />
      <ul className="space-y-3">
        {seatedIds(manifest, table).map((id) => {
          const member = members.find((other) => other.seatId === id)
          const name = member?.displayName ?? 'Platz ist frei'
          return (
            <li key={id} className="flex items-center gap-2 border-t border-line pt-3">
              <span className="size-3 shrink-0 rounded-full border border-black/20" style={{ backgroundColor: find(manifest.seats, id, 'Sitzplatz').color }} />
              <div className="min-w-0 flex-1">
                <h3 className={`${headingStyle} truncate`}>
                  {name}
                  {id === seatId && ' (du)'}
                </h3>
                {member && id !== seatId && <p className="text-xs text-ink-soft">{presentSeatIds.includes(id) ? 'ist gerade da' : 'ist gerade nicht da'}</p>}
              </div>
              {isHost && member && id !== seatId && (
                <button type="button" className={`${buttonStyle} py-1`} aria-label={`Platz von ${name} freigeben`} onClick={() => void release(id, name)}>
                  Freigeben
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Verdeckte Karten und geheime Zähler eines Platzes. */
function Secrets({ view }: { view: PlayerView }) {
  const { manifest } = useSession()
  const inspect = useGameSession((store) => store.inspect)
  const counters = Object.entries(view.counters)
  return (
    <>
      {Object.entries(view.hiddenZones[view.seatId!] ?? {}).map(([zoneId, cards]) => (
        <div key={zoneId}>
          <p className="mb-1 text-xs text-ink-soft">
            {find(manifest.hiddenZones, zoneId, 'Zone').name}
            {cards?.length === 0 && ': leer'}
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {cards?.map((card) => {
              if (card.kind !== 'face') return null
              const face = cardFace(manifest, card.deckId, card.componentId)
              const { name } = find(manifest.components, card.componentId, 'Karte')
              return (
                <li key={card.cardId}>
                  <button
                    type="button"
                    className="block cursor-zoom-in rounded-md"
                    aria-label={`${name} vergrößern`}
                    title={name}
                    onClick={() => inspect({ face, name, size: find(manifest.decks, card.deckId, 'Deck').cardSize, isPinned: true })}
                  >
                    <CardFace face={face} width="3.75rem" hasDetails={false} />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      {counters.length > 0 && (
        <p className="text-xs text-ink-soft">
          Geheim: {counters.map(([id, value]) => `${find(manifest.counters, id, 'Zähler').name} ${value}`).join(', ')}
        </p>
      )}
    </>
  )
}
