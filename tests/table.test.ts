import { PerspectiveCamera, Vector3 } from 'three'
import { beforeEach, describe, expect, it } from 'vitest'
import { tokenTarget } from '../src/app/drag.ts'
import { useGameSession, viewOf } from '../src/app/game-session.ts'
import { describeStep } from '../src/app/names.ts'
import { createSeededRandom, findLogMismatch, gameAt, replaySince, setNotes, type Note } from '../src/engine/index.ts'
import { validatePackage } from '../src/library/validate-package.ts'
import { printedFace } from '../src/renderer-2d/faces.ts'
import { blendViews, cameraView } from '../src/renderer-3d/camera-views.ts'
import { tableExtent } from '../src/renderer-3d/measures.ts'
import { landingSpot, stackAbove, stackBase, type Landing } from '../src/renderer-3d/stacking.ts'
import { createFelt, createWood } from '../src/renderer-3d/surfaces.ts'
import { readExampleFiles, TestGame } from './helpers.ts'

const newGame = () => new TestGame('nacht-am-leuchtturm', ['nord', 'ost'])
const barrels = (game: TestGame) =>
  Object.entries(game.state.table.objects).flatMap(([id, o]) => (o.kind === 'open' && o.componentId === 'fass' ? [id] : []))
const barrel = { width: 18, depth: 18, height: 8 }

/** Stapelt alle vier Fässer bei x = 0, z = 170. */
function stacked() {
  const game = newGame()
  const ids = barrels(game)
  ids.forEach((objectId, i) => game.do('nord', { type: 'MOVE_PIECE', objectId, position: { x: 0, y: i * 8, z: 170 } }))
  return { game, ids }
}

describe('Stapel', () => {
  it('erkennt, was aufeinander liegt', () => {
    const { game, ids } = stacked()
    const { manifest, state } = game
    expect(stackAbove(manifest, state.table, ids[0]!)).toEqual(ids.slice(1))
    expect(stackAbove(manifest, state.table, ids[2]!)).toEqual([ids[3]])
    expect(stackAbove(manifest, state.table, game.object('boot'))).toEqual([])
    expect(stackBase(manifest, state.table, ids[3]!)).toBe(ids[0])
    // Der fixierte Spielplan zählt nicht als Teil des Stapels.
    expect(stackBase(manifest, state.table, game.object('boot'))).toBe(game.object('boot'))
  })

  it('bewegt einen Stapel als eine Aktion, die sich als Ganzes zurücknehmen lässt', () => {
    const { game, ids } = stacked()
    const before = game.state
    const [objectId, ...carriedObjectIds] = ids as [string, ...string[]]
    game.do('nord', { type: 'MOVE_PIECE', objectId, position: { x: 50, y: 3, z: 40 }, carriedObjectIds })
    const at = (id: string) => game.state.table.objects[id]!
    expect(ids.map((id) => at(id).position)).toEqual([3, 11, 19, 27].map((y) => ({ x: 50, y, z: 40 })))
    expect(ids.map((id) => at(id).zoneId)).toEqual(Array(4).fill('insel'))
    expect(game.state.table.revision).toBe(before.table.revision + 1)

    const { start, steps } = replaySince(game.state.table, before.table.revision)
    expect(describeStep(game.manifest, steps[0]!, start)).toBe('Person 1 bewegt „Fass“ mit allem darauf.')
    game.do('nord', { type: 'UNDO' })
    expect(game.state.table.objects).toEqual(before.table.objects)
    expect(findLogMismatch(game.state.table)).toBeNull()
  })

  it('lehnt fixierte und doppelte Mitfahrer ab', () => {
    const game = newGame()
    const objectId = game.object('boot')
    const position = { x: 0, y: 3, z: 0 }
    expect(() => game.do('nord', { type: 'MOVE_PIECE', objectId, position, carriedObjectIds: [game.object('spielplan')] })).toThrow('fixiert')
    expect(() => game.do('nord', { type: 'MOVE_PIECE', objectId, position, carriedObjectIds: [objectId] })).toThrow()
  })
})

describe('Landeplatz', () => {
  const { game, ids } = stacked()
  const { manifest, state } = game
  const extent = tableExtent(manifest, 'ruhige-nacht')
  const land = (x: number, z: number, landing: Partial<Landing> = {}) =>
    landingSpot(manifest, state.table, extent, { x, z }, { size: barrel, isCard: false, isStackable: true, movingIds: [], isSnapping: true, ...landing })

  it('rastet am Raster ein, wenn es eingeschaltet ist', () => {
    expect(land(83, 176)).toEqual({ x: 80, y: 0, z: 180 })
    expect(land(83, 176, { isSnapping: false })).toEqual({ x: 83, y: 0, z: 176 })
    expect(land(13, 17)).toEqual({ x: 10, y: 3, z: 20 }) // auf dem Spielplan
  })

  it('setzt gleich große Teile genau aufeinander', () => {
    expect(land(6, 166)).toEqual({ x: 0, y: 32, z: 170 })
    expect(land(6, 166, { movingIds: ids })).toEqual({ x: 10, y: 0, z: 170 })
    expect(land(6, 166, { isStackable: false }).x).toBe(10)
  })

  it('legt Karten bündig auf die Ablage', () => {
    const card = { size: { width: 63, depth: 88, height: 0.3 }, isCard: true }
    expect(land(-262, 128, card)).toEqual({ x: -270, y: 0, z: 120 })
  })

  it('bleibt auf dem Tisch', () => {
    const { x, z } = land(9999, -9999, { isSnapping: false })
    expect(x).toBe(extent.x + extent.width / 2)
    expect(z).toBe(extent.z - extent.depth / 2)
  })
})

describe('Kamera', () => {
  const seats = ['nord', 'ost', 'sued', 'west']
  const { manifest, state } = new TestGame('nacht-am-leuchtturm', seats)
  const extent = tableExtent(manifest, 'ruhige-nacht')
  const view = (name: Parameters<typeof cameraView>[0], aspect = 1.5) => cameraView(name, manifest, state.table, extent, aspect, 40)

  it.each([0.5, 1, 2.2])('zeigt in jeder Ansicht den ganzen Bereich (Seitenverhältnis %f)', (aspect) => {
    for (const name of ['table', 'top', ...seats.map((id) => `seat:${id}` as const)] as const) {
      const { position, target } = view(name, aspect)
      const camera = new PerspectiveCamera(40, aspect, 0.1, 200)
      camera.position.copy(position)
      camera.lookAt(target)
      camera.updateMatrixWorld()
      for (const [i, j] of [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const) {
        const corner = new Vector3((extent.x + (i * extent.width) / 2) / 100, 0, (extent.z + (j * extent.depth) / 2) / 100).project(camera)
        expect(Math.max(Math.abs(corner.x), Math.abs(corner.y))).toBeLessThanOrEqual(1)
      }
    }
  })

  it('verteilt die Plätze um den Tisch und rückt für den Spielplan näher heran', () => {
    const sides = seats.map((id) => {
      const { position, target } = view(`seat:${id}`)
      return [Math.sign(Math.round(position.x - target.x)), Math.sign(Math.round(position.z - target.z))].map((n) => n + 0)
    })
    expect(sides).toEqual([[0, 1], [-1, 0], [0, -1], [1, 0]])
    const distance = ({ position, target }: ReturnType<typeof view>) => position.distanceTo(target)
    expect(distance(view('board'))).toBeLessThan(distance(view('top')))
  })

  it('fährt in einem Bogen, ohne dem Tisch zu nahe zu kommen', () => {
    const [from, to] = [view('seat:nord'), view('seat:sued')]
    expect(blendViews(from, to, 0).position.distanceTo(from.position)).toBeLessThan(1e-6)
    expect(blendViews(from, to, 1).position.distanceTo(to.position)).toBeLessThan(1e-6)
    for (let t = 0; t <= 1; t += 0.1) expect(blendViews(from, to, t).position.y).toBeGreaterThan(2)
  })
})

describe('Marker', () => {
  it('sucht das genaueste erlaubte Ziel', () => {
    const { manifest } = newGame()
    const hit = { x: 0, z: 0, objectId: null }
    expect(tokenTarget(manifest, 'nebel', null, { ...hit, objectId: 'i_x' })).toEqual({ type: 'object', id: 'i_x' })
    expect(tokenTarget(manifest, 'nebel', null, hit)).toEqual({ type: 'zone', id: 'insel' })
    expect(tokenTarget(manifest, 'nebel', null, { ...hit, z: 190 })).toBeNull()
    expect(tokenTarget(manifest, 'nebel', 'ost', null)).toBeNull()
    expect(tokenTarget(manifest, 'erschoepft', 'ost', null)).toEqual({ type: 'seat', id: 'ost' })
  })

  it('versetzt einen Marker als eine Aktion', () => {
    const game = newGame()
    const [from, to] = [{ type: 'zone' as const, id: 'insel' }, { type: 'object' as const, id: game.object('boot') }]
    const move = { type: 'MOVE_STATUS_TOKEN' as const, statusTokenId: 'nebel', from, to }
    expect(() => game.do('nord', move)).toThrow('liegt dieser Marker nicht')
    game.do('nord', { type: 'SET_STATUS_TOKEN', statusTokenId: 'nebel', target: from, count: 1 })
    const before = game.state.table.statusTokens
    expect(() => game.do('nord', { ...move, to: from })).not.toThrow() // hin und zurück ändert nichts
    expect(game.state.table.statusTokens).toEqual(before)
    game.do('nord', move)
    expect(game.state.table.statusTokens).toMatchObject({ zones: {}, objects: { [to.id]: { nebel: 1 } } })
    expect(() => game.do('nord', { ...move, from: to, to: { type: 'seat', id: 'ost' } })).toThrow('passt hier nicht')
    game.do('nord', { type: 'UNDO' })
    expect(game.state.table.statusTokens).toEqual(before)
  })
})

describe('Notizzettel', () => {
  const note: Note = { id: 'n1', text: 'Ost lügt.', color: 'yellow', x: 0.2, y: 0.4 }

  it('bleiben privat, stehen nicht im Verlauf und überstehen Undo', () => {
    const game = newGame()
    game.do('nord', { type: 'END_TURN' })
    const { table } = game.state
    game.state = setNotes(game.state, 'nord', [note])
    expect(game.state.table).toBe(table)
    expect(JSON.stringify([game.state.table, game.state.seats.ost])).not.toContain('Ost lügt')
    game.do('nord', { type: 'UNDO' })
    expect(game.state.seats.nord!.notes).toEqual([note])
    expect(gameAt(game.state, 1).seats.nord!.notes).toEqual([note])
  })

  it('werden geprüft', () => {
    const { state } = newGame()
    expect(() => setNotes(state, 'nord', [{ ...note, x: 2 }])).toThrow('Ungültige Notiz')
    expect(() => setNotes(state, 'nord', [{ ...note, text: 'x'.repeat(2001) }])).toThrow('Ungültige Notiz')
    expect(() => setNotes(state, 'west', [note])).toThrow('nicht besetzt')
  })
})

describe('Sitzung', () => {
  const store = useGameSession.getState
  beforeEach(async () => {
    const result = await validatePackage(readExampleFiles('nacht-am-leuchtturm'))
    if (!result.ok) throw new Error('Beispiel ungültig')
    store().start(result.package, 'ruhige-nacht', [
      { seatId: 'nord', displayName: 'Möwe' },
      { seatId: 'ost', displayName: 'Anker' },
    ])
  })
  const note: Note = { id: 'n1', text: 'geheim', color: 'blue', x: 0, y: 0 }

  it('verbirgt Lupe und Notizen beim Weitergeben', () => {
    store().uncover()
    store().setNotes([note])
    store().inspect({ face: { title: 'Rolle' }, size: { width: 63, depth: 88 }, name: 'Rolle', isPinned: true })
    store().dispatch({ type: 'END_TURN' })
    expect(store().inspected).toBeNull()
    expect(viewOf(store().session!).notes).toEqual([])
    store().uncover()
    expect(viewOf(store().session!).notes).toEqual([])
  })

  it('öffnet Partien aus der Zeit vor den Notizzetteln', () => {
    const { manifest, state } = store().session!
    const old = structuredClone(state)
    for (const seat of Object.values(old.seats)) (seat as { notes: unknown }).notes = ''
    const saved = { tableId: state.table.tableId, packageKey: '', title: '', scenarioName: '', updatedAt: '', seatId: 'nord', state: old }
    store().resume({ manifest, files: new Map() } as never, saved)
    expect(store().session!.state.seats.nord!.notes).toEqual([])
  })
})

it('zeigt fremde verdeckte Karten nur als Rückseite', () => {
  const game = newGame()
  const { cardId, componentId } = game.hand('nord')[0]!
  game.do('nord', { type: 'PLAY_CARD', hiddenZoneId: 'hand', cardId, position: { x: 0, y: 3, z: 0 }, faceDown: true })
  const object = Object.values(game.state.table.objects).at(-1)!
  const { back } = game.manifest.decks.find(({ id }) => id === object.deckId)!
  expect(printedFace(game.manifest, object, undefined)).toEqual(back)
  expect(printedFace(game.manifest, object, componentId)).not.toEqual(back)
})

it('würfelt fair: Abweichung von der Gleichverteilung im üblichen Rahmen', () => {
  // Chi-Quadrat-Test mit festem Startwert; Grenzen für p = 0,001.
  const limits = { 4: 16.27, 6: 20.52, 8: 24.32, 10: 27.88, 12: 31.26, 20: 43.82 }
  for (const [sides, limit] of Object.entries(limits)) {
    const random = createSeededRandom(7)
    const counts = Array<number>(+sides).fill(0)
    for (let i = 0; i < 20_000; i++) counts[random.int(+sides)]!++
    const expected = 20_000 / +sides
    expect(counts.reduce((sum, n) => sum + (n - expected) ** 2 / expected, 0)).toBeLessThan(limit)
  }
})

it.each([['Holz', createWood], ['Filz', createFelt]] as const)('%s lässt sich kacheln', (_, create) => {
  const { color, normal, size } = create(128)
  const step = (x1: number, x2: number, y: number) => Math.abs(color[(y * size + x1) * 4]! - color[(y * size + x2) * 4]!)
  let [inside, across] = [0, 0]
  for (let y = 0; y < size; y++) {
    across += step(size - 1, 0, y)
    for (let x = 0; x < size - 1; x++) inside += step(x, x + 1, y) / (size - 1)
  }
  expect(across).toBeLessThan(inside * 2) // keine sichtbare Naht
  expect(new Set(color).size).toBeGreaterThan(20)
  expect(normal.filter((_, i) => i % 4 === 2).every((z) => z > 127)).toBe(true)
})
