/* ============================================================
   Physics Lab: CHARGED-PARTICLE ENGINE (05.3.3)
   The physics of a charged particle (alpha) passing a nucleus or a
   Thomson atom. Shared: nuclear lesson 02 uses it now; Lab 1
   (Rutherford scattering), Lab 6 (alpha) and Lab 7 (beta) will reuse it.
   No drawing here, only numbers.

   Units: lengths in fm (1 fm = 10⁻¹⁵ m), energies in MeV, angles in radians.

     var C = PL.Charged;
     C.d(K, Z)               distance of closest approach in a head-on hit: d = 2 Z ke² / K
     C.theta(b, d)           Rutherford angle for impact parameter b: θ = 2 atan(d / 2b)
     C.b(theta, d)           the other way: b = (d/2) cot(θ/2)
     C.rmin(b, d)            closest distance on a hyperbola: (d/2)(1 + 1/sin(θ/2))
     C.thomson(b, d, R)      deflection by a Thomson atom (uniform positive sphere, radius R)
     C.path(b, d, L)         points {x, y} of the path (nucleus at 0,0; alpha comes from x = −L)
     C.foil(o)               a gold-foil "gun" that fires alphas and counts their angles
   ⚠️ VERIFY values: see 05.1.02 and 08.1 (Dr. Bandar checks the physics).
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL = window.PL || {};
  var D2R = Math.PI / 180;

  var C = PL.Charged = {
    KE2: 1.439964548,            // ke² = e²/4πε₀ in MeV·fm (CODATA 2022)
    MA_ME: 7294.29954171,        // alpha mass / electron mass (CODATA 2022)
    AU: {                        // gold
      Z: 79,
      R_ATOM: 1.442e5,           // fm: half the nearest-neighbour distance 0.2884 nm (metallic radius)
      R_NUC: 5.4371 * Math.sqrt(5 / 3), // fm: rms charge radius 5.4371 fm (Angeli & Marinova 2013) → uniform-sphere radius ≈ 7.0 fm
      N: 5.907e22,               // atoms per cm³: ρ = 19.32 g/cm³, M = 196.97 g/mol
      T: 2.1e-5                  // cm: foil of Geiger & Marsden 1913 (1 mm of air equivalent)
    },
    K_ALPHA: 7.68682,            // MeV: Po-214 (RaC′) alpha, ENSDF (Basunia, NDS 121 (2014) 561)
    D2R: D2R
  };

  C.d = function (K, Z) { return 2 * (Z || C.AU.Z) * C.KE2 / K; };
  C.theta = function (b, d) { return b <= 0 ? Math.PI : 2 * Math.atan(d / (2 * b)); };
  C.b = function (th, d) { return th >= Math.PI ? 0 : (d / 2) / Math.tan(th / 2); };
  C.rmin = function (b, d) { var th = C.theta(b, d); return (d / 2) * (1 + 1 / Math.sin(th / 2)); };

  // Thomson atom: positive charge spread evenly through a sphere of radius R; electrons ignored.
  // Small-angle impulse: θ = (d/R) [u√(1−u²) + (1 − √(1−u²))/u], u = b/R (outside: θ = d/b).
  // Largest value ≈ 1.02 d/R near the edge. For gold and 7.7 MeV: ≈ 2×10⁻⁴ rad = 0.012°.
  C.thomson = function (b, d, R) {
    R = R || C.AU.R_ATOM;
    if (b >= R) return d / b;
    var u = Math.max(b / R, 1e-9), s = Math.sqrt(1 - u * u);
    return (d / R) * (u * s + (1 - s) / u);
  };

  // The path past a point nucleus: Rutherford's hyperbola, written in polar form.
  // ψ = angle of the alpha seen from the nucleus, measured from the side it comes in:
  //   1/r = sin ψ / b + d (cos ψ − 1) / (2b²),   for 0 < ψ < π − θ.
  // Far from the nucleus the path is a straight line, so both ends are extended straight to length L.
  C.path = function (b, d, L) {
    b = Math.max(b, 0.02);
    var th = C.theta(b, d), pe = Math.PI - th, pts = [], N = 700;
    for (var i = 1; i < N; i++) {
      var t = i / N, psi = pe * (0.5 - 0.5 * Math.cos(Math.PI * t));
      var inv = Math.sin(psi) / b + d * (Math.cos(psi) - 1) / (2 * b * b);
      if (inv <= 0) continue;
      var r = 1 / inv; if (r > L) continue;
      pts.push({ x: -r * Math.cos(psi), y: r * Math.sin(psi) });
    }
    if (!pts.length) return [{ x: -L, y: b }, { x: L, y: b }];
    var f = pts[0], l = pts[pts.length - 1];
    pts.unshift({ x: f.x - L, y: f.y });
    pts.push({ x: l.x + L * Math.cos(th), y: l.y + L * Math.sin(th) });
    return pts;
  };

  /* ---------- The gold foil ----------
     Each alpha either (a) only wiggles through many atoms (small angle, most of them), or
     (b) passes close to one nucleus and turns by a big angle (Rutherford's single scattering).
     Chance of (b) beyond angle θ: f(θ) = π n t b(θ)², with b from C.b. Exact, no tuning.
     The small wiggle (spread ≈ 0.7°, "most turned by less than about 1°", Geiger 1910)
     is a simple stand-in ⚠️ VERIFY; it does not change the large-angle counts.
     Thomson model: only the small wiggle, never a big angle. */
  C.foil = function (o) {
    o = o || {};
    var d = C.d(o.K || C.K_ALPHA), nt = C.AU.N * C.AU.T * 1e-26;   // atoms per fm² of foil
    var TH0 = 3 * D2R;                                                // below this, "small" only
    var pBig = Math.PI * nt * Math.pow(C.b(TH0, d), 2);
    var SPREAD = (o.spread || 0.7) * D2R;
    var rnd = o.rand || Math.random;
    function gauss() { var u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    function poisson(mu) {                     // a count with mean mu (normal approximation when big)
      if (mu > 50) return Math.max(0, Math.round(mu + Math.sqrt(mu) * gauss()));
      var Lm = Math.exp(-mu), k = 0, p = 1; do { k++; p *= rnd(); } while (p > Lm); return k - 1;
    }
    function small() { return SPREAD * Math.sqrt(gauss() * gauss() + gauss() * gauss()) / Math.SQRT2; }
    function big() { var c = 1 / Math.tan(TH0 / 2) * Math.sqrt(rnd() || 1e-12); return 2 * Math.atan(1 / c); }
    return {
      d: d,
      chance: function (th) { return Math.PI * nt * Math.pow(C.b(th, d), 2); },   // f(>θ), single scattering
      // fire n alphas. Returns how many fell in each bin + up to `keep` sample angles (for drawing).
      // Bins (degrees): 0–1, 1–10, 10–30, 30–90, 90–180.
      fire: function (n, model, keep) {
        var bins = [0, 0, 0, 0, 0], sample = [], i, th, nb = 0;
        if (model === 'rutherford') nb = Math.min(n, poisson(n * pBig));
        var ns = n - nb;
        // small angles: split by the Rayleigh law, P(>a) = exp(−a²/σ²) with σ = SPREAD
        var p1 = Math.exp(-Math.pow(1 * D2R / SPREAD, 2)), p10 = Math.exp(-Math.pow(10 * D2R / SPREAD, 2));
        var over1 = Math.min(ns, poisson(ns * (p1 - p10)));
        bins[0] += ns - over1; bins[1] += over1;
        for (i = 0; i < Math.min(keep || 0, ns); i++) sample.push(small());
        for (i = 0; i < nb; i++) {
          th = big();
          bins[th < 10 * D2R ? 1 : th < 30 * D2R ? 2 : th < 90 * D2R ? 3 : 4]++;
          sample.push(th);
        }
        return { bins: bins, sample: sample, big: nb };
      }
    };
  };
})();
