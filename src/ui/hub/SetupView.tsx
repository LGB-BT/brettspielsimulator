import { useState, type FormEvent } from 'react'
import { useGameSession } from '../../app/game-session.ts'
import { createLiveTable } from '../../app/live-tables.ts'
import type { TableState } from '../../engine/index.ts'
import type { GamePackage } from '../../library/index.ts'
import { describeError } from '../describe-error.ts'
import { Icon } from '../Icon.tsx'
import { playersLabel } from '../labels.ts'
import { useRoute } from '../route.ts'
import { buttonStyle, fieldStyle, headingStyle, panelStyle, primaryButtonStyle } from '../styles.ts'
import { NameField, SeatDot } from './LiveTableView.tsx'

type Mode = Exclude<TableState['mode'], 'async'>

const modeGroups: { title: string; modes: { id: Mode; name: string; description: string }[] }[] = [
  {
    title: 'An diesem Gerät',
    modes: [
      { id: 'local', name: 'Reihum spielen', description: 'Ihr gebt das Gerät weiter. Vor jedem Wechsel verdeckt ein Sichtschutz Hände und Rollen.' },
      { id: 'sandbox', name: 'Testtisch', description: 'Du sitzt auf allen Plätzen und siehst jede Hand und Rolle. Gut, um eigene Spiele auszuprobieren.' },
    ],
  },
  {
    title: 'Auf mehreren Geräten',
    modes: [
      { id: 'live', name: 'Live-Runde', description: 'Alle treten per Link oder Raumcode bei. Der Tisch liegt in deinem Browser und ist da, solange du ihn offen hast.' },
    ],
  },
]

interface SetupViewProps {
  gamePackage: GamePackage
  scenarioId: string
  onClose(): void
}

/** Tisch erstellen: Szenario, Art der Runde und Plätze. */
export function SetupView({ gamePackage, scenarioId: firstScenarioId, onClose }: SetupViewProps) {
  const { manifest } = gamePackage
  const [scenarioId, setScenarioId] = useState(firstScenarioId)
  const [mode, setMode] = useState<Mode>('local')
  const [names, setNames] = useState<Record<string, string>>({})
  const range = manifest.scenarios.find(({ id }) => id === scenarioId)!.players ?? manifest.players
  const [testSeats, setTestSeats] = useState(() => manifest.seats.slice(0, range.min).map(({ id }) => id))
  const [ownName, setOwnName] = useState('')
  const [ownSeatId, setOwnSeatId] = useState(manifest.seats[0]!.id)
  const [error, setError] = useState<string | null>(null)
  const [isBusy, setBusy] = useState(false)

  const players =
    mode === 'sandbox'
      ? manifest.seats.filter(({ id }) => testSeats.includes(id)).map(({ id, name }) => ({ seatId: id, displayName: name.slice(0, 40) }))
      : manifest.seats.map(({ id }) => ({ seatId: id, displayName: (names[id] ?? '').trim() })).filter(({ displayName }) => displayName !== '')
  const isLive = mode === 'live'
  const isComplete = isLive ? ownName.trim() !== '' : players.length >= range.min && players.length <= range.max

  async function start(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (isLive) useRoute.getState().openTable(await createLiveTable(manifest, scenarioId, ownSeatId, ownName))
      else useGameSession.getState().start(gamePackage, scenarioId, players, mode)
      onClose()
    } catch (cause) {
      setError(describeError(cause)[0]!.message)
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <button type="button" className={buttonStyle} onClick={onClose}>
        <Icon name="back" />
        Bibliothek
      </button>
      <form onSubmit={(event) => void start(event)} className={`${panelStyle} mt-5 space-y-8 p-6 sm:p-8`}>
        <h1 className={`${headingStyle} text-3xl`}>{manifest.title}</h1>

        <fieldset className="space-y-2">
          <legend className={`${headingStyle} mb-2 text-xl`}>Szenario</legend>
          {manifest.scenarios.map(({ id, name, description }) => (
            <Choice key={id} group="scenario" name={name} description={description} isChecked={id === scenarioId} onSelect={() => setScenarioId(id)} />
          ))}
        </fieldset>

        <fieldset>
          <legend className={`${headingStyle} mb-2 text-xl`}>Wie spielt ihr?</legend>
          <div className="space-y-4">
            {modeGroups.map(({ title, modes }) => (
              <div key={title} className="space-y-2">
                <p className="text-sm text-ink-soft">{title}</p>
                {modes.map(({ id, name, description }) => (
                  <Choice key={id} group="mode" name={name} description={description} isChecked={id === mode} onSelect={() => setMode(id)} />
                ))}
              </div>
            ))}
          </div>
        </fieldset>

        {isLive && (
          <>
            <NameField value={ownName} onChange={setOwnName} />
            <fieldset className="space-y-2">
              <legend className={`${headingStyle} mb-2 text-xl`}>Dein Platz</legend>
              <div className="flex flex-wrap gap-2">
                {manifest.seats.map(({ id, name, color }) => (
                  <label key={id} className="flex cursor-pointer items-center gap-2 rounded-md border border-line bg-paper-light px-3 py-2 has-checked:border-felt has-checked:bg-felt-light">
                    <input type="radio" name="seat" className="size-4" checked={id === ownSeatId} onChange={() => setOwnSeatId(id)} />
                    <SeatDot color={color} />
                    {name}
                  </label>
                ))}
              </div>
              <p className="text-sm text-ink-soft">{playersLabel(range)}. Die anderen lädst du im nächsten Schritt ein.</p>
            </fieldset>
          </>
        )}

        {!isLive && (
          <fieldset className="space-y-3">
            <legend className={`${headingStyle} text-xl`}>{mode === 'sandbox' ? 'Welche Plätze sind besetzt?' : 'Wer sitzt am Tisch?'}</legend>
            <p className="text-sm text-ink-soft">
              {playersLabel(range)}. {mode === 'local' && 'Ein Spitzname genügt, freie Plätze bleiben leer.'}
            </p>
            {manifest.seats.map(({ id, name, color }) => (
              <label key={id} className="flex items-center gap-3">
                {mode === 'sandbox' && (
                  <input
                    type="checkbox"
                    className="size-4"
                    checked={testSeats.includes(id)}
                    onChange={(event) => setTestSeats(event.target.checked ? [...testSeats, id] : testSeats.filter((other) => other !== id))}
                  />
                )}
                <SeatDot color={color} />
                <span className="w-24 truncate">{name}</span>
                {mode === 'local' && (
                  <input
                    type="text"
                    maxLength={40}
                    autoComplete="off"
                    placeholder="Name"
                    className={`${fieldStyle} min-w-0 flex-1`}
                    value={names[id] ?? ''}
                    onChange={(event) => setNames({ ...names, [id]: event.target.value })}
                  />
                )}
              </label>
            ))}
          </fieldset>
        )}

        {error && (
          <p role="alert" className="rounded-md border border-brick/50 bg-brick-light p-3">
            {error}
          </p>
        )}
        <button type="submit" className={`${primaryButtonStyle} px-5 py-2 text-base`} disabled={!isComplete || isBusy}>
          {isLive ? 'Tisch erstellen' : 'Partie beginnen'}
        </button>
      </form>
    </main>
  )
}

interface ChoiceProps {
  group: string
  name: string
  description: string | undefined
  isChecked: boolean
  onSelect(): void
}

function Choice({ group, name, description, isChecked, onSelect }: ChoiceProps) {
  return (
    <label className="flex cursor-pointer gap-3 rounded-md border border-line bg-paper-light p-3 has-checked:border-felt has-checked:bg-felt-light">
      <input type="radio" name={group} className="mt-1 size-4 shrink-0" checked={isChecked} onChange={onSelect} />
      <span>
        <span className="block font-medium">{name}</span>
        {description && <span className="text-sm text-ink-soft">{description}</span>}
      </span>
    </label>
  )
}
