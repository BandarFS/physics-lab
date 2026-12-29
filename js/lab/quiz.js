/* ============================================================
   Physics Lab: shared lab tools, part 5, TEST YOURSELF (02.1)
   Multiple-choice questions with an explanation after each answer.

   How a lab uses it:
     var quiz = PL.Quiz(document.getElementById('my-quiz'), {
       questions: [
         { q: 'lab03.q1', opts: ['lab03.q1a', 'lab03.q1b', 'lab03.q1c'], right: 1, exp: 'lab03.q1e' },
         ...
       ]
     });
     quiz.score()   // { right: 4, done: 5, total: 6 }  (goes into the report)
   Every q / opts / exp is a key in the strings files, so it follows ع / EN.
   Text in them may hold simple markup such as <span class="ltr">…</span>.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  PL.Quiz = function (host, o) {
    var Q = o.questions, answers = Q.map(function () { return -1; });
    host.innerHTML = '';
    var grid = PL.el('div', 'pl-quiz'), foot = PL.el('div', 'pl-quiz-foot');
    var score = PL.el('span', 'pl-score'); score.setAttribute('aria-live', 'polite');
    var again = PL.el('button', 'btn btn-ghost'); again.type = 'button';
    again.addEventListener('click', function () { answers = Q.map(function () { return -1; }); render(); });
    foot.appendChild(score); foot.appendChild(again);
    host.appendChild(grid); host.appendChild(foot);

    // strings.js is our own file, so its simple markup is safe to show
    function html(tag, cls, key) { var e = PL.el(tag, cls); e.innerHTML = PL.t(key); return e; }

    function render() {
      grid.innerHTML = '';
      Q.forEach(function (q, qi) {
        var card = PL.el('div', 'card pl-q');
        var head = html('p', 'pl-q-text', q.q);
        head.insertBefore(document.createTextNode((qi + 1) + '. '), head.firstChild);
        card.appendChild(head);
        var list = PL.el('div', 'pl-q-opts'); list.setAttribute('role', 'group');
        q.opts.forEach(function (key, oi) {
          var b = html('button', null, key); b.type = 'button';
          if (answers[qi] >= 0) {
            b.disabled = true;
            if (oi === q.right) b.classList.add('is-right');
            else if (oi === answers[qi]) b.classList.add('is-wrong');
          }
          b.addEventListener('click', function () { answers[qi] = oi; render(); });
          list.appendChild(b);
        });
        card.appendChild(list);
        if (answers[qi] >= 0) {
          var exp = html('p', 'pl-q-exp', q.exp);
          exp.insertBefore(PL.el('strong', null, PL.t(answers[qi] === q.right ? 'lab.qRight' : 'lab.qWrong') + ' '), exp.firstChild);
          card.appendChild(exp);
        }
        grid.appendChild(card);
      });
      var s = result();
      score.textContent = s.done ? PL.t('lab.qScore', { s: s.right, n: s.total }) : '';
      again.textContent = PL.t('lab.qReset'); foot.style.display = s.done ? '' : 'none';   // no button before it can do something
      if (window.PL_math) window.PL_math.render(grid);   // equations in an explanation (D28)
    }
    function result() {
      return {
        right: answers.filter(function (a, i) { return a === Q[i].right; }).length,
        done: answers.filter(function (a) { return a >= 0; }).length,
        total: Q.length
      };
    }
    document.addEventListener('langchange', render);
    render();
    return { score: result };
  };
})();
