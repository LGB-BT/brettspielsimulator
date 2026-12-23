import type { LiveTableRecord } from '../../library/index.ts'
import { formatCode } from '../../net/index.ts'
import { CopyLink } from '../CopyLink.tsx'
import { Icon } from '../Icon.tsx'
import { useRoute } from '../route.ts'
import { headingStyle, panelStyle, primaryButtonStyle, quietButtonStyle, turnBadgeStyle } from '../styles.ts'

const dateFormat = new Intl.DateTimeFormat('de', { dateStyle: 'medium', timeStyle: 'short' })

interface LiveTablesProps {
  tables: LiveTableRecord[]
  onDelete(table: LiveTableRecord): void
}

/** Gemeinsame Tische dieses Browsers: selbst erstellte und solche, an denen man einen Platz hat. */
export function LiveTables({ tables, onDelete }: LiveTablesProps) {
  const openTable = useRoute((route) => route.openTable)
  return (
    <section aria-labelledby="live">
      <h2 id="live" className={`${headingStyle} mb-4 text-2xl`}>
        Live-Runden
      </h2>
      <ul className={`${panelStyle} divide-y divide-line`}>
        {tables.map((table) => {
          const { code, updatedAt } = table
          const { title, scenarioName, company, status, isOwnTurn } = describe(table)
          const isHosted = table.kind === 'hosted'
          return (
            <li key={code} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <div className="min-w-52 flex-1">
                <h3 className={`${headingStyle} text-lg leading-tight`}>{title}</h3>
                <p className="text-sm text-ink-soft">
                  {scenarioName}, {company}, Raumcode {formatCode(code)}
                </p>
              </div>
              <p className="text-sm">
                {isOwnTurn ? <span className={turnBadgeStyle}>Du bist dran</span> : status}
                <span className="mt-0.5 block text-ink-soft">{dateFormat.format(new Date(updatedAt))}</span>
              </p>
              <div className="flex gap-1">
                {isHosted && <CopyLink code={code} className={quietButtonStyle} />}
                <button type="button" className={primaryButtonStyle} aria-label={`Live-Runde ${title}, ${scenarioName} öffnen`} onClick={() => openTable(code)}>
                  Öffnen
                </button>
                <button
                  type="button"
                  className={`${quietButtonStyle} px-1.5`}
                  aria-label={`Live-Runde ${title}, ${scenarioName} löschen`}
                  title="Löschen"
                  onClick={() => {
                    const question = isHosted
                      ? `Den Tisch „${title}“ löschen? Er liegt nur in diesem Browser und ist danach für alle weg.`
                      : `Den Tisch „${title}“ aus der Liste nehmen? Deinen Platz bekommst du danach nur zurück, wenn ihn ${table.hostName} freigibt.`
                    if (confirm(question)) onDelete(table)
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

function describe(table: LiveTableRecord): { title: string; scenarioName: string; company: string; status: string; isOwnTurn: boolean } {
  if (table.kind === 'visited') {
    const { title, scenarioName, hostName } = table
    return { title, scenarioName, company: `bei ${hostName}`, status: 'Zuletzt dabei', isOwnTurn: false }
  }
  const { manifest, scenarioId, members, hostSeatId, state } = table
  const others = members.filter(({ seatId }) => seatId !== hostSeatId).map(({ displayName }) => displayName)
  const active = members.find(({ seatId }) => seatId === state?.table.activeSeatId)?.displayName ?? 'ein freier Platz'
  return {
    title: manifest.title,
    scenarioName: manifest.scenarios.find(({ id }) => id === scenarioId)?.name ?? '',
    company: `mit ${others.join(', ') || 'noch niemandem'}`,
    status: !state ? 'Noch nicht begonnen' : state.table.status === 'finished' ? 'Beendet' : `Runde ${state.table.roundNumber}, ${active} ist am Zug`,
    isOwnTurn: state?.table.activeSeatId === hostSeatId,
  }
}
