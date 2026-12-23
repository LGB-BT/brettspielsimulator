import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate'

/** Alles, was sich aus dem Raumcode ergibt. Wer den Code nicht kennt, findet den Tisch nicht und kann nichts mitlesen. */
export interface RoomKey {
  /** Kennung des Tischs beim Vermittlungsdienst. Verrät den Code nicht. */
  peerId: string
  /** Kennung des Tischs auf dem Umweg über MQTT. */
  topic: string
  key: CryptoKey
}

/** Größte Nachricht nach dem Entpacken. Eine lange Partie braucht etwa ein Hundertstel davon. */
const maxPlainBytes = 32_000_000
const iterations = 300_000

export async function deriveRoom(code: string): Promise<RoomKey> {
  const secret = await crypto.subtle.importKey('raw', strToU8(code), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: strToU8('brettspielsimulator/1'), iterations }, secret, 512)
  const key = await crypto.subtle.importKey('raw', bits.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt'])
  return { peerId: `bss-${toHex(new Uint8Array(bits, 0, 16))}`, topic: `bss/${toHex(new Uint8Array(bits, 16, 16))}`, key }
}

export const toHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

/** Gepackt und verschlüsselt: 12 Byte Startwert, dann Länge und Inhalt. */
export async function seal(key: CryptoKey, message: unknown): Promise<Uint8Array<ArrayBuffer>> {
  const plain = strToU8(JSON.stringify(message))
  const packed = deflateSync(plain)
  const body = new Uint8Array(4 + packed.length)
  new DataView(body.buffer).setUint32(0, plain.length)
  body.set(packed, 4)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, body)
  const result = new Uint8Array(12 + sealed.byteLength)
  result.set(iv)
  result.set(new Uint8Array(sealed), 12)
  return result
}

/** Wirft, wenn die Nachricht nicht mit diesem Schlüssel entstanden ist. */
export async function unseal(key: CryptoKey, bytes: Uint8Array): Promise<unknown> {
  const copy = new Uint8Array(bytes)
  const body = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: copy.subarray(0, 12) }, key, copy.subarray(12)))
  const size = new DataView(body.buffer).getUint32(0)
  if (size > maxPlainBytes) throw new RangeError('Nachricht zu groß.')
  return JSON.parse(strFromU8(inflateSync(body.subarray(4), { out: new Uint8Array(size) })))
}
