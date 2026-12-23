import { describe, expect, it } from 'vitest'
import { getVisibleStateForPlayer, replaySinceLastTurn, type GameState } from '../src/engine/index.ts'
import { readManifest, TestGame } from './helpers.ts'

const seats = ['nord', 'ost', 'sued']
const at = { x: -270, y: 1, z: 100 }

/** Partie, in der jede Karte eine eigene Kennung hat, damit sich jedes Leck eindeutig zeigt. */
function uniqueCardGame() {
  const manifest = readManifest('nacht-am-leuchtturm')
  for (const deck of manifest.decks) {
    const original = deck.cards
    deck.cards = original.flatMap(({ componentId, count }) =>
      Array.from({ length: count }, (_, i) => {
        const component = manifest.components.find((c) => c.id === componentId)!
        const id = `geheim-${componentId}-${i}`
        manifest.components.push({ ...component, id })
        return { componentId: id, count: 1 }
      }),
    )
  }
  return new TestGame('', seats, { manifest })
}

function secretsHiddenFrom(state: GameState, seatId: string | null): string[] {
  const own = seatId === null ? undefined : state.seats[seatId]!
  const others = Object.values(state.seats).filter((seat) => seat !== own)
  const cards = [
    ...others.flatMap((seat) => Object.values(seat.hiddenZones).flat()),
    ...Object.values(state.server.piles).flat(),
  ].flatMap((card) => [card.cardId, card.componentId])
  const concealed = Object.entries(state.server.knownObjects)
    .filter(([id]) => !own || !Object.hasOwn(own.knownObjects, id))
    .map(([, componentId]) => componentId)
  return [...cards, ...concealed]
}

describe('getVisibleStateForPlayer', () => {
  it('zeigt eigene Karten offen und fremde als Rückseiten', () => {
    const { state } = new TestGame('nacht-am-leuchtturm', seats)
    const { hiddenZones } = getVisibleStateForPlayer(state, 'nord')
    expect(hiddenZones.nord!.hand).toEqual(state.seats.nord!.hiddenZones.hand!.map((card) => ({ kind: 'face', ...card })))
    expect(hiddenZones.ost).toEqual({
      rolle: [{ kind: 'back', key: 'ost/rolle/0', deckId: 'rollen' }],
      hand: [
        { kind: 'back', key: 'ost/hand/0', deckId: 'vorraete' },
        { kind: 'back', key: 'ost/hand/1', deckId: 'vorraete' },
      ],
    })
  })

  it('enthält nirgends Geheimnisse anderer, auch nicht im Log', () => {
    const game = uniqueCardGame()
    const check = () => {
      for (const seatId of [...seats, null]) {
        const text = JSON.stringify(getVisibleStateForPlayer(game.state, seatId))
        const secrets = secretsHiddenFrom(game.state, seatId)
        expect(secrets.length).toBeGreaterThan(20)
        expect(secrets.filter((secret) => text.includes(`"${secret}"`))).toEqual([])
      }
    }
    check()
    game.do('nord', { type: 'DRAW_TO_HIDDEN_ZONE', pileId: game.pile('vorraete'), hiddenZoneId: 'hand', count: 3 })
    check()
    game.do('nord', { type: 'PLAY_CARD', hiddenZoneId: 'hand', cardId: game.hand('nord')[1]!.cardId, position: at, faceDown: true })
    check()
    const concealed = Object.keys(game.state.table.objects).at(-1)!
    game.do('nord', { type: 'UNDO' })
    check()
    game.do('nord', { type: 'REDO' })
    check()
    game.do('nord', { type: 'END_TURN' })
    game.do('ost', { type: 'TAKE_TO_HIDDEN_ZONE', objectId: concealed, hiddenZoneId: 'hand' })
    check()
    game.do('ost', { type: 'SHUFFLE_DECK', pileId: game.pile('vorraete') })
    check()
  })

  it('zeigt geheime Zähler nur der eigenen Person', () => {
    const game = new TestGame('nacht-am-leuchtturm', seats)
    game.do('nord', { type: 'UPDATE_COUNTER', counterId: 'schmuggelgut', seatId: 'nord', operation: 'add', amount: 4 })
    expect(getVisibleStateForPlayer(game.state, 'nord').counters).toEqual({ schmuggelgut: 4 })
    expect(getVisibleStateForPlayer(game.state, 'ost').counters).toEqual({ schmuggelgut: 0 })
    expect(game.state.table.actionLog.at(-1)).toMatchObject({ action: { value: null }, patch: [], inversePatch: [] })
  })

  it('verschweigt auf Wunsch sogar die Anzahl', () => {
    const manifest = readManifest('nacht-am-leuchtturm')
    manifest.hiddenZones.find((zone) => zone.id === 'hand')!.countVisibility = 'owner'
    const game = new TestGame('', seats, { manifest })
    game.do('nord', { type: 'DRAW_TO_HIDDEN_ZONE', pileId: game.pile('vorraete'), hiddenZoneId: 'hand', count: 1 })
    expect(getVisibleStateForPlayer(game.state, 'ost').hiddenZones.nord!.hand).toBeNull()
    expect(getVisibleStateForPlayer(game.state, 'nord').hiddenZones.nord!.hand).toHaveLength(3)
    expect(game.state.table.actionLog.at(-1)!.action).toMatchObject({ count: null })
  })

  it('kennt nur besetzte Plätze', () => {
    const { state } = new TestGame('nacht-am-leuchtturm', seats)
    expect(() => getVisibleStateForPlayer(state, 'west')).toThrow('nicht besetzt')
    expect(() => getVisibleStateForPlayer(state, 'constructor')).toThrow('nicht besetzt')
  })
})

describe('Was ist seit meinem letzten Zug passiert?', () => {
  it('liefert die Schritte der anderen mit Zwischenständen', () => {
    const game = new TestGame('nacht-am-leuchtturm', seats)
    const kinds = (seatId: string) => replaySinceLastTurn(game.state.table, seatId).steps.map((s) => s.entry.action.type)
    game.do('nord', { type: 'END_TURN' })
    game.do('ost', { type: 'UPDATE_COUNTER', counterId: 'brennstoff', seatId: null, operation: 'add', amount: -3 })
    game.do('ost', { type: 'UNDO' })
    game.do('ost', { type: 'END_TURN' })

    const { start, steps } = replaySinceLastTurn(game.state.table, 'nord')
    expect(start.activeSeatId).toBe('ost')
    expect(steps.map((s) => [s.entry.action.type, s.undone, s.table.counters.table.brennstoff])).toEqual([
      ['UPDATE_COUNTER', true, 5],
      ['UNDO', false, 8],
      ['END_TURN', false, 8],
    ])
    expect(steps.at(-1)!.table).toEqual(game.state.table)
    expect(kinds('ost')).toEqual([])
    expect(kinds('sued')).toEqual(['END_TURN', 'UPDATE_COUNTER', 'UNDO', 'END_TURN']) // noch kein eigener Zug
  })
})
