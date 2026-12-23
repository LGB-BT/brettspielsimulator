import { find, lookup, type GameManifest, type PlayerView, type ReplayStep, type TableState } from '../engine/index.ts'

export function seatName(manifest: GameManifest, table: TableState, seatId: string): string {
  return lookup(table.seats, seatId)?.displayName ?? find(manifest.seats, seatId, 'Sitzplatz').name
}

export const componentName = (manifest: GameManifest, id: string) => find(manifest.components, id, 'Material').name

/** Name eines Objekts auf dem Tisch. Eigene verdeckte Karten erkennt man wieder, fremde nicht. */
export function objectName(manifest: GameManifest, { table, knownObjects }: Pick<PlayerView, 'table' | 'knownObjects'>, id: string): string {
  const object = lookup(table.objects, id)
  if (!object) return 'Karte'
  if (object.kind === 'open') return componentName(manifest, object.componentId)
  const known = lookup(knownObjects, id)
  return known ? `Verdeckt: ${componentName(manifest, known)}` : 'Verdeckte Karte'
}

/** Beschreibt einen Schritt des Verlaufs in einem Satz. before ist der Stand davor. */
export function describeStep(manifest: GameManifest, { entry, table }: ReplayStep, before: TableState): string {
  const { action, seatId } = entry
  const person = seatId === null ? 'Spiel' : seatName(manifest, table, seatId)
  const nameIn = (state: TableState, id: string) => `„${objectName(manifest, { table: state, knownObjects: {} }, id)}“`
  const zoneName = (id: string) => `„${find(manifest.hiddenZones, id, 'Verdeckte Zone').name}“`
  const events = (ids: string[]) => (ids.length > 0 ? ` Ereignis: ${ids.map((id) => nameIn(table, id)).join(', ')}.` : '')
  const pile = (id: string) => `„${find(manifest.decks, table.piles[id]!.deckId, 'Deck').name}“`

  switch (action.type) {
    case 'SETUP':
      return `Die Partie beginnt.${events(action.eventObjectIds)}`
    case 'MOVE_PIECE':
      return `${person} bewegt ${nameIn(table, action.objectId)}${action.carriedObjectIds ? ' mit allem darauf' : ''}.`
    case 'FLIP_CARD':
      return action.face === 'up' ? `${person} deckt ${nameIn(table, action.objectId)} auf.` : `${person} verdeckt ${nameIn(before, action.objectId)}.`
    case 'DRAW_TO_HIDDEN_ZONE':
      return `${person} zieht ${action.count ?? 'Karten'} von ${pile(action.pileId)} nach ${zoneName(action.hiddenZoneId)}.`
    case 'PLAY_CARD':
      return `${person} spielt ${nameIn(table, action.objectId)}.`
    case 'TAKE_TO_HIDDEN_ZONE':
      return `${person} nimmt ${nameIn(before, action.objectId)} nach ${zoneName(action.hiddenZoneId)}.`
    case 'SHUFFLE_DECK':
      return `${person} mischt ${pile(action.pileId)}${action.collectedObjectIds.length > 0 ? ` mit ${action.collectedObjectIds.length} Karten vom Tisch` : ''}.`
    case 'DRAW_EVENT':
      return `${person} deckt ein Ereignis auf.${events(action.objectIds)}`
    case 'ROLL_DICE':
      return `${person} würfelt ${action.results.map(({ objectId, value }) => rollText(manifest, table, objectId, value)).join(', ')}.`
    case 'UPDATE_COUNTER': {
      const { name } = find(manifest.counters, action.counterId, 'Zähler')
      if (action.value === null) return `${person} ändert den geheimen Zähler „${name}“.`
      const owner = action.seatId === null ? '' : ` von ${seatName(manifest, table, action.seatId)}`
      return `${person} setzt „${name}“${owner} auf ${action.value}.`
    }
    case 'SET_STATUS_TOKEN': {
      const { name } = find(manifest.statusTokens, action.statusTokenId, 'Marker')
      return action.count === 0 ? `${person} entfernt den Marker „${name}“.` : `${person} legt den Marker „${name}“.`
    }
    case 'MOVE_STATUS_TOKEN':
      return `${person} versetzt den Marker „${find(manifest.statusTokens, action.statusTokenId, 'Marker').name}“.`
    case 'SET_PHASE':
      return `Phase „${find(manifest.phases ?? [], action.phaseId, 'Phase').name}“ beginnt.`
    case 'END_TURN':
      return `${person} beendet den Zug.${events(action.eventObjectIds)}`
    case 'FINISH_GAME':
      return `${person} beendet die Partie.`
    case 'TAKE_SEAT':
    case 'LEAVE_SEAT':
      return `${seatName(manifest, table, action.seatId)} ${action.type === 'TAKE_SEAT' ? 'kommt dazu' : 'geht'}.`
    case 'UNDO':
      return `${person} nimmt eine Aktion zurück.`
  }
}

function rollText(manifest: GameManifest, table: TableState, objectId: string, value: number): string {
  const object = table.objects[objectId]
  const component = object?.kind === 'open' ? find(manifest.components, object.componentId, 'Material') : null
  return component?.kind === 'die' ? (component.labels?.[value - 1] ?? `${value}`) : `${value}`
}
