/* ============================================================
   03.1.01 Physics 101, Lab 01: Measurement and uncertainty (the application: is this gold?)
   The classic lab page (D69, D72): theory with numbered equations, practical, closing, advanced.
   The instruments only measure; the STUDENT works out every number, and the page checks it.
     1. PL.Identity      start with the student ID (D15) → seed
     2. the piece        a gold-coloured cylinder made from the seed: its metal, size, zero errors, mass
     3. the guess        gold or not, locked at the first reading
     4. PL.GaugePanel    the virtual vernier and micrometer (js/engines/gauges.js)
     5. PL.Table         the readings (they come from the instruments, not typed)
     6. PL.Check/PL.Done answer boxes and the circle beside each question
     7. PL.Coach         volume and gold bar: two wrong tries open the derivation
     8. PL.Ask / PL.Quiz / PL.Report   discussion, conclusion, test yourself, report (D60),
        made twice: without and with the advanced part
   Basic level: uncertainty = least count for one reading, half the range for the mean of the
   five diameters (question 2, D64). s, s/√n and propagation are advanced only.
   Teaching view: teach.js (#teach).
   ⚠️ VERIFY: accepted densities and the size of the piece. See 03.1.01.
   ============================================================ */
(function () {
  'use strict';
  var TEACH = !!window.M01_TEACH, SEED = 'p101lab01';     // teaching view: a worked example under its own saved names (teach.js)
  var LAB = TEACH ? 'p101lab01demo' : SEED, V = LAB + '-v3';
  var $ = function (id) { return document.getElementById(id); };
  // Accepted densities, g/cm³. Au, Pb, Cu: NIST X-ray mass attenuation tables, table 1. Brass: C26000, Copper Development Association. ⚠️ VERIFY
  var RHO = { Au: 19.32, Pb: 11.35, Cu: 8.96, Br: 8.53 };
  var RHO_W = 19.30;                          // tungsten (same NIST table), advanced part
  var LC = { L: 0.02, Dv: 0.02, Dm: 0.01 };   // least counts, mm
  var OP = PL.Steps.op;

  /* ---------- 1 + 2. Student ID → seed → this student's piece ---------- */
  var obj = null, ready = false;
  function make(seed) {
    var R = PL.Rand(SEED + '|gold|' + seed);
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
  function showPiece() { $('massT').textContent = obj.m.toFixed(2) + ' g'; $('massL').textContent = 'm = ' + obj.m.toFixed(2) + ' g'; $('five').textContent = $('fiveA').textContent = fives().join(',  '); }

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

  /* ---------- Question 1: subtract the zero error, write ± the least count ---------- */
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

  /* ---------- Question 2: repeat, take the mean, half the range as its uncertainty ---------- */
  var cMean = PL.Check($('dm5'), { id: V + '-dm5', want: function () { return q1ok() ? PL.stats(obj.five).mean : NaN; }, tol: near(0.0006), onChange: on });
  var cHalf = PL.Check($('du5'), { id: V + '-du5', want: function () { var s = PL.stats(obj.five); return q1ok() ? (s.max - s.min) / 2 : NaN; }, tol: near(0.0006), onChange: on });
  function qrok() { return q1ok() && cMean.ok() && cHalf.ok(); }
  function dText() { return cMean.value().toFixed(3) + ' ± ' + cHalf.value().toFixed(3); }
  function qrfeedback() {
    if (cMean.filled() && !cMean.ok()) return fb('fbR', 'm01.fbMean');
    if (cHalf.filled() && !cHalf.ok()) return fb('fbR', 'm01.fbHalf');
    fb('fbR', qrok() ? 'm01.fbROk' : null, true, { d: qrok() ? PL.iso('D = ' + dText() + ' mm') : '' });
  }

  /* ---------- Question 3: centimetres, volume, density, unit ---------- */
  var cDcm = PL.Check($('dcm'), { id: V + '-dcm', want: function () { return qrok() ? cMean.value() / 10 : NaN; }, tol: near(0.0006), onChange: on });
  var cLcm = PL.Check($('lcm'), { id: V + '-lcm', want: function () { return qrok() ? corr('L') / 10 : NaN; }, tol: near(0.0006), onChange: on });
  var cVol = PL.Check($('vol'), { id: V + '-vol', want: function () {
    return cDcm.ok() && cLcm.ok() ? Math.PI * Math.pow(cDcm.value(), 2) * cLcm.value() / 4 : NaN; }, tol: rel(0.0012), onChange: on });          // 4 significant figures; π = 3.14 still passes
  var cRho = PL.Check($('rho'), { id: V + '-rho', want: function () { return cVol.ok() ? obj.m / cVol.value() : NaN; },
    tol: function (w) { return 0.0055 + 0.0004 * w; }, onChange: on });     // the second decimal place must be right: the uncertainty is there
  var cUn = PL.Check($('un'), { id: V + '-unit', want: function () { return 'g/cm³'; }, onChange: on });
  // No formula beside the boxes: they are equations (4) and (5) of the theory. Two wrong volumes open the derivation of (5)
  var coachVol = PL.Coach($('volSteps'), { id: V + '-vol', input: $('vol'), box: cVol, onChange: on, ready: function () { return cDcm.ok() && cLcm.ok(); }, steps: function () {
    return [
      { say: 'm01.d1', tex: 'V = \\pi r^{2} \\times L' },
      { say: 'm01.d2', tex: 'r^{2} = \\dfrac{D^{2}}{4} \\;\\Rightarrow\\; \\boxed{V = \\dfrac{\\pi D^{2} L}{4}}' }
    ];
  } });
  function q2ok() { return qrok() && cDcm.ok() && cLcm.ok() && cVol.ok() && cRho.ok() && cUn.ok(); }
  function q2feedback() {
    coachVol.update();
    if ((cDcm.filled() && !cDcm.ok()) || (cLcm.filled() && !cLcm.ok())) return fb('fb2', 'm01.fbCm');
    if (cVol.filled() && !cVol.ok()) return fb('fb2', coachVol.say('m01.fbV'));
    if (cRho.filled() && !cRho.ok()) return fb('fb2', 'm01.fbRho');
    if (cUn.filled() && !cUn.ok()) return fb('fb2', 'm01.fbUnit');
    if (q2ok()) return fb('fb2', 'm01.fb2Ok', true, { r: PL.iso(PL.fmt(cRho.value(), 4) + ' g/cm³') });
    fb('fb2', null);
  }

  /* ---------- Question 4: the verdict, percent error, conclusion ---------- */
  var cMetal = PL.Check($('metal'), { id: V + '-metal', want: function () { return q2ok() ? obj.metal : NaN; }, onChange: on });
  var cPm = PL.Check($('pm'), { id: V + '-pm', want: function () { return q2ok() ? cRho.value() : NaN; }, tol: near(0.006), onChange: on });
  var cPr = PL.Check($('pr'), { id: V + '-pr', want: function () { return cPm.ok() ? Math.abs(RHO[obj.metal] - cPm.value()) / RHO[obj.metal] * 100 : NaN; },
    tol: function (w) { return Math.max(0.02, Math.abs(w) * 0.02); }, onChange: on });
  function solved() { return q2ok() && cMetal.ok() && cPm.ok() && cPr.ok(); }
  function q3feedback() {
    if (cMetal.filled() && !cMetal.ok()) return fb('fb3', 'm01.fbMetal');
    if (cPm.filled() && !cPm.ok()) return fb('fb3', 'm01.fbPm');
    if (cPr.filled() && !cPr.ok()) return fb('fb3', 'm01.fbPr');
    if (solved()) {
      var gold = obj.metal === 'Au';
      return fb('fb3', gold ? 'm01.fb3Gold' : 'm01.fb3Not', true, { m: PL.t('m01.m' + obj.metal), p: PL.iso(PL.fmt(cPr.value(), 2) + '%'),
        g: guess ? PL.t((guess === 'yes') === gold ? 'm01.gRight' : 'm01.gWrong') : '' });
    }
    fb('fb3', null);
  }

  /* ---------- Question 5: discussion. 6: a gold bar. 7: conclusion ---------- */
  // Relative uncertainty of the density; D counts twice because it is squared
  function relU() { return Math.sqrt(Math.pow(0.01 / obj.m, 2) + Math.pow(2 * cHalf.value() / cMean.value(), 2) + Math.pow(LC.L / corr('L'), 2)); }
  function rhoU() { return Math.max(0.01, cRho.value() * relU()); }
  function wrote(ask) { return ask.items().every(function (x) { return x.a.length >= 10; }); }
  var disc = PL.Ask($('disc'), { id: V + '-disc', items: [{ q: 'm01.e1' }, { q: 'm01.e2' }, { q: 'm01.e3' }] });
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

  /* ---------- Test yourself: no circle, does not hold back the report ---------- */
  var quiz = PL.Quiz($('quiz'), {
    questions: [1, 2, 3].map(function (i) {
      return { q: 'm01.q' + i + 'q', opts: ['a', 'b', 'c'].map(function (x) { return 'm01.q' + i + x; }), right: [1, 0, 2][i - 1], exp: 'm01.q' + i + 'e' };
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
    PL.Done('qr', dr); $('qrb').hidden = !d1; $('qrLock').hidden = d1;   // question 2 on the page
    $('qCount').textContent = PL.t('m01.qCount', { n: PL.iso(String(ok.concat(dr).filter(Boolean).length)) });
    [['t1', t1], ['t2', t2]].forEach(function (t) { $(t[0]).classList.toggle('is-bare', !t[1].raw().length); });   // no clear button before the first reading
    $('q1Msg').hidden = read; $('q1Box').hidden = !read;
    QTY.forEach(function (q) { q1[q.k].xt.textContent = read ? q.x().toFixed(2) : ''; q1[q.k].zt.textContent = read ? q.z().toFixed(2) : ''; });
    $('q2b').hidden = !dr; $('q2Lock').hidden = dr;
    $('q3b').hidden = !d2; $('q3Lock').hidden = d2;
    var named = d2 && cMetal.ok(); $('pdBox').hidden = !named;
    if (named) { var a = RHO[obj.metal].toFixed(2); $('pdA').textContent = 'PE = | ' + a + ' −'; $('pdB').textContent = '| ÷ ' + a + ' × 100 ='; }
    $('a1Box').hidden = !d2; $('a1Lock').hidden = d2;
    var all = ok.every(Boolean), adv = all && a1ok() && a2ok();
    $('report').hidden = !all; $('repLock').hidden = all;
    $('reportAdv').hidden = !adv; $('repAdvLock').hidden = adv;
    $('redo').hidden = TEACH || !started();
  }

  /* ---------- The report: the scientific template (D60) ---------- */
  var GCC = '\\ \\mathrm{g/cm^3}';
  function piece() {
    return '<svg viewBox="0 0 250 120" font-size="13" font-family="IBM Plex Sans Arabic, sans-serif"><path d="M60 30H190A11 26 0 0 1 190 82H60" fill="#EBC761" stroke="#8A6116"/><ellipse cx="60" cy="56" rx="11" ry="26" fill="#F7DE8C" stroke="#8A6116"/>' +
      '<path d="M60 100H190M60 95v10M190 95v10M30 30V82M25 30h10M25 82h10" stroke="#2457D6" fill="none"/><g fill="#2457D6" font-style="italic" text-anchor="middle"><text x="125" y="116">L</text><text x="16" y="61">D</text></g><text x="125" y="61" fill="#222" font-style="italic" text-anchor="middle">m</text></svg>';
  }
  // Figure 2: the two instruments, both closed on the same piece
  function rig() {
    var ink = 'var(--c-ink,#222)', out = '" stroke="' + ink + '" stroke-width="1.2"/>', s = '', i;
    function box(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + out; }
    function poly(d, c) { return '<path d="' + d + 'Z" fill="' + c + out; }
    function tick(x, y, Y) { return 'M' + x + ' ' + y + 'V' + Y; }
    function word(x, y, k) { return '<text x="' + x + '" y="' + y + '">' + PL.t('m01.' + k) + '</text>'; }
    function lead(d) { return '<path d="' + d + '" stroke="var(--c-accent,#2457D6)" fill="none"/>'; }
    function coin(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="25" fill="#EBC761" stroke="#8A6116" stroke-width="1.4"/>'; }
    // vernier: beam, fixed jaw, sliding jaw with the vernier scale
    s += poly('M24 34H352V60H62V112H50L24 82', '#CBD1DA') + poly('M112 60H238V80H142V88L124 112H112', '#9AA4B2') + coin(87, 87);
    var t = '', v = ''; for (i = 0; i <= 28; i++) t += tick(62 + i * 10, i % 5 ? 53 : 48, 60);
    for (i = 0; i <= 12; i++) v += tick(112 + i * 9.8, 60, i % 5 ? 66 : 70);
    s += '<path d="' + t + v + '" stroke="#1b2130" stroke-width="1" fill="none"/>';
    s += lead('M300 34V24') + word(300, 18, 'figBeam') + lead('M200 80V94') + word(200, 108, 'figVern') + lead('M56 112L78 128M118 112L96 128') + word(87, 142, 'figJaws');
    // micrometer: frame, anvil and spindle, sleeve with its scale, thimble
    s += '<path d="M50 206C44 292 158 292 158 212" fill="none" stroke="#6F7988" stroke-width="15"/>' + box(38, 194, 24, 18, '#CBD1DA') + box(112, 195, 48, 16, '#CBD1DA') + coin(87, 203);
    s += box(152, 187, 84, 32, '#CBD1DA') + poly('M232 184L244 178H318V228H244L232 222', '#9AA4B2') + box(318, 194, 18, 18, '#6F7988');
    t = 'M168 203H232'; for (i = 0; i <= 6; i++) t += tick(174 + i * 9, i % 2 ? 203 : 196, i % 2 ? 210 : 203);
    for (i = 0; i <= 4; i++) t += 'M' + (i % 2 ? 236 : 234) + ' ' + (187 + i * 8) + 'H' + (i % 2 ? 246 : 252);
    s += '<path d="' + t + '" stroke="#1b2130" stroke-width="1" fill="none"/>';
    s += lead('M194 187V176') + word(194, 170, 'figSleeve') + lead('M282 228V240') + word(282, 255, 'figThimble');
    return '<svg viewBox="0 0 372 284" font-size="13" font-family="IBM Plex Sans Arabic, sans-serif" text-anchor="middle" fill="' + ink + '">' + s + '</svg>';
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
          { head: 'lab.rTheoryH' }, { text: 'm01.rT1' }, { eqn: 'x = x_r - z', n: 1 },
          { text: 'm01.rT1b' }, { eqn: '\\bar{D} = \\dfrac{D_1 + D_2 + \\cdots + D_n}{n} \\qquad u = \\dfrac{D_{\\max} - D_{\\min}}{2}', n: 2 },
          { text: 'm01.rT2' }, { eqn: '\\rho = \\dfrac{m}{V} \\qquad V = \\dfrac{\\pi D^2 L}{4}', n: 3 }, { text: 'm01.rT3' }, { label: 'm01.wPred', text: guessText }] },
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
            } }] }] }
      ]
    });
  }
  report('report', false);
  report('reportAdv', true);

  // A new ID means a new piece: clear the readings, the guess and every answer
  function startOver() {
    t1.clear(); t2.clear(); setGuess(''); disc.clear(); cer.clear();
    try { localStorage.removeItem('physicslab.' + V + '.locked'); } catch (e) {}
    vern.reset(); mic.reset(); showGuess(); coachV.reset(); coachVol.reset();
    allBoxes().forEach(function (c) { c.clear(); });
  }
  function words() { q1words(); showPiece(); showGuess(); $('rig').innerHTML = rig(); checkAll(); }
  ready = true;
  words();
  $('toP').addEventListener('click', function (e) { e.preventDefault(); PL.goTo($('practical')); });
  if (TEACH) { $('teachBar').hidden = false; ['start', 'repSec', 'repAdv'].forEach(function (id) { $(id).hidden = true; }); }
  document.addEventListener('langchange', function () { setTimeout(words, 0); });
})();
