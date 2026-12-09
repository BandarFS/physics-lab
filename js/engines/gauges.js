/* ============================================================
   Physics Lab: the GAUGES PANEL (03.3.1): a virtual vernier caliper
   and a virtual micrometer screw gauge, drawn on a canvas.
   The student READS the scale and types the reading; the panel checks it,
   explains it after two wrong tries, and passes correct readings to the lab.

   How a lab uses it:
     var vern = PL.GaugePanel(document.getElementById('vern'), {
       type: 'vernier',                 // or 'micrometer'
       zero: 0.04,                      // zero error in mm (a systematic error)
       targets: [ { key: 'zero', label: 'gg.tZero' },
                  { key: 'L', label: 'lab01.tL', max: 5 }, { key: 'D', label: 'lab01.tD', max: 3 } ],   // max: readings wanted
       size: function (key, pos) { … },  // true size in mm of this target at position pos (zero → 0)
       onReading: function (key, mm, pos) { … },  // a correct reading
       done: function (key) { … }        // optional: how many readings of key are already in the table
     });
     vern.reset()   // a new student ID: start again from place 1
   A "practice" target is always added: random sizes, nothing goes to the tables.
   Vernier: 0.02 mm (50 divisions over 49 mm). Micrometer: 0.01 mm (0.5 mm pitch, 50 divisions).
   Colours come from css/site.css (--c-sim-*) and follow the display mode.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  var SPEC = {
    vernier: { lc: 0.02, max: 150, dec: 2 },
    micrometer: { lc: 0.01, max: 25, dec: 2 }
  };

  PL.GaugePanel = function (host, o) {
    var S = SPEC[o.type], isV = o.type === 'vernier';
    var targets = o.targets.concat([{ key: 'practice', label: 'gg.tPractice' }]);
    var st = { key: targets[0].key, pos: {}, zoom: 0, v0: null, tries: 0, typed: '', msg: '', msgKind: '' };   // zoom 0: choose from the width
    var practice = null;   // { s } for the practice target

    host.innerHTML = '';
    host.classList.add('cnt', 'gg');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas');
    cv.setAttribute('role', 'img'); stage.appendChild(cv);
    var ctl = PL.el('div', 'cnt-controls');
    var status = PL.el('p', 'cnt-status'); status.setAttribute('aria-live', 'polite');
    host.appendChild(stage); host.appendChild(ctl); host.appendChild(status);

    function round(x) { return Math.round(x / S.lc) * S.lc; }
    function pos() {                       // the place being measured: after the readings already in the table
      if (!st.pos[st.key]) st.pos[st.key] = (o.done && st.key !== 'practice' ? o.done(st.key) || 0 : 0) + 1;
      return st.pos[st.key];
    }
    function target() { return targets.filter(function (x) { return x.key === st.key; })[0]; }
    function full() { var t = target(); return !!(t.max && pos() > t.max); }
    function trueSize() {
      if (st.key === 'practice') return practice.s;
      return st.key === 'zero' ? 0 : o.size(st.key, pos());
    }
    function zeroErr() { return st.key === 'practice' ? 0 : (o.zero || 0); }
    function reading() { return +round(trueSize() + zeroErr()).toFixed(S.dec); }
    function newPractice() {
      practice = { s: isV ? round(5 + Math.random() * 110) : round(0.5 + Math.random() * 23.5) };
    }
    newPractice();

    /* ---------- controls ---------- */
    var input;
    function group(labelKey) {
      var g = PL.el('div', 'cnt-group');
      g.appendChild(PL.el('span', 'cnt-label', PL.t(labelKey)));
      var row = PL.el('div', 'cnt-row'); g.appendChild(row); ctl.appendChild(g);
      return row;
    }
    function chip(text, on, fn) {
      var b = PL.el('button', 'pl-chip', text); b.type = 'button';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.addEventListener('click', fn); return b;
    }
    function button(cls, key, fn) {
      var b = PL.el('button', cls, PL.t(key)); b.type = 'button'; b.addEventListener('click', fn); return b;
    }
    function reset() { st.tries = 0; st.typed = ''; st.msg = ''; st.v0 = null; }
    function build() {
      ctl.innerHTML = '';
      var tg = group('gg.target');
      targets.forEach(function (t) {
        tg.appendChild(chip(PL.t(t.label), st.key === t.key, function () { st.key = t.key; reset(); build(); draw(); }));
      });
      if (isV) {
        var zg = group('gg.zoom'); zg.dir = 'ltr';
        [1, 2, 4, 8].forEach(function (z) {
          zg.appendChild(chip(PL.iso('×' + z), st.zoom === z, function () { st.zoom = z; st.v0 = null; build(); draw(); }));
        });
        var pr = PL.el('div', 'cnt-row gg-pan'); pr.dir = 'ltr'; zg.parentNode.appendChild(pr);   // the arrows on their own row
        var l = PL.el('button', 'cnt-step', '←'); l.type = 'button'; l.setAttribute('aria-label', PL.t('gg.panL'));
        var r = PL.el('button', 'cnt-step', '→'); r.type = 'button'; r.setAttribute('aria-label', PL.t('gg.panR'));
        l.addEventListener('click', function () { pan(-span() / 4); });
        r.addEventListener('click', function () { pan(span() / 4); });
        pr.appendChild(l); pr.appendChild(r);
        zg.parentNode.appendChild(PL.el('span', 'pl-hint gg-drag', PL.t('gg.dragHint')));
      }
      var act = PL.el('div', 'cnt-actions'); ctl.appendChild(act);
      var lab = PL.el('label', 'gg-read');
      lab.appendChild(PL.el('span', 'cnt-label', PL.t('gg.yourReading')));
      input = PL.el('input', 'cnt-v gg-input'); input.type = 'text'; input.inputMode = 'decimal'; input.dir = 'ltr';
      input.autocomplete = 'off'; input.value = st.typed;
      input.addEventListener('input', function () { st.typed = input.value; });
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
      lab.appendChild(input); lab.appendChild(PL.el('span', 'cnt-unit ltr', 'mm'));
      act.appendChild(lab);
      act.appendChild(button('btn btn-primary pl-btn', 'gg.check', check));
      if (st.key !== 'zero' && !full()) act.appendChild(button('btn btn-ghost pl-btn', st.key === 'practice' ? 'gg.another' : 'gg.newPos', next));
      status.textContent = st.msg; status.className = 'cnt-status' + (st.msgKind ? ' ' + st.msgKind : '');
      cv.setAttribute('aria-label', PL.t(isV ? 'gg.ariaV' : 'gg.ariaM'));
    }
    function say(text, kind) { st.msg = text; st.msgKind = kind || ''; status.textContent = text; status.className = 'cnt-status' + (kind ? ' ' + kind : ''); }
    function next() {
      if (st.key === 'practice') newPractice(); else st.pos[st.key] = pos() + 1;
      reset(); build(); draw();
      say(PL.t(st.key === 'practice' ? 'gg.practiceNew' : 'gg.moved', { n: pos() }));
    }
    function explain(r) {
      if (isV) {
        var main = Math.floor(r + 1e-9), n = Math.round((r - main) / 0.02);
        return PL.t('gg.howV', { a: PL.iso(main + ' mm'), n: n, b: PL.iso((n * 0.02).toFixed(2) + ' mm'), r: PL.iso(r.toFixed(2) + ' mm') });
      }
      if (r < 0) {
        var m = Math.round(-r / 0.01);
        return PL.t('gg.howMneg', { n: 50 - m, m: m, r: PL.iso(r.toFixed(2) + ' mm') });
      }
      var sl = Math.floor(r / 0.5 + 1e-9) * 0.5, k = Math.round((r - sl) / 0.01);
      return PL.t('gg.howM', { a: PL.iso(sl.toFixed(1) + ' mm'), n: k, b: PL.iso((k * 0.01).toFixed(2) + ' mm'), r: PL.iso(r.toFixed(2) + ' mm') });
    }
    function check() {
      if (full()) { say(PL.t('gg.full', { n: target().max }), 'is-ok'); return; }
      var v = PL.parse(String(st.typed).replace(/[−–]/g, '-'));
      var r = reading();
      if (!PL.isNum(v)) { say(PL.t('gg.typeFirst'), 'pl-bad'); return; }
      if (Math.abs(v - r) < S.lc / 2) {
        st.tries = 0;
        if (st.key === 'practice') { say(PL.t('gg.rightPractice'), 'is-ok'); return; }
        if (o.onReading) o.onReading(st.key, r, pos());
        if (st.key === 'zero') say(PL.t('gg.rightZero', { r: PL.iso(r.toFixed(2) + ' mm') }), 'is-ok');
        else {
          var was = pos();
          st.pos[st.key] = was + 1; st.typed = ''; st.v0 = null;
          build(); draw();
          say(PL.t('gg.right', { r: PL.iso(r.toFixed(2) + ' mm'), n: was }) + (full() ? ' ' + PL.t('gg.full', { n: target().max }) : ''), 'is-ok');
        }
        return;
      }
      st.tries++;
      if (st.tries >= 2) say(PL.t('gg.wrong2') + ' ' + explain(r), 'pl-bad');
      else if (Math.abs(v - r) < 1.5 * S.lc) say(PL.t('gg.close'), 'pl-bad');
      else say(PL.t(isV ? 'gg.hintV' : 'gg.hintM'), 'pl-bad');
    }

    /* ---------- view (vernier pans and zooms; the micrometer follows its thimble) ---------- */
    var W = 0, H = 0, dpr = 1;
    function span() { return 124 / st.zoom; }
    function viewStart() {
      if (st.v0 === null) st.v0 = st.zoom === 1 ? -14 : reading() - span() * 0.12;
      return st.v0;
    }
    function pan(d) { st.v0 = Math.max(-20, Math.min(S.max + 60 - span(), viewStart() + d)); draw(); }
    var dragX = null;
    cv.addEventListener('pointerdown', function (e) { if (!isV) return; dragX = e.clientX; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (dragX === null) return;
      var d = (dragX - e.clientX) / (W / span()); dragX = e.clientX; pan(d);
    });
    function up() { dragX = null; }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

    function size() {
      var b = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      W = Math.max(280, b.width); H = isV ? 240 : 230;
      if (isV && !st.zoom) { st.zoom = W < 600 ? 4 : 2; st.v0 = null; build(); }
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      draw();
    }
    function col(n, f) { return PL.cssVar(n, f); }

    function draw() {
      if (!W) return;
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var C = {
        bg: col('--c-sim-bg', '#0E1117'), panel: col('--c-sim-panel', '#0B0E14'), grid: col('--c-sim-grid', '#2E3646'),
        txt: col('--c-sim-text', '#E8EAF0'), mut: col('--c-sim-muted', '#A9B0BF'), blue: col('--c-sim-blue', '#58C4DD'),
        yel: col('--c-sim-yellow', '#FFD866'), dead: col('--c-sim-dead', '#262D3B'), font: col('--font-main', 'sans-serif')
      };
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      ctx.direction = 'ltr';
      if (isV) drawVernier(ctx, C); else drawMicrometer(ctx, C);
      // which target and position
      ctx.fillStyle = C.mut; ctx.font = '12px ' + C.font; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      var t = targets.filter(function (x) { return x.key === st.key; })[0];
      var tag = PL.t(t.label) + (st.key === 'zero' || st.key === 'practice' ? '' : full() ? ' ✓' : ' · ' + PL.t('gg.posN', { n: pos() }));
      ctx.direction = PL.lang() === 'ar' ? 'rtl' : 'ltr';
      ctx.textAlign = PL.lang() === 'ar' ? 'right' : 'left';
      ctx.fillText(tag, PL.lang() === 'ar' ? W - 12 : 12, 10);
      ctx.direction = 'ltr';
    }

    function drawVernier(ctx, C) {
      var v0 = viewStart(), k = W / span(), r = reading(), s = r - zeroErr();
      function X(mm) { return (mm - v0) * k; }
      var beamT = 104, beamB = 150, vb = 204;
      // jaws and the object
      ctx.fillStyle = C.dead;
      ctx.fillRect(X(-9), 34, X(0) - X(-9), beamT - 34);                       // fixed jaw
      ctx.fillStyle = C.grid;
      ctx.fillRect(X(s), 34, X(s + 9) - X(s), beamT - 34);                     // moving jaw
      if (s > 0.05) {
        var g = ctx.createLinearGradient(0, 48, 0, 96);
        g.addColorStop(0, C.mut); g.addColorStop(0.5, C.txt); g.addColorStop(1, C.mut);
        ctx.fillStyle = g; ctx.globalAlpha = 0.55;
        ctx.fillRect(X(0), 48, X(s) - X(0), 48);
        ctx.globalAlpha = 1;
      }
      // main scale (beam)
      ctx.fillStyle = C.panel; ctx.fillRect(X(-9), beamT, X(S.max + 12) - X(-9), beamB - beamT);
      ctx.strokeStyle = C.grid; ctx.strokeRect(X(-9), beamT, X(S.max + 12) - X(-9), beamB - beamT);
      ctx.strokeStyle = C.txt; ctx.fillStyle = C.txt; ctx.lineWidth = 1;
      ctx.font = '600 13px ' + C.font; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      var a = Math.max(0, Math.floor(v0)), b = Math.min(S.max, Math.ceil(v0 + span()));
      for (var mm = a; mm <= b; mm++) {
        var len = mm % 10 === 0 ? 22 : mm % 5 === 0 ? 15 : 9, x = Math.round(X(mm)) + 0.5;
        ctx.beginPath(); ctx.moveTo(x, beamB); ctx.lineTo(x, beamB - len); ctx.stroke();
        if (mm % 10 === 0) ctx.fillText(String(mm / 10), x, beamB - 27);
      }
      ctx.fillStyle = C.mut; ctx.font = '11px ' + C.font; ctx.textAlign = 'left';
      ctx.fillText('cm', X(-8), beamB - 27);
      // vernier slider
      ctx.fillStyle = C.dead; ctx.fillRect(X(r - 6), beamB, X(r + 55) - X(r - 6), vb - beamB);
      ctx.strokeStyle = C.blue; ctx.fillStyle = C.blue; ctx.font = '600 12px ' + C.font; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (var i = 0; i <= 50; i++) {
        var xv = Math.round(X(r + i * 0.98)) + 0.5, lv = i % 5 === 0 ? 17 : 10;
        ctx.beginPath(); ctx.moveTo(xv, beamB); ctx.lineTo(xv, beamB + lv); ctx.stroke();
        if (i % 5 === 0) ctx.fillText(String(i / 5), xv, beamB + 21);
      }
      ctx.fillStyle = C.mut; ctx.font = '11px ' + C.font; ctx.textAlign = 'left';
      ctx.fillText('0.02 mm', X(r + 50.5), beamB + 21);
      // hint for small screens
      if (k < 9) {
        ctx.fillStyle = C.mut; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.direction = PL.lang() === 'ar' ? 'rtl' : 'ltr';
        ctx.fillText(PL.t('gg.zoomHint'), W / 2, H - 6); ctx.direction = 'ltr';
      }
    }

    function drawMicrometer(ctx, C) {
      var r = reading(), s = r - zeroErr();
      // top: the object between anvil and spindle (drawn small, to its own scale)
      var k2 = Math.min(8, (W * 0.5) / 25), ax = W * 0.2, y0 = 30, y1 = 64;
      ctx.fillStyle = C.dead; ctx.fillRect(ax - 34, y0, 34, y1 - y0);                       // anvil + frame
      ctx.fillStyle = C.grid; ctx.fillRect(ax + s * k2, y0 + 10, W * 0.75 - (ax + s * k2), y1 - y0 - 20);   // spindle
      if (s > 0.05) {
        var g = ctx.createLinearGradient(0, y0, 0, y1);
        g.addColorStop(0, C.mut); g.addColorStop(0.5, C.txt); g.addColorStop(1, C.mut);
        ctx.fillStyle = g; ctx.globalAlpha = 0.55; ctx.fillRect(ax, y0 + 4, s * k2, y1 - y0 - 8); ctx.globalAlpha = 1;
      }
      // bottom: sleeve and thimble, zoomed
      var ref = 142, wT = Math.max(110, W * 0.3), edge = W - wT - 20, k = Math.min(70, (edge - 20) / 8);
      function X(mm) { return edge - (r - mm) * k; }
      ctx.fillStyle = C.panel; ctx.fillRect(10, ref - 34, edge - 10, 68);
      ctx.strokeStyle = C.grid; ctx.strokeRect(10, ref - 34, edge - 10, 68);
      ctx.strokeStyle = C.txt; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(10, ref + 0.5); ctx.lineTo(edge, ref + 0.5); ctx.stroke();       // reference line
      ctx.fillStyle = C.txt; ctx.font = '600 13px ' + C.font; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      for (var h = Math.ceil((r - (edge - 10) / k) * 2); h <= Math.floor(r * 2); h++) {
        var mm = h / 2, x = Math.round(X(mm)) + 0.5;
        if (x < 12 || mm < 0) continue;
        if (h % 2 === 0) {
          var len = mm % 5 === 0 ? 20 : 13;
          ctx.beginPath(); ctx.moveTo(x, ref); ctx.lineTo(x, ref - len); ctx.stroke();
          if (mm % 5 === 0) ctx.fillText(String(mm), x, ref - 24);
        } else {
          ctx.beginPath(); ctx.moveTo(x, ref); ctx.lineTo(x, ref + 11); ctx.stroke();
        }
      }
      ctx.fillStyle = C.mut; ctx.font = '11px ' + C.font; ctx.textAlign = 'left';
      ctx.fillText('mm', 16, ref + 28);
      // thimble
      var top = ref - 58, bot = ref + 58;
      var g2 = ctx.createLinearGradient(0, top, 0, bot);
      g2.addColorStop(0, C.dead); g2.addColorStop(0.5, C.grid); g2.addColorStop(1, C.dead);
      ctx.fillStyle = g2; ctx.fillRect(edge, top, wT, bot - top);
      ctx.save(); ctx.beginPath(); ctx.rect(edge, top + 4, wT, bot - top - 8); ctx.clip();
      var u = ((r % 0.5) + 0.5) % 0.5 / 0.01, sp = 10.5;
      ctx.strokeStyle = C.blue; ctx.fillStyle = C.blue; ctx.font = '600 12px ' + C.font; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      for (var j = Math.floor(u) - 7; j <= Math.ceil(u) + 7; j++) {
        var y = Math.round(ref - (j - u) * sp) + 0.5, val = ((j % 50) + 50) % 50, l2 = val % 5 === 0 ? 22 : 13;
        ctx.beginPath(); ctx.moveTo(edge, y); ctx.lineTo(edge + l2, y); ctx.stroke();
        if (val % 5 === 0) ctx.fillText(String(val), edge + 28, y);
      }
      ctx.restore();
      ctx.fillStyle = C.mut; ctx.font = '11px ' + C.font; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText('0.01 mm', edge + 4, bot + 14);
    }

    if (window.ResizeObserver) new ResizeObserver(size).observe(stage);
    else window.addEventListener('resize', size);
    document.addEventListener('langchange', function () { build(); draw(); });
    document.addEventListener('themechange', draw);
    build(); size();

    return {
      setZero: function (z) { o.zero = z; st.v0 = null; draw(); },
      reset: function () { st.pos = {}; reset(); build(); draw(); },
      redraw: function () { st.v0 = null; draw(); }
    };
  };
})();
