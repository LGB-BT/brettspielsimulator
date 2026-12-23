import type { CardCount, GameManifest, ScenarioDefinition } from '../types/index.ts'
import type { Issue } from './validate.ts'

/**
 * Prüft, was JSON Schema nicht ausdrücken kann: eindeutige IDs, Verweise und Mengen.
 * Setzt ein Manifest voraus, das bereits gegen das Schema geprüft wurde.
 */
export function checkManifestReferences(manifest: GameManifest): Issue[] {
  const issues: Issue[] = []
  const report = (path: string, message: string) => issues.push({ path, message })

  const collectIds = (path: string, items: readonly { id: string }[]) => {
    const ids = new Set<string>()
    items.forEach((item, i) => {
      if (ids.has(item.id)) report(`${path}/${i}/id`, `ID "${item.id}" ist doppelt vergeben.`)
      ids.add(item.id)
    })
    return ids
  }
  const requireId = (path: string, ids: { has(id: string): boolean }, id: string | undefined) => {
    if (id !== undefined && !ids.has(id)) report(path, `Unbekannte ID "${id}".`)
  }
  const checkRange = (path: string, range: { min: number; max: number }) => {
    if (range.min > range.max) report(path, 'min ist größer als max.')
  }

  const seats = collectIds('/seats', manifest.seats)
  const images = collectIds('/assets/images', manifest.assets.images)
  const models = collectIds('/assets/models', manifest.assets.models)
  manifest.assets.models.forEach(({ id }, i) => {
    if (images.has(id)) report(`/assets/models/${i}/id`, `ID "${id}" gehört schon zu einem Bild.`)
  })
  const components = collectIds('/components', manifest.components)
  const zones = collectIds('/zones', manifest.zones)
  collectIds('/decks', manifest.decks)
  collectIds('/hiddenZones', manifest.hiddenZones)
  collectIds('/statusTokens', manifest.statusTokens)
  collectIds('/counters', manifest.counters)
  collectIds('/phases', manifest.phases ?? [])
  collectIds('/scenarios', manifest.scenarios)

  const decks = new Map(manifest.decks.map((deck) => [deck.id, deck]))
  const hiddenZones = new Map(manifest.hiddenZones.map((zone) => [zone.id, zone]))
  const statusTokens = new Map(manifest.statusTokens.map((token) => [token.id, token]))
  const counters = new Map(manifest.counters.map((counter) => [counter.id, counter]))
  const cards = new Set(manifest.components.filter((c) => c.kind === 'card').map((c) => c.id))

  checkRange('/players', manifest.players)
  if (manifest.players.max > manifest.seats.length) {
    report('/players/max', 'Es gibt weniger Sitzplätze als höchstens erlaubte Mitspielende.')
  }

  manifest.components.forEach((component, i) => {
    const path = `/components/${i}`
    if (component.kind === 'card') requireId(`${path}/front/imageId`, images, component.front.imageId)
    if (component.kind === 'board') requireId(`${path}/face/imageId`, images, component.face.imageId)
    if (component.kind === 'piece' && component.shape.type === 'model') {
      requireId(`${path}/shape/modelId`, models, component.shape.modelId)
    }
    if (component.kind === 'die' && component.labels && component.labels.length !== component.sides) {
      report(`${path}/labels`, `Es braucht genau ${component.sides} Beschriftungen.`)
    }
  })

  manifest.decks.forEach((deck, i) => {
    requireId(`/decks/${i}/back/imageId`, images, deck.back.imageId)
    deck.cards.forEach((card, j) => {
      if (!cards.has(card.componentId)) {
        report(`/decks/${i}/cards/${j}/componentId`, `"${card.componentId}" ist keine Karte.`)
      }
    })
  })

  manifest.hiddenZones.forEach((zone, i) => {
    if (zone.seats !== 'each') {
      zone.seats.forEach((id, j) => requireId(`/hiddenZones/${i}/seats/${j}`, seats, id))
    }
  })
  manifest.statusTokens.forEach((token, i) =>
    requireId(`/statusTokens/${i}/imageId`, images, token.imageId),
  )
  manifest.counters.forEach((counter, i) => {
    const path = `/counters/${i}`
    requireId(`${path}/imageId`, images, counter.imageId)
    checkRange(path, counter)
    if (counter.initial < counter.min || counter.initial > counter.max) {
      report(`${path}/initial`, 'Startwert liegt außerhalb von min und max.')
    }
  })

  manifest.scenarios.forEach((scenario, i) => checkScenario(`/scenarios/${i}`, scenario))
  return issues

  function checkScenario(path: string, scenario: ScenarioDefinition) {
    const players = scenario.players ?? manifest.players
    checkRange(`${path}/players`, players)
    if (players.min < manifest.players.min || players.max > manifest.players.max) {
      report(`${path}/players`, 'Liegt außerhalb der Spielerzahl des Spiels.')
    }

    const placements = collectIds(`${path}/placements`, scenario.placements)
    scenario.placements.forEach((placement, j) => {
      requireId(`${path}/placements/${j}/componentId`, components, placement.componentId)
      requireId(`${path}/placements/${j}/zoneId`, zones, placement.zoneId)
      requireId(`${path}/placements/${j}/seatId`, seats, placement.seatId)
    })

    // Decks und Ereignis-Pools teilen sich die vorhandenen Karten.
    const used = new Map<string, number>()
    const takeCards = (at: string, deckId: string, selection: CardCount[] | undefined) => {
      const deck = decks.get(deckId)
      if (!deck) {
        report(`${at}/deckId`, `Unbekannte ID "${deckId}".`)
        return 0
      }
      const chosen = selection ?? deck.cards
      for (const { componentId, count } of chosen) {
        const available = sum(deck.cards.filter((card) => card.componentId === componentId))
        const key = `${deckId}/${componentId}`
        const total = (used.get(key) ?? 0) + count
        used.set(key, total)
        if (total > available) {
          report(at, `Karte "${componentId}" wird ${total}-mal gebraucht, im Deck sind ${available}.`)
        }
      }
      return sum(chosen)
    }

    const pileSizes = new Map<string, number>()
    scenario.deckSetups.forEach((setup, j) => {
      const at = `${path}/deckSetups/${j}`
      requireId(`${at}/zoneId`, zones, setup.zoneId)
      if (pileSizes.has(setup.deckId)) report(`${at}/deckId`, 'Deck wird mehrfach aufgebaut.')
      pileSizes.set(setup.deckId, takeCards(at, setup.deckId, setup.cards))
    })

    collectIds(`${path}/eventPools`, scenario.eventPools)
    scenario.eventPools.forEach((pool, j) => {
      const at = `${path}/eventPools/${j}`
      requireId(`${at}/zoneId`, zones, pool.zoneId)
      requireId(`${at}/targetZoneId`, zones, pool.targetZoneId)
      takeCards(at, pool.deckId, pool.cards)
    })

    const dealtFrom = new Map<string, number>()
    const dealtTo = new Map<string, number>()
    scenario.deals.forEach((deal, j) => {
      const at = `${path}/deals/${j}`
      const zone = hiddenZones.get(deal.hiddenZoneId)
      const available = pileSizes.get(deal.deckId)
      if (!zone) report(`${at}/hiddenZoneId`, `Unbekannte ID "${deal.hiddenZoneId}".`)
      if (available === undefined) {
        report(`${at}/deckId`, `Deck "${deal.deckId}" wird in diesem Szenario nicht aufgebaut.`)
      }
      if (!zone || available === undefined) return

      const recipients = zone.seats === 'each' ? players.max : zone.seats.length
      const fromDeck = (dealtFrom.get(deal.deckId) ?? 0) + deal.count * recipients
      dealtFrom.set(deal.deckId, fromDeck)
      if (fromDeck > available) {
        report(at, `Es werden ${fromDeck} Karten ausgeteilt, vorhanden sind ${available}.`)
      }
      const perSeat = (dealtTo.get(zone.id) ?? 0) + deal.count
      dealtTo.set(zone.id, perSeat)
      if (zone.capacity !== undefined && perSeat > zone.capacity) {
        report(at, `Zone "${zone.id}" fasst nur ${zone.capacity} Karten.`)
      }
    })

    scenario.counterOverrides.forEach((override, j) => {
      const at = `${path}/counterOverrides/${j}`
      const counter = counters.get(override.counterId)
      requireId(`${at}/seatId`, seats, override.seatId)
      if (!counter) return report(`${at}/counterId`, `Unbekannte ID "${override.counterId}".`)
      if (override.value < counter.min || override.value > counter.max) {
        report(`${at}/value`, 'Wert liegt außerhalb von min und max.')
      }
      if (override.seatId !== undefined && counter.scope === 'table') {
        report(`${at}/seatId`, 'Der Zähler gilt für den ganzen Tisch.')
      }
    })

    scenario.initialStatusTokens.forEach((initial, j) => {
      const at = `${path}/initialStatusTokens/${j}`
      const { target } = initial
      const token = statusTokens.get(initial.statusTokenId)
      if (!token) report(`${at}/statusTokenId`, `Unbekannte ID "${initial.statusTokenId}".`)
      else {
        if (initial.count > token.maxStack) report(`${at}/count`, `Erlaubt sind ${token.maxStack}.`)
        const kind = target.type === 'placement' ? 'object' : target.type
        if (!token.attachTo.includes(kind)) report(`${at}/target`, `Marker passt nicht an "${kind}".`)
      }
      if (target.type === 'seat') requireId(`${at}/target/id`, seats, target.id)
      if (target.type === 'zone') requireId(`${at}/target/id`, zones, target.id)
      if (target.type === 'placement') requireId(`${at}/target/id`, placements, target.id)
    })
  }
}

function sum(cards: readonly CardCount[]): number {
  return cards.reduce((total, card) => total + card.count, 0)
}
