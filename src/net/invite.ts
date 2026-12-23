/** Ohne Zeichen, die sich leicht verwechseln lassen. */
const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const pattern = new RegExp(`^[${letters}]{8}$`)

/** Raumcode: 8 Zeichen, rund 40 Bit Zufall. Erraten müsste man ihn, während der Tisch geöffnet ist. */
export function createCode(): string {
  let code = ''
  while (code.length < 8) {
    // Zu große Werte verwerfen, damit jedes Zeichen gleich wahrscheinlich ist.
    for (const byte of crypto.getRandomValues(new Uint8Array(16))) if (byte < 248 && code.length < 8) code += letters[byte % letters.length]
  }
  return code
}

/** Lesbar in zwei Hälften: K7PM-3XQR */
export const formatCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`

/** Der Code steht hinter dem #. Diesen Teil schickt der Browser nie an den Webserver. */
export const inviteHash = (code: string) => `#tisch=${formatCode(code)}`

export const inviteLink = (code: string, page: string = location.href) => page.replace(/[?#].*$/s, '') + inviteHash(code)

/** Tisch aus der Adresszeile. */
export function codeInHash(hash: string): string | null {
  const [, code] = /^#tisch=(.+)$/.exec(hash) ?? []
  return code === undefined ? null : normalize(code)
}

/** Liest, was jemand eingetippt oder eingefügt hat: einen Link oder nur den Code. */
export function parseCode(text: string): string | null {
  const [, linked] = /#tisch=([^&\s]+)/.exec(text) ?? []
  return normalize(linked ?? text)
}

function normalize(text: string): string | null {
  const code = text.toUpperCase().replace(/[\s-]/g, '')
  return pattern.test(code) ? code : null
}
