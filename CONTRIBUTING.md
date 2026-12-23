# Mitwirken

Beiträge sind willkommen: Code, Dokumentation, Übersetzungen und eigene Spielpakete.

## Code beitragen

1. Repository forken und einen Branch anlegen.
2. `npm ci` ausführen.
3. Änderung umsetzen, bei neuem Verhalten mit Test.
4. Vor dem Pull Request prüfen:
   ```
   npm run types:check
   npm run typecheck
   npm test
   npm run build
   ```

Datentypen werden in `src/engine/schemas/` geändert, danach folgt `npm run types:generate`. Dateien mit `generated` im Namen nie von Hand bearbeiten. Änderungen, die bestehende Pakete oder Spielstände ungültig machen, brauchen eine neue `schemaVersion`.

Mit einem Beitrag stellst du deinen Code unter die [MIT-Lizenz](LICENSE) und bestätigst, dass du dazu berechtigt bist.

## Urheberrecht: Was hinein darf

Erlaubt sind:

- selbst erstellte Inhalte,
- gemeinfreie Inhalte,
- Inhalte unter einer Lizenz, die Weitergabe erlaubt. Quelle und Rechteinhaber stehen im Manifest, abweichende Lizenzen direkt am Asset.

Nicht angenommen werden:

- Marken, Logos, Illustrationen, Kartentexte, Regeltexte oder Scans kommerzieller Spiele,
- Nachbauten kommerzieller Spiele, auch unter anderem Namen oder mit ausgetauschter Grafik. Allgemein bekannte Spielprinzipien wie Mühle, Dame oder Ludo sind in eigener Gestaltung und ohne Markennamen in Ordnung,
- Scraper, Downloader, Importer für fremde Plattformen oder Links zu unerlaubten Kopien,
- Inhalte „nur für den privaten Gebrauch“ oder mit ungeklärter Herkunft.

Bei KI-erzeugten Bildern oder Texten bitte das Werkzeug im Pull Request nennen. Erkennbare fremde Figuren, Marken oder Nachahmungen einzelner Werke sind auch dann ausgeschlossen.

Im Zweifel bitte vorher ein Issue eröffnen, ohne das fragliche Material anzuhängen.

## Spielpaket beitragen

- Ordner `examples/<paket-id>/` mit `game.manifest.json` und `assets/`
- `license` ist Pflicht. Für eigene Inhalte bieten sich `CC0-1.0` oder `CC-BY-4.0` an. `LicenseRef-Eigenkreation` ist für Spiele gedacht, die du nur selbst nutzt, nicht für Beiträge.
- Nur Daten, kein Code. Erlaubte Formate stehen in [SECURITY.md](SECURITY.md).
- Keine Namen, Fotos oder andere Daten realer Personen ohne deren Einwilligung.
- Regeln in `description`, auf Wunsch zusätzlich eine `README.md`
- `npm test` prüft jedes Paket in `examples/` und `spiele/` automatisch. Für beide Ordner gelten dieselben Regeln zum Urheberrecht.

## Rechtsverletzung melden (Takedown)

Wer eigene Rechte durch einen Inhalt verletzt sieht, eröffnet ein Issue mit dem Titel „Takedown: …“ oder nutzt den in [PRIVACY.md](PRIVACY.md) genannten Kontakt, wenn die Meldung nicht öffentlich sein soll. Hilfreich sind:

1. das betroffene Werk und die Stellung als Rechteinhaber oder deren Vertretung,
2. die genaue Fundstelle (Datei oder Link),
3. eine kurze Begründung,
4. eine Kontaktmöglichkeit.

Bitte keine Ausweise oder vertraulichen Verträge in öffentliche Issues stellen.

So gehen wir vor:

- Plausibel beanstandete Inhalte werden zunächst entfernt, danach wird geklärt.
- Wer den Inhalt beigetragen hat, wird informiert und kann Stellung nehmen.
- Bestätigt sich die Verletzung, bleibt der Inhalt entfernt. Wenn nötig, wird er auch aus der Git-Historie gelöscht.
- Wer wiederholt Rechte verletzt, wird von Beiträgen ausgeschlossen.

Meldungen direkt an GitHub sind daneben jederzeit über das dortige [DMCA-Verfahren](https://docs.github.com/en/site-policy/content-removal-policies/dmca-takedown-policy) möglich.

## Umgang

Sachlich, freundlich, geduldig. Beleidigungen und Diskriminierung führen zum Ausschluss.
