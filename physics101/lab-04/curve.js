/* ============================================================
   03.1.04 Lab 04, question 4: the range against the angle.
   Dots = the student's means, with the uncertainty; the curve = the range law with the student's v₀.
     PL.RangeCurve({ v: 3.5, pts: [{ th, R, u }], page: true, small: false })  → SVG text, for the page or the report
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, G = 9.81, D2R = Math.PI / 180;
  PL.RangeCurve = function (o) {
    function R(a) { return o.v * o.v * Math.sin(2 * a * D2R) / G; }
    var top = Math.ceil((Math.max.apply(null, o.pts.map(function (p) { return p.R + p.u; }).concat(R(45))) + .04) / .25) * .25;
    function X(a) { return 62 + a * 6; }
    function Y(r) { return 272 - r / top * 246; }
    var C = o.page ? { grid: 'var(--c-line-strong)', ink: 'var(--c-muted)', dot: 'var(--c-accent)' } : { grid: '#ddd', ink: '#444', dot: '#173a94' }, s = '', a, r, d = 'M';
    for (a = 0; a <= 90; a += 15) s += '<path d="M' + X(a) + ' 26V272" stroke="' + C.grid + '" stroke-width=".7"/><text x="' + X(a) + '" y="' + (o.small ? 294 : 291) + '" text-anchor="middle">' + a + '</text>';
    for (r = 0; r <= top + .01; r += .25) s += '<path d="M62 ' + Y(r) + 'H602" stroke="' + C.grid + '" stroke-width=".7"/><text x="54" y="' + (Y(r) + 4) + '" text-anchor="end">' + r.toFixed(2) + '</text>';
    for (a = 0; a <= 90; a += 1.5) d += (a ? 'L' : '') + X(a) + ' ' + Y(R(a)).toFixed(1);
    s += '<path class="' + (o.page ? 'pj-draw' : '') + '" pathLength="1" d="' + d + '" fill="none" stroke="#E0702A" stroke-width="3"/>';
    o.pts.forEach(function (p) {
      var x = X(p.th), y1 = Y(p.R + p.u), y2 = Y(p.R - p.u);
      s += '<path d="M' + x + ' ' + y1 + 'V' + y2 + 'M' + (x - 5) + ' ' + y1 + 'h10M' + (x - 5) + ' ' + y2 + 'h10" stroke="' + C.dot + '" stroke-width="1.5"/><circle cx="' + x + '" cy="' + Y(p.R) + '" r="5" fill="' + C.dot + '"/>';
    });
    return '<svg class="pj-svg" width="640" viewBox="' + (o.small ? '-30 0 670' : '0 0 640') + ' 328" role="img" aria-label="' + PL.t('j04.curveAria') + '" font-size="' + (o.small ? 21 : 14) + '" font-family="IBM Plex Sans Arabic, sans-serif" ' + 'style="direction:ltr;fill:' + C.ink + '"' + '>' + s +
      '<text x="332" y="' + (o.small ? 320 : 314) + '" text-anchor="middle">' + PL.t('j04.axT') + '</text><text transform="translate(' + (o.small ? -10 : 14) + ' 150) rotate(-90)" text-anchor="middle">' + PL.t('j04.axR') + '</text></svg>';
  };
})();
