/* ============================================================
   03.2.00 Physics 101, Lesson 00: Before we start, why do we do experiments?
   A short lesson; everything else is text in strings.js.
     1. Predict, then watch: a heavy and a light ball fall together (no air)
     2. The cycle of science, drawn as five steps on a circle
   Then the shared Test yourself (PL.Quiz). No report: this is a lesson.
   Colours come from css/site.css and follow the display mode.
   ============================================================ */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg';
  function add(parent, tag, at, text) {
    var e = document.createElementNS(NS, tag);
    Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); });
    if (text !== undefined) e.textContent = text;
    parent.appendChild(e); return e;
  }
  function stripIso(s) { return String(s).replace(/[⁦-⁩]/g, ''); }
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Predict, then watch ---------- */
  (function drop() {
    var host = $('drop'), pick = -1, done = false, running = false;
    var bar = PL.el('div', 'pl-tools'), stage = PL.el('div', 'i00-stage'), act = PL.el('div', 'pl-tools');
    var out = PL.el('p', 'pl-verdict'); out.setAttribute('aria-live', 'polite');
    host.appendChild(bar); host.appendChild(stage); host.appendChild(act); host.appendChild(out);

    // the drawing: a stand at the top, two balls, the floor. Fall height 200 units.
    var svg = add(stage, 'svg', { viewBox: '0 0 360 290', direction: 'ltr', 'aria-hidden': 'true' });
    var MAG = 44, FLOOR = 258, HB = 22, LB = 11;     // magnet bottom, floor, ball radii
    var TB = MAG + HB, TS = MAG + LB;                   // ball centres at the start
    add(svg, 'line', { 'class': 'i00-ink', x1: 70, y1: 26, x2: 290, y2: 26 });
    add(svg, 'rect', { 'class': 'i00-mag', x: 116, y: 26, width: 28, height: MAG - 26, rx: 3 });
    add(svg, 'rect', { 'class': 'i00-mag', x: 228, y: 26, width: 24, height: MAG - 26, rx: 3 });
    add(svg, 'line', { 'class': 'i00-floor', x1: 40, y1: FLOOR, x2: 320, y2: FLOOR });
    var big = add(svg, 'circle', { 'class': 'i00-heavy', cx: 130, cy: TB, r: HB });
    var small = add(svg, 'circle', { 'class': 'i00-light', cx: 240, cy: TS, r: LB });
    var tBig = add(svg, 'text', { 'class': 'i00-lbl', x: 130, y: TB + 5 });
    var tSmall = add(svg, 'text', { 'class': 'i00-lbl is-out', x: 272, y: TS + 4 });

    function place(f) {              // f = 0 (top) … 1 (floor)
      var yb = TB + f * (FLOOR - HB - TB), ys = TS + f * (FLOOR - LB - TS);
      big.setAttribute('cy', yb); small.setAttribute('cy', ys);
      tBig.setAttribute('y', yb + 5); tSmall.setAttribute('y', ys + 4);
    }

    function render() {
      bar.innerHTML = '';
      bar.appendChild(PL.el('span', 'pl-hint', PL.t('i00.tryPick')));
      ['i00.tryA', 'i00.tryB', 'i00.tryC'].forEach(function (k, i) {
        var b = PL.el('button', 'pl-chip', PL.t(k)); b.type = 'button';
        b.setAttribute('aria-pressed', pick === i ? 'true' : 'false');
        b.disabled = running || done;
        b.addEventListener('click', function () { pick = i; render(); });
        bar.appendChild(b);
      });
      tBig.textContent = stripIso(PL.t('i00.heavy')); tSmall.textContent = stripIso(PL.t('i00.light'));
      act.innerHTML = '';
      var go = PL.el('button', 'btn btn-primary', PL.t(done ? 'i00.tryAgain' : 'i00.tryGo')); go.type = 'button';
      go.disabled = running || (pick < 0 && !done);
      go.addEventListener('click', function () { if (done) reset(); else fall(); });
      act.appendChild(go);
      if (pick < 0 && !done) act.appendChild(PL.el('span', 'pl-hint', PL.t('i00.tryNeed')));
      if (done) {
        out.hidden = false;
        out.className = 'pl-verdict ' + (pick === 2 ? 'is-in' : 'is-out');
        out.textContent = PL.t(['i00.tryWrong', 'i00.tryWrongB', 'i00.tryRight'][pick]);
      } else { out.hidden = true; out.textContent = ''; }
    }

    function reset() { done = false; pick = -1; place(0); render(); }

    function fall() {
      running = true; render();
      if (still) { place(1); finish(); return; }
      var T = 900, t0 = null;       // ms; y grows as t², like real free fall
      function frame(now) {
        if (t0 === null) t0 = now;
        var s = Math.min(1, (now - t0) / T);
        place(s * s);
        if (s < 1) requestAnimationFrame(frame); else finish();
      }
      requestAnimationFrame(frame);
    }
    function finish() { running = false; done = true; render(); }

    place(0); render();
    document.addEventListener('langchange', render);
  })();

  /* ---------- 2. The cycle of science ---------- */
  (function cycle() {
    var host = $('cycle');
    var KEYS = ['i00.cQ', 'i00.cH', 'i00.cM', 'i00.cA', 'i00.cC'];
    var CX = 210, CY = 160, R = 112, BW = 96, BH = 38;
    function render() {
      host.innerHTML = '';
      var rtl = document.documentElement.dir === 'rtl';
      var svg = add(host, 'svg', { viewBox: '0 0 420 320', direction: 'ltr', role: 'img', 'aria-label': PL.t('i00.cycFig') });
      var defs = add(svg, 'defs', {});
      var mk = add(defs, 'marker', { id: 'i00-arr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
      add(mk, 'path', { d: 'M0,0 L10,5 L0,10 z', 'class': 'i00-arrhead' });
      // clockwise in English, anticlockwise in Arabic, so the eye follows the reading direction
      var dir = rtl ? -1 : 1, step = 72 * dir;
      function pt(deg, r) { var a = deg * Math.PI / 180; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }
      KEYS.forEach(function (k, i) {
        var a0 = -90 + i * step, a1 = a0 + step, gap = 22 * dir;
        var p0 = pt(a0 + gap, R), p1 = pt(a1 - gap, R);
        var sweep = dir > 0 ? 1 : 0;
        add(svg, 'path', { 'class': 'i00-arc' + (i === KEYS.length - 1 ? ' is-new' : ''), d: 'M' + p0[0].toFixed(1) + ',' + p0[1].toFixed(1) + ' A' + R + ',' + R + ' 0 0 ' + sweep + ' ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1), 'marker-end': 'url(#i00-arr)' });
      });
      // label on the last arc: from conclusion back to a new question
      var mid = pt(-90 + 4.5 * step, R + 16);
      add(svg, 'text', { 'class': 'i00-new', x: mid[0].toFixed(1), y: (mid[1] + 4).toFixed(1), style: 'text-anchor:' + (mid[0] > CX ? 'start' : 'end') }, PL.t('i00.cNew'));
      KEYS.forEach(function (k, i) {
        var p = pt(-90 + i * step, R);
        add(svg, 'rect', { 'class': 'i00-node' + (i === 0 ? ' is-first' : ''), x: (p[0] - BW / 2).toFixed(1), y: (p[1] - BH / 2).toFixed(1), width: BW, height: BH, rx: 19 });
        add(svg, 'text', { 'class': 'i00-node-t', x: p[0].toFixed(1), y: (p[1] + 5).toFixed(1) }, PL.t(k));
      });
      add(svg, 'text', { 'class': 'i00-mid', x: CX, y: CY + 5 }, PL.t('i00.cMid'));
    }
    render();
    document.addEventListener('langchange', render);
  })();

  /* ---------- Test yourself ---------- */
  PL.Quiz($('quiz'), {
    questions: [
      { q: 'i00.q1', opts: ['i00.q1a', 'i00.q1b', 'i00.q1c'], right: 1, exp: 'i00.q1e' },
      { q: 'i00.q2', opts: ['i00.q2a', 'i00.q2b', 'i00.q2c'], right: 1, exp: 'i00.q2e' },
      { q: 'i00.q3', opts: ['i00.q3a', 'i00.q3b', 'i00.q3c'], right: 1, exp: 'i00.q3e' }
    ]
  });
})();
