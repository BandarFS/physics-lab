/* ============================================================
   04.1.01 Physics 102, Lab 01: the two moving pictures of the theory part.
     PL.JumpRope(host)   two children swing a rope: a slow hand gives one loop, twice as fast gives two
     PL.TwoWaves(host)   a wave that goes, a wave that comes back, and their sum, which swings in place
   They move only while they are on the screen.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, TAU = 2 * Math.PI, BACK = '#E0702A';
  function calm() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }

  // one canvas with a row of buttons and a caption under it
  function scene(host, cls, tall, aria, draw) {
    host.classList.add('cnt', 'ff', cls);
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas'), bar = PL.el('div', 'bus-bar'), cap = PL.el('p', 'cnt-status'), W = 0, H = 0, dpr = 1;
    cv.setAttribute('role', 'img'); cap.setAttribute('aria-live', 'polite'); stage.appendChild(cv); [stage, bar, cap].forEach(function (x) { host.appendChild(x); });
    function paint() {
      if (!W) return; var g = cv.getContext('2d'), bg = PL.cssVar('--c-band', '#F6F7F9');
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.direction = 'ltr'; g.lineCap = g.lineJoin = 'round'; g.textBaseline = 'middle'; g.fillStyle = bg; g.fillRect(0, 0, W, H); draw(g, W, H);
    }
    function size() {
      W = stage.clientWidth; if (!W) return; H = tall(W); dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; paint();
    }
    function name() { cv.setAttribute('aria-label', PL.t(aria)); }
    name(); document.addEventListener('langchange', function () { name(); paint(); }); document.addEventListener('themechange', paint);
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    return { bar: bar, cap: cap, paint: paint, stage: stage, size: size };
  }

  PL.JumpRope = function (host) {
    var n = 1, ph = .3, big = 1, want = 1;
    var s = scene(host, 'wv-jump', function (W) { return W < 560 ? 176 : 214; }, 'w01.jumpAria', function (g, W, H) {
      var acc = PL.cssVar('--c-accent', '#2457D6'), road = H - 16, k = (H - 30) / 1.75, x0 = W / 2 - Math.min(W / 2 - 46, 2.1 * k), x1 = W - x0, hand = road - .92 * k, i;
      g.fillStyle = 'rgba(128,136,150,.55)'; g.fillRect(0, road, W, 3);
      var turn = .075 * k, far = n % 2 ? 1 : -1;                                    // the hands move a little: together for 1 and 3 loops, opposite for 2
      function child(x, side, shirt) {
        g.save(); g.translate(x, road); g.scale(side * k, k);
        g.strokeStyle = '#33383F'; g.lineWidth = .1; g.beginPath(); g.moveTo(-.28, -.5); g.lineTo(-.32, -.04); g.moveTo(-.2, -.5); g.lineTo(-.16, -.04); g.stroke();
        g.strokeStyle = shirt; g.lineWidth = .25; g.beginPath(); g.moveTo(-.24, -.9); g.lineTo(-.24, -.62); g.stroke();
        g.fillStyle = '#D9A47C'; g.beginPath(); g.arc(-.24, -1.24, .145, 0, 7); g.fill(); g.fillStyle = '#33383F'; g.beginPath(); g.arc(-.25, -1.28, .15, 3.05, 6.25); g.fill();
        g.restore();
        g.strokeStyle = '#D9A47C'; g.lineWidth = .085 * k; g.beginPath(); g.moveTo(x - side * .2 * k, hand - .02 * k); g.lineTo(x, hand - (side < 0 ? far : 1) * turn * Math.cos(ph)); g.stroke();
      }
      child(x0, 1, '#2F7D6B'); child(x1, -1, '#B5533C');
      var A = (n === 1 ? .8 : n === 2 ? .46 : .32) * k * big;
      g.beginPath(); for (i = 0; i <= 120; i++) g.lineTo(x0 + (x1 - x0) * i / 120, hand - A * Math.abs(Math.sin(n * Math.PI * i / 120))); for (i = 120; i >= 0; i--) g.lineTo(x0 + (x1 - x0) * i / 120, hand + A * Math.abs(Math.sin(n * Math.PI * i / 120))); g.closePath();
      g.globalAlpha = .13; g.fillStyle = acc; g.fill(); g.globalAlpha = 1;
      g.strokeStyle = acc; g.lineWidth = 4; g.beginPath();
      for (i = 0; i <= 120; i++) { var q = i / 120; g.lineTo(x0 + (x1 - x0) * q, hand - Math.cos(ph) * (A * Math.sin(n * Math.PI * q) + turn * (1 - q + far * q))); }
      g.stroke();
    });
    var chips = [1, 2, 3].map(function (i) {
      var b = PL.el('button', 'pl-chip'); b.type = 'button'; s.bar.appendChild(b);
      b.addEventListener('click', function () { if (i !== want) { want = i; words(); if (calm()) { n = want; s.paint(); } } });
      return b;
    });
    function words() { chips.forEach(function (b, i) { b.textContent = PL.t('w01.jump' + (i + 1)); b.setAttribute('aria-pressed', String(i + 1 === want)); }); s.cap.textContent = PL.t('w01.jumpCap' + want); }
    words(); document.addEventListener('langchange', words); s.size();
    if (!calm()) PL.whileSeen(s.stage, function (dt) {
      big += ((n === want ? 1 : 0) - big) * (1 - Math.exp(-dt / .14)); if (n !== want && big < .08) n = want;      // the old loops die out, then the new ones grow
      ph = (ph + TAU * .55 * n * dt) % TAU; s.paint();
    });
  };

  PL.TwoWaves = function (host) {
    var t = .09, run = !calm(), N = 3;
    var s = scene(host, 'wv-two', function (W) { return W < 560 ? 270 : 304; }, 'w01.twoAria', function (g, W, H) {
      var acc = PL.cssVar('--c-accent', '#2457D6'), ink = PL.cssVar('--c-ink', '#16181D'), mut = PL.cssVar('--c-muted', '#5B6170'), font = PL.cssVar('--font-main', 'sans-serif'), bg = PL.cssVar('--c-band', '#F6F7F9');
      var x0 = 18, x1 = W - 18, h = H / 270, rows = [51 * h, 127 * h, 222 * h], A = 19 * h, i, K = N * Math.PI;
      // the nodes, through all three
      g.strokeStyle = mut; g.globalAlpha = .4; g.lineWidth = 1; g.setLineDash([3, 5]); g.beginPath(); for (i = 0; i <= N; i++) { g.moveTo(x0 + (x1 - x0) * i / N, rows[0] - A - 4); g.lineTo(x0 + (x1 - x0) * i / N, rows[2] + 2 * A + 6); } g.stroke(); g.setLineDash([]);
      // the rest line of each: above it the wave is positive, under it negative
      g.globalAlpha = .75; g.lineWidth = 1.2; g.beginPath(); rows.forEach(function (y) { g.moveTo(x0, y); g.lineTo(x1, y); }); g.stroke(); g.globalAlpha = 1;
      function line(y, col, w, fn) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (i = 0; i <= 160; i++) g.lineTo(x0 + (x1 - x0) * i / 160, y - fn(i / 160)); g.stroke(); }
      function goes(q) { return A * Math.sin(K * q - TAU * t); } function back(q) { return A * Math.sin(K * q + TAU * t); }
      g.fillStyle = ink; g.globalAlpha = .08; g.beginPath(); for (i = 0; i <= 160; i++) g.lineTo(x0 + (x1 - x0) * i / 160, rows[2] - 2 * A * Math.abs(Math.sin(K * i / 160))); for (i = 160; i >= 0; i--) g.lineTo(x0 + (x1 - x0) * i / 160, rows[2] + 2 * A * Math.abs(Math.sin(K * i / 160))); g.closePath(); g.fill(); g.globalAlpha = 1;
      // colour between the wave and its rest line
      function tint(y, col, fn) { g.fillStyle = col; g.globalAlpha = .13; g.beginPath(); g.moveTo(x0, y); for (i = 0; i <= 160; i++) g.lineTo(x0 + (x1 - x0) * i / 160, y - fn(i / 160)); g.lineTo(x1, y); g.closePath(); g.fill(); g.globalAlpha = 1; }
      tint(rows[0], acc, goes); tint(rows[1], BACK, back);
      // every crest carries a dot and an arrow that travel with it: this is what shows the two directions
      function riders(y, col, dir) {
        for (var m = -1; m <= N; m++) {
          var q = (Math.PI / 2 + TAU * (m + dir * t)) / K; if (q < 0 || q > 1) continue;
          var x = x0 + (x1 - x0) * q, top = y - A, e = x + dir * 34, fade = Math.min(1, Math.min(q, 1 - q) * 14);
          if (e < 4 || e > W - 4) fade = 0;
          g.globalAlpha = fade; g.fillStyle = g.strokeStyle = col; g.lineWidth = 2.6;
          g.beginPath(); g.arc(x, top, 5.5, 0, 7); g.fill();
          g.beginPath(); g.moveTo(x, top); g.lineTo(e - dir * 7, top); g.stroke();
          g.beginPath(); g.moveTo(e, top); g.lineTo(e - dir * 10, top - 6); g.lineTo(e - dir * 10, top + 6); g.closePath(); g.fill();
        }
        g.globalAlpha = 1;
      }
      line(rows[0], acc, 2.6, goes); line(rows[1], BACK, 2.6, back); line(rows[2], ink, 3.4, function (q) { return goes(q) + back(q); });
      riders(rows[0], acc, 1); riders(rows[1], BACK, -1);
      g.fillStyle = ink; for (i = 0; i <= N; i++) { g.beginPath(); g.arc(x0 + (x1 - x0) * i / N, rows[2], 4.5, 0, 7); g.fill(); }
      g.font = '600 ' + (W < 560 ? 13 : 15) + 'px ' + font; g.textAlign = 'center'; g.direction = PL.lang() === 'ar' ? 'rtl' : 'ltr';
      [['w01.twoGo', acc, rows[0] - A], ['w01.twoBack', BACK, rows[1] - A], ['w01.twoSum', ink, rows[2] - 2 * A]].forEach(function (r) { var tx = PL.t(r[0]), w = g.measureText(tx).width + 14; g.fillStyle = bg; g.fillRect(W / 2 - w / 2, r[2] - 29, w, 18); g.fillStyle = r[1]; g.fillText(tx, W / 2, r[2] - 20); });
    });
    var b = PL.el('button', 'pl-chip'); b.type = 'button'; s.bar.appendChild(b);
    b.addEventListener('click', function () { run = !run; words(); });
    function words() { b.textContent = PL.t(run ? 'w01.stop' : 'w01.play'); s.cap.textContent = PL.t('w01.twoCap'); }
    words(); document.addEventListener('langchange', words); s.size();
    PL.whileSeen(s.stage, function (dt) { if (run) { t = (t + dt * .32) % 1; s.paint(); } });
  };
})();
