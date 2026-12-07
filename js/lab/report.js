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
   D25 (hybrid report, 11 parts): instead of table/graph/calc/questions, a lab
   can list its report parts in order, each with its items:
     sections: [
       { title: 'lab.rAim',   items: [ { text: 'lab02.aim' } ] },
       { title: 'lab.rPred',  items: [ { ask: pred, pred: true } ] }, // PL.Ask; pred: say if written before measuring
       { title: 'lab.rTheory', items: [ { text: 'lab02.th1' } ] },    // LaTeX allowed
       { title: 'lab.rProc',  items: [ { list: ['lab02.s1', 'lab02.s2'] } ] },
       { title: 'lab.rData',  items: [ { table: t1, caption: 'lab02.t1' } ] },
       { title: 'lab.rAnalysis', items: [ { graph: g1, caption: '…' }, { hist: h1 }, { lines: fn } ] },
       { title: 'lab.rResult', items: [ { calc: calc } ] },
       { title: 'lab.rTest',  items: [ { quiz: quiz } ] }
     ]
   lines: fn returns [[label, value], …] (label already in words; null label = a sentence).
   practice(exportId) receives the ID typed at export, to compare with the start (D15).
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
      var qs = o.sections ? [] : (o.questions || []);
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
      var practice = o.practice ? !!o.practice(who.id.trim()) : false;
      // D15: the code ties the report to this ID and these numbers
      var fp = [];
      (o.sections || []).forEach(function (sec) {
        sec.items.forEach(function (it) {
          if (it.table) fp.push(JSON.stringify(it.table.snapshot().body));
          if (it.hist) fp.push(it.hist.data().join(','));
          if (it.graph && it.graph.result()) fp.push(it.graph.result().m.toPrecision(6));
        });
      });
      var code = PL.hash([o.labId, who.id.trim(), tableSnap ? JSON.stringify(tableSnap.body) : '', fit ? fit.m.toPrecision(6) : ''].concat(fp).join('|'));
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

      if (o.sections) o.sections.forEach(function (sec) {
        var box = section(sec.title);
        sec.items.forEach(function (it) { item(box, it); });
      });

      if (!o.sections && tableSnap && tableSnap.body.length) {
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

      if (!o.sections && o.graph) {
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
      if (!o.sections && o.calc) o.calc.summary().forEach(function (l) { res.push([null, l]); });
      if (!o.sections && o.extra) o.extra().forEach(function (l) { res.push([PL.t(l[0]), l[1]]); });
      if (res.length) lines(section('lab.rResults'), res);

      if (!o.sections && (o.questions || []).length) {
        var s4 = section('lab.rConclusion');
        o.questions.forEach(function (k, i) {
          var q = PL.el('p', 'pr-q'); q.innerHTML = (i + 1) + '. ' + PL.t(k); s4.appendChild(q);
          s4.appendChild(PL.el('p', 'pr-a', (ans[k] || '').trim() || '—'));
        });
      }

      if (!o.sections && o.quiz) lines(section('lab.rQuiz'), [[null, quizLine(o.quiz)]]);

      var foot = PL.el('footer', 'pr-foot');
      foot.appendChild(PL.el('p', null, PL.t('lab.rFoot')));
      foot.appendChild(PL.el('p', 'ltr', 'bandarfs.github.io/physics-lab · ' + code));
      P.appendChild(foot);

      document.body.appendChild(P);
      if (window.PL_math) window.PL_math.render(P);      // equations (D28)
      document.body.classList.add('pl-printing');
      var title = document.title;
      document.title = (o.labId + '_' + who.id.trim()).replace(/[^\w\-]+/g, '_');   // suggested PDF file name
      var done = function () { document.body.classList.remove('pl-printing'); document.title = title; window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      // let the graph picture load before the print window opens
      var imgs = [].slice.call(P.querySelectorAll('img')).filter(function (i) { return !i.complete; });
      var open = function () { setTimeout(function () { window.print(); }, 50); };
      var left = imgs.length;
      if (!left) open();
      imgs.forEach(function (i) { i.onload = i.onerror = function () { if (--left === 0) open(); }; });
    }

    function quizLine(quiz) {
      var sc = quiz.score();
      return PL.t('lab.qScore', { s: sc.right, n: sc.total }) + (sc.done < sc.total ? ' · ' + PL.t('lab.rQuizPart', { d: sc.done }) : '');
    }

    /* ---------- one item of a D25 report part ---------- */
    function item(box, it) {
      if (it.caption) box.appendChild(PL.el('h3', 'pr-cap', PL.t(it.caption)));
      if (it.text) { var p = PL.el('div', 'pr-text'); p.innerHTML = PL.t(it.text); box.appendChild(p); }   // our own strings
      if (it.list) {
        var ol = PL.el(it.ordered === false ? 'ul' : 'ol', 'pr-list');
        it.list.forEach(function (k) { var li = PL.el('li'); li.innerHTML = PL.t(k); ol.appendChild(li); });
        box.appendChild(ol);
      }
      if (it.table) {
        var snap = it.table.snapshot();
        if (!snap.body.length) { box.appendChild(PL.el('p', 'pr-a', PL.t('lab.rNoData'))); }
        else {
          var t = PL.el('table', 'pr-table'), tr = PL.el('tr');
          tr.appendChild(PL.el('th', null, '#'));
          snap.head.forEach(function (h) {
            var th = PL.el('th', null, h.label);
            if (h.unit) { th.appendChild(document.createElement('br')); th.appendChild(PL.el('span', 'ltr', '(' + h.unit + ')')); }
            tr.appendChild(th);
          });
          var thead = PL.el('thead'); thead.appendChild(tr); t.appendChild(thead);
          var tb = PL.el('tbody');
          snap.body.forEach(function (r, i) {
            var row = PL.el('tr'); row.appendChild(PL.el('td', null, String(i + 1)));
            r.forEach(function (v) { var td = PL.el('td'); td.appendChild(PL.el('span', 'ltr', v)); row.appendChild(td); });
            tb.appendChild(row);
          });
          t.appendChild(tb); box.appendChild(t);
        }
      }
      if (it.graph) {
        var img = PL.el('img', 'pr-graph'); img.src = it.graph.image(); img.alt = it.caption ? PL.t(it.caption) : PL.t('lab.rGraph');
        box.appendChild(img);
        var f = it.graph.result();
        if (f && it.fitLines !== false) {
          lines(box, [[PL.t('lab.gSlope'), 'm = ' + PL.fmtU(f.m, f.um) + (it.graph.slopeUnit ? ' ' + it.graph.slopeUnit : '')]]
            .concat(f.origin ? [] : [[PL.t('lab.gIntercept'), 'c = ' + PL.fmtU(f.c, f.uc)]])
            .concat([f.weighted ? [PL.t('lab.gChi'), 'χ²/dof = ' + PL.fmt(f.chi2r, 3)] : [PL.t('lab.gR2'), 'R² = ' + PL.fmt(f.r2, 4)]]));
        }
      }
      if (it.hist) {
        if (!it.hist.stats()) box.appendChild(PL.el('p', 'pr-a', PL.t('lab.rNoData')));
        else {
          var hi = PL.el('img', 'pr-graph pr-hist'); hi.src = it.hist.image(); hi.alt = PL.t('lab.hAria');
          box.appendChild(hi);
          var v = it.hist.verdict();
          lines(box, it.hist.lines().concat([[null, PL.t(v.key, { k: PL.iso(PL.fmt(v.k, 2)) })]]));
        }
      }
      if (it.lines) { var L = it.lines(); if (L.length) lines(box, L); }
      if (it.calc) { var cs = it.calc.summary(); if (cs.length) lines(box, cs.map(function (x) { return [null, x]; })); }
      if (it.ask) {
        it.ask.items().forEach(function (x) {
          var q = PL.el('p', 'pr-q'); q.innerHTML = x.q; box.appendChild(q);
          box.appendChild(PL.el('p', 'pr-a', x.a || '—'));
        });
        if (it.pred) box.appendChild(PL.el('p', 'pr-note', PL.t(it.ask.locked() ? 'lab.rPredLocked' : 'lab.rPredOpen')));
      }
      if (it.quiz) lines(box, [[null, quizLine(it.quiz)]]);
      if (it.note) box.appendChild(PL.el('p', 'pr-note', PL.t(it.note)));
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
