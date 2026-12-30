/* ============================================================
   05.1.03 Lesson 03: the pictures of the lesson, drawn as SVG at the real
   width of the page, so the words keep their size on a phone.
     L03.Pic(host, ariaKey, draw)   shared by all of them: draw(W, add) returns the height
     L03.Clay(host)                 eight clay balls pressed into one
     L03.Scatter(host)              electrons against angle for O-16 and C-12
     L03.Balance(host)              helium-4 against its separate parts
   Colours of the page come from css/site.css; lesson.css holds the classes.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, L = window.L03, NS = 'http://www.w3.org/2000/svg';
  L.calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  L.Pic = function (host, aria, draw) {
    var svg = document.createElementNS(NS, 'svg'), last = 0;
    svg.setAttribute('role', 'img'); svg.setAttribute('direction', 'ltr'); host.appendChild(svg);
    function add(tag, at, text, into) {
      var e = document.createElementNS(NS, tag);
      for (var k in at) e.setAttribute(k, at[k]);
      if (text !== undefined && text !== null) e.textContent = text;
      (into || svg).appendChild(e); return e;
    }
    function room() { var c = getComputedStyle(host); return Math.floor(host.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)); }
    function render() {
      var W = room(); if (!(W > 0)) return;
      last = W; svg.textContent = '';
      var H = Math.round(draw(W, add));
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      svg.setAttribute('aria-label', PL.t(aria));
    }
    if (window.ResizeObserver) new ResizeObserver(function () { if (room() !== last) render(); }).observe(host);
    else window.addEventListener('resize', render);
    document.addEventListener('langchange', render);
    render();
    return { render: render, svg: svg };
  };
  // run f(p) with p from 0 to 1 in ms milliseconds, then end(); at once when the device asks for less motion
  L.run = function (ms, f, end) {
    var id = 0, t0 = 0;
    if (L.calm) { f(1); if (end) end(); return function () {}; }
    (function step(now) {
      if (now && !t0) t0 = now;
      var p = now ? Math.min(1, (now - t0) / ms) : 0; f(p);
      if (p < 1) id = requestAnimationFrame(step); else if (end) end();
    })(0);
    return function () { cancelAnimationFrame(id); };
  };
  // a ball with a soft light on one side
  L.ball = function (add, x, y, r, cls, into) {
    var g = add('g', { 'class': 'l03-ball ' + cls }, null, into);
    add('circle', { cx: x, cy: y, r: r }, null, g);
    add('ellipse', { cx: x - r * .32, cy: y - r * .38, rx: r * .34, ry: r * .24, 'class': 'l03-shine' }, null, g);
    return g;
  };

  /* ---------- 1. eight clay balls ---------- */
  L.Clay = function (host) {
    var p = 0, stop = null;
    var pic = L.Pic(host, 'l03.clayAria', function (W, add) {
      var r = Math.min(W / 13, 42), H = r * 6.4, cx = W / 2, cy = H / 2, i;
      var go = Math.min(1, p / .6), ease = go * go * (3 - 2 * go), after = Math.max(0, (p - .6) / .4);
      if (ease < 1) for (i = 0; i < 8; i++) {
        var x = cx + ((i % 4) - 1.5) * 2.5 * r, y = cy + (i < 4 ? -1 : 1) * 1.3 * r;
        L.ball(add, x + (cx - x) * ease * .86, y + (cy - y) * ease * .6, r, 'is-clay');
      } else {
        // the big ball has the volume of eight: twice the radius. Beside it, one of the small balls as it was
        var bx = cx + 1.7 * r * after, sx = cx - 3.1 * r;
        L.ball(add, bx, cy, 2 * r, 'is-clay');
        if (after === 1) {
          L.ball(add, sx, cy, r, 'is-clay');
          [-1, 1].forEach(function (s) { add('circle', { cx: bx + s * r, cy: cy, r: r, 'class': 'l03-ghost' }); });
          add('text', { x: sx, y: cy + 3 * r, 'class': 'l03-t is-strong' }, 'r₀');
          add('text', { x: bx, y: cy + 3 * r, 'class': 'l03-t is-strong' }, 'R = 2 r₀');
        }
      }
      return H + 8;
    });
    return {
      // eight balls into one (yes), or one ball back into eight (no)
      press: function (yes, end) { if (stop) stop(); stop = L.run(1500, function (q) { p = yes ? q : 1 - q; pic.render(); }, end); },
      set: function (done) { if (stop) stop(); p = done ? 1 : 0; pic.render(); }
    };
  };

  /* ---------- 2. electron scattering ----------
     Mott cross-section × (form factor of a harmonic well)², averaged over a detector about ±0.6° wide.
     The dip is where 1 − α q²a² / (2(2 + 3α)) = 0, with α = (Z − 2)/3. */
  function sigma(n, deg) {
    var k = L.E_EL / 197.327, th = deg * Math.PI / 180, s = Math.sin(th / 2), q2 = Math.pow(2 * k * s, 2), al = (n.Z - 2) / 3, a2 = n.a * n.a;
    var F = (1 - al * q2 * a2 / (2 * (2 + 3 * al))) * Math.exp(-q2 * a2 / 4 * (1 - 1 / n.A));
    return n.Z * n.Z * Math.pow(Math.cos(th / 2), 2) / Math.pow(s, 4) * F * F;
  }
  function seen(n, deg) { var t = 0, w = 0; for (var d = -1.5; d <= 1.51; d += .25) { var g = Math.exp(-d * d / .72); t += g * sigma(n, deg + d); w += g; } return t / w; }
  L.dip = function (n, E) { var al = (n.Z - 2) / 3, q = Math.sqrt(2 * (2 + 3 * al) / al) / n.a; return 2 * Math.asin(q / 2 / (E / 197.327)) * 180 / Math.PI; };
  L.Scatter = function (host) {
    return L.Pic(host, 'l03.f1Aria', function (W, add) {
      var H = Math.max(270, Math.min(400, W * .5)), l = 44, r = W - 12, t = 14, b = H - 50, A0 = 34, A1 = 64, top = 2.4, bot = -2.6;
      var X = function (a) { return l + (a - A0) / (A1 - A0) * (r - l); }, Y = function (v) { return t + (top - Math.log10(v)) / (top - bot) * (b - t); }, a, d;
      for (a = 35; a <= 60; a += 5) { add('line', { x1: X(a), x2: X(a), y1: t, y2: b, 'class': 'l03-grid' }); add('text', { x: X(a), y: b + 19, 'class': 'l03-t is-tick' }, a + '°'); }
      for (d = -2; d <= 2; d++) add('line', { x1: l, x2: r, y1: Y(Math.pow(10, d)), y2: Y(Math.pow(10, d)), 'class': 'l03-grid' });
      add('path', { d: 'M' + l + ' ' + t + 'V' + b + 'H' + r, 'class': 'l03-axis' });
      [['O', 'is-a', 'O-16'], ['C', 'is-b', 'C-12']].forEach(function (c) {
        var n = L.HO[c[0]], pts = [], D = L.dip(n, L.E_EL);
        for (a = A0; a <= A1 + .001; a += .25) pts.push(X(a).toFixed(1) + ' ' + Y(seen(n, a)).toFixed(1));
        add('line', { x1: X(D), x2: X(D), y1: Y(seen(n, D)) + 6, y2: b, 'class': 'l03-drop ' + c[1] });
        add('path', { d: 'M' + pts.join('L'), 'class': 'l03-curve ' + c[1] });
        add('text', { x: X(D) + (c[0] === 'O' ? -8 : 8), y: b - 12, 'class': 'l03-t is-strong ' + c[1] + (c[0] === 'O' ? ' is-end' : ' is-start') }, c[2] + ': ' + Math.round(D) + '°');
      });
      add('text', { x: (l + r) / 2, y: H - 8, 'class': 'l03-t' }, PL.t('l03.f1X'));
      add('text', { x: 16, y: (t + b) / 2, transform: 'rotate(-90 16 ' + (t + b) / 2 + ')', 'class': 'l03-t' }, PL.t('l03.f1Y'));
      return H;
    });
  };

  /* ---------- 6. the balance: level until the student has worked out the difference ---------- */
  L.Balance = function (host) {
    var p = 0, stop = null;
    var pic = L.Pic(host, 'l03.f4Aria', function (W, add) {
      var s = Math.min(W / 420, 1.25), H = 236 * s, cx = W / 2, top = 40 * s, arm = 130 * s, a = -7 * p * Math.PI / 180, r = 13 * s;
      add('path', { d: 'M' + cx + ' ' + top + 'V' + (H - 26 * s) + 'M' + (cx - 46 * s) + ' ' + (H - 24 * s) + 'h' + 92 * s, 'class': 'l03-stand', 'stroke-width': 8 * s });
      [-1, 1].forEach(function (d) {
        var x = cx + d * arm * Math.cos(a), y = top + d * arm * Math.sin(a), py = y + 104 * s, w = 62 * s;
        add('path', { d: 'M' + x + ' ' + y + 'L' + (x - w) + ' ' + py + 'M' + x + ' ' + y + 'L' + (x + w) + ' ' + py, 'class': 'l03-wire' });
        add('path', { d: 'M' + (x - w - 4 * s) + ' ' + py + 'h' + (2 * w + 8 * s) + 'q' + -12 * s + ' ' + 16 * s + ' ' + -34 * s + ' ' + 16 * s + 'h' + -(2 * w - 60 * s) + 'q' + -22 * s + ' 0 ' + -34 * s + ' ' + -16 * s + 'z', 'class': 'l03-pan' });
        // left: two protons and two neutrons apart; right: the same four together
        if (d < 0) [-1.5, -.5, .5, 1.5].forEach(function (k, i) { L.ball(add, x + k * 2.25 * r, py - r, r, i % 2 ? 'is-n' : 'is-p'); });
        else [[-.95, -1, 'is-p'], [.95, -1, 'is-n'], [-.8, -2.62, 'is-n'], [.8, -2.62, 'is-p']].forEach(function (k) { L.ball(add, x + k[0] * r, py + k[1] * r, r, k[2]); });
        add('text', { x: x, y: py + 38 * s, 'class': 'l03-t' }, PL.t(d < 0 ? 'l03.f4L' : 'l03.f4R'));
      });
      add('path', { d: 'M' + (cx - arm * Math.cos(a)) + ' ' + (top - arm * Math.sin(a)) + 'L' + (cx + arm * Math.cos(a)) + ' ' + (top + arm * Math.sin(a)), 'class': 'l03-beam', 'stroke-width': 7 * s });
      add('circle', { cx: cx, cy: top, r: 9 * s, 'class': 'l03-hub' });
      if (!p) add('text', { x: cx, y: top - 16 * s, 'class': 'l03-t is-strong' }, PL.t('l03.f4Q'));
      return H;
    });
    var on = false;
    return function (yes, fast) {
      if (yes === on) return; on = yes; if (stop) stop();
      if (!yes || fast) { p = yes ? 1 : 0; return pic.render(); }
      stop = L.run(1100, function (q) { p = 1 - Math.pow(1 - q, 3) * Math.cos(q * 7); pic.render(); }, function () { p = 1; pic.render(); });
    };
  };
})();
