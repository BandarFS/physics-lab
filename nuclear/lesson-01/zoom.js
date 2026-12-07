/* 05.1.01 Lesson 01: the zoom journey (powers of ten).
   One canvas. Every object is placed in real metres, and the camera shows
   a view whose width is 10^(-v) metres. The slider moves v from 0 to 17.7.
   Sizes come from data.js (sources listed there).
   Colours come from the shared CSS variables (css/site.css). */
(function () {
  'use strict';
  var D = window.L01_DATA;
  var canvas = document.getElementById('z-canvas');
  if (!canvas || !D) return;
  var g = canvas.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };
  var slider = $('z-slider'), playBtn = $('z-play'), prevBtn = $('z-prev'), nextBtn = $('z-next'), fullBtn = $('z-full');
  var stage = $('z-stage'), stopsBox = $('z-stops');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function t(key) { return window.PL_i18n ? window.PL_i18n.t(key) : key; }
  function lang() { return window.PL_i18n ? window.PL_i18n.lang : 'ar'; }
  function br(en) { return lang() === 'ar' ? ' \u2066(' + en + ')\u2069' : ''; } // English term in brackets, Arabic only

  /* ---------- colours: read once from the shared stylesheet ---------- */
  var C = {};
  function readColours() {
    var cs = getComputedStyle(document.documentElement);
    ['sim-bg', 'sim-panel', 'sim-line', 'sim-grid', 'sim-axis', 'sim-text', 'sim-muted', 'sim-blue', 'sim-yellow', 'sim-dead']
      .forEach(function (k) { C[k] = (cs.getPropertyValue('--c-' + k) || '').trim() || '#888'; });
    C.font = (cs.getPropertyValue('--font-main') || 'sans-serif').trim();
  }
  function rgba(hex, a) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
  }

  /* ---------- the stops of the journey: v = -log10(width of view in metres) ---------- */
  var STOPS = [0.6, 2.15, 3.85, 5.0, 6.6, 8.4, 9.15, 9.45, 12.0, 14.0, 14.55, 17.7];
  var V_MIN = 0, V_MAX = 17.7;

  /* ---------- helpers ---------- */
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function smooth(x, a, b) { var u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }
  function ease(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function hash(i, j, k) { // a repeatable random number 0..1 for a grid cell
    var h = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
    return h - Math.floor(h);
  }

  /* ---------- the oxygen-16 nucleus: 8 protons + 8 neutrons (pseudo-3D positions, fm) ---------- */
  var NUC = (function () {
    // 16 nucleons placed in 3D (fm) by a short relaxation: they push apart until about 1.85 fm
    // from each other (nuclear density 0.14 nucleons/fm^3) inside a sphere of R = 1.2 fm x 16^(1/3) = 3.0 fm.
    // The proton at the centre stays fixed, so the zoom can end inside it.
    var pts = [{ x: 0, y: 0, z: 0, p: true, centre: true }], ga = Math.PI * (3 - Math.sqrt(5)), i, k, it;
    for (i = 0; i < 15; i++) {
      var yy = 1 - (i + 0.5) / 15 * 2, rr = Math.sqrt(1 - yy * yy), th = ga * i, rad = i % 3 === 0 ? 1.2 : 2.1;
      pts.push({ x: Math.cos(th) * rr * rad, y: yy * rad, z: Math.sin(th) * rr * rad });
    }
    var D0 = 1.85, RMAX = 2.3;
    for (it = 0; it < 300; it++) {
      for (i = 1; i < pts.length; i++) {
        var a = pts[i];
        for (k = 0; k < pts.length; k++) {
          if (k === i) continue;
          var b = pts[k], dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
          if (d < D0) { var push = (D0 - d) * 0.25 / d; a.x += dx * push; a.y += dy * push; a.z += dz * push; }
        }
        var r = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
        if (r > RMAX) { a.x *= RMAX / r; a.y *= RMAX / r; a.z *= RMAX / r; }
        a.x *= 0.995; a.y *= 0.995; a.z *= 0.995; // a gentle pull inwards keeps the cluster compact
      }
    }
    // 7 more protons among the 15 others (8 protons in all), the rest neutrons
    var protonIdx = [2, 4, 6, 8, 10, 12, 14];
    pts.forEach(function (q, n) { if (n > 0) q.p = protonIdx.indexOf(n) >= 0; q.ph = n * 1.7; });
    return pts;
  })();
  var FM = 1e-15;
  var NUC_R = 3.0 * FM; // outer radius of the drawing; R = r0 A^(1/3) = 1.2 fm x 16^(1/3) = 3.0 fm
  var QUARKS = [
    { a: -90, f: 'u' }, { a: 30, f: 'u' }, { a: 150, f: 'd' }
  ].map(function (q) { var r = 0.42 * FM, a = q.a * Math.PI / 180; return { x: Math.cos(a) * r, y: Math.sin(a) * r, f: q.f }; });
  var FOCUS_Q = QUARKS[0]; // the camera ends on this up quark

  /* ---------- state ---------- */
  var v = STOPS[0], time = 0, playing = false, tween = null, dwellUntil = 0, lastStop = -1;
  var electrons = [], lastSample = -1;

  /* ---------- camera ---------- */
  function camera(W) {
    var w = Math.pow(10, -v), s = W / w;
    // start: look at the glass, with the drop 0.2 view-widths above the centre; then centre on the drop
    var cy = 0.2 * w * (1 - smooth(v, 0.6, 2.0));
    var cx = 0;
    // the end: slide over to one up quark
    var k = smooth(v, 14.7, 16.5);
    cx += FOCUS_Q.x * k; cy += FOCUS_Q.y * k;
    return { w: w, s: s, cx: cx, cy: cy };
  }

  /* ---------- drawing ---------- */
  var W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = canvas.clientWidth; H = canvas.clientHeight;
    var bw = Math.round(W * dpr), bh = Math.round(H * dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
  }

  function circle(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); }

  function mix(hex, k) { // darken a colour: k = 0 (same) .. 1 (black)
    var h = hex.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16), f = 1 - k;
    return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (c) { return ('0' + Math.round(c * f).toString(16)).slice(-2); }).join('');
  }
  function ball(x, y, r, hex, alpha, depth) { // a softly shaded sphere; depth 0 (front) .. 1 (back) darkens it
    if (r < 0.4 || alpha <= 0.01) return;
    var base = depth ? mix(hex, 0.45 * depth) : hex;
    var gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    gr.addColorStop(0, rgba(mix('#FFFFFF', 0.1 + 0.4 * (depth || 0)), alpha));
    gr.addColorStop(0.3, rgba(base, alpha));
    gr.addColorStop(1, rgba(mix(base, 0.35), alpha));
    g.fillStyle = gr; circle(x, y, r); g.fill();
  }

  function label(text, x, y, colour, size, align, weight) {
    g.font = (weight || 500) + ' ' + (size || 13) + 'px ' + C.font;
    g.fillStyle = colour; g.textAlign = align || 'left'; g.textBaseline = 'middle';
    if ('direction' in g) g.direction = lang() === 'ar' ? 'rtl' : 'ltr';
    g.fillText(text, x, y);
  }

  function draw() {
    resize();
    if (!W || !H) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cam = camera(W), s = cam.s;
    function X(x) { return W / 2 + (x - cam.cx) * s; }
    function Y(y) { return H / 2 + (y - cam.cy) * s; }
    var diag = Math.sqrt(W * W + H * H);

    g.fillStyle = C['sim-panel']; g.fillRect(0, 0, W, H);

    /* 1. glass of water (visible while v < 3) */
    var glassA = 1 - smooth(v, 2.2, 3.0);
    if (glassA > 0) {
      var top = 0.015, bot = 0.105, ht = 0.035, hb = 0.028, water = 0.04;
      var lerpX = function (y) { return ht + (hb - ht) * (y - top) / (bot - top); };
      g.globalAlpha = glassA;
      g.beginPath(); g.moveTo(X(-lerpX(water)), Y(water)); g.lineTo(X(lerpX(water)), Y(water));
      g.lineTo(X(hb), Y(bot)); g.lineTo(X(-hb), Y(bot)); g.closePath();
      g.fillStyle = rgba(C['sim-blue'], 0.18); g.fill();
      g.beginPath(); g.moveTo(X(-ht), Y(top)); g.lineTo(X(-hb), Y(bot)); g.lineTo(X(hb), Y(bot)); g.lineTo(X(ht), Y(top));
      g.strokeStyle = C['sim-axis']; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.moveTo(X(-lerpX(water)), Y(water)); g.lineTo(X(lerpX(water)), Y(water));
      g.strokeStyle = rgba(C['sim-blue'], 0.8); g.lineWidth = 1.5; g.stroke();
      if (v < 1.6) label(t('l01.gGlass'), X(ht) + 14, Y(top + 0.04), C['sim-muted'], 13, 'left');
      g.globalAlpha = 1;
    }

    /* 2. the drop, then "inside the water" */
    var dropR = D.dropDiameter / 2, dropPx = dropR * s;
    var molA = smooth(dropPx > 0 ? 0.31e-9 * s : 0, 10, 22) ; // molecules start to show
    var tint = rgba(C['sim-blue'], 0.10 * (1 - molA));
    if (dropPx > diag * 1.2) {
      g.fillStyle = tint; g.fillRect(0, 0, W, H);
    } else if (dropPx > 0.5) {
      var dx = X(0), dy = Y(0);
      g.beginPath(); // a drop: round bottom, pointed top
      g.moveTo(dx, dy - dropPx * 1.6);
      g.bezierCurveTo(dx + dropPx * 0.55, dy - dropPx * 0.9, dx + dropPx, dy - dropPx * 0.4, dx + dropPx, dy);
      g.arc(dx, dy, dropPx, 0, Math.PI, false);
      g.bezierCurveTo(dx - dropPx, dy - dropPx * 0.4, dx - dropPx * 0.55, dy - dropPx * 0.9, dx, dy - dropPx * 1.6);
      g.fillStyle = rgba(C['sim-blue'], 0.28); g.fill();
      g.strokeStyle = C['sim-blue']; g.lineWidth = 1.5; g.stroke();
      if (dropPx > 6 && dropPx < W * 0.6 && v > 1.2) label(t('l01.gDrop'), dx + dropPx + 12, dy, C['sim-muted'], 13, 'left');
    }

    /* 3. comparison ghosts (dashed): hair, red blood cell, virus */
    ghosts(cam, X, Y, s);

    /* 4. the sea of water molecules */
    var a = D.waterSpacing, dpx = a * s;
    var fieldA = molA * (1 - smooth(v, 8.8, 9.3));
    if (fieldA > 0.01 && dpx >= 10) {
      var x0 = cam.cx - W / 2 / s, x1 = cam.cx + W / 2 / s, y0 = cam.cy - H / 2 / s, y1 = cam.cy + H / 2 / s;
      var i0 = Math.floor(x0 / a) - 1, i1 = Math.ceil(x1 / a) + 1, j0 = Math.floor(y0 / a) - 1, j1 = Math.ceil(y1 / a) + 1;
      if ((i1 - i0) * (j1 - j0) < 9000) {
        for (var i = i0; i <= i1; i++) for (var j = j0; j <= j1; j++) {
          if (i === 0 && j === 0) continue; // the cell of our own molecule
          var jx = (hash(i, j, 1) - 0.5) * 0.45, jy = (hash(i, j, 2) - 0.5) * 0.45;
          var wob = reduce ? 0 : 0.07;
          var mx = (i + jx + wob * Math.sin(time * 2.3 + hash(i, j, 3) * 30)) * a;
          var my = (j + jy + wob * Math.cos(time * 2.0 + hash(i, j, 4) * 30)) * a;
          molecule(X(mx), Y(my), s, hash(i, j, 5) * 6.2832 + (reduce ? 0 : 0.3 * Math.sin(time + i)), 0.45, fieldA, dpx < 18);
        }
      }
    }

    /* 5. our molecule at the centre, then its oxygen atom */
    var mainA = smooth(dpx, 10, 22);
    if (mainA > 0.01 && v < 10.6) {
      var k = 0.45 + 0.55 * smooth(v, 8.6, 9.15);
      var hA = 1 - smooth(v, 9.2, 9.42);
      var oA = 1 - smooth(v, 9.25, 9.5);
      molecule(X(0), Y(0), s, 0, k, mainA, false, hA, oA);
    }
    var cloudA = smooth(v, 9.15, 9.42);
    if (cloudA > 0.01) electronCloud(X(0), Y(0), s, cloudA);

    /* 6. "the nucleus is here" marker */
    var nucPx = NUC_R * s;
    var markA = smooth(v, 9.4, 9.7) * (1 - smooth(nucPx, 3, 8));
    if (markA > 0.01) {
      var pr = 14 + (reduce ? 0 : 3 * Math.sin(time * 3));
      g.globalAlpha = markA;
      g.strokeStyle = C['sim-yellow']; g.lineWidth = 2; circle(X(0), Y(0), pr); g.stroke();
      g.fillStyle = C['sim-yellow']; circle(X(0), Y(0), Math.max(1.2, nucPx)); g.fill();
      g.beginPath(); g.moveTo(X(0) + pr * 0.7, Y(0) - pr * 0.7); g.lineTo(X(0) + 46, Y(0) - 40); g.stroke();
      label(t('l01.nucleusHere'), X(0) + 52, Y(0) - 48, C['sim-yellow'], 15, 'left', 600);
      label(t('l01.tooSmall'), X(0) + 52, Y(0) - 28, C['sim-muted'], 13, 'left');
      g.globalAlpha = 1;
    }

    /* 7. the nucleus: 8 protons + 8 neutrons */
    if (nucPx > 2.5 && v < 17) nucleus(X, Y, s);

    /* 8. inside the proton: three quarks */
    var qA = smooth(v, 14.2, 14.5);
    if (qA > 0.01) quarks(X, Y, s, qA);

    /* 9. scale bar */
    scaleBar(cam);
  }

  function molecule(x, y, s, angle, k, alpha, dotOnly, hAlpha, oAlpha) {
    var rO = D.oVdw * k * s, rH = D.hVdw * k * s;
    if (dotOnly) { g.fillStyle = rgba(C['sim-blue'], 0.8 * alpha); circle(x, y, Math.max(1.5, rO)); g.fill(); return; }
    if (hAlpha === undefined) hAlpha = 1;
    if (oAlpha === undefined) oAlpha = 1;
    var half = D.hohAngle / 2 * Math.PI / 180, b = D.ohBond * s * (k < 1 ? 0.9 + 0.1 * k : 1);
    var hs = [[Math.sin(half), Math.cos(half)], [-Math.sin(half), Math.cos(half)]];
    var ca = Math.cos(angle), sa = Math.sin(angle);
    hs.forEach(function (h) {
      var hx = h[0] * ca - h[1] * sa, hy = h[0] * sa + h[1] * ca;
      ball(x + hx * b, y + hy * b, rH, C['sim-text'], alpha * hAlpha * 0.9);
    });
    ball(x, y, rO, C['sim-blue'], alpha * oAlpha);
  }

  function electronCloud(x, y, s, alpha) {
    var R = D.oVdw * s;
    if (R < W * 40) {
      var gr = g.createRadialGradient(x, y, 0, x, y, R * 1.25);
      gr.addColorStop(0, rgba(C['sim-blue'], 0.32 * alpha));
      gr.addColorStop(0.5, rgba(C['sim-blue'], 0.16 * alpha));
      gr.addColorStop(1, rgba(C['sim-blue'], 0));
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    } else {
      g.fillStyle = rgba(C['sim-blue'], 0.06 * alpha); g.fillRect(0, 0, W, H); // deep inside: a faint, almost empty haze
    }
    // "sightings" of electrons: random places where an electron could be found
    if (lastSample < 0 || (!reduce && time - lastSample > 0.12)) {
      lastSample = time;
      for (var n = 0; n < 6; n++) {
        var u = Math.random() * Math.random() + 1e-9, r = -Math.log(u) * D.oVdw * 0.32, th = Math.random() * 6.2832;
        electrons.push({ x: Math.cos(th) * r, y: Math.sin(th) * r, born: time });
      }
      if (electrons.length > 140) electrons.splice(0, electrons.length - 140);
    }
    electrons.forEach(function (e) {
      var age = time - e.born, ea = reduce ? 0.8 : clamp(1 - age / 1.6, 0, 1);
      var ex = x + e.x * s, ey = y + e.y * s;
      if (ex < -5 || ey < -5 || ex > W + 5 || ey > H + 5) return;
      g.fillStyle = rgba(C['sim-text'], ea * alpha * 0.9); circle(ex, ey, 1.6); g.fill();
    });
    if (v > 9.25 && v < 10.2) {
      g.globalAlpha = alpha * (1 - smooth(v, 9.8, 10.2));
      var lx = x + Math.min(R * 0.95, W * 0.38), ly = y - Math.min(R * 0.95, H * 0.38);
      label(t('l01.cloud') + br('electron cloud'), Math.min(lx, W - 10), Math.max(ly, 18), C['sim-muted'], 13, lang() === 'ar' ? 'right' : 'right');
      g.globalAlpha = 1;
    }
  }

  function nucleon(x, y, r, hex, alpha, depth) { // a nucleon has no sharp edge: a dense core that fades out
    if (r < 0.4 || alpha <= 0.01) return;
    var base = mix(hex, 0.5 * depth);
    var gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.05, x, y, r * 1.25);
    gr.addColorStop(0, rgba(mix('#FFFFFF', 0.15 + 0.4 * depth), alpha));
    gr.addColorStop(0.28, rgba(base, alpha));
    gr.addColorStop(0.62, rgba(mix(base, 0.3), alpha * 0.95));
    gr.addColorStop(0.8, rgba(mix(base, 0.45), alpha * 0.55));
    gr.addColorStop(1, rgba(mix(base, 0.5), 0));
    g.fillStyle = gr; circle(x, y, r * 1.25); g.fill();
  }

  function nucleus(X, Y, s) {
    var rN = D.protonRadius * s;
    var others = 1 - smooth(v, 14.15, 14.45);
    // slow 3D turn (stops when "reduce motion" is on): around the vertical axis, with a fixed tilt
    var ang = reduce ? 0.6 : time * 0.35, ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(0.35), st = Math.sin(0.35);
    var list = NUC.map(function (p) {
      var j = (reduce || p.centre) ? 0 : 0.07; // nucleons are never at rest
      var x = p.x + j * Math.sin(time * 3.1 + p.ph), y = p.y + j * Math.cos(time * 2.7 + p.ph), z = p.z + j * Math.sin(time * 2.3 + p.ph * 2);
      var x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      var y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      return { p: p, x: x1, y: y2, z: z2 };
    });
    list.sort(function (a, b) { return a.z - b.z; }); // far ones first
    list.forEach(function (q) {
      var p = q.p;
      if (!p.centre && others < 0.01) return;
      var px = q.x * FM, py = q.y * FM;
      var depth = 1 - clamp((q.z + 2.6) / 5.2, 0, 1);
      var r = rN * (1 + q.z * 0.04); // a little perspective: nearer looks bigger
      if (p.centre && v > 14.3) { // the proton opens up to show what is inside
        var open = smooth(v, 14.3, 14.6);
        if (rN < W * 50) {
          var gr = g.createRadialGradient(X(0), Y(0), 0, X(0), Y(0), rN * 1.25);
          gr.addColorStop(0, rgba(C['sim-yellow'], 0.16 + 0.6 * (1 - open)));
          gr.addColorStop(0.7, rgba(C['sim-yellow'], 0.10 + 0.5 * (1 - open)));
          gr.addColorStop(1, rgba(C['sim-yellow'], 0));
          g.fillStyle = gr; circle(X(0), Y(0), rN * 1.25); g.fill();
        }
        return;
      }
      if (p.centre) { r = rN; depth = v > 14.15 ? 0 : depth; }
      nucleon(X(px), Y(py), r, p.p ? C['sim-yellow'] : C['sim-blue'], p.centre ? 1 : others, depth);
    });
    // legend
    var legA = smooth(v, 13.2, 13.6) * (1 - smooth(v, 14.15, 14.4));
    if (legA > 0.01) {
      g.globalAlpha = legA;
      var lx = 18, ly = 22;
      g.fillStyle = C['sim-yellow']; circle(lx + 6, ly, 6); g.fill();
      label(t('l01.proton') + br('proton') + ' \u2066× 8\u2069', lx + 20, ly, C['sim-text'], 13, 'left');
      g.fillStyle = C['sim-blue']; circle(lx + 6, ly + 24, 6); g.fill();
      label(t('l01.neutron') + br('neutron') + ' \u2066× 8\u2069', lx + 20, ly + 24, C['sim-text'], 13, 'left');
      g.globalAlpha = 1;
    }
  }

  function quarks(X, Y, s, alpha) {
    g.globalAlpha = alpha;
    // gluons: wavy lines between the quarks
    for (var i = 0; i < 3; i++) {
      var A = QUARKS[i], B = QUARKS[(i + 1) % 3];
      var ax = X(A.x), ay = Y(A.y), bx = X(B.x), by = Y(B.y), L = Math.hypot(bx - ax, by - ay);
      if (L < 8 || L > W * 30) continue;
      var nx = -(by - ay) / L, ny = (bx - ax) / L, waves = 7, amp = Math.min(6, L * 0.03);
      g.beginPath();
      for (var q = 0; q <= 80; q++) {
        var u = q / 80, off = amp * Math.sin(u * waves * 6.2832 + (reduce ? 0 : time * 5));
        var xx = ax + (bx - ax) * u + nx * off, yy = ay + (by - ay) * u + ny * off;
        q ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
      }
      g.strokeStyle = rgba(C['sim-muted'], 0.6); g.lineWidth = 1.3; g.stroke();
    }
    QUARKS.forEach(function (qk, k) {
      var x = X(qk.x), y = Y(qk.y);
      if (x < -50 || y < -50 || x > W + 50 || y > H + 50) return;
      var col = qk.f === 'u' ? C['sim-yellow'] : C['sim-blue'];
      // upper limit on the quark radius (ZEUS 2016)
      var lim = D.quarkLimit * s;
      if (k === 0 && lim > 12 && lim < W * 3) {
        g.setLineDash([5, 5]); g.strokeStyle = rgba(C['sim-yellow'], 0.8); g.lineWidth = 1.5; circle(x, y, lim); g.stroke(); g.setLineDash([]);
        label(t('l01.limit'), x, y - lim - 32, C['sim-yellow'], 13, 'center');
        label('\u2066r < 4.3 × 10⁻¹⁹ m\u2069', x, y - lim - 14, C['sim-yellow'], 13, 'center');
      }
      ball(x, y, 6, col, 1);
      label(qk.f, x + 12, y - 10, C['sim-text'], 15, 'left', 700);
      if (k === 0 && v > 16.8) label(t('l01.pointLike'), x, y + 26, C['sim-muted'], 13, 'center');
    });
    g.globalAlpha = 1;
  }

  function ghosts(cam, X, Y, s) {
    var list = [
      { v: STOPS[2], key: 'l01.gHair', draw: function (al) {
        var cx = 0.25 * Math.pow(10, -STOPS[2]), hw = D.hairWidth / 2;
        var xa = X(cx - hw), xb = X(cx + hw);
        g.fillStyle = rgba(C['sim-yellow'], 0.06 * al); g.fillRect(xa, 0, xb - xa, H);
        g.setLineDash([6, 6]); g.strokeStyle = rgba(C['sim-yellow'], 0.7 * al); g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(xa, 0); g.lineTo(xa, H); g.moveTo(xb, 0); g.lineTo(xb, H); g.stroke(); g.setLineDash([]);
        return { x: (xa + xb) / 2, y: 22 };
      } },
      { v: STOPS[3], key: 'l01.gCell', draw: function (al) {
        var cx = X(0.22 * Math.pow(10, -STOPS[3])), cy = Y(0.1 * Math.pow(10, -STOPS[3])), r = D.redCell / 2 * s;
        g.setLineDash([6, 6]); g.strokeStyle = rgba(C['sim-yellow'], 0.7 * al); g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(cx, cy, r, r * 0.92, 0.3, 0, 6.2832); g.stroke();
        g.beginPath(); g.ellipse(cx, cy, r * 0.45, r * 0.4, 0.3, 0, 6.2832); g.stroke(); g.setLineDash([]);
        return { x: cx, y: cy - r - 14 };
      } },
      { v: STOPS[4], key: 'l01.gVirus', draw: function (al) {
        var cx = X(0.25 * Math.pow(10, -STOPS[4])), cy = Y(-0.05 * Math.pow(10, -STOPS[4])), r = D.virus / 2 * s;
        g.setLineDash([5, 5]); g.strokeStyle = rgba(C['sim-yellow'], 0.7 * al); g.lineWidth = 1.5; circle(cx, cy, r); g.stroke(); g.setLineDash([]);
        g.beginPath();
        for (var q = 0; q < 16; q++) { var an = q / 16 * 6.2832; g.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); g.lineTo(cx + Math.cos(an) * r * 1.18, cy + Math.sin(an) * r * 1.18); }
        g.stroke();
        return { x: cx, y: cy - r * 1.18 - 14 };
      } }
    ];
    list.forEach(function (gh) {
      var al = clamp(1 - Math.abs(v - gh.v) / 0.9, 0, 1);
      if (al <= 0) return;
      var pos = gh.draw(al);
      g.globalAlpha = al; label(t(gh.key), pos.x, pos.y, C['sim-yellow'], 13, 'center'); g.globalAlpha = 1;
    });
  }

  /* ---------- scale bar (1-2-5 rule) ---------- */
  var UNITS = [[0, 'm'], [-2, 'cm'], [-3, 'mm'], [-6, 'µm'], [-9, 'nm'], [-12, 'pm'], [-15, 'fm'], [-18, 'am']];
  function niceLength(x) { // the largest 1, 2 or 5 x 10^k that is not more than x
    var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
    return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * Math.pow(10, e);
  }
  function fmtLength(m) {
    for (var i = 0; i < UNITS.length; i++) {
      var val = m / Math.pow(10, UNITS[i][0]);
      if (val >= 0.999) return Number(val.toPrecision(3)) + ' ' + UNITS[i][1];
    }
    return sci(m);
  }
  function scaleBar(cam) {
    var len = niceLength(cam.w * 0.22), px = len * cam.s, x0 = 20, y0 = H - 22;
    g.strokeStyle = C['sim-text']; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x0, y0 - 6); g.lineTo(x0, y0); g.lineTo(x0 + px, y0); g.lineTo(x0 + px, y0 - 6); g.stroke();
    var old = g.direction; if ('direction' in g) g.direction = 'ltr';
    g.font = '600 13px ' + C.font; g.fillStyle = C['sim-text']; g.textAlign = 'center'; g.textBaseline = 'bottom';
    g.fillText(fmtLength(len), x0 + px / 2, y0 - 8);
    if ('direction' in g) g.direction = old;
  }

  /* ---------- the text around the canvas ---------- */
  var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  function sup(n) { return String(n).split('').map(function (c) { return SUP[c] || c; }).join(''); }
  function sci(x) {
    var e = Math.floor(Math.log10(x) + 1e-9), m = x / Math.pow(10, e);
    return (Math.round(m * 10) / 10) + ' × 10' + sup(e) + ' m';
  }
  function currentStop() {
    var k = 0;
    for (var i = 0; i < STOPS.length; i++) if (v >= STOPS[i] - 0.2) k = i;
    return k;
  }
  function updateText(force) {
    var w = Math.pow(10, -v);
    $('z-width').textContent = fmtLength(w);
    $('z-sci').textContent = sci(w);
    var z = v - STOPS[0];
    $('z-zoom').textContent = z < 0 ? '×' + Math.pow(10, z).toFixed(2) : z < 3 ? '×' + Math.round(Math.pow(10, z)) : '×10' + sup(Math.round(z));
    var k = currentStop();
    if (k !== lastStop || force) {
      lastStop = k;
      $('z-name').textContent = t('l01.s' + (k + 1) + 'n');
      $('z-desc').textContent = t('l01.s' + (k + 1) + 'd');
      canvas.setAttribute('aria-label', t('l01.canvasAria') + ': ' + t('l01.s' + (k + 1) + 'n'));
      Array.prototype.forEach.call(stopsBox.children, function (b, i) {
        if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
    }
    prevBtn.disabled = v <= STOPS[0] + 0.01;
    nextBtn.disabled = v >= STOPS[STOPS.length - 1] - 0.01;
    if (Math.abs(+slider.value - v) > 0.005) slider.value = v.toFixed(2);
    playBtn.textContent = playing ? t('l01.pause') : (v >= V_MAX - 0.01 ? t('l01.again') : t('l01.play'));
  }

  function buildStops() {
    stopsBox.innerHTML = '';
    STOPS.forEach(function (sv, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = t('l01.s' + (i + 1) + 'n');
      b.addEventListener('click', function () { playing = false; goTo(sv); });
      stopsBox.appendChild(b);
    });
    lastStop = -1;
  }

  /* ---------- motion between stops ---------- */
  function goTo(target) {
    var dist = Math.abs(target - v);
    if (reduce || dist < 0.001) { v = target; tween = null; return; }
    tween = { from: v, to: target, start: time, dur: Math.max(1.2, Math.min(5, dist * 0.75)) };
  }
  function nextStopFrom(x) { for (var i = 0; i < STOPS.length; i++) if (STOPS[i] > x + 0.01) return STOPS[i]; return null; }
  function prevStopFrom(x) { for (var i = STOPS.length - 1; i >= 0; i--) if (STOPS[i] < x - 0.01) return STOPS[i]; return null; }

  function step(dt) {
    time += dt;
    if (tween) {
      var u = clamp((time - tween.start) / tween.dur, 0, 1);
      v = tween.from + (tween.to - tween.from) * ease(u);
      if (u >= 1) { tween = null; dwellUntil = time + (reduce ? 6 : 3.8); }
    } else if (playing && time >= dwellUntil) {
      var n = nextStopFrom(v);
      if (n === null) playing = false; else goTo(n);
    }
  }

  /* ---------- controls ---------- */
  playBtn.addEventListener('click', function () {
    if (playing) { playing = false; tween = null; }
    else {
      playing = true;
      if (v >= V_MAX - 0.01) { v = STOPS[0]; dwellUntil = time + 1.5; }
      else dwellUntil = time;
    }
    updateText();
  });
  nextBtn.addEventListener('click', function () { playing = false; var n = nextStopFrom(tween ? tween.to : v); if (n !== null) goTo(n); });
  prevBtn.addEventListener('click', function () { playing = false; var p = prevStopFrom(tween ? tween.to : v); if (p !== null) goTo(p); });
  slider.addEventListener('input', function () { playing = false; tween = null; v = clamp(+slider.value, V_MIN, V_MAX); });

  if (stage.requestFullscreen && document.fullscreenEnabled) {
    fullBtn.hidden = false;
    fullBtn.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen(); else stage.requestFullscreen();
    });
  }

  document.addEventListener('langchange', function () { buildStops(); updateText(true); });
  document.addEventListener('themechange', readColours);

  /* ---------- run only while the canvas is on screen (saves battery) ---------- */
  var visible = true, last = performance.now();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(canvas);
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (visible) { step(dt); draw(); updateText(); }
    requestAnimationFrame(frame);
  }

  readColours();
  buildStops();
  updateText(true);
  requestAnimationFrame(frame);
  // for testing in the browser console: L01_zoom.set(9.45)
  window.L01_zoom = { set: function (x) { playing = false; tween = null; v = clamp(x, V_MIN, V_MAX); }, get: function () { return v; } };
})();
