import { useEffect, useState } from 'react'
import { useGameSession } from '../app/game-session.ts'
import type { GamePackage } from '../library/index.ts'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { Hub } from './hub/Hub.tsx'
import { LiveTableView } from './hub/LiveTableView.tsx'
import { SetupView } from './hub/SetupView.tsx'
import { useRoute } from './route.ts'
import { TableView } from './table/TableView.tsx'

export function App() {
  const tableId = useGameSession((store) => store.session?.state.table.tableId)
  const { code, closeTable } = useRoute()
  const [selected, setSelected] = useState<{ gamePackage: GamePackage; scenarioId: string } | null>(null)

  // Zurück im Browser oder ein anderer Link verlassen den Tisch.
  useEffect(() => {
    const { session, leave } = useGameSession.getState()
    if (session && (session.room?.code ?? null) !== code) leave()
  }, [code])
  // Wer einen gemeinsamen Tisch verlässt, soll beim Neuladen nicht wieder dort landen.
  useEffect(
    () =>
      useGameSession.subscribe(({ session }, before) => {
        const left = before.session?.room?.code
        if (!session && left !== undefined && left === useRoute.getState().code) closeTable()
      }),
    [closeTable],
  )

  if (tableId !== undefined) {
    return (
      <ErrorBoundary key={tableId} onLeave={useGameSession.getState().leave}>
        <TableView />
      </ErrorBoundary>
    )
  }
  if (code) return <LiveTableView key={code} code={code} onClose={closeTable} />
  if (selected) return <SetupView {...selected} onClose={() => setSelected(null)} />
  return <Hub onCreate={(gamePackage, scenarioId) => setSelected({ gamePackage, scenarioId })} />
}
