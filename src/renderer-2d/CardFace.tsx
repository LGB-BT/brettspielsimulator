import { useSession } from '../app/hooks.ts'
import type { Face } from '../engine/index.ts'
import { defaultFaceColor, textColorOn } from './colors.ts'

interface CardFaceProps {
  face: Face
  /** CSS-Breite. Schrift und Ränder wachsen mit. */
  width: string
  size?: { width: number; depth: number }
  /** Klein auf der Hand reichen Titel und Bild. */
  hasDetails?: boolean
}

/** Scharfe Karte als HTML. Texte aus Paketen bleiben Text, Bilder laufen nur über <img>. */
export function CardFace({ face, width, size = { width: 63, depth: 88 }, hasDetails = true }: CardFaceProps) {
  const { manifest, assets } = useSession()
  const color = face.color ?? defaultFaceColor
  const image = face.imageId ? manifest.assets.images.find(({ id }) => id === face.imageId) : undefined
  const isImageOnly = image && !face.title && !face.body && !face.footer
  const isTitleOnly = !image && !face.body
  return (
    // Schriftgrößen in cqw entsprechen den Anteilen in draw-face.ts.
    <div className="@container shrink-0 overflow-hidden rounded-md shadow" style={{ width, aspectRatio: `${size.width} / ${size.depth}` }}>
      <div
        className={`flex size-full flex-col items-center overflow-hidden text-center ${isTitleOnly ? 'justify-center' : ''} ${isImageOnly ? '' : 'gap-[3cqw] p-[7cqw]'}`}
        style={{ backgroundColor: color, color: textColorOn(color) }}
      >
        {face.title && <p className={`leading-tight font-semibold ${isTitleOnly ? 'text-[15cqw]' : hasDetails ? 'text-[10cqw]' : 'text-[12.5cqw]'}`}>{face.title}</p>}
        {image && <img src={assets.get(image.id)} alt={image.alt ?? ''} draggable={false} className="min-h-0 w-full flex-1 object-contain" />}
        {hasDetails && face.body && <p className="text-[7cqw] leading-snug whitespace-pre-line">{face.body}</p>}
        {hasDetails && face.footer && <p className="text-[5.5cqw]">{face.footer}</p>}
      </div>
    </div>
  )
}
