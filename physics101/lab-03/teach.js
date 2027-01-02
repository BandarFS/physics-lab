/* ============================================================
   03.1.03 Lab 03: the teaching view.
   A teacher adds #teach to the page address and sees every question open to
   a worked example. No button on the page leads here (a student should not be
   offered a solved lab), the numbers are not the student's, and there is no report.
   The example has its own saved names (p101lab03demo…), written again at each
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
    "physicslab.check.p101lab03demo-v1-c1": '2.46',
    "physicslab.check.p101lab03demo-v1-c2": '53.3',
    "physicslab.check.p101lab03demo-v1-d1": '2.46',
    "physicslab.check.p101lab03demo-v1-d2": '53',
    "physicslab.check.p101lab03demo-v1-df": '0.00',
    "physicslab.check.p101lab03demo-v1-dm": '3',
    "physicslab.check.p101lab03demo-v1-dt": '0.2',
    "physicslab.check.p101lab03demo-v1-e1": '2.46',
    "physicslab.check.p101lab03demo-v1-e2": '0.03',
    "physicslab.check.p101lab03demo-v1-e3": '53.5',
    "physicslab.check.p101lab03demo-v1-fA": '1.96',
    "physicslab.check.p101lab03demo-v1-fB": '1.18',
    "physicslab.check.p101lab03demo-v1-fR": '2.46',
    "physicslab.check.p101lab03demo-v1-in": 'yy',
    "physicslab.check.p101lab03demo-v1-mE": '251',
    "physicslab.check.p101lab03demo-v1-mc": '251',
    "physicslab.check.p101lab03demo-v1-pe": '0.0',
    "physicslab.check.p101lab03demo-v1-tc": '233.3',
    "physicslab.check.p101lab03demo-v1-te": '233.5',
    "physicslab.check.p101lab03demo-v1-tt": '27.0',
    "physicslab.check.p101lab03demo-v1-x1": '1.59',
    "physicslab.check.p101lab03demo-v1-x2": '72.0',
    "physicslab.check.p101lab03demo-v1-xA": '1.78',
    "physicslab.check.p101lab03demo-v1-xB": '-0.31',
    "physicslab.check.p101lab03demo-v1-xS": '1.47',
    "physicslab.check.p101lab03demo-v1-yA": '0.83',
    "physicslab.check.p101lab03demo-v1-yB": '1.14',
    "physicslab.check.p101lab03demo-v1-yS": '1.97',
    "physicslab.line.p101lab03demo-v1-paper": '{"ar":{"A":{"x":7.999999702267531,"y":1.999999404535061,"len":9.8,"ang":25,"on":null},"B":{"x":16.8818160152267,"y":6.141658369593916,"len":5.9,"ang":105,"on":"A"},"R":{"x":7.999999702267531,"y":1.999999404535061,"len":12.285384620165695,"ang":53.225921852164106,"on":null}},"per":0.2,"now":"R"}',
    "physicslab.start.p101lab03demo": '{"h":null,"seed":"practice-726yjniekqc"}',
    "physicslab.table.p101lab03demo-v1-bench": '{"E":[233.5,251],"seen":{"233.5":[251,250,249,252]},"put":true}'
  };
  var ar = document.documentElement.lang !== 'en';
  function answers(a) { return JSON.stringify({ a: a, locked: false }); }
  DEMO['physicslab.ask.p101lab03demo-v1-disc'] = answers({
    'v03.w1': ar ? 'الاحتكاك في البكرات يخفي التغيير الصغير في الكتلة، والزاوية تُقرأ بالعين إلى نصف درجة. نقلّل الأول ببكرات أنعم، أو بتحريك الحلقة قليلًا قبل كل قراءة.'
      : 'Friction in the pulleys hides a small change of mass, and the angle is read by eye to half a degree. Smoother pulleys, or moving the ring a little before each reading, reduce the first one.'
  });
  DEMO['physicslab.ask.p101lab03demo-v1-concl'] = answers({
    'v03.w2': ar ? 'المحصّلة 2.46 N عند 53.5°. ومحصّلة القوى الثلاث على الحلقة صفر، لأن القوة الموازنة تلغي أثر القوتين.'
      : 'The resultant is 2.46 N at 53.5°. The resultant of the three forces on the ring is zero, because the equilibrant cancels the other two.'
  });
  try { Object.keys(DEMO).forEach(function (k) { localStorage.setItem(k, DEMO[k]); }); window.V03_TEACH = true; } catch (e) {}
})();
