import { Draft, find, lookup } from './draft.ts'
import { EngineError, invalid, notAllowed } from './errors.ts'
import { redoStep, undoStep } from './history.ts'
import { shuffled, type Random } from './random.ts'
import type { GameAction, GameCommand, GameManifest, GameState, Quaternion, StatusTarget, TokenCounts, Vec3 } from './types/index.ts'
import { validateDocument } from './validation/validate.ts'

export interface CommandContext {
  manifest: GameManifest
  /** Platz, für den der Befehl gilt. Der Aufrufer muss geprüft haben, dass die Person dort sitzt. */
  seatId: string
  /** ISO-Zeitstempel. */
  now: string
  random: Random
  /** Stand, auf dem die Person entschieden hat. Weicht er ab, wird der Befehl abgelehnt. */
  expectedRevision?: number
}

type Step = Exclude<GameCommand, { type: 'UNDO' | 'REDO' }>
type Handlers = {
  [T in Step['type']]: (draft: Draft, command: Extract<Step, { type: T }>, seatId: string) => GameAction
}

const allowedAfterEnd = new Set<GameCommand['type']>(['MOVE_PIECE', 'FLIP_CARD', 'PLAY_CARD', 'UNDO', 'REDO'])

/**
 * Prüft einen Befehl und liefert den neuen Spielstand mit genau einem weiteren Log-Eintrag.
 * Reine Funktion: Zeit und Zufall kommen aus dem Kontext, der alte Stand bleibt unverändert.
 * Wirft EngineError, wenn der Befehl nicht zulässig ist.
 */
export function execute(state: GameState, command: GameCommand, context: CommandContext): GameState {
  const { manifest, seatId, now, random, expectedRevision } = context
  const { table } = state

  const issue = validateDocument('command', command)[0]
  if (issue) invalid(`Ungültiger Befehl ${issue.path}: ${issue.message}`)
  if (table.game.id !== manifest.id || table.game.version !== manifest.version) {
    invalid('Das Spielpaket passt nicht zum Spielstand.')
  }
  if (!lookup(state.seats, seatId)) notAllowed('Dieser Platz ist nicht besetzt.')
  if (expectedRevision !== undefined && expectedRevision !== table.revision) {
    throw new EngineError('CONFLICT', 'Der Spielstand hat sich inzwischen geändert.')
  }
  if (table.status !== 'running' && !allowedAfterEnd.has(command.type)) notAllowed('Die Partie läuft nicht.')

  if (command.type === 'UNDO') return undoStep(state, seatId, now)
  if (command.type === 'REDO') return redoStep(state, seatId, now)

  const draft = new Draft(state, manifest, random)
  const handler = handlers[command.type] as (d: Draft, c: Step, s: string) => GameAction
  return draft.commit(handler(draft, command, seatId), seatId, now)
}

const handlers: Handlers = {
  MOVE_PIECE(draft, { objectId, position, rotation, carriedObjectIds = [] }) {
    const from = draft.object(objectId).position
    if (carriedObjectIds.includes(objectId)) invalid('Ein Objekt kann nicht auf sich selbst liegen.')
    const place = (id: string, to: Vec3) => {
      if (draft.object(id).locked) notAllowed('Dieses Objekt ist fixiert.')
      draft.table.set(['objects', id, 'position'], to)
      draft.table.set(['objects', id, 'zoneId'], draft.zoneAt(to))
    }
    place(objectId, position)
    if (rotation) draft.table.set(['objects', objectId, 'rotation'], normalized(rotation))
    for (const id of carriedObjectIds) {
      const { x, y, z } = draft.object(id).position
      place(id, { x: x + position.x - from.x, y: y + position.y - from.y, z: z + position.z - from.z })
    }
    return { type: 'MOVE_PIECE', objectId, ...(carriedObjectIds.length > 0 && { carriedObjectIds }) }
  },

  FLIP_CARD(draft, { objectId }) {
    const { deckId, position, rotation, zoneId, locked, kind } = draft.card(objectId)
    if (locked) notAllowed('Diese Karte ist fixiert.')
    const componentId = draft.identity(objectId)
    const placement = { deckId, position, rotation, zoneId, locked }
    if (kind === 'open') {
      draft.table.set(['objects', objectId], { kind: 'concealed', ...placement })
      draft.server.set(['knownObjects', objectId], componentId)
      return { type: 'FLIP_CARD', objectId, face: 'down' }
    }
    draft.table.set(['objects', objectId], { kind: 'open', componentId, ...placement })
    draft.forgetIdentity(objectId)
    return { type: 'FLIP_CARD', objectId, face: 'up' }
  },

  SHUFFLE_DECK(draft, { pileId, collectFromZoneId }) {
    const pile = lookup(draft.table.current.piles, pileId) ?? invalid('Diesen Stapel gibt es nicht.')
    if (collectFromZoneId !== undefined) find(draft.manifest.zones, collectFromZoneId, 'Zone')
    const collectedObjectIds = Object.entries(draft.table.current.objects)
      .filter(([, o]) => collectFromZoneId !== undefined && o.zoneId === collectFromZoneId)
      .filter(([, o]) => o.deckId === pile.deckId && !o.locked)
      .map(([id]) => id)
    const componentIds = [
      ...draft.server.current.piles[pileId]!.map((card) => card.componentId),
      ...collectedObjectIds.map((id) => draft.identity(id)),
    ]
    for (const id of collectedObjectIds) draft.removeObject(id)
    draft.server.set(
      ['piles', pileId],
      shuffled(componentIds, draft.random).map((componentId) => ({
        cardId: draft.newId(),
        componentId,
        deckId: pile.deckId,
      })),
    )
    draft.table.set(['piles', pileId, 'count'], componentIds.length)
    return { type: 'SHUFFLE_DECK', pileId, collectedObjectIds }
  },

  DRAW_TO_HIDDEN_ZONE(draft, { pileId, hiddenZoneId, count }, seatId) {
    draft.addToHiddenZone(seatId, hiddenZoneId, draft.drawFromPile(pileId, count))
    const isPublic = draft.hiddenZone(hiddenZoneId).countVisibility === 'public'
    return { type: 'DRAW_TO_HIDDEN_ZONE', pileId, hiddenZoneId, count: isPublic ? count : null }
  },

  PLAY_CARD(draft, { hiddenZoneId, cardId, position, faceDown }, seatId) {
    const { reveal, name } = draft.hiddenZone(hiddenZoneId)
    if (reveal === 'never') notAllowed(`Karten aus „${name}“ bleiben geheim.`)
    if (reveal === 'game-end' && draft.table.current.status !== 'finished') {
      notAllowed(`Karten aus „${name}“ werden erst nach Spielende aufgedeckt.`)
    }
    const { componentId, deckId } = draft.removeFromHiddenZone(seatId, hiddenZoneId, cardId)
    const objectId = draft.newId()
    const placement = {
      deckId,
      position,
      rotation: { x: 0, y: 0, z: 0, w: 1 },
      zoneId: draft.zoneAt(position),
      locked: false,
    }
    if (faceDown) {
      draft.table.set(['objects', objectId], { kind: 'concealed', ...placement })
      draft.server.set(['knownObjects', objectId], componentId)
      draft.seat(seatId).set(['knownObjects', objectId], componentId)
    } else {
      draft.table.set(['objects', objectId], { kind: 'open', componentId, ...placement })
    }
    return { type: 'PLAY_CARD', hiddenZoneId, objectId }
  },

  TAKE_TO_HIDDEN_ZONE(draft, { objectId, hiddenZoneId }, seatId) {
    const { deckId, locked } = draft.card(objectId)
    if (locked) notAllowed('Diese Karte ist fixiert.')
    const componentId = draft.identity(objectId)
    draft.removeObject(objectId)
    draft.addToHiddenZone(seatId, hiddenZoneId, [{ componentId, deckId }])
    return { type: 'TAKE_TO_HIDDEN_ZONE', objectId, hiddenZoneId }
  },

  DRAW_EVENT(draft, { eventPoolId }) {
    const objectIds = draft.drawEvents(find(draft.scenario().eventPools, eventPoolId, 'Ereignis-Pool'))
    if (objectIds.length === 0) notAllowed('Der Ereignisstapel ist leer.')
    return { type: 'DRAW_EVENT', eventPoolId, objectIds }
  },

  ROLL_DICE(draft, { objectIds }) {
    const results = objectIds.map((objectId) => {
      const object = draft.object(objectId)
      const component = object.kind === 'open' && find(draft.manifest.components, object.componentId, 'Material')
      if (!component || component.kind !== 'die') invalid('Das ist kein Würfel.')
      return { objectId, value: draft.random.int(component.sides) + 1 }
    })
    for (const { objectId, value } of results) draft.table.set(['objects', objectId, 'dieValue'], value)
    return { type: 'ROLL_DICE', results }
  },

  UPDATE_COUNTER(draft, { counterId, seatId: target, operation, amount }, seatId) {
    const counter = find(draft.manifest.counters, counterId, 'Zähler')
    if (counter.scope === 'table' && target !== null) invalid(`„${counter.name}“ gilt für den ganzen Tisch.`)
    const isSecret = counter.visibility === 'owner'
    if (isSecret && target !== seatId) notAllowed(`„${counter.name}“ kann nur die eigene Person ändern.`)
    if (operation === 'add') draft.addToCounter(counter, target, amount)
    else {
      draft.counterValue(counter, target) // prüft, dass es den Zähler dort gibt
      if (amount < counter.min || amount > counter.max) {
        notAllowed(`„${counter.name}“ liegt zwischen ${counter.min} und ${counter.max}.`)
      }
      draft.setCounter(counter, target, amount)
    }
    const value = isSecret ? null : draft.counterValue(counter, target)
    return { type: 'UPDATE_COUNTER', counterId, seatId: target, value }
  },

  SET_STATUS_TOKEN(draft, { statusTokenId, target, count }) {
    setTokenCount(draft, statusTokenId, target, count)
    return { type: 'SET_STATUS_TOKEN', statusTokenId, target, count }
  },

  MOVE_STATUS_TOKEN(draft, { statusTokenId, from, to }) {
    const count = tokenCount(draft, statusTokenId, from)
    if (count === 0) invalid('Dort liegt dieser Marker nicht.')
    setTokenCount(draft, statusTokenId, from, count - 1)
    setTokenCount(draft, statusTokenId, to, tokenCount(draft, statusTokenId, to) + 1)
    return { type: 'MOVE_STATUS_TOKEN', statusTokenId, from, to }
  },

  SET_PHASE(draft, { phaseId }, seatId) {
    requireActiveSeat(draft, seatId)
    find(draft.manifest.phases ?? [], phaseId, 'Phase')
    draft.table.set(['phaseId'], phaseId)
    return { type: 'SET_PHASE', phaseId }
  },

  END_TURN(draft, _command, seatId) {
    requireActiveSeat(draft, seatId)
    const { table, manifest } = draft
    const seats = draft.occupiedSeats()
    const position = seats.indexOf(seatId)
    const startsRound = position === seats.length - 1
    const nextSeatId = seats[(position + 1) % seats.length]!

    for (const counter of manifest.counters) {
      const { autoStep, scope } = counter
      if (!autoStep || (autoStep.on === 'round-end' && !startsRound)) continue
      // Am Zugende zählt nur der eigene Platz, am Rundenende jeder.
      const targets = scope === 'table' ? [null] : autoStep.on === 'turn-end' ? [seatId] : seats
      for (const target of targets) draft.addToCounter(counter, target, autoStep.by)
    }

    const { turnNumber, roundNumber } = table.current
    table.set(['turnNumber'], turnNumber + 1)
    if (startsRound) table.set(['roundNumber'], roundNumber + 1)
    table.set(['activeSeatId'], nextSeatId)
    table.set(['phaseId'], manifest.phases?.[0]?.id ?? null)
    table.set(['turnDeadline'], null)

    const eventObjectIds = draft
      .scenario()
      .eventPools.filter(({ trigger }) => trigger === 'turn-start' || (trigger === 'round-start' && startsRound))
      .flatMap((pool) => draft.drawEvents(pool))
    return { type: 'END_TURN', nextSeatId, eventObjectIds }
  },

  FINISH_GAME(draft) {
    draft.table.set(['status'], 'finished')
    draft.table.set(['activeSeatId'], null)
    return { type: 'FINISH_GAME' }
  },
}

const tokenPath = (target: StatusTarget) =>
  target.type === 'table' ? ['statusTokens', 'table'] : ['statusTokens', `${target.type}s`, target.id]

const tokenCount = (draft: Draft, tokenId: string, target: StatusTarget) =>
  lookup((draft.table.get(tokenPath(target)) ?? {}) as TokenCounts, tokenId) ?? 0

function setTokenCount(draft: Draft, tokenId: string, target: StatusTarget, count: number) {
  const token = find(draft.manifest.statusTokens, tokenId, 'Marker')
  if (!token.attachTo.includes(target.type)) invalid(`„${token.name}“ passt hier nicht.`)
  if (count > token.maxStack) notAllowed(`Von „${token.name}“ sind höchstens ${token.maxStack} erlaubt.`)
  const { table } = draft
  if (target.type === 'object') draft.object(target.id)
  if (target.type === 'zone') find(draft.manifest.zones, target.id, 'Zone')
  if (target.type === 'seat') draft.seat(target.id)

  const parent = tokenPath(target)
  const path = [...parent, tokenId]
  if (count > 0) {
    if (table.get(parent) === undefined) table.set(parent, {})
    table.set(path, count)
  } else if (table.get(path) !== undefined) {
    table.remove(path)
    const isEmpty = Object.keys(table.get(parent) as object).length === 0
    if (target.type !== 'table' && isEmpty) table.remove(parent)
  }
}

function requireActiveSeat(draft: Draft, seatId: string) {
  if (draft.table.current.activeSeatId !== seatId) notAllowed('Du bist nicht am Zug.')
}

function normalized({ x, y, z, w }: Quaternion): Quaternion {
  const length = Math.hypot(x, y, z, w)
  if (length < 1e-6) invalid('Ungültige Drehung.')
  return { x: x / length, y: y / length, z: z / length, w: w / length }
}
