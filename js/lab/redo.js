/* ============================================================
   Physics Lab: shared lab tools, START AGAIN and MEASURE AGAIN (02.1)
   1. A bar at the top of a lab: «ابدأ من جديد» clears everything this lab saved
      on the device (readings, answers, lines) and reloads the page. The student
      ID stays, so the data is the same. When there is saved work at opening,
      the bar also says «أكملنا من حيث توقفت», so old readings are not mistaken
      for ready-made ones.
        PL.Redo(document.getElementById('redo'), { labId: 'p101lab02' });
      Call it BEFORE the other tools, so it sees what was saved last time.
      lesson: true   words for a page with answers but no readings
      Every saved name in the lab must start with labId.
   2. After «أعد» on one reading (table.js), send the student back to the apparatus:
        PL.Redo.back(document.getElementById('fall'));
   3. PL.goTo(element) scrolls to an element.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  function keys(labId) {
    var re = new RegExp('^physicslab\\.(?:(?:table|ask|check|line|steps|hist|well|guess)\\.)?' + labId + '(?:[-.]|$)'), out = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (re.test(k)) out.push(k); } } catch (e) {}
    return out;
  }
  // something the student actually did, not an empty box
  function real(k) {
    var v = localStorage.getItem(k);
    if (!v || v === '[]') return false;
    if (k.indexOf('physicslab.ask.') === 0) {
      try { var a = JSON.parse(v).a; return Object.keys(a).some(function (q) { return String(a[q]).trim(); }); } catch (e) { return false; }
    }
    return true;
  }

  PL.Redo = function (host, o) {
    var saved = false, fresh = false, sure = false, timer = 0, FRESH = 'physicslab.fresh.' + o.labId;
    try { saved = keys(o.labId).some(real); } catch (e) {}
    function word(k) { return PL.t('lab.' + k + (o.lesson ? 'L' : '')); }
    try { fresh = sessionStorage.getItem(FRESH) === '1'; sessionStorage.removeItem(FRESH); } catch (e) {}
    function render() {
      host.innerHTML = '';
      host.className = 'pl-redo-bar' + (saved ? ' is-saved' : '');
      if (saved || fresh) host.appendChild(PL.el('p', 'pl-redo-say', word(saved ? 'redoSaved' : 'redoFresh')));
      var b = PL.el('button', 'btn btn-ghost pl-btn', '↻ ' + (sure ? word('redoAllSure') : PL.t('lab.redoAll'))); b.type = 'button';
      b.addEventListener('click', function () {
        clearTimeout(timer);
        if (!sure) { sure = true; render(); host.querySelector('button').focus(); timer = setTimeout(function () { sure = false; render(); }, 5000); return; }
        try { keys(o.labId).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
        try { sessionStorage.setItem(FRESH, '1'); } catch (e) {}
        if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
        window.scrollTo(0, 0);
        location.reload();
      });
      host.appendChild(b);
    }
    document.addEventListener('langchange', render);
    render();
  };

  // Scroll to an element, unless it is already in the upper part of the screen
  PL.goTo = function (el) {
    var top = el.getBoundingClientRect().top;
    if (top > 80 && top < window.innerHeight * 0.45) return;
    el.scrollIntoView({ block: 'start', behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  // Scroll to the apparatus and say what to do; the note leaves at the next press there
  PL.Redo.back = function (target) {
    var old = document.querySelector('.pl-redo-note'); if (old) old.remove();
    var p = PL.el('p', 'pl-redo-note', PL.t('lab.redoNow')); p.setAttribute('role', 'status');
    target.parentNode.insertBefore(p, target);
    p.scrollIntoView({ block: 'start', behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    target.addEventListener('click', function gone() { p.remove(); target.removeEventListener('click', gone); });
  };
})();
