/* 09.1.00 Computer lesson 00, section 2: one transistor as a switch.
   The button raises or lowers the voltage on the gate. High: electrons cross the channel. Low: they stop.
   Below the drawing, the same voltage is drawn against time (left to right, also in Arabic). */
(function () {
  'use strict';
  var canvas = document.getElementById('sw-canvas');
  if (!canvas) return;
  var g = canvas.getContext('2d'), btn = document.getElementById('sw-btn'), autoBtn = document.getElementById('sw-auto'), out = document.getElementById('sw-out');
  var SPAN = 8; // seconds of voltage shown
  var BITS = [1, 0, 1, 1, 0, 1, 0, 0], BEAT = 1.6; // what the transistor before this one sends, one bit per beat
  var t = window.PL.t, C = {}, on = false, auto = false, beat = 0, volt = 0, time = 0, trace = [[-SPAN, 0]], W = 0, H = 0, TAU = Math.PI * 2;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var E = []; // electrons: u = place along the path 0..1
  for (var i = 0; i < 26; i++) E.push({ u: i < 16 ? 0.02 + i * 0.015 : 0.74 + (i - 16) * 0.025, y: (i * 0.618) % 1, w: i * 1.7 });

  function colours() {
    ['sim-panel', 'sim-grid', 'sim-text', 'sim-muted', 'sim-yellow', 'sim-blue'].forEach(function (k) { C[k] = window.PL.cssVar('--c-' + k); });
    C.font = window.PL.cssVar('--font-main', 'sans-serif');
  }
  function word(str, x, y, colour, size, align) {
    g.font = '600 ' + (size || 13) + 'px ' + C.font; g.fillStyle = colour || C['sim-text'];
    g.textAlign = align || 'center'; g.textBaseline = 'middle';
    if ('direction' in g) g.direction = window.PL.lang() === 'ar' ? 'rtl' : 'ltr';
    g.fillText(str, x, y);
  }
  function rr(x, y, w, h, r, fill) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fillStyle = fill; g.fill(); }

  function draw() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = C['sim-panel']; g.fillRect(0, 0, W, H);
    var m = Math.min(W * 0.9, 560), x0 = (W - m) / 2, top = 118, bh = 78, sd = m * 0.3, gx = x0 + sd, gw = m - 2 * sd;

    // silicon body, source and drain
    var gr = g.createLinearGradient(0, top, 0, top + bh); gr.addColorStop(0, '#255A73'); gr.addColorStop(1, '#143444');
    rr(x0, top, m, bh, 10, gr);
    rr(x0, top, sd, bh * 0.62, 10, '#4FA3C2'); rr(x0 + m - sd, top, sd, bh * 0.62, 10, '#4FA3C2');
    // the channel appears as the voltage rises
    g.globalAlpha = volt; g.fillStyle = '#8FD3E6'; g.fillRect(gx - 4, top, gw + 8, 15); g.globalAlpha = 1;
    // insulator and gate
    g.fillStyle = '#F0E3BE'; g.fillRect(gx, top - 6, gw, 6);
    var glow = volt;
    if (glow > 0.02) { g.shadowColor = C['sim-yellow']; g.shadowBlur = 26 * glow; }
    rr(gx, top - 46, gw, 40, 6, '#6D7585');
    g.globalAlpha = glow; rr(gx, top - 46, gw, 40, 6, C['sim-yellow']); g.globalAlpha = 1;
    g.fillStyle = '#6D7585'; g.fillRect(W / 2 - 3, 28, 6, top - 74);
    g.globalAlpha = glow; g.fillStyle = C['sim-yellow']; g.fillRect(W / 2 - 3, 28, 6, top - 74); g.globalAlpha = 1;
    g.shadowBlur = 0;
    word(t('c00.gGate'), W / 2, top - 32, glow > 0.5 ? '#1A1A1A' : '#FFFFFF', 13);
    if (glow > 0.3) { g.globalAlpha = glow; for (var c = 0; c < 4; c++) word('+', gx + gw * (c + 0.5) / 4, top - 13, '#1A1A1A', 15); g.globalAlpha = 1; } // the positive charge that pulls electrons up
    word(t(auto ? 'c00.swByTr' : 'c00.swByYou'), W / 2, 14, C['sim-muted'], 13);
    word('\u2066' + volt.toFixed(1) + ' V\u2069', W / 2 + 14, 38, C['sim-yellow'], 16, 'left');
    word(t('c00.swSrc'), x0 + sd / 2, top + bh + 16, C['sim-muted'], 13);
    word(t('c00.swDrn') + ' \u2066(+)\u2069', x0 + m - sd / 2, top + bh + 16, C['sim-muted'], 13);

    // electrons
    E.forEach(function (e) {
      var x = x0 + 8 + e.u * (m - 16), inCh = x > gx - 4 && x < gx + gw + 4;
      var y = inCh ? top + 4 + e.y * 7 : top + 8 + e.y * (bh * 0.62 - 16);
      if (!still) y += Math.sin(time * 5 + e.w) * 1.2;
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill();
      g.strokeStyle = '#0B2A3A'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 1.8, y); g.lineTo(x + 1.8, y); g.stroke();
    });

    // voltage against time
    var ax = x0 + 44, ay0 = top + bh + 56, ay1 = H - 30, aw = m - 52;
    var yv = function (q) { return ay1 - 6 - q * (ay1 - ay0 - 12); };
    g.strokeStyle = C['sim-grid']; g.lineWidth = 1; g.beginPath(); g.moveTo(ax, ay0 - 6); g.lineTo(ax, ay1); g.lineTo(ax + aw, ay1); g.stroke();
    word('\u20661 V\u2069', ax - 8, yv(1), C['sim-muted'], 12, 'right'); word('\u20660 V\u2069', ax - 8, yv(0), C['sim-muted'], 12, 'right');
    word(t('c00.swTime'), ax + aw / 2, H - 14, C['sim-muted'], 12);
    g.strokeStyle = C['sim-yellow']; g.lineWidth = 2.6; g.lineJoin = 'round';
    g.save(); g.beginPath(); g.rect(ax, ay0 - 8, aw, ay1 - ay0 + 8); g.clip(); g.beginPath();
    trace.forEach(function (p, n) { var x = ax + aw * (1 - (time - p[0]) / SPAN); if (n) g.lineTo(x, yv(p[1])); else g.moveTo(x, yv(p[1])); });
    g.stroke(); g.restore();
  }

  function step(dt) {
    time += dt;
    if (auto) { beat += dt; var bit = BITS[Math.floor(beat / BEAT) % BITS.length] === 1; if (bit !== on) { on = bit; words(); } }
    var goal = on ? 1 : 0, was = volt;
    volt += Math.max(-dt * 3.2, Math.min(dt * 3.2, goal - volt));
    trace.push([time, volt]);
    while (trace.length > 2 && time - trace[1][0] > SPAN) trace.shift();
    var open = volt > 0.5;
    E.forEach(function (e, n) {
      var a = 0.3, b = 0.7; // the channel, as a part of the path
      if (open) { // a steady stream: each electron keeps its place in the line, so the channel stays full while they pass
        var gap = n / E.length + time * 0.16 - e.u; gap -= Math.round(gap);
        e.u += dt * Math.max(0.03, 0.16 + 0.9 * gap); if (e.u > 1) e.u -= 1;
      }
      else { // closed: electrons stay in the source or in the drain
        if (e.u > a - 0.03 && e.u < b + 0.03) e.u += (e.u < 0.5 ? -1 : 1) * dt * 0.5;
        else if (!still) e.u += Math.sin(time * 1.3 + e.w) * dt * 0.015;
        e.u = Math.max(0.01, Math.min(0.99, e.u));
      }
    });
    return was !== volt;
  }
  function words() {
    btn.textContent = t(on ? 'c00.swDown' : 'c00.swUp'); btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    autoBtn.textContent = t(auto ? 'c00.swStop' : 'c00.swAuto'); autoBtn.setAttribute('aria-pressed', auto ? 'true' : 'false');
    out.setAttribute('aria-live', auto ? 'off' : 'polite');
    out.innerHTML = ''; out.appendChild(window.PL.el('b', 'c00-bit ltr' + (on ? ' is-on' : ''), on ? '1' : '0'));
    out.appendChild(window.PL.el('span', null, t(on ? 'c00.swOn' : 'c00.swOff')));
    canvas.setAttribute('aria-label', t('c00.swAria') + ': ' + t(on ? 'c00.swOn' : 'c00.swOff'));
  }
  btn.addEventListener('click', function () { auto = false; on = !on; words(); });
  autoBtn.addEventListener('click', function () { auto = !auto; beat = 0; words(); });
  document.addEventListener('langchange', words);
  document.addEventListener('themechange', colours);

  var visible = true, last = performance.now();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { rootMargin: '60px' }).observe(canvas);
  function frame(now) { var dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; if (visible) { step(dt); draw(); } requestAnimationFrame(frame); }
  colours(); words(); requestAnimationFrame(frame);
})();
