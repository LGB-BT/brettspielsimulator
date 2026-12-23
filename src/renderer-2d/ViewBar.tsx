import { useEffect, useState } from 'react'
import { usePlayerView, useSession } from '../app/hooks.ts'
import { seatName } from '../app/names.ts'
import { mats, useTableSettings, type Mat } from '../app/table-settings.ts'
import { find } from '../engine/index.ts'
import { hasBoard, seatedIds, type ViewName } from '../renderer-3d/views.ts'
import { useNotes } from './Notes.tsx'
import { panelStyle, quietButtonStyle } from '../ui/styles.ts'

const small = `${quietButtonStyle} px-2 py-1 text-xs whitespace-nowrap`

/** Ansichten, Unterlage, Raster und Notizen. */
export function ViewBar() {
  const { manifest } = useSession()
  const { table } = usePlayerView()
  const { mat, isSnapping, setMat, setSnapping, show } = useTableSettings()
  const { add, canAdd } = useNotes()
  const [isOpen, setOpen] = useState(false)
  const seats = seatedIds(manifest, table)
  const views: { name: ViewName; label: string; key: string | null; color?: string }[] = [
    { name: 'table', label: 'Tisch', key: '0' },
    { name: 'top', label: 'Von oben', key: 'o' },
    ...(hasBoard(manifest, table) ? [{ name: 'board' as const, label: 'Spielplan', key: 'p' }] : []),
    ...seats.map((id, i) => ({
      name: `seat:${id}` as const,
      label: seatName(manifest, table, id),
      key: i < 6 ? `${i + 1}` : null,
      color: find(manifest.seats, id, 'Sitzplatz').color,
    })),
  ]

  const byKey = Object.fromEntries(views.flatMap(({ name, key }) => (key ? [[key, name]] : []))) as Record<string, ViewName>
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const isTyping = event.target instanceof Element && event.target.closest('input, textarea, select, dialog')
      const name = byKey[event.key.toLowerCase()]
      if (name && !isTyping && !event.ctrlKey && !event.metaKey && !event.altKey) show(name)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={`${panelStyle} z-10 flex shrink-0 items-center gap-1 overflow-x-auto p-1 text-xs md:absolute md:top-2 md:left-2 md:max-w-[calc(100%-1rem)]`}>
      {views.filter(({ color }) => isOpen || !color).map(({ name, label, key, color }) => (
        <button key={name} type="button" className={small} title={`${color ? `Blick vom Platz ${label}` : `Ansicht: ${label}`}${key ? ` (Taste ${key.toUpperCase()})` : ''}`} onClick={() => show(name)}>
          {color && <span className="mr-1 inline-block size-2 rounded-full" style={{ backgroundColor: color }} />}
          {label}
        </button>
      ))}
      {isOpen && (
        <>
          <select aria-label="Unterlage" className="ml-1 rounded border border-line bg-paper-light px-1 py-1" value={mat} onChange={(event) => setMat(event.target.value as Mat)}>
            {Object.entries(mats).map(([id, { name }]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1 px-1 whitespace-nowrap">
            <input type="checkbox" checked={isSnapping} onChange={(event) => setSnapping(event.target.checked)} />
            Raster
          </label>
        </>
      )}
      <button type="button" className={small} disabled={!canAdd} onClick={add}>
        + Notiz
      </button>
      <button type="button" className={small} aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>
        {isOpen ? 'Weniger' : 'Mehr'}
      </button>
    </div>
  )
}
