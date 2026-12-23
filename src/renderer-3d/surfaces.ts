/**
 * Oberflächen werden berechnet statt geladen: keine fremden Bilder, keine Lizenzfragen.
 * Alle Muster sind kachelbar.
 */
export interface Surface {
  /** Farbe als RGBA in sRGB. */
  color: Uint8Array
  /** Oberflächenrichtung (Tangentenraum). */
  normal: Uint8Array
  /** Rauheit im Grünkanal, wie von MeshStandardMaterial erwartet. */
  roughness: Uint8Array
  size: number
}

/** Ein Bildpunkt. Wird wiederverwendet, damit bei einer Million Punkten kein Speichermüll entsteht. */
const pixel = { r: 0, g: 0, b: 0, height: 0, roughness: 0 }

/** Geölte Dielen, Maserung entlang der x-Achse. */
export function createWood(size: number): Surface {
  const planks = 4
  return render(size, 1.1, (u, v) => {
    const row = Math.floor(v * planks)
    const across = v * planks - row
    const shift = hash(row, 17, 3)
    const along = (u + shift) % 1
    // Jahresringe: leicht verzogene Streifen, in jeder Diele anders.
    const warp = noise(along * 3, across * 2 + row * 7, 3, 1000, 1)
    const rings = 0.5 + 0.5 * Math.sin((across * 5 + warp * 3.2 + shift * 9) * 2 * Math.PI)
    const fibre = noise(along * 14, v * size * 0.35, 14, 100_000, 2)
    const pore = noise(along * 40, v * size * 0.5, 40, 100_000, 3)
    const pores = pore * pore * pore * pore * pore * pore
    const seam = Math.min(1, Math.min(across, 1 - across) * 70)
    const light = 1 - (0.22 * rings + 0.38 * fibre + 0.16 * noise(along * 2, row * 5.3, 2, 1000, 4) + 0.24 * hash(row, 5, 9))
    const shade = (0.55 + 0.45 * seam) * (1 - 0.35 * pores)
    pixel.r = (97 + 71 * light) * shade
    pixel.g = (58 + 55 * light) * shade
    pixel.b = (33 + 37 * light) * shade
    pixel.height = seam * 1.4 + fibre * 0.25 - pores * 0.5
    pixel.roughness = Math.min(1, 0.42 + 0.2 * fibre + 0.25 * pores + 0.2 * (1 - seam))
  })
}

/** Filz: kurze, wirre Fasern in Grau. Die Farbe kommt vom Material. */
export function createFelt(size: number): Surface {
  return render(size, 1.6, (u, v) => {
    const fine = noise(u * size * 0.5, v * size * 0.5, size / 2, size / 2, 5)
    const a = noise(u * 32, v * size * 0.25, 32, size / 4, 6)
    const b = noise(u * size * 0.25, v * 32, size / 4, 32, 7)
    pixel.height = 0.4 * fine + 0.3 * a + 0.3 * b
    pixel.r = pixel.g = pixel.b = 196 + 42 * pixel.height + 14 * noise(u * 5, v * 5, 5, 5, 8)
    pixel.roughness = 0.96
  })
}

/** paint füllt pixel für eine Stelle zwischen 0 und 1. */
function render(size: number, relief: number, paint: (u: number, v: number) => void): Surface {
  const bytes = size * size * 4
  const [color, normal, roughness] = [new Uint8Array(bytes), new Uint8Array(bytes), new Uint8Array(bytes)]
  const heights = new Float32Array(size * size)
  for (let i = 0; i < size * size; i++) {
    paint((i % size) / size, Math.floor(i / size) / size)
    const at = i * 4
    color[at] = pixel.r
    color[at + 1] = pixel.g
    color[at + 2] = pixel.b
    roughness[at + 1] = pixel.roughness * 255
    color[at + 3] = roughness[at] = roughness[at + 3] = 255
    heights[i] = pixel.height
  }
  for (let i = 0; i < size * size; i++) {
    const x = i % size
    const row = i - x
    const above = (row - size + size * size) % (size * size)
    const below = (row + size) % (size * size)
    const nx = (heights[row + ((x - 1 + size) % size)]! - heights[row + ((x + 1) % size)]!) * relief
    const ny = (heights[above + x]! - heights[below + x]!) * relief
    const scale = 127.5 / Math.sqrt(nx * nx + ny * ny + 1)
    const at = i * 4
    normal[at] = 127.5 + nx * scale
    normal[at + 1] = 127.5 + ny * scale
    normal[at + 2] = 127.5 + scale
    normal[at + 3] = 255
  }
  return { color, normal, roughness, size }
}

/** Weiches Rauschen zwischen 0 und 1, das sich nach periodX und periodY wiederholt. */
function noise(x: number, y: number, periodX: number, periodY: number, seed: number): number {
  const x0 = x | 0 // Ganzzahlen rechnen hier deutlich schneller; x und y sind nie negativ.
  const y0 = y | 0
  const tx = x - x0
  const ty = y - y0
  const fx = tx * tx * (3 - 2 * tx)
  const left = x0 % periodX
  const right = (x0 + 1) % periodX
  const up = y0 % periodY
  const down = (y0 + 1) % periodY
  const a = hash(left, up, seed)
  const c = hash(left, down, seed)
  const top = a + (hash(right, up, seed) - a) * fx
  const bottom = c + (hash(right, down, seed) - c) * fx
  return top + (bottom - top) * (ty * ty * (3 - 2 * ty))
}

function hash(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
