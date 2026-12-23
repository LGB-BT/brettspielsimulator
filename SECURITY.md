# Sicherheit

## Schwachstelle melden

Bitte **kein öffentliches Issue** eröffnen, sondern im Repository unter *Security → Report a vulnerability* melden. Hilfreich sind Beschreibung, Schritte zum Nachstellen und mögliche Auswirkung. Bitte keine Daten anderer Personen abrufen und vor einer Veröffentlichung Zeit für eine Korrektur lassen.

Unterstützt wird der aktuelle Stand von `main`.

> **Für Betreiber:** Die Funktion muss einmalig unter *Settings → Security* („Private vulnerability reporting“) eingeschaltet werden.

## Grundsatz: Spielpakete sind Daten, kein Code

Spielpakete stammen von Fremden und gelten als nicht vertrauenswürdig. Sie enthalten deshalb **kein JavaScript, kein HTML, kein CSS, kein WebAssembly und keine Shader**. Dafür gibt es auch keine Ausnahme und kein Plugin-System.

Die eingebauten Spiele in `src/house-games` sind eigener Programmcode und werden wie der Rest geprüft und gebaut. Sie laufen auf der Seite `spielen.html`, die keine Spielpakete lädt.

### Bereits umgesetzt

| Schutz | Ort |
| --- | --- |
| Unbekannte Felder machen ein Manifest ungültig | `game.manifest.schema.json` |
| Assets nur als relative Pfade unter `assets/`, keine URLs, kein `..` | `game.manifest.schema.json` |
| Nur `png`, `jpg`, `jpeg`, `webp`, `avif`, `svg` und `glb`; Dateisignatur und Bildmaße müssen passen | `asset-formats.ts` |
| Pakete mit anderen Dateitypen (außer Text wie `README.md`) werden abgelehnt | `validate-package.ts` |
| Limits für Dateizahl, Größe, Bildmaße und Eckpunkte, bei ZIP-Dateien schon vor dem Entpacken | `limits.ts`, `package-source.ts` |
| SVG ohne Skripte, Ereignisse und externe Verweise (zusätzliche Schicht) | `asset-formats.ts` |
| GLB nur in sich geschlossen und ohne Erweiterungen, die einen Decoder nachladen | `asset-formats.ts` |
| Prüffunktionen werden beim Build erzeugt, der Browser braucht kein `eval` | `generate-types.mjs` |
| Befehle werden vor der Ausführung gegen ihr Schema geprüft | `execute.ts` |
| Gesicherte Partien werden vor dem Öffnen geprüft: Schema, Verweise und jeder frühere Stand | `game-state.ts`, `backup.ts` |
| Patch-Pfade ohne `__proto__`, `constructor`, `prototype` | `table-state.schema.json`, `private-state.schema.json` |
| Verdeckte Objekte können im öffentlichen Stand keine Identität tragen | `table-state.schema.json` |
| Nachrichten anderer Browser werden auf Form, Größe und Schema geprüft, bevor etwas davon benutzt wird | `protocol.ts`, `table-host.ts`, `table-client.ts` |
| Live-Partien der Klassiker: Gäste senden nur Zugnummern, empfangene Stände dürfen kein Markup enthalten | `match.ts` |
| Live-Runden sind Ende-zu-Ende verschlüsselt; verlorene, wiederholte oder aufgezeichnete Nachrichten beenden die Verbindung oder bleiben wirkungslos | `room-key.ts`, `link.ts` |
| Content Security Policy ohne Inline-Skripte und `eval`; fremde Adressen nur für die Verbindung in Live-Runden. Einzige Lockerung: `style`-Attribute auf `spielen.html` | `vite.config.ts` |

### Verbindlich für die Implementierung

- **Prüfen vor Benutzen:** Alles aus dem Netz läuft durch `readGuestMessage` oder `readHostMessage`, Spielstände und Schritte zusätzlich durch `validateDocument`.
- **SVG nur als Bild:** Anzeige über `<img>` oder Canvas mit Blob-URL, nie eingebettet im DOM. So laufen enthaltene Skripte nicht.
- **Text bleibt Text:** Kein `dangerouslySetInnerHTML` für Inhalte aus Paketen oder von Mitspielenden.
- **Keine Nachlade-Adressen:** Schriften, Umgebungsbilder und Decoder liegen im Repository, nicht auf einem CDN.

## Verdeckte Informationen

Was ein Browser empfängt, kann die Person davor auslesen. Verdeckte Karten werden deshalb nicht nur ausgeblendet, sondern gar nicht erst gesendet:

- `table-state` enthält nur Anzahlen und Rückseiten.
- `private-state` mit `scope: seat` geht nur an die Person, die diesen Platz besetzt.
- `private-state` mit `scope: server` (Stapelreihenfolge) bekommt kein Gast.
- In Live-Runden läuft die Engine nur im Browser des Gastgebers. Dort wird gemischt, gezogen und gewürfelt, mit `createSecureRandom`.
- Der Tisch legt Platz und Uhrzeit eines Befehls selbst fest und übernimmt sie nie vom Gast.
- Beim Mischen oder Verdecken bekommen Karten neue IDs, damit sie nicht verfolgbar sind.

`tests/live.test.ts` prüft, dass keine Nachricht fremde Hände, Stapel oder Schlüssel enthält.

**Grenze: Der Gastgeber könnte schummeln.** Sein Browser speichert den ganzen Tisch samt aller verdeckten Karten und bestimmt den Zufall. Die Oberfläche zeigt ihm davon nichts, die Entwicklertools schon. Ohne unabhängigen Server lässt sich das nicht verhindern. Spielt mit Leuten, denen ihr vertraut.

Der Raumcode ist ein Schlüssel: Wer ihn hat, kann einen freien Platz nehmen. Der eigene Platz ist zusätzlich durch ein zufälliges Token geschützt, das nur der eigene Browser und der Gastgeber kennen. Mitspielende erfahren voneinander die IP-Adresse.

Beim Spielen an einem Gerät liegt die ganze Partie samt Stapelreihenfolge im Browser. Der Sichtschutz schützt vor zufälligen Blicken, nicht vor den Entwicklertools. Auch eine gesicherte Partie enthält alles im Klartext. Prüfsummen erkennen beschädigte Dateien, aber keine absichtliche Fälschung.

## Bekannte Grenzen

GitHub Pages erlaubt keine eigenen HTTP-Header. Die Content Security Policy steht darum im HTML und kann das Einbetten der Seite in fremde Seiten (`frame-ancestors`) nicht verhindern.
