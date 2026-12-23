import { useFrame, useThree } from '@react-three/fiber'
import { useRapier } from '@react-three/rapier'
import { useEffect, useMemo, useRef } from 'react'
import { Matrix4, Quaternion, Vector3, type Group } from 'three'
import type { DieComponent } from '../engine/index.ts'
import { textColorOn } from '../renderer-2d/colors.ts'
import { createDieShape, relabel, restingRotation, type DieLabel } from './dice-shape.ts'
import { framesPerSecond, simulateThrow, type DiceThrow } from './dice-throw.ts'
import { dieSizeMm } from './measures.ts'
import { Label } from './Label.tsx'

interface DieProps {
  component: DieComponent
  value: number
  /** seq des letzten Wurfs, 0 ohne Wurf. Ändert sie sich, rollt der Würfel. */
  rollSeq: number
}

const cmToScene = 0.1

export function Die({ component, value, rollSeq }: DieProps) {
  const { rapier } = useRapier()
  const invalidate = useThree((state) => state.invalidate)
  const shape = useMemo(() => createDieShape(component.sides, dieSizeMm / 10), [component.sides])
  useEffect(() => () => shape.geometry.dispose(), [shape])

  const body = useRef<Group>(null)
  const seenRoll = useRef(rollSeq)
  const motion = useRef<{ path: DiceThrow; turn: Quaternion; time: number } | null>(null)

  useEffect(() => {
    const isNewRoll = rollSeq > seenRoll.current
    seenRoll.current = rollSeq
    const path = isNewRoll ? simulateThrow(rapier, shape, rollSeq) : null
    if (path) {
      const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches
      motion.current = { path, turn: relabel(shape, value, path.value), time: isCalm ? Infinity : 0 }
    } else {
      motion.current = null
      const rotation = restingRotation(shape, value)
      const lowest = Math.min(...shape.points.map((point) => point.clone().applyQuaternion(rotation).y))
      body.current!.position.set(0, -lowest, 0)
      body.current!.quaternion.copy(rotation)
    }
    invalidate()
  }, [rapier, shape, value, rollSeq, invalidate])

  useFrame((_, delta) => {
    if (!motion.current || !body.current) return
    const { path, turn, time } = motion.current
    const index = Math.min(path.frames.length - 1, Math.floor(time * framesPerSecond))
    const { position, rotation } = path.frames[index]!
    body.current.position.copy(position)
    body.current.quaternion.copy(rotation).multiply(turn)
    if (index === path.frames.length - 1) motion.current = null
    else {
      // Nach einer Pause im Bildaufbau nicht den ganzen Wurf überspringen.
      motion.current.time += Math.min(delta, 0.05)
      invalidate()
    }
  })

  return (
    <group scale={cmToScene}>
      <group ref={body}>
        <mesh geometry={shape.geometry} castShadow>
          <meshStandardMaterial color={component.color} roughness={0.35} />
        </mesh>
        {shape.labels.map((label, i) => (
          <group key={i} position={label.position} quaternion={labelRotation(label)}>
            <Label
              text={component.labels?.[label.value - 1] ?? numberText(label.value, component.sides)}
              color={textColorOn(component.color)}
              height={label.size / (component.labels ? 2 : 1)}
              aspect={component.labels ? 2.4 : 1.4}
            />
          </group>
        ))}
      </group>
    </group>
  )
}

/** 6 und 9 bekommen einen Punkt, wenn beide vorkommen. */
const numberText = (value: number, sides: number) => (sides > 8 && (value === 6 || value === 9) ? `${value}.` : `${value}`)

function labelRotation({ normal, up }: DieLabel): Quaternion {
  const right = new Vector3().crossVectors(up, normal)
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right, up, normal))
}
