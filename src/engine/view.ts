import { EngineError } from './errors.ts'
import type { GameState, Note, SeatPrivateState, TableState } from './types/index.ts'

/** Karte in einer verdeckten Zone, aus Sicht einer Person. */
export type VisibleCard =
  | { kind: 'face'; cardId: string; componentId: string; deckId: string }
  /** Platzhalter: nur die Rückseite des Decks. key ist eine Position, keine Karten-ID. */
  | { kind: 'back'; key: string; deckId: string }

export interface PlayerView {
  /** null für Zuschauende. */
  seatId: string | null
  table: TableState
  /** Seat-ID → Zonen-ID → Karten. null, wenn selbst die Anzahl geheim ist. */
  hiddenZones: Record<string, Record<string, VisibleCard[] | null>>
  /** Selbst verdeckt ausgelegte Karten: Objekt-ID → Material-ID. */
  knownObjects: Record<string, string>
  /** Eigene geheime Zähler. */
  counters: Record<string, number>
  notes: readonly Note[]
}

/**
 * Sicht einer Person auf den Gesamtstand. Fremde verdeckte Karten werden zu Rückseiten.
 * seatId null ergibt die Sicht für Zuschauende.
 */
export function getVisibleStateForPlayer(state: GameState, seatId: string | null): PlayerView {
  if (seatId === null) return buildPlayerView(state.table, null)
  if (!Object.hasOwn(state.seats, seatId)) {
    throw new EngineError('NOT_ALLOWED', 'Dieser Platz ist nicht besetzt.')
  }
  return buildPlayerView(state.table, state.seats[seatId]!)
}

/**
 * Baut die Sicht nur aus dem öffentlichen und dem eigenen privaten Dokument. Fremde Geheimnisse
 * können deshalb nicht durchrutschen, und Clients im Mehrspielerbetrieb nutzen dieselbe Funktion.
 */
export function buildPlayerView(table: TableState, own: SeatPrivateState | null): PlayerView {
  const hiddenZones: PlayerView['hiddenZones'] = {}
  for (const [seatId, zones] of Object.entries(table.hiddenZones)) {
    hiddenZones[seatId] = Object.fromEntries(
      Object.entries(zones).map(([zoneId, { backs }]) => {
        const ownCards = own?.seatId === seatId ? own.hiddenZones[zoneId] : undefined
        if (ownCards) return [zoneId, ownCards.map((card) => ({ kind: 'face' as const, ...card }))]
        if (!backs) return [zoneId, null]
        const deckIds = Object.keys(backs).sort().flatMap((id) => Array<string>(backs[id]!).fill(id))
        return [zoneId, deckIds.map((deckId, i) => ({ kind: 'back' as const, key: `${seatId}/${zoneId}/${i}`, deckId }))]
      }),
    )
  }
  return {
    seatId: own?.seatId ?? null,
    table,
    hiddenZones,
    knownObjects: own?.knownObjects ?? {},
    counters: own?.counters ?? {},
    notes: own?.notes ?? [],
  }
}
