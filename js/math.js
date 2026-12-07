/* ============================================================
   Physics Lab: EQUATIONS (D28). One shared file for the whole site.
   Equations are written in LaTeX inside the strings files and drawn by
   KaTeX (vendor/katex/, MIT licence), stored in the site so they work offline.
     inline:   \( R = N / t \)
     on its own line:   \[ n = \frac{m}{1 - m\tau} \]
   In a JavaScript string the backslash is doubled: '\\( R = N/t \\)'.
   Equations always read left to right, also on Arabic pages (D3).

   How a page uses it (after katex.min.js, auto-render.min.js and i18n.js):
     <link rel="stylesheet" href="…/vendor/katex/katex.min.css">
     <script src="…/vendor/katex/katex.min.js"></script>
     <script src="…/vendor/katex/auto-render.min.js"></script>
     <script src="…/js/math.js"></script>
   It redraws by itself when the language changes.
   Other scripts: PL_math.render(element) after they write new text.
   ============================================================ */
(function () {
  'use strict';
  var OPTS = {
    delimiters: [
      { left: '\\[', right: '\\]', display: true },
      { left: '\\(', right: '\\)', display: false }
    ],
    throwOnError: false,           // a typo shows the LaTeX in red instead of breaking the page
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'input', 'canvas']
  };
  function render(el) {
    if (!window.renderMathInElement || !el) return;
    try { window.renderMathInElement(el, OPTS); } catch (e) { /* leave the plain text */ }
  }
  window.PL_math = { render: render };
  function all() { render(document.body); }
  // wait one moment, so every other script has written its new words first
  document.addEventListener('langchange', function () { setTimeout(all, 0); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all);
  else all();
})();
