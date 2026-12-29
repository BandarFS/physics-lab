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
   The scientific-report template (D60), used by physics101/lab-02. More items:
       { label: 'f02.wAim', text: 'f02.goal' }     a paragraph that starts with a bold word; text may be a function
       { block: 'f02.w31', marks: 1, items: [ … ] } a titled part with a box for the marks, kept on one page
       { fig: function () { return '<svg …>'; }, below: 'f02.fig1' }   a drawing, caption under it
       { graph: g1, below: 'f02.fig2' }            caption under the graph
       { hist: h1, stats: false }                  the histogram without its lines of statistics
       { two: [ [items], [items] ] }               two columns
       { list: ['f02.m1', 'f02.m2'] }              numbered steps; a function that returns the sentences also works
       { question: 'f02.fallQ' }                   a question we ask, in bold black (the answer after it is blue)
       { head: 'lab.rTheoryH' }                    a small heading inside a section
     The student's own work looks like a pen on paper: dark blue, handwriting font.
     Neighbouring eq / sol / key items share one box, never split over two pages.
       { eq: function () { return ['g = 2m = …']; } }   lines of LaTeX
       { sol: function () { return [               a solution with its steps:
           { say: 'f02.rLaw' },                    a sentence
           { note: 'f02.h2', tex: '…' },           an equation, what we did to it beside it in red
           { tex: 't = … =', fin: '0.43\\ \\mathrm{s}' } ]; } }   fin: the answer, framed
       { key: function () { return 'g = …'; }, note: '…' }   the main result, framed
       Colours in tex, one meaning each: PL.Report.add(s) red = what we add to BOTH sides,
       PL.Report.cut(s) = a letter of the equation, struck out, PL.Report.cutAdd(s) = an
       added letter, struck out, PL.Report.SO = the red arrow. Everything else stays blue.
       { lines: fn, ink: true }                    values the student worked out, in two columns
       { ask: cer, only: [0, 1] }                  some of the written answers
       when: function () { return …; }             on any item: leave it out unless this is true
     A section may have marks: 2, and advanced: true (printed only when the
     report was made with { advanced: true }, the button inside the advanced part).
     o.marks: 10 adds the total box and lines for the supervisor's notes.
     o.make: 'key' gives the button another label. o.sub: a smaller line under the title.
     o.practice(null) must say if the lab was STARTED without an ID (PL.Identity does).
   PAGES: we cut the report into sheets ourselves (sheets() below), because browsers
   disagree on margins, and Safari cannot repeat a footer. So every sheet has the
   same margins, the site line and the page number at its foot, in every browser.
   lines: fn returns [[label, value], …] (label already in words; null label = a sentence).
   practice(exportId) receives the ID typed at export, to compare with the start (D15).
   Answers to the conclusion questions are kept in this browser only.
   Name and university ID are never saved: they are typed at export time.
   Two reports of one lab (without / with the advanced part) share them.
   o.code: true prints the check code of D15. Hidden until the checker page exists (D46, D60).
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  var INK = '#173a94', RED = '#c8232c';      // same as --ink and --op in css/site.css, part 13
  // Safari (and every browser on iPhone and iPad) adds its own paper margins
  var WEBKIT = /AppleWebKit/.test(navigator.userAgent) && !/Chrome\/|Chromium\//.test(navigator.userAgent);
  var WHO = {};      // name, section and ID typed on this page, by lab: in memory only

  PL.Report = function (host, o) {
    var KEY = 'physicslab.report.' + o.labId;
    var ans = {};
    try { ans = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    var who = WHO[o.labId] = WHO[o.labId] || { name: '', sec: '', id: '' };
    function save() { try { localStorage.setItem(KEY, JSON.stringify(ans)); } catch (e) {} }

    host.innerHTML = '';
    host.classList.add('pl-report-form');
    var warnNow = function () {};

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
      var secF = input(PL.t('lab.rSec'), who.sec, function (v) { who.sec = v; }, true);
      var idF = input(PL.t('lab.rId'), who.id, function (v) { who.id = v; }, true);
      row.appendChild(nameF); row.appendChild(secF); row.appendChild(idF);
      host.appendChild(row);
      [nameF, idF].forEach(function (f, i) { f.querySelector('input').setAttribute('data-who', o.labId + (i ? '-id' : '-name')); });
      host.appendChild(PL.el('p', 'pl-hint', PL.t('lab.rPrivacy')));
      if (o.practice) {                                    // say it BEFORE the report is made, not on it
        var warn = PL.el('p', 'pl-redo-note'); warn.setAttribute('role', 'status'); host.appendChild(warn);
        warnNow = function () {
          var none = o.practice(null), other = !none && who.id.trim() && o.practice(who.id.trim());
          warn.hidden = !(none || other);
          warn.textContent = none ? PL.t('lab.rWarnNoId') : other ? PL.t('lab.rWarnOther') : '';
        };
        warnNow();
      }
      var msg = PL.el('p', 'pl-hint pl-bad'); msg.setAttribute('aria-live', 'polite');
      var go = PL.el('button', 'btn btn-primary', PL.t(o.make || 'lab.rMake')); go.type = 'button';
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
      i.addEventListener('input', function () {
        onInput(i.value); document.dispatchEvent(new CustomEvent('pl-who'));
        document.querySelectorAll('[data-who="' + i.getAttribute('data-who') + '"]').forEach(function (x) { if (x !== i) x.value = i.value; });
      });
      w.appendChild(i); return w;
    }

    /* ---------- build the printable page ---------- */
    function make() {
      var old = document.getElementById('pl-print');
      if (old) old.remove();
      var P = PL.el('div', 'pl-print theme-light'); P.id = 'pl-print';
      P.dir = PL.lang() === 'ar' ? 'rtl' : 'ltr';
      if (WEBKIT) P.classList.add('is-webkit');
      var body = PL.el('div');                             // everything first, cut into sheets at the end
      P.appendChild(body);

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
      var top = PL.el('div', 'pr-top'), name = PL.el('div');
      name.appendChild(PL.el('p', 'pr-brand', PL.t(o.brand || 'common.brand')));
      name.appendChild(PL.el('h1', null, PL.t(o.title)));
      if (o.sub) name.appendChild(PL.el('p', 'pr-sub', PL.t(o.sub)));
      top.appendChild(name);
      if (o.marks) {
        var tot = PL.el('div', 'pr-total');
        tot.appendChild(PL.el('span', null, PL.t('lab.rMark'))); tot.appendChild(PL.el('b', 'ltr', '/ ' + o.marks));
        top.appendChild(tot);
      }
      head.appendChild(top);
      if (practice) head.appendChild(PL.el('p', 'pr-practice', PL.t('lab.rPractice')));
      var meta = PL.el('dl', 'pr-meta');
      [[PL.t('lab.rName'), who.name.trim(), false], [PL.t('lab.rSec'), who.sec.trim() || '........', true], [PL.t('lab.rId'), who.id.trim(), true],
       [PL.t('lab.rDate'), date, true]].concat(o.code ? [[PL.t('lab.rCode'), code, true]] : []).forEach(function (m) {
        var one = PL.el('div'); one.appendChild(PL.el('dt', null, m[0]));
        var dd = PL.el('dd'); dd.appendChild(PL.el('span', m[2] ? 'ltr' : null, m[1])); one.appendChild(dd); meta.appendChild(one);
      });
      head.appendChild(meta);
      body.appendChild(head);

      var n = 0;
      function section(titleKey, marks) {
        n++; var s = PL.el('section', 'pr-sec');
        s.appendChild(titled('h2', n + '. ' + PL.t(titleKey), marks));
        body.appendChild(s); return s;
      }

      if (o.sections) o.sections.forEach(function (sec) {
        if (sec.advanced && !o.advanced) return;
        var box = section(sec.title, sec.marks);
        if (sec.items.some(function (it) { return it.block; })) box.classList.add('pr-long');
        sec.items.forEach(function (it) { item(box, it); });
      });

      if (!o.sections && tableSnap && tableSnap.body.length) {
        var s1 = section('lab.rData');
        var t = PL.el('table', 'pr-table'), tr = PL.el('tr');
        tr.appendChild(PL.el('th', null, '#'));
        tableSnap.head.forEach(function (h) {
          var th = PL.el('th', null, h.label); if (h.html) th.innerHTML = h.html;   // html: a lab's own symbols
          if (h.unit) { th.appendChild(document.createTextNode(' ')); th.appendChild(PL.el('span', 'ltr', '(' + h.unit + ')')); }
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
            .concat(fit.origin ? [] : [[PL.t('lab.gIntercept'), 'b = ' + PL.fmtU(fit.c, fit.uc)]])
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
          var q = PL.el('p', 'pr-ask'); q.innerHTML = (i + 1) + '. ' + PL.t(k); s4.appendChild(q);
          s4.appendChild(PL.el('p', 'pr-a', (ans[k] || '').trim() || '—'));
        });
      }

      if (!o.sections && o.quiz) lines(section('lab.rQuiz'), [[null, quizLine(o.quiz)]]);

      if (o.marks) {
        var notes = PL.el('section', 'pr-sec pr-notes');
        notes.appendChild(PL.el('h3', 'pr-cap', PL.t('lab.rNotes'))); notes.appendChild(PL.el('p')); notes.appendChild(PL.el('p'));
        body.appendChild(notes);
      }

      function foot(i, n) {
        var f = PL.el('div', 'pr-foot'), site = PL.el('span', null, PL.t('common.brand') + ' · ');
        site.appendChild(PL.el('span', 'ltr', 'bandarfs.github.io/physics-lab' + (o.code ? ' · ' + code : '')));
        f.appendChild(site);
        f.appendChild(PL.el('span', null, PL.t('lab.rCopy')));
        f.appendChild(PL.el('span', null, PL.t('lab.rPage', { a: i, b: n })));
        return f;
      }
      var size = PL.el('style');                           // only while the report is on the page
      size.textContent = '@page { size: A4; margin: 0; }';
      P.appendChild(size);

      // A value and its unit (ρ = 19.32 g/cm³) stay on one line
      var tw = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
      while (tw.nextNode()) tw.currentNode.nodeValue = tw.currentNode.nodeValue.replace(/\u2066[^\u2069]{1,30}\u2069/g, function (v) { return v.replace(/ /g, '\u00a0'); });
      document.body.appendChild(P);
      if (window.PL_math) window.PL_math.render(P);      // equations (D28)
      document.body.classList.add('pl-printing');
      var title = document.title;
      document.title = (o.labId + '_' + who.id.trim()).replace(/[^\w\-]+/g, '_');   // suggested PDF file name
      var done = function () { document.body.classList.remove('pl-printing'); document.title = title; window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      // The pictures and the fonts must be here before we measure the sheets and open the print window
      var opened = false;
      var open = function () {
        if (opened) return; opened = true;
        P.classList.add('is-measuring'); sheets(P, body, foot); P.classList.remove('is-measuring');
        setTimeout(function () { window.print(); }, 50);
      };
      var wait = [].slice.call(P.querySelectorAll('img')).filter(function (i) { return !i.complete; })
        .map(function (i) { return new Promise(function (ok) { i.onload = i.onerror = ok; }); });
      Promise.all(wait.concat(fonts())).then(open, open);
      setTimeout(open, 4000);                              // never leave the student without a report
    }
    // Ask for the handwriting font early: the report is hidden, so the browser would fetch it too late
    function fonts() {
      if (!document.fonts || !document.fonts.load) return [];
      return [['400', 'PL Hand', 'ع0'], ['400', 'IBM Plex Sans Arabic', 'ع0'], ['600', 'IBM Plex Sans Arabic', 'ع0'], ['700', 'IBM Plex Sans Arabic', 'ع0'],
        ['400', 'KaTeX_Main', '0'], ['italic 400', 'KaTeX_Math', 'x']].map(function (f) {
        return document.fonts.load(f[0] + ' 14px "' + f[1] + '"', f[2]).catch(function () {});
      });
    }

    /* ---------- cut the report into A4 sheets ----------
       Put the parts on a sheet one by one. A part that does not fit opens a new sheet.
       A section stays whole, unless it has titled blocks (pr-long): then its blocks stay whole. */
    function sheets(P, from, foot) {
      var H = 0, sheet = null, all = [];
      function open() {
        var s = PL.el('div', 'pr-sheet'); sheet = PL.el('div', 'pr-body');
        s.appendChild(sheet); P.appendChild(s); all.push(s);
        H = parseFloat(getComputedStyle(sheet).height);    // the room on one sheet (css: .pr-body)
        sheet.style.height = 'auto';
      }
      function over() { return sheet.offsetHeight > H + 1; }
      function put(el, into) {
        into.appendChild(el);
        if (!over()) return true;
        into.removeChild(el); return false;
      }
      open();
      [].slice.call(from.children).forEach(function (sec) {
        var parts = [].slice.call(sec.children);
        if (put(sec, sheet)) return;
        var long = sec.classList.contains('pr-long');
        if (!long) {
          if (sheet.children.length) open();
          if (put(sec, sheet)) return;                     // else: longer than a whole sheet, cut between its lines
        }
        var box = sec.cloneNode(false), title = parts[0];
        parts.forEach(function (p) { sec.removeChild(p); });
        sheet.appendChild(box);
        parts.forEach(function (p, i) {
          if (p === title) { box.appendChild(p); return; }
          if (put(p, box)) return;
          var alone = i === 1 && !(sheet.children.length === 1);
          if (alone) box.removeChild(title);               // a title never stays alone at the foot of a sheet
          if (!box.children.length) sheet.removeChild(box);
          if (sheet.children.length) open();
          box = sec.cloneNode(false); sheet.appendChild(box);
          if (alone) box.appendChild(title);
          box.appendChild(p);                              // a part longer than a sheet simply runs on
        });
      });
      P.removeChild(from);
      all.forEach(function (s, i) {
        var b = s.firstChild;
        if (b.offsetHeight > H + 1) s.classList.add('is-tall'); else b.style.height = '';
        s.appendChild(foot(i + 1, all.length));
      });
    }

    function quizLine(quiz) {
      var sc = quiz.score();
      return PL.t('lab.qScore', { s: sc.right, n: sc.total }) + (sc.done < sc.total ? ' · ' + PL.t('lab.rQuizPart', { d: sc.done }) : '');
    }

    // A heading, with an empty box for the marks at the other end
    function titled(tag, text, marks) {
      var h = PL.el(tag, marks ? 'pr-marked' : null);
      h.appendChild(PL.el('span', null, text));
      if (marks) { var m = PL.el('span', 'pr-mark ltr'); m.appendChild(PL.el('i')); m.appendChild(document.createTextNode(' / ' + marks)); h.appendChild(m); }
      return h;
    }

    /* ---------- one item of a D25 report part ---------- */
    function item(box, it) {
      if (it.when && !it.when()) return;
      if (it.block) {
        var b = PL.el('div', 'pr-block');
        b.appendChild(titled('h3', PL.t(it.block), it.marks));
        it.items.forEach(function (x) { item(b, x); });
        box.appendChild(b); return;
      }
      if (it.two) {
        var tw = PL.el('div', 'pr-two');
        it.two.forEach(function (list) { var c = PL.el('div'); list.forEach(function (x) { item(c, x); }); tw.appendChild(c); });
        box.appendChild(tw); return;
      }
      if (it.caption) box.appendChild(PL.el('h3', 'pr-cap', PL.t(it.caption)));
      if (it.text) {                                       // our own strings
        var p = PL.el('div', 'pr-text');
        p.innerHTML = (it.label ? '<b>' + PL.t(it.label) + '</b> ' : '') + (typeof it.text === 'function' ? it.text() : PL.t(it.text));
        box.appendChild(p);
      }
      if (it.question) { var qu = PL.el('p', 'pr-ask'); qu.innerHTML = typeof it.question === 'function' ? it.question() : PL.t(it.question); box.appendChild(qu); }
      if (it.head) box.appendChild(PL.el('p', 'pr-h', PL.t(it.head)));
      if (it.eqn) {                                        // a numbered equation of the theory, on its own line
        var en = PL.el('div', 'pr-eqn'); en.appendChild(PL.el('div', null, '\\(\\displaystyle ' + it.eqn + '\\)')); if (it.n) en.appendChild(PL.el('span', 'ltr', '(' + it.n + ')')); box.appendChild(en);
      }
      if (it.eq) it.eq().forEach(function (tex) { solve(box, { tex: tex }); });
      if (it.sol) it.sol().forEach(function (l) { solve(box, l); });
      if (it.key) solve(box, { fin: it.key() });
      if (it.fig) { var fg = PL.el('div', 'pr-fig'); fg.innerHTML = it.fig(); box.appendChild(fg); }
      if (it.list) {
        var ol = PL.el(it.ordered === false ? 'ul' : 'ol', 'pr-list');
        (typeof it.list === 'function' ? it.list() : it.list.map(function (k) { return PL.t(k); }))
          .forEach(function (s) { var li = PL.el('li'); li.innerHTML = s; ol.appendChild(li); });
        box.appendChild(ol);
      }
      if (it.table) {
        var snap = it.table.snapshot();
        if (!snap.body.length) { box.appendChild(PL.el('p', 'pr-a', PL.t('lab.rNoData'))); }
        else {
          var t = PL.el('table', 'pr-table'), tr = PL.el('tr');
          tr.appendChild(PL.el('th', null, '#'));
          snap.head.forEach(function (h) {
            var th = PL.el('th', null, h.label); if (h.html) th.innerHTML = h.html;   // html: a lab's own symbols
            if (h.unit) { th.appendChild(document.createTextNode(' ')); th.appendChild(PL.el('span', 'ltr', '(' + h.unit + ')')); }
            tr.appendChild(th);
          });
          var thead = PL.el('thead'); thead.appendChild(tr); t.appendChild(thead);
          var tb = PL.el('tbody');
          snap.body.forEach(function (r, i) {
            var row = PL.el('tr'); row.appendChild(PL.el('td', null, String(i + 1)));
            r.forEach(function (v) { var td = PL.el('td'), sp = PL.el('span', 'ltr', v && v.html ? '' : v); if (v && v.html) sp.innerHTML = v.html; td.appendChild(sp); row.appendChild(td); });
            tb.appendChild(row);
          });
          t.appendChild(tb); box.appendChild(t);
        }
      }
      if (it.graph) {
        var img = PL.el('img', 'pr-graph'); img.src = it.graph.image(); img.alt = PL.t(it.caption || it.below || 'lab.rGraph');
        box.appendChild(img);
        var f = it.graph.result();
        if (f && it.fitLines !== false) {
          lines(box, [[PL.t('lab.gSlope'), 'm = ' + PL.fmtU(f.m, f.um) + (it.graph.slopeUnit ? ' ' + it.graph.slopeUnit : '')]]
            .concat(f.origin ? [] : [[PL.t('lab.gIntercept'), 'b = ' + PL.fmtU(f.c, f.uc)]])
            .concat([f.weighted ? [PL.t('lab.gChi'), 'χ²/dof = ' + PL.fmt(f.chi2r, 3)] : [PL.t('lab.gR2'), 'R² = ' + PL.fmt(f.r2, 4)]]));
        }
      }
      if (it.hist) {
        if (!it.hist.stats()) box.appendChild(PL.el('p', 'pr-a', PL.t('lab.rNoData')));
        else {
          var hi = PL.el('img', 'pr-graph pr-hist'); hi.src = it.hist.image(); hi.alt = PL.t('lab.hAria');
          box.appendChild(hi);
          if (it.stats !== false) {
            var v = it.hist.verdict();
            lines(box, it.hist.lines().concat([[null, PL.t(v.key, { k: PL.iso(PL.fmt(v.k, 2)) })]]));
          }
        }
      }
      if (it.lines) { var L = it.lines(); if (L.length) lines(box, L, it.ink); }
      if (it.calc) { var cs = it.calc.summary(); if (cs.length) lines(box, cs.map(function (x) { return [null, x]; })); }
      if (it.ask) {
        it.ask.items().forEach(function (x, i) {
          if (it.only && it.only.indexOf(i) < 0) return;
          var q = PL.el('p', 'pr-ask'); q.innerHTML = x.q; box.appendChild(q);
          box.appendChild(PL.el('p', 'pr-a', x.a || '—'));
        });
        if (it.pred) box.appendChild(PL.el('p', 'pr-note', PL.t(it.ask.locked() ? 'lab.rPredLocked' : 'lab.rPredOpen')));
      }
      if (it.quiz) lines(box, [[null, quizLine(it.quiz)]]);
      if (it.below) { var cp = PL.el('p', 'pr-below'); cp.innerHTML = PL.t(it.below); box.appendChild(cp); }
      if (it.note) box.appendChild(PL.el('p', 'pr-note', PL.t(it.note)));
    }

    // One line of a solution. Neighbouring lines share one box.
    function solve(box, l) {
      var s = box.lastElementChild;
      if (!s || !s.classList.contains('pr-sol')) { s = PL.el('div', 'pr-sol'); box.appendChild(s); }
      if (l.say) { var w = PL.el('p'); w.innerHTML = typeof l.say === 'function' ? l.say() : PL.t(l.say); s.appendChild(w); }
      if (!l.tex && !l.fin) return;
      var row = PL.el('div', 'pr-row' + (l.note ? ' has-note' : '')), q = PL.el('span', 'pr-q');
      if (l.note) row.appendChild(PL.el('span', 'pr-n', PL.t(l.note)));
      if (l.tex) q.appendChild(PL.el('span', null, '\\(' + l.tex + '\\)'));
      if (l.fin) q.appendChild(PL.el('span', 'pr-fin', '\\(' + l.fin + '\\)'));
      row.appendChild(q); s.appendChild(row);
    }

    function lines(sec, list, ink) {
      var dl = PL.el('div', 'pr-lines' + (ink ? ' is-ink' : ''));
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
    ['pl-who', 'pl-identity'].forEach(function (e) { document.addEventListener(e, function () { warnNow(); }); });
    render();
    return { make: make };
  };
  PL.Report.add = function (s) { return '\\textcolor{' + RED + '}{' + s + '}'; };
  PL.Report.cutAdd = function (s) { return PL.Report.add('\\cancel{' + s + '}'); };
  PL.Report.cut = function (s) { return PL.Report.add('\\cancel{\\textcolor{' + INK + '}{' + s + '}}'); };
  PL.Report.SO = PL.Report.add('\\;\\Rightarrow\\;');
})();
