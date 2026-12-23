import type { useRapier } from '@react-three/rapier'
import { Quaternion, Vector3 } from 'three'
import { createSeededRandom } from '../engine/index.ts'
import { valueOnTop, type DieShape } from './dice-shape.ts'

export type Rapier = ReturnType<typeof useRapier>['rapier']

export const framesPerSecond = 60
const maxFrames = 4 * framesPerSecond

export interface DiceThrow {
  /** Bahn relativ zum Ruhepunkt auf der Tischfläche. */
  frames: { position: Vector3; rotation: Quaternion }[]
  /** Wert, der in der Simulation oben liegt. */
  value: number
}

/**
 * Simuliert einen Wurf im Voraus. Das Ergebnis der Partie steht schon fest;
 * die Physik liefert nur die Bewegung. Die Form wird in Zentimetern erwartet.
 */
export function simulateThrow(rapier: Rapier, shape: DieShape, seed: number): DiceThrow | null {
  for (let attempt = 0; attempt < 5; attempt++) {
    const result = attemptThrow(rapier, shape, seed * 31 + attempt)
    if (result) return result
  }
  return null // Der Würfel erscheint dann ohne Bewegung mit seinem Ergebnis.
}

function attemptThrow(rapier: Rapier, shape: DieShape, seed: number): DiceThrow | null {
  const random = createSeededRandom(seed)
  const between = (min: number, max: number) => min + (random.int(10_000) / 10_000) * (max - min)
  const world = new rapier.World({ x: 0, y: -400, z: 0 })
  try {
    world.timestep = 1 / framesPerSecond
    world.createCollider(rapier.ColliderDesc.cuboid(500, 1, 500).setTranslation(0, -1, 0).setFriction(0.9))
    const start = new Quaternion(between(-1, 1), between(-1, 1), between(-1, 1), between(0.1, 1)).normalize()
    const body = world.createRigidBody(
      rapier.RigidBodyDesc.dynamic()
        .setTranslation(0, 8, 0)
        .setRotation(start)
        .setLinvel(between(-12, 12), -10, between(-45, -25))
        .setAngvel({ x: between(-25, -10), y: between(-8, 8), z: between(-15, 15) })
        .setAngularDamping(0.6)
        .setCcdEnabled(true),
    )
    const hull = rapier.ColliderDesc.convexHull(new Float32Array(shape.points.flatMap((p) => p.toArray())))
    if (!hull) return null
    world.createCollider(hull.setRestitution(0.35).setFriction(0.6), body)

    const frames: DiceThrow['frames'] = []
    for (let i = 0; i < maxFrames; i++) {
      world.step()
      const { x, y, z } = body.translation()
      const r = body.rotation()
      frames.push({ position: new Vector3(x, y, z), rotation: new Quaternion(r.x, r.y, r.z, r.w) })
      if (!body.isSleeping()) continue
      const value = valueOnTop(shape, frames.at(-1)!.rotation)
      if (value === null) return null
      const end = frames.at(-1)!.position.clone().setY(0)
      for (const frame of frames) frame.position.sub(end)
      return { frames: withoutPause(frames), value }
    }
    return null
  } finally {
    world.free()
  }
}

/** Rapier schläft erst nach einer Wartezeit ein; dieses Stillstehen am Ende abschneiden. */
function withoutPause(frames: DiceThrow['frames']): DiceThrow['frames'] {
  const last = frames.at(-1)!
  const lastMoving = frames.findLastIndex(
    ({ position, rotation }) => position.distanceTo(last.position) > 0.01 || rotation.angleTo(last.rotation) > 0.01,
  )
  return [...frames.slice(0, lastMoving + 1), last]
}
