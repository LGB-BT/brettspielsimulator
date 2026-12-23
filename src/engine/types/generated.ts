/* Automatisch erzeugt aus src/engine/schemas. Nicht von Hand ändern: npm run types:generate */

export type Component = CardComponent | BoardComponent | PieceComponent | DieComponent
export type TableObject = OpenObject | ConcealedObject
/**
 * Öffentliche Beschreibung der Aktion. Nennt nie die Identität verdeckter Karten.
 */
export type GameAction =
  | SetupAction
  | SeatAction
  | MovePieceAction
  | DrawToHiddenZoneAction
  | PlayCardAction
  | TakeToHiddenZoneAction
  | FlipCardAction
  | ShuffleDeckAction
  | DrawEventAction
  | RollDiceAction
  | UpdateCounterAction
  | SetStatusTokenAction
  | MoveStatusTokenAction
  | SetPhaseAction
  | EndTurnAction
  | FinishGameAction
  | UndoAction
/**
 * Automatisch aufgedeckte Ereigniskarten.
 *
 * Items: Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
 */
export type EventObjectIds = string[]
/**
 * Geheimer Teil des Spielstands. Ein Dokument je Sitzplatz (nur für diesen lesbar) und eines für den Server (für niemanden lesbar).
 */
export type PrivateState = SeatPrivateState | ServerPrivateState
export type PrivateCards = PrivateCard[]
/**
 * Absicht einer Person am Tisch. Die Engine prüft sie und erzeugt daraus einen Log-Eintrag.
 */
export type GameCommand =
  | MovePieceCommand
  | FlipCardCommand
  | ShuffleDeckCommand
  | DrawToHiddenZoneCommand
  | PlayCardCommand
  | TakeToHiddenZoneCommand
  | DrawEventCommand
  | RollDiceCommand
  | UpdateCounterCommand
  | SetStatusTokenCommand
  | MoveStatusTokenCommand
  | SetPhaseCommand
  | EndTurnCommand
  | FinishGameCommand
  | UndoCommand
  | RedoCommand

export interface SchemaDocuments {
  manifest: GameManifest
  tableState: TableState
  privateState: PrivateState
  command: GameCommand
}
/**
 * Beschreibt ein Spielpaket (game.manifest.json). Rein deklarativ: enthält weder Code noch externe Adressen für Assets.
 */
export interface GameManifest {
  /**
   * Nur für Editor-Unterstützung.
   */
  $schema?: string
  schemaVersion: 1
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  title: string
  description?: string
  /**
   * Version nach semver.org, z. B. 1.2.0.
   */
  version: string
  /**
   * Sprache nach BCP 47, z. B. de oder en-GB.
   */
  language: string
  /**
   * @minItems 1
   */
  authors: string[]
  license: License
  players: PlayerRange
  /**
   * Sitzplätze in Zugreihenfolge.
   *
   * @minItems 1
   * @maxItems 16
   */
  seats: SeatDefinition[]
  assets: Assets
  /**
   * Alle Spielmaterial-Typen.
   */
  components: Component[]
  /**
   * Kartensätze: Aktions-, Rollen-, Ziel- oder Ereigniskarten.
   */
  decks: DeckDefinition[]
  /**
   * Öffentliche Bereiche auf dem Tisch.
   */
  zones: ZoneDefinition[]
  /**
   * Verdeckte Bereiche. Jeder ist an Sitzplätze gebunden.
   */
  hiddenZones: HiddenZoneDefinition[]
  /**
   * Frei definierbare Zustandsmarker.
   */
  statusTokens: StatusTokenDefinition[]
  /**
   * Zahlenwerte: Ressourcen, Leisten, Runden-Timer.
   */
  counters: CounterDefinition[]
  /**
   * Optionale Phasen eines Zuges, in Reihenfolge.
   */
  phases?: PhaseDefinition[]
  /**
   * @minItems 1
   */
  scenarios: ScenarioDefinition[]
}
/**
 * Lizenz des Spielpakets. Pflichtangabe; gilt für alle Inhalte ohne eigene Lizenzangabe.
 */
export interface License {
  /**
   * SPDX-Kennung, z. B. CC-BY-4.0, oder LicenseRef-<Name> für eigene Bedingungen.
   */
  spdx: string
  /**
   * Rechteinhaber.
   */
  holder: string
  url?: string
  /**
   * Gewünschter Namensnennungstext.
   */
  attribution?: string
}
export interface PlayerRange {
  min: number
  max: number
}
export interface SeatDefinition {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  /**
   * Farbe als #rrggbb.
   */
  color: string
}
/**
 * Dateien des Pakets. Pfade sind relativ zum Paketordner; URLs und '..' sind nicht möglich.
 */
export interface Assets {
  /**
   * 2D-Assets.
   */
  images: ImageAsset[]
  /**
   * 3D-Assets, nur in sich geschlossene GLB-Dateien.
   */
  models: ModelAsset[]
}
export interface ImageAsset {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  path: string
  /**
   * Alternativtext für Barrierefreiheit.
   */
  alt?: string
  license?: License
}
export interface ModelAsset {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  path: string
  license?: License
}
/**
 * Karte. Die Rückseite steht am Deck, damit verdeckte Karten ununterscheidbar sind.
 */
export interface CardComponent {
  kind: 'card'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  front: Face
  /**
   * Items: Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  tags?: string[]
}
/**
 * Seite einer Karte oder eines Plans. Text wird im 2D-Layer scharf gesetzt und nie als HTML interpretiert.
 */
export interface Face {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  imageId?: string
  /**
   * Farbe als #rrggbb.
   */
  color?: string
  title?: string
  body?: string
  footer?: string
}
export interface BoardComponent {
  kind: 'board'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  face: Face
  size: SizeMm
}
export interface SizeMm {
  width: number
  depth: number
  height: number
}
/**
 * Figur, Spielstein oder Plättchen: einfache Grundform oder eigenes 3D-Modell.
 */
export interface PieceComponent {
  kind: 'piece'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  /**
   * Farbe als #rrggbb.
   */
  color: string
  shape: PrimitiveShape | ModelShape
}
export interface PrimitiveShape {
  type: 'primitive'
  primitive: 'box' | 'cylinder' | 'cone' | 'sphere' | 'hexagon' | 'pawn'
  size: SizeMm
}
export interface ModelShape {
  type: 'model'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  modelId: string
  /**
   * Millimeter pro Modelleinheit.
   */
  scale: number
}
export interface DieComponent {
  kind: 'die'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  sides: 4 | 6 | 8 | 10 | 12 | 20
  /**
   * Farbe als #rrggbb.
   */
  color: string
  /**
   * Eigene Beschriftung, ein Eintrag je Seite.
   */
  labels?: string[]
}
export interface DeckDefinition {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  category: 'action' | 'role' | 'goal' | 'event' | 'resource' | 'other'
  back: Face
  cardSize: SizeMm
  /**
   * @minItems 1
   */
  cards: CardCount[]
}
export interface CardCount {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  componentId: string
  count: number
}
export interface ZoneDefinition {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  layout: 'free' | 'pile' | 'row' | 'grid'
  position: Vec3
  size: SizeMm
}
/**
 * Punkt in Millimetern. Ursprung ist die Tischmitte, y zeigt nach oben. Bei Spielmaterial ist die Mitte der Unterseite gemeint.
 */
export interface Vec3 {
  x: number
  y: number
  z: number
}
/**
 * Verdeckter Bereich je Sitzplatz. Die Inhalte stehen nie im öffentlichen Spielstand.
 */
export interface HiddenZoneDefinition {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  purpose: 'hand' | 'role' | 'secret-goal' | 'custom'
  /**
   * 'each' gilt für jeden besetzten Platz, sonst eine Liste von Seat-IDs.
   */
  seats: 'each' | string[]
  /**
   * Höchstzahl an Karten. Ohne Angabe unbegrenzt.
   */
  capacity?: number
  /**
   * Wer die Kartenanzahl sieht.
   */
  countVisibility: 'public' | 'owner'
  /**
   * Wann Inhalte aufgedeckt werden dürfen.
   */
  reveal: 'owner-choice' | 'game-end' | 'never'
}
export interface StatusTokenDefinition {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  description?: string
  /**
   * Farbe als #rrggbb.
   */
  color: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  imageId?: string
  /**
   * @minItems 1
   */
  attachTo: ('table' | 'seat' | 'zone' | 'object')[]
  /**
   * Höchstzahl gleicher Marker am selben Ziel.
   */
  maxStack: number
}
export interface CounterDefinition {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  /**
   * Ein Wert für den ganzen Tisch oder je Sitzplatz.
   */
  scope: 'table' | 'seat'
  display: 'number' | 'bar' | 'track' | 'timer'
  /**
   * 'owner' hält den Wert im privaten Spielstand; nur mit scope 'seat' erlaubt.
   */
  visibility: 'public' | 'owner'
  min: number
  max: number
  initial: number
  /**
   * Farbe als #rrggbb.
   */
  color?: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  imageId?: string
  autoStep?: CounterAutoStep
  /**
   * Beschriftete Stufen, z. B. 'Panik' ab 2.
   */
  thresholds?: CounterThreshold[]
}
/**
 * Automatische Änderung, z. B. für Runden-Timer.
 */
export interface CounterAutoStep {
  on: 'turn-end' | 'round-end'
  by: number
}
export interface CounterThreshold {
  value: number
  label: string
  /**
   * Farbe als #rrggbb.
   */
  color?: string
}
export interface PhaseDefinition {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
}
/**
 * Startaufstellung. Reihenfolge: Material, Stapel, Ereignis-Pools, Austeilen, Zähler, Marker.
 */
export interface ScenarioDefinition {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  description?: string
  players?: PlayerRange
  placements: Placement[]
  deckSetups: DeckSetup[]
  eventPools: EventPool[]
  deals: Deal[]
  counterOverrides: CounterOverride[]
  initialStatusTokens: InitialStatusToken[]
}
export interface Placement {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  componentId: string
  position: Vec3
  /**
   * Drehung um die Hochachse in Grad.
   */
  rotationDeg?: number
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  zoneId?: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  seatId?: string
  /**
   * Unverrückbar, z. B. der Spielplan.
   */
  locked?: boolean
}
export interface DeckSetup {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  deckId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  zoneId: string
  shuffle: boolean
  /**
   * Auswahl aus dem Deck für dieses Szenario. Ohne Angabe das ganze Deck.
   *
   * @minItems 1
   */
  cards?: CardCount[]
}
/**
 * Eigener Ereignisstapel des Szenarios mit Auslöser.
 */
export interface EventPool {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  name: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  deckId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  zoneId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  targetZoneId: string
  shuffle: boolean
  trigger: 'round-start' | 'turn-start' | 'manual'
  drawCount: number
  /**
   * Auswahl aus dem Deck. Ohne Angabe das ganze Deck.
   *
   * @minItems 1
   */
  cards?: CardCount[]
}
/**
 * Teilt Karten eines aufgebauten Decks in eine verdeckte Zone aus.
 */
export interface Deal {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  deckId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  hiddenZoneId: string
  /**
   * Karten je Sitzplatz.
   */
  count: number
}
export interface CounterOverride {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  counterId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  seatId?: string
  value: number
}
export interface InitialStatusToken {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  statusTokenId: string
  target:
    | {
        type: 'table'
      }
    | {
        type: 'seat' | 'zone' | 'placement'
        /**
         * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
         */
        id: string
      }
  count: number
}
/**
 * Öffentlicher Spielstand (table-state.json). Für alle am Tisch lesbar, daher ohne Identität verdeckter Karten. Diese steht in private-state.json.
 */
export interface TableState {
  /**
   * Nur für Editor-Unterstützung.
   */
  $schema?: string
  schemaVersion: 1
  tableId: string
  /**
   * Entspricht seq des letzten Log-Eintrags; dient der Konflikterkennung.
   */
  revision: number
  game: GameReference
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  scenarioId: string
  /**
   * Reihum an einem Gerät ('local'), Testtisch mit Einblick in alle Plätze ('sandbox'), gemeinsamer Tisch ('live'). 'async' gibt es nur noch in älteren Partien.
   */
  mode: 'local' | 'sandbox' | 'live' | 'async'
  status: 'setup' | 'running' | 'finished'
  /**
   * Fortlaufende Zugnummer; 0 während des Aufbaus.
   */
  turnNumber: number
  roundNumber: number
  /**
   * Wer am Zug ist; null beim Aufbau, nach Spielende oder bei freiem Spiel.
   */
  activeSeatId: string | null
  phaseId: string | null
  /**
   * Zugfrist im asynchronen Spiel.
   */
  turnDeadline: string | null
  /**
   * Schlüssel: Seat-ID.
   */
  seats: {
    [k: string]: SeatState
  }
  /**
   * Einzelne Objekte auf dem Tisch. Schlüssel: Objekt-ID.
   */
  objects: {
    [k: string]: TableObject
  }
  /**
   * Verdeckte Stapel. Schlüssel: Stapel-ID.
   */
  piles: {
    [k: string]: PileState
  }
  /**
   * Seat-ID → Zonen-ID → öffentlich sichtbarer Teil.
   */
  hiddenZones: {
    [k: string]: SeatHiddenZones
  }
  counters: CounterState
  statusTokens: StatusTokenState
  /**
   * Nur anfügbar, lückenlos ab seq 1. Rücknahmen sind eigene Einträge.
   */
  actionLog: ActionLogEntry[]
}
export interface GameReference {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  id: string
  /**
   * Version nach semver.org, z. B. 1.2.0.
   */
  version: string
}
export interface SeatState {
  /**
   * Zufällige ID ohne Bezug zur Person, null bei freiem Platz.
   */
  playerId: string | null
  /**
   * Selbst gewählter Anzeigename.
   */
  displayName: string | null
}
export interface OpenObject {
  kind: 'open'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  componentId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  deckId?: string
  position: Vec3
  rotation: Quaternion
  zoneId: string | null
  locked: boolean
  /**
   * Oben liegende Seite eines Würfels, 1-basiert.
   */
  dieValue?: number
}
/**
 * Drehung als Einheitsquaternion.
 */
export interface Quaternion {
  x: number
  y: number
  z: number
  w: number
}
/**
 * Verdeckt liegende Karte. Bewusst ohne componentId: Nur die Rückseite des Decks ist bekannt.
 */
export interface ConcealedObject {
  kind: 'concealed'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  deckId: string
  position: Vec3
  rotation: Quaternion
  zoneId: string | null
  locked: boolean
}
export interface PileState {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  deckId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  zoneId: string
  /**
   * Gesetzt, wenn der Stapel ein Ereignis-Pool ist.
   */
  eventPoolId: string | null
  count: number
}
export interface SeatHiddenZones {
  [k: string]: HiddenZoneSummary
}
export interface HiddenZoneSummary {
  /**
   * Sichtbare Rückseiten; null, wenn countVisibility 'owner' ist.
   */
  backs: BackCounts | null
}
/**
 * Deck-ID → Anzahl Karten mit dieser Rückseite. Ohne Reihenfolge.
 */
export interface BackCounts {
  [k: string]: number
}
/**
 * Nur öffentliche Zähler.
 */
export interface CounterState {
  table: CounterValues
  seats: {
    [k: string]: CounterValues
  }
}
/**
 * Zähler-ID → Wert.
 */
export interface CounterValues {
  [k: string]: number
}
export interface StatusTokenState {
  table: TokenCounts
  seats: {
    [k: string]: TokenCounts
  }
  zones: {
    [k: string]: TokenCounts
  }
  objects: {
    [k: string]: TokenCounts
  }
}
/**
 * Marker-ID → Anzahl.
 */
export interface TokenCounts {
  [k: string]: number
}
/**
 * Ein öffentlicher Spielschritt. patch und inversePatch erlauben Replay und Undo ohne erneutes Ausführen der Regeln.
 */
export interface ActionLogEntry {
  seq: number
  at: string
  turnNumber: number
  /**
   * null bei Systemaktionen.
   */
  seatId: string | null
  /**
   * Wer den Platz zu diesem Zeitpunkt besetzt hat; null bei Systemaktionen.
   */
  playerId: string | null
  snapshot: SnapshotReference
  action: GameAction
  /**
   * Items: Teilmenge von RFC 6902.
   */
  patch: (
    | {
        op: 'add' | 'replace'
        /**
         * JSON Pointer. revision, actionLog, Tisch- und Spielkennung sind ausgeschlossen.
         */
        path: string
        value: unknown
      }
    | {
        op: 'remove'
        /**
         * JSON Pointer. revision, actionLog, Tisch- und Spielkennung sind ausgeschlossen.
         */
        path: string
      }
  )[]
  /**
   * In genau dieser Reihenfolge anzuwenden.
   *
   * Items: Teilmenge von RFC 6902.
   */
  inversePatch: (
    | {
        op: 'add' | 'replace'
        /**
         * JSON Pointer. revision, actionLog, Tisch- und Spielkennung sind ausgeschlossen.
         */
        path: string
        value: unknown
      }
    | {
        op: 'remove'
        /**
         * JSON Pointer. revision, actionLog, Tisch- und Spielkennung sind ausgeschlossen.
         */
        path: string
      }
  )[]
}
/**
 * Verweis auf den öffentlichen Stand vor der Aktion. Er wird aus dem Log wiederhergestellt; die Prüfsumme deckt Abweichungen auf (kein Schutz gegen gezielte Fälschung).
 */
export interface SnapshotReference {
  revision: number
  checksum: string
}
export interface SetupAction {
  type: 'SETUP'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  scenarioId: string
  eventObjectIds: EventObjectIds
}
export interface SeatAction {
  type: 'TAKE_SEAT' | 'LEAVE_SEAT'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  seatId: string
}
export interface MovePieceAction {
  type: 'MOVE_PIECE'
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  objectId: string
  /**
   * Mitbewegte Objekte, die darauf lagen.
   *
   * Items: Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  carriedObjectIds?: string[]
}
/**
 * Karten vom Stapel in eine eigene verdeckte Zone.
 */
export interface DrawToHiddenZoneAction {
  type: 'DRAW_TO_HIDDEN_ZONE'
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  pileId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  hiddenZoneId: string
  /**
   * null, wenn die Anzahl geheim ist.
   */
  count: number | null
}
/**
 * Karte aus einer verdeckten Zone auf den Tisch, offen oder verdeckt.
 */
export interface PlayCardAction {
  type: 'PLAY_CARD'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  hiddenZoneId: string
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  objectId: string
}
/**
 * Objekt vom Tisch in eine verdeckte Zone nehmen.
 */
export interface TakeToHiddenZoneAction {
  type: 'TAKE_TO_HIDDEN_ZONE'
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  objectId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  hiddenZoneId: string
}
export interface FlipCardAction {
  type: 'FLIP_CARD'
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  objectId: string
  /**
   * Seite, die danach oben liegt.
   */
  face: 'up' | 'down'
}
export interface ShuffleDeckAction {
  type: 'SHUFFLE_DECK'
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  pileId: string
  /**
   * Vorher vom Tisch eingesammelte Karten, z. B. die Ablage.
   *
   * Items: Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  collectedObjectIds: string[]
}
export interface DrawEventAction {
  type: 'DRAW_EVENT'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  eventPoolId: string
  objectIds: EventObjectIds
}
/**
 * Das Ergebnis wird gespeichert, damit Replays unabhängig von der Physik gleich ablaufen.
 */
export interface RollDiceAction {
  type: 'ROLL_DICE'
  /**
   * @minItems 1
   */
  results: RollResult[]
}
export interface RollResult {
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  objectId: string
  value: number
}
export interface UpdateCounterAction {
  type: 'UPDATE_COUNTER'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  counterId: string
  /**
   * null bei Tisch-Zählern.
   */
  seatId: string | null
  /**
   * Neuer Wert; null, wenn der Zähler geheim ist.
   */
  value: number | null
}
export interface SetStatusTokenAction {
  type: 'SET_STATUS_TOKEN'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  statusTokenId: string
  target:
    | {
        type: 'table'
      }
    | {
        type: 'seat' | 'zone'
        /**
         * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
         */
        id: string
      }
    | {
        type: 'object'
        /**
         * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
         */
        id: string
      }
  count: number
}
export interface MoveStatusTokenAction {
  type: 'MOVE_STATUS_TOKEN'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  statusTokenId: string
  from:
    | {
        type: 'table'
      }
    | {
        type: 'seat' | 'zone'
        /**
         * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
         */
        id: string
      }
    | {
        type: 'object'
        /**
         * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
         */
        id: string
      }
  to:
    | {
        type: 'table'
      }
    | {
        type: 'seat' | 'zone'
        /**
         * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
         */
        id: string
      }
    | {
        type: 'object'
        /**
         * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
         */
        id: string
      }
}
export interface SetPhaseAction {
  type: 'SET_PHASE'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  phaseId: string
}
export interface EndTurnAction {
  type: 'END_TURN'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  nextSeatId: string
  eventObjectIds: EventObjectIds
}
export interface FinishGameAction {
  type: 'FINISH_GAME'
}
/**
 * Nimmt einen früheren Eintrag zurück. Redo ist das Zurücknehmen eines Undo.
 */
export interface UndoAction {
  type: 'UNDO'
  targetSeq: number
}
export interface SeatPrivateState {
  $schema?: string
  schemaVersion: 1
  scope: 'seat'
  tableId: string
  /**
   * Letzte berücksichtigte Revision des öffentlichen Spielstands.
   */
  revision: number
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  seatId: string
  /**
   * Zonen-ID → eigene Karten.
   */
  hiddenZones: {
    [k: string]: PrivateCards
  }
  knownObjects: ObjectIdentities
  counters: CounterValues
  /**
   * Notizzettel. Sie gehören nicht zum Spielverlauf und stehen deshalb nicht im Log.
   *
   * @maxItems 50
   */
  notes: Note[]
  actionLog: PrivateLogEntry[]
}
export interface PrivateCard {
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  cardId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  componentId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  deckId: string
}
/**
 * Verdeckt auf dem Tisch liegende Objekte, deren Identität hier bekannt ist: Objekt-ID → Material-ID.
 */
export interface ObjectIdentities {
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  [k: string]: string
}
export interface Note {
  id: string
  text: string
  color: 'yellow' | 'green' | 'blue' | 'pink'
  /**
   * Lage im Tischbereich: 0 ist links, 1 ist rechts.
   */
  x: number
  /**
   * 0 ist oben, 1 ist unten.
   */
  y: number
}
/**
 * Geheime Hälfte eines öffentlichen Log-Eintrags mit derselben seq.
 */
export interface PrivateLogEntry {
  seq: number
  /**
   * Items: Teilmenge von RFC 6902.
   */
  patch: (
    | {
        op: 'add' | 'replace'
        path: string
        value: unknown
      }
    | {
        op: 'remove'
        path: string
      }
  )[]
  /**
   * Items: Teilmenge von RFC 6902.
   */
  inversePatch: (
    | {
        op: 'add' | 'replace'
        path: string
        value: unknown
      }
    | {
        op: 'remove'
        path: string
      }
  )[]
}
export interface ServerPrivateState {
  $schema?: string
  schemaVersion: 1
  scope: 'server'
  tableId: string
  revision: number
  /**
   * Stapel-ID → Karten, oberste zuerst.
   */
  piles: {
    [k: string]: PrivateCards
  }
  knownObjects: ObjectIdentities
  actionLog: PrivateLogEntry[]
}
/**
 * Objekt verschieben oder drehen. Die Zone ergibt sich aus der Position.
 */
export interface MovePieceCommand {
  type: 'MOVE_PIECE'
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  objectId: string
  position: Vec3
  /**
   * Quaternion beliebiger Länge; die Engine normiert es.
   */
  rotation?: {
    x: number
    y: number
    z: number
    w: number
  }
  /**
   * Objekte, die darauf liegen und um dieselbe Strecke mitwandern.
   *
   * @minItems 1
   * @maxItems 200
   *
   * Items: Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  carriedObjectIds?: string[]
}
/**
 * Karte auf dem Tisch umdrehen.
 */
export interface FlipCardCommand {
  type: 'FLIP_CARD'
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  objectId: string
}
/**
 * Stapel mischen, auf Wunsch samt den Karten desselben Decks aus einer Zone (Ablage).
 */
export interface ShuffleDeckCommand {
  type: 'SHUFFLE_DECK'
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  pileId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  collectFromZoneId?: string
}
/**
 * Karten vom Stapel in die eigene verdeckte Zone ziehen.
 */
export interface DrawToHiddenZoneCommand {
  type: 'DRAW_TO_HIDDEN_ZONE'
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  pileId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  hiddenZoneId: string
  count: number
}
/**
 * Karte aus der eigenen verdeckten Zone auf den Tisch legen.
 */
export interface PlayCardCommand {
  type: 'PLAY_CARD'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  hiddenZoneId: string
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  cardId: string
  position: Vec3
  /**
   * Verdeckt ablegen. Ohne Angabe offen.
   */
  faceDown?: boolean
}
/**
 * Karte vom Tisch in die eigene verdeckte Zone nehmen.
 */
export interface TakeToHiddenZoneCommand {
  type: 'TAKE_TO_HIDDEN_ZONE'
  /**
   * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  objectId: string
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  hiddenZoneId: string
}
/**
 * Ereignis-Pool von Hand auslösen.
 */
export interface DrawEventCommand {
  type: 'DRAW_EVENT'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  eventPoolId: string
}
/**
 * Würfeln. Das Ergebnis bestimmt die Engine.
 */
export interface RollDiceCommand {
  type: 'ROLL_DICE'
  /**
   * @minItems 1
   * @maxItems 50
   *
   * Items: Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
   */
  objectIds: string[]
}
/**
 * Zähler setzen ('set') oder verändern ('add'). 'add' stoppt an min und max.
 */
export interface UpdateCounterCommand {
  type: 'UPDATE_COUNTER'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  counterId: string
  /**
   * null bei Tisch-Zählern.
   */
  seatId: string | null
  operation: 'set' | 'add'
  amount: number
}
/**
 * Anzahl eines Markers am Ziel festlegen; 0 entfernt ihn.
 */
export interface SetStatusTokenCommand {
  type: 'SET_STATUS_TOKEN'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  statusTokenId: string
  target:
    | {
        type: 'table'
      }
    | {
        type: 'seat' | 'zone'
        /**
         * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
         */
        id: string
      }
    | {
        type: 'object'
        /**
         * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
         */
        id: string
      }
  count: number
}
/**
 * Einen Marker von einem Ziel auf ein anderes legen.
 */
export interface MoveStatusTokenCommand {
  type: 'MOVE_STATUS_TOKEN'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  statusTokenId: string
  from:
    | {
        type: 'table'
      }
    | {
        type: 'seat' | 'zone'
        /**
         * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
         */
        id: string
      }
    | {
        type: 'object'
        /**
         * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
         */
        id: string
      }
  to:
    | {
        type: 'table'
      }
    | {
        type: 'seat' | 'zone'
        /**
         * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
         */
        id: string
      }
    | {
        type: 'object'
        /**
         * Undurchsichtige ID eines Exemplars. Darf nichts über das Material verraten und wird beim Mischen und beim Wechsel in oder aus einer verdeckten Zone neu vergeben.
         */
        id: string
      }
}
/**
 * Phase des laufenden Zuges wechseln.
 */
export interface SetPhaseCommand {
  type: 'SET_PHASE'
  /**
   * Kennung innerhalb eines Spielpakets (Kleinbuchstaben, Ziffern, Bindestrich).
   */
  phaseId: string
}
/**
 * Eigenen Zug beenden.
 */
export interface EndTurnCommand {
  type: 'END_TURN'
}
/**
 * Partie beenden.
 */
export interface FinishGameCommand {
  type: 'FINISH_GAME'
}
/**
 * Die letzte Aktion zurücknehmen, wenn sie die eigene war.
 */
export interface UndoCommand {
  type: 'UNDO'
}
/**
 * Die letzte eigene Rücknahme aufheben.
 */
export interface RedoCommand {
  type: 'REDO'
}
