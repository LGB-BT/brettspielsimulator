import { lazy, Suspense, useEffect } from 'react'
import { toSavedGame, isSandbox, useGameSession } from '../../app/game-session.ts'
import { useCurrentSession } from '../../app/hooks.ts'
import { openStores } from '../../app/stores.ts'
import { useTableSettings } from '../../app/table-settings.ts'
import { DragGhost } from '../../renderer-2d/DragGhost.tsx'
import { HandPanel } from '../../renderer-2d/HandPanel.tsx'
import { Inspector } from '../../renderer-2d/Inspector.tsx'
import { NotesLayer } from '../../renderer-2d/Notes.tsx'
import { SelectionPanel } from '../../renderer-2d/SelectionPanel.tsx'
import { TokenTray } from '../../renderer-2d/TokenTray.tsx'
import { ViewBar } from '../../renderer-2d/ViewBar.tsx'
import { Icon } from '../Icon.tsx'
import { holdsOthers } from '../leave-table.ts'
import { usePanels } from '../panels.ts'
import { quietButtonStyle } from '../styles.ts'
import { Cover } from './Cover.tsx'
import { Overview } from './Overview.tsx'
import { Scrubber } from './Scrubber.tsx'
import { SeatStrip } from './SeatStrip.tsx'
import { ToolDrawer, ToolRail } from './Tools.tsx'
import { TopBar } from './TopBar.tsx'

// Three.js und die Physik sind groß und werden erst am Tisch gebraucht.
const TableScene = lazy(() => import('../../renderer-3d/TableScene.tsx'))

/** Der Spieltisch: in der Mitte der Tisch, am Rand Papier, das sich wegklappen lässt. */
export function TableView() {
  const session = useCurrentSession()
  const { isCovered, replayRevision, seatId } = session
  const tool = usePanels((panels) => panels.tool)
  useAutoSave()
  useTurnTitle()
  useCloseWarning()
  // Die nächste Partie beginnt wieder aufgeräumt, mit dem Blick auf den ganzen Tisch.
  useEffect(
    () => () => {
      useTableSettings.getState().show('table')
      usePanels.getState().closeTool()
    },
    [],
  )
  const isReplay = replayRevision !== null
  return (
    <div className="fixed inset-0 flex flex-col gap-2 bg-room p-2">
      {isCovered ? <Cover /> : <TopBar />}
      {!isCovered && <Notice />}
      <div className="flex min-h-0 flex-1 flex-col gap-2 md:flex-row">
        {!isCovered && <OverviewSide />}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
          {/* Auf kleinen Bildschirmen stehen die Leisten neben dem Tisch statt darauf. */}
          <div className="relative flex min-h-0 flex-1 flex-col gap-2 md:block">
            {!isCovered && <ViewBar />}
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg md:absolute md:inset-0">
              <Suspense fallback={<p className="p-6 text-paper">Der Tisch wird aufgebaut …</p>}>
                <TableScene />
              </Suspense>
              {!isCovered && <NotesLayer />}
              {!isCovered && <Inspector />}
            </div>
            {!isCovered && !isReplay && <TokenTray />}
            {!isCovered && <SelectionPanel />}
          </div>
          {!isCovered && (isReplay || tool === 'history') && <Scrubber />}
          {!isCovered && isSandbox(session) && <SeatStrip />}
          {!isCovered && <HandPanel key={seatId} />}
        </div>
        {!isCovered && <ToolDrawer />}
        {!isCovered && <ToolRail />}
      </div>
      {!isCovered && <DragGhost />}
    </div>
  )
}

/** Übersicht links vom Tisch, nur auf breiten Bildschirmen. */
function OverviewSide() {
  const { isOverviewOpen, toggleOverview } = usePanels()
  return (
    <aside className={`paper hidden shrink-0 rounded-lg md:flex md:flex-col ${isOverviewOpen ? 'w-64' : 'w-11'}`} aria-label="Übersicht">
      <button
        type="button"
        className={`${quietButtonStyle} m-1 px-1.5 ${isOverviewOpen ? 'pl-2.5 font-serif text-base font-semibold' : 'h-32 flex-col'}`}
        aria-expanded={isOverviewOpen}
        onClick={toggleOverview}
      >
        <span className={isOverviewOpen ? 'mr-auto' : 'order-2 [writing-mode:vertical-rl]'}>Übersicht</span>
        <Icon name={isOverviewOpen ? 'back' : 'next'} className="size-4" />
      </button>
      {isOverviewOpen && (
        <div className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-4">
          <Overview />
        </div>
      )}
    </aside>
  )
}

function Notice() {
  const notice = useGameSession((store) => store.notice)
  if (!notice) return null
  return (
    <div role="alert" className="absolute top-20 left-1/2 z-30 flex w-max max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-lg border border-brick/50 bg-brick-light py-2 pr-2 pl-4 text-sm shadow-lg">
      {notice}
      <button type="button" className={`${quietButtonStyle} px-1.5`} aria-label="Hinweis schließen" onClick={() => useGameSession.getState().notify(null)}>
        <Icon name="close" className="size-4" />
      </button>
    </div>
  )
}

/** Zeigt den eigenen Zug auch, wenn der Tab im Hintergrund liegt. */
function useTurnTitle() {
  const { manifest, state, seatId, room } = useCurrentSession()
  const isOwnTurn = room !== null && state.table.activeSeatId === seatId
  useEffect(() => {
    const before = document.title
    document.title = `${isOwnTurn ? 'Du bist dran: ' : ''}${manifest.title}`
    return () => {
      document.title = before
    }
  }, [isOwnTurn, manifest])
}

/** Schließt jemand versehentlich den Tab mit dem Tisch, stehen alle ohne da. */
function useCloseWarning() {
  const isNeeded = holdsOthers(useCurrentSession())
  useEffect(() => {
    if (!isNeeded) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isNeeded])
}

/** Speichert die Partie nach jeder Änderung in diesem Browser. Zurückspulen ändert nichts. Gemeinsame Tische speichert der Gastgeber. */
function useAutoSave() {
  const { manifest, state, seatId, transport } = useCurrentSession()
  const isLocal = transport.kind === 'local'
  useEffect(() => {
    if (!isLocal) return
    openStores()
      .then(({ games }) => games.save(toSavedGame({ manifest, state, seatId })))
      .catch(() => useGameSession.getState().notify('Die Partie konnte nicht gespeichert werden. Beim Schließen geht sie verloren.'))
  }, [manifest, state, seatId, isLocal])
}
