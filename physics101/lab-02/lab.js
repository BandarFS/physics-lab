/* ============================================================
   03.1.02 Physics 101, Lab 02: Free fall (y against t²).
   The clean lab template (D35–D39): the apparatus only measures;
   the STUDENT works out every number, and the page checks it.
     1. PL.Identity       start with the student ID (D15) → seed
     2. PL.FreeFall       the physics (engine): g + release delay, from the seed
     3. PL.FreeFallPanel  the apparatus (D32: electromagnet + impact pad + timer)
     4. PL.Table          raw times from the apparatus; the student adds the mean and its square (t1)
     5. PL.Steps          derivations with «التالي» and «فهمت» (D36)
     6. PL.Graph own:true the student's own line (D39)
     7. PL.Check/PL.Done  answer boxes and the circle beside each question
     8. PL.Balls          three balls of different mass (question 1); PL.Well: the well and the stopwatch (question 7)
     9. PL.Ask / PL.Report  written answers, report (D60),
        without and with the advanced part
    10. PL.Quiz           test yourself, after the report (D72)
    11. PL.Tap            the one-tap predictions: one before the three balls, one before the steel ball
   The page has three parts (classic order): theory with numbered equations, practical, closing;
   then the folded advanced part.
   The timer of the basic part is an ideal one: it starts when the ball leaves the magnet, so there is
   no release delay (Bandar, 2026-12-27). The delay δ is studied in the advanced part, on ready times
   from a second device whose timer starts when the current is cut (03.1.02).
   This file only wires them together.
   ⚠️ VERIFY: the release delay range of the second device (3–9 ms), the timer scatter (0.3 ms),
   and the 1 mm height uncertainty used for χ² (03.1.02).
   ============================================================ */
(function () {
  'use strict';
  var TEACH = !!window.F02_TEACH, SEED = 'p101lab02';     // teaching view: a worked example under its own saved names (teach.js)
  var LAB = TEACH ? 'p101lab02demo' : SEED, V = LAB + '-v4';   // v4: no release delay in the basic part, starts with fresh saved data
  var $ = function (id) { return document.getElementById(id); };
  var G_ACC = PL.FreeFall.G_HAIL;          // 9.81 m/s² (D33)
  var RES = 0.0001, UY = 0.001;            // timer reads 0.1 ms; height read to 1 mm
  var OP = PL.Steps.op;

  /* ---------- 1 + 2. Student ID → seed → this student's apparatus ---------- */
  var ff = null, old = [], ready = false;
  var engine = {
    time: function (y, k, ball) { return ff.time(y, k, ball); },
    fallTime: function (y) { return ff.fallTime(y); },
    get g() { return ff.g; }
  };
  var well = PL.Well($('well'), { id: V, onDone: function () { checkAll(); } });
  // Work saved by an older version of this page no longer fits: drop it, so the bar does not call it saved work
  try { Object.keys(localStorage).forEach(function (k) { if (/\.p101lab02-(v[1-3]-|v[1-3]$|pred$)/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
  PL.Redo($('redo'), { labId: LAB });
  var who = PL.Identity($('start'), {
    labId: LAB,
    onStart: function (seed, restart) {
      ff = PL.FreeFall(PL.Rand(SEED + '|' + seed), { delay: 0 });
      var f2 = PL.FreeFall(PL.Rand(SEED + '|second|' + seed));                        // the second device, with a delay
      old = [0.20, 0.50, 0.80, 1.10, 1.40].map(function (y) { return { y: y, tm: +((f2.time(y, 1) + f2.time(y, 2) + f2.time(y, 3)) / 3).toFixed(4) }; });
      well.setTime(+PL.Rand(SEED + '|well|' + seed).range(1.40, 2.30).toFixed(2));   // 9.6 to 25.9 m
      if (ready && restart) startOver();
    }
  });

  // The release button appears with the prediction (.is-gated), so nobody measures before predicting.
  // The apparatus serves question 1 (one of the three balls, 40 cm) and then question 2 (steel, any height): bench(ball)
  var onBench = null, picked = {};
  function gate() { $('fall').classList.toggle('is-gated', !picked[onBench ? 'mass' : 'height']); }
  function guess(host, name, id, q, opts) {
    return PL.Tap($(host), { id: V + id, q: q, opts: opts, onPick: function (yes) { picked[name] = yes; gate(); } });
  }
  var predB = guess('predB', 'mass', '-predm', 'f02.pm', ['f02.pma', 'f02.pmb', 'f02.pmc']);
  var pred = guess('pred', 'height', '-pred', 'f02.p1', ['f02.pb', 'f02.pa', 'f02.pc']);

  /* ---------- Question 1: three balls, one height ---------- */
  var YB = 0.40;
  function needText() {
    $('need').textContent = onBench ? PL.t('f02.needB', { b: PL.t(onBench.name), m: PL.iso(onBench.g.toFixed(1) + ' g') }) : PL.t('f02.need');
  }
  function bench(ball) {
    if (!fall.use(ball, ball ? YB : 0.20)) return false;                // a ball is in the air
    onBench = ball;
    $('predB').hidden = !ball; $('pred').hidden = !!ball;
    $('toSteel').hidden = !ball || !balls.ok();                         // the way back, when a ball is dropped again
    needText();
    if (!ball) balls.none();
    gate();
  }
  var balls = PL.Balls($('balls'), { id: V + '-balls', onPick: bench,
    onChange: function (right) {                                        // a right time: hang the next ball, then steel for question 2
      if (right && right === onBench) { var n = balls.next(); if (n) balls.pick(n); else bench(null); }
      checkAll();
    } });
  $('toSteel').addEventListener('click', function () { bench(null); });
  $('toFall').addEventListener('click', function () { bench(null); PL.goTo($('fall')); });   // stacked screens: the apparatus is far above question 2
  var obs = PL.Ask($('obs'), { id: V + '-obs', items: [{ q: 'f02.wm', rows: 2 }] });
  $('obs').addEventListener('input', function () { checkAll(); });
  function q1ok() { return balls.ok() && wrote(obs); }
  function whyShow() {
    var on = q1ok(); $('obsWhy').hidden = !on; $('q1Msg').hidden = on;
    if (!on) return;
    var t = balls.times(), d = Math.max.apply(null, t) - Math.min.apply(null, t);
    $('obsNum').textContent = PL.t('f02.obsNum', { d: ms(d * 1000), p: PL.iso((d / Math.min.apply(null, t) * 100).toFixed(d < 0.0003 ? 2 : 1) + '%') });
  }

  /* ---------- Question 2: the table ---------- */
  function times(r) { return [r.t1, r.t2, r.t3].filter(PL.isNum); }
  function mean(r) { var t = times(r); return t.length === 3 ? (t[0] + t[1] + t[2]) / 3 : NaN; }
  var t1 = PL.Table($('t1'), {
    id: V + '-drops', noAdd: true,
    onRedo: function (key, row) { bench(null); fall.setY(PL.parse(row.y)); PL.Redo.back($('fall')); },   // one drop again
    columns: [
      { key: 'y', label: 'f02.colY', unit: 'm', decimals: 3 },
      { key: 't1', label: 'f02.colT1', unit: 's', decimals: 4, redo: true },
      { key: 't2', label: 'f02.colT2', unit: 's', decimals: 4, redo: true },
      { key: 't3', label: 'f02.colT3', unit: 's', decimals: 4, redo: true },
      { key: 'tm', label: 'f02.colTm', unit: 's', input: true, decimals: 4,
        check: mean, tol: function () { return 0.00011; } },                // 4 decimals, as the timer reads
      { key: 't2s', label: 'f02.colT2s', unit: 's²', input: true, decimals: 4,
        check: function (r) { var m = mean(r); return m * m; }, tol: function () { return 0.00016; } }
    ],
    onChange: function () { refresh(); }
  });
  function fullRows() { return t1.rows().filter(function (r) { return times(r).length === 3; }); }
  function q2ok() { var f = fullRows(); return f.length >= 5 && f.length === t1.rows().length && t1.allChecked() && !!mine(0.40) && !!mine(0.80); }
  // 40 cm and 80 cm are asked for: the prediction is about them, and question 6 compares their times
  function mine(y) { return t1.rows().filter(function (r) { return Math.abs(r.y - y) < 1e-6; })[0]; }

  /* ---------- Advanced: the release delay δ of the second device ----------
     Four times the height takes twice the time, so  δ = 2 t̄(20 cm) − t̄(80 cm).
     Three drops per height give δ to about 0.4 ms. */
  function at(y) { return old.filter(function (r) { return Math.abs(r.y - y) < 1e-6; })[0]; }
  var Y1 = 0.20, Y2 = 0.80;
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
  var cD0 = PL.Check($('d0'), { id: V + '-d0', want: function () { return 2 * at(Y1).tm - at(Y2).tm; },
    tol: function () { return 0.00011; }, onChange: function () { refresh(); } });
  function dOk() { return derD.done() && cD0.ok(); }
  function oldTable() {
    var T = $('oldT'), head = PL.el('tr'), tb = PL.el('tbody'), th = PL.el('thead'); T.innerHTML = '';
    [PL.t('f02.colY') + ' (m)', PL.t('f02.colTm') + ' (s)'].forEach(function (h) { head.appendChild(PL.el('th', null, h)); });
    old.forEach(function (r) {
      var tr = PL.el('tr');
      [r.y.toFixed(3), r.tm.toFixed(4)].forEach(function (v) { var td = PL.el('td', 'is-calc'); td.appendChild(PL.el('span', 'ltr', v)); tr.appendChild(td); });
      tb.appendChild(tr);
    });
    th.appendChild(head); T.appendChild(th); T.appendChild(tb);
  }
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
    say: function (r) { return r.ball ? balls.say(r.t) : ''; },
    onReading: function (r) {
      if (r.ball) { predB.lock(); balls.got(r.ball, r.t); return; }
      pred.lock(); addDrop(r);
    }
  });

  /* ---------- Question 3: the student's own line. Question 4: derivation, slope, g, unit ---------- */
  function g1rows() { return t1.rows().map(function (r) { return { x: r.t2s, y: r.y }; }); }
  var g1 = PL.Graph($('g1'), {
    own: true, help: false, id: V + '-line1', x: 'x', y: 'y', xLabel: 'f02.axT2', xUnit: 's²', yLabel: 'f02.axY', yUnit: 'm',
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
  // The line is good when its slope is within 5% of the best fit and it passes through the middle of the points
  function q3ok() {
    var L = g1.result(), f = g1.bestFit(), P = g1rows();
    if (!q2ok() || !L || !f) return false;
    var mx = P.reduce(function (a, p) { return a + p.x; }, 0) / P.length;
    return Math.abs(L.m - f.m) <= 0.05 * f.m && Math.abs(L.at(mx) - f.at(mx)) <= 0.04 * f.at(mx);
  }
  // No formula beside the boxes: it is equation (3) of the theory. Two wrong tries open its derivation.
  var coachG = PL.Coach($('gSteps'), { id: V + '-gx', input: $('gx'), box: cG, onChange: function () { checkAll(); },
    ready: function () { return cSl2.ok(); }, steps: function () {
      return [
        { say: 'f02.d0', tex: 'y = \\tfrac{1}{2}\\, g\\, t^{2}' },
        { say: 'f02.d1', tex: '\\begin{aligned} Y &= m\\,X + b \\\\ y &= \\left(\\tfrac{1}{2}\\, g\\right) t^{2} + 0 \\end{aligned}' },
        { say: 'f02.d2', tex: '\\begin{aligned} Y &= y & \\qquad X &= t^{2} \\\\ ' + OP('m') + ' &' + OP('= \\tfrac{1}{2}\\, g') + ' & b &= 0 \\end{aligned}' },
        { say: 'f02.d3', tex: '\\text{slope} = m = \\tfrac{1}{2}\\, g \\;\\Rightarrow\\; \\boxed{g = 2m}' }
      ];
    } });
  function q4ok() { return q3ok() && cSl.ok() && cSl2.ok() && cG.ok() && cU.ok(); }
  // Uncertainty of g, worked out by the page: how far the STUDENT's line could tilt before it leaves
  // the points, u(m) = (largest distance of a point from the line) ÷ (half the range of t²), then u(g) = 2 u(m).
  // The least-squares formula used before is right for the best-fit line only; for a line drawn by hand it
  // came out about half as large as the real error (simulated, 03.1.02). Never below 0.02: the height is read to 1 mm.
  function gU() {
    var L = g1.result(), P = g1rows(); if (!L || P.length < 3) return NaN;
    var xs = P.map(function (p) { return p.x; }), half = (Math.max.apply(null, xs) - Math.min.apply(null, xs)) / 2;
    return Math.max(0.02, 2 * Math.max.apply(null, P.map(function (p) { return Math.abs(p.y - L.at(p.x)); })) / half);
  }
  // g from the second device when δ is NOT subtracted (best-fit line)
  function rawG() { var f = PL.fit(old.map(function (r) { return { x: r.tm * r.tm, y: r.y }; })); return f ? 2 * f.m : NaN; }
  function rawText() { return PL.iso('g = ' + rawG().toFixed(2) + ' m/s²'); }
  function fb(id, key, good, vals) {
    var p = $(id); p.textContent = key ? PL.t(key, vals) : ''; p.className = 'pl-fb' + (key ? (good ? ' is-ok' : ' is-wrong') : '');
    if (key && window.PL_math) PL_math.render(p);
  }
  function gs(v) { return PL.iso(v.toFixed(2) + ' m/s²'); }
  function q3feedback() {
    var L = g1.result(), f = g1.bestFit();
    if (!q2ok() || !L || !f) return fb('fb1', null);
    fb('fb1', q3ok() ? 'f02.fbLineOk' : 'f02.fbLine', q3ok());
  }
  function q4feedback() {
    coachG.update();
    if (cSl.filled() && !cSl.ok()) return fb('fb2', 'f02.fbSlope');
    if (cSl2.filled() && !cSl2.ok()) return fb('fb2', 'f02.fbSame');
    if (cG.filled() && !cG.ok()) return hint('fb2', coachG, 'f02.fbG');
    if (cU.filled() && !cU.ok()) return fb('fb2', 'f02.fbUnit');
    if (q4ok()) return fb('fb2', 'f02.fbGood', true, { g: gs(cG.value()) });
    fb('fb2', null);
  }

  /* ---------- Question 5: percent error, with the student's own numbers ---------- */
  var cPm = PL.Check($('pm'), { id: V + '-pm', want: function () { return q4ok() ? cG.value() : NaN; },
    tol: function () { return 0.005; }, onChange: function () { checkAll(); } });
  var cPr = PL.Check($('pr'), { id: V + '-pr', want: function () { return cPm.ok() ? Math.abs(G_ACC - cPm.value()) / G_ACC * 100 : NaN; },
    tol: function () { return 0.06; }, onChange: function () { checkAll(); } });
  function q5ok() { return q4ok() && cPm.ok() && cPr.ok(); }
  function q5feedback() {
    if (cPm.filled() && !cPm.ok()) return fb('fb3', q4ok() ? 'f02.fbPm' : 'f02.fbPmNeed');
    if (cPr.filled() && !cPr.ok()) return fb('fb3', 'f02.fbPr');
    if (q5ok()) {
      var p = cPr.value();
      return fb('fb3', 'f02.fbPrOk', true, { p: PL.iso(PL.fmt(p, 3) + '%'), more: PL.t(p < 2 ? 'f02.fbPrSmall' : 'f02.fbPrBig') });
    }
    fb('fb3', null);
  }

  /* ---------- Question 6: discussion. Question 8: conclusion ---------- */
  function wrote(ask) { return ask.items().every(function (x) { return x.a.length >= 10; }); }
  var disc = PL.Ask($('disc'), { id: V + '-disc', items: [{ q: 'f02.w2' }, { q: 'f02.w1' }, { q: 'f02.w4' }] });
  var cR = PL.Check($('ra'), { id: V + '-ra', want: function () { return q2ok() ? mine(0.80).tm / mine(0.40).tm : NaN; },
    tol: function () { return 0.011; }, onChange: function () { checkAll(); } });
  var conc = PL.Ask($('conc'), { id: V + '-conc', items: [{ q: 'f02.w3', rows: 4 }] });
  $('disc').addEventListener('input', function () { checkAll(); });
  $('conc').addEventListener('input', function () { checkAll(); });
  function q6ok() { return q4ok() && cR.ok() && wrote(disc); }
  function predText() { var a = pred.items()[0].a; return a || PL.t('f02.noPred'); }
  function cmpShow() {
    var ok = q2ok();
    $('cmpP').textContent = PL.t('f02.cmp', { p: predText() });
    $('cmpT').textContent = ok ? mine(0.80).tm.toFixed(4) + ' ÷ ' + mine(0.40).tm.toFixed(4) + ' =' : 't(80 cm) ÷ t(40 cm) =';
    if (!cR.filled()) return fb('fbR', null);
    fb('fbR', cR.ok() ? 'f02.fbROk' : ok ? 'f02.fbR' : 'f02.q3Lock1b', cR.ok());
  }
  function q8ok() { return wrote(conc); }

  /* ---------- Test yourself: one question for each aim, in a new situation (D72) ---------- */
  PL.Quiz($('quiz'), { questions: [1, 2, 3].map(function (i) {
    return { q: 'f02.k' + i, opts: ['a', 'b', 'c'].map(function (x) { return 'f02.k' + i + x; }), right: [1, 2, 0][i - 1], exp: 'f02.k' + i + 'e' };
  }) });
  function showU() {
    var on = q4ok(); $('uBox').hidden = !on; $('uLock').hidden = on;
    if (!on) return;
    var g = cG.value(), u = +gU().toFixed(2);
    $('uVal').textContent = 'g = ' + g.toFixed(2) + ' ± ' + u.toFixed(2) + ' m/s²';
    $('uRange').textContent = PL.t('f02.uRange', { a: PL.iso((g - u).toFixed(2)), b: PL.iso((g + u).toFixed(2) + ' m/s²') });
  }

  /* ---------- Question 7: application: the depth of a well ---------- */
  var cWd = PL.Check($('wd'), { id: V + '-wd', want: function () { var t = well.time(); return 0.5 * G_ACC * t * t; },
    tol: function (w) { return w * 0.012; }, onChange: function () { checkAll(); } });
  // No formula beside the boxes: two tries, then the steps, then a new try (Bandar 2026-12-25)
  var LAW = 'y = \\tfrac{1}{2}\\,g\\,t^{2}';
  function wellT() { return well.time().toFixed(2); }
  var coachY = PL.Coach($('wdSteps'), { id: V + '-wd', input: $('wd'), box: cWd, onChange: function () { checkAll(); },
    ready: function () { return PL.isNum(well.time()); }, steps: function () {
      return [
        { say: 'f02.h0', tex: LAW },
        { say: 'f02.wd1', tex: 'g = 9.81\\ \\mathrm{m/s^2}, \\qquad t = ' + wellT() + '\\ \\mathrm{s}' },
        { say: 'f02.wd2', tex: 'y = \\tfrac{1}{2} \\times 9.81 \\times (' + wellT() + ')^{2} = \\;?' }
      ];
    } });
  function hint(id, coach, first) { fb(id, coach.say(first), false); }
  function q7ok() { return cWd.ok(); }
  function q7feedback() {
    coachY.update();
    if (cWd.ok()) fb('fbW', 'f02.fbWdOk', true);
    else if (!cWd.filled()) fb('fbW', null);
    else if (!PL.isNum(well.time())) fb('fbW', 'f02.fbWdNeed');
    else hint('fbW', coachY, 'f02.fbWd');
  }

  /* ---------- Advanced: uncertainty of g from the uncertainty of the slope ---------- */
  function uM() { return +(gU() / 2).toFixed(4); }               // as shown on the page
  var cUg = PL.Check($('ugx'), { id: V + '-ug', want: function () { return q4ok() ? 2 * uM() : NaN; },
    tol: function (w) { return w * 0.03; }, onChange: function () { checkAll(); } });
  function uFeedback() {
    if (!cUg.filled()) return fb('fbU', null);
    fb('fbU', cUg.ok() ? 'f02.fbUgOk' : 'f02.fbUg', cUg.ok(), { r: PL.iso('± ' + gU().toFixed(2) + ' m/s²') });
  }

  /* ---------- Advanced: the same δ again, from t̄ against √y (second device, all the points) ---------- */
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
    return t1.rows().map(function (r) {
      var t = times(r), s = PL.stats(t), ut = Math.max(PL.isNum(s.se) ? s.se : 0, RES);
      var x = r.t2s, u2 = 2 * r.tm * ut, sig = Math.sqrt(UY * UY + Math.pow(L.m * u2, 2)), yl = L.c + L.m * x;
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
    [cD0, cSl, cSl2, cG, cU, cPm, cPr, cR, cWd, cUg, cD, cB, cGB, cT].forEach(function (c) { c.test(); });
    dFeedback0(); q3feedback(); q4feedback(); q5feedback(); q7feedback(); uFeedback(); dFeedback(); showU(); cmpShow(); whyShow();
    var ok = [q1ok(), q2ok(), q3ok(), q4ok(), q5ok(), q6ok(), q7ok(), q8ok()];
    ok.forEach(function (d, i) { PL.Done('q' + (i + 1), d); });
    var open = derD.done();
    $('qdb').hidden = !open; $('qdLock').hidden = open;
    $('dM').textContent = 'δ = 2 × ' + at(Y1).tm.toFixed(4) + ' − ' + at(Y2).tm.toFixed(4) + ' =';
    $('rawG').textContent = PL.t('f02.rawG', { g: rawText() });
    $('q3b').hidden = !ok[1]; $('q3Lock').hidden = ok[1];
    $('q4b').hidden = !ok[2]; $('q4Lock').hidden = ok[2];
    $('qCount').textContent = PL.t('f02.qCount', { n: PL.iso(String(ok.filter(Boolean).length)) });
    $('redo').hidden = TEACH || !(t1.raw().length || predB.locked());
    $('t1').classList.toggle('is-bare', !t1.raw().length);          // no clear or CSV button before the first reading
    $('ugBox').hidden = !ok[3]; $('ugLock').hidden = ok[3];
    if (ok[3]) $('ugM').textContent = 'u(m) = ' + uM().toFixed(4) + ' m/s²';
    $('dBox').hidden = !dOk(); $('dLock').hidden = dOk();
    $('cBox').hidden = !ok[3]; $('cLock').hidden = ok[3];
    if (ok[3]) chiTable();
    var all = ok.every(Boolean), adv = all && dOk() && advOk();
    $('report').hidden = !all; $('repLock').hidden = all;
    $('reportAdv').hidden = !adv; $('repAdvLock').hidden = adv;
  }
  function refresh() {
    g1.update(g1rows());
    oldTable();
    g2.update(old.map(function (r) { return { x: Math.sqrt(r.y), y: r.tm }; }));
    checkAll();
  }

  /* ---------- The report: the scientific template (D60) ---------- */
  function f3(v) { return v.toFixed(3); }
  function slopeTex(L) { return '(' + f3(L.y2) + ' - ' + f3(L.y1) + ') \\div (' + f3(L.x2) + ' - ' + f3(L.x1) + ')'; }
  var MS2 = '\\ \\mathrm{m/s^2}';
  // onPage: colours that follow the light, dark and black modes (the report is always white)
  function apparatus(onPage) {
    var ticks = ''; for (var i = 0; i < 14; i++) ticks += 'M70 ' + (198 - i * 10.4) + 'h' + (i % 2 ? 5 : 8);
    function word(x, y, k) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="#222">' + PL.t(k) + '</text>'; }
    var svg = '<svg viewBox="0 0 330 236" font-size="11.5" font-family="IBM Plex Sans Arabic, sans-serif">' +
      '<path d="M60 16V212M22 212H172" stroke="#333" stroke-width="3.5"/><path d="M60 39H101" stroke="#333" stroke-width="2.5"/>' +          // stand
      '<path d="M70 56V198H81V56Z" stroke="#888" fill="none"/><path d="' + ticks + '" stroke="#888"/>' +                                      // ruler
      '<path d="M129 33C160 2 264 4 271 112M140 202C200 206 246 194 252 142" stroke="#999" fill="none"/>' +                                       // wires
      '<rect x="101" y="30" width="28" height="18" rx="2" fill="#2457D6"/><circle cx="115" cy="56" r="7.5" fill="#555"/>' +
      '<path d="M115 70V186m-4-7 4 8 4-8" stroke="#888" fill="none" stroke-dasharray="4 3"/><rect x="90" y="198" width="50" height="8" rx="2" fill="#777"/>' +
      '<path d="M152 63.5V198M148 63.5h8M148 198h8" stroke="#2457D6"/><text x="164" y="136" fill="#2457D6" font-style="italic" font-size="14" text-anchor="middle">y</text>' +
      '<path d="M125 55H156M43 96H68M40 168H57" stroke="#999"/>' +                                                                          // lines to the names
      '<rect x="244" y="112" width="54" height="30" rx="4" fill="#1b1f27"/><text x="271" y="131" fill="#7CF29A" text-anchor="middle">0.4116</text>' +
      word(190, 40, 'f02.figMag') + word(186, 59, 'f02.figBall') + word(22, 100, 'f02.figRuler') + word(22, 172, 'f02.figStand') +
      word(280, 157, 'f02.figTimer') + word(115, 229, 'f02.figPad') + '</svg>';
    if (!onPage) return svg;
    return svg.replace(/(fill|stroke)="(#222|#333|#2457D6|#777|#888|#999|#555)"/g, function (m, p, c) {
      return 'style="' + p + ':var(' + (c === '#2457D6' ? '--c-accent' : c === '#222' || c === '#333' ? '--c-ink' : '--c-muted') + ')"';
    });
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
          { head: 'lab.rTheoryH' }, { text: 'f02.rT1' }, { eqn: 'y = \\tfrac{1}{2}\\, g\\, t^{2}', n: 1 },
          { text: 'f02.rT2' }, { eqn: 'Y = m X + b', n: 2 }, { text: 'f02.rT2b' }, { eqn: 'g = 2 m', n: 3 }, { text: 'f02.rT3' },
          { label: 'f02.wPred', text: function () { return PL.t(predB.locked() && pred.locked() ? 'lab.rPredLocked' : 'lab.rPredOpen'); } }, { ask: { items: function () { return predB.items().concat(pred.items()); } } }] },
        { title: 'lab.rMethod', items: [{ two: [
          [{ list: function () {
            var y = t1.rows().map(function (r) { return r.y; }), v = { a: PL.iso(f3(Math.min.apply(null, y)) + ' m'), b: PL.iso(f3(Math.max.apply(null, y)) + ' m') };
            return [1, 2, 'b', 3, 4].map(function (i) { return PL.t('f02.rM' + i, v); });
          } }],
          [{ fig: apparatus, below: 'f02.fig1' }]] }] },
        { title: 'lab.rFindings', items: [
          { block: 'f02.b0', marks: 1, items: [{ table: balls, below: 'f02.tab0' }, { ask: obs }] },
          { block: 'f02.b1', marks: 1, items: [{ table: t1, below: 'f02.tab1' }] },
          { block: 'f02.b2', marks: 1, items: [{ graph: g1, fitLines: false, below: 'f02.fig2' }] },
          { block: 'f02.b3', marks: 2, items: [
            { eq: function () {
              return ['m = \\dfrac{\\Delta y}{\\Delta(t^2)} = ' + slopeTex(g1.result()) + ' = ' + typed('sl') + MS2,
                'g = 2m = 2 \\times ' + typed('sl2') + ' = ' + cG.value().toFixed(2) + MS2];
            } },
            { key: function () { return 'g = ' + cG.value().toFixed(2) + ' \\pm ' + gU().toFixed(2) + MS2; }, note: 'f02.uNote' }] },
          { block: 'f02.b4', marks: 1, items: [{ sol: function () {
            return [{ tex: '\\dfrac{|\\,' + G_ACC.toFixed(2) + ' - ' + cPm.value().toFixed(2) + '\\,|}{' + G_ACC.toFixed(2) + '} \\times 100\\% =', fin: PL.fmt(cPr.value(), 3) + '\\%' }];
          } }] }] },
        { title: 'lab.rDiscuss', marks: 2, items: [
          { sol: function () {
            return [{ say: 'f02.rCmp' }, { tex: '\\dfrac{t_{80}}{t_{40}} = \\dfrac{' + mine(0.80).tm.toFixed(4) + '}{' + mine(0.40).tm.toFixed(4) + '} =', fin: typed('ra') }];
          } },
          { ask: disc }] },
        { title: 'f02.rApply', marks: 1, items: [
          { block: 'f02.wellH', items: [{ question: function () { return PL.t('f02.wellR', { t: PL.iso(well.time().toFixed(2) + ' s') }); } }, { sol: function () {
            return [{ say: 'f02.rLaw' }, { tex: LAW }, { say: 'f02.rSolveY' },
              { tex: 'y = \\tfrac{1}{2} \\times 9.81 \\times (' + well.time().toFixed(2) + ')^2 =', fin: typed('wd') + '\\ \\mathrm{m}' }];
          } }] }] },
        { title: 'lab.rConclusion', marks: 1, items: [{ ask: conc }] },
        { title: 'lab.rAdvanced', marks: '+1', advanced: true, items: [
          { block: 'f02.ugH', items: [{ eq: function () {
            return ['u(g) = 2\\,u(m) = 2 \\times ' + uM().toFixed(4) + ' = ' + (cUg.ok() ? typed('ugx') : '\\ldots') + MS2];
          } }] },
          { block: 'f02.qdH', items: [
            { text: 'f02.rTd' },
            { sol: function () {
              return [{ tex: '\\delta = 2\\,\\bar{t}_{20} - \\bar{t}_{80} = 2 \\times ' + at(Y1).tm.toFixed(4) + ' - ' + at(Y2).tm.toFixed(4) + ' =', fin: typed('d0') + '\\ \\mathrm{s}' }];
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
    balls.reset(); obs.clear(); predB.unlock();
    t1.clear(); derD.reset(); pred.unlock(); g1.resetLine(); g2.resetLine();
    disc.clear(); conc.clear(); askB.clear(); well.reset(); coachY.reset(); coachG.reset();
    balls.pick(balls.next());
    [cD0, cSl, cSl2, cG, cU, cPm, cPr, cR, cWd, cUg, cD, cB, cGB, cT].forEach(function (c) { c.clear(); });
    checkAll();
  }
  ready = true;
  function open() { if (balls.ok() || t1.raw().length) bench(null); else balls.pick(balls.next()); }   // go on where the student stopped
  open();
  refresh();

  /* ---------- Theory: the drawing of the apparatus. Top button: straight to the practical part ---------- */
  function rig() { $('rig').innerHTML = apparatus(true); }
  rig(); document.addEventListener('langchange', rig);
  $('toP').addEventListener('click', function (e) { e.preventDefault(); PL.goTo($('practical')); });
  if (TEACH) {
    $('teachBar').hidden = false;
    ['start', 'repSec'].forEach(function (id) { $(id).hidden = true; });
    $('reportAdv').style.display = $('repAdvLock').style.display = 'none';
  }
  document.addEventListener('langchange', function () { needText(); setTimeout(checkAll, 0); });
})();
