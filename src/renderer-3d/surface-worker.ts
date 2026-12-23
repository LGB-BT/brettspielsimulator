import { createFelt, createWood, type Surface } from './surfaces.ts'

export interface Surfaces {
  wood: Surface
  felt: Surface
}

// Eigener Thread, weil die Berechnung auf langsamen Geräten Sekunden dauern kann.
const surfaces: Surfaces = { wood: createWood(1024), felt: createFelt(256) }
const buffers = Object.values(surfaces).flatMap(({ color, normal, roughness }: Surface) => [color.buffer, normal.buffer, roughness.buffer])
;(self as unknown as Worker).postMessage(surfaces, buffers as Transferable[])
