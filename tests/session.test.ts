import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { toSavedGame, useGameSession, viewOf } from '../src/app/game-session.ts'
import { describeStep } from '../src/app/names.ts'
import { replaySince, type GameCommand } from '../src/engine/index.ts'
import { PackageStore, withSvgSize } from '../src/library/package-store.ts'
import { SavedGameStore } from '../src/library/saved-game-store.ts'
import { validatePackage } from '../src/library/validate-package.ts'
import { restingHeight, tableExtent } from '../src/renderer-3d/measures.ts'
import { readExampleFiles, readManifest, TestGame } from './helpers.ts'

const store = useGameSession.getState
const session = () => store().session!

async function loadExample(name: string) {
  const result = await validatePackage(readExampleFiles(name))
  if (!result.ok) throw new Error('Beispiel ungültig')
  return result.package
}

async function start() {
  const gamePackage = await loadExample('nacht-am-leuchtturm')
  store().start(gamePackage, 'ruhige-nacht', [
    { seatId: 'nord', displayName: 'Möwe' },
    { seatId: 'ost', displayName: 'Anker' },
  ])
  return gamePackage
}

describe('Sitzung an einem Gerät', () => {
  beforeEach(() => store().leave())

  it('verdeckt Geheimnisse, bis die nächste Person übernimmt', async () => {
    await start()
    expect(session()).toMatchObject({ seatId: 'nord', isCovered: true })
    const cards = () => viewOf(session()).hiddenZones.nord!.hand!.map((card) => card.kind)
    expect(cards()).toEqual(['back', 'back'])
    expect(store().dispatch({ type: 'END_TURN' })).toBe(false)
    store().uncover()
    expect(cards()).toEqual(['face', 'face'])

    expect(store().dispatch({ type: 'END_TURN' })).toBe(true)
    expect(session()).toMatchObject({ seatId: 'ost', isCovered: true })
    store().uncover()
    expect(cards()).toEqual(['back', 'back'])
  })

  it('zeigt Ablehnungen als Hinweis und lässt den Stand unverändert', async () => {
    await start()
    store().uncover()
    const before = session().state
    expect(store().dispatch({ type: 'REDO' })).toBe(false)
    expect(store().notice).toContain('keine Rücknahme')
    expect(session().state).toBe(before)
  })

  it('setzt eine gespeicherte Partie fort', async () => {
    const gamePackage = await start()
    store().uncover()
    store().dispatch({ type: 'END_TURN' })
    const games = await SavedGameStore.open()
    await games.save(toSavedGame(session()))
    const { state } = session()
    store().leave()

    const [saved] = await games.list()
    expect(saved).toMatchObject({ title: 'Nacht am Leuchtturm', scenarioName: 'Ruhige Nacht', seatId: 'ost' })
    store().resume(gamePackage, saved!)
    expect(session().state).toEqual(state)
    expect(session().isCovered).toBe(true)
  })
})

it('übernimmt die Datenbank aus der vorigen Version', async () => {
  indexedDB = new IDBFactory()
  await new Promise<void>((resolve) => {
    const request = indexedDB.open('brettspielsimulator', 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('packages', { keyPath: 'key' })
      request.result.createObjectStore('files')
    }
    request.onsuccess = () => {
      const manifest = readManifest('rund-um-den-see')
      const transaction = request.result.transaction('packages', 'readwrite')
      transaction.objectStore('packages').put({ key: 'alt@1.0.0', manifest, importedAt: '2026-12-01', bytes: 1 })
      transaction.oncomplete = () => {
        request.result.close()
        resolve()
      }
    }
  })
  expect(await (await PackageStore.open()).list()).toHaveLength(1)
  expect(await (await SavedGameStore.open()).list()).toEqual([])
})

it('beschreibt jeden Schritt, ohne verdeckte Karten zu nennen', () => {
  const game = new TestGame('nacht-am-leuchtturm', ['nord', 'ost'])
  const { cardId, componentId } = game.hand('nord')[0]!
  const name = game.manifest.components.find((c) => c.id === componentId)!.name
  const steps: GameCommand[] = [
    { type: 'PLAY_CARD', hiddenZoneId: 'hand', cardId, position: { x: 0, y: 3, z: 0 }, faceDown: true },
    { type: 'ROLL_DICE', objectIds: [game.object('wetterwuerfel')] },
    { type: 'UPDATE_COUNTER', counterId: 'schmuggelgut', seatId: 'nord', operation: 'add', amount: 1 },
  ]
  for (const step of steps) game.do('nord', step)
  const texts = () => {
    const { start, steps } = replaySince(game.state.table, 0)
    return steps.map((step, i) => describeStep(game.manifest, step, steps[i - 1]?.table ?? start))
  }
  expect(texts()[0]).toMatch(/^Die Partie beginnt\. Ereignis: „.+“\.$/)
  expect(texts()[1]).toBe('Person 1 spielt „Verdeckte Karte“.')
  expect(texts()[2]).toMatch(/^Person 1 würfelt (Klar|Wind|Nebel|Sturm)\.$/)
  expect(texts()[3]).toBe('Person 1 ändert den geheimen Zähler „Schmuggelgut“.')

  game.do('nord', { type: 'FLIP_CARD', objectId: Object.keys(game.state.table.objects).at(-1)! })
  expect(texts()[4]).toBe(`Person 1 deckt „${name}“ auf.`)
})

describe('Maße', () => {
  const game = new TestGame('nacht-am-leuchtturm', ['nord', 'ost'])

  it('legt Objekte auf das, was darunter liegt', () => {
    const height = (x: number, z: number, except?: string) =>
    restingHeight(game.manifest, game.state.table, { x, z }, except ? [except] : [])
    expect(height(0, -200)).toBe(0) // Tisch
    expect(height(0, 0)).toBe(3) // Plan
    expect(height(-120, 40)).toBe(13) // Boot auf dem Plan
    expect(height(-120, 40, game.object('boot'))).toBe(3)
    expect(height(-270, 0)).toBeCloseTo(16 * 0.3) // Stapel mit 16 Karten
  })

  it('berücksichtigt die Drehung', () => {
    const turned = new TestGame('nacht-am-leuchtturm', ['nord', 'ost'])
    const objectId = turned.object('boot') // 30 × 14 mm
    const position = { x: 0, y: 3, z: 0 }
    const height = () => restingHeight(turned.manifest, turned.state.table, { x: 9, z: -9 })
    turned.do('nord', { type: 'MOVE_PIECE', objectId, position })
    expect(height()).toBe(3)
    // 45° um die Hochachse dreht die lange Seite nach hinten rechts.
    turned.do('nord', { type: 'MOVE_PIECE', objectId, position, rotation: { x: 0, y: Math.sin(Math.PI / 8), z: 0, w: Math.cos(Math.PI / 8) } })
    expect(height()).toBe(13)
  })

  it('umfasst alle Zonen', () => {
    expect(tableExtent(game.manifest, 'ruhige-nacht')).toEqual({ x: 0, z: 11.25, width: 690, depth: 437.5 })
  })
})

it('ergänzt SVG-Maße nur, wenn sie fehlen', () => {
  expect(withSvgSize('<svg viewBox="-5 0 20 10"><g/></svg>')).toBe('<svg width="20" height="10" viewBox="-5 0 20 10"><g/></svg>')
  expect(withSvgSize('<svg width="5" viewBox="0 0 20 10"/>')).toBe('<svg width="5" viewBox="0 0 20 10"/>')
  expect(withSvgSize('<svg/>')).toBe('<svg/>')
})
