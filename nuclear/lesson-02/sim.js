/* ============================================================
   05.1.02 Lesson 02: the two simulation views (section 3).
   The physics comes from the shared engine js/engines/charged.js (PL.Charged);
   this file only draws. Colours are read from css/site.css (D20).
     A. The foil: fire thousands or millions of alphas, see where they land.
     B. One nucleus: choose the impact parameter b and the energy K, see the path.
   One switch picks the model: Thomson (plum pudding) or Rutherford (nucleus).
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, CH = PL.Charged, D2R = CH.D2R;
  var $ = function (id) { return document.getElementById(id); };
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- colours ---------- */
  var C = {};
  function readColours() {
    var cs = getComputedStyle(document.documentElement);
    ['sim-bg', 'sim-panel', 'sim-line', 'sim-grid', 'sim-axis', 'sim-text', 'sim-muted', 'sim-blue', 'sim-yellow', 'sim-dead', 'warm']
      .forEach(function (k) { C[k] = (cs.getPropertyValue('--c-' + k) || '').trim() || '#888'; });
    C.font = (cs.getPropertyValue('--font-main') || 'sans-serif').trim();
  }
  function rgba(hex, a) {
    var h = hex.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
  }
  readColours();

  function setup(cv) {
    var g = cv.getContext('2d'), o = { cv: cv, g: g, W: 0, H: 0 };
    o.fit = function () {
      var dpr = window.devicePixelRatio || 1;
      o.W = cv.clientWidth; o.H = cv.clientHeight;
      var bw = Math.round(o.W * dpr), bh = Math.round(o.H * dpr);
      if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    return o;
  }
  function fmtInt(n) { return PL.iso(Math.round(n).toLocaleString('en-US')); }

  /* ---------- the model switch ---------- */
  var model = 'thomson';
  var btns = document.querySelectorAll('[data-model]');
  function setModel(m, keep) {
    model = m;
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-model') === m)); });
    $('l02-note-model').textContent = PL.t(m === 'thomson' ? 'l02.simNoteT' : 'l02.simNoteR');
    $('l02-note-stream').textContent = PL.t(m === 'thomson' ? 'l02.streamNoteT' : 'l02.streamNoteR');
    if (window.L02Stream) window.L02Stream.setModel(m);
    if (!keep) resetFoil();
    oneUpdate();
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { setModel(b.getAttribute('data-model')); }); });

  /* =========================================================
     A. THE FOIL
     ========================================================= */
  var A = setup($('l02-foil')), gun = CH.foil();
  var tot = 0, bins = [0, 0, 0, 0, 0], marks = [], tracks = [], glow = 0, raf = 0;
  var MAXMARK = 500;

  function geo() {
    var W = A.W, H = A.H, fx = W * 0.5, fy = H * 0.5;
    var R = Math.min(fx - 34, H * 0.42);
    return { fx: fx, fy: fy, R: R, sx: fx - R * 0.82 };   // the source sits inside the vacuum chamber
  }

  function resetFoil() {
    tot = 0; bins = [0, 0, 0, 0, 0]; marks = []; tracks = []; glow = 0;
    hud(); drawFoil();
  }

  function fire(n) {
    var r = gun.fire(n, model, 60), now = performance.now();
    tot += n; for (var i = 0; i < 5; i++) bins[i] += r.bins[i];
    glow = Math.min(1, glow + 0.25);
    // every large-angle alpha leaves a mark; small ones only a sample
    var list = r.sample.slice().sort(function (a, b) { return b - a; });
    list.forEach(function (th, k) {
      if (th < 3 * D2R && k > 40) return;
      var side = Math.random() < 0.5 ? -1 : 1;
      if (marks.length >= MAXMARK) { // drop the oldest small one first
        for (var j = 0; j < marks.length; j++) if (marks[j].th < 90 * D2R) { marks.splice(j, 1); break; }
        if (marks.length >= MAXMARK) return;
      }
      var delay = REDUCE ? 0 : Math.random() * 700;
      marks.push({ th: th, s: side, t: now + delay + 600 });
      if (!REDUCE && tracks.length < 70 && (th > 10 * D2R || Math.random() < 0.5)) tracks.push({ th: th, s: side, t0: now + delay });
    });
    hud(); loop();
  }

  function hud() {
    $('l02-tot').textContent = fmtInt(tot);
    var back = bins[4];
    $('l02-back').textContent = fmtInt(back);
    $('l02-ratio').textContent = back ? PL.t('l02.oneIn', { n: fmtInt(tot / back) }) : '—';
    var mx = Math.max(1, tot), lab = ['0–1°', '1–10°', '10–30°', '30–90°', '90–180°'];
    var host = $('l02-bars'); host.innerHTML = '';
    bins.forEach(function (c, i) {
      var row = PL.el('div', 'l02-bar' + (i === 4 ? ' is-back' : ''));
      row.appendChild(PL.el('span', 'l02-bar-l ltr', lab[i]));
      var tr = PL.el('span', 'l02-bar-t'), fill = PL.el('span', 'l02-bar-f');
      fill.style.width = (c ? Math.max(2, 100 * Math.log10(c + 1) / Math.log10(mx + 1)) : 0) + '%';
      tr.appendChild(fill); row.appendChild(tr);
      row.appendChild(PL.el('span', 'l02-bar-n ltr', Math.round(c).toLocaleString('en-US')));
      host.appendChild(row);
    });
  }

  function drawFoil() {
    A.fit(); var g = A.g, W = A.W, H = A.H, p = geo(), now = performance.now();
    g.fillStyle = C['sim-panel']; g.fillRect(0, 0, W, H);
    // the screen: a ring around the foil, with angle ticks
    g.strokeStyle = C['sim-grid']; g.lineWidth = 1.2;
    g.beginPath(); g.arc(p.fx, p.fy, p.R, 0, 2 * Math.PI); g.stroke();
    g.font = '12px ' + C.font; g.fillStyle = C['sim-muted']; g.textAlign = 'center'; g.textBaseline = 'middle';
    [0, 30, 60, 90, 120, 150].forEach(function (a) {
      [-1, 1].forEach(function (s) {
        if (a === 0 && s < 0) return;
        var c = Math.cos(a * D2R), sn = Math.sin(a * D2R) * s;
        g.beginPath(); g.moveTo(p.fx + c * (p.R - 5), p.fy - sn * (p.R - 5)); g.lineTo(p.fx + c * (p.R + 5), p.fy - sn * (p.R + 5)); g.stroke();
        if (s > 0) g.fillText(a + '°', p.fx + c * (p.R - 20), p.fy - sn * (p.R - 20));
      });
    });
    g.fillText('180°', p.fx - p.R + 22, p.fy - 26);
    // the back half (more than 90°) shaded a little
    g.fillStyle = rgba(C['sim-yellow'], 0.04);
    g.beginPath(); g.moveTo(p.fx, p.fy - p.R); g.arc(p.fx, p.fy, p.R, -Math.PI / 2, Math.PI / 2, true); g.closePath(); g.fill();
    // source (lead box) and beam
    g.fillStyle = C['sim-dead']; g.fillRect(p.sx - 6, p.fy - 16, 26, 32);
    g.strokeStyle = C['sim-grid']; g.strokeRect(p.sx - 6, p.fy - 16, 26, 32);
    g.fillStyle = C['sim-yellow']; g.beginPath(); g.arc(p.sx + 6, p.fy, 3, 0, 7); g.fill();
    g.strokeStyle = rgba(C['sim-blue'], 0.35); g.lineWidth = 3;
    g.beginPath(); g.moveTo(p.sx + 20, p.fy); g.lineTo(p.fx, p.fy); g.stroke();
    // the gold foil
    g.fillStyle = C.warm; g.fillRect(p.fx - 1.5, p.fy - p.R * 0.35, 3, p.R * 0.7);
    // straight-through glow at 0°
    var gl = Math.min(1, (tot ? 0.35 + 0.1 * Math.log10(tot + 1) : 0) + glow * 0.4);
    if (gl > 0) {
      var gx = p.fx + p.R, gr = g.createRadialGradient(gx, p.fy, 0, gx, p.fy, 26);
      gr.addColorStop(0, rgba(C['sim-yellow'], gl)); gr.addColorStop(1, rgba(C['sim-yellow'], 0));
      g.fillStyle = gr; g.beginPath(); g.arc(gx, p.fy, 26, 0, 7); g.fill();
    }
    // tracks in flight
    var busy = false;
    tracks = tracks.filter(function (t) {
      var u = (now - t.t0) / 900; if (u < 0) { busy = true; return true; } if (u > 1.25) return false;
      busy = true;
      var a = Math.min(1, u * 2), b = Math.max(0, Math.min(1, (u - 0.5) * 2));
      g.strokeStyle = rgba(C['sim-yellow'], 0.55 * (1.25 - u)); g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(p.sx + 20, p.fy); g.lineTo(p.sx + 20 + (p.fx - p.sx - 20) * a, p.fy);
      if (b > 0) g.lineTo(p.fx + Math.cos(t.th) * p.R * b, p.fy - Math.sin(t.th) * t.s * p.R * b);
      g.stroke();
      return true;
    });
    // flashes on the screen
    marks.forEach(function (m) {
      if (now < m.t) { busy = true; return; }
      var age = (now - m.t) / 1000, backm = m.th > 90 * D2R;
      var x = p.fx + Math.cos(m.th) * p.R, y = p.fy - Math.sin(m.th) * m.s * p.R;
      var a = backm ? 1 : Math.max(0.25, 1 - age / 4);
      if (age < 0.4) busy = true;
      g.fillStyle = rgba(backm ? C['sim-yellow'] : C['sim-blue'], a);
      g.beginPath(); g.arc(x, y, backm ? 4.5 : 2.4, 0, 7); g.fill();
      if (backm) { g.strokeStyle = rgba(C['sim-yellow'], 0.5); g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); }
    });
    if (glow > 0) { glow = Math.max(0, glow - 0.01); busy = true; }
    // labels
    g.textAlign = 'center'; g.fillStyle = C['sim-muted']; g.font = '12px ' + C.font;
    g.fillText(PL.t('l02.lbSource'), p.sx + 7, p.fy + 30);
    g.textAlign = 'center'; g.fillText(PL.t('l02.lbFoil'), p.fx, p.fy + p.R * 0.35 + 14);
    return busy;
  }
  function loop() {
    if (raf) return;
    (function step() { raf = 0; if (drawFoil()) raf = requestAnimationFrame(step); })();
  }

  document.querySelectorAll('[data-fire]').forEach(function (b) {
    b.addEventListener('click', function () { fire(+b.getAttribute('data-fire')); });
  });
  $('l02-reset').addEventListener('click', resetFoil);

  /* =========================================================
     B. ONE NUCLEUS (or one Thomson atom)
     ========================================================= */
  var B = setup($('l02-one')), sb = $('l02-b'), sk = $('l02-k');

  function oneUpdate() {
    var K = +sk.value, d = CH.d(K), th, txt;
    if (model === 'thomson') {
      var R = CH.AU.R_ATOM, b = +sb.value / 100 * R;
      th = CH.thomson(b, d, R);
      $('l02-bv').textContent = PL.iso((b / 1e6).toFixed(3) + ' nm');
      $('l02-th').textContent = PL.iso((th / D2R).toPrecision(2) + '°');
      $('l02-rm').textContent = '—';
    } else {
      var bf = +sb.value * 1.2;                           // 0 … 120 fm
      th = CH.theta(bf, d);
      $('l02-bv').textContent = PL.iso(bf.toFixed(1) + ' fm');
      $('l02-th').textContent = PL.iso((th / D2R).toFixed(1) + '°');
      $('l02-rm').textContent = PL.iso(CH.rmin(bf, d).toFixed(1) + ' fm');
    }
    $('l02-kv').textContent = PL.iso(K.toFixed(2) + ' MeV');
    $('l02-d').textContent = PL.iso(d.toFixed(1) + ' fm');
    $('l02-blab').textContent = PL.t(model === 'thomson' ? 'l02.bLabT' : 'l02.bLabR');
    drawOne();
  }

  function drawOne() {
    B.fit(); var g = B.g, W = B.W, H = B.H, K = +sk.value, d = CH.d(K);
    g.fillStyle = C['sim-panel']; g.fillRect(0, 0, W, H);
    var cx = W * 0.55, cy = H * 0.62;
    g.font = '12px ' + C.font; g.textBaseline = 'middle';
    if (model === 'thomson') {
      var R = CH.AU.R_ATOM, s = Math.min(W * 0.33, H * 0.42) / R, b = +sb.value / 100 * R;
      // the pudding: positive charge spread through the whole atom, electrons as raisins
      var gr = g.createRadialGradient(cx - R * s * 0.3, cy - R * s * 0.3, R * s * 0.1, cx, cy, R * s);
      gr.addColorStop(0, rgba(C.warm, 0.55)); gr.addColorStop(1, rgba(C.warm, 0.22));
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R * s, 0, 7); g.fill();
      g.fillStyle = C['sim-blue'];
      for (var i = 0; i < 26; i++) {
        var a = i * 2.39996, rr = Math.sqrt((i + 0.5) / 26) * R * s * 0.9;
        g.beginPath(); g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.2, 0, 7); g.fill();
      }
      // the path: straight to the eye. Dashed: the same turn made 1000× bigger
      var th = CH.thomson(b, d, R), y = cy - b * s;
      g.strokeStyle = C['sim-yellow']; g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y - Math.tan(th) * (W - cx)); g.stroke();
      g.setLineDash([5, 5]); g.strokeStyle = rgba(C['sim-yellow'], 0.5); g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(cx, y); g.lineTo(W, y - Math.tan(Math.min(th * 1000, 1.2)) * (W - cx)); g.stroke();
      g.setLineDash([]);
      g.fillStyle = C['sim-muted']; g.textAlign = 'center';
      g.fillText(PL.t('l02.lbAtom'), cx, cy + R * s + 16);
      g.textAlign = 'right'; g.fillText(PL.t('l02.lbX1000'), W - 8, Math.max(14, y - Math.tan(Math.min(th * 1000, 1.2)) * (W - cx) - 10));
      scaleBar(g, W, H, s * 1e5, '0.1 nm');
      return;
    }
    // Rutherford: drawn to scale in fm, the nucleus included
    var L = 150, sc = Math.min(W / (2.2 * L), H / (1.6 * L)), bf = +sb.value * 1.2;
    // dashed circle of radius d: a head-on alpha of this energy stops there and turns back
    g.setLineDash([4, 5]); g.strokeStyle = C['sim-grid']; g.lineWidth = 1;
    g.beginPath(); g.arc(cx, cy, d * sc, 0, 7); g.stroke(); g.setLineDash([]);
    // a family of faint paths, then the chosen one
    [6, 12, 24, 48, 96].forEach(function (bb) { path(g, CH.path(bb, d, L * 1.6), cx, cy, sc, rgba(C['sim-blue'], 0.28), 1); });
    path(g, CH.path(bf, d, L * 1.6), cx, cy, sc, C['sim-yellow'], 2.2);
    // the nucleus, to scale
    var rn = Math.max(2, CH.AU.R_NUC * sc), ng = g.createRadialGradient(cx - rn * 0.3, cy - rn * 0.3, 0, cx, cy, rn);
    ng.addColorStop(0, '#fff'); ng.addColorStop(0.35, C.warm); ng.addColorStop(1, rgba(C.warm, 0.6));
    g.fillStyle = ng; g.beginPath(); g.arc(cx, cy, rn, 0, 7); g.fill();
    // b marker on the left
    var yb = cy - bf * sc, x0 = 14;
    g.strokeStyle = C['sim-muted']; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x0, cy); g.lineTo(cx, cy); g.stroke();
    g.beginPath(); g.moveTo(x0 + 10, cy); g.lineTo(x0 + 10, yb); g.stroke();
    g.fillStyle = C['sim-muted']; g.textAlign = 'left'; g.fillText('b', x0 + 14, (cy + yb) / 2);
    g.textAlign = 'center'; g.fillText(PL.t('l02.lbNuc'), cx, cy + Math.max(rn, d * sc) + 14);
    scaleBar(g, W, H, sc * 50, '50 fm');
  }
  function path(g, pts, cx, cy, s, col, w) {
    g.strokeStyle = col; g.lineWidth = w; g.beginPath();
    pts.forEach(function (p, i) { var x = cx + p.x * s, y = cy - p.y * s; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.stroke();
  }
  function scaleBar(g, W, H, px, label) {
    var x = W - 16 - px, y = H - 16;
    g.strokeStyle = C['sim-text']; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y); g.lineTo(x + px, y); g.lineTo(x + px, y - 4); g.stroke();
    g.fillStyle = C['sim-text']; g.textAlign = 'center'; g.fillText(label, x + px / 2, y - 12);
  }

  sb.addEventListener('input', oneUpdate);
  sk.addEventListener('input', oneUpdate);

  /* ---------- redraw on resize, theme and language ---------- */
  var rt = 0;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { drawFoil(); drawOne(); }, 120); });
  document.addEventListener('themechange', function () { readColours(); drawFoil(); drawOne(); });
  document.addEventListener('langchange', function () { setTimeout(function () { setModel(model, true); hud(); drawFoil(); }, 0); });

  setModel('thomson');
  // for the page script: how many fired and bounced back (used in the advanced part)
  window.L02Sim = { counts: function () { return { tot: tot, back: bins[4] }; } };
})();
