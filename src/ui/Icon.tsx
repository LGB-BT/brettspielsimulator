const paths = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  first: 'M18 5l-7 7 7 7M7 5v14',
  last: 'M6 5l7 7-7 7M17 5v14',
  play: 'M8 5.5v13l10-6.5z',
  pause: 'M8 5v14M16 5v14',
  undo: 'M8 5L4 9l4 4M4 9h10a5.5 5.5 0 010 11h-4',
  redo: 'M16 5l4 4-4 4M20 9H10a5.5 5.5 0 000 11h4',
  close: 'M6 6l12 12M18 6L6 18',
  overview: 'M5 6h14M5 12h14M5 18h9',
  seats: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20c0-4 2.5-6 6-6s6 2 6 6M16 4.5a3.5 3.5 0 010 6M18 14.5c2 .8 3 2.700 3 5.500',
  history: 'M4 12a8 8 0 108-8 8.500 8.500 0 00-7 4M4 4v4.500h4.500M12 8v4.500l3 2',
  rules: 'M5 4h10a4 4 0 014 4v12H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11M9 8h5',
  game: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  link: 'M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1',
  file: 'M12 4v11M8 11l4 4 4-4M5 19h14',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v5M14 11v5',
} as const

/** Schlichte Strichzeichnung. Die Beschriftung gehört an die Schaltfläche. */
export function Icon({ name, className = 'size-4.5' }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[name]} />
    </svg>
  )
}
