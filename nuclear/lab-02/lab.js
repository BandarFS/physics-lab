/* ============================================================
   05.2.02 Nuclear Lab 2: GM counter and counting statistics.
   The clean lab template (D34–D40), rebuilt for this lab in chat #13 (D42):
   the counter is shown and defined first; the basic questions need no algebra;
   dead time and the Poisson test live in the collapsed advanced section.
     1. PL.Identity        start with the student ID (D15) → seed
     2. PL.Counting        the physics (engine), built from the seed
     3. PL.CountingPanel   the counter (three of them: plateau, at V_op, split source)
     4. PL.Table           readings from the counter; R typed by the student
     5. PL.Graph / PL.Histogram   R against V; counts of repeated measurements
     6. PL.Check / PL.Done answer boxes and the circle beside each question
     7. PL.Steps           the dead-time derivation (advanced)
     8. PL.Ask / PL.Quiz / PL.Report   the scientific template (D60), made twice:
        without and with the advanced part
   This file only wires them together.
   ⚠️ VERIFY: tube and source numbers are in js/engines/counting.js and 05.2.02;
   V₁/V₂ are judged from the student's own data with the 10 % rule (Dr. Bandar agreed 2026-12-09).
   ============================================================ */
(function () {
  'use strict';
  var LAB = 'lab02', V = LAB + '-v2';     // v2: new page layout, starts with fresh saved data
  var $ = function (id) { return document.getElementById(id); };
  var OP = PL.Steps.op;

  /* ---------- 1 + 2. Student ID → seed → this student's counter ---------- */
  var gm = null, ready = false;
  var engine = {           // the panels talk to this; it always uses the current counter
    measure: function (o) { return gm.measure(o); },
    series: function (o, n) { return gm.series(o, n); },
    limits: function () { return gm.limits(); }
  };
  PL.Redo($('redo'), { labId: LAB });
  var who = PL.Identity($('start'), {
    labId: LAB,
    onStart: function (seed, restart) {
      gm = PL.Counting.GM(PL.Rand(LAB + '|' + seed), {
        sources: { S: [150, 260], A: [2500, 3500], B: [2500, 3500] }   // true rates (s⁻¹) ⚠️ VERIFY
      });
      if (ready && restart) startOver();
    }
  });

  /* ---------- Section 1: hear the counter ---------- */
  $('hearBg').addEventListener('click', function () { PL.GMSound.play(0.8, 5); });
  $('hearSrc').addEventListener('click', function () { PL.GMSound.play(40, 5); });

  var pred = PL.Ask($('pred'), { id: V + '-pred', lockable: true, items: [{ q: 'lab02.p1' }, { q: 'lab02.p2' }] });

  /* ---------- small helpers ---------- */
  function fb(id, key, good, vals) {
    var p = $(id); p.textContent = key ? PL.t(key, vals) : ''; p.className = 'pl-fb' + (key ? (good ? ' is-ok' : ' is-wrong') : '');
    if (key && window.PL_math) PL_math.render(p);
  }
  function say(id, key, vals) { var p = $(id); p.textContent = PL.t(key, vals); if (window.PL_math) PL_math.render(p); }
  function rel(p) { return function (w) { return Math.max(p[0], Math.abs(w) * p[1]); }; }
  function check(id, want, tol) {
    return PL.Check($(id), { id: V + '-' + id, want: want, tol: tol, onChange: function () { checkAll(); } });
  }
  var tolR = rel([0.006, 0.003]);          // a rate to 2 decimals

  /* ---------- Question 1: the plateau table ---------- */
  var FILL = 'physicslab.' + V + '.fill', filled = false, quiet = false, later = 0;
  try { filled = localStorage.getItem(FILL) === '1'; } catch (e) {}
  var t1 = PL.Table($('t1'), {
    id: V + '-plateau', noAdd: true, noDel: true, redoRow: true,
    onRedo: function (key, row) { panel1.setV(PL.parse(row.V)); PL.Redo.back($('panel1')); },
    columns: [
      { key: 'V', label: 'lab02.colV', unit: 'V', decimals: 0 },
      { key: 't', label: 'lab02.colT', unit: 's', decimals: 0 },
      { key: 'N', label: 'lab02.colN', decimals: 0, redo: true },
      { key: 'R', label: 'lab02.colR', unit: 's⁻¹', input: true, decimals: 2,
        check: function (r) { return r.N / r.t; }, tol: tolR }
    ],
    onChange: function () {
      if (quiet) return;
      clearTimeout(later); later = setTimeout(fill, 900);   // wait until the student stops typing
      refresh();
    }
  });
  function rightRows() {
    return t1.raw().filter(function (x) {
      var w = PL.parse(x.N) / PL.parse(x.t), v = PL.parse(x.R);
      return PL.isNum(v) && Math.abs(v - w) <= tolR(w);
    }).length;
  }
  // After three right rows the page works out R for the rest (D42): the idea is learnt, the rest is busywork
  function fill() {
    if (!filled && rightRows() >= 3) { filled = true; try { localStorage.setItem(FILL, '1'); } catch (e) {} }
    if (!filled) return;
    var rows = t1.raw(), any = false;
    rows.forEach(function (x) {
      if (String(x.R === undefined ? '' : x.R).trim() === '') { x.R = (PL.parse(x.N) / PL.parse(x.t)).toFixed(2); any = true; }
    });
    if (any) { quiet = true; t1.setRows(rows); quiet = false; }
    refresh();
  }
  function addPlateau(r) {
    var rows = t1.raw();
    rows.push({ V: String(r.V), t: String(r.t), N: String(r.N), R: '' });
    rows.sort(function (a, b) { return PL.parse(a.V) - PL.parse(b.V); });
    quiet = true; t1.setRows(rows); quiet = false;
    fill();
  }
  // The plateau read from the student's own numbers (D42, Dr. Bandar 2026-12-09), with the 10 % rule:
  //   a = first voltage after which the rate rises by no more than 10 % in the next step (V₁: a or the next one)
  //   b = last voltage before the rate jumps by more than 10 % in one step (V₂: b or the one before)
  var JUMP = 1.10;
  function curve() {
    var by = {};
    t1.rows().forEach(function (r) { if (r.t > 0) by[r.V] = { V: r.V, R: r.N / r.t }; });   // a repeated voltage: the last reading
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (x, y) { return x.V - y.V; });
  }
  function plateau() {
    var c = curve(), a = -1, b = -1;
    for (var i = 0; i + 1 < c.length; i++) {
      if (c[i].R < 1) continue;
      if (a < 0) { if (c[i + 1].R <= JUMP * c[i].R) a = i; }
      else if (c[i + 1].R > JUMP * c[i].R) { b = i; break; }
    }
    return { c: c, a: a, b: b };
  }
  function q1ok() {
    var rows = t1.rows();
    if (rows.length < 8 || !t1.allChecked()) return false;
    var L = gm.limits(), P = plateau();
    return Math.min.apply(null, rows.map(function (r) { return r.V; })) <= L.start && P.a >= 0 && P.b > P.a;
  }
  var panel1 = PL.CountingPanel($('panel1'), {
    engine: engine, kind: 'a',
    V: 200, Vmin: 0, Vmax: 1000, Vstep: 50,
    times: [30, 60, 120], t: 60,
    sources: [{ key: 'S', label: 'lab02.srcS', src: ['S'] }], source: 'S',
    onReading: function (r) { pred.lock(); addPlateau(r); }
  });

  /* ---------- Question 2: V₁, V₂ from the graph, then V_op ---------- */
  var g1 = PL.Graph($('g1'), {
    x: 'V', y: 'R', xLabel: 'lab02.axV', xUnit: 'V', yLabel: 'lab02.axR', yUnit: 's⁻¹', fit: false, triangle: false
  });
  function rowAt(v) { var hit = null; t1.rows().forEach(function (r) { if (Math.abs(r.V - v) < 0.5) hit = r; }); return hit; }
  function typed(id) { return PL.parse($(id).value); }
  function idx(v) { var c = plateau().c; for (var i = 0; i < c.length; i++) if (Math.abs(c[i].V - v) < 0.5) return i; return -1; }
  function v1ok(v) { var P = plateau(), i = idx(v); return i >= 0 && (i === P.a || i === P.a + 1); }
  function v2ok(v) { var P = plateau(), i = idx(v); return i >= 0 && (i === P.b || i === P.b - 1) && i > P.a; }
  var cV1 = check('v1', function () { var v = typed('v1'); return q1ok() && v1ok(v) ? v : NaN; }, function () { return 0.5; });
  var cV2 = check('v2', function () { var v = typed('v2'); return q1ok() && v2ok(v) ? v : NaN; }, function () { return 0.5; });
  var cDV = check('dv', function () { return cV1.ok() && cV2.ok() ? cV2.value() - cV1.value() : NaN; }, function () { return 0.5; });
  var cOp = check('op', function () { return cDV.ok() ? cV1.value() + cDV.value() / 3 : NaN; }, function () { return 2.6; });
  function q2ok() { return q1ok() && cV1.ok() && cV2.ok() && cDV.ok() && cOp.ok(); }
  function opV() { return Math.round(cOp.value()); }
  function q2feedback() {
    var P = plateau();
    if (cV1.filled() && !cV1.ok()) { var a = idx(typed('v1')); return fb('fb2', a < 0 ? 'lab02.fbNotRow' : a < P.a ? 'lab02.fbV1low' : 'lab02.fbV1high'); }
    if (cV2.filled() && !cV2.ok()) { var b = idx(typed('v2')); return fb('fb2', b < 0 ? 'lab02.fbNotRow' : b > P.b ? 'lab02.fbV2high' : 'lab02.fbV2low'); }
    if (cDV.filled() && !cDV.ok()) return fb('fb2', 'lab02.fbDV');
    if (cOp.filled() && !cOp.ok()) return fb('fb2', 'lab02.fbOp');
    if (q2ok()) return fb('fb2', 'lab02.fbOpOk', true, { v: PL.iso(opV() + ' V') });
    fb('fb2', null);
  }

  /* ---------- Question 3: plateau slope ---------- */
  function rateAt(v) { var r = rowAt(v); return r ? r.N / r.t : NaN; }
  var cR1 = check('r1', function () { return q2ok() ? rateAt(cV1.value()) : NaN; }, tolR);
  var cR2 = check('r2', function () { return q2ok() ? rateAt(cV2.value()) : NaN; }, tolR);
  function slope() {
    var a = cR1.value(), b = cR2.value();
    return (b - a) / a * 100 / (cV2.value() - cV1.value()) * 100;
  }
  var cS = check('sl', function () { return cR1.ok() && cR2.ok() ? slope() : NaN; }, rel([0.05, 0.03]));
  var cVd = check('vd', function () { return cS.ok() ? (cS.value() <= 10 ? 'good' : 'bad') : '?'; });
  function q3ok() { return q2ok() && cR1.ok() && cR2.ok() && cS.ok() && cVd.ok(); }
  function q3feedback() {
    if ((cR1.filled() && !cR1.ok()) || (cR2.filled() && !cR2.ok())) return fb('fb3', 'lab02.fbR');
    if (cS.filled() && !cS.ok()) return fb('fb3', 'lab02.fbS');
    if (cVd.filled() && !cVd.ok()) return fb('fb3', 'lab02.fbVerdict');
    if (q3ok()) { var s = cS.value(); return fb('fb3', 'lab02.fbSok', true, { s: PL.iso(PL.fmt(s, 2) + '%'), more: PL.t(s <= 10 ? 'lab02.fbSgood' : 'lab02.fbSbad') }); }
    fb('fb3', null);
  }

  /* ---------- Question 4: background and net rate, at V_op ---------- */
  var t4 = PL.Table($('t4'), {
    id: V + '-bg', noAdd: true, noDel: true, redoRow: true,
    onRedo: function (key, row) { panel2.setV(PL.parse(row.V)); PL.Redo.back($('panel2')); },
    columns: [
      { key: 'src', label: 'lab02.colSrc', text: true },
      { key: 'V', label: 'lab02.colV', unit: 'V', decimals: 0 },
      { key: 't', label: 'lab02.colT', unit: 's', decimals: 0 },
      { key: 'N', label: 'lab02.colN', decimals: 0, redo: true }
    ],
    onChange: function () { checkAll(); }
  });
  function q4data() {
    if (!q2ok()) return null;
    var op = opV(), s = null, b = null;
    t4.rows().forEach(function (r) {
      if (Math.abs(r.V - op) > 0.5 || !(r.t > 0)) return;
      if (r.src === 'Sr-90') s = r; else b = r;
    });
    return s && b ? { Ns: s.N, ts: s.t, Nb: b.N, tb: b.t } : null;
  }
  function D4(f) { return function () { var d = q4data(); return d ? f(d) : NaN; }; }
  var cRs = check('rs', D4(function (d) { return d.Ns / d.ts; }), rel([0.006, 0.003]));
  var cRb = check('rb', D4(function (d) { return d.Nb / d.tb; }), rel([0.0051, 0.01]));
  var cRn = check('rn', function () { return cRs.ok() && cRb.ok() ? cRs.value() - cRb.value() : NaN; }, rel([0.006, 0.002]));
  var cSq = check('sq', D4(function (d) { return Math.sqrt(d.Ns); }), rel([0.051, 0.002]));
  var cRel = check('rel', function () { var d = q4data(); return d && cSq.ok() ? cSq.value() / d.Ns * 100 : NaN; }, rel([0.006, 0.02]));
  function q4ok() { return !!q4data() && cRs.ok() && cRb.ok() && cRn.ok() && cSq.ok() && cRel.ok(); }
  function q4feedback() {
    if (cRs.filled() && !cRs.ok()) return fb('fb4', 'lab02.fbRs');
    if (cRb.filled() && !cRb.ok()) return fb('fb4', 'lab02.fbRb');
    if (cRn.filled() && !cRn.ok()) return fb('fb4', 'lab02.fbNet');
    if (cSq.filled() && !cSq.ok()) return fb('fb4', 'lab02.fbSq');
    if (cRel.filled() && !cRel.ok()) return fb('fb4', 'lab02.fbRel');
    if (q4ok()) return fb('fb4', 'lab02.fbQ4ok', true, {
      r: PL.iso(PL.fmt(cRn.value(), 4) + ' s⁻¹'), p: PL.iso(PL.fmt(cRb.value() / cRs.value() * 100, 2) + '%') });
    fb('fb4', null);
  }

  /* ---------- Question 5: a hundred counts ---------- */
  var h1 = PL.Histogram($('hist1'), { id: V + '-h1', xLabel: 'lab02.axK', lines: false });
  var h2 = PL.Histogram($('hist2'), { id: V + '-h2', xLabel: 'lab02.axK' });
  function h1shown() {             // the numbers on screen: the student works from these
    var st = h1.stats();
    return st && st.n >= 50 ? { n: st.n, m: +PL.fmt(st.mean, 4), s: +PL.fmt(st.sd, 3) } : null;
  }
  var cSm = check('sm', function () { var h = h1shown(); return h ? Math.sqrt(h.m) : NaN; }, rel([0.006, 0.003]));
  var cRa = check('ra', function () { var h = h1shown(); return h && cSm.ok() ? h.s / cSm.value() : NaN; }, rel([0.006, 0.01]));
  function q5ok() { return !!h1shown() && cSm.ok() && cRa.ok(); }
  function q5feedback() {
    if (cSm.filled() && !cSm.ok()) return fb('fb5', 'lab02.fbSqm');
    if (cRa.filled() && !cRa.ok()) return fb('fb5', 'lab02.fbRatio');
    if (q5ok()) {
      var r = cRa.value(), h = h1shown(), near = Math.abs(r - 1) <= 2 * Math.sqrt(1 / (2 * (h.n - 1)));
      return fb('fb5', 'lab02.fbQ5ok', true, { r: PL.iso(PL.fmt(r, 3)), more: PL.t(near ? 'lab02.fbQ5near' : 'lab02.fbQ5far') });
    }
    fb('fb5', null);
  }

  var panel2 = PL.CountingPanel($('panel2'), {
    engine: engine, kind: 'b',
    V: 500, Vmin: 0, Vmax: 1000, Vstep: 50,
    times: [1, 10, 100, 300], t: 300,
    sources: [{ key: 'none', label: 'lab02.srcNone', src: [] }, { key: 'S', label: 'lab02.srcS', src: ['S'] }],
    source: 'none', repeats: [100],
    onReading: function (r, key) { pred.lock(); t4.addRow({ src: key === 'S' ? 'Sr-90' : '—', V: r.V, t: r.t, N: r.N }); },
    onSeries: function (list, s) {
      pred.lock();
      (s.source === 'S' ? h1 : h2).set(list, { t: s.t, V: s.V, label: s.source === 'S' ? 'lab02.srcS' : 'lab02.srcNone' });
      checkAll();
    }
  });

  /* ---------- Question 6: discussion. 7: how long to count? 8: conclusion ---------- */
  function uNet(d) { return Math.sqrt(d.Ns / (d.ts * d.ts) + d.Nb / (d.tb * d.tb)); }
  function wrote(ask) { return ask.items().every(function (x) { return x.a.length >= 10; }); }
  var disc = PL.Ask($('disc'), { id: V + '-disc', items: [{ q: 'lab02.e1' }, { q: 'lab02.e2' }] });
  var conc = PL.Ask($('conc'), { id: V + '-conc', items: [{ q: 'lab02.w3', rows: 4 }] });
  $('disc').addEventListener('input', function () { checkAll(); });
  $('conc').addEventListener('input', function () { checkAll(); });
  function q6open() { return q4ok() && q5ok(); }
  function q6ok() { return q6open() && wrote(disc); }
  var cAn = check('an', function () { return 10000; }, function () { return 0.5; });
  var cAt = check('at', function () { return q4ok() && cAn.ok() ? 10000 / cRs.value() : NaN; }, rel([0.06, 0.02]));
  function q7ok() { return cAn.ok() && cAt.ok(); }
  // No formula beside the boxes: two tries, then the steps, then a new try
  var LAW_R = 'R_s = \\dfrac{N}{t}';
  var coachN = PL.Coach($('anSteps'), { id: V + '-an', input: $('an'), box: cAn, onChange: function () { checkAll(); }, steps: function () {
    return [
      { say: 'lab02.n0', tex: '\\dfrac{\\sqrt{N}}{N} = 0.01' },
      { say: 'lab02.n1', tex: '\\dfrac{\\cancel{\\sqrt{N}}}{\\cancel{\\sqrt{N}}\\,\\sqrt{N}} = \\dfrac{1}{\\sqrt{N}} = 0.01' },
      { say: 'lab02.n2', tex: '\\sqrt{N} = \\dfrac{1}{0.01} = 100' },
      { say: 'lab02.n3', tex: 'N = (100)^{2} = \\;?' }
    ];
  } });
  var coachS = PL.Coach($('atSteps'), { id: V + '-at', input: $('at'), box: cAt, onChange: function () { checkAll(); },
    ready: function () { return q4ok() && cAn.ok(); }, steps: function () {
      return [
        { say: 'lab02.n4', tex: LAW_R },
        { say: 'lab02.n5', tex: OP('t \\times') + ' R_s = ' + OP('\\cancel{t} \\times') + ' \\dfrac{N}{\\cancel{t}} \\;\\Rightarrow\\; R_s\\,t = N' },
        { say: 'lab02.n6', tex: '\\dfrac{\\cancel{R_s}\\,t}{' + OP('\\cancel{R_s}') + '} = \\dfrac{N}{' + OP('R_s') + '} \\;\\Rightarrow\\; \\boxed{t = \\dfrac{N}{R_s}}' },
        { say: 'lab02.n7', tex: 't = \\dfrac{10000}{' + typedText('rs') + '} = \\;?' }
      ];
    } });
  function q7feedback() {
    coachN.update(); coachS.update();
    fb('fb7n', cAn.ok() ? 'lab02.fbAnOk' : cAn.filled() ? coachN.say('lab02.fbAn') : null, cAn.ok());
    if (cAt.filled() && !cAt.ok()) return fb('fb7', !q4ok() ? 'lab02.fbAtNeed' : cAn.ok() ? coachS.say('lab02.fbAt') : null);
    fb('fb7', q7ok() ? 'lab02.fbAppOk' : null, true, { t: PL.iso(PL.fmt(cAt.value(), 2) + ' s') });
  }

  /* ---------- Test yourself: optional ---------- */
  var quiz = PL.Quiz($('quiz'), {
    questions: [1, 2, 3].map(function (i, k) {
      return { q: 'lab02.k' + i, opts: ['a', 'b', 'c'].map(function (x) { return 'lab02.k' + i + x; }), right: [1, 1, 0][k], exp: 'lab02.k' + i + 'e' };
    })
  });

  /* ---------- Advanced: dead time ---------- */
  PL.Steps($('der1'), {
    id: V + '-der1',
    steps: [
      { say: 'lab02.d0', tex: 'm \\times \\tau = m\\tau' },
      { say: 'lab02.d1', tex: 'm = n\\,(1 - m\\tau)' },
      { say: 'lab02.d2', tex: '\\dfrac{m}{' + OP('(1 - m\\tau)') + '} = \\dfrac{n\\,\\cancel{(1 - m\\tau)}}{\\cancel{' + OP('(1 - m\\tau)') + '}}' },
      { say: 'lab02.d3', tex: '\\boxed{n = \\dfrac{m}{1 - m\\tau}}' }
    ]
  });
  var SRC3 = [
    { key: 'A', label: 'lab02.srcA', src: ['A'], code: 'A' },
    { key: 'AB', label: 'lab02.srcAB', src: ['A', 'B'], code: 'A+B' },
    { key: 'B', label: 'lab02.srcB', src: ['B'], code: 'B' }
  ];
  var t3 = PL.Table($('t3'), {
    id: V + '-dead', noAdd: true, noDel: true, redoRow: true,
    onRedo: function (key, row) { panel3.setV(PL.parse(row.V)); PL.Redo.back($('panel3')); },
    columns: [
      { key: 'src', label: 'lab02.colSrc', text: true },
      { key: 'V', label: 'lab02.colV', unit: 'V', decimals: 0 },
      { key: 't', label: 'lab02.colT', unit: 's', decimals: 0 },
      { key: 'N', label: 'lab02.colN', decimals: 0, redo: true },
      { key: 'm', label: 'lab02.colM', unit: 's⁻¹', compute: function (r) { return r.N / r.t; }, decimals: 1 }
    ],
    onChange: function () { checkAll(); }
  });
  var panel3 = PL.CountingPanel($('panel3'), {
    engine: engine, kind: 'd',
    V: 500, Vmin: 0, Vmax: 1000, Vstep: 50,
    times: [60, 120, 300], t: 120,
    sources: SRC3, source: 'A',
    onReading: function (r, key) {
      t3.addRow({ src: SRC3.filter(function (s) { return s.key === key; })[0].code, V: r.V, t: r.t, N: r.N });
    }
  });
  function dData() {
    var hit = {};
    t3.rows().forEach(function (r) { if (r.t > 0) hit[r.src] = +r.m.toFixed(1); });   // the rates as shown in the table
    return hit.A && hit['A+B'] && hit.B ? { m1: hit.A, m12: hit['A+B'], m2: hit.B } : null;
  }
  function tauApprox(d) { return 1e6 * (d.m1 + d.m2 - d.m12) / (2 * d.m1 * d.m2); }
  function tauExact(d) {
    var p = d.m1 * d.m2;
    return 1e6 * (p - Math.sqrt(p * (d.m12 - d.m1) * (d.m12 - d.m2))) / (p * d.m12);
  }
  var cMs = check('ms', function () { var d = dData(); return d ? d.m1 + d.m2 : NaN; }, rel([0.051, 0.0002]));
  var cTa = check('ta', function () { var d = dData(); return d && cMs.ok() ? tauApprox(d) : NaN; }, rel([1, 0.03]));
  function tauOk() { return cMs.ok() && cTa.ok(); }
  function advTau() {
    var d = dData();
    $('dBox').hidden = !d; $('dMsg').hidden = !!d;
    if (!d) return;
    $('m12').textContent = 'm₁₂ = ' + d.m12.toFixed(1) + ' s⁻¹';
    if (cMs.filled() && !cMs.ok()) fb('fbD', 'lab02.fbSum');
    else if (cTa.filled() && !cTa.ok()) fb('fbD', 'lab02.fbTau');
    else fb('fbD', null);
    var done = tauOk();
    $('dExact').hidden = !done;
    if (done) {
      var tau = tauExact(d), tech = gm.technician(), T = tau * 1e-6;
      function n(m) { return m / (1 - m * T); }
      say('tauRes', 'lab02.tauRes', { v: PL.fmt(tau, 3), tech: PL.iso(Math.round(tech.tau) + ' ± ' + tech.u), a: PL.iso(PL.fmt(tauApprox(d), 3)) });
      T = tech.tau * 1e-6;     // correct with the technician's τ: an independent check
      say('tauN', 'lab02.tauN', { s: PL.fmt(n(d.m1) + n(d.m2), 5), n12: PL.fmt(n(d.m12), 5) });
    }
  }
  // tauN sits under tauRes
  (function () { var p = PL.el('p', 'pl-fb is-ok'); p.id = 'tauN'; $('dExact').appendChild(p); })();

  var askP = PL.Ask($('askP'), { id: V + '-p', items: [{ q: 'lab02.qp1' }] });

  /* ---------- Advanced: uncertainty of the net rate ---------- */
  var cUn = check('un', function () { var d = q4data(); return d && q4ok() ? uNet(d) : NaN; }, rel([0.0021, 0.02]));
  function uFeedback() {
    if (cUn.filled() && !cUn.ok()) return fb('fbU', 'lab02.fbU');
    if (cUn.ok()) return fb('fbU', 'lab02.fbUok', true, { r: PL.fmtU(cRn.value(), cUn.value()) });
    fb('fbU', null);
  }

  /* ---------- Opening steps in order, circles, report ---------- */
  var ALL = [cV1, cV2, cDV, cOp, cR1, cR2, cS, cVd, cRs, cRb, cRn, cSq, cRel, cSm, cRa, cAn, cAt, cMs, cTa, cUn];
  var lastOp = null;
  function checkAll() {
    if (!gm) return;
    ALL.forEach(function (c) { c.test(); });
    q2feedback(); q3feedback(); q4feedback(); q5feedback(); q7feedback(); uFeedback();
    var d1 = q1ok(), d2 = q2ok(), d4 = q4ok(), ok = [d1, d2, q3ok(), d4, q5ok(), q6ok(), q7ok(), wrote(conc)];
    ok.forEach(function (d, i) { PL.Done('q' + (i + 1), d); });
    $('q1Fill').hidden = !filled || d1;
    $('q1Msg').hidden = d1;
    $('q2b').hidden = !d1; $('q2Lock').hidden = d1;
    $('q3b').hidden = !d2; $('q3Lock').hidden = d2;
    $('q4b').hidden = !d2; $('q4Lock').hidden = d2;
    $('q5b').hidden = !d2; $('q5Lock').hidden = d2;
    if (d2 && opV() !== lastOp) { lastOp = opV(); panel2.setV(lastOp); panel3.setV(lastOp); }
    var dat = q4data();
    $('q4c').hidden = !dat;
    $('q4Msg').hidden = !!dat;
    if (d2) say('q4Msg', 'lab02.q4Need', { v: PL.iso(opV() + ' V') });
    if (dat) $('q4Nums').innerHTML = 'N<sub>b</sub> = ' + dat.Nb + ', t<sub>b</sub> = ' + dat.tb + ' s &nbsp;·&nbsp; N<sub>s</sub> = ' + dat.Ns + ', t<sub>s</sub> = ' + dat.ts + ' s';   // numbers only
    var h = h1shown();
    $('q5c').hidden = !h; $('q5Msg').hidden = !!h;
    if (h) $('q5Nums').textContent = 'n = ' + h.n + ',  x̄ = ' + h.m + ',  s = ' + h.s;
    $('q6b').hidden = !q6open(); $('q6Lock').hidden = q6open();
    if (d4) $('uVal').innerHTML = 'R<sub>net</sub> = ' + PL.fmtU(cRn.value(), uNet(dat)) + ' s⁻¹';   // numbers only
    $('q6Msg').hidden = ok[5]; $('q8Msg').hidden = ok[7];
    advTau();
    $('uBox').hidden = !d4; $('uLock').hidden = d4;
    var all = ok.every(Boolean), adv = all && tauOk() && cUn.ok();
    $('report').hidden = !all; $('repLock').hidden = all;
    $('reportAdv').hidden = !adv; $('repAdvLock').hidden = adv;
  }
  // The graph stops at the first jump after the plateau: the discharge rates (thousands per second)
  // would squash the plateau into a flat line at the bottom
  function graphRows() {
    var P = plateau(), out = P.b >= 0 ? P.c.slice(0, P.b + 2) : P.c;   // up to and with the first jump
    $('g1Cut').hidden = out.length === P.c.length;
    return out;
  }
  function refresh() {
    g1.update(graphRows());
    checkAll();
  }

  /* ---------- The report: the scientific template (D60) ---------- */
  var PER = '\\ \\mathrm{s^{-1}}', VOLT = '\\ \\mathrm{V}';
  function typedText(id) { return PL.tidy($(id).value); }
  var ADD = PL.Report.add, CUT = PL.Report.cut, CUTADD = PL.Report.cutAdd, SO = PL.Report.SO;
  function apparatus() {
    function word(x, y, k) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="#222">' + PL.t(k) + '</text>'; }
    return '<svg viewBox="0 0 250 170" font-size="11" font-family="IBM Plex Sans Arabic, sans-serif"><path d="M22 14V150M8 150H112M22 58H48" stroke="#333" stroke-width="3" fill="none"/>' +
      '<path d="M66 24C66 4 160 0 176 62" stroke="#555" stroke-width="2" fill="none"/><rect x="48" y="24" width="36" height="74" rx="4" fill="#A7ADB6" stroke="#4E535C"/><rect x="50" y="94" width="32" height="5" fill="#222"/>' +
      '<path d="M60 126 56 104M66 126V104M72 126 76 104" stroke="#C98A00" stroke-dasharray="2 3"/><rect x="46" y="128" width="40" height="7" rx="2" fill="#2457D6"/>' +
      '<rect x="128" y="62" width="112" height="70" rx="7" fill="#E8EBF0" stroke="#8C93A0"/><rect x="138" y="72" width="92" height="24" rx="4" fill="#1b1f27"/><text x="184" y="89" fill="#FF8A80" text-anchor="middle" font-size="14">00347</text>' +
      '<circle cx="152" cy="114" r="9" fill="#444"/><rect x="172" y="107" width="24" height="13" rx="4" fill="#2F9E5B"/><rect x="202" y="107" width="24" height="13" rx="4" fill="#C2413A"/>' +
      word(116, 52, 'lab02.fgTube') + word(66, 146, 'lab02.fgSrc') + word(184, 146, 'lab02.fgBox') + '</svg>';
  }
  function report(host, advanced) {
    PL.Report($(host), {
      labId: LAB, brand: 'lab02.brand', title: 'lab02.rTitle', sub: 'lab02.rSub', marks: 10, advanced: advanced, make: advanced ? 'lab.rMakeAdv' : null,
      practice: function (exportId) { return who.practice(exportId); },
      sections: [
        { title: 'lab.rIntro', items: [
          { label: 'lab02.wAim', text: 'lab02.goal' }, { label: 'lab02.wApp', text: 'lab02.rApp' },
          { head: 'lab.rTheoryH' }, { text: 'lab02.rT1' }, { text: 'lab02.rT2' }, { text: 'lab02.rT3' },
          { label: 'lab02.wPred', text: function () { return PL.t(pred.locked() ? 'lab.rPredLocked' : 'lab.rPredOpen'); } }, { ask: pred }] },
        { title: 'lab.rMethod', items: [{ two: [
          [{ list: function () {
            var V1 = t1.rows().map(function (r) { return r.V; }), v = { a: PL.iso(Math.min.apply(null, V1) + ' V'), b: PL.iso(Math.max.apply(null, V1) + ' V') };
            return [1, 2, 3, 4, 5].map(function (i) { return PL.t('lab02.rM' + i, v); });
          } }],
          [{ fig: apparatus, below: 'lab02.fgA' }]] }] },
        { title: 'lab.rFindings', items: [
          { block: 'lab02.b1', marks: 1, items: [{ table: t1, below: 'lab02.tab1' }] },
          { block: 'lab02.b2', marks: 2, items: [{ graph: g1, fitLines: false, below: 'lab02.fgB' },
            { eq: function () {
              return ['V_1 = ' + cV1.value() + VOLT + ' \\qquad V_2 = ' + cV2.value() + VOLT,
                'V_{\\mathrm{op}} = V_1 + \\dfrac{V_2 - V_1}{3} = ' + cV1.value() + ' + \\dfrac{' + cDV.value() + '}{3} = ' + opV() + VOLT];
            } }] },
          { block: 'lab02.b3', marks: 1, items: [
            { eq: function () {
              var a = typedText('r1'), b = typedText('r2');
              return ['S = \\dfrac{R_2 - R_1}{R_1} \\times \\dfrac{100}{V_2 - V_1} \\times 100\\% = \\dfrac{' + b + ' - ' + a + '}{' + a + '} \\times \\dfrac{100}{' + cDV.value() + '} \\times 100\\% = ' + typedText('sl') + '\\%'];
            } },
            { text: function () { return PL.t('lab02.rVerdict', { v: PL.t(cVd.value() === 'good' ? 'lab02.q3Good' : 'lab02.q3Bad') }); } }] },
          { block: 'lab02.b4', marks: 1, items: [{ table: t4, below: 'lab02.tab2' },
            { eq: function () {
              var d = q4data();
              return ['R_{\\mathrm{net}} = \\dfrac{N_s}{t_s} - \\dfrac{N_b}{t_b} = \\dfrac{' + d.Ns + '}{' + d.ts + '} - \\dfrac{' + d.Nb + '}{' + d.tb + '} = ' + typedText('rn') + PER];
            } },
            { key: function () { return 'R_{\\mathrm{net}} = ' + PL.fmtU(cRn.value(), uNet(q4data())).replace('±', '\\pm') + PER; }, note: 'lab02.uNote' }] },
          { block: 'lab02.b5', marks: 1, items: [{ hist: h1, stats: false, below: 'lab02.fgC' },
            { eq: function () {
              var h = h1shown();
              return ['\\bar{x} = ' + h.m + ' \\qquad s = ' + h.s + ' \\qquad \\dfrac{s}{\\sqrt{\\bar{x}}} = \\dfrac{' + h.s + '}{' + typedText('sm') + '} = ' + typedText('ra')];
            } }] }] },
        { title: 'lab.rDiscuss', marks: 2, items: [{ ask: disc }] },
        { title: 'lab.rApply', marks: 1, items: [
          { question: 'lab02.app' },
          { sol: function () {
            return [{ say: 'lab02.rLawN' }, { tex: '\\dfrac{\\sqrt{N}}{N} = 0.01' },
              { note: 'lab02.n1', tex: '\\dfrac{' + CUT('\\sqrt{N}') + '}{' + CUT('\\sqrt{N}') + '\\,\\sqrt{N}} = \\dfrac{1}{\\sqrt{N}} = 0.01' },
              { note: 'lab02.n2', tex: '\\sqrt{N} = \\dfrac{1}{0.01} = 100' },
              { note: 'lab02.n3', tex: 'N = (100)^{2} =', fin: '10000' },
              { say: 'lab02.rLawT' }, { tex: LAW_R },
              { note: 'lab02.n5', tex: ADD('t \\times') + ' R_s = ' + CUTADD('t') + ADD(' \\times') + ' \\dfrac{N}{' + CUT('t') + '} ' + SO + ' R_s\\,t = N' },
              { note: 'lab02.n6', tex: '\\dfrac{' + CUT('R_s') + '\\,t}{' + CUTADD('R_s') + '} = \\dfrac{N}{' + ADD('R_s') + '} ' + SO + ' t = \\dfrac{N}{R_s}' },
              { tex: 't = \\dfrac{10000}{' + typedText('rs') + '} =', fin: typedText('at') + '\\ \\mathrm{s}' }];
          } }] },
        { title: 'lab.rConclusion', marks: 1, items: [{ ask: conc }] },
        { title: 'lab.rAdvanced', marks: '+1', advanced: true, items: [
          { block: 'lab02.advTau', items: [{ table: t3, below: 'lab02.tab3' },
            { eq: function () {
              var d = dData();
              return ['\\tau \\approx \\dfrac{m_1 + m_2 - m_{12}}{2\\,m_1 m_2} = \\dfrac{' + typedText('ms') + ' - ' + d.m12.toFixed(1) + '}{2 \\times ' + d.m1.toFixed(1) + ' \\times ' + d.m2.toFixed(1) + '} = ' + typedText('ta') + '\\ \\mathrm{\\mu s}'];
            } },
            { lines: function () {
              var tech = gm.technician();
              return [[PL.t('lab02.resTau'), 'τ = ' + PL.fmt(tauExact(dData()), 3) + ' µs'], [PL.t('lab02.resTech'), 'τ = ' + Math.round(tech.tau) + ' ± ' + tech.u + ' µs']];
            } }] },
          { block: 'lab02.uH1', items: [{ eq: function () {
            var d = q4data();
            return ['u(R_{\\mathrm{net}}) = \\sqrt{\\dfrac{N_s}{t_s^2} + \\dfrac{N_b}{t_b^2}} = \\sqrt{\\dfrac{' + d.Ns + '}{' + d.ts + '^2} + \\dfrac{' + d.Nb + '}{' + d.tb + '^2}} = ' + typedText('un') + PER];
          } }] },
          { block: 'lab02.advPois', when: function () { return h2.stats(); }, items: [{ hist: h2, below: 'lab02.fgD' }, { ask: askP }] }] }
      ]
    });
  }
  report('report', false);
  report('reportAdv', true);

  // A new ID means new data: clear the readings and every answer box, open the prediction again
  function startOver() {
    filled = false; try { localStorage.removeItem(FILL); } catch (e) {}
    quiet = true; t1.clear(); t3.clear(); t4.clear(); quiet = false;
    h1.clear(); h2.clear(); pred.unlock(); disc.clear(); conc.clear(); lastOp = null;
    ALL.forEach(function (c) { c.clear(); }); coachN.reset(); coachS.reset();
    refresh();
  }
  ready = true;
  refresh();
  document.addEventListener('langchange', function () { setTimeout(checkAll, 0); });
})();
