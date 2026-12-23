import { SWArt } from './art.js'
import { SWBot } from './bot.js'
import { SW } from './rules.js'

/* ================================================================
   SCHATTENWACHT – Spieltisch (v4): Bösewichte als Leiste oben,
   Markt fest neben dem Brett, Spielerplatz als Schublade mit
   großen Handkarten, Zugwechsel, Schattenkarten einzeln.
   ================================================================ */
export const SWUI = (function () {
  var C = null, root = null;
  var U = { view: 'menu', S: null, hist: [], seen: 0, profile: null, loaded: false, setup: null, overDone: false, atk: null, savedGame: null, gameSetup: null, overview: false, matKey: null, lock: false, banT: 0, drawer: true, drawerShown: null, look: 'digital', lookFx: false, botT: 0, botOff: null, botMsg: '', botSpeed: 'normal', botFail: 0 };
  function calm() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } }
  var GCOL = { klinge: '#B23A30', licht: '#D8B256', muenze: '#6FA052', schatten: '#5B6FC0' };
  var HCOL = { brakka: '#C2463A', ilvar: '#E0B54B', mirela: '#6FAE55', fenn: '#5B7FD8', tamo: '#A86BC8', yara: '#45B39C', ortwin: '#D98A3A', nesrin: '#C23A5E' };
  var TYPN = { schatz: 'Schatz', waffe: 'Waffe', zauber: 'Zauber', artefakt: 'Artefakt', makel: 'Makel' };
  var HIDS = ['brakka', 'ilvar', 'mirela', 'fenn', 'tamo', 'yara', 'ortwin', 'nesrin'];
  var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  var esc = function (t) { return C.esc(t); };

  /* ---------------- Speicher ---------------- */
  function freshProfile() {
    var h = {}; SW.HELDEN_BASIS.forEach(function (id) { h[id] = { xp: 0, up: [0, 0], scars: [], retired: 0 }; });
    return { v: 2, narben: null, kapitel: {}, heroes: h, games: 0, relikte: [] };
  }
  /* Freischaltungen leiten sich aus gewonnenen Kapiteln ab */
  function kapWon(k) { var P = U.profile; return !!(P && P.kapitel && P.kapitel[k] && P.kapitel[k].won); }
  function kapOpen(k) { return k === 1 || kapWon(k - 1); }
  function heroOpen(id) { var d = SW.HEROES[id]; return !d.kap || d.kap <= 1 || kapWon(d.kap - 1); }
  function regelOpen(r) { return r === 'schergen' || (r === 'auftraege' && kapWon(3)) || (r === 'verwuestung' && kapWon(4)) || (r === 'makel' && kapWon(5)); }
  /* Neue Helden steigen mit der Erfahrung des schwächsten Veteranen ein */
  function ensureHeroes() {
    var P = U.profile; P.relikte = P.relikte || []; P.heroes = P.heroes || {};
    SW.HELDEN_BASIS.forEach(function (id) { if (!P.heroes[id]) P.heroes[id] = { xp: 0, up: [0, 0], scars: [], retired: 0 }; });
    SW.HELDEN_NEU.forEach(function (id) {
      if (P.heroes[id] || !heroOpen(id)) return;
      var min = Math.min.apply(null, SW.HELDEN_BASIS.map(function (b) { return P.heroes[b].xp; }));
      P.heroes[id] = { xp: min, up: [0, 0], scars: [], retired: 0, neu: true };
    });
  }
  function saveDoc(name, obj) { C.store('sw-' + name, obj); }
  function saveProfile() { saveDoc('sw-profil', U.profile); }
  function saveGame() { if (U.S && U.S.tutorial) return; var g = U.S && !U.S.over ? { S: U.S, setup: U.gameSetup } : null; U.savedGame = g; saveDoc('sw-partie', g); }
  function load(done) {
    var localP = C.store('sw-sw-profil'), localG = C.store('sw-sw-partie');
    U.profile = localP || freshProfile(); U.savedGame = localG || null;
    if (U.savedGame && U.savedGame.S && U.savedGame.S.v !== 2) U.savedGame = null;
    ensureHeroes(); U.loaded = true; done();
  }

  /* ---------------- Bausteine ---------------- */
  function hn(id) { return SW.HEROES[id].n; }
  function cardHtml(id, o) {
    o = o || {};
    var c = SW.CARDS[id], g = c.g ? GCOL[c.g] : '#8A7C63';
    if (c.t === 'makel') o.cls = (o.cls || '') + ' makel';
    if (c.relikt) o.cls = (o.cls || '') + ' relikt';
    if (c.geschmiedet) o.cls = (o.cls || '') + ' forged';
    return '<button type="button" class="swk ' + (o.cls || '') + '" style="--g:' + g + (o.style ? ';' + o.style : '') + '" ' + (o.attrs || '') + '>' +
      (o.cost !== undefined ? '<span class="swk-cost">' + o.cost + '</span>' : '') +
      '<span class="swk-art">' + SWArt.card(id) + (c.wurf ? '<span class="sw-wmark" title="Würfelkarte">' + SWArt.dieSvg(5) + '</span>' : '') + '</span>' +
      '<span class="swk-body"><span class="swk-name">' + esc(c.n) + '</span><span class="swk-meta">' + TYPN[c.t] + (c.g ? ' · ' + SW.GILDEN[c.g] : '') + '</span>' +
      '<span class="swk-text">' + esc(SW.cardText(id)) + '</span>' + (c.fl ? '<span class="swk-fl">' + esc(c.fl) + '</span>' : '') + '</span></button>';
  }
  function marketCard(id, o) {
    o = o || {};
    var c = SW.CARDS[id], g = c.g ? GCOL[c.g] : '#8A7C63';
    return '<button type="button" class="swm ' + (o.cls || '') + (o.neu ? ' neu' : '') + '" style="--g:' + g + '" ' + (o.attrs || '') + ' title="' + esc(c.n + ' (' + o.cost + ' Gold): ' + SW.cardText(id) + (c.fl ? ' – ' + c.fl : '')) + '">' +
      '<span class="swm-art">' + SWArt.card(id) + (o.neu ? '<span class="swm-neu">Neu</span>' : '') + (c.wurf ? '<span class="sw-wmark" title="Würfelkarte">' + SWArt.dieSvg(5) + '</span>' : '') + '</span><span class="swm-body"><span class="swm-top"><span class="swm-name">' + esc(c.n) + '</span><span class="swk-cost sm">' + o.cost + '</span></span>' +
      '<span class="swm-meta">' + TYPN[c.t] + (c.g ? ' · ' + SW.GILDEN[c.g] : '') + '</span>' +
      '<span class="swm-text">' + esc(SW.cardText(id)) + '</span>' + (c.fl ? '<span class="swm-fl">' + esc(c.fl) + '</span>' : '') + '</span></button>';
  }
  function lpBar(lp, max, col) { var pct = Math.max(0, Math.min(100, lp / max * 100)); return '<span class="swt-lp" role="img" aria-label="' + lp + ' von ' + max + ' Lebenspunkten"><i style="width:' + pct + '%;background:' + col + '"></i></span>'; }
  function portrait(kind, id, cls) { return '<span class="swt-port ' + (cls || '') + '">' + (kind === 'hero' ? SWArt.hero(id) : (kind === 'minion' ? SWArt.minion(id) : SWArt.villain(id))) + '</span>'; }
  /* ---------- Tischansicht: Stapel, kleine Karten auf dem Tisch ---------- */
  function isT() { return U.look === 'tisch'; }
  /* Texturen für Holz, Karton und Filz: einmal als Bild berechnet (schneller als SVG-Filter beim Zeichnen) */
  var TEX = null;
  function hsh(i, j) { var n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; }
  function vnoise(x, y, px, py) {
    var i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    var a = hsh(((i % px) + px) % px, ((j % py) + py) % py), b = hsh(((i + 1) % px + px) % px, ((j % py) + py) % py), c = hsh(((i % px) + px) % px, ((j + 1) % py + py) % py), d = hsh(((i + 1) % px + px) % px, ((j + 1) % py + py) % py);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function texImg(w, h, fn, type) {
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext && cv.getContext('2d'); if (!x) return null;
    var img = x.createImageData(w, h), d = img.data;
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { var o = (j * w + i) * 4, c = fn(i, j); d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = c[3]; }
    x.putImageData(img, 0, 0); return cv.toDataURL(type || 'image/png', .86);
  }
  function ensureTextures() {
    if (TEX || typeof document === 'undefined') return;
    TEX = {};
    try {
      TEX.wood = texImg(512, 256, function (i, j) {
        var g = 0, amp = .5, fx = 2, fy = 48; for (var k = 0; k < 4; k++) { g += amp * vnoise(i / 512 * fx, j / 256 * fy, fx, fy); amp /= 2; fx *= 2; fy *= 2; }
        var band = vnoise(i / 512 * 3, j / 256 * 6, 3, 6), streak = Math.max(0, Math.min(1, (g - .52) * 4)), fib = hsh(i, j * 7) * .07;
        var t = .8 + band * .32 - streak * .38 - fib;
        return [Math.round(78 * t), Math.round(48 * t), Math.round(27 * t), 255];
      }, 'image/jpeg');
      TEX.paper = texImg(128, 128, function (i, j) { var r = hsh(i + 9, j + 3); return [255, 240, 210, Math.round(Math.max(0, r - .5) * 70)]; });
      TEX.felt = texImg(128, 128, function (i, j) { var r = hsh(i + 31, j + 17), q = hsh(i >> 1, j >> 1); return [0, 0, 0, Math.round(r * 40 + q * 24)]; });
      ['wood', 'paper', 'felt'].forEach(function (k) { if (TEX[k]) document.body.style.setProperty('--' + k, 'url(' + TEX[k] + ')'); });
    } catch (e) { }
  }
  function hashU(u) { var n = 0, t = String(u); for (var i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) % 997; return n; }
  function miniCard(c, cls) {
    var d = SW.CARDS[c.d], g = d.g ? GCOL[d.g] : '#8A7C63', r = ((hashU(c.u) % 9) - 4) * 0.8;
    return '<span class="swt-mini ' + (cls || '') + (d.t === 'makel' ? ' makel' : '') + (d.relikt ? ' relikt' : '') + '" data-u="' + c.u + '" style="--g:' + g + ';--r:' + r.toFixed(1) + 'deg" title="' + esc(d.n + ': ' + SW.cardText(c.d)) + '"><b>' + esc(d.n) + '</b><span class="swt-mini-art">' + SWArt.card(c.d) + '</span></span>';
  }
  /* Kartenstapel mit sichtbarer Dicke: je mehr Karten, desto höher; oben liegt Rückseite oder offene Karte */
  function stackHtml(o) {
    var lay = o.n ? Math.min(8, 1 + Math.ceil(o.n / (o.per || 4))) : 0, sh = [], step = 1.5;
    for (var k = 1; k < lay; k++) sh.push('0 ' + (k * step).toFixed(1) + 'px 0 ' + (k % 2 ? '#CDBF9F' : '#7D7058'));
    if (lay) sh.push('0 ' + (lay * step + 2).toFixed(1) + 'px 6px rgb(0 0 0 / .6)', '0 1px 0 rgb(255 255 255 / .06) inset');
    return '<span class="swt-pile swt-stack ' + o.cls + '" title="' + esc(o.title || '') + '"><span class="swt-stack-slot">' +
      (o.n ? '<span class="swt-stack-top" style="--lift:' + ((lay - 1) * step).toFixed(1) + 'px;box-shadow:' + sh.join(',') + '">' + o.art + '</span>' : '<span class="swt-stack-empty"></span>') +
      '<b class="swt-stack-n">' + o.n + '</b></span>' + (o.label ? '<span class="swt-stack-lbl">' + o.label + '</span>' : '') + '</span>';
  }
  function swSheet(html, onAct, modal, cls) {
    var el = document.createElement('div'); el.className = 'sheet sw-sheet' + (cls ? ' ' + cls : '');
    el.innerHTML = '<div role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(el);
    var close = function () { el.remove(); };
    el.addEventListener('click', function (e) {
      if (e.target === el && !modal) { close(); if (onAct) onAct('__close', el); return; }
      var b = e.target.closest('[data-s]'); if (!b || b.disabled) return;
      var r = onAct ? onAct(b.getAttribute('data-s'), el, b) : null;
      if (r !== false) close();
    });
    var f = el.querySelector('.btn.primary') || el.querySelector('button'); if (f) f.focus();
    if (U.tut) setTimeout(tutPaint, 0);
    return el;
  }
  function closeSheets() { document.querySelectorAll('.sw-sheet').forEach(function (x) { x.remove(); }); }
  function modeName(S) { if (S.tutorial) return 'Ausbildung · Die Trainingspuppe'; var k = S.kap || (S.mode === 'kapitel1' ? 1 : 0); return k ? 'Kapitel ' + ROM[k - 1] + ' · ' + SW.KAPITEL[k].t : (S.bossId === 'mordred' ? 'Freies Spiel · Mordred' : 'Freies Spiel'); }

  /* ---------------- Menü ---------------- */
  function renderMenu() {
    document.body.classList.remove('sw-tisch');
    var P = U.profile; ensureHeroes();
    var chap = [1, 2, 3, 4, 5, 6].map(function (k) {
      var K = SW.KAPITEL[k], ok = kapOpen(k), st = P.kapitel[k] || {};
      var who = k === 6 ? 'Der Aschekönig und zwei Bösewichte' : K.v.map(function (v) { return SW.VILLAINS[v].kurz; }).join(', ');
      var neu = (K.neu || []).map(function (r) { return '<span class="swt-chip neu">' + esc(SW.REGELN[r].n) + '</span>'; }).join('') + (K.held ? '<span class="swt-chip neu held">' + esc(SW.HEROES[K.held].n) + '</span>' : '') +
        tabNeu(k).map(function (id) { return '<span class="swt-chip neu tab" title="' + esc(TABNAME[id]) + '">Tableau ' + esc(SW.HEROES[id].n) + '</span>'; }).join('');
      var pips = ''; for (var i = 1; i <= 6; i++) pips += '<i class="' + (i <= k ? 'on' : '') + '"></i>';
      var status = st.won ? '<span class="swt-tag good">gewonnen</span>' : (st.plays ? '<span class="swt-dim">' + st.plays + (st.plays === 1 ? ' Versuch' : ' Versuche') + '</span>' : '');
      return '<li class="swt-chap' + (ok ? '' : ' locked') + (st.won ? ' won' : '') + '"><span class="swt-chap-n">' + ROM[k - 1] + '</span><span class="grow"><strong>' + esc(K.t) + '</strong><br><span class="swt-dim">' + esc(who) + (K.dauer ? ' · drei Akte, etwa ' + esc(K.dauer) + ' Min.' : '') + '</span>' +
        '<span class="swt-chap-meta"><span class="swt-diff" title="Schwierigkeit ' + k + ' von 6">' + pips + '</span>' + neu + '</span></span>' + status +
        (ok ? '<button class="btn small swt-btn ' + (st.won ? 'quiet' : 'primary') + '" data-sw="setup" data-mode="kapitel" data-k="' + k + '">' + (st.won ? 'Erneut' : 'Spielen') + '</button>' : '<span class="swt-dim swt-sm">nach Kapitel ' + ROM[k - 2] + '</span>') + '</li>';
    }).join('');
    var narben = P.narben === null ? 'noch nicht festgelegt' : (P.narben ? 'an' : 'aus');
    root.innerHTML = '<section class="swt swt-menu"><div class="swt-in">' +
      '<div class="swt-bar"><button class="btn small swt-btn quiet" data-sw="home">← Zum Regal</button></div>' +
      '<header class="swt-title"><h1>Schattenwacht</h1><p>Kooperatives Deckbuilding in einer finsteren Artuswelt. Artus ist gefallen, die Tafelrunde zerbrochen. Haltet Logres gegen das, was aus Nebel, Tiefe und Asche kommt.</p></header>' +
      (U.savedGame && U.savedGame.S ? '<div class="swt-resume"><span class="grow"><strong>Laufende Partie</strong><br><span class="swt-dim">' + esc(modeName(U.savedGame.S)) + ' · Runde ' + U.savedGame.S.round + ' · ' + U.savedGame.S.heroes.map(function (h) { return hn(h.id); }).join(', ') + '</span></span><button class="btn swt-btn primary" data-sw="resume">Fortsetzen</button><button class="btn small swt-btn quiet" data-sw="discard">Verwerfen</button></div>' : '') +
      '<div class="swt-menu-grid"><section>' + tutCard() + '<h2>Kampagne</h2><ol class="swt-chaps">' + chap + '</ol><h2>Freies Spiel</h2><p class="swt-dim">2 zufällige Bösewichte und ein Erzbösewicht. Eure Helden bringen ihre Stufen mit, freigeschaltete Regeln und Relikte könnt ihr dazunehmen.</p><button class="btn swt-btn" data-sw="setup" data-mode="frei">Freie Partie einrichten</button>' +
      '<h2>Kurzregeln</h2><ul class="swt-rules"><li><b>Gold</b> kauft Karten im Markt. <b>Angriff</b> trifft Bösewichte. <b>Licht</b> läutert Orte (1 je Verderbnis) und heilt Helden an deinem Ort (1 je LP). In Angriff verwandeln, also bannen, kann es nur Ilvar: 1 Licht je Angriff für die ersten 2, danach 2 Licht je Angriff. Andere Helden brauchen dafür ein Bannsiegel aus dem Markt.</li><li>Am Zugende deckt ihr so viele Schattenkarten auf, wie die Schattenstufe zeigt, eine nach der anderen.</li><li>Marktkarten verschwinden durch Plünderer im Schattendeck, durch überquellende Orte und, solange der Segen von Caerleon erloschen ist, am Ende jedes Heldenzugs.</li><li>Ortskarten bringen Verderbnis und verletzen Helden, die dort stehen. Bei der 4. Verderbnis quillt ein Ort über: Nachbarn +1, Verzweiflung +1.</li><li><b>Akte:</b> Jedes Kapitel hat drei Akte. In den ersten beiden schlagt ihr einzelne Bösewichte zurück, im dritten kehren sie gemeinsam zurück und werden endgültig besiegt. Zwischen den Akten rastet die Wacht: Jeder Held heilt, die Verzweiflung sinkt, die Schattenstufe fällt zurück, der Markt bekommt Nachschub, und am Lagerfeuer darf jeder Held eine Karte aus seinem Deck entfernen. Eine Partie wird laufend gespeichert, ihr könnt jederzeit unterbrechen.</li><li><b>Schattenuhr:</b> Ihr Zeiger rückt mit jedem Heldenzug vor. Schlägt sie Mitternacht, steigt die Schattenstufe: in den Kapiteln alle 3 Runden, gezählt ab Beginn des Akts, im freien Spiel alle 2 Runden.</li><li><b>Schattenfluten</b> stecken im Marktstapel: Deckt der Markt beim Nachlegen eine auf, steigt die Schattenstufe sofort. Dazwischen stecken <b>Düstere Kunden</b>: Sie bringen Verzweiflung +1, die Schattenstufe bleibt. In der ersten Runde kommt keine. Kam seit dem letzten Schlag der Uhr eine Flut, lässt die Uhr die Stufe beim nächsten Schlag in Ruhe.</li><li><b>Kombos:</b> Die Reihenfolge deiner Karten zählt. Ein <b>Gildenbonus</b> wirkt, wenn vorher schon eine Karte derselben Gilde lag. Ab Kapitel II kommen Kettenkarten (stärker je Karte ihrer Gilde davor), ab III Bündnisse (Karten aus 3 oder 4 Gilden), ab IV Vorbereitung (stärkt die nächste Karte einer Gilde), ab V Werkstätten (Artefakte, die jede Karte ihrer Gilde verstärken) und in VI die Legenden. Leuchtet eine Handkarte in ihrer Gildenfarbe mit dem Schild „Kombo“, löst sie gerade aus.</li><li><b>Würfel:</b> Einige Karten und zwei Schattenkarten würfeln. Auf der Karte steht, was bei welcher Zahl geschieht. Mirela und die Gezinkten Würfel dürfen einmal pro Zug einen eigenen Wurf wiederholen. Ein Wurf lässt sich nicht rückgängig machen.</li><li><b>Tableaus:</b> Jeder Held hat auf seinem Spielerplatz ein eigenes Tableau mit einer Mechanik, die nur er hat: Brakkas Haltungen, Ilvars Kerzenleuchter, Mirelas Würfelbecher, Fenns Vorahnung, Tamos Liederbuch, Yaras Gefährten, Ortwins Schmiede und Nesrins Adern. Das i neben dem Heldennamen erklärt sie genau. Die Tableaus kommen im Lauf der Kampagne dazu, je ein Ereignis nach den Kapiteln I bis V schaltet sie frei: zuerst Brakka und Ilvar, dann Mirela und Fenn, dann Tamo und Yara, dann Ortwin und zuletzt Nesrin.</li><li>Jeder Bösewicht bringt vier eigene <b>Wut-Karten</b> ins Schattendeck, seine klassische Wut und drei Karten, die zu ihm passen. Ist er besiegt, verlassen sie mit seinen Schergenkarten das Deck, dafür kommen zwei Atempausen hinein.</li>' + ['schergen', 'auftraege', 'verwuestung', 'makel'].map(function (r, i) { return '<li><b>' + esc(SW.REGELN[r].n) + '</b> (ab Kapitel ' + ROM[i + 1] + '): ' + esc(SW.REGELN[r].x) + '</li>'; }).join('') + '<li>Ihr verliert bei Verzweiflung 8 oder wenn der Marktstapel leer ist.</li></ul></section>' +
      '<section><h2>Heldenbögen</h2><div class="swt-sheets">' + HIDS.map(heroSheet).join('') + '</div>' + reliktListe() +
      '<div class="swt-settings"><span class="grow">Narben: <strong>' + narben + '</strong></span><button class="btn small swt-btn quiet" data-sw="narben">Ändern</button><button class="btn small swt-btn quiet" data-sw="reset">Kampagne zurücksetzen</button></div>' +
      '<p class="swt-dim">Kampagne und Partie werden nur in diesem Browser gespeichert.</p></section></div></div></section>';
  }
  function tutCard() {
    var done = !!U.profile.tutorial;
    return '<div class="swt-tutcard' + (done ? ' done' : '') + '"><span class="swt-tut-port">' + SWArt.coach() + '</span><span class="grow"><strong>Ausbildung bei der Wacht</strong>' + (done ? ' <span class="swt-tag good">abgeschlossen</span>' : '') +
      '<br><span class="swt-dim">' + (done ? 'Noch einmal üben? Waffenmeisterin Elaine erklärt alles Schritt für Schritt, Gegner ist die Trainingspuppe.' : 'Neu hier? Waffenmeisterin Elaine zeigt dir Schritt für Schritt, wie Schattenwacht funktioniert. Dein Gegner ist eine Trainingspuppe. Etwa 10 Minuten.') + '</span></span>' +
      '<button class="btn small swt-btn ' + (done ? 'quiet' : 'primary') + '" data-sw="tutorial">' + (done ? 'Wiederholen' : 'Ausbildung starten') + '</button></div>';
  }
  function reliktListe() {
    var R = U.profile.relikte || [];
    return '<div class="swt-relikte"><span class="swt-lbl">Relikte · ' + R.length + ' von ' + SW.RELIKTE.length + '</span><div class="swt-rel-row">' + SW.RELIKTE.map(function (r) {
      var have = R.indexOf(r) >= 0;
      return '<span class="swt-rel' + (have ? ' on' : '') + '" title="' + esc(have ? SW.CARDS[r].n + ': ' + SW.cardText(r) : 'Noch nicht gefunden – erfüllt Aufträge in den Kapiteln III bis V') + '">' + (have ? SWArt.card(r) : SWArt.back('markt')) + '<b>' + esc(have ? SW.CARDS[r].n : '?') + '</b></span>';
    }).join('') + '</div><p class="swt-dim swt-sm">Gefundene Relikte liegen in jeder späteren Partie einmal im Markt.</p></div>';
  }
  function xpInfo(xp) { var T = SW.XPSTUFEN, l = SW.levelOf(xp), lo = l ? T[l - 1] : 0, hi = T[l]; return { lvl: l, pct: hi ? (xp - lo) / (hi - lo) * 100 : 100, next: hi ? hi - xp : 0 }; }
  function heroSheet(id) {
    var d = SW.HEROES[id], p = U.profile.heroes[id];
    if (!p) return '<article class="swt-hsheet locked" style="--h:' + HCOL[id] + '"><span class="swt-port big swt-shade">' + SWArt.hero(id) + '</span><div class="swt-hs-body"><header><strong>' + esc(d.n) + '</strong> <span class="swt-dim">' + esc(d.titel) + '</span></header><p class="swt-dim">Stößt nach Kapitel ' + ROM[d.kap - 2] + ' zur Wacht und spielt ab Kapitel ' + ROM[d.kap - 1] + ' mit.</p></div></article>';
    var xi = xpInfo(p.xp), lvl = xi.lvl, open = lvl - p.up[0] - p.up[1];
    var paths = d.paths.map(function (pa, pi) {
      return '<div class="swt-path"><span class="swt-lbl">' + esc(pa.n) + '</span>' + pa.s.map(function (s, si) {
        var done = p.up[pi] > si, next = p.up[pi] === si && open > 0;
        return '<div class="swt-step' + (done ? ' done' : '') + '">' + (done ? '✦ ' : '') + esc(s) + (next ? ' <button class="btn small swt-btn" data-sw="step" data-h="' + id + '" data-p="' + pi + '">Wählen</button>' : '') + '</div>';
      }).join('') + '</div>';
    }).join('');
    return '<article class="swt-hsheet" style="--h:' + HCOL[id] + '">' + portrait('hero', id, 'big') + '<div class="swt-hs-body"><header><strong>' + esc(d.n) + '</strong> <span class="swt-dim">' + esc(d.titel) + '</span>' + (p.neu ? '<span class="swt-chip neu">neu</span>' : '') + '<span class="swt-lvl">Stufe ' + lvl + '</span></header>' +
      '<div class="swt-xp"><i style="width:' + Math.min(100, xi.pct).toFixed(0) + '%"></i></div><div class="swt-dim">' + p.xp + ' Erfahrung' + (xi.next ? ' · noch ' + xi.next + ' bis Stufe ' + (lvl + 1) : ' · höchste Stufe') + (open > 0 ? ' · <b class="swt-hl">' + open + (open === 1 ? ' Schritt' : ' Schritte') + ' frei</b>' : '') + '</div>' +
      '<p class="swt-flav">' + esc(d.fl) + '</p><div><b>' + esc(d.ab) + ':</b> ' + esc(d.abx) + '</div>' +
      (tabOffen(id) ? tabVorschau(id) : '<div class="swt-tabzu swt-sm"><b>Tableau „' + esc(TABNAME[id]) + '“</b> · kommt mit dem Ereignis nach Kapitel ' + ROM[SW.TAB_AB[id] - 2] + '.</div>') + paths +
      (p.scars.length ? '<div class="swt-dim">Narben: ' + p.scars.map(function (s) { return esc(SW.SCARS[s].n); }).join(', ') + '</div>' : '') + '</div></article>';
  }

  /* ---------------- Aufstellung ---------------- */
  function neueKarten(k) { return Object.keys(SW.KARTEN_AB).filter(function (id) { return SW.KARTEN_AB[id] === k; }); }
  /* Tableaus: nach Kapitel k freigeschaltet heißt ab Kapitel k+1 im Spiel; im freien Spiel gilt der Fortschritt der Kampagne */
  function tabOffen(id) { return SW.TAB_AB[id] <= marktKapitel(); }
  function tabsOffen() { return Object.keys(SW.TAB_AB).filter(tabOffen); }
  function tabNeu(k) { return Object.keys(SW.TAB_AB).filter(function (id) { return SW.TAB_AB[id] === k; }); }
  function tabListe(ids) { return ids.map(function (id) { return hn(id); }).join(' und '); }
  function marktKapitel() { var P = U.profile, m = 1; for (var k = 1; k <= 6; k++) if (P.kapitel[k] && P.kapitel[k].won) m = Math.min(6, k + 1); return m; }
  function renderSetup() {
    document.body.classList.remove('sw-tisch');
    var s = U.setup, P = U.profile;
    var seg2 = function (act, id, cur, opts) { return '<div class="seg swt-seg swt-botseg">' + opts.map(function (o) { return '<button type="button" data-sw="' + act + '" data-h="' + id + '" data-v="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>'; };
    var tiles = HIDS.filter(function (id) { return heroOpen(id) && P.heroes[id]; }).map(function (id) {
      var d = SW.HEROES[id], on = s.heroes.indexOf(id) >= 0, lvl = SW.levelOf(P.heroes[id].xp), ort = s.orte[id] || d.start;
      return '<div class="swt-pick' + (on ? ' on' : '') + '" style="--h:' + HCOL[id] + '"><button type="button" class="swt-pick-b" data-sw="pick" data-h="' + id + '" aria-pressed="' + on + '">' + portrait('hero', id, 'big') +
        '<span><strong>' + esc(d.n) + '</strong><span class="swt-dim"> ' + esc(d.titel) + ' · Stufe ' + lvl + ' · ' + d.lp + ' LP</span><span class="swt-pick-ab"><b>' + esc(d.ab) + ':</b> ' + esc(d.abx) + ((s.mode === 'kapitel' ? SW.TAB_AB[id] <= s.k : tabOffen(id)) ? ' <b>Tableau:</b> ' + esc(TABNAME[id]) + '.' : '') + '</span></span></button>' +
        (on ? '<div class="swt-field"><span class="swt-lbl">Gespielt von</span>' + seg2('setbot', id, (s.bots || []).indexOf(id) >= 0 ? 1 : 0, [[0, 'Dir'], [1, 'Bot']]) + '</div><label class="swt-field"><span class="swt-lbl">Startort</span><select class="input swt-input" data-swort="' + id + '">' + SW.ORTE.map(function (o) { return '<option value="' + o + '"' + (o === ort ? ' selected' : '') + '>' + SW.ORTNAME[o] + '</option>'; }).join('') + '</select></label>' : '') + '</div>';
    }).join('');
    var seg = function (act, cur, opts) { return '<div class="seg swt-seg">' + opts.map(function (o) { return '<button type="button" data-sw="' + act + '" data-v="' + o[0] + '" aria-pressed="' + (String(cur) === String(o[0])) + '">' + o[1] + '</button>'; }).join('') + '</div>'; };
    var K = s.mode === 'kapitel' ? SW.KAPITEL[s.k] : null, locked = HIDS.filter(function (id) { return !heroOpen(id); }).length;
    var head = K ? '<header class="swt-title"><span class="swt-lbl">Kapitel ' + ROM[s.k - 1] + '</span><h1>' + esc(K.t) + '</h1><p>' + esc(K.intro) + '</p></header>' + aktListe(K.akte) +
      '<div class="swt-kapinfo"><div><span class="swt-lbl">Gegner</span><p>' + (K.v ? K.v.map(function (v) { return esc(SW.VILLAINS[v].n); }).join(', ') : 'Zwei zufällige Bösewichte, dahinter ' + esc(SW.VILLAINS[K.boss].n)) + '</p></div>' +
      '<div><span class="swt-lbl">Dauer</span><p>' + (K.dauer ? 'etwa ' + esc(K.dauer) + ' Minuten in drei Akten' : 'drei Akte') + '</p></div>' +
      '<div><span class="swt-lbl">Schwierigkeit</span><p>' + (K.fluten - (K.kunde || 0) + (K.akte ? (K.akte.length - 1) * (SW.BAL.nachschubFluten || 0) : 0)) + ' Schattenfluten · ' + (K.kunde ? K.kunde + (K.kunde === 1 ? ' Düstere Kunde · ' : ' Düstere Kunden · ') : '') + K.setup.reduce(function (a, b) { return a + b; }, 0) + ' Verderbnis zu Beginn' + (K.startStufe || K.stufe ? ' · Schattenstufe beginnt bei ' + SW.BAL.stufen[K.startStufe || K.stufe] : '') + (K.aktStufe ? ' · jeder Akt beginnt ' + (K.aktStufe === 1 ? 'eine Stufe' : K.aktStufe + ' Stufen') + ' höher' : '') + (K.lpPlus ? ' · Bösewichte +' + K.lpPlus + ' LP' : '') + '</p></div>' +
      ((K.neu || []).length || K.held || tabNeu(s.k).length ? '<div class="swt-neu"><span class="swt-lbl">Neu in diesem Kapitel</span>' + (K.neu || []).map(function (r) { return '<p><b>' + esc(SW.REGELN[r].n) + ':</b> ' + esc(SW.REGELN[r].x) + '</p>'; }).join('') +
        tabNeu(s.k).map(function (id) { return '<p><b>Tableau für ' + esc(hn(id)) + ':</b> ' + esc(SW.HEROES[id].tabx) + '</p>'; }).join('') + (K.held ? '<p><b>' + esc(SW.HEROES[K.held].n) + ', ' + esc(SW.HEROES[K.held].titel) + '</b> kann mitspielen: ' + esc(SW.HEROES[K.held].abx) + '</p>' : '') + '</div>' : '') +
      (neueKarten(s.k).length ? '<div class="swt-neukarten"><span class="swt-lbl">Neu im Markt</span><div class="swt-pickcards">' + neueKarten(s.k).map(function (id) { return cardHtml(id, { cls: 'pick', cost: SW.CARDS[id].k }).replace('<button type="button"', '<div').replace(/<\/button>$/, '</div>'); }).join('') + '</div></div>' : '') +
      (K.auftraege ? '<div><span class="swt-lbl">Aufträge</span>' + K.auftraege.map(function (q) { var d = SW.AUFTRAEGE[q]; return '<p><b>' + esc(d.n) + ':</b> ' + esc(K.akte ? d.xAkt || d.x : d.x) + (d.relikt ? ' <span class="swt-dim">Relikt: ' + esc(SW.CARDS[d.relikt].n) + (U.profile.relikte.indexOf(d.relikt) >= 0 ? ' (schon gefunden)' : '') + '</span>' : '') + '</p>'; }).join('') + '</div>' : '') + '</div>'
      : '<header class="swt-title"><h1>Freie Partie</h1><p>Zwei zufällige Bösewichte bewachen einen Erzbösewicht. Er wird erst angreifbar, wenn beide gefallen sind.</p></header>';
    var regeln = ['schergen', 'auftraege', 'verwuestung', 'makel'].filter(regelOpen), sel = s.regeln || ['schergen'];
    var frei = s.mode === 'frei' ? '<div class="swt-lbl">Schwierigkeit</div>' + seg('diff', s.fluten, [[4, 'Leicht (4 Fluten)'], [5, 'Normal (5)'], [6, 'Heldenhaft (6)']]) +
      (kapWon(6) ? '<div class="swt-lbl">Erzbösewicht</div>' + seg('setboss', s.boss || 'azhrel', [['azhrel', 'Pellam, der Aschekönig'], ['mordred', 'Mordred, der Eidbrecher']]) : '') +
      '<div class="swt-lbl">Regeln</div><div class="seg swt-seg multi">' + regeln.map(function (r) { return '<button type="button" data-sw="setregel" data-v="' + r + '" aria-pressed="' + (sel.indexOf(r) >= 0) + '">' + esc(SW.REGELN[r].n) + '</button>'; }).join('') + '</div>' +
      '<p class="swt-dim swt-sm">' + regeln.map(function (r) { return '<b>' + esc(SW.REGELN[r].n) + ':</b> ' + esc(SW.REGELN[r].x); }).join(' ') + (regeln.length < 4 ? ' Weitere Regeln schaltet ihr in der Kampagne frei.' : '') + '</p>' +
      ((U.profile.relikte || []).length ? '<p class="swt-dim swt-sm">Im Markt liegen eure Relikte: ' + U.profile.relikte.map(function (r) { return esc(SW.CARDS[r].n); }).join(', ') + '.</p>' : '') : '';
    root.innerHTML = '<section class="swt swt-setup"><div class="swt-in"><div class="swt-bar"><button class="btn small swt-btn quiet" data-sw="menu">← Zurück</button></div>' + head +
      '<div class="swt-lbl">Helden wählen (2–4)</div><div class="swt-picks">' + tiles + '</div><p class="swt-dim">Allein? Wähle mehrere Helden und lass einen oder mehrere davon von einem Bot spielen. Du kannst auch alle selbst spielen.' + (locked ? ' ' + locked + (locked === 1 ? ' weiterer Held stößt' : ' weitere Helden stoßen') + ' im Lauf der Kampagne dazu.' : '') + '</p>' + frei +
      (P.narben === null ? '<div class="swt-lbl">Narben in dieser Kampagne</div>' + seg('setnarben', s.narben === null ? '' : (s.narben ? 1 : 0), [[1, 'Mit Narben'], [0, 'Ohne Narben']]) : '') +
      '<div class="swt-actions"><button class="btn swt-btn primary" data-sw="start"' + (s.heroes.length < 2 || (P.narben === null && s.narben === null) ? ' disabled' : '') + '>' + (K ? 'Kapitel beginnen' : 'Partie beginnen') + '</button></div></div></section>';
  }

  /* ---------------- Spielbrett ---------------- */
  var CX = 300, CY = 272, RR = 192, NR = 62;
  var POS = (function () { var o = {}; SW.ORTE.forEach(function (id, i) { var a = (-90 + i * 60) * Math.PI / 180; o[id] = [CX + RR * Math.cos(a), CY + RR * Math.sin(a)]; }); return o; })();
  var TOKN = 0;
  function token(x, y, r, inner, ring, title, vb, lp) {
    var arc = '';
    if (lp) {
      var R = r + 3.5, L = 2 * Math.PI * R, f = Math.max(0, Math.min(1, lp[0] / lp[1]));
      arc = '<circle cx="' + x + '" cy="' + y + '" r="' + R + '" fill="none" stroke="#2A2232" stroke-width="3"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + R + '" fill="none" stroke="' + lp[2] + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + (L * f).toFixed(1) + ' ' + L.toFixed(1) + '" transform="rotate(-90 ' + x + ' ' + y + ')"/>';
    }
    var cid = 'swtTk' + (++TOKN);
    return '<g><title>' + esc(title) + '</title>' + arc + '<clipPath id="' + cid + '"><circle cx="' + x + '" cy="' + y + '" r="' + r + '"/></clipPath><circle cx="' + x + '" cy="' + y + '" r="' + (r + 2) + '" fill="#0D0B12"/><g clip-path="url(#' + cid + ')"><svg x="' + (x - r) + '" y="' + (y - r) + '" width="' + (2 * r) + '" height="' + (2 * r) + '" viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice">' + inner + '</svg></g><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + ring + '" stroke-width="3"/></g>';
  }
  /* Ausschnitte der Porträts für die Marken auf dem Brett: Gesicht plus das Erkennungszeichen (Hörner, Stab, Hut, Krone …) */
  var TOKVB = { brakka: '16 12 88 88', ilvar: '10 6 90 90', mirela: '14 14 92 92', fenn: '18 22 84 84', tamo: '14 8 90 90', yara: '16 8 88 88', ortwin: '22 16 88 88', nesrin: '20 18 80 80' };
  var VILVB = { morwen: '20 8 92 92', aebtissin: '14 18 92 92', sauriel: '0 10 96 96', schwarzsegel: '16 14 88 88', kettenritter: '14 0 92 92', graukrall: '14 22 92 92', azhrel: '14 2 92 92', mordred: '14 10 92 92' };
  var MINVB = { morwen: '22 26 76 76', aebtissin: '22 38 76 76', sauriel: '16 30 80 80', schwarzsegel: '22 36 76 76', kettenritter: '22 30 76 76', graukrall: '22 40 76 76', azhrel: '22 34 76 76' };
  function minPos(o, j) { var P = POS[o]; return [P[0] + (j ? 48 : -48), P[1] + 44]; }
  function minionToken(m, x, y, ghost) {
    var d = SW.SCHERGEN[m.v], r = 16, cid = 'swtMc-' + m.id + (ghost ? 'g' : '');
    return '<g class="swt-min" data-mid="' + m.id + '"><title>' + esc(d.n + ' (Scherge von ' + SW.VILLAINS[m.v].kurz + ') · ' + m.lp + '/' + m.max + ' LP') + '</title>' +
      '<clipPath id="' + cid + '"><circle cx="' + x + '" cy="' + y + '" r="' + r + '"/></clipPath>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 2.5) + '" fill="#0D0B12"/><g clip-path="url(#' + cid + ')"><svg x="' + (x - r) + '" y="' + (y - r) + '" width="' + (2 * r) + '" height="' + (2 * r) + '" viewBox="' + (MINVB[m.v] || '22 30 76 76') + '" preserveAspectRatio="xMidYMid slice">' + SWArt.minionInner(m.v) + '</svg></g>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#C2463A" stroke-width="2.5" stroke-dasharray="4 2.6"/>' +
      '<circle cx="' + (x + 13) + '" cy="' + (y + 12) + '" r="8" fill="#4A1E1A" stroke="#FFD7CF" stroke-width="1.2"/><text x="' + (x + 13) + '" y="' + (y + 15.6) + '" text-anchor="middle" class="swt-min-lp">' + m.lp + '</text></g>';
  }
  /* Schattenuhr: Der Zeiger wandert mit jedem Heldenzug; schlägt er Mitternacht, steigt die Schattenstufe */
  function clockInfo(S) {
    var uhr = SW.uhrTakt(S), n = S.heroes.length;
    if (!uhr) return { on: false, f: 0, L: 0, left: 0 };
    var r0 = S.round - (S.uhrStart || 0), L = uhr * n, pos = r0 <= 0 ? 0 : ((r0 - 1) % uhr) * n + S.turn + (S.phase === 'schatten' && !S.zwischen ? 0.5 : 0);
    var struck = S.phase === 'schatten' && S.phaseFlags && S.phaseFlags.runde && SW.uhrFaellig(S);
    if (struck) pos = L;
    return { on: true, f: Math.min(1, pos / L), L: L, pos: pos, left: L - Math.floor(pos), struck: struck, max: S.stufeIdx >= S.bal.stufen.length - 1 };
  }
  function clockSvg(S) {
    var ci = clockInfo(S), R = 86, st = SW.stufe(S), o = '<g class="swt-clock' + (ci.on ? '' : ' still') + (ci.on && ci.left <= 1 && !ci.max ? ' near' : '') + '"><title>' + esc(ci.on ? 'Schattenuhr: ' + (ci.max ? 'Die Schattenstufe ist am Höchststand.' : 'Noch ' + ci.left + (ci.left === 1 ? ' Heldenzug' : ' Heldenzüge') + ', dann schlägt sie und die Schattenstufe steigt.') : 'Die Schattenuhr steht still' + (S.kap === 1 ? ' – sie beginnt ab Kapitel II zu laufen.' : '.')) + ' Schattenstufe ' + st + ': ' + st + (st === 1 ? ' Karte' : ' Karten') + ' je Schattenphase.</title>';
    var P = function (r, a) { var t = (a - 90) * Math.PI / 180; return [(CX + r * Math.cos(t)).toFixed(1), (CY + r * Math.sin(t)).toFixed(1)]; };
    o += '<circle cx="' + CX + '" cy="' + CY + '" r="' + (R + 7) + '" fill="#07060A" opacity=".7"/>';
    o += '<circle class="swt-clock-rim" cx="' + CX + '" cy="' + CY + '" r="' + R + '" fill="url(#swtClockFace)" stroke="#7A6440" stroke-width="3.5"/>';
    o += '<circle cx="' + CX + '" cy="' + CY + '" r="' + (R - 5) + '" fill="none" stroke="#2A2232" stroke-width="1.2"/>';
    for (var i = 0; i < 60; i++) { if (i % 5 === 0 && i !== 0) continue; var a = i * 6, q = i % 15 === 0, p1 = P(R - 6, a), p2 = P(R - (q ? 14 : 9), a); if (i === 0) continue; o += '<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" stroke="#5A4A6A" stroke-width="' + (q ? 2 : 0.9) + '"/>'; }
    var ROMZ = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (var h = 1; h < 12; h++) { var pn = P(R - 13, h * 30); o += '<text x="' + pn[0] + '" y="' + (Number(pn[1]) + 3.5) + '" text-anchor="middle" class="swt-clock-num">' + ROMZ[h] + '</text>'; }
    // Mitternacht: ein Totenkopf markiert den Schlag
    var sk = P(R - 13, 0);
    o += '<g class="swt-clock-skull" transform="translate(' + sk[0] + ' ' + sk[1] + ')"><path d="M-6 1a6 6 0 1 1 12 0v3h-2v2h-8v-2h-2Z" fill="#D9D0BC" stroke="#07060A" stroke-width="1"/><circle cx="-2.4" cy="0.4" r="1.7" fill="#07060A"/><circle cx="2.4" cy="0.4" r="1.7" fill="#07060A"/></g>';
    // Fortschrittsring: ein Segment je Heldenzug bis zum Schlag
    var rr = R - 27;
    o += '<circle cx="' + CX + '" cy="' + CY + '" r="' + rr + '" fill="none" stroke="#1C1724" stroke-width="10"/>';
    if (ci.on) for (var k = 0; k < ci.L; k++) {
      var a0 = k / ci.L * 360 + 2.5, a1 = (k + 1) / ci.L * 360 - 2.5, s0 = P(rr, a0), s1 = P(rr, a1), big = a1 - a0 > 180 ? 1 : 0;
      var done = k < Math.floor(ci.pos), cur = k === Math.floor(ci.pos);
      o += '<path class="swt-clock-seg' + (done ? ' done' : (cur ? ' cur' : '')) + '" d="M' + s0[0] + ' ' + s0[1] + 'A' + rr + ' ' + rr + ' 0 ' + big + ' 1 ' + s1[0] + ' ' + s1[1] + '" fill="none" stroke-width="8" stroke-linecap="butt"/>';
    }
    // Zeiger: schmale Klinge mit Sichel als Gegengewicht
    var deg = (ci.on ? ci.f * 360 : 0).toFixed(1);
    o += '<g class="swt-clock-hand" data-deg="' + deg + '" transform="rotate(' + deg + ' ' + CX + ' ' + CY + ')">' +
      '<path d="M' + CX + ' ' + (CY - R + 22) + 'L' + (CX + 4.5) + ' ' + (CY - 30) + 'L' + (CX + 2.5) + ' ' + (CY + 6) + 'H' + (CX - 2.5) + 'L' + (CX - 4.5) + ' ' + (CY - 30) + 'Z" fill="#D9D0BC" stroke="#07060A" stroke-width="1.4"/>' +
      '<path d="M' + (CX - 9) + ' ' + (CY + 30) + 'Q' + CX + ' ' + (CY + 46) + ' ' + (CX + 9) + ' ' + (CY + 30) + 'Q' + CX + ' ' + (CY + 38) + ' ' + (CX - 9) + ' ' + (CY + 30) + 'Z" fill="#A273E6" stroke="#07060A" stroke-width="1"/><path d="M' + CX + ' ' + (CY + 6) + 'V' + (CY + 32) + '" stroke="#07060A" stroke-width="3"/><path d="M' + CX + ' ' + (CY + 6) + 'V' + (CY + 32) + '" stroke="#D9D0BC" stroke-width="1.4"/></g>';
    // Nabe mit der Schattenstufe
    o += '<circle cx="' + CX + '" cy="' + CY + '" r="27" fill="#120E19" stroke="#7A6440" stroke-width="2.5"/><circle cx="' + CX + '" cy="' + CY + '" r="23" fill="none" stroke="#4B3A6A" stroke-width="1"/>';
    o += '<text x="' + CX + '" y="' + (CY - 9) + '" text-anchor="middle" class="swt-clock-lbl">STUFE</text><text x="' + CX + '" y="' + (CY + 15) + '" text-anchor="middle" class="swt-clock-big">' + st + '</text>';
    o += '<text x="' + CX + '" y="' + (CY + R + 20) + '" text-anchor="middle" class="swt-sv-sm">' + (ci.on ? (ci.struck ? 'Die Uhr hat geschlagen' : (ci.max ? 'Höchste Schattenstufe' : (ci.left === 1 ? 'Schlägt nach diesem Zug' : 'Noch ' + ci.left + ' Züge bis zum Schlag'))) : (S.kap === 1 ? 'Die Uhr schläft noch' : 'Die Uhr steht still')) + ' · ' + st + (st === 1 ? ' Karte' : ' Karten') + ' je Phase</text>';
    return o + '</g>';
  }
  function boardSvg(S, T) {
    var h = S.heroes[S.turn], pend = S.pendingQ[0] && S.pendingQ[0].type === 'ort';
    var out = '<svg class="swt-board" viewBox="0 0 600 580" role="img" aria-label="Das Reich Logres"><defs><clipPath id="swtTokClip" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath>' +
      '<radialGradient id="swtMap" cx="50%" cy="46%" r="65%"><stop offset="0" stop-color="#2B2433"/><stop offset=".7" stop-color="#18141E"/><stop offset="1" stop-color="#0E0B12"/></radialGradient>' +
      '<radialGradient id="swtClockFace" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="#2A2034"/><stop offset=".75" stop-color="#140F1B"/><stop offset="1" stop-color="#0A080E"/></radialGradient>' + (T ? TDEFS : '') + '</defs>';
    out += T ? boardPrint() : '<rect width="600" height="580" rx="18" fill="url(#swtMap)"/>';
    for (var r = 60; r < 300; r += 46) out += '<circle cx="' + CX + '" cy="' + CY + '" r="' + r + '" fill="none" stroke="#3A3245" stroke-width="1" stroke-dasharray="1 7" opacity=".7"/>';
    out += '<polygon points="' + SW.ORTE.map(function (o) { return POS[o].map(function (v) { return v.toFixed(1); }).join(','); }).join(' ') + '" fill="none" stroke="#6A5A3E" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/>';
    // Mitte: die Schattenuhr mit der Schattenstufe in der Nabe
    out += clockSvg(S);
    out += '<text x="' + (T ? 26 : 16) + '" y="' + (T ? 556 : 566) + '" class="swt-sv-hint">Ort antippen: läutern (' + SW.purifyCost(S) + ' Licht) · niederkämpfen (' + SW.purifyCostA(S) + ' Angriff) · hinziehen</text>';
    SW.ORTE.forEach(function (o) {
      var p = POS[o], x = p[0], y = p[1], v = S.orte[o], cap = S.bal.cap, seg = SW.segenAktiv(S, o), full = v >= cap, here = h.ort === o;
      var ring = full ? '#A273E6' : (pend ? '#F3C35A' : (here ? HCOL[h.id] : '#6A5A3E'));
      var mins = (S.schergen || []).filter(function (m) { return m.o === o; });
      out += '<g class="swt-ort" data-ort="' + o + '" tabindex="0" role="button" aria-label="' + SW.ORTNAME[o] + ': ' + v + ' von ' + cap + ' Verderbnis, Segen ' + (seg ? 'aktiv' : 'erloschen') + (S.verwuestet && S.verwuestet[o] ? ', verwüstet' : '') + (S.bollwerk && S.bollwerk[o] ? ', Bollwerk' : '') + (mins.length ? ', ' + mins.length + (mins.length === 1 ? ' Scherge' : ' Schergen') : '') + '">';
      if (T) out += '<ellipse cx="' + (x + 4) + '" cy="' + (y + 12) + '" rx="' + (NR + 8) + '" ry="' + (NR + 4) + '" fill="url(#swtTileSh)"/><circle cx="' + x + '" cy="' + (y + 5) + '" r="' + NR + '" fill="#0A0810" stroke="#2C2336" stroke-width="1.5"/>';
      out += '<circle cx="' + x + '" cy="' + y + '" r="' + NR + '" fill="' + (T ? 'url(#swtTileTop)' : '#1C1724') + '" stroke="' + ring + '" stroke-width="' + (full || pend || here ? 4 : 2.5) + '"' + (full ? ' class="pulse"' : '') + '/>';
      if (T) out += '<path d="M' + (x - NR * .72).toFixed(1) + ' ' + (y - NR * .69).toFixed(1) + 'A' + (NR - 3) + ' ' + (NR - 3) + ' 0 0 1 ' + (x + NR * .72).toFixed(1) + ' ' + (y - NR * .69).toFixed(1) + '" fill="none" stroke="rgb(255 255 255 / .1)" stroke-width="2"/>';
      out += '<g class="swt-ort-art" transform="translate(' + (x - 21) + ' ' + (y - 54) + ') scale(.7)"' + (seg ? '' : ' opacity=".45"') + '>' + SWArt.ort(o) + '</g>';
      out += '<text x="' + x + '" y="' + (y + 12) + '" text-anchor="middle" class="swt-ort-name' + (SW.ORTNAME[o].length > 8 ? ' lang' : '') + '">' + SW.ORTNAME[o] + '</text>';
      if (T) for (var kk = 0; kk < cap; kk++) out += crystal(x - (cap - 1) * 12 + kk * 24, y + 31, kk < v);
      else for (var k = 0; k < cap; k++) { var gx = x - (cap - 1) * 12 + k * 24, gy = y + 31; out += '<path d="M' + gx + ' ' + (gy - 8) + 'l7 8l-7 8l-7-8Z" fill="' + (k < v ? '#A273E6' : '#2A2232') + '" stroke="' + (k < v ? '#E4D2FF' : '#5A4A6A') + '" stroke-width="1.4"/>'; }
      var vw = S.verwuestet && S.verwuestet[o], bwN = (S.bollwerk && S.bollwerk[o]) || 0;
      if (vw) out += '<circle cx="' + x + '" cy="' + y + '" r="' + (NR - 5) + '" fill="none" stroke="#C2463A" stroke-width="2" stroke-dasharray="2 5" opacity=".9"/><path d="M' + (x - 34) + ' ' + (y - 40) + 'l8 9l-5 4l9 10" fill="none" stroke="#C2463A" stroke-width="2.4" stroke-linecap="round"/><path d="M' + (x + 30) + ' ' + (y - 44) + 'l-6 10l6 3l-8 9" fill="none" stroke="#C2463A" stroke-width="2.4" stroke-linecap="round"/>';
      var schutzB = S.heroes.filter(function (z) { return z.ort === o && z.haltung === 'schutz'; })[0];
      if (schutzB) out += '<circle class="swt-schutzring" cx="' + x + '" cy="' + y + '" r="' + (NR + 3) + '" fill="none" stroke="#7FA8DA" stroke-width="' + (schutzB.hStufe >= 2 ? 3.4 : 2.2) + '" stroke-dasharray="10 5" opacity=".85"><title>Brakkas Schutzhaltung: Helden hier verlieren pro Schattenphase ' + (schutzB.hStufe >= 2 ? 2 : 1) + ' LP weniger</title></circle>';
      var kerzB = S.heroes.filter(function (z) { return z.ort === o && z.kerzen > 0; })[0];
      if (kerzB) { var kg = '<g class="swt-kerzm"><title>Ilvars Kerzen: ' + kerzB.kerzen + ' fangen Verderbnis hier ab</title>'; for (var kz = 0; kz < kerzB.kerzen; kz++) { var kx = x - 44 + kz * 9, ky = y - 58 + kz * 3; kg += '<rect x="' + (kx - 2.5) + '" y="' + ky + '" width="5" height="11" rx="1" fill="#F2EAD6" stroke="#0D0B12" stroke-width=".8"/><path d="M' + kx + ' ' + (ky - 7) + 'q3 4 0 6q-3 -2 0 -6Z" fill="#F3C35A" stroke="#E0702E" stroke-width=".8"/>'; } out += kg + '</g>'; }
      if (bwN) out += '<g class="swt-bwm"><title>Bollwerk: fängt noch ' + bwN + ' Verderbnis ab</title><path d="M' + (x + 26) + ' ' + (y - 66) + 'h18v10q0 10 -9 14q-9 -4 -9 -14Z" fill="#6A6672" stroke="#F3C35A" stroke-width="1.8"/><path d="M' + (x + 30) + ' ' + (y - 61) + 'l5 6l5 -6" fill="none" stroke="#F3C35A" stroke-width="1.4"/>' + (bwN > 1 ? '<text x="' + (x + 35) + '" y="' + (y - 46) + '" text-anchor="middle" class="swt-min-lp">' + bwN + '</text>' : '') + '</g>';
      // Segen-Banner
      var sx = x, sy = y + NR + 18, txt = vw ? 'verwüstet' : SW.SEGENKURZ[o], f = seg ? SW.segenFaktor(S, o) : 0;
      out += '<g><rect x="' + (sx - 78) + '" y="' + (sy - 13) + '" width="156" height="26" rx="13" fill="' + (seg ? '#3A2E14' : '#1A1620') + '" stroke="' + (seg ? '#D8B256' : '#4A4252') + '" stroke-width="1.5"/>' +
        '<text x="' + sx + '" y="' + (sy + 5) + '" text-anchor="middle" class="swt-segen ' + (seg ? 'on' : 'off') + '">' + (seg ? '✦ ' : '✕ ') + esc(txt) + (seg && f === 2 ? ' ×2' : '') + '</text></g>';
      var vs = S.villains.filter(function (z) { return z.alive && SW.VILLAINS[z.id].hort === o; });
      if (!T) vs.forEach(function (z, j) { var vx = x - NR + 2, vy = y - 30 + j * 40; out += token(vx, vy, 19, SWArt.villainInner(z.id), '#A273E6', SW.VILLAINS[z.id].n + ' (Hort)', VILVB[z.id] || '20 22 80 80'); });
      var heroes = S.heroes.map(function (hh, idx) { return [hh, idx]; }).filter(function (z) { return z[0].ort === o; });
      if (!T) heroes.forEach(function (z, j) {
        var hh = z[0], tx = x + NR - 2 + (j % 2) * 10, ty = y - 32 + j * 36, act = z[1] === S.turn && S.phase === 'held';
        out += token(tx, ty, 15, SWArt.heroInner(hh.id), act ? '#F3E6C8' : HCOL[hh.id], hn(hh.id) + ' · ' + hh.lp + '/' + hh.max + ' LP · Hand ' + hh.hand.length + (act ? ' · am Zug' : ''), TOKVB[hh.id] || '28 28 64 64', [hh.lp, hh.max, HCOL[hh.id]]);
      });
      mins.forEach(function (m, j) { var mp = minPos(o, j); if (T) out += '<ellipse cx="' + (mp[0] + 3) + '" cy="' + (mp[1] + 7) + '" rx="20" ry="17" fill="url(#swtTileSh)"/><circle cx="' + mp[0] + '" cy="' + (mp[1] + 3.5) + '" r="18.5" fill="#2A0E0C" stroke="#0A0506" stroke-width="1"/>'; out += minionToken(m, mp[0], mp[1]); });
      out += '</g>';
    });
    return out + '</svg>';
  }
  var TDEFS = '<radialGradient id="swtMapT" cx="50%" cy="46%" r="68%"><stop offset="0" stop-color="#30273A"/><stop offset=".62" stop-color="#1B1622"/><stop offset="1" stop-color="#0F0C14"/></radialGradient>' +
    '<radialGradient id="swtTileTop" cx="42%" cy="34%" r="70%"><stop offset="0" stop-color="#2F2639"/><stop offset=".7" stop-color="#1C1724"/><stop offset="1" stop-color="#15111B"/></radialGradient>' +
    '<radialGradient id="swtTileSh"><stop offset=".55" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="swtCrysL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0E4FF"/><stop offset="1" stop-color="#A57BE8"/></linearGradient>';
  /* Gedrucktes Spielbrett: Rahmen, Eckzier, Titel */
  function boardPrint() {
    var o = '<rect width="600" height="580" rx="14" fill="url(#swtMapT)"/>';
    o += '<rect x="9" y="9" width="582" height="562" rx="9" fill="none" stroke="#8E6D27" stroke-width="2.2"/><rect x="15" y="15" width="570" height="550" rx="6" fill="none" stroke="#4A3B26" stroke-width="1"/>';
    [[15, 15, 1, 1], [585, 15, -1, 1], [15, 565, 1, -1], [585, 565, -1, -1]].forEach(function (q) {
      var x = q[0], y = q[1], a = q[2], b = q[3];
      o += '<path d="M' + x + ' ' + (y + b * 30) + 'Q' + x + ' ' + y + ' ' + (x + a * 30) + ' ' + y + '" fill="none" stroke="#8E6D27" stroke-width="1.6"/><path d="M' + (x + a * 9) + ' ' + (y + b * 3) + 'l' + (a * 5) + ' ' + (b * 5) + 'l' + (a * -5) + ' ' + (b * 5) + 'l' + (a * -5) + ' ' + (b * -5) + 'Z" transform="translate(' + (a * 2) + ' ' + (b * 2) + ')" fill="#8E6D27"/>';
    });
    return o + '<text x="34" y="44" class="swt-brd-title">Das Reich Logres</text><text x="34" y="60" class="swt-brd-sub">Schattenwacht · Spielbrett</text>';
  }
  /* Verderbnis als Kristall; leere Plätze als Mulden im Plättchen */
  function crystal(x, y, on) {
    if (!on) return '<ellipse cx="' + x + '" cy="' + (y + 3) + '" rx="7.5" ry="4.5" fill="#0D0A12" stroke="#3A2F48" stroke-width="1"/><path d="M' + (x - 6) + ' ' + (y + 2) + 'q6 -3 12 0" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="1.4"/>';
    return '<ellipse cx="' + (x + 2) + '" cy="' + (y + 8.5) + '" rx="7" ry="3" fill="#000" opacity=".55"/>' +
      '<path d="M' + x + ' ' + (y - 12) + 'L' + (x + 6.5) + ' ' + (y - 4) + 'L' + (x + 5.5) + ' ' + (y + 6) + 'L' + x + ' ' + (y + 9) + 'L' + (x - 5.5) + ' ' + (y + 6) + 'L' + (x - 6.5) + ' ' + (y - 4) + 'Z" fill="#7B4FC4" stroke="#2A1748" stroke-width="1.1"/>' +
      '<path d="M' + x + ' ' + (y - 12) + 'L' + (x - 6.5) + ' ' + (y - 4) + 'L' + (x - 5.5) + ' ' + (y + 6) + 'L' + x + ' ' + (y + 9) + 'Z" fill="url(#swtCrysL)" opacity=".9"/>' +
      '<path d="M' + x + ' ' + (y - 12) + 'L' + (x + 1.5) + ' ' + (y + 1) + 'L' + x + ' ' + (y + 9) + '" fill="none" stroke="#2A1748" stroke-width=".8" opacity=".7"/><path d="M' + (x - 3.5) + ' ' + (y - 6) + 'l2 -3" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>';
  }
  /* Aufsteller: Pappfiguren auf Sockeln, die aus dem geneigten Brett aufragen */
  function standees(S) {
    var items = [], h = S.heroes[S.turn];
    SW.ORTE.forEach(function (o) {
      var p = POS[o], x = p[0], y = p[1];
      S.villains.filter(function (z) { return z.alive && SW.VILLAINS[z.id].hort === o; }).forEach(function (z, j) {
        items.push({ x: x - NR + 4, y: y + 8 + j * 26, cls: 'v', art: SWArt.villain(z.id), col: '#7B4FC4' });
      });
      S.heroes.map(function (hh, idx) { return [hh, idx]; }).filter(function (z) { return z[0].ort === o; }).forEach(function (z, j) {
        var hh = z[0];
        items.push({ x: x + NR - 6 + (j % 2) * 14, y: y - 4 + j * 17, cls: 'h' + (z[1] === S.turn && S.phase === 'held' ? ' act' : ''), art: SWArt.hero(hh.id), col: HCOL[hh.id], lp: hh.lp, max: hh.max });
      });
    });
    var flat = '', up = '';
    SW.ORTE.forEach(function (o) { if (S.orte[o] >= S.bal.cap) flat += '<span class="swt-warn" style="left:' + (POS[o][0] / 6).toFixed(2) + '%;top:' + (POS[o][1] / 5.8).toFixed(2) + '%"></span>'; });
    items.forEach(function (it) {
      var pos = 'left:' + (it.x / 6).toFixed(2) + '%;top:' + (it.y / 5.8).toFixed(2) + '%;--h:' + it.col;
      flat += '<span class="swt-std-sh ' + it.cls + '" style="' + pos + '"></span><span class="swt-std-base ' + it.cls + '" style="' + pos + '"></span>';
      up += '<span class="swt-std ' + it.cls + '" style="' + pos + '"><span class="swt-std-fig">' + it.art + '</span>' + (it.lp !== undefined ? '<b class="swt-std-lp' + (it.lp <= it.max / 3 ? ' low' : '') + '">' + it.lp + '</b>' : '') + '</span>';
    });
    return '<div class="swt-stds" aria-hidden="true">' + flat + up + '</div>';
  }
  function lastShadowArt(S) { for (var i = S.events.length - 1; i >= 0; i--) { var e = S.events[i]; if (e.idx && e.art && e.kind !== 'uhr' && e.kind !== 'schergen') return e.art; } return null; }
  function boardHtml(S) {
    if (!isT()) return boardSvg(S, false);
    var top = lastShadowArt(S);
    return '<div class="swt-slab">' + boardSvg(S, true) + '<span class="swt-slab-grain"></span><span class="swt-slab-edge"></span>' + standees(S) + '</div>' +
      '<div class="swt-side">' + (function () { var va = vorahnung(S); return stackHtml({ cls: 'land sdeck' + (va ? ' offen' : ''), n: S.sDeck.length, per: 3, art: va ? SWArt.shadow(va.art) : SWArt.back('schatten'), label: va ? 'Vorahnung: ' + esc(va.name) : 'Schattenstapel', title: va ? 'Fenns Vorahnung, oben auf dem Schattenstapel: ' + va.name + '. ' + va.effect : 'Schattenstapel: ' + S.sDeck.length + ' Karten' }); })() +
      stackHtml({ cls: 'land sabl', n: S.sAblage.length, per: 3, art: top ? SWArt.shadow(top) : SWArt.back('schatten'), label: 'Schattenablage', title: 'Aufgedeckte Schattenkarten: ' + S.sAblage.length }) + '</div>';
  }
  function blockedOf(S) { return S.pendingQ.length > 0 || S.phase !== 'held' || !!S.over || botTurn(S); }
  function invuln(S, v) { var b = SW.bossId(S); return !!b && v.id === b && S.villains.some(function (x) { return x.alive && x.id !== b; }); }
  function hasArt(h, id) { return h.arts.some(function (a) { return a.d === id; }); }
  function fizzles(S, vid, n) { return SW.curse(S, 'graukrall') && SW.attackPreview(S, vid, n).dmg < S.bal.grauMin; }
  function touchOnly() { try { return window.matchMedia('(hover: none)').matches; } catch (e) { return false; } }

  /* Bösewichte: schmale Leiste am oberen Rand; Details und Angriff im Dialog */
  function villainBar(S) {
    var blocked = blockedOf(S);
    var kommt = SW.kommende(S).map(function (k) {
      var d = SW.VILLAINS[k.id];
      return '<button type="button" class="swt-vt next' + (d.boss ? ' boss' : '') + '" data-sw="vil" data-v="' + k.id + '" aria-label="' + esc(d.n + ', kommt in Akt ' + ROM[k.akt] + '. Details') + '">' +
        '<span class="swt-port vt">' + SWArt.villain(k.id) + '</span><span class="swt-vt-body"><span class="swt-vt-head"><b>' + esc(d.kurz) + '</b><span>kommt in Akt ' + ROM[k.akt] + '</span></span>' +
        '<span class="swt-vt-curse off"><b>Fluch</b>' + esc(d.fluch) + '</span></span></button>';
    }).join('');
    return S.villains.map(function (v) {
      var d = SW.VILLAINS[v.id], inv = invuln(S, v), cursed = v.alive && SW.curse(S, v.id);
      var can = v.alive && !inv && !blocked && S.ts.angriff > 0 && !fizzles(S, v.id, S.ts.angriff), nm = (S.schergen || []).filter(function (m) { return m.v === v.id; }).length;
      var wann = v.fled ? SW.aktVon(S, v.id) : -1, totTxt = v.fled ? (wann > 0 ? 'geflohen bis Akt ' + ROM[wann] : 'geflohen') : 'besiegt';
      return '<button type="button" class="swt-vt' + (v.alive ? '' : (v.fled ? ' dead fled' : ' dead')) + (d.boss ? ' boss' : '') + (can ? ' can' : '') + '" data-sw="vil" data-v="' + v.id + '" aria-label="' + esc(d.n + ', ' + (v.alive ? v.lp + ' von ' + v.max + ' Lebenspunkten' : totTxt) + '. Details' + (can ? ' und Angreifen' : '')) + '">' +
        '<span class="swt-port vt">' + SWArt.villain(v.id) + (nm ? '<span class="swt-vt-mc" title="' + nm + (nm === 1 ? ' Scherge' : ' Schergen') + ' in Logres">' + nm + '</span>' : '') + '</span>' +
        '<span class="swt-vt-body"><span class="swt-vt-head"><b>' + esc(d.kurz) + '</b><span>' + (v.alive ? v.lp + ' / ' + v.max + ' LP' : totTxt) + (inv ? ' · unverwundbar' : '') + (v.id === 'schwarzsegel' && (S.beute || []).length ? ' · Beute ' + S.beute.length : '') + '</span></span>' +
        (v.alive ? lpBar(v.lp, v.max, '#A273E6') : '') +
        '<span class="swt-vt-curse' + (cursed ? '' : ' off') + '"><b>Fluch</b>' + esc(d.fluch) + '</span></span>' +
        (can ? '<span class="swt-vt-atk">⚔ Angreifen</span>' : '') + '</button>';
    }).join('') + kommt;
  }
  function villainSheet(vid) {
    var n = null;
    var html = function () {
      var S = U.S, v = S.villains.filter(function (x) { return x.id === vid; })[0], d = SW.VILLAINS[vid], h = S.heroes[S.turn];
      var kAkt = -1; if (!v) { kAkt = SW.aktVon(S, vid); var klp = SW.vlp(S, vid); v = { id: vid, lp: klp, max: klp, alive: false, kommt: true }; }
      var wann = v.fled ? SW.aktVon(S, vid) : kAkt, status = v.kommt ? 'Kommt in Akt ' + ROM[kAkt] + ' · ' + v.max + ' LP' : (v.fled ? 'Geflohen' + (wann > 0 ? ' · kehrt in Akt ' + ROM[wann] + ' mit ' + SW.rueckLp(S, vid) + ' LP zurück' : '') : 'Besiegt');
      var inv = invuln(S, v), blocked = blockedOf(S), cursed = v.alive && SW.curse(S, vid);
      var can = v.alive && !inv && !blocked && S.ts.angriff > 0, atk = '';
      if (n === null || n > S.ts.angriff) { n = S.ts.angriff; for (var kn = 1; kn <= S.ts.angriff && v.alive; kn++) { var kp = SW.attackPreview(S, vid, kn); if (kp.dmg >= v.lp && !fizzles(S, vid, kn)) { n = kn; break; } } }
      if (n < 1) n = 1;
      if (can) {
        var pv = SW.attackPreview(S, vid, n), fz = fizzles(S, vid, n);
        atk = '<div class="swt-vs-atk"><span class="swt-lbl">Angriff einsetzen · du hast ' + S.ts.angriff + '</span><div class="swt-atk">' +
          '<button class="btn small swt-btn quiet" data-s="minus" aria-label="weniger Angriff"' + (n <= 1 ? ' disabled' : '') + '>−</button><b>' + n + '</b>' +
          '<button class="btn small swt-btn quiet" data-s="plus" aria-label="mehr Angriff"' + (n >= S.ts.angriff ? ' disabled' : '') + '>+</button>' +
          '<button class="btn swt-btn primary" data-s="go"' + (fz ? ' disabled' : '') + '>' + pv.dmg + ' Schaden zufügen</button></div>' +
          (pv.parts.length ? '<p class="swt-dim swt-sm">' + esc(pv.parts.join(', ')) + '</p>' : '') + (pv.dmg >= v.lp ? '<p class="swt-sm swt-hl">Das reicht, um ' + esc(d.kurz) + ' zu besiegen' + (n < S.ts.angriff ? '. ' + (S.ts.angriff - n) + ' Angriff bleiben dir für andere Ziele.' : '.') + '</p>' : (n === S.ts.angriff ? '' : '<p class="swt-dim swt-sm">' + (S.ts.angriff - n) + ' Angriff bleiben übrig.</p>')) +
          (fz ? '<p class="swt-sm swt-warn">Fluch des Weißen Drachen: Ein Angriff mit nur 1 Schaden verpufft. Du brauchst mindestens ' + S.bal.grauMin + ' Schaden.</p>' : '') + '</div>';
      } else if (v.alive && !blocked) {
        atk = '<p class="swt-dim swt-sm">' + (inv ? 'Der Aschekönig ist unverwundbar, solange ein anderer Bösewicht offen liegt.' : 'Spiele Karten mit Angriff, um ' + esc(d.kurz) + ' anzugreifen.') + '</p>';
      }
      var ign = v.alive && !blocked && h.id === 'fenn' && SW.up(h, 1, 3) && !S.ts.ignore ? '<button class="btn small swt-btn quiet" data-s="ignore">Fluch in diesem Zug ignorieren</button>' : '';
      return '<div class="swt-vs">' + portrait('villain', vid, 'big') + '<div class="swt-vs-body"><span class="swt-lbl">' + (d.hort ? 'Hort: ' + SW.ORTNAME[d.hort] : 'Erzbösewicht') + '</span><h2>' + esc(d.n) + '</h2>' +
        (v.alive ? lpBar(v.lp, v.max, '#A273E6') + '<span class="swt-sm">' + v.lp + ' / ' + v.max + ' LP' + (inv ? ' · unverwundbar' : '') + '</span>' : '<b>' + esc(status) + '</b>') +
        '<p class="swt-fl">' + esc(d.fl) + '</p></div></div>' +
        '<div class="swt-curse' + (cursed ? '' : ' off') + '"><b>Fluch</b> ' + esc(d.fluch) + '</div>' +
        '<div class="swt-vs-rows"><div class="swt-vs-wut"><span class="swt-lbl">Schattenkarten von ' + esc(d.kurz) + (v.alive ? '' : ((v.kommt || v.fled) && wann > 0 ? ' · kommen mit Akt ' + ROM[wann] + ' ins Deck' : ' · aus dem Deck entfernt')) + '</span><ul>' + SW.wutKarten(vid).map(function (c) { var inf = SW.shadowInfo(c, S); return '<li><span class="swt-vs-wart">' + SWArt.shadow(inf.art) + '</span><span><b>' + esc(inf.name) + '</b><span class="swt-sm">' + esc(inf.effect) + '</span></span></li>'; }).join('') + '</ul></div>' +
        '<div><span class="swt-lbl">Beute</span><p>' + esc(d.beute) + '</p>' + (vid === 'schwarzsegel' && (S.beute || []).length ? '<p class="swt-sm swt-hl">Auf seinem Beutestapel: ' + S.beute.map(function (x) { return esc(SW.CARDS[x].n); }).join(', ') + '. Wer ihn besiegt, holt sie sich.</p>' : '') + '</div>' +
        (S.schergenAn ? '<div class="swt-vs-min">' + portrait('minion', vid, 'tiny') + '<span><span class="swt-lbl">Scherge · ' + esc(SW.SCHERGEN[vid].n) + ' · ' + SW.SCHERGEN[vid].lp + ' LP</span><p>Erscheint durch Schattenkarten ' + (d.hort ? SW.ORTAN[d.hort] + ' und bei den Nachbarn' : 'an zufälligen Orten') + '. Flieht, sobald ' + esc(d.kurz) + ' besiegt ist.' + ((S.schergen || []).filter(function (m) { return m.v === vid; }).length ? ' Gerade im Tal: ' + (S.schergen || []).filter(function (m) { return m.v === vid; }).map(function (m) { return SW.ORTNAME[m.o]; }).join(', ') + '.' : '') + '</p></span></div>' : '') + '</div>' +
        atk + '<div class="swt-ev-foot">' + ign + '<button class="btn small swt-btn quiet" data-s="x">Schließen</button></div>';
    };
    swSheet(html(), function (a, el) {
      if (a === 'plus' || a === 'minus') { n += a === 'plus' ? 1 : -1; el.firstChild.innerHTML = html(); var f = el.querySelector('[data-s="' + a + '"]:not(:disabled)') || el.querySelector('[data-s="go"]'); if (f) f.focus(); return false; }
      if (a === 'go') { act({ t: 'attack', v: vid, n: n }); return; }
      if (a === 'ignore') { act({ t: 'ability', what: 'ignore', arg: vid }); return; }
    }, false, 'swt-vsheet');
  }

  /* Markt: fest neben dem Brett, größere Karten mit Flavor-Text */
  function marketHtml(S) {
    var blocked = blockedOf(S), morwen = SW.curse(S, 'morwen') && S.ts.buys >= 1, decay = S.bal.verfall && !SW.segenAktiv(S, 'markt', true);
    var cards = S.auslage.map(function (id, i) {
      var k = SW.kosten(S, id, true), can = !blocked && !morwen && S.ts.gold >= k;
      return marketCard(id, { cost: k, neu: neuKarte(S, id), cls: (can ? 'can' : 'cant') + (i === 0 ? (decay ? ' next-out' : ' oldest') : ''), attrs: 'data-sw="buy" data-i="' + i + '"' });
    }).join('');
    var dauer = SW.DAUER.map(function (id) {
      var k = SW.kosten(S, id, false), can = !blocked && !morwen && S.ts.gold >= k;
      return marketCard(id, { cost: k, cls: (can ? 'can' : 'cant') + ' dauer', attrs: 'data-sw="buyd" data-id="' + id + '"' });
    }).join('');
    var fl = S.mDeck.filter(function (x) { return x === 'flut'; }).length, ku = S.mDeck.filter(function (x) { return x === 'kunde'; }).length;
    return '<div class="swt-colhead"><h2>Markt</h2><span class="swt-dim swt-sm">Stapel ' + S.mDeck.length + ' · noch ' + fl + (fl === 1 ? ' Flut' : ' Fluten') + (S.kundenTotal ? ' · ' + ku + (ku === 1 ? ' Kunde' : ' Kunden') : '') + '</span>' +
      (S.phase === 'held' && !S.over ? '<span class="swt-gold">' + S.ts.gold + ' Gold</span>' : '') + '</div>' +
      (morwen ? '<p class="swt-mk-note">Morganas Fluch: In diesem Zug ist kein weiterer Kauf möglich.</p>' : '') +
      (decay ? '<p class="swt-mk-note warn">Caerleon ist verloren: Am Ende jedes Heldenzugs verfällt die älteste Karte der Auslage. Läutert Caerleon, um das zu beenden.</p>' : '') +
      '<div class="swt-market">' + cards + '</div><div class="swt-colhead"><span class="swt-lbl">Immer verfügbar</span></div><div class="swt-market dauer">' + dauer +
      (isT() ? stackHtml({ cls: 'mstack', n: S.mDeck.length, per: 6, art: SWArt.backTall('held'), label: 'Marktstapel', title: 'Marktstapel: ' + S.mDeck.length + ' Karten, davon ' + fl + (fl === 1 ? ' Flut' : ' Fluten') }) : '') + '</div>';
  }
  function neuKarte(S, id) { var ab = SW.KARTEN_AB[id]; return !!ab && ab > 1 && ab === (S.kap || 0); }
  function buySheet(src) {
    var S = U.S, id = src.from === 'auslage' ? S.auslage[src.i] : src.id, k = SW.kosten(S, id, src.from === 'auslage');
    var blocked = blockedOf(S), morwen = SW.curse(S, 'morwen') && S.ts.buys >= 1, can = !blocked && !morwen && S.ts.gold >= k;
    swSheet('<div class="swt-buyart">' + cardHtml(id, { cls: 'big', cost: k }) + '</div><p class="swt-dim swt-sm" style="text-align:center">' +
      (can ? 'Du hast ' + S.ts.gold + ' Gold.' : (morwen ? 'Morganas Fluch: nur 1 Kauf pro Zug.' : (blocked ? 'Gerade kannst du nichts kaufen.' : 'Dir fehlen ' + (k - S.ts.gold) + ' Gold.'))) + '</p>' +
      '<div class="swt-ev-foot"><button class="btn swt-btn quiet" data-s="x">Zurück</button><button class="btn swt-btn primary" data-s="buy"' + (can ? '' : ' disabled') + '>Kaufen für ' + k + ' Gold</button></div>', function (a) { if (a === 'buy') act({ t: 'buy', src: src }); });
  }

  /* Spielerplatz als Schublade: offen = große Handkarten, zu = schmale Leiste; das Brett wächst und schrumpft mit */
  /* ---------------- Spielertableaus ---------------- */
  var TABNAME = { brakka: 'Haltung', ilvar: 'Kerzenleuchter', mirela: 'Würfelbecher', fenn: 'Vorahnung', tamo: 'Liederbuch', yara: 'Gefährten', ortwin: 'Schmiede', nesrin: 'Blutadern' };
  var HALT_KURZ = { sturm: ['Erste Waffe im Zug +1 Angriff. Erster Treffer pro Schattenphase: 1 LP mehr.', 'Erste Waffe im Zug +1 Angriff. Eingekämpft: kein Nachteil mehr.'],
    schutz: ['Helden an deinem Ort verlieren pro Schattenphase 1 LP weniger. Kein Kampfrausch.', 'Helden an deinem Ort verlieren pro Schattenphase 2 LP weniger. Kein Kampfrausch.'] };
  var TONNAME = { schatz: 'Schatz', waffe: 'Waffe', zauber: 'Zauber', artefakt: 'Artefakt' };
  var TABTEXT = {
    brakka: 'Brakkas Drehscheibe hat zwei Hälften. Einmal pro Zug drehst du sie auf die andere Haltung, die dann auf Stufe I beginnt. Behältst du eine Haltung bis zu deinem nächsten Zug, steigt sie auf Stufe II. Sturm: Die erste Waffe, die du in jedem Zug spielst, bringt +1 Angriff. Auf Stufe I verlierst du dafür beim ersten Treffer jeder Schattenphase 1 LP mehr, auf Stufe II hast du dich eingekämpft und der Nachteil entfällt. Schutz: Jeder Held an deinem Ort, auch du, verliert pro Schattenphase 1 LP weniger, auf Stufe II 2 LP weniger. Der Kampfrausch ruht.',
    ilvar: 'Licht, das am Ende von Ilvars Zug übrig ist, entzündet Kerzen auf seinem Leuchter, höchstens 3. Jeder Held darf in seinem Zug eine Kerze nehmen: +1 Licht oder 1 LP heilen. Fällt Verderbnis auf den Ort, an dem Ilvar steht, erlischt eine Kerze und fängt sie ab.',
    mirela: 'Mirela würfelt mit ihrem eigenen Becher. Einmal pro Zug darf sie kostenlos einen Glückswurf machen: 1 bringt +1 Angriff, 2–3 bringen +2 Gold, 4–5 bringen +2 Angriff und +1 Licht, eine 6 bringt +2 Gold und einen Glücksfund. Wie jede 6 lässt sie dazu 1 Verderbnis an einem zufälligen Ort verschwinden. Jede Zahl, die sie würfelt, wird auf ihrer Glücksleiste abgehakt. Sind alle sechs beisammen, löst die Glückssträhne aus: +2 Gold und ein Glücksfund aus der Auslage. Danach beginnt die Leiste von vorn. Glückskind: einmal pro Zug neu würfeln, jede 6 bringt +1 Gold und vertreibt 1 Verderbnis.',
    fenn: 'Die oberste Schattenkarte liegt für alle sichtbar auf Fenns Tableau. Einmal pro Zug darf Fenn sie unter den Stapel legen (Schattenblick). Einmal pro Zug darf er sie stattdessen greifen: Bis zu seinem nächsten Zug kann er sie gegen eine gerade aufgedeckte Schattenkarte tauschen, die dann für immer aus dem Spiel verschwindet. Tauscht er nicht, kehrt sie zu Beginn seines Zugs oben auf den Stapel zurück und er kann in diesem Zug nicht erneut greifen.',
    tamo: 'Jede Karte, die Tamo spielt, schreibt ihren Ton auf die Notenzeile: Schatz, Waffe, Zauber oder Artefakt. Die Zeile hat vier Plätze, der älteste Ton fällt heraus. Einmal pro Zug darf Tamo ein Lied anstimmen, wenn die letzten Töne passen, danach ist die Zeile leer. Kehrreim (3 gleiche): +1 Gold, der nächste Held +1 Gold. Dreiklang (3 verschiedene): +1 Angriff, jeder andere Held +1 Angriff im nächsten Zug. Großes Finale (4 verschiedene): Jeder Held zieht 1 Karte. Die Noten bleiben über mehrere Züge stehen.',
    yara: 'Yaras Gefährten liegen auf ihrem Tableau und wirken in jedem ihrer Züge. Zu Beginn ist nur der Wolf bei ihr, als Nächstes wartet der Falke in der Wildnis. Aus der Wildnis zähmt sie für 3 Licht das oberste Tier, höchstens 3 Gefährten; ist kein Platz frei, kehrt einer in die Wildnis zurück. Einmal pro Zug gibt sie einem Gefährten für 1 Licht einen Befehl (Lockruf erlaubt einen weiteren).',
    ortwin: 'Ortwins Karten und Bollwerke bringen Glut in die Esse: Schmiedeesse +2, Runenhammer, Amboss und jedes Bollwerk +1. Spielt er den Amboss mit 2 Glut, schmiedet er eine Runenklinge oder einen Runenschild, mit 4 Glut ein Meisterstück. Er wählt, wer es bekommt. Die Werkbank zeigt die letzten Stücke. Übrige Glut bleibt in der Esse liegen, bis zu 5, und wartet auf seinen nächsten Zug.',
    nesrin: 'Jedes LP, das Nesrin freiwillig zahlt, für Blutdolch, Aderlass, Blutpreis oder die Dunkle Ernte, füllt eine ihrer drei Adern. Dunkle Ernte: Einmal pro Zug zahlt sie 1 LP und trinkt 1 Verderbnis von ihrem Ort, der Ort wird reiner. Mit dem Blutopfer entlädt sie ihre Adern: +2 Angriff je Ader. Fällt Nesrin, wird das Blut in ihren Adern zu Verderbnis an ihrem Ort.'
  };
  function tierKosten(S, h) { return Math.max(0, S.bal.zaehmen - (SW.hatTier(h, 'eule') ? 1 : 0) - (S.ts.zaehmRabatt || 0)); }
  function befehleFrei(S, h) { return Math.max(0, (S.bal.befehleMax === undefined ? 1 : S.bal.befehleMax) + (S.ts.extraBefehl || 0) + (SW.up(h, 0, 3) ? 1 : 0) - (S.ts.befehle || 0)); }
  function befehlKosten(S) { return S.bal.befehlKosten || 0; }
  function vorahnung(S) { return S.heroes.some(function (x) { return x.id === 'fenn' && x.griff !== undefined; }) && S.sDeck.length ? SW.shadowInfo(S.sDeck[0], S) : null; }
  function smini(info, cls, leer) {
    return '<span class="swt-smini ' + cls + '"' + (info ? ' title="' + esc(info.name + ': ' + info.effect) + '"' : '') + '><span class="swt-smini-art">' + (info ? SWArt.shadow(info.art) : '') + '</span><b>' + (info ? esc(info.name) : leer) + '</b></span>';
  }
  function tableauHtml(S, h, own) {
    var id = h.id, body = '', stat = '', d = SW.HEROES[id];
    var tb = function (sw, label, dis, arg, tip) { return '<button type="button" class="btn small swt-btn quiet" data-sw="' + sw + '"' + (arg ? ' data-arg="' + arg + '"' : '') + (tip ? ' title="' + esc(tip) + '"' : '') + (dis ? ' disabled' : '') + '>' + label + '</button>'; };
    if (id === 'brakka' && h.haltung) {
      var other = h.haltung === 'sturm' ? 'schutz' : 'sturm', can = own && !S.ts.haltung, st2 = h.hStufe >= 2;
      stat = 'Stufe ' + (st2 ? 'II' : 'I');
      body = '<button type="button" class="swt-dial" data-sw="haltung" data-arg="' + other + '"' + (can ? '' : ' disabled') + ' aria-label="' + esc(can ? 'Haltung wechseln zu ' + SW.HALTUNGEN[other].n : 'Haltung ' + SW.HALTUNGEN[h.haltung].n) + '">' + SWArt.dial(h.haltung, h.hStufe) + '</button>' +
        '<span class="swt-tab-txt"><b>' + SW.HALTUNGEN[h.haltung].n + ' <span class="swt-stufe' + (st2 ? ' zwei' : '') + '"><i></i><i></i></span></b><span>' + esc(HALT_KURZ[h.haltung][st2 ? 1 : 0]) + '</span>' + (can ? '<em>Scheibe antippen: ' + SW.HALTUNGEN[other].n + '</em>' : '') + '</span>';
    } else if (id === 'ilvar' && h.kerzen !== undefined) {
      var km = S.bal.kerzenMax || 3, take = !blockedOf(S) && !S.ts.kerze && h.kerzen > 0;
      stat = h.kerzen + ' von ' + km;
      body = '<button type="button" class="swt-leuchter" data-sw="kerze"' + (take ? '' : ' disabled') + ' aria-label="' + h.kerzen + ' Kerzen brennen' + (take ? ', eine nehmen' : '') + '">' + SWArt.leuchter(h.kerzen, km) + '</button>' +
        '<span class="swt-tab-txt"><span>Übriges Licht wird am Zugende zu Kerzen. Jeder Held nimmt eine pro Zug: +1 Licht oder 1 LP.</span><em>Schützt Ilvars Ort vor Verderbnis.</em></span>';
    } else if (id === 'mirela' && h.strasse) {
      var wl = U.wurfLetzt && U.wurfLetzt.hero === S.heroes.indexOf(h) ? U.wurfLetzt.w : 0;
      var bk = S.bal.becher, becherAn = bk !== null && bk !== undefined, wirf = own && becherAn && !S.ts.becher && S.ts.gold >= bk && !S.pendingQ.length;
      var btab = SW.CARDS.gluecksbecher.wurf.map(function (b) { return SW.wurfBand(b) + ': ' + (b.x || SW.effText(b)); }).join(' · ');
      stat = h.strasse.length + ' von 6';
      body = '<button type="button" class="swt-becher" data-sw="becher"' + (wirf ? '' : ' disabled') + ' title="' + esc('Glückswurf' + (becherAn ? (bk ? ' für ' + bk + ' Gold' : ', kostenlos') + ', einmal pro Zug. ' : '. ') + btab) + '" aria-label="' + esc(wirf ? 'Glückswurf' + (bk ? ' für ' + bk + ' Gold' : '') : 'Würfelbecher') + '"><span class="sw-cupstage tab' + (wl ? ' still' : '') + '" aria-hidden="true"><span class="sw-cup">' + SWArt.cup() + '</span><span class="sw-cuproll"><span class="sw-wurf-die">' + SWArt.dieSvg(wl || 1) + '</span></span></span></button>' +
        '<span class="swt-tab-txt"><span class="swt-strasse" role="img" aria-label="Glückssträhne: ' + h.strasse.length + ' von 6 Zahlen">' + [1, 2, 3, 4, 5, 6].map(function (n) { var on = h.strasse.indexOf(n) >= 0; return '<span class="swt-pip' + (on ? ' on' : '') + (on && U.pipNeu === n ? ' neu' : '') + '" title="' + n + (on ? ': schon gewürfelt' : ': fehlt noch') + '">' + SWArt.dieSvg(n) + '</span>'; }).join('') + '</span>' +
        '<span>Alle sechs: +' + (S.bal.straesseGold || 2) + ' Gold und ein Glücksfund.</span>' + (own ? '<em>' + (wirf ? 'Becher antippen: Glückswurf' + (bk ? ' für ' + bk + ' Gold' : '') : (S.ts.becher ? 'Glückswurf genutzt' : (becherAn ? 'Glückswurf: ' + bk + ' Gold' : ''))) + ' · ' + (SW.neuWuerfe(S, h) > 0 ? 'Neuwurf bereit' : 'Neuwurf genutzt') + '</em>' : '') + '</span>';
    } else if (id === 'fenn' && h.griff !== undefined) {
      var top = S.sDeck[0], ti = top ? SW.shadowInfo(top, S) : null;
      var vb = (S.verbannt || []).length;
      stat = (h.griff ? 'hält eine Karte' : '') + (vb ? (h.griff ? ' · ' : '') + vb + ' verbannt' : '');
      body = '<span class="swt-fenn-slot"><span class="swt-lbl">Oben</span>' + smini(ti, 'top', '?') + '</span><span class="swt-fenn-slot"><span class="swt-lbl">Griff</span>' + smini(h.griff ? SW.shadowInfo(h.griff, S) : null, h.griff ? 'held' : 'leer', 'frei') + '</span>' +
        '<span class="swt-tab-btns">' + tb('blick', 'Nach unten', !own || S.ts.fennBlick || !top, null, 'Schattenblick: Die oberste Schattenkarte kommt unter den Stapel.') + tb('griff', 'Greifen', !own || h.griff || S.ts.griff || S.ts.griffZurueck || !top, null, 'Schattengriff: Fenn nimmt die oberste Schattenkarte an sich und kann sie später gegen eine aufgedeckte tauschen.') + '</span>';
    } else if (id === 'tamo' && h.noten) {
      var ls = SW.lieder(h), notes = '';
      for (var ni = 0; ni < 4; ni++) { var t = h.noten[ni]; notes += '<span class="swt-note' + (t ? ' ' + t : '') + '" title="' + (t ? TONNAME[t] : 'frei') + '">' + (t ? SWArt.ton(t) : '') + '</span>'; }
      stat = own && S.ts.sang ? 'gesungen' : (ls.length ? 'Lied bereit' : '');
      body = '<span class="swt-staff" role="img" aria-label="Notenzeile: ' + (h.noten.map(function (x) { return TONNAME[x]; }).join(', ') || 'leer') + '">' + notes + '</span><span class="swt-songs">' + ['kehrreim', 'dreiklang', 'finale'].map(function (k) {
        var L = SW.LIEDER[k], ok = ls.indexOf(k) >= 0;
        return '<button type="button" class="swt-song' + (ok ? ' on' : '') + '" data-sw="singen" data-arg="' + k + '"' + (own && ok && !S.ts.sang ? '' : ' disabled') + ' title="' + esc(L.n + ' (' + L.muster + '): ' + L.x) + '">' + esc(k === 'finale' ? 'Finale' : L.n) + '</button>';
      }).join('') + '</span>';
    } else if (id === 'yara' && h.tiere) {
      var fr = own ? befehleFrei(S, h) : 0, zk = tierKosten(S, h), wn = h.wildnis[0], pl = SW.tierPlaetze(h), tiere = '';
      h.tiere.forEach(function (tt, i) { var T = SW.TIERE[tt.id]; tiere += '<button type="button" class="swt-tier" data-sw="tier" data-i="' + i + '"' + (own && fr && S.ts.licht >= befehlKosten(S) ? '' : ' disabled') + ' title="' + esc(T.n + '. ' + T.dauer + ' Befehl' + (befehlKosten(S) ? ' (' + befehlKosten(S) + ' Licht)' : '') + ': ' + T.befehl) + '"><span class="swt-tier-m">' + SWArt.tier(tt.id) + '</span><b>' + esc(T.n) + '</b></button>'; });
      for (var li = h.tiere.length; li < pl; li++) tiere += '<span class="swt-tier leer"><span class="swt-tier-m"></span><b>frei</b></span>';
      stat = own ? (fr ? (befehlKosten(S) && S.ts.licht < befehlKosten(S) ? 'Befehl: ' + befehlKosten(S) + ' Licht' : fr + (fr === 1 ? ' Befehl frei' : ' Befehle frei')) : 'Befehl gegeben') : '';
      body = '<span class="swt-tiere">' + tiere + '</span><button type="button" class="swt-wild" data-sw="zaehmen"' + (own && wn && !S.ts.zaehmen && S.ts.licht >= zk ? '' : ' disabled') + ' title="' + esc(wn ? 'Wildnis: Als Nächstes kommt ' + SW.TIERE[wn].n + '. ' + SW.TIERE[wn].dauer + ' Befehl: ' + SW.TIERE[wn].befehl : 'Die Wildnis ist leer.') + '"><span class="swt-tier-m">' + (wn ? SWArt.tier(wn) : '') + '</span><b>' + (wn ? 'Zähmen ' + zk : 'leer') + '</b></button>';
    } else if (id === 'ortwin' && SW.tabAn(S, 'ortwin')) {
      var gl = own || S.heroes[S.turn] === h ? (S.ts.glut || 0) : (h.glut || 0), sg = S.bal.schmiedeGlut || 2, mg = S.bal.meisterGlut || 4, coals = '';
      for (var ci = 1; ci <= mg; ci++) coals += '<span class="swt-coal' + (ci <= gl ? ' on' : '') + (ci === sg ? ' mark' : '') + (ci === mg ? ' mark m' : '') + '" title="' + (ci === sg ? 'ab hier: ein Stück' : (ci === mg ? 'ab hier: ein Meisterstück' : '')) + '"></span>';
      var bank = (S.geschmiedet || []).slice(-4).map(function (e) { var th = S.heroes[e.hero]; return '<span class="swt-stueck' + (e.n === U.schmiedNeu ? ' neu' : '') + '" style="--h:' + (th ? HCOL[th.id] : '#888') + '" title="' + esc(SW.CARDS[e.id].n + ' für ' + (th ? hn(th.id) : '')) + '">' + SWArt.stueck(e.id) + '</span>'; }).join('');
      stat = gl + ' Glut';
      body = '<span class="swt-esse"><span class="swt-coals" role="img" aria-label="' + gl + ' Glut">' + coals + '</span><span class="swt-esse-lbl">Stück ab ' + sg + ' · Meister ab ' + mg + '</span></span>' +
        '<span class="swt-amboss' + (gl >= sg ? ' heiss' : '') + '" title="Amboss: ' + (gl >= mg ? 'reicht für ein Meisterstück' : (gl >= sg ? 'reicht für ein Stück' : 'zu kalt')) + '">' + SWArt.anvil() + '<span class="swt-forge-ham">' + SWArt.hammer() + '</span><span class="swt-forge-sparks"><i></i><i></i><i></i><i></i></span></span>' +
        '<span class="swt-werkbank" title="Werkbank: zuletzt geschmiedet">' + (bank || '<em>noch leer</em>') + '</span>';
    } else if (id === 'nesrin' && h.adern !== undefined) {
      var am = S.bal.adernMax || 3, vials = '';
      for (var ai = 0; ai < am; ai++) vials += '<span class="swt-ader">' + SWArt.ader(ai < h.adern) + '</span>';
      stat = h.adern ? '+' + h.adern * (S.bal.opferAngriff || 2) + ' Angriff bereit' : '';
      body = '<span class="swt-adern" role="img" aria-label="' + h.adern + ' von ' + am + ' Adern gefüllt">' + vials + '</span><span class="swt-tab-btns">' + tb('ernte', 'Ernten · 1 LP', !own || S.ts.ernte || !S.orte[h.ort] || h.lp <= S.bal.ernteLp) + tb('opfer', 'Blutopfer +' + h.adern * (S.bal.opferAngriff || 2), !own || !h.adern) + '</span>';
    }
    if (!body) return '<p class="swt-sm swt-abil" title="' + esc(d.abx) + '"><b>' + esc(d.ab) + ':</b> ' + esc(d.abx) + '</p>';
    return '<div class="swt-tab tab-' + id + '"><div class="swt-tab-h"><span class="swt-lbl">' + TABNAME[id] + '</span><span class="swt-tab-st">' + esc(stat) + '</span></div><div class="swt-tab-b">' + body + '</div></div>';
  }
  /* Vorschau des Tableaus im Heldenbogen des Menüs: ein Beispielzustand, nicht bedienbar */
  var VORSCHAU = {};
  function tabVorschau(id) {
    if (VORSCHAU[id] !== undefined) return VORSCHAU[id];
    var out = '';
    try {
      var S = SW.create({ mode: 'frei', fluten: 5, heroes: [{ id: id }, { id: id === 'brakka' ? 'ilvar' : 'brakka' }] }), h = S.heroes[0];
      S.turn = 0;
      if (h.kerzen !== undefined) h.kerzen = 2;
      if (h.strasse) h.strasse = [1, 3, 6];
      if (h.noten) h.noten = ['schatz', 'zauber', 'waffe'];
      if (h.adern !== undefined) h.adern = 1;
      if (id === 'ortwin') { S.ts.glut = 2; S.geschmiedet = [{ n: 1, id: 'schmiedeklinge', hero: 1 }]; }
      var keep = U.wurfLetzt; U.wurfLetzt = null;
      var t = tableauHtml(S, h, false); U.wurfLetzt = keep;
      if (t.indexOf('swt-tab ') >= 0) out = '<div class="swt-tab-vorschau" style="--h:' + HCOL[id] + '"><span class="swt-lbl">Spielertableau</span>' + t + '<p class="swt-sm swt-dim">' + esc(TABTEXT[id]) + '</p></div>';
    } catch (e) { out = ''; }
    VORSCHAU[id] = out; return out;
  }
  /* kurze Anzeige im eingeklappten Spielerplatz */
  function tableauKurz(S, h) {
    var o = '';
    if (h.haltung) o = '<span class="swt-mct" title="Haltung">' + SW.HALTUNGEN[h.haltung].n + ' ' + (h.hStufe >= 2 ? 'II' : 'I') + '</span>';
    else if (h.kerzen !== undefined) o = '<span class="swt-mct" title="Kerzen">' + h.kerzen + ' Kerzen</span>';
    else if (h.strasse) o = '<span class="swt-mct" title="Glückssträhne">Straße ' + h.strasse.length + '/6</span>';
    else if (h.griff !== undefined) o = h.griff ? '<span class="swt-mct" title="Schattengriff">Griff: ' + esc(SW.shadowTitle(h.griff)) + '</span>' : '';
    else if (h.noten) o = '<span class="swt-mct notes" title="Notenzeile">' + h.noten.map(function (t) { return '<i class="swt-note ' + t + '">' + SWArt.ton(t) + '</i>'; }).join('') + '</span>';
    else if (h.tiere) o = '<span class="swt-mct tiere" title="Gefährten">' + h.tiere.map(function (t) { return '<i>' + SWArt.tier(t.id) + '</i>'; }).join('') + '</span>';
    else if (h.adern) o = '<span class="swt-mct" title="Adern">' + h.adern + ' Adern</span>';
    return o;
  }
  function matHtml(S, enter) {
    var h = S.heroes[S.turn], d = SW.HEROES[h.id], blocked = blockedOf(S), n = h.hand.length, T = isT(), bot = botTurn(S);
    var hand = h.hand.map(function (c, i) {
      var mid = (n - 1) / 2, off = i - mid;
      var bon = SW.comboAktiv(S, c.d);
      return cardHtml(c.d, { cls: 'hc' + (bon ? ' bonus-on' : '') + (enter ? (T ? ' dealT' : ' deal') : ''), style: '--r:' + (off * 3).toFixed(1) + 'deg;--y:' + (Math.abs(off) * Math.abs(off) * 3).toFixed(1) + 'px;--i:' + i + ';--lx:' + ((n - i) * 50 + 90) + 'px;--dx:' + ((i + 1) * 50 + 90) + 'px;z-index:' + (i + 1), attrs: 'data-sw="play" data-u="' + c.u + '"' + (blocked ? ' disabled' : '') + ' aria-label="' + esc(SW.CARDS[c.d].n + ' spielen: ' + SW.cardText(c.d)) + '"' });
    }).join('');
    var played = S.ts.played.map(function (c) { return '<span class="swt-chip" style="--g:' + (GCOL[SW.CARDS[c.d].g] || '#8A7C63') + '">' + esc(SW.CARDS[c.d].n) + '</span>'; }).join('');
    var arts = h.arts.map(function (c) { return '<span class="swt-chip art" style="--g:' + GCOL[SW.CARDS[c.d].g] + '" title="' + esc(SW.cardText(c.d)) + '">◆ ' + esc(SW.CARDS[c.d].n) + '</span>'; }).join('');
    if (T) { played = S.ts.played.map(function (c) { return miniCard(c, 'played'); }).join(''); arts = h.arts.map(function (c) { return miniCard(c, 'art'); }).join(''); }
    var top = h.discard[h.discard.length - 1];
    var pilesT = T ? '<div class="swt-piles t">' + stackHtml({ cls: 'deck', n: h.deck.length, art: SWArt.backTall('held'), label: 'Stapel', title: 'Nachziehstapel: ' + h.deck.length + (h.deck.length === 1 ? ' Karte' : ' Karten') }) +
      stackHtml({ cls: 'ablage', n: h.discard.length, art: top ? miniCard(top, 'face') : '', label: 'Ablage', title: 'Ablagestapel: ' + h.discard.length + (h.discard.length === 1 ? ' Karte' : ' Karten') + (top ? ', oben ' + SW.CARDS[top.d].n : '') }) + '</div>' : '';
    var rate = SW.bannRate(S);
    var btn = function (act, label, dis, cls) { return '<button class="btn small swt-btn ' + (cls || '') + '" data-sw="' + act + '"' + (dis ? ' disabled' : '') + '>' + label + '</button>'; };
    var canHeal = S.ts.licht >= 1 && S.heroes.some(function (x) { return x.ort === h.ort && x.lp < x.max; });
    var actions = '';
    if (h.hand.some(function (c) { return SW.CARDS[c.d].t === 'schatz'; })) actions += btn('treasures', 'Schätze spielen', blocked);
    var schweigen = SW.linger(S, 'schweigen'), blockade = SW.linger(S, 'blockade');
    var bannOk = SW.bannErlaubt(S);
    if (bannOk) actions += btn('bannen', schweigen ? 'Bannen (Schweigegelübde)' : 'Bannen ' + rate + ' Licht → 1 Angriff', blocked || schweigen || S.ts.licht < rate);
    actions += btn('move', blockade ? 'Ort wechseln (Schwarzes Segel)' : (S.ts.freeMove ? 'Ort wechseln (frei)' : 'Ort wechseln'), blocked || blockade || (S.ts.moved && !S.ts.freeMove) || (!S.ts.freeMove && !n), 'quiet');
    if (SW.segenFaktor(S, 'hafen') > S.ts.hafen && n) actions += btn('hafen', 'Tausch (Tintagel)', blocked, 'quiet');
    if (h.id === 'fenn' && h.griff === undefined && !S.ts.fennBlick) actions += btn('blick', 'Schattenblick', blocked, 'quiet');
    var ilvK = S.heroes.filter(function (x) { return x.id === 'ilvar' && x.kerzen > 0; })[0];
    if (ilvK && !S.ts.kerze) actions += btn('kerze', 'Ilvars Kerze nehmen (' + ilvK.kerzen + ')', blocked, 'quiet');
    if (h.id === 'mirela' && SW.up(h, 0, 3) && !h.once.kasse) actions += btn('kasse', 'Kriegskasse +6', blocked, 'quiet');
    if (h.id === 'mirela' && SW.up(h, 1, 2) && !S.ts.feilsch) actions += btn('feilsch', 'Auslage tauschen', blocked || !S.auslage.length, 'quiet');
    var others = S.heroes.length > 1;
    if (h.id === 'tamo') { if (others && !S.ts.lied) actions += btn('lied', 'Heldenlied', blocked, 'quiet'); if (SW.up(h, 0, 3) && !h.once.epos) actions += btn('epos', 'Heldenepos', blocked, 'quiet'); }
    if (h.id === 'yara') {
      var prey = (S.schergen || []).filter(function (m) { return m.o === h.ort || SW.nachbarn(h.ort).indexOf(m.o) >= 0; }).length;
      if (SW.up(h, 0, 3) && hasArt(h, 'wolf') && !S.ts.rudel) actions += btn('rudel', 'Rudelruf', blocked || !prey, 'quiet');
      if (SW.up(h, 1, 3) && !h.once.waldsegen) actions += btn('waldsegen', 'Waldsegen', blocked, 'quiet');
    }
    if (h.id === 'ortwin' && !S.ts.bau) { var bk2 = SW.up(h, 0, 1) ? S.bal.bollwerk - 1 : S.bal.bollwerk; actions += btn('bau', 'Bollwerk ' + bk2 + ' Gold', blocked || S.ts.gold < bk2); }
    if (h.id === 'nesrin') { if (!S.ts.blut) actions += btn('blutpreis', 'Blutpreis 2 LP', blocked || h.lp <= S.bal.blutpreis); if (SW.up(h, 1, 3) && !h.once.blutmond) actions += btn('blutmond', 'Blutmond ×2', blocked || !S.ts.angriff, 'quiet'); }
    if (hasArt(h, 'harfe') && !S.ts.harfe) actions += btn('harfe', 'Nebelharfe', blocked, 'quiet');
    var makel = h.hand.filter(function (c) { return c.d === 'makel'; }).length, hex = h.id === 'nesrin' && SW.up(h, 0, 3);
    if (makel) actions += btn('tilgen', 'Makel tilgen (' + (hex ? '1 LP' : S.bal.tilgen + ' Licht') + ')', blocked || (hex ? h.lp <= 1 : S.ts.licht < S.bal.tilgen));
    if (S.verwuestet && S.verwuestet[h.ort]) actions += btn('aufbau', 'Wiederaufbau ' + S.bal.aufbau + ' Gold', blocked || S.ts.gold < S.bal.aufbau);
    var minHere = (S.schergen || []).filter(function (m) { return m.o === h.ort; }).length;
    if (minHere) actions += btn('schergen', '⚔ Scherge ' + SW.ORTAN[h.ort], blocked || S.ts.angriff < 1);
    if (canHeal) actions += btn('healpick', 'Heilen 1 Licht → 1 LP', blocked || SW.curse(S, 'aebtissin'), 'quiet');
    S.heroes.forEach(function (x, i) {
      if (i !== S.turn && x.id === 'fenn' && SW.up(x, 0, 2) && !S.ts.fennBlick) actions += '<button class="btn small swt-btn quiet" data-sw="blick2" data-i="' + i + '"' + (blocked ? ' disabled' : '') + '>Fenns Schattenblick</button>';
    });
    var start = S.ts.start || {}, bonus = [];
    if (start.gold) bonus.push('+' + start.gold + ' Gold'); if (start.licht) bonus.push('+' + start.licht + ' Licht'); if (start.angriff) bonus.push('+' + start.angriff + ' Angriff');
    var gk = { klinge: 'atk', licht: 'light', muenze: 'gold' }[d.g] || '';
    var glut = (h.id === 'ortwin' && SW.tabAn(S, 'ortwin')) || S.ts.glut > 0, tabOn = tableauHtml(S, h, false).indexOf('swt-tab ') >= 0;
    var res = '<div class="gold"><b>' + S.ts.gold + '</b><span>Gold</span></div><div class="atk"><b>' + S.ts.angriff + '</b><span>Angriff</span></div><div class="light"><b>' + S.ts.licht + '</b><span>Licht</span></div>' +
      (glut ? '<div class="glut' + ((S.ts.glut || 0) >= (S.bal.schmiedeGlut || 2) ? ' heiss' : '') + '" title="Glut: Der Amboss schmiedet mit ' + (S.bal.schmiedeGlut || 2) + ' Glut ein Stück, mit ' + (S.bal.meisterGlut || 4) + ' ein Meisterstück. Verfällt am Zugende."><b>' + (S.ts.glut || 0) + '</b><span>Glut</span></div>' : '');
    var resOpen = '<div class="gold"><b>' + S.ts.gold + '</b><span>Gold</span></div><div class="atk"><b>' + S.ts.angriff + '</b><span>Angriff</span></div><div class="light"><b>' + S.ts.licht + '</b><span>Licht</span></div>';
    var endBtn = '<button class="btn swt-btn primary" data-sw="end"' + (blocked ? ' disabled' : '') + '>Zug beenden</button>';
    var open = '<div class="swt-mat-open">' +
      '<button type="button" class="swt-drawer-handle" data-sw="drawer" aria-expanded="true" title="Taste H">▼ Brett vergrößern</button>' +
      '<div class="swt-herocard' + (tabOn ? ' mit-tab' : '') + '">' + portrait('hero', h.id, 'hero') + '<div class="swt-hc-body"><h2>' + esc(d.n) + '<button type="button" class="swt-info" data-sw="heldinfo" data-i="' + S.turn + '" aria-label="Heldenbogen von ' + esc(d.n) + '" title="Heldenbogen">i</button></h2><span class="swt-htitle">' + esc(d.titel) + ' · ' + SW.ORTAN[h.ort] + '</span>' +
      lpBar(h.lp, h.max, HCOL[h.id]) + '<span class="swt-sm">' + h.lp + ' / ' + h.max + ' LP' + (h.shield ? ' · Schild ' + h.shield : '') + '</span></div>' +
      tableauHtml(S, h, !blocked) +
      '<div class="swt-res' + (glut && !tabOn ? ' g4' : '') + '" data-focus="' + gk + '">' + (tabOn ? resOpen : res) + '</div>' +
      (bonus.length ? '<div class="swt-dim swt-sm swt-bonus">Segen: ' + bonus.join(', ') + '</div>' : '') +
      (T ? '' : '<div class="swt-piles"><span class="swt-pile" title="Nachziehstapel">' + SWArt.back('markt') + '<b>' + h.deck.length + '</b> Stapel</span><span class="swt-pile" title="Ablagestapel">' + SWArt.back('markt') + '<b>' + h.discard.length + '</b> Ablage</span></div>') + '</div>' +
      '<div class="swt-handzone">' + pilesT +
      (T ? '<div class="swt-played t" style="--pn:' + Math.max(1, S.ts.played.length + h.arts.length) + '">' + played + (arts && played ? '<span class="swt-played-sep"></span>' : '') + arts + '</div>' : '') +
      '<div class="swt-hand" style="--n:' + Math.max(1, n) + '">' + (hand || '<p class="swt-dim">Keine Karten mehr auf der Hand.</p>') + '</div>' +
      (T ? '' : '<div class="swt-played">' + (played ? '<span class="swt-lbl">Gespielt</span>' + played : '') + (arts ? '<span class="swt-lbl">Artefakte</span>' + arts : '') + '</div>') + '</div>' +
      (bot ? botPanel(S, d) : '<div class="swt-actcol">' + forderHtml(S) + '<div class="swt-actions">' + actions + '</div>' +
      (S.ts.discount ? '<p class="swt-dim swt-sm">Nächster Kauf −' + S.ts.discount + ' Gold.</p>' : '') +
      '<div class="swt-endrow"><button class="btn small swt-btn quiet swt-undo" data-sw="undo" aria-label="Rückgängig" title="Rückgängig"' + (U.hist.length ? '' : ' disabled') + '>↶</button>' + endBtn + '</div></div>') + '</div>';
    var quick = '';
    if (bannOk && S.ts.licht >= rate && !schweigen) quick += btn('bannen', 'Bannen ' + rate + '→1', blocked, 'quiet');
    if (minHere && S.ts.angriff > 0) quick += btn('schergen', '⚔ Scherge', blocked);
    if (canHeal) quick += btn('healpick', 'Heilen', blocked || SW.curse(S, 'aebtissin'), 'quiet');
    var closed = '<div class="swt-mat-closed">' + portrait('hero', h.id, 'mini') +
      '<span class="swt-mc-who"><b>' + esc(d.n) + '</b><span class="swt-dim swt-sm">' + h.lp + '/' + h.max + ' LP · ' + SW.ORTAN[h.ort] + '</span>' + lpBar(h.lp, h.max, HCOL[h.id]) + '</span>' +
      '<span class="swt-mc-res" data-focus="' + gk + '">' + res + '</span>' + tableauKurz(S, h) + '<span class="grow"></span>' + (bot ? '<span class="swt-botline"><span class="swt-botdot"></span>' + esc(U.botMsg || d.n + ' überlegt …') + '</span><button class="btn small swt-btn" data-sw="bottake">Selbst spielen</button>' : quick) +
      '<button class="btn swt-btn swt-handbtn" data-sw="drawer" aria-expanded="false" title="Taste H">▲ Handkarten <b>' + n + '</b></button>' + (bot ? '' : endBtn) + '</div>';
    var state = U.drawerShown === null ? (U.drawer ? 'open' : 'closed') : (U.drawerShown ? 'open' : 'closed');
    return '<section class="swt-mat mat ' + state + (enter ? ' enter' : '') + (bot ? ' bot' : '') + '" data-hero="' + h.id + '" style="--h:' + HCOL[h.id] + '" aria-label="Spielerplatz von ' + esc(d.n) + '">' +
      '<span class="swt-mat-mark" aria-hidden="true">' + SWArt.hero(h.id) + '</span>' + open + closed + '</section>';
  }
  /* Schattenphase: schmale Leiste mit den Karten der Phase, das Brett bekommt den meisten Platz */
  function shadowBar(S, enter) {
    var evs = S.events.filter(function (e) { return e.n > S.phaseStart && e.idx; });
    var total = Math.max(S.shadowTotal, evs.length + S.shadowLeft), slots = '';
    for (var i = 0; i < total; i++) {
      var e = evs[i];
      if (e) slots += '<div class="swt-slot k-' + e.kind + (i === evs.length - 1 ? ' last' : '') + '"><span class="swt-slot-art">' + SWArt.shadow(e.art) + '</span><span class="swt-slot-txt"><span class="swt-slot-lbl">' + esc(e.label) + '</span><b>' + esc(e.name) + '</b></span></div>';
      else slots += '<div class="swt-slot back' + (i === evs.length ? ' next' : '') + '"><span class="swt-slot-art">' + SWArt.back('schatten') + '</span><span class="swt-slot-txt"><span class="swt-slot-lbl">Karte ' + (i + 1) + '</span><b>verdeckt</b></span></div>';
    }
    if (!S.over) {
      var uhr = SW.uhrTakt(S), pv = [], pa = null, last = S.lastTurn === S.heroes.length - 1;
      if (last && !S.zwischen && SW.uhrFaellig(S) && !S.phaseFlags.runde && S.stufeIdx < S.bal.stufen.length - 1) { pv.push('Schattenuhr schlägt'); pa = { t: 'uhr', n: uhr, step: uhr }; }
      if (!S.zwischen && (S.schergen || []).length && !S.phaseFlags.schergen && (S.bal.schergenTakt === 'phase' || last)) { pv.push('Schergen wüten'); pa = pa || { t: 'scherge', v: S.schergen[0].v, o: S.schergen[0].o }; }
      if (pv.length) slots += '<div class="swt-slot back preview" title="Passiert am Ende dieser Runde: ' + esc(pv.join(', ')) + '"><span class="swt-slot-art">' + SWArt.shadow(pa) + '</span><span class="swt-slot-txt"><span class="swt-slot-lbl">Am Ende der Phase</span><b>' + esc(pv.join(' · ')) + '</b></span></div>';
    }
    var nx = S.heroes[(S.turn + 1) % S.heroes.length], nd = SW.HEROES[nx.id];
    return '<section class="swt-mat shadow' + (enter ? ' enter' : '') + '" style="--h:' + HCOL[nx.id] + '" aria-label="Schattenphase">' +
      '<div class="swt-sb-info"><span class="swt-lbl">' + (S.zwischen ? 'Zwischenspiel · Akt ' + ROM[S.akt] : 'Schattenphase · Runde ' + S.round + (S.lastTurn === S.heroes.length - 1 ? ' · Rundenende' : '')) + '</span><b>' + (S.zwischen ? 'Die Wacht rastet' : 'Die Schatten regen sich') + '</b><span class="swt-dim swt-sm">Stufe ' + SW.stufe(S) + ' · ' + (S.shadowLeft ? 'noch ' + S.shadowLeft + ' verdeckt' : 'alle aufgedeckt') + '</span></div>' +
      '<div class="swt-slots">' + slots + '</div>' +
      (S.over ? '' : '<div class="swt-nexthero">' + portrait('hero', nx.id, 'mini') + '<span class="grow"><span class="swt-lbl">Als Nächstes</span><b>' + esc(nd.n) + '</b><span class="swt-dim swt-sm">' + nx.lp + '/' + nx.max + ' LP · ' + SW.ORTAN[nx.ort] + '</span></span></div>') + '</section>';
  }
  function turnBanner(S, first) {
    var h = S.heroes[S.turn], d = SW.HEROES[h.id];
    return '<div class="swt-turnban" style="--h:' + HCOL[h.id] + '" role="status"><div class="swt-tb-band"><span class="swt-tb-port">' + SWArt.hero(h.id) + '</span><span class="swt-tb-txt"><span class="swt-tb-lbl">' + (first ? 'Die Wacht beginnt · Runde ' + S.round : 'Runde ' + S.round) + '</span><b>' + esc(d.n) + '</b><span class="swt-tb-sub">' + esc(d.titel) + (h.bot ? ' (Bot)' : '') + ' ist am Zug · steht ' + SW.ORTAN[h.ort] + ' · ' + h.lp + '/' + h.max + ' LP</span></span></div></div>';
  }
  function topBar(S) {
    var pips = ''; for (var i = 0; i < S.bal.verzMax; i++) pips += '<i class="' + (i < S.verz ? 'on' : '') + '"></i>';
    return '<div class="swt-top"><button class="btn small swt-btn quiet" data-sw="menu">← Menü</button><strong class="swt-mode">' + esc(modeName(S)) + '</strong><span class="swt-stat"><span class="swt-lbl">Runde</span><b>' + S.round + '</b></span>' +
      '<span class="swt-meter" title="Bei ' + S.bal.verzMax + ' verliert ihr"><span class="swt-lbl">Verzweiflung ' + S.verz + '/' + S.bal.verzMax + '</span><span class="swt-pips">' + pips + '</span></span>' +
      (S.akte ? '<span class="swt-stat" title="' + esc(S.akte[S.akt].t) + '"><span class="swt-lbl">Akt</span><b>' + ROM[S.akt] + '<small> / ' + ROM[S.akte.length - 1] + '</small></b></span>' : '') + '<span class="swt-stat"><span class="swt-lbl">Schattenstufe</span><b>' + SW.stufe(S) + '</b></span>' + (S.flutenTotal ? '<span class="swt-stat"><span class="swt-lbl">Fluten</span><b>' + S.fluten + '/' + S.flutenTotal + '</b></span>' : '') +
      wirktHtml(S) + '<span style="flex:1"></span>' + lookSwitch() + ((S.auftraege || []).length ? '<button class="btn small swt-btn quiet swt-qbtn" data-sw="quests">Aufträge <b>' + S.auftraege.filter(function (q) { return q.done; }).length + '/' + S.auftraege.length + '</b></button>' : '') + '<button class="btn small swt-btn quiet" data-sw="log">Chronik</button></div>';
  }
  /* Nachwirkungen der Schattenkarten, solange sie gelten */
  function wirkt(S) {
    var out = [], L = function (k) { return SW.linger(S, k); };
    if (L('nebel')) out.push(['Nebelschleier', 'Alle Ortssegen sind bis zum Ende des nächsten Heldenzugs erloschen.']);
    if (L('hexenkreis')) out.push(['Hexenkreis', 'In Brocéliande, Tintagel und Glastonbury lässt sich keine Verderbnis beseitigen.']);
    if (L('schweigen')) out.push(['Schweigegelübde', 'Niemand kann Licht bannen.']);
    if (L('goldfieber')) out.push(['Goldfieber', 'Jeder Kauf kostet den Käufer 1 LP.']);
    if (L('blockade')) out.push(['Schwarzes Segel', 'Kein Held kann den Ort wechseln.']);
    if (S.extraShadow) out.push(['Eine Karte mehr', 'Die nächste Schattenphase deckt ' + S.extraShadow + (S.extraShadow === 1 ? ' Karte' : ' Karten') + ' mehr auf.']);
    if (S.forderung) { var kr = S.villains.filter(function (v) { return v.id === 'kettenritter' && v.alive; })[0]; if (kr) out.push(['Forderung', hn(S.heroes[S.forderung.hero].id) + ' muss in seinem Zug den Kettenritter angreifen, sonst verliert er am Zugende 3 LP.']); }
    return out;
  }
  function wirktHtml(S) {
    var w = wirkt(S); if (!w.length) return '';
    return '<span class="swt-wirkt"><span class="swt-lbl">Wirkt gerade</span><span class="swt-wchips">' + w.map(function (x) { return '<span class="swt-wchip" title="' + esc(x[1]) + '">' + esc(x[0]) + '</span>'; }).join('') + '</span></span>';
  }
  function forderHtml(S) {
    if (!S.forderung || S.forderung.hero !== S.turn || (S.ts.hit && S.ts.hit.kettenritter)) return '';
    if (!S.villains.some(function (v) { return v.id === 'kettenritter' && v.alive; })) return '';
    return '<p class="swt-forder">Forderung des Kettenritters: Greife ihn in diesem Zug an, sonst verlierst du am Zugende 3 LP.</p>';
  }
  function lookSwitch() {
    var on = isT();
    return '<button type="button" class="swt-look" data-sw="look" role="switch" aria-checked="' + on + '" aria-label="Analoge Tischansicht" title="Darstellung umschalten: digital oder als Spieltisch (Taste T)"><span class="swt-look-l" aria-hidden="true">Digital</span><span class="swt-look-tr" aria-hidden="true"><i></i></span><span class="swt-look-r" aria-hidden="true">Tisch</span></button>';
  }
  function questSheet() {
    var S = U.S;
    swSheet('<h2>Aufträge</h2><ul class="swt-quests">' + S.auftraege.map(function (q) {
      var d = SW.AUFTRAEGE[q.id], st = S.stats || { kills: 0, purged: 0 }, prog = '';
      if (d.typ === 'schergen') prog = Math.min(st.kills, d.ziel) + ' von ' + d.ziel + ' Schergen';
      var zl = (S.akte && d.zielAkt) || d.ziel;
      if (d.typ === 'rein') prog = Math.min(st.purged, zl) + ' von ' + zl + ' Verderbnis';
      if (d.typ === 'bis') prog = 'Jetzt Runde ' + S.round + ' von ' + d.runde;
      var state = q.done ? '<span class="swt-tag good">erfüllt</span>' : (q.failed ? '<span class="swt-tag bad">verfehlt</span>' : '<span class="swt-tag">offen</span>');
      return '<li class="' + (q.done ? 'done' : (q.failed ? 'failed' : '')) + '"><span class="grow"><b>' + esc(d.n) + '</b><span class="swt-sm">' + esc(SW.auftragText(S, q.id)) + '</span>' + (prog && !q.done && !q.failed ? '<span class="swt-dim swt-sm">' + esc(prog) + '</span>' : '') +
        '<span class="swt-dim swt-sm">Belohnung: ' + esc(SW.LOHN[d.lohn]) + ' +1 Erfahrung' + (d.relikt ? ' · Relikt ' + esc(SW.CARDS[d.relikt].n) + ((U.profile.relikte || []).indexOf(d.relikt) >= 0 ? ' (schon gefunden)' : '') : '') + '</span></span>' + state + '</li>';
    }).join('') + '</ul><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Schließen</button></div>');
  }
  function setDrawer(open) {
    U.drawer = open; U.drawerShown = open;
    var m = root && root.querySelector('.swt-mat.mat'); if (!m) return;
    m.classList.toggle('open', open); m.classList.toggle('closed', !open);
  }
  function renderGame() {
    var S = U.S; if (!S) return;
    SWArt.ensureDefs();
    var shadow = S.phase === 'schatten', key = shadow ? 's' + S.phaseStart : 'h' + S.round + ':' + S.turn;
    var enter = key !== U.matKey, banner = enter && !shadow && !S.over, first = U.matKey === null;
    if (enter && !shadow) { U.drawer = true; U.drawerShown = null; U.botMsg = ''; U.botFail = 0; }
    U.matKey = key;
    var T = isT(), lookFx = U.lookFx; U.lookFx = false;
    document.body.classList.toggle('sw-tisch', T); if (T) ensureTextures();
    root.innerHTML = '<section class="swt swt-game' + (T ? ' tisch' : '') + (lookFx && !calm() ? ' look-in' : '') + '">' + topBar(S) +
      '<div class="swt-vilbar" aria-label="Bösewichte">' + villainBar(S) + '</div>' +
      '<div class="swt-boardwrap">' + boardHtml(S) + (function () { var va = !isT() && vorahnung(S); return va ? '<div class="swt-vorahnung" title="' + esc('Fenns Vorahnung: ' + va.name + '. ' + va.effect) + '"><span class="swt-va-art">' + SWArt.shadow(va.art) + '</span><span><span class="swt-lbl">Vorahnung</span><b>' + esc(va.name) + '</b></span></div>' : ''; })() + '</div>' +
      '<div class="swt-marketcol">' + marketHtml(S) + '</div>' + (shadow ? shadowBar(S, enter) : matHtml(S, enter)) +
      (banner ? turnBanner(S, first && S.round === 1 && S.turn === 0) : '') + '</section>';
    if (U.tut) setTimeout(tutCheck, 0);
    if (!shadow) {
      if (U.drawerShown === null || calm()) U.drawerShown = U.drawer;
      if (U.drawerShown !== U.drawer) requestAnimationFrame(function () { requestAnimationFrame(function () { setDrawer(U.drawer); }); });
      else U.drawerShown = U.drawer;
    }
    if (T && fxOn()) tischAfterRender(S, enter, shadow);
    if (lookFx) setTimeout(function () { var g = root.querySelector('.swt-game.look-in'); if (g) g.classList.remove('look-in'); }, 1100);
    if (banner) { clearTimeout(U.banT); U.banT = setTimeout(function () { var b = root.querySelector('.swt-turnban'); if (b) b.remove(); }, calm() ? 1500 : 2100); }
  }
  function endTurn() {
    var m = root.querySelector('.swt-mat.mat');
    var go = function () { U.lock = false; if (!C.isOpen() || U.view !== 'game' || !U.S) return; if (!act({ t: 'end' })) renderGame(); };
    if (!m || calm()) { go(); return; }
    U.lock = true; m.classList.remove('enter'); m.classList.add('leaving');
    var sw = isT() ? sweepT(m) : 0;
    setTimeout(go, sw ? sw + 60 : 480);
  }
  function healSheet() {
    var S = U.S, h = S.heroes[S.turn];
    var any = function () { return U.S.phase === 'held' && U.S.ts.licht >= 1 && U.S.heroes.some(function (x) { return x.ort === U.S.heroes[U.S.turn].ort && x.lp < x.max; }); };
    swSheet('<h2>Heilen</h2><p>1 Licht heilt 1 LP bei einem Helden ' + SW.ORTAN[h.ort] + '. Du hast noch ' + S.ts.licht + ' Licht.</p><div class="swt-choices">' +
      S.heroes.map(function (x, i) { if (x.ort !== h.ort) return ''; return '<button class="swt-choice" data-s="h' + i + '"' + (x.lp >= x.max ? ' disabled' : '') + '>' + portrait('hero', x.id, 'tiny') + '<span><b>' + esc(hn(x.id)) + (i === S.turn ? ' (du)' : '') + '</b><br><span class="swt-dim">' + x.lp + ' / ' + x.max + ' LP</span></span></button>'; }).join('') +
      '</div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Fertig</button></div>', function (a) {
        if (a[0] !== 'h') return;
        if (act({ t: 'heal', i: Number(a.slice(1)) })) setTimeout(function () { if (any() && !document.querySelector('.sw-sheet')) healSheet(); }, 0);
      });
  }

  /* ---------------- Ereignisse & Auswahl ---------------- */
  function eventCard(e, footer, extraCls) {
    var art = SWArt.shadow(e.art), tall = e.art && e.art.t === 'villain';
    return '<div class="swt-ev ' + (extraCls || '') + ' k-' + e.kind + '"><div class="swt-ev-label">' + esc(e.label) + (e.idx && e.kind !== 'schergen' && e.kind !== 'uhr' && e.kind !== 'akt' ? ' · Karte ' + e.idx : '') + '</div><h2>' + esc(e.name) + '</h2>' +
      '<div class="swt-ev-art' + (tall ? ' tall' : '') + '">' + art + (e.wurf ? '<span class="sw-wurf-die ev" data-w="' + e.wurf.w + '">' + SWArt.dieSvg(e.wurf.w, true) + '</span>' : '') + '</div>' +
      (e.wurf ? '<p class="swt-ev-eff">' + esc(e.effect.split(' Würfle:')[0]) + '</p>' + wurfTab(e.wurf.tab, e.wurf.stufe) : '<p class="swt-ev-eff">' + esc(e.effect) + '</p>') + (e.fl ? '<p class="swt-fl">' + esc(e.fl) + '</p>' : '') +
      (e.res && e.res.length ? '<ul class="swt-ev-res">' + e.res.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' : '') + footer + '</div>';
  }
  /* Zwischen zwei Akten: Erzählung, Rast der Wacht, wer jetzt ins Tal kommt */
  function aktCard(S, e) {
    var A = S.akte[S.akt], ids = A.v.concat(A.boss && SW.bossId(S) ? [SW.bossId(S)] : []);
    var vs = ids.map(function (id) {
      var v = S.villains.filter(function (x) { return x.id === id; })[0], d = SW.VILLAINS[id], back = S.akte.slice(0, S.akt).some(function (a) { return a.v.indexOf(id) >= 0; });
      return '<li>' + portrait('villain', id, 'tiny') + '<span><b>' + esc(d.n) + '</b><span class="swt-dim swt-sm">' + (back ? 'kehrt zurück' : 'neu in Logres') + (v ? ' · ' + v.max + ' LP' : '') + (d.boss ? ' · unverwundbar, bis die anderen fallen' : '') + '</span></span></li>';
    }).join('');
    var last = S.akt === S.akte.length - 1;
    return '<div class="swt-ev flip k-akt swt-akt"><div class="swt-ev-label">' + esc(e.label) + (last ? ' · Finale' : '') + '</div><h2>' + esc(e.name) + '</h2>' +
      '<div class="swt-ev-art">' + SWArt.shadow({ t: 'akt' }) + '</div><p class="swt-fl big">' + esc(e.effect) + '</p>' +
      '<div class="swt-akt-cols"><div><span class="swt-lbl">Rast der Wacht</span><ul class="swt-ev-res">' + (e.res || []).filter(function (r) { return !/kehrt zurück|erscheint|wartet hinter/.test(r); }).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') +
      '<li>Am Lagerfeuer darf jeder Held 1 Karte dauerhaft aus seinem Deck entfernen.</li></ul></div>' +
      '<div><span class="swt-lbl">' + (last ? 'Der letzte Akt' : 'Jetzt in Logres') + '</span><ul class="swt-akt-vs">' + vs + '</ul>' + (last ? '<p class="swt-sm swt-dim">In diesem Akt werden die Bösewichte endgültig besiegt und lassen ihre Beute zurück.</p>' : '<p class="swt-sm swt-dim">Wer in diesem Akt auf 0 LP fällt, flieht und kehrt im letzten Akt zurück.</p>') + '</div></div>' +
      '<div class="swt-ev-foot"><button class="btn swt-btn primary" data-s="seen">Am Lagerfeuer rasten</button></div></div>';
  }
  function showNext() {
    var S = U.S; if (!S || U.view !== 'game') return;
    if (document.querySelector('.sw-sheet')) return;
    var fresh = S.events.filter(function (e) { return e.n > U.seen; });
    var nextHero = S.over ? '' : hn(S.heroes[(S.turn + 1) % S.heroes.length].id);
    if (fresh.length && fresh[0].kind === 'akt') {
      var ea = fresh[0];
      swSheet(aktCard(S, ea), function () { U.seen = ea.n; setTimeout(showNext, 0); }, true, 'swt-evsheet');
      return;
    }
    if (fresh.length) {
      var e = fresh[0], more = fresh.length > 1, foot;
      if (more) foot = '<div class="swt-ev-foot"><button class="btn swt-btn primary" data-s="seen">Weiter</button></div>';
      else if (S.over) foot = '<div class="swt-ev-foot"><button class="btn swt-btn primary" data-s="seen">Weiter</button></div>';
      else if (S.phase === 'schatten' && S.shadowLeft > 0) foot = '<div class="swt-ev-foot"><span class="swt-dim">Noch ' + S.shadowLeft + (S.shadowLeft === 1 ? ' Karte' : ' Karten') + '</span><button class="btn swt-btn primary" data-s="reveal">Nächste Schattenkarte aufdecken</button></div>';
      else if (S.phase === 'schatten') foot = '<div class="swt-ev-foot"><button class="btn swt-btn quiet" data-s="overview">Übersicht</button><button class="btn swt-btn primary" data-s="next">Weiter: ' + esc(nextHero) + ' ist dran</button></div>';
      else foot = '<div class="swt-ev-foot"><button class="btn swt-btn primary" data-s="seen">Weiter</button></div>';
      var evEl = swSheet(eventCard(e, foot, 'flip'), function (a) {
        U.seen = e.n;
        if (a === 'reveal') { act({ t: 'reveal' }); return; }
        if (a === 'next') { act({ t: 'next' }); return; }
        if (a === 'overview') { setTimeout(showOverview, 0); return; }
        setTimeout(showNext, 0);
      }, true, 'swt-evsheet');
      if (e.wurf) { var hitLi = evEl.querySelector('.sw-wurf-tab li.hit'); if (hitLi && !calm()) hitLi.classList.remove('hit'); rollDie(evEl.querySelector('.sw-wurf-die.ev'), e.wurf.w, true, function () { if (hitLi) hitLi.classList.add('hit'); }); }
      return;
    }
    if (S.pendingQ.length && !S.over) { if (humanPending(S, S.pendingQ[0])) showPending(S.pendingQ[0]); else scheduleBot(); return; }
    if (S.phase === 'schatten' && !S.over) {
      if (S.shadowLeft > 0) {
        swSheet('<div class="swt-ev back"><div class="swt-ev-label">Schattenphase</div><h2>' + S.shadowLeft + (S.shadowLeft === 1 ? ' Schattenkarte wird' : ' Schattenkarten werden') + ' aufgedeckt</h2><div class="swt-ev-art">' + SWArt.back('schatten') + '</div><p class="swt-ev-eff">Die Schattenstufe steht auf ' + SW.stufe(S) + '. Deckt die Karten nacheinander auf.</p><div class="swt-ev-foot"><button class="btn swt-btn primary" data-s="reveal">Erste Karte aufdecken</button></div></div>', function (a) { if (a === 'reveal') act({ t: 'reveal' }); }, true, 'swt-evsheet');
      } else showOverview();
      return;
    }
    if (S.over && !U.overDone) { finishGame(); return; }
    scheduleBot();
  }
  function showOverview() {
    var S = U.S, list = S.events.filter(function (e) { return e.n > S.phaseStart; });
    var nextHero = S.over ? '' : hn(S.heroes[(S.turn + 1) % S.heroes.length].id);
    swSheet('<div class="swt-ov"><h2>' + (S.zwischen ? 'Rast zwischen den Akten' : 'Übersicht der Schattenphase') + '</h2><ol class="swt-ov-list">' + list.map(function (e) {
      return '<li><span class="swt-ov-art">' + SWArt.shadow(e.art) + '</span><span><span class="swt-ev-label">' + esc(e.label) + '</span><strong>' + esc(e.name) + '</strong><span class="swt-dim swt-sm">' + esc(e.res.join(' ')) + '</span></span></li>';
    }).join('') + '</ol><div class="swt-ev-foot">' + (S.over ? '<button class="btn swt-btn primary" data-s="ok">Weiter</button>' : '<button class="btn swt-btn primary" data-s="next">Weiter: ' + esc(nextHero) + ' ist dran</button>') + '</div></div>', function (a) {
      if (a === 'next') act({ t: 'next' }); else setTimeout(showNext, 0);
    }, true, 'swt-evsheet');
  }
  function showPending(p) {
    var S = U.S, h = S.heroes[S.turn];
    var answer = function (v) { act({ t: 'resolve', value: v }); };
    if (p.type === 'hero') {
      swSheet('<h2>' + esc(p.card) + '</h2><p>' + (p.why === 'heal' ? 'Wer heilt ' + p.amount + ' LP?' + (SW.curse(S, 'aebtissin') ? ' Die Äbtissin verhindert jede Heilung.' : '') : (p.why === 'schild' ? 'Wen schützt das Glück? ' + p.amount + ' Schild fangen in der nächsten Schattenphase ' + p.amount + ' Schaden ab' + (p.heal ? ', dazu heilt der Held ' + p.heal + ' LP' : '') + '.' : 'Wer zieht ' + p.amount + (p.amount === 1 ? ' Karte?' : ' Karten?'))) + '</p><div class="swt-choices">' +
        S.heroes.map(function (x, i) { if (i === p.exclude) return ''; return '<button class="swt-choice" data-s="h' + i + '">' + portrait('hero', x.id, 'tiny') + '<span><b>' + esc(hn(x.id)) + '</b><br><span class="swt-dim">' + x.lp + '/' + x.max + ' LP · Hand ' + x.hand.length + '</span></span></button>'; }).join('') + '</div>', function (a) { if (a[0] === 'h') answer(Number(a.slice(1))); }, true); return;
    }
    if (p.type === 'griff') {
      var ni = SW.shadowInfo(p.card, S), gi = SW.shadowInfo(p.gehalten, S);
      var big = function (inf, lbl) { return '<div class="swt-griff-k"><span class="swt-lbl">' + lbl + '</span><span class="swt-griff-art">' + SWArt.shadow(inf.art) + '</span><b>' + esc(inf.name) + '</b><span class="swt-sm">' + esc(inf.effect) + '</span></div>'; };
      swSheet('<h2>Schattengriff</h2><p>Gerade wird eine Schattenkarte aufgedeckt. Fenn darf sie gegen die Karte tauschen, die er festhält. Die aufgedeckte wandert dann unter den Schattenstapel.</p><div class="swt-griff">' + big(ni, 'Aufgedeckt') + '<span class="swt-griff-pfeil" aria-hidden="true">⇄</span>' + big(gi, 'Fenn hält') + '</div>' +
        '<div class="swt-ev-foot"><button class="btn swt-btn quiet" data-s="nein">' + esc(ni.name) + ' wirken lassen</button><button class="btn swt-btn primary" data-s="ja">Tauschen</button></div>', function (a) { if (a === 'ja') answer(true); if (a === 'nein') answer(false); }, true); return;
    }
    if (p.type === 'schmiede') {
      var st = SW.STUECKE, k1 = st.klinge[p.meister ? 1 : 0], k2 = st.schild[p.meister ? 1 : 0], art = null;
      var stueck = function (id, a) { return cardHtml(id, { cls: 'pick swt-forge-pick' + (art === a ? ' on' : ''), attrs: 'data-s="a' + a + '" aria-pressed="' + (art === a) + '"' }); };
      var heroes = function () {
        return S.heroes.map(function (x, i) { return '<button class="swt-choice" data-s="h' + i + '"' + (art ? '' : ' disabled') + '>' + portrait('hero', x.id, 'tiny') + '<span><b>' + esc(hn(x.id)) + (i === S.turn ? ' (selbst)' : '') + '</b><br><span class="swt-dim">' + x.lp + '/' + x.max + ' LP' + (x.shield ? ' · Schild ' + x.shield : '') + '</span></span></button>'; }).join('');
      };
      var body = function () { return '<div class="swt-forge-pieces">' + stueck(k1, 'klinge') + stueck(k2, 'schild') + '</div><p class="swt-sm">' + (art ? 'Für wen schmiedet Ortwin ' + (art === 'klinge' ? 'die Klinge' : 'das Stück') + '? Es landet auf seiner Ablage.' : 'Wähle zuerst, was entsteht.') + '</p><div class="swt-choices">' + heroes() + '</div>'; };
      swSheet('<h2>' + esc(p.card) + (p.meister ? ': Meisterstück' : '') + '</h2><p>' + (p.glut || (p.meister ? 4 : 2)) + ' Glut liegen im Feuer. Ortwin schmiedet eine Waffe oder eine Rüstung, für sich oder einen Verbündeten.</p><div class="swt-forge-body">' + body() + '</div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="skip">Glut verglimmen lassen</button></div>', function (a, node) {
        if (a === 'skip') { answer(null); return; }
        if (a[0] === 'a') { art = a.slice(1); node.querySelector('.swt-forge-body').innerHTML = body(); return false; }
        if (a[0] === 'h' && art) answer({ hero: Number(a.slice(1)), art: art });
      }, true, 'swt-forgesheet'); return;
    }
    if (p.type === 'ziel') {
      var zs = SW.zielListe(S).map(function (z) {
        if (z.slice(0, 2) === 's:') { var m = (S.schergen || []).filter(function (x) { return x.id === z.slice(2); })[0], md = SW.SCHERGEN[m.v]; return '<button class="swt-choice" data-s="' + z + '">' + portrait('minion', m.v, 'tiny') + '<span><b>' + esc(md.n) + '</b><br><span class="swt-dim">' + SW.ORTAN[m.o] + ' · ' + m.lp + '/' + m.max + ' LP' + (m.lp <= p.amount ? ' · fällt' : '') + '</span></span></button>'; }
        var v = S.villains.filter(function (x) { return x.id === z.slice(2); })[0]; return '<button class="swt-choice" data-s="' + z + '">' + portrait('villain', v.id, 'tiny') + '<span><b>' + esc(SW.VILLAINS[v.id].kurz) + '</b><br><span class="swt-dim">' + v.lp + '/' + v.max + ' LP' + (v.lp <= p.amount ? ' · fällt' : '') + '</span></span></button>';
      }).join('');
      swSheet('<h2>' + esc(p.card) + '</h2><p>Wen trifft das Glück? ' + p.amount + ' Schaden an einem Ziel deiner Wahl, egal an welchem Ort.</p><div class="swt-choices">' + zs + '</div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="skip">Verzichten</button></div>', function (a) { if (a === 'skip') answer(null); else if (a.slice(0, 2) === 'v:' || a.slice(0, 2) === 's:') answer(a); }, true); return;
    }
    if (p.type === 'ort') {
      swSheet('<h2>' + (p.why === 'hymne' ? esc(p.card || 'Morgenhymne') : (p.why === 'auftrag' ? 'Belohnung des Auftrags' : 'Beute des Kettenritters')) + '</h2><p>' + (p.why === 'hymne' ? 'Von welchem Ort verschwinden ' + (p.amount || 2) + ' Verderbnis?' : 'Entferne 1 Verderbnis (noch ' + p.left + ').') + ' Du kannst auch direkt auf das Tal tippen.</p><div class="swt-choices">' +
        SW.ORTE.map(function (o) { return '<button class="swt-choice" data-s="o' + o + '"' + (S.orte[o] ? '' : ' disabled') + '><svg viewBox="0 0 60 60" width="40" height="40">' + SWArt.ort(o) + '</svg><span><b>' + SW.ORTNAME[o] + '</b><br><span class="swt-dim">' + S.orte[o] + ' Verderbnis</span></span></button>'; }).join('') + '</div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="skip">Überspringen</button></div>', function (a) { if (a === 'skip') answer(null); else if (a[0] === 'o') answer(a.slice(1)); }, true); return;
    }
    if (p.type === 'curse') {
      swSheet('<h2>' + esc(p.why) + '</h2><p>Wessen Fluch soll in diesem Zug nicht wirken?</p><div class="swt-choices">' + S.villains.filter(function (v) { return v.alive; }).map(function (v) { return '<button class="swt-choice" data-s="v' + v.id + '">' + portrait('villain', v.id, 'tiny') + '<span><b>' + esc(SW.VILLAINS[v.id].kurz) + '</b><br><span class="swt-dim">' + esc(SW.VILLAINS[v.id].fluch) + '</span></span></button>'; }).join('') + '</div>', function (a) { if (a[0] === 'v') answer(a.slice(1)); }, true); return;
    }
    if (p.type === 'trash') {
      var th = S.heroes[p.hero], piles = p.scope === 'all' ? ['hand', 'discard', 'deck'] : ['hand', 'discard'], seen = {}, opts = [];
      piles.forEach(function (pl) { th[pl].forEach(function (c) { if (seen[c.d]) return; seen[c.d] = true; opts.push(c); }); });
      swSheet('<h2>' + esc(p.why) + '</h2><p>' + esc(hn(th.id)) + ' entfernt eine Karte dauerhaft' + (p.scope === 'all' ? ' aus dem Deck.' : ' aus Hand oder Ablage.') + '</p><div class="swt-pickcards">' +
        opts.map(function (c) { return cardHtml(c.d, { cls: 'pick', attrs: 'data-s="c' + c.u + '"' }); }).join('') + '</div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="skip">Keine entfernen</button></div>', function (a) { if (a === 'skip') answer(null); else if (a[0] === 'c') answer(a.slice(1)); }, true); return;
    }
    if (p.type === 'peek') {
      var top = S.sDeck.slice(0, p.n), order = [], sel = [], max = p.mode === 'bottom1' ? 1 : 2;
      var cardsH = function () {
        return top.map(function (c, i) {
          var inf = SW.shadowInfo(c), tag = p.mode === 'order' ? (order.indexOf(i) >= 0 ? (order.indexOf(i) + 1) + '.' : '') : (sel.indexOf(i) >= 0 ? 'unter den Stapel' : '');
          return '<button class="swt-peek' + (tag ? ' on' : '') + '" data-s="p' + i + '"><span class="swt-peek-art">' + SWArt.shadow(inf.art) + '</span><span class="swt-ev-label">' + esc(inf.label) + '</span><strong>' + esc(inf.name) + '</strong><span class="swt-sm">' + esc(inf.effect) + '</span>' + (tag ? '<em>' + tag + '</em>' : '') + '</button>';
        }).join('');
      };
      var intro = p.mode === 'order' ? 'Tippe die Karten in der Reihenfolge an, in der sie kommen sollen. Die erste wird als nächste aufgedeckt.' : (max === 1 ? 'Soll diese Karte unter das Schattendeck?' : 'Wähle bis zu 2 Karten, die unter das Schattendeck wandern.');
      swSheet('<h2>' + esc(p.why) + '</h2><p>' + intro + '</p><div class="swt-peeks">' + cardsH() + '</div><div class="swt-ev-foot"><button class="btn swt-btn primary" data-s="ok">Fertig</button></div>', function (a, node) {
        if (a[0] === 'p') {
          var i = Number(a.slice(1));
          if (p.mode === 'order') { if (order.indexOf(i) < 0) order.push(i); else order.splice(order.indexOf(i), 1); }
          else { if (sel.indexOf(i) >= 0) sel.splice(sel.indexOf(i), 1); else if (sel.length < max) sel.push(i); }
          node.querySelector('.swt-peeks').innerHTML = cardsH(); return false;
        }
        if (a === 'ok') { if (p.mode === 'order') { top.forEach(function (_, i) { if (order.indexOf(i) < 0) order.push(i); }); answer(order); } else answer(sel); }
      }, true); return;
    }
    if (p.type === 'wurf') {
      var wc = SW.CARDS[p.card], wh = S.heroes[p.hero === undefined ? S.turn : p.hero], quelle = wh.id === 'mirela' && !(S.ts.neu > 0) ? 'Glückskind' : 'Gezinkte Würfel';
      var wel = swSheet('<div class="sw-wurfsheet"><span class="swt-lbl">Würfelwurf · ' + esc(wc.n) + '</span>' + cupStage(true) + '<h2 class="sw-wurf-h">Eine ' + p.w + '</h2>' + wurfTab(wc.wurf, SW.wurfStufe(wc.wurf, p.w)) +
        '<p class="swt-sm swt-dim">' + esc(quelle) + ': Du darfst diesen Wurf einmal wiederholen. Das neue Ergebnis gilt, auch wenn es schlechter ist.</p><div class="swt-ev-foot"><button class="btn swt-btn quiet" data-s="neu">Neu würfeln</button><button class="btn swt-btn primary" data-s="keep">Behalten</button></div></div>', function (a) { if (a === 'neu' || a === 'keep') answer(a); }, true);
      var wsh = wel.querySelector('.sw-wurfsheet'); wsh.classList.add('wartet');
      cupRoll(wel.querySelector('.sw-cupstage'), p.w, function () { wsh.classList.remove('wartet'); });
      return;
    }
    if (p.type === 'buydest') {
      var b = '<button class="btn swt-btn primary" data-s="d' + S.turn + '">Auf deine Ablage</button>';
      if (!S.ts.mtop) S.heroes.forEach(function (x, i) { b += '<button class="btn swt-btn" data-s="t' + i + '">Oben auf den Stapel von ' + esc(hn(x.id)) + '</button>'; });
      if (SW.up(h, 0, 2)) S.heroes.forEach(function (x, i) { if (i !== S.turn) b += '<button class="btn swt-btn quiet" data-s="d' + i + '">Auf die Ablage von ' + esc(hn(x.id)) + '</button>'; });
      swSheet('<h2>' + esc(SW.CARDS[p.card.d].n) + ' gekauft</h2><div class="swt-buyart">' + cardHtml(p.card.d, { cls: 'pick' }) + '</div><p>Marktkennerin: Wohin soll die Karte?</p><div class="swt-choices col">' + b + '</div>', function (a) {
        if (a[0] === 'd') answer({ kind: 'discard', hero: Number(a.slice(1)) }); else if (a[0] === 't') answer({ kind: 'top', hero: Number(a.slice(1)) });
      }, true); return;
    }
  }
  /* ---------- Tableau-Dialoge ---------- */
  function heldInfo(i) {
    var S = U.S, h = S.heroes[i], d = SW.HEROES[h.id], steps = [];
    d.paths.forEach(function (pp, pi) { pp.s.forEach(function (st, si) { if ((h.up[pi] || 0) > si) steps.push(pp.n + ': ' + st); }); });
    var tab = tableauHtml(S, h, false), mitTab = tab.indexOf('swt-tab ') >= 0;
    swSheet('<div class="swt-hsheet">' + portrait('hero', h.id, 'big') + '<div><span class="swt-lbl">Heldenbogen</span><h2>' + esc(d.n) + '</h2><span class="swt-htitle">' + esc(d.titel) + '</span><p class="swt-fl">' + esc(d.fl) + '</p></div></div>' +
      '<p><b>' + esc(d.ab) + ':</b> ' + esc(d.abx) + '</p>' + (mitTab ? '<div class="swt-info-tab">' + tab + '</div><p class="swt-sm">' + esc(TABTEXT[h.id]) + '</p>' : '') +
      (steps.length ? '<p class="swt-sm swt-dim"><b>Freigeschaltet:</b> ' + esc(steps.join(' · ')) + '</p>' : '') +
      '<div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Schließen</button></div>', null, false, 'swt-infosheet');
  }
  function kerzeSheet() {
    var S = U.S, h = S.heroes[S.turn], heilbar = h.lp < h.max && !SW.curse(S, 'aebtissin');
    if (!heilbar) { act({ t: 'ability', what: 'kerze', arg: 'licht' }); return; }
    swSheet('<h2>Ilvars Kerze</h2><p>Eine Kerze erlischt. Was bekommt ' + esc(hn(h.id)) + ' dafür?</p><div class="swt-choices"><button class="btn swt-btn primary" data-s="licht">+1 Licht</button><button class="btn swt-btn" data-s="heal">1 LP heilen</button></div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Abbrechen</button></div>',
      function (x) { if (x === 'licht' || x === 'heal') act({ t: 'ability', what: 'kerze', arg: x }); });
  }
  function tierSheet(i) {
    var S = U.S, h = S.heroes[S.turn], t = h.tiere[i]; if (!t) return;
    var T = SW.TIERE[t.id], go = function (z) { act({ t: 'ability', what: 'befehl', arg: { i: i, z: z } }); }, opts = '';
    if (T.ziel === 'scherge') opts = (S.schergen || []).filter(function (m) { return m.o === h.ort || SW.nachbarn(h.ort).indexOf(m.o) >= 0; }).map(function (m) { var md = SW.SCHERGEN[m.v]; return '<button class="swt-choice" data-s="z' + m.id + '">' + portrait('minion', m.v, 'tiny') + '<span><b>' + esc(md.n) + '</b><br><span class="swt-dim">' + SW.ORTAN[m.o] + ' · ' + m.lp + '/' + m.max + ' LP' + (m.lp <= 2 ? ' · fällt' : '') + '</span></span></button>'; }).join('');
    else if (T.ziel === 'ort') opts = SW.ORTE.filter(function (o) { return S.orte[o] > 0; }).map(function (o) { return '<button class="swt-choice" data-s="z' + o + '"><svg viewBox="0 0 60 60" width="40" height="40">' + SWArt.ort(o) + '</svg><span><b>' + SW.ORTNAME[o] + '</b><br><span class="swt-dim">' + S.orte[o] + ' Verderbnis</span></span></button>'; }).join('');
    else if (T.ziel === 'held' || T.ziel === 'heldort') opts = S.heroes.map(function (x, xi) { if (T.ziel === 'heldort' && x.ort !== h.ort) return ''; return '<button class="swt-choice" data-s="z' + xi + '">' + portrait('hero', x.id, 'tiny') + '<span><b>' + esc(hn(x.id)) + '</b><br><span class="swt-dim">' + x.lp + '/' + x.max + ' LP' + (x.shield ? ' · Schild ' + x.shield : '') + '</span></span></button>'; }).join('');
    var leer = T.ziel && !opts;
    swSheet('<div class="swt-tiersheet"><span class="swt-tier-m big">' + SWArt.tier(t.id) + '</span><div><span class="swt-lbl">Befehl' + (befehlKosten(S) ? ' · ' + befehlKosten(S) + ' Licht' : '') + '</span><h2>' + esc(T.n) + '</h2><p class="swt-sm swt-dim">' + esc(T.dauer) + '</p></div></div><p>' + esc(T.befehl) + '</p>' +
      (T.ziel ? (leer ? '<p class="swt-sm swt-warn">Gerade gibt es kein Ziel für diesen Befehl.</p>' : '<div class="swt-choices">' + opts + '</div>') : '') +
      '<div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Abbrechen</button>' + (T.ziel ? '' : '<button class="btn swt-btn primary" data-s="go">Befehl geben</button>') + '</div>', function (x) {
        if (x === 'go') go(); else if (x && x[0] === 'z') { var z = x.slice(1); go(T.ziel === 'held' || T.ziel === 'heldort' ? Number(z) : z); }
      });
  }
  function zaehmenStart() {
    var S = U.S, h = S.heroes[S.turn], wn = h.wildnis[0]; if (!wn) return;
    if (h.tiere.length < SW.tierPlaetze(h)) { act({ t: 'ability', what: 'zaehmen' }); return; }
    swSheet('<h2>' + esc(SW.TIERE[wn].n) + ' zähmen</h2><p>Deine Gefährtenplätze sind voll. Wer kehrt in die Wildnis zurück? ' + esc(SW.TIERE[wn].n) + ': ' + esc(SW.TIERE[wn].dauer + ' ' + SW.TIERE[wn].befehl) + '</p><div class="swt-choices">' +
      h.tiere.map(function (t, i) { var T = SW.TIERE[t.id]; return '<button class="swt-choice" data-s="f' + i + '"><span class="swt-tier-m">' + SWArt.tier(t.id) + '</span><span><b>' + esc(T.n) + '</b><br><span class="swt-dim">' + esc(T.dauer) + '</span></span></button>'; }).join('') +
      '</div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Abbrechen</button></div>', function (x) { if (x && x[0] === 'f') act({ t: 'ability', what: 'zaehmen', arg: Number(x.slice(1)) }); });
  }
  function minSection(S, o, h) {
    var ms = (S.schergen || []).filter(function (m) { return m.o === o; }); if (!ms.length) return '';
    var blocked = blockedOf(S), here = h.ort === o;
    return '<div class="swt-minlist"><span class="swt-lbl">Schergen hier</span>' + ms.map(function (m) {
      var d = SW.SCHERGEN[m.v], dmg = Math.min(S.ts.angriff, m.lp);
      return '<div class="swt-minrow">' + portrait('minion', m.v, 'tiny') + '<span class="grow"><b>' + esc(d.n) + '</b><span class="swt-dim swt-sm">Scherge von ' + esc(SW.VILLAINS[m.v].kurz) + ' · ' + m.lp + ' / ' + m.max + ' LP</span>' + lpBar(m.lp, m.max, '#C2463A') + '</span>' +
        (here ? '<button class="btn small swt-btn' + (dmg >= m.lp ? ' primary' : '') + '" data-s="s:' + m.id + '"' + (blocked || dmg < 1 ? ' disabled' : '') + '>' + (dmg < 1 ? 'Kein Angriff' : (dmg >= m.lp ? 'Erschlagen (' + dmg + ' Angriff)' : dmg + ' Schaden')) + '</button>' : '') + '</div>';
    }).join('') + '<p class="swt-sm swt-dim">' + (here ? '' : 'Nur ein Held ' + SW.ORTAN[o] + ' kann sie bekämpfen. ') + 'Nach jedem Heldenzug, am Ende der Schattenphase, bringt jeder Scherge 1 Verderbnis auf seinen Ort.</p></div>';
  }
  function ortSheet(o) {
    var S = U.S, h = S.heroes[S.turn], v = S.orte[o], pc = SW.purifyCost(S), pca = SW.purifyCostA(S), seg = SW.segenAktiv(S, o), f = SW.segenFaktor(S, o);
    var here = S.heroes.filter(function (x) { return x.ort === o; }).map(function (x) { return hn(x.id); });
    var vs = S.villains.filter(function (x) { return x.alive && SW.VILLAINS[x.id].hort === o; }).map(function (x) { return SW.VILLAINS[x.id].kurz; });
    var nb = SW.nachbarn(o).map(function (x) { return SW.ORTNAME[x]; }).join(' und ');
    var kl = SW.curse(S, 'kettenritter') && S.bal.kette === 'limit' && (S.ts.purges || 0) >= 2;
    var hk = SW.hexenkreis(S, o); kl = kl || hk;
    var b = (hk ? '<p class="swt-sm swt-warn">Morganas Hexenkreis: Hier lässt sich bis zum Ende dieses Zugs keine Verderbnis beseitigen.</p>' : (kl ? '<p class="swt-sm swt-warn">Fluch des Kettenritters: In diesem Zug hast du schon 2 Verderbnis beseitigt.</p>' : '')) + '<button class="btn swt-btn primary" data-s="l"' + (v && !kl && S.ts.licht >= pc ? '' : ' disabled') + '>Läutern für ' + pc + ' Licht</button>' +
      '<button class="btn swt-btn" data-s="a"' + (v && !kl && S.ts.angriff >= pca ? '' : ' disabled') + '>Niederkämpfen für ' + pca + ' Angriff</button>';
    var verw = S.verwuestet && S.verwuestet[o], bw = (S.bollwerk && S.bollwerk[o]) || 0, blk = blockedOf(S);
    if (verw && h.ort === o) b += '<button class="btn swt-btn" data-s="aufbau"' + (blk || S.ts.gold < S.bal.aufbau ? ' disabled' : '') + '>Wieder aufbauen für ' + S.bal.aufbau + ' Gold</button>';
    if (h.id === 'ortwin' && (o === h.ort || (SW.up(h, 0, 2) && SW.nachbarn(h.ort).indexOf(o) >= 0))) { var bk = SW.up(h, 0, 1) ? S.bal.bollwerk - 1 : S.bal.bollwerk; b += '<button class="btn swt-btn" data-s="bau"' + (blk || S.ts.bau || S.ts.gold < bk || bw >= (SW.up(h, 0, 3) ? 2 : 1) ? ' disabled' : '') + '>Bollwerk bauen für ' + bk + ' Gold</button>'; }
    if (h.ort !== o) b += '<button class="btn swt-btn quiet" data-s="m"' + (SW.linger(S, 'blockade') || (S.ts.moved && !S.ts.freeMove) || (!S.ts.freeMove && !h.hand.length) ? ' disabled' : '') + '>Hierher ziehen' + (S.ts.freeMove ? ' (frei)' : ' (1 Handkarte ablegen)') + '</button>';
    swSheet('<div class="swt-ortsheet"><svg viewBox="0 0 60 60" width="64" height="64">' + SWArt.ort(o) + '</svg><div><h2>' + SW.ORTNAME[o] + '</h2><p class="swt-dim">' + v + ' von ' + S.bal.cap + ' Verderbnis · Nachbarn: ' + nb + '</p></div></div>' +
      '<div class="swt-segenbox ' + (seg ? 'on' : 'off') + '"><b>' + (seg ? '✦ Segen aktiv' : (verw ? '✕ Verwüstet' : '✕ Segen erloschen')) + '</b><span>' + esc(SW.SEGEN[o]) + (seg ? (f === 2 ? ' – für ' + esc(hn(h.id)) + ' doppelt, weil ' + (['mirela', 'brakka', 'yara', 'nesrin'].indexOf(h.id) >= 0 ? 'sie' : 'er') + ' hier steht.' : ' – gilt für den Helden am Zug, doppelt für wer hier steht.') : (verw ? ' – bleibt erloschen, bis ein Held hier für ' + S.bal.aufbau + ' Gold wieder aufbaut.' : ' – kommt zurück, sobald höchstens 1 Verderbnis hier liegt.')) + '</span></div>' +
      (bw ? '<p class="swt-sm swt-bw">⛨ Bollwerk: fängt noch ' + bw + ' Verderbnis ab.</p>' : '') +
      minSection(S, o, h) +
      '<p class="swt-sm">' + (here.length ? 'Hier stehen: ' + esc(here.join(', ')) + '. ' : '') + (vs.length ? 'Hort von ' + esc(vs.join(', ')) + ': Wer hier steht, macht beim ersten Angriff auf ' + (vs.length > 1 ? 'sie' : 'ihn') + ' +1 Schaden. ' : '') + 'Ortskarten verletzen Helden an diesem Ort.</p>' +
      '<div class="swt-choices col">' + b + '</div>', function (a) {
      if (a === 'l') act({ t: 'purify', o: o });
      else if (a.slice(0, 2) === 's:') act({ t: 'scherge', id: a.slice(2) });
      else if (a === 'aufbau') act({ t: 'ability', what: 'aufbau' });
      else if (a === 'bau') act({ t: 'ability', what: 'bau', arg: o });
      else if (a === 'a') act({ t: 'purify', o: o, mitAngriff: true });
      else if (a === 'm') { if (S.ts.freeMove) act({ t: 'move', o: o }); else setTimeout(function () { handPick('Welche Karte legst du ab, um ' + SW.ORTZU[o] + ' zu ziehen?', function (u) { act({ t: 'move', o: o, u: u }); }); }, 0); }
    });
  }
  function liedSheet() {
    var S = U.S, amt = SW.up(S.heroes[S.turn], 0, 2) ? 2 : 1;
    swSheet('<h2>Heldenlied</h2><p>Wem singt Tamo? Der Held erhält in seinem nächsten Zug +' + amt + ' Gold oder +' + amt + ' Angriff.</p><div class="swt-choices col">' + S.heroes.map(function (x, i) {
      if (i === S.turn) return '';
      return '<div class="swt-liedrow">' + portrait('hero', x.id, 'tiny') + '<b class="grow">' + esc(hn(x.id)) + '</b><button class="btn small swt-btn" data-s="g' + i + '">+' + amt + ' Gold</button><button class="btn small swt-btn" data-s="a' + i + '">+' + amt + ' Angriff</button></div>';
    }).join('') + '</div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Abbrechen</button></div>', function (x) { if (x[0] === 'g' || x[0] === 'a') act({ t: 'ability', what: 'lied', arg: { i: Number(x.slice(1)), k: x[0] === 'a' ? 'angriff' : 'gold' } }); });
  }
  function rudelSheet() {
    var S = U.S, h = S.heroes[S.turn], ms = (S.schergen || []).filter(function (m) { return m.o === h.ort || SW.nachbarn(h.ort).indexOf(m.o) >= 0; });
    swSheet('<h2>Rudelruf</h2><p>Der Wolf jagt einen Schergen an deinem Ort oder einem Nachbarort und macht 2 Schaden.</p><div class="swt-choices col">' + ms.map(function (m) {
      return '<div class="swt-minrow">' + portrait('minion', m.v, 'tiny') + '<span class="grow"><b>' + esc(SW.SCHERGEN[m.v].n) + '</b><span class="swt-dim swt-sm">' + SW.ORTAN[m.o] + ' · ' + m.lp + '/' + m.max + ' LP</span></span><button class="btn small swt-btn primary" data-s="r' + m.id + '">Jagen</button></div>';
    }).join('') + '</div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Abbrechen</button></div>', function (x) { if (x[0] === 'r') act({ t: 'ability', what: 'rudel', arg: x.slice(1) }); });
  }
  function bauSheet() {
    var S = U.S, h = S.heroes[S.turn], os = [h.ort].concat(SW.nachbarn(h.ort));
    swSheet('<h2>Bollwerk bauen</h2><p>Wo baut Ortwin? Ein Bollwerk fängt ' + (SW.up(h, 0, 3) ? '2 Verderbnis' : 'die nächste Verderbnis') + ' an diesem Ort ab.</p><div class="swt-choices col">' + os.map(function (o) {
      var bw = (S.bollwerk && S.bollwerk[o]) || 0;
      return '<button class="btn swt-btn" data-s="o' + o + '"' + (bw >= (SW.up(h, 0, 3) ? 2 : 1) ? ' disabled' : '') + '>' + SW.ORTNAME[o] + ' · ' + S.orte[o] + ' Verderbnis' + (bw ? ' · Bollwerk steht' : '') + '</button>';
    }).join('') + '</div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Abbrechen</button></div>', function (x) { if (x[0] === 'o') act({ t: 'ability', what: 'bau', arg: x.slice(1) }); });
  }
  function handPick(title, cb) {
    var h = U.S.heroes[U.S.turn];
    swSheet('<h2>Handkarte wählen</h2><p>' + esc(title) + '</p><div class="swt-pickcards">' + h.hand.map(function (c) { return cardHtml(c.d, { cls: 'pick', attrs: 'data-s="c' + c.u + '"' }); }).join('') + '</div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Abbrechen</button></div>', function (a) { if (a[0] === 'c') cb(a.slice(1)); });
  }
  function moveSheet() {
    var S = U.S, h = S.heroes[S.turn];
    swSheet('<h2>Ort wechseln</h2><p>Wohin zieht ' + esc(hn(h.id)) + '?' + (S.ts.freeMove ? ' Der Geheimgang macht diesen Wechsel kostenlos.' : ' Danach legst du eine Handkarte ab.') + '</p><div class="swt-choices">' + SW.ORTE.map(function (o) { return '<button class="swt-choice" data-s="o' + o + '"' + (o === h.ort ? ' disabled' : '') + '><svg viewBox="0 0 60 60" width="40" height="40">' + SWArt.ort(o) + '</svg><span><b>' + SW.ORTNAME[o] + '</b><br><span class="swt-dim">' + S.orte[o] + ' Verderbnis · ' + (SW.segenAktiv(S, o) ? esc(SW.SEGENKURZ[o]) : 'Segen erloschen') + '</span></span></button>'; }).join('') + '</div>', function (a) {
      if (a[0] !== 'o') return; var o = a.slice(1);
      if (S.ts.freeMove) { act({ t: 'move', o: o }); return; }
      setTimeout(function () { handPick('Welche Karte legst du ab?', function (u) { act({ t: 'move', o: o, u: u }); }); }, 0);
    });
  }
  function logSheet() {
    var S = U.S;
    swSheet('<h2>Chronik</h2><ul class="swt-log">' + S.log.slice(-40).reverse().map(function (l) { return '<li class="lg-' + l.k + '">' + esc(l.t) + '</li>'; }).join('') + '</ul><div class="swt-ev-foot"><button class="btn swt-btn primary" data-s="x">Schließen</button></div>');
  }

  /* ---------------- Ende und Legacy ---------------- */
  function finishGame() {
    if (U.S && U.S.tutorial) { U.overDone = true; setTimeout(tutFinish, calm() ? 0 : 1300); return; }
    var S = U.S; U.overDone = true;
    var P = U.profile, gained = SW.xpFor(S), lines = [];
    P.games = (P.games || 0) + 1;
    var kap = S.kap || (S.mode === 'kapitel1' ? 1 : 0), unlocks = [], firstWin = false;
    if (kap) { var k = P.kapitel[kap] || (P.kapitel[kap] = { won: false, plays: 0 }); k.plays++; if (S.over.win && !k.won) { k.won = true; firstWin = true; } }
    P.relikte = P.relikte || [];
    (S.neueRelikte || []).forEach(function (r) { if (P.relikte.indexOf(r) < 0) { P.relikte.push(r); unlocks.push('Relikt gefunden: ' + SW.CARDS[r].n + ' – liegt ab jetzt in jeder Partie einmal im Markt.'); } });
    if (firstWin) {
      var NK = SW.KAPITEL[kap + 1];
      if (NK) unlocks.push('Kapitel ' + ROM[kap] + ' · ' + NK.t + ' ist offen.');
      if (NK && NK.held) unlocks.push(SW.HEROES[NK.held].n + ', ' + SW.HEROES[NK.held].titel + ', schließt sich der Wacht an.');
      ['auftraege', 'verwuestung', 'makel'].forEach(function (r) { if ((SW.KAPITEL[kap].neu || []).indexOf(r) >= 0) unlocks.push('Die Regel „' + SW.REGELN[r].n + '“ steht jetzt auch im freien Spiel zur Wahl.'); });
      if (kap === 6) unlocks.push('Neuer Erzbösewicht für das freie Spiel: Mordred, der Eidbrecher.');
      if (SW.EREIGNISSE[kap]) unlocks.push('Ereignis: ' + SW.EREIGNISSE[kap].t + '. ' + tabListe(SW.EREIGNISSE[kap].helden) + (SW.EREIGNISSE[kap].helden.length > 1 ? ' bekommen ihre Tableaus.' : ' bekommt ' + (SW.EREIGNISSE[kap].helden[0] === 'nesrin' ? 'ihr' : 'sein') + ' Tableau.'));
    }
    var ev = firstWin && SW.EREIGNISSE[kap] ? kap : 0;
    S.heroes.forEach(function (h) {
      var p = P.heroes[h.id], before = SW.levelOf(p.xp);
      p.xp += gained;
      var after = SW.levelOf(p.xp), line = hn(h.id) + ': +' + gained + ' Erfahrung';
      if (after > before) line += ', jetzt Stufe ' + after + ' – ein neuer Schritt ist frei';
      if (h.fell && P.narben) {
        var keys = Object.keys(SW.SCARS), sc = keys[Math.floor(Math.random() * keys.length)];
        p.scars.push(sc); line += '. Narbe: ' + SW.SCARS[sc].n + ' (' + SW.SCARS[sc].x + ')';
        if (p.scars.length >= 3) { p.retired = (p.retired || 0) + 1; p.xp = 3; p.up = [0, 0]; p.scars = []; line += '. Mit drei Narben setzt sich ' + hn(h.id) + ' zur Ruhe – ein Nachfolger übernimmt mit 3 Erfahrung.'; }
      }
      lines.push(line);
    });
    ensureHeroes(); saveProfile(); U.savedGame = null; saveDoc('sw-partie', null);
    var qd = (S.auftraege || []).filter(function (q) { return q.done; }).length;
    swSheet('<div class="swt-end ' + (S.over.win ? 'win' : 'lose') + '">' + (kap ? '<span class="swt-lbl">Kapitel ' + ROM[kap - 1] + ' · ' + esc(SW.KAPITEL[kap].t) + '</span>' : '') + '<h2>' + (S.over.win ? 'Logres hält stand' : 'Die Schatten haben gesiegt') + '</h2>' +
      (kap && S.over.win ? '<p class="swt-fl big">' + esc(SW.KAPITEL[kap].outro) + '</p>' : '') +
      (S.over.win && S.over.beute ? '<p class="swt-sm swt-dim">Beute zum Schluss · ' + esc(S.over.beute) + '</p>' : '') +
      '<p>' + esc(S.over.reason) + ' Runde ' + S.round + (S.akte ? ', Akt ' + ROM[S.akt] + ' von ' + ROM[S.akte.length - 1] : '') + ', ' + S.defeatedCount + (S.defeatedCount === 1 ? ' Bösewicht' : ' Bösewichte') + ' besiegt' + ((S.auftraege || []).length ? ', ' + qd + ' von ' + S.auftraege.length + ' Aufträgen erfüllt' : '') + '.' + (kap && !S.over.win ? ' Spielt das Kapitel noch einmal; die Erfahrung bleibt.' : '') + '</p>' +
      (unlocks.length ? '<div class="swt-unlocks"><span class="swt-lbl">Freigeschaltet</span><ul>' + unlocks.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<ul class="swt-ev-res">' + lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' +
      '<div class="swt-ev-foot">' + (ev ? '<button class="btn swt-btn primary" data-s="ev">Weiter: ein Ereignis</button>' : '<button class="btn swt-btn quiet" data-s="stay">Tisch ansehen</button><button class="btn swt-btn primary" data-s="menu">Zu den Heldenbögen</button>') + '</div></div>', function (a) { if (a === 'ev') { setTimeout(function () { ereignisSheet(ev); }, 0); return; } if (a === 'menu') { U.view = 'menu'; render(); } }, true, 'swt-evsheet');
  }
  /* Ereignis nach dem Kapitel: neue Tableaus mit Vorschau und Regeln */
  function ereignisSheet(kap) {
    var E = SW.EREIGNISSE[kap]; if (!E) return;
    var eins = E.helden.length === 1, wer = eins ? hn(E.helden[0]) : 'diese Helden', sein = eins ? (E.helden[0] === 'nesrin' ? 'ihrem' : 'seinem') : 'ihren';
    swSheet('<div class="swt-story swt-ereignis"><span class="swt-lbl">Ereignis nach Kapitel ' + ROM[kap - 1] + '</span><h2>' + esc(E.t) + '</h2><p class="swt-fl big">' + esc(E.x) + '</p>' +
      E.helden.map(function (id) { var d = SW.HEROES[id]; return '<div class="swt-ev-tab" style="--h:' + HCOL[id] + '"><span class="swt-lbl">Neues Tableau für ' + esc(d.n) + ' · ' + esc(TABNAME[id]) + '</span>' + tabVorschau(id).replace('<span class="swt-lbl">Spielertableau</span>', '') + '</div>'; }).join('') +
      '<p class="swt-sm swt-dim">Ab Kapitel ' + ROM[kap] + ' spielen ' + esc(wer) + ' mit ' + sein + (eins ? ' Tableau' : ' Tableaus') + ', im freien Spiel ebenso.</p>' +
      '<div class="swt-ev-foot"><button class="btn swt-btn quiet" data-s="stay">Tisch ansehen</button><button class="btn swt-btn primary" data-s="menu">Zu den Heldenbögen</button></div></div>', function (a) { if (a === 'menu') { U.view = 'menu'; render(); } }, true, 'swt-evsheet');
  }

  /* ---------------- Animationen: Treffer, Kauf, Läutern ----------------
     Rein dekorativ: eine feste Ebene über dem Tisch (pointer-events: none) und kurze Zusätze im Brett-SVG.
     Bei reduzierter Bewegung oder ohne Web Animations (jsdom) passiert nichts. */
  var FX = { layer: null };
  function fxOn() { return !!root && !calm() && typeof root.animate === 'function'; }
  function fxLayer() {
    if (!FX.layer || !FX.layer.isConnected) { FX.layer = document.createElement('div'); FX.layer.className = 'swfx'; FX.layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(FX.layer); }
    return FX.layer;
  }
  function fxEl(cls, html, x, y) { var e = document.createElement('div'); e.className = 'swfx-' + cls; if (html) e.innerHTML = html; e.style.left = x + 'px'; e.style.top = y + 'px'; fxLayer().appendChild(e); return e; }
  function fxAnim(el, kf, o, keep) { var a = el.animate(kf, o); if (!keep) a.onfinish = function () { el.remove(); }; return a; }
  function mid(r) { return [r.left + r.width / 2, r.top + r.height / 2]; }
  function shown(el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== 'hidden'; }
  function matPart(sel) {
    var m = root.querySelector('.swt-mat.mat'); if (!m) return null;
    var part = m.querySelector(m.classList.contains('closed') ? '.swt-mat-closed' : '.swt-mat-open');
    var el = part && part.querySelector(sel);
    return shown(el) ? el : null;
  }
  function marketRects() { return [].map.call(root.querySelectorAll('.swt-market:not(.dauer) .swm'), function (e) { return e.getBoundingClientRect(); }); }
  function staticCard(id, cost) { return cardHtml(id, { cost: cost, cls: 'pick' }).replace('<button type="button"', '<div').replace(/<\/button>$/, '</div>'); }

  /* ---------------- Bot-Mitspieler ---------------- */
  function turnKey(S) { return S.round + ':' + S.turn; }
  function botTurn(S) { S = S || U.S; return !!S && !S.over && S.phase === 'held' && !!S.heroes[S.turn].bot && U.botOff !== turnKey(S); }
  /* Muss ein Mensch diese Auswahl treffen? Bots wählen nur für sich selbst, und nur solange sie nicht übernommen sind */
  function humanPending(S, p) {
    if (typeof SWBot === 'undefined' || !SWBot.botOwns(S, p)) return true;
    var owner = p.type === 'trash' ? p.hero : (p.type === 'griff' ? p.fenn : S.turn);
    return owner === S.turn && U.botOff === turnKey(S);
  }
  function botDelay() { return U.botSpeed === 'schnell' ? 330 : 950; }
  function scheduleBot(d) {
    clearTimeout(U.botT); U.botT = 0;
    var S = U.S; if (!S || U.view !== 'game' || S.over || typeof SWBot === 'undefined') return;
    var p = S.pendingQ[0];
    if (p ? humanPending(S, p) : !botTurn(S)) return;
    if (d === undefined) d = root && root.querySelector('.swt-turnban') ? 2300 : botDelay();
    U.botT = setTimeout(botTick, d);
  }
  function botTick() {
    U.botT = 0;
    var S = U.S; if (!S || U.view !== 'game' || S.over || !C.isOpen()) return;
    if (U.lock || document.querySelector('.sw-sheet')) { scheduleBot(500); return; }
    var p = S.pendingQ[0];
    if (p) {
      if (humanPending(S, p)) return;
      var who = S.heroes[p.type === 'trash' ? p.hero : (p.type === 'griff' ? p.fenn : S.turn)];
      U.botMsg = hn(who.id) + ' trifft eine Wahl.';
      if (!act({ t: 'resolve', value: SWBot.resolveValue(S, p) })) act({ t: 'resolve', value: null });
      return;
    }
    if (!botTurn(S)) return;
    var a = null;
    try { a = SWBot.next(S, humanPending); } catch (e) { a = { t: 'end' }; }
    if (U.botFail >= 3) a = { t: 'end' };
    var name = hn(S.heroes[S.turn].id);
    if (!a || a.t === 'end') { U.botMsg = name + ' beendet den Zug.'; renderGame(); setTimeout(function () { if (U.S === S) endTurn(); }, Math.min(600, botDelay())); return; }
    U.botMsg = name + ' ' + botText(S, a) + '.';
    if (a.t === 'play' && !isT() && fxOn()) {
      var el = root.querySelector('.swk.hc[data-u="' + a.u + '"]'); if (el) el.classList.add('fly');
      setTimeout(function () { if (U.S === S && !act(a)) U.botFail++; }, 140); return;
    }
    if (!act(a)) U.botFail++;
  }
  function botText(S, a) {
    var C2 = SW.CARDS, h = S.heroes[S.turn];
    if (a.t === 'play') { var c = h.hand.filter(function (x) { return x.u === a.u; })[0]; return 'spielt ' + (c ? C2[c.d].n : 'eine Karte'); }
    if (a.t === 'buy') { var id = a.src.from === 'auslage' ? S.auslage[a.src.i] : a.src.id; return 'kauft ' + (id ? C2[id].n : 'eine Karte'); }
    if (a.t === 'attack') return 'greift ' + SW.VILLAINS[a.v].kurz + ' an';
    if (a.t === 'scherge') return 'kämpft gegen einen Schergen';
    if (a.t === 'purify') return (a.mitAngriff ? 'kämpft Verderbnis ' + SW.ORTAN[a.o] + ' nieder' : 'läutert ' + SW.ORTNAME[a.o]);
    if (a.t === 'bannen') return 'bannt Licht zu Angriff';
    if (a.t === 'heal') return 'heilt ' + hn(S.heroes[a.i].id);
    if (a.t === 'move') return 'wechselt den Ort: ' + SW.ORTNAME[a.o];
    if (a.t === 'resolve') return 'trifft eine Wahl';
    var AB = { blick: 'nutzt den Schattenblick', harfe: 'spielt die Nebelharfe', lied: 'singt das Heldenlied', epos: 'stimmt das Heldenepos an', blutpreis: 'zahlt den Blutpreis', blutmond: 'ruft den Blutmond', rudel: 'schickt das Rudel', waldsegen: 'spricht den Waldsegen', aufbau: 'baut wieder auf', bau: 'errichtet ein Bollwerk', tilgen: 'tilgt einen Makel' };
    return a.t === 'ability' ? (AB[a.what] || 'nutzt eine Fähigkeit') : 'handelt';
  }
  function botPanel(S, d) {
    return '<div class="swt-actcol swt-botcol"><div class="swt-botpanel"><span class="swt-lbl"><span class="swt-botdot"></span>Bot am Zug</span><b>' + esc(U.botMsg || d.n + ' überlegt …') + '</b>' +
      '<span class="swt-dim swt-sm">Du siehst jeden Schritt. Die Schattenphase deckst du danach selbst auf.</span>' +
      '<div class="swt-botctl"><button class="btn small swt-btn quiet" data-sw="botspeed" aria-pressed="' + (U.botSpeed === 'schnell') + '">Tempo: ' + (U.botSpeed === 'schnell' ? 'schnell' : 'normal') + '</button>' +
      '<button class="btn small swt-btn" data-sw="bottake">Selbst spielen</button></div></div></div>';
  }
  /* ---------------- Tischansicht: Umschalten und Kartenwege ---------------- */
  function toggleLook() {
    if (U.lock) return;
    U.look = isT() ? 'digital' : 'tisch'; U.lookFx = true;
    try { C.store('sw-look', U.look); } catch (e) { }
    renderGame();
    var sw = root.querySelector('[data-sw="look"]'); if (sw) try { sw.focus(); } catch (e) { }
  }
  function cardBack(kind, land) { return '<div class="swt-cardback' + (land ? ' land' : '') + '">' + (land ? SWArt.back('schatten') : SWArt.backTall(kind)) + '</div>'; }
  function flyNode(html, w, h) { var d = document.createElement('div'); d.className = 'swfx-node'; d.style.width = w + 'px'; d.style.height = h + 'px'; d.innerHTML = html; fxLayer().appendChild(d); return d; }
  function TF(c, w, h, s, r, ry) { return 'translate(' + (c[0] - w / 2).toFixed(1) + 'px,' + (c[1] - h / 2).toFixed(1) + 'px) scale(' + s.toFixed(3) + ') rotate(' + (r || 0).toFixed(1) + 'deg)' + (ry !== undefined ? ' perspective(700px) rotateY(' + ry + 'deg)' : ''); }
  function rotOf(el) { return parseFloat(el.style.getPropertyValue('--r')) || 0; }
  /* Eine verdeckte Karte fliegt vom Stapel auf ihren Platz und wird dort umgedreht */
  function fxFromDeck(deckEl, el, backHtml, delay) {
    var dr = deckEl.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
    var a = mid(dr), b = mid(el.getBoundingClientRect()), r = rotOf(el), s0 = dr.width / w, m = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 40];
    var n = flyNode(backHtml, w, h), D = 560;
    fxAnim(n, [{ transform: TF(a, w, h, s0, 0, 0), offset: 0 }, { transform: TF(m, w, h, (s0 + 1) / 2 * 1.08, r / 2 - 4, 0), offset: .42 }, { transform: TF(b, w, h, 1, r, 0), offset: .76 }, { transform: TF(b, w, h, 1, r, 90), offset: 1 }],
      { duration: D, delay: delay, easing: 'cubic-bezier(.35,.1,.3,1)', fill: 'backwards' });
    el.animate([{ transform: 'perspective(700px) rotateY(-90deg)' }, { transform: 'perspective(700px) rotateY(0deg)' }], { duration: 170, delay: delay + D, easing: 'ease-out', composite: 'add', fill: 'backwards' });
  }
  function tischAfterRender(S, enter, shadow) {
    try {
      if (!shadow && enter) {
        var m = root.querySelector('.swt-mat.mat'), dk = m && m.querySelector('.swt-stack.deck .swt-stack-slot');
        if (dk) [].forEach.call(m.querySelectorAll('.swk.hc.dealT'), function (el, i) { fxFromDeck(dk, el, cardBack('held'), 950 + i * 120); });
      }
      if (shadow) {
        var key = S.phaseStart + ':' + S.events.length, sl = root.querySelector('.swt-slot.last'), sd = root.querySelector('.swt-side .sdeck .swt-stack-slot');
        if (sl && sd && shown(sd) && U.tSlot !== key) { sl.classList.add('tfly'); fxFromDeck(sd, sl, cardBack('schatten', true), 0); }
        U.tSlot = key;
      }
    } catch (e) { }
  }
  /* Nachziehstapel und Ablage des Spielerplatzes, je nach Ansicht */
  function deckEl(m) { return isT() ? m.querySelector('.swt-stack.deck .swt-stack-slot') : m.querySelector('.swt-mat-open .swt-piles .swt-pile:first-child'); }
  function ablEl(m) { return isT() ? m.querySelector('.swt-stack.ablage .swt-stack-slot') : m.querySelector('.swt-mat-open .swt-piles .swt-pile:last-child'); }
  function tCardsBefore(pre) {
    var m = root.querySelector('.swt-mat.mat.open'); if (!m || U.S.phase !== 'held') return;
    var t = { hand: {}, deck: null, abl: null };
    [].forEach.call(m.querySelectorAll('.swk.hc[data-u]'), function (el) { t.hand[el.getAttribute('data-u')] = { r: el.getBoundingClientRect(), rot: rotOf(el), w: el.offsetWidth, h: el.offsetHeight }; });
    var dk = deckEl(m), ab = ablEl(m);
    if (dk) t.deck = dk.getBoundingClientRect(); if (ab) t.abl = ab.getBoundingClientRect();
    pre.t = t;
  }
  function tCardsAfter(pre) {
    var A = pre.S, B = U.S, t = pre.t; if (A.turn !== B.turn || A.round !== B.round || B.phase !== 'held') return;
    var m = root.querySelector('.swt-mat.mat.open'); if (!m) return;
    var ha = A.heroes[A.turn], hb = B.heroes[B.turn], has = function (arr, u) { return arr.some(function (c) { return c.u === u; }); };
    var wasOut = A.ts.played.concat(ha.arts), nowOut = B.ts.played.concat(hb.arts), k = 0, j = 0;
    if (isT()) nowOut.forEach(function (c) {
      if (has(wasOut, c.u)) return;
      var el = m.querySelector('.swt-mini[data-u="' + c.u + '"]'), src = t.hand[c.u]; if (el && src) fxPlayT(el, c.d, src, k++);
    });
    hb.hand.forEach(function (c) {
      var el = m.querySelector('.swk.hc[data-u="' + c.u + '"]'); if (!el) return;
      var o = t.hand[c.u];
      if (o) { var nr = el.getBoundingClientRect(), dx = mid(o.r)[0] - mid(nr)[0], dy = mid(o.r)[1] - mid(nr)[1]; if (Math.abs(dx) + Math.abs(dy) > 1) el.animate([{ transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)' }, { transform: 'translate(0,0)' }], { duration: 340, easing: 'cubic-bezier(.3,.7,.2,1)', composite: 'add' }); }
      else { var dk = deckEl(m); if (dk) fxFromDeck(dk, el, cardBack('held'), 140 + j++ * 120); }
    });
    if (j) { var dke = deckEl(m); if (dke) { var dc = mid(dke.getBoundingClientRect()), lb = fxEl('gold', '+' + j + (j === 1 ? ' Karte' : ' Karten'), dc[0], dc[1] - 20); fxAnim(lb, [{ transform: 'translate(-50%,-50%)', opacity: 0 }, { transform: 'translate(-50%,-110%)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-220%)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }); } }
    ha.hand.forEach(function (c) {
      if (has(hb.hand, c.u) || has(nowOut, c.u)) return;
      var o = t.hand[c.u]; if (!o) return;
      fxCardAway(c.d, o, has(hb.discard, c.u) ? ablEl(m) : null);
    });
    if (isT() && ha.discard.length && hb.discard.length < ha.discard.length && t.abl) fxShuffleT(m, t.abl);
  }
  /* Gespielte Karte: hebt aus dem Fächer ab und wird auf die Spielfläche gelegt */
  function fxPlayT(el, id, src, k) {
    var W = 150, H = 226, tr = el.getBoundingClientRect(), fc = mid(src.r), tc = mid(tr), s0 = src.w / W, s1 = el.offsetWidth / W, r1 = rotOf(el);
    var md = [(fc[0] + tc[0]) / 2, Math.min(fc[1], tc[1]) - 50], n = flyNode(staticCard(id), W, H), d = k * 90;
    el.style.visibility = 'hidden';
    fxAnim(n, [{ transform: TF(fc, W, H, s0, src.rot), offset: 0 }, { transform: TF(md, W, H, (s0 + s1) / 2 * 1.12, src.rot / 2 - 5), offset: .5 }, { transform: TF(tc, W, H, s1 * 1.08, r1), offset: .84 }, { transform: TF(tc, W, H, s1, r1), offset: 1 }],
      { duration: 460, delay: d, easing: 'cubic-bezier(.35,.1,.25,1)', fill: 'backwards' });
    n.firstChild.animate([{ boxShadow: '0 8px 18px rgb(0 0 0 / .5)' }, { boxShadow: '0 30px 44px rgb(0 0 0 / .55)', offset: .5 }, { boxShadow: '0 2px 4px rgb(0 0 0 / .6)' }], { duration: 460, delay: d, fill: 'backwards' });
    setTimeout(function () { el.style.visibility = ''; el.animate([{ transform: 'scale(1.08)', filter: 'brightness(1.4)' }, { transform: 'none', filter: 'none' }], { duration: 260, easing: 'ease-out' }); }, 450 + d);
  }
  /* Karte verlässt die Hand ohne gespielt zu werden: auf die Ablage oder aus dem Spiel */
  function fxCardAway(id, o, dest) {
    var W = 150, H = 226, c = mid(o.r), s0 = o.w / W, n = flyNode(staticCard(id), W, H);
    if (dest) { var tc = mid(dest.getBoundingClientRect()); fxAnim(n, [{ transform: TF(c, W, H, s0, o.rot) }, { transform: TF([(c[0] + tc[0]) / 2, Math.min(c[1], tc[1]) - 40], W, H, s0 * .7, -6), offset: .45 }, { transform: TF(tc, W, H, dest.offsetWidth / W, 0), opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.4,0,.3,1)' }); }
    else fxAnim(n, [{ transform: TF(c, W, H, s0, o.rot), opacity: 1, filter: 'none' }, { transform: TF([c[0], c[1] - 70], W, H, s0 * .9, o.rot + 8), opacity: 0, filter: 'brightness(2) blur(2px)' }], { duration: 620, easing: 'ease-in' });
  }
  /* Nachziehstapel leer: die Ablage wird gemischt und wird zum neuen Stapel */
  function fxShuffleT(m, abl) {
    var dk = m.querySelector('.swt-stack.deck .swt-stack-slot'); if (!dk) return;
    var a = mid(abl), b = mid(dk.getBoundingClientRect()), w = dk.offsetWidth, h = dk.offsetHeight;
    for (var i = 0; i < 4; i++) { var n = flyNode(cardBack('held'), w, h); fxAnim(n, [{ transform: TF(a, w, h, 1, 0) }, { transform: TF([(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 30 - i * 6], w, h, 1.1, i % 2 ? 8 : -8), offset: .5 }, { transform: TF(b, w, h, 1, 0) }], { duration: 420, delay: i * 70, easing: 'ease-in-out', fill: 'backwards' }); }
    var top = dk.querySelector('.swt-stack-top'); if (top) top.animate([{ transform: 'translateY(calc(-1 * var(--lift)))' }, { transform: 'translateY(calc(-1 * var(--lift))) translateX(-5px) rotate(-4deg)', offset: .3 }, { transform: 'translateY(calc(-1 * var(--lift))) translateX(5px) rotate(4deg)', offset: .6 }, { transform: 'translateY(calc(-1 * var(--lift)))' }], { duration: 360, delay: 520 });
  }
  /* Zugende: gespielte Karten und Hand wandern auf die Ablage */
  function sweepT(m) {
    if (!fxOn() || !m.classList.contains('open')) return 0;
    var ab = m.querySelector('.swt-stack.ablage .swt-stack-slot'); if (!ab) return 0;
    var S = U.S, h = S.heroes[S.turn], all = h.hand.concat(S.ts.played), tc = mid(ab.getBoundingClientRect()), s1 = ab.offsetWidth / 150, n = 0;
    var els = [].slice.call(m.querySelectorAll('.swt-mini.played')).concat([].slice.call(m.querySelectorAll('.swk.hc')));
    els.forEach(function (el) {
      var u = el.getAttribute('data-u'), card = all.filter(function (x) { return x.u === u; })[0]; if (!card) return;
      var c = mid(el.getBoundingClientRect()), s0 = el.offsetWidth / 150, f = flyNode(staticCard(card.d), 150, 226), d = n++ * 40;
      el.style.visibility = 'hidden';
      fxAnim(f, [{ transform: TF(c, 150, 226, s0, rotOf(el)) }, { transform: TF([(c[0] + tc[0]) / 2, Math.min(c[1], tc[1]) - 30], 150, 226, (s0 + s1) / 2, -8), offset: .5 }, { transform: TF(tc, 150, 226, s1, (n % 3 - 1) * 4) }], { duration: 380, delay: d, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'backwards' });
    });
    return n ? 380 + (n - 1) * 40 : 0;
  }
  function fxBefore(a) {
    if (!fxOn() || !U.S) return null;
    var pre = { S: U.S, a: a };
    try {
      if (a.t === 'buy' && a.src) {
        var el = a.src.from === 'auslage' ? root.querySelector('[data-sw="buy"][data-i="' + a.src.i + '"]') : root.querySelector('[data-sw="buyd"][data-id="' + a.src.id + '"]');
        if (el) pre.buyRect = el.getBoundingClientRect();
        pre.buyId = a.src.from === 'auslage' ? U.S.auslage[a.src.i] : a.src.id;
        pre.cost = SW.kosten(U.S, pre.buyId, a.src.from === 'auslage');
        if (a.src.from === 'auslage') { pre.mk = marketRects(); pre.gap = a.src.i; }
      }
      if (a.t === 'ability' && a.what === 'feilsch') {
        var fe = root.querySelector('[data-sw="buy"][data-i="' + a.arg + '"]');
        if (fe) pre.swapRect = fe.getBoundingClientRect();
        pre.swapId = U.S.auslage[a.arg]; pre.mk = marketRects(); pre.gap = Number(a.arg);
      }
      tCardsBefore(pre);
    } catch (e) { }
    return pre;
  }
  function fxAfter(pre) {
    if (!fxOn()) return;
    var A = pre.S, B = U.S;
    try {
      B.villains.forEach(function (v) {
        var o = A.villains.filter(function (x) { return x.id === v.id; })[0];
        if (o && o.alive && v.lp < o.lp) fxHit(v, o);
      });
      var mit = pre.a.t === 'purify' && pre.a.mitAngriff;
      SW.ORTE.forEach(function (o) { if (B.orte[o] < A.orte[o]) fxPurify(o, A.orte[o], B.orte[o], mit, !SW.segenAktiv(A, o) && SW.segenAktiv(B, o)); });
      var Am = A.schergen || [], Bm = B.schergen || [];
      Am.forEach(function (m) {
        var n = Bm.filter(function (x) { return x.id === m.id; })[0], j = Am.filter(function (x) { return x.o === m.o; }).indexOf(m);
        if (!n) fxMinionOut(m, j, m.lp, pre.a.t === 'scherge' && pre.a.id === m.id);
        else if (n.lp < m.lp) fxMinionOut(n, Bm.filter(function (x) { return x.o === n.o; }).indexOf(n), m.lp - n.lp, false, true);
      });
      Bm.forEach(function (m) { if (!Am.some(function (x) { return x.id === m.id; })) fxMinionIn(m); });
      if (B.events.some(function (e) { return e.kind === 'schergen' && e.n > A.rid; })) fxMinionPulse();
      fxClock(A, B, B.events.some(function (e) { return e.kind === 'uhr' && e.n > A.rid; }));
      if (pre.mk) fxShiftMarket(pre);
      if (pre.buyRect && B.ts.buys > A.ts.buys) fxBuy(pre);
      if (pre.swapRect && B.ts.feilsch) fxSwapOut(pre);
      if (pre.t) tCardsAfter(pre);
    } catch (e) { }
  }

  /* Bösewicht getroffen: Hieb über dem Porträt, Aufblitzen, Wackeln, Schadenszahl, Lebensbalken läuft nach */
  function fxHit(v, o) {
    var tile = root.querySelector('.swt-vt[data-v="' + v.id + '"]'); if (!tile) return;
    var port = tile.querySelector('.swt-port') || tile, pr = port.getBoundingClientRect(), r = tile.getBoundingClientRect(), dmg = o.lp - v.lp, dead = !v.alive;
    var sz = Math.max(pr.width, pr.height) * 1.9, c = mid(pr);
    var sl = fxEl('slash', '<svg viewBox="0 0 100 100"><path d="M14 20L86 80"/><path d="M24 76L78 16"/>' + (dmg >= 4 ? '<path d="M8 50L92 46"/>' : '') + '</svg>', c[0] - sz / 2, c[1] - sz / 2);
    sl.style.width = sl.style.height = sz + 'px';
    [].forEach.call(sl.querySelectorAll('path'), function (p, i) { p.animate([{ strokeDashoffset: 130 }, { strokeDashoffset: 0 }], { duration: 170, delay: i * 90, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }); });
    fxAnim(sl, [{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { duration: 640 });
    port.animate([{ filter: 'none' }, { filter: 'brightness(2.4) saturate(.3)', offset: .25 }, { filter: 'none' }], { duration: 420, delay: 90 });
    tile.animate([{ transform: 'none' }, { transform: 'translateX(-7px) rotate(-1.2deg)' }, { transform: 'translateX(6px) rotate(1deg)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(2px)' }, { transform: 'none' }], { duration: 440, delay: 110, easing: 'ease-out' });
    var n = fxEl('dmg' + (dead ? ' big' : ''), '−' + dmg, r.left + r.width * (dead ? .78 : .66), r.top + r.height * .55);
    fxAnim(n, [{ transform: 'translate(-50%,-20%) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-55%) scale(1.25)', opacity: 1, offset: .18 }, { transform: 'translate(-50%,-75%) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-110%) scale(.95)', opacity: 0 }], { duration: 1300, delay: 120, easing: 'ease-out', fill: 'backwards' });
    var bar = tile.querySelector('.swt-lp'), fill = bar && bar.querySelector('i');
    if (fill) {
      var a0 = Math.max(0, Math.min(100, o.lp / v.max * 100)), a1 = Math.max(0, Math.min(100, v.lp / v.max * 100));
      var gh = document.createElement('b'); gh.className = 'swt-lp-ghost'; gh.style.left = a1 + '%'; gh.style.width = (a0 - a1) + '%'; bar.appendChild(gh);
      fill.animate([{ width: a0 + '%' }, { width: a1 + '%' }], { duration: 520, delay: 200, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards' });
      fxAnim(gh, [{ opacity: 1, transform: 'scaleX(1)' }, { opacity: 1, transform: 'scaleX(1)', offset: .45 }, { opacity: 0, transform: 'scaleX(0)' }], { duration: 1100, easing: 'ease-in' });
    }
    if (dead) fxDefeat(tile, port, c, sz);
  }
  function fxDefeat(tile, port, c, sz) {
    var ring = fxEl('ring', '', c[0] - sz / 2, c[1] - sz / 2); ring.style.width = ring.style.height = sz + 'px';
    fxAnim(ring, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(.7)', opacity: 1, offset: .25 }, { transform: 'scale(2.1)', opacity: 0 }], { duration: 900, delay: 260, easing: 'ease-out', fill: 'backwards' });
    for (var i = 0; i < 14; i++) {
      var ang = i / 14 * Math.PI * 2 + Math.random() * .3, dist = sz * (.7 + Math.random() * .7), pt = fxEl('p' + (i % 3 ? '' : ' gold'), '', c[0], c[1]);
      fxAnim(pt, [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + (Math.cos(ang) * dist).toFixed(1) + 'px,' + (Math.sin(ang) * dist).toFixed(1) + 'px) scale(.2)', opacity: 0 }], { duration: 700 + Math.random() * 400, delay: 300, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'backwards' });
    }
    var t = fxEl('banner', 'Besiegt', c[0] + sz * .6, c[1]);
    fxAnim(t, [{ transform: 'translate(-30%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-30%,-50%) scale(1.08)', opacity: 1, offset: .2 }, { transform: 'translate(-30%,-50%) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-30%,-80%) scale(1)', opacity: 0 }], { duration: 1600, delay: 380, fill: 'backwards' });
    tile.animate([{ filter: 'grayscale(0) brightness(1.6)', opacity: 1 }, { filter: 'grayscale(.6)', opacity: .45 }], { duration: 900, delay: 300, easing: 'ease-in', fill: 'backwards' });
  }

  /* Karte gekauft: Münzen fliegen zur Karte, die Karte hebt ab und fliegt auf die Ablage, der Markt rückt nach */
  function fxBuy(pre) {
    var tm = isT(), from = pre.buyRect, fc = mid(from), goldEl = matPart('.gold'), dest = (tm && matPart('.swt-stack.ablage .swt-stack-slot')) || matPart('.swt-pile:last-child') || matPart('.swt-port');
    if (!dest) return;
    var land = tm && dest.classList.contains('swt-stack-slot'), topEl = land && dest.querySelector('.swt-stack-top');
    if (topEl) { topEl.style.visibility = 'hidden'; setTimeout(function () { topEl.style.visibility = ''; }, 1120); }
    var tc = mid(dest.getBoundingClientRect());
    if (goldEl) {
      var gc = mid(goldEl.getBoundingClientRect()), coins = Math.max(2, Math.min(6, Math.ceil(pre.cost / 2)));
      goldEl.animate([{ transform: 'none' }, { transform: 'scale(1.3)', filter: 'brightness(1.6)', offset: .3 }, { transform: 'none' }], { duration: 460 });
      var gt = fxEl('gold', '−' + pre.cost + ' Gold', gc[0], gc[1] - 18);
      fxAnim(gt, [{ transform: 'translate(-50%,-50%)', opacity: 0 }, { transform: 'translate(-50%,-90%)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-190%)', opacity: 0 }], { duration: 1000, easing: 'ease-out' });
      for (var i = 0; i < coins; i++) {
        var cn = fxEl('coin', '', gc[0], gc[1]), dx = fc[0] - gc[0] + (i - coins / 2) * 6, dy = fc[1] - gc[1], lift = -60 - i * 8;
        fxAnim(cn, [{ transform: 'translate(0,0) scale(.7)', opacity: 0 }, { transform: 'translate(' + (dx * .5) + 'px,' + (dy * .5 + lift) + 'px) scale(1.1)', opacity: 1, offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.6)', opacity: .2 }], { duration: 460, delay: i * 55, easing: 'ease-in-out', fill: 'backwards' });
      }
    }
    var W = 150, H = 226, s0 = tm ? Math.max(.4, Math.min(1, from.height / H)) : Math.max(.45, Math.min(.9, from.height * 1.25 / H));
    var w = document.createElement('div'); w.className = 'swfx-fly'; w.innerHTML = staticCard(pre.buyId, pre.cost); fxLayer().appendChild(w);
    var T = function (x, y, s, r) { return 'translate(' + (x - W / 2).toFixed(1) + 'px,' + (y - H / 2).toFixed(1) + 'px) scale(' + s + ') rotate(' + r + 'deg)'; };
    var mx = (fc[0] + tc[0]) / 2 + (tc[0] < fc[0] ? -30 : 30), my = Math.min(fc[1], tc[1]) - 70;
    fxAnim(w, [
      { transform: T(fc[0], fc[1], s0 * .8, 0), opacity: 0, offset: 0 },
      { transform: T(fc[0], fc[1], s0, 0), opacity: 1, offset: .12 },
      { transform: T(fc[0], fc[1] - 22, s0 * 1.12, -3), opacity: 1, offset: .38 },
      { transform: T(mx, my, s0 * .8, 5), opacity: 1, offset: .7 },
      land ? { transform: T(tc[0], tc[1], dest.offsetWidth / W, 0), opacity: 1, offset: 1 } : { transform: T(tc[0], tc[1], .16, 12), opacity: .15, offset: 1 }
    ], { duration: 1150, easing: 'cubic-bezier(.4,0,.35,1)', fill: 'forwards' });
    w.firstChild.animate([{ boxShadow: '0 6px 16px rgb(0 0 0 / .55)' }, { boxShadow: '0 18px 44px rgb(0 0 0 / .6), 0 0 30px rgb(243 195 90 / .85)', offset: .35 }, { boxShadow: '0 10px 24px rgb(0 0 0 / .5), 0 0 16px rgb(243 195 90 / .4)' }], { duration: 1150, fill: 'forwards' });
    if (land) setTimeout(function () { if (w.isConnected) w.remove(); }, 1150);
    setTimeout(function () {
      var d = matPart('.swt-pile:last-child') || matPart('.swt-port'); if (!d) return;
      d.animate([{ transform: 'none' }, { transform: 'scale(1.22)', filter: 'brightness(1.7)', offset: .35 }, { transform: 'none' }], { duration: 420 });
      var dc = mid(d.getBoundingClientRect()), pl = fxEl('gold', '+1', dc[0], dc[1] - 14);
      fxAnim(pl, [{ transform: 'translate(-50%,-50%)', opacity: 0 }, { transform: 'translate(-50%,-110%)', opacity: 1, offset: .3 }, { transform: 'translate(-50%,-200%)', opacity: 0 }], { duration: 800 });
    }, 1080);
  }
  /* Feilscherin: die Karte sinkt unter den Marktstapel */
  function fxSwapOut(pre) {
    var r = pre.swapRect, c = mid(r), head = (isT() && root.querySelector('.swt-stack.mstack .swt-stack-slot')) || root.querySelector('.swt-marketcol .swt-colhead'), t = head ? mid(head.getBoundingClientRect()) : [c[0], c[1] - 80];
    var W = 150, H = 226, s0 = Math.max(.45, Math.min(.9, r.height * 1.25 / H)), w = document.createElement('div');
    w.className = 'swfx-fly'; w.innerHTML = staticCard(pre.swapId, SW.CARDS[pre.swapId].k); fxLayer().appendChild(w);
    var T = function (x, y, s, rr) { return 'translate(' + (x - W / 2).toFixed(1) + 'px,' + (y - H / 2).toFixed(1) + 'px) scale(' + s + ') rotateY(' + rr + 'deg)'; };
    fxAnim(w, [{ transform: T(c[0], c[1], s0, 0), opacity: 1 }, { transform: T((c[0] + t[0]) / 2, (c[1] + t[1]) / 2 - 30, s0 * .7, 90), opacity: 1, offset: .55 }, { transform: T(t[0], t[1], .18, 180), opacity: 0 }], { duration: 760, easing: 'ease-in-out', fill: 'forwards' });
  }
  /* Marktkarten rechts von der Lücke rücken nach, die neue Karte wird aufgedeckt */
  function fxShiftMarket(pre) {
    var els = root.querySelectorAll('.swt-market:not(.dauer) .swm'), A = pre.S, B = U.S, g = pre.gap;
    if (!els.length || B.auslage.length > A.auslage.length) return;
    for (var j = g; j < els.length; j++) {
      var oldR = pre.mk[j + 1], el = els[j];
      if (oldR && j < els.length - (B.auslage.length === A.auslage.length ? 1 : 0)) {
        var nr = el.getBoundingClientRect(), dx = oldR.left - nr.left, dy = oldR.top - nr.top;
        if (dx || dy) el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 460, delay: 140 + (j - g) * 30, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards' });
      }
    }
    if (B.auslage.length === A.auslage.length) {
      var last = els[els.length - 1], ms = isT() && root.querySelector('.swt-stack.mstack .swt-stack-slot');
      if (ms && shown(ms)) { fxFromDeck(ms, last, cardBack('held'), 520); return; }
      last.animate([{ transform: 'perspective(600px) rotateY(-90deg) translateY(-10px)', opacity: 0, filter: 'brightness(2)' }, { transform: 'perspective(600px) rotateY(0) translateY(0)', opacity: 1, filter: 'none' }], { duration: 520, delay: 520, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
    }
  }

  /* Ort geläutert: goldener Lichtring, Strahlen, die Verderbnis steigt als Splitter auf; niederkämpfen mit rotem Hieb */
  function fxPurify(o, from, to, mit, segenBack) {
    var svg = root.querySelector('.swt-board'); if (!svg) return;
    var P = POS[o], x = P[0], y = P[1], cap = U.S.bal.cap, col = mit ? '#E0705E' : '#F3C35A', hi = mit ? '#FFE2DA' : '#FFF4D6';
    var g = '<g class="swfx-b" pointer-events="none">';
    g += '<circle class="fx-glow" cx="' + x + '" cy="' + y + '" r="' + (NR + 10) + '" fill="url(#swGlow' + (mit ? 'R' : 'Y') + ')"/>';
    g += '<circle class="fx-ring" cx="' + x + '" cy="' + y + '" r="' + NR + '" fill="none" stroke="' + col + '" stroke-width="6"/>';
    g += '<circle class="fx-ring2" cx="' + x + '" cy="' + y + '" r="' + NR + '" fill="none" stroke="' + hi + '" stroke-width="2.5"/>';
    var rays = ''; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, r1 = NR + 6, r2 = NR + (i % 2 ? 20 : 30); rays += 'M' + (x + Math.cos(a) * r1).toFixed(1) + ' ' + (y + Math.sin(a) * r1).toFixed(1) + 'L' + (x + Math.cos(a) * r2).toFixed(1) + ' ' + (y + Math.sin(a) * r2).toFixed(1); }
    g += '<path class="fx-rays" d="' + rays + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round" fill="none"/>';
    if (mit) g += '<path class="fx-cut" d="M' + (x - NR * .85) + ' ' + (y + NR * .7) + 'L' + (x + NR * .85) + ' ' + (y - NR * .7) + '" stroke="#FFF4E0" stroke-width="5" stroke-linecap="round" fill="none" stroke-dasharray="160" stroke-dashoffset="160"/>';
    for (var k = to; k < from; k++) {
      var gx = x - (cap - 1) * 12 + k * 24, gy = y + 31;
      if (mit) {
        var fr = [[0, -8, 7, 0, 0, 0], [7, 0, 0, 8, 0, 0], [0, 8, -7, 0, 0, 0], [-7, 0, 0, -8, 0, 0]];
        fr.forEach(function (f, n) { g += '<path class="fx-frag" data-n="' + n + '" d="M' + gx + ' ' + gy + 'l' + f[0] + ' ' + f[1] + 'L' + (gx + f[2]) + ' ' + (gy + f[3]) + 'Z" fill="#A273E6" stroke="#E4D2FF" stroke-width="1"/>'; });
      } else {
        g += '<path class="fx-dia" d="M' + gx + ' ' + (gy - 8) + 'l7 8l-7 8l-7-8Z" fill="#A273E6" stroke="#E4D2FF" stroke-width="1.4"/>';
        for (var q = 0; q < 5; q++) g += '<circle class="fx-spark" data-a="' + (q * 72 + 20) + '" cx="' + gx + '" cy="' + gy + '" r="2.2" fill="#FFF4D6"/>';
      }
    }
    if (segenBack) {
      var sy = y + NR + 18;
      g += '<rect class="fx-ban" x="' + (x - 80) + '" y="' + (sy - 15) + '" width="160" height="30" rx="15" fill="rgb(243 195 90 / .22)" stroke="#FFF4D6" stroke-width="3"/>';
      g += '<text class="fx-txt" x="' + x + '" y="' + (y - NR - 12) + '" text-anchor="middle">✦ Segen kehrt zurück</text>';
    }
    svg.insertAdjacentHTML('beforeend', g + '</g>');
    var G = svg.lastElementChild, q1 = function (s) { return [].slice.call(G.querySelectorAll(s)); };
    var box = function (el) { el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center'; return el; };
    q1('.fx-glow').forEach(function (e) { box(e).animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: .95, transform: 'scale(1.1)', offset: .3 }, { opacity: 0, transform: 'scale(1.4)' }], { duration: 1100, easing: 'ease-out', fill: 'both' }); });
    q1('.fx-ring').forEach(function (e) { box(e).animate([{ opacity: 1, transform: 'scale(.9)' }, { opacity: 0, transform: 'scale(1.75)' }], { duration: 850, easing: 'cubic-bezier(.1,.6,.3,1)', fill: 'both' }); });
    q1('.fx-ring2').forEach(function (e) { box(e).animate([{ opacity: 1, transform: 'scale(.95)' }, { opacity: 0, transform: 'scale(1.45)' }], { duration: 850, delay: 160, easing: 'cubic-bezier(.1,.6,.3,1)', fill: 'both' }); });
    q1('.fx-rays').forEach(function (e) { box(e).animate([{ opacity: 0, transform: 'scale(.8) rotate(0deg)' }, { opacity: 1, transform: 'scale(1) rotate(8deg)', offset: .3 }, { opacity: 0, transform: 'scale(1.25) rotate(20deg)' }], { duration: 1000, delay: 60, easing: 'ease-out', fill: 'both' }); });
    q1('.fx-cut').forEach(function (e) { e.animate([{ strokeDashoffset: 160, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .35 }, { strokeDashoffset: 0, opacity: 0 }], { duration: 620, easing: 'ease-out', fill: 'both' }); });
    q1('.fx-dia').forEach(function (e, n) { box(e).animate([{ opacity: 1, transform: 'translateY(0) scale(1) rotate(0deg)' }, { opacity: 1, transform: 'translateY(-18px) scale(1.25) rotate(45deg)', offset: .35 }, { opacity: 0, transform: 'translateY(-54px) scale(.3) rotate(180deg)' }], { duration: 1000, delay: 120 + n * 90, easing: 'ease-out', fill: 'both' }); });
    q1('.fx-spark').forEach(function (e) { var a = Number(e.getAttribute('data-a')) * Math.PI / 180; e.animate([{ opacity: 0, transform: 'translate(0,0)' }, { opacity: 1, transform: 'translate(' + (Math.cos(a) * 8).toFixed(1) + 'px,' + (Math.sin(a) * 8 - 20).toFixed(1) + 'px)', offset: .4 }, { opacity: 0, transform: 'translate(' + (Math.cos(a) * 20).toFixed(1) + 'px,' + (Math.sin(a) * 20 - 46).toFixed(1) + 'px)' }], { duration: 950, delay: 220, easing: 'ease-out', fill: 'both' }); });
    q1('.fx-frag').forEach(function (e) { var n = Number(e.getAttribute('data-n')), d = [[0, -1], [1, 0], [0, 1], [-1, 0]][n]; box(e).animate([{ opacity: 1, transform: 'translate(0,0) rotate(0deg)' }, { opacity: 0, transform: 'translate(' + (d[0] * 26 + 6) + 'px,' + (d[1] * 22 - 18) + 'px) rotate(' + (n % 2 ? 140 : -140) + 'deg)' }], { duration: 780, delay: 200, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }); });
    q1('.fx-ban').forEach(function (e) { e.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: .2, offset: .45 }, { opacity: 1, offset: .65 }, { opacity: 0 }], { duration: 1500, delay: 300, fill: 'both' }); });
    q1('.fx-txt').forEach(function (e) { box(e).animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)', offset: .2 }, { opacity: 1, transform: 'translateY(-4px)', offset: .75 }, { opacity: 0, transform: 'translateY(-14px)' }], { duration: 1800, delay: 300, fill: 'both' }); });
    var ortG = svg.querySelector('.swt-ort[data-ort="' + o + '"] > .swt-ort-art'); if (ortG) { ortG.style.transformBox = 'view-box'; ortG.style.transformOrigin = '0 0'; } if (ortG) ortG.animate([{ transform: 'translate(' + (x - 21) + 'px,' + (y - 54) + 'px) scale(.7)' }, { transform: 'translate(' + (x - 21 - 2.1) + 'px,' + (y - 54 - 4) + 'px) scale(.77)', offset: .35 }, { transform: 'translate(' + (x - 21) + 'px,' + (y - 54) + 'px) scale(.7)' }], { duration: 700, delay: 100 });
    setTimeout(function () { if (G.isConnected) G.remove(); }, 2300);
  }

  /* Schattenuhr: Zeiger rückt weich vor; beim Schlag glüht das Ziffernblatt und eine Welle läuft durchs Tal */
  function fxClock(A, B, strike) {
    var svg = root.querySelector('.swt-board'), hand = svg && svg.querySelector('.swt-clock-hand'); if (!hand) return;
    var a = clockInfo(A), b = clockInfo(B); if (!a.on || !b.on) return;
    var from = a.f * 360, to = b.f * 360; if (to < from) to += 360;
    if (Math.abs(to - from) > 0.5) { hand.style.transformBox = 'view-box'; hand.style.transformOrigin = CX + 'px ' + CY + 'px'; hand.animate([{ transform: 'rotate(' + from + 'deg)' }, { transform: 'rotate(' + (to - 3) + 'deg)', offset: .8 }, { transform: 'rotate(' + to + 'deg)' }], { duration: strike ? 1400 : 700, easing: 'cubic-bezier(.5,0,.3,1)' }); }
    if (!strike) return;
    var rim = svg.querySelector('.swt-clock-rim');
    if (rim) rim.animate([{ stroke: '#7A6440', strokeWidth: 3.5 }, { stroke: '#E4D2FF', strokeWidth: 7, offset: .25 }, { stroke: '#A273E6', strokeWidth: 5, offset: .6 }, { stroke: '#7A6440', strokeWidth: 3.5 }], { duration: 1600, delay: 900 });
    svg.insertAdjacentHTML('beforeend', '<g class="swfx-b" pointer-events="none"><circle class="fx-w1" cx="' + CX + '" cy="' + CY + '" r="90" fill="none" stroke="#A273E6" stroke-width="5"/><circle class="fx-w2" cx="' + CX + '" cy="' + CY + '" r="90" fill="none" stroke="#E4D2FF" stroke-width="2"/></g>');
    var G = svg.lastElementChild;
    [].forEach.call(G.querySelectorAll('circle'), function (c, i) { fxSvgBox(c).animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)', offset: .1 }, { opacity: 0, transform: 'scale(3.1)' }], { duration: 1500, delay: 1000 + i * 200, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'both' }); });
    setTimeout(function () { if (G.isConnected) G.remove(); }, 3200);
  }
  /* Schergen: Hieb und Zerfallen auf dem Brett, Erscheinen aus Rauch, Pulsieren beim Wüten */
  function fxSvgBox(el) { el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center'; return el; }
  function fxMinionOut(m, j, dmg, slain, alive) {
    var svg = root.querySelector('.swt-board'); if (!svg || j < 0) return;
    var P = minPos(m.o, j), x = P[0], y = P[1], gone = !alive;
    var g = '<g class="swfx-b" pointer-events="none">';
    if (gone) g += '<g class="fx-ghost">' + minionToken(m, x, y, true) + '</g>';
    if (slain || alive) g += '<path class="fx-cut" d="M' + (x - 20) + ' ' + (y - 18) + 'L' + (x + 20) + ' ' + (y + 18) + '" stroke="#FFF4E0" stroke-width="4" stroke-linecap="round" fill="none" stroke-dasharray="70" stroke-dashoffset="70"/><path class="fx-cut" d="M' + (x + 18) + ' ' + (y - 20) + 'L' + (x - 16) + ' ' + (y + 20) + '" stroke="#FFF4E0" stroke-width="4" stroke-linecap="round" fill="none" stroke-dasharray="70" stroke-dashoffset="70"/>';
    if (gone) { g += '<circle class="fx-ring" cx="' + x + '" cy="' + y + '" r="16" fill="none" stroke="' + (slain ? '#E0705E' : '#A273E6') + '" stroke-width="4"/>'; for (var i = 0; i < 8; i++) g += '<circle class="fx-p" data-a="' + (i * 45 + 10) + '" cx="' + x + '" cy="' + y + '" r="2.6" fill="' + (i % 2 ? '#FFD7CF' : '#A273E6') + '"/>'; }
    if (slain || alive) g += '<text class="fx-num" x="' + (x + 2) + '" y="' + (y - 20) + '" text-anchor="middle">−' + dmg + '</text>';
    else g += '<text class="fx-num flee" x="' + x + '" y="' + (y - 20) + '" text-anchor="middle">flieht</text>';
    svg.insertAdjacentHTML('beforeend', g + '</g>');
    var G = svg.lastElementChild, q = function (sel) { return [].slice.call(G.querySelectorAll(sel)); };
    q('.fx-cut').forEach(function (e, i) { e.animate([{ strokeDashoffset: 70, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .4 }, { strokeDashoffset: 0, opacity: 0 }], { duration: 560, delay: i * 90, easing: 'ease-out', fill: 'both' }); });
    q('.fx-ghost').forEach(function (e) { fxSvgBox(e).animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.18)', offset: .3 }, { opacity: 0, transform: 'scale(.4) rotate(25deg)' }], { duration: 760, delay: slain ? 160 : 0, easing: 'ease-in', fill: 'both' }); });
    q('.fx-ring').forEach(function (e) { fxSvgBox(e).animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: .2 }, { opacity: 0, transform: 'scale(2.4)' }], { duration: 760, delay: 260, easing: 'ease-out', fill: 'both' }); });
    q('.fx-p').forEach(function (e) { var a = Number(e.getAttribute('data-a')) * Math.PI / 180; e.animate([{ opacity: 1, transform: 'translate(0,0)' }, { opacity: 0, transform: 'translate(' + (Math.cos(a) * 30).toFixed(1) + 'px,' + (Math.sin(a) * 30 - 8).toFixed(1) + 'px)' }], { duration: 700, delay: 280, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }); });
    q('.fx-num').forEach(function (e) { fxSvgBox(e).animate([{ opacity: 0, transform: 'translateY(6px) scale(.6)' }, { opacity: 1, transform: 'translateY(-4px) scale(1.15)', offset: .2 }, { opacity: 1, transform: 'translateY(-10px) scale(1)', offset: .7 }, { opacity: 0, transform: 'translateY(-20px)' }], { duration: 1200, delay: 100, fill: 'both' }); });
    if (alive) { var t = svg.querySelector('.swt-min[data-mid="' + m.id + '"]'); if (t) fxSvgBox(t).animate([{ transform: 'none' }, { transform: 'translateX(-4px) rotate(-6deg)' }, { transform: 'translateX(3px) rotate(4deg)' }, { transform: 'none' }], { duration: 380, delay: 100 }); }
    setTimeout(function () { if (G.isConnected) G.remove(); }, 2000);
  }
  function fxMinionIn(m) {
    var svg = root.querySelector('.swt-board'), t = svg && svg.querySelector('.swt-min[data-mid="' + m.id + '"]'); if (!t) return;
    var c = t.querySelector('circle'), x = Number(c.getAttribute('cx')), y = Number(c.getAttribute('cy'));
    svg.insertAdjacentHTML('beforeend', '<g class="swfx-b" pointer-events="none"><circle class="fx-smoke" cx="' + x + '" cy="' + y + '" r="18" fill="url(#swGlowV)"/><circle class="fx-ring" cx="' + x + '" cy="' + y + '" r="16" fill="none" stroke="#A273E6" stroke-width="3"/></g>');
    var G = svg.lastElementChild;
    fxSvgBox(G.querySelector('.fx-smoke')).animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.6)', offset: .35 }, { opacity: 0, transform: 'scale(2.2)' }], { duration: 1000, easing: 'ease-out', fill: 'both' });
    fxSvgBox(G.querySelector('.fx-ring')).animate([{ opacity: 1, transform: 'scale(2.2)' }, { opacity: 0, transform: 'scale(.9)' }], { duration: 700, easing: 'ease-in', fill: 'both' });
    fxSvgBox(t).animate([{ opacity: 0, transform: 'scale(.2) rotate(-30deg)' }, { opacity: 1, transform: 'scale(1.2) rotate(6deg)', offset: .6 }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 250, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
    setTimeout(function () { if (G.isConnected) G.remove(); }, 1600);
  }
  function fxMinionPulse() {
    var svg = root.querySelector('.swt-board'); if (!svg) return;
    [].forEach.call(svg.querySelectorAll('.swt-min'), function (t, i) { fxSvgBox(t).animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(1.3)', filter: 'drop-shadow(0 0 6px #C2463A) brightness(1.4)', offset: .4 }, { transform: 'none', filter: 'none' }], { duration: 700, delay: i * 120 }); });
  }

  /* ---------------- Ausbildung: Waffenmeisterin Elaine führt Schritt für Schritt ---------------- */
  function tutHand(S, d) { var h = S.heroes[S.turn], c = h.hand.filter(function (x) { return x.d === d; })[0]; return c ? '.swt-hand [data-sw="play"][data-u="' + c.u + '"]' : null; }
  function tutHas(S, d) { return S.heroes[S.turn].hand.some(function (x) { return x.d === d; }); }
  function tutPlay(a, S, d) { if (a.t !== 'play') return false; var c = S.heroes[S.turn].hand.filter(function (x) { return x.u === a.u; })[0]; return !!c && (!d || c.d === d); }
  function tutPuppe(S) { return S.villains[0]; }
  function tutHit(S) { return !!(S.ts.hit && S.ts.hit.puppe); }
  function tutMarkt(S) { var i = S.auslage.indexOf('wuerfelbecher'); return i >= 0 ? '[data-sw="buy"][data-i="' + i + '"]' : null; }
  var TUT_BANN = null;
  var TUT = [
    { t: 'Willkommen in der Wacht', info: true, hl: '.swt-vt[data-v="puppe"]',
      x: 'Ich bin Elaine, Waffenmeisterin von Camelot. Heute zeige ich dir, wie die Wacht kämpft. Oben wartet dein Gegner: die Trainingspuppe. Sie wehrt sich kaum, hält aber einiges aus. Besiege sie, dann bist du bereit für das erste Kapitel.' },
    { t: 'Sieg und Niederlage', info: true, hl: '.swt-meter',
      x: 'In echten Partien kämpft ihr gegen Bösewichte. Ihr gewinnt, wenn alle besiegt sind. Ihr verliert, wenn die Verzweiflung hier oben auf 8 steigt oder der Marktstapel leer ist. Heute kann dir nicht viel passieren.' },
    { t: 'Das ist Brakka', info: true, hl: '.swt-herocard',
      x: 'Brakka, die Klingenwächterin, ist deine Heldin. Links siehst du ihre Lebenspunkte und ihre Fähigkeit Kampfrausch: Bringen deine Karten in einem Zug 4 oder mehr Angriff, bekommst du +1 Angriff dazu. In echten Partien spielt ihr mit 2 bis 4 Helden, wahlweise alle selbst oder mit Bots.' },
    { t: 'Logres und seine Segen', info: true, hl: '[data-ort="burg"]',
      x: 'In der Mitte liegt Logres mit sechs Orten aus den alten Sagen. Brakka steht in Camelot. Jeder Ort segnet euch, solange dort höchstens 1 Verderbnis liegt. Camelot gibt +1 Angriff, an deinem eigenen Ort sogar doppelt. Deshalb hast du schon 2 Angriff, bevor du eine Karte spielst.' },
    { t: 'Spiel den Sold', hl: function (S) { return tutHand(S, 'sold'); }, ok: function (a, S) { return tutPlay(a, S, 'sold') || a.t === 'treasures'; }, done: function (S) { return S.ts.played.some(function (c) { return c.d === 'sold'; }); },
      x: 'Unten liegen deine fünf Handkarten. Tippe auf einen Sold. Er bringt 1 Gold, und mit Gold kaufst du neue Karten.' },
    { t: 'Alle Schätze auf einmal', hl: '[data-sw="treasures"]', ok: function (a, S) { return a.t === 'treasures' || tutPlay(a, S, 'sold'); }, done: function (S) { return !tutHas(S, 'sold'); },
      x: 'Mit „Schätze spielen“ legst du alle Karten aus, die nur Gold bringen, auf einen Schlag. Probier es für den zweiten Sold.' },
    { t: 'Spiel den Hieb', hl: function (S) { return tutHand(S, 'hieb'); }, ok: function (a, S) { return tutPlay(a, S, 'hieb'); }, done: function (S) { return !tutHas(S, 'hieb'); },
      x: 'Der Hieb ist eine Waffe und bringt +2 Angriff. Mit Angriff triffst du Bösewichte.' },
    { t: 'Der Gildenbonus', hl: function (S) { return tutHand(S, 'soeldnerklinge'); }, ok: function (a, S) { return tutPlay(a, S, 'soeldnerklinge'); }, done: function (S) { return !tutHas(S, 'soeldnerklinge'); },
      x: 'Jede Karte gehört zu einer Gilde: Klinge, Licht, Münze oder Schatten. Die Söldnerklinge hat einen Gildenbonus: Lag in diesem Zug schon eine Klinge-Karte, bringt sie +1 Angriff mehr. Der Hieb war eine Klinge, deshalb trägt die Söldnerklinge das Schild „Kombo“. Spiel sie.' },
    { t: 'Kampfrausch!', info: true, hl: '.swt-res .atk',
      x: function (S) { return 'Hieb und Söldnerklinge haben zusammen ' + S.ts.gen + ' Angriff gebracht. Ab 4 löst Brakkas Kampfrausch aus: +1 Angriff. Mit dem Segen von Camelot hast du jetzt ' + S.ts.angriff + ' Angriff. Später kommen Karten dazu, die solche Ketten noch stärker belohnen.'; } },
    { t: 'Die Fackel', hl: function (S) { return tutHand(S, 'fackel'); }, ok: function (a, S) { return tutPlay(a, S, 'fackel'); }, done: function (S) { return !tutHas(S, 'fackel'); },
      x: 'Spiel auch die Fackel: +1 Angriff und +1 Licht. Licht brauchst du gleich im nächsten Zug.' },
    { t: 'Greif an', hl: ['.swt-vt[data-v="puppe"]', '.sw-sheet [data-s="go"]'], ok: function (a) { return a.t === 'attack'; }, done: function (S) { var v = tutPuppe(S); return v.lp < v.max; },
      x: 'Tippe oben auf die Trainingspuppe. Im Fenster stellst du ein, wie viel Angriff du einsetzt, und bestätigst mit „Schaden zufügen“.' },
    { t: 'Volltreffer', info: true, hl: '.swt-vt[data-v="puppe"]',
      x: function (S) { var v = tutPuppe(S); return 'Die Puppe hat ' + (v.max - v.lp) + ' Schaden genommen, einen mehr, als du Angriff hattest. Greifst du einen Bösewicht an seinem Hort an, dem Ort, an dem er haust, macht dein erster Angriff im Zug +1 Schaden. Der Hort der Puppe ist Camelot.'; } },
    { t: 'Der Markt', hl: function (S) { return [tutMarkt(S), '.sw-sheet [data-s="buy"]']; }, ok: function (a, S) { return a.t === 'buy' && a.src && a.src.from === 'auslage' && S.auslage[a.src.i] === 'wuerfelbecher'; }, done: function (S) { return S.ts.buys > 0; },
      x: 'Rechts liegt der Markt. Du hast 2 Gold. Der Würfelbecher kostet eigentlich 3, aber solange Caerleon gesegnet ist, die Stadt der Händler, wird dein erster Kauf in jedem Zug 1 Gold billiger. Kauf den Würfelbecher.' },
    { t: 'Dein Deck wächst', info: true, hl: '.swt-piles',
      x: 'Gekaufte Karten kommen auf deinen Ablagestapel. Ist dein Nachziehstapel leer, wird die Ablage gemischt und ist dein neuer Stapel. So wird dein Deck mit jedem Kauf stärker. Gold, Angriff und Licht, die du nicht nutzt, verfallen am Ende deines Zugs.' },
    { t: 'Zug beenden', hl: '[data-sw="end"]', ok: function (a) { return a.t === 'end'; }, done: function (S) { return S.phase === 'schatten' || S.round > 1; },
      x: 'Mehr gibt es in diesem Zug nicht zu tun. Beende deinen Zug. Brakka zieht dann gleich fünf neue Karten.' },
    { t: 'Die Schattenphase', hl: '.sw-sheet [data-s="reveal"]', ok: function (a) { return a.t === 'reveal'; }, done: function (S) { return S.round > 1 || (S.phase === 'schatten' && S.shadowLeft === 0); },
      x: 'Nach jedem Heldenzug regen sich die Schatten. Die Schattenstufe oben sagt, wie viele Schattenkarten aufgedeckt werden, gerade ist es eine. Deck sie auf.' },
    { t: 'Eine Ortskarte', hl: ['[data-ort="hain"]', '.sw-sheet [data-s="next"]'], ok: function (a) { return a.t === 'next'; }, done: function (S) { return S.round > 1 && S.phase === 'held'; },
      x: 'Die Karte bringt 1 Verderbnis nach Brocéliande. Stünde dort ein Held, verlöre er 2 LP. Erreicht ein Ort 4 Verderbnis, quillt er über: Seine Nachbarn bekommen Verderbnis, und die Verzweiflung steigt. Tippe auf „Weiter“, dann bist du wieder dran.' },
    { t: 'Verderbnis kostet Segen', info: true, hl: '[data-ort="mine"]',
      x: 'Schau auf Dinas Emrys, die alte Mine: Dort liegen 2 Verderbnis, ihr Segen ist erloschen, sie gibt dir kein Gold. Brocéliande dagegen hat nur 1 und schenkt dir weiter +1 Licht. Zeit, Dinas Emrys zu läutern.' },
    { t: 'Licht sammeln', hl: function (S) { return tutHand(S, 'lichtfunke'); }, ok: function (a, S) { return tutPlay(a, S, 'lichtfunke'); }, done: function (S) { return !tutHas(S, 'lichtfunke'); },
      x: 'Spiel beide Lichtfunken. Jeder bringt 2 Licht.' },
    { t: 'Läutern', hl: ['[data-ort="mine"]', '.sw-sheet [data-s="l"]'], ok: function (a) { return a.t === 'purify' && a.o === 'mine' && !a.mitAngriff; }, done: function (S) { return S.orte.mine === 0; },
      x: 'Tippe auf Dinas Emrys und läutere den Ort zweimal. Jede Verderbnis kostet 1 Licht. Du kannst jeden Ort läutern, auch wenn du nicht dort stehst. Mit 2 Angriff ließe sich Verderbnis auch niederkämpfen.' },
    { t: 'Die übrigen Karten', hl: '.swt-hand .swk', ok: function (a) { return a.t === 'play' || a.t === 'treasures'; }, done: function (S) { return !S.heroes[S.turn].hand.length; },
      x: 'Dinas Emrys ist rein und segnet dich ab dem nächsten Zug wieder mit Gold. Spiel jetzt den Sold, den Hieb und den Schildwall. Der Schildwall fängt in der nächsten Schattenphase 2 Schaden ab.' },
    { t: 'Licht bannen', hl: '[data-sw="bannen"]', ok: function (a) { return a.t === 'bannen'; }, done: function (S) { return S.ts.licht < S.bal.bann; }, bann: true,
      x: 'Übriges Licht kannst du bannen: 2 Licht werden zu 1 Angriff. Tippe auf „Bannen“.' },
    { t: 'Noch ein Angriff', hl: ['.swt-vt[data-v="puppe"]', '.sw-sheet [data-s="go"]'], ok: function (a) { return a.t === 'attack'; }, done: tutHit,
      x: 'Greif die Puppe wieder an, mit allem, was du hast.' },
    { t: 'Zug beenden', hl: '[data-sw="end"]', ok: function (a) { return a.t === 'end'; }, done: function (S) { return S.phase === 'schatten' || S.round > 2; },
      x: 'Dir bleibt 1 Gold, das reicht für nichts im Markt und verfällt gleich. Plane deine Käufe so, dass du dein Gold ausgibst. Beende jetzt deinen Zug.' },
    { t: 'Die Schatten', hl: '.sw-sheet [data-s="reveal"]', ok: function (a) { return a.t === 'reveal'; }, done: function (S) { return S.round > 2 || (S.phase === 'schatten' && S.shadowLeft === 0); },
      x: 'Deck die nächste Schattenkarte auf.' },
    { t: 'Eine Wut-Karte', hl: '.sw-sheet [data-s="next"]', ok: function (a) { return a.t === 'next'; }, done: function (S) { return S.round > 2 && S.phase === 'held'; },
      x: 'Das ist eine Wut-Karte der Puppe. Jeder Bösewicht mischt eigene Wut-Karten ins Schattendeck, echte Bösewichte vier Stück mit ganz eigenen Wirkungen. Der Strohhieb hätte Brakka 1 LP gekostet, aber dein Schildwall hat ihn abgefangen.' },
    { t: 'Würfelkarten', info: true, hl: function (S) { return tutHand(S, 'schicksalsklinge'); },
      x: 'In deiner Hand liegt die Schicksalsklinge, eine Würfelkarte. Sie bringt sicher +2 Angriff, und dann würfelst du: Bei 1 oder 2 kommt nichts dazu, bei 3 oder 4 +1, bei 5 oder 6 +3 Angriff. Würfelkarten sind selten, sie bringen ein wenig Glück ins Spiel.' },
    { t: 'Würfle!', hl: function (S) { return tutHand(S, 'schicksalsklinge'); }, ok: function (a, S) { return tutPlay(a, S, 'schicksalsklinge'); }, done: function (S) { return !tutHas(S, 'schicksalsklinge'); },
      x: 'Spiel die Schicksalsklinge.' },
    { t: 'Das Ergebnis', info: true, hl: '.swt-res .atk',
      x: function (S) { var e = (S.wuerfe || []).slice(-1)[0], tab = SW.CARDS.schicksalsklinge.wurf, b = e ? tab[SW.wurfStufe(tab, e.w)] : null; return (e ? 'Eine ' + e.w + ': ' + (SW.effText(b) || 'diesmal nichts') + '. ' : '') + 'Mirela, die Glücksritterin, darf einmal pro Zug neu würfeln, und das Artefakt „Gezinkte Würfel“ erlaubt das jedem Helden. Auch der Würfelbecher, den du gekauft hast, ist eine Würfelkarte.'; } },
    { t: 'Jetzt du', hl: '.swt-hand .swk', ok: function (a, S) { return a.t !== 'end' || tutHit(S); }, nein: 'Greif zuerst die Puppe an, dann beendest du den Zug.', done: tutHit,
      x: function (S) { return 'Spiel deine übrigen Karten, ' + (S.bal.bannIlvar ? 'nutze dein Licht' : 'banne dein Licht') + ' und greif die Puppe an. Den Rest des Zugs machst du allein, kaufen darfst du auch.'; } },
    { t: 'Zug beenden', hl: '[data-sw="end"]', ok: function (a, S) { return a.t !== 'next' && a.t !== 'reveal' || S.phase === 'schatten'; }, done: function (S) { return S.phase === 'schatten' || S.round > 3; },
      x: 'Wenn du fertig bist, beende deinen Zug.' },
    { t: 'Auch die Schatten würfeln', hl: '.sw-sheet [data-s="reveal"]', ok: function (a) { return a.t === 'reveal'; }, done: function (S) { return S.round > 3 || (S.phase === 'schatten' && S.shadowLeft === 0); },
      x: 'Deck die Schattenkarte auf.' },
    { t: 'Das Würfelspiel der Nacht', hl: '.sw-sheet [data-s="next"]', ok: function (a) { return a.t === 'next'; }, done: function (S) { return S.round > 3 && S.phase === 'held'; },
      x: function (S) { var e = S.events.filter(function (x) { return x.wurf; }).slice(-1)[0]; return 'Manche Schattenkarten würfeln selbst. Die Tabelle auf der Karte zeigt, was bei welcher Zahl geschieht' + (e ? ', diesmal fiel eine ' + e.wurf.w + ': ' + e.wurf.tab[e.wurf.stufe].x : '') + '. Weiter geht es mit deinem Zug.'; } },
    { t: 'Gib ihr den Rest', hl: ['.swt-hand .swk', '.swt-vt[data-v="puppe"]', '.sw-sheet [data-s="go"]'], done: function (S) { return !!S.over; },
      x: function (S) { return 'Die Puppe hat nur noch ' + tutPuppe(S).lp + ' LP. Besiege sie! Das Angriffsfenster zeigt dir vorher, ob dein Angriff reicht. Reicht er nicht, beende den Zug und mach im nächsten weiter.'; } }
  ];
  TUT_BANN = TUT.filter(function (st) { return st.bann; })[0];
  /* Nur Ilvar bannt: dann erklärt die Ausbildung das, statt Brakka bannen zu lassen */
  var TUT_BANN_INFO = { t: 'Licht in Angriff?', info: true, hl: '.swt-res .light',
    x: 'Dir bleibt etwas Licht. Es verfällt am Zugende, wenn du es nicht nutzt, etwa zum Läutern oder Heilen. In Angriff verwandeln, das nennt sich Bannen, kann nur Ilvar, der Lichtweber. Alle anderen brauchen dafür ein Bannsiegel aus dem Markt.' };
  function startTutorial() {
    U.S = SW.create({ mode: 'tutorial', heroes: [{ id: 'brakka' }] });
    TUT.forEach(function (st, i) { if (st.bann || st === TUT_BANN_INFO) TUT[i] = U.S.bal.bannIlvar ? TUT_BANN_INFO : TUT_BANN; });
    U.gameSetup = { mode: 'tutorial' }; U.tut = { i: 0, ack: -1, min: false };
    U.hist = []; U.seen = U.S.rid; U.overDone = false; U.atk = null; U.matKey = null; U.lock = false; U.wurfSeen = 0; U.schmiedSeen = 0; U.wurfLetzt = null; U.pipNeu = 0; U.strSeen = U.S.straesse || 0; U.schmiedNeu = 0;
    U.view = 'game'; render();
  }
  function tutAllow(a) {
    if (!U.tut || !U.S || !U.S.tutorial || U.S.over) return true;
    var st = TUT[U.tut.i]; if (!st || a.t === 'resolve') return true;
    if (st.info) { C.toast('Lies den Hinweis der Waffenmeisterin und tippe auf „Weiter“.'); tutPulse(); return false; }
    if (st.ok && !st.ok(a, U.S)) { C.toast(st.nein || 'Folge dem Hinweis: ' + st.t + '.'); tutPulse(); return false; }
    return true;
  }
  function tutCheck() {
    if (!U.tut || !U.S || !U.S.tutorial) { tutPaint(); return; }
    var S = U.S, g = 0;
    while (U.tut.i < TUT.length && g++ < 60) {
      var st = TUT[U.tut.i];
      if (S.over) { U.tut.i = TUT.length; break; }
      if (st.info) { if (U.tut.ack === U.tut.i) { U.tut.i++; continue; } break; }
      if (st.done && st.done(S)) { U.tut.i++; continue; }
      break;
    }
    tutPaint();
  }
  function tutPulse() { var c = document.querySelector('.sw-coach'); if (!c || calm()) return; c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 360 }); }
  function tutPaint() {
    [].forEach.call(document.querySelectorAll('.sw-tut-hl'), function (e) { e.classList.remove('sw-tut-hl'); });
    var old = document.querySelector('.sw-coach');
    if (!U.tut || U.view !== 'game' || !U.S || !U.S.tutorial || U.S.over) { if (old) old.remove(); return; }
    var S = U.S, st = TUT[U.tut.i]; if (!st) { if (old) old.remove(); return; }
    var x = typeof st.x === 'function' ? st.x(S) : st.x;
    var el = old || document.createElement('div');
    el.className = 'sw-coach' + (U.tut.min ? ' min' : '') + (st.info ? ' info' : ' task');
    el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Ausbildung');
    el.innerHTML = '<div class="sw-coach-head"><span class="sw-coach-port">' + SWArt.coach() + '</span><span class="grow"><span class="swt-lbl">Ausbildung · ' + (U.tut.i + 1) + ' von ' + TUT.length + '</span><b>' + esc(st.t) + '</b></span>' +
      '<button type="button" class="sw-coach-min" data-coach="min" aria-label="' + (U.tut.min ? 'Hinweis aufklappen' : 'Hinweis einklappen') + '">' + (U.tut.min ? '▾' : '▴') + '</button></div>' +
      '<p aria-live="polite">' + esc(x) + '</p><div class="sw-coach-foot"><button type="button" class="btn small swt-btn quiet" data-coach="quit">Ausbildung beenden</button>' +
      (st.info ? '<button type="button" class="btn small swt-btn primary" data-coach="next">Weiter</button>' : '<span class="sw-coach-du">Du bist dran</span>') + '</div>';
    if (!old) { document.body.appendChild(el); el.addEventListener('click', tutClick); }
    var hl = typeof st.hl === 'function' ? st.hl(S) : st.hl, ziel = null, zielEl = null;
    [].concat(hl || []).forEach(function (sel) { if (!sel) return; [].forEach.call(document.querySelectorAll(sel), function (e) { e.classList.add('sw-tut-hl'); var r = e.getBoundingClientRect(); if (!ziel && r.width && r.height && getComputedStyle(e).visibility !== 'hidden') { ziel = r; zielEl = e; } }); });
    /* Auf kleinen Bildschirmen das Ziel ins Bild holen */
    if (zielEl && !zielEl.closest('.sw-sheet') && (ziel.top < 0 || ziel.bottom > window.innerHeight) && U.tut.scrolled !== U.tut.i + ':' + (zielEl.getAttribute('data-u') || '')) {
      U.tut.scrolled = U.tut.i + ':' + (zielEl.getAttribute('data-u') || '');
      /* nur das Fenster scrollen, nie den Spielerplatz selbst (sonst rutscht dessen Inhalt aus dem Bild) */
      try { window.scrollBy(0, ziel.top + ziel.height / 2 - window.innerHeight / 2); } catch (x) { }
      ziel = zielEl.getBoundingClientRect();
    }
    /* Der Hinweis weicht aus, wenn er das hervorgehobene Ziel verdeckt */
    el.classList.remove('alt');
    if (ziel) { var c = el.getBoundingClientRect(), ueber = function (a, b) { return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }; if (ueber(ziel, c)) { el.classList.add('alt'); if (ueber(ziel, el.getBoundingClientRect())) el.classList.remove('alt'); } }
  }
  function tutClick(e) {
    var b = e.target.closest('[data-coach]'); if (!b || !U.tut) return;
    var k = b.getAttribute('data-coach');
    if (k === 'next') { U.tut.ack = U.tut.i; tutCheck(); return; }
    if (k === 'min') { U.tut.min = !U.tut.min; tutPaint(); return; }
    if (k === 'quit') swSheet('<h2>Ausbildung beenden?</h2><p>Du kannst sie im Menü jederzeit neu beginnen.</p><div class="swt-ev-foot"><button class="btn swt-btn quiet" data-s="n">Weiter üben</button><button class="btn swt-btn primary" data-s="y">Beenden</button></div>', function (a) { if (a === 'y') tutLeave(); });
  }
  function tutLeave() { U.tut = null; if (U.S && U.S.tutorial) U.S = null; tutPaint(); U.view = 'menu'; render(); }
  function tutFinish() {
    var S = U.S, P = U.profile; U.overDone = true; U.tut = null; tutPaint();
    P.tutorial = true; saveProfile();
    swSheet('<div class="swt-end win"><span class="swt-lbl">Ausbildung bei der Wacht</span><div class="sw-coach-end">' + SWArt.coach() + '</div><h2>Gut gemacht!</h2>' +
      '<p class="swt-fl big">Die Puppe liegt im Stroh, und Elaine nickt. „Mehr bringe ich dir hier nicht bei. Der Rest wartet draußen im Nebel.“</p>' +
      '<div class="swt-unlocks"><span class="swt-lbl">Was dich in Logres erwartet</span><ul>' +
      '<li>Echte Bösewichte mit eigenem Fluch und vier eigenen Wut-Karten.</li>' +
      '<li>Mehrere Helden: Ihr spielt sie alle selbst oder lasst Bots mitspielen.</li>' +
      '<li>Schattenfluten im Marktstapel und die Schattenuhr, die die Schattenstufe steigen lassen.</li>' +
      '<li>Kapitel in drei Akten, zwischen denen die Wacht am Lagerfeuer rastet.</li>' +
      '<li>Neue Regeln Kapitel für Kapitel: Schergen, Aufträge, Verwüstung und Makel.</li></ul></div>' +
      '<p class="swt-sm swt-dim">Die Kurzregeln im Menü fassen alles zusammen. Die Ausbildung bringt keine Erfahrung, du kannst sie jederzeit wiederholen.</p>' +
      '<div class="swt-ev-foot"><button class="btn swt-btn quiet" data-s="menu">Zum Menü</button><button class="btn swt-btn primary" data-s="k1">Kapitel I beginnen</button></div></div>', function (a) {
        U.S = null; U.view = 'menu'; render();
        if (a === 'k1') { var b = root.querySelector('[data-sw="setup"][data-mode="kapitel"][data-k="1"]'); if (b) b.click(); }
      }, true, 'swt-evsheet');
  }

  /* ---------------- Aktionen ---------------- */
  function act(a) {
    if (!tutAllow(a)) { setTimeout(showNext, 0); return false; }
    var pre = fxBefore(a), r = SW.act(U.S, a);
    if (!r.ok) { C.toast(r.msg); setTimeout(showNext, 0); return false; }
    var phaseAct = ['end', 'reveal', 'next'].indexOf(a.t) >= 0;
    if (phaseAct || (r.S.wurfN || 0) !== (U.S.wurfN || 0)) U.hist = []; else { U.hist.push(U.S); if (U.hist.length > 60) U.hist.shift(); }
    var turnChanged = r.S.turn !== U.S.turn || r.S.round !== U.S.round;
    var emptied = (a.t === 'play' || a.t === 'treasures') && !r.S.heroes[r.S.turn].hand.length && !r.S.pendingQ.length && U.S.heroes[U.S.turn].hand.length > 0;
    U.S = r.S; U.atk = null;
    if (emptied && !(r.S.heroes[r.S.turn].bot && U.botOff !== turnKey(r.S))) U.drawer = false;
    if (turnChanged || r.S.over || a.t === 'end') saveGame();
    renderGame(); if (pre) fxAfter(pre); wurfNeu(); schmiedeNeu(); setTimeout(showNext, 0);
    return true;
  }
  /* Würfel: neue Würfe der Helden rollen kurz über den Tisch; Schattenwürfe zeigt die Karte selbst */
  function wurfNeu() {
    var S = U.S; if (!S) return;
    var list = S.wuerfe || [], max = list.length ? list[list.length - 1].n : 0;
    if (U.wurfSeen === undefined || U.wurfSeen > max) { U.wurfSeen = max; return; }
    var neu = list.filter(function (e) { return e.n > U.wurfSeen; }); U.wurfSeen = max;
    var p = S.pendingQ[0];
    neu.forEach(function (e, i) { if (e.held === null || e.held === undefined) return; if (p && p.type === 'wurf' && i === neu.length - 1) return; setTimeout(function () { wurfOverlay(e); }, i * 900); });
  }
  function wurfTab(tab, hit) {
    return '<ol class="sw-wurf-tab">' + tab.map(function (b, i) { return '<li class="' + (i === hit ? 'hit' : '') + '" data-i="' + i + '"><b>' + (b.b || SW.wurfBand(b)) + '</b><span>' + esc(b.x || SW.effText(b) || 'nichts') + '</span></li>'; }).join('') + '</ol>';
  }
  function rollDie(el, w, dark, done) {
    if (!el) return;
    if (calm()) { el.innerHTML = SWArt.dieSvg(w, dark); if (done) done(); return; }
    var k = 0, last = 0;
    el.classList.add('rolling');
    var t = setInterval(function () {
      var f; do { f = 1 + Math.floor(Math.random() * 6); } while (f === last); last = f;
      el.innerHTML = SWArt.dieSvg(++k >= 9 ? w : f, dark);
      if (k >= 9) { clearInterval(t); el.classList.remove('rolling'); el.classList.add('landed'); if (done) done(); }
    }, 75);
  }
  /* Würfelbecher: schütteln, kippen, der Würfel rollt heraus und bleibt liegen */
  function cupStage(big) {
    return '<span class="sw-cupstage' + (big ? ' big' : '') + '" aria-hidden="true"><span class="sw-cup">' + SWArt.cup() + '</span><span class="sw-cuproll"><span class="sw-wurf-die">' + SWArt.dieSvg(1) + '</span></span></span>';
  }
  function cupRoll(stage, w, done) {
    if (!stage) return;
    var die = stage.querySelector('.sw-wurf-die');
    if (calm()) { stage.classList.add('still'); rollDie(die, w, false, done); return; }
    stage.classList.add('shake');
    setTimeout(function () {
      if (!stage.isConnected) return;
      stage.classList.remove('shake'); stage.classList.add('tip');
      rollDie(die, w, false, done);
    }, 560);
  }
  /* Wurf direkt auf Mirelas Tableau: Becher schütteln, kippen, Ergebnis als kleine Tafel darüber */
  function tabPop(zone, html, ms) {
    [].forEach.call(document.querySelectorAll('.swt-tab-pop'), function (x) { x.remove(); });
    var pop = document.createElement('div'); pop.className = 'swt-tab-pop'; pop.setAttribute('role', 'status'); pop.innerHTML = html;
    zone.appendChild(pop);
    setTimeout(function () { if (pop.isConnected) { pop.classList.add('out'); setTimeout(function () { pop.remove(); }, 260); } }, ms || 2400);
    return pop;
  }
  function tabWurf(zone, e, tab) {
    var stage = zone.querySelector('.sw-cupstage'); if (!stage) return;
    stage.classList.remove('still', 'tip', 'shake');
    var die = stage.querySelector('.sw-wurf-die'); die.classList.remove('landed', 'rolling');
    var pip = zone.querySelector('.swt-pip:nth-child(' + e.w + ')'); if (pip && U.pipNeu === e.w) pip.classList.remove('on', 'neu');
    var str = (U.S.straesse || 0) > (U.strSeen || 0); U.strSeen = U.S.straesse || 0;
    cupRoll(stage, e.w, function () {
      var hit = tab ? tab[SW.wurfStufe(tab, e.w)] : null;
      tabPop(zone, '<span class="sw-wurf-q">' + esc(e.q) + '</span><b>Eine ' + e.w + '!</b>' + (hit ? '<span>' + esc(hit.x || SW.effText(hit) || 'diesmal nichts') + '</span>' : '') + (str ? '<span class="swt-pop-hl">Glückssträhne! Alle sechs Zahlen: +' + (U.S.bal.straesseGold || 2) + ' Gold und ein Glücksfund.</span>' : ''), str ? 3200 : 2200);
      if (pip && U.pipNeu === e.w) pip.classList.add('on', 'neu');
      if (str) zone.classList.add('strasse');
    });
  }
  /* Ortwins Schmiede: neue Stücke werden kurz auf dem Amboss gezeigt */
  function schmiedeNeu() {
    var S = U.S; if (!S) return;
    var max = S.schmiedeN || 0;
    if (U.schmiedSeen === undefined || U.schmiedSeen > max) { U.schmiedSeen = max; return; }
    var neu = (S.geschmiedet || []).filter(function (e) { return e.n > U.schmiedSeen; }); U.schmiedSeen = max;
    var wait = document.querySelector('.sw-wurf') ? 1700 : 0;
    neu.forEach(function (e, i) { setTimeout(function () { schmiedeOverlay(e); }, wait + i * 1400); });
  }
  function schmiedeOverlay(e) {
    var S = U.S, c = SW.CARDS[e.id], t = S.heroes[e.hero];
    U.schmiedNeu = e.n;
    var zone = document.querySelector('.swt-mat.open .tab-ortwin');
    if (zone && zone.offsetParent && zone.getBoundingClientRect().height > 20) {
      zone.classList.remove('schlag'); void zone.offsetWidth; zone.classList.add('schlag');
      var bank = zone.querySelector('.swt-stueck:last-child'); if (bank) bank.classList.add('neu');
      setTimeout(function () { tabPop(zone, '<span class="sw-wurf-q">' + (e.meister ? 'Meisterstück' : 'Ortwin schmiedet') + '</span><span class="swt-pop-stueck">' + SWArt.stueck(e.id) + '</span><b>' + esc(c.n) + ' für ' + esc(t ? (e.hero === S.turn ? 'sich selbst' : hn(t.id)) : '') + '</b><span>' + esc(SW.cardText(e.id)) + '</span>', 3000); }, calm() ? 0 : 900);
      return;
    }
    [].forEach.call(document.querySelectorAll('.sw-forge'), function (x) { x.remove(); });
    var el = document.createElement('div'); el.className = 'sw-forge' + (calm() ? ' still' : ''); el.setAttribute('role', 'status');
    el.innerHTML = '<div class="sw-forge-in"><span class="sw-wurf-q">' + (e.meister ? 'Meisterstück' : 'Ortwin schmiedet') + '</span><span class="sw-forge-stage" aria-hidden="true"><span class="sw-forge-anvil">' + SWArt.anvil() + '</span><span class="sw-forge-ham">' + SWArt.hammer() + '</span><span class="sw-forge-sparks"><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="sw-forge-piece">' + cardHtml(e.id, { cls: 'pick' }) + '</span></span>' +
      '<span class="sw-wurf-w">' + esc(c.n) + ' für ' + esc(t ? hn(t.id) : '') + '</span></div>';
    document.body.appendChild(el);
    setTimeout(function () { if (el.isConnected) { el.classList.add('out'); setTimeout(function () { el.remove(); }, 260); } }, calm() ? 1900 : 3100);
  }
  function wurfOverlay(e) {
    var tab = e.karte && SW.CARDS[e.karte] ? SW.CARDS[e.karte].wurf : null;
    var wh = e.held !== null && e.held !== undefined ? U.S.heroes[e.held] : null;
    if (wh && wh.strasse) { U.wurfLetzt = { hero: e.held, w: e.w }; U.pipNeu = wh.strasse.indexOf(e.w) >= 0 ? e.w : 0; }
    var zone = wh && wh.id === 'mirela' ? document.querySelector('.swt-mat.open .tab-mirela') : null;
    if (zone && zone.offsetParent && zone.getBoundingClientRect().height > 20) { tabWurf(zone, e, tab); return; }
    [].forEach.call(document.querySelectorAll('.sw-wurf'), function (x) { x.remove(); });
    var el = document.createElement('div'); el.className = 'sw-wurf'; el.setAttribute('role', 'status');
    el.innerHTML = '<div class="sw-wurf-in"><span class="sw-wurf-q">' + esc(e.q) + '</span>' + cupStage(false) + '<span class="sw-wurf-w" aria-live="polite"></span>' + (tab ? wurfTab(tab, -1) : '') + '</div>';
    document.body.appendChild(el);
    var kill = function () { if (el.isConnected) { el.classList.add('out'); setTimeout(function () { el.remove(); }, 260); } };
    cupRoll(el.querySelector('.sw-cupstage'), e.w, function () {
      el.querySelector('.sw-wurf-w').textContent = 'Eine ' + e.w + '!';
      if (tab) { var li = el.querySelector('.sw-wurf-tab li[data-i="' + SW.wurfStufe(tab, e.w) + '"]'); if (li) li.classList.add('hit'); }
      setTimeout(kill, 1500);
    });
  }
  /* Ablauf eines Kapitels: drei Akte, der aktuelle hervorgehoben */
  function aktListe(akte, cur) {
    if (!akte) return '';
    return '<ol class="swt-akte">' + akte.map(function (a, i) {
      var zuf = a.v.some(function (id) { return id.charAt(0) === '$'; }), fin = i === akte.length - 1;
      var who = zuf ? (fin ? 'Finale: Beide kehren zurück, dahinter wartet der Aschekönig' : 'Ein zufälliger Bösewicht') : (fin ? 'Finale: ' : '') + a.v.map(function (id) { return SW.VILLAINS[id].kurz; }).join(', ') + (a.boss ? ', dahinter der Aschekönig' : '');
      return '<li class="' + (i === cur ? 'cur' : (cur !== undefined && i < cur ? 'done' : '')) + '"><span class="swt-lbl">Akt ' + ROM[i] + '</span><b>' + esc(a.t) + '</b><span class="swt-dim swt-sm">' + esc(who) + '</span></li>';
    }).join('') + '</ol>';
  }
  function introSheet(k) {
    var K = SW.KAPITEL[k];
    swSheet('<div class="swt-story"><span class="swt-lbl">Kapitel ' + ROM[k - 1] + '</span><h2>' + esc(K.t) + '</h2><p class="swt-fl big">' + esc(K.intro) + '</p>' + aktListe(U.S.akte, U.S.akt) + (U.S.akte ? '<p class="swt-sm swt-dim">In den ersten beiden Akten schlagt ihr die Bösewichte nur zurück. Im letzten Akt kehren sie zurück und fallen endgültig. Zwischen den Akten rastet die Wacht.</p>' : '') +
      ((K.neu || []).length || tabNeu(k).length ? '<div class="swt-neu">' + (K.neu || []).map(function (r) { return '<p><b>' + esc(SW.REGELN[r].n) + ':</b> ' + esc(SW.REGELN[r].x) + '</p>'; }).join('') +
        tabNeu(k).map(function (id) { return '<p><b>Neues Tableau für ' + esc(hn(id)) + ':</b> ' + esc(SW.HEROES[id].tabx) + '</p>'; }).join('') + '</div>' : '') +
      ((U.S.auftraege || []).length ? '<div class="swt-neu"><span class="swt-lbl">Aufträge</span>' + U.S.auftraege.map(function (q) { return '<p><b>' + esc(SW.AUFTRAEGE[q.id].n) + ':</b> ' + esc(SW.auftragText(U.S, q.id)) + '</p>'; }).join('') + '</div>' : '') +
      '<div class="swt-ev-foot"><button class="btn swt-btn primary" data-s="go">Die Wacht beginnt</button></div></div>', function () { setTimeout(showNext, 0); }, true, 'swt-evsheet');
  }
  function startGame() {
    var s = U.setup, P = U.profile;
    if (P.narben === null) { if (s.narben === null) { C.toast('Lege zuerst fest, ob ihr mit Narben spielt.'); return; } P.narben = s.narben; saveProfile(); }
    var bots = (s.bots || []).filter(function (x) { return s.heroes.indexOf(x) >= 0; });
    if (bots.length >= s.heroes.length) { C.toast('Mindestens einen Helden spielst du selbst.'); return; }
    var heroes = s.heroes.map(function (id) { var p = P.heroes[id]; return { id: id, ort: s.orte[id] || SW.HEROES[id].start, up: p.up.slice(), scars: p.scars.slice(), bot: bots.indexOf(id) >= 0 }; });
    U.gameSetup = { mode: s.mode, k: s.k, fluten: s.fluten };
    var opts = { heroes: heroes, relikte: (P.relikte || []).slice() };
    if (s.mode === 'kapitel') { opts.mode = 'kapitel'; opts.kapitel = s.k; }
    else { opts.mode = 'frei'; opts.fluten = s.fluten; opts.marktKap = marktKapitel(); opts.regeln = (s.regeln || []).filter(regelOpen); opts.boss = kapWon(6) ? (s.boss || 'azhrel') : 'azhrel'; opts.tabs = tabsOffen(); }
    U.S = SW.create(opts);
    U.hist = []; U.seen = U.S.rid; U.overDone = false; U.atk = null;
    U.matKey = null; U.lock = false;
    U.view = 'game'; saveGame(); render();
    if (s.mode === 'kapitel') introSheet(s.k);
  }

  /* ---------------- Ereignisse ---------------- */
  function onClick(e) {
    var ortEl = e.target.closest('[data-ort]');
    if (U.lock && U.view === 'game') return;
    if (U.view === 'game' && U.S && botTurn(U.S)) {
      var bb = e.target.closest('[data-sw]'), ba = bb && !bb.disabled && bb.getAttribute('data-sw');
      if (ortEl || ['menu', 'log', 'quests', 'look', 'vil', 'botspeed', 'bottake', 'drawer', 'home', 'heldinfo'].indexOf(ba) < 0) return;
    }
    if (ortEl && U.view === 'game' && U.S && !U.S.over) {
      var o = ortEl.getAttribute('data-ort'), p = U.S.pendingQ[0];
      if (p && p.type === 'ort') { act({ t: 'resolve', value: o }); return; }
      if (p || U.S.phase !== 'held') { showNext(); return; }
      ortSheet(o); return;
    }
    var b = e.target.closest('[data-sw]'); if (!b || b.disabled) return;
    var a = b.getAttribute('data-sw'), S = U.S;
    switch (a) {
      case 'home': C.home(); return;
      case 'menu': if (U.S && U.S.tutorial) { tutLeave(); return; } U.view = 'menu'; render(); return;
      case 'setup':
        var md = b.getAttribute('data-mode'), kk = Number(b.getAttribute('data-k')) || 1;
        if (md === 'kapitel1') { md = 'kapitel'; kk = 1; }
        var last = (C.store('sw-lastheroes') || ['brakka', 'ilvar']).filter(function (id) { return SW.HEROES[id] && heroOpen(id) && U.profile.heroes[id]; });
        if (md === 'kapitel' && SW.KAPITEL[kk].held && heroOpen(SW.KAPITEL[kk].held) && last.indexOf(SW.KAPITEL[kk].held) < 0 && !(U.profile.kapitel[kk] || {}).plays) { if (last.length >= 4) last.pop(); last.push(SW.KAPITEL[kk].held); }
        if (last.length < 2) last = ['brakka', 'ilvar'];
        U.setup = { mode: md, k: kk, heroes: last, bots: (C.store('sw-lastbots') || []).filter(function (x) { return last.indexOf(x) >= 0; }), orte: {}, fluten: 5, narben: null, regeln: ['schergen'].concat((C.store('sw-lastregeln') || []).filter(regelOpen).filter(function (r) { return r !== 'schergen'; })), boss: 'azhrel' };
        if (C.store('sw-lastregeln') && C.store('sw-lastregeln').indexOf('schergen') < 0) U.setup.regeln = U.setup.regeln.filter(function (r) { return r !== 'schergen'; });
        U.view = 'setup'; render(); return;
      case 'setregel': var rr = b.getAttribute('data-v'), rs = U.setup.regeln || [], ri = rs.indexOf(rr); if (ri >= 0) rs.splice(ri, 1); else rs.push(rr); U.setup.regeln = rs; C.store('sw-lastregeln', rs); renderSetup(); return;
      case 'setboss': U.setup.boss = b.getAttribute('data-v'); renderSetup(); return;
      case 'pick': var id = b.getAttribute('data-h'), i = U.setup.heroes.indexOf(id); if (i >= 0) U.setup.heroes.splice(i, 1); else if (U.setup.heroes.length < 4) U.setup.heroes.push(id); C.store('sw-lastheroes', U.setup.heroes); renderSetup(); return;
      case 'setbot':
        var bh = b.getAttribute('data-h'), bs = (U.setup.bots || []).filter(function (x) { return U.setup.heroes.indexOf(x) >= 0 && x !== bh; });
        if (b.getAttribute('data-v') === '1') { if (bs.length + 1 >= U.setup.heroes.length) { C.toast('Mindestens einen Helden spielst du selbst.'); return; } bs.push(bh); }
        U.setup.bots = bs; C.store('sw-lastbots', bs); renderSetup(); return;
      case 'diff': U.setup.fluten = Number(b.getAttribute('data-v')); renderSetup(); return;
      case 'setnarben': U.setup.narben = b.getAttribute('data-v') === '1'; renderSetup(); return;
      case 'start': U.tut = null; startGame(); return;
      case 'tutorial': startTutorial(); return;
      case 'resume': U.tut = null; U.S = U.savedGame.S; U.gameSetup = U.savedGame.setup; U.hist = []; U.seen = U.S.rid; U.overDone = false; U.matKey = null; U.lock = false; U.view = 'game'; render(); return;
      case 'discard': swSheet('<h2>Partie verwerfen?</h2><p>Die laufende Partie wird gelöscht, ohne Erfahrung.</p><div class="swt-ev-foot"><button class="btn swt-btn quiet" data-s="n">Abbrechen</button><button class="btn swt-btn primary" data-s="y">Verwerfen</button></div>', function (x) { if (x === 'y') { U.savedGame = null; saveDoc('sw-partie', null); renderMenu(); } }); return;
      case 'narben': swSheet('<h2>Narben</h2><p>Gefallene Helden ziehen nach der Partie eine Narbe: einen kleinen Nachteil mit kleinem Vorteil. Nach drei Narben setzt sich der Held zur Ruhe.</p><div class="swt-choices col"><button class="btn swt-btn" data-s="1">Mit Narben spielen</button><button class="btn swt-btn" data-s="0">Ohne Narben spielen</button></div>', function (x) { if (x === '1' || x === '0') { U.profile.narben = x === '1'; saveProfile(); renderMenu(); } }); return;
      case 'reset': swSheet('<h2>Kampagne zurücksetzen?</h2><p>Alle Erfahrung, Pfade, Narben und Kapitel gehen verloren.</p><div class="swt-ev-foot"><button class="btn swt-btn quiet" data-s="n">Abbrechen</button><button class="btn swt-btn primary" data-s="y">Zurücksetzen</button></div>', function (x) { if (x === 'y') { U.profile = freshProfile(); saveProfile(); renderMenu(); } }); return;
      case 'step': var hp = U.profile.heroes[b.getAttribute('data-h')], pi = Number(b.getAttribute('data-p')); if (hp.up[pi] < 3 && SW.levelOf(hp.xp) > hp.up[0] + hp.up[1]) { hp.up[pi]++; hp.neu = false; saveProfile(); renderMenu(); C.toast('Neuer Schritt freigeschaltet.'); } return;
    }
    if (U.view !== 'game' || !S) return;
    switch (a) {
      case 'play':
        var u = b.getAttribute('data-u'), pc0 = S.heroes[S.turn].hand.filter(function (c) { return c.u === u; })[0];
        if (pc0 && pc0.d === 'makel') { act({ t: 'ability', what: 'tilgen', arg: u }); return; }
        if (isT() && fxOn()) { act({ t: 'play', u: u }); return; }
        b.classList.add('fly');
        setTimeout(function () { act({ t: 'play', u: u }); }, 140); return;
      case 'treasures': act({ t: 'treasures' }); return;
      case 'bannen': act({ t: 'bannen', n: 1 }); return;
      case 'heal': act({ t: 'heal', i: Number(b.getAttribute('data-i')) }); return;
      case 'buy': var srcA = { from: 'auslage', i: Number(b.getAttribute('data-i')) }; if (touchOnly()) buySheet(srcA); else act({ t: 'buy', src: srcA }); return;
      case 'buyd': var srcD = { from: 'dauer', id: b.getAttribute('data-id') }; if (touchOnly()) buySheet(srcD); else act({ t: 'buy', src: srcD }); return;
      case 'vil': villainSheet(b.getAttribute('data-v')); return;
      case 'drawer': setDrawer(!U.drawer); var tgl = root.querySelector('.swt-mat.' + (U.drawer ? 'open' : 'closed') + ' [data-sw="drawer"]'); if (tgl) setTimeout(function () { try { tgl.focus(); } catch (x) { } }, 0); return;
      case 'log': logSheet(); return;
      case 'look': toggleLook(); return;
      case 'botspeed': U.botSpeed = U.botSpeed === 'schnell' ? 'normal' : 'schnell'; try { C.store('sw-botspeed', U.botSpeed); } catch (x) { } renderGame(); return;
      case 'bottake': U.botOff = turnKey(S); clearTimeout(U.botT); U.botT = 0; renderGame(); C.toast('Du spielst diesen Zug für ' + hn(S.heroes[S.turn].id) + '. Ab dem nächsten Zug übernimmt wieder der Bot.'); return;
      case 'quests': questSheet(); return;
      case 'end':
        var left = S.heroes[S.turn].hand.length, unused = [S.ts.gold ? S.ts.gold + ' Gold' : '', S.ts.angriff ? S.ts.angriff + ' Angriff' : '', S.ts.licht ? S.ts.licht + ' Licht' : ''].filter(Boolean);
        if (left || unused.length) { swSheet('<h2>Zug beenden?</h2><p>' + (left ? 'Du hast noch ' + left + (left === 1 ? ' Karte' : ' Karten') + ' auf der Hand. ' : '') + (unused.length ? 'Nicht genutzt und verfällt: ' + unused.join(', ') + '.' : '') + '</p><div class="swt-ev-foot"><button class="btn swt-btn quiet" data-s="n">Weiterspielen</button><button class="btn swt-btn primary" data-s="y">Zug beenden</button></div>', function (x) { if (x === 'y') setTimeout(endTurn, 0); }); return; }
        endTurn(); return;
      case 'healpick': healSheet(); return;
      case 'undo': if (U.hist.length) { U.S = U.hist.pop(); U.atk = null; renderGame(); } return;
      case 'move': moveSheet(); return;
      case 'hafen': handPick('Segen von Tintagel: Welche Karte legst du ab, um eine neue zu ziehen?', function (u2) { act({ t: 'hafen', u: u2 }); }); return;
      case 'blick': act({ t: 'ability', what: 'blick' }); return;
      case 'heldinfo': heldInfo(Number(b.getAttribute('data-i'))); return;
      case 'haltung': act({ t: 'ability', what: 'haltung', arg: b.getAttribute('data-arg') }); return;
      case 'kerze': kerzeSheet(); return;
      case 'griff': act({ t: 'ability', what: 'griff' }); return;
      case 'becher': act({ t: 'ability', what: 'becher' }); return;
      case 'singen': act({ t: 'ability', what: 'singen', arg: b.getAttribute('data-arg') }); return;
      case 'tier': tierSheet(Number(b.getAttribute('data-i'))); return;
      case 'zaehmen': zaehmenStart(); return;
      case 'ernte': act({ t: 'ability', what: 'ernte' }); return;
      case 'opfer': act({ t: 'ability', what: 'blutopfer' }); return;
      case 'blick2': act({ t: 'ability', what: 'blick', arg: Number(b.getAttribute('data-i')) }); return;
      case 'kasse': act({ t: 'ability', what: 'kasse' }); return;
      case 'schergen': ortSheet(S.heroes[S.turn].ort); return;
      case 'lied': liedSheet(); return;
      case 'epos': act({ t: 'ability', what: 'epos' }); return;
      case 'rudel': rudelSheet(); return;
      case 'waldsegen': act({ t: 'ability', what: 'waldsegen' }); return;
      case 'bau': var oh = S.heroes[S.turn]; if (SW.up(oh, 0, 2)) bauSheet(); else act({ t: 'ability', what: 'bau', arg: oh.ort }); return;
      case 'blutpreis': swSheet('<h2>Blutpreis</h2><p>Nesrin zahlt ' + S.bal.blutpreis + ' LP. Was bekommt sie dafür?</p><div class="swt-choices"><button class="btn swt-btn primary" data-s="angriff">+' + (SW.up(S.heroes[S.turn], 0, 2) ? 3 : 2) + ' Angriff</button><button class="btn swt-btn" data-s="gold">+' + (SW.up(S.heroes[S.turn], 0, 2) ? 3 : 2) + ' Gold</button></div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Abbrechen</button></div>', function (x) { if (x === 'angriff' || x === 'gold') act({ t: 'ability', what: 'blutpreis', arg: x }); }); return;
      case 'blutmond': act({ t: 'ability', what: 'blutmond' }); return;
      case 'harfe': act({ t: 'ability', what: 'harfe' }); return;
      case 'tilgen': act({ t: 'ability', what: 'tilgen' }); return;
      case 'aufbau': act({ t: 'ability', what: 'aufbau' }); return;
      case 'feilsch': swSheet('<h2>Feilscherin</h2><p>Welche Karte der Auslage schiebst du unter den Marktstapel? Eine neue wird aufgedeckt.</p><div class="swt-pickcards">' + S.auslage.map(function (id, i) { return cardHtml(id, { cls: 'pick', cost: SW.kosten(S, id, true), attrs: 'data-s="f' + i + '"' }); }).join('') + '</div><div class="swt-ev-foot"><button class="btn small swt-btn quiet" data-s="x">Abbrechen</button></div>', function (x) { if (x[0] === 'f') act({ t: 'ability', what: 'feilsch', arg: Number(x.slice(1)) }); }); return;
    }
  }
  function onChange(e) { var o = e.target.getAttribute && e.target.getAttribute('data-swort'); if (o && U.setup) U.setup.orte[o] = e.target.value; }
  function onKey(e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-ort]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } }

  /* ---------------- Einstieg ---------------- */
  function render() {
    if (!root) return;
    closeSheets(); SWArt.ensureDefs();
    if (!U.loaded) { root.innerHTML = '<section class="swt"><div class="swt-in"><p class="swt-dim">Schattenwacht wird geladen …</p></div></section>'; return; }
    if (U.view === 'game' && U.S) { renderGame(); setTimeout(showNext, 0); }
    else if (U.view === 'setup' && U.setup) renderSetup();
    else { U.view = 'menu'; renderMenu(); }
    if (U.view !== 'game') tutPaint();
  }
  function open(app) {
    root = app;
    if (!root.__sw) { root.__sw = true; root.addEventListener('click', function (e) { if (C.isOpen()) onClick(e); }); root.addEventListener('change', function (e) { if (C.isOpen()) onChange(e); }); root.addEventListener('keydown', function (e) { if (C.isOpen()) onKey(e); }); }
    if (!document.__swKeys) {
      document.__swKeys = true;
      document.addEventListener('keydown', function (e) {
        if (!C.isOpen() || U.view !== 'game' || !U.S || U.S.phase !== 'held' || U.lock) return;
        if ((e.key === 't' || e.key === 'T') && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.closest && e.target.closest('input, textarea, select')) && !document.querySelector('.sheet')) { e.preventDefault(); toggleLook(); return; }
        if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.closest && e.target.closest('input, textarea, select')) && !document.querySelector('.sheet')) { e.preventDefault(); setDrawer(!U.drawer); }
      });
    }
    document.body.classList.add('sw-on');
    window.scrollTo(0, 0);
    if (!U.loaded) { render(); load(render); } else render();
  }
  function leave() { clearTimeout(U.botT); U.botT = 0; closeSheets(); var co = document.querySelector('.sw-coach'); if (co) co.remove(); [].forEach.call(document.querySelectorAll('.sw-wurf'), function (x) { x.remove(); }); document.body.classList.remove('sw-on', 'sw-tisch'); if (FX.layer) { FX.layer.remove(); FX.layer = null; } }
  function init(ctx) { C = ctx; try { U.look = ctx.store('sw-look') === 'tisch' ? 'tisch' : 'digital'; U.botSpeed = ctx.store('sw-botspeed') === 'schnell' ? 'schnell' : 'normal'; } catch (e) { } }
  return { init: init, open: open, leave: leave };
})();
