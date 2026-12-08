/* ============================================================
   Physics Lab: shared lab tools, CHECKED ANSWER BOXES and QUESTION CIRCLES (D39)
   The student does the sum; the page only says right or wrong.

   A box the student fills:
     var box = PL.Check(document.getElementById('slope'), {
       id: 'p101lab02-slope',                         // saved on this device under this name
       want: function () { return line.m; },          // the right number now (or NaN if not known yet)
       tol: function (w) { return Math.abs(w) * 0.01; }, // how close counts as right
       onChange: function () { ... }
     });
     box.ok()  box.value()  box.test()  box.clear()
   A right number turns the box green, a wrong one red. Arabic digits and commas work.

   A circle beside a question:  <span class="pl-dot" data-done="q1"></span>
     PL.Done('q1', true)   turns every circle named q1 green.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  PL.Check = function (inp, o) {
    var KEY = o.id ? 'physicslab.check.' + o.id : null;
    if (KEY) try { var s = localStorage.getItem(KEY); if (s !== null) inp.value = s; } catch (e) {}
    inp.autocomplete = 'off';
    if (inp.tagName === 'INPUT') { inp.inputMode = 'decimal'; inp.dir = 'ltr'; }
    function test() {
      var st = null;
      if (String(inp.value).trim() !== '') {
        var w = o.want(), v = inp.tagName === 'SELECT' ? inp.value : PL.parse(inp.value);
        if (typeof w === 'string') st = v === w;
        else st = PL.isNum(v) && PL.isNum(w) && Math.abs(v - w) <= o.tol(w);
      }
      inp.classList.toggle('is-ok', st === true);
      inp.classList.toggle('is-wrong', st === false);
      inp.setAttribute('aria-invalid', st === false ? 'true' : 'false');
      return st;
    }
    function onInput() {
      if (KEY) try { localStorage.setItem(KEY, inp.value); } catch (e) {}
      test(); if (o.onChange) o.onChange();
    }
    inp.addEventListener('input', onInput);
    inp.addEventListener('change', onInput);
    test();
    return {
      ok: function () { return test() === true; },
      value: function () { return inp.tagName === 'SELECT' ? inp.value : PL.parse(inp.value); },
      filled: function () { return String(inp.value).trim() !== ''; },
      test: test,
      clear: function () { inp.value = ''; if (KEY) try { localStorage.removeItem(KEY); } catch (e) {} test(); }
    };
  };

  PL.Done = function (id, yes) {
    document.querySelectorAll('[data-done="' + id + '"]').forEach(function (d) {
      d.classList.toggle('is-done', !!yes);
      d.setAttribute('role', 'img');
      d.setAttribute('aria-label', PL.t(yes ? 'lab.dDone' : 'lab.dTodo'));
    });
  };
})();
