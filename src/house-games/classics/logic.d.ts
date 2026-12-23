import type { ClassicRules } from './match.ts'

export const Logic: Record<'fourInARow' | 'muehle' | 'dame' | 'ludo', ClassicRules & { ai(state: unknown, level: string): unknown }>
