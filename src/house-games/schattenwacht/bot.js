import { SW } from './rules.js'

/* ================================================================
   SCHATTENWACHT – Bot-Mitspieler
   Plant den Zug eines Helden mit derselben Strategie wie der Balance-Bot.
   plan(S) spielt den Zug auf Kopien durch und liefert die Aktionen;
   die Oberfläche führt davon jeweils nur die erste aus und plant neu,
   damit Zufall (Mischen, Nachziehen) nie zu ungültigen Zügen führt.
   ================================================================ */
export const SWBot = (function () {
  var SWL = SW;
  var STOP = { stop: true };

  /* Wer trifft eine offene Wahl? Bots nur für sich selbst, in der Heldenphase */
  function ownerOf(S, p) { return p.type === 'trash' ? p.hero : (p.type === 'griff' ? p.fenn : S.turn); }
  function botOwns(S, p) { if (p && p.type === 'griff') return !!S.heroes[p.fenn].bot; if (!p || (S.phase !== 'held' && !(S.zwischen && p.type === 'trash'))) return false; var h = S.heroes[ownerOf(S, p)]; return !!(h && h.bot); }

  /* Antworten auf offene Auswahlen */
  function resolveValue(S, p) {
    if (p.type === 'hero') {
      var best = null, bv = 1e9;
      S.heroes.forEach(function (h, i) { if (i === p.exclude) return; var key = p.why === 'heal' ? h.lp - h.max : (p.why === 'schild' ? h.lp - (h.shield || 0) * 2 : h.hand.length); if (key < bv) { bv = key; best = i; } });
      if (p.why === 'heal' && best !== null && S.heroes[best].lp >= S.heroes[best].max) return null;
      return best;
    }
    if (p.type === 'ort') { var o = SWL.ORTE.slice().sort(function (a, b) { return S.orte[b] - S.orte[a]; })[0]; return S.orte[o] ? o : null; }
    if (p.type === 'curse') { var al = S.villains.filter(function (x) { return x.alive; }); var g = al.filter(function (x) { return x.id === 'graukrall'; })[0] || al.filter(function (x) { return SWL.curse(S, x.id); })[0] || al[0]; return g ? g.id : null; }
    if (p.type === 'trash') {
      var h = S.heroes[p.hero], pool = h.hand.concat(h.discard, p.scope === 'all' ? h.deck : []);
      var c = pool.filter(function (x) { return x.d === 'makel'; })[0] || pool.filter(function (x) { return ['sold', 'opfergabe', 'muenze', 'diebesgut'].indexOf(x.d) >= 0; })[0];
      return c ? c.u : null;
    }
    if (p.type === 'peek') {
      var top = S.sDeck.slice(0, p.n), bad = top.map(function (c, i) { return [i, c.k === 'ort' ? S.orte[c.o] : (c.k === 'wut' ? 2.5 : (c.k === 'scherge' ? 2 : 1))]; }).sort(function (a, b) { return b[1] - a[1]; });
      if (p.mode === 'order') return bad.map(function (x) { return x[0]; }).reverse();
      return bad.slice(0, p.mode === 'bottom1' ? 1 : 2).filter(function (x) { return x[1] >= 2; }).map(function (x) { return x[0]; });
    }
    if (p.type === 'schmiede') {
      /* Schild für den, der am meisten wackelt, sonst eine Klinge für den mit den wenigsten Angriffskarten */
      var schwach = S.heroes.map(function (h, i) { return { i: i, r: h.lp / h.max }; }).sort(function (a, b) { return a.r - b.r; })[0];
      if (schwach && schwach.r < 0.6) return { hero: schwach.i, art: 'schild' };
      var atk = S.heroes.map(function (h, i) { var all = h.deck.concat(h.discard, h.hand); return { i: i, a: all.reduce(function (n, c) { return n + (SWL.CARDS[c.d].angriff || 0); }, 0) / Math.max(1, all.length) }; }).sort(function (a, b) { return a.a - b.a; })[0];
      return { hero: atk ? atk.i : S.turn, art: 'klinge' };
    }
    if (p.type === 'ziel') {
      var zl = SWL.zielListe(S), amt = p.amount, info = zl.map(function (z) {
        if (z.slice(0, 2) === 's:') { var m = (S.schergen || []).filter(function (x) { return x.id === z.slice(2); })[0]; return { z: z, lp: m.lp, s: true, o: S.orte[m.o] }; }
        var v = S.villains.filter(function (x) { return x.id === z.slice(2); })[0]; return { z: z, lp: v.lp, s: false, o: 0 };
      });
      var kill = info.filter(function (x) { return x.lp <= amt; }).sort(function (a, b) { return (a.s ? 0 : -1) - (b.s ? 0 : -1) || b.o - a.o; })[0];
      if (kill) return kill.z;
      var sch = info.filter(function (x) { return x.s; }).sort(function (a, b) { return b.o - a.o; })[0]; if (sch) return sch.z;
      var vl = info.sort(function (a, b) { return a.lp - b.lp; })[0]; return vl ? vl.z : null;
    }
    if (p.type === 'wurf') { var tab = SWL.CARDS[p.card].wurf; return SWL.wurfStufe(tab, p.w) === 0 ? 'neu' : 'keep'; }
    if (p.type === 'griff') return schaden(S, p.card) > schaden(S, p.gehalten) + 0.4;
    if (p.type === 'buydest') return { kind: 'discard', hero: S.turn };
    if (p.type === 'zeit') return 0;
    return null;
  }

  /* Wie schlimm ist eine Schattenkarte gerade? */
  function schaden(S, c) {
    if (!c) return 0;
    if (c.k === 'ruhe') return 0;
    if (c.k === 'ort') return 1 + S.orte[c.o] + S.heroes.filter(function (h) { return h.ort === c.o; }).length * 0.8;
    if (c.k === 'wut') { var v = S.villains.filter(function (x) { return x.id === c.v && x.alive; })[0]; return v ? 3 : 0.2; }
    if (c.k === 'scherge') { var v2 = S.villains.filter(function (x) { return x.id === c.v && x.alive; })[0]; return v2 ? 2.2 + S.orte[c.o] * 0.3 : 0.2; }
    if (c.k === 'raub') return 1.5;
    return 1.8;
  }
  var TIERWERT = { wolf: 3, falke: 3, fuchs: 2.6, baer: 2.4, hirsch: 2.2, eule: 1.6 };
  /* Ein Planungslauf: jede gelungene Aktion wird mitgeschrieben */
  function runner(S0, isHuman) {
    var R = { S: S0, acts: [] };
    R.act = function (a) { var r = SWL.act(R.S, a); if (!r.ok) return false; R.acts.push(a); R.S = r.S; R.pend(); return true; };
    R.pend = function () {
      var g = 0;
      while (R.S.pendingQ.length && !R.S.over && g++ < 20) {
        var p = R.S.pendingQ[0];
        if (isHuman && isHuman(R.S, p)) throw STOP;
        var v = resolveValue(R.S, p), r = SWL.act(R.S, { t: 'resolve', value: v });
        if (!r.ok) { v = null; r = SWL.act(R.S, { t: 'resolve', value: null }); }
        if (!r.ok) throw STOP;
        R.acts.push({ t: 'resolve', value: v }); R.S = r.S;
      }
    };
    return R;
  }
  /* Reihenfolge: Karten mit aktivem Gildenbonus zuerst, Bonuskarten erst nach einer Karte ihrer Gilde */
  function pickCard(S, h) {
    var C = SWL.CARDS, hand = h.hand.filter(function (x) { return C[x.d].t !== 'makel'; }); if (!hand.length) return null;
    var gs = S.ts.guilds || {}, distinct = Object.keys(gs).filter(function (g) { return gs[g] > 0; });
    var andere = function (x, f) { return hand.some(function (y) { return y !== x && f(C[y.d]); }); };
    var score = function (x) {
      var d = C[x.d], pay = d.bonus || d.perGuild || d.vielfalt || d.perDraw;
      if (d.schmiede) return hand.length > 1 ? -1 : 2;
      if (d.glut) return 4.4;
      if (d.wild) return 5;
      if (d.next) return andere(x, function (e) { return e.g === d.next.g; }) ? 4.5 : 2;
      if (d.draw && !pay) return 4;
      if (d.t === 'artefakt' && CARDS_ON(d)) return 4.2;
      if (pay) {
        var warten = false;
        if ((d.bonus && !(gs[d.g] > 0)) || d.perGuild) warten = andere(x, function (e) { return e.g === d.g && !(e.bonus || e.perGuild); });
        if (d.vielfalt && distinct.length < d.vielfalt.n) warten = warten || andere(x, function (e) { return e.g && distinct.indexOf(e.g) < 0 && e.g !== d.g; });
        if (d.perDraw) warten = warten || andere(x, function (e) { return e.draw > 0; });
        return warten ? 0.5 : 1.5;
      }
      return 2;
    };
    return hand.slice().sort(function (a, b) { return score(b) - score(a); })[0];
  }
  /* So viel Angriff wie nötig, um den Bösewicht zu besiegen; reicht es nicht, alles */
  function killMenge(S, v) { for (var n = 1; n <= S.ts.angriff; n++) { var pv = SWL.attackPreview(S, v.id, n); if (pv.dmg >= v.lp && !(SWL.curse(S, 'graukrall') && pv.dmg < S.bal.grauMin)) return n; } return S.ts.angriff; }
  function CARDS_ON(d) { return !!(d.onPlay || d.onBuy); }
  function aliveTargets(S) { var b = SWL.bossId(S); return S.villains.filter(function (v) { return v.alive && !(v.id === b && S.villains.some(function (x) { return x.alive && x.id !== b; })); }); }

  /* Yaras Befehle: das Dringendste zuerst */
  function befehle(R) {
    var S = R.S, h = S.heroes[S.turn], g = 0;
    while (g++ < 4) {
      S = R.S; h = S.heroes[S.turn];
      var opts = [];
      h.tiere.forEach(function (t, i) {
        if (t.id === 'wolf') (S.schergen || []).filter(function (m) { return m.o === h.ort || SWL.nachbarn(h.ort).indexOf(m.o) >= 0; }).forEach(function (m) { opts.push({ w: (m.lp <= 2 ? 6 : 3) + S.orte[m.o] * 0.5, a: { i: i, z: m.id } }); });
        if (t.id === 'falke') SWL.ORTE.forEach(function (o) { if (S.orte[o] && (!S.bal.falkeNah || o === h.ort || SWL.nachbarn(h.ort).indexOf(o) >= 0)) opts.push({ w: S.orte[o] >= S.bal.cap - 1 ? 5 : 1.5 + S.orte[o] * 0.5, a: { i: i, z: o } }); });
        if (t.id === 'hirsch') S.heroes.forEach(function (x, xi) { if (x.lp < x.max * 0.7) opts.push({ w: x.lp < x.max * 0.4 ? 5.5 : 2.5, a: { i: i, z: xi } }); });
        if (t.id === 'baer') S.heroes.forEach(function (x, xi) { if (x.ort === h.ort && x.lp < x.max * 0.6) opts.push({ w: 2.2, a: { i: i, z: xi } }); });
        if (t.id === 'fuchs') opts.push({ w: 2.8, a: { i: i } });
        if (t.id === 'eule') opts.push({ w: 1.2, a: { i: i } });
      });
      opts.sort(function (a, b) { return b.w - a.w; });
      if (!opts.length || !R.act({ t: 'ability', what: 'befehl', arg: opts[0].a })) return;
    }
  }
  function turn(R) {
    var C = SWL.CARDS, S = function () { return R.S; }, me = function () { return R.S.heroes[R.S.turn]; }, guard;
    var h = me();
    if (h.id === 'fenn') {
      var harmlos = function () { var t = S().sDeck[0]; return t && schaden(S(), t) < 1.6; };
      if (h.griff === null && harmlos()) R.act({ t: 'ability', what: 'griff' });
      R.act({ t: 'ability', what: 'blick' });
      if (me().griff === null && harmlos()) R.act({ t: 'ability', what: 'griff' });
    }
    if (h.id === 'brakka' && h.haltung) {
      var hier = S().heroes.filter(function (x, i) { return i !== S().turn && x.ort === h.ort; });
      var wackelt = hier.some(function (x) { return x.lp < x.max * 0.6; }) || h.lp < h.max * 0.35;
      var soll = wackelt ? 'schutz' : 'sturm';
      if (soll !== h.haltung && (h.hStufe < 2 || wackelt || h.lp > h.max * 0.6)) R.act({ t: 'ability', what: 'haltung', arg: soll });
    }
    if (h.tiere) befehle(R);
    if (h.id === 'nesrin' && h.adern !== undefined && S().orte[h.ort] >= (S().bal.ernteMin || 1)) {
      if (h.lp >= 5 && (h.adern < S().bal.adernMax || S().orte[h.ort] >= 2)) R.act({ t: 'ability', what: 'ernte' });
    }
    if (h.arts.some(function (a) { return a.d === 'harfe'; })) R.act({ t: 'ability', what: 'harfe' });
    if (h.id === 'tamo' && S().heroes.length > 1) { R.act({ t: 'ability', what: 'lied', arg: { i: (S().turn + 1) % S().heroes.length, k: 'angriff' } }); if (S().round >= 2) R.act({ t: 'ability', what: 'epos' }); }
    /* Schergen: an einen Ort ziehen, an dem der Angriff der Hand Schergen erschlagen kann */
    var ms = S().schergen || [];
    if (ms.length && me().hand.length >= 2 && !S().ts.moved) {
      var hh = me(), worth = function (c) { return (C[c.d].gold || 0) + (C[c.d].licht || 0) + (C[c.d].angriff || 0) * 1.5 + (C[c.d].k || 0) * 0.2; };
      var drop = hh.hand.slice().sort(function (a, b) { return worth(a) - worth(b); })[0];
      var atk = S().ts.angriff + hh.hand.filter(function (c) { return c !== drop; }).reduce(function (a, c) { return a + (C[c.d].angriff || 0); }, 0);
      var here = ms.filter(function (m) { return m.o === hh.ort && m.lp <= atk; }).length, best = null, bv = here ? 1e9 : 0;
      SWL.ORTE.forEach(function (o) {
        if (o === hh.ort) return;
        var kill = ms.filter(function (m) { return m.o === o; }).sort(function (a, b) { return a.lp - b.lp; }), a = atk, k = 0;
        kill.forEach(function (m) { if (m.lp <= a) { a -= m.lp; k++; } });
        var v = k * (1 + S().orte[o] * 0.5); if (k && v > bv) { bv = v; best = o; }
      });
      if (best) R.act({ t: 'move', o: best, u: drop.u });
    }
    /* alle Karten spielen; Tamo hebt sich je eine Karte jeder Kartenart für den Schluss auf */
    var spaet = [];
    if (me().noten) {
      var arten = {}; me().hand.forEach(function (x) { var t = C[x.d].t; if (SWL.LIEDER && ['schatz', 'waffe', 'zauber', 'artefakt'].indexOf(t) >= 0 && !arten[t]) arten[t] = x.u; });
      var ak = Object.keys(arten); if (ak.length >= 3) spaet = ak.sort(function (a, b) { return (a === 'schatz' ? -1 : 0) - (b === 'schatz' ? -1 : 0); }).map(function (t) { return arten[t]; });
    }
    guard = 0;
    while (guard++ < 30 && !S().over) {
      var frueh = me().hand.filter(function (x) { return spaet.indexOf(x.u) < 0; }), c;
      if (frueh.length) c = pickCard(S(), Object.assign({}, me(), { hand: frueh }));
      else { var rest = spaet.filter(function (u) { return me().hand.some(function (x) { return x.u === u; }); }); c = rest.length ? me().hand.filter(function (x) { return x.u === rest[0]; })[0] : pickCard(S(), me()); }
      if (!c) break;
      /* Ortwin: vor dem Amboss noch ein Bollwerk bauen, wenn die Glut dann für ein Stück oder ein Meisterstück reicht */
      if (C[c.d].schmiede && me().id === 'ortwin' && !S().ts.bau) {
        var gl = S().ts.glut || 0, bk = SWL.up(me(), 0, 1) ? S().bal.bollwerk - 1 : S().bal.bollwerk;
        var sg = S().bal.schmiedeGlut || 2, mg = S().bal.meisterGlut || 4, ag = C[c.d].glut || 0;
        if ((gl + ag < sg && gl + ag + 1 >= sg || gl + ag < mg && gl + ag + 1 >= mg) && S().ts.gold >= bk) { var bo = [me().ort].concat(SWL.up(me(), 0, 2) ? SWL.nachbarn(me().ort) : []).filter(function (o) { return !(S().bollwerk && S().bollwerk[o]); }).sort(function (a, b) { return S().orte[b] - S().orte[a]; })[0]; if (bo) R.act({ t: 'ability', what: 'bau', arg: bo }); }
      }
      if (!R.act({ t: 'play', u: c.u })) break;
    }
    if (S().over) return;
    if (me().tiere && (S().ts.extraBefehl || !S().ts.befehle)) befehle(R);
    /* Mirela: Glückswurf aus dem Becher nach den Karten, vor dem Einkauf (das Gold kann noch helfen) */
    if (me().id === 'mirela' && me().strasse && S().bal.becher !== null && S().bal.becher !== undefined && S().ts.gold >= S().bal.becher) R.act({ t: 'ability', what: 'becher' });
    var m2 = me();
    if (m2.noten) { var ls = SWL.lieder(m2); ['finale', 'dreiklang', 'kehrreim'].some(function (l) { return ls.indexOf(l) >= 0 && R.act({ t: 'ability', what: 'singen', arg: l }); }); }
    if (m2.adern) {
      var mit = S().ts.angriff + m2.adern * S().bal.opferAngriff, ohne = S().ts.angriff;
      var lohnt = aliveTargets(S()).some(function (v) { return SWL.attackPreview(S(), v.id, ohne).dmg < v.lp && SWL.attackPreview(S(), v.id, mit).dmg >= v.lp; }) || (S().schergen || []).some(function (m) { return m.o === m2.ort && m.lp > ohne && m.lp <= mit; });
      if (lohnt || m2.lp <= 3) R.act({ t: 'ability', what: 'blutopfer' });
    }
    /* Ilvars Kerzen: nehmen, solange genug brennen */
    var ilv = S().heroes.filter(function (x) { return x.id === 'ilvar' && x.kerzen > 0; })[0];
    if (ilv && !S().ts.kerze) {
      if (me().lp < me().max * 0.4 && me().lp < me().max) R.act({ t: 'ability', what: 'kerze', arg: 'heal' });
      else if (ilv.kerzen >= 2 && ilv !== me()) R.act({ t: 'ability', what: 'kerze', arg: 'licht' });
    }
    if (m2.tiere && m2.wildnis && m2.wildnis.length) {
      var zk = Math.max(0, S().bal.zaehmen - (SWL.hatTier(m2, 'eule') ? 1 : 0) - (S().ts.zaehmRabatt || 0)), druck = SWL.ORTE.some(function (o) { return S().orte[o] >= S().bal.cap - 1; });
      if (S().ts.licht >= zk && !druck) {
        var neuW = TIERWERT[m2.wildnis[0]] || 2;
        if (m2.tiere.length < SWL.tierPlaetze(m2)) R.act({ t: 'ability', what: 'zaehmen' });
        else { var schw = m2.tiere.map(function (t, i) { return { i: i, w: TIERWERT[t.id] || 2 }; }).sort(function (a, b) { return a.w - b.w; })[0]; if (schw && neuW > schw.w + 0.3) R.act({ t: 'ability', what: 'zaehmen', arg: schw.i }); }
      }
    }
    if (m2.id === 'nesrin' && m2.lp >= 6) R.act({ t: 'ability', what: 'blutpreis', arg: aliveTargets(S()).length ? 'angriff' : 'gold' });
    if (m2.id === 'nesrin' && S().ts.angriff >= 4) R.act({ t: 'ability', what: 'blutmond' });
    if (m2.id === 'yara') {
      (S().schergen || []).filter(function (m) { return m.o === m2.ort || SWL.nachbarn(m2.ort).indexOf(m.o) >= 0; }).slice(0, 1).forEach(function (m) { R.act({ t: 'ability', what: 'rudel', arg: m.id }); });
      if (S().orte.hain >= 2 || S().heroes.some(function (x) { return x.lp < x.max / 2; })) R.act({ t: 'ability', what: 'waldsegen' });
    }
    if (S().verwuestet && S().verwuestet[m2.ort] && S().ts.gold >= S().bal.aufbau) R.act({ t: 'ability', what: 'aufbau' });
    if (m2.id === 'ortwin') {
      var opts = [m2.ort].concat(SWL.up(m2, 0, 2) ? SWL.nachbarn(m2.ort) : []).filter(function (o) { return S().orte[o] >= 2 && !(S().bollwerk && S().bollwerk[o]); }).sort(function (a, b) { return S().orte[b] - S().orte[a]; });
      if (opts.length) R.act({ t: 'ability', what: 'bau', arg: opts[0] });
    }
    if (S().over) return;
    var cap = S().bal.cap;
    /* läutern: Orte nahe am Überquellen */
    SWL.ORTE.filter(function (o) { return S().orte[o] >= cap - 1; }).sort(function (a, b) { return S().orte[b] - S().orte[a]; }).forEach(function (o) {
      var g = 0; while (g++ < 4 && !S().over && S().orte[o] >= cap - 1 && S().ts.licht >= SWL.purifyCost(S())) { if (!R.act({ t: 'purify', o: o })) break; }
    });
    SWL.ORTE.filter(function (o) { return S().orte[o] >= cap; }).forEach(function (o) {
      var g = 0; while (g++ < 4 && !S().over && S().orte[o] >= cap && S().ts.angriff >= SWL.purifyCostA(S())) { if (!R.act({ t: 'purify', o: o, mitAngriff: true })) break; }
    });
    /* Makel tilgen */
    guard = 0;
    while (!S().over && guard++ < 4 && me().hand.some(function (x) { return x.d === 'makel'; })) {
      var mm = me(); if (!(S().ts.licht >= S().bal.tilgen || (mm.id === 'nesrin' && SWL.up(mm, 0, 3) && mm.lp > 4))) break;
      if (!R.act({ t: 'ability', what: 'tilgen' })) break;
    }
    /* heilen am eigenen Ort */
    S().heroes.forEach(function (x, i) { var g = 0; while (g++ < 6 && !S().over && S().heroes[i].ort === me().ort && S().heroes[i].lp < S().heroes[i].max * 0.5 && S().ts.licht >= 1) { if (!R.act({ t: 'heal', i: i })) break; } });
    /* Licht bannen nur, wenn es einen Schergen oder Bösewicht erst erlegbar macht, oder wenn es nichts mehr zu läutern gibt */
    var rate = SWL.bannRate(S());
    if ((!SWL.bannErlaubt || SWL.bannErlaubt(S())) && S().ts.licht >= rate && (aliveTargets(S()).length || (S().schergen || []).length)) {
      var can = Math.floor(S().ts.licht / rate), A0 = S().ts.angriff, best = 0;
      (S().schergen || []).forEach(function (m) { if (m.o === me().ort && m.lp > A0) { var x = m.lp - A0; if (x <= can && (!best || x < best)) best = x; } });
      aliveTargets(S()).forEach(function (v) { for (var x = 1; x <= can; x++) { if (SWL.attackPreview(S(), v.id, A0 + x).dmg >= v.lp && SWL.attackPreview(S(), v.id, A0).dmg < v.lp) { if (!best || x < best) best = x; break; } } });
      var dreck = SWL.ORTE.reduce(function (a, o) { return a + S().orte[o]; }, 0);
      if (best) R.act({ t: 'bannen', n: best });
      else if (!dreck && aliveTargets(S()).length && A0 + can >= 2) R.act({ t: 'bannen', n: can });
    }
    /* Schergen am eigenen Ort erschlagen */
    guard = 0;
    while (!S().over && guard++ < 6) {
      var hereM = (S().schergen || []).filter(function (m) { return m.o === me().ort && m.lp <= S().ts.angriff; }).sort(function (a, b) { return a.lp - b.lp; })[0];
      if (!hereM || !R.act({ t: 'scherge', id: hereM.id })) break;
    }
    /* Forderung des Kettenritters annehmen */
    if (S().forderung && S().forderung.hero === S().turn && !(S().ts.hit && S().ts.hit.kettenritter) && S().ts.angriff > 0) {
      var kr = S().villains.filter(function (v) { return v.id === 'kettenritter' && v.alive; })[0];
      if (kr) R.act({ t: 'attack', v: 'kettenritter', n: S().ts.angriff });
    }
    /* Bösewichte angreifen */
    var angreifen = function () {
      var g2 = 0;
      while (!S().over && g2++ < 6) {
        var hm = (S().schergen || []).filter(function (m) { return m.o === me().ort && m.lp <= S().ts.angriff; }).sort(function (a, b) { return a.lp - b.lp; })[0];
        if (!hm || !R.act({ t: 'scherge', id: hm.id })) break;
      }
      g2 = 0;
      while (S().ts.angriff > 0 && g2++ < 10 && !S().over) {
        var alive = aliveTargets(S()); if (!alive.length) break;
        alive.sort(function (a, b) { return a.lp - b.lp; });
        var target = alive.filter(function (v) { return SWL.attackPreview(S(), v.id, S().ts.angriff).dmg >= v.lp; })[0] || alive[0];
        if (!R.act({ t: 'attack', v: target.id, n: killMenge(S(), target) })) break;
      }
    };
    angreifen();
    if (S().over) return;
    /* kaufen */
    guard = 0;
    while (guard++ < 6 && !S().over) {
      var list = [], St = S();
      St.auslage.forEach(function (id, i) { list.push({ src: { from: 'auslage', i: i }, k: SWL.kosten(St, id, true), raw: C[id].k, id: id }); });
      SWL.DAUER.forEach(function (id) { list.push({ src: { from: 'dauer', id: id }, k: SWL.kosten(St, id, false), raw: C[id].k - 0.5, id: id }); });
      var dirt = SWL.ORTE.reduce(function (a, o) { return a + St.orte[o]; }, 0);
      var mine = me().deck.concat(me().discard, me().hand, St.ts.played, me().arts), gzahl = {};
      mine.forEach(function (x) { var g = C[x.d].g; if (g) gzahl[g] = (gzahl[g] || 0) + 1; });
      var vielG = Object.keys(gzahl).filter(function (g) { return gzahl[g] >= 2; }).length;
      var val = function (o) {
        var cc = C[o.id], v = o.raw, eig = gzahl[cc.g] || 0;
        if (dirt >= 6 && (cc.licht || cc.purify)) v += 3; if (cc.t === 'artefakt') v += 1;
        if ((cc.bonus || cc.perGuild || cc.next) && eig >= 4) v += 1.5;
        if (cc.onPlay && (gzahl[cc.onPlay.g] || 0) >= 5) v += 2;
        if (cc.vielfalt && vielG >= cc.vielfalt.n) v += 1.5;
        if (cc.wild && vielG >= 2) v += 1;
        return v;
      };
      var aff = list.filter(function (o) { return o.k <= St.ts.gold && o.raw >= 2; }).sort(function (a, b) { return val(b) - val(a); });
      if (SWL.linger(St, 'goldfieber') && me().lp <= 3) break;
      if (!aff.length || !R.act({ t: 'buy', src: aff[0].src })) break;
    }
    /* übriges Licht: erst läutern (gesperrte Orte überspringen), dann Verletzte am eigenen Ort heilen */
    guard = 0; var gesperrt = {};
    while (!S().over && S().ts.licht >= SWL.purifyCost(S()) && guard++ < 12) {
      var o2 = SWL.ORTE.filter(function (o) { return S().orte[o] > 0 && !gesperrt[o]; }).sort(function (a, b) { return S().orte[b] - S().orte[a]; })[0];
      if (!o2) break;
      if (!R.act({ t: 'purify', o: o2 })) gesperrt[o2] = true;
    }
    if (S().over) return;
    S().heroes.forEach(function (x, i) { var g = 0; while (g++ < 8 && !S().over && S().heroes[i].ort === me().ort && S().heroes[i].lp < S().heroes[i].max && S().ts.licht >= 1) { if (!R.act({ t: 'heal', i: i })) break; } });
    /* Was dann noch übrig ist und nicht in Ilvars Kerzen passt, wird gebannt und geht als Angriff auf Schergen und Bösewichte */
    var ich = me(), freiK = ich.kerzen !== undefined ? Math.max(0, (S().bal.kerzenMax || 3) - ich.kerzen) : 0;
    if ((!SWL.bannErlaubt || SWL.bannErlaubt(S())) && (aliveTargets(S()).length || (S().schergen || []).some(function (m) { return m.o === me().ort; }))) {
      guard = 0; var gebannt = 0;
      while (!S().over && guard++ < 12 && S().ts.licht - freiK >= SWL.bannRate(S())) { if (!R.act({ t: 'bannen', n: 1 })) break; gebannt++; }
      if (gebannt) angreifen();
    }
    if (S().over) return;
    R.act({ t: 'end' });
  }

  /* Ganzen Zug planen. isHuman(S, p) hält an, sobald ein Mensch wählen muss. */
  function plan(S, isHuman) {
    var R = runner(S, isHuman);
    try { if (S.pendingQ.length) R.pend(); if (!R.S.over && R.S.phase === 'held') turn(R); }
    catch (e) { if (e !== STOP) throw e; }
    return { acts: R.acts, S: R.S };
  }
  /* Nächste Aktion für die Oberfläche */
  function next(S, isHuman) {
    if (S.pendingQ.length) { var p = S.pendingQ[0]; if (isHuman && isHuman(S, p)) return null; return { t: 'resolve', value: resolveValue(S, p) }; }
    var pl = plan(S, isHuman);
    return pl.acts[0] || (S.phase === 'held' && !S.over ? { t: 'end' } : null);
  }
  return { plan: plan, next: next, resolveValue: resolveValue, botOwns: botOwns };
})();
