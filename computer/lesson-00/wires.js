/* 09.1.00 Computer lesson 00: the city of wires, built floor by floor, then cut open.
   Every solid is a box in a small world: x across, y away from us, z up (not to scale).
   One number s goes from 0 to 7 (the steps). Everything in the picture follows from s, so any moment can be drawn.
   Text colours come from css/site.css; materials (copper, silicon) are drawn here, as in dive.js. */
(function () {
  'use strict';
  var canvas = document.getElementById('w-canvas');
  if (!canvas) return;
  var g = canvas.getContext('2d'), $ = function (id) { return document.getElementById(id); }, t = window.PL.t;
  var nextBtn = $('w-next'), prevBtn = $('w-prev'), turn = $('w-turn'), turnBox = $('w-turn-box'), LAST = 7;
  var reduceQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function calm() { return reduceQ.matches || document.documentElement.getAttribute('data-glass') === 'basic'; }

  /* ---------- 1. The world ---------- */
  var WX = 12, WY = 12, CUT = 6, TOP = 5.3, BOT = -1.6;
  var COL = { si: [74, 134, 164], gate: [168, 176, 192], x: [205, 132, 78], y: [240, 205, 178], via: [150, 92, 54], on: [255, 216, 102] };
  var ORDER = ['sub', 'gate', 'v0', 'm1', 'v1', 'm2', 'v2', 'm3', 'v3', 'm4'], LAY = {}; // from the ground up
  ORDER.forEach(function (k) { LAY[k] = []; });
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; } // the same city every time
  function box(lay, x0, x1, y0, y1, z0, z1, c, on) { LAY[lay].push({ x0: x0, x1: x1, y0: y0, y1: y1, z0: z0, z1: z1, c: c, on: !!on }); }

  var A = [2.5, 3], B = [10.5, 9]; // the two transistors we want to join
  function isEnd(x, y) { return (x === A[0] && y === A[1]) || (x === B[0] && y === B[1]); }
  box('sub', 0, WX, 0, WY, BOT, 0, 'si');
  var i, j, k, p, q;
  for (i = 0; i < 12; i++) for (j = 1; j < 12; j++) box('gate', i + 0.33, i + 0.67, j - 0.36, j + 0.36, 0, 0.5, 'gate', isEnd(i + 0.5, j));

  // Wires. Key: the middle of the lane. Value: pieces [start, end, 1 = part of the way from A to B].
  var M1 = {}, M2 = {}, M3 = {}, M4 = {};
  for (j = 1; j < 12; j++) { p = 2 + rnd() * 8; M1[j] = [[0, p], [p + 0.8, WX]]; }
  M1[3] = [[0, 1.4], [2.1, 9.2, 1], [9.9, WX]]; M1[9] = [[0, 7.2], [7.9, 11.2, 1]]; M1[6] = [[0, 5.1], [6, WX]];
  for (i = 0; i < 12; i++) { p = 1 + rnd() * 3; q = 7.4 + rnd() * 3; M2[i + 0.5] = i % 2 ? [[0, q], [q + 0.8, WY]] : [[0, p], [p + 0.8, WY]]; }
  M2[8.5] = [[0, 1.8], [2.5, 9.6, 1], [10.3, WY]]; M2[4.5] = [[0, 4.6], [7.6, WY]];
  [1.5, 3, 4.5, 6, 7.5, 9, 10.5].forEach(function (y) { var e = 2 + rnd() * 7; M3[y] = [[0, e], [e + 1, WX]]; });
  M3[6] = [[0.8, 7.8], [8.9, WX]];
  [1, 2.5, 4, 5.5, 7, 8.5, 10, 11.4].forEach(function (x) { M4[x] = [[0, WY]]; });
  M4[4] = [[0, 3.4], [8, WY]];
  function lanes(lay, m, w, z0, z1, alongX) {
    Object.keys(m).forEach(function (key) {
      var c = +key;
      m[key].forEach(function (e) {
        if (alongX) box(lay, e[0], e[1], c - w / 2, c + w / 2, z0, z1, 'x', e[2]);
        else box(lay, c - w / 2, c + w / 2, e[0], e[1], z0, z1, 'y', e[2]);
      });
    });
  }
  lanes('m1', M1, 0.5, 1, 1.5, true); lanes('m2', M2, 0.5, 2.1, 2.6, false);
  lanes('m3', M3, 0.75, 3.2, 3.9, true); lanes('m4', M4, 0.75, 4.6, TOP, false);

  // Vias: only where a wire really runs above and below. FACE: the ones that lie on the cut.
  var FACE = { v0: [1.5, 3.5, 7.5, 10.5], v1: [2.5, 6.5, 9.5], v2: [1.5, 5.5, 10.5], v3: [2.5, 7, 10] };
  function piece(m, lane, at) { return (m[lane] || []).filter(function (e) { return at > e[0] + 0.2 && at < e[1] - 0.2; })[0]; }
  function chosen(lay, x, y, share) { return y === CUT ? FACE[lay].indexOf(x) >= 0 : rnd() < share; }
  function via(lay, x, y, w, z0, z1, on) { box(lay, x - w / 2, x + w / 2, y - w / 2, y + w / 2, z0, z1, 'via', on); }
  for (i = 0; i < 12; i++) for (j = 1; j < 12; j++) {
    var x = i + 0.5, a = piece(M1, j, x), b = piece(M2, x, j), h0 = chosen('v0', x, j, 0.3), h1 = chosen('v1', x, j, 0.22), turnHere = x === 8.5 && (j === 3 || j === 9);
    if (isEnd(x, j) || (a && !a[2] && h0)) via('v0', x, j, 0.3, 0.5, 1, isEnd(x, j));
    if (turnHere || (a && b && !a[2] && !b[2] && h1)) via('v1', x, j, 0.34, 1.5, 2.1, turnHere);
  }
  Object.keys(M3).forEach(function (y) {
    for (var n = 0; n < 12; n++) { var m = piece(M2, n + 0.5, +y); if (m && !m[2] && piece(M3, y, n + 0.5) && chosen('v2', n + 0.5, +y, 0.2)) via('v2', n + 0.5, +y, 0.38, 2.6, 3.2); }
    Object.keys(M4).forEach(function (x4) { if (piece(M3, y, +x4) && piece(M4, x4, +y) && chosen('v3', +x4, +y, 0.3)) via('v3', +x4, +y, 0.5, 3.9, 4.6); });
  });

  // Labels of each step: string key, the point it shows, and its place on the canvas (fractions of the size)
  var LABELS = [
    [['wSi', [12, 1, -0.9], 0.84, 0.93]],
    [['wF1', [3, 1, 1.5], 0.2, 0.1]],
    [['wF2', [4.5, 11, 2.6], 0.25, 0.1], ['wF1', [12, 2, 1.25], 0.83, 0.93]],
    [['wVia', [8.5, 3, 1.8], 0.82, 0.93]],
    [['wThick', [5.5, 10, TOP], 0.25, 0.07]],
    [['wIns', [12, 5, 2.9], 0.85, 0.93]],
    [['wFace', [3, CUT, 2.9], 0.2, 0.94]],
    [['wSq', [7, CUT, 4.95], 0.7, 0.09], ['wBar', [4, CUT, 3.55], 0.3, 0.2], ['wVia', [9.5, CUT, 1.8], 0.84, 0.93], ['wIns', [2, CUT, 0.75], 0.2, 0.93], ['wTr', [6.5, CUT, 0.25], 0.53, 0.93]]
  ];
  // the way of the signal from A to B
  var WAY = [[2.5, 3, 0.5], [2.5, 3, 1.5], [8.5, 3, 1.5], [8.5, 3, 2.6], [8.5, 9, 2.6], [8.5, 9, 1.5], [10.5, 9, 1.5], [10.5, 9, 0.5]];

  /* ---------- 2. Camera ---------- */
  var s = 0, target = 0, W = 0, H = 0, P = null, C = {};
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function mix(from, to, u) { return from + (to - from) * u; }
  function camera() { // from a corner and above, to straight in front of the cut
    var front = ease(s - 6), cut = ease(s - 5), az = mix(0.62, 0, front), el = mix(0.52, 0, front);
    var ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el), xs = [], ys = [];
    function raw(x, y, z) { return [x * ca + y * sa, -z * ce - (y * ca - x * sa) * se]; }
    [0, WX].forEach(function (x) { [mix(0, CUT, cut), WY].forEach(function (y) { [BOT, TOP].forEach(function (z) { var r = raw(x, y, z); xs.push(r[0]); ys.push(r[1]); }); }); });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var padT = H * mix(0.12, 0.27, front), padB = H * 0.13, sc = Math.min((W - 28) / (x1 - x0), (H - padT - padB) / (y1 - y0));
    var ox = W / 2 - sc * (x0 + x1) / 2, oy = padT + (H - padT - padB) / 2 - sc * (y0 + y1) / 2;
    P = function (x, y, z) { var r = raw(x, y, z); return [ox + r[0] * sc, oy + r[1] * sc]; };
  }

  /* ---------- 3. Drawing ---------- */
  function rgb(c, f, alpha) { return 'rgba(' + c.map(function (n) { return Math.min(255, Math.round(n * f)); }).join(',') + ',' + alpha.toFixed(3) + ')'; }
  function quad(a, b, c, d, fill, line) {
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath();
    g.fillStyle = fill; g.fill();
    if (line) { g.strokeStyle = line; g.lineWidth = 1; g.stroke(); }
  }
  // the three sides of a box that we can see; o moves it along y
  function front(b, o, fill, line) { quad(P(b.x0, b.y0 + o, b.z0), P(b.x1, b.y0 + o, b.z0), P(b.x1, b.y0 + o, b.z1), P(b.x0, b.y0 + o, b.z1), fill, line); }
  function right(b, o, fill, line) { quad(P(b.x1, b.y0 + o, b.z0), P(b.x1, b.y1 + o, b.z0), P(b.x1, b.y1 + o, b.z1), P(b.x1, b.y0 + o, b.z1), fill, line); }
  function roof(b, o, fill, line) { quad(P(b.x0, b.y0 + o, b.z1), P(b.x1, b.y0 + o, b.z1), P(b.x1, b.y1 + o, b.z1), P(b.x0, b.y1 + o, b.z1), fill, line); }

  function part(from, to, o, alpha) { // the piece of the block between y = from and y = to
    var low = ease((s - 3) * 2), high = ease((s - 3.5) * 2);
    var show = { sub: 1, gate: 1, m1: ease(s), m2: ease(s - 1), v0: ease(s - 2), v1: ease(s - 2), v2: low, m3: low, v3: high, m4: high };
    var lit = ease(1 - Math.abs(s - 3)), glass = ease(s - 4), drawn = [];
    ORDER.forEach(function (lay) { // the lower floor never hides the upper one, because we look from above
      var v = show[lay], lift = (1 - v) * 2.4, alongY = lay === 'm2' || lay === 'm4';
      if (!v) return;
      LAY[lay].filter(function (b) { return b.y1 > from + 1e-6 && b.y0 < to - 1e-6; }).map(function (b) {
        return { x0: b.x0, x1: b.x1, y0: Math.max(b.y0, from), y1: Math.min(b.y1, to), z0: b.z0 + lift, z1: b.z1 + lift, c: b.c, on: b.on };
      }).sort(function (a, b) { // farthest first
        return alongY ? (a.x0 - b.x0) || (b.y0 - a.y0) : (b.y0 - a.y0) || (a.x0 - b.x0);
      }).forEach(function (b) {
        var c = COL[b.c], al = v * alpha, glow = lay === 'gate' ? clamp(4 - s) : lit;
        if (b.on) c = c.map(function (n, m) { return mix(n, COL.on[m], glow); });
        else if (lay !== 'sub') al *= mix(1, 0.2, lit);
        var edge = rgb(c, 0.45, al * 0.8);
        right(b, o, rgb(c, 0.62, al)); front(b, o, rgb(c, 0.86, al), edge); roof(b, o, rgb(c, 1.08, al), edge);
        drawn.push([b, c, al]);
      });
    });
    if (!glass) return;
    // the insulator: a dark solid, and on its surface the metal that reaches it
    var solid = { x0: 0, x1: WX, y0: from, y1: to, z0: 0, z1: TOP }, op = (alpha * glass * mix(0.8, 1, ease((s - 5) * 1.5))).toFixed(3), rim = 'rgba(120,140,180,' + (0.55 * glass * alpha).toFixed(3) + ')';
    right(solid, o, 'rgba(15,20,32,' + op + ')', rim); roof(solid, o, 'rgba(36,44,64,' + op + ')', rim); front(solid, o, 'rgba(24,30,46,' + op + ')', rim);
    drawn.forEach(function (d) {
      var b = d[0], c = d[1], al = d[2] * glass, edge = rgb(c, 0.5, al);
      if (b.x1 > WX - 0.01) right(b, o, rgb(c, 0.62, al));
      if (b.z1 > TOP - 0.01) roof(b, o, rgb(c, 1, al), edge);
      if (b.y0 < from + 0.01) front(b, o, rgb(c, 0.95, al), edge);
    });
  }
  function tag(str, x, y, colour) {
    var small = W < 520, h = small ? 26 : 32, w;
    g.font = '600 ' + (small ? 13 : 16) + 'px ' + C.font;
    if ('direction' in g) g.direction = window.PL.lang() === 'ar' ? 'rtl' : 'ltr';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    w = g.measureText(str).width + 18; x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x));
    g.beginPath(); if (g.roundRect) g.roundRect(x - w / 2, y - h / 2, w, h, 8); else g.rect(x - w / 2, y - h / 2, w, h);
    g.fillStyle = 'rgba(8,10,16,.92)'; g.fill(); g.strokeStyle = C['sim-grid']; g.lineWidth = 1; g.stroke();
    g.fillStyle = colour; g.fillText(str, x, y + 1);
  }
  function dot(x, y, r, colour) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = colour; g.fill(); }
  function line(x0, y0, x1, y1, colour, w) { g.strokeStyle = colour; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }

  function signal(now) { // a white dot runs along the finished way
    var pts = WAY.map(function (w) { return P(w[0], w[1], w[2]); }), len = [], sum = 0, n;
    for (n = 1; n < pts.length; n++) { len.push(Math.sqrt(Math.pow(pts[n][0] - pts[n - 1][0], 2) + Math.pow(pts[n][1] - pts[n - 1][1], 2))); sum += len[n - 1]; }
    var d = (now / 2600 % 1) * sum; n = 0;
    while (n < len.length - 1 && d > len[n]) d -= len[n++];
    var u = d / len[n], x = mix(pts[n][0], pts[n + 1][0], u), y = mix(pts[n][1], pts[n + 1][1], u);
    dot(x, y, 10, 'rgba(255,255,255,.35)'); dot(x, y, 5, '#FFFFFF');
  }
  function draw(now) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5), cut = ease(s - 5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalAlpha = 1; g.fillStyle = C['sim-panel']; g.fillRect(0, 0, W, H);
    camera();
    if (cut > 0) { part(CUT, WY, 0, 1); if (cut < 1) part(0, CUT, -cut * 7, 1 - cut); } else part(0, WY, 0, 1);
    if (s < 3.6) {
      g.globalAlpha = clamp((3.6 - s) * 3);
      [['wA', A], ['wB', B]].forEach(function (e) { var at = P(e[1][0], e[1][1], 0.5), y = at[1] - H * 0.17; line(at[0], at[1], at[0], y, C['sim-yellow'], 2); tag(t('c00.' + e[0]), at[0], y, C['sim-yellow']); });
      g.globalAlpha = 1;
    }
    if (s === 3 && !calm()) signal(now);
    var n = Math.round(s), a = clamp(1 - Math.abs(s - n) * 5);
    if (a > 0) {
      g.globalAlpha = a;
      LABELS[n].forEach(function (e) { var at = P(e[1][0], e[1][1], e[1][2]), x = e[2] * W, y = e[3] * H; line(x, y, at[0], at[1], C['sim-text'], 1.5); dot(at[0], at[1], 3.5, C['sim-text']); tag(t('c00.' + e[0]), x, y, C['sim-text']); });
      g.globalAlpha = 1;
    }
  }

  /* ---------- 4. Steps and buttons ---------- */
  var raf = 0, last = 0, visible = true;
  function frame(now) {
    raf = 0;
    var dt = last ? Math.min(50, now - last) : 0, move = dt / 1100;
    last = now;
    if (calm() || Math.abs(target - s) <= move) s = target; else s += (target > s ? 1 : -1) * move;
    turn.value = Math.max(LAST - 1, s);
    draw(now);
    if (visible && (s !== target || (s === 3 && !calm()))) raf = requestAnimationFrame(frame); else last = 0; // stop when nothing moves
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  function texts() {
    var n = Math.round(target);
    $('w-name').textContent = t('c00.w' + n + 'n'); $('w-desc').textContent = t('c00.w' + n + 'd');
    $('w-count').textContent = (n + 1) + ' / ' + (LAST + 1);
    prevBtn.disabled = n === 0; nextBtn.textContent = t(n === LAST ? 'c00.again' : 'c00.next');
    turnBox.hidden = n < LAST - 1;
    canvas.setAttribute('aria-label', t('c00.wiresH') + ': ' + t('c00.w' + n + 'n'));
  }
  function go(n) { target = Math.max(0, Math.min(LAST, n)); texts(); wake(); }
  nextBtn.addEventListener('click', function () { var n = Math.round(target); if (n === LAST) { s = 0; go(0); } else go(n + 1); });
  prevBtn.addEventListener('click', function () { go(Math.round(target) - 1); });
  turn.addEventListener('input', function () { var v = +turn.value; go(v); s = v; });
  function readColours() { ['sim-panel', 'sim-grid', 'sim-text', 'sim-yellow'].forEach(function (key) { C[key] = window.PL.cssVar('--c-' + key); }); C.font = window.PL.cssVar('--font-main', 'sans-serif'); }
  document.addEventListener('langchange', function () { texts(); wake(); });
  document.addEventListener('themechange', function () { readColours(); wake(); });
  document.addEventListener('glasschange', wake);
  window.addEventListener('resize', wake);
  if (window.ResizeObserver) new ResizeObserver(wake).observe(canvas);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(wake);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) wake(); }).observe(canvas);
  readColours(); texts(); wake();
  // for testing in the browser console: C00_wires.set(6.5)
  window.C00_wires = { set: function (v) { go(v); s = target; }, get: function () { return s; } };
})();
