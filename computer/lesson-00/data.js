/* 09.1.00 Computer lesson 00 data: every size used in this lesson, in metres, with its source.
   "VERIFY" = a typical value that Bandar should check. */
window.C00_DATA = {
  laptopW: 0.33, laptopD: 0.23,     // a 14-inch class laptop, typical outside size. VERIFY (typical).
  packageSide: 40e-3,               // Wikipedia "Socket AM5": processor 40 mm x 40 mm.
  dieSide: 10e-3,                   // drawn as 1 cm. Real example: the AMD Zen 2 chiplet is about 74 mm^2 (8.6 mm square), Wikipedia "Zen 2".
  coreSide: 2e-3,                   // one core, drawn as 2 mm. VERIFY (74 mm^2 shared by 8 cores and their cache gives at most 3 mm).
  hairWidth: 7e-5, redCell: 7.5e-6, // same values as nuclear lesson 01 (data.js there).

  // Transistors: Intel 4 process, D. Kanter, Real World Tech, "Intel 4 Process Scales Logic..." (2022)
  gatePitch: 50e-9,                 // from one gate to the next
  finPitch: 30e-9,                  // from one fin to the next
  // 16 wiring layers + 2 thick ones on top (same source). M0 to M4 are from the source;
  // the others only show that wires get thicker upwards. VERIFY (drawing only, not quoted in the text).
  metalPitch: [30, 50, 45, 50, 45, 60, 60, 84, 84, 98, 98, 130, 130, 160, 160, 280, 1080, 4000],
  gateLength: 18e-9, finWidth: 7e-9, finHeight: 45e-9, // VERIFY (typical FinFET shape, drawing only).

  // Silicon crystal: WebElements, a = 543.09 pm, diamond structure. Nearest atoms: a * sqrt(3) / 4 = 0.235 nm.
  siA: 0.54309e-9,
  siBond: 0.2352e-9,

  // Advanced part: AMD Zen 2 chiplet, Wikipedia "Zen 2"
  zen2Transistors: 3.8e9, zen2Area: 74e-6
};
