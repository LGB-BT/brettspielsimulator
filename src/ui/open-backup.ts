import { readBackup } from '../app/backup.ts'
import { useGameSession } from '../app/game-session.ts'
import { ensureBundled, type SavedGame } from '../library/index.ts'
import { openStores } from '../app/stores.ts'

/** Öffnet eine Sicherung am Tisch. Liefert false, wenn eine vorhandene Partie bleiben soll. */
export async function openBackup(file: Blob): Promise<boolean> {
  const { packages, games } = await openStores()
  const { gamePackage, game } = await readBackup(file, async (key) => {
    await ensureBundled(packages, key)
    return packages.load(key)
  })
  const existing = (await games.list()).find(({ tableId }) => tableId === game.tableId)
  if (existing) {
    const progress = ({ state: { table } }: SavedGame) => `Runde ${table.roundNumber}, Schritt ${table.revision}`
    const question = `Diese Partie gibt es hier schon: ${progress(existing)}. Durch die Sicherung ersetzen: ${progress(game)}?`
    if (!confirm(question)) return false
  }
  useGameSession.getState().resume(gamePackage, game)
  return true
}

export function downloadFile(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // Der Browser liest die Adresse erst nach dem Klick.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
