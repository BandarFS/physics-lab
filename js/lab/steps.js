/* ============================================================
   Physics Lab: shared lab tools, STEP-BY-STEP DERIVATION (D36)
   The student presses «التالي» to see the next step, at their own pace:
   the operation on both sides in colour, what cancels struck through,
   then the new form. The last step's button is «فهمت» (Got it).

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
        li.appendChild(PL.el('span', 'pl-step-say', PL.t(s.say)));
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
})();
