/* ============================================================
   Physics Lab: shared lab tools, part 0, the core (02.1)
   Loaded before every other file in js/lab/.
   Holds the maths every tool needs, in one place:
     PL.fmt(x)              a plain number, 4 significant figures
     PL.fmtU(x, u)          "2.55 ± 0.07", rounded the lab way
     PL.stats([..])         mean, standard deviation, standard error
     PL.fit(points, opts)   straight-line least-squares fit with uncertainties
     PL.niceTicks(a, b, n)  axis ticks on the 1-2-5 rule (D10)
     PL.hash(text)          short code for the report (D15)
     PL.t(key, values)      a word in the current language, with {x} filled in
     PL.el(tag, cls, text)  make an element (text is never read as HTML)
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL = window.PL || {};

  /* ---------- words ---------- */
  PL.t = function (key, values) {
    var s = window.PL_i18n ? window.PL_i18n.t(key) : key;
    if (values) s = s.replace(/\{(\w+)\}/g, function (m, k) { return values[k] !== undefined ? values[k] : m; });
    return s;
  };
  PL.lang = function () { return window.PL_i18n ? window.PL_i18n.lang : 'ar'; };

  // Keep a number or formula left-to-right inside an Arabic sentence (D3)
  PL.iso = function (s) { return '\u2066' + s + '\u2069'; };

  PL.el = function (tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  };

  /* ---------- numbers ---------- */
  function isNum(x) { return typeof x === 'number' && isFinite(x); }
  PL.isNum = isNum;

  // Read what a student typed: accepts "1.5", "1,5", Arabic digits "١٫٥", "2e-3".
  PL.parse = function (s) {
    if (isNum(s)) return s;
    if (s === null || s === undefined) return NaN;
    s = String(s).trim()
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/[٫,]/g, '.').replace(/[−–]/g, '-').replace(/\s+/g, '');
    if (s === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
    return parseFloat(s);
  };

  // A typed number, tidy for the report: ".931" → "0.931", "١٫٥" → "1.5". Digits are never added or dropped.
  PL.tidy = function (s) {
    if (!isNum(PL.parse(s))) return String(s).trim();
    return String(s).trim()
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/[٫,]/g, '.').replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/^\+/, '').replace(/^(-?)\./, '$10.').replace(/\.$/, '');
  };

  // A plain number with `sig` significant figures (default 4). Very big or
  // very small numbers use powers of ten: 3.20×10⁻⁴.
  var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  function sup(n) { return String(n).split('').map(function (c) { return SUP[c] || c; }).join(''); }
  PL.sup = sup;

  PL.fmt = function (x, sig) {
    if (!isNum(x)) return '—';
    sig = sig || 4;
    if (x === 0) return '0';
    var e = Math.floor(Math.log10(Math.abs(x)));
    if (e >= 6 || e <= -4) {
      var m = x / Math.pow(10, e);
      return trim(m.toFixed(sig - 1)) + '×10' + sup(e);
    }
    return trim(x.toFixed(Math.max(0, sig - 1 - e)));
  };
  function trim(s) { return s.indexOf('.') < 0 ? s : s.replace(/0+$/, '').replace(/\.$/, ''); }

  // Value ± uncertainty, rounded the usual lab way:
  // the uncertainty keeps 2 significant figures if it starts with 1 or 2
  // (e.g. 0.14), otherwise 1 (e.g. 0.3). The value is rounded to the same place.
  PL.roundU = function (x, u) {
    if (!isNum(x)) return null;
    if (!isNum(u) || u <= 0) return { x: x, u: u, dec: null };
    var e = Math.floor(Math.log10(u));
    var lead = u / Math.pow(10, e);
    var place = lead < 3 ? e - 1 : e;            // the last kept digit's power of ten
    if (Math.round(u / Math.pow(10, place)) * Math.pow(10, place) >= Math.pow(10, place + (lead < 3 ? 2 : 1)))
      place += 1;                                // e.g. 0.096 rounds to 0.10
    var step = Math.pow(10, place);
    return { x: Math.round(x / step) * step, u: Math.round(u / step) * step, dec: -place };
  };

  PL.fmtU = function (x, u, unit) {
    if (!isNum(x)) return '—';
    var r = PL.roundU(x, u);
    var out;
    if (r.dec === null) out = PL.fmt(x);
    else {
      var e = Math.floor(Math.log10(Math.max(Math.abs(r.x), r.u)));
      if (e >= 5 || e <= -4) {               // use a shared power of ten: (3.2 ± 0.4)×10⁻⁵
        var k = Math.pow(10, e), d = Math.max(0, r.dec + e);
        out = '(' + (r.x / k).toFixed(d) + ' ± ' + (r.u / k).toFixed(d) + ')×10' + sup(e);
      } else {
        var dd = Math.max(0, r.dec);
        out = r.x.toFixed(dd) + ' ± ' + r.u.toFixed(dd);
      }
    }
    return unit ? out + ' ' + unit : out;
  };

  /* ---------- statistics of repeated readings ---------- */
  PL.stats = function (xs) {
    xs = xs.filter(isNum);
    var n = xs.length, mean = NaN, sd = NaN, se = NaN;
    if (n) mean = xs.reduce(function (a, b) { return a + b; }, 0) / n;
    if (n > 1) {
      var ss = xs.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0);
      sd = Math.sqrt(ss / (n - 1));      // sample standard deviation
      se = sd / Math.sqrt(n);            // standard error of the mean
    }
    return { n: n, mean: mean, sd: sd, se: se,
      min: n ? Math.min.apply(null, xs) : NaN, max: n ? Math.max.apply(null, xs) : NaN };
  };

  /* ---------- straight-line fit y = m x + c ----------
     points: [{x, y, ey}]   ey = uncertainty in y (optional)
     opts.weighted: use 1/ey² weights (default: yes when every point has ey > 0)
     opts.origin:   force the line through (0, 0)
     Rules (D24): weighted when every point has an error bar; if chi2/dof > 1
     the uncertainties are scaled by sqrt(chi2/dof); cov = covariance(m, c).
     Returns slope m ± um, intercept c ± uc, and a goodness number:
       weighted   -> chi2 and chi2/dof
       unweighted -> R² ; the uncertainties come from the scatter of the points */
  PL.fit = function (points, opts) {
    opts = opts || {};
    var p = points.filter(function (q) { return isNum(q.x) && isNum(q.y); });
    var n = p.length;
    var need = opts.origin ? 1 : 2;
    if (n < need || (n === need && !opts.origin && p[0].x === p[1].x)) return null;
    var allErr = p.every(function (q) { return isNum(q.ey) && q.ey > 0; });
    var weighted = opts.weighted === undefined ? allErr : (opts.weighted && allErr);
    var w = p.map(function (q) { return weighted ? 1 / (q.ey * q.ey) : 1; });
    var S = 0, Sx = 0, Sy = 0, Sxx = 0, Sxy = 0;
    p.forEach(function (q, i) { S += w[i]; Sx += w[i] * q.x; Sy += w[i] * q.y; Sxx += w[i] * q.x * q.x; Sxy += w[i] * q.x * q.y; });
    var m, c, vm, vc, cov, D;
    if (opts.origin) {
      if (Sxx === 0) return null;
      m = Sxy / Sxx; c = 0; vm = 1 / Sxx; vc = 0; cov = 0;
    } else {
      D = S * Sxx - Sx * Sx;
      if (D === 0) return null;
      m = (S * Sxy - Sx * Sy) / D;
      c = (Sxx * Sy - Sx * Sxy) / D;
      vm = S / D; vc = Sxx / D; cov = -Sx / D;
    }
    var dof = n - (opts.origin ? 1 : 2);
    var chi2 = 0, ssr = 0, sst = 0, ybar = Sy / S;
    p.forEach(function (q, i) {
      var r = q.y - (m * q.x + c);
      chi2 += w[i] * r * r; ssr += r * r; sst += (q.y - ybar) * (q.y - ybar);
    });
    var scaled = false;
    if (!weighted) {                       // scale by the scatter of the points
      var s2 = dof > 0 ? ssr / dof : NaN;
      vm *= s2; vc *= s2; cov *= s2;
    } else if (dof > 0 && chi2 / dof > 1) {
      // D24: the points scatter more than their error bars say, so the error
      // bars alone would give too small an uncertainty. Scale by chi2/dof (PDG method).
      var k = chi2 / dof;
      vm *= k; vc *= k; cov *= k; scaled = true;
    }
    return {
      m: m, um: Math.sqrt(vm), c: c, uc: Math.sqrt(vc), n: n, weighted: weighted, origin: !!opts.origin,
      cov: cov,          // covariance of slope and intercept (they are correlated, D24):
                         // a lab that uses both, e.g. x-intercept = -c/m, must include it
      scaled: scaled,    // true when the uncertainties were scaled by sqrt(chi2/dof)
      dof: dof, chi2: weighted ? chi2 : NaN, chi2r: weighted && dof > 0 ? chi2 / dof : NaN,
      r2: sst > 0 ? 1 - ssr / sst : NaN,
      at: function (x) { return m * x + c; }
    };
  };

  /* ---------- axis ticks on the 1-2-5 rule ----------
     Every tick step is 1, 2 or 5 times a power of ten, so the grid is easy to read. */
  PL.niceTicks = function (lo, hi, want) {
    want = want || 6;
    if (!(hi > lo)) { hi = lo + 1; lo = lo - 1; }
    var raw = (hi - lo) / want, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    var step = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
    var a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step, ticks = [];
    for (var v = a; v <= b + step / 2; v += step) ticks.push(Math.abs(v) < step * 1e-9 ? 0 : +v.toPrecision(12));
    return { lo: a, hi: b, step: step, ticks: ticks };
  };

  /* ---------- short code (D15) ----------
     Same input always gives the same 8 characters. Used on the report so the
     instructor can check it on a checker page later. Not a password. */
  // The student's name, section and ID for one lab. In memory only, never saved.
  // Typed once at the start of the practical part, printed on the report.
  var WHO = {};
  PL.who = function (labId) { return WHO[labId] = WHO[labId] || { name: '', sec: '', id: '' }; };
  // One of those three fields. Every copy of it on the page shows the same text.
  PL.whoInput = function (labId, field) {
    var key = { name: 'lab.rName', sec: 'lab.rSec', id: 'lab.rId' }[field];
    var w = PL.el('label', 'pl-field');
    w.appendChild(PL.el('span', null, PL.t(key)));
    var i = PL.el('input'); i.type = 'text'; i.value = PL.who(labId)[field]; i.autocomplete = 'off';
    if (field !== 'name') i.dir = 'ltr';
    if (field === 'id') i.inputMode = 'numeric';
    i.setAttribute('data-who', labId + '-' + field);
    i.addEventListener('input', function () {
      PL.who(labId)[field] = i.value;
      document.querySelectorAll('[data-who="' + labId + '-' + field + '"]').forEach(function (x) { if (x !== i) x.value = i.value; });
      document.dispatchEvent(new CustomEvent('pl-who'));
    });
    w.appendChild(i); return w;
  };

  PL.hash = function (text) {
    var h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0x5bd1e995;
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0; h2 ^= h2 >>> 15;
    }
    var A = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', out = '';  // no 0/O, 1/I
    for (var k = 0; k < 4; k++) { out += A[h1 & 31]; h1 >>>= 5; }
    for (k = 0; k < 4; k++) { out += A[h2 & 31]; h2 >>>= 5; }
    return out.slice(0, 4) + '-' + out.slice(4);
  };

  /* ---------- read a colour from css/site.css (D20) ---------- */
  // el (optional): read from this element instead of the page, e.g. a .theme-light element
  PL.cssVar = function (name, fallback, el) {
    var v = getComputedStyle(el || document.documentElement).getPropertyValue(name).trim();
    return v || fallback || '#000';
  };
})();
