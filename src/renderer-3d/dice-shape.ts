import { Quaternion, Vector3, type BufferGeometry } from 'three'
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js'
import type { DieComponent } from '../engine/index.ts'

export interface DieLabel {
  value: number
  position: Vector3
  normal: Vector3
  /** Leserichtung nach oben. */
  up: Vector3
  size: number
}

export interface DieShape {
  geometry: BufferGeometry
  points: Vector3[]
  /** Richtung, die beim Wert i + 1 nach oben zeigt. */
  directions: Vector3[]
  labels: DieLabel[]
}

const up = new Vector3(0, 1, 0)
const golden = (1 + Math.sqrt(5)) / 2
const signs = [-1, 1]

function corners(sides: DieComponent['sides']): Vector3[] {
  switch (sides) {
    case 4:
      return [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((p) => new Vector3(...(p as [number, number, number])))
    case 6:
      return signs.flatMap((x) => signs.flatMap((y) => signs.map((z) => new Vector3(x, y, z))))
    case 8:
      return signs.flatMap((s) => [new Vector3(s, 0, 0), new Vector3(0, s, 0), new Vector3(0, 0, s)])
    case 10: {
      // Pentagonales Trapezoeder: Bei diesem Verhältnis sind die Drachenflächen eben.
      const ring = (1 - Math.cos(Math.PI / 5)) / (1 + Math.cos(Math.PI / 5))
      const points = Array.from({ length: 10 }, (_, i) => {
        const angle = (i * Math.PI) / 5
        return new Vector3(Math.cos(angle), i % 2 ? ring : -ring, Math.sin(angle))
      })
      return [...points, new Vector3(0, 1, 0), new Vector3(0, -1, 0)]
    }
    case 12:
      return [
        ...corners(6),
        ...signs.flatMap((a) =>
          signs.flatMap((b) => [
            new Vector3(0, a / golden, b * golden),
            new Vector3(a / golden, b * golden, 0),
            new Vector3(a * golden, 0, b / golden),
          ]),
        ),
      ]
    case 20:
      return signs.flatMap((a) =>
        signs.flatMap((b) => [new Vector3(0, a, b * golden), new Vector3(a, b * golden, 0), new Vector3(a * golden, 0, b)]),
      )
  }
}

/** Radius und Schriftgröße relativ zur Würfelgröße, damit alle Formen ähnlich groß wirken. */
const proportions = { 4: [0.85, 0.3], 6: [0.866, 0.7], 8: [0.8, 0.42], 10: [0.75, 0.36], 12: [0.7, 0.38], 20: [0.72, 0.28] } as const

/** Form, Beschriftung und Ergebnisrichtungen eines Würfels. size ist die Kantenlänge des W6. */
export function createDieShape(sides: DieComponent['sides'], size: number): DieShape {
  const [radius, labelSize] = proportions[sides]
  const points = corners(sides).map((point) => point.setLength(point.length() * ((radius * size) / corners(sides)[0]!.length())))
  const geometry = new ConvexGeometry(points)
  const faces = readFaces(geometry)
  const lift = size * 0.004

  // Beim W4 zählt die Ecke, die nach oben zeigt; ihre Zahl steht auf allen drei Seiten daneben.
  if (sides === 4) {
    const labels = faces.flatMap(({ normal, center, corners: own }) =>
      own.map((corner) => ({
        value: points.findIndex((point) => point.distanceTo(corner) < size * 0.01) + 1,
        position: center.clone().lerp(corner, 0.5).addScaledVector(normal, lift),
        normal,
        up: corner.clone().sub(center).normalize(),
        size: labelSize * size,
      })),
    )
    return { geometry, points, directions: points.map((point) => point.clone().normalize()), labels }
  }

  // Gegenüberliegende Seiten ergeben zusammen immer Seitenzahl + 1.
  const ordered: Face[] = []
  const rest = [...faces]
  for (let value = 1; rest.length > 0; value++) {
    const face = rest.shift()!
    const opposite = rest.findIndex((other) => other.normal.dot(face.normal) < -0.999)
    ordered[value - 1] = face
    ordered[sides - value] = rest.splice(opposite, 1)[0]!
  }
  return {
    geometry,
    points,
    directions: ordered.map((face) => face.normal),
    labels: ordered.map(({ normal, center, corners: own }, i) => {
      const far = [...own].sort((a, b) => b.distanceTo(center) - a.distanceTo(center))[0]!
      const near = own.filter((c) => c !== far).sort((a, b) => a.distanceTo(far) - b.distanceTo(far))[0]!
      const target = sides === 6 ? far.clone().add(near).multiplyScalar(0.5) : far
      return {
        value: i + 1,
        position: center.clone().addScaledVector(normal, lift),
        normal,
        up: target.clone().sub(center).normalize(),
        size: labelSize * size,
      }
    }),
  }
}

interface Face {
  normal: Vector3
  center: Vector3
  corners: Vector3[]
}

/** Fasst die Dreiecke der Hülle zu ebenen Seiten zusammen. */
function readFaces(geometry: BufferGeometry): Face[] {
  const position = geometry.getAttribute('position')
  const faces: Face[] = []
  for (let i = 0; i < position.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((j) => new Vector3().fromBufferAttribute(position, i + j)) as [Vector3, Vector3, Vector3]
    const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    let face = faces.find((f) => f.normal.dot(normal) > 0.999)
    if (!face) faces.push((face = { normal, center: new Vector3(), corners: [] }))
    for (const corner of [a, b, c]) {
      if (!face.corners.some((other) => other.distanceTo(corner) < 1e-4)) face.corners.push(corner)
    }
  }
  for (const face of faces) {
    for (const corner of face.corners) face.center.addScaledVector(corner, 1 / face.corners.length)
  }
  return faces
}

/** Lage, in der ein Wert oben liegt. */
export function restingRotation(shape: DieShape, value: number): Quaternion {
  return new Quaternion().setFromUnitVectors(shape.directions[value - 1]!, up)
}

/** Wert, der in dieser Lage oben liegt; null, wenn der Würfel schräg steht. */
export function valueOnTop(shape: DieShape, rotation: Quaternion): number | null {
  const heights = shape.directions.map((direction) => direction.clone().applyQuaternion(rotation).y)
  const highest = Math.max(...heights)
  return highest > 0.995 ? heights.indexOf(highest) + 1 : null
}

/**
 * Drehung, die den Würfel auf sich selbst abbildet und den Wert "from" dorthin bringt, wo "to" war.
 * So zeigt ein frei simulierter Wurf das Ergebnis der Engine, ohne dass man ein Umspringen sieht.
 */
export function relabel({ points, directions }: DieShape, from: number, to: number): Quaternion {
  const target = directions[to - 1]!
  const align = alignment(directions[from - 1]!, target)
  const aligned = points.map((point) => point.clone().applyQuaternion(align))
  const tolerance = points[0]!.length() * 0.01
  const flatten = (point: Vector3) => point.clone().addScaledVector(target, -point.dot(target))
  const reference = flatten(aligned.find((point) => flatten(point).length() > tolerance)!)
  for (const point of points) {
    const candidate = flatten(point)
    if (Math.abs(candidate.length() - reference.length()) > tolerance) continue
    const angle = Math.atan2(target.dot(reference.clone().cross(candidate)), reference.dot(candidate))
    const twist = new Quaternion().setFromAxisAngle(target, angle)
    const fits = aligned.every((p) => {
      const turned = p.clone().applyQuaternion(twist)
      return points.some((other) => other.distanceTo(turned) < tolerance)
    })
    if (fits) return twist.multiply(align)
  }
  throw new Error('Der Würfel ist nicht symmetrisch.')
}

const alignment = (from: Vector3, to: Vector3) => new Quaternion().setFromUnitVectors(from, to)
