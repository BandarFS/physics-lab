/* 03.2.01 Physics 101, Lesson 01: Graphs. Words for this page only.
   Keys start with "g01.". Equations are LaTeX between \\( \\) or \\[ \\] (D28). */
(function () {
  var S = window.STRINGS = window.STRINGS || { ar: {}, en: {} };
  S.ar = S.ar || {}; S.en = S.en || {};

  Object.assign(S.ar, {
    'g01.title': 'الدرس 01: الرسم البياني · مختبر الفيزياء',
    'g01.kicker': 'مختبر فيزياء 101 · الدرس 01',
    'g01.h1': 'الرسم البياني: من جدول أرقام إلى قانون',
    'g01.lead': 'كيف ترسم بياناتك رسمًا يفهمه غيرك، وكيف تستخرج من خط مستقيم قيمة فيزيائية بعدم يقينها.',

    // 1 Why
    'g01.whyH': '1. لماذا نرسم؟',
    'g01.ideaH': 'الفكرة ببساطة',
    'g01.idea': 'الجدول يعطيك أرقامًا، والرسم يعطيك فكرة. انظر إلى عشرة أرقام في جدول فلن ترى القانون. ارسمها فترى فورًا: هل هي خط مستقيم؟ هل فيها نقطة شاذة؟ أين تقطع المحور؟ وفي المختبر تخرج أغلب النتائج من <strong>ميل</strong> (slope) خط مستقيم.',
    'g01.goals': '<p>في نهاية هذا الدرس تستطيع أن:</p><ul><li>تختار المحورين والتدريج (scale) المناسب.</li><li>ترسم الخط الأفضل (best-fit line) بين النقاط.</li><li>تحسب الميل من نقطتين على الخط، بوحدته.</li><li>تحوّل منحنى إلى خط مستقيم (linearization).</li><li>تقرأ معنى الميل والمقطع (intercept)، وتعرف متى يدلّ المقطع على خطأ.</li></ul>',

    // 2 Anatomy
    'g01.anaH': '2. تشريح رسم جيد',
    'g01.fig': 'الشكل 1: أجزاء الرسم البياني الجيد',
    'g01.fTitle': 'العنوان: v مقابل t',
    'g01.fAxX': 'الزمن t (s)',
    'g01.fAxY': 'السرعة v (m/s)',
    'g01.fScale': 'تدريج 1-2-5',
    'g01.fBar': 'شريط الخطأ',
    'g01.fLine': 'الخط الأفضل',
    'g01.fTri': 'مثلث الميل',
    'g01.rules': '<ol><li><strong>المتغيّر المستقل</strong> (independent variable)، أي الذي تتحكم فيه أنت، على المحور الأفقي x. و<strong>المتغيّر التابع</strong> (dependent variable)، أي الذي تقيسه نتيجةً له، على الرأسي y.</li><li>اكتب على كل محور اسم الكمية ورمزها ووحدتها: «الزمن t (s)».</li><li>اختر <strong>تدريجًا</strong> سهلًا: كل مربع كبير = 1 أو 2 أو 5 (أو هذه مضروبة في ⁦10ⁿ⁩). تجنّب 3 و4 و7.</li><li>اجعل البيانات تملأ أكثر من نصف المحور. ليس شرطًا أن يبدأ المحور من الصفر.</li><li>ارسم النقاط واضحة، ومعها <strong>أشرطة الخطأ</strong> (error bars) إن عرفت عدم اليقين.</li><li>لا تصل النقاط ببعضها كأنها «وصّل النقاط». ارسم <strong>خطًا واحدًا أفضل</strong> يمر بينها، ويترك نقاطًا على جانبيه بالتساوي تقريبًا.</li><li>ضع عنوانًا يقول ماذا مقابل ماذا: «v مقابل t». القاعدة: الأول هو y والثاني هو x.</li></ol>',

    // 3 Scale
    'g01.scH': '3. جرّب: اختر التدريج',
    'g01.scHelp': 'قيمك من 0 إلى ⁦37.4 cm⁩، وعلى محورك في الورقة 10 مربعات كبيرة. كم تجعل قيمة المربع الكبير الواحد؟',
    'g01.scPick': 'قيمة المربع الكبير:',
    'g01.scNo': 'لا يتسع: ⁦10 × {s} = {m} cm⁩ فقط، وبياناتك تصل إلى ⁦37.4 cm⁩.',
    'g01.sc4': 'يتسع ويملأ ⁦94%⁩ من المحور، لكن قراءته متعبة: أين تضع ⁦13.7 cm⁩ بين 12 و16؟ التدريجات 3 و4 و7 تُتعب العين وتكثر فيها الأخطاء.',
    'g01.sc5': 'الأفضل: يتسع، ويملأ ⁦75%⁩ من المحور، وكل مربع صغير (عُشر الكبير) = ⁦0.5 cm⁩، فتضع أي نقطة بسهولة.',
    'g01.sc10': 'يتسع، لكن البيانات تملأ ⁦37%⁩ فقط من المحور، فيضيع أكثر الورق وتصغر التفاصيل.',
    'g01.scRule': '<strong>قاعدة 1-2-5:</strong> اختر أصغر قيمة من 1 أو 2 أو 5 (×⁦10ⁿ⁩) تتسع لبياناتك. أداة الرسم في تجارب الموقع تتبع هذه القاعدة وحدها.',
    'g01.scData': 'البيانات',

    // 4 Best-fit line
    'g01.fitH': '4. جرّب: ارسم أفضل خط بنفسك',
    'g01.fitHelp': 'عربة تنزل على سطح مائل، وقسنا سرعتها v عند أزمنة مختلفة t. اسحب النقطتين الزرقاوين حتى يمر الخط «بين» النقاط بأفضل شكل. الرقم تحت الرسم يخبرك كم يبتعد خطك عن النقاط.',
    'g01.fitAria': 'رسم السرعة مقابل الزمن، مع خط تحركه بسحب نقطتين',
    'g01.fitChi': 'بُعد خطك عن النقاط \\( \\chi^2 \\):',
    'g01.fitMin': 'أقل قيمة ممكنة:',
    'g01.fitIn': 'نقاط يمر خطك داخل شريط خطئها:',
    'g01.fitSlope': 'ميل خطك من النقطتين الزرقاوين:',
    'g01.fitShow': 'أظهر أفضل خط (المربعات الصغرى)',
    'g01.fitHide': 'أخفِ أفضل خط',
    'g01.fitReset': 'أعد الخط',
    'g01.fitBest': 'أفضل خط:',
    'g01.fitGood': 'ممتاز: خطك قريب جدًا من أفضل خط.',
    'g01.fitAxX': 'الزمن t (s)',
    'g01.fitAxY': 'السرعة v (m/s)',
    'g01.lsq': '<h3>كيف يختار الحاسوب «أفضل» خط؟ طريقة المربعات الصغرى (least squares)</h3><p>لكل نقطة نحسب بُعدها الرأسي عن الخط، ويسمّى المتبقّي (residual)، ونقسمه على عدم يقين النقطة \\( \\sigma_i \\)، ثم نربّعه ونجمع:</p>\\[ \\chi^2 = \\sum_i \\left( \\frac{y_i - (m x_i + c)}{\\sigma_i} \\right)^2 \\]<p>أفضل خط هو الذي يجعل هذا المجموع أصغر ما يمكن. وإذا كان الخط جيدًا والأشرطة صحيحة، يكون \\( \\chi^2 \\) قريبًا من عدد النقاط ناقص 2. النقطة ذات الشريط القصير «تشدّ» الخط أكثر، كما تثق أنت بالقياس الأدق أكثر.</p>',

    // 5 Slope
    'g01.slH': '5. الميل من نقطتين على الخط',
    'g01.sl': '<p>بعد رسم الخط، اختر نقطتين <strong>على الخط نفسه</strong>، لا من نقاط القياس، و<strong>متباعدتين</strong> (أكثر من نصف طول الخط). اقرأ إحداثياتهما، ثم:</p>\\[ m = \\frac{\\Delta y}{\\Delta x} = \\frac{y_2 - y_1}{x_2 - x_1} \\]<ul><li><strong>لماذا على الخط؟</strong> كل نقطة قياس فيها تشتتها الخاص، أما الخط فهو متوسط كل النقاط معًا.</li><li><strong>لماذا متباعدتين؟</strong> خطؤك في قراءة الورقة (نصف مربع صغير تقريبًا) ثابت، فكلما كبر \\( \\Delta x \\) صغر أثره. مثل قياس سُمك ورقة واحدة: أدق أن تقيس مئة ورقة وتقسم على مئة.</li><li><strong>للميل وحدة:</strong> وحدة y ÷ وحدة x. في رسم السرعة مقابل الزمن: ⁦(m/s) ÷ s = m/s²⁩، أي أن الميل هو التسارع (acceleration).</li></ul>',

    // 6 Linearization
    'g01.linH': '6. جرّب: حوّل المنحنى إلى خط مستقيم',
    'g01.linHelp': 'كرة تسقط من السكون. النظرية تقول: \\( y = \\tfrac{1}{2} g t^2 \\). إذا رسمت المسافة y مقابل الزمن t ظهر منحنى. والعين لا تميّز منحنى من منحنى آخر، لكنها تميّز الخط المستقيم فورًا. بدّل المحور الأفقي وانظر:',
    'g01.linT': 'y مقابل t',
    'g01.linT2': 'y مقابل t²',
    'g01.linColT': 'الزمن t',
    'g01.linColT2': 't²',
    'g01.linColY': 'المسافة y',
    'g01.linCurve': 'منحنى يزداد ميله: لا نستطيع أن نقرأ منه g بسهولة.',
    'g01.linLine': 'خط مستقيم يمر قرب الأصل! ميله \\( m = g/2 \\)، إذن \\( g = 2m \\):',
    'g01.linTable': '<h3>أشهر التحويلات في مختبر 101</h3>',
    'g01.ltLaw': 'القانون', 'g01.ltPlot': 'ارسم', 'g01.ltSlope': 'الميل', 'g01.ltInt': 'المقطع',
    'g01.vs': 'مقابل',

    // 7 Intercept
    'g01.intH': '7. ماذا يقول لك المقطع؟',
    'g01.int': '<p>المقطع (intercept) \\( c \\) هو قيمة y عندما \\( x = 0 \\). له معنى فيزيائي أحيانًا: في رسم \\( v \\) مقابل \\( t \\) هو السرعة الابتدائية.</p><p>وإذا قالت النظرية إن الخط يمر بالأصل، ثم وجدت مقطعًا أبعد عن الصفر من عدم يقينه بكثير، فهذه علامة على <strong>خطأ منهجي</strong> (systematic error): مسطرة تبدأ من ⁦1 cm⁩، أو مؤقّت يبدأ متأخرًا. لا تُجبر الخط على المرور بالأصل لتخفي ذلك. ارسمه حرًا أولًا، ثم اسأل: لماذا لم يمر بالأصل؟ هذا السؤال ستقابله في تجربة السقوط الحر.</p>',

    // 8 Quiz
    'g01.quizH': '8. اختبر نفسك',
    'g01.q1': 'أي متغيّر يوضع على المحور الأفقي x؟',
    'g01.q1a': 'الأكبر قيمة', 'g01.q1b': 'المتغيّر المستقل الذي تتحكم فيه', 'g01.q1c': 'الذي له وحدة أبسط',
    'g01.q1e': 'ما تغيّره أنت (الارتفاع أو الكتلة أو الزمن الذي تختاره) على x، وما تقيسه نتيجةً له على y.',
    'g01.q2': 'بياناتك من 0 إلى ⁦7.3 N⁩، وعلى المحور 8 مربعات كبيرة. أفضل قيمة للمربع؟',
    'g01.q2a': '⁦0.5 N⁩', 'g01.q2b': '⁦1 N⁩', 'g01.q2c': '⁦2 N⁩',
    'g01.q2e': '⁦0.5 × 8 = 4 N⁩ لا يتسع. و⁦1 N⁩ يتسع (⁦8 N⁩) ويملأ أكثر من ⁦90%⁩. و⁦2 N⁩ يتسع لكنه يملأ أقل من النصف.',
    'g01.q3': 'لحساب الميل تختار نقطتين:',
    'g01.q3a': 'أول نقطة قياس وآخر نقطة', 'g01.q3b': 'على الخط الأفضل، ومتباعدتين', 'g01.q3c': 'على الخط، ومتجاورتين ليسهل الحساب',
    'g01.q3e': 'نقاط القياس فيها تشتتها، والخط متوسطها. والتباعد يقلّل أثر خطأ القراءة.',
    'g01.q4': 'ميل رسم السرعة v (m/s) مقابل الزمن t (s) وحدته:',
    'g01.q4a': '⁦m/s⁩', 'g01.q4b': '⁦m·s⁩', 'g01.q4c': '⁦m/s²⁩',
    'g01.q4e': 'وحدة الميل = وحدة y ÷ وحدة x = ⁦(m/s) ÷ s = m/s²⁩، وهي وحدة التسارع.',
    'g01.q5': 'النظرية ⁦T = 2π√(L/g)⁩. أي رسم يعطي خطًا مستقيمًا؟',
    'g01.q5a': 'T مقابل L', 'g01.q5b': 'T² مقابل L', 'g01.q5c': 'T مقابل L²',
    'g01.q5e': 'بتربيع الطرفين: ⁦T² = (4π²/g) L⁩، خط يمر بالأصل وميله ⁦4π²/g⁩.',
    'g01.q6': 'رسمت y مقابل t² لكرة تسقط، فخرج المقطع ⁦2.1 ± 0.3 cm⁩ بدل الصفر. أقرب تفسير:',
    'g01.q6a': 'خطأ عشوائي فقط، تجاهله', 'g01.q6b': 'خطأ منهجي، مثل قياس الارتفاع من نقطة غير صحيحة', 'g01.q6c': 'الجاذبية تتغير مع الارتفاع',
    'g01.q6e': 'المقطع أبعد عن الصفر بسبعة أضعاف عدم يقينه، فليس صدفة. الأرجح إزاحة ثابتة في القياس.',

    'g01.nextH': 'التالي',
    'g01.next': 'التجربة 01: القياس وعدم اليقين',
    'g01.nextLead': 'تقرأ الورنية والميكرومتر، وتكتب كل قياس بعدم يقينه.'
  });

  Object.assign(S.en, {
    'g01.title': 'Lesson 01: Graphs · Physics Lab',
    'g01.kicker': 'Physics 101 Lab · Lesson 01',
    'g01.h1': 'Graphs: from a table of numbers to a law',
    'g01.lead': 'How to draw your data so that others can read it, and how to get a physical value, with its uncertainty, from a straight line.',

    'g01.whyH': '1. Why draw a graph?',
    'g01.ideaH': 'The idea in plain words',
    'g01.idea': 'A table gives you numbers; a graph gives you an idea. Look at ten numbers in a table and you will not see the law. Plot them and you see at once: is it a straight line? Is there an odd point? Where does it cross the axis? In the lab, most results come from the <strong>slope</strong> of a straight line.',
    'g01.goals': '<p>By the end of this lesson you can:</p><ul><li>Choose the axes and a good scale.</li><li>Draw the best-fit line through the points.</li><li>Find the slope from two points on the line, with its unit.</li><li>Turn a curve into a straight line (linearization).</li><li>Read the meaning of the slope and the intercept, and tell when the intercept points to a mistake.</li></ul>',

    'g01.anaH': '2. Anatomy of a good graph',
    'g01.fig': 'Figure 1: the parts of a good graph',
    'g01.fTitle': 'Title: v versus t',
    'g01.fAxX': 'Time t (s)',
    'g01.fAxY': 'Speed v (m/s)',
    'g01.fScale': '1-2-5 scale',
    'g01.fBar': 'error bar',
    'g01.fLine': 'best-fit line',
    'g01.fTri': 'slope triangle',
    'g01.rules': '<ol><li>The <strong>independent variable</strong>, the one you control, goes on the horizontal x axis. The <strong>dependent variable</strong>, the one you measure as a result, goes on the vertical y axis.</li><li>Label each axis with the quantity, its symbol and its unit: “Time t (s)”.</li><li>Choose an easy <strong>scale</strong>: each large square = 1, 2 or 5 (or these times 10ⁿ). Avoid 3, 4 and 7.</li><li>Make the data fill more than half of each axis. The axis does not have to start at zero.</li><li>Draw clear points, with <strong>error bars</strong> when you know the uncertainty.</li><li>Do not join the dots. Draw <strong>one best-fit line</strong> between them, with roughly as many points on each side.</li><li>Give a title that says what against what: “v versus t”. The first is y, the second is x.</li></ol>',

    'g01.scH': '3. Try it: choose the scale',
    'g01.scHelp': 'Your values run from 0 to 37.4 cm, and the axis on your paper has 10 large squares. What should one large square be worth?',
    'g01.scPick': 'One large square =',
    'g01.scNo': 'Does not fit: 10 × {s} = {m} cm only, and your data reach 37.4 cm.',
    'g01.sc4': 'Fits and fills 94% of the axis, but it is tiring to read: where is 13.7 cm between 12 and 16? Scales of 3, 4 and 7 strain the eye and invite mistakes.',
    'g01.sc5': 'Best: it fits, fills 75% of the axis, and each small square (a tenth of a large one) is 0.5 cm, so every point is easy to place.',
    'g01.sc10': 'Fits, but the data fill only 37% of the axis, so most of the paper is wasted and details shrink.',
    'g01.scRule': '<strong>The 1-2-5 rule:</strong> choose the smallest of 1, 2 or 5 (×10ⁿ) that fits your data. The graph tool in this site’s labs follows this rule by itself.',
    'g01.scData': 'data',

    'g01.fitH': '4. Try it: draw the best line yourself',
    'g01.fitHelp': 'A cart rolls down a slope, and we measured its speed v at several times t. Drag the two blue points until the line runs “between” the points as well as it can. The number under the graph tells you how far your line is from the points.',
    'g01.fitAria': 'Graph of speed against time, with a line you move by dragging two points',
    'g01.fitChi': 'How far your line is from the points, \\( \\chi^2 \\):',
    'g01.fitMin': 'Smallest possible:',
    'g01.fitIn': 'Points whose error bar your line crosses:',
    'g01.fitSlope': 'Slope of your line from the two blue points:',
    'g01.fitShow': 'Show the best line (least squares)',
    'g01.fitHide': 'Hide the best line',
    'g01.fitReset': 'Reset the line',
    'g01.fitBest': 'Best line:',
    'g01.fitGood': 'Excellent: your line is very close to the best line.',
    'g01.fitAxX': 'Time t (s)',
    'g01.fitAxY': 'Speed v (m/s)',
    'g01.lsq': '<h3>How does the computer choose the “best” line? Least squares</h3><p>For each point we take its vertical distance from the line, the residual, divide it by the point’s uncertainty \\( \\sigma_i \\), square it and add them up:</p>\\[ \\chi^2 = \\sum_i \\left( \\frac{y_i - (m x_i + c)}{\\sigma_i} \\right)^2 \\]<p>The best line makes this sum as small as possible. If the line is good and the error bars are right, \\( \\chi^2 \\) is close to the number of points minus 2. A point with a short error bar “pulls” the line harder, just as you trust a more precise reading more.</p>',

    'g01.slH': '5. The slope from two points on the line',
    'g01.sl': '<p>Once the line is drawn, choose two points <strong>on the line itself</strong>, not data points, and <strong>far apart</strong> (more than half the line). Read their coordinates, then:</p>\\[ m = \\frac{\\Delta y}{\\Delta x} = \\frac{y_2 - y_1}{x_2 - x_1} \\]<ul><li><strong>Why on the line?</strong> Each data point has its own scatter; the line is the average of all of them.</li><li><strong>Why far apart?</strong> Your reading error on the paper (about half a small square) is fixed, so the larger \\( \\Delta x \\), the smaller its effect. Like measuring the thickness of one sheet: it is better to measure a hundred sheets and divide by a hundred.</li><li><strong>The slope has a unit:</strong> unit of y ÷ unit of x. For speed against time: (m/s) ÷ s = m/s², so the slope is the acceleration.</li></ul>',

    'g01.linH': '6. Try it: turn a curve into a straight line',
    'g01.linHelp': 'A ball falls from rest. Theory says \\( y = \\tfrac{1}{2} g t^2 \\). Plot the distance y against the time t and you get a curve. The eye cannot tell one curve from another, but it spots a straight line at once. Switch the horizontal axis and look:',
    'g01.linT': 'y versus t',
    'g01.linT2': 'y versus t²',
    'g01.linColT': 'Time t',
    'g01.linColT2': 't²',
    'g01.linColY': 'Distance y',
    'g01.linCurve': 'A curve that gets steeper: hard to read g from it.',
    'g01.linLine': 'A straight line through (almost) the origin! Its slope is \\( m = g/2 \\), so \\( g = 2m \\):',
    'g01.linTable': '<h3>The most common straightening tricks in Physics 101</h3>',
    'g01.ltLaw': 'Law', 'g01.ltPlot': 'Plot', 'g01.ltSlope': 'Slope', 'g01.ltInt': 'Intercept',
    'g01.vs': 'versus',

    'g01.intH': '7. What does the intercept tell you?',
    'g01.int': '<p>The intercept \\( c \\) is the value of y when \\( x = 0 \\). Sometimes it has a physical meaning: for \\( v \\) against \\( t \\) it is the starting speed.</p><p>If theory says the line goes through the origin and your intercept is much further from zero than its uncertainty, that is a sign of a <strong>systematic error</strong>: a ruler that starts at 1 cm, or a timer that starts late. Do not force the line through the origin to hide it. Draw it free first, then ask: why did it miss the origin? You will meet this question in the free-fall lab.</p>',

    'g01.quizH': '8. Test yourself',
    'g01.q1': 'Which variable goes on the horizontal x axis?',
    'g01.q1a': 'The one with larger values', 'g01.q1b': 'The independent variable, the one you control', 'g01.q1c': 'The one with the simpler unit',
    'g01.q1e': 'What you change (the height, mass or time you choose) goes on x; what you measure as a result goes on y.',
    'g01.q2': 'Your data run from 0 to 7.3 N, and the axis has 8 large squares. Best value for one square?',
    'g01.q2a': '0.5 N', 'g01.q2b': '1 N', 'g01.q2c': '2 N',
    'g01.q2e': '0.5 × 8 = 4 N does not fit. 1 N fits (8 N) and fills over 90%. 2 N fits but fills less than half.',
    'g01.q3': 'To find the slope you choose two points:',
    'g01.q3a': 'The first and last data points', 'g01.q3b': 'On the best-fit line, far apart', 'g01.q3c': 'On the line, close together so the sums are easy',
    'g01.q3e': 'Data points carry their own scatter; the line is their average. Distance between the points reduces the effect of reading errors.',
    'g01.q4': 'The slope of a graph of speed v (m/s) against time t (s) has the unit:',
    'g01.q4a': 'm/s', 'g01.q4b': 'm·s', 'g01.q4c': 'm/s²',
    'g01.q4e': 'Slope unit = unit of y ÷ unit of x = (m/s) ÷ s = m/s², the unit of acceleration.',
    'g01.q5': 'Theory: T = 2π√(L/g). Which plot gives a straight line?',
    'g01.q5a': 'T versus L', 'g01.q5b': 'T² versus L', 'g01.q5c': 'T versus L²',
    'g01.q5e': 'Square both sides: T² = (4π²/g) L, a line through the origin with slope 4π²/g.',
    'g01.q6': 'You plotted y against t² for a falling ball and the intercept came out 2.1 ± 0.3 cm instead of zero. The best explanation:',
    'g01.q6a': 'Random error only; ignore it', 'g01.q6b': 'A systematic error, such as measuring the height from the wrong point', 'g01.q6c': 'Gravity changes with height',
    'g01.q6e': 'The intercept is seven times its uncertainty away from zero, so it is not chance. Most likely a constant offset in the measurement.',

    'g01.nextH': 'Next',
    'g01.next': 'Lab 01: Measurement and uncertainty',
    'g01.nextLead': 'Read a vernier caliper and a micrometer, and write every measurement with its uncertainty.'
  });
})();
