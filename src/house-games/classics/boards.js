import { Logic } from './logic.js'

/* ================================================================
   Brett-Grafiken (SVG). Jede Funktion bekommt den Spielzustand und
   ein Ansichts-Objekt o = { act, sel, colors, fresh, preview }.
   ================================================================ */
export const Boards = (function () {
  var MM = Logic.muehle.M;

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

  return { vier: vier, muehle: muehle, dame: dame };
})();
