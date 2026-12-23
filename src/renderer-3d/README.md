# renderer-3d

Tisch, Spielmaterial, Kamera und Physik mit React Three Fiber, drei und Rapier.

- Liest den Spielstand und löst Aktionen aus, verändert ihn aber nie direkt.
- Positionen im Spielstand sind Millimeter; umgerechnet wird nur hier.
- Eine Szeneneinheit sind 100 mm. `position.y` ist die Unterseite eines Objekts.
- Physik ist reine Darstellung und nur für Würfel im Einsatz: Der Wurf wird vorab simuliert und der Würfel so gedreht, dass das Ergebnis aus dem Spielstand oben liegt.
- `measures.ts`, `stacking.ts` und `views.ts` kennen kein Three.js, damit die 2D-Oberfläche sie ohne das große 3D-Bündel nutzen kann.
- Holz und Filz werden in einem Web Worker berechnet statt geladen. Bis dahin ist der Tisch einfarbig.
- Gezeichnet wird nur bei Änderungen (`frameloop="demand"`).
- Keine drei-Funktionen, die Dateien vom CDN laden (`Environment preset`, Standardschrift von `Text`, Draco-Decoder).
