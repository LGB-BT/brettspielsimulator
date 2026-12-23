import { useThree } from '@react-three/fiber'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { CanvasTexture, EquirectangularReflectionMapping, ExtrudeGeometry, Object3D, Shape, SRGBColorSpace } from 'three'
import { mats, useTableSettings } from '../app/table-settings.ts'
import { borderMm, toScene, unitsPerMm, type Extent } from './measures.ts'
import { loadSurfaces, toTextures } from './surface-textures.ts'

/** Gedämpfter Raum als Hintergrund und Spiegelung: warme Wand, zwei weiche Fenster, dunkler Boden. */
export function Room() {
  const scene = useThree((three) => three.scene)
  const invalidate = useThree((three) => three.invalidate)
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 512
    const context = canvas.getContext('2d')!
    const wall = context.createLinearGradient(0, 0, 0, 512)
    wall.addColorStop(0, '#a39a8e')
    wall.addColorStop(0.45, '#b0a493')
    wall.addColorStop(0.52, '#83756a')
    wall.addColorStop(0.7, '#665a50')
    wall.addColorStop(1, '#4f463e')
    context.fillStyle = wall
    context.fillRect(0, 0, 1024, 512)
    for (const [x, strength] of [[260, 0.9], [780, 0.55]] as const) {
      const glow = context.createRadialGradient(x, 150, 10, x, 150, 150)
      glow.addColorStop(0, `rgba(255, 240, 214, ${strength})`)
      glow.addColorStop(1, 'rgba(255, 240, 214, 0)')
      context.fillStyle = glow
      context.fillRect(0, 0, 1024, 256)
    }
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    result.mapping = EquirectangularReflectionMapping
    return result
  }, [])
  useEffect(() => {
    scene.background = texture
    scene.backgroundBlurriness = 0.35
    scene.environment = texture
    scene.environmentIntensity = 0.7
    invalidate()
    return () => {
      scene.background = null
      scene.environment = null
      texture.dispose()
    }
  }, [scene, texture, invalidate])
  return null
}

/** Drei-Punkt-Licht: warmes Hauptlicht mit Schatten, kühles Fülllicht, Kantenlicht von hinten. */
export function Lights({ extent }: { extent: Extent }) {
  const [x, , z] = toScene({ x: extent.x, y: 0, z: extent.z })
  const reach = (Math.hypot(extent.width, extent.depth) / 2 + borderMm) * unitsPerMm
  const [target] = useState(() => new Object3D())
  return (
    <>
      <primitive object={target} position={[x, 0, z]} />
      <directionalLight
        target={target}
        position={[x - 4, 9, z + 3]}
        color="#fff6ea"
        intensity={2.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        // Knapper Tiefenbereich, sonst verschwinden die Schatten flacher Teile.
        shadow-camera-near={0.5}
        shadow-camera-far={15 + 2 * reach}
        shadow-bias={-0.0001}
        shadow-normalBias={0.004}
        shadow-radius={3.5}
      />
      <ambientLight color="#eef3ff" intensity={0.9} />
      <directionalLight position={[x + 7, 5, z + 4]} color="#dfe9ff" intensity={0.9} />
      <directionalLight position={[x + 1, 4, z - 8]} color="#ffe2c0" intensity={0.7} />
    </>
  )
}

/** Holztisch mit abgerundeter Kante und wahlweise einer Spielmatte aus Filz. */
export function Tabletop({ extent, children }: { extent: Extent; children?: ReactNode }) {
  const mat = useTableSettings((settings) => settings.mat)
  const surfaces = useSurfaces()

  const { width, depth } = { width: extent.width * unitsPerMm, depth: extent.depth * unitsPerMm }
  const border = borderMm * unitsPerMm
  const top = useMemo(() => slab(width + 2 * border, depth + 2 * border, 0.22, 0.3, 0.05), [width, depth, border])
  const sheet = useMemo(() => slab(width, depth, 0.1, 0.012, 0.004), [width, depth])
  useEffect(() => () => top.dispose(), [top])
  useEffect(() => () => sheet.dispose(), [sheet])

  const [x, , z] = toScene({ x: extent.x, y: 0, z: extent.z })
  const { color } = mats[mat]
  return (
    <group position={[x, 0, z]}>
      <mesh geometry={top} position-y={color === null ? 0 : -0.018} rotation-x={-Math.PI / 2} receiveShadow castShadow>
        {/* key: Ein Material nimmt Texturen nur beim Anlegen zuverlässig an. */}
        <meshStandardMaterial key={String(surfaces !== null)} {...(surfaces?.wood ?? { color: '#7d5233' })} roughness={surfaces ? 1 : 0.6} />
      </mesh>
      {color !== null && (
        <mesh geometry={sheet} rotation-x={-Math.PI / 2} receiveShadow>
          <meshStandardMaterial key={String(surfaces !== null)} {...surfaces?.felt} color={color} roughness={1} envMapIntensity={0.6} />
        </mesh>
      )}
      {children}
    </group>
  )
}

/** Maserung und Fasern, sobald sie berechnet sind. Bis dahin (oder ohne Worker) bleibt der Tisch einfarbig. */
function useSurfaces() {
  const invalidate = useThree((three) => three.invalidate)
  const [textures, setTextures] = useState<{ wood: SurfaceTextures; felt: SurfaceTextures } | null>(null)
  useEffect(() => {
    let created: typeof textures = null
    let isGone = false
    loadSurfaces().then(
      ({ wood, felt }) => {
        if (isGone) return
        created = { wood: toTextures(wood, 4), felt: toTextures(felt, 1.2) }
        setTextures(created)
        invalidate()
      },
      () => {},
    )
    return () => {
      isGone = true
      if (created) for (const texture of [...Object.values(created.wood), ...Object.values(created.felt)]) texture.dispose()
    }
  }, [invalidate])
  return textures
}

type SurfaceTextures = ReturnType<typeof toTextures>

/** Abgerundete Platte in der xy-Ebene, Oberseite bei z = 0. Texturkoordinaten in Szeneneinheiten. */
function slab(width: number, depth: number, radius: number, height: number, bevel: number): ExtrudeGeometry {
  const [w, d] = [width / 2 - bevel, depth / 2 - bevel]
  const shape = new Shape()
  shape.moveTo(-w + radius, -d)
  shape.lineTo(w - radius, -d).absarc(w - radius, -d + radius, radius, -Math.PI / 2, 0, false)
  shape.lineTo(w, d - radius).absarc(w - radius, d - radius, radius, 0, Math.PI / 2, false)
  shape.lineTo(-w + radius, d).absarc(-w + radius, d - radius, radius, Math.PI / 2, Math.PI, false)
  shape.lineTo(-w, -d + radius).absarc(-w + radius, -d + radius, radius, Math.PI, 1.5 * Math.PI, false)
  const geometry = new ExtrudeGeometry(shape, { depth: height, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 12 })
  geometry.translate(0, 0, -height - bevel)
  return geometry
}
