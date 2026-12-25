/* ============================================================
   Physics Lab: the GAUGES PANEL (03.3.1): a virtual vernier caliper
   and a virtual micrometer screw gauge, drawn on a canvas.
   Two ways to use it, chosen with the buttons on top:
     «How to read»  a slider opens the tool; at every position two coloured
                    arrows show where each part of the reading comes from.
     a quantity     the arrows are hidden: the student reads the scale, types the
                    two parts and their sum, and the panel says which part is wrong.

   How a lab uses it:
     var vern = PL.GaugePanel(document.getElementById('vern'), {
       type: 'vernier',                 // or 'micrometer'
       zero: 0.04,                      // zero error in mm, never negative here
       targets: [ { key: 'zero', label: 'gg.tZero' },
                  { key: 'L', label: 'm01.tL', shape: 'side' },   // drawn lying between the jaws
                  { key: 'D', label: 'm01.tD' } ],                // drawn end-on (a disc)
       size: function (key) { … },      // true size in mm (zero → 0)
       done: function (key) { … },      // the reading already in the table, or NaN
       onReading: function (key, mm) { … }   // a correct reading
     });
     vern.setZero(0.02)   vern.reset()   // a new student ID
   «Practice» is always added: random sizes, nothing goes to the tables.
   Vernier: 0.02 mm (50 divisions over 49 mm), up to about 30 mm here.
   Micrometer: 0.01 mm (0.5 mm pitch, 50 divisions), up to 10.6 mm here.
   In the yellow magnifier a small mismatch between the lines is drawn larger than
   it is (0.02 mm cannot be seen on a phone); the whole tool is drawn to scale.
   Colours: --c-sim-* from css/site.css; blue = main scale, yellow = small part.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  // stops of the slider (mm); step: the long part from stop 3 to 4 jumps in whole steps, so the eye follows one scale only
  var SPEC = {
    vernier: { lc: 0.02, stops: [0, 0.02, 0.5, 1, 9, 9.84], step: 1, id: 'v' },
    micrometer: { lc: 0.01, stops: [0, 0.01, 0.5, 1, 9.5, 9.83], step: 0.5, id: 'm' }
  };
  var LAST = 5, INK = '#12151B';

  PL.GaugePanel = function (host, o) {
    var S = SPEC[o.type], isV = o.type === 'vernier', lc = S.lc;
    var targets = o.targets.slice();
    var st = { key: 'how', t: LAST, lens: 0, typed: ['', '', ''], tries: 0, shown: true };
    var practice = 0;                                   // size of the practice object, mm
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    host.innerHTML = '';
    host.classList.add('cnt', 'gg');
    var tabs = PL.el('div', 'gg-tabs');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas'), ctx = cv.getContext('2d');
    cv.setAttribute('role', 'img'); stage.appendChild(cv);
    var cap = PL.el('p', 'gg-cap'); cap.setAttribute('aria-live', 'polite');
    var ctl = PL.el('div', 'gg-ctl');
    var status = PL.el('p', 'cnt-status'); status.setAttribute('aria-live', 'polite');
    [tabs, stage, cap, ctl, status].forEach(function (e) { host.appendChild(e); });

    /* ---------- the reading ---------- */
    function snap(x, q) { return Math.round(x / q) * q; }
    function opening(t) {                               // slider position (0–5) → mm
      var i = Math.min(LAST - 1, Math.floor(t)), a = S.stops[i], x = a + (S.stops[i + 1] - a) * (t - i);
      return i === 3 ? a + Math.floor((x - a) / S.step + 1e-6) * S.step : x;
    }
    function now() {
      if (st.key === 'how') return opening(st.t);
      return st.key === 'practice' ? practice : snap((st.key === 'zero' ? 0 : o.size(st.key)) + (o.zero || 0), lc);
    }
    function parts(r) {                                 // M: main scale, n: line number, f: small part, r: the reading
      var u = Math.round(r / lc), k = Math.floor(u / 50), n = u % 50;
      return { M: isV ? k : k * 0.5, n: n, f: n * lc, r: u * lc };
    }
    function main(p) { return isV ? String(p.M) : p.M.toFixed(1); }
    function isDone(key) { return key !== 'how' && key !== 'practice' && PL.isNum(o.done(key)); }

    /* ---------- controls ---------- */
    var slider, play, prev, next, boxes = [];
    function button(cls, text, fn) { var b = PL.el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function build() {
      tabs.innerHTML = ''; ctl.innerHTML = ''; boxes = []; slider = play = prev = next = null;
      [{ key: 'how', label: 'gg.how' }, { key: 'practice', label: 'gg.tPractice' }].concat(targets).forEach(function (x) {
        var b = button('pl-chip', PL.t(x.label) + (isDone(x.key) ? ' ✓' : ''), function () { go(x.key); });
        b.setAttribute('aria-pressed', st.key === x.key ? 'true' : 'false'); tabs.appendChild(b);
      });
      var how = st.key === 'how';
      if (how || isV) {
        slider = PL.el('input', 'gg-slider'); slider.type = 'range'; slider.dir = 'ltr';
        slider.min = 0; slider.max = how ? LAST : 50; slider.step = how ? 0.001 : 1; slider.value = how ? st.t : st.lens;
        slider.setAttribute('aria-label', PL.t(how ? (isV ? 'gg.slideV' : 'gg.slideM') : 'gg.slideLens'));
        slider.addEventListener('input', function () {
          stop();
          if (st.key !== 'how') { st.lens = +slider.value; draw(); return; }
          st.t = +slider.value; show();
        });
        slider.addEventListener('change', settle);
        ctl.appendChild(slider);
      }
      if (how) {
        var nav = PL.el('div', 'gg-nav'); nav.dir = 'ltr';
        prev = button('btn btn-ghost pl-btn', '← ' + PL.t('gg.prev'), function () { stop(); glide(Math.max(0, Math.ceil(st.t - 0.004) - 1)); });
        play = button('btn btn-primary pl-btn', PL.t(playing ? 'gg.pause' : 'gg.play'), toggle);
        next = button('btn btn-ghost pl-btn', PL.t('gg.next') + ' →', function () { stop(); glide(Math.min(LAST, Math.floor(st.t + 0.004) + 1)); });
        [prev, play, next].forEach(function (b) { nav.appendChild(b); });
        ctl.appendChild(nav);
      } else if (!isDone(st.key)) {
        var eq = PL.el('div', 'gg-eq'); eq.dir = 'ltr';
        [isV ? 'gg.fMainV' : 'gg.fMainM', isV ? 'gg.fSmallV' : 'gg.fSmallM', 'gg.fSum'].forEach(function (k, i) {
          var l = PL.el('label'), inp = PL.el('input', 'cnt-v');
          l.appendChild(PL.el('span', null, PL.t(k)));
          inp.type = 'text'; inp.inputMode = 'decimal'; inp.dir = 'ltr'; inp.autocomplete = 'off'; inp.value = st.typed[i];
          inp.addEventListener('input', function () { st.typed[i] = inp.value; });
          inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
          l.appendChild(inp); boxes.push(inp); eq.appendChild(l);
          eq.appendChild(PL.el('b', null, ['+', '=', 'mm'][i]));
        });
        ctl.appendChild(eq);
        ctl.appendChild(button('btn btn-primary pl-btn', PL.t('gg.check'), check));
      }
      if (st.key === 'practice') ctl.appendChild(button('btn btn-ghost pl-btn', PL.t('gg.another'), function () { go('practice'); }));
      if (st.key !== 'how' && (isDone(st.key) || st.key === 'practice')) {
        var left = targets.filter(function (x) { return !isDone(x.key); })[0];
        if (left) ctl.appendChild(button(isDone(st.key) ? 'btn btn-primary pl-btn' : 'btn btn-ghost pl-btn', PL.t('gg.toNext', { x: PL.t(left.label) }), function () { go(left.key); }));
      }
      cv.setAttribute('aria-label', PL.t(isV ? 'gg.ariaV' : 'gg.ariaM'));
    }
    function say(text, kind) { status.textContent = text || ''; status.className = 'cnt-status' + (kind ? ' ' + kind : ''); }
    function go(key) {
      stop();
      if (key === 'practice') {
        var u; do { u = Math.floor(isV ? 100 + Math.random() * 500 : 60 + Math.random() * 930); } while (u % 50 < 3 || u % 50 > 47);
        practice = u * lc;
      }
      st.key = key; st.typed = ['', '', '']; st.tries = 0; st.lens = 0;
      st.shown = key === 'how' || isDone(key);
      if (st.shown && key !== 'how') st.lens = parts(now()).n;
      build(); say(''); show();
    }

    /* ---------- checking what the student typed ---------- */
    function check() {
      var p = parts(now()), v = st.typed.map(PL.parse), want = [p.M, p.f, p.r];
      var ok = want.map(function (w, i) { return Math.abs(w - v[i]) < lc * 0.4; });
      boxes.forEach(function (b, i) {
        var filled = b.value.trim() !== '';
        b.classList.toggle('is-ok', filled && ok[i]); b.classList.toggle('is-wrong', filled && !ok[i]);
      });
      if (v.some(function (x) { return !PL.isNum(x); })) { say(PL.t('gg.fillAll'), 'pl-bad'); return; }
      if (ok[0] && ok[1] && ok[2]) {
        var key = st.key; st.shown = true; st.lens = p.n;
        if (key !== 'practice') { o.onReading(key, +p.r.toFixed(2)); build(); }
        show();
        say(PL.t(key === 'practice' ? 'gg.rightPractice' : 'gg.right', { r: PL.iso(p.r.toFixed(2) + ' mm') }), 'is-ok');
        return;
      }
      st.tries++;
      var lcT = { u: PL.iso(lc.toFixed(2)), v: PL.iso(String(v[1])), f: PL.iso(p.f.toFixed(2) + '\u00a0mm') }, k;
      if (!ok[0]) k = !isV && Math.abs(p.M - v[0] - 0.5) < 0.004 ? 'gg.xHalf' : isV ? 'gg.xMainV' : 'gg.xMainM';
      else if (!ok[1]) k = p.n > 0 && Math.abs(v[1] - p.n) < 0.004 ? 'gg.xLine' : isV && Math.abs(v[1] - p.n / 100) < 0.004 ? 'gg.xHundred' : isV && p.n > 0 && (Math.abs(v[1] - p.f * 100) < 0.004 || Math.abs(v[1] - p.f * 10) < 0.004) ? 'gg.xUnit' : isV ? 'gg.xSmallV' : 'gg.xSmallM';
      else k = 'gg.xSum';
      if (st.tries >= 3 && !st.shown) { st.shown = true; st.lens = p.n; if (slider) slider.value = p.n; draw(); }
      say(PL.t(k, lcT) + (st.tries >= 3 ? ' ' + PL.t('gg.arrowsOn') : ''), 'pl-bad');
    }

    /* ---------- the slider's words and its motion ---------- */
    function caption() {
      if (st.key !== 'how' && !st.shown) return PL.t(st.key === 'zero' ? (isV ? 'gg.doZeroV' : 'gg.doZeroM') : isV ? 'gg.doV' : 'gg.doM');
      var i = Math.round(st.t), p = parts(now());
      if (st.key === 'how' && Math.abs(st.t - i) < 0.004) return PL.t('gg.' + S.id + i);
      return PL.t(isV ? 'gg.atV' : 'gg.atM', { a: PL.iso(main(p)), n: PL.iso(String(p.n)), b: PL.iso(p.n + ' × ' + lc.toFixed(2) + ' = ' + p.f.toFixed(2)), r: PL.iso(p.r.toFixed(2) + ' mm') });
    }
    var said = null;
    function show() {
      if (st.key === 'how' && slider) { slider.value = st.t; prev.disabled = st.t < 0.004; next.disabled = st.t > LAST - 0.004; }
      var c = caption(); if (c !== said) { cap.innerHTML = c; said = c; }     // our own strings: safe markup
      draw();
    }
    function settle() {                                 // slider let go: rest on a real reading
      if (st.key !== 'how') return;
      var i = Math.round(st.t), a = Math.floor(st.t);
      if (Math.abs(st.t - i) < 0.05) st.t = i;
      else st.t = a + Math.min(1, snap(opening(st.t) - S.stops[a], a === 3 ? S.step : lc) / (S.stops[a + 1] - S.stops[a]) + 1e-9);
      show();
    }
    var playing = false, raf = 0, wait = 0;
    function stop() { cancelAnimationFrame(raf); clearTimeout(wait); playing = false; if (play) play.textContent = PL.t('gg.play'); }
    function glide(to, then) {
      if (calm) { st.t = to; show(); if (then) then(); return; }
      var from = st.t, ms = 700 + 1100 * Math.min(1, Math.abs(to - from)), t0 = performance.now();
      (function step(time) {
        var x = Math.min(1, Math.max(0, (time - t0) / ms)), e = x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x);
        st.t = x === 1 ? to : from + (to - from) * e; show();
        if (x < 1) raf = requestAnimationFrame(step); else if (then) then();
      })(t0);
    }
    function run() {
      if (st.t > LAST - 0.004) { stop(); return; }
      glide(Math.floor(st.t + 0.004) + 1, function () { wait = setTimeout(run, 4200); });
    }
    function toggle() {
      if (playing) { stop(); return; }
      stop(); if (st.t > LAST - 0.004) st.t = 0;
      playing = true; play.textContent = PL.t('gg.pause'); run();
    }

    /* ---------- drawing helpers ---------- */
    var W = 0, H = 0, C = {};
    function readColours() {
      var v = PL.cssVar;
      C = { bg: v('--c-sim-bg', '#0E1117'), txt: v('--c-sim-text', '#E8EAF0'), mut: v('--c-sim-muted', '#A9B0BF'), line: v('--c-sim-grid', '#2E3646'),
        blue: v('--c-sim-blue', '#58C4DD'), yel: v('--c-sim-yellow', '#FFD866'), font: v('--font-main', 'sans-serif') };
    }
    function shape(pts, fill) {
      ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
      for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.fill();
    }
    function rect(x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
    function rounded(x, y, w, h, r) {                   // a path only; works on older iPhones too
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function grad(y0, y1, a, b, c) { var g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(0.45, b); g.addColorStop(1, c); return g; }
    function steel(y0, y1) { return grad(y0, y1, '#DDE2E9', '#C3CAD4', '#939CAA'); }
    function steel2(y0, y1) { return grad(y0, y1, '#C4CBD6', '#A7B0BD', '#76808F'); }
    function tick(x, y0, y1, w, c) { ctx.strokeStyle = c || INK; ctx.lineWidth = w || 1; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
    function text(s, x, y, size, color, weight, words) {
      ctx.font = (weight || 600) + ' ' + size + 'px ' + C.font; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.direction = words && PL.lang() === 'ar' ? 'rtl' : 'ltr'; ctx.fillText(s, x, y); ctx.direction = 'ltr';
    }
    function arrow(x, y0, y1, c) { tick(x, y0, y1 - 6, 2.5, c); shape([x - 6, y1 - 8, x + 6, y1 - 8, x, y1], c); }
    function ring(x, y, R, c, w) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke(); }
    function link(x0, y0, x1, y1, R, c) {               // from a small ring on the tool to its magnifier
      var d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d, uy = (y1 - y0) / d;
      ring(x0, y0, 9, c, 2);
      ctx.beginPath(); ctx.moveTo(x0 + ux * 9, y0 + uy * 9); ctx.lineTo(x1 - ux * R, y1 - uy * R); ctx.stroke();
    }
    function glass(x, y, R, c, inside) {
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fillStyle = C.bg; ctx.fill(); ctx.clip(); inside(); ctx.restore();
      ring(x, y, R, c, 3);
    }
    function goldFill(x0, y0, x1, y1) {
      var g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, '#F7DE8C'); g.addColorStop(0.45, '#DDAF3E'); g.addColorStop(0.55, '#EBC761'); g.addColorStop(1, '#B07F22'); return g;
    }
    function piece(x, y, w, side) {                     // the gold-coloured piece: lying (its length) or end-on (its diameter)
      if (side) { var h = 42; rounded(x, y - h / 2, w, h, 2); ctx.fillStyle = goldFill(0, y - h / 2, 0, y + h / 2); ctx.fill(); return; }
      var R = w / 2; ctx.fillStyle = goldFill(x, y - R, x + w, y + R); ctx.beginPath(); ctx.arc(x + R, y, R, 0, 7); ctx.fill();
      ring(x + R, y, Math.max(0, R - 0.75), '#8A6116', 1.5); ring(x + R, y, R * 0.84, 'rgba(255,245,205,.7)', 1);
    }
    function pieceAlpha(r) {                            // in «how to read» the piece appears at the last stop
      if (st.key === 'zero') return 0;
      return st.key !== 'how' ? 1 : r > S.stops[4] - 0.1 ? Math.max(0, 1 - (S.stops[LAST] - r) / 0.3) : 0;
    }
    function sum(p, xa, xb, y, subA) {                  // the reading as a sum, under the arrows
      var q = !st.shown;
      text(q ? '?' : main(p), xa, y, 28, C.blue, 700); text('+', (xa + xb) / 2, y, 24, C.txt);
      text(q ? '?' : p.f.toFixed(2), xb, y, 28, C.yel, 700);
      if (!q) { text(subA, xa, y + 24, 13, C.mut, 400, true); text(p.n + ' × ' + lc.toFixed(2), xb, y + 24, 13, C.mut, 400); }
      text(q ? '= ? mm' : '= ' + p.r.toFixed(2) + ' mm', (xa + xb) / 2, y + 52, 30, C.txt, 700);
    }

    /* ---------- the vernier caliper ---------- */
    // units of 0.02 mm → part of a gap: a small mismatch is drawn larger, a large one is true, so both magnifiers show the same zero
    function mismatch(d) {
      var a = Math.abs(d);
      return 0.02 * d + (d < 0 ? -1 : 1) * 0.11 * Math.min(1, a) * Math.exp(-Math.max(0, a - 1) / 8);
    }
    function lensR() { return Math.min(W * 0.235, 100); }
    function drawVernier() {
      var r = now(), p = parts(r), wide = W > 600, k = W / Math.max(80, r + 65), x0 = 14 * k;
      function X(mm) { return x0 + mm * k; }
      var by = 46, vy = 80, vh = 24, jb = 164, jw = 11 * k, xr = X(r), i;
      rect(xr + 40, by + 12, W, 8, '#6F7988');                                       // depth rod
      rect(X(-12), by, W, vy - by, steel(by, vy));                                   // beam
      shape([X(-12), by, x0, by, x0, jb, x0 - jw * 0.35, jb, X(-12), vy + 34], steel(by, jb));   // fixed jaws
      shape([X(-9), by, x0, by, x0, 12], steel(by, jb));
      var a = pieceAlpha(r), tgt = targets.filter(function (x) { return x.key === st.key; })[0];
      if (a > 0) { ctx.globalAlpha = a; piece(x0, 134, r * k, tgt && tgt.shape === 'side'); ctx.globalAlpha = 1; }
      shape([xr, vy, xr + jw, vy, xr + jw, vy + 40, xr + jw * 0.35, jb, xr, jb], steel2(by, jb));  // sliding jaws
      shape([xr, by, xr + jw * 0.8, by, xr, 12], steel2(by, jb));
      rect(xr, vy, 51.5 * k, vh, steel2(vy, vy + vh)); rect(xr + 26 * k, by - 9, 9 * k, 9, '#7C8694');
      for (i = 0; X(i) < W + 5; i++) {
        tick(X(i), vy - (i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 7), vy);
        if (i % 10 === 0 && X(i) < W - 6) text(String(i), X(i), by + 11, 12, INK);
      }
      for (i = 0; i <= 50; i++) {
        tick(X(r + i * 0.98), vy, vy + (i % 5 ? 6 : 10));
        if (i % 5 === 0) text(String(i / 5), X(r + i * 0.98) + (i ? 0 : 3), vy + 17, 10, INK);
      }
      // two magnifiers: the vernier zero on the main scale, and the line that lines up
      var R = lensR(), ly = 190 + R, xa = W * (wide ? 0.3 : 0.25), xb = W * (wide ? 0.7 : 0.75);
      var n = (r - Math.floor(r + 1e-9)) / 0.02, at = st.key !== 'how' ? st.lens : Math.min(50, n), i0 = Math.round(at);
      link(xr, vy, xa, ly, R, C.blue); link(X(r + i0 * 0.98), vy, xb, ly, R, C.yel);
      glass(xa, ly, R, C.blue, function () {
        var z = R / 3.4, mm, x, j;
        rect(xa - R, ly - R, 2 * R, R, steel(ly - R, ly)); rect(xa, ly, R, R, steel2(ly, ly + R));
        if (st.shown) { ctx.globalAlpha = 0.75; rect(xa + (p.M - r) * z - 5, ly - R * 0.5, 10, R * 0.5, C.blue); ctx.globalAlpha = 1; }
        for (mm = Math.max(0, Math.floor(r) - 4); mm < r + 5; mm++) {
          x = xa + (mm - r) * z; tick(x, ly - (mm % 10 === 0 ? 34 : mm % 5 === 0 ? 27 : 20), ly, 2);
          if (mm % 10 === 0) text(String(mm), x, ly - 41, 14, INK);
        }
        for (j = 0; j < 5; j++) tick(xa + j * 0.98 * z, ly, ly + (j ? 16 : 28), 2);
        text('0', xa + 9, ly + 34, 15, INK);
        if (st.shown) text(p.M + ' mm', xa + (p.M - r) * z, ly - R * 0.76, 14, '#0B3C49', 700);
      });
      glass(xb, ly, R, C.yel, function () {
        var z = R / 3.3, c = at - i0, j, line, x, d;
        rect(xb - R, ly - R, 2 * R, R, steel(ly - R, ly)); rect(xb - R, ly, 2 * R, R, steel2(ly, ly + R));
        if (st.shown && Math.abs(n - at) < 0.5) { ctx.globalAlpha = Math.max(0, 1 - 1.6 * Math.abs(c)); rect(xb - c * z - 5, ly - 34, 10, 68, C.yel); ctx.globalAlpha = 1; }
        for (j = -5; j <= 5; j++) {
          line = i0 + j; x = xb + (j - c) * z; tick(x, ly - 26, ly, 2);
          if (line < 0 || line > 50) continue;
          d = (((n - line + 25) % 50) + 50) % 50 - 25;                               // true mismatch in units of 0.02 mm
          d = z * mismatch(d);
          tick(x + d, ly, ly + (line % 5 ? 22 : 30), 2);
          if (line % 5 === 0) text(String(line / 5), x + d, ly + 41, 15, INK);
        }
        if (st.shown && Math.abs(n - at) < 0.5) text(PL.t('gg.lineN', { n: p.n }), xb, ly - R * 0.62, 15, '#5C4300', 700, true);
      });
      under(p, xa, xb, ly + R, PL.t('gg.lMainV'), st.shown && Math.abs(n - at) < 0.5 ? PL.t('gg.lSmallV') : PL.t('gg.lAskV', { n: i0 }), PL.t('gg.fMainV'));
    }
    function under(p, xa, xb, y, la, lb, subA) {
      text(la, xa, y + 14, 13, C.blue, 600, true); text(lb, xb, y + 14, 13, C.yel, 600, true);
      if (st.shown) { arrow(xa, y + 26, y + 48, C.blue); arrow(xb, y + 26, y + 48, C.yel); }
      sum(p, xa, xb, y + 68, subA);
    }

    /* ---------- the micrometer ---------- */
    function thimble(x, w, cy, R, r, big) {
      var turn = r / 0.5 * 2 * Math.PI, bev = big ? 40 : 12, i, a, y, v;
      shape([x, cy - R * 0.86, x + bev, cy - R, x + w, cy - R, x + w, cy + R, x + bev, cy + R, x, cy + R * 0.86], grad(cy - R, cy + R, '#EEF1F5', '#B4BCC8', '#6B7584'));
      ctx.strokeStyle = INK; ctx.lineWidth = 1;
      for (i = 0; i < 72; i++) {                                                     // the grip lines turn with it
        a = i * Math.PI / 36 - turn; if (Math.cos(a) < 0.12) continue;
        ctx.globalAlpha = 0.4 * Math.cos(a); y = cy - R * Math.sin(a);
        ctx.beginPath(); ctx.moveTo(x + bev + 6, y); ctx.lineTo(x + w, y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (!big) return;
      var n = r / 0.01, i0 = Math.round(n);
      if (st.shown) { ctx.globalAlpha = Math.max(0, 1 - 1.6 * Math.abs(n - i0)); rect(x, cy - 0.9 * R * Math.sin((i0 - n) * Math.PI / 25) - 4, bev, 8, C.yel); }
      for (i = i0 - 13; i <= i0 + 13; i++) {
        a = (i - n) * Math.PI / 25; if (Math.cos(a) < 0.1) continue;
        y = cy - 0.9 * R * Math.sin(a); v = ((i % 50) + 50) % 50;
        ctx.globalAlpha = Math.min(1, Math.cos(a) + 0.1);
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (v % 5 ? 11 : 18), y); ctx.stroke();
        if (v % 5 === 0) text(String(v), x + 29, y, 13, INK);
      }
      ctx.globalAlpha = 1;
    }
    function drawMicrometer() {
      var r = now(), p = parts(r), wide = W > 600, h, x, v;
      // the whole tool
      var s = Math.min(W, 560), ox = (W - s) / 2, cy = 74, k = s * 0.017, ax = ox + s * 0.13, gap = r * k, sl = ax + s * 0.3, ex = sl + 14 + gap;
      ctx.strokeStyle = '#4C5566'; ctx.lineWidth = 20; ctx.lineJoin = 'round'; ctx.beginPath();
      ctx.moveTo(ax - 14, cy); ctx.bezierCurveTo(ax - 20, cy + 104, sl - 4, cy + 104, sl, cy + 6); ctx.stroke();
      rect(ax - 24, cy - 12, 24, 24, steel(cy - 12, cy + 12));
      rect(ax + gap, cy - 9, sl - ax - gap + 4, 18, steel(cy - 9, cy + 9));
      var a = pieceAlpha(r);
      if (a > 0) { ctx.globalAlpha = a; piece(ax, cy, gap); ctx.globalAlpha = 1; }
      rect(sl - 8, cy - 17, s * 0.27, 34, steel(cy - 17, cy + 17));
      ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sl, cy); ctx.lineTo(sl + s * 0.2, cy); ctx.stroke();
      for (h = 0; h * 0.5 <= r + 1e-6; h++) tick(sl + 14 + h * 0.5 * k, h % 2 ? cy : cy - 6, h % 2 ? cy + 5 : cy);
      thimble(ex, s * 0.2, cy, 24, r, false);
      rect(ex + s * 0.2, cy - 11, s * 0.055, 22, '#6F7988');
      // the scales, enlarged
      var wy = 172, wh = 172, m = wy + wh / 2, z = Math.min((W - 168) / 10.6, 44), zx = wide ? (W - (10.6 * z + 200)) / 2 + 20 : 32, e = zx + r * z + 1.5;
      ctx.globalAlpha = 0.6; ring(ex, cy, 32, C.mut, 1);
      ctx.beginPath(); ctx.moveTo(ex - 16, cy + 28); ctx.lineTo(14, wy); ctx.moveTo(ex + 16, cy + 28); ctx.lineTo(W - 14, wy); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.save(); rounded(6, wy, W - 12, wh, 18); ctx.clip();
      rect(0, wy, W, wh, C.line); rect(0, m - 52, e + 20, 104, steel(m - 52, m + 52));
      var mm = Math.floor(p.M + 1e-6), half = p.M - mm > 0.1;
      if (st.shown) { ctx.globalAlpha = 0.8; rect(zx + mm * z - 4, m - 24, 8, 24, C.blue); if (half) rect(zx + p.M * z - 4, m, 8, 22, C.blue); ctx.globalAlpha = 1; }
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(zx - 14, m); ctx.lineTo(e, m); ctx.stroke();
      for (h = 0; h * 0.5 <= r + 1e-6; h++) {
        x = zx + h * 0.5 * z; v = h / 2;
        if (h % 2) tick(x, m, m + 16, 1.8);
        else { tick(x, m - (v % 5 ? 14 : 20), m, 1.8); if (v % 5 === 0) text(String(v), x, m - 31, 14, INK); }
      }
      thimble(e, W, m, 76, r, true);
      ctx.restore();
      ctx.strokeStyle = C.line; ctx.lineWidth = 1; rounded(6, wy, W - 12, wh, 18); ctx.stroke();
      under(p, W * (wide ? 0.34 : 0.25), W * (wide ? 0.66 : 0.75), wy + wh + 2, PL.t('gg.lMainM'), PL.t('gg.lSmallM'), half ? PL.t('gg.withHalf', { a: mm }) : PL.t('gg.noHalf'));
    }

    function draw() {
      if (!W) return;
      var d = Math.min(window.devicePixelRatio || 1, 3);
      H = isV ? Math.round(328 + 2 * lensR()) : 484;
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) {
        cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      }
      ctx.setTransform(d, 0, 0, d, 0, 0); rect(0, 0, W, H, C.bg);
      if (isV) drawVernier(); else drawMicrometer();
    }
    function size() { var w = Math.max(260, stage.clientWidth); if (w !== W) { W = w; draw(); } }

    readColours(); build(); show(); size();
    window.addEventListener('resize', size);
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    document.addEventListener('langchange', function () { stop(); build(); say(''); show(); });
    document.addEventListener('themechange', function () { readColours(); draw(); });

    return {
      setZero: function (z) { o.zero = z; draw(); },
      reset: function () { go('how'); },
      redo: function (key) { go(key); }          // «أعد هذا القياس»: back to that reading
    };
  };
})();
