import RAPIER from '@dimforge/rapier3d-compat'
import { Vector3 } from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import { createDieShape, relabel, restingRotation, valueOnTop } from '../src/renderer-3d/dice-shape.ts'
import { simulateThrow } from '../src/renderer-3d/dice-throw.ts'

beforeAll(() => RAPIER.init())

describe.each([4, 6, 8, 10, 12, 20] as const)('W%i', (sides) => {
  const shape = createDieShape(sides, 1.6)
  const values = Array.from({ length: sides }, (_, i) => i + 1)

  it('hat für jeden Wert eine eigene Richtung und Beschriftung', () => {
    expect(shape.directions).toHaveLength(sides)
    expect(new Set(shape.labels.map((label) => label.value))).toEqual(new Set(values))
    for (const value of values) expect(valueOnTop(shape, restingRotation(shape, value))).toBe(value)
  })

  it('bildet sich beim Umbeschriften immer auf sich selbst ab', () => {
    for (const from of values) {
      for (const to of values) {
        const turn = relabel(shape, from, to)
        expect(shape.directions[from - 1]!.clone().applyQuaternion(turn).distanceTo(shape.directions[to - 1]!)).toBeLessThan(0.01)
        for (const point of shape.points) {
          const turned = point.clone().applyQuaternion(turn)
          expect(Math.min(...shape.points.map((other) => other.distanceTo(turned)))).toBeLessThan(0.02)
        }
      }
    }
  })

  it('zeigt nach jedem simulierten Wurf das Ergebnis der Engine', () => {
    let simulated = 0
    for (let seed = 1; seed <= 25; seed++) {
      const result = simulateThrow(RAPIER as never, shape, seed)
      if (!result) continue
      simulated++
      const wanted = (seed % sides) + 1
      const { position, rotation } = result.frames.at(-1)!
      expect(valueOnTop(shape, rotation.clone().multiply(relabel(shape, wanted, result.value)))).toBe(wanted)
      expect(position.distanceTo(new Vector3(0, position.y, 0))).toBeLessThan(1e-6)
      const lowest = Math.min(...shape.points.map((p) => p.clone().applyQuaternion(rotation).add(position).y))
      expect(Math.abs(lowest)).toBeLessThan(0.05) // liegt auf, schwebt nicht
    }
    expect(simulated).toBeGreaterThanOrEqual(24)
  })
})

it('W6: gegenüberliegende Seiten ergeben 7', () => {
  const { directions } = createDieShape(6, 1.6)
  for (let value = 1; value <= 6; value++) expect(directions[value - 1]!.dot(directions[6 - value]!)).toBeCloseTo(-1)
})
