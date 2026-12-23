import type { TableState } from './types/index.ts'

/**
 * Prüfsumme des öffentlichen Stands ohne Log. Erkennt auseinandergelaufene Stände,
 * ist aber keine kryptografische Signatur.
 */
export function tableChecksum(table: TableState): string {
  const { actionLog: _log, $schema: _schema, ...content } = table
  return hash53(canonicalJson(content))
}

/** JSON mit sortierten Schlüsseln, damit gleiche Inhalte gleich aussehen. */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(value, (_key, node: unknown) =>
    typeof node === 'object' && node !== null && !Array.isArray(node)
      ? Object.fromEntries(Object.entries(node).sort(([a], [b]) => (a < b ? -1 : 1)))
      : node,
  )
}

// cyrb53, gemeinfrei
function hash53(text: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    h1 = Math.imul(h1 ^ code, 2654435761)
    h2 = Math.imul(h2 ^ code, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0')
}
