/* ============================================================
   03.1.02 Physics 101, Lab 02: Free fall (y against t²).
   Built from the template lab (nuclear/lab-02/lab.js):
     1. PL.Identity       start with the student ID (D15) → seed
     2. PL.FreeFall       the physics (engine): g at Hail + release delay, from the seed
     3. PL.FreeFallPanel  the apparatus the student operates (D32: electromagnet + impact pad + timer)
     4. PL.Table / PL.Graph / PL.Uncertainty   the shared tools
     5. PL.Ask / PL.Quiz / PL.Report           answers, test yourself, report (D25)
   This file only wires them together.
   ⚠️ VERIFY: g at Hail (9.788 m/s²), the release delay range (3–9 ms) and the timer
   scatter (0.3 ms) are in js/engines/freefall.js and 03.1.02.
   ============================================================ */
(function () {
  'use strict';
  var LAB = 'p101lab02';
  var $ = function (id) { return document.getElementById(id); };
  var G_HAIL = PL.FreeFall.G_HAIL;
  var RES = 0.0001;                        // the timer shows 0.1 ms

  /* ---------- 1 + 2. Student ID → seed → this student's apparatus ---------- */
  var ff = null, ready = false;
  var engine = {                           // the panel talks to this; it always uses the current apparatus
    time: function (y, k) { return ff.time(y, k); },
    fallTime: function (y) { return ff.fallTime(y); },
    get g() { return ff.g; }
  };
  var who = PL.Identity($('start'), {
    labId: LAB,
    onStart: function (seed, restart) {
      ff = PL.FreeFall(PL.Rand(LAB + '|' + seed));
      if (ready && restart) startOver();
    }
  });

  /* ---------- Prediction first (it locks at the first drop) ---------- */
  var pred = PL.Ask($('pred'), { id: LAB + '-pred', lockable: true, items: [{ q: 'f02.p1' }, { q: 'f02.p2' }] });

  /* ---------- Part A: table and graph y against t̄² ---------- */
  function times(r) { return [r.t1, r.t2, r.t3].filter(PL.isNum); }
  var t1 = PL.Table($('t1'), {
    id: LAB + '-drops', minRows: 3,
    columns: [
      { key: 'y', label: 'f02.colY', unit: 'm', input: true, decimals: 3 },
      { key: 't1', label: 'f02.colT1', unit: 's', input: true, decimals: 4 },
      { key: 't2', label: 'f02.colT2', unit: 's', input: true, decimals: 4 },
      { key: 't3', label: 'f02.colT3', unit: 's', input: true, decimals: 4 },
      { key: 'tm', label: 'f02.colTm', unit: 's', compute: function (r) { return PL.stats(times(r)).mean; }, decimals: 4 },
      { key: 'ut', label: 'f02.colUt', unit: 's', compute: function (r) {
          var s = PL.stats(times(r)); return Math.max(PL.isNum(s.se) ? s.se : 0, RES);   // larger of SE and the timer's 0.1 ms
        }, sig: 1 },
      { key: 't2s', label: 'f02.colT2s', unit: 's²', compute: function (r) { return r.tm * r.tm; }, decimals: 5 },
      { key: 'ut2', label: 'f02.colUt2', unit: 's²', compute: function (r) { return 2 * r.tm * r.ut; }, sig: 1 },
      { key: 'sy', label: 'f02.colSy', unit: 'm½', compute: function (r) { return Math.sqrt(r.y); }, decimals: 4 }
    ],
    onChange: function (rows) { g1.update(rows); g2.update(rows); showDelay(); }
  });
  var g1 = PL.Graph($('g1'), {
    x: 't2s', ex: 'ut2', y: 'y', xLabel: 'f02.axT2', xUnit: 's²', yLabel: 'f02.axY', yUnit: 'm',
    slopeUnit: 'm/s²', fit: true, origin: false, triangle: true
  });
  var calcA = PL.Uncertainty($('calcA'), { tabs: ['formula', 'compare'], formula: '2*m', accepted: { v: G_HAIL, unit: 'm/s²' } });
  $('fillA').addEventListener('click', function () {
    var f = g1.result(), msg = $('fillAMsg');
    if (!f || f.n < 3) { msg.textContent = PL.t('f02.fillNeed'); return; }
    msg.textContent = '';
    calcA.set('formula', { formula: '2*m', vars: { m: { v: f.m, u: f.um } } });
    calcA.set('compare', { v: 2 * f.m, u: 2 * f.um, acc: G_HAIL, unit: 'm/s²' });
  });

  /* ---------- The apparatus: each drop goes into its height's row ---------- */
  var KEYS = ['y', 't1', 't2', 't3'];
  function addDrop(r) {
    var rows = t1.rows().map(function (x) {
      var raw = {}; KEYS.forEach(function (k) { raw[k] = PL.isNum(x[k]) ? x[k].toFixed(k === 'y' ? 3 : 4) : ''; }); return raw;
    });
    var row = rows.filter(function (x) {
      return Math.abs(PL.parse(x.y) - r.y) < 1e-6 && (x.t1 === '' || x.t2 === '' || x.t3 === '');
    })[0];
    if (!row) { row = { y: r.y.toFixed(3), t1: '', t2: '', t3: '' }; rows.push(row); }
    var slot = row.t1 === '' ? 't1' : row.t2 === '' ? 't2' : 't3';
    row[slot] = r.t.toFixed(4);
    rows.sort(function (a, b) { return PL.parse(a.y) - PL.parse(b.y); });
    t1.setRows(rows);
  }
  PL.FreeFallPanel($('fall'), {
    engine: engine, mode: 'timer',
    y: 0.20, ymin: 0.10, ymax: 1.50, ystep: 0.10,
    onReading: function (r) { pred.lock(); addDrop(r); }
  });

  /* ---------- Part B: t̄ against √y; the intercept is the release delay ----------
     Unweighted fit: with only 3 readings per height, s/√n is too unreliable to weight by. */
  var g2 = PL.Graph($('g2'), {
    x: 'sy', y: 'tm', xLabel: 'f02.axSy', xUnit: 'm½', yLabel: 'f02.axT', yUnit: 's',
    slopeUnit: 's/m½', fit: true, origin: false, triangle: true
  });
  function partB() {
    var f = g2.result();
    if (!f || f.n < 3) return null;
    var g = 2 / (f.m * f.m), ug = 4 * f.um / Math.pow(f.m, 3);
    return { f: f, g: g, ug: ug, d: f.c * 1000, ud: f.uc * 1000 };
  }
  function showDelay() {
    var box = $('delay'), b = partB();
    box.innerHTML = '';
    if (!b) return;
    [[PL.t('f02.delay'), 'δ = ' + PL.fmtU(b.d, b.ud) + ' ms'], [PL.t('f02.resB'), 'g = ' + PL.fmtU(b.g, b.ug) + ' m/s²']].forEach(function (l, i) {
      var p = PL.el('p', 'pl-res' + (i ? '' : ' pl-res-big')); p.appendChild(PL.el('span', 'pl-res-k', l[0]));
      p.appendChild(PL.el('span', 'pl-res-v ltr', l[1])); box.appendChild(p);
    });
  }
  var calcB = PL.Uncertainty($('calcB'), { tabs: ['formula', 'compare'], formula: '2/b^2', accepted: { v: G_HAIL, unit: 'm/s²' } });
  $('fillB').addEventListener('click', function () {
    var b = partB(), msg = $('fillBMsg');
    if (!b) { msg.textContent = PL.t('f02.fillNeed'); return; }
    msg.textContent = '';
    calcB.set('formula', { formula: '2/b^2', vars: { b: { v: b.f.m, u: b.f.um } } });
    calcB.set('compare', { v: b.g, u: b.ug, acc: G_HAIL, unit: 'm/s²' });
  });
  var rows0 = t1.rows(); g1.update(rows0); g2.update(rows0); showDelay();

  /* ---------- Written answers ---------- */
  var askA = PL.Ask($('askA'), { id: LAB + '-a', items: [{ q: 'f02.qa1' }, { q: 'f02.qa2' }, { q: 'f02.qa3' }] });
  var askB = PL.Ask($('askB'), { id: LAB + '-b', items: [{ q: 'f02.qb1' }, { q: 'f02.qb2' }, { q: 'f02.qb3' }] });
  var cer = PL.Ask($('cer'), { id: LAB + '-cer', items: [{ q: 'f02.c1', rows: 2 }, { q: 'f02.c2' }, { q: 'f02.c3' }, { q: 'f02.c4', rows: 2 }] });
  var imp = PL.Ask($('imp'), { id: LAB + '-imp', items: [{ q: 'f02.i1' }, { q: 'f02.i2' }] });
  var ext = PL.Ask($('ext'), { id: LAB + '-ext', items: [{ q: 'f02.e1' }, { q: 'f02.e2' }] });

  /* ---------- Test yourself and the report (D25 order) ---------- */
  var quiz = PL.Quiz($('quiz'), {
    questions: [1, 2, 3, 4, 5, 6].map(function (i, k) {
      return { q: 'f02.q' + i, opts: ['a', 'b', 'c'].map(function (x) { return 'f02.q' + i + x; }), right: [0, 1, 1, 0, 1, 0][k], exp: 'f02.q' + i + 'e' };
    })
  });

  function verdict(v, u) {
    var k = Math.abs(v - G_HAIL) / u;
    return PL.t(k <= 1 ? 'lab.uIn1' : k <= 2 ? 'lab.uIn2' : 'lab.uOut', { k: PL.iso(PL.fmt(k, 2)) }) + ' ' +
      PL.t('lab.uDiff', { d: PL.iso(PL.fmt(Math.abs(v - G_HAIL) / G_HAIL * 100, 2)) });
  }
  function resultLines() {
    var out = [], f = g1.result(), b = partB();
    out.push([PL.t('f02.resAcc'), G_HAIL.toFixed(3) + ' m/s²']);
    if (f && f.n >= 3) {
      out.push([PL.t('f02.resA'), 'g = 2m = ' + PL.fmtU(2 * f.m, 2 * f.um) + ' m/s²']);
      out.push([null, verdict(2 * f.m, 2 * f.um)]);
      out.push([PL.t('f02.resInt'), 'c = ' + PL.fmtU(f.c, f.uc) + ' m']);
    }
    if (b) {
      out.push([PL.t('f02.resDelay'), 'δ = ' + PL.fmtU(b.d, b.ud) + ' ms']);
      out.push([PL.t('f02.resB'), 'g = 2/b² = ' + PL.fmtU(b.g, b.ug) + ' m/s²']);
      out.push([null, verdict(b.g, b.ug)]);
    }
    return out;
  }

  PL.Report($('report'), {
    labId: LAB,
    title: 'f02.reportTitle',
    practice: function (exportId) { return who.practice(exportId); },
    sections: [
      { title: 'lab.rAim', items: [{ text: 'f02.aim' }] },
      { title: 'lab.rPred', items: [{ ask: pred, pred: true }] },
      { title: 'lab.rTheory', items: [{ text: 'f02.th1' }, { text: 'f02.th2' }, { text: 'f02.th3' }, { text: 'f02.th4' }] },
      { title: 'lab.rProc', items: [{ text: 'f02.equip' }, { list: ['f02.s1', 'f02.s2', 'f02.s3', 'f02.s4', 'f02.s5', 'f02.s6'] }] },
      { title: 'lab.rData', items: [{ table: t1, caption: 'f02.t1' }] },
      { title: 'lab.rAnalysis', items: [
        { graph: g1, caption: 'f02.g1' }, { graph: g2, caption: 'f02.g2' },
        { ask: askA, caption: 'f02.qaH' }, { ask: askB, caption: 'f02.qbH' }] },
      { title: 'lab.rResult', items: [{ lines: resultLines }] },
      { title: 'lab.rCER', items: [{ ask: cer }] },
      { title: 'lab.rImprove', items: [{ ask: imp }] },
      { title: 'lab.rExtra', items: [{ ask: ext }] },
      { title: 'lab.rQuiz', items: [{ quiz: quiz }] }
    ]
  });

  // A new ID means new data: clear the readings, open the prediction again
  function startOver() { t1.clear(); pred.unlock(); }
  ready = true;
  document.addEventListener('langchange', showDelay);
})();
