import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useGameSession } from '../../app/game-session.ts'
import { openLiveTable, type LiveTable } from '../../app/live-tables.ts'
import { openStores } from '../../app/stores.ts'
import { canonicalJson, type GameManifest, type Issue } from '../../engine/index.ts'
import { ensureBundled, isBundled, packageKey, readFileList, readZip, type GamePackage, type SourceFile } from '../../library/index.ts'
import { formatCode, inviteLink, type ConnectProblem, type Invitation, type Phase, type SharedTable } from '../../net/index.ts'
import { CopyLink } from '../CopyLink.tsx'
import { describeError } from '../describe-error.ts'
import { FileButton } from '../FileButton.tsx'
import { Icon } from '../Icon.tsx'
import { importPackage } from '../import-package.ts'
import { Issues } from '../Issues.tsx'
import { playersLabel } from '../labels.ts'
import { buttonStyle, fieldStyle, headingStyle, panelStyle, primaryButtonStyle, quietButtonStyle } from '../styles.ts'

const problems: Record<ConnectProblem, string> = {
  missing: 'Der Tisch ist gerade nicht geöffnet. Er ist nur da, solange ihn die Person offen hat, die ihn erstellt hat. Stimmt der Raumcode?',
  offline: 'Der Vermittlungsdienst ist nicht erreichbar. Hast du Internet?',
  blocked: 'Der Tisch ist da, aber dein Netz lässt keine Verbindung zu. Oft hilft ein anderes WLAN oder das Mobilfunknetz.',
}

interface Status {
  phase: Phase
  problem: ConnectProblem | null
  isConnected: boolean
}

/** Weg an einen gemeinsamen Tisch: verbinden, Platz nehmen, auf die anderen warten. */
export function LiveTableView({ code, onClose }: { code: string; onClose(): void }) {
  const [table, setTable] = useState<LiveTable | null>(null)
  const [status, setStatus] = useState<Status>({ phase: { kind: 'connecting' }, problem: null, isConnected: false })
  /** undefined: wird noch geladen, null: fehlt. */
  const [gamePackage, setGamePackage] = useState<GamePackage | null | undefined>(undefined)
  const [issues, setIssues] = useState<Issue[]>([])
  const [isBusy, setBusy] = useState(false)
  const { phase, problem, isConnected } = status
  const manifest = phase.kind === 'seated' ? phase.table.manifest : null
  const manifestKey = manifest && canonicalJson(manifest)

  useEffect(() => {
    let isActive = true
    let opened: LiveTable | null = null
    const onSaveError = () => useGameSession.getState().notify('Der Tisch konnte nicht gespeichert werden. Beim Schließen geht die Partie verloren.')
    openLiveTable(code, onSaveError).then(
      (next) => {
        if (!isActive) return next.close()
        opened = next
        const { client } = next
        const update = () => setStatus({ phase: client.phase, problem: client.problem, isConnected: client.isConnected })
        client.watch(update)
        update()
        setTable(next)
      },
      (error: unknown) => isActive && setIssues(describeError(error)),
    )
    return () => {
      isActive = false
      // Am Spieltisch gehört die Verbindung der laufenden Partie.
      if (opened && useGameSession.getState().session?.transport !== opened.client) opened.close()
    }
  }, [code])

  // Über einen Link kommt man hierher, ohne die Bibliothek je geöffnet zu haben.
  useEffect(() => {
    if (!manifestKey) return
    let isActive = true
    findPackage(manifestKey).then(
      (found) => isActive && setGamePackage(found),
      (error: unknown) => isActive && setIssues(describeError(error)),
    )
    return () => {
      isActive = false
    }
  }, [manifestKey])

  const isRunning = phase.kind === 'seated' && phase.table.state !== null
  useEffect(() => {
    if (table && isRunning && gamePackage) useGameSession.getState().joinLive(gamePackage, table)
  }, [table, isRunning, gamePackage])

  async function send(action: (client: LiveTable['client']) => Promise<void>, onDone?: () => void) {
    if (!table) return
    setBusy(true)
    setIssues([])
    try {
      await action(table.client)
      onDone?.()
    } catch (error) {
      setIssues(describeError(error))
    }
    setBusy(false)
  }

  async function addPackage(source: Promise<SourceFile[]>) {
    setIssues([])
    try {
      const result = await importPackage(source)
      if (result.kind === 'failed') setIssues(result.issues)
      else if (manifestKey) setGamePackage(await findPackage(manifestKey))
    } catch (error) {
      setIssues(describeError(error))
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <button type="button" className={buttonStyle} onClick={onClose}>
        <Icon name="back" />
        Bibliothek
      </button>
      <div className={`${panelStyle} mt-5 space-y-6 p-6 sm:p-8`}>
        {phase.kind === 'connecting' && (
          <>
            <h1 className={`${headingStyle} text-3xl`}>Tisch {formatCode(code)}</h1>
            {issues.length === 0 && <p role="status">{problem ? `${problems[problem]} Sobald es klappt, geht es hier von selbst weiter.` : 'Die Verbindung wird aufgebaut …'}</p>}
          </>
        )}
        {phase.kind === 'outdated' && <p role="alert">Ihr benutzt verschiedene Fassungen dieser Seite. Bitte ladet sie beide neu.</p>}
        {phase.kind === 'invited' && (
          <JoinForm invitation={phase.invitation} isBusy={isBusy || !isConnected} onJoin={(seatId, displayName) => void send((client) => client.request({ type: 'join', seatId, displayName }))} />
        )}
        {phase.kind === 'seated' && (
          <Lobby code={code} table={phase.table} isHost={table?.isHost ?? false} isReady={Boolean(gamePackage)} isBusy={isBusy} isConnected={isConnected} send={send} onClose={onClose}>
            {gamePackage === undefined && issues.length === 0 && <p role="status">Das Spiel wird geladen …</p>}
            {manifest && gamePackage === null && isBundled(packageKey(manifest)) && (
              <p role="alert">„{manifest.title}“ wurde inzwischen geändert und passt nicht mehr zu diesem Tisch. Ladet die Seite alle neu. Hilft das nicht, erstellt einen neuen Tisch.</p>
            )}
            {manifest && gamePackage === null && !isBundled(packageKey(manifest)) && (
              <section className="space-y-3 rounded-md border border-line-strong bg-ochre/40 p-4">
                <h2 className="font-medium">
                  Dir fehlt das Spielpaket „{manifest.title}“ {manifest.version}
                </h2>
                <p className="text-sm">Bilder werden nicht mitgeschickt. Lass dir die Datei von der Person geben, die dich eingeladen hat, und füge sie hier hinzu.</p>
                <div className="flex flex-wrap gap-2">
                  <FileButton accept=".zip" onSelect={([zip]) => void addPackage(readZip(zip!))}>
                    ZIP auswählen
                  </FileButton>
                  <FileButton directory onSelect={(files) => void addPackage(Promise.resolve(readFileList(files)))}>
                    Ordner auswählen
                  </FileButton>
                </div>
              </section>
            )}
          </Lobby>
        )}
        {phase.kind !== 'connecting' && !isConnected && table && (
          <p role="status" className="text-sm text-ink-soft">
            {table.isHost ? 'Der Tisch wird für andere geöffnet …' : 'Die Verbindung ist unterbrochen und wird neu aufgebaut …'}
          </p>
        )}
        {issues.length > 0 && <Issues issues={issues} />}
      </div>
    </main>
  )
}

/** Bilder aus der Bibliothek, Regeln und Material vom Tisch. So sehen alle dasselbe, auch wenn das Spiel inzwischen geändert wurde. */
async function findPackage(manifestKey: string): Promise<GamePackage | null> {
  const { packages } = await openStores()
  const manifest = JSON.parse(manifestKey) as GameManifest
  const key = packageKey(manifest)
  await ensureBundled(packages, key)
  const gamePackage = await packages.load(key)
  const isComplete = [...manifest.assets.images, ...manifest.assets.models].every(({ path }) => gamePackage?.files.has(path))
  return gamePackage && isComplete ? { manifest, files: gamePackage.files } : null
}

function JoinForm({ invitation, isBusy, onJoin }: { invitation: Invitation; isBusy: boolean; onJoin(seatId: string, displayName: string): void }) {
  const { title, scenarioName, hostName, isRunning, seats } = invitation
  const [name, setName] = useState('')
  const [chosen, setChosen] = useState<string | null>(null)
  const free = seats.filter(({ isFree }) => isFree)
  const seatId = free.find(({ id }) => id === chosen)?.id ?? free[0]?.id
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (seatId !== undefined) onJoin(seatId, name.trim())
  }
  return (
    <form onSubmit={submit} className="space-y-6">
      <header>
        <h1 className={`${headingStyle} text-3xl`}>{title}</h1>
        <p className="text-ink-soft">
          {scenarioName}, Tisch von {hostName}
          {isRunning && ', Runde läuft schon'}
        </p>
      </header>
      {seatId === undefined ? (
        <p>An diesem Tisch ist kein Platz mehr frei. Hast du dort schon gesessen, aber in einem anderen Browser? Dann bitte {hostName}, deinen Platz freizugeben.</p>
      ) : (
        <>
          <NameField value={name} onChange={setName} />
          <fieldset className="space-y-2">
            <legend className={`${headingStyle} mb-2 text-xl`}>Dein Platz</legend>
            {seats.map((seat) => (
              <label key={seat.id} className="flex cursor-pointer items-center gap-3 rounded-md border border-line bg-paper-light p-3 has-checked:border-felt has-checked:bg-felt-light has-disabled:cursor-default has-disabled:bg-transparent">
                <input type="radio" name="seat" className="size-4" checked={seat.id === seatId} disabled={!seat.isFree} onChange={() => setChosen(seat.id)} />
                <SeatDot color={seat.color} />
                <span className="flex-1">{seat.name}</span>
                <span className="text-sm text-ink-soft">{seat.displayName ?? 'frei'}</span>
              </label>
            ))}
          </fieldset>
          <button type="submit" className={`${primaryButtonStyle} px-5 py-2 text-base`} disabled={isBusy || name.trim() === ''}>
            Platz nehmen
          </button>
        </>
      )}
    </form>
  )
}

interface LobbyProps {
  code: string
  table: SharedTable
  isHost: boolean
  /** Das Spielpaket ist da. */
  isReady: boolean
  isBusy: boolean
  isConnected: boolean
  send(action: (client: LiveTable['client']) => Promise<void>, onDone?: () => void): Promise<void>
  onClose(): void
  children: ReactNode
}

function Lobby({ code, table, isHost, isReady, isBusy, isConnected, send, onClose, children }: LobbyProps) {
  const { manifest, scenarioId, hostSeatId, members, presentSeatIds, seatId, state } = table
  const scenario = manifest.scenarios.find(({ id }) => id === scenarioId)
  const range = scenario?.players ?? manifest.players
  const missing = range.min - members.length
  const hostName = members.find((member) => member.seatId === hostSeatId)?.displayName
  return (
    <>
      <header>
        <h1 className={`${headingStyle} text-3xl`}>{manifest.title}</h1>
        <p className="text-ink-soft">
          {scenario?.name}, Live-Runde, {playersLabel(range)}
        </p>
      </header>
      {children}
      {!state && (
        <>
          <section className="space-y-2">
            <h2 className={`${headingStyle} text-xl`}>Mitspielende einladen</h2>
            <div className="flex flex-wrap gap-2">
              <input readOnly aria-label="Link zum Tisch" className={`${fieldStyle} min-w-0 flex-1`} value={inviteLink(code)} onFocus={(event) => event.target.select()} />
              <CopyLink code={code} />
            </div>
            <p>
              Raumcode zum Eintippen: <strong className="font-medium tracking-wider">{formatCode(code)}</strong>
            </p>
            <p className="text-sm text-ink-soft">Wer Link oder Code hat, kann einen freien Platz nehmen.{isHost && ' Der Tisch liegt in deinem Browser. Lass diese Seite offen, solange ihr spielt.'}</p>
          </section>
          <section className="space-y-2">
            <h2 className={`${headingStyle} text-xl`}>Am Tisch</h2>
            <ul className="divide-y divide-line">
              {manifest.seats.map((seat) => {
                const member = members.find((other) => other.seatId === seat.id)
                return (
                  <li key={seat.id} className="flex min-h-11 items-center gap-3 py-1">
                    <SeatDot color={seat.color} />
                    <span className="w-24 truncate text-ink-soft">{seat.name}</span>
                    <span className="min-w-0 flex-1 truncate">{member ? `${member.displayName}${seat.id === seatId ? ' (du)' : presentSeatIds.includes(seat.id) ? '' : ', gerade nicht da'}` : '–'}</span>
                    {member && isHost && seat.id !== seatId && (
                      <button
                        type="button"
                        className={quietButtonStyle}
                        disabled={isBusy}
                        aria-label={`Platz von ${member.displayName} freigeben`}
                        onClick={() => void send((client) => client.release(seat.id))}
                      >
                        Freigeben
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
          <div className="flex flex-wrap items-center gap-3">
            {isHost ? (
              <button
                type="button"
                className={`${primaryButtonStyle} px-5 py-2 text-base`}
                disabled={isBusy || !isReady || missing > 0}
                onClick={() => void send((client) => client.request({ type: 'start' }))}
              >
                Partie beginnen
              </button>
            ) : (
              <button type="button" className={buttonStyle} disabled={isBusy || !isConnected} onClick={() => void send((client) => client.request({ type: 'leave' }), onClose)}>
                Platz verlassen
              </button>
            )}
            <p role="status" className="text-sm text-ink-soft">
              {missing > 0
                ? `Es ${missing === 1 ? 'fehlt noch eine Person' : `fehlen noch ${missing} Personen`}.`
                : isHost
                  ? 'Freie Plätze bleiben leer.'
                  : `Es geht los, sobald ${hostName} beginnt.`}
            </p>
          </div>
        </>
      )}
    </>
  )
}

export function NameField({ value, onChange }: { value: string; onChange(name: string): void }) {
  return (
    <label className="block space-y-1">
      <span className={`${headingStyle} text-xl`}>Dein Name am Tisch</span>
      <input type="text" required maxLength={40} autoComplete="off" placeholder="Spitzname" className={`${fieldStyle} block w-full max-w-xs`} value={value} onChange={(event) => onChange(event.target.value)} />
      <span className="block text-sm text-ink-soft">Ein Spitzname genügt. Alle am Tisch sehen ihn.</span>
    </label>
  )
}

export const SeatDot = ({ color }: { color: string }) => <span className="size-4 shrink-0 rounded-full border border-black/20" style={{ backgroundColor: color }} />
