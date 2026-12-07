/* ============================================================
   Physics Lab: shared lab tools, part 4, the REPORT (PDF) (02.1, D11, D15)
   The report is made on the student's own device. Nothing is sent anywhere.
   How: we build a clean report page and open the browser's print window.
   The student picks "Save as PDF" (laptop) or Share → Save to Files (iPhone).
   The browser draws Arabic perfectly this way, with our own font,
   and it works offline. No PDF library is needed.

   How a lab uses it:
     PL.Report(document.getElementById('my-report'), {
       labId: 'lab03',
       title: 'lab03.title',                   // key in the strings files
       table: table, graph: graph, calc: calc, quiz: quiz,   // any of them (optional)
       questions: ['lab03.c1', 'lab03.c2'],    // guided conclusion questions (D11)
       practice: function () { return !startId; },          // D15: mark as "Practice"
       extra: function () { return [['lab03.kHalf', '2.55 ± 0.07 min']]; } // more result lines
     });
   Answers to the conclusion questions are kept in this browser only.
   Name and university ID are never saved: they are typed at export time.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  PL.Report = function (host, o) {
    var KEY = 'physicslab.report.' + o.labId;
    var ans = {};
    try { ans = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    var who = { name: '', id: '' };
    function save() { try { localStorage.setItem(KEY, JSON.stringify(ans)); } catch (e) {} }

    host.innerHTML = '';
    host.classList.add('pl-report-form');

    function render() {
      host.innerHTML = '';
      var qs = o.questions || [];
      if (qs.length) {
        host.appendChild(PL.el('h3', 'pl-h3', PL.t('lab.rConclusion')));
        host.appendChild(PL.el('p', 'pl-hint', PL.t('lab.rConclusionHelp')));
        qs.forEach(function (k, i) {
          var w = PL.el('label', 'pl-field pl-wide');
          var q = PL.el('span'); q.innerHTML = (i + 1) + '. ' + PL.t(k); w.appendChild(q);
          var ta = PL.el('textarea'); ta.rows = 3; ta.value = ans[k] || '';
          ta.addEventListener('input', function () { ans[k] = ta.value; save(); });
          w.appendChild(ta); host.appendChild(w);
        });
      }
      host.appendChild(PL.el('h3', 'pl-h3', PL.t('lab.rWho')));
      var row = PL.el('div', 'pl-fields');
      var nameF = input(PL.t('lab.rName'), who.name, function (v) { who.name = v; }, false);
      var idF = input(PL.t('lab.rId'), who.id, function (v) { who.id = v; }, true);
      row.appendChild(nameF); row.appendChild(idF);
      host.appendChild(row);
      host.appendChild(PL.el('p', 'pl-hint', PL.t('lab.rPrivacy')));
      var msg = PL.el('p', 'pl-hint pl-bad'); msg.setAttribute('aria-live', 'polite');
      var go = PL.el('button', 'btn btn-primary', PL.t('lab.rMake')); go.type = 'button';
      go.addEventListener('click', function () {
        if (!who.name.trim() || !who.id.trim()) {
          msg.textContent = PL.t('lab.rNeedWho');
          (who.name.trim() ? idF : nameF).querySelector('input').focus();
          return;
        }
        msg.textContent = '';
        make();
      });
      var act = PL.el('div', 'pl-tools'); act.appendChild(go);
      host.appendChild(act); host.appendChild(msg);
      host.appendChild(PL.el('p', 'pl-hint', PL.t('lab.rHow')));
    }
    function input(label, value, onInput, ltr) {
      var w = PL.el('label', 'pl-field');
      w.appendChild(PL.el('span', null, label));
      var i = PL.el('input'); i.type = 'text'; i.value = value; i.autocomplete = 'off';
      if (ltr) i.dir = 'ltr';
      i.addEventListener('input', function () { onInput(i.value); });
      w.appendChild(i); return w;
    }

    /* ---------- build the printable page ---------- */
    function make() {
      var old = document.getElementById('pl-print');
      if (old) old.remove();
      var P = PL.el('div', 'pl-print theme-light'); P.id = 'pl-print';
      P.dir = PL.lang() === 'ar' ? 'rtl' : 'ltr';

      var tableSnap = o.table ? o.table.snapshot() : null;
      var fit = o.graph ? o.graph.result() : null;
      var practice = o.practice ? !!o.practice() : false;
      // D15: the code ties the report to this ID and these numbers
      var code = PL.hash([o.labId, who.id.trim(), tableSnap ? JSON.stringify(tableSnap.body) : '', fit ? fit.m.toPrecision(6) : ''].join('|'));
      var now = new Date();
      var date = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());

      // Head
      var head = PL.el('header', 'pr-head');
      head.appendChild(PL.el('p', 'pr-brand', PL.t('common.brand')));
      head.appendChild(PL.el('h1', null, PL.t(o.title)));
      if (practice) head.appendChild(PL.el('p', 'pr-practice', PL.t('lab.rPractice')));
      var meta = PL.el('dl', 'pr-meta');
      [[PL.t('lab.rName'), who.name.trim(), false], [PL.t('lab.rId'), who.id.trim(), true],
       [PL.t('lab.rDate'), date, true], [PL.t('lab.rCode'), code, true]].forEach(function (m) {
        meta.appendChild(PL.el('dt', null, m[0]));
        var dd = PL.el('dd'); dd.appendChild(PL.el('span', m[2] ? 'ltr' : null, m[1])); meta.appendChild(dd);
      });
      head.appendChild(meta);
      P.appendChild(head);

      var n = 0;
      function section(titleKey) { n++; var s = PL.el('section', 'pr-sec'); s.appendChild(PL.el('h2', null, n + '. ' + PL.t(titleKey))); P.appendChild(s); return s; }

      if (tableSnap && tableSnap.body.length) {
        var s1 = section('lab.rData');
        var t = PL.el('table', 'pr-table'), tr = PL.el('tr');
        tr.appendChild(PL.el('th', null, '#'));
        tableSnap.head.forEach(function (h) {
          var th = PL.el('th', null, h.label);
          if (h.unit) { th.appendChild(document.createElement('br')); th.appendChild(PL.el('span', 'ltr', '(' + h.unit + ')')); }
          tr.appendChild(th);
        });
        var thead = PL.el('thead'); thead.appendChild(tr); t.appendChild(thead);
        var tb = PL.el('tbody');
        tableSnap.body.forEach(function (r, i) {
          var row = PL.el('tr'); row.appendChild(PL.el('td', null, String(i + 1)));
          r.forEach(function (v) { var td = PL.el('td'); td.appendChild(PL.el('span', 'ltr', v)); row.appendChild(td); });
          tb.appendChild(row);
        });
        t.appendChild(tb); s1.appendChild(t);
      }

      if (o.graph) {
        var s2 = section('lab.rGraph');
        var img = PL.el('img', 'pr-graph'); img.src = o.graph.image(); img.alt = PL.t('lab.rGraph');
        s2.appendChild(img);
        if (fit) {
          lines(s2, [[PL.t('lab.gSlope'), 'm = ' + PL.fmtU(fit.m, fit.um) + (o.graph.slopeUnit ? ' ' + o.graph.slopeUnit : '')]]
            .concat(fit.origin ? [] : [[PL.t('lab.gIntercept'), 'c = ' + PL.fmtU(fit.c, fit.uc)]])
            .concat([fit.weighted ? [PL.t('lab.gChi'), 'χ²/dof = ' + PL.fmt(fit.chi2r, 3)] : [PL.t('lab.gR2'), 'R² = ' + PL.fmt(fit.r2, 4)]]));
        }
      }

      var res = [];
      if (o.calc) o.calc.summary().forEach(function (l) { res.push([null, l]); });
      if (o.extra) o.extra().forEach(function (l) { res.push([PL.t(l[0]), l[1]]); });
      if (res.length) lines(section('lab.rResults'), res);

      if ((o.questions || []).length) {
        var s4 = section('lab.rConclusion');
        o.questions.forEach(function (k, i) {
          var q = PL.el('p', 'pr-q'); q.innerHTML = (i + 1) + '. ' + PL.t(k); s4.appendChild(q);
          s4.appendChild(PL.el('p', 'pr-a', (ans[k] || '').trim() || '—'));
        });
      }

      if (o.quiz) {
        var sc = o.quiz.score();
        lines(section('lab.rQuiz'), [[null, PL.t('lab.qScore', { s: sc.right, n: sc.total }) + (sc.done < sc.total ? ' · ' + PL.t('lab.rQuizPart', { d: sc.done }) : '')]]);
      }

      var foot = PL.el('footer', 'pr-foot');
      foot.appendChild(PL.el('p', null, PL.t('lab.rFoot')));
      foot.appendChild(PL.el('p', 'ltr', 'bandarfs.github.io/physics-lab · ' + code));
      P.appendChild(foot);

      document.body.appendChild(P);
      document.body.classList.add('pl-printing');
      var title = document.title;
      document.title = (o.labId + '_' + who.id.trim()).replace(/[^\w\-]+/g, '_');   // suggested PDF file name
      var done = function () { document.body.classList.remove('pl-printing'); document.title = title; window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      // let the graph picture load before the print window opens
      var imgEl = P.querySelector('img');
      var open = function () { setTimeout(function () { window.print(); }, 50); };
      if (imgEl && !imgEl.complete) imgEl.onload = open; else open();
    }

    function lines(sec, list) {
      var dl = PL.el('div', 'pr-lines');
      list.forEach(function (l) {
        var p = PL.el('p');
        if (l[0]) { p.appendChild(PL.el('span', 'pr-k', l[0] + ' ')); p.appendChild(PL.el('span', 'ltr', l[1])); }
        else p.appendChild(PL.el('span', null, l[1]));   // a sentence: may mix Arabic and numbers
        dl.appendChild(p);
      });
      sec.appendChild(dl);
    }
    function pad(x) { return x < 10 ? '0' + x : '' + x; }

    document.addEventListener('langchange', render);
    render();
    return { make: make };
  };
})();
