import { useDrag } from '../../app/drag.ts'
import { usePlayerView, useSession } from '../../app/hooks.ts'
import { seatName } from '../../app/names.ts'
import { find, lookup } from '../../engine/index.ts'
import { Counter, TokenControls } from '../../renderer-2d/Counters.tsx'
import { TableList } from '../../renderer-2d/SelectionPanel.tsx'
import { seatedIds } from '../../renderer-3d/views.ts'
import { headingStyle } from '../styles.ts'

/** Tisch-Zähler, alle Plätze mit ihren öffentlichen Werten und die Liste der Teile. */
export function Overview() {
  const { manifest, seatId: ownSeatId } = useSession()
  const { table, hiddenZones, counters } = usePlayerView()
  const draggedToken = useDrag(({ item }) => (item?.kind === 'token' ? item.statusTokenId : null))
  const isTarget = draggedToken !== null && find(manifest.statusTokens, draggedToken, 'Marker').attachTo.includes('seat')
  const tableCounters = manifest.counters.filter((counter) => counter.scope === 'table')
  return (
    <div className="space-y-4">
      <div className="space-y-2 empty:hidden">
        {tableCounters.map((counter) => (
          <Counter key={counter.id} counter={counter} value={table.counters.table[counter.id] ?? counter.initial} seatId={null} />
        ))}
        <TokenControls target={{ type: 'table' }} tokens={table.statusTokens.table} />
      </div>
      {seatedIds(manifest, table).map((id) => {
        const isOwn = id === ownSeatId
        return (
          <section key={id} data-seat={id} className={`space-y-2 border-t border-line pt-3 ${isTarget ? 'outline-2 outline-felt' : ''}`}>
            <div className="flex items-center gap-2">
              <span className="size-3 shrink-0 rounded-full border border-black/20" style={{ backgroundColor: find(manifest.seats, id, 'Sitzplatz').color }} />
              <h2 className={`${headingStyle} min-w-0 flex-1 truncate`}>
                {seatName(manifest, table, id)}
                {isOwn && ' (du)'}
              </h2>
              {table.activeSeatId === id && <span className="rounded bg-ochre px-1.5 py-0.5 text-xs">am Zug</span>}
            </div>
            {!isOwn && (
              <p className="text-xs text-ink-soft empty:hidden">
                {Object.entries(hiddenZones[id] ?? {})
                  .map(([zoneId, cards]) => `${find(manifest.hiddenZones, zoneId, 'Zone').name}: ${cards?.length ?? '?'}`)
                  .join(', ')}
              </p>
            )}
            {manifest.counters
              .filter((counter) => counter.scope === 'seat' && (counter.visibility === 'public' || isOwn))
              .map((counter) => {
                const value = counter.visibility === 'owner' ? counters[counter.id] : lookup(table.counters.seats, id)?.[counter.id]
                return value !== undefined && <Counter key={counter.id} counter={counter} value={value} seatId={id} />
              })}
            <TokenControls target={{ type: 'seat', id }} tokens={table.statusTokens.seats[id]} />
          </section>
        )
      })}
      <div className="border-t border-line pt-3">
        <TableList />
      </div>
    </div>
  )
}
