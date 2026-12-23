const databaseName = 'brettspielsimulator'
const databaseVersion = 3

/** Gemeinsame lokale Datenbank für Spielpakete, Partien und gemeinsame Tische. */
export async function openDatabase(): Promise<IDBDatabase> {
  const request = indexedDB.open(databaseName, databaseVersion)
  request.onupgradeneeded = ({ oldVersion }) => {
    if (oldVersion < 1) {
      request.result.createObjectStore('packages', { keyPath: 'key' })
      request.result.createObjectStore('files') // Schlüssel: [Paket, Pfad]
    }
    if (oldVersion < 2) request.result.createObjectStore('games', { keyPath: 'tableId' })
    if (oldVersion < 3) request.result.createObjectStore('tables', { keyPath: 'code' })
  }
  const database = await result(request)
  // Sonst blockiert ein alter Tab spätere Datenbank-Versionen.
  database.onversionchange = () => database.close()
  return database
}

export function result<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export function completed(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(transaction.error)
  })
}
