import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { MathUtils, Plane, Quaternion, Vector3, type Group } from 'three'
import { startHover, stopHover, useDrag } from '../app/drag.ts'
import { useGameSession } from '../app/game-session.ts'
import { usePlayerView, useSession } from '../app/hooks.ts'
import { objectName } from '../app/names.ts'
import { useTableSettings } from '../app/table-settings.ts'
import { lookup, type TableObject, type Vec3 } from '../engine/index.ts'
import { printedFace } from '../renderer-2d/faces.ts'
import { Frame } from './Frame.tsx'
import { objectSize, toScene, unitsPerMm, type Extent } from './measures.ts'
import { isStackable, landingSpot, stackAbove, stackBase } from './stacking.ts'
import { useIsSelected, useTableClick } from './table-click.ts'

const liftMm = 22

interface Drag {
  plane: Plane
  /** Abstand zwischen Griffpunkt und Objektmitte. */
  offset: Vector3
  start: { x: number; y: number }
  /** Unterstes bewegtes Objekt; es bestimmt den Landeplatz. */
  mainId: string
  landing: Vec3 | null
}

/**
 * Macht ein Objekt anklickbar und verschiebbar. Was darauf liegt, wandert mit; mit gedrückter
 * Umschalttaste der ganze Stapel. Fixiertes Material reicht Klicks an den Tisch durch.
 */
export function Movable({ id, object, extent, children }: { id: string; object: TableObject; extent: Extent; children: ReactNode }) {
  const { manifest, state, replayRevision } = useSession()
  const view = usePlayerView()
  const { clickAt, isPlacing } = useTableClick()
  const isSelected = useIsSelected({ kind: 'object', id })
  const delta = useDrag(({ moving }) => (moving?.ids.includes(id) ? moving.delta : null))
  const controls = useThree((three) => three.controls) as { enabled: boolean } | null
  const drag = useRef<Drag | null>(null)
  const size = objectSize(manifest, object)

  const endDrag = () => {
    drag.current = null
    useDrag.setState({ moving: null, landing: null })
    if (controls) controls.enabled = true
  }
  const release = useRef(endDrag)
  release.current = endDrag
  // In Live-Runden kann jemand anderes das Teil wegnehmen, während man es zieht.
  useEffect(
    () => () => {
      if (drag.current) release.current()
    },
    [],
  )

  const { table } = state
  const { x, y, z } = object.position
  const position = delta ? { x: x + delta.x, y: y + delta.y, z: z + delta.z } : object.position

  const inspect = (isPinned: boolean) => {
    const face = printedFace(manifest, object, lookup(view.knownObjects, id))
    if (face) useGameSession.getState().inspect({ face, size, name: objectName(manifest, view, id), isPinned })
  }
  const lens = {
    onContextMenu: (event: { stopPropagation(): void; nativeEvent: MouseEvent; delta: number }) => {
      event.stopPropagation()
      event.nativeEvent.preventDefault()
      // Rechts gezogen heißt: Kamera verschoben.
      if (event.delta < 5) inspect(true)
    },
  }
  if (object.locked) {
    return (
      <Glide position={position} rotation={object.rotation} isHeld={false} handlers={lens}>
        {children}
      </Glide>
    )
  }

  const handlers = {
    ...lens,
    onPointerOver: (event: { stopPropagation(): void; pointerType: string }) => {
      event.stopPropagation()
      // Rückseiten zu vergrößern bringt nichts.
      const isReadable = object.kind === 'open' || lookup(view.knownObjects, id) !== undefined
      if (object.deckId !== undefined && isReadable) startHover(event, () => inspect(false))
    },
    onPointerOut: stopHover,
    onPointerDown: (event: PointerInput) => {
      event.stopPropagation()
      stopHover()
      if (event.button !== 0 || isPlacing) return
      // Ein früherer Stand lässt sich ansehen, aber nicht verändern.
      if (replayRevision !== null) return clickAt(event as never, { kind: 'object', id })
      const mainId = event.shiftKey ? stackBase(manifest, table, id) : id
      drag.current = {
        plane: new Plane(new Vector3(0, 1, 0), -event.point.y),
        offset: new Vector3(...toScene(table.objects[mainId]!.position)).sub(event.point),
        start: { x: event.clientX, y: event.clientY },
        mainId,
        landing: null,
      }
      if (controls) controls.enabled = false
      ;(event.target as Element).setPointerCapture(event.pointerId)
    },
    onPointerMove: (event: PointerInput) => {
      const current = drag.current
      if (!current) return
      event.stopPropagation()
      // Kleines Zittern beim Klicken ist noch kein Ziehen.
      if (!current.landing && Math.hypot(event.clientX - current.start.x, event.clientY - current.start.y) < 5) return
      const point = event.ray.intersectPlane(current.plane, new Vector3())
      const main = lookup(table.objects, current.mainId)
      if (!point || !main) return
      point.add(current.offset).divideScalar(unitsPerMm)
      const ids = [current.mainId, ...stackAbove(manifest, table, current.mainId)]
      const mainSize = objectSize(manifest, main)
      const spot = (isSnapping: boolean) =>
        landingSpot(manifest, table, extent, point, {
          size: mainSize,
          isCard: main.deckId !== undefined,
          isStackable: isStackable(manifest, main),
          movingIds: ids,
          isSnapping,
        })
      // Das Teil folgt der Hand, der Rahmen zeigt den eingerasteten Platz.
      const free = spot(false)
      current.landing = spot(useTableSettings.getState().isSnapping)
      const height = Math.max(free.y, current.landing.y) + liftMm
      useDrag.setState({
        moving: { ids, delta: { x: free.x - main.position.x, y: height - main.position.y, z: free.z - main.position.z } },
        landing: { position: current.landing, size: mainSize },
      })
    },
    onPointerUp: (event: PointerInput) => {
      event.stopPropagation()
      if (isPlacing) return clickAt(event as never, null)
      const current = drag.current
      if (!current) return
      const { landing, mainId } = current
      if (!landing) {
        endDrag()
        return clickAt(event as never, { kind: 'object', id })
      }
      const { dispatch } = useGameSession.getState()
      const hiddenZoneId = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-hidden-zone]')?.dataset.hiddenZone
      if (hiddenZoneId !== undefined && table.objects[mainId]?.deckId !== undefined) {
        dispatch({ type: 'TAKE_TO_HIDDEN_ZONE', objectId: mainId, hiddenZoneId })
      } else {
        const carriedObjectIds = stackAbove(manifest, table, mainId)
        dispatch({ type: 'MOVE_PIECE', objectId: mainId, position: landing, ...(carriedObjectIds.length > 0 && { carriedObjectIds }) })
      }
      endDrag()
    },
    onPointerCancel: endDrag,
    // Etwa beim Wechsel des Fensters mitten im Ziehen.
    onLostPointerCapture: endDrag,
    onClick: (event: { stopPropagation(): void }) => event.stopPropagation(),
  }
  return (
    <Glide position={position} rotation={object.rotation} isHeld={delta !== null} handlers={handlers} objectId={id}>
      {children}
      {isSelected && <Frame width={size.width} depth={size.depth} color="#facc15" />}
    </Glide>
  )
}

interface PointerInput {
  stopPropagation(): void
  target: unknown
  button: number
  shiftKey: boolean
  pointerId: number
  clientX: number
  clientY: number
  point: Vector3
  ray: { intersectPlane(plane: Plane, target: Vector3): Vector3 | null }
}

interface GlideProps {
  position: Vec3
  rotation: { x: number; y: number; z: number; w: number }
  isHeld: boolean
  handlers: object
  objectId?: string
  children: ReactNode
}

/** Gruppe, die weich zu ihrem Platz gleitet, statt zu springen: beim Anheben, Ablegen und Zurücknehmen. */
function Glide({ position, rotation, isHeld, handlers, objectId, children }: GlideProps) {
  const group = useRef<Group>(null)
  const goal = useRef<{ position: Vector3; rotation: Quaternion } | null>(null)
  const isMoving = useRef(false)
  const invalidate = useThree((three) => three.invalidate)
  const [px, py, pz] = toScene(position)
  const { x, y, z, w } = rotation

  useLayoutEffect(() => {
    const isFirst = goal.current === null
    goal.current = { position: new Vector3(px, py, pz), rotation: new Quaternion(x, y, z, w) }
    if (isFirst || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      group.current!.position.copy(goal.current.position)
      group.current!.quaternion.copy(goal.current.rotation)
    } else isMoving.current = true
    invalidate()
  }, [px, py, pz, x, y, z, w, invalidate])

  useFrame((_, elapsed) => {
    if (!isMoving.current || !goal.current || !group.current) return
    // Nach einer Pause im Bildaufbau nicht springen.
    const step = Math.min(elapsed, 0.05)
    const { position: at, quaternion } = group.current
    const { position: to, rotation: turn } = goal.current
    const speed = isHeld ? 30 : 14
    at.set(MathUtils.damp(at.x, to.x, speed, step), MathUtils.damp(at.y, to.y, 12, step), MathUtils.damp(at.z, to.z, speed, step))
    quaternion.slerp(turn, 1 - Math.exp(-14 * step))
    if (at.distanceTo(to) < 0.0005 && quaternion.angleTo(turn) < 0.002) {
      at.copy(to)
      quaternion.copy(turn)
      isMoving.current = false
    }
    invalidate()
  })

  return (
    <group ref={group} userData={objectId === undefined ? {} : { objectId }} {...handlers}>
      {children}
    </group>
  )
}
