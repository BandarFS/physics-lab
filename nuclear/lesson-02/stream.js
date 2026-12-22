/* ============================================================
   05.1.02 Lesson 02: view A of section 3, "inside the foil".
   Both models side by side in one picture: Thomson on top, Rutherford
   below. The same particles (same heights, same moment) enter both,
   so the student compares with the eye, not from memory.
   It shows WHY the models differ; the true numbers are in view B
   (the ring screen, sim.js).
   Not to scale, on purpose, and the page says so:
     Thomson:    the deflection is drawn 400 times larger
                 (the real one is about 0.012° per atom, see PL.Charged.thomson).
     Rutherford: the nucleus is drawn far larger (the real one is about
                 20 000 times smaller than the atom), so more particles
                 turn here than in the real foil.
   Colours come from css/site.css (D20).
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;
  var cv = document.getElementById('l02-stream');
  if (!cv) return;
  var $ = function (id) { return document.getElementById(id); };
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var g = cv.getContext('2d');
  var bg = document.createElement('canvas'), gb = bg.getContext('2d');   // atoms and labels, drawn once

  var C = {};
  function readColours() {
    var cs = getComputedStyle(document.documentElement);
    ['sim-panel', 'sim-grid', 'sim-line', 'sim-muted', 'sim-text', 'sim-blue', 'sim-yellow', 'warm']
      .forEach(function (k) { C[k] = (cs.getPropertyValue('--c-' + k) || '').trim() || '#888'; });
    C.font = (cs.getPropertyValue('--font-main') || 'sans-serif').trim();
  }
  function rgba(hex, a) {
    var h = hex.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  readColours();

  /* ---------- the two lanes ---------- */
  var V = 2.4;                        // speed, px per frame
  var D_R = 0.11;                     // Rutherford: closest approach head on, px (real d/R_atom ≈ 2e-4)
  var NUC = 2.2;                      // drawn radius of the nucleus (enlarged)
  var MAG_T = 400;                    // Thomson: turns drawn this many times larger
  var TH_MAX = 0.012 * MAG_T * Math.PI / 180;   // largest turn per atom as drawn (real 0.012°, PL.Charged.thomson)
  var NCOL = 3, TAIL = 60, BIG = 10 * Math.PI / 180;
  var W = 0, H = 0, dpr = 1, Ra = 16, dx = 0, x0 = 0, LH = 0, GAP = 8;
  var lanes = [
    { model: 'thomson', top: 0, parts: [], n: [0, 0, 0] },
    { model: 'rutherford', top: 0, parts: [], n: [0, 0, 0] }
  ];

  function layout() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    [cv, bg].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
    [g, gb].forEach(function (x) { x.setTransform(dpr, 0, 0, dpr, 0, 0); });
    LH = (H - GAP) / 2;
    lanes[0].top = 0; lanes[1].top = LH + GAP;
    Ra = Math.max(13, Math.min(22, LH / 9));
    dx = Math.sqrt(3) * Ra;
    x0 = W * 0.3 - dx * (NCOL - 1) / 2;
    lanes.forEach(function (L) { L.parts = []; });
    drawBg();
  }

  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function eachAtom(fn) {
    for (var i = 0; i < NCOL; i++) for (var y = (i % 2 ? Ra : 0); y < LH + Ra; y += 2 * Ra) fn(x0 + i * dx, y, i * 131 + Math.round(y) * 17 + 7);
  }

  function drawBg() {
    gb.clearRect(0, 0, W, H);
    lanes.forEach(function (L, li) {
      gb.save(); gb.translate(0, L.top);
      gb.beginPath(); gb.rect(0, 0, W, LH); gb.clip();
      gb.fillStyle = C['sim-panel']; gb.fillRect(0, 0, W, LH);
      eachAtom(function (x, y, s) {
        var r = seeded(s);
        if (L.model === 'thomson') {
          var gr = gb.createRadialGradient(x, y, 0, x, y, Ra);
          gr.addColorStop(0, rgba(C.warm, 0.34)); gr.addColorStop(1, rgba(C.warm, 0.12));
          gb.fillStyle = gr; gb.beginPath(); gb.arc(x, y, Ra - 0.8, 0, 7); gb.fill();
          gb.strokeStyle = rgba(C.warm, 0.5); gb.lineWidth = 1; gb.stroke();
        } else {
          gb.strokeStyle = rgba(C['sim-muted'], 0.4); gb.lineWidth = 1; gb.setLineDash([3, 4]);
          gb.beginPath(); gb.arc(x, y, Ra - 0.8, 0, 7); gb.stroke(); gb.setLineDash([]);
          gb.fillStyle = C.warm; gb.beginPath(); gb.arc(x, y, NUC, 0, 7); gb.fill();
        }
        gb.fillStyle = rgba(C['sim-text'], 0.5);
        for (var k = 0; k < 4; k++) {
          var t = r() * 6.283, q = Math.sqrt(0.15 + 0.7 * r()) * (Ra - 4);
          gb.beginPath(); gb.arc(x + Math.cos(t) * q, y + Math.sin(t) * q, 1.1, 0, 7); gb.fill();
        }
      });
      gb.restore();
    });
    gb.fillStyle = C['sim-line']; gb.fillRect(0, LH, W, GAP);
  }
  function round(x, a, b, w, h, r) {
    x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
  }

  /* ---------- motion (lane coordinates) ---------- */
  function nearest(p) {
    var best = null, i0 = Math.round((p.x - x0) / dx);
    for (var c = i0 - 1; c <= i0 + 1; c++) {
      if (c < 0 || c >= NCOL) continue;
      var o = c % 2 ? Ra : 0, j = Math.round((p.y - o) / (2 * Ra)), ax = x0 + c * dx, ay = o + j * 2 * Ra;
      var r2 = (p.x - ax) * (p.x - ax) + (p.y - ay) * (p.y - ay);
      if (r2 < Ra * Ra && (!best || r2 < best.r2)) best = { x: ax, y: ay, r2: r2 };
    }
    return best;
  }
  function accel(model, p, a) {      // force from the atom the particle is inside; outside, the atom is neutral
    var ex = p.x - a.x, ey = p.y - a.y, r = Math.sqrt(ex * ex + ey * ey) || 1e-6, f;
    if (model === 'rutherford') f = 0.5 * V * V * D_R / (r * r);     // Coulomb, with ½mv² = k/d
    else f = (TH_MAX * V * V / Ra) * r / Ra;                          // uniform positive sphere, ∝ r
    return [f * ex / r, f * ey / r, r];
  }
  function move(model, p) {
    var a = nearest(p);
    if (!a) { p.x += p.vx; p.y += p.vy; return; }
    var left = 1;                     // one frame, cut into small steps near a nucleus
    while (left > 0) {
      var f = accel(model, p, a), sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 1e-9;
      var am = Math.sqrt(f[0] * f[0] + f[1] * f[1]) || 1e-9;
      var dt = Math.min(left, Math.max(0.0005, Math.min(0.08 * f[2] / sp, 0.1 * Math.sqrt(f[2] / am))));
      p.vx += f[0] * dt * 0.5; p.vy += f[1] * dt * 0.5;
      p.x += p.vx * dt; p.y += p.vy * dt;
      f = accel(model, p, a);
      p.vx += f[0] * dt * 0.5; p.vy += f[1] * dt * 0.5;
      left -= dt;
      var b = nearest(p); if (!b) break; a = b;
    }
  }

  function step() {
    if (Math.random() < (W > 600 ? 0.55 : 0.4)) {
      var y = LH * (0.03 + 0.94 * Math.random());              // the same particle enters both lanes
      lanes.forEach(function (L) { L.parts.push({ x: -2, y: y, vx: V, vy: 0, h: [], th: 0 }); });
    }
    lanes.forEach(function (L) {
      L.parts.forEach(function (p) {
        p.h.push(p.x, p.y); if (p.h.length > TAIL * 2) p.h.splice(0, 2);
        move(L.model, p);
        p.th = Math.max(p.th, Math.abs(Math.atan2(p.vy, p.vx)));
      });
      L.parts = L.parts.filter(function (p) {
        var out = p.x < -6 || p.x > W + 6 || p.y < -6 || p.y > LH + 6;
        if (out) L.n[cls(L, p)]++;
        return !out;
      });
    });
  }

  function cls(L, p) {               // counted by the TRUE angle: Thomson's drawn turn is MAG_T times too big
    var th = L.model === 'thomson' ? p.th / MAG_T : p.th;
    return th > Math.PI / 2 ? 2 : th > BIG ? 1 : 0;
  }

  /* ---------- drawing ---------- */
  function trails(L, kind) {          // kind 0: small turn, 1: large turn, 2: bounced back
    var col = kind === 2 ? C['sim-yellow'] : C['sim-blue'];
    [[0, kind ? 0.35 : 0.2], [1, kind ? 1 : 0.7]].forEach(function (seg) {
      g.strokeStyle = rgba(col, seg[1]); g.lineWidth = kind ? 2.2 : 1.3; g.beginPath();
      L.parts.forEach(function (p) {
        var c = cls(L, p);
        if (c !== kind) return;
        var h = p.h, m = (h.length >> 2) << 1, a = seg[0] ? m : 0, b = seg[0] ? h.length : m + 2;
        if (b - a < 4) return;
        g.moveTo(h[a], h[a + 1]);
        for (var q = a + 2; q < b; q += 2) g.lineTo(h[q], h[q + 1]);
        if (seg[0]) g.lineTo(p.x, p.y);
      });
      g.stroke();
    });
  }
  function render() {
    g.drawImage(bg, 0, 0, W, H);
    g.lineCap = 'round'; g.lineJoin = 'round';
    lanes.forEach(function (L) {
      g.save(); g.translate(0, L.top); g.beginPath(); g.rect(0, 0, W, LH); g.clip();
      trails(L, 0); trails(L, 1); trails(L, 2);
      g.fillStyle = C['sim-text'];
      L.parts.forEach(function (p) { g.beginPath(); g.arc(p.x, p.y, 1.5, 0, 7); g.fill(); });
      tag(L.model === 'rutherford');
      g.restore();
    });
  }
  function tag(li) {
    // lane name and what is enlarged
    var name = PL.t(li ? 'l02.mR' : 'l02.mT'), tag = PL.t(li ? 'l02.stTagR' : 'l02.stTagT');
    g.font = '600 13px ' + C.font; g.textBaseline = 'middle'; g.textAlign = 'left';
    var w1 = g.measureText(name).width;
    g.font = '11px ' + C.font;
    var w2 = g.measureText(tag).width, bw = Math.max(w1, w2) + 16;
    g.fillStyle = rgba(C['sim-panel'], 0.85); round(g, 6, 6, bw, 38, 8); g.fill();
    g.font = '600 13px ' + C.font; g.fillStyle = C['sim-text']; g.fillText(name, 14, 17);
    g.font = '11px ' + C.font; g.fillStyle = C['sim-yellow']; g.fillText(tag, 14, 34);
  }
  var shown = '';
  function counts() {
    var key = lanes.map(function (L) { return L.n.join(','); }).join(';');
    if (key === shown) return; shown = key;
    lanes.forEach(function (L, li) {
      for (var k = 0; k < 3; k++) $('l02-sc' + li + k).textContent = PL.iso(L.n[k].toLocaleString('en-US'));
    });
  }

  /* ---------- loop: only while visible and not paused ---------- */
  var running = !REDUCE, visible = true, raf = 0, frame = 0;
  var btn = $('l02-stream-play');
  function label() {
    btn.textContent = PL.t(running ? 'l02.stPause' : 'l02.stPlay');
    btn.setAttribute('aria-pressed', String(!running));
  }
  function tick() {
    raf = 0;
    if (!running || !visible || document.hidden) return;
    step(); render();
    if (++frame % 10 === 0) counts();
    raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function restart() {
    lanes.forEach(function (L) { L.parts = []; L.n = [0, 0, 0]; });
    if (!running) for (var i = 0; i < 700; i++) step();   // reduced motion or paused: a full still picture
    render(); counts(); kick();
  }
  btn.addEventListener('click', function () { running = !running; label(); kick(); });
  $('l02-stream-reset').addEventListener('click', restart);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; kick(); }, { rootMargin: '60px' }).observe(cv);
  }
  document.addEventListener('visibilitychange', kick);
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (cv.clientWidth === W && cv.clientHeight === H) return; layout(); restart(); }, 150);
  });
  document.addEventListener('themechange', function () { readColours(); drawBg(); render(); });
  document.addEventListener('langchange', function () { setTimeout(function () { label(); drawBg(); render(); shown = ''; counts(); }, 0); });

  layout(); label(); restart();
})();
