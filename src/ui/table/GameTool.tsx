import { useState } from 'react'
import { createBackup } from '../../app/backup.ts'
import { useGameSession } from '../../app/game-session.ts'
import { useCurrentSession } from '../../app/hooks.ts'
import { find, type Issue } from '../../engine/index.ts'
import { describeError } from '../describe-error.ts'
import { FileButton } from '../FileButton.tsx'
import { Icon } from '../Icon.tsx'
import { modeNames } from '../labels.ts'
import { LicenseTag } from '../LicenseTag.tsx'
import { downloadFile, openBackup } from '../open-backup.ts'
import { buttonStyle, headingStyle } from '../styles.ts'

/** Sichern, laden, beenden und Angaben zum Spiel. */
export function GameTool() {
  const session = useCurrentSession()
  const { manifest, state } = session
  const { table } = state
  const { room } = session
  const [issues, setIssues] = useState<Issue[]>([])

  const save = () => {
    const { name, text } = createBackup(session)
    downloadFile(name, text)
  }
  const load = async (file: File) => {
    setIssues([])
    try {
      await openBackup(file)
    } catch (error) {
      setIssues(describeError(error))
    }
  }
  return (
    <div className="space-y-5 text-sm">
      {!room && (
        <section className="space-y-2">
          <h3 className={`${headingStyle} text-base`}>Sicherung</h3>
          <p>Die Partie wird laufend in diesem Browser gespeichert. Als Datei kannst du sie aufheben oder an einem anderen Gerät öffnen.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonStyle} onClick={save}>
              <Icon name="file" className="size-4" />
              Als Datei sichern
            </button>
            <FileButton accept=".json,application/json" onSelect={([file]) => void load(file!)}>
              Aus Datei laden
            </FileButton>
          </div>
          <p className="text-ink-soft">Die Datei enthält auch alle verdeckten Karten, Namen und Notizen. Wer mitspielt, sollte sie nicht öffnen.</p>
          {issues.length > 0 && (
            <ul role="alert" className="space-y-1 rounded-md border border-brick/50 bg-brick-light p-3">
              {issues.map(({ path, message }, i) => (
                <li key={i} className="break-words">
                  {path && <code className="text-xs">{path}: </code>}
                  {message}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {room && (
        <section className="space-y-2">
          <h3 className={`${headingStyle} text-base`}>Live-Runde</h3>
          {room.isHost ? (
            <p>Der Tisch liegt in deinem Browser, jeder Zug wird dort gespeichert. Schließt du die Seite, pausiert die Runde. Öffnest du sie wieder, geht es mit demselben Link weiter.</p>
          ) : (
            <p>Dein Platz bleibt dir erhalten. Du kannst die Seite schließen und später über den Link oder die Startseite zurückkommen, sobald der Tisch geöffnet ist.</p>
          )}
        </section>
      )}

      <section className="space-y-2 border-t border-line pt-4">
        <h3 className={`${headingStyle} text-base`}>Spiel</h3>
        <p>
          {manifest.title}, Version {manifest.version}
          <br />
          {find(manifest.scenarios, table.scenarioId, 'Szenario').name}, {modeNames[room ? 'live' : table.mode === 'sandbox' ? 'sandbox' : 'local']}
        </p>
        <p className="flex flex-wrap items-center gap-2">
          <LicenseTag license={manifest.license} />
          {manifest.license.holder}
        </p>
      </section>

      {table.status === 'running' && session.replayRevision === null && (
        <section className="border-t border-line pt-4">
          <button
            type="button"
            className={buttonStyle}
            onClick={() => {
              if (confirm('Partie für alle beenden?')) useGameSession.getState().dispatch({ type: 'FINISH_GAME' })
            }}
          >
            Partie beenden
          </button>
        </section>
      )}
    </div>
  )
}
