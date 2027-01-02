/* ============================================================
   03.1.04 Physics 101, Lab 04: one fall, seen from two places (theory part).
   A passenger lets go of a ball in a bus that moves at a constant 4 m/s.
   From inside the ball falls straight down; from the pavement it draws a curve.
   Both pictures are the same motion. Changing the view plays the fall again from the start,
   so the new observer also sees the moment of letting go (Bandar, 2027-01-02).
     PL.BusScene(host)
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, G = 9.81, U = 4, DROP = 1.2, T = Math.sqrt(2 * DROP / G), LEAD = .32, SLOW = 3;

  PL.BusScene = function (host) {
    var inside = true, t = T, run = 0, W = 0, H = 0, dpr = 1, k = 1;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    host.classList.add('cnt', 'ff', 'bus');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas'), bar = PL.el('div', 'bus-bar'), cap = PL.el('p', 'cnt-status');
    cv.setAttribute('role', 'img'); cap.setAttribute('aria-live', 'polite'); stage.appendChild(cv); host.appendChild(stage); host.appendChild(bar); host.appendChild(cap);
    var bIn = PL.el('button', 'pl-chip'), bOut = PL.el('button', 'pl-chip'), go = PL.el('button', 'btn btn-primary pl-btn');
    [bIn, bOut, go].forEach(function (b) { b.type = 'button'; bar.appendChild(b); });
    bIn.addEventListener('click', function () { inside = true; words(); drop(); }); bOut.addEventListener('click', function () { inside = false; words(); drop(); }); go.addEventListener('click', drop);
    function words() {
      bIn.textContent = PL.t('j04.busIn'); bOut.textContent = PL.t('j04.busOut'); go.textContent = PL.t('j04.busGo');
      bIn.setAttribute('aria-pressed', String(inside)); bOut.setAttribute('aria-pressed', String(!inside));
      cap.textContent = PL.t(inside ? 'j04.busCapIn' : 'j04.busCapOut'); cv.setAttribute('aria-label', PL.t('j04.busAria'));
    }
    function drop() {
      cancelAnimationFrame(run); if (calm) { t = T; return draw(); }
      var t0 = performance.now();
      (function step(now) { t = Math.min(T, -LEAD + Math.max(0, now - t0) / 1000 / SLOW); draw(); if (t < T) run = requestAnimationFrame(step); })(t0);
    }
    function size() {
      W = stage.clientWidth; if (!W) return;
      k = Math.min(W / 5.6, 104); H = Math.round(k * 2.62 + 16); dpr = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; draw();
    }
    function draw() {
      if (!W) return;
      var g = cv.getContext('2d'), css = PL.cssVar, bg = css('--c-band', '#F6F7F9'), acc = css('--c-accent', '#2457D6'), mut = css('--c-muted', '#5B6170'), i, x;
      var LEN = 3, road = H - 20, floor = road - .42 * k, s = U * t;                               // s: where the bus is now, 0 when the ball is let go
      var home = inside ? (W - LEN * k) / 2 - s * k : (W - (LEN + U * T) * k) / 2;                 // the screen place of the world point 0
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.direction = 'ltr'; g.lineCap = g.lineJoin = 'round'; g.fillStyle = bg; g.fillRect(0, 0, W, H);
      // houses and trees stand still in the world
      for (i = -4; i <= 8; i++) {
        x = home + (i * 1.5 + .4) * k; if (x < -k * 1.4 || x > W + k) continue;
        g.globalAlpha = .28;
        if (i % 2) { g.fillStyle = '#8A6239'; g.fillRect(x + .2 * k, road - .75 * k, .09 * k, .75 * k); g.fillStyle = '#4F8F55'; g.beginPath(); g.arc(x + .245 * k, road - 1.05 * k, .42 * k, 0, 7); g.fill(); }
        else { g.fillStyle = mut; g.fillRect(x, road - 2.15 * k, 1.05 * k, 2.15 * k); g.fillStyle = bg; for (var a = 0; a < 6; a++) g.fillRect(x + (.16 + .46 * (a % 2)) * k, road - (1.95 - .55 * Math.floor(a / 2)) * k, .26 * k, .3 * k); }
        g.globalAlpha = 1;
      }
      g.fillStyle = 'rgba(128,136,150,.55)'; g.fillRect(0, road, W, 4);
      // the bus: at the moment of letting go it stands at 0 (a faint picture, from the pavement)
      if (!inside && t > 0) { g.globalAlpha = .18; bus(home); g.globalAlpha = 1; }
      bus(home + s * k);
      function bus(b) {
        g.save(); g.translate(b, 0);
        g.fillStyle = '#F2B632'; g.beginPath(); g.roundRect(0, road - 2.5 * k, LEN * k, 2.33 * k, [.2 * k, .26 * k, .08 * k, .08 * k]); g.fill();
        g.fillStyle = '#E9F1FA'; g.beginPath(); g.roundRect(.14 * k, road - 2.34 * k, 2.3 * k, 1.92 * k, .08 * k); g.fill(); g.beginPath(); g.roundRect(2.54 * k, road - 2.34 * k, .34 * k, 1.1 * k, .08 * k); g.fill();
        g.fillStyle = '#B97F12'; g.fillRect(0, floor, LEN * k, .06 * k);
        [.62, 2.3].forEach(function (w) { g.fillStyle = '#22262D'; g.beginPath(); g.arc(w * k, road - .2 * k, .23 * k, 0, 7); g.fill(); g.fillStyle = '#A9AFBC'; g.beginPath(); g.arc(w * k, road - .2 * k, .09 * k, 0, 7); g.fill(); });
        // the passenger, arm out
        g.strokeStyle = '#2F4F86'; g.lineWidth = .3 * k; g.beginPath(); g.moveTo(.55 * k, floor - 1.12 * k); g.lineTo(.55 * k, floor - .72 * k); g.stroke();
        g.strokeStyle = '#33383F'; g.lineWidth = .13 * k; g.beginPath(); g.moveTo(.48 * k, floor - .6 * k); g.lineTo(.48 * k, floor - .07 * k); g.moveTo(.63 * k, floor - .6 * k); g.lineTo(.63 * k, floor - .07 * k); g.stroke();
        g.strokeStyle = '#D9A47C'; g.lineWidth = .1 * k; g.beginPath(); g.moveTo(.6 * k, floor - 1.18 * k); g.lineTo(1.05 * k, floor - DROP * k - .13 * k); g.stroke();
        g.fillStyle = '#D9A47C'; g.beginPath(); g.arc(.55 * k, floor - 1.5 * k, .17 * k, 0, 7); g.fill(); g.fillStyle = '#33383F'; g.beginPath(); g.arc(.54 * k, floor - 1.54 * k, .175 * k, 3.1, 6.3); g.fill();
        g.restore();
      }
      // the ball: its trace as this observer sees it, and a picture every fifth of the fall
      var r = .1 * k, now = Math.max(0, t), at = function (q) { return [home + ((inside ? s : U * q) + 1.13) * k, floor - r - (DROP - .5 * G * q * q) * k]; };
      g.strokeStyle = acc; g.lineWidth = 2.6; g.beginPath(); for (i = 0; i <= 40; i++) { x = at(now * i / 40); g.lineTo(x[0], x[1]); } if (t > 0) g.stroke();
      for (i = 0; i < 5; i++) if (i * T / 5 < now) { x = at(i * T / 5); ball(x[0], x[1], .45); }
      x = t < 0 ? [home + (s + 1.13) * k, at(0)[1]] : at(now); ball(x[0], x[1], 1);
      function ball(X, Y, a) { g.globalAlpha = a; g.fillStyle = '#D1452F'; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(X - r * .3, Y - r * .35, r * .3, 0, 7); g.fill(); g.globalAlpha = 1; }
    }
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    document.addEventListener('langchange', words); document.addEventListener('themechange', draw);
    words(); size();
  };
})();
