/* =========================================================================
   データ分析を学ぼう（2026-12-20 作り直し）
   章：① 基礎：グラフの選び方　② 基礎：相関の程度（相関係数・検定）　③ 1 つの量の分布　④ 2 つの量の関係　⑤ 実際にデータをとると　⑥ まとめ（2026-12-21 に 6 章へ）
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

  /* ================= ② 基礎：相関の程度とは？（2026-12-21） ================= */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(R) { var u = 0; while (!u) u = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * R()); }
  function zs(a) { var m = S.mean(a), s = Math.sqrt(S.variance(a)) || 1; return a.map(function (v) { return (v - m) / s; }); }
  /* 相関係数がちょうど r になる n 個の点（x と、x と無関係な成分を r : √(1−r²) で混ぜる） */
  function makeR(r, n, seed) {
    var R = rng(seed), x = [], e = [], i;
    for (i = 0; i < n; i++) { x.push(gauss(R)); e.push(gauss(R)); }
    var zx = zs(x), me = S.mean(e); e = e.map(function (v) { return v - me; });
    var dot = 0; for (i = 0; i < n; i++) dot += e[i] * zx[i]; dot /= n;
    var ze = zs(e.map(function (v, k) { return v - dot * zx[k]; })), k2 = Math.sqrt(Math.max(0, 1 - r * r));
    return zx.map(function (v, k) { return { x: v, y: r * v + k2 * ze[k] }; });
  }
  function rColor(r) { return r > 0.001 ? C0 : r < -0.001 ? C1 : '#6a7380'; }
  function fmtR(r) { return (r < 0 ? '−' : '') + N.fmt(Math.abs(r), Math.abs(r) === 1 || r === 0 ? 0 : 1); }

  /* ②-1 9 つの散布図 */
  var R9 = [-1, -0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9, 1];
  $('rGrid').innerHTML = R9.map(function (r, i) {
    return '<div class="rcell"><b style="color:' + rColor(r) + '">r = ' + fmtR(r) + '</b><small>' + (Math.abs(r) === 1 ? 'すべての点が直線上' : TK.corrWord(r)) + '</small>' +
      '<div class="fig"><canvas id="cvR9' + i + '" role="img" aria-label="相関係数 ' + r + ' の散布図"></canvas></div></div>';
  }).join('');
  function drawMini(cv, pts, col) {
    var ctx = cv.ctx, pad = Math.max(6, cv.w * .07), xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var X = function (v) { return pad + (v - x0) / (x1 - x0 || 1) * (cv.w - 2 * pad); }, Y = function (v) { return cv.h - pad - (v - y0) / (y1 - y0 || 1) * (cv.h - 2 * pad); };
    var rad = Math.max(2, Math.min(4, cv.w / 40));
    pts.forEach(function (p) { ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), rad, 0, Math.PI * 2); ctx.fillStyle = TK.rgba(col, .85); ctx.fill(); });
  }
  function drawRGrid() { R9.forEach(function (r, i) { drawMini(TK.canvas($('cvR9' + i)), makeR(r, 30, 101 + i * 7), rColor(r)); }); }

  /* ②-1 スライダー */
  var rsSeed = 7;
  function drawRs() {
    var r = Number($('rSl').value); $('rOut').textContent = N.fmt(r, 2);
    var pts = makeR(r, 40, rsSeed).map(function (p) { return { x: 50 + 10 * p.x, y: 50 + 10 * p.y }; }), cv = TK.canvas($('cvRs'));
    P.scatter(cv.ctx, { x: 62, y: 16, w: cv.w - 82, h: cv.h - 66 }, pts, { xlabel: 'x（ある量）', ylabel: 'y（もう 1 つの量）', color: rColor(r), xr: N.range(20, 80, 6), yr: N.range(20, 80, 6) });
    $('rsMetrics').innerHTML = metric('相関係数 r', N.fmt(r, 2)) + metric('相関の強さ', Math.abs(r) === 1 ? '直線上' : TK.corrWord(r));
    $('rsBar').innerHTML = rbar(r);
    var a = Math.abs(r), dir = r > 0 ? '右上がり' : '右下がり';
    $('rsRead').innerHTML = '<b>読み取り方：</b>' + (a === 1 ? 'すべての点が' + dir + 'の直線の上にあります。実際のデータでは、まず見られません。' :
      a >= 0.7 ? '点が' + dir + 'の直線のまわりに、まとまって並んでいます（強い相関）。' :
      a >= 0.4 ? dir + 'の傾向が見えますが、直線からのずれも大きいです（中程度の相関）。' :
      a >= 0.2 ? 'よく見ると' + dir + 'ですが、散布図だけでは関係がはっきりしません（弱い相関）。' :
      '点がばらばらで、' + (a === 0 ? '' : 'ほぼ') + '傾向はありません（ほとんど相関がない）。') +
      '<br>同じ r でも「点を作り直す」と点の並びは変わります。r は並び方の<b>そろい方</b>を 1 つの数にまとめたものです。';
  }
  $('rSl').addEventListener('input', drawRs);
  $('rNew').addEventListener('click', function () { rsSeed += 13; drawRs(); });

  /* ②-1 このページの例の r */
  function drawRList() {
    function rOf(x, y) { return S.corr(x.map(function (v, i) { return [v, y[i]]; })); }
    var si = SOC.headers.indexOf('シュート数'), gi = SOC.headers.indexOf('ゴール数');
    var L = [['サッカー 18 チームの シュート数 と ゴール数', rOf(SOC.rows.map(function (r) { return r[si]; }), SOC.rows.map(function (r) { return r[gi]; })), '4-1'],
      ['学習時間 と テスト得点（40 人）', rOf(STUDY.xv, STUDY.yv), '4-2'],
      ['練習時間 と 100m 走の記録（40 人）', rOf(SPRINT.xv, SPRINT.yv), '4-2'],
      ['誕生月 と 通学時間（40 人）', rOf(BIRTH.xv, BIRTH.yv), '4-2'],
      ['気温 と アイスの売上（12 か月）', rOf(TEMP, ICE), '4-3'],
      ['アイスの売上 と 水の事故（12 か月）', rOf(ICE, ACC), '4-3']];
    $('rList').innerHTML = '<thead><tr><th class="l">データ</th><th>r</th><th class="l">めやす</th><th>見る節</th></tr></thead><tbody>' +
      L.map(function (x) { var no = '①②③④⑤⑥'.charAt(+x[2].charAt(0) - 1) + x[2].slice(1); return '<tr><td class="l">' + x[0] + '</td><td>' + N.fmt(x[1], 2) + '</td><td class="l">' + TK.corrWord(x[1]) + '</td><td><a href="#' + x[2] + '">' + no + '</a></td></tr>'; }).join('') + '</tbody>';
  }

  /* ②-2 r だけで判断しない */
  var GRIP = [28,35,31,40,26,33,38,30,36,29,42,34,27,37,32], WORDS = [55,44,59,48,57,68,70,66,50,52,63,61,62,73,71];
  var ELEC = [380,354,301,248,261,285,357,379,314,248,266,325];
  function drawP() {
    var k = pressed('pData'), cv = TK.canvas($('cvP')), A = { x: 66, y: 16, w: cv.w - 86, h: cv.h - 66 };
    $('pOutBox').hidden = k !== 'out';
    if (k === 'out') {
      var withO = $('pOut').checked, pts = GRIP.map(function (x, i) { return { x: x, y: WORDS[i] }; });
      var r0 = S.corr(pts.map(function (p) { return [p.x, p.y]; }));
      if (withO) pts.push({ x: 60, y: 98, color: TK.COLORS[2], name: '外れた 1 人' });
      var r = S.corr(pts.map(function (p) { return [p.x, p.y]; }));
      P.scatter(cv.ctx, A, pts, { xlabel: '握力（kg）', ylabel: '英単語テスト（点）', xr: N.range(20, 65, 5), yr: N.range(40, 100, 6), names: withO, reg: S.regression(pts.map(function (p) { return [p.x, p.y]; })) });
      $('pMetrics').innerHTML = metric('相関係数 r', N.fmt(r, 2)) + metric('人数', pts.length, '人');
      $('pRead').innerHTML = '<b>' + (withO ? '外れた 1 人を入れると r = ' + N.fmt(r, 2) + '（' + TK.corrWord(r) + '）' : '外れた 1 人を外すと r = ' + N.fmt(r0, 2) + '（' + TK.corrWord(r0) + '）') + '。</b>' +
        '15 人だけなら、握力と英単語テストの得点には関係がありません。そこに、握力も得点も飛びぬけて大きい 1 人が入るだけで、r は ' + N.fmt(r0, 2) + ' から ' + N.fmt(S.corr(GRIP.concat([60]).map(function (x, i) { return [x, WORDS.concat([98])[i]]; })), 2) + ' に変わります。' +
        '<br><b>注目点：</b>データが少ないほど、1 つの外れた値で r は大きく変わる。散布図で外れた点を見つけたら、その点がなぜ外れているか（入力ミスではないか）を確かめよう。';
    } else {
      var pts2 = TEMP.map(function (t, i) { return { x: t, y: ELEC[i], name: MONTHS[i] }; }), r2 = S.corr(pts2.map(function (p) { return [p.x, p.y]; }));
      P.scatter(cv.ctx, A, pts2, { xlabel: '月平均気温（℃）', ylabel: '家の電気の使用量（kWh）', xr: N.range(0, 30, 6), yr: N.range(200, 450, 5), names: cv.w > 420 });
      $('pMetrics').innerHTML = metric('相関係数 r', N.fmt(r2, 2)) + metric('相関の強さ', TK.corrWord(r2));
      $('pRead').innerHTML = '<b>r = ' + N.fmt(r2, 2) + '（' + TK.corrWord(r2) + '）。</b>でも散布図を見ると、気温が低い月（暖房）と高い月（冷房）に電気をたくさん使う「U の字」の関係がはっきりあります。' +
        '<br><b>注目点：</b>r は「直線的な関係」の強さだけを表す。曲がった関係があっても、r は 0 に近くなることがある。r を求める前に、必ず散布図をかこう。';
    }
  }
  seg('pData', drawP); $('pOut').addEventListener('change', drawP);

  /* ②-3 検定（3 つの場合） */
  var TCASE = {
    A: [[65,74,70,54,71,70,72,62,72,62,66,59,59,63,61,64,76,61,72,67], [61,63,56,62,57,63,53,64,52,57,56,51,51,56,60,54,60,55,51,76]],
    B: [[69,88,60,56,69,70,58,50,51,99,76,60,81,79,53,24,64,49,66,98], [97,62,50,75,55,63,73,42,54,46,86,46,40,74,29,60,70,57,56,24]],
    C: [[74,70,61,60,65], [56,49,59,64,62]]
  };
  var GN = ['試したグループ', '試さなかったグループ'];
  function pText(p) { return p < 0.0001 ? '0.0001 未満' : p < 0.01 ? String(Number(p.toPrecision(2))) : N.fmt(p, 3); }
  function drawT() {
    var k = pressed('tCase'), g = TCASE[k], w = S.welch(g[0], g[1]), d0 = S.describe(g[0]), d1 = S.describe(g[1]);
    /* ヒストグラム（上下に 2 つ。横軸をそろえる） */
    var cv = TK.canvas($('cvTh')), ctx = cv.ctx, hh = (cv.h - 24) / 2;
    var b0 = P.bins(g[0], { start: 20, width: 10, bins: 8 }), b1 = P.bins(g[1], { start: 20, width: 10, bins: 8 });
    var ym = Math.max(4, Math.ceil(Math.max.apply(null, b0.counts.concat(b1.counts)) * 1.35));
    [[b0, d0, C0, 0], [b1, d1, C1, 1]].forEach(function (x) {
      var top = 22 + x[3] * (hh + 2);
      P.hist(ctx, { x: 50, y: top, w: cv.w - 68, h: hh - 58 }, x[0], { xlabel: x[3] ? 'テスト得点（点）' : '', ylabel: '人数', ylabelGap: 32, color: x[2], ymax: ym, xlabelGap: 34,
        marks: [{ v: x[1].mean, color: '#c0392b', label: '平均値 ' + N.fmt(x[1].mean, 1), dy: 2, align: x[3] ? 'right' : 'left' }] });
      ctx.font = TK.font(13, true); ctx.fillStyle = x[2]; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(GN[x[3]] + '（' + x[1].n + ' 人）', 50, top - 6);
    });
    /* 箱ひげ図 */
    var cb = TK.canvas($('cvTb'));
    P.boxes(cb.ctx, { x: 64, y: 16, w: cb.w - 84, h: cb.h - 64 }, [{ values: g[0], name: '試した', color: C0 }, { values: g[1], name: '試さなかった', color: C1 }],
      { ylabel: 'テスト得点（点）', yr: N.range(20, 100, 8), labels: cb.w > 460, digits: 1, sub: function (gp) { return gp.values.length + ' 人'; } });
    $('tMetrics').innerHTML = metric('平均の差', N.fmt(w.diff, 1), '点') + metric('標準偏差（散らばり）', N.fmt(d0.sd, 1) + '・' + N.fmt(d1.sd, 1), '点') + metric('人数', d0.n + '・' + d1.n, '人') + metric('p 値', pText(w.p));
    var inv = 1 / w.p, chance = w.p < 0.0001 ? '1 万回に 1 回より少ない' : '約 ' + Math.max(2, inv >= 100 ? Number(inv.toPrecision(2)) : Math.round(inv)) + ' 回に 1 回';
    $('tVerdict').innerHTML = w.p < 0.05 ?
      '<div class="verdict"><h4>差がある、と考えてよい（p &lt; 0.05）</h4><p>もし本当は差がないとしたら、偶然これだけの差が出るのは ' + chance + '。めったに起きないので「差がある」と判断します。</p></div>' :
      '<div class="verdict no"><h4>差がある、とは言えない（p ≧ 0.05）</h4><p>もし本当は差がないとしても、偶然これくらいの差が出るのは ' + chance + '。偶然の範囲と区別できません。「差がない」と証明できたわけではありません。</p></div>';
    var t = '<b>読み取り方：</b>';
    if (k === 'A') t += '2 つの山がはっきり分かれ、箱もほとんど重なっていません。平均の差（' + N.fmt(w.diff, 1) + ' 点）が、散らばり（標準偏差 約 ' + N.fmt((d0.sd + d1.sd) / 2, 0) + ' 点）にくらべて大きいので、偶然では起こりにくい差です。';
    else if (k === 'B') t += '平均の差は A とほぼ同じ ' + N.fmt(w.diff, 1) + ' 点ですが、散らばりが大きく（標準偏差 約 ' + N.fmt((d0.sd + d1.sd) / 2, 0) + ' 点）、2 つの山と箱が大きく重なっています。このくらいの差は、たまたまの人の選ばれ方でも出てしまいます。';
    else t += '平均の差も散らばりも A とほぼ同じですが、' + d0.n + ' 人ずつしかいません。人数が少ないと、たまたま得点の高い人・低い人が入っただけで平均が大きく動くので、同じ差でも偶然と区別しにくくなります。';
    t += '<br><b>まとめ：</b>p 値は「平均の差の大きさ」「散らばり」「人数」の 3 つで決まります。差が大きいほど、散らばりが小さいほど、人数が多いほど、p 値は小さくなります。だから、平均値だけでなく、ヒストグラムや箱ひげ図で散らばりを見ることが大切です。';
    $('tRead').innerHTML = t;
  }
  seg('tCase', function () { drawT(); shReset(); });

  /* ②-4 名札をまぜてくり返す（並べかえ検定） */
  var sh = { diffs: [], R: rng(2026) };
  function shReset() { sh = { diffs: [], R: rng(2026) }; drawSh(); }
  function shRun(n) {
    var g = TCASE[pressed('tCase')], all = g[0].concat(g[1]), n1 = g[0].length;
    for (var t = 0; t < n; t++) {
      for (var i = all.length - 1; i > 0; i--) { var j = Math.floor(sh.R() * (i + 1)), x = all[i]; all[i] = all[j]; all[j] = x; }
      var s1 = 0, s2 = 0; for (i = 0; i < all.length; i++) { if (i < n1) s1 += all[i]; else s2 += all[i]; }
      sh.diffs.push(s1 / n1 - s2 / (all.length - n1));
    }
    drawSh();
  }
  function drawSh() {
    var k = pressed('tCase'), g = TCASE[k], w = S.welch(g[0], g[1]), obs = Math.abs(w.diff), cv = TK.canvas($('cvSh')), ctx = cv.ctx;
    $('sCaseLbl').textContent = '使うデータ：②-3 の ' + k;
    var se = Math.sqrt(S.uvar(g[0]) / g[0].length + S.uvar(g[1]) / g[1].length), L = Math.max(obs * 1.3, se * 4);
    var xr = N.range(-L, L, 6), A = { x: 56, y: 26, w: cv.w - 76, h: cv.h - 76 }, nb = cv.w < 480 ? 24 : 36, bw = (xr.hi - xr.lo) / nb;
    var cnt = new Array(nb).fill(0); sh.diffs.forEach(function (d) { var i = Math.floor((d - xr.lo) / bw); if (i >= 0 && i < nb) cnt[i]++; });
    var yr = N.range(0, Math.max(4, Math.max.apply(null, cnt)), 4);
    var fr = P.frame(ctx, A, xr, yr, { xlabel: '名札をまぜたときの平均の差（点）', ylabel: '回数', ylabelGap: 40, yfmt: function (v) { return String(Math.round(v)); } });
    ctx.save();
    cnt.forEach(function (c, i) { if (!c) return; var a = xr.lo + i * bw, mid = a + bw / 2, x0 = fr.X(a), x1 = fr.X(a + bw), out = Math.abs(mid) >= obs;
      ctx.fillStyle = out ? TK.rgba(TK.COLORS[2], .75) : TK.rgba('#6a7380', .35); ctx.fillRect(x0, fr.Y(c), x1 - x0 - .5, fr.Y(0) - fr.Y(c)); });
    [-obs, obs].forEach(function (v, i) { if (v < xr.lo || v > xr.hi) return; var x = fr.X(v); ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, A.y); ctx.lineTo(x, A.y + A.h); ctx.stroke();
      ctx.font = TK.font(12, true); ctx.fillStyle = '#c0392b'; ctx.textBaseline = 'bottom'; ctx.textAlign = i ? 'right' : 'left'; ctx.fillText(i ? '実際の差 +' + N.fmt(obs, 1) : '−' + N.fmt(obs, 1), x + (i ? -4 : 4), A.y - 4); });
    if (!sh.diffs.length) { ctx.font = TK.font(14); ctx.fillStyle = TK.COL.ink3; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('「まぜる」を押すと、ここにヒストグラムができます', A.x + A.w / 2, A.y + A.h / 2); }
    ctx.restore();
    var n = sh.diffs.length, k2 = sh.diffs.filter(function (d) { return Math.abs(d) >= obs - 1e-9; }).length;
    $('shMetrics').innerHTML = metric('まぜた回数', n, '回') + metric('実際の差より外側', k2, '回') + metric('外側の割合', n ? N.fmt(k2 / n, 3) : '—') + metric('②-3 の p 値（t 検定）', pText(w.p));
    $('shRead').innerHTML = '<b>読み取り方：</b>' + (!n ? '名札をまぜて配り直すと、偶然だけでも少しは平均に差が出ます。その差がどのくらいの大きさになるかを、くり返して調べます。' :
      n + ' 回まぜたうち、実際の差（' + N.fmt(obs, 1) + ' 点）以上に差が開いたのは ' + k2 + ' 回（割合 ' + N.fmt(k2 / n, 3) + '）。' +
      (k2 === 0 ? n + ' 回まぜても 1 回も出ません。偶然だけでは、まず起きない差です。' : 'この割合が、t 検定の p 値（' + pText(w.p) + '）とだいたい同じになります。') +
      (n < 300 ? 'まぜる回数を増やすと、割合が落ち着いてきます。' : '')) +
      '<br>灰色の柱が「偶然だけで出る差」の分布です。0 のまわりに山ができます。オレンジの柱が、実際の差より外側に出た回です。';
  }
  $('sh1').addEventListener('click', function () { shRun(1); });
  $('sh100').addEventListener('click', function () { shRun(100); });
  $('sh1000').addEventListener('click', function () { shRun(1000); });
  $('shReset').addEventListener('click', shReset);

  /* ================= ③-1 ヒストグラムと階級幅 ================= */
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

  /* ================= ③-2 平均値・中央値・最頻値 ================= */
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

  /* ================= ③-3 箱ひげ図と四分位数 ================= */
  var CL1 = [35,42,48,52,55,58,60,62,64,66,68,70,72,75,78,82,86,90,94,98], CL2 = [52,56,58,60,61,62,63,64,65,66,67,67,68,69,70,71,73,75,78,82];
  function drawB() {
    var cv = TK.canvas($('cvB'));
    P.boxes(cv.ctx, { x: 64, y: 16, w: cv.w - 84, h: cv.h - 64 }, [{ values: CL1, name: '1 組', color: C0 }, { values: CL2, name: '2 組', color: C1 }],
      { ylabel: 'テスト得点（点）', yr: N.range(30, 100, 7), dots: $('bDots').checked, labels: $('bLabels').checked && cv.w > 420, digits: 1, sub: function (g) { return g.values.length + ' 人'; } });
    var q1 = S.quartiles(CL1), q2 = S.quartiles(CL2);
    $('bTable').innerHTML = '<table class="mini"><thead><tr><th class="l"></th><th>最小値</th><th>第1四分位数</th><th>中央値</th><th>第3四分位数</th><th>最大値</th><th>四分位範囲</th></tr></thead><tbody>' +
      [['1 組', q1, C0], ['2 組', q2, C1]].map(function (r) { var q = r[1]; return '<tr><td class="l" style="color:' + r[2] + ';font-weight:800">' + r[0] + '</td>' + [q.min, q.q1, q.q2, q.q3, q.max, q.q3 - q.q1].map(function (v) { return '<td>' + N.fmt(v, 1).replace(/\.0$/, '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    $('bRead').innerHTML = '<b>読み取り方：</b>中央値は 1 組 ' + N.fmt(q1.q2, 0) + ' 点、2 組 ' + N.fmt(q2.q2, 0) + ' 点とほぼ同じです。でも四分位範囲（箱の長さ）は 1 組 ' + N.fmt(q1.q3 - q1.q1, 1) + ' 点、2 組 ' + N.fmt(q2.q3 - q2.q1, 1) + ' 点。2 組は真ん中の半分の人がせまい範囲に集まり、1 組は得点が大きく散らばっています。' +
      '<br>四分位数の求め方：小さい順に並べて、全体の中央値（第 2 四分位数）で前半と後半に分け、前半の中央値が第 1 四分位数、後半の中央値が第 3 四分位数（データの数が奇数なら、真ん中の値はどちらにも入れない）。' +
      '<br>2 つのグループの平均の差が偶然かどうかは、<a href="#2-3">②-3 の検定</a>で調べられます。';
  }
  $('bDots').addEventListener('change', drawB); $('bLabels').addEventListener('change', drawB);

  /* ================= ④-1 散布図と相関係数（サッカー） ================= */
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

  /* ================= ④-2 正・負・なし ================= */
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

  /* ================= ④-3 相関と因果 ================= */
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

  /* ================= ⑤-1 1 人ずつ記録 ================= */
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
  var DRAW = { '1': [drawG], '2': [drawRGrid, drawRs, drawRList, drawP, drawT, drawSh], '3': [drawH, drawM, drawB], '4': [drawS, drawE, drawC], '5': [drawR], '6': [] };
  var cur = '1';
  TK.chapters({ alias: { recordLab: '5-1' }, onShow: function (ch) { cur = ch; DRAW[ch].forEach(function (f) { f(); }); } });
  recRender(false); drawR();
  TK.secpin();
  TK.splitters('.grid2', { bp: 900 });
  window.addEventListener('tk-split', function () { DRAW[cur].forEach(function (f) { f(); }); });
  var rt = null; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { DRAW[cur].forEach(function (f) { f(); }); }, 150); });
  window.TEST = { rec: function () { return recN; }, corr: S.corr };
})();
