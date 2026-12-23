import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { CanvasTexture, Path, RepeatWrapping, Shape, Vector2 } from 'three'
import { useDrag } from '../app/drag.ts'
import { useTableSettings } from '../app/table-settings.ts'
import { toScene, unitsPerMm, type Extent } from './measures.ts'
import { gridMm } from './stacking.ts'

/** Rahmen um eine Grundfläche: Auswahl oder Landeplatz. */
export function Frame({ width, depth, color }: { width: number; depth: number; color: string }) {
  const frame = useMemo(() => {
    const rectangle = (margin: number) => {
      const [x, y] = [(width / 2 + margin) * unitsPerMm, (depth / 2 + margin) * unitsPerMm]
      return [new Vector2(-x, -y), new Vector2(x, -y), new Vector2(x, y), new Vector2(-x, y)]
    }
    const shape = new Shape(rectangle(Math.min(4, width / 6)))
    shape.holes.push(new Path(rectangle(0)))
    return shape
  }, [width, depth])
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.004} raycast={() => null}>
      <shapeGeometry args={[frame]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

/** Zeigt beim Ziehen, wo das Teil landet, und auf dieser Höhe das Raster. */
export function LandingPreview({ extent }: { extent: Extent }) {
  const landing = useDrag((drag) => drag.landing)
  const isSnapping = useTableSettings((settings) => settings.isSnapping)
  const invalidate = useThree((three) => three.invalidate)
  useEffect(() => invalidate(), [landing, invalidate])
  const grid = useMemo(() => createGrid(extent), [extent])
  useEffect(() => () => grid.dispose(), [grid])
  if (!landing) return null
  const { position, size } = landing
  return (
    <>
      <group position={toScene(position)}>
        <Frame width={size.width} depth={size.depth} color="#fff7d6" />
      </group>
      {isSnapping && (
        <mesh position={toScene({ x: extent.x, y: position.y + 0.2, z: extent.z })} rotation-x={-Math.PI / 2} raycast={() => null}>
          <planeGeometry args={[extent.width * unitsPerMm, extent.depth * unitsPerMm]} />
          <meshBasicMaterial map={grid} transparent opacity={0.22} depthWrite={false} />
        </mesh>
      )}
    </>
  )
}

/** Linien auf ganzen Vielfachen der Rasterweite, unabhängig vom Rand der Fläche. */
function createGrid({ x, z, width, depth }: Extent): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const context = canvas.getContext('2d')!
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, 32, 2)
  context.fillRect(0, 0, 2, 32)
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(width / gridMm, depth / gridMm)
  texture.offset.set((x - width / 2) / gridMm, -(z + depth / 2) / gridMm)
  texture.anisotropy = 16
  return texture
}
