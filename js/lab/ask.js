/* ============================================================
   Physics Lab: shared lab tools, WRITTEN ANSWERS (02.1, D25)
   Boxes where the student writes in their own words: the prediction
   before measuring, answers to "find …" questions, the conclusion as
   claim–evidence–reasoning, what to improve, extra questions.
   Everything goes into the report in the right part (D25).
   Answers are kept in this browser only (localStorage), never sent.

   How a lab uses it:
     var pred = PL.Ask(document.getElementById('pred'), {
       id: 'lab02-pred',
       items: [ { q: 'lab02.p1', rows: 2 }, { q: 'lab02.p2' } ],
       lockable: true                // a prediction: locked once measuring starts
     });
     pred.lock()       // call at the first measurement; the report then says
                       // "written before measuring"
     pred.items()      // [{ q: 'question text', a: 'answer' }, …] for the report
     pred.locked()     // true / false
   q is a key in the strings files; its text may hold LaTeX between \( \).
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  PL.Ask = function (host, o) {
    var KEY = 'physicslab.ask.' + o.id;
    var st = { a: {}, locked: false };
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.a) st = s; } catch (e) {}
    function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

    host.classList.add('pl-ask');
    function render() {
      host.innerHTML = '';
      o.items.forEach(function (it, i) {
        var w = PL.el('label', 'pl-field pl-wide');
        var q = PL.el('span', 'pl-ask-q');
        q.innerHTML = (o.items.length > 1 ? (i + 1) + '. ' : '') + PL.t(it.q);   // our own strings: safe markup
        w.appendChild(q);
        var ta = PL.el('textarea'); ta.rows = it.rows || 3; ta.value = st.a[it.q] || '';
        ta.readOnly = !!st.locked;
        ta.addEventListener('input', function () { st.a[it.q] = ta.value; save(); });
        w.appendChild(ta); host.appendChild(w);
      });
      if (o.lockable) {
        host.appendChild(PL.el('p', 'pl-hint' + (st.locked ? ' pl-ask-locked' : ''), PL.t(st.locked ? 'lab.aLocked' : 'lab.aLockNote')));
      }
      if (window.PL_math) window.PL_math.render(host);
    }
    document.addEventListener('langchange', render);
    render();

    return {
      lock: function () { if (!st.locked) { st.locked = true; save(); render(); } },
      unlock: function () { st.locked = false; save(); render(); },
      locked: function () { return !!st.locked; },
      clear: function () { st = { a: {}, locked: false }; save(); render(); },
      items: function () {
        return o.items.map(function (it) { return { q: PL.t(it.q), a: (st.a[it.q] || '').trim() }; });
      }
    };
  };
})();
