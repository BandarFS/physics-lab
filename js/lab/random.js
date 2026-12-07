/* ============================================================
   Physics Lab: shared lab tools, RANDOM NUMBERS FROM A SEED (02.1, D15)
   With a university ID, each student gets data that is unique to them
   but comes out the same every time (reproducible). Without an ID the
   seed is random and the report is marked "Practice".

   How a lab uses it:
     var R = PL.Rand('lab02|' + seed);   // same text -> same numbers, always
     R.next()        // 0 ≤ x < 1, evenly spread
     R.range(a, b)   // a ≤ x < b
     R.gauss()       // normal distribution, mean 0, standard deviation 1
     R.poisson(mu)   // a whole-number count with mean mu (radiation counting)
     R.exp(rate)     // waiting time to the next random event
     R.child('V=900|t=60|k=2')  // a separate stream for one measurement:
                                // the same setting always gives the same reading,
                                // whatever order the student measures in.
   Algorithm: mulberry32 (a small, fast 32-bit generator). Not for security.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL = window.PL || {};

  function hash32(s) {                 // FNV-1a: text -> 32-bit number
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
    return h >>> 0;
  }
  PL.hash32 = hash32;

  PL.Rand = function (seedText) {
    seedText = String(seedText);
    var a = hash32(seedText) || 1;
    function next() {                  // mulberry32
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var spare = null;
    function gauss() {                 // Box–Muller
      if (spare !== null) { var s = spare; spare = null; return s; }
      var u = 1 - next(), v = next(), r = Math.sqrt(-2 * Math.log(u));
      spare = r * Math.sin(2 * Math.PI * v);
      return r * Math.cos(2 * Math.PI * v);
    }
    function lgamma(x) {               // ln Γ(x), Stirling series (x ≥ 1 here)
      if (x < 7) { var p = 1; while (x < 7) { p *= x; x++; } return lgamma(x) - Math.log(p); }
      var x2 = 1 / (x * x);
      return (x - 0.5) * Math.log(x) - x + 0.9189385332046727 +
        (1 / 12 - x2 * (1 / 360 - x2 * (1 / 1260 - x2 / 1680))) / x;
    }
    function poisson(mu) {
      if (!(mu > 0)) return 0;
      if (mu < 30) {                   // Knuth: multiply uniforms until below e^-mu
        var L = Math.exp(-mu), k = 0, p = 1;
        do { k++; p *= next(); } while (p > L);
        return k - 1;
      }
      // PTRS, transformed rejection (Hörmann 1993): exact Poisson for large mu
      var slam = Math.sqrt(mu), loglam = Math.log(mu);
      var b = 0.931 + 2.53 * slam, aa = -0.059 + 0.02483 * b;
      var invalpha = 1.1239 + 1.1328 / (b - 3.4), vr = 0.9277 - 3.6224 / (b - 2);
      for (;;) {
        var U = next() - 0.5, V = next(), us = 0.5 - Math.abs(U);
        var kk = Math.floor((2 * aa / us + b) * U + mu + 0.43);
        if (us >= 0.07 && V <= vr) return kk;
        if (kk < 0 || (us < 0.013 && V > us)) continue;
        if (Math.log(V) + Math.log(invalpha) - Math.log(aa / (us * us) + b) <= -mu + kk * loglam - lgamma(kk + 1)) return kk;
      }
    }
    return {
      next: next,
      range: function (lo, hi) { return lo + (hi - lo) * next(); },
      gauss: gauss,
      poisson: poisson,
      exp: function (rate) { return -Math.log(1 - next()) / rate; },
      child: function (key) { return PL.Rand(seedText + '#' + key); }
    };
  };
})();
