/* ============================================================
   Physics Lab: appear on scroll (D29), one file for the whole site.
   As a block scrolls into view it glides up and settles in place.
   Blocks side by side (cards) arrive one after another.

   - Light: one IntersectionObserver, no library, no work while scrolling.
   - Off when the device asks for reduced motion.
   - Pages need nothing special: the list below picks the usual blocks.
     To animate something else, give it the attribute data-reveal.
   Load it after theme.js on every page.
   ============================================================ */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.documentElement.getAttribute('data-glass') === 'basic') return; // «بسيط» is as light as possible (D51)

  var PICK = '.sec-title, .sec-lead, .card, .lab-box, .nuc-group, .sim-box, .prose > *, .l01-summary li, [data-reveal]';

  function start() {
    var els = Array.prototype.filter.call(document.querySelectorAll(PICK), function (el) {
      // skip the hero (it has its own entrance) and anything already on screen at load
      if (el.closest('.fx, .fx2, .topbar, .pl-print')) return false;
      var r = el.getBoundingClientRect();
      return r.top > window.innerHeight * 0.92;
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        io.unobserve(el);
        el.classList.add('is-in');
        // when it has settled, remove the classes so hover effects work as before
        setTimeout(function () {
          el.classList.remove('reveal', 'is-in');
          el.style.removeProperty('--reveal-delay');
        }, 1600);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    els.forEach(function (el) {
      // neighbours in the same row arrive one after another (0, 90, 180 ms …)
      var i = Array.prototype.indexOf.call(el.parentNode.children, el) % 4;
      if (i) el.style.setProperty('--reveal-delay', (i * 0.09) + 's');
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
