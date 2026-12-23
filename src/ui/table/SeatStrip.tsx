import { useEffect } from 'react'
import { useGameSession } from '../../app/game-session.ts'
import { usePlayerView, useSession } from '../../app/hooks.ts'
import { seatName } from '../../app/names.ts'
import { find } from '../../engine/index.ts'
import { seatedIds } from '../../renderer-3d/views.ts'

/** Testtisch: mit einem Klick auf einen anderen Platz, immer sichtbar über der Hand. */
export function SeatStrip() {
  const { manifest, seatId } = useSession()
  const { table } = usePlayerView()
  const passTo = useGameSession((store) => store.passTo)
  const seats = seatedIds(manifest, table)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const isTyping = event.target instanceof Element && event.target.closest('input, textarea, select, dialog')
      // event.code, weil Umschalt+1 je nach Tastatur ein anderes Zeichen ergibt.
      const seat = seats[Number(/^Digit([1-9])$/.exec(event.code)?.[1] ?? 0) - 1]
      if (seat !== undefined && event.shiftKey && !isTyping && !event.ctrlKey && !event.metaKey && !event.altKey) passTo(seat)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div role="group" aria-label="Platz wechseln" className="-mb-2 flex shrink-0 gap-1 overflow-x-auto px-3 md:justify-center">
      {seats.map((id, i) => {
        const isOwn = id === seatId
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isOwn}
            title={`Als ${seatName(manifest, table, id)} spielen${i < 9 ? ` (Umschalt + ${i + 1})` : ''}`}
            className={`flex cursor-pointer items-center gap-2 rounded-t-md px-3.5 pt-1.5 pb-2.5 text-sm whitespace-nowrap ${isOwn ? 'bg-paper font-medium' : 'bg-paper-deep/75 hover:bg-paper-deep'}`}
            onClick={() => passTo(id)}
          >
            <span className="size-2.5 rounded-full border border-black/20" style={{ backgroundColor: find(manifest.seats, id, 'Sitzplatz').color }} />
            {seatName(manifest, table, id)}
            {table.activeSeatId === id && <span className="rounded bg-ochre px-1 text-xs font-normal">am Zug</span>}
          </button>
        )
      })}
    </div>
  )
}
