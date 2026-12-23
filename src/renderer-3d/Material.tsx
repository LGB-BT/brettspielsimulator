import { useLoader } from '@react-three/fiber'
import { Component, Suspense, useMemo, type ReactNode } from 'react'
import { Box3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Face, PieceComponent, SizeMm } from '../engine/index.ts'
import { useSession } from '../app/hooks.ts'
import { unitsPerMm } from './measures.ts'
import { useTextures } from './scene-context.ts'

/** Karte oder Plan: flacher Quader mit bedruckter Oberseite. */
export function Sheet({ face, size, edgeColor }: { face: Face; size: SizeMm; edgeColor: string }) {
  const texture = useTextures().face(face, size.width, size.depth)
  const height = Math.max(size.height, 0.3) * unitsPerMm
  return (
    <mesh position-y={height / 2} castShadow receiveShadow>
      <boxGeometry args={[size.width * unitsPerMm, height, size.depth * unitsPerMm]} />
      {[0, 1, 2, 3, 4, 5].map((side) =>
        side === 2 ? (
          <meshStandardMaterial key={side} attach={`material-${side}`} map={texture} roughness={0.85} />
        ) : (
          <meshStandardMaterial key={side} attach={`material-${side}`} color={edgeColor} roughness={0.85} />
        ),
      )}
    </mesh>
  )
}

/** Figur oder Spielstein. Die Unterseite liegt bei y = 0. */
export function Piece({ component }: { component: PieceComponent }) {
  const { shape, color } = component
  if (shape.type === 'primitive') return <Primitive primitive={shape.primitive} size={shape.size} color={color} />
  const placeholder = <Primitive primitive="box" size={{ width: 16, depth: 16, height: 16 }} color={color} />
  return (
    <Fallback content={placeholder}>
      <Suspense fallback={placeholder}>
        <Model modelId={shape.modelId} scale={shape.scale} />
      </Suspense>
    </Fallback>
  )
}

function Primitive({ primitive, size, color }: { primitive: string; size: SizeMm; color: string }) {
  const scale: [number, number, number] = [size.width * unitsPerMm, size.height * unitsPerMm, size.depth * unitsPerMm]
  const material = <meshStandardMaterial color={color} roughness={0.5} />
  if (primitive === 'pawn') {
    return (
      <group scale={scale}>
        <mesh position-y={0.09} castShadow>
          <cylinderGeometry args={[0.46, 0.5, 0.18, 32]} />
          {material}
        </mesh>
        <mesh position-y={0.43} castShadow>
          <cylinderGeometry args={[0.16, 0.38, 0.5, 32]} />
          {material}
        </mesh>
        <mesh position-y={0.8} scale={[0.29, 0.2, 0.29]} castShadow>
          <sphereGeometry args={[1, 32, 16]} />
          {material}
        </mesh>
      </group>
    )
  }
  return (
    <mesh scale={scale} position-y={scale[1] / 2} castShadow receiveShadow>
      {primitive === 'box' && <boxGeometry />}
      {primitive === 'cylinder' && <cylinderGeometry args={[0.5, 0.5, 1, 48]} />}
      {primitive === 'hexagon' && <cylinderGeometry args={[0.5, 0.5, 1, 6]} />}
      {primitive === 'cone' && <coneGeometry args={[0.5, 1, 48]} />}
      {primitive === 'sphere' && <sphereGeometry args={[0.5, 48, 24]} />}
      {material}
    </mesh>
  )
}

function Model({ modelId, scale }: { modelId: string; scale: number }) {
  const url = useSession().assets.get(modelId)
  if (!url) throw new Error(`Modell ${modelId} fehlt.`)
  const { scene } = useLoader(GLTFLoader, url)
  const [model, bottom] = useMemo(() => {
    const copy = scene.clone()
    copy.traverse((node) => {
      node.castShadow = true
      node.receiveShadow = true
    })
    return [copy, new Box3().setFromObject(copy).min.y] as const
  }, [scene])
  const factor = scale * unitsPerMm
  return (
    <group scale={factor} position-y={-bottom * factor}>
      <primitive object={model} />
    </group>
  )
}

/** Ein defektes Modell soll nicht den ganzen Tisch verschwinden lassen. */
class Fallback extends Component<{ content: ReactNode; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override render() {
    return this.state.failed ? this.props.content : this.props.children
  }
}
