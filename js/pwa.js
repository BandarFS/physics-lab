/* ============================================================
   Physics Lab: turn on offline use (PWA).
   Registers the service worker (sw.js), which keeps a copy of the
   site on the device so it opens without internet.
   sw.js sits in the site root, one folder above this file, so the
   path is worked out from this script's own address. That way a page
   in any sub-folder (for example nuclear/lesson-01/) finds it too.
   ============================================================ */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var me = document.currentScript && document.currentScript.src;
  if (!me) return;
  var swUrl = new URL('../sw.js', me);
  window.addEventListener('load', function () {
    navigator.serviceWorker.register(swUrl.href, { scope: new URL('./', swUrl).href })
      .catch(function () { /* offline use simply stays off */ });
  });
})();
