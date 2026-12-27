/* ============================================================
   03.1.02 Physics 101, Lab 02: Free fall (y against t²).
   The clean lab template (D35–D39): the apparatus only measures;
   the STUDENT works out every number, and the page checks it.
     1. PL.Identity       start with the student ID (D15) → seed
     2. PL.FreeFall       the physics (engine): g + release delay, from the seed
     3. PL.FreeFallPanel  the apparatus (D32: electromagnet + impact pad + timer)
     4. PL.Table          raw times from the apparatus and the mean (t1), then the corrected time and its square (t2)
     5. PL.Steps          derivations with «التالي» and «فهمت» (D36)
     6. PL.Graph own:true the student's own line (D39)
     7. PL.Check/PL.Done  answer boxes and the circle beside each question
     8. PL.Well           the well and the stopwatch (question 7)
     9. PL.Ask / PL.Quiz / PL.Report  written answers, test yourself (optional), report (D60),
        without and with the advanced part
   The release delay δ is subtracted BEFORE the graph (question 2, 2026-12-27): it is a zero
   error of the timer, and without it g misses 9.81 for almost every student (03.1.02).
   This file only wires them together.
   ⚠️ VERIFY: the release delay range (3–9 ms), the timer scatter (0.3 ms),
   and the 1 mm height uncertainty used for χ² (03.1.02).
   ============================================================ */
(function () {
  'use strict';
  var LAB = 'p101lab02', V = LAB + '-v3';   // v3: the timer is corrected first, starts with fresh saved data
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
  var well = PL.Well($('well'), { id: V, onDone: function () { checkAll(); } });
  PL.Redo($('redo'), { labId: LAB });
  var who = PL.Identity($('start'), {
    labId: LAB,
    onStart: function (seed, restart) {
      ff = PL.FreeFall(PL.Rand(LAB + '|' + seed));
      well.setTime(+PL.Rand(LAB + '|well|' + seed).range(1.40, 2.30).toFixed(2));   // 9.6 to 25.9 m
      if (ready && restart) startOver();
    }
  });

  var pred = PL.Ask($('pred'), { id: LAB + '-pred', lockable: true, items: [{ q: 'f02.p1' }, { q: 'f02.p2' }] });

  /* ---------- Question 1: the table ---------- */
  function times(r) { return [r.t1, r.t2, r.t3].filter(PL.isNum); }
  function mean(r) { var t = times(r); return t.length === 3 ? (t[0] + t[1] + t[2]) / 3 : NaN; }
  var t1 = PL.Table($('t1'), {
    id: V + '-drops', noAdd: true,
    onRedo: function (key, row) { fall.setY(PL.parse(row.y)); PL.Redo.back($('fall')); },   // one drop again
    columns: [
      { key: 'y', label: 'f02.colY', unit: 'm', decimals: 3 },
      { key: 't1', label: 'f02.colT1', unit: 's', decimals: 4, redo: true },
      { key: 't2', label: 'f02.colT2', unit: 's', decimals: 4, redo: true },
      { key: 't3', label: 'f02.colT3', unit: 's', decimals: 4, redo: true },
      { key: 'tm', label: 'f02.colTm', unit: 's', input: true, decimals: 4,
        check: mean, tol: function () { return 0.00011; } }                 // 4 decimals, as the timer reads
    ],
    onChange: function () { refresh(); }
  });
  function fullRows() { return t1.rows().filter(function (r) { return times(r).length === 3; }); }
  function q1ok() { var f = fullRows(); return f.length >= 5 && f.length === t1.rows().length && t1.allChecked() && !!at(Y1) && !!at(Y2); }

  /* ---------- Question 2: the timer's own zero error, the release delay δ ----------
     Four times the height takes twice the time, so  δ = 2 t̄(20 cm) − t̄(80 cm).
     Three drops per height give δ to about 0.4 ms. */
  var Y1 = 0.20, Y2 = 0.80;
  function at(y) { return t1.rows().filter(function (r) { return Math.abs(r.y - y) < 1e-6; })[0]; }
  var derD = PL.Steps($('derD'), {
    id: V + '-derD',
    steps: [
      { say: 'f02.z0', tex: '\\bar{t}_{20} = T + \\delta' },
      { say: 'f02.z1', tex: '\\bar{t}_{80} = 2T + \\delta' },
      { say: 'f02.z2', tex: '\\begin{gathered} ' + OP('2') + '\\,\\bar{t}_{20} ' + OP('-') + ' \\bar{t}_{80} \\\\ = \\cancel{2T} + 2\\delta - \\cancel{2T} - \\delta \\\\ = \\delta \\end{gathered}' },
      { say: 'f02.z3', tex: '\\boxed{\\delta = 2\\,\\bar{t}_{20} - \\bar{t}_{80}}' }
    ],
    onDone: function () { refresh(); }
  });
  var cD0 = PL.Check($('d0'), { id: V + '-d0', want: function () { return q1ok() ? 2 * at(Y1).tm - at(Y2).tm : NaN; },
    tol: function () { return 0.00011; }, onChange: function () { refresh(); } });
  function dOk() { return q1ok() && derD.done() && cD0.ok(); }
  var t2 = PL.Table($('t2'), {
    id: V + '-corrected', noAdd: true, noDel: true,
    columns: [
      { key: 'y', label: 'f02.colY', unit: 'm', decimals: 3 },
      { key: 'tm', label: 'f02.colTm', unit: 's', decimals: 4 },
      { key: 't', label: 'f02.colTc', unit: 's', decimals: 4, compute: function (r) { return r.tm - cD0.value(); } },
      { key: 't2s', label: 'f02.colT2s', unit: 's²', input: true, decimals: 4,
        check: function (r) { return r.t * r.t; }, tol: function () { return 0.00016; } }
    ],
    onChange: function () { if (ready) refresh(); }
  });
  // Table 2 follows Table 1 and δ; the squares the student typed stay beside their heights
  var made = '';
  function follow() {
    if (!dOk()) return;
    var rows = t1.raw(), sig = cD0.value() + '|' + rows.map(function (r) { return r.y + ':' + r.tm; }).join('|');
    if (sig === made && t2.raw().length === rows.length) return;
    made = sig;
    var old = {}; t2.raw().forEach(function (r) { old[r.y] = r.t2s; });
    t2.setRows(rows.map(function (r) { return { y: r.y, tm: r.tm, t2s: old[r.y] || '' }; }));
  }
  function qdok() { return dOk() && t2.allChecked(); }
  function dFeedback0() {
    if (cD0.filled() && !cD0.ok()) return fb('fb0', 'f02.fbD0');
    fb('fb0', dOk() ? 'f02.fbD0Ok' : null, true, { d: ms(cD0.value() * 1000) });
  }
  function ms(v) { return PL.iso(v.toFixed(1) + ' ms'); }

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
  var fall = PL.FreeFallPanel($('fall'), {
    engine: engine, mode: 'timer',
    y: 0.20, ymin: 0.10, ymax: 1.50, ystep: 0.10,
    onReading: function (r) { pred.lock(); addDrop(r); }
  });

  /* ---------- Question 3: the student's own line. Question 4: derivation, slope, g, unit ---------- */
  var der1 = PL.Steps($('der1'), {
    id: V + '-der1',
    steps: [
      { say: 'f02.d0', tex: 'y = \\tfrac{1}{2}\\, g\\, t^{2}' },
      { say: 'f02.d1', tex: '\\begin{aligned} Y &= m\\,X + b \\\\ y &= \\left(\\tfrac{1}{2}\\, g\\right) t^{2} + 0 \\end{aligned}' },
      { say: 'f02.d2', tex: '\\begin{aligned} Y &= y & \\qquad X &= t^{2} \\\\ ' + OP('m') + ' &' + OP('= \\tfrac{1}{2}\\, g') + ' & b &= 0 \\end{aligned}' },
      { say: 'f02.d3', tex: '\\text{slope} = m = \\tfrac{1}{2}\\, g \\;\\Rightarrow\\; \\boxed{g_{\\text{exp}} = 2 \\times \\text{slope}}' }
    ],
    onDone: function () { refresh(); }
  });
  function g1rows() { return t2.rows().map(function (r) { return { x: r.t2s, y: r.y }; }); }
  var g1 = PL.Graph($('g1'), {
    own: true, id: V + '-line1', x: 'x', y: 'y', xLabel: 'f02.axT2', xUnit: 's²', yLabel: 'f02.axY', yUnit: 'm',
    slopeUnit: 'm/s²', zero: true,
    onLine: function () { checkAll(); }
  });
  var cSl = PL.Check($('sl'), { id: V + '-sl', want: function () { var L = g1.result(); return L ? L.m : NaN; },
    tol: function (w) { return Math.abs(w) * 0.003; }, onChange: function () { checkAll(); } });
  var cSl2 = PL.Check($('sl2'), { id: V + '-sl2', want: function () { return cSl.value(); },
    tol: function (w) { return Math.abs(w) * 1e-6; }, onChange: function () { checkAll(); } });
  var cG = PL.Check($('gx'), { id: V + '-g', want: function () { return 2 * cSl2.value(); },
    tol: function (w) { return Math.max(0.02, Math.abs(w) * 0.003); }, onChange: function () { checkAll(); } });
  var cU = PL.Check($('un'), { id: V + '-unit', want: function () { return 'm/s²'; }, onChange: function () { checkAll(); } });
  function bestG() { var f = g1.bestFit(); return f ? 2 * f.m : NaN; }
  // The line is good when its slope is within 5% of the best fit and it passes through the middle of the points
  function q2ok() {
    var L = g1.result(), f = g1.bestFit(), P = g1rows();
    if (!qdok() || !L || !f) return false;
    var mx = P.reduce(function (a, p) { return a + p.x; }, 0) / P.length;
    return Math.abs(L.m - f.m) <= 0.05 * f.m && Math.abs(L.at(mx) - f.at(mx)) <= 0.04 * f.at(mx);
  }
  function q3ok() { return q2ok() && der1.done() && cSl.ok() && cSl2.ok() && cG.ok() && cU.ok(); }
  // Uncertainty of g, worked out by the page: how far the STUDENT's line could tilt before it leaves
  // the points, u(m) = (largest distance of a point from the line) ÷ (half the range of t²), then u(g) = 2 u(m).
  // The least-squares formula used before is right for the best-fit line only; for a line drawn by hand it
  // came out about half as large as the real error (simulated, 03.1.02). Never below 0.02: δ itself is known to 0.4 ms.
  function gU() {
    var L = g1.result(), P = g1rows(); if (!L || P.length < 3) return NaN;
    var xs = P.map(function (p) { return p.x; }), half = (Math.max.apply(null, xs) - Math.min.apply(null, xs)) / 2;
    return Math.max(0.02, 2 * Math.max.apply(null, P.map(function (p) { return Math.abs(p.y - L.at(p.x)); })) / half);
  }
  // g from the same points when δ is NOT subtracted (best-fit line), to show what the correction did
  function rawG() { var f = PL.fit(t1.rows().map(function (r) { return { x: r.tm * r.tm, y: r.y }; })); return f ? 2 * f.m : NaN; }
  function rawText() { return PL.iso('g = ' + rawG().toFixed(2) + ' m/s²'); }
  function fb(id, key, good, vals) {
    var p = $(id); p.textContent = key ? PL.t(key, vals) : ''; p.className = 'pl-fb' + (key ? (good ? ' is-ok' : ' is-wrong') : '');
    if (key && window.PL_math) PL_math.render(p);
  }
  function gs(v) { return PL.iso(v.toFixed(2) + ' m/s²'); }
  function q2feedback() {
    var L = g1.result(), f = g1.bestFit();
    if (!qdok() || !L || !f) return fb('fb1', null);
    fb('fb1', q2ok() ? 'f02.fbLineOk' : 'f02.fbLine', q2ok());
  }
  function q3feedback() {
    if (cSl.filled() && !cSl.ok()) return fb('fb2', 'f02.fbSlope');
    if (cSl2.filled() && !cSl2.ok()) return fb('fb2', 'f02.fbSame');
    if (cG.filled() && !cG.ok()) return fb('fb2', 'f02.fbG');
    if (cU.filled() && !cU.ok()) return fb('fb2', 'f02.fbUnit');
    if (q3ok()) return fb('fb2', 'f02.fbGood', true, { g: gs(cG.value()), bf: gs(bestG()) });
    fb('fb2', null);
  }

  /* ---------- Question 5: percent error, with the student's own numbers ---------- */
  var cPm = PL.Check($('pm'), { id: V + '-pm', want: function () { return q3ok() ? cG.value() : NaN; },
    tol: function () { return 0.005; }, onChange: function () { checkAll(); } });
  var cPr = PL.Check($('pr'), { id: V + '-pr', want: function () { return cPm.ok() ? Math.abs(G_ACC - cPm.value()) / G_ACC * 100 : NaN; },
    tol: function () { return 0.06; }, onChange: function () { checkAll(); } });
  function q4ok() { return q3ok() && cPm.ok() && cPr.ok(); }
  function q4feedback() {
    if (cPm.filled() && !cPm.ok()) return fb('fb3', q3ok() ? 'f02.fbPm' : 'f02.fbPmNeed');
    if (cPr.filled() && !cPr.ok()) return fb('fb3', 'f02.fbPr');
    if (q4ok()) {
      var p = cPr.value();
      return fb('fb3', 'f02.fbPrOk', true, { p: PL.iso(PL.fmt(p, 3) + '%'), more: PL.t(p < 2 ? 'f02.fbPrSmall' : 'f02.fbPrBig') });
    }
    fb('fb3', null);
  }

  /* ---------- Question 6: discussion. Question 8: conclusion ---------- */
  function wrote(ask) { return ask.items().every(function (x) { return x.a.length >= 10; }); }
  var disc = PL.Ask($('disc'), { id: V + '-disc', items: [{ q: 'f02.w1' }, { q: 'f02.w2' }] });
  var conc = PL.Ask($('conc'), { id: V + '-conc', items: [{ q: 'f02.w3', rows: 4 }] });
  $('disc').addEventListener('input', function () { checkAll(); });
  $('conc').addEventListener('input', function () { checkAll(); });
  function q5ok() { return q3ok() && wrote(disc); }
  function q7ok() { return wrote(conc); }
  function showU() {
    var on = q3ok(); $('uBox').hidden = !on; $('uLock').hidden = on;
    if (!on) return;
    var g = cG.value(), u = +gU().toFixed(2);
    $('uVal').textContent = 'g = ' + g.toFixed(2) + ' ± ' + u.toFixed(2) + ' m/s²';
    $('uRange').textContent = PL.t('f02.uRange', { a: PL.iso((g - u).toFixed(2)), b: PL.iso((g + u).toFixed(2) + ' m/s²') });
    $('rawG').textContent = PL.t('f02.rawG', { g: rawText() });
  }

  /* ---------- Question 7: applications: fall time from 90 cm, depth of a well ---------- */
  var Y_FALL = 0.90;
  var cFt = PL.Check($('ft'), { id: V + '-ft', want: function () { return Math.sqrt(2 * Y_FALL / G_ACC); },
    tol: function () { return 0.006; }, onChange: function () { checkAll(); } });
  var cWd = PL.Check($('wd'), { id: V + '-wd', want: function () { var t = well.time(); return 0.5 * G_ACC * t * t; },
    tol: function (w) { return w * 0.012; }, onChange: function () { checkAll(); } });
  // No formula beside the boxes: two tries, then the steps, then a new try (Bandar 2026-12-25)
  var LAW = 'y = \\tfrac{1}{2}\\,g\\,t^{2}';
  function wellT() { return well.time().toFixed(2); }
  var coachT = PL.Coach($('ftSteps'), { id: V + '-ft', input: $('ft'), box: cFt, onChange: function () { checkAll(); }, steps: function () {
    return [
      { say: 'f02.h0', tex: LAW },
      { say: 'f02.h1a', tex: OP('2 \\times') + ' y = ' + OP('\\cancel{2} \\times') + ' \\tfrac{1}{\\cancel{2}}\\,g\\,t^{2} \\;\\Rightarrow\\; 2y = g\\,t^{2}' },
      { say: 'f02.h2', tex: '\\dfrac{2y}{' + OP('g') + '} = \\dfrac{\\cancel{g}\\,t^{2}}{' + OP('\\cancel{g}') + '} \\;\\Rightarrow\\; t^{2} = \\dfrac{2y}{g}' },
      { say: 'f02.h3', tex: '\\boxed{t = \\sqrt{\\dfrac{2y}{g}}}' },
      { say: 'f02.h4', tex: 'y = 0.90\\ \\mathrm{m} \\;\\Rightarrow\\; t = \\sqrt{\\dfrac{2 \\times 0.90}{9.81}} = \\;?' }
    ];
  } });
  var coachY = PL.Coach($('wdSteps'), { id: V + '-wd', input: $('wd'), box: cWd, onChange: function () { checkAll(); },
    ready: function () { return PL.isNum(well.time()); }, steps: function () {
      return [
        { say: 'f02.h0', tex: LAW },
        { say: 'f02.wd1', tex: 'g = 9.81\\ \\mathrm{m/s^2}, \\qquad t = ' + wellT() + '\\ \\mathrm{s}' },
        { say: 'f02.wd2', tex: 'y = \\tfrac{1}{2} \\times 9.81 \\times (' + wellT() + ')^{2} = \\;?' }
      ];
    } });
  function hint(id, coach, first) { fb(id, coach.say(first), false); }
  function q6ok() { return cFt.ok() && cWd.ok(); }
  function q6feedback() {
    coachT.update(); coachY.update();
    if (cFt.ok()) fb('fbT', 'f02.fbFtOk', true); else if (cFt.filled()) hint('fbT', coachT, 'f02.fbFt'); else fb('fbT', null);
    if (cWd.ok()) fb('fbW', 'f02.fbWdOk', true);
    else if (!cWd.filled()) fb('fbW', null);
    else if (!PL.isNum(well.time())) fb('fbW', 'f02.fbWdNeed');
    else hint('fbW', coachY, 'f02.fbWd');
  }

  /* ---------- Test yourself: optional, no circle, does not hold back the report ---------- */
  var quiz = PL.Quiz($('quiz'), {
    questions: [1, 2, 3].map(function (i, k) {
      return { q: 'f02.k' + i, opts: ['a', 'b', 'c'].map(function (x) { return 'f02.k' + i + x; }), right: [1, 0, 2][k], exp: 'f02.k' + i + 'e' };
    })
  });

  /* ---------- Advanced: uncertainty of g from the uncertainty of the slope ---------- */
  function uM() { return +(gU() / 2).toFixed(4); }               // as shown on the page
  var cUg = PL.Check($('ugx'), { id: V + '-ug', want: function () { return q3ok() ? 2 * uM() : NaN; },
    tol: function (w) { return w * 0.03; }, onChange: function () { checkAll(); } });
  function uFeedback() {
    if (!cUg.filled()) return fb('fbU', null);
    fb('fbU', cUg.ok() ? 'f02.fbUgOk' : 'f02.fbUg', cUg.ok(), { r: PL.iso('± ' + gU().toFixed(2) + ' m/s²') });
  }

  /* ---------- Advanced: the release delay again, from t̄ against √y (uncorrected times, all the points) ---------- */
  PL.Steps($('der2'), {
    id: V + '-der2',
    steps: [
      { say: 'f02.e0', tex: 't = \\sqrt{\\dfrac{2y}{g}} + \\delta' },
      { say: 'f02.e1', tex: 't = \\sqrt{\\dfrac{2}{g}}\\; \\sqrt{y} + \\delta' },
      { say: 'f02.e2', tex: '\\underbrace{t}_{Y} = \\underbrace{\\sqrt{2/g}}_{m}\\; \\underbrace{\\sqrt{y}}_{X} + \\underbrace{\\delta}_{\\text{intercept}}' },
      { say: 'f02.e3', tex: '\\delta = \\text{intercept}, \\qquad g = \\dfrac{2}{m^{2}}' }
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
      return fb('fbD', 'f02.fbDOk', true, { d: ms(cD.value()), e: ms(cD0.value() * 1000), g: gs(cGB.value()) });
    }
    fb('fbD', null);
  }

  /* ---------- Advanced: χ² of the student's line in Graph 1 ---------- */
  function chiRows(L) {
    var sq = t2.rows();                                            // same heights, same order as Table 1
    return t1.rows().map(function (r, i) {
      var t = times(r), s = PL.stats(t), ut = Math.max(PL.isNum(s.se) ? s.se : 0, RES);
      var x = sq[i].t2s, u2 = 2 * sq[i].t * ut, sig = Math.sqrt(UY * UY + Math.pow(L.m * u2, 2)), yl = L.c + L.m * x;
      return { x: x, y: r.y, yl: yl, sig: sig, term: Math.pow((r.y - yl) / sig, 2) };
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
    ['t² (s²)', 'y (m)', PL.t('f02.cColYl') + ' (m)', 'σ (m)', PL.t('f02.cColTerm')].forEach(function (h) { head.appendChild(PL.el('th', null, h)); });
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
    [cD0, cSl, cSl2, cG, cU, cPm, cPr, cFt, cWd, cUg, cD, cB, cGB, cT].forEach(function (c) { c.test(); });
    dFeedback0(); q2feedback(); q3feedback(); q4feedback(); q6feedback(); uFeedback(); dFeedback(); showU();
    var ok = [q1ok(), q2ok(), q3ok(), q4ok(), q5ok(), q6ok(), q7ok()];
    ok.forEach(function (d, i) { PL.Done('q' + (i + 1), d); });
    var d2 = qdok(), open = ok[0] && derD.done(); PL.Done('qd', d2);   // question 2 on the page
    $('q1Msg').hidden = ok[0];
    $('qdb').hidden = !open; $('qdLock').hidden = open; $('qdT').hidden = !dOk();
    $('qdLock').textContent = PL.t(ok[0] ? 'f02.qdLock2' : 'f02.qdLock1');
    if (ok[0]) $('dM').textContent = 'δ = 2 × ' + at(Y1).tm.toFixed(4) + ' − ' + at(Y2).tm.toFixed(4) + ' =';
    $('q2b').hidden = !d2; $('q2Lock').hidden = d2;
    $('q3b').hidden = !(ok[1] && der1.done()); $('q3Lock').hidden = !$('q3b').hidden;
    $('q3Lock').textContent = PL.t(ok[1] ? 'f02.q3Lock2' : 'f02.q3Lock1');
    $('q5Msg').hidden = ok[4]; $('q7Msg').hidden = ok[6];
    $('ugBox').hidden = !ok[2]; $('ugLock').hidden = ok[2];
    if (ok[2]) $('ugM').textContent = 'u(m) = ' + uM().toFixed(4) + ' m/s²';
    $('dBox').hidden = !ok[2]; $('dLock').hidden = ok[2];
    $('cBox').hidden = !ok[2]; $('cLock').hidden = ok[2];
    if (ok[2]) chiTable();
    var all = d2 && ok.every(Boolean), adv = all && advOk();
    $('report').hidden = !all; $('repLock').hidden = all;
    $('reportAdv').hidden = !adv; $('repAdvLock').hidden = adv;
  }
  function refresh() {
    follow();
    var rows = t1.rows();
    g1.update(g1rows());
    g2.update(rows.map(function (r) { return { x: Math.sqrt(r.y), y: r.tm }; }));
    checkAll();
  }

  /* ---------- The report: the scientific template (D60) ---------- */
  function f3(v) { return v.toFixed(3); }
  function slopeTex(L) { return '(' + f3(L.y2) + ' - ' + f3(L.y1) + ') \\div (' + f3(L.x2) + ' - ' + f3(L.x1) + ')'; }
  var MS2 = '\\ \\mathrm{m/s^2}';
  function apparatus() {
    var ticks = ''; for (var i = 0; i < 11; i++) ticks += 'M86 ' + (48 + i * 11.2) + 'h6';
    function word(x, y, k) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="#222">' + PL.t(k) + '</text>'; }
    return '<svg viewBox="0 0 250 192" font-size="10.5" font-family="IBM Plex Sans Arabic, sans-serif"><path d="M92 14V172M70 172H190" stroke="#333" stroke-width="3"/><path d="M92 30H124" stroke="#333" stroke-width="2"/><path d="' + ticks + '" stroke="#888"/>' +
      '<path d="M56 98C78 90 70 32 122 32M56 112C74 126 70 164 112 164" stroke="#999" fill="none"/><rect x="122" y="24" width="24" height="16" rx="2" fill="#2457D6"/><circle cx="134" cy="47" r="6.5" fill="#555"/>' +
      '<path d="M134 60V146m-4-7 4 8 4-8" stroke="#888" fill="none" stroke-dasharray="4 3"/><rect x="112" y="160" width="44" height="7" rx="2" fill="#777"/>' +
      '<path d="M168 53.5V160M164 53.5h8M164 160h8" stroke="#2457D6"/><text x="180" y="107" fill="#2457D6" font-style="italic" font-size="13" text-anchor="middle">y</text>' +
      '<rect x="8" y="92" width="48" height="26" rx="4" fill="#1b1f27"/><text x="32" y="109" fill="#7CF29A" text-anchor="middle">0.4116</text>' +
      word(180, 35, 'f02.figMag') + word(32, 86, 'f02.figTimer') + word(134, 186, 'f02.figPad') + '</svg>';
  }
  function typed(id) { return PL.tidy($(id).value); }
  var ADD = PL.Report.add, CUT = PL.Report.cut, CUTADD = PL.Report.cutAdd, SO = PL.Report.SO;
  function report(host, advanced) {
    PL.Report($(host), {
      labId: LAB, brand: 'f02.brand', title: 'f02.rTitle', sub: 'f02.rSub', marks: 10, advanced: advanced, make: advanced ? 'lab.rMakeAdv' : null,
      practice: function (exportId) { return who.practice(exportId); },
      sections: [
        { title: 'lab.rIntro', items: [
          { label: 'f02.wAim', text: 'f02.goal' }, { label: 'f02.wApp', text: 'f02.rApp' },
          { head: 'lab.rTheoryH' }, { text: 'f02.rT1' }, { text: 'f02.rT2' }, { text: 'f02.rTd' }, { text: 'f02.rT3' },
          { label: 'f02.wPred', text: function () { return PL.t(pred.locked() ? 'lab.rPredLocked' : 'lab.rPredOpen'); } }, { ask: pred }] },
        { title: 'lab.rMethod', items: [{ two: [
          [{ list: function () {
            var y = t1.rows().map(function (r) { return r.y; }), v = { a: PL.iso(f3(Math.min.apply(null, y)) + ' m'), b: PL.iso(f3(Math.max.apply(null, y)) + ' m') };
            return [1, 2, 3, 4].map(function (i) { return PL.t('f02.rM' + i, v); });
          } }],
          [{ fig: apparatus, below: 'f02.fig1' }]] }] },
        { title: 'lab.rFindings', items: [
          { block: 'f02.b1', marks: 1, items: [{ table: t1, below: 'f02.tab1' }] },
          { block: 'f02.bd', marks: 1, items: [
            { sol: function () {
              return [{ tex: '\\delta = 2\\,\\bar{t}_{20} - \\bar{t}_{80} = 2 \\times ' + at(Y1).tm.toFixed(4) + ' - ' + at(Y2).tm.toFixed(4) + ' =', fin: typed('d0') + '\\ \\mathrm{s}' }];
            } },
            { table: t2, below: 'f02.tab2' }] },
          { block: 'f02.b2', marks: 1, items: [{ graph: g1, fitLines: false, below: 'f02.fig2' }] },
          { block: 'f02.b3', marks: 2, items: [
            { eq: function () {
              return ['m = \\dfrac{\\Delta y}{\\Delta(t^2)} = ' + slopeTex(g1.result()) + ' = ' + typed('sl') + MS2,
                'g = 2m = 2 \\times ' + typed('sl2') + ' = ' + cG.value().toFixed(2) + MS2];
            } },
            { key: function () { return 'g = ' + cG.value().toFixed(2) + ' \\pm ' + gU().toFixed(2) + MS2; }, note: 'f02.uNote' },
            { text: function () { return PL.t('f02.rRaw', { g: rawText() }); } }] },
          { block: 'f02.b4', marks: 1, items: [{ sol: function () {
            return [{ tex: '\\dfrac{|\\,' + G_ACC.toFixed(2) + ' - ' + cPm.value().toFixed(2) + '\\,|}{' + G_ACC.toFixed(2) + '} \\times 100\\% =', fin: PL.fmt(cPr.value(), 3) + '\\%' }];
          } }] }] },
        { title: 'lab.rDiscuss', marks: 2, items: [{ ask: disc }] },
        { title: 'lab.rApply', marks: 1, items: [
          { block: 'f02.fallH', items: [{ question: 'f02.fallQ' }, { sol: function () {
            return [{ say: 'f02.rLaw' }, { tex: LAW }, { say: 'f02.rSolveT' },
              { note: 'f02.h1a', tex: ADD('2 \\times') + ' y = ' + CUTADD('2') + ADD(' \\times') + ' \\tfrac{1}{' + CUT('2') + '}\\,g\\,t^{2} ' + SO + ' 2y = g\\,t^{2}' },
              { note: 'f02.h2', tex: '\\dfrac{2y}{' + ADD('g') + '} = \\dfrac{' + CUT('g') + '\\,t^{2}}{' + CUTADD('g') + '} ' + SO + ' t^{2} = \\dfrac{2y}{g}' },
              { note: 'f02.h3', tex: 't = \\sqrt{\\dfrac{2y}{g}}' },
              { tex: 't = \\sqrt{\\dfrac{2 \\times 0.90}{9.81}} =', fin: typed('ft') + '\\ \\mathrm{s}' }];
          } }] },
          { block: 'f02.wellH', items: [{ question: function () { return PL.t('f02.wellR', { t: PL.iso(well.time().toFixed(2) + ' s') }); } }, { sol: function () {
            return [{ say: 'f02.rLaw' }, { tex: LAW }, { say: 'f02.rSolveY' },
              { tex: 'y = \\tfrac{1}{2} \\times 9.81 \\times (' + well.time().toFixed(2) + ')^2 =', fin: typed('wd') + '\\ \\mathrm{m}' }];
          } }] }] },
        { title: 'lab.rConclusion', marks: 1, items: [{ ask: conc }] },
        { title: 'lab.rAdvanced', marks: '+1', advanced: true, items: [
          { block: 'f02.ugH', items: [{ eq: function () {
            return ['u(g) = 2\\,u(m) = 2 \\times ' + uM().toFixed(4) + ' = ' + (cUg.ok() ? typed('ugx') : '\\ldots') + MS2];
          } }] },
          { block: 'f02.dH1', items: [
            { graph: g2, fitLines: false, below: 'f02.fig3' },
            { eq: function () {
              return ['m = ' + typed('bb') + '\\ \\mathrm{s/m^{1/2}} \\qquad \\delta = Y_1 - m X_1 = ' + typed('dd') + '\\ \\mathrm{ms}',
                'g = \\dfrac{2}{m^2} = ' + cGB.value().toFixed(2) + MS2];
            } }] },
          { lines: function () { return cT.ok() ? [[PL.t('f02.resChi'), 'χ² = ' + PL.fmt(chiOf(g1.result()), 3) + '  (n − 2 = ' + (t1.rows().length - 2) + ')']] : []; } },
          { ask: askB }] }
      ]
    });
  }
  report('report', false);
  report('reportAdv', true);

  // A new ID means new data: clear the readings and every answer box, open the prediction again
  function startOver() {
    t1.clear(); t2.clear(); derD.reset(); made = ''; pred.unlock(); g1.resetLine(); g2.resetLine();
    disc.clear(); conc.clear(); askB.clear(); well.reset(); coachT.reset(); coachY.reset();
    [cD0, cSl, cSl2, cG, cU, cPm, cPr, cFt, cWd, cUg, cD, cB, cGB, cT].forEach(function (c) { c.clear(); });
    checkAll();
  }
  ready = true;
  refresh();
  document.addEventListener('langchange', function () { setTimeout(checkAll, 0); });
})();
