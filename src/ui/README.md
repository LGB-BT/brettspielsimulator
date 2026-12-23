# ui

Start-Hub und Bedienung am Tisch. Regal-Optik, wenig Text, viel Platz für den Tisch.

- `hub/`: Spieleregal, laufende Partien, Tisch erstellen, Einladung und Lobby.
- `route.ts` liest den Raumcode aus der Adresse (`#tisch=…`). So führen Neuladen, Zurück und Links an den richtigen Tisch.
- `table/`: Kopfzeile, Übersicht, Werkzeuge (Plätze, Verlauf, Regeln, Partie) und Sichtschutz. Kartenbilder, Hand und Marker liegen in `renderer-2d`.
- `styles.ts` und `src/index.css` enthalten Farben und Bausteine. Neue Teile nutzen diese statt eigener Farben. Schriften liegen im Paket (`src/fonts.css`) und kommen nie von fremden Servern.
- `panels.ts` merkt sich, was aufgeklappt ist. Auf schmalen Bildschirmen öffnen sich Werkzeuge als Blatt über dem Tisch.
- `useAllViews` liefert fremde Hände nur am Testtisch. Andere Teile der Oberfläche lesen Geheimes ausschließlich über `usePlayerView`.
- `useSession` zeigt im Replay einen früheren Stand. Wer die Gegenwart braucht (Speichern, Sichern, Verlauf), nimmt `useCurrentSession`.
