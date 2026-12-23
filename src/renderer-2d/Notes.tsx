import { useRef, useState, type RefObject } from 'react'
import { useGameSession } from '../app/game-session.ts'
import { usePlayerView } from '../app/hooks.ts'
import type { Note } from '../engine/index.ts'

const colors = {
  yellow: { name: 'gelb', value: '#fdf0a6' },
  green: { name: 'grün', value: '#cfeec2' },
  blue: { name: 'blau', value: '#c8e3f7' },
  pink: { name: 'rosa', value: '#f9d3df' },
} as const
const colorNames = Object.keys(colors) as Note['color'][]
const maxNotes = 50

export function useNotes() {
  const { notes } = usePlayerView()
  const { setNotes } = useGameSession.getState()
  return {
    notes,
    canAdd: notes.length < maxNotes,
    add: () => {
      // Leicht versetzt, damit neue Zettel einander nicht verdecken.
      const step = notes.length % 8
      const note: Note = { id: crypto.randomUUID(), text: '', color: colorNames[notes.length % 4]!, x: 0.6 + step * 0.04, y: 0.15 + step * 0.06 }
      setNotes([...notes, note])
    },
    change: (id: string, change: Partial<Note>) => setNotes(notes.map((note) => (note.id === id ? { ...note, ...change } : note))),
    remove: (id: string) => setNotes(notes.filter((note) => note.id !== id)),
  }
}

/** Eigene Notizzettel über dem Tisch. Andere sehen sie nicht. */
export function NotesLayer() {
  const { notes, change, remove } = useNotes()
  const area = useRef<HTMLDivElement>(null)
  return (
    <div ref={area} className="pointer-events-none absolute inset-0 overflow-hidden">
      {notes.map((note) => (
        <Sticky key={note.id} note={note} area={area} onChange={(next) => change(note.id, next)} onRemove={() => remove(note.id)} />
      ))}
    </div>
  )
}

interface StickyProps {
  note: Note
  area: RefObject<HTMLDivElement | null>
  onChange: (change: Partial<Note>) => void
  onRemove: () => void
}

const limit = (value: number) => Math.min(1, Math.max(0, value))

function Sticky({ note, area, onChange, onRemove }: StickyProps) {
  const sheet = useRef<HTMLDivElement>(null)
  const grip = useRef<{ x: number; y: number; from: { x: number; y: number } } | null>(null)
  const [dragged, setDragged] = useState<{ x: number; y: number } | null>(null)
  const { x, y } = dragged ?? note

  const drop = () => {
    grip.current = null
    if (dragged) onChange(dragged)
    setDragged(null)
  }
  return (
    <div
      ref={sheet}
      role="group"
      aria-label="Notizzettel"
      className="pointer-events-auto absolute flex h-36 w-44 flex-col rounded-sm text-ink shadow-lg"
      style={{ backgroundColor: colors[note.color].value, left: `calc(${x} * (100% - 11rem))`, top: `calc(${y} * (100% - 9rem))` }}
    >
      <div className="flex items-center bg-black/10">
        <button
          type="button"
          aria-label="Notizzettel verschieben, auch mit den Pfeiltasten"
          className="h-6 flex-1 cursor-grab touch-none active:cursor-grabbing"
          onPointerDown={(event) => {
            grip.current = { x: event.clientX, y: event.clientY, from: { x: note.x, y: note.y } }
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            if (!grip.current || !area.current || !sheet.current) return
            const { from } = grip.current
            const [width, height] = [area.current.clientWidth - sheet.current.offsetWidth, area.current.clientHeight - sheet.current.offsetHeight]
            setDragged({
              x: width > 0 ? limit(from.x + (event.clientX - grip.current.x) / width) : from.x,
              y: height > 0 ? limit(from.y + (event.clientY - grip.current.y) / height) : from.y,
            })
          }}
          onPointerUp={drop}
          onPointerCancel={drop}
          onKeyDown={(event) => {
            const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
            if (!step) return
            event.preventDefault()
            onChange({ x: limit(note.x + step[0]! * 0.03), y: limit(note.y + step[1]! * 0.03) })
          }}
        />
        <button
          type="button"
          aria-label="Farbe wechseln"
          className="size-6 cursor-pointer hover:bg-black/10"
          onClick={() => onChange({ color: colorNames[(colorNames.indexOf(note.color) + 1) % colorNames.length]! })}
        >
          ◐
        </button>
        <button
          type="button"
          aria-label="Notizzettel löschen"
          className="size-6 cursor-pointer hover:bg-black/10"
          onClick={() => {
            // Notizen kennen kein Rückgängig, deshalb nachfragen.
            if (note.text.trim() === '' || confirm('Diesen Notizzettel löschen?')) onRemove()
          }}
        >
          ×
        </button>
      </div>
      <textarea
        aria-label="Notiz"
        placeholder="Notiz, nur für dich"
        maxLength={2000}
        value={note.text}
        className="min-h-0 flex-1 resize-none bg-transparent p-2 text-sm leading-snug outline-none focus:bg-white/30"
        onChange={(event) => onChange({ text: event.target.value })}
      />
    </div>
  )
}
