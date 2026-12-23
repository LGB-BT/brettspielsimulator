/* Kleine Helfer für alle eingebauten Spiele. */
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/** Macht Text für innerHTML harmlos. */
export const esc = (text) => String(text ?? '').replace(/[&<>"']/g, (sign) => entities[sign])

/** Liest oder schreibt im Speicher dieses Browsers. Ist er gesperrt, spielt man ohne Speichern weiter. */
export function store(name, value) {
  const key = `bss-${name}`
  try {
    if (value === undefined) return JSON.parse(localStorage.getItem(key))
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Gesperrt oder voll.
  }
  return null
}

let timer
export function toast(message) {
  let box = document.querySelector('.toast')
  if (!box) {
    box = document.createElement('div')
    box.className = 'toast'
    box.setAttribute('role', 'status')
    document.body.appendChild(box)
  }
  box.textContent = message
  box.hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => (box.hidden = true), 2800)
}
