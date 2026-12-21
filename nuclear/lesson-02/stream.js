/* ============================================================
   05.1.02 Lesson 02: view A of section 3, "inside the foil".
   Alpha particles stream through a few columns of gold atoms.
   It shows WHY the two models differ; the true numbers are in view B
   (the ring screen) in sim.js, which also owns the model switch and
   calls window.L02Stream.setModel(m).
   Not to scale, on purpose, and the page says so:
     Thomson:    the deflection is drawn about 250 times larger
                 (the real one is about 0.012° per atom, see PL.Charged.thomson).
     Rutherford: the nucleus is drawn far larger (the real one is about
                 20 000 times smaller than the atom), so far more particles
                 turn here than in the real foil.
   Colours come from css/site.css (D20).
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;
  var cv = document.getElementById('l02-stream');
  if (!cv) return;
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var g = cv.getContext('2d');
  var atoms = document.createElement('canvas'), ga = atoms.getContext('2d');   // the atoms, drawn once

  var C = {};
  function readColours() {
    var cs = getComputedStyle(document.documentElement);
    ['sim-panel', 'sim-grid', 'sim-muted', 'sim-text', 'sim-blue', 'sim-yellow', 'warm']
      .forEach(function (k) { C[k] = (cs.getPropertyValue('--c-' + k) || '').trim() || '#888'; });
    C.font = (cs.getPropertyValue('--font-main') || 'sans-serif').trim();
  }
  function rgba(hex, a) {
    var h = hex.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  readColours();

  /* ---------- geometry (CSS pixels) ---------- */
  var model = 'thomson', W = 0, H = 0, dpr = 1, Ra = 20, list = [], parts = [];
  var V = 2.4;                 // speed in px per frame
  var D_R = 0.16;              // Rutherford: closest approach (head on) in px. Real d/R_atom is about 2e-4.
  var NUC = 2.3;               // drawn radius of the nucleus (enlarged)
  var TH_MAX = 3 * Math.PI / 180;     // Thomson: largest turn per atom as drawn (real 0.012°, so ×250)
  var NCOL = 3, x0 = 0, dx = 0;

  function layout() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    [cv, atoms].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
    [g, ga].forEach(function (x) { x.setTransform(dpr, 0, 0, dpr, 0, 0); });
    Ra = Math.max(15, Math.min(26, H / 13));
    dx = Math.sqrt(3) * Ra;                       // close-packed columns
    x0 = W * 0.52 - dx * (NCOL - 1) / 2;
    list = [];
    for (var i = 0; i < NCOL; i++) {
      for (var y = (i % 2 ? Ra : 0); y < H + Ra; y += 2 * Ra) list.push({ x: x0 + i * dx, y: y, s: (i * 131 + Math.round(y) * 17) % 997 });
    }
    parts = [];
    drawAtoms();
  }

  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  function drawAtoms() {
    ga.clearRect(0, 0, W, H);
    list.forEach(function (a) {
      var r = seeded(a.s + 7);
      if (model === 'thomson') {
        var gr = ga.createRadialGradient(a.x, a.y, 0, a.x, a.y, Ra);
        gr.addColorStop(0, rgba(C.warm, 0.34)); gr.addColorStop(1, rgba(C.warm, 0.12));
        ga.fillStyle = gr; ga.beginPath(); ga.arc(a.x, a.y, Ra - 0.8, 0, 7); ga.fill();
        ga.strokeStyle = rgba(C.warm, 0.5); ga.lineWidth = 1; ga.stroke();
      } else {
        ga.strokeStyle = rgba(C['sim-muted'], 0.45); ga.lineWidth = 1; ga.setLineDash([3, 4]);
        ga.beginPath(); ga.arc(a.x, a.y, Ra - 0.8, 0, 7); ga.stroke(); ga.setLineDash([]);
        ga.fillStyle = C.warm; ga.beginPath(); ga.arc(a.x, a.y, NUC, 0, 7); ga.fill();
      }
      // a few electrons in both models
      ga.fillStyle = rgba(C['sim-text'], 0.55);
      for (var k = 0; k < 5; k++) {
        var t = r() * 6.283, q = Math.sqrt(0.15 + 0.7 * r()) * (Ra - 4);
        ga.beginPath(); ga.arc(a.x + Math.cos(t) * q, a.y + Math.sin(t) * q, 1.2, 0, 7); ga.fill();
      }
    });
  }

  /* ---------- motion ---------- */
  function nearest(p) {
    var i = Math.round((p.x - x0) / dx);
    if (i < 0 || i >= NCOL) return null;
    var off = i % 2 ? Ra : 0, j = Math.round((p.y - off) / (2 * Ra));
    var ax = x0 + i * dx, ay = off + j * 2 * Ra, ex = p.x - ax, ey = p.y - ay;
    // the neighbour column can be closer near the edge between columns
    var best = { x: ax, y: ay, r2: ex * ex + ey * ey };
    [i - 1, i + 1].forEach(function (c) {
      if (c < 0 || c >= NCOL) return;
      var o = c % 2 ? Ra : 0, jj = Math.round((p.y - o) / (2 * Ra)), bx = x0 + c * dx, by = o + jj * 2 * Ra;
      var r2 = (p.x - bx) * (p.x - bx) + (p.y - by) * (p.y - by);
      if (r2 < best.r2) best = { x: bx, y: by, r2: r2 };
    });
    return best.r2 < Ra * Ra ? best : null;
  }

  function accel(p, a) {            // acceleration from the atom the particle is inside (outside: neutral, none)
    var ex = p.x - a.x, ey = p.y - a.y, r = Math.sqrt(ex * ex + ey * ey) || 1e-6, f;
    if (model === 'rutherford') f = 0.5 * V * V * D_R / (r * r);     // Coulomb: ½mv² = k/d
    else f = (TH_MAX * V * V / Ra) * r / Ra;                          // uniform positive sphere, ∝ r
    return [f * ex / r, f * ey / r, r];
  }

  function move(p) {
    var a = nearest(p);
    if (!a) { p.x += p.vx; p.y += p.vy; return; }
    var left = 1;                     // one frame of time, cut into small steps close to a nucleus
    while (left > 0) {
      var f = accel(p, a), sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      var am = Math.sqrt(f[0] * f[0] + f[1] * f[1]) || 1e-9;
      var dt = Math.min(left, Math.max(0.0005, Math.min(0.08 * f[2] / sp, 0.1 * Math.sqrt(f[2] / am))));
      p.vx += f[0] * dt * 0.5; p.vy += f[1] * dt * 0.5;
      p.x += p.vx * dt; p.y += p.vy * dt;
      f = accel(p, a);
      p.vx += f[0] * dt * 0.5; p.vy += f[1] * dt * 0.5;
      left -= dt;
      var b = nearest(p); if (!b) break; a = b;
    }
  }

  var TAIL = 26;                    // points kept for each short trail
  function spawn() { var y = H * (0.04 + 0.92 * Math.random()); parts.push({ x: -2, y: y, vx: V, vy: 0, h: [], back: false }); }

  function step() {
    var n = W > 600 ? 2 : 1;
    for (var i = 0; i < n; i++) if (Math.random() < 0.45) spawn();
    parts.forEach(function (p) {
      p.h.push(p.x, p.y); if (p.h.length > TAIL * 2) p.h.splice(0, 2);
      move(p); if (p.vx < 0) p.back = true;
    });
    parts = parts.filter(function (p) { return p.x > -6 && p.x < W + 6 && p.y > -6 && p.y < H + 6; });
  }

  function trails(back) {           // older half faint, newer half bright
    [[0, 0.22], [1, 0.75]].forEach(function (seg) {
      g.strokeStyle = back ? rgba(C['sim-yellow'], seg[1] + 0.2) : rgba(C['sim-blue'], seg[1]);
      g.lineWidth = back ? 2 : 1.4; g.beginPath();
      parts.forEach(function (p) {
        if (p.back !== back) return;
        var h = p.h, m = (h.length >> 2) << 1, a = seg[0] ? m : 0, b = seg[0] ? h.length : m + 2;
        if (b - a < 4) return;
        g.moveTo(h[a], h[a + 1]);
        for (var k = a + 2; k < b; k += 2) g.lineTo(h[k], h[k + 1]);
        if (seg[0]) g.lineTo(p.x, p.y);
      });
      g.stroke();
    });
  }

  function render() {
    g.fillStyle = C['sim-panel']; g.fillRect(0, 0, W, H);
    g.drawImage(atoms, 0, 0, W, H);
    g.lineCap = 'round'; g.lineJoin = 'round';
    trails(false); trails(true);
    g.fillStyle = C['sim-text'];
    parts.forEach(function (p) { g.beginPath(); g.arc(p.x, p.y, 1.5, 0, 7); g.fill(); });
    // labels: where the beam comes from, and what is not to scale
    g.font = '12px ' + C.font; g.textBaseline = 'middle';
    var tag = PL.t(model === 'thomson' ? 'l02.stTagT' : 'l02.stTagR');
    g.textAlign = 'center';
    var tw = g.measureText(tag).width + 18, ty = H - 18;
    g.fillStyle = rgba(C['sim-panel'], 0.82);
    roundRect(W / 2 - tw / 2, ty - 11, tw, 22, 11); g.fill();
    g.strokeStyle = rgba(C['sim-yellow'], 0.5); g.lineWidth = 1; g.stroke();
    g.fillStyle = C['sim-yellow']; g.fillText(tag, W / 2, ty + 1);
    g.textAlign = 'left'; g.fillStyle = C['sim-muted'];
    g.fillText('α →', 8, 16);
  }
  function roundRect(x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  /* ---------- loop: only while visible and not paused ---------- */
  var running = !REDUCE, visible = true, raf = 0;
  var btn = document.getElementById('l02-stream-play');
  function label() {
    if (!btn) return;
    btn.textContent = PL.t(running ? 'l02.stPause' : 'l02.stPlay');
    btn.setAttribute('aria-pressed', String(!running));
  }
  function tick() {
    raf = 0;
    if (!running || !visible || document.hidden) return;
    step(); render();
    raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function still() {                 // reduced motion or paused at start: show a full picture without moving
    parts = [];
    for (var i = 0; i < 420; i++) step();
    render();
  }
  if (btn) btn.addEventListener('click', function () { running = !running; label(); if (running) kick(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }, { rootMargin: '60px' }).observe(cv);
  }
  document.addEventListener('visibilitychange', kick);

  function restart() {
    parts = [];
    if (running) { render(); kick(); } else still();
  }
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { layout(); restart(); }, 150); });
  document.addEventListener('themechange', function () { readColours(); drawAtoms(); render(); });
  document.addEventListener('langchange', function () { setTimeout(function () { label(); render(); }, 0); });

  window.L02Stream = {
    setModel: function (m) { if (m === model) return; model = m; drawAtoms(); restart(); }
  };

  layout(); label(); restart();
})();
