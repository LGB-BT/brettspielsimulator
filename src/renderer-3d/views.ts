import { find, type GameManifest, type TableState } from '../engine/index.ts'

/** Ansicht: ganzer Tisch, von oben, Spielplan oder Blick von einem Platz. */
export type ViewName = 'table' | 'top' | 'board' | `seat:${string}`

/** Besetzte Plätze in Sitzreihenfolge. */
export const seatedIds = (manifest: GameManifest, table: TableState) =>
  manifest.seats.map(({ id }) => id).filter((id) => Object.hasOwn(table.hiddenZones, id))

export const hasBoard = (manifest: GameManifest, table: TableState) => boards(manifest, table).length > 0

export const boards = (manifest: GameManifest, table: TableState) =>
  Object.values(table.objects).filter((object) => object.kind === 'open' && find(manifest.components, object.componentId, 'Material').kind === 'board')
