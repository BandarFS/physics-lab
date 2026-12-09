/* ============================================================
   Physics Lab: the RAMP ENGINE and its PANEL (03.3.3)
   A steel ball rolls down a long, gentle aluminium track. A light gate at
   the top starts the digital timer when the ball leaves; a light gate at the
   bottom stops it. The student times the same run with a hand stopwatch.
   Used by Physics 101 Lab 01 (advanced activity: hand timing against the
   digital timer). Slow on purpose (about 4 s), so the reaction time is a
   small part of the time and the random and systematic errors show clearly
   (Dr. Bandar, 2026-12-09).

   Physics (seeded per student, D15):
     a = (5/7) g sin θ      a solid ball rolling without slipping
     t = sqrt(2 L / a) + noise
     L = 2.00 m, θ = 2.0°, g = 9.81 m/s² (D33) → t ≈ 4.0 s
     noise 1 ms per run (the ball and the track are not perfect) ⚠️ VERIFY
   Rolling friction is left out. The timer shows 1 ms.

   How a lab uses it:
     var rp = PL.Ramp(PL.Rand('p101lab01|ramp|' + seed));
     rp.time(3)          // electronic time (s) of run no. 3 (same every time)
     PL.RampPanel(host, { engine: rp, onReading: function (r) { … } });   // r = { t, hand, k }
   Colours of the page come from css/site.css; the device has the colours of the real objects.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;
  var G = 9.81, LEN = 2.00, THETA = 2.0;          // m/s², m, degrees

  PL.Ramp = function (R, opts) {
    opts = opts || {};
    var th = (opts.theta || THETA) * Math.PI / 180, len = opts.len || LEN;
    var a = 5 / 7 * G * Math.sin(th), noise = opts.noise !== undefined ? opts.noise : 0.001;
    function time(k) {
      var t = Math.sqrt(2 * len / a) + noise * R.child('run=' + k).gauss();
      return Math.round(t * 1000) / 1000;           // the timer shows 1 ms
    }
    return { time: time, a: a, len: len, theta: opts.theta || THETA };
  };

  var audio = null;
  function clack() {                                // the ball hits the end stop
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var n = audio.currentTime;
      [[2300, .28, .05], [3700, .14, .03]].forEach(function (p) {
        var o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = p[0]; g.gain.setValueAtTime(p[1], n); g.gain.exponentialRampToValueAtTime(0.0001, n + p[2]);
        o.connect(g); g.connect(audio.destination); o.start(n); o.stop(n + p[2] + .01);
      });
    } catch (e) { /* no sound: fine */ }
  }

  PL.RampPanel = function (host, o) {
    var st = { k: 0, s: 0, shown: 0, busy: false, phase: 'idle', hand: null, sound: true, gate: [false, false] };
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    host.innerHTML = '';
    host.classList.add('cnt', 'ff');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas');
    cv.setAttribute('role', 'img'); stage.appendChild(cv);
    var ctl = PL.el('div', 'cnt-controls');
    var status = PL.el('p', 'cnt-status'); status.setAttribute('aria-live', 'polite');
    host.appendChild(stage); host.appendChild(ctl); host.appendChild(status);

    var handBtn = null;
    function build() {
      ctl.innerHTML = '';
      var act = PL.el('div', 'cnt-actions'); ctl.appendChild(act);
      var ready = PL.el('button', 'btn btn-ghost pl-btn', PL.t('rp.ready')); ready.type = 'button';
      ready.disabled = st.phase === 'armed' || st.phase === 'running' || st.busy;
      ready.addEventListener('click', armed); act.appendChild(ready);
      handBtn = PL.el('button', 'btn btn-primary pl-btn ff-watch', PL.t(st.phase === 'running' ? 'ff.stop' : 'ff.start')); handBtn.type = 'button';
      handBtn.disabled = st.phase !== 'armed' && st.phase !== 'running';
      handBtn.addEventListener('click', press); act.appendChild(handBtn);
      var snd = PL.el('button', 'pl-chip cnt-sound', PL.t(st.sound ? 'cnt.soundOn' : 'cnt.soundOff')); snd.type = 'button';
      snd.setAttribute('aria-pressed', st.sound ? 'true' : 'false');
      snd.addEventListener('click', function () { st.sound = !st.sound; build(); });
      act.appendChild(snd);
      cv.setAttribute('aria-label', PL.t('rp.aria'));
    }
    function say(t, kind) { status.textContent = t; status.className = 'cnt-status' + (kind ? ' ' + kind : ''); }

    /* one run: the gate lets go at a moment the student cannot predict; the ball rolls in real time */
    var wait = 0, tRelease = 0, tStart = 0, result = null;
    function armed() {
      if (st.busy || st.phase === 'armed') return;
      st.phase = 'armed'; st.hand = null; result = null; st.s = 0; st.shown = 0;
      build(); draw(); say(PL.t('rp.armed'));
      clearTimeout(wait);
      wait = setTimeout(roll, 1200 + Math.random() * 2000);
    }
    function roll() {
      var k = st.k + 1, t = o.engine.time(k), a = 2 * o.engine.len / (t * t);   // same time as the timer shows
      var t0 = tRelease = performance.now(); st.busy = true;
      (function step(now) {
        var e = (now - t0) / 1000;
        st.shown = Math.min(e, t); st.s = Math.min(1, 0.5 * a * e * e / o.engine.len);
        draw();
        if (e < t && !reduce) requestAnimationFrame(step);
        else {
          st.shown = t; st.s = 1; st.busy = false; st.k = k; draw();
          if (st.sound) clack();
          result = { t: t, k: k };
          if (st.phase === 'done') finish();
          else if (st.phase === 'armed') { st.phase = 'idle'; tRelease = 0; result = null; say(PL.t('rp.missed'), 'pl-bad'); }   // the watch never started
          else say(PL.t('ff.pressStop'));
          build();
        }
      })(tRelease);
    }
    function press() {
      var now = performance.now();
      if (st.phase === 'armed') {
        if (!tRelease || now < tRelease) {                // pressed before the ball moved: a false start
          clearTimeout(wait); st.phase = 'idle'; tRelease = 0; build(); say(PL.t('ff.falseStart'), 'pl-bad'); return;
        }
        tStart = now; st.phase = 'running'; build(); if (handBtn) handBtn.focus(); draw(); return;
      }
      if (st.phase === 'running') {
        st.hand = (now - tStart) / 1000; st.phase = 'done'; tRelease = 0; build();
        if (result) finish();
      }
    }
    function finish() {
      var r = { t: result.t, k: result.k, hand: Math.round(st.hand * 100) / 100 };
      st.phase = 'idle'; result = null; build(); draw();
      say(PL.t('ff.handDone', { h: PL.iso(r.hand.toFixed(2) + ' s'), t: PL.iso(r.t.toFixed(3) + ' s') }));
      if (o.onReading) o.onReading(r);
    }
    document.addEventListener('keydown', function (e) {
      if (e.code !== 'Space' && e.key !== ' ') return;
      if (st.phase !== 'armed' && st.phase !== 'running') return;
      var r = host.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return;
      e.preventDefault(); press();
    });

    /* drawing: the track is drawn steeper than 2° so the eye can see the slope; the label gives the true angle */
    var W = 0, H = 0, dpr = 1;
    function size() {
      var b = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      W = Math.max(280, b.width); H = W < 560 ? 300 : 330;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      draw();
    }
    function col(n, f) { return PL.cssVar(n, f); }
    function lin(ctx, x0, y0, x1, y1, stops) {
      var g = ctx.createLinearGradient(x0, y0, x1, y1);
      stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g;
    }
    function rr(ctx, x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function draw() {
      if (!W) return;
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var bg = col('--c-band', '#F6F7F9'), mut = col('--c-muted', '#5B6170'), acc = col('--c-accent', '#2457D6'),
          font = col('--font-main', 'sans-serif'), narrow = W < 560;
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); ctx.direction = 'ltr';
      // track from (x0, y0) high on the left to (x1, y1) low on the right
      var x0 = 30, x1 = W - (narrow ? 30 : 60), y0 = narrow ? 118 : 110, y1 = H - 70, R = 8;
      var dx = x1 - x0, dy = y1 - y0, Ls = Math.hypot(dx, dy), ux = dx / Ls, uy = dy / Ls, nx = uy, ny = -ux;
      // support blocks and table
      ctx.fillStyle = 'rgba(0,0,0,.10)'; ctx.fillRect(10, y1 + 26, W - 20, 4);
      ctx.fillStyle = lin(ctx, 0, y0, 0, y1 + 26, [[0, '#B98A57'], [1, '#8A5F35']]);
      ctx.fillRect(x0 + 10, y0 + 8, 26, y1 + 26 - y0 - 8);
      ctx.fillRect(x1 - 36, y1 + 6, 26, 20);
      // aluminium track (an angle profile)
      ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(dy, dx));
      ctx.fillStyle = lin(ctx, 0, 0, 0, 12, [[0, '#EEF0F3'], [.5, '#B7BDC6'], [1, '#7C838D']]);
      rr(ctx, 0, 0, Ls, 12, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(2, 1, Ls - 4, 1.5);
      ctx.restore();
      // end stop
      ctx.fillStyle = '#2B2F36'; rr(ctx, x1 - 6, y1 - 30, 12, 30, 3); ctx.fill();
      // light gates near the top and at the bottom
      [[0.03, 0], [0.97, 1]].forEach(function (g) {
        var gx = x0 + dx * g[0], gy = y0 + dy * g[0];
        ctx.fillStyle = '#30353D'; rr(ctx, gx - 4, gy - 46, 8, 46, 2); ctx.fill();
        ctx.fillStyle = '#3B414B'; rr(ctx, gx - 9, gy - 54, 18, 12, 3); ctx.fill();
        var blocked = g[1] === 0 ? st.s === 0 : st.s >= 1;
        ctx.fillStyle = blocked ? '#E74C3C' : '#5A5F68'; ctx.beginPath(); ctx.arc(gx, gy - 48, 3, 0, 2 * Math.PI); ctx.fill();
      });
      // the ball, rolling on the track
      var bx = x0 + dx * (0.03 + 0.94 * st.s) + nx * (R), by = y0 + dy * (0.03 + 0.94 * st.s) + ny * (R) ;
      var gr = ctx.createRadialGradient(bx - 2, by - 3, 1, bx, by, R + 1);
      gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.3, '#C9CED6'); gr.addColorStop(.85, '#5E6570'); gr.addColorStop(1, '#3A3F47');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(bx, by, R, 0, 2 * Math.PI); ctx.fill();
      // labels: length and true angle
      ctx.fillStyle = mut; ctx.font = '12px ' + font; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText('L = ' + o.engine.len.toFixed(2) + ' m,  θ = ' + o.engine.theta.toFixed(1) + '°', (x0 + x1) / 2, y1 + 36);
      // timer box (top right) and the hand stopwatch under it
      var bw = narrow ? 140 : 190, bh = narrow ? 64 : 76, bxx = W - bw - (narrow ? 10 : 24), byy = 12;
      ctx.fillStyle = lin(ctx, 0, byy, 0, byy + bh, [[0, '#3B414B'], [1, '#22262D']]); rr(ctx, bxx, byy, bw, bh, 10); ctx.fill();
      var lx = bxx + 10, ly = byy + 9, lw = bw - 20, lh = bh * .52;
      ctx.fillStyle = '#0D1A12'; rr(ctx, lx, ly, lw, lh, 6); ctx.fill();
      ctx.fillStyle = '#8CF5A8'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.font = '600 ' + (narrow ? 20 : 26) + 'px ui-monospace, Menlo, Consolas, monospace';
      ctx.fillText(st.shown.toFixed(3), lx + lw - 20, ly + lh / 2 + 1);
      ctx.fillStyle = '#4E8F62'; ctx.font = '12px ' + font; ctx.fillText('s', lx + lw - 7, ly + lh / 2 + 2);
      ctx.fillStyle = '#AEB4BE'; ctx.font = '11px ' + font; ctx.textAlign = 'center';
      ctx.direction = PL.lang() === 'ar' ? 'rtl' : 'ltr';
      ctx.fillText(PL.t('ff.timer'), bxx + bw / 2, byy + bh - 11);
      ctx.fillStyle = mut; ctx.textBaseline = 'top';
      ctx.fillText(PL.t('ff.stopwatch'), narrow ? 80 : 110, 14);
      ctx.direction = 'ltr';
      ctx.fillStyle = acc; ctx.font = '600 ' + (narrow ? 22 : 26) + 'px ui-monospace, Menlo, Consolas, monospace'; ctx.textAlign = 'center';
      var sw = st.phase === 'running' ? (performance.now() - tStart) / 1000 : (st.hand || 0);
      ctx.fillText(sw.toFixed(2) + ' s', narrow ? 80 : 110, 34);
      if (st.phase === 'running') requestAnimationFrame(draw);
    }

    if (window.ResizeObserver) new ResizeObserver(size).observe(stage);
    else window.addEventListener('resize', size);
    document.addEventListener('langchange', function () { build(); draw(); });
    document.addEventListener('themechange', draw);
    build(); size();
    return {};
  };
})();
