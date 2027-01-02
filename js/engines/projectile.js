/* ============================================================
   Physics Lab: the PROJECTILE ENGINE and its LAUNCHER (03.3)
   A spring launcher fires a 16 mm steel ball. Two set-ups:
     'flat'   fired horizontally from h = 1.00 m, the ball lands on the floor
     'level'  fired at an angle, the ball lands on a bench at the height of the muzzle

   Physics (seeded per student, D15), g = 9.81 m/s² (D33), no air:
     v₀     3.20 to 3.80 m/s, the same at every angle (a simplification, accepted by Bandar 2027-01-02)
     scatter of one shot: 0.5 % in the speed, 0.25° in the angle (Bandar accepted 2026-12-29)
     x = v₀ cos θ · t,  y = v₀ sin θ · t − ½ g t²
   The carbon paper is read to 1 mm. Air takes 0.2 to 0.4 % off the range of this ball, less than the scatter.

   How a lab uses it:
     var pj = PL.Projectile(PL.Rand('p101lab04|' + seed));
     pj.shot('level', 30, 2)     // { R, t, v, a }: shot no. 2 at 30°, the same every time
     var gun = PL.LauncherPanel(host, {
       id: 'p101lab04-v1', engine: pj, angles: [10, 20, 30, 45, 60],
       marks: function (mode, th) { return [R, …]; },     // the readings already taken, drawn as dots on the paper
       need: function (mode) { return 3; },               // shots wanted in one set-up; then the button leads to the next angle
       onReading: function (r) { … }                      // r = { mode, th, R, k }
     });
     gun.use('level')  gun.angle(30)  gun.refresh()  gun.busy()  gun.reset()
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, G = 9.81, D2R = Math.PI / 180, H0 = 1.00;

  PL.Projectile = function (R) {
    var v0 = R.range(3.2, 3.8);
    return {
      v0: v0, h: H0, g: G,
      shot: function (mode, th, k) {
        var r = R.child(mode + '|' + th + '|k=' + k), v = v0 * (1 + 0.005 * r.gauss()), a = ((mode === 'flat' ? 0 : th) + 0.25 * r.gauss()) * D2R;
        var vy = v * Math.sin(a), h = mode === 'flat' ? H0 : 0, t = (vy + Math.sqrt(vy * vy + 2 * G * h)) / G;
        return { R: Math.round(v * Math.cos(a) * t * 1000) / 1000, t: t, v: v, a: a };
      }
    };
  };
  PL.Projectile.H = H0; PL.Projectile.G = G;

  /* ---------- sound: made here ---------- */
  var ac = null;
  function tone(list) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var n = ac.currentTime;
      list.forEach(function (p) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.frequency.setValueAtTime(p[0], n); o.frequency.exponentialRampToValueAtTime(p[3] || p[0], n + p[2]);
        g.gain.setValueAtTime(p[1], n); g.gain.exponentialRampToValueAtTime(0.0001, n + p[2]);
        o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + p[2] + .01);
      });
    } catch (e) { /* no sound: fine */ }
  }
  function click() { tone([[320, .35, .07, 90], [1900, .12, .03]]); }
  function knock() { tone([[190, .45, .09, 70], [1450, .12, .04]]); }

  PL.LauncherPanel = function (host, o) {
    var KEY = 'physicslab.table.' + o.id + '-shots', SLOW = 2;                 // shown at half speed: the real flight takes half a second
    var st = { mode: 'flat', th: o.angles[0], busy: false, t: 0, shot: null, sound: true }, count = {};
    try { count = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    host.innerHTML = ''; host.classList.add('cnt', 'ff', 'pj');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas'), ctl = PL.el('div', 'cnt-controls'), status = PL.el('p', 'cnt-status');
    cv.setAttribute('role', 'img'); status.setAttribute('aria-live', 'polite');
    stage.appendChild(cv); host.appendChild(stage); host.appendChild(ctl); host.appendChild(status);

    function th() { return st.mode === 'flat' ? 0 : st.th; }
    function marks(a) { return o.marks(st.mode, a === undefined ? th() : a); }
    function full(a) { return marks(a).length >= o.need(st.mode); }

    function next() { return o.angles.filter(function (a) { return !full(a); })[0] || null; }

    /* ---------- controls ---------- */
    function build() {
      ctl.innerHTML = '';
      if (st.mode === 'level') {
        var g = PL.el('div', 'cnt-group'), row = PL.el('div', 'cnt-row');
        g.appendChild(PL.el('span', 'cnt-label', PL.t('pj.angle')));
        o.angles.forEach(function (a) {
          var c = PL.el('button', 'pl-chip', PL.iso(a + '°' + (full(a) ? ' ✓' : ''))); c.type = 'button';
          c.setAttribute('aria-pressed', a === st.th ? 'true' : 'false'); c.disabled = st.busy;
          c.addEventListener('click', function () { angle(a); });
          row.appendChild(c);
        });
        g.appendChild(row); ctl.appendChild(g);
      }
      var act = PL.el('div', 'cnt-actions'), n = marks().length, all = o.need(st.mode), done = n >= all, nx = done && st.mode === 'level' ? next() : null;
      if (!done || nx) {                                                     // the set-up is complete: the button leads to the next angle, or goes
        var go = PL.el('button', 'btn btn-primary pl-btn', nx ? PL.t('pj.next', { a: PL.iso(nx + '°') }) : PL.t('pj.fire', { k: PL.iso((n + 1) + '/' + all) }));
        go.type = 'button'; go.disabled = st.busy; go.addEventListener('click', nx ? function () { angle(nx); } : fire); act.appendChild(go);
      }
      var snd = PL.el('button', 'pl-chip cnt-sound', PL.t(st.sound ? 'cnt.soundOn' : 'cnt.soundOff')); snd.type = 'button';
      snd.setAttribute('aria-pressed', st.sound ? 'true' : 'false');
      snd.addEventListener('click', function () { st.sound = !st.sound; build(); });
      act.appendChild(snd); ctl.appendChild(act);
      cv.setAttribute('aria-label', PL.t(st.mode === 'flat' ? 'pj.ariaFlat' : 'pj.ariaLevel'));
    }
    function say(t) { status.textContent = t; }
    function angle(a) { if (st.busy) return; st.th = a; st.shot = null; say(''); build(); draw(); }

    /* ---------- one shot ---------- */
    function fire() {
      if (st.busy || full()) return;
      var key = st.mode + th(), k = (count[key] || 0) + 1, s = o.engine.shot(st.mode, th(), k);
      count[key] = k; try { localStorage.setItem(KEY, JSON.stringify(count)); } catch (e) {}
      st.busy = true; st.shot = s; st.t = 0; build(); say(PL.t('pj.flying'));
      if (st.sound) click();
      var t0 = performance.now();
      (function step(now) {
        st.t = calm ? s.t : Math.max(0, Math.min(s.t, (now - t0) / 1000 / SLOW)); draw();
        if (st.t < s.t) return requestAnimationFrame(step);
        st.busy = false; if (st.sound) knock();
        var r = { mode: st.mode, th: th(), R: s.R, k: k };
        if (o.onReading) o.onReading(r);
        say(PL.t(full() && !(r.mode === 'level' && next()) ? (r.mode === 'flat' ? 'pj.allFlat' : 'pj.allLevel') : 'pj.done', { R: PL.iso(s.R.toFixed(3) + ' m') }));
        build(); draw();
      })(t0);
    }

    /* ---------- drawing, to scale ---------- */
    var W = 0, H = 0, dpr = 1, k = 1, z = 1, X0 = 0, fl = 0;
    function size() {
      W = stage.clientWidth; if (!W) return;
      var small = W < 560, left = small ? 62 : 150, right = small ? 12 : 30;
      k = Math.min((W - left - right) / 1.80, 300); z = Math.max(.5, Math.min(1, k / 290));
      X0 = (W - left - right - 1.80 * k) / 2 + left;
      fl = (small ? 30 : 34) + 9 * z + k * H0; H = Math.round(fl + (small ? 48 : 58));
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; draw();
    }
    function lin(g, x0, y0, x1, y1, s) { var q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(function (c, i) { q.addColorStop(i / (s.length - 1), c); }); return q; }
    function box(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
    function ball(g, x, y, r, a) {
      g.save(); g.globalAlpha = a; var q = g.createRadialGradient(x - r / 3, y - r / 2, .5, x, y, r + 1);
      ['#FFFFFF', '#C9CED6', '#5E6570', '#3A3F47'].forEach(function (c, i) { q.addColorStop([0, .3, .85, 1][i], c); });
      g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
    }
    function draw() {
      if (!W) return;
      var g = cv.getContext('2d'), css = PL.cssVar, font = css('--font-main', 'sans-serif'), acc = css('--c-accent', '#2457D6'), mut = css('--c-muted', '#5B6170'), ink = css('--c-ink', '#16181D'), bg = css('--c-band', '#F6F7F9');
      var flat = st.mode === 'flat', small = W < 560, r = Math.max(4.5, 9 * z), T = th() * D2R, i, x, y;
      var sy = flat ? fl : fl - .42 * k, my = flat ? fl - H0 * k - r : sy - r;          // the surface it lands on; the centre of the ball in the muzzle
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.direction = 'ltr'; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round'; g.textBaseline = 'middle';
      function text(s, tx, ty, col, al, f) { g.font = f + ' ' + font; g.textAlign = al; g.lineWidth = 4; g.strokeStyle = bg; g.strokeText(s, tx, ty); g.fillStyle = col; g.fillText(s, tx, ty); }
      // floor, then the table (flat) or the block and the bench (level)
      g.fillStyle = 'rgba(128,136,150,.45)'; g.fillRect(0, fl, W, 3);
      var wood = function (y0, h) { return lin(g, 0, y0, 0, y0 + h, ['#D8B48B', '#B98D60']); }, by = my + 84 * z;
      if (flat) {
        var tl = Math.max(6, X0 - 142 * z), tr = X0 + 14 * z;
        g.fillStyle = '#A67F58'; g.fillRect(tl + 10 * z, by, 9 * z, fl - by); g.fillRect(tr - 19 * z, by, 9 * z, fl - by);
        g.fillStyle = wood(by, 11 * z); box(g, tl, by, tr - tl, 11 * z, 2);
      } else {
        g.fillStyle = lin(g, 0, by, 0, fl, ['#4A505A', '#22262D']); box(g, X0 - 92 * z, by, 100 * z, Math.max(3, fl - by), 4);
        var b0 = X0 + .17 * k, b1 = X0 + 1.72 * k;
        g.fillStyle = '#A67F58'; g.fillRect(b0 + 14 * z, sy, 9 * z, fl - sy); g.fillRect(b1 - 23 * z, sy, 9 * z, fl - sy);
        g.fillStyle = wood(sy, 11 * z); box(g, b0, sy, b1 - b0, 11 * z, 2);
      }
      // tape measure from under the muzzle
      var ty = sy + (flat ? 6 : 13 * z + 2), tw = small ? 7 : 9;
      g.fillStyle = '#F5C842'; g.fillRect(X0, ty, 1.72 * k, tw); g.strokeStyle = '#3B3420'; g.lineWidth = 1; g.beginPath();
      for (i = 0; i <= 17; i++) { x = Math.round(X0 + i * .1 * k) + .5; g.moveTo(x, ty); g.lineTo(x, ty + (i % 5 ? tw * .5 : tw)); } g.stroke();
      for (i = 0; i <= 3; i++) text((i * .5).toFixed(1) + (i === 3 ? ' m' : ''), X0 + i * .5 * k, ty + tw + 9, mut, 'center', (small ? 10 : 12) + 'px');
      // carbon paper with the dots of the shots already taken
      var have = marks(), aim = o.engine.v0 * Math.cos(T) * (flat ? Math.sqrt(2 * H0 / G) : 2 * o.engine.v0 * Math.sin(T) / G);
      g.fillStyle = '#23272E'; g.fillRect(X0 + (aim - .075) * k, sy - 2.5, .15 * k, 3.5);
      g.fillStyle = css('--c-bad', '#B42318'); have.forEach(function (R) { g.beginPath(); g.arc(X0 + R * k, sy - 3, 2.2, 0, 7); g.fill(); });
      // under the muzzle: the zero of the tape
      g.strokeStyle = mut; g.lineWidth = 1; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(X0, my); g.lineTo(X0, ty); g.stroke(); g.setLineDash([]);
      // h (flat)
      if (flat) {
        var hx = X0 + 1.76 * k; g.strokeStyle = g.fillStyle = acc; g.lineWidth = 1.4;
        g.setLineDash([3, 5]); g.globalAlpha = .55; g.beginPath(); g.moveTo(X0 + 16 * z, my + r); g.lineTo(hx, my + r); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        g.beginPath(); g.moveTo(hx, my + r); g.lineTo(hx, fl); g.moveTo(hx - 5, my + r); g.lineTo(hx + 5, my + r); g.moveTo(hx - 5, fl); g.lineTo(hx + 5, fl); g.stroke();
        text('h = 1.00 m', hx - 8, my + r + (small ? 22 : 34), acc, 'right', '600 ' + (small ? 12 : 15) + 'px');
      }
      // launcher: a protractor plate, and the barrel that turns about the muzzle
      var p = 78 * z;
      g.fillStyle = '#E9ECF1'; g.strokeStyle = '#7A828E'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X0, my); g.arc(X0, my, p, Math.PI / 2, Math.PI); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); for (i = 0; i <= 90; i += 10) { var c = Math.PI - i * D2R, q = i % 30 ? .9 : .82; g.moveTo(X0 + p * Math.cos(c), my + p * Math.sin(c)); g.lineTo(X0 + p * q * Math.cos(c), my + p * q * Math.sin(c)); } g.stroke();
      g.fillStyle = '#2B2F36'; box(g, X0 - 84 * z, by - 6 * z, 90 * z, 6 * z, 2);
      g.save(); g.translate(X0, my); g.rotate(-T);
      g.fillStyle = lin(g, 0, -12 * z, 0, 12 * z, ['#6E93EE', '#2457D6', '#143487']); box(g, -72 * z, -12.5 * z, 74 * z, 25 * z, 5 * z);
      g.fillStyle = '#8E959F'; g.fillRect(-94 * z, -2.5 * z, 22 * z, 5 * z); g.fillStyle = '#C9CED6'; box(g, -100 * z, -7 * z, 7 * z, 14 * z, 2);
      g.fillStyle = '#22262D'; box(g, -3 * z, -14 * z, 6 * z, 28 * z, 2); g.restore();
      if (!flat) text('θ = ' + st.th + '°', X0 - (small ? 58 : 92 * z), my - (small ? 34 : 44) * z - 14, ink, small ? 'left' : 'center', '600 ' + (small ? 13 : 16) + 'px');
      // the ball: the path, a picture every 0.05 s, and the ball itself
      var s = st.shot;
      if (s) {
        var at = function (t) { return [X0 + s.v * Math.cos(s.a) * t * k, my - (s.v * Math.sin(s.a) * t - G * t * t / 2) * k]; };
        g.strokeStyle = acc; g.lineWidth = 2; g.beginPath(); for (i = 0; i <= 60; i++) { x = at(st.t * i / 60); g.lineTo(x[0], x[1]); } g.stroke();
        for (i = 1; i * .05 < st.t; i++) { x = at(i * .05); ball(g, x[0], x[1], r * .8, .45); }
        x = at(st.t); ball(g, x[0], x[1], r, 1);
        if (!st.busy) {
          y = ty + tw + (small ? 24 : 27); g.strokeStyle = acc; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X0, y); g.lineTo(X0 + s.R * k, y); g.moveTo(X0, y - 5); g.lineTo(X0, y + 5); g.moveTo(X0 + s.R * k, y - 5); g.lineTo(X0 + s.R * k, y + 5); g.stroke();
          var lab = 'R = ' + s.R.toFixed(3) + ' m'; g.font = '600 ' + (small ? 13 : 16) + 'px ' + font; var lw = g.measureText(lab).width + 14; g.fillStyle = bg; g.fillRect(X0 + s.R * k / 2 - lw / 2, y - 9, lw, 18);
          text(lab, X0 + s.R * k / 2, y, acc, 'center', '600 ' + (small ? 13 : 16) + 'px');
        } else { g.font = '12px ' + font; g.direction = PL.lang() === 'ar' ? 'rtl' : 'ltr'; text(PL.t('pj.slow'), W / 2, 14, mut, 'center', '12px'); g.direction = 'ltr'; }
      } else ball(g, X0 + 2 * z, my, r * .85, 1);
    }

    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    document.addEventListener('langchange', function () { say(''); build(); draw(); });
    document.addEventListener('themechange', draw);
    build(); size();
    return {
      use: function (m) { if (st.busy || st.mode === m) return; st.mode = m; st.shot = null; say(''); build(); draw(); },
      mode: function () { return st.mode; }, busy: function () { return st.busy; }, angle: angle,
      refresh: function () { build(); draw(); }, say: say,
      reset: function () { count = {}; try { localStorage.removeItem(KEY); } catch (e) {} st.shot = null; st.busy = false; st.mode = 'flat'; st.th = o.angles[0]; say(''); build(); draw(); }
    };
  };
})();
