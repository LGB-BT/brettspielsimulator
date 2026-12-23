/* ================================================================
   SCHATTENWACHT – Artwork (SVG, einheitlicher Stil)
   Dunkle Holzschnitt-Ästhetik: knochenfarbene Formen mit Tintenkontur,
   Schraffur für Schatten, farbiges Glimmen je Gilde/Wesen.
   Artus-Sage trifft Lovecraft.
   ================================================================ */
export const SWArt = (function () {
  var K = '#0D0B12', B = '#E9DFC6', B2 = '#B8A787', B3 = '#8A7C63', G = '#D8B256', G2 = '#8E6D27', R = '#A8342C', T = '#5BB5A6', V = '#A273E6', S = '#C9D0DA', W = '#6E9CCB', F = '#F3C35A', F2 = '#E0702E', DK = '#1A1520', GR = '#5E8C4A';

  function p(d, fill, o) { o = o || {}; return '<path d="' + d + '" fill="' + fill + '" stroke="' + (o.s || K) + '" stroke-width="' + (o.w || 1.6) + '" stroke-linejoin="round" stroke-linecap="round"' + (o.x || '') + '/>'; }
  function ln(d, col, w, x) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 1.6) + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>'; }
  function c(cx, cy, r, fill, o) { o = o || {}; return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" stroke="' + (o.s || K) + '" stroke-width="' + (o.w === undefined ? 1.6 : o.w) + '"' + (o.x || '') + '/>'; }
  function e(cx, cy, rx, ry, fill, o) { o = o || {}; return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" stroke="' + (o.s || K) + '" stroke-width="' + (o.w === undefined ? 1.6 : o.w) + '"' + (o.x || '') + '/>'; }
  function glow(cx, cy, r, id) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#swGlow' + id + ')" stroke="none"/>'; }
  function hatch(d) { return '<path d="' + d + '" fill="url(#swHatch)" stroke="none"/>'; }

  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    rg('klinge', '#6E2621', '#2A1418', '#120E15') + rg('licht', '#7A5E22', '#2A2116', '#120E15') + rg('muenze', '#3F5B2D', '#1B2116', '#120E15') +
    rg('schatten', '#2F3C70', '#171A2E', '#110F18') + rg('none', '#4A3D2E', '#1E1A1A', '#120E15') + rg('violet', '#4F2F74', '#1D1428', '#0F0C14') +
    rg('teal', '#1F524C', '#10201F', '#0C0E12') + rg('ash', '#5A4A3C', '#241C1A', '#0E0B0C') + rg('red', '#5E1E1A', '#22100F', '#0F0B0D') +
    rg('yellow', '#6A5420', '#241D12', '#0F0D0C') + rg('green', '#304F25', '#161E12', '#0D0F0C') + rg('blue', '#28346A', '#141830', '#0D0D16') +
    rg('orange', '#6E4218', '#26170D', '#0F0C0B') + rg('blood', '#64142A', '#220B14', '#0E0A0D') + rg('plum', '#4E2A5E', '#1E1426', '#0F0C13') +
    gl('Y', '#FFF3C4', '#F3C35A') + gl('V', '#E4D2FF', '#A273E6') + gl('T', '#CFFFF6', '#5BB5A6') + gl('R', '#FFC9BE', '#C2463A') + gl('W', '#E5F1FF', '#6E9CCB') + gl('G', '#E8FFD8', '#6FAE55') +
    '<pattern id="swHatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="4" stroke="' + K + '" stroke-width="1.3" opacity=".55"/></pattern>' +
    '<linearGradient id="swFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>' +
    '</defs></svg>';
  function rg(id, a, b, d) { return '<radialGradient id="swg-' + id + '" cx="50%" cy="36%" r="72%"><stop offset="0" stop-color="' + a + '"/><stop offset=".58" stop-color="' + b + '"/><stop offset="1" stop-color="' + d + '"/></radialGradient>'; }
  function gl(id, a, b) { return '<radialGradient id="swGlow' + id + '"><stop offset="0" stop-color="' + a + '" stop-opacity=".95"/><stop offset=".35" stop-color="' + b + '" stop-opacity=".55"/><stop offset="1" stop-color="' + b + '" stop-opacity="0"/></radialGradient>'; }
  function ensureDefs() {
    if (typeof document === 'undefined' || document.getElementById('sw-art-defs')) return;
    var d = document.createElement('div'); d.id = 'sw-art-defs'; d.innerHTML = DEFS; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    document.body.appendChild(d);
  }

  /* ---------- Bausteine ---------- */
  function bg(g, w, h) { w = w || 160; h = h || 100; return '<rect width="' + w + '" height="' + h + '" fill="url(#swg-' + g + ')"/><rect y="' + (h * 0.55) + '" width="' + w + '" height="' + (h * 0.45) + '" fill="url(#swFloor)"/>'; }
  function coinFace(cx, cy, r, col, stamp) {
    var out = c(cx, cy, r, col) + c(cx, cy, r > 8 ? r - 4 : r * 0.55, 'none', { s: G2, w: r > 8 ? 1.2 : 0.8 });
    if (stamp === 'sword') out += p('M' + cx + ' ' + (cy - r + 7) + 'L' + (cx + 2.5) + ' ' + (cy + 4) + 'L' + (cx - 2.5) + ' ' + (cy + 4) + 'Z', G2, { w: 1 }) + ln('M' + (cx - 7) + ' ' + (cy + 4) + 'H' + (cx + 7) + 'M' + cx + ' ' + (cy + 4) + 'V' + (cy + r - 8), G2, 2);
    if (stamp === 'crown') out += p('M' + (cx - 10) + ' ' + (cy + 6) + 'L' + (cx - 11) + ' ' + (cy - 6) + 'L' + (cx - 5) + ' ' + (cy) + 'L' + cx + ' ' + (cy - 9) + 'L' + (cx + 5) + ' ' + cy + 'L' + (cx + 11) + ' ' + (cy - 6) + 'L' + (cx + 10) + ' ' + (cy + 6) + 'Z', G2, { w: 1 });
    if (stamp === 'moon') out += p('M' + (cx + 3) + ' ' + (cy - 11) + 'A11 11 0 1 0 ' + (cx + 3) + ' ' + (cy + 11) + 'A8 11 0 1 1 ' + (cx + 3) + ' ' + (cy - 11) + 'Z', '#8E96A3', { w: 1 });
    if (stamp === 'sun') { out += c(cx, cy, 5, G2, { w: 0 }); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; out += ln('M' + (cx + Math.cos(a) * 8).toFixed(1) + ' ' + (cy + Math.sin(a) * 8).toFixed(1) + 'L' + (cx + Math.cos(a) * 12).toFixed(1) + ' ' + (cy + Math.sin(a) * 12).toFixed(1), G2, 1.6); } }
    return out;
  }
  function coinStack(cx, base, n, col) {
    var out = '';
    for (var i = 0; i < n; i++) { var y = base - i * 6; out += p('M' + (cx - 20) + ' ' + y + 'v5a20 7 0 0 0 40 0v-5', col === S ? '#8E96A3' : G2) + e(cx, y, 20, 7, col); }
    return out;
  }
  function flame(cx, cy, s, inner) {
    var out = glow(cx, cy - 4 * s, 22 * s, 'Y');
    out += p('M' + cx + ' ' + (cy - 22 * s) + 'C' + (cx + 10 * s) + ' ' + (cy - 10 * s) + ' ' + (cx + 11 * s) + ' ' + (cy + 2 * s) + ' ' + cx + ' ' + (cy + 4 * s) + 'C' + (cx - 11 * s) + ' ' + (cy + 2 * s) + ' ' + (cx - 10 * s) + ' ' + (cy - 10 * s) + ' ' + cx + ' ' + (cy - 22 * s) + 'Z', F2, { w: 1.2 });
    if (inner !== false) out += p('M' + cx + ' ' + (cy - 12 * s) + 'C' + (cx + 5 * s) + ' ' + (cy - 5 * s) + ' ' + (cx + 5 * s) + ' ' + (cy + 1 * s) + ' ' + cx + ' ' + (cy + 2 * s) + 'C' + (cx - 5 * s) + ' ' + (cy + 1 * s) + ' ' + (cx - 5 * s) + ' ' + (cy - 5 * s) + ' ' + cx + ' ' + (cy - 12 * s) + 'Z', F, { w: 0 });
    return out;
  }
  function sword(x1, y1, x2, y2, wid, col) {
    // Klinge von (x1,y1) Griffende zur Spitze (x2,y2)
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    var gx = x1 + ux * L * 0.22, gy = y1 + uy * L * 0.22; // Parierstange
    var f = function (v) { return v.toFixed(1); };
    var blade = 'M' + f(gx + nx * wid) + ' ' + f(gy + ny * wid) + 'L' + f(x2 - ux * 8 + nx * wid * 0.8) + ' ' + f(y2 - uy * 8 + ny * wid * 0.8) + 'L' + f(x2) + ' ' + f(y2) + 'L' + f(x2 - ux * 8 - nx * wid * 0.8) + ' ' + f(y2 - uy * 8 - ny * wid * 0.8) + 'L' + f(gx - nx * wid) + ' ' + f(gy - ny * wid) + 'Z';
    var half = 'M' + f(gx) + ' ' + f(gy) + 'L' + f(x2) + ' ' + f(y2) + 'L' + f(x2 - ux * 8 - nx * wid * 0.8) + ' ' + f(y2 - uy * 8 - ny * wid * 0.8) + 'L' + f(gx - nx * wid) + ' ' + f(gy - ny * wid) + 'Z';
    var guard = 'M' + f(gx + nx * wid * 3.2) + ' ' + f(gy + ny * wid * 3.2) + 'L' + f(gx - nx * wid * 3.2) + ' ' + f(gy - ny * wid * 3.2);
    var grip = 'M' + f(gx) + ' ' + f(gy) + 'L' + f(x1) + ' ' + f(y1);
    return p(blade, col || B) + hatch(half) + ln(guard, K, wid * 1.7 + 2.4) + ln(guard, G, wid * 1.7) + ln(grip, K, wid * 1.3 + 2.4) + ln(grip, '#5B3A26', wid * 1.3) + c(x1, y1, wid * 1.1 + 1, G);
  }
  function dagger(x1, y1, x2, y2, col) { return sword(x1, y1, x2, y2, 3, col); }
  function eye(cx, cy, w, iris, slit) {
    var h = w * 0.42;
    return p('M' + (cx - w) + ' ' + cy + 'Q' + cx + ' ' + (cy - h * 2) + ' ' + (cx + w) + ' ' + cy + 'Q' + cx + ' ' + (cy + h * 2) + ' ' + (cx - w) + ' ' + cy + 'Z', B) +
      glow(cx, cy, w * 0.75, iris === T ? 'T' : (iris === V ? 'V' : 'Y')) + c(cx, cy, h * 1.05, iris) + (slit ? p('M' + cx + ' ' + (cy - h * 0.95) + 'Q' + (cx + h * 0.35) + ' ' + cy + ' ' + cx + ' ' + (cy + h * 0.95) + 'Q' + (cx - h * 0.35) + ' ' + cy + ' ' + cx + ' ' + (cy - h * 0.95) + 'Z', K, { w: 0 }) : c(cx, cy, h * 0.45, K, { w: 0 }));
  }
  function tentacle(x, y, dx, dy, curl, w, col) {
    var ex = x + dx, ey = y + dy;
    return p('M' + (x - w) + ' ' + y + 'C' + (x - w + dx * 0.3 + curl) + ' ' + (y + dy * 0.4) + ' ' + (ex - curl) + ' ' + (ey - dy * 0.3) + ' ' + ex + ' ' + ey + 'C' + (ex - curl * 0.6) + ' ' + (ey - dy * 0.22) + ' ' + (x + w + dx * 0.3 + curl) + ' ' + (y + dy * 0.4) + ' ' + (x + w) + ' ' + y + 'Z', col || '#3C5C58', { w: 1.2 });
  }
  function scroll(x, y, w, h, seal) {
    return p('M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + (-w) + 'Z', B) + hatch('M' + (x + w * 0.6) + ' ' + y + 'h' + (w * 0.4) + 'v' + h + 'h' + (-w * 0.4) + 'Z') +
      e(x, y + h / 2, 4, h / 2 + 2, B2) + e(x + w, y + h / 2, 4, h / 2 + 2, B2) +
      ln('M' + (x + 8) + ' ' + (y + 9) + 'h' + (w - 16) + 'M' + (x + 8) + ' ' + (y + 15) + 'h' + (w - 22) + 'M' + (x + 8) + ' ' + (y + 21) + 'h' + (w - 18), B3, 1.4) +
      (seal ? c(x + w - 12, y + h - 2, 7, R) + c(x + w - 12, y + h - 2, 3.5, '#7A211B', { w: 0 }) : '');
  }
  function bell(cx, cy, col) {
    return p('M' + (cx - 24) + ' ' + (cy + 20) + 'Q' + (cx - 20) + ' ' + (cy + 14) + ' ' + (cx - 18) + ' ' + (cy - 4) + 'Q' + (cx - 16) + ' ' + (cy - 24) + ' ' + cx + ' ' + (cy - 25) + 'Q' + (cx + 16) + ' ' + (cy - 24) + ' ' + (cx + 18) + ' ' + (cy - 4) + 'Q' + (cx + 20) + ' ' + (cy + 14) + ' ' + (cx + 24) + ' ' + (cy + 20) + 'Z', col) +
      hatch('M' + cx + ' ' + (cy - 25) + 'Q' + (cx + 16) + ' ' + (cy - 24) + ' ' + (cx + 18) + ' ' + (cy - 4) + 'Q' + (cx + 20) + ' ' + (cy + 14) + ' ' + (cx + 24) + ' ' + (cy + 20) + 'H' + cx + 'Z') +
      e(cx, cy + 20, 24, 4, B3) + c(cx, cy + 25, 4, G2) + p('M' + (cx - 4) + ' ' + (cy - 25) + 'h8v-6h-8Z', G2);
  }
  function chalice(cx, cy, col) {
    return p('M' + (cx - 20) + ' ' + (cy - 20) + 'H' + (cx + 20) + 'Q' + (cx + 18) + ' ' + (cy + 2) + ' ' + (cx + 4) + ' ' + (cy + 6) + 'V' + (cy + 20) + 'Q' + (cx + 12) + ' ' + (cy + 22) + ' ' + (cx + 14) + ' ' + (cy + 27) + 'H' + (cx - 14) + 'Q' + (cx - 12) + ' ' + (cy + 22) + ' ' + (cx - 4) + ' ' + (cy + 20) + 'V' + (cy + 6) + 'Q' + (cx - 18) + ' ' + (cy + 2) + ' ' + (cx - 20) + ' ' + (cy - 20) + 'Z', col) +
      hatch('M' + cx + ' ' + (cy - 20) + 'H' + (cx + 20) + 'Q' + (cx + 18) + ' ' + (cy + 2) + ' ' + (cx + 4) + ' ' + (cy + 6) + 'V' + (cy + 20) + 'H' + cx + 'Z') + e(cx, cy - 20, 20, 4, G2) + c(cx, cy - 6, 3, R, { w: 1 });
  }
  function scales(cx, cy, col) {
    return ln('M' + cx + ' ' + (cy - 26) + 'V' + (cy + 26), K, 6) + ln('M' + cx + ' ' + (cy - 26) + 'V' + (cy + 26), col, 3.5) +
      ln('M' + (cx - 34) + ' ' + (cy - 20) + 'L' + (cx + 34) + ' ' + (cy - 26), K, 5) + ln('M' + (cx - 34) + ' ' + (cy - 20) + 'L' + (cx + 34) + ' ' + (cy - 26), col, 3) +
      ln('M' + (cx - 34) + ' ' + (cy - 20) + 'L' + (cx - 44) + ' ' + (cy + 4) + 'M' + (cx - 34) + ' ' + (cy - 20) + 'L' + (cx - 24) + ' ' + (cy + 4) + 'M' + (cx + 34) + ' ' + (cy - 26) + 'L' + (cx + 24) + ' ' + (cy - 4) + 'M' + (cx + 34) + ' ' + (cy - 26) + 'L' + (cx + 44) + ' ' + (cy - 4), B3, 1.2) +
      p('M' + (cx - 46) + ' ' + (cy + 4) + 'Q' + (cx - 34) + ' ' + (cy + 16) + ' ' + (cx - 22) + ' ' + (cy + 4) + 'Z', col) + p('M' + (cx + 22) + ' ' + (cy - 4) + 'Q' + (cx + 34) + ' ' + (cy + 8) + ' ' + (cx + 46) + ' ' + (cy - 4) + 'Z', col) +
      e(cx - 34, cy + 2, 6, 2.5, G) + p('M' + (cx - 14) + ' ' + (cy + 26) + 'h28l-4-6h-20Z', col);
  }

  /* ---------- Kartenbilder 160×100 ---------- */
  var CARD2 = {
    trinklied: function () { return bg('muenze') + glow(76, 54, 36, 'Y') + p('M58 40h34v42q0 6 -6 6h-22q-6 0 -6 -6Z', '#8A6A3E') + hatch('M75 40h17v42q0 6 -6 6h-11Z') + p('M56 34q8 -10 20 -4q10 -8 18 2q4 8 -4 10h-30q-8 -2 -4 -8Z', '#EDE6D2') + p('M92 50q16 0 16 14q0 14 -16 14v-6q10 0 10 -8q0 -8 -10 -8Z', '#6A4E2E', { w: 1.2 }) + ln('M64 52v26M75 52v26M86 52v26', '#5A3E22', 1) + note(30, 46, 1, G) + note(124, 34, 0.9, B); },
    spottvers: function () { return bg('muenze') + glow(80, 48, 38, 'Y') + p('M50 26Q80 18 110 26Q112 54 98 70Q80 84 62 70Q48 54 50 26Z', '#EDE6D2') + hatch('M80 22Q110 26 110 26Q112 54 98 70Q90 77 80 78Z') + p('M60 40q6 -6 12 0q-6 4 -12 0Z', K, { w: 0 }) + p('M88 40q6 -6 12 0q-6 4 -12 0Z', K, { w: 0 }) + p('M62 54Q80 72 98 54Q90 66 80 66Q70 66 62 54Z', '#5A1E1A') + ln('M36 30l10 6M124 30l-10 6M32 52h12M116 52h12', G, 2); },
    ballade: function () { return bg('muenze') + glow(80, 50, 42, 'Y') + lute(80, 52, 0.9, -28) + star(36, 26, 6, 2.4, 4, F) + star(128, 30, 5, 2, 4, F) + star(120, 74, 4, 1.6, 4, F) + note(40, 74, 1, B) + note(118, 54, 0.8, G); },
    wolf: function () { return bg('licht') + glow(80, 46, 36, 'T') + p('M48 30L60 44Q70 38 80 38Q90 38 100 44L112 30L110 56Q114 66 104 76L88 88Q80 92 72 88L56 76Q46 66 50 56Z', '#6E6A62') + hatch('M80 38Q90 38 100 44L112 30L110 56Q114 66 104 76L88 88Q80 92 80 92Z') + p('M70 72Q80 80 90 72L84 84Q80 87 76 84Z', '#2A2622', { w: 1 }) + c(67, 58, 3, T, { w: 0.8 }) + c(93, 58, 3, T, { w: 0.8 }) + glow(67, 58, 7, 'T') + glow(93, 58, 7, 'T') + ln('M76 66l4 4l4 -4', K, 1.6); },
    falke: function () { return bg('licht') + glow(80, 40, 40, 'Y') + p('M80 44Q60 28 20 30Q44 40 56 54Q68 54 80 60Q92 54 104 54Q116 40 140 30Q100 28 80 44Z', '#8A6A4A') + hatch('M80 44Q100 28 140 30Q116 40 104 54Q92 54 80 60Z') + ln('M30 32l8 6M42 32l6 8M118 32l-6 8M130 32l-8 6', '#5A3E28', 1.2) + p('M72 52Q80 40 88 52Q88 72 80 80Q72 72 72 52Z', '#B09070') + c(80, 50, 6, '#8A6A4A') + c(82, 49, 1.6, F, { w: 0 }) + p('M84 52l6 2l-5 2Z', G, { w: 0.8 }) + p('M74 78l6 14l6 -14Z', '#5A3E28', { w: 1 }); },
    baer: function () { return bg('licht') + glow(80, 50, 38, 'G') + c(54, 30, 10, '#5A3E28') + c(106, 30, 10, '#5A3E28') + c(54, 30, 5, '#3A2618', { w: 0 }) + c(106, 30, 5, '#3A2618', { w: 0 }) + e(80, 56, 32, 28, '#6A4A2E') + hatch('M80 28a32 28 0 0 1 0 56Z') + e(80, 68, 14, 10, '#B08A6A') + e(80, 63, 5, 3.5, K, { w: 0 }) + c(68, 50, 2.4, K, { w: 0 }) + c(92, 50, 2.4, K, { w: 0 }) + ln('M74 72q6 4 12 0', K, 1.4); },
    kraeuter: function () { var o = bg('licht') + glow(80, 50, 36, 'G'); [[-30, '#5E8C4A'], [-15, '#6FA052'], [0, '#5E8C4A'], [15, '#7AB060'], [30, '#5E8C4A']].forEach(function (q) { o += '<g transform="translate(80 84) rotate(' + q[0] + ')">' + ln('M0 0V-58', '#3E5A30', 2) + p('M0 -30q-10 -6 -12 -16q10 2 12 12Z', q[1], { w: 1 }) + p('M0 -44q10 -6 12 -16q-10 2 -12 12Z', q[1], { w: 1 }) + p('M0 -56q-6 -6 0 -14q6 8 0 14Z', q[1], { w: 1 }) + '</g>'; }); return o + p('M70 74h20v8h-20Z', '#B08A5A', { w: 1.2 }) + ln('M72 78h16', '#7A5A3A', 1) + c(108, 30, 3, '#E8FFD8', { w: 0, x: ' opacity=".8"' }) + c(52, 26, 2.4, '#E8FFD8', { w: 0, x: ' opacity=".7"' }); },
    runenhammer: function () { return bg('klinge') + glow(92, 34, 34, 'Y') + ln('M54 92L96 34', K, 8) + ln('M54 92L96 34', '#5B3A26', 5) + p('M78 14L118 42L104 62L64 34Z', '#6A6672') + hatch('M98 28L118 42L104 62L84 48Z') + ln('M84 30l6 10M92 28l8 6M98 44l-6 6', F, 2) + glow(92, 38, 10, 'Y'); },
    blutdolch: function () { return bg('schatten') + glow(84, 44, 34, 'R') + dagger(42, 84, 116, 20, S) + p('M110 30q-4 8 0 12q4 -4 0 -12Z', R, { w: 0.8 }) + p('M104 46q-3 6 0 9q3 -3 0 -9Z', R, { w: 0.6 }) + p('M98 62q-4 8 0 12q4 -4 0 -12Z', R, { w: 0.8 }) + e(98, 88, 16, 4, '#5E1426', { w: 0.8 }); },
    aderlass: function () { return bg('schatten') + glow(80, 56, 36, 'R') + p('M46 54Q80 96 114 54Z', '#4A4652') + hatch('M80 54H114Q104 78 80 80Z') + e(80, 54, 34, 7, '#5E1426') + e(80, 54, 26, 5, '#8E2238', { w: 0 }) + eye(80, 54, 9, R, true) + p('M80 14q-6 12 0 18q6 -6 0 -18Z', R, { w: 0.8 }) + p('M80 34q-3 6 0 9q3 -3 0 -9Z', R, { w: 0.6 }); },
    schleier: function () { var o = bg('teal') + glow(80, 46, 40, 'T') + p('M44 18Q80 6 116 18Q120 60 108 92H52Q40 60 44 18Z', '#E5E0D4', { x: ' opacity=".92"' }) + hatch('M80 12Q116 18 116 18Q120 60 108 92H80Z') + ln('M58 30Q56 60 62 90M80 22V92M102 30Q104 60 98 90', B2, 1); [[68, 42], [92, 40], [80, 58], [70, 70], [92, 68]].forEach(function (q) { o += e(q[0], q[1], 4, 2.4, '#D8F5EE', { w: 0.5, x: ' opacity=".7"' }) + c(q[0], q[1], 1.1, K, { w: 0 }); }); return o; },
    kompass: function () { return bg('schatten') + glow(80, 50, 40, 'W') + c(80, 50, 32, '#B08A4A') + c(80, 50, 26, '#1A2030') + hatch('M80 24a26 26 0 0 1 0 52Z') + star(80, 50, 22, 4, 4, B) + p('M80 30L86 50L80 70L74 50Z', R, { w: 1 }) + c(80, 50, 3, G, { w: 0.8 }) + ln('M80 18v-6M112 50h6M80 82v6M48 50h-6', G2, 2); },
    guertel: function () { return bg('green') + glow(80, 50, 40, 'G') + p('M14 40Q80 26 146 40V60Q80 46 14 60Z', '#3E6A30') + hatch('M80 33Q146 40 146 40V60Q80 46 80 46Z') + ln('M14 44Q80 30 146 44M14 56Q80 42 146 56', '#B6F2A0', 0.8, ' opacity=".6"') + p('M64 30h32v30h-32Z', 'none', { s: G, w: 4 }) + ln('M80 32v26', G, 3) + p('M118 60q6 10 -2 22q-6 -8 2 -22Z', '#3E6A30'); },
    grubenlampe: function () { return bg('ash') + glow(80, 54, 44, 'Y') + ln('M80 10v12', K, 3) + c(80, 10, 4, 'none', { s: K, w: 2.4 }) + p('M64 22h32l6 12h-44Z', '#4A4652') + p('M62 34h36v40h-36Z', '#2A2632') + p('M66 38h28v32h-28Z', '#FFE7A8', { w: 1, x: ' opacity=".9"' }) + flame(80, 60, 0.55) + ln('M62 54h36M80 34v40', K, 2.4) + p('M58 74h44v8h-44Z', '#4A4652'); },
    harfe: function () { var o = bg('violet') + glow(80, 50, 42, 'V') + p('M52 88Q48 40 70 16Q76 12 80 18Q66 40 62 86Z', '#6A4A2E') + p('M52 88h56l-4 -8Q86 72 62 80Z', '#6A4A2E') + p('M76 16Q112 26 106 82', 'none', { s: '#6A4A2E', w: 5 }); for (var i = 0; i < 7; i++) o += ln('M' + (64 + i * 6) + ' ' + (82 - i) + 'L' + (74 + i * 4.6) + ' ' + (20 + i * 3.4), '#E4D2FF', 0.9, ' opacity=".8"'); return o + ln('M20 50q12 -10 26 -4M118 64q12 -10 26 -4', V, 1.8, ' opacity=".7"'); },
    schuppe: function () { return bg('muenze') + glow(80, 50, 40, 'Y') + p('M80 14Q118 30 112 64Q104 86 80 90Q56 86 48 64Q42 30 80 14Z', '#C9A04A') + hatch('M80 14Q118 30 112 64Q104 86 80 90Z') + ln('M80 22Q102 36 98 62Q92 78 80 82M80 22Q58 36 62 62Q68 78 80 82', '#7D5836', 1.4) + p('M64 34q6 -8 14 -10q-10 8 -10 20Z', '#FFF1B8', { w: 0, x: ' opacity=".8"' }) + coinFace(28, 80, 7, G) + coinFace(132, 78, 6, G); },
    makel: function () { return '<rect width="160" height="100" fill="#0B090E"/>' + p('M40 70Q30 40 60 30Q72 14 92 24Q120 22 122 50Q132 72 106 80Q88 92 66 84Q44 88 40 70Z', '#1A1520', { s: '#3A2E44' }) + hatch('M80 22Q120 22 122 50Q132 72 106 80Q88 92 80 86Z') + eye(80, 54, 13, V, true) + ln('M52 40l-12 -14M110 36l14 -12M60 82l-10 12M104 78l12 12', '#3A2E44', 2); }
  };
  var CARD = {
    sold: function () { return bg('klinge') + coinStack(62, 76, 3, G) + coinFace(102, 54, 19, G, 'sword'); },
    opfergabe: function () { return bg('licht') + flame(80, 34, 0.9) + p('M44 60Q80 96 116 60Z', B2) + hatch('M80 60H116Q104 80 80 82Z') + e(80, 60, 36, 7, B3) + e(70, 59, 9, 3, G, { w: 1 }) + e(90, 58, 9, 3, G, { w: 1 }); },
    muenze: function () { return bg('muenze') + glow(80, 50, 40, 'Y') + coinFace(80, 50, 27, G, 'crown'); },
    diebesgut: function () { return bg('schatten') + p('M60 84Q52 58 70 48L67 40Q80 32 93 40L90 48Q108 58 100 84Z', B2) + hatch('M80 44Q108 58 100 84H80Z') + ln('M68 46Q80 52 92 46', K, 2.5) + coinFace(112, 80, 8, G) + coinFace(124, 74, 7, G) + coinFace(50, 82, 7, G); },
    hieb: function () { return bg('klinge') + ln('M30 74Q60 30 120 14', B, 2, ' opacity=".35"') + ln('M40 84Q76 44 132 26', B, 1.5, ' opacity=".25"') + sword(44, 86, 124, 16, 4.5); },
    schildwall: function () { return bg('klinge') + shield(80, 50, 1, R); },
    turmschild: function () { return bg('klinge') + shield(80, 50, 1.15, G); },
    lichtfunke: function () { return bg('licht') + glow(80, 50, 46, 'Y') + star(80, 50, 26, 10, 8, F) + c(80, 50, 6, '#FFF6D8', { w: 1 }); },
    gebet: function () { return bg('licht') + c(80, 40, 28, 'none', { s: G, w: 1.4 }) + c(80, 40, 22, 'none', { s: G2, w: 1 }) + candle(80, 50, 1); },
    kerze: function () { return bg('licht') + candle(66, 56, 0.8) + candle(94, 52, 1); },
    eschenstab: function () { return bg('licht') + ln('M54 94L96 22', K, 8) + ln('M54 94L96 22', '#7A5A3A', 5) + ln('M64 76l-6-4M78 52l6 3', K, 2) + glow(98, 19, 26, 'Y') + c(98, 19, 7, F) + c(96, 17, 2.5, '#FFF6D8', { w: 0 }); },
    silberling: function () { return bg('muenze') + glow(80, 50, 36, 'W') + coinFace(80, 50, 25, S, 'moon'); },
    feilschen: function () { return bg('muenze') + scales(80, 52, B2); },
    waage: function () { return bg('muenze') + glow(80, 46, 40, 'Y') + scales(80, 52, G); },
    wurfdolch: function () { return bg('muenze') + dagger(56, 78, 108, 26) + ln('M112 22l10-10M106 18l6-10M116 28l10-4', B, 1.4, ' opacity=".5"'); },
    gefaelligkeit: function () { return bg('muenze') + scroll(46, 34, 68, 32, true); },
    grosszuegigkeit: function () { return bg('muenze') + scroll(38, 26, 58, 28, false) + scroll(62, 46, 62, 30, true); },
    schattenklinge: function () { return bg('schatten') + ln('M40 70q10-10 0-20q-8-10 6-16', '#8A94C8', 2, ' opacity=".5"') + ln('M120 80q-8-10 4-20', '#8A94C8', 2, ' opacity=".5"') + dagger(52, 82, 112, 22, S); },
    giftklinge: function () { return bg('schatten') + dagger(48, 80, 110, 20, S) + p('M114 30q4 8 0 10q-4-2 0-10Z', '#7FCF6A', { w: 1 }) + p('M108 44q4 8 0 10q-4-2 0-10Z', '#7FCF6A', { w: 1 }); },
    spaehen: function () { return bg('schatten') + eye(80, 50, 38, T, true) + ln('M44 34l-8-8M80 24v-10M116 34l8-8', B, 1.6, ' opacity=".6"'); },
    prophezeiung: function () { return bg('teal') + tentacle(48, 62, -22, 30, 12, 5) + tentacle(112, 62, 22, 30, -12, 5) + tentacle(60, 70, -8, 28, 8, 4) + tentacle(100, 70, 8, 28, -8, 4) + p('M40 52Q80 6 120 52Q80 90 40 52Z', '#2E4744') + eye(80, 50, 30, V, true); },
    rauchbombe: function () { return bg('schatten') + ln('M50 40q-10-8 0-16q10-8 0-16M112 34q10-8 2-16', '#9AA0B8', 3, ' opacity=".45"') + c(80, 60, 22, '#3A3A48') + hatch('M80 38a22 22 0 0 1 0 44Z') + c(72, 52, 5, '#6A6A80', { w: 0 }) + p('M74 38h12v-6h-12Z', G2) + ln('M80 32q4-8 12-8', K, 2) + glow(94, 22, 10, 'Y') + star(94, 22, 7, 3, 6, F); },
    blutgeld: function () { return bg('klinge') + coinFace(80, 48, 24, G, 'sword') + p('M98 62q6 12 0 16q-6-4 0-16Z', R, { w: 1.2 }) + p('M92 74q3 6 0 8q-3-2 0-8Z', R, { w: 1 }); },
    fackel: function () { return bg('none') + ln('M70 94L88 44', K, 9) + ln('M70 94L88 44', '#6B4A2E', 6) + p('M82 46l14 4l-4-12l-12-2Z', B2) + flame(90, 34, 1.15); },
    soeldnerklinge: function () { return bg('klinge') + glow(80, 40, 40, 'R') + sword(80, 94, 80, 6, 6); },
    quelle: function () { return bg('licht') + glow(80, 40, 40, 'W') + chalice(80, 46, B) + ln('M66 24q-6 20-14 40M94 24q6 20 14 40M80 22v-12', W, 2.2) + e(80, 86, 34, 5, '#2B4A66', { w: 1 }); },
    altar: function () { return bg('licht') + flame(80, 40, 1) + p('M46 58h68v28h-68Z', B2) + hatch('M80 58h34v28h-34Z') + p('M40 54h80v6h-80Z', B) + ln('M54 66h52M54 74h52', B3, 1.2); },
    schmugglerpfad: function () { return bg('schatten') + ln('M18 88q30-20 50-8t70-40', B, 2, ' stroke-dasharray="3 6" opacity=".55"') + c(66, 46, 12, 'none', { s: K, w: 7 }) + c(66, 46, 12, 'none', { s: G, w: 4 }) + ln('M76 52L116 74', K, 7) + ln('M76 52L116 74', G, 4) + ln('M104 68l-4 8M112 72l-4 8', G, 3); },
    wirbel: function () { return bg('klinge') + glow(80, 60, 36, 'R') + sword(80, 92, 34, 18, 3.5) + sword(80, 92, 126, 18, 3.5) + sword(80, 92, 80, 8, 4); },
    hymne: function () { return bg('licht') + ln('M40 40q-8 12 0 24M30 34q-12 18 0 36M120 40q8 12 0 24M130 34q12 18 0 36', G, 2, ' opacity=".7"') + bell(80, 50, B); },
    mantel: function () { return bg('schatten') + p('M80 14Q56 18 50 50Q44 76 34 94H126Q116 76 110 50Q104 18 80 14Z', '#2A2F4A') + hatch('M80 14Q104 18 110 50Q116 76 126 94H80Z') + p('M80 26Q64 30 62 52Q70 62 80 62Q90 62 98 52Q96 30 80 26Z', '#07060A', { w: 1 }) + c(72, 48, 2.6, T, { w: 0 }) + c(88, 48, 2.6, T, { w: 0 }) + glow(80, 48, 16, 'T'); },
    buendnis: function () { return bg('muenze') + glow(80, 50, 38, 'Y') + c(64, 44, 15, 'none', { s: K, w: 7 }) + c(64, 44, 15, 'none', { s: G, w: 4 }) + c(96, 44, 15, 'none', { s: K, w: 7 }) + c(96, 44, 15, 'none', { s: G, w: 4 }) + c(80, 66, 15, 'none', { s: K, w: 7 }) + c(80, 66, 15, 'none', { s: G, w: 4 }); },
    banner: function () { return bg('klinge') + ln('M56 94V10', K, 6) + ln('M56 94V10', '#6B4A2E', 3.5) + c(56, 9, 4, G) + p('M58 16H112L102 36L112 56H58Z', R) + hatch('M85 16H112L102 36L112 56H85Z') + tower(80, 36, 0.5, B); },
    drachenschatz: function () { return bg('muenze') + glow(80, 50, 44, 'Y') + coinStack(40, 86, 2, G) + coinStack(122, 86, 3, G) + p('M48 54h64v32h-64Z', '#6B4A2E') + hatch('M80 54h32v32h-32Z') + p('M48 54Q80 24 112 54Z', '#7D5836') + ln('M48 54h64M80 54v32', G, 3) + p('M75 60h10v10h-10Z', G) + e(80, 42, 20, 4, G, { w: 1 }); },
    gralssplitter: function () { return bg('licht') + glow(80, 50, 46, 'Y') + p('M80 10L96 44L86 92L70 56Z', '#FFF3D0') + hatch('M80 10L96 44L86 92Z') + ln('M60 30l-10-6M102 70l12 6M64 74l-10 6', F, 1.6); },
    seeklinge: function () { return bg('teal') + glow(84, 30, 34, 'W') + sword(84, 66, 84, 4, 4.5, S) + p('M76 82q2-14 8-16q6 2 8 16Z', B2) + ln('M10 82q15-8 30 0t30 0t30 0t30 0t30 0', W, 2.5) + ln('M0 92q15-8 30 0t30 0t30 0t30 0t30 0t30 0', '#3E6E92', 2.5); },
    bannsiegel: function () { return bg('licht') + glow(80, 50, 40, 'Y') + c(80, 50, 30, '#3A2E18', { s: G, w: 2.5 }) + c(80, 50, 23, 'none', { s: G2, w: 1.2 }) + star(80, 50, 18, 7, 5, G) + c(80, 50, 4, F, { w: 1 }); },
    waffenbruder: function () { return bg('klinge') + p('M56 30Q56 12 80 12Q104 12 104 30V74Q92 84 80 86Q68 84 56 74Z', S) + hatch('M80 12Q104 12 104 30V74Q92 84 80 86Z') + p('M60 42h40v6h-40Z', K, { w: 0 }) + ln('M80 54v26', K, 2) + c(68, 64, 1.6, K, { w: 0 }) + c(92, 64, 1.6, K, { w: 0 }) + p('M80 12Q90 2 104 6Q92 8 86 16Z', R, { w: 1.2 }); },
    rabe: function () { return bg('schatten') + c(118, 22, 12, '#D9E2F2', { w: 0, x: ' opacity=".8"' }) + ln('M20 76H140', '#4A3A2A', 5) + p('M56 72Q48 50 66 40Q76 26 92 34L104 30L96 40Q108 54 96 66L112 80L90 72Z', '#16131C', { s: '#3A3448' }) + c(88, 38, 2.4, T, { w: 0 }) + ln('M70 72l-4 6M80 72l2 6', '#4A3A2A', 2); },
    kelch: function () { return bg('muenze') + glow(80, 46, 40, 'Y') + chalice(80, 48, G); },
    feuertopf: function () { return bg('klinge') + flame(70, 46, 0.8, false) + flame(90, 42, 1) + p('M54 56H106Q110 86 80 88Q50 86 54 56Z', '#7A4A30') + hatch('M80 56H106Q110 86 80 88Z') + e(80, 56, 26, 5, '#5A3420'); },
    totenglocke: function () { return bg('schatten') + ln('M40 40q-8 12 0 24M120 40q8 12 0 24', '#8A94C8', 2, ' opacity=".6"') + bell(80, 50, '#6B6457') + ln('M72 34l6 8l-4 6l8 10', K, 1.6); },
    geheimgang: function () { return bg('schatten') + p('M44 94V44Q44 14 80 14Q116 14 116 44V94Z', '#4A4552') + p('M56 94V48Q56 26 80 26Q104 26 104 48V94Z', '#07060A', { w: 1.2 }) + ln('M60 86h40M64 78h32M68 70h24M72 62h16', '#3A3540', 3) + ln('M44 44h12M104 44h12M50 64h6M104 70h12', K, 1.4); },
    oel: function () { return bg('licht') + glow(80, 56, 32, 'Y') + p('M72 22h16v14Q104 46 104 66Q104 88 80 88Q56 88 56 66Q56 46 72 36Z', '#E9DFC6', { x: ' fill-opacity=".85"' }) + p('M58 62Q80 56 102 62Q104 86 80 86Q56 86 58 62Z', G, { w: 1 }) + p('M70 12h20v12h-20Z', '#7A5A3A') + hatch('M80 36Q104 46 104 66Q104 88 80 88Z'); },
    fluchbrecher: function () { return bg('licht') + glow(80, 50, 30, 'Y') + chainLink(42, 50) + chainLink(60, 50) + chainLink(100, 50) + chainLink(118, 50) + star(80, 50, 14, 4, 8, F); },
    schatzkarte: function () { return bg('muenze') + p('M30 26Q56 20 80 26Q104 32 130 26V78Q104 84 80 78Q56 72 30 78Z', '#CDBB8E') + hatch('M80 26Q104 32 130 26V78Q104 84 80 78Z') + ln('M42 66q14-24 34-10t34-20', '#6B4A2E', 2, ' stroke-dasharray="3 4"') + ln('M106 30l10 10M116 30l-10 10', R, 3) + p('M46 40l6-6l6 6l-6 6Z', '#6B4A2E', { w: 1 }); }
  };
  function shield(cx, cy, s, crossCol) {
    var d = 'M' + cx + ' ' + (cy - 36 * s) + 'L' + (cx + 32 * s) + ' ' + (cy - 28 * s) + 'Q' + (cx + 32 * s) + ' ' + (cy + 12 * s) + ' ' + cx + ' ' + (cy + 38 * s) + 'Q' + (cx - 32 * s) + ' ' + (cy + 12 * s) + ' ' + (cx - 32 * s) + ' ' + (cy - 28 * s) + 'Z';
    return p(d, B) + p('M' + (cx - 5 * s) + ' ' + (cy - 34 * s) + 'h' + (10 * s) + 'v' + (70 * s) + 'h' + (-10 * s) + 'Z', crossCol, { w: 1 }) + p('M' + (cx - 30 * s) + ' ' + (cy - 12 * s) + 'h' + (60 * s) + 'v' + (10 * s) + 'h' + (-60 * s) + 'Z', crossCol, { w: 1 }) +
      hatch('M' + cx + ' ' + (cy - 36 * s) + 'L' + (cx + 32 * s) + ' ' + (cy - 28 * s) + 'Q' + (cx + 32 * s) + ' ' + (cy + 12 * s) + ' ' + cx + ' ' + (cy + 38 * s) + 'Z');
  }
  function star(cx, cy, r1, r2, n, col) {
    var d = '';
    for (var i = 0; i < n * 2; i++) { var r = i % 2 ? r2 : r1, a = Math.PI * i / n - Math.PI / 2; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1); }
    return p(d + 'Z', col, { w: 1.2 });
  }
  function candle(cx, base, s) {
    return flame(cx, base - 36 * s, 0.7 * s) + p('M' + (cx - 7 * s) + ' ' + (base - 32 * s) + 'h' + (14 * s) + 'v' + (36 * s) + 'h' + (-14 * s) + 'Z', B) + hatch('M' + cx + ' ' + (base - 32 * s) + 'h' + (7 * s) + 'v' + (36 * s) + 'h' + (-7 * s) + 'Z') +
      p('M' + (cx - 7 * s) + ' ' + (base - 32 * s) + 'q2 6 0 10', 'none', { s: B2, w: 1.2 }) + e(cx, base + 4 * s, 14 * s, 4 * s, G2);
  }
  function chainLink(cx, cy) { return e(cx, cy, 10, 6, 'none', { s: K, w: 6 }) + e(cx, cy, 10, 6, 'none', { s: S, w: 3.4 }); }
  function tower(cx, cy, s, col) {
    return p('M' + (cx - 14 * s) + ' ' + (cy + 22 * s) + 'V' + (cy - 14 * s) + 'h' + (5 * s) + 'v' + (-6 * s) + 'h' + (5 * s) + 'v' + (6 * s) + 'h' + (8 * s) + 'v' + (-6 * s) + 'h' + (5 * s) + 'v' + (6 * s) + 'h' + (5 * s) + 'V' + (cy + 22 * s) + 'Z', col, { w: 1.2 }) +
      p('M' + (cx - 4 * s) + ' ' + (cy + 22 * s) + 'v' + (-10 * s) + 'q' + (4 * s) + ' ' + (-6 * s) + ' ' + (8 * s) + ' 0v' + (10 * s) + 'Z', K, { w: 0 });
  }

  /* ---------- Orte (Embleme 60×60): sechs Orte aus der Artussage ---------- */
  function merlons(x0, x1, y, h, w) { var d = 'M' + x0 + ' ' + (y + 20) + 'V' + y; for (var x = x0; x < x1; x += w * 2) { d += 'h' + w + 'v' + (-h) + 'h' + Math.min(w, x1 - x - w) + 'v' + h; } return d + 'V' + (y + 20) + 'Z'; }
  var ORT = {
    /* Camelot: drei Türme, Mauer mit Zinnen, Tor, roter Wimpel */
    burg: function () {
      var o = p('M6 56V25h11v31Z', B2, { w: 1.2 }) + p('M4.5 25L11.5 13L18.5 25Z', R, { w: 1.2 }) + hatch('M11.5 13L18.5 25H11.5Z') +
        p('M43 56V25h11v31Z', B2, { w: 1.2 }) + p('M41.5 25L48.5 13L55.5 25Z', R, { w: 1.2 }) + hatch('M48.5 13L55.5 25H48.5Z');
      o += p(merlons(3, 57, 37, 4, 4), B, { w: 1.2 }) + hatch('M30 37h27v19h-27Z');
      o += p('M23 56V18h14v38Z', B, { w: 1.3 }) + hatch('M30 18h7v38h-7Z') + p('M21 18L30 6L39 18Z', R, { w: 1.3 }) + hatch('M30 6L39 18H30Z');
      o += ln('M30 6V1', K, 1.2) + p('M30 1.2L38 3L30 5Z', R, { w: 0.6 });
      o += p('M28.2 30v-4q1.8-2.6 3.6 0v4Z', K, { w: 0 }) + p('M9.5 33v-3q2-2 4 0v3ZM46.5 33v-3q2-2 4 0v3Z', K, { w: 0 });
      o += p('M24.5 56v-8q5.5-7 11 0v8Z', K, { w: 0 }) + ln('M27 56v-8M30 56v-10M33 56v-8', '#6B5A3A', 0.9);
      return o;
    },
    /* Caerleon: Bögen des alten Amphitheaters, davor ein Marktstand */
    markt: function () {
      var o = p('M2 36V19Q30 9 58 19V36Z', B3, { w: 1.2 }) + hatch('M30 13Q46 14 58 19V36H30Z');
      [6, 15, 24, 33, 42, 51].forEach(function (x, i) { var y = 22 - (i === 0 || i === 5 ? 0 : (i === 1 || i === 4 ? 2 : 3)); o += p('M' + x + ' 34v-' + (34 - y - 3) + 'q' + 2.2 + ' -3.4 4.4 0v' + (34 - y - 3) + 'Z', '#1A1520', { w: 0 }); });
      o += p('M9 34L14 25H46L51 34Z', R, { w: 1.2 }) + p('M18 25L16 34H22L23 25ZM28 25V34H33L33 25ZM38 25L40 34H45L43 25Z', B, { w: 0 }) + p('M9 34L14 25H46L51 34Z', 'none', { w: 1.2 });
      o += p('M9 34q2.6 3 5.2 0q2.6 3 5.2 0q2.6 3 5.2 0q2.6 3 5.2 0q2.6 3 5.2 0q2.6 3 5.2 0q2.6 3 5.2 0q2.6 3 5.2 0Z', R, { w: 1 });
      o += ln('M12.5 35v21M47.5 35v21', K, 3.4) + ln('M12.5 35v21M47.5 35v21', '#6B4A2E', 1.8);
      o += p('M11 45h38v11h-38Z', '#6B4A2E', { w: 1.2 }) + hatch('M30 45h19v11h-19Z') + ln('M11 49h38', '#4A3018', 0.9);
      o += p('M37 45q-1-6 2-8h4q3 2 2 8Z', '#A8643A', { w: 1 }) + ln('M39 37v-2h4v2', K, 1);
      return o + coinFace(19, 42, 3.6, G) + coinFace(27, 41, 3.6, G) + coinFace(23, 38, 3.2, G);
    },
    /* Tintagel: Burgruine auf der Klippe, Merlins Höhle, das Meer, ein schwarzes Segel */
    hafen: function () {
      var o = p('M3 39V29L9.5 37Z', '#15141C', { w: 0.8 }) + p('M2 40h9l-1.6 2.4h-6Z', '#3A2A1E', { w: 0.7 }) + ln('M3 39V27', K, 0.9);
      o += p('M14 60V41Q15 32 21 27L29 24Q38 22 44 27L52 33Q57 39 57 47V60Z', '#4E4A58', { w: 1.3 }) + hatch('M36 23Q44 26 52 33Q57 39 57 47V60H36Z');
      o += ln('M21 34l4 5M45 35l-3 7M30 41l2 6M49 46l-4 5', '#2C2933', 1.4);
      o += p('M23 27V15h3v-3h3v3h3v-3h3v3h3v-2.4l3 -1.6V27Z', B, { w: 1.2 }) + hatch('M31 12h10v15h-10Z') + p('M27.5 27v-5q1.6-2.4 3.2 0v5ZM35 21v-3q1.2-1.6 2.4 0v3Z', K, { w: 0 });
      o += p('M31 60v-8q4.5-7 9 0v8Z', '#07060A', { w: 0 }) + glow(35.5, 55, 6, 'T') + c(35.5, 55, 1.3, T, { w: 0 });
      o += p('M0 48q5-3.4 10 0t10 0t10 0V60H0Z', '#24456A', { w: 1.2 }) + ln('M2 53q3.5-2 7 0M14 56q3.5-2 7 0M3 58q3-1.6 6 0', '#9CC2E8', 1);
      o += p('M50 60q2-4 5-4q3 0 5 4Z', '#24456A', { w: 1 });
      return o;
    },
    /* Brocéliande: alte Eiche, Weißdornblüten, die Quelle von Barenton */
    hain: function () {
      var o = fog(40, 0.10);
      o += ln('M30 50V30M30 40l-8-6M30 36l8-6M30 44l6-3', K, 7) + ln('M30 50V30M30 40l-8-6M30 36l8-6M30 44l6-3', '#6B4A2E', 4) + ln('M28 48v-12', '#4A3018', 1);
      o += c(30, 20, 15, '#3E5A30') + c(17, 26, 10, '#3E5A30') + c(43, 26, 10, '#3E5A30') + c(23, 14, 8, '#4A6A3A', { w: 1 }) + c(38, 15, 8, '#4A6A3A', { w: 1 });
      o += hatch('M30 5a15 15 0 0 1 0 30ZM43 16a10 10 0 0 1 0 20Z');
      [[16, 22], [21, 28], [26, 12], [34, 23], [40, 12], [45, 28], [12, 28], [31, 31]].forEach(function (q) { o += c(q[0], q[1], 1.3, '#F2EAD6', { w: 0 }); });
      o += p('M17 51q0-4 13-4t13 4v4h-26Z', B3, { w: 1.2 }) + e(30, 51, 12, 3.4, '#1C3A40', { w: 1 }) + glow(30, 50, 10, 'T') + e(30, 51, 8, 2, T, { w: 0, x: ' opacity=".7"' });
      return o + ln('M4 56h52', '#2A2A20', 2);
    },
    /* Glastonbury: der Tor mit dem Turm von St. Michael, davor ein Bogen der Abtei */
    tempel: function () {
      var o = p('M1 56Q12 50 18 39Q24 28 30 28Q36 28 42 39Q48 50 59 56Z', '#3E5A30', { w: 1.3 }) + hatch('M30 28Q36 28 42 39Q48 50 59 56H30Z') + ln('M10 51q20-9 40 0M15 45q15-7 30 0M20 39q10-5 20 0', '#2A4020', 1.1);
      o += p('M26 30V10h8v20Z', B, { w: 1.2 }) + hatch('M30 10h4v20h-4Z') + p('M25 10h10v-2.6h-2v1.4h-2v-1.4h-2v1.4h-2v-1.4h-2Z', B, { w: 1 }) + p('M28.4 30v-6q1.6-2.6 3.2 0v6ZM28.8 17v-3q1.2-1.8 2.4 0v3Z', K, { w: 0 });
      o += p('M5 56V40q0-9 7-11q7 2 7 11v16h-3V41q0-5-4-6.6q-4 1.6-4 6.6v15Z', B2, { w: 1.1 }) + hatch('M12 29q7 2 7 11v16h-3V41q0-5-4-6.6Z');
      return o + glow(12, 46, 7, 'Y') + c(12, 47, 1.4, F, { w: 0 });
    },
    /* Dinas Emrys: Berg mit Vortigerns Turmruine, Stollen, darin rotes und weißes Drachenauge */
    mine: function () {
      var o = p('M1 57Q7 35 21 27Q30 22 39 27Q53 35 59 57Z', '#4A4552', { w: 1.3 }) + hatch('M30 23Q39 27 53 35Q59 45 59 57H30Z') + ln('M12 44l5 4M46 40l-4 6M50 50l-5 2', '#2E2A34', 1.3);
      o += p('M25 26V13l2.4-2v3l2.6-3v4l2.6-2.4V17l2.4-1V26Z', B2, { w: 1.1 }) + hatch('M30 12v14h5V16Z') + p('M28 26v-4q1.2-1.8 2.4 0v4Z', K, { w: 0 });
      o += p('M19 57V45Q19 36 30 36Q41 36 41 45V57Z', '#07060A', { w: 1.2 }) + ln('M17 40h26', K, 4.4) + ln('M17 40h26', '#6B4A2E', 2.6) + ln('M20.5 57V41M39.5 57V41', '#6B4A2E', 2.4);
      o += glow(25.5, 49, 7, 'R') + glow(34.5, 49, 7, 'W') + e(25.5, 49, 2, 1.3, '#FF8A70', { w: 0 }) + e(34.5, 49, 2, 1.3, '#E5F1FF', { w: 0 }) + ln('M25.5 48v2M34.5 48v2', K, 0.7);
      return o;
    }
  };

  /* ---------- Unheil, Flut, Rückseiten (160×100) ---------- */
  var UNH = {
    wuerfelspiel: function () {
      var o = bg('teal') + glow(80, 30, 26, 'Y') + ln('M80 6v12', B3, 1.2) + p('M72 18h16l-2 16h-12Z', '#3A3020') + c(80, 28, 4, F, { w: 0 });
      o += e(80, 78, 58, 14, '#3A2A1A', { s: K }) + p('M22 78v22h116V78', '#2A1C10', { s: K });
      o += p('M8 70Q18 54 34 60L44 72Q30 70 20 80Z', '#C9C2AE') + ln('M30 62l6 -8M36 64l8 -6M40 68l8 -4', '#C9C2AE', 2) + p('M152 70Q142 54 126 60L116 72Q130 70 140 80Z', '#C9C2AE') + ln('M130 62l-6 -8M124 64l-8 -6M120 68l-8 -4', '#C9C2AE', 2);
      return o + die(66, 74, 14, 2, -18, '#DCD4BE', K, '#8A7C63') + die(84, 72, 14, 5, 12, '#DCD4BE', K, '#8A7C63') + die(100, 77, 13, 3, 30, '#DCD4BE', R, '#8A7C63') + eye(40, 30, 5, T) + eye(122, 26, 5, T);
    },
    fortuna: function () {
      var o = bg('violet') + glow(80, 50, 46, 'V') + c(80, 50, 38, '#2A2034', { s: G2, w: 2.4 }) + c(80, 50, 30, 'none', { s: '#4B3A6A', w: 1 });
      for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3 - Math.PI / 2, x = 80 + Math.cos(a) * 38, y = 50 + Math.sin(a) * 38; o += ln('M80 50L' + x.toFixed(1) + ' ' + y.toFixed(1), G2, 1.6); var a2 = a + Math.PI / 6; o += die(80 + Math.cos(a2) * 24, 50 + Math.sin(a2) * 24, 10, i + 1, i * 60 + 30, '#D8D0BC', K, '#6A6274'); }
      o += c(80, 50, 8, G, { w: 1.4 }) + p('M80 4l6 10h-12Z', R, { w: 1.2 });
      return o + ln('M14 86q20 -10 40 0M106 86q20 -10 40 0', V, 1.4, ' opacity=".6"');
    },
    sturmflut: function () { return bg('teal') + p('M0 100V70Q20 40 50 46Q80 52 70 70Q64 80 78 78Q100 74 104 52Q110 20 150 24Q130 30 128 52Q124 84 160 86V100Z', '#2B5070') + hatch('M80 78Q100 74 104 52Q110 20 150 24Q130 30 128 52Q124 84 160 86V100H80Z') + ln('M40 60q10-8 20-2M110 40q10-10 22-8', B, 1.6, ' opacity=".6"'); },
    verrat: function () { return bg('red') + p('M80 30q-16-16-30 0q-12 16 30 46q42-30 30-46q-14-16-30 0Z', '#5E1E1A') + dagger(40, 86, 98, 22, S) + p('M92 38q4 10 0 12q-4-2 0-12Z', R, { w: 1 }); },
    messe: function () { var o = bg('violet') + c(80, 54, 34, 'none', { s: V, w: 1.4, x: ' opacity=".7"' }) + eye(80, 54, 14, V, true); for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5, x = 80 + Math.cos(a) * 34, y = 54 + Math.sin(a) * 30; o += candle(x, y + 8, 0.42); } return o; },
    finsternis: function () { return bg('violet') + glow(80, 46, 44, 'V') + c(80, 46, 28, '#D9E2F2') + c(90, 42, 28, '#07060A', { w: 0 }) + ln('M20 80q30-10 60 0t60 0', '#4A3A6A', 2); }
  };
  function flutArt() { return bg('violet') + p('M0 100V64Q30 30 70 40Q110 50 100 74Q96 84 110 82Q140 76 160 46V100Z', '#2B2050') + hatch('M80 50Q110 50 100 74Q96 84 110 82Q140 76 160 46V100H80Z') + eye(66, 62, 16, V, true) + ln('M20 40q12-12 26-6M120 30q14-10 30-4', V, 1.8, ' opacity=".7"'); }
  /* Düstere Kunde: versiegelter Brief mit schwarzem Siegel, dahinter Rauch über einem fernen Hof */
  function kundeArt() {
    return bg('ash') + p('M0 70Q30 60 52 66Q70 58 92 64L92 100H0Z', '#1C1820') + p('M20 66v-14h10v-8l8-6l8 6v8h10v14Z', '#2A2430') + ln('M38 38q-6-10 2-18q8-8 0-18', '#6A6274', 2.4, ' opacity=".7"') + ln('M46 40q6-12-2-20', '#6A6274', 1.6, ' opacity=".5"') + flame(38, 60, 0.45) +
      p('M78 28l66 6l-6 56l-66-6Z', '#D9CBA8', { w: 1.6 }) + hatch('M112 31l32 3l-6 56l-32-3Z') + ln('M86 44l46 4M84 56l44 4M83 68l28 2.5', '#7A6A4C', 1.2) +
      c(118, 72, 10, '#140E12', { s: '#000', w: 1.4 }) + p('M112 70l3-5l3 4l3-4l3 5l-2 6h-8Z', '#3A2E34') + ln('M110 82l-4 10M126 82l5 9', '#140E12', 2.4);
  }
  function raubArt() {
    return bg('ash') + glow(52, 36, 30, 'R') + '<g transform="translate(12 22) scale(1.3)" opacity=".92">' + ORT.markt() + '</g>' + flame(51, 30, 0.75) +
      p('M96 98Q92 62 104 50Q110 40 120 42Q132 46 132 60Q134 76 128 98Z', '#16131C', { s: '#3A3448' }) + c(115, 57, 2.2, T, { w: 0 }) + c(123, 57, 2.2, T, { w: 0 }) +
      p('M126 70Q150 64 151 84Q149 98 132 97Q124 90 126 70Z', '#7D5836') + hatch('M138 68Q150 64 151 84Q149 98 138 97Z') + ln('M128 72l8-6', K, 2) +
      coinFace(108, 92, 5, G) + coinFace(96, 95, 4, G);
  }
  function shadowBack() { return '<rect width="160" height="100" fill="#120E19"/>' + c(80, 50, 34, 'none', { s: '#4B3A6A', w: 2 }) + c(80, 50, 26, 'none', { s: '#4B3A6A', w: 1 }) + star(80, 50, 40, 30, 12, 'none') + eye(80, 50, 18, V, true); }

  /* ---------- Helden (120×140) ---------- */
  /* ---------- Hintergründe aus Logres für die Porträts (120×140) ---------- */
  function sil(d, col, op) { return '<path d="' + d + '" fill="' + col + '" fill-opacity="' + (op || 0.8) + '" stroke="none"/>'; }
  function scnCamelot() {
    var s = '#140A0C', o = sil('M0 106V62h7v-5h4v5h5V44l7-12l7 12v62Z', s) + sil('M90 106V50l8-13l8 13v6h4v-5h4v5h6v50Z', s);
    o += sil('M16 106V78h3v-3h3v3h3v-3h3v3h3v28Z', s, 0.7) + sil('M84 106V80h3v-3h3v3h3v-3h3v3h3v26Z', s, 0.7);
    o += c(23, 50, 1.3, F, { w: 0 }) + c(98, 60, 1.3, F, { w: 0 }) + c(8, 70, 1, F2, { w: 0 }) + glow(23, 50, 5, 'Y') + glow(98, 60, 5, 'Y');
    o += ln('M98 37V20', '#2A1A1A', 1.6) + p('M98 21l13 3l-5 3l6 3l-14 1Z', '#7A2420', { s: '#2A1010', w: 0.8 }) + p('M101 23l4 1.4l-1 2l3 1.2l-4 1.6l-1-2Z', '#C9A04A', { w: 0, x: ' opacity=".7"' });
    return o;
  }
  function scnTor() {
    var s = '#17130A', o = sil('M62 112Q80 88 92 72Q98 64 104 64Q110 64 116 72Q120 78 120 84V112Z', s, 0.85);
    o += sil('M100 64V40h8v24Z', s, 0.95) + sil('M99 40h10v-3h-2.4v1.5h-2.1v-1.5h-1v1.5h-2.1v-1.5h-2.4Z', s, 0.95) + c(104, 52, 1.2, F, { w: 0 }) + glow(104, 52, 5, 'Y');
    o += ln('M70 104q20-10 40-6M80 92q14-8 30-5', '#2E2410', 1, ' opacity=".8"');
    for (var i = 0; i < 9; i++) o += c(8 + (i * 37) % 104, 8 + (i * 23) % 40, 0.7 + (i % 3) * 0.3, '#F2EAD6', { w: 0, x: ' opacity=".55"' });
    return o + ln('M14 18a8 8 0 1 0 6 -10a6 6 0 1 1 -6 10Z', '#F2EAD6', 1, ' opacity=".6"');
  }
  function scnLyonesse() {
    var s = '#0B1A10', o = ln('M0 10q15-5 30 0t30 0t30 0t30 0M0 18q15-4 30 0t30 0t30 0t30 0', '#9FD6B0', 1, ' opacity=".25"');
    o += sil('M0 112V52q8-18 16-18t16 18v60h-6V56q-2-12-10-12t-10 12v56Z', s) + sil('M88 112V48q8-18 16-18t16 18v64h-6V52q-2-12-10-12t-10 12v60Z', s);
    o += ln('M104 32v-8M100 28h8', '#1E3424', 1.6) + ln('M6 112q-4-14 2-26q6-10 0-20M114 112q4-12-2-22', '#2E5A34', 2, ' opacity=".8"');
    [[22, 30, 2], [26, 20, 1.4], [92, 26, 1.8], [96, 16, 1.2], [18, 46, 1.2], [100, 40, 1]].forEach(function (q) { o += c(q[0], q[1], q[2], 'none', { s: '#BFF0CE', w: 0.7, x: ' opacity=".6"' }); });
    return o;
  }
  function scnHoehle() {
    var o = '<path d="M0 0H120V140H0ZM8 140V64Q10 18 60 14Q110 18 112 64V140Z" fill="#06070E" fill-opacity=".85" fill-rule="evenodd"/>';
    o += ln('M8 64Q10 18 60 14Q110 18 112 64', '#2A3358', 1.6) + ln('M14 40l6 4M104 38l-6 5M30 20l3 6M90 20l-3 6', '#1C2240', 1.6);
    o += p('M22 112q10-4 19 0t19 0t19 0t19 0V140H22Z', '#18305A', { s: 'none', w: 0, x: ' fill-opacity=".9"' }) + ln('M26 116q6-2 12 0M58 120q6-2 12 0M84 115q6-2 12 0', '#7FA8DA', 1, ' opacity=".6"');
    o += star(26, 30, 3, 1.2, 5, '#CFE0FF') + star(96, 26, 2.4, 1, 5, '#CFE0FF') + star(86, 44, 1.6, 0.7, 5, '#CFE0FF');
    return o;
  }
  function scnHof() {
    var o = '';
    [[8, '#5A2A6E', G], [104, '#6E5A1E', B]].forEach(function (q) {
      var x = q[0];
      o += ln('M' + (x - 4) + ' 2h16', '#2A1A10', 2.4) + p('M' + (x - 2) + ' 3h12v38l-6 -6l-6 6Z', q[1], { s: '#1A1020', w: 1 }) + hatch('M' + (x + 4) + ' 3h6v38l-6 -6Z');
      o += star(x + 4, 18, 4, 1.8, 5, q[2]);
    });
    return o + glow(30, 30, 10, 'Y') + glow(92, 34, 10, 'Y');
  }
  function scnWald() {
    var s = '#081410', o = sil('M0 140V20q4-6 10 0v120ZM14 140V60q3-4 7 0v80ZM104 140V24q4-6 9 0v116ZM98 140V70q3-4 6 0v70Z', s, 0.9);
    o += ln('M10 40l12-10M10 62l16-6M104 46l-14-8M104 30l-10-12', '#0F2018', 2.4);
    [[22, 30], [25, 27], [27, 56], [91, 38], [94, 35], [95, 18], [14, 82], [102, 86]].forEach(function (q) { o += c(q[0], q[1], 1.2, '#F2EAD6', { w: 0, x: ' opacity=".85"' }); });
    o += glow(28, 100, 6, 'T') + c(26, 100, 0.9, '#CFFFF6', { w: 0 }) + c(30, 100, 0.9, '#CFFFF6', { w: 0 });
    return o + glow(96, 108, 6, 'T') + c(94, 108, 0.9, '#CFFFF6', { w: 0 }) + c(98, 108, 0.9, '#CFFFF6', { w: 0 });
  }
  function scnMauer() {
    var s = '#1A0F08', o = '';
    for (var r = 0; r < 6; r++) for (var k = 0; k < 6; k++) { var x = (r % 2 ? -10 : 0) + k * 22, y = 6 + r * 16; o += '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="20" height="14" rx="1.5" fill="' + s + '" fill-opacity=".55" stroke="#3A2614" stroke-width=".8"/>'; }
    [[12, 22], [100, 38], [16, 70], [104, 86]].forEach(function (q) { o += glow(q[0] + 4, q[1] + 6, 8, 'Y') + ln('M' + q[0] + ' ' + q[1] + 'l4 6l4 -6M' + (q[0] + 4) + ' ' + (q[1] + 6) + 'v6', F, 1.2); });
    return o;
  }
  function scnAdern() {
    var o = '';
    ['M0 30q14 6 20 18q4 10 14 14', 'M0 96q12-4 22 2q8 6 16 2', 'M120 20q-12 10-16 24q-2 10-12 16', 'M120 104q-14-2-22 6q-6 6-14 4', 'M20 48q-2 10 4 18', 'M104 44q6 8 2 18'].forEach(function (d) { o += ln(d, '#5A0E1E', 3.4, ' opacity=".8"') + ln(d, '#C2463A', 1.2, ' opacity=".75"'); });
    o += sil('M0 140V118q14-10 26-4q-8 10-6 26ZM120 140V116q-14-8-26-2q8 10 6 26Z', '#1A0A10', 0.9);
    return o + c(34, 62, 1.6, '#FF8A70', { w: 0 }) + glow(34, 62, 5, 'R') + c(84, 64, 1.6, '#FF8A70', { w: 0 }) + glow(84, 64, 5, 'R');
  }
  function bust(fill) { return p('M8 140Q10 108 34 98Q48 94 60 94Q72 94 86 98Q110 108 112 140Z', fill || DK, { s: B3, w: 1.4 }); }
  var HERO = {
    brakka: function () {
      return bg('red', 120, 140) + scnCamelot() + glow(60, 60, 50, 'R') + sword(92, 104, 104, 6, 3.4, S) + bust('#2A1E22') +
        p('M14 112Q18 98 36 96L44 108Q30 110 22 122Z', '#5A5560') + p('M106 112Q102 98 84 96L76 108Q90 110 98 122Z', '#5A5560') + ln('M24 104l-8-6M96 104l8-6', K, 3) +
        p('M42 64Q42 82 60 88Q78 82 78 64Z', '#C9A68A') + hatch('M60 64H78Q78 82 60 88Z') + p('M40 66Q38 36 60 34Q82 36 80 66Z', '#6A6672') + hatch('M60 34Q82 36 80 66H60Z') +
        p('M57 46h6v22h-6Z', '#4A4652', { w: 1.2 }) + p('M40 48Q24 40 22 22Q32 34 44 40Z', B) + p('M80 48Q96 40 98 22Q88 34 76 40Z', B) +
        c(52, 60, 1.8, R, { w: 0 }) + c(68, 60, 1.8, R, { w: 0 }) + p('M78 66Q90 74 84 98Q80 84 74 74Z', '#7A3A22', { w: 1.2 }) + ln('M52 78q8 4 16 0', '#7A5A4A', 1.4);
    },
    ilvar: function () {
      return bg('yellow', 120, 140) + scnTor() + ln('M18 140L28 26', K, 7) + ln('M18 140L28 26', '#7A5A3A', 4) + glow(28, 22, 30, 'Y') + c(28, 22, 7, F) +
        bust('#3A3020') + p('M34 100Q30 50 60 26Q90 50 86 100Z', '#4A3E2A') + hatch('M60 26Q90 50 86 100H60Z') + p('M44 70Q44 50 60 46Q76 50 76 70Q74 82 60 84Q46 82 44 70Z', '#C9A68A') +
        p('M46 72Q60 82 74 72Q72 104 60 112Q48 104 46 72Z', B) + ln('M54 82v18M60 84v22M66 82v18', B2, 1.2) + ln('M50 62q4-2 8 0M62 62q4-2 8 0', K, 1.6) + glow(60, 120, 16, 'Y') + c(60, 120, 4, F, { w: 1 });
    },
    mirela: function () {
      return bg('green', 120, 140) + scnLyonesse() + glow(60, 70, 44, 'G') + bust('#22301E') + p('M44 98Q60 108 76 98L72 116Q60 120 48 116Z', B2, { w: 1.2 }) +
        p('M40 62Q38 88 52 94Q60 98 68 94Q82 88 80 62Z', '#C9A68A') + hatch('M60 62H80Q82 88 68 94Q64 97 60 97Z') + p('M36 68Q28 84 34 98Q40 86 42 74Z', '#4A2A1A') + p('M84 68Q92 84 86 98Q80 86 78 74Z', '#4A2A1A') +
        e(60, 48, 44, 9, '#2A2A22') + p('M40 48Q40 22 60 20Q80 22 80 48Z', '#2A2A22') + hatch('M60 20Q80 22 80 48H60Z') + p('M44 40h32v5h-32Z', '#7A2A22', { w: 1 }) +
        p('M74 38Q96 16 112 22Q94 24 80 40Z', B) + ln('M80 38Q96 24 110 24', B3, 1) + c(52, 72, 1.8, K, { w: 0 }) + c(68, 72, 1.8, K, { w: 0 }) + ln('M54 84q6 3 12 0', '#7A3A2A', 1.6) + c(82, 82, 2.6, G, { w: 1 }) + coinFace(92, 122, 8, G);
    },
    fenn: function () {
      return bg('blue', 120, 140) + scnHoehle() + dagger(30, 112, 14, 40, S) + dagger(90, 112, 106, 40, S) + bust('#161A2C') + p('M30 104Q26 54 60 30Q94 54 90 104Z', '#22284A') + hatch('M60 30Q94 54 90 104H60Z') +
        p('M44 76Q44 56 60 52Q76 56 76 76Q72 90 60 92Q48 90 44 76Z', '#07060A', { w: 1 }) + p('M44 74Q60 80 76 74V82Q60 94 44 82Z', '#2E3550', { w: 1.2 }) + glow(53, 68, 9, 'T') + glow(67, 68, 9, 'T') + c(53, 68, 2.4, T, { w: 0 }) + c(67, 68, 2.4, T, { w: 0 });
    }
  };

  function note(x, y, s, col) { return ln('M' + (x + 5 * s) + ' ' + (y - 14 * s) + 'v' + (14 * s), col || B, 1.6 * s) + e(x, y, 5 * s, 3.8 * s, col || B, { w: 0.8 }) + ln('M' + (x + 5 * s) + ' ' + (y - 14 * s) + 'q' + (6 * s) + ' ' + (3 * s) + ' ' + (5 * s) + ' ' + (9 * s), col || B, 1.4 * s); }
  function lute(cx, cy, s, rot) {
    return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' + ln('M0 -6L0 -52', K, 7) + ln('M0 -6L0 -52', '#5B3A26', 4.5) + p('M-6 -58h12v10h-12Z', '#3A2618', { w: 1.2 }) +
      e(0, 10, 18, 22, '#B07A3E') + hatch('M0 -12a18 22 0 0 1 0 44Z') + c(0, 4, 5.5, '#2A1A10', { w: 1 }) + ln('M-2 -50V26M2 -50V26', B2, 0.7) + p('M-8 22h16v4h-16Z', '#3A2618', { w: 0.8 }) + '</g>';
  }
  var HERO2 = {
    tamo: function () {
      return bg('plum', 120, 140) + scnHof() + glow(60, 60, 50, 'V') + lute(94, 92, 0.95, 22) + note(18, 58, 1, B) + note(26, 34, 0.8, G) + bust('#3A2448') +
        p('M44 98Q60 106 76 98L74 112Q60 116 46 112Z', '#7A3E8E', { w: 1.2 }) +
        p('M42 64Q42 86 60 92Q78 86 78 64Z', '#C9A68A') + hatch('M60 64H78Q78 86 60 92Z') +
        p('M36 58Q34 36 60 34Q86 36 88 52Q74 50 62 54Q48 58 36 58Z', '#6A2E7E') + hatch('M60 34Q86 36 88 52Q74 50 62 54Z') + p('M84 50Q102 30 98 10Q94 32 80 44Z', G, { w: 1.2 }) + ln('M86 46Q96 30 97 14', G2, 1) +
        ln('M50 70q4-3 8 0M62 70q4-3 8 0', K, 1.6) + p('M50 80Q60 76 70 80Q66 84 60 84Q54 84 50 80Z', '#5A3A2A', { w: 1 }) + ln('M52 87q8 4 16 0', '#7A4A3A', 1.4);
    },
    yara: function () {
      return bg('teal', 120, 140) + scnWald() + glow(60, 62, 48, 'T') + bust('#1E2E26') +
        p('M30 120Q24 64 42 40L36 18L52 32Q60 28 68 32L84 18L78 40Q96 64 90 120Z', '#6E6A62') + hatch('M60 30Q68 32 84 18L78 40Q96 64 90 120H60Z') + p('M40 24l4 10M80 24l-4 10', K, { w: 1.4 }) +
        p('M44 70Q44 50 60 48Q76 50 76 70Q74 86 60 90Q46 86 44 70Z', '#B08A6A') + hatch('M60 48Q76 50 76 70Q74 86 60 90Z') + ln('M48 66l8 2M64 68l8-2', '#3E6A4A', 2) + c(52, 70, 1.8, T, { w: 0 }) + c(68, 70, 1.8, T, { w: 0 }) + ln('M54 80q6 3 12 0', '#6A4A3A', 1.4) +
        p('M86 92Q96 78 108 82Q102 86 100 92L112 96Q100 100 92 104Z', '#8A6A4A') + hatch('M96 86L112 96Q100 100 92 104Z') + c(100, 84, 1.4, F, { w: 0 }) + p('M108 82l6 -2l-4 5Z', G, { w: 0.8 });
    },
    ortwin: function () {
      return bg('orange', 120, 140) + scnMauer() + glow(60, 56, 50, 'Y') + ln('M98 132L98 40', K, 7) + ln('M98 132L98 40', '#5B3A26', 4) + p('M84 26h28v20h-28Z', '#6A6672') + hatch('M98 26h14v20h-14Z') + ln('M92 32l4 8M100 30v10M106 32l-3 8', F, 1.4) + glow(98, 36, 14, 'Y') +
        bust('#3A2A1E') + p('M38 66Q38 40 60 38Q82 40 82 66Z', '#B08060') + hatch('M60 38Q82 40 82 66H60Z') + ln('M44 50q16-8 32 0', '#8A6040', 1.4) +
        p('M38 66Q36 104 60 124Q84 104 82 66Q72 74 60 74Q48 74 38 66Z', '#9A5A2A') + hatch('M60 74Q72 74 82 66Q84 104 60 124Z') + ln('M50 80l4 30M60 82v38M70 80l-4 30', '#6A3A1A', 1.4) + c(60, 104, 2.6, F, { w: 0.6 }) +
        ln('M46 60q6-3 10 0M64 60q6-3 10 0', K, 2) + c(51, 62, 1.6, K, { w: 0 }) + c(69, 62, 1.6, K, { w: 0 }) + p('M56 64l4 8l4 -8Z', '#9A6A4A', { w: 0.8 });
    },
    nesrin: function () {
      return bg('blood', 120, 140) + scnAdern() + c(60, 56, 44, 'none', { s: '#A8344E', w: 1.4, x: ' opacity=".7"' }) + c(60, 56, 36, 'none', { s: '#A8344E', w: 0.8, x: ' stroke-dasharray="3 5" opacity=".7"' }) + glow(60, 56, 46, 'R') +
        bust('#2A1420') + p('M30 124Q24 66 60 30Q96 66 90 124Q76 100 60 100Q44 100 30 124Z', '#1A1018') + hatch('M60 30Q96 66 90 124Q76 100 60 100Z') +
        p('M46 72Q46 52 60 50Q74 52 74 72Q72 88 60 92Q48 88 46 72Z', '#C8A090') + hatch('M60 50Q74 52 74 72Q72 88 60 92Z') + ln('M50 66l6 1M64 67l6-1', K, 1.8) + c(53, 69, 1.7, R, { w: 0 }) + c(67, 69, 1.7, R, { w: 0 }) +
        ln('M53 74l-2 10M67 74l2 10', '#A8344E', 1.6) + ln('M56 84q4 2 8 0', '#7A2A3A', 1.4) + p('M22 104q-4 8 0 12q4 -4 0 -12Z', R, { w: 0.8 }) + p('M98 96q-4 8 0 12q4 -4 0 -12Z', R, { w: 0.8 }) + p('M104 112q-3 6 0 9q3 -3 0 -9Z', R, { w: 0.6 });
    }
  };
  Object.keys(HERO2).forEach(function (k) { HERO[k] = HERO2[k]; });
  /* ---------- Feinere Details der Heldenporträts (über der Figur) ---------- */
  var HDETAIL = {
    brakka: function () {
      var o = '';
      for (var r = 0; r < 4; r++) for (var k = 0; k < 7 - (r === 0 ? 2 : 0); k++) { var x = 40 + (r === 0 ? 6 : 0) + k * 6 + (r % 2) * 3, y = 104 + r * 7; o += ln('M' + (x - 2.6) + ' ' + y + 'q2.6 3 5.2 0', '#8A8A96', 1, ' opacity=".85"'); }
      o += ln('M46 96q14 9 28 0', K, 4.2) + ln('M46 96q14 9 28 0', G, 2.4) + c(45.5, 95.5, 2.4, G, { w: 1 }) + c(74.5, 95.5, 2.4, G, { w: 1 });
      o += ln('M67 70l5 8', '#7A2A22', 1.4) + ln('M68.5 72.5l2 -1.2M70 75l2 -1.2', '#7A2A22', 0.9);
      o += ln('M81 76l4 4M82.5 83l4 3M83 90l3.6 3', '#4A1C10', 1.2) + c(84, 98, 2, G, { w: 0.8 });
      return o + ln('M24 104l-4 -3M96 104l4 -3', S, 1, ' opacity=".7"');
    },
    ilvar: function () {
      var o = ln('M40 96Q40 64 54 38M80 96Q80 64 66 38', '#2E2618', 1.2, ' opacity=".9"') + ln('M36 100Q34 72 44 52', '#2E2618', 1, ' opacity=".7"');
      o += ln('M48 104Q60 116 72 104', '#8E6D27', 1.2) + p('M58.6 114h2.8v4.6h3v2.6h-3v5h-2.8v-5h-3v-2.6h3Z', '#F3E6B0', { w: 0.7 });
      return o + ln('M52 88q8 3 16 0', '#CFC4A8', 0.8, ' opacity=".7"');
    },
    mirela: function () {
      var o = '<g transform="translate(66 37) rotate(-14)">' + p('M0 0h7v7h-7Z', B, { w: 0.9 }) + c(2, 2, 0.8, K, { w: 0 }) + c(5, 5, 0.8, K, { w: 0 }) + c(3.5, 3.5, 0.8, K, { w: 0 }) + '</g>';
      [[46, 102], [52, 105.5], [60, 107], [68, 105.5], [74, 102]].forEach(function (q) { o += c(q[0], q[1], 2.3, G, { w: 0.8 }) + c(q[0], q[1], 1, G2, { w: 0 }); });
      return o + ln('M44 101q16 9 32 0', G2, 0.8) + ln('M88 30q8-6 16-8M92 34q6-4 14-6', '#CFC4A8', 0.7, ' opacity=".8"');
    },
    fenn: function () {
      var o = '';
      [[34, 96], [33, 84], [34, 72], [38, 60], [44, 48], [52, 38], [86, 96], [87, 84], [86, 72], [82, 60], [76, 48], [68, 38]].forEach(function (q, i) { o += star(q[0], q[1], i % 2 ? 1.4 : 2, i % 2 ? 0.6 : 0.8, 4, '#9FB4F0'); });
      o += c(60, 100, 5, '#C9D0DA', { w: 1 }) + c(62, 99, 4.2, '#22284A', { w: 0 });
      return o + ln('M44 82q16 6 32 0', '#3C4670', 1, ' opacity=".8"');
    },
    tamo: function () {
      var o = '';
      for (var k = 0; k < 6; k++) o += p('M' + (44 + k * 5.4) + ' 98q2.7 5 5.4 0', '#E9DFC6', { w: 0.8 });
      return o + ln('M88 46q4-8 6-16M90 40q3-6 5-12', G2, 0.7) + c(76, 58, 2.2, '#C9A04A', { w: 0.8 }) + ln('M76 60v5', '#C9A04A', 1);
    },
    yara: function () {
      var o = '';
      [[50, 46], [55, 44], [60, 43.5], [65, 44], [70, 46]].forEach(function (q) { o += p('M' + (q[0] - 1.8) + ' ' + q[1] + 'l1.8 4.4l1.8 -4.4Z', B, { w: 0.6 }); });
      o += ln('M34 70l-5 2M33 84l-5 1M35 98l-5 0M86 70l5 2M87 84l5 1M85 98l5 0M44 34l-3-4M76 34l3-4', '#4A4740', 1.2);
      o += ln('M78 84v8', '#6B4A2E', 0.9) + p('M78 92q-3 6 0 12q3 -6 0 -12Z', '#C8B89A', { w: 0.6 }) + ln('M78 93v10', '#8A7C63', 0.5);
      return o;
    },
    ortwin: function () {
      var o = ln('M30 112L46 97M90 112L74 97', '#3A2414', 3) + ln('M30 112L46 97M90 112L74 97', '#7A5030', 1.6);
      [[52, 98], [60, 104], [68, 98]].forEach(function (q) { o += e(q[0], q[1], 2.6, 1.6, '#B87333', { w: 0.8 }); });
      o += e(48, 48, 4, 2, '#1A120C', { w: 0, x: ' opacity=".35"' }) + e(71, 51, 3, 1.6, '#1A120C', { w: 0, x: ' opacity=".35"' });
      return o + ln('M57 112l3 -4l3 4M60 108v6', F, 1, ' opacity=".9"');
    },
    nesrin: function () {
      var o = ln('M30 124Q24 66 60 30Q96 66 90 124', '#C23A5E', 0.9, ' stroke-dasharray="2 4" opacity=".8"');
      o += c(60, 100, 4.4, '#C9D0DA', { w: 1 }) + ln('M57.5 98.5q2.5-2 5 0t-5 3q-2.5 2 0 3', '#5A1E2E', 1);
      o += ln('M38 112v8M82 112v8', '#8A7C63', 0.8) + p('M35.5 120h5v6q0 3 -2.5 3t-2.5 -3Z', '#5A1E2E', { w: 0.8 }) + p('M79.5 120h5v6q0 3 -2.5 3t-2.5 -3Z', '#5A1E2E', { w: 0.8 });
      return o + c(38, 125, 1.2, '#FF8A70', { w: 0 }) + c(82, 125, 1.2, '#FF8A70', { w: 0 });
    }
  };
  Object.keys(HDETAIL).forEach(function (k) { var f = HERO[k]; HERO[k] = function () { return f() + HDETAIL[k](); }; });


  /* ---------- Bösewichte (120×140) ---------- */
  var VIL = {
    puppe: function () {
      var o = bg('ash', 120, 140) + glow(60, 70, 50, 'Y');
      o += p('M0 140V126Q30 118 60 122T120 124V140Z', '#3A2C1E', { s: K });
      o += p('M56 140V40h8V140Z', '#6E4A28') + hatch('M60 40h4V140h-4Z');
      o += p('M14 62L106 56L107 64L15 70Z', '#7D5836') + hatch('M60 58L106 56L107 64L60 67Z');
      o += ln('M14 64l-8 -6M14 66l-9 2M15 68l-6 8M106 58l8 -6M107 60l9 2M107 62l6 8', '#D8B256', 2);
      o += p('M36 66Q34 100 40 118Q60 124 80 118Q86 100 84 66Q60 58 36 66Z', '#B89A6A', { s: '#4A3A24' }) + hatch('M60 62Q84 66 84 66Q86 100 80 118Q70 121 60 122Z');
      o += ln('M60 66V120M38 90q22 4 44 0', '#5A4A30', 1.2, ' stroke-dasharray="3 3"');
      o += c(60, 92, 13, 'none', { s: R, w: 3 }) + c(60, 92, 7, 'none', { s: R, w: 2.4 }) + c(60, 92, 2.4, R, { w: 0 });
      o += p('M44 30Q44 12 60 12Q76 12 76 30Q76 46 60 48Q44 46 44 30Z', '#C8AE7C', { s: '#4A3A24' }) + hatch('M60 12Q76 12 76 30Q76 46 60 48Z');
      o += ln('M50 26l6 4M56 26l-6 4M64 26l6 4M70 26l-6 4', K, 1.8) + p('M50 38q5 -4 10 0q5 -4 10 0q-5 3 -10 0q-5 3 -10 0Z', '#2A1C10', { w: 0.8 });
      o += ln('M46 16l-4 -8M52 13l-1 -9M68 13l1 -9M74 16l4 -8M60 12V3', '#D8B256', 1.8);
      return o + ln('M40 120l-4 10M80 120l4 10M60 124v8', '#D8B256', 1.6);
    },
    morwen: function () {
      return bg('violet', 120, 140) + ln('M10 110q20-20 40-6t40-10t30 4M0 126q30-14 60-2t60-6', V, 2, ' opacity=".55"') + ln('M96 140L102 30Q104 20 96 16', K, 6) + ln('M96 140L102 30Q104 20 96 16', '#4A3A2A', 3.5) + glow(96, 18, 14, 'V') +
        p('M14 140Q20 92 40 82Q30 60 38 40Q48 20 62 22Q80 24 84 46Q90 68 80 84Q100 96 104 140Z', '#1E1628', { s: '#4B3A6A' }) + p('M44 52Q48 36 62 36Q76 38 76 54Q74 72 60 76Q46 72 44 52Z', '#8C8496') +
        hatch('M62 36Q76 38 76 54Q74 72 60 76Z') + p('M40 60Q34 96 26 112Q42 90 46 70Z', '#2E2238') + p('M80 60Q90 96 98 112Q80 90 76 70Z', '#2E2238') + glow(55, 54, 8, 'V') + glow(69, 54, 8, 'V') + c(55, 54, 2.2, V, { w: 0 }) + c(69, 54, 2.2, V, { w: 0 }) + ln('M56 66q6 4 12 0', K, 1.6) + p('M60 56l3 6h-5Z', '#6A6274', { w: 0.8 });
    },
    aebtissin: function () {
      var o = bg('teal', 120, 140) + bust('#1A1A20') + p('M30 120Q24 60 60 22Q96 60 90 120Z', '#E5E0D4') + hatch('M60 22Q96 60 90 120H60Z') + p('M42 92Q40 50 60 40Q80 50 78 92Q70 104 60 104Q50 104 42 92Z', '#07060A', { w: 1.2 }) + p('M56 108h8v20h-8ZM48 114h24v6h-24Z', G2, { w: 1 });
      [[52, 58, 3], [66, 54, 2.5], [60, 68, 3.5], [50, 76, 2.2], [70, 74, 2.8], [58, 86, 2], [68, 88, 1.8]].forEach(function (q) { o += glow(q[0], q[1], q[2] * 3, 'T') + e(q[0], q[1], q[2] * 1.6, q[2], '#D8F5EE', { w: 0.6 }) + c(q[0], q[1], q[2] * 0.6, K, { w: 0 }); });
      return o;
    },
    kettenritter: function () {
      var o = bg('green', 120, 140) + bust('#24301E') + p('M38 30Q38 18 60 16Q82 18 82 30V86Q70 94 60 94Q50 94 38 86Z', '#5E6E58') + hatch('M60 16Q82 18 82 30V86Q70 94 60 94Z') +
        p('M42 50h36v5h-36Z', K, { w: 0 }) + glow(60, 52, 14, 'G') + ln('M44 52h32', '#B6F2A0', 1.4) + ln('M60 60v28', K, 2) + p('M38 26Q24 10 30 2Q36 14 44 18Z', GR) + p('M82 26Q96 10 90 2Q84 14 76 18Z', GR) + p('M50 18Q46 4 54 2Q54 12 58 16Z', GR) + p('M70 18Q74 4 66 2Q66 12 62 16Z', GR);
      for (var i = 0; i < 6; i++) { o += chainLink2(22 + i * 15, 104 + i * 6); o += chainLink2(98 - i * 15, 104 + i * 6); }
      return o;
    },
    mordred: function () {
      var o = bg('blood', 120, 140) + glow(60, 50, 52, 'R') + sword(18, 136, 40, 22, 3.4, S) + p('M4 140Q8 98 34 90L60 116L86 90Q112 98 116 140Z', '#1E1418') + hatch('M60 116L86 90Q112 98 116 140H60Z') +
        p('M40 74Q38 44 60 40Q82 44 80 74Q78 92 60 98Q42 92 40 74Z', '#3A3440') + hatch('M60 40Q82 44 80 74Q78 92 60 98Z') + p('M44 62h32v6h-32Z', K, { w: 0 }) + glow(60, 65, 14, 'R') + ln('M46 65h28', '#FFC9BE', 1.3) + ln('M60 70v24', K, 2) +
        p('M40 46L36 26L46 36L50 20L56 34L60 24L64 34L70 20L74 36L84 26L80 46Z', '#8E6D27') + ln('M58 24l6 22', K, 2.2) + hatch('M60 24L64 34L70 20L74 36L84 26L80 46H60Z');
      return o;
    },
    azhrel: function () {
      var o = bg('violet', 120, 140) + glow(60, 54, 56, 'V');
      for (var i = 0; i < 18; i++) { o += c((i * 37) % 116 + 2, (i * 53) % 130 + 4, 1 + (i % 3) * 0.6, '#B8A787', { w: 0, x: ' opacity=".55"' }); }
      o += p('M6 140Q10 100 36 92L60 120L84 92Q110 100 114 140Z', '#2A1E30') + p('M36 92L44 82H76L84 92L60 120Z', '#4A2E3A') +
        p('M42 64Q42 40 60 38Q78 40 78 64Q78 78 70 86H50Q42 78 42 64Z', '#D9D0BC') + hatch('M60 38Q78 40 78 64Q78 78 70 86H60Z') + p('M48 60Q48 54 54 56Q58 60 54 66Q48 66 48 60Z', K, { w: 0 }) + p('M72 60Q72 54 66 56Q62 60 66 66Q72 66 72 60Z', K, { w: 0 }) +
        p('M57 70l3-6l3 6Z', K, { w: 0 }) + ln('M50 80h20M54 76v8M60 76v8M66 76v8', K, 1.4) + p('M40 42L36 16L46 30L52 10L58 28L60 6L62 28L68 10L74 30L84 16L80 42Z', G) + hatch('M60 6L62 28L68 10L74 30L84 16L80 42H60Z') +
        glow(60, 48, 10, 'V') + eye(60, 48, 6, V, true);
      return o;
    }
  };
  /* ---------- Bösewichte der finsteren Artussage: neue und verfeinerte Porträts ---------- */
  function apfel(x, y, s) { return c(x, y, 3.6 * s, '#B23A2E', { w: 1 }) + p('M' + x + ' ' + (y - 3.4 * s) + 'q1 -3 3 -3.6', 'none', { w: 1 }) + p('M' + (x + 0.6) + ' ' + (y - 4 * s) + 'q4 -3 7 -1q-3 3 -7 1Z', '#3E5A30', { w: 0.7 }) + c(x - 1.2 * s, y - 1.2 * s, 0.9 * s, '#F2B8A8', { w: 0 }); }
  function stechpalme(x, y, rot) {
    var o = '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' + ln('M0 0L0 -30', '#3A2A1A', 1.6);
    [[-1, -8, -1], [1, -14, 1], [-1, -20, -1], [1, -26, 1]].forEach(function (q) { o += p('M0 ' + q[1] + 'q' + (q[0] * 6) + ' -6 ' + (q[0] * 12) + ' -2l' + (q[0] * -2) + ' 2l' + (q[0] * 1) + ' 3l' + (q[0] * -3) + ' 0l' + (q[0] * -1) + ' 3l' + (q[0] * -3) + ' -1Z', '#2E5A28', { w: 0.8 }); });
    return o + c(-2, -30, 2.2, R, { w: 0.7 }) + c(2, -31, 2.2, R, { w: 0.7 }) + c(0, -27.5, 2.2, R, { w: 0.7 }) + '</g>';
  }
  function axt(x1, y1, x2, y2) {
    var a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return ln('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, K, 5) + ln('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, '#5A3E22', 3) +
      '<g transform="translate(' + x2 + ' ' + y2 + ') rotate(' + (a + 90) + ')">' + p('M-2 -4Q-22 -14 -26 6Q-14 0 -2 6Z', '#8E968A', { w: 1.2 }) + hatch('M-2 -4Q-22 -14 -26 6Q-14 0 -2 6Z') + ln('M-24 4Q-20 -8 -4 -3', '#C9D0DA', 0.9) + '</g>';
  }
  function speer(x1, y1, x2, y2, col) { return ln('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, K, 3.6) + ln('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, col || '#4A3424', 1.8); }
  function gotikfenster(x, y, w, h) {
    var m = x + w / 2;
    return p('M' + x + ' ' + (y + h) + 'V' + (y + w * 0.6) + 'Q' + x + ' ' + y + ' ' + m + ' ' + (y - w * 0.2) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + w * 0.6) + 'V' + (y + h) + 'Z', '#0E2A28', { s: '#3E6A64', w: 1.4 }) +
      ln('M' + m + ' ' + (y + h) + 'V' + (y + w * 0.4) + 'M' + x + ' ' + (y + h * 0.55) + 'H' + (x + w), '#3E6A64', 1.1) + c(m, y + w * 0.35, w * 0.18, 'none', { s: '#3E6A64', w: 1 }) + glow(m, y + h * 0.5, w * 0.7, 'T');
  }
  var VALT = { morwen: VIL.morwen, aebtissin: VIL.aebtissin, kettenritter: VIL.kettenritter, mordred: VIL.mordred, azhrel: VIL.azhrel };
  var VIL2 = {
    /* Morgana: Apfelzweig aus Avalon, Mondsichel, silberner Reif */
    morwen: function () {
      var o = bg('violet', 120, 140) + ln('M22 26a10 10 0 1 0 8 -14a7.4 7.4 0 1 1 -8 14Z', '#E4D2FF', 1.2, ' opacity=".7"');
      o += ln('M0 44Q16 40 30 30Q36 26 44 26', '#3A2A1A', 2.4) + ln('M18 37l-4 -8M30 30l2 -8', '#3A2A1A', 1.4) + apfel(14, 30, 1) + apfel(33, 22, 1) + apfel(24, 42, 0.9);
      o += VALT.morwen().replace(bg('violet', 120, 140), '');
      o += ln('M46 46Q60 38 74 46', '#C9D0DA', 1.6) + p('M60 38l3 4l-3 4l-3 -4Z', V, { w: 0.8 }) + glow(60, 42, 6, 'V');
      return o + ln('M40 120q-6-12 2-22M80 118q6-10-2-20', '#4B3A6A', 1, ' opacity=".8"');
    },
    /* Äbtissin: gotische Fenster der Abtei von Glastonbury */
    aebtissin: function () {
      var o = bg('teal', 120, 140) + gotikfenster(4, 24, 22, 60) + gotikfenster(94, 24, 22, 60);
      o += ln('M0 92h120', '#1E3A38', 2) + c(15, 100, 2.4, F, { w: 0 }) + glow(15, 96, 8, 'Y') + c(105, 100, 2.4, F, { w: 0 }) + glow(105, 96, 8, 'Y');
      return o + VALT.aebtissin().replace(bg('teal', 120, 140), '') + ln('M34 112Q36 70 54 34M86 112Q84 70 66 34', '#B8B0A0', 0.9, ' opacity=".8"');
    },
    /* Glatisant: Schlangenkopf auf geflecktem Leopardenhals, im Maul bellen die Hunde */
    sauriel: function () {
      var o = bg('ash', 120, 140) + glow(40, 52, 40, 'Y') + coinStack(16, 134, 3, G) + coinStack(106, 136, 2, G) + coinFace(92, 124, 5, G);
      o += p('M48 140Q40 110 58 88Q74 70 64 60L84 50Q104 74 88 102Q80 120 86 140Z', '#C9A25E', { w: 1.6 }) + hatch('M76 54Q104 74 88 102Q80 120 86 140H68Q66 110 80 90Q90 72 76 54Z');
      [[58, 118, 4], [70, 104, 3.6], [62, 96, 3], [78, 86, 3.2], [74, 70, 2.6], [56, 132, 3], [80, 122, 3.4], [84, 68, 2.4]].forEach(function (q) { o += e(q[0], q[1], q[2], q[2] * 0.8, 'none', { s: '#5A3A1E', w: 1.3 }) + c(q[0], q[1], q[2] * 0.35, '#5A3A1E', { w: 0 }); });
      var hd = p('M70 64Q66 44 46 40Q28 38 12 46Q22 50 30 52Q30 54 30 56Q20 60 14 68Q30 72 46 68Q62 70 70 64Z', '#B88E4A', { w: 1.6 }) + hatch('M46 40Q66 44 70 64Q62 70 46 68Z');
      hd += p('M30 52Q22 56 30 56Q40 58 50 56Q38 54 30 52Z', '#5A1018', { w: 1 }) + p('M14 47l3 4l2-3l3 4l2-3l3 4M15 67l3-4l2 3l3-4l2 3l3-4', B, { w: 0.6 });
      hd += ln('M22 56q-8 0-12 4M22 56q-8-2-13 -6', '#B23A2E', 1.2) + ln('M8 46q-6 4 0 10M4 42q-8 8 0 18', '#E9DFC6', 1, ' opacity=".7"');
      hd += ln('M40 44q6 -4 12 -2', '#5A3A1E', 1.4) + glow(48, 47, 7, 'Y') + eye(48, 47, 5, F, true);
      for (var i = 0; i < 5; i++) hd += ln('M' + (58 + i * 2) + ' ' + (44 + i * 3) + 'q3 -1 4 1', '#7A5A30', 1);
      hd = p('M66 44l6 -10l2 12ZM60 42l2 -12l5 10Z', '#8A6A3A', { w: 1 }) + hd;
      return o + '<g transform="translate(46 58) scale(1.3) translate(-46 -58)">' + hd + '</g>';
    },
    /* König Marke: Krone voller Grünspan, das schwarze Segel hinter ihm */
    schwarzsegel: function () {
      var o = bg('teal', 120, 140) + ln('M98 140V8', K, 4.5) + ln('M98 140V8', '#3A2A1E', 2.6) + ln('M64 14H116', K, 3.4) + ln('M64 14H116', '#3A2A1E', 1.8);
      o += p('M66 16H114L110 70L104 64L100 72L94 66L88 74L82 66L76 72L70 66Z', '#0E0E14', { s: '#2E3A40', w: 1.2 }) + ln('M70 30h40M68 46h40', '#1E262C', 1);
      o += ln('M98 8L60 2M98 8L118 28', '#3A2A1E', 0.9);
      o += bust('#141C22') + p('M44 66Q44 46 60 44Q76 46 76 66Q74 80 60 82Q46 80 44 66Z', '#5E6E6A') + hatch('M60 44Q76 46 76 66Q74 80 60 82Z');
      [[-14, 34, 8], [-6, 42, 5], [2, 44, -4], [10, 40, -8], [16, 30, -10]].forEach(function (q) { o += tentacle(60 + q[0] * 0.8, 78, q[0] * 0.6, q[1], q[2], 3.2, '#3C6A62'); });
      o += glow(54, 62, 8, 'T') + glow(68, 62, 8, 'T') + c(54, 62, 2.2, T, { w: 0 }) + c(68, 62, 2.2, T, { w: 0 }) + ln('M50 56l7 2M70 56l-7 2', K, 1.6);
      o += p('M38 96Q60 88 82 96L86 108Q60 100 34 108Z', '#1E2A30', { w: 1.2 }) + c(40, 102, 2, '#4E7A68', { w: 0.8 }) + c(80, 102, 2, '#4E7A68', { w: 0.8 });
      o += crown(60, 46, 1, '#4E7A68') + c(52, 38, 1.6, '#9FD6B0', { w: 0 }) + c(68, 38, 1.6, '#9FD6B0', { w: 0 }) + ln('M48 42q4 6 2 12M72 42q-3 5 -1 10', '#2E5A50', 1.4, ' opacity=".9"');
      return o + c(24, 120, 1.6, '#BFF0CE', { w: 0, x: ' opacity=".6"' }) + c(30, 112, 1.1, '#BFF0CE', { w: 0, x: ' opacity=".6"' });
    },
    /* Der Grüne Ritter: Stechpalmenzweig und die große Axt */
    kettenritter: function () {
      var o = bg('green', 120, 140) + axt(100, 136, 104, 26) + stechpalme(18, 92, -14);
      return o + VALT.kettenritter().replace(bg('green', 120, 140), '');
    },
    /* Der Weiße Drache unter Dinas Emrys */
    graukrall: function () {
      var o = bg('ash', 120, 140) + p('M0 140V40Q10 12 40 8Q60 4 80 8Q110 12 120 40V140Z', '#2A2630', { w: 0 }) + hatch('M60 6Q90 8 110 20Q120 30 120 40V140H60Z');
      o += p('M10 140V66Q14 30 60 26Q106 30 110 66V140Z', '#0B0A10', { s: '#3A3440', w: 1.4 });
      o += sil('M92 26V8l3-2v3l3-3v4l2-1v17Z', '#3A3440', 0.95) + c(96, 16, 1, F, { w: 0 });
      o += p('M34 140Q34 112 44 98L76 98Q86 112 86 140Z', '#BFC6D0', { w: 1.5 }) + hatch('M60 98H76Q86 112 86 140H60Z');
      for (var r = 0; r < 4; r++) for (var k = 0; k < 4; k++) o += p('M' + (42 + k * 9 + (r % 2) * 4) + ' ' + (110 + r * 8) + 'q4 5 8 0', 'none', { s: '#7E8794', w: 1 });
      o += p('M38 50Q22 32 26 10Q32 30 46 42Z', '#D9DEE6', { w: 1.3 }) + p('M82 50Q98 32 94 10Q88 30 74 42Z', '#D9DEE6', { w: 1.3 }) + hatch('M82 50Q98 32 94 10Q88 30 74 42Z');
      o += p('M26 64l-10 -4l8 10l-10 2l12 6ZM94 64l10 -4l-8 10l10 2l-12 6Z', '#AEB6C2', { w: 1 });
      o += p('M30 66Q32 42 60 38Q88 42 90 66Q92 82 82 92L74 108Q60 116 46 108L38 92Q28 82 30 66Z', '#E5EAF0', { w: 1.6 }) + hatch('M60 38Q88 42 90 66Q92 82 82 92L74 108Q60 116 60 112Z');
      o += p('M38 62Q48 54 56 64M82 62Q72 54 64 64', 'none', { w: 2.4 }) + glow(47, 66, 9, 'R') + glow(73, 66, 9, 'R') + eye(47, 66, 6, '#E0502E', true) + eye(73, 66, 6, '#E0502E', true);
      o += e(54, 98, 2.2, 1.4, K, { w: 0 }) + e(66, 98, 2.2, 1.4, K, { w: 0 }) + ln('M52 94q-6-6-2-12M68 94q6-6 2-12', '#9AA4B2', 1, ' opacity=".7"');
      o += p('M46 106l3 6l3-5l3 6l3-6l3 6l3-6l3 5l3-6', 'none', { s: K, w: 1.2 }) + ln('M44 78q16 6 32 0', '#9AA4B2', 1);
      return o + ln('M8 34q10 -2 14 4M112 34q-10 -2 -14 4', '#7E8794', 1.2) + ln('M56 48l4 6l4 -6', '#AEB6C2', 1.2);
    },
    /* Mordred: zerbrochene Lanzen von Camlann */
    mordred: function () {
      var o = bg('blood', 120, 140) + speer(4, 120, 30, 20) + speer(116, 116, 92, 24) + speer(98, 140, 120, 60) + speer(0, 70, 22, 96);
      o += p('M30 20l-3 -10l6 8Z', S, { w: 0.8 }) + p('M92 24l2 -11l3 10Z', S, { w: 0.8 }) + p('M30 26l12 3l-10 4Z', '#6E1E1A', { w: 0.8 });
      return o + VALT.mordred().replace(bg('blood', 120, 140), '') + ln('M24 70l6 -4M96 70l-6 -4', '#FFC9BE', 0.8, ' opacity=".6"');
    },
    /* Pellam, der Fischerkönig: die blutende Lanze und ein Bart aus Asche */
    azhrel: function () {
      var o = bg('violet', 120, 140) + speer(10, 138, 104, 20, '#5A4A3A') + p('M104 20l8 -14l-2 16Z', '#C9D0DA', { w: 1 }) + glow(106, 22, 8, 'R') + p('M104 24q-2 6 0 9q2 -3 0 -9Z', '#C2463A', { w: 0.6 });
      o += VALT.azhrel().replace(bg('violet', 120, 140), '');
      o += p('M48 84Q46 100 52 110Q56 104 60 112Q64 104 68 110Q74 100 72 84Q66 90 60 90Q54 90 48 84Z', '#8A8290', { w: 1.2 }) + ln('M54 92v12M60 94v14M66 92v12', '#5A5260', 0.9);
      return o + ln('M30 126q10-4 16 2M74 128q10-6 18 0', '#6A6070', 1.2, ' opacity=".8"');
    }
  };
  Object.keys(VIL2).forEach(function (k) { VIL[k] = VIL2[k]; });
  /* ---------- Schergen (120×140, ohne Hintergrund) ---------- */
  var MINBG = { morwen: 'violet', aebtissin: 'teal', sauriel: 'ash', schwarzsegel: 'teal', kettenritter: 'green', graukrall: 'ash', azhrel: 'violet' };
  var MIN = {
    morwen: function () {
      return glow(60, 70, 40, 'V') + ln('M8 112q22-14 40-4t40-8t32 2M4 128q30-10 56-2t56-4', V, 2, ' opacity=".5"') +
        p('M30 140Q34 112 40 96Q32 70 42 52Q50 34 60 34Q74 34 80 52Q90 72 80 96Q88 114 92 140Q84 128 78 134Q72 122 66 136Q60 124 54 136Q48 122 42 134Q36 126 30 140Z', '#BDB4CC', { s: '#4B3A6A', w: 1.6, x: ' opacity=".92"' }) +
        hatch('M60 34Q74 34 80 52Q90 72 80 96Q88 114 92 140Q84 128 78 134Q72 122 66 136L60 124Z') +
        e(51, 62, 6, 8, '#07060A', { w: 0 }) + e(69, 62, 6, 8, '#07060A', { w: 0 }) + glow(51, 62, 8, 'V') + glow(69, 62, 8, 'V') + c(51, 63, 2, V, { w: 0 }) + c(69, 63, 2, V, { w: 0 }) +
        e(60, 80, 5, 7, '#07060A', { w: 0 }) + ln('M36 92q-12 6-20-2M84 92q12 6 20-2', '#BDB4CC', 3, ' opacity=".7"');
    },
    aebtissin: function () {
      return bust('#1A1A20') + p('M34 128Q28 70 60 34Q92 70 86 128Z', '#E5E0D4') + hatch('M60 34Q92 70 86 128H60Z') +
        p('M46 92Q44 58 60 50Q76 58 74 92Q68 102 60 102Q52 102 46 92Z', '#07060A', { w: 1.2 }) + glow(60, 74, 12, 'T') + e(60, 74, 7, 5, '#D8F5EE', { w: 0.8 }) + c(60, 74, 2.6, K, { w: 0 }) +
        p('M56 106h8v6h-8Z', G2, { w: 0.8 }) + candle(60, 138, 0.8);
    },
    kettenritter: function () {
      var o = bust('#24301E') + p('M36 62Q36 44 60 42Q84 44 84 62L92 66Q60 74 28 66Z', '#5E6E58') + hatch('M60 42Q84 44 84 62L92 66Q76 70 60 71Z') +
        p('M42 66Q42 92 60 98Q78 92 78 66Z', '#3E4A3A') + p('M44 72h32v5h-32Z', K, { w: 0 }) + glow(60, 74, 12, 'G') + ln('M46 74.5h28', '#B6F2A0', 1.2);
      for (var i = 0; i < 5; i++) o += chainLink2(26 + i * 17, 112 + (i % 2) * 6);
      return o;
    },
    azhrel: function () {
      var o = glow(60, 64, 44, 'V') + p('M14 140Q16 104 38 96L60 116L82 96Q104 104 106 140Z', '#2A1E30') +
        p('M42 74Q42 52 60 50Q78 52 78 74Q78 90 60 96Q42 90 42 74Z', '#5A5260') + hatch('M60 50Q78 52 78 74Q78 90 60 96Z') +
        ln('M48 60l6 10l-4 8M72 58l-6 12l4 10M60 82v12', F2, 1.4) + glow(52, 70, 7, 'Y') + glow(68, 70, 7, 'Y') + c(52, 70, 2.2, F, { w: 0 }) + c(68, 70, 2.2, F, { w: 0 }) +
        p('M44 54L42 38L50 46L54 34L60 44L66 34L70 46L78 38L76 54Z', '#6A5A4A') + hatch('M60 44L66 34L70 46L78 38L76 54H60Z') + c(54, 36, 1.6, F, { w: 0 }) + c(66, 36, 1.6, F, { w: 0 });
      for (var i = 0; i < 10; i++) o += c((i * 29) % 104 + 8, (i * 41) % 120 + 8, 1 + (i % 3) * 0.5, F2, { w: 0, x: ' opacity=".6"' });
      return o;
    }
  };
  /* Kläffer: einer der dreißig Hunde aus dem Bauch des Glatisant */
  MIN.sauriel = function () {
    var o = coinStack(16, 134, 2, G) + coinStack(106, 136, 1, G) + glow(54, 76, 36, 'Y');
    o += p('M64 140Q58 114 70 98L98 94Q108 116 104 140Z', '#B8904E', { w: 1.5 }) + hatch('M84 96L98 94Q108 116 104 140H86Q84 116 84 96Z');
    o += p('M30 77L56 81L59 86L30 93Q23 85 30 77Z', '#5A1018', { w: 1 });
    o += p('M58 85L30 92Q25 96 31 99Q46 102 62 95Z', '#B8904E', { w: 1.4 }) + p('M33 92l2 -4l2 3.4l2 -4l2 3.4l2 -3.6l2 3', 'none', { s: B, w: 1 });
    o += p('M99 96Q103 70 87 57Q77 49 62 53Q48 57 36 61Q23 63 19 70Q21 77 30 77L56 81Q72 86 99 96Z', '#C9A25E', { w: 1.6 }) + hatch('M62 53Q77 49 87 57Q103 70 99 96Q80 88 70 84Z');
    o += p('M33 77l2 4l2 -3.4l2 4l2 -3.4l2 4l2 -3.4l2 3.6', 'none', { s: B, w: 1 }) + c(20.5, 69, 2.6, K, { w: 0 });
    o += p('M79 55Q82 35 95 31Q95 49 89 61Z', '#8A6A3A', { w: 1.3 }) + ln('M84 52q3-10 8-15', '#5A3A1E', 1);
    o += glow(66, 64, 7, 'Y') + eye(66, 64, 4.4, F, true) + ln('M60 59q6-4 12-1', '#5A3A1E', 1.4);
    [[78, 74, 2.4], [88, 82, 2.2], [74, 106, 2.6], [90, 112, 2.8], [80, 124, 2.4], [48, 66, 1.6]].forEach(function (q) { o += e(q[0], q[1], q[2], q[2] * 0.8, 'none', { s: '#5A3A1E', w: 1.1 }) + c(q[0], q[1], q[2] * 0.35, '#5A3A1E', { w: 0 }); });
    o += ln('M70 98q14 6 30 -2', K, 4) + ln('M70 98q14 6 30 -2', G2, 2.2) + c(84, 102, 2.4, G, { w: 0.8 });
    return o + ln('M14 80q-6 6 0 12M8 76q-8 10 0 20', '#E9DFC6', 1.1, ' opacity=".7"');
  };
  /* Wasserleiche: Tang statt Haar, Seepocken, ein rostiger Säbel */
  MIN.schwarzsegel = function () {
    var o = sword(26, 132, 96, 30, 4, '#8E968A') + bust('#141C22') + p('M42 76Q42 50 60 48Q78 50 78 76Q76 92 60 96Q44 92 42 76Z', '#6E7E78') + hatch('M60 48Q78 50 78 76Q76 92 60 96Z');
    o += p('M40 68Q40 44 60 41Q80 44 80 68Q74 56 60 55Q46 56 40 68Z', '#2E4A3A', { w: 1.3 }) + ln('M42 64q-5 14 -1 32M47 60q-4 12 0 26M78 64q5 14 1 32M73 60q4 12 0 26M60 55q-2 6 0 12', '#3E6A4A', 2.4);
    o += e(52, 72, 5, 4.5, '#07060A', { w: 0 }) + e(68, 72, 5, 4.5, '#07060A', { w: 0 }) + glow(52, 72, 7, 'T') + c(52, 72, 1.8, T, { w: 0 }) + c(68, 72, 1.6, '#C9D6D0', { w: 0 });
    o += ln('M50 86h20M54 83v6M60 83v6M66 83v6', K, 1.4) + c(72, 82, 1.7, B2, { w: 0.6 }) + c(75, 78, 1.2, B2, { w: 0.6 }) + c(46, 80, 1.3, B2, { w: 0.6 });
    return o + ln('M50 98v7M66 99v5M58 100v8', '#9CC2E8', 1, ' opacity=".8"') + ln('M34 104q8 10 2 22M86 104q-6 10 0 22', '#3C6A62', 3);
  };
  /* Drachenbrut: frisch geschlüpft, weiß wie der Drache unter dem Berg */
  MIN.graukrall = function () {
    var o = glow(60, 90, 40, 'R') + p('M84 120q20 6 20 -10q0 -8 8 -10', 'none', { s: K, w: 7 }) + p('M84 120q20 6 20 -10q0 -8 8 -10', 'none', { s: '#D9DEE6', w: 4.4 });
    o += p('M42 98Q18 72 24 50Q34 68 48 82Z', '#AEB6C2', { w: 1.3 }) + p('M78 98Q102 72 96 50Q86 68 72 82Z', '#AEB6C2', { w: 1.3 }) + ln('M42 94L28 60M44 90L34 66M78 94L92 60M76 90L86 66', '#7E8794', 1);
    o += e(60, 110, 24, 18, '#D9DEE6', { w: 1.5 }) + hatch('M60 92a24 18 0 0 1 0 36Z') + ln('M48 104q12 6 24 0M50 112q10 5 20 0', '#9AA4B2', 1);
    o += p('M42 124l-4 8M48 126l-1 8M72 126l1 8M78 124l4 8', 'none', { s: K, w: 2.2 });
    o += p('M48 58l-4 -12l9 8ZM72 58l4 -12l-9 8Z', '#C9D0DA', { w: 1 });
    o += p('M44 76Q44 56 60 54Q76 56 76 76Q74 88 60 92Q46 88 44 76Z', '#E5EAF0', { w: 1.5 }) + hatch('M60 54Q76 56 76 76Q74 88 60 92Z');
    o += glow(53, 72, 6, 'R') + glow(67, 72, 6, 'R') + eye(53, 72, 3.6, '#E0502E', true) + eye(67, 72, 3.6, '#E0502E', true);
    o += c(57, 84, 1, K, { w: 0 }) + c(63, 84, 1, K, { w: 0 }) + p('M54 88l2 3l2 -2.4l2 3l2 -3l2 2.4l2 -3', 'none', { s: K, w: 0.9 });
    return o + p('M14 134l6 -10l5 7l5 -9l6 12Z', '#E9DFC6', { w: 1 }) + p('M86 136l5 -8l4 6l4 -7l5 9Z', '#E9DFC6', { w: 1 }) + ln('M10 136h100', '#2E2A34', 2);
  };
  MINBG.mordred = 'blood';
  MIN.mordred = function () {
    return bust('#1E1418') + p('M40 84Q38 56 60 52Q82 56 80 84Q78 98 60 104Q42 98 40 84Z', '#4A4450') + hatch('M60 52Q82 56 80 84Q78 98 60 104Z') + p('M44 72h32v5h-32Z', K, { w: 0 }) + glow(60, 74, 10, 'R') + ln('M46 74.5h28', '#FFC9BE', 1.2) +
      p('M74 96l18 -6l6 20l-14 14l-12 -10Z', '#5A2A2A') + ln('M84 92l-4 14l8 8', K, 1.6) + ln('M30 130l20 -30', '#8E968A', 3);
  };
  function minionInner(v) { return bg(MINBG[v] || 'violet', 120, 140) + (MIN[v] || MIN.morwen)(); }
  function minionArt(v) { return svg('0 0 120 140', minionInner(v)); }
  function schergeArt(a) {
    return bg(MINBG[a.v] || 'violet') + (a.o ? '<g transform="translate(6 24) scale(.95)" opacity=".42">' + ORT[a.o]() + '</g>' : '') +
      '<svg x="52" y="0" width="100" height="100" viewBox="10 14 100 126" preserveAspectRatio="xMidYMax meet">' + (MIN[a.v] || MIN.morwen)() + '</svg>';
  }
  function chainLink2(cx, cy) { return e(cx, cy, 6, 4, 'none', { s: K, w: 4.5 }) + e(cx, cy, 6, 4, 'none', { s: '#8E968A', w: 2.4 }); }

  /* ---------- Ausgabe ---------- */
  function svg(vb, inner, cls) { return '<svg class="' + (cls || 'sw-art') + '" viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + inner + '</svg>'; }
  /* Kombokarten der Kapitel II bis VI */
  /* Würfel: Fläche mit Augen, leicht gedreht, mit Seitenkante für Tiefe */
  var PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function die(cx, cy, sz, n, rot, fill, pip, edge) {
    var h = sz / 2, r = sz * 0.18, o = '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + (rot || 0) + ')">';
    o += '<rect x="' + (-h + sz * 0.1) + '" y="' + (-h + sz * 0.12) + '" width="' + sz + '" height="' + sz + '" rx="' + r + '" fill="' + (edge || '#8A7C63') + '" stroke="' + K + '" stroke-width="1.4"/>';
    o += '<rect x="' + (-h) + '" y="' + (-h) + '" width="' + sz + '" height="' + sz + '" rx="' + r + '" fill="' + (fill || B) + '" stroke="' + K + '" stroke-width="1.6"/>';
    (PIPS[n] || PIPS[1]).forEach(function (q) { o += '<circle cx="' + (q[0] * sz * 0.27).toFixed(1) + '" cy="' + (q[1] * sz * 0.27).toFixed(1) + '" r="' + (sz * 0.085).toFixed(1) + '" fill="' + (pip || K) + '"/>'; });
    return o + '</g>';
  }
  function klee(cx, cy, r, col) { var o = ''; [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (q) { o += c(cx + q[0] * r, cy + q[1] * r, r * 1.05, col, { w: 1 }); }); return o + c(cx, cy, r * 0.5, '#2E5A22', { w: 0 }) + ln('M' + cx + ' ' + cy + 'q' + (r * 0.6) + ' ' + (r * 1.6) + ' ' + (r * 1.8) + ' ' + (r * 2.4), '#2E5A22', 1.6); }
  /* Ortwins Schmiede: Esse, Amboss und die geschmiedeten Stücke */
  function anvil(cx, cy, s2) {
    return p('M' + (cx - 30 * s2) + ' ' + (cy - 10 * s2) + 'h' + (52 * s2) + 'q' + (14 * s2) + ' 0 ' + (16 * s2) + ' ' + (6 * s2) + 'h' + (-16 * s2) + 'v' + (10 * s2) + 'h' + (-10 * s2) + 'l' + (6 * s2) + ' ' + (14 * s2) + 'h' + (-32 * s2) + 'l' + (6 * s2) + ' ' + (-14 * s2) + 'h' + (-10 * s2) + 'q' + (-14 * s2) + ' 0 ' + (-12 * s2) + ' ' + (-16 * s2) + 'Z', '#4A4A52', { w: 1.6 }) +
      ln('M' + (cx - 28 * s2) + ' ' + (cy - 8 * s2) + 'h' + (48 * s2), '#8A8A94', 1.4);
  }
  function hammer(x, y, rot, s2) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + s2 + ')">' + p('M-3 0h6v34h-6Z', '#6E4A28') + p('M-12 -8h24v10h-24Z', '#7A7A84') + hatch('M0 -8h12v10h-12Z') + '</g>'; }
  function sparks(cx, cy) { var o = ''; [[-18, -10], [-8, -20], [6, -22], [18, -12], [24, 0], [-24, 2]].forEach(function (q, i) { o += ln('M' + cx + ' ' + cy + 'l' + q[0] + ' ' + q[1], i % 2 ? F : F2, 1.6); }); return o + glow(cx, cy, 14, 'Y'); }
  var CARD6 = {
    esse: function () {
      var o = bg('klinge') + glow(80, 62, 44, 'R') + p('M40 96V58Q40 40 80 38Q120 40 120 58V96Z', '#3A2E26', { s: K }) + hatch('M80 38Q120 40 120 58V96H80Z') + p('M56 96V68Q56 58 80 58Q104 58 104 68V96Z', '#120B08');
      return o + flame(80, 88, 1.1) + flame(66, 92, 0.6) + flame(94, 92, 0.6) + p('M70 38V14h20v24', '#2A2420', { s: K }) + ln('M76 10q4 -6 8 0', B3, 1.2, ' opacity=".6"');
    },
    amboss: function () { return bg('klinge') + glow(80, 50, 34, 'Y') + anvil(80, 70, 1.2) + sparks(84, 52) + hammer(110, 28, 40, 0.9); },
    schmiedeklinge: function () { var o = bg('klinge') + glow(80, 46, 30, 'Y') + sword(36, 88, 124, 14, 4, S); [0.35, 0.5, 0.65].forEach(function (t) { var x = 36 + 88 * t, y = 88 - 74 * t; o += p('M' + (x - 3) + ' ' + y + 'l3 -5l3 5l-3 5Z', F, { w: 0.8 }); }); return o; },
    schmiedeschild: function () { return bg('klinge') + glow(80, 50, 36, 'Y') + shield(80, 52, 1.25, R) + ln('M66 40h28M66 64h28', F, 1.4, ' opacity=".8"') + p('M78 30l2 -4l2 4l-2 4Z', F, { w: 0.8 }); },
    meisterklinge: function () { var o = bg('klinge') + glow(80, 46, 44, 'Y') + sword(30, 92, 130, 10, 5, '#E9E4D6'); [0.3, 0.42, 0.54, 0.66].forEach(function (t) { var x = 30 + 100 * t, y = 92 - 82 * t; o += p('M' + (x - 3) + ' ' + y + 'l3 -5l3 5l-3 5Z', F, { w: 0.8 }); }); return o + star(124, 18, 7, 2.6, 4, F) + star(28, 26, 4, 1.6, 4, F); },
    runenpanzer: function () {
      var o = bg('klinge') + glow(80, 50, 40, 'Y') + p('M50 22Q80 12 110 22L116 44Q110 84 80 94Q50 84 44 44Z', '#7A7A84', { w: 1.8 }) + hatch('M80 14Q110 22 110 22L116 44Q110 84 80 94Z');
      o += ln('M50 40Q80 32 110 40M52 58Q80 50 108 58M58 76Q80 68 102 76', '#4A4A52', 1.6);
      return o + p('M76 40l4 -7l4 7l-4 7Z', F, { w: 0.8 }) + p('M76 58l4 -7l4 7l-4 7Z', F, { w: 0.8 }) + star(124, 20, 5, 2, 4, F);
    }
  };
  var CARD5 = {
    pfennig: function () {
      var o = bg('muenze') + glow(70, 48, 36, 'Y') + c(70, 50, 30, G, { w: 2 }) + c(70, 50, 24, 'none', { s: G2, w: 1.4 }) + hatch('M70 20A30 30 0 0 1 70 80Z') + klee(70, 46, 6, '#6FA84E');
      return o + die(122, 66, 20, 6, 14, B, K) + star(126, 26, 6, 2.4, 4, F) + star(30, 22, 4, 1.6, 4, F) + star(116, 90, 3.4, 1.4, 4, F);
    },
    fortunadolch: function () {
      var o = bg('muenze') + glow(96, 42, 30, 'Y') + ln('M20 82l30 -14M14 66l26 -10M30 96l26 -14', B3, 1.4, ' opacity=".6"');
      o += dagger(60, 74, 116, 32, S) + die(48, 80, 18, 5, -20, B, K);
      return o + star(124, 24, 6, 2.4, 4, F);
    },
    gluecksbringer: function () {
      var o = bg('muenze') + glow(80, 58, 42, 'Y') + c(80, 58, 34, 'none', { s: '#6FA84E', w: 1.4, x: ' opacity=".5" stroke-dasharray="4 4"' });
      o += ln('M58 4Q80 30 80 34Q80 30 102 4', R, 1.8) + p('M66 40Q80 30 94 40Q100 62 80 84Q60 62 66 40Z', '#E0A23A', { w: 1.6 }) + hatch('M80 32Q94 40 94 40Q100 62 80 84Z');
      return o + klee(80, 54, 6, '#5E9A3E') + star(36, 30, 4, 1.6, 4, F) + star(124, 70, 5, 2, 4, F) + star(118, 22, 3, 1.2, 4, F);
    },
    hufeisen: function () {
      var o = bg('licht') + glow(80, 46, 38, 'Y') + p('M0 100V84Q40 76 80 82T160 84V100Z', '#3A3424', { s: K });
      o += p('M52 24Q48 70 80 72Q112 70 108 24L96 24Q98 58 80 60Q62 58 64 24Z', '#9AA3AE', { w: 1.8 }) + hatch('M80 60Q98 58 96 24L108 24Q112 70 80 72Z');
      [[56, 34], [55, 48], [60, 60], [104, 34], [105, 48], [100, 60]].forEach(function (q) { o += c(q[0], q[1], 1.6, K, { w: 0 }); });
      return o + star(80, 14, 6, 2.4, 4, F) + star(40, 70, 4, 1.6, 4, F) + star(122, 72, 4, 1.6, 4, F) + ln('M70 88q10 -6 20 0', F, 1.4, ' opacity=".7"');
    }
  };
  var CARD4 = {
    schicksalsklinge: function () {
      var o = bg('klinge') + glow(82, 46, 34, 'R') + sword(30, 92, 128, 12, 4);
      [0, 1, 2, 3, 4, 5].forEach(function (i) { var t = 0.3 + i * 0.1, x = 30 + (128 - 30) * t, y = 92 + (12 - 92) * t; o += c(x + 3, y + 3, 1.5, K, { w: 0 }); });
      return o + die(42, 34, 22, 6, -14, B, R) + die(122, 70, 18, 3, 18, B, K);
    },
    knochenorakel: function () {
      var o = bg('licht') + glow(80, 56, 40, 'Y') + e(80, 76, 54, 12, '#5A4A30', { s: '#2A2116' }) + c(80, 56, 30, 'none', { s: F, w: 1.2, x: ' stroke-dasharray="3 3" opacity=".8"' });
      o += ln('M60 50l6 -8M96 42l6 8M74 34h12', F, 1.4, ' opacity=".7"');
      return o + die(60, 66, 18, 5, -20, '#E7DCC0', '#5A3A1E', '#9A8A6A') + die(96, 70, 16, 2, 24, '#E7DCC0', '#5A3A1E', '#9A8A6A') + die(80, 48, 15, 6, 8, '#F2EAD2', '#8E6D27', '#B8A787') + glow(80, 48, 16, 'Y');
    },
    wuerfelbecher: function () {
      var o = bg('muenze') + glow(96, 60, 30, 'Y');
      o += p('M22 40L64 26L76 64L40 80Z', '#6E4A28') + hatch('M50 34L64 26L76 64L58 72Z') + e(70, 46, 8, 20, '#2A1C10', { s: K, x: ' transform="rotate(-18 70 46)"' }) + ln('M28 48l40 -12M34 64l38 -12', '#8E6D27', 1.6);
      return o + die(98, 62, 20, 5, 16, B, K) + die(126, 76, 17, 2, -12, B, K) + coinFace(112, 90, 6, G) + coinFace(90, 92, 5, G);
    },
    gezinkt: function () {
      var o = bg('schatten') + glow(84, 50, 32, 'W');
      o += p('M18 100Q30 70 54 64Q76 60 92 70L96 82Q78 80 62 88Q46 96 40 100Z', '#2A2434', { s: '#4B3A6A' }) + p('M54 64Q66 54 80 58L86 66Q72 66 62 72Z', '#3A3248', { s: '#4B3A6A' });
      o += die(88, 46, 24, 6, -10, '#D8D0BC', '#1A1520', '#6A6274') + die(118, 64, 20, 1, 14, '#D8D0BC', R, '#6A6274');
      return o + c(118, 64, 3.2, '#5A5A64', { w: 0.8, s: K, x: ' opacity=".9"' }) + eye(40, 28, 6, W) + ln('M110 28q8 -6 16 0', W, 1.2, ' opacity=".6"');
    }
  };
  var CARD3 = {
    schwertbund: function () { return bg('klinge') + glow(80, 50, 36, 'R') + sword(44, 90, 116, 14, 3.5) + sword(116, 90, 44, 14, 3.5) + sword(80, 94, 80, 8, 4) + p('M60 58q20 10 40 0v10q-20 10 -40 0Z', R, { w: 1.2 }) + ln('M66 66l-6 14M94 66l6 14', R, 3); },
    lichterkette: function () {
      var o = bg('licht') + p('M8 70Q80 50 152 70', 'none', { s: F, w: 1.6, x: ' stroke-dasharray="2 4"' });
      [[24, 66], [52, 60], [80, 58], [108, 60], [136, 66]].forEach(function (q, i) { o += candle(q[0], q[1] + 22, 0.42 + (i === 2 ? 0.1 : 0)); });
      return o;
    },
    zinseszins: function () { return bg('muenze') + glow(110, 40, 30, 'Y') + coinStack(36, 92, 1, G) + coinStack(72, 92, 3, G) + coinStack(112, 92, 6, G) + p('M24 46L66 34L98 22L124 10l-2 8l10 -6l-10 -4l2 6', 'none', { s: F, w: 2.4 }); },
    fluesternetz: function () {
      var o = bg('schatten') + glow(80, 50, 30, 'W');
      for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; o += ln('M80 50L' + (80 + Math.cos(a) * 70).toFixed(1) + ' ' + (50 + Math.sin(a) * 46).toFixed(1), B3, 1); }
      [14, 26, 38].forEach(function (r) { var d = ''; for (var j = 0; j <= 8; j++) { var a = j * Math.PI / 4; d += (j ? 'L' : 'M') + (80 + Math.cos(a) * r * 1.5).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1); } o += ln(d, B3, 1); });
      return o + eye(80, 50, 9, W, true) + eye(30, 24, 5, W) + eye(132, 78, 5, W) + eye(128, 20, 4, W);
    },
    gemeinsam: function () {
      var o = bg('muenze') + e(80, 66, 56, 18, '#5A4030', { s: K, w: 1.4 }) + e(80, 64, 52, 15, '#6A4A34', { w: 1 }) + glow(80, 56, 26, 'Y');
      [['#B23A30', 42, 58], ['#D8B256', 66, 52], ['#6FA052', 94, 52], ['#5B6FC0', 118, 58]].forEach(function (q) { o += shield(q[1], q[2], 0.28, q[0]); });
      return o + coinFace(80, 70, 7, G);
    },
    tafellanze: function () { return bg('klinge') + glow(110, 30, 30, 'Y') + ln('M18 94L136 16', K, 6) + ln('M18 94L136 16', '#8A6A42', 3.5) + p('M136 16l12 -10l-4 14Z', S, { w: 1.2 }) + p('M112 32l-4 -24l26 6l-10 6l10 6Z', '#B23A30', { w: 1 }) + ln('M110 14l20 4M109 20l18 4', '#D8B256', 2) + p('M30 86l14 -10l4 6l-14 10Z', '#5A4030', { w: 1 }); },
    prozession: function () {
      var o = bg('licht') + p('M0 86Q80 70 160 84V100H0Z', '#2A2116', { s: K, w: 1 });
      [[30, 82, 1], [62, 78, 0.95], [94, 76, 0.9], [126, 76, 0.85]].forEach(function (q) { var x = q[0], y = q[1], s = q[2]; o += p('M' + (x - 9 * s) + ' ' + y + 'q0 -26 9 -30q9 4 9 30Z', '#3A3040', { s: K, w: 1.2 }) + glow(x + 9 * s, y - 24 * s, 9, 'Y') + ln('M' + (x + 6 * s) + ' ' + (y - 14 * s) + 'v-8', B, 2) + c(x + 6 * s, y - 24 * s, 2, F, { w: 0 }); });
      return o + p('M8 92q20 -4 40 0', 'none', { s: '#6FA052', w: 2 }) + p('M70 90q18 -4 34 0', 'none', { s: '#6FA052', w: 2 });
    },
    doppelagent: function () {
      var o = bg('schatten') + glow(80, 50, 34, 'V');
      o += p('M80 14Q52 16 50 46Q52 80 80 86Z', B, { w: 1.4 }) + p('M80 14Q108 16 110 46Q108 80 80 86Z', '#1A1520', { s: K, w: 1.4 });
      o += p('M60 40q6 -5 12 0q-6 4 -12 0Z', K, { w: 0.8 }) + p('M88 40q6 -5 12 0q-6 4 -12 0Z', '#E4D2FF', { w: 0.8 }) + p('M66 64q6 6 14 2', 'none', { s: K, w: 1.4 }) + p('M80 66q8 -4 14 -10', 'none', { s: '#E4D2FF', w: 1.4 });
      return o + ln('M80 14V86', K, 1.4);
    },
    schleifstein: function () {
      var o = bg('klinge') + c(66, 60, 28, '#7A7480', { s: K, w: 1.6 }) + c(66, 60, 22, 'none', { s: '#5A5460', w: 1 }) + c(66, 60, 4, '#3A3440', { w: 1 }) + hatch('M66 32a28 28 0 0 1 0 56Z') + p('M38 92h56v6H38Z', '#5A4030', { w: 1 });
      o += sword(140, 30, 90, 36, 3.2, S);
      for (var i = 0; i < 7; i++) { var a = -0.9 + i * 0.25; o += ln('M92 36L' + (92 + Math.cos(a) * (16 + i * 2)).toFixed(1) + ' ' + (36 + Math.sin(a) * (16 + i * 2)).toFixed(1), F, 1.4); }
      return o + glow(92, 36, 12, 'Y');
    },
    weihrauch: function () {
      var o = bg('licht') + ln('M80 0V30M70 0l10 30M90 0l-10 30', '#8E6D27', 1.4) + p('M62 46q0 -16 18 -16q18 0 18 16q0 14 -18 18q-18 -4 -18 -18Z', G, { w: 1.4 }) + hatch('M80 30q18 0 18 16q0 14 -18 18Z') + ln('M62 46h36', G2, 1.4);
      [[70, 40], [82, 40], [94, 40]].forEach(function (q) { o += c(q[0], q[1] + 4, 1.4, F2, { w: 0 }); });
      return o + p('M84 64q-12 8 0 16t0 18M70 66q-10 6 -2 14M98 66q10 8 2 18', 'none', { s: '#D9D0BC', w: 1.6, x: ' stroke-opacity=".7"' }) + glow(80, 50, 30, 'Y');
    },
    schuldschein: function () { return bg('muenze') + scroll(38, 28, 84, 46, true) + ln('M50 40h50M50 48h42M50 56h46', '#6B4A2E', 1.4) + c(110, 64, 7, R) + star(110, 64, 4.5, 2, 5, '#FFC9BE') + ln('M118 18L96 60', K, 2.6) + p('M118 18q10 -8 14 -2q-6 4 -14 2Z', B, { w: 1 }); },
    hinterhalt: function () {
      var o = bg('schatten') + p('M0 100V60q20 -16 40 -6q14 -14 30 -4q16 -10 30 0q18 -12 30 0q16 -8 30 4V100Z', '#0F1A1A', { s: K, w: 1.2 });
      o += c(36, 66, 2.4, '#CFFFF6', { w: 0 }) + c(44, 66, 2.4, '#CFFFF6', { w: 0 }) + c(116, 70, 2, '#CFFFF6', { w: 0 }) + c(123, 70, 2, '#CFFFF6', { w: 0 });
      return o + dagger(80, 84, 104, 18, S) + glow(104, 18, 14, 'W');
    },
    schmiede: function () {
      var o = bg('klinge') + glow(80, 80, 44, 'R') + p('M40 70h80l-10 12H50Z', '#3A3440', { s: K, w: 1.6 }) + p('M58 82h44v14H58Z', '#2A2430', { w: 1.2 }) + p('M30 60h100v10H30Z', '#5A5460', { w: 1.4 }) + hatch('M80 60h50v10H80Z');
      o += ln('M96 54L126 18', '#6A4A2A', 4) + p('M118 10l18 14l-8 10l-18 -14Z', '#7A7480', { w: 1.4 });
      for (var i = 0; i < 6; i++) o += c(70 + i * 7 - 10, 50 - (i % 3) * 8, 1.5, F, { w: 0 });
      return o;
    },
    glockenturm: function () { return bg('licht') + glow(80, 46, 36, 'Y') + p('M50 100V30l30 -22l30 22V100Z', '#3A3040', { s: K, w: 1.6 }) + hatch('M80 8l30 22V100H80Z') + p('M60 36h40v34H60Z', '#120F17', { w: 1.2 }) + bell(80, 56, G) + ln('M50 100V30M110 100V30', K, 1.6) + p('M40 26q-10 -4 -16 4M120 26q10 -4 16 4', 'none', { s: F, w: 1.4 }); },
    wechselstube: function () { return bg('muenze') + p('M10 82h140v18H10Z', '#5A4030', { w: 1.2 }) + hatch('M80 82h70v18H80Z') + scales(80, 46, G) + coinStack(46, 74, 2, G) + coinStack(114, 72, 2, S) + glow(80, 30, 24, 'Y'); },
    diebesgilde: function () { return bg('schatten') + p('M44 100V22q36 -16 72 0V100Z', '#3A2A1A', { s: K, w: 1.6 }) + hatch('M80 14q18 0 36 8V100H80Z') + ln('M62 22V100M98 22V100', '#2A1A10', 1.2) + c(80, 46, 16, '#1A1520', { s: B3, w: 1.4 }) + eye(80, 46, 12, W, true) + c(104, 66, 3, G, { w: 1 }) + ln('M104 69v8h4', G, 1.6); },
    excalibur: function () { return bg('teal') + glow(80, 30, 42, 'W') + sword(80, 70, 80, 2, 5, S) + hand(70, 64, 1.1, '#CFE6DE') + ln('M0 82q15-8 30 0t30 0t30 0t30 0t30 0t30 0', W, 2.5) + ln('M0 92q15-8 30 0t30 0t30 0t30 0t30 0t30 0', '#3E6E92', 2.5) + star(80, 8, 6, 2, 4, '#FFFFFF'); },
    gral: function () { var o = bg('licht') + glow(80, 46, 44, 'Y'); for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; o += ln('M' + (80 + Math.cos(a) * 30).toFixed(1) + ' ' + (44 + Math.sin(a) * 30).toFixed(1) + 'L' + (80 + Math.cos(a) * 46).toFixed(1) + ' ' + (44 + Math.sin(a) * 46).toFixed(1), F, i % 2 ? 1.2 : 2); } return o + chalice(80, 52, G) + c(80, 32, 4, '#FFF3C4', { w: 0 }); },
    merlin: function () {
      var o = bg('violet') + e(80, 50, 30, 40, '#8E6D27', { s: K, w: 1.8 }) + e(80, 50, 25, 35, '#0F0C1E', { s: G2, w: 1.2 }) + glow(80, 50, 22, 'V');
      [[72, 36], [90, 44], [76, 62], [86, 30], [70, 52]].forEach(function (q, i) { o += star(q[0], q[1], i ? 2.6 : 4, 1, 4, '#E4D2FF'); });
      return o + p('M66 92h28l-4 -8h-20Z', '#8E6D27', { w: 1.2 }) + ln('M40 20l-8 -6M120 20l8 -6M40 80l-8 6M120 80l8 6', G2, 1.6);
    },
    avalon: function () {
      var o = bg('teal') + glow(80, 40, 40, 'Y') + p('M10 78Q80 50 150 78Q80 90 10 78Z', '#2A3A2A', { s: K, w: 1.2 }) + p('M78 66V40', '#4A3420', { s: K, w: 3 }) + c(80, 34, 16, '#3E6A3A', { s: K, w: 1.2 });
      [[72, 30], [86, 28], [78, 40], [90, 38]].forEach(function (q) { o += c(q[0], q[1], 2.4, '#C9B036', { w: 0.6 }); });
      return o + coinFace(48, 74, 5, G) + coinFace(112, 74, 5, G) + fog(84, .35);
    }
  };
  Object.keys(CARD2).forEach(function (k) { CARD[k] = CARD2[k]; });
  Object.keys(CARD3).forEach(function (k) { CARD[k] = CARD3[k]; });
  Object.keys(CARD4).forEach(function (k) { CARD[k] = CARD4[k]; });
  Object.keys(CARD5).forEach(function (k) { CARD[k] = CARD5[k]; });
  Object.keys(CARD6).forEach(function (k) { CARD[k] = CARD6[k]; });
  function uhrArt() {
    var o = bg('violet') + glow(80, 52, 46, 'V') + p('M66 10h28l-4 8h-20Z', '#4A3E30') + c(80, 8, 4, '#8E6D27') + c(80, 52, 38, '#7A6440') + c(80, 52, 33, '#120E19', { s: '#3A2E44' });
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, x1 = 80 + Math.sin(a) * 30, y1 = 52 - Math.cos(a) * 30, x2 = 80 + Math.sin(a) * (i % 3 ? 26 : 23), y2 = 52 - Math.cos(a) * (i % 3 ? 26 : 23); o += ln('M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1), '#8A7C63', i % 3 ? 1 : 2); }
    o += p('M74 26a6 6 0 1 1 12 0v3h-2v2h-8v-2h-2Z', B, { w: 1 }) + c(77.6, 25.4, 1.6, K, { w: 0 }) + c(82.4, 25.4, 1.6, K, { w: 0 });
    o += p('M80 30L83 52H77Z', B, { w: 1 }) + p('M80 52L98 44L97 47Z', B2, { w: 1 }) + c(80, 52, 4, V) + glow(80, 52, 10, 'V');
    o += ln('M112 30l8 -6l6 4M116 64l12 4M44 30l-8 -6l-6 4M44 66l-12 4', '#4B3A6A', 2) + ln('M58 80q22 12 44 0', '#3A2E44', 1.4);
    return o + p('M20 92l10 -8l6 4l10 -10', 'none', { s: V, w: 1.4, x: ' opacity=".6"' }) + p('M140 92l-10 -8l-6 4l-10 -10', 'none', { s: V, w: 1.4, x: ' opacity=".6"' });
  }
  /* ---------- Eigene Schattenkarten der Bösewichte (160×100) ---------- */
  function tree(x, h, col) { return p('M' + (x - 4) + ' 100V' + (100 - h) + 'q4 -6 8 0V100Z', col || '#0F1A1A', { s: K, w: 1 }) + ln('M' + x + ' ' + (108 - h) + 'l-9 -8M' + x + ' ' + (118 - h) + 'l9 -7', col || '#0F1A1A', 2.4); }
  function fog(y, op) { return p('M0 ' + y + 'Q30 ' + (y - 8) + ' 60 ' + y + 'T120 ' + y + 'T180 ' + y + 'V' + (y + 12) + 'H0Z', '#E4D2FF', { s: 'none', w: 0, x: ' fill-opacity="' + op + '"' }); }
  function hand(x, y, s, col) { // offene Hand, Finger nach oben
    s = s || 1; col = col || B;
    var d = 'M' + x + ' ' + (y + 14 * s) + 'v' + (-10 * s) + 'l' + (-3 * s) + ' ' + (-10 * s) + 'q1 -2 3 0l' + (3 * s) + ' ' + (7 * s) + 'v' + (-11 * s) + 'q2 -2 4 0v' + (11 * s) + 'v' + (-12 * s) + 'q2 -2 4 0v' + (12 * s) + 'v' + (-10 * s) + 'q2 -2 4 0v' + (11 * s) + 'v' + (-7 * s) + 'q2 -2 4 0v' + (14 * s) + 'q0 ' + (8 * s) + ' ' + (-8 * s) + ' ' + (10 * s) + 'Z';
    return p(d, col, { w: 1.2 });
  }
  function mushroom(x, y, s) { return p('M' + (x - 1.6 * s) + ' ' + y + 'v' + (-6 * s) + 'h' + (3.2 * s) + 'v' + (6 * s) + 'Z', B2, { w: 0.8 }) + p('M' + (x - 6 * s) + ' ' + (y - 5 * s) + 'q' + (6 * s) + ' ' + (-9 * s) + ' ' + (12 * s) + ' 0Z', R, { w: 0.9 }) + c(x - 2 * s, y - 7 * s, 0.9 * s, B, { w: 0 }) + c(x + 2.2 * s, y - 6.4 * s, 0.8 * s, B, { w: 0 }); }
  function skull(x, y, s, col) { return p('M' + (x - 6 * s) + ' ' + (y + 1 * s) + 'a' + (6 * s) + ' ' + (6 * s) + ' 0 1 1 ' + (12 * s) + ' 0v' + (3 * s) + 'h' + (-2 * s) + 'v' + (2 * s) + 'h' + (-8 * s) + 'v' + (-2 * s) + 'h' + (-2 * s) + 'Z', col || B, { w: 1 }) + c(x - 2.4 * s, y + 0.4 * s, 1.6 * s, K, { w: 0 }) + c(x + 2.4 * s, y + 0.4 * s, 1.6 * s, K, { w: 0 }); }
  function crown(x, y, s, col) { return p('M' + (x - 14 * s) + ' ' + y + 'l' + (-2 * s) + ' ' + (-14 * s) + 'l' + (8 * s) + ' ' + (7 * s) + 'l' + (8 * s) + ' ' + (-11 * s) + 'l' + (8 * s) + ' ' + (11 * s) + 'l' + (8 * s) + ' ' + (-7 * s) + 'l' + (-2 * s) + ' ' + (14 * s) + 'Z', col || G, { w: 1.4 }) + hatch('M' + x + ' ' + y + 'V' + (y - 18 * s) + 'l' + (8 * s) + ' ' + (11 * s) + 'l' + (8 * s) + ' ' + (-7 * s) + 'l' + (-2 * s) + ' ' + (14 * s) + 'Z'); }
  function wave(y, col, op) { return p('M0 ' + y + 'q10 -6 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0V100H0Z', col, { s: K, w: 1.2, x: op ? ' fill-opacity="' + op + '"' : '' }); }
  function glatKopf(tx, ty, sc) {
    var hd = p('M70 64Q66 44 46 40Q28 38 12 46Q22 50 30 52Q30 54 30 56Q20 60 14 68Q30 72 46 68Q62 70 70 64Z', '#B88E4A', { w: 1.6 }) + hatch('M46 40Q66 44 70 64Q62 70 46 68Z') +
      p('M30 52Q22 56 30 56Q40 58 50 56Q38 54 30 52Z', '#5A1018', { w: 1 }) + p('M14 47l3 4l2-3l3 4l2-3l3 4M15 67l3-4l2 3l3-4l2 3l3-4', B, { w: 0.6 }) +
      glow(48, 47, 7, 'Y') + eye(48, 47, 5, F, true) + p('M66 44l6 -10l2 12ZM60 42l2 -12l5 10Z', '#8A6A3A', { w: 1 });
    return '<g transform="translate(' + tx + ' ' + ty + ') scale(' + sc + ')">' + hd + '</g>';
  }
  var WA = {
    /* Morgana */
    irrlichter: function () {
      var o = bg('teal') + tree(6, 80) + tree(20, 66, '#132222') + tree(150, 84) + tree(136, 60, '#132222');
      o += p('M46 100Q60 82 78 76T104 58T124 42', 'none', { s: B3, w: 7, x: ' stroke-opacity=".3"' });
      [[72, 70, 5], [92, 58, 4.4], [110, 47, 3.8], [124, 36, 3.2]].forEach(function (q) { o += glow(q[0], q[1], q[2] * 4.5, 'T') + c(q[0], q[1], q[2], '#CFFFF6', { s: T, w: 1 }); });
      return o + p('M50 100V88q0 -7 6 -7q6 0 6 7V100Z', K) + c(56, 77, 4.5, K) + ln('M61 86l9 -7', K, 2.4) + fog(90, .3);
    },
    hexenkreis: function () {
      var o = bg('green') + e(80, 74, 56, 16, '#16200F', { s: K, w: 1.2 }) + glow(80, 66, 34, 'V');
      for (var i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2, x = 80 + Math.cos(a) * 48, y = 74 + Math.sin(a) * 13; o += mushroom(x, y, 1 + (Math.sin(a) + 1) * 0.25); }
      o += star(80, 52, 8, 3, 5, '#E4D2FF') + c(66, 40, 1.4, '#E4D2FF', { w: 0 }) + c(96, 34, 1.2, '#E4D2FF', { w: 0 }) + c(108, 48, 1, '#E4D2FF', { w: 0 });
      return o + tree(10, 70, '#101810') + tree(152, 76, '#101810');
    },
    nebel: function () {
      var o = bg('violet') + p('M0 70Q30 44 62 62T120 52T160 58V100H0Z', '#1D1428', { s: K, w: 1 }) + p('M0 82Q40 62 80 78T160 70V100H0Z', '#150F1C', { s: K, w: 1 });
      o += glow(108, 58, 14, 'Y') + p('M104 56h8v8h-8Z', '#E8C468', { w: 1 }) + ln('M108 56v-6', K, 1.4);
      return o + fog(44, .25) + fog(58, .35) + fog(72, .45) + fog(86, .55);
    },
    /* Äbtissin */
    kerzen: function () {
      var o = bg('yellow') + p('M28 74h104v26H28Z', B2) + hatch('M80 74h52v26H80Z') + ln('M28 80h104', B3, 1.2);
      [44, 62, 80, 98, 116].forEach(function (x, i) { var h = [18, 26, 30, 24, 16][i]; o += p('M' + (x - 4) + ' 74v' + (-h) + 'h8v' + h + 'Z', B, { w: 1.2 }) + ln('M' + x + ' ' + (74 - h) + 'v-3', K, 1.4) + p('M' + x + ' ' + (70 - h) + 'q-5 -8 0 -14t0 -14', 'none', { s: '#8A7C63', w: 1.6, x: ' stroke-opacity=".7"' }); });
      return o + eye(80, 20, 13, V, true);
    },
    schweigen: function () {
      var o = bg('plum') + p('M44 100Q44 30 80 22Q116 30 116 100Z', '#2A2030', { s: K, w: 1.6 }) + p('M56 100Q56 44 80 38Q104 44 104 100Z', B, { w: 1.4 }) + hatch('M80 38Q104 44 104 100H80Z');
      o += c(70, 58, 2.6, K, { w: 0 }) + c(90, 58, 2.6, K, { w: 0 }) + ln('M66 76h28', R, 1.6);
      for (var i = 0; i < 6; i++) o += ln('M' + (68 + i * 5) + ' 72l3 8', R, 1.3);
      return o + candle(26, 96, 0.6) + candle(134, 96, 0.6);
    },
    kommunion: function () {
      var o = bg('blood') + glow(80, 44, 34, 'R') + chalice(80, 52, G) + e(80, 32, 18, 3.4, '#8E1A16', { w: 0 });
      [[62, 32], [98, 32], [80, 26]].forEach(function (q) { o += eye(q[0], q[1], 6, R, true); });
      return o + p('M20 0Q30 40 18 100H0V0Z', '#2A1A22', { s: K, w: 1 }) + p('M140 0Q130 40 142 100H160V0Z', '#2A1A22', { s: K, w: 1 });
    },
    /* Glatisant */
    zehnt: function () {
      var o = bg('orange') + glow(70, 50, 44, 'Y') + p('M150 100Q138 70 124 56Q112 46 98 50L104 66Q116 66 124 76Q132 88 132 100Z', '#C9A25E', { w: 1.4 }) + hatch('M124 56Q138 70 150 100H140Q134 84 124 76Z');
      [[132, 90, 3], [122, 72, 2.6], [140, 96, 2.4]].forEach(function (q) { o += e(q[0], q[1], q[2], q[2] * 0.8, 'none', { s: '#5A3A1E', w: 1.1 }) + c(q[0], q[1], q[2] * 0.35, '#5A3A1E', { w: 0 }); });
      o += glatKopf(30, 14, 1.15);
      [[16, 34, 6], [8, 52, 5], [22, 70, 5.5], [44, 86, 5]].forEach(function (q) { o += coinFace(q[0], q[1], q[2], G); });
      return o + ln('M22 40l14 12M14 56l18 4M28 70l14 -6', F, 1.2, ' stroke-dasharray="2 3"');
    },
    hort: function () {
      var o = bg('orange') + glow(70, 36, 40, 'Y') + coinStack(22, 100, 2, G) + coinStack(56, 102, 1, G) + coinStack(136, 100, 3, G);
      o += p('M104 100Q96 76 112 60Q126 46 116 34L100 40Q108 52 96 62Q82 76 88 100Z', '#C9A25E', { w: 1.5 }) + hatch('M112 60Q126 46 116 34L108 37Q114 50 104 62Q92 78 98 100H104Q96 76 112 60Z');
      [[100, 86, 3], [104, 70, 2.8], [114, 52, 2.4], [92, 96, 2.2]].forEach(function (q) { o += e(q[0], q[1], q[2], q[2] * 0.8, 'none', { s: '#5A3A1E', w: 1.1 }) + c(q[0], q[1], q[2] * 0.35, '#5A3A1E', { w: 0 }); });
      o += glatKopf(26, -22, 1.25);
      return o + ln('M30 30q-8 -4 -10 -12M24 44q-10 0 -14 -6', F, 1.1, ' opacity=".8"');
    },
    goldfieber: function () {
      var o = bg('yellow') + glow(80, 50, 40, 'R') + coinStack(80, 70, 3, G);
      o += hand(44, 54, 1.4) + hand(104, 54, 1.4);
      o += p('M60 30q2 6 0 8q-2 -2 0 -8Z', R, { w: 0.8 }) + p('M98 26q2 6 0 8q-2 -2 0 -8Z', R, { w: 0.8 }) + p('M82 18q2 6 0 8q-2 -2 0 -8Z', R, { w: 0.8 });
      return o + ln('M20 20l8 8M140 22l-8 8M18 80l10 -4M142 82l-10 -4', F, 1.6, ' stroke-opacity=".7"');
    },
    /* König Marke */
    entern: function () {
      var o = bg('blue') + wave(84, '#18233F') + p('M96 6h4v60h-4Z', '#3A2A1A') + p('M100 10Q140 18 150 40Q130 44 100 52Z', '#120F14', { s: K, w: 1.4 }) + crown(122, 36, 0.62, '#4E7A68');
      o += p('M0 70h92v8H0Z', '#5A3A22', { w: 1.2 }) + ln('M0 74h92', '#3A2414', 1) + p('M12 70v-14h20v14Z', '#6A4A2A', { w: 1.2 }) + ln('M12 63h20M22 56v14', '#3A2414', 1);
      o += ln('M56 70Q62 40 84 26', B2, 1.6) + p('M84 26l6 -6M84 26l7 2M84 26l2 -8', 'none', { s: S, w: 2.6 });
      return o;
    },
    flagge: function () {
      var o = bg('blue') + c(124, 24, 10, '#E5E9F0', { s: K, w: 1.2 }) + glow(124, 24, 22, 'W') + wave(72, '#18233F') + wave(84, '#101A30');
      o += p('M24 80h76l-10 12h-58Z', '#2A1E16', { w: 1.2 }) + ln('M62 80V8', K, 3.6) + ln('M62 80V8', '#3A2A1A', 2) + ln('M40 14h44', '#3A2A1A', 2);
      o += p('M42 16Q62 12 82 16Q86 40 82 66Q62 70 42 66Q38 40 42 16Z', '#0B090E', { s: '#2E3A40', w: 1.2 }) + ln('M42 36q20 4 40 0M42 52q20 4 40 0', '#1E262C', 1) + crown(62, 32, 0.5, '#4E7A68');
      return o;
    },
    ertrunkene: function () {
      var o = bg('blue') + p('M0 0h160v26H0Z', '#4A3420', { w: 1.2 }) + ln('M0 13h160M40 0v26M80 0v26M120 0v26', '#2A1A10', 1.2) + p('M30 26h8v74h-8ZM122 26h8v74h-8Z', '#3A2818', { w: 1 });
      o += wave(46, '#18304A', .9) + glow(80, 70, 30, 'T');
      o += hand(56, 66, 1.1, '#BFD8D0') + hand(80, 58, 1.3, '#CFE6DE') + hand(102, 70, 1, '#BFD8D0');
      return o;
    },
    /* Kettenritter */
    enthauptung: function () {
      var o = bg('green') + glow(96, 40, 34, 'G') + p('M44 78h60v18H44Z', '#5A3A22', { w: 1.4 }) + hatch('M74 78h30v18H74Z') + e(74, 78, 30, 5, '#7A5A3A', { w: 1.2 });
      o += ln('M50 94L118 14', '#4A3420', 4.2) + ln('M50 94L118 14', '#6A4A2A', 2.2);
      o += p('M108 8Q132 10 138 34Q124 30 114 26Z', '#9FD08A', { s: K, w: 1.4 }) + p('M108 8L114 26L104 20Z', '#6FAE55', { w: 1 });
      return o + chainLink(22, 86) + chainLink(138, 88);
    },
    guertel: function () {
      var o = bg('green') + p('M0 80h160v20H0Z', '#3A3A34', { w: 1 }) + ln('M0 88h160M40 80v20M100 80v20', '#22221E', 1);
      o += p('M30 60Q80 40 130 60Q80 52 30 66Z', '#5E8C4A', { s: K, w: 1.4 }) + p('M30 66Q80 76 130 60Q80 82 30 72Z', '#4A7038', { s: K, w: 1.4 });
      o += p('M74 56h12v14h-12Z', G, { w: 1.2 }) + p('M78 70l-6 16h6l2 -8l2 8h6l-6 -16Z', '#5E8C4A', { w: 1.1 });
      return o + glow(80, 62, 30, 'G') + c(80, 63, 2.4, F, { w: 0 });
    },
    kopf: function () {
      var o = bg('green') + glow(80, 52, 32, 'G');
      o += p('M68 0h24v14q-2 7 -12 7q-10 0 -12 -7Z', '#7A8088', { s: K, w: 1.4 }) + hatch('M80 0h12v14q-2 7 -12 7Z') + ln('M70 8h20', '#4A5058', 1);
      o += ln('M73 20q-3 8 -1 14M80 21v12M87 20q3 8 1 14', '#2A3A22', 2.2);
      o += p('M62 56q0 -24 18 -26q18 2 18 26q0 10 -6 16q-6 8 -12 8q-6 0 -12 -8q-6 -6 -6 -16Z', '#5E8C4A', { s: K, w: 1.6 }) + hatch('M80 30q18 2 18 26q0 10 -6 16q-6 8 -12 8Z');
      o += p('M66 64q14 20 28 0q-2 18 -14 24q-12 -6 -14 -24Z', '#33502A', { s: K, w: 1.2 });
      o += c(72, 50, 2.2, '#E8FFD8', { w: 0 }) + c(88, 50, 2.2, '#E8FFD8', { w: 0 }) + glow(72, 50, 6, 'G') + glow(88, 50, 6, 'G') + p('M72 62q8 5 16 0', 'none', { s: K, w: 1.4 });
      o += p('M74 88q0 6 -2 10M86 88q1 5 3 8', 'none', { s: '#6FAE55', w: 2 });
      return o + chainLink(26, 74) + chainLink(134, 74);
    },
    /* Der Weiße Drache */
    einsturz: function () {
      var o = bg('ash') + p('M14 0v70h8V0ZM138 0v70h8V0Z', '#5A4030', { w: 1.2 }) + p('M8 4h146v8H8Z', '#5A4030', { w: 1.2 });
      o += p('M0 70h160v30H0Z', '#241C1A', { w: 1 }) + p('M40 70l14 10l-6 8l18 12M96 70l-10 12l12 6l-8 12', 'none', { s: '#0B0808', w: 3 });
      [[50, 30, 6], [80, 44, 8], [108, 24, 5], [70, 18, 4]].forEach(function (q) { o += p('M' + (q[0] - q[2]) + ' ' + q[1] + 'l' + q[2] + ' ' + (-q[2]) + 'l' + q[2] + ' ' + q[2] * 0.6 + 'l' + (-q[2] * 0.4) + ' ' + q[2] + 'Z', '#6A5A4C', { w: 1 }); });
      return o + p('M60 100q4 -14 10 -16q-2 8 4 8q2 -10 8 -12q-2 8 4 10q4 -8 10 -8q-4 8 -2 18Z', B3, { w: 1.2 });
    },
    witterung: function () {
      var o = bg('red') + e(80, 46, 44, 30, '#0B0708', { s: '#2A1414', w: 2 });
      o += c(68, 42, 5, '#FF5A3A', { s: K, w: 1 }) + c(92, 42, 5, '#FF5A3A', { s: K, w: 1 }) + glow(68, 42, 10, 'R') + glow(92, 42, 10, 'R') + c(68, 42, 1.4, K, { w: 0 }) + c(92, 42, 1.4, K, { w: 0 });
      [[30, 90], [46, 84], [62, 88], [78, 82]].forEach(function (q, i) { o += p('M' + q[0] + ' ' + (q[1] - 4) + 'q3 4 0 6q-3 -2 0 -6Z', R, { w: 0.8 }); });
      return o + ln('M44 70q36 10 72 0', '#2A1414', 1.4);
    },
    stollen: function () {
      var o = bg('ash') + p('M0 0h160v34H0Z', '#1E2A1C', { s: 'none', w: 0 }) + tree(30, 30, '#1A2A18') + tower(118, 23, 0.5, B2) + ln('M0 34h160', '#5A4A3C', 2);
      o += p('M0 34h160v66H0Z', '#2A201C', { s: 'none', w: 0 }) + p('M10 78Q50 60 90 74T160 66V90Q110 96 90 88T10 94Z', '#0B0808', { s: '#3A2A22', w: 1.4 });
      for (var i = 0; i < 4; i++) o += ln('M' + (40 + i * 22) + ' ' + (70 + (i % 2) * 6) + 'l4 8M' + (44 + i * 22) + ' ' + (69 + (i % 2) * 6) + 'l4 8', '#5A4A3C', 1.2);
      return o + c(132, 78, 2.6, F, { w: 0 }) + c(140, 78, 2.6, F, { w: 0 }) + glow(136, 78, 10, 'Y');
    },
    /* Pellam, der Aschekönig */
    sternenfall: function () {
      var o = bg('violet') + p('M0 84Q40 74 80 80T160 76V100H0Z', '#151018', { s: K, w: 1 }) + crown(80, 84, 0.9, '#5A5560');
      [[30, 10, 52, 40], [70, 4, 86, 30], [116, 8, 132, 42], [140, 20, 150, 36], [10, 30, 22, 46]].forEach(function (q) { o += ln('M' + q[0] + ' ' + q[1] + 'L' + q[2] + ' ' + q[3], '#E4D2FF', 1.4, ' stroke-opacity=".6"') + glow(q[2], q[3], 7, 'V') + star(q[2], q[3], 4, 1.5, 4, '#FFFFFF'); });
      return o;
    },
    krone: function () {
      var o = bg('ash') + glow(80, 44, 34, 'Y') + p('M54 66h52l6 10H48Z', '#5A1E1A', { w: 1.2 }) + crown(80, 62, 1.3, '#8A8590');
      [[64, 40], [80, 32], [96, 40], [72, 52], [90, 50]].forEach(function (q) { o += c(q[0], q[1], 1.6, F2, { w: 0 }); });
      o += p('M14 100V78q0 -8 8 -8q8 0 8 8V100Z', '#3A3438', { s: K, w: 1 }) + c(22, 66, 5, '#3A3438') + p('M130 100V78q0 -8 8 -8q8 0 8 8V100Z', '#3A3438', { s: K, w: 1 }) + c(138, 66, 5, '#3A3438');
      return o;
    },
    tafelrunde: function () {
      var o = bg('ash') + e(80, 66, 54, 18, '#4A3422', { s: K, w: 1.6 }) + e(80, 64, 50, 15, '#5A4030', { w: 1 });
      [[34, 54], [56, 46], [104, 46], [126, 54], [80, 44]].forEach(function (q, i) { if (i === 4) { o += p('M' + (q[0] - 7) + ' ' + q[1] + 'v-18h14v18', 'none', { s: '#6A5A4C', w: 2 }); return; } o += p('M' + (q[0] - 7) + ' ' + q[1] + 'q0 -14 7 -16q7 2 7 16Z', '#8A8590', { s: K, w: 1.2 }) + c(q[0], q[1] - 18, 4.4, '#9A949E', { w: 1 }); });
      return o + ln('M26 84h108', '#2A201C', 2) + c(60, 24, 1.2, F2, { w: 0 }) + c(112, 18, 1, F2, { w: 0 });
    },
    /* Mordred */
    zwietracht: function () {
      var o = bg('blood') + shield(42, 60, 0.7, R) + shield(118, 60, 0.7, '#3A5A8A');
      o += dagger(60, 84, 100, 34, S) + dagger(100, 84, 60, 34, S);
      return o + p('M66 18q14 -8 28 0q-14 10 -28 0Z', '#C2463A', { w: 1.2 }) + ln('M66 18h28', K, 1) + ln('M98 14q8 -2 14 2M98 20q8 2 14 0', B3, 1, ' stroke-opacity=".7"');
    },
    thron: function () {
      var o = bg('plum') + p('M30 92h100v8H30Z', '#3A3040', { w: 1.2 }) + p('M52 92V30q0 -12 28 -18q28 6 28 18V92Z', '#4A4050', { s: K, w: 1.6 }) + hatch('M80 12q28 6 28 18V92H80Z');
      o += p('M60 64h40v28H60Z', '#5A1E1A', { w: 1.2 }) + crown(80, 62, 0.6, G);
      return o + p('M150 40Q120 46 104 54l-2 4l6 2l4 -4l6 2l2 -6Q132 50 160 50Z', '#1A1420', { s: K, w: 1.2 }) + glow(80, 52, 20, 'Y');
    },
    eid: function () {
      var o = bg('red') + glow(80, 56, 30, 'R') + c(80, 66, 18, '#8E6D27', { s: K, w: 1.6 }) + c(80, 66, 12, '#3A1E10', { w: 1 }) + ln('M76 52l4 8l-4 6l6 8', K, 1.6);
      o += sword(30, 30, 76, 46, 4, S) + p('M90 50l40 18l-4 4l-38 -16Z', S, { w: 1.2 });
      return o + ln('M80 46l4 -4M84 48l6 -2M78 44l-2 -6', F, 1.4);
    }
  };
  function ruheArt() {
    return bg('yellow') + glow(80, 70, 52, 'Y') + c(80, 74, 22, F, { s: G2, w: 1.4 }) + ln('M48 74h64', G2, 1.2) +
      p('M0 100V78Q24 66 46 74T92 70Q120 62 160 76V100Z', '#2A2116', { s: K }) + p('M0 100V88Q34 80 70 88T160 86V100Z', '#1A1520', { s: K }) +
      ln('M34 34q5 -5 10 0q5 -5 10 0M104 26q4 -4 8 0q4 -4 8 0M122 44q3 -3 6 0q3 -3 6 0', B2, 1.6);
  }
  /* Zwischenspiel: Lagerfeuer der Wacht unter den Sternen, hinten die Türme von Camelot */
  function aktArt() {
    var o = bg('blue') + glow(80, 30, 60, 'V');
    [[18, 14, 1.6], [40, 8, 1.1], [62, 18, 1.3], [104, 10, 1.5], [128, 20, 1.1], [148, 9, 1.4], [30, 30, 0.9], [118, 34, 0.9]].forEach(function (q) { o += star(q[0], q[1], q[2] * 2.2, q[2], 4, B); });
    o += p('M0 70Q30 54 58 62Q84 48 112 58Q138 50 160 60V100H0Z', '#1C1A2C', { s: '#2E2A44' });
    o += p('M104 58V36h4v-4h3v4h4v-4h3v4h4v22Z', '#15121F', { s: '#2E2A44', w: 1.2 }) + p('M112 46h4v6h-4Z', F, { w: 0 }) + p('M90 60V46h3v-3h3v3h3v14Z', '#15121F', { s: '#2E2A44', w: 1.2 });
    o += p('M0 100V80Q40 72 80 78T160 80V100Z', '#241C16', { s: K });
    o += glow(80, 78, 44, 'Y');
    o += ln('M30 90L34 40', '#5A4416', 2.2) + p('M34 42L54 46L50 52L56 58L34 56Z', R, { w: 1.2 }) + shield(44, 50, 0.22, G);
    o += p('M62 90L98 80L100 85L64 95Z', '#5C3E22') + p('M60 82L96 92L94 97L58 87Z', '#6E4A28') + hatch('M62 90L98 80L100 85L64 95Z');
    o += flame(80, 80, 1.15);
    o += c(70, 48, 1.1, F, { w: 0 }) + c(92, 42, 0.9, F2, { w: 0 }) + c(84, 34, 0.8, F, { w: 0 }) + c(74, 28, 0.7, F, { w: 0 });
    o += p('M118 96Q116 78 124 74Q130 70 134 76Q138 82 136 96Z', '#14111B', { s: '#3A2E44', w: 1.2 }) + c(128, 68, 5, '#14111B', { s: '#3A2E44', w: 1.2 });
    o += p('M138 96Q138 82 144 80Q150 78 152 84Q154 90 152 96Z', '#14111B', { s: '#3A2E44', w: 1.2 }) + c(147, 74, 4.4, '#14111B', { s: '#3A2E44', w: 1.2 });
    return o + ln('M120 80q6 -4 14 0', F2, 1, ' opacity=".55"');
  }
  function auftragArt() { return bg('none') + glow(80, 50, 40, 'Y') + p('M40 22h80v56h-80Z', '#E5D8B4') + hatch('M80 22h40v56h-40Z') + e(40, 50, 6, 28, '#C9B88E') + e(120, 50, 6, 28, '#C9B88E') + ln('M54 36h52M54 46h44M54 56h48', '#8A7C63', 1.6) + c(104, 70, 9, R) + star(104, 70, 6, 2.5, 5, '#FFC9BE'); }
  function card(id) { var f = CARD[id] || CARD.sold; return svg('0 0 160 100', f()); }
  function heroArt(id) { return svg('0 0 120 140', (HERO[id] || HERO.brakka)()); }
  function villainArt(id) { return svg('0 0 120 140', (VIL[id] || VIL.puppe)()); }
  function ortArt(id) { return (ORT[id] || ORT.burg)(); }
  function ortCard(id) { return svg('0 0 160 100', bg('violet') + '<g transform="translate(50 18) scale(1.1)">' + ortArt(id) + '</g>'); }
  function unheilArt(id) { return svg('0 0 160 100', (UNH[id] || UNH.finsternis)()); }
  function shadowArt(a) {
    if (!a) return svg('0 0 160 100', shadowBack());
    if (a.t === 'ort') return ortCard(a.id);
    if (a.t === 'villain') return svg('0 0 120 140', (VIL[a.id] || VIL.puppe)());
    if (a.t === 'unheil') return unheilArt(a.id);
    if (a.t === 'flut') return svg('0 0 160 100', flutArt());
    if (a.t === 'kunde') return svg('0 0 160 100', kundeArt());
    if (a.t === 'raub') return svg('0 0 160 100', raubArt());
    if (a.t === 'scherge') return svg('0 0 160 100', schergeArt(a));
    if (a.t === 'auftrag') return svg('0 0 160 100', auftragArt());
    if (a.t === 'ruhe') return svg('0 0 160 100', ruheArt());
    if (a.t === 'wutk') return svg('0 0 160 100', (WA[a.w] || flutArt)());
    if (a.t === 'uhr') return svg('0 0 160 100', uhrArt());
    if (a.t === 'akt') return svg('0 0 160 100', aktArt());
    if (a.t === 'wurf') return svg('0 0 160 100', bg('violet') + glow(80, 50, 30, 'V') + die(80, 50, 34, a.w || 6, -8, '#D8D0BC', '#1A1520', '#6A6274'));
    if (a.t === 'card') return card(a.id);
    return svg('0 0 160 100', shadowBack());
  }
  function back(kind) { return svg('0 0 160 100', kind === 'markt' ? '<rect width="160" height="100" fill="#1B1510"/>' + c(80, 50, 30, 'none', { s: G2, w: 2 }) + shield(80, 50, 0.6, G) : shadowBack()); }
  /* Rückseiten im Hochformat für die Tischansicht: Heldendeck (Wappen) und Schattenkarten (Auge) */
  function backTall(kind) {
    if (kind === 'schatten') return svg('0 0 100 150', '<rect width="100" height="150" fill="#120E19"/>' + '<rect x="5" y="5" width="90" height="140" rx="5" fill="none" stroke="#4B3A6A" stroke-width="1.6"/>' + c(50, 75, 30, 'none', { s: '#4B3A6A', w: 1.4 }) + star(50, 75, 38, 27, 12, 'none') + eye(50, 75, 17, V, true) + ln('M18 18l10 10M82 18l-10 10M18 132l10-10M82 132l-10-10', '#4B3A6A', 1.4));
    var o = '<rect width="100" height="150" fill="#1B1510"/>';
    for (var i = -150; i < 150; i += 12) o += ln('M' + i + ' 0l150 150M' + (i + 150) + ' 0l-150 150', '#2A2116', 1);
    o += '<rect x="5" y="5" width="90" height="140" rx="5" fill="none" stroke="' + G2 + '" stroke-width="2"/><rect x="9" y="9" width="82" height="132" rx="3" fill="none" stroke="#5A4416" stroke-width="1"/>';
    o += c(50, 75, 27, '#1B1510', { s: G2, w: 1.8 }) + c(50, 75, 22, 'none', { s: '#5A4416', w: 1 }) + shield(50, 75, 0.52, G);
    [[16, 16], [84, 16], [16, 134], [84, 134]].forEach(function (q) { o += p('M' + q[0] + ' ' + (q[1] - 4) + 'l4 4l-4 4l-4-4Z', G2, { w: 0.8 }); });
    return svg('0 0 100 150', o);
  }
  function heroInner(id) { return (HERO[id] || HERO.brakka)(); }
  function villainInner(id) { return (VIL[id] || VIL.puppe)(); }
  /* Waffenmeisterin Elaine, die durch die Ausbildung führt */
  function coachSvg() {
    var o = bg('klinge', 120, 140) + glow(60, 60, 44, 'Y');
    o += p('M14 140Q18 100 40 94Q60 88 80 94Q102 100 106 140Z', '#4A3A2A') + p('M36 140Q40 110 60 104Q80 110 84 140Z', '#7A6440') + shield(60, 122, 0.45, R);
    o += p('M40 62Q38 34 60 30Q82 34 80 62Q78 84 60 88Q42 84 40 62Z', '#D9B48C') + hatch('M60 30Q82 34 80 62Q78 84 60 88Z');
    o += p('M36 60Q34 26 60 22Q86 26 84 60L78 58Q78 38 60 36Q42 38 42 58Z', '#9AA3AE') + ln('M60 22V40', '#5A6470', 3) + p('M57 40h6v16h-6Z', '#9AA3AE');
    o += p('M82 56Q96 70 92 100Q90 112 84 116Q88 96 80 70Z', '#C9C2AE') + ln('M86 74l6 4M86 86l6 3M86 98l5 2', '#8A7C63', 1.4);
    o += c(52, 62, 2, K, { w: 0 }) + c(68, 62, 2, K, { w: 0 }) + ln('M48 56l8 -2M72 56l-8 -2', '#5A4030', 1.6) + ln('M54 76q6 3 12 0', '#7A4A30', 1.6) + ln('M46 68l6 8', '#B07A60', 1.2, ' opacity=".7"');
    return svg('0 0 120 140', o);
  }
  /* ---------- Spielertableaus ---------- */
  var TIERART = {
    wolf: function () { return CARD.wolf(); }, falke: function () { return CARD.falke(); }, baer: function () { return CARD.baer(); },
    hirsch: function () {
      return bg('licht') + glow(80, 54, 36, 'G') + ln('M70 38Q62 24 52 14M62 26L50 26M57 19L55 8M90 38Q98 24 108 14M98 26L110 26M103 19L105 8', '#D8C9A4', 3.2) + ln('M70 38Q62 24 52 14M90 38Q98 24 108 14', K, 0.8, ' opacity=".5"') +
        p('M66 42L50 36L60 50Z', '#8A603C') + p('M94 42L110 36L100 50Z', '#8A603C') + p('M66 40Q80 30 94 40Q99 56 89 72L84 86Q80 90 76 86L71 72Q61 56 66 40Z', '#A87A4E') + hatch('M80 33Q90 34 94 40Q99 56 89 72L84 86Q80 90 80 90Z') +
        p('M74 70Q80 74 86 70L83 84Q80 86 77 84Z', '#E9DFC6', { w: 1 }) + c(73, 53, 2.4, K, { w: 0 }) + c(87, 53, 2.4, K, { w: 0 }) + e(80, 84, 4, 2.6, K, { w: 0 });
    },
    eule: function () {
      return bg('licht') + glow(80, 50, 40, 'Y') + p('M58 36L61 22L70 33Z', '#6E5A44') + p('M102 36L99 22L90 33Z', '#6E5A44') + e(80, 60, 26, 30, '#8A7458') + hatch('M80 30a26 30 0 0 1 0 60Z') +
        c(70, 48, 10, '#CDB892') + c(90, 48, 10, '#CDB892') + c(70, 48, 5, F, { w: 1 }) + c(90, 48, 5, F, { w: 1 }) + c(70, 48, 2.3, K, { w: 0 }) + c(90, 48, 2.3, K, { w: 0 }) + glow(70, 48, 8, 'Y') + glow(90, 48, 8, 'Y') +
        p('M77 56L80 64L83 56Z', G2, { w: 1 }) + ln('M68 72q4 3 8 0M84 72q4 3 8 0M76 80q4 3 8 0', '#4E3E2C', 1.3);
    },
    fuchs: function () {
      return bg('licht') + glow(80, 54, 36, 'R') + p('M56 30L66 50Q60 64 80 86Q100 64 94 50L104 30L90 44Q80 40 70 44Z', '#C0662A') + hatch('M80 41Q90 42 90 44L104 30L94 50Q100 64 80 86Z') +
        p('M60 36L66 48L70 45Z', '#3A2010', { w: 0 }) + p('M100 36L94 48L90 45Z', '#3A2010', { w: 0 }) + p('M66 60Q72 72 80 86Q88 72 94 60Q86 66 80 66Q74 66 66 60Z', B, { w: 1 }) +
        e(72, 55, 3.4, 2, K, { w: 0 }) + e(88, 55, 3.4, 2, K, { w: 0 }) + c(80, 83, 2.8, K, { w: 0 });
    }
  };
  function tierSvg(id) { return svg('38 6 84 84', (TIERART[id] || TIERART.wolf)()); }
  /* Brakkas Drehscheibe: links Sturm, rechts Schutz, die Nadel zeigt die Haltung */
  function dialSvg(haltung, stufe) {
    var st = haltung === 'sturm', sch = haltung === 'schutz';
    var o = p('M6 52A44 44 0 0 1 50 8L50 52Z', st ? '#7A2620' : '#3A1C1A', { w: 1.6 }) + p('M50 8A44 44 0 0 1 94 52L50 52Z', sch ? '#36557A' : '#1E2633', { w: 1.6 });
    o += ln('M14 52A36 36 0 0 1 50 16A36 36 0 0 1 86 52', G2, 1, ' opacity=".7"');
    for (var i = 0; i <= 8; i++) { var a = Math.PI + i * Math.PI / 8; o += ln('M' + (50 + Math.cos(a) * 40).toFixed(1) + ' ' + (52 + Math.sin(a) * 40).toFixed(1) + 'L' + (50 + Math.cos(a) * 44).toFixed(1) + ' ' + (52 + Math.sin(a) * 44).toFixed(1), G2, 1); }
    o += '<g opacity="' + (st ? 1 : 0.45) + '">' + (st && stufe > 1 ? glow(25, 40, 15, 'R') : '') + sword(14, 49, 35, 29, 3.2, S) + '</g>';
    o += '<g opacity="' + (sch ? 1 : 0.45) + '">' + (sch && stufe > 1 ? glow(74, 39, 15, 'W') : '') + shield(74, 39, 0.3, R) + '</g>';
    var ang = st ? -1.96 : (sch ? -1.18 : -1.57), nx = 50 + Math.cos(ang) * 36, ny = 52 + Math.sin(ang) * 36;
    o += ln('M50 52L' + nx.toFixed(1) + ' ' + ny.toFixed(1), K, 4.4) + ln('M50 52L' + nx.toFixed(1) + ' ' + ny.toFixed(1), G, 2.2) + c(50, 52, 5.5, G, { w: 1.4 });
    return '<svg class="swt-dial-svg" viewBox="0 0 100 58" aria-hidden="true" focusable="false">' + o + '</svg>';
  }
  /* Ilvars Leuchter mit drei Kerzen */
  function leuchterSvg(an, max) {
    max = max || 3; var o = '', xs = max === 3 ? [26, 60, 94] : [20, 46, 74, 100];
    o += ln('M' + xs[0] + ' 46Q' + xs[0] + ' 58 60 58Q' + xs[xs.length - 1] + ' 58 ' + xs[xs.length - 1] + ' 46', G2, 3.2) + ln('M60 46V70', G2, 3.2) + p('M44 76h32l-5 -6h-22Z', G2, { w: 1.2 });
    xs.forEach(function (x, i) {
      var lit = i < an;
      o += e(x, 46, 8, 2.6, G2, { w: 1.1 }) + p('M' + (x - 4.5) + ' 44V' + (lit ? 24 : 28) + 'h9V44Z', lit ? B : B3, { w: 1.1 }) + p('M' + (x + 1) + ' ' + (lit ? 24 : 28) + 'v5q-1.5 2 -3 0', lit ? '#F2EAD6' : B2, { w: 0.6 });
      if (lit) o += '<g class="swt-flamme" style="--fd:' + (i * 0.37).toFixed(2) + 's">' + flame(x, 21, 0.6) + '</g>';
      else o += ln('M' + x + ' 26v-3', K, 1) + ln('M' + x + ' 21q3 -4 0 -7q-3 -4 1 -8', B3, 1, ' opacity=".45"');
    });
    return '<svg class="swt-leuchter-svg" viewBox="0 0 120 80" aria-hidden="true" focusable="false">' + o + '</svg>';
  }
  /* Nesrins Adern als Phiolen */
  function aderSvg(voll) {
    var o = p('M15 3Q27 21 27 31A12 12 0 0 1 3 31Q3 21 15 3Z', '#15111B', { s: voll ? '#C2463A' : B3, w: 1.6 });
    if (voll) o += glow(15, 32, 14, 'V') + p('M15 14Q23 25 23 31A8 8 0 0 1 7 31Q7 25 15 14Z', '#5A1E6E', { w: 0 }) + c(12, 30, 1.6, '#C9A0F0', { w: 0 }) + c(17, 25, 1, '#C9A0F0', { w: 0 });
    return '<svg class="swt-ader-svg" viewBox="0 0 30 46" aria-hidden="true" focusable="false">' + o + '</svg>';
  }
  /* kleine Zeichen: Töne, geschmiedete Stücke */
  function tonSvg(t) {
    var o = '';
    if (t === 'schatz') o = c(12, 12, 7, '#E8C468', { w: 1.2 }) + c(12, 12, 4.5, 'none', { s: G2, w: 0.8 });
    else if (t === 'waffe') o = p('M12 2L14.5 15H9.5Z', S, { w: 1 }) + ln('M7 15h10M12 15v6', '#8A6A4A', 1.8);
    else if (t === 'zauber') o = star(12, 12, 9, 4, 5, '#C9A0F0');
    else o = p('M12 3L20 11L12 21L4 11Z', T, { w: 1.1 }) + ln('M4 11h16M12 3L9 11L12 21L15 11Z', K, 0.7, ' opacity=".6"');
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + o + '</svg>';
  }
  function stueckSvg(id) {
    var o = (id === 'schmiedeklinge' || id === 'meisterklinge') ? sword(5, 21, 20, 4, 2.4, id === 'meisterklinge' ? '#F2EAD6' : S) : shield(12.5, 13, 0.27, id === 'runenpanzer' ? '#5A3E28' : R);
    return '<svg viewBox="0 0 25 25" aria-hidden="true" focusable="false">' + o + '</svg>';
  }
  function cupSvg() {
    return svg('0 0 64 72', p('M10 10h44l-6 56h-32Z', '#6E4A28', { w: 1.8 }) + hatch('M32 10h22l-6 56h-16Z') + e(32, 10, 22, 6, '#2A1C10', { w: 1.6 }) +
      ln('M13 22h38M15 52h34', '#C9A060', 1.2, ' stroke-dasharray="2 3"') + p('M16 66h32l1 4h-34Z', '#4A3018', { w: 1.2 }));
  }
  function anvilSvg() { return svg('0 0 120 90', anvil(60, 64, 1.1) + glow(62, 44, 18, 'Y')); }
  function hammerSvg() { return svg('-16 -12 32 50', p('M-3 0h6v34h-6Z', '#6E4A28') + p('M-12 -8h24v10h-24Z', '#7A7A84') + hatch('M0 -8h12v10h-12Z')); }
  function dieSvg(n, dark) { return svg('-20 -20 44 44', die(0, 0, 32, n, 0, dark ? '#2A2034' : B, dark ? '#E4D2FF' : K, dark ? '#120E19' : '#8A7C63')); }
  return { tier: tierSvg, dial: dialSvg, leuchter: leuchterSvg, ader: aderSvg, ton: tonSvg, stueck: stueckSvg, cup: cupSvg, anvil: anvilSvg, hammer: hammerSvg, coach: coachSvg, dieSvg: dieSvg, heroInner: heroInner, villainInner: villainInner, minionInner: minionInner, minion: minionArt, DEFS: DEFS, ensureDefs: ensureDefs, card: card, hero: heroArt, villain: villainArt, ort: ortArt, ortCard: ortCard, unheil: unheilArt, shadow: shadowArt, back: back, backTall: backTall, CARD: CARD };
})();
