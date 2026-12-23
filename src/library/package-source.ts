import { unzipSync } from 'fflate'
import { formatBytes, limits } from './limits.ts'

/** Eine Datei aus ZIP oder Ordner. Der Inhalt wird erst bei Bedarf gelesen. */
export interface SourceFile {
  path: string
  size: number
  read(): Promise<Uint8Array>
}

/** Problem mit der Quelle als Ganzem, z. B. eine beschädigte ZIP-Datei. */
export class PackageSourceError extends Error {
  override name = 'PackageSourceError'
}

export async function readZip(file: Blob): Promise<SourceFile[]> {
  if (file.size > limits.zipBytes) {
    throw new PackageSourceError(
      `Die ZIP-Datei ist ${formatBytes(file.size)} groß, erlaubt sind ${formatBytes(limits.zipBytes)}.`,
    )
  }
  const data = new Uint8Array(await file.arrayBuffer())
  const unzip = (filter: NonNullable<Parameters<typeof unzipSync>[1]>['filter']) => {
    try {
      return unzipSync(data, { filter: filter! })
    } catch {
      throw new PackageSourceError('Die ZIP-Datei ist beschädigt oder verschlüsselt.')
    }
  }
  // Erst nur das Verzeichnis lesen, damit Limits vor dem Entpacken greifen (ZIP-Bomben).
  const files: SourceFile[] = []
  unzip(({ name, originalSize }) => {
    if (files.length > limits.files) return false
    if (!name.endsWith('/')) {
      files.push({
        path: name,
        size: originalSize,
        // fflate legt den Puffer in der angekündigten Größe an und schreibt nie darüber hinaus.
        async read() {
          const bytes = unzip((entry) => entry.name === name)[name]
          if (bytes?.length !== originalSize) throw new PackageSourceError('Die ZIP-Datei ist beschädigt.')
          return bytes
        },
      })
    }
    return false
  })
  return files
}

/** Für <input type="file" webkitdirectory>. */
export function readFileList(files: Iterable<File>): SourceFile[] {
  return Array.from(files, (file) => fromFile(file.webkitRelativePath || file.name, file))
}

/** Eine einzelne JSON-Datei ist kein Paket, sondern ein gesicherter Spielstand. */
export function backupIn(dataTransfer: DataTransfer): File | null {
  const [file, ...others] = dataTransfer.files
  return file && others.length === 0 && /\.json$/i.test(file.name) ? file : null
}

/**
 * Für das drop-Ereignis: eine ZIP-Datei oder ein Ordner.
 * Muss direkt im Ereignis aufgerufen werden, der Browser leert dataTransfer danach.
 */
export async function readDrop(dataTransfer: DataTransfer): Promise<SourceFile[]> {
  const entries = Array.from(dataTransfer.items, (item) => item.webkitGetAsEntry()).filter((e) => e !== null)
  const [first] = entries
  if (!first) {
    // Nicht jede Quelle liefert Einträge, eine einzelne ZIP-Datei geht trotzdem.
    const zip = dataTransfer.files[0]
    if (zip && /\.zip$/i.test(zip.name)) return readZip(zip)
    throw new PackageSourceError('Bitte eine ZIP-Datei oder einen Ordner ablegen.')
  }
  if (entries.length === 1 && first.isFile && /\.zip$/i.test(first.name)) return readZip(await getFile(first))

  const files: SourceFile[] = []
  const visit = async (entry: FileSystemEntry): Promise<void> => {
    if (files.length > limits.files) return
    if (entry.isFile) {
      files.push(fromFile(entry.fullPath.replace(/^\//, ''), await getFile(entry)))
    } else {
      const reader = (entry as FileSystemDirectoryEntry).createReader()
      // readEntries liefert höchstens 100 Einträge je Aufruf.
      for (;;) {
        const batch = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject))
        if (batch.length === 0) break
        for (const child of batch) await visit(child)
      }
    }
  }
  for (const entry of entries) await visit(entry)
  return files
}

function getFile(entry: FileSystemEntry): Promise<File> {
  return new Promise((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject))
}

function fromFile(path: string, file: File): SourceFile {
  return { path, size: file.size, read: async () => new Uint8Array(await file.arrayBuffer()) }
}
