const MB = 1024 * 1024

/** Obergrenzen für importierte Pakete, damit fremde Dateien den Browser nicht überlasten. */
export const limits = {
  zipBytes: 50 * MB,
  totalBytes: 100 * MB,
  files: 500,
  manifestBytes: 1 * MB,
  /** Sicherungsdatei einer Partie. */
  backupBytes: 20 * MB,
  svgBytes: 2 * MB,
  imageBytes: 10 * MB,
  modelBytes: 25 * MB,
  /** Kantenlänge eines Bildes in Pixeln. */
  imagePixels: 8192,
  /** Eckpunkte eines Modells, Summe aller Teile. */
  modelVertices: 500_000,
} as const

export function formatBytes(bytes: number): string {
  return bytes < MB ? `${Math.ceil(bytes / 1024)} KB` : `${Math.round((bytes / MB) * 10) / 10} MB`
}
