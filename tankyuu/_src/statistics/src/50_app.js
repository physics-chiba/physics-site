/* =========================================================================
   データ分析を学ぼう（2026-12-20 作り直し）
   章：① 数学的背景とグラフの種類　② 相関係数と仮説検定（p 値）　③ 1 つの量の分布　④ 2 つの量の関係　⑤ 実際にデータをとると　⑥ アンケートの人数と不確かさ　⑦ まとめ（2026-12-21 に 7 章へ）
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
  var SALES = [42,38,51,47,55,60,72,80,58,52,49,66];   /* ある会社の 1 年の売上（百万円・説明のために作ったデータ） */
  var ICE = [23,23,14,41,51,55,61,55,52,51,33,13], ACC = [2,0,2,4,6,5,10,9,5,5,3,0];   /* 相関係数が 0.9 前後になるように作った（2026-12-21） */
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


  /* ---------- 右に出す実際のデータの表（2026-12-21） ----------
     heads：列の名前、rows：行（文字か数）、o.hx・o.hy：色をつける列（横軸・縦軸／見ている列）、o.rowCls(i)：行の class */
  function dtable(id, heads, rows, o) {
    o = o || {};
    var cl = function (j) { return (j === o.hx ? 'hx' : j === o.hy ? 'hy' : '') + (o.left && o.left.indexOf(j) >= 0 ? ' l' : ''); };
    var h = '<div class="tblwrap"><table class="tbl"><thead><tr>' + heads.map(function (t, j) { return '<th class="' + cl(j) + '">' + t + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r, i) { var rc = o.rowCls ? o.rowCls(i) : ''; h += '<tr' + (rc ? ' class="' + rc + '"' : '') + '>' + r.map(function (v, j) { return '<td class="' + cl(j) + '">' + v + '</td>'; }).join('') + '</tr>'; });
    $(id).innerHTML = h + '</tbody></table></div>';
  }
  function people(cols) { return NAMES.map(function (nm, i) { return [i + 1, nm].concat(cols.map(function (c) { return c[i]; })); }); }

  /* ================= ①-2 データの種類とグラフ（①-1 は「このページ全体で学ぶこと」） ================= */
  var JUDGE = {
    sales: { line: ['mid', 'まあまあ', '月ごとの変化の流れは読める。でも売上は、その月に売れた「量」の合計なので、棒の長さでくらべる方が自然。'],
            bar: ['good', '合う', '月ごとの売上（その月の量の合計）を、棒の長さでくらべられる。8 月と 12 月に多いことがひと目で分かる。'],
            hist: ['bad', '合わない', '売上の大きさで区切ると、どの月の売上なのか（月の順番）が消えてしまう。'],
            scatter: ['mid', 'まあまあ', '点だけだと、月ごとの量の大きさがくらべにくい。'] },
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
    var A = { x: 62, y: 18, w: w - 82, h: h - 70 }, j = JUDGE[d][t]; markBest('gType', JUDGE[d]);
    if (d === 'temp' || d === 'sales') {           /* 12 か月の値（気温・売上） */
      var SER = d === 'temp' ? TEMP : SALES, ylab = d === 'temp' ? '気温（℃）' : '売上（百万円）', yr = d === 'temp' ? N.range(0, 30, 6) : N.range(0, 100, 5);
      if (t === 'line' || t === 'bar' || t === 'scatter') {
        var xr = { lo: -.5, hi: 11.5, ticks: w < 560 ? [0,2,4,6,8,10] : [0,1,2,3,4,5,6,7,8,9,10,11], step: 1 };
        var g = P.frame(ctx, A, xr, yr, { ylabel: ylab, xfmt: function (v) { return (v + 1) + '月'; }, tickPx: w < 480 ? 10 : 12 });
        ctx.save();
        if (t === 'bar') SER.forEach(function (v, i) { var x = g.X(i), bw = A.w / 12 * .6; ctx.fillStyle = TK.rgba(C0, .3); ctx.strokeStyle = C0; ctx.fillRect(x - bw / 2, g.Y(v), bw, g.Y(0) - g.Y(v)); ctx.strokeRect(x - bw / 2, g.Y(v), bw, g.Y(0) - g.Y(v)); });
        if (t === 'line') { ctx.strokeStyle = C0; ctx.lineWidth = 2.5; ctx.beginPath(); SER.forEach(function (v, i) { if (i) ctx.lineTo(g.X(i), g.Y(v)); else ctx.moveTo(g.X(i), g.Y(v)); }); ctx.stroke(); }
        if (t !== 'bar') SER.forEach(function (v, i) { ctx.beginPath(); ctx.arc(g.X(i), g.Y(v), 4.5, 0, Math.PI * 2); ctx.fillStyle = C0; ctx.fill(); });
        ctx.restore();
      } else { P.hist(ctx, A, d === 'temp' ? P.bins(TEMP, { start: 0, width: 5, bins: 6 }) : P.bins(SALES, { start: 30, width: 10, bins: 6 }), { xlabel: ylab, ylabel: '月の数', color: C0, ymax: 4 }); }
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
      '<p class="note" style="margin-top:10px">どのデータにも「合う」グラフが 1 つあります。5 つのデータすべてで探してみよう。</p>';
    if (d === 'temp') dtable('gTbl', ['月', '気温（℃）'], MONTHS.map(function (m, i) { return [m, TEMP[i]]; }), { hx: 1 });
    else if (d === 'sales') dtable('gTbl', ['月', '売上（百万円）'], MONTHS.map(function (m, i) { return [m, SALES[i]]; }), { hx: 1 });
    else if (d === 'subj') dtable('gTbl', ['教科', '人数（人）'], SUBJ.map(function (x) { return [x[0], x[1]]; }), { hx: 1, left: [0] });
    else if (d === 'hours') dtable('gTbl', ['No.', '名前', '学習時間（時間/週）'], people([STUDY.xv]), { hx: 2, left: [1] });
    else dtable('gTbl', ['No.', '名前', '学習時間（時間/週）', 'テスト得点（点）'], people([STUDY.xv, STUDY.yv]), { hx: 2, hy: 3, left: [1] });
  }
  seg('gData', drawG); seg('gType', drawG);

  /* ================= ①-3 データの種類とグラフ（自然科学）（2026-12-23） =================
     自由落下（一次関数）・振り子（10 回測定、エラーバー＝標準偏差、T か T² を一次関数で）・熱湯の冷め方（指数関数）。説明のために作ったデータ */
  var NF = { t: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1.0], v: [0.00, 0.97, 1.95, 2.98, 3.91, 4.81, 5.90, 6.84, 7.83, 8.83, 9.81] };
  var NP = { L: [.2, .4, .6, .8, 1.0], T: [[0.94,0.92,0.90,0.87,0.86,0.91,0.95,0.90,0.89,0.92], [1.21,1.26,1.29,1.30,1.26,1.28,1.28,1.30,1.22,1.29],
    [1.49,1.45,1.53,1.52,1.59,1.58,1.51,1.59,1.51,1.55], [1.78,1.80,1.83,1.82,1.81,1.82,1.81,1.77,1.77,1.78], [2.03,2.00,2.10,1.97,1.96,2.04,2.06,2.03,2.04,2.06]] };
  var NC = { t: [0,5,10,15,20,25,30,35,40,45,50,55,60], T: [90.0,76.3,65.8,57.6,49.8,44.5,39.9,36.0,33.3,30.7,29.3,27.1,25.4], room: 20 };
  var NBG = {
    fall: '<b>物理的背景：</b>空気の抵抗が小さければ、落ちる物体の速度は時間に比例して大きくなります（v = g t、g は重力加速度で約 9.8 m/s²）。だから、時間と速度のグラフは原点を通る直線（一次関数）になるはずです。詳しくはこちら：<a href="https://examist.jp/physics/mechanics/jiyurakka-nageage-nageoroshi/" target="_blank" rel="noopener">受験の月「自由落下・鉛直投げ下ろし・鉛直投げ上げ」</a>・<a href="../mechanics/basics-of-motion-on-plane.html">このサイトの「一次元運動と平面運動」</a>',
    pend: '<b>物理的背景：</b>小さく振らせた振り子の 1 往復の時間（周期 T）は、おもりの重さや振れ幅によらず、長さ L だけで決まります（T = 2π√(L / g)）。T は L の平方根に比例するので、両辺を 2 乗した T² = (4π² / g) L のように、<b>T² と L のグラフが原点を通る直線（一次関数）</b>になります。そこで縦軸を T² にしています。0.2 m きざみで 1.0 m までの 5 つの長さで、10 回ずつ測りました。詳しくはこちら：<a href="../mechanics/simple-harmonic-motion.html">このサイトの「単振動」（単振り子）</a>・<a href="https://ja.wikipedia.org/wiki/%E6%8C%AF%E3%82%8A%E5%AD%90" target="_blank" rel="noopener">Wikipedia「振り子」</a>',
    cool: '<b>物理的背景：</b>コップに入った 100 g・90 ℃ のお湯は、室温（20 ℃）との温度差が大きいほど速く冷めます。温度差は、同じ時間がたつごとに同じ割合で小さくなる（指数関数 T = 20 + A e<sup>−kt</sup>）ので、冷め方はだんだんゆっくりになります（ニュートンの冷却の法則）。詳しくはこちら：<a href="https://ja.wikipedia.org/wiki/%E3%83%8B%E3%83%A5%E3%83%BC%E3%83%88%E3%83%B3%E3%81%AE%E5%86%B7%E5%8D%B4%E3%81%AE%E6%B3%95%E5%89%87" target="_blank" rel="noopener">Wikipedia「ニュートンの冷却の法則」</a>（式は大学の内容もふくみます）'
  };
  var NJ = {
    fall: { line: ['bad', '合わない', '点と点を線で結ぶと、測定のずれまでつないでしまい、本当の関係（比例）とちがう折れた線になる。実験では、点に近い線（近似曲線）を 1 本引く。'],
      bar: ['bad', '合わない', '時間は連続して変わる量。棒で区切ると、速度がどう増えていくかが読みにくい。'],
      hist: ['bad', '合わない', '速度の大きさで区切ると、時間との関係が消えてしまう。'],
      scatter: ['mid', 'まあまあ', '時間と速度の関係は見えるが、どんな式で表せるか（比例か）までは分からない。'],
      fit: ['good', '合う', '点が直線に並ぶので、一次関数 v = a t + b でフィッティングできる。傾き a が重力加速度 g（約 9.8 m/s²）になる。'] },
    pend: { line: ['bad', '合わない', '平均値を線で結ぶと、測定のずれまでつないでしまう。実験では、点を結ばずに、点に近い線（近似曲線）を 1 本引く。'],
      bar: ['bad', '合わない', '長さは連続して変わる量。棒にすると関係の形が読みにくい。'],
      hist: ['bad', '合わない', '50 回の測定値を T² の大きさで区切ると、長さとの関係が消えてしまう。'],
      scatter: ['mid', 'まあまあ', '50 回の測定が全部見え、ばらつきも分かる。でも、関係の式までは分からない。'],
      fit: ['mid', 'まあまあ', '平均値と近似直線で関係は分かるが、1 つ 1 つの平均値がどのくらい確かか（測定の散らばり）が分からない。'],
      err: ['good', '合う', '10 回測った平均値と、その散らばり（標準偏差）をエラーバーで示し、近似直線を引く。関係の式と、測定の確かさの両方が分かる。'] },
    cool: { line: ['bad', '合わない', '点と点をまっすぐ結ぶと、測定のずれまでつないでしまい、本当のなめらかな冷め方とちがう。実験では、点に近い線（近似曲線）を 1 本引く。'],
      bar: ['bad', '合わない', '時間は連続して変わる量。棒で区切ると、冷め方の形が読みにくい。'],
      hist: ['bad', '合わない', '温度の大きさで区切ると、時間との関係が消えてしまう。'],
      scatter: ['mid', 'まあまあ', '冷め方は見えるが、どんな式で冷めるかは分からない。'],
      fit: ['good', '合う', '室温との温度差が同じ割合で減っていく指数関数 T = 20 + A e<sup>−kt</sup> でフィッティングできる。冷め方の速さ k が求まる。'] }
  };
  function markBest(id, J) {                   /* ◎（合う）グラフのボタンに .best */
    [].forEach.call(document.querySelectorAll('#' + id + ' button'), function (b) { b.classList.toggle('best', !!J[b.dataset.k] && J[b.dataset.k][0] === 'good'); });
  }
  function sdN(a) { return Math.sqrt(S.variance(a)); }        /* 標準偏差（n で割る：数学Ⅰと同じ） */
  function drawN() {
    var d = pressed('nData'), cv = TK.canvas($('cvN')), ctx = cv.ctx, w = cv.w, h = cv.h;
    var errB = document.querySelector('#nType button[data-k="err"]');
    errB.hidden = d !== 'pend';                    /* エラーバーは 10 回測った振り子だけ */
    if (d !== 'pend' && errB.getAttribute('aria-pressed') === 'true') { errB.setAttribute('aria-pressed', 'false'); document.querySelector('#nType button[data-k="fit"]').setAttribute('aria-pressed', 'true'); }
    var t = pressed('nType');
    var A = { x: 62, y: 20, w: w - 82, h: h - 72 }, j = NJ[d][t], sq = d === 'pend';   /* 振り子は縦軸 T² だけ */
    markBest('nType', NJ[d]); $('nBg').innerHTML = NBG[d];
    /* x・y の組（振り子は平均値。散布図とヒストグラムは 50 回全部） */
    var X, Y, raw = null, sds = null, xr, yr, xl, yl, ylab;
    if (d === 'fall') { X = NF.t; Y = NF.v; xr = { lo: 0, hi: 1.0, ticks: [0, .2, .4, .6, .8, 1.0], step: .2 }; yr = N.range(0, 10, 5); xl = '時間 t（s）'; yl = '速度 v（m/s）'; }
    else if (d === 'cool') { X = NC.t; Y = NC.T; xr = { lo: 0, hi: 60, ticks: [0, 10, 20, 30, 40, 50, 60], step: 10 }; yr = N.range(0, 100, 5); xl = '時間 t（分）'; yl = '温度 T（℃）'; }
    else {
      var vals = NP.T.map(function (row) { return row.map(function (v) { return sq ? v * v : v; }); });
      X = NP.L; Y = vals.map(function (r) { return S.mean(r); }); sds = vals.map(sdN); raw = vals;
      xr = { lo: 0, hi: 1.2, ticks: [0, .2, .4, .6, .8, 1.0, 1.2], step: .2 }; yr = sq ? N.range(0, 4.5, 5) : N.range(0, 2.5, 5); xl = '振り子の長さ L（m）'; yl = sq ? '周期の 2 乗 T²（s²）' : '周期 T（s）';
    }
    var fit = null;
    if (t === 'fit' || t === 'err') {
      if (d === 'cool') { var P2 = X.map(function (x, i) { return [x, Math.log(Y[i] - NC.room)]; }), rg = S.regression(P2); fit = { k: -rg.a, A: Math.exp(rg.b), f: function (x) { return NC.room + Math.exp(rg.b) * Math.exp(rg.a * x); } }; }
      else { var rg2 = S.regression(X.map(function (x, i) { return [x, Y[i]]; })); fit = { a: rg2.a, b: rg2.b, f: function (x) { return rg2.a * x + rg2.b; } }; }
    }
    var fmtX = function (v) { return d === 'cool' ? String(v) : N.fmt(v, 1); };
    if (t === 'hist') {
      var hv = raw ? [].concat.apply([], raw) : Y, lo = Math.min.apply(null, hv), hi = Math.max.apply(null, hv), bw = N.step(hi - lo, 7);
      P.hist(ctx, A, P.bins(hv, { start: Math.floor(lo / bw) * bw, width: bw }), { xlabel: yl, ylabel: raw ? '回数' : '個数', color: C0 });
    } else {
      var g = P.frame(ctx, A, xr, yr, { xlabel: xl, ylabel: yl, xgrid: t !== 'bar', xfmt: fmtX, tickPx: w < 480 ? 10 : 12 });
      ctx.save(); ctx.beginPath(); ctx.rect(A.x, A.y - 2, A.w + 2, A.h + 4); ctx.clip();
      if (t === 'bar') { var bwp = Math.min(40, A.w / X.length * .6); X.forEach(function (x, i) { var xx = g.X(x); ctx.fillStyle = TK.rgba(C0, .3); ctx.strokeStyle = C0; ctx.fillRect(xx - bwp / 2, g.Y(Y[i]), bwp, g.Y(0) - g.Y(Y[i])); ctx.strokeRect(xx - bwp / 2, g.Y(Y[i]), bwp, g.Y(0) - g.Y(Y[i])); }); }
      if (t === 'line') { ctx.strokeStyle = C0; ctx.lineWidth = 2.5; ctx.beginPath(); X.forEach(function (x, i) { if (i) ctx.lineTo(g.X(x), g.Y(Y[i])); else ctx.moveTo(g.X(x), g.Y(Y[i])); }); ctx.stroke(); }
      if (fit) {
        /* 残差（点と近似曲線の縦のずれ）を灰色の線で */
        ctx.strokeStyle = 'rgba(106,115,128,.75)'; ctx.lineWidth = 1.5; X.forEach(function (x, i) { ctx.beginPath(); ctx.moveTo(g.X(x), g.Y(Y[i])); ctx.lineTo(g.X(x), g.Y(fit.f(x))); ctx.stroke(); });
        ctx.strokeStyle = TK.COLORS[3]; ctx.lineWidth = 2.5; ctx.beginPath();
        for (var k = 0; k <= 120; k++) { var xv = xr.lo + (xr.hi - xr.lo) * k / 120, yv = fit.f(xv); if (k) ctx.lineTo(g.X(xv), g.Y(yv)); else ctx.moveTo(g.X(xv), g.Y(yv)); } ctx.stroke();
      }
      if (t === 'err' && sds) {                 /* エラーバー：平均値 ± 標準偏差、両はしに棒 */
        ctx.strokeStyle = '#14171c'; ctx.lineWidth = 1.8;
        X.forEach(function (x, i) { var xx = g.X(x), y1 = g.Y(Y[i] - sds[i]), y2 = g.Y(Y[i] + sds[i]); ctx.beginPath(); ctx.moveTo(xx, y1); ctx.lineTo(xx, y2); ctx.moveTo(xx - 7, y1); ctx.lineTo(xx + 7, y1); ctx.moveTo(xx - 7, y2); ctx.lineTo(xx + 7, y2); ctx.stroke(); });
      }
      if (t === 'scatter' && raw) raw.forEach(function (r, i) { r.forEach(function (v) { ctx.beginPath(); ctx.arc(g.X(X[i]), g.Y(v), 3.6, 0, Math.PI * 2); ctx.fillStyle = TK.rgba(C0, .45); ctx.fill(); }); });
      else if (t !== 'bar') X.forEach(function (x, i) { ctx.beginPath(); ctx.arc(g.X(x), g.Y(Y[i]), t === 'err' && sds ? 3 : 4.5, 0, Math.PI * 2);   /* エラーバーが見えるよう、点を小さく */ ctx.fillStyle = C0; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke(); });
      ctx.restore();
      if (fit) {                                /* 近似曲線の式 */
        var eq = d === 'cool' ? 'T = 20 + ' + N.fmt(fit.A, 1) + ' e^(−' + N.fmt(fit.k, 3) + ' t)' : (d === 'fall' ? 'v = ' : sq ? 'T² = ' : 'T = ') + N.fmt(fit.a, 2) + (d === 'fall' ? ' t ' : ' L ') + (fit.b < 0 ? '− ' : '+ ') + N.fmt(Math.abs(fit.b), 2);
        ctx.font = TK.font(12.5, true); var lab = '近似曲線：' + eq; if (ctx.measureText(lab).width > A.w - 60) lab = eq;   /* せまいときは式だけ */
        var tw = ctx.measureText(lab).width, ex = d === 'cool' ? A.x + A.w - tw - 8 : A.x + 8, ey = A.y + 6;
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(ex - 4, ey - 2, tw + 8, 18); ctx.fillStyle = TK.COLORS[3]; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(lab, ex, ey);
      }
    }
    $('nCap').textContent = t === 'err' && sds ? '黒い縦の線（エラーバー）＝平均値 ± 標準偏差（10 回の測定）。灰色の線＝点と近似直線のずれ（残差）。' : fit ? '灰色の縦の線＝点と近似曲線のずれ（残差）。この 2 乗の合計がいちばん小さくなるように線を決めています（最小二乗法）。' :
      t === 'scatter' && raw ? '点 1 つが 1 回の測定（50 回）。' : '';
    $('nJudge').innerHTML = '<div class="judge ' + j[0] + '"><span class="mark">' + (j[0] === 'good' ? '◎' : j[0] === 'mid' ? '△' : '×') + '</span><h4>' + j[1] + '</h4><p>' + j[2] + '</p></div>';
    /* データの表 */
    if (d === 'fall') dtable('nTbl', ['時間 t（s）', '速度 v（m/s）'], NF.t.map(function (x, i) { return [N.fmt(x, 1), N.fmt(NF.v[i], 2)]; }), { hx: 0, hy: 1 });
    else if (d === 'cool') dtable('nTbl', ['時間 t（分）', '温度 T（℃）'], NC.t.map(function (x, i) { return [x, N.fmt(NC.T[i], 1)]; }), { hx: 0, hy: 1 });
    else dtable('nTbl', ['長さ L（m）', '10 回測った周期 T（s）', 'T² の平均（s²）', 'T² の標準偏差'],
      NP.L.map(function (x, i) { return [N.fmt(x, 1), '<small>' + NP.T[i].map(function (v) { return v.toFixed(2); }).join('　') + '</small>', N.fmt(Y[i], sq ? 3 : 3), N.fmt(sds[i], 3)]; }), { hx: 0, hy: 2, left: [1] });
    /* 読み取り方 */
    var r = '<b>読み取り方：</b>';
    if (!fit) r += 'グラフの種類を「散布図と近似曲線」にすると、データにいちばん合う式（近似曲線）が求まります。';
    else if (d === 'fall') r += '近似直線は v = ' + N.fmt(fit.a, 2) + ' t ' + (fit.b < 0 ? '− ' : '+ ') + N.fmt(Math.abs(fit.b), 2) + '。傾き ' + N.fmt(fit.a, 2) + ' m/s² が重力加速度 g です（本当の値は約 9.8 m/s²）。切片はほぼ 0 で、原点を通る比例の関係です。';
    else if (d === 'cool') r += '近似曲線は T = 20 + ' + N.fmt(fit.A, 1) + ' e<sup>−' + N.fmt(fit.k, 3) + ' t</sup>。k = ' + N.fmt(fit.k, 3) + '（1 分あたり）が冷め方の速さで、室温との温度差は約 ' + N.fmt(Math.LN2 / fit.k, 0) + ' 分ごとに半分になります。指数関数のフィッティングは、温度差の対数（log）をとって直線にしてから最小二乗法を使いました。';
    else if (sq) r += '近似直線は T² = ' + N.fmt(fit.a, 2) + ' L ' + (fit.b < 0 ? '− ' : '+ ') + N.fmt(Math.abs(fit.b), 2) + '。点がほぼ直線の上に並びます（縦軸を T にすると点は少し曲がって並びます。どの量を軸にとるかは、物理の考え（理論）から決めます）。T² = (4π² / g) L なので、傾きから g = 4π² ÷ ' + N.fmt(fit.a, 2) + ' ≒ ' + N.fmt(4 * Math.PI * Math.PI / fit.a, 2) + ' m/s² と求まります。';
    if (t === 'err' && sds) r += '<br>エラーバーの長さ（標準偏差）は ' + sds.map(function (v) { return N.fmt(v, 3); }).join('・') + (sq ? ' s²' : ' s') + '。ストップウォッチを押すタイミングのずれで、測るたびに少しちがう値になります。';
    $('nRead').innerHTML = r;
  }
  seg('nData', drawN); seg('nType', drawN);

  /* ================= ② 相関係数と仮説検定（p 値）（2026-12-21） ================= */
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
    var RA = { x: 62, y: 16, w: cv.w - 82, h: cv.h - 66 }, gq = P.scatter(cv.ctx, RA, pts, { xlabel: 'x（ある量）', ylabel: 'y（もう 1 つの量）', color: rColor(r), xr: N.range(20, 80, 6), yr: N.range(20, 80, 6) });
    var qd = $('rsQuad').checked ? P.quadrants(cv.ctx, RA, gq, pts) : null;
    $('rsMetrics').innerHTML = metric('相関係数 r', N.fmt(r, 2)) + metric('相関の強さ', Math.abs(r) === 1 ? '直線上' : TK.corrWord(r));
    $('rsBar').innerHTML = rbar(r);
    var a = Math.abs(r), dir = r > 0 ? '右上がり' : '右下がり';
    $('rsRead').innerHTML = '<b>読み取り方：</b>' + (a === 1 ? 'すべての点が' + dir + 'の直線の上にあります。実際のデータでは、まず見られません。' :
      a >= 0.7 ? '点が' + dir + 'の直線のまわりに、まとまって並んでいます（強い相関）。' :
      a >= 0.4 ? dir + 'の傾向が見えますが、直線からのずれも大きいです（中程度の相関）。' :
      a >= 0.2 ? 'よく見ると' + dir + 'ですが、散布図だけでは関係がはっきりしません（弱い相関）。' :
      '点がばらばらで、' + (a === 0 ? '' : 'ほぼ') + '傾向はありません（ほとんど相関がない）。') +
      '<br>同じ r でも「点を作り直す」と点の並びは変わります。r は並び方の<b>そろい方</b>を 1 つの数にまとめたものです。' +
      (qd ? '<br><b>4 つに分けると：</b>右上と左下（＋の区域）に ' + qd.pos + ' 個、左上と右下（−の区域）に ' + qd.neg + ' 個。r は、1 つ 1 つの点の「x の平均からのずれ × y の平均からのずれ」を合計して求めます（その平均が<b>共分散</b>で、共分散を x と y の標準偏差で割ったものが r です）。＋の区域の点が多いほど r は＋に、−の区域が多いほど r は−になります。' : '<br>「平均の線で 4 つに分ける」を入れると、r の＋・− が決まるしくみが見えます。');
    dtable('rsTbl', ['No.', 'x', 'y'], pts.map(function (p, i) { return [i + 1, N.fmt(p.x, 1), N.fmt(p.y, 1)]; }), { hx: 1, hy: 2 });
  }
  $('rSl').addEventListener('input', drawRs); $('rsQuad').addEventListener('change', drawRs);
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
      L.map(function (x) { var no = '①②③④⑤⑥⑦'.charAt(+x[2].charAt(0) - 1) + x[2].slice(1); return '<tr><td class="l">' + x[0] + '</td><td>' + N.fmt(x[1], 2) + '</td><td class="l">' + TK.corrWord(x[1]) + '</td><td><a href="#' + x[2] + '">' + no + '</a></td></tr>'; }).join('') + '</tbody>';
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
        '15 人だけなら、握力と英単語テストの得点には関係がありません。そこに、握力も得点も飛びぬけて大きい 1 人（<b>外れ値</b>）が入るだけで、r は ' + N.fmt(r0, 2) + ' から ' + N.fmt(S.corr(GRIP.concat([60]).map(function (x, i) { return [x, WORDS.concat([98])[i]]; })), 2) + ' に変わります。' +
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

  /* ②-3 仮説検定（3 つの場合） */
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
      '<div class="verdict"><h4>差がある、と考えてよい（p &lt; 0.05）</h4><p>もし本当は差がない（帰無仮説が正しい）としたら、偶然これだけの差が出るのは ' + chance + '。めったに起きないので、帰無仮説を棄却して「差がある」と判断します。</p></div>' :
      '<div class="verdict no"><h4>差がある、とは言えない（p ≧ 0.05）</h4><p>もし本当は差がない（帰無仮説が正しい）としても、偶然これくらいの差が出るのは ' + chance + '。偶然の範囲と区別できないので、帰無仮説は棄却できません。「差がない」と証明できたわけではありません。</p></div>';
    var t = '<b>読み取り方：</b>';
    if (k === 'A') t += '2 つの山がはっきり分かれ、箱もほとんど重なっていません。平均の差（' + N.fmt(w.diff, 1) + ' 点）が、散らばり（標準偏差 約 ' + N.fmt((d0.sd + d1.sd) / 2, 0) + ' 点）にくらべて大きいので、偶然では起こりにくい差です。';
    else if (k === 'B') t += '平均の差は A とほぼ同じ ' + N.fmt(w.diff, 1) + ' 点ですが、散らばりが大きく（標準偏差 約 ' + N.fmt((d0.sd + d1.sd) / 2, 0) + ' 点）、2 つの山と箱が大きく重なっています。このくらいの差は、たまたまの人の選ばれ方でも出てしまいます。';
    else t += '平均の差も散らばりも A とほぼ同じですが、' + d0.n + ' 人ずつしかいません。人数が少ないと、たまたま得点の高い人・低い人が入っただけで平均が大きく動くので、同じ差でも偶然と区別しにくくなります。';
    t += '<br><b>まとめ：</b>p 値は「平均の差の大きさ」「散らばり」「人数」の 3 つで決まります。差が大きいほど、散らばりが小さいほど、人数が多いほど、p 値は小さくなります。だから、平均値だけでなく、ヒストグラムや箱ひげ図で散らばりを見ることが大切です。';
    $('tRead').innerHTML = t;
  }
  seg('tCase', function () { drawT(); shReset(); });

  /* ②-4 差がない世界で、何度もくじを引く（2026-12-21 作り直し）
     勉強法の効果がない学年 400 人（平均 62 点。散らばりは A・C が 7 点、B が 18 点）から、2 つのグループを取り出して平均の差を調べる。
     1 回：点が選ばれて下に移るアニメ。10 回：10 回分の小さな図。100 回：差の四角を積み上げる。乱数は種を決めてあるので、毎回同じ。 */
  var POPSD = { A: 7, B: 18, C: 7 }, POPN = 400;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function makePop(k) {
    var R = rng(k === 'B' ? 5011 : 4007), a = [];
    for (var i = 0; i < POPN; i++) a.push(Math.max(20, Math.min(100, Math.round(62 + POPSD[k] * gauss(R)))));
    return a;
  }
  var sh = null;               /* { k, pop, R, draws:[{g1,g2,m1,m2,d}], cur, busy } */
  function shReset() { var k = pressed('tCase'); sh = { k: k, pop: makePop(k), R: rng(2026), draws: [], cur: null, busy: false, t: 1, flash: -1 }; shButtons(); drawSh(); }
  function shDraw() {             /* 1 回取り出す：400 人から n1 + n2 人を選び、前の n1 人をグループ 1 に */
    var g = TCASE[sh.k], n1 = g[0].length, n2 = g[1].length, idx = [], used = {};
    while (idx.length < n1 + n2) { var j = Math.floor(sh.R() * POPN); if (!used[j]) { used[j] = 1; idx.push(j); } }
    var g1 = idx.slice(0, n1), g2 = idx.slice(n1), m1 = S.mean(g1.map(function (i) { return sh.pop[i]; })), m2 = S.mean(g2.map(function (i) { return sh.pop[i]; }));
    return { g1: g1, g2: g2, m1: m1, m2: m2, d: m1 - m2 };
  }
  function shButtons() { ['sh1', 'sh10', 'sh100', 'shReset'].forEach(function (id) { $(id).disabled = !!(sh && sh.busy); }); }
  function animate(ms, step, done) {          /* ms ミリ秒のあいだだけ動かす（終わったら止まる。動きを減らす設定ならすぐ終わり） */
    if (reduceMotion) { step(1); done(); return; }
    var t0 = performance.now();
    function f(now) { var t = Math.min(1, (now - t0) / ms); step(t); if (t < 1) requestAnimationFrame(f); else done(); }
    requestAnimationFrame(f);
  }
  function shRun(n) {
    if (!sh || sh.busy) return; var my = sh; my.busy = true; shButtons();
    var made = 0, alive = function () { return my === sh; };          /* とちゅうで A・B・C を変えたら、古い動きは止める */
    if (n === 1) {
      my.cur = shDraw();
      animate(1700, function (t) { if (!alive()) return; my.t = t; drawPop(); }, function () { if (!alive()) return; shPush(my.cur); my.busy = false; shButtons(); drawSh(); });
    } else if (n === 10) {
      (function next() {
        if (!alive()) return;
        if (made >= 10) { my.busy = false; shButtons(); drawSh(); return; }
        my.cur = shDraw(); made++;
        animate(260, function (t) { if (!alive()) return; my.t = 0.62 + 0.38 * t; drawPop(); }, function () { if (!alive()) return; shPush(my.cur); drawShHist(); drawMinis(); drawShText(); next(); });
      })();
    } else {
      var list = []; for (var i = 0; i < n; i++) list.push(shDraw());
      animate(2000, function (t) { if (!alive()) return; var want = Math.round(t * n); while (made < want) { my.cur = list[made]; shPush(list[made]); made++; } my.t = 1; drawPop(); drawShHist(); },
        function () { if (!alive()) return; my.busy = false; shButtons(); drawSh(); });
    }
  }
  function shPush(d) { sh.draws.push(d); sh.flash = sh.draws.length - 1; }
  function popLayout(cv) {          /* 学年 400 人の点の位置（得点ごとに下から積む）と、下の 2 段の位置 */
    var w = cv.w, h = cv.h, A = { x: 30, w: w - 50 }, X = function (v) { return A.x + (v - 20) / 80 * A.w; };
    var cnt = {}, maxc = 0; sh.pop.forEach(function (v) { cnt[v] = (cnt[v] || 0) + 1; if (cnt[v] > maxc) maxc = cnt[v]; });
    var popTop = 26, popBase = Math.round(h * 0.52), r = Math.max(1.6, Math.min(3.2, (popBase - popTop) / maxc / 2, A.w / 80 / 2.2));
    var seen = {}, pos = sh.pop.map(function (v) { seen[v] = (seen[v] || 0) + 1; return { x: X(v), y: popBase - (seen[v] - .5) * r * 2 }; });
    var row2 = h - 50, row1 = row2 - Math.max(34, (row2 - popBase - 40) / 2);   /* 下の 2 段と「平均の差」の文字が、図の中に入るように */
    return { X: X, A: A, pos: pos, r: r, popBase: popBase, row1: Math.round(row1), row2: Math.round(row2) };
  }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function drawPop() {
    var cv = TK.canvas($('cvPop')), ctx = cv.ctx, L = popLayout(cv), d = sh.cur, t = sh.t;
    var g = TCASE[sh.k], n1 = g[0].length;
    ctx.font = TK.font(12, true); ctx.fillStyle = TK.COL.ink2; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(cv.w < 400 ? '効果がない学年（' + POPN + ' 人）' : '勉強法の効果がない学年（' + POPN + ' 人・平均 62 点）', L.A.x, 16);
    /* 目もり */
    ctx.strokeStyle = TK.COL.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L.A.x, L.popBase + .5); ctx.lineTo(L.A.x + L.A.w, L.popBase + .5); ctx.stroke();
    ctx.font = TK.font(11); ctx.fillStyle = TK.COL.ink3; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (var v = 20; v <= 100; v += cv.w < 480 ? 20 : 10) ctx.fillText(String(v), L.X(v), L.popBase + 4);
    ctx.fillText('得点（点）', L.A.x + L.A.w / 2, L.popBase + 18);
    var sel = {}; if (d) { d.g1.forEach(function (i, k) { sel[i] = [1, k]; }); d.g2.forEach(function (i, k) { sel[i] = [2, k]; }); }
    var tSel = Math.min(1, t / 0.35), tMove = ease(Math.max(0, Math.min(1, (t - 0.38) / 0.34))), tMean = Math.max(0, Math.min(1, (t - 0.75) / 0.2));
    /* 学年の点（選ばれていない人は灰色） */
    sh.pop.forEach(function (v, i) {
      var p = L.pos[i], s = sel[i], lit = s && (s[1] + (s[0] === 2 ? n1 : 0)) / (d.g1.length + d.g2.length) <= tSel;
      ctx.beginPath(); ctx.arc(p.x, p.y, L.r, 0, Math.PI * 2);
      ctx.fillStyle = lit ? (s[0] === 1 ? TK.rgba(C0, tMove > 0 ? .25 : .95) : TK.rgba(C1, tMove > 0 ? .25 : .95)) : 'rgba(106,115,128,.32)'; ctx.fill();
    });
    /* 下の 2 段 */
    [[1, L.row1, C0], [2, L.row2, C1]].forEach(function (rw) {
      ctx.strokeStyle = TK.COL.grid; ctx.beginPath(); ctx.moveTo(L.A.x, rw[1] + .5); ctx.lineTo(L.A.x + L.A.w, rw[1] + .5); ctx.stroke();
      ctx.font = TK.font(11.5, true); ctx.fillStyle = rw[2]; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText('グループ' + rw[0] + '（' + g[rw[0] - 1].length + ' 人）', L.A.x, rw[1] - 9);
    });
    if (!d) return;
    if (tMove > 0) [[d.g1, L.row1, C0], [d.g2, L.row2, C1]].forEach(function (gr) {
      var seen = {};
      gr[0].forEach(function (i) { var v = sh.pop[i]; seen[v] = (seen[v] || 0) + 1; var p = L.pos[i], ty = gr[1] - (seen[v] - 1) * L.r * 1.6 - L.r;
        var x = p.x + (L.X(v) - p.x) * tMove, y = p.y + (ty - p.y) * tMove;
        ctx.beginPath(); ctx.arc(x, y, L.r + .6, 0, Math.PI * 2); ctx.fillStyle = TK.rgba(gr[2], .9); ctx.fill(); });
    });
    if (tMean > 0) {
      ctx.globalAlpha = tMean;
      [[d.m1, L.row1, C0], [d.m2, L.row2, C1]].forEach(function (m) { var x = L.X(m[0]); ctx.strokeStyle = m[2]; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, m[1] - 20); ctx.lineTo(x, m[1] + 4); ctx.stroke();
        ctx.font = TK.font(11, true); ctx.fillStyle = m[2]; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('平均 ' + N.fmt(m[0], 1), x + 4, m[1] + 3); });
      var xa = L.X(d.m1), xb = L.X(d.m2), ym = L.row2 + 30;
      ctx.strokeStyle = TK.COL.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xb, ym); ctx.lineTo(xa, ym); ctx.stroke();
      ctx.font = TK.font(12, true); ctx.fillStyle = TK.COL.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText('平均の差 ' + (d.d >= 0 ? '+' : '−') + N.fmt(Math.abs(d.d), 1) + ' 点', Math.max(L.A.x + 50, Math.min(L.A.x + L.A.w - 50, (xa + xb) / 2)), ym + 3);
      ctx.globalAlpha = 1;
    }
  }
  function obsDiff() { var g = TCASE[sh.k]; return Math.abs(S.mean(g[0]) - S.mean(g[1])); }
  function drawShHist() {
    var cv = TK.canvas($('cvSh')), ctx = cv.ctx, obs = obsDiff(), L = sh.k === 'B' ? 20 : sh.k === 'C' ? 16 : 12;
    var A = { x: 40, y: 30, w: cv.w - 56, h: cv.h - 84 }, xr = { lo: -L, hi: L, ticks: [], step: 4 }; for (var v = -L; v <= L; v += 4) xr.ticks.push(v);
    var cnt = {}, maxc = 0; sh.draws.forEach(function (dr) { var b = Math.floor(dr.d); cnt[b] = (cnt[b] || 0) + 1; if (cnt[b] > maxc) maxc = cnt[b]; });
    var bw = A.w / (2 * L), sz = Math.max(2, Math.min(bw - 1.5, A.h / Math.max(8, maxc)));
    var fr = P.frame(ctx, A, xr, { lo: 0, hi: 1, ticks: [], step: 1 }, { xlabel: '取り出した 2 グループの平均の差（点）', ygrid: false, xfmt: function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); } });
    var seen = {};
    sh.draws.forEach(function (dr, i) {
      var b = Math.floor(dr.d); if (b < -L || b >= L) b = Math.max(-L, Math.min(L - 1, b)); seen[b] = (seen[b] || 0) + 1;
      var x = fr.X(b) + (bw - sz) / 2, y = A.y + A.h - seen[b] * sz, out = Math.abs(dr.d) >= obs - 1e-9;
      ctx.fillStyle = i === sh.flash ? '#14171c' : out ? TK.rgba(TK.COLORS[2], .85) : TK.rgba('#6a7380', .45); ctx.fillRect(x, y + .5, sz, sz - 1);
    });
    [-obs, obs].forEach(function (v, i) { var x = fr.X(v); ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, A.y); ctx.lineTo(x, A.y + A.h); ctx.stroke();
      ctx.font = TK.font(11.5, true); ctx.fillStyle = '#c0392b'; ctx.textBaseline = 'bottom'; var tl = i ? (cv.w < 480 ? '+' : '実際の差 +') + N.fmt(obs, 1) : '−' + N.fmt(obs, 1), tw = ctx.measureText(tl).width;
      var right = i ? (x + 3 + tw > cv.w - 4) : !(x - 3 - tw < 4); ctx.textAlign = right ? 'right' : 'left'; ctx.fillText(tl, x + (right ? -3 : 3), A.y - 4); });
    ctx.font = TK.font(11); ctx.fillStyle = TK.COL.ink3; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; if (cv.w >= 480) ctx.fillText('差なし', fr.X(0), A.y - 4);
    if (!sh.draws.length) { ctx.font = TK.font(13); ctx.textBaseline = 'middle'; ctx.fillText('取り出すと、ここに積み上がります', A.x + A.w / 2, A.y + A.h / 2); }
  }
  function drawMinis() {               /* 新しい順に 10 回分の小さな図 */
    var box = $('drawGrid'), list = sh.draws.slice(-10).reverse(), obs = obsDiff();
    if (box.children.length !== 10) box.innerHTML = Array.apply(null, Array(10)).map(function (x, i) { return '<div class="mini-draw"><div class="fig"><canvas id="cvMini' + i + '" aria-hidden="true"></canvas></div><small id="miniT' + i + '"></small></div>'; }).join('');
    for (var i = 0; i < 10; i++) {
      var dr = list[i], cv = TK.canvas($('cvMini' + i)), ctx = cv.ctx, X = function (v) { return 6 + (v - 20) / 80 * (cv.w - 12); };
      if (!dr) { $('miniT' + i).textContent = '—'; ctx.fillStyle = '#f1ede4'; ctx.fillRect(0, 0, cv.w, cv.h); continue; }
      [[dr.g1, cv.h * .32, C0, dr.m1], [dr.g2, cv.h * .78, C1, dr.m2]].forEach(function (gr) {
        ctx.strokeStyle = TK.COL.grid; ctx.beginPath(); ctx.moveTo(4, gr[1] + 6); ctx.lineTo(cv.w - 4, gr[1] + 6); ctx.stroke();
        gr[0].forEach(function (k) { ctx.beginPath(); ctx.arc(X(sh.pop[k]), gr[1], 2.2, 0, Math.PI * 2); ctx.fillStyle = TK.rgba(gr[2], .6); ctx.fill(); });
        ctx.strokeStyle = gr[2]; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(gr[3]), gr[1] - 10); ctx.lineTo(X(gr[3]), gr[1] + 8); ctx.stroke();
      });
      var n = sh.draws.length - i, out = Math.abs(dr.d) >= obs - 1e-9;
      $('miniT' + i).innerHTML = n + ' 回目：差 <b style="color:' + (out ? TK.COLORS[2] : 'inherit') + '">' + (dr.d >= 0 ? '+' : '−') + N.fmt(Math.abs(dr.d), 1) + '</b>';
    }
  }
  function drawShText() {
    var k = sh.k, g = TCASE[k], w = S.welch(g[0], g[1]), obs = obsDiff(), n = sh.draws.length, k2 = sh.draws.filter(function (d) { return Math.abs(d.d) >= obs - 1e-9; }).length;
    $('sCaseLbl').textContent = '②-3 の ' + k + '（' + g[0].length + ' 人ずつ）';
    $('shMetrics').innerHTML = metric('取り出した回数', n, '回') + metric('差の大きさが ' + N.fmt(obs, 1) + ' 点以上', k2, '回') + metric('その割合', n ? N.fmt(k2 / n, 2) : '—') + metric('②-3 の p 値（t 検定）', pText(w.p));
    $('shRead').innerHTML = '<b>読み取り方：</b>' + (!n ? '同じ学年から選んでいるので、本当は差がありません。それでも、だれが選ばれるかの偶然で、2 つのグループの平均は少しずつちがいます。' :
      n + ' 回取り出したうち、②-3 の実際の差（' + N.fmt(obs, 1) + ' 点）と同じかそれより大きい差が偶然出たのは ' + k2 + ' 回（割合 ' + N.fmt(k2 / n, 2) + '）。' +
      (k2 === 0 && n >= 30 ? '<b>効果がない学年では、これだけの差は偶然ではまず出ません。だから ②-3 の差は「偶然とは考えにくい＝差がある」と判断します。</b>' :
       k2 / n >= 0.05 && n >= 30 ? '<b>効果がなくても、これくらいの差は偶然でときどき出ます。だから ②-3 の差は「偶然かもしれない＝差があるとは言えない」となります。</b>' : 'もっと取り出して、割合がどのくらいに落ち着くか見よう。')) +
      '<br>この「効果がないのに、偶然これだけの差が出る割合」が p 値です。割合は ②-3 の p 値（' + pText(w.p) + '）とだいたい同じになります（取り出す回数が少ないと、ずれます）。';
  }
  function drawSh() { if (!sh || sh.k !== pressed('tCase')) { shReset(); return; } drawPop(); drawShHist(); drawMinis(); drawShText(); }
  $('sh1').addEventListener('click', function () { shRun(1); });
  $('sh10').addEventListener('click', function () { shRun(10); });
  $('sh100').addEventListener('click', function () { shRun(100); });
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
    var hg = P.hist(cv.ctx, { x: 58, y: 22, w: cv.w - 80, h: cv.h - 72 }, b, { xlabel: k === 'x' ? STUDY.x : STUDY.y, ylabel: '人数', color: k === 'x' ? C0 : C1, counts: !$('hDots').checked,
      marks: [{ v: d.mean, color: '#c0392b', label: '平均値 ' + N.fmt(d.mean, 1), dy: 2 }] });
    if ($('hDots').checked) {                /* 1 人を 1 つの点にして、柱の中に積む（柱の高さ＝人数） */
      var ctx = cv.ctx, st = {}, ry = Math.abs(hg.Y(0) - hg.Y(1)) / 2, rx = Math.abs(hg.X(b.start + b.width) - hg.X(b.start)) / 2, rad = Math.max(2, Math.min(ry * .8, rx * .7, 9));
      vals.slice().sort(function (a, c) { return a - c; }).forEach(function (v) {
        var i = Math.max(0, Math.min(b.n - 1, Math.floor((v - b.start) / b.width + 1e-9))); st[i] = (st[i] || 0) + 1;
        ctx.beginPath(); ctx.arc(hg.X(b.start + (i + .5) * b.width), hg.Y(st[i] - .5), rad, 0, Math.PI * 2); ctx.fillStyle = k === 'x' ? C0 : C1; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); });
    }
    var mi = b.counts.indexOf(Math.max.apply(null, b.counts)), u = k === 'x' ? '時間' : '点';
    var lab = function (i) { return N.fmt(b.start + i * b.width, 0) + '〜' + N.fmt(b.start + (i + 1) * b.width, 0) + u; };
    $('hRead').innerHTML = '<b>読み取り方：</b>いちばん人数が多い階級は ' + lab(mi) + '（' + b.counts[mi] + ' 人）。' +
      (b.n > 12 ? '階級が ' + b.n + ' 個と多く、柱がでこぼこして全体の形がつかみにくくなっています。' : b.n < 5 ? '階級が ' + b.n + ' 個しかなく、山の形がつぶれています。' : '階級が ' + b.n + ' 個なので、山の形が読み取りやすい幅です。') +
      '<br>階級は「' + N.fmt(b.start, 0) + ' 以上 ' + N.fmt(b.start + b.width, 0) + ' 未満」のように、左はしを含み右はしを含まない区切り方をしています。' +
      ($('hDots').checked ? '<br>点 1 つが 1 人です。その階級に入る人を積み上げた高さが、柱の高さ（度数）になっています。' : '');
    dtable('hTbl', ['No.', '名前', '学習時間（時間/週）', 'テスト得点（点）'], people([STUDY.xv, STUDY.yv]), { hx: k === 'x' ? 2 : 3, left: [1] });
  }
  seg('hData', function () { setWidths(); drawH(); }); seg('hWidth', drawH); setWidths(); $('hDots').addEventListener('change', drawH);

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
    var srt = vals.map(function (v, i) { return { v: v, rich: i === vals.length - 1 }; }).sort(function (a, b) { return a.v - b.v || a.rich - b.rich; });
    dtable('mTbl', ['順番', 'おこづかい（千円）'], srt.map(function (x, i) { var tags = [];
        if (i === 5) tags.push('中央値（6 番目）'); if (d.modes.indexOf(x.v) >= 0) tags.push('最頻値'); if (x.rich) tags.push('いちばん多い人');
        return [i + 1, x.v + tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('')]; }),
      { hx: 1, rowCls: function (i) { return srt[i].rich ? 'sel' : i === 5 ? 'mk' : ''; } });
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
      '<br>2 つのグループの平均の差が偶然かどうかは、<a href="#2-3">②-3 の仮説検定</a>で調べられます。';
    var s1 = CL1.slice().sort(function (a, b) { return a - b; }), s2 = CL2.slice().sort(function (a, b) { return a - b; });
    var memo = { 4: '5・6 番目の平均 → 第1四分位数', 9: '10・11 番目の平均 → 中央値', 14: '15・16 番目の平均 → 第3四分位数' };
    dtable('bDTbl', ['順番', '1 組', '2 組', 'メモ'], s1.map(function (v, i) { return [i + 1, v, s2[i], memo[i] ? '<small>' + memo[i] + '</small>' : '']; }),
      { hx: 1, hy: 2, left: [3], rowCls: function (i) { return [4, 5, 9, 10, 14, 15].indexOf(i) >= 0 ? 'mk' : ''; } });
  }
  $('bDots').addEventListener('change', drawB); $('bLabels').addEventListener('change', drawB);

  /* ================= ③-3 箱ひげ図のつくり方（順に見る。2026-12-21） ================= */
  var BX = [66, 48, 90, 58, 75, 35, 62, 98, 52, 70, 64, 82], bxStep = 0, bxT = 1;
  var BXTXT = ['12 人の小テストの得点です（記録した順）。このままでは、真ん中や散らばりが分かりにくい。',
    '小さい順に並べかえます。左はしが最小値、右はしが最大値です。',
    'ちょうど真ん中で、前半 6 人と後半 6 人に分けます。真ん中の 2 人（6 番目と 7 番目）の平均が<b>中央値（第 2 四分位数）</b>です。',
    '前半 6 人の真ん中（3 番目と 4 番目の平均）が<b>第 1 四分位数</b>、後半 6 人の真ん中（9 番目と 10 番目の平均）が<b>第 3 四分位数</b>です。これで全体が 4 つ（3 人ずつ）に分かれました。',
    '数直線の上に、最小値・第 1 四分位数・中央値・第 3 四分位数・最大値の 5 つの数をとります。第 1 から第 3 四分位数までを箱に、箱から最小値・最大値までをひげにすると、箱ひげ図のできあがり。箱の中に、真ん中の半分（6 人）が入ります。'];
  function drawBx() {
    var cv = TK.canvas($('cvBx')), ctx = cv.ctx, w = cv.w, h = cv.h, n = BX.length;
    var srt = BX.slice().sort(function (a, b) { return a - b; }), q = S.quartiles(BX);
    var cw = Math.min(54, (w - 24) / n - 4), gap = Math.min(10, (w - 24 - cw * n) / (n - 1)), x0 = (w - (cw * n + gap * (n - 1))) / 2, cy = 46, ch = 38;
    var slot = function (i) { return x0 + i * (cw + gap); };
    var order = BX.map(function (v, i) { return i; }).sort(function (a, b) { return BX[a] - BX[b] || a - b; }), rank = []; order.forEach(function (orig, r) { rank[orig] = r; });
    var tMove = bxStep === 1 ? ease(bxT) : bxStep > 1 ? 1 : 0, tLine = bxStep === 4 ? ease(bxT) : 0;
    var A = { x: 34, w: w - 68 }, X = function (v) { return A.x + (v - 30) / 70 * A.w; }, ny = h - 46;
    /* カード */
    ctx.save(); ctx.globalAlpha = bxStep === 4 ? 1 - .55 * tLine : 1;
    BX.forEach(function (v, i) {
      var x = slot(i) + (slot(rank[i]) - slot(i)) * tMove, r = rank[i];
      var col = bxStep >= 3 ? (r < 3 || r >= 9 ? '#f1ede4' : '#e8f1fb') : bxStep === 2 ? (r < 6 ? '#e8f1fb' : '#fdecea') : '#fff';
      ctx.fillStyle = col; ctx.strokeStyle = '#8a929c'; ctx.lineWidth = 1.2; ctx.fillRect(x, cy, cw, ch); ctx.strokeRect(x + .5, cy + .5, cw - 1, ch - 1);
      ctx.fillStyle = TK.COL.ink; ctx.font = TK.font(cw < 26 ? 11 : 14, true); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(v), x + cw / 2, cy + ch / 2);
      if (bxStep >= 1) { ctx.font = TK.font(10); ctx.fillStyle = TK.COL.ink3; ctx.fillText(String(r + 1), slot(r) + cw / 2, cy - 9); }
    });
    ctx.restore();
    /* 区切り */
    var cut = function (k, val, lab, col, row) { var x = slot(k) - gap / 2; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, cy - 4); ctx.lineTo(x, cy + ch + 6); ctx.stroke();
      ctx.font = TK.font(12, true); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(lab, Math.max(40, Math.min(w - 40, x)), cy + ch + 8 + row * 16); ctx.fillText(N.fmt(val, 1).replace(/\.0$/, ''), Math.max(40, Math.min(w - 40, x)), cy + ch + 24 + row * 16);
      return x; };
    var cx = [];
    if (bxStep >= 2) cx[2] = cut(6, q.q2, '中央値', '#14171c', 0);
    var qrow = w < 520 ? 2 : 0;                     /* せまいときは、第 1・第 3 四分位数の名前を下の段に */
    if (bxStep >= 3) { cx[1] = cut(3, q.q1, '第1四分位数', C0, qrow); cx[3] = cut(9, q.q3, '第3四分位数', C0, qrow); }
    if (bxStep === 4) {
      /* 数直線と箱ひげ図 */
      ctx.save(); ctx.globalAlpha = tLine;
      ctx.strokeStyle = TK.COL.axis; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(A.x, ny + 26.5); ctx.lineTo(A.x + A.w, ny + 26.5); ctx.stroke();
      ctx.font = TK.font(11); ctx.fillStyle = TK.COL.ink3; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (var v = 30; v <= 100; v += 10) { ctx.beginPath(); ctx.moveTo(X(v), ny + 26); ctx.lineTo(X(v), ny + 30); ctx.stroke(); ctx.fillText(String(v), X(v), ny + 32); }
      var by = ny - 6, bh = 26;
      ctx.strokeStyle = C0; ctx.lineWidth = 2; ctx.fillStyle = TK.rgba(C0, .14);
      ctx.beginPath(); ctx.moveTo(X(q.min), by + bh / 2); ctx.lineTo(X(q.q1), by + bh / 2); ctx.moveTo(X(q.q3), by + bh / 2); ctx.lineTo(X(q.max), by + bh / 2);
      ctx.moveTo(X(q.min), by + 4); ctx.lineTo(X(q.min), by + bh - 4); ctx.moveTo(X(q.max), by + 4); ctx.lineTo(X(q.max), by + bh - 4); ctx.stroke();
      ctx.fillRect(X(q.q1), by, X(q.q3) - X(q.q1), bh); ctx.strokeRect(X(q.q1), by, X(q.q3) - X(q.q1), bh);
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(q.q2), by); ctx.lineTo(X(q.q2), by + bh); ctx.stroke();
      ctx.font = TK.font(11.5, true); ctx.fillStyle = C0; ctx.textBaseline = 'bottom'; ctx.textAlign = 'left'; ctx.fillText('最小値 ' + q.min, X(q.min) - 4, by - 4); ctx.textAlign = 'right'; ctx.fillText('最大値 ' + q.max, X(q.max) + 4, by - 4);
      /* カードの区切りから、数直線の位置へ点線 */
      ctx.setLineDash([3, 4]); ctx.lineWidth = 1.2; ctx.strokeStyle = '#8a929c';
      [[slot(0) + cw / 2, q.min], [cx[1], q.q1], [cx[2], q.q2], [cx[3], q.q3], [slot(n - 1) + cw / 2, q.max]].forEach(function (pr) { ctx.beginPath(); ctx.moveTo(pr[0], cy + ch + 42 + qrow * 16); ctx.lineTo(X(pr[1]), by - 2); ctx.stroke(); });
      ctx.setLineDash([]);
      ctx.restore();
    }
    $('bxStep').textContent = '手順 ' + (bxStep + 1) + ' / 5';
    $('bxRead').innerHTML = '<b>手順 ' + (bxStep + 1) + '：</b>' + BXTXT[bxStep];
    $('bxPrev').disabled = bxStep === 0; $('bxNext').disabled = bxStep === 4;
  }
  function bxGo(d) {
    bxStep = Math.max(0, Math.min(4, bxStep + d));
    if (d > 0 && (bxStep === 1 || bxStep === 4)) { bxT = 0; animate(700, function (t) { bxT = t; drawBx(); }, function () { bxT = 1; drawBx(); }); }
    else { bxT = 1; drawBx(); }
  }
  $('bxPrev').addEventListener('click', function () { bxGo(-1); });
  $('bxNext').addEventListener('click', function () { bxGo(1); });

  /* ================= ④-1 散布図と相関係数（サッカー） ================= */
  var socSel = -1, socCols = SOC.headers.slice(2);
  function fillSel() {
    [$('sx'), $('sy')].forEach(function (sel, si) { sel.innerHTML = socCols.map(function (hd, i) { return '<option value="' + (i + 1) + '">' + hd + '</option>'; }).join(''); });
    $('sx').value = String(socCols.indexOf('シュート数') + 1); $('sy').value = String(socCols.indexOf('ゴール数') + 1);
  }
  function drawS() {
    var xi = +$('sx').value, yi = +$('sy').value, xn = socCols[xi - 1], yn = socCols[yi - 1], cv = TK.canvas($('cvS'));
    var SHORT = { 'サンフレッチェ広島': '広島', '横浜F・マリノス': '横浜FM', '川崎フロンターレ': '川崎', 'セレッソ大阪': 'C大阪', '浦和レッズ': '浦和', '鹿島アントラーズ': '鹿島', 'アルビレックス新潟': '新潟',
      'FC東京': 'FC東京', '清水エスパルス': '清水', '柏レイソル': '柏', '名古屋グランパス': '名古屋', 'サガン鳥栖': '鳥栖', 'ベガルタ仙台': '仙台', '大宮アルディージャ': '大宮', 'ジュビロ磐田': '磐田',
      'ヴァンフォーレ甲府': '甲府', '湘南ベルマーレ': '湘南', '大分トリニータ': '大分' };
    var shortName = cv.w < 760;                 /* せまい画面では、チーム名を短くして重なりを減らす */
    var pts = SOC.rows.map(function (r) { return { x: r[xi], y: r[yi], name: shortName && SHORT[r[0]] ? SHORT[r[0]] : r[0] }; });
    var P2 = pts.map(function (p) { return [p.x, p.y]; }), r = S.corr(P2), reg = S.regression(P2);
    P.scatter(cv.ctx, { x: 66, y: 16, w: cv.w - 86, h: cv.h - 66 }, pts, { xlabel: xn, ylabel: yn, reg: $('sReg').checked ? reg : null, names: $('sNames').checked, sel: socSel, selColor: '#7b3fbf' });   /* 選んだチームはむらさき（表の行と同じ色） */
    $('sMetrics').innerHTML = metric('相関係数 r', N.fmt(r, 2)) + metric('相関の強さ', TK.corrWord(r));
    $('sBar').innerHTML = rbar(r);
    /* 全部のデータを 1 つの表に。入りきらないときは、1 チームの行を 2 段・3 段に折り返す（横にスクロールしない）。横軸・縦軸の列と選んだチームに色 */
    var box = $('sTbl'), W = box.clientWidth || 400, sn = W < 600, nameW = sn ? 50 : 118, colW = 34, nc = socCols.length;
    var per = Math.max(3, Math.min(nc, Math.floor((W - nameW - 28) / colW))), nl = Math.ceil(nc / per); per = Math.ceil(nc / nl);
    var lines = []; for (var li = 0; li < nl; li++) { var js = []; for (var j = li * per + 1; j <= Math.min(nc, (li + 1) * per); j++) js.push(j); lines.push(js); }
    var hc = function (j) { return j === xi ? 'hx' : j === yi ? 'hy' : ''; };
    var th = '<table class="socblk' + (nl > 1 ? ' fold' : '') + '"><colgroup><col style="width:28px"><col style="width:' + nameW + 'px">' + lines[0].map(function () { return '<col>'; }).join('') + '</colgroup><thead>';
    lines.forEach(function (js, l) {
      th += '<tr class="ln' + l + (l === nl - 1 ? ' last' : '') + '">' + (l === 0 ? '<th rowspan="' + nl + '">順位</th><th rowspan="' + nl + '">チーム</th>' : '') +
        js.map(function (j) { return '<th class="' + hc(j) + '" data-j="' + j + '" title="押すと縦軸にする"><span class="vt">' + TK.esc(socCols[j - 1]) + '</span></th>'; }).join('') +
        (js.length < per ? '<th class="blank" colspan="' + (per - js.length) + '"></th>' : '') + '</tr>';
    });
    th += '</thead><tbody>';
    SOC.rows.forEach(function (row, i) {
      lines.forEach(function (js, l) {
        th += '<tr data-i="' + i + '" class="ln' + l + (l === nl - 1 ? ' last' : '') + (i === socSel ? ' sel' : '') + '">' +
          (l === 0 ? '<td rowspan="' + nl + '">' + (i + 1) + '</td><td class="nm" rowspan="' + nl + '" title="' + TK.esc(row[0]) + '">' + TK.esc(sn && SHORT[row[0]] ? SHORT[row[0]] : row[0]) + '</td>' : '') +
          js.map(function (j) { return '<td class="' + hc(j) + '">' + row[j] + '</td>'; }).join('') + (js.length < per ? '<td class="blank" colspan="' + (per - js.length) + '"></td>' : '') + '</tr>';
      });
    });
    box.innerHTML = th + '</tbody></table>';
    $('sRead').innerHTML = '<b>読み取り方：</b>' + TK.esc(xn) + ' と ' + TK.esc(yn) + ' の相関係数は r = ' + N.fmt(r, 2) + '（' + TK.corrWord(r) + '）。' +
      (Math.abs(r) >= 0.4 ? (r > 0 ? TK.esc(xn) + ' が多いチームほど、' + TK.esc(yn) + ' も多い傾向があります。' : TK.esc(xn) + ' が多いチームほど、' + TK.esc(yn) + ' は少ない傾向があります。') : 'はっきりした傾向は見られません。') +
      (socSel >= 0 ? '<br>選んだチーム：' + TK.esc(SOC.rows[socSel][0]) + '（' + (socSel + 1) + ' 位）、' + TK.esc(xn) + ' ' + SOC.rows[socSel][xi] + '、' + TK.esc(yn) + ' ' + SOC.rows[socSel][yi] + '。' : '');
  }
  $('sTbl').addEventListener('click', function (e) {
    var hd = e.target.closest('th[data-j]'); if (hd) { $('sy').value = hd.dataset.j; drawS(); return; }   /* 列の名前を押すと縦軸に */
    var tr = e.target.closest('tr[data-i]'); if (!tr) return; socSel = socSel === +tr.dataset.i ? -1 : +tr.dataset.i; drawS(); });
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
    dtable('eTbl', ['No.', '名前', D.x, D.y], people([D.xv, D.yv]), { hx: 2, hy: 3, left: [1] });
  }
  seg('eData', drawE);

  /* ④-3 原因と結果の図（SVG。2026-12-21）：ia は「？」、ti・ta は 気温 → 2 つ の矢印。選んでいる組を太くする */
  function causeSVG(k) {
    var full = k !== 'ia', hiL = k === 'ti', hiR = k === 'ta';
    var sun = '<g transform="translate(210,36)"><circle r="13" fill="#f2b233"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { var c = Math.cos(a * Math.PI / 180), s2 = Math.sin(a * Math.PI / 180); return '<line x1="' + (17 * c).toFixed(1) + '" y1="' + (17 * s2).toFixed(1) + '" x2="' + (23 * c).toFixed(1) + '" y2="' + (23 * s2).toFixed(1) + '" stroke="#f2b233" stroke-width="3" stroke-linecap="round"/>'; }).join('') + '</g>';
    var ice = '<g transform="translate(70,150)"><path d="M-11 -2 L0 24 L11 -2 Z" fill="#d9a066"/><circle cy="-8" r="11" fill="#f5b8c8"/></g>';
    var wave = '<g transform="translate(350,152)" fill="none" stroke="#1663b5" stroke-width="3" stroke-linecap="round"><path d="M-18 -6 q4.5 -7 9 0 t9 0 t9 0 t9 0"/><path d="M-18 6 q4.5 -7 9 0 t9 0 t9 0 t9 0"/></g>';
    var arrow = function (x1, y1, x2, y2, hi, lab, lx, ly) {
      return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (hi ? '#e07b18' : '#3a424d') + '" stroke-width="' + (hi ? 4 : 2.2) + '" marker-end="url(#ah' + (hi ? 'o' : 'k') + ')"/>' +
        '<text x="' + lx + '" y="' + ly + '" font-size="13" fill="' + (hi ? '#9c4e06' : '#3a424d') + '" font-weight="' + (hi ? 700 : 400) + '" text-anchor="' + (lx < 210 ? 'end' : 'start') + '">' + lab + '</text>'; };
    var top = full ? sun + '<text x="210" y="80" font-size="15" font-weight="700" text-anchor="middle" fill="#14171c">気温（暑さ）</text>' :
      '<rect x="150" y="14" width="120" height="56" rx="10" fill="#fff" stroke="#8a929c" stroke-dasharray="6 5" stroke-width="2"/><text x="210" y="50" font-size="24" font-weight="800" text-anchor="middle" fill="#8a929c">？</text>' +
      '<text x="210" y="88" font-size="13" text-anchor="middle" fill="#6a7380">ほかに理由がある？</text>';
    return '<svg viewBox="0 0 420 220" role="img" aria-label="原因と結果の関係の図">' +
      '<defs><marker id="ahk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#3a424d"/></marker>' +
      '<marker id="aho" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#e07b18"/></marker></defs>' +
      top + ice + wave +
      '<text x="70" y="200" font-size="15" font-weight="700" text-anchor="middle" fill="#14171c">アイスの売上</text>' +
      '<text x="350" y="200" font-size="15" font-weight="700" text-anchor="middle" fill="#14171c">水の事故</text>' +
      (full ? arrow(178, 92, 96, 130, hiL, '暑いと売れる', 128, 104) + arrow(242, 92, 324, 130, hiR, '暑いと海・川へ', 292, 104) : '') +
      '<line x1="104" y1="150" x2="316" y2="150" stroke="' + (k === 'ia' ? '#c0392b' : '#8a929c') + '" stroke-width="' + (k === 'ia' ? 3 : 2) + '" stroke-dasharray="7 6"/>' +
      '<text x="210" y="142" font-size="13" text-anchor="middle" fill="' + (k === 'ia' ? '#c0392b' : '#6a7380') + '">' + (k === 'ia' ? '強い相関（でも原因？）' : '見かけの相関（原因ではない）') + '</text>' +
      '</svg><p class="figcap" style="text-align:center">' + (full ? '矢印は「原因 → 結果」。点線は、相関はあるが原因と結果の関係はないことを表す。' : 'アイスと事故の両方に効いている理由がないか、考えてみよう。') + '</p>';
  }

  /* ================= ④-3 相関と因果 ================= */
  function drawC() {
    var k = pressed('cData'), cv = TK.canvas($('cvC'));
    var X = k === 'ia' ? ICE : TEMP, Y = k === 'ti' ? ICE : ACC, xn = k === 'ia' ? 'アイスの売上（万個）' : '月平均気温（℃）', yn = k === 'ti' ? 'アイスの売上（万個）' : '水の事故（件）';
    var pts = X.map(function (x, i) { return { x: x, y: Y[i], name: MONTHS[i] }; }), r = S.corr(pts.map(function (p) { return [p.x, p.y]; }));
    P.scatter(cv.ctx, { x: 66, y: 16, w: cv.w - 86, h: cv.h - 66 }, pts, { xlabel: xn, ylabel: yn, names: cv.w > 420, reg: S.regression(pts.map(function (p) { return [p.x, p.y]; })) });
    $('cRead').innerHTML = '<b>r = ' + N.fmt(r, 2) + '（' + TK.corrWord(r) + '）。</b>' + (k === 'ia' ? '強い相関です。でも、アイスを食べると水の事故が増える、というのはおかしな話です。ほかの 2 つの組み合わせも見てみよう。' :
      k === 'ti' ? '気温が高い月ほど、アイスがよく売れます。' : '気温が高い月ほど、海や川に行く人が増えて、水の事故も増えます。') +
      (k !== 'ia' ? '<br><b>まとめ：</b>アイスの売上と水の事故は、どちらも「気温」によって増えるので、見かけ上の相関が出ていました。このように、2 つの量の両方に効いている別の理由（第 3 の要因）があると、原因と結果の関係がなくても相関が出ます。' : '');
    $('cDiag').innerHTML = causeSVG(k);
    dtable('cTbl', ['月', '気温（℃）', 'アイスの売上（万個）', '水の事故（件）'], MONTHS.map(function (m, i) { return [m, TEMP[i], ICE[i], ACC[i]]; }),
      { hx: k === 'ia' ? 2 : 1, hy: k === 'ti' ? 2 : 3 });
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

  /* ================= ⑥ アンケートの人数と不確かさ（2026-12-21） ================= */
  function Phi(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), q = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - q : q; }
  function moe(p, n) { return 1.96 * Math.sqrt(p * (1 - p) / n); }                 /* 95% の範囲の半分（ふつうの近似） */
  function wilson(k, n) { var z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; }
  function pct(v, d) { return N.fmt(v * 100, d == null ? 0 : d); }

  /* ⑥-1 2 年生 1000 人（40 列 × 25 行）。右の列ほど「はい」が多い（仲のよい人は近くにいて、考えが似ている）。ちょうど 650 人（65%）が「はい」 */
  var SV1 = (function () {
    var R = rng(777), cols = 40, rows = 25, key = [];
    for (var i = 0; i < cols * rows; i++) { var c = i % cols; key.push({ i: i, k: R() - (0.12 + 0.95 * c / (cols - 1)) * 0.9 }); }
    key.sort(function (a, b) { return a.k - b.k; }); var yes = new Array(cols * rows).fill(false); for (var j = 0; j < 650; j++) yes[key[j].i] = true;
    return { cols: cols, rows: rows, yes: yes, me: { c: 6, r: 12 } };
  })();
  var sv1 = { R: rng(31), sel: null, kind: null, t: 1, res: [], busy: false };
  function sv1Pick(kind) {
    var n = SV1.cols * SV1.rows, idx = [];
    if (kind === 'rand') { var used = {}; while (idx.length < 40) { var j = Math.floor(sv1.R() * n); if (!used[j]) { used[j] = 1; idx.push(j); } } }
    else { var cx = SV1.me.c + (sv1.R() - .5) * 4, cy = SV1.me.r + (sv1.R() - .5) * 6, all = [];
      for (var i = 0; i < n; i++) all.push({ i: i, d: Math.pow(i % SV1.cols - cx, 2) + Math.pow(Math.floor(i / SV1.cols) - cy, 2) * 1.3 });
      all.sort(function (a, b) { return a.d - b.d; }); idx = all.slice(0, 40).map(function (a) { return a.i; }); }
    return idx;
  }
  function sv1Run(kind) {
    if (sv1.busy) return; sv1.busy = true; sv1.kind = kind; sv1.sel = sv1Pick(kind); ['svRand', 'svFriend', 'svReset1'].forEach(function (id) { $(id).disabled = true; });
    animate(900, function (t) { sv1.t = t; drawSv1(); }, function () {
      var k = sv1.sel.filter(function (i) { return SV1.yes[i]; }).length; sv1.res.push({ kind: kind, p: k / 40 }); sv1.busy = false;
      ['svRand', 'svFriend', 'svReset1'].forEach(function (id) { $(id).disabled = false; }); drawSv1(); });
  }
  function drawSv1() {
    var cv = TK.canvas($('cvSv1')), ctx = cv.ctx, cw = (cv.w - 20) / SV1.cols, ch = (cv.h - 34) / SV1.rows, r = Math.max(1.6, Math.min(cw, ch) * .36);
    ctx.font = TK.font(12, true); ctx.fillStyle = TK.COL.ink2; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('2 年生 1000 人（母集団）', 10, 6);
    var X = function (c) { return 10 + (c + .5) * cw; }, Y = function (rw) { return 26 + (rw + .5) * ch; };
    var selSet = {}, order = {}; if (sv1.sel) sv1.sel.forEach(function (i, k) { selSet[i] = 1; order[i] = k; });
    for (var i = 0; i < SV1.cols * SV1.rows; i++) {
      var c = i % SV1.cols, rw = Math.floor(i / SV1.cols), on = selSet[i] && order[i] / 40 <= sv1.t * 1.4;
      ctx.beginPath(); ctx.arc(X(c), Y(rw), on ? r * 1.35 : r, 0, Math.PI * 2); ctx.fillStyle = SV1.yes[i] ? TK.rgba(C0, on ? 1 : .55) : (on ? '#4a5260' : 'rgba(106,115,128,.28)'); ctx.fill();
      if (on) { ctx.strokeStyle = sv1.kind === 'rand' ? '#14171c' : TK.COLORS[2]; ctx.lineWidth = 1.6; ctx.stroke(); }
    }
    /* あなた */
    var mx = X(SV1.me.c), my = Y(SV1.me.r); ctx.fillStyle = TK.COLORS[2]; ctx.beginPath();
    for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 1.4 : r * 3.2; ctx.lineTo(mx + rr * Math.cos(a), my + rr * Math.sin(a)); } ctx.closePath(); ctx.fill();
    ctx.font = TK.font(11, true); ctx.fillStyle = '#9c4e06'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('あなた', mx, my + r * 3.4);
    /* 右：結果の記録 */
    /* 右：結果の記録。上（無作為）と下（近くの友だち）に分け、それぞれに横軸をかく */
    var cr = TK.canvas($('cvSv1r')), c2 = cr.ctx, ph = (cr.h - 8) / 2, panels = [['rand', '無作為に 40 人に聞いた結果', TK.COL.ink, C0], ['friend', '近くの友だち 40 人に聞いた結果', '#9c4e06', TK.COLORS[2]]], base = {}, XP = null;
    panels.forEach(function (pn, k) {
      var top = k * (ph + 8), A = { x: 20, y: top + 34, w: cr.w - 40, h: ph - 82 };
      var fr = P.frame(c2, A, { lo: 0, hi: 1, ticks: [0, .2, .4, .6, .8, 1], step: .2 }, { lo: 0, hi: 1, ticks: [], step: 1 }, { xlabel: '「はい」の割合', ygrid: false, xlabelGap: 34, xfmt: function (v) { return Math.round(v * 100) + '%'; } });
      c2.font = TK.font(12, true); c2.textAlign = 'left'; c2.textBaseline = 'top'; c2.fillStyle = pn[2]; c2.fillText(pn[1], A.x, top + 6);
      c2.strokeStyle = '#c0392b'; c2.lineWidth = 2.5; c2.beginPath(); c2.moveTo(fr.X(.65), A.y - 4); c2.lineTo(fr.X(.65), A.y + A.h); c2.stroke();
      c2.font = TK.font(11.5, true); c2.fillStyle = '#c0392b'; c2.textAlign = 'left'; c2.textBaseline = 'top'; c2.fillText('正しい答え 65%', fr.X(.65) + 4, A.y - 2);
      base[pn[0]] = { y: A.y + A.h - 6, col: pn[3], X: fr.X, top: A.y };
      if (k === 1) { c2.strokeStyle = TK.COL.grid; c2.lineWidth = 1; c2.beginPath(); c2.moveTo(8, top - 4); c2.lineTo(cr.w - 8, top - 4); c2.stroke(); }
    });
    var stack = {};
    sv1.res.forEach(function (o, i) { var b = base[o.kind], key = o.kind + Math.round(o.p * 40); stack[key] = (stack[key] || 0) + 1; var y = Math.max(b.top + 6, b.y - (stack[key] - 1) * 9);
      c2.beginPath(); c2.arc(b.X(o.p), y, 4.5, 0, Math.PI * 2); c2.fillStyle = b.col; c2.fill(); if (i === sv1.res.length - 1) { c2.strokeStyle = '#14171c'; c2.lineWidth = 2; c2.stroke(); } });
    var R1 = sv1.res.filter(function (o) { return o.kind === 'rand'; }).map(function (o) { return o.p; }), F1 = sv1.res.filter(function (o) { return o.kind === 'friend'; }).map(function (o) { return o.p; });
    var last = sv1.res[sv1.res.length - 1];
    $('svRead1').innerHTML = '<b>読み取り方：</b>' + (!last ? 'ボタンを押すと、選ばれた 40 人が光り、その中の「はい」の割合が右に記録されます。' :
      '今回は ' + (last.kind === 'rand' ? '無作為に' : '近くの友だち') + ' 40 人に聞いて、「はい」は ' + pct(last.p) + '%。') +
      (R1.length ? '<br>無作為に選んだとき（' + R1.length + ' 回）：' + (R1.length === 1 ? pct(R1[0]) + '%。何回か押すと、' : pct(Math.min.apply(null, R1)) + '%〜' + pct(Math.max.apply(null, R1)) + '%。') + '正しい答えの 65% のまわりに散らばります。このぶれが<b>標本誤差</b>です。' : '') +
      (F1.length ? '<br>近くの友だちだけのとき（' + F1.length + ' 回）：平均 ' + pct(S.mean(F1)) + '%。何回聞いても正しい答えの 65% からずれたままです。これが<b>偏り</b>で、人数を増やしても直りません。' : '');
  }
  $('svRand').addEventListener('click', function () { sv1Run('rand'); });
  $('svFriend').addEventListener('click', function () { sv1Run('friend'); });
  $('svReset1').addEventListener('click', function () { sv1 = { R: rng(31), sel: null, kind: null, t: 1, res: [], busy: false }; drawSv1(); });

  /* ⑥-2 同じ調査を 100 回（本当の割合 50%） */
  var sv2 = { R: rng(99), res: [], busy: false, grow: 1 };
  var SV2P = 0.65;                      /* 本当の割合（⑥-1 と同じ 65%） */
  function sv2N() { return Number(pressed('svN')); }
  function sv2Survey() { var n = sv2N(), k = 0; for (var i = 0; i < n; i++) if (sv2.R() < SV2P) k++; return k / n; }
  function sv2Btns(dis) { ['sv2one', 'sv2run', 'sv2reset'].forEach(function (id) { $(id).disabled = dis; }); }
  function sv2Run(m) {
    if (sv2.busy) return; var room = 100 - sv2.res.length; if (room <= 0) { TK.toast('100 回になりました。「やり直す」で最初から'); return; }
    m = Math.min(m, room); sv2.busy = true; sv2Btns(true); var my = sv2, list = []; for (var i = 0; i < m; i++) list.push(sv2Survey());
    var done = 0;
    animate(m === 1 ? 700 : 2000, function (t) { if (my !== sv2) return; if (m === 1) { if (!done) { sv2.res.push(list[0]); done = 1; } sv2.grow = t; } else { var want = Math.round(t * m); while (done < want) { sv2.res.push(list[done]); done++; } sv2.grow = 1; } drawSv2(); },
      function () { if (my !== sv2) return; sv2.busy = false; sv2.grow = 1; sv2Btns(false); drawSv2(); });
  }
  function drawSv2() {
    var cv = TK.canvas($('cvSv2')), ctx = cv.ctx, n = sv2N(), A = { x: 20, y: 30, w: cv.w - 40, h: cv.h - 80 };
    var fr = P.frame(ctx, A, { lo: 0, hi: 1, ticks: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].filter(function (v, i) { return cv.w >= 480 || i % 2 === 0; }), step: .1 }, { lo: 0, hi: 1, ticks: [], step: 1 },
      { xlabel: '調査の結果（「はい」の割合）と 95% の範囲', ygrid: false, xfmt: function (v) { return Math.round(v * 100) + '%'; } });
    var rh = A.h / 100, hit = 0;
    sv2.res.forEach(function (p, i) {
      var m = moe(p, n), lo = Math.max(0, p - m), hi = Math.min(1, p + m), ok = lo <= SV2P && SV2P <= hi; if (ok) hit++;
      var g = i === sv2.res.length - 1 ? sv2.grow : 1, y = A.y + A.h - (i + .5) * rh, xc = fr.X(p);
      ctx.strokeStyle = ok ? TK.rgba(C0, .75) : '#d1352b'; ctx.lineWidth = Math.max(1, Math.min(2.4, rh * .7));
      var xa = xc - (xc - fr.X(lo)) * g, xb = xc + (fr.X(hi) - xc) * g, ch = Math.max(1.5, Math.min(4, rh * .45));   /* 両はしに小さい棒 */
      ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.moveTo(xa, y - ch); ctx.lineTo(xa, y + ch); ctx.moveTo(xb, y - ch); ctx.lineTo(xb, y + ch); ctx.stroke();
      ctx.fillStyle = ok ? '#0f4a8a' : '#a3241a'; ctx.fillRect(xc - 1.5, y - Math.max(1, rh * .45), 3, Math.max(2, rh * .9));
    });
    ctx.strokeStyle = '#14171c'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(fr.X(SV2P), A.y - 6); ctx.lineTo(fr.X(SV2P), A.y + A.h); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = TK.font(11.5, true); ctx.fillStyle = '#14171c'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText('本当の割合 65%', fr.X(SV2P), A.y - 8);
    if (!sv2.res.length) { ctx.font = TK.font(13); ctx.fillStyle = TK.COL.ink3; ctx.textBaseline = 'middle'; ctx.fillText('「100 回調査する」を押そう', A.x + A.w / 2, A.y + A.h / 2); }
    var cnt = sv2.res.length, m50 = moe(SV2P, n);
    $('sv2Metrics').innerHTML = metric('95% の範囲のめやす', '±' + pct(m50, 1), '%') + metric('調査した回数', cnt, '回') + metric('本当の値をふくんだ回数', hit, '回') + metric('はずれた回数（赤）', cnt - hit, '回');
    $('svRead2').innerHTML = '<b>読み取り方：</b>' + n + ' 人に聞くと、1 回 1 回の結果は 65% から ±' + pct(m50, 1) + '% くらいの範囲でぶれます。' +
      (cnt >= 20 ? cnt + ' 回のうち ' + hit + ' 回（' + Math.round(hit / cnt * 100) + '%）で、95% の範囲が本当の 65% をふくんでいます。だいたい 95% になるはずです。' : '') +
      '<br>人数を 4 倍にすると、線の長さ（不確かさ）は半分になります。' + (n <= 100 ? '<b>' + n + ' 人では、「はい」が 5 割くらいか 8 割くらいかも、はっきり言えないことがあります。</b>' : n >= 1000 ? '1000 人をこえると、線がとても短くなります。' : '');
  }
  seg('svN', function () { sv2 = { R: rng(99 + sv2N()), res: [], busy: false, grow: 1 }; sv2Btns(false); drawSv2(); });
  $('sv2one').addEventListener('click', function () { sv2Run(1); });
  $('sv2run').addEventListener('click', function () { sv2Run(100); });
  $('sv2reset').addEventListener('click', function () { sv2 = { R: rng(99 + sv2N()), res: [], busy: false, grow: 1 }; sv2Btns(false); drawSv2(); });

  /* ⑥-3 人数と不確かさのグラフ（横軸は対数の目もり） */
  function svSlN() { var v = Number($('svSl').value), n = Math.pow(10, 1 + 3 * v / 1000), st = n < 100 ? 1 : n < 1000 ? 10 : 100; return Math.round(n / st) * st; }   /* きりのよい人数に */
  function drawSv3() {
    var n = svSlN(); $('svSlOut').textContent = n + ' 人';
    var cv = TK.canvas($('cvSv3')), ctx = cv.ctx, A = { x: 56, y: 22, w: cv.w - 76, h: cv.h - 72 };
    var L = function (v) { return Math.log(v) / Math.LN10; }, xr = { lo: 1, hi: 4, ticks: cv.w < 480 ? [1, 2, 3, 4] : [1, L(30), 2, L(300), 3, L(3000), 4], step: 1 };
    var fr = P.frame(ctx, A, xr, N.range(0, 35, 7), { xlabel: '聞く人数（人）', ylabel: '不確かさ ±（%）', ylabelGap: 40, xfmt: function (v) { return String(Math.round(Math.pow(10, v))); }, yfmt: function (v) { return String(Math.round(v)); } });
    var Y = function (m) { return fr.Y(m * 100); };
    ctx.strokeStyle = C0; ctx.lineWidth = 2.5; ctx.beginPath();
    for (var k = 0; k <= 200; k++) { var lv = 1 + 3 * k / 200, m = moe(.5, Math.pow(10, lv)), y = Math.max(A.y, Y(m)); if (k) ctx.lineTo(fr.X(lv), y); else ctx.moveTo(fr.X(lv), y); } ctx.stroke();
    var placed = [], hitR = function (r) { return r.x < A.x || r.x + r.w > A.x + A.w || r.y < A.y - 4 || r.y + r.h > A.y + A.h ||
      placed.some(function (q) { return r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h; }); };
    /* いまの人数の点と名前を先に置き、印の名前は重ならない場所（右上・左上・右下・左下）にだけ出す */
    var xn = fr.X(L(n)), yn = Math.max(A.y, Y(moe(.5, n)));
    ctx.font = TK.font(13, true); var lab = n + ' 人：±' + pct(moe(.5, n), 1) + '%', tw = ctx.measureText(lab).width, right = xn + 12 + tw > A.x + A.w;
    var lr = { x: right ? xn - 12 - tw : xn + 12, y: Math.max(A.y + 2, yn - 24), w: tw, h: 16 }; placed.push(lr);
    [30, 100, 400, 1000, 2000, 10000].forEach(function (v) { var x = fr.X(L(v)), y = Y(moe(.5, v)); ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C0; ctx.lineWidth = 2; ctx.stroke();
      if (Math.abs(L(v) - L(n)) < 0.15) return;
      ctx.font = TK.font(11, true); var t = v + ' 人 ±' + pct(moe(.5, v), 1), w = ctx.measureText(t).width;
      var cand = [[x + 5, y - 17], [x - 5 - w, y - 17], [x + 5, y + 4], [x - 5 - w, y + 4], [x - w / 2, y - 20], [x - w / 2, y + 6]];
      for (var c = 0; c < cand.length; c++) { var r = { x: cand[c][0], y: cand[c][1], w: w, h: 14 }; if (!hitR(r)) { placed.push(r); ctx.fillStyle = TK.COL.ink2; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(t, r.x, r.y); return; } }
    });
    /* 4 倍で半分 */
    var xa = fr.X(L(500)), xb = fr.X(L(2000)), ya = Y(moe(.5, 500)), yb = Y(moe(.5, 2000));
    ctx.strokeStyle = TK.COLORS[3]; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xa, yb); ctx.lineTo(xb, yb); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = TK.font(11.5, true); ctx.fillStyle = TK.COLORS[3]; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; var t4 = '人数 4 倍で、半分に', w4 = ctx.measureText(t4).width, r4 = { x: xa - 4 - w4, y: (ya + yb) / 2 - 7, w: w4, h: 14 }; if (!hitR(r4)) ctx.fillText(t4, xa - 4, (ya + yb) / 2);
    /* いまの人数 */
    ctx.beginPath(); ctx.arc(xn, yn, 7, 0, Math.PI * 2); ctx.fillStyle = TK.COLORS[2]; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = TK.font(13, true); ctx.fillStyle = '#9c4e06'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(lab, lr.x, lr.y);
    var cost = function (v) { return v < 100 ? N.fmt(v / 100, 1) : String(Math.round(v / 100)); };
    dtable('sv3Tbl', ['人数', '±（95%）', '50% と出たときの範囲', '費用（100 人を 1）'], [30, 100, 400, 1000, 2000, 10000].map(function (v) { var m = moe(.5, v); return [v + '&nbsp;人', '±' + pct(m, 1) + '%', pct(.5 - m, 1) + '〜' + pct(.5 + m, 1) + '%', cost(v)]; }),
      { hx: 1, rowCls: function (i) { return i === 4 ? 'mk' : ''; } });
  }
  $('svSl').addEventListener('input', drawSv3);

  /* ⑥-4 自分のアンケートの不確かさ */
  function svInt(id) { var v = Number($(id).value); return isFinite(v) ? Math.round(v) : NaN; }
  function drawSv4() {
    var two = pressed('svMode') === 'two';
    [].forEach.call(document.querySelectorAll('.sv2only'), function (e) { e.hidden = !two; });
    $('svL1').textContent = two ? 'グループ 1 の人数' : '答えた人数'; $('svL2').textContent = two ? 'グループ 1 の「はい」' : '「はい」の人数';
    var G = [[svInt('svN1'), svInt('svK1')]]; if (two) G.push([svInt('svN2'), svInt('svK2')]);
    var bad = G.some(function (g) { return !(g[0] >= 1) || !(g[1] >= 0) || g[1] > g[0]; });
    var cv = TK.canvas($('cvSv4')), ctx = cv.ctx, A = { x: 20, y: 18, w: cv.w - 40, h: cv.h - 64 };
    var fr = P.frame(ctx, A, { lo: 0, hi: 1, ticks: [0, .2, .4, .6, .8, 1], step: .2 }, { lo: 0, hi: 1, ticks: [], step: 1 }, { xlabel: '「はい」の割合と 95% の範囲', ygrid: false, xfmt: function (v) { return Math.round(v * 100) + '%'; } });
    if (bad) { $('sv4Metrics').innerHTML = ''; $('svRead4').innerHTML = '人数は 1 以上、「はい」の人数は 0 以上で、答えた人数より多くならないように入れてください。'; ctx.font = TK.font(13); ctx.fillStyle = TK.COL.ink3; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('数を確かめてください', A.x + A.w / 2, A.y + A.h / 2); return; }
    var info = G.map(function (g, i) { var p = g[1] / g[0], w = wilson(g[1], g[0]); return { n: g[0], k: g[1], p: p, lo: w[0], hi: w[1], col: i ? C1 : C0, name: two ? 'グループ ' + (i + 1) : '結果' }; });
    info.forEach(function (o, i) {
      var y = A.y + A.h * (two ? (i ? .72 : .3) : .5);
      /* 95% の範囲を、両はしに棒をつけた線で表す */
      ctx.strokeStyle = o.col; ctx.lineWidth = 3; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(fr.X(o.lo), y); ctx.lineTo(fr.X(o.hi), y);
      ctx.moveTo(fr.X(o.lo), y - 11); ctx.lineTo(fr.X(o.lo), y + 11); ctx.moveTo(fr.X(o.hi), y - 11); ctx.lineTo(fr.X(o.hi), y + 11); ctx.stroke();
      ctx.beginPath(); ctx.arc(fr.X(o.p), y, 6, 0, Math.PI * 2); ctx.fillStyle = o.col; ctx.fill();
      ctx.font = TK.font(12, true); ctx.fillStyle = o.col; ctx.textBaseline = 'bottom'; var t = o.name + '：' + pct(o.p) + '%（' + pct(o.lo) + '〜' + pct(o.hi) + '%）', tw = ctx.measureText(t).width;
      var tx = Math.max(A.x, Math.min(A.x + A.w - tw, fr.X(o.p) - tw / 2)); ctx.textAlign = 'left'; ctx.fillText(t, tx, y - 15);
    });
    var o1 = info[0];
    if (!two) {
      $('sv4Metrics').innerHTML = metric('「はい」の割合', pct(o1.p, 1), '%') + metric('95% の範囲', pct(o1.lo) + '〜' + pct(o1.hi), '%') + metric('不確かさ（およそ）', o1.p === 0 || o1.p === 1 ? '—' : '±' + pct(moe(o1.p, o1.n), 0), o1.p === 0 || o1.p === 1 ? '' : '%');
      $('svRead4').innerHTML = '<b>読み取り方：</b>' + o1.n + ' 人中 ' + o1.k + ' 人（' + pct(o1.p) + '%）が「はい」。同じやり方で母集団から選び直したら、母集団での本当の割合は<b>だいたい ' + pct(o1.lo) + '%〜' + pct(o1.hi) + '% のどこか</b>、としか言えません。' +
        (o1.n < 100 ? '<br>人数が ' + o1.n + ' 人だと、不確かさはかなり大きいです。報告では「' + pct(o1.p) + '%（' + o1.n + ' 人中 ' + o1.k + ' 人、95% の範囲で ' + pct(o1.lo) + '〜' + pct(o1.hi) + '%）」のように書こう。' : '') +
        '<br>この範囲は、無作為に選んだときの偶然のぶれだけです。<b>選び方の偏りは入っていません。</b>';
    } else {
      var o2 = info[1], pp = (o1.k + o2.k) / (o1.n + o2.n), se = Math.sqrt(pp * (1 - pp) * (1 / o1.n + 1 / o2.n)), z = se > 0 ? (o1.p - o2.p) / se : 0, pv = se > 0 ? 2 * (1 - Phi(Math.abs(z))) : 1;
      $('sv4Metrics').innerHTML = metric('割合の差（1 − 2）', (o1.p - o2.p >= 0 ? '+' : '−') + pct(Math.abs(o1.p - o2.p), 1), '%') + metric('p 値（偶然この差が出る確率）', pv < 0.001 ? '0.001 未満' : N.fmt(pv, 3));
      $('svRead4').innerHTML = '<b>読み取り方：</b>グループ 1 は ' + pct(o1.p) + '%、グループ 2 は ' + pct(o2.p) + '%。' +
        (pv < 0.05 ? '<b>差がある、と考えてよい（p &lt; 0.05）。</b>もし本当は差がないとしたら、偶然これだけの差が出ることはめったにありません。' :
          '<b>差がある、とは言えない（p ≧ 0.05）。</b>2 つの範囲が大きく重なっていて、この差は偶然でも出る大きさです。「差がない」と証明できたわけではありません。') +
        '<br>考え方は <a href="#2-3">②-3</a>・<a href="#2-4">②-4</a> の仮説検定と同じです（ここでは、帰無仮説「2 つのグループで割合は同じ」を調べる、割合の差の仮説検定を使っています）。人数が少ないとき（どちらかの「はい」か「いいえ」が 5 人未満）は、めやすです。';
    }
    dtable('sv4Tbl', ['人数', '「はい」50%', '20% か 80%', '10% か 90%'], [10, 20, 30, 40, 50, 100].map(function (v) { return [v + '&nbsp;人', '±' + pct(moe(.5, v)) + '%', '±' + pct(moe(.2, v)) + '%', '±' + pct(moe(.1, v)) + '%']; }),
      { rowCls: function (i) { return info.some(function (o) { return o.n === [10, 20, 30, 40, 50, 100][i]; }) ? 'sel' : ''; } });
  }
  seg('svMode', drawSv4);
  ['svN1', 'svK1', 'svN2', 'svK2'].forEach(function (id) { $(id).addEventListener('input', drawSv4); });

  /* ---------- 章を開いたときに描く ---------- */
  var DRAW = { '1': [drawG, drawN], '2': [drawRGrid, drawRs, drawRList, drawP, drawT, drawSh], '3': [drawH, drawM, drawBx, drawB], '4': [drawS, drawE, drawC], '5': [drawR], '6': [drawSv1, drawSv2, drawSv3, drawSv4], '7': [] };
  var cur = '1';
  TK.chapters({ alias: { recordLab: '5-1' }, onShow: function (ch) { cur = ch; DRAW[ch].forEach(function (f) { f(); }); } });
  recRender(false); drawR();
  TK.secpin();
  TK.splitters('.grid2', { bp: 900 });
  window.addEventListener('tk-split', function () { DRAW[cur].forEach(function (f) { f(); }); });
  var rt = null; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { DRAW[cur].forEach(function (f) { f(); }); }, 150); });
  window.TEST = { rec: function () { return recN; }, corr: S.corr };
})();
