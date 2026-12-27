/* ============================================================
   Physics Lab: shared lab tools, START OF A LAB with the student ID (02.1, D15)
   Lab mode asks for an optional university ID at the start.
     With an ID:    the data comes from the ID: unique to this student, and
                    the same every time (reproducible).
     Without an ID: random data; the report is marked "Practice".
   At export the report asks for the ID again. If it differs from the one
   used at the start, the report is marked "Practice" (D15).
   Privacy: the ID itself is never stored. Only a scrambled code made from
   it (a hash) is kept in this browser, to rebuild the same data after a reload.

   How a lab uses it:
     var who = PL.Identity(document.getElementById('start'), {
       labId: 'lab02',
       onStart: function (seed) { … build the experiment with PL.Rand(seed) … }
     });
     who.practice(exportId)   // true when the report must say "Practice"
     who.practice(null)       // true when the lab was started without an ID
   onStart runs once when the page opens (with the saved seed, or a random
   practice seed), and again whenever the student starts over with another ID.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  function code(labId, id) { return PL.hash('pl-id|' + labId + '|' + String(id).trim().toUpperCase()); }
  function digits(s) {   // Arabic digits → 0-9 so "٤٤١٢٣" and "44123" are the same ID
    return String(s).trim().replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
  }

  PL.Identity = function (host, o) {
    var KEY = 'physicslab.start.' + o.labId;
    var st = null;     // { h: hash of the ID or null, seed: text }
    try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!st || !st.seed) { st = { h: null, seed: 'practice-' + Math.random().toString(36).slice(2) }; save(); }
    var typed = '', sure = false;
    function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

    host.classList.add('pl-start');
    function render() {
      host.innerHTML = '';
      var state = PL.el('p', 'pl-start-state ' + (st.h ? 'is-id' : 'is-practice'),
        PL.t(st.h ? 'lab.idWithId' : 'lab.idPractice'));
      host.appendChild(state);
      var row = PL.el('div', 'pl-fields');
      var f = PL.el('label', 'pl-field');
      f.appendChild(PL.el('span', null, PL.t('lab.idLabel')));
      var inp = PL.el('input'); inp.type = 'text'; inp.inputMode = 'numeric'; inp.dir = 'ltr'; inp.autocomplete = 'off';
      inp.value = typed;
      inp.addEventListener('input', function () { typed = inp.value; sure = false; btn.textContent = PL.t('lab.idGo'); });
      f.appendChild(inp); row.appendChild(f);
      var btn = PL.el('button', 'btn btn-primary pl-btn', PL.t(sure ? 'lab.idSure' : 'lab.idGo')); btn.type = 'button';
      btn.addEventListener('click', function () {
        var id = digits(typed);
        if (!id) { inp.focus(); return; }
        if (!sure) { sure = true; btn.textContent = PL.t('lab.idSure'); return; }   // starting over clears the data
        st = { h: code(o.labId, id), seed: 'id|' + code(o.labId, id) };
        typed = ''; sure = false; save(); render(); o.onStart(st.seed, true); document.dispatchEvent(new CustomEvent('pl-identity'));
      });
      var b2 = PL.el('div', 'pl-tools'); b2.style.marginTop = '0'; b2.appendChild(btn);
      if (st.h) {
        var pr = PL.el('button', 'btn btn-ghost pl-btn', PL.t('lab.idToPractice')); pr.type = 'button';
        pr.addEventListener('click', function () {
          st = { h: null, seed: 'practice-' + Math.random().toString(36).slice(2) };
          save(); render(); o.onStart(st.seed, true); document.dispatchEvent(new CustomEvent('pl-identity'));
        });
        b2.appendChild(pr);
      }
      row.appendChild(b2);
      host.appendChild(row);
      host.appendChild(PL.el('p', 'pl-hint', PL.t('lab.idHelp')));
    }
    document.addEventListener('langchange', render);
    render();
    o.onStart(st.seed, false);

    return {
      practice: function (exportId) { return exportId === null ? !st.h : !st.h || code(o.labId, digits(exportId || '')) !== st.h; },
      hasId: function () { return !!st.h; }
    };
  };
})();
