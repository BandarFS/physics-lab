/* ============================================================
   03.1.03 Physics 101, Lab 03: what a component is (theory part).
   A rope pulls a box with a steady 100 N. The student changes its angle and
   sees how much of the pull goes forward and how much goes up. After 90° the
   box fades out and the rope becomes a free arrow with its two components,
   so the minus sign gets a meaning.
     PL.RopeScene(host)
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, D = Math.PI / 180, F = 100;

  // F with a small letter under it, on a canvas, with a halo so it reads over any drawing
  PL.sub = function (g, m, n, x, y, col, halo, z, font) {
    g.save(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = halo; g.fillStyle = col;
    g.font = '700 ' + z + 'px ' + font; var w = g.measureText(m).width; g.font = '700 ' + Math.round(z * 0.72) + 'px ' + font; var v = g.measureText(n).width;
    x -= (w + v) / 2;
    ['strokeText', 'fillText'].forEach(function (f) { g.font = '700 ' + z + 'px ' + font; g[f](m, x, y); g.font = '700 ' + Math.round(z * 0.72) + 'px ' + font; g[f](n, x + w + 1, y + z * 0.28); });
    g.restore();
  };

  PL.RopeScene = function (host) {
    var T = 30, W = 0, H = 0, dpr = 1;
    host.classList.add('cnt', 'ff', 'rope');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas'), bar = PL.el('div', 'rope-bar'), vals = PL.el('p', 'rope-vals ltr'), cap = PL.el('p', 'cnt-status');
    cv.setAttribute('role', 'img'); cap.setAttribute('aria-live', 'polite');
    var sl = PL.el('input'), lab = PL.el('span', 'rope-ang ltr'), fx = PL.el('b', 'is-x'), fy = PL.el('b', 'is-y');
    sl.type = 'range'; sl.min = 0; sl.max = 360; sl.step = 5; sl.value = T; sl.dir = 'ltr';
    sl.addEventListener('input', function () { T = +sl.value; show(); });
    stage.appendChild(cv); bar.appendChild(sl); bar.appendChild(lab); vals.appendChild(fx); vals.appendChild(fy);
    host.appendChild(stage); host.appendChild(bar); host.appendChild(vals); host.appendChild(cap);

    function num(v, d) { var s = Math.abs(v).toFixed(d); return (v < 0 && +s ? '−' : '') + s; }
    function show() {
      var c = Math.cos(T * D), s = Math.sin(T * D);
      lab.textContent = 'θ = ' + T + '°';
      fx.innerHTML = 'F<sub>x</sub> = 100 cos ' + T + '° = ' + num(F * c, 0) + ' N';
      fy.innerHTML = 'F<sub>y</sub> = 100 sin ' + T + '° = ' + num(F * s, 0) + ' N';
      cap.textContent = PL.t(T <= 90 ? 'v03.ropeBox' : 'v03.ropeNeg');
      draw();
    }
    function size() {
      W = stage.clientWidth; if (!W) return;
      H = Math.round(Math.max(270, Math.min(360, W * 0.5))); dpr = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; draw();
    }
    function arrow(g, x1, y1, x2, y2, col, lw) {
      var L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return;
      var a = Math.atan2(y2 - y1, x2 - x1), h = Math.min(L, 8 + lw * 2);
      g.strokeStyle = g.fillStyle = col; g.lineWidth = lw;
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * h * 0.8, y2 - Math.sin(a) * h * 0.8); g.stroke();
      g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - h * Math.cos(a - 0.42), y2 - h * Math.sin(a - 0.42)); g.lineTo(x2 - h * Math.cos(a + 0.42), y2 - h * Math.sin(a + 0.42)); g.closePath(); g.fill();
    }
    function draw() {
      if (!W) return;
      var g = cv.getContext('2d'), a = T * D, c = Math.cos(a), s = Math.sin(a), css = PL.cssVar, font = css('--font-main', 'sans-serif');
      var bg = css('--c-band', '#F6F7F9'), ink = css('--c-ink', '#16181D'), mut = css('--c-muted', '#5B6170'), X = css('--f-x', '#1F6FEB'), Y = css('--f-y', '#A66A00');
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round'; g.direction = 'ltr'; g.textBaseline = 'middle';
      var R = Math.min(W / 2 - 60, H / 2 - 34), ox = W / 2, oy = H / 2, box = T <= 90 ? 1 : Math.max(0, 1 - (T - 90) / 30), px = ox + R * c, py = oy - R * s;
      function word(t, x, y, col, al, z) { g.font = '600 ' + (z || 15) + 'px ' + font; g.textAlign = al || 'center'; g.strokeStyle = bg; g.lineWidth = 5; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
      if (box > 0) { g.globalAlpha = box; crate(g, W, H, ox, oy, R); g.globalAlpha = 1; }
      g.globalAlpha = 1 - 0.75 * box; g.strokeStyle = mut; g.lineWidth = 1;
      g.beginPath(); g.moveTo(ox - R - 26, oy); g.lineTo(ox + R + 26, oy); g.moveTo(ox, oy - R - 14); g.lineTo(ox, oy + R + 14); g.stroke();
      g.globalAlpha = 1 - box; word('+x', ox + R + 40, oy, mut, 'center', 14); word('−x', ox - R - 40, oy, mut, 'center', 14); word('+y', ox, oy - R - 22, mut, 'center', 14); word('−y', ox, oy + R + 22, mut, 'center', 14);
      g.globalAlpha = 1;
      g.setLineDash([5, 6]); g.lineWidth = 1.5;
      g.strokeStyle = X; g.beginPath(); g.moveTo(px, py); g.lineTo(px, oy); g.stroke();
      g.strokeStyle = Y; g.beginPath(); g.moveTo(px, py); g.lineTo(ox, py); g.stroke(); g.setLineDash([]);
      if (T) { g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.arc(ox, oy, R * 0.27, 0, -a, true); g.stroke(); if (T >= 15) word('θ', ox + R * 0.38 * Math.cos(Math.min(a / 2, 0.7)), oy - R * 0.38 * Math.sin(Math.min(a / 2, 0.7)), ink); }
      g.globalAlpha = 1 - box; arrow(g, ox, oy, px, py, ink, 5); g.globalAlpha = 1;
      arrow(g, ox, oy, px, oy, X, 6); arrow(g, ox, oy, ox, py, Y, 6);
      if (box > 0) { g.globalAlpha = box; rope(g, ox, oy, a, R); g.globalAlpha = 1; }
      if (Math.abs(c) > 0.12) PL.sub(g, 'F', 'x', ox + R * c / 2, oy + (s < -0.01 ? -18 : 19), X, bg, 17, font);
      if (Math.abs(s) > 0.12) PL.sub(g, 'F', 'y', ox + (c < -0.01 ? 24 : -26), box > 0.5 ? py + 8 : oy - R * s * 0.78, Y, bg, 17, font);
    }
    // a cardboard box: front, top, tape, and a metal plate where the rope is tied
    function crate(g, w, h, ox, oy, R) {
      var bw = R * 0.95, bh = R * 0.74, x = ox - bw, y = oy - bh * 0.52, by = y + bh, dx = R * 0.2, dy = R * 0.17, q, i, u;
      g.fillStyle = 'rgba(120,130,148,.16)'; g.fillRect(0, by - dy, w, h);
      q = g.createRadialGradient(ox - bw * 0.5, by, 4, ox - bw * 0.5, by, bw * 0.8); q.addColorStop(0, 'rgba(0,0,0,.4)'); q.addColorStop(1, 'rgba(0,0,0,0)');
      g.save(); g.translate(0, by); g.scale(1, 0.2); g.translate(0, -by); g.fillStyle = q; g.fillRect(x - bw * 0.4, by - bw, bw * 1.8, bw * 2); g.restore();
      function quad(col, p) { g.fillStyle = col; g.beginPath(); p.forEach(function (v, i) { if (i) g.lineTo(v[0], v[1]); else g.moveTo(v[0], v[1]); }); g.closePath(); g.fill(); }
      quad('#E2BC8C', [[x, y], [ox, y], [ox - dx, y - dy], [x - dx * 0.15, y - dy]]);
      quad('#EBCFA6', [[x + bw * 0.43, y], [x + bw * 0.57, y], [x + bw * 0.46, y - dy], [x + bw * 0.34, y - dy]]);
      q = g.createLinearGradient(x, y, ox, by); q.addColorStop(0, '#CDA06C'); q.addColorStop(0.55, '#BB8B57'); q.addColorStop(1, '#93693D');
      g.fillStyle = q; g.fillRect(x, y, bw, bh);
      g.strokeStyle = 'rgba(80,48,20,.13)'; g.lineWidth = 1;
      for (i = 1; i < 22; i++) { u = x + bw * i / 22; g.beginPath(); g.moveTo(u, y); g.lineTo(u, by); g.stroke(); }
      g.fillStyle = 'rgba(240,216,176,.6)'; g.fillRect(x + bw * 0.43, y, bw * 0.14, bh * 0.34);
      g.strokeStyle = 'rgba(70,42,18,.7)'; g.lineWidth = 1.5; g.strokeRect(x, y, bw, bh);
      g.fillStyle = '#8C95A5'; g.fillRect(ox - 9, oy - 15, 9, 30);
    }
    // a twisted rope from the box to a gloved hand
    function rope(g, ox, oy, a, R) {
      var L = R, t = 5, q, u, i, z;
      g.save(); g.translate(ox, oy); g.rotate(-a);
      g.strokeStyle = '#7D8696'; g.lineWidth = 3.5; g.beginPath(); g.arc(5, 0, 7, 0, 7); g.stroke();
      q = g.createLinearGradient(0, -t, 0, t); q.addColorStop(0, '#E9D3A4'); q.addColorStop(0.5, '#C9A86C'); q.addColorStop(1, '#806036');
      g.save(); g.beginPath(); g.rect(11, -t, L - 11, 2 * t); g.clip(); g.fillStyle = q; g.fillRect(0, -t, L, 2 * t); g.lineWidth = 1.7; g.strokeStyle = 'rgba(84,56,22,.8)';
      for (u = 4; u < L + 10; u += 7) { g.beginPath(); g.moveTo(u, t); g.bezierCurveTo(u + 2, 1, u + 6, -1, u + 9, -t); g.stroke(); }
      g.restore();
      z = Math.max(0.75, R / 190); g.translate(L, 0); g.scale(z, z);
      q = g.createLinearGradient(0, -12, 0, 12); q.addColorStop(0, '#5F86C9'); q.addColorStop(1, '#2B4778');
      g.fillStyle = q; g.beginPath(); g.moveTo(20, -10); g.lineTo(120, -16); g.lineTo(120, 16); g.lineTo(20, 10); g.closePath(); g.fill();
      g.fillStyle = '#23262E'; g.fillRect(17, -11, 7, 22);
      g.fillStyle = '#8A5A2B'; g.fillRect(-5, -26, 10, 52);
      g.fillStyle = '#D9A441'; g.beginPath(); g.arc(9, 0, 13, 0, 7); g.fill();
      g.strokeStyle = '#7A5514'; g.lineWidth = 1.2;
      for (i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#E0AC4A' : '#E8B755'; g.beginPath(); g.ellipse(-1, -12 + i * 8, 9, 4, 0, 0, 7); g.fill(); g.stroke(); }
      g.restore();
    }
    function words() { sl.setAttribute('aria-label', PL.t('v03.ropeAng')); cv.setAttribute('aria-label', PL.t('v03.ropeAria')); show(); }
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    document.addEventListener('langchange', words); document.addEventListener('themechange', draw);
    if (document.fonts) document.fonts.ready.then(draw);
    words(); size();
  };
})();
