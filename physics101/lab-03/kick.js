/* ============================================================
   03.1.03 Physics 101, Lab 03: what a resultant is (theory part).
   Two players kick one ball at the same moment, each with a force and an angle. The ball goes
   along the sum of the two forces. Then one player kicks with that sum: the path is the same.
   Seen from above. The ball starts at rest, and the kicks last the same short time, so the ball
   leaves along F_R.
     PL.KickScene(host)
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, D = Math.PI / 180;
  var K1 = [1.15, -25], K2 = [0.95, 50];                     // [length, angle] of the two kicks
  var RX = K1[0] * Math.cos(K1[1] * D) + K2[0] * Math.cos(K2[1] * D), RY = K1[0] * Math.sin(K1[1] * D) + K2[0] * Math.sin(K2[1] * D);
  var R = [Math.hypot(RX, RY), Math.atan2(RY, RX) / D];

  PL.KickScene = function (host) {
    var W = 0, H = 0, dpr = 1, one = false, t = 0, run = 0, T = 1700;   // t: 0 before the kick, 1 when the ball rests
    host.classList.add('cnt', 'ff', 'rope', 'kick');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas'), cap = PL.el('p', 'cnt-status'), bar = PL.el('div', 'kick-bar'), btn = PL.el('button', 'btn btn-primary pl-btn');
    cv.setAttribute('role', 'img'); cap.setAttribute('aria-live', 'polite'); btn.type = 'button';
    stage.appendChild(cv); bar.appendChild(btn); host.appendChild(stage); host.appendChild(cap); host.appendChild(bar);
    btn.addEventListener('click', function () {
      if (run) return;
      if (t >= 1 && one) { one = false; t = 0; words(); return; }
      if (t >= 1) one = true;
      play();
    });
    function play() {
      t = 0; if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { t = 1; words(); return; }
      var t0 = 0; run = 1; words();
      requestAnimationFrame(function f(now) {
        t0 = t0 || now; t = Math.min(1, (now - t0) / T);
        if (t < 1) { draw(); requestAnimationFrame(f); } else { run = 0; words(); }
      });
    }
    function words() {
      btn.textContent = PL.t(t < 1 ? 'v03.kGo' : one ? 'v03.kBack' : 'v03.kOne'); btn.disabled = !!run;
      cap.innerHTML = PL.t(t < 1 ? (one ? 'v03.kCap1' : 'v03.kCap0') : one ? 'v03.kCap3' : 'v03.kCap2');
      cv.setAttribute('aria-label', PL.t('v03.kAria')); draw();
    }
    function size() {
      W = stage.clientWidth; if (!W) return;
      H = Math.round(Math.max(230, Math.min(340, W * 0.42))); dpr = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; draw();
    }
    function draw() {
      if (!W) return;
      var g = cv.getContext('2d'), css = PL.cssVar, font = css('--font-main', 'sans-serif'), lt = (document.documentElement.getAttribute('data-theme') || 'light') === 'light';
      var c1 = css('--f-a', '#B4480F'), c2 = css('--f-b', '#6D3FC0'), cR = css('--f-r', '#16181D'), halo = lt ? '#EAF5E8' : '#12251A';
      var U = Math.min(W * 0.17, H * 0.42), ox = W * 0.3, oy = H * 0.56, r = Math.max(9, U * 0.12), i;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.direction = 'ltr'; g.lineCap = g.lineJoin = 'round'; g.textBaseline = 'middle'; g.textAlign = 'center';
      for (i = 0; i < 10; i++) { g.fillStyle = lt ? (i % 2 ? '#D3EBD0' : '#C6E3C3') : (i % 2 ? '#1D3826' : '#19311F'); g.fillRect(W * i / 10, 0, W / 10 + 1, H); }
      function P(l, a) { return [ox + U * l * Math.cos(a * D), oy - U * l * Math.sin(a * D)]; }
      // the goal stands where the resultant points
      var far = (W - ox - Math.max(26, W * 0.055)) / Math.cos(R[1] * D) / U, G = P(far, R[1]), gh = Math.min(H * 0.3, 62), gw = Math.max(18, W * 0.04);
      g.strokeStyle = lt ? '#fff' : 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(G[0], 0); g.lineTo(G[0], H); g.stroke();
      g.strokeStyle = lt ? 'rgba(60,80,70,.35)' : 'rgba(255,255,255,.28)'; g.lineWidth = 1; g.beginPath();
      for (i = 0; i <= gw; i += 6) { g.moveTo(G[0] + i, G[1] - gh); g.lineTo(G[0] + i, G[1] + gh); }
      for (i = -gh; i <= gh; i += 6) { g.moveTo(G[0], G[1] + i); g.lineTo(G[0] + gw, G[1] + i); } g.stroke();
      g.strokeStyle = lt ? '#44504A' : '#E8EEEA'; g.lineWidth = 4; g.beginPath(); g.moveTo(G[0] + gw, G[1] - gh); g.lineTo(G[0], G[1] - gh); g.moveTo(G[0], G[1] + gh); g.lineTo(G[0] + gw, G[1] + gh); g.stroke();
      // time: the leg swings, then the ball leaves and slows down on the grass
      var hit = 0.2, swing = Math.min(1, t / hit), s = t <= hit ? 0 : 1 - Math.pow(1 - (t - hit) / (1 - hit), 2), end = far + (gw * 0.5) / U, B = P(end * s, R[1]);
      if (s) { g.strokeStyle = cR; g.lineWidth = 2; g.setLineDash([3, 7]); g.beginPath(); g.moveTo(ox, oy); g.lineTo(B[0], B[1]); g.stroke(); g.setLineDash([]); }
      if (one) player(R[1], cR, ''); else { player(K1[1], c1, '1'); player(K2[1], c2, '2'); }
      if (one || t >= 1) arrow(R, cR, 'R', 6);
      if (!one) { arrow(K1, c1, '1', 5); arrow(K2, c2, '2', 5); }
      ball(B[0], B[1], s * end * U / r);

      // a player from above, facing the ball: legs, arms, shirt, then the head with its hair
      function player(a, col, n) {
        var k = U / 100, b = 92 - 10 * swing, skin = lt ? '#E0AC84' : '#CF9C74', dark = '#22262E';
        function line(ps, c, w) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); ps.forEach(function (p) { g.lineTo(p[0] - b, p[1]); }); g.stroke(); }
        function oval(x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x - b, y, rx, ry, 0, 0, 7); g.fill(); }
        var foot = b - 42 + 22 * swing;
        g.save(); g.translate(ox, oy); g.rotate(-a * D); g.scale(k, k);
        oval(5, 7, 21, 42, 'rgba(0,0,0,.15)');
        line([[2, -12], [17, -15]], skin, 9); oval(22, -15, 10, 5.5, dark);                 // the leg that stands
        line([[2, 11], [foot - 8, 6]], skin, 10); oval(foot, 5, 12, 6, dark);                // the leg that kicks
        oval(5, 0, 12, 19, '#F4F5F7');                                                       // shorts
        line([[0, -25], [-9, -38]], col, 12); line([[-9, -38], [-22, -42]], skin, 7.5); oval(-24, -42, 5, 5, skin);      // one arm back
        line([[0, 25], [10, 36]], col, 12); line([[10, 36], [25, 36]], skin, 7.5); oval(27, 36, 5, 5, skin);             // one arm forward
        g.fillStyle = col; g.beginPath(); g.ellipse(-b - 1, 0, 13, 31, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1.5; g.stroke();
        oval(12, 0, 4, 3, skin); oval(3, 0, 11, 10, skin); oval(0, 0, 11, 10.5, '#3B2618');  // nose, face, hair
        g.restore();
        if (n) {
          var q = P(-(b + 34) / 100, a); g.font = '700 ' + Math.max(14, Math.round(20 * k)) + 'px ' + font;
          g.lineWidth = 5; g.strokeStyle = halo; g.strokeText(n, q[0], q[1]); g.fillStyle = col; g.fillText(n, q[0], q[1]);
        }
      }
      function arrow(f, col, n, w) {
        var a = -f[1] * D, L = U * f[0], h = 9 + w * 1.6, q = P(f[0] + 0.2, f[1]), pass;
        for (pass = 0; pass < 2; pass++) {
          g.save(); g.translate(ox, oy); g.rotate(a); g.strokeStyle = g.fillStyle = pass ? col : halo; g.lineWidth = w + (pass ? 0 : 5);
          g.beginPath(); g.moveTo(r + 3, 0); g.lineTo(L - h * 0.7, 0); g.stroke();
          g.beginPath(); g.moveTo(L, 0); g.lineTo(L - h, -h * 0.48); g.lineTo(L - h, h * 0.48); g.closePath(); if (!pass) { g.lineWidth = 5; g.stroke(); } g.fill(); g.restore();
        }
        if (n === 'R') q[1] -= 20;
        PL.sub(g, 'F', n, q[0], q[1], col, halo, 18, font);
      }
      function ball(x, y, roll) {
        g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x + 2, y + 4, r, r * 0.9, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.strokeStyle = '#22262E'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
        g.save(); g.beginPath(); g.arc(x, y, r - 0.7, 0, 7); g.clip(); g.translate(x, y); g.rotate(roll * 0.5); g.fillStyle = '#22262E';
        g.beginPath(); for (var j = 0; j < 5; j++) g.lineTo(r * 0.38 * Math.cos(j * 72 * D), r * 0.38 * Math.sin(j * 72 * D)); g.closePath(); g.fill();
        for (j = 0; j < 5; j++) { g.beginPath(); g.arc(r * 1.02 * Math.cos((j * 72 + 36) * D), r * 1.02 * Math.sin((j * 72 + 36) * D), r * 0.3, 0, 7); g.fill(); }
        g.restore();
      }
    }
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    document.addEventListener('langchange', words); document.addEventListener('themechange', draw);
    if (document.fonts) document.fonts.ready.then(draw);
    words(); size();
  };
})();
