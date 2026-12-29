/* 05.1.03 Lesson 03: data with sources (mirrored in 08.1_Nuclear_Data.md).
   ⚠️ VERIFY: Bandar checks every value. */
(function () {
  'use strict';
  // rms charge radii in fm: Angeli & Marinova, ADNDT 99 (2013) 69; table at www-nds.iaea.org/radii
  // [name, Z, A, r_rms]
  var N = [
    ['C-12', 6, 12, 2.4702], ['O-16', 8, 16, 2.6991], ['Al-27', 13, 27, 3.0610], ['Ca-40', 20, 40, 3.4776],
    ['Fe-56', 26, 56, 3.7377], ['Sn-120', 50, 120, 4.6519], ['Au-197', 79, 197, 5.4371], ['Pb-208', 82, 208, 5.5012]
  ];
  // the radius of a uniform sphere with the same rms radius: R = √(5/3) r_rms
  function nuc(r) { return { name: r[0], Z: r[1], A: r[2], x: Math.cbrt(r[2]), R: Math.sqrt(5 / 3) * r[3] }; }
  window.L03 = {
    NUC: N.map(nuc),
    U238: nuc(['U-238', 92, 238, 5.8571]),            // the nucleus the student predicts
    R0: 1.2,                                          // fm, used on the whole site (Krane ch. 3: 1.2 to 1.25)
    HC: 1240, E_EL: 420,                              // MeV·fm, MeV
    // electron scattering, harmonic-well length a: Ehrenberg et al., Phys. Rev. 113 (1959) 666
    HO: { O: { Z: 8, A: 16, a: 1.76 }, C: { Z: 6, A: 12, a: 1.66 } },
    // chlorine: NIST, Atomic Weights and Isotopic Compositions
    CL: [{ A: 35, m: 34.968853, f: 0.7576 }, { A: 37, m: 36.965903, f: 0.2424 }],
    U: 1.66053907e-27, Q: 1.602176634e-19,            // kg, C (CODATA)
    E: 5000, B1: 0.10,                                // velocity selector: V/m, T → v = 5×10⁴ m/s
    // atomic masses in u: AME2020, Chinese Phys. C 45 (2021) 030003
    M_H: 1.007825, M_N: 1.008665, M_HE: 4.002603
  };
  // the diameter 2r in cm of the path of an ion of mass m (u) in the field B (T)
  window.L03.diam = function (m, B) { var L = window.L03; return 200 * m * L.U * (L.E / L.B1) / (L.Q * B); };
})();
