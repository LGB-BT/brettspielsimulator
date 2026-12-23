import { useEffect, useState } from 'react'
import { openStores } from '../../app/stores.ts'
import { formatBytes, isBundled, loadCover, type StoredPackage } from '../../library/index.ts'
import { textColorOn } from '../../renderer-2d/colors.ts'
import { Icon } from '../Icon.tsx'
import { playersLabel } from '../labels.ts'
import { LicenseTag } from '../LicenseTag.tsx'
import { fieldStyle, headingStyle, panelStyle, primaryButtonStyle, quietButtonStyle } from '../styles.ts'

interface GameCardProps {
  stored: StoredPackage
  isBusy: boolean
  onCreate(scenarioId: string): void
  onDelete(): void
}

/** Ein Spiel im Regal. */
export function GameCard({ stored, isBusy, onCreate, onDelete }: GameCardProps) {
  const { key, manifest, bytes } = stored
  const { title, version, license, scenarios } = manifest
  const [scenarioId, setScenarioId] = useState(scenarios[0]!.id)
  const scenario = scenarios.find(({ id }) => id === scenarioId) ?? scenarios[0]!
  return (
    <li className={`${panelStyle} flex flex-col overflow-hidden`}>
      <Cover stored={stored} />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className={`${headingStyle} text-xl leading-tight`}>{title}</h3>
          <p className="mt-1 text-sm">{playersLabel(scenario.players ?? manifest.players)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-soft">
          <LicenseTag license={license} />
          <span className="break-words">{license.holder}</span>
        </div>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-ink-soft">Szenario</span>
          <select className={`${fieldStyle} w-full`} value={scenario.id} onChange={(event) => setScenarioId(event.target.value)}>
            {scenarios.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-auto flex items-center gap-2 pt-1">
          <button type="button" className={primaryButtonStyle} disabled={isBusy} aria-label={`Tisch erstellen: ${title}`} onClick={() => onCreate(scenario.id)}>
            Tisch erstellen
          </button>
          <span className="ml-auto text-xs text-ink-soft" title={bytes > 0 ? formatBytes(bytes) : undefined}>
            {isBundled(key) ? 'Mitgeliefert' : `Version ${version}`}
          </span>
          {!isBundled(key) && (
            <button
              type="button"
              className={`${quietButtonStyle} px-1.5`}
              disabled={isBusy}
              aria-label={`${title} ${version} löschen`}
              title="Löschen"
              onClick={() => {
                if (confirm(`„${title}“ ${version} aus diesem Browser löschen? Partien damit lassen sich dann erst nach erneutem Import fortsetzen.`)) onDelete()
              }}
            >
              <Icon name="trash" />
            </button>
          )}
        </div>
      </div>
    </li>
  )
}

/** Titelbild aus dem Paket, sonst eine Fläche in einer Spielfarbe. */
function Cover({ stored }: { stored: StoredPackage }) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let isActive = true
    let created: string | null = null
    openStores()
      .then(({ packages }) => loadCover(packages, stored))
      .then((image) => {
        if (!image || !isActive) return
        created = URL.createObjectURL(image)
        setUrl(created)
      })
      .catch(() => {}) // Ohne Bild bleibt die Farbfläche.
    return () => {
      isActive = false
      if (created) URL.revokeObjectURL(created)
    }
  }, [stored])
  const color = stored.manifest.decks[0]?.back.color ?? stored.manifest.seats[0]!.color
  return (
    <div className="flex aspect-16/10 items-center justify-center border-b border-line" style={{ backgroundColor: color, color: textColorOn(color) }} aria-hidden>
      {url ? <img src={url} alt="" className="size-full object-cover" /> : <span className={`${headingStyle} text-6xl opacity-60`}>{stored.manifest.title.slice(0, 1)}</span>}
    </div>
  )
}
