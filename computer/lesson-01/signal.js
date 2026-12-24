/* 09.1.01 Computer lesson 01, section 1: how to read a wire.
   One drawing, five steps, one new thing in each: 0 wire, 1 clock, 2 threshold, 3 noise, 4 ten levels.
   Time always runs left to right, also in Arabic. The two-level and the ten-level wire get the same noise. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, canvas = $('sg-canvas');
  if (!canvas) return;
  var D = window.C01_DATA, PL = window.PL, t = PL.t, g = canvas.getContext('2d');
  var N = 8, PER = 24, STAGES = 5, SWEEP = 2.6;   // 8 ticks, 24 noise points for each, seconds for one reading pass
  var stage = 0, ten = false, sigma = D.noiseStart, seed = 7, noise = [], head = 1, C = {}, many = null;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- the signal ---------- */
  function random(s) { // small seeded generator (mulberry32), so a given send always looks the same
    return function () { s = (s + 0x6D2B79F5) | 0; var x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }
  function gauss(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); }
  function makeNoise() { // standard deviation 1; the slider multiplies it
    var r = random(seed), a = [], i;
    for (i = 0; i < N * PER + 3; i++) a.push(gauss(r));
    noise = [];
    for (i = 0; i <= N * PER; i++) noise.push((a[i] + 2 * a[i + 1] + a[i + 2]) / Math.sqrt(6)); // slightly smooth, like a real trace
  }
  function sent() { return ten ? D.digits : D.message; }
  function top() { return ten ? 9 : 1; }
  function clean(x) { // volts at time x (in ticks), with short ramps between the levels
    var s = sent(), i = Math.min(N - 1, Math.floor(x)), f = x - i, v = s[i] / top(), RAMP = 0.08;
    if (i > 0 && f < RAMP) v = s[i - 1] / top() + (v - s[i - 1] / top()) * (0.5 + f / RAMP / 2);
    else if (i < N - 1 && f > 1 - RAMP) v += (s[i + 1] / top() - v) * (f - 1 + RAMP) / RAMP / 2;
    return v * D.high;
  }
  function volt(k) { return clean(k / PER) + (stage >= 3 ? sigma * noise[k] : 0); }
  function read(v, levels) { return Math.max(0, Math.min(levels, Math.round(v / D.high * levels))); } // the nearest level
  function reading(i) { return read(volt(i * PER + PER / 2), top()); }
  function wrong() { var n = 0; for (var i = 0; i < N; i++) if (reading(i) !== sent()[i]) n++; return n; }

  /* ---------- drawing ---------- */
  function colours() {
    ['sim-panel', 'sim-grid', 'sim-text', 'sim-muted', 'sim-yellow', 'sim-blue', 'sim-dead'].forEach(function (k) { C[k] = PL.cssVar('--c-' + k); });
    C.font = PL.cssVar('--font-main', 'sans-serif'); C.bad = '#FF8A7E'; // the simulation box is dark in every display mode
  }
  function word(s, x, y, colour, size, align) {
    g.font = '600 ' + (size || 13) + 'px ' + C.font; g.fillStyle = colour; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    if ('direction' in g) g.direction = PL.lang() === 'ar' ? 'rtl' : 'ltr';
    g.fillText(s, x, y);
  }
  function line(x1, y1, x2, y2, colour, w, dash) { g.strokeStyle = colour; g.lineWidth = w || 1; g.setLineDash(dash || []); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); }

  function draw() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5), W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = C['sim-panel']; g.fillRect(0, 0, W, H);
    var x0 = 48, x1 = W - 14, y0 = 40, y1 = H - 150, cw = (x1 - x0) / N, i, k;
    var X = function (u) { return x0 + u * cw; }, Y = function (v) { return y1 - (v + 0.35) / 1.7 * (y1 - y0); };

    // levels and thresholds
    if (ten) for (i = 0; i <= 9; i++) {
      line(x0, Y(i / 9), x1, Y(i / 9), C['sim-grid'], 1);
      word(String(i), x0 - 10, Y(i / 9), C['sim-muted'], 12, 'right');
    } else {
      line(x0, Y(0), x1, Y(0), C['sim-grid'], 1); line(x0, Y(1), x1, Y(1), C['sim-grid'], 1);
      word(PL.iso('1 V'), x0 - 8, Y(1), C['sim-muted'], 13, 'right'); word(PL.iso('0 V'), x0 - 8, Y(0), C['sim-muted'], 13, 'right');
    }
    line(x0, y0, x0, y1, C['sim-grid'], 1); line(x0, y1, x1, y1, C['sim-grid'], 1);
    if (stage >= 1) {
      for (i = 0; i < N; i++) line(X(i + 0.5), y0, X(i + 0.5), y1 + 6, C['sim-blue'], 1, [2, 5]);
      word(t('c01.gTick'), (x0 + x1) / 2, 20, C['sim-blue'], 13);
    }
    if (stage >= 2 && !ten) { line(x0, Y(0.5), x1, Y(0.5), C['sim-text'], 1.6, [8, 6]); }

    // the voltage; the part not reached yet is faint
    g.save(); g.beginPath(); g.rect(x0, y0 - 8, x1 - x0, y1 - y0 + 8); g.clip();
    [[0.28, 1], [1, head]].forEach(function (p) {
      g.globalAlpha = p[0]; g.strokeStyle = C['sim-yellow']; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath();
      for (k = 0; k <= N * PER * p[1]; k++) g[k ? 'lineTo' : 'moveTo'](X(k / PER), Y(volt(k)));
      g.stroke();
    });
    g.restore(); g.globalAlpha = 1;
    if (stage >= 2 && !ten) { // the word sits on the line, on a small plate
      g.font = '600 13px ' + C.font; var tw = g.measureText(t('c01.gThr')).width + 14;
      g.fillStyle = C['sim-panel']; g.fillRect(X(4) - tw / 2, Y(0.5) - 10, tw, 20); word(t('c01.gThr'), X(4), Y(0.5), C['sim-text'], 13);
    }
    word(t('c01.gTime') + (PL.lang() === 'ar' ? '' : ' →'), x1, y1 + 14, C['sim-muted'], 12, 'right');
    if (stage < 1) return;

    // one dot and one box for each tick
    var size = Math.min(cw - 5, 34), ys = y1 + 52, yr = y1 + 114, bad = 0;
    if (stage >= 2) word(t('c01.gSent'), (x0 + x1) / 2, ys - size / 2 - 10, C['sim-muted'], 12);
    for (i = 0; i < N; i++) {
      var v = volt(i * PER + PER / 2), cx = X(i + 0.5), on = head >= (i + 0.5) / N, val = reading(i), miss = val !== sent()[i];
      if (stage >= 2) box(cx, ys, size, String(sent()[i]), !ten && sent()[i] === 1, false);
      if (!on) { frame(cx, stage >= 2 ? yr : ys, size); continue; }
      if (miss) bad++;
      g.fillStyle = miss && stage >= 2 ? C.bad : '#FFFFFF'; g.beginPath(); g.arc(cx, Math.max(y0, Math.min(y1, Y(v))), 5, 0, 7); g.fill(); g.strokeStyle = C['sim-panel']; g.lineWidth = 1.5; g.stroke();
      if (stage === 1) box(cx, ys, size, String(Math.round(v)), false, false);
      else box(cx, yr, size, String(val), !ten && val === 1, miss);
    }
    if (stage === 1) word(t('c01.gVolt'), (x0 + x1) / 2, ys + size / 2 + 14, C['sim-muted'], 12);
    else word(t('c01.gRead') + (head >= 1 ? ' · ' + t('c01.gErr', { n: bad }) : ''), (x0 + x1) / 2, yr - size / 2 - 10, bad ? C.bad : C['sim-muted'], 12);
  }
  function rect(cx, cy, s) { g.beginPath(); if (g.roundRect) g.roundRect(cx - s / 2, cy - s / 2, s, s, 8); else g.rect(cx - s / 2, cy - s / 2, s, s); }
  function frame(cx, cy, s) { rect(cx, cy, s); g.strokeStyle = C['sim-grid']; g.lineWidth = 1; g.stroke(); }
  function box(cx, cy, s, digit, lit, miss) {
    rect(cx, cy, s); g.fillStyle = lit ? C['sim-yellow'] : C['sim-dead']; g.fill();
    if (miss) { g.strokeStyle = C.bad; g.lineWidth = 2.5; g.stroke(); }
    word(digit, cx, cy + 1, lit ? '#1A1A1A' : miss ? C.bad : C['sim-text'], 17);
  }

  /* ---------- running ---------- */
  var last = 0, running = false;
  function tick(now) {
    head = Math.min(1, head + Math.max(0, Math.min(0.05, (now - last) / 1000)) / SWEEP); last = now;
    draw();
    if (head < 1) requestAnimationFrame(tick); else { running = false; say(); }
  }
  function send() { // read the wire again from the left
    if (still || stage < 1) { head = 1; draw(); say(); return; }
    head = 0; say();
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
  }
  function say() { // the drawing in words, for screen readers
    var s = t('c01.gAria') + '. ' + t('c01.s' + stage + 'n');
    if (stage >= 2 && head >= 1) { var r = []; for (var i = 0; i < N; i++) r.push(reading(i)); s += '. ' + t('c01.gRead') + ': ' + r.join(' ') + '. ' + t('c01.gErr', { n: wrong() }); }
    canvas.setAttribute('aria-label', s);
  }
  function words() {
    $('sg-n').textContent = t('c01.stepN', { n: stage + 1 });
    $('sg-name').textContent = t(stage === 4 && !ten ? 'c01.two' : 'c01.s' + stage + 'n');
    $('sg-text').textContent = t(stage === 4 && !ten ? 'c01.s4two' : stage === 3 && wrong() ? 'c01.s3bad' : 'c01.s' + stage);
    $('sg-next').textContent = t(stage < STAGES - 1 ? 'c01.next' : 'c01.again');
    $('sg-prev').disabled = stage === 0;
    $('sg-noise').hidden = stage < 3; $('sg-resend').hidden = stage < 3;
    $('sg-mode').hidden = stage < 4; $('sg-many').hidden = stage < 4;
    $('sg-two').setAttribute('aria-pressed', String(!ten)); $('sg-ten').setAttribute('aria-pressed', String(ten));
    $('sg-val').textContent = sigma.toFixed(2) + ' V'; $('sg-slider').setAttribute('aria-valuetext', sigma.toFixed(2) + ' V');
    $('sg-out').textContent = many && stage === 4 ? t('c01.manyOut', many) : '';
  }
  function go(n) { stage = (n + STAGES) % STAGES; ten = stage === 4; many = null; words(); send(); }

  $('sg-next').addEventListener('click', function () { go(stage + 1); });
  $('sg-prev').addEventListener('click', function () { go(stage - 1); });
  $('sg-two').addEventListener('click', function () { ten = false; words(); send(); });
  $('sg-ten').addEventListener('click', function () { ten = true; words(); send(); });
  $('sg-resend').addEventListener('click', function () { seed += 7919; makeNoise(); words(); send(); });
  $('sg-slider').addEventListener('input', function () { sigma = +this.value; many = null; words(); if (!running) { head = 1; draw(); say(); } });
  $('sg-many').addEventListener('click', function () { // 1000 random digits on each wire, with the same noise on both
    var r = random(seed += 7919), a = 0, b = 0;
    for (var i = 0; i < 1000; i++) {
      var e = sigma * gauss(r), bit = r() < 0.5 ? 0 : 1, dig = Math.floor(r() * 10);
      if (read(bit * D.high + e, 1) !== bit) a++;
      if (read(dig / 9 * D.high + e, 9) !== dig) b++;
    }
    many = { s: sigma.toFixed(2), a: a, b: b }; words();
  });
  document.addEventListener('langchange', function () { words(); draw(); say(); });
  document.addEventListener('themechange', function () { colours(); draw(); });
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(canvas); else window.addEventListener('resize', draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  colours(); makeNoise(); words(); draw(); say();
})();
