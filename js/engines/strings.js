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
    'gg.ariaV': 'قدمة ذات ورنية: المسطرة الرئيسية بالملّيمتر، وتحتها مسطرة الورنية الزرقاء، وبين الفكّين الجسم المقيس',
    'gg.ariaM': 'ميكرومتر: الجلبة عليها تدريج الملّيمتر ونصفه، والأسطوانة الدوّارة عليها 50 تدريجًا',
    'gg.target': 'ماذا تقيس؟',
    'gg.tZero': 'الصفر (الفكّان مغلقان)',
    'gg.tPractice': 'تمرين حر',
    'gg.zoom': 'التكبير (اسحب الرسم لتتحرك)',
    'gg.panL': 'حرّك العرض يسارًا',
    'gg.panR': 'حرّك العرض يمينًا',
    'gg.yourReading': 'قراءتك',
    'gg.check': 'تحقّق',
    'gg.newPos': 'قِس في موضع آخر',
    'gg.another': 'جسم آخر',
    'gg.posN': 'الموضع {n}',
    'gg.moved': 'حرّكت الأداة إلى الموضع {n}. اقرأ من جديد.',
    'gg.practiceNew': 'جسم جديد للتمرين. هذه القراءات لا تدخل الجدول.',
    'gg.typeFirst': 'اكتب قراءتك بالملّيمتر أولًا، مثل 23.46',
    'gg.right': 'صحيح: {r}. أُضيفت قراءة الموضع {n} إلى الجدول. الأداة الآن في الموضع التالي.',
    'gg.rightZero': 'صحيح: قراءة الصفر {r}. أُضيفت إلى جدول خطأ الصفر.',
    'gg.rightPractice': 'صحيح! جرّب «جسم آخر».',
    'gg.close': 'قريب جدًا، لكن ليس تمامًا: انظر مرة أخرى أي خط ينطبق بالضبط. كبّر الرسم إن احتجت.',
    'gg.hintV': 'ليست صحيحة. اقرأ أولًا الملّيمترات الكاملة على المسطرة الرئيسية قبل صفر الورنية، ثم ابحث عن خط الورنية الذي ينطبق تمامًا على خط من المسطرة، واضرب رقمه في ⁦0.02 mm⁩.',
    'gg.hintM': 'ليست صحيحة. اقرأ أولًا آخر تدريج ظاهر على الجلبة (ملّيمترات وأنصافها)، ثم رقم الأسطوانة المنطبق على الخط الأفقي، واضربه في ⁦0.01 mm⁩.',
    'gg.wrong2': 'لا بأس، هكذا تُقرأ:',
    'gg.howV': 'المسطرة الرئيسية قبل صفر الورنية: {a}. وخط الورنية المنطبق رقمه {n}، أي {n} × ⁦0.02⁩ = {b}. القراءة = {r}. اكتبها ثم اضغط «تحقّق».',
    'gg.howM': 'الجلبة: {a}. والأسطوانة على الخط: {n}، أي {n} × ⁦0.01⁩ = {b}. القراءة = {r}. اكتبها ثم اضغط «تحقّق».',
    'gg.howMneg': 'صفر الأسطوانة فوق الخط الأفقي، والخط يقابل {n}. إذن القراءة سالبة: −(50 − {n}) × ⁦0.01⁩ = {r}. هذا خطأ صفر سالب. اكتبها ثم اضغط «تحقّق».',
    'gg.zoomHint': 'صغير؟ اختر تكبير ×4 أو ×8',
    'gg.full': 'اكتملت قراءات هذه الكمية ({n}). اختر كمية أخرى من «ماذا تقيس؟».',
    'gg.dragHint': 'اسحب الرسم بإصبعك يمينًا أو يسارًا، أو استعمل الأسهم.',
    'rp.aria': 'سطح مائل طويل عليه كرة فولاذية، وبوابتان ضوئيتان، ومؤقّت رقمي، وساعة يدوية',
    'rp.ready': 'استعد',
    'rp.missed': 'وصلت الكرة ولم تبدأ ساعتك. اضغط «استعد» وحاول من جديد.',
    'rp.armed': 'انتبه: البوابة ستُطلق الكرة في لحظة لا تعرفها. اضغط «ابدأ الساعة» حين تراها تتحرك، ثم «أوقف الساعة» حين تسمعها تضرب الحاجز في الأسفل. (أو استعمل زر المسافة)'
  });
  Object.assign(S.en, {
    'gg.ariaV': 'Vernier caliper: the main scale in millimetres, the blue vernier scale under it, and the object between the jaws',
    'gg.ariaM': 'Micrometer: the sleeve with millimetre and half-millimetre marks, and the turning thimble with 50 divisions',
    'gg.target': 'What are you measuring?',
    'gg.tZero': 'Zero (jaws closed)',
    'gg.tPractice': 'Free practice',
    'gg.zoom': 'Zoom (drag the drawing to move)',
    'gg.panL': 'Move the view left',
    'gg.panR': 'Move the view right',
    'gg.yourReading': 'Your reading',
    'gg.check': 'Check',
    'gg.newPos': 'Measure at another place',
    'gg.another': 'Another object',
    'gg.posN': 'place {n}',
    'gg.moved': 'You moved the instrument to place {n}. Read it again.',
    'gg.practiceNew': 'A new object to practise on. These readings do not go into the table.',
    'gg.typeFirst': 'Type your reading in millimetres first, e.g. 23.46',
    'gg.right': 'Correct: {r}. The reading at place {n} was added to the table. The instrument is now at the next place.',
    'gg.rightZero': 'Correct: the zero reading is {r}. It was added to the zero-error table.',
    'gg.rightPractice': 'Correct! Try “Another object”.',
    'gg.close': 'Very close, but not quite: look again at which line lines up exactly. Zoom in if you need to.',
    'gg.hintV': 'Not right. First read the whole millimetres on the main scale before the vernier zero, then find the vernier line that lines up exactly with a main-scale line, and multiply its number by 0.02 mm.',
    'gg.hintM': 'Not right. First read the last visible mark on the sleeve (millimetres and halves), then the thimble number on the horizontal line, times 0.01 mm.',
    'gg.wrong2': 'No problem, this is how to read it:',
    'gg.howV': 'Main scale before the vernier zero: {a}. The vernier line that lines up is number {n}, so {n} × 0.02 = {b}. Reading = {r}. Type it, then press “Check”.',
    'gg.howM': 'Sleeve: {a}. Thimble on the line: {n}, so {n} × 0.01 = {b}. Reading = {r}. Type it, then press “Check”.',
    'gg.howMneg': 'The thimble zero is above the horizontal line, and the line meets {n}. So the reading is negative: −(50 − {n}) × 0.01 = {r}. This is a negative zero error. Type it, then press “Check”.',
    'gg.zoomHint': 'Too small? Choose zoom ×4 or ×8',
    'gg.full': 'All readings of this quantity are done ({n}). Choose another quantity under “What are you measuring?”.',
    'gg.dragHint': 'Drag the drawing left or right with your finger, or use the arrows.',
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
