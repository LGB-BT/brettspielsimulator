import { find, type Face, type GameManifest, type TableObject } from '../engine/index.ts'

/** Sichtbare Seite einer Karte: Vorderseite, wenn man sie kennt, sonst die Rückseite des Decks. */
export function cardFace(manifest: GameManifest, deckId: string, componentId: string | undefined): Face {
  const card = componentId === undefined ? null : find(manifest.components, componentId, 'Karte')
  return card?.kind === 'card' ? card.front : find(manifest.decks, deckId, 'Deck').back
}

/** Bedruckte Seite eines Objekts. null für Figuren und Würfel. knownId: selbst verdeckt ausgelegte Karte. */
export function printedFace(manifest: GameManifest, object: TableObject, knownId: string | undefined): Face | null {
  const componentId = object.kind === 'open' ? object.componentId : knownId
  if (object.deckId !== undefined) return cardFace(manifest, object.deckId, componentId)
  const component = componentId === undefined ? null : find(manifest.components, componentId, 'Material')
  if (component?.kind === 'card') return component.front
  return component?.kind === 'board' ? component.face : null
}
