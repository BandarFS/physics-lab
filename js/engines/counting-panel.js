/* ============================================================
   Physics Lab: the COUNTING PANEL (05.3.1)
   The picture and the buttons of the GM counter: the tube over its
   source, the scaler (counter) with its three readouts, and the controls:
   high voltage, counting time, source, count once, repeat many times.
   The physics lives in counting.js; this file only shows it.

   How a lab uses it:
     var panel = PL.CountingPanel(document.getElementById('panel'), {
       engine: gm,                         // from PL.Counting.GM(...)
       kind: 'a',                          // keeps this panel's readings apart from others
       V: 900, Vmin: 400, Vmax: 1300, Vstep: 20,
       times: [10, 30, 60, 100, 300], t: 30,
       sources: [ { key: 'S', label: 'cnt.srcS', src: ['S'] }, { key: 'none', label: 'cnt.srcNone', src: [] } ],
       source: 'S',
       repeats: [50, 100, 200],            // optional: adds "repeat × n"
       onReading: function (r, sourceKey) {},          // after one count
       onSeries: function (counts, settings) {}        // after a repeat run
     });
     panel.setV(880)                      // e.g. the operating voltage the student chose
   Colours come from css/site.css (the --c-sim-* variables) and follow the theme.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  var audio = null;
  function click(when) {                   // a short tick, like a real counter's speaker
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var len = Math.floor(audio.sampleRate * 0.004), buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      var s = audio.createBufferSource(); s.buffer = buf;
      var g = audio.createGain(); g.gain.value = 0.5;
      s.connect(g); g.connect(audio.destination);
      s.start(audio.currentTime + (when || 0));
    } catch (e) { /* no sound: fine */ }
  }

  PL.CountingPanel = function (host, o) {
    var st = {
      V: o.V || 900, t: o.t || (o.times || [30])[0], source: o.source || o.sources[0].key,
      rep: o.repeats ? o.repeats[Math.min(1, o.repeats.length - 1)] : 0,
      sound: false, busy: false
    };
    var shown = { N: 0, t: 0 }, flashes = [], discharge = false, raf = 0;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    host.innerHTML = '';
    host.classList.add('cnt');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas');
    cv.setAttribute('role', 'img');
    stage.appendChild(cv);
    var ctl = PL.el('div', 'cnt-controls');
    var status = PL.el('p', 'cnt-status'); status.setAttribute('aria-live', 'polite');
    host.appendChild(stage); host.appendChild(ctl); host.appendChild(status);

    /* ---------- controls ---------- */
    var vInput, btns = [];
    function group(labelKey) {
      var g = PL.el('div', 'cnt-group');
      g.appendChild(PL.el('span', 'cnt-label', PL.t(labelKey)));
      var row = PL.el('div', 'cnt-row'); g.appendChild(row); ctl.appendChild(g);
      return row;
    }
    function chip(text, on, fn) {
      var b = PL.el('button', 'pl-chip', text); b.type = 'button';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.addEventListener('click', fn); btns.push(b); return b;
    }
    function build() {
      ctl.innerHTML = ''; btns = [];
      // High voltage
      var hv = group('cnt.hv');
      var minus = PL.el('button', 'cnt-step', '−'); minus.type = 'button'; minus.setAttribute('aria-label', PL.t('cnt.vDown'));
      var plus = PL.el('button', 'cnt-step', '+'); plus.type = 'button'; plus.setAttribute('aria-label', PL.t('cnt.vUp'));
      vInput = PL.el('input', 'cnt-v'); vInput.type = 'text'; vInput.inputMode = 'numeric'; vInput.dir = 'ltr';
      vInput.value = st.V; vInput.setAttribute('aria-label', PL.t('cnt.hv'));
      minus.addEventListener('click', function () { setV(st.V - o.Vstep); });
      plus.addEventListener('click', function () { setV(st.V + o.Vstep); });
      vInput.addEventListener('change', function () { var v = PL.parse(vInput.value); setV(PL.isNum(v) ? v : st.V); });
      hv.appendChild(minus); hv.appendChild(vInput); hv.appendChild(PL.el('span', 'cnt-unit ltr', 'V')); hv.appendChild(plus);
      btns.push(minus, plus, vInput);
      // Counting time
      var tr = group('cnt.time');
      o.times.forEach(function (t) {
        tr.appendChild(chip(PL.iso(t + ' s'), st.t === t, function () { st.t = t; build(); draw(); }));
      });
      // Source
      var sr = group('cnt.source');
      o.sources.forEach(function (s) {
        sr.appendChild(chip(PL.t(s.label), st.source === s.key, function () { st.source = s.key; build(); draw(); }));
      });
      // Actions
      var act = PL.el('div', 'cnt-actions'); ctl.appendChild(act);
      var go = PL.el('button', 'btn btn-primary pl-btn', PL.t('cnt.count')); go.type = 'button';
      go.addEventListener('click', countOnce); act.appendChild(go); btns.push(go);
      if (o.repeats) {
        var many = PL.el('button', 'btn btn-ghost pl-btn', PL.t('cnt.repeat', { n: st.rep })); many.type = 'button';
        many.addEventListener('click', countMany); act.appendChild(many); btns.push(many);
        o.repeats.forEach(function (n) {
          act.appendChild(chip(PL.iso('×' + n), st.rep === n, function () { st.rep = n; build(); }));
        });
      }
      var snd = chip(PL.t(st.sound ? 'cnt.soundOn' : 'cnt.soundOff'), st.sound, function () {
        st.sound = !st.sound; if (st.sound) click(); build();
      });
      snd.classList.add('cnt-sound'); act.appendChild(snd);
      btns.forEach(function (b) { if (b !== snd) b.disabled = st.busy; });
      cv.setAttribute('aria-label', PL.t('cnt.aria'));
    }
    function setV(v) {
      v = Math.max(o.Vmin, Math.min(o.Vmax, Math.round(v)));   // buttons move by Vstep; a typed value is kept to 1 V
      st.V = v; if (vInput) vInput.value = v;
      discharge = false; draw();
    }
    function source() { return o.sources.filter(function (s) { return s.key === st.source; })[0]; }

    /* ---------- counting ---------- */
    function countOnce() {
      if (st.busy) return;
      var s = source();
      var r = o.engine.measure({ kind: o.kind, V: st.V, t: st.t, src: s.src });
      run(r, function () {
        var msg = PL.t('cnt.done', { n: PL.iso(r.N), t: PL.iso(r.t + ' s'), v: PL.iso(r.V + ' V') });
        if (r.discharge) msg += ' ' + PL.t('cnt.discharge');
        status.textContent = msg;
        status.classList.toggle('pl-bad', r.discharge);
        if (o.onReading) o.onReading(r, s.key);
      });
    }
    function countMany() {
      if (st.busy) return;
      var s = source(), n = st.rep;
      var list = o.engine.series({ kind: o.kind + '-rep', V: st.V, t: st.t, src: s.src }, n);
      st.busy = true; build(); shown.t = st.t;
      var i = 0, step = reduce ? n : Math.max(1, Math.round(n / 60));
      (function tick() {
        i = Math.min(n, i + step);
        shown.N = list[i - 1];
        status.textContent = PL.t('cnt.repeating', { i: PL.iso(i), n: PL.iso(n) });
        for (var f = 0; f < 3; f++) flashes.push({ y: Math.random(), a: 1 });
        draw();
        if (i < n) { raf = requestAnimationFrame(tick); return; }
        st.busy = false; build();
        status.textContent = PL.t('cnt.repeatDone', { n: PL.iso(n), t: PL.iso(st.t + ' s') });
        status.classList.remove('pl-bad');
        if (o.onSeries) o.onSeries(list, { V: st.V, t: st.t, source: s.key });
      })();
    }

    // Play one reading: the counter runs up while the clock runs (faster than real time when long)
    function run(r, done) {
      st.busy = true; build(); status.classList.remove('pl-bad');
      status.textContent = PL.t('cnt.counting');
      var D = reduce ? 0.3 : (r.t <= 3 ? r.t : Math.min(3, 1 + Math.log10(r.t)));   // seconds on screen
      var full = r.events.length === r.N, start = performance.now(), last = 0, ei = 0;
      discharge = r.discharge;
      (function frame(now) {
        var e = Math.min(1, (now - start) / 1000 / D), s = e * r.t;
        var n0 = ei;
        while (ei < r.events.length && r.events[ei] <= s) ei++;
        var fresh = ei - n0;
        shown.N = full ? ei : Math.round(r.N * e);
        shown.t = s;
        for (var f = 0; f < Math.min(fresh, 6); f++) flashes.push({ y: Math.random(), a: 1 });
        if (st.sound && fresh) {
          var dt = (s - last) / (r.t / D);           // real seconds in this frame
          for (var c = 0; c < Math.min(fresh, 12); c++) click(Math.random() * dt);
        }
        last = s;
        draw();
        if (e < 1) { raf = requestAnimationFrame(frame); return; }
        shown.N = r.N; shown.t = r.t; draw();
        st.busy = false; build(); done();
      })(start);
    }

    /* ---------- drawing ---------- */
    var W = 0, H = 0, dpr = 1;
    function size() {
      var b = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      W = Math.max(280, b.width); H = W < 560 ? 230 : 250;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      draw();
    }
    function col(n, f) { return PL.cssVar(n, f); }
    function rr(ctx, x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function draw() {
      if (!W) return;
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var bg = col('--c-sim-bg', '#0E1117'), line = col('--c-sim-grid', '#2E3646'), txt = col('--c-sim-text', '#E8EAF0'),
          mut = col('--c-sim-muted', '#A9B0BF'), blue = col('--c-sim-blue', '#58C4DD'), yel = col('--c-sim-yellow', '#FFD866'),
          panel = col('--c-sim-panel', '#0B0E14'), font = col('--font-main', 'sans-serif');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      var narrow = W < 560;
      // --- stand: tube over the source (always on the left: it is a physical picture)
      var cx = narrow ? W * 0.2 : W * 0.24, tw = 34, th = 118, ty = 26;
      ctx.strokeStyle = line; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 70, H - 30); ctx.lineTo(cx + 70, H - 30); ctx.stroke();       // base
      ctx.beginPath(); ctx.moveTo(cx - 62, H - 30); ctx.lineTo(cx - 62, ty - 6); ctx.stroke();        // post
      ctx.beginPath(); ctx.moveTo(cx - 62, ty + 18); ctx.lineTo(cx - tw / 2, ty + 18); ctx.stroke();  // clamp
      // tube body
      ctx.fillStyle = panel; rr(ctx, cx - tw / 2, ty, tw, th, 8); ctx.fill();
      ctx.strokeStyle = mut; ctx.lineWidth = 1.5; rr(ctx, cx - tw / 2, ty, tw, th, 8); ctx.stroke();
      ctx.strokeStyle = line; ctx.beginPath(); ctx.moveTo(cx, ty + 8); ctx.lineTo(cx, ty + th - 10); ctx.stroke(); // anode wire
      ctx.strokeStyle = yel; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - tw / 2 + 4, ty + th); ctx.lineTo(cx + tw / 2 - 4, ty + th); ctx.stroke(); // window
      // flashes: an avalanche along the wire for each count
      if (discharge) { ctx.fillStyle = 'rgba(255,216,102,.35)'; rr(ctx, cx - tw / 2 + 3, ty + 4, tw - 6, th - 8, 6); ctx.fill(); }
      flashes = flashes.filter(function (f) { return f.a > 0.05; }).slice(-40);
      flashes.forEach(function (f) {
        var y = ty + 12 + f.y * (th - 24);
        var g = ctx.createRadialGradient(cx, y, 0, cx, y, 14);
        g.addColorStop(0, 'rgba(88,196,221,' + f.a + ')'); g.addColorStop(1, 'rgba(88,196,221,0)');
        ctx.fillStyle = g; ctx.fillRect(cx - 14, y - 14, 28, 28);
        f.a *= 0.8;
      });
      if (flashes.length && !st.busy) requestAnimationFrame(draw);
      // source on its shelf
      var s = source(), sy = ty + th + 34;
      ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 50, sy + 8); ctx.lineTo(cx + 50, sy + 8); ctx.stroke();
      if (s.src.length) {
        s.src.forEach(function (k, i) {
          var x = cx + (s.src.length === 1 ? 0 : (i ? 14 : -14));
          ctx.fillStyle = yel; ctx.beginPath(); ctx.ellipse(x, sy + 2, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
        });
      }
      ctx.fillStyle = mut; ctx.font = '500 13px ' + font; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(PL.t(s.label), cx, sy + 14);
      ctx.fillText(PL.t('cnt.tube'), cx + (narrow ? 0 : 0), 6);
      // cable to the scaler
      var px = narrow ? W * 0.42 : W * 0.48, pw = W - px - 16, ph = H - 40, py = 20;
      ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, ty); ctx.bezierCurveTo(cx, 4, px - 30, 8, px, py + 30); ctx.stroke();
      // --- scaler with three readouts
      ctx.fillStyle = panel; rr(ctx, px, py, pw, ph, 14); ctx.fill();
      ctx.strokeStyle = line; ctx.lineWidth = 1; rr(ctx, px, py, pw, ph, 14); ctx.stroke();
      var rows = [[PL.t('cnt.rCounts'), String(shown.N), yel, narrow ? 34 : 44],
                  [PL.t('cnt.rTime'), shown.t.toFixed(shown.t < 10 ? 1 : 0) + ' s', txt, narrow ? 18 : 22],
                  [PL.t('cnt.rHV'), st.V + ' V', st.V > o.engine.limits().dischargeFrom ? col('--c-bad', '#FF8A7E') : blue, narrow ? 18 : 22]];
      var y0 = py + 16;
      rows.forEach(function (r, i) {
        ctx.textAlign = 'start'; ctx.direction = 'ltr';
        ctx.fillStyle = mut; ctx.font = '500 12px ' + font; ctx.textBaseline = 'top';
        var lx = px + 18;
        ctx.save(); ctx.direction = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
        ctx.textAlign = 'left'; ctx.fillText(r[0], lx, y0); ctx.restore();
        ctx.fillStyle = r[2]; ctx.font = '600 ' + r[3] + 'px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
        ctx.textAlign = 'right'; ctx.fillText(r[1], px + pw - 18, y0 + (i ? 14 : 12));
        y0 += i ? r[3] + 30 : r[3] + 34;
      });
    }

    if (window.ResizeObserver) new ResizeObserver(size).observe(stage);
    else window.addEventListener('resize', size);
    document.addEventListener('langchange', function () { build(); draw(); });
    document.addEventListener('themechange', draw);
    build(); size();

    return {
      setV: setV,
      settings: function () { return { V: st.V, t: st.t, source: st.source }; }
    };
  };
})();
