import { useEffect, useRef } from 'react'
import { useGameSession } from '../app/game-session.ts'
import { CardFace } from './CardFace.tsx'
import { buttonStyle, panelStyle } from '../ui/styles.ts'

/** Lupe: Überfahren zeigt eine Karte am Rand, Rechtsklick öffnet sie groß. */
export function Inspector() {
  const inspected = useGameSession((store) => store.inspected)
  if (!inspected) return null
  const { face, size, name, isPinned } = inspected
  if (isPinned) return <Lens key={name} />
  return (
    <div className="pointer-events-none absolute top-14 right-3 z-10" aria-hidden>
      <CardFace face={face} size={size} width="min(15rem, 45vw)" />
    </div>
  )
}

function Lens() {
  const { inspect, inspected } = useGameSession.getState()
  const dialog = useRef<HTMLDialogElement>(null)
  // showModal hält die Tastatur im Dialog und schließt mit Escape.
  useEffect(() => dialog.current?.showModal(), [])
  if (!inspected) return null
  const { face, size, name } = inspected
  const close = () => inspect(null)
  return (
    <dialog
      ref={dialog}
      aria-label={name}
      className="m-auto max-h-none max-w-none bg-transparent backdrop:bg-room/85"
      onClose={close}
      onClick={close}
      onContextMenu={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <CardFace face={face} size={size} width={`min(94vw, ${(82 * size.width) / size.depth}vh)`} />
      <div className={`${panelStyle} mx-auto mt-3 flex w-fit items-center gap-3 py-1.5 pr-1.5 pl-3 text-sm`}>
        {name}
        <button type="button" autoFocus className={buttonStyle} onClick={close}>
          Schließen
        </button>
      </div>
    </dialog>
  )
}
