/* ============================================================
   Physics Lab: display modes (D27), one file for the whole site.
   Four choices: auto (follows the device), light, dark, and
   jet black (true #000: OLED pixels switch off).

   How it works:
   - The colours for each mode live in css/site.css (D20). This file
     only puts data-theme="light|dark|black" on <html>.
   - A one-line script in each page's <head> sets data-theme before the
     page is drawn, so there is no white flash. This file adds the
     picker to the top bar and remembers the choice on this device
     (localStorage, key physicslab.theme). Nothing is sent anywhere.
   - Printing always uses light colours. Canvas drawings listen for
     document.addEventListener('themechange', fn) and read colours again.
   Glass (D51): a second row in the same picker, «زجاجي» or «بسيط».
   It puts data-glass="glass|basic" on <html> and remembers it (key
   physicslab.glass). js/glass.js may switch a slow device to basic
   by itself; it saves "auto-basic", which counts as basic. Event: glasschange.
   Load it after i18n.js on every page.
   ============================================================ */
(function () {
  'use strict';
  var KEY = 'physicslab.theme';
  var MODES = ['auto', 'light', 'dark', 'black'];
  var root = document.documentElement;
  var dark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  var ICONS = {
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    black: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor"/><path d="M16.5 13.6A5 5 0 0 1 10.4 7.5a5 5 0 1 0 6.1 6.1z" fill="var(--c-bg)"/></svg>'
  };

  function saved() {
    try { var v = localStorage.getItem(KEY); return MODES.indexOf(v) >= 0 ? v : 'auto'; } catch (e) { return 'auto'; }
  }
  function remember(mode) {
    try { if (mode === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, mode); } catch (e) { /* private mode */ }
  }
  // "auto" becomes light or dark, following the device (never jet black)
  function resolve(mode) {
    if (mode !== 'auto') return mode;
    return dark && dark.matches ? 'dark' : 'light';
  }

  var mode = saved();
  var pickers = [];

  // glass or basic (D51). The <head> line has already set data-glass; this keeps it in step.
  var GKEY = 'physicslab.glass';
  function glassNow() { return root.getAttribute('data-glass') === 'glass' ? 'glass' : 'basic'; }
  function setGlass(g, auto) {
    if (g !== 'glass' && g !== 'basic') return;
    try { localStorage.setItem(GKEY, g === 'basic' && auto ? 'auto-basic' : g); } catch (e) { /* private mode */ }
    if (glassNow() !== g) {
      root.setAttribute('data-glass', g);
      document.dispatchEvent(new CustomEvent('glasschange', { detail: { glass: g, auto: !!auto } }));
    }
    pickers.forEach(update);
  }
  if (!root.getAttribute('data-glass')) root.setAttribute('data-glass', 'glass');

  function apply(fire) {
    var shown = resolve(mode);
    if (root.getAttribute('data-theme') !== shown) {
      root.setAttribute('data-theme', shown);
      fire = true;
    }
    // the phone's status bar takes the page colour
    var bg = getComputedStyle(root).getPropertyValue('--c-bg').trim();
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { if (bg) m.setAttribute('content', bg); });
    pickers.forEach(update);
    if (fire) document.dispatchEvent(new CustomEvent('themechange', { detail: { mode: mode, theme: shown } }));
  }

  function t(key) { return window.PL_i18n ? window.PL_i18n.t(key) : key; }

  function update(p) {
    p.icon.innerHTML = ICONS[mode];
    p.select.value = mode;
    var g = glassNow();
    Array.prototype.forEach.call(p.select.options, function (o) {
      if (o.value.indexOf('g:') === 0) o.textContent = (o.value === 'g:' + g ? '✓ ' : '') + t('common.glass.' + o.value.slice(2));
      else o.textContent = t('common.theme.' + o.value);
    });
    p.groups[0].label = t('common.colours');
    p.groups[1].label = t('common.glass');
    var label = t('common.theme') + ': ' + t('common.theme.' + mode);
    p.select.setAttribute('aria-label', label);
    p.wrap.title = label;
  }

  function addPicker(langBtn) {
    // group the picker with the ع / EN button at the end of the top bar
    var tools = document.createElement('div');
    tools.className = 'top-tools';
    langBtn.parentNode.insertBefore(tools, langBtn);
    tools.appendChild(langBtn);

    var wrap = document.createElement('label');
    wrap.className = 'theme-pick';
    var icon = document.createElement('span');
    var select = document.createElement('select');
    select.autocomplete = 'off';   // after "back", the browser must not put an old choice back in the menu
    // two rows in the phone's own menu: colours, then glass (D51)
    var groups = [document.createElement('optgroup'), document.createElement('optgroup')];
    MODES.concat(['g:glass', 'g:basic']).forEach(function (m) {
      var o = document.createElement('option');
      o.value = m;
      groups[m.indexOf('g:') === 0 ? 1 : 0].appendChild(o);
    });
    select.appendChild(groups[0]); select.appendChild(groups[1]);
    select.addEventListener('change', function () {
      var v = select.value;
      if (v.indexOf('g:') === 0) { setGlass(v.slice(2)); select.value = mode; }
      else set(v);
    });
    wrap.appendChild(icon); wrap.appendChild(select);
    tools.appendChild(wrap);
    var p = { wrap: wrap, icon: icon, select: select, groups: groups };
    pickers.push(p);
    update(p);
  }

  function set(m) {
    if (MODES.indexOf(m) < 0) return;
    mode = m;
    remember(m);
    apply(false);
  }

  window.PL_theme = {
    get mode() { return mode; },          // what the student chose: auto, light, dark or black
    get theme() { return resolve(mode); }, // what is on screen now: light, dark or black
    set: set,
    get glass() { return glassNow(); },   // glass or basic (D51)
    setGlass: setGlass
  };

  // follow the device while on "auto"
  if (dark) {
    var follow = function () { if (mode === 'auto') apply(false); };
    if (dark.addEventListener) dark.addEventListener('change', follow); else if (dark.addListener) dark.addListener(follow);
  }

  // Another open tab changed the look, or "back" brought this page out of the browser's memory:
  // read the saved choices again, so every open page shows the same look.
  function sync() {
    mode = saved();
    var g = null;
    try { g = localStorage.getItem(GKEY); } catch (e) { /* private mode */ }
    if (g) {
      g = g === 'glass' ? 'glass' : 'basic';
      if (glassNow() !== g) {
        root.setAttribute('data-glass', g);
        document.dispatchEvent(new CustomEvent('glasschange', { detail: { glass: g, auto: false } }));
      }
    }
    apply(false);
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === GKEY || e.key === null) sync(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) sync(); });

  // printing (and the PDF report) always uses light colours
  var before = null;
  window.addEventListener('beforeprint', function () {
    before = root.getAttribute('data-theme');
    if (before !== 'light') { root.setAttribute('data-theme', 'light'); document.dispatchEvent(new CustomEvent('themechange', { detail: { mode: mode, theme: 'light' } })); }
  });
  window.addEventListener('afterprint', function () { if (before && before !== 'light') apply(true); before = null; });

  function start() {
    document.querySelectorAll('[data-lang-toggle]').forEach(addPicker);
    document.addEventListener('langchange', function () { pickers.forEach(update); });
    apply(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
