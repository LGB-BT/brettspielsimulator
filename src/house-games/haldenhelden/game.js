/* ================================================================
   HALDENHELDEN
   Kooperatives Schrott-Deckbuilding auf dem Müllplaneten Kippe.

   Aufbau (jeder Teil hat einen eigenen Kopfkommentar):
     PBD  Spieldaten: Karten, Helden, Bösewichte, Kapitel mit Akten, Nebenjobs, Fundstücke
     PBE  Regeln ohne DOM: reiner JSON-Zustand, jede Aktion über act(S, a) → { ok, S }
     PBB  Bot: plant den Zug eines Helden
     PBA  Artwork (eigene SVG-Zeichnungen, ein Stil: dicke Konturen, flache Farben)
     PB_CSS  Stil
     Oberfläche, Animationen
   ================================================================ */
export const Haldenhelden = (function () {
/* ---------------- Haldenhelden · Spieldaten ----------------
   Alles, was auf Karten, Bögen und Tafeln steht. Keine Logik.
   Karten: n Name, c Kosten, g Gilde, t Typ, p Bauteil, kk/kr/kb Ertrag, dr ziehen, fx Sondereffekt, bo Gildenbonus,
           ch Kette, al Bündnis, prep Vorbereitung, drc je gezogener Karte, joker, ws Werkstatt, wurf Würfeltabelle,
           kap ab Kapitel im Markt, fund Fundstück, tx Regeltext, fl Flavor */
var PBD = (function () {
  var LANES = ['W', 'H', 'O'];
  var LANE = {
    W: { n: 'Westkippe', b: 'Schrottschmiede', an: 'an der Schrottschmiede', zur: 'zur Schrottschmiede', auf: 'auf der Westkippe', der: 'der Westkippe', segen: '+1 Krawall je Zug' },
    H: { n: 'Hauptstraße', b: 'Kneipe', an: 'an der Kneipe', zur: 'zur Kneipe', auf: 'auf der Hauptstraße', der: 'der Hauptstraße', segen: 'Am Zugende 1 LP heilen' },
    O: { n: 'Ostkippe', b: 'Pfandautomat', an: 'am Pfandautomaten', zur: 'zum Pfandautomaten', auf: 'auf der Ostkippe', der: 'der Ostkippe', segen: '+1 Kronkorken je Zug · Gerümpel für 1 abgeben' }
  };
  var GUILD = { blech: 'Blech', draht: 'Draht', pfand: 'Pfand', funk: 'Funk' };
  var GUILDS = ['blech', 'draht', 'pfand', 'funk'];
  var PART = { Z: 'Zahnrad', K: 'Kabel', R: 'Rohr' };
  var TYPE = { schatz: 'Schatz', waffe: 'Waffe', werkzeug: 'Werkzeug', artefakt: 'Artefakt', gerumpel: 'Gerümpel', gadget: 'Gadget', bescheid: 'Bescheid' };

  var C = {};
  function def(k, o) { o.k = k; C[k] = o; }
  /* ---- Startkarten ---- */
  def('kk_blech', { n: 'Kronkorken', g: 'blech', t: 'schatz', kk: 1, tx: '+1 Kronkorken', fl: 'Die Währung von Kippe. Hält länger als jede Regierung.' });
  def('kk_draht', { n: 'Schraubendose', g: 'draht', t: 'schatz', kk: 1, tx: '+1 Kronkorken', fl: 'Hier sind alle Schrauben drin. Die richtige nie.' });
  def('kk_draht_z', { n: 'Schraubendose', g: 'draht', t: 'schatz', p: 'Z', kk: 1, tx: '+1 Kronkorken', fl: 'Hier sind alle Schrauben drin. Die richtige nie.' });
  def('kk_pfand', { n: 'Kronkorken', g: 'pfand', t: 'schatz', kk: 1, tx: '+1 Kronkorken', fl: 'Die Währung von Kippe. Hält länger als jede Regierung.' });
  def('kk_funk', { n: 'Kronkorken', g: 'funk', t: 'schatz', kk: 1, tx: '+1 Kronkorken', fl: 'Die Währung von Kippe. Hält länger als jede Regierung.' });
  def('rohrzange', { n: 'Rohrzange', g: 'blech', t: 'waffe', p: 'R', kr: 2, tx: '+2 Krawall', fl: 'Passt auf jedes Rohr und jeden Beamtenschädel.' });
  def('deckel', { n: 'Mülltonnendeckel', g: 'blech', t: 'waffe', p: 'R', kr: 1, fx: 'deckel', tx: '+1 Krawall. In der nächsten Abwurfphase verlierst du 2 LP weniger.', fl: 'Schild, Gong und Schlitten in einem.' });
  def('garagentor', { n: 'Garagentor', g: 'blech', t: 'waffe', p: 'R', kr: 2, fx: 'deckel3', tx: '+2 Krawall. In der nächsten Abwurfphase verlierst du 3 LP weniger.', fl: 'Noch mit Fernbedienung. Die Batterie ist leer.' });
  def('schlagring', { n: 'Kronkorken-Schlagring', g: 'blech', t: 'schatz', kk: 1, kr: 1, tx: '+1 Kronkorken, +1 Krawall', fl: 'Bezahlt wird später. Zugeschlagen sofort.' });
  def('tape', { n: 'Panzertape', t: 'werkzeug', p: 'K', kr: 1, kb: 1, c: 2, tx: '+1 Krawall, +1 Klebeband', fl: 'Wenn Panzertape es nicht reparieren kann, hast du nicht genug benutzt.' });
  def('loetkolben', { n: 'Lötkolben', g: 'draht', t: 'werkzeug', p: 'K', kb: 2, tx: '+2 Klebeband', fl: 'Heiß, zuverlässig und meistens am falschen Ende angefasst.' });
  def('anleitung', { n: 'Bastelanleitung', g: 'draht', t: 'werkzeug', p: 'Z', kb: 1, dr: 1, tx: '+1 Klebeband. Ziehe 1 Karte.', fl: 'Schritt 1: Schritt 2 überspringen.' });
  def('gabel', { n: 'Gabelschlüssel', g: 'draht', t: 'waffe', p: 'R', kr: 1, kb: 1, tx: '+1 Krawall, +1 Klebeband', fl: 'Größe 13. Passt nie, hilft immer.' });
  def('rolle', { n: 'Klebebandrolle', g: 'draht', t: 'werkzeug', p: 'K', kb: 1, tx: '+1 Klebeband', fl: 'Die kleine Schwester der Riesenkleberolle.' });
  def('flasche_s', { n: 'Pfandflasche', g: 'pfand', t: 'schatz', p: 'R', kk: 2, tx: '+2 Kronkorken', fl: '25 Cent oder ein sehr gutes Argument.' });
  def('schnorren', { n: 'Schnorren', g: 'pfand', t: 'schatz', kk: 1, kr: 1, fx: 'schnorren', tx: '+1 Kronkorken, +1 Krawall. Die nächste Karte, die du in diesem Zug kaufst, kostet 1 weniger.', fl: '„Haste mal ’nen Kronkorken? Nein? Dann gibt’s Ärger.“' });
  def('kumpel', { n: 'Kumpelgefallen', g: 'pfand', t: 'werkzeug', p: 'Z', fx: 'kumpel', tx: 'Ein anderer Held zieht 1 Karte.', fl: 'Fiete kennt einen, der einen kennt.' });
  def('stoersender', { n: 'Störsender', g: 'funk', t: 'waffe', p: 'K', kr: 2, dr: 1, tx: '+2 Krawall. Ziehe 1 Karte.', fl: 'Spielt auf allen Frequenzen Volksmusik.' });
  def('abhoeren', { n: 'Abhören', g: 'funk', t: 'werkzeug', p: 'K', fx: 'abhoeren', tx: 'Sieh die obersten 3 Abwurfkarten an und lege sie in beliebiger Reihenfolge zurück.', fl: 'Hochglanz telefoniert gern laut.' });
  def('falsch', { n: 'Falschmeldung', g: 'funk', t: 'werkzeug', p: 'Z', fx: 'falsch', tx: 'Die nächste Amtshandlung dieser Runde bleibt ohne Wirkung.', fl: '„Achtung, Achtung: Das Ordnungsamt hat heute geschlossen.“' });
  def('antennendraht', { n: 'Antennendraht', g: 'funk', t: 'schatz', p: 'K', kk: 1, kr: 1, tx: '+1 Kronkorken, +1 Krawall', fl: 'Empfängt auch Ohrfeigen.' });
  /* ---- Dauerstapel ---- */
  def('flasche', { n: 'Pfandflasche', g: 'pfand', t: 'schatz', p: 'R', kk: 2, c: 3, tx: '+2 Kronkorken', fl: '25 Cent oder ein sehr gutes Argument.' });
  /* ---- Markt, Grundkarten (Kapitel 1) ---- */
  def('fundsache', { n: 'Fundsache', c: 2, g: 'pfand', t: 'schatz', kk: 1, dr: 1, tx: '+1 Kronkorken. Ziehe 1 Karte.', fl: 'Lag einfach da. Gehört jetzt Fiete. Sagt Fiete.' });
  def('lappen', { n: 'Lappen', c: 2, g: 'draht', t: 'werkzeug', kb: 1, fx: 'heal2', bo: { kb: 1 }, tx: '+1 Klebeband. Ein Held heilt 2 LP. Gildenbonus (nach einer Draht-Karte): +1 Klebeband.', fl: 'Einmal benutzt. Von wem, will niemand wissen.' });
  def('schleuder', { n: 'Schleuder', c: 2, g: 'blech', t: 'waffe', p: 'R', kr: 2, tx: '+2 Krawall', fl: 'Gummi aus Hochglanz, Astgabel von der Kippe. Internationale Zusammenarbeit.' });
  def('dosentelefon', { n: 'Dosentelefon', c: 2, g: 'funk', t: 'werkzeug', p: 'K', dr: 1, fx: 'peek1', tx: 'Ziehe 1 Karte. Sieh die oberste Abwurfkarte an, du darfst sie unter das Abwurfdeck legen.', fl: 'Die Verbindung ist schlecht. Die Gesprächspartner auch.' });
  def('kettensaege', { n: 'Kettensäge ohne Kette', c: 3, g: 'blech', t: 'waffe', p: 'Z', kr: 3, bo: { kr: 1 }, tx: '+3 Krawall. Gildenbonus (nach einer Blech-Karte): +1 Krawall.', fl: 'Macht genauso viel Lärm wie mit Kette. Das reicht meistens.' });
  def('flickzeug', { n: 'Flickzeug', c: 3, g: 'draht', t: 'werkzeug', p: 'K', kb: 2, fx: 'heal2', tx: '+2 Klebeband. Ein Held heilt 2 LP.', fl: 'Hält alles zusammen außer Versprechen.' });
  def('minipresse', { n: 'Mini-Presse', c: 3, g: 'draht', t: 'werkzeug', p: 'Z', kb: 1, fx: 'press1', tx: '+1 Klebeband. Entferne 1 Karte aus Hand oder Ablage dauerhaft.', fl: 'Was reingeht, kommt als Würfel raus. Auch Socken.' });
  def('rohrpost', { n: 'Rohrpost abfangen', c: 3, g: 'funk', t: 'werkzeug', p: 'R', dr: 2, tx: 'Ziehe 2 Karten.', fl: 'Absender: Hochglanz. Empfänger: Hochglanz. Leser: wir.' });
  def('seifenkiste', { n: 'Seifenkiste', c: 3, g: 'funk', t: 'werkzeug', p: 'Z', dr: 1, fx: 'freemove', tx: 'Ziehe 1 Karte. Dein nächster Gebäudewechsel in diesem Zug kostet keine Karte.', fl: 'Bremsen werden überbewertet.' });
  def('waage', { n: 'Schwarzmarktwaage', c: 4, g: 'pfand', t: 'schatz', p: 'Z', kk: 2, dr: 1, bo: { kk: 1 }, tx: '+2 Kronkorken. Ziehe 1 Karte. Gildenbonus (nach einer Pfand-Karte): +1 Kronkorken.', fl: 'Wiegt immer zu deinen Gunsten. Sagt der Verkäufer.' });
  def('kuehltuer', { n: 'Kühlschranktür', c: 4, g: 'blech', t: 'waffe', p: 'R', kr: 2, kb: 1, tx: '+2 Krawall, +1 Klebeband', fl: 'Das Licht geht noch an, wenn man sie aufmacht. Leider auch im Kampf.' });
  def('stinkbombe', { n: 'Stinkbombe', c: 4, g: 'funk', t: 'waffe', p: 'R', kr: 2, fx: 'push1', tx: '+2 Krawall. Dränge einen Bösewicht 1 Feld zurück.', fl: 'Drei Wochen alte Fischsuppe. Unverkäuflich in Hochglanz, unbezahlbar hier.' });
  def('beschwerde', { n: 'Beschwerdeformular', c: 4, g: 'pfand', t: 'werkzeug', kk: 1, fx: 'beschwerde', tx: '+1 Kronkorken. Wähle einen Bösewicht: Sein Fluch wirkt in diesem Zug nicht.', fl: 'Formular 12c: Beschwerde über Formular 27b.' });
  def('abrissbirne', { n: 'Abrissbirne am Seil', c: 5, g: 'blech', t: 'waffe', p: 'R', kr: 3, bo: { kr: 2 }, tx: '+3 Krawall. Gildenbonus (nach einer Blech-Karte): +2 Krawall.', fl: 'Wer sie schwingt, sollte nicht direkt dahinter stehen.' });
  def('kleberolle', { n: 'Riesenkleberolle', c: 5, g: 'draht', t: 'werkzeug', p: 'K', kb: 3, bo: { fx: 'freebarr' }, tx: '+3 Klebeband. Gildenbonus (nach einer Draht-Karte): eine Barrikade kostenlos.', fl: 'Klebeband ist wie Liebe: Man hat nie genug, und es klebt überall.' });
  def('sixpack', { n: 'Dosenbier-Sixpack', c: 5, g: 'pfand', t: 'schatz', kk: 3, bo: { kk: 1 }, tx: '+3 Kronkorken. Gildenbonus (nach einer Pfand-Karte): +1 Kronkorken.', fl: 'Währung, Wurfgeschoss und Abendessen in einem.' });
  def('antennenhut', { n: 'Antennenhut', c: 5, g: 'funk', t: 'artefakt', p: 'K', fx: 'a_hut', tx: 'Bleibt liegen. Einmal pro Runde siehst du die oberste Abwurfkarte an und darfst sie unter das Abwurfdeck legen.', fl: 'Empfängt drei Sender und alle Gedanken von Frieda.' });
  def('rostpanzer', { n: 'Rostpanzer', c: 5, g: 'blech', t: 'artefakt', p: 'R', fx: 'a_panzer', tx: 'Bleibt liegen. Einmal pro Runde verlierst du 2 LP weniger.', fl: 'Rost schützt das Blech darunter. Theoretisch.' });
  def('magnetkran', { n: 'Magnetkran', c: 6, g: 'blech', t: 'waffe', p: 'Z', kr: 4, bo: { dr: 1 }, tx: '+4 Krawall. Gildenbonus (nach einer Blech-Karte): ziehe 1 Karte.', fl: 'Zieht alles an. Vor allem Ärger.' });
  def('notstrom', { n: 'Notstromaggregat', c: 6, g: 'draht', t: 'artefakt', p: 'K', fx: 'a_strom', tx: 'Bleibt liegen. In jedem deiner Züge +1 Klebeband.', fl: 'Läuft mit Diesel, Altöl oder sehr schlechter Laune.' });
  def('recyclinghof', { n: 'Recyclinghof', c: 6, g: 'draht', t: 'werkzeug', p: 'Z', fx: 'recycling', tx: 'Entferne bis zu 2 Gerümpel oder Bescheide aus Hand oder Ablage dauerhaft, je +1 Klebeband.', fl: 'Was du wegwirfst, wirft dich nicht mehr weg.' });
  def('pfandschluessel', { n: 'Pfandautomaten-Schlüssel', c: 6, g: 'pfand', t: 'artefakt', fx: 'a_schluessel', tx: 'Bleibt liegen. In jedem deiner Züge +1 Kronkorken.', fl: 'Der Automat zahlt aus. Ob er will oder nicht.' });
  def('schrottkanone', { n: 'Schrottkanone', c: 7, g: 'blech', t: 'artefakt', p: 'R', fx: 'a_kanone', tx: 'Bleibt liegen. In jedem Heldenzug erhält der aktive Held +1 Krawall.', fl: 'Kaliber: alles, was reinpasst.' });
  def('gullydeckel', { n: 'Goldener Gullydeckel', c: 8, g: 'pfand', t: 'schatz', p: 'Z', kk: 4, dr: 1, tx: '+4 Kronkorken. Ziehe 1 Karte.', fl: 'Hochglanz hat ihn verloren, Kippe hat ihn gefunden. Das nennt man Umverteilung.' });
  /* ---- Würfelkarten (ab Kapitel 1) ---- */
  def('wackelkanone', { n: 'Wackelkanone', c: 4, g: 'blech', t: 'waffe', p: 'R', kr: 2, wurf: [[1, 2, {}], [3, 4, { kr: 1 }], [5, 6, { kr: 3 }]], tx: '+2 Krawall. Würfle: 1–2 nichts · 3–4 +1 Krawall · 5–6 +3 Krawall.', fl: 'Trifft immer. Nur selten das Ziel.' });
  def('kurzschluss', { n: 'Kurzschluss-Kabel', c: 4, g: 'draht', t: 'werkzeug', p: 'K', kb: 1, wurf: [[1, 2, { kb: 1 }], [3, 4, { kb: 2 }], [5, 6, { rep: 1 }]], tx: '+1 Klebeband. Würfle: 1–2 +1 Klebeband · 3–4 +2 Klebeband · 5–6 entferne 1 Abrissmarke.', fl: 'Funken? Normal. Rauch? Auch normal. Feuer? Schon wieder normal.' });
  def('rubbellos', { n: 'Rubbellos', c: 3, g: 'pfand', t: 'schatz', wurf: [[1, 2, { kk: 1 }], [3, 4, { kk: 2 }], [5, 6, { kk: 3, dr: 1 }]], tx: 'Würfle: 1–2 +1 Kronkorken · 3–4 +2 Kronkorken · 5–6 +3 Kronkorken und ziehe 1 Karte.', fl: 'Leider nicht gewonnen. Aber fast!' });
  def('plueschwuerfel', { n: 'Plüschwürfel', c: 4, g: 'funk', t: 'artefakt', p: 'Z', dr: 1, fx: 'a_wuerfel', tx: 'Ziehe 1 Karte. Bleibt liegen: Einmal in jedem deiner Züge darfst du einen eigenen Wurf wiederholen.', fl: 'Weich, flauschig und auf fünf Seiten eine Sechs. Fast.' });
  /* ---- Kapitel 2: Ketten ---- */
  def('dosenstapel', { n: 'Dosenstapel', c: 4, g: 'blech', t: 'waffe', p: 'Z', kap: 2, kr: 2, ch: { g: 'blech', e: { kr: 1 } }, tx: '+2 Krawall. Für jede Blech-Karte, die du vorher in diesem Zug gespielt hast: +1 Krawall.', fl: 'Je höher der Stapel, desto lauter der Fall.' });
  def('kabelsalat', { n: 'Kabelsalat', c: 4, g: 'draht', t: 'werkzeug', p: 'K', kap: 2, kb: 1, ch: { g: 'draht', e: { kb: 1 } }, tx: '+1 Klebeband. Für jede Draht-Karte, die du vorher in diesem Zug gespielt hast: +1 Klebeband.', fl: 'Irgendwo ist ein Ende. Irgendwo.' });
  def('bonrolle', { n: 'Pfandbon-Rolle', c: 4, g: 'pfand', t: 'schatz', kap: 2, kk: 1, ch: { g: 'pfand', e: { kk: 1 } }, tx: '+1 Kronkorken. Für jede Pfand-Karte, die du vorher in diesem Zug gespielt hast: +1 Kronkorken.', fl: 'Drei Meter Bons, alle aus derselben Nacht.' });
  def('stillepost', { n: 'Stille Post', c: 4, g: 'funk', t: 'werkzeug', p: 'K', kap: 2, dr: 1, ch: { g: 'funk', e: { dr: 1 }, max: 2 }, tx: 'Ziehe 1 Karte. Für jede Funk-Karte, die du vorher in diesem Zug gespielt hast (höchstens 2): ziehe 1 Karte.', fl: 'Am Ende der Leitung kommt etwas ganz anderes an. Meistens Besseres.' });
  /* ---- Kapitel 3: Bündnisse ---- */
  def('flohmarkt', { n: 'Flohmarktstand', c: 5, g: 'pfand', t: 'schatz', p: 'Z', kap: 3, kk: 2, al: { n: 3, e: { dr: 2 } }, tx: '+2 Kronkorken. Karten aus 3 Gilden in diesem Zug, diese mitgezählt: ziehe 2 Karten.', fl: 'Alles muss raus. Auch das, was gar nicht dir gehört.' });
  def('taschenhammer', { n: 'Schweizer Taschenhammer', c: 6, g: 'blech', t: 'waffe', p: 'R', kap: 3, kr: 3, al: { n: 3, e: { kr: 3 } }, tx: '+3 Krawall. Karten aus 3 Gilden in diesem Zug, diese mitgezählt: +3 Krawall.', fl: 'Hammer, Zange, Korkenzieher und ein zweiter Hammer.' });
  def('nachbarhilfe', { n: 'Nachbarschaftshilfe', c: 5, g: 'draht', t: 'werkzeug', p: 'K', kap: 3, kb: 2, al: { n: 3, e: { kb: 1, rep: 1 } }, tx: '+2 Klebeband. Karten aus 3 Gilden in diesem Zug, diese mitgezählt: +1 Klebeband, entferne 1 Abrissmarke.', fl: 'Einer hält die Leiter, einer klebt, drei geben Tipps.' });
  def('wendehals', { n: 'Wendehals-Radio', c: 5, g: 'funk', t: 'werkzeug', p: 'K', kap: 3, dr: 1, joker: 1, tx: 'Ziehe 1 Karte. Zählt in diesem Zug als Karte jeder Gilde.', fl: 'Sendet für Hochglanz, empfängt für Kippe.' });
  /* ---- Kapitel 4: Vorbereitung und Nachziehen ---- */
  def('schleifbock', { n: 'Schleifbock', c: 3, g: 'blech', t: 'waffe', p: 'Z', kap: 4, kr: 1, prep: { g: 'blech', e: { kr: 2 } }, tx: '+1 Krawall. Deine nächste Blech-Karte in diesem Zug: +2 Krawall.', fl: 'Funken sprühen, die Laune steigt.' });
  def('sekundenkleber', { n: 'Sekundenkleber', c: 3, g: 'draht', t: 'werkzeug', kap: 4, kb: 1, prep: { g: 'draht', e: { kb: 2 } }, tx: '+1 Klebeband. Deine nächste Draht-Karte in diesem Zug: +2 Klebeband.', fl: 'Hält in Sekunden. Finger inklusive.' });
  def('rabattheft', { n: 'Rabattmarken-Heft', c: 3, g: 'pfand', t: 'schatz', kap: 4, kk: 1, bo: { kk: 1 }, tx: '+1 Kronkorken. Gildenbonus (nach einer Pfand-Karte): +1 Kronkorken.', fl: 'Noch drei Marken, dann gibt es einen Toaster.' });
  def('hinterhalt', { n: 'Funkloch-Hinterhalt', c: 5, g: 'funk', t: 'waffe', p: 'K', kap: 4, kr: 1, drc: { e: 'kr', max: 4 }, tx: '+1 Krawall. Für jede Karte, die du in diesem Zug gezogen hast (höchstens 4): +1 Krawall.', fl: 'Kein Empfang, keine Zeugen.' });
  /* ---- Kapitel 5: Werkstätten ---- */
  def('hydraulik', { n: 'Hydraulikpresse', c: 7, g: 'blech', t: 'artefakt', p: 'R', kap: 5, ws: { g: 'blech', e: { kr: 1 } }, tx: 'Bleibt liegen. Jede Blech-Karte, die du danach spielst: +1 Krawall.', fl: 'Drückt mit drei Tonnen. Auf Wunsch auch sanfter. Wünscht nie jemand.' });
  def('loetstation', { n: 'Lötstation', c: 7, g: 'draht', t: 'artefakt', p: 'K', kap: 5, ws: { g: 'draht', e: { kb: 1 } }, tx: 'Bleibt liegen. Jede Draht-Karte, die du danach spielst: +1 Klebeband.', fl: 'Immer heiß, nie aufgeräumt.' });
  def('wechselautomat', { n: 'Wechselautomat', c: 6, g: 'pfand', t: 'artefakt', p: 'Z', kap: 5, kk: 1, fx: 'a_wechsel', tx: '+1 Kronkorken. Bleibt liegen. Dein erster Kauf in jedem deiner Züge: ziehe 1 Karte.', fl: 'Gibt Wechselgeld in Kronkorken, Knöpfen und Ratschlägen.' });
  def('sendemast', { n: 'Sendemast', c: 7, g: 'funk', t: 'artefakt', p: 'K', kap: 5, ws: { g: 'funk', e: { kk: 1 } }, tx: 'Bleibt liegen. Jede Funk-Karte, die du danach spielst: +1 Kronkorken.', fl: 'Aus drei Fahrradständern und sehr viel gutem Willen.' });
  /* ---- Kapitel 6: die großen Abschlüsse ---- */
  def('schrottzilla', { n: 'Schrottzilla-Faust', c: 9, g: 'blech', t: 'waffe', p: 'R', kap: 6, kr: 5, ch: { g: 'blech', e: { kr: 2 } }, tx: '+5 Krawall. Für jede Blech-Karte, die du vorher in diesem Zug gespielt hast: +2 Krawall.', fl: 'Der Rest von Schrottzilla steht noch im Garten.' });
  def('wunderkleber', { n: 'Wunderkleber', c: 8, g: 'draht', t: 'werkzeug', p: 'K', kap: 6, kb: 3, fx: 'healall2', bo: { rep: 2 }, tx: '+3 Klebeband, jeder Held heilt 2 LP. Gildenbonus (nach einer Draht-Karte): entferne 2 Abrissmarken.', fl: 'Klebt Rostbeule zusammen. Und notfalls die Welt.' });
  def('schuessel', { n: 'Satellitenschüssel', c: 8, g: 'funk', t: 'werkzeug', p: 'K', kap: 6, dr: 3, fx: 'abhoeren', tx: 'Ziehe 3 Karten. Sieh die obersten 3 Abwurfkarten an und lege sie in beliebiger Reihenfolge zurück.', fl: 'Empfängt 400 Sender. Alle aus Hochglanz, alle schlecht.' });
  def('pfandparadies', { n: 'Pfandparadies', c: 8, g: 'pfand', t: 'schatz', p: 'Z', kap: 6, kk: 3, al: { n: 4, e: { kk: 3, dr: 1 } }, tx: '+3 Kronkorken. Karten aus 4 Gilden in diesem Zug, diese mitgezählt: +3 Kronkorken, ziehe 1 Karte.', fl: 'Ein Automat, der nie voll ist. Eine Legende.' });
  /* ---- Fundstücke: von Nebenjobs freigeschaltet, liegen danach in jeder Partie einmal im Markt ---- */
  def('handschuh', { n: 'Blitzblanks Gummihandschuh', c: 6, t: 'artefakt', fund: 1, fx: 'a_handschuh', tx: 'Bleibt liegen. Am Ende deines Zugs heilst du 2 LP.', fl: 'Dreifach gefaltet, nie getragen. Riecht nach Zitrone und Angst.' });
  def('zuendschluessel', { n: 'Bertas Zündschlüssel', c: 6, t: 'artefakt', fund: 1, fx: 'a_zuend', tx: 'Bleibt liegen. In jedem deiner Züge +1 Kronkorken, und dein erster Gebäudewechsel kostet keine Karte.', fl: 'Mit Plüschanhänger in Form einer kleinen Berta.' });
  def('raupenkette', { n: 'Raupenkette', c: 6, t: 'artefakt', fund: 1, fx: 'a_raupe', tx: 'Bleibt liegen. +3 maximale LP, du heilst sofort 3 LP.', fl: 'Als Gürtel etwas schwer. Als Rüstung genau richtig.' });
  def('goldzahn', { n: 'Mampfreds Goldzahn', c: 7, t: 'artefakt', fund: 1, fx: 'a_goldzahn', tx: 'Bleibt liegen. In jedem deiner Züge +2 Klebeband.', fl: 'Er hat ihn verschluckt. Zweimal.' });
  def('trillerpfeife', { n: 'Paragrafs Trillerpfeife', c: 6, t: 'artefakt', fund: 1, fx: 'a_pfeife', tx: 'Bleibt liegen. Einmal pro Zug siehst du die oberste Abwurfkarte an und darfst sie unter das Abwurfdeck legen.', fl: 'Ein Pfiff, und die Drohnen drehen ab. Meistens.' });
  def('stempelkissen', { n: 'Klemmbretts Stempelkissen', c: 7, t: 'artefakt', fund: 1, fx: 'a_stempel', tx: 'Bleibt liegen. In jedem deiner Züge +2 Kronkorken.', fl: 'GENEHMIGT. Endlich einmal.' });
  /* ---- Gadgets (Rezept r) ---- */
  def('kkpresse', { n: 'Kronkorkenpresse', t: 'gadget', r: 'ZK', kk: 3, tx: '+3 Kronkorken', fl: 'Macht aus einem Kronkorken drei. Fragt nicht, wie.' });
  def('saugbert', { n: 'Saugbert, der Robo-Sauger', t: 'gadget', art: 1, r: 'ZK', fx: 'a_saug', tx: 'Bleibt liegen. Ziehst du Gerümpel, legst du es zurück und ziehst 1 Karte nach.', fl: 'Saugt alles weg, was nicht festgeklebt ist. Deshalb Klebeband.' });
  def('satellit', { n: 'Störsatellit', t: 'gadget', r: 'ZK', fx: 'peek4', tx: 'Sieh die obersten 4 Abwurfkarten an, lege bis zu 2 unter das Abwurfdeck.', fl: 'Hängt an einem Wetterballon und einem Gebet.' });
  def('lockvogel', { n: 'Lockvogel-Roboter', t: 'gadget', r: 'ZK', fx: 'lockvogel', tx: 'Lege auf jede Zufahrt eine Barrikade, wo noch keine liegt.', fl: 'Sieht aus wie ein Formular. Das Räumkommando kann nicht widerstehen.' });
  def('katapult', { n: 'Schrottkatapult', t: 'gadget', r: 'ZR', kr: 4, fx: 'katapult', tx: '+4 Krawall. In diesem Zug gilt dein Standortbonus gegen alle Bösewichte.', fl: 'Reichweite: von hier bis Hochglanz. Theoretisch.' });
  def('jetpack', { n: 'Jetpack aus Spraydosen', t: 'gadget', r: 'ZR', kr: 1, dr: 2, fx: 'freemove', tx: '+1 Krawall. Ziehe 2 Karten. Dein nächster Gebäudewechsel ist kostenlos.', fl: 'Die Landung ist im Preis nicht inbegriffen.' });
  def('abrissbremse', { n: 'Abrissbremse', t: 'gadget', r: 'ZR', rep: 2, tx: 'Entferne 2 Abrissmarken.', fl: 'Ein Keil, ein Stuhl und sehr viel Hoffnung.' });
  def('tonnenpanzer', { n: 'Mülltonnen-Panzer', t: 'gadget', art: 1, r: 'ZR', fx: 'a_tonne', tx: 'Bleibt liegen. In jedem deiner Züge +1 Krawall, dein Standortbonus ist +2.', fl: 'Mit Rädern. Und Deckel. Und Mira drin.' });
  def('tesla', { n: 'Teslatonne', t: 'gadget', r: 'KR', kr: 3, fx: 'push1', tx: '+3 Krawall. Dränge einen Bösewicht 1 Feld zurück.', fl: 'Bitte nicht anfassen. Bitte trotzdem anfassen lassen.' });
  def('schlauch', { n: 'Gartenschlauch-Wasserwerfer', t: 'gadget', r: 'KR', fx: 'pushlane', tx: 'Dränge alle Bösewichte und Hilfskräfte einer Zufahrt 1 Feld zurück.', fl: 'Wasser marsch! Oder was davon übrig ist.' });
  def('heizdecke', { n: 'Heizdecke mit Turbo', t: 'gadget', r: 'KR', fx: 'healall2', tx: 'Jeder Held heilt 2 LP.', fl: 'Wärmt Helden, Herzen und kleine Brände.' });
  def('dusche', { n: 'Duschkabinen-Bunker', t: 'gadget', art: 1, r: 'KR', fx: 'a_dusche', tx: 'Bleibt liegen. Helden an deinem Gebäude verlieren in jeder Abwurfphase 1 LP weniger.', fl: 'Kalt, eng, sicher.' });
  /* ---- Gerümpel und Bescheide ---- */
  var JUNK = [['Kaputter Toaster', 'K'], ['Einzelner Gummistiefel', 'R'], ['Spieluhr ohne Melodie', 'Z'], ['Verbogener Regenschirm', 'R'], ['Fernbedienung ohne Fernseher', 'K'], ['Kuckucksuhr mit Schluckauf', 'Z'], ['Halber Staubsauger', 'R'], ['Lichterkette, verknotet', 'K'], ['Rostiges Fahrradritzel', 'Z'], ['Abflussrohr mit Inhalt', 'R'], ['Telefonkabel, sehr lang', 'K'], ['Wecker, klingelt nie', 'Z'], ['Gießkanne ohne Boden', 'R'], ['Radio, nur Rauschen', 'K'], ['Schraubenzieher aus Gummi', 'Z'], ['Trompete, verbeult', 'R'], ['Heizdecke, kalt', 'K'], ['Nähmaschinenrad', 'Z'], ['Ofenrohr-Knie', 'R'], ['Gameboy ohne Display', 'K']];
  JUNK.forEach(function (j, i) { def('junk' + i, { n: j[0], t: 'gerumpel', p: j[1], junk: 1, tx: 'Kein Effekt. Lässt sich beim Basteln als Bauteil einwerfen oder am Pfandautomaten abgeben.', fl: 'Irgendwer wird das irgendwann brauchen.' }); });
  def('bescheid', { n: 'Bußgeldbescheid', t: 'bescheid', besch: 1, tx: 'Kein Effekt, nicht verbastelbar. Für 2 Klebeband abheften: Die Karte verlässt das Spiel.', fl: 'Bitte überweisen Sie den Betrag binnen gestern.' });

  /* Grundmarkt (Kapitel 1): Anzahl je Karte */
  var MARKET = [['fundsache', 3], ['lappen', 3], ['schleuder', 3], ['dosentelefon', 3], ['kettensaege', 3], ['flickzeug', 3], ['minipresse', 3], ['rohrpost', 3], ['seifenkiste', 2], ['waage', 3], ['kuehltuer', 3], ['stinkbombe', 3], ['beschwerde', 2], ['abrissbirne', 3], ['kleberolle', 2], ['sixpack', 3],
    ['antennenhut', 2], ['rostpanzer', 2], ['magnetkran', 2], ['notstrom', 2], ['recyclinghof', 2], ['pfandschluessel', 2], ['schrottkanone', 2], ['gullydeckel', 2],
    ['wackelkanone', 2], ['kurzschluss', 2], ['rubbellos', 2], ['plueschwuerfel', 2]];
  var KAPKARTEN = { 2: ['dosenstapel', 'kabelsalat', 'bonrolle', 'stillepost'], 3: ['flohmarkt', 'taschenhammer', 'nachbarhilfe', 'wendehals'], 4: ['schleifbock', 'sekundenkleber', 'rabattheft', 'hinterhalt'], 5: ['hydraulik', 'loetstation', 'wechselautomat', 'sendemast'], 6: ['schrottzilla', 'wunderkleber', 'schuessel', 'pfandparadies'] };
  var FUNDE = ['handschuh', 'zuendschluessel', 'raupenkette', 'goldzahn', 'trillerpfeife', 'stempelkissen'];
  var GADGETS = ['kkpresse', 'saugbert', 'satellit', 'lockvogel', 'katapult', 'jetpack', 'abrissbremse', 'tonnenpanzer', 'tesla', 'schlauch', 'heizdecke', 'dusche'];

  /* ---------------- Helden ---------------- */
  var HEROES = {
    knorz: {
      n: 'Knorz', full: 'Knorz Klappspaten', titel: 'Schrottprügler', g: 'blech', lp: 14, col: '#C8562E',
      ab: 'Draufhauen', abt: 'Erzeugst du mit Karten in einem Zug 4 oder mehr Krawall, erhältst du +1 Krawall.',
      flavor: 'Hat noch nie ein Formular ausgefüllt und ist stolz darauf.',
      deck: [['kk_blech', 6], ['rohrzange', 2], ['deckel', 1], ['tape', 1]],
      tab: { n: 'Schlaglöcher', mat: 'Rostblech mit Nieten', x: 'Einmal pro Zug gräbt Knorz für 2 Krawall ein Schlagloch auf ein Feld seiner Zufahrt, auf dem gerade niemand steht (höchstens 2 Löcher). Rückt ein Bösewicht oder eine Hilfskraft auf das Feld, bleibt er stecken: Das Vorrücken endet, das Loch ist zu, er nimmt 2 Schaden.' },
      paths: [{ n: 'Prellbock', s: ['+2 LP', 'Mülltonnendeckel wird Garagentor: +2 Krawall, 3 LP weniger', 'Einmal pro Abwurfphase übernimmst du die Hälfte des Schadens eines Mitspielers'] },
        { n: 'Abrissbirne', s: ['Ersetze 1 Kronkorken durch Kronkorken-Schlagring (+1 Kronkorken, +1 Krawall)', 'Draufhauen schon ab 3 Krawall', 'Zurückdrängen kostet dich 1 Krawall weniger'] }]
    },
    mira: {
      n: 'Mira', full: 'Mira Murks', titel: 'Erfinderin', g: 'draht', lp: 10, col: '#3E9E8C',
      ab: 'Geniestreich', abt: 'Als Einzige bastelst du auch am Ende deines Zugs: 2 Karten mit verschiedenen Bauteilen werden ein Gadget, ohne Klebeband.',
      flavor: 'Ihre Erfindungen funktionieren meistens, nur selten so wie geplant.',
      deck: [['kk_draht_z', 3], ['kk_draht', 3], ['loetkolben', 2], ['anleitung', 1], ['gabel', 1]],
      tab: { n: 'Werkbank und Murks-o-Meter', mat: 'Lochwand und Werkbankholz', x: 'Werkbank: Einmal pro Zug legt Mira eine Handkarte mit Bauteil auf die Werkbank (3 Plätze). Dort bleibt sie liegen und lässt sich bei Miras Basteln am Zugende verschrotten. Murks-o-Meter: Bei jedem Basteln würfelt Mira. 1 Fehlzündung, sie bekommt 1 Gerümpel · 2–4 läuft · 5 sie zieht nachher 1 Karte mehr · 6 Geniestreich, das Gadget kommt direkt auf die Hand. Einmal pro Zug darf sie einen eigenen Wurf wiederholen.' },
      paths: [{ n: 'Tüftlerin', s: ['+1 LP', 'Deine gebastelten Gadgets legst du oben auf deinen Nachziehstapel', 'Einmal pro Partie bastelst du aus 2 beliebigen Karten, egal welche Bauteile'] },
        { n: 'Flickschusterin', s: ['Ersetze 1 Schraubendose durch eine Klebebandrolle (+1 Klebeband, Kabel)', 'Barrikaden fangen 2 Vorrücken ab', 'Am Zugende heilt jeder Held unter halben LP 1 LP'] }]
    },
    fiete: {
      n: 'Fiete', full: 'Fiete Flaschenpfand', titel: 'Schnorrer', g: 'pfand', lp: 11, col: '#D9A520',
      ab: 'Pfandhai', abt: 'Einmal pro Zug legst du eine gekaufte Karte oben auf den Nachziehstapel eines beliebigen Helden.',
      flavor: 'Kennt jeden Händler auf Kippe und schuldet jedem etwas.',
      deck: [['kk_pfand', 5], ['flasche_s', 1], ['schnorren', 2], ['tape', 1], ['kumpel', 1]],
      tab: { n: 'Pfandkiste', mat: 'Gelbe Pfandkiste mit 6 Fächern', x: 'Am Ende von Fietes Zug wandern seine übrigen Kronkorken in die Kiste, dazu 1 Pfandbon obendrauf (höchstens 6). Jeder Held darf in seinem Zug bis zu 2 Kronkorken aus der Kiste nehmen, Fiete selbst beliebig viele.' },
      paths: [{ n: 'Großhändler', s: ['Kumpelgefallen: Der Held zieht 2 Karten', 'Gekaufte Karten dürfen auf die Ablage eines Mitspielers', 'Einmal pro Partie +6 Kronkorken'] },
        { n: 'Schnäppchenjäger', s: ['Ersetze 1 Kronkorken durch eine Pfandflasche', 'Platz 6 des Förderbands kostet dich 0', 'Deine erste Karte pro Zug kostet 2 weniger'] }]
    },
    frieda: {
      n: 'Frieda', full: 'Frieda Funkloch', titel: 'Piratensenderin', g: 'funk', lp: 11, col: '#7A5BB5',
      ab: 'Störfunk', abt: 'Einmal pro Zug siehst du die oberste Abwurfkarte an und darfst sie unter das Abwurfdeck legen.',
      flavor: 'Sendet aus einem Wohnwagen voller Antennen und hört jede Rohrpost aus Hochglanz mit.',
      deck: [['kk_funk', 5], ['stoersender', 2], ['abhoeren', 1], ['falsch', 1], ['tape', 1]],
      tab: { n: 'Funkwagen', mat: 'Funkgerät mit Skala', x: 'Frequenzregler: Die Nadel zeigt auf eine Zufahrt, einmal pro Zug stellt Frieda sie kostenlos um. Die erste Zufahrtkarte jeder Abwurfphase auf dieser Frequenz ist gestört: Die Bösewichte rücken nicht vor, Schaden und Gerümpel fallen trotzdem. Wunschkonzert: Zwei Hörerwünsche liegen offen. Erfüllt ein Held in seinem Zug einen (höchstens einen pro Zug), zieht er 1 Karte und Frieda bekommt in ihrem nächsten Zug +1 Kronkorken. Neue Wünsche kommen zu Beginn von Friedas Zug.' },
      paths: [{ n: 'Lauscherin', s: ['Abhören zeigt 5 Karten', 'Störfunk auch im Zug eines Mitspielers', 'Einmal pro Partie wirkt bei einem Großabwurf nur Schritt 1'] },
        { n: 'Störsenderin', s: ['Ersetze 1 Kronkorken durch Antennendraht (+1 Kronkorken, +1 Krawall, Kabel)', '+2 Krawall gegen Bösewichte mit vollen LP', 'Einmal pro Zug ignorierst du einen Fluch'] }]
    }
  };
  var HERO_IDS = ['knorz', 'mira', 'fiete', 'frieda'];
  /* Tableaus kommen schrittweise: ab welchem Kapitel ein Held sein Tableau hat (freigeschaltet durch das Ereignis nach dem Kapitel davor) */
  var TAB_AB = { knorz: 2, mira: 2, fiete: 3, frieda: 3 };
  var EREIGNISSE = {
    1: { t: 'Spaten und Schraubstock', x: 'Im Schutt der Westkippe findet Knorz einen Klappspaten mit Gravur: „Für besondere Verdienste im Löchergraben“. Mira baut aus einem alten Spielautomaten ein Murks-o-Meter und schraubt es an ihre neue Werkbank. Es piept, wenn etwas schiefgeht. Es piept oft.', helden: ['knorz', 'mira'] },
    2: { t: 'Pfand und Frequenzen', x: 'Fiete erbt von einem Pfandsammler, der nach Hochglanz-Süd gezogen ist, eine gelbe Kiste mit sechs Fächern. Frieda baut ihren Wohnwagen um: neuer Regler, neue Antenne und ab sofort jeden Abend ein Wunschkonzert.', helden: ['fiete', 'frieda'] }
  };
  var WUENSCHE = {
    funk3: { n: '„Drei Funk-Karten, bitte!“', x: 'Spiel 3 Funk-Karten in einem Zug.' },
    push2: { n: '„Schiebt sie zurück!“', x: 'Dränge in einem Zug insgesamt 2 Felder zurück.' },
    bastel: { n: '„Bastelt was Schönes!“', x: 'Leg in einem Zug 3 Teile in deine Bastelkiste (Mira: oder bastle ein Gadget).' },
    kauf2: { n: '„Shoppen gehen!“', x: 'Kauf 2 Karten in einem Zug.' },
    dmg6: { n: '„Haut richtig drauf!“', x: 'Mach 6 Schaden in einem Zug.' },
    barr2: { n: '„Macht dicht!“', x: 'Bau 2 Barrikaden in einem Zug.' },
    flick: { n: '„Flickt das Dorf!“', x: 'Entferne eine Abrissmarke.' },
    gilde4: { n: '„Ein Lied für die Gilde!“', x: 'Spiel 4 Karten derselben Gilde in einem Zug.' },
    heil3: { n: '„Ein Pflaster für alle!“', x: 'Heile in einem Zug insgesamt 3 LP.' },
    weg2: { n: '„Weg mit dem Gerümpel!“', x: 'Werde in einem Zug 2 Gerümpel oder Bescheide los.' },
    hk: { n: '„Jagt die Hilfskräfte!“', x: 'Erledige eine Hilfskraft.', regel: 'hk' },
    umzug: { n: '„Ortswechsel!“', x: 'Wechsle das Gebäude und kauf dort eine Karte.' }
  };

  /* ---------------- Bösewichte ----------------
     lp: Grund-LP; im Kapitel mal aktLp des Kapitels plus lpPlus. hkLanes: Zufahrten der beiden Hilfskraft-Karten. */
  var VILLAINS = {
    klemmbrett: { n: 'Klemmbrett-3000', kurz: 'Klemmbrett', titel: 'Sachbearbeiter-Roboter', lane: 'H', lp: 11, col: '#8A95A0', hkLanes: ['H', 'W'],
      fl: 'Er hat 3000 Formulare im Speicher. Für jedes Problem eins, für jede Lösung keins.',
      fluch: 'Antrag in dreifacher Ausfertigung: In jedem Zug legt nur die erste Karte mit Bauteil ein Teil in die Bastelkiste.', amtN: 'Formular 27b fehlt', amt: 'Jeder Held wirft 1 zufällige Handkarte ab, Klemmbrett rückt 1 Feld vor.', beute: 'Jeder Held zieht 1 Karte.' },
    blitzblank: { n: 'Dr. Blitzblank', kurz: 'Blitzblank', titel: 'Hygieneinspektorin', fem: 1, lane: 'O', lp: 11, col: '#7FC4D8', hkLanes: ['O', 'H'],
      fl: 'Sie desinfiziert sogar das Desinfektionsmittel.',
      fluch: 'Helden können nicht geheilt werden.', amtN: 'Desinfektion', amt: 'Jeder Held verliert 1 LP, die Karte auf Platz 1 des Förderbands fällt in die Presse.', beute: 'Jeder Held heilt 3 LP.' },
    pfennigfuchs: { n: 'Pfennigfuchs', kurz: 'Pfennigfuchs', titel: 'Steuereintreiber', lane: 'O', lp: 12, col: '#C9A640', hkLanes: ['O', 'H'],
      fl: 'Er zählt Kronkorken im Schlaf. Am liebsten deine.',
      fluch: 'Alle Karten auf dem Förderband kosten +1.', amtN: 'Sondersteuer', amt: 'Die 2 teuersten Karten des Förderbands fallen in die Presse, jeder Held verliert 1 LP.', beute: 'Jeder Held hat in seinem nächsten Zug +2 Kronkorken.' },
    paragraf: { n: 'Wachtmeister Paragraf', kurz: 'Paragraf', titel: 'Ordnungsdrohne', lane: 'W', lp: 12, col: '#4F6FA8', hkLanes: ['W', 'H'],
      fl: 'Eine Drohne mit Mütze. Die Mütze ist das Gefährliche.',
      fluch: 'Helden ziehen am Zugende nur 4 Karten.', amtN: 'Platzverweis', amt: 'Helden an der Schrottschmiede verlieren 2 LP und wechseln zur Kneipe.', beute: 'Jeder Held entfernt 1 Karte dauerhaft aus seinem Deck.' },
    berta: { n: 'Berta', kurz: 'Berta', titel: 'Planierraupe mit Ego', fem: 1, lane: 'H', lp: 13, col: '#E0A526', hkLanes: ['H', 'O'],
      fl: 'Sie hat Gefühle. Vor allem für sich selbst.',
      fluch: 'Zurückdrängen kostet 3 Krawall statt 2.', amtN: 'Vollgas', amt: 'Berta rückt 2 Felder vor, Helden an der Kneipe verlieren 2 LP.', beute: 'Entfernt 2 Abrissmarken.' },
    mampfred: { n: 'Mampfred', kurz: 'Mampfred', titel: 'entlaufener Müllschlucker', lane: 'W', lp: 14, col: '#6E8B3D', hkLanes: ['W', 'H'],
      fl: 'Ein Müllschlucker auf der Flucht. Hungrig ist er immer.',
      fluch: 'Ein Angriff mit nur 1 Schaden auf einen Bösewicht verpufft.', amtN: 'Mampf!', amt: 'Der Held, der zuletzt am Zug war, verliert 3 LP und bekommt 1 Gerümpel.', beute: 'Frust −1.' },
    oberbaurat: { n: 'Oberbaurat Glanz', kurz: 'Oberbaurat', titel: 'von Polierhausen · Erzbösewicht', lane: 'H', lp: 16, fix: 1, col: '#E8E2F0', arch: 1, hkLanes: [],
      fl: 'Weißer Anzug, goldene Krawatte, kein einziger Fleck. Noch nicht.',
      fluch: 'Unantastbar, solange ein anderer Bösewicht im Spiel ist. Steigt er herab, steigt die Abwurfstufe um 1.', amtN: 'Wiedervorlage', amt: 'Der zuletzt besiegte Bösewicht kehrt mit halben LP auf Feld 4 zurück, jeder Held verliert 1 LP.', beute: 'Sieg!' },
    kai: { n: 'KAI, die Kehr-KI', kurz: 'KAI', titel: 'Kehr-Automatisierte Intelligenz · Erzbösewicht', fem: 1, lane: 'O', lp: 18, fix: 1, col: '#9BE3E0', arch: 1, hkLanes: [],
      fl: 'Sie lernt schnell. Am liebsten das Kehren.',
      fluch: 'Unantastbar, solange ein anderer Bösewicht im Spiel ist. Alle Hilfskräfte haben +1 LP.', amtN: 'Systemupdate', amt: 'Jeder Held wirft 1 zufällige Handkarte ab, jeder andere lebende Bösewicht ruft eine Hilfskraft auf seine Zufahrt.', beute: 'Sieg!' },
    /* Nur für die Einweisung, kommt nie zufällig ins Spiel */
    pappe: { n: 'Pappkamerad Prüfbert', kurz: 'Prüfbert', titel: 'Übungsgegner aus Wellpappe', lane: 'H', lp: 12, fix: 1, col: '#C9A06A', hkLanes: [], tut: 1,
      fl: 'Mira hat ihn aus Umzugskartons gebaut. Er sieht dem Ordnungsamt erschreckend ähnlich, nur freundlicher.',
      fluch: 'Keiner, er ist aus Pappe. Echte Bösewichte schränken euch mit ihrem Fluch ein, zum Beispiel: Zurückdrängen kostet 3 Krawall statt 2.', amtN: 'Wackelkontakt', amt: 'Prüfbert kippt im Wind nach vorn und rückt 1 Feld vor.', beute: 'Applaus aus der Kneipe.' }
  };
  var VIL_IDS = ['klemmbrett', 'blitzblank', 'pfennigfuchs', 'paragraf', 'berta', 'mampfred'];
  /* Einweisung: ein Held gegen den Pappkameraden, Karten und Abwürfe in fester Reihenfolge (Zugreihenfolge, oberste zuerst) */
  var TUT = {
    hero: 'knorz', pos: 'H', vil: 'pappe',
    deck: ['kk_blech', 'kk_blech', 'kk_blech', 'rohrzange', 'tape', 'loetkolben', 'deckel', 'kk_blech', 'kk_blech', 'junk0',
      'rohrzange', 'kettensaege', 'wackelkanone', 'kk_blech', 'kk_blech', 'schleuder', 'kk_blech', 'rohrzange', 'kk_blech', 'tape'],
    band: ['lappen', 'schleuder', 'stinkbombe', 'kettensaege', 'sixpack', 'dosentelefon'],
    ab: [{ t: 'lane', lane: 'H', i: 0 }, { t: 'amt', v: 'pappe' }, { t: 'lane', lane: 'H', i: 1 }, { t: 'panne', p: 'lawine' }],
    coach: { n: 'Rosi Rostig', titel: 'Wirtin im Rostigen Eimer' },
    /* Zwei Akte: Im ersten flieht Prüfbert, beim Feierabend wird gebastelt, im zweiten kommt er mit lp2 LP zurück */
    lp2: 10,
    akte: [{ t: 'Probelauf', x: 'Pappkamerad Prüfbert wackelt die Hauptstraße hinunter. Schlag ihn in die Flucht.' }, { t: 'Revanche', x: 'Prüfbert ist mit frischer Pappe zurück. Diesmal hast du Gadgets dabei.' }]
  };
  /* Eigene Amtshandlungen: neben der klassischen drei Karten, die zum Fluch passen und je eine andere Antwort verlangen */
  var AMTK = {
    klemmbrett: {
      nummer: { n: 'Bitte ziehen Sie eine Nummer', x: 'Bis zum Ende des nächsten Heldenzugs kommen keine Teile in die Bastelkisten, und Mira kann nicht basteln.', fl: 'Ihre Nummer: 4711. Aktuell bearbeitet: 12.', antwort: 'Teile früh sammeln' },
      ablage: { n: 'Ablage P', x: 'Jeder Held legt eine Handkarte mit Bauteil ab. Wer keine hat, verliert 2 LP.', fl: 'P wie Papierkorb. Klemmbrett heftet alles ab.', antwort: 'Bauteile horten oder LP polstern' },
      abgelehnt: { n: 'Antrag abgelehnt', x: 'Klemmbrett heilt 3 LP. Aus jeder Bastelkiste fällt 1 zufälliges Teil.', fl: 'Begründung: Begründung fehlt.', antwort: 'Viele Teile sammeln' }
    },
    blitzblank: {
      kontrolle: { n: 'Hygienekontrolle', x: 'Jeder Held verliert 1 LP für jedes Gerümpel in seiner Hand.', fl: 'Sie trägt drei Paar Handschuhe. Für den Anfang.', antwort: 'Gerümpel schnell loswerden' },
      keimfrei: { n: 'Keimfrei', x: 'Blitzblank heilt 2 LP für jeden verletzten Helden.', fl: 'Wunden sind Keimherde. Keimherde sind ihr Hobby.', antwort: 'Verletzungen vermeiden, sie schnell erledigen' },
      schutzanzug: { n: 'Schutzanzug', x: 'Bis zum Ende des nächsten Heldenzugs nimmt Blitzblank nur halben Schaden (abgerundet).', fl: 'Ganzkörper, luftdicht, mit Kapuze. Leider auch schlagdicht.', antwort: 'Sie zurückdrängen statt draufhauen' }
    },
    pfennigfuchs: {
      pfaendung: { n: 'Pfändung', x: 'Jeder Held legt eine Schatzkarte aus der Hand ab. Wer keine hat, verliert 1 LP. Pfennigfuchs heilt 2 LP je Karte.', fl: 'Der Kuckuck klebt. Auf allem.', antwort: 'Weniger Schätze horten' },
      saeumnis: { n: 'Säumniszuschlag', x: 'Die teuerste Karte des Förderbands fällt in die Presse, Pfennigfuchs erhält +2 maximale LP und +2 LP.', fl: 'Zinsen auf Zinsen auf Zinsen. Er hat es ausgerechnet.', antwort: 'Ihn früh angreifen' },
      gebuehr: { n: 'Mahngebühr', x: 'Bis zum Ende des nächsten Heldenzugs kostet jeder Kauf den Käufer 1 LP.', fl: 'Jede Zahlung kostet eine Gebühr. Die Gebühr kostet auch eine.', antwort: 'Käufe bündeln oder aufschieben' }
    },
    paragraf: {
      halteverbot: { n: 'Halteverbot', x: 'Bis zum Ende des nächsten Heldenzugs kann kein Held das Gebäude wechseln.', fl: 'Hier dürfen Sie nicht stehen. Gehen dürfen Sie auch nicht.', antwort: 'Vorher richtig stehen' },
      knoellchen: { n: 'Knöllchen', x: 'Jeder Held bekommt 1 Gerümpel, wer an der Schrottschmiede steht, 2.', fl: 'Falschparken mit einem Fahrrad ohne Räder. 30 Kronkorken.', antwort: 'Die Schrottschmiede meiden' },
      kontrolle: { n: 'Personenkontrolle', x: 'Der Held mit den meisten LP wird zur Schrottschmiede gezogen und verliert dort 3 LP.', fl: 'Ausweis, bitte. Nein, nicht der. Der andere.', antwort: 'LP gleichmäßig verteilen' }
    },
    berta: {
      schaufel: { n: 'Schaufel voraus', x: 'Berta schiebt alle Barrikaden weg. Lag keine, rückt sie 1 Feld vor.', fl: 'Hindernisse sind für Berta nur Vorschläge.', antwort: 'Nicht nur auf Barrikaden bauen' },
      ego: { n: 'Ego-Trip', x: 'Berta poliert ihren Lack und heilt 4 LP.', fl: 'Spieglein, Spieglein an der Schaufel …', antwort: 'Sie in einem Zug fertig machen' },
      beben: { n: 'Erdbeben', x: 'Jeder Held, der allein an einem Gebäude steht, verliert 2 LP.', fl: 'Wenn Berta Gas gibt, wackelt die ganze Kippe.', antwort: 'Zusammen stehen' }
    },
    mampfred: {
      ruelpser: { n: 'Großer Rülpser', x: 'Mampfred spuckt aus: Jeder Held bekommt 1 Gerümpel.', fl: 'Es klingt wie eine Posaune. Es riecht wie drei.', antwort: 'Gerümpel verbasteln' },
      leckerbissen: { n: 'Leckerbissen', x: 'Der Held mit den wenigsten LP verliert 3 LP.', fl: 'Er jagt nicht den Stärksten. Er jagt den, der hinkt.', antwort: 'Schwache Helden heilen' },
      verdauung: { n: 'Verdauung', x: 'Mampfred frisst die Karten auf Platz 5 und 6 des Förderbands und heilt 2 LP je Karte.', fl: 'Was am Ende des Bands liegt, liegt am Anfang von Mampfred.', antwort: 'Die billigen Karten am Ende kaufen' }
    },
    oberbaurat: {
      prospekt: { n: 'Hochglanzprospekt', x: 'In der nächsten Abwurfphase wird 1 Karte mehr aufgedeckt.', fl: 'Hier entsteht für Sie: nichts, was Sie sich leisten können.', antwort: 'Puffer an den Gebäuden lassen' },
      befoerderung: { n: 'Beförderung', x: 'Jeder andere lebende Bösewicht heilt 3 LP.', fl: 'Alle bekommen eine neue Mütze. Und neuen Mut.', antwort: 'Einen Bösewicht nach dem anderen erledigen' },
      bauplan: { n: 'Bebauungsplan', x: 'Alle Bösewichte im Spiel rücken 1 Feld vor. Barrikaden fangen das ab.', fl: 'Rostbeule ist auf dem Plan bereits ein Parkplatz.', antwort: 'Barrikaden bereithalten' }
    },
    kai: {
      bluescreen: { n: 'Bluescreen', x: 'Bis zum Ende des nächsten Heldenzugs wirken keine Gebäudesegen.', fl: 'Ein schwerer Fehler ist aufgetreten. Er heißt Rostbeule.', antwort: 'Nicht von Segen abhängen' },
      datenkrake: { n: 'Datenkrake', x: 'Jedem Helden geht ein ausliegendes Artefakt kaputt: Es wandert zurück auf seine Ablage.', fl: 'KAI liest eure Nutzungsbedingungen. Ihr habt allem zugestimmt.', antwort: 'Nicht nur auf Artefakte bauen' },
      algorithmus: { n: 'Algorithmus', x: 'Jeder Held verliert 1 LP für jeden anderen Helden an seinem Gebäude.', fl: 'Optimale Verteilung berechnet. Optimal für KAI.', antwort: 'Verteilt stehen' }
    }
  };
  /* Hilfskräfte: Diener der Bösewichte, laufen von selbst auf das Dorftor zu */
  var HILFS = {
    klemmbrett: { n: 'Stempelbot', pl: 'Stempelbots', lp: 1, fl: 'Er stempelt alles. Auch Leute.' },
    blitzblank: { n: 'Putzdrohne', pl: 'Putzdrohnen', f: 1, lp: 2, fl: 'Sie wischt, bis nichts mehr da ist. Wirklich nichts.' },
    pfennigfuchs: { n: 'Pfändungspraktikant', pl: 'Pfändungspraktikanten', lp: 1, fl: 'Erster Arbeitstag. Klebt Kuckucke auf alles, was nicht flieht.' },
    paragraf: { n: 'Knöllchendrohne', pl: 'Knöllchendrohnen', f: 1, lp: 2, fl: 'Schreibt Strafzettel für Fußgänger. Und für Fliegen.' },
    berta: { n: 'Minibagger', pl: 'Minibagger', lp: 3, fl: 'Bertas Neffe. Genauso stur, halb so groß.' },
    mampfred: { n: 'Müllmade', pl: 'Müllmaden', f: 1, lp: 2, fl: 'Mampfreds Nachwuchs. Frisst schon Dosen.' },
    oberbaurat: { n: 'Referent', pl: 'Referenten', lp: 3, fl: 'Er hat eine Präsentation vorbereitet. 300 Folien.' },
    kai: { n: 'Saugroboter', pl: 'Saugroboter', lp: 3, fl: 'Er kartiert Rostbeule. Dann saugt er es weg.' }
  };

  /* ---------------- Abwurfdeck ---------------- */
  var LANECARDS = {
    W: [['Ein Kühlschrank fällt vom Himmel', 'Er brummt noch.'], ['Rostregen', 'Wetterbericht: heiter bis rostig.'], ['Altreifen-Lawine', 'Profil: keins. Tempo: hoch.'], ['Die Klospülung von Hochglanz', 'Hochglanz spült. Kippe badet.']],
    H: [['Sperrmüll-Tag', 'Jeder Tag ist Sperrmüll-Tag, wenn über dir eine Stadt wohnt.'], ['Ein Klavier im Sturzflug', 'Es spielt im Fallen einen Akkord. Dann keinen mehr.'], ['Dienstanweisung: Vorrücken', 'Vorrücken bis auf Widerruf. Widerruf ist nicht vorgesehen.'], ['Schuttregen', 'Die Hochglanzer renovieren. Wieder.']],
    O: [['Pfandflaschen-Hagel', 'Leider ohne Pfand. Hochglanzer geben nichts zurück.'], ['Ölfass-Bowling', 'Strike!'], ['Verirrte Rohrpost', 'Inhalt: Kündigung. Adresse: alle.'], ['Ein Sofa landet', 'Bequem, etwas zerknautscht, mit Katze.']]
  };
  var PANNEN = {
    lawine: { n: 'Schrottlawine', tx: 'Das ganze Förderband fällt in die Presse und wird neu gefüllt.', fl: 'Der Berg rutscht. Das Band frisst alles.' },
    steuer: { n: 'Steuerprüfung', tx: 'Jeder Held wirft 1 zufällige Handkarte ab.', fl: 'Bitte legen Sie alle Belege vor. Auch die, die Sie nicht haben.' },
    rohrbruch: { n: 'Rohrbruch', tx: 'Alle Barrikaden sind weg, jeder Held bekommt 1 Gerümpel.', fl: 'Die Hauptleitung von Hochglanz platzt genau über uns. Natürlich.' },
    doppel: { n: 'Doppelschicht', tx: 'In dieser Abwurfphase wird 1 Karte mehr aufgedeckt.', fl: 'Heute arbeitet das Ordnungsamt doppelt. Ausnahmsweise.' },
    gluecksrad: { n: 'Glücksrad im Ordnungsamt', wurf: 1, tx: 'Das Ordnungsamt würfelt: 1 In dieser Phase kommt 1 Karte mehr · 2–3 Jeder Held wirft 1 zufällige Handkarte ab · 4–5 Die Karte auf Platz 6 fällt in die Presse · 6 Jeder Held heilt 2 LP.', fl: 'Dreh am Rad, Bürger. Das Rad dreht zurück.' },
    lotto: { n: 'Schrottlotto', wurf: 1, tx: 'Das Ordnungsamt würfelt: 1–2 Die Bösewichte einer zufälligen Zufahrt rücken 1 Feld vor · 3–4 Der Held, der zuletzt am Zug war, verliert 2 LP · 5–6 Niete, nichts passiert.', fl: 'Sechs aus neunundvierzig Teilen. Alle verrostet.' }
  };
  var MITTAG = { n: 'Mittagspause', tx: 'Wo ein Bösewicht vertrieben ist, macht das Ordnungsamt Pause. Nichts passiert.', fl: 'Im Ordnungsamt ist von 12 bis 14 Uhr niemand zu erreichen. Auch nicht hier unten.' };
  var MAHN = { n: 'Mahnbescheid', tx: 'Er lag im Schrottberg und kam beim Nachfüllen des Förderbands zum Vorschein. Der Frust steigt um 1, die Abwurfstufe bleibt.', fl: 'Dritte Mahnung. Wir bitten um Begleichung binnen gestern.' };
  var GROSS = { n: 'Großabwurf!', tx: 'Die Abwurfstufe steigt. Die unterste Abwurfkarte schlägt doppelt zu, danach kommen alle bisherigen Abwürfe gemischt oben auf den Stapel.', fl: 'Hochglanz räumt seine Keller aus.' };
  var STECHUHR = { n: 'Die Stechuhr klingelt', fl: 'Schichtwechsel im Ordnungsamt. Die neue Schicht ist ausgeruht.' };
  var VORMARSCH = { n: 'Das Räumkommando rückt vor', tx: 'Nach jeder Abwurfphase rückt der Bösewicht, der am weitesten vom Dorftor entfernt ist, 1 Feld vor (bei Gleichstand der mit den meisten LP). Barrikaden und Schlaglöcher fangen das ab.', fl: 'Dienstbeginn 7 Uhr. Pünktlich.' };
  var HKZUG = { n: 'Die Hilfskräfte rücken vor', tx: 'Nach jeder Abwurfphase läuft jede Hilfskraft 1 Feld auf das Dorftor zu. Am Dorftor reißt sie ab und verschwindet.', fl: 'Sie arbeiten im Akkord. Bezahlt werden sie nach Abrissen.' };
  /* Abwurfstufe: Index steigt mit Großabwürfen und Stechuhr */
  var STUFEN = [2, 2, 2, 3, 3, 3, 4];

  var MACKEN = {
    blechbein: { n: 'Blechbein', tx: '−1 LP, aber dein erster Gebäudewechsel pro Zug kostet keine Karte.' },
    schielauge: { n: 'Schielauge', tx: '−1 LP, aber +1 Krawall gegen Bösewichte mit vollen LP.' },
    schluckauf: { n: 'Dauerschluckauf', tx: '−1 LP, aber du startest jede Partie mit 6 Handkarten.' },
    formularangst: { n: 'Angst vor Formularen', tx: '−1 LP, aber in deinem ersten Zug jeder Partie +2 Kronkorken.' }
  };

  /* ---------------- Kampagne ----------------
     Jedes Kapitel hat drei Akte. In Akt I und II steht ein einzelner Bösewicht; fällt er, zieht er nur ab. In Akt III kehren alle zurück.
     regeln: hk Hilfskräfte (2), jobs Nebenjobs (3), ruin Ruinen (4), bescheid Bescheide (5), finale (6). */
  var KAPITEL = {
    1: { t: 'Montag auf der Kippe', dauer: '25–35', aktLp: 1.4, vormarsch: 'runde', gross: 4, mahn: 1, setupAb: 2, regeln: [], neu: [],
      intro: 'Hier spricht Radio Funkloch. Das Ordnungsamt von Hochglanz hat uns einen Sachbearbeiter und einen Wachtmeister geschickt. Angeblich zur „Bestandsaufnahme“. Wir wissen alle, was das heißt.',
      akte: [
        { t: 'Erster Bescheid', v: ['klemmbrett'], x: 'Ein Roboter mit Klemmbrett rollt die Hauptstraße hinunter und zählt alles, was nicht wegläuft. Rostbeule soll eine Bestandsaufnahme bekommen. Rostbeule will keine.' },
        { t: 'Platzverweis', v: ['paragraf'], x: 'Klemmbrett ist abgezogen, um Formulare nachzudrucken. Dafür surrt über der Westkippe eine Drohne mit Mütze und verteilt Platzverweise.' },
        { t: 'Montag, 17 Uhr', v: ['klemmbrett', 'paragraf'], x: 'Kurz vor Feierabend kommen beide zurück, mit frischen Formularen und frischen Batterien. Sie wollen Rostbeule vor dem Wochenende platt haben.' }],
      win: 'Klemmbrett ist in einen Altreifen geplumpst, Paragraf jagt einem Gummihuhn hinterher. Rostbeule steht. Noch. Prost.', lose: 'Rostbeule liegt flach. Das Ordnungsamt nennt es „Flächenbereinigung“. Wir nennen es Montag.' },
    2: { t: 'Steuern auf Schrott', dauer: '35–45', aktLp: 1.6, startStufe: 1, aktStufe: 1, gross: 5, mahn: 1, setupAb: 2, hk: 2, lpPlus: 1, regeln: ['hk'], neu: ['hk'],
      intro: 'Hier spricht Radio Funkloch. Hochglanz hat eine Schrottsteuer erfunden: zehn Prozent auf alles, was rostet. Eingetrieben wird sie von einem Herrn mit Zylinder. Und in der Westkippe frisst sich ein entlaufener Müllschlucker durch die Vorräte. Beide haben Hilfskräfte dabei.',
      akte: [
        { t: 'Der Herr mit dem Zylinder', v: ['pfennigfuchs'], x: 'Pfennigfuchs steht am Förderband und klebt Preisschilder auf alles. Auf Kronkorken, auf Dosen, auf Fiete. Seine Praktikanten kleben Kuckucke hinterher.' },
        { t: 'Etwas frisst sich durch', v: ['mampfred'], x: 'Pfennigfuchs ist zum Nachzählen nach Hochglanz. In der Westkippe schmatzt es: Mampfred, der Müllschlucker des Ordnungsamts, ist ausgebüxt und hat Hunger auf alles.' },
        { t: 'Steuer und Verdauung', v: ['pfennigfuchs', 'mampfred'], x: 'Pfennigfuchs hat Mampfred an die Leine genommen. Was der Müllschlucker frisst, wird als Steuer verbucht. Beide kommen zurück, satt und gut gelaunt. Ihr nicht.' }],
      win: 'Pfennigfuchs flüchtet mit einem leeren Koffer, Mampfred hat sich an einem Ölfass verschluckt. Die Schrottsteuer ist abgeschafft. Bis zur nächsten Sitzung.', lose: 'Rostbeule ist gepfändet. Der Kuckuck klebt jetzt sogar auf der Kneipe.' },
    3: { t: 'Großputz', dauer: '40–50', aktLp: 1.6, startStufe: 3, gross: 5, mahn: 1, setupAb: 2, hk: 3, lpPlus: 2, regeln: ['hk', 'jobs'], neu: ['jobs'], jobs: ['putz', 'bremse'],
      intro: 'Hochglanz hat beschlossen, dass Kippe dreckig ist. Das stimmt, aber es ist unser Dreck. Eine Hygieneinspektorin und eine Planierraupe mit Ego sollen aufräumen. Wer in Rostbeule hilft, bekommt Fundstücke vom Schrottberg.',
      akte: [
        { t: 'Die Inspektion', v: ['blitzblank'], x: 'Dr. Blitzblank trägt drei Paar Handschuhe übereinander und sprüht alles ein, was sich bewegt. Verletzte Helden? Gibt es bei ihr nicht. Heilen ist verboten.' },
        { t: 'Berta will planieren', v: ['berta'], x: 'Blitzblank ist zum Händewaschen abgezogen. Dafür rollt auf der Hauptstraße eine Planierraupe heran, die sich selbst für die Schönste hält. Berta hupt, Berta drängelt, Berta bleibt nicht stehen.' },
        { t: 'Großputz', v: ['blitzblank', 'berta'], x: 'Blitzblank sitzt jetzt oben auf Bertas Fahrerkabine und zeigt mit dem Sprühkopf, wohin. Der Großputz beginnt.' }],
      win: 'Berta steckt kopfüber im Kneipenteich, Blitzblank wurde mit einer Ladung Kompost verjagt. Kippe bleibt dreckig. Herrlich.', lose: 'Rostbeule ist blitzblank. Keiner erkennt es wieder, am wenigsten Rostbeule.' },
    4: { t: 'Die Raupe kommt', dauer: '45–60', aktLp: 1.8, startStufe: 1, aktStufe: 1, gross: 5, mahn: 1, setupAb: 3, hk: 2, lpPlus: 2, regeln: ['hk', 'jobs', 'ruin'], neu: ['ruin'], jobs: ['raupe', 'schieben'],
      intro: 'Berta ist zurück, mit neuem Lack und neuer Schaufel. Mampfred hat Junge bekommen. Und wo eine Ruine steht, will Hochglanz einen Parkplatz bauen. Was ihr jetzt verliert, baut ihr nur mit Kronkorken wieder auf.',
      akte: [
        { t: 'Neuer Lack', v: ['berta'], x: 'Berta glänzt. Berta hupt die Hochglanz-Hymne. Berta hat einen Abrissbefehl für alles, was schief steht. Also für alles.' },
        { t: 'Mampfreds Kinderstube', v: ['mampfred'], x: 'Berta ist zum Tanken. In der Westkippe wimmelt es: Mampfred hat Nachwuchs, und alle haben Hunger.' },
        { t: 'Der Parkplatz', v: ['berta', 'mampfred', 'pfennigfuchs'], x: 'Pfennigfuchs hat die Baugenehmigung mitgebracht. Berta schiebt, Mampfred frisst, und der Steuereintreiber kassiert die Parkgebühren im Voraus.' }],
      win: 'Die Baugenehmigung ist verschwunden. Fiete schwört, er habe sie nur kurz geliehen.', lose: 'Wo Rostbeule stand, ist jetzt ein Parkplatz. Er ist leer. Niemand in Hochglanz hat ein Auto.' },
    5: { t: 'Amtsschimmel', dauer: '50–60', aktLp: 1.8, startStufe: 3, aktStufe: 0, gross: 6, mahn: 1, setupAb: 2, hk: 2, lpPlus: 2, regeln: ['hk', 'jobs', 'ruin', 'bescheid'], neu: ['bescheid'], jobs: ['ruhe', 'akte'],
      intro: 'Das Ordnungsamt schickt seine besten Leute: Klemmbrett-3000 mit Update, Wachtmeister Paragraf mit neuer Mütze. Diesmal bringen sie Bescheide mit. Die verstopfen eure Decks, bis ihr sie abheftet.',
      akte: [
        { t: 'Version 3001', v: ['klemmbrett'], x: 'Klemmbrett hat ein Update bekommen. Es druckt jetzt Bescheide in Farbe.' },
        { t: 'Die neue Mütze', v: ['paragraf'], x: 'Klemmbrett hängt in einer Endlosschleife. Wachtmeister Paragraf übernimmt. Er hat eine neue Mütze, mit Blaulicht.' },
        { t: 'Der Amtsschimmel wiehert', v: ['klemmbrett', 'paragraf', 'blitzblank'], x: 'Dr. Blitzblank hat die beiden repariert und kommt selbst mit. Drei Beamte, ein Ziel: Rostbeule abheften.' }],
      win: 'Die Akte Rostbeule ist verschwunden. Klemmbrett sucht sie bis heute, unter K wie Kippe und R wie Rostbeule. Sie liegt unter F wie Fiete. Doch oben in Hochglanz hat jemand den Bericht gelesen: Oberbaurat Glanz kommt selbst.', lose: 'Rostbeule ist abgeheftet. Ordner 17, Regal 4, Keller 3 in Hochglanz.' },
    6: { t: 'Glanz und Gloria', boss: 'oberbaurat', dauer: '55–65', aktLp: 2.4, startStufe: 1, aktStufe: 1, gross: 6, mahn: 2, setupAb: 2, hk: 2, lpPlus: 2, regeln: ['hk', 'jobs', 'ruin', 'bescheid'], neu: ['finale'], jobs: ['halten', 'sauber'],
      intro: 'Oberbaurat Glanz von Polierhausen hat die Geduld verloren. Er schickt zwei seiner Leute vor und steigt dann selbst herab, im weißen Anzug, mit goldener Krawatte und einem Bebauungsplan. Alles, was ihr gelernt habt, braucht ihr jetzt.',
      akte: [
        { t: 'Die Vorhut', v: ['$1'], x: 'Der Oberbaurat schickt einen alten Bekannten voraus. Er selbst wartet oben und poliert seine Schuhe.' },
        { t: 'Die zweite Welle', v: ['$2'], x: 'Die Vorhut ist abgezogen. Die zweite Welle rollt an, und über Kippe wird es heller. Hochglanz kommt näher.' },
        { t: 'Glanz und Gloria', v: ['$1', '$2'], boss: true, x: 'Beide kehren zurück und stellen sich vor ihren Chef. Erst wenn sie fallen, steigt der Oberbaurat aus seinem Aufzug.' }],
      win: 'Der Oberbaurat flieht mit verschmutztem Anzug nach Hochglanz. Zum ersten Mal sieht man von Kippe aus die Sterne. Doch oben summt etwas: Hochglanz hat eine Kehrmaschine mit künstlicher Intelligenz bestellt. Sie heißt KAI.', lose: 'Rostbeule ist Bauland. Das Schild steht schon: Hier entsteht Hochglanz II.' }
  };
  var REGELN = {
    hk: { n: 'Hilfskräfte', x: 'Abwurfkarten rufen Hilfskräfte der Bösewichte auf Feld 4 einer Zufahrt. Nach jeder Abwurfphase läuft jede Hilfskraft 1 Feld auf das Dorftor zu; dort reißt sie ab und verschwindet. Nur ein Held am Gebäude dieser Zufahrt kann sie bekämpfen, 1 Krawall macht 1 Schaden.' },
    jobs: { n: 'Nebenjobs', x: 'Jedes Kapitel stellt zwei Nebenjobs. Erledigt ihr einen, gibt es sofort einen Lohn, +1 Erfahrung für alle und ein Fundstück, das ab dann in jeder Partie im Markt liegt.' },
    ruin: { n: 'Ruinen', x: 'Wird ein Gebäude abgerissen, bleibt es eine Ruine: Sein Segen bleibt aus, auch wenn ihr Abrissmarken flickt, bis ein Held dort für 4 Kronkorken wieder aufbaut.' },
    bescheid: { n: 'Bescheide', x: 'Jede Amtshandlung schiebt dem Helden, der zuletzt am Zug war, einen Bußgeldbescheid in die Ablage, die Steuerprüfung jedem Helden. Bescheide lassen sich nicht spielen; für 2 Klebeband heftest du einen ab.' },
    finale: { n: 'Finale', x: 'Alle Regeln gelten. Der Oberbaurat wartet hinter zwei Bösewichten. Steigt er herab, schickt er zwei Referenten auf die Zufahrten.' }
  };
  var JOBS = {
    putz: { n: 'Putzkolonne verjagen', x: 'Erledigt 3 Hilfskräfte.', typ: 'hk', ziel: 3, lohn: 'heal3', fund: 'handschuh' },
    bremse: { n: 'Berta ausbremsen', x: 'Schlagt Berta bis zum Ende von Runde 8 zurück.', typ: 'bis', v: 'berta', runde: 8, lohn: 'frust', fund: 'zuendschluessel' },
    raupe: { n: 'Erst die Raupe', x: 'Besiegt Berta endgültig als ersten Bösewicht.', typ: 'erster', v: 'berta', lohn: 'repair2', fund: 'raupenkette' },
    schieben: { n: 'Gegenwind', x: 'Drängt insgesamt 8 Felder zurück.', xAkt: 'Drängt insgesamt 16 Felder zurück.', typ: 'push', ziel: 8, zielAkt: 16, lohn: 'draw2', fund: 'goldzahn' },
    ruhe: { n: 'Ruhe in Rostbeule', x: 'Nach einem Heldenzug steht kein Bösewicht und keine Hilfskraft näher als Feld 3.', xAkt: 'Nach einem Heldenzug im letzten Akt steht kein Bösewicht und keine Hilfskraft näher als Feld 3.', typ: 'ruhe', final: true, lohn: 'frust', fund: 'trillerpfeife' },
    akte: { n: 'Die Akte verschwindet', x: 'Schlagt Klemmbrett-3000 zurück, bevor ein Gebäude zur Ruine wird.', typ: 'ohneRuin', v: 'klemmbrett', lohn: 'kk2', fund: 'stempelkissen' },
    halten: { n: 'Die Haldenhelden halten', x: 'Erledigt 4 Hilfskräfte.', typ: 'hk', ziel: 4, lohn: 'frust' },
    sauber: { n: 'Sauber vor dem Chef', x: 'Nach einem Heldenzug hat kein Gebäude eine Abrissmarke, solange der Erzbösewicht noch nicht herabgestiegen ist.', xAkt: 'Nach einem Heldenzug im letzten Akt hat kein Gebäude eine Abrissmarke, solange der Oberbaurat noch nicht herabgestiegen ist.', typ: 'sauber', final: true, schlaf: true, lohn: 'heal3' }
  };
  var LOHN = { heal3: 'Jeder Held heilt 3 LP.', frust: 'Frust −1.', repair2: '2 Abrissmarken verschwinden.', draw2: 'Jeder Held zieht 2 Karten.', kk2: 'Jeder Held erhält in seinem nächsten Zug +2 Kronkorken.' };
  var XPSTUFEN = [3, 7, 12, 18, 25, 33];
  /* Stellschrauben. Kapitel überschreiben einzelne Werte. */
  var BAL = { stufen: STUFEN, setupAb: 2, frustMax: 8, band: 6, rabatt: [0, 0, 1, 1, 2, 2], gadgets: 3, laneDmg: 2, laneDmg34: 1, pushCost: 2, marktGroesse: 60, marktPlus: 8,
    uhr: 2, uhrAkt: 3, gnade: 3, hk: 2, hkMax: 2, hkStart: 4, aktHeal: 4, aktFrust: 2, aktRepair: 1, rueckLp: 0.7, nachschub: 12, nachschubGross: 1,
    ruhe: 2, vormarsch: 'phase', vormarschAlle: false, rueckstoss: 3, barrMax: 3, aufbau: 4, tilgen: 2, kiste: 6, kisteBon: 1, kisteNehmen: 2, loecher: 2, lochKosten: 2, lochSchaden: 2, bank: 3, wuensche: 2, freiLp: 1.7, minLp: 6, miraFree: true, miraWild: false, werkMax: 2 };

  return { LANES: LANES, LANE: LANE, GUILD: GUILD, GUILDS: GUILDS, PART: PART, TYPE: TYPE, C: C, MARKET: MARKET, KAPKARTEN: KAPKARTEN, FUNDE: FUNDE, GADGETS: GADGETS,
    HEROES: HEROES, HERO_IDS: HERO_IDS, TAB_AB: TAB_AB, EREIGNISSE: EREIGNISSE, WUENSCHE: WUENSCHE, VILLAINS: VILLAINS, VIL_IDS: VIL_IDS, AMTK: AMTK, HILFS: HILFS, TUT: TUT,
    LANECARDS: LANECARDS, PANNEN: PANNEN, MITTAG: MITTAG, MAHN: MAHN, GROSS: GROSS, STECHUHR: STECHUHR, HKZUG: HKZUG, VORMARSCH: VORMARSCH, STUFEN: STUFEN, MACKEN: MACKEN,
    KAPITEL: KAPITEL, REGELN: REGELN, JOBS: JOBS, LOHN: LOHN, XPSTUFEN: XPSTUFEN, BAL: BAL };
})();
/* ---------------- Haldenhelden · Regeln ----------------
   Reiner JSON-Zustand ohne DOM. Jede Aktion läuft über act(S, a) und liefert { ok, S } mit einer Kopie oder { ok: false, msg }.
   Die Abwurfphase wird Karte für Karte aufgedeckt (Aktion 'reveal'), danach 'next'. Offene Auswahlen stehen in S.asks
   und werden mit 'answer' beantwortet. S.rv = true heißt: Es wurde etwas Neues aufgedeckt (Ziehen, Mischen, Würfeln),
   Rückgängig ist dann nicht mehr erlaubt. */
var PBE = (function (D) {
  var C = D.C;
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function Err(m) { var e = new Error(m); e.pb = true; return e; }
  /* --- Zufall (gespeicherter Zustand, damit Neuladen dieselbe Partie fortsetzt) --- */
  function rnd(S) { var t = (S.rs = (S.rs + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(S, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(S) * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function pick(S, a) { return a[Math.floor(rnd(S) * a.length)]; }
  function card(S, k) { return { u: ++S.uid, k: k }; }
  function cd(c) { return C[c.k]; }
  function hero(S, i) { return S.heroes[i == null ? S.ti : i]; }
  function vil(S, id) { for (var i = 0; i < S.vil.length; i++) if (S.vil[i].id === id) return S.vil[i]; return null; }
  function lv(h, p, s) { return (p === 'a' ? h.lv.a : h.lv.b) >= s; }
  function say(S, t) { if (S._lines) S._lines.push(t); }
  function log(S, t) { S.log.push({ r: S.round, t: t }); if (S.log.length > 500) S.log.shift(); }
  function sl(S, t) { say(S, t); log(S, t); }
  function stufe(S) { var st = S.bal.stufen; return st[Math.min(S.st, st.length - 1)] + S.stB; }
  function inParty(S, id) { for (var i = 0; i < S.heroes.length; i++) if (S.heroes[i].id === id) return S.heroes[i]; return null; }
  function idxOf(S, h) { return S.heroes.indexOf(h); }
  function reg(S, r) { return !!(S.regeln && S.regeln[r]); }
  function tabOn(S, h) { return !!h && S.tabs.indexOf(h.id) >= 0; }
  function tabHero(S, id) { var h = inParty(S, id); return h && tabOn(S, h) ? h : null; }
  function hasArt(h, k) { return h.arts.some(function (a) { return a.k === k; }); }
  function lastAct(S) { return !S.akte || S.akt >= S.akte.length - 1; }
  function K(S) { return S.kap ? (S.kapOv ? Object.assign({}, D.KAPITEL[S.kap], S.kapOv) : D.KAPITEL[S.kap]) : null; }
  function vName(id) { return D.VILLAINS[id].n; }
  function vKurz(id) { return D.VILLAINS[id].kurz; }
  function lName(l) { return D.LANE[l].n; }
  /* Nachwirkungen „bis zum Ende des nächsten Heldenzugs“ */
  function setLinger(S, k) { S.linger[k] = S.zug + 1; }
  function linger(S, k) { var u = S.linger[k]; if (u === undefined) return false; return S.zug < u || (S.zug === u && !S.phase); }
  function lingerList(S) { return Object.keys(S.linger).filter(function (k) { return linger(S, k); }); }
  function segen(S, l) { var b = S.bld[l]; return b.m < 2 && !b.ruin && !linger(S, 'bluescreen'); }
  function curse(S, id) {
    var v = vil(S, id); if (!v || !v.alive || (v.arch && !v.active)) return false;
    if (S.T && S.T.off && S.T.off[id]) return false;
    return true;
  }
  function onBoard(v) { return v.alive && (!v.arch || v.active); }
  function alive(S) { return S.vil.filter(onBoard); }
  function attackable(S, v) { return v.alive && (!v.arch || (v.active && !S.vil.some(function (x) { return !x.arch && x.alive; }))); }
  function vlp(S, id) {
    var V = D.VILLAINS[id], k = K(S), plus = (k && k.lpPlus) || 0;
    if (V.fix) return V.lp + plus * 2;
    return Math.max(S.bal.minLp, Math.round(V.lp * (k ? k.aktLp : S.bal.freiLp)) + plus);
  }
  function rueckLp(S, id) { return Math.max(S.bal.minLp, Math.round(vlp(S, id) * S.bal.rueckLp)); }
  function stats(S) { return S.stats; }

  /* --- Ziehen --- */
  function draw(S, h, n, zugende) {
    var got = 0, guard = 0;
    for (var i = 0; i < n; i++) {
      if (++guard > 60) break;
      if (!h.deck.length) { if (!h.disc.length) break; h.deck = shuffle(S, h.disc); h.disc = []; say(S, h.n + ' mischt die Ablage zum neuen Stapel.'); }
      var c = h.deck.pop(); S.rv = true;
      if (cd(c).junk && hasArt(h, 'saugbert')) { S.junk.push(c.k); say(S, h.n + ': Saugbert schluckt ' + cd(c).n + '.'); i--; continue; }
      h.hand.push(c); got++;
      if (!zugende && S.T && !S.phase && S.heroes[S.ti] === h) S.T.drawn++;
    }
    if (got && !zugende) say(S, h.n + ' zieht ' + (got === 1 ? '1 Karte' : got + ' Karten') + '.');
    return got;
  }
  function giveJunk(S, h, n) {
    var g = 0;
    for (var i = 0; i < n; i++) { if (!S.junk.length) break; var k = S.junk.splice(Math.floor(rnd(S) * S.junk.length), 1)[0]; h.disc.push(card(S, k)); g++; }
    if (g) say(S, h.n + ' bekommt ' + (g === 1 ? '1 Gerümpel' : g + ' Gerümpel') + '.');
    return g;
  }
  function giveBescheid(S, h) { h.disc.push(card(S, 'bescheid')); say(S, h.n + ' bekommt einen Bußgeldbescheid.'); }

  /* --- Schaden und Heilen --- */
  function hurt(S, h, n, src) {
    if (S.setup || n <= 0 || S.over) return 0;
    if (S.phase && h.id !== 'knorz') {
      var k = inParty(S, 'knorz');
      if (k && lv(k, 'a', 3) && !S.phase.prell && n >= 2 && k.lp > Math.floor(n / 2) + 1) {
        var half = Math.floor(n / 2); S.phase.prell = true; n -= half; say(S, 'Knorz wirft sich dazwischen.'); hurt(S, k, half, src);
      }
    }
    var red = 0;
    if (S.phase && h.sh.deckel > 0) { var d = Math.min(h.sh.deckel, n - red); h.sh.deckel -= d; red += d; }
    if (!h.sh.panzer && hasArt(h, 'rostpanzer') && n - red > 0) { h.sh.panzer = true; red += Math.min(2, n - red); }
    if (S.phase && !h.sh.dusche && n - red > 0 && S.heroes.some(function (o) { return o.pos === h.pos && hasArt(o, 'dusche'); })) { h.sh.dusche = true; red += 1; }
    n = Math.max(0, n - red);
    if (red) say(S, h.n + ' fängt ' + red + ' Schaden ab.');
    if (!n) return 0;
    h.lp -= n; say(S, h.n + ' verliert ' + n + ' LP.');
    S.fx.push({ t: 'hurt', h: idxOf(S, h), n: n });
    if (h.lp <= 0) fall(S, h);
    return n;
  }
  function fall(S, h) {
    S.frust++; h.fell = true;
    sl(S, h.n + ' fällt um. Frust +1.');
    h.disc = h.disc.concat(h.hand); h.hand = [];
    giveJunk(S, h, 1); draw(S, h, 5, true);
    h.lp = Math.ceil(h.max / 2);
    checkOver(S);
  }
  function canHeal(S) { return !curse(S, 'blitzblank'); }
  function heal(S, h, n) {
    if (!canHeal(S)) { say(S, 'Dr. Blitzblank verbietet das Heilen.'); return 0; }
    var x = Math.min(n, h.max - h.lp); h.lp += x;
    if (x) { say(S, h.n + ' heilt ' + x + ' LP.'); if (S.T && !S.phase) S.T.healed += x; }
    return x;
  }

  /* --- Gebäude, Abriss, Ruinen --- */
  function worst(S) { var best = null; D.LANES.forEach(function (l) { if (S.bld[l].m > 0 && (!best || S.bld[l].m > S.bld[best].m)) best = l; }); return best; }
  function repairN(S, n) {
    var r = 0;
    for (var i = 0; i < n; i++) { var l = worst(S); if (!l) break; S.bld[l].m--; r++; say(S, D.LANE[l].b + ' geflickt: noch ' + S.bld[l].m + ' Abrissmarken.'); }
    if (r && S.T && !S.phase) S.T.repairs += r;
    return r;
  }
  function abriss(S, lane) {
    var b = S.bld[lane]; b.m++;
    var nm = D.LANE[lane].b;
    sl(S, nm + ': Abrissmarke ' + b.m + '.');
    S.fx.push({ t: 'abriss', l: lane });
    S.heroes.forEach(function (h) { if (h.pos === lane) hurt(S, h, 2, 'abriss'); });
    if (b.m >= 2) {
      S.frust++;
      sl(S, b.m === 2 ? nm + ' ist abgerissen, der Segen ist weg. Frust +1.' : 'Weiterer Abriss an der ' + nm + '. Frust +1.');
      if (reg(S, 'ruin') && !b.ruin) { b.ruin = true; S.anyRuin = true; sl(S, nm + ' ist jetzt eine Ruine. Erst ein Wiederaufbau für ' + S.bal.aufbau + ' Kronkorken bringt den Segen zurück.'); jobTick(S, 'ruin'); }
    }
    checkOver(S);
  }
  function loch(S, lane, f) { for (var i = 0; i < S.loecher.length; i++) if (S.loecher[i].l === lane && S.loecher[i].f === f) return i; return -1; }
  /* Ein Schritt eines Bösewichts auf das Dorftor zu. 'stuck' = im Schlagloch stecken geblieben */
  function stepV(S, v) {
    if (v.f > 1) {
      var t = v.f - 1, li = loch(S, v.lane, t);
      v.f = t;
      if (li >= 0) { S.loecher.splice(li, 1); sl(S, vKurz(v.id) + ' bleibt in Knorz’ Schlagloch stecken und nimmt ' + S.bal.lochSchaden + ' Schaden.'); dmgVil(S, v, S.bal.lochSchaden, 'loch'); return 'stuck'; }
      say(S, vKurz(v.id) + ' rückt auf Feld ' + v.f + '.'); return 'moved';
    }
    say(S, vKurz(v.id) + ' steht am Dorftor und reißt ab.'); abriss(S, v.lane);
    if (v.alive && S.bal.rueckstoss) { v.f = S.bal.rueckstoss; say(S, vKurz(v.id) + ' muss neu ansetzen und setzt auf Feld ' + v.f + ' zurück.'); }
    return 'abriss';
  }
  function barrHit(S, lane, who) {
    if (S.barr[lane] > 0) { S.barr[lane]--; say(S, 'Die Barrikade ' + D.LANE[lane].auf + ' fängt ' + who + ' ab' + (S.barr[lane] ? '.' : ' und bricht.')); return true; }
    return false;
  }
  function advanceLane(S, lane, steps, only) {
    var stuck = {};
    for (var s = 0; s < steps && !S.over; s++) {
      var vs = S.vil.filter(function (v) { return onBoard(v) && v.lane === lane && (!only || v.id === only) && !stuck[v.id]; });
      if (!vs.length) { if (s === 0) say(S, D.LANE[lane].auf.charAt(0).toUpperCase() + D.LANE[lane].auf.slice(1) + ' steht niemand.'); return; }
      if (barrHit(S, lane, 'das Vorrücken')) continue;
      vs.forEach(function (v) { if (!S.over && v.alive && stepV(S, v) === 'stuck') stuck[v.id] = true; });
    }
  }

  /* --- Hilfskräfte --- */
  function hkFor(S, lane) { return S.hk.filter(function (m) { return m.lane === lane; }); }
  function spawnHk(S, vid, lane, bonus) {
    var v = vil(S, vid), d = D.HILFS[vid];
    if (!v || !v.alive) { say(S, vKurz(vid) + ' ist weg, niemand folgt mehr dem Ruf.'); return null; }
    if (hkFor(S, lane).length >= S.bal.hkMax) { say(S, D.LANE[lane].auf.charAt(0).toUpperCase() + D.LANE[lane].auf.slice(1) + ' ist schon voller Hilfskräfte. Die Bösewichte dort rücken 1 Feld vor.'); advanceLane(S, lane, 1); return null; }
    var lp = d.lp + (bonus || 0) + (curse(S, 'kai') && vid !== 'kai' ? 1 : 0);
    var m = { id: 'h' + (++S.hid), v: vid, lane: lane, f: S.bal.hkStart, lp: lp, max: lp };
    S.hk.push(m);
    sl(S, (d.f ? 'Eine ' : 'Ein ') + d.n + ' (' + lp + ' LP) taucht ' + D.LANE[lane].auf + ' auf Feld ' + m.f + ' auf.');
    return m;
  }
  function killHk(S, m, why) {
    S.hk = S.hk.filter(function (x) { return x !== m; });
    sl(S, D.HILFS[m.v].n + ' ' + D.LANE[m.lane].auf + ' ist erledigt' + (why ? ' (' + why + ')' : '') + '.');
    S.stats.hk++; if (S.T && !S.phase) S.T.hkKills++;
    S.fx.push({ t: 'hkdown', id: m.id });
    jobTick(S, 'hk');
  }
  function dmgHk(S, m, n, why) { m.lp -= n; if (m.lp <= 0) killHk(S, m, why); else say(S, D.HILFS[m.v].n + ' verliert ' + n + ' LP (' + m.lp + '/' + m.max + ').'); }
  function hkStep(S, m) {
    if (barrHit(S, m.lane, (D.HILFS[m.v].f ? 'die ' : 'den ') + D.HILFS[m.v].n)) return;
    if (m.f > 1) {
      var t = m.f - 1, li = loch(S, m.lane, t); m.f = t;
      if (li >= 0) { S.loecher.splice(li, 1); say(S, D.HILFS[m.v].n + ' fällt in ein Schlagloch.'); dmgHk(S, m, S.bal.lochSchaden, 'Schlagloch'); return; }
      say(S, D.HILFS[m.v].n + ' ' + D.LANE[m.lane].auf + ' läuft auf Feld ' + m.f + '.');
      return;
    }
    S.hk = S.hk.filter(function (x) { return x !== m; });
    sl(S, D.HILFS[m.v].n + ' erreicht das Dorftor, reißt ab und verschwindet.');
    abriss(S, m.lane);
  }
  function hkFlee(S, vid) {
    var flee = S.hk.filter(function (m) { return m.v === vid; });
    if (flee.length) { S.hk = S.hk.filter(function (m) { return m.v !== vid; }); sl(S, (flee.length === 1 ? 'Eine Hilfskraft zieht' : flee.length + ' Hilfskräfte ziehen') + ' mit ab.'); }
  }

  /* --- Förderband und Schrottberg --- */
  function queueEv(S, ev) { if (S.phase) S.phase.queue.push(ev); else S.pendQ.push(ev); }
  function bandFill(S) {
    var have = S.band.filter(function (c) { return c; });
    var need = S.bal.band - have.length, fresh = [];
    while (fresh.length < need && !S.over) {
      if (!S.berg.length) { lose(S, 'Der Schrottberg ist leer. Die Sprengladungen unter Rostbeule zünden.'); break; }
      var c = S.berg.pop();
      if (c.k === 'GROSS') { grossHit(S); continue; }
      if (c.k === 'MAHN') { mahnHit(S); continue; }
      fresh.unshift(c);
    }
    S.band = fresh.concat(have); while (S.band.length < S.bal.band) S.band.unshift(null);
  }
  function bandMove(S) {
    if (S.band[S.bal.band - 1]) say(S, cd(S.band[S.bal.band - 1]).n + ' fällt in die Presse.');
    S.band = [null].concat(S.band.slice(0, S.bal.band - 1)); bandFill(S);
  }
  function grossHit(S) {
    S.grossSeen++; S.st = Math.min(S.st + 1, S.bal.stufen.length - 1); S.grossSeitUhr = true;
    log(S, 'Großabwurf! Abwurfstufe jetzt ' + stufe(S) + '.');
    queueEv(S, { t: 'gross' });
  }
  function mahnHit(S) {
    S.mahnSeen++; S.frust++;
    log(S, 'Ein Mahnbescheid kommt aus dem Schrottberg. Frust ' + S.frust + '.');
    queueEv(S, { t: 'mahn', frust: S.frust });
    checkOver(S);
  }
  /* Markt: Grundkarten plus die Karten aller Kapitel bis zum aktuellen; die Karten des aktuellen Kapitels sind immer dabei */
  function marketPool(S) {
    var base = [], neu = [];
    D.MARKET.forEach(function (x) { for (var i = 0; i < x[1]; i++) base.push(x[0]); });
    for (var k = 2; k <= S.marktKap; k++) (D.KAPKARTEN[k] || []).forEach(function (id) { (k === S.marktKap ? neu : base).push(id, id); });
    return { base: base, neu: neu };
  }
  function buildBerg(S, size, piles, mahn) {
    var P = marketPool(S), m = shuffle(S, P.base.slice()).slice(0, Math.max(0, size - P.neu.length)).concat(P.neu);
    shuffle(S, m);
    var extra = Math.max(0, S.heroes.length - 2) * S.bal.marktPlus;
    for (var e = 0; e < extra; e++) m.push(pick(S, P.base.concat(P.neu)));
    return pilesWith(S, m, piles, mahn);
  }
  function pilesWith(S, m, F, mahn) {
    shuffle(S, m);
    var size = Math.ceil(m.length / Math.max(1, F)), out = [];
    var mahnPiles = shuffle(S, Array.apply(null, Array(F)).map(function (_, i) { return i; })).slice(0, Math.max(0, Math.min(mahn || 0, F - 1)));
    for (var p = 0; p < F; p++) {
      var pl = m.slice(p * size, (p + 1) * size).map(function (k) { return card(S, k); });
      pl.splice(Math.floor(rnd(S) * (pl.length + 1)), 0, { u: ++S.uid, k: mahnPiles.indexOf(p) >= 0 ? 'MAHN' : 'GROSS' });
      out = pl.concat(out); // erster Stapel liegt oben (Ende)
    }
    return { cards: out, gross: F - mahnPiles.length, mahn: mahnPiles.length };
  }

  /* --- Abwurfdeck --- */
  function amtCards(vid) { return [{ t: 'amt', v: vid }].concat(Object.keys(D.AMTK[vid] || {}).map(function (w) { return { t: 'amt', v: vid, w: w }; })); }
  function hkCards(S, vid) {
    if (!reg(S, 'hk')) return [];
    var V = D.VILLAINS[vid], n = S.bal.hk, out = [];
    if (!V.hkLanes || !V.hkLanes.length) return out;
    for (var i = 0; i < n; i++) out.push({ t: 'hk', v: vid, lane: V.hkLanes[i % V.hkLanes.length] });
    return out;
  }
  function abDraw(S, bottom) {
    if (!S.ab.deck.length) { S.ab.deck = shuffle(S, S.ab.disc); S.ab.disc = []; }
    S.rv = true;
    return bottom ? S.ab.deck.shift() : S.ab.deck.pop();
  }
  function evInfo(c, S) {
    if (c.t === 'lane') return { name: c.n, kind: 'Zufahrt · ' + lName(c.lane), text: 'Alle Bösewichte ' + D.LANE[c.lane].auf + ' rücken 1 Feld vor. Helden ' + D.LANE[c.lane].an + ' verlieren ' + (S ? (S.heroes.length >= 3 ? S.bal.laneDmg34 : S.bal.laneDmg) : 2) + ' LP und bekommen 1 Gerümpel.', fl: c.fl, art: { t: 'lane', l: c.lane } };
    if (c.t === 'amt') {
      var V = D.VILLAINS[c.v], w = c.w && D.AMTK[c.v][c.w], b = S && reg(S, 'bescheid') ? ' Der Held, der zuletzt am Zug war, bekommt einen Bescheid.' : '';
      return w ? { name: w.n, kind: 'Amtshandlung · ' + V.kurz, text: w.x + b, fl: w.fl, art: { t: 'amt', v: c.v, w: c.w } } : { name: V.amtN, kind: 'Amtshandlung · ' + V.kurz, text: V.amt + b, fl: V.fl, art: { t: 'vil', v: c.v } };
    }
    if (c.t === 'panne') { var P = D.PANNEN[c.p]; return { name: P.n, kind: P.wurf ? 'Panne · Würfel' : 'Panne', text: P.tx + (c.p === 'steuer' && S && reg(S, 'bescheid') ? ' Jeder Held bekommt außerdem einen Bescheid.' : ''), fl: P.fl, art: { t: 'panne', p: c.p } }; }
    if (c.t === 'hk') { var H = D.HILFS[c.v]; return { name: H.pl + ' ' + D.LANE[c.lane].auf, kind: 'Hilfskraft · ' + vKurz(c.v), text: (H.f ? 'Eine ' : 'Ein ') + H.n + ' (' + H.lp + ' LP) taucht auf Feld 4 ' + D.LANE[c.lane].der + ' auf. Nach jeder Abwurfphase läuft ' + (H.f ? 'sie' : 'er') + ' 1 Feld weiter, am Dorftor reißt ' + (H.f ? 'sie' : 'er') + ' ab. Nur ein Held ' + D.LANE[c.lane].an + ' kann ' + (H.f ? 'sie' : 'ihn') + ' bekämpfen.', fl: H.fl, art: { t: 'hk', v: c.v } }; }
    if (c.t === 'mittag') return { name: D.MITTAG.n, kind: 'Mittagspause · ' + vKurz(c.v) + ' ist vertrieben', text: D.MITTAG.tx, fl: D.MITTAG.fl, art: { t: 'mittag' } };
    return { name: '?', kind: '', text: '', fl: '' };
  }
  function cardLabel(c) { var i = evInfo(c); return i.name + ' (' + i.kind + ')'; }
  function resolve(S, c, gross) {
    if (c.t === 'lane') {
      var fr = tabHero(S, 'frieda');
      if (fr && S.freq === c.lane && S.phase && !S.phase.freqUsed && !S.setup) { S.phase.freqUsed = true; sl(S, 'Störfunk ' + D.LANE[c.lane].auf + ': Friedas Frequenz hält die Bösewichte fest.'); }
      else advanceLane(S, c.lane, gross ? 2 : 1);
      S.heroes.forEach(function (h) {
        if (S.setup || h.pos !== c.lane) return;
        if (!gross) hurt(S, h, S.heroes.length >= 3 ? S.bal.laneDmg34 : S.bal.laneDmg, 'lane');
        giveJunk(S, h, gross ? 2 : 1);
      });
    } else if (c.t === 'amt') {
      var v = vil(S, c.v);
      if (!v || !v.alive) { say(S, vKurz(c.v) + ' ist nicht mehr da. Die Karte verpufft.'); return; }
      if (S.falsch > 0 && !S.setup) { S.falsch--; sl(S, 'Falschmeldung! Die Amtshandlung landet im falschen Briefkasten.'); return; }
      amt(S, v, c.w);
      if (reg(S, 'bescheid') && !S.setup) { var last = S.heroes[S.lastTi == null ? S.ti : S.lastTi]; if (last) giveBescheid(S, last); }
    } else if (c.t === 'panne') {
      if (c.p === 'lawine') { say(S, 'Das ganze Förderband fällt in die Presse.'); S.band = S.band.map(function () { return null; }); bandFill(S); }
      if (c.p === 'steuer') S.heroes.forEach(function (h) { if (!S.setup) { discardRandom(S, h); if (reg(S, 'bescheid')) giveBescheid(S, h); } });
      if (c.p === 'rohrbruch') { S.barr = { W: 0, H: 0, O: 0 }; say(S, 'Alle Barrikaden sind weggespült.'); S.heroes.forEach(function (h) { if (!S.setup) giveJunk(S, h, 1); }); }
      if (c.p === 'doppel') { if (S.phase) { S.phase.left++; say(S, 'In dieser Phase kommt 1 Karte mehr.'); } }
      if (c.p === 'gluecksrad' || c.p === 'lotto') shadowRoll(S, c.p);
    } else if (c.t === 'hk') {
      if (!S.setup) spawnHk(S, c.v, c.lane, gross ? 1 : 0);
    } else if (c.t === 'mittag') say(S, 'Das Ordnungsamt macht Mittagspause.');
  }
  function shadowRoll(S, p) {
    var w = 1 + Math.floor(rnd(S) * 6); S.rv = true;
    S.lastRoll = { v: w, seq: ++S.rollSeq, who: 'ab', ctx: { t: 'panne', p: p } };
    log(S, 'Das Ordnungsamt würfelt eine ' + w + '.');
    var last = S.heroes[S.lastTi == null ? S.ti : S.lastTi];
    if (p === 'gluecksrad') {
      if (w === 1) { if (S.phase) { S.phase.left++; say(S, 'In dieser Phase kommt 1 Karte mehr.'); } }
      else if (w <= 3) S.heroes.forEach(function (h) { discardRandom(S, h); });
      else if (w <= 5) { if (S.band[S.bal.band - 1]) { say(S, cd(S.band[S.bal.band - 1]).n + ' fällt in die Presse.'); S.band[S.bal.band - 1] = null; bandFill(S); } else say(S, 'Platz 6 ist leer. Glück gehabt.'); }
      else S.heroes.forEach(function (h) { heal(S, h, 2); });
    } else {
      if (w <= 2) { var lanes = D.LANES.filter(function (l) { return S.vil.some(function (v) { return onBoard(v) && v.lane === l; }); }); var l = lanes.length ? pick(S, lanes) : pick(S, D.LANES); say(S, 'Es trifft ' + D.LANE[l].der.replace('der ', 'die ') + '.'); advanceLane(S, l, 1); }
      else if (w <= 4) { if (last) hurt(S, last, 2, 'lotto'); }
      else say(S, 'Niete. Nichts passiert.');
    }
  }
  function discardRandom(S, h) {
    if (!h.hand.length) return null;
    var c = h.hand.splice(Math.floor(rnd(S) * h.hand.length), 1)[0]; h.disc.push(c); S.rv = true;
    say(S, h.n + ' verliert ' + cd(c).n + ' aus der Hand.');
    return c;
  }
  function discardWhere(S, h, test, label) {
    var opts = h.hand.filter(function (c) { return test(cd(c)); });
    if (!opts.length) return null;
    opts.sort(function (a, b) { var da = cd(a), db = cd(b); return (da.junk ? -10 : 0) + (da.c || 0) - ((db.junk ? -10 : 0) + (db.c || 0)); });
    var c = opts[0]; h.hand.splice(h.hand.indexOf(c), 1); h.disc.push(c);
    say(S, h.n + ' legt ' + cd(c).n + ' ab' + (label ? ' (' + label + ')' : '') + '.');
    return c;
  }
  function healVil(S, v, n) { var x = Math.min(n, v.max - v.lp); if (x > 0) { v.lp += x; say(S, vKurz(v.id) + ' heilt ' + x + ' LP.'); } return x; }
  function amt(S, v, w) {
    var id = v.id, last = S.heroes[S.lastTi == null ? S.ti : S.lastTi];
    if (!w) {
      if (id === 'klemmbrett') { S.heroes.forEach(function (h) { if (!S.setup) discardRandom(S, h); }); advanceLane(S, v.lane, 1, id); }
      if (id === 'blitzblank') { S.heroes.forEach(function (h) { hurt(S, h, 1, 'amt'); }); if (S.band[0]) { say(S, cd(S.band[0]).n + ' fällt in die Presse.'); S.band[0] = null; bandFill(S); } }
      if (id === 'pfennigfuchs') {
        var idx = S.band.map(function (c, i) { return i; }).filter(function (i) { return S.band[i]; }).sort(function (a, b) { return (cd(S.band[b]).c || 0) - (cd(S.band[a]).c || 0); }).slice(0, 2);
        idx.forEach(function (i) { say(S, cd(S.band[i]).n + ' fällt in die Presse.'); S.band[i] = null; }); bandFill(S);
        S.heroes.forEach(function (h) { hurt(S, h, 1, 'amt'); });
      }
      if (id === 'paragraf') S.heroes.forEach(function (h) { if (h.pos === 'W' && !S.setup) { hurt(S, h, 2, 'amt'); h.pos = 'H'; say(S, h.n + ' wird zur Kneipe verwiesen.'); } });
      if (id === 'berta') { advanceLane(S, v.lane, 2, id); S.heroes.forEach(function (h) { if (h.pos === 'H') hurt(S, h, 2, 'amt'); }); }
      if (id === 'mampfred') { if (!S.setup && last) { hurt(S, last, 3, 'amt'); giveJunk(S, last, 1); } }
      if (id === 'pappe') advanceLane(S, v.lane, 1, id);
      if (id === 'oberbaurat') {
        var back = S.lastDead && vil(S, S.lastDead);
        if (back && !back.alive && !back.arch) {
          back.alive = true; back.fled = false; back.lp = Math.ceil(back.max / 2); back.f = 4;
          sl(S, vName(back.id) + ' kehrt per Wiedervorlage zurück, mit ' + back.lp + ' LP.'); S.lastDead = null;
          S.ab.deck.splice(Math.floor(rnd(S) * (S.ab.deck.length + 1)), 0, { t: 'amt', v: back.id });
          var own = Object.keys(D.AMTK[back.id] || {}); if (own.length) S.ab.deck.splice(Math.floor(rnd(S) * (S.ab.deck.length + 1)), 0, { t: 'amt', v: back.id, w: pick(S, own) });
          if (v.active) { v.active = false; say(S, 'Der Oberbaurat zieht sich nach Hochglanz zurück.'); }
        } else say(S, 'Es liegt nichts zur Wiedervorlage vor.');
        S.heroes.forEach(function (h) { hurt(S, h, 1, 'amt'); });
      }
      if (id === 'kai') {
        S.heroes.forEach(function (h) { if (!S.setup) discardRandom(S, h); });
        S.vil.forEach(function (o) { if (o !== v && onBoard(o)) { if (reg(S, 'hk')) spawnHk(S, o.id, o.lane, 0); else advanceLane(S, o.lane, 1, o.id); } });
      }
      return;
    }
    /* eigene Amtshandlungen */
    if (S.setup) return;
    if (w === 'nummer') { setLinger(S, 'nummer'); say(S, 'Bis zum Ende des nächsten Heldenzugs kommen keine Teile in die Bastelkisten, und Mira kann nicht basteln.'); }
    if (w === 'ablage') S.heroes.forEach(function (h) { if (!discardWhere(S, h, function (d) { return !!d.p; }, 'Ablage P')) hurt(S, h, 2, 'amt'); });
    if (w === 'abgelehnt') { healVil(S, v, 3); S.heroes.forEach(function (h) { var p = partsOf(h), ks = PARTS.filter(function (k) { return p[k] > 0; }); if (ks.length) { var k = pick(S, ks); p[k]--; say(S, h.n + ' verliert ein ' + D.PART[k] + ' aus der Bastelkiste.'); } else say(S, h.n + ' hat nichts in der Bastelkiste.'); }); }
    if (w === 'kontrolle' && id === 'blitzblank') S.heroes.forEach(function (h) { var n = h.hand.filter(function (c) { return cd(c).junk; }).length; if (n) hurt(S, h, n, 'amt'); else say(S, h.n + ' ist sauber.'); });
    if (w === 'keimfrei') { var verl = S.heroes.filter(function (h) { return h.lp < h.max; }).length; if (verl) healVil(S, v, 2 * verl); else say(S, 'Niemand ist verletzt. Blitzblank ist enttäuscht.'); }
    if (w === 'schutzanzug') { setLinger(S, 'schutzanzug'); say(S, 'Blitzblank nimmt bis zum Ende des nächsten Heldenzugs nur halben Schaden.'); }
    if (w === 'pfaendung') { var g = 0; S.heroes.forEach(function (h) { if (discardWhere(S, h, function (d) { return d.t === 'schatz'; }, 'gepfändet')) g++; else hurt(S, h, 1, 'amt'); }); if (g) healVil(S, v, 2 * g); }
    if (w === 'saeumnis') {
      var ix = -1; S.band.forEach(function (c, i) { if (c && (ix < 0 || (cd(c).c || 0) > (cd(S.band[ix]).c || 0))) ix = i; });
      if (ix >= 0) { say(S, cd(S.band[ix]).n + ' fällt in die Presse.'); S.band[ix] = null; bandFill(S); }
      v.max += 2; v.lp += 2; say(S, 'Pfennigfuchs hat jetzt ' + v.lp + '/' + v.max + ' LP.');
    }
    if (w === 'gebuehr') { setLinger(S, 'gebuehr'); say(S, 'Bis zum Ende des nächsten Heldenzugs kostet jeder Kauf 1 LP.'); }
    if (w === 'halteverbot') { setLinger(S, 'halteverbot'); say(S, 'Bis zum Ende des nächsten Heldenzugs wechselt niemand das Gebäude.'); }
    if (w === 'knoellchen') S.heroes.forEach(function (h) { giveJunk(S, h, h.pos === 'W' ? 2 : 1); });
    if (w === 'kontrolle' && id === 'paragraf') {
      var top = S.heroes.slice().sort(function (a, b) { return b.lp - a.lp; })[0];
      if (top) { if (top.pos !== 'W') { top.pos = 'W'; say(S, top.n + ' wird zur Schrottschmiede gezogen.'); } hurt(S, top, 3, 'amt'); }
    }
    if (w === 'schaufel') { var any = D.LANES.some(function (l) { return S.barr[l] > 0; }); if (any) { S.barr = { W: 0, H: 0, O: 0 }; say(S, 'Berta schiebt alle Barrikaden weg.'); } else { say(S, 'Keine Barrikade da, Berta gibt Gas.'); advanceLane(S, v.lane, 1, id); } }
    if (w === 'ego') healVil(S, v, 4);
    if (w === 'beben') S.heroes.forEach(function (h) { if (S.heroes.filter(function (o) { return o.pos === h.pos; }).length === 1) hurt(S, h, 2, 'amt'); });
    if (w === 'ruelpser') S.heroes.forEach(function (h) { giveJunk(S, h, 1); });
    if (w === 'leckerbissen') { var low = S.heroes.slice().sort(function (a, b) { return a.lp - b.lp; })[0]; if (low) hurt(S, low, 3, 'amt'); }
    if (w === 'verdauung') { var n2 = 0; [S.bal.band - 1, S.bal.band - 2].forEach(function (i) { if (S.band[i]) { say(S, 'Mampfred frisst ' + cd(S.band[i]).n + '.'); S.band[i] = null; n2++; } }); bandFill(S); if (n2) healVil(S, v, 2 * n2); }
    if (w === 'prospekt') { S.extraAb++; say(S, 'In der nächsten Abwurfphase kommt 1 Karte mehr.'); }
    if (w === 'befoerderung') S.vil.forEach(function (o) { if (o !== v && onBoard(o)) healVil(S, o, 3); });
    if (w === 'bauplan') D.LANES.forEach(function (l) { if (S.vil.some(function (o) { return onBoard(o) && o.lane === l; })) advanceLane(S, l, 1); });
    if (w === 'bluescreen') { setLinger(S, 'bluescreen'); say(S, 'Bis zum Ende des nächsten Heldenzugs wirken keine Gebäudesegen.'); }
    if (w === 'datenkrake') S.heroes.forEach(function (h) { if (h.arts.length) { var a = h.arts.splice(Math.floor(rnd(S) * h.arts.length), 1)[0]; h.disc.push(a); say(S, h.n + ': ' + cd(a).n + ' geht kaputt und wandert auf die Ablage.'); } });
    if (w === 'algorithmus') S.heroes.forEach(function (h) { var n3 = S.heroes.filter(function (o) { return o !== h && o.pos === h.pos; }).length; if (n3) hurt(S, h, n3, 'amt'); });
  }

  /* --- Ende --- */
  function lose(S, why) { if (!S.over) { S.over = { win: false, why: why }; log(S, why); } }
  function checkOver(S) {
    if (S.over) return;
    if (S.frust >= S.bal.frustMax) return lose(S, 'Der Frust in Rostbeule ist zu groß. Alle ziehen zu Tante Erna nach Hochglanz-Süd.');
    if (lastAct(S) && !S.vil.some(function (v) { return v.alive; })) {
      S.over = { win: true, why: S.tut ? 'Prüfbert liegt flach im Staub. Die Einweisung ist bestanden!' : S.archId === 'kai' ? 'KAI kehrt sich selbst unter den Teppich. Rostbeule bleibt!' : S.archId ? 'Der Oberbaurat flieht nach Hochglanz. Rostbeule bleibt!' : 'Das Räumkommando zieht ab. Rostbeule bleibt!' };
      log(S, S.over.why);
    }
  }
  function removeCards(S, vid) {
    var own = function (c) { return (c.t === 'amt' || c.t === 'hk') && c.v === vid; };
    var n = S.ab.deck.filter(own).length + S.ab.disc.filter(own).length;
    S.ab.deck = S.ab.deck.filter(function (c) { return !own(c); }); S.ab.disc = S.ab.disc.filter(function (c) { return !own(c); });
    return n;
  }
  function flee(S, v) {
    v.alive = false; v.lp = 0; v.fled = true; S.beaten[v.id] = true;
    sl(S, vName(v.id) + ' ist zurückgeschlagen und zieht ab. Im letzten Akt ' + (D.VILLAINS[v.id].fem ? 'kommt sie' : 'kommt er') + ' wieder.');
    removeCards(S, v.id); hkFlee(S, v.id);
    S.fx.push({ t: 'vdown', id: v.id });
    jobTick(S, 'flucht', v.id);
    if (!S.vil.some(function (x) { return x.alive && !x.arch; })) { S.aktEnde = true; sl(S, 'Akt geschafft! Nach diesem Zug ist Feierabend.'); }
  }
  function defeat(S, v) {
    if (!lastAct(S)) return flee(S, v);
    v.alive = false; v.lp = 0; v.fled = false; S.beaten[v.id] = true;
    if (!v.arch) S.lastDead = v.id;
    S.defeated.push(v.id); S.defeatedCount++;
    var V = D.VILLAINS[v.id];
    sl(S, V.n + ' ist besiegt! Beute: ' + V.beute);
    S.fx.push({ t: 'vdown', id: v.id });
    if (v.id === 'klemmbrett') S.heroes.forEach(function (h) { draw(S, h, 1, true); });
    if (v.id === 'blitzblank') S.heroes.forEach(function (h) { heal(S, h, 3); });
    if (v.id === 'pfennigfuchs') S.heroes.forEach(function (h) { h.bonusKK += 2; });
    if (v.id === 'paragraf') S.heroes.forEach(function (h, i) { S.asks.push({ t: 'remove', hid: i, opt: true, why: 'Beute von Wachtmeister Paragraf' }); });
    if (v.id === 'berta') repairN(S, 2);
    if (v.id === 'mampfred') S.frust = Math.max(0, S.frust - 1);
    var raus = removeCards(S, v.id);
    if (raus && !v.arch) { var ruhe = Math.min(raus, S.bal.ruhe); for (var r = 0; r < ruhe; r++) S.ab.deck.splice(Math.floor(rnd(S) * (S.ab.deck.length + 1)), 0, { t: 'mittag', v: v.id }); if (ruhe) say(S, raus + ' Abwurfkarten von ' + V.kurz + ' verlassen das Deck, ' + ruhe + ' Mittagspausen kommen hinein.'); }
    hkFlee(S, v.id);
    var arch = S.vil.filter(function (x) { return x.arch; })[0];
    if (arch && !arch.active && arch.alive && !S.vil.some(function (x) { return !x.arch && x.alive; })) {
      arch.active = true; arch.f = 4; if (!S.archDown) { S.archDown = true; S.stB++; }
      jobTick(S, 'erwachen');
      sl(S, vName(arch.id) + ' steigt aus Hochglanz herab! Abwurfstufe +1.');
      if (S.kap === 6 && reg(S, 'hk')) { var ls = shuffle(S, D.LANES.slice()); spawnHk(S, arch.id, ls[0], 0); spawnHk(S, arch.id, ls[1], 0); }
    }
    jobTick(S, 'defeat', v.id);
    checkOver(S);
    if (!S.over && (!S.akte || lastAct(S))) werkMoment(S, 'sieg');
  }
  function dmgVil(S, v, n, src) {
    if (n <= 0 || !v.alive) return 0;
    v.lp -= n; S.fx.push({ t: 'hit', id: v.id, n: n });
    if (S.T && !S.phase) S.T.dmg += n;
    if (v.lp <= 0) defeat(S, v);
    return n;
  }

  /* --- Nebenjobs --- */
  function jobTick(S, why, arg) {
    (S.jobs || []).forEach(function (q) {
      if (q.done || q.failed || S.over) return;
      var d = D.JOBS[q.id], ok = false, fail = false, weg = (why === 'defeat' || why === 'flucht') && arg === d.v;
      if (d.typ === 'hk') ok = S.stats.hk >= d.ziel;
      if (d.typ === 'push') ok = S.stats.push >= ((S.akte && d.zielAkt) || d.ziel);
      if (d.typ === 'bis') { if (weg) ok = S.round <= d.runde; if (why === 'runde' && S.round >= d.runde && !S.beaten[d.v]) fail = true; }
      if (d.typ === 'erster' && why === 'defeat') { if (arg === d.v && S.defeatedCount === 1) ok = true; else fail = true; }
      if (d.typ === 'ohneRuin') { if (why === 'ruin') fail = true; else if (weg && !S.anyRuin) ok = true; }
      if (d.typ === 'ruhe' && why === 'zug' && (!d.final || lastAct(S))) ok = alive(S).every(function (v) { return v.f >= 3; }) && S.hk.every(function (m) { return m.f >= 3; });
      if (d.typ === 'sauber') { if (d.schlaf && S.archDown && why !== 'erwachen') fail = true; else if ((why === 'zug' || why === 'erwachen') && (!d.final || lastAct(S))) ok = D.LANES.every(function (l) { return S.bld[l].m === 0; }); }
      if (ok) completeJob(S, q, d);
      else if (fail) { q.failed = true; sl(S, 'Nebenjob verpasst: ' + d.n + '.'); }
    });
  }
  function completeJob(S, q, d) {
    q.done = true;
    sl(S, 'Nebenjob erledigt: ' + d.n + '! ' + D.LOHN[d.lohn] + ' Alle Helden +1 Erfahrung.');
    if (d.lohn === 'heal3') S.heroes.forEach(function (h) { heal(S, h, 3); });
    if (d.lohn === 'frust') S.frust = Math.max(0, S.frust - 1);
    if (d.lohn === 'repair2') repairN(S, 2);
    if (d.lohn === 'draw2') S.heroes.forEach(function (h) { draw(S, h, 2, true); });
    if (d.lohn === 'kk2') S.heroes.forEach(function (h) { h.bonusKK += 2; });
    if (d.fund && S.neueFunde.indexOf(d.fund) < 0) { S.neueFunde.push(d.fund); say(S, 'Neues Fundstück: ' + C[d.fund].n + '. Es liegt ab jetzt in jeder Partie im Markt.'); }
    S.fx.push({ t: 'job', id: q.id });
  }

  /* --- Wunschkonzert --- */
  function wishOk(S, id) {
    var T = S.T; if (!T) return false;
    if (id === 'funk3') return (T.g.funk || 0) + T.joker >= 3;
    if (id === 'push2') return T.pushes >= 2;
    if (id === 'bastel') return T.crafts > 0 || (T.partsAdded || 0) >= 3;
    if (id === 'kauf2') return T.buys >= 2;
    if (id === 'dmg6') return T.dmg >= 6;
    if (id === 'barr2') return T.barrs >= 2;
    if (id === 'flick') return T.repairs > 0;
    if (id === 'gilde4') return D.GUILDS.some(function (g) { return (T.g[g] || 0) + T.joker >= 4; });
    if (id === 'heil3') return T.healed >= 3;
    if (id === 'weg2') return T.junkGone >= 2;
    if (id === 'hk') return T.hkKills > 0;
    if (id === 'umzug') return T.moved > 0 && T.buys > 0;
    return false;
  }
  function checkWishes(S) {
    var fr = tabHero(S, 'frieda'); if (!fr || !S.wish || !S.T || S.phase || S.T.wished) return;
    var h = hero(S), w = S.wish.open.filter(function (x) { return wishOk(S, x.id); })[0];
    if (!w) return;
    S.wish.open.splice(S.wish.open.indexOf(w), 1); S.wish.done.push(w.id); S.T.wished = true;
    sl(S, 'Wunschkonzert: ' + D.WUENSCHE[w.id].n + ' erfüllt! Hörerpost für ' + h.n + '.');
    draw(S, h, 1); fr.bonusKK += 1;
    S.stats.wishes = (S.stats.wishes || 0) + 1;
    S.fx.push({ t: 'wish', id: w.id });
  }
  function wishRefill(S) {
    if (!S.wish) return;
    while (S.wish.open.length < S.bal.wuensche) {
      if (!S.wish.deck.length) { S.wish.deck = shuffle(S, S.wish.done); S.wish.done = []; }
      if (!S.wish.deck.length) break;
      S.wish.open.push({ id: S.wish.deck.pop() });
    }
  }

  /* --- Neue Partie ---
     o = { mode: 'kapitel'|'frei', kap, seed, heroes: [{ id, pos, sheet, bot }], gross, macken, funde: [], tabs: [], regeln: [], arch } */
  function blank(o, kap) {
    return { v: 2, rs: (o.seed || Date.now()) | 0, uid: 0, hid: 0, mode: kap ? 'kapitel' : 'frei', kap: kap, round: 1, ti: 0, zug: 0, lastTi: null,
      bal: Object.assign(clone(D.BAL), o.bal || {}), heroes: [], vil: [], bld: { W: { m: 0, ruin: false }, H: { m: 0, ruin: false }, O: { m: 0, ruin: false } }, barr: { W: 0, H: 0, O: 0 },
      band: [], berg: [], grossTotal: 0, grossSeen: 0, mahnTotal: 0, mahnSeen: 0, gdeck: [], junk: [],
      ab: { deck: [], disc: [] }, st: 0, stB: 0, frust: 0, falsch: 0, extraAb: 0, T: null, phase: null, asks: [], log: [], over: null,
      defeated: [], defeatedCount: 0, lastDead: null, archDown: false, macken: !!o.macken, started: Date.now(), hk: [], loecher: [], linger: {}, pendQ: [],
      jobs: [], stats: { hk: 0, push: 0, wishes: 0 }, neueFunde: [], beaten: {}, akte: null, akt: 0, aktEnde: false, rollSeq: 0, lastRoll: null, fx: [], anyRuin: false, grossSeitUhr: false, uhrStart: 0 };
  }
  function newHero(S, x, mk) {
    var H = D.HEROES[x.id], sh = x.sheet || {}, lvA = sh.a || 0, lvB = sh.b || 0;
    var h = { id: x.id, n: H.n, pos: x.pos || 'H', lv: { a: lvA, b: lvB }, macke: mk || [], deck: [], hand: [], disc: [], arts: [], sh: {}, bonusKK: 0, fell: false, first: true, once: {}, bot: !!x.bot, bank: [], kiste: 0, parts: { Z: 0, K: 0, R: 0 } };
    h.max = H.lp + (x.id === 'knorz' && lvA >= 1 ? 2 : 0) + (x.id === 'mira' && lvA >= 1 ? 1 : 0) - h.macke.length; h.lp = h.max;
    return h;
  }
  /* Einweisung: Knorz allein gegen den Pappkameraden. Deck, Förderband und die ersten Abwurfkarten liegen fest,
     es gibt keinen Vormarsch, keine Hilfskräfte, keine Tableaus und keinen Aufbau. Danach geht es mit gemischten Karten weiter. */
  function newTutorial(o) {
    o = o || {}; var T0 = D.TUT, S = blank({ seed: o.seed || 20261028 }, 0);
    S.tut = true; S.mode = 'tut'; S.bal.vormarsch = null; S.bal.setupAb = 0; S.bal.uhr = 2; S.bal.uhrAkt = 2;
    S.akte = T0.akte.map(function (a) { return { t: a.t, x: a.x, boss: false, v: [T0.vil] }; }); S.akt = 0;
    S.regeln = {}; S.tabs = []; S.marktKap = 1; S.archId = null;
    var h = newHero(S, { id: T0.hero, pos: T0.pos }, []);
    h.deck = T0.deck.slice().reverse().map(function (k) { return card(S, k); });
    S.heroes.push(h);
    addVil(S, T0.vil, D.VILLAINS[T0.vil].lp);
    for (var j = 0; j < 20; j++) if (T0.deck.indexOf('junk' + j) < 0) S.junk.push('junk' + j);
    /* Abwurfdeck: feste Karten oben, der Rest gemischt darunter */
    var used = {}, top = T0.ab.map(function (c) {
      if (c.t === 'lane') { var n = D.LANECARDS[c.lane][c.i]; used[c.lane + c.i] = 1; return { t: 'lane', lane: c.lane, n: n[0], fl: n[1] }; }
      return Object.assign({}, c);
    });
    var rest = [];
    D.LANES.forEach(function (l) { D.LANECARDS[l].forEach(function (n, i) { if (!used[l + i]) rest.push({ t: 'lane', lane: l, n: n[0], fl: n[1] }); }); });
    rest.push({ t: 'amt', v: T0.vil }, { t: 'amt', v: T0.vil });
    ['doppel', 'gluecksrad', 'rohrbruch'].forEach(function (p) { rest.push({ t: 'panne', p: p }); });
    S.ab.deck = shuffle(S, rest).concat(top.reverse());
    /* Schrottberg: Grundmarkt ohne Mahnbescheid, ein Großabwurf ganz unten */
    var P = marketPool(S), m = shuffle(S, P.base.slice()).slice(0, 26);
    S.berg = [{ u: ++S.uid, k: 'GROSS' }].concat(m.map(function (k) { return card(S, k); }));
    S.grossTotal = 1; S.mahnTotal = 0;
    S.band = T0.band.map(function (k) { return card(S, k); });
    S.gdeck = shuffle(S, D.GADGETS.concat(D.GADGETS).map(function (k) { return card(S, k); }));
    S.freq = 'H'; S.setupEv = [];
    draw(S, h, 5, true);
    S.rv = false; S.fx = [];
    startTurn(S);
    log(S, 'Die Einweisung beginnt. Knorz steht an der Kneipe, auf der Hauptstraße wackelt Pappkamerad Prüfbert heran.');
    return S;
  }
  function newGame(o) {
    var kap = o.mode === 'kapitel' ? (o.kap || 1) : 0, Kp = kap ? Object.assign({}, D.KAPITEL[kap], o.kapOv || {}) : null;
    var S = blank(o, kap);
    S.bal.band = 6; if (o.kapOv) S.kapOv = o.kapOv;
    if (Kp) S.st = Kp.startStufe || 0;
    S.marktKap = kap || Math.max(1, Math.min(6, o.marktKap || 1));
    var rl = Kp ? Kp.regeln.slice() : (o.regeln || ['hk']).slice();
    if (Kp && kap === 6) rl.push('finale');
    S.regeln = {}; rl.forEach(function (r) { S.regeln[r] = true; });
    if (Kp && Kp.hk) S.bal.hk = Kp.hk;
    if (Kp && Kp.setupAb) S.bal.setupAb = Kp.setupAb;
    if (Kp && Kp.vormarsch !== undefined) S.bal.vormarsch = Kp.vormarsch;
    S.tabs = o.tabs ? o.tabs.slice() : (kap ? D.HERO_IDS.filter(function (id) { return D.TAB_AB[id] <= kap; }) : []);
    /* Helden */
    o.heroes.forEach(function (x) {
      var H = D.HEROES[x.id], sh = x.sheet || {}, lvA = sh.a || 0, lvB = sh.b || 0, mk = (o.macken && sh.macken) ? sh.macken.slice() : [];
      var h = newHero(S, x, mk);
      var list = [];
      H.deck.forEach(function (d) { for (var i = 0; i < d[1]; i++) list.push(d[0]); });
      function swap(a, b) { var i = list.indexOf(a); if (i >= 0) list[i] = b; }
      if (x.id === 'knorz' && lvA >= 2) swap('deckel', 'garagentor');
      if (x.id === 'knorz' && lvB >= 1) swap('kk_blech', 'schlagring');
      if (x.id === 'mira' && lvB >= 1) swap('kk_draht', 'rolle');
      if (x.id === 'fiete' && lvB >= 1) swap('kk_pfand', 'flasche_s');
      if (x.id === 'frieda' && lvB >= 1) swap('kk_funk', 'antennendraht');
      h.deck = shuffle(S, list.map(function (k) { return card(S, k); }));
      S.heroes.push(h);
    });
    /* Bösewichte, im Kapitel nach Akten */
    var vids;
    if (Kp) {
      var rndPool = shuffle(S, D.VIL_IDS.slice());
      S.akte = Kp.akte.map(function (a) { return { t: a.t, x: a.x, boss: !!a.boss, v: a.v.map(function (id) { return id.charAt(0) === '$' ? rndPool[Number(id.slice(1)) - 1] : id; }) }; });
      vids = S.akte[0].v.slice();
      S.archId = Kp.boss || null;
    } else {
      var pool = D.VIL_IDS.slice(), pk = [];
      while (pk.length < 2) { var v = pool.splice(Math.floor(rnd(S) * pool.length), 1)[0]; if (!pk.some(function (p) { return D.VILLAINS[p].lane === D.VILLAINS[v].lane; })) pk.push(v); }
      vids = pk; S.archId = o.arch || 'oberbaurat';
    }
    vids.forEach(function (id) { addVil(S, id, vlp(S, id)); });
    if (!Kp) addVil(S, S.archId, vlp(S, S.archId));
    /* Gerümpel */
    for (var j = 0; j < 20; j++) S.junk.push('junk' + j);
    /* Abwurfdeck */
    var lanes = [];
    D.LANES.forEach(function (l) { D.LANECARDS[l].forEach(function (n) { lanes.push({ t: 'lane', lane: l, n: n[0], fl: n[1] }); }); });
    shuffle(S, lanes);
    var setupCards = lanes.splice(0, S.bal.setupAb);
    S.ab.deck = lanes;
    S.vil.forEach(function (v) { S.ab.deck = S.ab.deck.concat(amtCards(v.id), hkCards(S, v.id)); });
    Object.keys(D.PANNEN).forEach(function (p) { S.ab.deck.push({ t: 'panne', p: p }); });
    shuffle(S, S.ab.deck);
    /* Nebenjobs */
    if (reg(S, 'jobs')) {
      var qs = Kp && Kp.jobs ? Kp.jobs.slice() : shuffle(S, Object.keys(D.JOBS).filter(function (q) { var d = D.JOBS[q]; return (!d.v || vids.indexOf(d.v) >= 0) && (d.typ !== 'ohneRuin' || reg(S, 'ruin')) && (d.typ !== 'hk' || reg(S, 'hk')); })).slice(0, 2);
      S.jobs = qs.map(function (q) { return { id: q, done: false, failed: false }; });
    }
    /* Schrottberg */
    var G = Kp ? Kp.gross : (o.gross || 5), M = Kp ? (Kp.mahn || 0) : (o.mahn != null ? o.mahn : 1);
    var B = buildBerg(S, (Kp && Kp.markt) || S.bal.marktGroesse, G + M, M);
    (o.funde || []).forEach(function (f) { if (C[f] && C[f].fund) B.cards.splice(Math.floor(rnd(S) * (B.cards.length + 1)), 0, card(S, f)); });
    S.berg = B.cards; S.grossTotal = B.gross; S.mahnTotal = B.mahn;
    /* Gnadenfrist: In den ersten Karten des Schrottbergs liegt kein Großabwurf und kein Mahnbescheid */
    var safe = S.bal.band + S.bal.gnade * S.heroes.length;
    for (var gi = 0; gi < Math.min(safe, S.berg.length); gi++) {
      var at = S.berg.length - 1 - gi, x = S.berg[at];
      if (x.k === 'GROSS' || x.k === 'MAHN') { S.berg.splice(at, 1); S.berg.splice(Math.max(0, S.berg.length - safe - 1 - Math.floor(rnd(S) * 6)), 0, x); gi--; }
    }
    /* Gadgets */
    S.gdeck = shuffle(S, D.GADGETS.concat(D.GADGETS).map(function (k) { return card(S, k); }));
    /* Aufbau: Zufahrtkarten */
    S.setup = true; S.setupEv = [];
    setupCards.forEach(function (c) { S._lines = []; resolve(S, c); S.setupEv.push({ n: c.n, k: 'Zufahrt · ' + lName(c.lane), lines: S._lines }); log(S, 'Aufbau: ' + c.n + (S._lines.length ? ' – ' + S._lines.join(' ') : '')); S.ab.disc.push(c); });
    S._lines = null; S.setup = false;
    bandFill(S);
    S.heroes.forEach(function (h) { draw(S, h, h.macke.indexOf('schluckauf') >= 0 ? 6 : 5, true); });
    /* Tableaus */
    var fr = tabHero(S, 'frieda');
    S.freq = fr ? fr.pos : 'H';
    if (fr) { var ws = Object.keys(D.WUENSCHE).filter(function (w) { return !D.WUENSCHE[w].regel || reg(S, D.WUENSCHE[w].regel); }); S.wish = { deck: shuffle(S, ws), open: [], done: [] }; wishRefill(S); }
    S.rv = false; S.fx = [];
    startTurn(S);
    log(S, (Kp ? 'Kapitel ' + kap + ', Akt I: ' + S.akte[0].t + '. ' : 'Freies Spiel. ') + S.heroes[0].n + ' beginnt.');
    return S;
  }
  function addVil(S, id, lp) {
    var V = D.VILLAINS[id];
    S.vil.push({ id: id, lp: lp, max: lp, lane: V.lane, f: V.arch ? 0 : 4, alive: true, arch: !!V.arch, active: !V.arch, fled: false });
  }

  /* --- Zug --- */
  function startTurn(S) {
    var h = hero(S);
    S.T = { kk: 0, kr: 0, kb: 0, krC: 0, drauf: false, g: {}, gs: [], joker: 0, play: [], schnorr: 0, buys: 0, free: 0, paid: false, mfree: false, lane: {}, full: {}, off: {}, kat: false, hai: false, pawn: 0, funk: {}, genie: false, frl: false,
      drawn: 0, prep: {}, dug: false, benched: false, tuned: false, kisteTaken: 0, mre: false, pre: false, pfeife: false, dmg: 0, pushes: 0, crafts: 0, barrs: 0, repairs: 0, healed: 0, junkGone: 0, hkKills: 0, moved: 0, zfree: false, wished: false, last: null };
    var T = S.T;
    if (segen(S, 'W')) T.kr += h.pos === 'W' ? 2 : 1;
    if (segen(S, 'O')) T.kk += h.pos === 'O' ? 2 : 1;
    h.arts.forEach(function (a) {
      if (a.k === 'notstrom') T.kb++; if (a.k === 'pfandschluessel') T.kk++; if (a.k === 'tonnenpanzer') T.kr++;
      if (a.k === 'zuendschluessel') T.kk++; if (a.k === 'goldzahn') T.kb += 2; if (a.k === 'stempelkissen') T.kk += 2;
    });
    S.heroes.forEach(function (o) { o.arts.forEach(function (a) { if (a.k === 'schrottkanone') T.kr++; }); });
    if (h.bonusKK) { T.kk += h.bonusKK; h.bonusKK = 0; }
    if (h.first && h.macke.indexOf('formularangst') >= 0) T.kk += 2;
    h.first = false;
    if (S.wish && h.id === 'frieda' && tabOn(S, h)) wishRefill(S);
  }
  function busy(S) { return !!(S.over || S.phase || S.asks.length); }
  function addEff(S, h, o, mult) {
    var T = S.T, m = mult || 1;
    if (o.kk) T.kk += o.kk * m;
    if (o.kb) T.kb += o.kb * m;
    if (o.kr) { T.kr += o.kr * m; T.krC += o.kr * m; }
    if (o.dr) draw(S, h, o.dr * m);
    if (o.rep) repairN(S, o.rep * m);
    if (h.id === 'knorz' && !T.drauf && T.krC >= (lv(h, 'b', 2) ? 3 : 4)) { T.drauf = true; T.kr++; say(S, 'Draufhauen: +1 Krawall.'); }
  }
  function fx(S, h, f) {
    var T = S.T;
    if (f === 'deckel') h.sh.deckel = (h.sh.deckel || 0) + 2;
    if (f === 'deckel3') h.sh.deckel = (h.sh.deckel || 0) + 3;
    if (f === 'schnorren') T.schnorr++;
    if (f === 'kumpel' && S.heroes.length > 1) S.asks.push({ t: 'kumpel', hid: S.ti });
    if (f === 'abhoeren') { var n = lv(h, 'a', 1) && h.id === 'frieda' ? 5 : 3; S.asks.push({ t: 'order', hid: S.ti, cards: peekTop(S, n) }); }
    if (f === 'falsch') S.falsch++;
    if (f === 'heal2') S.asks.push({ t: 'heal', hid: S.ti, n: 2 });
    if (f === 'press1') S.asks.push({ t: 'remove', hid: S.ti, opt: true, from: 'hd', why: 'Mini-Presse' });
    if (f === 'peek1') S.asks.push({ t: 'peek', hid: S.ti, max: 1, cards: peekTop(S, 1) });
    if (f === 'peek4') S.asks.push({ t: 'peek', hid: S.ti, max: 2, cards: peekTop(S, 4) });
    if (f === 'freemove') T.free++;
    if (f === 'push1') { if (S.vil.some(function (v) { return onBoard(v) && v.f < 4; })) S.asks.push({ t: 'push', hid: S.ti }); }
    if (f === 'pushlane') S.asks.push({ t: 'pushlane', hid: S.ti });
    if (f === 'beschwerde') { if (alive(S).length) S.asks.push({ t: 'curse', hid: S.ti }); }
    if (f === 'freebarr') { if (D.LANES.some(function (l) { return !S.barr[l]; })) S.asks.push({ t: 'barr', hid: S.ti }); }
    if (f === 'recycling') S.asks.push({ t: 'recycle', hid: S.ti });
    if (f === 'lockvogel') D.LANES.forEach(function (l) { if (!S.barr[l]) { S.barr[l] = Math.min(S.bal.barrMax, barrCharges(S)); T.barrs++; } });
    if (f === 'katapult') T.kat = true;
    if (f === 'healall2') S.heroes.forEach(function (o) { heal(S, o, 2); });
    if (f === 'a_raupe') { h.max += 3; heal(S, h, 3); }
  }
  function peekTop(S, n) { if (S.ab.deck.length < n && S.ab.disc.length) { S.ab.deck = shuffle(S, S.ab.disc).concat(S.ab.deck); S.ab.disc = []; } S.rv = true; return S.ab.deck.slice(-n).reverse(); }
  function scaled(o, n) { var r = {}; Object.keys(o).forEach(function (k) { r[k] = o[k] * n; }); return r; }
  function guildsPlayed(T) { return T.joker ? 4 : T.gs.length; }
  /* Würde die Kombo dieser Karte jetzt auslösen? (für die Anzeige in der Hand) */
  function comboInfo(S, c) {
    var T = S.T, d = cd(c), out = [];
    if (!T || !d) return out;
    var gOld = d.g ? (T.g[d.g] || 0) + T.joker : 0;
    if (d.bo && gOld > 0) out.push('Gildenbonus');
    if (d.ch) { var n = Math.min((T.g[d.ch.g] || 0) + T.joker, d.ch.max || 99); if (n > 0) out.push('Kette ×' + n); }
    if (d.al) { var gs = T.joker ? 4 : T.gs.length + (d.g && T.gs.indexOf(d.g) < 0 ? 1 : 0); if (gs >= d.al.n) out.push('Bündnis'); }
    if (d.drc && T.drawn > 0) out.push('+' + Math.min(T.drawn, d.drc.max));
    if (d.g && T.prep[d.g]) out.push('Vorbereitet');
    if (d.g && S.heroes[S.ti].arts.some(function (a) { return C[a.k].ws && C[a.k].ws.g === d.g; })) out.push('Werkstatt');
    return out;
  }
  function playCard(S, u) {
    var h = hero(S), i = h.hand.findIndex(function (c) { return c.u === u; }); if (i < 0) throw Err('Diese Karte ist nicht auf deiner Hand.');
    var c = h.hand[i], d = cd(c);
    if (d.junk) throw Err('Gerümpel lässt sich nur verbasteln oder am Pfandautomaten abgeben.');
    if (d.besch) throw Err('Einen Bescheid kannst du nur für 2 Klebeband abheften.');
    h.hand.splice(i, 1);
    var T = S.T, gOld = d.g ? (T.g[d.g] || 0) + T.joker : 0, bonus = !!(d.g && gOld > 0), info = [];
    var chN = d.ch ? Math.min((T.g[d.ch.g] || 0) + T.joker, d.ch.max || 99) : 0;
    var wsList = d.g ? h.arts.filter(function (a) { return C[a.k].ws && C[a.k].ws.g === d.g; }) : [];
    if (d.g) { T.g[d.g] = (T.g[d.g] || 0) + 1; if (T.gs.indexOf(d.g) < 0) T.gs.push(d.g); }
    if (d.joker) T.joker++;
    if (d.t === 'artefakt' || d.art) h.arts.push(c); else T.play.push(c);
    addEff(S, h, d);
    if (d.fx) fx(S, h, d.fx);
    if (bonus && d.bo) { addEff(S, h, d.bo); if (d.bo.fx) fx(S, h, d.bo.fx); info.push('Gildenbonus'); }
    if (chN > 0) { addEff(S, h, scaled(d.ch.e, chN)); info.push('Kette ×' + chN); }
    if (d.al && guildsPlayed(T) >= d.al.n) { addEff(S, h, d.al.e); info.push('Bündnis'); }
    if (d.drc && T.drawn > 0) { var o = {}; o[d.drc.e] = Math.min(T.drawn, d.drc.max); addEff(S, h, o); info.push('+' + o[d.drc.e] + ' durch gezogene Karten'); }
    if (d.g && T.prep[d.g]) { addEff(S, h, T.prep[d.g]); delete T.prep[d.g]; info.push('Vorbereitet'); }
    if (d.prep) { var pr = T.prep[d.prep.g] || {}; Object.keys(d.prep.e).forEach(function (k) { pr[k] = (pr[k] || 0) + d.prep.e[k]; }); T.prep[d.prep.g] = pr; }
    wsList.forEach(function (a) { addEff(S, h, C[a.k].ws.e); info.push(C[a.k].n); });
    T.last = { k: c.k, info: info };
    addPart(S, h, d);
    if (d.wurf) roll(S, h, { t: 'card', k: c.k });
    S.fx.push({ t: 'play', u: c.u });
  }
  function simple(c) { var d = cd(c); return d.t === 'schatz' && !d.dr && !d.wurf && !d.ch && !d.al && !d.prep && !d.bo; }
  function playTreasures(S) { var h = hero(S), list = h.hand.filter(simple); if (!list.length) throw Err('Keine einfachen Schätze auf der Hand.'); list.forEach(function (c) { playCard(S, c.u); }); }

  /* --- Würfel --- */
  function canReroll(S, h) { var T = S.T; if (!T || S.phase) return false; return (h.id === 'mira' && tabOn(S, h) && !T.mre) || (hasArt(h, 'plueschwuerfel') && !T.pre); }
  function roll(S, h, ctx) {
    var w = 1 + Math.floor(rnd(S) * 6); S.rv = true;
    S.lastRoll = { v: w, seq: ++S.rollSeq, who: S.ti, ctx: ctx };
    if (canReroll(S, h)) { S.asks.unshift({ t: 'roll', hid: S.ti, v: w, ctx: ctx }); return; }
    applyRoll(S, h, w, ctx);
  }
  function wurfBand(d, w) { for (var i = 0; i < d.wurf.length; i++) if (w >= d.wurf[i][0] && w <= d.wurf[i][1]) return i; return -1; }
  function applyRoll(S, h, w, ctx) {
    if (ctx.t === 'card') {
      var d = C[ctx.k], b = wurfBand(d, w), e = b >= 0 ? d.wurf[b][2] : {};
      say(S, d.n + ': eine ' + w + '.');
      if (Object.keys(e).length) addEff(S, h, e); else say(S, 'Leider nichts.');
    } else if (ctx.t === 'murks') {
      var g = null, gp = null; [h.disc, h.hand, h.deck].forEach(function (p) { p.forEach(function (c) { if (c.u === ctx.u) { g = c; gp = p; } }); });
      if (w === 1) { say(S, 'Murks-o-Meter: eine 1, Fehlzündung!'); giveJunk(S, h, 1); }
      else if (w <= 4) say(S, 'Murks-o-Meter: eine ' + w + ', läuft.');
      else if (w === 5) { say(S, 'Murks-o-Meter: eine 5, Mira zieht nachher 1 Karte mehr.'); S.T.extraDraw = (S.T.extraDraw || 0) + 1; }
      else { say(S, 'Murks-o-Meter: eine 6, Geniestreich! Das Gadget kommt direkt auf die Hand.'); if (g && gp !== h.hand) { gp.splice(gp.indexOf(g), 1); h.hand.push(g); S.T.keep = (S.T.keep || []).concat([g.u]); } }
    }
  }

  /* --- Kaufen --- */
  function price(S, src, i) {
    var h = hero(S), T = S.T || { schnorr: 0, buys: 0 }, c = src === 'band' ? S.band[i] : null, base;
    if (src === 'band') { if (!c) return null; base = cd(c).c; base -= S.bal.rabatt[i] || 0; if (curse(S, 'pfennigfuchs')) base += 1; if (h.id === 'fiete' && lv(h, 'b', 2) && i === S.bal.band - 1) base = 0; }
    else base = C[src].c;
    base -= T.schnorr;
    if (h.id === 'fiete' && lv(h, 'b', 3) && !T.buys) base -= 2;
    return Math.max(0, base);
  }
  function buy(S, src, i) {
    var p = price(S, src, i); if (p == null) throw Err('Hier liegt keine Karte.');
    if (S.T.kk < p) throw Err('Dafür reichen deine Kronkorken nicht.');
    var h = hero(S), c;
    if (src === 'band') { c = S.band[i]; S.band[i] = null; } else { if (src !== 'tape' && src !== 'flasche') throw Err('Unbekannter Stapel.'); c = card(S, src); }
    S.T.kk -= p; S.T.buys++; S.T.schnorr = 0;
    h.disc.push(c);
    log(S, h.n + ' kauft ' + cd(c).n + ' für ' + p + '.');
    S.fx.push({ t: 'buy', u: c.u, from: src === 'band' ? 'band' + i : src });
    if (linger(S, 'gebuehr')) { S._lines = S._lines || []; hurt(S, h, 1, 'gebuehr'); }
    if (S.T.buys === 1 && hasArt(h, 'wechselautomat')) draw(S, h, 1);
    if (h.id === 'fiete' && (!S.T.hai || lv(h, 'a', 2))) S.asks.push({ t: 'hai', hid: S.ti, u: c.u, top: !S.T.hai, others: lv(h, 'a', 2) });
  }

  /* --- Krawall --- */
  function laneBonusVal(S, h, v) { var T = S.T; return (v.lane === h.pos || T.kat) && !T.lane[v.id] ? (hasArt(h, 'tonnenpanzer') ? 2 : 1) : 0; }
  function attackPreview(S, id, n) {
    var v = vil(S, id), h = hero(S), T = S.T; if (!v || !T) return 0;
    var dmg = n + laneBonusVal(S, h, v);
    if (v.lp === v.max && !T.full[id]) { if (h.macke.indexOf('schielauge') >= 0) dmg++; if (h.id === 'frieda' && lv(h, 'b', 2)) dmg += 2; }
    if (id === 'blitzblank' && linger(S, 'schutzanzug')) dmg = Math.floor(dmg / 2);
    if (dmg === 1 && curse(S, 'mampfred')) dmg = 0;
    return dmg;
  }
  /* Wie viel Krawall braucht es, um diesen Bösewicht jetzt zu besiegen? (null = reicht nicht) */
  function killCost(S, id) {
    var v = vil(S, id), T = S.T; if (!v || !T) return null;
    for (var n = 1; n <= T.kr; n++) if (attackPreview(S, id, n) >= v.lp) return n;
    return null;
  }
  function attack(S, id, n) {
    var v = vil(S, id), h = hero(S), T = S.T;
    if (!v || !attackable(S, v)) throw Err(v && v.arch ? 'Der Erzbösewicht ist unantastbar, solange ein anderer Bösewicht im Spiel ist.' : 'Diesen Bösewicht kannst du gerade nicht angreifen.');
    n = Math.floor(n);
    if (!(n >= 1) || T.kr < n) throw Err('So viel Krawall hast du nicht.');
    T.kr -= n;
    var dmg = attackPreview(S, id, n);
    if (laneBonusVal(S, h, v)) T.lane[v.id] = true;
    if (v.lp === v.max) T.full[id] = true;
    if (dmg === 0) { say(S, 'Der Schlag verpufft.'); T.lastHit = { id: id, dmg: 0 }; return; }
    T.lastHit = { id: id, dmg: dmg };
    log(S, h.n + ' macht ' + dmg + ' Schaden an ' + vName(id) + '.');
    dmgVil(S, v, dmg, 'held');
  }
  function attackHk(S, mid) {
    var h = hero(S), T = S.T, m = S.hk.filter(function (x) { return x.id === mid; })[0];
    if (!m) throw Err('Diese Hilfskraft gibt es nicht mehr.');
    if (h.pos !== m.lane) throw Err('Nur ein Held ' + D.LANE[m.lane].an + ' kann diese Hilfskraft bekämpfen.');
    if (T.kr < 1) throw Err('Du hast keinen Krawall mehr.');
    var spend = Math.min(T.kr, m.lp); T.kr -= spend; T.dmg += spend;
    log(S, h.n + ' haut ' + (D.HILFS[m.v].f ? 'die ' : 'den ') + D.HILFS[m.v].n + ' für ' + spend + '.');
    S.fx.push({ t: 'hkhit', id: m.id, n: spend });
    dmgHk(S, m, spend, h.n);
  }
  function pushCost(S, v) {
    var h = hero(S), c = S.bal.pushCost;
    if (h.id === 'knorz' && lv(h, 'b', 3)) c -= 1;
    if (curse(S, 'berta')) c += 1;
    if ((v.lane === h.pos || S.T.kat) && !S.T.lane[v.id]) c -= hasArt(h, 'tonnenpanzer') ? 2 : 1;
    return Math.max(0, c);
  }
  function pushV(S, id, free) {
    var v = vil(S, id); if (!v || !onBoard(v)) throw Err('Diesen Bösewicht kannst du nicht zurückdrängen.');
    if (v.f >= 4) throw Err('Weiter zurück als Feld 4 geht es nicht.');
    if (!free) { var c = pushCost(S, v); if (S.T.kr < c) throw Err('Zurückdrängen kostet ' + c + ' Krawall.'); S.T.kr -= c; if (laneBonusVal(S, hero(S), v)) S.T.lane[v.id] = true; }
    v.f++; S.stats.push++; if (S.T && !S.phase) S.T.pushes++;
    log(S, vName(id) + ' wird auf Feld ' + v.f + ' zurückgedrängt.');
    S.fx.push({ t: 'push', id: id });
    jobTick(S, 'push');
  }

  /* --- Klebeband --- */
  function barrCharges(S) { var m = inParty(S, 'mira'); return m && lv(m, 'b', 2) ? 2 : 1; }
  function barricade(S, l, free) {
    if (D.LANES.indexOf(l) < 0) throw Err('Unbekannte Zufahrt.');
    if (S.barr[l] >= S.bal.barrMax) throw Err('Höher geht die Barrikade nicht.');
    if (!free) { if (S.T.kb < 1) throw Err('Eine Barrikade kostet 1 Klebeband.'); S.T.kb--; }
    S.barr[l] = Math.min(S.bal.barrMax, S.barr[l] + barrCharges(S)); S.T.barrs++;
    log(S, 'Barrikade ' + D.LANE[l].auf + (S.barr[l] > 1 ? ' (×' + S.barr[l] + ')' : '') + '.');
  }
  function healAt(S, hi) {
    var h = hero(S), t = S.heroes[hi];
    if (!t || t.pos !== h.pos) throw Err('Heilen geht nur am eigenen Gebäude.');
    if (S.T.kb < 1) throw Err('Heilen kostet 1 Klebeband.');
    if (t.lp >= t.max) throw Err(t.n + ' ist unverletzt.');
    if (!canHeal(S)) throw Err('Dr. Blitzblank verbietet das Heilen.');
    S.T.kb--; heal(S, t, 1);
  }
  function repair(S, l) {
    if (S.T.kb < 2) throw Err('Flicken kostet 2 Klebeband.');
    if (S.bld[l].m < 1) throw Err('Hier gibt es nichts zu flicken.');
    S.T.kb -= 2; S.bld[l].m--; S.T.repairs++; log(S, D.LANE[l].b + ' geflickt.');
  }
  function rebuild(S, l) {
    var h = hero(S);
    if (!S.bld[l].ruin) throw Err('Das ist keine Ruine.');
    if (h.pos !== l) throw Err('Wiederaufbauen kannst du nur, wenn du dort stehst.');
    if (S.T.kk < S.bal.aufbau) throw Err('Der Wiederaufbau kostet ' + S.bal.aufbau + ' Kronkorken.');
    S.T.kk -= S.bal.aufbau; S.bld[l].ruin = false; S.bld[l].m = Math.min(S.bld[l].m, 1);
    log(S, h.n + ' baut ' + D.LANE[l].b + ' wieder auf.');
  }
  function tilgen(S, u) {
    var h = hero(S), i = h.hand.findIndex(function (c) { return c.u === u && cd(c).besch; });
    if (i < 0) throw Err('Diesen Bescheid hast du nicht auf der Hand.');
    if (S.T.kb < S.bal.tilgen) throw Err('Abheften kostet ' + S.bal.tilgen + ' Klebeband.');
    S.T.kb -= S.bal.tilgen; h.hand.splice(i, 1); S.T.junkGone++;
    log(S, h.n + ' heftet einen Bescheid ab.');
  }

  /* --- Gebäude wechseln --- */
  function moveCost(S) { var h = hero(S), T = S.T; if (linger(S, 'halteverbot')) return null; if (T.free > 0) return 'free'; if (hasArt(h, 'zuendschluessel') && !T.zfree) return 'zuend'; if (h.macke.indexOf('blechbein') >= 0 && !T.mfree) return 'macke'; if (T.paid) return null; return 'card'; }
  function move(S, l, u) {
    var h = hero(S), T = S.T, how = moveCost(S);
    if (D.LANES.indexOf(l) < 0 || h.pos === l) throw Err('Dort stehst du schon.');
    if (!how) throw Err(linger(S, 'halteverbot') ? 'Halteverbot: Niemand wechselt gerade das Gebäude.' : 'In diesem Zug kannst du nicht mehr wechseln.');
    if (how === 'card') {
      var i = h.hand.findIndex(function (c) { return c.u === u; }); if (i < 0) throw Err('Wähle eine Handkarte, die du dafür ablegst.');
      var c = h.hand.splice(i, 1)[0]; h.disc.push(c); T.paid = true;
    } else if (how === 'free') T.free--; else if (how === 'zuend') T.zfree = true; else T.mfree = true;
    h.pos = l; T.moved++; log(S, h.n + ' wechselt ' + D.LANE[l].zur + '.');
  }

  /* --- Gerümpel abgeben --- */
  function pawnMax(S) { return segen(S, 'O') ? (hero(S).pos === 'O' ? 2 : 1) : 0; }
  function pawn(S, u) {
    if (S.T.pawn >= pawnMax(S)) throw Err(segen(S, 'O') ? 'Mehr nimmt der Pfandautomat in diesem Zug nicht.' : 'Der Pfandautomat ist außer Betrieb.');
    var h = hero(S), i = h.hand.findIndex(function (c) { return c.u === u && cd(c).junk; }); if (i < 0) throw Err('Das ist kein Gerümpel.');
    var c = h.hand.splice(i, 1)[0]; S.junk.push(c.k); S.T.kk++; S.T.pawn++; S.T.junkGone++;
  }

  /* --- Basteln: Feierabend-Werkstatt ---
     Am Ende des Zugs verschrottet ein Held 2 Karten mit verschiedenen Bauteilen (gespielt, auf der Hand oder auf Miras
     Werkbank) und zahlt 1 Klebeband. Beide verlassen das Deck, Gerümpel geht zurück auf seinen Stapel. Zur Wahl stehen
     alle Gadgets der Paarung, die noch im Vorrat sind (je 2 Exemplare, Ask 'gadget'); höchstens 1 Gadget pro Zug. */
  var RECIPES = ['ZK', 'ZR', 'KR'];
  function craftCost(S) { var h = hero(S); return h.id === 'mira' && S.bal.miraFree !== false ? 0 : 1; }
  function craftMax() { return 1; }
  function craftsLeft(S) { var h = hero(S); return S.T ? Math.max(0, craftMax(h) - S.T.crafts) : 0; }
  function fits(r, pa, pb) {
    function ok(x, y) { return (x === r[0] || x === 'W') && (y === r[1] || y === 'W'); }
    return ok(pa, pb) || ok(pb, pa);
  }
  /* Zutaten: gespielte Karten, Hand oder Miras Werkbank (für Mira und Helden an ihrem Gebäude) */
  function benchFor(S, h) { var m = tabHero(S, 'mira'); return m && m === h ? m : null; }
  function findCraftCard(S, h, u) {
    var c = h.hand.find(function (x) { return x.u === u; }); if (c) return { c: c, from: 'hand' };
    if (S.T) { c = S.T.play.find(function (x) { return x.u === u; }); if (c) return { c: c, from: 'play' }; }
    var m = benchFor(S, h); if (m) { c = m.bank.find(function (x) { return x.u === u; }); if (c) return { c: c, from: 'bank', m: m }; }
    return null;
  }
  function craftable(c) { var d = cd(c); return d && !d.besch && d.t !== 'gadget'; }
  function craftPool(S, h) {
    var out = h.hand.concat(S.T ? S.T.play : []), m = benchFor(S, h); if (m) out = out.concat(m.bank);
    return out.filter(craftable);
  }
  /* Welche Rezepte ergeben diese beiden Karten? Mira darf beim ersten Basteln ein Bauteil als beliebiges zählen. */
  function recipesFor(S, h, ca, cb, noparts) {
    if (noparts) return RECIPES.slice();
    var pa = cd(ca).p, pb = cd(cb).p;
    var out = RECIPES.filter(function (r) { return pa && pb && pa !== pb && fits(r, pa, pb); });
    if (!out.length && h.id === 'mira' && S.T && !S.T.genie && S.bal.miraWild !== false) out = RECIPES.filter(function (r) { return (pa && fits(r, pa, 'W')) || (pb && fits(r, 'W', pb)); });
    return out;
  }
  function gadgetPool(S, recs) { return D.GADGETS.filter(function (k) { return recs.indexOf(C[k].r) >= 0 && S.gdeck.some(function (g) { return g.k === k; }); }); }
  function gadgetLeft(S, k) { return S.gdeck.filter(function (g) { return g.k === k; }).length; }
  /* Gibt die passenden Rezepte zurück oder null */
  function canCraft(S, ua, ub, noparts) {
    var h = hero(S); if (!S.T || h.id !== 'mira' || ua === ub || linger(S, 'nummer') || craftsLeft(S) < 1) return null;
    var a = findCraftCard(S, h, ua), b = findCraftCard(S, h, ub);
    if (!a || !b || !craftable(a.c) || !craftable(b.c)) return null;
    if (S.T.kb < craftCost(S)) return null;
    if (noparts && !(h.id === 'mira' && lv(h, 'a', 3) && !h.once.np)) return null;
    var recs = recipesFor(S, h, a.c, b.c, noparts);
    if (!recs.length || !gadgetPool(S, recs).length) return null;
    return recs;
  }
  /* Gibt es überhaupt ein mögliches Basteln? (für die Werkstatt beim Zugende) */
  function canCraftAny(S) {
    var h = hero(S); if (!S.T || h.id !== 'mira' || linger(S, 'nummer') || craftsLeft(S) < 1 || S.T.kb < craftCost(S)) return false;
    var pool = craftPool(S, h);
    for (var i = 0; i < pool.length; i++) for (var j = i + 1; j < pool.length; j++) if (canCraft(S, pool[i].u, pool[j].u)) return true;
    return !!(h.id === 'mira' && lv(h, 'a', 3) && !h.once.np && pool.length >= 2);
  }
  function craft(S, ua, ub, noparts) {
    if (hero(S).id !== 'mira') throw Err('Am Zugende bastelt nur Mira. Alle anderen bauen am Aktende aus ihrer Bastelkiste.');
    if (linger(S, 'nummer')) throw Err('Bitte ziehen Sie eine Nummer: Gerade kann niemand basteln.');
    if (craftsLeft(S) < 1) throw Err('In diesem Zug hast du schon gebastelt.');
    var recs = canCraft(S, ua, ub, noparts);
    if (!recs) throw Err(S.T && S.T.kb < craftCost(S) ? 'Basteln kostet ' + craftCost(S) + ' Klebeband.' : 'Diese beiden Karten ergeben kein Rezept.');
    var opts = gadgetPool(S, recs);
    S.asks.push({ t: 'gadget', hid: S.ti, ua: ua, ub: ub, np: !!noparts, opts: opts });
  }
  function finishCraft(S, a, key) {
    var h = hero(S);
    if (a.opts.indexOf(key) < 0) throw Err('Dieses Gadget steht nicht zur Wahl.');
    var A = findCraftCard(S, h, a.ua), B = findCraftCard(S, h, a.ub); if (!A || !B) throw Err('Die Zutaten sind nicht mehr da.');
    var cost = craftCost(S), plain = recipesFor(S, h, A.c, B.c, false).length && cd(A.c).p && cd(B.c).p && cd(A.c).p !== cd(B.c).p;
    if (S.T.kb < cost) throw Err('Basteln kostet ' + cost + ' Klebeband.');
    if (a.np) h.once.np = true;
    if (h.id === 'mira' && !S.T.genie) S.T.genie = true;
    S.T.kb -= cost;
    [A, B].forEach(function (x) {
      var pile = x.from === 'hand' ? h.hand : x.from === 'play' ? S.T.play : x.m.bank, i = pile.indexOf(x.c); pile.splice(i, 1);
      if (cd(x.c).junk) { S.junk.push(x.c.k); S.T.junkGone++; }
      S.stats.scrap = (S.stats.scrap || 0) + 1;
    });
    var gi = S.gdeck.findIndex(function (g) { return g.k === key; }), g = S.gdeck.splice(gi, 1)[0];
    var top = h.id === 'mira' && lv(h, 'a', 2);
    if (S.tut) { h.hand.push(g); S.T.keep = (S.T.keep || []).concat([g.u]); } else (top ? h.deck : h.disc).push(g);
    S.T.crafts++; S.stats.crafts = (S.stats.crafts || 0) + 1;
    sl(S, h.n + ' verschrottet ' + cd(A.c).n + ' und ' + cd(B.c).n + ' und bastelt ' + cd(g).n + (S.tut ? ' (für die Einweisung gleich auf die Hand).' : top ? ' (oben auf den Nachziehstapel).' : '.'));
    S.fx.push({ t: 'craft', u: g.u });
    if (!plain && !a.np) say(S, 'Geniestreich: Ein Bauteil zählt als beliebiges.');
    if (h.id === 'mira' && tabOn(S, h)) roll(S, h, { t: 'murks', u: g.u });
  }
  /* --- Bastelkiste: Teile sammeln, am Aktende Gadgets bauen ---
     Jede gespielte Karte mit Bauteil legt ein Teil in die Bastelkiste ihres Helden (Klemmbretts Fluch: nur die erste pro Zug,
     „Bitte ziehen Sie eine Nummer“: keine). Am Ende eines Akts, im freien Spiel und im letzten Akt nach jedem besiegten
     Bösewicht baut jeder Held aus Paaren verschiedener Teile bis zu BAL.werkMax Gadgets (Ask 'werkA'). Gerümpel aus Hand und
     Ablage lässt sich als Teil einwerfen und verlässt dann das Deck. Danach ist die Kiste leer. */
  var PARTS = ['Z', 'K', 'R'];
  function partsOf(h) { if (!h.parts) h.parts = { Z: 0, K: 0, R: 0 }; return h.parts; }
  function addPart(S, h, d) {
    if (!d.p || !S.T) return;
    if (linger(S, 'nummer')) return;
    if (curse(S, 'klemmbrett') && S.T.partsAdded > 0) return;
    partsOf(h)[d.p]++; S.T.partsAdded = (S.T.partsAdded || 0) + 1; S.fx.push({ t: 'part', hid: idxOf(S, h), p: d.p });
  }
  function junkOf(h) { return h.hand.concat(h.disc).filter(function (c) { return cd(c).junk; }); }
  function werkQ(h, js) {
    var p = partsOf(h), q = { Z: p.Z, K: p.K, R: p.R };
    (js || []).forEach(function (u) { var c = junkOf(h).filter(function (x) { return x.u === u; })[0]; if (c) q[cd(c).p]++; });
    return q;
  }
  function werkFits(q, r) { return q[r[0]] > 0 && q[r[1]] > 0; }
  function werkPossible(S, h) {
    var q = werkQ(h, junkOf(h).map(function (c) { return c.u; }));
    return RECIPES.some(function (r) { return werkFits(q, r) && gadgetPool(S, [r]).length; });
  }
  function werkMax(S, h) { return S.bal.werkMax || 2; }
  function werkMoment(S, why) {
    if (S.over || S.setup) return;
    S.heroes.forEach(function (h, i) {
      if (werkPossible(S, h)) S.asks.push({ t: 'werkA', hid: i, why: why });
      else { var p = partsOf(h); if (p.Z + p.K + p.R) log(S, h.n + ' hat keine passenden Teile, die Bastelkiste wird geleert.'); h.parts = { Z: 0, K: 0, R: 0 }; }
    });
  }
  function finishWerkA(S, a, val) {
    var h = S.heroes[a.hid];
    if (val == null) { h.parts = { Z: 0, K: 0, R: 0 }; var l0 = h.n + ' baut diesmal nichts, die Bastelkiste wird geleert.'; sl(S, l0); if (S.phase && S.phase.zw && S.phase.lines) S.phase.lines.push(l0); return; }
    var gs = (val.g || []).slice(), js = (val.j || []).slice();
    if (gs.length > werkMax(S, h)) throw Err('Höchstens ' + werkMax(S, h) + ' Gadgets.');
    var q = werkQ(h, js), pool = S.gdeck.slice();
    gs.forEach(function (k) {
      var d = C[k]; if (!d || d.t !== 'gadget') throw Err('Das ist kein Gadget.');
      if (!werkFits(q, d.r)) throw Err('Für ' + d.n + ' fehlen Teile.');
      q[d.r[0]]--; q[d.r[1]]--;
      var gi = pool.findIndex(function (g) { return g.k === k; }); if (gi < 0) throw Err(d.n + ' ist nicht mehr im Vorrat.'); pool.splice(gi, 1);
    });
    var thrown = [];
    js.forEach(function (u) { ['hand', 'disc'].forEach(function (pile) { var i = h[pile].findIndex(function (c) { return c.u === u && cd(c).junk; }); if (i >= 0) { var c = h[pile].splice(i, 1)[0]; S.junk.push(c.k); thrown.push(cd(c).n); } }); });
    var top = h.id === 'mira' && lv(h, 'a', 2), names = [];
    gs.forEach(function (k) {
      var gi = S.gdeck.findIndex(function (g) { return g.k === k; }), g = S.gdeck.splice(gi, 1)[0];
      if (S.tut) h.hand.push(g); else (top ? h.deck : h.disc).push(g);
      names.push(cd(g).n); S.fx.push({ t: 'craft', u: g.u, hid: a.hid });
      S.stats.crafts = (S.stats.crafts || 0) + 1;
    });
    h.parts = { Z: 0, K: 0, R: 0 };
    var line = h.n + (names.length ? ' baut ' + names.join(' und ') + (S.tut ? ' (für die Einweisung gleich auf die Hand)' : top ? ' (oben auf den Nachziehstapel)' : '') : ' baut nichts') + (thrown.length ? ' und wirft ' + (thrown.length === 1 ? thrown[0] : thrown.length + ' Gerümpel') + ' ein' : '') + '.';
    sl(S, line); if (S.phase && S.phase.zw && S.phase.lines) S.phase.lines.push(line);
  }
  function bench(S, u) {
    var h = hero(S);
    if (h.id !== 'mira' || !tabOn(S, h)) throw Err('Die Werkbank gehört Mira.');
    if (S.T.benched) throw Err('Einmal pro Zug legt Mira eine Karte auf die Werkbank.');
    if (h.bank.length >= S.bal.bank) throw Err('Die Werkbank ist voll.');
    var i = h.hand.findIndex(function (c) { return c.u === u; }); if (i < 0) throw Err('Diese Karte ist nicht auf deiner Hand.');
    if (!cd(h.hand[i]).p) throw Err('Nur Karten mit Bauteil kommen auf die Werkbank.');
    h.bank.push(h.hand.splice(i, 1)[0]); S.T.benched = true;
    log(S, 'Mira legt ' + cd(h.bank[h.bank.length - 1]).n + ' auf die Werkbank.');
  }

  /* --- Tableaus: Knorz, Fiete, Frieda --- */
  function dig(S, f) {
    var h = hero(S);
    if (h.id !== 'knorz' || !tabOn(S, h)) throw Err('Schlaglöcher gräbt nur Knorz.');
    if (S.T.dug) throw Err('Einmal pro Zug gräbt Knorz ein Schlagloch.');
    f = Math.floor(f);
    if (!(f >= 1 && f <= 4)) throw Err('Nur auf Feld 1 bis 4.');
    if (S.loecher.length >= S.bal.loecher) throw Err('Es liegen schon ' + S.bal.loecher + ' Schlaglöcher.');
    if (loch(S, h.pos, f) >= 0) throw Err('Dort ist schon ein Loch.');
    if (S.vil.some(function (v) { return onBoard(v) && v.lane === h.pos && v.f === f; }) || S.hk.some(function (m) { return m.lane === h.pos && m.f === f; })) throw Err('Dort steht gerade jemand.');
    if (S.T.kr < S.bal.lochKosten) throw Err('Ein Schlagloch kostet ' + S.bal.lochKosten + ' Krawall.');
    S.T.kr -= S.bal.lochKosten; S.T.dug = true;
    S.loecher.push({ l: h.pos, f: f });
    log(S, 'Knorz gräbt ein Schlagloch ' + D.LANE[h.pos].auf + ', Feld ' + f + '.');
  }
  function tune(S, l) {
    var h = hero(S);
    if (h.id !== 'frieda' || !tabOn(S, h)) throw Err('Den Regler bedient nur Frieda.');
    if (S.T.tuned) throw Err('Einmal pro Zug stellt Frieda den Regler um.');
    if (D.LANES.indexOf(l) < 0) throw Err('Unbekannte Zufahrt.');
    S.freq = l; S.T.tuned = true; log(S, 'Frieda funkt jetzt ' + D.LANE[l].auf + '.');
  }
  function kiste(S, n) {
    var h = hero(S), f = tabHero(S, 'fiete');
    if (!f) throw Err('Keine Pfandkiste im Spiel.');
    n = Math.floor(n);
    var max = h === f ? f.kiste : Math.min(f.kiste, S.bal.kisteNehmen - S.T.kisteTaken);
    if (!(n >= 1) || n > max) throw Err('So viele Kronkorken kannst du nicht nehmen.');
    f.kiste -= n; S.T.kk += n; if (h !== f) S.T.kisteTaken += n;
    log(S, h.n + ' nimmt ' + n + ' Kronkorken aus Fietes Pfandkiste.');
  }

  /* --- Fähigkeiten --- */
  function abilities(S) {
    var h = hero(S), T = S.T, out = [];
    if (!T) return out;
    S.heroes.forEach(function (f, i) {
      if (f.id !== 'frieda') return;
      if ((i === S.ti || lv(f, 'a', 2)) && !T.funk[i]) out.push({ k: 'funk', hid: i, n: 'Störfunk' + (i !== S.ti ? ' (Frieda)' : ''), tx: D.HEROES.frieda.abt });
    });
    if (hasArt(h, 'antennenhut') && !h.sh.hut) out.push({ k: 'hut', n: 'Antennenhut', tx: C.antennenhut.tx });
    if (hasArt(h, 'trillerpfeife') && !T.pfeife) out.push({ k: 'pfeife', n: 'Trillerpfeife', tx: C.trillerpfeife.tx });
    if (h.id === 'fiete' && lv(h, 'a', 3) && !h.once.six) out.push({ k: 'six', n: '+6 Kronkorken', tx: 'Einmal pro Partie +6 Kronkorken.' });
    if (h.id === 'frieda' && lv(h, 'b', 3) && !T.frl && alive(S).length) out.push({ k: 'ignore', n: 'Fluch ignorieren', tx: 'Einmal pro Zug ignorierst du einen Fluch.' });
    return out;
  }
  function useAbility(S, k, hid) {
    var h = hero(S), T = S.T, ok = abilities(S).some(function (a) { return a.k === k && (a.hid == null || a.hid === hid); });
    if (!ok) throw Err('Diese Fähigkeit geht gerade nicht.');
    if (k === 'funk') { T.funk[hid] = true; S.asks.push({ t: 'peek', hid: S.ti, max: 1, cards: peekTop(S, 1), src: 'Störfunk' }); }
    if (k === 'hut') { h.sh.hut = true; S.asks.push({ t: 'peek', hid: S.ti, max: 1, cards: peekTop(S, 1), src: 'Antennenhut' }); }
    if (k === 'pfeife') { T.pfeife = true; S.asks.push({ t: 'peek', hid: S.ti, max: 1, cards: peekTop(S, 1), src: 'Trillerpfeife' }); }
    if (k === 'six') { h.once.six = true; T.kk += 6; }
    if (k === 'ignore') { T.frl = true; S.asks.push({ t: 'curse', hid: S.ti }); }
  }

  /* --- Rückfragen beantworten --- */
  function answer(S, val) {
    var a = S.asks[0]; if (!a) throw Err('Gerade gibt es nichts zu wählen.');
    var h = hero(S);
    if (a.t === 'roll') {
      var rh = S.heroes[a.hid];
      if (val === 'again') {
        if (rh.id === 'mira' && tabOn(S, rh) && !S.T.mre) S.T.mre = true; else if (hasArt(rh, 'plueschwuerfel') && !S.T.pre) S.T.pre = true; else throw Err('Kein Neuwurf mehr frei.');
        var w = 1 + Math.floor(rnd(S) * 6); S.rv = true; a.v = w; S.lastRoll = { v: w, seq: ++S.rollSeq, who: a.hid, ctx: a.ctx, re: true };
        say(S, 'Neuer Wurf: ' + w + '.');
        if (canReroll(S, rh)) return;
      }
      S.asks.shift(); applyRoll(S, rh, a.v, a.ctx); checkWishes(S); return;
    }
    if (a.t === 'gadget') {
      if (val == null) { S.asks.shift(); log(S, h.n + ' lässt das Basteln sein.'); return; }
      if (a.opts.indexOf(val) < 0) throw Err('Dieses Gadget steht nicht zur Wahl.');
      S.asks.shift(); finishCraft(S, a, val); if (!S.asks.length) checkWishes(S); return;
    }
    if (a.t === 'werkA') { finishWerkA(S, a, val); S.asks.shift(); return; }
    if (a.t === 'heal') { var t = S.heroes[val]; if (!t) throw Err('Wen heilst du?'); heal(S, t, a.n); }
    if (a.t === 'kumpel') { if (val == null || !S.heroes[val] || val === S.ti) throw Err('Wähle einen anderen Helden.'); draw(S, S.heroes[val], lv(h, 'a', 1) && h.id === 'fiete' ? 2 : 1, true); }
    if (a.t === 'remove' || a.t === 'sperr') {
      if (val != null) {
        var o = S.heroes[a.hid], z = null;
        ['hand', 'disc'].concat(a.from === 'hd' ? [] : ['deck']).forEach(function (pile) { if (z) return; var i = o[pile].findIndex(function (c) { return c.u === val; }); if (i >= 0) z = o[pile].splice(i, 1)[0]; });
        if (!z) throw Err('Diese Karte gibt es dort nicht.');
        if (cd(z).junk) S.junk.push(z.k);
        if ((cd(z).junk || cd(z).besch) && S.T && !S.phase) S.T.junkGone++;
        log(S, o.n + ' entfernt ' + cd(z).n + ' dauerhaft.');
      }
    }
    if ((a.t === 'peek' || a.t === 'order') && val && val.length) {
      var n = a.cards.length, top = S.ab.deck.splice(S.ab.deck.length - n, n).reverse();
      if (a.t === 'peek') {
        var sel = val.slice(0, a.max), down = sel.map(function (ix) { return top[ix]; }).filter(Boolean);
        var rest = top.filter(function (c, ix) { return sel.indexOf(ix) < 0; });
        S.ab.deck = down.concat(S.ab.deck);
        for (var r = rest.length - 1; r >= 0; r--) S.ab.deck.push(rest[r]);
        if (down.length) log(S, (down.length === 1 ? 'Eine Abwurfkarte wandert' : down.length + ' Abwurfkarten wandern') + ' unter den Stapel.');
      } else {
        var ord = val.map(function (ix) { return top[ix]; }).filter(Boolean);
        top.forEach(function (c) { if (ord.indexOf(c) < 0) ord.push(c); });
        for (var q = ord.length - 1; q >= 0; q--) S.ab.deck.push(ord[q]);
        log(S, 'Die obersten Abwurfkarten sind neu sortiert.');
      }
    }
    if (a.t === 'push' && val) pushV(S, val, true);
    if (a.t === 'pushlane' && val) {
      var any = false;
      S.vil.forEach(function (v) { if (onBoard(v) && v.lane === val && v.f < 4) { v.f++; any = true; S.stats.push++; S.T.pushes++; S.fx.push({ t: 'push', id: v.id }); } });
      S.hk.forEach(function (m) { if (m.lane === val && m.f < 4) { m.f++; any = true; } });
      if (any) { log(S, 'Wasser marsch ' + D.LANE[val].auf + '!'); jobTick(S, 'push'); }
    }
    if (a.t === 'curse' && val) { S.T.off[val] = true; log(S, 'Der Fluch von ' + vName(val) + ' ruht in diesem Zug.'); }
    if (a.t === 'barr' && val) barricade(S, val, true);
    if (a.t === 'recycle' && val) val.slice(0, 2).forEach(function (u) { ['hand', 'disc'].forEach(function (pile) { var i = h[pile].findIndex(function (c) { return c.u === u && (cd(c).junk || cd(c).besch); }); if (i >= 0) { var z2 = h[pile].splice(i, 1)[0]; if (cd(z2).junk) S.junk.push(z2.k); S.T.kb++; S.T.junkGone++; } }); });
    if (a.t === 'hai' && val && val !== 'disc') {
      var parts = String(val).split(':'), to = S.heroes[+parts[1]], i2 = h.disc.findIndex(function (c) { return c.u === a.u; });
      if (to && i2 >= 0) { var cc = h.disc.splice(i2, 1)[0]; if (parts[0] === 'top') { to.deck.push(cc); S.T.hai = true; } else to.disc.push(cc); log(S, cd(cc).n + ' geht an ' + to.n + (parts[0] === 'top' ? ' (oben auf den Stapel).' : ' (auf die Ablage).')); }
    }
    if (a.t === 'gross1') { if (val) { var fr = inParty(S, 'frieda'); fr.once.g1 = true; say(S, 'Frieda funkt dazwischen: Nur die Abwurfstufe steigt.'); } else grossRest(S); }
    S.asks.shift();
    if (!S.phase) checkWishes(S);
  }

  /* --- Zugende, Förderband, Abwurfphase --- */
  function endTurn(S) {
    var h = hero(S), T = S.T;
    var keep = h.hand.filter(function (c) { return T.keep && T.keep.indexOf(c.u) >= 0; });
    h.disc = h.disc.concat(T.play, h.hand.filter(function (c) { return keep.indexOf(c) < 0; })); h.hand = []; T.play = [];
    jobTick(S, 'zug');
    draw(S, h, (curse(S, 'paragraf') ? 4 : 5) + (T.extraDraw || 0), true);
    h.hand = h.hand.concat(keep);
    if (segen(S, 'H')) heal(S, h, h.pos === 'H' ? 2 : 1);
    if (hasArt(h, 'handschuh')) heal(S, h, 2);
    var mi = inParty(S, 'mira'); if (mi && lv(mi, 'b', 3)) S.heroes.forEach(function (o) { if (o.lp < o.max / 2) heal(S, o, 1); });
    if (h.id === 'fiete' && tabOn(S, h)) { var put = Math.min(T.kk + S.bal.kisteBon, S.bal.kiste - h.kiste); if (put > 0) { h.kiste += put; log(S, 'Fiete legt ' + put + ' Kronkorken in die Pfandkiste.'); } }
    S.lastTi = S.ti; S.T = null;
    if (S.aktEnde && !lastAct(S)) { zwischenspiel(S); return; }
    S.phase = { left: stufe(S) + S.extraAb, queue: S.pendQ.splice(0), shown: [], prell: false, n: 0, freqUsed: false, endDone: false };
    S.extraAb = 0;
    S._lines = [];
    bandMove(S);
    S.phase.bandLines = S._lines; S._lines = null;
  }
  function grossRest(S) { var b = abDraw(S, true); if (b) S.phase.queue.unshift({ t: 'bottom', c: b }); }
  function uhrTakt(S) { return S.akte ? S.bal.uhrAkt : S.bal.uhr; }
  function uhrFaellig(S) { var u = uhrTakt(S), r = S.round - S.uhrStart; return !!u && r > 0 && r % u === 0; }
  function roundEnd(S) { return S.lastTi === S.heroes.length - 1; }
  /* Wie viele Runden noch (diese mitgezählt), bis die Stechuhr am Rundenende klingelt? */
  function uhrLeft(S) { var u = uhrTakt(S); if (!u) return null; var r = S.round - S.uhrStart, nx = r <= 0 ? u : (r % u === 0 ? r : r + (u - r % u)); return nx - r + 1; }
  /* Vormarsch: Das Räumkommando rückt am Ende jeder Runde (oder jeder Phase) von selbst vor */
  function vormarschWer(S) { var b = null; alive(S).forEach(function (v) { if (!b || v.f > b.f || (v.f === b.f && v.lp > b.lp)) b = v; }); return b; }
  function vormarschFaellig(S) { var vm = S.bal.vormarsch; if (!vm || !alive(S).length) return false; return vm === 'phase' || (vm === 'runde' && roundEnd(S)); }
  function reveal(S) {
    if (!S.phase || S.phase.zw) throw Err('Es läuft keine Abwurfphase.');
    if (S.asks.length) throw Err('Triff zuerst die offene Auswahl.');
    var P = S.phase, ev = null; S._lines = [];
    if (!P.queue.length && P.left <= 0 && !P.endDone) {
      P.endDone = true;
      if (S.hk.length) P.queue.push({ t: 'hkzug' });
      if (vormarschFaellig(S)) P.queue.push({ t: 'vormarsch' });
      if (roundEnd(S) && uhrFaellig(S)) P.queue.push({ t: 'uhr' });
    }
    if (P.queue.length) {
      var q = P.queue.shift();
      if (q.t === 'gross') {
        ev = { name: D.GROSS.n, kind: 'Eskalation · Großabwurf ' + S.grossSeen + ' von ' + S.grossTotal, text: D.GROSS.tx, fl: D.GROSS.fl, gross: true, art: { t: 'gross' } };
        say(S, 'Die Abwurfstufe steigt auf ' + stufe(S) + '.');
        var fr = inParty(S, 'frieda');
        if (fr && lv(fr, 'a', 3) && !fr.once.g1) S.asks.push({ t: 'gross1', hid: idxOf(S, fr) }); else grossRest(S);
      } else if (q.t === 'bottom') {
        var c = q.c, inf = evInfo(c, S);
        ev = { name: inf.name, kind: inf.kind + ' · von unten, doppelt', text: c.t === 'lane' ? 'Großabwurf: Alle Bösewichte ' + D.LANE[c.lane].auf + ' rücken 2 Felder vor, jeder Held ' + D.LANE[c.lane].an + ' bekommt 2 Gerümpel.' : inf.text, fl: inf.fl, gross: true, art: inf.art, card: c };
        resolve(S, c, true);
        S.ab.disc.push(c); S.ab.deck = S.ab.deck.concat(shuffle(S, S.ab.disc)); S.ab.disc = [];
        say(S, 'Alle bisherigen Abwürfe liegen wieder oben auf dem Stapel.');
      } else if (q.t === 'mahn') {
        ev = { name: D.MAHN.n, kind: 'Mahnbescheid ' + S.mahnSeen + ' von ' + S.mahnTotal, text: D.MAHN.tx, fl: D.MAHN.fl, art: { t: 'mahn' } };
        say(S, 'Frust steigt auf ' + q.frust + '.');
      } else if (q.t === 'hkzug') {
        ev = { name: D.HKZUG.n, kind: 'Phasenende · Hilfskräfte', text: D.HKZUG.tx, fl: D.HKZUG.fl, art: { t: 'hk', v: S.hk.length ? S.hk[0].v : 'klemmbrett' } };
        S.hk.slice().sort(function (a, b) { return a.f - b.f; }).forEach(function (m) { if (!S.over && S.hk.indexOf(m) >= 0) hkStep(S, m); });
        if (!S._lines.length) say(S, 'Keine Hilfskraft mehr unterwegs.');
      } else if (q.t === 'vormarsch') {
        ev = { name: D.VORMARSCH.n, kind: 'Phasenende · Räumkommando', text: D.VORMARSCH.tx, fl: D.VORMARSCH.fl, art: { t: 'vormarsch' } };
        if (S.bal.vormarschAlle) D.LANES.forEach(function (l) { if (!S.over && S.vil.some(function (v) { return onBoard(v) && v.lane === l; })) advanceLane(S, l, 1); });
        else { var vm = vormarschWer(S); if (vm) { say(S, vKurz(vm.id) + ' ist am weitesten weg und rückt nach.'); advanceLane(S, vm.lane, 1, vm.id); } }
        if (!S._lines.length) say(S, 'Niemand mehr da, der vorrücken könnte.');
      } else if (q.t === 'uhr') {
        var u = uhrTakt(S);
        if (S.grossSeitUhr) { S.grossSeitUhr = false; ev = { name: D.STECHUHR.n, kind: 'Rundenende · Stechuhr', text: 'Seit dem letzten Klingeln kam ein Großabwurf. Die Abwurfstufe bleibt diesmal, wo sie ist.', fl: 'Die neue Schicht hat verschlafen.', art: { t: 'uhr' } }; say(S, 'Die Stufe bleibt bei ' + stufe(S) + '.'); }
        else { var vor = stufe(S); S.st = Math.min(S.st + 1, S.bal.stufen.length - 1); ev = { name: D.STECHUHR.n, kind: 'Rundenende · Stechuhr', text: 'Alle ' + u + ' Runden ist Schichtwechsel im Ordnungsamt: Die Abwurfstufe rückt einen Schritt vor, auch ohne Großabwurf.', fl: D.STECHUHR.fl, art: { t: 'uhr' } }; say(S, stufe(S) > vor ? 'Die Abwurfstufe steigt auf ' + stufe(S) + '.' : 'Die Abwurfstufe rückt vor, bleibt aber bei ' + stufe(S) + '.'); }
        log(S, 'Die Stechuhr klingelt.');
      }
    } else if (P.left > 0) {
      P.left--;
      var d = abDraw(S), inf2 = evInfo(d, S);
      ev = { name: inf2.name, kind: inf2.kind, text: inf2.text, fl: inf2.fl, art: inf2.art, card: d };
      resolve(S, d, false); S.ab.disc.push(d);
    }
    if (!ev) { S._lines = null; return null; }
    ev.lines = S._lines; S._lines = null; P.n++;
    ev.i = P.n; P.shown.push(ev);
    if (S.lastRoll && S.lastRoll.who === 'ab' && !S.lastRoll.shown) { ev.roll = S.lastRoll.v; S.lastRoll.shown = true; }
    log(S, ev.name + (ev.lines.length ? ': ' + ev.lines.join(' ') : ''));
    checkOver(S);
    return ev;
  }
  function phaseLeft(S) {
    if (!S.phase || S.phase.zw) return 0;
    var P = S.phase, n = P.left + P.queue.length;
    if (!P.endDone) n += (S.hk.length ? 1 : 0) + (vormarschFaellig(S) ? 1 : 0) + (roundEnd(S) && uhrFaellig(S) ? 1 : 0);
    return n;
  }
  function finishPhase(S) {
    if (!S.phase) throw Err('Es läuft keine Abwurfphase.');
    if (phaseLeft(S) > 0) throw Err('Deckt zuerst alle Abwurfkarten auf.');
    if (S.asks.length) throw Err('Triff zuerst die offene Auswahl.');
    var wasZw = !!S.phase.zw;
    S.phase = null;
    S.heroes.forEach(function (h) { h.sh.deckel = 0; h.sh.dusche = false; });
    checkOver(S);
    if (S.over) return;
    if (!wasZw && roundEnd(S)) jobTick(S, 'runde');
    if (!wasZw && S.aktEnde && !lastAct(S)) { zwischenspiel(S); return; }
    S.ti++;
    if (S.ti >= S.heroes.length) { S.ti = 0; S.round++; S.falsch = 0; S.heroes.forEach(function (h) { h.sh.panzer = false; h.sh.hut = false; }); }
    S.zug++;
    startTurn(S);
  }
  /* Feierabend zwischen zwei Akten: Die Helden rasten in der Kneipe, das Förderband bekommt Nachschub, dann rücken die nächsten an */
  function zwischenspiel(S) {
    S.aktEnde = false; S.akt++;
    var A = S.akte[S.akt], Kp = K(S);
    S._lines = [];
    S.heroes.forEach(function (h) { var x = Math.min(h.max, Math.max(1, h.lp) + S.bal.aktHeal) - h.lp; if (x > 0) { h.lp += x; } });
    say(S, 'Feierabend in der Kneipe: Jeder Held heilt ' + S.bal.aktHeal + ' LP.');
    if (S.frust > 0) { S.frust = Math.max(0, S.frust - S.bal.aktFrust); say(S, 'Ein Bier auf Rostbeule: Der Frust sinkt auf ' + S.frust + '.'); }
    var fl = 0; D.LANES.forEach(function (l) { var r = Math.min(S.bld[l].m, S.bal.aktRepair); S.bld[l].m -= r; fl += r; });
    if (fl) say(S, 'Nach Feierabend wird geflickt: ' + (fl === 1 ? '1 Abrissmarke verschwindet.' : fl + ' Abrissmarken verschwinden.'));
    var basis = ((Kp && Kp.startStufe) || 0) + ((Kp && Kp.aktStufe) || 0) * S.akt;
    if (S.st !== basis) { var vor = stufe(S); S.st = Math.min(basis, S.bal.stufen.length - 1); if (stufe(S) !== vor) say(S, 'Neue Schicht im Ordnungsamt: Abwurfstufe ' + vor + ' → ' + stufe(S) + '.'); }
    S.grossSeitUhr = false; S.uhrStart = S.round;
    S.linger = {}; S.extraAb = 0; S.falsch = 0; S.hk = [];
    S.ab.deck = S.ab.deck.concat(S.ab.disc).filter(function (c) { return c.t !== 'mittag'; }); S.ab.disc = [];
    var neu = [];
    A.v.forEach(function (id) {
      var v = vil(S, id);
      if (v) { var lp = S.tut && D.TUT.lp2 ? D.TUT.lp2 : rueckLp(S, id); v.alive = true; v.fled = false; v.lp = lp; v.max = lp; v.f = 4; say(S, vName(id) + ' kehrt zurück (' + lp + ' LP).'); }
      else { var lp2 = vlp(S, id); addVil(S, id, lp2); say(S, vName(id) + ' rückt an (' + lp2 + ' LP).'); }
      neu = neu.concat(amtCards(id), hkCards(S, id));
    });
    if (A.boss && S.archId && !vil(S, S.archId)) { addVil(S, S.archId, vlp(S, S.archId)); neu = neu.concat(amtCards(S.archId)); say(S, vName(S.archId) + ' wartet in Hochglanz, bis die anderen fallen.'); }
    S.ab.deck = shuffle(S, S.ab.deck.concat(neu));
    /* Nachschub fürs Förderband: frische Karten mit eigenem Großabwurf unter den Schrottberg */
    var nb = ((Kp && Kp.nachschub != null) ? Kp.nachschub : S.bal.nachschub) + Math.max(0, S.heroes.length - 2) * Math.ceil(S.bal.marktPlus / 2), P = marketPool(S), all = P.base.concat(P.neu);
    var m = shuffle(S, all.slice()).slice(0, nb), B = pilesWith(S, m, S.bal.nachschubGross, 0);
    S.berg = B.cards.concat(S.berg); S.grossTotal += B.gross;
    say(S, 'Nachschub: ' + m.length + ' Karten und ' + (B.gross === 1 ? 'ein Großabwurf kommen' : B.gross + ' Großabwürfe kommen') + ' unter den Schrottberg.');
    S.phase = { zw: true, left: 0, queue: [], shown: [], n: 0, endDone: true, akt: S.akt, lines: S._lines };
    S._lines = null;
    log(S, 'Feierabend. Akt ' + ['I', 'II', 'III'][S.akt] + ': ' + A.t + '.');
    werkMoment(S, 'akt');
    S.heroes.forEach(function (h, i) { S.asks.push({ t: 'sperr', hid: i, opt: true, why: 'Sperrmüll nach Feierabend' }); });
    jobTick(S, 'akt');
  }

  /* --- Einstieg --- */
  function act(S0, a) {
    if (S0.over) return { ok: false, msg: 'Die Partie ist vorbei.' };
    var S = clone(S0); S.rv = false; S.fx = []; S._lines = [];
    try {
      if (S.asks.length && a.t !== 'answer') throw Err('Triff zuerst die offene Auswahl.');
      if (S.phase && ['reveal', 'next', 'answer'].indexOf(a.t) < 0) throw Err('Erst die Abwurfphase zu Ende spielen.');
      if (!S.phase && ['reveal', 'next'].indexOf(a.t) >= 0) throw Err('Es läuft keine Abwurfphase.');
      var ev = null;
      switch (a.t) {
        case 'play': playCard(S, a.u); break;
        case 'treasures': playTreasures(S); break;
        case 'buy': buy(S, a.src, a.i); break;
        case 'attack': attack(S, a.v, a.n); break;
        case 'hk': attackHk(S, a.id); break;
        case 'push': pushV(S, a.v); break;
        case 'barr': barricade(S, a.l); break;
        case 'heal': healAt(S, a.i); break;
        case 'repair': repair(S, a.l); break;
        case 'rebuild': rebuild(S, a.l); break;
        case 'tilgen': tilgen(S, a.u); break;
        case 'move': move(S, a.l, a.u); break;
        case 'pawn': pawn(S, a.u); break;
        case 'pawnall': (function () { var h = hero(S), js = h.hand.filter(function (c) { return cd(c).junk; }), n = 0; js.forEach(function (c) { if (S.T.pawn < pawnMax(S)) { pawn(S, c.u); n++; } }); if (!n) throw Err('Hier kannst du kein Gerümpel abgeben.'); })(); break;
        case 'craft': craft(S, a.ua, a.ub, a.np); break;
        case 'bench': bench(S, a.u); break;
        case 'dig': dig(S, a.f); break;
        case 'tune': tune(S, a.l); break;
        case 'kiste': kiste(S, a.n); break;
        case 'ability': useAbility(S, a.k, a.hid); break;
        case 'answer': answer(S, a.val); break;
        case 'end': endTurn(S); break;
        case 'reveal': ev = reveal(S); if (!ev) throw Err('Keine Karte mehr.'); break;
        case 'next': finishPhase(S); break;
        default: throw Err('Unbekannte Aktion.');
      }
      if (!S.phase && S.T && a.t !== 'end') checkWishes(S);
      S.lastLines = S._lines; S._lines = null;
      return { ok: true, S: S, ev: ev };
    } catch (e) {
      if (!e.pb && typeof console !== 'undefined') console.error(e);
      return { ok: false, msg: e.pb ? e.message : 'Fehler: ' + e.message };
    }
  }

  /* --- Legacy --- */
  function xpFor(S) { return 1 + S.defeatedCount + (S.over && S.over.win ? 2 : 0) + S.jobs.filter(function (q) { return q.done; }).length; }
  function levelOf(xp) { var l = 0; D.XPSTUFEN.forEach(function (t) { if (xp >= t) l++; }); return l; }

  return { newGame: newGame, newTutorial: newTutorial, act: act, PARTS: PARTS, partsOf: partsOf, werkQ: werkQ, werkFits: werkFits, werkMax: werkMax, junkOf: junkOf, RECIPES: RECIPES, clone: clone, simple: simple, price: price, attackable: attackable, attackPreview: attackPreview, killCost: killCost, pushCost: pushCost,
    moveCost: moveCost, pawnMax: pawnMax, canCraft: canCraft, canCraftAny: canCraftAny, craftPool: craftPool, craftsLeft: craftsLeft, recipesFor: recipesFor, gadgetPool: gadgetPool, gadgetLeft: gadgetLeft, craftCost: craftCost, abilities: abilities, phaseLeft: phaseLeft, curse: curse, canHeal: canHeal, stufe: stufe,
    segen: segen, lv: lv, cd: cd, hero: hero, vil: vil, alive: alive, onBoard: onBoard, busy: busy, inParty: inParty, tabOn: tabOn, tabHero: tabHero, hasArt: hasArt,
    reg: reg, lastAct: lastAct, linger: linger, lingerList: lingerList, uhrTakt: uhrTakt, uhrLeft: uhrLeft, uhrFaellig: uhrFaellig, comboInfo: comboInfo, evInfo: evInfo, cardLabel: cardLabel,
    vlp: vlp, rueckLp: rueckLp, wurfBand: wurfBand, benchFor: benchFor, findCraftCard: findCraftCard, loch: loch, hkFor: hkFor, xpFor: xpFor, levelOf: levelOf, wishOk: wishOk, roundEnd: roundEnd };
})(PBD);
/* ---------------- Haldenhelden · Bot ----------------
   Plant den Zug eines Helden Schritt für Schritt: next(S) liefert die nächste Aktion für den Helden am Zug
   (oder die Antwort auf eine offene Auswahl). Die Oberfläche führt jeweils nur diese eine Aktion aus und fragt
   danach neu, damit Zufall (Mischen, Nachziehen, Würfeln) nie zu ungültigen Zügen führt.
   Strategie wie der Balance-Bot: Hilfskräfte in Reichweite erledigen, alle Karten spielen (Kombos in sinnvoller
   Reihenfolge), Bösewichte am Dorftor zurückdrängen oder verbarrikadieren, besiegbare Bösewichte erledigen,
   Abrissmarken flicken, wertvolle Karten kaufen. */
var PBB = (function (D, E) {
  var C = D.C;
  function cd(c) { return C[c.k]; }
  function ok(S, a) { return E.act(S, a).ok; }
  function lanesWithThreat(S) {
    var out = {};
    D.LANES.forEach(function (l) {
      var minF = 9, n = 0;
      S.vil.forEach(function (v) { if (E.onBoard(v) && v.lane === l) { minF = Math.min(minF, v.f); n++; } });
      S.hk.forEach(function (m) { if (m.lane === l) { minF = Math.min(minF, m.f); n += 0.5; } });
      out[l] = { minF: minF, n: n, score: n ? (5 - minF) * 2 + n : 0 };
    });
    return out;
  }
  /* Wie schlimm ist eine Abwurfkarte gerade? */
  function danger(S, c) {
    if (!c) return 0;
    var th = lanesWithThreat(S);
    if (c.t === 'lane') {
      var here = S.heroes.filter(function (h) { return h.pos === c.lane; }).length, t = th[c.lane];
      if (E.tabHero(S, 'frieda') && S.freq === c.lane) return 0.5 + here * 1.5;
      return (t.n ? 1 + (t.minF <= 1 && !S.barr[c.lane] ? 4 : t.minF <= 2 ? 2 : 0.5) : 0.2) + here * 1.5;
    }
    if (c.t === 'amt') { var v = E.vil(S, c.v); return v && v.alive ? (c.w ? 2.5 : 3) : 0; }
    if (c.t === 'hk') { var v2 = E.vil(S, c.v); return v2 && v2.alive ? 2.5 : 0; }
    if (c.t === 'panne') return { lawine: 1.2, steuer: 2, rohrbruch: (S.barr.W + S.barr.H + S.barr.O) ? 2.5 : 1, doppel: 2.8, gluecksrad: 1.5, lotto: 1.5 }[c.p] || 1;
    return 0;
  }
  /* Was fehlt dem Team? Krawall- und Klebeband-Anteil aller Decks */
  function needs(S) {
    if (S._needs && S._needs.z === S.zug) return S._needs;
    var kr = 0, kb = 0, n = 0;
    S.heroes.forEach(function (h) { h.deck.concat(h.disc, h.hand, h.arts).forEach(function (c) { var d = cd(c); if (!d) return; n++; kr += (d.kr || 0) + (d.bo && d.bo.kr ? d.bo.kr / 2 : 0) + (d.ch && d.ch.e.kr ? 1 : 0); kb += d.kb || 0; }); });
    var r = { z: S.zug, kr: kr / Math.max(1, n), kb: kb / Math.max(1, n) };
    Object.defineProperty(S, '_needs', { value: r, enumerable: false, configurable: true, writable: true });
    return r;
  }
  function cardValue(S, k, h) {
    var d = C[k]; if (!d) return 0;
    var v = d.c || 1, nd = needs(S);
    if (d.kr && nd.kr < 0.45) v += (0.45 - nd.kr) * 6 * Math.min(1, d.kr / 2);
    if (d.kb && nd.kb < 0.25) v += (0.25 - nd.kb) * 6 * Math.min(1, d.kb / 2);
    if (d.t === 'artefakt') v += S.round <= 8 ? 1.2 : -0.5;
    if (d.g && h && d.g === D.HEROES[h.id].g) v += 0.6;
    if (d.ch || d.al || d.ws) { var same = h ? h.deck.concat(h.disc, h.hand).filter(function (c) { return cd(c).g === d.g; }).length : 0; v += same >= 5 ? 0.8 : 0; }
    if (d.wurf) v -= 0.2;
    if (k === 'tape') v = 2.2; if (k === 'flasche') v = 2.6;
    if (k === 'recyclinghof') v = h && h.deck.concat(h.disc, h.hand).filter(function (c) { var x = cd(c); return x.junk || x.besch; }).length >= 2 ? 6.5 : 3;
    if (k === 'beschwerde') v = 2.5;
    if (k === 'minipresse') v = 3.4;
    if (d.p) v += 0.25;
    return v;
  }
  function gadgetValue(S, k) {
    var th = lanesWithThreat(S), near = D.LANES.some(function (l) { return th[l].n && th[l].minF <= 2; }), marks = D.LANES.reduce(function (a, l) { return a + S.bld[l].m; }, 0);
    return { katapult: 6, jetpack: 5, tesla: 5.5, kkpresse: 4, abrissbremse: marks ? 3 + marks * 2 : 1, lockvogel: near ? 6 : 3, heizdecke: S.heroes.some(function (h) { return h.lp < h.max - 3; }) ? 4 : 2, schlauch: near ? 5 : 2.5, satellit: 3, tonnenpanzer: 6, saugbert: 4, dusche: 3.5 }[k] || 3;
  }
  function partCost(S, c) { var d = cd(c); if (d.junk) return 0; return (d.c || 1) + (d.kk || 0) * 0.5 + (d.kr || 0) * 0.6 + (d.kb || 0) * 0.5 + (d.dr ? 1 : 0); }

  /* ---------- offene Auswahlen ---------- */
  function answerAsk(S, a) {
    var h = S.heroes[a.hid != null ? a.hid : S.ti], cur = E.hero(S);
    if (a.t === 'roll') {
      if (a.ctx.t === 'murks') return { t: 'answer', val: a.v === 1 ? 'again' : 'keep' };
      var d = C[a.ctx.k]; return { t: 'answer', val: d && d.wurf && E.wurfBand(d, a.v) === 0 ? 'again' : 'keep' };
    }
    if (a.t === 'heal') { var best = 0; S.heroes.forEach(function (x, i) { if (x.max - x.lp > S.heroes[best].max - S.heroes[best].lp) best = i; }); return { t: 'answer', val: best }; }
    if (a.t === 'kumpel') { var o = (S.ti + 1) % S.heroes.length; return { t: 'answer', val: o }; }
    if (a.t === 'remove' || a.t === 'sperr') {
      var who = S.heroes[a.hid], piles = who.hand.concat(who.disc, a.from === 'hd' ? [] : who.deck);
      var bad = piles.filter(function (c) { var x = cd(c); return x.junk || x.besch; })[0];
      if (bad) return { t: 'answer', val: bad.u };
      var kks = piles.filter(function (c) { var x = cd(c); return x.t === 'schatz' && x.kk === 1 && !x.c && !x.kr && !x.p; });
      var total = piles.length;
      if (kks.length >= 4 && total >= 11) return { t: 'answer', val: kks[0].u };
      return { t: 'answer', val: null };
    }
    if (a.t === 'peek') {
      var sel = [];
      a.cards.forEach(function (c, i) { if (danger(S, c) >= 2) sel.push(i); });
      sel.sort(function (x, y) { return danger(S, a.cards[y]) - danger(S, a.cards[x]); });
      return { t: 'answer', val: sel.slice(0, a.max) };
    }
    if (a.t === 'order') { var idx = a.cards.map(function (c, i) { return i; }); idx.sort(function (x, y) { return danger(S, a.cards[x]) - danger(S, a.cards[y]); }); return { t: 'answer', val: idx }; }
    if (a.t === 'push') { var t = null; S.vil.forEach(function (v) { if (E.onBoard(v) && v.f < 4 && (!t || v.f < t.f)) t = v; }); return { t: 'answer', val: t ? t.id : null }; }
    if (a.t === 'pushlane') { var th = lanesWithThreat(S), bl = 'H'; D.LANES.forEach(function (l) { if (th[l].score > th[bl].score) bl = l; }); return { t: 'answer', val: bl }; }
    if (a.t === 'curse') { var pref = ['paragraf', 'pfennigfuchs', 'klemmbrett', 'berta', 'mampfred', 'blitzblank'], al = E.alive(S).map(function (v) { return v.id; }); var c2 = pref.filter(function (p) { return al.indexOf(p) >= 0; })[0] || al[0]; return { t: 'answer', val: c2 || null }; }
    if (a.t === 'barr') { var th2 = lanesWithThreat(S), lane = null; D.LANES.forEach(function (l) { if (!S.barr[l] && (!lane || th2[l].score > th2[lane].score)) lane = l; }); return { t: 'answer', val: lane }; }
    if (a.t === 'recycle') { var js = h.hand.concat(h.disc).filter(function (c) { var x = cd(c); return x.junk || x.besch; }).map(function (c) { return c.u; }); return { t: 'answer', val: js.slice(0, 2) }; }
    if (a.t === 'hai') return { t: 'answer', val: 'top:' + S.ti };
    if (a.t === 'gross1') return { t: 'answer', val: true };
    if (a.t === 'gadget') { var gb = a.opts.slice().sort(function (x, y) { return gadgetValue(S, y) - gadgetValue(S, x); })[0]; return { t: 'answer', val: gb || null }; }
    if (a.t === 'werkA') return { t: 'answer', val: werkPlan(S, S.heroes[a.hid]) };
    return { t: 'answer', val: null };
  }

  /* ---------- Heldenzug ---------- */
  function playOrder(S, h) {
    var T = S.T, hand = h.hand.filter(function (c) { var d = cd(c); return !d.junk && !d.besch; });
    function remainingOf(g, except) { return hand.filter(function (c) { return c !== except && cd(c).g === g; }).length; }
    var best = null, bestP = 99;
    hand.forEach(function (c) {
      var d = cd(c), p = 3;
      if (d.dr && !d.drc) p = 0;
      if (d.prep || d.ws || d.joker) p = 1;
      if (d.bo && d.g && !(T.g[d.g] || T.joker) && remainingOf(d.g, c) > 0) p = 5;
      if (d.ch) p = 6;
      if (d.al) p = 6.5;
      if (d.drc) p = 7;
      if (d.fx === 'heal2' && !S.heroes.some(function (x) { return x.lp < x.max; })) p = 4;
      if (p < bestP) { bestP = p; best = c; }
    });
    return best;
  }
  /* Feierabend-Werkstatt: Welche 2 Karten verschrotten, welches Gadget nehmen? Gerümpel und schwache Startkarten zuerst. */
  function scrapCost(S, c, h) {
    var d = cd(c); if (d.junk) return -1.6;
    if (!d.c) return (d.kk || 0) * 0.4 + (d.kr || 0) * 0.7 + (d.kb || 0) * 0.6 + (d.dr ? 0.8 : 0) + (d.fx ? 0.6 : 0) + 0.2;
    return cardValue(S, c.k, h) * 0.75;
  }
  /* Bastelkiste am Aktende: alles Gerümpel einwerfen (dünnt das Deck aus), dann gierig die wertvollsten Gadgets */
  function werkPlan(S, h) {
    var js = E.junkOf(h).map(function (c) { return c.u; }), q = E.werkQ(h, js), pool = S.gdeck.map(function (g) { return g.k; }), gs = [];
    for (var n = 0; n < E.werkMax(S, h); n++) {
      var best = null;
      pool.forEach(function (k, i) { var r = C[k].r; if (!E.werkFits(q, r)) return; var v = gadgetValue(S, k) - (gs.indexOf(k) >= 0 ? 0.8 : 0); if (!best || v > best.v) best = { k: k, i: i, v: v }; });
      if (!best) break;
      gs.push(best.k); pool.splice(best.i, 1); q[C[best.k].r[0]]--; q[C[best.k].r[1]]--;
    }
    return { g: gs, j: js };
  }
  function bestCraft(S, h) {
    if (h.id !== 'mira') return null;
    if (!S.T || E.linger(S, 'nummer') || E.craftsLeft(S) < 1) return null;
    var cost = E.craftCost(S); if (S.T.kb < cost) return null;
    var pool = E.craftPool(S, h), best = null;
    for (var i = 0; i < pool.length; i++) for (var j = i + 1; j < pool.length; j++) {
      var recs = E.canCraft(S, pool[i].u, pool[j].u); if (!recs) continue;
      var g = E.gadgetPool(S, recs).map(function (k) { return { k: k, v: gadgetValue(S, k) }; }).sort(function (x, y) { return y.v - x.v; })[0];
      if (!g) continue;
      var val = g.v - scrapCost(S, pool[i], h) - scrapCost(S, pool[j], h) - cost * 0.9;
      if (!best || val > best.val) best = { val: val, a: { t: 'craft', ua: pool[i].u, ub: pool[j].u }, g: g.k };
    }
    return best && best.val > 0.6 ? best : null;
  }
  function moveTarget(S, h) {
    var T = S.T, how = E.moveCost(S); if (!how || T.moved) return null;
    var th = lanesWithThreat(S), here = th[h.pos];
    var bestL = null, bestS = here.score + 2.5;
    D.LANES.forEach(function (l) {
      if (l === h.pos) return;
      var s = th[l].score;
      if (h.id === 'knorz' && E.tabOn(S, h)) s += th[l].n ? 2 : 0;
      if (S.hk.some(function (m) { return m.lane === l && m.f <= 2; })) s += 3;
      if (s > bestS) { bestS = s; bestL = l; }
    });
    if (!bestL) return null;
    if (how === 'card') {
      var cheap = h.hand.filter(function (c) { var d = cd(c); return d.junk || d.besch; })[0];
      if (!cheap) return null;
      return { t: 'move', l: bestL, u: cheap.u };
    }
    return { t: 'move', l: bestL };
  }
  function urgentLanes(S) {
    var th = lanesWithThreat(S);
    return D.LANES.filter(function (l) { return th[l].n && th[l].minF - S.barr[l] <= 2 && S.barr[l] < S.bal.barrMax; }).sort(function (a, b) { return (th[a].minF - S.barr[a]) - (th[b].minF - S.barr[b]); });
  }
  function next(S) {
    if (S.over) return null;
    if (S.asks.length) return answerAsk(S, S.asks[0]);
    if (S.phase) return E.phaseLeft(S) > 0 ? { t: 'reveal' } : { t: 'next' };
    var h = E.hero(S), T = S.T, cand;
    /* Fähigkeiten, die nur Wissen bringen */
    var ab = E.abilities(S).filter(function (a) { return a.k === 'funk' || a.k === 'hut' || a.k === 'pfeife'; })[0];
    if (ab) return { t: 'ability', k: ab.k, hid: ab.hid };
    /* Frieda stellt den Regler */
    if (h.id === 'frieda' && E.tabOn(S, h) && !T.tuned) {
      var th = lanesWithThreat(S), bl = S.freq; D.LANES.forEach(function (l) { if (th[l].score - (S.barr[l] ? 3 : 0) > th[bl].score - (S.barr[bl] ? 3 : 0)) bl = l; });
      if (bl !== S.freq) return { t: 'tune', l: bl };
    }
    /* Ortswechsel mit Gerümpel oder kostenlos */
    if ((cand = moveTarget(S, h))) return cand;
    /* Gerümpel loswerden: abgeben, Werkbank (verbastelt wird am Zugende) */
    var junk = h.hand.filter(function (c) { return cd(c).junk; });
    if (junk.length && T.pawn < E.pawnMax(S)) return { t: 'pawn', u: junk[0].u };
    if (h.id === 'mira' && E.tabOn(S, h) && !T.benched && h.bank.length < S.bal.bank) {
      var pj = h.hand.filter(function (c) { return cd(c).junk && cd(c).p; })[0];
      if (pj) return { t: 'bench', u: pj.u };
    }
    /* Karten spielen */
    var pc = playOrder(S, h);
    if (pc) return { t: 'play', u: pc.u };
    /* Krawall: Hilfskräfte am eigenen Gebäude */
    var hks = S.hk.filter(function (m) { return m.lane === h.pos; }).sort(function (a, b) { return a.f - b.f; });
    for (var i = 0; i < hks.length; i++) if (T.kr >= hks[i].lp) return { t: 'hk', id: hks[i].id };
    /* besiegbare Bösewichte */
    var killable = S.vil.filter(function (v) { return E.attackable(S, v); }).map(function (v) { return { v: v, n: E.killCost(S, v.id) }; }).filter(function (x) { return x.n != null; });
    killable.sort(function (a, b) { return a.v.f - b.v.f || a.n - b.n; });
    if (killable.length) return { t: 'attack', v: killable[0].v.id, n: killable[0].n };
    /* Knorz gräbt */
    if (h.id === 'knorz' && E.tabOn(S, h) && !T.dug && T.kr >= S.bal.lochKosten && S.loecher.length < S.bal.loecher) {
      var onLane = S.vil.filter(function (v) { return E.onBoard(v) && v.lane === h.pos && v.f >= 2; }).concat(S.hk.filter(function (m) { return m.lane === h.pos && m.f >= 2; }));
      onLane.sort(function (a, b) { return a.f - b.f; });
      for (var k = 0; k < onLane.length; k++) { var f = onLane[k].f - 1; if (E.loch(S, h.pos, f) < 0 && ok(S, { t: 'dig', f: f })) return { t: 'dig', f: f }; }
    }
    /* Bösewichte nahe am Dorftor zurückdrängen: Bis zum nächsten eigenen Zug rücken sie etwa einmal je Held vor */
    var reach = S.heroes.length + 1;
    var gate = S.vil.filter(function (v) { return E.onBoard(v) && v.f - (S.barr[v.lane] || 0) <= Math.min(2, reach); }).sort(function (a, b) { return a.f - b.f; });
    for (var g = 0; g < gate.length; g++) { var pcst = E.pushCost(S, gate[g]); if (T.kr >= pcst && pcst <= 3 && gate[g].f < 4) return { t: 'push', v: gate[g].id }; }
    /* restlicher Krawall auf Bösewichte */
    if (T.kr > 0) {
      var targets = S.vil.filter(function (v) { return E.attackable(S, v); }).map(function (v) { return { v: v, d: E.attackPreview(S, v.id, T.kr) }; }).filter(function (x) { return x.d > 0; });
      targets.sort(function (a, b) { return (b.d - a.d) || (a.v.lp - b.v.lp); });
      if (targets.length) return { t: 'attack', v: targets[0].v.id, n: T.kr };
      var hk2 = S.hk.filter(function (m) { return m.lane === h.pos; })[0];
      if (hk2) return { t: 'hk', id: hk2.id };
      var two = S.vil.filter(function (v) { return E.onBoard(v) && v.f <= 2 && v.f < 4; })[0];
      if (two && T.kr >= E.pushCost(S, two)) return { t: 'push', v: two.id };
    }
    /* Klebeband */
    var besch = h.hand.filter(function (c) { return cd(c).besch; })[0];
    if (besch && T.kb >= S.bal.tilgen) return { t: 'tilgen', u: besch.u };
    if (T.kb >= 1) {
      var ul = urgentLanes(S); if (ul.length) return { t: 'barr', l: ul[0] };
    }
    /* Feierabend-Werkstatt, bevor das restliche Klebeband in Reparaturen und Extra-Barrikaden geht */
    var bc = bestCraft(S, h); if (bc) return bc.a;
    if (T.kb >= 2) { var wl = null; D.LANES.forEach(function (l) { if (S.bld[l].m > 0 && (!wl || S.bld[l].m > S.bld[wl].m)) wl = l; }); if (wl) return { t: 'repair', l: wl }; }
    if (T.kb >= 1 && E.canHeal(S)) { var inj = S.heroes.map(function (x, i) { return { x: x, i: i }; }).filter(function (o) { return o.x.pos === h.pos && o.x.lp < o.x.max; }).sort(function (a, b) { return a.x.lp - b.x.lp; })[0]; if (inj) return { t: 'heal', i: inj.i }; }
    if (T.kb >= 1) { var th3 = lanesWithThreat(S), ol = D.LANES.filter(function (l) { return S.barr[l] < 2 && th3[l].n; }).sort(function (a, b) { return (th3[a].minF + S.barr[a]) - (th3[b].minF + S.barr[b]); })[0]; if (ol) return { t: 'barr', l: ol }; }
    /* Ruine wieder aufbauen */
    if (S.bld[h.pos].ruin && T.kk >= S.bal.aufbau) return { t: 'rebuild', l: h.pos };
    /* Kaufen, notfalls mit Kronkorken aus Fietes Kiste */
    var f2 = E.tabHero(S, 'fiete'), extra = 0;
    if (f2) extra = h === f2 ? f2.kiste : Math.min(f2.kiste, S.bal.kisteNehmen - T.kisteTaken);
    var opts = [];
    S.band.forEach(function (c, i) { if (c) opts.push({ a: { t: 'buy', src: 'band', i: i }, p: E.price(S, 'band', i), v: cardValue(S, c.k, h) }); });
    ['tape', 'flasche'].forEach(function (k) { opts.push({ a: { t: 'buy', src: k }, p: E.price(S, k), v: cardValue(S, k, h) }); });
    if (E.linger(S, 'gebuehr') && h.lp <= 3) opts = [];
    var minVal = (S.bal.botMin || 0) + (S.round <= 2 ? 1.9 : 2.1);
    var aff = opts.filter(function (o) { return o.p <= T.kk + extra && o.v >= minVal; }).sort(function (a, b) { return b.v - a.v || a.p - b.p; });
    if (aff.length) {
      var o2 = aff[0];
      if (o2.p > T.kk) { var need = o2.p - T.kk; if (need <= extra) return { t: 'kiste', n: need }; }
      else return o2.a;
    }
    var bc2 = bestCraft(S, h); if (bc2) return bc2.a;
    var six = E.abilities(S).filter(function (a) { return a.k === 'six'; })[0];
    if (six && opts.some(function (o) { return o.p > T.kk && o.p <= T.kk + 6 && o.v >= 6; })) return { t: 'ability', k: 'six' };
    return { t: 'end' };
  }
  return { next: next, danger: danger, cardValue: cardValue, gadgetValue: gadgetValue, bestCraft: bestCraft, werkPlan: werkPlan };
})(PBD, PBE);
/* ---------------- Haldenhelden · Artwork (eigene Zeichnungen, ein Stil: dicke Konturen, flache Farben) ---------------- */
var PBA = (function () {
  var O = '#2A1B12', SK = '#E9B48C', SK2 = '#D99A70';
  var n = 0;
  function bg(c1, c2) { var id = 'pbg' + (++n); return '<defs><radialGradient id="' + id + '" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient></defs><rect width="100" height="100" rx="12" fill="url(#' + id + ')"/>'; }
  function svg(inner, label) { return '<svg viewBox="0 0 100 100" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + ' focusable="false">' + inner + '</svg>'; }
  function junkBits() { return '<g opacity=".35" fill="' + O + '"><rect x="4" y="80" width="18" height="8" rx="2" transform="rotate(-12 13 84)"/><circle cx="88" cy="86" r="7"/><rect x="70" y="84" width="10" height="12" rx="2"/></g>'; }
  var S = 'stroke="' + O + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

  var HERO = {
    knorz: function () {
      return bg('#E78A55', '#6B2A12') + junkBits() +
        '<path d="M66 18 L80 6 L86 12 L73 25 Z" fill="#9AA3A8" ' + S + '/><path d="M62 30 L74 20" ' + S + ' fill="none"/>' +
        '<path d="M14 100 C14 76 26 68 50 68 C74 68 86 76 86 100 Z" fill="#C8562E" ' + S + '/>' +
        '<path d="M40 68 L50 84 L60 68" fill="#8E3618" ' + S + '/>' +
        '<rect x="44" y="58" width="12" height="12" fill="' + SK2 + '" ' + S + '/>' +
        '<path d="M28 40 C28 20 72 20 72 40 L72 52 C72 64 62 70 50 70 C38 70 28 64 28 52 Z" fill="' + SK + '" ' + S + '/>' +
        '<path d="M30 56 C36 66 64 66 70 56 L70 62 C64 72 36 72 30 62 Z" fill="#7A4A2E" opacity=".55"/>' +
        '<path d="M26 34 C26 18 74 18 74 34 L74 38 L26 38 Z" fill="#5A4636" ' + S + '/>' +
        '<rect x="30" y="29" width="16" height="11" rx="5" fill="#5FB3B3" ' + S + '/><rect x="54" y="29" width="16" height="11" rx="5" fill="#5FB3B3" ' + S + '/><path d="M46 34 L54 34" ' + S + '/>' +
        '<circle cx="40" cy="47" r="2.6" fill="' + O + '"/><circle cx="60" cy="47" r="2.6" fill="' + O + '"/>' +
        '<path d="M34 43 L45 44 M55 44 L66 43" ' + S + '/>' +
        '<path d="M49 47 L46 55 L52 55" fill="none" ' + S + '/>' +
        '<path d="M42 60 C46 63 54 63 58 60" fill="none" ' + S + '/>';
    },
    mira: function () {
      return bg('#7FD3C1', '#1C5049') + junkBits() +
        '<path d="M16 100 C16 78 28 70 50 70 C72 70 84 78 84 100 Z" fill="#3E9E8C" ' + S + '/>' +
        '<path d="M36 72 L36 100 M64 72 L64 100" ' + S + '/><rect x="42" y="80" width="16" height="12" rx="2" fill="#2E7568" ' + S + '/>' +
        '<circle cx="50" cy="20" r="13" fill="#E06A3A" ' + S + '/><path d="M58 10 L70 2" stroke="#F2D06B" stroke-width="4" stroke-linecap="round"/><path d="M40 12 L34 3" stroke="#9AA3A8" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M26 42 C26 22 74 22 74 42 L74 50 C74 64 62 72 50 72 C38 72 26 64 26 50 Z" fill="' + SK + '" ' + S + '/>' +
        '<path d="M24 46 C22 30 34 24 50 26 C66 24 78 30 76 46 C70 36 60 34 50 36 C40 34 30 36 24 46 Z" fill="#E06A3A" ' + S + '/>' +
        '<circle cx="39" cy="49" r="9" fill="#FFF3D6" ' + S + '/><circle cx="61" cy="49" r="9" fill="#FFF3D6" ' + S + '/><path d="M48 49 L52 49" ' + S + '/>' +
        '<circle cx="40" cy="50" r="3" fill="' + O + '"/><circle cx="60" cy="50" r="3" fill="' + O + '"/>' +
        '<g fill="#B5562F"><circle cx="33" cy="60" r="1.3"/><circle cx="36" cy="62" r="1.3"/><circle cx="64" cy="62" r="1.3"/><circle cx="67" cy="60" r="1.3"/></g>' +
        '<path d="M43 63 C47 67 53 67 57 63" fill="none" ' + S + '/>';
    },
    fiete: function () {
      return bg('#F2C95A', '#6A4A0E') + junkBits() +
        '<path d="M18 100 C18 80 30 72 50 72 C70 72 82 80 82 100 Z" fill="#6E7F3A" ' + S + '/>' +
        '<path d="M30 74 C40 82 60 82 70 74 L72 84 C60 92 40 92 28 84 Z" fill="#D9A520" ' + S + '/>' +
        '<rect x="74" y="56" width="11" height="30" rx="4" fill="#7BC27E" ' + S + '/><rect x="76" y="50" width="7" height="8" fill="#7BC27E" ' + S + '/>' +
        '<path d="M32 40 C32 22 68 22 68 40 L68 56 C68 68 60 74 50 74 C40 74 32 68 32 56 Z" fill="' + SK + '" ' + S + '/>' +
        '<path d="M30 36 C30 14 70 14 70 36 L70 38 L30 38 Z" fill="#B3402C" ' + S + '/><path d="M30 38 L70 38" stroke="#E6D5B5" stroke-width="5"/><circle cx="50" cy="12" r="5" fill="#E6D5B5" ' + S + '/>' +
        '<circle cx="42" cy="47" r="2.6" fill="' + O + '"/><circle cx="58" cy="47" r="2.6" fill="' + O + '"/><path d="M37 42 L45 43 M55 43 L63 41" ' + S + '/>' +
        '<path d="M50 46 C56 54 54 58 49 58" fill="' + SK2 + '" ' + S + '/>' +
        '<path d="M40 63 C46 68 56 68 61 62" fill="#fff" ' + S + '/><rect x="49" y="64" width="4" height="4" fill="' + O + '"/>';
    },
    frieda: function () {
      return bg('#A98BDB', '#2E1E52') + junkBits() +
        '<path d="M16 100 C16 78 28 70 50 70 C72 70 84 78 84 100 Z" fill="#7A5BB5" ' + S + '/><path d="M44 72 L44 100 M56 72 L56 100" stroke="#E6D5B5" stroke-width="3" stroke-dasharray="3 5"/>' +
        '<path d="M50 20 L50 4" ' + S + '/><circle cx="50" cy="4" r="3.5" fill="#E0483A" ' + S + '/><path d="M44 10 L56 10 M46 15 L54 15" ' + S + '/>' +
        '<path d="M30 44 C30 24 70 24 70 44 L70 54 C70 66 60 72 50 72 C40 72 30 66 30 54 Z" fill="' + SK + '" ' + S + '/>' +
        '<path d="M28 42 C26 24 40 18 50 18 C60 18 74 24 72 42 C66 32 56 30 50 30 C44 30 34 32 28 42 Z" fill="#CFD3D6" ' + S + '/>' +
        '<path d="M26 46 C22 28 78 28 74 46" fill="none" stroke="' + O + '" stroke-width="5"/><rect x="18" y="42" width="12" height="17" rx="5" fill="#3A3A44" ' + S + '/><rect x="70" y="42" width="12" height="17" rx="5" fill="#3A3A44" ' + S + '/>' +
        '<path d="M33 46 L47 46 L46 54 L35 54 Z M53 46 L67 46 L65 54 L54 54 Z" fill="#FFF3D6" ' + S + '/><path d="M47 48 L53 48" ' + S + '/>' +
        '<circle cx="41" cy="50" r="2.4" fill="' + O + '"/><circle cx="60" cy="50" r="2.4" fill="' + O + '"/>' +
        '<path d="M44 63 C48 61 52 61 56 63" fill="none" ' + S + '/>';
    }
  };
  var VIL = {
    klemmbrett: function () {
      return bg('#B9C4CC', '#3B4650') +
        '<path d="M22 100 L26 74 L74 74 L78 100 Z" fill="#6E7A86" ' + S + '/><path d="M46 74 L50 96 L54 74" fill="#C63D35" ' + S + '/>' +
        '<rect x="24" y="16" width="52" height="56" rx="6" fill="#C9A06A" ' + S + '/><rect x="38" y="10" width="24" height="12" rx="3" fill="#9AA3A8" ' + S + '/>' +
        '<rect x="31" y="26" width="38" height="24" rx="3" fill="#20303A" ' + S + '/><rect x="37" y="33" width="9" height="6" fill="#7FE0A0"/><rect x="54" y="33" width="9" height="6" fill="#7FE0A0"/>' +
        '<path d="M32 56 L68 56 M32 62 L60 62 M32 68 L52 68" stroke="' + O + '" stroke-width="2"/><path d="M8 50 L22 44 M92 50 L78 44" ' + S + '/>';
    },
    blitzblank: function () {
      return bg('#C7EEF7', '#2C6A7A') +
        '<path d="M16 100 C16 78 28 70 50 70 C72 70 84 78 84 100 Z" fill="#F4F7F8" ' + S + '/><path d="M50 72 L50 100" ' + S + '/>' +
        '<path d="M32 42 C32 24 68 24 68 42 L68 54 C68 66 60 72 50 72 C40 72 32 66 32 54 Z" fill="' + SK + '" ' + S + '/>' +
        '<path d="M30 38 C30 18 70 18 70 38 Z" fill="#F4F7F8" ' + S + '/><path d="M46 26 L54 26 M50 22 L50 30" stroke="#E0483A" stroke-width="3"/>' +
        '<path d="M34 54 L66 54 L64 66 C58 70 42 70 36 66 Z" fill="#7FC4D8" ' + S + '/>' +
        '<path d="M36 44 L46 46 M54 46 L64 44" ' + S + '/><circle cx="41" cy="48" r="2.4" fill="' + O + '"/><circle cx="59" cy="48" r="2.4" fill="' + O + '"/>' +
        '<rect x="76" y="56" width="12" height="22" rx="3" fill="#7FC4D8" ' + S + '/><path d="M80 56 L80 50 L90 50" ' + S + ' fill="none"/><g fill="#C7EEF7"><circle cx="94" cy="46" r="2"/><circle cx="92" cy="40" r="1.6"/></g>';
    },
    pfennigfuchs: function () {
      return bg('#EBD27A', '#5A4410') +
        '<path d="M18 100 C18 80 30 72 50 72 C70 72 82 80 82 100 Z" fill="#3A3A44" ' + S + '/><path d="M40 74 L40 100 M60 74 L60 100 M30 80 L30 100 M70 80 L70 100" stroke="#9AA3A8" stroke-width="1.5"/>' +
        '<path d="M34 44 C34 30 66 30 66 44 L64 60 C62 70 56 74 50 74 C44 74 38 70 36 60 Z" fill="' + SK + '" ' + S + '/>' +
        '<rect x="32" y="8" width="36" height="26" rx="2" fill="#2A2A30" ' + S + '/><path d="M24 34 L76 34" ' + S + '/><rect x="45" y="14" width="10" height="3" fill="#C9A640"/>' +
        '<circle cx="42" cy="48" r="2.6" fill="' + O + '"/><circle cx="59" cy="48" r="7" fill="none" stroke="#C9A640" stroke-width="3"/><circle cx="59" cy="48" r="2.6" fill="' + O + '"/><path d="M66 50 L70 64" stroke="#C9A640" stroke-width="2"/>' +
        '<path d="M44 62 L56 62" ' + S + '/><path d="M40 58 C36 60 34 64 36 66 M60 58 C64 60 66 64 64 66" ' + S + ' fill="none"/>' +
        '<circle cx="18" cy="56" r="8" fill="#E8B93A" ' + S + '/><circle cx="84" cy="30" r="6" fill="#E8B93A" ' + S + '/>';
    },
    paragraf: function () {
      return bg('#8FA9DA', '#1E2E52') +
        '<path d="M14 40 L34 40 M66 40 L86 40" ' + S + '/><ellipse cx="14" cy="36" rx="10" ry="3" fill="#9AA3A8" ' + S + '/><ellipse cx="86" cy="36" rx="10" ry="3" fill="#9AA3A8" ' + S + '/>' +
        '<rect x="28" y="30" width="44" height="40" rx="14" fill="#4F6FA8" ' + S + '/>' +
        '<path d="M26 30 C26 16 74 16 74 30 Z" fill="#1E2E52" ' + S + '/><path d="M22 30 L78 30" stroke="' + O + '" stroke-width="5"/><circle cx="50" cy="22" r="4" fill="#E8B93A" ' + S + '/>' +
        '<circle cx="50" cy="46" r="10" fill="#FFF3D6" ' + S + '/><circle cx="50" cy="46" r="5" fill="#E0483A"/>' +
        '<text x="50" y="66" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#FFF3D6">§</text>' +
        '<path d="M40 70 L36 84 M60 70 L64 84" ' + S + '/><path d="M44 92 L56 92" stroke="#8FA9DA" stroke-width="3" stroke-dasharray="2 4"/>';
    },
    berta: function () {
      return bg('#F2C863', '#6A4A0E') +
        '<rect x="14" y="76" width="72" height="16" rx="8" fill="#3A3A44" ' + S + '/><g fill="#9AA3A8"><circle cx="24" cy="84" r="4"/><circle cx="40" cy="84" r="4"/><circle cx="56" cy="84" r="4"/><circle cx="72" cy="84" r="4"/></g>' +
        '<rect x="24" y="36" width="52" height="40" rx="6" fill="#E0A526" ' + S + '/><rect x="40" y="18" width="30" height="22" rx="3" fill="#E0A526" ' + S + '/><rect x="45" y="22" width="20" height="12" rx="2" fill="#BFE6F2" ' + S + '/>' +
        '<circle cx="36" cy="52" r="7" fill="#FFF3D6" ' + S + '/><circle cx="64" cy="52" r="7" fill="#FFF3D6" ' + S + '/><circle cx="37" cy="53" r="3" fill="' + O + '"/><circle cx="63" cy="53" r="3" fill="' + O + '"/>' +
        '<path d="M28 44 L32 40 M32 44 L35 39 M72 44 L68 40 M68 44 L65 39" ' + S + '/>' +
        '<path d="M42 66 C46 70 54 70 58 66" fill="#C63D35" ' + S + '/>' +
        '<path d="M4 62 L22 58 L22 90 L4 94 Z" fill="#9AA3A8" ' + S + '/><path d="M8 66 L18 64 M8 74 L18 72 M8 82 L18 80" stroke="' + O + '" stroke-width="2"/>';
    },
    mampfred: function () {
      return bg('#A9C77A', '#2C3D14') +
        '<rect x="20" y="20" width="60" height="70" rx="10" fill="#6E8B3D" ' + S + '/><path d="M20 34 L80 34" ' + S + '/><rect x="40" y="10" width="20" height="10" fill="#5A6E30" ' + S + '/>' +
        '<circle cx="38" cy="28" r="4" fill="#E8F27A" ' + S + '/><circle cx="62" cy="28" r="4" fill="#E8F27A" ' + S + '/>' +
        '<path d="M28 44 L72 44 L68 78 L32 78 Z" fill="#2A1B12" ' + S + '/>' +
        '<path d="M30 44 L36 52 L42 44 L48 52 L54 44 L60 52 L66 44 L70 44" fill="#F2E6D3" ' + S + '/>' +
        '<rect x="40" y="58" width="10" height="14" rx="2" fill="#7BC27E" transform="rotate(20 45 65)"/><circle cx="58" cy="66" r="5" fill="#E0702F"/><rect x="34" y="66" width="8" height="5" fill="#9AA3A8"/>' +
        '<path d="M10 70 L20 66 M90 70 L80 66" ' + S + '/>';
    },
    oberbaurat: function () {
      return bg('#FFFFFF', '#8E8AA8') +
        '<ellipse cx="50" cy="92" rx="38" ry="8" fill="#E8E2F0" ' + S + '/>' +
        '<path d="M20 92 C20 74 32 66 50 66 C68 66 80 74 80 92 Z" fill="#5A4E7A" ' + S + '/><path d="M36 70 C40 82 60 82 64 70" fill="none" stroke="#E8B93A" stroke-width="4"/><circle cx="50" cy="82" r="5" fill="#E8B93A" ' + S + '/>' +
        '<path d="M26 40 C18 30 24 14 36 16 C40 6 60 6 64 16 C76 14 82 30 74 40 C82 48 78 60 70 60 L30 60 C22 60 18 48 26 40 Z" fill="#F4F2F8" ' + S + '/>' +
        '<path d="M34 40 C34 28 66 28 66 40 L66 52 C66 62 58 68 50 68 C42 68 34 62 34 52 Z" fill="' + SK + '" ' + S + '/>' +
        '<rect x="36" y="42" width="12" height="8" rx="3" fill="#E8B93A" ' + S + '/><rect x="52" y="42" width="12" height="8" rx="3" fill="#E8B93A" ' + S + '/><path d="M48 46 L52 46" ' + S + '/>' +
        '<path d="M44 59 C48 57 52 57 56 59" fill="none" ' + S + '/><path d="M50 50 L52 55 L48 55" fill="none" ' + S + '/>';
    },
    /* Pappkamerad Prüfbert: Umzugskarton mit aufgemaltem Beamtengesicht, Klebeband und Holzpflock */
    pappe: function () {
      return bg('#F2D9A8', '#9A6A3C') +
        '<path d="M46 80 L44 100 L56 100 L54 80 Z" fill="#8A5A34" ' + S + '/>' +
        '<path d="M20 100 L24 66 L76 66 L80 100 Z" fill="#C9A06A" ' + S + '/><path d="M28 74 L72 74 M27 82 L73 82 M26 90 L74 90" stroke="#A77B52" stroke-width="2"/>' +
        '<path d="M44 66 L50 84 L56 66" fill="#7A9AA8" ' + S + '/>' +
        '<path d="M26 26 L74 22 L76 62 L24 64 Z" fill="#D9B07A" ' + S + '/><path d="M28 34 L72 31 M28 44 L73 41 M27 54 L74 51" stroke="#B88A58" stroke-width="1.6"/>' +
        '<path d="M24 26 L50 12 L76 22 Z" fill="#4F6FA8" ' + S + '/><rect x="40" y="14" width="18" height="7" rx="2" fill="#E8B93A" ' + S + '/><text x="49" y="19.6" text-anchor="middle" font-size="5.5" font-weight="800" font-family="Arial Black,Arial,sans-serif" fill="' + O + '">AMT</text>' +
        '<circle cx="39" cy="40" r="5" fill="#fff" ' + S + '/><circle cx="61" cy="39" r="5" fill="#fff" ' + S + '/><circle cx="40" cy="41" r="2" fill="' + O + '"/><circle cx="60" cy="40" r="2" fill="' + O + '"/>' +
        '<path d="M38 54 C44 59 56 59 62 53" fill="none" ' + S + '/><path d="M33 31 L45 33 M55 32 L67 30" stroke="' + O + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<rect x="62" y="56" width="22" height="26" rx="2" fill="#F4F2F8" ' + S + ' transform="rotate(10 73 69)"/><path d="M66 64 L80 66 M65 70 L77 72 M64 76 L74 77" stroke="#4F6FA8" stroke-width="2"/>' +
        '<rect x="16" y="46" width="16" height="7" fill="#9AA3A8" opacity=".9" transform="rotate(-24 24 50)"/><rect x="64" y="20" width="16" height="7" fill="#9AA3A8" opacity=".9" transform="rotate(28 72 24)"/>';
    }
  };
  var BLD = {
    W: '<svg viewBox="0 0 60 40" aria-hidden="true"><rect x="6" y="14" width="34" height="22" fill="#7A3A22" ' + S + '/><path d="M4 16 L23 4 L42 16" fill="#5A4636" ' + S + '/><rect x="44" y="6" width="8" height="30" fill="#5A4636" ' + S + '/><path d="M46 4 C44 0 52 0 50 -4" stroke="#B9A68C" stroke-width="2" fill="none"/><path d="M14 30 L32 30 L28 24 L18 24 Z" fill="#9AA3A8" ' + S + '/><circle cx="48" cy="2" r="2" fill="#E0702F"/></svg>',
    H: '<svg viewBox="0 0 60 40" aria-hidden="true"><rect x="8" y="12" width="44" height="24" fill="#6B4A2E" ' + S + '/><path d="M4 14 L30 2 L56 14" fill="#8E3618" ' + S + '/><rect x="24" y="22" width="12" height="14" fill="#3A2416" ' + S + '/><rect x="38" y="18" width="10" height="12" rx="2" fill="#F2C95A" ' + S + '/><path d="M48 21 C52 21 52 27 48 27" fill="none" ' + S + '/><rect x="12" y="18" width="8" height="8" fill="#F2C95A" ' + S + '/></svg>',
    O: '<svg viewBox="0 0 60 40" aria-hidden="true"><rect x="14" y="4" width="32" height="32" rx="3" fill="#3E9E8C" ' + S + '/><rect x="19" y="9" width="22" height="10" rx="2" fill="#20303A" ' + S + '/><text x="30" y="17" text-anchor="middle" font-size="7" font-family="monospace" fill="#7FE0A0">PFAND</text><rect x="24" y="23" width="12" height="9" rx="4" fill="#2A1B12"/><rect x="48" y="16" width="6" height="20" rx="2" fill="#7BC27E" ' + S + '/></svg>'
  };
  var ICON = {
    kk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 l2 2.2 2.9-.8 .6 2.9 2.9.6-.8 2.9L22 12l-2.2 2 .8 2.9-2.9.6-.6 2.9-2.9-.8L12 22l-2-2.2-2.9.8-.6-2.9-2.9-.6.8-2.9L2 12l2.2-2-.8-2.9 2.9-.6.6-2.9 2.9.8z" fill="#E8B93A" stroke="#2A1B12" stroke-width="1.4"/><circle cx="12" cy="12" r="5" fill="#C9962A" stroke="#2A1B12" stroke-width="1.2"/></svg>',
    kr: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 l2.6 6.2 6.4-2-3.6 5.6 5.6 3.4-6.6.8 1 6.6-5.4-4-5.4 4 1-6.6-6.6-.8 5.6-3.4-3.6-5.6 6.4 2z" fill="#E0483A" stroke="#2A1B12" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="#F2C95A"/></svg>',
    kb: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="12" r="9" fill="#9AA3A8" stroke="#2A1B12" stroke-width="1.4"/><circle cx="11" cy="12" r="4" fill="#33281F" stroke="#2A1B12" stroke-width="1.2"/><path d="M18 18 L23 22 L23 16 Z" fill="#9AA3A8" stroke="#2A1B12" stroke-width="1.2"/></svg>',
    Z: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 1h4l.6 3 2.4 1 2.6-1.7 2.8 2.8L20.7 9.7l1 2.3 3 .6v4l-3 .6-1 2.4 1.7 2.6-2.8 2.8-2.6-1.7-2.4 1-.6 3h-4l-.6-3-2.4-1-2.6 1.7-2.8-2.8 1.7-2.6-1-2.4-3-.6v-4l3-.6 1-2.3L1.6 7.1 4.4 4.3 7 6l2.4-1z" transform="scale(.92) translate(1 0)" fill="#C9A06A" stroke="#2A1B12" stroke-width="1.3"/><circle cx="12" cy="12" r="3.4" fill="#33281F"/></svg>',
    K: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20 C8 20 8 12 12 12" fill="none" stroke="#E0483A" stroke-width="2.6"/><rect x="11" y="7" width="7" height="10" rx="2" fill="#F2E6D3" stroke="#2A1B12" stroke-width="1.3"/><path d="M18 9h4M18 15h4" stroke="#2A1B12" stroke-width="2"/></svg>',
    R: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h11a5 5 0 0 1 5 5v7h-6v-6H3z" fill="#7FA0A8" stroke="#2A1B12" stroke-width="1.3" stroke-linejoin="round"/><rect x="2" y="7" width="4" height="10" rx="1" fill="#5E7A82" stroke="#2A1B12" stroke-width="1.2"/></svg>',
    W: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#A8D14F" stroke="#2A1B12" stroke-width="1.3"/><text x="12" y="16.5" text-anchor="middle" font-size="12" font-weight="800" fill="#2A1B12">?</text></svg>',
    lp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 C4 15 2 11 2 8 a5 5 0 0 1 10-1 a5 5 0 0 1 10 1 c0 3-2 7-10 13z" fill="#E0483A" stroke="#2A1B12" stroke-width="1.4"/></svg>',
    barr: '<svg viewBox="0 0 60 18" aria-hidden="true"><rect x="2" y="3" width="56" height="9" rx="2" fill="#C9A06A" stroke="#2A1B12" stroke-width="1.6"/><path d="M8 3l8 9M22 3l8 9M36 3l8 9M50 3l6 7" stroke="#E0483A" stroke-width="3"/><path d="M8 12v5M52 12v5" stroke="#2A1B12" stroke-width="2"/></svg>'
  };
  /* Kartensymbole nach Kartentyp oder Karte */
  var CARDART = {
    schatz: '<circle cx="50" cy="56" r="22" fill="#E8B93A" ' + S + '/><circle cx="50" cy="56" r="11" fill="#C9962A" ' + S + '/><circle cx="34" cy="34" r="12" fill="#E8B93A" ' + S + '/>',
    waffe: '<path d="M22 78 L60 40" stroke="#9AA3A8" stroke-width="12" stroke-linecap="round"/><path d="M22 78 L60 40" ' + S + ' fill="none"/><path d="M54 30 C64 18 82 20 80 32 C78 42 66 44 60 40 Z" fill="#7FA0A8" ' + S + '/><path d="M66 70 l6 -12 l6 12 l-6 12z" fill="#E0483A" ' + S + '/>',
    werkzeug: '<circle cx="46" cy="54" r="22" fill="#9AA3A8" ' + S + '/><circle cx="46" cy="54" r="9" fill="#33281F" ' + S + '/><path d="M64 70 L82 82 L84 66 Z" fill="#9AA3A8" ' + S + '/>',
    artefakt: '<rect x="26" y="30" width="48" height="44" rx="6" fill="#7A5BB5" ' + S + '/><circle cx="50" cy="52" r="10" fill="#A8D14F" ' + S + '/><path d="M40 30 L44 18 L56 18 L60 30" fill="none" ' + S + '/>',
    gadget: '<rect x="24" y="34" width="52" height="36" rx="8" fill="#3E9E8C" ' + S + '/><circle cx="38" cy="52" r="7" fill="#F2E6D3" ' + S + '/><circle cx="62" cy="52" r="7" fill="#F2E6D3" ' + S + '/><path d="M50 34 L50 18" ' + S + '/><circle cx="50" cy="16" r="4" fill="#E0483A" ' + S + '/><path d="M30 70 L26 82 M70 70 L74 82" ' + S + '/>',
    gerumpel: '<path d="M22 72 L34 40 L52 46 L58 30 L78 38 L72 74 Z" fill="#7A6A58" ' + S + '/><circle cx="42" cy="58" r="6" fill="#9AA3A8" ' + S + '/><path d="M60 50 L70 62" ' + S + '/>'
  };
  function cardArt(d) { return svg('<rect width="100" height="100" fill="none"/>' + (CARDART[d.t] || CARDART.werkzeug)); }
  function hochglanz() {
    return '<svg viewBox="0 0 400 60" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="pbsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F3B36B"/><stop offset="1" stop-color="#A4507A"/></linearGradient></defs><rect width="400" height="60" fill="url(#pbsky)"/>' +
      '<ellipse cx="200" cy="34" rx="120" ry="12" fill="#E8E2F0" stroke="' + O + '" stroke-width="2"/>' +
      '<path d="M120 32 C120 12 150 10 160 22 C164 6 196 2 206 18 C214 4 246 8 250 24 C262 14 282 22 280 32 Z" fill="#FFFFFF" stroke="' + O + '" stroke-width="2"/>' +
      '<rect x="185" y="6" width="10" height="24" fill="#F4F2F8" stroke="' + O + '" stroke-width="2"/><circle cx="190" cy="5" r="3" fill="#E8B93A" stroke="' + O + '" stroke-width="1.5"/>' +
      '<path d="M150 44 L146 60 M200 46 L200 60 M250 44 L254 60" stroke="' + O + '" stroke-width="5"/><path d="M150 44 L146 60 M200 46 L200 60 M250 44 L254 60" stroke="#9AA3A8" stroke-width="3"/>' +
      '<g fill="' + O + '" opacity=".5"><rect x="40" y="40" width="10" height="7" transform="rotate(20 45 43)"/><circle cx="330" cy="46" r="5"/><rect x="350" y="20" width="8" height="12" transform="rotate(-25 354 26)"/></g></svg>';
  }
  /* ---------- Version 2: KAI, Hilfskräfte, Ereignisse, Tableaus, Würfel ---------- */
  VIL.kai = function () {
    return bg('#BFF3F0', '#1E4F5A') +
      '<ellipse cx="50" cy="70" rx="40" ry="18" fill="#2A3A44" ' + S + '/>' +
      '<ellipse cx="50" cy="62" rx="40" ry="18" fill="#DDE7EA" ' + S + '/>' +
      '<path d="M18 62 C18 40 82 40 82 62" fill="#9BE3E0" ' + S + '/>' +
      '<rect x="30" y="44" width="40" height="14" rx="7" fill="#123038" ' + S + '/>' +
      '<rect x="36" y="48" width="9" height="6" rx="2" fill="#7FF3E8"/><rect x="55" y="48" width="9" height="6" rx="2" fill="#7FF3E8"/>' +
      '<path d="M44 66 C48 69 52 69 56 66" fill="none" stroke="#1E4F5A" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M8 78 L22 72 M92 78 L78 72" ' + S + '/><circle cx="10" cy="80" r="5" fill="#9AA3A8" ' + S + '/><circle cx="90" cy="80" r="5" fill="#9AA3A8" ' + S + '/>' +
      '<path d="M50 30 L50 18" ' + S + '/><circle cx="50" cy="15" r="4" fill="#E0483A" ' + S + '/>' +
      '<g opacity=".6" fill="' + O + '"><circle cx="20" cy="92" r="2"/><circle cx="30" cy="95" r="1.5"/><circle cx="72" cy="94" r="2"/></g>';
  };
  /* Hilfskräfte: kleine Marken ohne Hintergrund */
  var HK = {
    klemmbrett: '<rect x="28" y="26" width="44" height="46" rx="6" fill="#9AA3A8" ' + S + '/><rect x="36" y="34" width="28" height="14" rx="2" fill="#20303A" ' + S + '/><rect x="40" y="38" width="6" height="5" fill="#7FE0A0"/><rect x="54" y="38" width="6" height="5" fill="#7FE0A0"/><rect x="34" y="72" width="32" height="10" rx="3" fill="#C63D35" ' + S + '/><path d="M42 82 L42 90 L58 90 L58 82" fill="#5A4636" ' + S + '/>',
    blitzblank: '<ellipse cx="50" cy="56" rx="30" ry="12" fill="#F4F7F8" ' + S + '/><path d="M20 54 L10 44 M80 54 L90 44" ' + S + '/><ellipse cx="10" cy="42" rx="9" ry="3" fill="#7FC4D8" ' + S + '/><ellipse cx="90" cy="42" rx="9" ry="3" fill="#7FC4D8" ' + S + '/><circle cx="50" cy="52" r="6" fill="#7FC4D8" ' + S + '/><g fill="#C7EEF7"><circle cx="40" cy="74" r="3"/><circle cx="52" cy="80" r="2.5"/><circle cx="62" cy="74" r="2"/></g>',
    pfennigfuchs: '<path d="M30 92 C30 70 38 62 50 62 C62 62 70 70 70 92 Z" fill="#3A3A44" ' + S + '/><path d="M36 44 C36 30 64 30 64 44 L62 56 C60 64 40 64 38 56 Z" fill="' + SK + '" ' + S + '/><rect x="38" y="16" width="24" height="16" rx="2" fill="#2A2A30" ' + S + '/><path d="M32 32 L68 32" ' + S + '/><circle cx="44" cy="46" r="2.4" fill="' + O + '"/><circle cx="56" cy="46" r="2.4" fill="' + O + '"/><rect x="62" y="70" width="18" height="12" rx="2" fill="#E8B93A" ' + S + '/><path d="M66 76 L76 76" stroke="' + O + '" stroke-width="2"/>',
    paragraf: '<rect x="30" y="38" width="40" height="28" rx="10" fill="#4F6FA8" ' + S + '/><path d="M28 38 C28 26 72 26 72 38 Z" fill="#1E2E52" ' + S + '/><circle cx="50" cy="50" r="7" fill="#FFF3D6" ' + S + '/><circle cx="50" cy="50" r="3" fill="#E0483A"/><path d="M14 46 L30 48 M86 46 L70 48" ' + S + '/><ellipse cx="14" cy="44" rx="9" ry="3" fill="#9AA3A8" ' + S + '/><ellipse cx="86" cy="44" rx="9" ry="3" fill="#9AA3A8" ' + S + '/><rect x="40" y="70" width="20" height="14" fill="#FFF3D6" ' + S + '/><path d="M44 75 L56 75 M44 79 L52 79" stroke="' + O + '" stroke-width="1.5"/>',
    berta: '<rect x="18" y="66" width="64" height="16" rx="8" fill="#3A3A44" ' + S + '/><rect x="28" y="40" width="40" height="28" rx="5" fill="#E0A526" ' + S + '/><rect x="44" y="28" width="20" height="16" rx="3" fill="#E0A526" ' + S + '/><rect x="48" y="31" width="12" height="9" fill="#BFE6F2" ' + S + '/><path d="M10 56 L24 52 L24 78 L10 82 Z" fill="#9AA3A8" ' + S + '/><circle cx="40" cy="52" r="4" fill="#FFF3D6" ' + S + '/><circle cx="56" cy="52" r="4" fill="#FFF3D6" ' + S + '/>',
    mampfred: '<path d="M22 70 C22 46 38 38 52 40 C70 42 80 54 78 70 C76 84 26 86 22 70 Z" fill="#8FB35A" ' + S + '/><path d="M30 60 C40 64 60 64 70 60" fill="none" ' + S + '/><circle cx="40" cy="50" r="5" fill="#E8F27A" ' + S + '/><circle cx="60" cy="50" r="5" fill="#E8F27A" ' + S + '/><circle cx="41" cy="51" r="2" fill="' + O + '"/><circle cx="61" cy="51" r="2" fill="' + O + '"/><path d="M38 68 L44 74 L50 68 L56 74 L62 68" fill="none" ' + S + '/><rect x="60" y="74" width="10" height="12" rx="2" fill="#7BC27E" ' + S + '/>',
    oberbaurat: '<path d="M28 92 C28 72 38 64 50 64 C62 64 72 72 72 92 Z" fill="#5A4E7A" ' + S + '/><path d="M46 64 L50 82 L54 64" fill="#E8B93A" ' + S + '/><path d="M36 40 C36 26 64 26 64 40 L64 50 C64 60 58 64 50 64 C42 64 36 60 36 50 Z" fill="' + SK + '" ' + S + '/><path d="M34 34 C34 22 66 22 66 34 L66 36 L34 36 Z" fill="#3A3A44" ' + S + '/><rect x="38" y="42" width="9" height="6" rx="2" fill="#E8B93A" ' + S + '/><rect x="53" y="42" width="9" height="6" rx="2" fill="#E8B93A" ' + S + '/><rect x="66" y="66" width="22" height="16" rx="2" fill="#F4F2F8" ' + S + '/><path d="M70 72 L84 72 M70 77 L80 77" stroke="#7A5BB5" stroke-width="2"/>',
    kai: '<ellipse cx="50" cy="66" rx="34" ry="14" fill="#2A3A44" ' + S + '/><ellipse cx="50" cy="60" rx="34" ry="14" fill="#DDE7EA" ' + S + '/><rect x="34" y="52" width="32" height="10" rx="5" fill="#123038" ' + S + '/><rect x="39" y="55" width="7" height="4" rx="1.5" fill="#7FF3E8"/><rect x="54" y="55" width="7" height="4" rx="1.5" fill="#7FF3E8"/><path d="M14 74 L24 68 M86 74 L76 68" ' + S + '/>'
  };
  function hkArt(v, label) { return svg(HK[v] || HK.klemmbrett, label); }
  /* Ereignisse: kleine Szenen für Abwurfkarten, die keinen Bösewicht und kein Gebäude zeigen */
  var EV = {
    gross: function () { return bg('#F3B36B', '#8E3618') + '<ellipse cx="50" cy="18" rx="34" ry="8" fill="#E8E2F0" ' + S + '/><path d="M30 26 L26 40 M50 26 L50 42 M70 26 L74 40" ' + S + '/><rect x="18" y="50" width="16" height="14" rx="2" fill="#9AA3A8" ' + S + ' transform="rotate(-18 26 57)"/><circle cx="56" cy="56" r="9" fill="#7BC27E" ' + S + '/><rect x="64" y="42" width="18" height="10" rx="2" fill="#C8562E" ' + S + ' transform="rotate(24 73 47)"/><path d="M8 96 L20 78 L34 86 L48 72 L62 84 L78 70 L92 96 Z" fill="#5A4636" ' + S + '/>'; },
    mahn: function () { return bg('#F2E6D3', '#8E3618') + '<rect x="18" y="26" width="64" height="48" rx="4" fill="#FFF9EE" ' + S + '/><path d="M18 30 L50 54 L82 30" fill="none" ' + S + '/><circle cx="66" cy="66" r="12" fill="#C63D35" ' + S + '/><text x="66" y="71" text-anchor="middle" font-size="13" font-weight="800" fill="#FFF3D6" font-family="Arial Black,Arial,sans-serif">!</text><path d="M26 66 L46 66 M26 72 L40 72" stroke="' + O + '" stroke-width="2"/>'; },
    mittag: function () { return bg('#FFE7A8', '#A4741E') + '<path d="M30 46 L34 80 L58 80 L62 46 Z" fill="#F4F2F8" ' + S + '/><path d="M62 52 C74 52 74 68 60 68" fill="none" ' + S + '/><path d="M40 36 C36 30 44 26 40 20 M50 36 C46 30 54 26 50 20" fill="none" stroke="#9AA3A8" stroke-width="3" stroke-linecap="round"/><path d="M14 84 L86 84" ' + S + '/><path d="M66 74 C70 66 86 66 88 74 Z" fill="#E0A526" ' + S + '/>'; },
    uhr: function () { return bg('#C7D9F2', '#2E3F6A') + '<rect x="24" y="14" width="52" height="72" rx="8" fill="#9AA3A8" ' + S + '/><circle cx="50" cy="40" r="18" fill="#FFF9EE" ' + S + '/><path d="M50 40 L50 28 M50 40 L60 46" ' + S + '/><rect x="34" y="64" width="32" height="16" rx="2" fill="#20303A" ' + S + '/><rect x="42" y="56" width="16" height="26" rx="1" fill="#F2E6D3" ' + S + '/><path d="M46 62 L54 62 M46 67 L54 67" stroke="#C63D35" stroke-width="2"/>'; },
    vormarsch: function () { return bg('#F2C863', '#6A4A0E') + '<path d="M10 90 L40 40 L60 40 L90 90 Z" fill="#5A4636" ' + S + '/><path d="M50 44 L50 54 M50 62 L50 72 M50 80 L50 90" stroke="#F2E6D3" stroke-width="4"/><rect x="62" y="16" width="26" height="18" rx="2" fill="#E0483A" ' + S + '/><path d="M68 25 L82 25 M78 20 L82 25 L78 30" ' + S + ' fill="none"/><path d="M74 34 L74 52" ' + S + '/><path d="M16 30 L28 30 L26 40 L18 40 Z" fill="#3A3A44" ' + S + '/>'; },
    hk: function (v) { return bg('#D9D1C4', '#4B3A2C') + '<g transform="translate(0 4)">' + (HK[v] || HK.klemmbrett) + '</g>'; },
    panne: function () { return bg('#B9C4CC', '#3B4650') + '<path d="M20 76 L56 40" stroke="#9AA3A8" stroke-width="12" stroke-linecap="round"/><path d="M20 76 L56 40" ' + S + ' fill="none"/><path d="M50 30 C58 18 78 22 76 34 L68 34 L64 44 C58 46 52 40 50 30 Z" fill="#7FA0A8" ' + S + '/><path d="M60 70 C62 62 72 62 74 70 C76 80 58 80 60 70 Z" fill="#5FB3B3" ' + S + '/><path d="M67 56 L67 62" stroke="#5FB3B3" stroke-width="3"/>'; },
    gluecksrad: function () { var segs = ''; for (var i = 0; i < 6; i++) { var a0 = i * 60 * Math.PI / 180, a1 = (i + 1) * 60 * Math.PI / 180; segs += '<path d="M50 50 L' + (50 + 30 * Math.cos(a0)).toFixed(1) + ' ' + (50 + 30 * Math.sin(a0)).toFixed(1) + ' A30 30 0 0 1 ' + (50 + 30 * Math.cos(a1)).toFixed(1) + ' ' + (50 + 30 * Math.sin(a1)).toFixed(1) + ' Z" fill="' + ['#E0483A', '#F2C95A', '#5FB3B3', '#E0702F', '#A8D14F', '#7A5BB5'][i] + '" stroke="' + O + '" stroke-width="2"/>'; } return bg('#F2E6D3', '#7A3A22') + segs + '<circle cx="50" cy="50" r="5" fill="#2A1B12"/><path d="M50 12 L44 4 L56 4 Z" fill="#2A1B12"/>'; },
    lotto: function () { return bg('#C9E4F2', '#2C5A7A') + '<circle cx="50" cy="46" r="26" fill="#E8F4FA" ' + S + ' opacity=".9"/><circle cx="40" cy="44" r="8" fill="#E0483A" ' + S + '/><circle cx="58" cy="38" r="8" fill="#F2C95A" ' + S + '/><circle cx="56" cy="56" r="8" fill="#A8D14F" ' + S + '/><rect x="38" y="72" width="24" height="16" rx="3" fill="#9AA3A8" ' + S + '/>'; },
    feierabend: function () { return '<rect width="100" height="100" rx="12" fill="#1E2A44"/><circle cx="78" cy="18" r="8" fill="#F2E6D3"/><g fill="#F2E6D3" opacity=".8"><circle cx="20" cy="14" r="1.2"/><circle cx="40" cy="24" r="1"/><circle cx="60" cy="10" r="1.2"/></g><rect x="14" y="44" width="72" height="44" fill="#6B4A2E" ' + S + '/><path d="M8 46 L50 22 L92 46" fill="#8E3618" ' + S + '/><rect x="42" y="62" width="16" height="26" fill="#3A2416" ' + S + '/><rect x="20" y="54" width="14" height="12" fill="#F2C95A" ' + S + '/><rect x="66" y="54" width="14" height="12" fill="#F2C95A" ' + S + '/><path d="M60 44 C58 36 70 36 68 44 Z" fill="#F2C95A" ' + S + '/>'; },
    akt: function () { return EV.feierabend(); }
  };
  function evArt(art, label) {
    if (!art) return '';
    if (art.t === 'vil' || art.t === 'amt') return svg((VIL[art.v] ? VIL[art.v]() : '') + (art.t === 'amt' ? '<g transform="translate(66 66)"><rect width="30" height="30" rx="6" fill="#FFF9EE" ' + S + '/><path d="M7 9 L23 9 M7 15 L23 15 M7 21 L17 21" stroke="' + O + '" stroke-width="2"/></g>' : ''), label);
    if (art.t === 'lane') return '<svg viewBox="0 0 60 40" aria-hidden="true">' + BLD[art.l].replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>';
    if (art.t === 'hk') return svg(EV.hk(art.v), label);
    if (art.t === 'panne') return svg(art.p === 'gluecksrad' ? EV.gluecksrad() : art.p === 'lotto' ? EV.lotto() : EV.panne(), label);
    if (EV[art.t]) return svg(EV[art.t](), label);
    return '';
  }
  /* Tableaus: Kopfbilder in den Materialien der Helden */
  var TAB = {
    knorz: '<rect width="120" height="60" rx="8" fill="#7A3A22"/><g fill="#C9A06A" opacity=".7"><circle cx="8" cy="8" r="2.4"/><circle cx="112" cy="8" r="2.4"/><circle cx="8" cy="52" r="2.4"/><circle cx="112" cy="52" r="2.4"/></g><path d="M16 46 L104 46" stroke="#5A4636" stroke-width="10" stroke-linecap="round"/><ellipse cx="44" cy="46" rx="9" ry="4" fill="#2A1B12"/><ellipse cx="78" cy="46" rx="9" ry="4" fill="#2A1B12"/><path d="M70 10 L86 30" stroke="#9AA3A8" stroke-width="5" stroke-linecap="round"/><path d="M84 28 L94 26 L96 36 L86 38 Z" fill="#9AA3A8" ' + S + '/><path d="M66 6 L74 14" ' + S + '/>',
    mira: '<rect width="120" height="60" rx="8" fill="#5A4636"/><g fill="#3A2C21">' + (function () { var d = ''; for (var y = 8; y < 34; y += 8) for (var x = 8; x < 116; x += 10) d += '<circle cx="' + x + '" cy="' + y + '" r="1.6"/>'; return d; })() + '</g><rect x="6" y="38" width="108" height="16" rx="3" fill="#C9A06A" ' + S + '/><circle cx="96" cy="22" r="13" fill="#F2E6D3" ' + S + '/><path d="M96 22 L104 16" stroke="#E0483A" stroke-width="3" stroke-linecap="round"/><path d="M86 28 A12 12 0 0 1 106 28" fill="none" stroke="#A8D14F" stroke-width="3"/>',
    fiete: '<rect width="120" height="60" rx="8" fill="#E8B93A"/><g fill="none" stroke="#A4741E" stroke-width="3"><rect x="10" y="10" width="100" height="40" rx="4"/><path d="M43 10 L43 50 M77 10 L77 50 M10 30 L110 30"/></g><rect x="50" y="2" width="20" height="8" rx="3" fill="#A4741E"/>',
    frieda: '<rect width="120" height="60" rx="8" fill="#3A3A44"/><rect x="8" y="8" width="70" height="26" rx="4" fill="#20303A" ' + S + '/><path d="M14 28 L72 28" stroke="#7FE0A0" stroke-width="1.5"/><path d="M18 28 L18 22 M30 28 L30 24 M42 28 L42 20 M54 28 L54 24 M66 28 L66 22" stroke="#7FE0A0" stroke-width="1.5"/><circle cx="96" cy="22" r="12" fill="#9AA3A8" ' + S + '/><path d="M96 22 L102 14" ' + S + '/><path d="M90 46 L90 58 M100 40 L100 58" stroke="#9AA3A8" stroke-width="3"/><circle cx="100" cy="38" r="3" fill="#E0483A"/><rect x="8" y="40" width="70" height="12" rx="3" fill="#7A5BB5" ' + S + '/>'
  };
  function tabArt(id) { return '<svg viewBox="0 0 120 60" aria-hidden="true" preserveAspectRatio="xMidYMid slice">' + (TAB[id] || '') + '</svg>'; }
  /* Würfel und Becher (eine verbeulte Blechdose) */
  function pipsOf(v) { return { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v] || []; }
  function die(v, label) {
    var p = pipsOf(v).map(function (q) { return '<circle cx="' + (50 + q[0] * 20) + '" cy="' + (50 + q[1] * 20) + '" r="8" fill="' + O + '"/>'; }).join('');
    return '<svg viewBox="0 0 100 100" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + '><rect x="10" y="14" width="80" height="80" rx="16" fill="#C9A06A" opacity=".5"/><rect x="6" y="6" width="80" height="80" rx="16" fill="#FFF9EE" stroke="' + O + '" stroke-width="4"/>' + '<g transform="translate(-4 -4)">' + p + '</g></svg>';
  }
  function becher() { return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M24 20 L76 20 L70 92 L30 92 Z" fill="#9AA3A8" ' + S + '/><ellipse cx="50" cy="20" rx="26" ry="7" fill="#5E7A82" ' + S + '/><path d="M28 42 L72 42 M27 58 L73 58" stroke="#6E7A86" stroke-width="3"/><path d="M40 64 C44 70 40 76 46 80" fill="none" stroke="#6E7A86" stroke-width="2"/><rect x="34" y="46" width="32" height="10" fill="#E0483A" ' + S + '/></svg>'; }
  ICON.loch = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="14" rx="10" ry="5" fill="#2A1B12" stroke="#5A4636" stroke-width="1.6"/><path d="M4 12 L7 9 M20 12 L17 9" stroke="#7A6A58" stroke-width="1.6"/></svg>';
  ICON.funk = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 13 L12 22" stroke="#2A1B12" stroke-width="2"/><circle cx="12" cy="11" r="3" fill="#E0483A" stroke="#2A1B12" stroke-width="1.4"/><path d="M6 6 A8 8 0 0 0 6 16 M18 6 A8 8 0 0 1 18 16" fill="none" stroke="#A98BDB" stroke-width="2"/></svg>';
  ICON.kiste = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="7" width="20" height="13" rx="2" fill="#E8B93A" stroke="#2A1B12" stroke-width="1.4"/><path d="M8 7 L8 20 M16 7 L16 20 M2 13 L22 13" stroke="#A4741E" stroke-width="1.4"/></svg>';
  ICON.hk = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="12" height="12" rx="3" fill="#9AA3A8" stroke="#2A1B12" stroke-width="1.4"/><circle cx="10" cy="11" r="1.6" fill="#2A1B12"/><circle cx="14" cy="11" r="1.6" fill="#2A1B12"/><path d="M8 20 L10 17 M16 20 L14 17" stroke="#2A1B12" stroke-width="1.6"/></svg>';
  ICON.uhr = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="3" fill="#9AA3A8" stroke="#2A1B12" stroke-width="1.4"/><circle cx="12" cy="9" r="5" fill="#FFF9EE" stroke="#2A1B12" stroke-width="1.2"/><path d="M12 9 L12 6 M12 9 L14.5 10.5" stroke="#2A1B12" stroke-width="1.4"/><rect x="8" y="16" width="8" height="4" fill="#20303A"/></svg>';
  ICON.job = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="19" rx="2" fill="#FFF9EE" stroke="#2A1B12" stroke-width="1.4"/><path d="M8 9 L16 9 M8 13 L16 13 M8 17 L13 17" stroke="#2A1B12" stroke-width="1.4"/><rect x="8" y="1" width="8" height="4" rx="1" fill="#9AA3A8" stroke="#2A1B12" stroke-width="1.2"/></svg>';
  ICON.dr = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="12" height="16" rx="2" fill="#C9A06A" stroke="#2A1B12" stroke-width="1.4" transform="rotate(10 13 11)"/><rect x="4" y="5" width="12" height="16" rx="2" fill="#F2E6D3" stroke="#2A1B12" stroke-width="1.4"/><path d="M10 9 L10 17 M6 13 L14 13" stroke="#3E9E8C" stroke-width="2.2"/></svg>';
  ICON.rep = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 L13 11" stroke="#2A1B12" stroke-width="5" stroke-linecap="round"/><path d="M4 20 L13 11" stroke="#9AA3A8" stroke-width="2.6" stroke-linecap="round"/><path d="M12 6 C12 3 16 1 19 3 L16 6 L18 8 L21 5 C23 8 21 12 18 12 L14 12 Z" fill="#9AA3A8" stroke="#2A1B12" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  ICON.wurf = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="#FFF9EE" stroke="#2A1B12" stroke-width="1.6"/><circle cx="8" cy="8" r="1.8" fill="#2A1B12"/><circle cx="12" cy="12" r="1.8" fill="#2A1B12"/><circle cx="16" cy="16" r="1.8" fill="#2A1B12"/></svg>';
  ICON.berg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21 L8 9 L11 13 L15 5 L22 21 Z" fill="#8A6A4E" stroke="#2A1B12" stroke-width="1.5" stroke-linejoin="round"/><rect x="9" y="15" width="4" height="3" fill="#C8562E"/><circle cx="16" cy="16" r="1.6" fill="#9AA3A8"/></svg>';
  ICON.werk = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="14" width="20" height="5" rx="1" fill="#C9A06A" stroke="#2A1B12" stroke-width="1.4"/><path d="M5 19 L5 23 M19 19 L19 23" stroke="#2A1B12" stroke-width="2"/><path d="M6 13 L12 5" stroke="#2A1B12" stroke-width="3.4" stroke-linecap="round"/><path d="M6 13 L12 5" stroke="#9AA3A8" stroke-width="1.6" stroke-linecap="round"/><circle cx="17" cy="9" r="3.4" fill="#C9A06A" stroke="#2A1B12" stroke-width="1.4"/><circle cx="17" cy="9" r="1.2" fill="#2A1B12"/></svg>';
  CARDART.bescheid = '<rect x="26" y="22" width="48" height="58" rx="3" fill="#FFF9EE" ' + S + '/><path d="M34 34 L66 34 M34 42 L66 42 M34 50 L56 50" stroke="' + O + '" stroke-width="2.5"/><circle cx="60" cy="66" r="10" fill="none" stroke="#C63D35" stroke-width="4"/><path d="M54 66 L66 66" stroke="#C63D35" stroke-width="3"/>';
  /* Rosi Rostig, Wirtin im Rostigen Eimer: führt durch die Einweisung */
  function coach() {
    return svg(bg('#F6C27A', '#8E3618') + junkBits() +
      '<path d="M12 100 C12 76 26 68 50 68 C74 68 88 76 88 100 Z" fill="#3E9E8C" ' + S + '/><path d="M32 74 L32 100 L68 100 L68 74 C60 80 40 80 32 74 Z" fill="#F2E6D3" ' + S + '/><path d="M42 84 L58 84" stroke="#C63D35" stroke-width="3"/>' +
      '<rect x="44" y="58" width="12" height="12" fill="' + SK2 + '" ' + S + '/>' +
      '<path d="M22 34 C14 26 20 12 32 14 C36 4 64 4 68 14 C80 12 86 26 78 34 C84 42 78 52 70 50 L30 50 C22 52 16 42 22 34 Z" fill="#C8562E" ' + S + '/>' +
      '<path d="M30 38 C30 24 70 24 70 38 L70 50 C70 62 62 68 50 68 C38 68 30 62 30 50 Z" fill="' + SK + '" ' + S + '/>' +
      '<path d="M30 34 C36 24 50 22 60 28 C64 30 68 32 70 36 L70 30 C64 20 40 18 30 30 Z" fill="#C8562E" ' + S + '/>' +
      '<path d="M62 8 L78 -2 L82 4 L68 12 Z" fill="#9AA3A8" ' + S + '/><circle cx="62" cy="10" r="5" fill="#9AA3A8" ' + S + '/>' +
      '<circle cx="41" cy="44" r="2.6" fill="' + O + '"/><circle cx="59" cy="44" r="2.6" fill="' + O + '"/><path d="M36 38 L46 37 M54 37 L64 38" ' + S + '/>' +
      '<path d="M40 55 C46 61 54 61 60 55" fill="#fff" ' + S + '/><circle cx="35" cy="52" r="3" fill="#E0702F" opacity=".45"/><circle cx="65" cy="52" r="3" fill="#E0702F" opacity=".45"/>' +
      '<rect x="72" y="70" width="18" height="22" rx="3" fill="#F2C95A" ' + S + '/><path d="M90 74 C98 74 98 88 90 88" fill="none" ' + S + '/><path d="M72 72 C74 64 88 64 90 72 Z" fill="#FFF9EE" ' + S + '/>', 'Rosi Rostig');
  }
  /* Kartenrücken im Hochformat (70 × 100): Heldendeck, Schrottberg, Abwurfdeck aus Hochglanz */
  var BACK = {
    held: '<rect width="70" height="100" rx="6" fill="#C8562E"/><path d="M-10 20 L20 -10 M-10 40 L40 -10 M-10 60 L60 -10 M-10 80 L80 -10 M-10 100 L80 10 M0 110 L80 30 M20 110 L80 50 M40 110 L80 70 M60 110 L80 90" stroke="#B04A26" stroke-width="7"/>' +
      '<rect x="4" y="4" width="62" height="92" rx="4" fill="none" stroke="#FFE7C2" stroke-width="1.6" opacity=".7"/><circle cx="35" cy="50" r="19" fill="#E8B93A" ' + S + '/><path d="M35 31 L37.5 34 L41 31.8 L42 35.6 L46 34.8 L45.6 38.8 L49.4 39.8 L47.6 43.2 L50.8 45.6 L47.8 48 L49.8 51.6" fill="none" stroke="' + O + '" stroke-width="1.4" opacity=".5"/>' +
      '<text x="35" y="56" text-anchor="middle" font-size="16" font-family="Rammetto One,Arial Black,sans-serif" fill="' + O + '">HH</text>',
    berg: '<rect width="70" height="100" rx="6" fill="#5A4636"/><path d="M0 100 L0 62 L12 52 L20 60 L30 44 L40 56 L50 40 L60 54 L70 48 L70 100 Z" fill="#7A6A58" ' + S + '/>' +
      '<rect x="14" y="64" width="12" height="10" fill="#9AA3A8" ' + S + '/><circle cx="48" cy="72" r="7" fill="#2E2622" ' + S + '/><rect x="32" y="78" width="14" height="8" fill="#C8562E" ' + S + '/>' +
      '<rect x="4" y="4" width="62" height="92" rx="4" fill="none" stroke="#E8B93A" stroke-width="1.6" opacity=".6"/><text x="35" y="28" text-anchor="middle" font-size="8" font-weight="800" font-family="Arial Black,Arial,sans-serif" fill="#E8B93A" letter-spacing=".5">SCHROTT</text><text x="35" y="38" text-anchor="middle" font-size="8" font-weight="800" font-family="Arial Black,Arial,sans-serif" fill="#E8B93A">BERG</text>',
    ab: '<rect width="70" height="100" rx="6" fill="#F4F2F8"/><rect x="4" y="4" width="62" height="92" rx="4" fill="none" stroke="#E8B93A" stroke-width="2.4"/><rect x="8" y="8" width="54" height="84" rx="3" fill="none" stroke="#B8B0D0" stroke-width="1"/>' +
      '<ellipse cx="35" cy="56" rx="22" ry="6" fill="#E8E2F0" ' + S + '/><path d="M15 54 C16 40 26 40 30 46 C32 34 44 34 46 44 C50 38 56 42 55 54 Z" fill="#fff" ' + S + '/><path d="M24 62 L20 76 M46 62 L50 76" ' + S + '/>' +
      '<text x="35" y="26" text-anchor="middle" font-size="7.5" font-weight="800" font-family="Arial Black,Arial,sans-serif" fill="#7A5BB5" letter-spacing=".4">HOCHGLANZ</text>'
  };
  function back(k) { return '<svg viewBox="0 0 70 100" aria-hidden="true" focusable="false" preserveAspectRatio="none">' + (BACK[k] || BACK.held) + '</svg>'; }
  return {
    coach: coach, back: back,
    hero: function (id, label) { return svg(HERO[id] ? HERO[id]() : '', label); },
    vil: function (id, label) { return svg(VIL[id] ? VIL[id]() : '', label); },
    bld: function (l) { return BLD[l]; }, icon: function (k) { return ICON[k] || ''; }, cardArt: cardArt, hochglanz: hochglanz,
    hk: hkArt, ev: evArt, tab: tabArt, die: die, becher: becher
  };
})();
/* ---------------- Haldenhelden · Spielbrett „Schrottstadt Rostbeule“ ----------------
   Eine Szene im Stil der übrigen Zeichnungen (dicke Konturen, warme Rost- und Abendfarben):
   Unten mittig liegt die Stadt als Halbkreis mit drei Bezirken, darauf laufen zwei schräge Zufahrten und eine gerade.
   Oben schwebt Hochglanz, links hängt die Stechuhr des Ordnungsamts, rechts der Müllschacht mit dem Abwurfdeck.
   GEO liefert die Koordinaten (viewBox 1000 × 620), damit die Oberfläche Felder und Marken genau darauf setzen kann. */
var PBG = (function () {
  var W = 1000, H = 620, CX = 500, CY = 640;
  var ANG = { W: 135, H: 90, O: 45 };
  var R = { gate: 262, barr: 284, f: [0, 312, 386, 460, 534], end: 576, dist: { W: 176, H: 180, O: 176 } };
  var DA = { W: 150, H: 90, O: 30 };
  function pt(a, r) { var t = a * Math.PI / 180; return [CX + r * Math.cos(t), CY - r * Math.sin(t)]; }
  function lanePt(l, r) { return pt(ANG[l], r); }
  function field(l, f) { return lanePt(l, R.f[f]); }
  function dist(l) { return pt(DA[l], R.dist[l]); }
  function pc(p) { return { x: p[0] / W * 100, y: p[1] / H * 100 }; }
  return { W: W, H: H, ANG: ANG, R: R, pt: pt, lanePt: lanePt, field: field, dist: dist, pc: pc, clock: [236, 118], chute: [772, 112] };
})();

PBA.scene = (function () {
  var O = '#2A1B12', cache = null;
  var S2 = 'stroke="' + O + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  var S1 = 'stroke="' + O + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  function f(n) { return Math.round(n * 10) / 10; }
  function tire(x, y, r, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')"><ellipse rx="' + r + '" ry="' + f(r * 0.62) + '" fill="#2E2622" ' + S2 + '/><ellipse rx="' + f(r * 0.45) + '" ry="' + f(r * 0.26) + '" fill="#6B4A35" ' + S1 + '/><path d="M' + f(-r * 0.8) + ' ' + f(-r * 0.2) + ' L' + f(-r * 0.6) + ' ' + f(-r * 0.42) + ' M' + f(r * 0.5) + ' ' + f(-r * 0.46) + ' L' + f(r * 0.72) + ' ' + f(-r * 0.3) + '" stroke="#5A4A42" stroke-width="2"/></g>'; }
  function barrel(x, y, s, rot, c) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')"><rect x="-12" y="-16" width="24" height="32" rx="4" fill="' + (c || '#C8562E') + '" ' + S2 + '/><path d="M-12 -6 L12 -6 M-12 6 L12 6" ' + S1 + '/><ellipse cx="0" cy="-16" rx="12" ry="4" fill="#8E3618" ' + S1 + '/><path d="M-5 -2 l4 6 l4 -6" stroke="#F2C95A" stroke-width="2" fill="none"/></g>'; }
  function crate(x, y, s, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')"><rect x="-16" y="-14" width="32" height="28" fill="#A77B52" ' + S2 + '/><path d="M-16 -14 L16 14 M16 -14 L-16 14" stroke="#7A5634" stroke-width="3"/><rect x="-16" y="-14" width="32" height="28" fill="none" ' + S2 + '/></g>'; }
  function fridge(x, y, s, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')"><rect x="-14" y="-26" width="28" height="52" rx="5" fill="#DCE4E2" ' + S2 + '/><path d="M-14 -6 L14 -6" ' + S1 + '/><path d="M9 -20 L9 -12 M9 0 L9 14" stroke="' + O + '" stroke-width="3"/><circle cx="-6" cy="8" r="3" fill="#E0702F"/></g>'; }
  function tv(x, y, s, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')"><rect x="-18" y="-14" width="36" height="28" rx="5" fill="#7A6A58" ' + S2 + '/><rect x="-13" y="-9" width="22" height="18" rx="3" fill="#20303A" ' + S1 + '/><path d="M-9 -3 L5 -7 M-9 3 L1 1" stroke="#5FB3B3" stroke-width="1.6"/><circle cx="13" cy="-4" r="2" fill="' + O + '"/><circle cx="13" cy="4" r="2" fill="' + O + '"/><path d="M-6 -14 L-12 -24 M6 -14 L12 -24" ' + S1 + '/></g>'; }
  function pipe(x, y, len, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><rect x="0" y="-7" width="' + len + '" height="14" fill="#7FA0A8" ' + S2 + '/><rect x="-4" y="-10" width="8" height="20" rx="2" fill="#5E7A82" ' + S1 + '/><rect x="' + (len - 4) + '" y="-10" width="8" height="20" rx="2" fill="#5E7A82" ' + S1 + '/></g>'; }
  function steam(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="pb-steam" fill="#E9DCC8" opacity=".55"><circle cx="0" cy="0" r="9"/><circle cx="8" cy="-12" r="11"/><circle cx="-2" cy="-26" r="13"/><circle cx="10" cy="-42" r="10"/></g></g>'; }
  function lamp(x, y, h) { return '<g><path d="M' + x + ' ' + y + ' L' + x + ' ' + (y - h) + ' L' + (x + 16) + ' ' + (y - h) + '" fill="none" ' + S2 + '/><path d="M' + (x + 10) + ' ' + (y - h) + ' L' + (x + 22) + ' ' + (y - h) + ' L' + (x + 19) + ' ' + (y - h + 8) + ' L' + (x + 13) + ' ' + (y - h + 8) + ' Z" fill="#5A4636" ' + S1 + '/><circle cx="' + (x + 16) + '" cy="' + (y - h + 11) + '" r="4" fill="#FFE27A" stroke="' + O + '" stroke-width="1.5"/><circle cx="' + (x + 16) + '" cy="' + (y - h + 11) + '" r="14" fill="#FFE27A" opacity=".18"/></g>'; }
  function bulbs(x1, y1, x2, y2, n) {
    var mx = (x1 + x2) / 2, my = Math.max(y1, y2) + 18, out = '<path d="M' + x1 + ' ' + y1 + ' Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2 + '" fill="none" stroke="' + O + '" stroke-width="1.6"/>';
    var cols = ['#FFE27A', '#E0483A', '#A8D14F', '#5FB3B3', '#E0702F'];
    for (var i = 1; i < n; i++) { var t = i / n, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2, y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2; out += '<circle class="pb-bulb" style="animation-delay:' + (i * 0.37 % 2).toFixed(2) + 's" cx="' + f(x) + '" cy="' + f(y + 3) + '" r="3.4" fill="' + cols[i % cols.length] + '" stroke="' + O + '" stroke-width="1.2"/>'; }
    return out;
  }
  function laundry(x1, y1, x2, y2) {
    var out = '<path d="M' + x1 + ' ' + y1 + ' Q' + ((x1 + x2) / 2) + ' ' + (Math.max(y1, y2) + 12) + ' ' + x2 + ' ' + y2 + '" fill="none" stroke="' + O + '" stroke-width="1.6"/>';
    var cols = ['#E0483A', '#5FB3B3', '#F2C95A', '#A98BDB'];
    for (var i = 0; i < 4; i++) { var t = (i + 0.7) / 5, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + 9 * Math.sin(Math.PI * t); out += '<path d="M' + f(x - 7) + ' ' + f(y) + ' L' + f(x + 7) + ' ' + f(y) + ' L' + f(x + 9) + ' ' + f(y + 16) + ' L' + f(x - 9) + ' ' + f(y + 16) + ' Z" fill="' + cols[i] + '" ' + S1 + '/>'; }
    return out;
  }
  function dish(x, y, s, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')"><path d="M-22 -6 A24 24 0 0 0 22 -6 Z" fill="#DCE4E2" ' + S2 + '/><path d="M0 -6 L8 -24" ' + S1 + '/><circle cx="8" cy="-25" r="3" fill="#E0483A" ' + S1 + '/><path d="M0 8 L0 22 M-8 22 L8 22" ' + S2 + '/></g>'; }
  function crane(x, y) {
    return '<g><path d="M' + x + ' ' + y + ' L' + x + ' ' + (y - 150) + '" stroke="' + O + '" stroke-width="14"/><path d="M' + x + ' ' + y + ' L' + x + ' ' + (y - 150) + '" stroke="#E0A526" stroke-width="9"/>' +
      '<path d="M' + (x - 4) + ' ' + (y - 10) + ' L' + (x + 4) + ' ' + (y - 30) + ' M' + (x - 4) + ' ' + (y - 40) + ' L' + (x + 4) + ' ' + (y - 60) + ' M' + (x - 4) + ' ' + (y - 70) + ' L' + (x + 4) + ' ' + (y - 90) + ' M' + (x - 4) + ' ' + (y - 100) + ' L' + (x + 4) + ' ' + (y - 120) + '" stroke="#8E3618" stroke-width="2"/>' +
      '<path d="M' + (x - 30) + ' ' + (y - 146) + ' L' + (x + 120) + ' ' + (y - 160) + '" stroke="' + O + '" stroke-width="12" stroke-linecap="round"/><path d="M' + (x - 30) + ' ' + (y - 146) + ' L' + (x + 120) + ' ' + (y - 160) + '" stroke="#E0A526" stroke-width="7" stroke-linecap="round"/>' +
      '<rect x="' + (x - 46) + '" y="' + (y - 152) + '" width="22" height="18" fill="#5A4636" ' + S1 + '/><path d="M' + (x + 104) + ' ' + (y - 158) + ' L' + (x + 104) + ' ' + (y - 96) + '" stroke="' + O + '" stroke-width="2"/>' +
      '<path d="M' + (x + 94) + ' ' + (y - 96) + ' L' + (x + 114) + ' ' + (y - 96) + ' L' + (x + 110) + ' ' + (y - 82) + ' L' + (x + 98) + ' ' + (y - 82) + ' Z" fill="#9AA3A8" ' + S1 + '/>' +
      '<rect x="' + (x - 10) + '" y="' + (y - 174) + '" width="20" height="16" rx="3" fill="#5FB3B3" ' + S1 + '/></g>';
  }
  function wreck(x, y, s, rot) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')"><path d="M-46 8 L-40 -10 L-20 -14 L-8 -30 L24 -30 L36 -12 L48 -8 L48 10 Z" fill="#5FB3B3" ' + S2 + '/><path d="M-4 -26 L20 -26 L28 -13 L-12 -13 Z" fill="#20303A" ' + S1 + '/><path d="M-2 -24 L8 -16" stroke="#9BE3E0" stroke-width="2"/>' +
      '<circle cx="-26" cy="10" r="10" fill="#2E2622" ' + S2 + '/><circle cx="30" cy="10" r="10" fill="#2E2622" ' + S2 + '/><circle cx="-26" cy="10" r="3.5" fill="#9AA3A8"/><circle cx="30" cy="10" r="3.5" fill="#9AA3A8"/>' +
      '<path d="M-40 -2 L-30 -2 M34 -4 L44 -2" stroke="#E0702F" stroke-width="3"/><path d="M-14 -6 l4 4 m6 -6 l-3 6" stroke="#C8562E" stroke-width="2"/></g>';
  }
  function pileSil(pts, c) { return '<path d="M' + pts + ' Z" fill="' + c + '" ' + S2 + '/>'; }
  function sign(x, y, txt, rot, w) {
    w = w || 110;
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')"><path d="M-6 0 L-6 46 M' + (w - 14) + ' 0 L' + (w - 14) + ' 46" ' + S2 + '/><rect x="-14" y="-24" width="' + w + '" height="28" rx="4" fill="#C9A06A" ' + S2 + '/>' +
      '<text x="' + (w / 2 - 14) + '" y="-4" text-anchor="middle" font-family="Rammetto One, Arial Black, sans-serif" font-size="14" fill="' + O + '">' + txt + '</text><circle cx="-8" cy="-18" r="2" fill="' + O + '"/><circle cx="' + (w - 20) + '" cy="-18" r="2" fill="' + O + '"/></g>';
  }

  /* Eine Zufahrt: rostige Blechplatten mit Nieten, Feld 4 außen bis Feld 1 am Stadttor */
  function lane(l) {
    var a = PBG.ANG[l], out = '', p0 = PBG.lanePt(l, PBG.R.gate - 6), p1 = PBG.lanePt(l, PBG.R.end);
    var rot = 90 - a;
    out += '<path d="M' + f(p0[0]) + ' ' + f(p0[1]) + ' L' + f(p1[0]) + ' ' + f(p1[1]) + '" stroke="' + O + '" stroke-width="96" stroke-linecap="round"/>';
    out += '<path d="M' + f(p0[0]) + ' ' + f(p0[1]) + ' L' + f(p1[0]) + ' ' + f(p1[1]) + '" stroke="#5A4636" stroke-width="88" stroke-linecap="round"/>';
    out += '<path d="M' + f(p0[0]) + ' ' + f(p0[1]) + ' L' + f(p1[0]) + ' ' + f(p1[1]) + '" stroke="#4B3A2C" stroke-width="88" stroke-dasharray="3 9" stroke-linecap="butt" opacity=".6"/>';
    for (var n = 1; n <= 4; n++) {
      var c = PBG.field(l, n), col = n === 1 ? '#9A4A2A' : ['', '', '#8A6A4E', '#7E6248', '#73583F'][n];
      out += '<g transform="translate(' + f(c[0]) + ' ' + f(c[1]) + ') rotate(' + f(rot) + ')"><rect x="-40" y="-33" width="80" height="66" rx="8" fill="' + col + '" ' + S2 + '/>' +
        '<rect x="-34" y="-27" width="68" height="54" rx="5" fill="none" stroke="#2A1B12" stroke-width="1.2" opacity=".35"/>' +
        '<g fill="#C9A06A" stroke="' + O + '" stroke-width="1"><circle cx="-33" cy="-26" r="2.4"/><circle cx="33" cy="-26" r="2.4"/><circle cx="-33" cy="26" r="2.4"/><circle cx="33" cy="26" r="2.4"/></g>' +
        (n === 1 ? '<path d="M-40 24 L40 24" stroke="#F2C95A" stroke-width="5" stroke-dasharray="10 8"/>' : '') +
        '<path d="M-22 -10 C-12 -16 6 -4 20 -12" fill="none" stroke="#2A1B12" stroke-width="1.6" opacity=".25"/></g>';
      var lp = PBG.lanePt(l, PBG.R.f[n]), off = l === 'H' ? [-52, 0] : l === 'W' ? [-36, 36] : [36, 36];
      out += '<g transform="translate(' + f(lp[0] + off[0]) + ' ' + f(lp[1] + off[1]) + ')"><circle r="12" fill="#F2E6D3" ' + S1 + '/><text y="5" text-anchor="middle" font-family="Rammetto One, Arial Black, sans-serif" font-size="13" fill="' + O + '">' + n + '</text></g>';
    }
    return out;
  }
  /* ---------- Bewohntes Kippe: Hütten, Leute, Gärten, Lichter ---------- */
  var LIT = '#FFE27A';
  /* Hütte aus Schrott: Mitte unten (x, y), Breite w, Höhe h; o = { c Farbe, roof gable|shed|flat|round, win, lit, door, chim, ant, dish, stilts, rib, patch, sign } */
  function hut(x, y, w, h, o) {
    o = o || {}; var c = o.c || '#C8562E', out = '<g>', l = x - w / 2, t = y - h - (o.stilts || 0), b = y - (o.stilts || 0);
    if (o.stilts) { out += '<path d="M' + f(l + 4) + ' ' + f(b) + ' L' + f(l + 2) + ' ' + y + ' M' + f(l + w - 4) + ' ' + f(b) + ' L' + f(l + w - 2) + ' ' + y + ' M' + f(l + 4) + ' ' + f(b + 2) + ' L' + f(l + w - 2) + ' ' + f(y - 2) + '" ' + S2 + ' fill="none"/>'; if (o.ladder) out += '<path d="M' + f(x + 2) + ' ' + f(b) + ' L' + f(x + 6) + ' ' + y + ' M' + f(x + 10) + ' ' + f(b) + ' L' + f(x + 14) + ' ' + y + ' M' + f(x + 3) + ' ' + f(b + 6) + ' L' + f(x + 11) + ' ' + f(b + 6) + ' M' + f(x + 4) + ' ' + f(b + 12) + ' L' + f(x + 12) + ' ' + f(b + 12) + '" ' + S1 + ' fill="none"/>'; }
    if (o.chim) { var cx = o.chim > 0 ? l + w * 0.72 : l + w * 0.22; out += '<rect x="' + f(cx - 4) + '" y="' + f(t - 16) + '" width="8" height="18" fill="#5A4636" ' + S1 + '/><rect x="' + f(cx - 6) + '" y="' + f(t - 19) + '" width="12" height="4" fill="#3A2C21" ' + S1 + '/>' + (o.smoke !== false ? steam(cx, t - 22, 0.55) : ''); }
    if (o.ant) out += '<path d="M' + f(l + w * 0.35) + ' ' + f(t) + ' L' + f(l + w * 0.35) + ' ' + f(t - 20) + ' M' + f(l + w * 0.35 - 7) + ' ' + f(t - 15) + ' L' + f(l + w * 0.35 + 7) + ' ' + f(t - 15) + ' M' + f(l + w * 0.35 - 5) + ' ' + f(t - 10) + ' L' + f(l + w * 0.35 + 5) + ' ' + f(t - 10) + '" ' + S1 + ' fill="none"/>';
    out += '<rect x="' + f(l) + '" y="' + f(t) + '" width="' + w + '" height="' + h + '" fill="' + c + '" ' + S2 + '/>';
    if (o.rib) { var rb = ''; for (var rx = l + 5; rx < l + w - 2; rx += 5) rb += 'M' + f(rx) + ' ' + f(t + 2) + ' L' + f(rx) + ' ' + f(b - 2); out += '<path d="' + rb + '" stroke="' + O + '" stroke-width="1" opacity=".35"/>'; }
    if (o.patch) out += '<rect x="' + f(l + w * 0.08) + '" y="' + f(t + h * 0.5) + '" width="' + f(w * 0.26) + '" height="' + f(h * 0.3) + '" fill="' + o.patch + '" ' + S1 + ' transform="rotate(-6 ' + f(l + w * 0.2) + ' ' + f(t + h * 0.65) + ')"/><circle cx="' + f(l + w * 0.12) + '" cy="' + f(t + h * 0.56) + '" r="1.1" fill="' + O + '"/>';
    var nw = o.win == null ? 1 : o.win, ww = Math.min(9, w / 4), wy = t + h * 0.22;
    for (var i = 0; i < nw; i++) { var wx = l + w * (nw === 1 ? 0.62 : 0.2 + i * 0.6 / Math.max(1, nw - 1)) - ww / 2, lit = o.lit == null ? true : (o.lit === 'some' ? i % 2 === 0 : o.lit); out += '<rect x="' + f(wx) + '" y="' + f(wy) + '" width="' + f(ww) + '" height="' + f(ww * 0.9) + '" fill="' + (lit ? LIT : '#20303A') + '" ' + S1 + '/><path d="M' + f(wx + ww / 2) + ' ' + f(wy) + ' L' + f(wx + ww / 2) + ' ' + f(wy + ww * 0.9) + '" stroke="' + O + '" stroke-width="1"/>'; }
    if (o.door !== false) { var dw = Math.min(9, w / 4.2), dx = l + w * (nw === 1 ? 0.26 : 0.5) - dw / 2; out += '<rect x="' + f(dx) + '" y="' + f(b - h * 0.48) + '" width="' + f(dw) + '" height="' + f(h * 0.48) + '" fill="' + (o.dc || '#3A2416') + '" ' + S1 + '/>'; }
    var r = o.roof || 'gable', rc = o.rc || '#7A868F';
    if (r === 'gable') out += '<path d="M' + f(l - 4) + ' ' + f(t + 1) + ' L' + f(x) + ' ' + f(t - h * 0.42) + ' L' + f(l + w + 4) + ' ' + f(t + 1) + ' Z" fill="' + rc + '" ' + S2 + '/><path d="M' + f(l + 6) + ' ' + f(t - 2) + ' L' + f(x - 3) + ' ' + f(t - h * 0.34) + ' M' + f(x + 5) + ' ' + f(t - h * 0.3) + ' L' + f(l + w - 4) + ' ' + f(t - 2) + '" stroke="' + O + '" stroke-width="1" opacity=".4"/>';
    if (r === 'shed') out += '<path d="M' + f(l - 4) + ' ' + f(t + 2) + ' L' + f(l - 4) + ' ' + f(t - 6) + ' L' + f(l + w + 5) + ' ' + f(t - 14) + ' L' + f(l + w + 5) + ' ' + f(t - 6) + ' Z" fill="' + rc + '" ' + S2 + '/><path d="M' + f(l + 2) + ' ' + f(t - 5) + ' L' + f(l + w) + ' ' + f(t - 12) + '" stroke="' + O + '" stroke-width="1" stroke-dasharray="3 3" opacity=".5"/>';
    if (r === 'flat') out += '<rect x="' + f(l - 3) + '" y="' + f(t - 4) + '" width="' + (w + 6) + '" height="5" fill="' + rc + '" ' + S1 + '/>' + (o.top === 'barrel' ? '<rect x="' + f(l + w * 0.55) + '" y="' + f(t - 16) + '" width="10" height="12" rx="2" fill="#5FB3B3" ' + S1 + '/>' : '');
    if (r === 'round') out += '<path d="M' + f(l - 2) + ' ' + f(t + 1) + ' C' + f(l - 2) + ' ' + f(t - h * 0.6) + ' ' + f(l + w + 2) + ' ' + f(t - h * 0.6) + ' ' + f(l + w + 2) + ' ' + f(t + 1) + ' Z" fill="' + rc + '" ' + S2 + '/><path d="M' + f(x) + ' ' + f(t - h * 0.44) + ' L' + f(x) + ' ' + f(t) + ' M' + f(x - w * 0.3) + ' ' + f(t - h * 0.32) + ' L' + f(x - w * 0.32) + ' ' + f(t) + ' M' + f(x + w * 0.3) + ' ' + f(t - h * 0.32) + ' L' + f(x + w * 0.32) + ' ' + f(t) + '" stroke="' + O + '" stroke-width="1" opacity=".45"/>';
    if (o.dish) out += dish(l + w * 0.85, t - 4, 0.42, -20);
    if (o.sign) out += '<rect x="' + f(x - o.sign.length * 2.6 - 3) + '" y="' + f(t + h * 0.04 - 9) + '" width="' + f(o.sign.length * 5.2 + 6) + '" height="9" rx="1.5" fill="#F2E6D3" ' + S1 + '/><text x="' + f(x) + '" y="' + f(t + h * 0.04 - 2.2) + '" text-anchor="middle" font-size="6.5" font-weight="800" font-family="Arial Black,Arial,sans-serif" fill="' + O + '">' + o.sign + '</text>';
    return out + '</g>';
  }
  /* Kleine Bewohner: Mitte unten (x, y), Größe s */
  function guy(x, y, s, shirt, o) {
    o = o || {}; s = s || 1; var hd = '#E9B48C';
    var out = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    if (o.sit) out += '<path d="M-5 -2 L-5 -10 L5 -10 L7 -2" fill="none" stroke="' + O + '" stroke-width="2.4"/><rect x="-5" y="-20" width="10" height="11" rx="4" fill="' + shirt + '" stroke="' + O + '" stroke-width="1.6"/><circle cx="0" cy="-24" r="4.6" fill="' + hd + '" stroke="' + O + '" stroke-width="1.6"/>';
    else out += '<path d="M-3 0 L-2 -8 M3 0 L2 -8" stroke="' + O + '" stroke-width="2.6" stroke-linecap="round"/><rect x="-5" y="-18" width="10" height="11" rx="4" fill="' + shirt + '" stroke="' + O + '" stroke-width="1.6"/><circle cx="0" cy="-22" r="4.6" fill="' + hd + '" stroke="' + O + '" stroke-width="1.6"/>';
    if (o.wave) out += '<path d="M4 -15 L10 -24" stroke="' + O + '" stroke-width="2.4" stroke-linecap="round"/>';
    if (o.hat) out += '<path d="M-5 -24 C-5 -31 5 -31 5 -24 Z" fill="' + o.hat + '" stroke="' + O + '" stroke-width="1.4"/>';
    if (o.mug) out += '<rect x="5" y="-16" width="5" height="6" fill="#F2C95A" stroke="' + O + '" stroke-width="1"/>';
    if (o.rod) out += '<path d="M4 -14 L22 -30" stroke="' + O + '" stroke-width="1.6"/><path d="M22 -30 L24 -6" stroke="' + O + '" stroke-width=".8"/>';
    return out + '</g>';
  }
  function dog(x, y) { return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-8" y="-9" width="14" height="7" rx="3" fill="#C9A06A" ' + S1 + '/><circle cx="8" cy="-10" r="4" fill="#C9A06A" ' + S1 + '/><path d="M-6 -2 L-6 1 M3 -2 L3 1 M-8 -8 L-12 -12" ' + S1 + '/><circle cx="9.4" cy="-10.6" r=".9" fill="' + O + '"/></g>'; }
  function crows(x, y) { return '<g fill="none" stroke="' + O + '" stroke-width="1.6" stroke-linecap="round"><path d="M' + x + ' ' + y + ' q4 -4 8 0 q4 -4 8 0"/><path d="M' + (x + 22) + ' ' + (y - 10) + ' q3 -3 6 0 q3 -3 6 0"/><path d="M' + (x + 10) + ' ' + (y + 12) + ' q3 -3 6 0 q3 -3 6 0"/></g>'; }
  function tireGarden(x, y, noScare) {
    var out = '<g>';
    [[0, 0], [22, 4], [44, -2]].forEach(function (d) { out += '<ellipse cx="' + (x + d[0]) + '" cy="' + (y + d[1]) + '" rx="11" ry="6" fill="#2E2622" ' + S1 + '/><ellipse cx="' + (x + d[0]) + '" cy="' + (y + d[1] - 1) + '" rx="7" ry="3.4" fill="#6B4A35"/><circle cx="' + (x + d[0] - 3) + '" cy="' + (y + d[1] - 5) + '" r="4" fill="#7BC27E" ' + S1 + '/><circle cx="' + (x + d[0] + 3) + '" cy="' + (y + d[1] - 6) + '" r="4.4" fill="#A8D14F" ' + S1 + '/>'; });
    /* Vogelscheuche aus Wischmopp und Topf */
    if (!noScare) out += '<path d="M' + (x + 70) + ' ' + (y + 2) + ' L' + (x + 70) + ' ' + (y - 40) + ' M' + (x + 58) + ' ' + (y - 28) + ' L' + (x + 82) + ' ' + (y - 30) + '" ' + S2 + '/><rect x="' + (x + 63) + '" y="' + (y - 30) + '" width="14" height="16" fill="#5FB3B3" ' + S1 + '/><circle cx="' + (x + 70) + '" cy="' + (y - 44) + '" r="6" fill="#E9DCC8" ' + S1 + '/><path d="M' + (x + 62) + ' ' + (y - 48) + ' L' + (x + 78) + ' ' + (y - 48) + ' L' + (x + 76) + ' ' + (y - 54) + ' L' + (x + 64) + ' ' + (y - 54) + ' Z" fill="#9AA3A8" ' + S1 + '/>';
    return out + '</g>';
  }
  function campfire(x, y) {
    return '<g><rect x="' + (x - 9) + '" y="' + (y - 18) + '" width="18" height="18" rx="2" fill="#7A3A22" ' + S1 + '/><path d="M' + (x - 9) + ' ' + (y - 10) + ' L' + (x + 9) + ' ' + (y - 10) + '" ' + S1 + '/>' +
      '<path class="pb-bulb" d="M' + (x - 6) + ' ' + (y - 18) + ' C' + (x - 8) + ' ' + (y - 28) + ' ' + (x - 2) + ' ' + (y - 30) + ' ' + x + ' ' + (y - 38) + ' C' + (x + 2) + ' ' + (y - 30) + ' ' + (x + 8) + ' ' + (y - 28) + ' ' + (x + 6) + ' ' + (y - 18) + ' Z" fill="#F2C95A" stroke="#E0702F" stroke-width="2"/>' +
      guy(x - 20, y, 0.9, '#5FB3B3', { sit: 1, hat: '#C8562E' }) + guy(x + 20, y, 0.9, '#E0A526', { sit: 1, mug: 1 }) + '</g>';
  }
  /* Ein alter Bus als Wohnhaus, mit Ofenrohr und Wäscheleine */
  function busHouse(x, y) {
    return '<g><path d="M' + (x - 56) + ' ' + y + ' L' + (x - 56) + ' ' + (y - 40) + ' Q' + (x - 56) + ' ' + (y - 48) + ' ' + (x - 48) + ' ' + (y - 48) + ' L' + (x + 50) + ' ' + (y - 48) + ' Q' + (x + 58) + ' ' + (y - 48) + ' ' + (x + 58) + ' ' + (y - 40) + ' L' + (x + 58) + ' ' + y + ' Z" fill="#E0A526" ' + S2 + '/>' +
      '<path d="M' + (x - 56) + ' ' + (y - 14) + ' L' + (x + 58) + ' ' + (y - 14) + '" stroke="#C8562E" stroke-width="5"/>' +
      [0, 1, 2, 3, 4].map(function (i) { return '<rect x="' + (x - 50 + i * 21) + '" y="' + (y - 42) + '" width="15" height="14" rx="2" fill="' + (i === 1 || i === 3 ? LIT : '#20303A') + '" ' + S1 + '/>'; }).join('') +
      '<rect x="' + (x + 40) + '" y="' + (y - 30) + '" width="12" height="30" fill="#3A2416" ' + S1 + '/>' +
      '<circle cx="' + (x - 34) + '" cy="' + y + '" r="8" fill="#2E2622" ' + S2 + '/><circle cx="' + (x + 34) + '" cy="' + y + '" r="8" fill="#2E2622" ' + S2 + '/>' +
      '<rect x="' + (x - 20) + '" y="' + (y - 66) + '" width="7" height="20" fill="#5A4636" ' + S1 + '/>' + steam(x - 16, y - 70, 0.6) +
      '<path d="M' + (x - 40) + ' ' + (y - 48) + ' L' + (x - 40) + ' ' + (y - 58) + ' L' + (x - 6) + ' ' + (y - 58) + '" fill="none" ' + S1 + '/><rect x="' + (x - 36) + '" y="' + (y - 57) + '" width="22" height="8" fill="#7BC27E" ' + S1 + '/>' +
      laundry(x + 58, y - 40, x + 104, y - 46) + '<path d="M' + (x + 104) + ' ' + (y - 46) + ' L' + (x + 104) + ' ' + (y + 2) + '" ' + S2 + '/></g>';
  }
  /* Leuchtturm aus einem Boiler am Ölsee */
  function lighthouse(x, y) {
    return '<g><path d="M' + (x - 14) + ' ' + y + ' L' + (x - 9) + ' ' + (y - 70) + ' L' + (x + 9) + ' ' + (y - 70) + ' L' + (x + 14) + ' ' + y + ' Z" fill="#F2E6D3" ' + S2 + '/><path d="M' + (x - 12) + ' ' + (y - 22) + ' L' + (x + 12) + ' ' + (y - 22) + ' M' + (x - 11) + ' ' + (y - 46) + ' L' + (x + 11) + ' ' + (y - 46) + '" stroke="#C63D35" stroke-width="7"/>' +
      '<rect x="' + (x - 12) + '" y="' + (y - 86) + '" width="24" height="16" fill="#20303A" ' + S2 + '/><circle class="pb-bulb" cx="' + x + '" cy="' + (y - 78) + '" r="5" fill="' + LIT + '"/><path d="M' + (x - 15) + ' ' + (y - 86) + ' L' + x + ' ' + (y - 98) + ' L' + (x + 15) + ' ' + (y - 86) + ' Z" fill="#C8562E" ' + S2 + '/>' +
      '<path d="M' + (x + 12) + ' ' + (y - 80) + ' L' + (x + 60) + ' ' + (y - 96) + ' L' + (x + 60) + ' ' + (y - 64) + ' Z" fill="#FFE27A" opacity=".22"/></g>';
  }
  function oilPond(x, y) {
    return '<g><ellipse cx="' + x + '" cy="' + y + '" rx="62" ry="15" fill="#2A3A3E" ' + S2 + '/><path d="M' + (x - 40) + ' ' + (y - 3) + ' q10 -4 20 0 M' + (x + 8) + ' ' + (y + 5) + ' q10 -4 20 0" stroke="#5FB3B3" stroke-width="1.6" fill="none" opacity=".7"/>' +
      '<path d="M' + (x - 16) + ' ' + (y - 6) + ' L' + (x + 16) + ' ' + (y - 6) + ' Q' + (x + 14) + ' ' + (y + 3) + ' ' + x + ' ' + (y + 3) + ' Q' + (x - 14) + ' ' + (y + 3) + ' ' + (x - 16) + ' ' + (y - 6) + ' Z" fill="#F4F7F8" ' + S1 + '/>' + guy(x - 2, y - 6, 0.75, '#C8562E', { sit: 1, rod: 1, hat: '#E0A526' }) + '</g>';
  }
  /* Müllsack als Heißluftballon */
  function balloon(x, y) {
    return '<g><path d="M' + x + ' ' + (y - 34) + ' C' + (x - 26) + ' ' + (y - 34) + ' ' + (x - 22) + ' ' + (y + 2) + ' ' + (x - 4) + ' ' + (y + 6) + ' L' + (x + 4) + ' ' + (y + 6) + ' C' + (x + 22) + ' ' + (y + 2) + ' ' + (x + 26) + ' ' + (y - 34) + ' ' + x + ' ' + (y - 34) + ' Z" fill="#3A3A44" ' + S2 + '/>' +
      '<path d="M' + (x - 4) + ' ' + (y - 34) + ' L' + x + ' ' + (y - 42) + ' L' + (x + 4) + ' ' + (y - 34) + '" fill="#E0702F" ' + S1 + '/><path d="M' + (x - 10) + ' ' + (y - 22) + ' q6 4 12 -2" stroke="#9AA3A8" stroke-width="1.6" fill="none"/>' +
      '<path d="M' + (x - 4) + ' ' + (y + 6) + ' L' + (x - 6) + ' ' + (y + 16) + ' M' + (x + 4) + ' ' + (y + 6) + ' L' + (x + 6) + ' ' + (y + 16) + '" ' + S1 + '/><rect x="' + (x - 8) + '" y="' + (y + 16) + '" width="16" height="9" fill="#A77B52" ' + S1 + '/>' + guy(x, y + 18, 0.55, '#5FB3B3', { wave: 1 }) + '</g>';
  }
  function windmill(x, y) {
    return '<g><path d="M' + x + ' ' + y + ' L' + x + ' ' + (y - 62) + '" stroke="' + O + '" stroke-width="5"/><path d="M' + x + ' ' + y + ' L' + x + ' ' + (y - 62) + '" stroke="#9AA3A8" stroke-width="2.4"/>' +
      '<g transform="translate(' + x + ' ' + (y - 64) + ')"><circle r="17" fill="none" stroke="' + O + '" stroke-width="2"/><path d="M0 0 L-4 -15 L4 -15 Z M0 0 L15 -4 L15 4 Z M0 0 L4 15 L-4 15 Z M0 0 L-15 4 L-15 -4 Z" fill="#5FB3B3" ' + S1 + '/><circle r="3" fill="#E0702F" ' + S1 + '/></g></g>';
  }
  function stall(x, y, c) {
    return '<g><path d="M' + (x - 16) + ' ' + y + ' L' + (x - 16) + ' ' + (y - 22) + ' M' + (x + 16) + ' ' + y + ' L' + (x + 16) + ' ' + (y - 22) + '" ' + S1 + '/><rect x="' + (x - 18) + '" y="' + (y - 12) + '" width="36" height="10" fill="#A77B52" ' + S1 + '/>' +
      '<path d="M' + (x - 22) + ' ' + (y - 22) + ' L' + (x + 22) + ' ' + (y - 22) + ' L' + (x + 16) + ' ' + (y - 32) + ' L' + (x - 16) + ' ' + (y - 32) + ' Z" fill="' + (c || '#E0483A') + '" ' + S1 + '/><path d="M' + (x - 11) + ' ' + (y - 22) + ' L' + (x - 8) + ' ' + (y - 32) + ' M' + (x + 11) + ' ' + (y - 22) + ' L' + (x + 8) + ' ' + (y - 32) + '" stroke="#F2E6D3" stroke-width="3"/>' +
      '<circle cx="' + (x - 8) + '" cy="' + (y - 14) + '" r="3" fill="#E8B93A" ' + S1 + '/><circle cx="' + (x + 2) + '" cy="' + (y - 14) + '" r="3" fill="#7BC27E" ' + S1 + '/><rect x="' + (x + 7) + '" y="' + (y - 18) + '" width="5" height="6" fill="#5FB3B3" ' + S1 + '/></g>';
  }
  /* Ein Container hängt als Wohnung am Kranhaken */
  function hangHouse(x, y) {
    return '<g><path d="M' + x + ' ' + (y - 34) + ' L' + x + ' ' + (y - 16) + ' M' + (x - 14) + ' ' + y + ' L' + x + ' ' + (y - 16) + ' L' + (x + 14) + ' ' + y + '" ' + S1 + ' fill="none"/>' + hut(x, y + 24, 34, 24, { c: '#5FB3B3', roof: 'flat', rc: '#3E6B5E', rib: 1, win: 1, door: false }) + guy(x - 10, y + 22, 0.55, '#E0483A', { wave: 1 }) + '</g>';
  }
  function lampPost(x, y, h) { return '<g><path d="M' + x + ' ' + y + ' L' + x + ' ' + (y - h) + ' Q' + x + ' ' + (y - h - 8) + ' ' + (x + 8) + ' ' + (y - h - 8) + '" fill="none" ' + S2 + '/><circle class="pb-bulb" cx="' + (x + 10) + '" cy="' + (y - h - 4) + '" r="4" fill="' + LIT + '" ' + S1 + '/></g>'; }

  /* ---------- Rostbeule: eine Stadt aus Schrott ----------
     Mauer aus Autotüren, Reifen und Blechen mit drei Toren, Gassen von den Toren zum Marktplatz, Hütten zwischen den Bezirken.
     Die drei Bezirksgebäude (Schmiede, Kneipe, Pfandautomat) liegen als Knöpfe der Oberfläche darüber (PBA.dist). */
  function city() {
    var r = PBG.R.gate, out = '';
    function at(a, rr, inner, sc) { var p = PBG.pt(a, rr); return '<g transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ') rotate(' + f(90 - a) + ')' + (sc ? ' scale(' + sc + ')' : '') + '">' + inner + '</g>'; }
    /* Boden: gestampfte Erde, Kopfsteinpflaster, Blechplatten */
    out += '<path d="M' + (500 - r - 18) + ' 640 A' + (r + 18) + ' ' + (r + 18) + ' 0 0 1 ' + (500 + r + 18) + ' 640 Z" fill="#3A2C21" ' + S2 + '/>';
    out += '<path d="M' + (500 - r + 6) + ' 640 A' + (r - 6) + ' ' + (r - 6) + ' 0 0 1 ' + (500 + r - 6) + ' 640 Z" fill="#7E5E42"/>';
    out += '<path d="M' + (500 - r + 6) + ' 640 A' + (r - 6) + ' ' + (r - 6) + ' 0 0 1 ' + (500 + r - 6) + ' 640 Z" fill="url(#pbBcob)"/>';
    out += '<g fill="#9A7A5A" opacity=".55"><circle cx="352" cy="552" r="86"/><circle cx="648" cy="552" r="86"/><circle cx="500" cy="452" r="80"/></g>';
    out += '<g opacity=".5"><circle cx="352" cy="560" r="70" fill="#E0702F" opacity=".22"/><circle cx="500" cy="452" r="66" fill="#F2C95A" opacity=".2"/><circle cx="648" cy="560" r="70" fill="#5FB3B3" opacity=".26"/></g>';
    /* Gassen von den Toren zum Marktplatz */
    var gw = PBG.lanePt('W', r - 10), go = PBG.lanePt('O', r - 10);
    var lanesP = 'M' + f(gw[0]) + ' ' + f(gw[1]) + ' C' + f(gw[0] + 40) + ' ' + f(gw[1] + 50) + ' 430 560 500 590 M' + f(go[0]) + ' ' + f(go[1]) + ' C' + f(go[0] - 40) + ' ' + f(go[1] + 50) + ' 570 560 500 590 M500 384 L500 600';
    out += '<path d="' + lanesP + '" stroke="' + O + '" stroke-width="30" fill="none" stroke-linecap="round"/><path d="' + lanesP + '" stroke="#B39272" stroke-width="25" fill="none" stroke-linecap="round"/><path d="' + lanesP + '" stroke="#8A6A4E" stroke-width="25" fill="none" stroke-dasharray="2 7" opacity=".6"/>';
    [[408, 470, 18], [596, 474, -12], [438, 540, 8], [566, 536, -20], [300, 590, 4], [700, 590, -6]].forEach(function (pl) { out += '<g transform="translate(' + pl[0] + ' ' + pl[1] + ') rotate(' + pl[2] + ')"><rect x="-13" y="-8" width="26" height="16" rx="2" fill="#8A949A" ' + S1 + '/><circle cx="-9" cy="-4" r="1.2" fill="' + O + '"/><circle cx="9" cy="-4" r="1.2" fill="' + O + '"/><circle cx="-9" cy="4" r="1.2" fill="' + O + '"/><circle cx="9" cy="4" r="1.2" fill="' + O + '"/></g>'; });
    /* Hütten zwischen den Bezirken: hinten zuerst */
    out += hut(372, 436, 34, 26, { c: '#5FB3B3', roof: 'shed', rc: '#C8562E', win: 1, chim: 1, rib: 1 });
    out += hut(410, 408, 30, 24, { c: '#E0A526', roof: 'gable', rc: '#7A868F', win: 1, ant: 1, smoke: false });
    out += hut(400, 478, 40, 28, { c: '#C9A06A', roof: 'round', rc: '#7FA0A8', win: 2, lit: 'some', patch: '#5FB3B3' });
    out += hut(628, 436, 34, 26, { c: '#A98BDB', roof: 'shed', rc: '#5A4636', win: 1, chim: -1 });
    out += hut(590, 408, 30, 24, { c: '#7FA0A8', roof: 'flat', rc: '#3A3A44', top: 'barrel', win: 1, dish: 1 });
    out += hut(602, 478, 40, 28, { c: '#E0483A', roof: 'gable', rc: '#C9A06A', win: 2, rib: 1, sign: 'FRISEUR' });
    out += hut(268, 574, 26, 30, { c: '#9AA3A8', roof: 'gable', rc: '#C8562E', win: 1, door: false, smoke: false, chim: 1 });
    out += hut(732, 574, 26, 30, { c: '#E0A526', roof: 'shed', rc: '#5A4636', win: 1, door: false });
    /* Marktplatz mit Brunnen aus Reifen, Ständen und Leuten */
    out += '<ellipse cx="500" cy="566" rx="50" ry="17" fill="#B39272" ' + S1 + '/>';
    out += '<g><ellipse cx="500" cy="562" rx="14" ry="6" fill="#2E2622" ' + S2 + '/><ellipse cx="500" cy="556" rx="14" ry="6" fill="#2E2622" ' + S2 + '/><ellipse cx="500" cy="555" rx="9" ry="3.4" fill="#5FB3B3"/><path d="M490 554 L490 534 L510 534 L510 554 M488 534 L512 534" ' + S1 + ' fill="none"/><path d="M500 534 L500 546" ' + S1 + '/><rect x="497" y="545" width="6" height="5" fill="#9AA3A8" ' + S1 + '/></g>';
    out += stall(452, 578, '#E0483A') + stall(548, 578, '#5FB3B3');
    out += guy(470, 590, 0.8, '#E0A526', { hat: '#3E9E8C' }) + guy(530, 592, 0.8, '#A98BDB', { mug: 1 }) + guy(514, 572, 0.7, '#7BC27E', {}) + dog(484, 593);
    out += guy(392, 503, 0.7, '#C8562E', { wave: 1 }) + guy(610, 503, 0.7, '#5FB3B3', {});
    out += bulbs(372, 410, 434, 396, 6) + bulbs(566, 396, 628, 410, 6) + bulbs(452, 548, 548, 548, 8) + laundry(612, 430, 646, 440);
    out += lampPost(436, 520, 26) + lampPost(556, 520, 26);
    /* Mauer aus Schrott: Autotüren, Reifen, Wellblech, Zaunlatten, dazwischen Laternen */
    out += '<path d="' + 'M' + (500 - r) + ' 640 A' + r + ' ' + r + ' 0 0 1 ' + (500 + r) + ' 640' + '" fill="none" stroke="' + O + '" stroke-width="30"/><path d="' + 'M' + (500 - r) + ' 640 A' + r + ' ' + r + ' 0 0 1 ' + (500 + r) + ' 640' + '" fill="none" stroke="#6E5240" stroke-width="24"/><path d="' + 'M' + (500 - r + 8) + ' 640 A' + (r - 8) + ' ' + (r - 8) + ' 0 0 1 ' + (500 + r - 8) + ' 640' + '" fill="none" stroke="#4E3A2C" stroke-width="3" stroke-dasharray="10 6"/>';
    var items = [
      '<rect x="-15" y="-14" width="30" height="22" rx="4" fill="#5FB3B3" ' + S1 + '/><rect x="-11" y="-11" width="16" height="8" rx="2" fill="#20303A" ' + S1 + '/><path d="M8 0 L12 0" ' + S1 + '/>',
      '<ellipse cx="-7" cy="-2" rx="8" ry="9" fill="#2E2622" ' + S1 + '/><ellipse cx="9" cy="-2" rx="8" ry="9" fill="#2E2622" ' + S1 + '/><ellipse cx="-7" cy="-2" rx="3" ry="3.4" fill="#6B4A35"/><ellipse cx="9" cy="-2" rx="3" ry="3.4" fill="#6B4A35"/>',
      '<rect x="-15" y="-16" width="30" height="24" fill="#9AA3A8" ' + S1 + '/><path d="M-10 -16 L-10 8 M-4 -16 L-4 8 M2 -16 L2 8 M8 -16 L8 8" stroke="' + O + '" stroke-width="1" opacity=".4"/>',
      '<path d="M-14 8 L-14 -12 L-10 -17 L-6 -12 L-6 8 M-4 8 L-4 -14 L0 -19 L4 -14 L4 8 M6 8 L6 -11 L10 -16 L14 -11 L14 8 Z" fill="#C9A06A" ' + S1 + '/>',
      '<rect x="-15" y="-13" width="30" height="21" rx="2" fill="#C8562E" ' + S1 + '/><path d="M-15 -4 L15 -4" ' + S1 + '/><circle cx="9" cy="-9" r="2.6" fill="#E8B93A" ' + S1 + '/>',
      '<rect x="-12" y="-18" width="24" height="26" rx="3" fill="#DCE4E2" ' + S1 + '/><path d="M-12 -6 L12 -6" ' + S1 + '/><path d="M8 -14 L8 -9" stroke="' + O + '" stroke-width="2"/>'
    ];
    var k = 0;
    for (var a = 174; a > 5; a -= 6.6) {
      if (Math.abs(a - 135) < 11 || Math.abs(a - 90) < 10 || Math.abs(a - 45) < 11) continue;
      out += at(a, r + 6, k % 5 === 4 ? '<path d="M0 8 L0 -26" ' + S2 + '/><circle class="pb-bulb" cx="0" cy="-29" r="4" fill="' + LIT + '" ' + S1 + '/>' + items[k % items.length] : items[k % items.length], 1.22); k++;
    }
    /* Wachtürme aus Ölfässern an den Enden der Mauer */
    [[249, 616, -1], [751, 616, 1]].forEach(function (t) {
      out += '<g><rect x="' + (t[0] - 11) + '" y="' + (t[1] - 26) + '" width="22" height="26" rx="3" fill="#C8562E" ' + S2 + '/><rect x="' + (t[0] - 11) + '" y="' + (t[1] - 52) + '" width="22" height="26" rx="3" fill="#5FB3B3" ' + S2 + '/>' +
        '<rect x="' + (t[0] - 17) + '" y="' + (t[1] - 76) + '" width="34" height="24" fill="#A77B52" ' + S2 + '/><rect x="' + (t[0] - 9) + '" y="' + (t[1] - 70) + '" width="18" height="9" fill="' + LIT + '" ' + S1 + '/><path d="M' + (t[0] - 21) + ' ' + (t[1] - 76) + ' L' + t[0] + ' ' + (t[1] - 92) + ' L' + (t[0] + 21) + ' ' + (t[1] - 76) + ' Z" fill="#7A868F" ' + S2 + '/>' +
        '<path d="M' + t[0] + ' ' + (t[1] - 92) + ' L' + t[0] + ' ' + (t[1] - 110) + '" ' + S1 + '/><path d="M' + t[0] + ' ' + (t[1] - 110) + ' L' + (t[0] + 16 * t[2]) + ' ' + (t[1] - 105) + ' L' + t[0] + ' ' + (t[1] - 100) + ' Z" fill="#E0483A" ' + S1 + '/></g>';
    });
    /* Tore an den drei Zufahrten */
    ['W', 'H', 'O'].forEach(function (l) {
      var g = PBG.lanePt(l, r), rot = 90 - PBG.ANG[l];
      out += '<g transform="translate(' + f(g[0]) + ' ' + f(g[1]) + ') rotate(' + f(rot) + ')"><rect x="-50" y="-14" width="100" height="28" fill="#3A2C21"/><path d="M-50 14 L-50 -26 L-40 -34 L-34 -26 L-34 14 M50 14 L50 -26 L40 -34 L34 -26 L34 14" fill="#5A4636" ' + S2 + '/>' +
        '<path d="M-34 -18 L34 -18" stroke="' + O + '" stroke-width="7"/><path d="M-34 -18 L34 -18" stroke="#E0702F" stroke-width="3" stroke-dasharray="8 6"/><circle class="pb-bulb" cx="-42" cy="-36" r="4" fill="' + LIT + '" ' + S1 + '/><circle class="pb-bulb" cx="42" cy="-36" r="4" fill="' + LIT + '" ' + S1 + '/></g>';
    });
    out += '<g transform="translate(500 612)"><path d="M-60 -14 L-60 12 M60 -14 L60 12" ' + S2 + '/><rect x="-66" y="-17" width="132" height="24" rx="5" fill="#C9A06A" ' + S2 + '/><text y="1" text-anchor="middle" font-family="Rammetto One, Arial Black, sans-serif" font-size="14" fill="' + O + '">ROSTBEULE</text></g>';
    return out;
  }
  function hochglanz() {
    var out = '<g>';
    /* Müll rieselt aus der Unterseite */
    out += '<g class="pb-trash" fill="' + O + '" opacity=".7"><rect x="430" y="58" width="9" height="7" transform="rotate(25 434 62)"/><circle cx="452" cy="76" r="3.5"/><rect x="560" y="64" width="8" height="6" transform="rotate(-20 564 67)"/><circle cx="548" cy="84" r="3"/><rect x="400" y="80" width="7" height="10" transform="rotate(40 404 85)"/><circle cx="604" cy="90" r="2.6"/></g>';
    out += '<path d="M330 34 C330 16 360 6 392 12 C404 -6 444 -12 466 2 C482 -12 518 -12 534 2 C556 -12 596 -6 608 12 C640 6 670 16 670 34 Z" fill="#FFFFFF" ' + S2 + '/>';
    out += '<rect x="404" y="-8" width="16" height="32" fill="#F4F2F8" ' + S1 + '/><rect x="584" y="-4" width="14" height="30" fill="#F4F2F8" ' + S1 + '/><path d="M466 14 C466 -10 534 -10 534 14 Z" fill="#E8B93A" ' + S1 + '/><circle cx="500" cy="-6" r="5" fill="#E8B93A" ' + S1 + '/>';
    out += '<ellipse cx="500" cy="36" rx="190" ry="18" fill="#E8E2F0" ' + S2 + '/><ellipse cx="500" cy="42" rx="150" ry="11" fill="#B9B3CC" ' + S1 + '/>';
    var win = ''; for (var i = 0; i < 11; i++) win += '<circle cx="' + (340 + i * 32) + '" cy="35" r="3.4" fill="#FFE27A" stroke="' + O + '" stroke-width="1.2"/>'; out += win;
    out += '<path d="M470 48 L530 48 L520 72 L480 72 Z" fill="#9AA3A8" ' + S2 + '/><path d="M476 56 L524 56" stroke="' + O + '" stroke-width="2"/>';
    
    out += '</g>';
    return out;
  }
  function waterTower(x, y) {
    return '<g><path d="M' + (x - 22) + ' ' + y + ' L' + (x - 14) + ' ' + (y - 58) + ' M' + (x + 22) + ' ' + y + ' L' + (x + 14) + ' ' + (y - 58) + ' M' + (x - 18) + ' ' + (y - 24) + ' L' + (x + 18) + ' ' + (y - 40) + ' M' + (x + 18) + ' ' + (y - 24) + ' L' + (x - 18) + ' ' + (y - 40) + '" ' + S2 + ' fill="none"/>' +
      '<rect x="' + (x - 30) + '" y="' + (y - 96) + '" width="60" height="40" rx="8" fill="#7FA0A8" ' + S2 + '/><path d="M' + (x - 34) + ' ' + (y - 96) + ' L' + x + ' ' + (y - 118) + ' L' + (x + 34) + ' ' + (y - 96) + ' Z" fill="#C8562E" ' + S2 + '/>' +
      '<path d="M' + (x - 20) + ' ' + (y - 84) + ' l8 10 m10 -8 l6 12" stroke="#C8562E" stroke-width="3"/><circle cx="' + (x + 14) + '" cy="' + (y - 66) + '" r="4" fill="#5E7A82" ' + S1 + '/></g>';
  }
  function billboard(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(4)"><path d="M-30 0 L-30 50 M30 0 L30 50" ' + S2 + '/><rect x="-58" y="-48" width="116" height="52" rx="4" fill="#F4F2F8" ' + S2 + '/>' +
      '<text x="0" y="-26" text-anchor="middle" font-size="11" font-family="Rammetto One, Arial Black, sans-serif" fill="#7A5BB5">SAUBER IST</text><text x="0" y="-10" text-anchor="middle" font-size="11" font-family="Rammetto One, Arial Black, sans-serif" fill="#7A5BB5">SCHÖNER</text>' +
      '<path d="M-50 -40 L50 -4 M50 -40 L-50 -4" stroke="#C8562E" stroke-width="5" opacity=".85"/><text x="34" y="-38" font-size="9" font-family="Arial Black, sans-serif" fill="#C8562E" transform="rotate(-12 34 -38)">pff</text></g>';
  }
  /* Rahmen für die Stechuhr (Zeiger und Lampen zeichnet die Oberfläche je nach Stand) */
  function clockBody() {
    var x = PBG.clock[0], y = PBG.clock[1];
    return '<g><path d="M' + (x - 30) + ' ' + (y - 96) + ' L' + (x - 22) + ' ' + (y - 70) + ' M' + (x + 30) + ' ' + (y - 96) + ' L' + (x + 22) + ' ' + (y - 70) + '" stroke="' + O + '" stroke-width="3" stroke-dasharray="6 4"/>' +
      '<path d="M' + (x - 30) + ' ' + (y - 118) + ' L' + (x + 30) + ' ' + (y - 118) + ' L' + (x + 200) + ' -10" fill="none" stroke="' + O + '" stroke-width="3" stroke-dasharray="6 4"/>' +
      '<rect x="' + (x - 62) + '" y="' + (y - 74) + '" width="124" height="176" rx="14" fill="#6E7A86" ' + S2 + '/><rect x="' + (x - 54) + '" y="' + (y - 66) + '" width="108" height="160" rx="10" fill="#9AA3A8" ' + S1 + '/>' +
      '<rect x="' + (x - 30) + '" y="' + (y + 66) + '" width="60" height="22" rx="3" fill="#20303A" ' + S2 + '/><rect x="' + (x - 16) + '" y="' + (y + 54) + '" width="32" height="40" rx="2" fill="#F2E6D3" ' + S1 + '/><path d="M' + (x - 10) + ' ' + (y + 64) + ' L' + (x + 10) + ' ' + (y + 64) + ' M' + (x - 10) + ' ' + (y + 72) + ' L' + (x + 6) + ' ' + (y + 72) + '" stroke="#C63D35" stroke-width="2"/>' +
      '<rect x="' + (x - 46) + '" y="' + (y - 92) + '" width="92" height="20" rx="4" fill="#3A3A44" ' + S1 + '/><text x="' + x + '" y="' + (y - 78) + '" text-anchor="middle" font-family="Rammetto One, Arial Black, sans-serif" font-size="11" fill="#F2E6D3">STECHUHR</text></g>';
  }
  function chuteBody() {
    var x = PBG.chute[0], y = PBG.chute[1];
    return '<g><path d="M' + (x - 74) + ' ' + (y - 60) + ' L' + (x + 74) + ' ' + (y - 60) + ' L' + (x + 60) + ' ' + (y + 70) + ' L' + (x - 60) + ' ' + (y + 70) + ' Z" fill="#7A3A22" ' + S2 + '/>' +
      '<path d="M' + (x - 64) + ' ' + (y - 50) + ' L' + (x + 64) + ' ' + (y - 50) + ' L' + (x + 54) + ' ' + (y + 60) + ' L' + (x - 54) + ' ' + (y + 60) + ' Z" fill="#8E3618" ' + S1 + '/>' +
      '<g stroke="#2A1B12" stroke-width="1.4" opacity=".4"><path d="M' + (x - 60) + ' ' + (y - 20) + ' L' + (x + 60) + ' ' + (y - 20) + ' M' + (x - 58) + ' ' + (y + 12) + ' L' + (x + 58) + ' ' + (y + 12) + ' M' + (x - 56) + ' ' + (y + 40) + ' L' + (x + 56) + ' ' + (y + 40) + '"/></g>' +
      '<path d="M' + (x - 40) + ' ' + (y + 70) + ' L' + (x - 30) + ' ' + (y + 96) + ' L' + (x + 30) + ' ' + (y + 96) + ' L' + (x + 40) + ' ' + (y + 70) + '" fill="#5A4636" ' + S2 + '/>' +
      '<path d="M' + (x - 70) + ' ' + (y - 60) + ' L' + (x - 112) + ' -10 M' + (x + 70) + ' ' + (y - 60) + ' L' + (x - 30) + ' -10" stroke="' + O + '" stroke-width="3" stroke-dasharray="6 4"/>' +
      '<rect x="' + (x - 58) + '" y="' + (y - 84) + '" width="116" height="22" rx="4" fill="#3A3A44" ' + S1 + '/><text x="' + x + '" y="' + (y - 68) + '" text-anchor="middle" font-family="Rammetto One, Arial Black, sans-serif" font-size="11" fill="#F2E6D3">MÜLLSCHACHT</text></g>';
  }
  function build() {
    var o = '<svg viewBox="0 0 ' + PBG.W + ' ' + PBG.H + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" class="pb-scene-svg">';
    o += '<defs><linearGradient id="pbBsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F7C77E"/><stop offset=".45" stop-color="#E08A5A"/><stop offset="1" stop-color="#8A4A4E"/></linearGradient>' +
      '<linearGradient id="pbBground" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7A563C"/><stop offset="1" stop-color="#4E3626"/></linearGradient>' +
      '<radialGradient id="pbBsun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFF1C2"/><stop offset="1" stop-color="#FFF1C2" stop-opacity="0"/></radialGradient>' +
      '<pattern id="pbBdots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="#2A1B12" opacity=".18"/><circle cx="12" cy="11" r="1" fill="#FFE7C2" opacity=".08"/></pattern>' +
      '<pattern id="pbBcob" width="24" height="16" patternUnits="userSpaceOnUse"><g fill="#2A1B12" opacity=".13"><ellipse cx="6" cy="4" rx="5" ry="3.2"/><ellipse cx="18" cy="4" rx="5" ry="3.2"/><ellipse cx="0" cy="12" rx="5" ry="3.2"/><ellipse cx="12" cy="12" rx="5" ry="3.2"/><ellipse cx="24" cy="12" rx="5" ry="3.2"/></g></pattern></defs>';
    /* Himmel mit Smog und ferner Sonne */
    o += '<rect width="1000" height="620" fill="url(#pbBsky)"/><circle cx="160" cy="70" r="120" fill="url(#pbBsun)" opacity=".7"/>';
    o += '<g fill="#F4D9B0" opacity=".35"><ellipse cx="830" cy="40" rx="110" ry="14"/><ellipse cx="120" cy="190" rx="140" ry="12"/><ellipse cx="900" cy="230" rx="90" ry="10"/></g>';
    /* Ferne Schrottberge mit Hütten, in denen schon Licht brennt */
    o += pileSil('0 300 L40 220 L80 250 L120 190 L170 230 L210 170 L260 220 L300 200 L330 250 L330 330 L0 330', '#9A6450') + pileSil('670 330 L670 250 L700 210 L740 240 L790 180 L830 220 L880 170 L930 230 L1000 200 L1000 330', '#9A6450');
    o += '<g fill="#7A4A3E">' + [[30, 232, 16, 12], [112, 200, 18, 14], [204, 182, 14, 12], [292, 214, 16, 12], [736, 244, 16, 12], [786, 192, 18, 14], [876, 182, 16, 12], [962, 214, 18, 14]].map(function (b) { return '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '"/><path d="M' + (b[0] - 3) + ' ' + b[1] + ' L' + (b[0] + b[2] / 2) + ' ' + (b[1] - 7) + ' L' + (b[0] + b[2] + 3) + ' ' + b[1] + ' Z"/><rect x="' + (b[0] + 4) + '" y="' + (b[1] + 3) + '" width="4" height="4" fill="' + LIT + '"/>'; }).join('') + '</g>';
    o += '<g opacity=".55" fill="#6B3E33"><rect x="70" y="196" width="10" height="40"/><rect x="250" y="180" width="8" height="46"/><path d="M820 168 L830 120 L840 168 Z"/><rect x="900" y="160" width="12" height="60"/><circle cx="906" cy="156" r="8"/></g>';
    o += bulbs(120, 196, 204, 180, 5) + bulbs(786, 190, 876, 180, 5);
    o += crows(70, 120) + crows(890, 70) + balloon(940, 132);
    /* Boden */
    o += '<path d="M0 300 C120 270 220 300 330 290 C420 280 580 280 670 290 C780 300 880 270 1000 300 L1000 620 L0 620 Z" fill="url(#pbBground)" ' + S2 + '/>';
    o += '<rect y="290" width="1000" height="330" fill="url(#pbBdots)"/>';
    /* Trampelpfade zwischen den Siedlungen */
    o += '<path d="M0 520 C60 500 120 520 190 500 C220 492 236 470 262 456 M1000 520 C940 500 880 520 810 500 C780 492 764 470 738 456 M372 300 C400 318 430 330 470 336 M628 300 C600 318 570 330 530 336" fill="none" stroke="#9A7A5A" stroke-width="9" stroke-linecap="round" opacity=".55"/>';
    /* Schrotthaufen zwischen den Zufahrten, oben drauf wohnt jemand */
    o += pileSil('300 300 L330 250 L360 270 L380 236 L420 262 L440 300', '#8A6A4E') + pileSil('560 300 L580 262 L620 238 L640 270 L670 250 L700 300', '#8A6A4E');
    o += pileSil('0 620 L0 420 L40 380 L70 410 L110 360 L160 400 L200 430 L230 470 L250 620', '#6E5240') + pileSil('1000 620 L1000 420 L960 380 L930 410 L890 360 L840 400 L800 430 L770 470 L750 620', '#6E5240');
    /* Westen: Kran mit Wohncontainer, Hütte auf Stelzen, Wohnbus, Reifengarten */
    o += crane(26, 560) + hangHouse(130, 512);
    o += hut(198, 482, 40, 28, { c: '#C8562E', roof: 'gable', rc: '#7FA0A8', stilts: 20, ladder: 1, win: 1, chim: 1, rib: 1, patch: '#E0A526' });
    o += tireGarden(52, 470, true) + busHouse(118, 606);
    o += guy(226, 540, 0.75, '#7BC27E', { wave: 1, hat: '#E0A526' }) + dog(202, 548);
    /* Osten: Ölsee mit Angler und Leuchtturm, Lagerfeuer, Windrad, Hütte mit Schüssel */
    o += hut(902, 404, 44, 30, { c: '#5FB3B3', roof: 'shed', rc: '#C8562E', stilts: 18, win: 2, lit: 'some', dish: 1, rib: 1 });
    o += windmill(968, 420) + hut(950, 470, 40, 30, { c: '#E0A526', roof: 'round', rc: '#9AA3A8', win: 1, chim: -1, patch: '#C8562E' });
    o += crate(800, 476, 0.7, 8) + barrel(780, 500, 0.75, -12, '#E8B93A') + campfire(840, 528);
    o += oilPond(880, 588) + lighthouse(970, 612) + tire(774, 606, 14, -4);
    /* Hinten: kleine Siedlungen auf den Haufen, dampfende Rohre */
    o += pipe(640, 345, 70, -12) + steam(704, 330, 0.8) + pipe(290, 360, 60, 10) + steam(290, 352, 0.7);
    o += hut(398, 302, 30, 22, { c: '#E0A526', roof: 'shed', rc: '#5A4636', win: 1, chim: 1 }) + hut(432, 330, 26, 20, { c: '#7FA0A8', roof: 'gable', rc: '#C8562E', win: 1, door: false });
    o += hut(602, 302, 30, 22, { c: '#A98BDB', roof: 'gable', rc: '#7A868F', win: 1, ant: 1 }) + hut(568, 330, 26, 20, { c: '#C9A06A', roof: 'flat', rc: '#5A4636', win: 1, door: false });
    o += laundry(412, 314, 432, 324) + tv(630, 322, 0.6, -10) + barrel(446, 356, 0.6, 6, '#7FA0A8') + barrel(552, 356, 0.65, -8);
    /* Hochglanz, Stechuhr, Müllschacht */
    o += waterTower(356, 268) + billboard(648, 244);
    /* Zufahrten, Stadt, darüber Hochglanz, Stechuhr und Müllschacht */
    o += lane('W') + lane('O') + lane('H') + city();
    o += hochglanz() + clockBody() + chuteBody();
    o += '</svg>';
    return o;
  }
  return function () { if (!cache) cache = build(); return cache; };
})();

/* Stechuhr-Zifferblatt: Zeiger rückt zum Klingeln vor, Lampen zählen die Runden, fällig = rot */
PBA.clock = function (left, takt, due) {
  var O = '#2A1B12', n = Math.max(1, takt || 3), done = Math.max(0, n - Math.max(0, left)), ang = due ? 0 : -150 + 300 * (done / n);
  var lamps = '', col = due ? '#FF5A3C' : left <= 1 ? '#FF8A3C' : '#F2C95A';
  for (var i = 0; i < n; i++) { var a = (-150 + 300 * (i + 0.5) / n) * Math.PI / 180, x = 50 + 41 * Math.sin(a), y = 50 - 41 * Math.cos(a), on = i < done || due; lamps += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" fill="' + (on ? col : '#3A3A44') + '" stroke="' + O + '" stroke-width="2"/>'; }
  var ticks = ''; for (var t = 0; t < 12; t++) { var b = t * 30 * Math.PI / 180; ticks += '<path d="M' + (50 + 30 * Math.sin(b)).toFixed(1) + ' ' + (50 - 30 * Math.cos(b)).toFixed(1) + ' L' + (50 + 34 * Math.sin(b)).toFixed(1) + ' ' + (50 - 34 * Math.cos(b)).toFixed(1) + '" stroke="' + O + '" stroke-width="2"/>'; }
  return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="48" fill="' + (due ? '#5A1E18' : '#20303A') + '" stroke="' + O + '" stroke-width="3"/><circle cx="50" cy="50" r="36" fill="' + (due ? '#FFD9CC' : '#FFF9EE') + '" stroke="' + O + '" stroke-width="3"/>' + ticks + lamps +
    '<g class="pb-tick"><path d="M50 50 L50 16" stroke="#C63D35" stroke-width="1.4"/></g><g transform="rotate(' + ang.toFixed(1) + ' 50 50)"><path d="M50 50 L50 20" stroke="' + O + '" stroke-width="5" stroke-linecap="round"/><path d="M50 50 L50 22" stroke="#C63D35" stroke-width="2.5" stroke-linecap="round"/></g><path d="M50 50 L64 58" stroke="' + O + '" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="50" r="5" fill="#C63D35" stroke="' + O + '" stroke-width="2"/></svg>';
};

/* Bezirksgebäude, größer und mit mehr Kram als die kleinen Symbole */
PBA.dist = (function () {
  /* Die drei Bezirksgebäude, aus Schrott zusammengebaut. viewBox 140 × 100, Boden bei y 96. */
  var O = '#2A1B12', S = 'stroke="' + O + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"', S1 = 'stroke="' + O + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"', L = '#FFE27A';
  function ribs(x1, x2, y1, y2, step) { var d = ''; for (var x = x1 + step; x < x2 - 1; x += step) d += 'M' + x + ' ' + y1 + ' L' + x + ' ' + y2; return '<path d="' + d + '" stroke="' + O + '" stroke-width="1" opacity=".32"/>'; }
  function rivets(pts) { return pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.1" fill="' + O + '"/>'; }).join(''); }
  function puff(x, y, s) { return '<g class="pb-steam" fill="#E9DCC8" opacity=".6" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle r="6"/><circle cx="6" cy="-8" r="7"/><circle cx="1" cy="-17" r="6"/></g>'; }
  var B = {
    /* Schrottschmiede: Wellblech, Motorhaube als Dach, Dosenschornstein, glühende Esse, Amboss aus Eisenbahnschiene */
    W: puff(26, 12, 0.8) + '<g fill="#F2C95A"><circle cx="36" cy="16" r="1.6"/><circle cx="16" cy="10" r="1.3"/><circle cx="40" cy="8" r="1.1"/></g>' +
      '<rect x="18" y="18" width="14" height="13" rx="2" fill="#9AA3A8" ' + S1 + '/><rect x="16" y="31" width="18" height="16" rx="2" fill="#C8562E" ' + S1 + '/><rect x="18" y="47" width="14" height="16" rx="2" fill="#7FA0A8" ' + S1 + '/><path d="M18 24 L32 24 M16 39 L34 39 M18 55 L32 55" stroke="' + O + '" stroke-width="1" opacity=".4"/>' +
      '<path d="M24 96 L24 50 L114 42 L114 96 Z" fill="#B0522C" ' + S + '/>' + ribs(24, 114, 48, 95, 6) +
      '<rect x="88" y="54" width="20" height="22" rx="3" fill="#5FB3B3" ' + S1 + ' transform="rotate(4 98 65)"/><rect x="91" y="57" width="13" height="8" rx="2" fill="#20303A" ' + S1 + ' transform="rotate(4 98 65)"/>' +
      '<path d="M28 60 L38 60 L33 52 Z" fill="#E8B93A" ' + S1 + '/>' +
      '<path d="M14 54 L120 36 L122 45 L16 63 Z" fill="#5FB3B3" ' + S + '/><path d="M40 52 L94 43" stroke="#F2E6D3" stroke-width="3.4"/><path d="M40 52 L94 43" stroke="' + O + '" stroke-width="1" stroke-dasharray="3 4" opacity=".5"/>' + rivets([[20, 58], [116, 41], [68, 50]]) +
      '<g transform="translate(66 60)"><circle r="7" fill="#E8B93A" ' + S1 + '/><circle r="2.6" fill="' + O + '"/><path d="M0 -10 L0 -7 M0 7 L0 10 M-10 0 L-7 0 M7 0 L10 0 M-7 -7 L-5 -5 M5 5 L7 7 M7 -7 L5 -5 M-5 5 L-7 7" stroke="' + O + '" stroke-width="2.4"/></g>' +
      '<path d="M40 96 L40 80 C40 68 62 68 62 80 L62 96 Z" fill="' + O + '"/><path d="M44 96 L44 82 C44 73 58 73 58 82 L58 96 Z" fill="#E0702F"/><path d="M47 96 C46 88 50 86 51 80 C53 86 56 88 55 96 Z" fill="#F2C95A"/>' +
      '<circle cx="104" cy="84" r="7" fill="none" stroke="' + O + '" stroke-width="3.4"/><circle cx="104" cy="84" r="7" fill="none" stroke="#9AA3A8" stroke-width="1.6"/>' +
      '<path d="M66 78 L92 78 L92 82 L86 83 L84 87 L90 91 L70 91 L76 87 L74 83 L68 82 Z" fill="#3A3A44" ' + S1 + '/><path d="M74 76 L86 76" stroke="#F2C95A" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="72" y="91" width="16" height="5" fill="#7A3A22" ' + S1 + '/>' +
      '<path d="M96 96 L102 74" stroke="#A77B52" stroke-width="2.6" stroke-linecap="round"/><rect x="96" y="69" width="12" height="6" rx="1" fill="#5A4A42" ' + S1 + ' transform="rotate(16 102 72)"/>' +
      '<rect x="4" y="78" width="16" height="18" rx="2" fill="#5FB3B3" ' + S1 + '/><path d="M4 84 L20 84" ' + S1 + '/><path d="M8 78 L6 66 M14 78 L16 66" ' + S1 + ' fill="none"/>' +
      '<rect x="118" y="80" width="18" height="16" fill="#A77B52" ' + S1 + '/><path d="M118 80 L136 96 M136 80 L118 96" stroke="#7A5634" stroke-width="1.6"/>',
    /* Kneipe „Zum Rostigen Eimer“: Container unten, Wohnwagen oben, Eimer als Schild, Fasstisch vor der Tür */
    H: puff(78, 10, 0.7) + '<rect x="75" y="10" width="6" height="18" fill="#5A4636" ' + S1 + '/>' +
      '<rect x="12" y="24" width="72" height="34" rx="9" fill="#F2E6D3" ' + S + ' transform="rotate(-2 48 41)"/><path d="M14 46 L82 43" stroke="#E0A526" stroke-width="4"/>' +
      '<rect x="20" y="30" width="20" height="11" rx="4" fill="' + L + '" ' + S1 + ' transform="rotate(-2 30 35)"/><rect x="52" y="29" width="20" height="11" rx="4" fill="' + L + '" ' + S1 + ' transform="rotate(-2 62 34)"/>' +
      '<path d="M34 24 C34 16 50 16 50 24" fill="#9AA3A8" ' + S1 + '/><path d="M36 22 L48 22" stroke="' + O + '" stroke-width="1" opacity=".4"/>' +
      '<rect x="4" y="56" width="90" height="40" fill="#C63D35" ' + S + '/>' + ribs(4, 94, 58, 95, 5) +
      '<rect x="12" y="64" width="20" height="14" fill="' + L + '" ' + S1 + '/><path d="M22 64 L22 78 M12 71 L32 71" stroke="' + O + '" stroke-width="1.4"/>' +
      '<rect x="66" y="64" width="20" height="14" fill="' + L + '" ' + S1 + '/><path d="M76 64 L76 78 M66 71 L86 71" stroke="' + O + '" stroke-width="1.4"/>' +
      '<rect x="40" y="66" width="18" height="30" fill="#3A2416" ' + S1 + '/><rect x="41" y="74" width="8" height="14" fill="#A77B52" ' + S1 + '/><rect x="49" y="74" width="8" height="14" fill="#A77B52" ' + S1 + '/>' +
      '<path d="M40 62 L58 62" stroke="#E0A526" stroke-width="3"/>' +
      '<path d="M100 96 L100 16 L132 16" fill="none" stroke="' + O + '" stroke-width="4" stroke-linecap="round"/><path d="M100 96 L100 16 L132 16" fill="none" stroke="#9AA3A8" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M124 16 L124 24" ' + S1 + '/><path d="M114 26 L134 26 L130 46 L118 46 Z" fill="#9AA3A8" ' + S + '/><path d="M116 34 L132 34" stroke="#C8562E" stroke-width="3" opacity=".8"/><circle cx="122" cy="40" r="2" fill="#C8562E"/>' +
      '<path d="M113 26 C113 20 117 22 119 20 C121 17 126 19 128 20 C132 19 136 22 135 26 Z" fill="#FFF6E0" ' + S1 + '/><path d="M114 26 C112 26 112 22 114 22" fill="none" ' + S1 + '/>' +
      '<g fill="' + L + '" ' + S1 + '><circle cx="18" cy="22" r="2.2"/><circle cx="30" cy="16" r="2.2" fill="#E0483A"/><circle cx="58" cy="12" r="2.2" fill="#5FB3B3"/><circle cx="86" cy="14" r="2.2"/></g><path d="M12 24 C30 12 60 8 100 18" fill="none" stroke="' + O + '" stroke-width="1"/>' +
      '<rect x="106" y="80" width="18" height="16" rx="3" fill="#A77B52" ' + S1 + '/><path d="M106 85 L124 85 M106 91 L124 91" stroke="' + O + '" stroke-width="1"/><rect x="104" y="77" width="22" height="4" rx="2" fill="#7A5634" ' + S1 + '/>' +
      '<rect x="108" y="69" width="6" height="8" fill="#F2C95A" ' + S1 + '/><rect x="117" y="70" width="6" height="7" fill="#F2C95A" ' + S1 + '/><path d="M108 69 C109 66 113 66 114 69" fill="#FFF6E0" ' + S1 + '/>' +
      '<rect x="128" y="86" width="9" height="10" rx="1.6" fill="#5FB3B3" ' + S1 + '/><path d="M128 89 L137 89" stroke="' + O + '" stroke-width="1"/>',
    /* Pfandautomat: Rückgabeautomat mit Rundumleuchte, Kistenstapel, Flaschenrutsche in einen Gitterkäfig */
    O: '<g class="pb-bulb"><path d="M64 14 C64 4 76 4 76 14 Z" fill="#F2C95A" ' + S1 + '/><path d="M58 6 L54 2 M82 6 L86 2 M70 0 L70 -4" stroke="#F2C95A" stroke-width="2" stroke-linecap="round"/></g>' +
      '<path d="M36 18 L70 10 L104 18 L104 22 L36 22 Z" fill="#C8562E" ' + S + '/>' + ribs(36, 104, 13, 22, 6) +
      '<rect x="42" y="22" width="56" height="74" rx="5" fill="#3E9E8C" ' + S + '/><rect x="48" y="28" width="44" height="15" rx="2" fill="#20303A" ' + S1 + '/><text x="70" y="39.5" text-anchor="middle" font-size="10" font-family="monospace" font-weight="700" fill="#7FE0A0">PFAND</text>' +
      '<ellipse cx="70" cy="56" rx="11" ry="8" fill="#9AA3A8" ' + S1 + '/><ellipse cx="70" cy="56" rx="7" ry="5" fill="' + O + '"/>' +
      '<circle cx="54" cy="72" r="3.4" fill="#E0483A" ' + S1 + '/><circle cx="86" cy="72" r="3.4" fill="#E8B93A" ' + S1 + '/><rect x="60" y="80" width="20" height="7" rx="2" fill="' + O + '"/><circle cx="74" cy="86" r="3" fill="#E8B93A" ' + S1 + '/>' +
      '<path d="M86 80 L96 92 M96 80 L86 92" stroke="#C9CED1" stroke-width="4" opacity=".9"/><path d="M86 80 L96 92 M96 80 L86 92" stroke="' + O + '" stroke-width="1" opacity=".3"/>' +
      '<rect x="4" y="74" width="34" height="22" fill="#E0A526" ' + S1 + '/><path d="M4 82 L38 82" stroke="' + O + '" stroke-width="1.2"/><rect x="8" y="54" width="28" height="20" fill="#E0483A" ' + S1 + '/><path d="M8 61 L36 61" stroke="' + O + '" stroke-width="1.2"/>' +
      '<g ' + S1 + '><rect x="11" y="44" width="5" height="11" rx="1.5" fill="#7BC27E"/><rect x="18" y="42" width="5" height="13" rx="1.5" fill="#8E5A2E"/><rect x="25" y="45" width="5" height="10" rx="1.5" fill="#7BC27E"/><rect x="9" y="66" width="5" height="9" rx="1.5" fill="#8E5A2E"/><rect x="28" y="65" width="5" height="10" rx="1.5" fill="#7BC27E"/></g>' +
      '<path d="M98 44 L118 66" stroke="' + O + '" stroke-width="9" stroke-linecap="round"/><path d="M98 44 L118 66" stroke="#9AA3A8" stroke-width="6" stroke-linecap="round"/><rect x="104" y="50" width="4" height="7" rx="1" fill="#7BC27E" ' + S1 + ' transform="rotate(-42 106 53)"/>' +
      '<rect x="104" y="66" width="32" height="30" fill="rgba(42,27,18,.25)" ' + S1 + '/><path d="M110 66 L110 96 M116 66 L116 96 M122 66 L122 96 M128 66 L128 96 M104 76 L136 76 M104 86 L136 86" stroke="' + O + '" stroke-width="1"/>' +
      '<g ' + S1 + '><rect x="108" y="82" width="5" height="12" rx="1.5" fill="#7BC27E" transform="rotate(20 110 88)"/><rect x="118" y="80" width="5" height="14" rx="1.5" fill="#8E5A2E" transform="rotate(-14 120 87)"/><rect x="127" y="84" width="5" height="10" rx="1.5" fill="#7BC27E"/></g>'
  };
  return function (l) { return '<svg viewBox="0 -6 140 104" aria-hidden="true" focusable="false">' + (B[l] || '') + '</svg>'; };
})();

PBA.props = (function () {
  var O = '#2A1B12', S = 'stroke="' + O + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  function nut(x, y, r, rot) { var p = ''; for (var i = 0; i < 6; i++) { var a = (rot + i * 60) * Math.PI / 180; p += (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(1) + ' ' + (y + r * Math.sin(a)).toFixed(1); } return '<path d="' + p + 'Z" fill="#9AA3A8" ' + S + '/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.45).toFixed(1) + '" fill="#3A2C21" ' + S + '/>'; }
  function screw(x, y, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><rect x="-3" y="0" width="6" height="26" fill="#B8BEC2" ' + S + '/><path d="M-3 6 L3 9 M-3 12 L3 15 M-3 18 L3 21" stroke="' + O + '" stroke-width="1.4"/><ellipse cx="0" cy="0" rx="8" ry="4" fill="#C9CED1" ' + S + '/><path d="M-4 0 L4 0" stroke="' + O + '" stroke-width="1.8"/></g>'; }
  function cap(x, y, r, c) { var p = ''; for (var i = 0; i < 21; i++) { var a = i / 21 * Math.PI * 2, rr = i % 2 ? r : r * 0.86; p += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); } return '<path d="' + p + 'Z" fill="' + c + '" ' + S + '/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.6).toFixed(1) + '" fill="none" stroke="' + O + '" stroke-width="1.4" opacity=".5"/>'; }
  var L = '<svg viewBox="0 0 160 360" preserveAspectRatio="xMinYMin meet" aria-hidden="true" focusable="false">' +
    '<circle cx="78" cy="96" r="44" fill="none" stroke="#3A2010" stroke-width="5" opacity=".35"/>' +
    '<circle cx="62" cy="70" r="40" fill="#E8E2D8" ' + S + '/><circle cx="62" cy="70" r="31" fill="#4A2A16" ' + S + '/><ellipse cx="52" cy="60" rx="10" ry="5" fill="#7A4A2E" opacity=".7"/>' +
    '<path d="M100 56 C126 54 128 88 100 86" fill="none" stroke="' + O + '" stroke-width="9"/><path d="M100 56 C126 54 128 88 100 86" fill="none" stroke="#E8E2D8" stroke-width="5"/>' +
    nut(40, 170, 11, 10) + nut(70, 190, 9, 40) + screw(110, 160, 70) + cap(50, 236, 15, '#E8B93A') + cap(96, 262, 13, '#C8562E') + nut(118, 228, 8, 20) +
    '<g transform="translate(18 290) rotate(-18)"><rect width="104" height="14" rx="3" fill="#E8B93A" ' + S + '/><path d="M104 0 L124 7 L104 14 Z" fill="#F2E6D3" ' + S + '/><path d="M118 5 L124 7 L118 9 Z" fill="' + O + '"/><rect width="14" height="14" rx="3" fill="#E0483A" ' + S + '/></g>' +
    '</svg>';
  var R = '<svg viewBox="0 0 160 360" preserveAspectRatio="xMaxYMin meet" aria-hidden="true" focusable="false">' +
    '<g transform="translate(28 30) rotate(12)"><path d="M0 8 L20 0 L48 6 L82 0 L100 14 L94 40 L104 70 L84 96 L50 90 L18 100 L4 72 L10 44 Z" fill="#FFF9EE" ' + S + '/>' +
    '<path d="M14 24 L84 20 M12 36 L70 34 M16 48 L88 46 M14 60 L60 58" stroke="#B8B0A0" stroke-width="2"/><path d="M30 6 L40 44 L22 96 M62 4 L56 50 L76 94" stroke="#D8CCB8" stroke-width="1.4" fill="none"/>' +
    '<text x="52" y="80" text-anchor="middle" font-size="11" font-weight="800" font-family="Arial Black,Arial,sans-serif" fill="#C63D35" transform="rotate(-8 52 80)">BESCHEID</text></g>' +
    screw(40, 170, -30) + nut(100, 186, 11, 0) + cap(64, 222, 14, '#5FB3B3') + nut(36, 262, 9, 30) + screw(110, 250, 110) + cap(120, 306, 12, '#E8B93A') +
    '<circle cx="62" cy="318" r="22" fill="#6E7A86" ' + S + '/><circle cx="62" cy="318" r="12" fill="#2E2622" ' + S + '/><path d="M44 306 A22 22 0 0 1 80 306" fill="none" stroke="#9AA3A8" stroke-width="4" opacity=".7"/>' +
    '</svg>';
  return function (side) { return side === 'r' ? R : L; };
})();
/* ---------------- Haldenhelden · Stil ----------------
   Eigenes <style id="pb-style">. Alle Klassen mit pb- vorne, seitenweite Regeln nur über body.pb-on. */
var PB_CSS = [
  'body.pb-on, body.pb-on .top { background: #17110D; color: #F2E6D3; } body.pb-on .top { border-bottom-color: #3A2C21; } body.pb-on::before { background: #17110D; }',
  'body.pb-on .mark .pips { background: #F2E6D3; } body.pb-on .mark .pips i { background: #17110D; } body.pb-on .mark { color: #F2E6D3; }',
  '.pb { --bg: #17110D; --p1: #241B15; --p2: #2E231B; --p3: #3A2C21; --ln: #4B3A2C; --tx: #F2E6D3; --dim: #BFAE96; --rust: #E0702F; --tox: #A8D14F; --gold: #E8B93A; --red: #E0483A; --teal: #5FB3B3;',
  '  --blech: #C8562E; --draht: #3E9E8C; --pfand: #D9A520; --funk: #8B6CC7; --none: #7A6A58; --gadget: #A8D14F;',
  '  min-height: calc(100dvh - 58px); color: var(--tx); font-family: var(--f-body); background: radial-gradient(900px 500px at 50% -10%, #3B2618 0%, transparent 70%), radial-gradient(#2A1F17 1.2px, transparent 1.4px) 0 0/22px 22px, var(--bg); }',
  '.pb *, .pb *::before, .pb *::after { box-sizing: border-box; }',
  ':where(.pb) button { font: inherit; color: inherit; }',
  '.pb :focus-visible { outline: 3px solid var(--tox); outline-offset: 2px; }',
  '.pb-h1 { font-family: var(--f-display); font-weight: 400; font-size: clamp(30px, 6vw, 56px); line-height: 1.02; margin: 0; letter-spacing: .5px; color: #FFE7C2; text-shadow: 3px 3px 0 #6B2A12; }',
  '.pb-h2 { font-family: var(--f-display); font-weight: 400; font-size: 20px; margin: 0 0 10px; color: #FFE7C2; }',
  '.pb-dim { color: var(--dim); } .pb-small { font-size: 13px; }',
  '.pb-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 40px; padding: 8px 16px; border-radius: 12px; border: 2px solid #5A4636; background: var(--p2); color: var(--tx); font-weight: 600; cursor: pointer; box-shadow: 0 3px 0 #0D0907; transition: transform .08s; }',
  '.pb-btn:hover:not(:disabled) { background: var(--p3); } .pb-btn:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 1px 0 #0D0907; }',
  '.pb-btn:disabled { opacity: .45; cursor: not-allowed; }',
  '.pb-btn.pri { background: var(--rust); border-color: #8E3618; color: #1B0F08; } .pb-btn.pri:hover:not(:disabled) { background: #F08446; }',
  '.pb-btn.tox { background: var(--tox); border-color: #5B7A1E; color: #16200A; } .pb-btn.tox:hover:not(:disabled) { background: #BDE265; }',
  '.pb-btn.sm { min-height: 32px; padding: 4px 10px; font-size: 13px; border-radius: 10px; }',
  '.pb-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 99px; background: var(--p3); font-size: 12px; font-weight: 600; color: var(--dim); }',
  '.pb-ic { display: inline-block; width: 18px; height: 18px; vertical-align: -4px; } .pb-ic svg { width: 100%; height: 100%; display: block; }',
  /* Menü */
  '.pb-menu { max-width: 1180px; margin: 0 auto; padding: 28px 16px 48px; display: grid; gap: 24px; }',
  '.pb-hero-top { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr); align-items: end; }',
  '.pb-sky { border-radius: 18px; overflow: hidden; border: 3px solid #2A1B12; height: clamp(150px, 24vw, 260px); } .pb-sky svg { width: 100%; height: 100%; display: block; }',
  '.pb-lead { max-width: 64ch; margin: 0; color: var(--dim); font-size: 17px; }',
  '.pb-cols { display: grid; gap: 24px; grid-template-columns: minmax(0, 1fr); } @media (min-width: 900px) { .pb-cols { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); } }',
  '.pb-chap { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 12px 14px; border-radius: 14px; background: var(--p1); border: 2px solid var(--ln); margin-bottom: 8px; }',
  '.pb-chap.off { opacity: .55; } .pb-chap b { display: block; } .pb-num { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--p3); font-family: var(--f-display); color: var(--gold); }',
  '.pb-sheet { display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 12px; padding: 12px; border-radius: 14px; background: var(--p1); border: 2px solid var(--ln); border-left: 6px solid var(--hc); margin-bottom: 10px; }',
  '.pb-sheet .pb-por { width: 84px; height: 84px; } .pb-por svg { width: 100%; height: 100%; display: block; border-radius: 12px; }',
  '.pb-xp { height: 6px; border-radius: 3px; background: var(--p3); overflow: hidden; margin: 4px 0; } .pb-xp i { display: block; height: 100%; background: var(--gold); }',
  '.pb-path { margin-top: 6px; font-size: 13px; } .pb-path b { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--dim); }',
  '.pb-path ol { margin: 2px 0 0; padding-left: 18px; color: var(--dim); } .pb-path li.on { color: var(--tox); font-weight: 600; }',
  /* Aufbau */
  '.pb-pick { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); }',
  '.pb-pc { text-align: left; padding: 10px; border-radius: 14px; background: var(--p1); border: 3px solid var(--ln); cursor: pointer; display: grid; grid-template-columns: 70px minmax(0, 1fr); gap: 10px; }',
  '.pb-pc[aria-pressed="true"] { border-color: var(--hc); box-shadow: 0 0 0 3px rgba(168,209,79,.15), 0 0 24px -6px var(--hc); }',
  '.pb-pc .pb-por { width: 70px; height: 70px; }',
  '.pb-seg { display: inline-flex; gap: 4px; padding: 4px; border-radius: 12px; background: var(--p1); border: 2px solid var(--ln); flex-wrap: wrap; }',
  '.pb-seg button { border: 0; background: transparent; padding: 6px 12px; border-radius: 9px; cursor: pointer; font-weight: 600; color: var(--dim); }',
  '.pb-seg button[aria-pressed="true"] { background: var(--rust); color: #1B0F08; }',
  '.pb-sel { margin-top: 8px; width: 100%; padding: 6px 8px; border-radius: 9px; background: var(--p2); color: var(--tx); border: 2px solid var(--ln); font: inherit; }',
  /* Spieltisch */
  '.pb-game { display: grid; gap: 10px; padding: 10px 12px 12px; grid-template-columns: minmax(0, 1fr); }',
  '.pb-pips { display: flex; gap: 3px; margin-top: 3px; } .pb-pips i { width: 11px; height: 11px; border-radius: 3px; background: var(--p3); border: 1px solid #5A4636; } .pb-pips i.on { background: var(--red); border-color: #7A1F18; }',
  '.pb-panel { background: var(--p1); border: 2px solid var(--ln); border-radius: 16px; padding: 10px; min-width: 0; }',
  '.pb-ph { display: flex; align-items: baseline; gap: 8px; margin: 0 0 8px; } .pb-ph h2 { font-family: var(--f-display); font-weight: 400; font-size: 15px; margin: 0; color: #FFE7C2; }',
  /* Bösewichte */
  '.pb-lpbar { display: block; height: 8px; border-radius: 4px; background: #120C09; overflow: hidden; margin-top: 3px; border: 1px solid #000; } .pb-lpbar i { display: block; height: 100%; background: linear-gradient(90deg, #E0483A, #F08446); }',
  '.pb-lpbar.hero i { background: linear-gradient(90deg, #7FBF4A, #A8D14F); }',
  /* Brett */
  /* Markt */
  '.pb-sub { font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--dim); font-weight: 700; margin: 6px 0 4px; }',
  /* Spielerplatz */
  '.pb-mode { display: flex; flex-wrap: wrap; gap: 6px 8px; align-items: center; padding: 4px 8px; border-radius: 10px; background: rgba(168,209,79,.14); border: 1px solid rgba(168,209,79,.5); font-size: 13px; }',
  '.pb-card { position: relative; width: 110px; height: 134px; padding: 0; border-radius: 12px; border: 2px solid #2A1B12; background: #F2E6D3; color: #2A1B12; text-align: left; cursor: pointer; display: grid; grid-template-rows: 7px 42px auto 1fr; overflow: hidden; box-shadow: 0 6px 14px rgba(0,0,0,.45); transition: transform .15s; }',
  '.pb-card .pb-gs { background: var(--gc); } .pb-card .pb-art { background: color-mix(in srgb, var(--gc) 30%, #F2E6D3); display: grid; place-items: center; } .pb-card .pb-art svg { height: 40px; }',
  '.pb-card .pb-cn { font-weight: 800; font-size: 12px; line-height: 1.1; padding: 4px 6px 0; hyphens: auto; overflow-wrap: anywhere; } .pb-card .pb-ct { font-size: 9.5px; text-transform: uppercase; letter-spacing: .06em; color: #7A6A58; padding: 0 6px; font-weight: 700; }',
  '.pb-card .pb-cx { font-size: 10.5px; line-height: 1.2; padding: 3px 6px; color: #3A2C21; }',
  '.pb-card.junk { background: #CFC4B4; } .pb-card.sel { outline: 4px solid var(--tox); outline-offset: 1px; transform: translateY(-10px); } .pb-card.dim { opacity: .45; }',
  /* Overlays */
  '.pb-ov { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; padding: 16px; background: rgba(10,7,5,.72); backdrop-filter: blur(2px); }',
  '.pb-dlg { width: min(560px, 100%); max-height: calc(100dvh - 32px); overflow: auto; padding: 18px; border-radius: 18px; background: var(--p1); border: 3px solid #5A4636; box-shadow: 0 20px 60px rgba(0,0,0,.6); color: var(--tx); }',
  '.pb-dlg h2 { font-family: var(--f-display); font-weight: 400; font-size: 22px; margin: 0 0 8px; color: #FFE7C2; } .pb-dlg p { margin: 6px 0; }',
  '.pb-opts { display: grid; gap: 6px; margin-top: 12px; } .pb-opts .pb-btn { justify-content: flex-start; text-align: left; }',
  '.pb-ev { position: relative; padding: 16px; border-radius: 16px; background: #F2E6D3; color: #2A1B12; border: 3px solid #2A1B12; box-shadow: 0 10px 0 #0D0907; }',
  '.pb-ev .pb-evk { font-size: 11px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: #8E3618; } .pb-ev h3 { font-family: var(--f-display); font-weight: 400; font-size: clamp(22px, 4vw, 30px); margin: 4px 0 6px; line-height: 1.05; }',
  '.pb-ev.gross { background: #FFE1B8; border-color: #8E3618; } .pb-ev ul { margin: 8px 0 0; padding-left: 18px; font-size: 14px; } .pb-ev .pb-evp { float: right; width: 70px; height: 70px; margin: 0 0 6px 10px; }',
  '.pb-ev.flip { animation: pbFlip .35s ease-out; } @keyframes pbFlip { from { transform: rotateY(80deg) scale(.9); opacity: .2; } to { transform: none; opacity: 1; } }',
  '.pb-stack { display: grid; place-items: center; height: 170px; } .pb-stack div { width: 120px; height: 160px; border-radius: 14px; border: 3px solid #2A1B12; background: repeating-linear-gradient(45deg, #8E3618 0 10px, #C8562E 10px 20px); box-shadow: 6px 6px 0 #2A1B12, 12px 12px 0 #5A4636; display: grid; place-items: center; font-family: var(--f-display); font-size: 40px; color: #FFE7C2; }',
  '.pb-trans { position: fixed; inset: 0; z-index: 70; display: grid; place-items: center; background: rgba(10,7,5,.55); cursor: pointer; }',
  '.pb-tband { width: 100%; padding: 22px 16px; display: flex; gap: 18px; align-items: center; justify-content: center; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--hc) 55%, #17110D) 20%, color-mix(in srgb, var(--hc) 55%, #17110D) 80%, transparent); border-block: 3px solid var(--hc); animation: pbBand 1.9s ease-in-out forwards; }',
  '.pb-tband .pb-por { width: 96px; height: 96px; } .pb-tband b { display: block; font-family: var(--f-display); font-weight: 400; font-size: clamp(30px, 6vw, 54px); color: #FFE7C2; text-shadow: 3px 3px 0 #2A1B12; line-height: 1; }',
  '@keyframes pbBand { 0% { transform: translateX(-60px); opacity: 0; } 18% { transform: none; opacity: 1; } 82% { transform: none; opacity: 1; } 100% { transform: translateX(60px); opacity: 0; } }',
  '.pb-log { font-size: 13px; } .pb-log h3 { font-size: 12px; text-transform: uppercase; letter-spacing: .1em; color: var(--dim); margin: 10px 0 4px; } .pb-log p { margin: 2px 0; }',
  '.pb-pickc { display: flex; flex-wrap: wrap; gap: 6px; } .pb-pickc .pb-btn[aria-pressed="true"] { background: var(--tox); color: #16200A; border-color: #5B7A1E; }',
  '.pb-end { max-width: 900px; margin: 0 auto; padding: 28px 16px 48px; display: grid; gap: 18px; }',
  '.pb-stepper { display: inline-flex; align-items: center; gap: 6px; } .pb-stepper b { min-width: 32px; text-align: center; font-size: 20px; }',
  /* ---------- Version 2 ---------- */
  '.pb-btn { white-space: nowrap; } .pb-opts .pb-btn, .pb-pickc .pb-btn { white-space: normal; }',
  '.pb-linger { display: flex; flex-wrap: wrap; gap: 4px; } .pb-linger .pb-chip { background: rgba(224,72,58,.18); color: #FFC2B8; border: 1px solid rgba(224,72,58,.45); }',
  '.pb-chip.tox { background: rgba(168,209,79,.18); color: #D8EFA8; border: 1px solid rgba(168,209,79,.45); } .pb-chip.gold { background: var(--gold); color: #2A1B12; }',
  /* Räumkommando: Akte, Bösewichte, Nebenjobs, Wunschkonzert */
  '.pb-vilp { display: grid; gap: 8px; align-content: start; min-width: 0; }',
  '.pb-akte { display: flex; gap: 4px; flex-wrap: wrap; align-items: center; } .pb-akte span { font-size: 11px; font-weight: 700; color: var(--dim); padding: 2px 7px; border-radius: 99px; background: var(--p2); border: 1px solid var(--ln); white-space: nowrap; }',
  '.pb-akte span.on { color: #16200A; background: var(--tox); border-color: #5B7A1E; } .pb-akte span.done { text-decoration: line-through; opacity: .6; } .pb-aktt { font-size: 12px; color: var(--dim); margin: -2px 0 0; }',
  '.pb-vlist { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: thin; }',
  '.pb-vc { flex: 0 0 auto; width: 210px; text-align: left; display: grid; grid-template-columns: 46px minmax(0, 1fr); gap: 2px 8px; padding: 6px 8px; border-radius: 12px; background: var(--p2); border: 2px solid #5A4636; cursor: pointer; position: relative; }',
  '.pb-vc:hover { border-color: var(--rust); } .pb-vc .pb-por { width: 46px; height: 46px; } .pb-vc b { font-size: 13px; line-height: 1.15; } .pb-vc .pb-meta { font-size: 11px; color: var(--dim); display: block; }',
  '.pb-vc .pb-fl2 { grid-column: 1 / -1; font-size: 11px; line-height: 1.25; color: #FFC2B8; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; } .pb-vc .pb-fl2.off { text-decoration: line-through; opacity: .55; }',
  '.pb-vc.fled, .pb-vc.coming, .pb-vc.wait { opacity: .62; border-style: dashed; } .pb-vc.dead { opacity: .4; filter: grayscale(1); }',
  '.pb-side { display: grid; gap: 6px; align-content: start; min-width: 0; }',
  '.pb-mini { font-size: 11.5px; line-height: 1.25; padding: 5px 8px; border-radius: 10px; background: var(--p2); border: 1px solid var(--ln); }',
  '.pb-mini b { display: block; font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--dim); }',
  '.pb-mini.done { border-color: rgba(168,209,79,.6); color: #D8EFA8; } .pb-mini.fail { opacity: .5; text-decoration: line-through; }',
  '.pb-wish { display: block; margin-top: 2px; } .pb-wish .pb-dim { display: block; }',
  /* Handkarten: Kombo, Würfel, Bescheid */
  '.pb-card .pb-combo { position: absolute; left: 4px; top: 10px; font-size: 9px; font-weight: 800; padding: 1px 5px; border-radius: 6px; background: var(--gc); color: #fff; text-shadow: 0 1px 0 rgba(0,0,0,.4); box-shadow: 0 0 10px var(--gc); }',
  '.pb-card.combo { box-shadow: 0 0 0 3px var(--gc), 0 6px 14px rgba(0,0,0,.45); }',
  '.pb-card.besch { background: #F4E3E0; } .pb-card .pb-dicei { position: absolute; right: 4px; top: 10px; width: 16px; height: 16px; } .pb-card .pb-dicei svg { width: 100%; height: 100%; }',
  '.pb-card.pb-new { animation: pbDeal .45s ease-out; } @keyframes pbDeal { from { transform: translate(-60px, 20px) rotate(-12deg); opacity: 0; } to { opacity: 1; } }',
  /* Tableau */
  '.pb-tab { grid-column: 1 / -1; border-radius: 12px; border: 2px solid #2A1B12; overflow: hidden; background: var(--tm, #3A2C21); }',
  '.pb-tab .pb-tabh { position: relative; height: 30px; } .pb-tab .pb-tabh svg { width: 100%; height: 100%; display: block; } .pb-tab .pb-tabh .pb-btn { position: absolute; right: 4px; top: 3px; min-height: 24px; padding: 0 8px; font-size: 12px; }',
  '.pb-tab .pb-tabh b { position: absolute; left: 8px; top: 5px; font-family: var(--f-display); font-weight: 400; font-size: 14px; color: #FFE7C2; text-shadow: 2px 2px 0 #2A1B12; }',
  '.pb-tab .pb-tabb { padding: 5px 8px 6px; display: grid; gap: 5px; font-size: 11.5px; background: rgba(23,17,13,.6); } .pb-tab .pb-tabb .pb-btn.sm { min-height: 28px; padding: 2px 8px; font-size: 12px; }',
  '.pb-slots { display: flex; gap: 4px; flex-wrap: wrap; } .pb-slot { min-width: 26px; height: 26px; border-radius: 7px; border: 2px dashed #7A6A58; display: grid; place-items: center; font-size: 11px; font-weight: 700; color: var(--dim); }',
  '.pb-slot.on { border: 2px solid #2A1B12; background: var(--gold); color: #2A1B12; } .pb-slot.card { padding: 0 6px; background: #F2E6D3; color: #2A1B12; border: 2px solid #2A1B12; min-width: 0; max-width: 100%; }',
  '.pb-slot.card.sel { outline: 3px solid var(--tox); }',
  '.pb-murks { display: grid; grid-template-columns: 26px minmax(0, 1fr); gap: 6px; align-items: center; } .pb-murks .pb-diebox { width: 26px; height: 26px; } .pb-murks .pb-diebox svg { width: 100%; height: 100%; }',
  '.pb-tabrow { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }',
  '.pb-tabrow .pb-btn[aria-pressed="true"] { background: #7A5BB5; border-color: #3E2C66; color: #fff; }',
  /* Bot-Leiste */
  '.pb-botbar { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; padding: 6px 10px; border-radius: 10px; background: rgba(95,179,179,.16); border: 1px solid rgba(95,179,179,.55); font-size: 13px; }',
  '.pb-botbar b { color: #BFF3F0; } .pb-dots i { display: inline-block; width: 6px; height: 6px; margin: 0 1px; border-radius: 50%; background: #BFF3F0; animation: pbDot 1s infinite; } .pb-dots i:nth-child(2) { animation-delay: .2s; } .pb-dots i:nth-child(3) { animation-delay: .4s; }',
  '@keyframes pbDot { 0%, 100% { opacity: .2; } 50% { opacity: 1; } }',
  '.pb-hand.locked .pb-card { pointer-events: none; filter: saturate(.7); }',
  /* Abwurfphase als Seitenkarte, damit das Brett sichtbar bleibt */
  '.pb-ov.side { place-items: end; background: rgba(10,7,5,.28); backdrop-filter: none; }',
  '.pb-ov.side .pb-dlg { width: min(440px, 100%); max-height: calc(100dvh - 90px); margin-bottom: 8px; }',
  '.pb-ev .pb-evfl { font-style: italic; font-size: 13px; color: #6B5A48; margin: 6px 0 0; }',
  '.pb-ev .pb-evroll { display: flex; gap: 8px; align-items: center; margin-top: 8px; font-weight: 700; } .pb-ev .pb-evroll span { width: 34px; height: 34px; } .pb-ev .pb-evroll svg { width: 100%; height: 100%; }',
  '.pb-ev .pb-evp svg { width: 100%; height: 100%; } .pb-ev.lane .pb-evp { height: 48px; }',
  '.pb-zw { display: grid; gap: 10px; } .pb-zw .pb-zwart { height: 120px; border-radius: 14px; overflow: hidden; border: 3px solid #2A1B12; } .pb-zw .pb-zwart svg { width: 100%; height: 100%; display: block; }',
  /* Effekte */
  '.pb-pop { position: fixed; z-index: 90; pointer-events: none; font-family: var(--f-display); font-size: 22px; color: #FFE7C2; text-shadow: 2px 2px 0 #8E3618, -1px -1px 0 #2A1B12; animation: pbPop .9s ease-out forwards; }',
  '.pb-pop.heal { color: #D8EFA8; text-shadow: 2px 2px 0 #3B5A12; } .pb-pop.info { font-family: var(--f-body); font-weight: 800; font-size: 14px; }',
  '@keyframes pbPop { from { transform: translate(-50%, 0) scale(.7); opacity: 0; } 20% { transform: translate(-50%, -10px) scale(1.15); opacity: 1; } to { transform: translate(-50%, -44px) scale(1); opacity: 0; } }',
  '.pb-shake { animation: pbShake .45s ease-in-out; } @keyframes pbShake { 0%, 100% { transform: none; } 20% { transform: translateX(-4px) rotate(-2deg); } 40% { transform: translateX(4px) rotate(2deg); } 60% { transform: translateX(-3px); } 80% { transform: translateX(2px); } }',
  '.pb-flash { animation: pbFlash .6s ease-out; } @keyframes pbFlash { from { box-shadow: 0 0 0 6px rgba(224,72,58,.8); } to { box-shadow: 0 0 0 0 rgba(224,72,58,0); } }',
  '.pb-ghost { position: fixed; z-index: 85; pointer-events: none; border-radius: 10px; }',
  '.pb-dice { position: fixed; z-index: 88; pointer-events: none; display: grid; justify-items: center; gap: 4px; }',
  '.pb-dice .pb-bech { width: 70px; height: 70px; animation: pbBecher .55s ease-in-out; transform-origin: 50% 90%; } .pb-dice .pb-dw { width: 54px; height: 54px; animation: pbRoll .5s .5s ease-out both; }',
  '.pb-dice svg { width: 100%; height: 100%; display: block; } .pb-dice b { font-family: var(--f-display); font-weight: 400; font-size: 18px; color: #FFE7C2; text-shadow: 2px 2px 0 #2A1B12; animation: pbFade .3s .9s both; }',
  '@keyframes pbBecher { 0% { transform: rotate(0); } 20% { transform: rotate(-14deg); } 40% { transform: rotate(14deg); } 60% { transform: rotate(-10deg); } 100% { transform: rotate(80deg) translateX(10px); } }',
  '@keyframes pbRoll { from { transform: translate(-50px, -10px) rotate(-200deg) scale(.6); opacity: 0; } to { transform: none; opacity: 1; } } @keyframes pbFade { from { opacity: 0; } to { opacity: 1; } }',
  /* Ende */
  '.pb-unlock { display: grid; gap: 10px; padding: 14px; border-radius: 16px; background: linear-gradient(180deg, #2E3F1A, #241B15); border: 2px solid var(--tox); }',
  '.pb-unlock .pb-tabs2 { display: grid; gap: 8px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }',
  '.pb-locked { opacity: .5; }',
  /* ---------- Version 2.1: Kopfzeile, Schrottstadt, Förderband, Spielerplatz ---------- */
  '.pb-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; padding: 6px 12px; border-radius: 14px; background: var(--p1); border: 2px solid var(--ln); }',
  '.pb-bar .pb-t { font-family: var(--f-display); font-size: 15px; color: #FFE7C2; margin-right: auto; min-width: 0; } .pb-bar .pb-t small { display: block; font-family: var(--f-body); font-size: 12px; color: var(--dim); }',
  '.pb-g { display: grid; grid-template-columns: auto auto; align-items: center; gap: 1px 8px; padding: 3px 10px 4px; border-radius: 12px; background: #120C09; border: 2px solid #3A2C21; }',
  '.pb-g .pb-gl { grid-column: 1 / -1; display: flex; gap: 4px; align-items: center; font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--dim); font-weight: 700; } .pb-g .pb-gl .pb-ic { width: 14px; height: 14px; }',
  '.pb-g > b { font-family: var(--f-display); font-weight: 400; font-size: 22px; line-height: 1; color: #FFE7C2; } .pb-g > b small { font-size: 12px; color: var(--dim); } .pb-g > small { font-size: 11px; color: var(--dim); line-height: 1.15; max-width: 150px; }',
  '.pb-g .pb-pips { margin: 0; } .pb-g .pb-pips i { width: 13px; height: 15px; } .pb-g.hot { border-color: var(--red); box-shadow: 0 0 14px -4px var(--red); } .pb-g.hot > b { color: #FF9A8C; }',
  '.pb-barbtns { display: flex; gap: 6px; }',
  /* Brett: Szene mit festem Seitenverhältnis, darauf die Marken */
  '.pb-board { position: relative; min-width: 0; min-height: 0; border-radius: 16px; overflow: hidden; border: 3px solid #2A1B12; background: #3A2418; }',
  '.pb-stage { position: relative; width: 100%; aspect-ratio: 1000 / 620; container-type: size; }',
  '.pb-scene { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(100cqw, 161.29cqh); height: min(100cqh, 62cqw); container: pbscene / size; }',
  '.pb-scene > svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }',
  '.pb-lay { position: absolute; inset: 0; } .pb-lay > * { position: absolute; transform: translate(-50%, -50%); }',
  '.pb-fld { width: 8.4cqw; height: 6.8cqw; display: flex; align-items: center; justify-content: center; gap: .3cqw; pointer-events: none; } .pb-fld > * { pointer-events: auto; }',
  '.pb-vt { position: relative; flex: 0 0 auto; width: 6.2cqw; height: 6.2cqw; padding: 0; border: 0; background: none; cursor: pointer; color: var(--tx); }',
  '.pb-vtp { display: block; width: 100%; height: 100%; border-radius: 50%; overflow: hidden; border: .35cqw solid var(--vc); box-shadow: 0 0 0 .25cqw #2A1B12, 0 .6cqw 1cqw rgba(0,0,0,.55); background: #120C09; } .pb-vtp svg { width: 100%; height: 100%; display: block; }',
  '.pb-vt:hover .pb-vtp, .pb-vt:focus-visible .pb-vtp { box-shadow: 0 0 0 .3cqw var(--tox), 0 .6cqw 1cqw rgba(0,0,0,.55); }',
  '.pb-vtl { position: absolute; left: 10%; right: 10%; bottom: -.4cqw; height: .9cqw; border-radius: 1cqw; background: #120C09; border: .15cqw solid #000; overflow: hidden; } .pb-vtl i { display: block; height: 100%; background: linear-gradient(90deg, #E0483A, #F08446); }',
  '.pb-vtn { position: absolute; left: 50%; top: -1.7cqw; transform: translateX(-50%); white-space: nowrap; font-size: clamp(9px, 1.2cqw, 13px); font-weight: 800; padding: .05cqw .6cqw; border-radius: 1cqw; background: rgba(23,17,13,.92); color: #FFE7C2; border: .15cqw solid var(--vc); } .pb-vtn b { color: #FF9A8C; }',
  '.pb-fld.two { gap: 0; } .pb-fld.two .pb-vt { width: 5cqw; height: 5cqw; } .pb-fld.many .pb-vt { width: 4.2cqw; height: 4.2cqw; } .pb-fld.many { gap: 0; flex-wrap: wrap; } .pb-fld.many .pb-vtn, .pb-fld.two .pb-ht + .pb-ht { }',
  '.pb-ht { position: relative; flex: 0 0 auto; width: 3.8cqw; height: 3.8cqw; padding: 0; border-radius: 1cqw; border: .3cqw dashed #C9CED1; background: #2A221B; cursor: pointer; box-shadow: 0 .4cqw .8cqw rgba(0,0,0,.5); } .pb-ht.reach { border-style: solid; border-color: var(--tox); }',
  '.pb-htp { display: block; width: 100%; height: 100%; } .pb-htp svg { width: 100%; height: 100%; display: block; }',
  '.pb-ht b { position: absolute; right: -.7cqw; bottom: -.7cqw; min-width: 2cqw; height: 2cqw; padding: 0 .3cqw; border-radius: 1cqw; background: #E0483A; color: #fff; font-size: clamp(9px, 1.2cqw, 12px); display: grid; place-items: center; border: .15cqw solid #2A1B12; }',
  '.pb-hole2 { position: absolute; right: -.4cqw; bottom: -.2cqw; width: 3.2cqw; height: 2.2cqw; pointer-events: auto; } .pb-hole2 svg { width: 100%; height: 100%; display: block; }',
  '.pb-bar2 { display: flex; align-items: center; gap: .3cqw; pointer-events: none; } .pb-bar2 svg { width: 7cqw; height: 2.1cqw; display: block; filter: drop-shadow(0 .3cqw .4cqw rgba(0,0,0,.6)); } .pb-bar2 b { font-size: clamp(10px, 1.4cqw, 15px); font-weight: 800; color: #FFE7C2; text-shadow: 0 0 .4cqw #000, 0 0 .4cqw #000; }',
  '.pb-ltag { display: flex; gap: .4cqw; align-items: center; white-space: nowrap; font-size: clamp(9px, 1.2cqw, 13px); font-weight: 800; letter-spacing: .06em; text-transform: uppercase; padding: .25cqw .8cqw; border-radius: 1cqw; background: rgba(23,17,13,.85); color: #FFE7C2; border: .15cqw solid #5A4636; pointer-events: none; }',
  '.pb-ltag.freq { background: #4A2E7A; border-color: #C9B5F0; box-shadow: 0 0 1cqw rgba(169,139,219,.7); } .pb-ltag .pb-ic { width: 1.6cqw; height: 1.6cqw; }',
  '.pb-dwrap { width: 15.4cqw; }',
  '.pb-dist { position: relative; width: 100%; display: grid; justify-items: center; gap: .2cqw; padding: 0 0 .2cqw; border: 0; border-radius: 1.2cqw; background: none; color: var(--tx); cursor: pointer; }',
  '.pb-dist .pb-dart { transition: filter .2s; } .pb-dist:hover .pb-dart, .pb-dist:focus-visible .pb-dart { filter: drop-shadow(0 0 .45cqw var(--tox)); } .pb-dist:hover .pb-dname { border-color: var(--tox); }',
  '.pb-dist.here .pb-dart { filter: drop-shadow(0 0 .35cqw var(--hc)) drop-shadow(0 0 .15cqw var(--hc)); } .pb-dist.here .pb-dname { box-shadow: 0 0 0 .3cqw var(--hc), 0 .3cqw .6cqw rgba(0,0,0,.55); }',
  '.pb-dart { width: 13.4cqw; height: 9.96cqw; margin-bottom: -1.1cqw; } .pb-dart svg { width: 100%; height: 100%; display: block; overflow: visible; }',
  '.pb-dname { position: relative; font-family: var(--f-display); font-size: clamp(10px, 1.3cqw, 15px); color: #2A1B12; background: #D8B07A; border: .25cqw solid #2A1B12; border-radius: .6cqw; padding: .1cqw .8cqw .2cqw; line-height: 1.1; box-shadow: 0 .3cqw .6cqw rgba(0,0,0,.55); white-space: nowrap; }',
  '.pb-dseg { font-size: clamp(9px, 1.1cqw, 12px); line-height: 1.2; padding: .1cqw .6cqw; border-radius: .6cqw; background: rgba(23,17,13,.86); color: #D8EFA8; text-align: center; box-shadow: 0 .2cqw .5cqw rgba(0,0,0,.4); white-space: nowrap; } .pb-dseg .pb-ic { width: 1.4cqw; height: 1.4cqw; min-width: 11px; min-height: 11px; vertical-align: -.25cqw; } .pb-dseg b { color: var(--tox); }',
  '.pb-dist.down .pb-dname { background: repeating-linear-gradient(45deg, #A08A68 0 .8cqw, #7E6A4E .8cqw 1.6cqw); } .pb-dist.down .pb-dseg { background: rgba(40,14,10,.9); color: #FF9A8C; text-decoration: line-through; } .pb-dist.down .pb-dart, .pb-dist.down:hover .pb-dart { filter: grayscale(.75) brightness(.65); }',
  '.pb-marks2 { position: absolute; left: .2cqw; top: 5.4cqw; display: flex; gap: .3cqw; align-items: center; padding: .3cqw; border-radius: .6cqw; background: rgba(23,17,13,.8); } .pb-marks2 i { width: 1.5cqw; height: 1.5cqw; min-width: 10px; min-height: 10px; border-radius: .3cqw; border: .2cqw dashed #C9A06A; background: transparent; } .pb-marks2 i.on { border: .2cqw solid #2A1B12; background: var(--red); } .pb-marks2 b { font-size: 11px; color: #FF9A8C; }',
  '.pb-ruin2 { position: absolute; top: 38%; left: 50%; transform: translate(-50%, -50%) rotate(-12deg); font-family: var(--f-display); font-size: clamp(10px, 1.5cqw, 16px); color: #FF9A8C; border: .25cqw solid #FF9A8C; padding: 0 .6cqw; border-radius: .6cqw; background: rgba(23,17,13,.75); text-transform: uppercase; pointer-events: none; }',
  '.pb-dheroes { position: absolute; right: -1.6cqw; top: 4.6cqw; display: flex; gap: .2cqw; } .pb-dheroes .pb-por { width: 3.6cqw; height: 3.6cqw; min-width: 22px; min-height: 22px; } .pb-dheroes .pb-por svg { border-radius: 50%; border: .3cqw solid var(--hc); box-shadow: 0 .3cqw .6cqw rgba(0,0,0,.6); } .pb-dheroes .act svg { box-shadow: 0 0 0 .35cqw var(--tox), 0 .3cqw .6cqw rgba(0,0,0,.6); }',
  '.pb-clk { width: 9.6cqw; height: 9.6cqw; border-radius: 50%; pointer-events: none; } .pb-clk svg { width: 100%; height: 100%; display: block; }',
  '.pb-clk.warn { filter: drop-shadow(0 0 .8cqw #FF8A3C); } .pb-clk.due { animation: pbClk 1.2s ease-in-out infinite; filter: drop-shadow(0 0 1.6cqw #FF3C2A); } .pb-clk.calm.due, .pb-clk.calm.warn { filter: none; animation: none; }',
  '.pb-scene .pb-trash { animation: pbTrash 2.6s linear infinite; } @keyframes pbTrash { from { transform: translateY(-10px); opacity: 0; } 20% { opacity: .8; } to { transform: translateY(26px); opacity: 0; } }',
  '.pb-scene .pb-steam { animation: pbSteam 4s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; } @keyframes pbSteam { 0%, 100% { transform: translateY(0) scale(1); opacity: .5; } 50% { transform: translateY(-6px) scale(1.08); opacity: .8; } }',
  '.pb-scene .pb-bulb { animation: pbBulb 2s ease-in-out infinite alternate; } @keyframes pbBulb { from { opacity: 1; } to { opacity: .45; } }',
  '.pb-clk .pb-tick { transform-box: view-box; transform-origin: 50% 50%; animation: pbTick 6s steps(12) infinite; } .pb-clk.warn .pb-tick { animation-duration: 3s; } .pb-clk.due .pb-tick { animation-duration: 1.2s; } @keyframes pbTick { to { transform: rotate(360deg); } }',
  '@keyframes pbClk { 0%, 100% { transform: translate(-50%, -50%) rotate(-4deg); } 50% { transform: translate(-50%, -50%) rotate(4deg) scale(1.06); } }',
  '.pb-clkt { width: 17cqw; text-align: center; padding: .35cqw .6cqw; border-radius: 1cqw; background: rgba(23,17,13,.9); border: .2cqw solid #5A4636; font-size: clamp(9px, 1.1cqw, 12px); line-height: 1.2; color: var(--dim); pointer-events: none; }',
  '.pb-clkt b { display: block; font-size: clamp(10px, 1.3cqw, 14px); color: #FFE7C2; } .pb-clkt.warn { border-color: #FF8A3C; } .pb-clkt.warn b { color: #FFC08A; } .pb-clkt.due { border-color: #FF3C2A; background: #4A1410; animation: pbBlink 1s steps(2) infinite; } .pb-clkt.due b { color: #FFD0C4; }',
  '@keyframes pbBlink { 50% { border-color: #FFD0C4; box-shadow: 0 0 1.4cqw #FF3C2A; } }',
  '.pb-chute { width: 11.6cqw; text-align: center; color: #FFE7C2; pointer-events: none; } .pb-chn { display: block; font-size: clamp(9px, 1.05cqw, 12px); line-height: 1.15; } .pb-chn b { display: block; font-family: var(--f-display); font-weight: 400; font-size: clamp(18px, 3.6cqw, 38px); line-height: 1; text-shadow: .25cqw .25cqw 0 #2A1B12; }',
  '.pb-chs { display: block; margin-top: .5cqw; font-size: clamp(9px, 1cqw, 11px); color: #F6D2B4; }',
  '.pb-amt { width: 15cqw; display: grid; gap: .35cqw; justify-items: stretch; transform: translate(-50%, 0) !important; } .pb-amt b { font-size: clamp(9px, 1cqw, 11px); letter-spacing: .08em; text-transform: uppercase; color: #FFE7C2; text-shadow: 0 0 .4cqw #000; text-align: center; }',
  '.pb-amt span { font-size: clamp(9px, 1.05cqw, 12px); line-height: 1.2; padding: .3cqw .6cqw; border-radius: .5cqw; background: #FFF9EE; color: #2A1B12; border: .2cqw solid #C63D35; transform: rotate(-1.5deg); box-shadow: 0 .3cqw .6cqw rgba(0,0,0,.45); } .pb-amt span:nth-child(odd) { transform: rotate(1.2deg); } .pb-amt span.ok { border-color: #5B7A1E; }',
  '@container pbscene (min-width: 471px) and (max-width: 700px) { .pb-dart { width: 12.4cqw; height: 9.2cqw; } .pb-dseg { font-size: 9px; } .pb-dname { font-size: 10px; } .pb-clkt span { display: none; } }',
  '@container pbscene (max-width: 470px) { .pb-vtn, .pb-dseg, .pb-clkt span, .pb-chs, .pb-ltag { display: none; } .pb-dart { width: 16cqw; height: 11.9cqw; margin-bottom: 0; } .pb-dname { display: none; } .pb-marks2 { top: 7cqw; } .pb-clkt { width: 24cqw; } .pb-dist { padding: .6cqw .3cqw; } .pb-dwrap { width: 17cqw; } .pb-vt { width: 7.6cqw; height: 7.6cqw; } .pb-fld.two .pb-vt { width: 6cqw; height: 6cqw; } .pb-ht { width: 5cqw; height: 5cqw; } .pb-amt { width: 22cqw; } .pb-chn { font-size: 0; } .pb-chn b { font-size: 6cqw; } }',
  /* Förderband als Liste */
  '.pb-mkt { display: flex; flex-direction: column; gap: 6px; min-height: 0; } .pb-mkt .pb-ph { margin-bottom: 0; flex-wrap: wrap; } .pb-mkt .pb-sub { margin: 2px 0 0; }',
  '.pb-band2, .pb-dauer { display: grid; gap: 5px; } .pb-dauer { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
  '.pb-mr { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: stretch; border-radius: 10px; background: #F2E6D3; border: 2px solid #2A1B12; color: #2A1B12; overflow: hidden; box-shadow: inset 5px 0 0 var(--gc); min-height: 46px; }',
  '.pb-mr.cant { filter: saturate(.5) brightness(.78); } .pb-mr.empty { background: transparent; border-style: dashed; border-color: #4B3A2C; color: var(--dim); box-shadow: none; grid-template-columns: auto 1fr; align-items: center; min-height: 40px; }',
  '.pb-mrs { display: grid; place-content: center; justify-items: center; gap: 0; width: 34px; padding-left: 5px; background: rgba(42,27,18,.08); font-size: 10px; font-weight: 800; line-height: 1.1; } .pb-mrs b { font-size: 14px; } .pb-mrs i { font-style: normal; font-size: 9.5px; color: #8E3618; } .pb-mrs i.press { color: #C63D35; text-transform: uppercase; font-size: 8px; } .pb-mr.empty .pb-mrs { color: var(--dim); background: none; }',
  '.pb-mrb { display: grid; grid-template-columns: 34px minmax(0, 1fr) auto auto; align-items: center; gap: 6px; padding: 4px 2px 4px 6px; border: 0; background: none; text-align: left; cursor: pointer; color: inherit; min-width: 0; font: inherit; }',
  '.pb-mrb:hover .pb-mrt > b, .pb-mrb:focus-visible .pb-mrt > b { text-decoration: underline; } .pb-mrb:focus-visible { outline-offset: -3px; }',
  '.pb-mra { width: 34px; height: 34px; border-radius: 8px; background: color-mix(in srgb, var(--gc) 30%, #F2E6D3); border: 1.5px solid #2A1B12; display: block; overflow: hidden; } .pb-mra svg { width: 100%; height: 100%; display: block; }',
  '.pb-mrt { min-width: 0; display: grid; gap: 2px; } .pb-mrt > b { font-size: 12.5px; line-height: 1.1; font-weight: 800; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
  '.pb-mre { display: flex; flex-wrap: wrap; gap: 2px 5px; align-items: center; font-size: 11px; line-height: 1.15; color: #3A2C21; }',
  '.pb-eq { display: inline-flex; align-items: center; gap: 1px; font-weight: 800; } .pb-eq .pb-ic { width: 14px; height: 14px; vertical-align: 0; } .pb-tg .pb-eq .pb-ic { width: 12px; height: 12px; }',
  '.pb-tg { display: inline-flex; align-items: center; gap: 2px; font-size: 10.5px; padding: 0 4px; border-radius: 5px; background: rgba(42,27,18,.1); } .pb-tg.g { background: color-mix(in srgb, var(--gc) 22%, transparent); } .pb-tg.a { background: #E4D8F5; } .pb-tg.w { background: #FFF0B8; } .pb-tg .pb-ic { width: 12px; height: 12px; }',
  '.pb-mrp { width: 18px; height: 18px; } .pb-mrp svg { width: 100%; height: 100%; display: block; }',
  '.pb-coin { position: relative; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: var(--gold); border: 2px solid #2A1B12; font-weight: 800; font-size: 13px; color: #2A1B12; flex: none; } .pb-coin s { position: absolute; top: -9px; right: -4px; font-size: 10px; color: #7A6A58; }',
  '.pb-mri { align-self: center; margin-right: 4px; min-height: 26px !important; width: 26px; padding: 0 !important; border-radius: 50% !important; font-size: 13px !important; font-style: italic; font-family: Georgia, serif; box-shadow: 0 2px 0 #0D0907; }',
  '.pb-badge2 { display: inline-block; font-size: 8.5px; font-weight: 800; letter-spacing: .06em; padding: 0 4px; border-radius: 5px; background: var(--tox); color: #16200A; text-transform: uppercase; margin-left: 4px; vertical-align: 1px; } .pb-badge2.fund { background: var(--gold); color: #2A1B12; }',
  '.pb-dauer .pb-mrb { grid-template-columns: 26px minmax(0, 1fr) auto; gap: 4px; } .pb-dauer .pb-mra { width: 26px; height: 26px; } .pb-dauer .pb-mrp { display: none; } .pb-dauer .pb-mri { display: none; } .pb-dauer .pb-mr { grid-template-columns: minmax(0, 1fr); }',
  '.pb-buchb { margin-left: auto; min-height: 28px !important; padding: 2px 8px !important; } .pb-buchb .pb-ic { width: 16px; height: 16px; }',
  /* Spielerplatz */
  '.pb-seat { position: relative; display: grid; gap: 8px 10px; grid-template-columns: minmax(0, 1fr); padding: 8px 10px; border-radius: 18px; background: linear-gradient(180deg, color-mix(in srgb, var(--hc) 22%, #241B15), #241B15 60%); border: 2px solid var(--hc); }',
  '.pb-seat.in { animation: pbSeatIn .45s ease-out; } @keyframes pbSeatIn { from { transform: translateX(40px); opacity: 0; } to { transform: none; opacity: 1; } }',
  '.pb-hero2 { display: grid; gap: 6px; align-content: start; min-width: 0; }',
  '.pb-who { display: grid; grid-template-columns: 46px minmax(0, 1fr); gap: 8px; align-items: center; } .pb-who .pb-por { width: 46px; height: 46px; } .pb-who .pb-por svg { border: 2px solid var(--hc); }',
  '.pb-hn { display: flex; flex-wrap: wrap; align-items: center; gap: 0 6px; min-width: 0; } .pb-hn b { font-family: var(--f-display); font-weight: 400; font-size: 18px; color: #FFE7C2; line-height: 1.1; } .pb-hn > span { flex-basis: 100%; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
  '.pb-q { min-height: 22px !important; width: 22px; padding: 0 !important; border-radius: 50% !important; font-size: 12px !important; box-shadow: 0 2px 0 #0D0907; }',
  '.pb-lpbar { display: block; height: 8px; border-radius: 4px; background: #120C09; overflow: hidden; margin-top: 3px; border: 1px solid #000; } .pb-lpbar i { display: block; height: 100%; background: linear-gradient(90deg, #E0483A, #F08446); }',
  '.pb-lpbar.hero { position: relative; height: 17px; border-radius: 9px; margin: 0; } .pb-lpbar.hero i { background: linear-gradient(90deg, #7FBF4A, #A8D14F); } .pb-lpbar.hero span { position: absolute; inset: 0; display: grid; place-items: center; font-size: 11px; font-weight: 800; color: #fff; text-shadow: 0 1px 0 #000, 0 0 3px #000; }',
  '.pb-res { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; } .pb-r { display: flex; align-items: center; justify-content: center; gap: 5px; padding: 3px 2px; border-radius: 10px; background: #120C09; border: 2px solid #3A2C21; }',
  '.pb-r b { font-family: var(--f-display); font-weight: 400; font-size: 22px; line-height: 1; } .pb-r .pb-ic { width: 20px; height: 20px; }',
  '.pb-oth { display: flex; flex-wrap: wrap; gap: 4px; } .pb-oth span { position: relative; overflow: hidden; font-size: 11px; font-weight: 700; padding: 1px 6px 2px; border-radius: 6px; background: #120C09; border: 1px solid var(--hc); } .pb-oth i { position: absolute; left: 0; bottom: 0; height: 2px; background: var(--tox); }',
  '.pb-arts { display: flex; flex-wrap: wrap; gap: 4px; }',
  '.pb-handwrap { min-width: 0; display: grid; grid-template-rows: auto 1fr; gap: 4px; }',
  '.pb-played { display: flex; flex-wrap: nowrap; overflow: hidden; gap: 4px; font-size: 11px; align-items: center; min-height: 22px; -webkit-mask-image: linear-gradient(90deg, #000 88%, transparent); mask-image: linear-gradient(90deg, #000 88%, transparent); } .pb-played .pb-chip { white-space: nowrap; } .pb-played .pb-ic { width: 13px; height: 13px; }',
  '.pb-hand { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; align-items: flex-end; min-height: 136px; padding: 4px; }',
  '.pb-tabcol { min-width: 0; display: grid; align-content: start; } .pb-tabcol .pb-tab { grid-column: auto; }',
  '.pb-acts { display: grid; gap: 6px; align-content: end; } .pb-arow { display: flex; gap: 4px; } .pb-arow .pb-btn { flex: 1 1 0; padding: 4px 6px; min-width: 0; font-size: 12px; }',
  '.pb-btn.big { min-height: 52px; font-size: 15px; white-space: normal; line-height: 1.15; }',
  '.pb-acts { min-width: 0; } .pb-acts .pb-btn { min-width: 0; white-space: normal; line-height: 1.15; } .pb-arow .pb-btn { white-space: nowrap; } .pb-arow .pb-undo { flex: 0 0 34px; font-size: 16px; }',
  '.pb-arts { flex-wrap: nowrap; overflow: hidden; } .pb-arts .pb-chip { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; display: inline-block; }',
  '.pb-mrt > b .pb-badge2 { vertical-align: 1px; }',
  /* Werkstatt, Bastelbuch, Karteninfo */
  '.pb-ov.wide .pb-dlg { width: min(780px, 100%); }',
  '.pb-wg { margin-top: 6px; } .pb-wrow { display: flex; flex-wrap: wrap; gap: 6px; }',
  '.pb-wchip { display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 10px; background: #F2E6D3; color: #2A1B12; border: 2px solid #2A1B12; font-weight: 700; font-size: 13px; cursor: pointer; box-shadow: 0 2px 0 #0D0907; }',
  '.pb-wchip[aria-pressed="true"] { background: var(--tox); box-shadow: 0 0 0 3px rgba(168,209,79,.4); } .pb-wchip:disabled { opacity: .4; cursor: not-allowed; } .pb-wchip.junk { background: #CFC4B4; } .pb-wchip em { font-style: normal; font-size: 10px; color: #6B5A48; }',
  '.pb-wgad { display: grid; gap: 6px; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); }',
  '.pb-wgb { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 8px; text-align: left; padding: 8px; border-radius: 12px; background: #E4F0CF; color: #2A1B12; border: 2px solid #2A1B12; cursor: pointer; box-shadow: 0 3px 0 #0D0907; } .pb-wgb:hover { background: #D4EBB0; } .pb-wgb .pb-mra { width: 40px; height: 40px; } .pb-wgb b, .pb-wgb span span { display: block; }',
  '.pb-rec2 { display: inline-flex; gap: 1px; align-items: center; vertical-align: -3px; } .pb-rec2 .pb-ic { width: 16px; height: 16px; }',
  '.pb-wsug { padding: 6px 8px; border-radius: 10px; background: rgba(168,209,79,.12); border: 1px solid rgba(168,209,79,.4); }',
  '.pb-bk { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-areas: "l l g"; align-items: center; gap: 1px 4px; width: 100%; min-width: 0; padding: 3px 8px; border-radius: 10px; background: #120C09; border: 2px dashed #5A4636; color: var(--tx); font: inherit; cursor: pointer; text-align: left; } .pb-bk:hover { border-color: var(--tox); }',
  '.pb-bkl { grid-area: l; display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700; color: #C9A06A; text-transform: uppercase; letter-spacing: .04em; white-space: nowrap; } .pb-bkl .pb-ic { width: 16px; height: 16px; }',
  '.pb-bkp { grid-row: 2; display: inline-flex; align-items: center; justify-content: center; gap: 2px; padding: 1px 2px; border-radius: 6px; } .pb-bkp .pb-ic { width: 17px; height: 17px; } .pb-bkp b { font-family: var(--f-display); font-weight: 400; font-size: 16px; line-height: 1; } .pb-bkp.z { opacity: .4; }',
  '.pb-bkg { grid-area: g; justify-self: end; font-size: 10px; font-weight: 700; color: var(--tox); white-space: nowrap; }',
  '.pb-bkrow { display: grid; grid-template-columns: 90px minmax(0, 1fr); gap: 8px; align-items: center; margin: 4px 0; } .pb-bkrow .pb-bk { cursor: default; }',
  '.pb-wbox { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 8px 0; padding: 8px; border-radius: 12px; background: #120C09; border: 2px solid #3A2C21; }',
  '.pb-wpart { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px 4px 6px; border-radius: 10px; background: #2A1E16; } .pb-wpart .pb-ic { width: 26px; height: 26px; } .pb-wpart b { font-family: var(--f-display); font-weight: 400; font-size: 24px; line-height: 1; } .pb-wpart > span { display: grid; font-size: 12px; line-height: 1.2; } .pb-wpart em { font-style: normal; font-size: 11px; color: var(--tox); } .pb-wpart.z { opacity: .5; }',
  '.pb-wfoot { position: sticky; bottom: -18px; z-index: 2; margin: 10px -18px -18px; padding: 12px 18px 16px; background: linear-gradient(rgba(36,26,20,0), var(--p1) 14px); }',
  '.pb-wcount { margin-left: auto; font-weight: 700; font-size: 13px; color: #FFE7C2; }',
  '.pb-wgb[aria-pressed="true"] { background: var(--tox); box-shadow: 0 0 0 3px rgba(168,209,79,.45), 0 3px 0 #0D0907; } .pb-wgb:disabled { opacity: .45; cursor: not-allowed; } .pb-wgb:disabled:hover { background: #E4F0CF; }',
  '.pb-opts.two { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }',
  '.pb-buch { margin: 0 0 6px; padding-left: 18px; font-size: 13px; } .pb-buch li { margin: 4px 0; } .pb-buch li.off { opacity: .5; }',
  '.pb-minfo { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 12px; } .pb-minfo .pb-mra { width: 64px; height: 64px; }',
  '.pb-bi { display: block; } .pb-bi svg { width: 100%; height: auto; display: block; }',
  /* Große Bildschirme: alles auf einen Blick */
  '@media (min-width: 1100px) and (min-height: 600px) {',
  '  .pb-game { height: calc(100dvh - 58px); grid-template-columns: 228px minmax(0, 1fr) 320px; grid-template-rows: auto minmax(0, 1fr) auto; grid-template-areas: "bar bar bar" "vil board mkt" "seat seat seat"; overflow: hidden; }',
  '  .pb-bar { grid-area: bar; flex-wrap: nowrap; } .pb-vilp { grid-area: vil; overflow: auto; } .pb-board { grid-area: board; } .pb-mkt { grid-area: mkt; overflow: auto; scrollbar-width: thin; } .pb-seat { grid-area: seat; }',
  '  .pb-stage { aspect-ratio: auto; height: 100%; }',
  '  .pb-vlist { display: grid; overflow: visible; } .pb-vc { width: auto; }',
  '  .pb-seat { grid-template-columns: 214px minmax(0, 1fr) 196px; align-items: stretch; } .pb-seat.tabbed { grid-template-columns: 214px minmax(0, 1fr) 214px 196px; }',
  '  .pb-hand { flex-wrap: nowrap; padding-top: 10px; min-height: 140px; }',
  '  .pb-hand .pb-card { margin: 0 -10px; transform: rotate(var(--rot)) translateY(var(--dy)); } .pb-hand .pb-card:hover, .pb-hand .pb-card:focus-visible { transform: translateY(-16px) scale(1.06); z-index: 5; }',
  '}',
  '@media (min-width: 1100px) and (max-width: 1365px) { .pb-game { grid-template-columns: 210px minmax(0, 1fr) 300px; } .pb-seat.tabbed { grid-template-columns: 200px minmax(0, 1fr) 200px 190px; } .pb-seat { grid-template-columns: 200px minmax(0, 1fr) 190px; } }',
  '@media (min-width: 1100px) and (max-height: 860px) { .pb-mre { flex-wrap: nowrap; overflow: hidden; white-space: nowrap; -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent); mask-image: linear-gradient(90deg, #000 85%, transparent); } .pb-card { width: 100px; height: 122px; grid-template-rows: 6px 32px auto 1fr; } .pb-card .pb-art svg { height: 30px; } .pb-card .pb-cx { font-size: 9.5px; } .pb-hand { min-height: 124px !important; } .pb-seat { padding: 6px 8px; gap: 6px; } .pb-oth { display: none; } .pb-mr { min-height: 42px; } .pb-mra { width: 30px; height: 30px; } .pb-mrb { grid-template-columns: 30px minmax(0, 1fr) auto auto; } }',
  '@media (min-width: 1100px) and (max-height: 760px) { .pb-card { width: 94px; height: 112px; } .pb-card .pb-cx { -webkit-line-clamp: 3; display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; } .pb-hand { min-height: 114px !important; } .pb-vc .pb-fl2 { -webkit-line-clamp: 1; } .pb-tab .pb-tabh { height: 24px; } .pb-tab .pb-tabh b { font-size: 12px; top: 3px; } .pb-mr { min-height: 38px; } .pb-mre .pb-tg { font-size: 10px; } .pb-g { padding: 2px 8px 3px; } .pb-g > b { font-size: 19px; } .pb-bar { padding: 4px 10px; } .pb-mrt > b { font-size: 12px; } .pb-band2, .pb-dauer { gap: 4px; } .pb-mkt { gap: 4px; padding: 8px; } .pb-who .pb-por { width: 38px; height: 38px; } .pb-who { grid-template-columns: 38px minmax(0, 1fr); } .pb-btn.big { min-height: 44px; } }',
  /* Mittlere Breiten: Brett und Markt nebeneinander, Spielerplatz darunter */
  '@media (min-width: 760px) and (max-width: 1099px) { .pb-game { grid-template-columns: minmax(0, 1fr) 300px; grid-template-areas: "bar bar" "vil vil" "board mkt" "seat seat"; } .pb-bar { grid-area: bar; } .pb-vilp { grid-area: vil; } .pb-board { grid-area: board; align-self: start; } .pb-mkt { grid-area: mkt; } .pb-seat { grid-area: seat; grid-template-columns: 200px minmax(0, 1fr) 180px; } .pb-seat.tabbed { grid-template-columns: 200px minmax(0, 1fr) 180px; } .pb-seat .pb-tabcol { grid-column: 1 / -1; order: 5; } }',
  /* Handy: alles untereinander */
  '@media (max-width: 560px) { .pb-game { padding: 8px 16px 12px; } .pb-g > small { display: none; } .pb-bar .pb-t { flex-basis: 100%; } .pb-card { width: 100px; height: 142px; } .pb-vc { width: 170px; } .pb-side { min-width: 160px; } .pb-ov.side { place-items: end center; } .pb-dauer { grid-template-columns: minmax(0, 1fr); } }',
  '@media (prefers-reduced-motion: reduce) { .pb *, .pb-trans *, .pb-pop, .pb-dice * { animation: none !important; transition: none !important; } }'
].join('\n');
/* ---------------- Haldenhelden · Stil der Tischansicht und der Einweisung ----------------
   Tischansicht: alte Werkbank unter einer Lampe, Brett aus dicker Pappe (leicht geneigt), Aufsteller auf Sockeln,
   Räumkommando auf einem Klemmbrett, Förderband als Gummiband, Spielerplatz als grüne Schneidematte. */
PB_CSS += '\n' + [
  /* Umschalter in der Kopfzeile */
  '.pb-look { display: inline-flex; align-items: center; gap: 7px; min-height: 32px; padding: 0 10px; border-radius: 99px; border: 2px solid #5A4636; background: #120C09; color: var(--dim); font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; box-shadow: 0 3px 0 #0D0907; }',
  '.pb-look:hover { border-color: #8A6A48; } .pb-look-tr { position: relative; flex: none; width: 36px; height: 20px; border-radius: 10px; background: #3A2C21; border: 1px solid #5A4636; box-shadow: inset 0 1px 3px rgba(0,0,0,.6); transition: background .25s; }',
  '.pb-look-tr i { position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #CFC4A8; box-shadow: 0 1px 2px rgba(0,0,0,.6); transition: transform .28s cubic-bezier(.3,.7,.2,1); }',
  '.pb-look[aria-checked="true"] .pb-look-tr { background: linear-gradient(180deg, #8A5A34, #5E3A1E); border-color: #B07A44; } .pb-look[aria-checked="true"] .pb-look-tr i { transform: translateX(16px); background: radial-gradient(circle at 35% 30%, #FFF2C8, #E8B93A 60%, #9A7426); }',
  '.pb-look[aria-checked="false"] .pb-look-l, .pb-look[aria-checked="true"] .pb-look-r { color: #FFE7C2; }',
  /* Werkbank */
  'body.pb-on.pb-tisch, body.pb-on.pb-tisch .top, body.pb-on.pb-tisch::before { background: #1A0F08; }',
  '.pb-game.tisch { --tilt: 20deg; background: radial-gradient(ellipse 55% 52% at 46% 40%, rgba(255,190,110,.24), rgba(255,190,110,0) 72%), radial-gradient(ellipse 120% 95% at 46% 42%, rgba(0,0,0,0) 38%, rgba(0,0,0,.72) 100%), var(--pbwood, linear-gradient(180deg, #5A3A22, #3A2414)) 0 0 / 512px 256px, #3A2414; }',
  /* Kopfzeile als Lochwand */
  '.tisch .pb-bar { border: 0; background: radial-gradient(circle, #1A110B 2.2px, transparent 2.7px) 6px 6px / 16px 16px, linear-gradient(180deg, #8A6A48, #6A4E34); box-shadow: 0 0 0 1px #0A0604, inset 0 1px 0 rgba(255,230,190,.25), 0 10px 20px -6px rgba(0,0,0,.7); }',
  '.tisch .pb-bar .pb-t { color: #FFF3DC; text-shadow: 0 1px 0 #2A1B12, 0 0 6px rgba(0,0,0,.7); } .tisch .pb-bar .pb-t small { color: #F6E4C8; text-shadow: 0 1px 2px #000; }',
  '.tisch .pb-g { background: #1E140E; border-color: #2A1B12; box-shadow: inset 0 2px 4px rgba(0,0,0,.7), 0 1px 0 rgba(255,230,190,.2); }',
  '.tisch .pb-pips i { border-radius: 50%; width: 13px !important; height: 13px !important; background: radial-gradient(circle at 40% 35%, #3A2C21, #120C09); border-color: #0A0604; box-shadow: inset 0 1px 2px rgba(0,0,0,.8); }',
  '.tisch .pb-pips i.on { background: radial-gradient(circle at 38% 32%, #FFC2B8, #E0483A 50%, #7A1F18); box-shadow: 0 1.5px 0 #4A120E, 0 0 6px rgba(224,72,58,.6); }',
  /* Räumkommando auf dem Klemmbrett */
  '.tisch .pb-vilp { position: relative; overflow-x: hidden; border: 0; border-radius: 12px; padding-top: 24px; color: #2A1B12; background: var(--pbgrain, none), linear-gradient(180deg, #B48A5C, #94693F); box-shadow: 0 0 0 1px #2A1B12, inset 0 0 0 3px rgba(255,230,190,.16), 0 18px 30px -10px rgba(0,0,0,.8); }',
  '.tisch .pb-vilp::before { content: ""; position: absolute; left: 50%; top: 4px; width: 86px; height: 16px; transform: translateX(-50%); border-radius: 6px 6px 10px 10px; background: linear-gradient(180deg, #F2F4F5, #A9B1B6 55%, #6E7A86); border: 2px solid #2A1B12; box-shadow: 0 3px 4px rgba(0,0,0,.45); }',
  '.tisch .pb-vilp .pb-ph h2 { color: #2A1B12; } .tisch .pb-aktt { color: #3A2C21; } .tisch .pb-akte span { background: #F2E6D3; border-color: #8E7C5E; color: #5A4636; } .tisch .pb-akte span.on { background: var(--tox); color: #16200A; border-color: #5B7A1E; }',
  '.tisch .pb-vc { background: var(--pbgrain, none), #FFF9EE; color: #2A1B12; border: 0; border-radius: 3px; rotate: -.6deg; box-shadow: 0 0 0 1px #8E7C5E, 0 2px 0 #C9B89A, 0 3px 0 #8E7C5E, 0 7px 10px rgba(0,0,0,.35); }',
  '.tisch .pb-vc:nth-child(even) { rotate: .7deg; } .tisch .pb-vc:hover { box-shadow: 0 0 0 2px var(--rust), 0 7px 10px rgba(0,0,0,.35); } .tisch .pb-vc .pb-meta { color: #6B5A48; } .tisch .pb-vc .pb-fl2 { color: #A03028; } .tisch .pb-vc b { color: #2A1B12; }',
  '.tisch .pb-vc.fled, .tisch .pb-vc.coming, .tisch .pb-vc.wait { background: rgba(255,249,238,.55); box-shadow: 0 0 0 1px #8E7C5E; } .tisch .pb-lpbar { background: #5A4636; border-color: #2A1B12; box-shadow: inset 0 1px 2px rgba(0,0,0,.6); }',
  '.tisch .pb-mini { background: #FFF1A8; color: #2A1B12; border: 0; border-radius: 2px; rotate: .8deg; box-shadow: 0 6px 8px -4px rgba(0,0,0,.45); } .tisch .pb-mini b { color: #6B5A48; } .tisch .pb-mini:nth-child(even) { rotate: -1deg; background: #CDEBF2; }',
  /* Brett: dicke Pappe, geneigt; Kram auf der Werkbank daneben */
  '.tisch .pb-board { background: none; border: 0; overflow: visible; isolation: isolate; }',
  '.tisch .pb-stage { z-index: 1; perspective: 1500px; perspective-origin: 50% 8%; }',
  '.tisch .pb-scene { transform: translate(-50%, -53%) rotateX(var(--tilt)); transform-origin: 50% 100%; transform-style: preserve-3d; border-radius: 6px; box-shadow: 0 0 0 2px #2A1B12, 0 2px 0 2px #DCC8A2, 0 4px 0 2px #8E7A5A, 0 6px 0 2px #DCC8A2, 0 8px 0 2px #6E5A40, 0 10px 0 2px #2A1B12, 0 34px 44px rgba(0,0,0,.75); }',
  '.tisch .pb-scene::after { content: ""; position: absolute; inset: .7cqw; border: .25cqw solid rgba(42,27,18,.32); border-radius: .5cqw; pointer-events: none; }',
  '.pb-grain { position: absolute; inset: 0; background: var(--pbgrain, none); opacity: .55; pointer-events: none; border-radius: 6px; }',
  '.pb-props { position: absolute; top: 0; height: 70%; width: 12%; max-width: 150px; pointer-events: none; z-index: 0; filter: drop-shadow(0 6px 6px rgba(0,0,0,.55)); } .pb-props svg { width: 100%; height: 100%; display: block; } .pb-props.l { left: 0; } .pb-props.r { right: 0; }',
  '.tisch .pb-lay, .tisch .pb-fld, .tisch .pb-dwrap, .tisch .pb-dheroes, .tisch .pb-vt.std, .tisch .pb-hstd, .tisch .pb-bar2 { transform-style: preserve-3d; }',
  /* Aufsteller: Sockel liegt auf dem Brett, die Figur steht senkrecht */
  '.pb-sbase { position: absolute; left: 50%; top: 50%; width: 96%; height: 58%; transform: translate(-50%, -50%) translateZ(.5px); border-radius: 50%; pointer-events: none;',
  '  background: radial-gradient(circle at 38% 30%, color-mix(in srgb, var(--vc, var(--hc)) 45%, #fff), var(--vc, var(--hc)) 45%, color-mix(in srgb, var(--vc, var(--hc)) 55%, #000)); box-shadow: 0 .3cqw 0 color-mix(in srgb, var(--vc, var(--hc)) 35%, #000), 0 .6cqw 1cqw rgba(0,0,0,.7); }',
  '.pb-sfig { position: absolute; left: 0; right: 0; bottom: 48%; height: 122%; display: block; transform-origin: 50% 100%; transform: rotateX(calc(-1 * var(--tilt))) translateZ(1px); }',
  '.tisch .pb-vt.std .pb-vtp { position: absolute; left: 5%; right: 5%; top: 0; bottom: 10%; width: auto; height: auto; border-radius: 46% 46% 7% 7% / 36% 36% 5% 5%; border: .32cqw solid #FFF4DC; box-shadow: 0 0 0 .2cqw #2A1B12, 0 .6cqw .8cqw rgba(0,0,0,.45); }',
  '.tisch .pb-vt.std:hover .pb-vtp, .tisch .pb-vt.std:focus-visible .pb-vtp { box-shadow: 0 0 0 .2cqw #2A1B12, 0 0 0 .5cqw var(--tox), 0 .6cqw .8cqw rgba(0,0,0,.45); }',
  '.tisch .pb-vt.std .pb-vtl { bottom: 2%; } .tisch .pb-vt.std .pb-vtn { top: -2.2cqw; }',
  '.pb-hstd { position: relative; display: block; width: 3.6cqw; height: 3.6cqw; min-width: 22px; min-height: 22px; } .pb-hstd .pb-sbase { --vc: var(--hc); } .pb-hstd .pb-sfig { height: 140%; }',
  '.pb-hstd .pb-por { position: absolute; left: 6%; right: 6%; top: 0; bottom: 6%; width: auto !important; height: auto !important; } .pb-hstd .pb-por svg { border-radius: 46% 46% 7% 7% / 36% 36% 5% 5% !important; border: .25cqw solid #FFF4DC !important; box-shadow: 0 0 0 .18cqw #2A1B12 !important; }',
  '.pb-hstd.act .pb-por svg { box-shadow: 0 0 0 .18cqw #2A1B12, 0 0 1cqw .35cqw var(--tox) !important; }',
  '.tisch .pb-dheroes { right: -1cqw; top: 3.4cqw; gap: .9cqw; }',
  '.tisch .pb-dist { transform: translateZ(.1px); }',
  '.tisch .pb-dist .pb-dname { box-shadow: 0 .25cqw 0 #8E7A5A, 0 .45cqw 0 #2A1B12, 0 .8cqw 1.2cqw rgba(0,0,0,.5); }',
  '.tisch .pb-bar2 svg { transform-origin: 50% 100%; transform: rotateX(calc(-1 * var(--tilt))); }',
  '.tisch .pb-ht { box-shadow: 0 .25cqw 0 #8E7A5A, 0 .4cqw 0 #2A1B12, 0 .7cqw 1cqw rgba(0,0,0,.55); }',
  /* Förderband als Gummiband */
  '.tisch .pb-mkt { border: 0; border-radius: 14px; padding: 8px 10px 10px; background: linear-gradient(180deg, #45454A, #2C2C30); box-shadow: 0 0 0 1px #0A0604, 0 18px 30px -10px rgba(0,0,0,.8), inset 0 1px 0 rgba(255,255,255,.1); container: pbmkt / inline-size; }',
  '.tisch .pb-mkt .pb-ph h2 { color: #F2E6D3; } .tisch .pb-mkt .pb-dim { color: #C9CED1; }',
  '.pb-belt { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 8px; padding: 10px 8px 6px; border-radius: 8px; background: repeating-linear-gradient(90deg, rgba(255,255,255,.04) 0 2px, transparent 2px 10px), linear-gradient(180deg, #2A2A2E, #1A1A1E); box-shadow: inset 0 3px 8px rgba(0,0,0,.8); border-top: 6px solid #7A868F; border-bottom: 6px solid #7A868F; }',
  '.pb-bslot { position: relative; display: grid; gap: 4px; align-content: start; min-width: 0; }',
  '.pb-bslot-l { display: flex; justify-content: center; align-items: baseline; gap: 4px; font-size: 10px; font-weight: 800; color: #C9CED1; letter-spacing: .04em; border-radius: 4px; padding: 1px 4px; } .pb-bslot-l b { font-size: 12px; color: #FFE7C2; } .pb-bslot-l i { font-style: normal; color: var(--tox); } .pb-bslot-l em { font-style: normal; text-transform: uppercase; font-size: 9px; }',
  '.pb-bslot.press .pb-bslot-l { background: repeating-linear-gradient(-45deg, #E8B93A 0 5px, #2A1B12 5px 10px); color: #fff; text-shadow: 0 1px 0 #000, 0 0 3px #000; } .pb-bslot.press .pb-bslot-l b, .pb-bslot.press .pb-bslot-l i { color: #fff; }',
  '.pb-bslot-e { display: grid; place-items: center; aspect-ratio: 5 / 7; border: 2px dashed #5A5A60; border-radius: 8px; color: #8A8A90; font-size: 11px; }',
  '.pb-tc { position: relative; display: flex; flex-direction: column; aspect-ratio: 5 / 7; width: 100%; min-width: 0; padding: 0 0 4px; border: 0; border-radius: 7px; overflow: hidden; text-align: left; cursor: pointer; color: #2A1B12; font: inherit; rotate: var(--r);',
  '  background: var(--pbgrain, none), #F2E6D3; box-shadow: 0 0 0 1.5px #2A1B12, 0 2px 0 1.5px #C9B89A, 0 3px 0 1.5px #8E7C5E, 0 8px 12px rgba(0,0,0,.6); transition: transform .14s ease, box-shadow .14s ease; }',
  '.pb-tc-s { display: block; height: 5px; flex: none; background: var(--gc); } .pb-tc-a { display: grid; place-items: center; flex: none; height: 33%; margin: 3px 4px 0; border-radius: 5px; overflow: hidden; background: color-mix(in srgb, var(--gc) 30%, #F2E6D3); border: 1.5px solid #2A1B12; } .pb-tc-a svg { height: 92%; width: auto; }',
  '.pb-tc-n { flex: none; font-size: 11px; line-height: 1.08; font-weight: 800; padding: 3px 5px 2px; overflow: hidden; overflow-wrap: anywhere; hyphens: auto; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }',
  '.pb-tc-e { flex: 1; min-height: 0; overflow: hidden; display: flex; flex-wrap: wrap; align-content: flex-start; gap: 2px 3px; padding: 0 5px; font-size: 10px; line-height: 1.12; color: #3A2C21; } .pb-tc-e .pb-tg { font-size: 9.5px; padding: 0 3px; }',
  '.pb-tc .pb-coin { position: absolute; top: 9px; right: 5px; width: 24px; height: 24px; font-size: 12px; box-shadow: 0 2px 3px rgba(0,0,0,.4); } .pb-tc .pb-coin s { top: -8px; right: -5px; color: #F2E6D3; text-shadow: 0 1px 2px #000; }',
  '.pb-tc-p { position: absolute; right: 4px; bottom: 4px; width: 16px; height: 16px; } .pb-tc-p svg { width: 100%; height: 100%; display: block; } .pb-tc .pb-badge2 { position: absolute; left: 4px; top: 9px; margin: 0; }',
  '.pb-tc.can:hover, .pb-tc.can:focus-visible { transform: translateY(-4px) scale(1.04); z-index: 2; box-shadow: 0 0 0 1.5px #2A1B12, 0 0 0 4px var(--tox), 0 16px 20px rgba(0,0,0,.6); } .pb-tc.cant { cursor: default; filter: saturate(.55) brightness(.78); }',
  '.pb-bslot .pb-mri { position: absolute; left: -5px; top: -7px; z-index: 3; width: 22px; min-height: 22px !important; font-size: 11px !important; }',
  '.pb-tstk { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; align-items: end; justify-items: center; padding: 4px 0 2px; } .pb-tstk .pb-sub { grid-column: 1 / -1; justify-self: start; color: #C9CED1; margin: 2px 0 6px; }',
  '@container pbmkt (min-width: 560px) { .pb-belt { grid-template-columns: repeat(6, minmax(0, 1fr)); } }',
  '@container pbmkt (max-width: 250px) { .pb-belt { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
  /* Stapel mit Höhe, offene Kartenseite im Kleinformat */
  '.pb-stk { display: inline-grid; justify-items: center; gap: 6px; padding: 0; border: 0; background: none; color: #F2E6D3; font: inherit; min-width: 0; }',
  'button.pb-stk { cursor: pointer; } button.pb-stk:hover .pb-stk-top, button.pb-stk:focus-visible .pb-stk-top { translate: 0 -3px; } button.pb-stk:focus-visible { outline-offset: 4px; border-radius: 6px; }',
  '.pb-stk-slot { position: relative; display: block; width: var(--sw, 46px); aspect-ratio: 7 / 10; }',
  '.pb-stk-top { position: absolute; inset: 0; display: block; border-radius: 5px; overflow: hidden; transform: translateY(calc(-1 * var(--lift, 0px))); outline: 1.5px solid #2A1B12; background: #F2E6D3; transition: translate .14s; } .pb-stk-top > svg { width: 100%; height: 100%; display: block; }',
  '.pb-stk-empty { position: absolute; inset: 0; border-radius: 5px; border: 2px dashed rgba(242,230,211,.3); background: rgba(0,0,0,.12); }',
  '.pb-stk-n { position: absolute; right: -9px; bottom: -8px; z-index: 2; min-width: 22px; height: 22px; padding: 0 5px; border-radius: 11px; display: grid; place-items: center; font: 400 13px/1 var(--f-display); color: #2A1B12; background: radial-gradient(circle at 36% 30%, #FFF2C8, #E8B93A 60%, #9A7426); border: 1.5px solid #2A1B12; box-shadow: 0 2px 3px rgba(0,0,0,.5); }',
  '.pb-stk-l { max-width: 86px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #E9DCC8; text-shadow: 0 1px 2px #000; }',
  '.pb-stk.berg .pb-stk-n { background: radial-gradient(circle at 36% 30%, #E9DCC8, #9A8670 60%, #5A4636); color: #fff; text-shadow: 0 1px 0 #000; } .pb-stk.dauer.cant { filter: saturate(.5) brightness(.8); cursor: default; }',
  '.pb-tstk .pb-stk-slot { --sw: 50px; }',
  '.pb-face { display: grid; grid-template-rows: 4px minmax(0, 1fr) auto; width: 100%; height: 100%; background: var(--pbgrain, none), #F2E6D3; color: #2A1B12; } .pb-face i { background: var(--gc); } .pb-face-a { display: grid; place-items: center; background: color-mix(in srgb, var(--gc) 28%, #F2E6D3); }',
  '.pb-face-a svg { width: 80%; height: 80%; } .pb-face b { font-size: 8px; line-height: 1.05; padding: 2px 3px 3px; font-weight: 800; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }',
  /* Spielerplatz als grüne Schneidematte */
  '.tisch .pb-seat { border: 0; border-radius: 16px; background: linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(rgba(255,255,255,.13) 1px, transparent 1px) 0 0 / 120px 120px, linear-gradient(90deg, rgba(255,255,255,.13) 1px, transparent 1px) 0 0 / 120px 120px, radial-gradient(70% 160% at 0% 100%, color-mix(in srgb, var(--hc) 24%, transparent), transparent 70%), linear-gradient(180deg, #2F5A46, #21423A);',
  '  box-shadow: 0 0 0 1px #0A0604, inset 0 0 0 2px rgba(255,255,255,.06), 0 20px 34px -10px rgba(0,0,0,.85); }',
  '.tisch .pb-seat::before { content: ""; position: absolute; left: 16px; right: 16px; top: 3px; height: 7px; background: repeating-linear-gradient(90deg, rgba(255,255,255,.4) 0 1px, transparent 1px 12px); opacity: .55; pointer-events: none; }',
  '.tisch .pb-seat.in { animation: pbMatIn .45s ease-out; } @keyframes pbMatIn { from { opacity: 0; transform: translateY(18px); } }',
  '.tisch .pb-hero2 { padding: 8px; border-radius: 10px; rotate: -.4deg; background: var(--pbgrain, none), linear-gradient(180deg, color-mix(in srgb, var(--hc) 30%, #3A2C21), #241B15); box-shadow: 0 0 0 1.5px #0A0604, inset 0 0 0 3px rgba(0,0,0,.3), inset 0 0 0 4px color-mix(in srgb, var(--hc) 55%, #5A4636), 0 2px 0 #0A0604, 0 3px 0 #8E7C5E, 0 4px 0 #0A0604, 0 10px 16px rgba(0,0,0,.55); }',
  '.tisch .pb-lpbar.hero { background: #0A0604; border: 0; box-shadow: inset 0 2px 3px rgba(0,0,0,.9), 0 1px 0 rgba(255,255,255,.08); }',
  '.tisch .pb-bk { padding: 2px 6px; background: rgba(18,12,9,.75); }',
  '.tisch .pb-res { gap: 4px; } .tisch .pb-r { flex-direction: column; gap: 0; padding: 0; background: none; border: 0; } .tisch .pb-r .pb-ic { width: 15px; height: 15px; margin-top: 3px; }',
  '.tisch .pb-r b { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; font-size: 20px; color: #2A1B12; text-shadow: 0 1px 0 rgba(255,255,255,.35); box-shadow: 0 2.5px 0 var(--edge, #2A1B12), 0 4px 6px rgba(0,0,0,.6), inset 0 0 0 2px rgba(255,255,255,.2), inset 0 -3px 5px rgba(0,0,0,.25); }',
  '.tisch .pb-r.kk b { --edge: #6A4E14; background: radial-gradient(circle, #F6D37A 0 54%, #A0782A 55% 58%, transparent 59%), repeating-conic-gradient(#E8B93A 0 9deg, #B88A26 9deg 18deg); }',
  '.tisch .pb-r.kr b { --edge: #5A1A14; background: radial-gradient(circle at 36% 30%, #FFD3C8, #E0483A 50%, #8A2A20); color: #2A0805; }',
  '.tisch .pb-r.kb b { --edge: #3A3A44; background: radial-gradient(circle, #E6C690 0 40%, #8A6A48 41% 46%, #C9CED1 47% 76%, #9AA3A8 77% 100%); }',
  '.tisch .pb-handwrap { position: relative; } .tisch .pb-tpiles { position: absolute; left: 0; right: 0; top: 2px; z-index: 1; display: flex; justify-content: space-between; align-items: flex-start; pointer-events: none; }',
  '.tisch .pb-tpiles .pb-stk { pointer-events: auto; grid-auto-flow: column; align-items: start; gap: 9px; } .tisch .pb-tpiles .pb-stk-l { padding-top: 6px; } .tisch .pb-tpiles .pb-stk.disc .pb-stk-l { order: -1; } .tisch .pb-tpiles .pb-stk.disc .pb-stk-n { right: auto; left: -9px; }',
  '.tisch .pb-tpiles .pb-stk-slot { --sw: 44px; }',
  '.tisch .pb-tplay { display: flex; justify-content: center; align-items: center; min-height: 70px; margin: 0 118px; padding: 2px 0 0; } .tisch .pb-tplay .pb-tmini + .pb-tmini { margin-left: -12px; }',
  '.pb-tplay-e { font-size: 11px; color: rgba(255,255,255,.38); border: 1.5px dashed rgba(255,255,255,.2); border-radius: 8px; padding: 18px 12px; text-align: center; }',
  '.pb-tmini { position: relative; flex: none; display: grid; grid-template-rows: 4px 30px auto; width: 48px; height: 66px; border-radius: 5px; overflow: hidden; background: var(--pbgrain, none), #F2E6D3; color: #2A1B12; rotate: var(--r); box-shadow: 0 0 0 1px #2A1B12, 0 3px 5px rgba(0,0,0,.55); }',
  '.pb-tmini i { background: var(--gc); } .pb-tmini-a { display: grid; place-items: center; margin: 2px 3px 0; border-radius: 3px; overflow: hidden; background: color-mix(in srgb, var(--gc) 28%, #F2E6D3); } .pb-tmini-a svg { height: 26px; }',
  '.pb-tmini b { font-size: 8px; line-height: 1.05; font-weight: 800; padding: 2px 3px; overflow: hidden; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; } .pb-tmini-p { position: absolute; right: 2px; bottom: 2px; width: 11px; height: 11px; } .pb-tmini-p svg { width: 100%; height: 100%; display: block; }',
  '.pb-tmini.junk { background: #CFC4B4; } .pb-tmini.gad { box-shadow: 0 0 0 1px #2A1B12, 0 0 10px rgba(168,209,79,.75); }',
  '.tisch .pb-hand { margin-bottom: -26px; padding-top: 0; } .tisch .pb-card { border-color: #2A1B12; background: var(--pbgrain, none), #F2E6D3; box-shadow: 0 0 0 1px #2A1B12, 0 2px 0 1px #C9B89A, 0 3px 0 1px #8E7C5E, 0 10px 16px rgba(0,0,0,.55); }',
  '.tisch .pb-card.junk { background: var(--pbgrain, none), #CFC4B4; } .tisch .pb-card.combo { box-shadow: 0 0 0 3px var(--gc), 0 10px 16px rgba(0,0,0,.55); } .tisch .pb-card.pb-new { animation: none; }',
  '.tisch .pb-played { display: none; }',
  /* Fliegende Karten */
  '.pb-fly { position: fixed; z-index: 86; pointer-events: none; transform-origin: 50% 50%; } .pb-fly > * { width: 100% !important; height: 100% !important; margin: 0 !important; transform: none !important; rotate: none !important; visibility: visible !important; }',
  '.pb-cback { display: block; border-radius: 10px; overflow: hidden; box-shadow: 0 0 0 1.5px #2A1B12, 0 8px 14px rgba(0,0,0,.5); } .pb-cback svg { width: 100%; height: 100%; display: block; }',
  '.pb-fly .pb-face { border-radius: 6px; overflow: hidden; box-shadow: 0 0 0 1.5px #2A1B12, 0 10px 18px rgba(0,0,0,.5); }',
  /* Umschalten: das Brett senkt sich auf die Werkbank, alles fällt an seinen Platz */
  '.pb-game.tisch.look-in .pb-scene { animation: pbSlabIn .9s cubic-bezier(.2,.8,.2,1) both; } @keyframes pbSlabIn { from { transform: translate(-50%, -53%) rotateX(0deg) translateY(-14px) scale(.97); } }',
  '.pb-game.tisch.look-in .pb-sfig { animation: pbStdUp .55s .5s cubic-bezier(.2,.9,.3,1.3) backwards; } @keyframes pbStdUp { from { transform: rotateX(0deg); opacity: .5; } }',
  '.pb-game.look-in .pb-tc, .pb-game.look-in .pb-vc, .pb-game.look-in .pb-hero2, .pb-game.look-in .pb-stk, .pb-game.look-in .pb-mr { animation: pbDrop .5s cubic-bezier(.2,.8,.3,1) backwards; } @keyframes pbDrop { from { opacity: 0; translate: 0 -14px; scale: 1.05; } }',
  '.pb-game.look-in:not(.tisch) .pb-scene { animation: pbFlat .6s cubic-bezier(.2,.8,.2,1) both; } @keyframes pbFlat { from { transform: translate(-50%, -50%) perspective(1500px) rotateX(20deg) scale(.96); opacity: .5; } }',
  /* Große Bildschirme mit wenig Höhe */
  '@media (min-width: 1100px) and (max-height: 860px) { .pb-belt { gap: 10px 7px; padding-top: 8px; } .tisch .pb-tplay { min-height: 60px; } .pb-tmini { width: 42px; height: 58px; grid-template-rows: 4px 24px auto; } .pb-tmini-a svg { height: 20px; } .tisch .pb-r b { width: 34px; height: 34px; font-size: 17px; } .tisch .pb-tpiles .pb-stk-slot { --sw: 38px; } .tisch .pb-tplay { margin: 0 104px; } }',
  '@media (min-width: 1100px) and (max-height: 860px) { .pb-tc { aspect-ratio: 5 / 6; } .pb-tc-a { height: 30%; } .pb-tstk { grid-template-columns: repeat(3, auto); justify-content: space-around; padding-top: 6px; } .pb-tstk .pb-sub, .pb-tstk .pb-stk-l { display: none; } .pb-tstk .pb-stk-slot { --sw: 32px; } }',
  '@media (min-width: 1100px) and (max-height: 760px) { .tisch .pb-r .pb-ic { display: none; } .tisch .pb-hand { margin-bottom: -18px; } .pb-tc { aspect-ratio: 5 / 5.3; } .pb-tc-a { height: 27%; } .pb-belt { gap: 8px 7px; padding: 7px 7px 4px; } .pb-bslot { gap: 2px; } .pb-bslot-l { font-size: 9px; padding: 0 4px; } .pb-bslot-l b { font-size: 11px; } .tisch .pb-mkt { padding: 6px 8px 8px; } .tisch .pb-mkt .pb-ph { margin-bottom: 4px; } }',
  '@media (min-width: 1100px) { .tisch .pb-hand .pb-card:hover, .tisch .pb-hand .pb-card:focus-visible { transform: translateY(-34px) scale(1.06); } }',
  '@media (max-width: 1099px) { .tisch .pb-hero2 { rotate: none; } }',
  '@media (max-width: 560px) { .pb-game.tisch { --tilt: 12deg; } .tisch .pb-props { display: none; } .tisch .pb-tplay { margin: 0 58px; min-height: 60px; } .tisch .pb-tpiles .pb-stk-l { display: none; } .tisch .pb-tpiles .pb-stk-slot { --sw: 36px; } .tisch .pb-hand { margin-bottom: 0; } .pb-belt { gap: 12px 6px; } }',
  /* ---------- Einweisung ---------- */
  '.pb-coach { position: fixed; z-index: 66; width: min(330px, calc(100vw - 24px)); display: grid; gap: 8px; padding: 12px 14px; border-radius: 16px; color: var(--tx); background: linear-gradient(180deg, #3A2A1E, #241B15); border: 2px solid var(--gold); box-shadow: 0 16px 40px rgba(0,0,0,.6), 0 0 0 1px rgba(0,0,0,.4); }',
  '.pb-ov.pb-ovtut:not(.side) { place-items: center end; padding-left: 372px; }',
  '.pb-coach.task { border-color: var(--tox); } .pb-coach[data-pos="tl"], .pb-coach:not([data-pos]) { left: 12px; top: 128px; } .pb-coach[data-pos="bl"] { left: 12px; bottom: 12px; } .pb-coach[data-pos="tr"] { right: 12px; top: 128px; } .pb-coach[data-pos="br"] { right: 12px; bottom: 12px; } .pb-coach[data-pos="tc"] { left: 50%; top: 128px; transform: translateX(-50%); } .pb-coach[data-pos="lm"] { left: 12px; top: max(128px, calc(100vh - 480px)); }',
  '.pb-coach-h { display: flex; gap: 10px; align-items: center; } .pb-coach-t { display: grid; gap: 1px; min-width: 0; flex: 1; } .pb-coach-t > span { font-size: 10px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: var(--dim); } .pb-coach-t b { font-family: var(--f-display); font-weight: 400; font-size: 17px; line-height: 1.1; color: #FFE7C2; }',
  '.pb-coach-p { flex: none; display: block; width: 46px; height: 54px; border-radius: 10px; overflow: hidden; border: 2px solid #8E6D27; background: #2A1B12; } .pb-coach-p svg { width: 100%; height: 100%; display: block; } .pb-coach-p.big { width: 92px; height: 108px; }',
  '.pb-coach-m { flex: none; width: 32px; padding: 0 !important; } .pb-coach p { margin: 0; font-size: 14.5px; line-height: 1.45; } .pb-coach-f { display: flex; gap: 8px; align-items: center; justify-content: space-between; } .pb-coach-du { font-size: 13px; font-weight: 800; color: var(--tox); }',
  '.pb-coach.min p, .pb-coach.min .pb-coach-f { display: none; }',
  '.pb-hl { outline: 3px solid #FFE27A !important; outline-offset: 2px; box-shadow: 0 0 0 6px rgba(255,226,122,.22), 0 0 26px 6px rgba(255,226,122,.55) !important; animation: pbHl 1.4s ease-in-out infinite; z-index: 6; }',
  '@keyframes pbHl { 50% { outline-color: #FFF6C8; box-shadow: 0 0 0 9px rgba(255,226,122,.1), 0 0 36px 10px rgba(255,226,122,.7); } }',
  '.pb-tutp { display: grid; grid-template-columns: 46px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 12px 14px; margin-bottom: 16px; border-radius: 14px; background: linear-gradient(180deg, #3A2A1E, #241B15); border: 2px solid var(--gold); } .pb-tutp.done { border-color: var(--ln); background: var(--p1); }',
  '.pb-tutend { display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 14px; align-items: center; } .pb-tutend h2 { margin: 2px 0 4px; }',
  '@media (max-width: 760px) { .pb-game.tut { padding-bottom: calc(42vh + 16px); } }',
  '@media (max-width: 760px) { .pb-coach { left: 8px !important; right: 8px !important; width: auto; max-height: 42vh; overflow: auto; transform: none !important; } .pb-coach[data-pos="tl"], .pb-coach[data-pos="tr"], .pb-coach[data-pos="tc"], .pb-coach[data-pos="lm"] { top: 8px; bottom: auto; } .pb-coach[data-pos="bl"], .pb-coach[data-pos="br"] { bottom: 8px; top: auto; } .pb-coach p { font-size: 14px; } }',
  '@media (max-width: 560px) { .pb-tutp { grid-template-columns: 46px minmax(0, 1fr); } .pb-tutp .pb-btn { grid-column: 1 / -1; } .pb-tutend { grid-template-columns: 64px minmax(0, 1fr); } .pb-tutend .pb-coach-p.big { width: 64px; height: 76px; } }',
  '@media (prefers-reduced-motion: reduce) { .pb-coach, .pb-hl, .pb-fly { animation: none !important; transition: none !important; } }'
].join('\n');
/* ---------------- Haldenhelden · Oberfläche ----------------
   Rendert nur in das eigene Wurzelelement. Jede Spielaktion läuft über PBE.act; die Oberfläche merkt sich
   den vorigen Zustand für Rückgängig, spielt Animationen (FLIP, Treffer, Würfelbecher) und lässt Bots ziehen. */
var D = PBD, E = PBE, A = PBA, B = PBB;
var C = null, box = null, transTimer = null, botTimer = null;
var U = { scr: 'menu', data: null, S: null, undo: [], mode: null, modal: null, setup: null, result: null, seatIn: false, loaded: false,
  bot: { speed: 'normal', msg: '', self: {} }, askSel: null, lastRoll: 0, oldMsg: null, look: 'digital', lookFx: false, lock: false, tut: null, stash: null };
var GCOL = { blech: 'var(--blech)', draht: 'var(--draht)', pfand: 'var(--pfand)', funk: 'var(--funk)' };
var ROM = ['I', 'II', 'III'];

function esc(t) { return C ? C.esc(String(t)) : String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ic(k) { return '<span class="pb-ic">' + A.icon(k) + '</span>'; }
function por(kind, id, label) { return '<span class="pb-por">' + (kind === 'h' ? A.hero(id, label) : kind === 'k' ? A.hk(id, label) : A.vil(id, label)) + '</span>'; }
function btn(act, a, label, cls, dis, extra) { return '<button type="button" class="pb-btn ' + (cls || '') + '" data-pb="' + act + '"' + (a != null ? ' data-a="' + esc(a) + '"' : '') + (dis ? ' disabled' : '') + (extra || '') + '>' + label + '</button>'; }
function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
function calm() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } }
function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function hcol(id) { return D.HEROES[id].col; }

/* ---------- Daten (Heldenbögen, Kampagne) ---------- */
function freshSheet() { return { xp: 0, a: 0, b: 0, macken: [], games: 0 }; }
function freshData() { var s = {}; D.HERO_IDS.forEach(function (id) { s[id] = freshSheet(); }); return { v: 2, sheets: s, macken: null, done: {}, funde: [], seen: {}, kai: false, tut: false }; }
function normData(d) {
  var f = freshData(); if (!d || typeof d !== 'object') return f;
  D.HERO_IDS.forEach(function (id) { var x = d.sheets && d.sheets[id]; if (x) f.sheets[id] = { xp: +x.xp || 0, a: Math.min(3, +x.a || 0), b: Math.min(3, +x.b || 0), macken: Array.isArray(x.macken) ? x.macken.filter(function (m) { return D.MACKEN[m]; }).slice(0, 3) : [], games: +x.games || 0 }; });
  f.macken = d.macken === true || d.macken === false ? d.macken : null;
  if (d.done && typeof d.done === 'object') Object.keys(d.done).forEach(function (k) { if (d.done[k] && +k >= 1 && +k <= 6) f.done[k] = true; });
  f.funde = Array.isArray(d.funde) ? d.funde.filter(function (x) { return D.FUNDE.indexOf(x) >= 0; }) : [];
  f.seen = d.seen && typeof d.seen === 'object' ? d.seen : {};
  f.kai = !!d.kai || !!f.done[6];
  f.tut = !!d.tut;
  return f;
}
function saveData() {
  try { C.store('daten', U.data); } catch (e) { }
}
function loadData(done) {
  var local = null; try { local = C.store('daten'); } catch (e) { }
  U.data = normData(local);
  try { var g = C.store('partie'); if (g && g.v === 2 && !g.over && !U.S) U.S = g; else if (g && g.v !== 2) { C.store('partie', null); U.oldGame = true; } } catch (e) { }
  U.loaded = true; if (done) done();
}
function saveGame() { if (U.S && U.S.tut) return; try { C.store('partie', U.S && !U.S.over ? U.S : null); } catch (e) { } }
function level(sh) { return E.levelOf(sh.xp); }
function pending(sh) { return Math.max(0, level(sh) - sh.a - sh.b); }
function xpBar(sh) { var t = D.XPSTUFEN, l = level(sh); if (l >= t.length) return 1; var lo = l ? t[l - 1] : 0; return (sh.xp - lo) / (t[l] - lo); }
function nextXp(sh) { var l = level(sh); return l >= D.XPSTUFEN.length ? null : D.XPSTUFEN[l]; }
function maxDone() { var m = 0; for (var k = 1; k <= 6; k++) if (U.data.done[k]) m = k; return m; }
function kapOpen(k) { return k === 1 || !!U.data.done[k - 1]; }
function tabsFrei() { var m = maxDone(); return D.HERO_IDS.filter(function (id) { return D.TAB_AB[id] <= m + 1; }); }
function tabFrom(id) { return D.TAB_AB[id]; }

/* ---------- Karten ---------- */
function gcol(d) { return d.t === 'gadget' ? 'var(--gadget)' : (d.junk || d.besch ? 'var(--none)' : (GCOL[d.g] || 'var(--none)')); }
function typeLine(d) { return D.TYPE[d.t] + (d.g ? ' · ' + D.GUILD[d.g] : '') + (d.t === 'gadget' && d.art ? ' · bleibt liegen' : ''); }
function cardHtml(c, o) {
  o = o || {}; var d = D.C[c.k], combo = o.combo || [];
  var cls = 'pb-card' + (d.junk ? ' junk' : '') + (d.besch ? ' besch' : '') + (o.sel ? ' sel' : '') + (o.dim ? ' dim' : '') + (combo.length ? ' combo' : '') + (o.isNew ? ' pb-new' : '');
  var lab = d.n + ', ' + typeLine(d) + '. ' + d.tx + (d.p ? ' Bauteil: ' + D.PART[d.p] + '.' : '') + (combo.length ? ' Kombo aktiv: ' + combo.join(', ') + '.' : '') + (o.hint ? ' ' + o.hint : '');
  return '<button type="button" class="' + cls + '" data-pb="card" data-a="' + c.u + '" data-fk="c' + c.u + '" style="--gc:' + gcol(d) + (o.style || '') + '" aria-label="' + esc(lab) + '"' + (o.sel ? ' aria-pressed="true"' : '') + (o.dis ? ' disabled' : '') + ' title="' + esc(d.fl || '') + '">' +
    '<span class="pb-gs"></span><span class="pb-art">' + A.cardArt(d) + '</span><span><span class="pb-cn" style="display:block">' + esc(d.n) + '</span><span class="pb-ct" style="display:block">' + esc(typeLine(d)) + '</span></span>' +
    '<span class="pb-cx">' + esc(d.tx) + '</span>' + (d.p ? '<span class="pb-part" title="' + D.PART[d.p] + '">' + A.icon(d.p) + '</span>' : '') +
    (combo.length ? '<span class="pb-combo">Kombo</span>' : '') + (d.wurf ? '<span class="pb-dicei">' + A.die(5) + '</span>' : '') + '</button>';
}
/* ---------- Menü ---------- */
function htmlMenu() {
  var d = U.data, g = U.S && !U.S.over;
  var chaps = Object.keys(D.KAPITEL).map(function (k) {
    k = +k; var K = D.KAPITEL[k], on = kapOpen(k), won = !!d.done[k];
    var vs = K.akte[2].v.map(function (v) { return v.charAt(0) === '$' ? 'zufällig' : D.VILLAINS[v].kurz; });
    if (K.boss) vs.push(D.VILLAINS[K.boss].kurz);
    var neu = (K.neu || []).map(function (r) { return '<span class="pb-chip tox">Neu: ' + esc(D.REGELN[r].n) + '</span>'; }).join(' ');
    var tabs = D.HERO_IDS.filter(function (id) { return D.TAB_AB[id] === k; });
    if (tabs.length) neu += ' <span class="pb-chip tox">Tableaus: ' + tabs.map(function (id) { return D.HEROES[id].n; }).join(', ') + '</span>';
    return '<div class="pb-chap' + (on ? '' : ' off') + '"><span class="pb-num">' + (won ? '✓' : k) + '</span><span><b>' + esc(K.t) + '</b><span class="pb-dim pb-small" style="display:block">' + esc(vs.join(', ')) + ' · 3 Akte · ' + K.dauer + ' Min.</span>' + (neu ? '<span style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">' + neu + '</span>' : '') + '</span>' +
      (on ? btn('new', 'k' + k, won ? 'Nochmal' : 'Spielen', 'pri sm') : '<span class="pb-dim pb-small">erst Kapitel ' + (k - 1) + '</span>') + '</div>';
  }).join('');
  var sheets = D.HERO_IDS.map(function (id) { return sheetHtml(id); }).join('');
  var funde = d.funde.length ? d.funde.map(function (f) { return '<span class="pb-chip gold" title="' + esc(D.C[f].tx) + '">' + esc(D.C[f].n) + '</span>'; }).join(' ') : '<span class="pb-dim pb-small">Noch keine. Nebenjobs ab Kapitel 3 bringen Fundstücke, die danach in jeder Partie im Markt liegen.</span>';
  return '<div class="pb-menu">' +
    '<div class="pb-hero-top"><div>' + btn('home', null, '← Zum Regal', 'sm') + '</div>' +
    '<h1 class="pb-h1">Haldenhelden</h1><p class="pb-lead">Kooperatives Schrott-Deckbuilding auf dem Müllplaneten Kippe. Haltet das Dorf Rostbeule, bevor das Räumkommando aus Hochglanz alles platt macht.</p>' +
    '<div class="pb-sky">' + A.scene().replace('xMidYMid meet', 'xMidYMax slice') + '</div></div>' +
    (U.oldGame ? '<p class="pb-panel pb-small">Eine laufende Partie aus der ersten Version passte nicht mehr zu den neuen Regeln und wurde beendet. Eure Heldenbögen sind erhalten.</p>' : '') +
    (g ? '<div class="pb-panel" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between"><span><b>Laufende Partie</b> <span class="pb-dim">· ' + esc(U.S.title || '') + ' · Runde ' + U.S.round + ' · ' + U.S.heroes.map(function (h) { return h.n; }).join(', ') + '</span></span><span style="display:flex;gap:8px">' + btn('resume', null, 'Fortsetzen', 'tox') + btn('abort', null, 'Aufgeben', 'sm') + '</span></div>' : '') +
    '<div class="pb-cols"><section>' + htmlTutPanel() + '<h2 class="pb-h2">Kampagne</h2>' + chaps +
    '<h2 class="pb-h2" style="margin-top:18px">Freies Spiel</h2><div class="pb-chap"><span class="pb-num">∞</span><span><b>Glanz und Gloria, frei</b><span class="pb-dim pb-small" style="display:block">2 zufällige Bösewichte, danach steigt ' + (d.kai ? 'der Oberbaurat oder KAI' : 'der Oberbaurat') + ' herab. Kurz und ohne Akte.</span></span>' + btn('new', 'frei', 'Spielen', 'pri sm') + '</div>' +
    '<h2 class="pb-h2" style="margin-top:18px">Fundstücke</h2><div style="display:flex;flex-wrap:wrap;gap:6px">' + funde + '</div>' + '</section>' +
    '<section><h2 class="pb-h2">Heldenbögen</h2>' + sheets + '</section></div></div>';
}
function htmlTutPanel() {
  var done = !!U.data.tut;
  return '<div class="pb-tutp' + (done ? ' done' : '') + '"><span class="pb-coach-p">' + A.coach() + '</span><span><b>Einweisung bei Rosi</b><span class="pb-dim pb-small" style="display:block">' +
    (done ? 'Bestanden. Du kannst sie jederzeit wiederholen.' : 'Neu auf der Kippe? Rosi zeigt dir in drei Zügen gegen einen Pappkameraden, wie Haldenhelden läuft. Etwa 10 Minuten.') + '</span></span>' +
    btn('tut-start', null, done ? 'Wiederholen' : 'Einweisung starten', done ? 'sm' : 'pri sm') + '</div>';
}
function sheetHtml(id) {
  var H = D.HEROES[id], sh = U.data.sheets[id], lvl = level(sh), pend = pending(sh), nx = nextXp(sh);
  var paths = H.paths.map(function (p, pi) {
    var got = pi === 0 ? sh.a : sh.b;
    return '<div class="pb-path"><b>' + esc(p.n) + '</b>' + (pend && got < 3 ? ' ' + btn('lvl', id + ':' + (pi ? 'b' : 'a'), 'Schritt wählen', 'tox sm') : '') + '<ol>' + p.s.map(function (s, si) { return '<li class="' + (si < got ? 'on' : '') + '">' + esc(s) + '</li>'; }).join('') + '</ol></div>';
  }).join('');
  var tabOk = maxDone() + 1 >= tabFrom(id);
  return '<article class="pb-sheet" style="--hc:' + H.col + '">' + por('h', id, H.full) + '<div><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span><b>' + esc(H.full) + '</b> <span class="pb-dim">' + esc(H.titel) + '</span></span><span class="pb-chip">Stufe ' + lvl + '</span></div>' +
    '<div class="pb-xp" role="img" aria-label="' + sh.xp + ' Erfahrung"><i style="width:' + Math.round(xpBar(sh) * 100) + '%"></i></div><div class="pb-dim pb-small">' + sh.xp + ' Erfahrung' + (nx ? ' · nächste Stufe bei ' + nx : '') + ' · ' + plural(sh.games, 'Partie', 'Partien') + (pend ? ' · <b style="color:var(--tox)">' + plural(pend, 'neuer Schritt', 'neue Schritte') + ' frei</b>' : '') + '</div>' +
    '<p class="pb-small" style="margin:6px 0"><b>' + esc(H.ab) + ':</b> ' + esc(H.abt) + '</p>' +
    '<p class="pb-small" style="margin:6px 0"><b>Tableau „' + esc(H.tab.n) + '“' + (tabOk ? '' : ' (ab Kapitel ' + tabFrom(id) + ')') + ':</b> <span class="pb-dim">' + esc(H.tab.x) + '</span></p>' +
    '<p class="pb-dim pb-small" style="margin:0;font-style:italic">' + esc(H.flavor) + '</p>' + paths +
    (sh.macken.length ? '<p class="pb-small" style="margin:6px 0 0"><b>Macken:</b> ' + sh.macken.map(function (m) { return esc(D.MACKEN[m].n) + ' <span class="pb-dim">(' + esc(D.MACKEN[m].tx) + ')</span>'; }).join(' · ') + '</p>' : '') + '</div></article>';
}

/* ---------- Aufbau ---------- */
function newSetup(kind) {
  var kap = kind === 'frei' ? 0 : +kind.slice(1), dn = U.data;
  var last = U.setupLast || {};
  U.setup = { kind: kind, kap: kap, pick: (last.pick || ['knorz', 'mira']).slice(), pos: Object.assign({ knorz: 'W', mira: 'H', fiete: 'O', frieda: 'H' }, last.pos || {}), bot: Object.assign({}, last.bot || {}), macken: dn.macken == null ? true : dn.macken,
    gross: 5, hk: true, jobs: !!dn.done[3], ruin: !!dn.done[4], bescheid: !!dn.done[5], arch: 'oberbaurat', speed: U.bot.speed };
  U.scr = 'setup';
}
function setupRules(s) { var r = []; if (s.hk) r.push('hk'); if (s.jobs && U.data.done[3]) r.push('jobs'); if (s.ruin && U.data.done[4]) r.push('ruin'); if (s.bescheid && U.data.done[5]) r.push('bescheid'); return r; }
function htmlSetup() {
  var s = U.setup, frei = !s.kap, K = s.kap ? D.KAPITEL[s.kap] : null;
  var tabs = frei ? tabsFrei() : D.HERO_IDS.filter(function (id) { return D.TAB_AB[id] <= s.kap; });
  var cards = D.HERO_IDS.map(function (id) {
    var H = D.HEROES[id], on = s.pick.indexOf(id) >= 0, sh = U.data.sheets[id];
    return '<div><button type="button" class="pb-pc" data-pb="pick" data-a="' + id + '" aria-pressed="' + on + '" style="--hc:' + H.col + '">' + por('h', id) + '<span><b>' + esc(H.n) + '</b> <span class="pb-dim pb-small">' + esc(H.titel) + ' · Stufe ' + level(sh) + ' · ' + H.lp + ' LP</span><span class="pb-small" style="display:block;margin-top:4px"><b>' + esc(H.ab) + ':</b> ' + esc(H.abt) + '</span>' +
      '<span class="pb-small pb-dim" style="display:block;margin-top:4px">' + (tabs.indexOf(id) >= 0 ? 'Mit Tableau „' + esc(H.tab.n) + '“' : 'Tableau ab Kapitel ' + tabFrom(id)) + '</span></span></button>' +
      (on ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;align-items:end"><label class="pb-small pb-dim" style="flex:1 1 140px">Startgebäude <select class="pb-sel" data-pb="pos" data-a="' + id + '">' + D.LANES.map(function (l) { return '<option value="' + l + '"' + (s.pos[id] === l ? ' selected' : '') + '>' + D.LANE[l].b + '</option>'; }).join('') + '</select></label>' +
        '<div class="pb-seg" role="group" aria-label="Wer spielt ' + esc(H.n) + '?">' + btnSeg('who', id + ':m', 'Du', !s.bot[id]) + btnSeg('who', id + ':b', 'Bot', !!s.bot[id]) + '</div></div>' : '') + '</div>';
  }).join('');
  var mackenLocked = U.data.macken != null, intro = frei ? 'Zwei zufällige Bösewichte rücken an. Sind beide besiegt, steigt ' + (s.arch === 'kai' ? 'KAI, die Kehr-KI,' : 'Oberbaurat Glanz persönlich') + ' aus Hochglanz herab. Kurz und ohne Akte.' : K.intro;
  var flow = '';
  if (K) {
    flow = '<section><div class="pb-sub">Ablauf · etwa ' + K.dauer + ' Minuten</div><ol class="pb-small" style="margin:0;padding-left:20px">' + K.akte.map(function (a, i) {
      var vs = a.v.map(function (v) { return v.charAt(0) === '$' ? 'ein zufälliger Bösewicht' : D.VILLAINS[v].n; }); if (a.boss) vs.push(D.VILLAINS[K.boss].n + ' wartet dahinter');
      return '<li><b>Akt ' + ROM[i] + ': ' + esc(a.t) + '</b> · ' + esc(vs.join(', ')) + (i < 2 ? '. Fällt ' + (a.v.length > 1 ? 'er' : (a.v[0].charAt(0) === '$' || !D.VILLAINS[a.v[0]].fem ? 'er' : 'sie')) + ', zieht ' + (a.v[0].charAt(0) !== '$' && D.VILLAINS[a.v[0]].fem ? 'sie' : 'er') + ' nur ab. Danach Feierabend in der Kneipe.' : '. Jetzt kommen alle zurück und werden endgültig besiegt.') + '</li>';
    }).join('') + '</ol></section>';
    var neuR = (K.neu || []).map(function (r) { return '<p class="pb-small" style="margin:4px 0"><b>' + esc(D.REGELN[r].n) + ':</b> ' + esc(D.REGELN[r].x) + '</p>'; }).join('');
    var neuK = (D.KAPKARTEN[s.kap] || []).map(function (k) { return '<span class="pb-chip" title="' + esc(D.C[k].tx) + '">' + esc(D.C[k].n) + '</span>'; }).join(' ');
    var neuT = D.HERO_IDS.filter(function (id) { return D.TAB_AB[id] === s.kap; }).map(function (id) { return D.HEROES[id].n + ' (' + D.HEROES[id].tab.n + ')'; });
    var jobs = (K.jobs || []).map(function (q) { var J = D.JOBS[q]; return '<li><b>' + esc(J.n) + ':</b> ' + esc(J.xAkt || J.x) + ' <span class="pb-dim">Lohn: ' + esc(D.LOHN[J.lohn]) + (J.fund ? ' Fundstück: ' + esc(D.C[J.fund].n) : '') + '</span></li>'; }).join('');
    if (neuR || neuK || neuT.length) flow += '<section><div class="pb-sub">Neu in diesem Kapitel</div>' + neuR + (neuK ? '<p class="pb-small" style="margin:4px 0">Neu im Markt: ' + neuK + '</p>' : '') + (neuT.length ? '<p class="pb-small" style="margin:4px 0">Tableaus: ' + esc(neuT.join(', ')) + '</p>' : '') + '</section>';
    if (jobs) flow += '<section><div class="pb-sub">Nebenjobs</div><ul class="pb-small" style="margin:0;padding-left:20px">' + jobs + '</ul></section>';
  }
  var freiOpts = '';
  if (frei) {
    freiOpts = '<section><div class="pb-sub">Schwierigkeit</div><div class="pb-seg" role="group" aria-label="Schwierigkeit">' + [[4, 'Leicht · 4 Großabwürfe'], [5, 'Normal · 5'], [6, 'Heldenhaft · 6']].map(function (x) { return btnSeg('gross', x[0], x[1], s.gross === x[0]); }).join('') + '</div></section>' +
      '<section><div class="pb-sub">Regeln</div><div style="display:flex;flex-wrap:wrap;gap:8px">' + btnSeg('rule', 'hk', 'Hilfskräfte', s.hk) +
      (U.data.done[3] ? btnSeg('rule', 'jobs', 'Nebenjobs', s.jobs) : '') + (U.data.done[4] ? btnSeg('rule', 'ruin', 'Ruinen', s.ruin) : '') + (U.data.done[5] ? btnSeg('rule', 'bescheid', 'Bescheide', s.bescheid) : '') + '</div>' +
      (!U.data.done[3] ? '<p class="pb-dim pb-small">Weitere Regeln schaltet die Kampagne frei: Nebenjobs nach Kapitel 3, Ruinen nach 4, Bescheide nach 5.</p>' : '') + '</section>' +
      (U.data.kai ? '<section><div class="pb-sub">Erzbösewicht</div><div class="pb-seg" role="group" aria-label="Erzbösewicht">' + btnSeg('arch', 'oberbaurat', 'Oberbaurat Glanz', s.arch === 'oberbaurat') + btnSeg('arch', 'kai', 'KAI, die Kehr-KI', s.arch === 'kai') + '</div></section>' : '');
  }
  var anyBot = s.pick.some(function (id) { return s.bot[id]; }), allBot = s.pick.length && s.pick.every(function (id) { return s.bot[id]; });
  return '<div class="pb-menu">' + '<div>' + btn('back', null, '← Zurück', 'sm') + '</div>' +
    '<h1 class="pb-h1">' + (frei ? 'Freies Spiel' : 'Kapitel ' + s.kap + ' · ' + esc(K.t)) + '</h1>' +
    '<p class="pb-lead">' + esc(intro) + '</p>' +
    '<section><div class="pb-sub">Helden wählen (2–4)</div><div class="pb-pick">' + cards + '</div><p class="pb-dim pb-small">Allein? Wähle zwei Helden und spiele beide oder lass einen Bot mitspielen. Mindestens einen Helden spielst du selbst.</p></section>' +
    (anyBot ? '<section><div class="pb-sub">Tempo der Bots</div><div class="pb-seg" role="group" aria-label="Tempo der Bots">' + btnSeg('speed', 'normal', 'Normal', U.bot.speed === 'normal') + btnSeg('speed', 'schnell', 'Schnell', U.bot.speed === 'schnell') + '</div></section>' : '') +
    flow + freiOpts +
    '<section><div class="pb-sub">Macken in dieser Kampagne</div>' + (mackenLocked ? '<p class="pb-small">' + (U.data.macken ? 'Mit Macken: Wer umfällt, zieht danach eine Macke.' : 'Ohne Macken.') + ' <span class="pb-dim">Festgelegt für die Kampagne.</span></p>' :
      '<div class="pb-seg" role="group" aria-label="Macken">' + btnSeg('mk', 'on', 'Mit Macken', s.macken) + btnSeg('mk', 'off', 'Ohne Macken', !s.macken) + '</div><p class="pb-dim pb-small">Wer in einer Partie umfällt, zieht danach eine Macke: ein Nachteil mit kleinem Vorteil.</p>') + '</section>' +
    '<div>' + btn('start', null, 'Partie beginnen', 'pri', s.pick.length < 2 || allBot) + (allBot ? ' <span class="pb-dim pb-small">Einen Helden musst du selbst spielen.</span>' : '') + '</div></div>';
}
function btnSeg(act, a, label, on) { return '<button type="button" data-pb="' + act + '" data-a="' + a + '" aria-pressed="' + !!on + '">' + label + '</button>'; }
function startGame() {
  var s = U.setup, frei = !s.kap;
  if (U.data.macken == null) { U.data.macken = !!s.macken; saveData(); }
  U.setupLast = { pick: s.pick.slice(), pos: Object.assign({}, s.pos), bot: Object.assign({}, s.bot) };
  var o = { mode: frei ? 'frei' : 'kapitel', kap: s.kap, seed: (Math.random() * 2147483647) | 0, gross: s.gross, macken: U.data.macken, funde: U.data.funde.slice(),
    heroes: s.pick.map(function (id) { return { id: id, pos: s.pos[id], sheet: U.data.sheets[id], bot: !!s.bot[id] }; }) };
  if (frei) { o.regeln = setupRules(s); o.tabs = tabsFrei(); o.arch = U.data.kai ? s.arch : 'oberbaurat'; o.marktKap = Math.min(6, maxDone() + 1); }
  U.S = E.newGame(o);
  U.S.title = frei ? 'Freies Spiel' : 'Kapitel ' + s.kap + ' · ' + D.KAPITEL[s.kap].t;
  U.undo = []; U.mode = null; U.scr = 'game'; U.result = null; U.bot.self = {}; U.lastRoll = U.S.rollSeq;
  U.modal = { k: 'intro' };
  saveGame();
}

/* ---------- Spieltisch ---------- */
function htmlGame() {
  var S = U.S, h = E.hero(S);
  var tm = isT();
  return '<div class="pb-game' + (tm ? ' tisch' : '') + (U.lookFx && !calm() ? ' look-in' : '') + (S.tut ? ' tut' : '') + '">' + htmlBar(S) + htmlVil(S) + htmlBoard(S) + (tm ? htmlMarketT(S) : htmlMarket(S)) + htmlSeat(S, h) + '</div>';
}
var LINGER = { nummer: 'Nummer ziehen: keine Bauteile, Mira bastelt nicht', schutzanzug: 'Schutzanzug: Blitzblank nimmt halben Schaden', gebuehr: 'Mahngebühr: Kauf kostet 1 LP', halteverbot: 'Halteverbot: kein Gebäudewechsel', bluescreen: 'Bluescreen: keine Gebäudesegen' };
function htmlBar(S) {
  var pips = ''; for (var i = 0; i < S.bal.frustMax; i++) pips += '<i class="' + (i < S.frust ? 'on' : '') + '"></i>';
  var akt = 'Runde ' + S.round + (S.akte ? ' · Akt ' + ROM[S.akt] + ': ' + S.akte[S.akt].t : '');
  var gr = S.grossTotal - S.grossSeen, mr = S.mahnTotal - S.mahnSeen, berg = S.berg.length, low = berg <= 12;
  var rest = [gr ? plural(gr, 'Großabwurf', 'Großabwürfe') : 'kein Großabwurf mehr'].concat(mr ? [plural(mr, 'Mahnbescheid', 'Mahnbescheide')] : []).join(' · ');
  return '<header class="pb-bar">' + btn('menu', null, '← Menü', 'sm') + '<span class="pb-t">' + esc(S.title || 'Haldenhelden') + '<small>' + esc(akt) + '</small></span>' +
    '<span class="pb-g' + (S.frust >= S.bal.frustMax - 2 ? ' hot' : '') + '" role="img" aria-label="Frust ' + S.frust + ' von ' + S.bal.frustMax + '. Bei ' + S.bal.frustMax + ' ist die Partie verloren."><span class="pb-gl">Frust</span><span class="pb-pips">' + pips + '</span><b>' + S.frust + '<small>/' + S.bal.frustMax + '</small></b></span>' +
    '<span class="pb-g' + (low ? ' hot' : '') + '" title="Ist der Schrottberg leer, zünden die Sprengladungen unter Rostbeule."><span class="pb-gl">' + ic('berg') + ' Schrottberg</span><b>' + berg + '</b><small>noch ' + esc(rest) + '</small></span>' +
    '<span class="pb-barbtns">' + lookSwitch() + btn('log', null, 'Chronik', 'sm') + btn('rules', null, 'Regeln', 'sm') + '</span></header>';
}
function vilState(S, v) {
  var V = D.VILLAINS[v.id];
  if (v.fled) return 'zieht ab · kommt in Akt III wieder';
  if (!v.alive) return 'besiegt';
  if (v.arch && !v.active) return 'wartet in Hochglanz';
  return D.LANE[v.lane].n + ' · Feld ' + v.f;
}
function htmlVil(S) {
  var akte = '';
  if (S.akte) akte = '<div class="pb-akte" aria-label="Ablauf des Kapitels">' + S.akte.map(function (a, i) { return '<span class="' + (i === S.akt ? 'on' : i < S.akt ? 'done' : '') + '" title="' + esc(a.t) + '">Akt ' + ROM[i] + '</span>'; }).join('') + '</div><p class="pb-aktt">' + esc(S.akte[S.akt].t) + (!E.lastAct(S) ? ' · Fällt der Bösewicht, ist Feierabend.' : ' · Jetzt wird endgültig besiegt.') + '</p>';
  var cards = S.vil.map(function (v) {
    var V = D.VILLAINS[v.id], off = !E.curse(S, v.id), cls = v.fled ? ' fled' : !v.alive ? ' dead' : v.arch && !v.active ? ' wait' : '';
    var st = vilState(S, v);
    return '<button type="button" class="pb-vc' + cls + '" data-pb="vil" data-a="' + v.id + '" data-vc="' + v.id + '" aria-label="' + esc(V.n + ', ' + st + ', ' + Math.max(0, v.lp) + ' von ' + v.max + ' LP. Fluch: ' + V.fluch) + '">' + por('v', v.id) +
      '<span style="min-width:0"><b>' + esc(V.n) + '</b><span class="pb-meta">' + esc(st) + '</span>' + (v.alive || v.fled ? '<span class="pb-lpbar"><i style="width:' + Math.max(0, Math.round(100 * v.lp / v.max)) + '%"></i></span><span class="pb-meta">' + Math.max(0, v.lp) + ' / ' + v.max + ' LP</span>' : '') + '</span>' +
      (v.alive ? '<span class="pb-fl2' + (off && !(v.arch && !v.active) ? ' off' : '') + '" title="' + esc(V.fluch) + '">' + esc(V.fluch) + '</span>' : '') + '</button>';
  });
  if (S.akte) {
    var seen = {}; S.vil.forEach(function (v) { seen[v.id] = 1; });
    for (var i = S.akt + 1; i < S.akte.length; i++) S.akte[i].v.concat(S.akte[i].boss && S.archId ? [S.archId] : []).forEach(function (id) {
      if (seen[id]) return; seen[id] = 1; var V = D.VILLAINS[id];
      cards.push('<button type="button" class="pb-vc coming" data-pb="vil" data-a="' + id + '" aria-label="' + esc(V.n + ', kommt in Akt ' + ROM[i]) + '">' + por('v', id) + '<span style="min-width:0"><b>' + esc(V.n) + '</b><span class="pb-meta">kommt in Akt ' + ROM[i] + ' · ' + E.vlp(S, id) + ' LP</span></span></button>');
    });
  }
  var side = '';
  if (S.jobs.length) side += S.jobs.map(function (q) { var J = D.JOBS[q.id]; return '<div class="pb-mini' + (q.done ? ' done' : q.failed ? ' fail' : '') + '"><b>' + ic('job') + ' Nebenjob' + (q.done ? ' · erledigt' : q.failed ? ' · verpasst' : '') + '</b>' + esc(J.n) + ': ' + esc((S.akte && J.xAkt) || J.x) + jobProgress(S, J) + '</div>'; }).join('');
  if (S.wish) side += '<div class="pb-mini"><b>' + ic('funk') + ' Wunschkonzert</b>' + (S.wish.open.length ? S.wish.open.map(function (w) { var W = D.WUENSCHE[w.id]; return '<span class="pb-wish">' + esc(W.n) + ' <span class="pb-dim">' + esc(W.x) + '</span></span>'; }).join('') : '<span class="pb-dim">Neue Wünsche kommen in Friedas Zug.</span>') + '</div>';
  return '<section class="pb-panel pb-vilp" aria-label="Räumkommando"><div class="pb-ph"><h2>Räumkommando</h2></div>' + akte + '<div class="pb-vlist">' + cards.join('') + '</div>' + (side ? '<div class="pb-side">' + side + '</div>' : '') + '</section>';
}
function jobProgress(S, J) {
  if (J.typ === 'hk') return ' <b style="display:inline;color:var(--tx)">(' + Math.min(S.stats.hk, J.ziel) + '/' + J.ziel + ')</b>';
  if (J.typ === 'push') { var z = (S.akte && J.zielAkt) || J.ziel; return ' <b style="display:inline;color:var(--tx)">(' + Math.min(S.stats.push, z) + '/' + z + ')</b>'; }
  return '';
}
/* Kurzform eines Karteneffekts mit Symbolen (lange Texte stehen im Tooltip und im Info-Dialog) */
var FXS = { deckel: '−2 Schaden in der Abwurfphase', deckel3: '−3 Schaden in der Abwurfphase', schnorren: 'nächster Kauf −1', kumpel: 'Mitspieler zieht 1', abhoeren: '3 Abwurfkarten ordnen', falsch: 'nächste Amtshandlung fällt aus',
  heal2: 'ein Held +2 LP', peek1: 'Abwurfkarte ansehen', press1: '1 Karte entfernen', freemove: 'Wechsel gratis', push1: '1 Bösewicht zurück', beschwerde: '1 Fluch ruht', recycling: '2 Gerümpel weg, je +1 Klebeband',
  a_hut: 'jede Runde Abwurfkarte ansehen', a_panzer: 'jede Runde −2 Schaden', a_strom: 'jeder Zug +1 Klebeband', a_schluessel: 'jeder Zug +1 Kronkorken', a_kanone: 'jeder Heldenzug +1 Krawall', a_wuerfel: '1 Neuwurf je Zug', a_wechsel: '1. Kauf: ziehe 1',
  healall2: 'alle +2 LP', a_handschuh: 'Zugende +2 LP', a_zuend: 'jeder Zug +1 Kronkorken, Wechsel gratis', a_raupe: '+3 max. LP', a_goldzahn: 'jeder Zug +2 Klebeband', a_pfeife: 'Abwurfkarte ansehen', a_stempel: 'jeder Zug +2 Kronkorken',
  a_saug: 'Gerümpel zurück, neu ziehen', peek4: '4 Abwurfkarten, 2 nach unten', lockvogel: 'Barrikade auf jede Zufahrt', katapult: 'Standortbonus überall', a_tonne: 'jeder Zug +1 Krawall, Standort +2', pushlane: 'ganze Zufahrt 1 zurück', a_dusche: 'am Gebäude −1 Schaden je Phase' };
function eq(k, n) { return '<span class="pb-eq">' + (n != null ? '<b>' + n + '</b>' : '') + ic(k) + '</span>'; }
function effIcons(e) { var p = []; if (!e) return ''; if (e.kk) p.push(eq('kk', '+' + e.kk)); if (e.kr) p.push(eq('kr', '+' + e.kr)); if (e.kb) p.push(eq('kb', '+' + e.kb)); if (e.dr) p.push(eq('dr', '+' + e.dr)); if (e.rep) p.push(eq('rep', '−' + e.rep)); return p.join(''); }
function effLine(d, k) {
  var out = [], base = effIcons(d), G = function (g) { return D.GUILD[g]; };
  if (base) out.push(base);
  if (d.fx && FXS[d.fx]) out.push('<span class="pb-tg">' + esc(FXS[d.fx]) + '</span>');
  if (k === 'abrissbremse') out.push(eq('rep', '−2'));
  if (d.bo) out.push('<span class="pb-tg g">nach ' + G(d.g) + ': ' + (d.bo.fx === 'freebarr' ? 'Barrikade gratis' : effIcons(d.bo)) + '</span>');
  if (d.ch) out.push('<span class="pb-tg g">je ' + G(d.ch.g) + ' vorher ' + effIcons(d.ch.e) + '</span>');
  if (d.al) out.push('<span class="pb-tg g">' + d.al.n + ' Gilden: ' + effIcons(d.al.e) + '</span>');
  if (d.prep) out.push('<span class="pb-tg g">nächste ' + G(d.prep.g) + ' ' + effIcons(d.prep.e) + '</span>');
  if (d.drc) out.push('<span class="pb-tg g">je gezogene ' + eq(d.drc.e, '+1') + '</span>');
  if (d.ws) out.push('<span class="pb-tg g">jede ' + G(d.ws.g) + ' ' + effIcons(d.ws.e) + '</span>');
  if (d.joker) out.push('<span class="pb-tg g">zählt als jede Gilde</span>');
  if (d.wurf) out.push('<span class="pb-tg w">' + ic('wurf') + ' ' + d.wurf.map(function (w) { return effIcons(w[2]) || '0'; }).join(' / ') + '</span>');
  if (d.t === 'artefakt' || d.art) out.push('<span class="pb-tg a">bleibt liegen</span>');
  return out.join(' ');
}
var SEGS = { W: function () { return '+1 ' + ic('kr') + ' je Zug'; }, H: function () { return '+1 ' + ic('lp') + ' am Zugende'; }, O: function () { return '+1 ' + ic('kk') + ' je Zug · Gerümpel → ' + ic('kk'); } };
var LTAG = { W: [100, 190], H: [602, 106], O: [900, 190] };
function lay(p, cls, inner, extra, tag) { var q = PBG.pc(p); tag = tag || 'div'; return '<' + tag + ' class="' + cls + '" style="left:' + q.x.toFixed(2) + '%;top:' + q.y.toFixed(2) + '%"' + (extra || '') + '>' + inner + '</' + tag + '>'; }
function htmlBoard(S) {
  var act = E.hero(S), fr = E.tabHero(S, 'frieda'), ov = '', G = PBG, tm = isT();
  D.LANES.forEach(function (l) {
    var L = D.LANE[l];
    for (var f = 1; f <= 4; f++) {
      var vs = S.vil.filter(function (v) { return E.onBoard(v) && v.lane === l && v.f === f; }), hs = S.hk.filter(function (m) { return m.lane === l && m.f === f; });
      var toks = vs.map(function (v) {
        var V = D.VILLAINS[v.id], pct = Math.max(0, Math.round(100 * v.lp / v.max));
        var inner = '<span class="pb-vtp">' + A.vil(v.id) + '</span><span class="pb-vtl"><i style="width:' + pct + '%"></i></span><span class="pb-vtn">' + esc(V.kurz) + ' <b>' + Math.max(0, v.lp) + '</b></span>';
        return '<button type="button" class="pb-vt' + (v.arch ? ' arch' : '') + (tm ? ' std' : '') + '" style="--vc:' + V.col + '" data-pb="vil" data-a="' + v.id + '" data-fk="v' + v.id + '" aria-label="' + esc(V.n + ', ' + Math.max(0, v.lp) + ' von ' + v.max + ' LP, ' + L.n + ' Feld ' + f) + '">' +
          (tm ? '<i class="pb-sbase"></i><span class="pb-sfig">' + inner + '</span>' : inner) + '</button>';
      }).join('') + hs.map(function (m) {
        var H = D.HILFS[m.v], reach = act.pos === l && S.T;
        return '<button type="button" class="pb-ht' + (reach ? ' reach' : '') + '" data-pb="hkm" data-a="' + m.id + '" data-fk="h' + m.id + '" aria-label="' + esc(H.n + ', ' + m.lp + ' LP, ' + L.n + ' Feld ' + f + (reach ? ', in Reichweite' : ', nur von ' + L.b + ' aus angreifbar')) + '"><span class="pb-htp">' + A.hk(m.v) + '</span><b>' + m.lp + '</b></button>';
      }).join('');
      var hole = E.loch(S, l, f) >= 0 ? '<span class="pb-hole2" title="Schlagloch: Wer hier ankommt, bleibt stecken und nimmt ' + S.bal.lochSchaden + ' Schaden.">' + A.icon('loch') + '</span>' : '';
      var n = vs.length + hs.length;
      ov += lay(G.field(l, f), 'pb-fld' + (n > 2 ? ' many' : n > 1 ? ' two' : '') + (f === 1 ? ' f1' : ''), toks + hole);
    }
    if (S.barr[l]) ov += lay(G.lanePt(l, G.R.barr), 'pb-bar2', A.icon('barr') + (S.barr[l] > 1 ? '<b>×' + S.barr[l] + '</b>' : ''), ' role="img" aria-label="' + plural(S.barr[l], 'Barrikade', 'Barrikaden') + ' ' + esc(L.auf) + '"');
    var freq = fr && S.freq === l;
    ov += lay(LTAG[l], 'pb-ltag' + (freq ? ' freq' : ''), (freq ? ic('funk') : '') + esc(L.n), freq ? ' title="Friedas Frequenz: Die erste Zufahrtkarte hier ist gestört."' : '');
    var b = S.bld[l], ok = E.segen(S, l), here = act.pos === l;
    var marks = !b.m ? '' : '<span class="pb-marks2" aria-hidden="true"><i class="' + (b.m >= 1 ? 'on' : '') + '"></i><i class="' + (b.m >= 2 ? 'on' : '') + '"></i>' + (b.m > 2 ? '<b>+' + (b.m - 2) + '</b>' : '') + '</span>';
    var hp = S.heroes.map(function (x, i) {
      if (x.pos !== l) return '';
      var t = esc(x.n + ', ' + x.lp + '/' + x.max + ' LP');
      return tm ? '<span class="pb-hstd' + (i === S.ti ? ' act' : '') + '" data-hp="' + i + '" style="--hc:' + hcol(x.id) + '" title="' + t + '"><i class="pb-sbase"></i><span class="pb-sfig"><span class="pb-por">' + A.hero(x.id) + '</span></span></span>' :
        '<span class="pb-por' + (i === S.ti ? ' act' : '') + '" data-hp="' + i + '" style="--hc:' + hcol(x.id) + '" title="' + t + '">' + A.hero(x.id) + '</span>';
    }).join('');
    ov += lay(G.dist(l), 'pb-dwrap', '<button type="button" class="pb-dist' + (ok ? '' : ' down') + (b.ruin ? ' ruin' : '') + (here ? ' here' : '') + '" data-pb="bld" data-a="' + l + '" data-fk="b' + l + '" style="--hc:' + hcol(act.id) + '" aria-label="' + esc(L.b + (b.ruin ? ', Ruine' : ok ? '' : ', Segen aus') + ', ' + b.m + ' Abrissmarken. Segen: ' + L.segen) + '">' +
      '<span class="pb-dart">' + A.dist(l) + '</span><span class="pb-dname">' + esc(L.b) + '</span><span class="pb-dseg">' + SEGS[l]() + (here && ok ? ' <b>×2</b>' : '') + '</span>' + marks + (b.ruin ? '<span class="pb-ruin2">Ruine</span>' : !ok ? '<span class="pb-ruin2">' + (b.m >= 2 ? 'abgerissen' : 'Bluescreen') + '</span>' : '') + '</button>' +
      (hp ? '<span class="pb-dheroes">' + hp + '</span>' : ''));
  });
  /* Stechuhr */
  var u = E.uhrTakt(S), left = E.uhrLeft(S);
  if (u && left != null) {
    var due = left <= 1, when = due ? 'Klingelt am Ende dieser Runde!' : left === 2 ? 'Klingelt am Ende der nächsten Runde' : 'Klingelt nach Runde ' + (S.round + left - 1);
    var what = S.grossSeitUhr ? 'Diesmal ohne Folgen: Ein Großabwurf kam schon.' : 'Dann steigt die Abwurfstufe auf ' + (S.bal.stufen[Math.min(S.st + 1, S.bal.stufen.length - 1)] + S.stB) + '.';
    ov += lay(G.clock, 'pb-clk' + (due ? ' due' : left === 2 ? ' warn' : '') + (S.grossSeitUhr ? ' calm' : ''), A.clock(left, u, due), ' role="img" aria-label="' + esc('Stechuhr. ' + when + ' ' + what) + '"');
    ov += lay([G.clock[0], G.clock[1] + 122], 'pb-clkt' + (due ? ' due' : left === 2 ? ' warn' : ''), '<b>' + esc(when) + '</b><span>' + esc(what) + '</span>', ' aria-hidden="true"');
  }
  /* Müllschacht: Abwurfstufe, Deck, Ablage, laufende Amtshandlungen */
  var lin = E.lingerList(S).map(function (k) { return '<span>' + esc(LINGER[k] || k) + '</span>'; });
  if (S.falsch > 0) lin.push('<span class="ok">Falschmeldung bereit</span>');
  ov += lay(G.chute, 'pb-chute', '<span class="pb-chn"><b>' + E.stufe(S) + (S.extraAb ? '+' + S.extraAb : '') + '</b> Abwurfkarten<br>nach jedem Zug</span><span class="pb-chs">Deck ' + S.ab.deck.length + ' · Ablage ' + S.ab.disc.length + '</span>', ' title="Abwurfstufe: So viele Karten fallen nach jedem Heldenzug aus Hochglanz."');
  if (lin.length) ov += lay([G.chute[0], G.chute[1] + 118], 'pb-amt', '<b>Wirkt gerade</b>' + lin.join(''), ' role="status"');
  return '<section class="pb-board" aria-label="Rostbeule und die drei Zufahrten">' + (tm ? '<div class="pb-props l" aria-hidden="true">' + A.props('l') + '</div><div class="pb-props r" aria-hidden="true">' + A.props('r') + '</div>' : '') +
    '<div class="pb-stage"><div class="pb-scene">' + A.scene() + (tm ? '<i class="pb-grain" aria-hidden="true"></i>' : '') + '<div class="pb-lay">' + ov + '</div></div></div></section>';
}
function mkRow(act, a, d, k, price, base, can, slot, badge, fk) {
  var lab = d.n + (price != null ? ', kostet ' + price + (price !== base ? ' statt ' + base : '') + ' Kronkorken' : '') + '. ' + typeLine(d) + '. ' + d.tx + (d.p ? ' Bauteil: ' + D.PART[d.p] + '.' : '') + (can ? '' : ' Zu teuer.');
  return '<div class="pb-mr' + (can ? '' : ' cant') + '" style="--gc:' + gcol(d) + '">' + (slot ? '<span class="pb-mrs">' + slot + '</span>' : '') +
    '<button type="button" class="pb-mrb" data-pb="' + act + '" data-a="' + a + '"' + (fk ? ' data-fk="' + fk + '"' : '') + ' aria-label="' + esc(lab) + '" title="' + esc(d.tx) + '">' +
    '<span class="pb-mra">' + A.cardArt(d) + '</span><span class="pb-mrt"><b>' + esc(d.n) + (badge || '') + '</b><span class="pb-mre">' + effLine(d, k) + '</span></span>' +
    (d.p ? '<span class="pb-mrp" title="Bauteil: ' + D.PART[d.p] + '">' + A.icon(d.p) + '</span>' : '') +
    (price != null ? '<span class="pb-coin">' + price + (price !== base ? '<s>' + base + '</s>' : '') + '</span>' : '') + '</button>' +
    btn('minfo', k, 'i', 'sm pb-mri', false, ' aria-label="Mehr zu ' + esc(d.n) + '"') + '</div>';
}
function htmlMarket(S) {
  var kk = S.T ? S.T.kk : 0, fi = E.tabHero(S, 'fiete'), h = E.hero(S), extra = 0;
  if (fi && S.T) extra = h === fi ? fi.kiste : Math.min(fi.kiste, S.bal.kisteNehmen - S.T.kisteTaken);
  var band = S.band.map(function (c, i) {
    var rb = S.bal.rabatt[i] || 0, slot = '<b>' + (i + 1) + '</b>' + (rb ? '<i>−' + rb + '</i>' : '') + (i === S.bal.band - 1 ? '<i class="press">Presse</i>' : '');
    if (!c) return '<div class="pb-mr empty"><span class="pb-mrs">' + slot + '</span><span class="pb-dim pb-small">leer</span></div>';
    var d = D.C[c.k], p = E.price(S, 'band', i), badge = d.fund ? '<span class="pb-badge2 fund">Fundstück</span>' : (d.kap && d.kap === S.marktKap && d.kap > 1 ? '<span class="pb-badge2">Neu</span>' : '');
    return mkRow('buy', 'band:' + i, d, c.k, p, d.c, p <= kk + extra, slot, badge, 'c' + c.u);
  }).join('');
  var dauer = ['tape', 'flasche'].map(function (k) { var d = D.C[k], p = E.price(S, k); return mkRow('buy', 'dauer:' + k, d, k, p, d.c, p <= kk + extra, null, '', 'd' + k); }).join('');
  return '<section class="pb-panel pb-mkt" aria-label="Markt"><div class="pb-ph"><h2>Förderband</h2><span class="pb-dim pb-small">→ Presse</span>' + btn('buch', null, ic('werk') + ' Bastelbuch', 'sm pb-buchb', false, ' title="Gadgets und Rezepte: Was aus den Teilen in deiner Bastelkiste werden kann."') + '</div>' +
    '<div class="pb-band2">' + band + '</div>' +
    '<div class="pb-sub">Dauerstapel · gehen nie aus</div><div class="pb-dauer">' + dauer + '</div>' +
    '</section>';
}
function botNow(S) { var h = E.hero(S); return !!(h.bot && !U.bot.self[S.zug] && !S.phase && !S.over); }
function htmlSeat(S, h) {
  var H = D.HEROES[h.id], T = S.T || { kk: 0, kr: 0, kb: 0, play: [], pawn: 0 };
  var n = h.hand.length, mode = U.mode, bot = botNow(S), newU = U.newCards || {};
  var hand = h.hand.map(function (c, i) {
    var off = (i - (n - 1) / 2);
    return cardHtml(c, { combo: S.T && !bot ? E.comboInfo(S, c) : [], isNew: !!newU[c.u], style: ';--rot:' + (off * 3.5).toFixed(1) + 'deg;--dy:' + (Math.abs(off) * 4).toFixed(0) + 'px' });
  }).join('') || '<p class="pb-dim pb-small">Keine Handkarten mehr.</p>';
  var arts = h.arts.map(function (a) { return '<span class="pb-chip" data-fk="c' + a.u + '" title="' + esc(D.C[a.k].tx) + '">' + esc(D.C[a.k].n) + '</span>'; }).join('');
  var tm = isT();
  var played = tm ? '<div class="pb-tplay" aria-label="Gespielte Karten">' + T.play.map(function (c) { return miniCard(c); }).join('') + (T.play.length ? '' : '<span class="pb-tplay-e">Gespielte Karten landen hier</span>') + '</div>' : T.play.length ? '<div class="pb-played"><span class="pb-dim">Gespielt:</span> ' + T.play.map(function (c) { return '<span class="pb-chip" data-fk="c' + c.u + '" title="' + esc(D.C[c.k].tx) + '">' + esc(D.C[c.k].n) + (D.C[c.k].p ? ' ' + ic(D.C[c.k].p) : '') + '</span>'; }).join('') + '</div>' : '';
  var modeBar = '';
  if (mode && mode.t === 'move') modeBar = '<div class="pb-mode" role="status">Wechsel ' + esc(D.LANE[mode.lane].zur) + ': Wähle die Handkarte, die du dafür ablegst. ' + btn('cancel', null, 'Abbrechen', 'sm') + '</div>';
  if (mode && mode.t === 'bench') modeBar = '<div class="pb-mode" role="status">Werkbank: Tippe eine Handkarte mit Bauteil an, sie bleibt dort liegen. ' + btn('cancel', null, 'Abbrechen', 'sm') + '</div>';
  var abil = bot ? '' : E.abilities(S).map(function (a) { return btn('ability', a.k + ':' + (a.hid == null ? '' : a.hid), esc(a.n), 'sm', false, ' title="' + esc(a.tx) + '"'); }).join('');
  var trs = h.hand.filter(E.simple).length;
  var pawnOk = S.T && E.pawnMax(S) > T.pawn && h.hand.some(function (c) { return D.C[c.k].junk; });
  var fi = E.tabHero(S, 'fiete'), kisteBtn = '';
  if (fi && fi !== h && fi.kiste > 0 && S.T && T.kisteTaken < S.bal.kisteNehmen && !bot) kisteBtn = btn('kiste', 1, ic('kiste') + ' 1 aus Fietes Kiste (' + fi.kiste + ')', 'sm');
  var botbar = bot ? '<div class="pb-botbar" role="status" aria-live="polite"><b>' + esc(h.n) + ' (Bot)</b> <span>' + esc(U.bot.msg || 'überlegt') + '</span><span class="pb-dots" aria-hidden="true"><i></i><i></i><i></i></span><span style="margin-left:auto;display:flex;gap:6px">' + btn('botspeed', null, U.bot.speed === 'schnell' ? 'Tempo: schnell' : 'Tempo: normal', 'sm') + btn('botself', null, 'Selbst spielen', 'sm tox') + '</span></div>' : '';
  var dis = E.busy(S) || bot, tab = htmlTab(S, h, bot);
  var others = S.heroes.length > 1 ? '<div class="pb-oth">' + S.heroes.map(function (o, i) { return i === S.ti ? '' : '<span style="--hc:' + hcol(o.id) + '" title="' + esc(o.n + ' steht ' + D.LANE[o.pos].an) + '"><i style="width:' + Math.round(100 * Math.max(0, o.lp) / o.max) + '%"></i>' + esc(o.n) + ' ' + o.lp + '/' + o.max + '</span>'; }).join('') + '</div>' : '';
  var werk = S.T && !bot && E.canCraftAny(S);
  return '<section class="pb-seat' + (tab ? ' tabbed' : '') + (U.seatIn ? ' in' : '') + '" style="--hc:' + H.col + '" aria-label="Spielerplatz von ' + esc(h.n) + '">' + botbar +
    '<div class="pb-hero2"><div class="pb-who">' + por('h', h.id, H.full) + '<div class="pb-hn"><b>' + esc(H.n) + '</b>' + btn('abinfo', h.id, '?', 'sm pb-q', false, ' aria-label="' + esc(H.n + ': Fähigkeit, Tableau und Macken') + '" title="' + esc(H.ab + ': ' + H.abt) + '"') + '<span class="pb-dim">' + esc(H.titel) + (h.bot ? ' · Bot' : '') + ' · ' + esc(D.LANE[h.pos].an) + '</span></div></div>' +
    '<div class="pb-lpbar hero" role="img" aria-label="' + h.lp + ' von ' + h.max + ' LP" data-fk="lp' + S.ti + '"><i style="width:' + Math.round(100 * Math.max(0, h.lp) / h.max) + '%"></i><span>' + h.lp + ' / ' + h.max + ' LP</span></div>' +
    '<div class="pb-res"><div class="pb-r kk" title="Kronkorken: zum Kaufen"><b>' + T.kk + '</b>' + ic('kk') + '</div><div class="pb-r kr" title="Krawall: Schaden und Zurückdrängen"><b>' + T.kr + '</b>' + ic('kr') + '</div><div class="pb-r kb" title="Klebeband: Barrikaden, Flicken, Heilen"><b>' + T.kb + '</b>' + ic('kb') + '</div></div>' +
    htmlKiste(S, h, S.ti) + (arts ? '<div class="pb-arts">' + arts + '</div>' : '') + others + '</div>' +
    '<div class="pb-handwrap">' + (tm ? '<div class="pb-tpiles">' + pilesT(S, h) + '</div>' : '') + (modeBar || played || '<div class="pb-played"></div>') + '<div class="pb-hand' + (bot ? ' locked' : '') + '" aria-label="Handkarten">' + hand + '</div></div>' +
    (tab ? '<div class="pb-tabcol">' + tab + '</div>' : '') +
    '<div class="pb-acts">' + btn('treasures', null, 'Schätze spielen' + (trs ? ' (' + trs + ')' : ''), '', !trs || dis) +
    (pawnOk && !bot ? btn('pawnall', null, 'Gerümpel abgeben', 'sm') : '') + kisteBtn + abil +
    '<span class="pb-arow">' + btn('undo', null, '↶', 'sm pb-undo', !U.undo.length || bot || !!S.tut, ' aria-label="Rückgängig" title="' + (S.tut ? 'In der Einweisung gibt es kein Rückgängig' : 'Rückgängig') + '"') + (tm ? '' : btn('pile', 'deck', 'Stapel ' + h.deck.length, 'sm', false, ' data-fk="deck"') + btn('pile', 'disc', 'Ablage ' + h.disc.length, 'sm', false, ' data-fk="disc"')) + '</span>' +
    btn('endturn', null, werk ? 'Feierabend: basteln oder beenden' : 'Zug beenden', 'pri big', dis) + '</div></section>';
}
/* Bastelkiste: gesammelte Bauteile des Helden; Klick öffnet das Bastelbuch */
function werkWhen(S) { return S.akte ? 'Am Ende von Akt ' + S.akte.slice(0, -1).map(function (a, i) { return ROM[i]; }).join(' und ') + ' und im letzten Akt nach jedem Sieg' : 'Nach jedem besiegten Bösewicht'; }
function werkPairs(q) { var n = q.Z + q.K + q.R, m = Math.max(q.Z, q.K, q.R); return Math.max(0, Math.min(Math.floor(n / 2), n - m)); }
function htmlKiste(S, h, hi) {
  var p = E.partsOf(h), max = E.werkMax(S, h), n = Math.min(max, werkPairs(p));
  var when = S.akte && !E.lastAct(S) ? 'am Aktende' : S.akte ? 'nach jedem Sieg' : 'nach jedem Sieg';
  return '<button type="button" class="pb-bk" data-pb="buch" data-fk="bk' + hi + '" title="' + esc('Bastelkiste: Jede gespielte Karte mit Bauteil legt ein Teil hinein. ' + when.charAt(0).toUpperCase() + when.slice(1) + ' baut ' + h.n + ' daraus bis zu ' + max + ' Gadgets.') + '" aria-label="' + esc('Bastelkiste: ' + p.Z + ' Zahnrad, ' + p.K + ' Kabel, ' + p.R + ' Rohr. Reicht für ' + plural(n, 'Gadget', 'Gadgets') + '. Bastelbuch öffnen') + '">' +
    '<span class="pb-bkl">' + ic('werk') + '<span>Bastelkiste</span></span>' + E.PARTS.map(function (k) { return '<span class="pb-bkp' + (p[k] ? '' : ' z') + '" data-bkp="' + k + '">' + ic(k) + '<b>' + p[k] + '</b></span>'; }).join('') +
    (n ? '<span class="pb-bkg">→ ' + plural(n, 'Gadget', 'Gadgets') + '</span>' : '') + '</button>';
}
/* Tischansicht: Nachziehstapel und Ablage als echte Stapel auf der Matte */
function pilesT(S, h) {
  var top = h.disc[h.disc.length - 1];
  return stackHtml({ cls: 'deck', n: h.deck.length, art: A.back('held'), act: 'pile', a: 'deck', fk: 'deck', label: 'Stapel', title: 'Nachziehstapel: ' + plural(h.deck.length, 'Karte', 'Karten') }) +
    stackHtml({ cls: 'disc', n: h.disc.length, art: top ? faceHtml(D.C[top.k]) : '', act: 'pile', a: 'disc', fk: 'disc', label: 'Ablage', title: 'Ablage: ' + plural(h.disc.length, 'Karte', 'Karten') + (top ? ', oben ' + D.C[top.k].n : '') });
}
/* Tableau des Helden am Zug */
function htmlTab(S, h, bot) {
  if (!E.tabOn(S, h)) return '';
  var H = D.HEROES[h.id], T = S.T, body = '', act = !!T && !bot && !E.busy(S);
  if (h.id === 'knorz') {
    var mine = S.loecher.length, free = S.bal.loecher - mine;
    body = '<div class="pb-tabrow">' + Array.apply(null, Array(S.bal.loecher)).map(function (_, i) { return '<span class="pb-slot' + (i < mine ? ' on' : '') + '">' + (i < mine ? A.icon('loch').replace('<svg', '<svg width="22" height="16"') : '') + '</span>'; }).join('') + '<span class="pb-dim">' + (mine ? plural(mine, 'Loch liegt', 'Löcher liegen') : 'Kein Loch') + (T && T.dug ? ' · schon gegraben' : ' · 2 Krawall') + '</span></div>';
    if (act && !T.dug && free > 0) body += '<div class="pb-tabrow"><span class="pb-dim">Graben:</span>' + [4, 3, 2, 1].map(function (f) { var can = E.act(S, { t: 'dig', f: f }).ok; return btn('dig', f, String(f), 'sm', !can, ' aria-label="Schlagloch auf Feld ' + f + ' ' + esc(D.LANE[h.pos].der) + '"'); }).join('') + '<span class="pb-dim">Feld ' + esc(D.LANE[h.pos].der) + '</span></div>';
  }
  if (h.id === 'mira') {
    var lr = S.lastRoll && S.lastRoll.ctx && S.lastRoll.ctx.t === 'murks' ? S.lastRoll.v : null;
    body = '<div class="pb-slots" aria-label="Werkbank">' + Array.apply(null, Array(S.bal.bank)).map(function (_, i) { var c = h.bank[i]; return c ? '<span class="pb-slot card" title="' + esc(D.C[c.k].tx) + '">' + esc(D.C[c.k].n) + ' ' + (D.C[c.k].p ? ic(D.C[c.k].p) : '') + '</span>' : '<span class="pb-slot">frei</span>'; }).join('') + '</div>' +
      (act && !T.benched && h.bank.length < S.bal.bank && h.hand.some(function (c) { return D.C[c.k].p; }) ? '<div class="pb-tabrow">' + btn('bench', null, 'Auf die Werkbank legen', 'sm') + '</div>' : '') +
      '<div class="pb-murks"><span class="pb-diebox">' + (lr ? A.die(lr, 'Letzter Wurf ' + lr) : A.becher()) + '</span><span class="pb-dim">Murks-o-Meter beim Basteln: 1 Gerümpel · 2–4 läuft · 5 +1 Karte · 6 Gadget auf die Hand' + (T && T.mre ? ' · Neuwurf weg' : '') + '</span></div>';
  }
  if (h.id === 'fiete') {
    body = '<div class="pb-slots">' + Array.apply(null, Array(S.bal.kiste)).map(function (_, i) { return '<span class="pb-slot' + (i < h.kiste ? ' on' : '') + '">' + (i < h.kiste ? A.icon('kk').replace('<svg', '<svg width="18" height="18"') : '') + '</span>'; }).join('') + '</div>' +
      (act && h.kiste > 0 ? '<div class="pb-tabrow">' + btn('kiste', 1, '1 nehmen', 'sm') + (h.kiste > 1 ? btn('kiste', Math.min(h.kiste, 3), Math.min(h.kiste, 3) + ' nehmen', 'sm') : '') + (h.kiste > 3 ? btn('kiste', h.kiste, 'alle ' + h.kiste, 'sm') : '') + '</div>' : '') +
      '';
  }
  if (h.id === 'frieda') {
    body = '<div class="pb-tabrow"><span class="pb-dim">Frequenz:</span>' + D.LANES.map(function (l) { return '<button type="button" class="pb-btn sm" data-pb="tune" data-a="' + l + '" aria-pressed="' + (S.freq === l) + '"' + (act && !T.tuned && S.freq !== l ? '' : ' disabled') + '>' + esc(D.LANE[l].n) + '</button>'; }).join('') + '</div>' +
      '';
  }
  return '<div class="pb-tab" style="--tm:' + H.col + '"><div class="pb-tabh">' + A.tab(h.id) + '<b>' + esc(H.tab.n) + '</b>' + btn('tabinfo', h.id, '?', 'sm', false, ' aria-label="So funktioniert das Tableau ' + esc(H.tab.n) + '"') + '</div><div class="pb-tabb">' + body + '</div></div>';
}
/* ---------- Dialoge ---------- */
function dlg(title, body, label, closable, cls) {
  return '<div class="pb-ov' + (cls ? ' ' + cls : '') + '"' + (closable ? ' data-pb="ovclose"' : '') + '><div class="pb-dlg" role="dialog" aria-modal="true" aria-label="' + esc(label || title) + '">' + (title ? '<h2>' + esc(title) + '</h2>' : '') + body + '</div></div>';
}
/* Wer muss die offene Auswahl treffen? Bots wählen für sich selbst */
function askOwner(S, a) { return S.heroes[a.hid != null ? a.hid : S.ti]; }
function askForBot(S) { var a = S.asks[0]; if (!a) return false; var h = askOwner(S, a); return !!(h && h.bot && !(a.hid === S.ti && U.bot.self[S.zug])); }
function htmlModal() {
  var S = U.S, m = U.modal;
  if (S && S.phase && S.phase.zw && U.scr === 'game' && (!S.asks.length || S.asks[0].t === 'sperr' || S.asks[0].t === 'werkA')) return htmlZw(S);
  if (S && S.asks.length && U.scr === 'game' && !askForBot(S)) return htmlAsk(S, S.asks[0]);
  if (!m) return '';
  if (m.k === 'intro') {
    var K = S.kap ? D.KAPITEL[S.kap] : null;
    var lines = (S.setupEv || []).map(function (e) { return '<li><b>' + esc(e.n) + '</b> <span class="pb-dim">(' + esc(e.k) + ')</span>' + (e.lines.length ? ': ' + esc(e.lines.join(' ')) : '') + '</li>'; }).join('');
    return dlg(S.title, (K ? '<p>' + esc(K.intro) + '</p><p><b>Akt I: ' + esc(S.akte[0].t) + '.</b> ' + esc(S.akte[0].x) + '</p>' : '<p>Zwei Bösewichte rücken an. Sind beide besiegt, steigt ' + esc(D.VILLAINS[S.archId].n) + ' herab.</p>') +
      '<p class="pb-small">Beim Aufbau fiel schon Müll aus Hochglanz:</p><ul class="pb-small">' + lines + '</ul><p class="pb-dim pb-small">Spiel deine Karten, kaufe vom Förderband, verprügle oder vertreibe das Räumkommando und flicke Rostbeule. Nach jedem Zug fallen Abwurfkarten, danach rückt der Bösewicht vor, der am weitesten weg steht.</p><div class="pb-opts">' + btn('intro-ok', null, 'Los geht’s', 'pri') + '</div>', 'Partiebeginn');
  }
  if (m.k === 'tutend') return htmlTutEnd(m);
  if (m.k === 'tutquit') return dlg('Einweisung beenden?', '<p>Du kannst sie im Menü jederzeit neu beginnen.</p><div class="pb-opts">' + btn('m-close', null, 'Weiter üben', 'pri') + btn('tut-quit-ok', null, 'Beenden') + '</div>', '', true);
  if (m.k === 'vil') return htmlVilModal(S, m);
  if (m.k === 'werk') return htmlWerk(S, m);
  if (m.k === 'buch') return htmlBuch(S);
  if (m.k === 'minfo') {
    var dm = D.C[m.id]; if (!dm) return '';
    return dlg(dm.n, '<div class="pb-minfo"><span class="pb-mra">' + A.cardArt(dm) + '</span><div><p class="pb-dim pb-small" style="margin:0">' + esc(typeLine(dm)) + (dm.c != null ? ' · kostet ' + dm.c : '') + (dm.p ? ' · Bauteil ' + D.PART[dm.p] : '') + '</p><p>' + esc(dm.tx) + '</p>' + (dm.fl ? '<p class="pb-dim pb-small" style="font-style:italic">' + esc(dm.fl) + '</p>' : '') + '</div></div><div class="pb-opts">' + btn('m-close', null, 'Schließen') + '</div>', dm.n, true);
  }
  if (m.k === 'abinfo') {
    var Ha = D.HEROES[m.id], ha = E.inParty(S, m.id);
    return dlg(Ha.full, '<p class="pb-dim pb-small" style="margin:0">' + esc(Ha.titel) + ' · ' + esc(Ha.flavor) + '</p><p><b>' + esc(Ha.ab) + ':</b> ' + esc(Ha.abt) + '</p>' +
      (ha && E.tabOn(S, ha) ? '<p><b>Tableau „' + esc(Ha.tab.n) + '“:</b> ' + esc(Ha.tab.x) + '</p>' : '') +
      (ha && ha.macke.length ? '<p><b>Macken:</b> ' + ha.macke.map(function (k) { return esc(D.MACKEN[k].n) + ' (' + esc(D.MACKEN[k].tx) + ')'; }).join(' · ') + '</p>' : '') +
      '<div class="pb-opts">' + btn('m-close', null, 'Schließen') + '</div>', Ha.n, true);
  }
  if (m.k === 'hk') return htmlHkModal(S, m);
  if (m.k === 'bld') return htmlBldModal(S, m);
  if (m.k === 'phase') return htmlPhase(S, m);
  if (m.k === 'trans') {
    var h = E.hero(S), H = D.HEROES[h.id];
    return '<div class="pb-trans" data-pb="trans-ok" role="status"><div class="pb-tband" style="--hc:' + H.col + '">' + por('h', h.id) + '<div><span class="pb-dim" style="font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:12px">' + (m.newRound ? 'Runde ' + S.round + ' · ' : '') + (m.akt ? 'Akt ' + ROM[S.akt] + ' · ' : '') + 'Rostbeule hält durch</span><b>' + esc(H.n) + (h.bot ? ' (Bot)' : '') + '</b><span>' + esc(H.titel) + ' ist am Zug · steht ' + esc(D.LANE[h.pos].an) + ' · ' + h.lp + '/' + h.max + ' LP</span></div></div></div>';
  }
  if (m.k === 'log') {
    var by = {}, order = [];
    S.log.forEach(function (l) { if (!by[l.r]) { by[l.r] = []; order.push(l.r); } by[l.r].push(l.t); });
    var html = order.reverse().map(function (r) { return '<h3>Runde ' + r + '</h3>' + by[r].slice().reverse().map(function (t) { return '<p>' + esc(t) + '</p>'; }).join(''); }).join('');
    return dlg('Chronik', '<div class="pb-log">' + html + '</div><div class="pb-opts">' + btn('m-close', null, 'Schließen') + '</div>', 'Chronik', true);
  }
  if (m.k === 'rules') return htmlRules(S);
  if (m.k === 'tabinfo') { var Ht = D.HEROES[m.id]; return dlg(Ht.n + ': ' + Ht.tab.n, '<div class="pb-tab" style="--tm:' + Ht.col + '"><div class="pb-tabh" style="height:60px">' + A.tab(m.id) + '</div></div><p>' + esc(Ht.tab.x) + '</p><p class="pb-dim pb-small">Material: ' + esc(Ht.tab.mat) + '.</p><div class="pb-opts">' + btn('m-close', null, 'Schließen') + '</div>', '', true); }
  if (m.k === 'pile') {
    var h2 = E.hero(S), pile = m.which === 'deck' ? h2.deck : h2.disc, cnt = {};
    pile.forEach(function (c) { var n = D.C[c.k].n; cnt[n] = (cnt[n] || 0) + 1; });
    var rows = Object.keys(cnt).sort().map(function (n) { return '<p>' + cnt[n] + '× ' + esc(n) + '</p>'; }).join('') || '<p class="pb-dim">leer</p>';
    return dlg(m.which === 'deck' ? 'Nachziehstapel (ohne Reihenfolge)' : 'Ablage', '<div class="pb-log">' + rows + '</div><div class="pb-opts">' + btn('m-close', null, 'Schließen') + '</div>', '', true);
  }
  if (m.k === 'menu') return dlg('Zurück zum Menü?', '<p>Die Partie bleibt gespeichert. Du kannst sie im Menü fortsetzen.</p><div class="pb-opts">' + btn('to-menu', null, 'Zum Menü', 'pri') + btn('m-close', null, 'Weiterspielen') + '</div>', '', true);
  if (m.k === 'abort') return dlg('Partie aufgeben?', '<p>Die laufende Partie wird ohne Erfahrung beendet.</p><div class="pb-opts">' + btn('abort-ok', null, 'Aufgeben', 'pri') + btn('m-close', null, 'Abbrechen') + '</div>', '', true);
  if (m.k === 'lvl') {
    var H2 = D.HEROES[m.id], p = H2.paths[m.p === 'a' ? 0 : 1], sh = U.data.sheets[m.id], got = m.p === 'a' ? sh.a : sh.b;
    return dlg(H2.n + ': ' + p.n, '<p>Nächster Schritt: <b>' + esc(p.s[got]) + '</b></p><div class="pb-opts">' + btn('lvl-ok', m.id + ':' + m.p, 'Diesen Schritt nehmen', 'tox') + btn('m-close', null, 'Abbrechen') + '</div>', '', true);
  }
  if (m.k === 'card') {
    var c = null, h3 = E.hero(S); h3.hand.forEach(function (x) { if (x.u === m.u) c = x; });
    if (!c) return '';
    var d = D.C[c.k], o = '';
    if (d.junk) o = btn('c-pawn', c.u, 'Am Pfandautomaten abgeben: +1 Kronkorken', 'tox', !(S.T && S.T.pawn < E.pawnMax(S)));
    if (d.besch) o = btn('c-tilgen', c.u, 'Abheften für ' + S.bal.tilgen + ' Klebeband', 'tox', !(S.T && S.T.kb >= S.bal.tilgen));
    return dlg(d.n, '<p class="pb-small">' + esc(d.tx) + '</p>' + (d.junk && !E.segen(S, 'O') ? '<p class="pb-dim pb-small">Der Pfandautomat ist außer Betrieb.</p>' : '') + '<div class="pb-opts">' + o + btn('m-close', null, 'Schließen') + '</div>', d.n, true);
  }
  return '';
}
function htmlRules(S) {
  var r = Object.keys(S.regeln).filter(function (k) { return S.regeln[k]; }).map(function (k) { return '<p class="pb-small"><b>' + esc(D.REGELN[k].n) + ':</b> ' + esc(D.REGELN[k].x) + '</p>'; }).join('');
  var base = '<p class="pb-small"><b>Krawall:</b> 1 Krawall macht 1 Schaden. Zurückdrängen um 1 Feld kostet 2 Krawall (Standortbonus −1). Auf deiner Zufahrt hast du einmal pro Bösewicht +1 Schaden.</p>' +
    '<p class="pb-small"><b>Klebeband:</b> 1 Klebeband baut eine Barrikade (bis ×' + S.bal.barrMax + ' pro Zufahrt) oder heilt 1 LP an deinem Gebäude. 2 Klebeband flicken eine Abrissmarke.</p>' +
    '<p class="pb-small"><b>Basteln:</b> Jede gespielte Karte mit Bauteil legt ein Teil in die Bastelkiste. ' + werkWhen(S) + ' baut jeder Held daraus bis zu ' + S.bal.werkMax + ' Gadgets, je 2 verschiedene Teile ergeben eins. Gerümpel kann man dabei als Teil einwerfen. Mira bastelt zusätzlich am Ende ihres Zugs.</p>' +
    '<p class="pb-small"><b>Abriss:</b> Müsste ein Bösewicht von Feld 1 weiter, reißt er ab und setzt auf Feld ' + S.bal.rueckstoss + ' zurück. Bei 2 Abrissmarken ist ein Gebäude abgerissen, sein Segen ist weg und der Frust steigt; jeder weitere Abriss dort kostet wieder 1 Frust.</p>' +
    '<p class="pb-small"><b>Vormarsch:</b> ' + esc(D.VORMARSCH.tx) + (!S.bal.vormarsch ? ' In der Einweisung gibt es keinen Vormarsch.' : S.bal.vormarsch === 'runde' ? ' In diesem Kapitel nur am Ende jeder Runde.' : '') + '</p>' +
    '<p class="pb-small"><b>Stechuhr:</b> Alle ' + E.uhrTakt(S) + ' Runden steigt die Abwurfstufe, außer seit dem letzten Klingeln kam schon ein Großabwurf.</p>' +
    '<p class="pb-small"><b>Ende:</b> Ihr verliert bei ' + S.bal.frustMax + ' Frust oder wenn der Schrottberg leer ist. ' + (S.akte ? 'Ihr gewinnt, wenn im letzten Akt alle Bösewichte besiegt sind.' : 'Ihr gewinnt, wenn der Erzbösewicht besiegt ist.') + '</p>';
  return dlg('Regeln dieser Partie', base + r + '<div class="pb-opts">' + btn('m-close', null, 'Schließen') + '</div>', 'Regeln', true);
}
function htmlVilModal(S, m) {
  var v = E.vil(S, m.id), V = D.VILLAINS[m.id], T = S.T, h = E.hero(S), bot = botNow(S);
  var cards = '<div class="pb-sub">Amtshandlungen im Abwurfdeck</div><ul class="pb-small" style="margin:0;padding-left:18px"><li><b>' + esc(V.amtN) + ':</b> ' + esc(V.amt) + '</li>' + Object.keys(D.AMTK[m.id] || {}).map(function (w) { var W = D.AMTK[m.id][w]; return '<li><b>' + esc(W.n) + ':</b> ' + esc(W.x) + ' <span class="pb-dim">Antwort: ' + esc(W.antwort) + '.</span></li>'; }).join('') + '</ul>';
  var hkI = D.HILFS[m.id] && V.hkLanes && V.hkLanes.length && E.reg(S, 'hk') ? '<p class="pb-small"><b>Hilfskraft:</b> ' + esc(D.HILFS[m.id].n) + ' (' + D.HILFS[m.id].lp + ' LP) · ' + esc(D.HILFS[m.id].fl) + '</p>' : '';
  if (!v) return dlg(V.n, '<div style="display:grid;grid-template-columns:90px minmax(0,1fr);gap:12px"><span class="pb-por" style="width:90px;height:90px">' + A.vil(m.id) + '</span><div><p class="pb-dim" style="margin:0">' + esc(V.titel) + ' · kommt in einem späteren Akt</p><p class="pb-small" style="font-style:italic">' + esc(V.fl) + '</p></div></div><p class="pb-small"><b>Fluch:</b> ' + esc(V.fluch) + '</p>' + cards + hkI + '<div class="pb-opts">' + btn('m-close', null, 'Schließen') + '</div>', V.n, true);
  var info = '<div style="display:grid;grid-template-columns:90px minmax(0,1fr);gap:12px"><span class="pb-por" style="width:90px;height:90px">' + A.vil(v.id) + '</span><div><p class="pb-dim" style="margin:0">' + esc(V.titel) + ' · ' + esc(vilState(S, v)) + '</p><p style="margin:4px 0"><b>' + Math.max(0, v.lp) + ' / ' + v.max + ' LP</b></p><p class="pb-small pb-dim" style="font-style:italic;margin:0">' + esc(V.fl) + '</p></div></div>' +
    '<p class="pb-small"><b>Fluch:</b> ' + esc(V.fluch) + '</p><p class="pb-small"><b>Beute:</b> ' + esc(V.beute) + '</p>';
  var acts = '';
  if (T && E.attackable(S, v) && !E.busy(S) && !bot) {
    var kc = E.killCost(S, v.id);
    var n = Math.max(1, Math.min(m.n || (kc || T.kr), T.kr));
    var dmg = E.attackPreview(S, v.id, n);
    acts += '<div class="pb-sub">Angreifen · du hast ' + T.kr + ' Krawall</div>' + (T.kr ? '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span class="pb-stepper">' + btn('m-n', n - 1, '−', 'sm', n <= 1, ' aria-label="weniger"') + '<b aria-live="polite">' + n + '</b>' + btn('m-n', n + 1, '+', 'sm', n >= T.kr, ' aria-label="mehr"') + '</span>' +
      btn('m-attack', n, 'Zuschlagen: ' + dmg + ' Schaden', 'pri', dmg <= 0) + '</div>' +
      (kc ? '<p class="pb-small" style="color:var(--tox)">Genau richtig: ' + kc + ' Krawall besiegen ' + esc(V.kurz) + (kc < T.kr ? ', ' + (T.kr - kc) + ' bleiben für andere Ziele.' : '.') + '</p>' : '<p class="pb-dim pb-small">Für einen Sieg reicht dein Krawall noch nicht, Schaden bleibt aber liegen.</p>') +
      (dmg !== n ? '<p class="pb-dim pb-small">Eingerechnet: ' + [E.attackPreview(S, v.id, n) > n ? 'Boni' : '', E.curse(S, 'mampfred') && n === 1 ? 'Mampfred lässt 1 Schaden verpuffen' : '', v.id === 'blitzblank' && E.linger(S, 'schutzanzug') ? 'Schutzanzug halbiert' : ''].filter(Boolean).join(' · ') + '.</p>' : '')
      : '<p class="pb-dim pb-small">Du hast keinen Krawall. Spiel Waffen aus deiner Hand.</p>');
  } else if (v.arch && v.alive && !E.attackable(S, v)) acts += '<p class="pb-dim">' + esc(V.kurz) + ' ist unantastbar, solange ein anderer Bösewicht im Spiel ist.</p>';
  if (T && E.onBoard(v) && v.f < 4 && !E.busy(S) && !bot) { var pc = E.pushCost(S, v); acts += '<div class="pb-sub">Zurückdrängen</div>' + btn('m-push', null, 'Auf Feld ' + (v.f + 1) + ' drängen: ' + pc + ' Krawall', '', T.kr < pc); }
  return dlg(V.n, info + acts + cards + hkI + '<div class="pb-opts">' + btn('m-close', null, 'Schließen') + '</div>', V.n, true);
}
function htmlHkModal(S, m) {
  var x = S.hk.filter(function (q) { return q.id === m.id; })[0]; if (!x) return '';
  var H = D.HILFS[x.v], h = E.hero(S), T = S.T, reach = h.pos === x.lane, bot = botNow(S);
  var body = '<div style="display:grid;grid-template-columns:70px minmax(0,1fr);gap:12px"><span class="pb-por" style="width:70px;height:70px">' + A.hk(x.v) + '</span><div><p style="margin:0"><b>' + esc(H.n) + '</b> · ' + x.lp + '/' + x.max + ' LP</p><p class="pb-dim pb-small" style="margin:4px 0">Hilfskraft von ' + esc(D.VILLAINS[x.v].n) + ' · ' + esc(D.LANE[x.lane].n) + ', Feld ' + x.f + '</p><p class="pb-small pb-dim" style="font-style:italic;margin:0">' + esc(H.fl) + '</p></div></div>' +
    '<p class="pb-small">Nach jeder Abwurfphase läuft ' + (H.f ? 'sie' : 'er') + ' 1 Feld weiter. Am Dorftor reißt ' + (H.f ? 'sie' : 'er') + ' ab und verschwindet. Barrikaden und Schlaglöcher fangen ' + (H.f ? 'sie' : 'ihn') + ' ab.</p>';
  var a = '';
  if (T && !E.busy(S) && !bot) a = reach ? btn('m-hk', x.id, 'Draufhauen: ' + Math.min(T.kr, x.lp) + ' Krawall', 'pri', T.kr < 1) : '<p class="pb-dim pb-small">Nur ein Held ' + esc(D.LANE[x.lane].an) + ' kann ' + (H.f ? 'sie' : 'ihn') + ' bekämpfen.</p>';
  return dlg(H.n, body + a + '<div class="pb-opts">' + btn('m-close', null, 'Schließen') + '</div>', H.n, true);
}
function htmlBldModal(S, m) {
  var l = m.l, L = D.LANE[l], b = S.bld[l], h = E.hero(S), T = S.T, ok = E.segen(S, l), bot = botNow(S);
  var here = S.heroes.filter(function (o) { return o.pos === l; });
  var body = '<div style="display:flex;gap:12px;align-items:center"><span class="pb-bi" style="width:90px">' + A.bld(l) + '</span><div><p style="margin:0"><b>Segen:</b> ' + esc(L.segen) + (ok ? '' : ' <span style="color:#FF9A8C">(' + (b.ruin ? 'Ruine' : b.m >= 2 ? 'abgerissen' : 'Bluescreen') + ', wirkt nicht)</span>') + '</p><p class="pb-dim pb-small" style="margin:4px 0 0">' + b.m + ' Abrissmarken · Barrikade ' + L.auf + ': ' + (S.barr[l] ? '×' + S.barr[l] : 'keine') + ' · hier: ' + (here.map(function (o) { return esc(o.n); }).join(', ') || 'niemand') + '</p></div></div>';
  var acts = '';
  if (T && !E.busy(S) && !bot) {
    if (h.pos !== l) { var how = E.moveCost(S); acts += btn('m-move', l, how === 'card' ? 'Hierher wechseln: 1 Handkarte ablegen' : how ? 'Hierher wechseln (kostenlos)' : (E.linger(S, 'halteverbot') ? 'Halteverbot: kein Wechsel' : 'Wechseln geht in diesem Zug nicht mehr'), '', !how || (how === 'card' && !h.hand.length)); }
    acts += btn('m-barr', l, 'Barrikade ' + L.auf + ' ' + (S.barr[l] ? 'verstärken' : 'bauen') + ': 1 Klebeband', '', T.kb < 1 || S.barr[l] >= S.bal.barrMax);
    acts += btn('m-repair', l, 'Abrissmarke flicken: 2 Klebeband', '', T.kb < 2 || b.m < 1);
    if (b.ruin) acts += btn('m-rebuild', l, 'Ruine wieder aufbauen: ' + S.bal.aufbau + ' Kronkorken', 'tox', h.pos !== l || T.kk < S.bal.aufbau);
    if (h.pos === l) here.forEach(function (o) { var i = S.heroes.indexOf(o); acts += btn('m-heal', i, esc(o.n) + ' heilen: 1 LP für 1 Klebeband (' + o.lp + '/' + o.max + ')', '', T.kb < 1 || o.lp >= o.max || !E.canHeal(S)); });
    if (l === 'O' && ok) h.hand.forEach(function (c) { if (D.C[c.k].junk) acts += btn('m-pawn', c.u, esc(D.C[c.k].n) + ' abgeben: +1 Kronkorken', '', T.pawn >= E.pawnMax(S)); });
  }
  return dlg(L.b + ' · ' + L.n, body + '<div class="pb-opts">' + acts + btn('m-close', null, 'Schließen') + '</div>', L.b, true);
}
function htmlAsk(S, a) {
  if (a.t === 'werkA') { var wh = S.heroes[a.hid]; return dlg(a.why === 'sieg' ? 'Siegeswerkstatt' : 'Feierabend-Werkstatt', htmlWerkA(S, a), 'Werkstatt von ' + wh.n, false, 'wide'); }
  var h = askOwner(S, a), o = '', t = '', p = '', m = U.askSel || [];
  var who = S.heroes.length > 1 ? '<p class="pb-dim pb-small" style="margin:0 0 6px">' + esc(h.n) + ' entscheidet.</p>' : '';
  function heroBtns(filter, fmt) { return S.heroes.map(function (x, i) { return filter(x, i) ? btn('ask', JSON.stringify(i), fmt(x)) : ''; }).join(''); }
  if (a.t === 'roll') {
    var ctxN = a.ctx.t === 'murks' ? 'Murks-o-Meter' : D.C[a.ctx.k].n, tbl = '';
    if (a.ctx.t === 'card') tbl = D.C[a.ctx.k].wurf.map(function (w, i) { var on = a.v >= w[0] && a.v <= w[1]; return '<li style="' + (on ? 'color:var(--tox);font-weight:700' : '') + '">' + w[0] + (w[1] !== w[0] ? '–' + w[1] : '') + ': ' + esc(effTxt(w[2])) + '</li>'; }).join('');
    else tbl = '<li' + (a.v === 1 ? ' style="color:var(--tox);font-weight:700"' : '') + '>1: Fehlzündung, +1 Gerümpel</li><li' + (a.v >= 2 && a.v <= 4 ? ' style="color:var(--tox);font-weight:700"' : '') + '>2–4: läuft</li><li' + (a.v === 5 ? ' style="color:var(--tox);font-weight:700"' : '') + '>5: Mira zieht nachher 1 Karte mehr</li><li' + (a.v === 6 ? ' style="color:var(--tox);font-weight:700"' : '') + '>6: Geniestreich, das Gadget kommt auf die Hand</li>';
    t = ctxN + ': eine ' + a.v;
    p = '<div style="display:flex;gap:14px;align-items:center"><span style="width:64px;height:64px;display:block">' + A.die(a.v, 'Gewürfelt: ' + a.v) + '</span><ul class="pb-small" style="margin:0;padding-left:18px">' + tbl + '</ul></div>';
    o = btn('ask', '"keep"', 'Behalten', 'tox') + btn('ask', '"again"', 'Neu würfeln' + (h.id === 'mira' && E.tabOn(S, h) && !S.T.mre ? ' (Schraube nachziehen)' : ' (Plüschwürfel)'));
  }
  if (a.t === 'heal') { t = 'Wer heilt ' + a.n + ' LP?'; o = heroBtns(function () { return true; }, function (x) { return esc(x.n) + ' · ' + x.lp + '/' + x.max + ' LP'; }); if (!E.canHeal(S)) p = '<p class="pb-dim">Dr. Blitzblank verbietet das Heilen gerade.</p>'; }
  if (a.t === 'kumpel') { t = 'Wer zieht eine Karte?'; o = heroBtns(function (x, i) { return i !== S.ti; }, function (x) { return esc(x.n); }); }
  if (a.t === 'remove' || a.t === 'sperr') {
    var whoH = S.heroes[a.hid], seen = {};
    t = whoH.n + ': Welche Karte fliegt dauerhaft raus?';
    p = '<p class="pb-dim pb-small">' + esc(a.why || '') + (a.from === 'hd' ? ' · aus Hand oder Ablage.' : ' · aus Hand, Ablage oder Nachziehstapel.') + '</p>';
    if (a.t === 'sperr') p = '<p class="pb-small">Sperrmüll nach Feierabend: ' + esc(whoH.n) + ' darf eine Karte dauerhaft aus dem Deck entfernen.</p>';
    whoH.hand.concat(whoH.disc, a.from === 'hd' ? [] : whoH.deck).forEach(function (c) { if (seen[c.k]) return; seen[c.k] = 1; o += btn('ask', JSON.stringify(c.u), esc(D.C[c.k].n), D.C[c.k].junk || D.C[c.k].besch ? 'tox' : ''); });
    o += btn('ask', 'null', 'Keine entfernen');
  }
  if (a.t === 'peek') {
    t = (a.src ? a.src + ': ' : '') + 'Blick in die Rohrpost';
    p = '<p class="pb-small">Oberste Karte' + (a.cards.length > 1 ? 'n, von oben' : '') + '. Markiere bis zu ' + plural(a.max, 'Karte', 'Karten') + ' für unter den Stapel.</p>';
    o = '<div class="pb-pickc">' + a.cards.map(function (c, i) { return '<button type="button" class="pb-btn sm" data-pb="ask-tog" data-a="' + i + '" aria-pressed="' + (m.indexOf(i) >= 0) + '">' + (i + 1) + '. ' + esc(E.cardLabel(c)) + '</button>'; }).join('') + '</div>' + btn('ask', JSON.stringify(m), m.length ? 'Markierte unter den Stapel' : 'Alle liegen lassen', 'tox');
  }
  if (a.t === 'order') {
    t = 'Abhören: Reihenfolge festlegen'; p = '<p class="pb-small">Tippe die Karten in der Reihenfolge an, in der sie kommen sollen. Die erste wird die oberste.</p>';
    o = '<div class="pb-pickc">' + a.cards.map(function (c, i) { var k = m.indexOf(i); return '<button type="button" class="pb-btn sm" data-pb="ask-tog" data-a="' + i + '" aria-pressed="' + (k >= 0) + '">' + (k >= 0 ? (k + 1) + '. ' : '') + esc(E.cardLabel(c)) + '</button>'; }).join('') + '</div>' +
      btn('ask', JSON.stringify(m), m.length === a.cards.length ? 'So zurücklegen' : 'Unveränderte Reihenfolge', 'tox');
  }
  if (a.t === 'push') { t = 'Wen drängst du 1 Feld zurück?'; S.vil.forEach(function (v) { if (E.onBoard(v) && v.f < 4) o += btn('ask', JSON.stringify(v.id), esc(D.VILLAINS[v.id].n) + ' · Feld ' + v.f); }); o += btn('ask', 'null', 'Niemanden'); }
  if (a.t === 'pushlane') { t = 'Welche Zufahrt spritzt du frei?'; D.LANES.forEach(function (l) { o += btn('ask', JSON.stringify(l), esc(D.LANE[l].n)); }); }
  if (a.t === 'curse') { t = 'Welcher Fluch ruht in diesem Zug?'; E.alive(S).forEach(function (v) { o += btn('ask', JSON.stringify(v.id), '<span><b>' + esc(D.VILLAINS[v.id].n) + ':</b> ' + esc(D.VILLAINS[v.id].fluch) + '</span>'); }); }
  if (a.t === 'barr') { t = 'Wohin kommt die Gratis-Barrikade?'; D.LANES.forEach(function (l) { if (S.barr[l] < S.bal.barrMax) o += btn('ask', JSON.stringify(l), esc(D.LANE[l].n) + (S.barr[l] ? ' (×' + S.barr[l] + ')' : '')); }); }
  if (a.t === 'recycle') {
    t = 'Recyclinghof: bis zu 2 Gerümpel oder Bescheide entsorgen';
    var hh = S.heroes[a.hid];
    o = '<div class="pb-pickc">' + hh.hand.concat(hh.disc).filter(function (c) { return D.C[c.k].junk || D.C[c.k].besch; }).map(function (c) { return '<button type="button" class="pb-btn sm" data-pb="ask-tog" data-a="' + c.u + '" aria-pressed="' + (m.indexOf(c.u) >= 0) + '">' + esc(D.C[c.k].n) + '</button>'; }).join('') + '</div>' + btn('ask', JSON.stringify(m.slice(0, 2)), 'Entsorgen (+1 Klebeband je Karte)', 'tox');
    if (!hh.hand.concat(hh.disc).some(function (c) { return D.C[c.k].junk || D.C[c.k].besch; })) p = '<p class="pb-dim">Kein Gerümpel und kein Bescheid in Hand oder Ablage.</p>';
  }
  if (a.t === 'hai') {
    var cc = null; h.disc.forEach(function (c) { if (c.u === a.u) cc = c; });
    t = 'Pfandhai: Wohin mit ' + (cc ? D.C[cc.k].n : 'der Karte') + '?';
    o = btn('ask', '"disc"', 'Auf deine Ablage');
    S.heroes.forEach(function (x, i) { if (a.top) o += btn('ask', JSON.stringify('top:' + i), 'Oben auf den Nachziehstapel von ' + esc(x.n)); if (a.others && i !== S.ti) o += btn('ask', JSON.stringify('disc:' + i), 'Auf die Ablage von ' + esc(x.n)); });
  }
  if (a.t === 'gadget') {
    t = 'Welches Gadget baust du?';
    p = '<p class="pb-small">' + esc(h.n) + ' verschrottet zwei Teile. Wähle aus allen Gadgets dieser Paarung.</p>';
    o = a.opts.map(function (k) { var d = D.C[k]; return btn('ask', JSON.stringify(k), '<span><b>' + esc(d.n) + '</b> <span class="pb-dim">(' + E.gadgetLeft(S, k) + '× im Vorrat)</span><br><span class="pb-small">' + esc(d.tx) + '</span></span>', 'tox'); }).join('') + btn('ask', 'null', 'Doch nicht basteln');
  }
  if (a.t === 'gross1') { t = 'Großabwurf! Frieda funkt dazwischen?'; p = '<p>Einmal pro Partie: Nur die Abwurfstufe steigt, die unterste Karte und das Neumischen fallen aus.</p>'; o = btn('ask', 'true', 'Ja, dazwischenfunken', 'tox') + btn('ask', 'false', 'Nein, aufheben für später'); }
  return dlg(t, who + p + '<div class="pb-opts">' + o + '</div>', t, false, S.phase && !S.phase.zw ? 'side' : '');
}
function effTxt(e) {
  var p = [];
  if (e.kk) p.push('+' + e.kk + ' Kronkorken'); if (e.kr) p.push('+' + e.kr + ' Krawall'); if (e.kb) p.push('+' + e.kb + ' Klebeband'); if (e.dr) p.push('ziehe ' + e.dr); if (e.rep) p.push('entferne ' + e.rep + ' Abrissmarke');
  return p.length ? p.join(', ') : 'nichts';
}
function evCard(ev) {
  var art = A.ev(ev.art, ev.name), lane = ev.art && ev.art.t === 'lane';
  return '<div class="pb-ev' + (ev.gross ? ' gross' : '') + (lane ? ' lane' : '') + ' flip">' + (art ? '<span class="pb-evp"' + (lane ? ' style="width:70px;height:48px"' : '') + '>' + art + '</span>' : '') + '<div class="pb-evk">' + esc(ev.kind) + ' · Karte ' + ev.i + '</div><h3>' + esc(ev.name) + '</h3><p style="margin:0">' + esc(ev.text) + '</p>' +
    (ev.fl ? '<p class="pb-evfl">' + esc(ev.fl) + '</p>' : '') + (ev.roll ? '<div class="pb-evroll"><span>' + A.die(ev.roll, 'Gewürfelt: ' + ev.roll) + '</span> Das Ordnungsamt würfelt eine ' + ev.roll + '.</div>' : '') +
    (ev.lines && ev.lines.length ? '<ul>' + ev.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '') + '<div style="clear:both"></div></div>';
}
function htmlPhase(S, m) {
  var left = E.phaseLeft(S), last = m.evs[m.evs.length - 1];
  var head = '<p class="pb-dim pb-small" style="margin:0 0 8px">Abwurfphase nach dem Zug von ' + esc(m.who) + ' · Abwurfstufe ' + E.stufe(S) + '</p>';
  if (m.sum) {
    var rows = m.evs.map(function (e) { return '<li><b>' + esc(e.name) + '</b> <span class="pb-dim">(' + esc(e.kind) + ')</span>' + (e.lines.length ? ': ' + esc(e.lines.join(' ')) : '') + '</li>'; }).join('');
    return dlg('Übersicht', head + (m.band && m.band.length ? '<p class="pb-small">Förderband: ' + esc(m.band.join(' ')) + '</p>' : '') + '<ol class="pb-small">' + rows + '</ol><div class="pb-opts">' + btn('ev-done', null, 'Weiter', 'pri') + '</div>', 'Übersicht der Abwurfphase', false, 'side');
  }
  if (!last) {
    return dlg('Abwurfphase', head + (m.band && m.band.length ? '<p class="pb-small">Das Förderband läuft: ' + esc(m.band.join(' ')) + '</p>' : '<p class="pb-small">Das Förderband läuft einen Platz weiter.</p>') +
      '<div class="pb-stack"><div>' + left + '</div></div><p style="text-align:center">' + (left === 1 ? 'Eine Karte fällt' : left + ' Karten und Ereignisse fallen') + ' aus Hochglanz.</p><div class="pb-opts">' + btn('ev-next', null, 'Erste Karte aufdecken', 'pri') + '</div>', 'Abwurfphase', false, 'side');
  }
  var btns = S.over ? btn('ev-done', null, 'Weiter', 'pri') : left > 0 ? btn('ev-next', null, 'Nächste Karte aufdecken (noch ' + left + ')', 'pri') : btn('ev-sum', null, 'Übersicht') + btn('ev-done', null, 'Weiter', 'pri');
  return dlg('', head + evCard(last) + '<div class="pb-opts" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">' + btns + '</div>', last.name, false, 'side');
}
function htmlZw(S) {
  var A2 = S.akte[S.akt], a = S.asks[0], pickHtml = '', bottom = btn('zw-ok', null, 'Weiter zu Akt ' + ROM[S.akt], 'pri');
  if (a && a.t === 'sperr') {
    var who = S.heroes[a.hid], seen = {}, chips = '';
    if (who.bot && !askForBot(S)) { }
    who.hand.concat(who.disc, who.deck).forEach(function (c) { if (seen[c.k]) return; seen[c.k] = 1; var d = D.C[c.k]; chips += '<button type="button" class="pb-btn sm' + (d.junk || d.besch ? ' tox' : '') + '" data-pb="ask" data-a="' + c.u + '" title="' + esc(d.tx) + '">' + esc(d.n) + '</button>'; });
    pickHtml = '<div class="pb-sub">Sperrmüll: ' + esc(who.n) + (who.bot ? ' (Bot)' : '') + ' stellt eine Karte an die Straße</div>' + (askForBot(S) ? '<p class="pb-dim pb-small">Der Bot wählt gleich.</p>' : '<div class="pb-pickc">' + chips + '</div><div class="pb-opts">' + btn('ask', 'null', 'Keine Karte entfernen') + '</div>');
    bottom = '';
  }
  if (a && a.t === 'werkA') { pickHtml = '<div class="pb-sub">Feierabend-Werkstatt</div>' + htmlWerkA(S, a); bottom = ''; }
  return dlg('Feierabend in der Kneipe', '<div class="pb-zw">' + (a && a.t === 'werkA' ? '' : '<div class="pb-zwart">' + A.ev({ t: 'feierabend' }) + '</div>') +
    '<ul class="pb-small" style="margin:0;padding-left:18px">' + (S.phase.lines || []).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' +
    '<p><b>Akt ' + ROM[S.akt] + ': ' + esc(A2.t) + '.</b> ' + esc(A2.x) + '</p>' + pickHtml + '</div>' + (bottom ? '<div class="pb-opts">' + bottom + '</div>' : ''), 'Feierabend', false, a && a.t === 'werkA' ? 'wide' : '');
}

/* ---------- Feierabend-Werkstatt ---------- */
var RECN = { ZK: 'Zahnrad + Kabel', ZR: 'Zahnrad + Rohr', KR: 'Kabel + Rohr' };
function recIcons(r) { return '<span class="pb-rec2">' + ic(r[0]) + '+' + ic(r[1]) + '</span>'; }
function htmlWerk(S, m) {
  var h = E.hero(S), T = S.T, sel = m.sel || [], cost = E.craftCost(S), bm = E.benchFor(S, h);
  if (!T) return '';
  function chip(c, from) {
    var d = D.C[c.k], on = sel.indexOf(c.u) >= 0, usable = !!d.p || (m.np && d.t !== 'gadget' && !d.besch);
    return '<button type="button" class="pb-wchip' + (d.junk ? ' junk' : '') + '" data-pb="werk-sel" data-a="' + c.u + '" aria-pressed="' + on + '"' + (usable ? '' : ' disabled') + ' title="' + esc(d.tx) + '">' + (d.p ? ic(d.p) : '<span class="pb-ic"></span>') + '<span>' + esc(d.n) + '</span>' + (d.junk ? '<em>Gerümpel</em>' : '') + '</button>';
  }
  var played = T.play.filter(function (c) { return D.C[c.k].t !== 'gadget'; }), hand = h.hand.filter(function (c) { var d = D.C[c.k]; return !d.besch && d.t !== 'gadget'; });
  var groups = '<div class="pb-wg"><div class="pb-sub">Gespielt</div><div class="pb-wrow">' + (played.map(function (c) { return chip(c); }).join('') || '<span class="pb-dim pb-small">nichts</span>') + '</div></div>' +
    '<div class="pb-wg"><div class="pb-sub">Hand</div><div class="pb-wrow">' + (hand.map(function (c) { return chip(c); }).join('') || '<span class="pb-dim pb-small">leer</span>') + '</div></div>' +
    (bm && bm.bank.length ? '<div class="pb-wg"><div class="pb-sub">Miras Werkbank</div><div class="pb-wrow">' + bm.bank.map(function (c) { return chip(c); }).join('') + '</div></div>' : '');
  var res = '';
  if (sel.length === 2) {
    var recs = E.canCraft(S, sel[0], sel[1], !!m.np);
    if (recs) {
      var opts = E.gadgetPool(S, recs);
      res = '<div class="pb-sub">' + recs.map(function (r) { return recIcons(r) + ' ' + RECN[r]; }).join(' oder ') + ' · wähle ein Gadget</div><div class="pb-wgad">' + opts.map(function (k) { var d = D.C[k]; return '<button type="button" class="pb-wgb" data-pb="werk-go" data-a="' + k + '"><span class="pb-mra">' + A.cardArt(d) + '</span><span><b>' + esc(d.n) + '</b><span class="pb-small">' + esc(d.tx) + '</span><span class="pb-dim pb-small">' + E.gadgetLeft(S, k) + '× im Vorrat</span></span></button>'; }).join('') + '</div>';
    } else res = '<p class="pb-small" style="color:#FF9A8C">Diese beiden ergeben kein Rezept. Du brauchst zwei verschiedene Bauteile' + (T.kb < cost ? ' und ' + cost + ' Klebeband' : '') + '.</p>';
  } else res = '<p class="pb-dim pb-small">Wähle 2 Teile (' + sel.length + '/2). Beide verlassen dein Deck, Gerümpel geht zurück auf seinen Stapel.</p>';
  var sug = B.bestCraft(S, h), sugHtml = '';
  if (sug && !(sel.length === 2 && sel.indexOf(sug.a.ua) >= 0 && sel.indexOf(sug.a.ub) >= 0)) {
    var nm = function (u) { var f = E.findCraftCard(S, h, u); return f ? D.C[f.c.k].n : '?'; };
    sugHtml = '<p class="pb-small pb-wsug">Vorschlag: ' + esc(nm(sug.a.ua)) + ' + ' + esc(nm(sug.a.ub)) + ' → ' + esc(D.C[sug.g].n) + ' ' + btn('werk-sug', sug.a.ua + ':' + sug.a.ub, 'Übernehmen', 'sm') + '</p>';
  }
  var np = h.id === 'mira' && E.lv(h, 'a', 3) && !h.once.np ? '<p class="pb-small">' + btn('werk-np', null, m.np ? 'Ohne Bauteile: an' : 'Ohne Bauteile basteln (einmal pro Partie)', 'sm', false, ' aria-pressed="' + !!m.np + '"') + '</p>' : '';
  var head = '<p class="pb-small" style="margin-top:0">Nur Mira bastelt auch am Zugende: 2 Karten mit verschiedenen Bauteilen werden ein Gadget' + (cost ? ', kostet ' + cost + ' Klebeband (du hast ' + T.kb + ')' : ', ganz ohne Klebeband') + '. Höchstens eins pro Zug, es kommt ' + (S.tut ? 'in der Einweisung gleich auf die Hand' : 'auf die Ablage') + '. Die Teile in ihrer Bastelkiste bleiben für den Feierabend liegen.</p>';
  return dlg('Feierabend-Werkstatt', head + sugHtml + groups + np + res + '<div class="pb-opts two">' + btn('werk-skip', null, 'Ohne Basteln Feierabend', 'pri') + btn('m-close', null, 'Zurück zum Zug') + '</div>', 'Feierabend-Werkstatt', true, 'wide');
}
/* Werkstatt aus der Bastelkiste (Ask 'werkA'): am Aktende oder nach einem Sieg */
function werkSel(S, a) {
  var key = S.zug + ':' + a.hid + ':' + (a.why || '') + ':' + S.round;
  if (!U.werkSel || U.werkSel.key !== key) U.werkSel = { key: key, g: [], j: [] };
  return U.werkSel;
}
function werkLeft(S, h, ws) {
  var q = E.werkQ(h, ws.j), left = { Z: q.Z, K: q.K, R: q.R };
  ws.g.forEach(function (k) { var r = D.C[k].r; left[r[0]]--; left[r[1]]--; });
  return { q: q, left: left };
}
function werkPrune(S, h, ws) {
  var ok = []; var q = E.werkQ(h, ws.j);
  ws.g.forEach(function (k) { var r = D.C[k].r; if (q[r[0]] > 0 && q[r[1]] > 0) { q[r[0]]--; q[r[1]]--; ok.push(k); } });
  ws.g = ok;
}
function htmlWerkA(S, a) {
  var h = S.heroes[a.hid], ws = werkSel(S, a), max = E.werkMax(S, h), bot = askForBot(S), lq = werkLeft(S, h, ws), q = lq.q, left = lq.left;
  var many = S.heroes.length > 1 ? ' (' + (a.hid + 1) + '/' + S.heroes.length + ')' : '';
  var head = '<p class="pb-small" style="margin-top:0"><b>' + esc(h.n) + many + (h.bot ? ' · Bot' : '') + '</b> öffnet die Bastelkiste' + (a.why === 'sieg' ? ' nach dem Sieg' : '') + ' und baut bis zu ' + max + ' Gadgets. Jedes braucht 2 verschiedene Teile, die Paarung bestimmt die Auswahl. Übrige Teile verfallen.</p>';
  var box = '<div class="pb-wbox" role="status" aria-live="polite">' + E.PARTS.map(function (k) { var used = q[k] - left[k]; return '<span class="pb-wpart' + (left[k] ? '' : ' z') + '">' + ic(k) + '<b>' + left[k] + '</b><span>' + esc(D.PART[k]) + (used ? '<em>' + used + ' verbaut</em>' : '') + '</span></span>'; }).join('') +
    '<span class="pb-wcount">' + ws.g.length + ' / ' + max + ' Gadgets</span></div>';
  if (bot) return head + box + '<p class="pb-dim pb-small">Der Bot baut gleich.</p>';
  var junk = E.junkOf(h), jh = junk.length ? '<div class="pb-wg"><div class="pb-sub">Gerümpel einwerfen</div><p class="pb-dim pb-small" style="margin:0 0 4px">Jedes Stück aus Hand oder Ablage bringt sein Bauteil mit und verlässt dein Deck.</p><div class="pb-wrow">' +
    junk.map(function (c) { var d = D.C[c.k], on = ws.j.indexOf(c.u) >= 0; return '<button type="button" class="pb-wchip junk" data-pb="wa-j" data-a="' + c.u + '" aria-pressed="' + on + '" title="' + esc(d.tx) + '">' + ic(d.p) + '<span>' + esc(d.n) + '</span></button>'; }).join('') + '</div></div>' : '';
  var plan = B.werkPlan(S, h), sug = '';
  if (plan.g.length && (plan.g.join() !== ws.g.join() || plan.j.join() !== ws.j.join())) sug = '<p class="pb-small pb-wsug">Vorschlag: ' + esc(plan.g.map(function (k) { return D.C[k].n; }).join(' und ')) + (plan.j.length ? ', dafür ' + plural(plan.j.length, 'Gerümpel', 'Gerümpel') + ' einwerfen' : '') + ' ' + btn('wa-sug', null, 'Übernehmen', 'sm') + '</p>';
  var gads = ['ZK', 'ZR', 'KR'].map(function (r) {
    if (!(q[r[0]] > 0 && q[r[1]] > 0)) return '';
    var list = D.GADGETS.filter(function (k) { return D.C[k].r === r; }).map(function (k) {
      var d = D.C[k], on = ws.g.indexOf(k) >= 0, inPool = E.gadgetLeft(S, k), can = on || (ws.g.length < max && left[r[0]] > 0 && left[r[1]] > 0 && inPool > 0);
      return '<button type="button" class="pb-wgb" data-pb="wa-g" data-a="' + k + '" aria-pressed="' + on + '"' + (can ? '' : ' disabled') + '><span class="pb-mra">' + A.cardArt(d) + '</span><span><b>' + esc(d.n) + '</b><span class="pb-small">' + esc(d.tx) + '</span><span class="pb-dim pb-small">' + (inPool ? inPool + '× im Vorrat' : 'Vorrat leer') + '</span></span></button>';
    }).join('');
    return '<div class="pb-sub">' + recIcons(r) + ' ' + RECN[r] + '</div><div class="pb-wgad">' + list + '</div>';
  }).join('') || '<p class="pb-dim pb-small">Für ein Gadget fehlen verschiedene Teile.</p>';
  var names = ws.g.map(function (k) { return D.C[k].n; }).join(' und ');
  return head + box + sug + jh + gads + '<div class="pb-opts two pb-wfoot">' + btn('wa-go', null, ws.g.length ? 'Bauen: ' + esc(names) : 'Nichts bauen', 'pri') + (ws.g.length ? btn('wa-none', null, 'Doch nichts bauen') : '') + '</div>';
}
function htmlBuch(S) {
  var rows = ['ZK', 'ZR', 'KR'].map(function (r) {
    return '<div class="pb-sub">' + recIcons(r) + ' ' + RECN[r] + '</div><ul class="pb-buch">' + D.GADGETS.filter(function (k) { return D.C[k].r === r; }).map(function (k) { var d = D.C[k], n = E.gadgetLeft(S, k); return '<li class="' + (n ? '' : 'off') + '"><b>' + esc(d.n) + '</b> <span class="pb-dim">' + n + '× im Vorrat</span><br><span class="pb-small">' + esc(d.tx) + '</span></li>'; }).join('') + '</ul>';
  }).join('');
  var kiste = S.heroes.map(function (h, i) { return '<div class="pb-bkrow"><b>' + esc(h.n) + '</b>' + htmlKiste(S, h, 'b' + i) + '</div>'; }).join('');
  return dlg('Bastelbuch', '<p class="pb-small" style="margin-top:0">Jede gespielte Karte mit Bauteil legt ein Teil in die Bastelkiste ihres Helden, die Karte selbst bleibt im Deck. ' + werkWhen(S) + ' baut jeder Held daraus bis zu ' + S.bal.werkMax + ' Gadgets: 2 verschiedene Teile ergeben eins, die Paarung bestimmt die Auswahl. Gerümpel aus Hand oder Ablage kann man als zusätzliches Teil einwerfen. Übrige Teile verfallen. Mira bastelt außerdem am Ende ihres Zugs. Jedes Gadget gibt es zweimal.</p>' + kiste + rows + '<div class="pb-opts">' + btn('m-close', null, 'Schließen') + '</div>', 'Bastelbuch', true);
}

/* ---------- Ende ---------- */
function finishGame() {
  if (U.S && U.S.tut) { tutFinish(); return; }
  var S = U.S, res = { win: S.over.win, why: S.over.why, title: S.title, heroes: [], kap: S.kap, funde: [], first: false };
  var K = S.kap ? D.KAPITEL[S.kap] : null;
  res.story = K ? (S.over.win ? K.win : K.lose) : '';
  var gain = E.xpFor(S), jobs = S.jobs.filter(function (q) { return q.done; }).length;
  res.xp = { base: 1, vil: S.defeatedCount, win: S.over.win ? 2 : 0, jobs: jobs };
  S.heroes.forEach(function (h) {
    var sh = U.data.sheets[h.id];
    var before = level(sh); sh.xp += gain; sh.games++;
    var r = { id: h.id, gain: gain, lvl: level(sh), up: level(sh) - before, macke: null, retired: false };
    if (U.data.macken && h.fell) {
      var pool = Object.keys(D.MACKEN).filter(function (k) { return sh.macken.indexOf(k) < 0; });
      var mk = pool[Math.floor(Math.random() * pool.length)]; if (mk) { sh.macken.push(mk); r.macke = mk; }
      if (sh.macken.length >= 3) { U.data.sheets[h.id] = { xp: 3, a: 0, b: 0, macken: [], games: 0 }; r.retired = true; }
    }
    res.heroes.push(r);
  });
  S.neueFunde.forEach(function (f) { if (U.data.funde.indexOf(f) < 0) { U.data.funde.push(f); res.funde.push(f); } });
  if (S.over.win && S.kap) { res.first = !U.data.done[S.kap]; U.data.done[S.kap] = true; if (S.kap === 6) U.data.kai = true; }
  saveData();
  U.result = res; U.S = null; saveGame(); U.scr = 'end'; U.modal = null; U.undo = []; U.mode = null;
}
function htmlEnd() {
  var r = U.result;
  var rows = r.heroes.map(function (x) {
    var H = D.HEROES[x.id], sh = U.data.sheets[x.id];
    return '<article class="pb-sheet" style="--hc:' + H.col + '">' + por('h', x.id) + '<div><b>' + esc(H.full) + '</b> <span class="pb-chip">+' + x.gain + ' Erfahrung</span>' + (x.up ? ' <span class="pb-chip" style="background:var(--tox);color:#16200A">Stufe ' + x.lvl + '!</span>' : '') +
      (x.macke ? '<p class="pb-small">Neue Macke: <b>' + esc(D.MACKEN[x.macke].n) + '</b> · ' + esc(D.MACKEN[x.macke].tx) + '</p>' : '') +
      (x.retired ? '<p class="pb-small">' + esc(H.n) + ' geht mit 3 Macken in Rente. Der Nachfolger startet mit 3 Erfahrung.</p>' : '') +
      (pending(sh) ? '<p class="pb-small" style="color:var(--tox)">Wähle einen Schritt:</p>' + H.paths.map(function (p, pi) { var got = pi ? sh.b : sh.a; return got < 3 ? btn('lvl', x.id + ':' + (pi ? 'b' : 'a'), esc(p.n) + ': ' + esc(p.s[got]), 'sm') : ''; }).join(' ') : '') + '</div></article>';
  }).join('');
  var xp = r.xp ? '<p class="pb-small pb-dim">Erfahrung: 1 für die Partie' + (r.xp.vil ? ' · ' + r.xp.vil + ' für besiegte Bösewichte' : '') + (r.xp.win ? ' · 2 für den Sieg' : '') + (r.xp.jobs ? ' · ' + r.xp.jobs + ' für Nebenjobs' : '') + '.</p>' : '';
  var funde = r.funde.length ? '<div class="pb-panel"><b>Neue Fundstücke:</b> ' + r.funde.map(function (f) { return '<span class="pb-chip gold">' + esc(D.C[f].n) + '</span> <span class="pb-small pb-dim">' + esc(D.C[f].tx) + '</span>'; }).join('<br>') + '<p class="pb-dim pb-small" style="margin:6px 0 0">Sie liegen ab jetzt in jeder Partie einmal im Markt.</p></div>' : '';
  var ev = '';
  if (r.win && r.kap && D.EREIGNISSE[r.kap] && (r.first || !U.data.seen[r.kap])) {
    var Ev = D.EREIGNISSE[r.kap];
    ev = '<section class="pb-unlock" aria-label="Neue Tableaus"><h2 class="pb-h2" style="margin:0">' + esc(Ev.t) + '</h2><p style="margin:0">' + esc(Ev.x) + '</p><div class="pb-tabs2">' + Ev.helden.map(function (id) { var H = D.HEROES[id]; return '<div class="pb-tab" style="--tm:' + H.col + '"><div class="pb-tabh" style="height:52px">' + A.tab(id) + '<b>' + esc(H.n) + ': ' + esc(H.tab.n) + '</b></div><div class="pb-tabb"><span>' + esc(H.tab.x) + '</span></div></div>'; }).join('') + '</div><p class="pb-small pb-dim" style="margin:0">Ab Kapitel ' + (r.kap + 1) + ' und im freien Spiel spielen diese Helden mit Tableau.</p></section>';
    U.data.seen[r.kap] = true; saveData();
  }
  var nextK = r.win && r.kap && r.kap < 6 ? btn('new', 'k' + (r.kap + 1), 'Weiter mit Kapitel ' + (r.kap + 1), 'tox') : '';
  var kaiNote = r.win && r.kap === 6 ? '<p class="pb-panel">Neu im freien Spiel: <b>KAI, die Kehr-KI</b> als zweiter Erzbösewicht.</p>' : '';
  return '<div class="pb-end"><h1 class="pb-h1">' + (r.win ? 'Rostbeule bleibt!' : 'Rostbeule ist platt.') + '</h1><p class="pb-lead">' + esc(r.why) + '</p>' + (r.story ? '<p class="pb-panel" style="font-style:italic">' + esc(r.story) + '</p>' : '') +
    ev + funde + kaiNote + '<section><h2 class="pb-h2">Heldenbögen</h2>' + xp + rows + '</section><div style="display:flex;gap:8px;flex-wrap:wrap">' + nextK + btn('to-menu', null, 'Zum Menü', 'pri') + '</div></div>';
}
/* ---------- Rendern ---------- */
function render(fx) {
  if (!box) return;
  tutCheck();
  var f = document.activeElement, key = f && box.contains(f) && f.getAttribute('data-pb') ? f.getAttribute('data-pb') + '|' + (f.getAttribute('data-a') || '') : null;
  var tm = isT(); if (tm) ensureTex();
  var main = U.scr === 'setup' ? htmlSetup() : U.scr === 'end' ? htmlEnd() : U.scr === 'game' && U.S ? htmlGame() : htmlMenu();
  var modal = U.scr === 'game' && U.S ? htmlModal() : (U.modal && ['lvl', 'abort', 'tutend'].indexOf(U.modal.k) >= 0 ? htmlModal() : '');
  box.innerHTML = main + modal + htmlCoach();
  try { document.body.classList.toggle('pb-tisch', tm); } catch (e) { }
  var nu = U.newCards, seatIn = U.seatIn;
  U.seatIn = false; U.newCards = null; U.lookFx = false;
  var dlgEl = box.querySelector('.pb-dlg'), target = null;
  if (key) { var parts = key.split('|'); target = box.querySelector('[data-pb="' + parts[0] + '"]' + (parts[1] ? '[data-a="' + cssq(parts[1]) + '"]' : '')); }
  if (dlgEl && (!target || !dlgEl.contains(target))) target = dlgEl.querySelector('.pb-btn.pri, .pb-btn.tox, button');
  if (!dlgEl && !target && tutStep() && tutStep().k !== 'task') target = box.querySelector('[data-pb="coach-next"]');
  if (target && !target.disabled) try { target.focus({ preventScroll: true }); } catch (e) { }
  if (U.modal && U.modal.k === 'trans') { clearTimeout(transTimer); transTimer = setTimeout(function () { if (U.modal && U.modal.k === 'trans') { U.modal = null; render(); } }, calm() ? 900 : 1900); }
  if (fx) runFx(fx);
  if (tm) tischAfter(nu, seatIn);
  diceFx();
  tutPaint();
  scheduleBot();
}
function cssq(s) { return String(s).replace(/["\\]/g, '\\$&'); }

/* ---------- Animationen: Kartenwege (FLIP), Treffer, Abriss, Würfelbecher ---------- */
function snapRects() {
  var m = {}; if (!box) return m;
  box.querySelectorAll('[data-fk]').forEach(function (el) { var r = el.getBoundingClientRect(); if (r.width || r.height) m[el.getAttribute('data-fk')] = r; });
  return m;
}
function fxEl(sel) { return box ? box.querySelector(sel) : null; }
function pop(rect, text, cls) {
  if (!rect || !box) return;
  var p = document.createElement('div'); p.className = 'pb-pop' + (cls ? ' ' + cls : ''); p.textContent = text;
  p.style.left = (rect.left + rect.width / 2) + 'px'; p.style.top = (rect.top + Math.min(rect.height / 2, 30) - 10) + 'px';
  box.appendChild(p); setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 950);
}
function bump(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(function () { el.classList.remove(cls); }, 700); }
function ghost(r0, r1, html) {
  if (!r0 || !r1 || !box || typeof document.body.animate !== 'function') return;
  var g = document.createElement('div'); g.className = 'pb-ghost'; g.innerHTML = html || '';
  g.style.cssText = 'left:' + r0.left + 'px;top:' + r0.top + 'px;width:' + r0.width + 'px;height:' + r0.height + 'px;background:#F2E6D3;border:2px solid #2A1B12;box-shadow:0 8px 20px rgba(0,0,0,.5)';
  box.appendChild(g);
  var dx = r1.left + r1.width / 2 - (r0.left + r0.width / 2), dy = r1.top + r1.height / 2 - (r0.top + r0.height / 2);
  var an = g.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.3) rotate(8deg)', opacity: .3 }], { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)' });
  an.onfinish = function () { if (g.parentNode) g.parentNode.removeChild(g); };
}
function runFx(fx) {
  if (calm() || !box) return;
  var before = fx.rects || {}, list = fx.list || [];
  /* FLIP: alles mit gleichem Schlüssel gleitet von der alten an die neue Stelle */
  box.querySelectorAll('[data-fk]').forEach(function (el) {
    var k = el.getAttribute('data-fk'), r0 = before[k]; if (!r0 || typeof el.animate !== 'function') return;
    var r1 = el.getBoundingClientRect(); if (!r1.width) return;
    var dx = r0.left - r1.left, dy = r0.top - r1.top, sx = r0.width / r1.width, sy = r0.height / r1.height;
    if (Math.abs(dx) < 2 && Math.abs(dy) < 2 && Math.abs(sx - 1) < 0.05) return;
    try { el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')', transformOrigin: '0 0' }, { transform: 'translate(0,0) scale(1,1)', transformOrigin: '0 0' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)', composite: 'add' }); }
    catch (e) { }
  });
  var disc = fxEl('[data-fk="disc"]'), discR = disc && disc.getBoundingClientRect();
  list.forEach(function (x) {
    if (x.t === 'hit') { var el = fxEl('[data-fk="v' + x.id + '"]') || fxEl('[data-vc="' + x.id + '"]'); bump(el, 'pb-shake'); bump(fxEl('[data-vc="' + x.id + '"]'), 'pb-flash'); pop(el ? el.getBoundingClientRect() : before['v' + x.id], '−' + x.n); }
    if (x.t === 'hkhit') { var e2 = fxEl('[data-fk="h' + x.id + '"]'); bump(e2, 'pb-shake'); pop(e2 ? e2.getBoundingClientRect() : before['h' + x.id], '−' + x.n); }
    if (x.t === 'hkdown') pop(before['h' + x.id], 'erledigt!', 'info');
    if (x.t === 'vdown') { var e3 = fxEl('[data-vc="' + x.id + '"]'); pop(e3 ? e3.getBoundingClientRect() : before['v' + x.id], E.lastAct(U.S) ? 'besiegt!' : 'zieht ab!', 'info'); }
    if (x.t === 'hurt') { var e4 = x.h === U.S.ti ? fxEl('[data-fk="lp' + x.h + '"]') : fxEl('[data-hp="' + x.h + '"]'); pop(e4 && e4.getBoundingClientRect(), '−' + x.n + ' LP'); }
    if (x.t === 'abriss') { var e5 = fxEl('[data-fk="b' + x.l + '"]'); bump(e5, 'pb-shake'); bump(e5, 'pb-flash'); pop(e5 && e5.getBoundingClientRect(), 'Abriss!'); }
    if (x.t === 'buy' && discR && !(isT() && tischBuyFx(x, before))) { var r0 = before['c' + x.u] || before[x.from === 'tape' || x.from === 'flasche' ? 'd' + x.from : '']; ghost(r0, discR); }
    if (x.t === 'craft' && discR && !fxEl('[data-fk="c' + x.u + '"]')) ghost(before['c' + x.u], discR);
    if (x.t === 'part') { var e6 = fxEl('.pb-seat [data-bkp="' + x.p + '"]'); bump(e6, 'pb-flash'); if (e6) pop(e6.getBoundingClientRect(), '+1', 'info'); }
  });
}
function diceFx() {
  var S = U.S; if (!S || !S.lastRoll || S.lastRoll.seq <= U.lastRoll) return;
  U.lastRoll = S.lastRoll.seq;
  if (S.lastRoll.who === 'ab' || calm() || !box) return;
  var seat = fxEl('.pb-seat'), r = seat ? seat.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0 };
  var d = document.createElement('div'); d.className = 'pb-dice'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<span class="pb-bech">' + A.becher() + '</span><span class="pb-dw">' + A.die(S.lastRoll.v) + '</span><b>' + S.lastRoll.v + '</b>';
  d.style.left = Math.max(10, r.left + r.width / 2 - 40) + 'px'; d.style.top = Math.max(10, r.top - 150) + 'px';
  box.appendChild(d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1700);
}

/* ---------- Aktionen ---------- */
function doAct(a, opts) {
  opts = opts || {};
  var S0 = U.S; if (!S0) return null;
  if (!opts.bot && S0.tut && !tutAllow(a)) return null;
  var r = E.act(S0, a);
  if (!r.ok) { if (!opts.quiet) C.toast(r.msg); return null; }
  var rects = calm() ? null : snapRects(), S = r.S;
  if (opts.bot || S.rv || ['end', 'reveal', 'next'].indexOf(a.t) >= 0 || (a.t === 'answer' && S0.asks[0] && S0.asks[0].t === 'roll')) U.undo = [];
  else { U.undo.push(S0); if (U.undo.length > 40) U.undo.shift(); }
  if (S0.ti === S.ti && !S.phase && S0.T) { var had = {}; E.hero(S0).hand.forEach(function (c) { had[c.u] = 1; }); var nu = {}, cnt = 0; E.hero(S).hand.forEach(function (c) { if (!had[c.u]) { nu[c.u] = 1; cnt++; } }); if (cnt && a.t !== 'undo') U.newCards = nu; }
  U.S = S;
  if (a.t === 'end') { U.mode = null; U.modal = S.phase && !S.phase.zw ? { k: 'phase', evs: [], who: E.hero(S0).n, band: S.phase.bandLines || [] } : null; }
  if (a.t === 'reveal' && r.ev && U.modal && U.modal.k === 'phase') U.modal.evs.push(r.ev);
  if (a.t === 'next') { if (S.phase && S.phase.zw) U.modal = null; else { U.modal = { k: 'trans', newRound: S.round !== S0.round, akt: !!(S0.phase && S0.phase.zw) }; U.seatIn = true; } }
  if (a.t === 'play' && S.T && S.T.last && S.T.last.info && S.T.last.info.length && !opts.bot) C.toast('Kombo: ' + S.T.last.info.join(' · '));
  if (!S.over) (S.lastLines || []).forEach(function (l) { if (/^Wunschkonzert|^Nebenjob erledigt|^Neues Fundstück|zieht ab\. Im letzten Akt|ist besiegt!|Akt geschafft/.test(l)) C.toast(l); });
  if (S.over && !S.phase && !S.asks.length) {
    saveGame(); render({ rects: rects, list: S.fx });
    setTimeout(function () { if (U.S === S) { finishGame(); render(); } }, calm() ? 200 : 1300);
    return r;
  }
  saveGame();
  render({ rects: rects, list: S.fx });
  return r;
}
function describe(S, a) {
  var h = E.hero(S);
  function card(u) { var c = null; h.hand.concat(h.disc, h.bank || []).forEach(function (x) { if (x.u === u) c = x; }); return c ? D.C[c.k].n : 'eine Karte'; }
  switch (a.t) {
    case 'play': return 'spielt ' + card(a.u);
    case 'treasures': return 'spielt seine Schätze';
    case 'buy': return 'kauft ' + (a.src === 'band' ? (S.band[a.i] ? D.C[S.band[a.i].k].n : 'eine Karte') : D.C[a.src].n);
    case 'attack': return 'haut ' + D.VILLAINS[a.v].kurz + ' mit ' + a.n + ' Krawall';
    case 'hk': return 'verhaut eine Hilfskraft';
    case 'push': return 'drängt ' + D.VILLAINS[a.v].kurz + ' zurück';
    case 'barr': return 'baut eine Barrikade ' + D.LANE[a.l].auf;
    case 'heal': return 'flickt ' + S.heroes[a.i].n + ' zusammen';
    case 'repair': return 'flickt die ' + D.LANE[a.l].b;
    case 'rebuild': return 'baut die ' + D.LANE[a.l].b + ' wieder auf';
    case 'tilgen': return 'heftet einen Bescheid ab';
    case 'move': return 'wechselt ' + D.LANE[a.l].zur;
    case 'pawn': return 'gibt Gerümpel am Pfandautomaten ab';
    case 'craft': return 'bastelt in der Feierabend-Werkstatt';
    case 'bench': return 'legt ' + card(a.u) + ' auf die Werkbank';
    case 'dig': return 'gräbt ein Schlagloch auf Feld ' + a.f;
    case 'tune': return 'funkt jetzt ' + D.LANE[a.l].auf;
    case 'kiste': return 'nimmt ' + a.n + ' Kronkorken aus der Pfandkiste';
    case 'ability': return 'nutzt ' + (a.k === 'funk' ? 'den Störfunk' : a.k === 'hut' ? 'den Antennenhut' : a.k === 'pfeife' ? 'die Trillerpfeife' : 'eine Fähigkeit');
    case 'answer': return 'entscheidet sich';
    case 'end': return 'beendet den Zug';
  }
  return 'überlegt';
}
function endTurnUI(force) {
  if (!U.S || E.busy(U.S) || U.lock) return;
  if (!force && !botNow(U.S) && E.canCraftAny(U.S)) { U.modal = { k: 'werk', sel: [] }; render(); return; }
  if (U.S.tut && !tutAllow({ t: 'end' })) return;
  U.modal = null; endWithSweep(function () { doAct({ t: 'end' }); });
}
/* In der Tischansicht wandern Hand und gespielte Karten erst sichtbar auf die Ablage */
function endWithSweep(go) {
  if (!isT() || calm()) { go(); return; }
  if (U.modal) { U.modal = null; render(); }
  var d = tSweep(); if (!d) { go(); return; }
  U.lock = true; setTimeout(function () { U.lock = false; go(); }, d);
}

/* ---------- Bot-Mitspieler ---------- */
function scheduleBot() {
  clearTimeout(botTimer); botTimer = null;
  var S = U.S; if (!S || U.scr !== 'game' || S.over || !box) return;
  if (U.modal && ['intro', 'trans', 'menu', 'abort'].indexOf(U.modal.k) >= 0) return;
  var botAsk = S.asks.length && askForBot(S), botTurn = !S.asks.length && botNow(S);
  if (!botAsk && !botTurn) return;
  var delay = U.bot.speed === 'schnell' ? 380 : 950; if (calm()) delay = Math.min(delay, 450);
  botTimer = setTimeout(botStep, delay);
}
function botStep() {
  botTimer = null; var S = U.S; if (!S || S.over || U.scr !== 'game') return;
  var a = B.next(S); if (!a || a.t === 'reveal' || a.t === 'next') return;
  U.bot.msg = describe(S, a);
  if (a.t === 'end' && isT() && !calm()) { endWithSweep(function () { if (U.S === S) doAct(a, { bot: true, quiet: true }); }); return; }
  var r = doAct(a, { bot: true, quiet: true });
  if (!r) { U.bot.fail = (U.bot.fail || 0) + 1; if (U.bot.fail > 2 && !S.asks.length && !S.phase) { U.bot.fail = 0; doAct({ t: 'end' }, { bot: true, quiet: true }); } else if (U.bot.fail <= 2) scheduleBot(); }
  else U.bot.fail = 0;
}

function onClick(e) {
  var b = e.target.closest('[data-pb]'); if (!b || !box.contains(b)) return;
  var k = b.getAttribute('data-pb'), a = b.getAttribute('data-a'), S = U.S;
  if (U.lock) return;
  if (k === 'ovclose') { if (e.target !== b) return; U.modal = null; render(); return; }
  if (b.tagName === 'SELECT') return;
  switch (k) {
    case 'look': toggleLook(); return;
    case 'tut-start': startTutorial(); render(); return;
    case 'coach-next': if (U.tut) { U.tut.ack = U.tut.i; render(); } return;
    case 'coach-min': if (U.tut) { U.tut.min = !U.tut.min; render(); } return;
    case 'coach-quit': U.modal = { k: 'tutquit' }; render(); return;
    case 'tut-quit-ok': tutLeave(); render(); return;
    case 'home': C.home(); return;
    case 'new': newSetup(a); U.modal = null; render(); return;
    case 'resume': U.scr = 'game'; U.modal = null; U.seatIn = true; render(); return;
    case 'abort': U.modal = { k: 'abort' }; render(); return;
    case 'abort-ok': U.S = null; saveGame(); U.modal = null; U.scr = 'menu'; render(); return;
    case 'back': U.scr = 'menu'; render(); return;
    case 'pick': var i = U.setup.pick.indexOf(a); if (i >= 0) U.setup.pick.splice(i, 1); else if (U.setup.pick.length < 4) U.setup.pick.push(a); else C.toast('Höchstens 4 Helden.'); render(); return;
    case 'who': var wp = a.split(':'); U.setup.bot[wp[0]] = wp[1] === 'b'; render(); return;
    case 'mk': U.setup.macken = a === 'on'; render(); return;
    case 'gross': U.setup.gross = +a; render(); return;
    case 'rule': U.setup[a] = !U.setup[a]; render(); return;
    case 'arch': U.setup.arch = a; render(); return;
    case 'speed': U.bot.speed = a; render(); return;
    case 'start': startGame(); render(); return;
    case 'lvl': var pp = a.split(':'); U.modal = { k: 'lvl', id: pp[0], p: pp[1] }; render(); return;
    case 'lvl-ok': var q = a.split(':'), sh = U.data.sheets[q[0]]; if (pending(sh) && sh[q[1]] < 3) { sh[q[1]]++; saveData(); C.toast(D.HEROES[q[0]].n + ' lernt dazu.'); } U.modal = null; render(); return;
    case 'to-menu': U.scr = 'menu'; U.modal = null; render(); return;
    case 'm-close': U.modal = null; render(); return;
    case 'menu': U.modal = { k: S && S.tut ? 'tutquit' : 'menu' }; render(); return;
    case 'log': U.modal = { k: 'log' }; render(); return;
    case 'rules': U.modal = { k: 'rules' }; render(); return;
    case 'tabinfo': U.modal = { k: 'tabinfo', id: a }; render(); return;
    case 'pile': U.modal = { k: 'pile', which: a }; render(); return;
    case 'intro-ok': U.modal = { k: 'trans', newRound: true }; U.seatIn = true; render(); return;
    case 'trans-ok': clearTimeout(transTimer); U.modal = null; render(); return;
    case 'botspeed': U.bot.speed = U.bot.speed === 'schnell' ? 'normal' : 'schnell'; render(); return;
    case 'botself': if (S) { U.bot.self[S.zug] = true; U.bot.msg = ''; C.toast('Du spielst diesen Zug selbst. Ab dem nächsten Zug spielt wieder der Bot.'); render(); } return;
  }
  if (!S) return;
  var bot = botNow(S);
  if (bot && ['vil', 'hkm', 'bld', 'pile', 'zw-ok', 'ask', 'ask-tog', 'ev-next', 'ev-sum', 'ev-done', 'wa-j', 'wa-g', 'wa-sug', 'wa-go', 'wa-none', 'buch'].indexOf(k) < 0) { C.toast('Gerade spielt der Bot. Mit „Selbst spielen“ übernimmst du.'); return; }
  switch (k) {
    case 'card': return onCard(S, +a);
    case 'treasures': doAct({ t: 'treasures' }); return;
    case 'pawnall': if (doAct({ t: 'pawnall' })) C.toast('Gerümpel abgegeben.'); return;
    case 'vil': U.modal = { k: 'vil', id: a }; render(); return;
    case 'hkm': U.modal = { k: 'hk', id: a }; render(); return;
    case 'bld': U.modal = { k: 'bld', l: a }; render(); return;
    case 'm-n': U.modal.n = +a; render(); return;
    case 'm-attack': var vid = U.modal.id, r = doAct({ t: 'attack', v: vid, n: +a }); if (r && U.S && U.S.T && U.S.T.lastHit) { C.toast(U.S.T.lastHit.dmg ? U.S.T.lastHit.dmg + ' Schaden an ' + D.VILLAINS[vid].n + '.' : 'Der Schlag verpufft.'); var vv = E.vil(U.S, vid); if (!vv || !vv.alive) { U.modal = null; render(); } else { if (U.modal) U.modal.n = null; render(); } } return;
    case 'm-push': var pid = U.modal.id; U.modal = null; doAct({ t: 'push', v: pid }); return;
    case 'm-hk': U.modal = null; doAct({ t: 'hk', id: a }); return;
    case 'm-move':
      var how = E.moveCost(S);
      if (how === 'card') { U.mode = { t: 'move', lane: a }; U.modal = null; render(); C.toast('Wähle die Handkarte, die du ablegst.'); }
      else { U.modal = null; doAct({ t: 'move', l: a }); }
      return;
    case 'm-barr': doAct({ t: 'barr', l: a }); return;
    case 'm-repair': doAct({ t: 'repair', l: a }); return;
    case 'm-rebuild': doAct({ t: 'rebuild', l: a }); return;
    case 'm-heal': doAct({ t: 'heal', i: +a }); return;
    case 'm-pawn': doAct({ t: 'pawn', u: +a }); return;
    case 'c-pawn': U.modal = null; doAct({ t: 'pawn', u: +a }); return;
    case 'c-tilgen': U.modal = null; doAct({ t: 'tilgen', u: +a }); return;
    case 'buy': var p = a.split(':'); doAct(p[0] === 'band' ? { t: 'buy', src: 'band', i: +p[1] } : { t: 'buy', src: p[1] }); return;
    case 'werk-sel': var wm = U.modal; if (!wm || wm.k !== 'werk') return; var wu = +a, wi = wm.sel.indexOf(wu); if (wi >= 0) wm.sel.splice(wi, 1); else { if (wm.sel.length >= 2) wm.sel.shift(); wm.sel.push(wu); } render(); return;
    case 'werk-sug': if (U.modal && U.modal.k === 'werk') { U.modal.sel = a.split(':').map(Number); U.modal.np = false; render(); } return;
    case 'werk-np': if (U.modal && U.modal.k === 'werk') { U.modal.np = !U.modal.np; render(); } return;
    case 'werk-skip': endTurnUI(true); return;
    case 'werk-go':
      var w = U.modal; if (!w || w.sel.length !== 2) return; U.modal = null;
      if (doAct({ t: 'craft', ua: w.sel[0], ub: w.sel[1], np: !!w.np }) && doAct({ t: 'answer', val: a })) { if (!E.busy(U.S)) endTurnUI(true); else U.endAfter = true; }
      return;
    case 'buch': U.modal = { k: 'buch' }; render(); return;
    case 'wa-j': case 'wa-g': case 'wa-sug': case 'wa-go': case 'wa-none':
      var wa = S.asks[0]; if (!wa || wa.t !== 'werkA' || askForBot(S)) return;
      var wh = S.heroes[wa.hid], ws = werkSel(S, wa);
      if (k === 'wa-j') { var ju = +a, jx = ws.j.indexOf(ju); if (jx >= 0) ws.j.splice(jx, 1); else ws.j.push(ju); werkPrune(S, wh, ws); render(); return; }
      if (k === 'wa-g') { var gx = ws.g.indexOf(a); if (gx >= 0) ws.g.splice(gx, 1); else if (ws.g.length < E.werkMax(S, wh)) ws.g.push(a); werkPrune(S, wh, ws); render(); return; }
      if (k === 'wa-sug') { var pl = B.werkPlan(S, wh); ws.g = pl.g.slice(); ws.j = pl.j.slice(); render(); return; }
      var val = k === 'wa-none' ? null : { g: ws.g.slice(), j: ws.j.slice() };
      if (val && !val.g.length) val = null;
      U.werkSel = null; if (doAct({ t: 'answer', val: val }) && U.endAfter && U.S && !E.busy(U.S) && U.S.T) { U.endAfter = false; endTurnUI(true); }
      return;
    case 'minfo': U.modal = { k: 'minfo', id: a }; render(); return;
    case 'abinfo': U.modal = { k: 'abinfo', id: a }; render(); return;
    case 'cancel': U.mode = null; render(); return;
    case 'bench': U.mode = { t: 'bench' }; render(); return;
    case 'dig': doAct({ t: 'dig', f: +a }); return;
    case 'tune': doAct({ t: 'tune', l: a }); return;
    case 'kiste': doAct({ t: 'kiste', n: +a }); return;
    case 'ability': var ab = a.split(':'); doAct({ t: 'ability', k: ab[0], hid: ab[1] === '' ? null : +ab[1] }); return;
    case 'undo': if (U.undo.length && !S.tut) { U.S = U.undo.pop(); U.mode = null; saveGame(); render(); } return;
    case 'ask': U.askSel = null; if (doAct({ t: 'answer', val: JSON.parse(a) }) && U.endAfter && U.S && !E.busy(U.S) && U.S.T) { U.endAfter = false; endTurnUI(true); } return;
    case 'ask-tog':
      var a0 = S.asks[0], v = +a; U.askSel = U.askSel || [];
      var ix = U.askSel.indexOf(v); if (ix >= 0) U.askSel.splice(ix, 1); else { if (a0.t === 'peek' && U.askSel.length >= a0.max) U.askSel.shift(); if (a0.t === 'recycle' && U.askSel.length >= 2) U.askSel.shift(); U.askSel.push(v); }
      render(); return;
    case 'endturn': endTurnUI(); return;
    case 'ev-next': doAct({ t: 'reveal' }); return;
    case 'ev-sum': U.modal.sum = true; render(); return;
    case 'ev-done':
      if (S.over) { finishGame(); render(); return; }
      if (E.phaseLeft(S) > 0) { U.modal.sum = false; render(); return; }
      doAct({ t: 'next' }); return;
    case 'zw-ok': doAct({ t: 'next' }); return;
  }
}
function onCard(S, u) {
  var h = E.hero(S), m = U.mode;
  var c = h.hand.find(function (x) { return x.u === u; }); if (!c || E.busy(S)) return;
  var d = D.C[c.k];
  if (m && m.t === 'move') { var l = m.lane; U.mode = null; doAct({ t: 'move', l: l, u: u }); return; }
  if (m && m.t === 'bench') { U.mode = null; doAct({ t: 'bench', u: u }); return; }
  if (d.junk) { if (S.T && S.T.pawn < E.pawnMax(S)) { if (doAct({ t: 'pawn', u: u })) C.toast(d.n + ' abgegeben: +1 Kronkorken.'); } else { U.modal = { k: 'card', u: u }; render(); } return; }
  if (d.besch) { U.modal = { k: 'card', u: u }; render(); return; }
  doAct({ t: 'play', u: u });
}
function onChange(e) {
  var t = e.target; if (t.getAttribute('data-pb') === 'pos' && U.setup) { U.setup.pos[t.getAttribute('data-a')] = t.value; }
}
function onKey(e) {
  if ((e.key === 't' || e.key === 'T') && !e.ctrlKey && !e.metaKey && !e.altKey && U.scr === 'game' && U.S && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); toggleLook(); return; }
  if (e.key !== 'Escape') return;
  var m = U.modal; if (U.S && U.S.asks.length) return;
  if (U.mode) { U.mode = null; render(); return; }
  if (m && ['vil', 'hk', 'bld', 'log', 'pile', 'menu', 'lvl', 'abort', 'rules', 'tabinfo', 'card', 'werk', 'buch', 'minfo', 'abinfo', 'tutquit', 'tutend'].indexOf(m.k) >= 0) { U.modal = null; render(); }
  if (m && m.k === 'trans') { U.modal = null; render(); }
}
function css() {
  if (document.getElementById('pb-style')) return;
  var el = document.createElement('style'); el.id = 'pb-style'; el.textContent = PB_CSS; document.head.appendChild(el);
}
/* ---------- Tischansicht ----------
   Haldenhelden als echtes Brettspiel auf einer alten Werkbank: das Brett aus dicker Pappe, Bösewichte und Helden als
   Aufsteller, Karten mit Kartonkante, Stapel mit sichtbarer Höhe, Marken statt Zahlenfelder. Rein optisch, der Spielstand
   bleibt gleich. Jeder Browser merkt sich die Darstellung selbst (lokal unter proto-b-look). */
function isT() { return U.look === 'tisch' && U.scr === 'game' && !!U.S; }
function loadLook() { try { var l = C.store('look'); if (l === 'tisch' || l === 'digital') U.look = l; } catch (e) { } }
function toggleLook() {
  if (U.lock) return;
  U.look = U.look === 'tisch' ? 'digital' : 'tisch'; U.lookFx = true;
  try { C.store('look', U.look); } catch (e) { }
  if (U.look === 'tisch') ensureTex();
  render();
}
function lookSwitch() {
  var on = U.look === 'tisch';
  return '<button type="button" class="pb-look" data-pb="look" role="switch" aria-checked="' + on + '" aria-label="Tischansicht" title="Darstellung umschalten: digital oder als Spieltisch (Taste T)">' +
    '<span class="pb-look-l">Digital</span><span class="pb-look-tr" aria-hidden="true"><i></i></span><span class="pb-look-r">Tisch</span></button>';
}

/* Texturen für Werkbank und Pappe: einmal als Bild berechnet, als CSS-Variable am eigenen Wurzelelement */
var TEX = null;
function hsh(i, j) { var n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, y, px, py) {
  var i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  var w = function (a, m) { return ((a % m) + m) % m; };
  var a = hsh(w(i, px), w(j, py)), b = hsh(w(i + 1, px), w(j, py)), c = hsh(w(i, px), w(j + 1, py)), d = hsh(w(i + 1, px), w(j + 1, py));
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function texImg(w, h, fn, type) {
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext && cv.getContext('2d'); if (!x) return null;
  var img = x.createImageData(w, h), d = img.data;
  for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { var o = (j * w + i) * 4, c = fn(i, j); d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = c[3]; }
  x.putImageData(img, 0, 0); return cv.toDataURL(type || 'image/png', .86);
}
function ensureTex() {
  if (typeof document === 'undefined') return;
  if (!TEX) {
    TEX = {};
    try {
      /* Werkbank: vier Bohlen je Kachel, Maserung längs, dunkle Ölflecken */
      TEX.wood = texImg(512, 256, function (i, j) {
        var plank = Math.floor(j / 64), y = j % 64, seed = plank * 17;
        var g = 0, amp = .5, fx = 3, fy = 20; for (var k = 0; k < 4; k++) { g += amp * vnoise(i / 512 * fx + seed, j / 256 * fy, fx * 4, fy); amp /= 2; fx *= 2; fy *= 2; }
        var streak = Math.max(0, Math.min(1, (g - .5) * 4)), fib = hsh(i, j * 7) * .06, tone = .86 + (hsh(plank, 3) - .5) * .16;
        var stain = vnoise(i / 512 * 5 + plank * 3, j / 256 * 3, 5, 3), oil = stain > .72 ? (stain - .72) * 2.4 : 0;
        var edge = y < 2 ? .35 : y > 61 ? .55 : 1;
        var t = (tone - streak * .32 - fib - oil) * edge;
        return [Math.round(96 * t), Math.round(62 * t), Math.round(36 * t), 255];
      }, 'image/jpeg');
      TEX.grain = texImg(128, 128, function (i, j) { var r = hsh(i + 9, j + 3); return [255, 236, 200, Math.round(Math.max(0, r - .55) * 80)]; });
    } catch (e) { }
  }
  if (box && TEX) { if (TEX.wood) box.style.setProperty('--pbwood', 'url(' + TEX.wood + ')'); if (TEX.grain) box.style.setProperty('--pbgrain', 'url(' + TEX.grain + ')'); }
}

/* Kartenstapel mit Dicke: je mehr Karten, desto höher; oben eine Rückseite oder die offene oberste Karte */
function stackHtml(o) {
  var n = o.n || 0, lay = n ? Math.min(8, 1 + Math.ceil(n / (o.per || 4))) : 0, sh = [], step = 1.6;
  for (var k = 1; k < lay; k++) sh.push('0 ' + (k * step).toFixed(1) + 'px 0 ' + (k % 2 ? '#E2D3B4' : '#8E7C5E'));
  if (lay) sh.push('0 ' + (lay * step + 3).toFixed(1) + 'px 7px rgba(0,0,0,.6)');
  var inner = '<span class="pb-stk-slot">' + (n ? '<span class="pb-stk-top" style="--lift:' + ((lay - 1) * step).toFixed(1) + 'px;box-shadow:' + sh.join(',') + '">' + o.art + '</span>' : '<span class="pb-stk-empty"></span>') +
    '<b class="pb-stk-n">' + (o.nLabel != null ? o.nLabel : n) + '</b></span>' + (o.label ? '<span class="pb-stk-l">' + o.label + '</span>' : '');
  var lab = esc(o.title || o.label || '');
  if (o.act) return '<button type="button" class="pb-stk ' + (o.cls || '') + '" data-pb="' + o.act + '"' + (o.a != null ? ' data-a="' + esc(o.a) + '"' : '') + (o.fk ? ' data-fk="' + o.fk + '"' : '') + ' aria-label="' + lab + '" title="' + lab + '"' + (o.dis ? ' disabled' : '') + '>' + inner + '</button>';
  return '<span class="pb-stk ' + (o.cls || '') + '"' + (o.fk ? ' data-fk="' + o.fk + '"' : '') + ' role="img" aria-label="' + lab + '" title="' + lab + '">' + inner + '</span>';
}
/* Offene Kartenseite im Kleinformat (Ablage, Dauerstapel) */
function faceHtml(d) { return '<span class="pb-face" style="--gc:' + gcol(d) + '"><i></i><span class="pb-face-a">' + A.cardArt(d) + '</span><b>' + esc(d.n) + '</b></span>'; }
/* Gespielte Karte auf der Matte */
function miniCard(c, cls) {
  var d = D.C[c.k], r = ((c.u * 37) % 9 - 4) * 0.8;
  return '<span class="pb-tmini' + (cls ? ' ' + cls : '') + (d.junk ? ' junk' : '') + (d.t === 'gadget' ? ' gad' : '') + '" data-fk="c' + c.u + '" style="--gc:' + gcol(d) + ';--r:' + r.toFixed(1) + 'deg" title="' + esc(d.n + ': ' + d.tx) + '">' +
    '<i></i><span class="pb-tmini-a">' + A.cardArt(d) + '</span><b>' + esc(d.n) + '</b>' + (d.p ? '<span class="pb-tmini-p">' + A.icon(d.p) + '</span>' : '') + '</span>';
}

/* Förderband als Gummiband mit Karten darauf, darunter Schrottberg und Dauerstapel */
function tcard(a, d, k, price, base, can, badge, fk, i) {
  var lab = d.n + ', kostet ' + price + (price !== base ? ' statt ' + base : '') + ' Kronkorken. ' + typeLine(d) + '. ' + d.tx + (d.p ? ' Bauteil: ' + D.PART[d.p] + '.' : '') + (can ? '' : ' Zu teuer.');
  var r = ((i * 53 + 7) % 7 - 3) * 0.6;
  return '<button type="button" class="pb-tc' + (can ? ' can' : ' cant') + '" data-pb="buy" data-a="' + a + '" data-fk="' + fk + '" style="--gc:' + gcol(d) + ';--r:' + r.toFixed(1) + 'deg" aria-label="' + esc(lab) + '" title="' + esc(d.tx) + '">' +
    '<i class="pb-tc-s"></i><span class="pb-tc-a">' + A.cardArt(d) + '</span><b class="pb-tc-n">' + esc(d.n) + '</b><span class="pb-tc-e">' + effLine(d, k) + '</span>' +
    (d.p ? '<span class="pb-tc-p" title="Bauteil: ' + D.PART[d.p] + '">' + A.icon(d.p) + '</span>' : '') + '<span class="pb-coin">' + price + (price !== base ? '<s>' + base + '</s>' : '') + '</span>' + (badge || '') + '</button>';
}
function htmlMarketT(S) {
  var kk = S.T ? S.T.kk : 0, fi = E.tabHero(S, 'fiete'), h = E.hero(S), extra = 0;
  if (fi && S.T) extra = h === fi ? fi.kiste : Math.min(fi.kiste, S.bal.kisteNehmen - S.T.kisteTaken);
  var slots = S.band.map(function (c, i) {
    var rb = S.bal.rabatt[i] || 0, press = i === S.bal.band - 1;
    var lbl = '<span class="pb-bslot-l"><b>' + (i + 1) + '</b>' + (rb ? '<i>−' + rb + '</i>' : '') + (press ? '<em>Presse</em>' : '') + '</span>';
    if (!c) return '<div class="pb-bslot empty' + (press ? ' press' : '') + '"><span class="pb-bslot-e">leer</span>' + lbl + '</div>';
    var d = D.C[c.k], p = E.price(S, 'band', i), badge = d.fund ? '<span class="pb-badge2 fund">Fundstück</span>' : (d.kap && d.kap === S.marktKap && d.kap > 1 ? '<span class="pb-badge2">Neu</span>' : '');
    return '<div class="pb-bslot' + (press ? ' press' : '') + '">' + tcard('band:' + i, d, c.k, p, d.c, p <= kk + extra, badge, 'c' + c.u, i) +
      btn('minfo', c.k, 'i', 'sm pb-mri', false, ' aria-label="Mehr zu ' + esc(d.n) + '"') + lbl + '</div>';
  }).join('');
  var stacks = stackHtml({ cls: 'berg', n: S.berg.length, per: 6, art: A.back('berg'), label: 'Schrottberg', title: 'Schrottberg: ' + S.berg.length + ' Karten. Ist er leer, zünden die Sprengladungen unter Rostbeule.' }) +
    ['tape', 'flasche'].map(function (k) { var d = D.C[k], p = E.price(S, k), can = p <= kk + extra; return stackHtml({ cls: 'dauer' + (can ? ' can' : ' cant'), n: 12, per: 3, nLabel: p, art: faceHtml(d), act: 'buy', a: 'dauer:' + k, fk: 'd' + k, label: esc(d.n), title: d.n + ' vom Dauerstapel, kostet ' + p + ' Kronkorken. ' + d.tx + (can ? '' : ' Zu teuer.') }); }).join('');
  return '<section class="pb-panel pb-mkt t" aria-label="Markt"><div class="pb-ph"><h2>Förderband</h2><span class="pb-dim pb-small">→ Presse</span>' + btn('buch', null, ic('werk') + ' Bastelbuch', 'sm pb-buchb', false, ' title="Gadgets und Rezepte: Was aus den Teilen in deiner Bastelkiste werden kann."') + '</div>' +
    '<div class="pb-belt">' + slots + '</div><div class="pb-tstk"><span class="pb-sub">Schrottberg und Dauerstapel</span>' + stacks + '</div></section>';
}

/* ---------- Kartenwege ---------- */
function fxRect(sel) { var el = fxEl(sel); if (!el) return null; var r = el.getBoundingClientRect(); return r.width || r.height ? r : null; }
function mid(r) { return [r.left + r.width / 2, r.top + r.height / 2]; }
/* Ein Abbild fliegt von r0 nach r1 (Kauf, Basteln, Feierabend) */
function flyTo(html, r0, r1, o) {
  if (!r0 || !r1 || !box || typeof document.body.animate !== 'function') return;
  o = o || {};
  var g = document.createElement('div'); g.className = 'pb-fly' + (o.cls ? ' ' + o.cls : ''); g.innerHTML = html;
  var w = o.w || r0.width, hh = o.h || r0.height, a = mid(r0), b = mid(r1), s1 = Math.min(r1.width / w, r1.height / hh);
  g.style.cssText = 'width:' + w + 'px;height:' + hh + 'px;left:' + (a[0] - w / 2) + 'px;top:' + (a[1] - hh / 2) + 'px';
  box.appendChild(g);
  var dx = b[0] - a[0], dy = b[1] - a[1], lift = Math.min(a[1], b[1]) - a[1] - 50;
  var an = g.animate([{ transform: 'translate(0,0) scale(' + (o.s0 || 1) + ') rotate(' + (o.r0 || 0) + 'deg)', opacity: 1 },
    { transform: 'translate(' + (dx / 2).toFixed(1) + 'px,' + lift.toFixed(1) + 'px) scale(' + (((o.s0 || 1) + s1) / 2 * 1.08).toFixed(3) + ') rotate(' + (o.r0 ? o.r0 / 2 : -6) + 'deg)', offset: .5 },
    { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + s1.toFixed(3) + ') rotate(' + (o.r1 || 0) + 'deg)', opacity: o.fade ? 0 : 1 }],
    { duration: o.d || 480, delay: o.delay || 0, easing: 'cubic-bezier(.35,.1,.3,1)', fill: 'backwards' });
  an.onfinish = function () { if (g.parentNode) g.parentNode.removeChild(g); };
}
/* Neue Handkarten kommen verdeckt vom Nachziehstapel und werden umgedreht */
function tDeal(nu, all) {
  var dk = fxRect('.pb-stk.deck .pb-stk-slot'); if (!dk) return;
  var els = [].slice.call(box.querySelectorAll('.pb-hand .pb-card')).filter(function (el) { return all || (nu && nu[(el.getAttribute('data-fk') || '').slice(1)]); });
  els.forEach(function (el, i) {
    var r = el.getBoundingClientRect(); if (!r.width) return;
    var delay = (all ? 650 : 60) + i * 95, fly = 420, total = delay + fly + 190;
    flyTo('<span class="pb-cback">' + A.back('held') + '</span>', dk, r, { w: r.width, h: r.height, s0: dk.width / r.width, d: fly, delay: delay, r1: 0 });
    var k = (delay + fly) / total;
    el.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: k }, { opacity: 1, offset: Math.min(1, k + .05) }, { opacity: 1 }], { duration: total });
    el.animate([{ transform: 'perspective(600px) rotateY(90deg)', offset: 0 }, { transform: 'perspective(600px) rotateY(90deg)', offset: k }, { transform: 'perspective(600px) rotateY(0deg)' }], { duration: total, easing: 'ease-out', composite: 'add' });
  });
}
/* Feierabend: Hand und gespielte Karten wandern auf die Ablage. Gibt die Dauer zurück */
function tSweep() {
  if (!isT() || calm() || !box) return 0;
  var ab = fxRect('.pb-stk.disc .pb-stk-slot'); if (!ab) return 0;
  var els = [].slice.call(box.querySelectorAll('.pb-tplay .pb-tmini, .pb-hand .pb-card')), n = 0;
  els.forEach(function (el) {
    var r = el.getBoundingClientRect(); if (!r.width) return;
    var c = el.cloneNode(true); c.removeAttribute('data-fk'); c.removeAttribute('data-pb'); c.setAttribute('aria-hidden', 'true');
    flyTo(c.outerHTML, r, ab, { d: 380, delay: n * 45, r1: (n % 3 - 1) * 4, cls: 'sweep' });
    el.style.visibility = 'hidden'; n++;
  });
  return n ? 380 + (n - 1) * 45 + 40 : 0;
}
function tischBuyFx(x, before) {
  var ab = fxRect('.pb-stk.disc .pb-stk-slot'), r0 = before['c' + x.u] || before[x.from === 'tape' || x.from === 'flasche' ? 'd' + x.from : ''];
  var h = E.hero(U.S), c = h.disc.concat(h.hand, h.deck).filter(function (q) { return q.u === x.u; })[0];
  if (!ab || !r0 || !c) return false;
  flyTo(faceHtml(D.C[c.k]), r0, ab, { w: 70, h: 100, s0: Math.min(1.4, r0.height / 100), d: 640 });
  var top = fxEl('.pb-stk.disc .pb-stk-top'); if (top) { top.style.visibility = 'hidden'; setTimeout(function () { top.style.visibility = ''; }, 620); }
  return true;
}
/* Nach dem Rendern: Karten austeilen, Umschaltwirkung */
function tischAfter(nu, seatIn) {
  if (!isT() || calm()) return;
  try { if (seatIn) tDeal(null, true); else if (nu) tDeal(nu, false); } catch (e) { }
}
/* ---------- Einweisung: Rosi Rostig führt Schritt für Schritt durch eine feste Lernpartie ----------
   Arten von Schritten: info (nur lesen, Weiter), task (genau diese Aktion, weiter geht es von selbst), free (frei spielen, dann Weiter).
   ok(a, S) erlaubt Spielaktionen, done(S) prüft, ob die Aufgabe erledigt ist. Antworten auf Auswahlfenster und die Abwurfphase
   sind immer erlaubt, damit nichts hängen bleibt. Die Einweisung wird nicht gespeichert und bringt keine Erfahrung. */
var TUT_V = 'pappe';
function tutHand(S, k) { var c = E.hero(S).hand.filter(function (x) { return x.k === k; })[0]; return c ? '.pb-hand [data-pb="card"][data-a="' + c.u + '"]' : null; }
function tutHas(S, k) { return E.hero(S).hand.some(function (x) { return x.k === k; }); }
function tutPlay(a, S, k) { if (a.t !== 'play') return false; var c = E.hero(S).hand.filter(function (x) { return x.u === a.u; })[0]; return !!c && (!k || c.k === k); }
function tutPV(S) { return E.vil(S, TUT_V) || { lp: 0, max: 12, f: 4 }; }
function tutGad(S) { return E.hero(S).hand.filter(function (c) { return D.C[c.k].t === 'gadget'; })[0] || null; }
function tutPlayed(S, k) { return S.T ? S.T.play.filter(function (c) { return c.k === k; })[0] : null; }
var TV = ['.pb-vt[data-a="pappe"]', '.pb-vc[data-a="pappe"]'];
function tutPhaseN(S) { return S.phase && !S.phase.zw ? S.phase.n : 0; }
function tutWerk(S) { return S.asks.filter(function (a) { return a.t === 'werkA'; })[0] || null; }
function tutKiste(S) { var p = E.partsOf(E.hero(S)); return p.Z + p.K + p.R; }
var TUTS = [
  /* ---- Akt I, Zug 1 ---- */
  { k: 'info', t: 'Willkommen auf der Kippe', hl: TV,
    x: 'Ich bin Rosi, Wirtin im Rostigen Eimer. Bevor du für Rostbeule kämpfst, gibt es eine Einweisung. Dein Gegner heute: Pappkamerad Prüfbert. Mira hat ihn aus Umzugskartons gebaut. Er wackelt die Hauptstraße hinunter auf die Kneipe zu.' },
  { k: 'info', t: 'Zwei Akte', hl: ['.pb-akte', '.pb-bar .pb-g'],
    x: 'Echte Partien laufen in Akten. Fällt der Bösewicht im ersten Akt, zieht er ab, und es ist Feierabend in der Kneipe. Im letzten Akt kommt er wieder und wird endgültig besiegt. Ihr verliert bei 8 Frust oder wenn der Schrottberg leer ist, aus dem das Förderband Nachschub bekommt. Heute hat die Einweisung zwei Akte, und dir kann nicht viel passieren.' },
  { k: 'info', t: 'Das ist Knorz', hl: '.pb-hero2',
    x: 'Knorz Klappspaten, Schrottprügler. Hier siehst du seine Lebenspunkte und darunter, was er in diesem Zug hat: Kronkorken zum Kaufen, Krawall zum Hauen, Klebeband zum Bauen und Flicken. Seine Fähigkeit Draufhauen: Bringen seine Karten in einem Zug 4 Krawall oder mehr, gibt es 1 Krawall obendrauf.' },
  { k: 'info', t: 'Rostbeule', hl: '.pb-dist',
    x: 'Unten liegt Rostbeule, eine Stadt aus Schrott, mit drei Bezirken. Jeder Bezirk segnet alle Helden: Die Schrottschmiede gibt 1 Krawall, der Pfandautomat 1 Kronkorken, die Kneipe heilt am Zugende. Wo du stehst, wirkt der Segen doppelt. Deshalb hast du schon 1 Kronkorken und 1 Krawall, bevor du eine Karte spielst. Knorz steht an der Kneipe.' },
  { k: 'task', t: 'Spiel einen Kronkorken', hl: function (S) { return tutHand(S, 'kk_blech'); },
    ok: function (a, S) { return tutPlay(a, S, 'kk_blech') || a.t === 'treasures'; }, done: function (S) { return !!tutPlayed(S, 'kk_blech'); },
    x: 'Unten liegen deine fünf Handkarten. Tippe einen Kronkorken an. Er bringt 1 Kronkorken, die Währung von Kippe.' },
  { k: 'task', t: 'Alle Schätze auf einmal', hl: '[data-pb="treasures"]',
    ok: function (a, S) { return a.t === 'treasures' || tutPlay(a, S, 'kk_blech'); }, done: function (S) { return !tutHas(S, 'kk_blech'); },
    x: 'Mit „Schätze spielen“ legst du alle Karten, die nur Kronkorken bringen, auf einen Schlag aus. Probier es für die anderen beiden.' },
  { k: 'task', t: 'Spiel die Rohrzange', hl: function (S) { return tutHand(S, 'rohrzange'); },
    ok: function (a, S) { return tutPlay(a, S, 'rohrzange'); }, done: function (S) { return !tutHas(S, 'rohrzange'); },
    x: 'Die Rohrzange ist eine Waffe und bringt 2 Krawall. Unten rechts auf der Karte siehst du ihr Bauteil, ein Rohr.' },
  { k: 'info', t: 'Die Bastelkiste', hl: '.pb-seat .pb-bk',
    x: 'Die Rohrzange hat ein Rohr in deine Bastelkiste gelegt, die Karte selbst bleibt in deinem Deck. Jede Karte mit Bauteil sammelt so mit. Am Ende des Akts baust du aus der Kiste Gadgets: Je zwei verschiedene Teile ergeben eins, höchstens zwei pro Feierabend.' },
  { k: 'task', t: 'Spiel das Panzertape', hl: function (S) { return tutHand(S, 'tape'); },
    ok: function (a, S) { return tutPlay(a, S, 'tape'); }, done: function (S) { return !tutHas(S, 'tape'); },
    x: 'Panzertape bringt 1 Krawall und 1 Klebeband. Sein Bauteil ist ein Kabel, damit liegen schon zwei verschiedene Teile in der Kiste.' },
  { k: 'task', t: 'Hau drauf!', hl: TV.concat(['[data-pb="m-attack"]']), close: true,
    ok: function (a) { return a.t === 'attack' && a.v === TUT_V; }, done: function (S) { var v = tutPV(S); return v.lp < v.max; },
    nein: 'Hau zuerst Prüfbert: Tippe ihn auf dem Brett an.',
    x: function (S) { return 'Du hast ' + (S.T ? S.T.kr : 0) + ' Krawall. Tippe Prüfbert auf dem Brett an. Im Fenster stellst du ein, wie viel Krawall du einsetzt, und bestätigst mit „Zuschlagen“.'; } },
  { k: 'info', t: 'Volltreffer', hl: TV,
    x: function (S) { var v = tutPV(S); return 'Prüfbert hat ' + (v.max - v.lp) + ' Schaden genommen, einen mehr, als du Krawall hattest. Steht ein Bösewicht auf der Zufahrt deines Bezirks, macht dein erster Schlag gegen ihn 1 Schaden mehr. Er hat noch ' + v.lp + ' LP.'; } },
  { k: 'task', t: 'Das Förderband', hl: '[data-pb="buy"][data-a="band:3"]',
    ok: function (a, S) { return a.t === 'buy' && a.src === 'band' && S.band[a.i] && S.band[a.i].k === 'kettensaege'; }, done: function (S) { return !!S.T && S.T.buys > 0; },
    nein: 'Kauf zuerst die Kettensäge auf Platz 4.',
    x: 'Rechts läuft das Förderband. Nach jedem Zug rückt es einen Platz weiter, hinter Platz 6 wartet die Presse. Je näher eine Karte der Presse kommt, desto billiger wird sie. Du hast 4 Kronkorken. Kauf die Kettensäge ohne Kette auf Platz 4: Sie kostet 3, dort nur 2.' },
  { k: 'free', t: 'Noch etwas kaufen?', hl: '.pb-mkt',
    ok: function (a) { return a.t === 'buy'; }, nein: 'Kaufen darfst du, alles andere kommt gleich. Tippe bei Rosi auf „Weiter“.',
    x: function (S) { return 'Dir bleiben ' + (S.T ? S.T.kk : 0) + ' Kronkorken. Was du nicht ausgibst, verfällt am Zugende, genau wie übriger Krawall und Klebeband. Die Bastelkiste dagegen bleibt voll bis zum Feierabend. Kauf ruhig noch etwas, das Dosentelefon auf Platz 6 kostet gerade nichts. Dann tippe auf „Weiter“.'; } },
  { k: 'info', t: 'Dein Deck wächst', hl: '[data-fk="disc"]',
    x: 'Gekaufte Karten kommen auf deine Ablage. Ist dein Nachziehstapel leer, mischst du die Ablage, und sie wird dein neuer Stapel. So wird dein Deck mit jedem Kauf stärker.' },
  { k: 'task', t: 'Zug beenden', hl: '[data-pb="endturn"]',
    ok: function (a) { return a.t === 'end'; }, done: function (S) { return !!S.phase || S.round > 1; },
    x: 'Mehr gibt es in diesem Zug nicht zu tun. Tippe unten rechts auf „Zug beenden“. Deine Hand und die gespielten Karten kommen auf die Ablage, dann ziehst du fünf neue.' },
  { k: 'task', t: 'Die Abwurfphase', hl: '[data-pb="ev-next"]', done: function (S) { return tutPhaseN(S) >= 1 || S.round > 1; },
    x: 'Nach jedem Heldenzug fallen Abwurfkarten aus Hochglanz, gerade 2 Stück: Das ist die Abwurfstufe. Vorher ist das Förderband einen Platz weitergelaufen, die Karte auf Platz 6 fiel in die Presse, vorne kam eine neue dazu. Deck die erste Karte auf.' },
  { k: 'task', t: 'Eine Zufahrtkarte', hl: '[data-pb="ev-next"]', done: function (S) { return tutPhaseN(S) >= 2 || S.round > 1; },
    x: 'Alle Bösewichte auf der Hauptstraße rücken 1 Feld vor. Wer an der Kneipe steht, verliert 2 LP und bekommt 1 Gerümpel auf die Ablage. Gerümpel bringt nichts, lässt sich aber beim Basteln als Bauteil einwerfen oder am Pfandautomaten abgeben. Deck die nächste Karte auf.' },
  { k: 'task', t: 'Eine Amtshandlung', hl: '[data-pb="ev-done"]', done: function (S) { return S.round > 1 && !S.phase; },
    x: function (S) { return 'Jeder Bösewicht mischt eigene Amtshandlungen ins Abwurfdeck. Prüfbert kippt nur nach vorn, echte Bösewichte sind gemeiner. Er steht jetzt auf Feld ' + tutPV(S).f + '. Erreicht ein Bösewicht das Dorftor, reißt er ab: Das Gebäude bekommt eine Abrissmarke, bei zwei ist es abgerissen und der Frust steigt. Tippe auf „Weiter“.'; } },
  /* ---- Akt I, Zug 2 ---- */
  { k: 'info', t: 'Neue Hand', hl: '.pb-hand',
    x: function (S) { return 'Am Zugende hast du fünf neue Karten gezogen, und die Kneipe hat dich geheilt. Prüfbert steht auf Feld ' + tutPV(S).f + ', das wird knapp.'; } },
  { k: 'info', t: 'Die Stechuhr', hl: ['.pb-clk', '.pb-clkt'],
    x: 'Oben links tickt die Stechuhr des Ordnungsamts. Alle 2 Runden ist Schichtwechsel, dann steigt die Abwurfstufe, und es fallen mehr Karten. Kam seit dem letzten Klingeln ein Großabwurf aus dem Schrottberg, bleibt sie, wo sie ist. Am Ende dieser Runde klingelt sie.' },
  { k: 'task', t: 'Klebeband holen', hl: function (S) { return tutHand(S, 'loetkolben'); },
    ok: function (a, S) { return tutPlay(a, S, 'loetkolben'); }, done: function (S) { return !tutHas(S, 'loetkolben'); },
    x: 'Spiel den Lötkolben: 2 Klebeband, und ein Kabel für die Kiste.' },
  { k: 'task', t: 'Barrikade bauen', hl: ['[data-pb="bld"][data-a="H"]', '[data-pb="m-barr"][data-a="H"]'], close: true,
    ok: function (a) { return a.t === 'barr' && a.l === 'H'; }, done: function (S) { return S.barr.H > 0; }, nein: 'Bau die Barrikade an der Kneipe, auf der Hauptstraße.',
    x: 'Tippe die Kneipe an und bau eine Barrikade auf der Hauptstraße. Sie kostet 1 Klebeband und fängt das nächste Vorrücken auf dieser Zufahrt ab.' },
  { k: 'task', t: 'Spiel den Deckel', hl: function (S) { return tutHand(S, 'deckel'); },
    ok: function (a, S) { return tutPlay(a, S, 'deckel'); }, done: function (S) { return !tutHas(S, 'deckel'); },
    x: 'Der Mülltonnendeckel bringt 1 Krawall, und in der nächsten Abwurfphase verlierst du 2 LP weniger.' },
  { k: 'task', t: 'Zurückdrängen', hl: TV.concat(['[data-pb="m-push"]']), close: true,
    ok: function (a) { return a.t === 'push' && a.v === TUT_V; }, done: function (S) { return tutPV(S).f >= 3 || (S.T && S.T.pushes > 0); },
    nein: 'Dräng zuerst Prüfbert zurück.',
    x: 'Prüfbert steht zu nah. Tippe ihn an und dräng ihn 1 Feld zurück. Das kostet 2 Krawall, auf der Zufahrt deines Bezirks 1 weniger.' },
  { k: 'task', t: 'Gerümpel abgeben', hl: function (S) { return tutHand(S, 'junk0'); },
    ok: function (a) { return a.t === 'pawn' || a.t === 'pawnall'; }, done: function (S) { return !!S.T && S.T.pawn > 0; },
    x: 'Da ist ein Gerümpel. Tippe es an: Der Pfandautomat nimmt es dir ab und gibt 1 Kronkorken dafür, einmal pro Zug, an seinem Bezirk zweimal. Behalten könntest du es auch, dann wirfst du es beim Feierabend als Bauteil ein.' },
  { k: 'task', t: 'Dauerstapel', hl: ['[data-pb="treasures"]', '[data-pb="buy"][data-a="dauer:tape"]'],
    ok: function (a, S) { return a.t === 'treasures' || tutPlay(a, S, 'kk_blech') || (a.t === 'buy' && a.src === 'tape'); }, done: function (S) { return !!S.T && S.T.buys > 0; },
    nein: 'Spiel deine Kronkorken und kauf ein Panzertape vom Dauerstapel.',
    x: 'Spiel deine Kronkorken und kauf dir unter dem Förderband ein Panzertape für 2. Die Dauerstapel gehen nie aus.' },
  { k: 'free', t: 'Freie Hand', ok: function (a) { return a.t !== 'end'; }, nein: 'Tippe zuerst bei Rosi auf „Weiter“.',
    x: function (S) { return 'Den Rest machst du allein. Übriger Krawall? Hau Prüfbert. Übriges Klebeband? Heil dich an der Kneipe oder verstärke die Barrikade. Den Bezirk wechseln kannst du auch: Tippe einen anderen an und leg dafür eine Handkarte ab. In deiner Bastelkiste liegen schon ' + plural(tutKiste(S), 'Teil', 'Teile') + '. Dann tippe auf „Weiter“.'; } },
  { k: 'task', t: 'Zug beenden', hl: '[data-pb="endturn"]', done: function (S) { return !!S.phase || S.round > 2; },
    x: 'Wenn du fertig bist, beende den Zug.' },
  { k: 'task', t: 'Achtung, Barrikade', hl: '[data-pb="ev-next"]', done: function (S) { return tutPhaseN(S) >= 1 || S.round > 2; },
    x: 'Wieder fallen Karten aus Hochglanz. Deck die erste auf und achte auf deine Barrikade.' },
  { k: 'task', t: 'Die Barrikade hält', hl: '[data-pb="ev-next"]', done: function (S) { return tutPhaseN(S) >= 2 || S.round > 2; },
    x: function (S) { return 'Die Zufahrtkarte hätte Prüfbert vorrücken lassen, aber die Barrikade hat ihn abgefangen und ist dabei zerbrochen. Er steht weiter auf Feld ' + tutPV(S).f + '. Deck die nächste Karte auf.'; } },
  { k: 'task', t: 'Eine Panne', hl: '[data-pb="ev-next"]', done: function (S) { return tutPhaseN(S) >= 3 || S.round > 2; },
    x: 'Pannen treffen alle. Die Schrottlawine hat das ganze Förderband in die Presse geschoben, aus dem Schrottberg kamen sechs neue Karten nach. Eine Karte kommt noch, weil die Runde endet.' },
  { k: 'task', t: 'Die Stechuhr klingelt', hl: '[data-pb="ev-done"]', done: function (S) { return S.round > 2 && !S.phase; },
    x: function (S) { return 'Runde 2 ist vorbei, Schichtwechsel im Ordnungsamt. Die Abwurfstufe rückt vor, bleibt diesmal aber bei ' + E.stufe(S) + '. Später fallen so immer mehr Karten. Tippe auf „Weiter“.'; } },
  /* ---- Akt I, Zug 3 ---- */
  { k: 'task', t: 'Erst die Rohrzange', hl: function (S) { return tutHand(S, 'rohrzange'); },
    ok: function (a, S) { return tutPlay(a, S, 'rohrzange'); }, done: function (S) { return !tutHas(S, 'rohrzange'); },
    x: 'Jetzt schlägst du Prüfbert in die Flucht. Spiel zuerst die Rohrzange.' },
  { k: 'task', t: 'Kombo!', hl: function (S) { return tutHand(S, 'kettensaege'); },
    ok: function (a, S) { return tutPlay(a, S, 'kettensaege'); }, done: function (S) { return !tutHas(S, 'kettensaege'); },
    x: 'Jede Karte gehört zu einer Gilde: Blech, Draht, Pfand oder Funk, das zeigt der Farbstreifen. Die Kettensäge hat einen Gildenbonus: Lag in diesem Zug schon eine Blech-Karte, bringt sie 1 Krawall mehr. Die Rohrzange war Blech, deshalb trägt die Kettensäge das Schild „Kombo“. Spiel sie.' },
  { k: 'info', t: 'Draufhauen!', hl: '.pb-res',
    x: function (S) { return 'Rohrzange und Kettensäge haben zusammen ' + (S.T ? S.T.krC - (S.T.drauf ? 1 : 0) : 0) + ' Krawall gebracht. Ab 4 löst Knorz’ Draufhauen aus: 1 Krawall obendrauf. Mit dem Segen der Schrottschmiede hast du jetzt ' + (S.T ? S.T.kr : 0) + ' Krawall.'; } },
  { k: 'info', t: 'Würfelkarten', hl: function (S) { return tutHand(S, 'wackelkanone'); },
    x: 'Die Wackelkanone ist eine Würfelkarte. Sie bringt sicher 2 Krawall, dann würfelst du: Bei 1 oder 2 kommt nichts dazu, bei 3 oder 4 gibt es 1 Krawall, bei 5 oder 6 sogar 3. Auch manche Abwurfkarten würfeln.' },
  { k: 'task', t: 'Würfle!', hl: function (S) { return tutHand(S, 'wackelkanone'); },
    ok: function (a, S) { return tutPlay(a, S, 'wackelkanone'); }, done: function (S) { return !tutHas(S, 'wackelkanone') && !S.asks.length; },
    x: 'Spiel die Wackelkanone.' },
  { k: 'task', t: 'In die Flucht schlagen', hl: function (S) { return TV.concat(['[data-pb="m-attack"]']); }, done: function (S) { return !!S.aktEnde || !!(S.phase && S.phase.zw) || S.akt > 0 || !!S.over; },
    x: function (S) { var w = S.lastRoll && S.lastRoll.ctx && S.lastRoll.ctx.k === 'wackelkanone' ? S.lastRoll.v : null; return (w ? 'Eine ' + w + (w <= 2 ? ', diesmal nichts. ' : w <= 4 ? ': 1 Krawall mehr. ' : ': 3 Krawall mehr! ') : '') + 'Prüfbert hat noch ' + tutPV(S).lp + ' LP. Hau ihn um! Das Fenster zeigt dir vorher, ob dein Krawall reicht. Reicht er nicht, beende den Zug und versuch es im nächsten.'; } },
  { k: 'task', t: 'Akt geschafft', id: 'ende1', hl: '[data-pb="endturn"]', done: function (S) { return !!(S.phase && S.phase.zw) || S.akt > 0 || !!S.over; },
    x: 'Prüfbert flieht über die Hauptstraße. Im ersten Akt ist das genug: Nach diesem Zug ist Feierabend. Spiel ruhig noch, was du hast, dann beende den Zug.' },
  /* ---- Feierabend ---- */
  { k: 'task', t: 'Feierabend-Werkstatt', id: 'werk', hl: ['.pb-wbox', '[data-pb="wa-sug"]', '[data-pb="wa-go"]'],
    done: function (S) { return !tutWerk(S) || S.akt > 0 && !S.phase; },
    x: function (S) { return 'In der Kneipe heilen alle, der Frust sinkt, und das Förderband bekommt Nachschub. Jetzt öffnest du die Bastelkiste: ' + plural(tutKiste(S), 'Teil', 'Teile') + '. Wähle bis zu zwei Gadgets, jedes braucht zwei verschiedene Teile. Gerümpel von der Ablage kannst du als zusätzliches Teil einwerfen. Für Prüfbert sind Gadgets mit Krawall gut, der Vorschlag hilft. Dann tippe auf „Bauen“.'; } },
  { k: 'task', t: 'Sperrmüll', hl: '.pb-zw .pb-pickc',
    done: function (S) { return !S.asks.some(function (a) { return a.t === 'sperr'; }) || S.akt > 0 && !S.phase; },
    x: 'Nach Feierabend kommt der Sperrmüll: Eine Karte darf dein Deck für immer verlassen. Schwache Karten wie Kronkorken oder Gerümpel machen dein Deck dünner, dann ziehst du öfter deine starken Karten. Du kannst auch keine entfernen.' },
  { k: 'task', t: 'Weiter zu Akt II', hl: '[data-pb="zw-ok"]', done: function (S) { return S.akt > 0 && !S.phase; },
    x: 'Die Gadgets kommen sonst auf die Ablage, in der Einweisung liegen sie gleich auf deiner Hand. Tippe auf „Weiter zu Akt II“.' },
  /* ---- Akt II ---- */
  { k: 'info', t: 'Revanche', id: 'akt2', hl: TV.concat(['.pb-hand']),
    x: function (S) { var g = E.hero(S).hand.filter(function (c) { return D.C[c.k].t === 'gadget'; }).map(function (c) { return D.C[c.k].n; }); return 'Akt II: Prüfbert ist mit frischer Pappe zurück, ' + tutPV(S).lp + ' LP, ganz hinten auf Feld ' + tutPV(S).f + '. Im letzten Akt flieht er nicht mehr, er wird besiegt. ' + (g.length ? 'Auf deiner Hand ' + (g.length > 1 ? 'liegen ' : 'liegt ') + g.join(' und ') + '.' : 'Diesmal hast du keine Gadgets gebaut, deine Karten müssen reichen.'); } },
  { k: 'task', t: 'Gadget einsetzen', hl: function (S) { var g = tutGad(S); return g ? '.pb-hand [data-pb="card"][data-a="' + g.u + '"]' : null; },
    ok: function (a, S) { var g = tutGad(S); return !g || (a.t === 'play' && E.hero(S).hand.some(function (c) { return c.u === a.u && D.C[c.k].t === 'gadget'; })); }, nein: 'Spiel zuerst ein Gadget von deiner Hand.',
    done: function (S) { return !tutGad(S) || !!S.T && S.T.play.concat(E.hero(S).arts).some(function (c) { return D.C[c.k].t === 'gadget'; }) && !S.asks.length; },
    x: function (S) { var g = tutGad(S); return g ? 'Spiel ein Gadget. ' + D.C[g.k].n + ': ' + D.C[g.k].tx : 'Kein Gadget auf der Hand. Weiter geht es mit deinen Karten.'; } },
  { k: 'task', t: 'Gib ihm den Rest', hl: function (S) { return TV.concat(['[data-pb="m-attack"]']); }, done: function (S) { return !!S.over; },
    x: function (S) { return 'Spiel deine Waffen und hau Prüfbert um, er hat noch ' + tutPV(S).lp + ' LP. Das Fenster zeigt dir vorher, ob dein Krawall reicht. Reicht er nicht, beende den Zug und versuch es im nächsten.'; } }
];
function tutIdx(id) { for (var i = 0; i < TUTS.length; i++) if (TUTS[i].id === id) return i; return 0; }
function tutOn() { return !!(U.tut && U.S && U.S.tut && !U.S.over); }
function tutStep() { return tutOn() ? TUTS[U.tut.i] : null; }
function startTutorial() {
  if (U.S && !U.S.tut && !U.S.over) U.stash = U.S;
  U.S = E.newTutorial({ seed: (Math.random() * 2147483647) | 0 });
  U.S.title = 'Einweisung · Pappkamerad Prüfbert';
  U.tut = { i: 0, ack: -1, min: false, seen: -1 };
  U.undo = []; U.mode = null; U.scr = 'game'; U.result = null; U.bot.self = {}; U.lastRoll = U.S.rollSeq; U.modal = null; U.seatIn = true;
}
function tutAllow(a) {
  var st = tutStep(); if (!st || ['answer', 'reveal', 'next'].indexOf(a.t) >= 0) return true;
  if (st.k === 'info') { C.toast('Lies Rosis Hinweis und tippe auf „Weiter“.'); tutPulse(); return false; }
  if (st.ok && !st.ok(a, U.S)) { C.toast(st.nein || 'Folge Rosis Hinweis: ' + st.t + '.'); tutPulse(); return false; }
  return true;
}
function tutCheck() {
  if (!U.tut || !U.S || !U.S.tut) return;
  var S = U.S, g = 0;
  while (U.tut.i < TUTS.length && g++ < 80) {
    var st = TUTS[U.tut.i];
    if (S.over) { U.tut.i = TUTS.length; break; }
    var jump = S.phase && S.phase.zw ? 'werk' : S.akt > 0 ? 'akt2' : S.aktEnde ? 'ende1' : null;
    if (jump) { var ji = tutIdx(jump); if (U.tut.i < ji) { U.tut.i = ji; continue; } }
    if (st.k !== 'task') { if (U.tut.ack === U.tut.i) { U.tut.i++; continue; } break; }
    if (st.done && st.done(S)) { if (st.close && U.modal && ['vil', 'bld', 'hk'].indexOf(U.modal.k) >= 0) U.modal = null; U.tut.i++; continue; }
    break;
  }
}
function tutPulse() { var c = box && box.querySelector('.pb-coach'); if (!c || calm() || typeof c.animate !== 'function') return; c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 360 }); }
function htmlCoach() {
  var st = tutStep(); if (!st || U.scr !== 'game') return '';
  var S = U.S, x = typeof st.x === 'function' ? st.x(S) : st.x;
  return '<aside class="pb-coach ' + st.k + (U.tut.min ? ' min' : '') + '" role="region" aria-label="Einweisung">' +
    '<div class="pb-coach-h"><span class="pb-coach-p">' + A.coach() + '</span><span class="pb-coach-t"><span>Einweisung · ' + (U.tut.i + 1) + ' von ' + TUTS.length + '</span><b>' + esc(st.t) + '</b></span>' +
    btn('coach-min', null, U.tut.min ? '▾' : '▴', 'sm pb-coach-m', false, ' aria-label="' + (U.tut.min ? 'Hinweis aufklappen' : 'Hinweis einklappen') + '" aria-expanded="' + !U.tut.min + '"') + '</div>' +
    '<p aria-live="polite">' + esc(x) + '</p><div class="pb-coach-f">' + btn('coach-quit', null, 'Einweisung beenden', 'sm') +
    (st.k === 'task' ? '<span class="pb-coach-du">Du bist dran</span>' : btn('coach-next', null, 'Weiter', 'pri sm')) + '</div></aside>';
}
/* Hervorheben und den Hinweis so legen, dass er nichts Wichtiges verdeckt */
function tutPaint() {
  if (!box) return;
  [].forEach.call(box.querySelectorAll('.pb-hl'), function (e) { e.classList.remove('pb-hl'); });
  var co = box.querySelector('.pb-coach'), st = tutStep(); if (!co || !st) return;
  var S = U.S, hl = typeof st.hl === 'function' ? st.hl(S) : st.hl, rects = [], first = null;
  [].concat(hl || []).forEach(function (sel) {
    if (!sel) return;
    [].forEach.call(box.querySelectorAll(sel), function (e) {
      if (co.contains(e)) return;
      var r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
      var ov = box.querySelector('.pb-ov'); if (ov && !ov.contains(e)) return;
      e.classList.add('pb-hl'); rects.push(r); if (!first) first = e;
    });
  });
  var ovl = box.querySelector('.pb-ov'); if (ovl && window.innerWidth >= 1100) ovl.classList.add('pb-ovtut');
  var d = box.querySelector('.pb-dlg'); if (d) rects.push(d.getBoundingClientRect());
  /* Auf kleinen Bildschirmen das Ziel einmal pro Schritt ins Bild holen */
  if (first && !box.querySelector('.pb-ov') && U.tut.seen !== U.tut.i) {
    U.tut.seen = U.tut.i; var fr = first.getBoundingClientRect();
    if (fr.top < 0 || fr.bottom > window.innerHeight) try { first.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); } catch (e) { }
  }
  var over = function (a, b) { return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); };
  var best = null, bestV = Infinity;
  (window.innerWidth >= 1100 ? ['lm', 'tl', 'bl', 'tr', 'br', 'tc'] : ['tl', 'bl', 'tr', 'br', 'tc']).some(function (p) {
    co.setAttribute('data-pos', p);
    var c = co.getBoundingClientRect(), v = 0; rects.forEach(function (r) { v += over(c, r); });
    if (v < bestV) { bestV = v; best = p; }
    return v === 0;
  });
  co.setAttribute('data-pos', best || 'tl');
  /* Auf dem Handy liegt der Hinweis über dem Spiel: das Ziel einmal pro Schritt in den freien Bereich schieben */
  if (first && window.innerWidth < 760 && U.tut.fit !== U.tut.i && !U.tut.min) {
    var cr = co.getBoundingClientRect(), tr = first.getBoundingClientRect();
    if (over(cr, tr) > 0) {
      U.tut.fit = U.tut.i;
      var lo = cr.top > window.innerHeight / 2, band = lo ? [8, cr.top - 8] : [cr.bottom + 8, window.innerHeight - 8];
      var dy = (tr.top + tr.height / 2) - (band[0] + band[1]) / 2, sc = first.parentElement;
      while (sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      try { if (sc && sc !== document.body) sc.scrollTop += dy; else window.scrollBy(0, dy); } catch (e) { }
    }
  }
}
function tutLeave() { U.tut = null; U.S = U.stash || null; U.stash = null; U.undo = []; U.mode = null; U.modal = null; U.scr = 'menu'; }
function tutFinish() {
  var S = U.S, win = !!(S && S.over && S.over.win);
  U.tut = null; if (win) { U.data.tut = true; saveData(); }
  U.S = U.stash || null; U.stash = null; U.undo = []; U.mode = null; U.scr = 'menu'; U.modal = { k: 'tutend', win: win };
}
function htmlTutEnd(m) {
  return dlg('', '<div class="pb-tutend"><span class="pb-coach-p big">' + A.coach() + '</span><div><span class="pb-sub" style="margin:0">Einweisung bei Rosi</span><h2>' + (m.win ? 'Gut gemacht!' : 'Fast!') + '</h2>' +
    '<p style="font-style:italic">' + (m.win ? '„Prüfbert liegt im Staub, und die Kneipe klatscht. Mehr bringe ich dir hier nicht bei. Der Rest wartet draußen auf der Kippe.“' : '„Pappe ist zäher, als man denkt. Versuch es einfach noch mal.“') + '</p></div></div>' +
    '<div class="pb-sub">Was dich auf der Kippe erwartet</div><ul class="pb-small" style="margin:0;padding-left:18px">' +
    '<li>Echte Bösewichte mit Fluch und eigenen Amtshandlungen, bis zu drei Zufahrten gleichzeitig.</li>' +
    '<li>Zwei bis vier Helden: Ihr spielt sie selbst oder lasst Bots mitspielen.</li>' +
    '<li>Vormarsch: Nach jeder Abwurfphase rückt der Bösewicht nach, der am weitesten weg steht.</li>' +
    '<li>Großabwürfe und Mahnbescheide im Schrottberg, die Stechuhr treibt die Abwurfstufe hoch.</li>' +
    '<li>Kapitel in drei Akten mit Feierabend in der Kneipe dazwischen, Kapitel für Kapitel neue Regeln und Tableaus.</li></ul>' +
    '<p class="pb-dim pb-small">Die Einweisung bringt keine Erfahrung. Du kannst sie im Menü jederzeit wiederholen, die Regeln stehen auch im Spiel unter „Regeln“.</p>' +
    '<div class="pb-opts two">' + btn('m-close', null, 'Zum Menü') + btn('new', 'k1', 'Kapitel 1 beginnen', 'pri') + '</div>', 'Einweisung beendet');
}
/* ---------------- Anschluss an die Seite ---------------- */
return {
  init: function (ctx) { C = ctx; },
  open: function (app) {
    css(); document.body.classList.add('pb-on');
    box = document.createElement('section'); box.className = 'pb'; box.lang = 'de';
    box.addEventListener('click', onClick); box.addEventListener('change', onChange); box.addEventListener('keydown', onKey);
    app.appendChild(box);
    if (!U.data) U.data = freshData();
    loadLook(); if (U.look === 'tisch') ensureTex();
    if (U.scr === 'game' && !U.S) U.scr = 'menu';
    render();
    loadData(function () { if (C.isOpen()) render(); });
  },
  leave: function () {
    clearTimeout(transTimer); clearTimeout(botTimer); botTimer = null; document.body.classList.remove('pb-on'); document.body.classList.remove('pb-tisch'); U.lock = false;
    if (box) { box.removeEventListener('click', onClick); box.removeEventListener('change', onChange); box.removeEventListener('keydown', onKey); }
    box = null; if (U.modal && U.modal.k === 'trans') U.modal = null;
  }
};

})();
