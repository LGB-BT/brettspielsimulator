import type { Face } from '../engine/index.ts'
import { defaultFaceColor, textColorOn } from './colors.ts'

const font = 'system-ui, sans-serif'

/** Zeichnet eine Karten- oder Planseite, z. B. als Textur für den 3D-Tisch. */
export function drawFace(canvas: HTMLCanvasElement, face: Face, image: HTMLImageElement | null): void {
  const context = canvas.getContext('2d')
  if (!context) return
  const { width, height } = canvas
  const background = face.color ?? defaultFaceColor
  const margin = width * 0.07
  context.fillStyle = background
  context.fillRect(0, 0, width, height)
  context.fillStyle = textColorOn(background)
  context.textAlign = 'center'
  context.textBaseline = 'top'

  let top = margin
  let bottom = height - margin
  if (face.title) {
    // Ohne Bild und Text steht der Titel in der Mitte, etwa auf Rückseiten.
    const isAlone = !face.imageId && !face.body
    const size = width * (isAlone ? 0.15 : 0.1)
    context.font = `600 ${size}px ${font}`
    const lines = wrap(context, face.title, width - 2 * margin)
    if (isAlone) top = (height - lines.length * size * 1.2) / 2
    top = drawLines(context, lines, width / 2, top, size * 1.2) + margin * 0.5
  }
  if (face.footer) {
    const size = width * 0.055
    context.font = `${size}px ${font}`
    const lines = wrap(context, face.footer, width - 2 * margin)
    bottom -= lines.length * size * 1.25
    drawLines(context, lines, width / 2, bottom, size * 1.25)
    bottom -= margin * 0.5
  }
  if (face.body) {
    const size = width * 0.07
    context.font = `${size}px ${font}`
    const lines = wrap(context, face.body, width - 2 * margin)
    const start = face.imageId ? Math.max(top, bottom - lines.length * size * 1.3) : top
    drawLines(context, lines, width / 2, start, size * 1.3)
    if (face.imageId) bottom = start - margin * 0.5
  }
  if (image?.naturalWidth) {
    const isAlone = !face.title && !face.body && !face.footer
    const area = isAlone ? { x: 0, y: 0, w: width, h: height } : { x: margin, y: top, w: width - 2 * margin, h: bottom - top }
    if (area.h <= 0) return
    const scale = Math.min(area.w / image.naturalWidth, area.h / image.naturalHeight)
    const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale]
    context.drawImage(image, area.x + (area.w - w) / 2, area.y + (area.h - h) / 2, w, h)
  }
}

/** Schreibt einen kurzen Text so groß wie möglich in ein Canvas. */
export function drawLabel(canvas: HTMLCanvasElement, text: string, color: string): void {
  const context = canvas.getContext('2d')
  if (!context) return
  const { width, height } = canvas
  context.clearRect(0, 0, width, height)
  context.font = `600 ${height * 0.8}px ${font}`
  const scale = Math.min(1, (width * 0.95) / context.measureText(text).width)
  context.font = `600 ${height * 0.8 * scale}px ${font}`
  context.fillStyle = color
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, width / 2, height / 2)
}

function wrap(context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  return text.split('\n').flatMap((paragraph) => {
    const lines: string[] = []
    let line = ''
    for (const word of paragraph.split(' ')) {
      const next = line ? `${line} ${word}` : word
      if (line && context.measureText(next).width > maxWidth) {
        lines.push(line)
        line = word
      } else line = next
    }
    return [...lines, line]
  })
}

function drawLines(context: CanvasRenderingContext2D, lines: string[], x: number, y: number, lineHeight: number): number {
  lines.forEach((line, i) => context.fillText(line, x, y + i * lineHeight))
  return y + lines.length * lineHeight
}
