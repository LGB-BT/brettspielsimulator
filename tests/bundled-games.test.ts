import { existsSync, readdirSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { IDBFactory } from 'fake-indexeddb'
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { ensureBundled, listGames, loadCover, type BundledGame } from '../src/library/bundled-games.ts'
import { packageKey, PackageStore } from '../src/library/package-store.ts'
import { validatePackage } from '../src/library/validate-package.ts'
import { exampleNames, projectRoot, readExampleFiles, readFiles, readManifest, TestGame, toSource } from './helpers.ts'

// Prüft jedes Spiel in spiele/, bevor die Seite veröffentlicht wird.
const gamesDir = join(projectRoot, 'spiele')
const entries = existsSync(gamesDir) ? readdirSync(gamesDir, { withFileTypes: true }).filter(({ name }) => name !== 'README.md' && !/^(\.|desktop\.ini$|thumbs\.db$)/i.test(name)) : []
const folders = entries.filter((entry) => entry.isDirectory()).map(({ name }) => {
  const manifests = readFiles(join(gamesDir, name)).filter(({ path }) => basename(path) === 'game.manifest.json').map(({ path }) => path)
  return { name, manifests }
})

describe('Ordner spiele', () => {
  it('enthält nur entpackte Spiele mit je einem Manifest', () => {
    const problems = [
      ...entries.filter((entry) => !entry.isDirectory()).map(({ name }) => `spiele/${name}: Hier sind nur Ordner erlaubt. ZIP-Dateien bitte entpacken.`),
      ...folders.filter(({ manifests }) => manifests.length !== 1).map(({ name, manifests }) => `spiele/${name}: ${manifests.length === 0 ? 'game.manifest.json fehlt.' : 'Bitte je Spiel einen eigenen Ordner.'}`),
    ]
    expect(problems).toEqual([])
  })

  it('vergibt jede ID und Version nur einmal', async () => {
    const keys = [...exampleNames.map((name) => packageKey(readManifest(name)))]
    for (const { name, manifests } of folders) {
      const checked = await validatePackage(readFiles(join(gamesDir, name, dirname(manifests[0] ?? ''))))
      if (checked.ok) keys.push(packageKey(checked.package.manifest))
    }
    expect(keys.filter((key, i) => keys.indexOf(key) !== i)).toEqual([])
  })

  for (const { name, manifests } of folders.filter((folder) => folder.manifests.length === 1)) {
    it(`${name} ist fehlerfrei und in jedem Szenario spielbar`, async () => {
      const checked = await validatePackage(readFiles(join(gamesDir, name, dirname(manifests[0]!))))
      expect(checked.ok ? [] : checked.issues).toEqual([])
      if (!checked.ok) return
      const { manifest } = checked.package
      for (const { id: scenarioId, players = manifest.players } of manifest.scenarios) {
        for (let count = players.min; count <= players.max; count++) {
          const seats = manifest.seats.slice(0, count).map(({ id }) => id)
          expect(new TestGame(name, seats, { scenarioId, manifest }).state.table.status).toBe('running')
        }
      }
    })
  }
})

describe('Mitgelieferte Spiele', () => {
  const key = packageKey(readManifest('nacht-am-leuchtturm'))
  /** Spiel samt Liste der Dateien, die von der Seite geladen wurden. */
  function bundled(signature: string, title?: string) {
    const loaded: string[] = []
    const files = readExampleFiles('nacht-am-leuchtturm').map((file) =>
      title !== undefined && file.path === 'game.manifest.json' ? toSource(file.path, JSON.stringify({ ...readManifest('nacht-am-leuchtturm'), title })) : file,
    )
    const game: BundledGame = {
      signature,
      paths: files.map(({ path }) => path),
      read: async (path) => (loaded.push(path), files.find((file) => file.path === path)!.read()),
    }
    return { loaded, games: new Map([[key, game]]) }
  }

  it('zeigt sie sofort im Regal und lädt sie erst beim Öffnen', async () => {
    indexedDB = new IDBFactory()
    const store = await PackageStore.open()
    const { loaded, games } = bundled('a')
    const [entry] = await listGames(store, games)
    expect(entry).toMatchObject({ key, manifest: { title: 'Nacht am Leuchtturm' } })
    expect((await loadCover(store, entry!, games))?.type).toBe('image/svg+xml')
    expect(loaded).toEqual(['game.manifest.json', 'assets/insel.svg'])

    await ensureBundled(store, key, games)
    const count = loaded.length
    await ensureBundled(store, key, games)
    const [installed] = await listGames(store, games)
    expect((await loadCover(store, installed!, games))?.type).toBe('image/svg+xml')
    expect(loaded).toHaveLength(count)
    expect((await store.load(key))!.files.size).toBe(12)
  })

  it('holt eine geänderte Fassung nach, auch bei gleicher Version', async () => {
    indexedDB = new IDBFactory()
    const store = await PackageStore.open()
    await ensureBundled(store, key, bundled('a').games)
    const { games } = bundled('b', 'Neuer Titel')
    expect((await listGames(store, games)).map(({ manifest }) => manifest.title)).toEqual(['Neuer Titel'])
    await ensureBundled(store, key, games)
    expect((await store.load(key))!.manifest.title).toBe('Neuer Titel')
  })

  it('ersetzt ein selbst importiertes Spiel und blendet alte Fassungen aus', async () => {
    indexedDB = new IDBFactory()
    const store = await PackageStore.open()
    const own = await validatePackage(readExampleFiles('nacht-am-leuchtturm'))
    const other = await validatePackage(readExampleFiles('rund-um-den-see'))
    if (!own.ok || !other.ok) throw new Error()
    await store.save(own.package)
    await store.save(other.package)
    const { games } = bundled('a')
    expect((await listGames(store, games)).map((entry) => entry.key)).toEqual(['rund-um-den-see@1.0.0', key])
    await ensureBundled(store, key, games)
    // Das Spiel wurde von der Seite genommen: laufende Partien finden es noch, das Regal zeigt es nicht mehr.
    expect((await listGames(store, new Map())).map((entry) => entry.key)).toEqual(['rund-um-den-see@1.0.0'])
    expect(await store.load(key)).not.toBeNull()
  })

  it('speichert nichts Fehlerhaftes', async () => {
    indexedDB = new IDBFactory()
    const store = await PackageStore.open()
    const { games } = bundled('a')
    games.get(key)!.paths = ['game.manifest.json']
    await expect(ensureBundled(store, key, games)).rejects.toThrow('fehlerhaft')
    expect(await store.list()).toEqual([])
  })
})
