/* ============================================================
   Physics Lab: the FORCE-TABLE ENGINE and its PANEL (03.3.3)
   A round table seen from above. Strings run from a ring in the middle over
   pulleys on the rim; the weights hanging from them pull the ring.

   Physics:
     each string pulls with T = m g, m with its hanger, g = 9.81 m/s² (D33)
     the ring stays in the middle when the net force is below the friction of
     the pulleys, 0.02 N (about 2 g: Bandar's pulleys are very smooth) ⚠️ VERIFY
     otherwise it settles where the pulls cancel, that is where the sum of
     T × (distance to the pulley) is smallest
   A real table is never perfect: off = small hidden errors { A: [degrees, factor of the mass] }.

   Forces are written { A: [angle in degrees, mass in grams], B: […], E: […] }.

     PL.ForceTable.net(f, off)        [Fx, Fy] in N
     PL.ForceTable.balanced(f, off)   does the ring stay in the middle?
     PL.ForceTable.settle(f, off)     where the ring goes, in parts of the radius

     var panel = PL.ForceTablePanel(host, { onChange: function (state) { … } });
     panel.set({ f: { A: [70, 100], B: [110, 100], E: [270, 100] }, twin: true })   // one knob: the angle between A and B
     panel.set({ f: { … }, move: 'E', off: off })                                   // two knobs: angle and mass of E
     panel.set({ …, glide: true })     // the ring moves to its new place instead of jumping there
     PL.ForceTablePanel(host, { view: true })   // a table without knobs; only the ring can be pulled
     panel.mark(62)    when the ring rests: two equal and opposite arrows, F_R at 62° and F_E against it; mark(null) removes them
     panel.side        the column beside the drawing, above the knobs: a lab may put its prediction there
     state = { f, on, twin }   on: the ring rests in the middle
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL = window.PL || {};
  var G = 9.81, RUB = 0.02, FAR = 0.74;          // the ring stops at this part of the radius, before the pulleys
  var D = Math.PI / 180;

  function pull(f, off, k) {
    var o = off && off[k] || [0, 1];
    return { a: (f[k][0] + o[0]) * D, T: f[k][1] * o[1] / 1000 * G };
  }
  function net(f, off) {
    return Object.keys(f).reduce(function (s, k) { var p = pull(f, off, k); return [s[0] + p.T * Math.cos(p.a), s[1] + p.T * Math.sin(p.a)]; }, [0, 0]);
  }
  function balanced(f, off) { var n = net(f, off); return Math.hypot(n[0], n[1]) <= RUB; }
  function inside(p) { var d = Math.hypot(p[0], p[1]); return d > FAR ? [p[0] / d * FAR, p[1] / d * FAR] : p; }
  function settle(f, off) {
    if (balanced(f, off)) return [0, 0];
    var ks = Object.keys(f).map(function (k) { return pull(f, off, k); }), n = net(f, off), x = n[0] * 0.01, y = n[1] * 0.01;
    for (var i = 0; i < 400; i++) {
      var sx = 0, sy = 0, s = 0;
      ks.forEach(function (p) {
        var px = Math.cos(p.a), py = Math.sin(p.a), q = p.T / Math.max(1e-4, Math.hypot(px - x, py - y));
        sx += q * px; sy += q * py; s += q;
      });
      x = sx / s; y = sy / s;
    }
    return inside([x, y]);
  }
  PL.ForceTable = { G: G, RUB: RUB, net: net, balanced: balanced, settle: settle };

  PL.ForceTablePanel = function (host, o) {
    var f = {}, off = null, twin = false, move = 'E';
    var res = null, ring = [0, 0], vel = [0, 0], goal = [0, 0], on = false, raf = 0, held = false, drag = null;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    host.innerHTML = ''; host.classList.add('cnt', 'ff', 'ft');
    var stage = PL.el('div', 'cnt-stage'), cv = PL.el('canvas'), col = PL.el('div', 'ft-side'), side = PL.el('div'),
      ctl = PL.el('div', 'cnt-controls'), status = PL.el('p', 'cnt-status');
    cv.setAttribute('role', 'img'); status.setAttribute('aria-live', 'polite');
    stage.appendChild(cv); host.appendChild(stage); host.appendChild(col);
    col.appendChild(side); col.appendChild(ctl); col.appendChild(status);

    /* ---------- knobs: − number + and a slider under them ---------- */
    var knobs = [];
    function knob(key, unit, k) {
      var g = PL.el('div', 'ft-knob'), lb = PL.el('span', 'cnt-label'), row = PL.el('div', 'cnt-row'), name;
      lb.innerHTML = PL.t(key); name = lb.textContent; g.appendChild(lb);
      function btn(sign, d) {
        var b = PL.el('button', 'cnt-step', sign); b.type = 'button'; b.setAttribute('aria-label', name + ' ' + sign);
        b.addEventListener('click', function () { k.put(k.get() + d); }); return b;
      }
      var inp = PL.el('input', 'cnt-v'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.dir = 'ltr'; inp.setAttribute('aria-label', name);
      inp.addEventListener('change', function () { var v = PL.parse(inp.value); if (PL.isNum(v)) k.put(v); else show(); });
      var sl = PL.el('input'); sl.type = 'range'; sl.min = k.min; sl.max = k.max; sl.step = k.coarse || k.step; sl.dir = 'ltr'; sl.setAttribute('aria-label', name);
      sl.addEventListener('input', function () { k.put(+sl.value); });
      row.appendChild(btn('−', -k.step)); row.appendChild(inp); row.appendChild(PL.el('span', 'cnt-unit ltr', unit)); row.appendChild(btn('+', k.step));
      g.appendChild(row); g.appendChild(sl); ctl.appendChild(g);
      knobs.push(function () { var v = k.get(); inp.value = v % 1 ? v.toFixed(1) : String(v); sl.value = v; });
    }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function setTwin(v) { v = clamp(Math.round(v), 20, 180); f.A[0] = 90 - v / 2; f.B[0] = 90 + v / 2; changed(); }
    function setA(v) { f[move][0] = ((Math.round(v * 2) / 2) % 360 + 360) % 360; changed(); }
    function setM(v) { f[move][1] = clamp(Math.round(v), 50, 400); changed(); }
    function build() {
      ctl.innerHTML = ''; knobs = []; ctl.hidden = !!o.view;
      if (o.view) ; else if (twin) knob('ft.between', '°', { get: function () { return f.B[0] - f.A[0]; }, put: setTwin, min: 20, max: 180, step: 1 });
      else {
        knob('ft.angle', '°', { get: function () { return f[move][0]; }, put: setA, min: 0, max: 359.5, step: 0.5 });
        knob('ft.mass', 'g', { get: function () { return f[move][1]; }, put: setM, min: 50, max: 400, step: 1, coarse: 1 });
      }
      cv.setAttribute('aria-label', PL.t('ft.aria'));
    }
    function show() {
      knobs.forEach(function (k) { k(); });
      status.textContent = PL.t(on ? 'ft.on' : 'ft.offc'); status.className = 'cnt-status' + (on ? ' is-ok' : '');
    }
    function changed(quiet) {
      on = balanced(f, off); goal = settle(f, off); show();
      if (!raf) raf = requestAnimationFrame(tick);
      if (!quiet && o.onChange) o.onChange({ f: f, on: on, twin: twin });
    }
    function tick() {
      raf = 0;
      if (held) { draw(); return; }
      var dx = goal[0] - ring[0], dy = goal[1] - ring[1];
      if (calm || Math.hypot(dx, dy) + Math.hypot(vel[0], vel[1]) < 0.003) { ring = goal.slice(); vel = [0, 0]; }
      else {
        vel = [vel[0] * 0.86 + dx * 0.09, vel[1] * 0.86 + dy * 0.09];
        ring = inside([ring[0] + vel[0], ring[1] + vel[1]]);
        raf = requestAnimationFrame(tick);
      }
      draw();
    }

    /* ---------- drawing ---------- */
    var W = 0, H = 0, R = 0, dpr = 1;
    function size() {
      W = stage.clientWidth; if (!W) return;
      R = Math.min((W - 150) / 2, 200); H = Math.round(2 * R + 150);
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      draw();
    }
    function css(n, d) { return PL.cssVar(n, d); }
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function draw() {
      if (!W) return;
      var c = cv.getContext('2d'), ox = W / 2, oy = H / 2, dark = document.documentElement.getAttribute('data-theme') !== 'light', font = css('--font-main', 'sans-serif');
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.direction = 'ltr'; c.lineCap = 'round';
      // the disc: shadow, metal rim, face
      c.fillStyle = 'rgba(0,0,0,' + (dark ? '.45' : '.13') + ')'; c.beginPath(); c.arc(ox + 3, oy + 8, R + 4, 0, 7); c.fill();
      var g = c.createLinearGradient(ox - R, oy - R, ox + R, oy + R);
      (dark ? ['#6A7280', '#3A404B', '#7A8291'] : ['#C9CED6', '#7F8793', '#D5DAE1']).forEach(function (s, i) { g.addColorStop(i / 2, s); });
      c.fillStyle = g; c.beginPath(); c.arc(ox, oy, R + 4, 0, 7); c.fill();
      g = c.createRadialGradient(ox - R * 0.35, oy - R * 0.45, R * 0.1, ox, oy, R);
      g.addColorStop(0, dark ? '#333A47' : '#FFFFFF'); g.addColorStop(1, dark ? '#232831' : '#E9EDF3');
      c.fillStyle = g; c.beginPath(); c.arc(ox, oy, R - 2, 0, 7); c.fill();
      // the scale: every degree on a large table, numbers every 30°
      var ink = dark ? '#C3CAD6' : '#3D434E', soft = dark ? '#6B7484' : '#A0A7B3';
      for (var d = 0; d < 360; d += R > 150 ? 1 : 5) {
        var l = d % 30 === 0 ? 15 : d % 10 === 0 ? 11 : d % 5 === 0 ? 8 : 4, x = Math.cos(d * D), y = -Math.sin(d * D);
        c.strokeStyle = d % 10 ? soft : ink; c.lineWidth = d % 30 ? 1 : 1.8;
        c.beginPath(); c.moveTo(ox + x * (R - 4), oy + y * (R - 4)); c.lineTo(ox + x * (R - 4 - l), oy + y * (R - 4 - l)); c.stroke();
      }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ink; c.font = '600 13px ' + font;
      for (d = 0; d < 360; d += 30) if (!Object.keys(f).some(function (k) { return Math.abs((f[k][0] - d + 540) % 360 - 180) < 6; })) c.fillText(d + '°', ox + Math.cos(d * D) * (R - (d > 90 && d < 270 ? 38 : 34)), oy - Math.sin(d * D) * (R - 34));
      // the middle: a fine cross and the red mark
      c.strokeStyle = soft; c.lineWidth = 1; c.beginPath(); c.moveTo(ox - 26, oy); c.lineTo(ox + 26, oy); c.moveTo(ox, oy - 26); c.lineTo(ox, oy + 26); c.stroke();
      var r = Math.max(13, R * 0.085), rx = ox + ring[0] * R, ry = oy - ring[1] * R;
      Object.keys(f).forEach(function (k) {
        var a = f[k][0] * D, ux = Math.cos(a), uy = -Math.sin(a), color = css('--f-' + k.toLowerCase(), '#444');
        var ex = ox + ux * (R + 7), ey = oy + uy * (R + 7), t = Math.atan2(ey - ry, ex - rx), wr = 11 + 9 * Math.sqrt(f[k][1] / 400), wx = ox + ux * (R + 24), wy = oy + uy * (R + 24);
        // slotted weights under the end of the string
        c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.arc(wx + 2, wy + 5, wr, 0, 7); c.fill();
        var b = c.createRadialGradient(wx - wr * 0.4, wy - wr * 0.4, 1, wx, wy, wr);
        b.addColorStop(0, '#F3DDA0'); b.addColorStop(0.6, '#CFA552'); b.addColorStop(1, '#94702C');
        c.fillStyle = b; c.beginPath(); c.arc(wx, wy, wr, 0, 7); c.fill();
        c.strokeStyle = 'rgba(70,48,12,.55)'; c.lineWidth = 1; c.stroke();
        // clamp and pulley wheel, along the string
        c.save(); c.translate(ox, oy); c.rotate(-a);
        c.fillStyle = '#3A404A'; rr(c, R - 9, -10, 14, 20, 3); c.fill();
        var m = c.createLinearGradient(0, -4, 0, 4); m.addColorStop(0, '#8E959F'); m.addColorStop(0.5, '#F2F4F7'); m.addColorStop(1, '#6F7680');
        c.fillStyle = m; rr(c, R - 5, -4, 26, 8, 3); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke();
        c.restore();
        // the string: ring to pulley, over the wheel
        c.strokeStyle = color; c.lineWidth = 3; c.beginPath(); c.moveTo(rx + r * Math.cos(t), ry + r * Math.sin(t)); c.lineTo(ex, ey); c.lineTo(wx, wy); c.stroke();
        c.fillStyle = color; c.beginPath(); c.arc(wx, wy, 3.5, 0, 7); c.fill();
        // name and mass outside
        var s = ' = ' + f[k][1] + ' g', sm = '700 11px ' + font, big = '700 15px ' + font, i = { A: '1', B: '2', C: '3', E: 'E' }[k];
        c.font = sm; var w2 = c.measureText(i).width; c.font = big; var w1 = c.measureText('m').width, tw = w1 + w2 + c.measureText(s).width;
        var lx = clamp(wx, tw / 2 + 4, W - tw / 2 - 4), ly = clamp(wy + (uy > 0.01 ? 1 : -1) * (wr + 14), 11, H - 11);
        c.fillStyle = color; c.textAlign = 'left'; c.fillText('m', lx - tw / 2, ly); c.fillText(s, lx - tw / 2 + w1 + w2, ly); c.font = sm; c.fillText(i, lx - tw / 2 + w1, ly + 5); c.textAlign = 'center';
      });
      // the resultant against the equilibrant: the same length, the opposite direction
      if (res !== null && on && !held) [['R', 0], ['E', 180]].forEach(function (q) {
        var a = (res + q[1]) * D, ux = Math.cos(a), uy = -Math.sin(a), l = R * 0.56, hx = rx + ux * l, hy = ry + uy * l, col = css('--f-' + q[0].toLowerCase(), '#222');
        c.strokeStyle = c.fillStyle = col; c.lineWidth = 5; c.setLineDash(q[1] ? [] : [9, 8]);
        c.beginPath(); c.moveTo(rx + ux * (r + 3), ry + uy * (r + 3)); c.lineTo(hx - ux * 12, hy - uy * 12); c.stroke(); c.setLineDash([]);
        c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - ux * 16 - uy * 8, hy - uy * 16 + ux * 8); c.lineTo(hx - ux * 16 + uy * 8, hy - uy * 16 - ux * 8); c.closePath(); c.fill();
        var nx = q[1] ? rx + ux * l * 0.78 - uy * 22 : hx + ux * 17 - 5, ny = q[1] ? ry + uy * l * 0.78 + ux * 22 : hy + uy * 17;   // F_R past its head, F_E beside its string
        c.font = '700 17px ' + font; c.fillText('F', nx, ny); c.font = '700 12px ' + font; c.fillText(q[0], nx + 10, ny + 6);
      });
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 6; c.beginPath(); c.arc(rx + 1, ry + 2, r, 0, 7); c.stroke();
      c.strokeStyle = on && !held ? css('--c-good', '#1D6B3A') : dark ? '#E3E7EE' : '#59616E'; c.lineWidth = 5; c.beginPath(); c.arc(rx, ry, r, 0, 7); c.stroke();
      c.fillStyle = css('--c-bad', '#B42318'); c.beginPath(); c.arc(ox, oy, 4, 0, 7); c.fill();
    }

    /* ---------- pull a pulley around the rim, or the ring itself; anywhere else the page scrolls ---------- */
    function at(e) { var b = cv.getBoundingClientRect(); return [e.clientX - b.left - W / 2, H / 2 - (e.clientY - b.top)]; }
    function gated() { return host.classList.contains('is-gated'); }
    function hit(e) {
      var p = at(e), best = null, bd = 34;
      if (gated()) return null;
      if (Math.hypot(p[0] - ring[0] * R, p[1] - ring[1] * R) < 28) return 'ring';
      if (o.view) return null;
      (twin ? ['A', 'B'] : [move]).forEach(function (k) {
        var a = f[k][0] * D, d = Math.hypot(p[0] - (R + 18) * Math.cos(a), p[1] - (R + 18) * Math.sin(a)); if (d < bd) { bd = d; best = k; }
      });
      return best;
    }
    cv.addEventListener('touchstart', function (e) { if (drag) e.preventDefault(); }, { passive: false });
    cv.addEventListener('pointerdown', function (e) { drag = hit(e); if (!drag) return; held = drag === 'ring'; vel = [0, 0]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (!drag) { cv.style.cursor = hit(e) ? 'grab' : ''; return; }
      var p = at(e);
      if (held) { ring = inside([p[0] / R, p[1] / R]); draw(); return; }
      var a = Math.atan2(p[1], p[0]) / D;
      if (twin) { var t = drag === 'A' ? 90 - a : a - 90; if (t < -90) t += 360; setTwin(2 * clamp(t, 10, 90)); }
      else setA(Math.round(a));
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { drag = null; if (held) { held = false; if (!raf) raf = requestAnimationFrame(tick); } }); });

    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    document.addEventListener('langchange', function () { build(); show(); draw(); });
    document.addEventListener('themechange', draw);
    if (document.fonts) document.fonts.ready.then(draw);
    return {
      side: side,
      mark: function (v) { if (v !== res) { res = v; draw(); } },
      set: function (s) {
        f = JSON.parse(JSON.stringify(s.f)); off = s.off || null; twin = !!s.twin; move = s.move || 'E';
        build(); size(); changed(true); if (!s.glide) ring = goal.slice(); draw();
      },
      state: function () { return { f: f, on: on, twin: twin }; }
    };
  };
})();
