/* ============================================================
   Physics Lab: shared lab tools, STEP-BY-STEP DERIVATION (D36)
   The student presses «التالي» to see the next step, at their own pace:
   the operation on both sides in colour, what cancels struck through,
   then the new form. The last step's button is «فهمت» (Got it).
   «↻ أعد الشرح» goes back to the first step; what the student answered stays.

   How a lab uses it:
     var steps = PL.Steps(document.getElementById('der'), {
       id: 'p101lab02-der1',                 // "got it" is remembered on this device
       steps: [
         { say: 'f02.d0', tex: 'y = \\tfrac{1}{2} g t^{2}' },
         { say: 'f02.d1', tex: PL.Steps.op('2\\times') + 'y = ' + PL.Steps.op('2\\times') + '\\tfrac{1}{2} g t^{2}' },
         { say: 'f02.d2', tex: '2y = \\cancel{2}\\times\\cancel{\\tfrac{1}{2}}\\, g t^{2}' }
       ],
       onDone: function () { ... }           // after «فهمت»
     });
     steps.done()   steps.reset()
   say is a key in the strings files; tex is LaTeX drawn by KaTeX (D28).

   TRY FIRST, THEN THE STEPS: the student answers a box with no formula beside it.
   After two wrong answers the steps open, and after «فهمت» the box is empty for a new try.
     var coach = PL.Coach(document.getElementById('ftSteps'), {
       id: 'p101lab02-ft', input: inputElement, box: checkedBox,     // box: from PL.Check
       ready: function () { return true; },  // optional: false = this answer does not count as a try
       steps: function () { return [ … ]; }  // as above; made when they open
     });
     coach.update()  after every change    coach.open()    coach.done()  «فهمت» was pressed    coach.reset()
     coach.say(key)  the words for a wrong answer: your first hint (key), then "follow the steps", then "check the sum"
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  PL.Steps = function (host, o) {
    var KEY = o.id ? 'physicslab.steps.' + o.id : null, n = o.steps.length, k = 0, got = false;
    if (KEY) try { got = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (got) k = n - 1;
    function tex(s) {
      try { return window.katex ? window.katex.renderToString(s, { throwOnError: false }) : s; } catch (e) { return s; }
    }
    function render(focus) {
      host.innerHTML = ''; host.classList.add('pl-steps');
      var list = PL.el('ol', 'pl-steps-list');
      o.steps.forEach(function (s, i) {
        if (i > k) return;
        var li = PL.el('li', 'pl-step' + (i === k ? ' is-now' : ''));
        var say = PL.el('span', 'pl-step-say'); say.innerHTML = PL.t(s.say); li.appendChild(say);   // our own words: safe
        var eq = PL.el('span', 'pl-step-eq'); eq.dir = 'ltr'; eq.innerHTML = tex(s.tex);   // our own LaTeX: safe
        li.appendChild(eq); list.appendChild(li);
      });
      host.appendChild(list);
      var bar = PL.el('div', 'pl-tools'), last = k === n - 1;
      var nx = PL.el('button', 'btn btn-primary pl-btn', PL.t(last ? (got ? 'lab.sGotDone' : 'lab.sGot') : 'lab.sNext'));
      nx.type = 'button'; nx.disabled = last && got;
      nx.addEventListener('click', function () {
        if (!last) { k++; render(true); return; }
        got = true; if (KEY) try { localStorage.setItem(KEY, '1'); } catch (e) {}
        render(); if (o.onDone) o.onDone();
      });
      var pv = PL.el('button', 'btn btn-ghost pl-btn', PL.t('lab.sPrev'));
      pv.type = 'button'; pv.disabled = !k;
      pv.addEventListener('click', function () { if (k) { k--; render(true); } });
      bar.appendChild(nx); bar.appendChild(pv);
      if (k) {
        var again = PL.el('button', 'btn btn-ghost pl-btn', '↻ ' + PL.t('lab.sAgain')); again.type = 'button';
        again.addEventListener('click', function () { k = 0; render(true); });
        bar.appendChild(again);
      }
      bar.appendChild(PL.el('span', 'pl-hint pl-step-n', PL.t('lab.sCount', { i: PL.iso(String(k + 1)), n: PL.iso(String(n)) })));
      host.appendChild(bar);
      if (focus) { var b = host.querySelector('.btn-primary'); if (b && !b.disabled) b.focus(); }
    }
    document.addEventListener('langchange', function () { render(); });
    render();
    return {
      done: function () { return got; },
      reset: function () { got = false; k = 0; if (KEY) try { localStorage.removeItem(KEY); } catch (e) {} render(); }
    };
  };
  // The operation applied to both sides, in the step colour (same orange in every display mode)
  PL.Steps.op = function (s) { return '\\textcolor{#E0702A}{' + s + '}'; };

  PL.Coach = function (host, o) {
    var KEY = 'physicslab.steps.' + o.id + '-tries', LIMIT = 2, n = 0, last = '', st = null;
    try { n = +localStorage.getItem(KEY) || 0; } catch (e) {}
    function save() { try { if (n) localStorage.setItem(KEY, String(n)); else localStorage.removeItem(KEY); } catch (e) {} }
    function open() { return n >= LIMIT; }
    function ready() { return !o.ready || o.ready(); }
    function update() {
      var show = open() && ready();
      host.hidden = !show;
      if (show && !st) st = PL.Steps(host, {
        id: o.id, steps: o.steps(),
        onDone: function () { if (!o.box.ok()) { o.box.clear(); o.input.focus(); } last = ''; if (o.onChange) o.onChange(); }
      });
    }
    // a try is an answer the student finished: Enter, or leaving the box
    o.input.addEventListener('change', function () {
      var v = o.input.value.trim();
      if (!v || v === last || !ready() || o.box.ok()) return;
      last = v; n++; save(); update(); if (o.onChange) o.onChange();
    });
    update();
    return {
      update: update, open: open, done: function () { return !!st && st.done(); },
      say: function (first) { return !(open() && ready()) ? first : st && st.done() ? 'lab.cAfter' : 'lab.cSteps'; },
      reset: function () { n = 0; last = ''; save(); if (st) { st.reset(); st = null; } host.innerHTML = ''; host.hidden = true; }
    };
  };
})();
