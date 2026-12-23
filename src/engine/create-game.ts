import { Draft, find } from './draft.ts'
import { invalid } from './errors.ts'
import { shuffled, type Random } from './random.ts'
import type { CardCount, GameManifest, GameState, SeatPrivateState, TableState } from './types/index.ts'

export interface NewGame {
  /** Muss bereits geprüft sein (validateDocument und checkManifestReferences). */
  manifest: GameManifest
  scenarioId: string
  tableId: string
  mode: TableState['mode']
  players: readonly { seatId: string; playerId: string; displayName: string }[]
  /** ISO-Zeitstempel. */
  now: string
  random: Random
}

/** Baut ein Szenario auf und startet den ersten Zug. */
export function createGame({ manifest, scenarioId, tableId, mode, players, now, random }: NewGame): GameState {
  const scenario = find(manifest.scenarios, scenarioId, 'Szenario')
  const range = scenario.players ?? manifest.players
  if (players.length < range.min || players.length > range.max) {
    invalid(`Dieses Szenario braucht ${range.min} bis ${range.max} Personen.`)
  }
  if (new Set(players.map((p) => p.seatId)).size < players.length) invalid('Ein Platz ist doppelt vergeben.')
  for (const { seatId } of players) find(manifest.seats, seatId, 'Sitzplatz')

  const draft = new Draft(emptyState(manifest, scenarioId, tableId, mode, players), manifest, random)
  const { table } = draft
  const occupied = draft.occupiedSeats()

  // Material
  const placed = new Map<string, string>()
  for (const placement of scenario.placements) {
    if (placement.seatId !== undefined && !occupied.includes(placement.seatId)) continue
    const component = find(manifest.components, placement.componentId, 'Material')
    const deck = manifest.decks.find((d) => d.cards.some((card) => card.componentId === component.id))
    const angle = ((placement.rotationDeg ?? 0) * Math.PI) / 360
    const id = draft.newId()
    placed.set(placement.id, id)
    table.set(['objects', id], {
      kind: 'open',
      componentId: component.id,
      ...(component.kind === 'card' && deck && { deckId: deck.id }),
      position: placement.position,
      rotation: { x: 0, y: Math.sin(angle), z: 0, w: Math.cos(angle) },
      zoneId: placement.zoneId ?? draft.zoneAt(placement.position),
      locked: placement.locked ?? false,
      ...(component.kind === 'die' && { dieValue: 1 }),
    })
  }

  // Stapel und Ereignis-Pools
  const pileCards = (deckId: string, selection: CardCount[] | undefined, shuffle: boolean) => {
    const cards = selection ?? find(manifest.decks, deckId, 'Deck').cards
    const list = cards.flatMap(({ componentId, count }) => Array<string>(count).fill(componentId))
    return shuffle ? shuffled(list, random) : list
  }
  const piles = new Map<string, string>()
  for (const { deckId, zoneId, shuffle, cards } of scenario.deckSetups) {
    piles.set(deckId, draft.addPile(deckId, zoneId, null, pileCards(deckId, cards, shuffle)))
  }
  for (const { id, deckId, zoneId, shuffle, cards } of scenario.eventPools) {
    draft.addPile(deckId, zoneId, id, pileCards(deckId, cards, shuffle))
  }

  // Verdeckte Zonen und Austeilen
  for (const seatId of occupied) {
    table.set(['hiddenZones', seatId], {})
    for (const zone of manifest.hiddenZones) {
      if (zone.seats !== 'each' && !zone.seats.includes(seatId)) continue
      draft.seat(seatId).set(['hiddenZones', zone.id], [])
      table.set(['hiddenZones', seatId, zone.id], { backs: zone.countVisibility === 'public' ? {} : null })
    }
  }
  for (const { deckId, hiddenZoneId, count } of scenario.deals) {
    const { seats } = draft.hiddenZone(hiddenZoneId)
    const pileId = piles.get(deckId) ?? invalid(`Deck „${deckId}“ ist nicht aufgebaut.`)
    for (const seatId of occupied) {
      if (seats !== 'each' && !seats.includes(seatId)) continue
      draft.addToHiddenZone(seatId, hiddenZoneId, draft.drawFromPile(pileId, count))
    }
  }

  // Zähler und Marker
  for (const seatId of occupied) table.set(['counters', 'seats', seatId], {})
  for (const counter of manifest.counters) {
    for (const seatId of counter.scope === 'table' ? [null] : occupied) {
      const override = scenario.counterOverrides.findLast(
        (o) => o.counterId === counter.id && (o.seatId === undefined || o.seatId === seatId),
      )
      draft.setCounter(counter, seatId, override?.value ?? counter.initial)
    }
  }
  for (const { statusTokenId, target, count } of scenario.initialStatusTokens) {
    if (target.type === 'table') table.set(['statusTokens', 'table', statusTokenId], count)
    else {
      const id = target.type === 'placement' ? placed.get(target.id) : target.id
      if (id === undefined || (target.type === 'seat' && !occupied.includes(id))) continue
      const group = { placement: 'objects', seat: 'seats', zone: 'zones' }[target.type]
      if (table.get(['statusTokens', group, id]) === undefined) table.set(['statusTokens', group, id], {})
      table.set(['statusTokens', group, id, statusTokenId], count)
    }
  }

  table.set(['status'], 'running')
  table.set(['turnNumber'], 1)
  table.set(['roundNumber'], 1)
  table.set(['activeSeatId'], occupied[0])
  table.set(['phaseId'], manifest.phases?.[0]?.id ?? null)
  const eventObjectIds = scenario.eventPools
    .filter((pool) => pool.trigger !== 'manual')
    .flatMap((pool) => draft.drawEvents(pool))
  return draft.commit({ type: 'SETUP', scenarioId, eventObjectIds }, null, now)
}

function emptyState(
  manifest: GameManifest,
  scenarioId: string,
  tableId: string,
  mode: TableState['mode'],
  players: NewGame['players'],
): GameState {
  const common = { schemaVersion: 1, tableId, revision: 0 } as const
  const seatEntry = (seatId: string): [string, TableState['seats'][string]] => {
    const player = players.find((p) => p.seatId === seatId)
    return [seatId, { playerId: player?.playerId ?? null, displayName: player?.displayName ?? null }]
  }
  const privateSeat = (seatId: string): SeatPrivateState => ({
    ...common, scope: 'seat', seatId, hiddenZones: {}, knownObjects: {}, counters: {}, notes: [], actionLog: [],
  })
  return {
    table: {
      ...common,
      game: { id: manifest.id, version: manifest.version },
      scenarioId,
      mode,
      status: 'setup',
      turnNumber: 0,
      roundNumber: 0,
      activeSeatId: null,
      phaseId: null,
      turnDeadline: null,
      seats: Object.fromEntries(manifest.seats.map((seat) => seatEntry(seat.id))),
      objects: {},
      piles: {},
      hiddenZones: {},
      counters: { table: {}, seats: {} },
      statusTokens: { table: {}, seats: {}, zones: {}, objects: {} },
      actionLog: [],
    },
    seats: Object.fromEntries(players.map(({ seatId }) => [seatId, privateSeat(seatId)])),
    server: { ...common, scope: 'server', piles: {}, knownObjects: {}, actionLog: [] },
  }
}
