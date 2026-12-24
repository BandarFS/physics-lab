/* 09.1.01 Computer lesson 01, sections 2 and 3: eight lamps that write a number, and letters as numbers.
   Bits always run left to right with the largest place first, also in Arabic. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, PL = window.PL, t = PL.t, el = PL.el;
  var TARGET = parseInt(window.C01_DATA.message.join(''), 2);

  /* ---------- section 2: the lamps ---------- */
  var value = 0, lamps = [];
  for (var p = 7; p >= 0; p--) (function (place) {
    var col = el('div', 'c01-lamp-col'), b = el('button', 'c01-lamp');
    b.type = 'button';
    b.addEventListener('click', function () { value ^= place; show(); });
    col.appendChild(el('span', 'c01-place', String(place))); col.appendChild(b);
    $('lp-row').appendChild(col); lamps.push({ place: place, b: b });
  })(1 << p);

  function show() {
    var parts = [];
    lamps.forEach(function (l) {
      var on = (value & l.place) > 0; if (on) parts.push(l.place);
      l.b.textContent = on ? '1' : '0'; l.b.classList.toggle('is-on', on);
      l.b.setAttribute('aria-pressed', String(on)); l.b.setAttribute('aria-label', t('c01.lLamp', { n: l.place }));
    });
    $('lp-sum').textContent = (parts.length > 1 ? parts.join(' + ') + ' = ' : '') + value;
    $('lp-msg').textContent = value === TARGET ? t('c01.lDone') : value === 255 ? t('c01.lFull') : t('c01.lTask');
    $('lp-msg').classList.toggle('is-ok', value === TARGET);
    if (value === TARGET) PL.Done('lamps', true); // stays green once it has been found
  }
  $('lp-plus').addEventListener('click', function () { value = (value + 1) % 256; show(); });
  $('lp-off').addEventListener('click', function () { value = 0; show(); });

  /* ---------- section 3: every letter is a number ---------- */
  var input = $('nm-in');
  function bytes(n) { return n < 256 ? 1 : n < 65536 ? 2 : 3; }
  function card(ch) {
    var n = ch.codePointAt(0), c = el('div', 'c01-card'), k = bytes(n), bits = n.toString(2).padStart(8 * k, '0');
    var shown = n === 32 ? '␣' : /\p{M}/u.test(ch) ? '◌' + ch : ch, face = el('span', 'c01-ch', shown);
    c.appendChild(face);
    if (n === 32) c.appendChild(el('span', 'c01-ch-n', t('c01.nSpace')));
    else if (/[\p{Cf}\p{Cc}\uFE00-\uFE0F]/u.test(ch)) { face.textContent = '◌'; c.appendChild(el('span', 'c01-ch-n', t('c01.nMark'))); }
    c.appendChild(el('span', 'c01-num ltr', String(n)));
    for (var i = 0; i < k; i++) {
      var row = el('span', 'c01-bits ltr');
      bits.slice(8 * i, 8 * i + 8).split('').forEach(function (d) { row.appendChild(el('i', d === '1' ? 'is-on' : '', d)); });
      c.appendChild(row);
    }
    return c;
  }
  function letters() {
    var list = Array.from(input.value), out = $('nm-cards'), first = list.filter(function (c) { return /\p{L}/u.test(c); })[0] || '';
    out.textContent = '';
    out.dir = /[\u0590-\u08FF\uFB50-\uFEFC]/.test(first) ? 'rtl' : 'ltr'; // the cards follow the direction of the word
    list.forEach(function (c) { out.appendChild(card(c)); });
    $('nm-total').textContent = list.length ? t('c01.nTotal', { n: list.length, b: list.reduce(function (s, c) { return s + bytes(c.codePointAt(0)); }, 0) }) : t('c01.nEmpty');
  }
  input.addEventListener('input', letters);
  document.addEventListener('langchange', function () { show(); letters(); });
  show(); letters();
})();
