/* ============================================================
   Physics Lab: shared lab tools, ONE-TAP PREDICTION (02.1)
   A question with two or three buttons, answered before measuring. It takes
   the place of a written prediction where one tap says it all.

   How a lab uses it:
     var pred = PL.Tap(document.getElementById('pred'), {
       id: 'p101lab02-v4-pred',                 // saved on this device under this name
       q: 'f02.p1',                             // keys in the strings files
       opts: ['f02.pb', 'f02.pa', 'f02.pc'],
       onPick: function (yes) { … }             // runs at once and after every change: is there an answer?
     });
     pred.lock()       // call at the first measurement
     pred.unlock()     // a new start: the answer is cleared too
     pred.items()      // [{ q, a }] for the report, like PL.Ask
     pred.locked()     // true / false
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  PL.Tap = function (host, o) {
    var KEY = 'physicslab.ask.' + o.id, st = { a: {}, locked: false };
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.a) st = s; } catch (e) {}
    function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
    function picked() { return o.opts.indexOf(st.a[o.q]) >= 0 ? st.a[o.q] : ''; }
    function chip(text, press) {
      var b = PL.el('button', 'pl-chip', text); b.type = 'button';
      b.addEventListener('click', function () { press(); save(); render(); var n = host.querySelector('button'); if (n) n.focus({ preventScroll: true }); });
      return b;
    }

    host.classList.add('pl-tap');
    function render() {
      host.innerHTML = '';
      if (picked()) {
        var p = PL.el('p', 'pl-tap-done', PL.t('lab.tapDone') + ' ');
        p.appendChild(PL.el('b', null, PL.t(picked()) + ' '));
        if (st.locked) p.appendChild(document.createTextNode(PL.t('lab.tapLocked')));
        else p.appendChild(chip(PL.t('lab.tapEdit'), function () { st.a = {}; }));
        host.appendChild(p);
      } else {
        host.appendChild(PL.el('p', 'pl-tap-q', PL.t('lab.tapK') + ' ' + PL.t(o.q)));
        var row = PL.el('div', 'pl-tap-row');
        o.opts.forEach(function (k) { row.appendChild(chip(PL.t(k), function () { st.a = {}; st.a[o.q] = k; })); });
        host.appendChild(row);
      }
      if (o.onPick) o.onPick(!!picked());
    }
    document.addEventListener('langchange', render);
    render();

    return {
      lock: function () { if (!st.locked) { st.locked = true; save(); render(); } },
      unlock: function () { st = { a: {}, locked: false }; save(); render(); },
      locked: function () { return !!st.locked; },
      items: function () { return [{ q: PL.t(o.q), a: picked() ? PL.t(picked()) : '' }]; }
    };
  };
})();
