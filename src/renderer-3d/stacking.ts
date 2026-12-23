import { find, type GameManifest, type SizeMm, type TableObject, type TableState, type Vec3 } from '../engine/index.ts'
import { covers, objectSize, restingHeight, type Extent } from './measures.ts'

export const gridMm = 10

const contactMm = 0.5
const isOn = (manifest: GameManifest, upper: TableObject, lower: TableObject) =>
  covers(manifest, lower, upper.position) &&
  Math.abs(upper.position.y - lower.position.y - objectSize(manifest, lower).height) < contactMm

/** Alles, was auf einem Objekt liegt, auch mittelbar. */
export function stackAbove(manifest: GameManifest, table: TableState, objectId: string): string[] {
  const stack = [objectId]
  for (const lowerId of stack) {
    for (const [id, object] of Object.entries(table.objects)) {
      if (!object.locked && !stack.includes(id) && isOn(manifest, object, table.objects[lowerId]!)) stack.push(id)
    }
  }
  return stack.slice(1)
}

/** Unterstes bewegliches Objekt des Stapels, zu dem ein Objekt gehört. */
export function stackBase(manifest: GameManifest, table: TableState, objectId: string): string {
  const visited = new Set<string>()
  let current = objectId
  while (!visited.has(current)) {
    visited.add(current)
    const object = table.objects[current]!
    const below = Object.entries(table.objects).find(([id, other]) => id !== current && !other.locked && isOn(manifest, object, other))
    if (below) current = below[0]
  }
  return current
}

/** Figuren, Kegel und Modelle haben oben keine ebene Fläche. */
export function isStackable(manifest: GameManifest, object: TableObject): boolean {
  if (object.kind === 'concealed') return true
  const component = find(manifest.components, object.componentId, 'Material')
  if (component.kind === 'card') return true
  return component.kind === 'piece' && component.shape.type === 'primitive' && ['box', 'cylinder', 'hexagon'].includes(component.shape.primitive)
}

export interface Landing {
  size: SizeMm
  /** Karten rasten auch in Zonen für Stapel ein. */
  isCard: boolean
  isStackable: boolean
  /** Bewegte Objekte, die selbst nicht als Unterlage zählen. */
  movingIds: readonly string[]
  /** Am Raster, an gleich großen Teilen und an Stapelzonen ausrichten. */
  isSnapping: boolean
}

/** Wo ein Objekt landet, das an dieser Stelle losgelassen wird. */
export function landingSpot(
  manifest: GameManifest,
  table: TableState,
  extent: Extent,
  point: { x: number; z: number },
  { size, isCard, isStackable: canStack, movingIds, isSnapping }: Landing,
): Vec3 {
  let x = clamp(point.x, extent.x, extent.width / 2)
  let z = clamp(point.z, extent.z, extent.depth / 2)
  if (isSnapping) {
    const others = canStack
      ? Object.entries(table.objects).flatMap(([id, other]) => {
          const { width, depth } = objectSize(manifest, other)
          const fits = !other.locked && !movingIds.includes(id) && width === size.width && depth === size.depth && isStackable(manifest, other)
          return fits ? [other.position] : []
        })
      : []
    const zones = isCard ? manifest.zones.filter(({ layout }) => layout === 'pile').map(({ position }) => position) : []
    const reach = Math.min(size.width / 2, size.depth / 2, 15)
    const distance = (spot: Vec3) => Math.hypot(spot.x - x, spot.z - z)
    const nearest = [...others, ...zones].filter((spot) => distance(spot) <= reach).sort((a, b) => distance(a) - distance(b))[0]
    x = nearest ? nearest.x : Math.round(x / gridMm) * gridMm
    z = nearest ? nearest.z : Math.round(z / gridMm) * gridMm
  }
  return { x, y: restingHeight(manifest, table, { x, z }, movingIds), z }
}

const clamp = (value: number, center: number, reach: number) => Math.min(center + reach, Math.max(center - reach, value))
