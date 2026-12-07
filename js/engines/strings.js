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
