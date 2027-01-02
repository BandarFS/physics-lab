/* ============================================================
   03.1.03 Lab 03: Figure 1, the force table seen at an angle, with its legs.
     PL.ForceRig()   → an SVG string, for the theory and for the report
   Every point is given in three dimensions (x to 0°, y to 90°, z up) and P() lays it on the page:
   the eye looks down at 35°, so depth is shortened by sin 35° and height by cos 35°.
   The drawn forces are 4 : 3 : 5 at 40°, 130° and 256.87°, a true balance.
   The table keeps its own light colours in dark mode, like a photograph.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, D = Math.PI / 180, SE = Math.sin(35 * D), CE = Math.cos(35 * D), CX = 450, CY = 190, R = 190, FLOOR = -330, count = 0;
  var DARK = '#2E3440', STEEL = '#3F4653', BRASS = '#6d5018';
  function P(x, y, z) { return [CX + x, CY - (y * SE + z * CE)]; }
  function pol(r, a, z) { return P(r * Math.cos(a * D), r * Math.sin(a * D), z || 0); }
  function f(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }

  PL.ForceRig = function () {
    var id = 'frig' + (++count), s = '';                      // the figure is drawn twice on the page, so its colour names differ
    function url(n) { return 'url(#' + id + n + ')'; }
    function grad(n, stops, attr) { return '<linearGradient id="' + id + n + '"' + (attr || '') + '>' + stops.map(function (c, i) { return '<stop offset="' + [0, 0.35, 1][i] + '" stop-color="' + c + '"/>'; }).join('') + '</linearGradient>'; }
    function path(ps, c, w) { s += '<path d="M' + ps.map(f).join('L') + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }
    function oval(p, r, fill, c, w) { s += '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="' + r + '" ry="' + (r * SE).toFixed(1) + '" fill="' + fill + '" stroke="' + (c || 'none') + '" stroke-width="' + (w || 1) + '"/>'; }
    function leg(a) {
      var h = pol(16, a, -292), k = pol(165, a, FLOOR + 14), t = pol(165, a, FLOOR + 30), b = pol(165, a, FLOOR);
      path([h, k], DARK, 20); path([[h[0] - 1, h[1] - 4], [k[0] - 1, k[1] - 4]], '#5B6474', 9);
      path([t, b], '#B9A067', 7); oval(t, 11, '#D8BE80', '#7a5a20'); oval(b, 9, '#3A404C');
    }
    function weights(a, col, n) {
      var x = (R + 26) * Math.cos(a * D), y = (R + 26) * Math.sin(a * D), z = Math.sin(a * D) > 0 ? -205 : -140, hook = P(x, y, z + 18);
      function disc(z, h, r) {
        var q = P(x, y, z), u = P(x, y, z + h);
        s += '<path d="M' + (q[0] - r).toFixed(1) + ' ' + q[1].toFixed(1) + 'V' + u[1].toFixed(1) + 'H' + (q[0] + r).toFixed(1) + 'V' + q[1].toFixed(1) + 'A' + r + ' ' + (r * SE).toFixed(1) + ' 0 0 1 ' + (q[0] - r).toFixed(1) + ' ' + q[1].toFixed(1) + 'Z" fill="' + url('b') + '" stroke="' + BRASS + '"/>';
        oval(u, r, '#E7C987', BRASS);
      }
      path([P(x, y, -2), P(x, y, z)], col, 2.8); path([P(x, y, z), P(x, y, z - 62)], '#6F7680', 3.4);
      disc(z - 72, 8, 25); for (var i = 0; i < n; i++) disc(z - 64 + i * 13, 12, 22);
      path([P(x, y, z + 14), P(x, y, z - 64 + n * 13)], '#6F7680', 3.6);
      s += '<circle cx="' + hook[0].toFixed(1) + '" cy="' + hook[1].toFixed(1) + '" r="5" fill="none" stroke="#6F7680" stroke-width="2.6"/>';
    }
    function pulley(a, col) {
      var c = Math.cos(a * D), q = Math.sin(a * D), w = [], i, m = pol(R + 12, a, -4);
      path([pol(15, a, 9), pol(R + 12, a, 11)], col, 3);
      if (q > 0) path([pol(R - 9, a, 5), pol(R + 9, a, 5)], STEEL, 7);
      else path([pol(R - 9, a, 5), pol(R + 5, a, 5), pol(R + 5, a, -18)], STEEL, 7);
      path([pol(R + 6, a, -6), pol(R + 15, a, -3)], STEEL, 7);
      for (i = 0; i < 36; i++) w.push(P((R + 12 + 15 * Math.cos(i * 10 * D)) * c, (R + 12 + 15 * Math.cos(i * 10 * D)) * q, -4 + 15 * Math.sin(i * 10 * D)));
      s += '<path d="M' + w.map(f).join('L') + 'Z" fill="#E3E6EB" stroke="' + DARK + '" stroke-width="3.4"/><circle cx="' + m[0].toFixed(1) + '" cy="' + m[1].toFixed(1) + '" r="3" fill="' + DARK + '"/>';
      for (w = [], i = 0; i <= 9; i++) w.push(P((R + 12 + 14.5 * Math.cos(i * 10 * D)) * c, (R + 12 + 14.5 * Math.cos(i * 10 * D)) * q, -3 + 14.5 * Math.sin(i * 10 * D)));
      path(w, col, 3);                                         // the string lies on the wheel, then hangs
    }
    // the end of a string, tied to the ring
    function knot(a, col) { var k = pol(15, a, 9); s += '<circle cx="' + k[0].toFixed(1) + '" cy="' + k[1].toFixed(1) + '" r="3.8" fill="' + col + '"/>'; }
    // half of the ring: the far half goes behind the pin, the near half in front of it
    function half(near) { var y = P(0, 0, 9)[1].toFixed(1); ['#22262E', '#AEB6C2'].forEach(function (c, i) { s += '<path d="M' + (CX - 15) + ' ' + y + 'A15 8.6 0 0 ' + (near ? 0 : 1) + ' ' + (CX + 15) + ' ' + y + '" fill="none" stroke="' + c + '" stroke-width="' + (i ? 1.6 : 4.6) + '"/>'; }); }
    // name, angle, colour, number of slotted masses on the hanger (the hanger counts as one)
    var FS = [['1', 40, '#B4480F', 3], ['2', 130, '#6D3FC0', 2], ['E', 256.87, '#0B7370', 4]], top = P(0, 0, 0), low = P(0, 0, -14), i, foot = P(0, 0, -281);

    s += '<ellipse cx="' + CX + '" cy="' + P(0, 0, FLOOR)[1].toFixed(1) + '" rx="200" ry="105" fill="' + url('s') + '"/>';
    leg(90); weights(FS[0][1], FS[0][2], FS[0][3]); weights(FS[1][1], FS[1][2], FS[1][3]);
    oval(P(0, 0, -290), 30, '#3A404C', '#22262E', 1.5); oval(P(0, 0, -280), 30, '#4B5362', '#22262E', 1.5);
    s += '<rect x="' + (CX - 12) + '" y="' + low[1].toFixed(1) + '" width="24" height="' + (foot[1] - low[1]).toFixed(1) + '" fill="' + url('p') + '"/>';
    leg(210); leg(330);
    s += '<path d="M' + (CX - R) + ' ' + low[1].toFixed(1) + 'A' + R + ' ' + (R * SE).toFixed(1) + ' 0 0 0 ' + (CX + R) + ' ' + low[1].toFixed(1) + 'V' + top[1] + 'H' + (CX - R) + 'Z" fill="' + url('r') + '" stroke="' + DARK + '" stroke-width="1.6"/>';
    oval(top, R, url('t'), DARK, 1.8);
    for (i = 0; i < 360; i += 5) path([pol(R - 3, i), pol(R - 3 - (i % 30 ? i % 10 ? 6 : 10 : 16), i)], '#4A5160', i % 30 ? 1 : 1.8);
    for (i = 0; i < 360; i += 30) { var n = pol(R - 33, i); s += '<text transform="translate(' + n[0].toFixed(1) + ' ' + (n[1] + 4).toFixed(1) + ') scale(1 .8)" font-size="15" fill="#3A404C">' + i + '°</text>'; }
    pulley(FS[0][1], FS[0][2]); pulley(FS[1][1], FS[1][2]);
    half(false); knot(FS[0][1], FS[0][2]); knot(FS[1][1], FS[1][2]);
    oval(P(0, 0, 0), 5, '#59616F'); path([P(0, 0, 0), P(0, 0, 32)], '#59616F', 4.4); path([P(-0.8, 0, 1), P(-0.8, 0, 31)], '#D5DAE1', 1.5);   // the pin stands on the disc, through the ring
    s += '<circle cx="' + CX + '" cy="' + P(0, 0, 34)[1].toFixed(1) + '" r="4.6" fill="#B42318"/>'; half(true);
    path([pol(15, FS[2][1], 9), pol(R + 12, FS[2][1], 11)], FS[2][2], 3); knot(FS[2][1], FS[2][2]); weights(FS[2][1], FS[2][2], FS[2][3]); pulley(FS[2][1], FS[2][2]);
    FS.forEach(function (F) {
      var q = pol(F[0] === 'E' ? R * 0.5 : R * 0.41, F[1], 32);
      s += '<text x="' + (q[0] - (F[0] === 'E' ? 14 : 0)).toFixed(1) + '" y="' + q[1].toFixed(1) + '" fill="' + F[2] + '" font-size="25" font-weight="700">F<tspan font-size="17" dy="5">' + F[0] + '</tspan></text>';
    });
    // the resultant: no string pulls along it, so it is a see-through dashed arrow, opposite to F_E
    var ra = FS[2][1] - 180, h = pol(118, ra, 9), u1 = pol(99, ra + 5, 9), u2 = pol(99, ra - 5, 9), rl = pol(84, ra + 24, 9);
    s += '<g opacity=".5"><path d="M' + f(pol(36, ra, 9)) + 'L' + f(pol(101, ra, 9)) + '" fill="none" stroke="#16181D" stroke-width="6" stroke-dasharray="11 9" stroke-linecap="butt"/><path d="M' + f(h) + 'L' + f(u1) + 'L' + f(u2) + 'Z" fill="#16181D"/></g>' +
      '<text x="' + rl[0].toFixed(1) + '" y="' + rl[1].toFixed(1) + '" fill="#16181D" fill-opacity=".7" font-size="25" font-weight="700">F<tspan font-size="17" dy="5">R</tspan></text>';
    // names: a dot on the part, a line, and the word
    function name(p, x, y, k) {
      var right = x > CX;
      s += '<path d="M' + f(p) + 'L' + x + ' ' + y + '" stroke="var(--c-muted,#777)" stroke-width="1.3"/><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" fill="var(--c-muted,#777)"/>' +
        '<text x="' + (x + (right ? 7 : -7)) + '" y="' + (y + 7) + '" font-size="21" text-anchor="' + (right ? 'start' : 'end') + '" fill="var(--c-ink,#222)">' + PL.t('v03.' + k) + '</text>';
    }
    var w1 = P((R + 26) * Math.cos(FS[0][1] * D), (R + 26) * Math.sin(FS[0][1] * D), -245), wE = P((R + 26) * Math.cos(FS[2][1] * D), (R + 26) * Math.sin(FS[2][1] * D), -95);
    name(pol(R + 22, FS[0][1], 8), 664, 78, 'figPul'); name(pol(15, -20, 9), 664, 158, 'figRing'); name([w1[0] + 23, w1[1]], 664, 268, 'figHan');
    name(pol(95, 330, -303), 664, 385, 'figLegs'); name(pol(165, 330, FLOOR + 30), 664, 452, 'figScrew');
    name(pol(R - 8, 176), 240, 160, 'figScale'); name(wE, 240, 350, 'figStr');

    return '<svg viewBox="150 28 690 545" direction="ltr" role="img" aria-label="' + PL.t('v03.figAria') + '" font-family="IBM Plex Sans Arabic, sans-serif" text-anchor="middle" stroke-linecap="round" stroke-linejoin="round"><defs>' +
      '<radialGradient id="' + id + 's"><stop offset="0" stop-opacity=".28"/><stop offset="1" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 't" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DDE1E8"/></linearGradient>' +
      grad('r', ['#6A7382', '#C9CED7', '#59616F']) + grad('p', ['#4C5462', '#C5CAD3', '#3C4350']) + grad('b', ['#9A7430', '#EBCB86', '#8A6524']) + '</defs>' + s + '</svg>';
  };
})();
