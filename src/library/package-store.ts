import type { GameManifest } from '../engine/index.ts'
import { completed, openDatabase, result } from './database.ts'
import type { GamePackage, PackageFile } from './validate-package.ts'

export interface StoredPackage {
  key: string
  manifest: GameManifest
  importedAt: string
  bytes: number
  /** Nur bei mitgelieferten Spielen: Stand der Dateien, aus denen es stammt. */
  signature?: string
}

/** Spielstände verweisen auf ID und Version, daher bleibt jede Version einzeln erhalten. */
export const packageKey = ({ id, version }: Pick<GameManifest, 'id' | 'version'>) => `${id}@${version}`

/** Lokale Bibliothek in IndexedDB. Nichts davon verlässt das Gerät. */
export class PackageStore {
  private readonly database: IDBDatabase

  private constructor(database: IDBDatabase) {
    this.database = database
  }

  static async open(): Promise<PackageStore> {
    return new PackageStore(await openDatabase())
  }

  close(): void {
    this.database.close()
  }

  /** Neueste zuerst, ohne Dateiinhalte. */
  async list(): Promise<StoredPackage[]> {
    const store = this.database.transaction('packages').objectStore('packages')
    const packages: StoredPackage[] = await result(store.getAll())
    return packages.sort((a, b) => b.importedAt.localeCompare(a.importedAt))
  }

  async signatureOf(key: string): Promise<string | undefined> {
    const store = this.database.transaction('packages').objectStore('packages')
    return (await result<StoredPackage | undefined>(store.get(key)))?.signature
  }

  async has(key: string): Promise<boolean> {
    const store = this.database.transaction('packages').objectStore('packages')
    return (await result(store.getKey(key))) !== undefined
  }

  /** Speichert ganz oder gar nicht. Ein vorhandenes Paket mit gleicher ID und Version wird ersetzt. */
  async save({ manifest, files }: GamePackage, signature?: string): Promise<StoredPackage> {
    const key = packageKey(manifest)
    const bytes = [...files.values()].reduce((sum, file) => sum + file.bytes.length, 0)
    const stored: StoredPackage = { key, manifest, importedAt: new Date().toISOString(), bytes, ...(signature !== undefined && { signature }) }
    const transaction = this.database.transaction(['packages', 'files'], 'readwrite')
    transaction.objectStore('packages').put(stored)
    const fileStore = transaction.objectStore('files')
    fileStore.delete(filesOf(key))
    // slice() kopiert nur diese Datei, nicht den Puffer, aus dem sie stammt.
    for (const [path, { mime, bytes: data }] of files) fileStore.put({ mime, bytes: data.slice() }, [key, path])
    await completed(transaction)
    return stored
  }

  async load(key: string): Promise<GamePackage | null> {
    const transaction = this.database.transaction(['packages', 'files'])
    const fileStore = transaction.objectStore('files')
    const [stored, paths, files] = await Promise.all([
      result<StoredPackage | undefined>(transaction.objectStore('packages').get(key)),
      result(fileStore.getAllKeys(filesOf(key))),
      result<PackageFile[]>(fileStore.getAll(filesOf(key))),
    ])
    if (!stored) return null
    return {
      manifest: stored.manifest,
      files: new Map(paths.map((path, i) => [(path as [string, string])[1], files[i]!])),
    }
  }

  async loadFile(key: string, path: string): Promise<Blob | null> {
    const files = this.database.transaction('files').objectStore('files')
    const file = await result<PackageFile | undefined>(files.get([key, path]))
    return file ? toBlob(file) : null
  }

  async delete(key: string): Promise<void> {
    const transaction = this.database.transaction(['packages', 'files'], 'readwrite')
    transaction.objectStore('packages').delete(key)
    transaction.objectStore('files').delete(filesOf(key))
    await completed(transaction)
  }
}

/** Bild für das Regal: der erste bebilderte Plan, sonst eine Kartenrückseite. */
export function coverPath(manifest: GameManifest): string | null {
  const boards = manifest.components.flatMap((component) => (component.kind === 'board' ? [component.face] : []))
  const imageId = [...boards, ...manifest.decks.map((deck) => deck.back)].find((face) => face.imageId !== undefined)?.imageId
  return manifest.assets.images.find(({ id }) => id === imageId)?.path ?? null
}

/** Alle Dateien eines Pakets. Listen sortieren in IndexedDB hinter jeder Zeichenkette. */
const filesOf = (key: string) => IDBKeyRange.bound([key], [key, []])

/** Blob-Adressen für die Anzeige. Nach Gebrauch dispose() aufrufen, sonst bleibt der Speicher belegt. */
export function createAssetUrls({ manifest, files }: GamePackage) {
  const urls = new Map<string, string>()
  for (const { id, path } of [...manifest.assets.images, ...manifest.assets.models]) {
    const file = files.get(path)
    if (file) urls.set(id, URL.createObjectURL(toBlob(file)))
  }
  return {
    /** Asset-ID → Blob-Adresse. */
    get: (assetId: string) => urls.get(assetId),
    dispose: () => urls.forEach((url) => URL.revokeObjectURL(url)),
  }
}

export function toBlob({ mime, bytes }: PackageFile): Blob {
  const content = mime === 'image/svg+xml' ? withSvgSize(new TextDecoder().decode(bytes)) : bytes.slice()
  return new Blob([content], { type: mime })
}

/** Ergänzt fehlende Maße aus der viewBox. Ohne sie zeichnen manche Browser ein SVG nicht auf ein Canvas. */
export function withSvgSize(svg: string): string {
  return svg.replace(/<svg\b[^>]*>/i, (tag) => {
    if (/\s(width|height)\s*=/i.test(tag)) return tag
    const [, , width, height] = /\sviewBox\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1]?.trim().split(/[\s,]+/).map(Number) ?? []
    return width! > 0 && height! > 0 ? tag.replace(/^<svg/i, `$& width="${width}" height="${height}"`) : tag
  })
}
