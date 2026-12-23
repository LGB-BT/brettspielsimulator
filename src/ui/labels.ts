import type { GameManifest, TableState } from '../engine/index.ts'

/** 'async' gibt es nur noch in Partien aus älteren Versionen. */
export const modeNames: Record<Exclude<TableState['mode'], 'async'>, string> = {
  local: 'Reihum',
  sandbox: 'Testtisch',
  live: 'Live-Runde',
}

export const playersLabel = ({ min, max }: GameManifest['players']) => (min === max ? `${min} ${min === 1 ? 'Person' : 'Personen'}` : `${min}–${max} Personen`)

export interface LicenseBadge {
  label: string
  /** Was man mit dem Spiel tun darf, in einem Satz. */
  meaning: string
  kind: 'free' | 'open' | 'own'
}

/** Kurzform der Lizenz für die Bibliothek. Rechteinhaber und SPDX-Kennung stehen immer daneben. */
export function licenseBadge(spdx: string): LicenseBadge {
  if (spdx === 'LicenseRef-Eigenkreation') return { label: 'Eigenkreation', kind: 'own', meaning: 'Selbst gemacht. Weitergabe nur mit Zustimmung.' }
  if (spdx.startsWith('LicenseRef-')) return { label: 'Eigene Bedingungen', kind: 'own', meaning: 'Es gelten die Bedingungen der Rechteinhaber.' }
  if (/^(CC0-|PDDL-|Unlicense$|0BSD$)/.test(spdx)) return { label: spdx.replace(/^CC0-.*/, 'CC0'), kind: 'free', meaning: 'Frei nutzbar, auch ohne Namensnennung.' }
  const cc = /^CC-(BY(?:-NC)?(?:-SA|-ND)?)-(\d\.\d)/.exec(spdx)
  if (!cc) return { label: spdx, kind: 'open', meaning: 'Bedingungen stehen in der Lizenz.' }
  const rules = [
    'Namensnennung',
    ...(cc[1]!.includes('NC') ? ['nicht kommerziell'] : []),
    ...(cc[1]!.includes('SA') ? ['Weitergabe unter gleicher Lizenz'] : []),
    ...(cc[1]!.includes('ND') ? ['keine Bearbeitung'] : []),
  ]
  return { label: `CC ${cc[1]} ${cc[2]}`, kind: 'open', meaning: `Bedingungen: ${rules.join(', ')}.` }
}
