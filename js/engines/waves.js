/* ============================================================
   Physics Lab: the WAVE ENGINE, part 1: a string between a vibrator and a pulley (04.2)
   (part 2, the tube of air, comes with Physics 102 lab 02)

   Physics (seeded per student, D15), g = 9.81 m/s² (D33):
     L = 1.20 m between the blade of the vibrator and the pulley, fixed
     the whole string: 2.00 m long, 2.80 to 3.20 g on the balance → μ = 1.40 to 1.60 g/m
     T = m g,   v = √(T/μ),   f₁ = v / 2L
     The blade moves up and down by a small amount a; the wave dies out a little on its way, so
       y(x) = a sin k(L − x) / sin kL,   kL = π f/f₁ − i s,   s = π W/f₁,   W = 0.45 Hz (half-width of a resonance)
     The swing is largest exactly at f = n f₁. Nothing random is added: the scatter of the readings is
     the student's own judgement of the largest swing.
   ⚠️ VERIFY (04.1.01): W; stiffness and stretching of the string are neglected.
   The height of the swing on the screen is squeezed (tanh), so small ones stay visible; the best place does not move.

   How a lab uses it:
     var st = PL.WaveString(PL.Rand('p102lab01|' + seed));
     st.f1(0.250)  st.v(0.250)  st.n(f, m)      // n: how many loops fit (not a whole number between resonances)
     st.near(f, m)                              // 1 = on the resonance, about 0 between two
     var rig = PL.StringPanel(host, {
       engine: st, f0: 30, m0: 0.250,           // the value held fixed in the other part
       onRecord: function (r) { return 'key'; } // r = { mode, f, m (kg), n, near }; returns the words to show
     });
     rig.use('f' | 'm')   which one the student changes    rig.mode()    rig.set(value)    rig.reset()
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, G = 9.81, L = 1.20, LS = 2.00, WIDTH = 0.45, SLOW = 15;   // SLOW: 100 Hz is shown at 6.7 Hz, 9 pictures per swing on a 60 Hz screen

  PL.WaveString = function (R) {
    var grams = Math.round(R.range(2.80, 3.20) * 100) / 100, mu = grams / 1000 / LS;
    function v(m) { return Math.sqrt(m * G / mu); }
    function f1(m) { return v(m) / (2 * L); }
    function s(m) { return Math.PI * WIDTH / f1(m); }
    // a / |sin kL|: how many times larger the swing is than the movement of the blade
    function gain(f, m) { var a = Math.PI * f / f1(m), h = Math.sinh(s(m)); return 1 / Math.sqrt(Math.pow(Math.sin(a), 2) + h * h); }
    return {
      L: L, LS: LS, grams: grams, mu: mu, v: v, f1: f1, s: s, gain: gain,
      n: function (f, m) { return f / f1(m); },
      near: function (f, m) { return gain(f, m) * Math.sinh(s(m)); }
    };
  };
  PL.WaveString.G = G; PL.WaveString.L = L; PL.WaveString.LS = LS;

  // Runs draw(seconds since the last picture) only while the element is on the screen
  PL.whileSeen = function (el, draw) {
    var on = false, last = 0;
    function step(now) { if (!on) return; var dt = Math.min(.05, (now - last) / 1000); last = now; draw(dt); requestAnimationFrame(step); }
    function set(yes) { if (yes === on) return; on = yes; if (on) { last = performance.now(); requestAnimationFrame(step); } }
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { set(e[e.length - 1].isIntersecting); }).observe(el); else set(true);
  };

  PL.StringPanel = function (host, o) {
    var RANGE = { f: { lo: 5, hi: 100, step: .1, big: 1, start: 8, d: 1, unit: 'Hz' }, m: { lo: 20, hi: 900, step: 1, big: 10, start: 20, d: 0, unit: 'g' } };
    var mode = 'f', val = { f: RANGE.f.start, m: RANGE.m.start }, swing = 0, ph = 0;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    host.innerHTML = ''; host.classList.add('cnt', 'ff', 'wv');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas'), ctl = PL.el('div', 'cnt-controls'), status = PL.el('p', 'cnt-status'), inp, sl;
    cv.setAttribute('role', 'img'); status.setAttribute('aria-live', 'polite');
    stage.appendChild(cv); host.appendChild(stage); host.appendChild(ctl); host.appendChild(status);

    function f() { return mode === 'f' ? val.f : o.f0; }
    function m() { return mode === 'm' ? val.m / 1000 : o.m0; }

    /* ---------- controls: a slider to search, buttons for the last small steps ---------- */
    function put(v, from) {
      var r = RANGE[mode]; v = Math.max(r.lo, Math.min(r.hi, Math.round(v / r.step) * r.step)); val[mode] = +v.toFixed(r.d);
      if (from !== 'box') inp.value = val[mode].toFixed(r.d);
      if (from !== 'slider') sl.value = val[mode];
      say(''); if (calm) { swing = target(); draw(); }
    }
    function build() {
      var r = RANGE[mode]; ctl.innerHTML = '';
      sl = PL.el('input', 'wv-slider'); sl.type = 'range'; sl.min = r.lo; sl.max = r.hi; sl.step = r.step; sl.value = val[mode]; sl.dir = 'ltr';
      sl.setAttribute('aria-label', PL.t('wv.' + mode)); sl.addEventListener('input', function () { put(+sl.value, 'slider'); });
      ctl.appendChild(sl);
      var row = PL.el('div', 'cnt-row wv-row');
      function step(d) {
        var b = PL.el('button', 'cnt-step', (d > 0 ? '+' : '−') + Math.abs(d)); b.type = 'button';
        b.setAttribute('aria-label', PL.t('wv.' + mode) + ' ' + (d > 0 ? '+' : '−') + Math.abs(d) + ' ' + r.unit);
        b.addEventListener('click', function () { put(val[mode] + d); }); row.appendChild(b);
      }
      step(-r.big); step(-r.step);
      inp = PL.el('input', 'cnt-v'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.dir = 'ltr'; inp.autocomplete = 'off'; inp.value = val[mode].toFixed(r.d);
      inp.setAttribute('aria-label', PL.t('wv.' + mode));
      inp.addEventListener('change', function () { var v = PL.parse(inp.value); put(PL.isNum(v) ? v : val[mode]); });
      row.appendChild(inp); row.appendChild(PL.el('span', 'cnt-unit', r.unit));
      step(r.step); step(r.big); ctl.appendChild(row);
      var act = PL.el('div', 'cnt-actions'), go = PL.el('button', 'btn btn-primary pl-btn', PL.t('wv.record')); go.type = 'button';
      go.addEventListener('click', function () {
        var x = o.engine.n(f(), m()), a = o.onRecord({ mode: mode, f: f(), m: m(), n: Math.round(x), near: o.engine.near(f(), m()) });
        say(a.say, a.ok);
      });
      act.appendChild(go); ctl.appendChild(act); cv.setAttribute('aria-label', PL.t('wv.aria'));
    }
    function say(t, ok) { status.textContent = t || PL.t('wv.slow'); status.className = 'cnt-status' + (t ? (ok ? ' is-ok' : ' pl-bad') : ''); }

    /* ---------- drawing ---------- */
    var W = 0, H = 0, dpr = 1;
    function size() {
      W = stage.clientWidth; if (!W) return;
      H = W < 560 ? 262 : 318; dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; draw();
    }
    function target() { return Math.tanh(o.engine.gain(f(), m()) / 12); }
    function box(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
    function draw() {
      if (!W) return;
      var g = cv.getContext('2d'), css = PL.cssVar, font = css('--font-main', 'sans-serif'), acc = css('--c-accent', '#2457D6'), mut = css('--c-muted', '#5B6170'), bg = css('--c-band', '#F6F7F9');
      var small = W < 560, x0 = small ? 60 : 122, x1 = W - (small ? 46 : 92), y0 = small ? 96 : 112, AMP = small ? 36 : 50, desk = y0 + (small ? 78 : 100), i, x;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.direction = 'ltr'; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round'; g.textBaseline = 'middle';
      function text(s, tx, ty, col, al, px, w) { g.font = (w || 600) + ' ' + px + 'px ' + font; g.textAlign = al; g.fillStyle = col; g.fillText(s, tx, ty); }
      // L, from the blade to the top of the pulley
      var yl = small ? 24 : 28, lab = 'L = ' + L.toFixed(2) + ' m';
      g.strokeStyle = mut; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, yl); g.lineTo(x1, yl); g.moveTo(x0, yl - 5); g.lineTo(x0, yl + 5); g.moveTo(x1, yl - 5); g.lineTo(x1, yl + 5); g.stroke();
      g.font = '600 14px ' + font; var lw = g.measureText(lab).width + 16; g.fillStyle = bg; g.fillRect((x0 + x1 - lw) / 2, yl - 10, lw, 20); text(lab, (x0 + x1) / 2, yl, mut, 'center', 14);
      // the table
      g.fillStyle = '#C79C6C'; g.fillRect(0, desk, x1 + (small ? 4 : 10), small ? 9 : 11); g.fillStyle = '#A67F58'; g.fillRect(small ? 12 : 26, desk + 9, 10, H - desk); g.fillRect(x1 - (small ? 96 : 126), desk + 9, 10, H - desk);
      // the vibrator and its blade, the generator with its display
      var bl = small ? 18 : 36, bw = small ? 38 : 76, bh = small ? 26 : 40, bx = x0 - bl - bw, bc = bx + bw / 2, jy = y0 + (small ? 5 : 8);
      g.fillStyle = '#7A828E'; g.fillRect(bc - (small ? 2.5 : 4), y0, small ? 5 : 8, desk - y0); box(g, bc - bw * .36, desk - (small ? 5 : 7), bw * .72, small ? 5 : 7, 2);
      var gx = x0 + (small ? 4 : 10), gw = small ? 92 : 124, gh = small ? 34 : 42;
      g.strokeStyle = '#3A3F4A'; g.lineWidth = 3; g.lineWidth = small ? 2 : 2.6; g.beginPath(); g.moveTo(bc + bw * .28, jy); g.bezierCurveTo(bc + bw * .28, desk - 14, bc + bw * .4, desk - 12, gx, desk - 12); g.stroke();
      g.fillStyle = '#2B2F38'; box(g, bx, y0 - bh / 2, bw, bh, small ? 4 : 6); g.fillStyle = '#4A505D'; box(g, bx + 4, y0 - bh / 2 + 3, bw - 8, small ? 3 : 4, 2);
      g.strokeStyle = '#12151A'; g.beginPath(); g.moveTo(bc + bw * .28, jy); g.lineTo(bc + bw * .28, y0 + bh / 2); g.stroke();
      g.fillStyle = '#E0442E'; [.08, .28].forEach(function (u) { g.beginPath(); g.arc(bc + bw * u, jy, small ? 2.4 : 4, 0, 7); g.fill(); });
      g.fillStyle = '#22262D'; box(g, gx, desk - gh, gw, gh, 6); g.fillStyle = '#0E1117'; box(g, gx + 6, desk - gh + 6, gw - 12, gh - 12, 4);
      text(f().toFixed(1) + ' Hz', gx + gw / 2, desk - gh / 2 + 1, '#FFD866', 'center', small ? 16 : 20);
      // the pulley on its stand
      var pr = small ? 11 : 15, px = x1, py = y0 + pr;
      g.strokeStyle = '#7A828E'; g.lineWidth = small ? 5 : 7; g.beginPath(); g.moveTo(px, py); g.lineTo(px, desk); g.stroke();
      // the hanging mass: slotted discs, more of them when it is heavier
      var hx = px + pr, kg = m(), top = desk + (small ? 20 : 26), discs = Math.max(1, Math.round(kg / .1)), dw = (small ? 34 : 46), dh = small ? 5.5 : 7.5;
      g.strokeStyle = acc; g.lineWidth = 2; g.beginPath(); g.moveTo(hx, py); g.lineTo(hx, top); g.stroke();
      g.strokeStyle = '#7A828E'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, top); g.lineTo(hx, top + 9 * dh + 6); g.stroke();
      for (i = 0; i < discs; i++) { var lone = kg < .1 ? Math.max(.45, Math.pow(kg / .1, .5)) : 1; g.fillStyle = i % 2 ? '#B98A2F' : '#CFA24A'; box(g, hx - dw * lone / 2, top + 8 * dh - i * dh + 4, dw * lone, dh - 1, 2); }
      text(Math.round(kg * 1000) + ' g', small ? hx - dw / 2 - 6 : hx - dw / 2 - 10, top + 8 * dh, css('--c-ink', '#16181D'), 'right', small ? 14 : 17);
      // the string: what the eye sees (the blurred band), and the string itself in slow motion
      var a = Math.PI * f() / o.engine.f1(m()), s = o.engine.s(m()), N = Math.max(120, Math.round((x1 - x0) / 4)), k = AMP * swing / o.engine.gain(f(), m()), d = Math.sin(a) * Math.cosh(s), e = -Math.cos(a) * Math.sinh(s), q = d * d + e * e;
      var up = [], now = [], c = Math.cos(ph), w = Math.sin(ph);
      for (i = 0; i <= N; i++) {
        var t = 1 - i / N, p = Math.sin(a * t) * Math.cosh(s * t), r = -Math.cos(a * t) * Math.sinh(s * t), re = (p * d + r * e) / q, im = (r * d - p * e) / q;
        up.push(k * Math.sqrt(re * re + im * im)); now.push(k * (re * c - im * w));
      }
      function X(j) { return x0 + (x1 - x0) * j / N; }
      g.beginPath(); up.forEach(function (u, j) { g.lineTo(X(j), y0 - u); }); for (i = N; i >= 0; i--) g.lineTo(X(i), y0 + up[i]); g.closePath();
      g.globalAlpha = .15; g.fillStyle = acc; g.fill(); g.globalAlpha = .45; g.strokeStyle = acc; g.lineWidth = 1.2; g.stroke(); g.globalAlpha = 1;
      // the blade: a flat metal strip held inside the box; its free end carries the string up and down
      var tip = y0 - now[0], bs = x0 - bl; function blade(y) { g.beginPath(); g.moveTo(bs, y0); g.quadraticCurveTo(x0 - bl * .5, y0, x0 + 3, y); g.stroke(); }
      g.strokeStyle = '#9AA1AE'; g.lineWidth = small ? 3 : 4.5; g.lineCap = 'butt'; g.globalAlpha = .35; blade(y0 - up[0]); blade(y0 + up[0]); g.globalAlpha = 1; blade(tip); g.lineCap = 'round';
      g.strokeStyle = acc; g.lineWidth = small ? 2.4 : 3; g.beginPath(); now.forEach(function (u, j) { g.lineTo(X(j), y0 - u); }); g.stroke();
      g.fillStyle = '#3A3F4A'; g.beginPath(); g.arc(x0, tip, small ? 2.6 : 3.4, 0, 7); g.fill();
      // the pulley in front of the string
      g.strokeStyle = acc; g.lineWidth = small ? 2.4 : 3; g.beginPath(); g.arc(px, py, pr, -Math.PI / 2, 0); g.stroke();
      g.fillStyle = bg; g.strokeStyle = '#7A828E'; g.lineWidth = small ? 3 : 4; g.beginPath(); g.arc(px, py, pr - 3, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#7A828E'; g.beginPath(); g.arc(px, py, 2.5, 0, 7); g.fill();
    }
    function tick(dt) {                                              // the swing needs a moment to build up, and the string is shown SLOW times slower
      swing += (target() - swing) * (1 - Math.exp(-dt / .25)); ph = (ph + 2 * Math.PI * f() / SLOW * dt) % (2 * Math.PI); draw();
    }

    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    document.addEventListener('langchange', function () { build(); say(''); });
    document.addEventListener('themechange', draw);
    build(); say(''); swing = target(); size(); if (!calm) PL.whileSeen(stage, tick);
    return {
      mode: function () { return mode; }, set: function (v) { put(v); },
      use: function (x) { if (x === mode) return; mode = x; build(); say(''); if (calm) { swing = target(); draw(); } },
      reset: function () { val = { f: RANGE.f.start, m: RANGE.m.start }; mode = 'f'; build(); say(''); }
    };
  };

  /* ---------- sound: a plucked string. All its frequencies n f₁ sound together ---------- */
  var ac = null;
  PL.pluck = function (f) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume();
      var t = ac.currentTime + .02;
      for (var n = 1; n <= 8; n++) {
        var os = ac.createOscillator(), g = ac.createGain(), len = 2.2 / Math.sqrt(n);
        os.frequency.value = n * f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.22 / n, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len);
        os.connect(g); g.connect(ac.destination); os.start(t); os.stop(t + len + .05);
      }
    } catch (e) { /* no sound: fine */ }
  };
})();
