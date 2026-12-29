/* ============================================================
   05.1.03 Lesson 03: R against A^(1/3) for eight measured nuclei.
   One slider, r₀, turns a line through the origin (R = r₀ A^(1/3)).
   A line with a free intercept is not offered on purpose: light nuclei have a
   soft edge, so a free fit gives a slope of 1.07 fm, which is not r₀.
   Tapping a point draws that nucleus to scale under the line.
     var s = L03.Size(host, { onDone: fn });   s.r0()  s.ok()  s.extra(true) adds U-238
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, L = window.L03, KEY = 'physicslab.l03.r0', LO = 1.20, HI = 1.28;

  // nucleons of one nucleus inside a sphere of radius 1: even spread in volume, the same picture every time
  function pack(n) {
    var pts = [], i;
    if (n.pts) return n.pts;
    for (i = 0; i < n.A; i++) {
      // three steps that never fall into rows (powers of 1/1.2207), so no spirals show
      var d = Math.cbrt((i + .5) / n.A), z = 1 - 2 * ((i * .819173 + .31) % 1), ph = 2 * Math.PI * ((i * .671044) % 1), s = Math.sqrt(1 - z * z);
      pts.push({ x: d * s * Math.cos(ph), y: d * s * Math.sin(ph), z: d * z, p: Math.floor((i + 1) * n.Z / n.A) > Math.floor(i * n.Z / n.A) });
    }
    // push neighbours apart until they are about evenly spaced, inside the sphere
    var want = 1.75 / Math.cbrt(n.A);
    for (var t = 0; t < 30; t++) {
      for (i = 0; i < n.A; i++) for (var j = 0; j < i; j++) {
        var a = pts[i], b = pts[j], x = a.x - b.x, y = a.y - b.y, w = a.z - b.z, r = Math.sqrt(x * x + y * y + w * w) || 1e-6, f = (want - r) / r / 3;
        if (f > 0) { a.x += x * f; a.y += y * f; a.z += w * f; b.x -= x * f; b.y -= y * f; b.z -= w * f; }
      }
      pts.forEach(function (q) { var m = Math.sqrt(q.x * q.x + q.y * q.y + q.z * q.z); if (m > 1) { q.x /= m; q.y /= m; q.z /= m; } });
    }
    n.pts = pts.sort(function (a, b) { return a.z - b.z; });
    return n.pts;
  }

  L.Size = function (host, o) {
    var r0 = .95, tried = false, extra = false, pick = L.NUC[7];
    try { var s = +localStorage.getItem(KEY); if (s >= .9 && s <= 1.6) { r0 = s; tried = true; } } catch (e) {}
    host.classList.add('cnt', 'ff', 'l03-box');
    var stage = PL.el('div', 'l03-stage'), bar = PL.el('div', 'l03-knob'), lab = PL.el('label', 'l03-read ltr'), inp = PL.el('input', 'gg-slider l03-slider');
    inp.type = 'range'; inp.min = .9; inp.max = 1.6; inp.step = .01; inp.value = r0; inp.dir = 'ltr'; inp.id = 'l03r0'; lab.htmlFor = 'l03r0';
    bar.appendChild(lab); bar.appendChild(inp); host.appendChild(stage); host.appendChild(bar);

    var line, X, Y;
    var pic = L.Pic(stage, 'l03.f2Aria', function (W, add) {
      var H = Math.max(330, Math.min(520, W * .62)), l = 46, r = W - 14, t = 16, b = H - 52, i;
      X = function (v) { return l + v / 6.6 * (r - l); }; Y = function (v) { return b - v / 8.6 * (b - t); };
      for (i = 0; i <= 6; i++) { add('line', { x1: X(i), x2: X(i), y1: t, y2: b, 'class': 'l03-grid' }); add('text', { x: X(i), y: b + 19, 'class': 'l03-t is-tick' }, i); }
      for (i = 0; i <= 8; i += 2) { add('line', { x1: l, x2: r, y1: Y(i), y2: Y(i), 'class': 'l03-grid' }); add('text', { x: l - 8, y: Y(i) + 4, 'class': 'l03-t is-tick is-end' }, i); }
      add('path', { d: 'M' + l + ' ' + t + 'V' + b + 'H' + r, 'class': 'l03-axis' });
      var ax = add('text', { x: (l + r) / 2, y: H - 8, 'class': 'l03-t' }, 'A'); add('tspan', { dy: -6, 'font-size': 10 }, '1/3', ax);
      add('text', { x: 15, y: (t + b) / 2, transform: 'rotate(-90 15 ' + (t + b) / 2 + ')', 'class': 'l03-t' }, 'R (fm)');

      // the chosen nucleus, to its own scale, in the empty corner under the line
      var room = Math.min((r - X(2.7)) / 2, (b - Y(3.9)) / 2) - 6, k = room / 7.7, cx = r - room - 8, cy = b - room - 26, c = .9 * k, R = pick.R * k;
      pack(pick).forEach(function (q) { L.ball(add, cx + q.x * (R - c), cy + q.y * (R - c), c, q.p ? 'is-p' : 'is-n'); });
      add('circle', { cx: cx, cy: cy, r: R, 'class': 'l03-ring' });
      add('text', { x: cx, y: b - 8, 'class': 'l03-t is-strong' }, pick.name + ':  R = ' + pick.R.toFixed(2) + ' fm');

      line = add('line', { x1: X(0), y1: Y(0), x2: 0, y2: 0, 'class': 'l03-line' }); place();
      var under = { 'O-16': 1, 'Ca-40': 1, 'Pb-208': 1, 'Au-197': -1 };             // names below the line: to the right (1) or left (-1) of the point
      L.NUC.concat(extra ? [L.U238] : []).forEach(function (n) {
        var g = add('g', { 'class': 'l03-pt' + (n === pick ? ' is-on' : '') + (n === L.U238 ? ' is-new' : ''), tabindex: 0, role: 'button', 'aria-label': n.name });
        add('circle', { cx: X(n.x), cy: Y(n.R), r: 15, 'class': 'l03-hit' }, null, g);
        add('circle', { cx: X(n.x), cy: Y(n.R), r: n === pick ? 7 : 5.5 }, null, g);
        var low = under[n.name];
        if (W > 520 || n.name !== 'Au-197') add('text', { x: X(n.x) + (low ? 5 * low : -8), y: Y(n.R) + (low ? 24 : -9), 'class': 'l03-t is-tick ' + (low === 1 ? 'is-start' : 'is-end') }, n.name, g);
        function choose() { pick = n; pic.render(); }
        g.addEventListener('click', choose);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); var f = stage.querySelector('.is-on'); if (f) f.focus(); } });
      });
      return H;
    });
    function place() {
      if (!line) return;
      var x = Math.min(6.6, 8.6 / r0); line.setAttribute('x2', X(x)); line.setAttribute('y2', Y(x * r0));
      lab.textContent = 'r₀ = ' + r0.toFixed(2) + ' fm'; inp.setAttribute('aria-valuetext', r0.toFixed(2) + ' fm');
    }
    inp.addEventListener('input', function () { r0 = +inp.value; place(); });
    // judged when the student lets go, not while the line sweeps past
    inp.addEventListener('change', function () { tried = true; try { localStorage.setItem(KEY, r0); } catch (e) {} if (o.onDone) o.onDone(); });
    return {
      r0: function () { return r0; }, tried: function () { return tried; },
      side: function () { return !tried ? 0 : r0 < LO - 1e-9 ? -1 : r0 > HI + 1e-9 ? 1 : 0; },
      ok: function () { return tried && r0 > LO - 1e-9 && r0 < HI + 1e-9; },
      extra: function (yes) { if (yes === extra) return; extra = yes; pick = yes ? L.U238 : L.NUC[7]; pic.render(); }
    };
  };
})();
