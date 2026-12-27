/* ============================================================
   03.1.01 Physics 101, Lab 01: Measurement and uncertainty (the application: is this gold?)
   The clean lab template (D35–D39), short version (2026-12-25): one question
   leads the page, 5 readings, 7 short questions. The instruments only
   measure; the STUDENT works out every number, and the page checks it.
     1. PL.Identity      start with the student ID (D15) → seed
     2. the piece        a gold-coloured cylinder made from the seed: its metal, size, zero errors, mass
     3. the guess        gold or not, locked at the first reading
     4. PL.GaugePanel    the virtual vernier and micrometer (js/engines/gauges.js)
     5. PL.Table         the readings (they come from the instruments, not typed)
     6. PL.Check/PL.Done answer boxes and the circle beside each question
     7. PL.Steps         the density derivation with «التالي» (D36)
     8. PL.RampPanel     advanced: hand stopwatch against the digital timer (js/engines/ramp.js)
     9. PL.Ask / PL.Quiz / PL.Report   discussion, conclusion, test yourself (optional), report (D60),
        made twice: without and with the advanced part
   Basic level: uncertainty = least count for one reading, half the range for the mean of the
   five diameters (question b, 2026-12-27). s, s/√n and propagation are advanced only.
   ⚠️ VERIFY: accepted densities and the size of the piece. See 03.1.01.
   ============================================================ */
(function () {
  'use strict';
  var LAB = 'p101lab01', V = LAB + '-v3';  // v3: new page and new data, starts with fresh saved answers
  var $ = function (id) { return document.getElementById(id); };
  // Accepted densities, g/cm³. Au, Pb, Cu: NIST X-ray mass attenuation tables, table 1. Brass: C26000, Copper Development Association. ⚠️ VERIFY
  var RHO = { Au: 19.32, Pb: 11.35, Cu: 8.96, Br: 8.53 };
  var RHO_W = 19.30;                          // tungsten (same NIST table), advanced part
  var LC = { L: 0.02, Dv: 0.02, Dm: 0.01 };   // least counts, mm
  var OP = PL.Steps.op;

  /* ---------- 1 + 2. Student ID → seed → this student's piece ---------- */
  var obj = null, rp = null, ready = false;
  function make(seed) {
    var R = PL.Rand(LAB + '|gold|' + seed);
    var metal = R.next() < 0.4 ? 'Au' : ['Pb', 'Cu', 'Br'][Math.floor(R.next() * 3)];
    var L0 = R.range(18, 24), D0 = R.range(9, 10.3);
    var zv = [0.02, 0.04, 0.06][Math.floor(R.next() * 3)], zm = [0.01, 0.02, 0.03, 0.04][Math.floor(R.next() * 4)];
    var m = Math.round(RHO[metal] * Math.PI * D0 * D0 * L0 / 4 / 1000 * 100) / 100;   // g
    // the diameter at five places: the first is the student's own reading, the others scatter by 0.012 mm,
    // zero already subtracted. Half the range is never below the least count, so repeating always shows something
    var five, k = 0, s;
    do {
      var r = R.child('five|' + k++); five = [0, 1, 2, 3, 4].map(function (i) { return Math.round((D0 + (i ? 0.012 * r.gauss() : 0)) * 100) / 100; });
      s = PL.stats(five);
    } while (!(s.sd < 0.02 && s.max - s.min > 0.025));
    obj = { metal: metal, L: L0, D: D0, zv: zv, zm: zm, m: m, five: five };
    rp = PL.Ramp(PL.Rand(LAB + '|ramp|' + seed));
  }
  PL.Redo($('redo'), { labId: LAB });
  var who = PL.Identity($('start'), {
    labId: LAB,
    onStart: function (seed, restart) {
      make(seed);
      if (ready) {
        vern.setZero(obj.zv); mic.setZero(obj.zm);
        if (restart) startOver();
        showPiece(); checkAll();
      }
    }
  });
  function fives() { return obj.five.map(function (x) { return x.toFixed(2); }); }
  function showPiece() { $('massT').textContent = obj.m.toFixed(2) + ' g'; $('five').textContent = $('fiveA').textContent = fives().join(',  '); }

  /* ---------- 3. The guess: one tap, locked at the first reading ---------- */
  var GKEY = 'physicslab.guess.' + V, guess = '';
  try { guess = localStorage.getItem(GKEY) || ''; } catch (e) {}
  // the guess stays locked after the first reading, even if that reading is measured again
  function started() {
    var on = t1.rows().length > 0 || t2.rows().length > 0;
    try { if (on) localStorage.setItem('physicslab.' + V + '.locked', '1'); else on = localStorage.getItem('physicslab.' + V + '.locked') === '1'; } catch (e) {}
    return on;
  }
  function setGuess(g) { guess = g; try { if (g) localStorage.setItem(GKEY, g); else localStorage.removeItem(GKEY); } catch (e) {} }
  function showGuess() {
    var box = $('guess'), lock = started(); box.innerHTML = '';
    [['yes', 'm01.gYes'], ['no', 'm01.gNo']].forEach(function (g) {
      var b = PL.el('button', 'pl-chip', PL.t(g[1])); b.type = 'button'; b.disabled = lock;
      b.setAttribute('aria-pressed', guess === g[0] ? 'true' : 'false');
      b.addEventListener('click', function () { setGuess(g[0]); showGuess(); });
      box.appendChild(b);
    });
    $('guessMsg').textContent = PL.t(lock ? 'm01.gLocked' : 'm01.gOpen');
  }
  function guessText() { return PL.t(guess === 'yes' ? 'm01.gYes' : guess === 'no' ? 'm01.gNo' : 'm01.gNone'); }

  /* ---------- 5. The tables: one row each, filled by the instruments ---------- */
  function table(id, name, cols, again) {
    return PL.Table($(id), {
      id: V + '-' + name, noAdd: true, noDel: true,
      columns: cols.map(function (c) { return { key: c[0], label: c[1], unit: 'mm', decimals: 2, redo: true }; }),
      onRedo: again,
      onChange: function () { if (ready) { showGuess(); checkAll(); } }
    });
  }
  var t1 = table('t1', 'vernier', [['zero', 'm01.colZV'], ['L', 'm01.colL'], ['D', 'm01.colDv']], function (k) { vern.redo(k); PL.Redo.back($('vern')); });
  var t2 = table('t2', 'micrometer', [['zero', 'm01.colZM'], ['D', 'm01.colDm']], function (k) { mic.redo(k); PL.Redo.back($('mic')); });
  function got(t, key) { var r = t.rows()[0]; return r ? r[key] : NaN; }
  function put(t, key, mm) { var r = t.raw()[0] || {}; r[key] = mm.toFixed(2); t.setRows([r]); }
  function allRead() { return ['zero', 'L', 'D'].every(function (k) { return PL.isNum(got(t1, k)); }) && PL.isNum(got(t2, 'zero')) && PL.isNum(got(t2, 'D')); }

  /* ---------- 4. The two instruments ---------- */
  function gauge(id, type, zero, t, targets) {
    return PL.GaugePanel($(id), {
      type: type, zero: zero, targets: targets,
      size: function (key) { return obj[key]; },
      done: function (key) { return got(t, key); },
      onReading: function (key, mm) { put(t, key, mm); }
    });
  }
  var vern = gauge('vern', 'vernier', obj.zv, t1, [{ key: 'zero', label: 'gg.tZero' }, { key: 'L', label: 'm01.tL', shape: 'side' }, { key: 'D', label: 'm01.tD' }]);
  var mic = gauge('mic', 'micrometer', obj.zm, t2, [{ key: 'zero', label: 'gg.tZero' }, { key: 'D', label: 'm01.tD' }]);

  /* ---------- helpers ---------- */
  function on() { checkAll(); }
  function fb(id, key, good, vals) {
    var p = $(id); p.textContent = key ? PL.t(key, vals) : ''; p.className = 'pl-fb' + (key ? (good ? ' is-ok' : ' is-wrong') : '');
  }
  function box(label) { var b = PL.el('input', 'pl-box'); b.setAttribute('aria-label', label); return b; }
  function rel(k) { return function (w) { return Math.abs(w) * k; }; }
  function near(d) { return function () { return d; }; }

  /* ---------- Question (a): subtract the zero error, write ± the least count ---------- */
  var QTY = [
    { k: 'L', name: 'm01.colL', x: function () { return got(t1, 'L'); }, z: function () { return got(t1, 'zero'); } },
    { k: 'Dv', name: 'm01.colDv', x: function () { return got(t1, 'D'); }, z: function () { return got(t1, 'zero'); } },
    { k: 'Dm', name: 'm01.colDm', x: function () { return got(t2, 'D'); }, z: function () { return got(t2, 'zero'); } }
  ];
  var q1 = {};
  (function () {
    var tb = PL.el('tbody'); $('q1T').appendChild(tb);
    QTY.forEach(function (q) {
      var tr = PL.el('tr'), c = q1[q.k] = { name: PL.el('td'), xt: PL.el('span', 'ltr'), zt: PL.el('span', 'ltr') };
      var x = box(q.k + ' corrected'), u = box(q.k + ' uncertainty');
      tr.appendChild(c.name);
      [c.xt, c.zt, x, u].forEach(function (e) { var td = PL.el('td'); td.appendChild(e); tr.appendChild(td); });
      tb.appendChild(tr);
      c.x = PL.Check(x, { id: V + '-x' + q.k, want: function () { return allRead() ? q.x() - q.z() : NaN; }, tol: near(0.0011), onChange: on });
      c.u = PL.Check(u, { id: V + '-u' + q.k, want: function () { return allRead() ? LC[q.k] : NaN; }, tol: near(1e-6), onChange: on });
    });
  })();
  function q1words() {                 // only the words change with the language; the boxes stay
    var T = $('q1T'), old = T.querySelector('thead'), tr = PL.el('tr'), th = PL.el('thead'); if (old) old.remove();
    ['m01.cQty', 'm01.cRead', 'm01.cZero'].forEach(function (k) { tr.appendChild(PL.el('th', null, PL.t(k))); });
    ['x = xᵣ − z', '± u'].forEach(function (k) { var h = PL.el('th'); h.appendChild(PL.el('span', 'ltr', k)); tr.appendChild(h); });
    th.appendChild(tr); T.insertBefore(th, T.firstChild);
    QTY.forEach(function (q) { q1[q.k].name.textContent = PL.t(q.name); });
  }
  function corr(k) { return q1[k].x.value(); }
  function q1ok() { return allRead() && QTY.every(function (q) { return q1[q.k].x.ok() && q1[q.k].u.ok(); }); }
  function q1feedback() {
    for (var i = 0; i < QTY.length; i++) {
      var q = QTY[i], c = q1[q.k];
      if (c.x.filled() && !c.x.ok()) return fb('fb1', Math.abs(c.x.value() - q.x() - q.z()) < 0.0011 ? 'm01.fbPlus' : 'm01.fbCorr');
      if (c.u.filled() && !c.u.ok()) return fb('fb1', 'm01.fbU');
    }
    fb('fb1', q1ok() ? 'm01.fb1Ok' : null, true);
  }

  /* ---------- Question (b): repeat, take the mean, half the range as its uncertainty ---------- */
  var cMean = PL.Check($('dm5'), { id: V + '-dm5', want: function () { return q1ok() ? PL.stats(obj.five).mean : NaN; }, tol: near(0.0006), onChange: on });
  var cHalf = PL.Check($('du5'), { id: V + '-du5', want: function () { var s = PL.stats(obj.five); return q1ok() ? (s.max - s.min) / 2 : NaN; }, tol: near(0.0006), onChange: on });
  function qrok() { return q1ok() && cMean.ok() && cHalf.ok(); }
  function dText() { return cMean.value().toFixed(3) + ' ± ' + cHalf.value().toFixed(3); }
  function qrfeedback() {
    if (cMean.filled() && !cMean.ok()) return fb('fbR', 'm01.fbMean');
    if (cHalf.filled() && !cHalf.ok()) return fb('fbR', 'm01.fbHalf');
    fb('fbR', qrok() ? 'm01.fbROk' : null, true, { d: qrok() ? PL.iso('D = ' + dText() + ' mm') : '' });
  }

  /* ---------- Question (c): derivation, then cm, volume, density, unit ---------- */
  var der = PL.Steps($('der'), {
    id: V + '-der',
    steps: [
      { say: 'm01.d0', tex: '\\rho = \\dfrac{m}{V}' },
      { say: 'm01.d1', tex: 'V = \\pi r^{2} \\times L' },
      { say: 'm01.d2', tex: 'r = \\dfrac{D}{2} \\;\\Rightarrow\\; r^{2} = \\dfrac{D^{2}}{4} \\;\\Rightarrow\\; V = \\dfrac{\\pi D^{2} L}{4}' },
      { say: 'm01.d3', tex: '\\rho = \\dfrac{m}{' + OP('\\pi D^{2} L / 4') + '} \\;\\Rightarrow\\; \\boxed{\\rho = \\dfrac{4m}{\\pi D^{2} L}}' }
    ],
    onDone: function () { checkAll(); }
  });
  var cDcm = PL.Check($('dcm'), { id: V + '-dcm', want: function () { return qrok() ? cMean.value() / 10 : NaN; }, tol: near(0.0006), onChange: on });
  var cLcm = PL.Check($('lcm'), { id: V + '-lcm', want: function () { return qrok() ? corr('L') / 10 : NaN; }, tol: near(0.0006), onChange: on });
  var cVol = PL.Check($('vol'), { id: V + '-vol', want: function () {
    return cDcm.ok() && cLcm.ok() ? Math.PI * Math.pow(cDcm.value(), 2) * cLcm.value() / 4 : NaN; }, tol: rel(0.0012), onChange: on });          // 4 significant figures; π = 3.14 still passes
  var cRho = PL.Check($('rho'), { id: V + '-rho', want: function () { return cVol.ok() ? obj.m / cVol.value() : NaN; },
    tol: function (w) { return 0.0055 + 0.0004 * w; }, onChange: on });     // the second decimal place must be right: the uncertainty is there
  var cUn = PL.Check($('un'), { id: V + '-unit', want: function () { return 'g/cm³'; }, onChange: on });
  function q2ok() { return qrok() && der.done() && cDcm.ok() && cLcm.ok() && cVol.ok() && cRho.ok() && cUn.ok(); }
  function q2feedback() {
    if ((cDcm.filled() && !cDcm.ok()) || (cLcm.filled() && !cLcm.ok())) return fb('fb2', 'm01.fbCm');
    if (cVol.filled() && !cVol.ok()) return fb('fb2', 'm01.fbV');
    if (cRho.filled() && !cRho.ok()) return fb('fb2', 'm01.fbRho');
    if (cUn.filled() && !cUn.ok()) return fb('fb2', 'm01.fbUnit');
    if (q2ok()) return fb('fb2', 'm01.fb2Ok', true, { r: PL.iso(PL.fmt(cRho.value(), 4) + ' g/cm³') });
    fb('fb2', null);
  }

  /* ---------- Question (d): the verdict, percent error, conclusion ---------- */
  var cMetal = PL.Check($('metal'), { id: V + '-metal', want: function () { return q2ok() ? obj.metal : NaN; }, onChange: on });
  var cPm = PL.Check($('pm'), { id: V + '-pm', want: function () { return q2ok() ? cRho.value() : NaN; }, tol: near(0.006), onChange: on });
  var cPr = PL.Check($('pr'), { id: V + '-pr', want: function () { return cPm.ok() ? Math.abs(RHO[obj.metal] - cPm.value()) / RHO[obj.metal] * 100 : NaN; },
    tol: function (w) { return Math.max(0.02, Math.abs(w) * 0.02); }, onChange: on });
  function solved() { return q2ok() && cMetal.ok() && cPm.ok() && cPr.ok(); }
  function q3feedback() {
    if (cMetal.filled() && !cMetal.ok()) return fb('fb3', q2ok() ? 'm01.fbMetal' : 'm01.a1Lock');
    if (cPm.filled() && !cPm.ok()) return fb('fb3', 'm01.fbPm');
    if (cPr.filled() && !cPr.ok()) return fb('fb3', 'm01.fbPr');
    if (solved()) {
      var gold = obj.metal === 'Au';
      return fb('fb3', gold ? 'm01.fb3Gold' : 'm01.fb3Not', true, { m: PL.t('m01.m' + obj.metal), p: PL.iso(PL.fmt(cPr.value(), 2) + '%'),
        g: guess ? PL.t((guess === 'yes') === gold ? 'm01.gRight' : 'm01.gWrong') : '' });
    }
    fb('fb3', null);
  }

  /* ---------- Question (e): discussion. (f): a gold bar. (g): conclusion ---------- */
  // Relative uncertainty of the density; D counts twice because it is squared
  function relU() { return Math.sqrt(Math.pow(0.01 / obj.m, 2) + Math.pow(2 * cHalf.value() / cMean.value(), 2) + Math.pow(LC.L / corr('L'), 2)); }
  function rhoU() { return Math.max(0.01, cRho.value() * relU()); }
  function wrote(ask) { return ask.items().every(function (x) { return x.a.length >= 10; }); }
  var disc = PL.Ask($('disc'), { id: V + '-disc', items: [{ q: 'm01.e1' }, { q: 'm01.e2' }] });
  var cer = PL.Ask($('cer'), { id: V + '-cer', items: [{ q: 'm01.c2', rows: 3 }] });
  $('disc').addEventListener('input', on);
  $('cer').addEventListener('input', on);
  var cBar = PL.Check($('bv'), { id: V + '-bar', want: function () { return 1000 / RHO.Au; }, tol: near(0.6), onChange: on });
  function q4ok() { return solved() && wrote(disc); }
  function showU() {
    var open = solved(); $('q4b').hidden = !open; $('q4Lock').hidden = open;
    if (!open) return;
    var r = cRho.value(), u = +rhoU().toFixed(2);
    $('uVal').textContent = 'ρ = ' + r.toFixed(2) + ' ± ' + u.toFixed(2) + ' g/cm³';
    $('uRange').textContent = PL.t('m01.uRange', { a: PL.iso((r - u).toFixed(2)), b: PL.iso((r + u).toFixed(2) + ' g/cm³') });
  }
  // No formula beside the box: two tries, then the steps, then a new try
  var LAW = '\\rho = \\dfrac{m}{V}';
  var STEP_V = OP('V \\times') + ' \\rho = ' + OP('\\cancel{V} \\times') + ' \\dfrac{m}{\\cancel{V}} \\;\\Rightarrow\\; \\rho V = m';
  var coachV = PL.Coach($('barSteps'), { id: V + '-bar', input: $('bv'), box: cBar, onChange: on, steps: function () {
    return [
      { say: 'm01.v0', tex: LAW },
      { say: 'm01.v1', tex: STEP_V },
      { say: 'm01.v2', tex: '\\dfrac{\\cancel{\\rho}\\,V}{' + OP('\\cancel{\\rho}') + '} = \\dfrac{m}{' + OP('\\rho') + '} \\;\\Rightarrow\\; \\boxed{V = \\dfrac{m}{\\rho}}' },
      { say: 'm01.v3', tex: 'm = 1000\\ \\mathrm{g} \\;\\Rightarrow\\; V = \\dfrac{1000}{19.32} = \\;?' }
    ];
  } });
  function q5feedback() {
    coachV.update();
    fb('fb5', cBar.ok() ? 'm01.fbBarOk' : cBar.filled() ? coachV.say('m01.fbBar') : null, cBar.ok());
  }

  /* ---------- Test yourself: optional, no circle, does not hold back the report ---------- */
  var quiz = PL.Quiz($('quiz'), {
    questions: [1, 2, 3].map(function (i) {
      return { q: 'm01.q' + i + 'q', opts: ['a', 'b', 'c'].map(function (x) { return 'm01.q' + i + x; }), right: 1, exp: 'm01.q' + i + 'e' };
    })
  });

  /* ---------- Advanced (a): propagation; can the density separate gold from tungsten? ---------- */
  var cRel = PL.Check($('rel'), { id: V + '-rel', want: function () {
    return q2ok() ? relU() : NaN; }, tol: rel(0.05), onChange: on });
  var cUg = PL.Check($('ug'), { id: V + '-ug', want: function () { return cRel.ok() ? RHO.Au * cRel.value() : NaN; }, tol: rel(0.05), onChange: on });
  var cSep = PL.Check($('sep'), { id: V + '-sep', want: function () { return cUg.ok() ? (cUg.value() < RHO.Au - RHO_W ? 'yes' : 'no') : NaN; }, onChange: on });
  function a1ok() { return cRel.ok() && cUg.ok() && cSep.ok(); }
  function a1feedback() {
    if (cRel.filled() && !cRel.ok()) return fb('fbA1', 'm01.fbRel');
    if (cUg.filled() && !cUg.ok()) return fb('fbA1', 'm01.fbUg');
    var u = { u: PL.iso(PL.fmt(cUg.value(), 2)), r: PL.iso(PL.fmtU(cRho.value(), cRho.value() * cRel.value()) + ' g/cm³') };
    if (cSep.filled() && !cSep.ok()) return fb('fbA1', cUg.ok() ? 'm01.fbSep' : 'm01.fbUg', false, u);
    if (a1ok()) return fb('fbA1', 'm01.fbA1Ok', true, u);
    fb('fbA1', null);
  }

  /* ---------- Advanced (b): s, s/√n and u for five readings ---------- */
  var cS = PL.Check($('s5'), { id: V + '-s5', want: function () { return PL.stats(obj.five).sd; },
    tol: function (w) { return Math.max(0.0006, Math.abs(w) * 0.03); }, onChange: on });
  var cSE = PL.Check($('se5'), { id: V + '-se5', want: function () { return cS.ok() ? cS.value() / Math.sqrt(5) : NaN; },
    tol: function (w) { return Math.max(0.0005, Math.abs(w) * 0.02); }, onChange: on });
  var cU5 = PL.Check($('u5'), { id: V + '-u5', want: function () { return cSE.ok() ? Math.max(cSE.value(), LC.Dm) : NaN; }, tol: near(0.0005), onChange: on });
  function a2ok() { return cS.ok() && cSE.ok() && cU5.ok(); }
  function a2feedback() {
    if (cS.filled() && !cS.ok()) return fb('fbA2', 'm01.fbS');
    if (cSE.filled() && !cSE.ok()) return fb('fbA2', 'm01.fbSE');
    if (cU5.filled() && !cU5.ok()) return fb('fbA2', 'm01.fbU5');
    fb('fbA2', a2ok() ? 'm01.fbA2Ok' : null, true, { h: PL.iso(((PL.stats(obj.five).max - PL.stats(obj.five).min) / 2).toFixed(3) + ' mm') });
  }

  /* ---------- Advanced (c): hand stopwatch against the digital timer, on a slow ramp ---------- */
  var t3 = PL.Table($('t3'), {
    id: V + '-hand', noAdd: true, noDel: true, redoRow: true,
    onRedo: function () { PL.Redo.back($('ramp')); },
    columns: [
      { key: 'n', label: 'm01.colN' },
      { key: 'h', label: 'm01.colHand', unit: 's', decimals: 2, redo: true },
      { key: 'e', label: 'm01.colDig', unit: 's', decimals: 3 },
      { key: 'd', label: 'm01.colDiff', unit: 's', compute: function (r) { return r.h - r.e; }, decimals: 2 }
    ],
    onChange: function () { handResults(); }
  });
  PL.RampPanel($('ramp'), {
    engine: { time: function (k) { return rp.time(k); }, get len() { return rp.len; }, get theta() { return rp.theta; } },
    onReading: function (r) {
      t3.addRow({ n: t3.rows().reduce(function (a, x) { return Math.max(a, x.n || 0); }, 0) + 1, h: r.hand.toFixed(2), e: r.t.toFixed(3) });
    }
  });
  function handStats() {
    var rows = t3.rows().filter(function (r) { return PL.isNum(r.h) && PL.isNum(r.e); });
    if (rows.length < 3) return null;
    var h = PL.stats(rows.map(function (r) { return r.h; })), e = PL.stats(rows.map(function (r) { return r.e; }));
    var se = h.sd / Math.sqrt(rows.length), off = h.mean - e.mean;
    return { n: rows.length, h: h, e: e, se: se, off: off, k: Math.abs(off) / Math.max(se, 1e-9) };
  }
  function handLines() {
    var s = handStats();
    if (!s) return [];
    return [
      [PL.t('m01.bHand'), PL.fmtU(s.h.mean, s.se) + ' s   (n = ' + s.n + ')'],
      [PL.t('m01.bHandSD'), 's = ' + PL.fmt(s.h.sd, 2) + ' s'],
      [PL.t('m01.bDig'), s.e.mean.toFixed(3) + ' s   (s = ' + PL.fmt(s.e.sd, 1) + ' s)'],
      [PL.t('m01.bOff'), (s.off >= 0 ? '+' : '') + s.off.toFixed(2) + ' s']
    ];
  }
  function handResults() {
    var box = $('resB'), s = handStats();
    box.innerHTML = '';
    if (!s) { box.appendChild(PL.el('p', 'pl-hint', PL.t('m01.bNeed'))); return; }
    handLines().forEach(function (l) {
      var p = PL.el('p', 'pl-res'); p.appendChild(PL.el('span', 'pl-res-k', l[0]));
      p.appendChild(PL.el('span', 'pl-res-v ltr', l[1])); box.appendChild(p);
    });
  }
  var askB = PL.Ask($('askB'), { id: V + '-b', items: [{ q: 'm01.qb1' }, { q: 'm01.qb2' }] });

  /* ---------- Opening steps in order, circles, report ---------- */
  function allBoxes() {
    var list = [];
    QTY.forEach(function (q) { list.push(q1[q.k].x, q1[q.k].u); });
    return list.concat([cMean, cHalf, cDcm, cLcm, cVol, cRho, cUn, cMetal, cPm, cPr, cBar, cRel, cUg, cSep, cS, cSE, cU5]);
  }
  function checkAll() {
    if (!ready) return;
    allBoxes().forEach(function (c) { c.test(); });
    q1feedback(); qrfeedback(); q2feedback(); q3feedback(); showU(); q5feedback(); a1feedback(); a2feedback();
    var read = allRead(), d1 = q1ok(), dr = qrok(), d2 = q2ok(), ok = [d1, d2, solved(), q4ok(), cBar.ok(), wrote(cer)];
    ok.forEach(function (d, i) { PL.Done('q' + (i + 1), d); });
    PL.Done('qr', dr); $('qrb').hidden = !d1; $('qrLock').hidden = d1;   // question (b) on the page
    $('q4Msg').hidden = ok[3]; $('q6Msg').hidden = ok[5];
    $('q1Msg').hidden = read; $('q1Box').hidden = !read;
    QTY.forEach(function (q) { q1[q.k].xt.textContent = read ? q.x().toFixed(2) : ''; q1[q.k].zt.textContent = read ? q.z().toFixed(2) : ''; });
    var open2 = dr && der.done();
    $('q2b').hidden = !open2; $('q2Lock').hidden = open2;
    $('q2Lock').textContent = PL.t(dr ? 'm01.q2Lock' : 'm01.q2Need');
    $('rhoM').textContent = 'ρ = m ÷ V = ' + obj.m.toFixed(2) + ' ÷ V =';
    var named = d2 && cMetal.ok(); $('pdBox').hidden = !named;
    if (named) { var a = RHO[obj.metal].toFixed(2); $('pdA').textContent = 'PD = | ' + a + ' −'; $('pdB').textContent = '| ÷ ' + a + ' × 100 ='; }
    $('a1Box').hidden = !d2; $('a1Lock').hidden = d2;
    var all = ok.every(Boolean), adv = all && a1ok() && a2ok();
    $('report').hidden = !all; $('repLock').hidden = all;
    $('reportAdv').hidden = !adv; $('repAdvLock').hidden = adv;
  }

  /* ---------- The report: the scientific template (D60) ---------- */
  var GCC = '\\ \\mathrm{g/cm^3}';
  function piece() {
    return '<svg viewBox="0 0 250 120" font-size="13" font-family="IBM Plex Sans Arabic, sans-serif"><path d="M60 30H190A11 26 0 0 1 190 82H60" fill="#EBC761" stroke="#8A6116"/><ellipse cx="60" cy="56" rx="11" ry="26" fill="#F7DE8C" stroke="#8A6116"/>' +
      '<path d="M60 100H190M60 95v10M190 95v10M30 30V82M25 30h10M25 82h10" stroke="#2457D6" fill="none"/><g fill="#2457D6" font-style="italic" text-anchor="middle"><text x="125" y="116">L</text><text x="16" y="61">D</text></g><text x="125" y="61" fill="#222" font-style="italic" text-anchor="middle">m</text></svg>';
  }
  function val(k) { return corr(k).toFixed(2) + ' ± ' + LC[k].toFixed(2) + ' mm'; }
  function typed(id) { return PL.tidy($(id).value); }
  var ADD = PL.Report.add, CUT = PL.Report.cut, CUTADD = PL.Report.cutAdd, SO = PL.Report.SO;
  function report(host, advanced) {
    PL.Report($(host), {
      labId: LAB, brand: 'm01.brand', title: 'm01.rTitle', sub: 'm01.rSub', marks: 10, advanced: advanced, make: advanced ? 'lab.rMakeAdv' : null,
      practice: function (exportId) { return who.practice(exportId); },
      sections: [
        { title: 'lab.rIntro', items: [
          { label: 'm01.wAim', text: 'm01.rAim' }, { label: 'm01.wApp', text: 'm01.rApp' },
          { head: 'lab.rTheoryH' }, { text: 'm01.rT1' }, { text: 'm01.rT2' }, { text: 'm01.rT3' }, { label: 'm01.wPred', text: guessText }] },
        { title: 'lab.rMethod', items: [{ two: [[{ list: ['m01.rM1', 'm01.rM2', 'm01.rM3', 'm01.rM4'] }], [{ fig: piece, below: 'm01.fig' }]] }] },
        { title: 'lab.rFindings', items: [
          { block: 'm01.b1', marks: 1, items: [{ table: t1, below: 'm01.tab1' }, { table: t2, below: 'm01.tab2' }] },
          { block: 'm01.b2', marks: 1, items: [{ ink: true, note: 'm01.uIs', lines: function () {
            return [[PL.t('m01.rL'), val('L')], [PL.t('m01.rDv'), val('Dv')], [PL.t('m01.rDm'), val('Dm')], [PL.t('m01.rM'), obj.m.toFixed(2) + ' ± 0.01 g']];
          } }] },
          { block: 'm01.br', marks: 1, items: [
            { sol: function () {
              var f = obj.five, s = PL.stats(f);
              return [{ tex: '\\bar{D} = \\dfrac{' + fives().join(' + ') + '}{5} = ' + cMean.value().toFixed(3) },
                { tex: 'u = \\dfrac{' + s.max.toFixed(2) + ' - ' + s.min.toFixed(2) + '}{2} = ' + cHalf.value().toFixed(3) }];
            } },
            { key: function () { return 'D = ' + cMean.value().toFixed(3) + ' \\pm ' + cHalf.value().toFixed(3) + '\\ \\mathrm{mm}'; } }] },
          { block: 'm01.b3', marks: 2, items: [
            { eq: function () {
              return ['V = \\dfrac{\\pi D^2 L}{4} = \\dfrac{\\pi \\times (' + typed('dcm') + ')^2 \\times ' + typed('lcm') + '}{4} = ' + typed('vol') + '\\ \\mathrm{cm^3}',
                '\\rho = \\dfrac{m}{V} = \\dfrac{' + obj.m.toFixed(2) + '}{' + typed('vol') + '} = ' + typed('rho') + GCC];
            } },
            { key: function () { return '\\rho = ' + cRho.value().toFixed(2) + ' \\pm ' + rhoU().toFixed(2) + GCC; }, note: 'm01.uNote' }] },
          { block: 'm01.b4', marks: 1, items: [
            { sol: function () {
              var a = RHO[obj.metal].toFixed(2);
              return [{ say: function () { return PL.t('m01.rMetal', { m: PL.t('m01.m' + obj.metal), a: PL.iso(a + ' g/cm³') }); } },
                { tex: '\\dfrac{|\\,' + a + ' - ' + typed('pm') + '\\,|}{' + a + '} \\times 100\\% =', fin: typed('pr') + '\\%' }];
            } }] }] },
        { title: 'lab.rDiscuss', marks: 2, items: [{ ask: disc }] },
        { title: 'lab.rApply', marks: 1, items: [
          { question: 'm01.bar' },
          { sol: function () {
            return [{ say: 'm01.rLaw' }, { tex: LAW }, { say: 'm01.rSolveV' },
              { note: 'm01.v1', tex: ADD('V \\times') + ' \\rho = ' + CUTADD('V') + ADD(' \\times') + ' \\dfrac{m}{' + CUT('V') + '} ' + SO + ' \\rho V = m' },
              { note: 'm01.v2', tex: '\\dfrac{' + CUT('\\rho') + '\\,V}{' + CUTADD('\\rho') + '} = \\dfrac{m}{' + ADD('\\rho') + '} ' + SO + ' V = \\dfrac{m}{\\rho}' },
              { tex: 'V = \\dfrac{1000}{19.32} =', fin: typed('bv') + '\\ \\mathrm{cm^3}' }];
          } }] },
        { title: 'lab.rConclusion', marks: 1, items: [{ ask: cer }] },
        { title: 'lab.rAdvanced', marks: '+1', advanced: true, items: [
          { block: 'm01.a1H', items: [
            { eq: function () {
              return ['\\dfrac{u(\\rho)}{\\rho} = \\sqrt{\\left(\\tfrac{0.01}{' + obj.m.toFixed(2) + '}\\right)^2 + \\left(2 \\times \\tfrac{' + cHalf.value().toFixed(3) + '}{' + cMean.value().toFixed(3) + '}\\right)^2 + \\left(\\tfrac{0.02}{' + corr('L').toFixed(2) + '}\\right)^2} = ' + typed('rel'),
                'u(\\rho_{\\mathrm{Au}}) = 19.32 \\times ' + typed('rel') + ' = ' + typed('ug') + GCC];
            } },
            { text: function () { return PL.t(cSep.value() === 'yes' ? 'm01.rSepYes' : 'm01.rSepNo'); } }] },
          { block: 'm01.a2H', items: [
            { text: function () { return PL.t('m01.a2Do') + ' ' + PL.iso(fives().join(', ')); } },
            { eq: function () {
              return ['s = ' + typed('s5') + '\\ \\mathrm{mm} \\qquad \\dfrac{s}{\\sqrt{5}} = ' + typed('se5') + '\\ \\mathrm{mm} \\qquad u = ' + typed('u5') + '\\ \\mathrm{mm}'];
            } }] },
          { block: 'm01.a3H', when: handStats, items: [{ table: t3, below: 'm01.tab3' }, { lines: handLines }, { ask: askB }] }] }
      ]
    });
  }
  report('report', false);
  report('reportAdv', true);

  // A new ID means a new piece: clear the readings, the guess and every answer
  function startOver() {
    t1.clear(); t2.clear(); t3.clear(); setGuess(''); disc.clear(); cer.clear(); askB.clear();
    try { localStorage.removeItem('physicslab.' + V + '.locked'); } catch (e) {}
    vern.reset(); mic.reset(); showGuess(); coachV.reset();
    allBoxes().forEach(function (c) { c.clear(); });
  }
  function words() { q1words(); showPiece(); showGuess(); handResults(); checkAll(); }
  ready = true;
  words();
  document.addEventListener('langchange', function () { setTimeout(words, 0); });
})();
