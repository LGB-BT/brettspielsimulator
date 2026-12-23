# Eingebaute Spiele

Vier Klassiker und zwei eigene Spiele mit Regelprüfung und Computergegnern. Sie laufen auf der eigenen Seite `spielen.html` und sind Teil des Programms. Mit Spielpaketen (`spiele/`, `examples/`) haben sie nichts zu tun: Pakete enthalten nie Code und kommen auf diese Seite nicht.

| Datei | Aufgabe |
| --- | --- |
| `catalog.ts` | Titel, Texte, Farbe und Deckel der Schachteln im Regal |
| `app.js` | Wählt anhand der Adresse das Spiel: `#muehle`, `#schattenwacht`, `#partie=P-…` |
| `classics/logic.js` | Regeln und Computergegner von Vier in einer Reihe, Mühle, Dame und Ludo |
| `classics/boards.js` | Bretter als SVG |
| `classics/ui.js` | Einrichtung und Spieltisch der Klassiker |
| `classics/match.ts` | Live-Partien: Gastgeber und Gast, Nachrichten und ihre Prüfung |
| `schattenwacht/` | Regeln, Bot, Bilder und Oberfläche von Schattenwacht |
| `haldenhelden/` | Haldenhelden in einer Datei |

## Live-Partien der Klassiker

- Die Partie liegt im Browser des Gastgebers. Er prüft jeden Zug gegen die Regeln und würfelt.
- Ein Gast schickt nur die Nummer eines erlaubten Zugs und den Stand, auf den sie sich bezieht. Ändert sich die Reihenfolge in `moves`, `protocolVersion` in `match.ts` erhöhen.
- Verbindung und Verschlüsselung kommen aus `src/net`.
- Schattenwacht und Haldenhelden laufen an einem Gerät. Freie Plätze übernimmt der Computer.

## Speicher

Kampagnen, angefangene Partien und Einstellungen liegen im `localStorage` dieses Browsers, alle Einträge beginnen mit `bss-`.

## Rechte

- **Mühle, Dame:** gemeinfreie Spiele, eigene Umsetzung unter MIT.
- **Vier in einer Reihe, Ludo:** bekannte Spielprinzipien, bewusst ohne geschützte Markennamen und mit eigener Gestaltung. Bitte so lassen. Umsetzung unter MIT.
- **Schattenwacht und Haldenhelden** (Ordner `schattenwacht/` und `haldenhelden/`, ihre Deckel in `covers/`): eigene Spiele. Sie stehen **nicht** unter der MIT-Lizenz. Alle Rechte vorbehalten, Weitergabe und Bearbeitung nur mit Zustimmung.
- **Schriften:** SIL Open Font License, Texte in `public/schriftlizenzen.txt`.
