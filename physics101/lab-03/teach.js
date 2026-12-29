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
    "physicslab.start.p101lab03demo": '{"h":null,"seed":"practice-xwee3qa11nd"}',
    "physicslab.check.p101lab03demo-v1-fR": '2.39',
    "physicslab.check.p101lab03demo-v1-yA": '0.91',
    "physicslab.check.p101lab03demo-v1-ab": '120',
    "physicslab.check.p101lab03demo-v1-c2": '62.0',
    "physicslab.table.p101lab03demo-v1-bench": '{"E":[242,244],"twin":120,"seen":{"242":[244,243]}}',
    "physicslab.check.p101lab03demo-v1-d1": '2.38',
    "physicslab.ask.p101lab03demo-v1-pred": '{"a":{"v03.pq":"v03.pa"},"locked":true}',
    "physicslab.check.p101lab03demo-v1-e3": '62',
    "physicslab.check.p101lab03demo-v1-e1": '2.39',
    "physicslab.check.p101lab03demo-v1-e2": '0.02',
    "physicslab.check.p101lab03demo-v1-inn": 'y',
    "physicslab.check.p101lab03demo-v1-fA": '2.16',
    "physicslab.check.p101lab03demo-v1-c1": '2.39',
    "physicslab.check.p101lab03demo-v1-fB": '1.47',
    "physicslab.check.p101lab03demo-v1-d2": '62',
    "physicslab.check.p101lab03demo-v1-mE": '244',
    "physicslab.check.p101lab03demo-v1-inn2": 'y',
    "physicslab.check.p101lab03demo-v1-dm": '2',
    "physicslab.check.p101lab03demo-v1-xB": '-0.84',
    "physicslab.check.p101lab03demo-v1-tt": '19.3',
    "physicslab.check.p101lab03demo-v1-pe": '0.0',
    "physicslab.check.p101lab03demo-v1-yB": '1.20',
    "physicslab.check.p101lab03demo-v1-xA": '1.96',
    "physicslab.line.p101lab03demo-v1-paper": '{"ar":{"A":{"x":8.0,"y":2.0,"len":10.8,"ang":25,"on":null},"B":{"x":17.788,"y":6.564,"len":7.3,"ang":125,"on":"A"},"R":{"x":8.0,"y":2.0,"len":11.939,"ang":62.023,"on":null}},"per":0.2,"now":"R"}',
    "physicslab.check.p101lab03demo-v1-yS": '2.11',
    "physicslab.check.p101lab03demo-v1-x1": '1.77',
    "physicslab.check.p101lab03demo-v1-xS": '1.12',
    "physicslab.check.p101lab03demo-v1-te": '242',
    "physicslab.check.p101lab03demo-v1-x2": '79.6'
  };
  var ar = document.documentElement.lang !== 'en';
  function answers(a) { return JSON.stringify({ a: a, locked: false }); }
  DEMO['physicslab.ask.p101lab03demo-v1-disc'] = answers({
    'v03.w1': ar ? 'الاحتكاك في البكرات يخفي التغيير الصغير في الكتلة، والزاوية تُقرأ بالعين إلى نصف درجة. نقلّل الأول ببكرات أنعم، أو بتحريك الحلقة قليلًا قبل كل قراءة.'
      : 'Friction in the pulleys hides a small change of mass, and the angle is read by eye to half a degree. Smoother pulleys, or moving the ring a little before each reading, reduce the first one.'
  });
  DEMO['physicslab.ask.p101lab03demo-v1-concl'] = answers({
    'v03.w2': ar ? 'المحصّلة 2.39 N عند 62°. ومحصّلة القوى الثلاث على الحلقة صفر، لأن القوة الموازنة تلغي أثر القوتين.'
      : 'The resultant is 2.39 N at 62°. The resultant of the three forces on the ring is zero, because the equilibrant cancels the other two.'
  });
  try { Object.keys(DEMO).forEach(function (k) { localStorage.setItem(k, DEMO[k]); }); window.V03_TEACH = true; } catch (e) {}
})();
