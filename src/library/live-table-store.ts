import type { HostedTable } from '../net/index.ts'
import { completed, openDatabase, result } from './database.ts'

/** Tisch in einem anderen Browser, an dem man einen Platz hat. */
export interface VisitedTable {
  code: string
  /** Schlüssel zum eigenen Platz. Geht er verloren, muss der Gastgeber den Platz freigeben. */
  token: string
  title: string
  scenarioName: string
  hostName: string
  updatedAt: string
}

export type LiveTableRecord = ({ kind: 'hosted' } & HostedTable) | ({ kind: 'visited' } & VisitedTable)

/** Gemeinsame Tische dieses Browsers: eigene mit dem ganzen Spielstand, fremde nur mit dem Schlüssel zum Platz. */
export class LiveTableStore {
  private readonly database: IDBDatabase

  private constructor(database: IDBDatabase) {
    this.database = database
  }

  static async open(): Promise<LiveTableStore> {
    return new LiveTableStore(await openDatabase())
  }

  /** Zuletzt gespielte zuerst. */
  async list(): Promise<LiveTableRecord[]> {
    const tables: LiveTableRecord[] = await result(this.store('readonly').getAll())
    return tables.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }

  async load(code: string): Promise<LiveTableRecord | null> {
    return ((await result(this.store('readonly').get(code))) as LiveTableRecord | undefined) ?? null
  }

  async save(table: LiveTableRecord): Promise<void> {
    const store = this.store('readwrite')
    store.put(table)
    await completed(store.transaction)
  }

  async delete(code: string): Promise<void> {
    const store = this.store('readwrite')
    store.delete(code)
    await completed(store.transaction)
  }

  private store(mode: IDBTransactionMode): IDBObjectStore {
    return this.database.transaction('tables', mode).objectStore('tables')
  }
}
