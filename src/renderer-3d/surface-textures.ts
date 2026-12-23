import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, SRGBColorSpace } from 'three'
import type { Surfaces } from './surface-worker.ts'
import type { Surface } from './surfaces.ts'

let pending: Promise<Surfaces> | null = null

/** Berechnet Holz und Filz einmal je Seitenaufruf im Hintergrund. */
export function loadSurfaces(): Promise<Surfaces> {
  return (pending ??= new Promise<Surfaces>((resolve, reject) => {
    const worker = new Worker(new URL('./surface-worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }: MessageEvent<Surfaces>) => {
      resolve(data)
      worker.terminate()
    }
    worker.onerror = () => reject(new Error('Oberflächen konnten nicht berechnet werden.'))
  }))
}

/** Texturen für ein MeshStandardMaterial. unitsPerTile ist die Kantenlänge einer Kachel in der Szene. */
export function toTextures({ color, normal, roughness, size }: Surface, unitsPerTile: number) {
  const create = (data: Uint8Array) => {
    const texture = new DataTexture(data, size, size, RGBAFormat)
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.setScalar(1 / unitsPerTile)
    texture.magFilter = LinearFilter
    texture.minFilter = LinearMipmapLinearFilter
    texture.generateMipmaps = true
    texture.anisotropy = 16
    texture.needsUpdate = true
    return texture
  }
  const map = create(color)
  map.colorSpace = SRGBColorSpace
  return { map, normalMap: create(normal), roughnessMap: create(roughness) }
}
