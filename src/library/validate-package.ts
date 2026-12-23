import { checkManifestReferences, validateDocument, type GameManifest, type Issue } from '../engine/index.ts'
import { checkAsset, extensionOf, formatOf } from './asset-formats.ts'
import { formatBytes, limits } from './limits.ts'
import type { SourceFile } from './package-source.ts'

export interface PackageFile {
  mime: string
  bytes: Uint8Array
}

/** Geprüftes Spielpaket. */
export interface GamePackage {
  manifest: GameManifest
  /** Pfad laut Manifest → Datei. Enthält nur Dateien, die das Manifest nennt. */
  files: Map<string, PackageFile>
}

export type PackageResult =
  | { ok: true; package: GamePackage; /** Dateien, die das Manifest nicht nennt. */ unused: string[] }
  | { ok: false; issues: Issue[] }

const manifestName = 'game.manifest.json'
// Von Betriebssystemen angelegte Dateien, die niemand bewusst einpackt.
const systemFiles = /(^|\/)(__MACOSX\/|\.|Thumbs\.db$|desktop\.ini$)/i
const documentFiles = /^(license|licence|readme)?(\.(md|txt))?$|\.(md|txt)$/i

/** Prüft ein Paket vollständig, bevor etwas gespeichert oder angezeigt wird. */
export async function validatePackage(source: readonly SourceFile[]): Promise<PackageResult> {
  const fail = (...issues: Issue[]): PackageResult => ({ ok: false, issues })

  if (source.length > limits.files) return fail({ path: '', message: `Das Paket hat mehr als ${limits.files} Dateien.` })
  const unsafe = source.find(({ path }) => !isSafePath(path))
  if (unsafe) return fail({ path: unsafe.path, message: 'Unzulässiger Dateipfad.' })
  const relevant = source.filter((file) => !systemFiles.test(file.path))
  const total = relevant.reduce((sum, file) => sum + file.size, 0)
  if (total > limits.totalBytes) {
    return fail({ path: '', message: `Das Paket ist entpackt ${formatBytes(total)} groß, erlaubt sind ${formatBytes(limits.totalBytes)}.` })
  }

  const files = new Map<string, SourceFile>()
  const root = findRoot(relevant)
  if (root === null) return fail({ path: '', message: `Im Paket fehlt die Datei ${manifestName}.` })
  for (const file of relevant) {
    const path = file.path.slice(root.length)
    if (files.has(path)) return fail({ path, message: 'Die Datei ist doppelt enthalten.' })
    files.set(path, file)
  }

  const issues: Issue[] = []
  for (const path of files.keys()) {
    if (path !== manifestName && !formatOf(path) && !documentFiles.test(path.slice(path.lastIndexOf('/') + 1))) {
      issues.push({ path, message: `Dateien vom Typ „${extensionOf(path)}“ sind in Spielpaketen nicht erlaubt.` })
    }
  }

  const manifestFile = files.get(manifestName)!
  if (manifestFile.size > limits.manifestBytes) {
    return fail({ path: manifestName, message: `Das Manifest ist größer als ${formatBytes(limits.manifestBytes)}.` })
  }
  let data: unknown
  try {
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(await manifestFile.read()))
  } catch (error) {
    if (!(error instanceof SyntaxError || error instanceof TypeError)) throw error
    return fail(...issues, { path: manifestName, message: 'Das Manifest ist kein gültiges JSON in UTF-8.' })
  }
  const schemaIssues = validateDocument('manifest', data)
  if (schemaIssues.length > 0) return fail(...issues, ...inManifest(schemaIssues))
  const manifest = data as GameManifest
  issues.push(...inManifest(checkManifestReferences(manifest)))

  const checked = new Map<string, PackageFile>()
  for (const { path } of [...manifest.assets.images, ...manifest.assets.models]) {
    const file = files.get(path)
    if (checked.has(path)) continue
    if (!file) {
      issues.push({ path, message: 'Die Datei steht im Manifest, fehlt aber im Paket.' })
      continue
    }
    const { mime, maxBytes } = formatOf(path)!
    if (file.size > maxBytes) {
      issues.push({ path, message: `Die Datei ist ${formatBytes(file.size)} groß, erlaubt sind ${formatBytes(maxBytes)}.` })
      continue
    }
    const bytes = await file.read()
    const message = checkAsset(path, bytes)
    if (message) issues.push({ path, message })
    else checked.set(path, { mime, bytes })
  }
  if (issues.length > 0) return fail(...issues)

  const unused = [...files.keys()].filter((path) => path !== manifestName && !checked.has(path))
  return { ok: true, package: { manifest, files: checked }, unused }
}

const inManifest = (issues: readonly Issue[]) =>
  issues.map(({ path, message }) => ({ path: `${manifestName} ${path}`.trim(), message }))

function isSafePath(path: string): boolean {
  if (/[\\:\0]/.test(path)) return false
  return path.split('/').every((part) => part !== '' && part !== '.' && part !== '..')
}

/** Ordner, in dem das Manifest liegt: '' oder ein gemeinsamer Oberordner wie 'mein-spiel/'. */
function findRoot(files: readonly SourceFile[]): string | null {
  if (files.some((file) => file.path === manifestName)) return ''
  const root = `${files[0]?.path.split('/')[0]}/`
  const isShared = files.every((file) => file.path.startsWith(root))
  return isShared && files.some((file) => file.path === root + manifestName) ? root : null
}
