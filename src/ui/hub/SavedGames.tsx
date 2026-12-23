import type { SavedGame } from '../../library/index.ts'
import { Icon } from '../Icon.tsx'
import { modeNames } from '../labels.ts'
import { headingStyle, panelStyle, primaryButtonStyle, quietButtonStyle } from '../styles.ts'

interface SavedGamesProps {
  games: SavedGame[]
  isBusy: boolean
  onResume(game: SavedGame): void
  onDelete(game: SavedGame): void
}

const dateFormat = new Intl.DateTimeFormat('de', { dateStyle: 'medium', timeStyle: 'short' })

export function SavedGames({ games, isBusy, onResume, onDelete }: SavedGamesProps) {
  return (
    <section aria-labelledby="saved">
      <h2 id="saved" className={`${headingStyle} mb-4 text-2xl`}>
        Weiterspielen
      </h2>
      <ul className={`${panelStyle} divide-y divide-line`}>
        {games.map((game) => {
          const { tableId, title, scenarioName, updatedAt, state } = game
          const { status, roundNumber, activeSeatId, mode, seats } = state.table
          const active = activeSeatId === null ? null : seats[activeSeatId]?.displayName
          return (
            <li key={tableId} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <div className="min-w-52 flex-1">
                <h3 className={`${headingStyle} text-lg leading-tight`}>{title}</h3>
                <p className="text-sm text-ink-soft">
                  {scenarioName}, {modeNames[mode === 'sandbox' ? 'sandbox' : 'local']}
                </p>
              </div>
              <p className="text-sm">
                {status === 'finished' ? 'Beendet' : `Runde ${roundNumber}${active ? `, ${active} ist am Zug` : ''}`}
                <span className="block text-ink-soft">{dateFormat.format(new Date(updatedAt))}</span>
              </p>
              <div className="flex gap-1">
                <button type="button" className={primaryButtonStyle} disabled={isBusy} aria-label={`${title}, ${scenarioName} fortsetzen`} onClick={() => onResume(game)}>
                  Fortsetzen
                </button>
                <button
                  type="button"
                  className={`${quietButtonStyle} px-1.5`}
                  disabled={isBusy}
                  aria-label={`Partie ${title}, ${scenarioName} löschen`}
                  title="Löschen"
                  onClick={() => {
                    if (confirm(`Diese Partie von „${title}“ löschen?`)) onDelete(game)
                  }}
                >
                  <Icon name="trash" />
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
