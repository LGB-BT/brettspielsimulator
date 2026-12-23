import { openStores } from '../app/stores.ts'
import type { Issue } from '../engine/index.ts'
import { isBundled, packageKey, validatePackage, type SourceFile } from '../library/index.ts'

export type ImportResult = { kind: 'idle' } | { kind: 'done'; message: string } | { kind: 'failed'; issues: Issue[] }

/** Prüft ein Spielpaket und legt es in die Bibliothek dieses Browsers. */
export async function importPackage(source: Promise<SourceFile[]>): Promise<ImportResult> {
  const { packages } = await openStores()
  const checked = await validatePackage(await source)
  if (!checked.ok) return { kind: 'failed', issues: checked.issues }
  const { manifest } = checked.package
  const key = packageKey(manifest)
  const label = `„${manifest.title}“ ${manifest.version}`
  if (isBundled(key)) {
    return { kind: 'failed', issues: [{ path: '', message: `${label} ist mitgeliefert. Gib deinem Spiel im Manifest eine eigene „id“.` }] }
  }
  if ((await packages.has(key)) && !confirm(`${label} ist schon vorhanden. Ersetzen?`)) return { kind: 'idle' }
  await packages.save(checked.package)
  const unused = checked.unused.length > 0 ? ` Nicht gespeichert, weil ungenutzt: ${checked.unused.join(', ')}.` : ''
  return { kind: 'done', message: `${label} liegt jetzt in deiner Bibliothek.${unused}` }
}
