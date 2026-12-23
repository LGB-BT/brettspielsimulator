import { create } from 'zustand'
import type { ViewName } from '../renderer-3d/views.ts'

export const mats = {
  green: { name: 'Filz, grün', color: '#4d7a61' },
  blue: { name: 'Filz, blau', color: '#4a6a8f' },
  grey: { name: 'Filz, grau', color: '#6f7176' },
  none: { name: 'Nur Holz', color: null },
} as const
export type Mat = keyof typeof mats

interface TableSettings {
  mat: Mat
  isSnapping: boolean
  /** Letzte gewählte Ansicht. count unterscheidet zwei gleiche Wünsche nacheinander. */
  view: { name: ViewName; count: number }
  setMat(mat: Mat): void
  setSnapping(isSnapping: boolean): void
  show(name: ViewName): void
}

export const useTableSettings = create<TableSettings>()((set) => ({
  mat: 'green',
  isSnapping: true,
  view: { name: 'table', count: 0 },
  setMat: (mat) => set({ mat }),
  setSnapping: (isSnapping) => set({ isSnapping }),
  show: (name) => set(({ view }) => ({ view: { name, count: view.count + 1 } })),
}))
