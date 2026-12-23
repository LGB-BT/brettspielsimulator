import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { MathUtils, Plane, Raycaster, Vector2, Vector3, type Group } from 'three'
import { usePointers } from '../app/game-session.ts'
import { useSession } from '../app/hooks.ts'
import { seatName } from '../app/names.ts'
import { find } from '../engine/index.ts'
import type { Pointer } from '../net/index.ts'
import { Label } from './Label.tsx'
import { borderMm, unitsPerMm, type Extent } from './measures.ts'

const tablePlane = new Plane(new Vector3(0, 1, 0), 0)
/** Über Karten und Figuren, damit nichts den Zeiger verdeckt. */
const pointerHeight = 0.35

/** Live-Runde: zeigt, worauf die anderen deuten und von wo sie schauen, und sendet beides selbst. */
export function LivePointers({ extent }: { extent: Extent }) {
  const { room, seatId } = useSession()
  const others = room?.presentSeatIds.filter((id) => id !== seatId) ?? []
  return (
    <>
      <OwnPointer />
      {others.map((id) => (
        <OtherPointer key={id} seatId={id} extent={extent} />
      ))}
    </>
  )
}

function OwnPointer() {
  const { transport } = useSession()
  const { gl, camera } = useThree()
  const controls = useThree((three) => three.controls) as unknown as (EventTarget & { target: Vector3 }) | null
  useEffect(() => {
    if (!controls) return
    const canvas = gl.domElement
    const raycaster = new Raycaster()
    let spot: Pointer['spot'] = null
    const send = () => transport.movePointer({ spot, angle: Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z) })
    const onMove = ({ clientX, clientY, pointerType }: PointerEvent) => {
      if (pointerType === 'touch') return // Der Finger dreht die Kamera und deutet auf nichts.
      const { left, top, width, height } = canvas.getBoundingClientRect()
      raycaster.setFromCamera(new Vector2(((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2), camera)
      const hit = raycaster.ray.intersectPlane(tablePlane, new Vector3())
      spot = hit && { x: Math.round(hit.x / unitsPerMm), z: Math.round(hit.z / unitsPerMm) }
      send()
    }
    const onLeave = () => {
      spot = null
      send()
    }
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    controls.addEventListener('change', send)
    return () => {
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      controls.removeEventListener('change', send)
    }
  }, [transport, gl, camera, controls])
  return null
}

function OtherPointer({ seatId, extent }: { seatId: string; extent: Extent }) {
  const { manifest, state } = useSession()
  const pointer = usePointers(({ pointers }) => pointers[seatId])
  const invalidate = useThree((three) => three.invalidate)
  const cursor = useRef<Group>(null)
  const label = useRef<Group>(null)
  const gaze = useRef<Group>(null)
  const { color } = find(manifest.seats, seatId, 'Sitzplatz')
  const spot = pointer?.spot ?? null
  useEffect(invalidate, [pointer, invalidate])

  useFrame(({ camera }, elapsed) => {
    label.current?.quaternion.copy(camera.quaternion)
    if (!pointer) return
    const step = Math.min(elapsed, 0.05)
    let isMoving = false
    if (cursor.current && spot) {
      // Ein Zeiger, der gerade erst erscheint, soll nicht von der alten Stelle herüberfliegen.
      const { position, visible } = cursor.current
      const [x, z] = [clampTo(spot.x, extent.x, extent.width) * unitsPerMm, clampTo(spot.z, extent.z, extent.depth) * unitsPerMm]
      if (visible) position.set(MathUtils.damp(position.x, x, 12, step), pointerHeight, MathUtils.damp(position.z, z, 12, step))
      else position.set(x, pointerHeight, z)
      isMoving = Math.hypot(position.x - x, position.z - z) > 0.002
    }
    if (cursor.current) cursor.current.visible = spot !== null
    if (gaze.current) {
      // Auf dem kürzeren Weg um den Tisch herum.
      const turn = MathUtils.euclideanModulo(pointer.angle - gaze.current.rotation.y + Math.PI, 2 * Math.PI) - Math.PI
      gaze.current.rotation.y += gaze.current.visible ? turn * (1 - Math.exp(-10 * step)) : turn
      gaze.current.visible = true
      gaze.current.position.set(...onRim(extent, gaze.current.rotation.y))
      isMoving ||= Math.abs(turn) > 0.005
    }
    if (isMoving) invalidate()
  })

  return (
    <>
      <group ref={cursor} visible={false}>
        <mesh position-y={-0.12} rotation-x={Math.PI} raycast={() => null}>
          <coneGeometry args={[0.07, 0.24, 20]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
        <group ref={label} position-y={0.14}>
          <Label text={seatName(manifest, state.table, seatId)} color="#ffffff" height={0.16} aspect={6} />
        </group>
      </group>
      {/* Pfeil auf dem Holzrand: Von dort schaut diese Person auf den Tisch. */}
      <group ref={gaze} visible={false}>
        <mesh rotation-x={-Math.PI / 2} raycast={() => null}>
          <coneGeometry args={[0.12, 0.34, 3]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      </group>
    </>
  )
}

/** Mitte des Holzrands in einer Richtung, vom Tischmittelpunkt aus gesehen. */
function onRim({ x, z, width, depth }: Extent, angle: number): [number, number, number] {
  const [right, front] = [Math.sin(angle), Math.cos(angle)]
  const distance = Math.min((width + borderMm) / 2 / Math.abs(right), (depth + borderMm) / 2 / Math.abs(front))
  return [(x + right * distance) * unitsPerMm, 0.05, (z + front * distance) * unitsPerMm]
}

/** Nachrichten anderer Browser können jeden Wert enthalten. */
const clampTo = (value: number, center: number, size: number) => MathUtils.clamp(value, center - size, center + size)
