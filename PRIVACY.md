# Datenschutzhinweise

> **Vorlage, noch nicht vollständig.** Wer eine Instanz veröffentlicht, ist dafür selbst verantwortlich und muss die mit `[…]` markierten Stellen ausfüllen, die Angaben prüfen und die Hinweise auf der Website verlinken. Sie ersetzen keine Rechtsberatung.

Stand: 23. Dezember 2026

## 1. Verantwortlich

[Name], [Anschrift], [E-Mail-Adresse]

## 2. Kurzfassung

- Keine Tracker, keine Analyse-Dienste, keine Werbung.
- Keine Schriften, Skripte oder Bilder von fremden Servern.
- Beim Aufruf der Website verarbeitet GitHub die IP-Adresse.
- Live-Runden verbinden die Browser der Mitspielenden direkt. Ein Spielstand liegt nur in ihren Browsern, nicht auf einem Server.

## 3. Aufruf der Website (GitHub Pages)

Die Website liegt bei GitHub Pages, einem Dienst der GitHub, Inc., USA. GitHub protokolliert und speichert beim Aufruf die IP-Adresse aus Sicherheitsgründen, auch ohne GitHub-Konto ([Angabe von GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)). Auf diese Protokolle haben wir keinen Zugriff.

- **Zweck:** Auslieferung und Sicherheit der Website
- **Rechtsgrundlage:** Art. 6 Abs. 1 lit. f DSGVO, berechtigtes Interesse an einem sicheren und einfachen Betrieb
- **Übermittlung in die USA:** [vor Veröffentlichung prüfen und Grundlage nennen, z. B. Angemessenheitsbeschluss zum EU-US Data Privacy Framework oder Standardvertragsklauseln]
- **Weitere Angaben:** [Datenschutzerklärung von GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)

## 4. Live-Runden

Verbindungen entstehen erst, wenn du eine Live-Runde erstellst, eine Einladung öffnest oder einen Raumcode eingibst.

| Wer | Bekommt | Wofür |
| --- | --- | --- |
| Mitspielende | IP-Adresse, Spitzname, Züge, Mauszeiger, Blickrichtung, Anwesenheit | Spielen am gemeinsamen Tisch |
| Wer den Tisch erstellt hat | zusätzlich verdeckte Karten und Notizen aller Plätze, gespeichert im eigenen Browser | Der Tisch läuft in diesem Browser |
| [PeerJS](https://peerjs.com/) (0.peerjs.com) | IP-Adresse, zufällige Kennung des Tischs, Verbindungsdaten | Vermittelt den Aufbau der Direktverbindung |
| Google (stun.l.google.com) | IP-Adresse | Nennt dem Browser seine öffentliche Adresse |
| Nur wenn keine Direktverbindung gelingt: EMQX (broker.emqx.io) und HiveMQ (broker.hivemq.com) | IP-Adresse, Zeit und Größe der verschlüsselten Nachrichten | Reichen die Nachrichten weiter |

- **Verschlüsselung:** Spielinhalte sind Ende-zu-Ende verschlüsselt. Der Schlüssel entsteht aus dem Raumcode, den keiner dieser Dienste bekommt.
- **Rechtsgrundlage:** Art. 6 Abs. 1 lit. b DSGVO (Bereitstellung der gewünschten Funktion)
- **Drittländer:** [vor Veröffentlichung prüfen, wo die genannten Dienste Daten verarbeiten und auf welcher Grundlage]

## 5. Speicherdauer

Der Betreiber dieser Seite speichert keine Spielstände. Sie bleiben im Browser der Person, die den Tisch erstellt hat, bis sie ihn dort löscht. Wie lange die Dienste aus Abschnitt 4 Verbindungsdaten aufbewahren: [prüfen und eintragen]

## 6. Speicherung im Browser

Es werden nur Daten gespeichert, die für ausdrücklich gewünschte Funktionen unbedingt erforderlich sind, etwa importierte Spielpakete, laufende Partien mit den eingegebenen Namen und Notizen sowie gemeinsame Tische samt dem Schlüssel zum eigenen Platz (IndexedDB), dazu Partien, Kampagnen, Spitzname und Einstellungen der eingebauten Spiele (`localStorage`) (§ 25 Abs. 2 Nr. 2 TDDDG). Spielpakete, Partien und Tische lassen sich auf der Startseite löschen, Live-Partien und Kampagnen im jeweiligen Spiel, alles zusammen über die Browsereinstellungen. Das bleibt auf dem Gerät, solange du es nicht teilst, etwa durch eine Live-Runde. Eine gesicherte Partie ist eine Datei auf dem eigenen Gerät und enthält ebenfalls Namen, Notizen und alle verdeckten Karten.

## 7. Deine Rechte

Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und **Widerspruch** gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 15 bis 21 DSGVO). Eine Nachricht an die Adresse in Abschnitt 1 genügt. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO).

Eine Pflicht zur Angabe von Daten besteht nicht. Ohne die Daten aus Abschnitt 4 ist aber kein gemeinsames Spielen möglich. Automatisierte Entscheidungen oder Profiling finden nicht statt.

## 8. Einsatz mit Kindern und in Schulen

Bitte Pseudonyme verwenden und keine Klarnamen, Fotos oder andere personenbezogene Daten in Spielpakete, Anzeigenamen oder Notizen eintragen. Vor dem Einsatz im Unterricht muss die Schule nach den für sie geltenden Regeln prüfen, ob und wie der Dienst genutzt werden darf.
