/* ============================================================
   Physics Lab: shared lab tools, the HISTOGRAM (02.1)
   For many repeated readings of the same thing: how often did each
   value come up? Draws bars, then the Poisson and the normal (Gauss)
   curves with the same mean, so the student can see which one fits.
   Nuclear Lab 2 uses it for counts; Physics 101 Lab 1 can use it for
   repeated timings.

   How a lab uses it:
     var h = PL.Histogram(document.getElementById('hist'), {
       id: 'lab02-low',                   // saved on this device under this name
       xLabel: 'lab02.axCounts',          // key in the strings files
       curves: true,                      // draw Poisson + Gauss (default yes)
       lines: true                        // show x̄, s, √x̄ and the verdict under it (false: the lab asks the student instead)
     });
     h.set([3, 5, 4, 2, …], { t: 10, source: 'none', V: 900 });   // readings + how they were taken
     h.stats()   // { n, mean, sd, var, ratio, uRatio, ... }
     h.image()   // picture for the report
     h.lines()   // result lines for the report
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  function lnFact(k) { var s = 0; for (var i = 2; i <= k; i++) s += Math.log(i); return s; }
  function poissonP(k, mu) { return Math.exp(k * Math.log(mu) - mu - lnFact(k)); }

  PL.Histogram = function (host, o) {
    var KEY = o.id ? 'physicslab.hist.' + o.id : null;
    var list = [], meta = null;
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.list)) { list = s.list; meta = s.meta || null; } } catch (e) {}

    host.innerHTML = '';
    host.classList.add('pl-hist');
    var box = PL.el('div', 'pl-graph-box pl-hist-box'), cv = PL.el('canvas');
    cv.setAttribute('role', 'img'); box.appendChild(cv);
    var legend = PL.el('div', 'pl-hist-legend');
    var out = PL.el('div', 'pl-fit-out'); out.setAttribute('aria-live', 'polite');
    host.appendChild(box); host.appendChild(legend); host.appendChild(out);

    function stats() {
      var st = PL.stats(list);
      if (st.n < 2) return null;
      var v = st.sd * st.sd;
      return {
        n: st.n, mean: st.mean, sd: st.sd, v: v, sem: st.se,
        sqrtMean: Math.sqrt(st.mean),
        ratio: st.mean > 0 ? v / st.mean : NaN,      // variance / mean: 1 for Poisson
        uRatio: Math.sqrt(2 / (st.n - 1)),          // its expected scatter
        min: st.min, max: st.max
      };
    }

    /* ---------- drawing ---------- */
    var W = 0, H = 0, dpr = 1;
    function size() {
      var r = box.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      W = Math.max(260, r.width); H = Math.max(220, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      draw();
    }
    function bins(st) {
      // Whole-number readings: one bar per value when the spread is small,
      // otherwise group them in 1-2-5 widths (about 15 bars).
      var lo = st.min, hi = st.max, span = hi - lo + 1, w = 1;
      if (span > 20) { var t = PL.niceTicks(0, span, 15); w = Math.max(1, Math.round(t.step)); }
      var a = Math.floor(lo / w) * w, nb = Math.floor((hi - a) / w) + 1, c = [];
      for (var i = 0; i < nb; i++) c.push(0);
      list.forEach(function (x) { c[Math.floor((x - a) / w)]++; });
      return { a: a, w: w, c: c };
    }
    function draw(forPrint) {
      if (!W) return;
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      function c(n, f) { return forPrint ? f : PL.cssVar(n, f); }
      var bg = c('--c-bg', '#FFFFFF'), ink = c('--c-ink', '#16181D'), mut = c('--c-muted', '#5B6170'), grid = c('--c-line', '#ECEDF0'),
          acc = c('--c-accent', '#2457D6'), warm = c('--c-warm', '#B7791F'), font = PL.cssVar('--font-main', 'sans-serif');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      var st = stats(), pad = { l: 52, r: 16, t: 16, b: 46 };
      cv.setAttribute('aria-label', PL.t('lab.hAria'));
      ctx.font = '13px ' + font; ctx.fillStyle = mut; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (!st) { ctx.fillText(PL.t('lab.hEmpty'), W / 2, H / 2); return; }
      var b = bins(st), x0 = b.a - b.w * 0.5, x1 = b.a + b.w * (b.c.length - 0.5);
      // expected counts per bar
      var curves = o.curves !== false, P = [], G = [];
      var ymax = Math.max.apply(null, b.c);
      if (curves) {
        b.c.forEach(function (_, i) {
          var s = 0; for (var k = b.a + i * b.w; k < b.a + (i + 1) * b.w; k++) s += k >= 0 ? poissonP(k, st.mean) : 0;
          P.push(s * st.n);
        });
        var sig = Math.sqrt(st.mean);
        for (var j = 0; j <= 120; j++) {
          var x = x0 + (x1 - x0) * j / 120;
          G.push([x, st.n * b.w * Math.exp(-0.5 * Math.pow((x - st.mean) / sig, 2)) / (sig * Math.sqrt(2 * Math.PI))]);
        }
        ymax = Math.max(ymax, Math.max.apply(null, P), Math.max.apply(null, G.map(function (g) { return g[1]; })));
      }
      var yt = PL.niceTicks(0, ymax * 1.08, 5);
      var X = function (v) { return pad.l + (v - x0) / (x1 - x0) * (W - pad.l - pad.r); };
      var Y = function (v) { return H - pad.b - v / yt.hi * (H - pad.t - pad.b); };
      // grid + y ticks
      ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.fillStyle = mut; ctx.textAlign = 'right';
      yt.ticks.forEach(function (v) { ctx.beginPath(); ctx.moveTo(pad.l, Y(v)); ctx.lineTo(W - pad.r, Y(v)); ctx.stroke(); ctx.fillText(String(v), pad.l - 6, Y(v)); });
      // bars
      ctx.fillStyle = acc; ctx.globalAlpha = 0.28;
      var bw = (W - pad.l - pad.r) / b.c.length;
      b.c.forEach(function (n, i) { ctx.fillRect(X(b.a + i * b.w) - bw / 2 + 1, Y(n), bw - 2, Y(0) - Y(n)); });
      ctx.globalAlpha = 1; ctx.strokeStyle = acc; ctx.lineWidth = 1.2;
      b.c.forEach(function (n, i) { if (n) ctx.strokeRect(X(b.a + i * b.w) - bw / 2 + 1, Y(n), bw - 2, Y(0) - Y(n)); });
      // curves
      if (curves) {
        ctx.strokeStyle = warm; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath();
        G.forEach(function (g, i) { if (i) ctx.lineTo(X(g[0]), Y(g[1])); else ctx.moveTo(X(g[0]), Y(g[1])); });
        ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = ink;
        P.forEach(function (p, i) { ctx.beginPath(); ctx.arc(X(b.a + i * b.w), Y(p), 3.5, 0, Math.PI * 2); ctx.fill(); });
      }
      // x ticks
      ctx.fillStyle = mut; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      var every = Math.max(1, Math.ceil(b.c.length / 12));
      b.c.forEach(function (_, i) { if (i % every === 0) ctx.fillText(String(b.a + i * b.w), X(b.a + i * b.w), H - pad.b + 6); });
      ctx.strokeStyle = mut; ctx.beginPath(); ctx.moveTo(pad.l, Y(0)); ctx.lineTo(W - pad.r, Y(0)); ctx.stroke();
      ctx.fillStyle = ink; ctx.font = '13px ' + font;
      ctx.fillText(PL.t(o.xLabel) + (b.w > 1 ? '  (' + PL.t('lab.hWidth', { w: b.w }) + ')' : ''), pad.l + (W - pad.l - pad.r) / 2, H - 20);
      ctx.save(); ctx.translate(14, pad.t + (H - pad.t - pad.b) / 2); ctx.rotate(-Math.PI / 2);
      ctx.textBaseline = 'middle'; ctx.fillText(PL.t('lab.hFreq'), 0, 0); ctx.restore();
    }

    function lines() {
      var st = stats();
      if (!st) return [];
      var out = [
        [PL.t('lab.hN'), String(st.n)],
        [PL.t('lab.hMean'), 'x̄ = ' + PL.fmtU(st.mean, st.sem)],
        [PL.t('lab.hSd'), 's = ' + PL.fmt(st.sd, 3) + '  ·  √x̄ = ' + PL.fmt(st.sqrtMean, 3)],
        [PL.t('lab.hRatio'), 's²/x̄ = ' + PL.fmtU(st.ratio, st.uRatio)]
      ];
      // the setting is a sentence (words and numbers), so it has no label column
      if (meta) out.unshift([null, PL.t('lab.hHow') + ' ' + PL.t('lab.hMeta', { t: PL.iso(meta.t + ' s'), V: PL.iso(meta.V + ' V'), s: meta.label ? PL.t(meta.label) : '' })]);
      return out;
    }
    function verdict() {
      var st = stats();
      if (!st) return null;
      var k = Math.abs(st.ratio - 1) / st.uRatio;
      return { k: k, key: k <= 1 ? 'lab.hIn1' : k <= 2 ? 'lab.hIn2' : 'lab.hOut' };
    }
    function show() {
      draw();
      out.innerHTML = '';
      legend.innerHTML = '';
      var st = stats();
      if (!st) return;
      if (o.curves !== false) {
        legend.appendChild(PL.el('span', 'pl-hist-key is-bar', PL.t('lab.hBars')));
        legend.appendChild(PL.el('span', 'pl-hist-key is-poisson', PL.t('lab.hPoisson')));
        legend.appendChild(PL.el('span', 'pl-hist-key is-gauss', PL.t('lab.hGauss')));
      }
      if (o.lines === false) return;
      lines().forEach(function (l) {
        var p = PL.el('p', 'pl-res');
        if (l[0] === null) p.appendChild(PL.el('span', 'pl-res-k', l[1]));
        else { p.appendChild(PL.el('span', 'pl-res-k', l[0])); p.appendChild(PL.el('span', 'pl-res-v ltr', l[1])); }
        out.appendChild(p);
      });
      var v = verdict();
      out.appendChild(PL.el('p', 'pl-verdict ' + (v.k <= 2 ? 'is-in' : 'is-out'), PL.t(v.key, { k: PL.iso(PL.fmt(v.k, 2)) })));
    }

    if (window.ResizeObserver) new ResizeObserver(size).observe(box);
    else window.addEventListener('resize', size);
    document.addEventListener('langchange', show);
    document.addEventListener('themechange', function () { draw(); });
    size(); show();

    return {
      set: function (l, m) {
        list = l.slice(); meta = m || null;
        try { localStorage.setItem(KEY, JSON.stringify({ list: list, meta: meta })); } catch (e) {}
        show();
      },
      clear: function () { list = []; meta = null; try { localStorage.removeItem(KEY); } catch (e) {} show(); },
      data: function () { return list.slice(); },
      meta: function () { return meta; },
      stats: stats,
      lines: lines,
      verdict: verdict,
      image: function () {
        var keep = { W: W, H: H, dpr: dpr };
        W = 720; H = 380; dpr = 2;
        cv.width = W * dpr; cv.height = H * dpr;
        draw(true);
        var url = cv.toDataURL('image/png');
        W = keep.W; H = keep.H; dpr = keep.dpr; size();
        return url;
      }
    };
  };
})();
