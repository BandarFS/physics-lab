/* ============================================================
   05.2.02 Nuclear Lab 2: GM counter and counting statistics.
   THE TEMPLATE LAB: later labs copy this file's shape.
     1. PL.Identity    start with the student ID (D15) → seed
     2. PL.Counting    the physics (engine), built from the seed
     3. PL.CountingPanel  the counter the student operates
     4. PL.Table / PL.Graph / PL.Histogram / PL.Uncertainty  the shared tools
     5. PL.Ask         prediction, analysis answers, conclusion (D25)
     6. PL.Quiz, PL.Report  test yourself, report in the D25 order
   This file only wires them together. No maths or drawing is copied here.
   ⚠️ VERIFY: tube and source numbers are in js/engines/counting.js and 05.2.02.
   ============================================================ */
(function () {
  'use strict';
  var LAB = 'lab02';
  var $ = function (id) { return document.getElementById(id); };

  // The exact two-source formula, result in microseconds (Knoll, ch. 4)
  var TAU = '1e6 * (m1*m2 - sqrt(m1*m2*(m12 - m1)*(m12 - m2))) / (m1*m2*m12)';
  var NET = 'Ns/ts - Nb/tb';

  /* ---------- 1 + 2. Student ID → seed → this student's counter ---------- */
  var gm = null, ready = false;
  var engine = {           // the panels talk to this; it always uses the current counter
    measure: function (o) { return gm.measure(o); },
    series: function (o, n) { return gm.series(o, n); },
    limits: function () { return gm.limits(); }
  };
  var who = PL.Identity($('start'), {
    labId: LAB,
    onStart: function (seed, restart) {
      gm = PL.Counting.GM(PL.Rand(LAB + '|' + seed), {
        sources: { S: [150, 260], A: [2500, 3500], B: [2500, 3500] }   // true rates (s⁻¹) ⚠️ VERIFY
      });
      if (ready && restart) {
        startOver();
        calcA.set('compare', { v: '', u: '', acc: Math.round(gm.technician().tau), unit: 'µs' });
        calcA.set('formula', {});
      }
      if (ready) showTech();
    }
  });

  /* ---------- 5. Prediction first (it locks at the first measurement) ---------- */
  var pred = PL.Ask($('pred'), { id: LAB + '-pred', lockable: true, items: [{ q: 'lab02.p1' }, { q: 'lab02.p2' }] });

  /* ---------- Part A1: plateau ---------- */
  var t1 = PL.Table($('t1'), {
    id: LAB + '-plateau', minRows: 3,
    columns: [
      { key: 'V', label: 'lab02.colV', unit: 'V', input: true },
      { key: 't', label: 'lab02.colT', unit: 's', input: true },
      { key: 'N', label: 'lab02.colN', input: true },
      { key: 'R', label: 'lab02.colR', unit: 's⁻¹', compute: function (r) { return r.N / r.t; }, sig: 4 },
      { key: 'uR', label: 'lab02.colUR', unit: 's⁻¹', compute: function (r) { return Math.sqrt(r.N) / r.t; }, sig: 2 }
    ],
    onChange: function (rows) { g1.update(rows); plateau(); }
  });
  var g1 = PL.Graph($('g1'), {
    x: 'V', y: 'R', ey: 'uR', xLabel: 'lab02.axV', xUnit: 'V', yLabel: 'lab02.axR', yUnit: 's⁻¹',
    fit: false, triangle: false
  });
  g1.update(t1.rows());

  // Plateau analysis: the student marks V1, V2 and the operating voltage
  var PKEY = 'physicslab.' + LAB + '.plateau', pv = {};
  try { pv = JSON.parse(localStorage.getItem(PKEY)) || {}; } catch (e) {}
  var plBox = $('plateau'), plOut, plRes = null;
  function plField(key, label) {
    var w = PL.el('label', 'pl-field');
    w.appendChild(PL.el('span', null, PL.t(label)));
    var i = PL.el('input'); i.type = 'text'; i.inputMode = 'decimal'; i.dir = 'ltr'; i.autocomplete = 'off';
    i.value = pv[key] || '';
    i.addEventListener('input', function () {
      pv[key] = i.value;
      try { localStorage.setItem(PKEY, JSON.stringify(pv)); } catch (e) {}
      plateau();
      if (key === 'op' && PL.isNum(PL.parse(i.value)) && panelB) panelB.setV(PL.parse(i.value));
    });
    w.appendChild(i); return w;
  }
  function plBuild() {
    plBox.innerHTML = '';
    var f = PL.el('div', 'pl-fields');
    f.appendChild(plField('v1', 'lab02.plV1')); f.appendChild(plField('v2', 'lab02.plV2')); f.appendChild(plField('op', 'lab02.plVop'));
    plBox.appendChild(f);
    plOut = PL.el('div', 'pl-out'); plOut.setAttribute('aria-live', 'polite');
    plBox.appendChild(plOut);
    plateau();
  }
  function plateau() {
    if (!plOut) return;
    plOut.innerHTML = ''; plRes = null;
    var v1 = PL.parse(pv.v1), v2 = PL.parse(pv.v2), op = PL.parse(pv.op);
    if (!PL.isNum(v1) || !PL.isNum(v2) || v2 <= v1) return;
    var pts = t1.rows().filter(function (r) { return r.V >= v1 && r.V <= v2 && PL.isNum(r.R); })
      .map(function (r) { return { x: r.V, y: r.R, ey: r.uR }; });
    if (pts.length < 3) { plOut.appendChild(PL.el('p', 'pl-hint pl-bad', PL.t('lab02.plNeed'))); return; }
    var f = PL.fit(pts);
    var R1 = f.at(v1), S = 1e4 * f.m / R1, uS = 1e4 * f.um / R1;   // % per 100 V
    plRes = { v1: v1, v2: v2, S: S, uS: uS, op: op };
    function line(k, v) {
      var p = PL.el('p', 'pl-res'); p.appendChild(PL.el('span', 'pl-res-k', PL.t(k)));
      p.appendChild(PL.el('span', 'pl-res-v ltr', v)); plOut.appendChild(p);
    }
    line('lab02.plSlope', PL.fmtU(S, uS) + ' % / 100 V');
    line('lab02.plLen', (v2 - v1) + ' V');
    line('lab02.plRule', Math.round(v1 + (v2 - v1) / 3) + ' V');
    if (PL.isNum(op)) line('lab02.plOp', op + ' V');
    plOut.appendChild(PL.el('p', 'pl-verdict ' + (S < 10 ? 'is-in' : 'is-out'), PL.t(S < 10 ? 'lab02.plGood' : 'lab02.plBad')));
    if (PL.isNum(op) && (op < v1 || op > v2)) plOut.appendChild(PL.el('p', 'pl-hint pl-bad', PL.t('lab02.plOpFar')));
  }
  function plateauLines() {
    if (!plRes) return [];
    var out = [[PL.t('lab02.plSlope'), PL.fmtU(plRes.S, plRes.uS) + ' % / 100 V'],
               [PL.t('lab02.plLen'), plRes.v1 + ' … ' + plRes.v2 + ' V']];
    out.push([PL.t('lab02.plRule'), Math.round(plRes.v1 + (plRes.v2 - plRes.v1) / 3) + ' V']);
    if (PL.isNum(plRes.op)) out.push([PL.t('lab02.plOp'), plRes.op + ' V']);
    return out;
  }
  document.addEventListener('langchange', plBuild);
  plBuild();

  /* ---------- Part A2: dead time ---------- */
  var t2 = PL.Table($('t2'), {
    id: LAB + '-dead', minRows: 3,
    columns: [
      { key: 'src', label: 'lab02.colSrc', input: true, text: true },
      { key: 'V', label: 'lab02.colV', unit: 'V', input: true },
      { key: 't', label: 'lab02.colT', unit: 's', input: true },
      { key: 'N', label: 'lab02.colN', input: true },
      { key: 'm', label: 'lab02.colM', unit: 's⁻¹', compute: function (r) { return r.N / r.t; }, sig: 5 },
      { key: 'um', label: 'lab02.colUM', unit: 's⁻¹', compute: function (r) { return Math.sqrt(r.N) / r.t; }, sig: 2 }
    ]
  });
  var calcA = PL.Uncertainty($('calcA'), { tabs: ['formula', 'compare'], formula: TAU, accepted: { v: Math.round(gm.technician().tau), unit: 'µs' } });

  function norm(s) { return String(s || '').replace(/\s+/g, '').toUpperCase(); }
  function latest(rows, code) {   // the last reading of one source in a table
    var hit = null; rows.forEach(function (r) { if (norm(r.src) === code && PL.isNum(r.N) && PL.isNum(r.t) && r.t > 0) hit = r; });
    return hit;
  }
  $('fillTau').addEventListener('click', function () {
    var rows = t2.rows(), a = latest(rows, 'A'), ab = latest(rows, 'A+B'), b = latest(rows, 'B');
    var msg = $('fillTauMsg');
    if (!a || !ab || !b) { msg.textContent = PL.t('lab02.fillNeed'); return; }
    msg.textContent = '';
    var vars = { m1: { v: a.m, u: a.um }, m2: { v: b.m, u: b.um }, m12: { v: ab.m, u: ab.um } };
    var r = PL.propagate(TAU, vars), tech = gm.technician();
    calcA.set('compare', { v: r.v, u: r.u, acc: Math.round(tech.tau), unit: 'µs' });
    calcA.set('formula', { formula: TAU, vars: vars });
  });
  // Result lines for the report, worked out from the tables (so a reload loses nothing)
  function tauResult() {
    var rows = t2.rows(), a = latest(rows, 'A'), ab = latest(rows, 'A+B'), b = latest(rows, 'B');
    if (!a || !ab || !b) return null;
    var vars = { m1: { v: a.m, u: a.um }, m2: { v: b.m, u: b.um }, m12: { v: ab.m, u: ab.um } };
    var r = PL.propagate(TAU, vars);
    var approx = 1e6 * (a.m + b.m - ab.m) / (2 * a.m * b.m);
    return { v: r.v, u: r.u, approx: approx, sum: a.m + b.m, m12: ab.m };
  }
  function resultLines() {
    var out = [], r = tauResult(), tech = gm.technician();
    if (r) {
      var acc = Math.round(tech.tau), k = Math.abs(r.v - acc) / r.u;
      out.push([PL.t('lab02.resSum'), 'm₁ + m₂ = ' + PL.fmt(r.sum, 5) + ' s⁻¹   m₁₂ = ' + PL.fmt(r.m12, 5) + ' s⁻¹']);
      out.push([PL.t('lab02.resTau'), 'τ = ' + PL.fmtU(r.v, r.u) + ' µs']);
      out.push([PL.t('lab02.resApprox'), 'τ ≈ ' + PL.fmt(r.approx, 3) + ' µs']);
      out.push([PL.t('lab02.resTech'), acc + ' ± ' + tech.u + ' µs']);
      out.push([null, PL.t(k <= 1 ? 'lab.uIn1' : k <= 2 ? 'lab.uIn2' : 'lab.uOut', { k: PL.iso(PL.fmt(k, 2)) }) + ' ' +
        PL.t('lab.uDiff', { d: PL.iso(PL.fmt(Math.abs(r.v - acc) / acc * 100, 2)) })]);
    }
    var rows3 = t3.rows(), s = latest(rows3, 'SR-90'), bg = latest(rows3, '—') || latest(rows3, '-');
    if (bg) out.push([PL.t('lab02.resBg'), 'R_b = ' + PL.fmtU(bg.R, bg.uR) + ' s⁻¹']);
    if (s && bg) {
      var net = PL.propagate(NET, { Ns: { v: s.N, u: Math.sqrt(s.N) }, ts: { v: s.t, u: 0 }, Nb: { v: bg.N, u: Math.sqrt(bg.N) }, tb: { v: bg.t, u: 0 } });
      out.push([PL.t('lab02.resNet'), 'R_net = ' + PL.fmtU(net.v, net.u) + ' s⁻¹']);
    }
    return out;
  }
  function showTech() {
    var tech = gm.technician();
    $('tech').textContent = PL.t('lab02.tech', { v: PL.iso(Math.round(tech.tau) + ' ± ' + tech.u) });
  }

  /* ---------- 3. The counters ---------- */
  function measured() { pred.lock(); }
  var SRC_A = [
    { key: 'S', label: 'lab02.srcS', src: ['S'] },
    { key: 'A', label: 'lab02.srcA', src: ['A'], code: 'A' },
    { key: 'AB', label: 'lab02.srcAB', src: ['A', 'B'], code: 'A+B' },
    { key: 'B', label: 'lab02.srcB', src: ['B'], code: 'B' }
  ];
  PL.CountingPanel($('panelA'), {
    engine: engine, kind: 'a',
    V: 200, Vmin: 0, Vmax: 1000, Vstep: 50,
    times: [10, 30, 60, 120, 300], t: 60,
    sources: SRC_A, source: 'S',
    onReading: function (r, key) {
      measured();
      if (key === 'S') t1.addRow({ V: r.V, t: r.t, N: r.N });
      else t2.addRow({ src: SRC_A.filter(function (s) { return s.key === key; })[0].code, V: r.V, t: r.t, N: r.N });
    }
  });

  /* ---------- Part B1: background and net rate ---------- */
  var t3 = PL.Table($('t3'), {
    id: LAB + '-bg', minRows: 2,
    columns: [
      { key: 'src', label: 'lab02.colSrc', input: true, text: true },
      { key: 'V', label: 'lab02.colV', unit: 'V', input: true },
      { key: 't', label: 'lab02.colT', unit: 's', input: true },
      { key: 'N', label: 'lab02.colN', input: true },
      { key: 'R', label: 'lab02.colR', unit: 's⁻¹', compute: function (r) { return r.N / r.t; }, sig: 4 },
      { key: 'uR', label: 'lab02.colUR', unit: 's⁻¹', compute: function (r) { return Math.sqrt(r.N) / r.t; }, sig: 2 }
    ]
  });
  var calcB = PL.Uncertainty($('calcB'), { tabs: ['formula', 'count'], formula: NET });
  $('fillNet').addEventListener('click', function () {
    var rows = t3.rows(), s = latest(rows, 'SR-90'), b = latest(rows, '—') || latest(rows, '-');
    var msg = $('fillNetMsg');
    if (!s || !b) { msg.textContent = PL.t('lab02.fillNetNeed'); return; }
    msg.textContent = '';
    calcB.set('formula', { formula: NET, vars: {
      Ns: { v: s.N, u: Math.sqrt(s.N) }, ts: { v: s.t, u: 0 }, Nb: { v: b.N, u: Math.sqrt(b.N) }, tb: { v: b.t, u: 0 } } });
  });

  /* ---------- Part B2: histograms ---------- */
  var h1 = PL.Histogram($('hist1'), { id: LAB + '-h1', xLabel: 'lab02.axK' });
  var h2 = PL.Histogram($('hist2'), { id: LAB + '-h2', xLabel: 'lab02.axK' });

  var opV = PL.parse(pv.op);
  var panelB = PL.CountingPanel($('panelB'), {
    engine: engine, kind: 'b',
    V: PL.isNum(opV) ? opV : 500, Vmin: 0, Vmax: 1000, Vstep: 50,
    times: [1, 2, 5, 10, 30, 100, 300], t: 300,
    sources: [{ key: 'none', label: 'lab02.srcNone', src: [] }, { key: 'S', label: 'lab02.srcS', src: ['S'] }],
    source: 'none', repeats: [50, 100, 200],
    onReading: function (r, key) {
      measured();
      t3.addRow({ src: key === 'S' ? 'Sr-90' : '—', V: r.V, t: r.t, N: r.N });
    },
    onSeries: function (list, s) {
      measured();
      (s.source === 'none' ? h1 : h2).set(list, { t: s.t, V: s.V, label: s.source === 'none' ? 'lab02.srcNone' : 'lab02.srcS' });
    }
  });

  /* ---------- 5. Written answers ---------- */
  var askA = PL.Ask($('askA'), { id: LAB + '-a', items: [{ q: 'lab02.qa1' }, { q: 'lab02.qa2' }, { q: 'lab02.qa3' }, { q: 'lab02.qa5' }, { q: 'lab02.qa4' }] });
  var askB = PL.Ask($('askB'), { id: LAB + '-b', items: [{ q: 'lab02.qb1' }, { q: 'lab02.qb2' }, { q: 'lab02.qb3' }] });
  var cer = PL.Ask($('cer'), { id: LAB + '-cer', items: [{ q: 'lab02.c1', rows: 2 }, { q: 'lab02.c2' }, { q: 'lab02.c3' }, { q: 'lab02.c4', rows: 2 }] });
  var imp = PL.Ask($('imp'), { id: LAB + '-imp', items: [{ q: 'lab02.i1' }, { q: 'lab02.i2' }] });
  var ext = PL.Ask($('ext'), { id: LAB + '-ext', items: [{ q: 'lab02.e1' }, { q: 'lab02.e2' }] });

  /* ---------- 6. Test yourself and the report (D25 order) ---------- */
  var quiz = PL.Quiz($('quiz'), {
    questions: [1, 2, 3, 4, 5, 6].map(function (i, k) {
      return { q: 'lab02.q' + i, opts: ['a', 'b', 'c'].map(function (x) { return 'lab02.q' + i + x; }), right: [1, 1, 2, 0, 0, 1][k], exp: 'lab02.q' + i + 'e' };
    })
  });

  PL.Report($('report'), {
    labId: LAB,
    title: 'lab02.reportTitle',
    practice: function (exportId) { return who.practice(exportId); },
    sections: [
      { title: 'lab.rAim', items: [{ text: 'lab02.aim' }] },
      { title: 'lab.rPred', items: [{ ask: pred, pred: true }] },
      { title: 'lab.rTheory', items: [{ text: 'lab02.th1' }, { text: 'lab02.th2' }, { text: 'lab02.th3' }, { text: 'lab02.th4' }] },
      { title: 'lab.rProc', items: [{ text: 'lab02.equip' }, { list: ['lab02.s1', 'lab02.s2', 'lab02.s3', 'lab02.s4', 'lab02.s5', 'lab02.s6', 'lab02.s7', 'lab02.s8'] }] },
      { title: 'lab.rData', items: [{ table: t1, caption: 'lab02.t1' }, { table: t2, caption: 'lab02.t2' }, { table: t3, caption: 'lab02.t3' }] },
      { title: 'lab.rAnalysis', items: [
        { graph: g1, caption: 'lab02.g1', fitLines: false }, { lines: plateauLines, caption: 'lab02.plH' },
        { hist: h1, caption: 'lab02.hist1' }, { hist: h2, caption: 'lab02.hist2' },
        { ask: askA, caption: 'lab02.qaH' }, { ask: askB, caption: 'lab02.qbH' }] },
      { title: 'lab.rResult', items: [{ lines: resultLines }] },
      { title: 'lab.rCER', items: [{ ask: cer }] },
      { title: 'lab.rImprove', items: [{ ask: imp }] },
      { title: 'lab.rExtra', items: [{ ask: ext }] },
      { title: 'lab.rQuiz', items: [{ quiz: quiz }] }
    ]
  });

  // A new ID means new data: clear the readings, open the prediction again
  function startOver() {
    t1.clear(); t2.clear(); t3.clear(); h1.clear(); h2.clear(); pred.unlock();
  }
  ready = true;
  showTech();
  document.addEventListener('langchange', showTech);
})();
