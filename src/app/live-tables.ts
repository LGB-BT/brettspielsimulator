import { EngineError, validateDocument, type GameManifest } from '../engine/index.ts'
import type { VisitedTable } from '../library/index.ts'
import { createCode, createHostedTable, createLinkPair, TableClient, TableHost, type HostedTable, type Network } from '../net/index.ts'
import { openStores } from './stores.ts'

/** Geöffneter gemeinsamer Tisch. Beim Gastgeber läuft darin der Tisch selbst. */
export interface LiveTable {
  client: TableClient
  isHost: boolean
  /** Verlässt den Tisch. Beim Gastgeber endet damit die Verbindung für alle, der Stand bleibt gespeichert. */
  close(): void
}

/** Legt einen Tisch in diesem Browser an und liefert den Raumcode. */
export async function createLiveTable(manifest: GameManifest, scenarioId: string, seatId: string, displayName: string): Promise<string> {
  const { tables } = await openStores()
  const code = createCode()
  await tables.save({ kind: 'hosted', ...createHostedTable(code, manifest, scenarioId, seatId, displayName) })
  return code
}

/** PeerJS lädt erst, wenn jemand einen gemeinsamen Tisch öffnet. */
const loadNetwork = async (): Promise<Network> => (await import('../net/web-network.ts')).webNetwork

/**
 * Öffnet einen Tisch über seinen Raumcode: den eigenen als Gastgeber, jeden anderen als Gast.
 * onSaveError meldet, wenn der Browser den Stand nicht speichern kann.
 */
export async function openLiveTable(code: string, onSaveError: () => void, getNetwork = loadNetwork): Promise<LiveTable> {
  const { tables } = await openStores()
  const record = await tables.load(code)
  if (record?.kind === 'hosted') {
    const { kind: _kind, ...table } = record
    return hostTable(table, await getNetwork(), (next) => tables.save({ kind: 'hosted', ...next }).catch(onSaveError))
  }
  const token = record?.token ?? createToken()
  return visitTable(code, token, await getNetwork(), {
    isKnown: record !== null,
    remember: (table) => void tables.save({ kind: 'visited', ...table }).catch(onSaveError),
    forget: () => void tables.delete(code).catch(onSaveError),
  })
}

async function hostTable(table: HostedTable, network: Network, save: (table: HostedTable) => Promise<void>): Promise<LiveTable> {
  const { code, state } = table
  if (state && validateDocument('tableState', state.table).length > 0) {
    throw new EngineError('INVALID_COMMAND', 'Dieser Tisch ist beschädigt oder stammt aus einer anderen Version.')
  }
  const unlock = await lock(code)
  const host = new TableHost(table, { save: (next) => void save(next) })
  const client = new TableClient(
    code,
    '',
    ({ onOpen }) => {
      const [own, other] = createLinkPair()
      host.attach(other, true)
      onOpen(own)
      return () => {}
    },
    { isHost: true },
  )
  const stop = network.host(code, { onLink: (link) => host.attach(link), onReachable: (isReachable) => client.setReachable(isReachable) })
  return {
    client,
    isHost: true,
    close() {
      client.close()
      // Letzte Notizen sind noch auf dem Weg vom eigenen Platz zum Tisch.
      setTimeout(() => {
        host.close()
        stop()
        unlock()
      }, 0)
    },
  }
}

interface Memory {
  isKnown: boolean
  remember(table: VisitedTable): void
  forget(): void
}

function visitTable(code: string, token: string, network: Network, { isKnown, remember, forget }: Memory): LiveTable {
  const client = new TableClient(code, token, (events) => network.connect(code, events))
  let hasSeat = isKnown
  let isRemembered = false
  const stopWatching = client.watch(() => {
    const { phase } = client
    if (phase.kind === 'seated') {
      hasSeat = true
      if (isRemembered) return
      isRemembered = true
      const { manifest, scenarioId, members, hostSeatId } = phase.table
      remember({
        code,
        token,
        title: manifest.title,
        scenarioName: manifest.scenarios.find(({ id }) => id === scenarioId)?.name ?? '',
        hostName: members.find(({ seatId }) => seatId === hostSeatId)?.displayName ?? '',
        updatedAt: new Date().toISOString(),
      })
    } else if (phase.kind === 'invited' && hasSeat) {
      hasSeat = isRemembered = false
      forget() // Der Platz wurde freigegeben.
    }
  })
  // Schlafende Geräte merken nicht, dass die Verbindung weg ist.
  const wake = () => {
    if (document.visibilityState === 'visible') client.wake()
  }
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('online', wake)
  return {
    client,
    isHost: false,
    close() {
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('online', wake)
      stopWatching()
      client.close()
    },
  }
}

/** Verhindert, dass derselbe Tisch in zwei Tabs läuft und sich die Stände überschreiben. */
async function lock(code: string): Promise<() => void> {
  // Nach dem Neuladen gibt der alte Tab die Sperre erst nach einem Moment frei.
  let release = () => {}
  const released = new Promise<void>((resolve) => {
    release = resolve
  })
  await new Promise<void>((acquired, rejected) => {
    navigator.locks
      .request(`brettspielsimulator-tisch-${code}`, { signal: AbortSignal.timeout(2000) }, () => {
        acquired()
        return released
      })
      .catch(() => rejected(new EngineError('NOT_ALLOWED', 'Dieser Tisch ist schon in einem anderen Tab geöffnet.')))
  })
  return release
}

const createToken = () => crypto.randomUUID() + crypto.randomUUID()
