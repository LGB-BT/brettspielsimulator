import { canonicalJson, tableChecksum } from '../checksum.ts'
import { gameAt } from '../history.ts'
import { applyPatch } from '../patch.ts'
import type { GameManifest, GameState, PatchOperation } from '../types/index.ts'
import { validateDocument, type Issue } from './validate.ts'

interface LoggedDocument {
  revision: number
  actionLog: readonly { seq: number; patch: PatchOperation[] }[]
}

/**
 * Prüft einen Spielstand von außen, etwa aus einer Sicherungsdatei: Schema, Verweise auf das
 * Manifest und den ganzen Verlauf. Jeder frühere Stand muss gültig sein und mit seiner Prüfsumme
 * übereinstimmen, damit Zurücknehmen und Replay später nicht auf Unsinn stoßen.
 * Bricht beim ersten fehlerhaften Stand ab. Eine leere Liste heißt gültig.
 */
export function checkGameState(manifest: GameManifest, state: GameState): Issue[] {
  const documents = checkDocuments(state)
  if (documents.length > 0) return documents
  const { table } = state
  if (table.game.id !== manifest.id || table.game.version !== manifest.version) {
    return [{ path: '/table/game', message: 'Das Spielpaket passt nicht zum Spielstand.' }]
  }
  const logs = checkLogs(state)
  if (logs.length > 0) return logs

  let current = state
  for (;;) {
    const issues = [...checkDocuments(withoutLogs(current)), ...checkReferences(manifest, current)]
    if (issues.length > 0) return issues
    const { revision, actionLog } = current.table
    if (revision === 0) return []
    try {
      const before = gameAt(current, revision - 1)
      const { snapshot } = actionLog[revision - 1]!
      if (snapshot.revision !== revision - 1 || snapshot.checksum !== tableChecksum(before.table) || !leadsTo(before, current)) {
        return [brokenLog(revision)]
      }
      current = before
    } catch {
      return [brokenLog(revision)] // Patch passt nicht zum Stand
    }
  }
}

const brokenLog = (seq: number): Issue => ({ path: `/table/actionLog/${seq - 1}`, message: 'Der Verlauf passt nicht zum Spielstand.' })

function checkDocuments({ table, server, seats }: GameState): Issue[] {
  const at = (path: string, issues: Issue[]) => issues.map((issue) => ({ ...issue, path: path + issue.path }))
  return [
    ...at('/table', validateDocument('tableState', table)),
    ...at('/server', validateDocument('privateState', server)),
    ...Object.entries(seats).flatMap(([id, seat]) => at(`/seats/${id}`, validateDocument('privateState', seat))),
  ]
}

/** Zugehörigkeit der Dokumente und Reihenfolge der Einträge. */
function checkLogs({ table, server, seats }: GameState): Issue[] {
  const issues: Issue[] = []
  const report = (path: string, message: string) => issues.push({ path, message })
  if (table.actionLog.length !== table.revision || table.actionLog.some(({ seq }, i) => seq !== i + 1)) {
    report('/table/actionLog', 'Der Verlauf hat Lücken.')
  }
  table.actionLog.forEach(({ seq, action }, i) => {
    if (action.type === 'UNDO' && action.targetSeq >= seq) report(`/table/actionLog/${i}/action`, 'Die Rücknahme nennt keinen früheren Schritt.')
  })
  if (server.scope !== 'server') report('/server/scope', 'Hier gehört der Serverstand hin.')
  for (const [id, seat] of Object.entries(seats)) {
    if (seat.scope !== 'seat' || seat.seatId !== id) report(`/seats/${id}/seatId`, 'Der Stand gehört zu einem anderen Platz.')
  }
  for (const [path, document] of [['/server', server], ...Object.entries(seats).map(([id, seat]) => [`/seats/${id}`, seat] as const)] as const) {
    if (document.tableId !== table.tableId || document.revision !== table.revision) report(path, 'Der Stand gehört zu einer anderen Partie.')
    const seqs = document.actionLog.map(({ seq }) => seq)
    if (seqs.some((seq, i) => seq > table.revision || seq <= (seqs[i - 1] ?? 0))) report(`${path}/actionLog`, 'Der Verlauf ist nicht in Reihenfolge.')
  }
  return issues
}

const withoutLogs = ({ table, server, seats }: GameState): GameState => ({
  table: { ...table, actionLog: [] },
  server: { ...server, actionLog: [] },
  seats: Object.fromEntries(Object.entries(seats).map(([id, seat]) => [id, { ...seat, actionLog: [] }])),
})

/** Führt der Eintrag vorwärts angewendet wirklich zum nächsten Stand? */
function leadsTo(before: GameState, after: GameState): boolean {
  const isStep = <T extends LoggedDocument>(from: T, to: T) => {
    const { revision } = to
    const patch = to.actionLog.at(-1)?.seq === revision ? to.actionLog.at(-1)!.patch : []
    const content = (document: T) => canonicalJson({ ...document, revision, actionLog: [] })
    return content(applyPatch(from, patch)) === content(to)
  }
  return (
    isStep(before.table, after.table) &&
    isStep(before.server, after.server) &&
    Object.entries(after.seats).every(([id, seat]) => isStep(before.seats[id]!, seat))
  )
}

/** Alle IDs müssen im Manifest stehen, geheime und öffentliche Seite zusammenpassen. */
function checkReferences(manifest: GameManifest, { table, server, seats }: GameState): Issue[] {
  const issues: Issue[] = []
  const report = (path: string, message: string) => issues.push({ path, message })
  const idsOf = (items: readonly { id: string }[] | undefined) => new Set(items?.map(({ id }) => id))
  const known = {
    seats: idsOf(manifest.seats),
    components: idsOf(manifest.components),
    decks: idsOf(manifest.decks),
    zones: idsOf(manifest.zones),
    hiddenZones: idsOf(manifest.hiddenZones),
    counters: idsOf(manifest.counters),
    statusTokens: idsOf(manifest.statusTokens),
    phases: idsOf(manifest.phases),
    scenarios: idsOf(manifest.scenarios),
    players: new Set(Object.keys(seats)),
    objects: new Set(Object.keys(table.objects)),
  }
  const requireIds = (path: string, group: keyof typeof known, ids: Iterable<string | null | undefined>) => {
    for (const id of ids) if (id != null && !known[group].has(id)) report(path, `Unbekannte ID "${id}".`)
  }
  const checkCards = (path: string, cards: readonly { componentId: string; deckId: string }[]) => {
    requireIds(path, 'components', cards.map((card) => card.componentId))
    requireIds(path, 'decks', cards.map((card) => card.deckId))
  }

  requireIds('/table/scenarioId', 'scenarios', [table.scenarioId])
  requireIds('/table/phaseId', 'phases', [table.phaseId])
  requireIds('/table/activeSeatId', 'players', [table.activeSeatId])
  requireIds('/table/seats', 'seats', Object.keys(table.seats))
  requireIds('/seats', 'seats', Object.keys(seats))

  for (const [id, object] of Object.entries(table.objects)) {
    const path = `/table/objects/${id}`
    requireIds(path, 'components', [object.kind === 'open' ? object.componentId : null])
    requireIds(path, 'decks', [object.deckId])
    requireIds(path, 'zones', [object.zoneId])
    if (object.kind === 'concealed' && !Object.hasOwn(server.knownObjects, id)) report(path, 'Zu dieser verdeckten Karte fehlt die Vorderseite.')
  }
  for (const [id, pile] of Object.entries(table.piles)) {
    const path = `/table/piles/${id}`
    requireIds(path, 'decks', [pile.deckId])
    requireIds(path, 'zones', [pile.zoneId])
    if (server.piles[id]?.length !== pile.count) report(path, 'Die Zahl der Karten im Stapel stimmt nicht.')
  }
  for (const [id, cards] of Object.entries(server.piles)) {
    if (!Object.hasOwn(table.piles, id)) report(`/server/piles/${id}`, 'Diesen Stapel gibt es auf dem Tisch nicht.')
    checkCards(`/server/piles/${id}`, cards)
  }
  requireIds('/server/knownObjects', 'components', Object.values(server.knownObjects))

  requireIds('/table/hiddenZones', 'players', Object.keys(table.hiddenZones))
  for (const [seatId, seat] of Object.entries(seats)) {
    const path = `/seats/${seatId}`
    const shown = Object.keys(table.hiddenZones[seatId] ?? {})
    if (shown.sort().join() !== Object.keys(seat.hiddenZones).sort().join()) report(path, 'Die verdeckten Zonen stimmen nicht überein.')
    requireIds(`${path}/hiddenZones`, 'hiddenZones', Object.keys(seat.hiddenZones))
    for (const [zoneId, cards] of Object.entries(seat.hiddenZones)) {
      checkCards(`${path}/hiddenZones/${zoneId}`, cards)
      const backs = table.hiddenZones[seatId]?.[zoneId]?.backs
      if (backs) requireIds(`/table/hiddenZones/${seatId}/${zoneId}`, 'decks', Object.keys(backs))
      const count = backs && Object.values(backs).reduce((sum, amount) => sum + amount, 0)
      if (count != null && count !== cards.length) report(`${path}/hiddenZones/${zoneId}`, 'Die Zahl der Karten stimmt nicht.')
    }
    requireIds(`${path}/knownObjects`, 'components', Object.values(seat.knownObjects))
    requireIds(`${path}/counters`, 'counters', Object.keys(seat.counters))
  }

  requireIds('/table/counters/table', 'counters', Object.keys(table.counters.table))
  requireIds('/table/counters/seats', 'players', Object.keys(table.counters.seats))
  requireIds('/table/counters/seats', 'counters', Object.values(table.counters.seats).flatMap(Object.keys))

  const { table: onTable, ...targets } = table.statusTokens
  requireIds('/table/statusTokens/table', 'statusTokens', Object.keys(onTable))
  for (const group of ['seats', 'zones', 'objects'] as const) {
    requireIds(`/table/statusTokens/${group}`, group, Object.keys(targets[group]))
    requireIds(`/table/statusTokens/${group}`, 'statusTokens', Object.values(targets[group]).flatMap(Object.keys))
  }
  return issues
}
