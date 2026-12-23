/* ================================================================
   SCHATTENWACHT – Regelwerk (Prototyp v4, Kapitel 1 + freies Spiel)
   Reiner JSON-Zustand; jede Aktion liefert einen neuen Zustand.
   Die Schattenphase wird Karte für Karte aufgedeckt (Aktion 'reveal').
   ================================================================ */
export const SW = (function () {
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------------- Logres: sechs Orte aus der Artussage ---------------- */
  var ORTE = ['burg', 'markt', 'hafen', 'hain', 'tempel', 'mine'];
  var ORTNAME = { burg: 'Camelot', markt: 'Caerleon', hafen: 'Tintagel', hain: 'Brocéliande', tempel: 'Glastonbury', mine: 'Dinas Emrys' };
  var ORTAN = { burg: 'in Camelot', markt: 'in Caerleon', hafen: 'in Tintagel', hain: 'in Brocéliande', tempel: 'in Glastonbury', mine: 'in Dinas Emrys' };
  var ORTZU = { burg: 'nach Camelot', markt: 'nach Caerleon', hafen: 'nach Tintagel', hain: 'nach Brocéliande', tempel: 'nach Glastonbury', mine: 'nach Dinas Emrys' };
  var ORTAUS = { burg: 'aus Camelot', markt: 'aus Caerleon', hafen: 'aus Tintagel', hain: 'aus Brocéliande', tempel: 'aus Glastonbury', mine: 'aus Dinas Emrys' };
  var SEGEN = {
    burg: '+1 Angriff in jedem Zug', markt: 'Erster Kauf im Zug 1 Gold billiger', hafen: 'Einmal pro Zug 1 Handkarte tauschen',
    hain: '+1 Licht in jedem Zug', tempel: 'Am Zugende 1 LP heilen', mine: '+1 Gold in jedem Zug'
  };
  var SEGENKURZ = { burg: '+1 Angriff', markt: 'Kauf −1 Gold', hafen: 'Karte tauschen', hain: '+1 Licht', tempel: '+1 LP am Zugende', mine: '+1 Gold' };
  function nachbarn(o) { var i = ORTE.indexOf(o); return [ORTE[(i + 5) % 6], ORTE[(i + 1) % 6]]; }

  /* ---------------- Karten ---------------- */
  var GILDEN = { klinge: 'Klinge', licht: 'Licht', muenze: 'Münze', schatten: 'Schatten' };
  var CARDS = {
    // Startkarten
    sold: { n: 'Sold', g: 'klinge', t: 'schatz', gold: 1 },
    opfergabe: { n: 'Opfergabe', g: 'licht', t: 'schatz', gold: 1 },
    muenze: { n: 'Münze', g: 'muenze', t: 'schatz', gold: 1 },
    diebesgut: { n: 'Diebesgut', g: 'schatten', t: 'schatz', gold: 1 },
    hieb: { n: 'Hieb', g: 'klinge', t: 'waffe', angriff: 2 },
    schildwall: { n: 'Schildwall', g: 'klinge', t: 'waffe', angriff: 1, shield: 2, x: 'In der nächsten Schattenphase verlierst du 2 LP weniger.' },
    lichtfunke: { n: 'Lichtfunke', g: 'licht', t: 'zauber', licht: 2 },
    gebet: { n: 'Gebet', g: 'licht', t: 'zauber', licht: 1, heal: 2, x: 'Ein Held heilt 2 LP.' },
    eschenstab: { n: 'Eschenstab', g: 'licht', t: 'waffe', angriff: 1, licht: 1 },
    silberling: { n: 'Silberling', g: 'muenze', t: 'schatz', k: 3, gold: 2 },
    feilschen: { n: 'Feilschen', g: 'muenze', t: 'schatz', gold: 1, discount: 1, x: 'Dein nächster Kauf kostet 1 weniger.' },
    wurfdolch: { n: 'Wurfdolch', g: 'muenze', t: 'waffe', angriff: 1 },
    gefaelligkeit: { n: 'Gefälligkeit', g: 'muenze', t: 'zauber', otherDraw: 1, x: 'Ein anderer Held zieht 1 Karte.' },
    schattenklinge: { n: 'Schattenklinge', g: 'schatten', t: 'waffe', angriff: 1, draw: 1 },
    spaehen: { n: 'Spähen', g: 'schatten', t: 'zauber', peek: 3, peekMode: 'order', x: 'Sieh die obersten 3 Schattenkarten an, lege sie in beliebiger Reihenfolge zurück.' },
    rauchbombe: { n: 'Rauchbombe', g: 'schatten', t: 'zauber', smoke: 1, x: 'Die nächste Wut-Karte dieser Runde verpufft.' },
    // Veredelte Startkarten (Legacy)
    turmschild: { n: 'Turmschild', g: 'klinge', t: 'waffe', angriff: 2, shield: 3, x: 'In der nächsten Schattenphase verlierst du 3 LP weniger.' },
    blutgeld: { n: 'Blutgeld', g: 'klinge', t: 'schatz', gold: 1, angriff: 1 },
    kerze: { n: 'Geweihte Kerze', g: 'licht', t: 'zauber', licht: 1 },
    grosszuegigkeit: { n: 'Großzügigkeit', g: 'muenze', t: 'zauber', otherDraw: 2, x: 'Ein anderer Held zieht 2 Karten.' },
    giftklinge: { n: 'Giftklinge', g: 'schatten', t: 'schatz', gold: 1, angriff: 1 },
    // Startkarten der freischaltbaren Helden
    /* Mirelas Startkarten: Glück als Handwerk */
    pfennig: { n: 'Glückspfennig', g: 'muenze', t: 'schatz', nach: 'Glücksfund: Eine zufällige Karte der Auslage bis 5 Gold kommt kostenlos auf deine Ablage.',
      wurf: [{ von: 1, bis: 2, gold: 1 }, { von: 3, bis: 5, gold: 2 }, { von: 6, bis: 6, gold: 2, fund: 5, x: '+2 Gold und ein Glücksfund' }] },
    fortunadolch: { n: 'Fortunas Dolch', g: 'muenze', t: 'waffe', angriff: 1, wurf: [{ von: 1, bis: 2 }, { von: 3, bis: 4, angriff: 1 }, { von: 5, bis: 6, schaden: 2, x: '2 Schaden an einem Schergen oder Bösewicht deiner Wahl, egal wo' }] },
    gluecksbringer: { n: 'Glücksbringer', g: 'muenze', t: 'zauber', x: 'Ein Held deiner Wahl erhält Schild für die nächste Schattenphase.',
      wurf: [{ von: 1, bis: 2, schild: 1, x: '1 Schild' }, { von: 3, bis: 4, schild: 2, x: '2 Schild' }, { von: 5, bis: 6, schild: 3, schildHeal: 1, x: '3 Schild, er heilt 1 LP' }] },
    hufeisen: { n: 'Glückshufeisen', g: 'muenze', t: 'zauber', wurf: [{ von: 1, bis: 2, zufallRein: 1, x: '1 Verderbnis an einem zufälligen Ort weg' }, { von: 3, bis: 4, zufallRein: 2, x: 'je 1 Verderbnis an 2 zufälligen Orten weg' }, { von: 5, bis: 6, purify: 2, x: '2 Verderbnis an einem Ort deiner Wahl weg' }] },
    trinklied: { n: 'Trinklied', g: 'muenze', t: 'zauber', gold: 1, heal: 1, x: 'Ein Held heilt 1 LP.' },
    spottvers: { n: 'Spottvers', g: 'muenze', t: 'zauber', angriff: 2 },
    ballade: { n: 'Ballade der Wacht', g: 'muenze', t: 'zauber', draw: 1, othersGold: 1, x: 'Jeder andere Held erhält in seinem nächsten Zug +1 Gold.' },
    wolf: { n: 'Wolfsgefährte', g: 'licht', t: 'artefakt', x: 'Bleibt liegen. In jedem deiner Züge +1 Angriff.' },
    falke: { n: 'Falkengefährte', g: 'licht', t: 'artefakt', x: 'Bleibt liegen. In jedem deiner Züge +1 Licht.' },
    baer: { n: 'Bärengefährte', g: 'licht', t: 'artefakt', x: 'Bleibt liegen. Einmal pro Schattenphase verlierst du 1 LP weniger.' },
    lockruf: { n: 'Lockruf', g: 'licht', t: 'zauber', licht: 1, befehl: 1, x: 'Du darfst in diesem Zug einen weiteren Befehl geben.' },
    wildfaehrte: { n: 'Wildfährte', g: 'licht', t: 'schatz', gold: 1, zaehmRabatt: 1, x: 'Zähmen kostet dich in diesem Zug 1 Licht weniger.' },
    kraeuter: { n: 'Heilkräuter', g: 'licht', t: 'zauber', licht: 1, heal: 2, x: 'Ein Held heilt 2 LP.' },
    runenhammer: { n: 'Runenhammer', g: 'klinge', t: 'waffe', angriff: 2, glut: 1, rune: 1, x: 'Steht an deinem Ort ein Bollwerk: +1 Angriff.' },
    runenhammer0: { n: 'Runenhammer', g: 'klinge', t: 'waffe', angriff: 2, rune: 1, x: 'Steht an deinem Ort ein Bollwerk: +1 Angriff.' },
    esse: { n: 'Schmiedeesse', g: 'klinge', t: 'schatz', gold: 1, glut: 2 },
    amboss: { n: 'Amboss', g: 'klinge', t: 'waffe', glut: 1, schmiede: true, x: 'Dann schmiede: Hast du 2 Glut, verbrauchst du sie und schmiedest einem Helden deiner Wahl eine Klinge oder einen Schild. Mit 4 Glut wird es ein Meisterstück.' },
    /* Geschmiedete Stücke: entstehen nur am Amboss und landen auf der Ablage des Beschenkten */
    schmiedeklinge: { n: 'Runenklinge', g: 'klinge', t: 'waffe', angriff: 1, bonus: { angriff: 1 }, geschmiedet: true },
    schmiedeschild: { n: 'Runenschild', g: 'klinge', t: 'waffe', angriff: 1, shield: 3, geschmiedet: true, x: 'In der nächsten Schattenphase verlierst du 3 LP weniger.' },
    meisterklinge: { n: 'Meisterklinge', g: 'klinge', t: 'waffe', angriff: 2, bonus: { angriff: 1, draw: 1 }, geschmiedet: true },
    runenpanzer: { n: 'Runenpanzer', g: 'klinge', t: 'artefakt', geschmiedet: true, x: 'Bleibt liegen. Einmal pro Schattenphase verlierst du 2 LP weniger.' },
    blutdolch: { n: 'Blutdolch', g: 'schatten', t: 'waffe', angriff: 3, blut: 1, x: 'Du verlierst 1 LP (nie unter 1).' },
    aderlass: { n: 'Aderlass', g: 'schatten', t: 'zauber', draw: 2, blut: 2, x: 'Du verlierst 2 LP (nie unter 1).' },
    // Relikte: werden durch Aufträge freigeschaltet und liegen danach einmal im Markt
    schleier: { n: 'Schleier der Äbtissin', g: 'licht', t: 'artefakt', k: 6, relikt: true, x: 'Relikt. Bleibt liegen. Am Ende deines Zugs heilst du 2 LP.' },
    kompass: { n: 'Kompass der Tiefe', g: 'schatten', t: 'artefakt', k: 6, relikt: true, x: 'Relikt. Bleibt liegen. In jedem deiner Züge +1 Gold, und dein erster Ortswechsel kostet keine Karte.' },
    guertel: { n: 'Der Grüne Gürtel', g: 'klinge', t: 'artefakt', k: 6, relikt: true, x: 'Relikt. Bleibt liegen. +3 maximale LP, du heilst sofort 3 LP.' },
    grubenlampe: { n: 'Grubenlampe', g: 'licht', t: 'artefakt', k: 7, relikt: true, x: 'Relikt. Bleibt liegen. In jedem deiner Züge +2 Licht.' },
    harfe: { n: 'Nebelharfe', g: 'schatten', t: 'artefakt', k: 6, relikt: true, x: 'Relikt. Bleibt liegen. Einmal pro Zug siehst du die oberste Schattenkarte und darfst sie unter das Schattendeck legen.' },
    schuppe: { n: 'Schuppe des Glatisant', g: 'muenze', t: 'artefakt', k: 7, relikt: true, x: 'Relikt. Bleibt liegen. In jedem deiner Züge +2 Gold.' },
    // Makel (Kapitel V): verstopft die Hand
    makel: { n: 'Makel', g: null, t: 'makel', x: 'Lässt sich nicht spielen. Für 2 Licht tilgst du ihn dauerhaft.' },
    // Dauerstapel
    fackel: { n: 'Fackel', g: null, t: 'waffe', k: 2, angriff: 1, licht: 1 },
    // Markt
    soeldnerklinge: { n: 'Söldnerklinge', g: 'klinge', t: 'waffe', k: 3, angriff: 3, bonus: { angriff: 1 } },
    quelle: { n: 'Heilende Quelle', g: 'licht', t: 'zauber', k: 3, licht: 2, heal: 2, x: 'Ein Held heilt 2 LP.' },
    altar: { n: 'Altar der Reinheit', g: 'licht', t: 'zauber', k: 3, licht: 1, trash: 1, x: 'Entferne 1 Karte aus Hand oder Ablage dauerhaft.' },
    schmugglerpfad: { n: 'Schmugglerpfad', g: 'schatten', t: 'zauber', k: 3, draw: 2 },
    waage: { n: 'Goldene Waage', g: 'muenze', t: 'schatz', k: 4, gold: 2, draw: 1, bonus: { gold: 1 } },
    wirbel: { n: 'Klingenwirbel', g: 'klinge', t: 'waffe', k: 5, angriff: 3, bonus: { angriff: 2 } },
    hymne: { n: 'Morgenhymne', g: 'licht', t: 'zauber', k: 5, purify: 2, bonus: { licht: 1 }, x: 'Entferne 2 Verderbnis von einem Ort.' },
    prophezeiung: { n: 'Prophezeiung', g: 'schatten', t: 'zauber', k: 5, peek: 4, peekMode: 'bottom2', x: 'Sieh die obersten 4 Schattenkarten an, lege bis zu 2 unter das Schattendeck.' },
    mantel: { n: 'Schattenmantel', g: 'schatten', t: 'artefakt', k: 5, x: 'Bleibt liegen. Einmal pro Schattenphase verlierst du 2 LP weniger.' },
    buendnis: { n: 'Gildenbündnis', g: 'muenze', t: 'artefakt', k: 6, x: 'Bleibt liegen. In jedem deiner Züge +1 Gold.' },
    banner: { n: 'Banner des Pendragon', g: 'klinge', t: 'artefakt', k: 7, x: 'Bleibt liegen. In jedem Heldenzug erhält der aktive Held +1 Angriff.' },
    drachenschatz: { n: 'Drachenschatz', g: 'muenze', t: 'schatz', k: 8, gold: 4, draw: 1 },
    gralssplitter: { n: 'Gralssplitter', g: 'licht', t: 'zauber', k: 4, licht: 2, healHere: 1, bonus: { licht: 1 }, x: 'Jeder Held an deinem Ort heilt 1 LP.' },
    seeklinge: { n: 'Klinge aus dem See', g: 'klinge', t: 'waffe', k: 6, angriff: 4, bonus: { draw: 1 } },
    bannsiegel: { n: 'Bannsiegel', g: 'licht', t: 'zauber', k: 4, licht: 2, bannBoost: 1, x: 'In diesem Zug darfst auch du Licht bannen, für 1 Licht je Angriff.' },
    waffenbruder: { n: 'Waffenbruder', g: 'klinge', t: 'artefakt', k: 6, x: 'Bleibt liegen. In jedem deiner Züge +1 Angriff.' },
    rabe: { n: 'Rabenbote', g: 'schatten', t: 'zauber', k: 2, draw: 1, peek: 1, peekMode: 'bottom1', x: 'Sieh die oberste Schattenkarte an, du darfst sie unter das Schattendeck legen.' },
    kelch: { n: 'Goldener Kelch', g: 'muenze', t: 'schatz', k: 5, gold: 3, bonus: { gold: 1 } },
    feuertopf: { n: 'Feuertopf', g: 'klinge', t: 'waffe', k: 4, angriff: 2, licht: 1 },
    totenglocke: { n: 'Totenglocke', g: 'schatten', t: 'waffe', k: 4, angriff: 2, fullBonus: 2, bonus: { draw: 1 }, x: 'Dein nächster Angriff auf einen unverletzten Bösewicht macht +2 Schaden.' },
    geheimgang: { n: 'Geheimgang', g: 'schatten', t: 'zauber', k: 3, draw: 1, freeMove: 1, x: 'Dein nächster Ortswechsel in diesem Zug kostet keine Karte.' },
    oel: { n: 'Heiliges Öl', g: 'licht', t: 'zauber', k: 2, licht: 1, heal: 2, bonus: { licht: 1 }, x: 'Ein Held heilt 2 LP.' },
    fluchbrecher: { n: 'Fluchbrecher', g: 'licht', t: 'zauber', k: 6, licht: 2, breakCurse: 1, x: 'Wähle einen Bösewicht: Sein Fluch wirkt in diesem Zug nicht.' },
    schatzkarte: { n: 'Schatzkarte', g: 'muenze', t: 'schatz', k: 2, gold: 1, draw: 1 },
    /* Würfelkarten: der Wurf entscheidet, wie stark sie wirken */
    schicksalsklinge: { n: 'Schicksalsklinge', g: 'klinge', t: 'waffe', k: 4, angriff: 2, wurf: [{ von: 1, bis: 2 }, { von: 3, bis: 4, angriff: 1 }, { von: 5, bis: 6, angriff: 3 }] },
    knochenorakel: { n: 'Knochenorakel', g: 'licht', t: 'zauber', k: 4, licht: 1, wurf: [{ von: 1, bis: 2, licht: 1 }, { von: 3, bis: 4, licht: 2 }, { von: 5, bis: 6, purify: 2 }] },
    /* Mirelas Glückswurf aus dem Becher auf ihrem Tableau: keine Karte, nur die Würfeltabelle */
    gluecksbecher: { n: 'Glückswurf', intern: true, wurf: [{ von: 1, bis: 1, angriff: 1 }, { von: 2, bis: 3, gold: 2 }, { von: 4, bis: 5, angriff: 2, licht: 1 }, { von: 6, bis: 6, gold: 2, fund: 5, x: '+2 Gold und ein Glücksfund' }] },
    wuerfelbecher: { n: 'Würfelbecher', g: 'muenze', t: 'schatz', k: 3, wurf: [{ von: 1, bis: 2, gold: 1 }, { von: 3, bis: 4, gold: 2 }, { von: 5, bis: 6, gold: 3, draw: 1 }] },
    gezinkt: { n: 'Gezinkte Würfel', g: 'schatten', t: 'artefakt', k: 4, draw: 1, neuWurf: 1, x: 'Bleibt liegen. Einmal in jedem deiner Züge darfst du einen eigenen Würfelwurf wiederholen.' },
    /* Kapitel II: Ketten – je mehr Karten derselben Gilde, desto stärker */
    schwertbund: { n: 'Schwertbund', g: 'klinge', t: 'waffe', k: 4, angriff: 2, perGuild: { angriff: 1 } },
    lichterkette: { n: 'Lichterkette', g: 'licht', t: 'zauber', k: 4, licht: 1, perGuild: { licht: 1 } },
    zinseszins: { n: 'Zinseszins', g: 'muenze', t: 'schatz', k: 4, gold: 1, perGuild: { gold: 1 } },
    fluesternetz: { n: 'Flüsternetz', g: 'schatten', t: 'zauber', k: 4, draw: 1, perGuild: { draw: 1, max: 2 } },
    /* Kapitel III: Bündnisse – Karten aus mehreren Gilden */
    gemeinsam: { n: 'Gemeinsame Sache', g: 'muenze', t: 'zauber', k: 5, gold: 2, vielfalt: { n: 3, draw: 2 } },
    tafellanze: { n: 'Lanze der Tafelrunde', g: 'klinge', t: 'waffe', k: 6, angriff: 3, vielfalt: { n: 3, angriff: 3 } },
    prozession: { n: 'Kerzenprozession', g: 'licht', t: 'zauber', k: 5, licht: 2, vielfalt: { n: 3, purifyHere: 1, licht: 1 } },
    doppelagent: { n: 'Doppelagent', g: 'schatten', t: 'zauber', k: 5, draw: 1, wild: true },
    /* Kapitel IV: Vorbereitung – Karten, die die nächste Karte stärken */
    schleifstein: { n: 'Schleifstein', g: 'klinge', t: 'waffe', k: 3, angriff: 1, next: { g: 'klinge', angriff: 2 } },
    weihrauch: { n: 'Weihrauch', g: 'licht', t: 'zauber', k: 3, licht: 1, next: { g: 'licht', licht: 2 } },
    schuldschein: { n: 'Schuldschein', g: 'muenze', t: 'schatz', k: 3, gold: 1, discount: 2, bonus: { gold: 1 } },
    hinterhalt: { n: 'Hinterhalt', g: 'schatten', t: 'waffe', k: 5, angriff: 1, perDraw: { angriff: 1, max: 4 } },
    /* Kapitel V: Werkstätten – Artefakte, die jede Karte ihrer Gilde verstärken */
    schmiede: { n: 'Schmiede von Camelot', g: 'klinge', t: 'artefakt', k: 7, onPlay: { g: 'klinge', angriff: 1 }, x: 'Bleibt liegen. Jede Klinge-Karte, die du danach spielst: +1 Angriff.' },
    glockenturm: { n: 'Glockenturm', g: 'licht', t: 'artefakt', k: 7, onPlay: { g: 'licht', licht: 1 }, x: 'Bleibt liegen. Jede Licht-Karte, die du danach spielst: +1 Licht.' },
    wechselstube: { n: 'Wechselstube', g: 'muenze', t: 'artefakt', k: 6, gold: 1, onBuy: { draw: 1 }, x: 'Bleibt liegen. Dein erster Kauf in jedem deiner Züge: Ziehe 1 Karte.' },
    diebesgilde: { n: 'Diebesgilde', g: 'schatten', t: 'artefakt', k: 7, onPlay: { g: 'schatten', gold: 1 }, x: 'Bleibt liegen. Jede Schatten-Karte, die du danach spielst: +1 Gold.' },
    /* Kapitel VI: Legenden */
    excalibur: { n: 'Excalibur', g: 'klinge', t: 'waffe', k: 9, angriff: 5, perGuild: { angriff: 2 } },
    gral: { n: 'Der Heilige Gral', g: 'licht', t: 'zauber', k: 8, licht: 3, healAll: 2, bonus: { purify: 2 } },
    merlin: { n: 'Merlins Spiegel', g: 'schatten', t: 'zauber', k: 8, draw: 3, peek: 3, peekMode: 'order', x: 'Sieh die obersten 3 Schattenkarten an und lege sie in beliebiger Reihenfolge zurück.' },
    avalon: { n: 'Schatz von Avalon', g: 'muenze', t: 'schatz', k: 8, gold: 3, vielfalt: { n: 4, gold: 3, draw: 1 } }
  };
  /* Ab welchem Kapitel eine Karte im Markt liegt (fehlt der Eintrag: ab Kapitel I) */
  var KARTEN_AB = { schwertbund: 2, lichterkette: 2, zinseszins: 2, fluesternetz: 2, gemeinsam: 3, tafellanze: 3, prozession: 3, doppelagent: 3, schleifstein: 4, weihrauch: 4, schuldschein: 4, hinterhalt: 4, schmiede: 5, glockenturm: 5, wechselstube: 5, diebesgilde: 5, excalibur: 6, gral: 6, merlin: 6, avalon: 6 };
  var MARKT = {
    soeldnerklinge: 3, quelle: 3, altar: 3, schmugglerpfad: 3, waage: 3, wirbel: 3, hymne: 3, prophezeiung: 2, mantel: 2, buendnis: 2, banner: 2, drachenschatz: 2,
    gralssplitter: 3, seeklinge: 2, bannsiegel: 3, waffenbruder: 2, rabe: 3, kelch: 3, feuertopf: 3, totenglocke: 3, geheimgang: 3, oel: 3, fluchbrecher: 2, schatzkarte: 3,
    schwertbund: 2, lichterkette: 2, zinseszins: 2, fluesternetz: 2, gemeinsam: 2, tafellanze: 2, prozession: 2, doppelagent: 2, schleifstein: 2, weihrauch: 2, schuldschein: 2, hinterhalt: 2,
    schmiede: 2, glockenturm: 2, wechselstube: 2, diebesgilde: 2, excalibur: 2, gral: 2, merlin: 2, avalon: 2,
    schicksalsklinge: 2, knochenorakel: 2, wuerfelbecher: 2, gezinkt: 2
  };
  var DAUER = ['fackel', 'silberling'];
  /* Flavor-Texte: kleine Geschichten aus Logres, zu den Dingen selbst oder einfach ein Spruch */
  var FLAVOR = {
    sold: 'Drei Kupfer am Tag und das Versprechen, morgen noch zu leben. Die Wacht zahlt pünktlich, seit der König es nicht mehr kann.',
    opfergabe: 'Ein Laib Brot, eine Münze, eine Locke vom Kind. Die Kapellen von Logres nehmen alles an.',
    muenze: '„Gold glänzt auch im Dunkeln. Deshalb trag ich es ja.“ – Mirela',
    diebesgut: 'Gehört jetzt dir. Gehörte vorher einem Toten. Der hat sich nicht beschwert.',
    hieb: 'Kein Zauber, keine Finte. Nur Eisen und Wille. Hat bisher meistens gereicht.',
    schildwall: '„Hinter mich!“ – Brakka, ungefähr dreimal pro Nacht',
    lichtfunke: 'Klein wie ein Glühwürmchen, heiß wie die Esse. Schatten machen ihm Platz.',
    gebet: 'Die Worte stammen aus Glastonbury. Die Antwort kommt manchmal von woanders.',
    eschenstab: 'Geschnitten von der Esche, unter der Merlin schlief. Sagt zumindest der Händler.',
    silberling: 'Zweimal geprägt: einmal vom König, einmal von den Zähnen eines Zweiflers.',
    feilschen: '„Vierzig? Für diesen Kelch? Sein letzter Besitzer wurde gefressen!“',
    wurfdolch: 'Fliegt schneller als jede Ausrede.',
    gefaelligkeit: 'Mirela vergisst keine Schuld. Und sie verteilt sehr gern welche.',
    schattenklinge: 'Sie wirft keinen Schatten. Fenn sagt, sie habe ihn verkauft.',
    spaehen: 'Wer zuerst hinsieht, stirbt zuletzt. Fenn sieht immer zuerst hin.',
    rauchbombe: 'Ein Knall, ein Gestank nach Schwefel, und die Wut des Bösen greift ins Leere.',
    turmschild: 'Geschmiedet aus einem Tor von Camelot. Das Tor vermisst niemand, Camelot schon.',
    blutgeld: 'Jede Münze ein Andenken an einen Kampf. Brakka zahlt mit Erinnerungen.',
    kerze: 'Ihr Licht flackert, wenn sich etwas Ungutes nähert. Sie flackert oft.',
    grosszuegigkeit: '„Nimm ruhig. Du zahlst es mir zurück, wenn wir das hier überleben.“ – Mirela',
    giftklinge: 'Ein Kratzer genügt. Der zweite ist reine Gewohnheit.',
    fackel: 'Billig, ehrlich und gegen fast alles im Dunkeln hilfreich. Fast.',
    soeldnerklinge: 'Sie diente sieben Herren. Alle sieben wollten sie zurück, keiner kam mehr dazu.',
    quelle: 'Das Wasser schmeckt nach Eisen und Hoffnung. Mehr als einen Schluck verträgt niemand.',
    altar: 'Leg ab, was dich schwer macht. Der Altar fragt nicht, ob du es zurückwillst.',
    schmugglerpfad: 'Unter Tintagel gibt es Höhlen, die auf keiner Karte stehen. Und Dinge, die sie benutzen.',
    waage: 'Sie wiegt Gold aufs Korn genau. Die Seele des Händlers wiegt sie gratis mit.',
    wirbel: 'Erst der Stahl, dann der Wind, dann die Stille.',
    hymne: 'Im Morgengrauen gesungen, vertreibt sie die Fäulnis. Nachts gesungen, lockt sie Zuhörer an.',
    prophezeiung: 'Die Seherin sah das Ende der Welt und einen verregneten Dienstag. Der Dienstag kam zuerst.',
    mantel: 'Gewebt aus der Dämmerung zwischen zwei Glockenschlägen. Nicht waschen.',
    buendnis: 'Drei Gilden, ein Siegel, kein Vertrauen. Aber das Gold fließt.',
    banner: 'Solange der rote Drache weht, steht Logres. Also bindet ihn gut fest.',
    drachenschatz: 'Der Drache ist tot. Behaupten jedenfalls die, die den Schatz verkaufen.',
    gralssplitter: 'Ein Splitter des Kelchs, den Artus\' Ritter suchten. Er wärmt die Hand, die ihn hält, und nur sie.',
    seeklinge: 'Eine Hand reichte sie aus dem Wasser. Manchmal winkt die Hand noch.',
    bannsiegel: 'Was gebannt ist, bleibt gebannt. Meistens. Prüft das Siegel trotzdem jeden Morgen.',
    waffenbruder: '„Ich kämpfe nicht für Camelot. Ich kämpfe für den neben mir.“',
    rabe: 'Er bringt Nachrichten von morgen. Leider nur in Rätseln und Gekrächze.',
    kelch: 'Wer aus ihm trinkt, wird reich. Wer zweimal trinkt, hört nachts das Bellen des Glatisant.',
    feuertopf: 'Ein Tonkrug, etwas Pech, ein Funke. Die älteste Antwort auf die Frage „Was ist das?“',
    totenglocke: 'Sie läutet für den, der als Nächstes fällt. Sorg dafür, dass es der andere ist.',
    geheimgang: 'Hinter dem dritten Weinfass links. Bitte den Knochenwächter nicht wecken.',
    oel: 'Von drei Priestern gesegnet, von einem vierten verdünnt. Wirkt trotzdem.',
    fluchbrecher: 'Ein Ring aus kaltem Eisen. Flüche perlen daran ab wie Regen von einer Rüstung.',
    schwertbund: 'Ein Schwert ist ein Argument. Drei Schwerter sind ein Beschluss.',
    lichterkette: 'Eine Kerze entzündet die nächste. So kommt das Licht bis hinunter in die Stollen von Dinas Emrys.',
    zinseszins: 'Mirela erklärt es gern. Danach schuldet man ihr etwas, und keiner weiß genau, wofür.',
    fluesternetz: 'Jeder Dieb in Logres kennt drei andere. Und jeder von ihnen hat etwas gehört.',
    gemeinsam: 'Händler, Ritter, Priester und Diebe an einem Tisch, und der Tisch ist nicht einmal rund. Logres muss wirklich in Not sein.',
    tafellanze: 'Jede Kerbe im Schaft stammt von einem anderen Ritter. Zusammen halten sie.',
    prozession: 'Sie ziehen singend durch das Ödland. Wo sie vorbeikommen, wächst am Morgen wieder Gras.',
    doppelagent: 'Er arbeitet für alle Gilden. Bezahlt wird er von allen, vertraut wird ihm von keiner.',
    schleifstein: 'Drei Striche gegen den Strich, und die Klinge erinnert sich, wofür sie gemacht ist.',
    weihrauch: 'Der Rauch steigt, und jedes Gebet steigt ein wenig höher mit ihm.',
    schuldschein: 'Bezahlt wird später. Falls es ein Später gibt, und genau darauf wettet Mirela.',
    hinterhalt: 'Fenn wartet. Fenn wartet sehr lange. Dann wartet keiner mehr auf irgendwas.',
    schmiede: 'Das Feuer brennt seit Artus’ Krönung. Niemand hat sich je getraut, es zu löschen.',
    glockenturm: 'Bei jedem Schlag weicht ein Schatten einen Schritt zurück. Der Glöckner schläft nie.',
    wechselstube: 'Hier tauscht man Gold gegen Gold, und alle gehen reicher hinaus. Fragt nicht, wie.',
    diebesgilde: 'Ihr Zeichen ist ein offenes Auge. Wer es an seiner Tür findet, zählt besser sein Silber.',
    excalibur: 'Eine Hand gab sie, eine Hand nahm sie zurück. Jetzt reicht sie das Wasser ein drittes Mal.',
    gral: 'Wer aus ihm trinkt, sieht Logres, wie es war, bevor es zum Ödland wurde. Und für einen Atemzug ist es wieder so.',
    merlin: 'Im Glas sieht man nicht die Zukunft. Man sieht, wer sie gerade macht.',
    avalon: 'Gold aus der Insel der Äpfel. Es wiegt nichts, bis man es ausgibt.',
    schatzkarte: 'X markiert die Stelle. Leider markiert der Fluch das X.',
    schicksalsklinge: 'Der Schmied hat sechs Kerben in die Klinge geschlagen. Welche trifft, entscheidet nicht er.',
    knochenorakel: 'Sechs Fingerknöchel einer Heiligen. Sie fallen, wie sie wollen, und meistens richtig.',
    wuerfelbecher: 'Mirela sagt, Glück sei nur eine andere Art zu rechnen. Dann schüttelt sie den Becher.',
    gezinkt: 'Ein Tropfen Blei in der Eins. Fenn schwört, er hat sie so gefunden.',
    esse: 'Ortwin heizt sie mit Kohle aus Dinas Emrys und mit Flüchen, die er nicht laut ausspricht.',
    amboss: 'Zwölf Generationen Schmiede haben auf ihm gehämmert. Er hat jeden Schlag behalten.',
    schmiedeklinge: 'Auf der Klinge steht eine Rune für jeden, den sie schützen soll. Es ist noch Platz.',
    schmiedeschild: 'Ortwin hat den Namen des Trägers eingraviert. Falsch geschrieben, aber mit Liebe.',
    meisterklinge: 'Ein Werk von drei Nächten. Ortwin hat sie nicht verkauft, er hat sie verschenkt.',
    runenpanzer: 'Jede Platte trägt eine Rune gegen ein anderes Übel. Gegen Kälte hilft keine.',
    pfennig: 'Ein Pfennig mit zwei Kopfseiten. Mirela verliert nie eine Wette, die sie selbst vorschlägt.',
    fortunadolch: 'Wohin er fliegt, entscheidet Fortuna. Dass er trifft, entscheidet Mirela.',
    gluecksbringer: 'Ein Kleeblatt in Harz gegossen, an einem roten Faden. Wer es trägt, stolpert seltener, sagt Mirela, und verkauft es dreimal am Tag.',
    hufeisen: 'Über die Tür genagelt, die Öffnung nach oben, damit das Glück nicht herausfällt. Die Verderbnis mag es nicht.',
    trinklied: 'Drei Strophen über Mut, vier über Bier. Die Wacht kennt nur die zweite Hälfte auswendig.',
    spottvers: '„Weißer Drache, bleich wie Quark, brüllt sehr laut und beißt nicht stark.“',
    ballade: 'Wer in einem Lied vorkommt, stirbt nicht so leicht. Tamo schreibt deshalb sehr lange Lieder.',
    wolf: 'Er frisst, was Yara ihm gibt, und alles, was sie ihm nicht ausdrücklich verbietet.',
    falke: 'Er sieht die Schatten, bevor sie Schatten sind. Dann schreit er. Ziemlich laut.',
    baer: 'Langsam, schläfrig, unbeeindruckt. Bis jemand Yara anfasst.',
    kraeuter: 'Riecht nach Wald und nach Stall. Das zweite ist leider Absicht.',
    runenhammer: 'Jede Rune ein Versprechen an einen Stein. Ortwin hält seine Versprechen.',
    runenhammer0: 'Jede Rune ein Versprechen an einen Stein. Ortwin hält seine Versprechen.',
    blutdolch: 'Er nimmt immer zwei Tropfen: einen vom Feind, einen von dir.',
    aderlass: 'Ein Schnitt, ein Blick in die Schatten, eine Antwort. Billig ist nichts davon.',
    schleier: 'Die Äbtissin von Glastonbury trug ihn hundert Jahre. Die Augen darunter haben ihn nicht vermisst.',
    kompass: 'Seine Nadel zeigt nicht nach Norden. Sie zeigt dorthin, wo du gebraucht wirst.',
    guertel: 'Gawain trug ihn und behielt seinen Kopf. Wer ihn trägt, verliert ihn nicht so leicht.',
    grubenlampe: 'Sie brennt seit dem Einsturz von Vortigerns Turm. Niemand weiß, womit.',
    harfe: 'Gespannt mit Morganas Haar. Sie spielt Lieder, die erst morgen geschrieben werden.',
    schuppe: 'Vom Schlangenhals des Glatisant. Sie riecht nach Geld, nach Hund und nach Verwesung.',
    makel: 'Ein geflüstertes Wort in der Abtei, ein Zweifel, der bleibt. Er wiegt schwerer als jede Rüstung.'
  };
  Object.keys(FLAVOR).forEach(function (k) { if (CARDS[k]) CARDS[k].fl = FLAVOR[k]; });
  function effText(e) {
    var b = []; if (e.gold) b.push('+' + e.gold + ' Gold'); if (e.angriff) b.push('+' + e.angriff + ' Angriff'); if (e.licht) b.push('+' + e.licht + ' Licht');
    if (e.draw) b.push('ziehe ' + e.draw + (e.draw === 1 ? ' Karte' : ' Karten'));
    if (e.schaden) b.push(e.schaden + ' Schaden an einem Schergen oder Bösewicht deiner Wahl');
    if (e.schild) b.push('ein Held deiner Wahl erhält ' + e.schild + ' Schild' + (e.schildHeal ? ' und heilt ' + e.schildHeal + ' LP' : ''));
    if (e.zufallRein) b.push(e.zufallRein === 1 ? '1 Verderbnis an einem zufälligen Ort verschwindet' : 'an ' + e.zufallRein + ' zufälligen Orten verschwindet je 1 Verderbnis');
    if (e.fund) b.push('eine zufällige Karte der Auslage (höchstens ' + e.fund + ' Gold) kommt kostenlos auf deine Ablage'); if (e.purifyHere) b.push('entferne ' + e.purifyHere + ' Verderbnis an deinem Ort'); if (e.purify) b.push('entferne ' + e.purify + ' Verderbnis von einem Ort');
    return b.join(', ');
  }
  /* Würfel: Ergebnisbereiche einer Karte als Text, z. B. „1–2: nichts · 3–4: +1 Angriff“ */
  function wurfBand(b) { return b.von === b.bis ? String(b.von) : b.von + '–' + b.bis; }
  function wurfText(tab) { return tab.map(function (b) { var t = b.x || effText(b); return wurfBand(b) + ': ' + (t || 'nichts'); }).join(' · '); }
  function wurfStufe(tab, w) { for (var i = 0; i < tab.length; i++) if (w >= tab[i].von && w <= tab[i].bis) return i; return 0; }
  function cardText(id) {
    var c = CARDS[id], p = [];
    if (c.gold) p.push('+' + c.gold + ' Gold');
    if (c.angriff) p.push('+' + c.angriff + ' Angriff');
    if (c.licht) p.push('+' + c.licht + ' Licht');
    if (c.draw) p.push('Ziehe ' + c.draw + (c.draw === 1 ? ' Karte' : ' Karten'));
    if (c.glut) p.push('+' + c.glut + ' Glut');
    if (c.healAll) p.push('jeder Held heilt ' + c.healAll + ' LP');
    var s = [p.join(', ') + (p.length ? '.' : ''), c.x || ''].filter(Boolean).join(' ');
    var G = GILDEN[c.g] || 'gleichen';
    if (c.wild) s += ' Zählt in diesem Zug als Karte jeder Gilde.';
    if (c.perGuild) s += ' Für jede ' + G + '-Karte, die du vorher in diesem Zug gespielt hast' + (c.perGuild.max ? ' (höchstens ' + c.perGuild.max + ')' : '') + ': ' + effText(c.perGuild) + '.';
    if (c.vielfalt) s += ' Stammen deine Karten in diesem Zug, diese mitgezählt, aus ' + c.vielfalt.n + ' Gilden: ' + effText(c.vielfalt) + '.';
    if (c.next) s += ' Deine nächste ' + GILDEN[c.next.g] + '-Karte in diesem Zug: ' + effText(c.next) + '.';
    if (c.perDraw) s += ' Für jede Karte, die du in diesem Zug gezogen hast' + (c.perDraw.max ? ' (höchstens ' + c.perDraw.max + ')' : '') + ': ' + effText(c.perDraw) + '.';
    if (c.bonus) s += ' Gildenbonus (nach einer ' + G + '-Karte): ' + effText(c.bonus) + '.';
    if (c.wurf) s += ' Würfle: ' + wurfText(c.wurf) + '.';
    if (c.nach) s += ' ' + c.nach;
    return s.trim();
  }

  /* ---------------- Helden ---------------- */
  var HEROES = {
    brakka: {
      n: 'Brakka', titel: 'Klingenwächterin', g: 'klinge', lp: 14, farbe: 'red', start: 'burg', deck: { sold: 6, hieb: 2, schildwall: 1, fackel: 1 },
      fl: 'Drei Generationen Knappen hat sie in Camelot das Fechten gelehrt, zum Ritter geschlagen hat man sie nie. Die Ritter sind gefallen. Sie steht noch.',
      ab: 'Kampfrausch', abx: 'Erzeugst du mit Karten in einem Zug 4 oder mehr Angriff, erhältst du +1 Angriff.', tabx: 'Haltungen: Einmal pro Zug drehst du deine Haltung auf Sturm oder Schutz. Behältst du sie bis zu deinem nächsten Zug, steigt sie auf Stufe II. Sturm: Deine erste Waffe in jedem Zug bringt +1 Angriff. Schutz: Helden an deinem Ort verlieren pro Schattenphase weniger LP.',
      paths: [{ n: 'Bollwerk', s: ['+2 LP', 'Schildwall wird Turmschild (+2 Angriff, 3 LP weniger)', 'Einmal pro Schattenphase übernimmst du die Hälfte des Schadens eines Mitspielers'] },
        { n: 'Berserkerin', s: ['Ersetze 1 Sold durch Blutgeld (+1 Gold, +1 Angriff)', 'Kampfrausch schon ab 3 Angriff', 'Hat ein Bösewicht höchstens 4 LP, besiegst du ihn mit 2 Angriff'] }]
    },
    ilvar: {
      n: 'Ilvar', titel: 'Lichtweber', g: 'licht', lp: 10, farbe: 'yellow', start: 'tempel', deck: { opfergabe: 6, lichtfunke: 2, gebet: 1, eschenstab: 1 },
      fl: 'Laienbruder in Glastonbury, bis die Äbtissin die Kerzen löschte. Das letzte Licht trug er unter dem Mantel hinaus. Es flackert, aber es brennt.',
      ab: 'Lichtweber', abx: 'Nur du kannst Licht bannen, also in Angriff verwandeln: 1 Licht je Angriff für bis zu 2 Angriff pro Zug, danach 2 Licht je Angriff. Einmal pro Zug läuterst du 1 Verderbnis kostenlos.', tabx: 'Kerzenleuchter: Übriges Licht entzündet am Zugende bis zu 3 Kerzen. Jeder Held darf in seinem Zug eine Kerze nehmen (+1 Licht oder 1 LP), und fällt Verderbnis auf Ilvars Ort, fängt eine Kerze sie ab.',
      paths: [{ n: 'Heiler', s: ['+1 LP', 'Am Ende deines Zugs heilt jeder Held unter halben LP 1 LP', 'Einmal pro Partie bleibt ein fallender Held mit 1 LP stehen'] },
        { n: 'Lichtbringer', s: ['Ersetze 1 Opfergabe durch eine Geweihte Kerze (+1 Licht statt +1 Gold)', 'Lichtweben zweimal pro Zug', 'Orte behalten ihren Segen bis 2 Verderbnis'] }]
    },
    mirela: {
      n: 'Mirela', titel: 'Glücksritterin', g: 'muenze', lp: 12, farbe: 'green', start: 'markt', deck: { muenze: 2, pfennig: 2, fortunadolch: 2, gluecksbringer: 1, hufeisen: 1, feilschen: 1, gefaelligkeit: 1 },
      fl: 'Sie hat Gold aus den versunkenen Kapellen von Lyonesse geholt. Was dort unten noch wohnt, verrät sie nicht.',
      ab: 'Marktkennerin', abx: 'Einmal pro Zug legst du eine gekaufte Karte oben auf den Nachziehstapel eines beliebigen Helden. Glückskind: Einmal pro Zug darfst du einen eigenen Würfelwurf wiederholen, und jede 6, die du würfelst, bringt dir +1 Gold und lässt 1 Verderbnis an einem zufälligen Ort verschwinden.', tabx: 'Glückswurf: Einmal pro Zug würfelst du kostenlos aus deinem Becher. Glückssträhne: Jede Zahl, die du würfelst, wird abgehakt. Sind alle sechs beisammen, erhältst du +2 Gold und einen Glücksfund.',
      paths: [{ n: 'Mäzenin', s: ['Gefälligkeit wird Großzügigkeit (2 Karten)', 'Gekaufte Karten dürfen auf die Ablage eines Mitspielers', 'Einmal pro Partie +6 Gold'] },
        { n: 'Feilscherin', s: ['Ersetze 1 Münze durch einen Silberling', 'Einmal pro Zug legst du 1 Karte der Auslage unter den Marktstapel und deckst eine neue auf', 'Deine erste Karte pro Zug kostet 2 weniger'] }]
    },
    fenn: {
      n: 'Fenn', titel: 'Schattenläufer', g: 'schatten', lp: 11, farbe: 'blue', start: 'hafen', deck: { diebesgut: 5, schattenklinge: 2, spaehen: 1, rauchbombe: 1, fackel: 1 },
      fl: 'Als Kind schlief er in Merlins Höhle unter Tintagel. Seitdem sieht er Dinge, bevor sie geschehen.',
      ab: 'Schattenblick', abx: 'Einmal pro Zug siehst du die oberste Schattenkarte an und darfst sie unter das Schattendeck legen.', tabx: 'Vorahnung: Die oberste Schattenkarte liegt für alle sichtbar auf deinem Tableau. Schattengriff: Einmal pro Zug nimmst du sie an dich. Bis zu deinem nächsten Zug darfst du sie gegen eine aufgedeckte Schattenkarte tauschen, die dann für immer verschwindet. Sonst kehrt sie oben auf den Stapel zurück.',
      paths: [{ n: 'Seher', s: ['Spähen zeigt 5 Karten', 'Schattenblick auch im Zug eines Mitspielers', 'Einmal pro Partie wirkt bei einer Schattenflut nur Schritt 1'] },
        { n: 'Assassine', s: ['Ersetze 1 Diebesgut durch Giftklinge (+1 Gold, +1 Angriff)', '+2 Angriff gegen Bösewichte mit vollen LP', 'Einmal pro Zug ignorierst du einen Fluch'] }]
    },
    /* Freischaltbare Helden: kap = Kapitel, ab dem sie mitspielen (nach dem Sieg im Kapitel davor) */
    tamo: {
      n: 'Tamo', titel: 'Barde', g: 'muenze', lp: 10, farbe: 'violet', start: 'markt', kap: 2, deck: { muenze: 5, trinklied: 2, spottvers: 1, ballade: 1, fackel: 1 },
      fl: 'Er hat an jedem Hof Britanniens gesungen, einmal sogar an der Tafelrunde. An den meisten Höfen nur einmal.',
      ab: 'Heldenlied', abx: 'Einmal pro Zug wählst du einen anderen Helden: Er erhält in seinem nächsten Zug +1 Gold oder +1 Angriff.', tabx: 'Liederbuch: Jede Karte, die du spielst, schreibt ihren Ton auf die Notenzeile (Schatz, Waffe, Zauber, Artefakt). Bilden die letzten Töne ein Lied, darfst du es einmal pro Zug anstimmen.',
      paths: [{ n: 'Spielmann', s: ['+1 LP', 'Heldenlied gibt +2 statt +1', 'Einmal pro Partie: Heldenepos – jeder Held zieht 2 Karten'] },
        { n: 'Spötter', s: ['Ersetze 1 Münze durch einen Spottvers (+2 Angriff)', 'Dein erster Angriff in jedem Zug macht +1 Schaden', 'Am Ende jeder Runde verlieren Schergen an deinem Ort 1 LP'] }]
    },
    yara: {
      n: 'Yara', titel: 'Tierbändigerin', g: 'licht', lp: 12, farbe: 'teal', start: 'hain', kap: 3, deck: { opfergabe: 6, lichtfunke: 1, fackel: 1, lockruf: 1, wildfaehrte: 1 }, deckOhne: { opfergabe: 6, lichtfunke: 1, fackel: 1, wolf: 1, falke: 1 },
      fl: 'Die Wölfe von Brocéliande folgen ihr, seit sie einem von ihnen den Pfeil aus der Flanke zog. Die Sprache der Tiere lehrte sie eine Stimme im Weißdorn.',
      ab: 'Rudel', abx: 'Artefakte kosten dich 1 Gold weniger.', tabx: 'Gefährten: Der Wolf liegt auf deinem Tableau, weitere Tiere zähmst du für 3 Licht aus der Wildnis, höchstens 3. Jeder Gefährte wirkt in jedem deiner Züge. Einmal pro Zug gibst du einem Gefährten für 1 Licht einen Befehl.',
      paths: [{ n: 'Rudelführerin', s: ['+2 LP', 'Der Bär liegt von Anfang an auf einem vierten Gefährtenplatz', 'Rudelruf: Einmal pro Zug gibst du einen zusätzlichen Befehl'] },
        { n: 'Kräuterkundige', s: ['Ersetze 1 Opfergabe durch Heilkräuter (+1 Licht, ein Held heilt 2 LP)', 'Beim Heilen heilt jedes Licht 2 LP', 'Einmal pro Partie: Waldsegen – Brocéliande wird vollständig geläutert, jeder Held heilt 3 LP'] }]
    },
    ortwin: {
      n: 'Ortwin', titel: 'Runenschmied', g: 'klinge', lp: 13, farbe: 'orange', start: 'burg', kap: 4, deck: { sold: 4, hieb: 1, runenhammer: 1, schildwall: 1, fackel: 1, esse: 1, amboss: 1 }, deckOhne: { sold: 6, hieb: 1, runenhammer0: 1, schildwall: 1, fackel: 1 },
      fl: 'Sein Großvater flickte die Scheide Excaliburs. Ortwin flickt die Mauern von Camelot, Rune für Rune.',
      ab: 'Bollwerk', abx: 'Einmal pro Zug baust du für 3 Gold ein Bollwerk an deinem Ort. Es fängt die nächste Verderbnis dort ab.', tabx: 'Schmied: Esse, Runenhammer und Bollwerk bringen Glut, am Amboss wird sie zu Klingen und Schilden für dich oder deine Verbündeten. Übrige Glut bleibt in der Esse liegen, bis zu 5.',
      paths: [{ n: 'Baumeister', s: ['Ein Bollwerk kostet dich 2 Gold', 'Du darfst auch an einem Nachbarort bauen', 'Ein Bollwerk fängt 2 Verderbnis ab'] },
        { n: 'Runenkrieger', s: ['Ersetze 1 Sold durch einen Runenhammer', '+1 Angriff in jedem deiner Züge, solange an deinem Ort ein Bollwerk steht', 'Erscheint ein Scherge an einem Ort mit Bollwerk, verliert er 2 LP'] }]
    },
    nesrin: {
      n: 'Nesrin', titel: 'Blutmagierin', g: 'schatten', lp: 13, farbe: 'crimson', start: 'mine', kap: 5, deck: { diebesgut: 5, blutdolch: 2, aderlass: 1, schattenklinge: 1, fackel: 1 },
      fl: 'Unter Dinas Emrys bluten die Drachen seit Vortigerns Zeit. Nesrin hat gelernt, aus diesen Adern zu trinken. Bisher hat ihr eigenes Blut immer gereicht.',
      ab: 'Blutpreis', abx: 'Einmal pro Zug zahlst du 2 LP für +2 Angriff oder +2 Gold. Unter 3 LP geht das nicht.', tabx: 'Blutadern: Jedes LP, das du freiwillig zahlst, füllt eine deiner 3 Adern. Dunkle Ernte: Einmal pro Zug zahlst du 1 LP und trinkst 1 Verderbnis von deinem Ort. Blutopfer: Entlade deine Adern, +2 Angriff je Ader.',
      paths: [{ n: 'Hexerin', s: ['+2 LP', 'Blutpreis gibt +3 statt +2', 'Einen Makel tilgst du für 1 LP statt 2 Licht'] },
        { n: 'Lebensdiebin', s: ['Ersetze 1 Diebesgut durch einen Blutdolch', 'Erschlägst du einen Schergen oder besiegst einen Bösewicht, heilst du 2 LP', 'Einmal pro Partie: Blutmond – verdopple deinen Angriff'] }]
    }
  };
  /* Yaras Gefährten: Dauerwirkung in ihrem Zug, Befehl einmal pro Zug */
  var TIERE = {
    wolf: { n: 'Wolf', dauer: 'In deinem Zug +1 Angriff.', befehl: 'Beißen: 2 Schaden an einem Schergen an deinem Ort oder einem Nachbarort.', ziel: 'scherge' },
    falke: { n: 'Falke', dauer: 'In deinem Zug +1 Licht.', befehl: 'Späher: Läutere 1 Verderbnis an einem beliebigen Ort.', ziel: 'ort' },
    baer: { n: 'Bär', dauer: 'Du verlierst in jeder Schattenphase 1 LP weniger.', befehl: 'Wacht: Ein Held an deinem Ort erhält 2 Schild.', ziel: 'heldort' },
    hirsch: { n: 'Hirsch', dauer: 'Am Ende deines Zugs heilst du 1 LP.', befehl: 'Heilen: Ein Held deiner Wahl heilt 2 LP.', ziel: 'held' },
    eule: { n: 'Eule', dauer: 'Zähmen kostet dich 1 Licht weniger.', befehl: 'Nachtflug: Sieh die obersten 2 Schattenkarten an und lege eine davon unter den Stapel.', ziel: null },
    fuchs: { n: 'Fuchs', dauer: 'In deinem Zug +1 Gold.', befehl: 'Stibitzen: Ziehe 1 Karte.', ziel: null }
  };
  var WILDNIS = ['baer', 'eule', 'hirsch', 'fuchs'];
  function hatTier(h, id) { return !!(h.tiere && h.tiere.some(function (t) { return t.id === id; })); }
  function tierPlaetze(h) { return 3 + (up(h, 0, 2) ? 1 : 0); }
  /* Tamos Liederbuch: Töne sind Kartenarten */
  var TOENE = ['schatz', 'waffe', 'zauber', 'artefakt'];
  var LIEDER = {
    kehrreim: { n: 'Kehrreim', muster: '3 gleiche Töne', x: 'Du erhältst +1 Gold, der nächste Held +1 Gold in seinem Zug.' },
    dreiklang: { n: 'Dreiklang', muster: '3 verschiedene Töne', x: 'Du erhältst +1 Angriff, jeder andere Held +1 Angriff in seinem nächsten Zug.' },
    finale: { n: 'Großes Finale', muster: '4 verschiedene Töne', x: 'Jeder Held zieht 1 Karte.' }
  };
  function lieder(h) {
    var n = h.noten || [], out = [];
    var last = function (k) { return n.length >= k ? n.slice(-k) : null; };
    var verschieden = function (a) { return a && a.every(function (x, i) { return a.indexOf(x) === i; }); };
    var l3 = last(3), l4 = last(4);
    if (l3 && l3[0] === l3[1] && l3[1] === l3[2]) out.push('kehrreim');
    if (verschieden(l3)) out.push('dreiklang');
    if (verschieden(l4)) out.push('finale');
    return out;
  }
  var HALTUNGEN = {
    sturm: { n: 'Sturm', x: ['Deine erste Waffe in jedem Zug: +1 Angriff. In jeder Schattenphase verlierst du beim ersten Treffer 1 LP mehr.', 'Deine erste Waffe in jedem Zug: +1 Angriff. Du hast dich eingekämpft: kein Nachteil mehr.'] },
    schutz: { n: 'Schutz', x: ['Jeder Held an deinem Ort verliert in jeder Schattenphase 1 LP weniger. Kampfrausch ruht.', 'Jeder Held an deinem Ort verliert in jeder Schattenphase 2 LP weniger. Kampfrausch ruht.'] }
  };
  /* Tableaus kommen schrittweise: ab welchem Kapitel ein Held sein Tableau hat (freigeschaltet durch das Ereignis nach dem Kapitel davor) */
  var TAB_AB = { brakka: 2, ilvar: 2, mirela: 3, fenn: 3, tamo: 4, yara: 4, ortwin: 5, nesrin: 6 };
  var EREIGNISSE = {
    1: { t: 'Die Waffenmeisterin und der Leuchter', x: 'Im Schutt einer Waldkapelle in Brocéliande findet Ilvar einen Leuchter aus Glastonbury, dessen Kerzen nie ganz verlöschen. Brakka übt derweil mit den Veteranen in Camelot die alten Haltungen der Waffenhalle, bis ihr die Arme zittern.', helden: ['brakka', 'ilvar'] },
    2: { t: 'Würfel und Vorahnungen', x: 'Im Lager des Glatisant liegt ein alter Lederbecher, halb verdaut. Mirela schwört, er habe einem Feenkönig gehört. Fenn träumt seit dem Kampf in Caerleon von Schatten, die noch gar nicht gefallen sind, und morgens liegt eine Karte neben seinem Kopfkissen.', helden: ['mirela', 'fenn'] },
    3: { t: 'Lieder und Gefährten', x: 'Auf der Heimfahrt von Tintagel schreibt Tamo ein ganzes Liederbuch voll. In Brocéliande antworten die Tiere zum ersten Mal auf Yaras Ruf, und der Wolf weicht ihr nicht mehr von der Seite.', helden: ['tamo', 'yara'] },
    4: { t: 'Die Esse brennt', x: 'Unter den Trümmern von Camelot legt Ortwin eine alte Esse frei. Ihr Feuer brennt heißer, als es dürfte, und auf dem Amboss daneben stehen Runen, die nur er lesen kann.', helden: ['ortwin'] },
    5: { t: 'Das Blut der Erde', x: 'In den Schriften der Äbtissin findet Nesrin, wie man Blut in Macht verwandelt und Verderbnis in sich aufnimmt, ohne an ihr zu zerbrechen. Fast ohne.', helden: ['nesrin'] }
  };
  function tabAn(S, id) { return !S.tabs || S.tabs.indexOf(id) >= 0; }
  var HELDEN_BASIS = ['brakka', 'ilvar', 'mirela', 'fenn'], HELDEN_NEU = ['tamo', 'yara', 'ortwin', 'nesrin'];
  var SCARS = {
    hinkebein: { n: 'Hinkebein', lp: 1, x: '−1 LP, aber +1 Angriff gegen Bösewichte mit vollen LP' },
    rippe: { n: 'Gebrochene Rippe', lp: 2, x: '−2 LP, aber +1 Gold in jedem Zug' },
    brand: { n: 'Brandnarbe', lp: 1, x: '−1 LP, aber +1 Licht in jedem Zug' }
  };

  /* ---------------- Bösewichte ---------------- */
  var VILLAINS = {
    puppe: { n: 'Die Trainingspuppe', kurz: 'Puppe', hort: 'burg', lp: 10, lpFix: 34, uebung: true, fl: 'Stroh, Sackleinen und ein aufgemalter Schnurrbart. Sie hat schon hundert Rekruten überlebt.', fluch: 'Keiner. Sie ist aus Stroh.', wutName: 'Strohhieb', wut: 'Die Puppe schwingt am Seil zurück: Der Held, der zuletzt am Zug war, verliert 1 LP.', beute: 'Ein anerkennendes Nicken der Waffenmeisterin.' },
    morwen: { n: 'Morgana, die Nebelhexe', kurz: 'Morgana', hort: 'hain', lp: 5, lpFix: 12, fl: 'Sie brachte den sterbenden König nach Avalon. Aus dem Nebel kam sie zurück, aber nicht allein.', fluch: 'Ihr dürft pro Zug nur 1 Karte kaufen.', wutName: 'Nebelruf', wut: 'Je 1 Verderbnis auf Brocéliande und seine Nachbarn.', beute: 'Jeder Held zieht 1 Karte.' },
    aebtissin: { n: 'Die Bleiche Äbtissin', kurz: 'Äbtissin', hort: 'tempel', lp: 5, lpFix: 12, fl: 'Sie hütet in Glastonbury das Grab des Königs. Es ist leer. Unter ihrem Schleier öffnen sich Augen, die nie geschlafen haben.', fluch: 'Helden können nicht geheilt werden.', wutName: 'Die Messe der Augen', wut: 'Jeder Held verliert 1 LP, 1 Verderbnis auf Glastonbury.', beute: 'Jeder Held heilt 3 LP.' },
    sauriel: { n: 'Glatisant, die bellende Bestie', kurz: 'Glatisant', hort: 'markt', lp: 6, lpFix: 14, fl: 'König Pellinore jagte ihn ein Leben lang. Nun jagt der Glatisant selbst: Münzen, Mauern und Gebete. In seinem Bauch bellen dreißig Hunde.', fluch: 'Alle Karten der Auslage kosten +1.', wutName: 'Die Bestie frisst', wut: 'Die 2 teuersten Karten der Auslage verschwinden, jeder Held verliert 1 LP.', beute: 'Jeder Held hat in seinem nächsten Zug +2 Gold.' },
    schwarzsegel: { n: 'König Marke, der Schwarzsegler', kurz: 'Marke', hort: 'hafen', lp: 6, lpFix: 14, fl: 'Tristan starb, weil man ihm ein schwarzes Segel meldete. König Marke hat es geborgen und segelt seither unter keinem anderen. Sein Bart bewegt sich gegen den Wind.', fluch: 'Helden ziehen am Zugende nur 4 Karten.', wutName: 'Die Flut der Tiefe', wut: 'Jeder Held wirft 1 zufällige Handkarte ab, Helden in Tintagel verlieren 2 LP.', beute: 'Jeder Held entfernt 1 Karte dauerhaft aus seinem Deck.' },
    kettenritter: { n: 'Der Grüne Kettenritter', kurz: 'Kettenritter', hort: 'burg', lp: 7, lpFix: 16, fl: 'Gawain schlug ihm einst den Kopf ab. Er hob ihn auf und ritt davon. Jetzt sitzt er in Camelot und fordert den Gegenschlag, von jedem.', fluch: 'Pro Zug läutert oder kämpft jeder Held höchstens 2 Verderbnis nieder.', wutName: 'Die Forderung', wut: '2 Verderbnis auf Camelot, Helden in Camelot verlieren 2 LP.', beute: 'Entfernt 2 Verderbnis von beliebigen Orten.' },
    graukrall: { n: 'Der Weiße Drache', kurz: 'Weißer Drache', hort: 'mine', lp: 8, lpFix: 18, fl: 'Merlin sah zwei Drachen unter Dinas Emrys kämpfen und weissagte, der rote werde siegen. Der rote fiel mit dem Pendragon. Der weiße gräbt sich nach oben.', fluch: 'Ein Angriff mit nur 1 Schaden auf einen Bösewicht verpufft.', wutName: 'Der Drache bricht hervor', wut: 'Der Held, der zuletzt am Zug war, verliert 3 LP.', beute: 'Verzweiflung −1' },
    mordred: { n: 'Mordred, der Eidbrecher', kurz: 'Mordred', hort: null, lp: 9, lpFix: 18, boss: true, fl: 'Er erschlug seinen Vater bei Camlann und fiel selbst dort. Das Sterben hat er sich inzwischen abgewöhnt. Jetzt sucht er einen neuen Thron.', fluch: 'Unverwundbar, solange ein anderer Bösewicht offen liegt. Alle Schergen haben +1 LP.', wutName: 'Der Verrat', wut: 'Jeder Held wirft 1 zufällige Handkarte ab. Jeder andere lebende Bösewicht ruft einen Schergen an seinen Hort.', beute: 'Sieg' },
    azhrel: { n: 'Pellam, der Aschekönig', kurz: 'Aschekönig', hort: null, lp: 10, lpFix: 16, boss: true, fl: 'Der Fischerkönig von Carbonek. Seine Wunde heilte nie, und mit ihr verdorrte das Land. Nun soll alles mit ihm verbrennen.', fluch: 'Unverwundbar, solange ein anderer Bösewicht offen liegt. Sobald er angreifbar wird, steigt die Schattenstufe um 1.', wutName: 'Die Asche erhebt sich', wut: 'Der zuletzt besiegte Bösewicht kehrt mit halben LP zurück, jeder Held verliert 1 LP.', beute: 'Sieg' }
  };
  var ORTKARTE = {
    burg: 'Schatten an den Zinnen', markt: 'Fäulnis im Kornspeicher', hafen: 'Etwas regt sich in der Bucht',
    hain: 'Flüstern zwischen den Eichen', tempel: 'Die Kerzen erlöschen', mine: 'Klopfen aus der Tiefe'
  };
  var UNHEIL = {
    sturmflut: { n: 'Sturmflut', x: 'Die ganze Auslage wird abgeworfen und neu aufgefüllt.', fl: 'Das Meer holt sich, was am Ufer liegt. Diesmal den ganzen Markt.' },
    verrat: { n: 'Verrat', x: 'Jeder Held wirft 1 zufällige Handkarte ab.', fl: 'Ein Lächeln, ein Händedruck, eine leere Tasche.' },
    messe: { n: 'Dunkle Messe', x: '1 Verderbnis auf jeden Ort mit genau 2 Verderbnis.', fl: 'Unter der Abtei singen sie wieder. Niemand weiß, wer „sie“ sind.' },
    finsternis: { n: 'Mondfinsternis', x: 'In dieser Schattenphase wird 1 Karte mehr aufgedeckt.', fl: 'Der Mond schließt sein Auge. Etwas anderes öffnet seins.' },
    wuerfelspiel: { n: 'Würfelspiel der Nacht', vor: 'Die Schatten würfeln um Logres.', fl: 'Am Strand von Tintagel sitzen sie im Kreis, die Ertrunkenen, und werfen Knöchel. Wer verliert, muss mit.',
      wurf: [{ von: 1, bis: 2, x: '2 Verderbnis an einem zufälligen Ort' }, { von: 3, bis: 4, x: 'der Held, der zuletzt am Zug war, verliert 2 LP' }, { von: 5, bis: 6, x: 'die Schatten verspielen sich, nichts geschieht' }] },
    fortuna: { n: 'Das Rad der Fortuna', vor: 'Das Rad dreht sich, für alle.', fl: 'Fortuna ist blind, sagt man. Das stimmt nicht. Sie schaut nur nicht hin.',
      wurf: [{ von: 1, bis: 1, x: 'in der nächsten Schattenphase wird 1 Karte mehr aufgedeckt' }, { von: 2, bis: 3, x: 'jeder Held wirft 1 zufällige Handkarte ab' }, { von: 4, bis: 5, x: 'die älteste Karte der Auslage verschwindet' }, { von: 6, bis: 6, x: 'Fortuna lächelt: Jeder Held heilt 2 LP' }] }
  };
  Object.keys(UNHEIL).forEach(function (k) { var u = UNHEIL[k]; if (u.wurf) u.x = u.vor + ' Würfle: ' + wurfText(u.wurf) + '.'; });
  var ORTFL = {
    burg: 'Auf den Zinnen von Camelot steht ein Wächter, der bei Camlann fiel. Er wacht nicht mehr für uns.',
    markt: 'Das Korn in Caerleon ist schwarz geworden. Die Ratten fressen es trotzdem. Dann fangen sie an zu singen.',
    hafen: 'Die Fischer von Tintagel holen die Netze ein. Etwas im Netz holt die Fischer ein.',
    hain: 'Die Eichen von Brocéliande flüstern Namen. Wer seinen hört, geht in den Wald und kommt nicht wieder.',
    tempel: 'In Glastonbury erlischt eine Kerze nach der anderen, als hätte jemand gelernt, das Licht auszuatmen.',
    mine: 'Drei Klopfer, Pause, drei Klopfer. Die Bergleute von Dinas Emrys klopfen nicht mehr zurück.'
  };
  /* Schergen: kleine Diener der Bösewichte, erscheinen durch Schattenkarten an festen Orten.
     Sie bringen nach jedem Heldenzug (am Ende der Schattenphase) 1 Verderbnis auf ihren Ort und lassen sich nur von einem Helden am selben Ort bekämpfen. */
  var SCHERGEN = {
    morwen: { n: 'Nebelgeist', pl: 'Nebelgeister', lp: 1, fl: 'Wer das Tal ohne Wiederkehr betritt, bleibt dort. Manche als Nebel. Man sieht sie nur aus dem Augenwinkel.' },
    aebtissin: { n: 'Bleiche Novizin', pl: 'Bleiche Novizinnen', f: true, lp: 2, fl: 'Sie beten am leeren Grab, im Takt. Wer mitzählt, vergisst seinen eigenen Namen.' },
    sauriel: { n: 'Kläffer', pl: 'Kläffer', lp: 1, fl: 'Einer der dreißig Hunde aus dem Bauch des Glatisant. Klein, gierig und erstaunlich schnell, wenn eine Münze fällt.' },
    schwarzsegel: { n: 'Wasserleiche', pl: 'Wasserleichen', f: true, lp: 2, fl: 'Sie warteten auf ein weißes Segel. Es kam nie. Jetzt warten sie auf dich.' },
    kettenritter: { n: 'Kettenknecht', pl: 'Kettenknechte', lp: 3, fl: 'Einst Knappe in Camelot. Den Schwur seines Herrn kennt er nicht, er schlägt trotzdem zu.' },
    graukrall: { n: 'Drachenbrut', pl: 'Drachenbrut', f: true, lp: 2, fl: 'Aus Eiern geschlüpft, die tausend Jahre unter dem Teich lagen. Sie kommen durch Ritzen, die gestern noch keine waren.' },
    mordred: { n: 'Verräterritter', pl: 'Verräterritter', lp: 3, fl: 'Sie haben bei Camlann die Seiten gewechselt. Dem König die Treue geschworen haben sie trotzdem. Welchem, sagen sie nicht.' },
    azhrel: { n: 'Aschewächter', pl: 'Aschewächter', lp: 3, fl: 'Einst bewachten sie in Carbonek den Gral. Jetzt bewachen sie nur noch Glut.' }
  };
  /* ---------------- Kampagne ----------------
     Jedes Kapitel wird schwerer (mehr Fluten, mehr Verderbnis beim Aufbau, mehr Bösewichte) und bringt eine neue Regel.
     regeln: schergen (II), auftraege (III), verwuestung (IV), makel (V); das Finale nutzt alles. */
  var KAPITEL = {
    1: { t: 'Nebel über Brocéliande', v: ['morwen', 'graukrall'], dauer: '25–35', aktLp: 1.5, fluten: 5, kunde: 1, setup: [2, 1, 1], regeln: [], neu: [],
      intro: 'Artus ist gefallen, die Tafelrunde zerbrochen. Seit drei Nächten liegt Nebel über Brocéliande, und er riecht nach Avalon: Morgana ist zurück. Unter Dinas Emrys kratzt etwas, das die Bergleute nicht mehr beantworten. Wer in Logres übrig ist, sammelt sich zur Wacht.',
      akte: [
        { t: 'Irrlichter', v: ['morwen'], x: 'Der Nebel kriecht aus Brocéliande bis an die Mauern von Camelot. Irgendwo darin singt Morgana, und die Irrlichter tanzen zu ihrem Lied.' },
        { t: 'Das Kratzen unter Dinas Emrys', v: ['graukrall'], x: 'Morgana ist in den Nebel geflohen. In der Stille hört man es wieder: ein Kratzen unter Dinas Emrys, jede Nacht ein wenig näher. Dann bricht der Boden auf, und Schuppen, weiß wie Knochen, schieben sich ans Licht.' },
        { t: 'Nebel und Stein', v: ['morwen', 'graukrall'], x: 'Morgana kehrt zurück, und sie kommt nicht allein. Durch die Stollen unter Brocéliande kriecht der Weiße Drache ihr nach. Diesmal muss die Wacht beide endgültig besiegen.' }],
      outro: 'Der Nebel reißt auf, die Stollen schweigen. Am Feuer der Wacht sitzt ein Fremder mit einer Laute und singt schon über euren Sieg. Er heißt Tamo und will bleiben.' },
    2: { t: 'Gold und Gier', v: ['sauriel', 'kettenritter'], dauer: '30–40', aktLp: 1.6, aktStufe: 1, fluten: 6, kunde: 1, setup: [2, 1, 1], schergen: 2, lpPlus: 3, regeln: ['schergen'], neu: ['schergen'], held: 'tamo',
      intro: 'In Caerleon verschwinden Händler, und aus den Gassen bellt es wie von dreißig Hunden. In Camelot ist ein grüner Ritter eingezogen, der den Gegenschlag einfordert, den man ihm seit Gawains Zeiten schuldet. Ihre Diener schwärmen über Logres: Kläffer und Kettenknechte.',
      akte: [
        { t: 'Leere Stände', v: ['sauriel'], x: 'Jeden Morgen fehlen mehr Händler in Caerleon. Zwischen den Ständen bellt es: Der Glatisant, das Tier, das König Pellinore nie fing, frisst sich durch das Gold von Logres.' },
        { t: 'Der grüne Ritter', v: ['kettenritter'], x: 'Die Bestie hat sich in ihr Lager verkrochen. Doch in Camelot wartet ein Ritter in grüner Rüstung auf den Schlag, den man ihm schuldet.' },
        { t: 'Der Schwur und die Gier', v: ['sauriel', 'kettenritter'], x: 'Der Ritter hat dem Glatisant einen Schwur geleistet: Gold gegen Ketten. Gemeinsam kehren sie zurück, und ihre Diener schwärmen über Logres.' }],
      outro: 'Die Bestie ist tot, die Ketten liegen still. Aus Brocéliande kommt eine Frau mit einem Wolf an der Seite. Sie sagt, die Tiere hätten sie geschickt. Ihr Name ist Yara.' },
    3: { t: 'Die schwarzen Segel', v: ['schwarzsegel', 'aebtissin'], dauer: '40–50', aktLp: 2.15, fluten: 6, kunde: 1, setup: [3, 2, 1, 1], lpPlus: 10, schergen: 3, regeln: ['schergen', 'auftraege'], neu: ['auftraege'], held: 'yara', auftraege: ['novizen', 'leuchtfeuer'],
      intro: 'Schwarze Segel vor Tintagel, und in Glastonbury betet eine Äbtissin am leeren Grab des Königs, deren Schleier sich bewegt, wo kein Gesicht sein sollte. Logres bittet die Wacht um Hilfe, und wer hilft, wird belohnt.',
      akte: [
        { t: 'Segel vor Tintagel', v: ['schwarzsegel'], x: 'Nachts liegen schwarze Segel vor Tintagel, am Morgen fehlen Boote. König Marke holt sich, was Logres ihm nicht freiwillig gibt.' },
        { t: 'Der Schleier in Glastonbury', v: ['aebtissin'], x: 'Die Flotte ist abgedreht, doch die Glocken von Glastonbury läuten zur falschen Stunde. Die Äbtissin ruft ihre Novizinnen, und ihr Schleier bewegt sich, wo kein Gesicht sein sollte.' },
        { t: 'Die Flotte kehrt heim', v: ['schwarzsegel', 'aebtissin'], x: 'Die Äbtissin hat die Toten aus der See gerufen, und Marke segelt mit ihnen zurück nach Tintagel. Abtei und Hafen brennen in derselben Nacht.' }],
      outro: 'Die Flotte sinkt, die Abtei schweigt. Im Schutt von Camelot findet ihr einen Schmied, der Runen in die Steine schlägt. Ortwin sagt, Mauern allein hätten noch nie gereicht.' },
    4: { t: 'Steine und Ketten', v: ['graukrall', 'kettenritter', 'schwarzsegel'], dauer: '50–60', aktLp: 1.55, startStufe: 1, aktStufe: 2, fluten: 6, kunde: 1, setup: [3, 3, 2, 1], schergen: 2, lpPlus: 4, regeln: ['schergen', 'auftraege', 'verwuestung'], neu: ['verwuestung'], held: 'ortwin', auftraege: ['ketten', 'stollen'],
      intro: 'Der Weiße Drache ist zurück, der Kettenritter hat sich neu geschworen, und Markes Wrack treibt wieder vor Tintagel. Diesmal halten die Orte nicht mehr aus: Was überquillt, bleibt verwüstet.',
      akte: [
        { t: 'Der Drache im Berg', v: ['graukrall'], x: 'Die versiegelten Stollen von Dinas Emrys sind wieder offen. Der Weiße Drache ist zurück, größer als zuvor, und diesmal halten die Orte nicht mehr aus: Was überquillt, bleibt verwüstet.' },
        { t: 'Der neue Schwur', v: ['kettenritter'], x: 'Der Drache verkriecht sich in der Tiefe. In Camelot klirren Ketten: Der grüne Ritter hat sich einem neuen Herrn geschworen.' },
        { t: 'Das Wrack vor Tintagel', v: ['graukrall', 'kettenritter', 'schwarzsegel'], x: 'Markes Wrack treibt in die Bucht von Tintagel, und mit ihm kehren der Weiße Drache und der Kettenritter zurück. Drei Gegner, ein Land, eine letzte Nacht.' }],
      outro: 'Dinas Emrys ist versiegelt, die Ketten gesprengt. In der Nacht danach klopft eine Frau an das Tor der Wacht. Sie blutet aus beiden Händen und lächelt. Nesrin weiß, wer in Glastonbury Verrat plant.' },
    5: { t: 'Verrat in Glastonbury', v: ['aebtissin', 'morwen', 'sauriel'], dauer: '45–55', aktLp: 1.85, startStufe: 1, aktStufe: 2, fluten: 7, kunde: 1, setup: [2, 2, 1, 1], lpPlus: 4, regeln: ['schergen', 'auftraege', 'verwuestung', 'makel'], neu: ['makel'], held: 'nesrin', auftraege: ['atem', 'gier'],
      intro: 'Die Äbtissin, Morgana und der Glatisant haben sich verbündet. Ihr Gift wirkt leise: Zweifel, Flüstern, Makel, die sich in eure Decks schleichen. Wer zu lange zögert, trägt sie bis zum Ende.',
      akte: [
        { t: 'Flüstern im Nebel', v: ['morwen'], x: 'Morgana ist zurück, doch sie kämpft nicht wie früher. Sie flüstert, und wo sie flüstert, wachsen Zweifel und Makel.' },
        { t: 'Die hungrige Bestie', v: ['sauriel'], x: 'Kaum ist der Nebel fort, bricht der Glatisant durch die Märkte von Caerleon. Jemand hat ihn geweckt, jemand, der die Bestie füttert.' },
        { t: 'Verrat in Glastonbury', v: ['aebtissin', 'morwen', 'sauriel'], x: 'Die Spur führt nach Glastonbury. Die Äbtissin hat Morgana und den Glatisant gerufen und tritt nun selbst vor die Wacht. Alle drei stehen gegen euch.' }],
      outro: 'Glastonbury ist rein, doch unter dem leeren Grab des Königs glimmt es. Asche steigt aus dem Boden, und eine Krone aus Glut hebt sich. Der Aschekönig ist erwacht.' },
    6: { t: 'Asche über Logres', v: null, boss: 'azhrel', dauer: '50–60', aktLp: 2.05, startStufe: 1, aktStufe: 1, fluten: 8, kunde: 2, setup: [2, 2, 1], lpPlus: 4, regeln: ['schergen', 'auftraege', 'verwuestung', 'makel'], neu: ['finale'], auftraege: ['wacht', 'koenig'],
      intro: 'Asche fällt wie Schnee über Logres. Pellam, der Fischerkönig, hat sich aus Carbonek erhoben, und wo er geht, wird das Land zum Ödland. Er wartet, bis seine Diener Logres gebrochen haben. Wenn er erwacht, ruft er seine Wächter. Alles, was ihr gelernt habt, braucht ihr jetzt.',
      akte: [
        { t: 'Die erste Asche', v: ['$1'], x: 'Asche fällt wie Schnee über Logres. Aus ihr steigt ein alter Feind, gerufen vom Aschekönig.' },
        { t: 'Die zweite Asche', v: ['$2'], x: 'Der erste Wächter ist geflohen, doch die Asche fällt dichter. Ein zweiter Feind erhebt sich aus der Glut.' },
        { t: 'Der Aschekönig', v: ['$1', '$2'], boss: true, x: 'Unter Camelot öffnet sich die Glut. Pellam ruft seine Wächter zurück an seine Seite. Erst wenn sie fallen, wird der König verwundbar.' }],
      outro: 'Die Glut erlischt. Zum ersten Mal seit Monaten sieht man über Logres die Sterne, und auf den Feldern wächst wieder Gras. Doch in Camelot steht ein leerer Thron, und jemand erhebt Anspruch darauf: Mordred, der Eidbrecher, der bei Camlann fiel und nicht liegen blieb.' }
  };
  var REGELN = {
    schergen: { n: 'Schergen', x: 'Schattenkarten rufen Diener der Bösewichte an feste Orte. Am Ende jeder Schattenphase, also nach jedem Heldenzug, bringt jeder Scherge 1 Verderbnis auf seinen Ort. Nur ein Held am selben Ort kann ihn bekämpfen.' },
    auftraege: { n: 'Aufträge', x: 'Jedes Kapitel stellt zwei Nebenziele. Erfüllt ihr eines, gibt es sofort eine Belohnung, +1 Erfahrung für alle und ein Relikt, das ab dann im Markt liegt.' },
    verwuestung: { n: 'Verwüstung', x: 'Quillt ein Ort über, ist er verwüstet: Sein Segen bleibt erloschen, bis ein Held dort für 4 Gold wieder aufbaut.' },
    makel: { n: 'Makel', x: 'Jede Wut-Karte schiebt dem Helden, der zuletzt am Zug war, einen Makel in die Ablage, Verrat jedem Helden. Makel lassen sich nicht spielen; für 2 Licht tilgst du sie.' },
    finale: { n: 'Finale', x: 'Alle Regeln gelten. Der Aschekönig wartet hinter zwei Bösewichten. Wenn er erwacht, ruft er zwei Aschewächter nach Logres.' }
  };
  var AUFTRAEGE = {
    novizen: { n: 'Die Novizen befreien', x: 'Erschlagt 3 Schergen.', typ: 'schergen', ziel: 3, lohn: 'heal3', relikt: 'schleier' },
    leuchtfeuer: { n: 'Leuchtfeuer über Tintagel', x: 'Schlagt König Marke bis zum Ende von Runde 6 zurück.', typ: 'bis', v: 'schwarzsegel', runde: 6, lohn: 'verz', relikt: 'kompass' },
    ketten: { n: 'Die Ketten sprengen', x: 'Besiegt den Kettenritter endgültig als ersten Bösewicht.', typ: 'erster', v: 'kettenritter', lohn: 'purge2', relikt: 'guertel' },
    stollen: { n: 'Licht in die Stollen', x: 'Läutert oder kämpft insgesamt 8 Verderbnis nieder.', xAkt: 'Läutert oder kämpft insgesamt 30 Verderbnis nieder.', typ: 'rein', ziel: 8, zielAkt: 30, lohn: 'draw2', relikt: 'grubenlampe' },
    atem: { n: 'Logres atmet auf', x: 'Nach einem Heldenzug liegt an keinem Ort mehr als 1 Verderbnis.', xAkt: 'Nach einem Heldenzug im letzten Akt liegen in ganz Logres höchstens 2 Verderbnis.', typ: 'tal', max: 1, summeAkt: 2, final: true, zug: true, lohn: 'verz', relikt: 'harfe' },
    gier: { n: 'Gegen die Gier', x: 'Schlagt den Glatisant zurück, bevor ein Ort verwüstet wird.', typ: 'ohneverw', v: 'sauriel', lohn: 'gold2', relikt: 'schuppe' },
    wacht: { n: 'Die Wacht hält', x: 'Erschlagt 4 Schergen.', typ: 'schergen', ziel: 4, lohn: 'verz' },
    koenig: { n: 'Rein vor dem König', x: 'Nach einem Heldenzug liegt an keinem Ort mehr als 1 Verderbnis, solange der Erzbösewicht noch schläft.', xAkt: 'Nach einem Heldenzug im letzten Akt liegt in ganz Logres höchstens 1 Verderbnis, solange der Aschekönig noch schläft.', typ: 'tal', max: 1, summeAkt: 1, schlaf: true, final: true, zug: true, lohn: 'heal3' }
  };
  var LOHN = { heal3: 'Jeder Held heilt 3 LP.', verz: 'Verzweiflung −1.', purge2: 'Entfernt 2 Verderbnis von Orten eurer Wahl.', draw2: 'Jeder Held zieht 2 Karten.', gold2: 'Jeder Held erhält in seinem nächsten Zug +2 Gold.' };
  var RELIKTE = ['schleier', 'kompass', 'guertel', 'grubenlampe', 'harfe', 'schuppe'];
  var XPSTUFEN = [3, 7, 12, 18, 25, 33];
  var BAL = { freiCount: 2, bossLp: 0, cap: 3, purify: 1, purifyA: 2, bann: 2, stufen: [1, 2, 2, 3, 3, 3, 4], setup: [2, 1, 1], verzMax: 8, lpMode: 'fix', marktPlus: 5, auslage: 8, grauMin: 2, ortDmg: 2, rausch: 1, raub: 3, verfall: 1, kopien: 2, schergen: 2, schergenMax: 2, schergenWut: 1, schergenAnkunft: 0, schergenTakt: 'phase', schergenSegen: 0, aufbau: 4, bollwerk: 3, tilgen: 2, blutpreis: 2, kette: 'limit', uhr: 2, uhrAb: 1, uhrK1: 3, ruhe: 2, uhrFlut: 1, flutGnade: 3, lpPlus: 2, ilvarCap: 2, aktHeal: 4, aktVerz: 2, aktRein: 1, rueckLp: 0.7, nachschub: 32, nachschubFluten: 1, uhrAkt: 3, aktStufe: 0, schmiedeGlut: 2, meisterGlut: 4, kerzenMax: 3, zaehmen: 3, adernMax: 3, opferAngriff: 2, straesseGold: 2, kerzenFunke: 0, straesseZiel: 6, befehlMuede: 0, ernteMin: 1, yaraStart: 1, sturmMax: 1, ernteLp: 1, glutBleibt: 5, sechsRein: 1, becher: 0, schutzII: 2, sturmRausch: 0, falkeNah: 0, wolfBiss: 2, schutzI: 1, tierPassiv: 1, befehleMax: 1, tauschBeute: 0, sturmHart: 0, befehlKosten: 1, tauschBann: 1, bannIlvar: 1, kunde: 0 };
  var STUFEN = BAL.stufen;

  /* ---------------- Hilfen ---------------- */
  function hero(S, i) { return S.heroes[i === undefined ? S.turn : i]; }
  function reg(S, k) { return !!((S.regeln && S.regeln[k]) || (k === 'schergen' && S.schergenAn)); }
  function bossId(S) { return S.boss ? (S.bossId || 'azhrel') : null; }
  function stats(S) { return S.stats || (S.stats = { kills: 0, purged: 0 }); }
  function hasArt(h, id) { return h.arts.some(function (a) { return a.d === id; }); }
  function countArt(h, id) { return h.arts.filter(function (a) { return a.d === id; }).length; }
  function up(h, path, step) { return (h.up && h.up[path] || 0) >= step; }
  function hasScar(h, id) { return (h.scars || []).indexOf(id) >= 0; }
  function partyHas(S, id, path, step) { return S.heroes.some(function (h) { return h.id === id && up(h, path, step); }); }
  function villain(S, id) { return S.villains.filter(function (v) { return v.id === id; })[0]; }
  function curse(S, id) { var v = villain(S, id); return !!(v && v.alive && !(S.ts && (S.ts.ignore === id || S.ts.broken === id))); }
  function log(S, text, kind) {
    S.log.push({ t: text, k: kind || 'held' }); if (S.log.length > 80) S.log.shift();
    if (S.curEv && kind !== 'info') S.curEv.res.push(text);
  }
  function event(S, kind, label, name, effect, art) {
    S.rid++;
    var e = { n: S.rid, kind: kind, label: label, name: name, effect: effect, art: art || null, res: [] };
    S.events.push(e); if (S.events.length > 60) S.events.shift();
    return e;
  }
  function newCard(S, d) { S.uid = (S.uid || 0) + 1; return { u: 'c' + S.uid, d: d }; }
  function segenGrenze(S) { return partyHas(S, 'ilvar', 1, 3) ? 2 : 1; }
  function besetzt(S, o) { return !!S.bal.schergenSegen && (S.schergen || []).some(function (m) { return m.o === o; }); }
  function segenAktiv(S, o, ohneNebel) { return (ohneNebel || !linger(S, 'nebel')) && S.orte[o] <= segenGrenze(S) && !besetzt(S, o) && !(S.verwuestet && S.verwuestet[o]); }
  function segenFaktor(S, o) { if (!segenAktiv(S, o)) return 0; return hero(S).ort === o ? 2 : 1; }
  function stufe(S) { var st = S.bal.stufen; return st[Math.min(S.stufeIdx, st.length - 1)] + (S.bossBonus || 0); }
  function randomDiscard(S, h) {
    if (!h.hand.length) return null;
    var c = h.hand.splice(Math.floor(Math.random() * h.hand.length), 1)[0]; h.discard.push(c); return c;
  }
  function checkEnd(S) {
    if (S.over) return;
    if (S.verz >= S.bal.verzMax) { S.over = { win: false, reason: 'Die Verzweiflung hat ' + S.bal.verzMax + ' erreicht.' }; log(S, 'Niederlage: ' + S.over.reason, 'ende'); return; }
    var alive = S.villains.filter(function (v) { return v.alive; });
    if (!alive.length && !letzterAkt(S)) { if (!S.aktEnde) { S.aktEnde = true; log(S, 'Akt ' + ROMZ[S.akt] + ' ist geschafft. Am Ende dieses Zugs rastet die Wacht.', 'beute'); } return; }
    if (!alive.length) { S.over = { win: true, reason: S.boss ? VILLAINS[bossId(S)].n + ' ist besiegt.' : 'Alle Bösewichte sind besiegt.', beute: S.letzteBeute || null }; S.pendingQ = []; log(S, 'Sieg! ' + S.over.reason, 'ende'); }
  }
  var ROMZ = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  var FEM = { morwen: 1, aebtissin: 1 };
  function heroMax(def, h) {
    var extra = { brakka: 2, ilvar: 1, tamo: 1, yara: 2, nesrin: 2 }[h.id] || 0;
    return def.lp + (up(h, 0, 1) ? extra : 0) - h.scars.reduce(function (s, id) { return s + (SCARS[id] ? SCARS[id].lp : 0); }, 0);
  }

  /* ---------------- Aufbau ---------------- */
  /* Das Tableau jedes Helden: eigene Zone mit eigener Mechanik */
  function tableau(S, h) {
    if ((S.bal.ohneTab || []).indexOf(h.id) >= 0 || !tabAn(S, h.id)) return;
    if (h.id === 'brakka') { h.haltung = 'sturm'; h.hStufe = 1; h.hSeit = S.zug || 0; }
    if (h.id === 'ilvar') h.kerzen = 0;
    if (h.id === 'mirela') h.strasse = [];
    if (h.id === 'fenn') h.griff = null;
    if (h.id === 'tamo') h.noten = [];
    if (h.id === 'yara') { h.tiere = [{ id: 'wolf' }, { id: 'falke' }]; h.wildnis = shuffle(WILDNIS.slice()); if (S.bal.yaraStart === 1) { h.tiere = [{ id: 'wolf' }]; h.wildnis.unshift('falke'); } if (up(h, 0, 2)) { h.tiere.push({ id: 'baer' }); h.wildnis = h.wildnis.filter(function (x) { return x !== 'baer'; }); } }
    if (h.id === 'nesrin') h.adern = 0;
  }
  function buildDeck(S, h) {
    var def = HEROES[h.id], counts = clone(def.deckOhne && !tabAn(S, h.id) ? def.deckOhne : def.deck);
    if (h.id === 'brakka' && up(h, 1, 1)) { counts.sold--; counts.blutgeld = 1; }
    if (h.id === 'brakka' && up(h, 0, 2)) { counts.schildwall--; counts.turmschild = 1; }
    if (h.id === 'ilvar' && up(h, 1, 1)) { counts.opfergabe--; counts.kerze = 1; }
    if (h.id === 'mirela' && up(h, 0, 1)) { counts.gefaelligkeit--; counts.grosszuegigkeit = 1; }
    if (h.id === 'mirela' && up(h, 1, 1)) { counts.muenze--; counts.silberling = (counts.silberling || 0) + 1; }
    if (h.id === 'fenn' && up(h, 1, 1)) { counts.diebesgut--; counts.giftklinge = 1; }
    if (h.id === 'tamo' && up(h, 1, 1)) { counts.muenze--; counts.spottvers++; }
    if (h.id === 'yara' && up(h, 1, 1)) { counts.opfergabe--; counts.kraeuter = 1; }
    if (h.id === 'yara' && up(h, 0, 2) && !tabAn(S, 'yara')) { counts.opfergabe--; counts.baer = 1; }
    if (h.id === 'ortwin' && up(h, 1, 1)) { counts.sold--; if (counts.runenhammer0) counts.runenhammer0++; else counts.runenhammer++; }
    if (h.id === 'nesrin' && up(h, 1, 1)) { counts.diebesgut--; counts.blutdolch++; }
    var deck = [];
    Object.keys(counts).forEach(function (k) { for (var i = 0; i < counts[k]; i++) deck.push(newCard(S, k)); });
    return shuffle(deck);
  }
  function vlp(S, id) {
    if (VILLAINS[id].boss && S.bal.bossLp) return S.bal.bossLp;
    var lp = (S.bal.lpMode === 'fix' ? VILLAINS[id].lpFix : VILLAINS[id].lp * (S.nHelden || S.heroes.length)) + (S.lpExtra || 0);
    if (!S.akte) return lp;
    var K = S.kap ? KAPITEL[S.kap] : null, f = (S.bal.aktLpK && S.bal.aktLpK[S.kap]) || (K && K.aktLp) || S.bal.aktLp || 1;
    return Math.round(lp * f);
  }
  function schergenKarten(S, vid) {
    if (!reg(S, 'schergen')) return [];
    var hort = VILLAINS[vid].hort, spots = hort ? [hort].concat(shuffle(nachbarn(hort).slice())) : shuffle(ORTE.slice()), out = [];
    for (var si = 0; si < (S.bal.schergen || 0); si++) out.push({ k: 'scherge', v: vid, o: spots[si % spots.length] });
    return out;
  }
  function marktPool(S) {
    var mk = S.marktKap || 1, out = [];
    Object.keys(MARKT).forEach(function (k) { var ab = KARTEN_AB[k] || 1; if (ab > mk) return; for (var i = 0; i < Math.min(MARKT[k], S.bal.kopien || 99); i++) out.push(k); });
    return out;
  }
  function auftragText(S, id) { var d = AUFTRAEGE[id]; return (S && S.akte && d.xAkt) || d.x; }
  function letzterAkt(S) { return !S.akte || S.akt >= S.akte.length - 1; }
  /* Wer kommt in welchem Akt? Für die Vorschau: Bösewichte, die noch nicht auf dem Tisch liegen */
  function aktVon(S, vid) { if (!S.akte) return -1; for (var i = S.akt + 1; i < S.akte.length; i++) if (S.akte[i].v.indexOf(vid) >= 0 || (S.akte[i].boss && vid === bossId(S))) return i; return -1; }
  function kommende(S) {
    if (!S.akte) return [];
    var out = [], seen = {};
    S.villains.forEach(function (v) { seen[v.id] = true; });
    for (var i = S.akt + 1; i < S.akte.length; i++) {
      S.akte[i].v.concat(S.akte[i].boss ? [bossId(S)] : []).forEach(function (id) { if (seen[id]) return; seen[id] = true; out.push({ id: id, akt: i, lp: vlp(S, id) }); });
    }
    return out;
  }
  function rueckLp(S, id) { return Math.max(6, Math.round(vlp(S, id) * (S.bal.rueckLp || 1))); }
  /* Ausbildung: eine Heldin gegen die Trainingspuppe, Karten und Schatten in fester Reihenfolge */
  var TUT_DECK = ['sold', 'sold', 'hieb', 'soeldnerklinge', 'fackel', 'lichtfunke', 'lichtfunke', 'sold', 'hieb', 'schildwall', 'schicksalsklinge', 'sold', 'sold', 'hieb', 'lichtfunke'];
  var TUT_MARKT = ['wuerfelbecher', 'soeldnerklinge', 'quelle', 'feuertopf', 'rabe', 'waage', 'oel', 'gralssplitter'];
  function tutorialCreate(S, opts) {
    S.tutorial = true; S.kap = 0; S.tabs = []; S.regeln = {}; S.schergenAn = false; S.akte = null; S.akt = 0;
    S.bal.uhr = 0; S.bal.verfall = 1;
    S.bollwerk = {}; S.verwuestet = {}; S.stats = { kills: 0, purged: 0 }; S.neueRelikte = []; S.auftraege = []; S.nHelden = 1; S.lpExtra = 0;
    var def = HEROES.brakka;
    var h = { id: 'brakka', ort: 'burg', up: [0, 0], scars: [], hand: [], discard: [], arts: [], shield: 0, once: {}, bonusGold: 0, fell: false };
    h.max = heroMax(def, h); h.lp = h.max; h.deck = TUT_DECK.map(function (d) { return newCard(S, d); });
    S.heroes = [h];
    S.villains = [{ id: 'puppe', lp: VILLAINS.puppe.lpFix, max: VILLAINS.puppe.lpFix, alive: true }];
    S.boss = false;
    S.orte = {}; ORTE.forEach(function (o) { S.orte[o] = 0; }); S.orte.mine = 2;
    /* Schattendeck: erst eine Ortskarte, dann der Strohhieb, dann das Würfelspiel, danach gemischt */
    var rest = []; ORTE.forEach(function (o) { if (o !== 'burg') rest.push({ k: 'ort', o: o }); rest.push({ k: 'ort', o: o }); });
    rest.push({ k: 'wut', v: 'puppe' }); rest.push({ k: 'unheil', e: 'fortuna' }); rest.push({ k: 'raub' });
    S.sDeck = [{ k: 'ort', o: 'hain' }, { k: 'wut', v: 'puppe' }, { k: 'unheil', e: 'wuerfelspiel' }].concat(shuffle(rest)); S.sAblage = [];
    S.marktKap = 1;
    var pool = shuffle(marktPool(S)).filter(function (id) { return !CARDS[id].wurf && id !== 'gezinkt'; }).slice(0, 40);
    S.auslage = TUT_MARKT.slice(); S.mDeck = pool; S.flutenTotal = 0;
    S.tutWurf = [5, 2];
    drawN(S, h, 5);
    startTurn(S);
    log(S, 'Die Ausbildung beginnt. Brakka steht in Camelot, vor ihr die Trainingspuppe.', 'info');
    return S;
  }
  function create(opts) {
    var S = {
      v: 2, bal: Object.assign(clone(BAL), opts.bal || {}), mode: opts.mode, uid: 0, rid: 0, phase: 'held', shadowLeft: 0, shadowTotal: 0, phaseStart: 0,
      phaseFlags: {}, inShadow: false, turn: 0, round: 1, log: [], events: [], curEv: null, verz: 0, stufeIdx: 0, bossBonus: 0, fluten: 0, smoke: 0,
      over: null, pendingQ: [], lastDefeated: null, defeatedCount: 0, schergen: [], sid: 0
    };
    if (opts.mode === 'tutorial') return tutorialCreate(S, opts);
    var kap = opts.mode === 'kapitel1' ? 1 : (opts.mode === 'kapitel' ? (opts.kapitel || 1) : 0), K = kap ? KAPITEL[kap] : null;
    if (K && S.bal.kapK && S.bal.kapK[kap]) K = Object.assign({}, K, S.bal.kapK[kap]);
    S.kap = kap;
    var rl = K ? K.regeln.slice() : (opts.regeln ? opts.regeln.slice() : (opts.schergen === false ? [] : ['schergen']));
    if (!K && opts.schergen === false) rl = rl.filter(function (r) { return r !== 'schergen'; });
    S.regeln = {}; rl.forEach(function (r) { S.regeln[r] = true; });
    S.schergenAn = !!S.regeln.schergen;
    if (K) { S.bal.setup = K.setup.slice(); S.stufeIdx = K.startStufe || K.stufe || 0; if (K.schergen !== undefined) S.bal.schergen = K.schergen; }
    S.bollwerk = {}; S.verwuestet = {}; S.stats = { kills: 0, purged: 0 }; S.neueRelikte = []; S.auftraege = [];
    var n = opts.heroes.length;
    /* Welche Helden haben schon ihr Tableau? Im Kapitel nach dem Freischaltplan, sonst wie übergeben (ohne Angabe: alle) */
    if (opts.tabs) S.tabs = opts.tabs.slice();
    else if (kap) S.tabs = Object.keys(TAB_AB).filter(function (id) { return TAB_AB[id] <= kap; });
    S.heroes = opts.heroes.map(function (o) {
      var def = HEROES[o.id], h = { id: o.id, ort: o.ort || def.start, up: o.up || [0, 0], scars: (o.scars || []).slice(), hand: [], discard: [], arts: [], shield: 0, once: {}, bonusGold: 0, fell: false };
      if (o.bot) h.bot = true;
      h.max = heroMax(def, h); h.lp = h.max; h.deck = buildDeck(S, h);
      tableau(S, h);
      return h;
    });
    var pool = ['morwen', 'aebtissin', 'sauriel', 'schwarzsegel', 'kettenritter', 'graukrall'];
    /* Kapitel in Akten: zuerst einzelne Bösewichte, im letzten Akt kehren sie zurück */
    var akte = null;
    if (K && K.akte && !opts.villains && !opts.ohneAkte) {
      var rnd = shuffle(pool.slice());
      akte = K.akte.map(function (a) { return { t: a.t, x: a.x, boss: !!a.boss, v: a.v.map(function (id) { return id.charAt(0) === '$' ? rnd[Number(id.slice(1)) - 1] : id; }) }; });
    }
    S.akte = akte; S.akt = 0; S.lpExtra = ((S.bal.lpPlusK && S.bal.lpPlusK[kap] !== undefined) ? S.bal.lpPlusK[kap] : ((K && K.lpPlus) || 0)) + (S.bal.lpPlus || 0); S.nHelden = n;
    var vids = akte ? akte[0].v.slice() : (opts.villains || (K && K.v ? K.v.slice() : shuffle(pool).slice(0, S.bal.freiCount || (n <= 2 ? 2 : 3))));
    S.villains = vids.map(function (id) { var lp = vlp(S, id); return { id: id, lp: lp, max: lp, alive: true }; });
    S.boss = K ? !!K.boss : true;
    if (S.boss) { S.bossId = (K && K.boss) || opts.boss || 'azhrel'; if (!akte) { var bl = vlp(S, S.bossId); S.villains.push({ id: S.bossId, lp: bl, max: bl, alive: true }); } }
    if (S.regeln.auftraege) {
      var qs = K && K.auftraege ? K.auftraege.slice() : shuffle(Object.keys(AUFTRAEGE).filter(function (q) { var d = AUFTRAEGE[q]; return (!d.v || vids.indexOf(d.v) >= 0) && (d.typ !== 'ohneverw' || S.regeln.verwuestung) && (!d.schlaf || S.boss); })).slice(0, 2);
      S.auftraege = qs.map(function (q) { return { id: q, done: false, failed: false }; });
    }
    S.orte = {}; ORTE.forEach(function (o) { S.orte[o] = 0; });
    var ortk = []; ORTE.forEach(function (o) { for (var i = 0; i < 3; i++) ortk.push({ k: 'ort', o: o }); });
    shuffle(ortk);
    var ablage = ortk.splice(0, S.bal.setup.length);
    ablage.forEach(function (c, i) { S.orte[c.o] = Math.min(S.bal.cap, S.orte[c.o] + S.bal.setup[i]); });
    var deck = ortk;
    S.villains.forEach(function (v) { wutKarten(v.id).forEach(function (c) { deck.push(c); }); });
    Object.keys(UNHEIL).forEach(function (u) { deck.push({ k: 'unheil', e: u }); });
    for (var ri = 0; ri < (S.bal.raub || 0); ri++) deck.push({ k: 'raub' });
    S.villains.forEach(function (v) { schergenKarten(S, v.id).forEach(function (c) { deck.push(c); }); });
    S.sDeck = shuffle(deck); S.sAblage = ablage;
    /* Markt: Grundkarten plus die Karten aller Kapitel bis zum aktuellen; die Größe des Stapels bleibt gleich */
    var mk = kap || Math.max(1, Math.min(6, opts.marktKap || 1)), m = [], neu = [];
    S.marktKap = mk;
    marktPool(S).forEach(function (k) { var ab = KARTEN_AB[k] || 1; (ab === mk && ab > 1 ? neu : m).push(k); });
    var ziel = S.bal.marktGroesse || 48;
    shuffle(m); m = m.slice(0, Math.max(0, ziel - neu.length)).concat(neu);
    S.marktKap = mk;
    shuffle(m);
    if (S.bal.marktPlus) { var extra = S.bal.marktPlus * Math.max(0, n - 2); m = m.concat(shuffle(m.slice()).slice(0, extra)); shuffle(m); }
    (opts.relikte || []).forEach(function (r) { if (CARDS[r] && CARDS[r].relikt && m.indexOf(r) < 0) m.push(r); });
    shuffle(m);
    var F = (S.bal.flutenK && K && S.bal.flutenK[kap]) || (K && K.fluten) || opts.fluten || 4, piles = [], size = Math.ceil(m.length / F);
    var kWunsch = (S.bal.kundeK && K && S.bal.kundeK[kap] !== undefined) ? S.bal.kundeK[kap] : (K && K.kunde !== undefined ? K.kunde : (S.bal.kunde || 0));
    var kN = Math.max(0, Math.min(kWunsch, F - 1)), kundePiles = shuffle(Array.apply(null, Array(F)).map(function (_, i) { return i; })).slice(0, kN);
    for (var p = 0; p < F; p++) { var pile = m.slice(p * size, (p + 1) * size); pile.push(kundePiles.indexOf(p) >= 0 ? 'kunde' : 'flut'); piles.push(shuffle(pile)); }
    S.mDeck = [].concat.apply([], piles); S.flutenTotal = F - kN; S.kundenTotal = kN; S.kunden = 0;
    S.auslage = [];
    var A = S.bal.auslage;
    while (S.auslage.length < A) { var c = S.mDeck.shift(); if (c === 'flut' || c === 'kunde') { S.mDeck.splice(A + Math.floor(Math.random() * Math.max(1, S.mDeck.length - A)), 0, c); continue; } S.auslage.push(c); }
    var gnade = (S.bal.flutGnade || 0) * n;
    for (var gi = 0; gi < Math.min(gnade, S.mDeck.length); gi++) if (S.mDeck[gi] === 'flut' || S.mDeck[gi] === 'kunde') { var fk = S.mDeck.splice(gi, 1)[0]; S.mDeck.splice(Math.min(S.mDeck.length, gnade + Math.floor(Math.random() * 6)), 0, fk); gi--; }
    S.heroes.forEach(function (h) { drawN(S, h, 5); });
    log(S, 'Die Schatten sammeln sich über Logres. ' + HEROES[S.heroes[0].id].n + ' beginnt.', 'info');
    startTurn(S);
    return S;
  }

  /* ---------------- Grundfunktionen ---------------- */
  function drawN(S, h, n, zugende) {
    for (var i = 0; i < n; i++) {
      if (!h.deck.length) { if (!h.discard.length) return; h.deck = shuffle(h.discard); h.discard = []; }
      h.hand.push(h.deck.shift());
      if (!zugende && S.ts && S.phase === 'held' && S.heroes[S.turn] === h) S.ts.drawn = (S.ts.drawn || 0) + 1;
    }
  }
  function heal(S, h, n) {
    if (curse(S, 'aebtissin')) return 0;
    var before = h.lp; h.lp = Math.min(h.max, h.lp + n); return h.lp - before;
  }
  function hurt(S, idx, n, why) {
    var h = S.heroes[idx]; if (n <= 0 || S.over) return;
    if (!S.phaseFlags.bollwerk) {
      var bi = -1; S.heroes.forEach(function (x, i) { if (x.id === 'brakka' && up(x, 0, 3) && i !== idx) bi = i; });
      if (bi >= 0 && n >= 2) { var half = Math.floor(n / 2); n -= half; S.phaseFlags.bollwerk = true; log(S, 'Brakka fängt ' + half + ' Schaden für ' + HEROES[h.id].n + ' ab.', 'held'); hurt(S, bi, half, why); }
    }
    if (h.id === 'brakka' && h.haltung === 'sturm' && h.hStufe < 2 && S.inShadow && (S.bal.sturmHart || !S.phaseFlags['sturm' + idx])) { S.phaseFlags['sturm' + idx] = true; n += 1; }
    var schutz = S.heroes.filter(function (x) { return x.id === 'brakka' && x.haltung === 'schutz' && x.ort === h.ort; })[0];
    if (schutz && !S.phaseFlags['schutz' + idx]) { S.phaseFlags['schutz' + idx] = true; var sr = Math.min(n, schutz.hStufe >= 2 ? (S.bal.schutzII === undefined ? 2 : S.bal.schutzII) : (S.bal.schutzI === undefined ? 1 : S.bal.schutzI)); n -= sr; if (sr) log(S, 'Brakkas Schutzhaltung fängt ' + sr + ' Schaden' + (schutz === h ? '' : ' für ' + HEROES[h.id].n) + ' ab.', 'held'); if (n <= 0) return; }
    if (h.shield > 0) { var s = Math.min(h.shield, n); h.shield -= s; n -= s; if (s) log(S, HEROES[h.id].n + ' blockt ' + s + ' Schaden mit dem Schild.', 'held'); }
    if (n > 0 && h.arts.some(function (a) { return a.d === 'mantel'; }) && !S.phaseFlags['mantel' + idx]) { S.phaseFlags['mantel' + idx] = true; n = Math.max(0, n - 2); }
    if (n > 0 && h.arts.some(function (a) { return a.d === 'runenpanzer'; }) && !S.phaseFlags['panzer' + idx]) { S.phaseFlags['panzer' + idx] = true; n = Math.max(0, n - 2); log(S, 'Der Runenpanzer fängt Schaden ab.', 'held'); }
    if (n > 0 && (hasArt(h, 'baer') || hatTier(h, 'baer')) && !S.phaseFlags['baer' + idx]) { S.phaseFlags['baer' + idx] = true; n = Math.max(0, n - 1); }
    if (n <= 0) return;
    h.lp -= n;
    log(S, HEROES[h.id].n + ' verliert ' + n + ' LP' + (why ? ' (' + why + ')' : '') + '.', 'schaden');
    if (h.lp <= 0) fall(S, idx);
  }
  function fall(S, idx) {
    var h = S.heroes[idx];
    var ilvar = S.heroes.filter(function (x) { return x.id === 'ilvar' && up(x, 0, 3) && !x.once.rettung; })[0];
    if (ilvar) { ilvar.once.rettung = true; h.lp = 1; log(S, 'Ilvar rettet ' + HEROES[h.id].n + ': bleibt mit 1 LP stehen.', 'held'); return; }
    S.verz++; h.fell = true;
    if (h.adern) { var ad = h.adern; h.adern = 0; log(S, 'Nesrins Adern brechen auf: Ihr Blut wird zu Verderbnis, ' + ad + ' ' + ORTAN[h.ort] + '.', 'schatten'); addVerderbnis(S, h.ort, ad); }
    h.discard = h.discard.concat(h.hand); h.hand = []; drawN(S, h, 5);
    h.lp = Math.ceil(h.max / 2);
    log(S, HEROES[h.id].n + ' fällt! Verzweiflung +1. Zurück mit ' + h.lp + ' LP.', 'schaden');
    checkEnd(S);
  }
  function addVerderbnis(S, o, n, chain) {
    chain = chain || {};
    for (var i = 0; i < n; i++) {
      if (S.over) return;
      if (S.bollwerk && S.bollwerk[o] > 0) { S.bollwerk[o]--; log(S, 'Das Bollwerk ' + ORTAN[o] + ' fängt 1 Verderbnis ab' + (S.bollwerk[o] ? '.' : ' und bricht.'), 'held'); continue; }
      var kz = S.heroes.filter(function (x) { return x.id === 'ilvar' && x.ort === o && x.kerzen > 0; })[0];
      if (kz) { kz.kerzen--; stats(S).kerzen = (stats(S).kerzen || 0) + 1; log(S, 'Eine von Ilvars Kerzen erlischt und hält 1 Verderbnis ' + ORTAN[o] + ' ab.', 'held'); continue; }
      if (S.orte[o] < S.bal.cap) { S.orte[o]++; log(S, ORTNAME[o] + ': ' + (S.orte[o] - 1) + ' → ' + S.orte[o] + ' Verderbnis.', 'schatten'); continue; }
      if (chain[o]) return;
      chain[o] = true;
      S.verz++;
      log(S, ORTNAME[o] + ' quillt über! Verzweiflung steigt auf ' + S.verz + '.', 'flut');
      marketLoss(S, 'Händler fliehen ' + ORTAUS[o]);
      if (reg(S, 'verwuestung') && !S.verwuestet[o]) { S.verwuestet[o] = true; S.anyVerw = true; log(S, ORTNAME[o] + ' ist verwüstet! Der Segen bleibt erloschen, bis jemand ihn für ' + S.bal.aufbau + ' Gold wieder aufbaut.', 'flut'); questTick(S, 'verw'); }
      S.heroes.forEach(function (h, idx) { if (h.ort === o) hurt(S, idx, 2, ORTNAME[o] + ' quillt über'); });
      checkEnd(S);
      nachbarn(o).forEach(function (nb) { addVerderbnis(S, nb, 1, chain); });
      return;
    }
  }
  function vertreiben(S, v) {
    v.alive = false; v.lp = 0; v.fled = true;
    var def = VILLAINS[v.id], wann = aktVon(S, v.id);
    log(S, def.n + ' ist zurückgeschlagen und flieht' + (wann > 0 ? '. In Akt ' + ROMZ[wann] + ' kehrt ' + (FEM[v.id] ? 'sie' : 'er') + ' zurück.' : '.'), 'beute');
    var own = function (c) { return (c.k === 'wut' || c.k === 'scherge') && c.v === v.id; };
    S.sDeck = S.sDeck.filter(function (c) { return !own(c); }); S.sAblage = S.sAblage.filter(function (c) { return !own(c); });
    var flee = (S.schergen || []).filter(function (m) { return m.v === v.id; });
    if (flee.length) { S.schergen = S.schergen.filter(function (m) { return m.v !== v.id; }); log(S, 'Mit ihrem Herrn fliehen ' + flee.length + (flee.length === 1 ? ' Scherge.' : ' Schergen.'), 'beute'); }
    if (hero(S).id === 'nesrin' && up(hero(S), 1, 2) && S.phase === 'held') { var hn = heal(S, hero(S), 2); if (hn) log(S, 'Nesrin trinkt vom Sieg: +' + hn + ' LP.', 'held'); }
    questTick(S, 'flucht', v.id);
    checkEnd(S);
  }
  function defeat(S, v) {
    if (!letzterAkt(S)) return vertreiben(S, v);
    v.alive = false; v.lp = 0; v.fled = false; S.lastDefeated = v.id; S.defeatedCount++;
    var def = VILLAINS[v.id];
    log(S, def.n + ' ist besiegt! Beute: ' + def.beute, 'beute');
    if (v.id === 'morwen') S.heroes.forEach(function (h) { drawN(S, h, 1); });
    if (v.id === 'aebtissin') S.heroes.forEach(function (h) { heal(S, h, 3); });
    if (v.id === 'sauriel') S.heroes.forEach(function (h) { h.bonusGold += 2; });
    if (v.id === 'schwarzsegel' && (S.beute || []).length) { var bh = hero(S); S.beute.forEach(function (d) { bh.discard.push(newCard(S, d)); }); log(S, HEROES[bh.id].n + ' holt sich Markes Beute zurück: ' + S.beute.map(function (d) { return CARDS[d].n; }).join(', ') + '.', 'beute'); S.beute = []; }
    if (v.id === 'schwarzsegel') S.heroes.forEach(function (h, i) { S.pendingQ.push({ type: 'trash', hero: i, scope: 'all', optional: true, why: 'Beute von König Marke' }); });
    if (v.id === 'kettenritter') {
      if (S.villains.some(function (x) { return x.alive; })) S.pendingQ.push({ type: 'ort', why: 'beute', left: 2 });
      else for (var bi = 0; bi < 2; bi++) { var bo = ORTE.slice().sort(function (a, b) { return S.orte[b] - S.orte[a]; })[0]; if (S.orte[bo] > 0) { S.orte[bo]--; log(S, 'Beute des Kettenritters: ' + ORTNAME[bo] + ' −1 Verderbnis.', 'beute'); } }
    }
    S.letzteBeute = def.n + ': ' + def.beute;
    if (v.id === 'graukrall') S.verz = Math.max(0, S.verz - 1);
    /* Wut- und Schergenkarten des Besiegten verlassen das Schattendeck */
    var own = function (c) { return (c.k === 'wut' || c.k === 'scherge') && c.v === v.id; }, raus = S.sDeck.filter(own).length + S.sAblage.filter(own).length;
    if (raus) {
      S.sDeck = S.sDeck.filter(function (c) { return !own(c); }); S.sAblage = S.sAblage.filter(function (c) { return !own(c); });
      var ruhe = Math.min(raus, S.bal.ruhe || 0);
      for (var ri2 = 0; ri2 < ruhe; ri2++) S.sDeck.splice(Math.floor(Math.random() * (S.sDeck.length + 1)), 0, { k: 'ruhe', v: v.id });
      log(S, raus + (raus === 1 ? ' Schattenkarte' : ' Schattenkarten') + ' von ' + def.kurz + ' verlassen das Schattendeck' + (ruhe ? ', ' + (ruhe === 1 ? 'eine Atempause' : ruhe + ' Atempausen') + ' kommen hinein.' : '.'), 'beute');
    }
    var flee = (S.schergen || []).filter(function (m) { return m.v === v.id; });
    if (flee.length) { S.schergen = S.schergen.filter(function (m) { return m.v !== v.id; }); log(S, 'Ohne ihren Herrn fliehen ' + flee.length + (flee.length === 1 ? ' Scherge.' : ' Schergen.'), 'beute'); }
    var bid = bossId(S);
    if (S.boss && v.id !== bid) {
      var others = S.villains.filter(function (x) { return x.alive && x.id !== bid; }).length;
      if (!others && !S.bossAwake) {
        questTick(S, 'erwachen');
        S.bossAwake = true; S.bossBonus = 1; log(S, VILLAINS[bid].n + ' erhebt sich! Jetzt angreifbar, die Schattenstufe steigt um 1.', 'flut');
        if (S.kap === 6 && reg(S, 'schergen')) { var spots = shuffle(ORTE.slice()); spawnScherge(S, bid, spots[0], 0); spawnScherge(S, bid, spots[1], 0); }
      }
    }
    if (hero(S).id === 'nesrin' && up(hero(S), 1, 2) && S.phase === 'held') { var hn2 = heal(S, hero(S), 2); if (hn2) log(S, 'Nesrin trinkt vom Sieg: +' + hn2 + ' LP.', 'held'); }
    questTick(S, 'defeat', v.id);
    checkEnd(S);
  }

  /* ---------------- Markt ---------------- */
  function kosten(S, id, fromAuslage) {
    var k = CARDS[id].k || 0, h = hero(S);
    if (fromAuslage && curse(S, 'sauriel')) k += 1;
    if (h.id === 'yara' && CARDS[id].t === 'artefakt') k -= 1;
    if (!S.ts.firstBuyDone) { k -= segenFaktor(S, 'markt'); if (h.id === 'mirela' && up(h, 1, 3)) k -= 2; }
    k -= S.ts.discount;
    return Math.max(0, k);
  }
  function refill(S) {
    while (S.auslage.length < S.bal.auslage && !S.over) {
      if (!S.mDeck.length) { S.over = { win: false, reason: 'Der Marktstapel ist leer: Die Zeit ist abgelaufen.' }; log(S, 'Niederlage: Die Zeit ist abgelaufen.', 'ende'); return; }
      var c = S.mDeck.shift();
      if (c === 'flut') { flut(S); continue; }
      if (c === 'kunde') { kunde(S); if (S.over) return; continue; }
      S.auslage.push(c);
    }
  }
  /* Düstere Kunde: steckt statt einer Schattenflut im Marktstapel und bringt Verzweiflung statt einer höheren Schattenstufe */
  function kunde(S) {
    var prevEv = S.curEv;
    S.kunden = (S.kunden || 0) + 1; S.verz++;
    var e = event(S, 'kunde', 'Düstere Kunde ' + S.kunden + ' von ' + (S.kundenTotal || S.kunden), 'Eine düstere Kunde', 'Sie lag im Marktstapel und kam beim Nachlegen der Auslage zum Vorschein. Ein Bote bringt schlechte Nachricht aus den Grenzlanden. Die Verzweiflung steigt um 1, die Schattenstufe bleibt.', { t: 'kunde' });
    e.fl = 'Die Mühle am Fluss brennt. Niemand hat den Rauch gesehen, bis es zu spät war.';
    e.res.push('Verzweiflung steigt auf ' + S.verz + '.');
    log(S, 'Eine düstere Kunde aus dem Markt: Verzweiflung steigt auf ' + S.verz + '.', 'flut');
    S.curEv = prevEv;
    checkEnd(S);
  }
  function flut(S) {
    var prevEv = S.curEv;
    S.fluten++; S.flutSeitUhr = true;
    S.stufeIdx = Math.min(S.bal.stufen.length - 1, S.stufeIdx + 1);
    var e = event(S, 'flut', 'Schattenflut ' + S.fluten + ' von ' + S.flutenTotal, 'Die Schatten steigen', 'Sie lag im Marktstapel und kam beim Nachlegen der Auslage zum Vorschein. Die Schattenstufe steigt. Die unterste Schattenkarte schlägt dreifach zu. Alle bereits aufgedeckten Schattenkarten kommen gemischt oben auf das Schattendeck.', { t: 'flut' });
    e.fl = 'Das Meer der Sterne läuft über. Was schon einmal fiel, fällt noch einmal.';
    S.curEv = e;
    log(S, 'Die Schattenstufe steigt auf ' + stufe(S) + '.', 'flut');
    var fenn = S.heroes.filter(function (h) { return h.id === 'fenn' && up(h, 0, 3) && !h.once.vorwarnung; })[0];
    if (!S.sDeck.length) { S.sDeck = shuffle(S.sAblage); S.sAblage = []; }
    var bottom = S.sDeck[S.sDeck.length - 1];
    if (fenn && bottom && bottom.k === 'ort' && S.orte[bottom.o] >= 1) {
      fenn.once.vorwarnung = true; log(S, 'Fenns Vorwarnung: Diesmal steigt nur die Stufe.', 'held');
      S.curEv = prevEv; return;
    }
    if (bottom) {
      S.sDeck.pop();
      log(S, 'Von unten: ' + shadowTitle(bottom) + '.', 'flut');
      applyShadow(S, bottom, 3);
      S.sAblage.push(bottom);
    }
    S.sDeck = shuffle(S.sAblage).concat(S.sDeck); S.sAblage = [];
    S.curEv = prevEv;
    checkEnd(S);
  }

  /* ---------------- Schattenkarten ---------------- */
  var RAUB = { n: 'Plünderer in der Nacht', x: 'Die älteste Karte der Auslage verschwindet. Ist der Segen von Caerleon erloschen, verschwinden zwei.', fl: 'Am Morgen fehlen drei Stände. Die Händler reden nicht darüber, wer sie geholt hat.' };
  /* Eigene Schattenkarten der Bösewichte: neben der klassischen Wut-Karte zwei Karten, die zu Fluch und Wesen passen */
  var WUTK = {
    morwen: {
      irrlichter: { n: 'Irrlichter', x: 'Irrlichter locken die Wacht: Jeder Held zieht einen Ort näher an Brocéliande. Wer schon dort steht, verliert 2 LP.', fl: '„Folge dem Licht“, sagte die Stimme. Es war nicht die Stimme seiner Mutter.' },
      hexenkreis: { n: 'Hexenkreis', x: 'Pilze wachsen im Kreis um Brocéliande: Bis zum Ende des nächsten Heldenzugs lässt sich dort und an den Nachbarorten keine Verderbnis beseitigen.', fl: 'Wer in den Kreis tritt, tanzt. Wer tanzt, hört nicht mehr auf.' },
      nebel: { n: 'Nebelschleier', x: 'Nebel aus Avalon verhüllt Logres: Bis zum Ende des nächsten Heldenzugs sind alle Ortssegen erloschen.', fl: 'Im Nebel von Avalon gibt es keine Heiligen. Nur Ufer, und wer an ihnen wartet.' }
    },
    aebtissin: {
      kerzen: { n: 'Das Opfer der Kerzen', x: 'Jeder Held legt eine Licht-Karte aus der Hand ab. Wer keine hat, verliert 2 LP.', fl: 'Jede Kerze ist ein Gebet. Sie nimmt sie alle und betet zu etwas anderem.' },
      schweigen: { n: 'Gelübde des Schweigens', x: 'Kein Gebet dringt durch: Bis zum Ende des nächsten Heldenzugs kann niemand Licht bannen.', fl: 'Die Schwestern haben ihre Zungen dem Herrn gegeben. Welchem, sagen sie nicht.' },
      kommunion: { n: 'Kommunion der Augen', x: 'Die Äbtissin trinkt vom Leid: Sie heilt 2 LP für jeden verletzten Helden.', fl: 'Unter dem Schleier öffnet sich ein Mund, dort, wo die Augen sein sollten.' }
    },
    sauriel: {
      zehnt: { n: 'Der Zehnt der Bestie', x: 'Jeder Held legt eine Schatzkarte aus der Hand ab, wer keine hat, verliert 1 LP. Der Glatisant heilt 2 LP für jede gefressene Karte.', fl: 'Er nimmt nur den Zehnten. Von jedem. Jeden Tag. Bis nichts mehr übrig ist, wovon man den Zehnten nehmen kann.' },
      hort: { n: 'Der Hunger wächst', x: 'Der Glatisant verschlingt die teuerste Karte der Auslage und wird größer: +2 maximale LP und +2 LP.', fl: 'Mit jedem Bissen wird er schwerer, und in seinem Bauch bellt ein Hund mehr.' },
      goldfieber: { n: 'Goldfieber', x: 'Wer das Glänzen sieht, kann nicht aufhören: Bis zum Ende des nächsten Heldenzugs kostet jeder Kauf den Käufer 1 LP.', fl: 'Sie kauften, bis die Hände bluteten. Dann kauften sie Verbände.' }
    },
    schwarzsegel: {
      entern: { n: 'Entern!', x: 'Die Wasserleichen plündern den Markt: Die 2 ältesten Karten der Auslage wandern auf Markes Beutestapel. Wer ihn besiegt, holt sie sich zurück.', fl: 'Was über Bord geht, gehört der See. Was die See hat, gehört ihm.' },
      flagge: { n: 'Das schwarze Segel', x: 'Blockade vor allen Küsten: Bis zum Ende des nächsten Heldenzugs kann kein Held den Ort wechseln.', fl: 'Wenn das schwarze Segel am Horizont steht, legt kein Boot ab. Auch keines, das gar nicht aus Holz ist.' },
      ertrunkene: { n: 'Die Ertrunkenen rufen', x: 'Der Held mit den meisten LP wird nach Tintagel gezogen und verliert dort 3 LP.', fl: 'Unter den Klippen warten Hände. Sie sind kalt, aber sehr geduldig.' }
    },
    kettenritter: {
      enthauptung: { n: 'Das Enthauptungsspiel', x: 'Der Ritter fordert den nächsten Helden: Greift er in seinem Zug den Kettenritter nicht an, verliert er am Zugende 3 LP.', fl: 'Ein Schlag für einen Schlag. So lautet der Schwur. Wer ablehnt, verliert mehr als den Kopf.' },
      guertel: { n: 'Der grüne Gürtel', x: 'Der Ritter bietet Schutz zu seinem Preis: Der Held mit den wenigsten LP erhält für den Rest dieser Schattenphase 2 Schild, doch Camelot erhält 2 Verderbnis.', fl: 'Wer den Gürtel trägt, kann nicht sterben, sagte die Dame zu Gawain. Was er kostet, sagte sie nicht.' },
      kopf: { n: 'Der Kopf kehrt zurück', x: 'Der Ritter hebt seinen Kopf auf und setzt ihn wieder auf: Er heilt 4 LP.', fl: 'Er bückte sich, nahm den Kopf bei den Haaren und lachte, noch bevor er wieder saß.' }
    },
    graukrall: {
      einsturz: { n: 'Einsturz', x: 'Der Boden bricht: Jeder Held, der allein an einem Ort steht, verliert 2 LP.', fl: 'Wer allein geht, geht auf dünnem Stein.' },
      witterung: { n: 'Witterung', x: 'Der Drache riecht Blut: Der Held mit den wenigsten LP verliert 3 LP.', fl: 'Es jagt nicht den Stärksten. Es jagt den, der hinkt.' },
      stollen: { n: 'Stollen unter Logres', x: 'Der Weiße Drache gräbt sich unter einen Ort ohne Helden: Dort entstehen 2 Verderbnis.', fl: 'Die Köhler hörten das Kratzen unter Brocéliande. Dinas Emrys liegt drei Tagesreisen entfernt.' }
    },
    azhrel: {
      sternenfall: { n: 'Sternenfall', x: 'Die Sterne fallen dem König zu Füßen: In der nächsten Schattenphase wird 1 Schattenkarte mehr aufgedeckt.', fl: 'Er lauscht den Sternen. Manchmal fallen sie, nur um ihm näher zu sein.' },
      krone: { n: 'Die Krone aus Asche', x: 'Der König ruft seine Diener zu sich: Jeder andere lebende Bösewicht heilt 3 LP.', fl: 'Sie knien vor ihm, und die Asche auf ihren Schultern wird wieder zu Fleisch.' },
      tafelrunde: { n: 'Die Tafelrunde der Asche', x: 'An jedem Hort eines besiegten Bösewichts erhebt sich Asche: dort 1 Verderbnis. Ist noch keiner besiegt, verliert jeder Held 1 LP.', fl: 'Zwölf Stühle, zwölf Schatten aus Asche. Einer bleibt immer leer.' }
    },
    mordred: {
      zwietracht: { n: 'Zwietracht', x: 'Mordred sät Misstrauen: Jeder Held verliert 1 LP für jeden anderen Helden an seinem Ort.', fl: 'Er flüstert jedem dasselbe: Der neben dir wird dich verraten.' },
      thron: { n: 'Der Thronräuber', x: 'Mordred greift nach Camelot: Steht ein Held dort, verliert er 3 LP. Steht keiner dort, erhält Camelot 2 Verderbnis.', fl: 'Ein leerer Thron ist eine Einladung. Mordred hat noch nie eine abgelehnt.' },
      eid: { n: 'Gebrochener Eid', x: 'Jedem Helden zerbricht ein ausliegendes Artefakt: Es wandert zurück auf seine Ablage.', fl: 'Er hat seinem König einen Eid geschworen. Was sind da eure kleinen Bündnisse.' }
    }
  };
  function wutKarten(vid) { return [{ k: 'wut', v: vid }].concat(Object.keys(WUTK[vid] || {}).map(function (w) { return { k: 'wut', v: vid, w: w }; })); }
  function schrittZu(from, to) { var i = ORTE.indexOf(from), d = (ORTE.indexOf(to) - i + 6) % 6; if (!d) return from; return ORTE[(i + (d <= 3 ? 1 : 5)) % 6]; }
  /* Nachwirkungen „bis zum Ende des nächsten Heldenzugs“ */
  function setLinger(S, k) { S.linger = S.linger || {}; S.linger[k] = (S.zug || 0) + 1; }
  function linger(S, k) { var u = S.linger && S.linger[k]; if (u === undefined) return false; var z = S.zug || 0; return z < u || (z === u && S.phase === 'held'); }
  var RUHE = { n: 'Atempause', x: 'Wo ein Bösewicht gefallen ist, schweigen die Schatten. Nichts geschieht.', fl: 'Zum ersten Mal seit Wochen hört man in Logres wieder die Vögel.' };
  function schergeName(c) { var d = SCHERGEN[c.v]; return d.pl + ' ' + ORTAN[c.o]; }
  function shadowTitle(c) {
    if (c.k === 'raub') return RAUB.n;
    if (c.k === 'ruhe') return RUHE.n;
    if (c.k === 'scherge') return schergeName(c);
    if (c.k === 'ort') return ORTKARTE[c.o];
    if (c.k === 'wut') return c.w && WUTK[c.v] && WUTK[c.v][c.w] ? WUTK[c.v][c.w].n : VILLAINS[c.v].wutName;
    return UNHEIL[c.e].n;
  }
  function shadowInfo(c, S) {
    if (c.k === 'wut' && c.w && WUTK[c.v] && WUTK[c.v][c.w]) { var wk = WUTK[c.v][c.w]; return { label: 'Wut-Karte · ' + VILLAINS[c.v].kurz, name: wk.n, effect: wk.x + (S && reg(S, 'makel') ? ' Der Held, der zuletzt am Zug war, erhält einen Makel.' : ''), art: { t: 'wutk', v: c.v, w: c.w }, fl: wk.fl }; }
    if (c.k === 'unheil' && c.e === 'verrat' && S && reg(S, 'makel')) return { label: 'Unheil', name: UNHEIL.verrat.n, effect: UNHEIL.verrat.x + ' Jeder Held erhält außerdem einen Makel.', art: { t: 'unheil', id: 'verrat' }, fl: UNHEIL.verrat.fl };
    if (c.k === 'wut' && S && reg(S, 'makel')) return { label: 'Wut-Karte · ' + VILLAINS[c.v].kurz, name: VILLAINS[c.v].wutName, effect: VILLAINS[c.v].wut + ' Der Held, der zuletzt am Zug war, erhält einen Makel.', art: { t: 'villain', id: c.v }, fl: VILLAINS[c.v].fl };
    if (c.k === 'ort') return { label: 'Ortskarte · ' + ORTNAME[c.o], name: ORTKARTE[c.o], effect: '1 Verderbnis auf ' + ORTNAME[c.o] + '. Helden ' + ORTAN[c.o] + ' verlieren 2 LP.', art: { t: 'ort', id: c.o }, fl: ORTFL[c.o] };
    if (c.k === 'ruhe') return { label: 'Atempause · ' + VILLAINS[c.v].kurz + ' ist gefallen', name: RUHE.n, effect: RUHE.x, art: { t: 'ruhe' }, fl: RUHE.fl };
    if (c.k === 'wut') return { label: 'Wut-Karte · ' + VILLAINS[c.v].kurz, name: VILLAINS[c.v].wutName, effect: VILLAINS[c.v].wut, art: { t: 'villain', id: c.v }, fl: VILLAINS[c.v].fl };
    if (c.k === 'raub') return { label: 'Raubzug · Markt', name: RAUB.n, effect: RAUB.x, art: { t: 'raub' }, fl: RAUB.fl };
    if (c.k === 'scherge') { var d = SCHERGEN[c.v]; return { label: 'Scherge · ' + VILLAINS[c.v].kurz, name: schergeName(c), effect: (d.f ? 'Eine ' : 'Ein ') + d.n + ' (' + d.lp + ' LP) erscheint ' + ORTAN[c.o] + '. Am Ende jeder Schattenphase, also nach jedem Heldenzug, bringt ' + (d.f ? 'sie' : 'er') + ' 1 Verderbnis auf ' + (d.f ? 'ihren' : 'seinen') + ' Ort, zum ersten Mal schon jetzt. Nur ein Held ' + ORTAN[c.o] + ' kann ' + (d.f ? 'sie' : 'ihn') + ' bekämpfen.', art: { t: 'scherge', v: c.v, o: c.o }, fl: d.fl }; }
    return { label: 'Unheil', name: UNHEIL[c.e].n, effect: UNHEIL[c.e].x, art: { t: 'unheil', id: c.e }, fl: UNHEIL[c.e].fl };
  }
  function applyShadow(S, c, strength) {
    if (c.k === 'ort') {
      addVerderbnis(S, c.o, strength || 1);
      S.heroes.forEach(function (h, i) { if (h.ort === c.o) hurt(S, i, S.bal.ortDmg, 'Schatten ' + ORTAN[c.o]); });
    } else if (c.k === 'wut') {
      var v = villain(S, c.v), def = VILLAINS[c.v];
      if (!v || !v.alive) log(S, def.kurz + ' ist besiegt – die Karte verfällt.', 'schatten');
      else if (S.smoke > 0) { S.smoke--; log(S, 'Rauchbombe! Die Wut von ' + def.kurz + ' verpufft.', 'held'); }
      else if (c.w) wutKarte(S, c.v, c.w);
      else wut(S, c.v);
    } else if (c.k === 'ruhe') {
      log(S, 'Atempause: Die Schatten schweigen.', 'schatten');
    } else if (c.k === 'scherge') {
      spawnScherge(S, c.v, c.o, strength === 3 ? 1 : 0);
    } else if (c.k === 'raub') {
      var n = strength === 3 ? 3 : (segenAktiv(S, 'markt') ? 1 : 2);
      for (var i = 0; i < n; i++) marketLoss(S, 'Plünderer');
      refill(S);
    } else unheil(S, c.e);
  }
  function spawnScherge(S, vid, o, bonus) {
    var v = villain(S, vid), d = SCHERGEN[vid];
    if (!v || !v.alive) { log(S, VILLAINS[vid].kurz + ' ist besiegt – niemand folgt mehr seinem Ruf.', 'schatten'); return; }
    S.schergen = S.schergen || [];
    if (S.schergen.filter(function (m) { return m.o === o; }).length >= (S.bal.schergenMax || 2)) { log(S, ORTNAME[o] + ' ist schon voller Schergen.', 'schatten'); addVerderbnis(S, o, 1); return; }
    var lp = d.lp + (bonus || 0) + (curse(S, 'mordred') && vid !== 'mordred' ? 1 : 0);
    if (S.bollwerk && S.bollwerk[o] > 0 && partyHas(S, 'ortwin', 1, 3)) { lp -= 2; if (lp <= 0) { log(S, 'Ein ' + d.n + ' zerschellt am Bollwerk ' + ORTAN[o] + '.', 'held'); return; } log(S, 'Die Runen des Bollwerks verbrennen den ' + d.n + ' (−2 LP).', 'held'); }
    S.sid = (S.sid || 0) + 1;
    S.schergen.push({ id: 'm' + S.sid, v: vid, o: o, lp: lp, max: lp });
    log(S, (d.f ? 'Eine ' : 'Ein ') + d.n + ' erscheint ' + ORTAN[o] + ' (' + lp + ' LP).', 'schatten');
    if (S.bal.schergenAnkunft) addVerderbnis(S, o, S.bal.schergenAnkunft);
  }
  function nextIdx(S) { return S.events.filter(function (e) { return e.n > S.phaseStart && e.idx; }).length + 1; }
  /* Schattenuhr: alle uhrTakt Runden schlägt sie; in Kapitel I langsamer */
  function uhrTakt(S) { if (!S.bal.uhr) return 0; if (S.kap && S.kap < (S.bal.uhrAb || 1)) return 0;
    if (S.akte && S.kap && S.bal.uhrK && S.bal.uhrK[S.kap]) return S.bal.uhrK[S.kap];
    if (S.akte && S.kap && KAPITEL[S.kap].uhr) return KAPITEL[S.kap].uhr;
    if (S.akte && S.bal.uhrAkt) return S.bal.uhrAkt; return S.kap === 1 && S.bal.uhrK1 ? S.bal.uhrK1 : S.bal.uhr; }
  function uhrFaellig(S) { var u = uhrTakt(S), r = S.round - (S.uhrStart || 0); return !!u && r > 0 && r % u === 0; }
  function rundenende(S) {
    var uhr = uhrTakt(S);
    if (uhrFaellig(S) && S.flutSeitUhr && S.bal.uhrFlut) {
      S.flutSeitUhr = false;
      var ue0 = event(S, 'uhr', 'Rundenende · Schattenuhr', 'Die Uhr schlägt Mitternacht', 'Seit dem letzten Schlag kam eine Schattenflut, sie hat die Nacht schon verlängert. Die Schattenstufe bleibt diesmal, wo sie ist.', { t: 'uhr' });
      ue0.fl = 'Die Glocke schlägt, aber Logres hört sie kaum. Es hat genug mit dem Wasser zu tun.'; ue0.idx = nextIdx(S);
      log(S, 'Schattenuhr: Die Flut kam ihr zuvor, die Stufe bleibt.', 'schatten');
    } else if (uhrFaellig(S) && S.stufeIdx < S.bal.stufen.length - 1) {
      S.flutSeitUhr = false;
      var vor = stufe(S); S.stufeIdx++;
      var ue = event(S, 'uhr', 'Rundenende · Schattenuhr', 'Die Uhr schlägt Mitternacht', 'Die Schattenuhr schlägt Mitternacht: Alle ' + uhr + ' Runden rückt die Schattenstufe einen Schritt vor, auch ohne Schattenflut. Jetzt Stufe ' + stufe(S) + '.', { t: 'uhr' });
      ue.fl = 'Die Nächte werden länger. Niemand in Logres kann sagen, wann das angefangen hat.'; ue.idx = nextIdx(S);
      log(S, 'Schattenuhr: Die Schattenstufe ' + (stufe(S) > vor ? 'steigt auf ' + stufe(S) : 'rückt vor (bleibt ' + stufe(S) + ')') + '.', 'flut');
    }
    S.heroes.forEach(function (h) {
      if (h.id !== 'tamo' || !up(h, 1, 3)) return;
      (S.schergen || []).filter(function (m) { return m.o === h.ort; }).forEach(function (m) { damageScherge(S, m, 1, 'Tamos Spottlied'); });
    });
  }
  /* Rundenende: jeder Scherge bringt 1 Verderbnis auf seinen Ort */
  function schergenWueten(S) {
    var list = (S.schergen || []).slice(); if (!list.length) return;
    var e = event(S, 'schergen', 'Schattenphase · Schergen', 'Die Schergen wüten', 'Nach jedem Heldenzug bringt jeder Scherge 1 Verderbnis auf seinen Ort. Besiegt sie, bevor sie die Orte überfluten.', { t: 'scherge', v: list[0].v, o: list[0].o });
    e.fl = 'Sie arbeiten nachts. Morgens sieht man nur, was fehlt.';
    e.idx = nextIdx(S);
    S.curEv = e;
    list.forEach(function (m) { if (S.over) return; log(S, SCHERGEN[m.v].n + ' ' + ORTAN[m.o] + ':', 'schatten'); addVerderbnis(S, m.o, S.bal.schergenWut || 1); });
    S.curEv = null;
    checkEnd(S);
  }
  function killScherge(S, m) {
    stats(S).kills++;
    var h = hero(S);
    if (h.id === 'nesrin' && up(h, 1, 2)) { var g = heal(S, h, 2); if (g) log(S, 'Nesrin trinkt vom Sieg: +' + g + ' LP.', 'held'); }
    questTick(S, 'kill');
  }
  function damageScherge(S, m, n, why) {
    m.lp -= n;
    if (m.lp <= 0) { log(S, SCHERGEN[m.v].n + ' ' + ORTAN[m.o] + ' fällt (' + why + ').', 'held'); S.schergen = S.schergen.filter(function (x) { return x !== m; }); killScherge(S, m); }
    else log(S, SCHERGEN[m.v].n + ' ' + ORTAN[m.o] + ' verliert ' + n + ' LP (' + why + ').', 'held');
  }
  function attackScherge(S, id) {
    var h = hero(S), m = (S.schergen || []).filter(function (x) { return x.id === id; })[0];
    if (!m) throw new Error('Diesen Schergen gibt es nicht mehr.');
    if (h.ort !== m.o) throw new Error('Nur ein Held ' + ORTAN[m.o] + ' kann diesen Schergen bekämpfen.');
    if (S.ts.angriff < 1) throw new Error('Du hast keinen Angriff mehr.');
    var spott = h.id === 'tamo' && up(h, 1, 2) && !S.ts.spott ? 1 : 0;
    var spend = Math.min(S.ts.angriff, Math.max(1, m.lp - spott)), dmg = spend + spott;
    S.ts.angriff -= spend; m.lp -= dmg; if (spott) S.ts.spott = true;
    if (m.lp <= 0) { S.schergen = S.schergen.filter(function (x) { return x !== m; }); log(S, HEROES[h.id].n + ' erschlägt ' + (SCHERGEN[m.v].f ? 'die ' : 'den ') + SCHERGEN[m.v].n + ' ' + ORTAN[m.o] + '.', 'held'); killScherge(S, m); }
    else log(S, HEROES[h.id].n + ' trifft ' + (SCHERGEN[m.v].f ? 'die ' : 'den ') + SCHERGEN[m.v].n + ' für ' + dmg + ' Schaden (' + m.lp + '/' + m.max + ' LP).', 'held');
  }
  /* Aufträge: Nebenziele mit sofortiger Belohnung; das Relikt wird für die Kampagne freigeschaltet */
  function questTick(S, why, arg) {
    (S.auftraege || []).forEach(function (q) {
      if (q.done || q.failed || S.over) return;
      var d = AUFTRAEGE[q.id], ok = false, fail = false;
      if (d.typ === 'schergen') ok = stats(S).kills >= d.ziel;
      if (d.typ === 'rein') ok = stats(S).purged >= ((S.akte && d.zielAkt) || d.ziel);
      var weg = (why === 'defeat' || why === 'flucht') && arg === d.v;
      if (d.typ === 'bis') { if (weg) ok = S.round <= d.runde; if (why === 'runde' && S.round >= d.runde && villain(S, d.v) && villain(S, d.v).alive) fail = true; }
      if (d.typ === 'erster' && why === 'defeat') { if (arg === d.v && S.defeatedCount === 1) ok = true; else fail = true; }
      if (d.typ === 'ohneverw') { if (why === 'verw') fail = true; if (weg && !S.anyVerw) ok = true; }
      if (d.typ === 'tal') { if (d.schlaf && S.bossAwake) fail = true; else if ((why === 'runde' || (d.zug && (why === 'zug' || why === 'erwachen'))) && !(d.final && !letzterAkt(S))) { var mx = S.akte && d.maxAkt !== undefined ? d.maxAkt : d.max, sum = ORTE.reduce(function (a, o) { return a + S.orte[o]; }, 0); ok = ORTE.every(function (o) { return S.orte[o] <= mx; }) && !(S.akte && d.summeAkt !== undefined && sum > d.summeAkt); } }
      if (ok) completeQuest(S, q, d);
      else if (fail) { q.failed = true; log(S, 'Auftrag verfehlt: ' + d.n + '.', 'schatten'); }
    });
  }
  function completeQuest(S, q, d) {
    q.done = true;
    var prev = S.curEv;
    var e = event(S, 'auftrag', 'Auftrag erfüllt', d.n, LOHN[d.lohn] + (d.relikt ? ' Neues Relikt freigeschaltet: ' + CARDS[d.relikt].n + '. Es liegt in künftigen Partien im Markt.' : '') + ' Alle Helden erhalten +1 Erfahrung.', d.relikt ? { t: 'card', id: d.relikt } : { t: 'auftrag' });
    e.fl = auftragText(S, q.id); S.curEv = e;
    log(S, 'Auftrag erfüllt: ' + d.n + '.', 'beute');
    if (d.lohn === 'heal3') S.heroes.forEach(function (h) { heal(S, h, 3); });
    if (d.lohn === 'verz') S.verz = Math.max(0, S.verz - 1);
    if (d.lohn === 'purge2') S.pendingQ.push({ type: 'ort', why: 'auftrag', left: 2 });
    if (d.lohn === 'draw2') S.heroes.forEach(function (h) { drawN(S, h, 2); });
    if (d.lohn === 'gold2') S.heroes.forEach(function (h) { h.bonusGold += 2; });
    if (d.relikt && S.neueRelikte.indexOf(d.relikt) < 0) S.neueRelikte.push(d.relikt);
    S.curEv = prev;
  }
  /* Marktkarten verschwinden nur noch durch Plünderer, überquellende Orte und den Glatisant */
  function marketLoss(S, why) {
    if (!S.auslage.length) return null;
    var gone = S.auslage.shift();
    log(S, CARDS[gone].n + ' verschwindet aus dem Markt (' + why + ').', 'schatten');
    return gone;
  }
  function revealOne(S, gezogen) {
    var c = gezogen || drawShadow(S); if (!c) { S.shadowLeft = 0; return; }
    var info = shadowInfo(c, S);
    S.curEv = event(S, c.k, info.label, info.name, info.effect, info.art);
    S.curEv.idx = S.shadowTotal - S.shadowLeft + 1; S.curEv.fl = info.fl || '';
    applyShadow(S, c, 1);
    if (!S.curEv.res.length) S.curEv.res.push('Ohne weitere Folgen.');
    S.curEv = null;
    S.sAblage.push(c);
    refill(S);
    S.shadowLeft--;
    checkEnd(S);
    if (!S.over && S.shadowLeft === 0) {
      var rundenEnde = S.lastTurn === S.heroes.length - 1;
      if (rundenEnde && !S.phaseFlags.runde) { S.phaseFlags.runde = true; rundenende(S); }
      if (!S.over && (S.bal.schergenTakt === 'phase' || rundenEnde) && !S.phaseFlags.schergen && (S.schergen || []).length) { S.phaseFlags.schergen = true; schergenWueten(S); }
      if (!S.over && rundenEnde) questTick(S, 'runde');
    }
  }
  /* Aufdecken: Hält Fenn eine Schattenkarte, darf er die neue gegen sie tauschen */
  function aufdecken(S) {
    var fi = -1; S.heroes.forEach(function (x, i) { if (x.id === 'fenn' && x.griff) fi = i; });
    if (fi < 0) { revealOne(S); return; }
    var c = drawShadow(S); if (!c) { S.shadowLeft = 0; return; }
    S.pendingQ.push({ type: 'griff', card: c, fenn: fi, gehalten: S.heroes[fi].griff });
  }
  function giveMakel(S, h) { h.discard.push(newCard(S, 'makel')); log(S, HEROES[h.id].n + ' erhält einen Makel.', 'schatten'); }
  function heilBoes(S, vid, n, why) { var v = villain(S, vid); if (!v || !v.alive || n <= 0) return; var g = Math.min(n, v.max - v.lp); v.lp += g; log(S, VILLAINS[vid].kurz + (g ? ' heilt ' + g + ' LP (' + why + ').' : ' ist schon unversehrt.'), 'schatten'); }
  function wutKarte(S, id, w) {
    var last = S.inShadow ? S.lastTurn : S.turn, n = S.heroes.length;
    if (reg(S, 'makel')) giveMakel(S, S.heroes[last]);
    if (w === 'irrlichter') S.heroes.forEach(function (h, i) {
      if (h.ort === 'hain') { hurt(S, i, 2, 'Irrlichter'); return; }
      h.ort = schrittZu(h.ort, 'hain'); log(S, HEROES[h.id].n + ' folgt den Irrlichtern und steht jetzt ' + ORTAN[h.ort] + '.', 'schatten');
    });
    if (w === 'hexenkreis') { setLinger(S, 'hexenkreis'); log(S, 'Hexenkreis: In Brocéliande und an den Nachbarorten lässt sich bis zum Ende des nächsten Heldenzugs nichts läutern.', 'schatten'); }
    if (w === 'schweigen') { setLinger(S, 'schweigen'); log(S, 'Gelübde des Schweigens: Bis zum Ende des nächsten Heldenzugs kann niemand bannen.', 'schatten'); }
    if (w === 'hort') {
      var sv = villain(S, 'sauriel');
      if (S.auslage.length) { var hi2 = 0; S.auslage.forEach(function (c, i) { if (CARDS[c].k > CARDS[S.auslage[hi2]].k) hi2 = i; }); log(S, 'Der Glatisant verschlingt ' + CARDS[S.auslage[hi2]].n + '.', 'schatten'); S.auslage.splice(hi2, 1); refill(S); }
      if (sv && sv.alive) { sv.max += 2; sv.lp += 2; log(S, 'Der Glatisant wächst: jetzt ' + sv.lp + '/' + sv.max + ' LP.', 'schatten'); }
    }
    if (w === 'flagge') { setLinger(S, 'blockade'); log(S, 'Das schwarze Segel: Bis zum Ende des nächsten Heldenzugs wechselt niemand den Ort.', 'schatten'); }
    if (w === 'guertel') { var gi3 = 0; S.heroes.forEach(function (h, i) { if (h.lp < S.heroes[gi3].lp) gi3 = i; }); S.heroes[gi3].shield += 2; log(S, HEROES[S.heroes[gi3].id].n + ' trägt den grünen Gürtel (2 Schild).', 'schatten'); addVerderbnis(S, 'burg', 2); }
    if (w === 'witterung') { var wi3 = 0; S.heroes.forEach(function (h, i) { if (h.lp < S.heroes[wi3].lp) wi3 = i; }); hurt(S, wi3, 3, 'Witterung'); }
    if (w === 'krone') S.villains.forEach(function (v) { if (v.alive && v.id !== 'azhrel') heilBoes(S, v.id, 3, 'Krone aus Asche'); });
    if (w === 'thron') { var ti3 = S.heroes.map(function (h) { return h.ort === 'burg'; }).indexOf(true); if (ti3 >= 0) hurt(S, ti3, 3, 'Thronräuber'); else addVerderbnis(S, 'burg', 2); }
    if (w === 'nebel') { setLinger(S, 'nebel'); log(S, 'Nebelschleier: Bis zum Ende des nächsten Heldenzugs sind alle Segen erloschen.', 'schatten'); }
    if (w === 'kerzen') S.heroes.forEach(function (h, i) {
      var k = h.hand.map(function (c) { return CARDS[c.d].g === 'licht' && CARDS[c.d].t !== 'makel'; }).indexOf(true);
      if (k >= 0) { var c = h.hand.splice(k, 1)[0]; h.discard.push(c); log(S, HEROES[h.id].n + ' opfert ' + CARDS[c.d].n + '.', 'schatten'); }
      else hurt(S, i, 2, 'Opfer der Kerzen');
    });
    if (w === 'kommunion') heilBoes(S, 'aebtissin', 2 * S.heroes.filter(function (h) { return h.lp < h.max; }).length, 'Kommunion der Augen');
    if (w === 'zehnt') {
      var fr = 0;
      S.heroes.forEach(function (h, hi4) { var k = h.hand.map(function (c) { return CARDS[c.d].t === 'schatz'; }).indexOf(true); if (k < 0) { hurt(S, hi4, 1, 'Zehnt'); return; } if (k >= 0) { var c = h.hand.splice(k, 1)[0]; h.discard.push(c); fr++; log(S, 'Der Glatisant frisst ' + CARDS[c.d].n + ' von ' + HEROES[h.id].n + '.', 'schatten'); } });
      heilBoes(S, 'sauriel', 2 * fr, 'Zehnt');
    }
    if (w === 'goldfieber') { setLinger(S, 'goldfieber'); log(S, 'Goldfieber: Bis zum Ende des nächsten Heldenzugs kostet jeder Kauf 1 LP.', 'schatten'); }
    if (w === 'entern') {
      S.beute = S.beute || [];
      for (var bi = 0; bi < 2 && S.auslage.length; bi++) { var bc = S.auslage.shift(); S.beute.push(bc); log(S, 'Markes Wasserleichen schleppen ' + CARDS[bc].n + ' an Bord.', 'schatten'); }
      refill(S);
    }
    if (w === 'ertrunkene') {
      var ti = 0; S.heroes.forEach(function (h, i) { if (h.lp > S.heroes[ti].lp) ti = i; });
      var th = S.heroes[ti]; if (th.ort !== 'hafen') { th.ort = 'hafen'; log(S, HEROES[th.id].n + ' wird nach Tintagel gezogen.', 'schatten'); }
      hurt(S, ti, 3, 'Die Ertrunkenen');
    }
    if (w === 'enthauptung') { S.forderung = { hero: (last + 1) % n }; log(S, 'Der Kettenritter fordert ' + HEROES[S.heroes[S.forderung.hero].id].n + ' heraus.', 'schatten'); }
    if (w === 'kopf') heilBoes(S, 'kettenritter', 4, 'Der Kopf kehrt zurück');
    if (w === 'einsturz') { var allein = S.heroes.map(function (h) { return S.heroes.filter(function (x) { return x.ort === h.ort; }).length === 1; }); allein.forEach(function (a, i) { if (a) hurt(S, i, 2, 'Einsturz'); }); }
    if (w === 'stollen') { var leer = ORTE.filter(function (o) { return !S.heroes.some(function (h) { return h.ort === o; }); }); if (leer.length) { var lo = leer[Math.floor(Math.random() * leer.length)]; log(S, 'Der Weiße Drache bricht ' + ORTAN[lo] + ' hervor.', 'schatten'); addVerderbnis(S, lo, 2); } }
    if (w === 'sternenfall') { S.extraShadow = (S.extraShadow || 0) + 1; log(S, 'Sternenfall: In der nächsten Schattenphase kommt eine Karte mehr.', 'schatten'); }
    if (w === 'tafelrunde') {
      var tote = S.villains.filter(function (v) { return !v.alive && VILLAINS[v.id].hort; });
      if (tote.length) tote.forEach(function (v) { addVerderbnis(S, VILLAINS[v.id].hort, 1); });
      else S.heroes.forEach(function (h, i) { hurt(S, i, 1, 'Tafelrunde der Asche'); });
    }
    if (w === 'zwietracht') { var zw = S.heroes.map(function (h) { return S.heroes.filter(function (x) { return x !== h && x.ort === h.ort; }).length; }); zw.forEach(function (k, i) { if (k) hurt(S, i, k, 'Zwietracht'); }); if (!zw.some(Boolean)) log(S, 'Zwietracht: Die Wacht steht verstreut, Mordreds Flüstern verhallt.', 'schatten'); }
    if (w === 'eid') S.heroes.forEach(function (h) {
      if (!h.arts.length) return;
      var a = h.arts.splice(Math.floor(Math.random() * h.arts.length), 1)[0]; h.discard.push(a);
      if (a.d === 'guertel') { h.max -= 3; h.lp = Math.min(h.lp, h.max); }
      log(S, HEROES[h.id].n + ': ' + CARDS[a.d].n + ' zerbricht und wandert auf die Ablage.', 'schatten');
    });
    checkEnd(S);
  }
  function wut(S, id) {
    var last = S.inShadow ? S.lastTurn : S.turn;
    if (id === 'puppe') { hurt(S, last, 1, 'Strohhieb'); checkEnd(S); return; }
    if (reg(S, 'makel')) giveMakel(S, S.heroes[last]);
    if (id === 'mordred') {
      S.heroes.forEach(function (h) { var c = randomDiscard(S, h); if (c) log(S, HEROES[h.id].n + ' verliert ' + CARDS[c.d].n + ' aus der Hand.', 'schatten'); });
      S.villains.forEach(function (v) { if (!v.alive || v.id === 'mordred') return; var ho = VILLAINS[v.id].hort || ORTE[Math.floor(Math.random() * 6)]; if (reg(S, 'schergen')) spawnScherge(S, v.id, ho, 0); else addVerderbnis(S, ho, 1); });
    }
    if (id === 'morwen') { addVerderbnis(S, 'hain', 1); nachbarn('hain').forEach(function (o) { addVerderbnis(S, o, 1); }); }
    if (id === 'aebtissin') { S.heroes.forEach(function (h, i) { hurt(S, i, 1, 'Äbtissin'); }); addVerderbnis(S, 'tempel', 1); }
    if (id === 'sauriel') {
      var idx = S.auslage.map(function (c, i) { return [CARDS[c].k, i]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 2).map(function (x) { return x[1]; }).sort(function (a, b) { return b - a; });
      idx.forEach(function (i) { log(S, CARDS[S.auslage[i]].n + ' verschwindet aus dem Markt.', 'schatten'); S.auslage.splice(i, 1); }); refill(S);
      S.heroes.forEach(function (h, i) { hurt(S, i, 1, 'Glatisant'); });
    }
    if (id === 'schwarzsegel') {
      S.heroes.forEach(function (h, i) { var c = randomDiscard(S, h); if (c) log(S, HEROES[h.id].n + ' verliert ' + CARDS[c.d].n + ' aus der Hand.', 'schatten'); if (h.ort === 'hafen') hurt(S, i, 2, 'Marke'); });
    }
    if (id === 'kettenritter') { addVerderbnis(S, 'burg', 2); S.heroes.forEach(function (h, i) { if (h.ort === 'burg') hurt(S, i, 2, 'Kettenritter'); }); }
    if (id === 'graukrall') hurt(S, last, 3, 'Weißer Drache');
    if (id === 'azhrel') {
      var dv = S.lastDefeated && villain(S, S.lastDefeated);
      if (dv && !dv.alive && dv.id !== 'azhrel') { dv.alive = true; dv.lp = Math.ceil(dv.max / 2); var back = wutKarten(dv.id), zw2 = [back[0], back[1 + Math.floor(Math.random() * (back.length - 1))] || back[0]]; zw2.forEach(function (c) { S.sDeck.splice(Math.floor(Math.random() * (S.sDeck.length + 1)), 0, c); }); log(S, VILLAINS[dv.id].n + ' kehrt zurück – mit 2 neuen Wut-Karten im Schattendeck!', 'flut'); }
      S.heroes.forEach(function (h, i) { hurt(S, i, 1, 'Aschekönig'); });
    }
    checkEnd(S);
  }
  function unheil(S, e) {
    if (UNHEIL[e] && UNHEIL[e].wurf) return unheilWurf(S, e);
    if (e === 'sturmflut') { S.auslage = []; log(S, 'Der ganze Markt wird fortgespült.', 'schatten'); refill(S); }
    if (e === 'verrat') S.heroes.forEach(function (h) { var c = randomDiscard(S, h); if (c) log(S, HEROES[h.id].n + ' verliert ' + CARDS[c.d].n + ' aus der Hand.', 'schatten'); if (reg(S, 'makel')) giveMakel(S, h); });
    if (e === 'messe') { var any = false; ORTE.forEach(function (o) { if (S.orte[o] === 2) { any = true; addVerderbnis(S, o, 1); } }); if (!any) log(S, 'Kein Ort hat genau 2 Verderbnis.', 'schatten'); }
    if (e === 'finsternis') { if (S.inShadow) { S.shadowLeft++; S.shadowTotal++; log(S, 'Eine weitere Schattenkarte wird aufgedeckt.', 'schatten'); } else { var c = drawShadow(S); if (c) { applyShadow(S, c, 1); S.sAblage.push(c); } } }
  }
  /* Unheil mit Würfel: Die Schatten würfeln, das Ergebnis steht auf der Karte */
  function unheilWurf(S, e) {
    var U = UNHEIL[e], w = wurf(S, U.n), i = wurfStufe(U.wurf, w), last = S.inShadow ? S.lastTurn : S.turn;
    S.wuerfe[S.wuerfe.length - 1].stufe = i;
    if (S.curEv) S.curEv.wurf = { w: w, stufe: i, tab: U.wurf.map(function (b) { return { b: wurfBand(b), x: b.x }; }) };
    log(S, 'Der Würfel zeigt ' + w + ': ' + U.wurf[i].x + '.', 'schatten');
    if (e === 'wuerfelspiel') {
      if (i === 0) { var o = ORTE[Math.floor(Math.random() * ORTE.length)]; addVerderbnis(S, o, 2); }
      if (i === 1) hurt(S, last, 2, U.n);
    }
    if (e === 'fortuna') {
      if (i === 0) S.extraShadow = (S.extraShadow || 0) + 1;
      if (i === 1) S.heroes.forEach(function (h) { var c = randomDiscard(S, h); if (c) log(S, HEROES[h.id].n + ' verliert ' + CARDS[c.d].n + ' aus der Hand.', 'schatten'); });
      if (i === 2) { marketLoss(S, 'Fortuna'); refill(S); }
      if (i === 3) S.heroes.forEach(function (h) { heal(S, h, 2); });
    }
    checkEnd(S);
  }
  function drawShadow(S) {
    if (!S.sDeck.length) { if (!S.sAblage.length) return null; S.sDeck = shuffle(S.sAblage); S.sAblage = []; }
    return S.sDeck.shift();
  }

  /* ---------------- Zugablauf ---------------- */
  function startTurn(S) {
    var h = hero(S);
    S.phase = 'held';
    S.ts = { gold: 0, angriff: 0, licht: 0, played: [], guilds: {}, buys: 0, firstBuyDone: false, discount: 0, gen: 0, rausch: false, weben: 0, mtop: false, hafen: 0, moved: false, freeMove: 0, ignore: null, broken: null, hortUsed: false, zeitIdx: null, bannBoost: false, fullBonus: 0, start: {} };
    if (S.bal.glutBleibt && h.glut) { S.ts.glut = h.glut; h.glut = 0; }
    var g = segenFaktor(S, 'mine'), l = segenFaktor(S, 'hain'), a = segenFaktor(S, 'burg');
    S.ts.gold += g; S.ts.licht += l; S.ts.angriff += a;
    S.ts.start = { gold: g, licht: l, angriff: a };
    var bu = h.arts.filter(function (x) { return x.d === 'buendnis'; }).length, wb = h.arts.filter(function (x) { return x.d === 'waffenbruder'; }).length;
    S.ts.gold += bu; S.ts.angriff += wb;
    S.heroes.forEach(function (x) { S.ts.angriff += x.arts.filter(function (y) { return y.d === 'banner'; }).length; });
    if (hasScar(h, 'rippe')) S.ts.gold += 1;
    if (hasScar(h, 'brand')) S.ts.licht += 1;
    if (h.bonusGold) { S.ts.gold += h.bonusGold; h.bonusGold = 0; }
    if (h.bonusAngriff) { S.ts.angriff += h.bonusAngriff; h.bonusAngriff = 0; }
    S.ts.angriff += countArt(h, 'wolf'); S.ts.licht += countArt(h, 'falke') + 2 * countArt(h, 'grubenlampe');
    S.ts.gold += countArt(h, 'kompass') + 2 * countArt(h, 'schuppe'); S.ts.freeMove += countArt(h, 'kompass');
    if (h.id === 'ortwin' && up(h, 1, 2) && S.bollwerk && S.bollwerk[h.ort] > 0) S.ts.angriff += 1;
    /* Tableaus */
    if (h.id === 'brakka' && h.haltung && h.hStufe < 2 && (h.hSeit || 0) < (S.zug || 0)) { h.hStufe = 2; log(S, 'Brakka hält ihre Haltung: ' + HALTUNGEN[h.haltung].n + ' steigt auf Stufe II.', 'held'); }
    if (h.tiere && S.bal.tierPassiv !== 0) h.tiere.forEach(function (t) { if (t.muede) { t.muede = false; return; } if (t.id === 'wolf') S.ts.angriff += 1; if (t.id === 'falke') S.ts.licht += 1; if (t.id === 'fuchs') S.ts.gold += 1; });
    if (h.id === 'fenn' && h.griff) { S.sDeck.unshift(h.griff); h.griff = null; S.ts.griffZurueck = true; log(S, 'Fenns gehaltene Schattenkarte kehrt oben auf den Stapel zurück.', 'schatten'); }
  }
  /* Nesrins Blutadern: jedes freiwillig gezahlte LP füllt eine Ader */
  function adernFuellen(S, h, n) {
    if (h.adern === undefined || n <= 0) return;
    var am = S.bal.adernMax || 3, neu = Math.min(n, am - h.adern); if (neu <= 0) return;
    h.adern += neu; stats(S).gefuellt = (stats(S).gefuellt || 0) + neu;
    log(S, 'Das Blut füllt Nesrins Adern (' + h.adern + ' von ' + am + ').', 'held');
  }
  function addRes(S, key, n) {
    S.ts[key] += n;
    if (key === 'angriff') {
      S.ts.gen += n;
      var h = hero(S), th = up(h, 1, 2) ? 3 : 4;
      if (h.id === 'brakka' && !S.ts.rausch && S.ts.gen >= th && h.haltung !== 'schutz') { var ra = S.bal.rausch + (h.haltung === 'sturm' && h.hStufe >= 2 ? (S.bal.sturmRausch === undefined ? 1 : S.bal.sturmRausch) : 0); S.ts.rausch = true; S.ts.angriff += ra; log(S, 'Kampfrausch! Brakka erhält +' + ra + ' Angriff.', 'held'); }
    }
  }
  /* Wirkung einer Kombo: Ressourcen, Ziehen, Läutern */
  /* ---------------- Würfel ---------------- */
  function wurf(S, quelle, karte) {
    var w = S.tutWurf && S.tutWurf.length ? S.tutWurf.shift() : 1 + Math.floor(Math.random() * 6);
    S.wurfN = (S.wurfN || 0) + 1;
    var eintrag = { n: S.wurfN, w: w, q: quelle, karte: karte || null, held: S.inShadow ? null : S.turn };
    S.wuerfe = (S.wuerfe || []).concat([eintrag]).slice(-8);
    return w;
  }
  function neuWuerfe(S, h) { if (!h || S.inShadow) return 0; return Math.max(0, (h.id === 'mirela' ? 1 : 0) + countArt(h, 'gezinkt') - (S.ts.neu || 0)); }
  function wuerfeln(S, h, id) {
    var w = wurf(S, CARDS[id].n, id);
    if (neuWuerfe(S, h) > 0) { S.pendingQ.push({ type: 'wurf', card: id, w: w, hero: S.turn }); log(S, CARDS[id].n + ': Der Würfel zeigt ' + w + '.', 'held'); return; }
    wurfWirkung(S, h, id, w);
  }
  function wurfWirkung(S, h, id, w) {
    var tab = CARDS[id].wurf, b = tab[wurfStufe(tab, w)], t = effText(b);
    S.wuerfe[S.wuerfe.length - 1].stufe = wurfStufe(tab, w);
    log(S, CARDS[id].n + ': Der Würfel zeigt ' + w + (t ? ', ' + t + '.' : ', diesmal nichts.'), 'held');
    if (w === 6 && h.id === 'mirela') {
      addRes(S, 'gold', 1); log(S, 'Glückskind: Eine 6! Mirela erhält +1 Gold' + (S.bal.sechsRein ? ', und das Glück vertreibt Verderbnis.' : '.'), 'held');
      if (S.bal.sechsRein) gain(S, h, { card: 'Glückskind', zufallRein: S.bal.sechsRein });
    }
    if (h.strasse && h.strasse.indexOf(w) < 0) {
      h.strasse.push(w);
      if (h.strasse.length >= (S.bal.straesseZiel || 6)) { h.strasse = []; S.straesse = (S.straesse || 0) + 1; addRes(S, 'gold', S.bal.straesseGold || 2); log(S, 'Glückssträhne! Alle sechs Zahlen sind beisammen: +' + (S.bal.straesseGold || 2) + ' Gold und ein Glücksfund.', 'held'); gluecksfund(S, h, 99, 'Glückssträhne'); }
    }
    gain(S, h, Object.assign({ card: CARDS[id].n }, b));
  }
  function gain(S, h, e) {
    if (e.gold) addRes(S, 'gold', e.gold); if (e.angriff) addRes(S, 'angriff', e.angriff); if (e.licht) addRes(S, 'licht', e.licht);
    if (e.draw) drawN(S, h, e.draw);
    if (e.purifyHere && S.orte[h.ort] > 0 && !hexenkreis(S, h.ort)) { var r = Math.min(e.purifyHere, S.orte[h.ort]); S.orte[h.ort] -= r; stats(S).purged += r; questTick(S, 'purge'); log(S, ORTNAME[h.ort] + ' −' + r + ' Verderbnis (Kombo).', 'held'); }
    if (e.purify) S.pendingQ.push({ type: 'ort', why: 'hymne', left: 1, amount: e.purify, card: e.card || null });
    if (e.zufallRein) {
      var dreck = shuffle(ORTE.filter(function (o) { return S.orte[o] > 0 && !hexenkreis(S, o); })).slice(0, e.zufallRein);
      if (!dreck.length) log(S, (e.card || 'Glück') + ': Logres ist schon rein.', 'held');
      dreck.forEach(function (o) { S.orte[o]--; stats(S).purged++; log(S, (e.card || 'Glück') + ': ' + ORTNAME[o] + ' −1 Verderbnis.', 'held'); }); if (dreck.length) questTick(S, 'purge');
    }
    if (e.schild) S.pendingQ.push({ type: 'hero', why: 'schild', amount: e.schild, heal: e.schildHeal || 0, card: e.card || 'Glücksbringer' });
    if (e.schaden) { if (zielListe(S).length) S.pendingQ.push({ type: 'ziel', amount: e.schaden, card: e.card || 'Glück' }); else log(S, (e.card || 'Glück') + ': Kein Ziel in Reichweite.', 'held'); }
    if (e.fund) gluecksfund(S, h, e.fund, e.card);
  }
  /* Ziele für direkten Schaden: angreifbare Bösewichte und alle Schergen in Logres */
  function zielListe(S) {
    var b = bossId(S), out = [];
    S.villains.forEach(function (v) { if (v.alive && !(v.id === b && S.villains.some(function (x) { return x.alive && x.id !== b; }))) out.push('v:' + v.id); });
    (S.schergen || []).forEach(function (m) { out.push('s:' + m.id); });
    return out;
  }
  /* Glücksfund: eine zufällige Karte der Auslage, die höchstens max Gold kostet */
  function gluecksfund(S, h, max, quelle) {
    var idx = S.auslage.map(function (id, i) { return i; }).filter(function (i) { return (CARDS[S.auslage[i]].k || 0) <= max && !CARDS[S.auslage[i]].relikt; });
    if (!idx.length) { addRes(S, 'gold', 1); log(S, (quelle || 'Glücksfund') + ': Nichts Passendes in der Auslage, dafür +1 Gold.', 'held'); return; }
    var i = idx[Math.floor(Math.random() * idx.length)], id = S.auslage.splice(i, 1)[0];
    h.discard.push(newCard(S, id));
    log(S, (quelle || 'Glücksfund') + ': ' + CARDS[id].n + ' kommt kostenlos auf die Ablage von ' + HEROES[h.id].n + '.', 'held');
    S.letzterFund = id;
    refill(S);
  }
  /* Würde die Kombo dieser Karte jetzt auslösen? (für die Anzeige in der Hand) */
  function comboAktiv(S, d) {
    var c = CARDS[d]; if (!c || !S.ts) return false;
    var gs = S.ts.guilds || {}, prev = c.g ? (gs[c.g] || 0) : 0;
    if (c.bonus && prev > 0) return true;
    if (c.schmiede && (S.ts.glut || 0) + (c.glut || 0) >= (S.bal.schmiedeGlut || 2)) return true;
    if (c.perGuild && prev > 0) return true;
    if (c.perDraw && S.ts.drawn) return true;
    if (c.vielfalt) { var n = Object.keys(gs).filter(function (g) { return gs[g] > 0; }).length + (c.g && !gs[c.g] ? 1 : 0); if (n >= c.vielfalt.n) return true; }
    if (c.g && (S.ts.next || []).some(function (q) { return q.g === c.g; })) return true;
    if (c.g && hero(S).arts.some(function (a) { var op = CARDS[a.d].onPlay; return op && op.g === c.g; })) return true;
    return false;
  }
  function playCard(S, u) {
    var h = hero(S), i = h.hand.map(function (c) { return c.u; }).indexOf(u);
    if (i < 0) throw new Error('Diese Karte ist nicht auf der Hand.');
    if (CARDS[h.hand[i].d].t === 'makel') throw new Error('Ein Makel lässt sich nicht spielen. Tilge ihn für ' + (h.id === 'nesrin' && up(h, 0, 3) ? '1 LP.' : S.bal.tilgen + ' Licht.'));
    var c = h.hand.splice(i, 1)[0], d = CARDS[c.d];
    var prevG = d.g ? (S.ts.guilds[d.g] || 0) : 0, hadGuild = prevG > 0;
    if (d.g) S.ts.guilds[d.g] = prevG + 1;
    if (d.wild) Object.keys(GILDEN).forEach(function (g) { if (g !== d.g) S.ts.guilds[g] = (S.ts.guilds[g] || 0) + 1; });
    /* vorbereitete Verstärkungen (Schleifstein, Weihrauch) */
    if (d.g && S.ts.next && S.ts.next.length) { var nx = S.ts.next.filter(function (q) { return q.g === d.g; })[0]; if (nx) { S.ts.next.splice(S.ts.next.indexOf(nx), 1); gain(S, h, nx); log(S, CARDS[nx.von].n + ' verstärkt ' + d.n + '.', 'held'); } }
    /* Werkstätten: ausliegende Artefakte verstärken jede Karte ihrer Gilde */
    if (d.g) h.arts.forEach(function (a) { var op = CARDS[a.d].onPlay; if (op && op.g === d.g && a.u !== c.u) gain(S, h, op); });
    if (d.t === 'artefakt') {
      h.arts.push(c);
      if (c.d === 'buendnis') addRes(S, 'gold', 1);
      if (c.d === 'banner' || c.d === 'waffenbruder' || c.d === 'wolf') addRes(S, 'angriff', 1);
      if (c.d === 'falke') addRes(S, 'licht', 1);
      if (c.d === 'grubenlampe') addRes(S, 'licht', 2);
      if (c.d === 'schuppe') addRes(S, 'gold', 2);
      if (c.d === 'kompass') { addRes(S, 'gold', 1); S.ts.freeMove += 1; }
      if (c.d === 'guertel') { h.max += 3; heal(S, h, 3); }
    } else S.ts.played.push(c);
    if (d.gold) addRes(S, 'gold', d.gold);
    if (d.angriff) addRes(S, 'angriff', d.angriff);
    if (h.id === 'brakka' && h.haltung === 'sturm' && d.t === 'waffe' && (S.ts.sturmN || 0) < (S.bal.sturmMax === undefined ? 99 : S.bal.sturmMax)) { S.ts.sturmN = (S.ts.sturmN || 0) + 1; addRes(S, 'angriff', 1); }
    if (h.noten && TOENE.indexOf(d.t) >= 0) { h.noten.push(d.t); if (h.noten.length > 4) h.noten.shift(); }
    if (d.befehl) S.ts.extraBefehl = (S.ts.extraBefehl || 0) + d.befehl;
    if (d.zaehmRabatt) S.ts.zaehmRabatt = (S.ts.zaehmRabatt || 0) + d.zaehmRabatt;
    if (d.licht) addRes(S, 'licht', d.licht);
    if (hadGuild && d.bonus) gain(S, h, d.bonus);
    if (d.perGuild && prevG) { var k2 = Math.min(prevG, d.perGuild.max || 99); for (var pg = 0; pg < k2; pg++) gain(S, h, d.perGuild); }
    if (d.vielfalt && Object.keys(S.ts.guilds).filter(function (g) { return S.ts.guilds[g] > 0; }).length >= d.vielfalt.n) gain(S, h, d.vielfalt);
    if (d.perDraw && S.ts.drawn) { var k3 = Math.min(S.ts.drawn, d.perDraw.max || 99); for (var pd = 0; pd < k3; pd++) gain(S, h, d.perDraw); }
    if (d.next) { S.ts.next = S.ts.next || []; S.ts.next.push({ g: d.next.g, gold: d.next.gold, angriff: d.next.angriff, licht: d.next.licht, draw: d.next.draw, von: c.d }); }
    if (d.healAll) S.heroes.forEach(function (x) { heal(S, x, d.healAll); });
    if (d.draw) { var vor2 = h.hand.length; drawN(S, h, d.draw); var gez = h.hand.length - vor2; log(S, HEROES[h.id].n + (gez ? ' zieht ' + (gez === 1 ? '1 Karte' : gez + ' Karten') : ' kann nicht ziehen, Stapel und Ablage sind leer') + ' (' + d.n + ').', 'held'); }
    if (d.rune && S.bollwerk && S.bollwerk[h.ort] > 0) addRes(S, 'angriff', d.rune);
    if (d.blut) { var lost = Math.min(d.blut, h.lp - 1); if (lost > 0) { h.lp -= lost; log(S, HEROES[h.id].n + ' zahlt ' + lost + ' LP für ' + d.n + '.', 'held'); adernFuellen(S, h, lost); } }
    if (d.othersGold) S.heroes.forEach(function (x, xi) { if (xi !== S.turn) x.bonusGold += d.othersGold; });
    if (d.discount) S.ts.discount += d.discount;
    if (d.shield) h.shield += d.shield;
    if (d.smoke) S.smoke += d.smoke;
    if (d.bannBoost) S.ts.bannBoost = true;
    if (d.fullBonus) S.ts.fullBonus += d.fullBonus;
    if (d.freeMove) S.ts.freeMove += d.freeMove;
    if (d.healHere) S.heroes.forEach(function (x) { if (x.ort === h.ort) heal(S, x, d.healHere); });
    if (d.heal) S.pendingQ.push({ type: 'hero', why: 'heal', amount: d.heal, card: d.n });
    if (d.otherDraw) { if (S.heroes.length > 1) S.pendingQ.push({ type: 'hero', why: 'draw', amount: d.otherDraw, exclude: S.turn, card: d.n }); }
    if (d.trash) S.pendingQ.push({ type: 'trash', hero: S.turn, scope: 'handdiscard', optional: true, why: d.n });
    if (d.purify) S.pendingQ.push({ type: 'ort', why: 'hymne', left: 1, amount: d.purify });
    if (d.breakCurse) { if (S.villains.some(function (v) { return v.alive; })) S.pendingQ.push({ type: 'curse', why: d.n }); }
    if (d.peek) { var n = d.peek + (c.d === 'spaehen' && up(h, 0, 1) ? 2 : 0); openPeek(S, n, d.peekMode, d.n); }
    if (d.wurf) wuerfeln(S, h, c.d);
    if (d.glut) { S.ts.glut = (S.ts.glut || 0) + d.glut; log(S, d.n + ': Die Esse glüht, ' + S.ts.glut + ' Glut.', 'held'); }
    if (d.schmiede) {
      var gl = S.ts.glut || 0;
      var sg = S.bal.schmiedeGlut || 2, mg = S.bal.meisterGlut || 4;
      if (gl >= sg) { var meister = gl >= mg; S.ts.glut = gl - (meister ? mg : sg); S.pendingQ.push({ type: 'schmiede', meister: meister, card: d.n, glut: meister ? mg : sg }); }
      else log(S, d.n + ': Die Esse ist zu kalt, zum Schmieden brauchst du ' + sg + ' Glut.', 'held');
    }
  }
  /* Schmieden: das Stück landet auf der Ablage des gewählten Helden */
  var STUECKE = { klinge: ['schmiedeklinge', 'meisterklinge'], schild: ['schmiedeschild', 'runenpanzer'] };
  function schmiedeStueck(S, p, hi, art) {
    var t = S.heroes[hi]; if (!t || !STUECKE[art]) throw new Error('Wähle ein Stück und einen Helden.');
    var id = STUECKE[art][p.meister ? 1 : 0];
    t.discard.push(newCard(S, id));
    S.schmiedeN = (S.schmiedeN || 0) + 1;
    S.geschmiedet = (S.geschmiedet || []).concat([{ n: S.schmiedeN, id: id, hero: hi, meister: !!p.meister }]).slice(-6);
    stats(S).forged = (stats(S).forged || 0) + 1;
    log(S, 'Ortwin schmiedet ' + (p.meister ? 'ein Meisterstück, ' : '') + (id === 'runenpanzer' ? 'einen ' : 'eine ') + CARDS[id].n + ' für ' + (hi === S.turn ? 'sich selbst' : HEROES[t.id].n) + '. Es liegt auf der Ablage.', 'held');
  }
  function openPeek(S, n, mode, label) {
    if (S.sDeck.length < n && S.sAblage.length) { S.sDeck = S.sDeck.concat(shuffle(S.sAblage)); S.sAblage = []; }
    n = Math.min(n, S.sDeck.length); if (!n) return;
    S.pendingQ.push({ type: 'peek', mode: mode, n: n, why: label });
  }
  function buy(S, src) {
    var h = hero(S), id, fromA = src.from === 'auslage';
    if (curse(S, 'morwen') && S.ts.buys >= 1) throw new Error('Morganas Fluch: Pro Zug nur 1 Kauf.');
    id = fromA ? S.auslage[src.i] : src.id;
    if (!id || (!fromA && DAUER.indexOf(id) < 0)) throw new Error('Diese Karte gibt es nicht.');
    var k = kosten(S, id, fromA);
    if (S.ts.gold < k) throw new Error('Zu wenig Gold: ' + CARDS[id].n + ' kostet ' + k + '.');
    S.ts.gold -= k; S.ts.buys++; S.ts.firstBuyDone = true; S.ts.discount = 0;
    if (fromA) S.auslage.splice(src.i, 1);
    var card = newCard(S, id);
    if (mirelaOptions(S)) S.pendingQ.push({ type: 'buydest', card: card });
    else h.discard.push(card);
    log(S, HEROES[h.id].n + ' kauft ' + CARDS[id].n + ' für ' + k + ' Gold.', 'held');
    if (linger(S, 'goldfieber')) hurt(S, S.turn, 1, 'Goldfieber');
    if (S.ts.buys === 1) h.arts.forEach(function (a) { var ob = CARDS[a.d].onBuy; if (ob) { gain(S, h, ob); log(S, CARDS[a.d].n + ': ' + effText(ob) + '.', 'held'); } });
    if (fromA) refill(S);
    checkEnd(S);
  }
  function mirelaOptions(S) {
    var h = hero(S);
    if (h.id !== 'mirela') return false;
    return (!S.ts.mtop) || up(h, 0, 2);
  }
  function attackPreview(S, vid, amount) {
    var v = villain(S, vid), h = hero(S), parts = [];
    if (!v) return { dmg: 0, parts: [] };
    var dmg = amount, full = v.lp === v.max;
    if (!S.ts.hortUsed && VILLAINS[vid].hort && h.ort === VILLAINS[vid].hort) { dmg += 1; parts.push('+1 Hort'); }
    if (full && h.id === 'fenn' && up(h, 1, 2)) { dmg += 2; parts.push('+2 Assassine'); }
    if (full && hasScar(h, 'hinkebein')) { dmg += 1; parts.push('+1 Hinkebein'); }
    if (full && S.ts.fullBonus) { dmg += S.ts.fullBonus; parts.push('+' + S.ts.fullBonus + ' Totenglocke'); }
    if (h.id === 'tamo' && up(h, 1, 2) && !S.ts.spott) { dmg += 1; parts.push('+1 Spott'); }
    if (h.id === 'brakka' && up(h, 1, 3) && v.lp <= 4 && amount >= 2) { dmg = Math.max(dmg, v.lp); parts.push('Hinrichtung'); }
    return { dmg: dmg, parts: parts, full: full };
  }
  function attack(S, vid, amount) {
    var v = villain(S, vid), h = hero(S);
    if (!v || !v.alive) throw new Error('Dieser Bösewicht ist schon besiegt.');
    amount = Math.floor(amount);
    if (amount < 1 || amount > S.ts.angriff) throw new Error('So viel Angriff hast du nicht.');
    if (vid === bossId(S) && S.villains.some(function (x) { return x.alive && x.id !== vid; })) throw new Error(VILLAINS[vid].kurz + ' ist unverwundbar, solange andere Bösewichte leben.');
    var pv = attackPreview(S, vid, amount), dmg = pv.dmg;
    if (curse(S, 'graukrall') && dmg < S.bal.grauMin) throw new Error('Fluch des Weißen Drachen: Ein Angriff mit nur 1 Schaden verpufft. Setze mindestens ' + S.bal.grauMin + ' ein.');
    S.ts.angriff -= amount; S.ts.hit = S.ts.hit || {}; S.ts.hit[vid] = true;
    if (!S.ts.hortUsed && VILLAINS[vid].hort && h.ort === VILLAINS[vid].hort) S.ts.hortUsed = true;
    if (pv.full && S.ts.fullBonus) S.ts.fullBonus = 0;
    if (h.id === 'tamo' && up(h, 1, 2)) S.ts.spott = true;
    v.lp = Math.max(0, v.lp - dmg);
    log(S, HEROES[h.id].n + ' trifft ' + VILLAINS[vid].kurz + ' für ' + dmg + ' Schaden (' + v.lp + '/' + v.max + ' LP).', 'held');
    if (v.lp <= 0) defeat(S, v);
  }
  function bannRate(S) {
    var h = hero(S);
    if (S.ts.bannBoost) return 1;
    if (h.id === 'ilvar' && (!S.bal.ilvarCap || (S.ts.ilvarBann || 0) < S.bal.ilvarCap)) return S.bal.ilvarRate || 1;
    return S.bal.bann;
  }
  function bannErlaubt(S) { return !S.bal.bannIlvar || hero(S).id === 'ilvar' || !!S.ts.bannBoost; }
  function bannen(S, n) {
    if (linger(S, 'schweigen')) throw new Error('Gelübde des Schweigens: Bis zum Ende dieses Zugs kann niemand bannen.');
    if (!bannErlaubt(S)) throw new Error('Licht bannen kann nur Ilvar. Mit einem Bannsiegel geht es in diesem Zug auch für dich.');
    n = Math.floor(n || 1); var c = 0;
    if (n < 1) throw new Error('Bannen kostet ' + bannRate(S) + ' Licht je Angriff.');
    var T = clone(S.ts);
    for (var i = 0; i < n; i++) { var r = bannRate(S); c += r; if (hero(S).id === 'ilvar' && r < S.bal.bann) S.ts.ilvarBann = (S.ts.ilvarBann || 0) + 1; }
    if (S.ts.licht < c) { S.ts = T; throw new Error('Bannen kostet ' + bannRate(S) + ' Licht je Angriff.'); }
    S.ts.licht -= c; S.ts.angriff += n;
    log(S, HEROES[hero(S).id].n + ' bündelt ' + c + ' Licht zu ' + n + ' Angriff.', 'held');
  }
  function healAction(S, idx) {
    var h = hero(S), t = S.heroes[idx];
    if (!t) throw new Error('Diesen Helden gibt es nicht.');
    if (t.ort !== h.ort) throw new Error('Heilen geht nur bei Helden an deinem Ort.');
    if (curse(S, 'aebtissin')) throw new Error('Die Äbtissin verhindert jede Heilung.');
    if (t.lp >= t.max) throw new Error(HEROES[t.id].n + ' ist unverletzt.');
    if (S.ts.licht < 1) throw new Error('Heilen kostet 1 Licht je LP.');
    S.ts.licht -= 1; heal(S, t, h.id === 'yara' && up(h, 1, 2) ? 2 : 1);
    log(S, HEROES[h.id].n + ' heilt ' + (idx === S.turn ? 'sich' : HEROES[t.id].n) + ' um 1 LP.', 'held');
  }
  function purifyCost(S) {
    var c = S.bal.purify + (kettenKosten(S) ? 1 : 0), h = hero(S);
    if (h.id === 'ilvar' && S.ts.weben < (up(h, 1, 2) ? 2 : 1)) c -= 1;
    return Math.max(0, c);
  }
  function kettenKosten(S) { return curse(S, 'kettenritter') && S.bal.kette === 'kosten'; }
  function purifyCostA(S) { return S.bal.purifyA + (kettenKosten(S) ? 1 : 0); }
  function hexenkreis(S, o) { return linger(S, 'hexenkreis') && (o === 'hain' || nachbarn('hain').indexOf(o) >= 0); }
  function purify(S, o, mitAngriff) {
    if (S.orte[o] <= 0) throw new Error(ORTNAME[o] + ' ist schon rein.');
    if (hexenkreis(S, o)) throw new Error('Morganas Hexenkreis: ' + ORTNAME[o] + ' lässt sich in diesem Zug nicht läutern.');
    if (curse(S, 'kettenritter') && S.bal.kette === 'limit' && (S.ts.purges || 0) >= 2) throw new Error('Der Fluch des Kettenritters: Pro Zug läuterst du höchstens 2 Verderbnis.');
    S.ts.purges = (S.ts.purges || 0) + 1;
    if (mitAngriff) {
      var ca = purifyCostA(S);
      if (S.ts.angriff < ca) throw new Error('Niederkämpfen kostet ' + ca + ' Angriff.');
      S.ts.angriff -= ca; S.orte[o]--; stats(S).purged++; questTick(S, 'purge');
      log(S, HEROES[hero(S).id].n + ' kämpft die Verderbnis ' + ORTAN[o] + ' nieder (' + S.orte[o] + ' übrig).', 'held');
      return;
    }
    var c = purifyCost(S), h = hero(S);
    if (S.ts.licht < c) throw new Error('Läutern kostet ' + c + ' Licht.');
    S.ts.licht -= c; S.orte[o]--; stats(S).purged++; questTick(S, 'purge');
    if (h.id === 'ilvar' && c < S.bal.purify + (kettenKosten(S) ? 1 : 0)) S.ts.weben++;
    log(S, HEROES[h.id].n + ' läutert ' + ORTNAME[o] + ' (' + S.orte[o] + ' Verderbnis).', 'held');
  }
  function move(S, o, u) {
    var h = hero(S);
    if (linger(S, 'blockade')) throw new Error('Das schwarze Segel: In diesem Zug wechselt niemand den Ort.');
    if (S.ts.moved && !S.ts.freeMove) throw new Error('Du hast den Ort in diesem Zug schon gewechselt.');
    if (h.ort === o) throw new Error('Du stehst schon dort.');
    if (S.ts.freeMove) { S.ts.freeMove--; }
    else {
      var i = h.hand.map(function (c) { return c.u; }).indexOf(u); if (i < 0) throw new Error('Wähle eine Handkarte zum Ablegen.');
      h.discard.push(h.hand.splice(i, 1)[0]); S.ts.moved = true;
    }
    h.ort = o;
    log(S, HEROES[h.id].n + ' zieht ' + ORTZU[o] + '.', 'held');
  }
  function hafenSwap(S, u) {
    var h = hero(S);
    if (S.ts.hafen >= segenFaktor(S, 'hafen')) throw new Error('Der Segen von Tintagel ist in diesem Zug nicht verfügbar.');
    var i = h.hand.map(function (c) { return c.u; }).indexOf(u); if (i < 0) throw new Error('Wähle eine Handkarte.');
    h.discard.push(h.hand.splice(i, 1)[0]); drawN(S, h, 1); S.ts.hafen++;
  }
  function endTurn(S) {
    var h = hero(S);
    if (S.phase !== 'held') throw new Error('Gerade läuft die Schattenphase.');
    S.phaseStart = S.rid;
    if (S.forderung && S.forderung.hero === S.turn) {
      var kr = villain(S, 'kettenritter');
      if (kr && kr.alive && !(S.ts.hit && S.ts.hit.kettenritter)) { log(S, HEROES[h.id].n + ' hat die Forderung des Kettenritters ausgeschlagen.', 'schatten'); hurt(S, S.turn, 3, 'Forderung'); }
      S.forderung = null;
      if (S.over) return;
    }
    questTick(S, 'zug');
    var t = segenFaktor(S, 'tempel'); if (t) heal(S, h, t);
    if (hasArt(h, 'schleier')) heal(S, h, 2 * countArt(h, 'schleier'));
    if (h.id === 'ilvar' && up(h, 0, 2)) S.heroes.forEach(function (x) { if (x.lp < x.max / 2) heal(S, x, 1); });
    if (h.id === 'ilvar' && h.kerzen !== undefined) {
      var km = S.bal.kerzenMax || 3, nk = Math.min(S.ts.licht, km - h.kerzen);
      if (nk > 0) { h.kerzen += nk; S.ts.licht -= nk; var fk = Math.min(S.bal.kerzenFunke || 0, km - h.kerzen); h.kerzen += fk; log(S, 'Ilvar entzündet ' + (nk === 1 ? 'eine Kerze' : nk + ' Kerzen') + (fk ? ', der Funke springt auf eine weitere über' : '') + ' (' + h.kerzen + ' brennen).', 'held'); }
    }
    if (hatTier(h, 'hirsch')) heal(S, h, 1);
    if (S.bal.glutBleibt && h.id === 'ortwin' && tabAn(S, 'ortwin')) h.glut = Math.min(S.bal.glutBleibt, S.ts.glut || 0);
    h.discard = h.discard.concat(S.ts.played, h.hand); h.hand = []; S.ts.played = [];
    drawN(S, h, curse(S, 'schwarzsegel') ? 4 : 5, true);
    if (S.bal.verfall && !segenAktiv(S, 'markt', true) && S.auslage.length) {
      var gone = S.auslage[0];
      var ve = event(S, 'verfall', 'Caerleon verfällt', CARDS[gone].n + ' verfällt', 'Solange der Segen von Caerleon erloschen ist, verschwindet am Ende jedes Heldenzugs die älteste Karte der Auslage. Läutert Caerleon, um das zu beenden.', { t: 'card', id: gone });
      S.curEv = ve; marketLoss(S, 'Caerleon verfällt'); S.curEv = null;
    }
    refill(S);
    if (S.over) return;
    S.lastTurn = S.turn; S.phaseFlags = {}; S.inShadow = true; S.phase = 'schatten';
    if (S.aktEnde && !letzterAkt(S)) { zwischenspiel(S); return; }
    S.shadowTotal = S.shadowLeft = stufe(S) + (S.extraShadow || 0); S.extraShadow = 0;
  }
  /* Zwischen zwei Akten: Die Wacht rastet, der Markt bekommt Nachschub, dann rücken die nächsten Bösewichte an */
  function zwischenspiel(S) {
    S.aktEnde = false; S.akt++; S.zwischen = true;
    S.shadowTotal = S.shadowLeft = 0; S.extraShadow = 0;
    var A = S.akte[S.akt], last = S.akt === S.akte.length - 1, K = S.kap ? KAPITEL[S.kap] : null;
    var e = event(S, 'akt', 'Akt ' + ROMZ[S.akt] + ' von ' + ROMZ[S.akte.length - 1], A.t, A.x, { t: 'akt' });
    e.idx = 1; e.fl = ''; S.curEv = e;
    var heil = S.bal.aktHeal || 0;
    if (heil) S.heroes.forEach(function (h) { h.lp = Math.min(h.max, Math.max(0, h.lp) + heil); });
    if (heil) log(S, 'Die Wacht rastet: Jeder Held heilt ' + heil + ' LP.', 'held');
    if (S.bal.aktVerz && S.verz > 0) { S.verz = Math.max(0, S.verz - S.bal.aktVerz); log(S, 'Neuer Mut: Verzweiflung sinkt auf ' + S.verz + '.', 'held'); }
    if (S.bal.aktRein) { var weg = 0; ORTE.forEach(function (o) { var r = Math.min(S.orte[o], S.bal.aktRein); S.orte[o] -= r; weg += r; }); if (weg) log(S, 'Die Wacht läutert Logres: ' + weg + ' Verderbnis verschwinden.', 'held'); }
    var proAkt = (S.bal.aktStufeK && S.bal.aktStufeK[S.kap] !== undefined) ? S.bal.aktStufeK[S.kap] : ((K && K.aktStufe !== undefined) ? K.aktStufe : (S.bal.aktStufe || 0));
    var basis = ((K && K.stufe) || 0) + proAkt * S.akt;
    if (S.stufeIdx > basis) { var vor = stufe(S); S.stufeIdx = basis; log(S, 'Die Schatten weichen: Schattenstufe ' + vor + ' → ' + stufe(S) + '.', 'held'); }
    S.flutSeitUhr = false; S.uhrStart = S.round;
    S.linger = {}; S.forderung = null;
    /* Schattendeck neu mischen, Atempausen verfallen, die neuen Gegner bringen ihre Karten mit */
    S.sDeck = S.sDeck.concat(S.sAblage).filter(function (c) { return c.k !== 'ruhe'; }); S.sAblage = [];
    var neu = [], kommt = A.v.slice();
    kommt.forEach(function (id) {
      var v = villain(S, id);
      if (v) { var lp = rueckLp(S, id); v.alive = true; v.fled = false; v.lp = lp; v.max = lp; log(S, VILLAINS[id].n + ' kehrt zurück (' + lp + ' LP).', 'flut'); }
      else { var lp2 = vlp(S, id); S.villains.push({ id: id, lp: lp2, max: lp2, alive: true }); log(S, VILLAINS[id].n + ' erscheint (' + lp2 + ' LP).', 'flut'); }
      neu = neu.concat(wutKarten(id), schergenKarten(S, id));
    });
    if (A.boss && S.boss) {
      var bid = bossId(S), bl = vlp(S, bid);
      S.villains.push({ id: bid, lp: bl, max: bl, alive: true }); S.bossAwake = false;
      neu = neu.concat(wutKarten(bid), schergenKarten(S, bid));
      log(S, VILLAINS[bid].n + ' wartet hinter ' + kommt.map(function (id) { return VILLAINS[id].kurz; }).join(' und ') + '. Erst wenn sie fallen, ist er verwundbar.', 'flut');
    }
    S.sDeck = shuffle(S.sDeck.concat(neu));
    nachschub(S);
    S.curEv = null;
    S.heroes.forEach(function (h, i) { S.pendingQ.push({ type: 'trash', hero: i, scope: 'all', optional: true, why: 'Rast am Lagerfeuer' }); });
    questTick(S, 'akt');
    checkEnd(S);
  }
  /* Nachschub für den Markt: frische Karten mit eigenen Schattenfluten unter den Marktstapel */
  function nachschub(S) {
    var n = (S.bal.nachschub || 0) + Math.max(0, S.heroes.length - 2) * Math.ceil((S.bal.marktPlus || 0) / 2), F = S.bal.nachschubFluten || 0;
    if (!n) return;
    var m = shuffle(marktPool(S)).slice(0, n), size = Math.ceil(m.length / Math.max(1, F)), piles = [];
    if (!F) piles.push(m);
    for (var p = 0; p < F; p++) { var pile = m.slice(p * size, (p + 1) * size); pile.push('flut'); piles.push(shuffle(pile)); }
    S.mDeck = S.mDeck.concat([].concat.apply([], piles)); S.flutenTotal += F;
    log(S, 'Nachschub für den Markt: ' + m.length + ' Karten' + (F ? ' und ' + F + (F === 1 ? ' Schattenflut' : ' Schattenfluten') : '') + ' kommen unter den Marktstapel.', 'held');
  }
  function nextTurn(S) {
    if (S.phase !== 'schatten') throw new Error('Es läuft keine Schattenphase.');
    if (S.shadowLeft > 0) throw new Error('Deckt zuerst alle Schattenkarten auf.');
    S.heroes.forEach(function (x) { x.shield = 0; }); S.smoke = 0; S.inShadow = false; S.phaseFlags = {}; S.zwischen = false;
    checkEnd(S); if (S.over) return;
    S.turn = (S.turn + 1) % S.heroes.length;
    if (S.turn === 0) S.round++;
    S.zug = (S.zug || 0) + 1;
    startTurn(S);
  }

  /* ---------------- Auswahl auflösen ---------------- */
  function resolve(S, val) {
    var p = S.pendingQ[0]; if (!p) throw new Error('Gerade gibt es nichts zu wählen.');
    if (p.type === 'hero') {
      if (val === null) { S.pendingQ.shift(); return; }
      var t = S.heroes[val]; if (!t || val === p.exclude) throw new Error('Wähle einen anderen Helden.');
      if (p.why === 'heal') { var g = heal(S, t, p.amount); log(S, HEROES[t.id].n + ' heilt ' + g + ' LP.', 'held'); }
      else if (p.why === 'schild') { t.shield += p.amount; log(S, p.card + ': ' + HEROES[t.id].n + ' erhält ' + p.amount + ' Schild für die nächste Schattenphase.', 'held'); if (p.heal) heal(S, t, p.heal); }
      else { drawN(S, t, p.amount); log(S, HEROES[t.id].n + ' zieht ' + p.amount + (p.amount === 1 ? ' Karte.' : ' Karten.'), 'held'); }
      S.pendingQ.shift(); return;
    }
    if (p.type === 'griff') {
      var fh = S.heroes[p.fenn], neu = p.card; S.pendingQ.shift();
      if (val === true && fh.griff) { if (S.bal.tauschBann) S.verbannt = (S.verbannt || []).concat([neu]); else S.sDeck.push(neu); neu = fh.griff; fh.griff = null; stats(S).tausch = (stats(S).tausch || 0) + 1; if (S.bal.tauschBeute) { fh.bonusGold += S.bal.tauschBeute; } log(S, 'Schattengriff: Fenn tauscht ' + shadowTitle(p.card) + ' gegen ' + shadowTitle(neu) + '. ' + (S.bal.tauschBann ? 'Die aufgedeckte Karte verschwindet für immer.' : 'Die aufgedeckte Karte wandert unter den Stapel.'), 'held'); }
      revealOne(S, neu); return;
    }
    if (p.type === 'schmiede') {
      if (val === null) { S.pendingQ.shift(); log(S, 'Ortwin lässt die Glut verglimmen.', 'held'); return; }
      schmiedeStueck(S, p, val.hero, val.art); S.pendingQ.shift(); return;
    }
    if (p.type === 'ziel') {
      if (val === null) { S.pendingQ.shift(); return; }
      if (zielListe(S).indexOf(val) < 0) throw new Error('Dieses Ziel ist nicht erreichbar.');
      S.pendingQ.shift();
      if (val.slice(0, 2) === 's:') { var zm = S.schergen.filter(function (m) { return m.id === val.slice(2); })[0]; damageScherge(S, zm, p.amount, p.card); return; }
      var zv = villain(S, val.slice(2)); zv.lp = Math.max(0, zv.lp - p.amount);
      log(S, p.card + ' trifft ' + VILLAINS[zv.id].kurz + ' für ' + p.amount + ' Schaden (' + zv.lp + '/' + zv.max + ' LP).', 'held');
      if (zv.lp <= 0) defeat(S, zv);
      return;
    }
    if (p.type === 'wurf') {
      var wh = S.heroes[p.hero === undefined ? S.turn : p.hero];
      S.pendingQ.shift();
      if (val === 'neu' && neuWuerfe(S, wh) > 0) {
        S.ts.neu = (S.ts.neu || 0) + 1;
        var w2 = wurf(S, CARDS[p.card].n + ' (neu gewürfelt)', p.card);
        log(S, HEROES[wh.id].n + ' würfelt neu.', 'held');
        wurfWirkung(S, wh, p.card, w2);
      } else wurfWirkung(S, wh, p.card, p.w);
      return;
    }
    if (p.type === 'ort') {
      if (val === null) { S.pendingQ.shift(); return; }
      if (ORTE.indexOf(val) < 0) throw new Error('Wähle einen Ort.');
      if (p.why === 'hymne') { var r = Math.min(p.amount, S.orte[val]); S.orte[val] -= r; stats(S).purged += r; questTick(S, 'purge'); log(S, (p.card || 'Morgenhymne') + ': ' + ORTNAME[val] + ' −' + r + ' Verderbnis.', 'held'); S.pendingQ.shift(); return; }
      if (S.orte[val] > 0) S.orte[val]--;
      p.left--; if (p.left <= 0) S.pendingQ.shift();
      return;
    }
    if (p.type === 'curse') {
      if (val === null) { S.pendingQ.shift(); return; }
      var cv = villain(S, val); if (!cv || !cv.alive) throw new Error('Wähle einen lebenden Bösewicht.');
      S.ts.broken = val; log(S, 'Der Fluch von ' + VILLAINS[val].kurz + ' ist in diesem Zug gebrochen.', 'held');
      S.pendingQ.shift(); return;
    }
    if (p.type === 'trash') {
      var h = S.heroes[p.hero];
      if (val === null) { S.pendingQ.shift(); return; }
      var piles = p.scope === 'all' ? ['hand', 'discard', 'deck'] : ['hand', 'discard'], done = false;
      piles.forEach(function (pl) { if (done) return; var i = h[pl].map(function (c) { return c.u; }).indexOf(val); if (i >= 0) { var c = h[pl].splice(i, 1)[0]; done = true; log(S, HEROES[h.id].n + ' entfernt ' + CARDS[c.d].n + ' dauerhaft.', 'held'); } });
      if (!done) throw new Error('Diese Karte gibt es nicht mehr.');
      S.pendingQ.shift(); return;
    }
    if (p.type === 'peek') {
      var top = S.sDeck.slice(0, p.n);
      if (p.mode === 'order') {
        var ord = (val || []).filter(function (i) { return i >= 0 && i < p.n; });
        if (ord.length !== p.n) ord = top.map(function (_, i) { return i; });
        S.sDeck = ord.map(function (i) { return top[i]; }).concat(S.sDeck.slice(p.n));
      } else {
        var max = p.mode === 'bottom1' ? 1 : 2, sel = (val || []).slice(0, max);
        var keep = top.filter(function (_, i) { return sel.indexOf(i) < 0; }), down = top.filter(function (_, i) { return sel.indexOf(i) >= 0; });
        S.sDeck = keep.concat(S.sDeck.slice(p.n)).concat(down);
        if (down.length) log(S, down.length + (down.length === 1 ? ' Schattenkarte wandert' : ' Schattenkarten wandern') + ' unter den Stapel.', 'held');
      }
      S.pendingQ.shift(); return;
    }
    if (p.type === 'buydest') {
      var hi = val && typeof val.hero === 'number' ? val.hero : S.turn, tgt = S.heroes[hi];
      if (val && val.kind === 'top') { tgt.deck.unshift(p.card); S.ts.mtop = true; log(S, CARDS[p.card.d].n + ' liegt jetzt oben auf dem Stapel von ' + HEROES[tgt.id].n + '.', 'held'); }
      else tgt.discard.push(p.card);
      S.pendingQ.shift(); return;
    }
    if (p.type === 'zeit') {
      var zi = Number(val); if (!(zi >= 0 && zi < S.auslage.length)) zi = 0;
      S.ts.zeitIdx = zi; S.pendingQ.shift(); endTurn(S); return;
    }
  }

  /* ---------------- Fähigkeiten ---------------- */
  function ability(S, what, arg) {
    var h = hero(S);
    /* ---- Tableaus ---- */
    if (what === 'haltung') {
      if (h.id !== 'brakka' || !h.haltung) throw new Error('Nur Brakka wechselt die Haltung.');
      if (!HALTUNGEN[arg]) throw new Error('Wähle Sturm oder Schutz.');
      if (arg === h.haltung) throw new Error('Diese Haltung hast du schon.');
      if (S.ts.haltung) throw new Error('Du hast die Haltung in diesem Zug schon gewechselt.');
      S.ts.haltung = true; h.haltung = arg; h.hStufe = 1; h.hSeit = S.zug || 0;
      log(S, 'Brakka wechselt in die Haltung ' + HALTUNGEN[arg].n + ' (Stufe I).', 'held'); return;
    }
    if (what === 'kerze') {
      var ilv = S.heroes.filter(function (x) { return x.id === 'ilvar' && x.kerzen > 0; })[0];
      if (!ilv) throw new Error('Es brennt keine Kerze.');
      if (S.ts.kerze) throw new Error('Du hast in diesem Zug schon eine Kerze genommen.');
      if (arg === 'heal') { if (h.lp >= h.max) throw new Error('Du hast schon volle LP.'); if (curse(S, 'aebtissin')) throw new Error('Die Äbtissin verhindert jede Heilung.'); }
      ilv.kerzen--; S.ts.kerze = true; stats(S).kerzen = (stats(S).kerzen || 0) + 1;
      if (arg === 'heal') { heal(S, h, 1); log(S, HEROES[h.id].n + ' nimmt eine von Ilvars Kerzen und heilt 1 LP.', 'held'); }
      else { addRes(S, 'licht', 1); log(S, HEROES[h.id].n + ' nimmt eine von Ilvars Kerzen: +1 Licht.', 'held'); }
      return;
    }
    if (what === 'becher') {
      if (h.id !== 'mirela' || !h.strasse) throw new Error('Nur Mirela würfelt aus dem Becher.');
      var bk = S.bal.becher; if (bk === null || bk === undefined) throw new Error('Der Becher ist leer.');
      if (S.ts.becher) throw new Error('Du hast in diesem Zug schon aus dem Becher gewürfelt.');
      if (S.ts.gold < bk) throw new Error('Ein Glückswurf kostet ' + bk + ' Gold.');
      S.ts.gold -= bk; S.ts.becher = true; stats(S).becher = (stats(S).becher || 0) + 1;
      log(S, 'Mirela schüttelt den Becher' + (bk ? ' (' + bk + ' Gold)' : '') + '.', 'held');
      wuerfeln(S, h, 'gluecksbecher'); return;
    }
    if (what === 'griff') {
      if (h.id !== 'fenn' || h.griff === undefined) throw new Error('Nur Fenn greift nach den Schatten.');
      if (h.griff) throw new Error('Du hältst schon eine Schattenkarte.');
      if (S.ts.griff || S.ts.griffZurueck) throw new Error('Den Schattengriff kannst du erst im nächsten Zug wieder nutzen.');
      var gc = drawShadow(S); if (!gc) throw new Error('Das Schattendeck ist leer.');
      h.griff = gc; S.ts.griff = true; stats(S).griff = (stats(S).griff || 0) + 1;
      log(S, 'Schattengriff: Fenn nimmt ' + shadowTitle(gc) + ' an sich.', 'held'); return;
    }
    if (what === 'singen') {
      if (h.id !== 'tamo' || !h.noten) throw new Error('Nur Tamo singt aus dem Liederbuch.');
      if (S.ts.sang) throw new Error('Du hast in diesem Zug schon ein Lied angestimmt.');
      if (lieder(h).indexOf(arg) < 0) throw new Error('Die Töne ergeben dieses Lied nicht.');
      S.ts.sang = true; h.noten = []; stats(S).lieder = (stats(S).lieder || 0) + 1;
      var nh = S.heroes[(S.turn + 1) % S.heroes.length];
      if (arg === 'kehrreim') { addRes(S, 'gold', 1); if (nh !== h) nh.bonusGold += 1; else addRes(S, 'gold', 1); }
      if (arg === 'dreiklang') { addRes(S, 'angriff', 1); S.heroes.forEach(function (x, xi) { if (xi !== S.turn) x.bonusAngriff = (x.bonusAngriff || 0) + 1; }); }
      if (arg === 'finale') S.heroes.forEach(function (x) { drawN(S, x, 1); });
      log(S, 'Tamo stimmt an: ' + LIEDER[arg].n + '. ' + LIEDER[arg].x, 'held'); return;
    }
    if (what === 'zaehmen') {
      if (h.id !== 'yara' || !h.tiere) throw new Error('Nur Yara zähmt Tiere.');
      if (S.ts.zaehmen) throw new Error('Du hast in diesem Zug schon ein Tier gezähmt.');
      if (!h.wildnis.length) throw new Error('Die Wildnis ist leer.');
      var zk = Math.max(0, S.bal.zaehmen - (hatTier(h, 'eule') ? 1 : 0) - (S.ts.zaehmRabatt || 0));
      if (S.ts.licht < zk) throw new Error('Zähmen kostet ' + zk + ' Licht.');
      if (h.tiere.length >= tierPlaetze(h)) {
        var fi3 = Number(arg); if (!(fi3 >= 0 && fi3 < h.tiere.length)) throw new Error('Deine Gefährtenplätze sind voll. Wähle einen Gefährten, der in die Wildnis zurückkehrt.');
        var frei = h.tiere.splice(fi3, 1)[0]; h.wildnis.push(frei.id); log(S, 'Yara entlässt ' + TIERE[frei.id].n + ' in die Wildnis.', 'held');
      }
      S.ts.licht -= zk; S.ts.zaehmen = true;
      var neuT = h.wildnis.shift(); h.tiere.push({ id: neuT }); stats(S).gezaehmt = (stats(S).gezaehmt || 0) + 1;
      log(S, 'Yara zähmt ' + TIERE[neuT].n + (zk ? ' (' + zk + ' Licht)' : '') + '.', 'held');
      if (neuT === 'wolf') S.ts.angriff += 1; if (neuT === 'falke') S.ts.licht += 1; if (neuT === 'fuchs') S.ts.gold += 1;
      return;
    }
    if (what === 'befehl') {
      if (h.id !== 'yara' || !h.tiere) throw new Error('Nur Yara gibt ihren Gefährten Befehle.');
      var erlaubt = (S.bal.befehleMax === undefined ? 1 : S.bal.befehleMax) + (S.ts.extraBefehl || 0) + (up(h, 0, 3) ? 1 : 0);
      if ((S.ts.befehle || 0) >= erlaubt) throw new Error('Du hast in diesem Zug keinen Befehl mehr frei.');
      var a2 = arg || {}, t = h.tiere[Number(a2.i)]; if (!t) throw new Error('Wähle einen Gefährten.');
      if (S.bal.befehlKosten && S.ts.licht < S.bal.befehlKosten) throw new Error('Ein Befehl kostet ' + S.bal.befehlKosten + ' Licht.');
      var z = a2.z;
      if (t.id === 'wolf') {
        var wm = (S.schergen || []).filter(function (x) { return x.id === z; })[0];
        if (!wm || (wm.o !== h.ort && nachbarn(h.ort).indexOf(wm.o) < 0)) throw new Error('Der Wolf beißt nur Schergen an deinem Ort oder einem Nachbarort.');
        S.ts.befehle = (S.ts.befehle || 0) + 1; log(S, 'Yaras Wolf springt ' + (SCHERGEN[wm.v].f ? 'die ' : 'den ') + SCHERGEN[wm.v].n + ' ' + ORTAN[wm.o] + ' an.', 'held'); damageScherge(S, wm, S.bal.wolfBiss || 2, 'Wolf');
      } else if (t.id === 'falke') {
        if (ORTE.indexOf(z) < 0 || !S.orte[z]) throw new Error('Wähle einen Ort mit Verderbnis.');
        if (S.bal.falkeNah && z !== h.ort && nachbarn(h.ort).indexOf(z) < 0) throw new Error('Der Falke fliegt nur bis zu deinem Ort oder einem Nachbarort.');
        S.ts.befehle = (S.ts.befehle || 0) + 1; S.orte[z]--; stats(S).purged++; log(S, 'Yaras Falke kreist über ' + ORTNAME[z] + ': 1 Verderbnis verschwindet.', 'held'); questTick(S, 'purge');
      } else if (t.id === 'baer') {
        var bh = S.heroes[Number(z)]; if (!bh || bh.ort !== h.ort) throw new Error('Der Bär schützt nur Helden an deinem Ort.');
        S.ts.befehle = (S.ts.befehle || 0) + 1; bh.shield += 2; log(S, 'Yaras Bär stellt sich vor ' + (bh === h ? 'sie' : HEROES[bh.id].n) + ': 2 Schild.', 'held');
      } else if (t.id === 'hirsch') {
        var hh = S.heroes[Number(z)]; if (!hh) throw new Error('Wähle einen Helden.');
        if (curse(S, 'aebtissin')) throw new Error('Die Äbtissin verhindert jede Heilung.');
        S.ts.befehle = (S.ts.befehle || 0) + 1; var gh = heal(S, hh, 2); log(S, 'Der Hirsch berührt ' + HEROES[hh.id].n + ': +' + gh + ' LP.', 'held');
      } else if (t.id === 'eule') {
        S.ts.befehle = (S.ts.befehle || 0) + 1; openPeek(S, 2, 'bottom1', 'Nachtflug der Eule');
      } else if (t.id === 'fuchs') {
        S.ts.befehle = (S.ts.befehle || 0) + 1; drawN(S, h, 1); log(S, 'Der Fuchs stibitzt Yara eine Karte.', 'held');
      }
      if (S.bal.befehlKosten) S.ts.licht -= S.bal.befehlKosten;
      if (S.bal.befehlMuede) t.muede = true;
      stats(S).befehle = (stats(S).befehle || 0) + 1; return;
    }
    if (what === 'ernte') {
      if (h.id !== 'nesrin' || h.adern === undefined) throw new Error('Nur Nesrin erntet die Verderbnis.');
      if (S.ts.ernte) throw new Error('Du hast in diesem Zug schon geerntet.');
      if (h.lp <= S.bal.ernteLp) throw new Error('Dafür hast du zu wenig LP.');
      if (S.orte[h.ort] < (S.bal.ernteMin || 1)) throw new Error(S.orte[h.ort] ? 'Ernten kannst du erst ab ' + S.bal.ernteMin + ' Verderbnis an deinem Ort.' : 'An deinem Ort liegt keine Verderbnis.');
      if (hexenkreis(S, h.ort)) throw new Error('Morganas Hexenkreis: Hier lässt sich in diesem Zug keine Verderbnis beseitigen.');
      if (curse(S, 'kettenritter') && S.bal.kette === 'limit' && (S.ts.purges || 0) >= 2) throw new Error('Der Fluch des Kettenritters: Pro Zug beseitigst du höchstens 2 Verderbnis.');
      S.ts.purges = (S.ts.purges || 0) + 1;
      S.ts.ernte = true; S.orte[h.ort]--; stats(S).purged++; stats(S).ernte = (stats(S).ernte || 0) + 1;
      h.lp -= S.bal.ernteLp; log(S, 'Dunkle Ernte: Nesrin zahlt ' + S.bal.ernteLp + ' LP und trinkt 1 Verderbnis ' + ORTAN[h.ort] + '.', 'held'); adernFuellen(S, h, S.bal.ernteLp); questTick(S, 'purge'); return;
    }
    if (what === 'blutopfer') {
      if (h.id !== 'nesrin' || !h.adern) throw new Error('Deine Adern sind leer.');
      var bo2 = h.adern * (S.bal.opferAngriff || 2); h.adern = 0; addRes(S, 'angriff', bo2); stats(S).opfer = (stats(S).opfer || 0) + 1;
      log(S, 'Blutopfer: Nesrin entlädt ihre Adern, +' + bo2 + ' Angriff.', 'held'); return;
    }
    if (what === 'blick') {
      var fi = arg === undefined ? S.turn : arg, f = S.heroes[fi];
      if (!f || f.id !== 'fenn') throw new Error('Nur Fenn hat den Schattenblick.');
      if (fi !== S.turn && !up(f, 0, 2)) throw new Error('Schattenblick geht erst mit dem Seher-Pfad im Zug anderer Helden.');
      if (S.ts.fennBlick) throw new Error('Schattenblick ist in diesem Zug schon benutzt.');
      S.ts.fennBlick = true; openPeek(S, 1, 'bottom1', 'Schattenblick'); return;
    }
    if (what === 'feilsch') {
      if (h.id !== 'mirela' || !up(h, 1, 2)) throw new Error('Nur die Feilscherin tauscht Marktkarten.');
      if (S.ts.feilsch) throw new Error('Du hast in diesem Zug schon getauscht.');
      var fi2 = Number(arg); if (!(fi2 >= 0 && fi2 < S.auslage.length)) throw new Error('Wähle eine Karte der Auslage.');
      var out = S.auslage.splice(fi2, 1)[0]; S.mDeck.push(out); S.ts.feilsch = true;
      log(S, 'Mirela schiebt ' + CARDS[out].n + ' unter den Marktstapel.', 'held');
      refill(S); checkEnd(S); return;
    }
    if (what === 'lied') {
      if (h.id !== 'tamo') throw new Error('Nur Tamo singt das Heldenlied.');
      if (S.ts.lied) throw new Error('Du hast in diesem Zug schon gesungen.');
      var li = arg && Number(arg.i), lt = S.heroes[li]; if (!lt || li === S.turn) throw new Error('Wähle einen anderen Helden.');
      var amt = up(h, 0, 2) ? 2 : 1; S.ts.lied = true;
      if (arg.k === 'angriff') lt.bonusAngriff = (lt.bonusAngriff || 0) + amt; else lt.bonusGold += amt;
      log(S, 'Tamo singt für ' + HEROES[lt.id].n + ': im nächsten Zug +' + amt + (arg.k === 'angriff' ? ' Angriff.' : ' Gold.'), 'held'); return;
    }
    if (what === 'epos') {
      if (h.id !== 'tamo' || !up(h, 0, 3) || h.once.epos) throw new Error('Das Heldenepos ist nicht verfügbar.');
      h.once.epos = true; S.heroes.forEach(function (x) { drawN(S, x, 2); }); log(S, 'Tamos Heldenepos: Jeder Held zieht 2 Karten.', 'held'); return;
    }
    if (what === 'rudel') {
      if (h.id !== 'yara' || !up(h, 0, 3) || !hasArt(h, 'wolf')) throw new Error('Rudelruf braucht Yara mit ausgelegtem Wolf.');
      if (S.ts.rudel) throw new Error('Der Wolf hat in diesem Zug schon gejagt.');
      var rm = (S.schergen || []).filter(function (x) { return x.id === arg; })[0];
      if (!rm || (rm.o !== h.ort && nachbarn(h.ort).indexOf(rm.o) < 0)) throw new Error('Der Wolf jagt nur an deinem Ort und den Nachbarorten.');
      S.ts.rudel = true; damageScherge(S, rm, 2, 'Rudelruf'); return;
    }
    if (what === 'waldsegen') {
      if (h.id !== 'yara' || !up(h, 1, 3) || h.once.waldsegen) throw new Error('Der Waldsegen ist nicht verfügbar.');
      h.once.waldsegen = true; stats(S).purged += S.orte.hain; S.orte.hain = 0; S.heroes.forEach(function (x) { heal(S, x, 3); });
      log(S, 'Waldsegen: Brocéliande ist rein, jeder Held heilt 3 LP.', 'held'); questTick(S, 'purge'); return;
    }
    if (what === 'bau') {
      if (h.id !== 'ortwin') throw new Error('Nur Ortwin baut Bollwerke.');
      if (S.ts.bau) throw new Error('Du hast in diesem Zug schon gebaut.');
      var bo = arg || h.ort; if (ORTE.indexOf(bo) < 0) throw new Error('Wähle einen Ort.');
      if (bo !== h.ort && !(up(h, 0, 2) && nachbarn(h.ort).indexOf(bo) >= 0)) throw new Error('Du baust an deinem Ort' + (up(h, 0, 2) ? ' oder einem Nachbarort.' : '.'));
      var bk = up(h, 0, 1) ? S.bal.bollwerk - 1 : S.bal.bollwerk, bc = up(h, 0, 3) ? 2 : 1;
      if (S.ts.gold < bk) throw new Error('Ein Bollwerk kostet ' + bk + ' Gold.');
      S.bollwerk = S.bollwerk || {};
      if ((S.bollwerk[bo] || 0) >= bc) throw new Error('Dort steht schon ein Bollwerk.');
      S.ts.gold -= bk; S.ts.bau = true; S.bollwerk[bo] = bc;
      if (!tabAn(S, 'ortwin')) { log(S, 'Ortwin baut ein Bollwerk ' + ORTAN[bo] + '.', 'held'); return; }
      S.ts.glut = (S.ts.glut || 0) + 1;
      log(S, 'Ortwin baut ein Bollwerk ' + ORTAN[bo] + '. Die Esse glüht: ' + S.ts.glut + ' Glut.', 'held'); return;
    }
    if (what === 'blutpreis') {
      if (h.id !== 'nesrin') throw new Error('Nur Nesrin zahlt mit Blut.');
      if (S.ts.blut) throw new Error('Blutpreis geht nur einmal pro Zug.');
      if (h.lp <= S.bal.blutpreis) throw new Error('Dafür hast du zu wenig LP.');
      var ba = up(h, 0, 2) ? 3 : 2; S.ts.blut = true; h.lp -= S.bal.blutpreis; adernFuellen(S, h, S.bal.blutpreis);
      if (arg === 'gold') S.ts.gold += ba; else addRes(S, 'angriff', ba);
      log(S, 'Nesrin zahlt ' + S.bal.blutpreis + ' LP: +' + ba + (arg === 'gold' ? ' Gold.' : ' Angriff.'), 'held'); return;
    }
    if (what === 'blutmond') {
      if (h.id !== 'nesrin' || !up(h, 1, 3) || h.once.blutmond) throw new Error('Der Blutmond ist nicht verfügbar.');
      h.once.blutmond = true; log(S, 'Blutmond: Nesrins Angriff verdoppelt sich (' + S.ts.angriff + ' → ' + S.ts.angriff * 2 + ').', 'held'); S.ts.angriff *= 2; return;
    }
    if (what === 'harfe') {
      if (!hasArt(h, 'harfe')) throw new Error('Du hast keine Nebelharfe.');
      if (S.ts.harfe) throw new Error('Die Harfe hat in diesem Zug schon gespielt.');
      S.ts.harfe = true; openPeek(S, 1, 'bottom1', 'Nebelharfe'); return;
    }
    if (what === 'tilgen') {
      var mi = h.hand.map(function (c) { return c.u; }).indexOf(arg); if (mi < 0) mi = h.hand.map(function (c) { return c.d; }).indexOf('makel');
      if (mi < 0 || h.hand[mi].d !== 'makel') throw new Error('Du hast keinen Makel auf der Hand.');
      if (h.id === 'nesrin' && up(h, 0, 3)) { if (h.lp <= 1) throw new Error('Dafür hast du zu wenig LP.'); h.lp -= 1; }
      else { if (S.ts.licht < S.bal.tilgen) throw new Error('Einen Makel zu tilgen kostet ' + S.bal.tilgen + ' Licht.'); S.ts.licht -= S.bal.tilgen; }
      h.hand.splice(mi, 1); log(S, HEROES[h.id].n + ' tilgt einen Makel.', 'held'); return;
    }
    if (what === 'aufbau') {
      var ao = h.ort;
      if (!S.verwuestet || !S.verwuestet[ao]) throw new Error(ORTNAME[ao] + ' ist nicht verwüstet.');
      if (S.ts.gold < S.bal.aufbau) throw new Error('Der Wiederaufbau kostet ' + S.bal.aufbau + ' Gold.');
      S.ts.gold -= S.bal.aufbau; S.verwuestet[ao] = false; log(S, HEROES[h.id].n + ' baut ' + ORTNAME[ao] + ' wieder auf.', 'held'); return;
    }
    if (what === 'kasse') {
      if (h.id !== 'mirela' || !up(h, 0, 3) || h.once.kasse) throw new Error('Die Kriegskasse ist nicht verfügbar.');
      h.once.kasse = true; S.ts.gold += 6; log(S, 'Mirela öffnet die Kriegskasse: +6 Gold.', 'held'); return;
    }
    if (what === 'ignore') {
      if (h.id !== 'fenn' || !up(h, 1, 3)) throw new Error('Nur der Assassinen-Pfad ignoriert Flüche.');
      if (S.ts.ignore) throw new Error('Du ignorierst schon einen Fluch.');
      var v = villain(S, arg); if (!v || !v.alive) throw new Error('Dieser Fluch wirkt nicht.');
      S.ts.ignore = arg; log(S, 'Fenn ignoriert in diesem Zug den Fluch von ' + VILLAINS[arg].kurz + '.', 'held'); return;
    }
    throw new Error('Unbekannte Fähigkeit.');
  }

  /* ---------------- Einstieg ---------------- */
  function act(S0, a) {
    if (S0.over) return { ok: false, msg: 'Die Partie ist vorbei.' };
    var S = clone(S0);
    try {
      if (S.pendingQ.length && a.t !== 'resolve') throw new Error('Triff zuerst die offene Auswahl.');
      if (S.phase === 'schatten' && ['reveal', 'next', 'resolve', 'ability'].indexOf(a.t) < 0) throw new Error('Erst die Schattenphase zu Ende spielen.');
      switch (a.t) {
        case 'play': playCard(S, a.u); break;
        case 'treasures': hero(S).hand.filter(function (c) { return CARDS[c.d].t === 'schatz'; }).map(function (c) { return c.u; }).forEach(function (u) { playCard(S, u); }); break;
        case 'buy': buy(S, a.src); break;
        case 'attack': attack(S, a.v, a.n); break;
        case 'scherge': attackScherge(S, a.id); break;
        case 'bannen': bannen(S, a.n); break;
        case 'heal': healAction(S, a.i); break;
        case 'purify': purify(S, a.o, a.mitAngriff); break;
        case 'move': move(S, a.o, a.u); break;
        case 'hafen': hafenSwap(S, a.u); break;
        case 'ability': if (S.phase === 'schatten') throw new Error('Erst die Schattenphase zu Ende spielen.'); ability(S, a.what, a.arg); break;
        case 'end': endTurn(S); break;
        case 'reveal': if (S.phase !== 'schatten' || S.shadowLeft <= 0) throw new Error('Keine Schattenkarte offen.'); aufdecken(S); break;
        case 'next': nextTurn(S); break;
        case 'resolve': resolve(S, a.value); break;
        default: throw new Error('Unbekannte Aktion.');
      }
    } catch (e) { return { ok: false, msg: e.message }; }
    return { ok: true, S: S };
  }

  /* ---------------- Legacy ---------------- */
  function xpFor(S) { return 1 + S.defeatedCount + (S.over && S.over.win ? 2 : 0) + (S.auftraege || []).filter(function (q) { return q.done; }).length; }
  function levelOf(xp) { var l = 0; XPSTUFEN.forEach(function (t) { if (xp >= t) l++; }); return l; }

  return {
    TAB_AB: TAB_AB, EREIGNISSE: EREIGNISSE, tabAn: tabAn, TIERE: TIERE, WILDNIS: WILDNIS, LIEDER: LIEDER, HALTUNGEN: HALTUNGEN, lieder: lieder, tierPlaetze: tierPlaetze, hatTier: hatTier,
    BAL: BAL, ORTAN: ORTAN, ORTZU: ORTZU, ORTKARTE: ORTKARTE, SEGENKURZ: SEGENKURZ, create: create, act: act, ORTE: ORTE, ORTNAME: ORTNAME, SEGEN: SEGEN, nachbarn: nachbarn,
    CARDS: CARDS, MARKT: MARKT, cardText: cardText, HEROES: HEROES, VILLAINS: VILLAINS, UNHEIL: UNHEIL, SCARS: SCARS, STUFEN: STUFEN, GILDEN: GILDEN, DAUER: DAUER,
    kosten: kosten, stufe: stufe, uhrTakt: uhrTakt, uhrFaellig: uhrFaellig, bannErlaubt: bannErlaubt, auftragText: auftragText, wurfText: wurfText, wurfBand: wurfBand, wurfStufe: wurfStufe, neuWuerfe: neuWuerfe, zielListe: zielListe, STUECKE: STUECKE, kommende: kommende, aktVon: aktVon, letzterAkt: letzterAkt, vlp: vlp, rueckLp: rueckLp, KARTEN_AB: KARTEN_AB, comboAktiv: comboAktiv, effText: effText, WUTK: WUTK, wutKarten: wutKarten, linger: linger, hexenkreis: hexenkreis, segenAktiv: segenAktiv, besetzt: besetzt, segenFaktor: segenFaktor, purifyCost: purifyCost, purifyCostA: purifyCostA, bannRate: bannRate, attackPreview: attackPreview,
    curse: curse, up: up, SCHERGEN: SCHERGEN, KAPITEL: KAPITEL, REGELN: REGELN, AUFTRAEGE: AUFTRAEGE, LOHN: LOHN, RELIKTE: RELIKTE, XPSTUFEN: XPSTUFEN, HELDEN_BASIS: HELDEN_BASIS, HELDEN_NEU: HELDEN_NEU, reg: reg, bossId: bossId, shadowTitle: shadowTitle, shadowInfo: shadowInfo, xpFor: xpFor, levelOf: levelOf, clone: clone
  };
})();
