import { createCode, formatCode, parseCode } from '../../net/invite.ts'

// Das P unterscheidet Partien der Klassiker von Tischen, damit ein Eingabefeld für beide genügt.

/** Code einer Live-Partie: P und 8 Zeichen Zufall. */
export const createMatchCode = () => `P${createCode()}`

/** Lesbar: P-K7PM-3XQR */
export const formatMatchCode = (code: string) => `P-${formatCode(code.slice(1))}`

/** Wie beim Tisch hinter dem #, der Webserver bekommt ihn also nie. */
export const matchHash = (code: string) => `#partie=${formatMatchCode(code)}`

/** Liest einen Link oder einen eingetippten Code. */
export function parseMatchCode(text: string): string | null {
  const [, linked] = /#partie=([^&\s]+)/.exec(text) ?? []
  const [, code] = /^P-?(.+)$/i.exec((linked ?? text).trim()) ?? []
  const room = code === undefined || code.replace(/[\s-]/g, '').length !== 8 ? null : parseCode(code)
  return room === null ? null : `P${room}`
}
