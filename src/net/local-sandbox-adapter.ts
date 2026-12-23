import { createSecureRandom, execute, setNotes, type GameCommand, type GameManifest, type GameState, type Note, type Random } from '../engine/index.ts'
import type { TransportAdapter, TransportListener } from './transport.ts'

/** Engine im selben Browser: Reihum-Spiel, Testtisch und Tests. Braucht kein Netz. */
export class LocalSandboxAdapter implements TransportAdapter {
  readonly kind = 'local'
  state: GameState
  private readonly manifest: GameManifest
  private readonly random: Random
  private listener: TransportListener | null = null

  constructor(manifest: GameManifest, state: GameState, random: Random = createSecureRandom()) {
    this.manifest = manifest
    this.state = state
    this.random = random
  }

  connect(listener: TransportListener): () => void {
    this.listener = listener
    return () => {
      this.listener = null
    }
  }

  send(command: GameCommand, seatId: string): void {
    this.update(execute(this.state, command, { manifest: this.manifest, seatId, now: new Date().toISOString(), random: this.random }))
  }

  saveNotes(seatId: string, notes: Note[]): void {
    this.update(setNotes(this.state, seatId, notes))
  }

  movePointer(): void {}

  private update(state: GameState) {
    this.state = state
    this.listener?.onState(state)
  }
}
