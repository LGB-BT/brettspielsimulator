/* Seite der eingebauten Spiele: spielen.html#muehle, #schattenwacht … oder #partie=P-K7PM-3XQR.
   Alles hier ist eigener Programmcode. Spielpakete kommen auf diese Seite nicht. */
import './fonts.css'
import './classics/style.css'
import { houseGames } from './catalog.ts'
import { openClassic, openLiveMatch } from './classics/ui.js'
import { parseMatchCode } from './classics/match-code.ts'
import { esc, store, toast } from './page.js'

const app = document.getElementById('app')
const goHome = () => location.assign('./')

/** Jedes Spiel liefert open(app) und leave(). Die beiden großen laden erst, wenn jemand sie öffnet. */
const own = {
  schattenwacht: async () => {
    await import('./schattenwacht/style.css')
    return (await import('./schattenwacht/ui.js')).SWUI
  },
  haldenhelden: async () => (await import('./haldenhelden/game.js')).Haldenhelden,
}

let leave = () => {}
let visit = 0

async function route() {
  leave()
  leave = () => {}
  const current = ++visit
  app.replaceChildren()
  window.scrollTo(0, 0)
  const code = parseMatchCode(location.hash)
  const id = location.hash.slice(1)
  const game = houseGames.find((entry) => entry.id === id)
  if (code) {
    leave = openLiveMatch(app, code)
    return
  }
  if (!game) return location.replace('./')
  document.title = `${game.title} · Brettspielsimulator`
  if (game.group === 'classic') {
    leave = openClassic(app, id)
    return
  }
  app.innerHTML = `<p class="wrap note loading">${esc(game.title)} wird geladen …</p>`
  try {
    const ui = await own[id]()
    if (current !== visit) return
    // Eigenes Element, weil beide Spiele ihre Ereignisse daran binden.
    const root = document.createElement('div')
    app.replaceChildren(root)
    ui.init({ esc, toast, store: (name, value) => store(`${id}-${name}`, value), home: goHome, isOpen: () => current === visit })
    ui.open(root)
    leave = () => ui.leave()
  } catch (error) {
    console.error(error)
    if (current === visit) app.innerHTML = `<p class="wrap note loading">${esc(game.title)} konnte nicht geladen werden. Lade die Seite neu.</p>`
  }
}

window.addEventListener('hashchange', route)
void route()
