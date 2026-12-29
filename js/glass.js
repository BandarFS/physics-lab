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
  var BIG = '.topbar nav, .card, .nuc-item';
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
  // Large pieces (cards, rows, the top bar) carry their light on two thin layers of their own, moved only with
  // "transform". So the graphics chip slides a finished picture, and the browser does not paint the card again.
  function layers(el) {
    var g = el._glass;
    if (g && g.rim.parentNode === el) return g;
    if (!g) {
      g = el._glass = {};
      ['rim', 'light'].forEach(function (k) {
        var box = document.createElement('span');
        box.className = 'gl-' + k; box.setAttribute('aria-hidden', 'true'); box.appendChild(document.createElement('i'));
        g[k] = box;
      });
    }
    el.appendChild(g.rim); el.appendChild(g.light); el.classList.add('gl-live');
    return g;
  }
  function shade() {
    var list = [], i;
    for (i = 0; i < els.length; i++) {       // first read every position, then write (faster than mixing them)
      var r = els[i].getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50 || !r.width) continue;
      list.push([els[i], r]);
    }
    for (i = 0; i < list.length; i++) {
      var el = list[i][0], b = list[i][1], w = b.width, h = b.height;
      var a = Math.atan2(b.left + w / 2 - lx, -(b.top + h / 2 - ly));   // direction of the light
      var y = Math.max(-0.4 * h, Math.min(1.4 * h, ly - b.top));
      if (el.matches(BIG)) {
        var g = layers(el), side = Math.ceil(Math.hypot(w, h));
        if (g.side !== side) { g.side = side; g.rim.firstChild.style.cssText = 'width:' + side + 'px;height:' + side + 'px;margin:' + (-side / 2) + 'px'; }
        // the same gradient length that CSS uses for this angle
        var len = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a));
        g.rim.firstChild.style.transform = 'rotate(' + a.toFixed(3) + 'rad) scaleY(' + (len / side).toFixed(4) + ')';
        g.light.firstChild.style.transform = 'translate3d(' + (lx - b.left).toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      } else {
        el.style.setProperty('--hx', ((lx - b.left) / w * 100).toFixed(1) + '%');
        el.style.setProperty('--hy', (y / h * 100).toFixed(1) + '%');
        el.style.setProperty('--la', (a * 180 / Math.PI).toFixed(0) + 'deg');
      }
    }
  }
  function frame(now) {
    target(now);
    var dt = prev ? Math.min(now - prev, 100) : 16.7; prev = now;   // time since the last frame
    var k = reduce ? 1 : 1 - Math.exp(-dt / CATCH), nx = lx + (tx - lx) * k, ny = ly + (ty - ly) * k;
    var moving = Math.abs(nx - lx) > 0.3 || Math.abs(ny - ly) > 0.3;
    lx = nx; ly = ny; shade();
    if (moving) requestAnimationFrame(frame); else { busy = false; root.classList.remove('gl-moving'); }
  }
  function wake() { if (!busy && on()) { busy = true; prev = 0; root.classList.add('gl-moving'); requestAnimationFrame(frame); } }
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
