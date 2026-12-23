# app

Verbindet Bibliothek, Engine und Darstellung zu einer Partie.

- `game-session.ts` hält die laufende Partie und gibt Befehle an den `TransportAdapter` aus `src/net` weiter. Ob die Engine hier oder beim Gastgeber läuft, spielt für den Rest keine Rolle.
- `live-tables.ts` erstellt und öffnet gemeinsame Tische und speichert sie.
- In Live-Runden enthält der Stand nur öffentliche Daten und den eigenen Platz. `session.room` nennt die Mitspielenden und ist bei lokalen Partien `null`.
- Die Oberfläche liest nur `usePlayerView`, nie die privaten Dokumente. Bei aktivem Sichtschutz enthält diese Ansicht keine Geheimnisse. Ausnahme ist der Testtisch (`mode: sandbox`) mit `useAllViews`.
- `backup.ts` schreibt und liest Sicherungsdateien. Gelesenes wird vollständig geprüft, bevor es benutzt wird.
- `drag.ts` verbindet das Ziehen zwischen 2D-Oberfläche und Tisch: Handkarten und Marker.
- `table-settings.ts` hält Unterlage, Raster und Ansicht. Sie gehören nicht zum Spielstand.
- `names.ts` beschreibt Schritte in Worten und darf dabei nichts Verdecktes verraten.
