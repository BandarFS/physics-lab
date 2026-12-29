/* ============================================================
   05.1.03 Lesson 03: the mass spectrometer.
   Ion source → velocity selector (E and B₁, v = E/B₁) → field B₂ out of the page,
   where a positive ion turns down in half a circle → detector that reads 2r.
   Drawn to scale: the half circles and the detector use the same pixels per cm.
     var m = L03.Spectro(host, { onShot: fn });
     m.shot()    the field B₂ of the last shot with both spots on the detector, or 0
     m.names(true)  writes Cl-35 and Cl-37 beside the spots
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, L = window.L03, KEY = 'physicslab.l03.shot', LOW = 28, TOP = 50;
  function on(d) { return d >= LOW && d <= TOP; }

  L.Spectro = function (host, o) {
    var B = .15, shot = 0, p = 0, stop = null, state = 'idle', names = false;     // state: idle, fly, done
    try { var s = +localStorage.getItem(KEY); if (s) { B = shot = s; p = 1; state = 'done'; } } catch (e) {}
    host.classList.add('cnt', 'ff', 'l03-box');
    var stage = PL.el('div', 'l03-stage'), bar = PL.el('div', 'l03-knob'), lab = PL.el('label', 'l03-read ltr'), inp = PL.el('input', 'gg-slider l03-slider'), go = PL.el('button', 'btn btn-primary pl-btn'), say = PL.el('p', 'cnt-status l03-say');
    inp.type = 'range'; inp.min = .06; inp.max = .16; inp.step = .01; inp.value = B; inp.dir = 'ltr'; inp.id = 'l03b2'; lab.htmlFor = 'l03b2'; go.type = 'button'; say.setAttribute('aria-live', 'polite');
    [lab, inp, go].forEach(function (e) { bar.appendChild(e); }); host.appendChild(stage); host.appendChild(bar); host.appendChild(say);

    // the ions of one shot: 24 of them, three light ones for each heavy one (75.8 % and 24.2 %)
    var IONS = []; for (var i = 0; i < 24; i++) IONS.push(i % 4 === 2 ? 1 : 0);
    var moving = null, G = {};

    var pic = L.Pic(stage, 'l03.f3Aria', function (W, add) {
      var small = W < 560, k = Math.min(8.2, (W - (small ? 14 : 40)) / (small ? 68 : 92)), top = small ? 74 : 84, H = top + 53 * k + 16;
      var ex = W - (small ? 27.5 : 29) * k - (small ? 6 : 14), box = W - ex - (small ? 6 : 14), srcW = Math.min(110, ex * .24), x0 = small ? 4 : 18, sx = x0 + srcW + 16, sw = ex - 26 - sx - (small ? 4 : 26);
      var gap = small ? 15 : 22, i, j;
      G = { k: k, ex: ex, ey: top, x0: x0 + srcW };
      // the field B₂, out of the page
      add('rect', { x: ex, y: top - 34, width: box, height: H - top + 24, rx: 12, 'class': 'l03-field' });
      for (i = 0; i * 34 + 18 < box; i++) for (j = 0; j * 34 + 18 < H - top + 24; j++) add('circle', { cx: ex + 18 + i * 34, cy: top - 16 + j * 34, r: 2, 'class': 'l03-dot' });
      word(ex + box / 2, top - 46, small ? 'B₂' : PL.t('l03.pB2'));
      // the source
      add('rect', { x: x0, y: top - 26, width: srcW, height: 52, rx: 10, 'class': 'l03-metal' }); add('rect', { x: x0 + srcW, y: top - 6, width: 9, height: 12, 'class': 'l03-metal' });
      word(Math.max(x0 + srcW / 2, small ? 38 : 0), top + 46, PL.t('l03.pSrc'));
      // the velocity selector: two plates, B₁ into the page
      add('rect', { x: sx, y: top - gap - 8, width: sw, height: 8, rx: 3, 'class': 'l03-plus' }); add('rect', { x: sx, y: top + gap, width: sw, height: 8, rx: 3, 'class': 'l03-minus' });
      word(sx + 12, top - gap - 14, '+'); word(sx + 12, top + gap + 22, '−');
      for (i = 0; i < Math.floor(sw / 30); i++) { var qx = sx + 15 + i * 30; [-1, 1].forEach(function (s) { var qy = top + s * gap * .56; add('path', { d: 'M' + (qx - 3) + ' ' + (qy - 3) + 'l6 6m0 -6l-6 6', 'class': 'l03-cross' }); }); }
      word(sx + sw / 2 + (small ? 8 : 0), top + gap + (small ? 40 : 28), PL.t('l03.pSel'));
      // the wall with its slit, and the detector with its ruler
      add('path', { d: 'M' + (ex - 7) + ' ' + (top - 34) + 'V' + (top - 6) + 'M' + (ex - 7) + ' ' + (top + 6) + 'V' + (top + LOW * k - 4), 'class': 'l03-wall' });
      add('rect', { x: ex - 13, y: top + LOW * k, width: 12, height: (TOP - LOW) * k, rx: 2, 'class': 'l03-det' });
      for (i = LOW; i <= TOP; i++) { var y = top + i * k, five = i % 5 === 0; add('line', { x1: ex - 13, x2: ex - (five ? 23 : 18), y1: y, y2: y, 'class': 'l03-tick' }); if (five) add('text', { x: ex - 27, y: y + 4, 'class': 'l03-t is-tick is-end' }, i + ' cm'); }
      word(ex - 16, top + LOW * k - 12, PL.t('l03.pDet'), ' is-end is-strong');
      // the two equal forces on an ion in the selector, enlarged in the empty corner
      if (!small) {
        var zx = sx + sw * .24, zy = top + 19 * k, zr = 8 * k, up = zr * .72;
        add('path', { d: 'M' + zx + ' ' + (top + 5) + 'V' + (zy - zr), 'class': 'l03-lead' });
        add('circle', { cx: zx, cy: zy, r: zr, 'class': 'l03-zoom' });
        [[-1, 'qvB₁'], [1, 'qE']].forEach(function (f) {
          var tip = zy + f[0] * up; add('path', { d: 'M' + zx + ' ' + zy + 'V' + tip + 'm-6 ' + -f[0] * 9 + 'l6 ' + f[0] * 9 + 'l6 ' + -f[0] * 9, 'class': 'l03-force' });
          add('text', { x: zx + 12, y: zy + f[0] * up * .72 + 5, 'class': 'l03-t is-strong is-start' }, f[1]);
        });
        add('circle', { cx: zx, cy: zy, r: 9, 'class': 'l03-ion is-a' });
        word(zx, zy + zr + 22, PL.t('l03.pZoom'));
      }
      // the beam and the two half circles
      if (state !== 'idle') {
        add('line', { x1: G.x0 + 9, x2: ex, y1: top, y2: top, 'class': 'l03-path is-a' });
        var clip = add('clipPath', { id: 'l03clip' }); add('rect', { x: ex, y: top - 34, width: box, height: H - top + 24, rx: 12 }, null, clip);
        if (state === 'done') {
          var tag = [];
          [1, 0].forEach(function (c) {
            var d = L.diam(L.CL[c].m, shotB()), R = d * k / 2;
            add('path', { d: 'M' + ex + ' ' + top + 'A' + R + ' ' + R + ' 0 0 1 ' + ex + ' ' + (top + 2 * R), 'clip-path': 'url(#l03clip)', 'class': 'l03-path ' + (c ? 'is-b' : 'is-a') });
            if (on(d)) { add('circle', { cx: ex - 7, cy: top + d * k, r: c ? 4.5 : 7, 'class': 'l03-spot ' + (c ? 'is-b' : 'is-a') }); tag[c] = d; }
          });
          tag.forEach(function (d, c) { add('text', { x: ex - 74, y: top + d * k + 4 + (tag.length === 2 && tag[0] ? (c ? 9 : -7) : 0), 'class': 'l03-t is-strong is-end ' + (c ? 'is-b' : 'is-a') }, (names ? 'Cl-' + L.CL[c].A + ': ' : '') + '2r = ' + d.toFixed(1) + ' cm'); });
        }
      }
      moving = state === 'fly' ? IONS.map(function (c) { return add('circle', { r: c ? 4.5 : 4, 'class': 'l03-ion ' + (c ? 'is-b' : 'is-a') }); }) : null;
      if (moving) fly();
      return H;
      function word(x, y, t, cls) { return add('text', { x: x, y: y, 'class': 'l03-t' + (cls || '') }, t); }
    });
    function shotB() { return B; }
    // place every ion on its way: straight through the selector, then along its half circle. The same speed for all.
    function fly() {
      var s0 = G.ex - G.x0, far = s0 + Math.PI * 30 * G.k, gapS = far * .055, all = far + gapS * IONS.length, s = p * all;
      IONS.forEach(function (c, n) {
        var q = s - n * gapS, e = moving[n], R = L.diam(L.CL[c].m, B) * G.k / 2, x, y;
        if (q < 0) { e.setAttribute('opacity', 0); return; }
        if (q < s0) { x = G.x0 + q; y = G.ey; }
        else { var a = Math.min(Math.PI, (q - s0) / R); x = G.ex + R * Math.sin(a) - (a === Math.PI ? 7 : 0); y = G.ey + R * (1 - Math.cos(a)); }
        var out = y > G.ey + 53 * G.k; e.setAttribute('opacity', out ? 0 : 1); e.setAttribute('cx', x); e.setAttribute('cy', y);
      });
    }
    function fire() {
      if (stop) stop();
      state = 'fly'; p = 0; go.disabled = inp.disabled = true; pic.render(); words();
      stop = L.run(3400, function (q) { p = q; if (moving) fly(); }, function () {
        state = 'done'; go.disabled = inp.disabled = false; shot = both() ? B : 0;
        try { if (shot) localStorage.setItem(KEY, shot); else localStorage.removeItem(KEY); } catch (e) {}
        pic.render(); words(); if (o.onShot) o.onShot();
      });
    }
    function both() { return on(L.diam(L.CL[0].m, B)) && on(L.diam(L.CL[1].m, B)); }
    function words() {
      lab.textContent = 'B₂ = ' + B.toFixed(2) + ' T'; go.textContent = PL.t('l03.fire');
      var d0 = L.diam(L.CL[0].m, B), d1 = L.diam(L.CL[1].m, B), key = state !== 'done' ? '' : both() ? 'l03.shBoth' : d0 < LOW && d1 < LOW ? 'l03.shStrong' : d0 > TOP && d1 > TOP ? 'l03.shWeak' : 'l03.shOne';
      say.textContent = key ? PL.t(key) : ''; say.classList.toggle('is-ok', key === 'l03.shBoth');
    }
    inp.addEventListener('input', function () {
      B = +inp.value; if (state === 'done') { state = 'idle'; shot = 0; try { localStorage.removeItem(KEY); } catch (e) {} pic.render(); if (o.onShot) o.onShot(); } words();
    });
    go.addEventListener('click', fire);
    document.addEventListener('langchange', words); words();
    return { shot: function () { return shot; }, names: function (yes) { if (yes !== names) { names = yes; pic.render(); } } };
  };
})();
