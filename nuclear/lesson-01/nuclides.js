/* 05.1.01 Lesson 01: "How empty is the atom?", the nuclide builder, and Test yourself.
   Test yourself is written here for now. When the shared Test-yourself tool (02.1) exists,
   move these questions into it instead of copying this code. */
(function () {
  'use strict';
  var D = window.L01_DATA, EL = window.L01_ELEMENTS, STABLE = window.L01_STABLE, LONG = window.L01_LONGLIVED;
  function t(key) { return window.PL_i18n ? window.PL_i18n.t(key) : key; }
  function lang() { return window.PL_i18n ? window.PL_i18n.lang : 'ar'; }
  function fill(s, map) { return s.replace(/\{(\w+)\}/g, function (m, k) { return map[k] !== undefined ? map[k] : m; }); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function num(x, digits) { return x.toLocaleString('en-US', { maximumFractionDigits: digits === undefined ? 0 : digits }); }

  /* ---------- 1. How empty is the atom? (hydrogen: Bohr radius / proton radius) ---------- */
  var RATIO = D.bohrRadius / D.protonRadius; // about 62,900
  var opts = document.getElementById('e-opts'), out = document.getElementById('e-out'), pitch = document.getElementById('e-pitch');
  var pickedD = 0.01;
  function showScale() {
    var atom = pickedD * RATIO; // metres
    out.textContent = atom < 1000 ? '≈ ' + num(atom < 100 ? Math.round(atom) : Math.round(atom / 10) * 10) + ' m' : '≈ ' + num(atom / 1000, 1) + ' km';
    var n = atom / 105, picked = opts.querySelector('[aria-pressed="true"]');
    pitch.textContent = fill(t('l01.ePitch'), { n: n < 1 ? num(n, 1) : num(n), o: picked ? picked.textContent : '' });
  }
  if (opts) {
    opts.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(opts.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      pickedD = parseFloat(b.getAttribute('data-d')); showScale();
    });
  }

  /* ---------- 2. Nuclide builder ---------- */
  var Z_MIN = 1, Z_MAX = 20, N_MIN = 0, N_MAX = 30;
  var cards = [document.getElementById('nucA'), document.getElementById('nucB')];
  var state = cards.map(function (c) { return { z: +c.getAttribute('data-z'), n: +c.getAttribute('data-n') }; });

  function status(z, a) {
    if ((STABLE[z] || []).indexOf(a) >= 0) return 'stable';
    if ((LONG[z] || []).indexOf(a) >= 0) return 'long';
    return 'other';
  }

  function nucleusSVG(z, n) {
    var A = z + n, R = 70, c = R / Math.sqrt(A + 0.5), r = Math.max(4, c * 0.98), ga = Math.PI * (3 - Math.sqrt(5));
    var svg = '<svg viewBox="-92 -92 184 184" aria-hidden="true">';
    var items = [];
    for (var k = 0; k < A; k++) {
      var isP = Math.floor((k + 1) * z / A) > Math.floor(k * z / A); // spread protons evenly among neutrons
      var rr = c * Math.sqrt(k + 0.5), th = k * ga;
      items.push({ x: rr * Math.cos(th), y: rr * Math.sin(th), p: isP, k: k });
    }
    items.reverse().forEach(function (it) { // outer ones first, so the centre is on top
      svg += '<circle class="' + (it.p ? 'p' : 'n') + '" cx="' + it.x.toFixed(1) + '" cy="' + it.y.toFixed(1) + '" r="' + r.toFixed(1) + '"/>';
    });
    return svg + '</svg>';
  }

  function stepper(kind, i) {
    var wrap = el('div', 'l01-step');
    var minus = el('button', null, '−'), plus = el('button', null, '+');
    minus.type = plus.type = 'button';
    minus.setAttribute('aria-label', t(kind === 'p' ? 'l01.remP' : 'l01.remN'));
    plus.setAttribute('aria-label', t(kind === 'p' ? 'l01.addP' : 'l01.addN'));
    var s = state[i];
    if (kind === 'p') { minus.disabled = s.z <= Z_MIN; plus.disabled = s.z >= Z_MAX; }
    else { minus.disabled = s.n <= N_MIN; plus.disabled = s.n >= N_MAX; }
    minus.addEventListener('click', function () { change(i, kind, -1); });
    plus.addEventListener('click', function () { change(i, kind, +1); });
    var mid = el('span');
    var dot = el('span', 'l01-dot ' + kind);
    mid.appendChild(dot);
    mid.appendChild(document.createTextNode(kind === 'p' ? 'Z = ' + s.z : 'N = ' + s.n));
    mid.className = 'ltr';
    // in Arabic the "+" sits on the left (start of reading is right), keep − then + in reading order
    wrap.appendChild(minus); wrap.appendChild(mid); wrap.appendChild(plus);
    return wrap;
  }

  function renderCard(i) {
    var c = cards[i], s = state[i], A = s.z + s.n, e = EL[s.z];
    var labelKey = i === 0 ? 'l01.nucA' : 'l01.nucB';
    c.innerHTML = '';
    var lab = el('span', 'l01-label', t(labelKey)); lab.setAttribute('data-i18n', labelKey); c.appendChild(lab);
    var pic = el('div'); pic.innerHTML = nucleusSVG(s.z, s.n); c.appendChild(pic);
    var sym = el('span', 'l01-nuc-sym ltr');
    var az = el('span', 'l01-az'); az.appendChild(el('span', 'l01-a', String(A))); az.appendChild(el('span', 'l01-z', String(s.z)));
    sym.appendChild(az); sym.appendChild(document.createTextNode(e[0]));
    c.appendChild(sym);
    c.appendChild(el('span', 'l01-nuc-name', (lang() === 'ar' ? e[1] : e[2]) + '-' + A));
    var nums = el('span', 'l01-nuc-nums ltr', 'Z = ' + s.z + ' · N = ' + s.n + ' · A = ' + A); c.appendChild(nums);
    var st = status(s.z, A);
    var badge = el('span', 'l01-nuc-status' + (st === 'stable' ? ' is-stable' : ''),
      t(st === 'stable' ? 'l01.stable' : st === 'long' ? 'l01.longLived' : 'l01.unstable'));
    c.appendChild(badge);
    var steps = el('div', 'l01-steppers'); steps.appendChild(stepper('p', i)); steps.appendChild(stepper('n', i));
    c.appendChild(steps);
    c.setAttribute('aria-label', e[2] + '-' + A);
  }

  function renderRelation() {
    var a = state[0], b = state[1], txt;
    if (a.z === b.z && a.n === b.n) txt = t('l01.rSame');
    else if (a.z === b.z) txt = fill(t('l01.rIsotope'), { v: a.z });
    else if (a.n === b.n) txt = fill(t('l01.rIsotone'), { v: a.n });
    else if (a.z + a.n === b.z + b.n) txt = fill(t('l01.rIsobar'), { v: a.z + a.n });
    else txt = t('l01.rNone');
    document.getElementById('b-rel').textContent = txt;
  }

  function change(i, kind, d) {
    var s = state[i];
    if (kind === 'p') s.z = Math.max(Z_MIN, Math.min(Z_MAX, s.z + d));
    else s.n = Math.max(N_MIN, Math.min(N_MAX, s.n + d));
    renderCard(i); renderRelation();
    // keep keyboard focus on the same button after re-drawing
    var btns = cards[i].querySelectorAll('.l01-step button');
    var idx = (kind === 'p' ? 0 : 2) + (d > 0 ? 1 : 0);
    if (btns[idx] && !btns[idx].disabled) btns[idx].focus();
  }

  /* ---------- 3. Test yourself ---------- */
  var QUIZ = [{ k: 'q1', right: 0 }, { k: 'q2', right: 1 }, { k: 'q3', right: 1 }, { k: 'q4', right: 1 }, { k: 'q5', right: 2 }, { k: 'q6', right: 1 }];
  var answers = QUIZ.map(function () { return -1; });
  var box = document.getElementById('quiz-box'), score = document.getElementById('quiz-score');

  function renderQuiz() {
    box.innerHTML = '';
    QUIZ.forEach(function (q, qi) {
      var card = el('div', 'card l01-q');
      card.appendChild(el('p', 'l01-q-text', (qi + 1) + '. ' + t('l01.' + q.k)));
      var list = el('div', 'l01-q-opts'); list.setAttribute('role', 'group');
      ['a', 'b', 'c'].forEach(function (letter, oi) {
        var b = el('button', null, t('l01.' + q.k + letter)); b.type = 'button';
        var answered = answers[qi] >= 0;
        if (answered) {
          b.disabled = true;
          if (oi === q.right) b.classList.add('is-right');
          else if (oi === answers[qi]) b.classList.add('is-wrong');
        }
        b.addEventListener('click', function () { answers[qi] = oi; renderQuiz(); });
        list.appendChild(b);
      });
      card.appendChild(list);
      if (answers[qi] >= 0) {
        var exp = el('p', 'l01-q-exp');
        exp.appendChild(el('strong', null, (answers[qi] === q.right ? t('l01.qRight') : t('l01.qWrong')) + ' '));
        exp.appendChild(document.createTextNode(t('l01.' + q.k + 'e')));
        card.appendChild(exp);
      }
      box.appendChild(card);
    });
    var done = answers.filter(function (a) { return a >= 0; }).length;
    var right = answers.filter(function (a, i) { return a === QUIZ[i].right; }).length;
    score.textContent = done ? fill(t('l01.qScore'), { s: right, n: QUIZ.length }) : '';
  }
  document.getElementById('quiz-reset').addEventListener('click', function () {
    answers = QUIZ.map(function () { return -1; }); renderQuiz();
  });

  function renderAll() { showScale(); renderCard(0); renderCard(1); renderRelation(); renderQuiz(); }
  document.addEventListener('langchange', renderAll);
  renderAll();
})();
