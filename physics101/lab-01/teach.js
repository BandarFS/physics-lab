/* ============================================================
   03.1.01 Lab 01: the teaching view.
   A teacher adds #teach to the page address and sees every question open to
   a worked example. No button on the page leads here (a student should not be
   offered a solved lab), the numbers are not the student's, and there is no report.
   The example has its own saved names (p101lab01demo…), written again at each
   opening, so the student's own work on this device is not touched.
   Load it before lab.js. If the seed, the engine or the saved format changes,
   play the lab once and replace the values below.
   ============================================================ */
(function () {
  'use strict';
  var on = location.hash === '#teach';
  addEventListener('hashchange', function () { if ((location.hash === '#teach') !== on) location.reload(); });
  if (!on) return;
  var DEMO = {
    "physicslab.check.p101lab01demo-v3-bar": '51.8',
    "physicslab.check.p101lab01demo-v3-dcm": '1.0034',
    "physicslab.check.p101lab01demo-v3-dm5": '10.034',
    "physicslab.check.p101lab01demo-v3-du5": '0.025',
    "physicslab.check.p101lab01demo-v3-lcm": '1.810',
    "physicslab.check.p101lab01demo-v3-metal": 'Au',
    "physicslab.check.p101lab01demo-v3-pm": '19.32',
    "physicslab.check.p101lab01demo-v3-pr": '0.00',
    "physicslab.check.p101lab01demo-v3-rel": '0.00512',
    "physicslab.check.p101lab01demo-v3-rho": '19.32',
    "physicslab.check.p101lab01demo-v3-s5": '0.0195',
    "physicslab.check.p101lab01demo-v3-se5": '0.0087',
    "physicslab.check.p101lab01demo-v3-sep": 'no',
    "physicslab.check.p101lab01demo-v3-u5": '0.0100',
    "physicslab.check.p101lab01demo-v3-uDm": '0.01',
    "physicslab.check.p101lab01demo-v3-uDv": '0.02',
    "physicslab.check.p101lab01demo-v3-uL": '0.02',
    "physicslab.check.p101lab01demo-v3-ug": '0.099',
    "physicslab.check.p101lab01demo-v3-unit": 'g/cm³',
    "physicslab.check.p101lab01demo-v3-vol": '1.431',
    "physicslab.check.p101lab01demo-v3-xDm": '10.04',
    "physicslab.check.p101lab01demo-v3-xDv": '10.04',
    "physicslab.check.p101lab01demo-v3-xL": '18.10',
    "physicslab.guess.p101lab01demo-v3": 'yes',
    "physicslab.p101lab01demo-v3.locked": '1',
    "physicslab.start.p101lab01demo": '{"h":null,"seed":"practice-demo1"}',
    "physicslab.steps.p101lab01demo-v3-vol": '1',
    "physicslab.steps.p101lab01demo-v3-vol-tries": '2',
    "physicslab.table.p101lab01demo-v3-micrometer": '[{"zero":"0.04","D":"10.08"}]',
    "physicslab.table.p101lab01demo-v3-vernier": '[{"zero":"0.04","L":"18.14","D":"10.08"}]'
  };
  var ar = document.documentElement.lang !== 'en';
  function answers(a) { return JSON.stringify({ a: a, locked: false }); }
  DEMO['physicslab.ask.p101lab01demo-v3-disc'] = answers({
    'm01.e1': ar ? 'نعم، كثافة الذهب المقبولة 19.32 داخل المدى من 19.22 إلى 19.42، إذًا القياس يتفق مع الذهب، لكنه لا يثبته وحده.'
      : 'Yes, the accepted density of gold, 19.32, lies inside the range from 19.22 to 19.42, so the measurement agrees with gold, but does not prove it alone.',
    'm01.e2': ar ? 'القطر، لأنه مربّع في القانون، فأثر عدم اليقين فيه يتضاعف. نحسّنه بالميكرومتر وبقراءات أكثر.'
      : 'The diameter, because it is squared in the formula, so its uncertainty counts twice. The micrometer and more readings improve it.',
    'm01.e3': ar ? 'العشوائي: القطر يختلف من موضع إلى آخر، ونقلّل أثره بالمتوسط. والمنهجي: خطأ الصفر، ونصحّحه بالطرح.'
      : 'Random: the diameter differs from place to place, and the mean reduces its effect. Systematic: the zero error, corrected by subtracting it.'
  });
  DEMO['physicslab.ask.p101lab01demo-v3-cer'] = answers({
    'm01.c2': ar ? 'كثافة القطعة 19.32 ± 0.10 g/cm³، وهي تتفق مع الذهب. وتعلّمت أن الرقم بلا عدم يقين لا يكفي للحكم.'
      : 'The density of the piece is 19.32 ± 0.10 g/cm³, which agrees with gold. I learned that a number without its uncertainty is not enough to decide.'
  });
  try { Object.keys(DEMO).forEach(function (k) { localStorage.setItem(k, DEMO[k]); }); window.M01_TEACH = true; } catch (e) {}
})();
