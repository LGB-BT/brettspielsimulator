import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { openStores } from '../../app/stores.ts'
import { houseGameLink, houseGames, type HouseGame } from '../../house-games/catalog.ts'
import { formatBytes, isBundled, loadCover, type StoredPackage } from '../../library/index.ts'
import { textColorOn } from '../../renderer-2d/colors.ts'
import { FileButton } from '../FileButton.tsx'
import { Icon } from '../Icon.tsx'
import { playersLabel } from '../labels.ts'
import { LicenseTag } from '../LicenseTag.tsx'
import { buttonStyle, headingStyle, primaryButtonStyle, quietButtonStyle } from '../styles.ts'
import './shelf.css'

interface ShelfProps {
  packages: StoredPackage[]
  isBusy: boolean
  onCreate(key: string): void
  onDelete(stored: StoredPackage): void
  onImportZip(zip: File): void
  onImportFolder(files: File[]): void
}

type Pulled = { kind: 'house'; game: HouseGame } | { kind: 'package'; stored: StoredPackage } | { kind: 'import' }

/** Das Spieleregal. Die Schachteln stehen mit dem Rücken nach vorn, ein Klick zieht eine heraus. */
export function Shelf({ packages, isBusy, onCreate, onDelete, onImportZip, onImportFolder }: ShelfProps) {
  const [pulled, setPulled] = useState<Pulled | null>(null)
  const putBack = () => setPulled(null)
  const houseBoxes = (group: HouseGame['group']) =>
    houseGames
      .filter((game) => game.group === group)
      .map((game, index) => (
        <ShelfBox key={game.id} title={game.title} color={game.color} cover={game.cover} size={index + (group === 'own' ? 3 : 0)} isThick={group === 'own'} onPull={() => setPulled({ kind: 'house', game })} />
      ))

  return (
    <section aria-label="Spieleregal">
      <div className="cabinet">
        <Compartment label="Klassiker">{houseBoxes('classic')}</Compartment>
        <Compartment label="Unsere Spiele">{houseBoxes('own')}</Compartment>
        <Compartment label="Am 3D-Tisch" isWide={packages.length > 3}>
          {packages.map((stored, index) => (
            <PackageBox key={stored.key} stored={stored} size={index + 1} onPull={() => setPulled({ kind: 'package', stored })} />
          ))}
          <li className="shelf-place">
            <button type="button" className="shelf-gap" onClick={() => setPulled({ kind: 'import' })}>
              <span aria-hidden>+</span>
              Eigenes Spiel
            </button>
          </li>
        </Compartment>
      </div>

      {pulled?.kind === 'house' && (
        <PulledBox title={pulled.game.title} color={pulled.game.color} cover={<img src={pulled.game.cover} alt="" className="size-4/5 object-contain drop-shadow-md" />} onClose={putBack}>
          <p className="text-ink-soft">
            {pulled.game.players}, {pulled.game.duration}
          </p>
          <p>{pulled.game.tagline}</p>
          <p className="text-sm text-ink-soft">{pulled.game.modes}.</p>
          <a href={houseGameLink(pulled.game.id)} className={`${primaryButtonStyle} px-5 py-2 text-base hover:bg-felt-dark`}>
            Spielen
          </a>
        </PulledBox>
      )}
      {pulled?.kind === 'package' && (
        <PackageDetails
          stored={pulled.stored}
          isBusy={isBusy}
          onClose={putBack}
          onCreate={() => {
            putBack()
            onCreate(pulled.stored.key)
          }}
          onDelete={() => {
            putBack()
            onDelete(pulled.stored)
          }}
        />
      )}
      {pulled?.kind === 'import' && (
        <PulledBox title="Eigenes Spiel hinzufügen" onClose={putBack}>
          <p>Wähle ein Spielpaket als ZIP-Datei oder Ordner. Du kannst es auch einfach auf diese Seite ziehen.</p>
          <p className="text-sm text-ink-soft">Es bleibt in diesem Browser und wird nicht hochgeladen.</p>
          <div className="flex flex-wrap gap-2">
            <FileButton
              disabled={isBusy}
              accept=".zip"
              onSelect={([zip]) => {
                putBack()
                onImportZip(zip!)
              }}
            >
              ZIP auswählen
            </FileButton>
            <FileButton
              disabled={isBusy}
              directory
              onSelect={(files) => {
                putBack()
                onImportFolder(files)
              }}
            >
              Ordner auswählen
            </FileButton>
          </div>
        </PulledBox>
      )}
    </section>
  )
}

/** Ein Fach mit Schild an der Bodenkante. */
function Compartment({ label, isWide = false, children }: { label: string; isWide?: boolean; children: ReactNode }) {
  return (
    <div className={`compartment ${isWide ? 'compartment-wide' : ''}`}>
      <ul className="shelf-row" aria-label={label}>
        {children}
      </ul>
      <h2 className="shelf-label">{label}</h2>
    </div>
  )
}

interface ShelfBoxProps {
  title: string
  color: string
  cover: string | null
  /** Beliebige Zahl. Daraus entstehen die leicht verschiedenen Höhen. */
  size: number
  isThick?: boolean
  onPull(): void
}

const heights = ['16.5rem', '15.25rem', '17.25rem', '16rem']

/** Schachtel im Regal: vorn der Rücken, an der Seite der Deckel. */
function ShelfBox({ title, color, cover, size, isThick = false, onPull }: ShelfBoxProps) {
  const look = { '--box': color, '--box-ink': textColorOn(color), '--box-height': heights[size % heights.length], '--box-width': isThick ? '5.5rem' : '4.25rem' } as CSSProperties
  return (
    <li className="shelf-place">
      <button type="button" className="shelf-box" style={look} aria-haspopup="dialog" onClick={onPull}>
        <span className="shelf-box-body">
          <span className="shelf-box-spine">
            <span className="shelf-box-title">{title}</span>
            <span className="shelf-box-badge">{cover && <img src={cover} alt="" />}</span>
          </span>
          <span className="shelf-box-lid" aria-hidden>
            {cover ? <img src={cover} alt="" /> : title.slice(0, 1)}
          </span>
        </span>
      </button>
    </li>
  )
}

const packageColor = ({ manifest }: StoredPackage) => manifest.decks[0]?.back.color ?? manifest.seats[0]!.color

function PackageBox({ stored, size, onPull }: { stored: StoredPackage; size: number; onPull(): void }) {
  return <ShelfBox title={stored.manifest.title} color={packageColor(stored)} cover={useCover(stored)} size={size} onPull={onPull} />
}

function PackageDetails({ stored, isBusy, onClose, onCreate, onDelete }: { stored: StoredPackage; isBusy: boolean; onClose(): void; onCreate(): void; onDelete(): void }) {
  const { key, manifest, bytes } = stored
  const { title, version, license, players, scenarios, description } = manifest
  const cover = useCover(stored)
  return (
    <PulledBox title={title} color={packageColor(stored)} cover={cover && <img src={cover} alt="" className="size-full object-cover" />} onClose={onClose}>
      <p className="text-ink-soft">
        {playersLabel(players)}, {scenarios.length === 1 ? '1 Szenario' : `${scenarios.length} Szenarien`}
      </p>
      {description && <p className="line-clamp-5">{description.split('\n')[0]}</p>}
      <p className="text-sm text-ink-soft">Freier 3D-Tisch ohne Regelprüfung: allein, reihum oder live</p>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-soft">
        <LicenseTag license={license} />
        <span className="break-words">{license.holder}</span>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className={`${primaryButtonStyle} px-5 py-2 text-base`} disabled={isBusy} onClick={onCreate}>
          Tisch erstellen
        </button>
        {!isBundled(key) && (
          <button
            type="button"
            className={quietButtonStyle}
            disabled={isBusy}
            title={bytes > 0 ? formatBytes(bytes) : undefined}
            onClick={() => {
              if (confirm(`„${title}“ ${version} aus diesem Browser löschen? Partien damit lassen sich dann erst nach erneutem Import fortsetzen.`)) onDelete()
            }}
          >
            <Icon name="trash" />
            Löschen
          </button>
        )}
      </div>
    </PulledBox>
  )
}

interface PulledBoxProps {
  title: string
  color?: string
  cover?: ReactNode
  onClose(): void
  children: ReactNode
}

/** Die herausgezogene Schachtel mit Deckel und Rückseitentext. */
function PulledBox({ title, color, cover, onClose, children }: PulledBoxProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => dialog.current?.showModal(), [])
  return (
    <dialog
      ref={dialog}
      className="pulled"
      aria-labelledby="pulled-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close() // Klick neben die Schachtel
      }}
    >
      <div className={`pulled-content ${color === undefined ? '' : 'pulled-with-lid'}`}>
        {color !== undefined && (
          <div className="pulled-lid" style={{ backgroundColor: color, color: textColorOn(color) }} aria-hidden>
            {cover || <span className={`${headingStyle} text-7xl opacity-60`}>{title.slice(0, 1)}</span>}
          </div>
        )}
        <div className="flex min-w-0 flex-col items-start gap-3 p-6">
          <h2 id="pulled-title" className={`${headingStyle} text-2xl hyphens-auto break-words`}>
            {title}
          </h2>
          {children}
          <button type="button" className={`${buttonStyle} mt-auto`} onClick={() => dialog.current?.close()}>
            Zurück ins Regal
          </button>
        </div>
      </div>
    </dialog>
  )
}

/** Titelbild aus dem Paket. null, solange es lädt oder wenn es keines gibt. */
function useCover(stored: StoredPackage): string | null {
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
      .catch(() => {}) // Ohne Bild bleibt die Schachtel einfarbig.
    return () => {
      isActive = false
      if (created) URL.revokeObjectURL(created)
    }
  }, [stored])
  return url
}
