/* ============================================================
   03.1.04 Physics 101, Lab 04, question 6: hit the ship (Bandar's idea, 2026-12-29).
   Round 1: the ship is at anchor, the student works out the ANGLE.
   Round 2: it sails to us. The angle is given; four small steps: where the ball lands (R),
   how long it flies (T), how far the ship goes in that time (d = u T), so where the ship is when we fire: x = R + d.
   A buoy shows R on the sea once it is right (Bandar found the first wording unclear, 2026-12-29).
   The loading of the ship is the clock (40 s, then 3 minutes). When it ends the ship fires at us
   and comes back with the same numbers, so no work and no mark is lost.
   «Show me the method» (Bandar, 2026-12-29) opens the steps at any time, as two wrong tries do.
   The clock waits until «Got it». The steps end with "= ?": the student works out every number.
     var sea = PL.Sea(host, { id: 'p101lab04-v1', onChange: fn });
     sea.set({ v, D, th, u, start })   this student's numbers
     sea.ok()   sea.reset()   sea.numbers()   sea.answers()  → { th, R, T, d, x } as typed
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, G = 9.81, D2R = Math.PI / 180, LOAD = { 1: 40, 2: 180 };       // seconds; round 1 is one sum and its numbers show before the clock starts (Bandar)

  PL.Sea = function (host, o) {
    var KEY = 'physicslab.guess.' + o.id + '-sea', N = { v: 50, D: 200, th: 30, u: 5, start: 280 }, round = 1, miss = 0, wrong = 0, found = [], done = {};
    try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    function save() { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} }
    function u(x, d, unit) { return PL.iso(x.toFixed(d) + (unit === '°' ? '°' : ' ' + unit)); }
    function R2() { return N.v * N.v * Math.sin(2 * N.th * D2R) / G; }
    function T2() { return 2 * N.v * Math.sin(N.th * D2R) / G; }

    host.classList.add('sea');
    host.innerHTML = '<div class="sea-tabs"><button class="pl-chip" type="button"></button><button class="pl-chip" type="button"></button></div><p class="sea-say"></p><div class="sea-pic"></div><p class="pl-fb sea-fb" aria-live="polite"></p>' +
      '<div class="sea-row"><div class="sea-q"></div><div class="sea-q"></div><div class="sea-act"><button class="btn btn-primary pl-btn" type="button"></button><button class="btn btn-ghost pl-btn sea-2nd" type="button"></button><button class="btn btn-ghost pl-btn sea-how" type="button"></button></div></div><div class="sea-coach"><p></p><div></div></div>';
    function $(s) { return host.querySelector(s); }
    var tabs = host.querySelectorAll('.sea-tabs button'), qs = host.querySelectorAll('.sea-q'), act = $('.sea-act .btn-primary'), alt = $('.sea-2nd'), how = $('.sea-how'), coach = $('.sea-coach'), names = [];
    function field(box, key, sym, unit) {
      var l = PL.el('label', 'sea-f'), n = PL.el('span'), r = PL.el('span', 'sea-u'), i = PL.el('input', 'pl-box');
      names.push([n, key]); r.appendChild(PL.el('span', null, sym + ' =')); r.appendChild(i); r.appendChild(PL.el('span', null, unit)); l.appendChild(n); l.appendChild(r); box.appendChild(l);
      i.dir = 'ltr'; i.inputMode = 'decimal'; i.autocomplete = 'off'; return i;
    }
    var iTh = field(qs[0], 'j04.aTh', 'θ', '°'), iR = field(qs[1], 'j04.aR', 'R', 'm'), iT = field(qs[1], 'j04.aT', 'T', 's'), iD = field(qs[1], 'j04.aD', 'd', 'm'), iX = field(qs[1], 'j04.aX', 'x', 'm');
    var bR = PL.Check(iR, { id: o.id + '-seaR', want: R2, tol: function (w) { return w * .006; }, onChange: function () { ui(); } });
    var bT = PL.Check(iT, { id: o.id + '-seaT', want: T2, tol: function () { return .06; }, onChange: function () { ui(); } });
    var bD = PL.Check(iD, { id: o.id + '-seaD', want: function () { return N.u * T2(); }, tol: function (w) { return w * .02; }, onChange: function () { ui(); } });
    if (done.th) iTh.value = done.th; if (done.x) iX.value = done.x;
    var last = null, ship = PL.Ship($('.sea-pic'), { onShot: shot, onTimeout: function () { fb('late', {}, false); }, onPhase: ui });

    function fb(key, data, ok) { last = [key, data, ok]; var f = $('.sea-fb'); f.innerHTML = key ? PL.t('j04.' + key, data) : ''; f.className = 'pl-fb sea-fb' + (ok === true ? ' is-ok' : ok === false ? ' is-wrong' : ''); }
    function ui() {
      if (!ship) return;
      var ph = ship.phase(), busy = !/^(ready|load|won|down)$/.test(ph), more = ph === 'won' && round === 1 && found.length < 2;
      act.disabled = busy; act.textContent = PL.t(ph === 'ready' ? 'j04.go' : ph === 'won' ? (round === 1 ? 'j04.toR2' : done.th ? 'j04.replay' : 'j04.r1') : ph === 'down' ? 'j04.again' : round === 1 ? 'j04.fire' : 'j04.fire2');
      how.hidden = !coach.hidden || ph === 'won' || busy; how.textContent = PL.t('j04.how'); ship.hold(!coach.hidden);
      alt.hidden = !more; alt.textContent = PL.t('j04.second');
      [iTh, iX, iR, iT, iD].forEach(function (i) { i.disabled = busy; });
      ship.buoy(round === 2 && bR.ok() ? R2() : NaN);
      for (var i = 0; i < 2; i++) { tabs[i].textContent = PL.t('j04.r' + (i + 1)) + (done[i ? 'x' : 'th'] ? ' ✓' : ''); tabs[i].setAttribute('aria-pressed', String(round === i + 1)); tabs[i].disabled = busy; qs[i].hidden = round !== i + 1; }
    }
    function words() {
      names.forEach(function (n) { n[0].textContent = PL.t(n[1]); });
      $('.sea-say').innerHTML = PL.t(round === 1 ? 'j04.s1' : 'j04.s2', { D: u(N.D, 0, 'm'), v: u(N.v, 0, 'm/s'), u: u(N.u, 0, 'm/s'), th: u(N.th, 0, '°') });
      if (last) fb.apply(null, last); if (!coach.hidden) { coach.hidden = true; steps(); } ui();
    }
    function start(r) {
      round = r; miss = wrong = 0; found = []; coach.hidden = true; last = null;
      ship.set(r === 1 ? { kind: 'angle', v: N.v, D: N.D, load: LOAD[1] } : { kind: 'sail', v: N.v, th: N.th, u: N.u, start: N.start, load: LOAD[2] });
      fb(''); words();
    }
    function shot(r) {
      var d = { R: u(r.R, 0, 'm'), T: u(r.T, 2, 's'), d: u(Math.abs(r.R - r.ship), 0, 'm'), x: u(r.ship, 0, 'm'), m: u(r.at - r.ship, 0, 'm') };
      if (r.hit) coach.hidden = true;
      if (r.hit && round === 1) {
        var far = found.length && Math.abs(found[0] - r.th) > 12;
        if (!found.length || far) found.push(r.th);
        if (!done.th) { done.th = PL.tidy(iTh.value); save(); }
        fb(found.length === 2 ? 'hit1b' : far === false ? 'hit1c' : 'hit1', d, true);
      } else if (r.hit) { if (!done.x) { done.x = PL.tidy(iX.value); save(); } fb('hit2', d, true); }
      else { miss++; fb(round === 2 ? 'miss2' : r.R < r.ship ? 'short' : 'long', d, false); if (miss >= 2) steps(); }
      ui(); if (o.onChange) o.onChange();
    }
    function steps() {
      if (!coach.hidden) return;
      var op = PL.Steps.op, box = PL.el('div'); coach.hidden = false; coach.lastChild.innerHTML = ''; coach.lastChild.appendChild(box); coach.firstChild.textContent = PL.t(round === 1 ? 'j04.help1' : 'j04.help2');
      PL.Steps(box, { onDone: function () { coach.hidden = true; ui(); (round === 1 ? iTh : [iR, iT, iD].filter(function (i, k) { return ![bR, bT, bD][k].ok(); })[0] || iX).focus(); }, steps: round === 1 ? [
        { say: 'j04.d1', tex: 'R = \\frac{v_0^2}{g}\\,\\sin 2\\theta' },
        { say: 'j04.d2', tex: op('g\\times') + ' R = \\cancel{' + op('g') + '}\\times\\frac{v_0^2}{\\cancel{g}}\\,\\sin 2\\theta \\;\\Rightarrow\\; gR = v_0^2\\,\\sin 2\\theta' },
        { say: 'j04.d3', tex: '\\frac{gR}{' + op('v_0^2') + '} = \\frac{\\cancel{v_0^2}\\,\\sin 2\\theta}{\\cancel{' + op('v_0^2') + '}} \\;\\Rightarrow\\; \\sin 2\\theta = \\frac{gR}{v_0^2}' },
        { say: 'j04.d4', tex: op('\\sin^{-1}') + '(\\sin 2\\theta) = ' + op('\\sin^{-1}') + '\\!\\left(\\frac{gR}{v_0^2}\\right) \\;\\Rightarrow\\; 2\\theta = \\sin^{-1}\\!\\left(\\frac{gR}{v_0^2}\\right)' },
        { say: 'j04.d5', tex: '\\frac{\\cancel{2}\\,\\theta}{\\cancel{' + op('2') + '}} = \\frac{\\sin^{-1}\\!\\left(\\frac{gR}{v_0^2}\\right)}{' + op('2') + '} \\;\\Rightarrow\\; \\theta = \\frac{1}{2}\\,\\sin^{-1}\\!\\left(\\frac{gR}{v_0^2}\\right)' },
        { say: 'j04.d6', tex: '\\theta = \\frac{1}{2}\\,\\sin^{-1}\\!\\left(\\frac{9.81\\times ' + N.D + '}{' + N.v + '^2}\\right) = \\;?' }] : [
        { say: 'j04.e1', tex: 'R = \\frac{v_0^2}{g}\\,\\sin 2\\theta = \\frac{' + N.v + '^2}{9.81}\\,\\sin ' + 2 * N.th + '^\\circ' },
        { say: 'j04.e2', tex: 'T = \\frac{2 v_0 \\sin\\theta}{g} = \\frac{2\\times ' + N.v + '\\times\\sin ' + N.th + '^\\circ}{9.81}' },
        { say: 'j04.e3', tex: 'd = u\\,T = ' + N.u + '\\times T' },
        { say: 'j04.e4', tex: 'x = R + d = \\;?' }] });
      ui();
    }
    // two wrong values of R, T or d open the steps too
    [[iR, bR], [iT, bT], [iD, bD]].forEach(function (p) { p[0].addEventListener('change', function () { if (p[1].filled() && !p[1].ok() && ++wrong >= 2) steps(); }); });
    function press() {
      var ph = ship.phase(), v;
      if (ph === 'ready') { ship.begin(); fb(''); return ui(); }
      if (ph === 'won') { start(round === 2 && !done.th ? 1 : 2); return; }
      if (ph === 'down') { ship.again(true); fb(''); return ui(); }
      if (ph !== 'load') return;
      if (round === 1) { v = PL.parse(iTh.value); if (!(v >= 5 && v <= 85)) return fb('badTh', {}, false); ship.fire(v); fb('fly'); }
      else {
        if (!bR.ok() || !bT.ok() || !bD.ok()) return fb('needSteps', {}, false);
        v = PL.parse(iX.value); if (!(v >= 40 && v <= N.start)) return fb('badX', { s: u(N.start, 0, 'm') }, false);
        ship.fire(v); fb('sail', { d: u(v, 0, 'm') });
      }
      ui();
    }
    act.addEventListener('click', press);
    alt.addEventListener('click', function () { ship.again(true); iTh.value = ''; iTh.focus(); fb(''); ui(); });
    [iTh, iX].forEach(function (i) { i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); press(); } }); });
    iTh.addEventListener('input', function () { var v = PL.parse(iTh.value); if (v >= 5 && v <= 85) ship.aim(v); });
    how.addEventListener('click', function () { steps(); coach.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    [0, 1].forEach(function (i) { tabs[i].addEventListener('click', function () { if (round !== i + 1) start(i + 1); }); });
    document.addEventListener('langchange', words);
    function ok() { return !!done.th && !!done.x && bR.ok() && bT.ok() && bD.ok(); }
    return {
      set: function (n) { N = n; bR.test(); bT.test(); bD.test(); start(done.th ? 2 : 1); if (ok()) fb('seaDone', {}, true); },
      ok: ok, numbers: function () { return N; }, ship: ship,
      answers: function () { return { th: done.th, R: PL.tidy(iR.value), T: PL.tidy(iT.value), d: PL.tidy(iD.value), x: done.x }; },
      reset: function () { done = {}; try { localStorage.removeItem(KEY); } catch (e) {} iTh.value = iX.value = ''; bR.clear(); bT.clear(); bD.clear(); start(1); }
    };
  };
})();
