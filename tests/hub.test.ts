import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { BackupError, createBackup, readBackup } from '../src/app/backup.ts'
import { shownSession, useGameSession, viewOf } from '../src/app/game-session.ts'
import { checkGameState, redoSeat, undoSeat, type GameState } from '../src/engine/index.ts'
import { limits } from '../src/library/limits.ts'
import { validatePackage } from '../src/library/validate-package.ts'
import { licenseBadge } from '../src/ui/labels.ts'
import { describeHistory, turnStarts } from '../src/ui/table/history.ts'
import { readExampleFiles, TestGame } from './helpers.ts'

const store = useGameSession.getState
const session = () => store().session!

async function loadExample(name: string) {
  const result = await validatePackage(readExampleFiles(name))
  if (!result.ok) throw new Error('Beispiel ungültig')
  return result.package
}

const players = [
  { seatId: 'nord', displayName: 'Möwe' },
  { seatId: 'ost', displayName: 'Anker' },
]

/** Zwei Züge mit offenen, verdeckten und zurückgenommenen Schritten. */
function playedGame() {
  const game = new TestGame('nacht-am-leuchtturm', ['nord', 'ost'])
  const position = { x: 0, y: 3, z: 60 }
  game.do('nord', { type: 'PLAY_CARD', hiddenZoneId: 'hand', cardId: game.hand('nord')[0]!.cardId, position, faceDown: true })
  game.do('nord', { type: 'FLIP_CARD', objectId: Object.keys(game.state.table.objects).at(-1)! })
  game.do('nord', { type: 'UNDO' })
  game.do('nord', { type: 'REDO' })
  game.do('nord', { type: 'UPDATE_COUNTER', counterId: 'schmuggelgut', seatId: 'nord', operation: 'add', amount: 1 })
  game.do('nord', { type: 'SHUFFLE_DECK', pileId: game.pile('vorraete') })
  game.do('nord', { type: 'END_TURN' })
  game.do('ost', { type: 'DRAW_TO_HIDDEN_ZONE', pileId: game.pile('vorraete'), hiddenZoneId: 'hand', count: 1 })
  game.do('ost', { type: 'ROLL_DICE', objectIds: [game.object('wetterwuerfel')] })
  return game
}

describe('Prüfung ganzer Spielstände', () => {
  it('nimmt jeden echten Verlauf an', () => {
    const game = playedGame()
    expect(checkGameState(game.manifest, game.state)).toEqual([])
  })

  const tampered: [string, (state: GameState) => void][] = [
    ['unbekanntes Material', (s) => void (Object.values(s.server.piles)[0]![0]!.componentId = 'gibt-es-nicht')],
    ['fehlende Karte im Stapel', (s) => void Object.values(s.server.piles)[0]!.pop()],
    ['fremder Platz', (s) => void (s.table.activeSeatId = 'west')],
    ['geänderter Zähler', (s) => void (s.table.counters.table.brennstoff = 1)],
    ['geänderter Modus', (s) => void (s.table.mode = 'sandbox')],
    ['Lücke im Verlauf', (s) => void s.table.actionLog.splice(2, 1)],
    ['falscher Vorwärts-Patch', (s) => void (s.table.actionLog.at(-1)!.patch = [])],
    ['geänderte geheime Hand', (s) => void (s.seats.nord!.actionLog.at(-1)!.inversePatch = [])],
    ['vertauschte Plätze', (s) => void ([s.seats.nord, s.seats.ost] = [s.seats.ost!, s.seats.nord!])],
    ['unbekanntes Feld', (s) => void Object.assign(s.table, { skript: 'x' })],
  ]
  it.each(tampered)('erkennt: %s', (_label, change) => {
    const game = playedGame()
    const state = structuredClone(game.state)
    change(state)
    expect(checkGameState(game.manifest, state)).not.toEqual([])
  })

  it('nennt, wer zurücknehmen und wiederholen darf', () => {
    const game = new TestGame('nacht-am-leuchtturm', ['nord', 'ost'])
    expect([undoSeat(game.state.table), redoSeat(game.state.table)]).toEqual([null, null])
    game.do('ost', { type: 'ROLL_DICE', objectIds: [game.object('wetterwuerfel')] })
    expect([undoSeat(game.state.table), redoSeat(game.state.table)]).toEqual(['ost', null])
    game.do('ost', { type: 'UNDO' })
    expect([undoSeat(game.state.table), redoSeat(game.state.table)]).toEqual([null, 'ost'])
  })
})

describe('Sicherung als Datei', () => {
  const load = async () => loadExample('nacht-am-leuchtturm')
  const backupOf = (state: GameState, manifest = playedGame().manifest) => createBackup({ manifest, state, seatId: 'ost' }, new Date('2026-12-23T20:00:00Z'))

  it('stellt eine Partie vollständig wieder her', async () => {
    const game = playedGame()
    const { name, text } = backupOf(game.state)
    expect(name).toBe('nacht-am-leuchtturm-runde-1-2026-12-23.json')
    const restored = await readBackup(new Blob([text]), load)
    expect(restored.game).toMatchObject({ seatId: 'ost', scenarioName: 'Ruhige Nacht' })
    expect(restored.game.state).toEqual(game.state)
  })

  it('lehnt Unbrauchbares mit verständlicher Meldung ab', async () => {
    const { text } = backupOf(playedGame().state)
    const change = (update: (data: any) => void) => {
      const data = JSON.parse(text)
      update(data)
      return JSON.stringify(data)
    }
    const cases: [string, string][] = [
      ['{', 'kein gültiges JSON'],
      ['[]', 'kein gesicherter Spielstand'],
      [change((d) => (d.formatVersion = 2)), 'anderen Programmversion'],
      [change((d) => delete d.state.table), 'unvollständig'],
      [change((d) => (d.seatId = '__proto__')), 'keinen gültigen Platz'],
      [change((d) => (d.state.table.roundNumber = 9)), 'beschädigt'],
    ]
    for (const [content, message] of cases) await expect(readBackup(new Blob([content]), load)).rejects.toThrow(message)
    await expect(readBackup(new Blob([text]), async () => null)).rejects.toThrow('fehlt das Spiel „Nacht am Leuchtturm“')
    await expect(readBackup({ size: limits.backupBytes + 1 } as Blob, load)).rejects.toThrow(BackupError)
  })
})

describe('Replay am Tisch', () => {
  beforeEach(() => store().leave())

  it('zeigt frühere Stände, ohne die Partie zu ändern', async () => {
    store().start(await loadExample('nacht-am-leuchtturm'), 'ruhige-nacht', players)
    store().showRevision(1)
    expect(session().replayRevision).toBeNull() // unter dem Sichtschutz gesperrt
    store().uncover()
    const hand = () => viewOf(shownSession(session())).hiddenZones.nord!.hand!.length
    const cardId = session().state.seats.nord!.hiddenZones.hand![0]!.cardId
    store().dispatch({ type: 'PLAY_CARD', hiddenZoneId: 'hand', cardId, position: { x: 0, y: 3, z: 60 }, faceDown: false })
    expect(hand()).toBe(1)

    const { state } = session()
    store().showRevision(1)
    expect(hand()).toBe(2)
    expect(store().dispatch({ type: 'END_TURN' })).toBe(false)
    expect(store().notice).toContain('früheren Stand')
    expect(session().state).toBe(state)

    store().showRevision(2) // neuester Stand
    expect(session().replayRevision).toBeNull()
    expect(shownSession(session())).toBe(session())
  })

  it('findet die Anfänge der Züge', () => {
    const { manifest, state } = playedGame()
    const steps = describeHistory(manifest, state.table)
    const endTurn = state.table.actionLog.find(({ action }) => action.type === 'END_TURN')!.seq
    expect(turnStarts(steps)).toEqual([1, endTurn, state.table.revision])
    expect(steps.filter(({ isUndo }) => isUndo)).toHaveLength(2)
  })
})

describe('Testtisch', () => {
  beforeEach(() => store().leave())

  it('wechselt ohne Sichtschutz und folgt dem Zug', async () => {
    store().start(await loadExample('nacht-am-leuchtturm'), 'ruhige-nacht', players, 'sandbox')
    expect(session()).toMatchObject({ seatId: 'nord', isCovered: false })
    store().dispatch({ type: 'END_TURN' })
    expect(session()).toMatchObject({ seatId: 'ost', isCovered: false })
    // Die Aktion kam vom anderen Platz, am Testtisch geht das trotzdem.
    expect(store().dispatch({ type: 'UNDO' })).toBe(true)
    expect(session()).toMatchObject({ seatId: 'nord', isCovered: false })
    expect(session().state.table.activeSeatId).toBe('nord')
  })

  it('bleibt am normalen Tisch gesperrt', async () => {
    store().start(await loadExample('nacht-am-leuchtturm'), 'ruhige-nacht', players)
    store().uncover()
    store().dispatch({ type: 'END_TURN' })
    store().uncover()
    expect(store().dispatch({ type: 'UNDO' })).toBe(false)
  })
})

describe('Bibliothek', () => {
  it.each([
    ['CC0-1.0', 'CC0', 'free'],
    ['CC-BY-4.0', 'CC BY 4.0', 'open'],
    ['CC-BY-NC-SA-4.0', 'CC BY-NC-SA 4.0', 'open'],
    ['MIT', 'MIT', 'open'],
    ['LicenseRef-Eigenkreation', 'Eigenkreation', 'own'],
    ['LicenseRef-Verlag', 'Eigene Bedingungen', 'own'],
  ])('kürzt die Lizenz %s', (spdx, label, kind) => {
    expect(licenseBadge(spdx)).toMatchObject({ label, kind })
  })
})
