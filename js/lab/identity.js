/* ============================================================
   Physics Lab: shared lab tools, START OF A LAB with the student's details (02.1, D15)
   Name, section and university ID are typed here, all optional, and printed
   on the report (PL.who keeps them in memory only). Only the ID changes the data.
     With an ID:    the data comes from the ID: unique to this student, and
                    the same every time (reproducible).
     Without an ID: random data; the report is marked "Practice".
   If the ID on the report differs from the one
   used at the start, the report is marked "Practice" (D15).
   Privacy: name, section and ID are never stored. Only a scrambled code made from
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
    var who = PL.who(o.labId), sure = false, btn = null;

    // the button shows only while it can do something: not once the data already comes from the typed ID
    function sync() {
      if (!btn) return;
      var id = digits(who.id);
      btn.hidden = !!id && code(o.labId, id) === st.h;
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

    host.classList.add('pl-start');
    function render() {
      host.innerHTML = '';
      var state = PL.el('p', 'pl-start-state ' + (st.h ? 'is-id' : 'is-practice'),
        PL.t(st.h ? 'lab.idWithId' : 'lab.idPractice'));
      host.appendChild(state);
      var row = PL.el('div', 'pl-fields');
      row.appendChild(PL.whoInput(o.labId, 'name'));
      row.appendChild(PL.whoInput(o.labId, 'sec'));
      var f = PL.whoInput(o.labId, 'id'); row.appendChild(f);
      var inp = f.querySelector('input');
      inp.addEventListener('input', function () { sure = false; btn.textContent = PL.t('lab.idGo'); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !btn.hidden) btn.click(); });
      btn = PL.el('button', 'btn btn-primary pl-btn', PL.t(sure ? 'lab.idSure' : 'lab.idGo')); btn.type = 'button';
      btn.addEventListener('click', function () {
        var id = digits(who.id);
        if (!id) { inp.focus(); return; }
        if (!sure) { sure = true; btn.textContent = PL.t('lab.idSure'); return; }   // starting over clears the data
        st = { h: code(o.labId, id), seed: 'id|' + code(o.labId, id) };
        sure = false; save(); render(); o.onStart(st.seed, true); document.dispatchEvent(new CustomEvent('pl-identity'));
      });
      var b2 = PL.el('div', 'pl-tools'); b2.style.marginTop = '0'; b2.appendChild(btn);
      if (st.h) {
        var pr = PL.el('button', 'btn btn-ghost pl-btn', PL.t('lab.idToPractice')); pr.type = 'button';
        pr.addEventListener('click', function () {
          st = { h: null, seed: 'practice-' + Math.random().toString(36).slice(2) };
          who.id = ''; sure = false;
          document.querySelectorAll('[data-who="' + o.labId + '-id"]').forEach(function (x) { x.value = ''; });
          save(); render(); o.onStart(st.seed, true); document.dispatchEvent(new CustomEvent('pl-identity'));
        });
        b2.appendChild(pr);
      }
      row.appendChild(b2);
      host.appendChild(row);
      host.appendChild(PL.el('p', 'pl-hint', PL.t('lab.idHelp')));
      sync();
    }
    document.addEventListener('langchange', render);
    document.addEventListener('pl-who', sync);
    render();
    o.onStart(st.seed, false);

    return {
      practice: function (exportId) { return exportId === null ? !st.h : !st.h || code(o.labId, digits(exportId || '')) !== st.h; },
      hasId: function () { return !!st.h; }
    };
  };
})();
