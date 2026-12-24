/* 09.1.00 Computer lesson 00: the dive into the processor.
   One canvas. Everything is placed in real metres, and the view is 10^(-v) metres wide.
   The slider moves v from 0 (a laptop on a desk) to 8.8 (silicon atoms).
   The point we zoom into is always (0, 0): the channel of one transistor.

   Three scenes share that point:
     1. laptop()  a small 3D drawing; the camera turns until it looks straight down (2.5D, no library)
     2. top()     the circuit board, the chip and the blocks on it, seen from above
     3. side()    the chip cut open and seen from the side: wires, transistors, crystal
   Between 2 and 3 the chip is cut at y = 0 and turned by the angle "tilt".
   Sizes come from data.js. Text colours come from css/site.css; materials (copper, silicon) are drawn here. */
(function () {
  'use strict';
  var D = window.C00_DATA;
  var canvas = document.getElementById('d-canvas');
  if (!canvas || !D) return;
  var g = canvas.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };
  var slider = $('d-slider'), playBtn = $('d-play'), prevBtn = $('d-prev'), nextBtn = $('d-next'), fullBtn = $('d-full');
  var stage = $('d-stage'), stopsBox = $('d-stops');
  var reduceQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  // no flight on «بسيط» (D51) or with "reduce motion": the picture fades from stop to stop instead
  function calm() { return reduceQ.matches || document.documentElement.getAttribute('data-glass') === 'basic'; }

  var t = window.PL.t, lang = window.PL.lang;

  /* ---------- colours ---------- */
  var C = {};
  function readColours() {
    ['sim-bg', 'sim-panel', 'sim-grid', 'sim-text', 'sim-muted', 'sim-blue', 'sim-yellow'].forEach(function (k) { C[k] = window.PL.cssVar('--c-' + k); });
    C.font = window.PL.cssVar('--font-main', 'sans-serif');
  }

  /* ---------- helpers ---------- */
  var MM = 1e-3, UM = 1e-6, NM = 1e-9, TAU = Math.PI * 2;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function smooth(x, a, b) { var u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function ease(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function table(x, rows) { // smooth curve through [x, value] rows
    if (x <= rows[0][0]) return rows[0][1];
    for (var i = 1; i < rows.length; i++) if (x < rows[i][0]) return lerp(rows[i - 1][1], rows[i][1], smooth(x, rows[i - 1][0], rows[i][0]));
    return rows[rows.length - 1][1];
  }
  function hash(i, j, k) { var h = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return h - Math.floor(h); }
  function near(stop, half) { return clamp(1.6 - Math.abs(v - STOPS[stop]) / half * 1.6, 0, 1); } // labels appear around their stop

  /* ---------- stops: v = -log10(width of the view in metres) ---------- */
  var STOPS = [0.18, 1.0, 1.7, 2.52, 3.8, 5.7, 6.3, 6.9, 8.7];
  var LESSONS = ['08', '06', '05 · 06', '06', '03 · 04', '03', '02', '02', null]; // which lesson explains it
  var V_MIN = 0, V_MAX = 8.8;

  /* ---------- state ---------- */
  var v = V_MIN, time = 0, playing = false, tween = null, dwellUntil = 0, lastStop = -1, dirty = true;
  var W = 0, H = 0, s = 1, camX = 0, camY = 0, tilt = 0;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    var bw = Math.round(W * dpr), bh = Math.round(H * dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---------- small drawing tools ---------- */
  function poly(pts, fill, stroke, lw) {
    g.beginPath();
    pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); }
  }
  function text(str, x, y, o) { // text on a soft dark plate, so it reads over any drawing
    o = o || {};
    var size = o.size || 13;
    g.font = (o.weight || 600) + ' ' + size + 'px ' + C.font;
    if ('direction' in g) g.direction = lang() === 'ar' ? 'rtl' : 'ltr';
    var w = g.measureText(str).width, pad = 7;
    x = clamp(x, w / 2 + pad + 4, W - w / 2 - pad - 4);
    y = clamp(y, size, H - size);
    if (!o.bare) {
      g.fillStyle = 'rgba(8,10,16,.78)';
      g.beginPath(); if (g.roundRect) g.roundRect(x - w / 2 - pad, y - size * 0.85, w + pad * 2, size * 1.7, 7); else g.rect(x - w / 2 - pad, y - size * 0.85, w + pad * 2, size * 1.7); g.fill();
    }
    g.fillStyle = o.colour || C['sim-text']; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(str, x, y + 1);
    return w + pad * 2;
  }
  function pointer(str, tx, ty, lx, ly, a, colour) { // a label with a thin line to the thing it names
    if (a <= 0.01) return;
    g.globalAlpha = a;
    g.strokeStyle = colour || C['sim-text']; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(lx, ly); g.lineTo(tx, ty); g.stroke();
    g.fillStyle = colour || C['sim-text']; g.beginPath(); g.arc(tx, ty, 2.6, 0, TAU); g.fill();
    text(str, lx, ly, { colour: colour });
    g.globalAlpha = 1;
  }
  function measure(x0, x1, y, str, a) { // a dimension line with end ticks
    if (a <= 0.01) return;
    g.globalAlpha = a; g.strokeStyle = C['sim-yellow']; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(x0, y - 6); g.lineTo(x0, y + 6); g.moveTo(x1, y - 6); g.lineTo(x1, y + 6); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
    text(str, (x0 + x1) / 2, y - 19, { colour: C['sim-yellow'] });
    g.globalAlpha = 1;
  }

  /* ============================================================
     Scene 1: the laptop, in simple 3D (millimetres; z points up; the processor is under the keyboard at 0,0,0)
     ============================================================ */
  var yaw = 0, pitch = 0;
  function P(x, y, z) { // project one point
    var x1 = x * Math.cos(yaw) - y * Math.sin(yaw), y1 = x * Math.sin(yaw) + y * Math.cos(yaw);
    var sy = y1 * Math.sin(pitch) - z * Math.cos(pitch), towards = y1 * Math.cos(pitch) + z * Math.sin(pitch);
    var f = 750 / (750 - towards), k = MM * s * f;
    return [W / 2 - camX * s + x1 * k, H / 2 - camY * s + sy * k];
  }
  function flat(x0, y0, x1, y1) { return [P(x0, y0, 0), P(x1, y0, 0), P(x1, y1, 0), P(x0, y1, 0)]; }
  // The nucleus on the screen: barium-138, 56 protons and 82 neutrons, in shells of 2, 14, 38 and 84.
  var NUCLEONS = (function () {
    var list = [], golden = Math.PI * (3 - Math.sqrt(5));
    [[2, 5], [14, 13], [38, 22], [84, 31]].forEach(function (shell) {
      for (var m = 0; m < shell[0]; m++) {
        var z = 1 - 2 * (m + 0.5) / shell[0], q = Math.sqrt(1 - z * z), th = m * golden;
        list.push({ x: shell[1] * q * Math.cos(th), y: shell[1] * q * Math.sin(th), z: shell[1] * z, mix: hash(list.length, 5, 2) });
      }
    });
    list.slice().sort(function (p, q) { return p.mix - q.mix; }).forEach(function (p, n) { p.proton = n < 56; });
    return list.sort(function (p, q) { return p.z - q.z; });
  })();
  function ball(light, mid, dark) { // one nucleon, drawn once and then copied
    var c = document.createElement('canvas'); c.width = c.height = 48;
    var x = c.getContext('2d'), gr = x.createRadialGradient(16, 15, 2, 24, 24, 23);
    gr.addColorStop(0, light); gr.addColorStop(0.4, mid); gr.addColorStop(1, dark);
    x.fillStyle = gr; x.beginPath(); x.arc(24, 24, 23, 0, TAU); x.fill();
    return c;
  }
  var PROTON = ball('#FFE3D6', '#FF8A66', '#B8432A'), NEUTRON = ball('#F4FAFF', '#A9C6EA', '#456A9C');

  function onPlane(o, ex, ey) { // draw in millimetres on a tilted plane: o = origin, ex and ey = one millimetre right and down
    g.transform(ex[0] - o[0], ex[1] - o[1], ey[0] - o[0], ey[1] - o[1], o[0], o[1]);
  }
  function rounded(at, x0, y0, x1, y1, r) { // corner points of a rounded rectangle, projected with at(x, y)
    var pts = [], k = 6;
    [[x1 - r, y0 + r, -0.25], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 0.25], [x0 + r, y0 + r, 0.5]].forEach(function (c) {
      for (var i = 0; i <= k; i++) { var th = (c[2] + i / k * 0.25) * TAU; pts.push(at(c[0] + r * Math.cos(th), c[1] + r * Math.sin(th))); }
    });
    return pts;
  }
  function wallpaper(L, q) { // a frosted-glass wallpaper, drawn on the plane of the screen
    var k, gr, glass = document.documentElement.getAttribute('data-glass') !== 'basic';
    poly(q, '#0B1B3A');
    g.save();
    g.beginPath(); q.forEach(function (p, n) { if (n) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.clip();
    onPlane(L(0, 110), L(1, 110), L(0, 109));
    [[-110, -70, 150, '88,196,221'], [115, 60, 160, '122,92,220'], [70, -95, 110, '47,111,216'], [-80, 90, 120, '32,120,190']].forEach(function (b) {
      gr = g.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
      gr.addColorStop(0, 'rgba(' + b[3] + ',.75)'); gr.addColorStop(1, 'rgba(' + b[3] + ',0)');
      g.fillStyle = gr; g.fillRect(-220, -160, 440, 320);
    });
    // the glass plate: a pale sheet with a bright edge
    g.beginPath(); if (g.roundRect) g.roundRect(-118, -80, 236, 160, 26); else g.rect(-118, -80, 236, 160);
    gr = g.createLinearGradient(-118, -80, 118, 80);
    gr.addColorStop(0, 'rgba(255,255,255,.34)'); gr.addColorStop(0.45, 'rgba(255,255,255,.10)'); gr.addColorStop(1, 'rgba(255,255,255,.20)');
    g.fillStyle = gr; if (glass) g.fill();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.3; g.stroke();
    for (k = 0; k < 3; k++) { g.beginPath(); g.ellipse(22, 0, 74, 26, k * Math.PI / 3, 0, TAU); g.stroke(); }
    NUCLEONS.forEach(function (p) { g.drawImage(p.proton ? PROTON : NEUTRON, 22 + p.x - 6.4, p.y - 6.4, 12.8, 12.8); });
    // the symbol, written the way nuclear physics writes it: mass number above, atomic number below
    if ('direction' in g) g.direction = 'ltr';
    g.fillStyle = '#FFFFFF'; g.textBaseline = 'alphabetic';
    g.textAlign = 'left'; g.font = '700 38px ' + C.font; g.fillText('Ba', -80, -34);
    g.textAlign = 'right'; g.font = '600 15px ' + C.font; g.fillText('138', -82, -52); g.fillText('56', -82, -29);
    // a soft reflection across the glass of the screen
    gr = g.createLinearGradient(-60, -110, 60, 110);
    gr.addColorStop(0, 'rgba(255,255,255,.13)'); gr.addColorStop(0.42, 'rgba(255,255,255,.04)'); gr.addColorStop(0.43, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(-220, -160, 440, 320);
    g.restore();
  }

  // The keys, row by row: [legend, width]. One unit is 19 mm; every row is 14.5 units wide.
  var KEYS = (function () {
    function ones(str) { return str.split('').map(function (c) { return [c, 1]; }); }
    var rows = [
      [['', 1.5]].concat(ones('            '), [['', 1]]),
      ones('`1234567890-=').concat([['', 1.5]]),
      [['', 1.5]].concat(ones('QWERTYUIOP[]\\')),
      [['', 1.75]].concat(ones("ASDFGHJKL;'"), [['', 1.75]]),
      [['', 2.25]].concat(ones('ZXCVBNM,./'), [['', 2.25]]),
      [['', 1], ['', 1], ['', 1], ['', 1.25], ['', 5], ['', 1.25], ['', 1]]
    ], U = 19, x0 = -14.5 * U / 2, list = [];
    rows.forEach(function (row, r) {
      var x = x0;
      row.forEach(function (k) { list.push({ x: x, y: -59 + r * 18.6, w: k[1] * U, h: 18.6, c: k[0].trim() }); x += k[1] * U; });
    });
    var ax = x0 + 11.5 * U, ay = -59 + 5 * 18.6; // the four arrow keys, half height
    [[0, 1], [1, 0], [1, 1], [2, 1]].forEach(function (k) { list.push({ x: ax + k[0] * U, y: ay + k[1] * 9.3, w: U, h: 9.3, c: '' }); });
    return list;
  })();

  function laptop() { // a 14-inch aluminium laptop
    var a = 1 - smooth(v, 0.95, 1.12);
    if (a <= 0) return;
    yaw = table(v, [[0, -0.95], [0.18, -0.42], [0.72, 0]]);
    pitch = table(v, [[0, 0.30], [0.18, 0.62], [0.72, Math.PI / 2]]);
    var lid = table(v, [[0, 0.85], [0.18, 1.88]]); // half open, then open
    var X0 = -156, X1 = 156, Y0 = -75, Y1 = 146, T = -11, i, gr, mm = MM * s;
    function D0(x, y) { return P(x, y, 0); }
    function L(x, l) { return P(x, Y0 + l * Math.cos(lid), l * Math.sin(lid)); }
    g.globalAlpha = a;
    // light from the screen on the desk, then the shadow right under the body
    var c = P(0, 40, T), r = 260 * mm, sh = g.createRadialGradient(c[0], c[1], r * 0.2, c[0], c[1], r);
    sh.addColorStop(0, 'rgba(88,196,221,.16)'); sh.addColorStop(1, 'rgba(88,196,221,0)');
    g.fillStyle = sh; g.fillRect(0, 0, W, H);
    poly(rounded(function (x, y) { return P(x, y, T - 5); }, X0 + 2, Y0 + 2, X1 + 3, Y1 + 5, 14), 'rgba(0,0,0,.55)');
    // body: the side wall follows the rounded corners, and each piece is lit by the way it faces
    var up = rounded(D0, X0, Y0, X1, Y1, 12), down = rounded(function (x, y) { return P(x, y, T); }, X0, Y0, X1, Y1, 12), n = up.length;
    for (i = 0; i < n; i++) {
      var m = (i + 1) % n, face = Math.floor(i / 7) + (i % 7) / 6, lit = Math.round(104 + 46 * Math.cos((face - 1.75) * Math.PI / 2)); // 0 = right wall, 1 = front wall
      var wall = 'rgb(' + lit + ',' + (lit + 3) + ',' + (lit + 9) + ')';
      poly([up[i], up[m], down[m], down[i]], wall, wall, 0.6);
    }
    var p0 = D0(X0, Y0), p1 = D0(X1, Y1);
    gr = g.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
    gr.addColorStop(0, '#9BA0A8'); gr.addColorStop(0.5, '#C6CAD0'); gr.addColorStop(1, '#AEB3BA');
    poly(up, gr, 'rgba(255,255,255,.55)', Math.max(0.6, 0.7 * mm));
    // keyboard, speakers and trackpad: they turn see-through as we go in
    var ka = a * (1 - smooth(v, 0.62, 0.9));
    if (ka > 0.01) {
      g.globalAlpha = ka;
      poly(rounded(D0, -140, -61.5, 140, 55, 5), '#0C0D10');
      KEYS.forEach(function (k) { poly(rounded(D0, k.x + 1.1, k.y + 0.9, k.x + k.w - 1.1, k.y + k.h - 0.9, 2), '#23252B', 'rgba(255,255,255,.10)', 0.6); });
      if (mm > 0.75) KEYS.forEach(function (k) { // legends, only when they are big enough to read
        if (!k.c) return;
        g.save(); onPlane(D0(k.x + k.w / 2, k.y + k.h / 2), D0(k.x + k.w / 2 + 1, k.y + k.h / 2), D0(k.x + k.w / 2, k.y + k.h / 2 + 1));
        if ('direction' in g) g.direction = 'ltr';
        g.fillStyle = '#DDE1E8'; g.font = '500 7px ' + C.font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k.c, 0, 0.5); g.restore();
      });
      [-1, 1].forEach(function (side) { // speaker holes beside the keyboard
        var x0 = side < 0 ? -152 : 143;
        if (mm < 0.75) { poly(rounded(D0, x0, -60, x0 + 9, 54, 1), 'rgba(40,43,50,.28)'); return; }
        g.fillStyle = 'rgba(30,33,40,.75)';
        for (var q = 0; q < 4; q++) for (var w = 0; w < 46; w++) { var h = P(x0 + 1 + q * 2.4, -59 + w * 2.5, 0), d = 1.1 * mm; g.fillRect(h[0] - d / 2, h[1] - d / 2 * Math.sin(pitch), d, d * Math.sin(pitch)); }
      });
      poly(rounded(D0, -65, 61, 65, 141, 5), '#B4B9C0', 'rgba(70,75,84,.75)', Math.max(0.7, 0.6 * mm));
      poly(rounded(D0, -24, 144.6, 24, 147, 1), 'rgba(60,64,72,.55)'); // the notch for the finger that lifts the lid
    }
    // the hinge and the lid
    g.globalAlpha = a * (1 - smooth(v, 0.72, 0.95));
    poly([D0(-128, Y0 + 0.5), D0(128, Y0 + 0.5), D0(128, Y0 + 6), D0(-128, Y0 + 6)], '#15171B');
    var inside = Math.sin(lid - pitch) > 0, plate = rounded(L, X0, 0, X1, 219, 11);
    poly(plate, inside ? '#050608' : '#B3B8C0', '#C3C8CF', Math.max(1, 1.6 * mm));
    if (inside) {
      wallpaper(L, rounded(L, X0 + 5, 11, X1 - 5, 214, 7));
      poly(rounded(L, -16, 207.5, 16, 216, 2.5), '#050608'); // camera notch
      var cam = L(0, 211.5); g.fillStyle = '#1E3A5C'; g.beginPath(); g.arc(cam[0], cam[1], Math.max(0.6, 1.3 * mm), 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }

  /* ============================================================
     Scene 2: from above
     ============================================================ */
  var baseY = 0, cosT = 1;
  function X(x) { return W / 2 + (x - camX) * s; }
  function Y(y) { return baseY + y * s * cosT; }
  function box(x0, y0, x1, y1, fill, stroke, lw) {
    var a = Math.max(X(x0), -20), b = Math.min(X(x1), W + 20), c = Math.max(Y(y0), -20), d = Math.min(Y(y1), H + 20);
    if (b <= a || d <= c) return;
    if (fill) { g.fillStyle = fill; g.fillRect(a, c, b - a, d - c); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.strokeRect(a, c, b - a, d - c); }
  }
  function chipPart(x0, y0, x1, y1) { // a black plastic chip with a light edge (mm)
    box(x0 * MM, y0 * MM, x1 * MM, y1 * MM, '#15181E', '#3A404C', 1);
    box((x0 + 0.8) * MM, (y0 + 0.8) * MM, (x0 + 1.8) * MM, (y0 + 1.8) * MM, '#4A515E');
  }
  function board() {
    var a = smooth(v, 0.62, 0.85) * (1 - smooth(v, 2.1, 2.4));
    if (a <= 0.01) return;
    g.globalAlpha = a;
    var i, j;
    box(-150 * MM, -66 * MM, 150 * MM, 146 * MM, '#0F3A33', '#1E6256', 2);
    // copper tracks
    g.strokeStyle = 'rgba(86,190,160,.30)'; g.lineWidth = Math.max(0.6, 0.35 * MM * s);
    g.beginPath();
    for (i = 0; i < 26; i++) {
      var ty = (-16 + i * 1.35) * MM; g.moveTo(X(20 * MM), Y(ty)); g.lineTo(X(26 * MM), Y(ty)); g.lineTo(X(30 * MM), Y(ty * 1.15)); g.lineTo(X(60 * MM), Y(ty * 1.15));
      var tx = (-15 + i * 1.3) * MM; g.moveTo(X(tx), Y(20 * MM)); g.lineTo(X(tx), Y(26 * MM)); g.lineTo(X(tx * 0.8), Y(29 * MM)); g.lineTo(X(tx * 0.8), Y(60 * MM));
    }
    g.stroke();
    for (i = 0; i < 2; i++) for (j = 0; j < 4; j++) chipPart(30 + i * 13, -23 + j * 12, 40.5 + i * 13, -13.5 + j * 12); // RAM
    chipPart(-22, 34, 22, 52); chipPart(28, 34, 58, 52);                                                                  // SSD
    for (i = 0; i < 7; i++) { // power parts beside the processor
      box((-32) * MM, (-19 + i * 5.7) * MM, (-26) * MM, (-14.6 + i * 5.7) * MM, '#596170', '#8A93A4', 1);
      box((-37) * MM, (-18.4 + i * 5.7) * MM, (-34.4) * MM, (-15.2 + i * 5.7) * MM, '#B99A62');
    }
    for (i = 0; i < 90; i++) { // tiny parts everywhere
      var px = (hash(i, 1, 1) - 0.5) * 280, py = -60 + hash(i, 2, 1) * 200;
      if (Math.abs(px - 1) < 24 && Math.abs(py - 1) < 24) continue;
      if (px > 27 && px < 60 && py > -26 && py < 55 || px < -24 && px > -40 && py > -22 && py < 24 || Math.abs(px) < 25 && py > 31 && py < 55) continue;
      box(px * MM, py * MM, (px + 1.6) * MM, (py + 0.8) * MM, i % 3 ? '#B59A6A' : '#22262E');
    }
    // the package (4 cm): a green plate with small parts around a bare piece of silicon
    box(-19 * MM, -19 * MM, 21 * MM, 21 * MM, '#1E5A3E', '#59A07D', 2);
    for (i = 0; i < 18; i++) {
      box((-15 + i * 1.8) * MM, -14 * MM, (-14.2 + i * 1.8) * MM, -12.6 * MM, '#C9B27E');
      box((-15 + i * 1.8) * MM, 14.6 * MM, (-14.2 + i * 1.8) * MM, 16 * MM, '#C9B27E');
    }
    g.globalAlpha = 1;
  }

  /* The die: blocks in millimetres. Which: core, cache, gpu, io */
  var BLOCKS = [];
  (function () {
    for (var i = 0; i < 4; i++) { BLOCKS.push({ x: -3 + i * 2, y: -1, w: 2, h: 2, k: 'core' }); BLOCKS.push({ x: -3 + i * 2, y: 2.4, w: 2, h: 2, k: 'core' }); }
    BLOCKS.push({ x: -3, y: 1.0, w: 8, h: 1.4, k: 'cache' });
    BLOCKS.push({ x: -3, y: -3.3, w: 8, h: 2.3, k: 'gpu' });
    BLOCKS.push({ x: -4, y: -4, w: 10, h: 0.7, k: 'io' }); BLOCKS.push({ x: -4, y: 4.4, w: 10, h: 1.6, k: 'io' });
    BLOCKS.push({ x: -4, y: -3.3, w: 1, h: 7.7, k: 'io' }); BLOCKS.push({ x: 5, y: -3.3, w: 1, h: 7.7, k: 'io' });
  })();
  var TONE = { core: [64, 92, 158], cache: [128, 86, 150], gpu: [40, 122, 130], io: [122, 98, 58] };
  // One core (mm, inside -1..1). ALU holds the point we zoom into.
  var UNITS = [
    { x: -0.95, y: -0.95, w: 0.8, h: 1.9, k: 'l2', c: [128, 86, 150] },
    { x: -0.08, y: -0.95, w: 1.03, h: 0.62, k: 'ctrl', c: [150, 104, 60] },
    { x: -0.08, y: -0.27, w: 0.66, h: 0.55, k: 'alu', c: [56, 112, 176] },
    { x: 0.64, y: -0.27, w: 0.31, h: 0.55, k: 'reg', c: [46, 140, 126] },
    { x: -0.08, y: 0.34, w: 1.03, h: 0.61, k: 'l1', c: [140, 80, 128] }
  ];
  function rgb(c, k, a) { return 'rgba(' + Math.round(c[0] * k) + ',' + Math.round(c[1] * k) + ',' + Math.round(c[2] * k) + ',' + (a === undefined ? 1 : a) + ')'; }

  // Blocks inside blocks: one set of rectangles per size; each set appears when it is big enough to see
  // and leaves when it fills the view, so there is always something new growing.
  function city(x0, y0, x1, y1, size, seed, c, regular) {
    var px = size * s, a = smooth(px, 5, 16) * (1 - smooth(px, W * 0.45, W * 1.1));
    if (a <= 0.01 || px * cosT < 1.5) return;
    var vx0 = Math.max(x0, camX - W / 2 / s), vx1 = Math.min(x1, camX + W / 2 / s);
    var vy0 = Math.max(y0, -baseY / s / cosT), vy1 = Math.min(y1, (H - baseY) / s / cosT);
    if (vx1 <= vx0 || vy1 <= vy0) return;
    var h = regular ? size * 0.5 : size;
    var i0 = Math.floor(vx0 / size), i1 = Math.ceil(vx1 / size), j0 = Math.floor(vy0 / h), j1 = Math.ceil(vy1 / h);
    if ((i1 - i0) * (j1 - j0) > 9000) return;
    for (var j = j0; j < j1; j++) for (var i = i0; i < i1; i++) {
      var r = hash(i, j, seed), wd = regular ? 0.86 : 0.55 + 0.4 * hash(i, j, seed + 1), ht = regular ? 0.7 : 0.45 + 0.5 * hash(i, j, seed + 2);
      var bx0 = Math.max(i * size, x0), by0 = Math.max(j * h, y0), bx1 = Math.min((i + wd) * size, x1), by1 = Math.min((j + ht) * h, y1);
      if (bx1 <= bx0 || by1 <= by0) continue;
      g.fillStyle = r > 0.9 && !regular ? 'rgba(236,200,120,' + (0.32 * a).toFixed(3) + ')' : rgb(c, regular ? 1.35 : 0.6 + r * 1.2, (0.55 * a).toFixed(3));
      g.fillRect(X(bx0), Y(by0), (bx1 - bx0) * s, (by1 - by0) * s * cosT);
    }
  }
  function wiresAbove() { // the top wires, seen from above: a mesh of copper lines
    [[24e-6, 3.2e-6, 3.9, 4.35], [6e-6, 1.0e-6, 4.05, 4.6]].forEach(function (m, n) {
      var px = m[0] * s, a = smooth(v, m[2] - 0.55, m[3] - 0.45) * 0.75;
      if (a <= 0.01 || px < 6) return;
      g.globalAlpha = a;
      var i0 = Math.floor(-W / 2 / px) - 1, i1 = Math.ceil(W / 2 / px) + 1, i;
      if (n === 0) for (i = i0; i <= i1; i++) box((i + 0.3) * m[0], -1, (i + 0.3) * m[0] + m[1], 1, '#A9683C', '#D99A63', 0.6);
      else {
        var j0 = Math.floor(-baseY / px / cosT) - 1, j1 = Math.ceil((H - baseY) / px / cosT) + 1;
        if (j1 - j0 < 400) for (i = j0; i <= j1; i++) box(-1, (i + 0.55) * m[0], 1, (i + 0.55) * m[0] + m[1], '#8C5632', '#B97A4C', 0.5);
      }
      g.globalAlpha = 1;
    });
  }
  function die() {
    if (v < 0.62 || v > 5.2) return;
    var bare = 1 - smooth(v, 1.2, 1.55), a = smooth(v, 0.62, 0.85), b;
    g.globalAlpha = a;
    box(-4 * MM, -4 * MM, 6 * MM, 6 * MM, '#0B0E18');
    BLOCKS.forEach(function (q) {
      var c = TONE[q.k];
      box((q.x + 0.05) * MM, (q.y + 0.05) * MM, (q.x + q.w - 0.05) * MM, (q.y + q.h - 0.05) * MM, rgb(c, 0.62));
      if (v > 1.15 && v < 3.2) {
        city((q.x + 0.05) * MM, (q.y + 0.05) * MM, (q.x + q.w - 0.05) * MM, (q.y + q.h - 0.05) * MM, q.k === 'gpu' ? 0.5 * MM : 0.33 * MM, 7, c, q.k !== 'core' && q.k !== 'io');
        if (q.k === 'core' && !(q.x === -1 && q.y === -1)) UNITS.forEach(function (u) {
          box((q.x + 1 + u.x) * MM, (q.y + 1 + u.y) * MM, (q.x + 1 + u.x + u.w) * MM, (q.y + 1 + u.y + u.h) * MM, rgb(u.c, 0.7, 0.75));
        });
      }
    });
    // our core and its units
    if (v > 1.15) UNITS.forEach(function (u, n) {
      var x0 = u.x * MM, y0 = u.y * MM, x1 = (u.x + u.w) * MM, y1 = (u.y + u.h) * MM, mem = u.k === 'l2' || u.k === 'l1';
      box(x0, y0, x1, y1, rgb(u.c, 0.66));
      city(x0, y0, x1, y1, 90e-6, 20 + n, u.c, mem);
      city(x0, y0, x1, y1, 26e-6, 30 + n, u.c, mem);
      city(x0, y0, x1, y1, 7e-6, 40 + n, u.c, mem);
      city(x0, y0, x1, y1, 1.9e-6, 50 + n, u.c, mem);
    });
    // before the "X-ray": the bare back of the silicon, a grey mirror
    if (bare > 0.01) {
      g.globalAlpha = a * bare;
      var gr = g.createLinearGradient(X(-4 * MM), Y(-4 * MM), X(6 * MM), Y(6 * MM));
      gr.addColorStop(0, '#5E6A80'); gr.addColorStop(0.45, '#C4CEDC'); gr.addColorStop(0.55, '#8E9AAE'); gr.addColorStop(1, '#4A5468');
      box(-4 * MM, -4 * MM, 6 * MM, 6 * MM, gr);
    }
    g.globalAlpha = a;
    box(-4 * MM, -4 * MM, 6 * MM, 6 * MM, null, 'rgba(210,222,240,.7)', 1.4);
    g.globalAlpha = 1;
    wiresAbove();
    // our core is outlined so we know where we are going
    b = smooth(v, 1.45, 1.7) * (1 - smooth(v, 2.6, 2.9));
    if (b > 0.01) { g.globalAlpha = b; box(-1 * MM, -1 * MM, 1 * MM, 1 * MM, null, C['sim-yellow'], 2); g.globalAlpha = 1; }
  }
  function compare() { // a hair and a red blood cell lying on the chip, only to compare sizes
    var a = smooth(v, 3.0, 3.5) * (1 - smooth(v, 4.25, 4.6));
    if (a <= 0.01) return;
    g.globalAlpha = a;
    var hx = 8e-6, hw = D.hairWidth, gr = g.createLinearGradient(X(hx), 0, X(hx + hw), 0), i;
    gr.addColorStop(0, '#2A1A10'); gr.addColorStop(0.25, '#7A5338'); gr.addColorStop(0.45, '#A98262'); gr.addColorStop(1, '#24160D');
    box(hx, -900e-6, hx + hw, 900e-6, gr);
    var sp = 8e-6, spx = sp * s;
    if (spx > 4) {
      g.strokeStyle = 'rgba(255,236,214,.28)'; g.lineWidth = 1.1; g.beginPath();
      for (i = Math.floor(-H / spx); i < H / spx; i++) for (var q = 0; q <= 12; q++) {
        var u = q / 6 - 1, px = X(hx + hw * q / 12), py = Y(i * sp) + spx * cosT * ((1 - u * u) * 0.5 + 0.12 * Math.sin(u * 5 + i * 1.7));
        if (q) g.lineTo(px, py); else g.moveTo(px, py);
      }
      g.stroke();
    }
    var cx = X(-27e-6), cy = Y(-13e-6), r = D.redCell / 2 * s, rg = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(r, 0.1));
    rg.addColorStop(0, '#6A1416'); rg.addColorStop(0.35, '#8E2023'); rg.addColorStop(0.7, '#DC5E55'); rg.addColorStop(1, '#6A1214');
    g.fillStyle = rg; g.beginPath(); g.ellipse(cx, cy, r, r * cosT, 0, 0, TAU); g.fill();
    g.globalAlpha = 1;
  }

  /* ============================================================
     Scene 3: the chip cut open, seen from the side. y = 0 is the channel; up is negative.
     ============================================================ */
  // wiring layers, from the transistors upwards
  var LAYERS = [], TOP = (function () {
    var y = -62 * NM;
    D.metalPitch.forEach(function (p, i) {
      p *= NM;
      var th = i > 15 ? p * 0.6 : p * 0.9, gap = i > 15 ? p * 0.35 : p * 0.8;
      LAYERS.push({ p: p, bottom: y, top: y - th, next: y - th - gap, along: i % 2 === 0 });
      y -= th + gap;
    });
    return -y;
  })();
  function FY(y) { return H / 2 + (y * Math.sin(tilt) - camY) * s; }

  function copper(y0, y1) {
    var gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, '#F0B07A'); gr.addColorStop(0.35, '#C97B45'); gr.addColorStop(1, '#7A431F');
    return gr;
  }
  function wires() {
    var a = 1 - smooth(v, 5.95, 6.22);
    if (a <= 0.01) return;
    g.globalAlpha = a;
    LAYERS.forEach(function (L, n) {
      var y0 = FY(L.top), y1 = FY(L.bottom), yn = FY(L.next), px = L.p * s;
      if (y1 < -5 || yn > H + 5) return;
      if (px < 2.4 || y1 - y0 < 1) { g.fillStyle = 'rgba(190,116,66,.45)'; g.fillRect(0, y0, W, Math.max(0.5, y1 - y0)); return; }
      g.fillStyle = copper(y0, y1);
      var i0 = Math.floor(-W / 2 / px) - 1, i1 = Math.ceil(W / 2 / px) + 1, i;
      if (L.along) { // wires that run from side to side, cut here and there
        for (i = Math.floor(i0 / 9); i <= Math.ceil(i1 / 9); i++) {
          var from = (i * 9 + 4 * hash(i, n, 3)) * px, len = (4 + 4.4 * hash(i, n, 4)) * px;
          if (hash(i, n, 5) > 0.12) g.fillRect(W / 2 + from, y0, len, y1 - y0);
        }
      } else for (i = i0; i <= i1; i++) if (hash(i, n, 6) > 0.1) g.fillRect(W / 2 + (i + 0.25) * px, y0, px * 0.5, y1 - y0); // wires that come towards us
      // vias: short posts that join this layer to the next one up
      if (n < LAYERS.length - 1) {
        var q = Math.max(px, LAYERS[n + 1].p * s);
        g.fillStyle = '#8E5229';
        for (i = Math.floor(-W / 2 / q) - 1; i <= Math.ceil(W / 2 / q) + 1; i++) if (hash(i, n, 7) < 0.42) g.fillRect(W / 2 + (i + 0.32) * q, yn, px * 0.36, y0 - yn + 1);
      }
    });
    g.globalAlpha = 1;
  }

  /* Transistors: fins of silicon run from left to right, gates run away from us and wrap the fins.
     ex = how much of the depth is shown (0 = flat cut, 1 = the 3D corner view). */
  var FIN_TOP = -12 * NM, FLOOR = FIN_TOP + D.finHeight, GATE_TOP = -45 * NM;
  function transistors() {
    var px = D.gatePitch * s;
    if (px < 1.2) return;
    var ex = smooth(v, 5.9, 6.3) * (1 - smooth(v, 6.38, 6.72)), ROWS = 3; // the corner view turns flat before stop 8
    var a = 1 - smooth(v, 7.5, 7.9), hl = D.gateLength / 2;
    function Q(x, y, d) { return [X(x) + d * 0.5 * s * ex, FY(y) - d * 0.36 * s * ex]; } // d = depth, away from us
    var i0 = Math.floor((camX - W / 2 / s) / D.gatePitch) - 2, i1 = Math.ceil((camX + W / 2 / s) / D.gatePitch) + 1, back = (ROWS - 0.5) * D.finPitch, hw = D.finWidth / 2;
    if (i1 - i0 > 260) return;
    // the floor between the fins (glass), running back
    if (ex > 0.02) poly([[0, FY(FLOOR)], [W, FY(FLOOR)], [W, Q(0, FLOOR, back)[1]], [0, Q(0, FLOOR, back)[1]]], '#223048');
    for (var i = i0; i <= i1; i++) {
      var xg = i * D.gatePitch, r = xg + hl, l = xg - hl, nx = xg + D.gatePitch - hl;
      // this gate's side wall, then the fins that come out of it, then the next gate covers their far end
      if (ex > 0.02) {
        poly([Q(r, GATE_TOP, 0), Q(r, GATE_TOP, back), Q(r, FLOOR, back), Q(r, FLOOR, 0)], '#5A6170');
        poly([Q(l, GATE_TOP, 0), Q(r, GATE_TOP, 0), Q(r, GATE_TOP, back), Q(l, GATE_TOP, back)], '#A7AEBB');
        for (var k = ROWS - 1; k >= 1; k--) {
          var d0 = k * D.finPitch - hw, d1 = k * D.finPitch + hw;
          poly([Q(r, FIN_TOP, d0), Q(nx, FIN_TOP, d0), Q(nx, FIN_TOP, d1), Q(r, FIN_TOP, d1)], '#8FD3E6');
          poly([Q(r, FIN_TOP, d0), Q(nx, FIN_TOP, d0), Q(nx, FLOOR, d0), Q(r, FLOOR, d0)], '#3C86A3');
        }
      }
      // front fin, cut through its middle: source / drain part
      if (ex > 0.02) poly([Q(r, FIN_TOP, 0), Q(nx, FIN_TOP, 0), Q(nx, FIN_TOP, hw), Q(r, FIN_TOP, hw)], '#9ADDEE');
      g.fillStyle = '#4FA3C2'; g.fillRect(X(r), FY(FIN_TOP), (nx - r) * s, (FLOOR - FIN_TOP) * s);
      // gate front: the metal above the fin, a thin insulating layer, then the channel under it
      var gt = FY(GATE_TOP), gb = FY(FIN_TOP), gr = g.createLinearGradient(X(l), 0, X(r), 0);
      gr.addColorStop(0, '#8C94A3'); gr.addColorStop(0.5, '#C3C9D4'); gr.addColorStop(1, '#7D8594');
      g.fillStyle = gr; g.fillRect(X(l), gt, D.gateLength * s, gb - gt);
      g.fillStyle = '#F0E3BE'; g.fillRect(X(l), gb - 2 * NM * s, D.gateLength * s, 2 * NM * s);
      g.fillStyle = '#2F6F8C'; g.fillRect(X(l), gb, D.gateLength * s, (FLOOR - FIN_TOP) * s);
    }
    // tungsten posts from the source and drain up to the first wires
    var ca = 1 - smooth(v, 5.95, 6.22);
    if (ca > 0.01 && px > 6) {
      g.globalAlpha = ca; g.fillStyle = '#7B8494';
      for (i = i0; i <= i1; i++) g.fillRect(X((i + 0.38) * D.gatePitch), FY(-62 * NM), 0.24 * D.gatePitch * s, 50 * NM * s);
      g.globalAlpha = 1;
    }
    return a;
  }

  /* Stop 8: one transistor alone, cut flat, with the same parts, colours and shape as the drawing in switch.js */
  function alone() {
    var a = smooth(v, 6.5, 6.8);
    if (a <= 0.01) return;
    var hl = D.gateLength / 2, side = D.gatePitch - D.gateLength, x0 = X(-hl - side), x1 = X(hl + side), l = X(-hl), r = X(hl);
    var top = FY(FIN_TOP), deep = FY(FIN_TOP + 26 * NM), low = FY(FLOOR), rad = 3 * NM * s, gr;
    function rr(x, y, w, h, fill) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, Math.min(rad, w / 2, h / 2)); else g.rect(x, y, w, h); g.fillStyle = fill; g.fill(); }
    g.globalAlpha = a;
    g.fillStyle = C['sim-panel']; g.fillRect(0, 0, W, H);
    gr = g.createLinearGradient(0, top, 0, low); gr.addColorStop(0, '#255A73'); gr.addColorStop(1, '#143444');
    rr(x0, top, x1 - x0, low - top, gr);
    rr(x0, top, l - x0, deep - top, '#4FA3C2'); rr(r, top, x1 - r, deep - top, '#4FA3C2');
    g.fillStyle = '#F0E3BE'; g.fillRect(l, top - 2 * NM * s, r - l, 2 * NM * s);
    rr(l, FY(GATE_TOP), r - l, top - 2 * NM * s - FY(GATE_TOP), '#8C94A3');
    g.globalAlpha = 1;
  }

  /* The silicon crystal: diamond structure, seen along a row of atoms ([110]), 3 layers deep. */
  var ATOMS = [], BONDS = [];
  (function () {
    var a = D.siA, R = 6.6 * NM, F = [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]], q2 = Math.SQRT1_2, n = Math.ceil(R / a) + 1, map = {};
    for (var i = -n; i <= n; i++) for (var j = -n; j <= n; j++) {
      if (Math.abs(i + j) > 3) continue;                         // stay near the plane of the picture
      for (var k = -n; k <= n; k++) F.forEach(function (f) {
        for (var b = 0; b < 2; b++) {
          var x = i + f[0] + b * .25, y = j + f[1] + b * .25, z = k + f[2] + b * .25;
          var p = { x: (x - y) * q2 * a, y: -z * a, z: (x + y) * q2 * a };
          if (Math.abs(p.z) < 0.4 * a && Math.abs(p.x) < R && Math.abs(p.y) < R) ATOMS.push(p);
        }
      });
    }
    ATOMS.sort(function (p, q) { return p.z - q.z; });
    var cell = D.siBond;
    function key(p) { return Math.round(p.x / cell) + ',' + Math.round(p.y / cell); }
    ATOMS.forEach(function (p, i) { (map[key(p)] = map[key(p)] || []).push(i); });
    ATOMS.forEach(function (p, i) {
      var cx = Math.round(p.x / cell), cy = Math.round(p.y / cell);
      for (var dx = -2; dx <= 2; dx++) for (var dy = -2; dy <= 2; dy++) (map[(cx + dx) + ',' + (cy + dy)] || []).forEach(function (m) {
        if (m <= i) return;
        var o = ATOMS[m], d = Math.hypot(o.x - p.x, o.y - p.y, o.z - p.z);
        if (d < D.siBond * 1.05) BONDS.push([i, m]);
      });
    });
  })();
  var ORIGIN = -1, NEXT = -1; // the atom at the centre and one neighbour, for the 0.235 nm label
  ATOMS.forEach(function (p, i) { if (Math.hypot(p.x, p.y, p.z) < 1e-12) ORIGIN = i; });
  BONDS.forEach(function (b) { var o = b[0] === ORIGIN ? b[1] : b[1] === ORIGIN ? b[0] : -1; if (o >= 0 && (NEXT < 0 || ATOMS[o].x > ATOMS[NEXT].x)) NEXT = o; });

  var sprite = document.createElement('canvas');
  (function () {
    sprite.width = sprite.height = 96;
    var c = sprite.getContext('2d'), gr = c.createRadialGradient(34, 32, 4, 48, 48, 46);
    gr.addColorStop(0, '#F2FBFF'); gr.addColorStop(0.3, '#8FD3E6'); gr.addColorStop(1, '#1F5F7D');
    c.fillStyle = gr; c.beginPath(); c.arc(48, 48, 46, 0, TAU); c.fill();
  })();
  function crystal() {
    var a = smooth(v, 7.95, 8.25);
    if (a <= 0.01) return;
    g.globalAlpha = a;
    g.fillStyle = '#0C2230'; g.fillRect(0, 0, W, H);
    var ang = calm() ? 0.2 : 0.2 + 0.12 * Math.sin(time * 0.5), ca = Math.cos(ang), sa = Math.sin(ang);
    var r = 0.062 * NM * s, m = r + 2;
    var pts = ATOMS.map(function (p) { return [X(p.x * ca + p.z * sa), FY(p.y), p.z]; });
    if (D.siBond * s > 12) {
      g.strokeStyle = 'rgba(150,205,225,.6)'; g.lineWidth = Math.max(1, r * 0.34);
      g.beginPath();
      BONDS.forEach(function (b) {
        var p = pts[b[0]], q = pts[b[1]];
        if (p[0] < -60 && q[0] < -60 || p[0] > W + 60 && q[0] > W + 60 || p[1] < -60 && q[1] < -60 || p[1] > H + 60 && q[1] > H + 60) return;
        g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]);
      });
      g.stroke();
    }
    pts.forEach(function (p) {
      if (p[0] < -m || p[0] > W + m || p[1] < -m || p[1] > H + m) return;
      var k = 1 + p[2] / D.siA * 0.35; // nearer atoms a little bigger
      g.drawImage(sprite, p[0] - r * k, p[1] - r * k, 2 * r * k, 2 * r * k);
    });
    g.globalAlpha = 1;
    var la = smooth(v, 8.45, 8.65);
    if (la > 0.01 && NEXT >= 0) {
      var p = pts[ORIGIN], q = pts[NEXT];
      g.globalAlpha = la; g.strokeStyle = C['sim-yellow']; g.lineWidth = 3;
      g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
      [p, q].forEach(function (o) { g.beginPath(); g.arc(o[0], o[1], r * 1.25, 0, TAU); g.stroke(); });
      text('\u20660.235 nm\u2069', Math.max(p[0], q[0]) + r + 60, (p[1] + q[1]) / 2, { colour: C['sim-yellow'], size: 15 });
      g.globalAlpha = 1;
    }
  }
  // before single atoms can be seen: the planes of atoms, 0.314 nm apart ({111} planes, 54.7 degrees to the horizontal)
  function planes() {
    var a = smooth(v, 7.1, 7.5) * (1 - smooth(v, 8.1, 8.3)) * 0.34;
    if (a <= 0.01) return;
    var y0 = Math.max(0, FY(FIN_TOP)), d = D.siA / Math.sqrt(3) * s, th = 54.74 * Math.PI / 180, dx = d / Math.sin(th), run = (H - y0) / Math.tan(th), i;
    g.save(); g.beginPath(); g.rect(0, y0, W, H - y0); g.clip();
    g.globalAlpha = a; g.strokeStyle = '#CFF1FB'; g.lineWidth = Math.max(0.6, d * 0.16);
    g.beginPath();
    var x0 = W / 2 - (H / 2 - y0) / Math.tan(th), n0 = Math.floor(-(x0 + run) / dx) - 1, n1 = Math.ceil((W + run - x0) / dx) + 1;
    for (i = n0; i <= n1; i++) { g.moveTo(x0 + i * dx, y0); g.lineTo(x0 + i * dx + run, H); }
    x0 = W / 2 + (H / 2 - y0) / Math.tan(th);
    for (i = Math.floor(-x0 / dx) - 1; i <= Math.ceil((W + run - x0) / dx) + 1; i++) { g.moveTo(x0 + i * dx, y0); g.lineTo(x0 + i * dx - run, H); }
    g.stroke(); g.restore(); g.globalAlpha = 1;
  }
  function side() {
    if (tilt <= 0.001) return;
    var y0 = Math.max(0, FY(-TOP)), a = smooth(v, 4.3, 4.6);
    g.globalAlpha = a;
    g.fillStyle = '#131A28'; g.fillRect(0, y0, W, H - y0);                         // the glass around the wires
    g.globalAlpha = 1;
    wires();
    // silicon underneath
    var ys = FY(FLOOR);
    if (ys < H) {
      var gr = g.createLinearGradient(0, ys, 0, ys + Math.max(40, 300 * NM * s));
      gr.addColorStop(0, '#2F6F8C'); gr.addColorStop(1, '#173B4D');
      g.fillStyle = gr; g.fillRect(0, Math.max(0, ys), W, H - Math.max(0, ys));
    }
    if (D.gatePitch * s < 6) { g.fillStyle = '#A9D8E6'; g.fillRect(0, FY(GATE_TOP), W, Math.max(1.5, 78 * NM * s)); }
    transistors();
    alone();
    planes();
    crystal();
  }

  /* ---------- labels ---------- */
  function br(ar, en) { return lang() === 'ar' ? ar + ' \u2066(' + en + ')\u2069' : ar; }
  function labels() {
    var a = near(1, 0.32), small = W < 520;
    if (a > 0) {
      pointer(t('c00.gCpu'), X(-9 * MM), Y(-9 * MM), W * 0.28, H * 0.12, a, C['sim-yellow']);
      pointer('RAM', X(35 * MM), Y(4 * MM), X(38 * MM), H * 0.86, a);
      pointer('SSD', X(8 * MM), Y(small ? 38 * MM : 34.4 * MM), W * 0.45, H * (small ? 0.9 : 0.86), a);
    }
    a = near(2, 0.42);
    if (a > 0) {
      g.globalAlpha = a;
      text(small ? t('c00.gCore') : br(t('c00.gCore'), 'core'), X(0), Y(0), { colour: C['sim-yellow'], size: small ? 11 : 13 });
      text(br(t('c00.gCache'), 'cache'), X(1 * MM), Y(1.7 * MM), { size: small ? 11 : 13 });
      text(br(t('c00.gGpu'), 'GPU'), X(1 * MM), Y(-2.1 * MM), { size: small ? 11 : 13 });
      if (!small) text(br(t('c00.gIo'), 'I/O'), X(1 * MM), Y(5.1 * MM), { size: small ? 11 : 13 });
      g.globalAlpha = 1;
      measure(X(-4 * MM), X(6 * MM), Math.min(H - 52, Y(6 * MM) + 16), t('c00.g1cm'), a * (Y(6 * MM) + 60 < H ? 1 : 0));
    }
    a = near(3, 0.42);
    if (a > 0) {
      g.globalAlpha = a;
      UNITS.forEach(function (u) { if (small && u.k === 'reg') return; text(t('c00.u_' + u.k), X((u.x + u.w / 2) * MM), Y((u.y + u.h / 2) * MM), { size: small ? 11 : 14, colour: u.k === 'alu' ? C['sim-yellow'] : null }); });
      g.globalAlpha = 1;
    }
    a = near(4, 0.35);
    if (a > 0) {
      g.globalAlpha = a;
      text(t('c00.gHair'), X(43e-6), H * 0.14, { size: small ? 12 : 14 });
      text(t('c00.gCell'), X(-27e-6), Y(-13e-6) - D.redCell / 2 * s - 18, { size: small ? 12 : 14 });
      g.globalAlpha = 1;
    }
    a = smooth(v, 4.3, 4.45) * (1 - smooth(v, 4.95, 5.15));
    if (a > 0) { g.globalAlpha = a; text(t('c00.gCut'), W / 2, H - 60, { colour: C['sim-yellow'], size: 14 }); g.globalAlpha = 1; }
    a = near(5, 0.35);
    if (a > 0) {
      pointer(br(t('c00.gWire'), 'copper'), X(-0.12e-6), FY((LAYERS[7].top + LAYERS[7].bottom) / 2), W * 0.26, H * 0.12, a, '#F0B07A');
      pointer(t('c00.gTrHere'), X(0.25e-6), FY(-20 * NM), W * 0.66, H * 0.93, a, C['sim-yellow']);
    }
    a = near(6, 0.2);
    if (a > 0) {
      measure(X(0), X(D.gatePitch), FY(FLOOR) + 40, '\u206650 nm\u2069', a);
      pointer(t('c00.gOne'), X(-D.gatePitch), FY(-30 * NM), W * 0.3, H * 0.12, a);
    }
    a = near(7, 0.3);
    if (a > 0) {
      var fs = small ? 12 : 14, mid = FY(FIN_TOP + 13 * NM), sideX = (D.gateLength / 2 + (D.gatePitch - D.gateLength) / 2);
      pointer(br(t('c00.gGate'), 'gate'), X(0), FY(-36 * NM), X(0), FY(GATE_TOP) - 34, a, C['sim-yellow']);
      g.globalAlpha = a;
      text(t('c00.swSrc'), X(-sideX), mid, { size: fs }); text(t('c00.swDrn'), X(sideX), mid, { size: fs });
      g.globalAlpha = 1;
      pointer(br(t('c00.gChan'), 'channel'), X(0), FY(FIN_TOP + 3 * NM), X(0), FY(FIN_TOP + 35 * NM), a);
    }
  }

  /* ---------- scale bar (1-2-5 rule) ---------- */
  var UNIT = [[0, 'm'], [-2, 'cm'], [-3, 'mm'], [-6, 'µm'], [-9, 'nm'], [-12, 'pm']];
  function fmt(m) {
    for (var i = 0; i < UNIT.length; i++) { var x = m / Math.pow(10, UNIT[i][0]); if (x >= 0.9995) return Number(x.toPrecision(2)) + ' ' + UNIT[i][1]; }
    return m + ' m';
  }
  function scaleBar() {
    var x = W / s * 0.22, e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e), len = (m >= 5 ? 5 : m >= 2 ? 2 : 1) * Math.pow(10, e), px = len * s, y = H - 16;
    g.fillStyle = 'rgba(8,10,16,.78)'; g.fillRect(8, H - 44, Math.max(px, 50) + 24, 36);
    g.strokeStyle = C['sim-text']; g.lineWidth = 2; g.beginPath(); g.moveTo(20, y - 6); g.lineTo(20, y); g.lineTo(20 + px, y); g.lineTo(20 + px, y - 6); g.stroke();
    if ('direction' in g) g.direction = 'ltr';
    g.font = '600 12px ' + C.font; g.fillStyle = C['sim-text']; g.textAlign = 'center'; g.textBaseline = 'bottom';
    g.fillText(fmt(len), 20 + Math.max(px, 26) / 2, y - 5);
  }

  /* ---------- one frame ---------- */
  function draw() {
    resize();
    if (!W || !H) return;
    var w = Math.pow(10, -v); s = W / w;
    tilt = smooth(v, 4.4, 5.0) * Math.PI / 2; cosT = Math.cos(tilt);
    // the laptop starts on the left; later the view shifts so the interesting part stays in the middle
    camX = w * table(v, [[0, 0.16], [0.18, 0.02], [0.7, 0]]) + 1 * MM * smooth(v, 0.7, 1.0) * (1 - smooth(v, 1.75, 2.5));
    camY = (H / s) * table(v, [[0, -0.10], [0.18, -0.15], [0.72, 0], [4.4, 0], [5.4, -0.30], [5.75, -0.30], [6.3, -0.08], [6.9, -0.10], [7.5, 0]]) + 1 * MM * smooth(v, 0.7, 1.0) * (1 - smooth(v, 1.75, 2.5));
    baseY = FY(-TOP);
    g.globalAlpha = 1; g.fillStyle = C['sim-panel']; g.fillRect(0, 0, W, H);
    laptop();
    if (v < 5.2 && cosT > 0.01) {
      board(); die(); compare();
      var cut = smooth(v, 4.2, 4.4);
      if (cut > 0) { g.globalAlpha = cut; g.fillStyle = C['sim-panel']; g.fillRect(0, baseY, W, H - baseY); g.globalAlpha = 1; } // the front half is taken away
    }
    side();
    outline();
    labels();
    scaleBar();
  }

  /* ---------- the names on the chip (stops 3 and 4): one line each, press one to outline it ---------- */
  // [which block, the lesson that explains it]
  var NAMES = { 2: [['core', '06'], ['cache', '05'], ['gpu', '06 · 09'], ['io', null]], 3: [['alu', '04'], ['ctrl', '06'], ['reg', '05 · 06'], ['l1', '05'], ['l2', '05']] };
  var picked = null;
  function blocksOf(k) { return k === 2 ? BLOCKS : k === 3 ? UNITS : []; }
  function outline() {
    var k = currentStop(), a = near(k, 0.42);
    if (!picked || a <= 0) return;
    g.globalAlpha = a;
    blocksOf(k).forEach(function (q) { if (q.k === picked) box(q.x * MM, q.y * MM, (q.x + q.w) * MM, (q.y + q.h) * MM, null, C['sim-text'], 3); });
    g.globalAlpha = 1;
  }
  function pick(name) {
    var hud = stage.querySelector('.l01-hud');
    hud.style.minHeight = hud.offsetHeight + 'px'; // a shorter text must not move the drawing under the finger
    picked = picked === name ? null : name;
    Array.prototype.forEach.call($('d-names-list').querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-k') === picked)); });
    $('d-desc').textContent = picked ? t('c00.n_' + picked) + ': ' + t('c00.d_' + picked) : t('c00.s' + (currentStop() + 1) + 'd');
    dirty = true;
  }
  function buildNames(k) {
    var list = $('d-names-list'), names = NAMES[k];
    picked = null; list.innerHTML = '';
    stage.querySelector('.l01-hud').style.minHeight = '';
    $('d-names').hidden = !names; $('d-names-ex').hidden = k !== 3; $('d-wires').hidden = k !== 5;
    (names || []).forEach(function (n) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.setAttribute('data-k', n[0]); b.setAttribute('aria-pressed', 'false');
      [['b', t('c00.n_' + n[0])], ['small', n[1] ? t('c00.lesson', { n: n[1] }) : ''], ['span', t('c00.d_' + n[0])]].forEach(function (e) {
        if (!e[1]) return;
        var el = document.createElement(e[0]); el.textContent = e[1]; b.appendChild(el); b.appendChild(document.createTextNode(' '));
      });
      b.addEventListener('click', function () { pick(n[0]); });
      li.appendChild(b); list.appendChild(li);
    });
  }
  function hit(e) { // which named block is under the pointer?
    var r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, k = currentStop(), found = null;
    if (tween || !NAMES[k] || near(k, 0.42) <= 0) return null;
    blocksOf(k).forEach(function (q) { if (x >= X(q.x * MM) && x <= X((q.x + q.w) * MM) && y >= Y(q.y * MM) && y <= Y((q.y + q.h) * MM)) found = q.k; });
    return found;
  }
  canvas.addEventListener('click', function (e) { var k = hit(e); if (k) { halt(); pick(k); } });
  canvas.addEventListener('mousemove', function (e) { canvas.style.cursor = hit(e) ? 'pointer' : ''; });

  /* ---------- the text around the canvas ---------- */
  function currentStop() { var k = 0; for (var i = 0; i < STOPS.length; i++) if (v >= STOPS[i] - 0.18) k = i; return k; }
  function updateText(force) {
    var w = Math.pow(10, -v), e = Math.floor(-v + 1e-9), k = currentStop();
    $('d-width').textContent = fmt(w);
    $('d-sci').textContent = (Math.round(w / Math.pow(10, e) * 10) / 10).toFixed(1) + ' × 10' + window.PL.sup(e) + ' m';
    if (k !== lastStop || force) {
      lastStop = k;
      $('d-name').textContent = t('c00.s' + (k + 1) + 'n');
      $('d-desc').textContent = t('c00.s' + (k + 1) + 'd');
      buildNames(k);
      $('d-badge').textContent = LESSONS[k] ? t('c00.inLesson', { n: LESSONS[k] }) : t('c00.inNuclear');
      canvas.setAttribute('aria-label', t('c00.canvasAria') + ': ' + t('c00.s' + (k + 1) + 'n'));
      Array.prototype.forEach.call(stopsBox.children, function (b, i) { if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      var cur = stopsBox.children[k];
      if (cur && stopsBox.scrollWidth > stopsBox.clientWidth) stopsBox.scrollLeft += cur.getBoundingClientRect().left - stopsBox.getBoundingClientRect().left - 40;
    }
    prevBtn.disabled = v <= STOPS[0] + 0.01;
    nextBtn.disabled = v >= STOPS[STOPS.length - 1] - 0.01;
    if (Math.abs(+slider.value - v) > 0.005) slider.value = v.toFixed(2);
    slider.setAttribute('aria-valuetext', fmt(w));
    playBtn.textContent = playing ? t('c00.pause') : v >= STOPS[STOPS.length - 1] - 0.01 ? t('c00.again') : t('c00.play');
  }
  function buildStops() {
    stopsBox.innerHTML = '';
    STOPS.forEach(function (sv, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = t('c00.s' + (i + 1) + 'n');
      b.addEventListener('click', function () { playing = false; goTo(sv); });
      stopsBox.appendChild(b);
    });
  }

  /* ---------- motion ---------- */
  function goTo(target) {
    var dist = Math.abs(target - v);
    if (dist < 0.001) { tween = null; return; }
    if (calm()) tween = { to: target, start: time, dur: 0.6, fade: true, from: v };
    else tween = { from: v, to: target, start: time, dur: v < 0.02 && target === STOPS[0] ? 3 : clamp(dist * 2.6, 1.6, 6.5) };
  }
  function step(dt) {
    time += dt;
    if (tween) {
      var u = clamp((time - tween.start) / tween.dur, 0, 1);
      if (tween.fade) { v = u < 0.5 ? tween.from : tween.to; canvas.style.opacity = Math.abs(1 - 2 * u).toFixed(2); }
      else v = lerp(tween.from, tween.to, ease(u));
      if (u >= 1) { v = tween.to; tween = null; canvas.style.opacity = ''; dwellUntil = time + 4.5; }
      return true;
    }
    if (playing && time >= dwellUntil) {
      var n = nextFrom(v);
      if (n === null) playing = false; else goTo(n);
      return true;
    }
    return false;
  }
  function nextFrom(x) { for (var i = 0; i < STOPS.length; i++) if (STOPS[i] > x + 0.01) return STOPS[i]; return null; }
  function prevFrom(x) { for (var i = STOPS.length - 1; i >= 0; i--) if (STOPS[i] < x - 0.01) return STOPS[i]; return null; }
  function halt() { playing = false; tween = null; canvas.style.opacity = ''; }

  playBtn.addEventListener('click', function () {
    if (playing) halt();
    else { playing = true; if (v >= STOPS[STOPS.length - 1] - 0.01) v = V_MIN; dwellUntil = time; }
    dirty = true;
  });
  nextBtn.addEventListener('click', function () { playing = false; var n = nextFrom(tween ? tween.to : v); if (n !== null) goTo(n); });
  prevBtn.addEventListener('click', function () { playing = false; var p = prevFrom(tween ? tween.to : v); if (p !== null) goTo(p); });
  slider.addEventListener('input', function () { halt(); v = clamp(+slider.value, V_MIN, V_MAX); dirty = true; });
  if (stage.requestFullscreen && document.fullscreenEnabled) {
    fullBtn.hidden = false;
    fullBtn.addEventListener('click', function () { if (document.fullscreenElement) document.exitFullscreen(); else stage.requestFullscreen(); });
  }
  document.addEventListener('langchange', function () { buildStops(); updateText(true); dirty = true; });
  document.addEventListener('themechange', function () { readColours(); dirty = true; });
  document.addEventListener('glasschange', function () { dirty = true; });
  window.addEventListener('resize', function () { dirty = true; });
  if (window.ResizeObserver) new ResizeObserver(function () { dirty = true; }).observe(canvas);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { dirty = true; });

  /* ---------- draw only when something changes and the canvas is on screen (saves battery) ---------- */
  var visible = true, last = performance.now();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(canvas);
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (visible) {
      var moved = step(dt), alive = v > 7.95 && !calm(); // the crystal sways a little
      if (moved || dirty || alive) { dirty = false; draw(); updateText(); }
    }
    requestAnimationFrame(frame);
  }
  readColours(); buildStops(); updateText(true);
  requestAnimationFrame(frame);
  // for testing in the browser console: C00_dive.set(6.9)
  window.C00_dive = { stops: STOPS, set: function (x) { halt(); v = clamp(x, V_MIN, V_MAX); dirty = true; }, get: function () { return v; } };
})();
