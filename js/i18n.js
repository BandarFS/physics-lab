/* ============================================================
   Physics Lab: the shared bilingual tool (ع / EN)
   One file for the whole site. Every page and experiment uses it.

   How a page uses it:
     <span data-i18n="home.h1">Arabic text</span>        -> plain text
     <p data-i18n-html="home.eq">… <span class="ltr">…</span></p> -> text with simple markup
     <button data-i18n-attr="aria-label:common.toggleAria">  -> an attribute
   Arabic is written in the HTML itself, so the page reads fine even
   before this script runs. The words for both languages live in
   js/strings.js (window.STRINGS).

   The choice is remembered on this device (localStorage), and the
   whole layout flips: <html lang="ar" dir="rtl"> or lang="en" dir="ltr".
   Other scripts can listen:  document.addEventListener('langchange', fn)
   ============================================================ */
(function () {
  'use strict';
  var KEY = 'physicslab.lang';
  var LANGS = ['ar', 'en'];

  function saved() {
    try { var v = localStorage.getItem(KEY); return LANGS.indexOf(v) >= 0 ? v : null; } catch (e) { return null; }
  }
  function remember(lang) {
    try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode: just don't remember */ }
  }

  // First visit, before the reader has chosen: follow the device. Arabic anywhere in
  // its language list gives Arabic, otherwise English. Nothing is saved until they press the button.
  function device() {
    var list = [].concat(navigator.languages || navigator.language || 'ar');
    return list.some(function (x) { return /^ar/i.test(x); }) ? 'ar' : 'en';
  }

  function lookup(lang, key) {
    var table = (window.STRINGS || {})[lang] || {};
    return Object.prototype.hasOwnProperty.call(table, key) ? table[key] : null;
  }

  function apply(lang) {
    var root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var s = lookup(lang, el.getAttribute('data-i18n'));
      if (s !== null) el.textContent = s;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var s = lookup(lang, el.getAttribute('data-i18n-html'));
      if (s !== null) el.innerHTML = s; // strings.js is our own file, never user input
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':');
        if (p.length !== 2) return;
        var s = lookup(lang, p[1].trim());
        if (s !== null) el.setAttribute(p[0].trim(), s);
      });
    });

    window.PL_LANG = lang;
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }

  function set(lang) {
    if (LANGS.indexOf(lang) < 0) return;
    remember(lang);
    apply(lang);
  }

  // Public helpers for other scripts (for example, labels drawn inside a canvas)
  window.PL_i18n = {
    get lang() { return window.PL_LANG || 'ar'; },
    t: function (key) { return lookup(window.PL_LANG || 'ar', key) || key; },
    set: set
  };

  function start() {
    document.querySelectorAll('[data-lang-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        set((window.PL_LANG || 'ar') === 'ar' ? 'en' : 'ar');
      });
    });
    apply(saved() || device());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
