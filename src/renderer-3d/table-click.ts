import type { ThreeEvent } from '@react-three/fiber'
import { playCardAt } from '../app/drag.ts'
import { useGameSession, type Selection } from '../app/game-session.ts'
import { unitsPerMm } from './measures.ts'

/** Gemeinsame Klickregel: Wird gerade eine Karte abgelegt, zählt der Ort, sonst das Angeklickte. */
export function useTableClick() {
  const placing = useGameSession((store) => store.placing)
  const { select, startPlacing } = useGameSession.getState()
  return {
    isPlacing: placing !== null,
    clickAt(event: ThreeEvent<MouseEvent | PointerEvent>, selection: Selection | null) {
      event.stopPropagation()
      if (!placing) return select(selection)
      if (playCardAt(placing, { x: event.point.x / unitsPerMm, z: event.point.z / unitsPerMm })) startPlacing(null)
    },
  }
}

export function useIsSelected({ kind, id }: Selection): boolean {
  return useGameSession(({ selection }) => selection?.kind === kind && selection.id === id)
}
