/* 05.1.02 Lesson 02: data with sources (mirrored in 08.1_Nuclear_Data.md).
   ⚠️ VERIFY: Dr. Bandar checks every value. */
(function () {
  'use strict';
  window.L02_DATA = {
    // Geiger & Marsden, Phil. Mag. 25 (1913) 604, Table II (gold, angle series):
    // angle φ (degrees), scintillations N, and their column N × sin⁴(φ/2).
    gm1913: [
      [150, 33.1, 28.8], [135, 43.0, 31.2], [120, 51.9, 29.0], [105, 69.5, 27.5],
      [75, 211, 29.1], [60, 477, 29.8], [45, 1435, 30.8], [37.5, 3300, 35.3],
      [30, 7800, 35.0], [22.5, 27300, 39.6], [15, 132000, 38.4]
    ],
    K: 7.68682,          // MeV, Po-214 (RaC′) alpha, ENSDF: M.S. Basunia, NDS 121 (2014) 561
    KE2: 1.439964548,    // MeV·fm, CODATA 2022
    Z: 79,
    R_ATOM_FM: 1.442e5,  // fm = 0.1442 nm, gold metallic radius (half of 0.2884 nm)
    LAYERS: 800          // foil 2.1×10⁻⁵ cm ÷ 0.257 nm per atom layer ≈ 817
  };
})();
