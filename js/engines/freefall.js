/* ============================================================
   Physics Lab: the FREE-FALL ENGINE and its PANEL (03.3.2)
   The common teaching set-up (D32): an electromagnet holds a steel ball
   at a height y above an impact pad. Switching the magnet off starts the
   timer; the ball hitting the pad stops it.

   Physics (seeded per student, D15):
     t = sqrt(2y / g) + δ + noise
     g      accepted g, 9.81 m/s² (D33: Bandar chose the textbook value)
     δ      release delay of the magnet: the ball stays held for a few ms
            after the current stops (left-over magnetism), 3–9 ms ⚠️ VERIFY.
            { delay: 0 } = a timer that starts when the ball leaves the magnet (Lab 02, basic part)
     noise  0.3 ms per drop (ball and pad contact) ⚠️ VERIFY
   The timer shows 0.1 ms. The height scale is read to 1 mm.

   How a lab uses it:
     var ff = PL.FreeFall(PL.Rand('p101lab02|' + seed));
     ff.time(0.80, 2)       // electronic time (s) of drop no. 2 at y = 0.80 m (same every time)
     ff.time(0.40, 1, { key: 'plastic', d: 0.02, rho: 1140 })   // the same drop with this ball (d in m, rho in kg/m³), slowed by the air
     PL.FreeFallPanel(host, {
       engine: ff, mode: 'timer',              // or 'hand' (Lab 01 Part B: the student times it too)
       y: 0.50, ymin: 0.10, ymax: 1.50, ystep: 0.05,
       onReading: function (r) { … }           // r = { y, t, k, ball } or, in 'hand' mode, { y, t, hand, k }
       say: function (r) { return '…'; }       // optional: the words under the apparatus after a drop
     });
     panel.use(ball, y)     // hang another ball at y and hold the height there; use(null) = steel ball, free height
                            // ball.look = [4 colours], ball.cap = a thin steel piece on top (for a ball a magnet does not hold)
   Colours come from css/site.css (--c-sim-*) and follow the display mode.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;
  var G_HAIL = 9.81;    // m/s², accepted value (D33). Local Hail value ≈ 9.79, mentioned in the lab text only

  /* Fall time of a ball in air (s), from rest: weight, buoyancy, drag c·v² and the air the ball
     pushes along (half its volume). Then m* v' = F − c v², so y = (v∞²/a₀) ln cosh(a₀ t / v∞).
     Air 1.18 kg/m³ (25 °C), drag coefficient 0.45: a sphere at 1–5 m/s. ⚠️ VERIFY */
  function airTime(y, g, ball) {
    var AIR = 1.18, CD = 0.45, V = Math.PI * Math.pow(ball.d, 3) / 6;
    var F = (ball.rho - AIR) * V * g, a0 = F / ((ball.rho + AIR / 2) * V), v2 = F / (0.5 * AIR * CD * Math.PI * ball.d * ball.d / 4);
    var q = Math.exp(a0 * y / v2);
    return Math.sqrt(v2) / a0 * Math.log(q + Math.sqrt(q * q - 1));
  }

  PL.FreeFall = function (R, opts) {
    opts = opts || {};
    var g = opts.g || G_HAIL;
    var delay = opts.delay !== undefined ? opts.delay : R.range(0.003, 0.009);
    var noise = opts.noise !== undefined ? opts.noise : 0.0003;
    function time(y, k, ball) {
      var r = R.child('y=' + Math.round(y * 1000) + '|k=' + k + (ball ? '|' + ball.key : ''));
      var t = (ball ? airTime(y, g, ball) : Math.sqrt(2 * y / g)) + delay + noise * r.gauss();
      return Math.round(t * 1e4) / 1e4;          // the timer shows 0.1 ms
    }
    return { time: time, g: g, delay: delay, fallTime: function (y) { return Math.sqrt(2 * y / g); } };
  };
  PL.FreeFall.G_HAIL = G_HAIL;

  var audio = null;
  function knock() {                               // steel ball on a metal plate: a short bright «clack» and a low thump
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var n = audio.currentTime;
      [[2650, .32, .045], [4100, .16, .03], [1450, .18, .06]].forEach(function (p) {   // ring of the plate
        var o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = p[0]; g.gain.setValueAtTime(p[1], n); g.gain.exponentialRampToValueAtTime(0.0001, n + p[2]);
        o.connect(g); g.connect(audio.destination); o.start(n); o.stop(n + p[2] + .01);
      });
      var t = audio.createOscillator(), tg = audio.createGain();                         // the thump of the stand
      t.frequency.setValueAtTime(160, n); t.frequency.exponentialRampToValueAtTime(60, n + .08);
      tg.gain.setValueAtTime(.5, n); tg.gain.exponentialRampToValueAtTime(0.0001, n + .09);
      t.connect(tg); tg.connect(audio.destination); t.start(n); t.stop(n + .1);
    } catch (e) { /* no sound: fine */ }
  }

  PL.FreeFallPanel = function (host, o) {
    var hand = o.mode === 'hand';
    var st = { y: o.y || 0.5, busy: false, count: {}, shown: 0, ball: 0, held: true, hand: null, phase: 'idle', sound: true, kind: null, fixed: false };
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    host.innerHTML = '';
    host.classList.add('cnt', 'ff');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas');
    cv.setAttribute('role', 'img'); stage.appendChild(cv);
    var ctl = PL.el('div', 'cnt-controls');
    var status = PL.el('p', 'cnt-status'); status.setAttribute('aria-live', 'polite');
    host.appendChild(stage); host.appendChild(ctl); host.appendChild(status);

    /* ---------- controls ---------- */
    var yIn, btns = [], handBtn = null;
    function group(labelKey) {
      var g = PL.el('div', 'cnt-group');
      g.appendChild(PL.el('span', 'cnt-label', PL.t(labelKey)));
      var row = PL.el('div', 'cnt-row'); g.appendChild(row); ctl.appendChild(g);
      return row;
    }
    function build() {
      ctl.innerHTML = ''; btns = []; handBtn = null;
      if (!hand) {
        var hy = group('ff.height');
        var minus = PL.el('button', 'cnt-step', '−'); minus.type = 'button'; minus.setAttribute('aria-label', PL.t('ff.down'));
        var plus = PL.el('button', 'cnt-step', '+'); plus.type = 'button'; plus.setAttribute('aria-label', PL.t('ff.up'));
        yIn = PL.el('input', 'cnt-v'); yIn.type = 'text'; yIn.inputMode = 'decimal'; yIn.dir = 'ltr';
        yIn.value = (st.y * 100).toFixed(1); yIn.setAttribute('aria-label', PL.t('ff.height'));
        minus.addEventListener('click', function () { setY(st.y - o.ystep); });
        plus.addEventListener('click', function () { setY(st.y + o.ystep); });
        yIn.addEventListener('change', function () { var v = PL.parse(yIn.value); setY(PL.isNum(v) ? v / 100 : st.y); });
        hy.appendChild(minus); hy.appendChild(yIn); hy.appendChild(PL.el('span', 'cnt-unit ltr', 'cm')); hy.appendChild(plus);
        btns.push(minus, plus, yIn);
      }
      var act = PL.el('div', 'cnt-actions'); ctl.appendChild(act);
      if (!hand) {
        var go = PL.el('button', 'btn btn-primary pl-btn', PL.t('ff.release')); go.type = 'button';
        go.addEventListener('click', drop); act.appendChild(go); btns.push(go);
      } else {
        var ready = PL.el('button', 'btn btn-ghost pl-btn', PL.t('ff.ready')); ready.type = 'button';
        ready.addEventListener('click', handReady); act.appendChild(ready); btns.push(ready);
        handBtn = PL.el('button', 'btn btn-primary pl-btn ff-watch', PL.t(st.phase === 'running' ? 'ff.stop' : 'ff.start')); handBtn.type = 'button';
        handBtn.addEventListener('click', handPress); act.appendChild(handBtn);
        handBtn.disabled = st.phase !== 'armed' && st.phase !== 'running';
      }
      var snd = PL.el('button', 'pl-chip cnt-sound', PL.t(st.sound ? 'cnt.soundOn' : 'cnt.soundOff')); snd.type = 'button';
      snd.setAttribute('aria-pressed', st.sound ? 'true' : 'false');
      snd.addEventListener('click', function () { st.sound = !st.sound; build(); });
      act.appendChild(snd);
      btns.forEach(function (b, i) { b.disabled = st.busy || (st.fixed && i < 3); });      // the first three set the height
      cv.setAttribute('aria-label', PL.t('ff.aria'));
    }
    function setY(y) {
      y = Math.max(o.ymin, Math.min(o.ymax, Math.round(y * 1000) / 1000));
      st.y = y; if (yIn) yIn.value = (y * 100).toFixed(1);
      st.shown = 0; st.ball = 0; st.held = true; draw();
    }
    function say(t, kind) { status.textContent = t; status.className = 'cnt-status' + (kind ? ' ' + kind : ''); }

    /* ---------- one drop: the ball falls in real time; the timer runs ---------- */
    function fall(onDone) {
      var kind = st.kind, key = Math.round(st.y * 1000) + (kind ? kind.key : ''), k = (st.count[key] || 0) + 1;
      var t = o.engine.time(st.y, k, kind), tf = o.engine.fallTime(st.y), delay = t - tf;
      st.busy = true; st.held = true; st.ball = 0; st.shown = 0; build();
      var t0 = performance.now();
      (function step(now) {
        var e = (now - t0) / 1000;
        st.shown = Math.min(e, t);
        var fe = Math.max(0, e - delay);
        st.held = e < delay;
        st.ball = Math.min(1, 0.5 * o.engine.g * fe * fe / st.y);
        draw();
        if (e < t && !reduce) requestAnimationFrame(step);
        else {
          st.shown = t; st.ball = 1; st.held = false; draw();
          if (st.sound) knock();
          st.count[key] = k; st.busy = false;
          onDone({ y: st.y, t: t, k: k, ball: kind }, t0 + t * 1000);
        }
      })(t0);
      return t0;
    }
    function drop() {
      if (st.busy) return;
      say(PL.t('ff.falling'));
      fall(function (r) {
        build();
        say(o.say && o.say(r) || PL.t('ff.done', { t: PL.iso(r.t.toFixed(4) + ' s'), y: PL.iso((r.y * 100).toFixed(1) + ' cm'), k: r.k }));
        if (o.onReading) o.onReading(r);
      });
    }

    // Hand timing (Lab 01 Part B): the magnet lets go at a moment the student cannot predict
    var wait = 0, tRelease = 0, tStart = 0, result = null;
    function handReady() {
      if (st.busy || st.phase === 'armed') return;
      st.phase = 'armed'; st.hand = null; result = null; st.shown = 0; st.ball = 0; st.held = true;
      build(); draw(); say(PL.t('ff.armed'));
      clearTimeout(wait);
      wait = setTimeout(function () {
        tRelease = performance.now(); tStart = 0;
        fall(function (r, tHit) {
          result = r; result.tHit = tHit;
          if (st.phase === 'done') finishHand();
          else say(PL.t('ff.pressStop'));
          build();
        });
      }, 1200 + Math.random() * 2000);
    }
    function handPress() {
      var now = performance.now();
      if (st.phase === 'armed') {
        if (!tRelease || now < tRelease) {               // pressed before the ball left: a false start
          clearTimeout(wait); st.phase = 'idle'; tRelease = 0; build(); say(PL.t('ff.falseStart'), 'pl-bad'); return;
        }
        tStart = now; st.phase = 'running'; build(); handBtn && handBtn.focus(); return;
      }
      if (st.phase === 'running') {
        st.hand = (now - tStart) / 1000; st.phase = 'done'; tRelease = 0; build();
        if (result) finishHand();
      }
    }
    function finishHand() {
      var r = { y: result.y, t: result.t, k: result.k, hand: Math.round(st.hand * 100) / 100 };
      st.phase = 'idle'; build(); draw();
      say(PL.t('ff.handDone', { h: PL.iso(r.hand.toFixed(2) + ' s'), t: PL.iso(r.t.toFixed(4) + ' s') }));
      if (o.onReading) o.onReading(r);
    }
    document.addEventListener('keydown', function (e) {
      if (!hand || (e.code !== 'Space' && e.key !== ' ')) return;
      if (st.phase !== 'armed' && st.phase !== 'running') return;
      var r = host.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return;
      e.preventDefault(); handPress();
    });

    /* ---------- drawing ---------- */
    var W = 0, H = 0, dpr = 1;
    function size() {
      var b = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      W = Math.max(280, b.width); H = W < 560 ? 270 : 340;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      if (W >= 900) { H = 340; cv.height = Math.round(H * 1.3 * dpr); cv.style.height = H * 1.3 + 'px'; W /= 1.3; dpr *= 1.3; }   // a wide place: the same drawing, 1.3 times larger
      draw();
    }
    function col(n, f) { return PL.cssVar(n, f); }
    /* Half-realistic drawing (D39): metal stand, copper coil, steel ball, impact pad, timer box.
       Device colours are the colours of the real objects; page colours come from site.css. */
    function lin(ctx, x0, y0, x1, y1, stops) {
      var g = ctx.createLinearGradient(x0, y0, x1, y1);
      stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g;
    }
    function rr(ctx, x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    var METAL = [[0, '#8E959F'], [.45, '#EEF0F3'], [1, '#6F7680']];
    function draw() {
      if (!W) return;
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var bg = col('--c-band', '#F6F7F9'), mut = col('--c-muted', '#5B6170'),
          acc = col('--c-accent', '#2457D6'), font = col('--font-main', 'sans-serif');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.direction = 'ltr';
      var narrow = W < 560;
      var pad = H - 44, top = W < 560 ? 58 : 44, ymax = o.ymax + 0.08, k = (pad - top) / ymax;   // px per metre
      var px = narrow ? W * 0.34 : W * 0.28, R = 9, rod = px - 60;
      // shadow, base and rod
      ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(px - 10, pad + 32, 120, 7, 0, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = lin(ctx, 0, pad + 12, 0, pad + 30, [[0, '#4A505A'], [1, '#22262D']]);
      rr(ctx, rod - 40, pad + 12, 190, 18, 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(rod - 36, pad + 13, 182, 2);
      ctx.fillStyle = lin(ctx, rod, 0, rod + 11, 0, METAL);
      rr(ctx, rod, top - 18, 11, pad - top + 32, 3); ctx.fill();
      // metre scale on the rod (cm)
      ctx.strokeStyle = mut; ctx.fillStyle = mut; ctx.lineWidth = 1; ctx.font = '11px ' + font;
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (var c = 0; c <= Math.round(ymax * 100); c += 5) {                                         // zero = the top of the pad, where y starts
        var yy = Math.round(pad - 6 - c / 100 * k) + 0.5, l = c % 10 === 0 ? 9 : 5;
        ctx.beginPath(); ctx.moveTo(rod + 11, yy); ctx.lineTo(rod + 11 + l, yy); ctx.stroke();
        if (c % 20 === 0) ctx.fillText(String(c), rod - 6, yy);
      }
      ctx.fillText('cm', rod - 6, top - 24);
      // impact pad: metal plate on a dark block; it flashes blue when hit
      ctx.fillStyle = '#2B2F36'; rr(ctx, px - 30, pad + 4, 60, 9, 2); ctx.fill();
      ctx.fillStyle = lin(ctx, 0, pad - 6, 0, pad + 5, [[0, '#B4BAC3'], [1, '#5C626B']]);
      rr(ctx, px - 34, pad - 6, 68, 11, 3); ctx.fill();
      ctx.fillStyle = st.ball >= 1 ? acc : 'rgba(255,255,255,.45)'; ctx.fillRect(px - 32, pad - 6, 64, 2);
      // electromagnet at height y (the bottom of the held ball is y above the pad)
      var yb = pad - 6 - st.y * k, magY = yb - 2 * R;
      ctx.fillStyle = '#30353D'; rr(ctx, rod - 4, magY - 26, 19, 22, 4); ctx.fill();               // clamp on the rod
      ctx.fillStyle = '#8A9099'; ctx.beginPath(); ctx.arc(rod + 5.5, magY - 15, 3, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = lin(ctx, 0, magY - 20, 0, magY - 11, METAL); ctx.fillRect(rod + 15, magY - 20, px - 16 - rod - 15, 9);   // arm
      ctx.fillStyle = lin(ctx, px - 16, 0, px + 16, 0, [[0, '#7A3F15'], [.5, '#E39A5A'], [1, '#6E3712']]);            // copper coil
      ctx.fillRect(px - 16, magY - 32, 32, 28);
      ctx.strokeStyle = 'rgba(90,40,10,.45)'; ctx.lineWidth = 1;
      for (var w = magY - 30; w < magY - 5; w += 3) { ctx.beginPath(); ctx.moveTo(px - 16, w + .5); ctx.lineTo(px + 16, w + .5); ctx.stroke(); }
      ctx.fillStyle = '#2E3238'; rr(ctx, px - 18, magY - 35, 36, 5, 2); ctx.fill(); rr(ctx, px - 18, magY - 5, 36, 5, 2); ctx.fill();
      ctx.fillStyle = '#8D939C'; ctx.fillRect(px - 4, magY, 8, 2);                                  // pole piece
      var lampOn = st.held && st.phase !== 'done' && !(st.ball > 0);                                 // lamp: on while the magnet holds
      ctx.fillStyle = lampOn ? '#F5B82E' : '#5A5F68'; ctx.beginPath(); ctx.arc(px + 26, magY - 18, 4, 0, 2 * Math.PI); ctx.fill();
      // height arrow
      ctx.strokeStyle = acc; ctx.fillStyle = acc; ctx.lineWidth = 1.3; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(px + 42, yb); ctx.lineTo(px + 42, pad - 6); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(px + 36, yb); ctx.lineTo(px + 48, yb); ctx.moveTo(px + 36, pad - 6); ctx.lineTo(px + 48, pad - 6); ctx.stroke();
      ctx.font = '600 13px ' + font; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('y = ' + (st.y * 100).toFixed(1) + ' cm', px + 52, W < 560 && (yb + pad - 6) / 2 < 158 ? 158 : (yb + pad - 6) / 2);
      // the ball: steel, unless the lab hung another one
      var by = Math.min(yb - R + st.ball * (pad - 6 - yb), pad - 6 - R);
      var g = ctx.createRadialGradient(px - 3, by - 4, 1, px, by, R + 1);
      var look = st.kind && st.kind.look || ['#FFFFFF', '#C9CED6', '#5E6570', '#3A3F47'];
      g.addColorStop(0, look[0]); g.addColorStop(.3, look[1]); g.addColorStop(.85, look[2]); g.addColorStop(1, look[3]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, by, R, 0, 2 * Math.PI); ctx.fill();
      if (st.kind && st.kind.cap) { ctx.fillStyle = '#4A505A'; rr(ctx, px - 4, by - R - 1, 8, 3, 1); ctx.fill(); }
      // timer box, cables (red from the magnet, black from the pad)
      var bw = narrow ? Math.min(150, W - px - 70) : Math.min(230, W * 0.34), bh = narrow ? 84 : 104;
      var bx = W - bw - (narrow ? 10 : 30), byy = narrow ? 60 : 84;
      ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.strokeStyle = '#C0392B'; ctx.beginPath(); ctx.moveTo(px, magY - 35);
      ctx.bezierCurveTo(px + 40, magY - 80, bx - 60, byy - 10, bx, byy + bh * .35); ctx.stroke();
      ctx.strokeStyle = '#2C3E50'; ctx.beginPath(); ctx.moveTo(px + 34, pad);
      ctx.bezierCurveTo(px + 110, pad + 8, bx - 40, byy + bh + 70, bx + bw * .5, byy + bh); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.fillStyle = lin(ctx, 0, byy, 0, byy + bh, [[0, '#3B414B'], [1, '#22262D']]); rr(ctx, bx, byy, bw, bh, 12); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(bx + 6, byy + 2, bw - 12, 2);
      var lx = bx + 10, ly = byy + 12, lw = bw - 20, lh = bh * .5;
      ctx.fillStyle = '#0D1A12'; rr(ctx, lx, ly, lw, lh, 6); ctx.fill();
      ctx.fillStyle = '#8CF5A8'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.font = '600 ' + Math.min(narrow ? 24 : 32, Math.floor(lw / 5.6)) + 'px ui-monospace, Menlo, Consolas, monospace';
      ctx.fillText(st.shown.toFixed(4), lx + lw - 22, ly + lh / 2 + 1);
      ctx.fillStyle = '#4E8F62'; ctx.font = '12px ' + font; ctx.fillText('s', lx + lw - 8, ly + lh / 2 + 2);
      ctx.fillStyle = '#AEB4BE'; ctx.font = '11px ' + font; ctx.textAlign = 'left';
      ctx.direction = PL.lang() === 'ar' ? 'rtl' : 'ltr';
      ctx.textAlign = 'center'; ctx.fillText(PL.t('ff.timer'), bx + bw / 2, byy + bh - 14);
      ctx.direction = 'ltr';
      ctx.fillStyle = st.busy ? '#F1C40F' : '#2ECC71'; ctx.beginPath(); ctx.arc(bx + 18, byy + bh - 14, 4, 0, 2 * Math.PI); ctx.fill();
      if (hand) {
        ctx.fillStyle = mut; ctx.font = '11px ' + font; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.direction = PL.lang() === 'ar' ? 'rtl' : 'ltr';
        ctx.fillText(PL.t('ff.stopwatch'), bx + bw / 2, byy + bh + 16); ctx.direction = 'ltr';
        ctx.fillStyle = acc; ctx.font = '600 26px ui-monospace, Menlo, Consolas, monospace';
        var sw = st.phase === 'running' ? (performance.now() - tStart) / 1000 : (st.hand || 0);
        ctx.fillText(sw.toFixed(2) + ' s', bx + bw / 2, byy + bh + 34);
        if (st.phase === 'running') requestAnimationFrame(draw);
      }
    }

    if (window.ResizeObserver) new ResizeObserver(size).observe(stage);
    else window.addEventListener('resize', size);
    document.addEventListener('langchange', function () { build(); draw(); });
    document.addEventListener('themechange', draw);
    build(); size();
    return {
      setY: setY,
      use: function (ball, y) {
        if (st.busy) return false;
        st.kind = ball || null; st.fixed = !!ball; status.textContent = '';
        build(); setY(y || st.y); return true;
      }
    };
  };
})();
