import { tableChecksum } from './checksum.ts'
import { invalid, notAllowed } from './errors.ts'
import { PatchRecorder } from './patch.ts'
import { createInstanceId, type Random } from './random.ts'
import type {
  CounterDefinition,
  EventPool,
  GameAction,
  GameManifest,
  GameState,
  HiddenZoneDefinition,
  PrivateCard,
  ScenarioDefinition,
  SeatPrivateState,
  ServerPrivateState,
  TableObject,
  TableState,
  Vec3,
} from './types/index.ts'

export type ConcealedOrOpenCard = TableObject & { deckId: string }

/**
 * Ein Spielschritt in Arbeit. Alle Änderungen laufen über diese Klasse, damit öffentliche
 * und geheime Teile zusammenpassen. commit() macht daraus genau einen Log-Eintrag.
 */
export class Draft {
  readonly manifest: GameManifest
  readonly random: Random
  readonly table: PatchRecorder<TableState>
  readonly server: PatchRecorder<ServerPrivateState>
  readonly seats: Map<string, PatchRecorder<SeatPrivateState>>
  private readonly before: GameState

  constructor(state: GameState, manifest: GameManifest, random: Random) {
    this.before = state
    this.manifest = manifest
    this.random = random
    this.table = new PatchRecorder(state.table)
    this.server = new PatchRecorder(state.server)
    this.seats = new Map(Object.entries(state.seats).map(([id, seat]) => [id, new PatchRecorder(seat)]))
  }

  commit(action: GameAction, seatId: string | null, now: string): GameState {
    const { table } = this.before
    const revision = table.revision + 1
    return {
      table: {
        ...this.table.current,
        revision,
        actionLog: [
          ...table.actionLog,
          {
            seq: revision,
            at: now,
            turnNumber: table.turnNumber,
            seatId,
            playerId: seatId === null ? null : (table.seats[seatId]?.playerId ?? null),
            snapshot: { revision: table.revision, checksum: tableChecksum(table) },
            action,
            patch: this.table.patch,
            inversePatch: this.table.inversePatch,
          },
        ],
      },
      server: commitPrivate(this.server, revision),
      seats: Object.fromEntries([...this.seats].map(([id, seat]) => [id, commitPrivate(seat, revision)])),
    }
  }

  // --- Nachschlagen ---

  /** Besetzte Plätze in Zugreihenfolge. */
  occupiedSeats(): string[] {
    return this.manifest.seats.map((seat) => seat.id).filter((id) => this.seats.has(id))
  }

  seat(seatId: string): PatchRecorder<SeatPrivateState> {
    return this.seats.get(seatId) ?? invalid('Dieser Platz ist nicht besetzt.')
  }

  scenario(): ScenarioDefinition {
    return find(this.manifest.scenarios, this.table.current.scenarioId, 'Szenario')
  }

  hiddenZone(id: string): HiddenZoneDefinition {
    return find(this.manifest.hiddenZones, id, 'Verdeckte Zone')
  }

  object(id: string): TableObject {
    return lookup(this.table.current.objects, id) ?? invalid('Dieses Objekt liegt nicht auf dem Tisch.')
  }

  card(id: string): ConcealedOrOpenCard {
    const object = this.object(id)
    if (object.deckId === undefined) invalid('Das ist keine Karte.')
    return object as ConcealedOrOpenCard
  }

  /** Identität einer Karte auf dem Tisch, auch wenn sie verdeckt liegt. Nie öffentlich verwenden. */
  identity(id: string): string {
    const object = this.object(id)
    if (object.kind === 'open') return object.componentId
    const known = lookup(this.server.current.knownObjects, id)
    if (known === undefined) throw new Error(`Identität von ${id} fehlt im Server-Stand.`)
    return known
  }

  newId(): string {
    return createInstanceId(this.random)
  }

  zoneAt(point: Vec3): string | null {
    return zoneAt(this.manifest, point)
  }

  // --- Objekte ---

  removeObject(id: string): void {
    this.table.remove(['objects', id])
    if (lookup(this.table.current.statusTokens.objects, id)) this.table.remove(['statusTokens', 'objects', id])
    this.forgetIdentity(id)
  }

  /** Nach dem Aufdecken oder Entfernen wird das geheime Wissen nicht mehr gebraucht. */
  forgetIdentity(id: string): void {
    for (const document of [this.server, ...this.seats.values()]) {
      if (lookup(document.current.knownObjects, id) !== undefined) document.remove(['knownObjects', id])
    }
  }

  // --- Verdeckte Zonen ---

  addToHiddenZone(seatId: string, zoneId: string, cards: readonly { componentId: string; deckId: string }[]): void {
    const seat = this.seat(seatId)
    const zone = this.hiddenZone(zoneId)
    const held = lookup(seat.current.hiddenZones, zoneId)
    if (!held) notAllowed(`„${zone.name}“ gibt es für diesen Platz nicht.`)
    if (zone.capacity !== undefined && held.length + cards.length > zone.capacity) {
      notAllowed(`In „${zone.name}“ passen höchstens ${zone.capacity} Karten.`)
    }
    cards.forEach(({ componentId, deckId }, i) => {
      // Neue ID, damit sich die Karte nicht verfolgen lässt.
      seat.insert(['hiddenZones', zoneId, held.length + i], { cardId: this.newId(), componentId, deckId })
      this.changeBackCount(seatId, zone, deckId, 1)
    })
  }

  removeFromHiddenZone(seatId: string, zoneId: string, cardId: string): PrivateCard {
    const seat = this.seat(seatId)
    const cards = lookup(seat.current.hiddenZones, zoneId) ?? []
    const index = cards.findIndex((card) => card.cardId === cardId)
    const card = cards[index] ?? invalid('Diese Karte ist nicht in deiner Zone.')
    seat.remove(['hiddenZones', zoneId, index])
    this.changeBackCount(seatId, this.hiddenZone(zoneId), card.deckId, -1)
    return card
  }

  private changeBackCount(seatId: string, zone: HiddenZoneDefinition, deckId: string, by: number) {
    if (zone.countVisibility === 'owner') return
    const path = ['hiddenZones', seatId, zone.id, 'backs', deckId]
    const count = ((this.table.get(path) as number | undefined) ?? 0) + by
    if (count > 0) this.table.set(path, count)
    else this.table.remove(path)
  }

  // --- Stapel ---

  addPile(deckId: string, zoneId: string, eventPoolId: string | null, componentIds: readonly string[]): string {
    const id = this.newId()
    this.server.set(['piles', id], componentIds.map((componentId) => ({ cardId: this.newId(), componentId, deckId })))
    this.table.set(['piles', id], { deckId, zoneId, eventPoolId, count: componentIds.length })
    return id
  }

  drawFromPile(pileId: string, count: number): PrivateCard[] {
    const pile = lookup(this.table.current.piles, pileId) ?? invalid('Diesen Stapel gibt es nicht.')
    if (count > pile.count) notAllowed(`Der Stapel hat nur noch ${pile.count} Karten.`)
    const cards = this.server.current.piles[pileId]!.slice(0, count)
    for (let i = 0; i < count; i++) this.server.remove(['piles', pileId, 0])
    this.table.set(['piles', pileId, 'count'], pile.count - count)
    return cards
  }

  /** Deckt Ereignisse auf. Ist der Stapel leer, geschieht nichts. */
  drawEvents(pool: EventPool): string[] {
    const [pileId, pile] =
      Object.entries(this.table.current.piles).find(([, p]) => p.eventPoolId === pool.id) ??
      invalid('Diesen Ereignis-Pool gibt es nicht.')
    return this.drawFromPile(pileId, Math.min(pool.drawCount, pile.count)).map((card) => {
      const id = this.newId()
      this.table.set(['objects', id], {
        kind: 'open',
        componentId: card.componentId,
        deckId: card.deckId,
        position: this.nextPosition(pool.targetZoneId, card.deckId),
        rotation: { x: 0, y: 0, z: 0, w: 1 },
        zoneId: pool.targetZoneId,
        locked: false,
      })
      return id
    })
  }

  /** Nächster freier Platz: in Reihen nebeneinander, sonst übereinander. */
  private nextPosition(zoneId: string, deckId: string): Vec3 {
    const zone = find(this.manifest.zones, zoneId, 'Zone')
    const card = find(this.manifest.decks, deckId, 'Deck').cardSize
    const index = Object.values(this.table.current.objects).filter((o) => o.zoneId === zoneId).length
    const y = zone.position.y + index * card.height
    if (zone.layout !== 'row') return { ...zone.position, y }
    const room = Math.max(0, (zone.size.width - card.width) / 2)
    const x = zone.position.x + Math.min(room, index * (card.width + 5) - room)
    return { x, y, z: zone.position.z }
  }

  // --- Zähler ---

  counterValue(counter: CounterDefinition, seatId: string | null): number {
    const [document, path] = this.counterPath(counter, seatId)
    return (document.get(path) as number | undefined) ?? invalid('Diesen Zähler gibt es hier nicht.')
  }

  setCounter(counter: CounterDefinition, seatId: string | null, value: number): void {
    const [document, path] = this.counterPath(counter, seatId)
    document.set(path, value)
  }

  /** Verändert einen Zähler und stoppt an seinen Grenzen. */
  addToCounter(counter: CounterDefinition, seatId: string | null, amount: number): void {
    const value = this.counterValue(counter, seatId) + amount
    this.setCounter(counter, seatId, Math.min(counter.max, Math.max(counter.min, value)))
  }

  private counterPath(
    counter: CounterDefinition,
    seatId: string | null,
  ): [PatchRecorder<TableState> | PatchRecorder<SeatPrivateState>, string[]] {
    if (counter.scope === 'table') return [this.table, ['counters', 'table', counter.id]]
    if (seatId === null) invalid(`„${counter.name}“ braucht einen Sitzplatz.`)
    if (counter.visibility === 'owner') return [this.seat(seatId), ['counters', counter.id]]
    return [this.table, ['counters', 'seats', seatId, counter.id]]
  }
}

function commitPrivate<T extends SeatPrivateState | ServerPrivateState>(document: PatchRecorder<T>, seq: number): T {
  const { current, patch, inversePatch } = document
  const actionLog = patch.length > 0 ? [...current.actionLog, { seq, patch, inversePatch }] : current.actionLog
  return { ...current, revision: seq, actionLog }
}

/** Kleinste Zone, in der ein Punkt liegt. */
export function zoneAt(manifest: GameManifest, { x, z }: { x: number; z: number }): string | null {
  const hits = manifest.zones.filter(
    ({ position, size }) => Math.abs(x - position.x) <= size.width / 2 && Math.abs(z - position.z) <= size.depth / 2,
  )
  hits.sort((a, b) => a.size.width * a.size.depth - b.size.width * b.size.depth)
  return hits[0]?.id ?? null
}

/** Zugriff nur auf eigene Schlüssel, nie auf geerbte wie "constructor". */
export function lookup<T>(record: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined
}

export function find<T extends { id: string }>(items: readonly T[], id: string, label: string): T {
  return items.find((item) => item.id === id) ?? invalid(`${label} „${id}“ gibt es nicht.`)
}
