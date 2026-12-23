import { useGameSession, type Selection } from '../app/game-session.ts'
import { usePlayerView, useSession } from '../app/hooks.ts'
import { objectName } from '../app/names.ts'
import { find, lookup, type GameManifest, type PlayerView } from '../engine/index.ts'
import { CardFace } from './CardFace.tsx'
import { TokenControls } from './Counters.tsx'
import { printedFace } from './faces.ts'
import { Icon } from '../ui/Icon.tsx'
import { objectSize } from '../renderer-3d/measures.ts'
import { stackAbove } from '../renderer-3d/stacking.ts'
import { buttonStyle, headingStyle, panelStyle, quietButtonStyle } from '../ui/styles.ts'

/** Aktionen für das, was auf dem Tisch ausgewählt ist, als Zettel am Rand des Tischs. */
export function SelectionPanel() {
  const { manifest } = useSession()
  const view = usePlayerView()
  const selection = useGameSession((store) => store.selection)
  const select = useGameSession((store) => store.select)
  if (!selection || !exists(view, selection)) return null
  return (
    <div
      role="group"
      aria-label="Auswahl"
      className={`${panelStyle} z-20 space-y-3 overflow-y-auto p-3 max-md:fixed max-md:inset-x-2 max-md:bottom-16 max-md:max-h-[50dvh] md:absolute md:top-14 md:right-2 md:max-h-[calc(100%-4rem)] md:w-60`}
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className={headingStyle}>{selectionName(manifest, view, selection)}</h2>
        <button type="button" className={`${quietButtonStyle} -mt-1 -mr-1 px-1.5`} aria-label="Auswahl schließen" onClick={() => select(null)}>
          <Icon name="close" className="size-4" />
        </button>
      </div>
      {selection.kind === 'object' && <ObjectActions id={selection.id} />}
      {selection.kind === 'pile' && <PileActions id={selection.id} />}
      {selection.kind === 'zone' && (
        <TokenControls target={{ type: 'zone', id: selection.id }} tokens={view.table.statusTokens.zones[selection.id]} />
      )}
    </div>
  )
}

const exists = ({ table }: PlayerView, { kind, id }: Selection) =>
  kind === 'zone' || lookup<unknown>(kind === 'object' ? table.objects : table.piles, id) !== undefined

function selectionName(manifest: GameManifest, view: PlayerView, { kind, id }: Selection): string {
  if (kind === 'object') return objectName(manifest, view, id)
  if (kind === 'zone') return find(manifest.zones, id, 'Zone').name
  const { deckId, count } = view.table.piles[id]!
  return `Stapel ${find(manifest.decks, deckId, 'Deck').name} (${count})`
}

function ObjectActions({ id }: { id: string }) {
  const { manifest, seatId } = useSession()
  const view = usePlayerView()
  const { table, hiddenZones, knownObjects } = view
  const { dispatch, inspect } = useGameSession.getState()
  const object = table.objects[id]!
  const component = object.kind === 'open' ? find(manifest.components, object.componentId, 'Material') : null
  const isCard = object.deckId !== undefined
  const face = printedFace(manifest, object, lookup(knownObjects, id))
  const size = objectSize(manifest, object)
  const above = stackAbove(manifest, table, id).length

  const turn = () => {
    const { y, w } = object.rotation
    const angle = Math.atan2(y, w) - Math.PI / 8 // halber Winkel: 45° im Uhrzeigersinn
    dispatch({ type: 'MOVE_PIECE', objectId: id, position: object.position, rotation: { x: 0, y: Math.sin(angle), z: 0, w: Math.cos(angle) } })
  }
  return (
    <>
      {face && <CardFace face={face} size={size} width="100%" />}
      {above > 0 && <p className="text-sm">{above === 1 ? 'Ein Teil liegt darauf und wandert' : `${above} Teile liegen darauf und wandern`} beim Verschieben mit.</p>}
      <div className="flex flex-wrap gap-2">
        {component?.kind === 'die' && (
          <button type="button" className={buttonStyle} onClick={() => dispatch({ type: 'ROLL_DICE', objectIds: [id] })}>
            Würfeln
          </button>
        )}
        {isCard && (
          <button type="button" className={buttonStyle} onClick={() => dispatch({ type: 'FLIP_CARD', objectId: id })}>
            Umdrehen
          </button>
        )}
        {isCard &&
          openZones(manifest, hiddenZones[seatId]).map((zoneId) => (
            <button key={zoneId} type="button" className={buttonStyle} onClick={() => dispatch({ type: 'TAKE_TO_HIDDEN_ZONE', objectId: id, hiddenZoneId: zoneId })}>
              Nehmen: {find(manifest.hiddenZones, zoneId, 'Zone').name}
            </button>
          ))}
        {face && (
          <button type="button" className={buttonStyle} onClick={() => inspect({ face, size, name: objectName(manifest, view, id), isPinned: true })}>
            Lupe
          </button>
        )}
        {!object.locked && component?.kind !== 'die' && (
          <button type="button" className={buttonStyle} onClick={turn}>
            45° drehen
          </button>
        )}
      </div>
      <TokenControls target={{ type: 'object', id }} tokens={table.statusTokens.objects[id]} />
    </>
  )
}

/** Eigene verdeckte Zonen, in die noch eine Karte passt. */
const openZones = (manifest: GameManifest, zones: PlayerView['hiddenZones'][string] = {}) =>
  Object.entries(zones).flatMap(([id, cards]) => {
    const { capacity = Infinity } = find(manifest.hiddenZones, id, 'Zone')
    return (cards?.length ?? 0) < capacity ? [id] : []
  })

function PileActions({ id }: { id: string }) {
  const { manifest, seatId } = useSession()
  const { table, hiddenZones } = usePlayerView()
  const dispatch = useGameSession((store) => store.dispatch)
  const { deckId, eventPoolId, count } = table.piles[id]!
  // Zonen mit offenen Karten dieses Decks, etwa die Ablage.
  const collectable = manifest.zones.filter((zone) =>
    Object.values(table.objects).some((object) => object.zoneId === zone.id && object.deckId === deckId && !object.locked),
  )
  return (
    <div className="flex flex-wrap gap-2">
      {eventPoolId !== null && count > 0 && (
        <button type="button" className={buttonStyle} onClick={() => dispatch({ type: 'DRAW_EVENT', eventPoolId })}>
          Ereignis aufdecken
        </button>
      )}
      {eventPoolId === null && count > 0 &&
        openZones(manifest, hiddenZones[seatId]).map((zoneId) => (
          <button key={zoneId} type="button" className={buttonStyle} onClick={() => dispatch({ type: 'DRAW_TO_HIDDEN_ZONE', pileId: id, hiddenZoneId: zoneId, count: 1 })}>
            1 ziehen: {find(manifest.hiddenZones, zoneId, 'Zone').name}
          </button>
        ))}
      {count > 1 && (
        <button type="button" className={buttonStyle} onClick={() => dispatch({ type: 'SHUFFLE_DECK', pileId: id })}>
          Mischen
        </button>
      )}
      {collectable.map((zone) => (
        <button key={zone.id} type="button" className={buttonStyle} onClick={() => dispatch({ type: 'SHUFFLE_DECK', pileId: id, collectFromZoneId: zone.id })}>
          „{zone.name}“ einmischen
        </button>
      ))}
    </div>
  )
}

/** Alles auf dem Tisch als Liste: für die Tastatur, für Screenreader und für leere Stapel. */
export function TableList() {
  const { manifest } = useSession()
  const view = usePlayerView()
  const select = useGameSession((store) => store.select)
  const items: Selection[] = [
    ...Object.keys(view.table.piles).map((id) => ({ kind: 'pile' as const, id })),
    ...Object.entries(view.table.objects).flatMap(([id, object]) => (object.locked && !printedFace(manifest, object, undefined) ? [] : [{ kind: 'object' as const, id }])),
    ...(manifest.statusTokens.some((token) => token.attachTo.includes('zone')) ? manifest.zones.map(({ id }) => ({ kind: 'zone' as const, id })) : []),
  ]
  return (
    <details>
      <summary className="cursor-pointer text-sm">Auf dem Tisch</summary>
      <ul className="mt-2 text-sm">
        {items.map((item) => (
          <li key={`${item.kind}-${item.id}`}>
            <button type="button" className="w-full cursor-pointer rounded px-1 py-0.5 text-left hover:bg-paper-deep" onClick={() => select(item)}>
              {selectionName(manifest, view, item)}
            </button>
          </li>
        ))}
      </ul>
    </details>
  )
}
