import type { GameState } from '../engine/index.ts'
import { completed, openDatabase, result } from './database.ts'

/** Lokale Partie. Enthält alle Geheimnisse, weil alle an diesem Gerät spielen. */
export interface SavedGame {
  tableId: string
  packageKey: string
  title: string
  scenarioName: string
  updatedAt: string
  /** Wer zuletzt am Gerät war. */
  seatId: string
  state: GameState
}

export class SavedGameStore {
  private readonly database: IDBDatabase

  private constructor(database: IDBDatabase) {
    this.database = database
  }

  static async open(): Promise<SavedGameStore> {
    return new SavedGameStore(await openDatabase())
  }

  /** Zuletzt gespielte zuerst. */
  async list(): Promise<SavedGame[]> {
    const games: SavedGame[] = await result(this.database.transaction('games').objectStore('games').getAll())
    return games.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }

  async save(game: SavedGame): Promise<void> {
    const transaction = this.database.transaction('games', 'readwrite')
    transaction.objectStore('games').put(game)
    await completed(transaction)
  }

  async delete(tableId: string): Promise<void> {
    const transaction = this.database.transaction('games', 'readwrite')
    transaction.objectStore('games').delete(tableId)
    await completed(transaction)
  }
}
