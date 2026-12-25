/* ============================================================
   Physics Lab: shared lab tools, part 1, the DATA TABLE (02.1)
   One table for every experiment. Never copy it into a lab.

   How a lab uses it:
     var table = PL.Table(document.getElementById('my-table'), {
       id: 'lab02-plateau',              // also the name it is saved under on this device
       columns: [
         { key: 'V',  label: 'lab02.colV', unit: 'V', input: true },
         { key: 'N',  label: 'lab02.colN', input: true },
         { key: 'uN', label: 'lab02.colUN', compute: function (r) { return Math.sqrt(r.N); } }
       ],
       // { key: 'src', label: 'lab02.colSrc', text: true } is a column of words, not numbers
       // { key: 'tm', label: 'f02.colTm', input: true, check: function (r) { return mean; }, tol: function (w) { return 0.001; } }
       //   is a column the STUDENT works out (D39): the box turns green when right, red when wrong
       noAdd: true,                      // hide "add a row" (rows come from the apparatus)
       // a measured column with redo: true gets a ↻ «أعد هذا القياس» button in every filled cell.
       // It empties that cell (redoRow: true → removes the whole row), then calls onRedo(key, rowAsItWas).
       noDel: true,                      // hide the × column (× removes a whole row, press twice)
       rows: [],                         // starting rows (optional)
       minRows: 5,                       // empty rows shown so the student can type
       onChange: function (rows) { ... } // e.g. redraw the graph
     });
     table.addRow({ V: 400, N: 1520 });  // the simulation can add a reading
     table.rows()                        // [{V: 400, N: 1520, uN: 38.99}, ...]

   label is a key in the strings files, so the header follows ع / EN.
   Typed numbers may use Arabic digits or a comma: "١٫٥" = 1.5.
   Rows are saved only in this browser (localStorage), never sent anywhere.
   ============================================================ */
(function () {
  'use strict';
  var PL = window.PL;

  PL.Table = function (host, opts) {
    var cols = opts.columns, minRows = opts.minRows || 0;
    var KEY = opts.id ? 'physicslab.table.' + opts.id : null;
    var data = [];                // raw rows: { key: text the student typed or number }
    var confirmClear = false;

    function load() {
      if (KEY) try { var s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s)) return s; } catch (e) {}
      return null;
    }
    function save() { if (KEY) try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }

    data = load() || (opts.rows || []).map(function (r) { return Object.assign({}, r); });

    // One row with numbers only, computed columns filled in.
    function solve(raw) {
      var r = {};
      cols.forEach(function (c) { if (!c.compute) r[c.key] = c.text ? String(raw[c.key] === undefined ? '' : raw[c.key]) : PL.parse(raw[c.key]); });
      cols.forEach(function (c) {
        if (c.compute) { var v; try { v = c.compute(r); } catch (e) { v = NaN; } r[c.key] = PL.isNum(v) ? v : NaN; }
      });
      return r;
    }
    function isEmpty(raw) { return cols.every(function (c) { return c.compute || raw[c.key] === undefined || raw[c.key] === ''; }); }
    function rows() { return data.filter(function (r) { return !isEmpty(r); }).map(solve); }
    function changed() { save(); if (opts.onChange) opts.onChange(rows()); }

    var wrap = PL.el('div', 'pl-table-wrap');
    var tbl = PL.el('table', 'pl-table');
    var foot = PL.el('div', 'pl-tools');
    host.innerHTML = '';
    var hint = PL.el('p', 'pl-hint pl-redo-hint');
    host.appendChild(wrap); wrap.appendChild(tbl); host.appendChild(hint); host.appendChild(foot);

    function show(c, v) {
      if (c.text) return v === undefined || v === null ? '' : String(v);
      if (!PL.isNum(v)) return '';
      if (c.decimals !== undefined) return v.toFixed(c.decimals);
      return PL.fmt(v, c.sig || 4);
    }

    function render() {
      tbl.innerHTML = '';
      var head = PL.el('thead'), tr = PL.el('tr');
      tr.appendChild(PL.el('th', 'pl-num', '#'));
      cols.forEach(function (c) {
        var th = PL.el('th', c.compute ? 'is-calc' : null);
        th.appendChild(PL.el('span', null, PL.t(c.label)));
        if (c.unit) { th.appendChild(document.createElement('br')); th.appendChild(PL.el('span', 'ltr pl-unit', '(' + c.unit + ')')); }
        tr.appendChild(th);
      });
      if (!opts.noDel) tr.appendChild(PL.el('th', 'pl-del-h'));
      head.appendChild(tr); tbl.appendChild(head);

      var body = PL.el('tbody');
      while (data.length < minRows) data.push({});
      data.forEach(function (raw, ri) {
        var r = solve(raw), row = PL.el('tr');
        row.appendChild(PL.el('td', 'pl-num', String(ri + 1)));
        cols.forEach(function (c) {
          var td = PL.el('td');
          if (c.compute || !c.input) {
            td.className = 'is-calc';
            td.appendChild(PL.el('span', 'ltr', c.compute ? show(c, r[c.key]) : show(c, c.text ? raw[c.key] : PL.parse(raw[c.key]))));
            if (c.redo && raw[c.key] !== undefined && raw[c.key] !== '') td.appendChild(redoButton(ri, c, raw));
          } else {
            var inp = PL.el('input');
            inp.type = 'text'; inp.inputMode = c.text ? 'text' : 'decimal'; inp.dir = 'ltr'; inp.autocomplete = 'off';
            if (c.text) inp.dataset.text = '1';
            inp.value = raw[c.key] === undefined ? '' : raw[c.key];
            inp.setAttribute('aria-label', PL.t(c.label) + ' ' + (ri + 1));
            mark(inp); if (c.check) judge(inp, c, raw);
            inp.addEventListener('input', function () {
              raw[c.key] = inp.value; mark(inp);
              refreshCalc(row, raw);
              Array.prototype.forEach.call(row.querySelectorAll('input[data-check]'), function (x) { judge(x, cols[+x.dataset.check], raw); });
              changed();
            });
            if (c.check) inp.dataset.check = String(cols.indexOf(c));
            inp.addEventListener('keydown', function (e) {
              if (e.key === 'Enter') { e.preventDefault(); moveDown(ri, c.key); }
            });
            td.appendChild(inp);
          }
          row.appendChild(td);
        });
        if (opts.noDel) { body.appendChild(row); return; }
        var del = PL.el('td', 'pl-del'), b = PL.el('button', null, '×');
        b.type = 'button'; b.setAttribute('aria-label', PL.t('lab.tDelRow', { n: ri + 1 }));
        twice(b, '×', 'lab.tDelSure', function () { data.splice(ri, 1); render(); changed(); });
        del.appendChild(b); row.appendChild(del);
        body.appendChild(row);
      });
      tbl.appendChild(body);
      hint.textContent = PL.t('lab.redoHint');
      hint.hidden = !tbl.querySelector('.pl-redo');
      renderTools();
    }

    // Press twice, so a slip of the finger loses nothing
    function twice(b, sign, ask, act) {
      var sure = false, t = 0;
      b.addEventListener('click', function () {
        if (!sure) {
          sure = true; b.textContent = PL.t(ask); b.classList.add('is-sure');
          b.scrollIntoView({ block: 'nearest', inline: 'nearest' });   // on a phone the word can fall outside the table
          t = setTimeout(function () { sure = false; b.textContent = sign; b.classList.remove('is-sure'); }, 4000); return;
        }
        clearTimeout(t); act();
      });
    }
    // ↻ beside one reading
    function redoButton(ri, c, raw) {
      var b = PL.el('button', 'pl-redo', '↻'); b.type = 'button';
      b.setAttribute('aria-label', PL.t('lab.redoOne') + ' ' + (ri + 1) + ' · ' + PL.t(c.label));
      twice(b, '↻', 'lab.redoOneSure', function () {
        var was = Object.assign({}, raw);
        if (opts.redoRow) data.splice(ri, 1); else raw[c.key] = '';
        render(); changed();
        if (opts.onRedo) opts.onRedo(c.key, was);
      });
      return b;
    }

    function mark(inp) {
      var bad = !inp.dataset.text && inp.value.trim() !== '' && !PL.isNum(PL.parse(inp.value));
      inp.classList.toggle('is-bad', bad);
      inp.setAttribute('aria-invalid', bad ? 'true' : 'false');
    }
    // A box the student works out: right (green) or wrong (red)
    function judge(inp, c, raw) {
      var v = PL.parse(inp.value), w = c.check(solve(raw)), st = null;
      if (inp.value.trim() !== '' && PL.isNum(w)) st = PL.isNum(v) && Math.abs(v - w) <= c.tol(w);
      inp.classList.toggle('is-ok', st === true);
      inp.classList.toggle('is-wrong', st === false);
      return st;
    }
    function allChecked() {
      var list = data.filter(function (r) { return !isEmpty(r); });
      return list.length > 0 && list.every(function (raw) {
        return cols.every(function (c) {
          if (!c.check) return true;
          var w = c.check(solve(raw)), v = PL.parse(raw[c.key]);
          return PL.isNum(w) && PL.isNum(v) && Math.abs(v - w) <= c.tol(w);
        });
      });
    }
    function refreshCalc(row, raw) {
      var r = solve(raw), tds = row.children;
      cols.forEach(function (c, ci) {
        if (c.compute) tds[ci + 1].firstChild.textContent = show(c, r[c.key]);
      });
    }
    function moveDown(ri, key) {
      if (ri + 1 >= data.length) { data.push({}); render(); }
      var ci = 0; cols.forEach(function (c, i) { if (c.key === key) ci = i; });
      var next = tbl.tBodies[0].rows[ri + 1];
      var inp = next && next.cells[ci + 1].querySelector('input');
      if (inp) inp.focus();
    }

    function renderTools() {
      foot.innerHTML = '';
      var add = PL.el('button', 'btn btn-ghost pl-btn', PL.t('lab.tAdd'));
      add.type = 'button';
      add.addEventListener('click', function () { data.push({}); render(); });
      var clr = PL.el('button', 'btn btn-ghost pl-btn', '↻ ' + PL.t(confirmClear ? 'lab.tClearSure' : 'lab.tClear'));
      clr.type = 'button';
      clr.addEventListener('click', function () {
        if (!confirmClear) { confirmClear = true; renderTools(); setTimeout(function () { confirmClear = false; renderTools(); }, 4000); return; }
        confirmClear = false; data = []; render(); changed();
      });
      var csv = PL.el('button', 'btn btn-ghost pl-btn', PL.t('lab.tCsv'));
      csv.type = 'button';
      csv.addEventListener('click', downloadCSV);
      if (!opts.noAdd) foot.appendChild(add);
      foot.appendChild(clr); foot.appendChild(csv);
    }

    function toCSV() {
      var lines = [cols.map(function (c) { return '"' + PL.t(c.label).replace(/"/g, '""') + (c.unit ? ' (' + c.unit + ')' : '') + '"'; }).join(',')];
      rows().forEach(function (r) { lines.push(cols.map(function (c) { return c.text ? '"' + String(r[c.key]).replace(/"/g, '""') + '"' : PL.isNum(r[c.key]) ? r[c.key] : ''; }).join(',')); });
      return lines.join('\r\n');
    }
    function downloadCSV() {
      // ﻿ tells Excel the file is UTF-8, so Arabic headers show correctly
      var blob = new Blob(['﻿' + toCSV()], { type: 'text/csv;charset=utf-8' });
      var a = PL.el('a'); a.href = URL.createObjectURL(blob); a.download = (opts.id || 'data') + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    }

    document.addEventListener('langchange', render);
    render();

    return {
      rows: rows,
      columns: cols,
      allChecked: allChecked,
      raw: function () { return data.filter(function (r) { return !isEmpty(r); }).map(function (r) { return Object.assign({}, r); }); },
      addRow: function (obj) {
        // fill the first empty row, or add a new one
        var i = data.findIndex(isEmpty);
        var raw = {}; Object.keys(obj).forEach(function (k) { raw[k] = PL.isNum(obj[k]) ? String(+obj[k].toPrecision(10)) : obj[k]; });
        if (i < 0) data.push(raw); else data[i] = raw;
        render(); changed();
      },
      setRows: function (list) { data = list.map(function (r) { return Object.assign({}, r); }); render(); changed(); },
      clear: function () { data = []; render(); changed(); },
      toCSV: toCSV,
      // A copy of the table for the report: header words + shown numbers
      snapshot: function () {
        return {
          head: cols.map(function (c) { return { label: PL.t(c.label), unit: c.unit || '' }; }),
          body: rows().map(function (r) { return cols.map(function (c) { return show(c, r[c.key]); }); })
        };
      }
    };
  };
})();
