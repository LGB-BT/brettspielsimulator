# renderer-2d

Kartenbilder über Canvas, Handkarten, Zähler und Auswahl über HTML. Dazu Lupe, Markerleiste und Notizzettel.

- Texte aus Spielpaketen immer als Text ausgeben, nie als HTML.
- SVG-Dateien aus Paketen nur über `<img>` oder Canvas anzeigen.
- `printedFace` entscheidet, welche Seite einer Karte jemand sieht. Lupe und Auswahl nutzen nur diese Funktion.
- Kartenbilder werden hier erzeugt und an `renderer-3d` als Textur weitergegeben.
