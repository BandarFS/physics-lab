/* ============================================================
   Physics Lab: the COUNTING ENGINE (05.3.1, D9)
   The physics of a Geiger–Müller (GM) counter, with no drawing.
   Used by nuclear labs 2, 3, 4 and 9. The picture and buttons are in
   counting-panel.js; the data table, graph and report are the shared
   tools in js/lab/.

   What it models:
     1. The plateau: counting efficiency against the high voltage V.
        No counts below the starting voltage, a steep rise, then a long,
        slightly sloping plateau, then continuous discharge.
     2. Dead time τ (non-paralyzable): after each count the tube is blind
        for τ, so the measured rate is m = n / (1 + nτ).
     3. Background: a few counts every few seconds with no source.
     4. Randomness: decays are a Poisson process. Counts are simulated
        event by event (exact), or with a normal approximation when there
        are too many events to simulate one by one.

   How a lab uses it:
     var gm = PL.Counting.GM(PL.Rand('lab02|' + seed), {
       sources: { S: [150, 260], A: [2200, 3200], B: [2200, 3200] }  // true rate ranges (s⁻¹)
     });
     var r = gm.measure({ V: 900, t: 30, src: ['S'] });
     // r = { N, t, V, src, events: [times for the animation], discharge }
   The same seed + the same setting + the same repeat number always give the
   same reading (D15), whatever order the student measures in.
   Values marked ⚠️ VERIFY are typical teaching-lab numbers that Dr. Bandar checks.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL = window.PL || {};

  function round(x, step) { return Math.round(x / step) * step; }

  PL.Counting = {
    GM: function (R, opts) {
      opts = opts || {};
      // ---------- this student's tube (hidden from the student) ----------
      var tube = {
        // A halogen-quenched end-window tube, like LND 712 (plateau 450–650 V, slope ≤ 6 %/100 V,
        // dead time ≥ 90 µs) and the tube in the KSU nuclear lab manual (scan 200–900 V, D30).
        Vk: round(R.range(380, 440), 10),   // knee: middle of the steep rise (V)   ⚠️ VERIFY
        w: R.range(9, 13),                  // width of the rise (V)
        slope: R.range(2, 6),               // plateau slope, % per 100 V            ⚠️ VERIFY (good tubes < 10 %/100 V)
        L: round(R.range(200, 260), 10),    // plateau length (V)
        tau: Math.round(R.range(90, 200)) * 1e-6,   // dead time (s)                ⚠️ VERIFY (LND 712: ≥ 90 µs)
        bg: R.range(0.30, 0.55)             // background at the plateau (s⁻¹)      ⚠️ VERIFY (≈ 20–35 counts per minute)
      };
      tube.Vb = tube.Vk + 40 + tube.L;      // end of plateau: continuous discharge begins
      var rates = {};
      var src = opts.sources || {};
      Object.keys(src).forEach(function (k) {
        var r = src[k];
        rates[k] = Array.isArray(r) ? Math.round(R.range(r[0], r[1])) : r;
      });
      var seen = {};                         // how many times each setting was measured

      // Fraction of particles that make a count, at voltage V
      function eff(V) {
        var rise = 1 / (1 + Math.exp(-(V - tube.Vk) / tube.w));
        var tilt = 1 + tube.slope / 100 * (V - tube.Vk - 40) / 100;
        return rise * Math.max(0.2, tilt);
      }
      // Spurious pulses past the plateau (continuous discharge)
      function spurious(V) { return V < tube.Vb - 80 ? 0 : 3 * Math.exp((V - tube.Vb) / 22); }

      // True rate n reaching the counter (before dead-time losses)
      function trueRate(V, list) {
        var s = tube.bg;
        (list || []).forEach(function (k) { s += rates[k] || 0; });
        return eff(V) * s + spurious(V);
      }

      function measure(o) {
        var V = +o.V, t = +o.t, list = (o.src || []).slice().sort();
        var key = [o.kind || 'n', V, t, list.join('+')].join('|');
        var k = seen[key] = (seen[key] || 0) + 1;
        var r = R.child(key + '|' + k);
        var n = trueRate(V, list), tau = tube.tau, N = 0, events = [];
        var KEEP = 4000;                     // event times kept for the animation
        if (n * t < 2e5) {
          // Event by event. Non-paralyzable: after a count the next one can only
          // come τ later, then waits a random (exponential) time.
          var at = r.exp(n);
          while (at <= t) {
            N++;
            if (events.length < KEEP) events.push(at);
            at += tau + r.exp(n);
          }
        } else {
          var m = n / (1 + n * tau), mean = m * t;
          var sd = Math.sqrt(mean) / (1 + n * tau);   // dead time makes the counts a little more regular
          N = Math.max(0, Math.round(mean + sd * r.gauss()));
          for (var i = 0; i < Math.min(N, KEEP); i++) events.push(r.next() * t);
          events.sort(function (a, b) { return a - b; });
        }
        return { N: N, t: t, V: V, src: list, events: events, discharge: V > tube.Vb + 40 };
      }

      return {
        measure: measure,
        // A reading that ignores order: used by repeat runs (k = 1, 2, 3 …)
        series: function (o, times) {
          var out = [];
          for (var i = 0; i < times; i++) out.push(measure(o).N);
          return out;
        },
        // For the lab page only, never shown as the answer:
        technician: function () { return { tau: tube.tau * 1e6, u: 5 }; },  // τ "measured with an oscilloscope" (µs)
        limits: function () { return { start: tube.Vk - 50, top: tube.Vk + 40, dischargeFrom: tube.Vb }; },   // top: where the plateau begins
        _tube: tube, _rates: rates            // for testing in the browser console
      };
    }
  };
})();
