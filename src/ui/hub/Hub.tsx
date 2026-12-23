import { useEffect, useState, type DragEvent, type FormEvent } from 'react'
import { useGameSession } from '../../app/game-session.ts'
import { openStores, type Stores } from '../../app/stores.ts'
import {
  backupIn,
  ensureBundled,
  listGames,
  readDrop,
  readFileList,
  readZip,
  type GamePackage,
  type LiveTableRecord,
  type SavedGame,
  type SourceFile,
  type StoredPackage,
} from '../../library/index.ts'
import { parseCode } from '../../net/index.ts'
import { describeError } from '../describe-error.ts'
import { FileButton } from '../FileButton.tsx'
import { importPackage, type ImportResult } from '../import-package.ts'
import { Issues } from '../Issues.tsx'
import { openBackup } from '../open-backup.ts'
import { useRoute } from '../route.ts'
import { buttonStyle, fieldStyle, headingStyle, panelStyle } from '../styles.ts'
import { GameCard } from './GameCard.tsx'
import { LiveTables } from './LiveTables.tsx'
import { SavedGames } from './SavedGames.tsx'

type Status = { kind: 'busy'; message?: string } | ImportResult

/** Startseite: weiterspielen, Tisch erstellen, Spiele und Spielstände hinzufügen. */
export function Hub({ onCreate }: { onCreate(gamePackage: GamePackage, scenarioId: string): void }) {
  const [packages, setPackages] = useState<StoredPackage[]>([])
  const [games, setGames] = useState<SavedGame[]>([])
  const [tables, setTables] = useState<LiveTableRecord[]>([])
  const [status, setStatus] = useState<Status>({ kind: 'busy' })
  const [isDragging, setIsDragging] = useState(false)
  const isBusy = status.kind === 'busy'
  // Etwa: Der eigene Platz wurde freigegeben, während man daran saß.
  const notice = useGameSession((store) => store.notice)

  /** Führt eine Aktion aus und zeigt ihr Ergebnis; Fehler landen in der Oberfläche statt in der Konsole. */
  async function run(action: (stores: Stores) => Promise<Status>, message?: string) {
    setStatus({ kind: 'busy', ...(message !== undefined && { message }) })
    let next: Status
    try {
      const stores = await openStores()
      next = await action(stores).catch((error: unknown): Status => ({ kind: 'failed', issues: describeError(error) }))
      setPackages(await listGames(stores.packages))
      setGames(await stores.games.list())
      setTables(await stores.tables.list())
    } catch (error) {
      next = { kind: 'failed', issues: describeError(error) }
    }
    setStatus(next)
  }

  useEffect(() => {
    void run(async () => ({ kind: 'idle' }))
  }, [])

  const importFrom = (source: Promise<SourceFile[]>) => run(() => importPackage(source))

  const importBackup = (file: File) =>
    run(async () => {
      await openBackup(file)
      return { kind: 'idle' }
    })

  /** Lädt ein Paket vollständig und übergibt es. */
  const openPackage = (key: string, use: (gamePackage: GamePackage) => void) =>
    run(async ({ packages: library }) => {
      await ensureBundled(library, key)
      const gamePackage = await library.load(key)
      if (!gamePackage) return { kind: 'failed', issues: [{ path: key, message: 'Dieses Spiel fehlt. Bitte zuerst wieder importieren.' }] }
      use(gamePackage)
      return { kind: 'idle' }
    }, 'Das Spiel wird geladen …')

  function onDrop(event: DragEvent) {
    event.preventDefault()
    setIsDragging(false)
    if (isBusy) return
    const backup = backupIn(event.dataTransfer)
    void (backup ? importBackup(backup) : importFrom(readDrop(event.dataTransfer)))
  }

  return (
    <div
      className="min-h-dvh"
      onDragOver={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={(event) => {
        // Beim Wechsel zwischen Elementen der Seite bleibt die Datei über der Seite.
        if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setIsDragging(false)
      }}
      onDrop={onDrop}
    >
      <main className="mx-auto max-w-5xl space-y-10 px-5 py-10">
        <h1 className={`${headingStyle} text-4xl`}>Brettspielsimulator</h1>

        <div role="status" className="empty:hidden">
          {status.kind === 'busy' && status.message && <p className="p-3">{status.message}</p>}
          {status.kind === 'done' && <p className="rounded-md border border-felt/40 bg-felt-light p-3">{status.message}</p>}
          {status.kind === 'failed' && <Issues issues={status.issues} />}
          {notice && <p className="rounded-md border border-brick/50 bg-brick-light p-3">{notice}</p>}
        </div>

        {tables.length > 0 && (
          <LiveTables
            tables={tables}
            onDelete={({ code }) =>
              void run(async (stores) => {
                await stores.tables.delete(code)
                return { kind: 'done', message: 'Der Tisch wurde gelöscht.' }
              })
            }
          />
        )}

        {games.length > 0 && (
          <SavedGames
            games={games}
            isBusy={isBusy}
            onResume={(game) => void openPackage(game.packageKey, (gamePackage) => useGameSession.getState().resume(gamePackage, game))}
            onDelete={(game) =>
              void run(async (stores) => {
                await stores.games.delete(game.tableId)
                return { kind: 'done', message: 'Die Partie wurde gelöscht.' }
              })
            }
          />
        )}

        <section aria-labelledby="library">
          <h2 id="library" className={`${headingStyle} mb-4 text-2xl`}>
            Spiele
          </h2>
          {packages.length === 0 && isBusy && <p>Die Bibliothek wird geöffnet …</p>}
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((stored) => (
              <GameCard
                key={stored.key}
                stored={stored}
                isBusy={isBusy}
                onCreate={(scenarioId) => void openPackage(stored.key, (gamePackage) => onCreate(gamePackage, scenarioId))}
                onDelete={() =>
                  void run(async ({ packages: library }) => {
                    await library.delete(stored.key)
                    return { kind: 'done', message: `„${stored.manifest.title}“ wurde gelöscht.` }
                  })
                }
              />
            ))}
          </ul>
        </section>

        <div className="grid gap-5 md:grid-cols-2">
          <section className={`${panelStyle} space-y-3 p-5`}>
            <h2 className={`${headingStyle} text-xl`}>Eigenes Spiel hinzufügen</h2>
            <p className="text-sm">Zieh ein Spielpaket als ZIP-Datei oder Ordner auf diese Seite. Es bleibt in diesem Browser und wird nicht hochgeladen.</p>
            <div className="flex flex-wrap gap-2">
              <FileButton disabled={isBusy} accept=".zip" onSelect={([zip]) => void importFrom(readZip(zip!))}>
                ZIP auswählen
              </FileButton>
              <FileButton disabled={isBusy} directory onSelect={(files) => void importFrom(Promise.resolve(readFileList(files)))}>
                Ordner auswählen
              </FileButton>
            </div>
          </section>
          <section className={`${panelStyle} space-y-3 p-5`}>
            <h2 className={`${headingStyle} text-xl`}>Tisch beitreten</h2>
            <InviteForm />
            <FileButton disabled={isBusy} accept=".json,application/json" onSelect={([file]) => void importBackup(file!)}>
              Spielstand öffnen
            </FileButton>
          </section>
        </div>
      </main>
      {isDragging && (
        <div className="pointer-events-none fixed inset-3 z-40 flex items-center justify-center rounded-xl border-4 border-dashed border-felt bg-paper/85">
          <p className={`${headingStyle} text-2xl`}>Spielpaket oder Spielstand hier loslassen</p>
        </div>
      )}
    </div>
  )
}

/** Raumcode, oder ein Link, der nicht anklickbar angekommen ist. */
function InviteForm() {
  const [text, setText] = useState('')
  const [isInvalid, setInvalid] = useState(false)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const code = parseCode(text)
    if (code) useRoute.getState().openTable(code)
    else setInvalid(true)
  }
  return (
    <form onSubmit={submit} className="space-y-2 text-sm">
      <p>Öffne den Link, den du bekommen hast, oder gib den Raumcode ein.</p>
      <div className="flex gap-2">
        <input
          type="text"
          aria-label="Raumcode oder Link"
          autoComplete="off"
          placeholder="ABCD-2345"
          className={`${fieldStyle} min-w-0 flex-1`}
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setInvalid(false)
          }}
        />
        <button type="submit" className={buttonStyle} disabled={text.trim() === ''}>
          Beitreten
        </button>
      </div>
      {isInvalid && <p role="alert">Das ist kein vollständiger Raumcode. Er hat acht Zeichen, ohne 0, O, 1, I und L.</p>}
    </form>
  )
}
