/* ============================================================
   Physics Lab: turn on offline use (PWA).
   Registers the service worker (sw.js), which keeps a copy of the
   site on the device so it opens without internet.
   ============================================================ */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline use simply stays off */ });
  });
}
