/* 05.0 «Try before you start» cards on the nuclear course page.
   Pick an option: it is marked, the right one turns green, and the answer opens. */
(function () {
  'use strict';
  document.querySelectorAll('[data-try]').forEach(function (box) {
    var buttons = box.querySelectorAll('button');
    var reveal = document.getElementById(box.getAttribute('data-try'));
    var verdict = reveal.querySelector('.try-verdict');
    var answer = Number(box.getAttribute('data-answer'));
    Array.prototype.forEach.call(buttons, function (btn, i) {
      btn.addEventListener('click', function () {
        if (!reveal.hidden) return; // the first guess counts
        btn.setAttribute('aria-pressed', 'true');
        buttons[answer].classList.add('is-answer');
        var key = i === answer ? 'nuc.tryRight' : 'nuc.tryWrong';
        reveal.hidden = false;
        verdict.setAttribute('data-i18n', key); // so the language toggle translates it too
        verdict.textContent = window.PL_i18n.t(key);
      });
    });
  });
})();
