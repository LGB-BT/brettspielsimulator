import { useEffect, useState } from 'react'
import { useGameSession } from '../../app/game-session.ts'
import { Icon } from '../Icon.tsx'
import { panelStyle, primaryButtonStyle, quietButtonStyle } from '../styles.ts'
import { turnStarts, useHistory } from './history.ts'

const stepMs = 1200

/** Spult schrittweise oder zugweise durch die Partie. Der Spielstand bleibt dabei unverändert. */
export function Scrubber() {
  const { steps, latest, current, lastTurnEnd, isReplay } = useHistory()
  const show = useGameSession((store) => store.showRevision)
  const [isPlaying, setPlaying] = useState(false)

  useEffect(() => {
    if (!isPlaying) return
    if (!isReplay) return setPlaying(false)
    const timer = setTimeout(() => show(current + 1), stepMs)
    return () => clearTimeout(timer)
  }, [isPlaying, isReplay, current, show])

  const turns = turnStarts(steps)
  const jump = (revision: number | undefined) => {
    setPlaying(false)
    if (revision !== undefined) show(revision)
  }
  const play = () => {
    // Aus der Gegenwart heraus beginnt die Wiedergabe nach dem eigenen letzten Zug.
    if (!isReplay) show(lastTurnEnd < latest ? lastTurnEnd : 1)
    setPlaying(!isPlaying)
  }
  const text = steps[current - 1]?.text
  const small = `${quietButtonStyle} px-1.5`
  const [isFirst, isLast] = [current <= 1, !isReplay]
  return (
    <section aria-label="Verlauf abspielen" className={`${panelStyle} mx-auto w-full max-w-2xl shrink-0 px-3 py-2`}>
      <div className="flex items-center gap-1">
        <button type="button" className={small} disabled={isFirst} aria-label="Einen Zug zurück" title="Einen Zug zurück" onClick={() => jump(turns.findLast((seq) => seq < current))}>
          <Icon name="first" />
        </button>
        <button type="button" className={small} disabled={isFirst} aria-label="Einen Schritt zurück" title="Einen Schritt zurück" onClick={() => jump(current - 1)}>
          <Icon name="back" />
        </button>
        <button type="button" className={small} disabled={latest <= 1} aria-label={isPlaying ? 'Anhalten' : 'Abspielen'} title={isPlaying ? 'Anhalten' : 'Abspielen'} onClick={play}>
          <Icon name={isPlaying ? 'pause' : 'play'} />
        </button>
        <button type="button" className={small} disabled={isLast} aria-label="Einen Schritt vor" title="Einen Schritt vor" onClick={() => jump(current + 1)}>
          <Icon name="next" />
        </button>
        <button type="button" className={small} disabled={isLast} aria-label="Einen Zug vor" title="Einen Zug vor" onClick={() => jump(turns.find((seq) => seq > current))}>
          <Icon name="last" />
        </button>
        <input
          type="range"
          min={1}
          max={Math.max(latest, 1)}
          value={current}
          disabled={latest <= 1}
          aria-label="Schritt"
          aria-valuetext={`Schritt ${current} von ${latest}: ${text ?? ''}`}
          className="mx-2 min-w-0 flex-1 cursor-pointer"
          onChange={(event) => jump(Number(event.target.value))}
        />
        <span className="text-xs whitespace-nowrap text-ink-soft tabular-nums">
          {current} / {latest}
        </span>
      </div>
      <div className="flex min-h-8 items-center gap-3">
        <p className="line-clamp-2 min-w-0 flex-1 text-sm" aria-live={isPlaying ? 'polite' : 'off'}>
          {text}
        </p>
        {isReplay && (
          <button type="button" className={`${primaryButtonStyle} shrink-0 py-1`} onClick={() => jump(latest)}>
            Zur Gegenwart
          </button>
        )}
      </div>
    </section>
  )
}
