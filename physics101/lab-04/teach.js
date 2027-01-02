/* ============================================================
   03.1.04 Lab 04: the teaching view.
   A teacher adds #teach to the page address and sees every question open to
   a worked example. No button on the page leads here (a student should not be
   offered a solved lab), the numbers are not the student's, and there is no report.
   The example has its own saved names (p101lab04demo…), written again at each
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
    "physicslab.ask.p101lab04demo-v2-pred": '{"a":{"j04.pr":"j04.prc"},"locked":true}',
    "physicslab.check.p101lab04demo-v2-c30": '1.039',
    "physicslab.check.p101lab04demo-v2-c45": '1.199',
    "physicslab.check.p101lab04demo-v2-c60": '1.039',
    "physicslab.check.p101lab04demo-v2-far": '45',
    "physicslab.check.p101lab04demo-v2-ov": 'yes',
    "physicslab.check.p101lab04demo-v2-p30": '0.19',
    "physicslab.check.p101lab04demo-v2-p45": '1.67',
    "physicslab.check.p101lab04demo-v2-p60": '0.58',
    "physicslab.check.p101lab04demo-v2-rm": '1.551',
    "physicslab.check.p101lab04demo-v2-ru": '0.015',
    "physicslab.check.p101lab04demo-v2-seaD": '29.2',
    "physicslab.check.p101lab04demo-v2-seaR": '239',
    "physicslab.check.p101lab04demo-v2-seaT": '5.85',
    "physicslab.check.p101lab04demo-v2-tf": '0.452',
    "physicslab.check.p101lab04demo-v2-v1": '3.43',
    "physicslab.guess.p101lab04demo-v2-sea": '{"th":"24.1","x":"269"}',
    "physicslab.start.p101lab04demo": '{"h":null,"seed":"practice-bctr7yeio0k"}',
    "physicslab.table.p101lab04demo-v2-angles": '[{"th":"20","R1":"0.758","R2":"0.765","R3":"0.784","Rm":"0.769"},{"th":"30","R1":"1.064","R2":"1.019","R3":"1.029","Rm":"1.037"},{"th":"45","R1":"1.178","R2":"1.170","R3":"1.190","Rm":"1.179"},{"th":"60","R1":"1.056","R2":"1.033","R3":"1.047","Rm":"1.045"},{"th":"70","R1":"0.762","R2":"0.766","R3":"0.774","Rm":"0.767"}]',
    "physicslab.table.p101lab04demo-v2-flat": '[1.562,1.56,1.538,1.533,1.562]',
    "physicslab.table.p101lab04demo-v2-shots": '{"level60":3,"flat0":6,"level20":3,"level30":3,"level45":3,"level70":3}'
  };
  var ar = document.documentElement.lang !== 'en';
  function answers(a) { return JSON.stringify({ a: a, locked: false }); }
  DEMO['physicslab.ask.p101lab04demo-v2-disc'] = answers({
    'j04.w1': ar ? 'المدى يتناسب مع sin 2θ، و sin 60° = sin 120°، فالمدى عند 30° و60° واحد في حدود الخطأ.'
      : 'The range is proportional to sin 2θ, and sin 60° = sin 120°, so the range at 30° and at 60° is the same within the error.',
    'j04.w2': ar ? 'عشوائي: تتغيّر سرعة الكرة قليلًا بين الطلقات، ونقلّل أثره بزيادة عددها. منهجي: صفر شريط القياس ليس تحت الفوهة تمامًا، فيزيد كل قراءة أو ينقصها بالمقدار نفسه، ونقلّله بخيط شاقول تحت الفوهة.'
      : 'Random: the speed changes a little from launch to launch, and more launches reduce its effect. Systematic: the zero of the tape is not exactly below the muzzle, which shifts every reading by the same amount; a plumb line under the muzzle reduces it.'
  });
  DEMO['physicslab.ask.p101lab04demo-v2-conc'] = answers({
    'j04.w3': ar ? 'سرعة الإطلاق (3.43 ± 0.03) m/s من الإطلاق الأفقي. اتفق المدى المحسوب بهذه السرعة مع المدى المقيس عند 30° و45° و60° في حدود عدم اليقين، فقانون المدى يصف الحركة. وتعلّمت أن الحركة الأفقية مستقلة عن الرأسية.'
      : 'The launch speed is (3.43 ± 0.03) m/s from the horizontal launch. The range calculated with this speed agrees with the measured range at 30°, 45° and 60° within the uncertainty, so the range law describes the motion. I learned that the horizontal motion is independent of the vertical one.'
  });
  try { Object.keys(DEMO).forEach(function (k) { localStorage.setItem(k, DEMO[k]); }); window.J04_TEACH = true; } catch (e) {}
})();
