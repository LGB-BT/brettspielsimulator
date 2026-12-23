import { BackupError } from '../app/backup.ts'
import { EngineError, type Issue } from '../engine/index.ts'
import { PackageSourceError } from '../library/index.ts'

/** Meldungen für die Anzeige. Unerwartetes bleibt als solches erkennbar. */
export function describeError(error: unknown): Issue[] {
  if (error instanceof BackupError) return [{ path: '', message: error.message }, ...error.issues]
  return [{ path: '', message: messageOf(error) }]
}

function messageOf(error: unknown): string {
  if (error instanceof PackageSourceError || error instanceof EngineError) return error.message
  if (error instanceof DOMException && error.name === 'QuotaExceededError') return 'Der Speicherplatz des Browsers reicht nicht aus.'
  return `Unerwarteter Fehler: ${error instanceof Error ? error.message : String(error)}`
}
