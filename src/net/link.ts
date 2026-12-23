import { seal, unseal } from './room-key.ts'

export interface LinkHandler {
  onMessage(message: unknown): void
  onClose(): void
}

/** Strecke zwischen zwei Browsern. Nachrichten kommen vollständig und in Reihenfolge an, sonst endet die Strecke. */
export interface Link {
  /** Läuft über einen fremden Server und soll deshalb sparsam genutzt werden. */
  readonly isRelayed: boolean
  /** Einmal aufrufen. Vorher Empfangenes wird nachgereicht. */
  listen(handler: LinkHandler): void
  send(message: unknown): void
  close(): void
}

/** Warum gerade keine Verbindung zustande kommt. */
export type ConnectProblem =
  /** Niemand hat den Tisch geöffnet. */
  | 'missing'
  /** Der Vermittlungsdienst ist nicht erreichbar. */
  | 'offline'
  /** Der Tisch ist da, aber das Netz lässt keine Verbindung zu. */
  | 'blocked'

export interface Network {
  /** Macht einen Tisch erreichbar, bis die zurückgegebene Funktion aufgerufen wird. */
  host(code: string, events: { onLink(link: Link): void; onReachable(isReachable: boolean): void }): () => void
  /** Ein Verbindungsversuch. Die zurückgegebene Funktion bricht ihn ab. */
  connect(code: string, events: { onOpen(link: Link): void; onFail(problem: ConnectProblem): void }): () => void
}

/** Sammelt Ereignisse, bis jemand zuhört. */
class Inbox {
  private handler: LinkHandler | null = null
  private waiting: ((handler: LinkHandler) => void)[] = []

  listen(handler: LinkHandler) {
    this.handler = handler
    for (const deliver of this.waiting.splice(0)) deliver(handler)
  }

  deliver(event: (handler: LinkHandler) => void) {
    if (this.handler) event(this.handler)
    else this.waiting.push(event)
  }
}

/** Zwei verbundene Enden im selben Browser: der eigene Platz am eigenen Tisch, und Tests. */
export function createLinkPair(isRelayed = false): [Link, Link] {
  const inboxes = [new Inbox(), new Inbox()] as const
  let isOpen = true
  const end = (own: Inbox, other: Inbox): Link => ({
    isRelayed,
    listen: (handler) => own.listen(handler),
    send(message) {
      if (!isOpen) return
      const copy: unknown = JSON.parse(JSON.stringify(message))
      queueMicrotask(() => other.deliver((handler) => handler.onMessage(copy)))
    },
    close() {
      if (!isOpen) return
      isOpen = false
      queueMicrotask(() => {
        for (const inbox of inboxes) inbox.deliver((handler) => handler.onClose())
      })
    },
  })
  return [end(inboxes[0], inboxes[1]), end(inboxes[1], inboxes[0])]
}

type Side = 'host' | 'guest'
interface Frame {
  side: Side
  kind: 'open' | 'data' | 'close'
  /** Fortlaufend ab 1. So fallen verlorene und wiederholte Nachrichten auf. */
  number: number
  /** Vom Gastgeber je Strecke gewählt. Aufgezeichnete Nachrichten sind auf einer neuen Strecke wertlos. */
  salt: string
  message?: unknown
}

interface SealedLinkOptions {
  key: CryptoKey
  side: Side
  isRelayed: boolean
  write(bytes: Uint8Array<ArrayBuffer>): void
  /** Schließt den Kanal darunter. */
  end(): void
  /** Die Gegenseite kennt den Raumcode und antwortet. */
  onOpen(link: Link): void
}

const maxFrameBytes = 4_000_000

/** Ende-zu-Ende verschlüsselte Strecke über einen beliebigen Kanal für Bytes. */
export class SealedLink implements Link {
  readonly isRelayed: boolean
  private readonly options: SealedLinkOptions
  private readonly inbox = new Inbox()
  private salt: string
  private sent = 0
  private received = 0
  private isOpen = false
  private isClosed = false
  private outgoing: Promise<unknown> = Promise.resolve()
  private incoming: Promise<unknown> = Promise.resolve()

  constructor(options: SealedLinkOptions) {
    this.options = options
    this.isRelayed = options.isRelayed
    this.salt = options.side === 'host' ? crypto.randomUUID() : ''
  }

  /** Klopft beim Gastgeber an. Darf wiederholt werden, bis er antwortet. */
  knock() {
    if (!this.isOpen) this.write('open', 0)
  }

  listen(handler: LinkHandler) {
    this.inbox.listen(handler)
  }

  send(message: unknown) {
    if (this.isOpen) this.write('data', ++this.sent, message)
  }

  close() {
    if (this.isClosed) return
    if (this.isOpen) this.write('close', ++this.sent)
    this.finish()
    void this.outgoing.then(() => this.options.end())
  }

  /** Der Kanal darunter ist zu. */
  closed() {
    this.finish()
  }

  receive(bytes: Uint8Array) {
    if (bytes.length > maxFrameBytes) return
    this.incoming = this.incoming.then(async () => {
      let frame: Frame
      try {
        frame = (await unseal(this.options.key, bytes)) as Frame
      } catch {
        return // Nicht von jemandem mit dem Raumcode.
      }
      if (!this.isClosed && frame.side !== this.options.side) this.accept(frame)
    })
  }

  private accept({ kind, number, salt, message }: Frame) {
    if (kind === 'open') {
      if (this.options.side === 'host') this.write('open', 0)
      else if (!this.isOpen) this.salt = salt
      if (this.isOpen) return
      this.isOpen = true
      return this.options.onOpen(this)
    }
    if (!this.isOpen || salt !== this.salt) return
    if (number !== ++this.received) return this.close() // Etwas ging verloren. Ein neuer Aufbau gleicht alles ab.
    if (kind === 'close') this.close()
    else this.inbox.deliver((handler) => handler.onMessage(message))
  }

  private write(kind: Frame['kind'], number: number, message?: unknown) {
    const frame: Frame = { side: this.options.side, kind, number, salt: this.salt, message }
    this.outgoing = this.outgoing
      .then(() => seal(this.options.key, frame))
      .then((bytes) => this.options.write(bytes))
      .catch(() => this.finish())
  }

  private finish() {
    if (this.isClosed) return
    this.isClosed = true
    this.inbox.deliver((handler) => handler.onClose())
  }
}
