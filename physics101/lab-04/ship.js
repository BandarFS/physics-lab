/* ============================================================
   03.1.04 Physics 101, Lab 04: the pirate ship, the scene of question 6 (sea.js asks the question).
   A cannon on our island, a ship on the sea, seen from the side and drawn to scale.
   The ball lands at the height of the muzzle, so R = v² sin 2θ / g and T = 2 v sin θ / g. No air.

     var s = PL.Ship(host, { onShot: fn(r), onTimeout: fn, onPhase: fn(phase) });
     s.set({ kind: 'angle', v: 50, D: 200, load: 180 })              round 1: the ship is at anchor
     s.set({ kind: 'sail', v: 50, th: 30, u: 5, start: 280, load: 180 })   round 2: it will sail to us
     s.begin()         the loading (the clock) starts
     s.fire(value)     round 1: the angle in degrees. Round 2: the distance of the ship when we fire, in m
     s.again()         the ship comes back, the clock starts again, the same numbers
   r = { hit, R, T, ship, at }   ship: where the ship is when the ball lands, at: where it was when we fired
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, D2R = Math.PI / 180, G = 9.81, HALF = 12;      // half the length of the ship, in m
  var X_MIN = -40, X_MAX = 300, BARRELS = 6, BEACH = 4;      // the shot of the ship lands on the beach in front of the cannon

  /* The flag of Saudi Arabia: the official drawing (public domain, Wikimedia Commons), never redrawn by hand.
     It carries the Shahada, so it stands still and upright, is drawn after everything else (no smoke or
     ball over it), is never hit, and is never mirrored. */
  var FLAG = new Image(); FLAG.src = 'img/saudi-flag.svg';

  /* ---------- sound: made here, no files ---------- */
  var ac = null;
  function wake() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); } catch (e) { /* no sound: fine */ } }
  function noise(dur, f0, f1, vol, delay) {
    if (!ac) return;
    try {
      var n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), t = ac.currentTime + (delay || 0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);
      var s = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; lp.type = 'lowpass'; lp.frequency.setValueAtTime(f0, t); lp.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.value = vol; s.connect(lp); lp.connect(g); g.connect(ac.destination); s.start(t);
    } catch (e) { /* no sound: fine */ }
  }
  function boom(v) { noise(1.1, 900, 60, 1.1 * v); noise(.12, 5000, 900, .4 * v); }
  function splash() { noise(.9, 5200, 700, .35); }
  function crash() { boom(.9); noise(.5, 3200, 400, .5, .05); noise(.4, 2400, 300, .35, .22); }

  PL.Ship = function (host, o) {
    var c = null, st, W = 0, H = 0, dpr = 1, k = 1, Y0 = 0, S = 1, sound = true, raf = 0, last = 0, now = 0, seen = true, told = '', mark = NaN;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    host.innerHTML = ''; host.classList.add('cnt', 'ff', 'ship');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas'), snd = PL.el('button', 'pl-chip cnt-sound');
    cv.setAttribute('role', 'img'); stage.appendChild(cv); host.appendChild(stage); host.appendChild(snd); snd.type = 'button';
    function words() { snd.textContent = PL.t(sound ? 'cnt.soundOn' : 'cnt.soundOff'); snd.setAttribute('aria-pressed', sound ? 'true' : 'false'); cv.setAttribute('aria-label', PL.t('j04.shAria')); }
    snd.addEventListener('click', function () { sound = !sound; words(); });
    document.addEventListener('langchange', words);

    /* ---------- the physics ---------- */
    function range(th) { return c.v * c.v * Math.sin(2 * th * D2R) / G; }
    function flight(th) { return 2 * c.v * Math.sin(th * D2R) / G; }

    /* ---------- the story: phase by phase ---------- */
    var held = false;
    function fresh(keep) {
      var old = keep && st ? st.trails : [];
      st = { phase: 'ready', left: c ? c.load : 0, x: c ? (c.kind === 'sail' ? c.start : c.D) : 200, sail: 0, sink: 0, soot: 0, th: c && c.kind === 'sail' ? c.th : 20,
        ball: null, foe: null, puffs: [], trails: old, note: null, fast: 1 };
    }
    function smoke(x, y, n, col, sp) {
      for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, q = Math.random() * sp; st.puffs.push({ x: x, y: y, vx: Math.cos(a) * q, vy: Math.sin(a) * q * .7 + sp * .3, r: 1.5 + Math.random() * 3, t: 0, life: .7 + Math.random() * .9, col: col }); }
    }
    function drops(x, n, sp) { for (var i = 0; i < n; i++) st.puffs.push({ x: x + (Math.random() - .5) * 4, y: 0, vx: (Math.random() - .5) * sp * .5, vy: sp * (.4 + Math.random() * .7), r: .5 + Math.random() * .9, t: 0, life: 1.4, col: 'water', heavy: true }); }
    function shoot(th) {
      st.th = th; st.phase = 'fly'; st.fast = 1; st.ball = { t: 0, th: th, T: flight(th), R: range(th), at: st.x };
      smoke(3, 2, 16, 'smoke', 11); if (sound) boom(1);
    }
    function land() {
      var b = st.ball, hit = Math.abs(b.R - st.x) <= HALF;
      st.trails.push({ th: b.th, v: c.v, R: b.R, hit: hit }); if (st.trails.length > 4) st.trails.shift();
      if (c.kind === 'sail') st.note = { at: b.at, to: st.x };
      st.ball = null;
      if (hit) { st.phase = 'won'; smoke(b.R, 5, 26, 'fire', 15); smoke(b.R, 6, 14, 'smoke', 9); if (sound) crash(); }
      else { st.phase = 'reply'; st.wait = .9; drops(b.R, 34, 21); if (sound) splash(); }
      if (o.onShot) o.onShot({ hit: hit, R: b.R, T: b.T, ship: st.x, at: b.at, th: b.th });
    }
    function reply() { st.foe = { t: 0, T: 1.5, x: st.x - 9 }; smoke(st.x - 11, 5, 10, 'smoke', 8); if (sound) boom(.6); }
    function tick(dt) {
      now += dt;
      if (!c) return;
      if (st.phase === 'load') {
        if (!held) st.left -= dt;                                                // the clock waits while the method is open
        if (st.left <= 0) { st.left = 0; st.phase = 'late'; st.wait = 2.6; }
      } else if (st.phase === 'sail') {
        st.sail = Math.min(1, st.sail + dt * 1.6);
        var step = c.u * dt * st.fast;
        if (st.x - step <= st.aim) { st.x = st.aim; shoot(c.th); } else st.x -= step;
      } else if (st.phase === 'fly') {
        st.ball.t += dt; if (c.kind === 'sail') st.x = st.ball.at - c.u * Math.min(st.ball.t, st.ball.T);
        if (st.ball.t >= st.ball.T) land();
      } else if (st.phase === 'late') {
        st.sail = Math.min(1, st.sail + dt); st.x -= 14 * dt; st.wait -= dt;
        if (st.wait <= 0) { st.phase = 'hitus'; reply(); if (o.onTimeout) o.onTimeout(); }
      } else if (st.phase === 'reply') { st.wait -= dt; if (st.wait <= 0) { st.phase = 'hitus'; reply(); } }
      else if (st.phase === 'won') { st.sink = Math.min(1, st.sink + dt / 4.5); if (Math.random() < dt * 5 && st.sink < .8) smoke(st.x, 6, 1, 'smoke', 4); }
      if (st.foe) {
        st.foe.t += dt;
        if (st.foe.t >= st.foe.T) { st.foe = null; st.soot = 1; smoke(BEACH, 0, 20, 'fire', 8); smoke(BEACH, 0, 20, 'sand', 9); if (sound) crash(); st.phase = 'down'; }
      }
      if (st.phase === 'down') st.soot = Math.max(.35, st.soot - dt * .12);
      st.puffs = st.puffs.filter(function (p) {
        p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.heavy) p.vy -= 26 * dt; else { p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 1.6 * dt; p.r += 3 * dt; }
        return p.t < p.life && !(p.heavy && p.y < -2);
      });
    }

    /* ---------- drawing ---------- */
    function size() {
      W = stage.clientWidth; if (!W) return;
      k = W / (X_MAX - X_MIN); S = Math.max(k, W < 560 ? 1.75 : 2.2);      // the ship is a little larger than the scale on a phone
      H = Math.round(Math.max(250, k * 116 + 92)); Y0 = H - 88;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; draw();
    }
    function X(m) { return (m - X_MIN) * k; }
    function Y(m) { return Y0 - m * k; }
    function grad(g, y0, y1, a) { var q = g.createLinearGradient(0, y0, 0, y1); a.forEach(function (s, i) { q.addColorStop(i / (a.length - 1), s); }); return q; }
    function rnd(i) { var s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); }
    var DAY = { sky: ['#8CC9EE', '#CDE9F7', '#FBF3DF'], sea: ['#3E9BBE', '#1F6E93', '#144F6E'], wave: 'rgba(255,255,255,.35)', ink: '#12303F', soft: 'rgba(255,255,255,.86)', cloud: 'rgba(255,255,255,.85)', hill: '#7DB6C9', trail: '#B4231C', old: 'rgba(18,48,63,.45)', on: '#FFFFFF' };
    var NIGHT = { sky: ['#070D1F', '#13224A', '#33477A'], sea: ['#1C5576', '#0F3650', '#081E2E'], wave: 'rgba(190,225,255,.2)', ink: '#EAF2FA', soft: 'rgba(8,16,34,.8)', cloud: 'rgba(140,165,215,.2)', hill: '#1B3157', trail: '#FFD866', old: 'rgba(234,242,250,.4)', on: '#FFFFFF' };

    function draw() {
      if (!W) return;
      var g = cv.getContext('2d'), th = document.documentElement.getAttribute('data-theme') || 'light', p = th === 'light' ? DAY : NIGHT, font = PL.cssVar('--font-main', 'sans-serif'), i, small = W < 560;
      var t = calm ? 0 : now;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.direction = 'ltr'; g.lineJoin = g.lineCap = 'round'; g.textBaseline = 'middle';
      g.fillStyle = grad(g, 0, Y0, p.sky); g.fillRect(0, 0, W, Y0 + 2);
      // sun or moon, stars, clouds, far hills
      var sx = W * .8, sy = H * .2;
      if (p === NIGHT) { g.fillStyle = '#fff'; for (i = 0; i < 46; i++) { g.globalAlpha = .25 + .6 * rnd(i + 9); g.fillRect(rnd(i) * W, rnd(i + 50) * Y0 * .7, 1.5, 1.5); } g.globalAlpha = 1; }
      var glow = g.createRadialGradient(sx, sy, 4, sx, sy, 90); glow.addColorStop(0, p === DAY ? 'rgba(255,244,196,.95)' : 'rgba(226,235,255,.45)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = glow; g.fillRect(sx - 90, sy - 90, 180, 180); g.fillStyle = p === DAY ? '#FFF1B8' : '#EEF3FF'; g.beginPath(); g.arc(sx, sy, 17, 0, 7); g.fill();
      g.fillStyle = p.cloud;
      [[.16, .14, 1], [.47, .09, .8], [.93, .33, .7]].forEach(function (q, j) { var cx = ((q[0] * W + t * (3 + j)) % (W + 160)) - 60, cy = q[1] * H, z = q[2] * (small ? .55 : 1); g.beginPath(); g.ellipse(cx, cy, 46 * z, 10 * z, 0, 0, 7); g.ellipse(cx - 15 * z, cy - 8 * z, 19 * z, 13 * z, 0, 0, 7); g.ellipse(cx + 12 * z, cy - 11 * z, 24 * z, 17 * z, 0, 0, 7); g.fill(); });
      g.fillStyle = p.hill; g.globalAlpha = .55; g.beginPath(); g.moveTo(W * .55, Y0); g.quadraticCurveTo(W * .66, Y0 - 34, W * .76, Y0 - 12); g.quadraticCurveTo(W * .87, Y0 - 44, W + 10, Y0 - 8); g.lineTo(W + 10, Y0); g.fill(); g.globalAlpha = 1;

      // earlier shots, then this one
      st.trails.forEach(function (q, j) { path(g, q.th, 1, j === st.trails.length - 1 && !st.ball ? p.trail : p.old, [3, 6]); });
      if (st.ball) path(g, st.ball.th, st.ball.t / st.ball.T, p.trail, []);

      // sea behind the ship
      g.fillStyle = grad(g, Y0, H, p.sea); g.fillRect(0, Y0, W, H - Y0);
      if (c) { ship(g, p, t); }
      // waves in front of the hull
      for (i = 0; i < 4; i++) { wave(g, Y0 + 5 + i * 9, 2.4 + i * .5, 44 + i * 16, t * (12 + i * 5) + i * 37, i === 0 ? p.sea[0] : null, p.wave); }
      if (c && c.kind === 'sail' && PL.isNum(mark)) {
        var bx = X(mark), bq = Y0 + 7 + Math.sin(t * 1.7) * 1.2, bz = small ? .75 : 1;
        g.fillStyle = '#D1362B'; g.beginPath(); g.arc(bx, bq, 8 * bz, 3.14, 6.28); g.fill(); g.fillStyle = '#fff'; g.fillRect(bx - 8 * bz, bq, 16 * bz, 4 * bz); g.strokeStyle = p.ink; g.lineWidth = 2 * bz; g.beginPath(); g.moveTo(bx, bq - 8 * bz); g.lineTo(bx, bq - 38 * bz); g.stroke();
        g.fillStyle = '#D1362B'; g.beginPath(); g.moveTo(bx, bq - 38 * bz); g.lineTo(bx - 17 * bz, bq - 31 * bz); g.lineTo(bx, bq - 24 * bz); g.fill();
        if (!st.note) tag(g, p, font, 'R = ' + mark.toFixed(0) + ' m', bx, bq - 50 * bz, small ? 11 : 14);
      }
      island(g, p, t);
      if (c) marks(g, p, font, small);
      puffs(g, p);
      if (st.ball) { var a = pos(st.ball.th, st.ball.t); ball(g, X(a[0]), Y(a[1]), small ? 4 : 5.5); }
      if (st.foe) { var u = st.foe.t / st.foe.T, fx = st.foe.x + (BEACH - st.foe.x) * u; ball(g, X(fx), Y(5 + 150 * u * (1 - u)), small ? 3.5 : 5); }
      flag(g, p);
      if (c) hud(g, p, font, small);
    }
    function flag(g, p) {
      var x0 = X(0), z = Math.min(1, Math.max(.55, W / 900)), px = 6, w = Math.min(78, x0 - px - 5), y = Y0 - 124 * z - w * 2 / 3;
      g.strokeStyle = p === DAY ? '#5B6170' : '#A9AFBC'; g.lineWidth = 3 * z; g.beginPath(); g.moveTo(px, Y0 + 6 * z); g.lineTo(px, y - 5); g.stroke();
      if (FLAG.complete && FLAG.naturalWidth) g.drawImage(FLAG, px + 1.5 * z, y, w, w * 2 / 3);
    }
    function pos(th, t) { return [c.v * Math.cos(th * D2R) * t, c.v * Math.sin(th * D2R) * t - G * t * t / 2]; }
    function path(g, th, part, col, dash) {
      var T = flight(th) * part; g.strokeStyle = col; g.lineWidth = 2; g.setLineDash(dash); g.beginPath();
      for (var i = 0; i <= 50; i++) { var a = pos(th, T * i / 50); g.lineTo(X(a[0]), Y(a[1])); } g.stroke(); g.setLineDash([]);
    }
    function ball(g, x, y, r) { var q = g.createRadialGradient(x - r / 3, y - r / 2, .5, x, y, r); q.addColorStop(0, '#9AA3AE'); q.addColorStop(.4, '#3A414B'); q.addColorStop(1, '#0E1217'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    function wave(g, y, amp, len, off, fill, line) {
      g.beginPath(); for (var x = -4; x <= W + 4; x += 6) g.lineTo(x, y + amp * Math.sin((x + off) / len * 6.283));
      if (fill) { g.save(); g.lineTo(W, y + 12); g.lineTo(0, y + 12); g.globalAlpha = .75; g.fillStyle = fill; g.fill(); g.restore(); g.beginPath(); for (x = -4; x <= W + 4; x += 6) g.lineTo(x, y + amp * Math.sin((x + off) / len * 6.283)); }
      g.strokeStyle = line; g.lineWidth = 1.3; g.stroke();
    }
    function barrel(g, x, y, s) { g.fillStyle = '#8A5227'; g.beginPath(); g.ellipse(x, y, 1.25 * s, 1.7 * s, 0, 0, 7); g.fill(); g.strokeStyle = '#3E2714'; g.lineWidth = Math.max(.7, .28 * s); g.beginPath(); g.moveTo(x - 1.15 * s, y - .65 * s); g.lineTo(x + 1.15 * s, y - .65 * s); g.moveTo(x - 1.15 * s, y + .65 * s); g.lineTo(x + 1.15 * s, y + .65 * s); g.stroke(); }

    function ship(g, p, t) {
      var s = S, bob = Math.sin(t * 1.5) * .35 * s, sink = st.sink, done = c.load ? 1 - st.left / c.load : 0, on = st.phase === 'ready' ? 0 : st.phase === 'load' ? Math.floor(done * BARRELS) : BARRELS;
      var hop = st.phase === 'load' ? done * BARRELS - on : 0, i;
      // the raft with the barrels that are not on board yet
      if (st.phase === 'ready' || st.phase === 'load') {
        var rx = X(st.x) + 17.5 * s, ry = Y0 + 2.6 * s - bob * .6;
        g.fillStyle = '#6B4524'; g.fillRect(rx - 4.6 * s, ry - .7 * s, 9.2 * s, 1.5 * s);
        for (i = on; i < BARRELS; i++) {
          var n = i - on, bx = rx + (n % 3 - 1) * 2.8 * s, by = ry - 2.3 * s - Math.floor(n / 3) * 3.3 * s;
          if (n === 0 && hop > .75) { var q = (hop - .75) / .25; bx += (X(st.x) + 7 * s - bx) * q; by += (Y0 - 9 * s - by) * q - Math.sin(q * 3.14) * 7 * s; }
          barrel(g, bx, by, s * .85);
        }
      }
      g.save(); g.translate(X(st.x), Y0 + bob + sink * 21 * s); g.rotate(-sink * .5 + Math.sin(t * 1.1) * .018); g.scale(s, s);
      if (sink) { g.restore(); g.save(); g.beginPath(); g.rect(0, 0, W, Y0 + 4); g.clip(); g.translate(X(st.x), Y0 + sink * 21 * s); g.rotate(-sink * .5); g.scale(s, s); }
      // masts, rigging and sails
      g.strokeStyle = '#4A2E17'; g.lineWidth = .7; g.beginPath(); g.moveTo(-4.5, -4); g.lineTo(-4.5, -20); g.moveTo(3.6, -4); g.lineTo(3.6, -22.5); g.moveTo(-10.5, -5.4); g.lineTo(-16, -8.4); g.stroke();
      g.strokeStyle = 'rgba(40,26,14,.7)'; g.lineWidth = .16; g.beginPath(); g.moveTo(-15.6, -8.2); g.lineTo(-4.5, -19.4); g.lineTo(3.6, -22); g.lineTo(11.4, -7.5); g.moveTo(-4.5, -19); g.lineTo(-9, -5); g.moveTo(3.6, -21); g.lineTo(-1, -5); g.moveTo(3.6, -21); g.lineTo(8, -6); g.stroke();
      [[-4.5, -17.8, 6.6, 5.2], [-4.5, -11.6, 7.8, 5.4], [3.6, -19.8, 7, 5.6], [3.6, -13.2, 8.4, 6]].forEach(function (q) {
        var w = q[2] / 2, h = q[3] * (.16 + .84 * st.sail), b = 1.7 * st.sail;
        g.fillStyle = '#F1E4C6'; g.beginPath(); g.moveTo(q[0] - w, q[1]); g.lineTo(q[0] + w, q[1]); g.quadraticCurveTo(q[0] + w - b, q[1] + h / 2, q[0] + w, q[1] + h); g.quadraticCurveTo(q[0], q[1] + h - .9 * st.sail, q[0] - w, q[1] + h); g.quadraticCurveTo(q[0] - w - b, q[1] + h / 2, q[0] - w, q[1]); g.fill();
        g.fillStyle = 'rgba(120,88,50,.22)'; g.fillRect(q[0] - .5, q[1], 1.6, h * .92);
        g.strokeStyle = '#4A2E17'; g.lineWidth = .5; g.beginPath(); g.moveTo(q[0] - w - .5, q[1]); g.lineTo(q[0] + w + .5, q[1]); g.stroke();
      });
      // the flag: black, and white once the ship is hit
      var hit = st.phase === 'won', f = Math.sin(t * 5) * .5; g.fillStyle = hit ? '#FFFFFF' : '#15171C';
      g.beginPath(); g.moveTo(3.6, -26.4); g.quadraticCurveTo(6, -27.2 + f, 9.2, -26.2 - f); g.lineTo(9.2, -22.6 - f); g.quadraticCurveTo(6, -23.6 + f, 3.6, -22.8); g.fill(); g.strokeStyle = '#4A2E17'; g.lineWidth = .45; g.beginPath(); g.moveTo(3.6, -22); g.lineTo(3.6, -26.8); g.stroke();
      if (!hit) { g.fillStyle = '#F4F4F0'; g.beginPath(); g.arc(6.4, -25 , .95, 0, 7); g.fill(); g.fillRect(5.9, -24.4, 1, .7); g.fillStyle = '#15171C'; g.beginPath(); g.arc(6.05, -25, .25, 0, 7); g.arc(6.75, -25, .25, 0, 7); g.fill(); }
      // hull
      g.fillStyle = grad(g, -8, 3, ['#8C5529', '#5A3417', '#3A210E']);
      g.beginPath(); g.moveTo(-12, -5.6); g.quadraticCurveTo(-9.6, 2.4, -6.5, 3); g.lineTo(8.6, 3); g.quadraticCurveTo(11, 0, 11.8, -8); g.lineTo(6.6, -8); g.lineTo(6.4, -4.4); g.lineTo(-7.2, -4.4); g.lineTo(-7.5, -5.6); g.closePath(); g.fill();
      g.strokeStyle = '#D9A441'; g.lineWidth = .4; g.beginPath(); g.moveTo(-11.2, -3.3); g.quadraticCurveTo(0, -2.2, 11.2, -4.2); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = .2; g.beginPath(); g.moveTo(-10, -.3); g.quadraticCurveTo(0, .6, 10.4, -.6); g.stroke();
      for (i = 0; i < 5; i++) { g.fillStyle = '#1B1008'; g.fillRect(-7.4 + i * 3.1, -2.1, 1.3, 1.2); g.fillStyle = '#2E333A'; g.fillRect(-7.1 + i * 3.1, -1.8, .7, .6); }
      g.fillStyle = '#FFD866'; g.fillRect(8.2, -6.6, 1.2, 1.2); g.fillRect(9.9, -6.6, .9, 1.2);
      for (i = 0; i < on; i++) barrel(g, -5.6 + i * 2.05, -5.9, .8);
      g.restore();
      if (hit && sink > .55) {                              // the crew on a plank, with a white flag
        var q2 = Math.min(1, (sink - .55) * 4), px = X(st.x), py = Y0 + 1.2 * s + bob; g.globalAlpha = q2;
        g.fillStyle = '#7A4E27'; g.fillRect(px - 5 * s, py - .5 * s, 10 * s, 1.2 * s);
        [-2.6, 1.8].forEach(function (d, j) { g.fillStyle = j ? '#C2412F' : '#2F5FA8'; g.fillRect(px + (d - .8) * s, py - 3.1 * s, 1.6 * s, 2.6 * s); g.fillStyle = '#E2B48C'; g.beginPath(); g.arc(px + d * s, py - 4 * s, 1 * s, 0, 7); g.fill(); g.fillStyle = '#15171C'; g.beginPath(); g.arc(px + d * s, py - 4.3 * s, 1.05 * s, 3.14, 6.28); g.fill(); });
        g.strokeStyle = '#4A2E17'; g.lineWidth = .4 * s; g.beginPath(); g.moveTo(px + 3.6 * s, py - .5 * s); g.lineTo(px + 3.6 * s, py - 8 * s); g.stroke(); g.fillStyle = '#fff'; g.fillRect(px + 3.6 * s, py - 8 * s, (3.6 + f) * s, 2.4 * s); g.globalAlpha = 1;
      }
    }

    function island(g, p, t) {
      var x0 = X(0), z = Math.min(1, Math.max(.55, W / 900)), gr = Y0 + 34 * z, day = p === DAY, dim = st.soot;
      // hill and palm
      g.fillStyle = day ? '#6F9A54' : '#2C4A38'; g.beginPath(); g.moveTo(-5, Y0 - 46 * z); g.quadraticCurveTo(x0 * .42, Y0 - 54 * z, x0 * .74, gr); g.lineTo(-5, gr); g.fill();
      var px = x0 * .3, py = Y0 - 34 * z, sway = Math.sin(t * .9) * 2 * z;
      g.strokeStyle = day ? '#8A6239' : '#59422B'; g.lineWidth = 6 * z; g.beginPath(); g.moveTo(px, py + 10 * z); g.quadraticCurveTo(px + 5 * z, py - 26 * z, px + 16 * z + sway, py - 56 * z); g.stroke();
      g.strokeStyle = day ? '#3F7F3A' : '#2B5C3A'; g.lineWidth = 5 * z;
      [[-34, 6], [-28, -14], [-8, -24], [16, -22], [32, -8], [32, 12]].forEach(function (q) { var a = px + 16 * z + sway, b = py - 56 * z; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + q[0] * .5 * z, b + (q[1] - 12) * z, a + q[0] * z, b + (q[1] + 6) * z); g.stroke(); });
      // sand
      g.fillStyle = grad(g, Y0 - 6, H, day ? ['#F1D9A0', '#D9B878', '#B8935A'] : ['#8E7C5B', '#6B5C43', '#4A3F2E']);
      g.beginPath(); g.moveTo(-5, Y0 + 2 * z); g.quadraticCurveTo(x0 * .5, Y0 + 10 * z, x0 * .8, gr - 4 * z); g.quadraticCurveTo(x0 * 1.1, gr + 6 * z, x0 * 1.24, H + 4); g.lineTo(-5, H + 4); g.fill();
      // the cannon: the muzzle stays at x = 0 and turns with the angle
      var cw = z * 1.0; g.save(); g.translate(x0, Y0); g.rotate(-st.th * D2R);
      g.fillStyle = (function () { var q = g.createLinearGradient(0, -9 * cw, 0, 9 * cw); (dim > .3 ? ['#4b4b4b', '#222', '#0b0b0b'] : ['#8B95A3', '#3D4550', '#171C23']).forEach(function (s, i) { q.addColorStop(i / 2, s); }); return q; })();
      g.beginPath(); g.moveTo(0, -6 * cw); g.lineTo(-40 * cw, -9 * cw); g.quadraticCurveTo(-49 * cw, 0, -40 * cw, 9 * cw); g.lineTo(0, 6 * cw); g.closePath(); g.fill();
      g.fillStyle = '#0E1217'; g.beginPath(); g.roundRect(-4 * cw, -7.5 * cw, 5 * cw, 15 * cw, 2); g.fill(); g.fillStyle = '#C08A2E'; g.fillRect(-27 * cw, -8.4 * cw, 3 * cw, 16.8 * cw); g.beginPath(); g.arc(-48 * cw, 0, 3.4 * cw, 0, 7); g.fill(); g.restore();
      var wx = x0 - 24 * cw * Math.cos(st.th * D2R), wy = gr - 9 * cw;                                     // wheel
      g.fillStyle = '#5A3A1E'; g.beginPath(); g.moveTo(wx - 27 * cw, gr); g.lineTo(wx - 5 * cw, wy - 14 * cw); g.lineTo(wx + 8 * cw, wy - 8 * cw); g.lineTo(wx + 5 * cw, gr); g.fill();
      g.strokeStyle = '#3E2714'; g.lineWidth = 3.6 * cw; g.fillStyle = '#7A4E27'; g.beginPath(); g.arc(wx, wy, 12.5 * cw, 0, 7); g.fill(); g.stroke(); g.lineWidth = 1.8 * cw;
      for (var i = 0; i < 4; i++) { g.beginPath(); g.moveTo(wx - 12 * cw * Math.cos(i * .785), wy - 12 * cw * Math.sin(i * .785)); g.lineTo(wx + 12 * cw * Math.cos(i * .785), wy + 12 * cw * Math.sin(i * .785)); g.stroke(); }
      g.fillStyle = '#C08A2E'; g.beginPath(); g.arc(wx, wy, 3 * cw, 0, 7); g.fill();
      if (dim > .3) { g.fillStyle = 'rgba(20,18,16,.4)'; g.beginPath(); g.ellipse(x0 - 20 * cw, gr, 34 * cw, 6 * cw, 0, 0, 7); g.fill(); }
    }

    function tag(g, p, font, txt, x, y, px, col) {
      g.font = '600 ' + px + 'px ' + font; g.textAlign = 'center'; var w = g.measureText(txt).width / 2 + 7;
      x = Math.max(w + 3, Math.min(W - w - 3, x)); g.fillStyle = p.soft; g.beginPath(); g.roundRect(x - w, y - px * .85, 2 * w, px * 1.7, px * .8); g.fill(); g.fillStyle = col || p.ink; g.fillText(txt, x, y + 1);
    }
    function dim(g, x0, x1, y, col) { g.strokeStyle = g.fillStyle = col; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.moveTo(x0, y - 5); g.lineTo(x0, y + 5); g.moveTo(x1, y - 5); g.lineTo(x1, y + 5); g.stroke(); }
    function marks(g, p, font, small) {
      var y = H - 13, i, fs = small ? 11 : 13;
      g.fillStyle = g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2; g.font = fs + 'px ' + font; g.textAlign = 'center';
      for (i = 50; i <= 250; i += 50) { g.beginPath(); g.moveTo(X(i), y - 17); g.lineTo(X(i), y - 11); g.stroke(); g.fillText(i + (i === 250 ? ' m' : ''), X(i), y); }
      g.beginPath(); g.moveTo(X(0) + 34 * Math.min(1, W / 900), y - 14); g.lineTo(W, y - 14); g.stroke();
      var ly = Y0 + (small ? 25 : 30);
      if (st.note && st.phase !== 'load') {                                                       // round 2 after the shot: how far the ship went while the ball was in the air
        var a = X(st.note.to), b = X(st.note.at); dim(g, a, b, ly, '#FFD866');
        tag(g, p, font, c.u + ' × ' + flight(c.th).toFixed(2) + ' = ' + (st.note.at - st.note.to).toFixed(1) + ' m', (a + b) / 2, ly + (small ? 13 : 17), fs);
      } else if (st.phase !== 'won' && st.phase !== 'late' && st.phase !== 'hitus' && st.phase !== 'down') {
        if (c.kind === 'angle' || st.phase === 'sail' || st.phase === 'fly') { dim(g, X(0), X(st.x), ly, '#FFFFFF'); tag(g, p, font, st.x.toFixed(c.kind === 'sail' ? 1 : 0) + ' m', (X(0) + X(st.x)) / 2, ly, fs + 1); }
      }
      if (!st.ball) { var r = small ? 32 : 58, x0 = X(0); g.strokeStyle = p.ink; g.lineWidth = 1.2; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(x0, Y0); g.lineTo(x0 + r + 16, Y0); g.moveTo(x0, Y0); g.lineTo(x0 + (r + 16) * Math.cos(st.th * D2R), Y0 - (r + 16) * Math.sin(st.th * D2R)); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(x0, Y0, r, -st.th * D2R, 0); g.stroke();
        tag(g, p, font, st.asked || c.kind === 'sail' ? 'θ = ' + st.th + '°' : 'θ = ?', x0 + r + (small ? 26 : 42), Y0 - r * .5, fs + 1); }
    }
    function puffs(g, p) {
      st.puffs.forEach(function (q) {
        var a = 1 - q.t / q.life; g.globalAlpha = Math.max(0, a) * (q.heavy ? 1 : .8);
        g.fillStyle = q.col === 'water' ? '#EAF7FD' : q.col === 'sand' ? '#D9B878' : q.col === 'fire' ? (q.t < .25 ? '#FFE08A' : q.t < .55 ? '#F28C28' : '#6B6460') : '#D7DADF';
        g.beginPath(); g.arc(X(q.x), Y(q.y), q.r * S * .8, 0, 7); g.fill();
      }); g.globalAlpha = 1;
    }
    function hud(g, p, font, small) {
      var fs = small ? 13 : 16;
      if (st.phase === 'load' || st.phase === 'ready') {
        var s = Math.ceil(st.left - 1e-6), m = Math.floor(s / 60), txt = m + ':' + ('0' + s % 60).slice(-2), low = !held && st.phase === 'load' && st.left <= 20;
        var ar = PL.lang() === 'ar'; g.font = '600 ' + fs + 'px ' + font; g.textAlign = 'center'; var lab = PL.t(held ? 'j04.shHeld' : 'j04.shLoad'), w1 = g.measureText(lab).width, w2 = g.measureText('0:00').width, w = w1 + w2 + 44, x = W * (small ? .36 : .5) - w / 2, y = small ? 20 : 26;
        g.fillStyle = low ? '#B42318' : p.soft; g.beginPath(); g.roundRect(x, y - fs, w, fs * 2, fs); g.fill();
        g.fillStyle = low ? '#fff' : p.ink; g.direction = ar ? 'rtl' : 'ltr'; g.fillText(lab, ar ? x + w - 16 - w1 / 2 : x + 16 + w1 / 2, y + 1); g.direction = 'ltr'; g.fillText(txt, ar ? x + 16 + w2 / 2 : x + w - 16 - w2 / 2, y + 1);
      }
      if (st.ball) tag(g, p, font, 't = ' + st.ball.t.toFixed(2) + ' s     x = ' + (st.ball.R * st.ball.t / st.ball.T).toFixed(0) + ' m', W * (small ? .36 : .5), small ? 20 : 26, fs);
      if (st.phase === 'sail' && st.fast > 1) tag(g, p, font, '×' + st.fast, W / 2, small ? 20 : 26, fs);
    }

    function loop(ts) {
      raf = 0; var dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts;
      tick(dt); draw(); if (st.phase !== told) { told = st.phase; if (o.onPhase) o.onPhase(told); } go();
    }
    function go() { if (!raf && seen) raf = requestAnimationFrame(loop); }
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting || (st && st.phase !== 'ready'); last = 0; go(); }).observe(stage);
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    document.addEventListener('themechange', draw);
    fresh(); words(); size(); go();

    return {
      set: function (cfg) { c = cfg; fresh(); draw(); },
      begin: function () { if (st.phase === 'ready') { st.phase = 'load'; if (sound) wake(); } },
      aim: function (th) { if (c.kind === 'angle' && !st.ball && th > 0 && th < 90) { st.th = th; st.asked = true; } },
      fire: function (v) {
        if (st.phase !== 'load') return false;
        if (sound) wake();
        if (c.kind === 'angle') { st.asked = true; shoot(v); return true; }
        st.aim = v; st.phase = 'sail'; st.note = null; st.fast = Math.max(1, Math.ceil((st.x - v) / c.u / 9)); return true;
      },
      again: function (keep) { var th = st.th, a = st.asked; fresh(keep); if (c.kind === 'angle' && a) { st.th = th; st.asked = true; } st.phase = 'load'; if (sound) wake(); },
      hold: function (b) { held = b; },                                   // stops and restarts the clock
      buoy: function (R) { mark = R; },                                   // round 2: where the ball will land
      phase: function () { return st.phase; },
      left: function (s) { if (PL.isNum(s)) { c.load = s; st.left = s; } return st.left; }
    };
  };
})();
