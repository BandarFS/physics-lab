/* ============================================================
   03.1.02 Physics 101, Lab 02: Free fall (y against t²).
   The clean lab template (D35–D39): the apparatus only measures;
   the STUDENT works out every number, and the page checks it.
     1. PL.Identity       start with the student ID (D15) → seed
     2. PL.FreeFall       the physics (engine): g + release delay, from the seed
     3. PL.FreeFallPanel  the apparatus (D32: electromagnet + impact pad + timer)
     4. PL.Table          raw times from the apparatus; mean and square typed by the student
     5. PL.Steps          derivations with «التالي» and «فهمت» (D36)
     6. PL.Graph own:true the student's own line (D39)
     7. PL.Check/PL.Done  answer boxes and the circle beside each question
     8. PL.Ask / PL.Quiz / PL.Report  written answers, test yourself (optional), report (D25)
   This file only wires them together.
   ⚠️ VERIFY: the release delay range (3–9 ms), the timer scatter (0.3 ms),
   and the 1 mm height uncertainty used for χ² (03.1.02).
   ============================================================ */
(function () {
  'use strict';
  var LAB = 'p101lab02', V = LAB + '-v2';   // v2: new page layout, starts with fresh saved data
  var $ = function (id) { return document.getElementById(id); };
  var G_ACC = PL.FreeFall.G_HAIL;          // 9.81 m/s² (D33)
  var RES = 0.0001, UY = 0.001;            // timer reads 0.1 ms; height read to 1 mm
  var OP = PL.Steps.op;

  /* ---------- 1 + 2. Student ID → seed → this student's apparatus ---------- */
  var ff = null, ready = false;
  var engine = {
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

  var pred = PL.Ask($('pred'), { id: LAB + '-pred', lockable: true, items: [{ q: 'f02.p1' }, { q: 'f02.p2' }] });

  /* ---------- Question 1: the table ---------- */
  function times(r) { return [r.t1, r.t2, r.t3].filter(PL.isNum); }
  function mean(r) { var t = times(r); return t.length === 3 ? (t[0] + t[1] + t[2]) / 3 : NaN; }
  var t1 = PL.Table($('t1'), {
    id: V + '-drops', noAdd: true,
    columns: [
      { key: 'y', label: 'f02.colY', unit: 'm', decimals: 3 },
      { key: 't1', label: 'f02.colT1', unit: 's', decimals: 4 },
      { key: 't2', label: 'f02.colT2', unit: 's', decimals: 4 },
      { key: 't3', label: 'f02.colT3', unit: 's', decimals: 4 },
      { key: 'tm', label: 'f02.colTm', unit: 's', input: true, decimals: 3,
        check: mean, tol: function () { return 0.0006; } },                 // 3 decimals: half a unit in the last place, and a little
      { key: 't2s', label: 'f02.colT2s', unit: 's²', input: true, decimals: 4,
        check: function (r) { var m = mean(r); return m * m; }, tol: function (w) { return Math.max(0.0002, w * 0.012); } }
    ],
    onChange: function () { refresh(); }
  });
  function fullRows() { return t1.rows().filter(function (r) { return times(r).length === 3; }); }
  function q1ok() { var f = fullRows(); return f.length >= 5 && f.length === t1.rows().length && t1.allChecked(); }

  /* ---------- The apparatus: each drop goes into its height's row ---------- */
  function addDrop(r) {
    var rows = t1.raw();
    var row = rows.filter(function (x) {
      return Math.abs(PL.parse(x.y) - r.y) < 1e-6 && (!x.t1 || !x.t2 || !x.t3);
    })[0];
    if (!row) { row = { y: r.y.toFixed(3), t1: '', t2: '', t3: '' }; rows.push(row); }
    var slot = !row.t1 ? 't1' : !row.t2 ? 't2' : 't3';
    row[slot] = r.t.toFixed(4);
    rows.sort(function (a, b) { return PL.parse(a.y) - PL.parse(b.y); });
    t1.setRows(rows);
  }
  PL.FreeFallPanel($('fall'), {
    engine: engine, mode: 'timer',
    y: 0.20, ymin: 0.10, ymax: 1.50, ystep: 0.10,
    onReading: function (r) { pred.lock(); addDrop(r); }
  });

  /* ---------- Question 2: derivation, own line, slope, g, unit ---------- */
  var der1 = PL.Steps($('der1'), {
    id: V + '-der1',
    steps: [
      { say: 'f02.d0', tex: 'y = \\tfrac{1}{2}\\, g\\, t^{2}' },
      { say: 'f02.d1', tex: OP('2\\times') + '\\, y = ' + OP('2\\times') + '\\, \\tfrac{1}{2}\\, g\\, t^{2}' },
      { say: 'f02.d2', tex: '2y = \\cancel{2}\\times\\cancel{\\tfrac{1}{2}}\\, g\\, t^{2} \\;\\Rightarrow\\; 2y = g\\, t^{2}' },
      { say: 'f02.d3', tex: '\\dfrac{2y}{' + OP('t^{2}') + '} = \\dfrac{g\\, \\cancel{t^{2}}}{\\cancel{' + OP('t^{2}') + '}} \\;\\Rightarrow\\; g = \\dfrac{2y}{t^{2}}' },
      { say: 'f02.d4', tex: '\\underbrace{y}_{Y} = \\underbrace{\\tfrac{g}{2}}_{\\text{slope}}\\; \\underbrace{t^{2}}_{X} \\qquad Y = m\\,X' },
      { say: 'f02.d5', tex: '\\text{slope} = \\tfrac{g}{2} \\;\\Rightarrow\\; \\boxed{g_{\\text{exp}} = 2 \\times \\text{slope}}' }
    ],
    onDone: function () { refresh(); }
  });
  function g1rows() { return t1.rows().map(function (r) { return { x: r.t2s, y: r.y }; }); }
  var g1 = PL.Graph($('g1'), {
    own: true, id: V + '-line1', x: 'x', y: 'y', xLabel: 'f02.axT2', xUnit: 's²', yLabel: 'f02.axY', yUnit: 'm',
    slopeUnit: 'm/s²', zero: true,
    onLine: function () { checkAll(); }
  });
  var cSl = PL.Check($('sl'), { id: V + '-sl', want: function () { var L = g1.result(); return L ? L.m : NaN; },
    tol: function (w) { return Math.abs(w) * 0.01; }, onChange: function () { checkAll(); } });
  var cSl2 = PL.Check($('sl2'), { id: V + '-sl2', want: function () { return cSl.value(); },
    tol: function (w) { return Math.abs(w) * 1e-6; }, onChange: function () { checkAll(); } });
  var cG = PL.Check($('gx'), { id: V + '-g', want: function () { return 2 * cSl2.value(); },
    tol: function (w) { return Math.max(0.02, Math.abs(w) * 0.003); }, onChange: function () { checkAll(); } });
  var cU = PL.Check($('un'), { id: V + '-unit', want: function () { return 'm/s²'; }, onChange: function () { checkAll(); } });
  function bestG() { var f = g1.bestFit(); return f ? 2 * f.m : NaN; }
  function q2ok() { return q1ok() && der1.done() && cSl.ok() && cSl2.ok() && cG.ok() && cU.ok(); }
  function fb(id, key, good, vals) {
    var p = $(id); p.textContent = key ? PL.t(key, vals) : ''; p.className = 'pl-fb' + (key ? (good ? ' is-ok' : ' is-wrong') : '');
    if (key && window.PL_math) PL_math.render(p);
  }
  function gs(v) { return PL.iso(v.toFixed(2) + ' m/s²'); }
  function q2feedback() {
    if (cSl.filled() && !cSl.ok()) return fb('fb2', 'f02.fbSlope');
    if (cSl2.filled() && !cSl2.ok()) return fb('fb2', 'f02.fbSame');
    if (cG.filled() && !cG.ok()) return fb('fb2', 'f02.fbG');
    if (cU.filled() && !cU.ok()) return fb('fb2', 'f02.fbUnit');
    if (q2ok()) {
      var g = cG.value(), bf = bestG();
      return fb('fb2', Math.abs(g - bf) / bf > 0.05 ? 'f02.fbFar' : 'f02.fbGood', true, { g: gs(g), bf: gs(bf) });
    }
    fb('fb2', null);
  }

  /* ---------- Question 3: percent error, with the student's own numbers ---------- */
  var cPm = PL.Check($('pm'), { id: V + '-pm', want: function () { return q2ok() ? cG.value() : NaN; },
    tol: function () { return 0.005; }, onChange: function () { checkAll(); } });
  var cPr = PL.Check($('pr'), { id: V + '-pr', want: function () { return cPm.ok() ? Math.abs(G_ACC - cPm.value()) / G_ACC * 100 : NaN; },
    tol: function () { return 0.06; }, onChange: function () { checkAll(); } });
  function q3ok() { return q2ok() && cPm.ok() && cPr.ok(); }
  function q3feedback() {
    if (cPm.filled() && !cPm.ok()) return fb('fb3', q2ok() ? 'f02.fbPm' : 'f02.fbPmNeed');
    if (cPr.filled() && !cPr.ok()) return fb('fb3', 'f02.fbPr');
    if (q3ok()) {
      var p = cPr.value();
      var near = Math.abs(cG.value() - bestG()) / bestG() < 0.03;   // the line is fine: what is left is the hidden delay
      return fb('fb3', 'f02.fbPrOk', true, { p: PL.iso(PL.fmt(p, 3) + '%'), more: PL.t(p < 2 ? 'f02.fbPrSmall' : near ? 'f02.fbPrSys' : 'f02.fbPrBig') });
    }
    fb('fb3', null);
  }

  /* ---------- Question 4: conclusion ---------- */
  var cer = PL.Ask($('cer'), { id: V + '-cer', items: [{ q: 'f02.c1' }, { q: 'f02.c2' }, { q: 'f02.c3', rows: 2 }] });
  $('cer').addEventListener('input', function () { checkAll(); });
  function q4ok() { return cer.items().every(function (x) { return x.a.length >= 10; }); }

  /* ---------- Test yourself: optional, no circle, does not hold back the report ---------- */
  var quiz = PL.Quiz($('quiz'), {
    questions: [1, 2, 3].map(function (i, k) {
      return { q: 'f02.k' + i, opts: ['a', 'b', 'c'].map(function (x) { return 'f02.k' + i + x; }), right: [1, 0, 2][k], exp: 'f02.k' + i + 'e' };
    })
  });

  /* ---------- Advanced: release delay δ from t̄ against √y ---------- */
  PL.Steps($('der2'), {
    id: V + '-der2',
    steps: [
      { say: 'f02.e0', tex: 't = \\sqrt{\\dfrac{2y}{g}} + \\delta' },
      { say: 'f02.e1', tex: 't = \\sqrt{\\dfrac{2}{g}}\\; \\sqrt{y} + \\delta' },
      { say: 'f02.e2', tex: '\\underbrace{t}_{Y} = \\underbrace{\\sqrt{2/g}}_{b}\\; \\underbrace{\\sqrt{y}}_{X} + \\underbrace{\\delta}_{\\text{intercept}}' },
      { say: 'f02.e3', tex: '\\delta = \\text{intercept}, \\qquad g = \\dfrac{2}{b^{2}}' }
    ]
  });
  var g2 = PL.Graph($('g2'), {
    own: true, id: V + '-line2', x: 'x', y: 'y', xLabel: 'f02.axSy', xUnit: 'm½', yLabel: 'f02.axT', yUnit: 's',
    slopeUnit: 's/m½', zero: true,
    onLine: function () { checkAll(); }
  });
  var cD = PL.Check($('dd'), { id: V + '-d', want: function () { var L = g2.result(); return L ? L.c * 1000 : NaN; },
    tol: function (w) { return Math.max(0.05, Math.abs(w) * 0.03); }, onChange: function () { checkAll(); } });
  var cB = PL.Check($('bb'), { id: V + '-b', want: function () { var L = g2.result(); return L ? L.m : NaN; },
    tol: function (w) { return Math.abs(w) * 0.01; }, onChange: function () { checkAll(); } });
  var cGB = PL.Check($('gb'), { id: V + '-gb', want: function () { var b = cB.value(); return 2 / (b * b); },
    tol: function (w) { return Math.max(0.02, Math.abs(w) * 0.003); }, onChange: function () { checkAll(); } });
  function advOk() { return cD.ok() && cB.ok() && cGB.ok(); }
  function dFeedback() {
    if (cB.filled() && !cB.ok()) return fb('fbD', 'f02.fbB');
    if (cD.filled() && !cD.ok()) return fb('fbD', 'f02.fbD');
    if (cGB.filled() && !cGB.ok()) return fb('fbD', 'f02.fbGB');
    if (advOk()) {
      if (cD.value() < 0) return fb('fbD', 'f02.fbDNeg');
      return fb('fbD', 'f02.fbDOk', true, { d: PL.iso(PL.fmt(cD.value(), 3) + ' ms'), g: gs(cGB.value()) });
    }
    fb('fbD', null);
  }

  /* ---------- Advanced: χ² of the student's line in Graph 1 ---------- */
  function chiRows(L) {
    return t1.rows().map(function (r) {
      var t = times(r), s = PL.stats(t), ut = Math.max(PL.isNum(s.se) ? s.se : 0, RES);
      var u2 = 2 * r.tm * ut, sig = Math.sqrt(UY * UY + Math.pow(L.m * u2, 2)), yl = L.c + L.m * r.t2s;
      return { x: r.t2s, y: r.y, yl: yl, sig: sig, term: Math.pow((r.y - yl) / sig, 2) };
    });
  }
  function chiOf(L) { return chiRows(L).reduce(function (a, r) { return a + r.term; }, 0); }
  var termBox = PL.el('input', 'pl-box'); termBox.setAttribute('aria-label', 'term 1');
  function shown(r) { return { yl: +PL.fmt(r.yl, 5), sig: +PL.fmt(r.sig, 3) }; }   // the student works from the numbers on screen
  var cT = PL.Check(termBox, { id: V + '-term1', want: function () {
      var L = g1.result(); if (!L) return NaN; var r = chiRows(L)[0], s = shown(r); return Math.pow((r.y - s.yl) / s.sig, 2); },
    tol: function (w) { return Math.max(0.05, Math.abs(w) * 0.05); }, onChange: function () { chiShow(); } });
  function chiTable() {
    var L = g1.result(), T = $('chiT'); T.innerHTML = '';
    if (!L) return;
    var head = PL.el('tr');
    ['t̄² (s²)', 'y (m)', PL.t('f02.cColYl') + ' (m)', 'σ (m)', PL.t('f02.cColTerm')].forEach(function (h) { head.appendChild(PL.el('th', null, h)); });
    var th = PL.el('thead'); th.appendChild(head); T.appendChild(th);
    var tb = PL.el('tbody');
    chiRows(L).forEach(function (r, i) {
      var tr = PL.el('tr');
      [PL.fmt(r.x, 4), r.y.toFixed(3), PL.fmt(r.yl, 5), PL.fmt(r.sig, 3)].forEach(function (v) { var td = PL.el('td', 'is-calc'); td.appendChild(PL.el('span', 'ltr', v)); tr.appendChild(td); });
      var last = PL.el('td');
      if (i === 0) last.appendChild(termBox); else { last.className = 'is-calc'; last.appendChild(PL.el('span', 'ltr', PL.fmt(r.term, 3))); }
      tr.appendChild(last); tb.appendChild(tr);
    });
    T.appendChild(tb); cT.test(); chiShow();
  }
  function chiShow() {
    var L = g1.result(), f = g1.bestFit(), p = $('fbC');
    if (!L || !cT.ok()) { p.textContent = PL.t('f02.cWait'); p.className = 'pl-fb'; return; }
    var c = chiOf(L), n = t1.rows().length, d = n - 2, b = f ? chiOf(f) : NaN;
    p.textContent = '';
    p.appendChild(document.createTextNode(PL.t('f02.cSum', { c: PL.iso(PL.fmt(c, 3)), d: PL.iso(String(d)), b: PL.iso(PL.fmt(b, 3)) })));
    p.appendChild(document.createElement('br'));
    var good = c <= 2 * Math.max(d, 1), best = !good && c <= b * 1.2 + 0.5;
    p.appendChild(document.createTextNode(PL.t(good ? 'f02.cGood' : best ? 'f02.cCurve' : 'f02.cBad')));
    p.className = 'pl-fb ' + (good || best ? 'is-ok' : 'is-wrong');
  }
  var askB = PL.Ask($('askB'), { id: V + '-b', items: [{ q: 'f02.qb1' }, { q: 'f02.qb2' }] });

  /* ---------- Opening steps in order, circles, report ---------- */
  function checkAll() {
    [cSl, cSl2, cG, cU, cPm, cPr, cD, cB, cGB, cT].forEach(function (c) { c.test(); });
    q2feedback(); q3feedback(); dFeedback();
    var d1 = q1ok(), d2 = q2ok(), d3 = q3ok(), d4 = q4ok();
    PL.Done('q1', d1); PL.Done('q2', d2); PL.Done('q3', d3); PL.Done('q4', d4);
    $('q1Msg').hidden = d1;
    $('q4Msg').hidden = d4;
    var open2 = d1 && der1.done();
    $('q2b').hidden = !open2;
    $('q2Lock').hidden = open2;
    $('q2Lock').textContent = PL.t(d1 ? 'f02.q2Lock2' : 'f02.q2Lock1');
    $('dBox').hidden = !d2; $('dLock').hidden = d2;
    $('cBox').hidden = !d2; $('cLock').hidden = d2;
    if (d2) chiTable();
    var all = d1 && d2 && d3 && d4;
    $('report').hidden = !all; $('repLock').hidden = all;
  }
  function refresh() {
    var rows = t1.rows();
    g1.update(g1rows());
    g2.update(rows.map(function (r) { return { x: Math.sqrt(r.y), y: r.tm }; }));
    checkAll();
  }

  /* ---------- The report (D25 order) ---------- */
  function resultLines() {
    var out = [[PL.t('f02.resAcc'), G_ACC.toFixed(2) + ' m/s²']], L = g1.result();
    if (q2ok() && L) {
      out.push([PL.t('f02.resOwn'), 'm = ' + PL.fmt(L.m, 4) + ' m/s²']);
      out.push([PL.t('f02.resG'), 'g = 2m = ' + cG.value().toFixed(2) + ' ' + cU.value()]);
      out.push([PL.t('f02.resBest'), 'g = ' + bestG().toFixed(2) + ' m/s²']);
    }
    if (q3ok()) out.push([PL.t('f02.resPd'), PL.fmt(cPr.value(), 3) + ' %']);
    if (advOk()) {
      out.push([PL.t('f02.resDelay'), 'δ = ' + PL.fmt(cD.value(), 3) + ' ms']);
      out.push([PL.t('f02.resGB'), 'g = 2/b² = ' + cGB.value().toFixed(2) + ' m/s²']);
    }
    if (q2ok() && L && cT.ok()) out.push([PL.t('f02.resChi'), 'χ² = ' + PL.fmt(chiOf(L), 3) + '  (n − 2 = ' + (t1.rows().length - 2) + ')']);
    return out;
  }
  PL.Report($('report'), {
    labId: LAB,
    title: 'f02.reportTitle',
    practice: function (exportId) { return who.practice(exportId); },
    sections: [
      { title: 'lab.rAim', items: [{ text: 'f02.goal' }] },
      { title: 'lab.rPred', items: [{ ask: pred, pred: true }] },
      { title: 'lab.rTheory', items: [{ text: 'f02.rTh' }] },
      { title: 'lab.rProc', items: [{ text: 'f02.equip' }, { list: ['f02.s1', 'f02.s2', 'f02.s3'] }] },
      { title: 'lab.rData', items: [{ table: t1, caption: 'f02.t1' }] },
      { title: 'lab.rAnalysis', items: [
        { graph: g1, caption: 'f02.g1', fitLines: false },
        { graph: g2, caption: 'f02.g2', fitLines: false },
        { ask: askB, caption: 'f02.advH' }] },
      { title: 'lab.rResult', items: [{ lines: resultLines }] },
      { title: 'lab.rCER', items: [{ ask: cer }] },
      { title: 'lab.rQuiz', items: [{ quiz: quiz }] }
    ]
  });

  // A new ID means new data: clear the readings and every answer box, open the prediction again
  function startOver() {
    t1.clear(); pred.unlock(); g1.resetLine(); g2.resetLine();
    [cSl, cSl2, cG, cU, cPm, cPr, cD, cB, cGB, cT].forEach(function (c) { c.clear(); });
    checkAll();
  }
  ready = true;
  refresh();
  document.addEventListener('langchange', function () { setTimeout(checkAll, 0); });
})();
