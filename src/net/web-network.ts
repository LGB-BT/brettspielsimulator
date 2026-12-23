import { connectDirect, hostDirect } from './direct.ts'
import type { ConnectProblem, Link, Network } from './link.ts'
import { connectRelay, hostRelay } from './relay.ts'
import { relayUrls } from './relay-urls.ts'
import { deriveRoom } from './room-key.ts'

const relayMs = 14_000

/** Verbindet Browser direkt miteinander. Nur wenn das nicht geht, springt der Umweg über fremde Server ein. */
export const webNetwork: Network = {
  host(code, { onLink, onReachable }) {
    let isStopped = false
    const stops: (() => void)[] = []
    let hasRelay = false
    const reachable = { direct: false, relay: false }
    const report = (change: Partial<typeof reachable>) => {
      Object.assign(reachable, change)
      if (!isStopped) onReachable(reachable.direct || reachable.relay)
    }
    void deriveRoom(code).then((room) => {
      if (isStopped) return
      const openRelay = () => {
        if (hasRelay || isStopped) return
        hasRelay = true
        stops.push(hostRelay(room, { onLink, onReachable: (relay) => report({ relay }) }))
      }
      stops.push(
        hostDirect(room, {
          onLink,
          onReachable: (direct) => report({ direct }),
          onBlocked: openRelay,
        }),
      )
      const timer = setTimeout(() => {
        if (!reachable.direct) openRelay() // Der Vermittlungsdienst selbst ist nicht erreichbar.
      }, 6000)
      stops.push(() => clearTimeout(timer))
    })
    return () => {
      isStopped = true
      for (const stop of stops) stop()
    }
  },

  connect(code, { onOpen, onFail }) {
    let isDone = false
    let cancels: (() => void)[] = []
    /** Beendet alle Versuche. Mit Verbindung bleiben die anderen Wege ungenutzt. */
    const finish = (report: () => void, keep?: () => void) => {
      if (isDone) return
      isDone = true
      for (const cancel of cancels) if (cancel !== keep) cancel()
      report()
    }
    void deriveRoom(code).then((room) => {
      if (isDone) return
      const tryRelay = (problem: ConnectProblem) => {
        if (isDone) return
        const timer = setTimeout(() => finish(() => onFail(problem)), relayMs)
        let open = relayUrls.length
        cancels = [() => clearTimeout(timer)]
        for (const url of relayUrls) {
          const cancel = connectRelay(url, room, {
            onOpen: (link: Link) => finish(() => onOpen(link), cancel),
            onFail: () => {
              if (--open === 0) finish(() => onFail(problem))
            },
          })
          cancels.push(cancel)
        }
      }
      cancels = [
        connectDirect(room, {
          onOpen: (link) => finish(() => onOpen(link)),
          // Kennt der Vermittlungsdienst den Tisch nicht, hat ihn gerade niemand geöffnet.
          onFail: (problem) => (problem === 'missing' ? finish(() => onFail(problem)) : tryRelay(problem)),
        }),
      ]
    })
    return () => finish(() => {})
  },
}
