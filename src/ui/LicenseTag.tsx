import type { GameManifest } from '../engine/index.ts'
import { licenseBadge } from './labels.ts'

const colors = { free: 'border-felt/40 bg-felt-light', open: 'border-line-strong/50 bg-paper-deep', own: 'border-line-strong/50 bg-ochre' }

export function LicenseTag({ license }: { license: GameManifest['license'] }) {
  const { label, meaning, kind } = licenseBadge(license.spdx)
  return (
    <span title={`${license.spdx}: ${meaning}`} className={`inline-block max-w-full truncate rounded border px-1.5 py-0.5 text-xs font-medium ${colors[kind]}`}>
      {label}
    </span>
  )
}
