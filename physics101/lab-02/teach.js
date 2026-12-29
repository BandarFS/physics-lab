/* ============================================================
   03.1.02 Lab 02: the teaching view.
   A teacher adds #teach to the page address and sees every question open to
   a worked example. No button on the page leads here (a student should not be
   offered a solved lab), the numbers are not the student's, and there is no report.
   The example has its own saved names (p101lab02demo…), written again at each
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
    "physicslab.well.p101lab02demo-v4": '1',
    "physicslab.table.p101lab02demo-v4-balls": '{"steel":[0.2856],"alu":[0.2852],"plastic":[0.2865]}',
    "physicslab.check.p101lab02demo-v4-balls-steel": '0.2856',
    "physicslab.check.p101lab02demo-v4-balls-alu": '0.2852',
    "physicslab.check.p101lab02demo-v4-balls-plastic": '0.2865',
    "physicslab.ask.p101lab02demo-v4-predm": '{"a": {"f02.pm": "f02.pmc"}, "locked": true}',
    "physicslab.check.p101lab02demo-v4-sl": '4.907',
    "physicslab.check.p101lab02demo-v4-pr": '0.00',
    "physicslab.check.p101lab02demo-v4-d": '6.82',
    "physicslab.start.p101lab02demo": '{"h":null,"seed":"practice-k3udmflcshq"}',
    "physicslab.check.p101lab02demo-v4-d0": '0.0068',
    "physicslab.line.p101lab02demo-v4-line2": '[[0.4,0.18746855194927098],[1.2,0.5487697506779081]]',
    "physicslab.check.p101lab02demo-v4-unit": 'm/s²',
    "physicslab.table.p101lab02demo-v4-drops": '[{"y":"0.200","t1":"0.2017","t2":"0.2018","t3":"0.2019","tm":"0.2018","t2s":"0.0407"},{"y":"0.400","t1":"0.2858","t2":"0.2853","t3":"0.2857","tm":"0.2856","t2s":"0.0816"},{"y":"0.800","t1":"0.4035","t2":"0.4040","t3":"0.4033","tm":"0.4036","t2s":"0.1629"},{"y":"1.100","t1":"0.4738","t2":"0.4737","t3":"0.4736","tm":"0.4737","t2s":"0.2244"},{"y":"1.400","t1":"0.5339","t2":"0.5343","t3":"0.5340","tm":"0.5341","t2s":"0.2852"}]',
    "physicslab.check.p101lab02demo-v4-sl2": '4.907',
    "physicslab.check.p101lab02demo-v4-b": '0.4516',
    "physicslab.steps.p101lab02demo-v4-derD": '1',
    "physicslab.check.p101lab02demo-v4-ra": '1.41',
    "physicslab.check.p101lab02demo-v4-gb": '9.81',
    "physicslab.line.p101lab02demo-v4-line1": '[[0.05,0.24535291763210698],[0.27,1.3248532674938587]]',
    "physicslab.ask.p101lab02demo-v4-pred": '{"a": {"f02.p1": "f02.pb"}, "locked": true}',
    "physicslab.check.p101lab02demo-v4-g": '9.81',
    "physicslab.check.p101lab02demo-v4-pm": '9.81',
    "physicslab.check.p101lab02demo-v4-ug": '0.020',
    "physicslab.check.p101lab02demo-v4-wd": '15.4'
  };
  var ar = document.documentElement.lang !== 'en';
  function answers(a) { return JSON.stringify({ a: a, locked: false }); }
  DEMO['physicslab.ask.p101lab02demo-v4-obs'] = answers({
    'f02.wm': ar ? 'الكرات وصلت في الزمن نفسه تقريبًا، مع أن كتلها مختلفة. إذًا الكتلة لا تؤثر، لأنها تُختصر من الطرفين.'
      : 'The balls took almost the same time although their masses differ. So the mass does not matter: it cancels on both sides.'
  });
  DEMO['physicslab.ask.p101lab02demo-v4-disc'] = answers({
    'f02.w2': ar ? 'نعم. الارتفاع تضاعف والزمن زاد 1.41 مرة فقط، لأن y يتناسب مع t²، فالزمن يتناسب مع جذر الارتفاع.'
      : 'Yes. The height doubled but the time grew only 1.41 times, because y goes with t², so the time goes with the square root of the height.',
    'f02.w1': ar ? 'نعم، لأن القيمة المقبولة تقع داخل مدى g ± u.' : 'Yes, because the accepted value lies inside g ± u.',
    'f02.w4': ar ? 'العشوائي: تغيّر قراءة المؤقّت بين محاولة وأخرى، ويقلّله التكرار والمتوسط. المنهجي: مقاومة الهواء تزيد كل زمن، وتقلّلها كرة ثقيلة صغيرة.'
      : 'Random: the timer reading changes from drop to drop, and repeating and taking the mean reduces it. Systematic: air resistance makes every time longer, and a small heavy ball reduces it.'
  });
  DEMO['physicslab.ask.p101lab02demo-v4-conc'] = answers({
    'f02.w3': ar ? 'قست زمن سقوط كرة من خمسة ارتفاعات، ووجدت g = 9.81 m/s² من ميل y مقابل t². وتعلّمت أن y يتناسب مع مربع الزمن.'
      : 'I timed a ball falling from five heights and found g = 9.81 m/s² from the slope of y against t². I learned that y goes with the square of the time.'
  });
  try { Object.keys(DEMO).forEach(function (k) { localStorage.setItem(k, DEMO[k]); }); window.F02_TEACH = true; } catch (e) {}
})();
