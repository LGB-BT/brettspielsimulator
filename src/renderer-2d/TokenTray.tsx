import { startDrag, useDrag } from '../app/drag.ts'
import { useSession } from '../app/hooks.ts'
import type { StatusTokenDefinition } from '../engine/index.ts'
import { panelStyle } from '../ui/styles.ts'

const targetNames = { object: 'Teile', zone: 'Zonen', seat: 'Plätze', table: 'den Tisch' }

/** Vorrat an Markern zum Ziehen. Mit der Tastatur geht dasselbe über die Knöpfe in Auswahl und Übersicht. */
export function TokenTray() {
  const { manifest } = useSession()
  const isReturning = useDrag(({ item }) => item?.kind === 'token' && item.from !== null)
  if (manifest.statusTokens.length === 0) return null
  return (
    <div data-token-tray className={`${panelStyle} z-10 flex shrink-0 flex-wrap items-center gap-1.5 p-2 text-xs md:absolute md:bottom-2 md:left-2 md:max-w-[calc(100%-1rem)] ${isReturning ? 'outline-2 outline-felt' : ''}`}>
      <span className="font-medium text-ink-soft">{isReturning ? 'Hier ablegen zum Entfernen' : 'Marker'}</span>
      {!isReturning &&
        manifest.statusTokens.map((token) => (
          <span
            key={token.id}
            title={hint(token)}
            className="flex cursor-grab touch-none items-center gap-1.5 rounded-full border border-line bg-paper-light px-2 py-1 select-none hover:bg-paper-deep"
            onPointerDown={(event) => {
              if (event.button === 0) startDrag(event, { kind: 'token', statusTokenId: token.id, from: null })
            }}
          >
            <span className="size-3 rounded-full" style={{ backgroundColor: token.color }} />
            {token.name}
          </span>
        ))}
    </div>
  )
}

const hint = ({ description, attachTo }: StatusTokenDefinition) =>
  `${description ? `${description} ` : ''}Ziehen auf: ${attachTo.map((target) => targetNames[target]).join(', ')}.`
