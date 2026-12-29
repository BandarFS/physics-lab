/* ============================================================
   03.1.03 Physics 101, Lab 03: the drawing paper (optional part).
   The student chooses a scale, draws A and B as arrows, moves one until its
   tail sticks to the head of the other, then draws the resultant R and reads it.
   One square = 1 cm on paper.

     var paper = PL.VectorPaper(host, { id: 'saved-name', forces: function () { return { A: { F: 1.96, a: 30 }, B: … }; }, onChange: fn });
     paper.done()      A and B head to tail and R in its place
     paper.R()         { len (cm), ang (degrees) }
     paper.per()       the scale, N for 1 cm
     paper.clear()     a new start
   An arrow: x, y of its tail (cm), len (cm), ang (degrees), on = the arrow whose head holds its tail.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, D = Math.PI / 180, KS = ['A', 'B', 'R'], SUB = { A: '1', B: '2', R: 'R' };
  function nm(k) { return '<span class="ltr">F<sub>' + SUB[k] + '</sub></span>'; }

  PL.VectorPaper = function (host, o) {
    var KEY = 'physicslab.line.' + o.id, ar = {}, now = 'A', per = 0.2, act = null, W = 0, H = 0, dpr = 1;
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.ar) { ar = s.ar; per = s.per; now = s.now; } } catch (e) {}
    function save() { try { if (Object.keys(ar).length) localStorage.setItem(KEY, JSON.stringify({ ar: ar, per: per, now: now })); else localStorage.removeItem(KEY); } catch (e) {} }

    host.classList.add('vp');
    var scales = PL.el('div', 'vp-row'), tools = PL.el('div', 'vp-row'), hint = PL.el('p', 'vp-hint'), cv = PL.el('canvas'), edit = PL.el('div', 'vp-row vp-edit');
    hint.setAttribute('aria-live', 'polite'); cv.setAttribute('role', 'img');
    [scales, tools, hint, cv, edit].forEach(function (x) { host.appendChild(x); });

    function f() { return o.forces(); }
    function cell() { return W < 620 ? W / 20 : W / 28; }
    function tail(k) { var q = ar[k]; return q.on && ar[q.on] ? head(q.on) : [q.x, q.y]; }
    function head(k) { var q = ar[k], t = tail(k); return [t[0] + q.len * Math.cos(q.ang * D), t[1] + q.len * Math.sin(q.ang * D)]; }
    function near(p, q, d) { return Math.hypot(p[0] - q[0], p[1] - q[1]) < d; }
    function right(k) { return !!ar[k] && Math.abs(ar[k].len - f()[k].F / per) <= 0.15 && Math.abs((ar[k].ang - f()[k].a + 540) % 360 - 180) <= 1; }
    function chain() { return ar.A && ar.B ? ar.B.on === 'A' ? ['A', 'B'] : ar.A.on === 'B' ? ['B', 'A'] : null : null; }
    function closes() {
      var c = chain(); if (!c || !ar.R) return 0;
      var a = tail(c[0]), z = head(c[1]), t = tail('R'), h = head('R');
      return near(t, a, 0.12) && near(h, z, 0.12) ? 1 : near(t, z, 0.12) && near(h, a, 0.12) ? -1 : 0;
    }
    function done() { return right('A') && right('B') && closes() === 1; }

    /* ---------- one line of help, always about the next move ---------- */
    function advice() {
      var v = { k: nm(now) }, F = f()[now];
      if (F) { v.f = PL.iso(F.F.toFixed(2) + ' N'); v.a = PL.iso(F.a + '°'); }
      if (now === 'R') {
        if (!chain()) return PL.t('v03.pJoin');
        if (!ar.R) return PL.t('v03.pR');
        return PL.t(done() ? 'v03.pDone' : closes() === -1 ? 'v03.pRback' : closes() === 1 ? 'v03.pCheck' : 'v03.pR');
      }
      if (!ar[now]) return PL.t('v03.pDraw', v);
      if (F.F / per > 20) return PL.t('v03.pLong', v);
      if (!right(now)) return PL.t(Math.abs(ar[now].len - F.F / per) > 0.15 ? 'v03.pLen' : 'v03.pAng', v);
      var other = now === 'A' ? 'B' : 'A';
      if (!right(other)) return PL.t('v03.pNext', { k: nm(now), o: nm(other) });
      return PL.t(chain() ? 'v03.pPickR' : 'v03.pMove');
    }
    function chip(text, on, press) {
      var b = PL.el('button', 'pl-chip'); b.innerHTML = text; b.type = 'button'; b.dir = 'ltr'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.addEventListener('click', press); return b;
    }
    function field(name, unit, get, put, step) {
      var g = PL.el('span', 'vp-f'); g.dir = 'ltr';
      function b(sign, d) { var x = PL.el('button', 'cnt-step', sign); x.type = 'button'; x.setAttribute('aria-label', name + ' ' + sign); x.addEventListener('click', function () { put(get() + d); }); return x; }
      var i = PL.el('input', 'pl-box'); i.type = 'text'; i.inputMode = 'decimal'; i.value = +get().toFixed(1); i.setAttribute('aria-label', name);
      i.addEventListener('change', function () { var v = PL.parse(i.value); if (PL.isNum(v)) put(v); else paint(); });
      g.appendChild(b('−', -step)); g.appendChild(i); g.appendChild(PL.el('span', null, unit)); g.appendChild(b('+', step)); return g;
    }
    function paint() {
      scales.innerHTML = tools.innerHTML = edit.innerHTML = '';
      scales.appendChild(PL.el('span', null, PL.t('v03.pScale')));
      [0.1, 0.2, 0.5].forEach(function (v) { scales.appendChild(chip('1 cm = ' + v.toFixed(1) + ' N', per === v, function () { per = v; refresh(); })); });
      tools.appendChild(PL.el('span', null, PL.t('v03.pArrow')));
      KS.forEach(function (k) {
        var ok = k === 'R' ? done() : right(k), c = chip(nm(k) + (ok ? ' ✓' : ''), k === now, function () { now = k; refresh(); });
        c.classList.add('vp-k'); c.style.setProperty('--k', 'var(--f-' + k.toLowerCase() + ')'); tools.appendChild(c);
      });
      if (ar[now]) {
        if (now !== 'R') {
          edit.appendChild(field(PL.t('v03.pLenN'), 'cm', function () { return ar[now].len; }, function (v) { ar[now].len = Math.max(0.5, Math.min(20, Math.round(v * 10) / 10)); refresh(); }, 0.1));
          edit.appendChild(field(PL.t('v03.pAngN'), '°', function () { return ar[now].ang; }, function (v) { ar[now].ang = (Math.round(v) % 360 + 360) % 360; refresh(); }, 1));
        }
        var del = chip(PL.t('v03.pDel', { k: nm(now) }), false, function () {
          KS.forEach(function (z) { if (ar[z] && ar[z].on === now) { var t = tail(z); ar[z].x = t[0]; ar[z].y = t[1]; ar[z].on = null; } });
          delete ar[now]; refresh();
        });
        del.dir = 'auto'; edit.appendChild(del);
      }
      hint.innerHTML = advice(); hint.className = 'vp-hint' + (done() ? ' is-ok' : '');
      draw();
    }
    function refresh() { save(); paint(); if (o.onChange) o.onChange(); }

    /* ---------- the sheet ---------- */
    function size() {
      W = host.clientWidth; if (!W) return;
      H = Math.round(cell() * (W < 620 ? 21 : 17)); dpr = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; draw();
    }
    function draw() {
      if (!W) return;
      var g = cv.getContext('2d'), cm = cell(), css = PL.cssVar, font = css('--font-main', 'sans-serif'), bg = css('--c-bg', '#fff'), ink = css('--c-ink', '#16181D'), v;
      function X(x) { return x * cm; } function Y(y) { return H - y * cm; }
      function name(k, x, y, col) { word('F', x - 4, y, col, 'center', 18); word(SUB[k], x + 7, y + 6, col, 'center', 12); }
      function word(t, x, y, col, al, z) { g.font = '600 ' + (z || 15) + 'px ' + font; g.textAlign = al || 'center'; g.strokeStyle = bg; g.lineWidth = 5; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round'; g.direction = 'ltr'; g.textBaseline = 'middle';
      g.strokeStyle = css('--c-line-strong', '#D9DBE1'); g.lineWidth = 1; g.beginPath();
      for (v = 0; v <= W; v += cm) { g.moveTo(v, 0); g.lineTo(v, H); } for (v = H; v >= 0; v -= cm) { g.moveTo(0, v); g.lineTo(W, v); } g.stroke();
      KS.forEach(function (k) {
        if (!ar[k]) return;
        var t = tail(k), e = head(k), q = ar[k], col = css('--f-' + k.toLowerCase(), '#333'), a = Math.atan2(Y(e[1]) - Y(t[1]), X(e[0]) - X(t[0])), L = q.len * cm, h = Math.min(L, 15), lw = k === now ? 4.5 : 3.2;
        if (k === now) {
          g.setLineDash([4, 5]); g.strokeStyle = css('--c-muted', '#5B6170'); g.lineWidth = 1.3; g.beginPath(); g.moveTo(X(t[0]), Y(t[1])); g.lineTo(X(t[0]) + 62, Y(t[1])); g.stroke(); g.setLineDash([]);
          if (q.ang > 0) { g.beginPath(); g.arc(X(t[0]), Y(t[1]), 26, 0, -q.ang * D, true); g.stroke(); }
        }
        g.strokeStyle = g.fillStyle = col; g.lineWidth = lw;
        if (L > 2) {
          g.beginPath(); g.moveTo(X(t[0]), Y(t[1])); g.lineTo(X(e[0]) - Math.cos(a) * h * 0.8, Y(e[1]) - Math.sin(a) * h * 0.8); g.stroke();
          g.beginPath(); g.moveTo(X(e[0]), Y(e[1])); g.lineTo(X(e[0]) - h * Math.cos(a - 0.42), Y(e[1]) - h * Math.sin(a - 0.42)); g.lineTo(X(e[0]) - h * Math.cos(a + 0.42), Y(e[1]) - h * Math.sin(a + 0.42)); g.closePath(); g.fill();
        }
        if (q.on) { g.strokeStyle = css('--c-good', '#1D6B3A'); g.lineWidth = 2; g.beginPath(); g.arc(X(t[0]), Y(t[1]), 9, 0, 7); g.stroke(); }
        var n = q.ang * D + Math.PI / 2, sd = k === 'R' ? 1 : -1;
        name(k, X((t[0] + e[0]) / 2) + sd * 19 * Math.cos(n), Y((t[1] + e[1]) / 2) - sd * 19 * Math.sin(n), col);
        if (k === now && q.len) word(q.len.toFixed(1) + ' cm, ' + Math.round(q.ang) + '°', Math.max(62, Math.min(W - 62, X(e[0]))), Y(e[1]) < 40 ? Y(e[1]) + 26 : Y(e[1]) - 20, ink);
      });
    }

    /* ---------- finger or mouse ---------- */
    function spot(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / cell(), (H - (e.clientY - b.top)) / cell()]; }
    function grab(p) {
      var r = 22 / cell(), i, k, t, a, u, w, list = [now].concat(KS.filter(function (k) { return k !== now; })).filter(function (k) { return ar[k]; });
      if (!ar[now]) return { go: 'new' };
      for (i = 0; i < list.length; i++) if (near(p, head(list[i]), r)) return { go: 'head', k: list[i] };
      for (i = 0; i < list.length; i++) {
        k = list[i]; t = tail(k); a = ar[k].ang * D; u = (p[0] - t[0]) * Math.cos(a) + (p[1] - t[1]) * Math.sin(a); w = -(p[0] - t[0]) * Math.sin(a) + (p[1] - t[1]) * Math.cos(a);
        if (u > -r && u < ar[k].len && Math.abs(w) < r) return { go: 'move', k: k, from: [p[0] - t[0], p[1] - t[1]] };
      }
      return null;
    }
    // the ends an arrow sticks to: a force by its tail to the head of the other, R by both ends
    function stick(k, p, d) {
      var out = null;
      ['A', 'B'].forEach(function (z) {
        if (out || z === k || !ar[z]) return;
        if (k === 'R') { if (near(p, tail(z), d)) out = { p: tail(z) }; else if (near(p, head(z), d)) out = { p: head(z) }; }
        else if (ar[z].on !== k && near(p, head(z), d)) out = { p: head(z), on: z };
      });
      return out;
    }
    function aim(k, p) {                                   // length to 0.1 cm, angle to 1°
      var t = tail(k), z = k === 'R' && stick(k, p, 0.6), q = z ? z.p : p, dx = q[0] - t[0], dy = q[1] - t[1], L = Math.hypot(dx, dy), an = Math.atan2(dy, dx) / D;
      ar[k].len = z ? L : Math.round(Math.min(20, L) * 10) / 10; ar[k].ang = ((z ? an : Math.round(an)) + 360) % 360;
    }
    cv.addEventListener('touchstart', function (e) { if (act) e.preventDefault(); }, { passive: false });
    cv.addEventListener('pointerdown', function (e) {
      var p = spot(e), a = grab(p); if (!a) return;
      cv.setPointerCapture(e.pointerId);
      if (a.go === 'new') { var z = stick(now, p, 0.7), q = z ? z.p : p; ar[now] = { x: q[0], y: q[1], len: 0, ang: 0, on: z && z.on || null }; act = { go: 'head', k: now, fresh: true }; }
      else { act = a; now = a.k; }
      paint();
    });
    cv.addEventListener('pointermove', function (e) {
      var p = spot(e), a;
      if (!act) { a = grab(p); cv.style.cursor = !a ? '' : a.go === 'move' ? 'grab' : 'crosshair'; return; }
      if (act.go === 'head') aim(act.k, p);
      else { var t = [p[0] - act.from[0], p[1] - act.from[1]], z = stick(act.k, t, 0.7), q = ar[act.k]; q.on = z && z.on || null; q.x = z ? z.p[0] : t[0]; q.y = z ? z.p[1] : t[1]; }
      paint();
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () {
      if (!act) return;
      if (act.fresh && ar[act.k].len < 0.5) delete ar[act.k];     // a tap is not an arrow
      act = null; refresh();
    }); });

    if (window.ResizeObserver) new ResizeObserver(size).observe(host); else window.addEventListener('resize', size);
    function words() { cv.setAttribute('aria-label', PL.t('v03.pAria')); paint(); }
    document.addEventListener('langchange', words); document.addEventListener('themechange', draw);
    words(); size();
    return {
      done: done, update: paint,
      R: function () { return ar.R ? { len: ar.R.len, ang: ar.R.ang } : null; },
      per: function () { return per; },
      clear: function () { ar = {}; now = 'A'; per = 0.2; save(); paint(); }
    };
  };
})();
