import { LiveTableStore, PackageStore, SavedGameStore } from '../library/index.ts'

export interface Stores {
  packages: PackageStore
  games: SavedGameStore
  tables: LiveTableStore
}

let stores: Promise<Stores> | null = null

/** Bibliothek, Partien und gemeinsame Tische in diesem Browser. Schlägt das Öffnen fehl, versucht es der nächste Aufruf erneut. */
export function openStores(): Promise<Stores> {
  stores ??= Promise.all([PackageStore.open(), SavedGameStore.open(), LiveTableStore.open()]).then(
    ([packages, games, tables]) => ({ packages, games, tables }),
    (error: unknown) => {
      stores = null
      throw error
    },
  )
  return stores
}
