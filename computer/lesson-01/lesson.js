/* 09.1.01 Computer lesson 01: answer boxes (PL.Check, D39) and Test yourself (PL.Quiz). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, D = window.C01_DATA, PL = window.PL, ready = false;
  window.PL.Redo($('redo'), { labId: 'c01', lesson: true });   // before the boxes: it looks for saved answers
  function rel(p) { return function (w) { return Math.abs(w) * p; }; }
  function box(id, want, tol) { return PL.Check($(id), { id: 'c01-' + id, want: function () { return want; }, tol: tol, onChange: update }); }
  function fb(id, key, bad) { var p = $(id); p.textContent = key ? PL.t(key) : ''; p.className = 'pl-fb' + (key ? bad ? ' is-wrong' : ' is-ok' : ''); }

  var q1a = box('q1a', D.marginTwo, rel(0.01));
  var q1b = box('q1b', D.marginTen, rel(0.02));                 // accepts 0.055 and 0.056
  var q1c = box('q1c', D.marginTwo / D.marginTen, rel(0.02));   // accepts 0.5 / 0.056 = 8.93 too
  var q2 = box('q2a', 72, rel(0));                              // 01001000
  var q3 = box('q3a', 7, rel(0));                               // "Lab 101", the space counts
  ready = true;

  function update() {
    if (!ready) return;
    var d1 = q1a.ok() && q1b.ok() && q1c.ok(), d2 = q2.ok(), d3 = q3.ok();
    fb('fb1', d1 ? 'c01.q1Ok' : null); fb('fb2', d2 ? 'c01.q2Ok' : null);
    if (d3) fb('fb3', 'c01.q3Ok'); else fb('fb3', q3.value() === 6 ? 'c01.q3No' : null, true);
    PL.Done('q1', d1); PL.Done('q2', d2); PL.Done('q3', d3);
  }
  PL.Quiz($('quiz'), { questions: [
    { q: 'c01.z1', opts: ['c01.z1a', 'c01.z1b', 'c01.z1c'], right: 1, exp: 'c01.z1e' },
    { q: 'c01.z2', opts: ['c01.z2a', 'c01.z2b', 'c01.z2c'], right: 0, exp: 'c01.z2e' },
    { q: 'c01.z3', opts: ['c01.z3a', 'c01.z3b', 'c01.z3c'], right: 2, exp: 'c01.z3e' }
  ] });
  document.addEventListener('langchange', update);
  update();
})();
