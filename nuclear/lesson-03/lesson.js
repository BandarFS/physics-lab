/* ============================================================
   05.1.03 Lesson 03: size and mass of the nucleus. Wires the page:
     figures.js   clay balls, electron scattering, balance
     size.js      R against A^(1/3)          spectro.js   mass spectrometer
     PL.Check / PL.Done / PL.Steps / PL.Tap / PL.Quiz     shared tools
   What comes after an answer stays hidden until that answer is right.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL, L = window.L03, OP = PL.Steps.op, all = [];
  function $(id) { return document.getElementById(id); }
  function math(e) { if (window.PL_math) PL_math.render(e); }

  PL.Redo($('redo'), { labId: 'l03', lesson: true });   // before the other tools: it looks for saved answers

  // the words under a question; written again only when they change
  var said = {};
  function fb(id, key, good) {
    var now = key + PL.lang(); if (said[id] === now) return; said[id] = now;
    var p = $(id); p.textContent = key ? PL.t(key) : ''; p.classList.toggle('is-ok', !!key && !!good); p.classList.toggle('is-wrong', !!key && !good); if (key) math(p);
  }
  function box(id, want, tol) {
    var c = PL.Check($(id), { id: 'l03-' + id, want: typeof want === 'function' ? want : function () { return want; }, tol: function (w) { return typeof tol === 'function' ? tol(w) : tol || 0; }, onChange: function () { update(); } });
    all.push(c); return c;
  }
  function rel(p) { return function (w) { return Math.abs(w) * p; }; }

  /* ---------- 1. clay ---------- */
  var pressed = false, one = false, clay = L.Clay($('clay')), CK = 'physicslab.l03.clay';
  try { pressed = localStorage.getItem(CK) === '1'; } catch (e) {}
  PL.Tap($('clayQ'), { id: 'l03-clay', q: 'l03.clayQ', opts: ['l03.clay8', 'l03.clay4', 'l03.clay2'], onPick: function (yes) { $('press').disabled = !yes; } });
  if (pressed) { one = true; clay.set(true); $('clayQ').classList.add('is-shut'); }
  $('press').addEventListener('click', function () {
    $('press').disabled = true; $('clayQ').classList.add('is-shut');
    // the button turns eight balls into one and back, as often as the student likes; the explanation stays
    clay.press(!one, function () { one = !one; pressed = true; try { localStorage.setItem(CK, '1'); } catch (e) {} $('press').disabled = false; update(); });
  });

  /* ---------- 2. electrons ---------- */
  L.Scatter($('scatter'));
  var lam = box('lam', L.HC / L.E_EL, .06), small = box('small', 'yes');

  /* ---------- 3. size ---------- */
  var size = L.Size($('size'), { onDone: update });
  var cub = box('cub', Math.cbrt(238), .03), ru = box('ru', L.R0 * Math.cbrt(238), .06);

  /* ---------- 4. density ---------- */
  var den = PL.Steps($('den'), { id: 'l03-den', onDone: update, steps: [
    { say: 'l03.d1', tex: 'M = A\\,u' },
    { say: 'l03.d2', tex: 'V = \\tfrac{4}{3}\\pi R^3' },
    { say: 'l03.d3', tex: 'V = \\tfrac{4}{3}\\pi \\left(' + OP('r_0 A^{1/3}') + '\\right)^3 = \\tfrac{4}{3}\\pi r_0^3 A' },
    { say: 'l03.d4', tex: '\\rho = \\frac{M}{V} = \\frac{\\cancel{A}\\,u}{\\tfrac{4}{3}\\pi r_0^3\\,\\cancel{A}}' },
    { say: 'l03.d5', tex: '\\rho = \\frac{1.66\\times10^{-27}}{\\tfrac{4}{3}\\pi\\,(1.2\\times10^{-15})^3} \\approx 2.3\\times10^{17}\\ \\mathrm{kg/m^3}' }] });

  /* ---------- 5. mass spectrometer: every number follows the student's own shot ---------- */
  var spec = L.Spectro($('spectro'), { onShot: function () { hideHow(); all.forEach(function (c) { c.test(); }); update(); } });
  function reading() { return spec.shot() ? +L.diam(L.CL[0].m, spec.shot()).toFixed(1) : NaN; }     // cm, as the page shows it
  function mass() { return L.Q * spec.shot() * (reading() / 200) / (L.E / L.B1); }
  var c1 = box('c1', 5, .03), c2 = box('c2', function () { return reading() / 200; }, rel(.006)), c3 = box('c3', function () { return mass() / 1e-26; }, rel(.015)),
    c4 = box('c4', function () { return mass() / L.U; }, rel(.015)), c5 = box('c5', 35);
  var chain = [c1, c2, c3, c4, c5], wrong = 0;
  function hideHow() { $('howBox').hidden = true; wrong = 0; }
  function openHow() {
    if (!$('howBox').hidden) return;
    var host = PL.el('div'); $('howIn').innerHTML = ''; $('howIn').appendChild(host); $('howBox').hidden = false; $('how').hidden = true;
    PL.Steps(host, { onDone: function () { hideHow(); update(); $('c3').focus(); }, steps: [
      { say: 'l03.h1x', tex: 'q v B_2 = \\frac{m v^2}{r}' },
      { say: 'l03.h2x', tex: OP('r\\times') + ' q v B_2 = \\cancel{' + OP('r') + '}\\times\\frac{m v^2}{\\cancel{r}}' },
      { say: 'l03.h3x', tex: '\\frac{q \\cancel{v} B_2 r}{' + OP('v^{\\cancel{2}}') + '} = \\frac{m \\cancel{v^2}}{\\cancel{' + OP('v^2') + '}} \\;\\Rightarrow\\; m = \\frac{q B_2 r}{v}' },
      { say: 'l03.h4x', tex: 'm = \\frac{1.602\\times10^{-19}\\times ' + spec.shot().toFixed(2) + '\\times ' + (reading() / 200).toFixed(3) + '}{5.0\\times10^{4}} = \\;?' }] });
  }
  $('how').addEventListener('click', openHow);
  $('c3').addEventListener('change', function () { if (c3.filled() && !c3.ok() && ++wrong >= 2) openHow(); });

  /* ---------- 6. missing mass ---------- */
  var tilt = L.Balance($('balance')), first = true, sum = 2 * L.M_H + 2 * L.M_N;
  var m1 = box('m1', sum, .0004), m2 = box('m2', sum - L.M_HE, .0005);

  /* ---------- what shows, and the circles ---------- */
  function update() {
    if (!m2) return;                                   // still building
    $('press').textContent = PL.t(one ? 'l03.split' : 'l03.press');
    $('clayAfter').hidden = !pressed;

    var d2 = lam.ok() && small.ok(); $('smallQ').hidden = !lam.ok(); fb('fb2', d2 ? 'l03.fb2' : null, true);

    var line = size.ok(), side = size.side(), d3 = line && cub.ok() && ru.ok();
    fb('fbR0', line ? 'l03.r0Ok' : side < 0 ? 'l03.r0Low' : side > 0 ? 'l03.r0High' : null, line);
    $('uBox').hidden = !line; fb('fb3', d3 ? 'l03.fb3' : null, true); size.extra(d3);

    $('denAfter').hidden = !den.done();

    var B = spec.shot(), open = !!B, i;
    $('calc').hidden = !B; $('calcWait').hidden = !!B;
    if (B) { $('given').innerHTML = PL.t('l03.given', { B: B.toFixed(2) }); $('c2say').innerHTML = PL.t('l03.c2', { D: reading().toFixed(1) }); }
    for (i = 0; i < 5; i++) { $('st' + (i + 1)).hidden = !open; open = open && chain[i].ok(); }
    var d5 = open; if (c3.ok()) $('howBox').hidden = true;
    $('how').hidden = c3.ok() || !$('howBox').hidden;
    fb('fb5', d5 ? 'l03.fb5' : null, true); $('isoBox').hidden = !d5; spec.names(d5);

    $('m2Q').hidden = !m1.ok();
    var d6 = m1.ok() && m2.ok(); fb('fb6', d6 ? 'l03.fb6' : null, true); $('mAfter').hidden = !d6; tilt(d6, first); first = false;

    PL.Done('s2', d2); PL.Done('s3', d3); PL.Done('s5', d5); PL.Done('s6', d6);
  }
  document.addEventListener('langchange', function () { said = {}; update(); });
  update();

  PL.Quiz($('quiz'), { questions: [
    { q: 'l03.q1', opts: ['l03.q1b', 'l03.q1a', 'l03.q1c'], right: 1, exp: 'l03.q1e' },
    { q: 'l03.q2', opts: ['l03.q2a', 'l03.q2b', 'l03.q2c'], right: 2, exp: 'l03.q2e' },
    { q: 'l03.q3', opts: ['l03.q3a', 'l03.q3b', 'l03.q3c'], right: 1, exp: 'l03.q3e' },
    { q: 'l03.q4', opts: ['l03.q4b', 'l03.q4a', 'l03.q4c'], right: 0, exp: 'l03.q4e' }] });
})();
