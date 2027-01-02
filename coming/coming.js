/* ============================================================
   Course pages that are still being assembled (D82).
   A page says which course it is: <main data-coming="optics">.
   This file draws its apparatus, with ONE part missing and hanging
   from a crane. Words are in coming/strings.js.

   Two blue things can be pressed, and the drawing has two states:
     is-in : the crane has lowered the missing part into place
     is-on : the apparatus is switched on
   The four combinations show what really happens in each case.
   When a course gets its first lab, give it a normal course page instead.
   ============================================================ */
(function () {
  'use strict';
  var main = document.querySelector('[data-coming]');
  if (!main) return;
  var id = main.getAttribute('data-coming');
  var state = { on: false, 'in': false };
  function t(key) { return window.PL_i18n.t('cm.' + key); }

  function text(x, y, key, cls) { return '<text' + (cls ? ' class="' + cls + '"' : '') + ' x="' + x + '" y="' + y + '">' + t(id + '.' + key) + '</text>'; }
  function line(d, cls) { return '<path class="' + (cls || 'l') + '" d="' + d + '"/>'; }
  // something the visitor can press; "what" is the state it changes
  function hot(what, key, hit, body) {
    return '<g class="hot" role="button" tabindex="0" data-what="' + what + '" aria-label="' + t(id + '.' + key) + '">' +
      '<rect class="hit" x="' + hit[0] + '" y="' + hit[1] + '" width="' + hit[2] + '" height="' + hit[3] + '" rx="10"/>' + body + '</g>';
  }
  // the crane: ground level, where its hook hangs, how far it lowers the part, and the part itself
  function crane(ground, x, hook, lower, hit, body) {
    var z = 'M34 ' + ground, side = 54;
    for (var y = ground - 20; y > -66; y -= 20) { z += 'L' + side + ' ' + y; side = 88 - side; }
    var top = 'M54 -70', up = true;
    for (var k = 66; k <= x + 60; k += 12) { top += 'L' + k + ' ' + (up ? -82 : -70); up = !up; }
    return '<g class="crane"><path d="M34 ' + ground + 'V-70M54 ' + ground + 'V-70M20 ' + ground + 'H68' + z + top + '"/>' +
      '<path d="M8 -70H' + (x + 60) + 'M54 -82H' + (x + 54) + 'M34 -70L44 -96L54 -70M44 -96L12 -70M44 -96L' + (x - 40) + ' -82"/>' +
      '<path class="w" d="M6 -70H24V-52H6ZM' + (x - 9) + ' -70H' + (x + 9) + 'V-64H' + (x - 9) + 'Z"/></g>' +
      '<clipPath id="cm-clip"><rect x="0" y="-64" width="720" height="340"/></clipPath><g clip-path="url(#cm-clip)">' +
      '<g data-move="sway" data-x="' + x + '"><g data-move="load" data-by="' + lower + '">' +
      hot('in', 'part', hit, line('M' + x + ' -260V' + hook, 'l thin') + body) + '</g></g></g>';
  }

  var RIGS = {
    // a spring scale over a dry beaker; aluminium block: 5.00 N in air, 5.00 (1 - 1/2.70) = 3.15 N in water
    'fluids-heat': function () {
      return '<rect class="water" data-move="fill" data-y="261" x="311" y="172" width="108" height="89"/>' +
        line('M405 78V258', 'stream') + line('M226 262H286M256 262V14H368') +
        line('M310 148V256Q310 262 316 262H414Q420 262 420 256V148') + line('M314 172H416', 'gap') +
        '<clipPath id="cm-below"><rect x="300" y="40" width="130" height="230"/></clipPath><g clip-path="url(#cm-below)">' +
        hot('on', 'dev', [325, 82, 80, 62], '<g data-move="block" data-by="92"><path class="l" d="M365 -60V100"/><path class="l" d="M345 100H385V136H345Z"/></g>') + '</g>' +
        line('M348 14H382V72H348Z', 'l f') + line('M356 28H366M356 38H366M356 48H366M356 58H366') +
        '<text class="n off1" x="304" y="48">5.00 N</text><text class="n lit1" x="304" y="48">3.15 N</text>' +
        crane(262, 485, -32, 0, [396, -40, 142, 116], line('M440 0L485 -32L530 0', 'l thin') + '<rect class="tank" data-move="empty" data-y="66" x="440" y="12" width="90" height="54"/>' +
          line('M440 0H530V66H440ZM440 56H405V74') + text(566, 40, 'part', 'tag'));
    },
    // parallel light without its lens; with it, the focus falls on the screen
    optics: function () {
      var red = function (d, cls) { return '<path class="' + cls + '" d="' + d + '" fill="none" stroke="#E5484D" stroke-width="2.5"/>'; };
      return line('M100 236H640') + red('M172 105H370M172 130H370M172 155H370', 'lit') +
        red('M370 105H600M370 130H600M370 155H600', 'lit0') + red('M370 105L602 130L370 155M370 130H602', 'lit1') +
        '<circle class="lit1" cx="602" cy="130" r="5" fill="#E5484D"/>' +
        line('M370 84Q394 130 370 176Q346 130 370 84ZM370 180V236', 'gap') + line('M602 62V236') + text(602, 48, 'a') +
        hot('on', 'dev', [84, 52, 100, 188], line('M96 86H172V174H96Z', 'l f') + line('M134 174V236') + text(134, 72, 'dev')) +
        crane(236, 370, -50, 117, [330, -56, 80, 124], line('M370 -33Q394 13 370 59Q346 13 370 -33ZM370 -50V-33') + text(430, 18, 'part', 'tag'));
    },
    // hydrogen light without its grating. With 500 lines/mm the first-order angles are drawn to scale:
    // 656 nm 19.2°, 486 nm 14.1°, 434 nm 12.5°, 410 nm 11.8° (screen 202 units behind the grating)
    modern: function () {
      var pink = function (d, w, cls) { return '<path class="' + cls + '" d="' + d + '" fill="none" stroke="#F08CB4" stroke-width="' + w + '"/>'; };
      var fan = [[70.2, '#E5484D'], [50.6, '#2FB4CF'], [44.9, '#5B6CF0'], [42.3, '#8A4FD8']].map(function (c) {
        return [1, -1].map(function (s) { var y = 130 + s * c[0]; return '<path d="M400 130L602 ' + y + '" stroke="' + c[1] + '" stroke-width="1.5" fill="none"/><path d="M604 ' + y + 'H624" stroke="' + c[1] + '" stroke-width="2.5"/>'; }).join('');
      }).join('');
      return line('M100 236H660') + pink('M134 92V168', 14, 'lit') + pink('M146 130H400', 2.5, 'lit') +
        pink('M400 130H600M604 130H624', 2.5, 'lit') + '<g class="lit1">' + fan + '</g>' +
        line('M250 70V124M250 136V236') + text(250, 56, 'a') +
        line('M393 92H407V168H393ZM400 172V236', 'gap') + line('M602 46V236') + text(602, 32, 'b') +
        hot('on', 'dev', [74, 30, 120, 210], line('M124 86Q124 76 134 76Q144 76 144 86V174Q144 184 134 184Q124 184 124 174ZM134 76V64M134 184V236') + text(134, 50, 'dev')) +
        crane(236, 400, -40, 120, [366, -48, 68, 112], line('M393 -28H407V48H393ZM400 -40V-28') + text(474, 14, 'part', 'tag'));
    }
  };

  /* Movement. Written as SVG transform="" attributes, in the drawing's own units.
     Not CSS px: when the page is zoomed, Safari multiplies CSS px inside an SVG by the zoom,
     and the part lands in the wrong place (the lens missed the rays at 125 %). */
  var at = { on: 0, 'in': 0 };   // where each movement is now, 0 to 1
  var running = false, last = 0;
  var calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function place(now) {
    var ease = function (p) { return 1 - Math.pow(1 - p, 3); }, i = ease(at['in']), o = ease(at.on);
    var still = calm.matches || document.documentElement.getAttribute('data-glass') === 'basic';
    main.querySelectorAll('[data-move]').forEach(function (el) {
      var d = el.dataset, scale = function (k) { return 'translate(0 ' + d.y + ') scale(1 ' + k + ') translate(0 ' + -d.y + ')'; };
      el.setAttribute('transform', {
        sway: function () { return 'rotate(' + (still ? 0 : 1.6 * Math.sin(now / 1600) * (1 - i)) + ' ' + d.x + ' -64)'; },
        load: function () { return 'translate(0 ' + d.by * i + ')'; },
        block: function () { return 'translate(0 ' + d.by * o + ')'; },
        fill: function () { return scale(i); },
        empty: function () { return scale(1 - i); }
      }[d.move]());
    });
    return !still && at['in'] < 1;   // is the load still swaying?
  }
  function frame(now) {
    var step = calm.matches ? 1 : Math.max(now - last, 0) / 900, busy = false;
    last = now;
    ['in', 'on'].forEach(function (k) {
      var goal = state[k] ? 1 : 0;
      at[k] = goal > at[k] ? Math.min(goal, at[k] + step) : Math.max(goal, at[k] - step);
      if (at[k] !== goal) busy = true;
    });
    running = place(now) || busy;
    if (running) requestAnimationFrame(frame);
  }
  function move() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

  // where each drawing's middle is, so that it sits in the middle of the page
  var MIDDLE = { 'fluids-heat': 290, optics: 323, modern: 333 };

  function say() {
    var key = state['in'] ? (state.on ? 'both' : 'in') : (state.on ? 'on' : 'idle');
    main.querySelector('.cm-say').textContent = t(key === 'idle' ? 'idle' : id + '.' + key);
  }
  function show() {
    var rig = main.querySelector('.cm-rig');
    rig.classList.toggle('is-in', state['in']);
    rig.classList.toggle('is-on', state.on);
    rig.querySelectorAll('.hot').forEach(function (h) { h.setAttribute('aria-pressed', state[h.getAttribute('data-what')]); });
    place(performance.now());
    move();
  }
  function draw() {
    var n = 0;
    main.innerHTML = '<div class="wrap cm"><h1>' + t(id + '.h1') + '</h1>' +
      '<p class="cm-tape"><b>' + t('state') + '</b>' + t('early') + '</p>' +
      '<svg class="cm-rig" viewBox="' + (MIDDLE[id] - 360) + ' -100 720 372" role="group" aria-label="' + t(id + '.aria') + '">' + RIGS[id]() + '</svg>' +
      '<p class="cm-say" aria-live="polite"></p><ol class="cm-labs">' +
      t(id + '.labs').map(function (l) { return '<li><i>' + (l[2] ? '' : ++n) + '</i>' + l[0] + '<span>' + l[1] + '</span></li>'; }).join('') + '</ol></div>';
    main.querySelectorAll('.hot').forEach(function (h) {
      function press() { var w = h.getAttribute('data-what'); state[w] = !state[w]; show(); say(); }
      h.addEventListener('click', press);
      h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } });
    });
    show(); say();
  }
  document.addEventListener('langchange', draw);
})();
