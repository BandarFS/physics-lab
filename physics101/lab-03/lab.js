/* ============================================================
   03.1.03 Physics 101, Lab 03: Vectors and the force table.
   Copied from the pattern of physics101/lab-02/ (rules: 02.3_Lab_Page_Rules.md).
     1. PL.Identity         start with the student ID (D15) → seed → A, B, C, the lamp and the small hidden errors
     2. PL.ForceTablePanel  the apparatus (js/engines/forcetable.js). It serves question 1 (three equal
                            weights, one knob) and then question 2 (A and B hang, the student balances them with E)
     3. PL.VectorPaper      the scale drawing (paper.js), in the optional part
     4. PL.Check / PL.Done  answer boxes and circles; PL.Coach opens the steps after two wrong answers
     5. PL.Ask / PL.Report  written answers and the report (D60)
     6. PL.RopeScene, PL.KickScene   the box and the rope, the two players and the ball in the theory (rope.js, kick.js)
   Uncertainty of E: the change of mass that moves the ring out of the middle, up or down, the larger of the two.
   The angle: ± 0.5°, the smallest step of the scale.
   ⚠️ VERIFY: the friction of the pulleys (0.02 N) and the size of the hidden errors (up to 0.1° and 0.15 %).
   ============================================================ */
(function () {
  'use strict';
  var TEACH = !!window.V03_TEACH, SEED = 'p101lab03';     // teaching view: a worked example under its own saved names (teach.js)
  var LAB = TEACH ? 'p101lab03demo' : SEED, V = LAB + '-v1', FT = PL.ForceTable, G = FT.G, D = Math.PI / 180;
  var $ = function (id) { return document.getElementById(id); };
  function f2(v) { var s = Math.abs(v).toFixed(2); return (v < 0 && +s ? '−' : '') + s; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function N(v) { return PL.iso(f2(v) + ' N'); }
  var NM = { A: 'F<sub>1</sub>', B: 'F<sub>2</sub>' };      // the names on the page; inside the code the forces are A, B, C and E
  function deg(v) { return PL.iso(v + '°'); }

  /* ---------- 1. The student's forces ---------- */
  var S = null, ready = false;
  function sums(ks) { return ks.reduce(function (s, k) { var c = comp(k); return [s[0] + c[0], s[1] + c[1]]; }, [0, 0]); }
  function newton(k) { return S[k][1] / 1000 * G; }
  function comp(k) { return [newton(k) * Math.cos(S[k][0] * D), newton(k) * Math.sin(S[k][0] * D)]; }
  function polar(v) { return { R: Math.hypot(v[0], v[1]), t: Math.atan2(v[1], v[0]) / D }; }
  function forces(seed) {
    var R = PL.Rand(SEED + '|' + seed), p, q;
    function step(lo, hi, by) { return lo + by * Math.floor(R.range(0, (hi - lo) / by + 1)); }
    function small() { return [(R.range(0, 1) < 0.5 ? -1 : 1) * R.range(0.05, 0.1), 1 + R.range(-0.0015, 0.0015)]; }
    do {                                                     // R fits on the paper and on the table, and leans to the right
      S = { A: [step(20, 40, 5), step(150, 250, 10)], B: [step(100, 130, 5), step(100, 200, 10)] };
      p = sums(['A', 'B']); q = polar(p);
    } while (p[0] < 0.5 || q.R < 2.1 || q.R > 2.9);
    S.C = [S.A[0] + 180, step(80, 120, 10)];                 // against A: the resultant gets smaller
    S.off = { A: small(), B: small() };
    S.lamp = { w: step(10, 20, 2), a: step(15, 25, 5) };
  }
  PL.Redo($('redo'), { labId: LAB });
  var who = PL.Identity($('start'), { labId: LAB, onStart: function (seed, again) { forces(seed); if (ready && again) startOver(); } });

  /* ---------- 2. The apparatus ---------- */
  var KEY = 'physicslab.table.' + V + '-bench', st = { E: [180, 150], twin: 60, seen: {} }, bench = 0;
  try { var old = JSON.parse(localStorage.getItem(KEY)); if (old && old.E) st = old; } catch (e) {}
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var panel = PL.ForceTablePanel($('table'), { onChange: function (s) {
    pred.lock();
    if (s.twin) st.twin = s.f.B[0] - s.f.A[0];
    else {
      st.E = s.f.E.slice();
      if (s.on) { var a = String(st.E[0]), l = st.seen[a] = st.seen[a] || []; if (l.indexOf(st.E[1]) < 0) l.push(st.E[1]); }   // where the student really saw the ring at rest
    }
    keep(); checkAll();
  } });
  var row = PL.el('div', 'pl-tap-row ft-tabs'), tap = PL.el('div'), need = PL.el('p', 'ft-need');
  [row, tap, need].forEach(function (x) { panel.side.appendChild(x); });
  var pred = PL.Tap(tap, { id: V + '-pred', q: 'v03.pq', opts: ['v03.pa', 'v03.pb'], onPick: function () { gate(); } });
  function gate() {
    var open = bench === 2 || !pred || !!pred.items()[0].a;
    if (!pred) return;
    $('table').classList.toggle('is-gated', !open); need.hidden = !open; tap.hidden = bench === 2;
  }
  function use(n) {
    bench = n;
    if (n === 1) panel.set({ f: { A: [90 - st.twin / 2, 100], B: [90 + st.twin / 2, 100], E: [270, 100] }, twin: true });
    else panel.set({ f: { A: S.A, B: S.B, E: st.E }, move: 'E', off: S.off });
    tabs(); gate();
  }
  function tabs() {
    need.innerHTML = PL.t(bench === 1 ? 'v03.need1' : 'v03.need2'); row.innerHTML = ''; row.hidden = !q1ok();
    [1, 2].forEach(function (n) {
      var b = PL.el('button', 'pl-chip', PL.t('v03.to' + n)); b.type = 'button'; b.setAttribute('aria-pressed', n === bench ? 'true' : 'false');
      b.addEventListener('click', function () { use(n); }); row.appendChild(b);
    });
  }

  /* ---------- small tables with answer boxes ---------- */
  function box(id, name) { var i = PL.el('input', 'pl-box'); i.id = id; i.setAttribute('aria-label', name); return i; }
  function word(v) { var x = PL.el('span', /[؀-ۿ]/.test(v) ? null : 'ltr'); x.innerHTML = v; return x; }   // our own words and numbers
  function table(id, head, rows) {
    var T = $(id), tr = PL.el('tr'), th = PL.el('thead'), tb = PL.el('tbody'); T.innerHTML = '';
    head.forEach(function (h) { var x = PL.el('th'); x.innerHTML = h[0]; if (h[1]) { x.appendChild(document.createTextNode(' ')); x.appendChild(PL.el('span', 'ltr pl-unit', '(' + h[1] + ')')); } tr.appendChild(x); });
    th.appendChild(tr); T.appendChild(th); T.appendChild(tb);
    rows.forEach(function (r) { var t = PL.el('tr'); r.forEach(function (v) { var d = PL.el('td'); d.appendChild(typeof v === 'string' ? word(v) : v); t.appendChild(d); }); tb.appendChild(t); });
  }
  var I = {}; ['mE', 'te', 'fA', 'fB', 'e1', 'fR', 'e3', 'xA', 'yA', 'xB', 'yB', 'xS', 'yS', 'c1', 'c2'].forEach(function (k) { I[k] = box(k, k); });
  function sy(t) { return t.replace(/([Fθm])_([A-Za-z0-9]+)/g, '$1<sub>$2</sub>'); }
  function tables() {
    table('tM', [[PL.t('v03.colF')], [PL.t('v03.colM'), 'g'], [PL.t('v03.colA'), '°'], ['F', 'N']], [
      [NM.A, String(S.A[1]), String(S.A[0]), I.fA], [NM.B, String(S.B[1]), String(S.B[0]), I.fB],
      [sy('F_E'), I.mE, I.te, I.e1], [sy('F_R'), '', I.e3, I.fR]]);
    $('tM').querySelector('tbody tr:last-child').className = 'ft-row-r';
  }
  function chk(el, id, want, tol) { return PL.Check(el, { id: V + '-' + id, want: want, tol: function () { return tol; }, onChange: function () { checkAll(); } }); }
  function fb(id, key, good, v) {
    var p = $(id); p.innerHTML = key ? PL.t(key, v) : ''; p.className = 'pl-fb' + (key ? (good ? ' is-ok' : ' is-wrong') : '');
  }
  // the first box that is filled and wrong gives its hint; then the good word if all are right
  function judge(id, list, ok, good, v) {
    for (var i = 0; i < list.length; i++) if (list[i][0].filled() && !list[i][0].ok()) return fb(id, list[i][1], false, list[i][2]);
    fb(id, ok && good ? good : null, true, v);
  }
  function all(list) { return list.every(function (c) { return c.ok(); }); }

  /* ---------- Question 1 ---------- */
  var cAb = chk($('ab'), 'ab', function () { return 120; }, 1.01);
  function q1ok() { return cAb.ok(); }

  /* ---------- Question 2: the range of E ---------- */
  function held(a, m) { return FT.balanced({ A: S.A, B: S.B, E: [a, m] }, S.off); }
  function moves() {                                         // how many grams, more or less, until the ring leaves the middle
    var a = cTe.value(), m = cM.value(), u = 1, d = 1;
    while (u < 30 && held(a, m + u)) u++; while (d < 30 && held(a, m - d)) d++;
    return Math.max(u, d);
  }
  // right only if the ring really rested there on this student's table
  var cM = chk(I.mE, 'mE', function () { var v = PL.parse(I.mE.value); return Object.keys(st.seen).some(function (a) { return st.seen[a].indexOf(v) >= 0; }) ? v : NaN; }, 1e-6);
  var cTe = chk(I.te, 'te', function () { var v = PL.parse(I.te.value), l = st.seen[String(v)] || []; return (cM.ok() ? l.indexOf(cM.value()) >= 0 : l.length) ? v : NaN; }, 1e-6);
  var cDm = chk($('dm'), 'dm', function () { return cM.ok() && cTe.ok() ? moves() : NaN; }, 1e-6);
  var cE = chk(I.e1, 'e1', function () { return cM.ok() ? cM.value() / 1000 * G : NaN; }, 0.0061);
  var cU = chk($('e2'), 'e2', function () { return cDm.ok() ? cDm.value() / 1000 * G : NaN; }, 0.0061);
  var cTr = chk(I.e3, 'e3', function () { return cTe.ok() ? cTe.value() - 180 : NaN; }, 0.01);
  var cFA = chk(I.fA, 'fA', function () { return newton('A'); }, 0.0061), cFB = chk(I.fB, 'fB', function () { return newton('B'); }, 0.0061);
  var cFR = chk(I.fR, 'fR', function () { return cE.ok() ? cE.value() : NaN; }, 0.0001);
  function q2ok() { return all([cFA, cFB, cM, cTe, cE, cTr, cFR, cDm, cU]); }

  /* ---------- Optional: the drawing ---------- */
  var paper = PL.VectorPaper($('paper'), { id: V + '-paper', onChange: function () { checkAll(); },
    forces: function () { return { A: { F: newton('A'), a: S.A[0] }, B: { F: newton('B'), a: S.B[0] } }; } });
  function drawn() { return paper.done() ? paper.R() : null; }
  var cD1 = chk($('d1'), 'd1', function () { var r = drawn(); return r ? r.len * paper.per() : NaN; }, 0.0201);
  var cD2 = chk($('d2'), 'd2', function () { var r = drawn(); return r ? r.ang : NaN; }, 1.01);
  function drawOk() { return paper.done() && all([cD1, cD2]); }

  /* ---------- Question 3: the components ---------- */
  function cc(k, i) { return chk(I['xy'[i] + k], 'xy'[i] + k, function () { return comp(k)[i]; }, 0.0151); }
  var cx = { xA: cc('A', 0), yA: cc('A', 1), xB: cc('B', 0), yB: cc('B', 1) };
  function parts() { return all([cFA, cFB, cx.xA, cx.yA, cx.xB, cx.yB]); }
  var cSx = chk(I.xS, 'xS', function () { return cx.xA.ok() && cx.xB.ok() ? cx.xA.value() + cx.xB.value() : NaN; }, 0.0051), cSy = chk(I.yS, 'yS', function () { return cx.yA.ok() && cx.yB.ok() ? cx.yA.value() + cx.yB.value() : NaN; }, 0.0051);
  function own() { return cSx.ok() && cSy.ok() ? polar([cSx.value(), cSy.value()]) : { R: NaN, t: NaN }; }
  var cR = chk(I.c1, 'c1', function () { return own().R; }, 0.0061), cT = chk(I.c2, 'c2', function () { return own().t; }, 0.16);
  function tx(v) { return f2(v).replace('−', '-'); }
  function sumTex(x, y) { return 'F_R = \\sqrt{(' + tx(x) + ')^2 + (' + tx(y) + ')^2}'; }
  function angTex(x, y) { return '\\theta_R = \\tan^{-1}\\!\\left(\\dfrac{' + tx(y) + '}{' + tx(x) + '}\\right)'; }

  /* The sum in four short steps. The first line shows how, the student does the rest.
     A step opens when the one before it is right, and the drawing beside it grows with it. */
  function show(k, f) { var F = k === 'A' ? cFA : cFB; return f2(F.value()) + '\\,\\' + f + ' ' + S[k][0] + '^\\circ'; }
  var STEPS = [
    ['v03.c1H', 'v03.c1S', 'is-x', [[function () { return 'F_{x1} = F_1\\cos\\theta_1 = ' + show('A', 'cos') + ' ='; }, 'xA', cx.xA], ['F_{x2} = F_2\\cos\\theta_2 =', 'xB', cx.xB], ['F_{Rx} = F_{x1} + F_{x2} =', 'xS', cSx]]],
    ['v03.c2H', 'v03.c2S', 'is-y', [['F_{y1} = F_1\\sin\\theta_1 =', 'yA', cx.yA], ['F_{y2} = F_2\\sin\\theta_2 =', 'yB', cx.yB], ['F_{Ry} = F_{y1} + F_{y2} =', 'yS', cSy]]],
    ['v03.c3H', 'v03.c3S', '', [['F_R = \\sqrt{F_{Rx}^2 + F_{Ry}^2} =', 'c1', cR]]],
    ['v03.c4H', 'v03.c4S', '', [['\\theta_R = \\tan^{-1}\\!\\left(\\dfrac{F_{Ry}}{F_{Rx}}\\right) =', 'c2', cT]]]
  ], stepEl = [], lineOne = null;
  function kat(el, tex) { if (el._t !== tex) { el._t = tex; window.katex.render(tex, el, { throwOnError: false }); } }
  function calcBuild() {
    var h = $('calc'); h.innerHTML = '';
    stepEl = STEPS.map(function (s) {
      var d = PL.el('div', 'ft-step'), t = PL.el('h4', s[2]), p = PL.el('p'); t.innerHTML = PL.t(s[0]); p.innerHTML = PL.t(s[1]); d.appendChild(t); d.appendChild(p);
      s[3].forEach(function (l, i) {
        var r = PL.el('div', 'ft-ln' + (i === 2 ? ' is-sum' : '')), q = PL.el('span'), u = PL.el('span', 'ft-u');
        if (typeof l[0] === 'string') kat(q, l[0]); else lineOne = [q, l[0]];
        u.appendChild(I[l[1]]); u.appendChild(PL.el('span', null, l[1] === 'c2' ? '°' : 'N')); r.appendChild(q); r.appendChild(u); d.appendChild(r);
      });
      h.appendChild(d); return d;
    });
  }
  function stepOk(i) { return all(STEPS[i][3].map(function (l) { return l[2]; })); }
  function calcUpdate() {
    var on = cFA.ok() && cFB.ok(), open = on;
    $('calcBox').hidden = !on; $('q3Lock').hidden = on;
    if (!on) return;
    kat(lineOne[0], lineOne[1]());
    stepEl.forEach(function (d, i) { d.hidden = !open; open = open && stepOk(i); });
    $('cFig').innerHTML = sumFig();
  }
  // the two forces from one point, as on the table; their components side by side on each axis; then the resultant
  function sumFig() {
    var a = comp('A'), b = comp('B'), x = a[0] + b[0], y = a[1] + b[1], K = 74, col = Math.max(a[0], x) + 0.3, L0 = Math.min(0, b[0]) - 0.42, top = Math.max(a[1], b[1], y) + 0.4, s = '';
    function X(v) { return ((v - L0) * K).toFixed(1); } function Y(v) { return ((top - v) * K).toFixed(1); }
    function ar(x1, y1, x2, y2, c, w) {
      var t = Math.atan2(y2 - y1, x2 - x1), n = Math.hypot(x2 - x1, y2 - y1), h = Math.min(n, 0.15), p = function (q) { return X(x2 - h * Math.cos(t + q)) + ' ' + Y(y2 - h * Math.sin(t + q)); };
      s += '<path d="M' + X(x1) + ' ' + Y(y1) + 'L' + X(x2 - h * 0.7 * Math.cos(t)) + ' ' + Y(y2 - h * 0.7 * Math.sin(t)) + '" stroke="' + c + '" stroke-width="' + w + '" fill="none"/><path d="M' + X(x2) + ' ' + Y(y2) + 'L' + p(0.42) + 'L' + p(-0.42) + 'Z" fill="' + c + '"/>';
    }
    function dash(x1, y1, x2, y2, c) { s += '<path d="M' + X(x1) + ' ' + Y(y1) + 'L' + X(x2) + ' ' + Y(y2) + '" stroke="' + c + '" stroke-dasharray="3 5" opacity=".6"/>'; }
    function tx(px, py, n, c) { s += '<text x="' + X(px) + '" y="' + Y(py) + '" fill="' + c + '">F<tspan font-size="70%" dy="4">' + n + '</tspan></text>'; }
    var CX = 'var(--f-x)', CY = 'var(--f-y)', r1 = -0.24, r2 = -0.62, r3 = -1, k1 = col, k2 = col + 0.42, k3 = col + 0.84;
    s += '<path d="M' + X(L0 + 0.1) + ' ' + Y(0) + 'H' + X(col - 0.08) + 'M' + X(0) + ' ' + Y(-0.1) + 'V' + Y(top - 0.12) + '" stroke="var(--c-muted)" stroke-width="1"/>';
    if (cx.xA.ok()) { dash(a[0], a[1], a[0], r1, CX); ar(0, r1, a[0], r1, CX, 4); tx(a[0] / 2, r1 - 0.24, 'x1', CX); }
    if (cx.xB.ok()) { dash(b[0], b[1], b[0], 0, CX); ar(a[0], r2, x, r2, CX, 4); tx((a[0] + x) / 2, r2 - 0.24, 'x2', CX); }
    if (cx.xB.ok() && cSx.ok()) { ar(0, r3, x, r3, CX, 7); tx(x / 2, r3 - 0.27, 'Rx', CX); }
    if (stepOk(0)) {
      if (cx.yA.ok()) { dash(a[0], a[1], k1, a[1], CY); ar(k1, 0, k1, a[1], CY, 4); tx(k1 + 0.21, a[1] / 2, 'y1', CY); }
      if (cx.yB.ok()) { ar(k2, a[1], k2, y, CY, 4); tx(k2 + 0.21, a[1] + b[1] / 2, 'y2', CY); }
      if (cSy.ok()) { ar(k3, 0, k3, y, CY, 7); tx(k3 + 0.25, y / 2, 'Ry', CY); }
    }
    ar(0, 0, a[0], a[1], 'var(--f-a)', 4); ar(0, 0, b[0], b[1], 'var(--f-b)', 4);
    tx(a[0] + 0.16 * (a[0] > x - 0.3 ? 0 : 1), a[1] + 0.16, '1', 'var(--f-a)'); tx(b[0] - 0.16, b[1] + 0.12, '2', 'var(--f-b)');
    if (stepOk(0) && stepOk(1)) {
      dash(x, 0, x, y, CY); dash(x, y, k3, y, CY);
      if (cR.ok()) { ar(0, 0, x, y, 'var(--f-r)', 6); tx(x - 0.02, y + 0.2, 'R', 'var(--f-r)'); }
      if (cR.ok() && cT.ok()) { var t = Math.atan2(y, x), q = 0.42, m = (t + S.A[0] * D) / 2; s += '<path d="M' + X(q) + ' ' + Y(0) + 'A' + q * K + ' ' + q * K + ' 0 0 0 ' + X(q * Math.cos(t)) + ' ' + Y(q * Math.sin(t)) + '" fill="none" stroke="var(--f-r)" stroke-width="1.6"/><text x="' + X(1.08 * Math.cos(m)) + '" y="' + (+Y(1.08 * Math.sin(m)) + 5) + '" fill="var(--f-r)">θ<tspan font-size="70%" dy="4">R</tspan></text>'; }
    }
    return '<svg viewBox="0 0 ' + ((k3 + 0.5 - L0) * K).toFixed(0) + ' ' + ((top + 1.42) * K).toFixed(0) + '" direction="ltr" role="img" aria-label="' + PL.t('v03.cAria') + '" font-size="16" font-weight="700" text-anchor="middle" stroke-linecap="round" font-family="IBM Plex Sans Arabic, sans-serif">' + s + '</svg>';
  }
  function compOk() { return parts() && all([cSx, cSy, cR, cT]); }

  /* ---------- Question 4: the comparison ---------- */
  function both() { return q2ok() && compOk(); }
  function agree() { return Math.abs(cE.value() - cR.value()) <= cU.value() + 1e-6; }
  function agreeT() { return Math.abs(cTr.value() - Math.round(cT.value() * 10) / 10) <= 0.5 + 1e-6; }
  var cPe = chk($('pe'), 'pe', function () { return both() ? Math.abs(cR.value() - cE.value()) / cR.value() * 100 : NaN; }, 0.11);
  var cIn = PL.Check($('inn'), { id: V + '-inn', want: function () { return both() ? (agree() ? 'y' : 'n') : ''; }, onChange: function () { checkAll(); } });
  var cIn2 = PL.Check($('inn2'), { id: V + '-inn2', want: function () { return both() ? (agreeT() ? 'y' : 'n') : ''; }, onChange: function () { checkAll(); } });
  function cmpOk() { return both() && cPe.ok() && cIn.ok() && cIn2.ok(); }

  /* ---------- Question 5: the lamp ---------- */
  function lampT() { return S.lamp.w / (2 * Math.sin(S.lamp.a * D)); }
  var cL = PL.Check($('tt'), { id: V + '-tt', want: lampT, tol: function (w) { return w * 0.012; }, onChange: function () { checkAll(); } });
  function lampTex() { return 'T = \\dfrac{' + S.lamp.w + '}{2\\sin ' + S.lamp.a + '^\\circ}'; }
  var coachT = PL.Coach($('tSteps'), { id: V + '-tt', input: $('tt'), box: cL, onChange: function () { checkAll(); }, steps: function () {
    return [{ say: 'v03.l1', tex: '\\Sigma F_y = 0' }, { say: 'v03.l2', tex: 'T\\sin ' + S.lamp.a + '^\\circ + T\\sin ' + S.lamp.a + '^\\circ - ' + S.lamp.w + ' = 0' }, { say: 'v03.l3', tex: lampTex() + ' = \\;?' }];
  } });
  function lamp() {
    var a = S.lamp.a * D, dy = 116 * Math.tan(a), y = 24 + dy, w = 1.5;
    $('lampQ').textContent = PL.t('v03.lampQ', { w: PL.iso(S.lamp.w + ' N'), a: deg(S.lamp.a) });
    function t(x, y, s) { return '<text x="' + x + '" y="' + y + '">' + s + '</text>'; }
    $('lamp').innerHTML = '<svg viewBox="0 0 300 ' + (y + 112) + '" role="img" aria-label="' + PL.t('v03.lampAria') + '" direction="ltr"><path d="M14 6H286" stroke="var(--c-muted)" stroke-width="6" stroke-linecap="round"/><path d="M34 6V24M266 6V24" stroke="var(--c-muted)" stroke-width="3"/>' +
      '<path d="M34 24L150 ' + y + 'L266 24" fill="none" stroke="#B08D4F" stroke-width="4"/><path d="M60 ' + y + 'H240" stroke="var(--c-muted)" stroke-dasharray="4 5"/>' +
      '<path d="M100 ' + y + 'A50 50 0 0 1 ' + (150 - 50 * Math.cos(a)) + ' ' + (y - 50 * Math.sin(a)) + 'M200 ' + y + 'A50 50 0 0 0 ' + (150 + 50 * Math.cos(a)) + ' ' + (y - 50 * Math.sin(a)) + '" fill="none" stroke="var(--c-ink)" stroke-width="' + w + '"/>' +
      '<path d="M150 ' + y + 'v20" stroke="var(--c-muted)" stroke-width="3"/><path d="M130 ' + (y + 44) + 'q2-24 20-24t20 24z" fill="#5F86C9"/><circle cx="150" cy="' + (y + 50) + '" r="13" fill="#F6CF62"/>' +
      '<g fill="var(--c-ink)" font-size="15" font-weight="600" text-anchor="middle">' + t(80, y + 19, S.lamp.a + '°') + t(220, y + 19, S.lamp.a + '°') + t(98, 24 + dy / 2 - 9 + 4, 'T') + t(202, 24 + dy / 2 - 9 + 4, 'T') + t(150, y + 88, S.lamp.w + ' N') + '</g></svg>';
  }

  /* ---------- Question 6 ---------- */
  var disc = PL.Ask($('disc'), { id: V + '-disc', items: [{ q: 'v03.w1' }] }), concl = PL.Ask($('concl'), { id: V + '-concl', items: [{ q: 'v03.w2' }] });
  ['disc', 'concl'].forEach(function (k) { $(k).addEventListener('input', function () { checkAll(); }); });
  function textOk() { return disc.items().concat(concl.items()).every(function (x) { return x.a.length >= 10; }); }

  /* ---------- After the report: one question for each aim ---------- */
  PL.Quiz($('quiz'), { questions: [
    { q: 'v03.z1', opts: ['v03.z1a', 'v03.z1b', 'v03.z1c'], right: 2, exp: 'v03.z1e' },
    { q: 'v03.z2', opts: ['v03.z2a', 'v03.z2b', 'v03.z2c'], right: 2, exp: 'v03.z2e' },
    { q: 'v03.z3', opts: ['v03.z3a', 'v03.z3b', 'v03.z3c'], right: 0, exp: 'v03.z3e' }
  ] });

  /* ---------- Optional: a third force ---------- */
  function total() { var c = comp('C'); return compOk() ? polar([cSx.value() + r2(c[0]), cSy.value() + r2(c[1])]) : { R: NaN, t: NaN }; }
  var cX1 = chk($('x1'), 'x1', function () { return total().R; }, 0.0151), cX2 = chk($('x2'), 'x2', function () { return total().t; }, 0.4);
  var coachX = PL.Coach($('xSteps'), { id: V + '-x1', input: $('x1'), box: cX1, onChange: function () { checkAll(); }, ready: compOk, steps: function () {
    var c = comp('C').map(r2), x = cSx.value() + c[0], y = cSy.value() + c[1];
    return [{ say: 'v03.x1', tex: 'F_{x3} = ' + tx(c[0]) + '\\ \\mathrm{N} \\qquad F_{y3} = ' + tx(c[1]) + '\\ \\mathrm{N}' },
      { say: 'v03.x2', tex: 'F_{Rx} = ' + tx(x) + ' \\qquad F_{Ry} = ' + tx(y) }, { say: 'v03.x3', tex: sumTex(x, y) + ' = \\;? \\qquad ' + angTex(x, y) + ' = \\;?' }];
  } });
  function xok() { return cX1.ok() && cX2.ok(); }
  var panel2 = null;
  function extra() {
    var on = xok(); $('cTry').hidden = !on; $('table2').hidden = !on;
    if (!on) { panel2 = null; return; }
    if (panel2) return;
    panel2 = PL.ForceTablePanel($('table2'), {}); panel2.set({ f: { A: S.A, B: S.B, C: S.C, E: st.E }, move: 'E' });
  }

  /* ---------- Circles, words, report ---------- */
  var ALL = [cAb, cM, cDm, cTe, cE, cU, cTr, cFA, cFB, cFR, cD1, cD2, cx.xA, cx.yA, cx.xB, cx.yB, cSx, cSy, cR, cT, cPe, cIn, cIn2, cL, cX1, cX2], was1 = false;
  function checkAll() {
    if (!ready) return;
    ALL.forEach(function (c) { c.test(); });
    [coachT, coachX].forEach(function (c) { c.update(); }); calcUpdate();
    var ok = [q1ok(), q2ok(), compOk(), cmpOk(), cL.ok(), textOk()];
    ok.forEach(function (d, i) { PL.Done('q' + (i + 1), d); });
    $('qCount').textContent = PL.t('v03.qCount', { n: PL.iso(String(ok.filter(Boolean).length)) });
    judge('fb1', [[cAb, 'v03.fbAb']], ok[0], 'v03.fbAbOk'); $('why1').hidden = !ok[0];
    if (ok[0] !== was1) { was1 = ok[0]; if (was1 && bench === 1) use(2); else tabs(); }
    $('dmT').textContent = cDm.ok() ? String(cDm.value()) : '…';
    judge('fb2', [[cFA, 'v03.fbF', { k: sy('F_1') }], [cFB, 'v03.fbF', { k: sy('F_2') }], [cM, 'v03.fbM'], [cTe, 'v03.fbTh'], [cE, 'v03.fbE'], [cTr, 'v03.fbR'], [cFR, 'v03.fbFR'], [cDm, 'v03.fbDm'], [cU, 'v03.fbU']], ok[1], 'v03.fbEOk', ok[1] && { r: PL.iso(f2(cE.value()) + ' ± ' + f2(cU.value()) + ' N'), t: PL.iso(cTr.value() + '° ± 0.5°') });
    function way(t) { return { t: '<span class="ltr">' + t + '</span>' }; }
    function neg(v) { return v < 0 ? '(' + f2(v) + ')' : f2(v); }
    function part(c, k, f) { return [c, 'v03.fbC', way(f2((k === 'A' ? cFA : cFB).value()) + ' × ' + f + ' ' + S[k][0] + '°')]; }
    var X = cSx.value(), Y = cSy.value();
    judge('fb3', [part(cx.xA, 'A', 'cos'), part(cx.xB, 'B', 'cos'), [cSx, 'v03.fbS', way(f2(cx.xA.value()) + ' + ' + neg(cx.xB.value()))], part(cx.yA, 'A', 'sin'), part(cx.yB, 'B', 'sin'), [cSy, 'v03.fbS', way(f2(cx.yA.value()) + ' + ' + neg(cx.yB.value()))],
      [cR, 'v03.fbC1', way('√(' + f2(X) + '² + ' + f2(Y) + '²)')], [cT, 'v03.fbC2', way('tan⁻¹(' + f2(Y) + ' ÷ ' + f2(X) + ')')]], ok[2], 'v03.fbCOk', ok[2] && { r: N(cR.value()), t: deg(cT.value().toFixed(1)) });
    var on = ok[1] && ok[2]; $('q4b').hidden = !on; $('q4Lock').hidden = on;
    if (on) {
      $('peT').textContent = 'PE = | ' + f2(cR.value()) + ' − ' + f2(cE.value()) + ' | ÷ ' + f2(cR.value()) + ' × 100 =';
      $('inQ').textContent = PL.t('v03.inQ', { c: PL.iso(f2(cR.value())), a: PL.iso(f2(cE.value() - cU.value())), b: N(cE.value() + cU.value()) });
      $('inQ2').textContent = PL.t('v03.inQ2', { c: deg(cT.value().toFixed(1)), a: deg(cTr.value() - 0.5), b: deg(cTr.value() + 0.5) });
    }
    judge('fb4', [[cPe, 'v03.fbPe'], [cIn, 'v03.fbIn'], [cIn2, 'v03.fbIn']], ok[3], on && agree() && agreeT() ? 'v03.fbInY' : 'v03.fbInN');
    judge('fb5', [[cL, coachT.say('v03.fbT')]], ok[4], 'v03.fbTOk');
    $('cBox').hidden = !ok[2]; $('cLock').hidden = ok[2];
    var r = drawn(); $('rLen').innerHTML = r ? PL.t('v03.rLen', { l: r.len.toFixed(1), p: paper.per() + ' N/cm' }) : PL.t('v03.rLen0');
    judge('fbD', r ? [[cD1, 'v03.fbD1'], [cD2, 'v03.fbD2']] : [[cD1, 'v03.fbD0'], [cD2, 'v03.fbD0']], drawOk(), 'v03.fbDOk', drawOk() && ok[2] && { d: N(cD1.value()), c: N(cR.value()) });
    judge('fbC', [[cX1, coachX.say('v03.fbX')], [cX2, 'v03.fbX']], xok(), 'v03.fbXOk', xok() && { a: N(cR.value()), b: N(cX1.value()) });
    extra();
    var full = ok.every(Boolean); $('report').hidden = !full; $('repLock').hidden = full;
    $('redo').hidden = TEACH || !pred.locked();
  }

  /* ---------- Drawings of the theory and the report ---------- */
  function sub(k) { return 'F<tspan font-size="72%" dy="3">' + { A: 1, B: 2, E: 'E', R: 'R' }[k] + '</tspan>'; }
  function rig() {
    function line(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="var(--c-muted,#777)" stroke-width="1"/>'; }
    function word(x, y, k) { return '<text x="' + x + '" y="' + y + '">' + PL.t('v03.' + k) + '</text>'; }
    var cx = 118, cy = 118, R = 78, s = '', i, a, l;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="var(--c-ink,#222)" stroke-width="2"/>';
    for (i = 0; i < 360; i += 10) { a = i * D; l = i % 30 ? 4 : 8; s += '<path d="M' + (cx + (R - 1) * Math.cos(a)).toFixed(1) + ' ' + (cy - (R - 1) * Math.sin(a)).toFixed(1) + 'L' + (cx + (R - l) * Math.cos(a)).toFixed(1) + ' ' + (cy - (R - l) * Math.sin(a)).toFixed(1) + '" stroke="var(--c-muted,#777)"/>'; }
    [['A', 30], ['B', 110], ['E', 243]].forEach(function (f) {
      var c = Math.cos(f[1] * D), q = Math.sin(f[1] * D), col = 'var(--f-' + f[0].toLowerCase() + ')';
      s += '<path d="M' + (cx + 8 * c) + ' ' + (cy - 8 * q) + 'L' + (cx + (R + 12) * c) + ' ' + (cy - (R + 12) * q) + '" stroke="' + col + '" stroke-width="2.2"/><circle cx="' + (cx + (R + 14) * c) + '" cy="' + (cy - (R + 14) * q) + '" r="8" fill="#CFA552" stroke="#7a5a20"/>' +
        '<g transform="rotate(' + -f[1] + ' ' + cx + ' ' + cy + ')"><rect x="' + (cx + R - 4) + '" y="' + (cy - 5) + '" width="12" height="10" rx="2" fill="#6F7680"/></g>' +
        '<text x="' + (cx + (R + 32) * c) + '" y="' + (cy - (R + 32) * q + 4) + '" fill="' + col + '" font-weight="700">' + sub(f[0]) + '</text>';
    });
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="8" fill="none" stroke="var(--c-ink,#222)" stroke-width="2.4"/><circle cx="' + cx + '" cy="' + cy + '" r="2.4" fill="var(--c-bad,#B42318)"/>';
    s += line(cx - 9, cy + 1, 74, 126) + word(58, 130, 'figRing') + line(cx + 3, cy + 3, 146, 146) + word(154, 160, 'figPin') + line(cx + 50, cy + 57, 190, 204) + word(204, 219, 'figScale');
    // the pulley from the side: string, wheel, hanger and slotted weights
    s += '<path d="M232 96H290V104H232Z" fill="#AEB5C0" stroke="var(--c-ink,#222)"/><path d="M284 88V112M284 98L306 84" stroke="#6F7680" stroke-width="5"/><circle cx="308" cy="82" r="13" fill="#D9DDE3" stroke="var(--c-ink,#222)" stroke-width="1.6"/><circle cx="308" cy="82" r="2.4" fill="var(--c-ink,#222)"/>' +
      '<path d="M232 69H308A13 13 0 0 1 321 82V140" fill="none" stroke="var(--f-a)" stroke-width="2.2"/><path d="M321 140V176" stroke="#6F7680" stroke-width="2.4"/><rect x="306" y="174" width="30" height="7" rx="1" fill="#94702C"/><rect x="306" y="165" width="30" height="8" rx="1" fill="#CFA552" stroke="#7a5a20"/><rect x="306" y="156" width="30" height="8" rx="1" fill="#CFA552" stroke="#7a5a20"/>' +
      word(258, 60, 'figStr') + word(318, 60, 'figPul') + word(318, 200, 'figHan');
    return '<svg viewBox="0 0 360 236" font-size="12" font-family="IBM Plex Sans Arabic, sans-serif" text-anchor="middle" fill="var(--c-ink,#222)">' + s + '</svg>';
  }
  function headTail() {
    function arrow(x, y, X, Y, c, w) {
      var a = Math.atan2(Y - y, X - x), p = function (s) { return (X - 9 * Math.cos(a + s)).toFixed(1) + ' ' + (Y - 9 * Math.sin(a + s)).toFixed(1); };
      return '<path d="M' + x + ' ' + y + 'L' + X + ' ' + Y + 'M' + p(0.42) + 'L' + X + ' ' + Y + 'L' + p(-0.42) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    function t(x, y, s, c) { return '<text x="' + x + '" y="' + y + '" fill="' + c + '">' + sub(s) + '</text>'; }
    // B is moved from the start (dashed) to the head of A
    return '<svg viewBox="0 0 220 170" direction="ltr" font-size="15" font-weight="700" text-anchor="middle" font-family="IBM Plex Sans Arabic, sans-serif">' +
      '<path d="M70 150L44 79" stroke="var(--f-b)" stroke-width="2" stroke-dasharray="4 5" opacity=".7"/>' + arrow(70, 150, 157, 100, 'var(--f-a)', 3) + arrow(157, 100, 131, 29, 'var(--f-b)', 3) + arrow(70, 150, 131, 29, 'var(--f-r)', 4) +
      t(124, 140, 'A', 'var(--f-a)') + t(160, 62, 'B', 'var(--f-b)') + t(84, 86, 'R', 'var(--f-r)') + '</svg>';
  }

  function typed(id) { return PL.tidy(($(id) || I[id]).value); }
  function snap(head, body) { return { snapshot: function () { return { head: head().map(function (h) { return { html: h[0], unit: h[1] || '' }; }), body: body() }; } }; }
  function L(k) { return PL.t('v03.' + k); }
  PL.Report($('report'), {
    labId: LAB, brand: 'v03.brand', title: 'v03.rTitle', sub: 'v03.rSub', marks: 10, practice: function (id) { return who.practice(id); },
    sections: [
      { title: 'lab.rIntro', items: [{ label: 'v03.wAim', text: 'v03.goal' }, { label: 'v03.wApp', text: 'v03.rApp' }, { head: 'lab.rTheoryH' }, { text: 'v03.rT1' }, { eqn: 'F_{xi} = F_i\\cos\\theta_i \\qquad F_{yi} = F_i\\sin\\theta_i', n: 1 },
        { text: 'v03.rT2' }, { eqn: 'F_{Rx} = \\sum_i F_{xi} = F_{x1} + F_{x2} \\qquad F_{Ry} = \\sum_i F_{yi} = F_{y1} + F_{y2}', n: 2 }, { eqn: 'F_R = \\sqrt{F_{Rx}^2 + F_{Ry}^2}', n: 3 }, { eqn: '\\theta_R = \\tan^{-1}\\!\\left(\\dfrac{F_{Ry}}{F_{Rx}}\\right)', n: 4 },
        { text: 'v03.rT3' }, { eqn: 'F_R = F_E \\qquad \\theta_R = \\theta_E - 180^\\circ', n: 5 },
        { label: 'v03.wPred', text: function () { return PL.t(pred.locked() ? 'lab.rPredLocked' : 'lab.rPredOpen'); } }, { ask: pred }] },
      { title: 'lab.rMethod', items: [{ two: [[{ list: ['v03.rM1', 'v03.rM2', 'v03.rM3', 'v03.rM4'] }], [{ fig: rig, below: 'v03.figT' }]] }] },
      { title: 'lab.rFindings', items: [
        { block: 'v03.b1', marks: 1, items: [{ sol: function () { return [{ say: function () { return PL.t('v03.r1', { a: deg(typed('ab')) }); } }, { tex: '100\\,g\\,\\sin 30^\\circ + 100\\,g\\,\\sin 30^\\circ = 100\\,g'.replace(/100\\,g/g, 'F') }]; } }] },
        { block: 'v03.b2', marks: 2, items: [{ table: snap(function () { return [[L('colF')], [L('colM'), 'g'], [L('colA'), '°'], ['F = m g', 'N']]; }, function () {
            return [[{ html: NM.A }, String(S.A[1]), String(S.A[0]), typed('fA')], [{ html: NM.B }, String(S.B[1]), String(S.B[0]), typed('fB')], [{ html: sy('F_E') }, typed('mE'), typed('te'), typed('e1')], [{ html: sy('F_R') }, '—', typed('e3'), typed('fR')]]; }), below: 'v03.tab1' },
          { text: function () { return PL.t('v03.rRange', { d: PL.iso(typed('dm') + ' g') }); } },
          { sol: function () {
            return [{ tex: 'u(F_E) = ' + (cDm.value() / 1000).toFixed(3) + ' \\times 9.81 = ' + typed('e2') + '\\ \\mathrm{N}' },
              { tex: '\\boxed{F_R = ' + typed('fR') + ' \\pm ' + typed('e2') + '\\ \\mathrm{N}} \\qquad \\boxed{\\theta_R = ' + typed('e3') + '^\\circ \\pm 0.5^\\circ}' }];
          } }, { text: 'v03.uAng' }] },
        { block: 'v03.b4', marks: 3, items: [{ sol: function () {
          function pr(k, n) { var F = typed('f' + k), a = S[k][0]; return { tex: 'F_{x' + n + '} = ' + F + '\\cos ' + a + '^\\circ = ' + tx(cx['x' + k].value()) + '\\ \\mathrm{N} \\qquad F_{y' + n + '} = ' + F + '\\sin ' + a + '^\\circ = ' + tx(cx['y' + k].value()) + '\\ \\mathrm{N}' }; }
          function pl(k) { var v = cx[k].value(); return (v < 0 ? ' - ' : ' + ') + f2(Math.abs(v)); }
          return [pr('A', 1), pr('B', 2), { tex: 'F_{Rx} = ' + tx(cx.xA.value()) + pl('xB') + ' = ' + tx(cSx.value()) + '\\ \\mathrm{N} \\qquad F_{Ry} = ' + tx(cx.yA.value()) + pl('yB') + ' = ' + tx(cSy.value()) + '\\ \\mathrm{N}' },
            { tex: sumTex(cSx.value(), cSy.value()) + ' = \\boxed{' + typed('c1') + '\\ \\mathrm{N}}' }, { tex: angTex(cSx.value(), cSy.value()) + ' = \\boxed{' + typed('c2') + '^\\circ}' }]; } }] },
        { block: 'v03.b5', marks: 1, items: [{ sol: function () { return [{ tex: '\\text{PE} = \\dfrac{|\\,' + f2(cR.value()) + ' - ' + f2(cE.value()) + '\\,|}{' + f2(cR.value()) + '} \\times 100\\% =', fin: typed('pe') + '\\%' }]; } },
          { question: function () { return $('inQ').textContent + ' ' + $('inQ2').textContent; } }, { sol: function () { return [{ say: agree() && agreeT() ? 'v03.rYes' : agree() ? 'v03.rNoT' : agreeT() ? 'v03.rNoR' : 'v03.rNo' }]; } }] }] },
      { title: 'lab.rDiscuss', marks: 1, items: [{ ask: disc }] },
      { title: 'v03.rApply', marks: 1, items: [{ question: function () { return $('lampQ').textContent; } }, { sol: function () { return [{ tex: '\\Sigma F_y = 0 \\;\\Rightarrow\\; 2T\\sin ' + S.lamp.a + '^\\circ - ' + S.lamp.w + ' = 0 \\;\\Rightarrow\\; ' + lampTex() + ' =', fin: typed('tt') + '\\ \\mathrm{N}' }]; } }] },
      { title: 'lab.rConclusion', marks: 1, items: [{ ask: concl }] }
    ]
  });

  /* ---------- A new ID: new forces, empty boxes ---------- */
  function words() { tables(); calcBuild(); lamp(); $('cQ').innerHTML = PL.t('v03.cQ', { m: PL.iso(S.C[1] + ' g'), a: deg(S.C[0]) }); }
  function startOver() {
    ALL.forEach(function (c) { c.clear(); }); [coachT, coachX].forEach(function (c) { c.reset(); });
    paper.clear(); disc.clear(); concl.clear(); pred.unlock(); st = { E: [180, 150], twin: 60, seen: {} }; keep(); was1 = false; panel2 = null;
    words(); use(1); checkAll();
  }
  function draws() { $('rig').innerHTML = rig(); $('headTail').innerHTML = headTail(); }
  ready = true; was1 = q1ok(); words(); draws(); use(was1 ? 2 : 1); paper.update(); checkAll();
  PL.RopeScene($('rope')); PL.KickScene($('kick'));
  $('toP').addEventListener('click', function (e) { e.preventDefault(); PL.goTo($('practical')); });
  if (TEACH) { $('teachBar').hidden = false; ['start', 'repSec'].forEach(function (id) { $(id).hidden = true; }); }
  document.addEventListener('langchange', function () { words(); draws(); tabs(); setTimeout(checkAll, 0); });
})();
