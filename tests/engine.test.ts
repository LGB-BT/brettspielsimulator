import { describe, expect, it } from 'vitest'
import { createSeededRandom, EngineError, execute, findLogMismatch, gameAt, validateDocument, type GameCommand, type GameState } from '../src/engine/index.ts'
import { TestGame } from './helpers.ts'

const lighthouse = (options?: ConstructorParameters<typeof TestGame>[2]) =>
  new TestGame('nacht-am-leuchtturm', ['nord', 'ost', 'sued'], options)
const lake = () => new TestGame('rund-um-den-see', ['rot', 'gelb'])
const at = { x: -270, y: 1, z: 100 }

/** Inhalt ohne Log und Revision, zum Vergleich vor und nach Undo. */
const content = (state: GameState) =>
  [state.table, state.server, ...Object.values(state.seats)].map(({ revision: _r, actionLog: _l, ...rest }) => rest)

const errorCode = (action: () => unknown) => {
  try {
    action()
  } catch (error) {
    if (error instanceof EngineError) return error.code
    throw error
  }
  return null
}

function expectValid(state: GameState) {
  expect(validateDocument('tableState', state.table)).toEqual([])
  for (const document of [state.server, ...Object.values(state.seats)]) {
    expect(validateDocument('privateState', document)).toEqual([])
  }
}

/** Kurze Partie, die jede Befehlsart einmal nutzt. */
function playThrough(seed = 1): TestGame {
  const game = lighthouse({ seed })
  game.do('nord', { type: 'SET_PHASE', phaseId: 'aktion' })
  game.do('nord', { type: 'DRAW_TO_HIDDEN_ZONE', pileId: game.pile('vorraete'), hiddenZoneId: 'hand', count: 2 })
  game.do('nord', { type: 'PLAY_CARD', hiddenZoneId: 'hand', cardId: game.hand('nord')[0]!.cardId, position: at })
  game.do('nord', { type: 'PLAY_CARD', hiddenZoneId: 'hand', cardId: game.hand('nord')[0]!.cardId, position: at, faceDown: true })
  const [open, concealed] = Object.entries(game.state.table.objects).slice(-2).map(([id]) => id)
  game.do('nord', { type: 'FLIP_CARD', objectId: open! })
  game.do('nord', { type: 'FLIP_CARD', objectId: concealed! })
  game.do('nord', { type: 'UPDATE_COUNTER', counterId: 'brennstoff', seatId: null, operation: 'add', amount: 2 })
  game.do('nord', { type: 'UPDATE_COUNTER', counterId: 'schmuggelgut', seatId: 'nord', operation: 'add', amount: 1 })
  game.do('nord', { type: 'END_TURN' })
  game.do('ost', { type: 'TAKE_TO_HIDDEN_ZONE', objectId: open!, hiddenZoneId: 'hand' })
  game.do('ost', { type: 'ROLL_DICE', objectIds: [game.object('wetterwuerfel')] })
  game.do('ost', { type: 'MOVE_PIECE', objectId: game.object('boot'), position: { x: 10, y: 4, z: 0 }, rotation: { x: 0, y: 2, z: 0, w: 0 } })
  game.do('ost', { type: 'SET_STATUS_TOKEN', statusTokenId: 'nebel', target: { type: 'zone', id: 'insel' }, count: 1 })
  game.do('ost', { type: 'SHUFFLE_DECK', pileId: game.pile('vorraete'), collectFromZoneId: 'ablage' })
  game.do('ost', { type: 'DRAW_EVENT', eventPoolId: 'nachtereignisse' })
  game.do('ost', { type: 'UNDO' })
  game.do('ost', { type: 'REDO' })
  game.do('ost', { type: 'END_TURN' })
  game.do('sued', { type: 'END_TURN' })
  game.do('nord', { type: 'FINISH_GAME' })
  return game
}

describe('Ablauf', () => {
  it('erzeugt nach jedem Schritt gültige Dokumente', () => {
    const { state } = playThrough()
    for (let revision = 1; revision <= state.table.revision; revision++) expectValid(gameAt(state, revision))
  })

  it('ist bei gleichem Zufall gleich und bei anderem verschieden', () => {
    expect(playThrough(7).state).toEqual(playThrough(7).state)
    expect(playThrough(7).state).not.toEqual(playThrough(8).state)
  })

  it('verändert den alten Stand nicht', () => {
    const game = lighthouse()
    const before = structuredClone(game.state)
    const old = game.state
    game.do('nord', { type: 'DRAW_TO_HIDDEN_ZONE', pileId: game.pile('vorraete'), hiddenZoneId: 'hand', count: 1 })
    expect(old).toEqual(before)
  })

  it('protokolliert Zeit, Person und Snapshot-Referenz', () => {
    const { table } = lake().do('rot', { type: 'END_TURN' })
    expect(table.actionLog.at(-1)).toMatchObject({
      seq: 2,
      at: '2026-12-23T18:01:00.000Z',
      seatId: 'rot',
      playerId: table.seats.rot!.playerId,
      snapshot: { revision: 1 },
    })
  })

  it('erkennt ein verändertes Log', () => {
    const { table } = playThrough().state
    expect(findLogMismatch(table)).toBeNull()
    const tampered = structuredClone(table)
    const entry = tampered.actionLog.find((e) => e.action.type === 'UPDATE_COUNTER')!
    const patch = entry.patch[0]!
    if (patch.op !== 'remove') patch.value = 99
    expect(findLogMismatch(tampered)).toBe(entry.seq + 1)
  })

  it('bewahrt über Mischen, Ziehen und Ablegen jede Karte genau einmal', () => {
    const componentIds = ({ table, server, seats }: GameState) =>
      [
        ...Object.values(server.piles).flat().map((c) => c.componentId),
        ...Object.values(server.knownObjects),
        ...Object.values(seats).flatMap((s) => Object.values(s.hiddenZones).flat()).map((c) => c.componentId),
        ...Object.values(table.objects).flatMap((o) => (o.kind === 'open' && o.deckId ? [o.componentId] : [])),
      ].sort()
    const { state } = playThrough()
    expect(componentIds(state)).toHaveLength(34)
    expect(componentIds(state)).toEqual(componentIds(gameAt(state, 1)))
  })
})

describe('Züge und Runden', () => {
  it('wechselt nur zwischen besetzten Plätzen', () => {
    const game = lake()
    expect(game.do('rot', { type: 'END_TURN' }).table).toMatchObject({ activeSeatId: 'gelb', turnNumber: 2, roundNumber: 1 })
    expect(game.do('gelb', { type: 'END_TURN' }).table).toMatchObject({ activeSeatId: 'rot', turnNumber: 3, roundNumber: 2 })
  })

  it('stellt nur Figuren besetzter Plätze auf', () => {
    const pieces = Object.values(lake().state.table.objects).map((o) => o.kind === 'open' && o.componentId)
    expect(pieces).toEqual(['spielplan', 'wuerfel', 'figur-rot', 'figur-gelb'])
  })

  it('löst am Rundenende Zähler und zu Rundenbeginn Ereignisse aus', () => {
    const game = lighthouse()
    const events = () => Object.values(game.state.table.objects).filter((o) => o.zoneId === 'ereignisauslage').length
    expect(events()).toBe(1)
    game.do('nord', { type: 'END_TURN' })
    game.do('ost', { type: 'END_TURN' })
    expect(game.state.table.counters.table).toEqual({ brennstoff: 8, stunden: 6 })
    game.do('sued', { type: 'END_TURN' })
    expect(game.state.table.counters.table).toEqual({ brennstoff: 7, stunden: 5 })
    expect(events()).toBe(2)
  })

  it('übernimmt Szenario-Werte', () => {
    const { table, server } = lighthouse({ scenarioId: 'sturmnacht' }).state
    expect(table.counters.table.brennstoff).toBe(6)
    expect(table.statusTokens.zones).toEqual({ insel: { nebel: 1 } })
    const pool = Object.entries(table.piles).find(([, p]) => p.eventPoolId)![0]
    expect(server.piles[pool]).toHaveLength(6)
  })
})

describe('Undo und Redo', () => {
  it('stellt nach jeder Aktion den vorigen Stand samt Geheimnissen her', () => {
    const { state, manifest } = playThrough()
    for (const { seq, seatId, action } of state.table.actionLog) {
      if (action.type === 'UNDO' || seatId === null) continue
      const after = gameAt(state, seq)
      const context = { manifest, seatId, now: '2026-12-24T10:00:00.000Z', random: createSeededRandom(5) }
      const undone = execute(after, { type: 'UNDO' }, context)
      expect(content(undone), action.type).toEqual(content(gameAt(state, seq - 1)))
      expect(content(execute(undone, { type: 'REDO' }, context)), action.type).toEqual(content(after))
      expectValid(undone)
    }
  })

  it('nimmt mehrere Aktionen in umgekehrter Reihenfolge zurück', () => {
    const game = lighthouse()
    const add = (amount: number): GameCommand => ({ type: 'UPDATE_COUNTER', counterId: 'kraft', seatId: 'nord', operation: 'add', amount })
    const value = () => game.state.table.counters.seats.nord!.kraft
    const values = [value()]
    for (const command of [add(1), add(-3), { type: 'UNDO' }, { type: 'UNDO' }, { type: 'REDO' }, { type: 'REDO' }, { type: 'UNDO' }, add(1)] as GameCommand[]) {
      game.do('nord', command)
      values.push(value())
    }
    expect(values).toEqual([3, 4, 1, 4, 3, 4, 1, 4, 5])
    expect(errorCode(() => game.do('nord', { type: 'REDO' }))).toBe('NOT_ALLOWED')
  })

  it('lässt fremde Aktionen und den Aufbau unangetastet', () => {
    const game = lake()
    expect(errorCode(() => game.do('rot', { type: 'UNDO' }))).toBe('NOT_ALLOWED')
    game.do('rot', { type: 'END_TURN' })
    expect(errorCode(() => game.do('gelb', { type: 'UNDO' }))).toBe('NOT_ALLOWED')
    expect(game.do('rot', { type: 'UNDO' }).table.activeSeatId).toBe('rot')
  })
})

describe('Ablehnungen', () => {
  const cases: [string, string, (game: TestGame) => GameCommand, string][] = [
    ['fremder Zug', 'ost', () => ({ type: 'END_TURN' }), 'NOT_ALLOWED'],
    ['unbesetzter Platz', 'west', () => ({ type: 'FINISH_GAME' }), 'NOT_ALLOWED'],
    ['fixierter Spielplan', 'nord', (g) => ({ type: 'MOVE_PIECE', objectId: g.object('spielplan'), position: at }), 'NOT_ALLOWED'],
    ['fremde Handkarte', 'nord', (g) => ({ type: 'PLAY_CARD', hiddenZoneId: 'hand', cardId: g.hand('ost')[0]!.cardId, position: at }), 'INVALID_COMMAND'],
    ['Rolle vor Spielende', 'nord', (g) => ({ type: 'PLAY_CARD', hiddenZoneId: 'rolle', cardId: g.state.seats.nord!.hiddenZones.rolle![0]!.cardId, position: at }), 'NOT_ALLOWED'],
    ['volle Hand', 'nord', (g) => ({ type: 'DRAW_TO_HIDDEN_ZONE', pileId: g.pile('vorraete'), hiddenZoneId: 'hand', count: 7 }), 'NOT_ALLOWED'],
    ['leerer Stapel', 'nord', (g) => ({ type: 'DRAW_TO_HIDDEN_ZONE', pileId: g.pile('rollen'), hiddenZoneId: 'hand', count: 2 }), 'NOT_ALLOWED'],
    ['Zähler über dem Höchstwert', 'nord', () => ({ type: 'UPDATE_COUNTER', counterId: 'brennstoff', seatId: null, operation: 'set', amount: 99 }), 'NOT_ALLOWED'],
    ['fremder geheimer Zähler', 'nord', () => ({ type: 'UPDATE_COUNTER', counterId: 'schmuggelgut', seatId: 'ost', operation: 'add', amount: 1 }), 'NOT_ALLOWED'],
    ['Marker am falschen Ziel', 'nord', () => ({ type: 'SET_STATUS_TOKEN', statusTokenId: 'nebel', target: { type: 'seat', id: 'nord' }, count: 1 }), 'INVALID_COMMAND'],
    ['Figur als Würfel', 'nord', (g) => ({ type: 'ROLL_DICE', objectIds: [g.object('boot')] }), 'INVALID_COMMAND'],
    ['Figur umdrehen', 'nord', (g) => ({ type: 'FLIP_CARD', objectId: g.object('boot') }), 'INVALID_COMMAND'],
    ['geerbter Schlüssel', 'nord', () => ({ type: 'SHUFFLE_DECK', pileId: 'constructor' }), 'INVALID_COMMAND'],
    ['unbekannter Befehl', 'nord', () => ({ type: 'CHEAT' }) as unknown as GameCommand, 'INVALID_COMMAND'],
    ['Position ohne Zahl', 'nord', (g) => ({ type: 'MOVE_PIECE', objectId: g.object('boot'), position: { x: NaN, y: 0, z: 0 } }), 'INVALID_COMMAND'],
  ]
  it.each(cases)('%s', (_label, seatId, command, code) => {
    const game = lighthouse()
    const before = game.state
    expect(errorCode(() => game.do(seatId, command(game)))).toBe(code)
    expect(game.state).toBe(before)
  })

  it('veralteter Stand', () => {
    const game = lake()
    expect(errorCode(() => game.do('rot', { type: 'END_TURN' }, 0))).toBe('CONFLICT')
    expect(errorCode(() => game.do('rot', { type: 'END_TURN' }, 1))).toBeNull()
  })

  it('Zähler verändern stoppt an den Grenzen', () => {
    const { table } = lighthouse().do('nord', { type: 'UPDATE_COUNTER', counterId: 'brennstoff', seatId: null, operation: 'add', amount: -99 })
    expect(table.counters.table.brennstoff).toBe(0)
  })

  it('nach Spielende dürfen Rollen aufgedeckt werden', () => {
    const game = lighthouse()
    game.do('nord', { type: 'FINISH_GAME' })
    expect(errorCode(() => game.do('nord', { type: 'END_TURN' }))).toBe('NOT_ALLOWED')
    const { cardId, componentId } = game.state.seats.ost!.hiddenZones.rolle![0]!
    game.do('ost', { type: 'PLAY_CARD', hiddenZoneId: 'rolle', cardId, position: at })
    expect(Object.values(game.state.table.objects).at(-1)).toMatchObject({ kind: 'open', componentId })
  })
})

it('Zufall ist gleichverteilt', () => {
  const random = createSeededRandom(3)
  const counts = Array<number>(6).fill(0)
  for (let i = 0; i < 60000; i++) counts[random.int(6)]!++
  for (const count of counts) expect(Math.abs(count - 10000)).toBeLessThan(500)
})

it('Beispiel-Dokumente', async () => {
  const { table, seats, server } = playThrough().state
  const json = (data: unknown) => `${JSON.stringify(data, null, 2)}\n`
  await expect(json(table)).toMatchFileSnapshot('fixtures/table-state.json')
  await expect(json(seats.nord)).toMatchFileSnapshot('fixtures/private-state.nord.json')
  await expect(json(server)).toMatchFileSnapshot('fixtures/private-state.server.json')
})
