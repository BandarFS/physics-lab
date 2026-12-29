/* ============================================================
   Physics Lab: the glass look (D51), one file for the whole site.
   CSS section 17 in css/site.css makes the glass. This file adds:
   1. The moving light: the shine on each glass edge follows the finger,
      the mouse, or the scrolling (CSS variables --hx, --hy, --la).
      It only works while something moves, then rests (saves battery).
   2. Light bending at the edges, in Chrome and Edge only (not Safari):
      an SVG "displacement map" (خريطة إزاحة) for each glass element.
   3. A guard for slow devices: on the first visit, if the page cannot
      keep about 30 frames a second, it switches to «بسيط» by itself
      and remembers it. The student can switch back in the picker.
   Nothing runs in «بسيط». Load it after theme.js on every page.
   ============================================================ */
(function () {
  'use strict';
  var root = document.documentElement;
  var PICK = '.topbar nav, .lang-btn, .theme-pick, .btn-primary, .btn-ghost, .card, .nuc-item';
  // how deep the bending reaches from the edge, in px (Chrome/Edge only)
  var LENS = [['.topbar nav', 16], ['.card', 22], ['.btn-primary', 14], ['.btn-ghost', 14]];
  var ua = navigator.userAgent;
  var blink = /Chrome\/|Edg\//.test(ua) && !/CriOS|EdgiOS|FxiOS|Firefox/.test(ua) && 'ResizeObserver' in window;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover = window.matchMedia && matchMedia('(hover: hover)').matches;
  function on() { return root.getAttribute('data-glass') === 'glass'; }

  /* ---------- 1. the moving light ---------- */
  var els = [], lx = innerWidth * 0.3, ly = -120, tx = lx, ty = ly, lastPtr = -1e9, busy = false, prev = 0;
  var CATCH = 200 / 3;   // ms: the light covers 95% of the way to the mouse in 0.2 s (Bandar's choice), the same on every screen
  function target(now) {
    if (now - lastPtr < 1600 || (hover && lastPtr > 0)) return;
    var s = (window.scrollY || 0) / 700;   // while scrolling, the light glides across the page
    tx = innerWidth * (0.5 + 0.42 * Math.sin(s)); ty = -160 + 60 * Math.cos(s * 1.3);
  }
  function shade() {
    for (var i = 0; i < els.length; i++) {
      var el = els[i], r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50 || !r.width) continue;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      el.style.setProperty('--hx', ((lx - r.left) / r.width * 100).toFixed(1) + '%');
      el.style.setProperty('--hy', Math.max(-40, Math.min(140, (ly - r.top) / r.height * 100)).toFixed(1) + '%');
      el.style.setProperty('--la', (Math.atan2(cx - lx, -(cy - ly)) * 180 / Math.PI).toFixed(0) + 'deg');
    }
  }
  function frame(now) {
    target(now);
    var dt = prev ? Math.min(now - prev, 100) : 16.7; prev = now;   // time since the last frame
    var k = reduce ? 1 : 1 - Math.exp(-dt / CATCH), nx = lx + (tx - lx) * k, ny = ly + (ty - ly) * k;
    var moving = Math.abs(nx - lx) > 0.3 || Math.abs(ny - ly) > 0.3;
    lx = nx; ly = ny; shade();
    if (moving) requestAnimationFrame(frame); else busy = false;
  }
  function wake() { if (!busy && on()) { busy = true; prev = 0; requestAnimationFrame(frame); } }
  function pointer(x, y) { tx = x; ty = y; lastPtr = performance.now(); wake(); }
  addEventListener('pointermove', function (e) { pointer(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) pointer(t.clientX, t.clientY); }, { passive: true });
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);

  /* ---------- 2. light bending at the edges (Chrome and Edge only) ---------- */
  var defs = null, n = 0, ro = null;
  // inside distance to the edge of a rounded rectangle, and the outward direction
  function edge(px, py, w, h, r) {
    var qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r), d, nx, ny;
    if (qx > 0 && qy > 0) { var l = Math.hypot(qx, qy); d = r - l; nx = qx / l; ny = qy / l; }
    else if (qx > qy) { d = r - qx; nx = 1; ny = 0; } else { d = r - qy; nx = 0; ny = 1; }
    return [d, nx * (px < 0 ? -1 : 1), ny * (py < 0 ? -1 : 1)];
  }
  // red = sideways shift, green = up/down shift, 128 = no shift; strongest at the rim
  function map(w, h, r, band) {
    var k = 2, W = Math.max(2, Math.round(w / k)), H = Math.max(2, Math.round(h / k));
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), im = x.createImageData(W, H);
    for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
      var e = edge((i + 0.5) * k - w / 2, (j + 0.5) * k - h / 2, w, h, r), m = 0;
      if (e[0] < band) { var t = 1 - Math.max(0, e[0]) / band; m = t * t * t * (t * (6 * t - 15) + 10); }
      var o = (j * W + i) * 4;
      im.data[o] = 128 - e[1] * m * 127; im.data[o + 1] = 128 - e[2] * m * 127; im.data[o + 2] = 128; im.data[o + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return c.toDataURL();
  }
  function bend(el) {
    if (!on()) { el.style.backdropFilter = ''; return; }
    var r = el.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
    if (w < 4 || h < 4) return;
    var rad = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2);
    var band = el._lensBand, key = w + 'x' + h + 'x' + rad;
    if (el._lensKey !== key) {
      var id = 'pl-lens-' + (++n), S = Math.min(band * 2, h * 0.8);
      // three colours bent by slightly different amounts: a thin rainbow fringe, like real glass
      var ch = function (c, s, res) {
        return '<feDisplacementMap in="b" in2="m" scale="' + s + '" xChannelSelector="R" yChannelSelector="G" result="d' + c + '"/>' +
          '<feColorMatrix in="d' + c + '" type="matrix" values="' + (c === 'r' ? '1 0 0 0 0' : '0 0 0 0 0') + ' ' + (c === 'g' ? '0 1 0 0 0' : '0 0 0 0 0') + ' ' + (c === 'bl' ? '0 0 1 0 0' : '0 0 0 0 0') + ' 0 0 0 1 0" result="' + res + '"/>';
      };
      var f = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
      f.setAttribute('id', id); f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', w); f.setAttribute('height', h);
      f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB');
      f.innerHTML = '<feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="b"/>' +
        '<feImage href="' + map(w, h, rad, band) + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="none" result="m"/>' +
        ch('r', S * 1.1, 'R') + ch('g', S, 'G') + ch('bl', S * 0.9, 'B') +
        '<feBlend in="R" in2="G" mode="screen" result="RG"/><feBlend in="RG" in2="B" mode="screen"/>';
      if (el._lensFilter) el._lensFilter.remove();
      defs.appendChild(f); el._lensFilter = f; el._lensKey = key;
      el._lensCss = 'url(#' + id + ') blur(' + (el.matches('.topbar nav') ? 7 : 3) + 'px) saturate(170%)';
    }
    el.style.backdropFilter = el._lensCss;
  }
  function lenses() {
    if (!blink || !defs) return;
    LENS.forEach(function (L) { document.querySelectorAll(L[0]).forEach(function (el) { if (!el._lensBand) { el._lensBand = L[1]; ro.observe(el); } bend(el); }); });
  }

  /* ---------- 3. a slow device switches itself to «بسيط» (first visit only) ---------- */
  function guard() {
    var chosen = null;
    try { chosen = localStorage.getItem('physicslab.glass'); } catch (e) { return; }
    if (chosen || !on() || !window.PL_theme) return;
    setTimeout(function () {
      if (document.hidden) return;
      var frames = 0, t0 = performance.now();
      (function count(now) {
        frames++;
        if (now - t0 < 2000) { requestAnimationFrame(count); return; }
        var fps = frames * 1000 / (now - t0);
        if (fps < 32 && !document.hidden && on()) window.PL_theme.setGlass('basic', true);
      })(t0);
    }, 1500);
  }

  function start() {
    els = Array.prototype.slice.call(document.querySelectorAll(PICK));
    if (blink) {
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
      svg.style.position = 'absolute';
      defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      svg.appendChild(defs); document.body.appendChild(svg);
      var t;
      ro = new ResizeObserver(function () { clearTimeout(t); t = setTimeout(lenses, 150); });
    }
    var redo = function () { requestAnimationFrame(function () { lenses(); wake(); }); };
    document.addEventListener('glasschange', redo);
    document.addEventListener('langchange', redo);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redo); else redo();
    wake();
    if (document.readyState === 'complete') guard(); else addEventListener('load', guard);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
