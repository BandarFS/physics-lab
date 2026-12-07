/* ============================================================
   03.1.01 Physics 101, Lab 01: Measurement and uncertainty.
   Built from the template lab (nuclear/lab-02/lab.js):
     1. PL.Identity      start with the student ID (D15) → seed
     2. the object       an aluminium cylinder made from the seed (size, zero errors, mass)
     3. PL.GaugePanel    the virtual vernier and micrometer (js/engines/gauges.js)
     4. PL.FreeFallPanel hand timing against the digital timer (js/engines/freefall.js)
     5. PL.Table / PL.Uncertainty / PL.Ask / PL.Quiz / PL.Report   the shared tools
   This file only wires them together.
   ⚠️ VERIFY: the uncertainty rule "larger of s/√n and the least count", and
   the accepted density of aluminium (2.70 g/cm³). See 03.1.01.
   ============================================================ */
(function () {
  'use strict';
  var LAB = 'p101lab01';
  var $ = function (id) { return document.getElementById(id); };
  var RHO_AL = 2.70;                       // g/cm³, aluminium (CRC Handbook) ⚠️ VERIFY
  var LC_V = 0.02, LC_M = 0.01;            // least counts, mm
  var RHO = '4000*m/(pi*D^2*L)';           // m in g, D and L in mm → g/cm³
  var Y_HAND = 1.50;                       // Part B drop height, m

  /* ---------- 1 + 2. Student ID → seed → this student's cylinder ---------- */
  var obj = null, ff = null, ready = false;
  function make(seed) {
    var R = PL.Rand(LAB + '|' + seed);
    var L0 = R.range(35, 55), D0 = R.range(15, 25);
    var zv = [0.02, 0.04, 0.06][Math.floor(R.next() * 3)];
    var zm = [-0.02, -0.01, 0.01, 0.02, 0.03][Math.floor(R.next() * 5)];
    var m = Math.round(RHO_AL * Math.PI * D0 * D0 * L0 / 4 / 1000 * 100) / 100;   // g
    obj = {
      L0: L0, D0: D0, zv: zv, zm: zm, m: m,
      size: function (key, pos) {     // the real cylinder is not perfect: a little different at each place
        var r = R.child(key + '|' + pos).gauss();
        return key === 'L' ? L0 + 0.010 * r : D0 + 0.006 * r;
      }
    };
    ff = PL.FreeFall(PL.Rand(LAB + '|fall|' + seed));
  }
  var who = PL.Identity($('start'), {
    labId: LAB,
    onStart: function (seed, restart) {
      make(seed);
      if (ready) {
        if (restart) startOver();
        vern.setZero(obj.zv); mic.setZero(obj.zm);
        showMass(); results();
      }
    }
  });

  /* ---------- Prediction first (it locks at the first reading) ---------- */
  var pred = PL.Ask($('pred'), { id: LAB + '-pred', lockable: true, items: [{ q: 'm01.p1' }, { q: 'm01.p2' }] });
  function measured() { pred.lock(); }

  /* ---------- Tables ---------- */
  var t0 = PL.Table($('t0'), {
    id: LAB + '-zero', minRows: 1,
    columns: [
      { key: 'zv', label: 'm01.colZV', unit: 'mm', input: true, decimals: 2 },
      { key: 'zm', label: 'm01.colZM', unit: 'mm', input: true, decimals: 2 }
    ],
    onChange: results
  });
  var t1 = PL.Table($('t1'), {
    id: LAB + '-vernier', minRows: 5,
    columns: [
      { key: 'n', label: 'm01.colN', input: true },
      { key: 'L', label: 'm01.colL', unit: 'mm', input: true, decimals: 2 },
      { key: 'D', label: 'm01.colDv', unit: 'mm', input: true, decimals: 2 }
    ],
    onChange: results
  });
  var t2 = PL.Table($('t2'), {
    id: LAB + '-micrometer', minRows: 5,
    columns: [
      { key: 'n', label: 'm01.colN', input: true },
      { key: 'D', label: 'm01.colDm', unit: 'mm', input: true, decimals: 2 }
    ],
    onChange: results
  });
  // Put one reading into the first empty cell of a column (the panels call this)
  function fill(table, keys, key, value) {
    var rows = table.rows().map(function (r) {
      var raw = {}; keys.forEach(function (k) { raw[k] = PL.isNum(r[k]) ? String(r[k]) : ''; }); return raw;
    });
    var i = rows.findIndex(function (r) { return r[key] === ''; });
    if (i < 0) { var e = {}; keys.forEach(function (k) { e[k] = ''; }); rows.push(e); i = rows.length - 1; }
    rows[i][key] = String(value);
    if ('n' in rows[i] && rows[i].n === '') rows[i].n = String(i + 1);
    table.setRows(rows);
  }

  /* ---------- 3. The two instruments ---------- */
  var vern = PL.GaugePanel($('vern'), {
    type: 'vernier', zero: obj.zv,
    targets: [{ key: 'zero', label: 'gg.tZero' }, { key: 'L', label: 'm01.tL' }, { key: 'D', label: 'm01.tD' }],
    size: function (key, pos) { return obj.size(key, pos); },
    onReading: function (key, mm) {
      measured();
      if (key === 'zero') fill(t0, ['zv', 'zm'], 'zv', mm.toFixed(2));
      else fill(t1, ['n', 'L', 'D'], key, mm.toFixed(2));
    }
  });
  var mic = PL.GaugePanel($('mic'), {
    type: 'micrometer', zero: obj.zm,
    targets: [{ key: 'zero', label: 'gg.tZero' }, { key: 'D', label: 'm01.tD' }],
    size: function (key, pos) { return obj.size(key, pos + 100); },   // other places than the vernier's
    onReading: function (key, mm) {
      measured();
      if (key === 'zero') fill(t0, ['zv', 'zm'], 'zm', mm.toFixed(2));
      else fill(t2, ['n', 'D'], 'D', mm.toFixed(2));
    }
  });

  /* ---------- A3: results worked out from the tables ---------- */
  function showMass() { $('mass').textContent = PL.t('m01.mass', { m: PL.iso(obj.m.toFixed(2) + ' g') }); }
  function zeros() { var r = t0.rows()[0] || {}; return { v: r.zv, m: r.zm }; }
  // mean, s, s/√n and the lab's uncertainty: the larger of s/√n and the least count (⚠️ VERIFY)
  function quantity(values, lc, z) {
    var x = values.filter(PL.isNum);
    if (x.length < 2 || !PL.isNum(z)) return null;
    var s = PL.stats(x), se = s.sd / Math.sqrt(x.length);
    return { n: x.length, mean: s.mean, sd: s.sd, se: se, z: z, v: s.mean - z, u: Math.max(se, lc) };
  }
  function col(table, key) { return table.rows().map(function (r) { return r[key]; }); }
  function all() {
    var z = zeros();
    return {
      L: quantity(col(t1, 'L'), LC_V, z.v),
      Dv: quantity(col(t1, 'D'), LC_V, z.v),
      Dm: quantity(col(t2, 'D'), LC_M, z.m)
    };
  }
  function rho(D, L, zeroCorrected) {
    if (!D || !L) return null;
    var d = zeroCorrected === false ? D.mean : D.v, l = zeroCorrected === false ? L.mean : L.v;
    return PL.propagate(RHO, { m: { v: obj.m, u: 0.01 }, D: { v: d, u: D.u }, L: { v: l, u: L.u } });
  }
  function results() {
    if (!obj) return;
    var box = $('resA'), q = all();
    box.innerHTML = '';
    if (!q.L && !q.Dv && !q.Dm) { box.appendChild(PL.el('p', 'pl-hint', PL.t('m01.rNeed'))); return; }
    var tbl = PL.el('table', 'pl-table m01-res'), tr = PL.el('tr');
    ['m01.rQty', 'm01.rMean', 'm01.rZero', 'm01.rCorr', 'm01.rSD', 'm01.rSE', 'm01.rU'].forEach(function (k) { tr.appendChild(PL.el('th', null, PL.t(k))); });
    var th = PL.el('thead'); th.appendChild(tr); tbl.appendChild(th);
    var tb = PL.el('tbody');
    [['m01.colL', q.L], ['m01.colDv', q.Dv], ['m01.colDm', q.Dm]].forEach(function (p) {
      var r = PL.el('tr'), v = p[1];
      r.appendChild(PL.el('td', null, PL.t(p[0])));
      if (!v) { var td = PL.el('td', 'pl-hint', '—'); td.colSpan = 6; r.appendChild(td); }
      else [v.mean.toFixed(3), (v.z >= 0 ? '+' : '') + v.z.toFixed(2), v.v.toFixed(3), v.sd.toFixed(3), v.se.toFixed(3), PL.fmtU(v.v, v.u) + ' mm']
        .forEach(function (s, i) { var td = PL.el('td', i === 5 ? 'pl-num' : null); td.appendChild(PL.el('span', 'ltr', s)); r.appendChild(td); });
      tb.appendChild(r);
    });
    tbl.appendChild(tb); box.appendChild(tbl);
  }
  showMass();

  var calcA = PL.Uncertainty($('calcA'), { tabs: ['formula', 'compare', 'repeat'], formula: RHO, accepted: { v: RHO_AL, unit: 'g/cm³' } });
  $('fillRho').addEventListener('click', function () {
    var q = all(), msg = $('fillRhoMsg');
    if (!q.L || !q.Dm) { msg.textContent = PL.t('m01.fillNeed'); return; }
    msg.textContent = '';
    var vars = { m: { v: obj.m, u: 0.01 }, D: { v: q.Dm.v, u: q.Dm.u }, L: { v: q.L.v, u: q.L.u } };
    var r = PL.propagate(RHO, vars);
    calcA.set('formula', { formula: RHO, vars: vars });
    calcA.set('compare', { v: r.v, u: r.u, acc: RHO_AL, unit: 'g/cm³' });
  });

  /* ---------- Part B: hand timing ---------- */
  var t3 = PL.Table($('t3'), {
    id: LAB + '-hand', minRows: 3,
    columns: [
      { key: 'n', label: 'm01.colN', input: true },
      { key: 'h', label: 'm01.colHand', unit: 's', input: true, decimals: 2 },
      { key: 'e', label: 'm01.colDig', unit: 's', input: true, decimals: 4 },
      { key: 'd', label: 'm01.colDiff', unit: 's', compute: function (r) { return r.h - r.e; }, decimals: 3 }
    ],
    onChange: handResults
  });
  var calcB = PL.Uncertainty($('calcB'), { tabs: ['repeat', 'compare'] });
  PL.FreeFallPanel($('fall'), {
    engine: { time: function (y, k) { return ff.time(y, k); }, fallTime: function (y) { return ff.fallTime(y); }, get g() { return ff.g; } },
    mode: 'hand', y: Y_HAND, ymin: Y_HAND, ymax: Y_HAND, ystep: 0,
    onReading: function (r) {
      measured();
      var n = t3.rows().length + 1;
      t3.addRow({ n: n, h: r.hand.toFixed(2), e: r.t.toFixed(4) });
    }
  });
  function handStats() {
    var rows = t3.rows().filter(function (r) { return PL.isNum(r.h) && PL.isNum(r.e); });
    if (rows.length < 3) return null;
    var h = PL.stats(rows.map(function (r) { return r.h; })), e = PL.stats(rows.map(function (r) { return r.e; }));
    var se = h.sd / Math.sqrt(rows.length), off = h.mean - e.mean;
    return { n: rows.length, h: h, e: e, se: se, off: off, k: Math.abs(off) / Math.max(se, 1e-9),
             list: rows.map(function (r) { return r.h; }) };
  }
  function handLines() {
    var s = handStats();
    if (!s) return [];
    return [
      [PL.t('m01.bHand'), PL.fmtU(s.h.mean, s.se) + ' s   (n = ' + s.n + ')'],
      [PL.t('m01.bHandSD'), 's = ' + PL.fmt(s.h.sd, 2) + ' s'],
      [PL.t('m01.bDig'), PL.fmt(s.e.mean, 4) + ' s   (s = ' + PL.fmt(s.e.sd, 1) + ' s)'],
      [PL.t('m01.bOff'), (s.off >= 0 ? '+' : '') + PL.fmt(s.off, 2) + ' s'],
      [null, PL.t(s.k <= 1 ? 'lab.uIn1' : s.k <= 2 ? 'lab.uIn2' : 'lab.uOut', { k: PL.iso(PL.fmt(s.k, 2)) })]
    ];
  }
  var lastN = -1;
  function handResults() {
    var box = $('resB'), s = handStats();
    box.innerHTML = '';
    if (!s) { box.appendChild(PL.el('p', 'pl-hint', PL.t('m01.bNeed'))); return; }
    handLines().forEach(function (l) {
      if (!l[0]) { box.appendChild(PL.el('p', 'pl-verdict ' + (s.k <= 2 ? 'is-in' : 'is-out'), l[1])); return; }
      var p = PL.el('p', 'pl-res'); p.appendChild(PL.el('span', 'pl-res-k', l[0]));
      p.appendChild(PL.el('span', 'pl-res-v ltr', l[1])); box.appendChild(p);
    });
    if (s.n !== lastN) {           // hand the readings to the calculator too
      lastN = s.n;
      calcB.set('repeat', { readings: s.list.map(function (x) { return x.toFixed(2); }) });
      calcB.set('compare', { v: s.h.mean, u: s.se, acc: +s.e.mean.toFixed(4), unit: 's' });
    }
  }

  /* ---------- Written answers ---------- */
  var askA = PL.Ask($('askA'), { id: LAB + '-a', items: [{ q: 'm01.qa1' }, { q: 'm01.qa2' }, { q: 'm01.qa3' }] });
  var askB = PL.Ask($('askB'), { id: LAB + '-b', items: [{ q: 'm01.qb1' }, { q: 'm01.qb2' }, { q: 'm01.qb3' }] });
  var cer = PL.Ask($('cer'), { id: LAB + '-cer', items: [{ q: 'm01.c1', rows: 2 }, { q: 'm01.c2' }, { q: 'm01.c3' }, { q: 'm01.c4', rows: 2 }] });
  var imp = PL.Ask($('imp'), { id: LAB + '-imp', items: [{ q: 'm01.i1' }, { q: 'm01.i2' }] });
  var ext = PL.Ask($('ext'), { id: LAB + '-ext', items: [{ q: 'm01.e1' }, { q: 'm01.e2' }] });

  /* ---------- Test yourself and the report (D25 order) ---------- */
  var quiz = PL.Quiz($('quiz'), {
    questions: [1, 2, 3, 4, 5, 6].map(function (i, k) {
      return { q: 'm01.q' + i, opts: ['a', 'b', 'c'].map(function (x) { return 'm01.q' + i + x; }), right: [1, 1, 1, 1, 0, 1][k], exp: 'm01.q' + i + 'e' };
    })
  });

  function resultLines() {
    var out = [], q = all();
    out.push([PL.t('m01.colZV') + ' / ' + PL.t('m01.colZM'),
      (PL.isNum(zeros().v) ? zeros().v.toFixed(2) : '—') + ' mm   /   ' + (PL.isNum(zeros().m) ? zeros().m.toFixed(2) : '—') + ' mm']);
    if (q.L) out.push([PL.t('m01.colL'), 'L = ' + PL.fmtU(q.L.v, q.L.u) + ' mm']);
    if (q.Dv) out.push([PL.t('m01.colDv'), 'D = ' + PL.fmtU(q.Dv.v, q.Dv.u) + ' mm']);
    if (q.Dm) out.push([PL.t('m01.colDm'), 'D = ' + PL.fmtU(q.Dm.v, q.Dm.u) + ' mm']);
    out.push(['m', obj.m.toFixed(2) + ' ± 0.01 g']);
    var r = rho(q.Dm, q.L);
    if (r) {
      var k = Math.abs(r.v - RHO_AL) / r.u;
      out.push([PL.t('m01.resRho'), 'ρ = ' + PL.fmtU(r.v, r.u) + ' g/cm³']);
      out.push([PL.t('m01.resAcc'), RHO_AL.toFixed(2) + ' g/cm³']);
      out.push([null, PL.t(k <= 1 ? 'lab.uIn1' : k <= 2 ? 'lab.uIn2' : 'lab.uOut', { k: PL.iso(PL.fmt(k, 2)) }) + ' ' +
        PL.t('lab.uDiff', { d: PL.iso(PL.fmt(Math.abs(r.v - RHO_AL) / RHO_AL * 100, 2)) })]);
      var rv = rho(q.Dv, q.L), rz = rho(q.Dm, q.L, false);
      if (rv) out.push([PL.t('m01.resRhoV'), 'ρ = ' + PL.fmtU(rv.v, rv.u) + ' g/cm³']);
      if (rz) out.push([PL.t('m01.resNoZero'), 'ρ = ' + PL.fmtU(rz.v, rz.u) + ' g/cm³']);
    }
    return out.concat(handLines());
  }

  PL.Report($('report'), {
    labId: LAB,
    title: 'm01.reportTitle',
    practice: function (exportId) { return who.practice(exportId); },
    sections: [
      { title: 'lab.rAim', items: [{ text: 'm01.aim' }] },
      { title: 'lab.rPred', items: [{ ask: pred, pred: true }] },
      { title: 'lab.rTheory', items: [{ text: 'm01.th1' }, { text: 'm01.th2' }, { text: 'm01.th3' }, { text: 'm01.th4' }, { text: 'm01.th5' }, { text: 'm01.th6' }] },
      { title: 'lab.rProc', items: [{ text: 'm01.equip' }, { list: ['m01.s1', 'm01.s2', 'm01.s3', 'm01.s4', 'm01.s5', 'm01.s6', 'm01.s7', 'm01.s8'] }] },
      { title: 'lab.rData', items: [{ table: t0, caption: 'm01.t0' }, { table: t1, caption: 'm01.t1' }, { table: t2, caption: 'm01.t2' }, { table: t3, caption: 'm01.t3' }] },
      { title: 'lab.rAnalysis', items: [{ ask: askA, caption: 'm01.qaH' }, { ask: askB, caption: 'm01.qbH' }] },
      { title: 'lab.rResult', items: [{ lines: resultLines }] },
      { title: 'lab.rCER', items: [{ ask: cer }] },
      { title: 'lab.rImprove', items: [{ ask: imp }] },
      { title: 'lab.rExtra', items: [{ ask: ext }] },
      { title: 'lab.rQuiz', items: [{ quiz: quiz }] }
    ]
  });

  // A new ID means new data: clear the readings, open the prediction again
  function startOver() { t0.clear(); t1.clear(); t2.clear(); t3.clear(); pred.unlock(); }
  ready = true;
  results(); handResults();
  document.addEventListener('langchange', function () { showMass(); results(); handResults(); });
})();
