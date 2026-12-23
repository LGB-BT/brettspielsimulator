export type EngineErrorCode =
  | 'INVALID_COMMAND' // Befehl entspricht nicht dem Schema oder nennt Unbekanntes
  | 'NOT_ALLOWED' // Spielzustand oder Eigentum lassen die Aktion nicht zu
  | 'CONFLICT' // Der Befehl beruht auf einem veralteten Stand

/** Abgelehnter Befehl. Der Spielstand bleibt unverändert; message ist für die Anzeige gedacht. */
export class EngineError extends Error {
  readonly code: EngineErrorCode

  constructor(code: EngineErrorCode, message: string) {
    super(message)
    this.name = 'EngineError'
    this.code = code
  }
}

export function notAllowed(message: string): never {
  throw new EngineError('NOT_ALLOWED', message)
}

export function invalid(message: string): never {
  throw new EngineError('INVALID_COMMAND', message)
}
