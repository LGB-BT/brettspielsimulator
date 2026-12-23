import { find, type GameManifest, type SizeMm, type TableObject, type TableState, type Vec3 } from '../engine/index.ts'

/** Eine Einheit der 3D-Szene sind 100 mm. Umgerechnet wird nur in diesem Ordner. */
export const unitsPerMm = 0.01
export const dieSizeMm = 16
/** Holzrand rund um die Spielfläche. */
export const borderMm = 45

export const toScene = ({ x, y, z }: Vec3): [number, number, number] => [x * unitsPerMm, y * unitsPerMm, z * unitsPerMm]

export function objectSize(manifest: GameManifest, object: TableObject): SizeMm {
  if (object.deckId !== undefined) return find(manifest.decks, object.deckId, 'Deck').cardSize
  if (object.kind === 'open') {
    const component = find(manifest.components, object.componentId, 'Material')
    if (component.kind === 'board') return component.size
    if (component.kind === 'piece' && component.shape.type === 'primitive') return component.shape.size
    if (component.kind === 'card') return { width: 63, depth: 88, height: 0.3 }
  }
  return { width: dieSizeMm, depth: dieSizeMm, height: dieSizeMm }
}

/** Liegt ein Punkt auf der Grundfläche eines Objekts? Berücksichtigt dessen Drehung. */
export function covers(manifest: GameManifest, object: TableObject, point: { x: number; z: number }): boolean {
  const size = objectSize(manifest, object)
  // In das gedrehte Koordinatensystem des Objekts umrechnen.
  const { y, w } = object.rotation
  const angle = 2 * Math.atan2(y, w)
  const [dx, dz] = [point.x - object.position.x, point.z - object.position.z]
  const localX = dx * Math.cos(angle) - dz * Math.sin(angle)
  const localZ = dx * Math.sin(angle) + dz * Math.cos(angle)
  return Math.abs(localX) <= size.width / 2 && Math.abs(localZ) <= size.depth / 2
}

/** Höhe, auf der ein Objekt an dieser Stelle aufliegt: Tisch, Plan oder das oberste Teil darunter. */
export function restingHeight(
  manifest: GameManifest,
  table: TableState,
  point: { x: number; z: number },
  exceptIds: readonly string[] = [],
): number {
  let height = 0
  for (const [id, object] of Object.entries(table.objects)) {
    if (exceptIds.includes(id) || !covers(manifest, object, point)) continue
    height = Math.max(height, object.position.y + objectSize(manifest, object).height)
  }
  for (const pile of Object.values(table.piles)) {
    const { position } = find(manifest.zones, pile.zoneId, 'Zone')
    const { width, depth, height: thickness } = find(manifest.decks, pile.deckId, 'Deck').cardSize
    if (Math.abs(point.x - position.x) <= width / 2 && Math.abs(point.z - position.z) <= depth / 2) {
      height = Math.max(height, position.y + pile.count * thickness)
    }
  }
  return height
}

export interface Extent {
  x: number
  z: number
  width: number
  depth: number
}

/** Tischfläche, die alle Zonen und das Material des Szenarios umfasst. */
export function tableExtent(manifest: GameManifest, scenarioId: string): Extent {
  const { placements } = find(manifest.scenarios, scenarioId, 'Szenario')
  const areas = [
    ...manifest.zones.map(({ position, size }) => ({ position, width: size.width, depth: size.depth })),
    ...placements.map(({ position }) => ({ position, width: 40, depth: 40 })),
  ]
  const margin = 40
  const left = Math.min(-150, ...areas.map((a) => a.position.x - a.width / 2)) - margin
  const right = Math.max(150, ...areas.map((a) => a.position.x + a.width / 2)) + margin
  const back = Math.min(-100, ...areas.map((a) => a.position.z - a.depth / 2)) - margin
  const front = Math.max(100, ...areas.map((a) => a.position.z + a.depth / 2)) + margin
  return { x: (left + right) / 2, z: (back + front) / 2, width: right - left, depth: front - back }
}
