/* ============================================================
   04.1.01 Physics 102, Lab 01: the teaching view.
   A teacher adds #teach to the page address and sees every question open to
   a worked example. No button on the page leads here (a student should not be
   offered a solved lab), the numbers are not the student's, and there is no report.
   The example has its own saved names (p102lab01demo…), written again at each
   opening, so the student's own work on this device is not touched.
   Load it before lab.js. If the seed, the engine or the saved format changes,
   do the lab once and replace the values below.
   ============================================================ */
(function () {
  'use strict';
  var on = location.hash === '#teach';
  addEventListener('hashchange', function () { if ((location.hash === '#teach') !== on) location.reload(); });
  if (!on) return;
  var DEMO = {
    "physicslab.ask.p102lab01demo-v1-pred": '{"a":{"w01.pr":"w01.prb"},"locked":true}',
    "physicslab.check.p102lab01demo-v1-mp": '760',
    "physicslab.check.p102lab01demo-v1-mu": '0.00144',
    "physicslab.check.p102lab01demo-v1-oud": '25.9',
    "physicslab.check.p102lab01demo-v1-ov": 'yes',
    "physicslab.check.p102lab01demo-v1-pe1": '0.61',
    "physicslab.check.p102lab01demo-v1-pe2": '0.3',
    "physicslab.check.p102lab01demo-v1-sl": '17.29',
    "physicslab.check.p102lab01demo-v1-te": '2.45',
    "physicslab.check.p102lab01demo-v1-v1": '41.50',
    "physicslab.check.p102lab01demo-v1-v2": '41.25',
    "physicslab.line.p102lab01demo-v1-line": '[[0.5,8.64711098055903],[4.5,77.82399882503127]]',
    "physicslab.start.p102lab01demo": '{"h":null,"seed":"practice-wf1k4m2a6d"}',
    "physicslab.table.p102lab01demo-v1-f": '[{"f":"17.3","n":"1","lam":"2.40"},{"f":"34.3","n":"2","lam":"1.20"},{"f":"51.9","n":"3","lam":"0.80"},{"f":"68.8","n":"4","lam":"0.60"},{"f":"86.2","n":"5","lam":"0.48"}]',
    "physicslab.table.p102lab01demo-v1-m": '[{"m":"48","n":"4","mn":"768"},{"m":"83","n":"3","mn":"747"},{"m":"191","n":"2","mn":"764"}]',
    "physicslab.table.p102lab01demo-v1-one": '762'
  };
  var ar = document.documentElement.lang !== 'en';
  function answers(a) { return JSON.stringify({ a: a, locked: false }); }
  DEMO['physicslab.ask.p102lab01demo-v1-disc'] = answers({
    'w01.w1': ar ? 'زيادة الشدّ تزيد سرعة الموجة. والتردد ثابت، فيطول الطول الموجي (λ = v/f)، ويسع الوتر أقواسًا أقل.'
      : 'More tension makes the wave faster. The frequency is fixed, so the wavelength grows (λ = v/f) and fewer loops fit on the string.',
    'w01.w2': ar ? 'تقدير أكبر اهتزاز بالعين، ونقلّله بالاقتراب من القمة من الجهتين وأخذ المنتصف. ولسان الهزّاز يتحرك، فالعقدة ليست عنده تمامًا، ونقلّل أثره بسعة هزّ صغيرة.'
      : 'Judging the largest swing by eye: come to it from both sides and take the middle. The blade itself moves, so the node is not exactly there: a small driving amplitude reduces this.'
  });
  DEMO['physicslab.ask.p102lab01demo-v1-conc'] = answers({
    'w01.w3': ar ? 'سرعة الموجة من الميل (41.50 ± 0.45) m/s، وتتفق مع √(T/μ) في حدود عدم اليقين. وعند التردد نفسه احتاج القوس الواحد 4 أضعاف كتلة القوسين، فالسرعة تتبع جذر الشدّ.'
      : 'The wave speed from the slope is (41.50 ± 0.45) m/s and agrees with √(T/μ) within the uncertainty. At the same frequency one loop needed 4 times the mass of two loops, so the speed follows the square root of the tension.'
  });
  try { Object.keys(DEMO).forEach(function (k) { localStorage.setItem(k, DEMO[k]); }); window.W01_TEACH = true; } catch (e) {}
})();
