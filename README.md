# Brettspielsimulator

Quelloffenes Spieleregal im Browser: Klassiker und eigene Spiele mit Computergegnern, dazu ein freier Tisch für Karten-, Rollen- und Szenariospiele. 3D-Tisch mit Physik, scharfe Karten im 2D-Layer, allein, reihum oder live mit anderen.

**Stand:** An einem Gerät kann man reihum spielen oder eigene Spiele am Testtisch ausprobieren. Live-Runden verbinden die Browser direkt miteinander. Einen eigenen Server oder ein Konto braucht niemand, GitHub Pages genügt.

## Loslegen

Voraussetzung ist Node.js 24 oder neuer.

```
npm ci
npm test
npm run dev
```

## Aufbau

| Ordner | Aufgabe |
| --- | --- |
| `src/ui` | Start-Hub, Leisten und Werkzeuge am Tisch |
| `src/app` | Laufende Partie, Replay, Sicherungsdatei |
| `src/engine` | Schemas, Typen, Befehle, Undo, Replay, Sichtbarkeit. Kennt weder React noch Netzwerk. |
| `src/renderer-3d` | Tisch, Figuren, Würfelwurf |
| `src/renderer-2d` | Kartenbilder, Handkarten, Zähler, Marker, Notizen |
| `src/net` | Live-Runden: Tisch beim Gastgeber, Plätze der Gäste, verschlüsselte Verbindung |
| `src/library` | Spielpakete laden und prüfen, Pakete und Partien lokal speichern |
| `src/house-games` | Eingebaute Spiele mit Regelprüfung: Klassiker, Schattenwacht, Haldenhelden |
| `spiele` | Deine Spiele. Was hier liegt, haben alle auf der Seite. |
| `examples` | Beispielpakete, bei jedem Testlauf geprüft |

## Start

- **Regal:** Schachtel anklicken, dann zeigt sie Deckel, Spielerzahl und Beschreibung.
- **Klassiker** (Vier in einer Reihe, Mühle, Dame, Ludo): mit Regelprüfung, gegen den Computer, an einem Gerät oder live. Codes dieser Partien beginnen mit P.
- **Unsere Spiele** (Schattenwacht, Haldenhelden): kooperative Kampagnen an einem Gerät, freie Plätze übernimmt der Computer. [Mehr dazu](src/house-games/README.md)
- **Am 3D-Tisch:** Spielpakete ohne Regelprüfung. Eigene Pakete als ZIP-Datei oder Ordner auf die Seite ziehen.
- **Lizenz-Schild:** Kommt aus `license.spdx` im Manifest. `LicenseRef-Eigenkreation` erscheint als „Eigenkreation“.
- **Reihum spielen:** Das Gerät wandert, vor jedem Wechsel verdeckt ein Sichtschutz Hände und Rollen.
- **Testtisch:** Alle Plätze gehören dir. Wechseln über die Reiter an der Hand oder Umschalt + 1 bis 9, unter „Plätze“ liegen alle Hände und Rollen offen. Ob ein Tisch ein Testtisch ist, steht ab dem Erstellen fest.

## Live-Runde

- **Einladen:** Tisch erstellen, Link oder Raumcode verschicken, beginnen. Wer beitritt, wählt Spitznamen und Platz.
- **Der Tisch liegt beim Gastgeber:** in dem Browser, der ihn erstellt hat. Solange er dort geöffnet ist, können alle spielen. Schließt man ihn, pausiert die Runde und geht später unter „Live-Runden“ mit demselben Link weiter.
- **Alle sehen** Züge, Würfelwürfe, Mauszeiger und Blickrichtung der anderen sofort. „Du bist dran“ steht am Tisch und im Titel des Tabs.
- **Eigene Spiele:** Spiele aus dem Ordner [`spiele`](spiele/README.md) haben alle automatisch. Nur ein selbst importiertes Spiel brauchen alle am Tisch als Datei; fehlt es, fragt die Seite danach.
- **Platz verloren:** Der Platz gehört zum Browser. Nach einem Gerätewechsel oder gelöschten Websitedaten gibt ihn der Gastgeber unter „Plätze“ frei, dann lässt er sich über den Link neu nehmen.
- **Keine Verbindung:** Lässt ein Netz keine Direktverbindung zu, läuft die Runde nach rund zehn Sekunden verschlüsselt über öffentliche MQTT-Server.
- **Vertrauen:** Beim Gastgeber liegen auch alle verdeckten Karten im Browser. Zu sehen sind sie nicht, mit Entwicklertools aber zu finden.

## Am Tisch

- **Bewegen:** Figuren und Karten ziehen. Ein Rahmen zeigt den Landeplatz; das Raster lässt sich abschalten. Ziehen an einer freien Stelle dreht die Ansicht, das Mausrad zoomt, Rechtsziehen verschiebt.
- **Stapeln:** Gleich große Teile rasten aufeinander ein. Was auf einem Teil liegt, wandert mit; mit gedrückter Umschalttaste bewegt sich der ganze Stapel.
- **Ansichten:** Tisch (Taste 0), von oben (O), Spielplan (P) und der Blick von jedem Platz (1 bis 6).
- **Auswählen:** Ein Klick zeigt, was mit einem Objekt oder Stapel möglich ist. Die Liste „Auf dem Tisch“ bietet dieselbe Auswahl per Tastatur.
- **Ausspielen:** Handkarte auf den Tisch ziehen, auf Wunsch verdeckt. Oder anklicken und den Platz wählen. Eine Karte zurück auf die Hand ziehen nimmt sie auf.
- **Lupe:** Kurz über einer Karte bleiben vergrößert sie, Rechtsklick öffnet Karten und Pläne bildschirmfüllend.
- **Marker und Notizen:** Marker aus der Leiste auf Teile, Zonen oder Plätze ziehen und dort wieder wegziehen. Notizzettel sieht nur, wer sie geschrieben hat.
- **Weitergeben:** „Zug beenden“ oder „Weitergeben“ (unter „Plätze“) verdeckt den Bildschirm, bis die nächste Person übernimmt.
- **Fortsetzen:** Lokale Partien: Der Stand wird laufend im Browser gespeichert und steht auf der Startseite unter „Weiterspielen“.
- **Verlauf:** Schritt für Schritt oder Zug für Zug zurückspulen und abspielen. Der Spielstand ändert sich dabei nicht.
- **Sichern:** Bei lokalen Partien unter „Partie“ die ganze Partie als JSON-Datei sichern oder laden. Die Datei enthält auch alle verdeckten Karten.

## Datenmodell

Die JSON-Schemas in `src/engine/schemas/` sind die einzige Quelle, TypeScript-Typen und Prüffunktionen werden daraus erzeugt (`npm run types:generate`).

| Dokument | Inhalt | Wer darf lesen |
| --- | --- | --- |
| `game.manifest.json` | Spielpaket: Lizenz, Assets, Material, Decks, Zonen, Marker, Zähler, Szenarien | alle |
| `table-state.json` | Öffentlicher Spielstand mit Aktionsverlauf | alle am Tisch |
| `private-state.<seat>.json` | Handkarten, Rolle, geheime Zähler, Notizen | nur dieser Platz |
| `private-state.server.json` | Reihenfolge der Stapel, verdeckt liegende Karten | niemand |

**Undo und Replay:** Jeder Eintrag im `actionLog` enthält `patch` und `inversePatch`. Rückwärts angewendet führen sie zum Spielbeginn, vorwärts wieder zum aktuellen Stand, auch wenn sich die Regeln der Engine später ändern. Geheime Änderungen stehen unter derselben `seq` im privaten Log. Einträge werden nie gelöscht; ein Undo ist selbst ein Eintrag. Einmal Aufgedecktes bleibt den Mitspielenden natürlich bekannt.

Beispiele für alle Dokumente: [Manifest](examples/nacht-am-leuchtturm/game.manifest.json), [Spielstand](tests/fixtures/table-state.json), [privater Stand](tests/fixtures/private-state.nord.json).

## Engine

```ts
import { createGame, createSecureRandom, execute, getVisibleStateForPlayer, replaySinceLastTurn } from './src/engine/index.ts'

const random = createSecureRandom()
const now = () => new Date().toISOString()

let state = createGame({ manifest, scenarioId: 'ruhige-nacht', tableId, mode: 'live', players, now: now(), random })
state = execute(state, { type: 'END_TURN' }, { manifest, seatId: 'nord', now: now(), random })

getVisibleStateForPlayer(state, 'ost')      // fremde Karten nur als Rückseiten
replaySinceLastTurn(state.table, 'nord')    // Was ist seit meinem letzten Zug passiert?
```

- **Befehl und Ereignis:** Ein Befehl (`command.schema.json`) wird geprüft und ergibt genau einen Log-Eintrag. Unzulässige Befehle werfen `EngineError`, der Stand bleibt unverändert.
- **Deterministisch:** Zeit und Zufall kommen von außen. Gleicher Startwert, gleiche Partie.
- **Snapshot-Referenz:** Jeder Log-Eintrag nennt Revision und Prüfsumme des Stands davor. `gameAt` stellt ihn wieder her, `findLogMismatch` findet Abweichungen, `checkGameState` prüft einen fremden Spielstand samt Geheimnissen und ganzem Verlauf.
- **Undo:** Zurücknehmen kann man nur die letzte Aktion, und nur die eigene.
- **Spielregeln** setzt die Engine nicht durch. Sie sorgt für Ordnung am Tisch, die Regeln stehen in der Beschreibung des Pakets.

## Beispielpakete

| Paket | Zeigt |
| --- | --- |
| [Rund um den See](examples/rund-um-den-see/game.manifest.json) | Würfel, Figuren je Platz, Zähler, Marker |
| [Nacht am Leuchtturm](examples/nacht-am-leuchtturm/game.manifest.json) | Geheime Rollen, Handkarten, Ereignisstapel, öffentliche und geheime Zähler, zwei Szenarien |

Eigenes Spiel: Ordner nach [`spiele`](spiele/README.md) kopieren, im Manifest `id` und `title` ändern, Grafiken austauschen. Zum Ausprobieren genügt es, den Ordner auf die Startseite zu ziehen.

## Veröffentlichen

1. Repository auf GitHub anlegen, Standardbranch `main`.
2. *Settings → Pages → Source* auf **GitHub Actions** stellen.
3. Dateien auf `main` hochladen. Der Workflow prüft, baut und veröffentlicht die Seite.

Die Seite ist für alle erreichbar, die ihre Adresse kennen. Wer sie nicht nur für sich und Bekannte betreibt, füllt vorher die Vorlage [PRIVACY.md](PRIVACY.md) aus.

Bei eigener Domain oder einem Repository `<name>.github.io` zusätzlich die Variable `PAGES_BASE_PATH` auf `/` setzen.

## Lizenz und Regeln

Der Code steht unter [MIT](LICENSE), **ausgenommen Schattenwacht und Haldenhelden**: Das sind eigene Spiele, alle Rechte vorbehalten ([Einzelheiten](src/house-games/README.md#rechte)). Spielpakete haben eigene Lizenzen, siehe `license` im jeweiligen Manifest; die Beispielpakete sind CC0. Geschützte Inhalte kommerzieller Spiele sind nicht erlaubt.

[Mitwirken](CONTRIBUTING.md) · [Sicherheit](SECURITY.md) · [Datenschutz](PRIVACY.md)
