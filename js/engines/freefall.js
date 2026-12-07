/* ============================================================
   Physics Lab: the FREE-FALL ENGINE and its PANEL (03.3.2)
   The common teaching set-up (D32): an electromagnet holds a steel ball
   at a height y above an impact pad. Switching the magnet off starts the
   timer; the ball hitting the pad stops it.

   Physics (seeded per student, D15):
     t = sqrt(2y / g) + δ + noise
     g      accepted g, 9.81 m/s² (D33: Bandar chose the textbook value)
     δ      release delay of the magnet: the ball stays held for a few ms
            after the current stops (left-over magnetism), 3–9 ms ⚠️ VERIFY
     noise  0.3 ms per drop (ball and pad contact) ⚠️ VERIFY
   The timer shows 0.1 ms. The height scale is read to 1 mm.

   How a lab uses it:
     var ff = PL.FreeFall(PL.Rand('p101lab02|' + seed));
     ff.time(0.80, 2)       // electronic time (s) of drop no. 2 at y = 0.80 m (same every time)
     PL.FreeFallPanel(host, {
       engine: ff, mode: 'timer',              // or 'hand' (Lab 01 Part B: the student times it too)
       y: 0.50, ymin: 0.10, ymax: 1.50, ystep: 0.05,
       onReading: function (r) { … }           // r = { y, t, k } or, in 'hand' mode, { y, t, hand, k }
     });
   Colours come from css/site.css (--c-sim-*) and follow the display mode.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;
  var G_HAIL = 9.81;    // m/s², accepted value (D33). Local Hail value ≈ 9.79, mentioned in the lab text only

  PL.FreeFall = function (R, opts) {
    opts = opts || {};
    var g = opts.g || G_HAIL;
    var delay = opts.delay !== undefined ? opts.delay : R.range(0.003, 0.009);
    var noise = opts.noise !== undefined ? opts.noise : 0.0003;
    function time(y, k) {
      var r = R.child('y=' + Math.round(y * 1000) + '|k=' + k);
      var t = Math.sqrt(2 * y / g) + delay + noise * r.gauss();
      return Math.round(t * 1e4) / 1e4;          // the timer shows 0.1 ms
    }
    return { time: time, g: g, delay: delay, fallTime: function (y) { return Math.sqrt(2 * y / g); } };
  };
  PL.FreeFall.G_HAIL = G_HAIL;

  var audio = null;
  function knock() {                               // the ball hitting the pad
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var len = Math.floor(audio.sampleRate * 0.05), buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
      var s = audio.createBufferSource(); s.buffer = buf;
      var gn = audio.createGain(); gn.gain.value = 0.6; s.connect(gn); gn.connect(audio.destination); s.start();
    } catch (e) { /* no sound: fine */ }
  }

  PL.FreeFallPanel = function (host, o) {
    var hand = o.mode === 'hand';
    var st = { y: o.y || 0.5, busy: false, count: {}, shown: 0, ball: 0, held: true, hand: null, phase: 'idle', sound: true };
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
      btns.forEach(function (b) { b.disabled = st.busy; });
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
      var key = Math.round(st.y * 1000), k = (st.count[key] || 0) + 1;
      var t = o.engine.time(st.y, k), tf = o.engine.fallTime(st.y), delay = t - tf;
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
          onDone({ y: st.y, t: t, k: k }, t0 + t * 1000);
        }
      })(t0);
      return t0;
    }
    function drop() {
      if (st.busy) return;
      say(PL.t('ff.falling'));
      fall(function (r) {
        build();
        say(PL.t('ff.done', { t: PL.iso(r.t.toFixed(4) + ' s'), y: PL.iso((r.y * 100).toFixed(1) + ' cm'), k: r.k }));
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
      W = Math.max(280, b.width); H = W < 560 ? 330 : 360;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      draw();
    }
    function col(n, f) { return PL.cssVar(n, f); }
    function draw() {
      if (!W) return;
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var bg = col('--c-sim-bg', '#0E1117'), grid = col('--c-sim-grid', '#2E3646'), txt = col('--c-sim-text', '#E8EAF0'),
          mut = col('--c-sim-muted', '#A9B0BF'), blue = col('--c-sim-blue', '#58C4DD'), yel = col('--c-sim-yellow', '#FFD866'),
          dead = col('--c-sim-dead', '#262D3B'), panel = col('--c-sim-panel', '#0B0E14'), font = col('--font-main', 'sans-serif');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.direction = 'ltr';
      var narrow = W < 560;
      var pad = H - 34, top = 30, ymax = o.ymax + 0.08, k = (pad - top) / ymax;   // px per metre
      var px = narrow ? W * 0.3 : W * 0.26, R = 8;
      // stand and metre scale
      ctx.fillStyle = dead; ctx.fillRect(px - 52, top - 10, 8, pad - top + 18);
      ctx.fillRect(px - 90, pad + 8, 150, 8);
      ctx.strokeStyle = mut; ctx.fillStyle = mut; ctx.font = '11px ' + font; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (var c = 0; c <= Math.round(ymax * 100); c += 5) {
        var yy = Math.round(pad - c / 100 * k) + 0.5, l = c % 10 === 0 ? 10 : 5;
        ctx.beginPath(); ctx.moveTo(px - 44, yy); ctx.lineTo(px - 44 + l, yy); ctx.stroke();
        if (c % 20 === 0) ctx.fillText(String(c), px - 58, yy);
      }
      ctx.textAlign = 'right'; ctx.fillText('cm', px - 58, top - 16);
      // impact pad
      ctx.fillStyle = grid; ctx.fillRect(px - 30, pad, 60, 8);
      ctx.fillStyle = st.ball >= 1 ? yel : blue; ctx.fillRect(px - 22, pad - 3, 44, 3);
      // electromagnet at height y (bottom of the ball at y above the pad)
      var yb = pad - st.y * k;                       // bottom of the held ball
      var magY = yb - 2 * R;
      ctx.fillStyle = dead; ctx.fillRect(px - 44, magY - 14, 30, 6);   // arm
      ctx.fillStyle = grid; ctx.fillRect(px - 16, magY - 22, 32, 22);
      ctx.fillStyle = st.held && st.phase !== 'done' && !(st.ball > 0) ? yel : panel;          // lamp: on while the magnet holds
      ctx.beginPath(); ctx.arc(px + 24, magY - 11, 4, 0, 2 * Math.PI); ctx.fill();
      // height arrow
      ctx.strokeStyle = blue; ctx.fillStyle = blue; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(px + 40, yb); ctx.lineTo(px + 40, pad); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '600 13px ' + font; ctx.textAlign = 'left';
      ctx.fillText('y = ' + (st.y * 100).toFixed(1) + ' cm', px + 48, (yb + pad) / 2);
      // ball
      var by = yb - R + st.ball * (pad - yb);
      var g = ctx.createRadialGradient(px - 3, by - 3, 1, px, by, R);
      g.addColorStop(0, txt); g.addColorStop(1, mut);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, Math.min(by, pad - R), R, 0, 2 * Math.PI); ctx.fill();
      // timer box with cables
      var bx = narrow ? W * 0.56 : W * 0.6, bw = narrow ? W - bx - 12 : Math.min(300, W - bx - 30), byy = narrow ? 70 : 90, bh = 96;
      ctx.strokeStyle = grid; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px + 16, magY - 16); ctx.lineTo(bx - 24, magY - 16); ctx.lineTo(bx - 24, byy + 30); ctx.lineTo(bx, byy + 30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px + 30, pad + 4); ctx.lineTo(bx - 12, pad + 4); ctx.lineTo(bx - 12, byy + bh - 20); ctx.lineTo(bx, byy + bh - 20); ctx.stroke();
      ctx.fillStyle = panel; ctx.strokeStyle = grid;
      ctx.beginPath(); ctx.rect(bx, byy, bw, bh); ctx.fill(); ctx.stroke();
      ctx.fillStyle = mut; ctx.font = '11px ' + font; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(PL.t('ff.timer'), bx + bw / 2, byy + 8);
      ctx.fillStyle = yel; ctx.font = '600 ' + (narrow ? Math.min(26, Math.floor(bw / 6.2)) : 34) + 'px ui-monospace, Menlo, Consolas, monospace'; ctx.textBaseline = 'middle';
      ctx.fillText(st.shown.toFixed(4) + ' s', bx + bw / 2, byy + bh / 2 + 6);
      if (hand) {
        ctx.fillStyle = mut; ctx.font = '11px ' + font; ctx.textBaseline = 'top';
        ctx.fillText(PL.t('ff.stopwatch'), bx + bw / 2, byy + bh + 16);
        ctx.fillStyle = blue; ctx.font = '600 26px ui-monospace, Menlo, Consolas, monospace';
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
    return { setY: setY };
  };
})();
