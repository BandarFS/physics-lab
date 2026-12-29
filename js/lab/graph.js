/* ============================================================
   Physics Lab: shared lab tools, part 2, the GRAPH (02.1)
   Points with error bars, a best-fit straight line, and the slope
   read from two points ON THE LINE (not data points), as in D10.
   Axis steps follow the 1-2-5 rule.

   How a lab uses it:
     var graph = PL.Graph(document.getElementById('my-graph'), {
       x: 't', y: 'lnN', ey: 'ulnN',              // column keys from the table
       xLabel: 'lab03.colT', xUnit: 'min',       // keys in the strings files
       yLabel: 'lab03.colLnN', yUnit: '',
       slopeUnit: 'min⁻¹',
       fit: true, origin: false, triangle: true  // starting choices (student can change)
     });
     graph.update(table.rows());   // redraw with new data
     graph.result()                // the fit: { m, um, c, uc, chi2r, r2, n, ... }
     graph.image()                 // PNG picture for the report
   The student's own line (D39): add  own: true, id: 'lab-g1'  and the best-fit
   line is hidden. Two handles let the student drag their own straight line;
   graph.result() is then that line { own, m, c, x1, y1, x2, y2, n },
   graph.bestFit() the hidden least-squares fit (for comparison only), and
   onLine(line) runs while the line moves. The handles are saved on this device.
   Colours come from css/site.css (D20).
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  PL.Graph = function (host, o) {
    var state = { fit: o.fit !== false, origin: !!o.origin, triangle: o.triangle !== false };
    var rows = [], fit = null, hover = -1;
    var own = !!o.own, HKEY = own && o.id ? 'physicslab.line.' + o.id : null, hand = null, moved = false, drag = -1, box0 = null;
    if (HKEY) try { var hs = JSON.parse(localStorage.getItem(HKEY)); if (Array.isArray(hs) && hs.length === 2) { hand = hs; moved = true; } } catch (e) {}
    function saveHand() { if (HKEY) try { localStorage.setItem(HKEY, JSON.stringify(hand)); } catch (e) {} }
    function ownLine() {
      if (!hand) return null;
      var m = (hand[1][1] - hand[0][1]) / (hand[1][0] - hand[0][0]);
      return { own: true, m: m, c: hand[0][1] - m * hand[0][0], x1: hand[0][0], y1: hand[0][1], x2: hand[1][0], y2: hand[1][1], n: pts().length,
        at: function (x) { return hand[0][1] + m * (x - hand[0][0]); } };
    }

    host.innerHTML = '';
    host.classList.add('pl-graph');
    var bar = PL.el('div', 'pl-graph-bar');
    var hint = PL.el('p', 'pl-hint pl-rotate');
    var box = PL.el('div', 'pl-graph-box');
    var cv = PL.el('canvas');
    cv.setAttribute('role', 'img');
    var tip = PL.el('div', 'pl-tip'); tip.hidden = true;
    var out = PL.el('div', 'pl-fit-out'); out.setAttribute('aria-live', 'polite');
    box.appendChild(cv); box.appendChild(tip);
    host.appendChild(bar); host.appendChild(hint); host.appendChild(box); host.appendChild(out);

    function chip(key, name) {
      var b = PL.el('button', 'pl-chip'); b.type = 'button';
      b.setAttribute('aria-pressed', state[key] ? 'true' : 'false');
      b.textContent = PL.t(name);
      b.addEventListener('click', function () { state[key] = !state[key]; build(); draw(); });
      return b;
    }
    function build() {
      bar.innerHTML = '';
      if (!own) bar.appendChild(chip('fit', 'lab.gFit'));
      if (state.fit && !own) {
        bar.appendChild(chip('origin', 'lab.gOrigin'));
        bar.appendChild(chip('triangle', 'lab.gTriangle'));
      }
      var big = PL.el('button', 'pl-chip pl-big-btn'); big.type = 'button';
      var isBig = host.classList.contains('is-big');
      big.textContent = PL.t(isBig ? 'lab.gSmall' : 'lab.gBig');
      big.addEventListener('click', function () {
        host.classList.toggle('is-big'); document.body.classList.toggle('pl-noscroll', host.classList.contains('is-big'));
        build(); size();
      });
      bar.appendChild(big);
      hint.textContent = PL.t('lab.gRotate');
      cv.setAttribute('aria-label', PL.t('lab.gAria', { y: PL.t(o.yLabel), x: PL.t(o.xLabel) }));
    }

    /* ---------- geometry ---------- */
    var W = 0, H = 0, dpr = 1, pad = { l: 64, r: 18, t: 18, b: 52 }, sx, sy, X, Y;
    function size() {
      var r = box.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      W = Math.max(260, r.width); H = Math.max(220, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      draw();
    }

    function pts() {
      return rows.map(function (r) {
        return { x: r[o.x], y: r[o.y], ex: o.ex ? r[o.ex] : NaN, ey: o.ey ? r[o.ey] : NaN };
      }).filter(function (p) { return PL.isNum(p.x) && PL.isNum(p.y); });
    }

    function ranges(P) {
      var xs = [], ys = [];
      P.forEach(function (p) {
        var ex = PL.isNum(p.ex) ? p.ex : 0, ey = PL.isNum(p.ey) ? p.ey : 0;
        xs.push(p.x - ex, p.x + ex); ys.push(p.y - ey, p.y + ey);
      });
      if (state.fit && state.origin) { xs.push(0); ys.push(0); }
      if (o.zero) { xs.push(0); ys.push(0); }
      if (!xs.length) { xs = [0, 10]; ys = [0, 10]; }
      return { x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs), y0: Math.min.apply(null, ys), y1: Math.max.apply(null, ys) };
    }

    /* ---------- drawing: in the page's display mode; the report picture is always light ---------- */
    var lightProbe = PL.el('div', 'theme-light'); lightProbe.hidden = true; host.appendChild(lightProbe);
    function draw(forPrint) {
      var ctx = cv.getContext('2d');
      var from = forPrint ? lightProbe : null;
      var C = {
        bg: PL.cssVar('--c-bg', '#fff', from), ink: PL.cssVar('--c-ink', 0, from), muted: PL.cssVar('--c-muted', 0, from),
        grid: PL.cssVar('--c-line', 0, from), axis: PL.cssVar('--c-line-strong', 0, from), accent: PL.cssVar('--c-accent', 0, from),
        font: PL.cssVar('--font-main', 'sans-serif')
      };
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);

      var P = pts();
      fit = state.fit || own ? PL.fit(P, { origin: state.origin }) : null;
      var R = ranges(P);
      var tx = PL.niceTicks(R.x0, R.x1, W < 480 ? 4 : 7), ty = PL.niceTicks(R.y0, R.y1, H < 300 ? 4 : 6);
      ctx.font = '12px ' + C.font;
      var yw = Math.max.apply(null, ty.ticks.map(function (v) { return ctx.measureText(PL.fmt(v, 3)).width; }));
      pad.l = Math.max(48, yw + 34);
      sx = (W - pad.l - pad.r) / (tx.hi - tx.lo); sy = (H - pad.t - pad.b) / (ty.hi - ty.lo);
      X = function (v) { return pad.l + (v - tx.lo) * sx; };
      Y = function (v) { return H - pad.b - (v - ty.lo) * sy; };
      box0 = { x0: tx.lo, x1: tx.hi, y0: ty.lo, y1: ty.hi };
      if (own && !moved && P.length >= 2) {     // until the student moves it: flat through the middle, so they must tilt it
        var ym = P.reduce(function (a, p) { return a + p.y; }, 0) / P.length, span = R.x1 - R.x0;
        hand = [[R.x0 + .15 * span, ym], [R.x1 - .1 * span, ym]];
      }

      // grid + tick labels
      ctx.lineWidth = 1; ctx.strokeStyle = C.grid; ctx.fillStyle = C.muted; ctx.direction = 'ltr';
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      tx.ticks.forEach(function (v) {
        var x = Math.round(X(v)) + .5;
        ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, H - pad.b); ctx.stroke();
        ctx.fillText(PL.fmt(v, 3), x, H - pad.b + 6);
      });
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ty.ticks.forEach(function (v) {
        var y = Math.round(Y(v)) + .5;
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
        ctx.fillText(PL.fmt(v, 3), pad.l - 6, y);
      });
      // axes at the plot edge, and the zero lines when they are inside
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, H - pad.b); ctx.lineTo(W - pad.r, H - pad.b); ctx.stroke();

      // axis titles
      ctx.fillStyle = C.ink; ctx.font = '600 13px ' + C.font;
      ctx.direction = PL.lang() === 'ar' ? 'rtl' : 'ltr';
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(axisTitle(o.xLabel, o.xUnit), pad.l + (W - pad.l - pad.r) / 2, H - 6);
      ctx.save(); ctx.translate(14, pad.t + (H - pad.t - pad.b) / 2); ctx.rotate(-Math.PI / 2);
      ctx.textBaseline = 'middle'; ctx.fillText(axisTitle(o.yLabel, o.yUnit), 0, 0); ctx.restore();
      ctx.direction = 'ltr';

      ctx.save();
      ctx.beginPath(); ctx.rect(pad.l, pad.t, W - pad.l - pad.r, H - pad.t - pad.b); ctx.clip();

      // the student's own line, with a dashed slope triangle between the handles
      if (own && hand) {
        var L = ownLine();
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(X(tx.lo), Y(L.at(tx.lo))); ctx.lineTo(X(tx.hi), Y(L.at(tx.hi))); ctx.stroke();
        ctx.setLineDash([5, 4]); ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(X(L.x1), Y(L.y1)); ctx.lineTo(X(L.x2), Y(L.y1)); ctx.lineTo(X(L.x2), Y(L.y2)); ctx.stroke();
        ctx.setLineDash([]);
      }
      // fit line
      if (fit && !own) {
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(X(tx.lo), Y(fit.at(tx.lo))); ctx.lineTo(X(tx.hi), Y(fit.at(tx.hi))); ctx.stroke();
        if (state.triangle) triangle(ctx, C, P);
      }
      ctx.restore();   // points and error bars are never cut at the plot edge

      // error bars, then points (ink, with a white ring so overlaps stay readable)
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
      P.forEach(function (p) {
        var x = X(p.x), y = Y(p.y), cap = 4;
        if (PL.isNum(p.ey) && p.ey > 0) {
          ctx.beginPath(); ctx.moveTo(x, Y(p.y - p.ey)); ctx.lineTo(x, Y(p.y + p.ey));
          ctx.moveTo(x - cap, Y(p.y - p.ey)); ctx.lineTo(x + cap, Y(p.y - p.ey));
          ctx.moveTo(x - cap, Y(p.y + p.ey)); ctx.lineTo(x + cap, Y(p.y + p.ey)); ctx.stroke();
        }
        if (PL.isNum(p.ex) && p.ex > 0) {
          ctx.beginPath(); ctx.moveTo(X(p.x - p.ex), y); ctx.lineTo(X(p.x + p.ex), y);
          ctx.moveTo(X(p.x - p.ex), y - cap); ctx.lineTo(X(p.x - p.ex), y + cap);
          ctx.moveTo(X(p.x + p.ex), y - cap); ctx.lineTo(X(p.x + p.ex), y + cap); ctx.stroke();
        }
      });
      P.forEach(function (p, i) {
        ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), i === hover && !forPrint ? 6 : 4.5, 0, 2 * Math.PI);
        ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.bg; ctx.stroke();
      });

      if (own && hand) hand.forEach(function (h, i) {
        ctx.beginPath(); ctx.arc(X(h[0]), Y(h[1]), drag === i ? 12 : 10, 0, 2 * Math.PI);
        ctx.fillStyle = C.accent; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.bg; ctx.stroke();
      });

      if (!P.length) {
        ctx.fillStyle = C.muted; ctx.font = '14px ' + C.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.direction = PL.lang() === 'ar' ? 'rtl' : 'ltr';
        ctx.fillText(PL.t('lab.gEmpty'), pad.l + (W - pad.l - pad.r) / 2, pad.t + (H - pad.t - pad.b) / 2);
      }
      writeOut(P);
    }

    function axisTitle(key, unit) { return PL.t(key) + (unit ? '  (' + unit + ')' : ''); }

    // Slope from two points read off the line, at 20% and 80% of the data's x range
    function triangle(ctx, C, P) {
      if (P.length < 2) return;
      var xs = P.map(function (p) { return p.x; });
      var a = Math.min.apply(null, xs), b = Math.max.apply(null, xs);
      var x1 = a + .2 * (b - a), x2 = a + .8 * (b - a), y1 = fit.at(x1), y2 = fit.at(x2);
      ctx.save();
      ctx.setLineDash([5, 4]); ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(X(x1), Y(y1)); ctx.lineTo(X(x2), Y(y1)); ctx.lineTo(X(x2), Y(y2)); ctx.stroke();
      ctx.setLineDash([]);
      [[x1, y1], [x2, y2]].forEach(function (q) {
        ctx.beginPath(); ctx.arc(X(q[0]), Y(q[1]), 5, 0, 2 * Math.PI);
        ctx.fillStyle = C.bg; ctx.fill(); ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.stroke();
      });
      ctx.fillStyle = C.ink; ctx.font = '12px ' + C.font; ctx.direction = 'ltr';
      ctx.textAlign = 'center'; ctx.textBaseline = y2 > y1 ? 'top' : 'bottom';
      ctx.fillText('Δx = ' + PL.fmt(x2 - x1, 3), (X(x1) + X(x2)) / 2, Y(y1) + (y2 > y1 ? 6 : -6));
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('Δy = ' + PL.fmt(y2 - y1, 3), X(x2) + 8, (Y(y1) + Y(y2)) / 2);
      ctx.restore();
      triangle.pts = { x1: x1, y1: y1, x2: x2, y2: y2 };
    }

    function writeOut(P) {
      out.innerHTML = '';
      if (own) {
        var L = ownLine();
        if (!L) { out.appendChild(PL.el('p', 'pl-hint', PL.t('lab.gNeed'))); return; }
        var p = PL.el('p', 'pl-res');
        p.appendChild(PL.el('span', 'pl-res-k', PL.t('lab.gOwnPts')));
        p.appendChild(PL.el('span', 'ltr pl-res-v', '(' + PL.fmt(L.x1, 4) + ', ' + PL.fmt(L.y1, 4) + ')   (' + PL.fmt(L.x2, 4) + ', ' + PL.fmt(L.y2, 4) + ')'));
        out.appendChild(p);
        if (o.help !== false) out.appendChild(PL.el('p', 'pl-hint', PL.t('lab.gOwnHelp')));   // off when the page says it above the graph
        return;
      }
      if (!state.fit) return;
      if (!fit) { out.appendChild(PL.el('p', 'pl-hint', PL.t('lab.gNeed'))); return; }
      var su = o.slopeUnit ? ' ' + o.slopeUnit : '';
      function line(label, value) {
        var p = PL.el('p', 'pl-res');
        p.appendChild(PL.el('span', 'pl-res-k', PL.t(label)));
        p.appendChild(PL.el('span', 'ltr pl-res-v', value));
        out.appendChild(p);
      }
      line('lab.gSlope', 'm = ' + PL.fmtU(fit.m, fit.um) + su);
      if (!fit.origin) line('lab.gIntercept', 'b = ' + PL.fmtU(fit.c, fit.uc) + (o.yUnit ? ' ' + o.yUnit : ''));
      if (fit.weighted) line('lab.gChi', 'χ²/dof = ' + PL.fmt(fit.chi2r, 3) + '  (n = ' + fit.n + ')');
      else line('lab.gR2', 'R² = ' + PL.fmt(fit.r2, 4) + '  (n = ' + fit.n + ')');
      if (state.triangle && triangle.pts && P.length >= 2) {
        var q = triangle.pts;
        line('lab.gFromLine', '(' + PL.fmt(q.y2, 4) + ' − ' + PL.fmt(q.y1, 4) + ') / (' + PL.fmt(q.x2, 4) + ' − ' + PL.fmt(q.x1, 4) + ') = ' + PL.fmt((q.y2 - q.y1) / (q.x2 - q.x1), 4));
      }
      out.appendChild(PL.el('p', 'pl-hint', PL.t(fit.weighted ? 'lab.gWeighted' : 'lab.gUnweighted')));
      if (fit.scaled) out.appendChild(PL.el('p', 'pl-hint', PL.t('lab.gScaled')));
    }

    /* ---------- hover / tap: show the nearest point ---------- */
    function grab(ev) {                // the student's line: press on a handle to move it
      if (!own || !hand) return false;
      var r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top, best = -1, bd = 30 * 30;
      hand.forEach(function (h, i) { var dx = X(h[0]) - mx, dy = Y(h[1]) - my, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } });
      if (best < 0) return false;
      drag = best; moved = true; tip.hidden = true;
      try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
      ev.preventDefault(); draw(); return true;
    }
    function move(ev) {
      var r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top, b = box0;
      var x = b.x0 + (mx - pad.l) / sx, y = b.y0 + (H - pad.b - my) / sy;
      x = Math.max(b.x0, Math.min(b.x1, x)); y = Math.max(b.y0, Math.min(b.y1, y));
      var other = hand[1 - drag][0], gap = (b.x1 - b.x0) * .04;
      if (Math.abs(x - other) < gap) x = other + (x >= other ? gap : -gap);   // keep the two handles apart
      hand[drag] = [x, y]; draw();
      if (o.onLine) o.onLine(ownLine());
    }
    function release() { if (drag < 0) return; drag = -1; moved = true; saveHand(); draw(); if (o.onLine) o.onLine(ownLine()); }
    if (own) {
      cv.style.touchAction = 'none';
      cv.addEventListener('pointerdown', function (ev) { grab(ev); });
      cv.addEventListener('pointerup', release);
      cv.addEventListener('pointercancel', release);
    }

    function onHandle(mx, my) {
      return own && hand && hand.some(function (h) { var dx = X(h[0]) - mx, dy = Y(h[1]) - my; return dx * dx + dy * dy < 30 * 30; });
    }
    function near(ev) {
      if (drag >= 0) { move(ev); return; }
      var r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top;
      if (own) cv.style.cursor = onHandle(mx, my) ? 'grab' : '';
      if (onHandle(mx, my)) { tip.hidden = true; if (hover >= 0) { hover = -1; draw(); } return; }
      var P = pts(), best = -1, bd = 24 * 24;
      P.forEach(function (p, i) { var dx = X(p.x) - mx, dy = Y(p.y) - my, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } });
      if (best !== hover) { hover = best; draw(); }
      if (best < 0) { tip.hidden = true; return; }
      var p = P[best];
      tip.textContent = '';
      tip.appendChild(PL.el('span', 'ltr', 'x = ' + (PL.isNum(p.ex) ? PL.fmtU(p.x, p.ex) : PL.fmt(p.x))));
      tip.appendChild(document.createElement('br'));
      tip.appendChild(PL.el('span', 'ltr', 'y = ' + (PL.isNum(p.ey) ? PL.fmtU(p.y, p.ey) : PL.fmt(p.y))));
      tip.hidden = false;
      var left = Math.min(Math.max(X(p.x) - tip.offsetWidth / 2, 4), W - tip.offsetWidth - 4);
      tip.style.left = left + 'px';
      tip.style.top = Math.max(4, Y(p.y) - tip.offsetHeight - 12) + 'px';
    }
    cv.addEventListener('pointermove', near);
    cv.addEventListener('pointerdown', function (ev) { if (drag < 0) near(ev); });
    cv.addEventListener('pointerleave', function () { hover = -1; tip.hidden = true; draw(); });

    if (window.ResizeObserver) new ResizeObserver(size).observe(box);
    else window.addEventListener('resize', size);
    document.addEventListener('langchange', function () { build(); draw(); });
    document.addEventListener('themechange', function () { draw(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && host.classList.contains('is-big')) { host.classList.remove('is-big'); document.body.classList.remove('pl-noscroll'); build(); size(); }
    });
    build(); size();

    return {
      update: function (r) { rows = r || []; draw(); },
      result: function () { return own ? ownLine() : fit; },
      bestFit: function () { return fit; },
      resetLine: function () { hand = null; moved = false; if (HKEY) try { localStorage.removeItem(HKEY); } catch (e) {} draw(); },
      settings: function () { return Object.assign({}, state); },
      slopeUnit: o.slopeUnit || '',
      // A sharp picture for the report, drawn at a fixed size
      image: function () {
        var keep = { W: W, H: H, dpr: dpr, hover: hover };
        W = 720; H = 440; dpr = 2; hover = -1;
        cv.width = W * dpr; cv.height = H * dpr;
        draw(true);
        var url = cv.toDataURL('image/png');
        W = keep.W; H = keep.H; dpr = keep.dpr; hover = keep.hover;
        size();
        return url;
      }
    };
  };
})();
