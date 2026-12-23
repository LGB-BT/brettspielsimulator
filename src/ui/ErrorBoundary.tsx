import { Component, type ReactNode } from 'react'
import { buttonStyle, headingStyle, panelStyle } from './styles.ts'

/** Fängt Anzeigefehler am Tisch ab. Die Partie ist gespeichert und bleibt in der Bibliothek. */
export class ErrorBoundary extends Component<{ children: ReactNode; onLeave(): void }, { error: Error | null }> {
  override state: { error: Error | null } = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  override render() {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <main className="flex min-h-dvh items-center justify-center p-6">
        <div role="alert" className={`${panelStyle} max-w-md space-y-3 p-6`}>
          <h1 className={`${headingStyle} text-xl`}>Der Tisch lässt sich nicht anzeigen</h1>
          <p className="break-words">{error.message}</p>
          <p className="text-sm text-ink-soft">Der letzte Stand ist gespeichert und lässt sich von der Startseite aus wieder öffnen.</p>
          <button type="button" className={buttonStyle} onClick={this.props.onLeave}>
            Zur Bibliothek
          </button>
        </div>
      </main>
    )
  }
}
