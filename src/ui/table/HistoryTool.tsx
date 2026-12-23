import { useGameSession } from '../../app/game-session.ts'
import { isWide, usePanels } from '../panels.ts'
import { useHistory, type HistoryStep } from './history.ts'

/** Alle Schritte, neueste zuerst, nach Zügen gegliedert. Ein Klick zeigt den Tisch zu diesem Zeitpunkt. */
export function HistoryTool() {
  const { steps, lastTurnEnd, current, isReplay } = useHistory()
  const show = useGameSession((store) => store.showRevision)
  const closeTool = usePanels((panels) => panels.closeTool)

  const turns: { turnNumber: number; steps: HistoryStep[] }[] = []
  for (const step of steps.toReversed()) {
    if (step.isUndo) continue
    const turn = turns.at(-1)
    if (turn?.turnNumber === step.turnNumber) turn.steps.push(step)
    else turns.push({ turnNumber: step.turnNumber, steps: [step] })
  }
  // Der erste ältere Schritt bekommt die Trennlinie.
  const firstSeen = lastTurnEnd > 1 ? steps.findLast((step) => step.seq <= lastTurnEnd && !step.isUndo)?.seq : undefined
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">Ein Klick auf einen Schritt zeigt den Tisch von damals. Am Spielstand ändert das nichts.</p>
      {turns.map(({ turnNumber, steps: entries }) => (
        <section key={turnNumber}>
          <h3 className="mb-1 text-xs font-medium text-ink-soft">{turnNumber === 0 ? 'Aufbau' : `Zug ${turnNumber}`}</h3>
          <ol className="-mx-2">
            {entries.map(({ seq, text, isUndone }) => (
              <li key={seq}>
                {seq === firstSeen && <p className="mx-2 my-2 border-t border-line-strong pt-1 text-xs text-ink-soft">Bis hier ging dein letzter Zug</p>}
                <button
                  type="button"
                  aria-current={isReplay && seq === current ? 'step' : undefined}
                  className={`w-full cursor-pointer rounded-md px-2 py-1 text-left text-sm hover:bg-paper-deep ${isReplay && seq === current ? 'bg-ochre' : ''} ${isUndone ? 'text-ink-soft line-through' : ''}`}
                  title={isUndone ? 'Zurückgenommen' : undefined}
                  onClick={() => {
                    show(seq)
                    if (!isWide()) closeTool()
                  }}
                >
                  {text}
                </button>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
