/* =========================================================================
   データ分析を学ぼう（2026-12-20 作り直し）
   章：① グラフを選ぶ　② 1 つの量の分布　③ 2 つの量の関係　④ 集めて分析　⑤ 考えよう
   図はすべて自前の canvas（TK.plot）。画面に出ている大きさで描く。
   ========================================================================= */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var S = TK.stat, N = TK.nice, P = TK.plot;
  /* ---------- データ ---------- */
  var NAMES = ['佐藤太郎','田中花子','鈴木一郎','高橋美咲','伊藤健','渡辺彩','山本翔','中村葵','小林大地','加藤結衣','吉田悠真','山田美月','佐々木陸','山口凛','松本拓海','井上さくら','木村蓮','林優','清水颯太','斎藤莉子','阿部陽菜','森湊','池田芽依','橋本駿','山崎千尋','石川大和','前田琴音','藤田悠','小川美羽','後藤咲','岡田樹','長谷川結菜','村上陽','近藤心','石井大翔','坂本楓','遠藤蒼','青木紬','藤井颯','西村美緒'];
  var STUDY = { x: '学習時間（時間/週）', y: 'テスト得点（点）',
    xv: [7,10,9,5,2,2,4,4,7,5,11,11,12,11,2,1,8,9,6,10,4,6,10,11,11,6,8,7,2,5,9,7,7,7,9,4,2,10,11,10],
    yv: [72,73,74,64,84,53,51,61,68,62,74,55,84,80,52,56,73,79,68,83,66,62,78,83,85,37,77,94,53,62,74,74,94,69,73,65,61,80,83,70] };
  var SPRINT = { x: '練習時間（時間/週）', y: '100m 走の記録（秒）',
    xv: [1,6,4,4,10,6,4,2,7,3,5,9,11,11,7,6,5,9,7,1,1,2,2,9,10,1,12,8,5,8,5,1,9,1,9,4,7,6,4,7],
    yv: [17.52,16.15,16.95,13.72,15.25,15.76,16.5,16.9,15.44,16.62,15.67,14.97,14.51,16.18,16.25,15.46,16.24,16.27,15.55,16.69,17.21,17.34,16.55,15.71,14.24,16.29,14.75,14.52,16.13,15.3,16.1,17.4,15.02,16.56,14.1,16.22,15.3,15.35,13.29,15.98] };
  var BIRTH = { x: '誕生月（月）', y: '通学時間（分）',
    xv: [12,8,9,11,7,10,11,3,1,4,4,11,11,1,6,10,2,10,2,6,10,4,5,4,9,4,12,6,6,7,7,7,7,12,10,10,9,8,5,12],
    yv: [32,19,52,16,53,40,14,10,31,9,15,35,59,32,50,56,51,41,31,35,22,34,28,21,60,8,13,18,59,44,54,18,46,27,33,8,40,51,43,16] };
  var MONTHS = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
  var TEMP = [5.4,6.1,9.4,14.3,18.8,21.9,25.7,26.9,23.3,18.0,12.5,7.7];
  var ICE = [17,19,26,32,46,56,55,65,55,42,38,24], ACC = [0,1,3,4,6,7,9,10,7,6,3,2];
  var SUBJ = [['国語', 6], ['数学', 9], ['英語', 7], ['理科', 8], ['社会', 5], ['体育', 5]];
  var SOC = __SOCCER__;
  var C0 = TK.COLORS[0], C1 = TK.COLORS[1];
  function seg(id, fn) {               /* 選ぶボタンの列：押したものだけ aria-pressed=true */
    var box = $(id);
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || !box.contains(b)) return;
      [].forEach.call(box.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); fn(b.dataset.k); });
  }
  function pressed(id) { var b = $(id).querySelector('button[aria-pressed="true"]'); return b ? b.dataset.k : null; }
  function metric(label, val, unit) { return '<div class="metric"><small>' + label + '</small><strong>' + val + (unit ? '<span class="u">' + unit + '</span>' : '') + '</strong></div>'; }
  function rbar(r) {
    var pos = isFinite(r) ? (r + 1) / 2 * 100 : 50;
    return '<div class="rbar" aria-hidden="true"><div class="track"></div>' + [-1, -0.7, -0.4, -0.2, 0, 0.2, 0.4, 0.7, 1].map(function (v) { return '<span class="tick" style="left:' + ((v + 1) / 2 * 100) + '%">' + v + '</span>'; }).join('') +
      '<div class="mk" style="left:' + pos + '%"></div></div><p class="figcap" style="text-align:center">r のめやす：0.2・0.4・0.7 を境に、ほとんどない／弱い／中程度／強い</p>';
  }
  function msg(ctx, w, h, text) { ctx.font = TK.font(15); ctx.fillStyle = TK.COL.ink3; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    String(text).split('\n').forEach(function (t, i, a) { ctx.fillText(t, w / 2, h / 2 + (i - (a.length - 1) / 2) * 22); }); }

  /* ================= ①-1 データの種類とグラフ ================= */
  var JUDGE = {
    temp: { line: ['good', '合う', '時間とともにどう変わるかが、線の上がり下がりで読める。暑い月・寒い月と、その間の変化がひと目で分かる。'],
            bar: ['mid', 'まあまあ', '月ごとの大きさはくらべられるが、変化の流れは折れ線グラフの方が読みやすい。'],
            hist: ['bad', '合わない', '気温の大きさで区切ると、月の順番が消えてしまう。どの月が暑いのか分からない。'],
            scatter: ['mid', 'まあまあ', '点だけだと、変化の流れが読みにくい。点を線で結んだものが折れ線グラフ。'] },
    subj: { line: ['bad', '合わない', '教科の並びには順番がないので、線で結ぶ意味がない。並べかえると線の形が変わってしまう。'],
            bar: ['good', '合う', '項目ごとの人数のちがいが、棒の長さでくらべられる。'],
            hist: ['bad', '合わない', 'ヒストグラムは「数の大きさ」で区切るグラフ。教科は数ではないので使えない。'],
            scatter: ['bad', '合わない', '散布図は 2 つの量の組を点にするグラフ。教科は量ではないので、かけない。'] },
    hours: { line: ['bad', '合わない', '人の並び（名簿の順）には意味がないのに、線で結んでしまっている。'],
            bar: ['mid', 'まあまあ', '1 人 1 本の棒になり、40 本も並ぶ。だれが多いかは分かるが、全体の散らばり方は読みにくい。'],
            hist: ['good', '合う', 'どのくらいの時間の人が多いか、どのくらい散らばっているか（分布）がひと目で分かる。'],
            scatter: ['bad', '合わない', '量が 1 つしかないので、散布図にはできない（横軸に入れる量がない）。'] },
    pair: { line: ['bad', '合わない', '人を名簿の順に線で結んでも意味がなく、ぐちゃぐちゃの線になる。'],
            bar: ['mid', 'まあまあ', '1 人ずつの得点はくらべられるが、学習時間との関係は見えない。'],
            hist: ['mid', 'まあまあ', 'それぞれの分布は分かるが、2 つの量の関係（学習時間が長い人ほど得点が高いか）は分からない。'],
            scatter: ['good', '合う', '1 人を 1 つの点にするので、学習時間が長い人ほど得点が高いか（相関）が見える。'] }
  };
  function drawG() {
    var d = pressed('gData'), t = pressed('gType'), cv = TK.canvas($('cvG')), ctx = cv.ctx, w = cv.w, h = cv.h;
    var A = { x: 62, y: 18, w: w - 82, h: h - 70 }, j = JUDGE[d][t];
    if (d === 'temp') {
      var yr = N.range(0, 30, 6);
      if (t === 'line' || t === 'bar' || t === 'scatter') {
        var xr = { lo: -.5, hi: 11.5, ticks: w < 560 ? [0,2,4,6,8,10] : [0,1,2,3,4,5,6,7,8,9,10,11], step: 1 };
        var g = P.frame(ctx, A, xr, yr, { ylabel: '気温（℃）', xfmt: function (v) { return (v + 1) + '月'; }, tickPx: w < 480 ? 10 : 12 });
        ctx.save();
        if (t === 'bar') TEMP.forEach(function (v, i) { var x = g.X(i), bw = A.w / 12 * .6; ctx.fillStyle = TK.rgba(C0, .3); ctx.strokeStyle = C0; ctx.fillRect(x - bw / 2, g.Y(v), bw, g.Y(0) - g.Y(v)); ctx.strokeRect(x - bw / 2, g.Y(v), bw, g.Y(0) - g.Y(v)); });
        if (t === 'line') { ctx.strokeStyle = C0; ctx.lineWidth = 2.5; ctx.beginPath(); TEMP.forEach(function (v, i) { if (i) ctx.lineTo(g.X(i), g.Y(v)); else ctx.moveTo(g.X(i), g.Y(v)); }); ctx.stroke(); }
        if (t !== 'bar') TEMP.forEach(function (v, i) { ctx.beginPath(); ctx.arc(g.X(i), g.Y(v), 4.5, 0, Math.PI * 2); ctx.fillStyle = C0; ctx.fill(); });
        ctx.restore();
      } else { P.hist(ctx, A, P.bins(TEMP, { start: 0, width: 5, bins: 6 }), { xlabel: '気温（℃）', ylabel: '月の数', color: C0, ymax: 4 }); }
    } else if (d === 'subj') {
      if (t === 'bar') {
        var yr2 = N.range(0, 10, 5), xr2 = { lo: -.5, hi: SUBJ.length - .5, ticks: SUBJ.map(function (s, i) { return i; }), step: 1 };
        var g2 = P.frame(ctx, A, xr2, yr2, { ylabel: '人数（人）', xfmt: function (v) { return SUBJ[v][0]; } });
        SUBJ.forEach(function (s, i) { var x = g2.X(i), bw = A.w / SUBJ.length * .6; ctx.fillStyle = TK.rgba(C0, .3); ctx.strokeStyle = C0; ctx.fillRect(x - bw / 2, g2.Y(s[1]), bw, g2.Y(0) - g2.Y(s[1])); ctx.strokeRect(x - bw / 2, g2.Y(s[1]), bw, g2.Y(0) - g2.Y(s[1])); });
      } else if (t === 'line') {
        var yr3 = N.range(0, 10, 5), xr3 = { lo: -.5, hi: SUBJ.length - .5, ticks: SUBJ.map(function (s, i) { return i; }), step: 1 };
        var g3 = P.frame(ctx, A, xr3, yr3, { ylabel: '人数（人）', xfmt: function (v) { return SUBJ[v][0]; } });
        ctx.strokeStyle = C0; ctx.lineWidth = 2.5; ctx.beginPath(); SUBJ.forEach(function (s, i) { if (i) ctx.lineTo(g3.X(i), g3.Y(s[1])); else ctx.moveTo(g3.X(i), g3.Y(s[1])); }); ctx.stroke();
      } else msg(ctx, w, h, t === 'hist' ? '教科は数ではないので、\nヒストグラムにはできません' : '量が 2 つないので、\n散布図にはできません');
    } else if (d === 'hours') {
      if (t === 'hist') P.hist(ctx, A, P.bins(STUDY.xv, { start: 0, width: 1, bins: 13 }), { xlabel: STUDY.x, ylabel: '人数', color: C0, centerLabels: function (k) { return String(k); } });
      else if (t === 'scatter') msg(ctx, w, h, '量が 1 つしかないので、\n散布図にはできません');
      else {
        var yr4 = N.range(0, 12, 6), xr4 = { lo: 0, hi: 41, ticks: [1, 10, 20, 30, 40], step: 1 };
        var g4 = P.frame(ctx, A, xr4, yr4, { ylabel: '学習時間（時間/週）', xlabel: '名簿の番号' });
        ctx.save(); if (t === 'bar') STUDY.xv.forEach(function (v, i) { var x = g4.X(i + 1), bw = A.w / 41 * .7; ctx.fillStyle = TK.rgba(C0, .4); ctx.fillRect(x - bw / 2, g4.Y(v), bw, g4.Y(0) - g4.Y(v)); });
        else { ctx.strokeStyle = C0; ctx.lineWidth = 1.8; ctx.beginPath(); STUDY.xv.forEach(function (v, i) { if (i) ctx.lineTo(g4.X(i + 1), g4.Y(v)); else ctx.moveTo(g4.X(i + 1), g4.Y(v)); }); ctx.stroke(); }
        ctx.restore();
      }
    } else {
      if (t === 'scatter') P.scatter(ctx, A, STUDY.xv.map(function (x, i) { return { x: x, y: STUDY.yv[i] }; }), { xlabel: STUDY.x, ylabel: STUDY.y, xr: N.range(0, 12, 6), yr: N.range(30, 100, 7) });
      else if (t === 'hist') {
        var hh = (A.h - 40) / 2; P.hist(ctx, { x: A.x, y: A.y, w: A.w * .46, h: A.h }, P.bins(STUDY.xv, { start: 0, width: 2, bins: 7 }), { xlabel: '学習時間', ylabel: '人数', color: C0, labelPx: 12 });
        P.hist(ctx, { x: A.x + A.w * .56, y: A.y, w: A.w * .44, h: A.h }, P.bins(STUDY.yv, { start: 30, width: 10, bins: 7 }), { xlabel: 'テスト得点', ylabel: '人数', color: C1, labelPx: 12, ylabelGap: 30 });
      } else {
        var yr5 = N.range(0, 100, 5), xr5 = { lo: 0, hi: 41, ticks: [1, 10, 20, 30, 40], step: 1 };
        var g5 = P.frame(ctx, A, xr5, yr5, { ylabel: 'テスト得点（点）', xlabel: '名簿の番号' });
        ctx.save(); if (t === 'bar') STUDY.yv.forEach(function (v, i) { var x = g5.X(i + 1), bw = A.w / 41 * .7; ctx.fillStyle = TK.rgba(C1, .4); ctx.fillRect(x - bw / 2, g5.Y(v), bw, g5.Y(0) - g5.Y(v)); });
        else { ctx.strokeStyle = C1; ctx.lineWidth = 1.8; ctx.beginPath(); STUDY.yv.forEach(function (v, i) { if (i) ctx.lineTo(g5.X(i + 1), g5.Y(v)); else ctx.moveTo(g5.X(i + 1), g5.Y(v)); }); ctx.stroke(); }
        ctx.restore();
      }
    }
    $('gJudge').innerHTML = '<div class="judge ' + j[0] + '"><span class="mark">' + (j[0] === 'good' ? '◎' : j[0] === 'mid' ? '△' : '×') + '</span><h4>' + j[1] + '</h4><p>' + j[2] + '</p></div>' +
      '<p class="note" style="margin-top:10px">どのデータにも「合う」グラフが 1 つあります。4 つのデータすべてで探してみよう。</p>';
  }
  seg('gData', drawG); seg('gType', drawG);

  /* ================= ②-1 ヒストグラムと階級幅 ================= */
  var HW = { x: [1, 2, 3, 4], y: [5, 10, 20, 25] };
  function setWidths() {
    var k = pressed('hData'), ws = HW[k], def = k === 'x' ? 1 : 10;
    $('hWidth').innerHTML = ws.map(function (v) { return '<button type="button" data-k="' + v + '" aria-pressed="' + (v === def) + '">' + v + (k === 'x' ? ' 時間' : ' 点') + '</button>'; }).join('');
  }
  function drawH() {
    var k = pressed('hData'), wv = Number(pressed('hWidth')), vals = k === 'x' ? STUDY.xv : STUDY.yv, cv = TK.canvas($('cvH'));
    var lo = k === 'x' ? 0 : 30, hi = k === 'x' ? 13 : 100, n = Math.ceil((hi - lo) / wv - 1e-9);
    var b = P.bins(vals, { start: lo, width: wv, bins: n });
    var d = S.describe(vals);
    P.hist(cv.ctx, { x: 58, y: 22, w: cv.w - 80, h: cv.h - 72 }, b, { xlabel: k === 'x' ? STUDY.x : STUDY.y, ylabel: '人数', color: k === 'x' ? C0 : C1,
      marks: [{ v: d.mean, color: '#c0392b', label: '平均値 ' + N.fmt(d.mean, 1), dy: 2 }] });
    var mi = b.counts.indexOf(Math.max.apply(null, b.counts)), u = k === 'x' ? '時間' : '点';
    var lab = function (i) { return N.fmt(b.start + i * b.width, 0) + '〜' + N.fmt(b.start + (i + 1) * b.width, 0) + u; };
    $('hRead').innerHTML = '<b>読み取り方：</b>いちばん人数が多い階級は ' + lab(mi) + '（' + b.counts[mi] + ' 人）。' +
      (b.n > 12 ? '階級が ' + b.n + ' 個と多く、柱がでこぼこして全体の形がつかみにくくなっています。' : b.n < 5 ? '階級が ' + b.n + ' 個しかなく、山の形がつぶれています。' : '階級が ' + b.n + ' 個なので、山の形が読み取りやすい幅です。') +
      '<br>階級は「' + N.fmt(b.start, 0) + ' 以上 ' + N.fmt(b.start + b.width, 0) + ' 未満」のように、左はしを含み右はしを含まない区切り方をしています。';
  }
  seg('hData', function () { setWidths(); drawH(); }); seg('hWidth', drawH); setWidths();

  /* ================= ②-2 平均値・中央値・最頻値 ================= */
  var POCKET = [2, 3, 3, 3, 4, 4, 5, 5, 6, 7];
  function drawM() {
    var rich = Number($('rich').value); $('richOut').textContent = rich + ' 千円';
    var vals = POCKET.concat([rich]), d = S.describe(vals), cv = TK.canvas($('cvM')), ctx = cv.ctx;
    var A = { x: 30, y: 30, w: cv.w - 60, h: cv.h - 76 };
    var xr = N.range(0, 50, cv.w < 520 ? 5 : 10), yr = { lo: 0, hi: 5, ticks: [], step: 1 };
    var g = P.frame(ctx, A, xr, yr, { xlabel: 'おこづかい（千円）', ygrid: false });
    var cnt = {}; ctx.save();
    vals.forEach(function (v, i) { cnt[v] = (cnt[v] || 0) + 1; var y = A.y + A.h - 10 - (cnt[v] - 1) * 18;
      ctx.beginPath(); ctx.arc(g.X(v), y, 7, 0, Math.PI * 2); ctx.fillStyle = i === vals.length - 1 ? TK.COLORS[2] : TK.rgba(C0, .8); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); });
    [[d.mean, '#c0392b', '平均値 ' + N.fmt(d.mean, 1), 0, []], [d.median, '#14171c', '中央値 ' + N.fmt(d.median, 1), 14, [5, 4]], [d.modes[0], '#1c8f4a', '最頻値 ' + d.modes.join('・'), 28, [2, 3]]].forEach(function (m) {
      if (!isFinite(m[0])) return; var x = g.X(m[0]); ctx.strokeStyle = m[1]; ctx.lineWidth = 2; ctx.setLineDash(m[4]); ctx.beginPath(); ctx.moveTo(x, A.y - 4); ctx.lineTo(x, A.y + A.h); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = m[1]; ctx.font = TK.font(12, true); ctx.textBaseline = 'top'; var tw = ctx.measureText(m[2]).width; var left = x + 5 + tw > A.x + A.w;
      ctx.textAlign = left ? 'right' : 'left'; var tx = x + (left ? -5 : 5), ty = A.y - 26 + m[3];
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(left ? tx - tw - 3 : tx - 3, ty - 1, tw + 6, 15); ctx.fillStyle = m[1]; ctx.fillText(m[2], tx, ty); });
    ctx.restore();
    $('mMetrics').innerHTML = metric('平均値', N.fmt(d.mean, 1), '千円') + metric('中央値', N.fmt(d.median, 1), '千円') + metric('最頻値', d.modes.join('・'), '千円');
    $('mRead').innerHTML = '<b>読み取り方：</b>' + (rich <= 10 ? 'いまは飛びぬけた人がいないので、平均値と中央値は近い値です。' :
      'いちばん多い人が ' + rich + ' 千円になると、平均値は ' + N.fmt(d.mean, 1) + ' 千円まで上がりましたが、中央値は ' + N.fmt(d.median, 1) + ' 千円のままです。11 人のうち 10 人は平均値より少ないので、「ふつうの人」を表すには中央値の方が合っています。');
  }
  $('rich').addEventListener('input', drawM);

  /* ================= ②-3 箱ひげ図と四分位数 ================= */
  var CL1 = [35,42,48,52,55,58,60,62,64,66,68,70,72,75,78,82,86,90,94,98], CL2 = [52,56,58,60,61,62,63,64,65,66,67,67,68,69,70,71,73,75,78,82];
  function drawB() {
    var cv = TK.canvas($('cvB'));
    P.boxes(cv.ctx, { x: 64, y: 16, w: cv.w - 84, h: cv.h - 64 }, [{ values: CL1, name: '1 組', color: C0 }, { values: CL2, name: '2 組', color: C1 }],
      { ylabel: 'テスト得点（点）', yr: N.range(30, 100, 7), dots: $('bDots').checked, labels: $('bLabels').checked && cv.w > 420, digits: 1, sub: function (g) { return g.values.length + ' 人'; } });
    var q1 = S.quartiles(CL1), q2 = S.quartiles(CL2);
    $('bTable').innerHTML = '<table class="mini"><thead><tr><th class="l"></th><th>最小値</th><th>第1四分位数</th><th>中央値</th><th>第3四分位数</th><th>最大値</th><th>四分位範囲</th></tr></thead><tbody>' +
      [['1 組', q1, C0], ['2 組', q2, C1]].map(function (r) { var q = r[1]; return '<tr><td class="l" style="color:' + r[2] + ';font-weight:800">' + r[0] + '</td>' + [q.min, q.q1, q.q2, q.q3, q.max, q.q3 - q.q1].map(function (v) { return '<td>' + N.fmt(v, 1).replace(/\.0$/, '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    $('bRead').innerHTML = '<b>読み取り方：</b>中央値は 1 組 ' + N.fmt(q1.q2, 0) + ' 点、2 組 ' + N.fmt(q2.q2, 0) + ' 点とほぼ同じです。でも四分位範囲（箱の長さ）は 1 組 ' + N.fmt(q1.q3 - q1.q1, 1) + ' 点、2 組 ' + N.fmt(q2.q3 - q2.q1, 1) + ' 点。2 組は真ん中の半分の人がせまい範囲に集まり、1 組は得点が大きく散らばっています。' +
      '<br>四分位数の求め方：小さい順に並べて、全体の中央値（第 2 四分位数）で前半と後半に分け、前半の中央値が第 1 四分位数、後半の中央値が第 3 四分位数（データの数が奇数なら、真ん中の値はどちらにも入れない）。';
  }
  $('bDots').addEventListener('change', drawB); $('bLabels').addEventListener('change', drawB);

  /* ================= ③-1 散布図と相関係数（サッカー） ================= */
  var socSel = -1, socCols = SOC.headers.slice(2);
  function fillSel() {
    [$('sx'), $('sy')].forEach(function (sel, si) { sel.innerHTML = socCols.map(function (hd, i) { return '<option value="' + (i + 1) + '">' + hd + '</option>'; }).join(''); });
    $('sx').value = String(socCols.indexOf('シュート数') + 1); $('sy').value = String(socCols.indexOf('ゴール数') + 1);
  }
  function drawS() {
    var xi = +$('sx').value, yi = +$('sy').value, xn = socCols[xi - 1], yn = socCols[yi - 1], cv = TK.canvas($('cvS'));
    var pts = SOC.rows.map(function (r) { return { x: r[xi], y: r[yi], name: r[0].replace(/(FC|サンフレッチェ|アルビレックス|ヴァンフォーレ|ジュビロ|サガン|ベガルタ|セレッソ|浦和|鹿島|清水|柏|名古屋|大宮|横浜|川崎|湘南)/, function (m) { return m; }) }; });
    var P2 = pts.map(function (p) { return [p.x, p.y]; }), r = S.corr(P2), reg = S.regression(P2);
    P.scatter(cv.ctx, { x: 66, y: 16, w: cv.w - 86, h: cv.h - 66 }, pts, { xlabel: xn, ylabel: yn, reg: $('sReg').checked ? reg : null, names: $('sNames').checked, sel: socSel });
    $('sMetrics').innerHTML = metric('相関係数 r', N.fmt(r, 2)) + metric('相関の強さ', TK.corrWord(r));
    $('sBar').innerHTML = rbar(r);
    var t = $('sTbl'), h = '<thead><tr><th>順位</th><th class="l">チーム</th><th>' + TK.esc(xn) + '</th><th>' + TK.esc(yn) + '</th></tr></thead><tbody>';
    SOC.rows.forEach(function (row, i) { h += '<tr data-i="' + i + '"' + (i === socSel ? ' class="sel"' : '') + ' style="cursor:pointer"><td>' + (i + 1) + '</td><td class="l">' + TK.esc(row[0]) + '</td><td>' + row[xi] + '</td><td>' + row[yi] + '</td></tr>'; });
    t.innerHTML = h + '</tbody>';
    $('sRead').innerHTML = '<b>読み取り方：</b>' + TK.esc(xn) + ' と ' + TK.esc(yn) + ' の相関係数は r = ' + N.fmt(r, 2) + '（' + TK.corrWord(r) + '）。' +
      (Math.abs(r) >= 0.4 ? (r > 0 ? TK.esc(xn) + ' が多いチームほど、' + TK.esc(yn) + ' も多い傾向があります。' : TK.esc(xn) + ' が多いチームほど、' + TK.esc(yn) + ' は少ない傾向があります。') : 'はっきりした傾向は見られません。') +
      (socSel >= 0 ? '<br>選んだチーム：' + TK.esc(SOC.rows[socSel][0]) + '（' + (socSel + 1) + ' 位）、' + TK.esc(xn) + ' ' + SOC.rows[socSel][xi] + '、' + TK.esc(yn) + ' ' + SOC.rows[socSel][yi] + '。' : '');
  }
  $('sTbl').addEventListener('click', function (e) { var tr = e.target.closest('tr[data-i]'); if (!tr) return; socSel = socSel === +tr.dataset.i ? -1 : +tr.dataset.i; drawS(); });
  ['sx', 'sy'].forEach(function (id) { $(id).addEventListener('change', drawS); });
  ['sReg', 'sNames'].forEach(function (id) { $(id).addEventListener('change', drawS); });
  fillSel();

  /* ================= ③-2 正・負・なし ================= */
  var EX = { study: STUDY, sprint: SPRINT, birth: BIRTH };
  function drawE() {
    var k = pressed('eData'), D = EX[k], cv = TK.canvas($('cvE'));
    var pts = D.xv.map(function (x, i) { return { x: x, y: D.yv[i] }; }), r = S.corr(pts.map(function (p) { return [p.x, p.y]; }));
    P.scatter(cv.ctx, { x: 66, y: 16, w: cv.w - 86, h: cv.h - 66 }, pts, { xlabel: D.x, ylabel: D.y, color: k === 'sprint' ? C1 : C0 });
    $('eBar').innerHTML = '<div class="metrics">' + metric('相関係数 r', N.fmt(r, 2)) + metric('相関の強さ', TK.corrWord(r)) + '</div>' + rbar(r);
    $('eRead').innerHTML = '<b>読み取り方：</b>' + (k === 'study' ? '右上がりに並んでいます（正の相関）。学習時間が長い人ほど、得点が高い傾向があります。ただし、ばらつきも大きいので「必ず高い」わけではありません。' :
      k === 'sprint' ? '右下がりに並んでいます（負の相関）。練習時間が長い人ほど、100m 走の記録（秒）が小さい、つまり速い傾向があります。「記録の数字が小さいほどよい」ことに注意。' :
      '点がばらばらに散らばっています（ほとんど相関がない）。誕生月と通学時間には関係がない、という予想どおりです。');
  }
  seg('eData', drawE);

  /* ================= ③-3 相関と因果 ================= */
  function drawC() {
    var k = pressed('cData'), cv = TK.canvas($('cvC'));
    var X = k === 'ia' ? ICE : TEMP, Y = k === 'ti' ? ICE : ACC, xn = k === 'ia' ? 'アイスの売上（万個）' : '月平均気温（℃）', yn = k === 'ti' ? 'アイスの売上（万個）' : '水の事故（件）';
    var pts = X.map(function (x, i) { return { x: x, y: Y[i], name: MONTHS[i] }; }), r = S.corr(pts.map(function (p) { return [p.x, p.y]; }));
    P.scatter(cv.ctx, { x: 66, y: 16, w: cv.w - 86, h: cv.h - 66 }, pts, { xlabel: xn, ylabel: yn, names: cv.w > 420, reg: S.regression(pts.map(function (p) { return [p.x, p.y]; })) });
    $('cRead').innerHTML = '<b>r = ' + N.fmt(r, 2) + '（' + TK.corrWord(r) + '）。</b>' + (k === 'ia' ? 'とても強い相関です。でも、アイスを食べると水の事故が増える、というのはおかしな話です。ほかの 2 つの組み合わせも見てみよう。' :
      k === 'ti' ? '気温が高い月ほど、アイスがよく売れます。' : '気温が高い月ほど、海や川に行く人が増えて、水の事故も増えます。') +
      (k !== 'ia' ? '<br><b>まとめ：</b>アイスの売上と水の事故は、どちらも「気温」によって増えるので、見かけ上の相関が出ていました。このように、2 つの量の両方に効いている別の理由（第 3 の要因）があると、原因と結果の関係がなくても相関が出ます。' : '');
  }
  seg('cData', drawC);

  /* ================= ④-1 1 人ずつ記録 ================= */
  var rec = STUDY.xv.map(function (x, i) { return { x: x, y: STUDY.yv[i], name: NAMES[i] }; }), recN = 0;
  function recRender(focus) {
    var tb = $('recRows'), h = '';
    for (var i = 0; i < Math.min(recN + 1, 40); i++) {
      var d = rec[i], cur = i === recN;
      h += '<tr class="' + (cur ? 'cur' : 'done') + '"><td class="no">' + (i + 1) + '</td><td class="nm">' + d.name + '</td>' +
        '<td><input type="number" step="any" data-i="' + i + '" data-k="x" value="' + d.x + '" aria-label="' + d.name + 'の学習時間"></td>' +
        '<td><input type="number" step="any" data-i="' + i + '" data-k="y" value="' + d.y + '" aria-label="' + d.name + 'のテスト得点"></td>' +
        '<td>' + (cur ? '<button type="button" id="recBtn">記録</button>' : '✓') + '</td></tr>';
    }
    tb.innerHTML = h;
    $('recStatus').textContent = recN >= 40 ? '40 人全員を記録しました。' : 'No.' + (recN + 1) + ' ' + rec[recN].name + ' のデータを確認して、「記録」を押そう（Enter キーでも記録できます）。';
    if (focus) recFocus();
  }
  function recFocus() {                 /* 次の「記録」ボタンに Enter が効くように。ページはスクロールしない（表の枠の中だけ動かす） */
    var b = $('recBtn'); if (!b) return; var wrap = $('recWrap'), tr = b.closest('tr'), head = wrap.querySelector('thead').offsetHeight;
    if (tr.offsetTop + tr.offsetHeight > wrap.scrollTop + wrap.clientHeight) wrap.scrollTop = tr.offsetTop + tr.offsetHeight - wrap.clientHeight;
    else if (tr.offsetTop - head < wrap.scrollTop) wrap.scrollTop = Math.max(0, tr.offsetTop - head);
    b.focus({ preventScroll: true });
  }
  function recDo() { var d = rec[recN]; if (!isFinite(d.x) || !isFinite(d.y)) { TK.toast('学習時間とテスト得点の両方に数を入れてください'); return; } recN++; recRender(true); drawR(); }
  $('recRows').addEventListener('click', function (e) { if (e.target.id === 'recBtn') recDo(); });
  $('recRows').addEventListener('input', function (e) { var t = e.target; if (!t.dataset.i) return; rec[+t.dataset.i][t.dataset.k] = t.value.trim() === '' ? NaN : Number(t.value); drawR(); });
  $('recRows').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing && e.target.tagName === 'INPUT' && +e.target.dataset.i === recN) { e.preventDefault(); recDo(); } });
  $('recAll').addEventListener('click', function () { recN = 40; recRender(false); drawR(); });
  $('recReset').addEventListener('click', function () { rec = STUDY.xv.map(function (x, i) { return { x: x, y: STUDY.yv[i], name: NAMES[i] }; }); recN = 0; $('recWrap').scrollTop = 0; recRender(true); drawR(); });
  function drawR() {
    var t = pressed('recType'), a = rec.slice(0, recN).filter(function (d) { return isFinite(d.x) && isFinite(d.y); });
    var stack = t === 'hist' && $('recFig').clientWidth < 480; $('recFig').style.height = t === 'hist' ? (stack ? '520px' : '300px') : '340px';
    var cv = TK.canvas($('cvR')), ctx = cv.ctx;
    $('recN').innerHTML = recN + '<span class="u">/ 40 人</span>';
    $('recMx').innerHTML = a.length ? N.fmt(S.mean(a.map(function (d) { return d.x; })), 1) + '<span class="u">時間</span>' : '—';
    $('recMy').innerHTML = a.length ? N.fmt(S.mean(a.map(function (d) { return d.y; })), 1) + '<span class="u">点</span>' : '—';
    var xs = a.map(function (d) { return d.x; }), ys = a.map(function (d) { return d.y; });
    if (t === 'hist') {
      /* 横軸は最初から決めておく：学習時間 0〜12（12 より多い値は「12時間以上」）、テスト得点 0〜100 */
      var over = xs.some(function (v) { return v > 12; });
      var bx = P.bins(xs, { start: 0, width: 1, bins: 13 }), by = P.bins(ys, { start: 0, width: 10, bins: 10 });
      var ymax = Math.max(4, Math.ceil(Math.max.apply(null, bx.counts.concat(by.counts, [1])) / 4) * 4);
      var lx = function (k) { return k === 12 && over ? '12時間\n以上' : String(k); };
      var A1, A2;
      if (stack) { A1 = { x: 46, y: 26, w: cv.w - 62, h: cv.h / 2 - 82 }; A2 = { x: 46, y: cv.h / 2 + 26, w: cv.w - 62, h: cv.h / 2 - 82 }; }
      else { A1 = { x: 46, y: 26, w: cv.w / 2 - 62, h: cv.h - 82 }; A2 = { x: cv.w / 2 + 40, y: 26, w: cv.w / 2 - 56, h: cv.h - 82 }; }
      P.hist(ctx, A1, bx, { xlabel: STUDY.x, ylabel: '人数', ylabelGap: 32, color: C0, ymax: ymax, centerLabels: lx, xlabelGap: over ? 50 : 38 });
      P.hist(ctx, A2, by, { xlabel: STUDY.y, ylabel: '人数', ylabelGap: 32, color: C1, ymax: ymax, xlabelGap: 38 });
      if (!a.length) { ctx.font = TK.font(13); ctx.fillStyle = TK.COL.ink3; ctx.textAlign = 'center'; ctx.fillText('「記録」を押すと、柱が積み上がります', cv.w / 2, 12); }
    } else if (t === 'scatter') {
      if (a.length) P.scatter(ctx, { x: 62, y: 16, w: cv.w - 82, h: cv.h - 66 }, a.map(function (d) { return { x: d.x, y: d.y }; }), { xlabel: STUDY.x, ylabel: STUDY.y, xr: N.range(0, 12, 6), yr: N.range(0, 100, 5) });
      else msg(ctx, cv.w, cv.h, '「記録」を押すと、点が増えていきます');
    } else {
      if (a.length) { var half = cv.w / 2;
        P.boxes(ctx, { x: 52, y: 16, w: half - 70, h: cv.h - 64 }, [{ values: xs, name: '学習時間', color: C0 }], { ylabel: '時間/週', yr: N.range(0, 12, 6), labels: false, ylabelGap: 34, sub: function (g) { return g.values.length + ' 人'; } });
        P.boxes(ctx, { x: half + 48, y: 16, w: half - 66, h: cv.h - 64 }, [{ values: ys, name: 'テスト得点', color: C1 }], { ylabel: '点', yr: N.range(0, 100, 5), labels: false, ylabelGap: 34, sub: function (g) { return g.values.length + ' 人'; } }); }
      else msg(ctx, cv.w, cv.h, '「記録」を押すと、箱ひげ図ができていきます');
    }
    $('recRead').textContent = !a.length ? 'まだだれも記録していません。' : a.length < 10 ? a.length + ' 人では、まだ山の形ははっきりしません。' : a.length < 40 ? a.length + ' 人。だんだん山の形が見えてきました。' : '40 人全員。分布の形（どこに山があり、どこまで広がるか）を言葉で説明してみよう。';
  }
  seg('recType', drawR);

  /* ---------- 章を開いたときに描く ---------- */
  var DRAW = { '1': [drawG], '2': [drawH, drawM, drawB], '3': [drawS, drawE, drawC], '4': [drawR], '5': [] };
  var cur = '1';
  TK.chapters({ alias: { recordLab: '4-1' }, onShow: function (ch) { cur = ch; DRAW[ch].forEach(function (f) { f(); }); } });
  recRender(false); drawR();
  TK.secpin();
  var rt = null; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { DRAW[cur].forEach(function (f) { f(); }); }, 150); });
  window.TEST = { rec: function () { return recN; }, corr: S.corr };
})();
