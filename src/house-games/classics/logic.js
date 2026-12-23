/* ================================================================
   Spiellogik – rein, ohne DOM. Jeder Zustand ist reines JSON,
   damit er lokal (Rückgängig) und online (gemeinsamer Spielstand)
   gleich behandelt werden kann.
   ================================================================ */
export const Logic = (function () {
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var now = function () { return (typeof performance !== 'undefined' ? performance.now() : Date.now()); };
  var isOver = function (s) { return s.winner !== null && s.winner !== undefined; };

  /* ---------- Generische Suche (Alpha-Beta mit Zeitbudget) ---------- */
  function search(game, state, ai, maxDepth, budgetMs, noise) {
    var root = game.moves(state);
    if (root.length <= 1) return root[0];
    // leichte Zufallsreihenfolge für Abwechslung
    root = root.slice();
    for (var i = root.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = root[i]; root[i] = root[j]; root[j] = t; }
    if (game.order) root = game.order(state, root);
    var t0 = now(), nodes = 0, aborted = false, best = root[0];

    function mm(s, d, a, b) {
      if ((++nodes & 255) === 0 && now() - t0 > budgetMs) { aborted = true; }
      if (aborted) return 0;
      if (isOver(s)) return s.winner === 'draw' ? 0 : (s.winner === ai ? 100000 + d : -100000 - d);
      if (d === 0) return game.evaluate(s, ai);
      var ms = game.moves(s);
      if (!ms.length) return game.evaluate(s, ai);
      if (game.order) ms = game.order(s, ms);
      var v, k, c;
      if (s.turn === ai) {
        v = -Infinity;
        for (k = 0; k < ms.length; k++) {
          c = mm(game.apply(s, ms[k]), d - 1, a, b);
          if (c > v) v = c; if (v > a) a = v; if (a >= b) break;
        }
      } else {
        v = Infinity;
        for (k = 0; k < ms.length; k++) {
          c = mm(game.apply(s, ms[k]), d - 1, a, b);
          if (c < v) v = c; if (v < b) b = v; if (a >= b) break;
        }
      }
      return v;
    }

    for (var depth = 1; depth <= maxDepth; depth++) {
      var bestScore = -Infinity, bestMove = null;
      var order = [best].concat(root.filter(function (m) { return m !== best; }));
      for (var r = 0; r < order.length; r++) {
        var child = game.apply(state, order[r]);
        var sc = mm(child, depth - 1, -Infinity, Infinity);
        if (aborted) break;
        if (noise) sc += (Math.random() - 0.5) * noise;
        if (sc > bestScore) { bestScore = sc; bestMove = order[r]; }
      }
      if (aborted) break;
      best = bestMove;
      if (bestScore > 50000) break;
      if (now() - t0 > budgetMs * 0.5) break;
    }
    return best;
  }

  var LEVELS = {
    leicht: { depth: 2, ms: 150, noise: 60 },
    mittel: { depth: 4, ms: 400, noise: 8 },
    schwer: { depth: 9, ms: 1100, noise: 0 }
  };

  /* ================================================================
     VIER IN EINER REIHE
     ================================================================ */
  var C4 = { W: 7, H: 6 };
  var fourInARow = {
    id: 'vier', name: 'Vier in einer Reihe', min: 2, max: 2,
    init: function () {
      var b = []; for (var i = 0; i < 42; i++) b.push(-1);
      return { board: b, turn: 0, winner: null, last: null, line: null, ply: 0 };
    },
    moves: function (s) {
      if (isOver(s)) return [];
      var out = [];
      [3, 2, 4, 1, 5, 0, 6].forEach(function (c) { if (s.board[c] === -1) out.push(c); });
      return out;
    },
    order: function (s, ms) {
      var pref = [3, 2, 4, 1, 5, 0, 6];
      return ms.slice().sort(function (a, b) { return pref.indexOf(a) - pref.indexOf(b); });
    },
    apply: function (s, col) {
      var n = clone(s), r;
      for (r = C4.H - 1; r >= 0; r--) if (n.board[r * C4.W + col] === -1) break;
      if (r < 0) return n;
      var idx = r * C4.W + col;
      n.board[idx] = s.turn; n.last = idx; n.ply = s.ply + 1;
      var line = fourInARow.lineAt(n.board, idx);
      if (line) { n.winner = s.turn; n.line = line; }
      else if (n.ply >= 42) n.winner = 'draw';
      else n.turn = 1 - s.turn;
      return n;
    },
    lineAt: function (b, idx) {
      var p = b[idx], r0 = Math.floor(idx / C4.W), c0 = idx % C4.W;
      var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (var d = 0; d < 4; d++) {
        var cells = [idx];
        for (var sgn = -1; sgn <= 1; sgn += 2) {
          var r = r0 + dirs[d][0] * sgn, c = c0 + dirs[d][1] * sgn;
          while (r >= 0 && r < C4.H && c >= 0 && c < C4.W && b[r * C4.W + c] === p) {
            cells.push(r * C4.W + c); r += dirs[d][0] * sgn; c += dirs[d][1] * sgn;
          }
        }
        if (cells.length >= 4) return cells;
      }
      return null;
    },
    evaluate: function (s, ai) {
      var b = s.board, score = 0, op = 1 - ai, r, c;
      for (r = 0; r < C4.H; r++) if (b[r * C4.W + 3] === ai) score += 4; else if (b[r * C4.W + 3] === op) score -= 4;
      var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (r = 0; r < C4.H; r++) for (c = 0; c < C4.W; c++) for (var d = 0; d < 4; d++) {
        var er = r + dirs[d][0] * 3, ec = c + dirs[d][1] * 3;
        if (er < 0 || er >= C4.H || ec < 0 || ec >= C4.W) continue;
        var mine = 0, theirs = 0;
        for (var k = 0; k < 4; k++) {
          var v = b[(r + dirs[d][0] * k) * C4.W + c + dirs[d][1] * k];
          if (v === ai) mine++; else if (v === op) theirs++;
        }
        if (mine && theirs) continue;
        if (mine === 3) score += 25; else if (mine === 2) score += 6;
        if (theirs === 3) score -= 30; else if (theirs === 2) score -= 6;
      }
      return score;
    },
    ai: function (s, level) { var L = LEVELS[level] || LEVELS.mittel; return search(fourInARow, s, s.turn, { leicht: 2, mittel: 5, schwer: 12 }[level] || 5, L.ms, L.noise); }
  };

  /* ================================================================
     MÜHLE
     ================================================================ */
  var M = {
    pos: [[0, 0], [3, 0], [6, 0], [1, 1], [3, 1], [5, 1], [2, 2], [3, 2], [4, 2], [0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3], [2, 4], [3, 4], [4, 4], [1, 5], [3, 5], [5, 5], [0, 6], [3, 6], [6, 6]],
    adj: [[1, 9], [0, 2, 4], [1, 14], [4, 10], [1, 3, 5, 7], [4, 13], [7, 11], [4, 6, 8], [7, 12], [0, 10, 21], [3, 9, 11, 18], [6, 10, 15], [8, 13, 17], [5, 12, 14, 20], [2, 13, 23], [11, 16], [15, 17, 19], [12, 16], [10, 19], [16, 18, 20, 22], [13, 19], [9, 22], [19, 21, 23], [14, 22]],
    mills: [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20], [21, 22, 23], [0, 9, 21], [3, 10, 18], [6, 11, 15], [1, 4, 7], [16, 19, 22], [8, 12, 17], [5, 13, 20], [2, 14, 23]]
  };
  M.millsOf = M.pos.map(function (_, i) { return M.mills.filter(function (m) { return m.indexOf(i) >= 0; }); });
  function mCount(b, p) { var n = 0; for (var i = 0; i < 24; i++) if (b[i] === p) n++; return n; }
  function mInMill(b, i) {
    var p = b[i]; if (p < 0) return false;
    return M.millsOf[i].some(function (m) { return b[m[0]] === p && b[m[1]] === p && b[m[2]] === p; });
  }
  function mPhase(s, p) { return s.toPlace[p] > 0 ? 'setzen' : (mCount(s.board, p) <= 3 ? 'springen' : 'ziehen'); }

  var muehle = {
    id: 'muehle', name: 'Mühle', min: 2, max: 2, M: M, inMill: mInMill, phase: mPhase,
    init: function () {
      var b = []; for (var i = 0; i < 24; i++) b.push(-1);
      return { board: b, turn: 0, toPlace: [9, 9], removing: false, winner: null, last: null, quiet: 0, ply: 0 };
    },
    moves: function (s) {
      if (isOver(s)) return [];
      var b = s.board, p = s.turn, out = [], i, j;
      if (s.removing) {
        var op = 1 - p, free = [], all = [];
        for (i = 0; i < 24; i++) if (b[i] === op) { all.push(i); if (!mInMill(b, i)) free.push(i); }
        (free.length ? free : all).forEach(function (x) { out.push({ t: 'remove', at: x }); });
        return out;
      }
      var ph = mPhase(s, p);
      if (ph === 'setzen') { for (i = 0; i < 24; i++) if (b[i] === -1) out.push({ t: 'place', to: i }); return out; }
      for (i = 0; i < 24; i++) if (b[i] === p) {
        if (ph === 'springen') { for (j = 0; j < 24; j++) if (b[j] === -1) out.push({ t: 'move', from: i, to: j }); }
        else M.adj[i].forEach(function (j2) { if (b[j2] === -1) out.push({ t: 'move', from: i, to: j2 }); });
      }
      return out;
    },
    order: function (s, ms) {
      // Züge, die eine Mühle schließen, zuerst
      return ms.slice().sort(function (a, b) { return muehle._prio(s, b) - muehle._prio(s, a); });
    },
    _prio: function (s, m) {
      if (m.t === 'remove') return 1;
      var b = s.board.slice(); if (m.t === 'move') b[m.from] = -1; b[m.to] = s.turn;
      return mInMill(b, m.to) ? 10 : 0;
    },
    apply: function (s, m) {
      var n = clone(s), p = s.turn;
      n.ply = s.ply + 1;
      if (m.t === 'remove') {
        n.board[m.at] = -1; n.removing = false; n.quiet = 0;
        n.last = { t: 'remove', at: m.at, by: p };
        return muehle._next(n);
      }
      if (m.t === 'place') { n.board[m.to] = p; n.toPlace[p]--; }
      else { n.board[m.from] = -1; n.board[m.to] = p; }
      n.last = { t: m.t, from: m.from, to: m.to, by: p };
      if (mInMill(n.board, m.to)) { n.removing = true; return n; }
      n.quiet = (n.toPlace[0] === 0 && n.toPlace[1] === 0) ? s.quiet + 1 : 0;
      return muehle._next(n);
    },
    _next: function (n) {
      n.turn = 1 - n.turn;
      for (var p = 0; p < 2; p++) if (mCount(n.board, p) + n.toPlace[p] < 3) { n.winner = 1 - p; return n; }
      if (!muehle.moves(n).length) { n.winner = 1 - n.turn; n.blocked = true; return n; }
      if (n.quiet >= 60) n.winner = 'draw';
      return n;
    },
    evaluate: function (s, ai) {
      var b = s.board, op = 1 - ai;
      var mat = (mCount(b, ai) + s.toPlace[ai]) - (mCount(b, op) + s.toPlace[op]);
      var score = mat * 40;
      if (s.removing) score += (s.turn === ai ? 35 : -35);
      M.mills.forEach(function (m) {
        var a = 0, o = 0, e = 0;
        m.forEach(function (i) { if (b[i] === ai) a++; else if (b[i] === op) o++; else e++; });
        if (a === 3) score += 6; if (o === 3) score -= 6;
        if (a === 2 && e === 1) score += 7; if (o === 2 && e === 1) score -= 8;
      });
      var mob = function (p) { var k = 0; for (var i = 0; i < 24; i++) if (b[i] === p) M.adj[i].forEach(function (j) { if (b[j] === -1) k++; }); return k; };
      if (s.toPlace[ai] === 0 && mCount(b, ai) > 3) score += mob(ai);
      if (s.toPlace[op] === 0 && mCount(b, op) > 3) score -= mob(op);
      return score;
    },
    ai: function (s, level) { var L = LEVELS[level] || LEVELS.mittel; return search(muehle, s, s.turn, level === 'schwer' ? 6 : L.depth, L.ms, L.noise); }
  };

  /* ================================================================
     DAME (8×8, Schlagzwang, Steine schlagen auch rückwärts,
     fliegende Damen, geschlagene Steine werden am Zugende entfernt)
     ================================================================ */
  var DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  function dOwner(v) { return v > 0 ? 0 : (v < 0 ? 1 : -1); }
  function dIsKing(v) { return v === 2 || v === -2; }
  function dForward(p) { return p === 0 ? -1 : 1; } // Weiß zieht nach oben
  var inB = function (r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; };

  function dCaptures(b, from, p) {
    var res = [], king = dIsKing(b[from]);
    function dfs(sq, path, caps) {
      var r = Math.floor(sq / 8), c = sq % 8, found = false;
      DIRS.forEach(function (d) {
        if (king) {
          var rr = r + d[0], cc = c + d[1];
          while (inB(rr, cc) && (b[rr * 8 + cc] === 0 || rr * 8 + cc === from)) { rr += d[0]; cc += d[1]; }
          if (!inB(rr, cc)) return;
          var x = rr * 8 + cc;
          if (dOwner(b[x]) !== 1 - p || caps.indexOf(x) >= 0) return;
          var lr = rr + d[0], lc = cc + d[1];
          while (inB(lr, lc) && (b[lr * 8 + lc] === 0 || lr * 8 + lc === from)) {
            var l = lr * 8 + lc;
            found = true; dfs(l, path.concat(l), caps.concat(x));
            lr += d[0]; lc += d[1];
          }
        } else {
          var mr = r + d[0], mc = c + d[1], tr = r + 2 * d[0], tc = c + 2 * d[1];
          if (!inB(tr, tc)) return;
          var mid = mr * 8 + mc, to = tr * 8 + tc;
          if (dOwner(b[mid]) === 1 - p && caps.indexOf(mid) < 0 && (b[to] === 0 || to === from)) {
            found = true; dfs(to, path.concat(to), caps.concat(mid));
          }
        }
      });
      if (!found && caps.length) res.push({ path: path, caps: caps });
    }
    dfs(from, [from], []);
    return res;
  }

  var dame = {
    id: 'dame', name: 'Dame', min: 2, max: 2,
    init: function () {
      var b = [];
      for (var i = 0; i < 64; i++) {
        var r = Math.floor(i / 8), c = i % 8, dark = (r + c) % 2 === 1;
        b.push(dark && r < 3 ? -1 : (dark && r > 4 ? 1 : 0));
      }
      return { board: b, turn: 0, winner: null, last: null, quiet: 0, ply: 0 };
    },
    moves: function (s) {
      if (isOver(s)) return [];
      var b = s.board, p = s.turn, caps = [], quiet = [], i;
      for (i = 0; i < 64; i++) if (dOwner(b[i]) === p) caps = caps.concat(dCaptures(b, i, p));
      if (caps.length) return caps;
      for (i = 0; i < 64; i++) if (dOwner(b[i]) === p) {
        var r = Math.floor(i / 8), c = i % 8, king = dIsKing(b[i]);
        DIRS.forEach(function (d) {
          if (!king && d[0] !== dForward(p)) return;
          var rr = r + d[0], cc = c + d[1];
          while (inB(rr, cc) && b[rr * 8 + cc] === 0) {
            quiet.push({ path: [i, rr * 8 + cc], caps: [] });
            if (!king) break;
            rr += d[0]; cc += d[1];
          }
        });
      }
      return quiet;
    },
    order: function (s, ms) { return ms.slice().sort(function (a, b) { return b.caps.length - a.caps.length; }); },
    apply: function (s, m) {
      var n = clone(s), b = n.board, from = m.path[0], to = m.path[m.path.length - 1];
      var v = b[from]; b[from] = 0;
      m.caps.forEach(function (x) { b[x] = 0; });
      var r = Math.floor(to / 8), promoted = false;
      if (v === 1 && r === 0) { v = 2; promoted = true; }
      if (v === -1 && r === 7) { v = -2; promoted = true; }
      b[to] = v;
      n.last = { path: m.path, caps: m.caps, by: s.turn, promoted: promoted };
      n.quiet = m.caps.length || !dIsKing(s.board[from]) ? 0 : s.quiet + 1;
      n.ply = s.ply + 1;
      n.turn = 1 - s.turn;
      if (!dame.moves(n).length) n.winner = s.turn;
      else if (n.quiet >= 50) n.winner = 'draw';
      return n;
    },
    evaluate: function (s, ai) {
      var b = s.board, score = 0;
      for (var i = 0; i < 64; i++) {
        var v = b[i]; if (!v) continue;
        var o = dOwner(v), r = Math.floor(i / 8), c = i % 8;
        var val = dIsKing(v) ? 320 : 100 + (o === 0 ? (7 - r) : r) * 4 + ((c > 1 && c < 6) ? 3 : 0);
        if (!dIsKing(v) && ((o === 0 && r === 7) || (o === 1 && r === 0))) val += 6; // Grundreihe hält
        score += o === ai ? val : -val;
      }
      return score;
    },
    ai: function (s, level) { var L = LEVELS[level] || LEVELS.mittel; return search(dame, s, s.turn, level === 'schwer' ? 8 : L.depth + 1, L.ms, L.noise); }
  };

  return { fourInARow: fourInARow, muehle: muehle, dame: dame, search: search, clone: clone, LEVELS: LEVELS };
})();
