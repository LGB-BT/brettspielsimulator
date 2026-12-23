# Deine Spiele

Jedes Spiel, das hier als Ordner liegt, ist nach dem Hochladen auf der Seite. Niemand muss etwas importieren.

```
spiele/
  mein-spiel/
    game.manifest.json
    assets/
      karte-1.png
```

1. Ordner des Spiels hierher kopieren. ZIP-Dateien vorher entpacken.
2. Auf GitHub hochladen. Nach einigen Minuten haben es alle.

- **Ändern:** Dateien ersetzen und wieder hochladen. Beim nächsten Öffnen der Seite bekommen alle die neue Fassung. Fallen Karten, Figuren oder Felder weg, zusätzlich `version` im Manifest erhöhen, damit angefangene Partien spielbar bleiben.
- **Fehler:** Vor dem Veröffentlichen wird jedes Spiel geprüft. Ist eines fehlerhaft, bleibt die bisherige Seite online, und unter *Actions* steht, was fehlt. Am eigenen Rechner prüft `npm test`.
- **Größe:** Höchstens 100 MB und 500 Dateien je Spiel, 10 MB je Bild. Geladen wird ein Spiel erst, wenn jemand es öffnet.
- **Öffentlich:** Was hier liegt, kann jeder herunterladen. Nur eigene oder frei lizenzierte Inhalte, keine Nachbauten, Bilder oder Texte gekaufter Spiele.
