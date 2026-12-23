import { tableChecksum } from './checksum.ts'
import { notAllowed } from './errors.ts'
import { applyPatch } from './patch.ts'
import type { ActionLogEntry, GameState, PatchOperation, TableState } from './types/index.ts'

interface LoggedDocument {
  revision: number
  actionLog: { seq: number; patch: PatchOperation[]; inversePatch: PatchOperation[] }[]
}

/** Stellt einen früheren Stand eines Dokuments aus seinem Log wieder her. */
export function rewind<T extends LoggedDocument>(document: T, revision: number): T {
  if (!Number.isInteger(revision) || revision < 0 || revision > document.revision) {
    throw new RangeError(`Revision ${revision} gibt es nicht.`)
  }
  let result = document
  for (const entry of document.actionLog.toReversed()) {
    if (entry.seq <= revision) break
    result = applyPatch(result, entry.inversePatch)
  }
  return { ...result, revision, actionLog: document.actionLog.filter((entry) => entry.seq <= revision) }
}

/** Wendet den nächsten Eintrag aus fremder Hand an. Wirft, wenn er nicht zu diesem Stand gehört. */
export function applyEntry(table: TableState, entry: ActionLogEntry): TableState {
  if (entry.seq !== table.revision + 1 || entry.snapshot.checksum !== tableChecksum(table)) {
    throw new RangeError(`Schritt ${entry.seq} passt nicht zu Revision ${table.revision}.`)
  }
  return { ...applyPatch(table, entry.patch), revision: entry.seq, actionLog: [...table.actionLog, entry] }
}

/** Früherer Gesamtstand samt Geheimnissen. */
export function gameAt(state: GameState, revision: number): GameState {
  return {
    table: rewind(state.table, revision),
    server: rewind(state.server, revision),
    seats: Object.fromEntries(Object.entries(state.seats).map(([id, seat]) => [id, rewind(seat, revision)])),
  }
}

// --- Undo und Redo ---

interface History {
  /** Wirksame Aktionen, älteste zuerst. */
  done: number[]
  /** Aufhebbare Rücknahmen, letzte zuletzt. */
  undone: { undoSeq: number; targetSeq: number }[]
}

function readHistory(log: readonly ActionLogEntry[]): History {
  const history: History = { done: [], undone: [] }
  for (const { seq, action } of log) {
    const lastUndo = history.undone.at(-1)
    if (action.type !== 'UNDO') {
      history.done.push(seq)
      history.undone = []
    } else if (lastUndo?.undoSeq === action.targetSeq) {
      history.undone.pop()
      history.done.push(lastUndo.targetSeq)
    } else {
      history.done.pop()
      history.undone.push({ undoSeq: seq, targetSeq: action.targetSeq })
    }
  }
  return history
}

/** Wer die letzte wirksame Aktion zurücknehmen darf. null, wenn es nichts zurückzunehmen gibt. */
export const undoSeat = (table: TableState): string | null =>
  entryAt(table, readHistory(table.actionLog).done.at(-1))?.seatId ?? null

/** Wer die letzte Rücknahme aufheben darf. null, wenn es keine gibt. */
export const redoSeat = (table: TableState): string | null =>
  entryAt(table, readHistory(table.actionLog).undone.at(-1)?.undoSeq)?.seatId ?? null

export function undoStep(state: GameState, seatId: string, now: string): GameState {
  const target = entryAt(state.table, readHistory(state.table.actionLog).done.at(-1))
  if (!target || target.seatId === null) notAllowed('Es gibt nichts zurückzunehmen.')
  if (target.seatId !== seatId) notAllowed('Die letzte Aktion stammt von einer anderen Person.')
  return revert(state, target.seq, seatId, now)
}

export function redoStep(state: GameState, seatId: string, now: string): GameState {
  const target = entryAt(state.table, readHistory(state.table.actionLog).undone.at(-1)?.undoSeq)
  if (!target) notAllowed('Es gibt keine Rücknahme aufzuheben.')
  if (target.seatId !== seatId) notAllowed('Die Rücknahme stammt von einer anderen Person.')
  return revert(state, target.seq, seatId, now)
}

function entryAt(table: TableState, seq: number | undefined) {
  return seq === undefined ? undefined : table.actionLog[seq - 1]
}

/** Hängt die Umkehrung eines Eintrags als neuen Eintrag an, in allen Dokumenten. */
function revert(state: GameState, targetSeq: number, seatId: string, now: string): GameState {
  const { table } = state
  const seq = table.revision + 1
  const revertDocument = <T extends LoggedDocument>(document: T): T => {
    const target = document.actionLog.find((entry) => entry.seq === targetSeq)
    if (!target) return { ...document, revision: seq }
    const entry = { seq, patch: target.inversePatch, inversePatch: target.patch }
    return { ...applyPatch(document, entry.patch), revision: seq, actionLog: [...document.actionLog, entry] }
  }
  const target = table.actionLog[targetSeq - 1]!
  const entry: ActionLogEntry = {
    seq,
    at: now,
    turnNumber: table.turnNumber,
    seatId,
    playerId: table.seats[seatId]?.playerId ?? null,
    snapshot: { revision: table.revision, checksum: tableChecksum(table) },
    action: { type: 'UNDO', targetSeq },
    patch: target.inversePatch,
    inversePatch: target.patch,
  }
  return {
    table: { ...applyPatch(table, entry.patch), revision: seq, actionLog: [...table.actionLog, entry] },
    server: revertDocument(state.server),
    seats: Object.fromEntries(Object.entries(state.seats).map(([id, seat]) => [id, revertDocument(seat)])),
  }
}

// --- Replay ---

export interface ReplayStep {
  entry: ActionLogEntry
  /** Öffentlicher Stand nach diesem Schritt. */
  table: TableState
  /** Später zurückgenommen, also am aktuellen Stand nicht mehr beteiligt. */
  undone: boolean
}

export interface Replay {
  start: TableState
  steps: ReplayStep[]
}

/** Alle Schritte nach einer Revision. Arbeitet nur mit öffentlichen Daten. */
export function replaySince(table: TableState, revision: number): Replay {
  const start = rewind(table, revision)
  const done = new Set(readHistory(table.actionLog).done)
  let current = start
  const steps = table.actionLog.slice(revision).map((entry) => {
    current = {
      ...applyPatch(current, entry.patch),
      revision: entry.seq,
      actionLog: table.actionLog.slice(0, entry.seq),
    }
    return { entry, table: current, undone: entry.action.type !== 'UNDO' && !done.has(entry.seq) }
  })
  return { start, steps }
}

/** „Was ist seit meinem letzten Zug passiert?“ Ohne eigenen Zug beginnt die Liste nach dem Aufbau. */
export function replaySinceLastTurn(table: TableState, seatId: string): Replay {
  const done = new Set(readHistory(table.actionLog).done)
  const lastTurn = table.actionLog.findLast(
    (entry) => done.has(entry.seq) && entry.seatId === seatId && entry.action.type === 'END_TURN',
  )
  const setup = table.actionLog.find((entry) => entry.action.type === 'SETUP')
  return replaySince(table, lastTurn?.seq ?? setup?.seq ?? 0)
}

/** Erster Log-Eintrag, dessen Prüfsumme nicht zum wiederhergestellten Stand passt, sonst null. */
export function findLogMismatch(table: TableState): number | null {
  const { start, steps } = replaySince(table, 0)
  let before = start
  for (const { entry, table: after } of steps) {
    if (entry.snapshot.revision !== before.revision || entry.snapshot.checksum !== tableChecksum(before)) {
      return entry.seq
    }
    before = after
  }
  return null
}
