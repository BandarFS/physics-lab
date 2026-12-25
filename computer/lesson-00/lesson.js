/* 09.1.00 Computer lesson 00: answer boxes (PL.Check, D39) and Test yourself (PL.Quiz). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, D = window.C00_DATA;
  window.PL.Redo($('redo'), { labId: 'c00', lesson: true });   // before the boxes: it looks for saved answers
  function rel(p) { return function (w) { return Math.abs(w) * p; }; }
  function box(id, want, tol) { return window.PL.Check($(id), { id: 'c00-' + id, want: function () { return want; }, tol: tol, onChange: update }); }
  function fb(id, key) { var p = $(id); p.textContent = key ? window.PL.t(key) : ''; p.className = 'pl-fb' + (key ? ' is-ok' : ''); }

  var q1a = box('q1a', D.dieSide / D.gatePitch, rel(0.01));           // 0.01 / 50e-9 = 200 000
  var q1b = box('q1b', 2, rel(0.02));                                 // km
  var q2 = box('q2a', D.gatePitch / D.siBond, rel(0.03));             // 50 / 0.235 = 213
  var a1 = box('a1a', D.zen2Area * 1e18 / D.zen2Transistors, rel(0.03)); // nm² for each transistor
  var a2 = box('a1b', Math.sqrt(D.zen2Area * 1e18 / D.zen2Transistors), rel(0.03));

  function update() {
    if (!a2) return; // still setting up
    var d1 = q1a.ok() && q1b.ok(), d2 = q2.ok();
    fb('fb1', d1 ? 'c00.q1Ok' : null); fb('fb2', d2 ? 'c00.q2Ok' : null); fb('fb3', a1.ok() && a2.ok() ? 'c00.a1Ok' : null);
    window.PL.Done('q1', d1); window.PL.Done('q2', d2);
  }
  window.PL.Quiz($('quiz'), { questions: [
    { q: 'c00.z1', opts: ['c00.z1a', 'c00.z1b', 'c00.z1c'], right: 1, exp: 'c00.z1e' },
    { q: 'c00.z2', opts: ['c00.z2a', 'c00.z2b', 'c00.z2c'], right: 2, exp: 'c00.z2e' },
    { q: 'c00.z3', opts: ['c00.z3a', 'c00.z3b', 'c00.z3c'], right: 0, exp: 'c00.z3e' }
  ] });
  document.addEventListener('langchange', update);
  update();
})();
