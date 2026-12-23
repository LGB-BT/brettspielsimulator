import { afterEach, describe, expect, it, vi } from 'vitest'
import { Logic } from '../src/house-games/classics/logic.js'
import { createMatchCode, formatMatchCode, matchHash, parseMatchCode } from '../src/house-games/classics/match-code.ts'
import { classicRules, createMatch, isMatchView, MatchGuest, MatchHost, type ClassicId, type MatchProblem, type MatchView } from '../src/house-games/classics/match.ts'
import { parseCode } from '../src/net/invite.ts'
import { createLinkPair, type Link } from '../src/net/link.ts'

const tokens = { bert: 'b'.repeat(40), cleo: 'c'.repeat(40) }
const cleanups: (() => void)[] = []
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup()
})
const settle = () => new Promise((resolve) => setTimeout(resolve, 10))

function openMatch(game: ClassicId, seats = 2) {
  const record = createMatch('PABCD2345', game, 'mittel', Array.from({ length: seats }, (_, seat) => ({ type: 'human' as const, name: seat === 0 ? 'Anna' : '' })), 0)
  const saved = vi.fn()
  const host = new MatchHost(record, { save: saved, onView: () => {}, roll: () => 6 })
  cleanups.push(() => host.close())
  let isOpen = true
  function guest(token: string) {
    const views: MatchView[] = []
    const problems: (MatchProblem | null)[] = []
    let link: Link | null = null
    const client = new MatchGuest('PABCD2345', token, {
      connect(_code, { onOpen, onFail }) {
        queueMicrotask(() => {
          if (!isOpen) return onFail('missing')
          const [near, far] = createLinkPair()
          link = near
          host.attach(far)
          onOpen(near)
        })
        return () => {}
      },
    }, { onView: (view) => views.push(view), onProblem: (problem) => problems.push(problem) }, 1)
    cleanups.push(() => client.close())
    return { client, problems, cut: () => link!.close(), get view() { return views.at(-1)! } }
  }
  return { host, record, saved, guest, setOpen: (value: boolean) => (isOpen = value) }
}

describe('Code einer Live-Partie', () => {
  it('lässt sich aus Link und Eingabe lesen und nicht mit einem Tisch verwechseln', () => {
    const code = createMatchCode()
    expect(parseMatchCode(formatMatchCode(code).toLowerCase())).toBe(code)
    expect(parseMatchCode(`https://beispiel.de/spielen.html${matchHash(code)}`)).toBe(code)
    expect(parseCode(formatMatchCode(code))).toBeNull()
    for (const text of ['ABCD-2345', 'PBCD-2345', '#muehle', '', 'P-ABCD', '#tisch=ABCD-2345']) expect(parseMatchCode(text), text).toBeNull()
  })
})

describe('Live-Partie der Klassiker', () => {
  it('verteilt Plätze und wechselt sich ab', async () => {
    const { host, guest, saved } = openMatch('vier')
    const bert = guest(tokens.bert)
    await settle()
    expect(bert.view).toMatchObject({ ownSeat: null, seats: [{ name: 'Anna', isTaken: true }, { isTaken: false }] })
    expect(host.play(0, 0)).toBe(false) // Es fehlt noch jemand.
    bert.client.join('  Bert  ')
    await settle()
    expect(bert.view).toMatchObject({ ownSeat: 1, seats: [{}, { name: 'Bert', isPresent: true }] })

    bert.client.move(bert.view.revision, 0) // nicht am Zug
    await settle()
    expect(host.view.state.ply).toBe(0)
    expect(host.play(0, 0)).toBe(true)
    await settle()
    bert.client.move(bert.view.revision, 1)
    await settle()
    expect(host.view.state).toMatchObject({ ply: 2, turn: 0 })
    expect(bert.view.state).toEqual(host.view.state)
    expect(saved).toHaveBeenCalledTimes(3)
  })

  it('weist ungültige und veraltete Züge ab', async () => {
    const { host, guest } = openMatch('muehle')
    const bert = guest(tokens.bert)
    await settle()
    bert.client.join('Bert')
    await settle()
    const old = bert.view.revision
    host.play(0, 0)
    await settle()
    const before = structuredClone(host.view.state)
    for (const [revision, move] of [[old, 0], [bert.view.revision, 99], [bert.view.revision, -1], [bert.view.revision, 0.5]] as const) bert.client.move(revision, move)
    await settle()
    expect(host.view.state).toEqual(before)
  })

  it('würfelt beim Gastgeber', async () => {
    const { host, guest } = openMatch('ludo')
    const bert = guest(tokens.bert)
    await settle()
    bert.client.join('Bert')
    await settle()
    expect(host.play(0, 0)).toBe(true)
    expect(host.view.state).toMatchObject({ dice: 6, phase: 'move' })
  })

  it('gibt nach einem Abbruch den eigenen Platz zurück und verrät keine Schlüssel', async () => {
    const { host, guest, setOpen } = openMatch('ludo', 3)
    const bert = guest(tokens.bert)
    const cleo = guest(tokens.cleo)
    await settle()
    bert.client.join('Bert')
    cleo.client.join('Cleo')
    await settle()
    setOpen(false)
    bert.cut()
    await settle()
    expect(bert.problems.at(-1)).toBe('missing')
    expect(cleo.view.seats[1]).toMatchObject({ name: 'Bert', isTaken: true, isPresent: false })
    setOpen(true)
    await settle()
    expect(bert.problems.at(-1)).toBeNull()
    expect(bert.view.ownSeat).toBe(1)
    expect(JSON.stringify(cleo.view)).not.toContain(tokens.bert)
    host.release(1)
    await settle()
    expect(bert.view.ownSeat).toBeNull()
  })

  it('lässt einen vollen Tisch nur zuschauen', async () => {
    const { guest } = openMatch('dame')
    const bert = guest(tokens.bert)
    const cleo = guest(tokens.cleo)
    await settle()
    bert.client.join('Bert')
    await settle()
    cleo.client.join('Cleo')
    cleo.client.move(cleo.view.revision, 0)
    await settle()
    expect(cleo.view.ownSeat).toBeNull()
  })
})

describe('Prüfung empfangener Stände', () => {
  const logic = { vier: Logic.fourInARow, muehle: Logic.muehle, dame: Logic.dame, ludo: Logic.ludo }
  const viewOf = (game: ClassicId, state: MatchView['state'], players: number): MatchView => ({
    game,
    level: 'mittel',
    seats: Array.from({ length: players }, () => ({ type: 'human', name: '<b>', isTaken: true, isPresent: true })),
    ownSeat: 0,
    state,
    revision: 1,
  })

  it.each([['vier', 2], ['muehle', 2], ['dame', 2], ['ludo', 2], ['ludo', 4]] as const)('nimmt jeden Stand echter Partien an: %s mit %i', (game, players) => {
    let seed = 7
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    for (let round = 0; round < 15; round++) {
      let state = classicRules[game].init(players)
      for (let step = 0; step < 600 && state.winner === null; step++) {
        const moves = classicRules[game].moves(state)
        const move = moves[Math.floor(random() * moves.length)]
        state = logic[game].apply(state, game === 'ludo' && state.phase === 'roll' ? { t: 'roll', value: 1 + Math.floor(random() * 6) } : move)
        if (!isMatchView(JSON.parse(JSON.stringify(viewOf(game, state, players))))) throw new Error(JSON.stringify(state))
      }
    }
  })

  it('weist Markup, fremde Felder und falsche Bretter ab', () => {
    const state = classicRules.vier.init(2)
    expect(isMatchView(viewOf('vier', state, 2))).toBe(true)
    for (const change of [{ last: '"><img src=x>' }, { script: 1 }, { board: [1] }, { board: null }, { turn: 2 }, { winner: 'x' }, { line: { constructor: '<' } }]) {
      expect(isMatchView({ ...viewOf('vier', state, 2), state: { ...state, ...change } }), JSON.stringify(change)).toBe(false)
    }
    expect(isMatchView({ ...viewOf('vier', state, 2), game: 'toString' })).toBe(false)
  })
})
