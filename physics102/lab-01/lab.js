/* ============================================================
   04.1.01 Physics 102, Lab 01: Standing waves on a string.
   PART 1: fixed mass (250 g), the student changes the frequency → f against n → v, compared with √(T/μ).
   PART 2: fixed frequency (30 Hz), the student changes the mass → m n² is the same in every row → predicts
           the mass for one loop, hangs it, and sees.
   Both parts are open from the start. The apparatus never says how many loops there are.
     1. PL.Identity / PL.WaveString   student ID → seed → this student's string
     2. PL.StringPanel                the apparatus (js/engines/waves.js)
     3. PL.Table                      t1: f, n, λ · t2: m, n, m n²
     4. PL.Graph own:true             the student's own line (D39)
     5. PL.Check / PL.Coach / PL.Done answer boxes, steps after two wrong tries, circles
     6. PL.pluck                      question 5, the string of an oud
     7. PL.Report, PL.Quiz            report (D60), test yourself
   Uncertainty (D64): u(slope) = farthest point from the student's line ÷ half the range of n; u(v) = 2L u(slope).
   Calculated v: ±0.5 g on the hanging mass, ±0.01 g and ±1 mm on the string.
   ============================================================ */
(function () {
  'use strict';
  var TEACH = !!window.W01_TEACH, SEED = 'p102lab01', LAB = TEACH ? 'p102lab01demo' : SEED, V = LAB + '-v1';
  var $ = function (id) { return document.getElementById(id); }, OP = PL.Steps.op, G = PL.WaveString.G, L = PL.WaveString.L, LS = PL.WaveString.LS, M0 = 0.250, F0 = 30, MS = ' m/s';
  var st = null, oud = null, ready = false, OUD = [[98, 110], [98, 104], [110, 123], [131, 147], [147, 165]];
  var engine = {}; ['n', 'near', 'gain', 'f1', 's'].forEach(function (k) { engine[k] = function (a, b) { return st[k](a, b); }; });

  PL.Redo($('redo'), { labId: LAB });
  var who = PL.Identity($('start'), {
    labId: LAB,
    onStart: function (seed, restart) {
      st = PL.WaveString(PL.Rand(SEED + '|' + seed));
      oud = OUD[Math.floor(PL.Rand(SEED + '|oud|' + seed).range(0, OUD.length))];
      if (ready && restart) startOver();
    }
  });

  /* ---------- the two tables ---------- */
  function loops(f, m) { return Math.round(st.n(f, m)); }
  function nCol(want) { return { key: 'n', label: 'w01.colN', input: true, decimals: 0, check: want, tol: function () { return 0; } }; }
  var t1 = PL.Table($('t1'), {
    id: V + '-f', noAdd: true, noDel: true, redoRow: true, onRedo: function () { bench('f'); PL.Redo.back($('fall')); },
    columns: [
      { key: 'f', label: 'w01.colF', unit: 'Hz', decimals: 1, redo: true },
      nCol(function (r) { return loops(r.f, M0); }),
      { key: 'lam', label: 'w01.colL', unit: 'm', input: true, decimals: 2, check: function (r) { return 2 * L / loops(r.f, M0); }, tol: function () { return 0.0051; } }
    ],
    onChange: function () { refresh(); }
  });
  var t2 = PL.Table($('t2'), {
    id: V + '-m', noAdd: true, noDel: true, redoRow: true, onRedo: function () { bench('m'); PL.Redo.back($('fall')); },
    columns: [
      { key: 'm', label: 'w01.colMass', unit: 'g', decimals: 0, redo: true },
      nCol(function (r) { return loops(F0, r.m / 1000); }),
      { key: 'mn', label: 'w01.colMn', unit: 'g', input: true, decimals: 0, check: function (r) { var k = loops(F0, r.m / 1000); return r.m * k * k; }, tol: function () { return 1.01; } }
    ],
    onChange: function () { refresh(); }
  });
  function has(t, want, of) { var got = t.rows().map(of); return want.every(function (k) { return got.indexOf(k) >= 0; }); }
  function q1ok() { return has(t1, [1, 2, 3, 4, 5], function (r) { return loops(r.f, M0); }) && t1.allChecked(); }
  function tab2ok() { return has(t2, [4, 3, 2], function (r) { return loops(F0, r.m / 1000); }) && t2.allChecked(); }

  // the measured mass for one loop, after the prediction
  var KEY1 = 'physicslab.table.' + V + '-one', one = NaN;
  try { one = parseFloat(localStorage.getItem(KEY1)); } catch (e) {}
  function setOne(g) { one = g; try { if (PL.isNum(g)) localStorage.setItem(KEY1, String(g)); else localStorage.removeItem(KEY1); } catch (e) {} }

  /* ---------- the apparatus ---------- */
  var rig = PL.StringPanel($('fall'), { engine: engine, f0: F0, m0: M0, onRecord: function (r) {
    var no = function (k) { return { say: PL.t(k) }; }, t = r.mode === 'f' ? t1 : t2, key = r.mode, x = r.mode === 'f' ? r.f.toFixed(1) : String(Math.round(r.m * 1000));
    if (r.n < 1 || r.near < .8) return no(r.mode === 'f' ? 'w01.weakF' : 'w01.weakM');
    if (r.mode === 'f' ? r.n > 5 : r.n > 4) return no(r.mode === 'f' ? 'w01.many' : 'w01.manyM');
    if (r.mode === 'm' && r.n === 1) {
      if (!cMp.ok()) return no('w01.oneLater');
      setOne(+x); refresh(); return { say: PL.t('w01.gotOne', { m: PL.iso(x + ' g') }), ok: true };
    }
    if (t.rows().some(function (w) { return (r.mode === 'f' ? loops(w.f, M0) : loops(F0, w.m / 1000)) === r.n; })) return no('w01.twice');
    if (r.mode === 'm' && picked) pred.lock();
    var rows = t.raw(), w = {}; w[key] = x; rows.push(w); rows.sort(function (a, b) { return PL.parse(a[key]) - PL.parse(b[key]); });
    t.setRows(rows); predShow(); return { say: PL.t('w01.got'), ok: true };
  } });
  var picked = false, pred = PL.Tap($('pred'), { id: V + '-pred', q: 'w01.pr', opts: ['w01.pra', 'w01.prb', 'w01.prc'], onPick: function (yes) { picked = yes; } });
  function predShow() { $('pred').hidden = rig.mode() === 'f' || t2.raw().length > 0 || PL.isNum(one); }
  var tabs = $('parts').querySelectorAll('button'), hung = false;
  function bench(m) {
    rig.use(m); predShow(); $('need').textContent = PL.t(m === 'f' ? 'w01.needF' : hung ? 'w01.needM1' : 'w01.needM');
    tabs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.part === m)); });
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { bench(b.dataset.part); }); });
  $('toF').addEventListener('click', function () { bench('f'); PL.goTo($('parts')); });
  $('toM').addEventListener('click', function () { bench('m'); PL.goTo($('parts')); });
  $('hang').addEventListener('click', function () { hung = true; bench('m'); rig.set(cMp.value()); PL.goTo($('parts')); });

  /* ---------- the graph and the answer boxes ---------- */
  var g1 = PL.Graph($('g1'), { own: true, help: false, id: V + '-line', x: 'n', y: 'f', xLabel: 'w01.axN', yLabel: 'w01.axF', yUnit: 'Hz', slopeUnit: 'Hz', zero: true, onLine: function () { checkAll(); } });
  function pts() { return t1.rows().map(function (r) { return { n: r.n, f: r.f }; }); }
  function check(id, want, tol) { return PL.Check($(id), { id: V + '-' + id, want: want, tol: tol, onChange: function () { if (ready) checkAll(); } }); }
  function part(p) { return function (w) { return Math.abs(w) * p; }; }
  function lineOk() {
    var l = g1.result(), b = g1.bestFit(); if (!q1ok() || !l || !b) return false;
    return Math.abs(l.m - b.m) <= .05 * b.m && Math.abs(l.at(3) - b.at(3)) <= .04 * b.at(3);
  }
  var cSl = check('sl', function () { var l = g1.result(); return l ? l.m : NaN; }, part(.004));
  var cV1 = check('v1', function () { return cSl.ok() ? 2 * L * cSl.value() : NaN; }, part(.003));
  var cMu = check('mu', function () { return st.mu; }, part(.007)), cT = check('te', function () { return M0 * G; }, function () { return .006; });
  var cV2 = check('v2', function () { return cMu.ok() && cT.ok() ? Math.sqrt(cT.value() / cMu.value()) : NaN; }, part(.003));
  function q2ok() { return lineOk() && cSl.ok() && cV1.ok(); }
  function calcOk() { return q2ok() && cMu.ok() && cT.ok() && cV2.ok(); }
  function diff() { return Math.round(Math.abs(cV1.value() - cV2.value()) * 100) / 100; }
  function uE() {                                            // D64: the farthest point, and never below 0.1 m/s (the frequency is read to 0.1 Hz)
    var l = g1.result(), P = pts(); return Math.max(.1, 2 * L * Math.max.apply(null, P.map(function (p) { return Math.abs(p.f - l.at(p.n)); })) / 2);
  }
  function uC() { return cV2.value() / 2 * (.5 / 250 + .01 / st.grams + .001 / LS); }
  function agree() { return diff() <= +uE().toFixed(2) + +uC().toFixed(2) + 1e-9; }
  var cPe = check('pe1', function () { return calcOk() ? diff() / cV2.value() * 100 : NaN; }, function () { return .06; });
  var cOv = check('ov', function () { return calcOk() ? (agree() ? 'yes' : 'no') : ''; });
  function q3ok() { return calcOk() && cPe.ok() && cOv.ok(); }
  var cMp = check('mp', function () { if (!tab2ok()) return NaN; var r = t2.rows(); return r.reduce(function (a, x) { return a + x.mn; }, 0) / r.length; }, function () { return 1.5; });
  var cPm = check('pe2', function () { return cMp.ok() && PL.isNum(one) ? Math.abs(cMp.value() - one) / cMp.value() * 100 : NaN; }, function () { return .06; });
  function q4ok() { return tab2ok() && cMp.ok() && PL.isNum(one) && cPm.ok(); }
  var cO = check('oud', function () { return (Math.pow(oud[1] / oud[0], 2) - 1) * 100; }, function () { return .6; });
  var BOX = [cSl, cV1, cMu, cT, cV2, cPe, cOv, cMp, cPm, cO];

  function wrote(a) { return a.items().every(function (x) { return x.a.length >= 10; }); }
  var disc = PL.Ask($('disc'), { id: V + '-disc', items: [{ q: 'w01.w1' }, { q: 'w01.w2' }] });
  var conc = PL.Ask($('conc'), { id: V + '-conc', items: [{ q: 'w01.w3', rows: 4 }] });
  ['disc', 'conc'].forEach(function (i) { $(i).addEventListener('input', function () { checkAll(); }); });

  /* ---------- steps after two wrong tries ---------- */
  function typed(id) { return PL.tidy($(id).value); }
  var coV = PL.Coach($('vSteps'), { id: V + '-v1', input: $('v1'), box: cV1, onChange: function () { checkAll(); }, ready: function () { return cSl.ok(); }, steps: function () {
    return [
      { say: 'w01.a1', tex: 'f = \\left(\\frac{v}{2L}\\right) n' },
      { say: 'w01.a2', tex: '\\begin{aligned} Y &= m\\,X + b \\\\ f &= \\left(\\tfrac{v}{2L}\\right) n + 0 \\end{aligned}' },
      { say: 'w01.a3', tex: '\\text{slope} = \\frac{v}{2L}' },
      { say: 'w01.a4', tex: OP('2L \\times{}') + '\\text{slope} = v' },
      { say: 'w01.a5', tex: 'v = 2 \\times 1.20 \\times ' + typed('sl') + ' = \\;?' }];
  } });
  var coO = PL.Coach($('oSteps'), { id: V + '-oud', input: $('oud'), box: cO, onChange: function () { checkAll(); }, steps: function () {
    return [
      { say: 'w01.b1', tex: 'f = \\frac{1}{2L}\\sqrt{\\frac{T}{\\mu}}' },
      { say: 'w01.b2', tex: '\\frac{f_2}{f_1} = \\sqrt{\\frac{T_2}{T_1}}' },
      { say: 'w01.b3', tex: '\\frac{T_2}{T_1} = \\left(\\frac{f_2}{f_1}\\right)^{2}' },
      { say: 'w01.b4', tex: '\\left(\\frac{' + oud[1] + '}{' + oud[0] + '}\\right)^{2} - 1 = \\;?' }];
  } });

  /* ---------- feedback: one short sentence ---------- */
  function fb(id, key, good, vals) { var p = $(id); p.textContent = key ? PL.t(key, vals) : ''; p.className = 'pl-fb' + (key ? (good ? ' is-ok' : ' is-wrong') : ''); }
  function bad(c) { return c.filled() && !c.ok(); }
  function pm(v, u) { return v.toFixed(2) + ' ± ' + u.toFixed(2); }
  function gr(x) { return PL.iso(Math.round(x) + '\u00a0g'); }
  function hz(x) { return PL.iso(x + '\u00a0Hz'); }
  function feedback() {
    coV.update(); coO.update();
    if (q1ok()) fb('fbL', lineOk() ? 'w01.fbLineOk' : 'w01.fbLine', lineOk()); else fb('fbL', null);
    if (bad(cSl)) fb('fb2', 'w01.fbSl'); else if (bad(cV1) && cSl.ok()) fb('fb2', coV.say('w01.fbV1')); else if (q2ok()) fb('fb2', 'w01.fbV1ok', true, { v: PL.iso(pm(cV1.value(), uE()) + MS) }); else fb('fb2', null);
    if (bad(cMu)) fb('fb3', 'w01.fbMu'); else if (bad(cT)) fb('fb3', 'w01.fbT'); else if (bad(cV2) && cMu.ok() && cT.ok()) fb('fb3', 'w01.fbV2'); else fb('fb3', null);
    if (!calcOk()) fb('fbC', null); else if (bad(cPe)) fb('fbC', 'w01.fbPe'); else if (bad(cOv)) fb('fbC', 'w01.fbOv'); else if (q3ok()) fb('fbC', agree() ? 'w01.fbAgree' : 'w01.fbApart', true); else fb('fbC', null);
    if (tab2ok() && bad(cMp)) fb('fb4', 'w01.fbMp'); else if (cMp.ok() && !PL.isNum(one)) fb('fb4', 'w01.fbMpOk', true); else fb('fb4', null);
    if (bad(cPm)) fb('fbM', 'w01.fbPm'); else if (q4ok()) fb('fbM', cPm.value() <= 8 ? 'w01.fbPmOk' : 'w01.fbPmFar', cPm.value() <= 8); else fb('fbM', null);
    if (bad(cO)) fb('fb5', coO.say('w01.fbO')); else if (cO.ok()) fb('fb5', 'w01.fbOok', true); else fb('fb5', null);
  }
  function cmp() {
    var p = pred.items()[0].a, big = Math.min.apply(null, t2.rows().map(function (r) { return r.m; }));
    return (p ? PL.t('w01.cmpP', { p: p }) + ' ' : '') + PL.t('w01.cmp', { a: gr(big), b: gr(one) });
  }

  /* ---------- everything in order ---------- */
  function checkAll() {
    BOX.forEach(function (c) { c.test(); }); feedback();
    var ok = [q1ok(), q2ok(), q3ok(), q4ok(), cO.ok(), wrote(disc) && wrote(conc)];
    ok.forEach(function (d, i) { PL.Done('q' + (i + 1), d); });
    $('q2b').hidden = !ok[0]; $('q2Lock').hidden = ok[0]; $('q2c').hidden = !lineOk();
    $('q3b').hidden = !ok[1]; $('q3Lock').hidden = ok[1]; $('q3c').hidden = !calcOk();
    if (calcOk()) {
      var cell = function (id, v, u) { $(id).innerHTML = '<b class="ltr">' + v.toFixed(2) + '</b>' + (u ? '<small class="ltr">± ' + u.toFixed(2) + '</small>' : ''); };
      cell('cM', cV1.value(), uE()); cell('cC', cV2.value(), uC()); cell('cD', diff());
    }
    $('q4b').hidden = !tab2ok(); $('hang').hidden = !cMp.ok() || PL.isNum(one); $('q4c').hidden = !(cMp.ok() && PL.isNum(one));
    if (!$('q4c').hidden) $('q4say').textContent = PL.t('w01.q4say', { p: gr(cMp.value()), x: gr(one) });
    $('pl3').disabled = !cO.filled() || !PL.isNum(cO.value()) || cO.value() <= -100;
    $('cmpP').textContent = ok[3] ? cmp() : PL.t('w01.cmpNo'); $('cmpP').className = ok[3] ? '' : 'pl-hint';
    $('qCount').textContent = PL.t('w01.qCount', { n: PL.iso(String(ok.filter(Boolean).length)) });
    $('redo').hidden = TEACH || !(t1.raw().length || t2.raw().length);
    [['t1', t1, 'toF'], ['t2', t2, 'toM']].forEach(function (x) { $(x[0]).classList.toggle('is-bare', !x[1].raw().length); });
    var all = ok.every(Boolean); $('report').hidden = !all; $('repLock').hidden = all;
  }
  function refresh() { if (!ready) return; g1.update(pts()); checkAll(); }
  function words() {
    $('q3say').textContent = PL.t('w01.q3', { g: PL.iso(st.grams.toFixed(2) + ' g'), l: PL.iso(LS.toFixed(2) + ' m') });
    $('q5say').textContent = PL.t('w01.q5', { a: hz(oud[0]), b: hz(oud[1]) });
    $('pl1').textContent = PL.t('w01.tone1', { a: hz(oud[0]) }); $('pl2').textContent = PL.t('w01.tone2', { b: hz(oud[1]) });
  }
  $('pl1').addEventListener('click', function () { PL.pluck(oud[0]); });
  $('pl2').addEventListener('click', function () { PL.pluck(oud[1]); });
  $('pl3').addEventListener('click', function () { PL.pluck(oud[0] * Math.sqrt(1 + Math.min(400, cO.value()) / 100)); });

  PL.Quiz($('quiz'), { questions: [1, 2, 3].map(function (i) {
    return { q: 'w01.k' + i, opts: ['a', 'b', 'c'].map(function (x) { return 'w01.k' + i + x; }), right: [1, 2, 0][i - 1], exp: 'w01.k' + i + 'e' };
  }) });

  /* ---------- figure 1, for the theory and the report ---------- */
  function apparatus(onPage) {
    function word(x, y, k, al) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (al || 'middle') + '" fill="#222">' + PL.t(k) + '</text>'; }
    function curve(k) { var p = ''; for (var i = 0; i <= 90; i++) p += (i ? 'L' : 'M') + (52 + 222 * i / 90).toFixed(1) + ' ' + (72 - k * 24 * Math.sin(Math.PI * i / 30)).toFixed(1); return p; }
    var svg = '<svg viewBox="0 0 340 204" font-size="11.5" font-family="IBM Plex Sans Arabic, sans-serif">' +
      '<path d="M8 142H290" stroke="#777" stroke-width="5"/><path d="M22 72V140" stroke="#888" stroke-width="5"/><path d="M30 76C30 128 50 128 92 128" stroke="#555" stroke-width="2" fill="none"/><rect x="4" y="60" width="34" height="24" rx="3" fill="#555"/><path d="M38 72H55" stroke="#888" stroke-width="4"/>' +
      '<rect x="92" y="114" width="58" height="26" rx="4" fill="#555"/><text x="121" y="131" fill="#fff" text-anchor="middle">f (Hz)</text>' +
      '<path d="' + curve(-1) + '" stroke="#2457D6" fill="none" stroke-dasharray="3 4"/><path d="' + curve(1) + '" stroke="#2457D6" fill="none" stroke-width="2.4"/>' +
      '<path d="M274 82V140" stroke="#888" stroke-width="5"/><path d="M274 72A10 10 0 0 1 284 82V160" stroke="#2457D6" fill="none" stroke-width="2"/><circle cx="274" cy="82" r="8" fill="#fff" stroke="#888" stroke-width="3"/><rect x="270" y="160" width="28" height="26" rx="3" fill="#777"/>' +
      '<path d="M52 22H274M52 17v10M274 17v10" stroke="#2457D6"/><text x="163" y="16" fill="#2457D6" font-style="italic" font-size="14" text-anchor="middle">L</text>' +
      '<circle cx="126" cy="72" r="3.5" fill="#222"/><circle cx="200" cy="72" r="3.5" fill="#222"/>' +
      '<path d="M200 78V99" stroke="#888"/>' + word(200, 110, 'w01.figNode') + word(163, 42, 'w01.figAnti') + word(25, 160, 'w01.figVib') + word(121, 160, 'w01.figGen') + word(290, 74, 'w01.figPul', 'start') + word(304, 177, 'w01.figMass', 'start') + '</svg>';
    svg = svg.replace(/text-anchor="start" fill="#222"/g, PL.lang() === 'ar' ? 'text-anchor="end" fill="#222"' : 'text-anchor="start" fill="#222"');   // Arabic text starts at its right edge
    if (!onPage) return svg;
    return svg.replace(/(fill|stroke)="(#222|#2457D6|#777|#888|#555)"/g, function (m, p, c) { return 'style="' + p + ':var(' + (c === '#2457D6' ? '--c-accent' : c === '#222' ? '--c-ink' : '--c-muted') + ')"'; });
  }

  /* ---------- the report ---------- */
  var UN = '\\ \\mathrm{m/s}';
  function slopeTex(l) { function d(a, k) { return a.toFixed(k); } return '\\dfrac{' + d(l.y2, 2) + ' - ' + d(l.y1, 2) + '}{' + d(l.x2, 2) + ' - ' + d(l.x1, 2) + '}'; }
  PL.Report($('report'), {
    labId: LAB, brand: 'w01.brand', title: 'w01.rTitle', marks: 10, practice: function (x) { return who.practice(x); },
    sections: [
      { title: 'lab.rIntro', items: [
        { label: 'w01.wAim', text: 'w01.goal' }, { label: 'w01.wApp', text: 'w01.rApp' }, { head: 'lab.rTheoryH' },
        { text: 'w01.rT1' }, { eqn: '\\lambda = \\dfrac{2L}{n}', n: 1 }, { text: 'w01.rT2' }, { eqn: 'f = \\left(\\dfrac{v}{2L}\\right) n', n: 2 },
        { text: 'w01.rT3' }, { eqn: 'v = \\sqrt{\\dfrac{T}{\\mu}}', n: 3 }, { text: 'w01.rT4' }, { eqn: '\\text{PE} = \\dfrac{|\\,\\text{accepted} - \\text{measured}\\,|}{\\text{accepted}} \\times 100\\%', n: 4 },
        { label: 'w01.wPred', when: function () { return picked; }, text: function () { return PL.t(pred.locked() ? 'lab.rPredLocked' : 'lab.rPredOpen'); } }, { ask: pred, when: function () { return picked; } }] },
      { title: 'lab.rMethod', items: [{ two: [[{ list: ['w01.rM1', 'w01.rM2', 'w01.rM3', 'w01.rM4'] }], [{ fig: apparatus, below: 'w01.fig1' }]] }] },
      { title: 'lab.rFindings', items: [
        { block: 'w01.x1', marks: 1, items: [{ table: t1, below: 'w01.tab1' }] },
        { block: 'w01.x2', marks: 2, items: [{ graph: g1, fitLines: false, below: 'w01.fig2' },
          { eq: function () { return ['\\text{slope} = \\dfrac{\\Delta f}{\\Delta n} = ' + slopeTex(g1.result()) + ' = ' + typed('sl') + '\\ \\mathrm{Hz}', 'v = 2L \\times \\text{slope} = 2 \\times 1.20 \\times ' + typed('sl') + ' = ' + typed('v1') + UN]; } },
          { key: function () { return 'v = ' + pm(cV1.value(), uE()).replace('±', '\\pm') + UN; }, note: 'w01.uNote' }] },
        { block: 'w01.x3', marks: 2, items: [
          { text: function () { return PL.t('w01.rString', { g: PL.iso(st.grams.toFixed(2) + ' g'), l: PL.iso(LS.toFixed(2) + ' m') }); } },
          { eq: function () { return ['\\mu = \\dfrac{' + (st.grams / 1000).toFixed(5) + '}{2.00} = ' + typed('mu') + '\\ \\mathrm{kg/m}', 'T = m g = 0.250 \\times 9.81 = ' + typed('te') + '\\ \\mathrm{N}', 'v = \\sqrt{\\dfrac{' + typed('te') + '}{' + typed('mu') + '}} = ' + typed('v2') + UN]; } },
          { sol: function () { return [{ tex: '\\text{PE} = \\dfrac{|\\,' + cV2.value().toFixed(2) + ' - ' + cV1.value().toFixed(2) + '\\,|}{' + cV2.value().toFixed(2) + '} \\times 100\\% =', fin: typed('pe1') + '\\%' }]; } },
          { text: function () { return PL.t(agree() ? 'w01.rYes' : 'w01.rNo', { d: PL.iso(diff().toFixed(2) + MS), u: PL.iso((+uE().toFixed(2) + +uC().toFixed(2)).toFixed(2) + MS) }); } }] },
        { block: 'w01.x4', marks: 2, items: [{ table: t2, below: 'w01.tab2' }, { text: 'w01.rPredM' },
          { eq: function () { return ['m_1 = \\dfrac{' + t2.rows().map(function (r) { return r.mn; }).join(' + ') + '}{' + t2.rows().length + '} = ' + typed('mp') + '\\ \\mathrm{g}']; } },
          { text: function () { return PL.t('w01.rMeas', { x: gr(one) }); } },
          { sol: function () { return [{ tex: '\\text{PE} = \\dfrac{|\\,' + typed('mp') + ' - ' + one + '\\,|}{' + typed('mp') + '} \\times 100\\% =', fin: typed('pe2') + '\\%' }]; } }] }] },
      { title: 'lab.rDiscuss', marks: 1, items: [{ text: function () { return cmp(); } }, { ask: disc }] },
      { title: 'w01.rApply', marks: 1, items: [{ block: 'w01.ra', items: [
        { question: function () { return PL.t('w01.rO', { a: hz(oud[0]), b: hz(oud[1]) }); } },
        { sol: function () { return [{ say: 'w01.rOl' }, { tex: '\\dfrac{T_2}{T_1} = \\left(\\dfrac{f_2}{f_1}\\right)^{2} = \\left(\\dfrac{' + oud[1] + '}{' + oud[0] + '}\\right)^{2} = ' + Math.pow(oud[1] / oud[0], 2).toFixed(3) + ' \\;\\Rightarrow\\;', fin: typed('oud') + '\\%' }]; } }] }] },
      { title: 'lab.rConclusion', marks: 1, items: [{ ask: conc }] }
    ]
  });

  // A new ID means a new string: everything the student did goes
  function startOver() {
    t1.clear(); t2.clear(); setOne(NaN); hung = false; g1.resetLine(); pred.unlock(); disc.clear(); conc.clear(); coV.reset(); coO.reset();
    BOX.forEach(function (c) { c.clear(); }); rig.reset(); bench('f'); words(); refresh();
  }

  if (TEACH) { $('teachBar').hidden = false; ['start', 'repSec'].forEach(function (id) { $(id).hidden = true; }); }
  ready = true; words(); hung = cMp.ok() && !PL.isNum(one); bench(q3ok() && !q4ok() ? 'm' : 'f'); refresh();
  PL.JumpRope($('jump')); PL.TwoWaves($('two'));
  function fig() { $('rig').innerHTML = apparatus(true); }
  fig(); document.addEventListener('langchange', function () { fig(); words(); bench(rig.mode()); setTimeout(checkAll, 0); });
  $('toP').addEventListener('click', function (e) { e.preventDefault(); PL.goTo($('practical')); });
})();
