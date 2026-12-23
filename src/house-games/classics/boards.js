import { Logic } from './logic.js'

/* ================================================================
   Brett-Grafiken (SVG). Jede Funktion bekommt den Spielzustand und
   ein Ansichts-Objekt o = { act, sel, colors, fresh, preview }.
   ================================================================ */
export const Boards = (function () {
  var MA = Logic.ludo.MA, MM = Logic.muehle.M;

  function pips(v) {
    var P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    return P[v] || [];
  }
  function dieSvg(cx, cy, size, v, extra) {
    var h = size / 2, q = size * 0.27, r = size * 0.09;
    var out = '<g transform="translate(' + cx + ' ' + cy + ')"><g' + (extra || '') + '>';
    out += '<rect x="' + -h + '" y="' + -h + '" width="' + size + '" height="' + size + '" rx="' + size * 0.18 + '" fill="var(--card)" stroke="var(--wood-line)" stroke-width="3"/>';
    if (v) pips(v).forEach(function (p) { out += '<circle cx="' + p[0] * q + '" cy="' + p[1] * q + '" r="' + r + '" fill="var(--card-ink)"/>'; });
    else out += '<text x="0" y="' + size * 0.14 + '" text-anchor="middle" font-family="var(--f-display)" font-size="' + size * 0.42 + '" fill="var(--card-ink)">?</text>';
    return out + '</g></g>';
  }
  function holePath(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z'; }

  /* ---------------- Vier in einer Reihe ---------------- */
  function vier(s, o) {
    var out = '<svg class="board" viewBox="0 0 700 716" role="img" aria-label="Spielbrett Vier in einer Reihe">';
    var col = function (p) { return 'var(--' + o.colors[p] + ')'; };
    for (var i = 0; i < 42; i++) {
      var p = s.board[i]; if (p < 0) continue;
      var r = Math.floor(i / 7), c = i % 7, cx = 50 + c * 100, cy = 166 + r * 100;
      var fresh = o.fresh && s.last === i;
      out += '<g' + (fresh ? ' class="drop" style="--fall:' + -(r * 100 + 166) + 'px"' : '') + '><circle cx="' + cx + '" cy="' + cy + '" r="42" fill="' + col(p) + '"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="29" fill="none" stroke="rgb(0 0 0 / .16)" stroke-width="5"/></g>';
    }
    var d = 'M24 116h652a24 24 0 0 1 24 24v552a24 24 0 0 1-24 24H24a24 24 0 0 1-24-24V140a24 24 0 0 1 24-24Z';
    for (i = 0; i < 42; i++) d += holePath(50 + (i % 7) * 100, 166 + Math.floor(i / 7) * 100, 44);
    out += '<path d="' + d + '" fill="var(--wood-2)" stroke="var(--wood-line)" stroke-width="3" fill-rule="evenodd"/>';
    if (s.line) s.line.forEach(function (k) { out += '<circle cx="' + (50 + (k % 7) * 100) + '" cy="' + (166 + Math.floor(k / 7) * 100) + '" r="46" fill="none" stroke="var(--yellow)" stroke-width="8"/>'; });
    else if (s.last !== null && s.last !== undefined && !o.preview) {
      out += '<circle cx="' + (50 + (s.last % 7) * 100) + '" cy="' + (166 + Math.floor(s.last / 7) * 100) + '" r="8" fill="rgb(0 0 0 / .35)"/>';
    }
    if (o.act) for (var cc = 0; cc < 7; cc++) {
      if (s.board[cc] !== -1) continue;
      out += '<g class="c4-col hit" data-col="' + cc + '"><rect x="' + cc * 100 + '" y="0" width="100" height="716" fill="transparent"/>' +
        '<circle class="ghost" cx="' + (50 + cc * 100) + '" cy="52" r="40" fill="' + col(s.turn) + '"/></g>';
    }
    return out + '</svg>';
  }

  /* ---------------- Mühle ---------------- */
  function muehle(s, o) {
    var X = function (i) { return 60 + MM.pos[i][0] * 100; }, Y = function (i) { return 60 + MM.pos[i][1] * 100; };
    var out = '<svg class="board" viewBox="0 0 720 720" role="img" aria-label="Spielbrett Mühle">';
    out += '<rect x="4" y="4" width="712" height="712" rx="26" fill="var(--wood)" stroke="var(--wood-2)" stroke-width="8"/>';
    var L = 'stroke="var(--wood-line)" stroke-width="6" fill="none" stroke-linecap="round"';
    out += '<rect x="60" y="60" width="600" height="600" ' + L + '/><rect x="160" y="160" width="400" height="400" ' + L + '/><rect x="260" y="260" width="200" height="200" ' + L + '/>';
    out += '<path d="M360 60V260M360 460V660M60 360H260M460 360H660" ' + L + '/>';
    for (var i = 0; i < 24; i++) out += '<circle cx="' + X(i) + '" cy="' + Y(i) + '" r="10" fill="var(--wood-line)"/>';
    var targets = o.targets || [], removable = o.removable || [], movable = o.movable || [];
    if (s.last && !o.preview && s.last.t === 'move') out += '<circle cx="' + X(s.last.from) + '" cy="' + Y(s.last.from) + '" r="22" fill="none" stroke="var(--wood-line)" stroke-width="3" stroke-dasharray="6 6"/>';
    for (i = 0; i < 24; i++) {
      var p = s.board[i]; if (p < 0) continue;
      var fill = 'var(--' + o.colors[p] + ')';
      out += '<circle cx="' + X(i) + '" cy="' + Y(i) + '" r="36" fill="' + fill + '" stroke="var(--wood-line)" stroke-width="3"/>' +
        '<circle cx="' + X(i) + '" cy="' + Y(i) + '" r="22" fill="none" stroke="' + (p === 0 ? 'rgb(0 0 0 / .12)' : 'rgb(255 255 255 / .14)') + '" stroke-width="4"/>';
      if (s.last && !o.preview && s.last.to === i) out += '<circle cx="' + X(i) + '" cy="' + Y(i) + '" r="6" fill="var(--red)"/>';
      if (movable.indexOf(i) >= 0 && o.sel !== i) out += '<circle cx="' + X(i) + '" cy="' + Y(i) + '" r="41" fill="none" stroke="var(--yellow)" stroke-width="3" opacity=".7"/>';
      if (o.sel === i) out += '<circle cx="' + X(i) + '" cy="' + Y(i) + '" r="42" fill="none" stroke="var(--yellow)" stroke-width="7"/>';
      if (removable.indexOf(i) >= 0) out += '<circle class="pulse" cx="' + X(i) + '" cy="' + Y(i) + '" r="42" fill="none" stroke="var(--red)" stroke-width="6" stroke-dasharray="10 6"/>';
    }
    targets.forEach(function (t) { out += '<circle cx="' + X(t) + '" cy="' + Y(t) + '" r="15" fill="var(--yellow)" stroke="var(--wood-line)" stroke-width="2"/>'; });
    if (o.act) for (i = 0; i < 24; i++) out += '<circle class="hit" data-pt="' + i + '" cx="' + X(i) + '" cy="' + Y(i) + '" r="46" fill="transparent"/>';
    return out + '</svg>';
  }

  /* ---------------- Dame ---------------- */
  var crown = 'M-15 9V-6l7.5 7L0-11l7.5 12L15-6V9Z';
  function dame(s, o) {
    var out = '<svg class="board" viewBox="0 0 680 680" role="img" aria-label="Spielbrett Dame">';
    out += '<rect x="0" y="0" width="680" height="680" rx="16" fill="var(--wood-2)"/>';
    var lastSq = (s.last && !o.preview) ? s.last.path : [];
    for (var i = 0; i < 64; i++) {
      var r = Math.floor(i / 8), c = i % 8, x = 20 + c * 80, y = 20 + r * 80, dark = (r + c) % 2 === 1;
      out += '<rect x="' + x + '" y="' + y + '" width="80" height="80" fill="' + (dark ? 'color-mix(in srgb, var(--wood-line) 72%, var(--wood))' : 'var(--wood)') + '"/>';
      if (lastSq.indexOf(i) >= 0) out += '<rect x="' + x + '" y="' + y + '" width="80" height="80" fill="var(--yellow)" opacity=".28"/>';
    }
    var targets = o.targets || [], movable = o.movable || [];
    for (i = 0; i < 64; i++) {
      var v = s.board[i]; if (!v) continue;
      var cx = 60 + (i % 8) * 80, cy = 60 + Math.floor(i / 8) * 80, white = v > 0;
      var fill = 'var(--' + o.colors[white ? 0 : 1] + ')';
      out += '<g transform="translate(' + cx + ' ' + cy + ')">' +
        '<circle r="31" cy="4" fill="rgb(0 0 0 / .3)"/>' +
        '<circle r="31" fill="' + fill + '" stroke="' + (white ? 'var(--wood-line)' : 'color-mix(in srgb, var(--stone-l) 35%, var(--stone-d))') + '" stroke-width="3"/>' +
        '<circle r="20" fill="none" stroke="' + (white ? 'rgb(0 0 0 / .14)' : 'rgb(255 255 255 / .16)') + '" stroke-width="3"/>';
      if (v === 2 || v === -2) out += '<path d="' + crown + '" fill="var(--yellow)" stroke="var(--wood-line)" stroke-width="2" stroke-linejoin="round"/>';
      if (movable.indexOf(i) >= 0 && o.sel !== i) out += '<circle r="36" fill="none" stroke="var(--yellow)" stroke-width="3" opacity=".75"/>';
      if (o.sel === i) out += '<circle r="37" fill="none" stroke="var(--yellow)" stroke-width="7"/>';
      out += '</g>';
    }
    targets.forEach(function (t) { out += '<circle cx="' + (60 + (t % 8) * 80) + '" cy="' + (60 + Math.floor(t / 8) * 80) + '" r="14" fill="var(--yellow)" stroke="var(--wood-line)" stroke-width="2"/>'; });
    if (o.act) for (i = 0; i < 64; i++) if ((Math.floor(i / 8) + i % 8) % 2 === 1)
      out += '<rect class="hit" data-sq="' + i + '" x="' + (20 + (i % 8) * 80) + '" y="' + (20 + Math.floor(i / 8) * 80) + '" width="80" height="80" fill="transparent"/>';
    return out + '</svg>';
  }

  /* ---------------- Ludo ---------------- */
  var MCOL = ['red', 'blue', 'green', 'yellow'];
  function ludo(s, o) {
    var P = function (xy) { return [40 + xy[0] * 60, 40 + xy[1] * 60]; };
    var out = '<svg class="board" viewBox="0 0 680 680" role="img" aria-label="Spielbrett Ludo">';
    out += '<rect x="0" y="0" width="680" height="680" rx="26" fill="var(--wood)" stroke="var(--wood-2)" stroke-width="8"/>';
    var pts = MA.track.map(P).map(function (p) { return p.join(','); }).join(' ');
    out += '<polygon points="' + pts + '" fill="none" stroke="var(--wood-line)" stroke-width="5" stroke-linejoin="round"/>';
    var used = {}; s.colors.forEach(function (c) { used[c] = true; });
    MA.track.forEach(function (xy, k) {
      var p = P(xy), startOf = k % 10 === 0 ? k / 10 : -1;
      var fill = startOf >= 0 ? 'color-mix(in srgb, var(--' + MCOL[startOf] + ') 78%, var(--field))' : 'var(--field)';
      out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="24" fill="' + fill + '" stroke="var(--wood-line)" stroke-width="3"/>';
    });
    for (var c = 0; c < 4; c++) {
      var tint = 'color-mix(in srgb, var(--' + MCOL[c] + ') ' + (used[c] ? 42 : 16) + '%, var(--field))';
      MA.goal[c].forEach(function (xy) { var p = P(xy); out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="24" fill="' + tint + '" stroke="var(--wood-line)" stroke-width="3"/>'; });
      MA.house[c].forEach(function (xy) { var p = P(xy); out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="24" fill="' + tint + '" stroke="var(--wood-line)" stroke-width="3"/>'; });
    }
    var posOf = function (pl, i, q) {
      var color = s.colors[pl];
      if (q < 0) return P(MA.house[color][i]);
      if (q >= 40) return P(MA.goal[color][q - 40]);
      return P(MA.track[Logic.ludo.abs(color, q)]);
    };
    if (s.last && s.last.t === 'move' && !o.preview && s.last.from >= 0) {
      var lp = posOf(s.last.by, s.last.piece, s.last.from);
      out += '<circle cx="' + lp[0] + '" cy="' + lp[1] + '" r="13" fill="none" stroke="var(--wood-line)" stroke-width="3" stroke-dasharray="4 4"/>';
    }
    var movable = o.movable || [];
    s.pieces.forEach(function (arr, pl) {
      arr.forEach(function (q, i) {
        var p = posOf(pl, i, q), col = 'var(--' + MCOL[s.colors[pl]] + ')';
        var mv = movable.indexOf(i) >= 0 && pl === s.turn;
        out += '<g transform="translate(' + p[0] + ' ' + p[1] + ')">';
        if (mv) out += '<circle class="pulse" r="27" fill="none" stroke="var(--stone-l)" stroke-width="5"/>';
        out += '<circle r="18" cy="3" fill="rgb(0 0 0 / .3)"/><circle r="18" fill="' + col + '" stroke="color-mix(in srgb, ' + col + ' 55%, #000)" stroke-width="3"/>' +
          '<circle r="7" cx="-4" cy="-4" fill="rgb(255 255 255 / .4)"/>';
        if (s.last && s.last.t === 'move' && s.last.by === pl && s.last.piece === i && !o.preview) out += '<circle r="22" fill="none" stroke="var(--card-ink)" stroke-width="2"/>';
        if (mv && o.act) out += '<circle class="hit" data-piece="' + i + '" r="30" fill="transparent"/>';
        out += '</g>';
      });
    });
    var dv = s.dice || (s.last && s.last.value) || 0;
    var canRoll = o.act && s.phase === 'roll' && (s.winner === null || s.winner === undefined);
    out += '<g' + (canRoll ? ' class="hit" data-dice="1"' : '') + '>';
    if (canRoll) out += '<circle class="pulse" cx="340" cy="340" r="58" fill="none" stroke="var(--stone-l)" stroke-width="5"/>';
    out += dieSvg(340, 340, 76, dv, o.rolled ? ' class="roll"' : '') + '</g>';
    return out + '</svg>';
  }

  return { vier: vier, muehle: muehle, dame: dame, ludo: ludo, dieSvg: dieSvg, pips: pips, MCOL: MCOL };
})();
