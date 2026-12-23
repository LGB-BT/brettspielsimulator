# net

Verbindet die Oberfläche mit dem Ort, an dem die Engine läuft. Einzige Stelle mit Netzwerkzugriff.

| Datei | Aufgabe |
| --- | --- |
| `transport.ts` | `TransportAdapter`: Befehle senden, Stände empfangen. Mehr kennt die Oberfläche nicht. |
| `local-sandbox-adapter.ts` | Engine im selben Browser: reihum, Testtisch, Tests |
| `table-host.ts` | Der gemeinsame Tisch im Browser des Gastgebers. Hier läuft die Engine. |
| `table-client.ts` | Ein Platz an diesem Tisch, beim Gast wie beim Gastgeber |
| `protocol.ts` | Nachrichten zwischen beiden und ihre Prüfung |
| `link.ts` | `Link` und `Network`: verschlüsselte Strecke, unabhängig vom Weg |
| `web-network.ts` | Wählt den Weg: `direct.ts` (WebRTC über PeerJS), sonst `relay.ts` (MQTT) |
| `room-key.ts`, `invite.ts` | Raumcode, Kennungen und Schlüssel daraus |

## Weg eines Zugs

1. Der Client schickt den Befehl an den Tisch. Figuren, Zähler und Marker zeigt er sofort an ihrem neuen Platz.
2. Der Tisch bestimmt Platz, Zeit und Zufall selbst, ruft `execute` auf und speichert.
3. Jeder verbundene Platz bekommt den Log-Eintrag und seinen eigenen geheimen Stand. Er wendet den Eintrag an, wenn Revision und Prüfsumme passen, sonst lässt er sich alles neu schicken.

## Regeln

- Der Gastgeber sitzt über `createLinkPair` wie ein Gast an seinem Tisch. So sieht auch seine Oberfläche keine fremden Karten.
- Eine Strecke liefert vollständig und in Reihenfolge, oder sie endet. Nach jedem neuen Aufbau schickt der Tisch den ganzen Stand.
- Jede Anfrage trägt eine `requestId`. Eine Wiederholung nach einem Abbruch führt sie nicht doppelt aus.
- Die MQTT-Server sind öffentliche Testserver. Der Umweg öffnet sich nur, wenn der direkte Weg scheitert, und Zeiger laufen dort seltener.
- PeerJS lädt erst, wenn jemand einen gemeinsamen Tisch öffnet.
- Ändert sich das Protokoll unverträglich, `protocolVersion` erhöhen.
