import { useMemo } from 'react'
import { useCurrentSession } from '../../app/hooks.ts'
import { describeStep } from '../../app/names.ts'
import { replaySince, replaySinceLastTurn, type GameManifest, type TableState } from '../../engine/index.ts'

export interface HistoryStep {
  /** Revision nach diesem Schritt. */
  seq: number
  turnNumber: number
  text: string
  /** Später zurückgenommen. */
  isUndone: boolean
  /** Selbst eine Rücknahme. */
  isUndo: boolean
}

export function describeHistory(manifest: GameManifest, table: TableState): HistoryStep[] {
  const { start, steps } = replaySince(table, 0)
  return steps.map((step, i) => ({
    seq: step.entry.seq,
    turnNumber: step.entry.turnNumber,
    text: describeStep(manifest, step, steps[i - 1]?.table ?? start),
    isUndone: step.undone,
    isUndo: step.entry.action.type === 'UNDO',
  }))
}

/** Revisionen, an denen ein Zug beginnt, dazu der erste und der letzte Stand. */
export function turnStarts(steps: readonly HistoryStep[]): number[] {
  // Ein Eintrag trägt die Nummer des Zugs, in dem er geschah; danach beginnt der nächste.
  return steps.filter(({ turnNumber }, i) => i === steps.length - 1 || steps[i + 1]!.turnNumber !== turnNumber).map(({ seq }) => seq)
}

/** Der ganze Verlauf in Worten, immer aus der Gegenwart gesehen. */
export function useHistory() {
  const { manifest, state, seatId, replayRevision } = useCurrentSession()
  const { table } = state
  const steps = useMemo(() => describeHistory(manifest, table), [manifest, table])
  const lastTurnEnd = useMemo(() => replaySinceLastTurn(table, seatId).start.revision, [table, seatId])
  return { steps, lastTurnEnd, latest: table.revision, current: replayRevision ?? table.revision, isReplay: replayRevision !== null }
}
