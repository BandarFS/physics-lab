/* ============================================================
   Physics Lab: shared lab tools, THE QUESTIONS AS A LIST (02.1)
   Every question is a <details class="lab-q"> whose title and circle stay in
   sight. Any title opens at any time (a teacher can go straight to one), and
   a question that is complete offers the next one.

   How a lab uses it (after the lab has set its circles once):
     PL.QList(document.querySelectorAll('details.lab-q'), {
       count: document.getElementById('qCount'),   // "Seven questions … {n} done"
       countKey: 'f02.qCount',
       end: document.getElementById('h-rep')       // where the last button leads
     });
   Each <details> holds a .pl-dot in its <summary> and a .lab-q-in after it.
     PL.goTo(element)   scrolls to an element, unless it is already in the upper part of the screen
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  PL.goTo = function (el) {
    var top = el.getBoundingClientRect().top;
    if (top > 80 && top < window.innerHeight * 0.45) return;          // already in good view: leave the page still
    el.scrollIntoView({ block: 'start', behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  PL.QList = function (list, o) {
    var qs = Array.prototype.slice.call(list);
    function dot(d) { return d.querySelector('summary .pl-dot'); }
    function done(d) { return dot(d).classList.contains('is-done'); }
    var next = qs.map(function (d, i) {
      var b = PL.el('button', 'btn btn-primary pl-btn lab-q-next'); b.type = 'button';
      b.addEventListener('click', function () {
        d.open = false;
        if (i === qs.length - 1) return PL.goTo(o.end);
        qs[i + 1].open = true; PL.goTo(qs[i + 1]);
        qs[i + 1].querySelector('summary').focus({ preventScroll: true });
      });
      d.querySelector('.lab-q-in').appendChild(b);
      return b;
    });
    function update() {
      o.count.textContent = PL.t(o.countKey, { n: PL.iso(String(qs.filter(done).length)) });
      qs.forEach(function (d, i) {
        next[i].hidden = !done(d);
        next[i].textContent = PL.t(i < qs.length - 1 ? 'lab.qNext' : 'lab.qReport') + (PL.lang() === 'ar' ? ' ←' : ' →');
      });
    }
    var watch = new MutationObserver(update);
    qs.forEach(function (d) { watch.observe(dot(d), { attributes: true, attributeFilter: ['class'] }); });
    document.addEventListener('langchange', update);
    update();
    (qs.filter(function (d) { return !done(d); })[0] || qs[0]).open = true;
  };
})();
