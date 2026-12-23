# library

Spielpakete importieren, prüfen und in IndexedDB speichern.

1. `readDrop`, `readZip` oder `readFileList` liefern die Dateiliste, ohne Inhalte zu laden.
2. `validatePackage` prüft Pfade und Limits, Manifest, Verweise und dann jede Datei. Meldungen sind für die Anzeige gedacht.
3. `PackageStore` speichert das Paket ganz oder gar nicht. Jede Version bleibt einzeln erhalten, weil Spielstände auf ID und Version verweisen.
4. `SavedGameStore` speichert laufende Partien, `LiveTableStore` gemeinsame Tische.
5. `createAssetUrls` liefert Blob-Adressen für die Anzeige.

Regeln:

- Nur lokale Dateien. Keine Downloader oder Importer für fremde Plattformen.
- Rechteinhaber und Lizenz werden in der Bibliothek immer angezeigt.
- `bundled-games.ts` bringt die Spiele aus `spiele/` und `examples/` mit. Das Regal lädt nur Manifest und Titelbild, `ensureBundled` holt den Rest beim Öffnen und nach jeder Änderung neu. Sie durchlaufen dieselbe Prüfung wie fremde Pakete; ihre ID und Version sind für importierte Pakete gesperrt.
