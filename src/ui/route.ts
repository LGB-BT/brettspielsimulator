import { create } from 'zustand'
import { codeInHash, inviteHash } from '../net/index.ts'

interface Route {
  /** Raumcode aus der Adresszeile. Nach dem Neuladen geht es dort weiter. */
  code: string | null
  openTable(code: string): void
  closeTable(): void
}

export const useRoute = create<Route>()((set) => ({
  code: codeInHash(location.hash),
  openTable(code) {
    history.pushState(null, '', inviteHash(code))
    set({ code })
  },
  closeTable() {
    history.pushState(null, '', location.pathname + location.search)
    set({ code: null })
  },
}))

// Zurück und Vor im Browser, oder ein Link, der in dieselbe Seite eingefügt wird.
const readAddress = () => useRoute.setState({ code: codeInHash(location.hash) })
window.addEventListener('hashchange', readAddress)
window.addEventListener('popstate', readAddress)
