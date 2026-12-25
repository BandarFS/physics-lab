/* ============================================================
   05.1.02 Lesson 02: Discovery of the nucleus. Wires the shared tools:
     PL.Check / PL.Done   answer boxes and the circle beside each question (D39)
     PL.Steps             the closest-approach derivation (D36)
     PL.Quiz              Test yourself
   The simulation is in sim.js (engine js/engines/charged.js).
   The 1913 table and the log plot are drawn here from data.js.
   ============================================================ */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var V = 'l02', DATA = window.L02_DATA, OP = PL.Steps.op;

  window.PL.Redo($('redo'), { labId: 'l02', lesson: true });   // before the boxes: it looks for saved answers
  function fb(id, key, good) {
    var p = $(id); p.textContent = key ? PL.t(key) : ''; p.className = 'pl-fb' + (key ? (good ? ' is-ok' : ' is-wrong') : '');
  }
  var all = [];
  function box(id, want, tol) {
    var c = PL.Check($(id), { id: V + '-' + id, want: typeof want === 'function' ? want : function () { return want; }, tol: tol || function () { return 0; }, onChange: update });
    all.push(c); return c;
  }
  function rel(p) { return function (w) { return Math.abs(w) * p; }; }

  /* ---------- Q1 ---------- */
  var q1a = box('q1a', 8, function () { return 0.05; }), q1b = box('q1b', 'no');

  /* ---------- Q2: derivation first ---------- */
  var steps = PL.Steps($('der'), {
    id: V + '-der',
    steps: [
      { say: 'l02.d0', tex: 'K = \\frac{k\\,(2e)(Ze)}{d}' },
      { say: 'l02.d1', tex: 'K = \\frac{2Zke^{2}}{d}' },
      { say: 'l02.d2', tex: OP('d\\times') + 'K = ' + OP('d\\times') + '\\frac{2Zke^{2}}{d}' },
      { say: 'l02.d2b', tex: 'd\\,K = \\cancel{d}\\times\\frac{2Zke^{2}}{\\cancel{d}} = 2Zke^{2}' },
      { say: 'l02.d3', tex: '\\frac{d\\,\\cancel{K}}{' + OP('\\cancel{K}') + '} = \\frac{2Zke^{2}}{' + OP('K') + '}' },
      { say: 'l02.d4', tex: '\\boxed{d = \\frac{2Zke^{2}}{K}}' }
    ],
    onDone: update
  });
  // d with the rounded numbers the student is given (1.44 and 7.69) → 29.59 fm
  var q2d = box('q2d', 2 * 79 * 1.44 / 7.69, rel(0.02));
  var q2r = box('q2r', function () { var d = q2d.value(); return q2d.ok() ? 144000 / d : NaN; }, rel(0.03));

  /* ---------- Q3 ---------- */
  var q3a = box('q3a', 0.0625, function () { return 0.0006; });
  var q3b = box('q3b', 0.5625, function () { return 0.006; });
  var q3c = box('q3c', 9, function () { return 0.12; });
  var q3d = box('q3d', 477 / 51.9, function () { return 0.03; });
  var q3e = box('q3e', 'yes');

  /* ---------- Q4: true or false ---------- */
  var TF = [['c1', 'true'], ['c2', 'true'], ['c3', 'false'], ['c4', 'false'], ['c5', 'true']], q4 = [];
  function buildQ4() {
    var ol = $('q4list'), keep = q4.map(function (c) { return c.value(); });
    ol.innerHTML = ''; q4 = [];
    TF.forEach(function (row, i) {
      var li = PL.el('li', 'l02-tf-row');
      li.appendChild(PL.el('span', 'l02-tf-t', PL.t('l02.' + row[0])));
      var sel = PL.el('select', 'pl-box pl-unit l02-sel'); sel.id = 'q4' + row[0]; sel.setAttribute('aria-label', PL.t('l02.' + row[0]));
      [['', 'l02.choose'], ['true', 'l02.true'], ['false', 'l02.false']].forEach(function (o) { var op = PL.el('option', null, PL.t(o[1])); op.value = o[0]; sel.appendChild(op); });
      if (keep[i]) sel.value = keep[i];
      li.appendChild(sel); ol.appendChild(li);
      q4.push(PL.Check(sel, { id: V + '-q4' + row[0], want: function () { return row[1]; }, tol: function () { return 0; }, onChange: update }));
    });
  }
  buildQ4();

  /* ---------- Advanced boxes (no circle) ---------- */
  box('a2', 29.6 / 2, rel(0.02));
  box('a3', Math.PI * 1.24e-8 * 14.8 * 14.8, rel(0.03));
  box('a4', 477 * 0.0625, rel(0.01));

  /* ---------- circles ---------- */
  function update() {
    var d1 = q1a.ok() && q1b.ok();
    fb('fb1', d1 ? 'l02.q1Ok' : null, true);
    $('q2Lock').hidden = steps.done(); $('q2b').hidden = !steps.done();
    var d2 = steps.done() && q2d.ok() && q2r.ok();
    fb('fb2', d2 ? 'l02.q2Ok' : null, true);
    var d3 = q3a.ok() && q3b.ok() && q3c.ok() && q3d.ok() && q3e.ok();
    fb('fb3', d3 ? 'l02.q3Ok' : null, true);
    var d4 = q4.length && q4.every(function (c) { return c.ok(); });
    fb('fb4', d4 ? 'l02.q4Ok' : null, true);
    PL.Done('q1', d1); PL.Done('q2', d2); PL.Done('q3', d3); PL.Done('q4', !!d4);
    if (window.PL_math) PL_math.render($('main'));
  }

  /* ---------- the 1913 table ---------- */
  function table() {
    var tb = $('l02-tbl').querySelector('tbody'); tb.innerHTML = '';
    DATA.gm1913.forEach(function (r) {
      var tr = PL.el('tr');
      tr.appendChild(PL.el('td', 'ltr', r[0] + '°'));
      tr.appendChild(PL.el('td', 'ltr', r[1].toLocaleString('en-US')));
      if (r[0] === 60 || r[0] === 120) tr.className = 'is-mark';
      tb.appendChild(tr);
    });
  }

  /* ---------- the log plot: data points + the law (scaled by the mean of N·sin⁴) ---------- */
  function plot() {
    var NS = 'http://www.w3.org/2000/svg', W = 460, H = 300, L = 58, R = 14, T = 14, B = 44;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', PL.t('l02.f3Cap'));
    function el(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt !== undefined) e.textContent = txt; svg.appendChild(e); return e; }
    var x = function (a) { return L + (a / 180) * (W - L - R); };
    var y = function (n) { return T + (6 - Math.log10(n)) / 6 * (H - T - B); };   // 1 … 10⁶
    var i;
    for (i = 0; i <= 6; i++) {
      el('line', { x1: L, x2: W - R, y1: y(Math.pow(10, i)), y2: y(Math.pow(10, i)), 'class': 'l02-gl' });
      el('text', { x: L - 8, y: y(Math.pow(10, i)) + 4, 'class': 'l02-tk', 'text-anchor': 'end' }, i === 0 ? '1' : '10' + PL.sup(i));
    }
    for (i = 0; i <= 180; i += 30) {
      el('line', { x1: x(i), x2: x(i), y1: T, y2: H - B, 'class': 'l02-gl' });
      el('text', { x: x(i), y: H - B + 18, 'class': 'l02-tk', 'text-anchor': 'middle' }, i + '°');
    }
    el('text', { x: (L + W - R) / 2, y: H - 6, 'class': 'l02-ax', 'text-anchor': 'middle' }, 'θ');
    el('text', { x: 14, y: (T + H - B) / 2, 'class': 'l02-ax', 'text-anchor': 'middle', transform: 'rotate(-90 14 ' + ((T + H - B) / 2) + ')' }, PL.t('l02.f3Y'));
    var k = DATA.gm1913.reduce(function (s, r) { return s + r[2]; }, 0) / DATA.gm1913.length, d = '';
    for (var a = 12; a <= 178; a += 1) {
      var n = k / Math.pow(Math.sin(a * Math.PI / 360), 4);
      if (n > 1e6) continue;
      d += (d ? 'L' : 'M') + x(a).toFixed(1) + ' ' + y(n).toFixed(1);
    }
    el('path', { d: d, 'class': 'l02-curve' });
    DATA.gm1913.forEach(function (r) { el('circle', { cx: x(r[0]), cy: y(r[1]), r: 4.5, 'class': 'l02-pt' }); });
    var host = $('l02-plot'); host.innerHTML = ''; host.appendChild(svg);
  }

  /* ---------- Test yourself ---------- */
  PL.Quiz($('quiz'), {
    questions: [1, 2, 3, 4, 5].map(function (i) {
      var right = [1, 1, 1, 0, 1][i - 1];
      return { q: 'l02.k' + i, opts: ['a', 'b', 'c'].map(function (c) { return 'l02.k' + i + c; }), right: right, exp: 'l02.k' + i + 'e' };
    })
  });

  table(); plot(); update();
  document.addEventListener('langchange', function () { setTimeout(function () { buildQ4(); plot(); update(); }, 0); });
})();
