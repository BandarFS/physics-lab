/* ============================================================
   03.1.02 Physics 101, Lab 02: three balls (question 1).
   Steel, aluminium and plastic, the same size, dropped from the same height:
   does the mass change the fall time? The student picks a ball, drops it on the
   shared apparatus, reads the timer and types the time. One drop per ball is enough.
   The engine works out the air (js/engines/freefall.js), so the plastic ball is
   really a little late: about half a millisecond from 40 cm.

     var balls = PL.Balls(host, {
       id: 'saved-name',
       onPick: function (ball) { … }    // put this ball on the apparatus; false = not now, a ball is falling
       onChange: function () { … }      // a time was typed
     });
     balls.got(ball, t)    the timer read t (s) for this ball
     balls.pick(ball)      choose a ball; balls.none() = no ball chosen
     balls.next()          the first ball without a right time, or null
     balls.ok()            all three times are right
     balls.times()         the three typed times, in the order of PL.Balls.LIST
     balls.say(t)          the words under the apparatus after a drop of the chosen ball
     balls.snapshot()      the table for the report, like PL.Table
     balls.reset()         a new student
   ⚠️ VERIFY: the plastic is taken as nylon, 1.14 g/cm³. The thin steel piece on the aluminium
   and plastic balls (the magnet does not hold them without it) is left out of the masses.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, D = 0.02;                     // all balls: 2 cm across
  // rho in kg/m³. look: light, middle and dark colour of the ball; cap: the steel piece on top
  var LIST = [
    { key: 'steel', name: 'f02.bSteel', d: D, rho: 7850 },
    { key: 'alu', name: 'f02.bAlu', d: D, rho: 2700, cap: true, look: ['#FFFFFF', '#E3E7EC', '#A9B0BA', '#8A919C'] },
    { key: 'plastic', name: 'f02.bPlastic', d: D, rho: 1140, cap: true, look: ['#FFE9D2', '#F2A45C', '#CF6F24', '#A9561A'] }
  ];
  LIST.forEach(function (b) { b.g = b.rho * Math.PI * Math.pow(b.d, 3) / 6 * 1000; });   // mass in grams

  PL.Balls = function (host, o) {
    var KEY = 'physicslab.table.' + o.id, seen = {}, now = null;
    try { seen = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    function save() { try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) {} }

    var row = PL.el('div', 'pl-tap-row'), wrap = PL.el('div', 'pl-table-wrap lab-gap'), T = PL.el('table', 'pl-table ball-table'), fb = PL.el('p', 'pl-fb');
    fb.setAttribute('aria-live', 'polite');
    host.appendChild(row); wrap.appendChild(T); host.appendChild(wrap); host.appendChild(fb);
    var boxes = LIST.map(function (b) {
      var i = PL.el('input', 'pl-box');
      // the ball may be dropped more than once: any time the timer showed for it is right
      b.box = PL.Check(i, { id: o.id + '-' + b.key, tol: function () { return 0.00001; }, want: function () {
        var v = PL.parse(i.value), list = seen[b.key] || [];
        return list.length ? list.reduce(function (a, t) { return Math.abs(t - v) < Math.abs(a - v) ? t : a; }) : NaN;
      }, onChange: function () { words(); if (o.onChange) o.onChange(b.box.ok() ? b : null); } });
      return i;
    });
    function name(b) { return PL.t(b.name); }
    function words() {
      var bad = LIST.filter(function (b) { return b.box.filled() && !b.box.ok(); })[0];
      fb.className = 'pl-fb' + (bad ? ' is-wrong' : '');
      fb.textContent = bad ? PL.t(seen[bad.key] ? 'f02.fbBall' : 'f02.fbBallNo', { b: name(bad) }) : '';
    }
    function render() {
      row.innerHTML = '';
      LIST.forEach(function (b) {
        var c = PL.el('button', 'pl-chip', name(b)); c.type = 'button';
        c.setAttribute('aria-pressed', b === now ? 'true' : 'false');
        c.addEventListener('click', function () { pick(b); });
        row.appendChild(c);
      });
      T.innerHTML = '';
      var th = PL.el('thead'), tr = PL.el('tr'), tb = PL.el('tbody');
      [['f02.colBall'], ['f02.colM', 'g'], ['f02.colT', 's']].forEach(function (h) {
        var x = PL.el('th', null, PL.t(h[0])); if (h[1]) { x.appendChild(document.createElement('br')); x.appendChild(PL.el('span', 'ltr pl-unit', '(' + h[1] + ')')); } tr.appendChild(x);
      });
      th.appendChild(tr); T.appendChild(th); T.appendChild(tb);
      LIST.forEach(function (b, k) {
        var r = PL.el('tr', b === now ? 'is-now' : null), m = PL.el('td'), t = PL.el('td');
        r.appendChild(PL.el('td', null, name(b))); m.appendChild(PL.el('span', 'ltr', b.g.toFixed(1))); r.appendChild(m);
        boxes[k].setAttribute('aria-label', PL.t('f02.colT') + ': ' + name(b));
        t.appendChild(boxes[k]); r.appendChild(t); tb.appendChild(r);
      });
      words();
    }
    function pick(b) { if (o.onPick && o.onPick(b) === false) return; now = b; render(); }
    document.addEventListener('langchange', render);
    render();

    return {
      pick: pick,
      none: function () { now = null; render(); },
      got: function (b, t) { (seen[b.key] = seen[b.key] || []).push(t); save(); b.box.test(); words(); },
      next: function () { return LIST.filter(function (b) { return !b.box.ok(); })[0] || null; },
      ok: function () { return LIST.every(function (b) { return b.box.ok(); }); },
      times: function () { return LIST.map(function (b) { return b.box.value(); }); },
      say: function (t) { return PL.t('f02.ballDone', { b: name(now), t: PL.iso(t.toFixed(4) + ' s') }); },
      reset: function () { seen = {}; save(); LIST.forEach(function (b) { b.box.clear(); }); words(); },
      snapshot: function () {
        return { head: [{ label: PL.t('f02.colBall'), unit: '' }, { label: PL.t('f02.colM'), unit: 'g' }, { label: PL.t('f02.colT'), unit: 's' }],
          body: LIST.map(function (b) { return [name(b), b.g.toFixed(1), b.box.value().toFixed(4)]; }) };
      }
    };
  };
  PL.Balls.LIST = LIST;
})();
