/* 03.2.00 Physics 101, Lesson 00: Before we start, why do we do experiments?
   Words for this page only. Keys start with "i00.".
   Equations are LaTeX between \\( \\) or \\[ \\] (D28). Page layout: the clean template (D38).
   Items to check are marked ⚠️ VERIFY in 03.2.00_Lesson_Intro.md. */
(function () {
  var S = window.STRINGS = window.STRINGS || { ar: {}, en: {} };
  S.ar = S.ar || {}; S.en = S.en || {};

  Object.assign(S.ar, {
    'i00.title': 'الدرس 00: لماذا نُجري التجارب؟ · مختبر الفيزياء',
    'i00.kicker': 'مختبر فيزياء 101 · الدرس 00',
    'i00.h1': 'قبل أن نبدأ: لماذا نُجري التجارب؟',
    'i00.lead': 'درس قصير قبل المعمل: لماذا الفيزياء علم تجريبي، وماذا ستفعل هنا، وما المهارات التي ستخرج بها.',
    'i00.goalH': 'الأهداف',
    'i00.goal': '<li>تعرف لماذا تحسم التجربةُ الخلافَ في الفيزياء، لا الرأي.</li><li>تفرّق بين عدم اليقين (uncertainty) والغلطة (mistake).</li><li>تعرف كيف تسير التجربة هنا، وكيف تعمل بأمانة وأمان في المعمل.</li>',

    /* 1 */
    'i00.natH': 'الطبيعة هي الحَكَم',
    'i00.nat1': '<p>قبل أكثر من ألفي سنة قال أرسطو إن الجسم الأثقل يسقط أسرع من الأخف. الفكرة تبدو منطقية، وبقيت مقبولة قرونًا طويلة.</p>',
    'i00.tryH': 'توقّع ثم شاهد',
    'i00.tryQ': 'كرة حديد كتلتها ⁦5 kg⁩ وكرة حديد أصغر كتلتها ⁦0.5 kg⁩ تُفلتان معًا من الارتفاع نفسه. مقاومة الهواء صغيرة جدًا هنا. أيهما تصل إلى الأرض أولًا؟',
    'i00.tryPick': 'توقّعك:',
    'i00.tryA': 'الثقيلة',
    'i00.tryB': 'الخفيفة',
    'i00.tryC': 'تصلان معًا',
    'i00.tryGo': 'أفلت الكرتين',
    'i00.tryAgain': 'أعد',
    'i00.heavy': '⁦5 kg⁩',
    'i00.light': '⁦0.5 kg⁩',
    'i00.tryRight': 'توقّعك صحيح: وصلتا معًا.',
    'i00.tryWrong': 'وصلتا معًا. توقّعك هو توقّع أرسطو، لكن التجربة قالت غير ذلك.',
    'i00.tryWrongB': 'وصلتا معًا. التجربة هي التي حسمت الجواب، لا التخمين.',
    'i00.nat2': '<p>في القرن السابع عشر اختبر غاليليو الفكرة بالقياس: دحرج كرات على سطح مائل ليُبطئ حركتها فيقدر على قياسها. فوجد أن الكتلة لا تغيّر التسارع، إذا أهملنا مقاومة الهواء. وستختبر هذا بنفسك في تجربة السقوط الحر.</p><p>وفي عام 1971 أعاد رائد الفضاء ديفيد سكوت التجربة على سطح القمر (رحلة أبولو 15)، حيث لا هواء: أفلت مطرقة وريشة معًا، فوصلتا في اللحظة نفسها.</p>',
    'i00.quote': '«لا يهم كم كان تخمينك جميلًا، ولا كم أنت ذكي، ولا من صاحب التخمين: إذا خالف التجربة فهو خاطئ.»',
    'i00.quoteBy': 'ريتشارد فاينمان (Richard Feynman)، محاضرة «البحث عن قوانين جديدة»، جامعة كورنيل، 1964',
    'i00.nat3': '<p>لهذا نقول إن الفيزياء علم تجريبي (experimental science): <strong>النظرية تقترح، والتجربة تحكم.</strong></p>',

    /* 2 */
    'i00.cycH': 'دورة العلم',
    'i00.cyc1': '<p>العلماء لا يمشون في خط مستقيم من السؤال إلى الجواب، بل في دورة: كل نتيجة تفتح سؤالًا جديدًا. وكل تجربة هنا تمشي بالترتيب نفسه.</p>',
    'i00.cQ': 'سؤال',
    'i00.cH': 'توقّع',
    'i00.cM': 'قياس',
    'i00.cA': 'تحليل',
    'i00.cC': 'استنتاج',
    'i00.cNew': 'سؤال جديد',
    'i00.cycFig': 'الشكل 1: دورة العلم',
    'i00.cyc2': '<p>توقّعك قبل القياس اسمه <strong>الفرضية</strong> (hypothesis)، والأرقام التي تقيسها اسمها <strong>البيانات</strong> (data). وإذا خالفت البيانات توقّعك، فاسأل: لماذا؟</p>',

    /* 3 */
    'i00.uncH': 'لا يوجد قياس كامل',
    'i00.unc1': '<p>ثلاثة طلاب قاسوا طول الطاولة نفسها بالمسطرة نفسها، فكتبوا:</p>',
    'i00.uncFig': 'الشكل 2: ثلاث قراءات لطول الطاولة نفسها',
    'i00.unc2': '<p>من منهم على حق؟ <strong>كلهم.</strong> لم يخطئ أحد، لكن لا توجد أداة ولا يد ولا عين كاملة. لذلك لا نكتب نتيجة القياس رقمًا وحيدًا، بل نكتب القيمة ومعها عدم اليقين (uncertainty):</p>\\[ x = \\bar{x} \\pm u \\]<p>للطاولة: \\( L = (152.4 \\pm 0.1)\\ \\text{cm} \\). المعنى: الطول الحقيقي على الأغلب بين ⁦152.3⁩ و⁦152.5 cm⁩.</p><p>عدم اليقين <strong>ليس غلطة</strong>. الغلطة (mistake) مثل قراءة التدريج خطأ، ونصلحها بإعادة القياس. أما عدم اليقين فهو جزء من كل قياس، ونقدّره ونكتبه بأمانة. ستتعلم كيف تحسبه في التجربة 01.</p>',

    /* 4 */
    'i00.expH': 'كيف تسير كل تجربة هنا؟',
    'i00.p1': '<strong>الجزء النظري</strong><span>الأهداف، والنظرية، والأدوات والخطوات</span>',
    'i00.p2': '<strong>الجزء العملي</strong><span>القياس، والأسئلة، والتقرير PDF</span>',
    'i00.p3': '<strong>الختام</strong><span>اختبر نفسك، وماذا تعلّمنا؟</span>',
    'i00.pageNotes': '<p>الجهاز يعطيك القراءات فقط، وأنت تحسب، والصفحة تصحّح لك فورًا. وحين تُكمل سؤالًا تصير الدائرة <span class="i00-dot" aria-hidden="true"></span> بجانبه خضراء.</p>',

    /* 5 */
    'i00.skH': 'المهارات التي ستكسبها',
    'i00.skIntro': '<p>ست مهارات تبنيها تجربة بعد تجربة، وتفيدك بعد المعمل:</p>',
    'i00.sk1': '<dt>قراءة أدوات القياس</dt><dd>في أي ورشة أو مختبر هندسي أو طبي.</dd>',
    'i00.sk2': '<dt>تسجيل البيانات</dt><dd>في أي عمل يُبنى على أرقام يثق بها غيرك.</dd>',
    'i00.sk3': '<dt>تقدير عدم اليقين</dt><dd>المهندس يضع هامش أمان، والطبيب يعرف أن لكل تحليل مدى طبيعيًا.</dd>',
    'i00.sk4': '<dt>الرسم البياني والميل (slope)</dt><dd>في قراءة أي رسم في تقرير أو خبر بعين ناقدة.</dd>',
    'i00.sk5': '<dt>المقارنة ونسبة الخطأ</dt><dd>في الحكم على أي رقم: هل هو قريب مما نتوقّعه؟</dd>',
    'i00.sk6': '<dt>كتابة التقرير العلمي</dt><dd>في مشروع التخرج وفي أي تقرير في عملك.</dd>',
    'i00.skSrc': 'هذه المهارات مبنية على توصيات الجمعية الأمريكية لمعلمي الفيزياء (AAPT) لمختبرات الفيزياء الجامعية، 2014.',

    /* 6 */
    'i00.honH': 'أمانة البيانات',
    'i00.hon': '<ol><li><strong>اكتب ما قسته، لا ما توقّعته.</strong> القراءة الغريبة تُكتب كما هي، ثم تُناقش.</li><li><strong>لا تخترع رقمًا ولا «تعدّله» أبدًا</strong> ليقترب من الكتاب.</li><li><strong>اكتب الوحدة دائمًا.</strong> رقم بلا وحدة لا معنى له: ⁦9.8⁩ ماذا؟</li></ol><p>النتيجة البعيدة عن المتوقّع ليست فشلًا، بل سؤال جديد.</p>',

    /* 7 */
    'i00.safeH': 'السلامة في المعمل الحقيقي',
    'i00.safeIntro': '<p>تجارب الموقع افتراضية وآمنة، لكن المعمل الحقيقي فيه كهرباء وأوزان وأجسام تتحرك. قبل أي تجربة حقيقية:</p>',
    'i00.safe': '<ol><li>اقرأ خطوات التجربة قبل أن تلمس أي جهاز، واسأل مشرف المعمل إذا لم تتأكد.</li><li>لا أكل ولا شرب في المعمل، وأبعد السوائل عن الأجهزة.</li><li>الكهرباء: لا تشغّل الدائرة قبل أن يراجعها مشرف المعمل، وافصل المصدر قبل تغيير أي توصيلة.</li><li>الأجسام الساقطة والمتحركة: ثبّت الحامل جيدًا، وأبعد يدك ورأسك عن مسار الكرة أو العربة.</li><li>الأوزان والنوابض: ضع الأوزان بهدوء، ولا تشدّ النابض أكثر من حدّه.</li><li>الأجهزة الساخنة والخاصة: لا تلمس سخّانًا أو جسمًا ساخنًا بيدك، واتبع تعليمات كل جهاز كما يشرحها مشرف المعمل.</li><li>أبلغ مشرف المعمل فورًا عن أي جهاز مكسور أو أي إصابة، مهما كانت صغيرة.</li></ol>',
    'i00.cleanH': 'قبل أن تخرج: أهم قاعدة',
    'i00.clean': 'خذ أوراقك وأغراضك معك، وارمِ المخلّفات في السلة، وأعد كل أداة إلى مكانها، وأطفئ الأجهزة، واترك طاولتك نظيفة كما وجدتها. المعمل يشترك فيه طلاب الشعب الأخرى بعدك.',

    /* 8 */
    'i00.quizH': 'اختبر نفسك',
    'i00.q1': 'يقول كتاب إن زمن تأرجح البندول لا يتغيّر مهما كبرت زاوية التأرجح. قاسه أربعة طلاب بعناية، فوجدوا كلهم أن الزمن يزيد عند الزوايا الكبيرة. من نصدّق؟',
    'i00.q1a': 'الكتاب، لأن مؤلفه أعلم من الطلاب',
    'i00.q1b': 'القياس، لأنه تكرّر بعناية وأعطى النتيجة نفسها',
    'i00.q1c': 'نأخذ المتوسط بين الكتاب والقياس',
    'i00.q1e': 'القياس الموثوق المتكرر هو الحَكَم. وقاعدة الكتاب مبنية على التقريب ⁦sin θ ≈ θ⁩، وهو جيد للزوايا الصغيرة فقط: عند ⁦60°⁩ يزيد الزمن نحو ⁦7%⁩.',
    'i00.q2': 'قاس طالب طول كتاب ثلاث مرات، فكتب: ⁦24.1⁩ ثم ⁦24.2⁩ ثم ⁦42.1 cm⁩. ما الوصف الصحيح؟',
    'i00.q2a': 'القراءات الثلاث مختلفة، فكلها غلطات',
    'i00.q2b': 'الفرق بين الأولى والثانية عدم يقين، والثالثة غلطة',
    'i00.q2c': 'القراءات الثلاث صحيحة، والفرق بينها كله عدم يقين',
    'i00.q2e': 'الفرق الصغير ⁦0.1 cm⁩ طبيعي في كل قياس. أما ⁦42.1⁩ فغالبًا ⁦24.1⁩ انعكس رقماه عند الكتابة، فنعيد القياس ونذكر ذلك.',
    'i00.q3': 'حصلت في تجربتك على ⁦g = 9.5 m/s²⁩، والقيمة المقبولة ⁦9.81 m/s²⁩. ماذا تفعل؟',
    'i00.q3a': 'أكتب ⁦9.8⁩ لأن الفرق صغير',
    'i00.q3b': 'أحذف القراءات التي أبعدت النتيجة',
    'i00.q3c': 'أكتب ⁦9.5⁩ وأبحث عن سبب الفرق',
    'i00.q3e': 'اكتب ما قسته كما هو. البحث عن سبب الفرق هو المناقشة في تقريرك.',

    'i00.sumH': 'ماذا تعلّمنا؟',
    'i00.sum': '<ul><li>التجربة هي الحَكَم: إذا خالف قياسٌ موثوق ومتكرر النظريةَ، راجعنا النظرية.</li><li>كل قياس له عدم يقين، فنكتبه مع القيمة: \\( x = \\bar{x} \\pm u \\). أما الغلطة فنصلحها بإعادة القياس.</li><li>نكتب ما قسناه كما هو، بوحدته، ونعمل بأمان، ونترك المعمل نظيفًا.</li></ul>',

    'i00.next': 'التالي: درس الرسم البياني'
  });

  Object.assign(S.en, {
    'i00.title': 'Lesson 00: Why do we do experiments? · Physics Lab',
    'i00.kicker': 'Physics 101 Lab · Lesson 00',
    'i00.h1': 'Before we start: why do we do experiments?',
    'i00.lead': 'A short lesson before the lab: why physics is an experimental science, what you will do here, and the skills you will take away.',
    'i00.goalH': 'Aims',
    'i00.goal': '<li>Know why experiment, not opinion, settles a question in physics.</li><li>Tell uncertainty from a mistake.</li><li>Know how a lab works here, and how to work honestly and safely.</li>',

    'i00.natH': 'Nature is the judge',
    'i00.nat1': '<p>More than two thousand years ago Aristotle said that a heavier body falls faster than a lighter one. It sounds sensible, and people accepted it for centuries.</p>',
    'i00.tryH': 'Predict, then watch',
    'i00.tryQ': 'An iron ball of ⁦5 kg⁩ and a smaller iron ball of ⁦0.5 kg⁩ are released together from the same height. Air resistance is very small here. Which one reaches the floor first?',
    'i00.tryPick': 'Your prediction:',
    'i00.tryA': 'The heavy one',
    'i00.tryB': 'The light one',
    'i00.tryC': 'Both together',
    'i00.tryGo': 'Release both balls',
    'i00.tryAgain': 'Again',
    'i00.heavy': '⁦5 kg⁩',
    'i00.light': '⁦0.5 kg⁩',
    'i00.tryRight': 'Your prediction is right: they land together.',
    'i00.tryWrong': 'They land together. Your prediction was Aristotle’s, but the experiment says otherwise.',
    'i00.tryWrongB': 'They land together. The experiment settled it, not the guess.',
    'i00.nat2': '<p>In the seventeenth century Galileo tested the idea by measurement: he rolled balls down a slope to slow the motion enough to time it. He found that mass does not change the acceleration, if we ignore air resistance. You will test this yourself in the free fall lab.</p><p>In 1971 astronaut David Scott repeated the test on the Moon (Apollo 15), where there is no air: he dropped a hammer and a feather together, and they landed at the same moment.</p>',
    'i00.quote': '“It doesn’t make a difference how beautiful your guess is. It doesn’t make a difference how smart you are, who made the guess, or what his name is: if it disagrees with experiment, it’s wrong.”',
    'i00.quoteBy': 'Richard Feynman, lecture “Seeking New Laws”, Cornell University, 1964',
    'i00.nat3': '<p>That is why physics is an experimental science: <strong>theory proposes, experiment decides.</strong></p>',

    'i00.cycH': 'The cycle of science',
    'i00.cyc1': '<p>Scientists do not walk in a straight line from question to answer. They go round a cycle: every result opens a new question. Every lab here follows the same order.</p>',
    'i00.cQ': 'Question',
    'i00.cH': 'Prediction',
    'i00.cM': 'Measure',
    'i00.cA': 'Analyse',
    'i00.cC': 'Conclude',
    'i00.cNew': 'new question',
    'i00.cycFig': 'Figure 1: the cycle of science',
    'i00.cyc2': '<p>Your prediction before measuring is called the <strong>hypothesis</strong>, and the numbers you measure are the <strong>data</strong>. If the data disagree with your prediction, ask why.</p>',

    'i00.uncH': 'No measurement is perfect',
    'i00.unc1': '<p>Three students measured the same table with the same ruler, and wrote:</p>',
    'i00.uncFig': 'Figure 2: three readings of the same table',
    'i00.unc2': '<p>Which one is right? <strong>All of them.</strong> Nobody made a mistake, but no instrument, hand or eye is perfect. So we never write a measurement as a single number. We write the value together with its uncertainty:</p>\\[ x = \\bar{x} \\pm u \\]<p>For the table: \\( L = (152.4 \\pm 0.1)\\ \\text{cm} \\). It means the true length is most likely between ⁦152.3⁩ and ⁦152.5 cm⁩.</p><p>Uncertainty is <strong>not a mistake</strong>. A mistake, such as misreading the scale, is fixed by measuring again. Uncertainty is part of every measurement: we estimate it and report it honestly. You will learn how to work it out in Lab 01.</p>',

    'i00.expH': 'How does each lab work here?',
    'i00.p1': '<strong>Theory</strong><span>aims, theory, equipment and steps</span>',
    'i00.p2': '<strong>Practical</strong><span>measurement, questions, PDF report</span>',
    'i00.p3': '<strong>Closing</strong><span>test yourself, and what we learned</span>',
    'i00.pageNotes': '<p>The apparatus gives you only the readings; you do the working, and the page checks it at once. When you finish a question, the circle <span class="i00-dot" aria-hidden="true"></span> beside it turns green.</p>',

    'i00.skH': 'The skills you will gain',
    'i00.skIntro': '<p>Six skills you build lab by lab, and where each one helps you afterwards:</p>',
    'i00.sk1': '<dt>Reading instruments</dt><dd>In any workshop, engineering or medical lab.</dd>',
    'i00.sk2': '<dt>Recording data</dt><dd>In any work built on numbers that others must trust.</dd>',
    'i00.sk3': '<dt>Estimating uncertainty</dt><dd>An engineer adds a safety margin; a doctor knows every test has a normal range.</dd>',
    'i00.sk4': '<dt>Graphs and slope</dt><dd>Reading any graph in a report or the news with a critical eye.</dd>',
    'i00.sk5': '<dt>Comparison and percent error</dt><dd>Judging any number: is it close to what we expect?</dd>',
    'i00.sk6': '<dt>Writing a scientific report</dt><dd>In your graduation project and every report at work.</dd>',
    'i00.skSrc': 'These skills follow the AAPT Recommendations for the Undergraduate Physics Laboratory Curriculum, 2014.',

    'i00.honH': 'Honest data',
    'i00.hon': '<ol><li><strong>Write what you measured, not what you expected.</strong> An odd reading is written as it is, then discussed.</li><li><strong>Never invent a number or “adjust” one</strong> to get closer to the book.</li><li><strong>Always write the unit.</strong> A number without a unit means nothing: ⁦9.8⁩ what?</li></ol><p>A result far from what you expected is not a failure. It is a new question.</p>',

    'i00.safeH': 'Safety in the real lab',
    'i00.safeIntro': '<p>The labs on this site are virtual and safe, but a real lab has electricity, weights and moving objects. Before any real experiment:</p>',
    'i00.safe': '<ol><li>Read the steps before you touch any equipment, and ask your lab instructor if you are not sure.</li><li>No food or drink in the lab, and keep liquids away from the equipment.</li><li>Electricity: do not switch a circuit on before your lab instructor checks it, and switch the supply off before changing any connection.</li><li>Falling and moving objects: clamp the stand firmly, and keep your hands and head out of the path of the ball or cart.</li><li>Weights and springs: put weights down gently, and never stretch a spring past its limit.</li><li>Hot and special equipment: never touch a heater or a hot object with your bare hand, and follow each device’s instructions as your lab instructor explains them.</li><li>Tell your lab instructor at once about any broken equipment or any injury, however small.</li></ol>',
    'i00.cleanH': 'Before you leave: the most important rule',
    'i00.clean': 'Take your papers and belongings with you, put rubbish in the bin, return every instrument to its place, switch the equipment off, and leave your bench as clean as you found it. Other sections use the lab after you.',

    'i00.quizH': 'Test yourself',
    'i00.q1': 'A book says that the swing time of a pendulum never changes, however large the angle. Four students measure it carefully, and all of them find that the time grows at large angles. Whom do we believe?',
    'i00.q1a': 'The book, because its author knows more than the students',
    'i00.q1b': 'The measurement, because it was repeated carefully with the same result',
    'i00.q1c': 'We take the average of the book and the measurement',
    'i00.q1e': 'A reliable, repeated measurement is the judge. The book’s rule rests on the approximation ⁦sin θ ≈ θ⁩, which is good for small angles only: at ⁦60°⁩ the time is about ⁦7%⁩ longer.',
    'i00.q2': 'A student measures the length of a book three times and writes ⁦24.1⁩, ⁦24.2⁩, then ⁦42.1 cm⁩. Which description is right?',
    'i00.q2a': 'The three readings differ, so all of them are mistakes',
    'i00.q2b': 'The first two differ by uncertainty; the third is a mistake',
    'i00.q2c': 'All three are right, and every difference is uncertainty',
    'i00.q2e': 'The small difference of ⁦0.1 cm⁩ is normal in any measurement. But ⁦42.1⁩ is most likely ⁦24.1⁩ with its digits swapped, so we measure again and say so.',
    'i00.q3': 'Your experiment gives ⁦g = 9.5 m/s²⁩. The accepted value is ⁦9.81 m/s²⁩. What do you do?',
    'i00.q3a': 'Write ⁦9.8⁩, because the difference is small',
    'i00.q3b': 'Delete the readings that pulled the result away',
    'i00.q3c': 'Write ⁦9.5⁩ and look for the cause of the difference',
    'i00.q3e': 'Write what you measured, as it is. Looking for the cause is the discussion in your report.',

    'i00.sumH': 'What did we learn?',
    'i00.sum': '<ul><li>Experiment is the judge: if a reliable, repeated measurement disagrees with the theory, we review the theory.</li><li>Every measurement has an uncertainty, so we write it with the value: \\( x = \\bar{x} \\pm u \\). A mistake is fixed by measuring again.</li><li>We write what we measured as it is, with its unit, work safely, and leave the lab clean.</li></ul>',

    'i00.next': 'Next: the graphing lesson'
  });
})();
