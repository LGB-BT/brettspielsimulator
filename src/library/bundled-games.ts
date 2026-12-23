import type { GameManifest } from '../engine/index.ts'
import { formatOf } from './asset-formats.ts'
import type { SourceFile } from './package-source.ts'
import { coverPath, packageKey, toBlob, type PackageStore, type StoredPackage } from './package-store.ts'
import { validatePackage } from './validate-package.ts'

// Mitgelieferte Spiele: eigene in /spiele, Beispiele in /examples. Alle haben sie, ohne etwas zu importieren.
const urls = import.meta.glob<string>(['/spiele/*/**/*', '/examples/*/**/*'], { query: '?url&no-inline', import: 'default', eager: true })
// Nur ID und Version landen im Startbündel, der Rest wird bei Bedarf geladen.
const ids = import.meta.glob<string>(['/spiele/*/**/game.manifest.json', '/examples/*/game.manifest.json'], { import: 'id', eager: true })
const versions = import.meta.glob<string>(['/spiele/*/**/game.manifest.json', '/examples/*/game.manifest.json'], { import: 'version', eager: true })

export interface BundledGame {
  /** Ändert sich mit jeder Datei des Spiels. */
  signature: string
  /** Pfade im Paket. */
  paths: string[]
  read(path: string): Promise<Uint8Array>
}

/** Schlüssel in der Bibliothek → Spiel. Eigene Spiele zuerst. */
export type BundledGames = ReadonlyMap<string, BundledGame>

const manifestName = 'game.manifest.json'
// Der Entwicklungsserver hängt keine Prüfsumme an die Adressen, dort gilt jeder Seitenaufruf als neuer Stand.
const devSignature = import.meta.env.DEV ? crypto.randomUUID() : ''

const bundledGames: BundledGames = new Map(
  Object.keys(ids)
    .sort((a, b) => Number(a.startsWith('/examples/')) - Number(b.startsWith('/examples/')) || a.localeCompare(b, 'de'))
    .map((manifestPath) => {
      const root = manifestPath.slice(0, -manifestName.length)
      const files = Object.keys(urls).filter((path) => path.startsWith(root))
      const game: BundledGame = {
        signature: devSignature + files.map((path) => urls[path]).join('\n'),
        paths: files.map((path) => path.slice(root.length)),
        read: (path) => download(urls[root + path]!),
      }
      return [packageKey({ id: ids[manifestPath]!, version: versions[manifestPath]! }), game]
    }),
)

async function download(url: string): Promise<Uint8Array> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Das Spiel konnte nicht geladen werden (${response.status}). Lade die Seite neu, vielleicht gibt es eine neue Fassung.`)
  return new Uint8Array(await response.arrayBuffer())
}

export const isBundled = (key: string) => bundledGames.has(key)

/** Holt ein mitgeliefertes Spiel in die Bibliothek, falls es dort fehlt oder inzwischen geändert wurde. */
export async function ensureBundled(store: PackageStore, key: string, games = bundledGames): Promise<void> {
  const game = games.get(key)
  if (!game || (await store.signatureOf(key)) === game.signature) return
  const files = await Promise.all(
    game.paths.map(async (path): Promise<SourceFile> => {
      const bytes = await game.read(path)
      return { path, size: bytes.length, read: async () => bytes }
    }),
  )
  const checked = await validatePackage(files)
  if (!checked.ok) throw new Error(`Das mitgelieferte Spiel „${key}“ ist fehlerhaft: ${checked.issues[0]?.message ?? ''}`)
  await store.save(checked.package, game.signature)
}

/** Alle Spiele für das Regal: selbst importierte zuerst, dann mitgelieferte. Lädt von diesen nur die Manifeste. */
export async function listGames(store: PackageStore, games = bundledGames): Promise<StoredPackage[]> {
  const stored = await store.list()
  const bundled = await Promise.all(
    [...games].map(async ([key, { signature, read }]): Promise<StoredPackage> => {
      const known = stored.find((entry) => entry.key === key)
      if (known?.signature === signature) return known
      const manifest = JSON.parse(new TextDecoder().decode(await read(manifestName))) as GameManifest
      return { key, manifest, importedAt: '', bytes: 0 }
    }),
  )
  // Frühere Fassungen mitgelieferter Spiele bleiben für laufende Partien gespeichert, stehen aber nicht im Regal.
  return [...stored.filter(({ key, signature }) => signature === undefined && !games.has(key)), ...bundled]
}

/** Bild für das Regal, bei noch nicht geladenen Spielen direkt von der Seite. */
export async function loadCover(store: PackageStore, { key, manifest, signature }: StoredPackage, games = bundledGames): Promise<Blob | null> {
  const path = coverPath(manifest)
  if (path === null) return null
  const game = games.get(key)
  if (!game || signature === game.signature) return store.loadFile(key, path)
  const mime = formatOf(path)?.mime
  return mime ? toBlob({ mime, bytes: await game.read(path) }) : null
}
