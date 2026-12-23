import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  createGame,
  createSeededRandom,
  execute,
  type GameCommand,
  type GameManifest,
  type GameState,
} from '../src/engine/index.ts'
import type { SourceFile } from '../src/library/package-source.ts'

export const projectRoot = join(import.meta.dirname, '..')
const examplesDir = join(projectRoot, 'examples')
export const exampleNames = readdirSync(examplesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

/** Frische Kopie, damit Tests sie verändern dürfen. */
export const readManifest = (name: string): GameManifest =>
  JSON.parse(readFileSync(join(examplesDir, name, 'game.manifest.json'), 'utf8'))

export const readExampleFiles = (name: string) => readFiles(join(examplesDir, name))

export function readFiles(dir: string): SourceFile[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const absolute = join(entry.parentPath, entry.name)
      return toSource(absolute.slice(dir.length + 1).replaceAll('\\', '/'), readFileSync(absolute))
    })
}

export function toSource(path: string, content: string | Uint8Array): SourceFile {
  const bytes = typeof content === 'string' ? new TextEncoder().encode(content) : new Uint8Array(content)
  return { path, size: bytes.length, read: async () => bytes }
}

const tableId = '7d8f0b52-6c1e-4a39-9b7e-2f4c5a6d8e10'
const playerId = (n: number) => `${String(n).repeat(8)}-1111-4111-8111-${String(n).repeat(12)}`

/** Laufende Partie mit festem Zufall und fester Uhr. */
export class TestGame {
  readonly manifest: GameManifest
  state: GameState
  private readonly random
  private minute = 0

  constructor(name: string, seats: string[], options: { scenarioId?: string; seed?: number; manifest?: GameManifest } = {}) {
    this.manifest = options.manifest ?? readManifest(name)
    this.random = createSeededRandom(options.seed ?? 1)
    this.state = createGame({
      manifest: this.manifest,
      scenarioId: options.scenarioId ?? this.manifest.scenarios[0]!.id,
      tableId,
      mode: 'async',
      players: seats.map((seatId, i) => ({ seatId, playerId: playerId(i + 1), displayName: `Person ${i + 1}` })),
      now: this.now(),
      random: this.random,
    })
  }

  do(seatId: string, command: GameCommand, expectedRevision?: number): GameState {
    this.state = execute(this.state, command, {
      manifest: this.manifest,
      seatId,
      now: this.now(),
      random: this.random,
      ...(expectedRevision !== undefined && { expectedRevision }),
    })
    return this.state
  }

  pile(deckId: string): string {
    return Object.entries(this.state.table.piles).find(([, pile]) => pile.deckId === deckId)![0]
  }

  object(componentId: string): string {
    return Object.entries(this.state.table.objects).find(([, o]) => o.kind === 'open' && o.componentId === componentId)![0]
  }

  hand(seatId: string) {
    return this.state.seats[seatId]!.hiddenZones.hand!
  }

  private now() {
    return new Date(Date.UTC(2026, 11, 23, 18, this.minute++)).toISOString()
  }
}
