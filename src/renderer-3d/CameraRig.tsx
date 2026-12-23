import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { MOUSE, TOUCH, Vector3, type PerspectiveCamera } from 'three'
import { useSession } from '../app/hooks.ts'
import { useTableSettings } from '../app/table-settings.ts'
import { blendViews, cameraView, type CameraView } from './camera-views.ts'
import { unitsPerMm, type Extent } from './measures.ts'

const seconds = 0.9
type Controls = { target: Vector3; update(): void }

/** Freie Kamera plus sanfte Fahrten zu festen Ansichten. Eigenes Drehen bricht eine Fahrt ab. */
export function CameraRig({ extent }: { extent: Extent }) {
  const { manifest, state } = useSession()
  const view = useTableSettings((settings) => settings.view)
  const { size, invalidate } = useThree()
  const camera = useThree((three) => three.camera) as PerspectiveCamera
  const controls = useThree((three) => three.controls) as unknown as Controls | null
  const table = useRef(state.table)
  table.current = state.table

  const trip = useRef<{ from: CameraView; to: CameraView; time: number } | null>(null)
  const shown = useRef<number | null>(null)
  /** Wer selbst gedreht hat, soll beim Ändern der Fenstergröße nicht zurückspringen. */
  const isFree = useRef(false)

  useEffect(() => {
    if (!controls) return
    const isRequested = shown.current !== view.count
    if (!isRequested && isFree.current) return
    const to = cameraView(view.name, manifest, table.current, extent, size.width / size.height, camera.fov)
    const isFirst = shown.current === null
    shown.current = view.count
    isFree.current = false
    if (isFirst || !isRequested || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      trip.current = null
      apply(camera, controls, to)
    } else {
      trip.current = { from: { position: camera.position.clone(), target: controls.target.clone() }, to, time: 0 }
    }
    invalidate()
  }, [view, size, controls, camera, manifest, extent, invalidate])

  useFrame((_, delta) => {
    if (!trip.current || !controls) return
    const { from, to } = trip.current
    const time = trip.current.time + Math.min(delta, 0.05)
    trip.current.time = time
    apply(camera, controls, blendViews(from, to, Math.min(1, time / seconds)))
    if (time >= seconds) trip.current = null
    invalidate()
  })

  return (
    <OrbitControls
      makeDefault
      // Nachlaufen würde gegen die Kamerafahrt arbeiten.
      enableDamping={false}
      zoomToCursor
      minDistance={0.8}
      maxDistance={Math.max(extent.width, extent.depth) * unitsPerMm * 3}
      maxPolarAngle={1.45}
      mouseButtons={{ LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN }}
      touches={{ ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_PAN }}
      onStart={() => {
        trip.current = null
        isFree.current = true
      }}
    />
  )
}

function apply(camera: PerspectiveCamera, controls: Controls, { position, target }: CameraView) {
  camera.position.copy(position)
  controls.target.copy(target)
  controls.update()
}
