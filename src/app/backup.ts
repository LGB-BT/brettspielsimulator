import { checkGameState, replaySince, type GameState, type Issue } from '../engine/index.ts'
import { formatBytes, limits, packageKey, type GamePackage, type SavedGame } from '../library/index.ts'
import { toSavedGame, type Session } from './game-session.ts'
import { describeStep } from './names.ts'

const format = 'brettspielsimulator-backup'
const formatVersion = 1

/** Datei passt nicht oder ist beschädigt. issues nennt Einzelheiten für die Anzeige. */
export class BackupError extends Error {
  override name = 'BackupError'
  readonly issues: Issue[]

  constructor(message: string, issues: Issue[] = []) {
    super(message)
    this.issues = issues
  }
}

/** Ganze Partie als JSON, samt aller Geheimnisse und Notizen. Zeigt immer die Gegenwart, auch im Replay. */
export function createBackup({ manifest, state, seatId }: Pick<Session, 'manifest' | 'state' | 'seatId'>, now = new Date()) {
  const exportedAt = now.toISOString()
  return {
    name: `${manifest.id}-runde-${state.table.roundNumber}-${exportedAt.slice(0, 10)}.json`,
    text: JSON.stringify({ format, formatVersion, exportedAt, title: manifest.title, seatId, state }, null, 1),
  }
}

/** Liest eine Sicherung und prüft sie vollständig, bevor irgendetwas davon benutzt wird. */
export async function readBackup(
  file: Blob,
  loadPackage: (key: string) => Promise<GamePackage | null>,
): Promise<{ gamePackage: GamePackage; game: SavedGame }> {
  if (file.size > limits.backupBytes) {
    throw new BackupError(`Die Datei ist ${formatBytes(file.size)} groß, erlaubt sind ${formatBytes(limits.backupBytes)}.`)
  }
  let data: unknown
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new BackupError('Die Datei ist kein gültiges JSON.')
  }
  if (!isRecord(data) || data.format !== format) throw new BackupError('Das ist kein gesicherter Spielstand.')
  if (data.formatVersion !== formatVersion) throw new BackupError('Der Spielstand stammt aus einer anderen Programmversion.')

  const { state, seatId, title } = data
  const game = isRecord(state) && isRecord(state.table) && isRecord(state.table.game) ? state.table.game : null
  if (!game || !isRecord(state) || !isRecord(state.seats) || typeof game.id !== 'string' || typeof game.version !== 'string') {
    throw new BackupError('Der Spielstand ist unvollständig.')
  }
  const gamePackage = await loadPackage(packageKey({ id: game.id, version: game.version }))
  if (!gamePackage) {
    const name = typeof title === 'string' ? title : game.id
    throw new BackupError(`Für diesen Spielstand fehlt das Spiel „${name}“ in Version ${game.version}. Importiere es zuerst.`)
  }

  const { manifest } = gamePackage
  const checked = state as unknown as GameState
  const issues = checkGameState(manifest, checked)
  if (issues.length > 0) throw new BackupError('Der Spielstand ist beschädigt oder wurde verändert.', issues.slice(0, 5))
  if (typeof seatId !== 'string' || !Object.hasOwn(checked.seats, seatId)) throw new BackupError('Der Spielstand nennt keinen gültigen Platz.')
  try {
    // Der Verlauf muss sich auch in Worten zeigen lassen.
    const { start, steps } = replaySince(checked.table, 0)
    steps.forEach((step, i) => describeStep(manifest, step, steps[i - 1]?.table ?? start))
  } catch {
    throw new BackupError('Der Verlauf dieses Spielstands ist beschädigt.')
  }
  return { gamePackage, game: toSavedGame({ manifest, state: checked, seatId }) }
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
