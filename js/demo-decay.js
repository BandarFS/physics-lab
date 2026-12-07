/* ============================================================
   Physics Lab: home-page demo, radioactive decay of 400 nuclei.
   Each nucleus decays at random, with probability
     p = 1 − exp(−λ·dt),  λ = ln2 / T½   in each small time step dt.
   The graph compares the simulated count N with the theory
     N(t) = N₀ · (1/2)^(t / T½).
   Colours come from css/site.css variables (D20), not from here.
   ============================================================ */
(function () {
  'use strict';
  var canvas = document.getElementById('decay-canvas');
  if (!canvas) return;

  var N0 = 400, GRID = 20;
  var playBtn = document.getElementById('decay-play');
  var resetBtn = document.getElementById('decay-reset');
  var halfIn = document.getElementById('decay-half');
  var halfOut = document.getElementById('decay-half-out');

  var state = { half: parseFloat(halfIn.value), running: false, done: false };
  var sim;
  var C = {}; // colours, read from CSS variables

  function readColours() {
    var cs = getComputedStyle(document.documentElement);
    ['sim-panel', 'sim-grid', 'sim-axis', 'sim-text', 'sim-muted', 'sim-blue', 'sim-yellow', 'sim-dead'].forEach(function (k) {
      C[k] = cs.getPropertyValue('--c-' + k).trim();
    });
    C.font = cs.getPropertyValue('--font-main').trim();
  }

  function t(key) { return window.PL_i18n ? window.PL_i18n.t(key) : key; }

  function rgba(hex, a) {
    var h = hex.replace('#', '');
    var n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function reset() {
    sim = { t: 0, N: N0, dec: new Array(N0).fill(-1), hist: [[0, N0]], lastRec: 0 };
  }

  function updateButton() {
    playBtn.textContent = state.running ? t('home.pause') : (state.done ? t('home.again') : t('home.play'));
  }

  function step(dt) {
    if (!state.running) return;
    var T = state.half, p = 1 - Math.exp(-Math.LN2 / T * dt);
    sim.t += dt;
    for (var i = 0; i < N0; i++) {
      if (sim.dec[i] < 0 && Math.random() < p) { sim.dec[i] = sim.t; sim.N--; }
    }
    if (sim.t - sim.lastRec >= 0.08) { sim.hist.push([sim.t, sim.N]); sim.lastRec = sim.t; }
    if (sim.t >= 5 * T || sim.N === 0) {
      sim.hist.push([sim.t, sim.N]);
      state.running = false; state.done = true; updateButton();
    }
  }

  function draw() {
    var dpr = window.devicePixelRatio || 1, W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    var g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if ('direction' in g) g.direction = 'ltr'; // graphs stay left-to-right (D3)
    var T = state.half, font = C.font;
    g.fillStyle = C['sim-panel']; g.fillRect(0, 0, W, H);

    // layout: nuclei grid (A) and graph (B); stacked on narrow screens
    var A, B;
    if (W < 640) {
      var side = Math.min(W - 40, H * 0.48);
      A = { x: (W - side) / 2, y: 20, w: side, h: side };
      B = { x: 20, y: A.y + side + 24, w: W - 40, h: H - side - 64 };
    } else {
      var sd = H - 56;
      A = { x: 28, y: 28, w: sd, h: sd };
      B = { x: A.x + sd + 48, y: 28, w: W - sd - 104, h: sd };
    }

    // A. the nuclei: blue = not yet decayed, yellow flash = just decayed, dark = decayed
    var cell = A.w / GRID, r = cell * 0.3;
    for (var i = 0; i < N0; i++) {
      var cx = A.x + (i % GRID + 0.5) * cell, cy = A.y + (Math.floor(i / GRID) + 0.5) * cell;
      var d = sim.dec[i], age = d < 0 ? -1 : sim.t - d;
      g.beginPath();
      if (d < 0) { g.fillStyle = C['sim-blue']; g.arc(cx, cy, r, 0, 2 * Math.PI); }
      else if (age < 0.5) { g.fillStyle = rgba(C['sim-yellow'], (1 - age * 1.4).toFixed(2)); g.arc(cx, cy, r * (1 + age * 2.2), 0, 2 * Math.PI); }
      else { g.fillStyle = C['sim-dead']; g.arc(cx, cy, r * 0.8, 0, 2 * Math.PI); }
      g.fill();
    }

    // B. the graph N vs t
    var px = B.x + 46, py = B.y + 34, pw = B.w - 60, ph = B.h - 80, tmax = 5 * T;
    var X = function (tt) { return px + tt / tmax * pw; };
    var Y = function (n) { return py + ph - n / N0 * ph; };
    g.strokeStyle = C['sim-grid']; g.lineWidth = 1;
    for (var k = 1; k <= 5; k++) { g.beginPath(); g.moveTo(X(k * T), py); g.lineTo(X(k * T), py + ph); g.stroke(); }
    g.strokeStyle = C['sim-axis']; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py + ph); g.lineTo(px + pw, py + ph); g.stroke();
    g.fillStyle = C['sim-axis']; g.font = '12px ' + font; g.textAlign = 'center';
    for (k = 0; k <= 5; k++) g.fillText(k === 0 ? '0' : k + 'T½', X(k * T), py + ph + 18);
    g.textAlign = 'right';
    g.fillText(String(N0), px - 8, py + 4); g.fillText(String(N0 / 2), px - 8, Y(N0 / 2) + 4); g.fillText('0', px - 8, py + ph + 4);
    g.textAlign = 'center'; g.fillText(t('home.gTime'), px + pw / 2, py + ph + 40);

    // theory curve (dashed yellow)
    g.setLineDash([6, 6]); g.strokeStyle = rgba(C['sim-yellow'], 0.75); g.lineWidth = 2; g.beginPath();
    for (var j = 0; j <= 120; j++) {
      var tt = tmax * j / 120, nn = N0 * Math.pow(0.5, tt / T);
      if (j) g.lineTo(X(tt), Y(nn)); else g.moveTo(X(tt), Y(nn));
    }
    g.stroke(); g.setLineDash([]);

    // simulated curve (solid blue)
    g.strokeStyle = C['sim-blue']; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath();
    sim.hist.forEach(function (h, q) { if (q) g.lineTo(X(h[0]), Y(h[1])); else g.moveTo(X(h[0]), Y(h[1])); });
    g.lineTo(X(sim.t), Y(sim.N)); g.stroke();
    g.fillStyle = C['sim-blue']; g.beginPath(); g.arc(X(sim.t), Y(sim.N), 4.5, 0, 2 * Math.PI); g.fill();

    // legend and live numbers
    g.textAlign = 'left'; g.font = '13px ' + font;
    g.fillStyle = C['sim-blue']; g.fillRect(px + pw - 150, B.y + 2, 18, 3);
    g.fillStyle = C['sim-muted']; g.fillText(t('home.gSim'), px + pw - 126, B.y + 8);
    g.fillStyle = C['sim-yellow']; g.fillRect(px + pw - 150, B.y + 20, 18, 3);
    g.fillStyle = C['sim-muted']; g.fillText(t('home.gTh'), px + pw - 126, B.y + 26);
    g.font = '600 15px ' + font; g.fillStyle = C['sim-text'];
    g.fillText('N = ' + sim.N + '    t = ' + sim.t.toFixed(1) + ' s', px, W < 640 ? B.y - 4 : B.y + 8);
  }

  // controls
  playBtn.addEventListener('click', function () {
    if (state.done) { reset(); state.done = false; state.running = true; }
    else state.running = !state.running;
    updateButton();
  });
  resetBtn.addEventListener('click', function () { reset(); state.running = false; state.done = false; updateButton(); });
  halfIn.addEventListener('input', function () {
    state.half = parseFloat(halfIn.value); halfOut.textContent = state.half;
    reset(); state.running = false; state.done = false; updateButton();
  });
  document.addEventListener('langchange', updateButton);
  document.addEventListener('themechange', function () { readColours(); draw(); });

  // animation loop: runs only while the simulation is on screen
  var visible = true, last = performance.now();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
  }
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (visible) { step(dt); draw(); }
    requestAnimationFrame(loop);
  }

  readColours();
  reset();
  updateButton();
  halfOut.textContent = state.half;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  requestAnimationFrame(loop);
})();
