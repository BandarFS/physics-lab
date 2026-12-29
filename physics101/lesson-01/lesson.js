/* ============================================================
   03.2.01 Physics 101, Lesson 01: Graphs (clean template, D35–D39).
   The student works, the page checks (PL.Check). A circle beside each "try it":
     sc   choose the scale: largest value ÷ squares, then round UP to 1-2-5 (Dr. Bandar's rule)
     fit  draw the best line yourself (drag two points; above/below and error-bar counts)
     sl   slope of your own line from its two points, with the unit
     —    the same data by hand and by computer: table, printable paper (paper.html), copy for a spreadsheet
     lin  predict, then straighten a curve: y against t, then y against t² (shared PL.Graph)
   Advanced (folded): χ² of the student's own line, the best fit, common straightening tricks.
   Then the shared Test yourself (PL.Quiz). No report: this is a lesson.
   Colours come from css/site.css and follow the display mode.
   ============================================================ */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  // a table cell whose number stays left-to-right inside Arabic text
  function td(text) { var c = PL.el('td'); c.appendChild(PL.el('span', 'ltr', text)); return c; }
  function col(n, f) { return PL.cssVar(n, f); }

  /* ---------- 1. Choose the scale ---------- */
  (function scale() {
    var host = $('scale'), MAX = 37.4, N = 10, pick = 0;
    function rel(w) { return Math.abs(w) * 0.006 + 1e-9; }
    var cDiv = PL.Check($('scDiv'), { want: function () { return MAX / N; }, tol: rel, onChange: done });
    // practice: [largest, unit, squares, division, scale]
    var ROWS = [[0.17, 'm', 10, 0.017, 0.02], [7.3, 'N', 8, 0.9125, 1], [41, 's', 10, 4.1, 5]], boxes = [];
    var tab = $('scPract');
    function head() {          // only the header row changes with the language; the boxes stay
      var old = tab.querySelector('thead'); if (old) old.remove();
      var tr = PL.el('tr');
      ['g01.scMax', 'g01.scN', 'g01.scDiv', 'g01.scRes'].forEach(function (k) { tr.appendChild(PL.el('th', null, PL.t(k))); });
      var th = PL.el('thead'); th.appendChild(tr); tab.insertBefore(th, tab.firstChild);
    }
    head();
    var tb = PL.el('tbody'); tab.appendChild(tb);
    ROWS.forEach(function (r) {
      var tr = PL.el('tr');
      tr.appendChild(td(r[0] + ' ' + r[1]));
      tr.appendChild(td(String(r[2])));
      var a = PL.el('input', 'pl-box'), b = PL.el('input', 'pl-box');
      a.setAttribute('aria-label', r[0] + ' / ' + r[2]); b.setAttribute('aria-label', 'scale ' + r[1]);
      var td1 = PL.el('td'), td2 = PL.el('td'), u = PL.el('span', null, ' ' + r[1]);
      td2.dir = 'ltr';
      td1.appendChild(a); td2.appendChild(b); td2.appendChild(u);
      tr.appendChild(td1); tr.appendChild(td2); tb.appendChild(tr);
      boxes.push(PL.Check(a, { want: function () { return r[3]; }, tol: rel, onChange: done }));
      boxes.push(PL.Check(b, { want: function () { return r[4]; }, tol: rel, onChange: done }));
    });
    function done() {
      var all = cDiv.ok() && pick === 5 && boxes.every(function (x) { return x.ok(); });
      PL.Done('sc', all);
      var fb = $('scFb');
      fb.textContent = boxes.every(function (x) { return x.ok(); }) ? PL.t('g01.scDone') : '';
      fb.className = 'pl-fb' + (fb.textContent ? ' is-ok' : '');
    }
    var bar = PL.el('div', 'pl-tools'), fig = PL.el('div', 'g01-ruler'), out = PL.el('p', 'pl-verdict');
    out.setAttribute('aria-live', 'polite');
    host.appendChild(bar); host.appendChild(fig); host.appendChild(out);
    function render() {
      bar.innerHTML = '';
      bar.appendChild(PL.el('span', 'pl-hint', PL.t('g01.scStep2')));
      [1, 2, 3, 4, 5, 10].forEach(function (s) {
        var b = PL.el('button', 'pl-chip', PL.iso(s + ' cm')); b.type = 'button';
        b.setAttribute('aria-pressed', pick === s ? 'true' : 'false');
        b.addEventListener('click', function () { pick = s; render(); done(); });
        bar.appendChild(b);
      });
      fig.innerHTML = ''; out.textContent = ''; out.className = 'pl-verdict';
      if (!pick) { fig.hidden = true; out.hidden = true; return; }
      fig.hidden = false; out.hidden = false;
      // an axis of 10 large squares, labelled every square, with the data range as a bar
      var W = 600, x0 = 20, x1 = 580, sq = (x1 - x0) / N, full = pick * N, ns = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 ' + W + ' 86'); svg.setAttribute('direction', 'ltr'); svg.setAttribute('aria-hidden', 'true');
      function add(tag, at, text) {
        var e = document.createElementNS(ns, tag);
        Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); });
        if (text !== undefined) e.textContent = text;
        svg.appendChild(e); return e;
      }
      for (var i = 0; i <= N * 10; i++) {
        var x = x0 + i * sq / 10, big = i % 10 === 0;
        add('line', { x1: x, x2: x, y1: big ? 26 : 34, y2: 46, 'class': big ? 'g01-tk-big' : 'g01-tk' });
      }
      for (var k = 0; k <= N; k++) add('text', { x: x0 + k * sq, y: 64, 'class': 'g01-tl' }, String(+(k * pick).toFixed(1)));
      var fits = full >= MAX, end = fits ? x0 + (x1 - x0) * MAX / full : x1;
      add('rect', { x: x0, y: 8, width: end - x0, height: 12, rx: 4, 'class': fits ? 'g01-data' : 'g01-data is-out' });
      add('text', { x: (x0 + end) / 2, y: 82, 'class': 'g01-tl g01-tl-data' }, PL.t('g01.scData') + ' 0 … 37.4 cm');
      fig.appendChild(svg);
      var msg, good = false;
      if (!fits) msg = PL.t('g01.scNo', { s: pick, m: full });
      else if (pick === 5) { msg = PL.t('g01.sc5'); good = true; }
      else if (pick === 10) msg = PL.t('g01.sc10');
      else msg = PL.t('g01.sc4');
      out.textContent = msg;
      out.classList.add(good ? 'is-in' : 'is-out');
    }
    document.addEventListener('langchange', function () { render(); head(); done(); });
    render(); done();
  })();

  /* ---------- Shared data: a cart rolling down a slope, v = 0.12 + 1.46 t, fixed scatter (σ = 0.04 m/s) ---------- */
  var CART = [[0.1, 0.285], [0.2, 0.38], [0.3, 0.565], [0.4, 0.74], [0.5, 0.825], [0.6, 0.98], [0.7, 1.165]];

  /* ---------- By hand and by computer ---------- */
  (function hand() {
    var tab = $('cartT');
    function render() {
      tab.innerHTML = '';
      var tr = PL.el('tr');
      ['g01.colT', 'g01.colV', 'g01.colS'].forEach(function (k) { tr.appendChild(PL.el('th', null, PL.t(k))); });
      var th = PL.el('thead'); th.appendChild(tr); tab.appendChild(th);
      var tb = PL.el('tbody');
      CART.forEach(function (p) {
        var r = PL.el('tr');
        r.appendChild(td(p[0].toFixed(1))); r.appendChild(td(p[1].toFixed(3))); r.appendChild(td('0.04'));
        tb.appendChild(r);
      });
      tab.appendChild(tb);
    }
    render();
    document.addEventListener('langchange', render);

    // the spreadsheet figure: cells and points
    var NS = 'http://www.w3.org/2000/svg';
    function add(g, tag, at, text) {
      var e = document.createElementNS(NS, tag);
      Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); });
      if (text !== undefined) e.textContent = text;
      g.appendChild(e); return e;
    }
    var cells = $('pcCells'), pts = $('pcPts');
    CART.forEach(function (p, i) {
      var y = 40 + i * 20;
      add(cells, 'rect', { x: 10, y: y, width: 70, height: 20 }); add(cells, 'rect', { x: 80, y: y, width: 70, height: 20 });
      add(cells, 'text', { x: 45, y: y + 14 }, p[0].toFixed(1)); add(cells, 'text', { x: 115, y: y + 14 }, p[1].toFixed(3));
    });
    function cx(t) { return 205 + t / 0.8 * 230; }
    function cy(v) { return 185 - v / 1.4 * 160; }
    add(pts, 'line', { 'class': 'g01-trend', x1: cx(0), y1: cy(0.12), x2: cx(0.8), y2: cy(0.12 + 1.4643 * 0.8) });
    CART.forEach(function (p) { add(pts, 'circle', { 'class': 'g01-pt', cx: cx(p[0]), cy: cy(p[1]), r: 4 }); });

    // copy as tab-separated text, ready to paste into cell A1
    $('copyBtn').addEventListener('click', function () {
      var txt = 't (s)\tv (m/s)\n' + CART.map(function (p) { return p[0] + '\t' + p[1]; }).join('\n');
      var msg = $('copyMsg');
      function ok() { msg.textContent = PL.t('g01.copied'); }
      function fail() { msg.textContent = PL.t('g01.copyFail'); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fail);
      else fail();
    });
  })();

  /* ---------- Draw the best line yourself (its line feeds the slope boxes and the advanced χ²) ---------- */
  var Line = { H: null, listeners: [] };
  (function fitLine() {
    var host = $('fitline');
    var P = CART.map(function (p) { return { x: p[0], y: p[1], ey: 0.04 }; });
    var best = PL.fit(P), chiMin = best.chi2;
    var X0 = 0, X1 = 0.8, Y0 = 0, Y1 = 1.4;
    var START = [{ x: 0.1, y: 0.5 }, { x: 0.7, y: 0.8 }];
    var H = START.map(function (h) { return Object.assign({}, h); });
    var showBest = false, drag = -1, moved = false;      // moved: no verdict before the student has tried

    host.classList.add('g01-fit');
    var box = PL.el('div', 'g01-fit-box'), cv = PL.el('canvas');
    cv.setAttribute('role', 'img'); box.appendChild(cv);
    var bar = PL.el('div', 'pl-tools'), out = PL.el('div', 'pl-out');
    out.setAttribute('aria-live', 'polite');
    host.appendChild(box); host.appendChild(bar); host.appendChild(out);

    function line() {
      var m = (H[1].y - H[0].y) / (H[1].x - H[0].x || 1e-9);
      return { m: m, c: H[0].y - m * H[0].x };
    }
    function chi(L) {
      return P.reduce(function (s, p) { var r = (p.y - (L.m * p.x + L.c)) / p.ey; return s + r * r; }, 0);
    }

    var W = 0, Hh = 0, dpr = 1, pad = { l: 58, r: 18, t: 16, b: 46 };
    function size() {
      var b = box.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      W = Math.max(280, b.width); Hh = Math.round(Math.min(420, Math.max(260, W * 0.58)));
      pad.l = W < 420 ? 48 : 58;
      cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
      cv.style.width = W + 'px'; cv.style.height = Hh + 'px';
      draw();
    }
    function sx(x) { return pad.l + (x - X0) / (X1 - X0) * (W - pad.l - pad.r); }
    function sy(y) { return Hh - pad.b - (y - Y0) / (Y1 - Y0) * (Hh - pad.t - pad.b); }
    function ix(px) { return X0 + (px - pad.l) / (W - pad.l - pad.r) * (X1 - X0); }
    function iy(py) { return Y0 + (Hh - pad.b - py) / (Hh - pad.t - pad.b) * (Y1 - Y0); }

    function draw() {
      if (!W) return;
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var ink = col('--c-ink', '#16181D'), mut = col('--c-muted', '#5E6472'), grid = col('--c-line', '#E6E8EC'),
          acc = col('--c-accent', '#2457D6'), warm = col('--c-warm', '#E08A00'), bg = col('--c-bg', '#fff'),
          font = col('--font-main', 'sans-serif');
      ctx.clearRect(0, 0, W, Hh);
      // grid and ticks (1-2-5: 0.1 s and 0.2 m/s)
      ctx.lineWidth = 1; ctx.strokeStyle = grid; ctx.fillStyle = mut; ctx.font = '12px ' + font;
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (var x = 0; x <= 0.8001; x += 0.1) {
        ctx.beginPath(); ctx.moveTo(sx(x), sy(Y0)); ctx.lineTo(sx(x), sy(Y1)); ctx.stroke();
        ctx.fillText(x.toFixed(1), sx(x), sy(Y0) + 6);
      }
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (var y = 0; y <= 1.4001; y += 0.2) {
        ctx.beginPath(); ctx.moveTo(sx(X0), sy(y)); ctx.lineTo(sx(X1), sy(y)); ctx.stroke();
        ctx.fillText(y.toFixed(1), sx(X0) - 6, sy(y));
      }
      ctx.strokeStyle = ink; ctx.beginPath(); ctx.moveTo(sx(X0), sy(Y1)); ctx.lineTo(sx(X0), sy(Y0)); ctx.lineTo(sx(X1), sy(Y0)); ctx.stroke();
      ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(PL.t('g01.fitAxX'), (sx(X0) + sx(X1)) / 2, Hh - 6);
      ctx.save(); ctx.translate(14, (sy(Y0) + sy(Y1)) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(PL.t('g01.fitAxY'), 0, 0); ctx.restore();

      ctx.save();
      ctx.beginPath(); ctx.rect(sx(X0), sy(Y1), sx(X1) - sx(X0), sy(Y0) - sy(Y1)); ctx.clip();
      // best line (dashed)
      if (showBest) {
        ctx.strokeStyle = warm; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
        ctx.beginPath(); ctx.moveTo(sx(X0), sy(best.at(X0))); ctx.lineTo(sx(X1), sy(best.at(X1))); ctx.stroke();
        ctx.setLineDash([]);
      }
      // the student's line
      var L = line();
      ctx.strokeStyle = acc; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(sx(X0), sy(L.m * X0 + L.c)); ctx.lineTo(sx(X1), sy(L.m * X1 + L.c)); ctx.stroke();
      // slope triangle between the two handles
      var a = H[0].x < H[1].x ? H[0] : H[1], b = a === H[0] ? H[1] : H[0];
      ctx.strokeStyle = mut; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(sx(a.x), sy(a.y)); ctx.lineTo(sx(b.x), sy(a.y)); ctx.lineTo(sx(b.x), sy(b.y)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = mut; ctx.font = '13px ' + font;
      ctx.textAlign = 'center'; ctx.textBaseline = a.y < b.y ? 'top' : 'bottom';
      ctx.fillText('Δt', (sx(a.x) + sx(b.x)) / 2, sy(a.y) + (a.y < b.y ? 4 : -4));
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('Δv', sx(b.x) + 6, (sy(a.y) + sy(b.y)) / 2);
      // data: error bars and points
      ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 1.4;
      P.forEach(function (p) {
        ctx.beginPath(); ctx.moveTo(sx(p.x), sy(p.y - p.ey)); ctx.lineTo(sx(p.x), sy(p.y + p.ey));
        ctx.moveTo(sx(p.x) - 4, sy(p.y - p.ey)); ctx.lineTo(sx(p.x) + 4, sy(p.y - p.ey));
        ctx.moveTo(sx(p.x) - 4, sy(p.y + p.ey)); ctx.lineTo(sx(p.x) + 4, sy(p.y + p.ey)); ctx.stroke();
        ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), 3.6, 0, 2 * Math.PI); ctx.fill();
      });
      // handles
      H.forEach(function (h, i) {
        ctx.beginPath(); ctx.arc(sx(h.x), sy(h.y), drag === i ? 11 : 9, 0, 2 * Math.PI);
        ctx.fillStyle = acc; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = bg; ctx.stroke();
      });
      ctx.restore();
      cv.setAttribute('aria-label', PL.t('g01.fitAria'));
      report();
    }

    function report() {
      var L = line();
      var inBar = P.filter(function (p) { return Math.abs(p.y - (L.m * p.x + L.c)) <= p.ey; }).length;
      var above = P.filter(function (p) { return p.y > L.m * p.x + L.c; }).length, below = P.length - above;
      var good = inBar >= 6 && Math.abs(above - below) <= 2;
      out.innerHTML = '';
      function res(k, v) {
        var p = PL.el('p', 'pl-res');
        var key = PL.el('span', 'pl-res-k'); key.innerHTML = PL.t(k); p.appendChild(key);
        p.appendChild(PL.el('span', 'pl-res-v ltr', v)); out.appendChild(p);
      }
      res('g01.fitAbove', String(above));
      res('g01.fitBelow', String(below));
      res('g01.fitIn', inBar + ' / ' + P.length);
      out.appendChild(PL.el('p', moved ? 'pl-verdict ' + (good ? 'is-in' : 'is-out') : 'pl-hint', PL.t(good ? 'g01.fitOk' : 'g01.fitNo')));
      if (bar.firstChild) bar.firstChild.style.display = good || showBest ? '' : 'none';      // the best line is for comparing, after the try
      PL.Done('fit', good);
      Line.good = good;
      Line.H = H.map(function (h) { return { x: h.x, y: h.y }; });
      Line.chi = chi(L); Line.chiMin = chiMin; Line.best = best; Line.n = P.length;
      Line.listeners.forEach(function (f) { f(); });
    }

    function buttons() {
      bar.innerHTML = '';
      var b1 = PL.el('button', 'btn btn-ghost pl-btn', PL.t(showBest ? 'g01.fitHide' : 'g01.fitShow')); b1.type = 'button';
      b1.addEventListener('click', function () { showBest = !showBest; buttons(); draw(); });
      var b2 = PL.el('button', 'btn btn-ghost pl-btn', PL.t('g01.fitReset')); b2.type = 'button';
      b2.addEventListener('click', function () { H = START.map(function (h) { return Object.assign({}, h); }); showBest = false; moved = false; buttons(); draw(); });
      b1.style.display = Line.good || showBest ? '' : 'none';
      bar.appendChild(b1); bar.appendChild(b2);
    }

    // dragging (mouse, pen and touch)
    function at(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    cv.addEventListener('pointerdown', function (e) {
      var p = at(e), near = -1, dmin = 30;
      H.forEach(function (h, i) { var d = Math.hypot(sx(h.x) - p.x, sy(h.y) - p.y); if (d < dmin) { dmin = d; near = i; } });
      if (near < 0) return;
      drag = near; moved = true; cv.setPointerCapture(e.pointerId); e.preventDefault(); draw();
    });
    cv.addEventListener('pointermove', function (e) {
      if (drag < 0) return;
      var p = at(e), other = H[1 - drag];
      var x = Math.max(X0 + 0.01, Math.min(X1 - 0.01, ix(p.x))), y = Math.max(Y0, Math.min(Y1, iy(p.y)));
      if (Math.abs(x - other.x) < 0.04) return;          // keep the two points apart
      H[drag] = { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 };
      draw();
    });
    function up() { if (drag >= 0) { drag = -1; draw(); } }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

    if (window.ResizeObserver) new ResizeObserver(size).observe(box); else window.addEventListener('resize', size);
    document.addEventListener('langchange', function () { buttons(); draw(); });
    document.addEventListener('themechange', draw);
    buttons(); size();
  })();

  /* ---------- 3. Straighten a curve (shared graph tool) ---------- */
  (function linearize() {
    // A ball dropped from rest (g = 9.81 m/s², D33), timing scatter about 0.4 ms
    var D = [[0.20, 0.2022], [0.40, 0.2854], [0.60, 0.3500], [0.80, 0.4036], [1.00, 0.4519], [1.20, 0.4944]]
      .map(function (r) { return { y: r[0], uy: 0.002, t: r[1], t2: r[1] * r[1] }; });
    var mode = 't', pick = $('linPick'), out = $('linOut'), guess = '', seenT2 = false, ask = $('linAsk');
    var hostT = PL.el('div'), hostT2 = PL.el('div');
    $('linGraph').appendChild(hostT); $('linGraph').appendChild(hostT2);
    var gT = PL.Graph(hostT, { x: 't', y: 'y', ey: 'uy', xLabel: 'g01.linColT', xUnit: 's', yLabel: 'g01.linColY', yUnit: 'm', fit: false, triangle: false });
    var gT2 = PL.Graph(hostT2, { x: 't2', y: 'y', ey: 'uy', xLabel: 'g01.linColT2', xUnit: 's²', yLabel: 'g01.linColY', yUnit: 'm', slopeUnit: 'm/s²', fit: true, triangle: true });
    function render() {
      ask.innerHTML = '';
      [['t', 'g01.linT'], ['t2', 'g01.linT2']].forEach(function (m) {
        var b = PL.el('button', 'pl-chip', PL.t(m[1])); b.type = 'button';
        b.setAttribute('aria-pressed', guess === m[0] ? 'true' : 'false');
        b.disabled = !!guess;
        b.addEventListener('click', function () { guess = m[0]; mode = m[0]; render(); });
        ask.appendChild(b);
      });
      $('linBox').hidden = !guess;
      ask.style.display = guess ? 'none' : ''; ask.previousElementSibling.hidden = !!guess;   // one row of buttons at a time
      if (!guess) return;
      if (mode === 't2') seenT2 = true;
      PL.Done('lin', seenT2);
      $('linPred').textContent = PL.t(guess === 't' ? 'g01.linPredT' : 'g01.linPredT2');
      pick.innerHTML = '';
      [['t', 'g01.linT'], ['t2', 'g01.linT2']].forEach(function (m) {
        var b = PL.el('button', 'pl-chip', PL.t(m[1])); b.type = 'button';
        b.setAttribute('aria-pressed', mode === m[0] ? 'true' : 'false');
        b.addEventListener('click', function () { mode = m[0]; render(); });
        pick.appendChild(b);
      });
      hostT.hidden = mode !== 't'; hostT2.hidden = mode !== 't2';
      if (mode === 't') gT.update(D); else gT2.update(D);   // draw only when visible, so the canvas has its size
      if (mode === 't') out.textContent = PL.t('g01.linCurve');
      else {
        var f = gT2.result();
        out.innerHTML = PL.t('g01.linLine') + ' <span class="ltr">m = ' + (f ? PL.fmt(f.m, 4) : '…') + ' m/s², &nbsp; g = 2 × ' + (f ? PL.fmt(f.m, 4) + ' = ' + PL.fmt(2 * f.m, 3) : '…') + ' m/s²</span>';
        if (window.PL_math) window.PL_math.render(out);
      }
    }
    document.addEventListener('langchange', function () { setTimeout(render, 0); });
    render();
  })();

  /* ---------- Slope of the student's own line ---------- */
  (function slope() {
    function pts() {
      var H = Line.H; if (!H) return null;
      var a = H[0].x < H[1].x ? H[0] : H[1], b = a === H[0] ? H[1] : H[0];
      return { a: a, b: b, dv: b.y - a.y, dt: b.x - a.x };
    }
    var cDv = PL.Check($('slDv'), { want: function () { var p = pts(); return p ? p.dv : NaN; }, tol: function () { return 0.0021; }, onChange: all });
    var cDt = PL.Check($('slDt'), { want: function () { var p = pts(); return p ? p.dt : NaN; }, tol: function () { return 0.0021; }, onChange: all });
    var cM = PL.Check($('slM'), { want: function () { var p = pts(); return p ? p.dv / p.dt : NaN; }, tol: function (w) { return Math.abs(w) * 0.015 + 0.002; }, onChange: all });
    var cU = PL.Check($('slU'), { want: function () { return 'm/s²'; }, onChange: all });
    function all() {
      var p = pts(), fb = $('slFb');
      if (p) $('slPts').innerHTML = 'P₁ = (' + p.a.x.toFixed(3) + ' s, ' + p.a.y.toFixed(3) + ' m/s) &nbsp;&nbsp; P₂ = (' + p.b.x.toFixed(3) + ' s, ' + p.b.y.toFixed(3) + ' m/s)';
      [cDv, cDt, cM, cU].forEach(function (c) { c.test(); });
      var far = p && p.dt >= 0.3, ok = cDv.ok() && cDt.ok() && cM.ok() && cU.ok();
      fb.className = 'pl-fb';
      if (p && !far) { fb.textContent = PL.t('g01.slClose'); fb.classList.add('is-wrong'); }
      else if (ok) { fb.innerHTML = PL.t('g01.slOk'); fb.classList.add('is-ok'); }
      else fb.textContent = '';
      PL.Done('sl', ok && far);
    }
    Line.listeners.push(all);
    document.addEventListener('langchange', all);
    all();
  })();

  /* ---------- Advanced: uncertainty of the slope, from the steepest and shallowest lines (D60) ---------- */
  (function slopeU() {
    var host = $('umFig'), S = 0.04, XM = 0.4;               // the lines turn about the middle of the data
    var P = CART.map(function (p) { return { x: p[0], y: p[1], ey: S }; }), best = PL.fit(P);
    // v = height at XM. It is the height that lets each line tilt furthest and still cross every bar,
    // so the limits are the true ones: 1.55 and 1.41 m/s².
    var L = {
      max: { m: 1.46, v: 0.710, edge: 1.55, to: 1.70, from: 1.46, color: '--c-warm', key: 'g01.umMax', dir: 1 },
      min: { m: 1.46, v: 0.702, edge: 1.41, to: 1.46, from: 1.25, color: '--c-accent', key: 'g01.umMin', dir: -1 }
    };
    var box = PL.el('div', 'g01-fit-box'), cv = PL.el('canvas'), ctl = PL.el('div', 'g01-um');
    cv.setAttribute('role', 'img'); box.appendChild(cv); host.appendChild(box); host.appendChild(ctl);
    function at(l, x) { return l.v + l.m * (x - XM); }
    function misses(l) { return P.filter(function (p) { return Math.abs(p.y - at(l, p.x)) > S + 5e-4; }); }
    function atEdge(l) { return !misses(l).length && Math.abs(l.m - l.edge) < 0.015; }

    var W = 0, H = 0, dpr = 1;
    function size() {
      var w = box.getBoundingClientRect().width; if (!w) return;      // the advanced part is still folded
      dpr = Math.min(window.devicePixelRatio || 1, 3); W = Math.max(280, w); H = Math.round(Math.min(420, Math.max(270, W * 0.58)));
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      draw();
    }
    function draw() {
      if (!W) return;
      var c = cv.getContext('2d'), l0 = W < 420 ? 48 : 58, r0 = 18, t0 = 16, b0 = 46;
      function X(x) { return l0 + x / 0.8 * (W - l0 - r0); }
      function Y(y) { return H - b0 - y / 1.4 * (H - t0 - b0); }
      var ink = col('--c-ink', '#16181D'), mut = col('--c-muted', '#5E6472'), bad = col('--c-bad', '#C0362C'), font = col('--font-main', 'sans-serif');
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      c.lineWidth = 1; c.strokeStyle = col('--c-line', '#E6E8EC'); c.fillStyle = mut; c.font = '12px ' + font;
      c.textAlign = 'center'; c.textBaseline = 'top';
      for (var i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(X(i / 10), Y(0)); c.lineTo(X(i / 10), Y(1.4)); c.stroke(); c.fillText((i / 10).toFixed(1), X(i / 10), Y(0) + 6); }
      c.textAlign = 'right'; c.textBaseline = 'middle';
      for (i = 0; i <= 7; i++) { c.beginPath(); c.moveTo(X(0), Y(i / 5)); c.lineTo(X(0.8), Y(i / 5)); c.stroke(); c.fillText((i / 5).toFixed(1), X(0) - 6, Y(i / 5)); }
      c.strokeStyle = ink; c.beginPath(); c.moveTo(X(0), Y(1.4)); c.lineTo(X(0), Y(0)); c.lineTo(X(0.8), Y(0)); c.stroke();
      c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.fillText(PL.t('g01.fitAxX'), (X(0) + X(0.8)) / 2, H - 6);
      c.save(); c.translate(14, (Y(0) + Y(1.4)) / 2); c.rotate(-Math.PI / 2); c.fillText(PL.t('g01.fitAxY'), 0, 0); c.restore();
      c.save(); c.beginPath(); c.rect(X(0), Y(1.4), X(0.8) - X(0), Y(0) - Y(1.4)); c.clip();
      [L.max, L.min].forEach(function (l) {
        c.strokeStyle = col(l.color, '#2457D6'); c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(X(0), Y(at(l, 0))); c.lineTo(X(0.8), Y(at(l, 0.8))); c.stroke();
      });
      var out = misses(L.max).concat(misses(L.min));
      P.forEach(function (p) {
        var a = Y(p.y - S), b = Y(p.y + S), x = X(p.x), miss = out.indexOf(p) >= 0;
        c.strokeStyle = c.fillStyle = miss ? bad : ink; c.lineWidth = miss ? 3 : 1.6;
        c.beginPath(); c.moveTo(x, a); c.lineTo(x, b); c.moveTo(x - 5, a); c.lineTo(x + 5, a); c.moveTo(x - 5, b); c.lineTo(x + 5, b); c.stroke();
        c.beginPath(); c.arc(x, Y(p.y), 3.2, 0, 2 * Math.PI); c.fill();
      });
      c.restore();
      cv.setAttribute('aria-label', PL.t('g01.umAria'));
    }

    var cU = PL.Check($('umU'), { want: function () { return atEdge(L.max) && atEdge(L.min) ? (L.max.m - L.min.m) / 2 : NaN; }, tol: function () { return 0.0051; }, onChange: check });
    function check() {
      var fb = $('umFb'), ready = atEdge(L.max) && atEdge(L.min), ok = cU.ok();
      fb.className = 'pl-fb' + (cU.filled() ? (ok ? ' is-ok' : ' is-wrong') : '');
      fb.textContent = !cU.filled() ? '' : !ready ? PL.t('g01.umFbLines') : !ok ? PL.t('g01.umFbNo')
        : PL.t('g01.umFbOk', { r: PL.iso('m = ' + best.m.toFixed(2) + ' ± ' + cU.value().toFixed(2) + ' m/s²'), c: PL.iso(best.um.toFixed(2)) });
      PL.Done('um', ok);
    }
    function controls() {
      ctl.innerHTML = '';
      [L.max, L.min].forEach(function (l) {
        var w = PL.el('label', 'g01-um-row'), head = PL.el('span', 'g01-um-head'), sw = PL.el('i'), val = PL.el('b', 'ltr'), s = PL.el('input'), say = PL.el('span', 'pl-hint');
        sw.style.background = 'var(' + l.color + ')';
        head.appendChild(sw); head.appendChild(PL.el('span', null, PL.t(l.key))); head.appendChild(val);
        s.type = 'range'; s.dir = 'ltr'; s.min = l.from; s.max = l.to; s.step = 0.01; s.value = l.m; s.setAttribute('aria-label', PL.t(l.key));
        function show() {
          var n = misses(l).length;
          val.textContent = 'm = ' + l.m.toFixed(2) + ' m/s²';
          say.textContent = n ? PL.t('g01.umOut', { n: n }) : PL.t(Math.abs(l.m - l.edge) < 0.005 ? 'g01.umEdge' : l.dir > 0 ? 'g01.umMore' : 'g01.umLess');
          say.className = 'pl-hint' + (n ? ' pl-bad' : '');
        }
        s.addEventListener('input', function () { l.m = Math.round(s.value * 100) / 100; show(); draw(); check(); });
        w.appendChild(head); w.appendChild(s); w.appendChild(say); ctl.appendChild(w); show();
      });
    }
    if (window.ResizeObserver) new ResizeObserver(size).observe(box); else { window.addEventListener('resize', size); $('adv').addEventListener('toggle', size); }
    document.addEventListener('langchange', function () { controls(); draw(); check(); });
    document.addEventListener('themechange', draw);
    controls(); size(); check();
  })();

  /* ---------- Advanced: χ² of the student's own line ---------- */
  (function chiBox() {
    var out = $('chiOut');
    function render() {
      if (!Line.H) return;
      out.innerHTML = '';
      function res(k, v, big) {
        var p = PL.el('p', 'pl-res' + (big ? ' pl-res-big' : ''));
        p.appendChild(PL.el('span', 'pl-res-k', PL.t(k)));
        p.appendChild(PL.el('span', 'pl-res-v ltr', v)); out.appendChild(p);
      }
      res('g01.chiYou', PL.fmt(Line.chi, 3), true);
      res('g01.chiMin', PL.fmt(Line.chiMin, 3));
      res('g01.chiDof', String(Line.n - 2));
      var b = Line.best;
      res('g01.fitBest', 'a = ' + PL.fmtU(b.m, b.um) + ' m/s²,   v₀ = ' + PL.fmtU(b.c, b.uc) + ' m/s');
      if (Line.chi < Line.chiMin + 1.5) out.appendChild(PL.el('p', 'pl-verdict is-in', PL.t('g01.chiGood')));
    }
    Line.listeners.push(render);
    document.addEventListener('langchange', render);
    render();
  })();

  /* ---------- Test yourself ---------- */
  function qz(i, right) { return { q: 'g01.q' + i, opts: ['a', 'b', 'c'].map(function (x) { return 'g01.q' + i + x; }), right: right, exp: 'g01.q' + i + 'e' }; }
  PL.Quiz($('quiz'), { questions: [qz(1, 1), qz(2, 2), qz(3, 1), qz(6, 1)] });
  PL.Quiz($('quizAdv'), { questions: [qz(5, 1)] });
})();
