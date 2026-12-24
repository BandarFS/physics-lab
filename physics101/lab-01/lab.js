/* ============================================================
   03.1.01 Physics 101, Lab 01: Measurement and uncertainty.
   The clean lab template (D35–D39), copied from lab-02: the instruments
   only measure; the STUDENT works out every number, and the page checks it.
     1. PL.Identity      start with the student ID (D15) → seed
     2. the object       an aluminium cylinder made from the seed (size, zero errors, mass)
     3. PL.GaugePanel    the virtual vernier and micrometer (js/engines/gauges.js)
     4. PL.Table         the readings (they come from the instruments, not typed)
     5. PL.Check/PL.Done answer boxes and the circle beside each question
     6. PL.Steps         the density derivation with «التالي» (D36)
     7. PL.RampPanel     advanced: hand stopwatch against the digital timer (js/engines/ramp.js)
     8. PL.Ask / PL.Quiz / PL.Report   written answers, test yourself (optional), report (D25)
   Basic level: uncertainty = least count. s, s/√n and propagation are advanced only.
   ⚠️ VERIFY: accepted density of aluminium (2.70 g/cm³), the scatter of the
   cylinder's size (0.010 mm in L, 0.006 mm in D). See 03.1.01.
   ============================================================ */
(function () {
  'use strict';
  var LAB = 'p101lab01', V = LAB + '-v2';  // v2: new page layout, starts with fresh saved data
  var $ = function (id) { return document.getElementById(id); };
  var RHO_AL = 2.70;                       // g/cm³, aluminium (CRC Handbook) ⚠️ VERIFY
  var LC = { L: 0.02, Dv: 0.02, Dm: 0.01 };   // least counts, mm
  var NEED = { L: 5, Dv: 3, Dm: 5 };          // readings wanted
  var OP = PL.Steps.op;

  /* ---------- 1 + 2. Student ID → seed → this student's cylinder ---------- */
  var obj = null, rp = null, ready = false;
  function make(seed) {
    var R = PL.Rand(LAB + '|' + seed);
    var L0 = R.range(35, 55), D0 = R.range(15, 25);
    var zv = [0.02, 0.04, 0.06][Math.floor(R.next() * 3)];
    var zm = [-0.02, -0.01, 0.01, 0.02, 0.03][Math.floor(R.next() * 5)];
    var m = Math.round(RHO_AL * Math.PI * D0 * D0 * L0 / 4 / 1000 * 100) / 100;   // g
    obj = {
      zv: zv, zm: zm, m: m,
      size: function (key, pos) {     // the real cylinder is not perfect: a little different at each place
        var r = R.child(key + '|' + pos).gauss();
        return key === 'L' ? L0 + 0.010 * r : D0 + 0.006 * r;
      }
    };
    rp = PL.Ramp(PL.Rand(LAB + '|ramp|' + seed));
  }
  var who = PL.Identity($('start'), {
    labId: LAB,
    onStart: function (seed, restart) {
      make(seed);
      if (ready) {
        vern.setZero(obj.zv); mic.setZero(obj.zm);
        if (restart) startOver();
        showMass(); checkAll();
      }
    }
  });

  var pred = PL.Ask($('pred'), { id: V + '-pred', lockable: true, items: [{ q: 'm01.p1' }] });

  /* ---------- The tables: readings come from the instruments ---------- */
  var t0 = PL.Table($('t0'), {
    id: V + '-zero', noAdd: true,
    columns: [
      { key: 'zv', label: 'm01.colZV', unit: 'mm', decimals: 2 },
      { key: 'zm', label: 'm01.colZM', unit: 'mm', decimals: 2 }
    ],
    onChange: function () { checkAll(); }
  });
  var t1 = PL.Table($('t1'), {
    id: V + '-vernier', noAdd: true,
    columns: [
      { key: 'n', label: 'm01.colN' },
      { key: 'L', label: 'm01.colL', unit: 'mm', decimals: 2 },
      { key: 'D', label: 'm01.colDv', unit: 'mm', decimals: 2 }
    ],
    onChange: function () { checkAll(); }
  });
  var t2 = PL.Table($('t2'), {
    id: V + '-micrometer', noAdd: true,
    columns: [
      { key: 'n', label: 'm01.colN' },
      { key: 'D', label: 'm01.colDm', unit: 'mm', decimals: 2 }
    ],
    onChange: function () { checkAll(); }
  });
  function col(table, key) { return table.rows().map(function (r) { return r[key]; }).filter(PL.isNum); }
  function zero(key) { var r = t0.rows()[0]; return r && PL.isNum(r[key]) ? r[key] : NaN; }
  // Put one reading into the first empty cell of its column, and number the row
  function fill(table, keys, key, value) {
    var rows = table.raw();
    var i = rows.findIndex(function (r) { return !r[key]; });
    if (i < 0) { var e = {}; keys.forEach(function (k) { e[k] = ''; }); rows.push(e); i = rows.length - 1; }
    rows[i][key] = value;
    rows[i].n = String(i + 1);
    table.setRows(rows);
  }
  function setZero(key, value) {           // reading the zero again replaces it
    var r = t0.raw()[0] || { zv: '', zm: '' };
    r[key] = value; t0.setRows([r]);
  }
  function counts() {
    return { L: col(t1, 'L').length, Dv: col(t1, 'D').length, Dm: col(t2, 'D').length };
  }
  function allRead() {
    var c = counts();
    return PL.isNum(zero('zv')) && PL.isNum(zero('zm')) && c.L >= NEED.L && c.Dv >= NEED.Dv && c.Dm >= NEED.Dm;
  }

  /* ---------- 3. The two instruments ---------- */
  var vern = PL.GaugePanel($('vern'), {
    type: 'vernier', zero: obj.zv,
    targets: [{ key: 'zero', label: 'gg.tZero' }, { key: 'L', label: 'm01.tL', max: NEED.L }, { key: 'D', label: 'm01.tD', max: NEED.Dv }],
    size: function (key, pos) { return obj.size(key, pos); },
    done: function (key) { var c = counts(); return key === 'L' ? c.L : key === 'D' ? c.Dv : 0; },
    onReading: function (key, mm) {
      pred.lock();
      if (key === 'zero') setZero('zv', mm.toFixed(2));
      else fill(t1, ['n', 'L', 'D'], key, mm.toFixed(2));
    }
  });
  var mic = PL.GaugePanel($('mic'), {
    type: 'micrometer', zero: obj.zm,
    targets: [{ key: 'zero', label: 'gg.tZero' }, { key: 'D', label: 'm01.tD', max: NEED.Dm }],
    size: function (key, pos) { return obj.size(key, pos + 100); },   // other places than the vernier's
    done: function (key) { return key === 'D' ? counts().Dm : 0; },
    onReading: function (key, mm) {
      pred.lock();
      if (key === 'zero') setZero('zm', mm.toFixed(2));
      else fill(t2, ['n', 'D'], 'D', mm.toFixed(2));
    }
  });
  function showMass() { $('mass').textContent = PL.t('m01.mass', { m: PL.iso(obj.m.toFixed(2) + ' g') }); }

  /* ---------- helpers ---------- */
  function fb(id, key, good, vals) {
    var p = $(id); p.textContent = key ? PL.t(key, vals) : ''; p.className = 'pl-fb' + (key ? (good ? ' is-ok' : ' is-wrong') : '');
  }
  function td(text) { var c = PL.el('td'); c.appendChild(PL.el('span', 'ltr', text)); return c; }
  function box(label) { var b = PL.el('input', 'pl-box'); b.setAttribute('aria-label', label); return b; }
  function thead(table, keys) {        // only the header changes with the language; the boxes stay
    var old = table.querySelector('thead'); if (old) old.remove();
    var tr = PL.el('tr');
    keys.forEach(function (k) { tr.appendChild(PL.el('th', null, k.indexOf('m01.') === 0 ? PL.t(k) : k)); });
    var th = PL.el('thead'); th.appendChild(tr); table.insertBefore(th, table.firstChild);
  }
  var QTY = [
    { k: 'L', name: 'm01.colL', readings: function () { return col(t1, 'L'); }, z: function () { return zero('zv'); } },
    { k: 'Dv', name: 'm01.colDv', readings: function () { return col(t1, 'D'); }, z: function () { return zero('zv'); } },
    { k: 'Dm', name: 'm01.colDm', readings: function () { return col(t2, 'D'); }, z: function () { return zero('zm'); } }
  ];
  function mean(a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : NaN; }

  /* ---------- Question 1: mean, zero error, corrected value (one row per quantity) ---------- */
  var q1 = {}, nameCells = [];
  (function () {
    var T = $('q1T'), tb = PL.el('tbody'); T.appendChild(tb);
    QTY.forEach(function (q) {
      var tr = PL.el('tr'), name = PL.el('td'); nameCells.push([name, q.name]);
      tr.appendChild(name);
      var c = { mean: box(q.k + ' mean'), z: box(q.k + ' zero'), corr: box(q.k + ' corrected') };
      ['mean', 'z', 'corr'].forEach(function (k) { var cell = PL.el('td'); cell.appendChild(c[k]); tr.appendChild(cell); });
      tb.appendChild(tr);
      q1[q.k] = {
        mean: PL.Check(c.mean, { id: V + '-mean' + q.k, want: function () { return allRead() ? mean(q.readings()) : NaN; },
          tol: function () { return 0.0011; }, onChange: function () { checkAll(); } }),
        z: PL.Check(c.z, { id: V + '-z' + q.k, want: function () { return allRead() ? q.z() : NaN; },
          tol: function () { return 0.001; }, onChange: function () { checkAll(); } }),
        corr: PL.Check(c.corr, { id: V + '-corr' + q.k, want: function () {
            var a = q1[q.k]; return a && a.mean.ok() && a.z.ok() ? a.mean.value() - a.z.value() : NaN; },
          tol: function () { return 0.0011; }, onChange: function () { checkAll(); } })
      };
    });
  })();
  function q1head() {
    thead($('q1T'), ['m01.cQty', 'm01.cMean', 'm01.cZero', 'm01.cCorr']);
    nameCells.forEach(function (n) { n[0].textContent = PL.t(n[1]); });
  }
  function q1ok() { return allRead() && QTY.every(function (q) { var a = q1[q.k]; return a.mean.ok() && a.z.ok() && a.corr.ok(); }); }
  function corr(k) { return q1[k].corr.value(); }
  function q1feedback() {
    for (var i = 0; i < QTY.length; i++) {
      var a = q1[QTY[i].k];
      if (a.mean.filled() && !a.mean.ok()) return fb('fb1', 'm01.fbMean');
      if (a.z.filled() && !a.z.ok()) return fb('fb1', 'm01.fbZero');
      if (a.corr.filled() && !a.corr.ok()) return fb('fb1', 'm01.fbCorr');
    }
    fb('fb1', q1ok() ? 'm01.fb1Ok' : null, true);
  }

  /* ---------- Question 2: value ± uncertainty (least count), and which is more precise ---------- */
  var q2 = {}, nameCells2 = [];
  (function () {
    var T = $('q2T'), tb = PL.el('tbody'); T.appendChild(tb);
    QTY.forEach(function (q) {
      var tr = PL.el('tr'), name = PL.el('td'); nameCells2.push([name, q.name]);
      tr.appendChild(name);
      var v = box(q.k + ' value'), u = box(q.k + ' uncertainty'), cell = PL.el('td');
      cell.dir = 'ltr'; cell.className = 'm01-pm';
      cell.appendChild(v); cell.appendChild(PL.el('span', null, ' ± ')); cell.appendChild(u); cell.appendChild(PL.el('span', null, ' mm'));
      tr.appendChild(cell); tb.appendChild(tr);
      q2[q.k] = {
        v: PL.Check(v, { id: V + '-v' + q.k, want: function () { return q1ok() ? Math.round(corr(q.k) * 100) / 100 : NaN; },
          tol: function () { return 0.006; }, onChange: function () { checkAll(); } }),
        u: PL.Check(u, { id: V + '-u' + q.k, want: function () { return q1ok() ? LC[q.k] : NaN; },
          tol: function () { return 1e-6; }, onChange: function () { checkAll(); } })
      };
    });
  })();
  var cWhich = PL.Check($('which'), { id: V + '-which', want: function () { return 'm'; }, onChange: function () { checkAll(); } });
  function q2head() {
    thead($('q2T'), ['m01.cQty', 'x ± u']);
    nameCells2.forEach(function (n) { n[0].textContent = PL.t(n[1]); });
  }
  function q2ok() { return q1ok() && cWhich.ok() && QTY.every(function (q) { return q2[q.k].v.ok() && q2[q.k].u.ok(); }); }
  function q2feedback() {
    for (var i = 0; i < QTY.length; i++) {
      var a = q2[QTY[i].k];
      if (a.u.filled() && !a.u.ok()) return fb('fb2', 'm01.fbU');
      if (a.v.filled() && !a.v.ok()) return fb('fb2', q1ok() ? 'm01.fbR' : 'm01.needAll');
    }
    if (cWhich.filled() && !cWhich.ok()) return fb('fb2', 'm01.fbU');
    fb('fb2', q2ok() ? 'm01.fb2Ok' : null, true);
  }

  /* ---------- Question 3: derivation, then cm, volume, density, unit ---------- */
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
  function on() { checkAll(); }
  var cDcm = PL.Check($('dcm'), { id: V + '-dcm', want: function () { return q1ok() ? corr('Dm') / 10 : NaN; },
    tol: function () { return 0.0006; }, onChange: on });
  var cLcm = PL.Check($('lcm'), { id: V + '-lcm', want: function () { return q1ok() ? corr('L') / 10 : NaN; },
    tol: function () { return 0.0006; }, onChange: on });
  var cVol = PL.Check($('vol'), { id: V + '-vol', want: function () {
      return cDcm.ok() && cLcm.ok() ? Math.PI * Math.pow(cDcm.value(), 2) * cLcm.value() / 4 : NaN; },
    tol: function (w) { return Math.abs(w) * 0.005; }, onChange: on });
  var cRho = PL.Check($('rho'), { id: V + '-rho', want: function () { return cVol.ok() ? obj.m / cVol.value() : NaN; },
    tol: function (w) { return Math.abs(w) * 0.005; }, onChange: on });
  var cUn = PL.Check($('un'), { id: V + '-unit', want: function () { return 'g/cm³'; }, onChange: on });
  function q3ok() { return q1ok() && der.done() && cDcm.ok() && cLcm.ok() && cVol.ok() && cRho.ok() && cUn.ok(); }
  function q3feedback() {
    if ((cDcm.filled() && !cDcm.ok()) || (cLcm.filled() && !cLcm.ok())) return fb('fb3', 'm01.fbCm');
    if (cVol.filled() && !cVol.ok()) return fb('fb3', 'm01.fbV');
    if (cRho.filled() && !cRho.ok()) return fb('fb3', 'm01.fbRho');
    if (cUn.filled() && !cUn.ok()) return fb('fb3', 'm01.fbUnit');
    if (q3ok()) return fb('fb3', 'm01.fb3Ok', true, { r: PL.iso(PL.fmt(cRho.value(), 4) + ' g/cm³') });
    fb('fb3', null);
  }

  /* ---------- Question 4: which metal, and the percent error ---------- */
  var cMetal = PL.Check($('metal'), { id: V + '-metal', want: function () { return 'Al'; }, onChange: on });
  var cPm = PL.Check($('pm'), { id: V + '-pm', want: function () { return q3ok() ? cRho.value() : NaN; },
    tol: function () { return 0.006; }, onChange: on });
  var cPr = PL.Check($('pr'), { id: V + '-pr', want: function () { return cPm.ok() ? Math.abs(RHO_AL - cPm.value()) / RHO_AL * 100 : NaN; },
    tol: function (w) { return Math.max(0.02, Math.abs(w) * 0.02); }, onChange: on });
  function q4ok() { return q3ok() && cMetal.ok() && cPm.ok() && cPr.ok(); }
  function q4feedback() {
    $('q4b').hidden = !cMetal.ok();        // this part names the metal, so it waits for the student's choice
    if (cMetal.filled() && !cMetal.ok()) return fb('fb4', 'm01.fbMetal');
    if (cPm.filled() && !cPm.ok()) return fb('fb4', 'm01.fbPm');
    if (cPr.filled() && !cPr.ok()) return fb('fb4', 'm01.fbPr');
    if (q4ok()) return fb('fb4', 'm01.fb4Ok', true, { p: PL.iso(PL.fmt(cPr.value(), 2) + '%') });
    fb('fb4', null);
  }

  /* ---------- Question 5: conclusion ---------- */
  var cer = PL.Ask($('cer'), { id: V + '-cer', items: [{ q: 'm01.c1', rows: 2 }, { q: 'm01.c2' }, { q: 'm01.c3' }] });
  $('cer').addEventListener('input', function () { checkAll(); });
  function q5ok() { return cer.items().every(function (x) { return x.a.length >= 10; }); }

  /* ---------- Test yourself: optional, no circle, does not hold back the report ---------- */
  var quiz = PL.Quiz($('quiz'), {
    questions: [1, 2, 3].map(function (i) {
      return { q: 'm01.q' + i + 'q', opts: ['a', 'b', 'c'].map(function (x) { return 'm01.q' + i + x; }), right: 1, exp: 'm01.q' + i + 'e' };
    })
  });

  /* ---------- Advanced (a): s, s/√n and u for the 5 lengths ---------- */
  function sdL() { var s = PL.stats(col(t1, 'L')); return s.sd; }
  var cS = PL.Check($('sL'), { id: V + '-sL', want: function () { return q1ok() ? sdL() : NaN; },
    tol: function (w) { return Math.max(0.001, Math.abs(w) * 0.03); }, onChange: on });
  var cSE = PL.Check($('seL'), { id: V + '-seL', want: function () { return cS.ok() ? cS.value() / Math.sqrt(5) : NaN; },
    tol: function (w) { return Math.max(0.0005, Math.abs(w) * 0.02); }, onChange: on });
  var cUL = PL.Check($('uL'), { id: V + '-uL', want: function () { return cSE.ok() ? Math.max(cSE.value(), LC.L) : NaN; },
    tol: function () { return 0.001; }, onChange: on });
  function a1ok() { return cS.ok() && cSE.ok() && cUL.ok(); }
  function a1feedback() {
    if (cS.filled() && !cS.ok()) return fb('fbA1', 'm01.fbS');
    if (cSE.filled() && !cSE.ok()) return fb('fbA1', 'm01.fbSE');
    if (cUL.filled() && !cUL.ok()) return fb('fbA1', 'm01.fbUL');
    if (a1ok()) return fb('fbA1', 'm01.fbA1Ok', true, { u: PL.iso(PL.fmt(cUL.value(), 2) + ' mm') });
    fb('fbA1', null);
  }

  /* ---------- Advanced (b): propagation to the density ---------- */
  function relWant() {
    var D = corr('Dm'), L = corr('L');
    return Math.sqrt(Math.pow(0.01 / obj.m, 2) + Math.pow(2 * LC.Dm / D, 2) + Math.pow(LC.L / L, 2));
  }
  var cRel = PL.Check($('rel'), { id: V + '-rel', want: function () { return q3ok() ? relWant() : NaN; },
    tol: function (w) { return Math.abs(w) * 0.05; }, onChange: on });
  var cUr = PL.Check($('ur'), { id: V + '-ur', want: function () { return cRel.ok() ? cRho.value() * cRel.value() : NaN; },
    tol: function (w) { return Math.abs(w) * 0.05; }, onChange: on });
  function a2ok() { return q3ok() && cRel.ok() && cUr.ok(); }
  function verdict() {
    var k = Math.abs(cRho.value() - RHO_AL) / cUr.value();
    return PL.t(k <= 1 ? 'lab.uIn1' : k <= 2 ? 'lab.uIn2' : 'lab.uOut', { k: PL.iso(PL.fmt(k, 2)) });
  }
  function a2feedback() {
    if (cRel.filled() && !cRel.ok()) return fb('fbA2', 'm01.fbRel');
    if (cUr.filled() && !cUr.ok()) return fb('fbA2', 'm01.fbUr');
    if (a2ok()) return fb('fbA2', 'm01.fbA2Ok', true, { r: PL.iso(PL.fmtU(cRho.value(), cUr.value()) + ' g/cm³'), v: verdict() });
    fb('fbA2', null);
  }

  /* ---------- Advanced (c): hand stopwatch against the digital timer, on a slow ramp ---------- */
  var t3 = PL.Table($('t3'), {
    id: V + '-hand', noAdd: true,
    columns: [
      { key: 'n', label: 'm01.colN' },
      { key: 'h', label: 'm01.colHand', unit: 's', decimals: 2 },
      { key: 'e', label: 'm01.colDig', unit: 's', decimals: 3 },
      { key: 'd', label: 'm01.colDiff', unit: 's', compute: function (r) { return r.h - r.e; }, decimals: 2 }
    ],
    onChange: function () { handResults(); }
  });
  PL.RampPanel($('ramp'), {
    engine: { time: function (k) { return rp.time(k); }, get len() { return rp.len; }, get theta() { return rp.theta; } },
    onReading: function (r) {
      t3.addRow({ n: t3.rows().length + 1, h: r.hand.toFixed(2), e: r.t.toFixed(3) });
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
  var BOXES = [cWhich, cDcm, cLcm, cVol, cRho, cUn, cMetal, cPm, cPr, cS, cSE, cUL, cRel, cUr];
  function allBoxes() {
    var list = [];
    QTY.forEach(function (q) { list.push(q1[q.k].mean, q1[q.k].z, q1[q.k].corr, q2[q.k].v, q2[q.k].u); });
    return list.concat(BOXES);
  }
  function checkAll() {
    if (!ready) return;
    allBoxes().forEach(function (c) { c.test(); });
    q1feedback(); q2feedback(); q3feedback(); q4feedback(); a1feedback(); a2feedback();
    var r = allRead(), d1 = q1ok(), d2 = q2ok(), d3 = q3ok(), d4 = q4ok(), d5 = q5ok();
    PL.Done('q1', d1); PL.Done('q2', d2); PL.Done('q3', d3); PL.Done('q4', d4); PL.Done('q5', d5);
    $('q1Msg').hidden = r; $('q1Box').hidden = !r;
    $('q5Msg').hidden = d5;
    var open3 = d1 && der.done();
    $('q3b').hidden = !open3; $('q3Lock').hidden = open3;
    $('q3Lock').textContent = PL.t(d1 ? 'm01.q3Lock' : 'm01.aLock');
    $('a1Box').hidden = !d1; $('a1Lock').hidden = d1;
    $('a2Box').hidden = !d3; $('a2Lock').hidden = d3;
    $('rhoM').textContent = 'ρ = m ÷ V = ' + obj.m.toFixed(2) + ' ÷ V =';
    var all = d1 && d2 && d3 && d4 && d5;
    $('report').hidden = !all; $('repLock').hidden = all;
  }

  /* ---------- The report (D25 order) ---------- */
  function resultLines() {
    var out = [];
    if (q2ok()) QTY.forEach(function (q) {
      out.push([PL.t(q.k === 'L' ? 'm01.resL' : q.k === 'Dv' ? 'm01.resDv' : 'm01.resDm'),
        q2[q.k].v.value().toFixed(2) + ' ± ' + LC[q.k].toFixed(2) + ' mm']);
    });
    out.push([PL.t('m01.resM'), obj.m.toFixed(2) + ' ± 0.01 g']);
    if (q3ok()) {
      out.push([PL.t('m01.resV'), PL.fmt(cVol.value(), 4) + ' cm³']);
      out.push([PL.t('m01.resRho'), PL.fmt(cRho.value(), 4) + ' g/cm³']);
    }
    if (q4ok()) {
      out.push([PL.t('m01.resMetal'), PL.t('m01.mAl')]);
      out.push([PL.t('m01.resAcc'), RHO_AL.toFixed(2) + ' g/cm³']);
      out.push([PL.t('m01.resPd'), PL.fmt(cPr.value(), 2) + ' %']);
    }
    if (a2ok()) out.push([PL.t('m01.resU'), 'ρ = ' + PL.fmtU(cRho.value(), cUr.value()) + ' g/cm³']);
    return out.concat(handLines());
  }
  PL.Report($('report'), {
    labId: LAB,
    title: 'm01.reportTitle',
    practice: function (exportId) { return who.practice(exportId); },
    sections: [
      { title: 'lab.rAim', items: [{ text: 'm01.goal' }] },
      { title: 'lab.rPred', items: [{ ask: pred, pred: true }] },
      { title: 'lab.rTheory', items: [{ text: 'm01.rTh' }] },
      { title: 'lab.rProc', items: [{ text: 'm01.equip' }, { list: ['m01.s1', 'm01.s2', 'm01.s3', 'm01.s4'] }] },
      { title: 'lab.rData', items: [{ table: t0, caption: 'm01.t0' }, { table: t1, caption: 'm01.t1' }, { table: t2, caption: 'm01.t2' }, { table: t3, caption: 'm01.t3' }] },
      { title: 'lab.rAnalysis', items: [{ ask: askB, caption: 'm01.a3H' }] },
      { title: 'lab.rResult', items: [{ lines: resultLines }] },
      { title: 'lab.rCER', items: [{ ask: cer }] },
      { title: 'lab.rQuiz', items: [{ quiz: quiz }] }
    ]
  });

  // A new ID means new data: clear the readings and every answer box, open the prediction again
  function startOver() {
    t0.clear(); t1.clear(); t2.clear(); t3.clear(); pred.unlock();
    vern.reset(); mic.reset();
    allBoxes().forEach(function (c) { c.clear(); });
  }
  ready = true;
  q1head(); q2head(); showMass(); handResults(); checkAll();
  document.addEventListener('langchange', function () { setTimeout(function () { q1head(); q2head(); showMass(); handResults(); checkAll(); }, 0); });
})();
