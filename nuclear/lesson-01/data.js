/* 05.1.01 Lesson 01 data: every physical value used in this lesson, with its source.
   The same values are listed in the project file 08.1_Nuclear_Data.md.
   "VERIFY" = Dr. Bandar should check this value or wording. */
window.L01_DATA = {
  // Atom and nucleus sizes (metres)
  bohrRadius: 5.29177210544e-11,   // CODATA 2022 (NIST). Bohr radius a0.
  protonRadius: 0.84075e-15,       // CODATA 2022 (NIST / PDG 2025). Proton rms charge radius.
  o16Radius: 2.6991e-15,           // Angeli & Marinova, ADNDT 99 (2013) 69, IAEA table. O-16 rms charge radius.
  r0: 1.2e-15,                     // Krane, Introductory Nuclear Physics, ch. 3, eq. 3.8: R = R0 A^(1/3), R0 = 1.2 to 1.25 fm (electron scattering gives 1.23 fm). Checked 2026-12-07.
  quarkLimit: 4.3e-19,             // ZEUS Collaboration, Phys. Lett. B 757 (2016) 468: quark radius < 0.43e-16 cm (95% CL).

  // Water and the oxygen atom
  oVdw: 1.52e-10,                  // Bondi, J. Phys. Chem. 68 (1964) 441: van der Waals radius of O.
  hVdw: 1.20e-10,                  // Bondi 1964: van der Waals radius of H.
  ohBond: 0.9572e-10,              // M. Chaplin, Water Structure and Science (LSBU): gas-phase O-H bond.
  hohAngle: 104.5,                 // Chaplin (LSBU): gas-phase H-O-H angle, degrees.
  waterSpacing: 0.31e-9,           // Derived: (M / (rho * NA))^(1/3) with M = 18.015 g/mol, rho = 997 kg/m^3.

  // Mass
  mpOverMe: 1836.152673426,        // CODATA 2022: proton-to-electron mass ratio.

  // Everyday comparison objects (typical sizes, not precise data)
  glassHeight: 0.10,               // a drinking glass, about 10 cm.
  dropDiameter: 4e-3,              // a water drop, about 4 mm. VERIFY (typical, varies).
  hairWidth: 7e-5,                 // a human hair, about 0.07 mm. VERIFY (typical range 0.02 to 0.18 mm).
  redCell: 7.5e-6,                 // a red blood cell, about 7.5 micrometres across. VERIFY (typical).
  virus: 1.0e-7,                   // an influenza virus, about 100 nm. VERIFY (typical 80 to 120 nm).

  // Isomer example (links to Lab 3)
  ba137mHalfLifeMin: 2.552,        // ENSDF: 2.552(1) min. E. Browne, J.K. Tuli, Nucl. Data Sheets 108 (2007) 2173. Checked 2026-12-07.
  ba137mGammaKeV: 661.657          // ENSDF (same evaluation): 661.657(3) keV. Checked 2026-12-07.
};

/* Elements Z = 1..20: symbol, Arabic name, English name. */
window.L01_ELEMENTS = [
  null,
  ['H', 'هيدروجين', 'Hydrogen'], ['He', 'هيليوم', 'Helium'], ['Li', 'ليثيوم', 'Lithium'],
  ['Be', 'بيريليوم', 'Beryllium'], ['B', 'بورون', 'Boron'], ['C', 'كربون', 'Carbon'],
  ['N', 'نيتروجين', 'Nitrogen'], ['O', 'أكسجين', 'Oxygen'], ['F', 'فلور', 'Fluorine'],
  ['Ne', 'نيون', 'Neon'], ['Na', 'صوديوم', 'Sodium'], ['Mg', 'مغنيسيوم', 'Magnesium'],
  ['Al', 'ألومنيوم', 'Aluminium'], ['Si', 'سيليكون', 'Silicon'], ['P', 'فوسفور', 'Phosphorus'],
  ['S', 'كبريت', 'Sulfur'], ['Cl', 'كلور', 'Chlorine'], ['Ar', 'أرغون', 'Argon'],
  ['K', 'بوتاسيوم', 'Potassium'], ['Ca', 'كالسيوم', 'Calcium']
];

/* Stable nuclides for Z = 1..20, as mass numbers A.
   Source: NUBASE2020 (F.G. Kondev et al., Chinese Phys. C 45 (2021) 030001), the evaluation NNDC NuDat also uses. Checked 2026-12-07.
   Ar-36, Ca-40 and Ca-46 are "observationally stable" (no decay seen yet).
   K-40 (1.248e9 y) and Ca-48 (5.6e19 y) are natural but radioactive, so they are in "longLived". */
window.L01_STABLE = {
  1: [1, 2], 2: [3, 4], 3: [6, 7], 4: [9], 5: [10, 11], 6: [12, 13], 7: [14, 15],
  8: [16, 17, 18], 9: [19], 10: [20, 21, 22], 11: [23], 12: [24, 25, 26], 13: [27],
  14: [28, 29, 30], 15: [31], 16: [32, 33, 34, 36], 17: [35, 37], 18: [36, 38, 40],
  19: [39, 41], 20: [40, 42, 43, 44, 46]
};
window.L01_LONGLIVED = { 19: [40], 20: [48] };
