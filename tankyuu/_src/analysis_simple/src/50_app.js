/* =========================================================================
   統計分析ツール（2026-12-20 作り直し）
   ・データの表（A 列・B 列）は 3 つの分析で共通。列の名前は書きかえられる。
   ・① ばらつき：ヒストグラム（柱はすきまなく）＋代表値　② くらべる：箱ひげ図＋Welch の t 検定　③ 関係：散布図＋相関係数＋回帰直線
   ・図はすべて自前の canvas（TK.plot）。Excel の読み書きは SheetJS（vendor）。
   ========================================================================= */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var S = TK.stat, N = TK.nice;
  var SAMPLES = {
    study: { a: '学習時間（時間/週）', b: 'テスト得点（点）', mode: '3',
      A: [7,10,9,5,2,2,4,4,7,5,11,11,12,11,2,1,8,9,6,10,4,6,10,11,11,6,8,7,2,5,9,7,7,7,9,4,2,10,11,10],
      B: [72,73,74,64,84,53,51,61,68,62,74,55,84,80,52,56,73,79,68,83,66,62,78,83,85,37,77,94,53,62,74,74,94,69,73,65,61,80,83,70] },
    club: { a: '部活あり（点）', b: '部活なし（点）', mode: '2',
      A: [72,65,58,80,69,74,61,55,77,68,63,70,59,83,66,71,62,75,57,67],
      B: [60,52,67,58,49,63,71,55,62,47,66,59,54,68,61,50,64,57,73,56] },
    'class': { a: '1 組（点）', b: '2 組（点）', mode: '2',
      A: [62,58,71,65,55,68,60,74,63,57,66,70,59,64,61,69,56,67,72,60],
      B: [67,62,60,72,65,69,57,74,63,68,61,70,66,64,59,73,65,71,62,68] },
    sprint: { a: '練習時間（時間/週）', b: '100m 走の記録（秒）', mode: '3',
      A: [1,6,4,4,10,6,4,2,7,3,5,9,11,11,7,6,5,9,7,1,1,2,2,9,10,1,12,8,5,8,5,1,9,1,9,4,7,6,4,7],
      B: [17.52,16.15,16.95,13.72,15.25,15.76,16.5,16.9,15.44,16.62,15.67,14.97,14.51,16.18,16.25,15.46,16.24,16.27,15.55,16.69,17.21,17.34,16.55,15.71,14.24,16.29,14.75,14.52,16.13,15.3,16.1,17.4,15.02,16.56,14.1,16.22,15.3,15.35,13.29,15.98] }
  };
  var HINT = {
    '1': '<b>① ばらつき</b>：1 列だけでも分析できます。A・B の 2 列があれば、同じ目もりで並べてくらべます。',
    '2': '<b>② くらべる</b>：A 列と B 列に、2 つのグループの値を入れます。人数がちがっても、行がそろっていなくてもかまいません。',
    '3': '<b>③ 関係</b>：同じ行に、同じ人・物の 2 つの値を入れます。片方しかない行は使いません。'
  };
  var rows = [];                    /* [['7','72'], …] 文字のまま持つ */
  var mode = '1', binAuto = true, axisAB = true, lastG = null, colPick = 'auto';

  /* ---------- データの表 ---------- */
  function numOf(s) { s = String(s == null ? '' : s).trim().replace(/[０-９．－]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/,/g, '');
    if (s === '') return null; var v = Number(s); return isFinite(v) ? v : NaN; }
  function colVals(k) { var out = []; rows.forEach(function (r) { var v = numOf(r[k]); if (v != null && !isNaN(v)) out.push(v); }); return out; }
  function colRaw(k) { return rows.map(function (r) { var v = numOf(r[k]); return (v == null || isNaN(v)) ? null : v; }); }
  function nameA() { return $('nameA').value.trim() || 'A'; }
  function nameB() { return $('nameB').value.trim() || 'B'; }
  function ensureRows(n) { while (rows.length < n) rows.push(['', '']); }
  function renderTable() {
    var tb = $('rows'), h = '';
    rows.forEach(function (r, i) {
      h += '<tr><td class="no">' + (i + 1) + '</td>' + [0, 1].map(function (k) {
        var v = r[k], bad = numOf(v) !== null && isNaN(numOf(v));
        return '<td data-r="' + i + '" data-c="' + k + '"><input inputmode="decimal" size="4" aria-label="' + (i + 1) + ' 行目の ' + (k ? 'B' : 'A') + '" value="' + TK.esc(v) + '"' + (bad ? ' class="bad"' : '') + '></td>';
      }).join('') + '</tr>';
    });
    tb.innerHTML = h;
  }
  function cellInput(r, c) { var td = document.querySelector('#rows td[data-r="' + r + '"][data-c="' + c + '"]'); return td ? td.querySelector('input') : null; }
  var timer = null;
  function changed() { clearTimeout(timer); timer = setTimeout(draw, 120); }
  $('rows').addEventListener('input', function (e) {
    var td = e.target.closest('td'); if (!td) return; var r = +td.dataset.r, c = +td.dataset.c;
    rows[r][c] = e.target.value; var v = numOf(e.target.value); e.target.classList.toggle('bad', v !== null && isNaN(v)); changed();
  });
  $('rows').addEventListener('keydown', function (e) {
    var td = e.target.closest('td'); if (!td) return; var r = +td.dataset.r, c = +td.dataset.c;
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); var nr = r + (e.shiftKey ? -1 : 1); if (nr >= rows.length) { ensureRows(nr + 1); renderTable(); } var nx = cellInput(Math.max(0, nr), c); if (nx) nx.focus(); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && selected.length > 1) { e.preventDefault(); selected.forEach(function (p) { rows[p[0]][p[1]] = ''; }); clearSel(); renderTable(); changed(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { var nr2 = r + (e.key === 'ArrowDown' ? 1 : -1), nx2 = cellInput(nr2, c); if (nx2) { e.preventDefault(); nx2.focus(); } }
  });
  /* 貼りつけ：表計算ソフトのセル範囲（タブ区切り）や CSV。1 行目が文字なら列の名前 */
  $('rows').addEventListener('paste', function (e) {
    var td = e.target.closest('td'); if (!td) return;
    var txt = (e.clipboardData || window.clipboardData).getData('text'); if (!txt || !/[\t\n,]/.test(txt.trim())) return;
    e.preventDefault(); pasteGrid(parseText(txt), +td.dataset.r, +td.dataset.c);
  });
  function parseText(txt) {
    var lines = txt.replace(/\r/g, '').split('\n'); while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
    var sep = /\t/.test(txt) ? '\t' : ',';
    return lines.map(function (l) { return l.split(sep).map(function (s) { return s.trim().replace(/^"|"$/g, ''); }); });
  }
  function pasteGrid(g, r0, c0) {
    if (!g.length) return;
    if (r0 === 0 && g[0].some(function (s) { return s !== '' && isNaN(numOf(s)); }) && g[0].every(function (s) { return s === '' || isNaN(numOf(s)) || numOf(s) === null; })) {
      var hdr = g.shift(); if (c0 === 0) { if (hdr[0]) $('nameA').value = hdr[0]; if (hdr[1]) $('nameB').value = hdr[1]; } else if (hdr[0]) $('nameB').value = hdr[0];
    }
    if (r0 === 0) rows = [];                 /* いちばん上のマスに貼ったときは、表を入れかえる */
    ensureRows(r0 + g.length + 1);
    g.forEach(function (line, i) { for (var j = 0; j < line.length && c0 + j < 2; j++) rows[r0 + i][c0 + j] = line[j]; });
    colPick = 'auto'; renderTable(); changed(); TK.toast(g.length + ' 行を貼りつけました');
  }
  /* ドラッグで選んで Delete */
  var selected = [], dragging = false, anchor = null;
  function clearSel() { selected = []; [].forEach.call(document.querySelectorAll('#rows td.selcell'), function (t) { t.classList.remove('selcell'); }); }
  function selectTo(td) {
    clearSel(); var r1 = Math.min(anchor[0], +td.dataset.r), r2 = Math.max(anchor[0], +td.dataset.r), c1 = Math.min(anchor[1], +td.dataset.c), c2 = Math.max(anchor[1], +td.dataset.c);
    for (var r = r1; r <= r2; r++) for (var c = c1; c <= c2; c++) { selected.push([r, c]); var t = document.querySelector('#rows td[data-r="' + r + '"][data-c="' + c + '"]'); if (t) t.classList.add('selcell'); }
  }
  $('rows').addEventListener('mousedown', function (e) { var td = e.target.closest('td[data-r]'); if (!td) return; clearSel(); dragging = true; anchor = [+td.dataset.r, +td.dataset.c]; });
  $('rows').addEventListener('mouseover', function (e) { if (!dragging) return; var td = e.target.closest('td[data-r]'); if (td && (+td.dataset.r !== anchor[0] || +td.dataset.c !== anchor[1])) { selectTo(td); e.preventDefault(); } });
  document.addEventListener('mouseup', function () { dragging = false; });
  $('nameA').addEventListener('input', changed); $('nameB').addEventListener('input', changed);
  $('addRows').addEventListener('click', function () { ensureRows(rows.length + 10); renderTable(); });
  var clearArmed = 0;
  $('clearAll').addEventListener('click', function (e) {          /* 2 回押したら消す（まちがえて消さないように） */
    if (Date.now() - clearArmed > 3000) { clearArmed = Date.now(); e.currentTarget.textContent = 'もう一度押すと消えます'; var b = e.currentTarget; setTimeout(function () { b.textContent = 'すべて消す'; }, 3000); return; }
    rows = []; ensureRows(20); $('nameA').value = 'A'; $('nameB').value = 'B'; $('sample').value = ''; renderTable(); draw(); e.currentTarget.textContent = 'すべて消す'; clearArmed = 0; TK.toast('表を空にしました');
  });
  $('sample').addEventListener('change', function () { var s = SAMPLES[this.value]; if (!s) return; loadSample(s); TK.toast('見本のデータを入れました'); });
  function loadSample(s) {
    rows = []; var n = Math.max(s.A.length, s.B.length); for (var i = 0; i < n; i++) rows.push([s.A[i] != null ? String(s.A[i]) : '', s.B[i] != null ? String(s.B[i]) : '']);
    ensureRows(n + 2); $('nameA').value = s.a; $('nameB').value = s.b; colPick = 'auto'; renderTable(); draw();
  }
  /* ファイル：CSV はそのまま、Excel は SheetJS で 1 枚目のシート */
  $('file').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return; var self = this;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var grid;
        if (/\.(xlsx|xls)$/i.test(f.name)) { var wb = XLSX.read(new Uint8Array(rd.result), { type: 'array' }); grid = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false }).map(function (r) { return r.map(function (v) { return v == null ? '' : String(v); }); }); }
        else grid = parseText(new TextDecoder(/shift_jis|sjis/i.test(f.type) ? 'shift_jis' : 'utf-8').decode(rd.result));
        grid = pickColumns(grid); rows = []; ensureRows(1); $('nameA').value = 'A'; $('nameB').value = 'B'; pasteGrid(grid, 0, 0); $('sample').value = '';
      } catch (err) { TK.toast('読みこめませんでした（' + (err && err.message || err) + '）'); }
      self.value = '';
    };
    rd.readAsArrayBuffer(f);
  });
  function pickColumns(g) {                 /* 数の入った列を左から 2 つ取り出す */
    if (!g.length) return g; var w = Math.max.apply(null, g.map(function (r) { return r.length; })), cols = [];
    for (var c = 0; c < w && cols.length < 2; c++) { var cnt = 0; g.forEach(function (r) { var v = numOf(r[c]); if (v != null && !isNaN(v)) cnt++; }); if (cnt >= 2) cols.push(c); }
    if (!cols.length) return g; return g.map(function (r) { return cols.map(function (c) { return r[c] == null ? '' : r[c]; }); });
  }

  /* ---------- 共通の小さな部品 ---------- */
  function f1(v, d) { return N.fmt(v, d == null ? dig() : d); }
  function dig() { var all = colVals(0).concat(colVals(1)), d = 0; all.forEach(function (v) { var s = String(v), i = s.indexOf('.'); if (i >= 0) d = Math.max(d, s.length - i - 1); }); return Math.min(3, d + 1); }
  function metric(label, val, unit) { return '<div class="metric"><small>' + label + '</small><strong>' + val + (unit ? '<span class="u">' + unit + '</span>' : '') + '</strong></div>'; }
  function fig(id, h, label) { return '<div class="fig" style="height:' + h + 'px"><canvas id="' + id + '" role="img" aria-label="' + TK.esc(label) + '"></canvas></div>'; }

  /* ---------- ① ばらつき ---------- */
  function drawHist() {
    var cA = [colVals(0), nameA(), TK.COLORS[0]], cB = [colVals(1), nameB(), TK.COLORS[1]];
    var pick = colPick === 'auto' ? autoPick() : colPick;
    var cols = (pick === 'a' ? [cA] : pick === 'b' ? [cB] : [cA, cB]).filter(function (c) { return c[0].length; });
    [].forEach.call(document.querySelectorAll('#colSeg button'), function (x) { x.setAttribute('aria-pressed', String(x.dataset.k === pick));
      if (x.dataset.k === 'a') x.textContent = nameA(); if (x.dataset.k === 'b') x.textContent = nameB(); });
    var box = $('histBox'), dbox = $('descBox'), read = $('read1');
    if (!cols.length) { box.innerHTML = '<p class="note">表に数を入れると、ここにヒストグラムが出ます。</p>'; dbox.innerHTML = ''; read.innerHTML = '<b>読み取り方：</b>山がどこにあるか（平均値・中央値）、どのくらい広がっているか（標準偏差・範囲）を見ます。'; lastG = null; return; }
    var all = []; cols.forEach(function (c) { all = all.concat(c[0]); });
    var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    var w = binAuto ? N.step(Math.max(hi - lo, 1e-9), Math.max(5, Math.min(12, Math.round(Math.sqrt(all.length / cols.length) + 2)))) : Number($('binW').value);
    if (!(w > 0)) { w = N.step(Math.max(hi - lo, 1e-9), 8); }
    if (binAuto) $('binW').value = +w.toPrecision(6);
    if ((hi - lo) / w > 60) { w = N.step(hi - lo, 30); $('binW').value = +w.toPrecision(6); TK.toast('階級幅が小さすぎるので、' + $('binW').value + ' にしました'); }
    var start = Math.floor(lo / w + 1e-9) * w, nb = Math.max(1, Math.floor((hi - start) / w + 1e-9) + 1);
    var cmax = 0, bs = cols.map(function (c) { var b = TK.plot.bins(c[0], { start: start, width: w, bins: nb }); cmax = Math.max(cmax, Math.max.apply(null, b.counts)); return b; });
    box.innerHTML = cols.map(function (c, i) { return '<div class="histwrap">' + fig('cvH' + i, cols.length > 1 ? 250 : 320, c[1] + ' のヒストグラム') + '</div>'; }).join('');
    var showCurve = $('normal').checked;
    cols.forEach(function (c, i) {
      var cv = TK.canvas($('cvH' + i)), d = S.describe(c[0]);
      var marks = [{ v: d.mean, color: '#c0392b', label: '平均値 ' + f1(d.mean), dy: 2 }, { v: d.median, color: '#14171c', dash: [5, 4], label: '中央値 ' + f1(d.median), dy: 18, align: d.median < d.mean ? 'right' : 'left' }];
      TK.plot.hist(cv.ctx, { x: 58, y: 26, w: cv.w - 78, h: cv.h - 76 }, bs[i], { xlabel: c[1], ylabel: '度数', color: c[2], ymax: Math.max(4, cmax), marks: marks,
        curve: showCurve ? { mean: d.mean, sd: S.sd(c[0]), n: d.n, color: '#4a5260' } : null });
      cv.ctx.font = TK.font(13, true); cv.ctx.fillStyle = c[2]; cv.ctx.textAlign = 'left'; cv.ctx.fillText(c[1] + '（' + d.n + ' 個）', 58, 16);
      if (i === 0) lastG = { canvas: $('cvH0'), title: c[1] + ' のヒストグラム' };
    });
    if (cols.length > 1) lastG = { canvases: cols.map(function (c, i) { return $('cvH' + i); }), title: 'ヒストグラム' };
    /* 代表値の表 */
    var h = '<table class="tbl statt" style="margin-top:12px"><thead><tr><th class="l"></th>' + cols.map(function (c) { return '<th style="color:' + c[2] + '">' + TK.esc(c[1]) + '</th>'; }).join('') + '</tr></thead><tbody>';
    var ds = cols.map(function (c) { return S.describe(c[0]); });
    [['データの個数', function (d) { return d.n; }], ['平均値', function (d) { return f1(d.mean); }], ['中央値', function (d) { return f1(d.median); }],
     ['最頻値', function (d) { return d.modes.length ? (d.modes.length > 3 ? d.modes.slice(0, 3).join('・') + ' ほか' : d.modes.join('・')) : 'なし'; }],
     ['標準偏差', function (d) { return f1(d.sd); }], ['最小値', function (d) { return f1(d.min, null); }], ['最大値', function (d) { return f1(d.max, null); }],
     ['範囲（最大値−最小値）', function (d) { return f1(d.max - d.min); }], ['四分位範囲', function (d) { return f1(d.q3 - d.q1); }]].forEach(function (row) {
      h += '<tr><td class="l">' + row[0] + '</td>' + ds.map(function (d) { return '<td>' + row[1](d) + '</td>'; }).join('') + '</tr>';
    });
    dbox.innerHTML = '<div style="overflow-x:hidden">' + h + '</tbody></table></div><p class="note">標準偏差は、数学Ⅰと同じく、データの個数 n で割る式で計算しています。四分位数も数学Ⅰの決め方です。</p>';
    /* 読み取り方 */
    var t = '<b>読み取り方：</b>';
    cols.forEach(function (c, i) {
      var d = ds[i], inside = c[0].filter(function (v) { return v >= d.mean - d.sd && v <= d.mean + d.sd; }).length;
      var skew = d.sd > 0 ? (d.mean - d.median) / d.sd : 0;
      var shape = Math.abs(skew) < .1 ? '平均値と中央値が近いので、山はほぼ左右対称です。' : skew > 0 ? '平均値が中央値より大きいので、大きい値の側にすそが長い分布です（大きい値に引っぱられています）。' : '平均値が中央値より小さいので、小さい値の側にすそが長い分布です。';
      t += '<br>【' + TK.esc(c[1]) + '】平均値 ' + f1(d.mean) + '、中央値 ' + f1(d.median) + '。' + shape + '平均値 ± 標準偏差（' + f1(d.mean - d.sd) + '〜' + f1(d.mean + d.sd) + '）の中に、' + d.n + ' 個のうち ' + inside + ' 個（' + Math.round(inside / d.n * 100) + '%）が入っています。';
    });
    if (showCurve && cols.some(function (c) { return c[0].length < 30; })) t += '<br><b style="color:var(--red)">注意：</b>データが 30 個より少ないと、正規分布の曲線に合うかどうかは判断しにくいです。曲線は「もし正規分布なら」の目安です。';
    if (cols.length > 1) t += '<br>2 つをくらべたいときは、② で箱ひげ図と t 検定を使いましょう。';
    read.innerHTML = t;
  }

  /* A・B の両方に数があって、単位・大きさが同じくらいなら「両方を並べる」、そうでなければ A だけ */
  function autoPick() {
    var A = colVals(0), B = colVals(1); if (!A.length && B.length) return 'b'; if (!B.length) return 'a';
    var a0 = Math.min.apply(null, A), a1 = Math.max.apply(null, A), b0 = Math.min.apply(null, B), b1 = Math.max.apply(null, B);
    var ov = Math.min(a1, b1) - Math.max(a0, b0), sp = Math.min(a1 - a0, b1 - b0) || 1, ratio = Math.max(a1 - a0, b1 - b0) / sp;
    return (ov >= 0.3 * sp && ratio < 3) ? 'ab' : 'a';
  }

  /* ---------- ② くらべる ---------- */
  function drawCmp() {
    var A = colVals(0), B = colVals(1), cv = TK.canvas($('cvBox')), box = $('cmpBox');
    var groups = [{ values: A, name: nameA(), color: TK.COLORS[0] }, { values: B, name: nameB(), color: TK.COLORS[1] }];
    if (!A.length && !B.length) { cv.ctx.font = TK.font(15); cv.ctx.fillStyle = TK.COL.ink3; cv.ctx.textAlign = 'center'; cv.ctx.fillText('A 列と B 列に数を入れると、箱ひげ図が出ます', cv.w / 2, cv.h / 2); box.innerHTML = ''; lastG = null; return; }
    TK.plot.boxes(cv.ctx, { x: 64, y: 18, w: cv.w - 84, h: cv.h - 70 }, groups, { ylabel: '値', labels: cv.w > 520, digits: dig(), sub: function (g) { return g.values.length + ' 個'; } });
    lastG = { canvas: $('cvBox'), title: nameA() + ' と ' + nameB() + ' の比較' };
    var dA = S.describe(A), dB = S.describe(B);
    var h = '<table class="tbl statt" style="margin-top:12px"><thead><tr><th class="l"></th><th style="color:' + TK.COLORS[0] + '">' + TK.esc(nameA()) + '</th><th style="color:' + TK.COLORS[1] + '">' + TK.esc(nameB()) + '</th></tr></thead><tbody>' +
      [['データの個数', dA.n, dB.n], ['平均値', f1(dA.mean), f1(dB.mean)], ['中央値', f1(dA.median), f1(dB.median)], ['標準偏差', f1(dA.sd), f1(dB.sd)]].map(function (r) { return '<tr><td class="l">' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</tbody></table>';
    var w = S.welch(A, B);
    if (!w) { box.innerHTML = h + '<div class="callout warn"><b>t 検定ができません。</b>それぞれのグループに 2 個以上の数が必要です（全部同じ値のときもできません）。</div>'; return; }
    var pTxt = w.p < 0.0001 ? '< 0.0001' : N.fmt(w.p, w.p < 0.01 ? 4 : 3);
    var sig = w.p < 0.05, big = w.diff > 0 ? nameA() : nameB();
    h += '<div class="metrics">' + metric('平均の差（' + TK.esc(nameA()) + '−' + TK.esc(nameB()) + '）', f1(w.diff)) + metric('t の値', N.fmt(w.t, 2)) + metric('自由度', N.fmt(w.df, 1)) + metric('p 値', pTxt) + '</div>';
    var inv = 1 / w.p, inv2 = inv >= 100 ? Number(inv.toPrecision(2)) : Math.round(inv);
    var chance = w.p < 0.0001 ? '1 万回に 1 回より少ない' : w.p >= 0.5 ? '2 回に 1 回以上' : '約 ' + Math.max(2, inv2) + ' 回に 1 回';
    if (sig) h += '<div class="verdict"><h4>平均には差がある、と考えてよい（p &lt; 0.05）</h4><p>' + TK.esc(big) + ' の方が、平均で ' + f1(Math.abs(w.diff)) + ' 大きい。</p><p>もし本当は差がないとしたら、偶然これだけの差が出るのは ' + chance + '。めったに起きないので「差がある」と判断します。</p><p>ただし、差の大きさ（' + f1(Math.abs(w.diff)) + '）が意味のある大きさかどうかは、別に考えよう。</p></div>';
    else h += '<div class="verdict no"><h4>差がある、とは言えない（p ≧ 0.05）</h4><p>平均は ' + f1(Math.abs(w.diff)) + ' ちがいますが、もし本当は差がないとしても、偶然これくらいの差が出るのは ' + chance + '。偶然の範囲と区別できません。</p><p>「差がない」と証明できたわけではありません。データを増やすと差が見えてくることもあります。</p></div>';
    var warn = [];
    if (w.n1 < 10 || w.n2 < 10) warn.push('データが 10 個より少ないグループがあります。結果は大きく変わりやすいので、できればデータを増やしましょう。');
    warn.push('この検定（Welch の t 検定）は、2 つのグループが別々の人・物のときに使います。同じ人の「前」と「後」をくらべるときには使えません。');
    h += '<p class="note" style="margin-top:10px">' + warn.join('<br>') + '</p>';
    box.innerHTML = h;
  }

  /* ---------- ③ 関係 ---------- */
  function drawRel() {
    var a = colRaw(0), b = colRaw(1), xs = axisAB ? a : b, ys = axisAB ? b : a, xn = axisAB ? nameA() : nameB(), yn = axisAB ? nameB() : nameA();
    var P = S.pairs(xs, ys), cv = TK.canvas($('cvSc')), box = $('relBox');
    var skipped = rows.filter(function (r) { var x = numOf(r[0]), y = numOf(r[1]); return ((x != null && !isNaN(x)) !== (y != null && !isNaN(y))); }).length;
    if (P.length < 2) { cv.ctx.font = TK.font(15); cv.ctx.fillStyle = TK.COL.ink3; cv.ctx.textAlign = 'center'; cv.ctx.fillText('同じ行の A と B に数を入れると、散布図が出ます', cv.w / 2, cv.h / 2); box.innerHTML = ''; lastG = null; return; }
    var reg = S.regression(P), r = S.corr(P);
    TK.plot.scatter(cv.ctx, { x: 66, y: 16, w: cv.w - 86, h: cv.h - 66 }, P.map(function (p) { return { x: p[0], y: p[1] }; }), { xlabel: xn, ylabel: yn, reg: $('regOn').checked ? reg : null });
    lastG = { canvas: $('cvSc'), title: xn + ' と ' + yn + ' の散布図' };
    var pos = isFinite(r) ? (r + 1) / 2 * 100 : 50;
    var h = '<div class="metrics">' + metric('組の数', P.length, '組') + metric('相関係数 r', N.fmt(r, 2)) +
      (reg ? metric('回帰直線', 'y = ' + N.fmt(reg.a, 3) + 'x ' + (reg.b < 0 ? '− ' : '+ ') + N.fmt(Math.abs(reg.b), 2)) : '') + '</div>' +
      '<div class="rbar" aria-hidden="true"><div class="track"></div>' + [-1, -0.7, -0.4, -0.2, 0, 0.2, 0.4, 0.7, 1].map(function (v) { return '<span class="tick" style="left:' + ((v + 1) / 2 * 100) + '%">' + v + '</span>'; }).join('') +
      '<div class="mk" style="left:' + pos + '%"></div></div><p class="figcap" style="text-align:center">相関係数 r のめやす（−1 〜 1）：0.2・0.4・0.7 で、ほとんどない／弱い／中程度／強い</p>';
    var word = TK.corrWord(r), trend = r >= 0.2 ? TK.esc(xn) + ' が大きいほど、' + TK.esc(yn) + ' も大きい傾向があります。' : r <= -0.2 ? TK.esc(xn) + ' が大きいほど、' + TK.esc(yn) + ' は小さい傾向があります。' : '一方が大きくなっても、もう一方がどうなるかに、はっきりした傾向はありません。';
    h += '<div class="callout blue"><b>読み取り方：</b>r = ' + N.fmt(r, 2) + '（' + word + '）。' + trend +
      (reg && Math.abs(r) >= 0.2 ? '<br>回帰直線の傾き ' + N.fmt(reg.a, 3) + '：' + TK.esc(xn) + ' が 1 ふえると、' + TK.esc(yn) + ' は平均して ' + N.fmt(Math.abs(reg.a), 3) + (reg.a >= 0 ? ' ふえる' : ' へる') + '関係です。' : '') +
      '<br><b>注目点：</b>相関があっても、一方がもう一方の原因だとは限りません。ほかの理由が両方に効いているかもしれません。' +
      (P.length < 10 ? '<br><b style="color:var(--red)">注意：</b>組の数が 10 より少ないと、相関係数は偶然で大きく変わります。' : '') +
      (skipped ? '<br>片方しか数がない ' + skipped + ' 行は使っていません。' : '') + '</div>';
    box.innerHTML = h;
  }

  function draw() {
    if (mode === '1') drawHist(); else if (mode === '2') drawCmp(); else drawRel();
    $('dataHint').innerHTML = HINT[mode];
    $('nameA').parentElement.className = 'ca'; $('nameB').parentElement.className = 'cb';
  }

  /* ---------- 操作 ---------- */
  [].forEach.call(document.querySelectorAll('#binSeg button'), function (b) {
    b.addEventListener('click', function () {
      binAuto = b.dataset.k === 'auto';
      [].forEach.call(document.querySelectorAll('#binSeg button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $('binW').disabled = binAuto; if (!binAuto) $('binW').focus(); draw();
    });
  });
  $('binW').addEventListener('input', changed);
  [].forEach.call(document.querySelectorAll('#colSeg button'), function (b) {
    b.addEventListener('click', function () { colPick = b.dataset.k; draw(); });
  });
  $('normal').addEventListener('change', draw);
  $('regOn').addEventListener('change', draw);
  [].forEach.call(document.querySelectorAll('#axSeg button'), function (b) {
    b.addEventListener('click', function () { axisAB = b.dataset.k === 'ab'; [].forEach.call(document.querySelectorAll('#axSeg button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); });
  });
  window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(draw, 150); });

  /* ---------- 保存 ---------- */
  function fname() { return ($('fname').value.trim() || '統計分析').replace(/[\\/:*?"<>|]/g, '_'); }
  function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function resultLines() {             /* いまの分析の結果を、文の行にする（Excel と発表用の画像で使う） */
    var L = [];
    if (mode === '1') { [[colVals(0), nameA()], [colVals(1), nameB()]].forEach(function (c) { if (!c[0].length) return; var d = S.describe(c[0]);
      L.push(c[1] + '：' + d.n + ' 個、平均値 ' + f1(d.mean) + '、中央値 ' + f1(d.median) + '、標準偏差 ' + f1(d.sd) + '、最小値 ' + f1(d.min, null) + '、最大値 ' + f1(d.max, null)); }); }
    else if (mode === '2') { var w = S.welch(colVals(0), colVals(1)); var dA = S.describe(colVals(0)), dB = S.describe(colVals(1));
      L.push(nameA() + '：平均値 ' + f1(dA.mean) + '（' + dA.n + ' 個）／' + nameB() + '：平均値 ' + f1(dB.mean) + '（' + dB.n + ' 個）');
      if (w) { L.push('平均の差 ' + f1(w.diff) + '、t = ' + N.fmt(w.t, 2) + '、自由度 ' + N.fmt(w.df, 1) + '、p = ' + (w.p < 0.0001 ? '0.0001 未満' : N.fmt(w.p, 4)) + '（Welch の t 検定）');
        L.push(w.p < 0.05 ? '→ 平均には差がある（p < 0.05）' : '→ 差があるとは言えない（p ≧ 0.05）'); } }
    else { var P = S.pairs(axisAB ? colRaw(0) : colRaw(1), axisAB ? colRaw(1) : colRaw(0)), r = S.corr(P), reg = S.regression(P), xn = axisAB ? nameA() : nameB(), yn = axisAB ? nameB() : nameA();
      L.push(xn + ' と ' + yn + '：' + P.length + ' 組、相関係数 r = ' + N.fmt(r, 2) + '（' + TK.corrWord(r) + '）');
      if (reg) L.push('回帰直線 y = ' + N.fmt(reg.a, 3) + 'x ' + (reg.b < 0 ? '− ' : '+ ') + N.fmt(Math.abs(reg.b), 2)); }
    return L;
  }
  function graphCanvas() {             /* いまのグラフを 1 枚の canvas に（ヒストグラムが 2 つなら縦に並べる） */
    if (!lastG) return null;
    var list = lastG.canvases || [lastG.canvas]; var W = Math.max.apply(null, list.map(function (c) { return c.width; })), H = list.reduce(function (s, c) { return s + c.height; }, 0);
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    var y = 0; list.forEach(function (c) { ctx.drawImage(c, 0, y); y += c.height; }); return cv;
  }
  $('savePng').addEventListener('click', function () { var cv = graphCanvas(); if (!cv) { TK.toast('まだグラフがありません'); return; } cv.toBlob(function (b) { download(b, fname() + '_グラフ.png'); }); });
  $('saveSlide').addEventListener('click', function () {
    var g = graphCanvas(); if (!g) { TK.toast('まだグラフがありません'); return; }
    var W = 1600, H = 900, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#14171c'; ctx.font = TK.font(44, true); ctx.textBaseline = 'top'; ctx.fillText(lastG.title, 60, 44);
    ctx.fillStyle = '#e07b18'; ctx.fillRect(60, 108, 120, 6);
    var gw = 980, gh = Math.min(700, g.height * gw / g.width); ctx.drawImage(g, 60, 140, gw, gh);
    var x = 1080, y = 160, maxW = W - x - 50; ctx.fillStyle = '#14171c'; ctx.font = TK.font(30, true); ctx.fillText('結果', x, y); y += 56;
    ctx.font = TK.font(24);
    resultLines().forEach(function (line) {                 /* 右の列に、折り返して書く */
      var buf = ''; for (var i = 0; i < line.length; i++) { var t = buf + line[i]; if (ctx.measureText(t).width > maxW) { ctx.fillText(buf, x, y); y += 36; buf = line[i]; } else buf = t; }
      if (buf) { ctx.fillText(buf, x, y); y += 36; } y += 14;
    });
    ctx.fillStyle = '#6a7380'; ctx.font = TK.font(18); ctx.fillText('楽楽（らくらく）高校物理　統計分析ツールで作成', 60, H - 44);
    cv.toBlob(function (b) { download(b, fname() + '_発表用.png'); });
  });
  $('saveXlsx').addEventListener('click', function () {
    if (typeof XLSX === 'undefined') { TK.toast('Excel の部品が読みこめていません'); return; }
    var data = [[nameA(), nameB()]]; rows.forEach(function (r) { var a = numOf(r[0]), b = numOf(r[1]); if ((a == null || isNaN(a)) && (b == null || isNaN(b))) return; data.push([a == null || isNaN(a) ? '' : a, b == null || isNaN(b) ? '' : b]); });
    var res = [['分析', mode === '1' ? '① ばらつきを見る' : mode === '2' ? '② 2 つのグループをくらべる' : '③ 2 つの量の関係を見る']].concat(resultLines().map(function (l) { return [l]; }));
    var wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(data), 'データ'); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(res), '結果');
    XLSX.writeFile(wb, fname() + '.xlsx'); TK.toast('Excel ファイルを保存しました');
  });

  /* ---------- はじめ ---------- */
  loadSample(SAMPLES.study); $('sample').value = 'study';
  TK.chapters({ onShow: function (ch) { mode = ch; draw(); } });
  window.TEST = { rows: function () { return rows; }, mode: function () { return mode; }, load: function (k) { loadSample(SAMPLES[k]); }, welch: function () { return S.welch(colVals(0), colVals(1)); } };
})();
