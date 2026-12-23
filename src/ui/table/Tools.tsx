import { useGameSession } from '../../app/game-session.ts'
import { useCurrentSession } from '../../app/hooks.ts'
import { Icon } from '../Icon.tsx'
import { usePanels, type Tool } from '../panels.ts'
import { headingStyle, quietButtonStyle } from '../styles.ts'
import { GameTool } from './GameTool.tsx'
import { HistoryTool } from './HistoryTool.tsx'
import { Overview } from './Overview.tsx'
import { SeatsTool } from './SeatsTool.tsx'

const tools: { id: Tool; name: string }[] = [
  { id: 'overview', name: 'Übersicht' },
  { id: 'seats', name: 'Plätze' },
  { id: 'history', name: 'Verlauf' },
  { id: 'rules', name: 'Regeln' },
  { id: 'game', name: 'Partie' },
]

/** Schmale Leiste mit den Werkzeugen: rechts am Rand, auf schmalen Bildschirmen unten. */
export function ToolRail() {
  const { tool, toggleTool } = usePanels()
  return (
    <nav aria-label="Werkzeuge" className="paper flex shrink-0 justify-around gap-0.5 rounded-lg p-1 md:w-17 md:flex-col md:justify-start">
      {tools.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          aria-expanded={tool === id}
          className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-md px-1 py-2 text-xs hover:bg-paper-deep max-md:flex-1 max-md:py-1 ${id === 'overview' ? 'md:hidden' : ''} ${tool === id ? 'bg-paper-deep font-medium' : ''}`}
          onClick={() => {
            useGameSession.getState().select(null)
            toggleTool(id)
          }}
        >
          <Icon name={id} className="size-5" />
          {name}
        </button>
      ))}
    </nav>
  )
}

/** Geöffnetes Werkzeug: Seitenleiste oder, auf schmalen Bildschirmen, ein Blatt über dem Tisch. */
export function ToolDrawer() {
  const { tool, closeTool } = usePanels()
  const open = tools.find(({ id }) => id === tool)
  if (!open) return null
  return (
    <aside
      aria-label={open.name}
      className={`paper flex min-h-0 flex-col rounded-lg max-md:fixed max-md:inset-x-2 max-md:bottom-16 max-md:z-30 max-md:max-h-[60dvh] md:w-76 md:shrink-0 ${open.id === 'overview' ? 'md:hidden' : ''}`}
    >
      <div className="flex items-center justify-between p-1 pl-4">
        <h2 className={`${headingStyle} text-lg`}>{open.name}</h2>
        <button type="button" className={`${quietButtonStyle} px-1.5`} aria-label={`${open.name} einklappen`} title="Einklappen" onClick={closeTool}>
          <Icon name="close" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-1 pb-4">
        {open.id === 'overview' && <Overview />}
        {open.id === 'seats' && <SeatsTool />}
        {open.id === 'history' && <HistoryTool />}
        {open.id === 'rules' && <Rules />}
        {open.id === 'game' && <GameTool />}
      </div>
    </aside>
  )
}

function Rules() {
  const { description } = useCurrentSession().manifest
  return <p className="text-sm leading-relaxed whitespace-pre-line">{description ?? 'Dieses Spiel bringt keine Regeln mit.'}</p>
}
