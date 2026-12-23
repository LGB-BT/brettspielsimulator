import type { PatchOperation } from './types/index.ts'

type Key = string | number
const forbiddenKeys = new Set(['__proto__', 'constructor', 'prototype'])

/**
 * Wendet einen Patch (Teilmenge von RFC 6902) an, ohne das Original zu verändern.
 * Unveränderte Teile werden geteilt, nicht kopiert.
 */
export function applyPatch<T>(document: T, patch: readonly PatchOperation[]): T {
  return patch.reduce<T>((node, operation) => applyAt(node, parsePointer(operation.path), 0, operation) as T, document)
}

function applyAt(node: unknown, keys: string[], depth: number, operation: PatchOperation): unknown {
  const key = keys[depth]!
  const isLast = depth === keys.length - 1

  if (Array.isArray(node)) {
    const index = /^(0|[1-9][0-9]*)$/.test(key) ? Number(key) : -1
    const isInsert = isLast && operation.op === 'add'
    if (index < 0 || index >= node.length + (isInsert ? 1 : 0)) throw missing(operation)
    const copy = [...node]
    if (!isLast) copy[index] = applyAt(copy[index], keys, depth + 1, operation)
    else if (operation.op === 'add') copy.splice(index, 0, operation.value)
    else if (operation.op === 'remove') copy.splice(index, 1)
    else copy[index] = operation.value
    return copy
  }

  if (typeof node !== 'object' || node === null) throw missing(operation)
  const copy: Record<string, unknown> = { ...node }
  if (!(isLast && operation.op === 'add') && !Object.hasOwn(copy, key)) throw missing(operation)
  if (!isLast) copy[key] = applyAt(copy[key], keys, depth + 1, operation)
  else if (operation.op === 'remove') delete copy[key]
  else copy[key] = operation.value
  return copy
}

function missing(operation: PatchOperation) {
  return new Error(`Patch passt nicht zum Stand: ${operation.op} ${operation.path}`)
}

function parsePointer(path: string): string[] {
  if (!path.startsWith('/')) throw new Error(`Ungültiger Pfad: ${path}`)
  const keys = path.slice(1).split('/').map((key) => key.replaceAll('~1', '/').replaceAll('~0', '~'))
  if (keys.some((key) => forbiddenKeys.has(key))) throw new Error(`Unzulässiger Pfad: ${path}`)
  return keys
}

function toPointer(keys: readonly Key[]): string {
  return keys.map((key) => `/${String(key).replaceAll('~', '~0').replaceAll('/', '~1')}`).join('')
}

/** Führt Änderungen aus und zeichnet sie samt Umkehrung auf. */
export class PatchRecorder<T extends object> {
  current: T
  readonly patch: PatchOperation[] = []
  readonly inversePatch: PatchOperation[] = []

  constructor(document: T) {
    this.current = document
  }

  get(keys: readonly Key[]): unknown {
    return keys.reduce<unknown>(
      (node, key) =>
        typeof node === 'object' && node !== null && Object.hasOwn(node, key)
          ? (node as Record<Key, unknown>)[key]
          : undefined,
      this.current,
    )
  }

  /** Setzt ein Feld in einem Objekt. */
  set(keys: readonly Key[], value: unknown): void {
    const path = toPointer(keys)
    const old = this.get(keys)
    if (old === undefined) this.record({ op: 'add', path, value }, { op: 'remove', path })
    else if (old !== value) this.record({ op: 'replace', path, value }, { op: 'replace', path, value: old })
  }

  /** Fügt in eine Liste ein; der letzte Schlüssel ist die Position. */
  insert(keys: readonly Key[], value: unknown): void {
    const path = toPointer(keys)
    this.record({ op: 'add', path, value }, { op: 'remove', path })
  }

  remove(keys: readonly Key[]): void {
    const path = toPointer(keys)
    this.record({ op: 'remove', path }, { op: 'add', path, value: this.get(keys) })
  }

  private record(operation: PatchOperation, inverse: PatchOperation) {
    this.current = applyPatch(this.current, [operation])
    this.patch.push(operation)
    this.inversePatch.unshift(inverse)
  }
}
