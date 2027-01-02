/* ============================================================
   03.1.04 Physics 101, Lab 04: Projectile motion: does the range law agree with what we measure?
   Restructured with Bandar (2026-12-31): PART 1 finds the launch speed (flat, from a height),
   PART 2 measures the range at five angles, then calculates it with that speed, then compares.
   Both parts are open from the start; only the calculation waits for the speed.
     1. PL.Identity / PL.Projectile   student ID → seed → this student's launcher
     2. PL.LauncherPanel              the two parts, chosen by the two buttons above it
     3. PL.Table                      the measured ranges: five angles, three shots each
     4. PL.Check / PL.Coach / PL.Done answer boxes, steps after two wrong tries, circles
     5. PL.RangeCurve (curve.js)      the law's curve over the student's dots
     6. PL.Sea                        question 5, the ship (Bandar's idea, 2026-12-29)
     7. PL.Report, PL.Quiz            report (D60), test yourself
   Uncertainty (D64): readings = half the range; calculated R: u(R) = 2 R u(v)/v. They agree when the difference is not larger than the two together.
   Scatter of one shot 0.5 % and 0.25° (Bandar accepted 2026-12-29). Same speed at every angle: a simplification he accepted 2027-01-02.
   ============================================================ */
(function () {
  'use strict';
  var TEACH = !!window.J04_TEACH, SEED = 'p101lab04';     // teaching view: a worked example under its own saved names (teach.js)
  var LAB = TEACH ? 'p101lab04demo' : SEED, V = LAB + '-v2', G = PL.Projectile.G, H = PL.Projectile.H, D2R = Math.PI / 180, ANG = [20, 30, 45, 60, 70], CMP = [30, 45, 60];
  var $ = function (id) { return document.getElementById(id); }, OP = PL.Steps.op, MS = ' m/s';
  var pj = null, ready = false;
  var engine = { shot: function (m, a, k) { return pj.shot(m, a, k); }, get v0() { return pj.v0; } };

  /* ---------- the ship of question 5 (its numbers come with the ID) ---------- */
  var sea = PL.Sea($('sea'), { id: V, onChange: function () { if (ready) checkAll(); } });
  $('sea').addEventListener('input', function () { if (ready) checkAll(); });
  PL.Redo($('redo'), { labId: LAB });
  var who = PL.Identity($('start'), {
    labId: LAB,
    onStart: function (seed, restart) {
      pj = PL.Projectile(PL.Rand(SEED + '|' + seed));
      var r = PL.Rand(SEED + '|sea|' + seed), pick = function (a) { return a[Math.floor(r.range(0, a.length))]; };
      sea.set({ v: 50, D: pick([170, 180, 190, 200, 210, 220, 230]), th: pick([25, 30, 35]), u: pick([5, 6]), start: 280 });
      if (ready && restart) startOver();
    }
  });

  /* ---------- the five flat shots ---------- */
  var FKEY = 'physicslab.table.' + V + '-flat', flat = [];
  try { flat = JSON.parse(localStorage.getItem(FKEY)) || []; } catch (e) {}
  function saveFlat() { try { localStorage.setItem(FKEY, JSON.stringify(flat)); } catch (e) {} shotsShow(); }
  function shotsShow() {
    var box = $('shots'); box.innerHTML = ''; box.appendChild(PL.el('span', null, PL.t('j04.q1shots')));
    flat.forEach(function (R, i) {
      var s = PL.el('span', 'ltr', R.toFixed(3)), b = PL.el('button', 'pl-redo', '↻'); b.type = 'button';
      b.title = PL.t('j04.redoShot'); b.setAttribute('aria-label', PL.t('j04.redoShot') + ' ' + R.toFixed(3));
      b.addEventListener('click', function () { if (gun.busy()) return; flat.splice(i, 1); saveFlat(); bench('flat'); refresh(); PL.Redo.back($('fall')); });
      s.appendChild(b); box.appendChild(s);
    });
  }
  function mean(a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; }
  function half(a) { return (Math.max.apply(null, a) - Math.min.apply(null, a)) / 2; }

  /* ---------- question 2: the table ---------- */
  function shots(r) { return [r.R1, r.R2, r.R3].filter(PL.isNum); }
  var t1 = PL.Table($('t1'), {
    id: V + '-angles', noAdd: true,
    onRedo: function (key, row) { bench('level'); gun.angle(+PL.parse(row.th)); PL.Redo.back($('fall')); },
    columns: [
      { key: 'th', label: 'j04.colTh', unit: '°', decimals: 0 },
      { key: 'R1', label: 'j04.colR1', unit: 'm', decimals: 3, redo: true }, { key: 'R2', label: 'j04.colR2', unit: 'm', decimals: 3, redo: true }, { key: 'R3', label: 'j04.colR3', unit: 'm', decimals: 3, redo: true },
      { key: 'Rm', label: 'j04.colRm', unit: 'm', input: true, decimals: 3, check: function (r) { var s = shots(r); return s.length === 3 ? mean(s) : NaN; }, tol: function () { return 0.0011; } }
    ],
    onChange: function () { if (ready) { gun.refresh(); refresh(); } }
  });
  function row(a) { return t1.rows().filter(function (r) { return r.th === a; })[0]; }
  function addShot(r) {
    var rows = t1.raw(), w = rows.filter(function (x) { return +PL.parse(x.th) === r.th; })[0];
    if (!w) { w = { th: String(r.th), R1: '', R2: '', R3: '' }; rows.push(w); }
    w[!w.R1 ? 'R1' : !w.R2 ? 'R2' : 'R3'] = r.R.toFixed(3);
    rows.sort(function (a, b) { return PL.parse(a.th) - PL.parse(b.th); }); t1.setRows(rows);
  }

  /* ---------- the apparatus: part 1 flat, part 2 at an angle; the student may change parts at any time ---------- */
  var gun = PL.LauncherPanel($('fall'), {
    id: V, engine: engine, angles: ANG,
    marks: function (m, a) { if (m === 'flat') return flat; var r = row(a); return r ? shots(r) : []; },
    need: function (m) { return m === 'flat' ? 5 : 3; },
    onReading: function (r) {
      if (r.mode === 'flat') { flat.push(r.R); saveFlat(); refresh(); } else { if (picked) pred.lock(); addShot(r); predShow(); }
    }
  });
  // the prediction is one optional line: it never holds the apparatus back (Bandar, 2026-12-31)
  var picked = false, pred = PL.Tap($('pred'), { id: V + '-pred', q: 'j04.pr', opts: ['j04.pra', 'j04.prb', 'j04.prc'], onPick: function (yes) { picked = yes; } });
  function predShow() { $('pred').hidden = gun.mode() === 'flat' || (!picked && t1.raw().length > 0); }
  var tabs = $('parts').querySelectorAll('button');
  function bench(m) {
    gun.use(m); gun.refresh(); predShow(); $('need').textContent = PL.t(m === 'flat' ? 'j04.needFlat' : 'j04.needLevel');
    tabs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.part === m)); });
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { if (!gun.busy()) bench(b.dataset.part); }); });
  $('toGun').addEventListener('click', function () { PL.goTo($('parts')); });

  /* ---------- the answer boxes ---------- */
  function check(id, want, tol) { return PL.Check($(id), { id: V + '-' + id, want: want, tol: tol, onChange: function () { if (ready) checkAll(); } }); }
  function mm() { return 0.0011; }
  function full() { return flat.length === 5; }
  var cRm = check('rm', function () { return full() ? mean(flat) : NaN; }, mm), cRu = check('ru', function () { return full() ? half(flat) : NaN; }, mm);
  var cT = check('tf', function () { return Math.sqrt(2 * H / G); }, function () { return 0.002; });
  var cV1 = check('v1', function () { return cRm.ok() && cT.ok() ? cRm.value() / cT.value() : NaN; }, function () { return 0.012; });
  var cFar = check('far', function () { if (!tableOk()) return ''; return String(t1.rows().reduce(function (a, b) { return b.Rm > a.Rm ? b : a; }).th); });
  function law(a) { return cV1.value() * cV1.value() * Math.sin(2 * a * D2R) / G; }
  var cR = {}, cP = {};
  CMP.forEach(function (a) {
    cR[a] = check('c' + a, function () { return q1ok() ? law(a) : NaN; }, function (w) { return w * .006; });
  });
  CMP.forEach(function (a) {                              // after all three: a saved answer is checked as soon as its box is made
    cP[a] = check('p' + a, function () { return q3ok() ? Math.abs(cR[a].value() - row(a).Rm) / cR[a].value() * 100 : NaN; }, function () { return .06; });
  });
  var cOv = check('ov', function () { return q3ok() ? (apart().length ? 'no' : 'yes') : ''; });
  var BOX = [cRm, cRu, cT, cV1, cFar].concat(CMP.map(function (a) { return cR[a]; }), CMP.map(function (a) { return cP[a]; }), [cOv]);

  function tableOk() { var r = t1.rows(); return r.length === ANG.length && r.every(function (x) { return shots(x).length === 3; }) && t1.allChecked(); }
  function q1ok() { return full() && cRm.ok() && cRu.ok() && cT.ok() && cV1.ok(); }
  function q2ok() { return tableOk() && cFar.ok(); }
  function every(c) { return CMP.every(function (a) { return c[a].ok(); }); }
  function q3ok() { return q1ok() && q2ok() && every(cR); }
  function q4ok() { return q3ok() && every(cP) && cOv.ok(); }
  function u1() { return Math.max(0.01, +(cV1.value() * half(flat) / mean(flat)).toFixed(2)); }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  function uM(a) { return Math.max(.001, r3(half(shots(row(a))))); }                       // measured: half the range
  function uC(a) { return r3(2 * u1() / cV1.value() * cR[a].value()); }                     // calculated: from the speed, R goes with v²
  function diff(a) { return r3(Math.abs(cR[a].value() - row(a).Rm)); }
  function apart() { return CMP.filter(function (a) { return diff(a) > uM(a) + uC(a) + 1e-9; }); }
  function wrote(a) { return a.items().every(function (x) { return x.a.length >= 10; }); }
  var disc = PL.Ask($('disc'), { id: V + '-disc', items: [{ q: 'j04.w1' }, { q: 'j04.w2' }] });
  var conc = PL.Ask($('conc'), { id: V + '-conc', items: [{ q: 'j04.w3', rows: 4 }] });
  ['disc', 'conc'].forEach(function (i) { $(i).addEventListener('input', function () { checkAll(); }); });

  /* ---------- steps after two wrong tries ---------- */
  var coT = PL.Coach($('tSteps'), { id: V + '-t', input: $('tf'), box: cT, onChange: function () { checkAll(); }, ready: function () { return true; }, steps: function () {
    return [
      { say: 'j04.c1', tex: 'h = \\tfrac{1}{2}\\, g\\, t^{2}' },
      { say: 'j04.c2', tex: '\\frac{' + OP('2') + '\\,h}{' + OP('g') + '} = t^{2}' },
      { say: 'j04.c3', tex: 't = \\sqrt{\\frac{2h}{g}}' },
      { say: 'j04.c4', tex: 't = \\sqrt{\\frac{2 \\times 1.00}{9.81}} = \\;?' }];
  } });
  var coC = PL.Coach($('cSteps'), { id: V + '-c30', input: $('c30'), box: cR[30], onChange: function () { checkAll(); }, ready: function () { return q1ok() && q2ok(); }, steps: function () {
    return [
      { say: 'j04.b1', tex: 'R = \\frac{v_0^{2}}{g}\\,\\sin 2\\theta' },
      { say: 'j04.b2', tex: 'R = \\frac{' + typed('v1') + '^{2}}{9.81}\\,\\sin (2 \\times 30^\\circ)' },
      { say: 'j04.b3', tex: 'R = \\frac{' + typed('v1') + '^{2}}{9.81} \\times ' + Math.sin(60 * D2R).toFixed(3) + ' = \\;?' }];
  } });

  /* ---------- feedback: one short sentence ---------- */
  function fb(id, key, good, vals) {
    var p = $(id); p.textContent = key ? PL.t(key, vals) : ''; p.className = 'pl-fb' + (key ? (good ? ' is-ok' : ' is-wrong') : '');
  }
  function bad(c) { return c.filled() && !c.ok(); }
  function vs(v) { return PL.iso(v.toFixed(2) + MS); }
  function feedback() {
    coT.update(); coC.update();
    if (bad(cRm)) fb('fb1', 'j04.fbMean'); else if (bad(cRu)) fb('fb1', 'j04.fbHalf'); else if (bad(cT)) fb('fb1', coT.say('j04.fbT')); else if (bad(cV1) && cRm.ok() && cT.ok()) fb('fb1', 'j04.fbV1');
    else if (q1ok()) fb('fb1', 'j04.fbV1ok', true, { v: PL.iso(pm(cV1.value(), u1())) }); else fb('fb1', null);
    fb('fb2', tableOk() && bad(cFar) ? 'j04.fbFar' : null);
    if (!q1ok() || !q2ok()) fb('fb3', null); else if (bad(cR[30])) fb('fb3', coC.say('j04.fbC')); else if (bad(cR[45]) || bad(cR[60])) fb('fb3', 'j04.fbC');
    else if (q3ok()) fb('fb3', 'j04.fbCok', true); else fb('fb3', null);
    if (!q3ok()) fb('fb4', null); else if (CMP.some(function (a) { return bad(cP[a]); })) fb('fb4', 'j04.fbPe'); else if (bad(cOv)) fb('fb4', 'j04.fbOv');
    else if (q4ok()) fb('fb4', apart().length ? 'j04.fbApart' : 'j04.fbAgree', true, { a: PL.iso(apart().join('°, ') + '°') }); else fb('fb4', null);
  }
  function pm(v, u) { return v.toFixed(2) + ' ± ' + u.toFixed(2) + MS; }
  function cmp() {
    var a = row(30).Rm, b = row(60).Rm, p = pred.items()[0].a;
    return (p ? PL.t('j04.cmpP', { p: p }) + ' ' : '') + PL.t('j04.cmp', { a: PL.iso(a.toFixed(3) + ' m'), b: PL.iso(b.toFixed(3) + ' m'), d: PL.iso((Math.abs(a - b) * 100).toFixed(1) + ' cm') });
  }
  var drawn = '';
  function curve(page) { return PL.RangeCurve({ v: cV1.value(), page: page, small: !page || $('curve').clientWidth < 520, pts: t1.rows().map(function (r) { return { th: r.th, R: r.Rm, u: uM(r.th) }; }) }); }
  function compare() {                                   // question 4: the curve is drawn again only when a number changes
    var s = curve(true); if (s !== drawn) { drawn = s; $('curve').innerHTML = s; }
    CMP.forEach(function (a) {
      function cell(id, v, u) { $(id + a).innerHTML = '<b class="ltr">' + v.toFixed(3) + '</b><small class="ltr">± ' + u.toFixed(3) + '</small>'; }
      cell('m', row(a).Rm, uM(a)); cell('k', cR[a].value(), uC(a)); $('d' + a).innerHTML = '<b class="ltr">' + diff(a).toFixed(3) + '</b>';
    });
  }

  /* ---------- everything in order ---------- */
  var had = false;
  function checkAll() {
    BOX.forEach(function (c) { c.test(); }); feedback();
    var ok = [q1ok(), q2ok(), q3ok(), q4ok(), sea.ok(), tableOk() && wrote(disc) && wrote(conc)];
    ok.forEach(function (d, i) { PL.Done('q' + (i + 1), d); });
    $('q1b').hidden = !flat.length; $('q1Need').hidden = !!flat.length;
    var on = ok[0] && ok[1]; $('q3b').hidden = !on; $('q3Lock').hidden = on;
    if (on) $('q3say').innerHTML = PL.t('j04.q3', { v: '<b>' + PL.iso(cV1.value().toFixed(2) + MS) + '</b>' });
    $('q4b').hidden = !ok[2]; $('q4Lock').hidden = ok[2]; if (ok[2]) compare();
    $('cmpP').textContent = tableOk() ? cmp() : PL.t('j04.cmpNo'); $('cmpP').className = tableOk() ? '' : 'pl-hint';
    $('qCount').textContent = PL.t('j04.qCount', { n: PL.iso(String(ok.filter(Boolean).length)) });
    $('redo').hidden = TEACH || !(flat.length || t1.raw().length);
    $('t1').classList.toggle('is-bare', !t1.raw().length); $('toGun').hidden = !t1.raw().length;
    if (ready && ok[0] && !had && !gun.busy()) bench('level');              // part 1 has just been finished: the launcher tilts for part 2
    had = ok[0];
    var all = ok.every(Boolean); $('report').hidden = !all; $('repLock').hidden = all;
  }
  function refresh() { checkAll(); }

  PL.Quiz($('quiz'), { questions: [1, 2, 3].map(function (i) {
    return { q: 'j04.k' + i, opts: ['a', 'b', 'c'].map(function (x) { return 'j04.k' + i + x; }), right: [2, 0, 1][i - 1], exp: 'j04.k' + i + 'e' };
  }) });

  /* ---------- figure 1, for the theory and the report ---------- */
  function apparatus(onPage) {
    function word(x, y, k, al) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (al || 'middle') + '" fill="#222">' + PL.t(k) + '</text>'; }
    function gun(x, y, a) {
      return '<path d="M' + x + ' ' + y + 'v36a36 36 0 0 1 -36 -36z" fill="#fff" stroke="#888"/><path d="M' + (x - 42) + ' ' + (y + 38) + 'h46" stroke="#333" stroke-width="4"/>' +
        '<g transform="rotate(' + -a + ' ' + x + ' ' + y + ')"><rect x="' + (x - 40) + '" y="' + (y - 7) + '" width="42" height="14" rx="3" fill="#2457D6"/><path d="M' + (x - 50) + ' ' + y + 'h10" stroke="#888" stroke-width="3"/></g>';
    }
    function arrow(x1, x2, y) { return '<path d="M' + x1 + ' ' + y + 'H' + x2 + 'M' + x1 + ' ' + (y - 4) + 'v8M' + x2 + ' ' + (y - 4) + 'v8" stroke="#2457D6"/>'; }
    function sym(x, y, t) { return '<text x="' + x + '" y="' + y + '" fill="#2457D6" font-style="italic" font-size="14" text-anchor="middle">' + t + '</text>'; }
    var svg = '<svg viewBox="0 0 340 338" font-size="11.5" font-family="IBM Plex Sans Arabic, sans-serif">' +
      // (a) flat, on a table
      '<path d="M20 74H108M30 74V148M98 74V148" stroke="#777" stroke-width="4"/><path d="M8 149H332" stroke="#999" stroke-width="2"/>' + gun(94, 34, 0) +
      '<path d="M96 34Q188 34 280 142" stroke="#2457D6" fill="none" stroke-dasharray="4 3"/><circle cx="280" cy="142" r="5" fill="#555"/><path d="M256 148.500h48" stroke="#333" stroke-width="4"/>' +
      '<path d="M94 72V160" stroke="#999" stroke-dasharray="3 3"/>' + arrow(94, 280, 160) + sym(200, 176, 'R') +
      '<path d="M318 34V147M314 34h8M314 147h8" stroke="#2457D6"/>' + sym(328, 95, 'h') + '<path d="M106 34H312" stroke="#999" stroke-dasharray="2 4"/>' +
      word(66, 18, 'j04.figGun') + word(26, 62, 'j04.figPro') + word(272, 128, 'j04.figPaper', 'end') + word(262, 176, 'j04.figTape') + word(14, 18, 'j04.figA') +
      // (b) at an angle, the bench at the height of the muzzle
      '<path d="M8 324H332" stroke="#999" stroke-width="2"/><path d="M48 300h50v22h-50z" fill="#777"/>' + gun(94, 262, 45) +
      '<path d="M140 270H320M152 270V322M308 270V322" stroke="#777" stroke-width="4"/><path d="M96 262Q188 160 280 262" stroke="#2457D6" fill="none" stroke-dasharray="4 3"/><circle cx="280" cy="262" r="5" fill="#555"/><path d="M258 268h44" stroke="#333" stroke-width="3"/>' +
      '<path d="M94 262H140M94 262L122 231" stroke="#999" stroke-dasharray="3 3"/><path d="M118 262A24 24 0 0 0 111 245" stroke="#2457D6" fill="none"/>' + sym(130, 253, 'θ') +
      arrow(94, 280, 284) + sym(200, 300, 'R') + word(230, 316, 'j04.figBench') + word(14, 222, 'j04.figB') + '</svg>';
    if (!onPage) return svg;
    return svg.replace(/(fill|stroke)="(#222|#333|#2457D6|#777|#888|#999|#555|#fff)"/g, function (m, p, c) {
      return 'style="' + p + ':var(' + (c === '#2457D6' ? '--c-accent' : c === '#222' || c === '#333' ? '--c-ink' : c === '#fff' ? '--c-band' : '--c-muted') + ')"';
    });
  }

  /* ---------- the report ---------- */
  function typed(id) { return PL.tidy($(id).value); }
  function num(v, d, u) { return PL.iso(v.toFixed(d) + (u || '')); }
  var UN = '\\ \\mathrm{m/s}', M = '\\ \\mathrm{m}', S = '\\ \\mathrm{s}';
  PL.Report($('report'), {
    labId: LAB, brand: 'j04.brand', title: 'j04.rTitle', marks: 10, practice: function (x) { return who.practice(x); },
    sections: [
      { title: 'lab.rIntro', items: [
        { label: 'j04.wAim', text: 'j04.goal' }, { label: 'j04.wApp', text: 'j04.rApp' }, { head: 'lab.rTheoryH' },
        { text: 'j04.rT1' }, { eqn: 'x = v_0 \\cos\\theta \\; t', n: 1 }, { eqn: 'y = v_0 \\sin\\theta \\; t - \\tfrac{1}{2}\\, g\\, t^{2}', n: 2 },
        { text: 'j04.rT2' }, { eqn: 't = \\sqrt{\\dfrac{2h}{g}}', n: 3 }, { eqn: 'v_0 = \\dfrac{R}{t}', n: 4 },
        { text: 'j04.rT3' }, { eqn: 'T = \\dfrac{2 v_0 \\sin\\theta}{g}', n: 5 }, { eqn: 'R = \\dfrac{v_0^{2}}{g}\\,\\sin 2\\theta', n: 6 }, { text: 'j04.rT4' }, { eqn: '\\text{PE} = \\dfrac{|\\,\\text{accepted} - \\text{measured}\\,|}{\\text{accepted}} \\times 100\\%', n: 7 },
        { label: 'j04.wPred', when: function () { return picked; }, text: function () { return PL.t(pred.locked() ? 'lab.rPredLocked' : 'lab.rPredOpen'); } }, { ask: pred, when: function () { return picked; } }] },
      { title: 'lab.rMethod', items: [{ two: [[{ list: ['j04.rM1', 'j04.rM2', 'j04.rM3', 'j04.rM4'] }], [{ fig: apparatus, below: 'j04.fig1' }]] }] },
      { title: 'lab.rFindings', items: [
        { block: 'j04.x1', marks: 2, items: [
          { text: function () { return PL.t('j04.rShots', { l: PL.iso(flat.map(function (x) { return x.toFixed(3); }).join(',  ') + ' m') }); } },
          { eq: function () { return ['\\bar{R} = ' + typed('rm') + ' \\pm ' + typed('ru') + M, 't = \\sqrt{\\dfrac{2 \\times 1.00}{9.81}} = ' + typed('tf') + S, 'v_0 = \\dfrac{\\bar{R}}{t} = \\dfrac{' + typed('rm') + '}{' + typed('tf') + '} = ' + typed('v1') + UN]; } },
          { key: function () { return 'v_0 = ' + cV1.value().toFixed(2) + ' \\pm ' + u1().toFixed(2) + UN; }, note: 'j04.uNote1' }] },
        { block: 'j04.x2', marks: 2, items: [{ table: t1, below: 'j04.tab1' }, { text: function () { return PL.t('j04.rFar', { a: PL.iso(cFar.value() + '°') }); } }] },
        { block: 'j04.x3', marks: 2, items: [{ sol: function () { return [{ say: 'j04.rCalc' }].concat(CMP.map(function (a) { return { tex: '\\theta = ' + a + '^\\circ:\\quad R = \\dfrac{' + typed('v1') + '^{2}}{9.81}\\,\\sin ' + 2 * a + '^\\circ = ' + typed('c' + a) + M }; })); } }] },
        { block: 'j04.x4', marks: 1, items: [
          { fig: function () { return curve(false); }, below: 'j04.fig2' },
          { sol: function () { return CMP.map(function (a) { return { tex: a + '^\\circ:\\quad \\text{PE} = \\dfrac{|\\,' + typed('c' + a) + ' - ' + row(a).Rm.toFixed(3) + '\\,|}{' + typed('c' + a) + '} \\times 100\\% = ' + typed('p' + a) + '\\%' }; }); } },
          { text: function () { return PL.t('j04.rUnc') + ' ' + PL.t(apart().length ? 'j04.rNo' : 'j04.rYes', { a: PL.iso(apart().join('°, ') + '°') }); } }] }] },
      { title: 'lab.rDiscuss', marks: 1, items: [{ text: function () { return cmp(); } }, { ask: disc }] },
      { title: 'j04.rApply', marks: 1, items: [
        { block: 'j04.ra', items: [
          { question: function () { var n = sea.numbers(); return PL.t('j04.rS1', { D: num(n.D, 0, ' m'), v: num(n.v, 0, ' m/s') }); } },
          { sol: function () { var n = sea.numbers(), th = sea.answers().th, half = '\\dfrac{\\sin^{-1}(' + (G * n.D / n.v / n.v).toFixed(3) + ')}{2}'; return [{ say: 'j04.rLaw' }, { tex: '\\sin 2\\theta = \\dfrac{gR}{v_0^{2}} = \\dfrac{9.81 \\times ' + n.D + '}{' + n.v + '^{2}} = ' + (G * n.D / n.v / n.v).toFixed(3) }, { tex: '\\theta = ' + (+th > 45 ? '90^\\circ - ' : '') + half + ' =', fin: th + '^\\circ' }]; } }] },
        { block: 'j04.rb', items: [
          { question: function () { var n = sea.numbers(); return PL.t('j04.rS2', { u: num(n.u, 0, ' m/s'), v: num(n.v, 0, ' m/s'), th: num(n.th, 0, '°') }); } },
          { sol: function () { var n = sea.numbers(), a = sea.answers();
            return [{ say: 'j04.rSea1' }, { tex: 'R = \\dfrac{' + n.v + '^{2}}{9.81}\\,\\sin ' + 2 * n.th + '^\\circ = ' + a.R + M }, { tex: 'T = \\dfrac{2 \\times ' + n.v + ' \\times \\sin ' + n.th + '^\\circ}{9.81} = ' + a.T + S },
              { say: 'j04.rSea2' }, { tex: 'd = u\\,T = ' + n.u + ' \\times ' + a.T + ' = ' + a.d + M }, { tex: 'x = R + d =', fin: a.x + M }]; } }] }] },
      { title: 'lab.rConclusion', marks: 1, items: [{ ask: conc }] }
    ]
  });

  // A new ID means new data: everything the student did goes
  function startOver() {
    flat = []; saveFlat(); t1.clear(); gun.reset(); pred.unlock(); disc.clear(); conc.clear(); coT.reset(); coC.reset(); sea.reset();
    BOX.forEach(function (c) { c.clear(); }); bench('flat'); refresh();
  }

  ready = true; shotsShow(); had = full() && q1ok(); bench(had ? 'level' : 'flat'); refresh();
  if (gun.mode() === 'level') { var nx = ANG.filter(function (a) { var r = row(a); return !r || shots(r).length < 3; })[0]; if (nx) gun.angle(nx); }
  if (TEACH) { $('teachBar').hidden = false; ['start', 'repSec'].forEach(function (id) { $(id).hidden = true; }); }
  PL.BusScene($('bus'));
  function rig() { $('rig').innerHTML = apparatus(true); }
  rig(); document.addEventListener('langchange', function () { rig(); shotsShow(); drawn = ''; bench(gun.mode()); setTimeout(checkAll, 0); });
  $('toP').addEventListener('click', function (e) { e.preventDefault(); PL.goTo($('practical')); });
})();
