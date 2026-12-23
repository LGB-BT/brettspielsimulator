const base =
  'inline-flex items-center justify-center gap-1.5 cursor-pointer rounded-md border px-3 py-1.5 text-sm transition-colors active:translate-y-px disabled:cursor-default disabled:opacity-45 disabled:active:translate-y-0'

export const buttonStyle = `${base} border-line bg-paper-light text-ink shadow-xs enabled:hover:border-line-strong enabled:hover:bg-paper-deep`
export const primaryButtonStyle = `${base} border-felt-dark bg-felt font-medium text-white shadow-sm enabled:hover:bg-felt-dark`
/** Unauffällige Schaltfläche, die erst beim Überfahren Fläche bekommt. */
export const quietButtonStyle = `${base} border-transparent text-ink enabled:hover:bg-paper-deep`
export const panelStyle = 'paper rounded-lg text-ink'
export const fieldStyle = 'rounded-md border border-line-strong bg-paper-light px-3 py-1.5 text-sm'
/** Auffällig, aber nur für den eigenen Zug. */
export const turnBadgeStyle = 'inline-block rounded-md bg-ochre px-2.5 py-1 text-sm font-semibold text-ink'
export const headingStyle = 'font-serif font-semibold tracking-tight'
