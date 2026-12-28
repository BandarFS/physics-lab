/* ============================================================
   03.1.02 Physics 101, Lab 02: the well (question 6).
   A stone is let go, a stopwatch runs in real time and stops when the
   stone meets the water. Each student gets their own time from the seed.
   Air resistance and the travel time of the sound are left out.

     var well = PL.Well(host, { id: 'saved-name', onDone: fn });
     well.setTime(1.84)   this student's fall time, in seconds
     well.time()          the time on the stopwatch, or NaN before the first drop
     well.reset()         a new student: the stone is back in the hand
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;
  var TOP = 26, WATER = 232;            // drawing: where the stone starts and where the water is

  var audio = null;
  function wake() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.resume) audio.resume(); } catch (e) { /* no sound: fine */ } }
  // A stone meets water: a short slap, then the "bloop" of the air it pulls under. A trapped bubble rings
  // like a small bell (Minnaert: f is about 3.3 / radius in m) and its note RISES as it closes; a note that
  // falls sounds like a drum. Then a few small drops, and the echo of the brick shaft. Returns the samples.
  function water(sr) {
    var len = Math.floor(sr * 1.5), d = new Float32Array(len), i, low = 0, soft = 0, peak = 0;
    function bubble(at, f, rise, tau, amp) {
      var a = Math.floor(at * sr), n = Math.min(len - a, Math.floor(tau * 7 * sr)), ph = 0;
      for (var k = 0; k < n; k++) {
        var t = k / sr;
        ph += 2 * Math.PI * f * (1 + rise * Math.min(1, t / (tau * 3))) / sr;
        d[a + k] += amp * Math.min(1, t / .002) * Math.exp(-t / tau) * Math.sin(ph);
      }
    }
    for (i = 0; i < len; i++) {                                        // slap and spray: noise without its low part
      var t = i / sr, w = Math.random() * 2 - 1;
      low += .12 * (w - low); soft += .3 * (w - low - soft);
      d[i] = soft * (1.5 * Math.exp(-t / .012) + .45 * Math.min(1, t / .04) * Math.exp(-t / .11));
    }
    bubble(.045, 330, .9, .06, .9);                                    // the large bubble, about 1 cm
    bubble(.17, 520, .7, .04, .4);
    for (i = 0; i < 16; i++) {                                         // small drops, fewer and fewer
      var u = Math.random();
      bubble(.12 + .75 * u * u, 800 + 1700 * Math.random(), .4, .008 + .016 * Math.random(), .05 + .13 * Math.random());
    }
    [[.029, .42], [.041, .36], [.053, .3]].forEach(function (e) {      // the shaft: echoes that get duller
      var n = Math.floor(e[0] * sr), out = new Float32Array(len), lp = 0;
      for (var k = n; k < len; k++) { lp += .35 * (d[k - n] + out[k - n] - lp); out[k] = e[1] * lp; }
      for (k = 0; k < len; k++) d[k] += .5 * out[k];
    });
    for (i = 0; i < len; i++) peak = Math.max(peak, Math.abs(d[i]));
    for (i = 0; i < len; i++) d[i] *= .6 / peak * Math.min(1, (len - i) / (.1 * sr));
    return d;
  }
  function splash() {
    if (!audio) return;
    try {
      var d = water(audio.sampleRate), buf = audio.createBuffer(1, d.length, audio.sampleRate), s = audio.createBufferSource();
      buf.getChannelData(0).set(d); s.buffer = buf; s.connect(audio.destination); s.start();
    } catch (e) { /* no sound: fine */ }
  }

  PL.Well = function (host, o) {
    var KEY = 'physicslab.well.' + o.id, T = NaN, done = false, busy = false, sound = true, raf = 0;
    try { done = localStorage.getItem(KEY) === '1'; } catch (e) {}
    function save() { try { if (done) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {} }
    var stone, clock, ring, go;

    function build() {
      host.innerHTML = '';
      host.classList.add('well');
      var pic = PL.el('div', 'well-pic');
      pic.innerHTML = '<svg viewBox="0 0 330 262" role="img" aria-label="' + PL.t('f02.wellAria') + '">' +
        '<defs><pattern id="wellBrick" width="26" height="16" patternUnits="userSpaceOnUse"><rect width="26" height="16" fill="#6b6459"/><path d="M0 .5H26M0 8.5H26M7 0V8M20 8V16" stroke="#3f3a33" stroke-width="1.4"/></pattern></defs>' +
        '<rect x="20" y="50" width="190" height="204" fill="#3a3026"/><rect x="20" y="46" width="190" height="6" fill="#5f7a3c"/>' +
        '<rect x="66" y="26" width="98" height="226" fill="url(#wellBrick)"/><rect x="80" y="26" width="70" height="226" fill="#151b26"/>' +
        '<circle data-stone cx="115" r="9" fill="#cfc8ba"/>' +
        '<rect x="80" y="' + WATER + '" width="70" height="20" fill="#2f7fa6"/><path d="M80 ' + WATER + 'q9-4 17.5 0t17.5 0 17.5 0 17.5 0" fill="none" stroke="#8fd6ee" stroke-width="1.5"/>' +
        '<g data-ring fill="none" stroke="#cdeefa" stroke-width="2" opacity="0"><path d="M100 226l-7-15M115 224v-19M130 226l7-15"/></g>' +
        '<rect x="60" y="20" width="110" height="9" rx="3" fill="#8a8274"/><rect x="82" y="19" width="66" height="11" fill="#151b26"/>' +
        '<path d="M46 ' + TOP + 'V' + WATER + 'M41 ' + TOP + 'h10M41 ' + WATER + 'h10" stroke="#58c4dd" stroke-width="1.5"/><text x="33" y="136" fill="#58c4dd" font-size="17" text-anchor="middle">?</text>' +
        '<rect x="258" y="64" width="16" height="12" rx="3" fill="#c9ced8"/><circle cx="266" cy="120" r="46" fill="#c9ced8"/><circle cx="266" cy="120" r="39" fill="#10151d"/>' +
        '<text data-clock x="266" y="127" fill="#ffd866" font-size="19" font-weight="700" text-anchor="middle" direction="ltr"></text></svg>';
      stone = pic.querySelector('[data-stone]'); clock = pic.querySelector('[data-clock]'); ring = pic.querySelector('[data-ring]');
      host.appendChild(pic);
      var bar = PL.el('div', 'pl-tools well-bar');
      go = PL.el('button', 'btn btn-primary', PL.t(done ? 'f02.wellAgain' : 'f02.wellGo')); go.type = 'button'; go.disabled = busy;
      go.addEventListener('click', drop);
      var snd = PL.el('button', 'pl-chip cnt-sound', PL.t(sound ? 'cnt.soundOn' : 'cnt.soundOff')); snd.type = 'button';
      snd.setAttribute('aria-pressed', sound ? 'true' : 'false');
      snd.addEventListener('click', function () { sound = !sound; snd.textContent = PL.t(sound ? 'cnt.soundOn' : 'cnt.soundOff'); snd.setAttribute('aria-pressed', sound ? 'true' : 'false'); });
      bar.appendChild(go); bar.appendChild(snd); host.appendChild(bar);
      if (!busy) show(done ? T : 0);
    }
    function show(t) {
      var k = PL.isNum(T) ? Math.min(1, t / T) : 0;
      stone.setAttribute('cy', TOP + (WATER + 8 - TOP) * k * k);      // y grows with t²
      clock.textContent = (PL.isNum(t) ? t : 0).toFixed(2) + ' s';
      stone.setAttribute('opacity', k === 1 ? 0 : 1);
      ring.setAttribute('opacity', k === 1 ? 1 : 0);
    }
    function drop() {
      if (busy || !PL.isNum(T)) return;
      busy = true; go.disabled = true;
      if (sound) wake();
      var t0 = performance.now(), dur = T;
      (function step(now) {
        var t = Math.max(0, (now - t0) / 1000);
        if (dur !== T) { busy = false; build(); return; }              // the student changed on the way down
        if (t < T) { show(t); raf = requestAnimationFrame(step); return; }
        busy = false; done = true; save(); show(T);
        if (sound) splash();
        go.disabled = false; go.textContent = PL.t('f02.wellAgain');
        if (o.onDone) o.onDone();
      })(t0);
    }
    document.addEventListener('langchange', build);
    build();
    return {
      setTime: function (t) { T = t; if (!busy) show(done ? T : 0); },
      time: function () { return done ? T : NaN; },
      reset: function () { cancelAnimationFrame(raf); busy = false; done = false; save(); build(); }
    };
  };
})();
