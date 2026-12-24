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
  var STOPS = [0.6, 2.15, 3.85, 4.75, 6.6, 8.4, 9.15, 9.45, 12.0, 14.0, 14.55, 17.7];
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

    /* 0. a measuring grid that keeps growing: lines every 10^k m (finer lines fade in) */
    grid(cam, X, Y, s);

    /* 1. glass of water (visible while v < 3), drawn half-realistic */
    var glassA = 1 - smooth(v, 2.2, 3.0);
    if (glassA > 0) glass(X, Y, glassA);

    /* 2. the drop, then "inside the water" */
    var dropR = D.dropDiameter / 2, dropPx = dropR * s;
    var molA = smooth(dropPx > 0 ? 0.31e-9 * s : 0, 10, 22) ; // molecules start to show
    var tint = rgba(C['sim-blue'], 0.10 * (1 - molA));
    if (dropPx > diag * 1.2) {
      g.fillStyle = tint; g.fillRect(0, 0, W, H);
    } else if (dropPx > 0.5) {
      drop(X(0), Y(0), dropPx);
      if (dropPx > 6 && dropPx < W * 0.6 && v > 1.2) label(t('l01.gDrop'), X(0) + dropPx + 12, Y(0), C['sim-muted'], 13, 'left');
    }

    /* 3. real things in the drop: a piece of hair, and (for comparison) a red blood cell and a virus */
    hair(cam, X, Y, s, smooth(dropPx, diag * 0.5, diag * 0.9));   // only once the view is inside the drop
    redCell(X, Y, s);
    virus(X, Y, s);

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

    /* 9. scale bar, and "where seeing ends" notes */
    scaleBar(cam);
    seeNote();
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

  /* ---------- the measuring grid: it keeps growing, so the zoom never looks frozen ---------- */
  function grid(cam, X, Y, s) {
    var on = smooth(v, 1.3, 2.0);
    if (on <= 0.01) return;
    var e0 = Math.floor(Math.log10(cam.w));
    g.lineWidth = 1;
    for (var e = e0 - 2; e <= e0; e++) {
      var sp = Math.pow(10, e), px = sp * s;
      var a = on * smooth(px, 7, 45) * (1 - smooth(px, W * 0.55, W * 1.1)) * 0.55;
      if (a <= 0.01) continue;
      // lines at whole multiples of sp, counted from the point we zoom into (0, 0)
      var i0 = Math.floor((cam.cx - W / 2 / s) / sp), i1 = Math.ceil((cam.cx + W / 2 / s) / sp);
      var j0 = Math.floor((cam.cy - H / 2 / s) / sp), j1 = Math.ceil((cam.cy + H / 2 / s) / sp);
      if (i1 - i0 > 400 || j1 - j0 > 400) continue;
      g.strokeStyle = rgba(C['sim-grid'], a);
      g.beginPath();
      for (var i = i0; i <= i1; i++) { var x = Math.round(X(i * sp)) + 0.5; g.moveTo(x, 0); g.lineTo(x, H); }
      for (var j = j0; j <= j1; j++) { var y = Math.round(Y(j * sp)) + 0.5; g.moveTo(0, y); g.lineTo(W, y); }
      g.stroke();
    }
  }

  /* ---------- the glass: thick walls, a rim, water with a curved surface ---------- */
  function glass(X, Y, alpha) {
    var top = 0.015, bot = 0.105, ht = 0.035, hb = 0.028, water = 0.045, base = 0.007;
    var lerpX = function (y) { return ht + (hb - ht) * (y - top) / (bot - top); };
    g.globalAlpha = alpha;
    // water
    var wx = lerpX(water), gr = g.createLinearGradient(0, Y(water), 0, Y(bot - base));
    gr.addColorStop(0, rgba(C['sim-blue'], 0.34)); gr.addColorStop(1, rgba(C['sim-blue'], 0.14));
    g.beginPath(); g.moveTo(X(-wx), Y(water)); g.lineTo(X(wx), Y(water));
    g.lineTo(X(lerpX(bot - base)), Y(bot - base)); g.lineTo(X(-lerpX(bot - base)), Y(bot - base)); g.closePath();
    g.fillStyle = gr; g.fill();
    // water surface (seen a little from above)
    g.beginPath(); g.ellipse(X(0), Y(water), wx * (X(1) - X(0)), wx * 0.12 * (X(1) - X(0)), 0, 0, 6.2832);
    g.fillStyle = rgba(C['sim-blue'], 0.22); g.fill(); g.strokeStyle = rgba(C['sim-blue'], 0.8); g.lineWidth = 1.2; g.stroke();
    // thick glass base
    var bgr = g.createLinearGradient(0, Y(bot - base), 0, Y(bot));
    bgr.addColorStop(0, 'rgba(255,255,255,0.10)'); bgr.addColorStop(1, 'rgba(255,255,255,0.30)');
    g.beginPath(); g.moveTo(X(-lerpX(bot - base)), Y(bot - base)); g.lineTo(X(lerpX(bot - base)), Y(bot - base));
    g.lineTo(X(hb), Y(bot)); g.lineTo(X(-hb), Y(bot)); g.closePath(); g.fillStyle = bgr; g.fill();
    // walls
    g.strokeStyle = 'rgba(225,235,245,0.75)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(X(-ht), Y(top)); g.lineTo(X(-hb), Y(bot)); g.lineTo(X(hb), Y(bot)); g.lineTo(X(ht), Y(top)); g.stroke();
    // rim
    g.beginPath(); g.ellipse(X(0), Y(top), ht * (X(1) - X(0)), ht * 0.12 * (X(1) - X(0)), 0, 0, 6.2832);
    g.strokeStyle = 'rgba(225,235,245,0.6)'; g.lineWidth = 1.5; g.stroke();
    // light reflected on the glass
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = Math.max(2, (X(0.004) - X(0)));
    g.beginPath(); g.moveTo(X(-ht * 0.72), Y(top + 0.012)); g.lineTo(X(-hb * 0.74), Y(bot - 0.016)); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = Math.max(1, (X(0.0015) - X(0)));
    g.beginPath(); g.moveTo(X(ht * 0.8), Y(top + 0.02)); g.lineTo(X(hb * 0.8), Y(bot - 0.03)); g.stroke();
    if (v < 1.6) label(t('l01.gGlass'), X(ht) + 14, Y(top + 0.04), C['sim-muted'], 13, 'left');
    g.globalAlpha = 1;
  }

  /* ---------- the drop: round bottom, pointed top, with a shine ---------- */
  function drop(dx, dy, r) {
    g.beginPath();
    g.moveTo(dx, dy - r * 1.6);
    g.bezierCurveTo(dx + r * 0.55, dy - r * 0.9, dx + r, dy - r * 0.4, dx + r, dy);
    g.arc(dx, dy, r, 0, Math.PI, false);
    g.bezierCurveTo(dx - r, dy - r * 0.4, dx - r * 0.55, dy - r * 0.9, dx, dy - r * 1.6);
    var gr = g.createRadialGradient(dx - r * 0.25, dy - r * 0.2, r * 0.1, dx, dy, r * 1.3);
    gr.addColorStop(0, rgba(C['sim-blue'], 0.18)); gr.addColorStop(0.75, rgba(C['sim-blue'], 0.30)); gr.addColorStop(1, rgba(C['sim-blue'], 0.55));
    g.fillStyle = gr; g.fill();
    g.strokeStyle = rgba(C['sim-blue'], 0.9); g.lineWidth = 1.5; g.stroke();
    if (r > 4) { // shine
      g.fillStyle = 'rgba(255,255,255,0.55)';
      g.beginPath(); g.ellipse(dx - r * 0.42, dy - r * 0.35, r * 0.12, r * 0.24, 0.5, 0, 6.2832); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.18)';
      g.beginPath(); g.ellipse(dx + r * 0.45, dy + r * 0.5, r * 0.16, r * 0.07, -0.6, 0, 6.2832); g.fill();
    }
  }

  /* ---------- a piece of human hair in the drop, with its cuticle scales ---------- */
  // The hair lies just beside the point we zoom into, so we pass it on the way in.
  var HAIR = { ang: 78 * Math.PI / 180, gap: 8e-6, len: 3.0e-3 };
  function hair(cam, X, Y, s, alpha) {
    var hw = D.hairWidth / 2, wpx = hw * s;
    if (alpha <= 0.01 || wpx < 0.35 || v > 5.6) return;
    var ax = Math.cos(HAIR.ang), ay = Math.sin(HAIR.ang), nx = ay, ny = -ax;   // along the hair, and across it
    var off = HAIR.gap + hw, px0 = nx * off, py0 = ny * off;                     // a point on the hair's axis
    var diag = Math.sqrt(W * W + H * H) / s;
    if (Math.abs((cam.cx - px0) * nx + (cam.cy - py0) * ny) > diag + hw) return; // not in view
    var c = (cam.cx - px0) * ax + (cam.cy - py0) * ay;                           // view centre, along the hair
    var a0 = Math.max(-HAIR.len / 2, c - diag), a1 = Math.min(HAIR.len / 2, c + diag);
    if (a1 <= a0) return;
    g.save(); g.globalAlpha = alpha;
    g.translate(X(px0), Y(py0)); g.rotate(HAIR.ang);
    var x0 = a0 * s, x1 = a1 * s;
    var gr = g.createLinearGradient(0, -wpx, 0, wpx);
    gr.addColorStop(0, '#2A1A10'); gr.addColorStop(0.22, '#6A4630'); gr.addColorStop(0.42, '#A27B5C');
    gr.addColorStop(0.6, '#7A5338'); gr.addColorStop(1, '#24160D');
    g.fillStyle = gr; g.fillRect(x0, -wpx, x1 - x0, 2 * wpx);
    // cuticle: overlapping scales, each edge about 6 µm apart along the hair
    var sp = 6e-6, spx = sp * s;
    if (spx > 5) {
      var k0 = Math.floor(a0 / sp), k1 = Math.ceil(a1 / sp);
      if (k1 - k0 < 500) {
        for (var k = k0; k <= k1; k++) {
          var xb = k * spx, wav = hash(k, 3, 9) * 6.2832, bow = 0.55 + 0.35 * hash(k, 4, 9);
          g.beginPath();
          for (var q = 0; q <= 24; q++) {
            var yy = -wpx + 2 * wpx * q / 24, u = yy / wpx;
            var xx = xb + spx * (bow * (1 - u * u) * 0.6 + 0.12 * Math.sin(u * 5 + wav));
            q ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
          }
          g.strokeStyle = 'rgba(255,236,214,0.32)'; g.lineWidth = Math.min(2.2, 0.6 + spx * 0.02); g.stroke();
          g.save(); g.translate(Math.min(3, spx * 0.06), 0); g.strokeStyle = 'rgba(20,10,4,0.35)'; g.stroke(); g.restore();
        }
      }
    }
    // a soft shine along the hair
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x0, -wpx * 0.35, x1 - x0, wpx * 0.18);
    g.restore();
    var la = clamp(1 - Math.abs(v - STOPS[2]) / 0.9, 0, 1);
    if (la > 0) {
      g.globalAlpha = la * alpha;
      var lx = clamp(X(px0 + ax * c) , 90, W - 90), ly = 22;
      label(t('l01.gHair'), lx, ly, C['sim-yellow'], 13, 'center', 600);
      g.globalAlpha = 1;
    }
  }

  /* ---------- a red blood cell beside the hair (placed here for comparison) ---------- */
  var CELL = { x: 4.0e-6, y: 1.0e-6 };
  function redCell(X, Y, s) {
    var r = D.redCell / 2 * s, al = 1 - smooth(v, 6.4, 6.9);
    if (r < 1.2 || al <= 0) return;
    var cx = X(CELL.x), cy = Y(CELL.y);
    if (cx + r < 0 || cx - r > W || cy + r < 0 || cy - r > H) return;
    g.save(); g.globalAlpha = al; g.translate(cx, cy); g.rotate(0.35); g.scale(1, 0.9);
    var gr = g.createRadialGradient(-r * 0.12, -r * 0.1, 0, 0, 0, r);
    gr.addColorStop(0, '#5E1012'); gr.addColorStop(0.3, '#861B1E'); gr.addColorStop(0.62, '#DC5E55');
    gr.addColorStop(0.8, '#C9463F'); gr.addColorStop(1, '#560D0F');
    g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fillStyle = gr; g.fill();
    if (r > 8) { // soft light on the upper rim
      var hl = g.createRadialGradient(-r * 0.45, -r * 0.5, 0, -r * 0.45, -r * 0.5, r * 0.55);
      hl.addColorStop(0, 'rgba(255,215,205,0.30)'); hl.addColorStop(1, 'rgba(255,215,205,0)');
      g.fillStyle = hl; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill();
    }
    g.restore();
    var la = clamp(1 - Math.abs(v - STOPS[3]) / 0.8, 0, 1);
    if (la > 0) {
      g.globalAlpha = la * al;
      var ly = cy - r - 30 < 14 ? Math.min(H - 40, cy + r * 0.9 + 22) : cy - r - 30;
      label(t('l01.gCell'), clamp(cx, 90, W - 90), ly, C['sim-yellow'], 13, 'center', 600);
      label(t('l01.forCompare'), clamp(cx, 90, W - 90), ly + 17, C['sim-muted'], 12, 'center');
      g.globalAlpha = 1;
    }
  }

  /* ---------- an influenza virus (placed here for comparison): a ball with spikes ---------- */
  var VIRUS = { x: 70e-9, y: -25e-9 };
  function virus(X, Y, s) {
    var r = D.virus / 2 * s, al = 1 - smooth(v, 6.8, 7.1);
    if (r < 1.2 || al <= 0) return;
    var cx = X(VIRUS.x), cy = Y(VIRUS.y), sl = r * 0.26;
    if (cx + r + sl < 0 || cx - r - sl > W || cy + r + sl < 0 || cy - r - sl > H) return;
    g.save(); g.globalAlpha = al;
    if (r > 10) { // spikes (the proteins on its surface)
      var n = Math.min(90, Math.round(r * 0.9));
      for (var i = 0; i < n; i++) {
        var an = i / n * 6.2832 + hash(i, 1, 5) * 0.05, l = sl * (0.85 + 0.3 * hash(i, 2, 5));
        var ca = Math.cos(an), sa = Math.sin(an);
        g.strokeStyle = '#B8A46A'; g.lineWidth = Math.max(1, r * 0.025);
        g.beginPath(); g.moveTo(cx + ca * r * 0.97, cy + sa * r * 0.97); g.lineTo(cx + ca * (r + l), cy + sa * (r + l)); g.stroke();
        g.fillStyle = '#D9C687'; g.beginPath(); g.arc(cx + ca * (r + l), cy + sa * (r + l), Math.max(1, r * 0.035), 0, 6.2832); g.fill();
      }
    }
    var gr = g.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
    gr.addColorStop(0, '#B9AACF'); gr.addColorStop(0.55, '#7D6C9A'); gr.addColorStop(1, '#3E3254');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.fill();
    g.restore();
    var la = clamp(1 - Math.abs(v - STOPS[4]) / 0.8, 0, 1);
    if (la > 0) {
      g.globalAlpha = la * al;
      var ly = cy - r - sl - 30 < 14 ? Math.min(H - 40, cy + r + sl + 20) : cy - r - sl - 30;
      label(t('l01.gVirus'), clamp(cx, 90, W - 90), ly, C['sim-yellow'], 13, 'center', 600);
      label(t('l01.forCompare'), clamp(cx, 90, W - 90), ly + 17, C['sim-muted'], 12, 'center');
      g.globalAlpha = 1;
    }
  }

  /* ---------- where seeing ends: three short notes ---------- */
  var SEE = [{ a: 6.0, b: 7.6, key: 'l01.see1' }, { a: 8.95, b: 9.75, key: 'l01.see2' }, { a: 11.3, b: 13.4, key: 'l01.see3' }];
  function seeNote() {
    SEE.forEach(function (n) {
      var al = smooth(v, n.a, n.a + 0.25) * (1 - smooth(v, n.b - 0.25, n.b));
      if (al <= 0.01) return;
      g.globalAlpha = al;
      g.font = '500 13px ' + C.font;
      if ('direction' in g) g.direction = lang() === 'ar' ? 'rtl' : 'ltr';
      var maxW = Math.min(330, W * 0.62), lines = wrap(t(n.key), maxW - 24), lh = 19;
      var bw = maxW, bh = lines.length * lh + 34, bx = W - bw - 14, by = H - bh - 14;
      g.fillStyle = rgba(C['sim-bg'], 0.82); g.strokeStyle = rgba(C['sim-yellow'], 0.55); g.lineWidth = 1;
      g.beginPath(); if (g.roundRect) g.roundRect(bx, by, bw, bh, 12); else g.rect(bx, by, bw, bh); g.fill(); g.stroke();
      var rtl = lang() === 'ar', tx = rtl ? bx + bw - 12 : bx + 12;
      label('◉ ' + t('l01.seeH'), tx, by + 15, C['sim-yellow'], 12, rtl ? 'right' : 'left', 600);
      lines.forEach(function (ln, i) { label(ln, tx, by + 36 + i * lh, C['sim-text'], 13, rtl ? 'right' : 'left'); });
      g.globalAlpha = 1;
    });
  }
  function wrap(text, maxW) {
    var words = String(text).split(' '), out = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (g.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
    });
    if (line) out.push(line);
    return out;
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
    updatePhoto(force);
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

  /* ---------- small real microscope photos, shown beside the drawing at three stops ---------- */
  var PHOTOS = [
    { a: 3.2, b: 4.3, src: 'img/hair-sem.jpg', cap: 'l01.phHair', by: 'l01.phHairBy', href: 'https://commons.wikimedia.org/wiki/File:SEM_image_of_a_hair_by_Lola_S%C3%B5ukand.jpg' },
    { a: 4.3, b: 5.6, src: 'img/rbc-sem.jpg', cap: 'l01.phCell', by: 'l01.phCellBy', href: 'https://commons.wikimedia.org/wiki/File:Red_White_Blood_cells.jpg' },
    { a: 6.0, b: 7.2, src: 'img/flu-tem.jpg', cap: 'l01.phVirus', by: 'l01.phVirusBy', href: 'https://commons.wikimedia.org/wiki/File:EM_of_influenza_virus.jpg' }
  ];
  var photoBox = $('z-photo'), photoNow = -2;
  function updatePhoto(force) {
    if (!photoBox) return;
    var k = -1;
    PHOTOS.forEach(function (p, i) { if (v >= p.a && v < p.b) k = i; });
    if (k === photoNow && !force) return;
    photoNow = k;
    if (k < 0) { photoBox.classList.remove('is-on'); return; }
    var p = PHOTOS[k];
    var img = photoBox.querySelector('img');
    if (img.getAttribute('src') !== p.src) img.setAttribute('src', p.src);
    img.setAttribute('alt', t(p.cap));
    photoBox.querySelector('.l01-photo-cap').textContent = t(p.cap);
    var a = photoBox.querySelector('a'); a.href = p.href; a.textContent = t(p.by);
    photoBox.classList.add('is-on');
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
