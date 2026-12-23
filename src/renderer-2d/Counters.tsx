import { useGameSession } from '../app/game-session.ts'
import { useSession } from '../app/hooks.ts'
import { lookup, type CounterDefinition, type StatusTarget, type TokenCounts } from '../engine/index.ts'

const stepButton = 'size-7 cursor-pointer rounded border border-line bg-paper-light leading-none hover:bg-paper-deep disabled:cursor-default disabled:opacity-40'

export function Counter({ counter, value, seatId }: { counter: CounterDefinition; value: number; seatId: string | null }) {
  const dispatch = useGameSession((store) => store.dispatch)
  const { name, min, max, display } = counter
  const stage = counter.thresholds?.filter((t) => t.value <= value).sort((a, b) => b.value - a.value)[0]
  const add = (amount: number) => dispatch({ type: 'UPDATE_COUNTER', counterId: counter.id, seatId, operation: 'add', amount })
  return (
    <div className="flex items-center gap-2 text-sm">
      <div className="min-w-0 flex-1">
        <p>
          {name}: <strong>{value}</strong>
          {display !== 'number' && <span className="text-ink-soft"> / {max}</span>}
          {counter.visibility === 'owner' && <span className="text-ink-soft"> (geheim)</span>}
          {stage && <span className="text-ink-soft"> · {stage.label}</span>}
        </p>
        {(display === 'bar' || display === 'track') && (
          <progress className="block h-1.5 w-full" value={value - min} max={max - min} aria-hidden />
        )}
      </div>
      <button type="button" className={stepButton} disabled={value <= min} aria-label={`${name} verringern`} onClick={() => add(-1)}>
        −
      </button>
      <button type="button" className={stepButton} disabled={value >= max} aria-label={`${name} erhöhen`} onClick={() => add(1)}>
        +
      </button>
    </div>
  )
}

/** Marker, die an dieses Ziel passen, mit Knöpfen zum Legen und Entfernen. */
export function TokenControls({ target, tokens }: { target: StatusTarget; tokens: TokenCounts | undefined }) {
  const { manifest } = useSession()
  const dispatch = useGameSession((store) => store.dispatch)
  const fitting = manifest.statusTokens.filter((token) => token.attachTo.includes(target.type))
  if (fitting.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-1.5">
      {fitting.map(({ id, name, description, color, maxStack }) => {
        const count = lookup(tokens ?? {}, id) ?? 0
        // Ein Klick legt den nächsten Marker, nach dem letzten geht es bei null weiter.
        const next = count >= maxStack ? 0 : count + 1
        return (
          <li key={id}>
            <button
              type="button"
              title={description}
              aria-label={`Marker ${name}: ${count}. ${next === 0 ? 'Entfernen' : 'Legen'}`}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs hover:bg-paper-deep ${count > 0 ? 'border-ink font-medium' : 'border-line text-ink-soft'}`}
              onClick={() => dispatch({ type: 'SET_STATUS_TOKEN', statusTokenId: id, target, count: next })}
            >
              <span className={`size-2.5 rounded-full ${count > 0 ? '' : 'opacity-40'}`} style={{ backgroundColor: color }} />
              {name}
              {count > 1 && ` × ${count}`}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
