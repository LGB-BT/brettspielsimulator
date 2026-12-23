import { useTextures } from './scene-context.ts'

interface LabelProps {
  text: string
  color: string
  /** Höhe in Szeneneinheiten. */
  height: number
  aspect: number
}

/** Beschriftung als Fläche in der xy-Ebene. */
export function Label({ text, color, height, aspect }: LabelProps) {
  const texture = useTextures().label(text, color, aspect)
  return (
    <mesh raycast={() => null}>
      <planeGeometry args={[height * aspect, height]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  )
}
