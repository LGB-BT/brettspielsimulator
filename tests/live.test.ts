import { IDBFactory } from 'fake-indexeddb'
import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useGameSession, usePointers } from '../src/app/game-session.ts'
import { openLiveTable } from '../src/app/live-tables.ts'
import { canonicalJson, checkGameState, createSeededRandom, type GameCommand } from '../src/engine/index.ts'
import { LiveTableStore, type GamePackage } from '../src/library/index.ts'
import { codeInHash, createCode, formatCode, inviteLink, parseCode } from '../src/net/invite.ts'
import { createLinkPair, SealedLink, type ConnectProblem, type Link, type Network } from '../src/net/link.ts'
import { readGuestMessage, type HostMessage } from '../src/net/protocol.ts'
import { deriveRoom, seal, unseal } from '../src/net/room-key.ts'
import { TableClient } from '../src/net/table-client.ts'
import { createHostedTable, TableHost, type HostedTable } from '../src/net/table-host.ts'
import { readManifest } from './helpers.ts'

const race = readManifest('rund-um-den-see')
const lighthouse = readManifest('nacht-am-leuchtturm')
const token = (n: number) => String(n).repeat(40)
const quick = { retryMs: [1], notesMs: 1 }
const until = <T>(check: () => T) => vi.waitFor(() => {
  const value = check()
  if (!value) throw new Error('noch nicht')
  return value
}, { timeout: 2000, interval: 2 })
const settle = () => new Promise((resolve) => setTimeout(resolve, 10))

const cleanups: (() => void)[] = []
afterEach(() => {
  useGameSession.getState().leave()
  for (const cleanup of cleanups.splice(0)) cleanup()
  vi.unstubAllGlobals()
})

/** Tisch samt Gästen in einem Prozess. Leitungen lassen sich einzeln kappen. */
class TestTable {
  saved: HostedTable
  readonly host: TableHost
  readonly own: TableClient
  /** Alles, was je an Gäste ging. */
  readonly sent: { to: string; message: HostMessage }[] = []
  readonly lines = new Map<string, Link>()
  isOpen = true

  constructor(manifest = race, seed = 1, record?: HostedTable) {
    this.saved = record ?? createHostedTable('ABCD2345', manifest, manifest.scenarios[0]!.id, manifest.seats[0]!.id, 'Anna')
    this.host = new TableHost(this.saved, { save: (table) => (this.saved = structuredClone(table)), random: createSeededRandom(seed) })
    this.own = this.client('', 'Anna', true)
    this.own.setReachable(true)
    cleanups.push(() => this.host.close())
  }

  client(secret: string, name: string, isHost = false): TableClient {
    const client = new TableClient('ABCD2345', secret, ({ onOpen, onFail }) => {
      if (!this.isOpen) {
        const timer = setTimeout(() => onFail('missing'), 1)
        return () => clearTimeout(timer)
      }
      const [near, far] = createLinkPair()
      this.lines.set(name, near)
      this.host.attach({ ...far, send: (message) => {
        this.sent.push({ to: name, message: structuredClone(message) as HostMessage })
        far.send(message)
      } }, isHost)
      onOpen(near)
      return () => {}
    }, { ...quick, isHost })
    cleanups.push(() => client.close())
    return client
  }

  async guest(n: number, name: string, seatId: string): Promise<TableClient> {
    const client = this.client(token(n), name)
    await until(() => client.phase.kind === 'invited')
    await client.request({ type: 'join', seatId, displayName: name })
    await until(() => client.phase.kind === 'seated')
    return client
  }
}

async function runningTable(manifest = race, seed = 1) {
  const table = new TestTable(manifest, seed)
  const bo = await table.guest(1, 'Bo', manifest.seats[1]!.id)
  await table.own.request({ type: 'start' })
  await until(() => isRunning(bo) && isRunning(table.own))
  return { table, own: table.own, bo }
}
const isRunning = ({ phase }: TableClient) => phase.kind === 'seated' && phase.table.state !== null
const revision = (client: TableClient) => client.state.table.revision

describe('Raumcode', () => {
  it('erzeugt lesbare Codes und findet sie in Links und Eingaben wieder', () => {
    const codes = Array.from({ length: 200 }, createCode)
    expect(new Set(codes).size).toBe(200)
    for (const code of codes) expect(code).toMatch(/^[A-HJKMNP-Z2-9]{8}$/)
    const code = 'K7PM3XQR'
    expect(inviteLink(code, 'https://example.org/spiel/?a=1#tisch=alt')).toBe('https://example.org/spiel/#tisch=K7PM-3XQR')
    for (const text of ['k7pm-3xqr', ' K7PM 3XQR ', formatCode(code), `Komm dazu: ${inviteLink(code, 'https://example.org/')}`]) expect(parseCode(text)).toBe(code)
    for (const text of ['', 'K7PM', 'K7PM-3XQ0', 'https://example.org/']) expect(parseCode(text)).toBeNull()
    expect(codeInHash('#tisch=K7PM-3XQR')).toBe(code)
    expect(codeInHash('#library')).toBeNull()
  })
})

describe('Verschlüsselte Strecke', () => {
  const pipe = async (codes: [string, string] = ['ABCD2345', 'ABCD2345'], tamper: (bytes: Uint8Array<ArrayBuffer>) => Uint8Array<ArrayBuffer>[] = (bytes) => [bytes]) => {
    const [hostKey, guestKey] = await Promise.all(codes.map(async (code) => (await deriveRoom(code)).key))
    const opened: string[] = []
    const wire: Uint8Array[] = []
    const host: SealedLink = new SealedLink({ key: hostKey!, side: 'host', isRelayed: true, write: (bytes) => guest.receive(bytes), end: () => {}, onOpen: () => opened.push('host') })
    const guest: SealedLink = new SealedLink({ key: guestKey!, side: 'guest', isRelayed: true, write: (bytes) => {
      wire.push(bytes)
      for (const part of tamper(bytes)) host.receive(part)
    }, end: () => {}, onOpen: () => opened.push('guest') })
    const log: unknown[] = []
    host.listen({ onMessage: (message) => log.push(message), onClose: () => log.push('zu') })
    guest.knock()
    return { host, guest, opened, log, wire }
  }

  it('überträgt in Reihenfolge und lässt niemanden mitlesen', async () => {
    const { guest, opened, log, wire } = await pipe()
    await until(() => opened.length === 2)
    for (let i = 0; i < 20; i++) guest.send({ geheim: `Nr. ${i}` })
    guest.close()
    await until(() => log.at(-1) === 'zu')
    expect(log).toEqual([...Array.from({ length: 20 }, (_, i) => ({ geheim: `Nr. ${i}` })), 'zu'])
    expect(wire.some((bytes) => Buffer.from(bytes).includes('geheim'))).toBe(false)
  })

  it('öffnet nicht mit falschem Raumcode', async () => {
    const { opened } = await pipe(['ABCD2345', 'ABCD2346'])
    await settle()
    expect(opened).toEqual([])
  })

  it('endet, wenn etwas verloren geht oder doppelt ankommt', async () => {
    for (const parts of [[], [1, 1]]) {
      let count = 0
      const { guest, opened, log } = await pipe(undefined, (bytes) => (count++ === 2 ? parts.map(() => bytes) : [bytes]))
      await until(() => opened.length === 2)
      for (const text of ['a', 'b', 'c']) guest.send(text)
      await until(() => log.at(-1) === 'zu')
      expect(log.filter((entry) => entry !== 'zu').length).toBeLessThan(3)
    }
  })

  it('verwirft Aufzeichnungen einer früheren Strecke', async () => {
    const first = await pipe()
    await until(() => first.opened.length === 2)
    first.guest.send('Zug')
    await until(() => first.log.length === 1)
    const second = await pipe()
    await until(() => second.opened.length === 2)
    for (const bytes of first.wire) second.host.receive(bytes)
    await settle()
    expect(second.log).toEqual([])
  })

  it('verschlüsselt große Stände gepackt', async () => {
    const { key, peerId, topic } = await deriveRoom('ABCD2345')
    const big = Array.from({ length: 20_000 }, (_, i) => ({ id: i, name: 'Karte' }))
    const sealed = await seal(key, big)
    expect(sealed.length).toBeLessThan(JSON.stringify(big).length / 4)
    expect(await unseal(key, sealed)).toEqual(big)
    expect(`${peerId}${topic}`).not.toContain('ABCD')
    sealed[40]! ^= 1
    await expect(unseal(key, sealed)).rejects.toThrow()
  })
})

describe('Tisch beim Gastgeber', () => {
  it('führt von der Einladung bis zum ersten Zug', async () => {
    const table = new TestTable()
    const bo = table.client(token(1), 'Bo')
    const invited = await until(() => (bo.phase.kind === 'invited' ? bo.phase : null))
    expect(invited.invitation).toMatchObject({ title: 'Rund um den See', hostName: 'Anna', isRunning: false })
    expect(invited.invitation.seats[0]).toMatchObject({ displayName: 'Anna', isFree: false })

    await expect(bo.request({ type: 'join', seatId: 'rot', displayName: 'Bo' })).rejects.toThrow('nicht mehr frei')
    await expect(bo.request({ type: 'join', seatId: 'blau', displayName: '  ' })).rejects.toThrow('Namen')
    await bo.request({ type: 'join', seatId: 'blau', displayName: ' Bo ' })
    await expect(bo.request({ type: 'start' })).rejects.toThrow('erstellt')
    await expect(bo.request({ type: 'release', seatId: 'rot' })).rejects.toThrow('erstellt')
    await table.own.request({ type: 'start' })
    await until(() => isRunning(bo))
    expect(bo.state.table).toMatchObject({ mode: 'live', activeSeatId: 'rot', seats: { blau: { displayName: 'Bo' } } })

    await table.own.send({ type: 'END_TURN' })
    await until(() => bo.state.table.activeSeatId === 'blau')
    await bo.send({ type: 'END_TURN' })
    expect(canonicalJson(bo.state.table)).toBe(canonicalJson(table.saved.state!.table))
    await until(() => canonicalJson(table.own.state.table) === canonicalJson(table.saved.state!.table))
  })

  it('schickt niemandem fremde Karten, Stapel oder Schlüssel', async () => {
    const { table, own, bo } = await runningTable(lighthouse, 3)
    await bo.send({ type: 'DRAW_TO_HIDDEN_ZONE', pileId: Object.entries(bo.state.table.piles).find(([, pile]) => pile.deckId !== 'ereignisse')![0], hiddenZoneId: 'hand', count: 1 }).catch(() => {})
    await own.send({ type: 'END_TURN' })
    const { state, members } = table.saved
    const secretsOf = (seatId: string) => Object.values(state!.seats[seatId]!.hiddenZones).flatMap((cards) => cards.map(({ cardId }) => cardId))
    const piles = Object.values(state!.server.piles).flat().map((card) => JSON.stringify(card))
    for (const { to, message } of table.sent) {
      const text = JSON.stringify(message)
      const other = to === 'Anna' ? members[1]!.seatId : members[0]!.seatId
      for (const cardId of secretsOf(other)) expect(text).not.toContain(cardId)
      for (const card of piles) expect(text).not.toContain(card)
      expect(text).not.toContain(token(1))
      expect(text).not.toContain('"server"')
    }
    expect(secretsOf(members[1]!.seatId).length).toBeGreaterThan(0)
    expect(Object.keys(bo.state.seats)).toEqual([members[1]!.seatId])
    // Auch die Ansicht des Gastgebers kennt keine fremde Hand.
    expect(Object.keys(own.state.seats)).toEqual([members[0]!.seatId])
    expect(own.state.server.piles).toEqual({})
  })

  it('lässt nur mit dem richtigen Token an einen Platz', async () => {
    const { table } = await runningTable()
    const eve = table.client(token(2), 'Eve')
    await until(() => eve.phase.kind === 'invited')
    await expect(eve.request({ type: 'command', command: { type: 'END_TURN' }, revision: 1 })).rejects.toThrow('nicht an diesem Tisch')
    await expect(eve.request({ type: 'join', seatId: 'gelb', displayName: 'Eve' })).rejects.toThrow('ohne diesen Platz')
    const short = table.client('kurz', 'Kurz')
    await until(() => short.phase.kind === 'invited')
    await expect(short.request({ type: 'join', seatId: 'blau', displayName: 'Kurz' })).rejects.toThrow()
    // Der Gastgeber hat kein Token, das jemand benutzen könnte.
    expect(table.saved.members[0]!.token).toBeNull()
  })

  it('übersteht Unsinn von fremden Browsern', async () => {
    const { table, bo } = await runningTable()
    const [near, far] = createLinkPair()
    table.host.attach(far)
    near.listen({ onMessage: () => {}, onClose: () => {} })
    const nonsense: unknown[] = [null, 5, 'x', [], {}, { type: '__proto__' }, { type: 'request' }, { type: 'request', requestId: 'a', action: { type: 'constructor' } }, { type: 'notes', notes: [{}] }, { type: 'pointer', pointer: { spot: { x: 'a', z: 1 }, angle: 0 } }]
    for (const message of nonsense) near.send(message)
    const bad = { type: 'MOVE_PIECE', objectId: '__proto__', position: { x: 1e999 } } as unknown as GameCommand
    await expect(bo.request({ type: 'command', command: bad, revision: 1 })).rejects.toThrow()
    await bo.send({ type: 'ROLL_DICE', objectIds: diceOf(bo) })
    expect(revision(bo)).toBe(2)
    expect(readGuestMessage({ type: 'pointer', pointer: { spot: null, angle: Number.NaN } })).toBeNull()
  })

  it('gibt Plätze frei und lässt andere nachrücken', async () => {
    const { table, own, bo } = await runningTable(lighthouse)
    const seatId = bo.seatId
    const hand = canonicalJson(bo.state.seats[seatId]!.hiddenZones)
    bo.saveNotes(seatId, [{ id: 'n1', text: 'Mein Plan', x: 0.5, y: 0.5, color: 'yellow' }] as never)
    await until(() => table.saved.state!.seats[seatId]!.notes.length === 1)
    const closed = vi.fn()
    bo.connect({ onState: () => {}, onClosed: closed })
    await own.release(seatId)
    await until(() => closed.mock.calls.length === 1)
    expect(bo.phase.kind).toBe('invited')
    await expect(own.release(own.seatId)).rejects.toThrow('eigenen Platz')

    const cem = await table.guest(3, 'Cem', seatId)
    expect(canonicalJson(cem.state.seats[seatId]!.hiddenZones)).toBe(hand)
    expect(cem.state.seats[seatId]!.notes).toEqual([])
    await own.send({ type: 'END_TURN' })
    await until(() => cem.state.table.activeSeatId === seatId && own.state.table.seats[seatId]!.displayName === 'Cem')
    await cem.send({ type: 'END_TURN' })
    // Der neue Name steht nicht im Verlauf, alles andere passt.
    expect(checkGameState(lighthouse, table.saved.state!).map(({ path }) => path)).toEqual(['/table/actionLog/0'])
  })
})

const diceOf = (client: TableClient) => Object.entries(client.state.table.objects).flatMap(([id, object]) => (object.kind === 'open' && object.dieValue !== undefined ? [id] : []))
const counter = (amount: number): GameCommand => ({ type: 'UPDATE_COUNTER', counterId: race.counters.find(({ scope }) => scope !== 'table')!.id, seatId: 'blau', operation: 'add', amount })

describe('Verbindung', () => {
  it('zeigt eigene Züge sofort und nimmt sie zurück, wenn der Tisch ablehnt', async () => {
    const { bo } = await runningTable()
    const states: number[] = []
    bo.connect({ onState: ({ table }) => states.push(Object.values(table.counters.seats.blau!)[0]!) })
    const before = Object.values(bo.state.table.counters.seats.blau!)[0]!
    const answer = bo.send(counter(1))
    expect(Object.values(bo.state.table.counters.seats.blau!)[0]).toBe(before + 1)
    await answer
    expect(new Set(states)).toEqual(new Set([before + 1])) // kein Flackern
    expect(revision(bo)).toBe(2)
  })

  it('verbindet neu und führt einen unterbrochenen Zug genau einmal aus', async () => {
    const { table, own, bo } = await runningTable()
    const before = Object.values(bo.state.table.counters.seats.blau!)[0]!
    // Der Zug kommt an, die Antwort nicht mehr.
    const answer = bo.send(counter(2))
    queueMicrotask(() => table.lines.get('Bo')!.close())
    await answer
    await until(() => bo.isConnected)
    expect(Object.values(table.saved.state!.table.counters.seats.blau!)[0]).toBe(before + 2)
    expect(Object.values(bo.state.table.counters.seats.blau!)[0]).toBe(before + 2)

    // Während der Gast weg ist, geht es am Tisch weiter.
    table.isOpen = false
    table.lines.get('Bo')!.close()
    await until(() => bo.problem === 'missing')
    expect(() => bo.send(counter(1))).toThrow('keine Verbindung')
    await own.send({ type: 'END_TURN' })
    table.isOpen = true
    await until(() => bo.isConnected && bo.state.table.activeSeatId === 'blau')
    expect(canonicalJson(bo.state.table)).toBe(canonicalJson(own.state.table))
  })

  it('holt den Stand neu, wenn ein Schritt nicht passt', async () => {
    const { table, own, bo } = await runningTable()
    await own.send({ type: 'END_TURN' })
    await until(() => revision(bo) === 2)
    const step = table.sent.findLast(({ to, message }) => to === 'Bo' && message.type === 'step')!.message
    if (step.type !== 'step') throw new Error()
    const hellos = () => table.sent.filter(({ to, message }) => to === 'Bo' && message.type === 'table').length
    const known = hellos()
    // Derselbe Schritt noch einmal, dann einer mit gefährlichem Pfad.
    const inject = bo as unknown as { receive(message: HostMessage): void }
    inject.receive(step)
    await until(() => hellos() === known + 1)
    inject.receive({ ...step, entry: { ...step.entry, seq: 3, patch: [{ op: 'add', path: '/__proto__/x', value: 1 }] } } as HostMessage)
    await until(() => hellos() === known + 2)
    expect(revision(bo)).toBe(2)
    expect(({} as Record<string, unknown>).x).toBeUndefined()
  })

  it('merkt, wenn die Gegenseite verstummt', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
    try {
      let attempts = 0
      const client = new TableClient('ABCD2345', token(1), ({ onOpen }) => {
        attempts++
        onOpen(createLinkPair()[0]) // Am anderen Ende ist niemand.
        return () => {}
      }, quick)
      cleanups.push(() => client.close())
      vi.advanceTimersByTime(25_000)
      expect(client.isConnected).toBe(false)
      vi.useRealTimers()
      await until(() => attempts === 2)
    } finally {
      vi.useRealTimers()
    }
  })

  it('zeigt Zeiger und Anwesenheit der anderen', async () => {
    const { table, own, bo } = await runningTable()
    const seen: unknown[] = []
    let present: string[] = []
    own.connect({ onState: () => {}, onRoom: (room) => (present = room.presentSeatIds), onPointer: (seatId, pointer) => seen.push([seatId, pointer]) })
    expect(present.toSorted()).toEqual(['blau', 'rot'])
    for (let x = 0; x < 50; x++) bo.movePointer({ spot: { x, z: 0 }, angle: 1 })
    await until(() => JSON.stringify(seen.at(-1)) === JSON.stringify(['blau', { spot: { x: 49, z: 0 }, angle: 1 }]))
    expect(seen.length).toBeLessThan(5)
    table.isOpen = false
    table.lines.get('Bo')!.close()
    await until(() => present.length === 1)
  })

  it('lässt nur eigene Züge zurücknehmen, und nur den gesehenen', async () => {
    const { own, bo } = await runningTable()
    await bo.send(counter(1))
    await expect(own.send({ type: 'UNDO' })).rejects.toThrow()
    await bo.send({ type: 'UNDO' })
    await expect(bo.request({ type: 'command', command: { type: 'REDO' }, revision: 1 })).rejects.toThrow()
    await bo.send({ type: 'REDO' })
  })
})

describe('In der App', () => {
  /** Verbindet Gäste und Gastgeber über den Raumcode, ohne Netz. */
  class TestNetwork implements Network {
    hosts = new Map<string, (link: Link) => void>()
    host: Network['host'] = (code, { onLink, onReachable }) => {
      this.hosts.set(code, onLink)
      onReachable(true)
      return () => this.hosts.delete(code)
    }
    connect: Network['connect'] = (code, { onOpen, onFail }) => {
      const timer = setTimeout(() => {
        const accept = this.hosts.get(code)
        if (!accept) return onFail('missing' satisfies ConnectProblem)
        const [near, far] = createLinkPair()
        accept(far)
        onOpen(near)
      }, 1)
      return () => clearTimeout(timer)
    }
  }

  it('speichert den Tisch und öffnet ihn nach einer Pause wieder', async () => {
    vi.stubGlobal('indexedDB', new IDBFactory())
    vi.stubGlobal('document', Object.assign(new EventTarget(), { visibilityState: 'visible' }))
    vi.stubGlobal('window', new EventTarget())
    vi.stubGlobal('navigator', { locks: { request: async (_name: string, _options: unknown, run: () => Promise<void>) => run() } })
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }))
    const network = new TestNetwork()
    const open = (code: string) => openLiveTable(code, () => { throw new Error('nicht gespeichert') }, async () => network)
    const { createLiveTable } = await import('../src/app/live-tables.ts')
    const code = await createLiveTable(race, race.scenarios[0]!.id, 'rot', 'Anna')

    const hosted = await open(code)
    expect(hosted.isHost).toBe(true)
    // Derselbe Browser kennt den Tisch als eigenen. Der Gast nutzt deshalb einen eigenen Client.
    const guest = new TableClient(code, token(1), (events) => network.connect(code, events), quick)
    cleanups.push(() => guest.close())
    await until(() => guest.phase.kind === 'invited')
    await guest.request({ type: 'join', seatId: 'blau', displayName: 'Bo' })
    await hosted.client.request({ type: 'start' })
    await until(() => isRunning(hosted.client) && isRunning(guest))

    const gamePackage: GamePackage = { manifest: race, files: new Map() } as unknown as GamePackage
    useGameSession.getState().joinLive(gamePackage, hosted)
    const session = () => useGameSession.getState().session!
    expect(session().room).toMatchObject({ code, isHost: true, isConnected: true })
    expect(useGameSession.getState().dispatch({ type: 'END_TURN' })).toBe(true)
    await until(() => session().state.table.activeSeatId === 'blau' && !session().room!.isWaiting)
    guest.movePointer({ spot: null, angle: 2 })
    await until(() => usePointers.getState().pointers.blau)
    // Abgelehnte Züge erscheinen als Hinweis.
    useGameSession.getState().dispatch({ type: 'END_TURN' })
    await until(() => useGameSession.getState().notice)

    useGameSession.getState().leave()
    await until(() => !guest.isConnected && guest.problem === 'missing')
    const store = await LiveTableStore.open()
    await until(async () => (await store.load(code))?.kind === 'hosted')
    const again = await open(code)
    cleanups.push(() => again.close())
    await until(() => guest.isConnected && guest.state.table.activeSeatId === 'blau')
    await guest.send({ type: 'END_TURN' })
    await until(() => again.client.state.table.activeSeatId === 'rot')

    // Ein Gast merkt sich nur den Schlüssel zum Platz. Wird der frei, verschwindet auch der Eintrag.
    const other = new TestTable(race, 1, createHostedTable('WXYZ2345', race, race.scenarios[0]!.id, 'rot', 'Dora'))
    network.hosts.set('WXYZ2345', (link) => other.host.attach(link))
    const visit = async () => {
      const visitor = await open('WXYZ2345')
      cleanups.push(() => visitor.close())
      expect(visitor.isHost).toBe(false)
      return visitor
    }
    const first = await visit()
    await until(() => first.client.phase.kind === 'invited')
    expect(await store.load('WXYZ2345')).toBeNull()
    await first.client.request({ type: 'join', seatId: 'blau', displayName: 'Cem' })
    await vi.waitFor(async () => expect(await store.load('WXYZ2345')).toMatchObject({ kind: 'visited', hostName: 'Dora', title: 'Rund um den See' }))
    first.close()
    const second = await visit()
    await until(() => second.client.phase.kind === 'seated')
    await other.own.release('blau')
    await vi.waitFor(async () => expect(await store.load('WXYZ2345')).toBeNull())
  })
})
