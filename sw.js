/* ============================================================
   Physics Lab: service worker (offline copy of the site).
   IMPORTANT: when you change any file listed below, raise VERSION
   by one (v1 -> v2). That tells every device to fetch the new copy.
   ============================================================ */
var VERSION = 'v81';
var CACHE = 'physics-lab-' + VERSION;

var PRECACHE = [
  './',
  'index.html',
  'about.html',
  'img/first-version.webp',
  'manifest.webmanifest',
  'css/site.css',
  'js/strings.js',
  'js/i18n.js',
  'js/theme.js',
  'js/glass.js',
  'js/motion.js',
  'js/pwa.js',
  'js/demo-decay.js',
  'coming/coming.css',
  'coming/coming.js',
  'coming/strings.js',
  'fluids-heat/',
  'optics/',
  'modern/',
  'js/lab/strings.js',
  'js/lab/core.js',
  'js/lab/redo.js',
  'js/lab/table.js',
  'js/lab/graph.js',
  'js/lab/uncertainty.js',
  'js/lab/quiz.js',
  'js/lab/report.js',
  'js/lab/random.js',
  'js/lab/identity.js',
  'js/lab/histogram.js',
  'js/lab/ask.js',
  'js/lab/tap.js',
  'js/lab/check.js',
  'js/lab/steps.js',
  'js/math.js',
  'js/engines/strings.js',
  'js/engines/counting.js',
  'js/engines/counting-panel.js',
  'js/engines/gauges.js',
  'js/engines/freefall.js',
  'js/engines/forcetable.js',
  'js/engines/projectile.js',
  'js/engines/waves.js',
  'js/engines/charged.js',
  'vendor/katex/katex.min.css',
  'vendor/katex/katex.min.js',
  'vendor/katex/auto-render.min.js',
  'vendor/katex/fonts/KaTeX_AMS-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2',
  'vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2',
  'vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Main-Bold.woff2',
  'vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2',
  'vendor/katex/fonts/KaTeX_Main-Italic.woff2',
  'vendor/katex/fonts/KaTeX_Main-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2',
  'vendor/katex/fonts/KaTeX_Math-Italic.woff2',
  'vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2',
  'vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2',
  'vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Script-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Size1-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Size2-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Size3-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Size4-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2',
  'lab/tools/',
  'lab/tools/index.html',
  'lab/tools/strings.js',
  'lab/tools/demo.js',
  'nuclear/',
  'nuclear/index.html',
  'nuclear/nuclear.css',
  'nuclear/strings.js',
  'nuclear/try.js',
  'nuclear/lesson-01/',
  'nuclear/lesson-01/index.html',
  'nuclear/lesson-01/lesson.css',
  'nuclear/lesson-01/strings.js',
  'nuclear/lesson-01/data.js',
  'nuclear/lesson-01/zoom.js',
  'nuclear/lesson-01/nuclides.js',
  'nuclear/lesson-01/img/hair-sem.jpg',
  'nuclear/lesson-01/img/rbc-sem.jpg',
  'nuclear/lesson-01/img/flu-tem.jpg',
  'nuclear/lesson-02/',
  'nuclear/lesson-02/index.html',
  'nuclear/lesson-02/lesson.css',
  'nuclear/lesson-02/strings.js',
  'nuclear/lesson-02/data.js',
  'nuclear/lesson-02/stream.js',
  'nuclear/lesson-02/sim.js',
  'nuclear/lesson-02/lesson.js',
  'nuclear/lesson-02/img/geiger-rutherford.jpg',
  'nuclear/lesson-03/',
  'nuclear/lesson-03/index.html',
  'nuclear/lesson-03/lesson.css',
  'nuclear/lesson-03/strings.js',
  'nuclear/lesson-03/data.js',
  'nuclear/lesson-03/figures.js',
  'nuclear/lesson-03/size.js',
  'nuclear/lesson-03/spectro.js',
  'nuclear/lesson-03/lesson.js',
  'nuclear/lab-02/',
  'nuclear/lab-02/index.html',
  'nuclear/lab-02/strings.js',
  'nuclear/lab-02/lab.js',
  'nuclear/lab-02/lab.css',
  'nuclear/lab-02/img/gm-tubes.jpg',
  'computer/',
  'computer/index.html',
  'computer/strings.js',
  'computer/lesson-00/',
  'computer/lesson-00/index.html',
  'computer/lesson-00/lesson.css',
  'computer/lesson-00/strings.js',
  'computer/lesson-00/data.js',
  'computer/lesson-00/dive.js',
  'computer/lesson-00/wires.js',
  'computer/lesson-00/switch.js',
  'computer/lesson-00/lesson.js',
  'computer/lesson-00/img/zen2-die.jpg',
  'computer/lesson-01/',
  'computer/lesson-01/index.html',
  'computer/lesson-01/lesson.css',
  'computer/lesson-01/strings.js',
  'computer/lesson-01/data.js',
  'computer/lesson-01/signal.js',
  'computer/lesson-01/lamps.js',
  'computer/lesson-01/lesson.js',
  'physics101/',
  'physics101/index.html',
  'physics101/strings.js',
  'physics101/lesson-00/',
  'physics101/lesson-00/index.html',
  'physics101/lesson-00/strings.js',
  'physics101/lesson-00/lesson.js',
  'physics101/lesson-01/',
  'physics101/lesson-01/index.html',
  'physics101/lesson-01/strings.js',
  'physics101/lesson-01/lesson.js',
  'physics101/lesson-01/paper.html',
  'physics101/lab-01/',
  'physics101/lab-01/index.html',
  'physics101/lab-01/strings.js',
  'physics101/lab-01/teach.js',
  'physics101/lab-01/lab.js',
  'physics101/lab-02/',
  'physics101/lab-02/index.html',
  'physics101/lab-02/strings.js',
  'physics101/lab-02/lab.js',
  'physics101/lab-02/balls.js',
  'physics101/lab-02/well.js',
  'physics101/lab-02/teach.js',
  'physics101/lab-03/',
  'physics101/lab-03/index.html',
  'physics101/lab-03/strings.js',
  'physics101/lab-03/rope.js',
  'physics101/lab-03/kick.js',
  'physics101/lab-03/rig.js',
  'physics101/lab-03/paper.js',
  'physics101/lab-03/teach.js',
  'physics101/lab-03/lab.js',
  'physics101/lab-04/',
  'physics101/lab-04/index.html',
  'physics101/lab-04/strings.js',
  'physics101/lab-04/bus.js',
  'physics101/lab-04/ship.js',
  'physics101/lab-04/sea.js',
  'physics101/lab-04/curve.js',
  'physics101/lab-04/teach.js',
  'physics101/lab-04/lab.js',
  'physics101/lab-04/img/saudi-flag.svg',
  'physics102/',
  'physics102/index.html',
  'physics102/strings.js',
  'physics102/lab-01/',
  'physics102/lab-01/index.html',
  'physics102/lab-01/strings.js',
  'physics102/lab-01/scenes.js',
  'physics102/lab-01/teach.js',
  'physics102/lab-01/lab.js',
  'fonts/playpen-arabic-400.woff2',
  'fonts/playpen-latin-400.woff2',
  'fonts/plex-arabic-arabic-400.woff2',
  'fonts/plex-arabic-arabic-500.woff2',
  'fonts/plex-arabic-arabic-600.woff2',
  'fonts/plex-arabic-arabic-700.woff2',
  'fonts/plex-arabic-latin-400.woff2',
  'fonts/plex-arabic-latin-500.woff2',
  'fonts/plex-arabic-latin-600.woff2',
  'fonts/plex-arabic-latin-700.woff2',
  'icons/icon.svg',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

// 1. Install: save the core files on the device.
self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); }));
  self.skipWaiting();
});

// 2. Activate: delete copies from older versions.
self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('physics-lab-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// 3. Fetch: pages, CSS and JS try the network first (fresh content), then the saved copy.
//    So a page and its stylesheet always come from the same version.
//    Fonts and icons (they never change) use the saved copy first (fast), then the network.
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  if (req.mode === 'navigate' || req.destination === 'style' || req.destination === 'script') {
    // no-cache: ask the server whether the file changed (cheap), never use a stale browser copy
    event.respondWith(fetch(req, { cache: 'no-cache' }).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()); });
    }));
    return;
  }

  event.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  }));
});
