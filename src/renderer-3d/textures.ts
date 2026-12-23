import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Face } from '../engine/index.ts'
import { drawFace, drawLabel } from '../renderer-2d/draw-face.ts'

/** Texturen einer Partie. Gleiche Karten teilen sich eine Textur. */
export class TextureCache {
  private readonly textures = new Map<string, CanvasTexture>()
  private readonly assetUrl: (id: string) => string | undefined
  private readonly onUpdate: () => void

  private readonly maxSize: number

  constructor(assetUrl: (id: string) => string | undefined, onUpdate: () => void, maxTextureSize: number) {
    this.assetUrl = assetUrl
    this.onUpdate = onUpdate
    // Handys und Tablets haben weniger Speicher.
    this.maxSize = Math.min(maxTextureSize, matchMedia('(pointer: coarse)').matches ? 2048 : 4096)
  }

  face(face: Face, width: number, depth: number): CanvasTexture {
    return this.get(JSON.stringify([face, width, depth]), () => {
      // Pläne sind groß und brauchen mehr Pixel als Karten.
      const scale = (Math.max(width, depth) > 150 ? this.maxSize : 1024) / Math.max(width, depth)
      const texture = createTexture(width * scale, depth * scale)
      drawFace(texture.image, face, null)
      const url = face.imageId && this.assetUrl(face.imageId)
      if (url) {
        const image = new Image()
        image.onload = () => {
          drawFace(texture.image, face, image)
          texture.needsUpdate = true
          this.onUpdate()
        }
        image.src = url
      }
      return texture
    })
  }

  label(text: string, color: string, aspect: number): CanvasTexture {
    return this.get(JSON.stringify([text, color, aspect]), () => {
      const texture = createTexture(128 * aspect, 128)
      drawLabel(texture.image, text, color)
      return texture
    })
  }

  dispose(): void {
    for (const texture of this.textures.values()) texture.dispose()
    this.textures.clear()
  }

  private get(key: string, build: () => CanvasTexture): CanvasTexture {
    let texture = this.textures.get(key)
    if (!texture) this.textures.set(key, (texture = build()))
    return texture
  }
}

function createTexture(width: number, height: number): CanvasTexture<HTMLCanvasElement> {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 16
  return texture
}
