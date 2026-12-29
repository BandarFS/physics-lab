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
    "physicslab.ask.p101lab04demo-v1-pred": '{"a":{"j04.pr":"j04.prc"},"locked":true}',
    "physicslab.check.p101lab04demo-v1-far": '45',
    "physicslab.check.p101lab04demo-v1-ov": 'yes',
    "physicslab.check.p101lab04demo-v1-pd": '0.86',
    "physicslab.check.p101lab04demo-v1-rm": '1.590',
    "physicslab.check.p101lab04demo-v1-ru": '0.012',
    "physicslab.check.p101lab04demo-v1-seaD": '30.6',
    "physicslab.check.p101lab04demo-v1-seaR": '221',
    "physicslab.check.p101lab04demo-v1-seaT": '5.10',
    "physicslab.check.p101lab04demo-v1-sl": '1.242',
    "physicslab.check.p101lab04demo-v1-tf": '0.452',
    "physicslab.check.p101lab04demo-v1-un": 'm/s',
    "physicslab.check.p101lab04demo-v1-v1": '3.52',
    "physicslab.check.p101lab04demo-v1-v2": '3.49',
    "physicslab.guess.p101lab04demo-v1-sea": '{"th":"20.9","x":"251"}',
    "physicslab.line.p101lab04demo-v1-line1": '[[0.1, 0.1423], [1, 1.2598]]',
    "physicslab.start.p101lab04demo": '{"h":null,"seed":"practice-cu88kpf3o9q"}',
    "physicslab.table.p101lab04demo-v1-angles": '[{"th":"10","R1":"0.437","R2":"0.444","R3":"0.441","Rm":"0.441","s2":"0.342"},{"th":"20","R1":"0.829","R2":"0.804","R3":"0.825","Rm":"0.819","s2":"0.643"},{"th":"30","R1":"1.088","R2":"1.106","R3":"1.103","Rm":"1.099","s2":"0.866"},{"th":"45","R1":"1.231","R2":"1.266","R3":"1.273","Rm":"1.257","s2":"1.000"},{"th":"60","R1":"1.115","R2":"1.075","R3":"1.079","Rm":"1.090","s2":"0.866"}]',
    "physicslab.table.p101lab04demo-v1-flat": '[1.603,1.578,1.581,1.594,1.596]',
    "physicslab.table.p101lab04demo-v1-shots": '{"flat0":6,"level10":3,"level20":3,"level30":3,"level45":3,"level60":3}'
  };
  var ar = document.documentElement.lang !== 'en';
  function answers(a) { return JSON.stringify({ a: a, locked: false }); }
  DEMO['physicslab.ask.p101lab04demo-v1-disc'] = answers({
    'j04.w1': ar ? 'صحّ التوقّع. المدى يتناسب مع sin 2θ، و sin 60° = sin 120°، فالمدى عند 30° و60° واحد في حدود الخطأ.'
      : 'The prediction was right. The range is proportional to sin 2θ, and sin 60° = sin 120°, so the range at 30° and at 60° is the same within the error.',
    'j04.w2': ar ? 'عشوائي: تتغيّر سرعة الكرة قليلًا بين الطلقات، ونقلّل أثره بزيادة عددها. منهجي: صفر شريط القياس ليس تحت الفوهة تمامًا، فيزيد كل قراءة أو ينقصها بالمقدار نفسه، ونقلّله بخيط شاقول تحت الفوهة.'
      : 'Random: the speed changes a little from launch to launch, and more launches reduce its effect. Systematic: the zero of the tape is not exactly below the muzzle, which shifts every reading by the same amount; a plumb line under the muzzle reduces it.'
  });
  DEMO['physicslab.ask.p101lab04demo-v1-conc'] = answers({
    'j04.w3': ar ? 'سرعة الإطلاق (3.52 ± 0.03) m/s من الإطلاق الأفقي، و(3.49 ± 0.02) m/s من الميل. اتفقت الطريقتان في حدود عدم اليقين، والحركة الأفقية مستقلة عن الرأسية.'
      : 'The launch speed is (3.52 ± 0.03) m/s from the horizontal launch and (3.49 ± 0.02) m/s from the slope. The two methods agree within the uncertainty, and the horizontal motion is independent of the vertical one.'
  });
  try { Object.keys(DEMO).forEach(function (k) { localStorage.setItem(k, DEMO[k]); }); window.J04_TEACH = true; } catch (e) {}
})();
