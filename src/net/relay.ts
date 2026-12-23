import { SealedLink, type Link } from './link.ts'
import { MqttClient } from './mqtt.ts'
import { relayUrls } from './relay-urls.ts'
import { toHex, type RoomKey } from './room-key.ts'

// Umweg, wenn das Netz keine Direktverbindung zulässt. Öffentliche MQTT-Server reichen die verschlüsselten
// Nachrichten weiter. Sie sehen Größe, Zeit und IP-Adressen, aber keinen Inhalt.

const idBytes = 16
const knockMs = 1500
const retryMs = 5000

/** Nimmt auf allen Servern Gäste an. Vor jeder Nachricht steht die Kennung des Gasts. */
export function hostRelay(room: RoomKey, { onLink, onReachable }: { onLink(link: Link): void; onReachable(isReachable: boolean): void }): () => void {
  const ready = new Set<string>()
  const stops = relayUrls.map((url) =>
    hostOn(url, room, onLink, (isReady) => {
      if (isReady) ready.add(url)
      else ready.delete(url)
      onReachable(ready.size > 0)
    }),
  )
  return () => {
    for (const stop of stops) stop()
  }
}

function hostOn(url: string, { key, topic }: RoomKey, onLink: (link: Link) => void, onReady: (isReady: boolean) => void): () => void {
  const links = new Map<string, SealedLink>()
  let timer: ReturnType<typeof setTimeout> | undefined
  let isStopped = false
  let client: MqttClient

  const start = () => {
    client = new MqttClient(url, `${topic}/tisch`, {
      onReady: () => onReady(true),
      onMessage: (payload) => {
        const guest = toHex(payload.subarray(0, idBytes))
        let link = links.get(guest)
        if (!link) {
          if (links.size >= 30) links.delete(links.keys().next().value!)
          link = new SealedLink({
            key,
            side: 'host',
            isRelayed: true,
            write: (bytes) => client.publish(`${topic}/${guest}`, bytes),
            end: () => links.delete(guest),
            onOpen: onLink,
          })
          links.set(guest, link)
        }
        link.receive(payload.subarray(idBytes))
      },
      onClose: () => {
        for (const link of links.values()) link.closed()
        links.clear()
        if (isStopped) return
        onReady(false)
        timer = setTimeout(start, retryMs)
      },
    })
  }
  start()
  return () => {
    isStopped = true
    clearTimeout(timer)
    setTimeout(() => client.close(), 300)
  }
}

/** Versucht es auf einem Server. */
export function connectRelay(url: string, { key, topic }: RoomKey, { onOpen, onFail }: { onOpen(link: Link): void; onFail(): void }): () => void {
  const id = crypto.getRandomValues(new Uint8Array(idBytes))
  let knocking: ReturnType<typeof setInterval> | undefined
  const client = new MqttClient(url, `${topic}/${toHex(id)}`, {
    onReady: () => {
      link.knock()
      knocking = setInterval(() => link.knock(), knockMs)
    },
    onMessage: (payload) => link.receive(payload),
    onClose: () => {
      clearInterval(knocking)
      link.closed()
      onFail()
    },
  })
  const link = new SealedLink({
    key,
    side: 'guest',
    isRelayed: true,
    write: (bytes) => {
      const payload = new Uint8Array(idBytes + bytes.length)
      payload.set(id)
      payload.set(bytes, idBytes)
      client.publish(`${topic}/tisch`, payload)
    },
    end: () => client.close(),
    onOpen: () => {
      clearInterval(knocking)
      onOpen(link)
    },
  })
  return () => client.close()
}
