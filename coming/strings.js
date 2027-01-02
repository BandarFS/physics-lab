/* Words of the course pages that are still being assembled (D82), Arabic and English.
   Keys: cm.<course>.<name>. "labs" is a list: [name, what the student learns, true if it is a lesson]. */
(function () {
  var S = window.STRINGS = window.STRINGS || { ar: {}, en: {} };
  Object.assign(S.ar, {
    'cm.state': 'قيد التركيب',
    'cm.early': 'وصلت مبكرًا! هذه تجارب المعمل القادمة.',
    'cm.idle': 'الأجزاء الزرقاء تعمل.',

    'cm.fluids-heat.title': 'الموائع والحرارة · مختبر الفيزياء',
    'cm.fluids-heat.h1': 'الموائع والحرارة',
    'cm.fluids-heat.aria': 'ميزان نابضي فوق كأس فارغة، والماء في خزان يحمله ونش',
    'cm.fluids-heat.dev': 'الجسم المعلّق', 'cm.fluids-heat.part': 'الماء',
    'cm.fluids-heat.on': 'نزل الجسم ولم تتغير القراءة، لأن الكأس فارغة.',
    'cm.fluids-heat.in': 'وصل الماء. أنزل الجسم الآن.',
    'cm.fluids-heat.both': 'نقصت القراءة من \u20665.00 N\u2069 إلى \u20663.15 N\u2069، والفرق هو قوة الطفو.',
    'cm.fluids-heat.labs': [
      ['مبدأ أرخميدس', 'تجد قوة الطفو من نقص قراءة الميزان عندما يُغمر الجسم في الماء.'],
      ['الحرارة النوعية', 'تجد الحرارة النوعية لفلز من اتزانه الحراري مع الماء.'],
      ['الغاز المثالي', 'تجد الصفر المطلق بتمديد رسم الضغط مقابل درجة الحرارة.']],

    'cm.optics.title': 'البصريات · مختبر الفيزياء',
    'cm.optics.h1': 'البصريات',
    'cm.optics.aria': 'مصدر ضوء وشاشة، والعدسة يحملها ونش',
    'cm.optics.a': 'الشاشة', 'cm.optics.dev': 'مصدر الضوء', 'cm.optics.part': 'العدسة',
    'cm.optics.on': 'وصلت الأشعة متوازية كما خرجت، لأن العدسة لم تُركّب بعد.',
    'cm.optics.in': 'رُكّبت العدسة. شغّل الضوء الآن.',
    'cm.optics.both': 'اجتمعت الأشعة في نقطة واحدة، هي بؤرة العدسة.',
    'cm.optics.labs': [
      ['العدسات', 'تجد البعد البؤري لعدسة من بُعد الجسم وبُعد الصورة.'],
      ['الشق المزدوج ومحزوز الحيود', 'تجد الطول الموجي للّيزر من نمط التداخل.'],
      ['الاستقطاب', 'ترى كيف تتغير شدة الضوء مع زاوية المستقطب.'],
      ['مقياس مايكلسون', 'تجد الطول الموجي من عدّ أهداب التداخل عند تحريك المرآة.']],

    'cm.modern.title': 'الفيزياء الحديثة · مختبر الفيزياء',
    'cm.modern.h1': 'الفيزياء الحديثة',
    'cm.modern.aria': 'مصباح هيدروجين وشق وشاشة، ومحزوز الحيود يحمله ونش',
    'cm.modern.a': 'شق', 'cm.modern.b': 'الشاشة', 'cm.modern.dev': 'مصباح الهيدروجين', 'cm.modern.part': 'محزوز الحيود',
    'cm.modern.on': 'وصل الضوء خطًا واحدًا مختلط الألوان، لأن محزوز الحيود لم يُركّب بعد.',
    'cm.modern.in': 'رُكّب محزوز الحيود. شغّل المصباح الآن.',
    'cm.modern.both': 'انفصلت الألوان، وهذه خطوط طيف الهيدروجين.',
    'cm.modern.labs': [
      ['تجربة ميليكان', 'تكتشف أن الشحنة تأتي بمضاعفات مقدار واحد، وتجد قيمته.'],
      ['التأثير الكهروضوئي', 'تجد ثابت بلانك من رسم جهد الإيقاف مقابل التردد.'],
      ['إشعاع الجسم الأسود', 'ترى كيف يتغير طيف الجسم الساخن مع درجة حرارته.'],
      ['حيود الإلكترونات', 'تتحقق من علاقة دي بروي من أقطار حلقات الحيود.'],
      ['طيف الهيدروجين', 'تجد ثابت رايدبرغ من الأطوال الموجية لخطوط بالمر.'],
      ['تجربة فرانك-هيرتز', 'تجد طاقة إثارة الذرة من الهبوط المتكرر في التيار.'],
      ['فجوة أشباه الموصلات', 'تجد فجوة الطاقة من تغيّر المقاومة مع درجة الحرارة.']]
  });
  Object.assign(S.en, {
    'cm.state': 'Under assembly',
    'cm.early': 'You are early! These are the labs to come.',
    'cm.idle': 'The blue parts work.',

    'cm.fluids-heat.title': 'Fluids and Heat · Physics Lab',
    'cm.fluids-heat.h1': 'Fluids and Heat',
    'cm.fluids-heat.aria': 'A spring scale over an empty beaker; a crane is holding the water tank',
    'cm.fluids-heat.dev': 'Hanging block', 'cm.fluids-heat.part': 'Water',
    'cm.fluids-heat.on': 'The block went down and the reading did not change: the beaker is empty.',
    'cm.fluids-heat.in': 'The water has arrived. Now lower the block.',
    'cm.fluids-heat.both': 'The reading fell from 5.00 N to 3.15 N. The difference is the buoyant force.',
    'cm.fluids-heat.labs': [
      ['Archimedes’ principle', 'Find the buoyant force from the drop in the scale reading when a body is in water.'],
      ['Specific heat', 'Find the specific heat of a metal from its thermal equilibrium with water.'],
      ['Ideal gas', 'Find absolute zero by extending a graph of pressure against temperature.']],

    'cm.optics.title': 'Optics · Physics Lab',
    'cm.optics.h1': 'Optics',
    'cm.optics.aria': 'A light source and a screen; a crane is holding the lens',
    'cm.optics.a': 'Screen', 'cm.optics.dev': 'Light source', 'cm.optics.part': 'Lens',
    'cm.optics.on': 'The rays arrived as parallel as they left: the lens is not in place yet.',
    'cm.optics.in': 'The lens is in place. Now switch on the light.',
    'cm.optics.both': 'The rays meet at one point: the focus of the lens.',
    'cm.optics.labs': [
      ['Lenses', 'Find the focal length of a lens from the object and image distances.'],
      ['Double slit and grating', 'Find the wavelength of a laser from its interference pattern.'],
      ['Polarization', 'See how the light intensity changes with the angle of the polarizer.'],
      ['Michelson interferometer', 'Find a wavelength by counting fringes as a mirror moves.']],

    'cm.modern.title': 'Modern Physics · Physics Lab',
    'cm.modern.h1': 'Modern Physics',
    'cm.modern.aria': 'A hydrogen lamp, a slit and a screen; a crane is holding the diffraction grating',
    'cm.modern.a': 'Slit', 'cm.modern.b': 'Screen', 'cm.modern.dev': 'Hydrogen lamp', 'cm.modern.part': 'Grating',
    'cm.modern.on': 'The light arrived as one line of mixed colours: the grating is not in place yet.',
    'cm.modern.in': 'The grating is in place. Now switch on the lamp.',
    'cm.modern.both': 'The colours are apart: these are the spectral lines of hydrogen.',
    'cm.modern.labs': [
      ['Millikan experiment', 'Discover that charge comes in multiples of one amount, and find it.'],
      ['Photoelectric effect', 'Find Planck’s constant from a graph of stopping voltage against frequency.'],
      ['Blackbody radiation', 'See how the spectrum of a hot body changes with its temperature.'],
      ['Electron diffraction', 'Check the de Broglie relation from the diameters of the diffraction rings.'],
      ['Hydrogen spectrum', 'Find the Rydberg constant from the wavelengths of the Balmer lines.'],
      ['Franck–Hertz experiment', 'Find the excitation energy of an atom from the repeated drops in the current.'],
      ['Semiconductor band gap', 'Find the energy gap from how the resistance changes with temperature.']]
  });
})();
