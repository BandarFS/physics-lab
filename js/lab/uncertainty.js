/* ============================================================
   Physics Lab: shared lab tools, part 3, the UNCERTAINTY CALCULATOR (02.1)
   Four small calculators in one box:
     1. Repeated readings  -> mean ± standard error
     2. Formula            -> propagate uncertainties through any formula
     3. Counting           -> Poisson: N ± √N, and rate R = N / t
     4. Compare            -> is the accepted value inside my range? (D5)

   How a lab uses it:
     var calc = PL.Uncertainty(document.getElementById('my-calc'), {
       tabs: ['formula', 'compare'],                       // which parts to show (default: all)
       formula: 'ln(2) / k',                               // starting formula (optional)
       vars: { k: { v: 0.2716, u: 0.004 } },               // starting values (optional)
       accepted: { v: 2.552, unit: 'min' }                 // for "Compare" (optional)
     });
     calc.set('formula', { vars: { k: { v: fit.m, u: fit.um } } }); // fill from the graph
     calc.summary()   // lines of text for the report

   For code: PL.propagate('ln(2)/k', { k: {v: .27, u: .01} }) -> { v, u, parts }
   The formula reader is our own small one: it never runs typed text as code.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  /* ---------- 1. A small, safe formula reader ---------- */
  var FUN = {
    sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1,
    ln: Math.log, log: Math.log10, sqrt: Math.sqrt, exp: Math.exp, abs: Math.abs
  };
  var CONST = { pi: Math.PI, 'π': Math.PI, e: Math.E };

  function tokens(s) {
    s = String(s).replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/√/g, 'sqrt');
    var out = [], re = /\s*(?:(\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?)|([A-Za-z_Ͱ-Ͽ][A-Za-z0-9_Ͱ-Ͽ]*)|(\*\*|[-+*/^(),]))/y, m;
    re.lastIndex = 0;
    while (re.lastIndex < s.length) {
      var at = re.lastIndex;
      if (/^\s*$/.test(s.slice(at))) break;
      m = re.exec(s);
      if (!m) throw new Error('bad:' + s.slice(at).trim().charAt(0));
      if (m[1] !== undefined) out.push({ t: 'n', v: parseFloat(m[1]) });
      else if (m[2] !== undefined) out.push({ t: 'id', v: m[2] });
      else out.push({ t: 'op', v: m[3] === '**' ? '^' : m[3] });
    }
    return out;
  }

  // Returns { fn(vars, deg), names[] }
  PL.formula = function (src) {
    var tk = tokens(src), i = 0, names = {};
    function peek(v) { return tk[i] && tk[i].t === 'op' && tk[i].v === v; }
    function expect(v) { if (!peek(v)) throw new Error('expect:' + v); i++; }
    function expr() {
      var a = term();
      while (peek('+') || peek('-')) { var op = tk[i++].v, b = term(); a = bin(op, a, b); }
      return a;
    }
    function term() {
      var a = unary();
      while (peek('*') || peek('/')) { var op = tk[i++].v, b = unary(); a = bin(op, a, b); }
      return a;
    }
    function unary() {
      if (peek('-')) { i++; var a = unary(); return function (V, d) { return -a(V, d); }; }
      if (peek('+')) { i++; return unary(); }
      return power();
    }
    function power() {
      var a = atom();
      if (peek('^')) { i++; var b = unary(); return function (V, d) { return Math.pow(a(V, d), b(V, d)); }; }
      return a;
    }
    function atom() {
      var k = tk[i++];
      if (!k) throw new Error('end');
      if (k.t === 'n') return function () { return k.v; };
      if (k.t === 'op' && k.v === '(') { var a = expr(); expect(')'); return a; }
      if (k.t === 'id') {
        var name = k.v;
        if (FUN[name] && peek('(')) {
          i++; var arg = expr(); expect(')');
          var f = FUN[name];
          if (f === 1) {
            var trig = Math[name];
            if (name.charAt(0) === 'a') return function (V, d) { var r = trig(arg(V, d)); return d ? r * 180 / Math.PI : r; };
            return function (V, d) { var x = arg(V, d); return trig(d ? x * Math.PI / 180 : x); };
          }
          return function (V, d) { return f(arg(V, d)); };
        }
        if (Object.prototype.hasOwnProperty.call(CONST, name) && !names[name]) return function () { return CONST[name]; };
        names[name] = 1;
        return function (V) { return V[name]; };
      }
      throw new Error('bad:' + k.v);
    }
    function bin(op, a, b) {
      if (op === '+') return function (V, d) { return a(V, d) + b(V, d); };
      if (op === '-') return function (V, d) { return a(V, d) - b(V, d); };
      if (op === '*') return function (V, d) { return a(V, d) * b(V, d); };
      return function (V, d) { return a(V, d) / b(V, d); };
    }
    if (!tk.length) throw new Error('empty');
    var fn = expr();
    if (i < tk.length) throw new Error('bad:' + tk[i].v);
    return { fn: fn, names: Object.keys(names) };
  };

  // Uncertainty of f(x, y, ...) for independent variables:
  //   u_f² = Σ (∂f/∂x · u_x)²   (derivatives found numerically)
  PL.propagate = function (src, vars, deg) {
    var F = typeof src === 'string' ? PL.formula(src) : src;
    var V = {};
    F.names.forEach(function (n) { V[n] = vars[n] ? vars[n].v : NaN; });
    var f0 = F.fn(V, deg), sum = 0, parts = [];
    F.names.forEach(function (n) {
      var u = vars[n] && PL.isNum(vars[n].u) ? vars[n].u : 0;
      var x = V[n], h = Math.max(Math.abs(x) * 1e-6, 1e-10);
      var A = Object.assign({}, V), B = Object.assign({}, V);
      A[n] = x + h; B[n] = x - h;
      var d = (F.fn(A, deg) - F.fn(B, deg)) / (2 * h);
      var c = d * u;
      sum += c * c;
      parts.push({ name: n, d: d, c: Math.abs(c) });
    });
    var u = Math.sqrt(sum);
    parts.forEach(function (p) { p.share = sum > 0 ? p.c * p.c / sum : 0; });
    return { v: f0, u: u, parts: parts };
  };

  /* ---------- 2. The calculator box ---------- */
  var ALL = ['repeat', 'formula', 'count', 'compare'];

  PL.Uncertainty = function (host, o) {
    o = o || {};
    var tabs = o.tabs || ALL, cur = tabs[0];
    var st = {
      repeat: { text: o.readings || '', unit: '' },
      formula: { src: o.formula || '', vars: o.vars ? clone(o.vars) : {}, deg: true },
      count: { N: '', t: '', unit: 's' },
      compare: { v: '', u: '', acc: o.accepted ? String(o.accepted.v) : '', unit: o.accepted ? o.accepted.unit || '' : '' }
    };
    var last = {};   // last results, for the report
    function clone(x) { return JSON.parse(JSON.stringify(x)); }

    host.innerHTML = '';
    host.classList.add('pl-unc');
    var tabBar = PL.el('div', 'pl-tabs'); tabBar.setAttribute('role', 'tablist');
    var panel = PL.el('div', 'pl-panel'); panel.setAttribute('role', 'tabpanel');
    host.appendChild(tabBar); host.appendChild(panel);

    function drawTabs() {
      tabBar.innerHTML = '';
      tabs.forEach(function (k) {
        var b = PL.el('button', 'pl-chip', PL.t('lab.u_' + k)); b.type = 'button';
        b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === cur ? 'true' : 'false');
        b.addEventListener('click', function () { cur = k; drawTabs(); drawPanel(); });
        tabBar.appendChild(b);
      });
    }

    function field(label, value, onInput, cls, ltr) {
      var w = PL.el('label', 'pl-field' + (cls ? ' ' + cls : ''));
      w.appendChild(PL.el('span', null, label));
      var i = PL.el('input'); i.type = 'text'; i.value = value; i.autocomplete = 'off';
      if (ltr !== false) { i.dir = 'ltr'; i.inputMode = 'decimal'; }
      i.addEventListener('input', function () { onInput(i.value); });
      w.appendChild(i);
      return w;
    }
    function result(box, label, text, note) {
      box.innerHTML = '';
      var p = PL.el('p', 'pl-res pl-res-big');
      p.appendChild(PL.el('span', 'pl-res-k', label));
      p.appendChild(PL.el('span', 'ltr pl-res-v', text));
      box.appendChild(p);
      if (note) box.appendChild(PL.el('p', 'pl-hint', note));
    }
    function nums(text) {
      return String(text).split(/[\s;\n،]+|,(?=\s)/).map(PL.parse).filter(PL.isNum);
    }

    function drawPanel() {
      panel.innerHTML = '';
      panel.appendChild(PL.el('p', 'pl-hint', PL.t('lab.u_' + cur + 'Help')));
      ({ repeat: pRepeat, formula: pFormula, count: pCount, compare: pCompare })[cur]();
    }

    // 1. Repeated readings
    function pRepeat() {
      var s = st.repeat;
      var w = PL.el('label', 'pl-field pl-wide');
      w.appendChild(PL.el('span', null, PL.t('lab.uReadings')));
      var ta = PL.el('textarea'); ta.dir = 'ltr'; ta.rows = 3; ta.value = s.text;
      ta.placeholder = '2.61  2.48  2.55  2.59  2.50';
      w.appendChild(ta); panel.appendChild(w);
      var row = PL.el('div', 'pl-fields');
      row.appendChild(field(PL.t('lab.uUnit'), s.unit, function (v) { s.unit = v; calc(); }, 'pl-short', false));
      panel.appendChild(row);
      var out = PL.el('div', 'pl-out'); panel.appendChild(out);
      ta.addEventListener('input', function () { s.text = ta.value; calc(); });
      function calc() {
        var r = PL.stats(nums(s.text)), u = s.unit ? ' ' + s.unit : '';
        if (r.n < 2) { out.innerHTML = ''; out.appendChild(PL.el('p', 'pl-hint', PL.t('lab.uNeed2'))); last.repeat = null; return; }
        result(out, PL.t('lab.uMean'), PL.fmtU(r.mean, r.se) + u,
          PL.t('lab.uRepeatNote', { n: r.n, sd: PL.iso(PL.fmt(r.sd, 3) + u), se: PL.iso(PL.fmt(r.se, 3) + u) }));
        last.repeat = PL.t('lab.u_repeat') + ': ' + PL.iso(PL.fmtU(r.mean, r.se) + u + ' (n = ' + r.n + ', SD = ' + PL.fmt(r.sd, 3) + ')');
      }
      calc();
    }

    // 2. Formula
    function pFormula() {
      var s = st.formula;
      panel.appendChild(field(PL.t('lab.uFormula'), s.src, function (v) { s.src = v; varsBox(); }, 'pl-wide'));
      panel.lastChild.querySelector('input').inputMode = 'text';
      panel.lastChild.querySelector('input').classList.add('pl-mono');
      panel.lastChild.querySelector('input').placeholder = 'ln(2) / k';
      var degW = PL.el('label', 'pl-check');
      var deg = PL.el('input'); deg.type = 'checkbox'; deg.checked = s.deg;
      deg.addEventListener('change', function () { s.deg = deg.checked; calc(); });
      degW.appendChild(deg); degW.appendChild(PL.el('span', null, PL.t('lab.uDeg')));
      panel.appendChild(degW);
      var vb = PL.el('div', 'pl-vars'); panel.appendChild(vb);
      var out = PL.el('div', 'pl-out'); panel.appendChild(out);
      var F = null;

      function varsBox() {
        vb.innerHTML = '';
        try { F = PL.formula(s.src); } catch (e) { F = null; }
        if (!s.src.trim()) { out.innerHTML = ''; return; }
        if (!F) { out.innerHTML = ''; out.appendChild(PL.el('p', 'pl-hint pl-bad', PL.t('lab.uBadFormula'))); last.formula = null; return; }
        F.names.forEach(function (n) {
          var V = s.vars[n] = s.vars[n] || { v: '', u: '' };
          var row = PL.el('div', 'pl-fields pl-var');
          row.appendChild(PL.el('span', 'pl-var-name ltr', n));
          row.appendChild(field(PL.t('lab.uValue'), V.v, function (x) { V.v = x; calc(); }));
          row.appendChild(field(PL.t('lab.uPlusMinus'), V.u, function (x) { V.u = x; calc(); }));
          vb.appendChild(row);
        });
        calc();
      }
      function calc() {
        if (!F) return;
        var V = {}, ok = true;
        F.names.forEach(function (n) {
          var v = PL.parse(s.vars[n].v), u = PL.parse(s.vars[n].u);
          if (!PL.isNum(v)) ok = false;
          V[n] = { v: v, u: PL.isNum(u) ? Math.abs(u) : 0 };
        });
        out.innerHTML = '';
        if (!ok) { out.appendChild(PL.el('p', 'pl-hint', PL.t('lab.uFill'))); last.formula = null; return; }
        var r = PL.propagate(F, V, s.deg);
        if (!PL.isNum(r.v)) { out.appendChild(PL.el('p', 'pl-hint pl-bad', PL.t('lab.uNaN'))); last.formula = null; return; }
        result(out, PL.t('lab.uResult'), 'f = ' + PL.fmtU(r.v, r.u));
        // which variable adds most of the uncertainty? (a good discussion point)
        if (r.parts.length > 1 && r.u > 0) {
          var ul = PL.el('ul', 'pl-shares');
          r.parts.slice().sort(function (a, b) { return b.share - a.share; }).forEach(function (p) {
            var li = PL.el('li');
            li.appendChild(PL.el('span', 'ltr', p.name));
            var bar = PL.el('span', 'pl-share-bar'); var fillEl = PL.el('span'); fillEl.style.width = (p.share * 100).toFixed(0) + '%';
            bar.appendChild(fillEl); li.appendChild(bar);
            li.appendChild(PL.el('span', 'ltr pl-share-n', (p.share * 100).toFixed(0) + '%'));
            ul.appendChild(li);
          });
          out.appendChild(PL.el('p', 'pl-hint', PL.t('lab.uShares')));
          out.appendChild(ul);
        }
        out.appendChild(PL.el('p', 'pl-hint ltr pl-mono', 'u_f² = Σ (∂f/∂x · u_x)²'));
        last.formula = PL.t('lab.u_formula') + ': ' + PL.iso(s.src + ' = ' + PL.fmtU(r.v, r.u));
      }
      varsBox();
    }

    // 3. Counting (Poisson)
    function pCount() {
      var s = st.count;
      var row = PL.el('div', 'pl-fields');
      row.appendChild(field(PL.t('lab.uCounts'), s.N, function (v) { s.N = v; calc(); }));
      row.appendChild(field(PL.t('lab.uTime'), s.t, function (v) { s.t = v; calc(); }));
      row.appendChild(field(PL.t('lab.uUnit'), s.unit, function (v) { s.unit = v; calc(); }, 'pl-short', false));
      panel.appendChild(row);
      var out = PL.el('div', 'pl-out'); panel.appendChild(out);
      function calc() {
        var N = PL.parse(s.N), t = PL.parse(s.t);
        out.innerHTML = '';
        if (!PL.isNum(N) || N < 0) { last.count = null; return; }
        var u = Math.sqrt(N);
        result(out, PL.t('lab.uCountRes'), 'N = ' + PL.fmtU(N, u || 1) ,
          PL.t('lab.uRel', { p: PL.iso(N > 0 ? PL.fmt(100 / Math.sqrt(N), 2) : '—') }));
        last.count = PL.t('lab.u_count') + ': ' + PL.iso('N = ' + PL.fmtU(N, u || 1));
        if (PL.isNum(t) && t > 0) {
          var p = PL.el('p', 'pl-res pl-res-big');
          p.appendChild(PL.el('span', 'pl-res-k', PL.t('lab.uRate')));
          p.appendChild(PL.el('span', 'ltr pl-res-v', 'R = ' + PL.fmtU(N / t, (u || 1) / t) + ' ' + (s.unit ? 'counts/' + s.unit : '')));
          out.appendChild(p);
          last.count += '، ' + PL.iso('R = ' + PL.fmtU(N / t, (u || 1) / t) + (s.unit ? ' /' + s.unit : ''));
        }
      }
      calc();
    }

    // 4. Compare with the accepted value (D5)
    function pCompare() {
      var s = st.compare;
      var row = PL.el('div', 'pl-fields');
      row.appendChild(field(PL.t('lab.uMeasured'), s.v, function (v) { s.v = v; calc(); }));
      row.appendChild(field(PL.t('lab.uPlusMinus'), s.u, function (v) { s.u = v; calc(); }));
      row.appendChild(field(PL.t('lab.uAccepted'), s.acc, function (v) { s.acc = v; calc(); }));
      row.appendChild(field(PL.t('lab.uUnit'), s.unit, function (v) { s.unit = v; calc(); }, 'pl-short', false));
      panel.appendChild(row);
      var out = PL.el('div', 'pl-out'); panel.appendChild(out);
      function calc() {
        var v = PL.parse(s.v), u = Math.abs(PL.parse(s.u)), a = PL.parse(s.acc), un = s.unit ? ' ' + s.unit : '';
        out.innerHTML = '';
        if (!PL.isNum(v) || !PL.isNum(u) || u === 0 || !PL.isNum(a)) { last.compare = null; return; }
        var k = Math.abs(v - a) / u;
        var r = PL.roundU(v, u);
        var verdict = k <= 1 ? 'lab.uIn1' : k <= 2 ? 'lab.uIn2' : 'lab.uOut';
        result(out, PL.t('lab.uRange'), PL.fmt(r.x - r.u, 6) + ' … ' + PL.fmt(r.x + r.u, 6) + un);
        var p = PL.el('p', 'pl-verdict ' + (k <= 2 ? 'is-in' : 'is-out'), PL.t(verdict, { k: PL.iso(PL.fmt(k, 2)) }));
        out.appendChild(p);
        out.appendChild(PL.el('p', 'pl-hint', PL.t('lab.uDiff', { d: PL.iso(PL.fmt(Math.abs(v - a) / Math.abs(a) * 100, 2)) })));
        last.compare = PL.t('lab.uSentence', { v: PL.iso(PL.fmtU(v, u) + un), a: PL.iso(PL.fmt(a) + un) }) + ' ' + PL.t(verdict, { k: PL.iso(PL.fmt(k, 2)) });
      }
      calc();
    }

    document.addEventListener('langchange', function () { drawTabs(); drawPanel(); });
    drawTabs(); drawPanel();

    return {
      // Fill a part from the lab, e.g. the slope from the graph
      set: function (tab, vals) {
        if (tab === 'formula') { if (vals.formula) st.formula.src = vals.formula; if (vals.vars) Object.keys(vals.vars).forEach(function (k) { st.formula.vars[k] = { v: String(+vals.vars[k].v.toPrecision(8)), u: String(+vals.vars[k].u.toPrecision(4)) }; }); }
        if (tab === 'compare') ['v', 'u', 'acc', 'unit'].forEach(function (k) { if (vals[k] !== undefined) st.compare[k] = PL.isNum(vals[k]) ? String(+vals[k].toPrecision(8)) : vals[k]; });
        if (tab === 'repeat' && vals.readings) st.repeat.text = vals.readings.join('  ');
        if (tabs.indexOf(tab) >= 0) { cur = tab; drawTabs(); drawPanel(); }
      },
      summary: function () {
        var keep = cur;
        tabs.forEach(function (k) { cur = k; drawPanel(); });   // refresh every result
        cur = keep; drawPanel();
        return tabs.map(function (k) { return last[k]; }).filter(Boolean);
      }
    };
  };
})();
