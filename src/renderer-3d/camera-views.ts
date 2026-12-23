import { PerspectiveCamera, Vector3 } from 'three'
import type { GameManifest, TableState } from '../engine/index.ts'
import { borderMm, objectSize, toScene, type Extent } from './measures.ts'
import { boards, seatedIds, type ViewName } from './views.ts'

export interface CameraView {
  position: Vector3
  target: Vector3
}

/** Stellt die Kamera so, dass der gewünschte Bereich das Bild füllt, ohne angeschnitten zu werden. */
export function cameraView(name: ViewName, manifest: GameManifest, table: TableState, extent: Extent, aspect: number, fov: number): CameraView {
  if (name === 'board') {
    const areas = boards(manifest, table).map((board) => ({ ...board.position, ...objectSize(manifest, board) }))
    return fit(areas.length > 0 ? areas : [extent], new Vector3(0, 1, 0.25), aspect, fov)
  }
  const wood = { ...extent, width: extent.width + 2 * borderMm, depth: extent.depth + 2 * borderMm }
  if (name === 'top') return fit([extent], new Vector3(0, 1, 0.001), aspect, fov)
  if (name === 'table') return fit([extent], new Vector3(0, 1, 0.6), aspect, fov)
  // Die Plätze verteilen sich gleichmäßig um den Tisch, der erste sitzt vorn.
  const seats = seatedIds(manifest, table)
  const angle = (Math.max(0, seats.indexOf(name.slice(5))) / Math.max(1, seats.length)) * 2 * Math.PI
  return fit([wood], new Vector3(-Math.sin(angle), 0.75, Math.cos(angle)), aspect, fov)
}

function fit(areas: { x: number; z: number; width: number; depth: number }[], direction: Vector3, aspect: number, fov: number): CameraView {
  const left = Math.min(...areas.map((a) => a.x - a.width / 2))
  const right = Math.max(...areas.map((a) => a.x + a.width / 2))
  const back = Math.min(...areas.map((a) => a.z - a.depth / 2))
  const front = Math.max(...areas.map((a) => a.z + a.depth / 2))
  const target = new Vector3(...toScene({ x: (left + right) / 2, y: 0, z: (back + front) / 2 }))
  const corners = [left, right].flatMap((x) => [back, front].map((z) => new Vector3(...toScene({ x, y: 0, z }))))

  const camera = new PerspectiveCamera(fov, aspect, 0.1, 200)
  const step = direction.clone().normalize()
  for (let distance = 1; distance < 100; distance *= 1.02) {
    camera.position.copy(target).addScaledVector(step, distance)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    const isVisible = corners.every((corner) => {
      const { x, y, z } = corner.clone().project(camera)
      return Math.abs(x) < 0.97 && Math.abs(y) < 0.95 && z < 1
    })
    if (isVisible) break
  }
  return { position: camera.position.clone(), target }
}

/** Zwischenstand einer Kamerafahrt. Die Kamera schwenkt um den Tisch, statt hindurchzufahren. */
export function blendViews(from: CameraView, to: CameraView, progress: number): CameraView {
  const t = progress * progress * (3 - 2 * progress)
  const a = orbit(from)
  const b = orbit(to)
  const turn = Math.atan2(Math.sin(b.angle - a.angle), Math.cos(b.angle - a.angle))
  const mix = (start: number, end: number) => start + (end - start) * t
  const target = from.target.clone().lerp(to.target, t)
  const [radius, height, angle] = [mix(a.radius, b.radius), mix(a.height, b.height), a.angle + turn * t]
  const flat = radius * Math.sin(height)
  return { target, position: new Vector3(flat * Math.sin(angle), radius * Math.cos(height), flat * Math.cos(angle)).add(target) }
}

function orbit({ position, target }: CameraView) {
  const offset = position.clone().sub(target)
  const radius = offset.length()
  return { radius, height: Math.acos(offset.y / radius), angle: Math.atan2(offset.x, offset.z) }
}
