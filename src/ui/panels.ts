import { create } from 'zustand'

export type Tool = 'overview' | 'seats' | 'history' | 'rules' | 'game'

/** Neben dem Tisch ist nur auf breiten Bildschirmen Platz. Auf schmalen liegen die Leisten darüber. */
export const isWide = () => matchMedia('(min-width: 48rem)').matches
/** Beide Seitenleisten zugleich ließen auf mittleren Bildschirmen zu wenig vom Tisch übrig. */
const hasRoomForBoth = () => matchMedia('(min-width: 80rem)').matches

interface Panels {
  /** Übersicht links. Auf schmalen Bildschirmen ist sie ein Werkzeug wie die anderen. */
  isOverviewOpen: boolean
  tool: Tool | null
  toggleOverview(): void
  /** Öffnet ein Werkzeug oder schließt es, wenn es schon offen ist. */
  toggleTool(tool: Tool): void
  closeTool(): void
}

export const usePanels = create<Panels>()((set) => ({
  isOverviewOpen: true,
  tool: null,
  toggleOverview: () =>
    set(({ isOverviewOpen, tool }) => ({ isOverviewOpen: !isOverviewOpen, tool: isOverviewOpen || hasRoomForBoth() ? tool : null })),
  toggleTool: (tool) =>
    set((panels) =>
      panels.tool === tool ? { tool: null } : { tool, isOverviewOpen: panels.isOverviewOpen && (hasRoomForBoth() || !isWide()) },
    ),
  closeTool: () => set({ tool: null }),
}))
