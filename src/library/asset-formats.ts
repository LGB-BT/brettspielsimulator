import { formatBytes, limits } from './limits.ts'

interface Format {
  mime: string
  maxBytes: number
  /** Meldung bei einem Problem, sonst null. */
  check(bytes: Uint8Array): string | null
}

const raster = (mime: string, size: (bytes: Uint8Array) => [number, number] | null): Format => ({
  mime,
  maxBytes: limits.imageBytes,
  check(bytes) {
    const dimensions = size(bytes)
    if (!dimensions) return 'Der Inhalt passt nicht zur Dateiendung.'
    const [width, height] = dimensions
    if (width < 1 || height < 1) return 'Das Bild ist leer.'
    if (Math.max(width, height) > limits.imagePixels) {
      return `Das Bild ist ${width} × ${height} Pixel groß, erlaubt sind ${limits.imagePixels} je Seite.`
    }
    return null
  },
})
const jpeg = raster('image/jpeg', jpegSize)

const formats: Record<string, Format> = {
  png: raster('image/png', pngSize),
  jpg: jpeg,
  jpeg,
  webp: raster('image/webp', webpSize),
  avif: raster('image/avif', avifSize),
  svg: { mime: 'image/svg+xml', maxBytes: limits.svgBytes, check: checkSvg },
  glb: { mime: 'model/gltf-binary', maxBytes: limits.modelBytes, check: checkGlb },
}

export const extensionOf = (path: string) => path.slice(path.lastIndexOf('.') + 1).toLowerCase()

export function formatOf(path: string): Format | undefined {
  const extension = extensionOf(path)
  return Object.hasOwn(formats, extension) ? formats[extension] : undefined
}

/** Prüft Größe, Signatur und Inhalt einer Datei. Liefert eine Meldung oder null. */
export function checkAsset(path: string, bytes: Uint8Array): string | null {
  const format = formatOf(path)
  if (!format) return 'Dieses Dateiformat ist nicht erlaubt.'
  if (bytes.length > format.maxBytes) {
    return `Die Datei ist ${formatBytes(bytes.length)} groß, erlaubt sind ${formatBytes(format.maxBytes)}.`
  }
  return format.check(bytes)
}

// --- Bilder: Signatur und Maße aus dem Dateikopf ---

const view = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, start + length))

function pngSize(bytes: Uint8Array): [number, number] | null {
  if (bytes.length < 24 || ascii(bytes, 0, 8) !== '\x89PNG\r\n\x1a\n' || ascii(bytes, 12, 4) !== 'IHDR') return null
  return [view(bytes).getUint32(16), view(bytes).getUint32(20)]
}

function jpegSize(bytes: Uint8Array): [number, number] | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null
  const data = view(bytes)
  let offset = 2
  while (offset + 9 <= bytes.length) {
    if (bytes[offset] !== 0xff) return null
    const marker = bytes[offset + 1]!
    if (marker === 0xff) {
      offset += 1 // Füllbyte
      continue
    }
    // Start-of-Frame trägt die Maße; C4, C8 und CC sind andere Segmente.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return [data.getUint16(offset + 7), data.getUint16(offset + 5)]
    }
    offset += 2 + data.getUint16(offset + 2)
  }
  return null
}

function webpSize(bytes: Uint8Array): [number, number] | null {
  if (bytes.length < 30 || ascii(bytes, 0, 4) !== 'RIFF' || ascii(bytes, 8, 4) !== 'WEBP') return null
  const data = view(bytes)
  switch (ascii(bytes, 12, 4)) {
    case 'VP8 ':
      return [data.getUint16(26, true) & 0x3fff, data.getUint16(28, true) & 0x3fff]
    case 'VP8L': {
      const bits = data.getUint32(21, true)
      return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1]
    }
    case 'VP8X':
      return [(data.getUint32(24, true) & 0xffffff) + 1, (data.getUint32(26, true) >>> 8) + 1]
    default:
      return null
  }
}

function avifSize(bytes: Uint8Array): [number, number] | null {
  if (bytes.length < 32 || ascii(bytes, 4, 4) !== 'ftyp' || !/avi[fs]/.test(ascii(bytes, 8, 24))) return null
  // Die Maße stehen in "ispe"-Boxen am Anfang; bei mehreren (Kacheln, Vorschau) zählt die größte.
  const header = ascii(bytes, 0, Math.min(bytes.length, 16384))
  let size: [number, number] | null = null
  for (let at = header.indexOf('ispe'); at >= 0; at = header.indexOf('ispe', at + 4)) {
    if (at + 16 > bytes.length) break
    const width = view(bytes).getUint32(at + 8)
    const height = view(bytes).getUint32(at + 12)
    if (!size || width * height > size[0] * size[1]) size = [width, height]
  }
  return size
}

// --- SVG ---

/**
 * Lehnt aktive Inhalte und externe Verweise ab. Das ist nur die zweite Schutzschicht: Entscheidend ist,
 * dass SVG-Dateien ausschließlich über <img> oder Canvas angezeigt werden, wo Skripte nicht laufen.
 */
function checkSvg(bytes: Uint8Array): string | null {
  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return 'Die SVG-Datei ist nicht als UTF-8 gespeichert.'
  }
  const content = text.replace(/<!--[\s\S]*?-->/g, '')
  if (!/^\s*(<\?xml[^>]*\?>\s*)?<svg[\s>]/i.test(content)) return 'Der Inhalt passt nicht zur Dateiendung.'
  if (/<!(doctype|entity)/i.test(content)) return 'SVG-Dateien dürfen keine DOCTYPE- oder ENTITY-Angaben enthalten.'
  if (/<(?:[\w-]+:)?(script|foreignObject|iframe|object|embed|handler)[\s/>]/i.test(content) || /[\s"'/]on\w+\s*=/i.test(content)) {
    return 'SVG-Dateien dürfen keine Skripte oder eingebetteten Seiten enthalten.'
  }
  const links = [
    ...content.matchAll(/(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi),
    ...content.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi),
  ].map((match) => (match[1] ?? match[2] ?? match[3] ?? '').trim())
  if (links.some((link) => !/^(#|data:image\/(png|jpeg|webp);)/i.test(link)) || /@import/i.test(content)) {
    return 'SVG-Dateien dürfen keine externen Dateien laden.'
  }
  return null
}

// --- GLB ---

// Erweiterungen, die ohne zusätzlichen Decoder auskommen.
const supportedExtensions = /^(KHR_materials_\w+|KHR_texture_transform|KHR_mesh_quantization|KHR_lights_punctual|EXT_texture_webp|EXT_texture_avif)$/

function checkGlb(bytes: Uint8Array): string | null {
  if (bytes.length < 20 || ascii(bytes, 0, 4) !== 'glTF') return 'Der Inhalt passt nicht zur Dateiendung.'
  const data = view(bytes)
  const jsonLength = data.getUint32(12, true)
  if (data.getUint32(4, true) !== 2) return 'Nur glTF 2.0 wird unterstützt.'
  if (data.getUint32(8, true) !== bytes.length || ascii(bytes, 16, 4) !== 'JSON' || 20 + jsonLength > bytes.length) {
    return 'Die GLB-Datei ist beschädigt.'
  }
  let gltf: unknown
  try {
    gltf = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength)))
  } catch {
    return 'Die GLB-Datei ist beschädigt.'
  }

  const list = (value: unknown, key: string): Record<string, unknown>[] => {
    const items = isRecord(value) ? value[key] : undefined
    return Array.isArray(items) ? items.filter(isRecord) : []
  }
  const external = [...list(gltf, 'buffers'), ...list(gltf, 'images')].some(
    ({ uri }) => uri !== undefined && !(typeof uri === 'string' && uri.startsWith('data:')),
  )
  if (external) return 'Die GLB-Datei verweist auf externe Dateien. Bitte alles einbetten.'

  const required = isRecord(gltf) && Array.isArray(gltf.extensionsRequired) ? gltf.extensionsRequired : []
  const unsupported = required.find((name) => !supportedExtensions.test(String(name)))
  if (unsupported !== undefined) return `Die glTF-Erweiterung ${unsupported} wird nicht unterstützt.`

  const accessors = list(gltf, 'accessors')
  let vertices = 0
  for (const primitive of list(gltf, 'meshes').flatMap((mesh) => list(mesh, 'primitives'))) {
    const position = isRecord(primitive.attributes) ? primitive.attributes.POSITION : undefined
    const count = typeof position === 'number' ? accessors[position]?.count : undefined
    if (typeof count === 'number') vertices += count
  }
  if (vertices > limits.modelVertices) {
    return `Das Modell hat ${vertices} Eckpunkte, erlaubt sind ${limits.modelVertices}.`
  }
  return null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
