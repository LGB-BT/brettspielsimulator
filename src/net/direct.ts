import { Peer, type DataConnection, type PeerOptions } from 'peerjs'
import { SealedLink, type ConnectProblem, type Link } from './link.ts'
import type { RoomKey } from './room-key.ts'

// Direktverbindung (WebRTC). PeerJS vermittelt nur den Aufbau, danach reden die Browser ohne Server miteinander.

const options: PeerOptions = {
  debug: 0,
  // Verrät jedem Browser seine Adresse von außen. Die TURN-Server aus der Voreinstellung von PeerJS gibt es nicht mehr.
  config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] },
}
const retryMs = 3000
/** So lange darf der Aufbau dauern, wenn sich beide Seiten gefunden haben. */
export const directMs = 8000

interface HostEvents {
  onLink(link: Link): void
  onReachable(isReachable: boolean): void
  /** Jemand ist da, aber die Direktverbindung kommt nicht zustande. */
  onBlocked(): void
}

export function hostDirect(room: RoomKey, { onLink, onReachable, onBlocked }: HostEvents): () => void {
  let peer: Peer
  let timer: ReturnType<typeof setTimeout> | undefined
  let isStopped = false

  const start = () => {
    const current = (peer = new Peer(room.peerId, options))
    const lost = () => {
      if (isStopped || current !== peer) return
      onReachable(false)
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (current.destroyed) start()
        else if (current.disconnected) current.reconnect() // Bestehende Verbindungen bleiben dabei erhalten.
      }, retryMs)
    }
    current.on('open', () => onReachable(true))
    current.on('disconnected', lost)
    current.on('close', lost)
    current.on('error', ({ type }) => {
      if (type !== 'peer-unavailable' && type !== 'webrtc') lost()
    })
    current.on('connection', (connection) => {
      sealed(room, connection, 'host', onLink)
      setTimeout(() => {
        if (!connection.open && !isStopped) onBlocked()
      }, directMs - 2000)
    })
  }
  start()
  return () => {
    isStopped = true
    clearTimeout(timer)
    // Kurz warten, damit die Abmeldung noch hinausgeht.
    setTimeout(() => peer.destroy(), 300)
  }
}

export function connectDirect(room: RoomKey, { onOpen, onFail }: { onOpen(link: Link): void; onFail(problem: ConnectProblem): void }): () => void {
  const peer = new Peer(crypto.randomUUID(), options)
  let isDone = false
  let isFound = false
  const fail = (problem: ConnectProblem) => {
    if (isDone) return
    isDone = true
    clearTimeout(timer)
    peer.destroy()
    onFail(problem)
  }
  const timer = setTimeout(() => fail(isFound ? 'blocked' : 'offline'), directMs)
  peer.on('open', () => {
    isFound = true
    const connection = peer.connect(room.peerId, { reliable: true, serialization: 'binary' })
    const link = sealed(room, connection, 'guest', () => {
      if (isDone) return
      isDone = true
      clearTimeout(timer)
      onOpen(link)
    })
    connection.on('open', () => link.knock())
    connection.on('close', () => peer.destroy())
  })
  peer.on('error', ({ type }) => fail(type === 'peer-unavailable' ? 'missing' : type === 'webrtc' || type === 'browser-incompatible' ? 'blocked' : 'offline'))
  return () => {
    if (isDone) return
    isDone = true
    clearTimeout(timer)
    peer.destroy()
  }
}

function sealed({ key }: RoomKey, connection: DataConnection, side: 'host' | 'guest', onOpen: (link: Link) => void): SealedLink {
  const link = new SealedLink({
    key,
    side,
    isRelayed: false,
    write: (bytes) => void connection.send(bytes),
    end: () => connection.close({ flush: true }),
    onOpen,
  })
  connection.on('data', (data) => {
    if (data instanceof ArrayBuffer) link.receive(new Uint8Array(data))
    else if (ArrayBuffer.isView(data)) link.receive(new Uint8Array(data.buffer, data.byteOffset, data.byteLength))
  })
  connection.on('close', () => link.closed())
  connection.on('error', () => link.closed())
  return link
}
