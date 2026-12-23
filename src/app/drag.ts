import { create } from 'zustand'
import { find, lookup, zoneAt, type GameManifest, type SizeMm, type StatusTarget, type Vec3 } from '../engine/index.ts'
import { tableExtent } from '../renderer-3d/measures.ts'
import { landingSpot } from '../renderer-3d/stacking.ts'
import { useGameSession, viewOf, type Placing } from './game-session.ts'
import { useTableSettings } from './table-settings.ts'

/** Was gerade zwischen 2D-Oberfläche und Tisch unterwegs ist. */
export type DragItem = ({ kind: 'card' } & Placing) | { kind: 'token'; statusTokenId: string; from: StatusTarget | null }

/** Stelle auf dem Tisch unter dem Zeiger, in Millimetern. */
export interface TableHit {
  x: number
  z: number
  /** Bewegliches Objekt an dieser Stelle. */
  objectId: string | null
}

export interface Landing {
  position: Vec3
  size: SizeMm
}

interface DragStore {
  item: DragItem | null
  pointer: { x: number; y: number }
  /** Teile, die gerade auf dem Tisch bewegt werden. */
  moving: { ids: readonly string[]; delta: Vec3 } | null
  /** Wo das Bewegte landen wird. */
  landing: Landing | null
}

export const useDrag = create<DragStore>()(() => ({ item: null, pointer: { x: 0, y: 0 }, moving: null, landing: null }))

/** Übersetzt Bildschirmpunkte in Tischpunkte. Die 3D-Szene meldet sich hier an. */
type Picker = (clientX: number, clientY: number) => TableHit | null
let picker: Picker | null = null
export function registerPicker(pick: Picker): () => void {
  picker = pick
  return () => {
    if (picker === pick) picker = null
  }
}

const clickSlop = 5

/** Beginnt ein Ziehen, sobald sich der Zeiger merklich bewegt. Ein Klick bleibt ein Klick. */
export function startDrag(event: { clientX: number; clientY: number; pointerId: number }, item: DragItem, onEnd?: () => void): void {
  if (useGameSession.getState().session?.replayRevision !== null) return onEnd?.()
  const { clientX, clientY, pointerId } = event
  const move = (next: PointerEvent) => {
    if (next.pointerId !== pointerId) return
    if (!useDrag.getState().item && Math.hypot(next.clientX - clientX, next.clientY - clientY) < clickSlop) return
    stopHover()
    const hit = item.kind === 'card' ? hitAt(next.clientX, next.clientY) : null
    useDrag.setState({
      item,
      pointer: { x: next.clientX, y: next.clientY },
      landing: hit && item.kind === 'card' ? cardLanding(item, hit) : null,
    })
  }
  const end = (last: PointerEvent) => {
    if (last.pointerId !== pointerId) return
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', end)
    window.removeEventListener('pointercancel', end)
    const wasDragged = useDrag.getState().item !== null
    useDrag.setState({ item: null, landing: null })
    onEnd?.()
    if (wasDragged && last.type === 'pointerup') drop(item, last.clientX, last.clientY)
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', end)
}

const elementAt = (x: number, y: number) => document.elementFromPoint(x, y)
const hitAt = (x: number, y: number) => (elementAt(x, y) instanceof HTMLCanvasElement ? (picker?.(x, y) ?? null) : null)

function drop(item: DragItem, x: number, y: number) {
  if (item.kind === 'card') {
    const hit = hitAt(x, y)
    if (hit) playCardAt(item, hit)
    return
  }
  const { session, dispatch } = useGameSession.getState()
  if (!session) return
  const { statusTokenId, from } = item
  const element = elementAt(x, y)
  if (element?.closest('[data-token-tray]')) {
    if (from) dispatch({ type: 'SET_STATUS_TOKEN', statusTokenId, target: from, count: tokensAt(from, statusTokenId) - 1 })
    return
  }
  const seatId = element?.closest<HTMLElement>('[data-seat]')?.dataset.seat
  const hit = seatId === undefined ? hitAt(x, y) : null
  if (seatId === undefined && !hit) return
  const target = tokenTarget(session.manifest, statusTokenId, seatId ?? null, hit)
  if (!target) {
    const { name } = find(session.manifest.statusTokens, statusTokenId, 'Marker')
    return useGameSession.getState().notify(`„${name}“ passt hier nicht.`)
  }
  if (from && JSON.stringify(from) === JSON.stringify(target)) return
  if (from) dispatch({ type: 'MOVE_STATUS_TOKEN', statusTokenId, from, to: target })
  else dispatch({ type: 'SET_STATUS_TOKEN', statusTokenId, target, count: tokensAt(target, statusTokenId) + 1 })
}

/** Genauestes Ziel, an das ein Marker darf: Objekt, dann Zone, dann der ganze Tisch. */
export function tokenTarget(manifest: GameManifest, statusTokenId: string, seatId: string | null, hit: TableHit | null): StatusTarget | null {
  const { attachTo } = find(manifest.statusTokens, statusTokenId, 'Marker')
  if (seatId !== null) return attachTo.includes('seat') ? { type: 'seat', id: seatId } : null
  if (!hit) return null
  if (hit.objectId !== null && attachTo.includes('object')) return { type: 'object', id: hit.objectId }
  const zoneId = zoneAt(manifest, hit)
  if (zoneId !== null && attachTo.includes('zone')) return { type: 'zone', id: zoneId }
  return attachTo.includes('table') ? { type: 'table' } : null
}

function tokensAt(target: StatusTarget, statusTokenId: string): number {
  const { statusTokens } = useGameSession.getState().session!.state.table
  const tokens = target.type === 'table' ? statusTokens.table : lookup(statusTokens[`${target.type}s`], target.id)
  return lookup(tokens ?? {}, statusTokenId) ?? 0
}

/** Spielt eine Handkarte an eine Stelle des Tisches. */
export function playCardAt({ hiddenZoneId, cardId, faceDown }: Placing, point: { x: number; z: number }): boolean {
  const landing = cardLanding({ hiddenZoneId, cardId, faceDown }, point)
  return landing !== null && useGameSession.getState().dispatch({ type: 'PLAY_CARD', hiddenZoneId, cardId, faceDown, position: landing.position })
}

function cardLanding({ hiddenZoneId, cardId }: Placing, point: { x: number; z: number }): Landing | null {
  const { session } = useGameSession.getState()
  if (!session) return null
  const { manifest, state, seatId } = session
  const card = viewOf(session).hiddenZones[seatId]?.[hiddenZoneId]?.find((other) => other.kind === 'face' && other.cardId === cardId)
  if (!card) return null
  const size = find(manifest.decks, card.deckId, 'Deck').cardSize
  const { isSnapping } = useTableSettings.getState()
  const extent = tableExtent(manifest, state.table.scenarioId)
  return { size, position: landingSpot(manifest, state.table, extent, point, { size, isCard: true, isStackable: true, movingIds: [], isSnapping }) }
}

// --- Lupe beim Überfahren ---

let hoverTimer: ReturnType<typeof setTimeout> | undefined

/** Zeigt die Lupe, wenn die Maus kurz auf einer Karte ruht. */
export function startHover(event: { pointerType: string }, open: () => void): void {
  clearTimeout(hoverTimer)
  const isBusy = () => useDrag.getState().item !== null || useDrag.getState().moving !== null
  if (event.pointerType !== 'mouse' || isBusy()) return
  hoverTimer = setTimeout(() => {
    const { inspected, session, placing } = useGameSession.getState()
    if (!isBusy() && !inspected && !placing && session && !session.isCovered) open()
  }, 450)
}

export function stopHover(): void {
  clearTimeout(hoverTimer)
  const { inspected, inspect } = useGameSession.getState()
  if (inspected && !inspected.isPinned) inspect(null)
}
