import { strFromU8, strToU8 } from 'fflate'

export interface MqttEvents {
  /** Angemeldet, das Thema ist abonniert. */
  onReady(): void
  onMessage(payload: Uint8Array): void
  onClose(): void
}

const keepAliveSeconds = 40
const connectMs = 8000

/** Das Nötigste von MQTT 3.1.1 über WebSocket: ein Thema abonnieren, ohne Empfangsbestätigung senden. */
export class MqttClient {
  private readonly socket: WebSocket
  private readonly events: MqttEvents
  private buffer = new Uint8Array(0)
  private isClosed = false
  private readonly timeout: ReturnType<typeof setTimeout>
  private keepAlive: ReturnType<typeof setInterval> | undefined

  constructor(url: string, topic: string, events: MqttEvents) {
    this.events = events
    this.socket = new WebSocket(url, 'mqtt')
    this.socket.binaryType = 'arraybuffer'
    this.timeout = setTimeout(() => this.close(), connectMs)
    this.socket.onopen = () => {
      const clientId = `bss${crypto.randomUUID().slice(0, 18)}`
      this.packet(0x10, text('MQTT'), [4, 0x02, 0, keepAliveSeconds], text(clientId))
    }
    this.socket.onmessage = ({ data }) => this.read(new Uint8Array(data as ArrayBuffer), topic)
    this.socket.onclose = () => this.close()
  }

  publish(topic: string, payload: Uint8Array) {
    if (!this.isClosed) this.packet(0x30, text(topic), payload)
  }

  close() {
    if (this.isClosed) return
    this.isClosed = true
    clearTimeout(this.timeout)
    clearInterval(this.keepAlive)
    if (this.socket.readyState === WebSocket.OPEN) this.packet(0xe0)
    this.socket.close()
    this.events.onClose()
  }

  private packet(header: number, ...parts: ArrayLike<number>[]) {
    const length = parts.reduce((sum, part) => sum + part.length, 0)
    const size: number[] = []
    let rest = length
    do {
      size.push((rest % 128) | (rest >= 128 ? 128 : 0))
      rest = Math.floor(rest / 128)
    } while (rest > 0)
    const bytes = new Uint8Array(1 + size.length + length)
    bytes[0] = header
    bytes.set(size, 1)
    let offset = 1 + size.length
    for (const part of parts) {
      bytes.set(part, offset)
      offset += part.length
    }
    this.socket.send(bytes)
  }

  /** Eine WebSocket-Nachricht kann mehrere Pakete enthalten oder mitten in einem enden. */
  private read(chunk: Uint8Array, topic: string) {
    const joined = new Uint8Array(this.buffer.length + chunk.length)
    joined.set(this.buffer)
    joined.set(chunk, this.buffer.length)
    this.buffer = joined
    for (;;) {
      let length = 0
      let offset = 1
      let byte: number | undefined
      do {
        byte = this.buffer[offset]
        if (byte === undefined) return
        length += (byte & 127) * 128 ** (offset - 1)
        offset++
      } while (byte >= 128 && offset < 5)
      if (this.buffer.length < offset + length) return
      const header = this.buffer[0]!
      const body = this.buffer.slice(offset, offset + length)
      this.buffer = this.buffer.slice(offset + length)
      this.handle(header, body, topic)
    }
  }

  private handle(header: number, body: Uint8Array, topic: string) {
    switch (header >> 4) {
      case 2: // CONNACK
        if (body[1] !== 0) return this.close()
        return this.packet(0x82, [0, 1], text(topic), [0])
      case 9: // SUBACK
        if (body[2] === 0x80) return this.close()
        clearTimeout(this.timeout)
        this.keepAlive = setInterval(() => this.packet(0xc0), (keepAliveSeconds * 1000) / 2)
        return this.events.onReady()
      case 3: {
        // PUBLISH ohne Empfangsbestätigung: Länge des Themas, Thema, Inhalt
        const start = 2 + ((body[0]! << 8) | body[1]!)
        if (strFromU8(body.subarray(2, start)) === topic) this.events.onMessage(body.subarray(start))
      }
    }
  }
}

function text(value: string): number[] {
  const bytes = strToU8(value)
  return [bytes.length >> 8, bytes.length & 255, ...bytes]
}
