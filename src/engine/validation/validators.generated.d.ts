import type { GameCommand, GameManifest, PrivateState, TableState } from '../types/index.ts'

export interface SchemaError {
  instancePath: string
  keyword: string
  params: Record<string, unknown>
}
interface Validator<T> {
  (data: unknown): data is T
  errors?: SchemaError[] | null
}
export const manifest: Validator<GameManifest>
export const tableState: Validator<TableState>
export const privateState: Validator<PrivateState>
export const command: Validator<GameCommand>
