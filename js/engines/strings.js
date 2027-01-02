/* 05.3 Engines: words for the counting panel (Arabic + English). Keys start with "cnt.".
   Loaded after js/lab/strings.js, on every page that uses js/engines/. */
(function () {
  var S = window.STRINGS = window.STRINGS || { ar: {}, en: {} };
  S.ar = S.ar || {}; S.en = S.en || {};

  Object.assign(S.ar, {
    'cnt.aria': 'عدّاد جايجر: أنبوب فوق مصدر مشع، وعدّاد يعرض العدّات والزمن والجهد',
    'cnt.tube': 'أنبوب GM',
    'cnt.hv': 'الجهد العالي (high voltage)',
    'cnt.vUp': 'ارفع الجهد',
    'cnt.vDown': 'اخفض الجهد',
    'cnt.time': 'زمن العدّ',
    'cnt.source': 'المصدر',
    'cnt.count': 'ابدأ العدّ',
    'cnt.repeat': 'كرّر العدّ {n} مرة',
    'cnt.soundOff': 'الصوت: مطفأ',
    'cnt.soundOn': 'الصوت: يعمل',
    'cnt.rCounts': 'العدّات',
    'cnt.rTime': 'الزمن',
    'cnt.rHV': 'الجهد',
    'cnt.counting': 'يعدّ الآن…',
    'cnt.done': 'سُجّلت {n} عدّة في {t} عند {v}. أُضيفت القراءة إلى الجدول.',
    'cnt.repeating': 'العدّة {i} من {n}…',
    'cnt.repeatDone': 'انتهى: {n} عدّة، كل واحدة {t}. انظر المدرّج التكراري.',
    'cnt.discharge': 'تحذير: الأنبوب في تفريغ مستمر (continuous discharge). خفّض الجهد فورًا. في المختبر الحقيقي هذا يُتلف الأنبوب.'
  });

  Object.assign(S.en, {
    'cnt.aria': 'Geiger counter: a tube over a radioactive source, and a scaler showing counts, time and voltage',
    'cnt.tube': 'GM tube',
    'cnt.hv': 'High voltage',
    'cnt.vUp': 'Raise the voltage',
    'cnt.vDown': 'Lower the voltage',
    'cnt.time': 'Counting time',
    'cnt.source': 'Source',
    'cnt.count': 'Start counting',
    'cnt.repeat': 'Repeat the count {n} times',
    'cnt.soundOff': 'Sound: off',
    'cnt.soundOn': 'Sound: on',
    'cnt.rCounts': 'COUNTS',
    'cnt.rTime': 'TIME',
    'cnt.rHV': 'HV',
    'cnt.counting': 'Counting…',
    'cnt.done': '{n} counts in {t} at {v}. The reading was added to the table.',
    'cnt.repeating': 'Count {i} of {n}…',
    'cnt.repeatDone': 'Done: {n} counts of {t} each. See the histogram.',
    'cnt.discharge': 'Warning: the tube is in continuous discharge. Lower the voltage now. In a real lab this damages the tube.'
  });
})();

/* 03.3 Engines for Physics 101: words for the gauges panel (vernier, micrometer). Keys start with "gg.". */
(function () {
  var S = window.STRINGS;
  Object.assign(S.ar, {
    'gg.ariaV': 'قدمة ذات ورنية: مسطرة بالملّيمتر تنزلق عليها الورنية، وعدستان تكبّران موضعي القراءة',
    'gg.ariaM': 'ميكرومتر: تدريج ثابت بالملّيمتر ونصفه، وأسطوانة دوّارة عليها 50 خطًا',
    'gg.how': 'كيف تُقرأ؟',
    'gg.tPractice': 'تمرين',
    'gg.tZero': 'الصفر',
    'gg.slideV': 'اسحب لتفتح الفكّين',
    'gg.slideM': 'اسحب لتدير الأسطوانة الدوّارة',
    'gg.slideLens': 'اسحب لتحرّك العدسة على الورنية',
    'gg.prev': 'السابق',
    'gg.next': 'التالي',
    'gg.play': 'شغّل',
    'gg.pause': 'أوقف',
    'gg.check': 'تحقّق',
    'gg.another': 'قياس آخر',
    'gg.toNext': 'التالي: {x}',
    'gg.fMainV': 'من المسطرة',
    'gg.fSmallV': 'من الورنية',
    'gg.fMainM': 'من الثابت',
    'gg.fSmallM': 'من الدوّارة',
    'gg.fSum': 'القراءة',
    'gg.lMainV': 'الملّيمترات الكاملة',
    'gg.lSmallV': 'الخط المنطبق',
    'gg.lAskV': 'الخط {n}: هل ينطبق؟',
    'gg.lMainM': 'التدريج الثابت',
    'gg.lSmallM': 'الأسطوانة الدوّارة',
    'gg.lineN': 'الخط {n}',
    'gg.withHalf': '{a} ثم خط النصف',
    'gg.noHalf': 'خط النصف لم يظهر',
    'gg.v0': 'الفكّان مغلقان، وصفر الورنية أمام صفر المسطرة تمامًا. القراءة ⁦0.00 mm⁩.',
    'gg.v1': 'انفتح الفكّان ⁦0.02 mm⁩ فقط، ولا تكاد العين ترى ذلك. لكن الخط المنطبق تغيّر: كان الخط 0 وصار <b>الخط 1</b>.',
    'gg.v2': 'عند نصف ملّيمتر ينطبق <b>الخط 25</b>. كل خط يساوي ⁦0.02 mm⁩، إذًا ⁦25 × 0.02 = 0.50 mm⁩. والرقم المكتوب عنده <b>5</b>، أي ⁦0.5 mm⁩: أرقام الورنية أعشار الملّيمتر، رقم بعد كل 5 خطوط.',
    'gg.v3': 'تحرّك الفك ملّيمترًا واحدًا، وقطع موضع الانطباق ⁦50 mm⁩ حتى آخر الورنية، ثم بدأ من الصفر. <b>هذه فكرة الورنية: تكبّر الحركة 50 مرة.</b>',
    'gg.v4': 'الملّيمترات الكاملة تُقرأ من المسطرة: آخر خط وصل إليه صفر الورنية. هنا <b>9</b>.',
    'gg.v5': 'القطعة بين الفكّين: 9 من المسطرة، و<b>الخط 42</b> منطبق، أي ⁦42 × 0.02 = 0.84⁩. والأسرع: الرقم 8 على الورنية يعني ⁦0.8⁩، وبعده خطّان يعنيان ⁦0.04⁩.',
    'gg.m0': 'الميكرومتر مغلق، وصفر الأسطوانة الدوّارة (thimble) على الخط الأفقي. القراءة ⁦0.00 mm⁩.',
    'gg.m1': 'دارت الأسطوانة خطًا واحدًا من 50، فتحرّك المحور ⁦0.01 mm⁩. الدوران هنا هو الذي يكبّر الحركة.',
    'gg.m2': '<b>دورة كاملة = ⁦0.50 mm⁩.</b> عاد صفر الأسطوانة إلى الخط، وظهر تحته أول خط نصف.',
    'gg.m3': 'دورتان = ⁦1 mm⁩. لذلك نرى فوق الخط الملّيمترات، وتحته الأنصاف.',
    'gg.m4': 'على التدريج الثابت (sleeve): 9 فوق الخط، وظهر بعدها خط النصف تحته، إذًا ⁦9 + 0.5 = 9.5⁩. <b>نسيان خط النصف هو أشهر خطأ في القراءة.</b>',
    'gg.m5': 'القطعة نفسها: ⁦9.5⁩ من التدريج الثابت، و<b>33</b> على الأسطوانة الدوّارة، أي ⁦0.33⁩. الورنية أعطت ⁦9.84 ± 0.02⁩ والميكرومتر ⁦9.83 ± 0.01⁩، وهما متفقان.',
    'gg.atV': 'المسطرة قبل صفر الورنية: {a}. الخط المنطبق: {n}، أي {b}. القراءة {r}.',
    'gg.atM': 'التدريج الثابت: {a}. الأسطوانة الدوّارة: {n}، أي {b}. القراءة {r}.',
    'gg.doZeroV': 'الفكّان مغلقان، ومع ذلك لا تقرأ الأداة صفرًا. هذه القراءة هي <b>خطأ الصفر (zero error)</b>، وستطرحها من كل قراءة. حرّك العدسة بالشريط حتى تجد الخط المنطبق.',
    'gg.doZeroM': 'الميكرومتر مغلق، ومع ذلك لا يقرأ صفرًا. اقرأ <b>خطأ الصفر</b> لهذه الأداة.',
    'gg.doV': 'اقرأ المسطرة عند صفر الورنية، ثم اسحب الشريط لتمشي العدسة الصفراء على خطوط الورنية، وقف عند الخط الذي ينطبق تمامًا على خط فوقه.',
    'gg.doM': 'اقرأ التدريج الثابت أولًا (وانتبه لخط النصف)، ثم الأسطوانة الدوّارة.',
    'gg.fillAll': 'أكمل الخانات الثلاث أولًا.',
    'gg.right': 'صحيح: {r}. دخلت القراءة الجدول، وظهرت الأسهم على الرسم.',
    'gg.rightPractice': 'صحيح: {r}. ظهرت الأسهم على الرسم لتراجع قراءتك.',
    'gg.arrowsOn': 'ظهرت الأسهم على الرسم: تتبّعها ثم اكتب القراءة.',
    'gg.xHalf': 'انظر تحت الخط الأفقي: خط النصف ظاهر، فأضف ⁦0.5⁩.',
    'gg.xMainV': 'راجع الخانة الأولى: آخر خط على المسطرة وصل إليه صفر الورنية.',
    'gg.xMainM': 'راجع الخانة الأولى: آخر خط ظاهر على التدريج الثابت، والأنصاف تحت الخط.',
    'gg.xLine': 'هذا رقم الخط نفسه. اضربه في {u}.',
    'gg.xHundred': 'كل خط هنا يساوي {u} وليس ⁦0.01⁩. اضرب رقم الخط في {u}.',
    'gg.xUnit': 'قراءة الخط صحيحة، وبقيت الوحدة: {v} هنا تعني {f}.',
    'gg.xSmallV': 'راجع الخانة الثانية: حرّك العدسة حتى يصير الخطّان خطًا واحدًا، واضرب رقمه في {u}.',
    'gg.xSmallM': 'راجع الخانة الثانية: الخط الذي يقابل الخط الأفقي، وكل خط يساوي {u}.',
    'gg.xSum': 'الخانتان صحيحتان. راجع الجمع.',
    'rp.aria': 'سطح مائل طويل عليه كرة فولاذية، وبوابتان ضوئيتان، ومؤقّت رقمي، وساعة يدوية',
    'rp.ready': 'استعد',
    'rp.missed': 'وصلت الكرة ولم تبدأ ساعتك. اضغط «استعد» وحاول من جديد.',
    'rp.armed': 'انتبه: البوابة ستُطلق الكرة في لحظة لا تعرفها. اضغط «ابدأ الساعة» حين تراها تتحرك، ثم «أوقف الساعة» حين تسمعها تضرب الحاجز في الأسفل. (أو استعمل زر المسافة)'
  });
  Object.assign(S.en, {
    'gg.ariaV': 'Vernier caliper: a millimetre scale with the vernier sliding on it, and two magnifiers on the two places you read',
    'gg.ariaM': 'Micrometer: a fixed scale in millimetres and halves, and a turning thimble with 50 lines',
    'gg.how': 'How to read',
    'gg.tPractice': 'Practice',
    'gg.tZero': 'Zero',
    'gg.slideV': 'Drag to open the jaws',
    'gg.slideM': 'Drag to turn the thimble',
    'gg.slideLens': 'Drag to move the magnifier along the vernier',
    'gg.prev': 'Back',
    'gg.next': 'Next',
    'gg.play': 'Play',
    'gg.pause': 'Stop',
    'gg.check': 'Check',
    'gg.another': 'Another one',
    'gg.toNext': 'Next: {x}',
    'gg.fMainV': 'Main scale',
    'gg.fSmallV': 'Vernier',
    'gg.fMainM': 'Sleeve',
    'gg.fSmallM': 'Thimble',
    'gg.fSum': 'Reading',
    'gg.lMainV': 'whole millimetres',
    'gg.lSmallV': 'the line that lines up',
    'gg.lAskV': 'Line {n}: does it line up?',
    'gg.lMainM': 'sleeve (fixed)',
    'gg.lSmallM': 'thimble (turns)',
    'gg.lineN': 'line {n}',
    'gg.withHalf': '{a}, then a half line',
    'gg.noHalf': 'no half line yet',
    'gg.v0': 'The jaws are closed and the vernier zero faces the zero of the main scale. The reading is ⁦0.00 mm⁩.',
    'gg.v1': 'The jaws opened by only ⁦0.02 mm⁩, too little to see. But a different line now lines up: it was line 0, now it is <b>line 1</b>.',
    'gg.v2': 'At half a millimetre <b>line 25</b> lines up. Each line is worth ⁦0.02 mm⁩, so ⁦25 × 0.02 = 0.50 mm⁩. The number printed there is <b>5</b>, meaning ⁦0.5 mm⁩: vernier numbers are tenths of a millimetre, one after every 5 lines.',
    'gg.v3': 'The jaw moved one millimetre, while the place that lines up ran ⁦50 mm⁩ to the end of the vernier and started again from zero. <b>That is the idea of the vernier: it magnifies the motion 50 times.</b>',
    'gg.v4': 'Whole millimetres come from the main scale: the last line the vernier zero has reached. Here, <b>9</b>.',
    'gg.v5': 'The piece is between the jaws: 9 from the main scale, and <b>line 42</b> lines up, so ⁦42 × 0.02 = 0.84⁩. Quicker: the 8 on the vernier means ⁦0.8⁩, and two lines after it mean ⁦0.04⁩.',
    'gg.m0': 'The micrometer is closed and the zero of the thimble is on the horizontal line. The reading is ⁦0.00 mm⁩.',
    'gg.m1': 'The thimble turned by one line out of 50, and the spindle moved ⁦0.01 mm⁩. Here it is the turning that magnifies the motion.',
    'gg.m2': '<b>One full turn = ⁦0.50 mm⁩.</b> The thimble zero is back on the line, and the first half line shows below it.',
    'gg.m3': 'Two turns = ⁦1 mm⁩. So the millimetres are above the line and the halves below it.',
    'gg.m4': 'On the sleeve: 9 above the line, then a half line below it, so ⁦9 + 0.5 = 9.5⁩. <b>Missing the half line is the most common mistake.</b>',
    'gg.m5': 'The same piece: ⁦9.5⁩ from the sleeve and <b>33</b> on the thimble, so ⁦0.33⁩. The vernier gave ⁦9.84 ± 0.02⁩ and the micrometer ⁦9.83 ± 0.01⁩: they agree.',
    'gg.atV': 'Main scale before the vernier zero: {a}. Line that lines up: {n}, so {b}. Reading {r}.',
    'gg.atM': 'Sleeve: {a}. Thimble: {n}, so {b}. Reading {r}.',
    'gg.doZeroV': 'The jaws are closed, yet the instrument does not read zero. This reading is the <b>zero error</b>, and you will subtract it from every reading. Move the magnifier with the slider until you find the line that lines up.',
    'gg.doZeroM': 'The micrometer is closed, yet it does not read zero. Read the <b>zero error</b> of this instrument.',
    'gg.doV': 'Read the main scale at the vernier zero, then drag the slider to move the yellow magnifier along the vernier lines, and stop at the line that exactly meets a line above it.',
    'gg.doM': 'Read the sleeve first (watch for the half line), then the thimble.',
    'gg.fillAll': 'Fill in the three boxes first.',
    'gg.right': 'Correct: {r}. It is in the table, and the arrows are on the drawing.',
    'gg.rightPractice': 'Correct: {r}. The arrows are on the drawing so you can check your reading.',
    'gg.arrowsOn': 'The arrows are on the drawing now: follow them, then type the reading.',
    'gg.xHalf': 'Look below the horizontal line: the half line is showing, so add ⁦0.5⁩.',
    'gg.xMainV': 'Check the first box: the last main-scale line the vernier zero has reached.',
    'gg.xMainM': 'Check the first box: the last line showing on the sleeve; the halves are below the line.',
    'gg.xLine': 'That is the number of the line itself. Multiply it by {u}.',
    'gg.xHundred': 'Each line here is worth {u}, not ⁦0.01⁩. Multiply the line number by {u}.',
    'gg.xUnit': 'You read the right line. Now the unit: {v} here means {f}.',
    'gg.xSmallV': 'Check the second box: move the magnifier until the two lines become one, then multiply its number by {u}.',
    'gg.xSmallM': 'Check the second box: the line facing the horizontal line; each line is worth {u}.',
    'gg.xSum': 'Both boxes are right. Check the sum.',
    'rp.aria': 'A long sloping track with a steel ball, two light gates, a digital timer and a hand stopwatch',
    'rp.ready': 'Get ready',
    'rp.missed': 'The ball arrived but your watch never started. Press “Get ready” and try again.',
    'rp.armed': 'Watch: the gate will let the ball go at a moment you do not know. Press “Start the watch” when you see it move, then “Stop the watch” when you hear it hit the stop at the bottom. (Or use the space bar.)'
  });
})();

/* 03.3 Engines for Physics 101: words for the free-fall panel. Keys start with "ff.". */
(function () {
  var S = window.STRINGS;
  Object.assign(S.ar, {
    'ff.aria': 'جهاز السقوط الحر: مغناطيس كهربائي يمسك كرة فولاذية على ارتفاع y فوق صحن حساس، ومؤقّت رقمي',
    'ff.height': 'الارتفاع y (من أسفل الكرة إلى الصحن)',
    'ff.up': 'ارفع المغناطيس',
    'ff.down': 'اخفض المغناطيس',
    'ff.release': 'أفلت الكرة',
    'ff.timer': 'المؤقّت الرقمي',
    'ff.stopwatch': 'ساعتك اليدوية',
    'ff.falling': 'تسقط…',
    'ff.done': 'سقطت من {y} في {t}. أُضيفت القراءة {k} لهذا الارتفاع إلى الجدول.',
    'ff.ready': 'استعد',
    'ff.start': 'ابدأ الساعة',
    'ff.stop': 'أوقف الساعة',
    'ff.armed': 'انتبه: المغناطيس سيُفلت الكرة في لحظة لا تعرفها. اضغط «ابدأ الساعة» حين تراها تسقط، ثم «أوقف الساعة» حين تسمعها تضرب الصحن. (أو زر المسافة في لوحة المفاتيح.)',
    'ff.falseStart': 'بدأت قبل أن تسقط الكرة! هذه بداية خاطئة. اضغط «استعد» من جديد.',
    'ff.pressStop': 'وصلت الكرة! أوقف ساعتك.',
    'ff.handDone': 'ساعتك: {h}. المؤقّت الرقمي: {t}. أُضيفت القراءتان إلى الجدول.'
  });
  Object.assign(S.en, {
    'ff.aria': 'Free-fall apparatus: an electromagnet holds a steel ball at height y above an impact pad, and a digital timer',
    'ff.height': 'Height y (bottom of the ball to the pad)',
    'ff.up': 'Raise the magnet',
    'ff.down': 'Lower the magnet',
    'ff.release': 'Release the ball',
    'ff.timer': 'DIGITAL TIMER',
    'ff.stopwatch': 'Your stopwatch',
    'ff.falling': 'Falling…',
    'ff.done': 'Fell from {y} in {t}. Reading {k} for this height was added to the table.',
    'ff.ready': 'Get ready',
    'ff.start': 'Start the watch',
    'ff.stop': 'Stop the watch',
    'ff.armed': 'Watch: the magnet will let go at a moment you do not know. Press “Start the watch” when you see the ball fall, then “Stop the watch” when you hear it hit the pad. (Or use the space bar.)',
    'ff.falseStart': 'You started before the ball fell! That is a false start. Press “Get ready” again.',
    'ff.pressStop': 'The ball has landed! Stop your watch.',
    'ff.handDone': 'Your watch: {h}. Digital timer: {t}. Both readings were added to the table.'
  });
})();
/* 03.3 Engines for Physics 101: words for the launcher panel. Keys start with "pj.". */
(function () {
  var S = window.STRINGS;
  Object.assign(S.ar, {
    'pj.ariaFlat': 'قاذف زنبركي أفقي على طاولة، وورق كربون وشريط قياس على الأرض',
    'pj.ariaLevel': 'قاذف زنبركي مائل بزاوية، وسطح هبوط على مستوى فوهته',
    'pj.angle': 'زاوية الإطلاق θ',
    'pj.fire': 'أطلق الكرة ({k})',
    'pj.next': 'انتقل إلى {a}',
    'pj.flying': 'الكرة في الهواء…',
    'pj.slow': 'العرض أبطأ من الواقع مرتين',
    'pj.done': 'سقطت الكرة على بُعد {R}.',
    'pj.allFlat': 'سقطت الكرة على بُعد {R}. اكتملت الطلقات، أكمل السؤال ⁦1⁩.',
    'pj.allLevel': 'سقطت الكرة على بُعد {R}. اكتملت الطلقات، أكمل الجدول.'
  });
  Object.assign(S.en, {
    'pj.ariaFlat': 'A spring launcher lying flat on a table, with carbon paper and a tape measure on the floor',
    'pj.ariaLevel': 'A spring launcher at an angle, with a landing bench at the height of its muzzle',
    'pj.angle': 'Launch angle θ',
    'pj.fire': 'Fire the ball ({k})',
    'pj.next': 'Go to {a}',
    'pj.flying': 'The ball is in the air…',
    'pj.slow': 'Shown at half speed',
    'pj.done': 'The ball landed at {R}.',
    'pj.allFlat': 'The ball landed at {R}. All shots are done: complete question 1.',
    'pj.allLevel': 'The ball landed at {R}. All shots are done: complete the table.'
  });
})();

/* 04.2 Engines for Physics 102: words for the string panel. Keys start with "wv.". */
(function () {
  var S = window.STRINGS;
  Object.assign(S.ar, {
    'wv.aria': 'وتر مشدود بين هزّاز وبكرة، وكتلة معلّقة تشدّه، ومولّد يعرض التردد',
    'wv.f': 'التردد', 'wv.m': 'الكتلة المعلّقة',
    'wv.record': 'سجّل القراءة',
    'wv.slow': 'الخط يبيّن حركة الوتر أبطأ من الواقع ⁦15⁩ مرة، والظل ما تراه العين.'
  });
  Object.assign(S.en, {
    'wv.aria': 'A string stretched between a vibrator and a pulley by a hanging mass, with a generator that shows the frequency',
    'wv.f': 'Frequency', 'wv.m': 'Hanging mass',
    'wv.record': 'Record the reading',
    'wv.slow': 'The line shows the string 15 times slower than it really moves; the shade is what the eye sees.'
  });
})();
