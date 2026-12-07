/* 02.1 Lab tools workshop: wires the shared tools together, the way every lab will.
   Example: Ba-137m decay. T½ = 2.552 min (NNDC, see 08.1 / D13). */
(function () {
  'use strict';
  var HALF = 2.552;                       // min, NNDC (D13)

  var table = PL.Table(document.getElementById('table'), {
    id: 'tools-demo',
    minRows: 4,
    columns: [
      { key: 't', label: 'tools.colT', unit: 'min', input: true },
      { key: 'N', label: 'tools.colN', input: true },
      { key: 'uN', label: 'tools.colUN', compute: function (r) { return Math.sqrt(r.N); }, sig: 3 },
      { key: 'lnN', label: 'tools.colLnN', compute: function (r) { return Math.log(r.N); }, decimals: 3 },
      { key: 'ulnN', label: 'tools.colULnN', compute: function (r) { return 1 / Math.sqrt(r.N); }, decimals: 3 }
    ],
    onChange: function (rows) { graph.update(rows); }
  });

  var graph = PL.Graph(document.getElementById('graph'), {
    x: 't', y: 'lnN', ey: 'ulnN',
    xLabel: 'tools.axT', xUnit: 'min', yLabel: 'tools.axLnN',
    slopeUnit: 'min⁻¹'
  });
  graph.update(table.rows());

  var calc = PL.Uncertainty(document.getElementById('calc'), {
    formula: '-ln(2) / m',
    accepted: { v: HALF, unit: 'min' }
  });

  document.getElementById('use-slope').addEventListener('click', function () {
    var f = graph.result();
    if (!f) return;
    calc.set('formula', { formula: '-ln(2) / m', vars: { m: { v: f.m, u: f.um } } });
    var r = PL.propagate('-ln(2) / m', { m: { v: f.m, u: f.um } });
    calc.set('compare', { v: r.v, u: r.u, acc: HALF, unit: 'min' });
    calc.set('formula', {});
  });

  // Poisson random number (Knuth for small means, normal approximation for large)
  function poisson(mu) {
    if (mu > 50) return Math.max(0, Math.round(mu + Math.sqrt(mu) * gauss()));
    var L = Math.exp(-mu), k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > L);
    return k - 1;
  }
  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  document.getElementById('sample').addEventListener('click', function () {
    var lambda = Math.LN2 / HALF, rows = [];
    for (var t = 0; t <= 8; t += 1) rows.push({ t: t, N: poisson(1500 * Math.exp(-lambda * t)) });
    table.setRows(rows);
  });

  var quiz = PL.Quiz(document.getElementById('quiz'), {
    questions: [
      { q: 'tools.q1', opts: ['tools.q1a', 'tools.q1b', 'tools.q1c'], right: 1, exp: 'tools.q1e' },
      { q: 'tools.q2', opts: ['tools.q2a', 'tools.q2b', 'tools.q2c'], right: 2, exp: 'tools.q2e' },
      { q: 'tools.q3', opts: ['tools.q3a', 'tools.q3b', 'tools.q3c'], right: 0, exp: 'tools.q3e' }
    ]
  });

  PL.Report(document.getElementById('report'), {
    labId: 'tools-demo',
    title: 'tools.reportTitle',
    table: table, graph: graph, calc: calc, quiz: quiz,
    questions: ['tools.c1', 'tools.c2'],
    practice: function () { return true; }   // the workshop is never a real submission
  });
})();
