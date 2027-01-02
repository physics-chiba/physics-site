/* ===== 60_m2.js ===== */
/* =========================================================================
   60_m2.js … 章 ② 波の重なり合い（干渉）　②-1 左右の波源からの波／②-2 2 つの波源の干渉
   色：S₁（左の波源）から右へ＝橙、S₂（右の波源）から左へ＝青、合成波＝緑（②-1 と ②-2 の断面図でそろえる）
   ========================================================================= */
'use strict';
var M2C = { a: '#e07b18', b: '#1663b5', b2: '#0b2f63', sum: '#1c8f4a', node: '#7a4fb8' };
var M2 = {
  s1: { L: 12, ex: 4, A: 1.0, f: 0.50, v: 2.0 },                                  /* wave-basics ②-1 の最初の設定と同じ：T = 2.0 s、λ = 4.0 m */
  s2: { v: 20, d: 4.0, T: 0.050, tEnd: 4, P: [2.0, 3.0], A: 1.0 }       /* 長さ cm、速さ 20 cm/s（どの周期でも同じとする）、振幅 1.0 mm */
};
/* 方眼（1 m ごと） */
function gridPaper(ctx, x0, y0, x1, y1, step, cx, cy) {
  ctx.save(); ctx.strokeStyle = '#eef0f2'; ctx.lineWidth = 1; ctx.beginPath(); var k, v;
  for (k = Math.ceil((x0 - cx) / step - 0.01); (v = cx + k * step) <= x1 + 0.5; k++) { ctx.moveTo(Math.round(v) + 0.5, y0); ctx.lineTo(Math.round(v) + 0.5, y1); }
  for (k = Math.ceil((y0 - cy) / step); (v = cy + k * step) <= y1; k++) { ctx.moveTo(x0, Math.round(v) + 0.5); ctx.lineTo(x1, Math.round(v) + 0.5); }
  ctx.stroke(); ctx.restore();
}
/* 曲線 y = f(x)。破線は、線の長さを数えて自分で切る（長い曲線に setLineDash を使うと、毎コマとても重い。2026-12-27） */
function plotD(ctx, f, a, b, col, w, dash) {
  if (!(b > a)) return; if (!dash) { plotF(ctx, f, a, b, function (y) { return y; }, col, w); return; }
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); var x = a, y = f(a), on = true, rest = dash[0]; ctx.moveTo(x, y);
  while (x < b) { var x1 = Math.min(b, x + 2.5), y1 = f(x1), L = Math.hypot(x1 - x, y1 - y), u = 0; while (L - u > rest) { u += rest; var px = x + (x1 - x) * u / L, py = y + (y1 - y) * u / L; if (on) ctx.lineTo(px, py); else ctx.moveTo(px, py); on = !on; rest = dash[on ? 0 : 1]; } rest -= L - u; if (on) ctx.lineTo(x1, y1); x = x1; y = y1; }
  ctx.stroke(); ctx.restore();
}
function nodeDot(ctx, x, y) { ctx.save(); ctx.strokeStyle = M2C.node; ctx.lineWidth = 2; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 4.6, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
/* 凡例（右寄せ）。items：[色, 破線, 太さ, 文字] */
function legendR(ctx, items, xr, y) {
  ctx.save(); ctx.font = '600 11px ' + FONT; var w = 0; items.forEach(function (i) { w += 41 + ctx.measureText(i[3]).width; }); ctx.restore();
  var x = xr - w + 14;
  items.forEach(function (i) { ctx.save(); ctx.strokeStyle = i[0]; ctx.lineWidth = i[2]; if (i[1]) ctx.setLineDash([7, 4]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22, y); ctx.stroke(); ctx.restore(); var b = label(ctx, i[3], x + 27, y, { size: 11, color: COL.ink2, align: 'left' }); x = b.x + b.w + 14; });
}

/* =====================================================================
   ②-1 左右の波源からの波（wave-basics ②-1 のスライダーなし版）
   ===================================================================== */
/* 波源は、図の端から 1 波長（ex = λ）内側。波源の間は 3 波長で、外側へも波が進む（2026-12-27 千葉さん）。S：横 1 m、SY：たて 1 m の画素 */
function m2s1Geo(W, H) { var m = 8, S = (W - 2 * m) / (M2.s1.L + 2 * M2.s1.ex); return { x0: m, x1: W - m, S: S, SY: Math.max(S, 27), xs: m + M2.s1.ex * S, cy: Math.round(H / 2) + (W < 560 ? 18 : 10) }; }
function m2s1R(x, t) { var q = M2.s1; return WV.yFrom0(q.A, 1 / q.f, q.v, Math.abs(x), t); }         /* 左の波源（x = 0）から左右へ */
function m2s1L(x, t) { var q = M2.s1; return WV.yFrom0(q.A, 1 / q.f, q.v, Math.abs(q.L - x), t); }   /* 右の波源（x = L）から左右へ */
function m2chk(k, st, label, cls, link) { return { k: k, label: label, cls: 'chkb ' + (cls || ''), onClick: function (s) { s[st] = !s[st]; if (link) link(s); s.sync2(); s.draw(); } }; }
function m2syncer(s, map) { s.sync2 = function () { map.forEach(function (m) { setChk(s.extra[m[0]], s[m[1]]); if (m[2]) s.extra[m[0]].classList.toggle('fglow', !s[m[1]] && !s.touched2[m[0]]); if (s[m[1]]) s.touched2[m[0]] = true; }); }; s.touched2 = {}; s.sync2(); }
DEFS.m2s1 = {
  id: 'm2s1', mode: 'mode2', num: 1,
  title: '左右の波源からの波（物理基礎復習）', short: '左右の波源からの波（物理基礎復習）',
  desc: '左右の波源から、振幅と波長が同じ波を出す。2 つの波が重なると、変位は足し合わされる（<b>重ね合わせの原理</b>）。<span class="todo">スタートを押し、「合成波を表示」で、重なった所がどんな波になるか見よう。同位相と逆位相で、中点のカモの動きをくらべよう。</span>',
  strobe: false,
  init: function (s) { s.opp = false; s.sum = false; s.comp = true; s.node = false; s.beads = true; },
  onDefaults: function (s) { s.touched2 = {}; s.sync2(); s.oSeg.sync(); },
  buttons: [m2chk('sum', 'sum', '合成波を表示', '', function (s) { if (s.sum && !s.touched2.sum) s.node = true; }), m2chk('comp', 'comp', '元の 2 つの波を表示'), m2chk('node', 'node', '腹・節を表示'), m2chk('beads', 'beads', '媒質の点を表示')],
  tEnd: function (s) { return s && s.opp ? 10 : 9.5; },      /* 定在波がいちばん大きくゆれた所で止まる（2026-12-29 千葉さん）。逆位相では、その時刻が 1/4 周期ずれる */
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function (s, w) { return Math.min(Math.round(4.6 * m2s1Geo(w, 300).SY + (w < 560 ? 104 : 88)), Math.max(260, window.innerHeight - 90)); },
  afterBuild: function (s) {
    var vp = viewPanel(s, [['波', [s.extra.sum, s.extra.comp]], ['目印', [s.extra.node, s.extra.beads]]]);
    /* 「表示」の左に、②-2 と同じ同位相・逆位相のスイッチ（2027-01-02 千葉さん） */
    var tr = el('div', 'm21top'), ob = el('div', 'm21opp'); vp.insertAdjacentElement('beforebegin', tr); tr.appendChild(ob); tr.appendChild(vp); ob.appendChild(el('span', 'seglbl', '<span class="nw">2 つの波源の</span><span class="nw">振動の仕方</span>'));
    s.oSeg = segBtns(ob, '2 つの波源の振動', [[false, '同位相'], [true, '逆位相']], function () { return s.opp; }, function (o) { var e = s.ended; s.opp = o; s.oSeg.sync(); if (e) s.setT(s.tEnd()); else s.draw(); s.renderRight(); });
    /* コマ送り：1/8 周期ずつ進める（2026-12-29 千葉さん）。最後まで行ったら、次は 0 s から */
    s.bKoma = el('button', 'b act', 'コマ送り'); s.bKoma.type = 'button'; s.bKoma.title = '1/8 周期ずつ進める'; s.bReset.insertAdjacentElement('beforebegin', s.bKoma);
    s.bKoma.addEventListener('click', function () { var h = 1 / M2.s1.f / 8, n = Math.floor(s.t / h + 1e-6) + 1; s.playing = false; s.setT(s.t >= s.tEnd() - 1e-9 ? 0 : Math.min(s.tEnd(), n * h)); s.syncPlayLabel(); });
    m2syncer(s, [['sum', 'sum', 1], ['comp', 'comp'], ['node', 'node'], ['beads', 'beads']]);
  },
  draw: function (s, ctx, W, H) { drawM2S1(s, ctx, W, H); },
  right: function (s, R) {
    var on = function (k) { return !!s.opp === k ? ' class="on"' : ''; };
    R.innerHTML = mathify('<div class="qcard"><p class="qt">重ね合わせと定在波</p>' +
      '<p><b>重ね合わせの原理</b>：2 つの波が重なると、変位は足し合わされる。$y=y_1+y_2$</p>' +
      '<p>振幅と波長が同じで、逆向きに進む 2 つの波が重なると、どちらにも進まない波ができる。これを<b>定在波</b>という。</p>' +
      '<table class="reltab grid1"><tbody><tr><th>節</th><td class="l">まったく振動しない点。<b class="keyl">となりの節との間隔は $\\dfrac{\\lambda}{2}$</b></td></tr><tr><th>腹</th><td class="l">最も大きく振動する点。振幅は $2A$</td></tr></tbody></table><p class="keybox">腹と節の間隔は $\\dfrac{1}{4}\\lambda$</p>' +
      '<p class="qnow"><span class="qtag now">この図</span><span class="nw">$A=1.0$ m</span>、<span class="nw">$\\lambda=\\dfrac{v}{f}=\\dfrac{2.0}{0.50}=4.0$ m</span></p><p>節の間隔は $2.0$ m、腹と節の間隔は $1.0$ m、腹の振幅は $2.0$ m。</p>' +
      '</div><div class="qcard"><p class="qt">同位相と逆位相で、強めあう所と弱めあう所が逆転する</p>' +
      '<table class="reltab grid1 m21tab"><thead><tr><th>波源の振動</th><th>中点（カモの所）</th></tr></thead><tbody><tr' + on(false) + '><th>同位相</th><td class="l"><b class="jg S">強めあう</b>（腹）。大きくゆれる</td></tr><tr' + on(true) + '><th>逆位相</th><td class="l"><b class="jg W">弱めあう</b>（節）。ゆれない</td></tr></tbody></table>' +
      '<p>中点だけでなく、<b>すべての腹と節の位置が入れかわる</b>。</p>' +
      '<p>これは、2 つの波源をそのまま水面に置く <a class="xlink" href="#2-2">②-2</a> の干渉でも重要になる。</p>' + basicLink('2-1', '②-1') + '</div>');
  }
};
function drawM2S1(s, ctx, W, H) {
  var g = m2s1Geo(W, H), q = M2.s1, t = s.t, lam = q.v / q.f, nar = W < 560, top = nar ? 58 : 38, end = t >= s.tEnd() - 1e-9;      /* end：最後（9.5 s）で止まった所。腹・節の間隔を書く */
  var SY = Math.min(g.SY, (H - top - 70) / 4), X = function (x) { return g.xs + x * g.S; }, Y = function (y) { return g.cy - y * SY; }, inv = function (u) { return (u - g.xs) / g.S; };
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = '#eef0f2'; ctx.lineWidth = 1; ctx.beginPath(); var i, u;
  for (i = -q.ex; i <= q.L + q.ex; i++) { u = Math.round(X(i)) + 0.5; ctx.moveTo(u, top); ctx.lineTo(u, H - 26); }
  for (i = -4; i <= 4; i++) { u = Math.round(Y(i)) + 0.5; if (u > top && u < H - 26) { ctx.moveTo(g.x0, u); ctx.lineTo(g.x1, u); } }
  ctx.stroke(); ctx.restore();
  ctx.save(); ctx.strokeStyle = '#9aa1ab'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(g.x0, g.cy); ctx.lineTo(g.x1, g.cy); ctx.stroke(); ctx.restore();
  var fr = q.v * t, lo = Math.max(0, q.L - fr), hi = Math.min(q.L, fr), sg2 = s.opp ? -1 : 1, yL = function (x) { return sg2 * m2s1L(x, t); }, sum = function (x) { return m2s1R(x, t) + yL(x); }, dk = nar ? 0.6 : 0.85;      /* 逆位相なら、S₂ の変位は上下が逆 */
  if (end) {                                               /* 定在波の振動の両極端：実線と破線の間をうすくぬる */
    var env = function (sg) { return function (v) { return Y(sg * 2 * q.A * (s.opp ? Math.sin : Math.cos)(TAU * (inv(v) - q.L / 2) / lam)); }; }, e1 = env(1), e2 = env(-1);
    ctx.save(); ctx.fillStyle = 'rgba(28,143,74,.13)'; ctx.beginPath(); for (u = X(0); u <= X(q.L); u += 1.5) ctx.lineTo(u, e1(u)); for (u = X(q.L); u >= X(0); u -= 1.5) ctx.lineTo(u, e2(u)); ctx.closePath(); ctx.fill(); ctx.restore();
    plotD(ctx, e1, X(0), X(q.L), M2C.sum, 2); plotD(ctx, e2, X(0), X(q.L), M2C.sum, 2, [6, 4]);
  }
  if (s.comp) {                                            /* S₁＝太いオレンジの実線の上に、S₂＝細い青の破線。ぴったり重なっても両方の色が見える（2026-12-29 千葉さん） */
    ctx.save(); if (end) ctx.globalAlpha = 0.28;
    plotD(ctx, function (u) { return Y(m2s1R(inv(u), t)); }, Math.max(g.x0, X(-fr)), Math.min(g.x1, X(fr)), M2C.a, 5.5);
    plotD(ctx, function (u) { return Y(yL(inv(u))); }, Math.max(g.x0, X(q.L - fr)), Math.min(g.x1, X(q.L + fr)), M2C.b, 2.4, [8, 6]); ctx.restore();
  }
  if (s.sum) plotD(ctx, function (u) { return Y(sum(inv(u))); }, g.x0, g.x1, M2C.sum, 3.2);
  /* 中点にカモ。合成した変位で上下する（2027-01-02 千葉さん。「波の基礎」②-1 と同じ） */
  var dkTop = duckOn(ctx, X(q.L / 2), Y(sum(q.L / 2)), nar ? 2.6 : 3.2, dk);
  if (s.beads) { var st = nar ? 0.5 : 0.25; for (var x = -q.ex; x <= q.L + q.ex + 1e-9; x += st) bead(ctx, X(x), Y(sum(x)), nar ? 2.6 : 3.2, '#a5764a'); }
  /* 腹・節：波源の間で、2 つの波が両方とも届いている所だけ。中点 x = L/2 は、同位相なら腹、逆位相なら節 */
  if ((s.node || end) && hi > lo) for (var n = -6; n <= 6; n++) {
    var xn = q.L / 2 + n * lam / 4; if (xn < lo - 1e-9 || xn > hi + 1e-9) continue;
    if (!!(n % 2) !== s.opp) { nodeDot(ctx, X(xn), g.cy); label(ctx, '節', X(xn), g.cy + 2 * SY + 13, { size: 12, bold: true, color: '#5a2f99' }); }
    else { dotted(ctx, X(xn), Y(2), X(xn), Y(-2), 'rgba(28,143,74,.45)', [3, 3]); label(ctx, '腹', X(xn), Y(2) - (n ? 9 : 39 * dk + 12), { size: 12, bold: true, color: '#14653a' }); }
  }
  [[0, '1', '左の波源 ', M2C.a], [q.L, '2', '右の波源 ', M2C.b]].forEach(function (p) { srcDot(ctx, X(p[0]), Y(sum(p[0]))); label(ctx, p[2] + (p[1] === '1' ? 'S₁' : 'S₂'), X(p[0]), H - 12, { size: 11.5, bold: true, color: p[3] }); });
  /* 間隔（2026-12-27 千葉さんの図のとおり）：節と節は軸の上、腹と腹は軸の下、腹と節は軸の上側 */
  if (end) (s.opp ? [[2, 4, 0], [7, 9, -0.62], [9, 10, 0.72]] : [[1, 3, 0], [8, 10, -0.62], [4, 5, 0.72]]).map(function (p, i) { return p.concat([['節と節', '1/2 λ', '#6a35b8', 1], ['腹と腹', '1/2 λ', '#0b6b38', 1], ['腹と節', '1/4 λ', '#c0392b', -1]][i]); }).forEach(function (d) {
    var a = X(d[0]), b = X(d[1]), y = Y(d[2]); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.stroke();
    ctx.strokeStyle = ctx.fillStyle = d[5]; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(a + 3, y); ctx.lineTo(b - 3, y); ctx.moveTo(a, y - 7); ctx.lineTo(a, y + 7); ctx.moveTo(b, y - 7); ctx.lineTo(b, y + 7); ctx.stroke();
    [[a, 1], [b, -1]].forEach(function (v) { ctx.beginPath(); ctx.moveTo(v[0], y); ctx.lineTo(v[0] + 8 * v[1], y - 4.6); ctx.lineTo(v[0] + 8 * v[1], y + 4.6); ctx.closePath(); ctx.fill(); }); ctx.restore();
    m2Pill(ctx, d[3] + '：' + d[4], (a + b) / 2, y + d[6] * 19, nar ? 11 : 13, d[5]);
  });
  legendR(ctx, [[M2C.a, 0, 5.5, nar ? 'S₁ の波' : 'S₁ から出た波'], [M2C.b, 1, 2.4, nar ? 'S₂ の波' : 'S₂ から出た波'], [M2C.sum, 0, 3, '合成波']], g.x1 + 4, 16);      /* せまい画面でも一番上に（中点の「腹」を、上がったカモの上に書くため） */
  label(ctx, '1 目盛り 1 m', W / 2, H - 12, { size: 10.5, color: COL.sub });
  if (!s.playing && t === 0) duckCall(ctx, 'カモの人形を中点に置く', X(q.L / 2), dkTop, nar ? 14 : 17);      /* スタート前だけ */
}

/* =====================================================================
   ②-2 2 つの波源の干渉（水面波。ずっと前から伝わっている 2 つの波）
   ・座標〔cm〕：S₁(−d/2, 0)、S₂(d/2, 0)。y は図の上向き
   ===================================================================== */
function m2q(s) { return { d: s.v.d, T: s.v.T, lam: +(M2.s2.v * s.v.T).toFixed(6), opp: s.opp }; }
/* 水面の変位。S₁・S₂ の波を出す／出さない（w1・w2 = 1 か 0） */
function m2Y(q, w1, w2, x, y, t) {
  var a = Math.hypot(x + q.d / 2, y), b = Math.hypot(x - q.d / 2, y);
  return w1 * Math.sin(TAU * (t / q.T - a / q.lam)) + (q.opp ? -w2 : w2) * Math.sin(TAU * (t / q.T - b / q.lam));
}
/* 強めあう線・弱めあう線の距離の差 |l₁ − l₂|。strong = true：強めあう。同位相は mλ、逆位相は (m + 1/2)λ */
function m2Diffs(q, strong) { var o = [], h = (strong !== q.opp) ? 0 : 0.5; for (var m = 0; (m + h) * q.lam <= q.d + 1e-9; m++) o.push((m + h) * q.lam); return o; }
/* 点 P の判定。'S'：強めあう、'W'：弱めあう、''：その間 */
function m2Judge(q, x, y) {
  var l1 = Math.hypot(x + q.d / 2, y), l2 = Math.hypot(x - q.d / 2, y), D = Math.abs(l1 - l2), n = D / q.lam * 2, k = Math.round(n), on = Math.abs(n - k) < 0.02;
  return { l1: l1, l2: l2, D: D, k: k, on: on, k2: on ? ((k % 2 === 0) !== q.opp ? 'S' : 'W') : '' };
}
/* 線の近く（λ の 6 % 以内）なら、いちばん近い線の上に寄せる */
/* 点 P の吸いつき：S₁S₂ を通る線（y = 0）と、強めあう線・弱めあう線に、少し近づくと乗る（2026-12-30 千葉さん）。S：1 cm の画素 */
function m2Snap(q, p, S) {
  if (S && Math.abs(p[1]) * S < 9) p = [p[0], 0];
  var x = p[0], y = p[1], f = function (a, b) { return Math.hypot(a + q.d / 2, b) - Math.hypot(a - q.d / 2, b); }, h = q.lam / 2, D = f(x, y), tg = Math.round(D / h) * h;
  if (Math.abs(D - tg) > 0.13 * q.lam || Math.abs(tg) > q.d - 1e-6) return p;
  for (var i = 0; i < 6; i++) { var e = 1e-4, gx = (f(x + e, y) - f(x - e, y)) / (2 * e), gy = (f(x, y + e) - f(x, y - e)) / (2 * e), g2 = gx * gx + gy * gy; if (g2 < 1e-3) return p; var r = tg - f(x, y); x += r * gx / g2; y += r * gy / g2; }
  if (S && Math.hypot(x - p[0], y - p[1]) * S > 16) return p;
  return [x, y];
}
function m2Outside(q) { var p = Math.PI * q.d / q.lam; return Math.abs(q.opp ? Math.sin(p) : Math.cos(p)); }        /* 波源の外側の振幅 ÷ 2A */
var M2DIM = [[2, '2 次元'], [3, '3 次元']], M2VIEW = [['斜め上から', 0, 38], ['真上から', 0, 90]], M2EL = 26;      /* 立体は、水面が画面いっぱいに見える向き（見下ろす角 26° 以上）だけ。真横の形は下の断面図で見る */
DEFS.m2s2 = {
  id: 'm2s2', mode: 'mode2', num: 2, topRow: '.kindrow.lab',
  title: '2 つの波源の干渉', short: '2 つの波源の干渉',
  desc: '<a class="xlink" href="#2-1">②-1</a> で学んだ、2 つの波源からの波の重なり合いを <b>2 次元で考えるのが、「干渉」である。</b>②-1 の左右の波源を、そのまま水面に置いた。<span class="todo">「強めあう線」「弱めあう線」を出し、点 P をその上に動かして、2 つの波源からの距離の差を調べよう。</span>',
  strobe: false, baseRate: 0.05,
  vars: [
    { k: 'd', label: '波源の間隔', aria: '波源の間隔', min: 1, max: 6, step: 0.5, tu: 'cm', def: M2.s2.d, fmt: function (x) { return fmt(x, 1) + ' cm'; } },
    { k: 'T', label: '周期 $T$', aria: '周期', stops: [0.030, 0.040, 0.050, 0.060, 0.080], tu: 's', def: M2.s2.T, fmt: function (x) { return fmt(x, 3) + ' s'; } }
  ],
  init: function (s) { s.opp = false; s.w1 = true; s.w2 = true; s.ls = false; s.lw = false; s.ps = false; s.pw = false; s.half = true; s.ov = false; s.ax = false; s.sum = false; s.dim = 2; s.P = M2.s2.P.slice(); s.cam = { az: M2VIEW[0][1], el: M2VIEW[0][2] }; },
  onDefaults: function (s) { s.touched2 = {}; s.sync2(); s.bOv.classList.add('pushme'); s.bSum.classList.add('pushme'); s.bFull.classList.add('pushme'); m2s2Sync(s); s.resize(); },
  onChanged: function () { return 'keepT'; },
  buttons: [m2chk('w1', 'w1', 'S₁ の波', 'sw1', m2s2Sync), m2chk('w2', 'w2', 'S₂ の波', 'sw2', m2s2Sync), m2chk('ls', 'ls', '強めあう線'), m2chk('lw', 'lw', '弱めあう線'), m2chk('ps', 'ps', '強めあう点 <i class="pk">●</i>'), m2chk('pw', 'pw', '弱めあう点 <i class="pk w">○</i>')],
  tEnd: function () { return M2.s2.tEnd; },      /* 4 s まで（2026-12-28 千葉さん） */
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function (s, w) { return m2Geo(w, s).H; },
  afterBuild: function (s) {
    var kr = el('div', 'kindrow lab'); kr.appendChild(el('span', 'seglbl', '2 つの波源の振動の仕方')); s.L.insertBefore(kr, s.L.querySelector('.ctrls')); s.oSeg = segBtns(kr, '2 つの波源の振動', [[false, '同位相'], [true, '逆位相']], function () { return s.opp; }, function (o) { s.opp = o; m2s2Sync(s); s.draw(); s.renderRight(); });
    /* 2・3 次元の切りかえは、「表示」のパネルの最初に大きく（1 次元は下の断面図） */
    var dr = el('div');
    s.dSeg = segBtns(dr, '2・3 次元の切りかえ', M2DIM, function () { return s.dim; }, function (d) { s.dim = d; m2s2Sync(s); s.resize(); s.draw(); }); s.dSeg.classList.add('dim');
    s.bOv = el('button', 'b chkb ovb two2 pushme', '<span>波の重なり方<br>（1 次元）</span>'); s.bOv.type = 'button'; dr.appendChild(s.bOv); s.bOv.addEventListener('click', function () { s.ov = !s.ov; s.bOv.classList.remove('pushme'); m2s2Sync(s); s.draw(); });
    fullBtn(s, kr); viewPanel(s, [['見る向き', [s.dSeg]], ['波', [s.extra.w1, s.extra.w2]], ['点 P', [s.bOv]], ['強めあう所・弱めあう所', [s.extra.ls, s.extra.lw, s.extra.ps, s.extra.pw]]]);
    s.vBox = el('span', 'dimview over'); s.cw.appendChild(s.vBox);
    s.vB = M2VIEW.map(function (v) { var b = el('button', 'b', v[0]); b.type = 'button'; b.addEventListener('click', function () { s.cam.az = v[1]; s.cam.el = v[2]; m2s2Sync(s); s.draw(); }); s.vBox.appendChild(b); return b; });
    /* 下の y-x 図の中の「合成波と腹・節を表示」（2026-12-28 千葉さん） */
    s.bSum = el('button', 'b chkb sumb pushme', '合成波と腹・節を表示'); s.bSum.type = 'button'; s.cw.appendChild(s.bSum); s.bSum.addEventListener('click', function () { s.sum = !s.sum; s.bSum.classList.remove('pushme'); m2s2Sync(s); s.draw(); });
    slowNote(s, '※ 実際の約 1/20 の速さで描いている。');
    /* 水面の下半分（S₁S₂ より手前）は、最初は出さない。上半分と対称なので、ボタンで出す（2026-12-27 千葉さん） */
    var hb = el('div', 'halfrow'); s.bHalf = el('button', 'b halfb'); s.bHalf.type = 'button'; hb.appendChild(s.bHalf); s.cw.insertAdjacentElement('afterend', hb);
    s.bHalf.addEventListener('click', function () { s.half = !s.half; if (s.half) s.P[1] = Math.abs(s.P[1]); m2s2Sync(s); s.resize(); s.draw(); s.renderRight(); });
    /* 直線 S₁S₂ の上の波形（下の y-x 図）と、上の図の黒い横軸も、最初はたたんでおく（2026-12-29 千葉さん） */
    s.bAx = el('button', 'b halfb'); s.bAx.type = 'button'; hb.appendChild(s.bAx); s.bAx.addEventListener('click', function () { s.ax = !s.ax; m2s2Sync(s); s.resize(); s.draw(); });
    s.R.innerHTML = ''; s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn); s.pbox = el('div', 'qcard ppbox', mathify('<p class="qt">点 P での波の重なり方（1 次元）</p>')); s.pcv = el('canvas', 'ppcv'); s.pcv.setAttribute('aria-label', '2 つの波源から点 P までの波と、点 P の振動'); s.pbox.appendChild(s.pcv); s.R.appendChild(s.pbox); s.Rlow = el('div', 'rdyn'); s.R.appendChild(s.Rlow);
    s.R.appendChild(el('div', 'm4hcredit', '本教材の画面構成・機能は、PHYSICS STUDIO（物理工房）の「水面波の干渉」を参考に作成しました。'));
    m2syncer(s, [['w1', 'w1'], ['w2', 'w2'], ['ls', 'ls', 1], ['lw', 'lw', 1], ['ps', 'ps'], ['pw', 'pw']]);
    m2s2Sync(s); m2s2Bind(s);
  },
  draw: function (s, ctx, W, H) { drawM2S2(s, ctx, W, H); if (s.pcv) drawM2P(s); },
  right: function (s, R) { rightM2S2(s, R); }
};
/* 全画面（2026-12-27 千葉さん）：波源の振動の仕方のボタンから、図の下のボタンまでを、画面いっぱいに出す。「全画面をやめる」か Esc でもどる。
   右の列（考え方・点 P での波）も、広い画面では右に、せまい画面では下に出す（2026-12-28 千葉さん）。節のカード全体（.sec）を全画面にする
   ブラウザの全画面が使えないとき（スマホなど）は、ページの中で画面いっぱいに広げる */
function fullBtn(s, row) {
  var sec = s.L.closest('.sec'), b = s.bFull = el('button', 'b fullb pushme', '⛶ 全画面'); b.type = 'button'; row.appendChild(b);
  var fit = function () { if (!s.fs) return; var u = 0; [].forEach.call(s.L.children, function (c) { if (c !== s.cw && c.offsetParent !== null) u += c.offsetHeight + 12; }); s.fsH = window.innerHeight - u - 22; s.resize(); s.draw(); };
  s.setFull = function (on) {
    if (s.fs === on) return; s.fs = on; s.L.classList.toggle('fullon', on); sec.classList.toggle('secfull', on); document.documentElement.classList.toggle('hasfull', on); b.textContent = on ? '✕ 全画面をやめる（Esc）' : '⛶ 全画面';
    if (on) { if (sec.requestFullscreen) { var p = sec.requestFullscreen(); if (p && p.catch) p.catch(function () {}); } fit(); setTimeout(fit, 60); }
    else { if (document.fullscreenElement === sec) document.exitFullscreen(); s.resize(); s.draw(); s.L.scrollIntoView({ block: 'nearest' }); }
  };
  b.addEventListener('click', function () { b.classList.remove('pushme'); s.setFull(!s.fs); });
  document.addEventListener('fullscreenchange', function () { if (s.fs && !document.fullscreenElement) s.setFull(false); else fit(); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && s.fs) s.setFull(false); }); window.addEventListener('resize', function () { setTimeout(fit, 30); });
}
function m2s2Sync(s) {
  s.oSeg.sync(); s.dSeg.sync(); s.vBox.style.display = s.dim === 3 ? '' : 'none'; if (s.bHalf) { s.bHalf.textContent = s.half ? 'S₁ S₂ が図の下部に作る波も表示する' : 'S₁ S₂ が図の下部に作る波を隠す'; } if (s.bAx) s.bAx.textContent = s.ax ? '直線S₁S₂上の波形を隠す' : '直線S₁S₂上の波形を表示する'; s.bSum.style.display = s.ax ? '' : 'none'; setChk(s.bOv, s.ov); setChk(s.bSum, s.sum && s.w1 && s.w2); s.bSum.disabled = !(s.w1 && s.w2); if (s.bSum.disabled) s.bSum.dataset.why = '「S₁ の波」と「S₂ の波」を両方 ON にすると、合成波と腹・節を表示できる。'; else delete s.bSum.dataset.why; s.cv.style.touchAction = s.dim === 3 ? 'none' : 'pan-y';
  s.vB.forEach(function (b, i) { b.classList.toggle('on', Math.abs(s.cam.az - M2VIEW[i][1]) < 0.5 && Math.abs(s.cam.el - M2VIEW[i][2]) < 0.5); });
  s.cv.setAttribute('aria-label', s.dim === 3 ? '水面を立体で見た図' : '水面を上から見た図');
}
/* 片方の波だけを出しているときは、もう片方の波源を出さない（2026-12-28 千葉さん）。k：−1＝S₁、1＝S₂。両方 OFF のときは両方出す */
function m2Has(s, k) { return k < 0 ? s.w1 || !s.w2 : s.w2 || !s.w1; }
var M2CR = 28;                                             /* 断面図の中の、凡例と「合成波と腹・節を表示」の行の高さ */
/* 図の割りつけ：上に水面（h）、下に断面図（c）。S：1 cm の画素。2 次元と 3 次元で同じ */
function m2Geo(W, s) {
  var lo = window.innerHeight < 560, h = lo ? clamp(window.innerHeight - 190, 170, 260) : Math.round(clamp(W * 0.6, 264, 420)), c = s.ax ? (lo ? 104 : 150) + M2CR : 0, gp = s.ax ? 10 : 0;
  if (s.fs) { var av = Math.max(160, s.fsH - gp - c); h = s.half ? Math.min(W * 0.62, 2 * (av - 42)) : av; }      /* 全画面：残りの高さいっぱい */
  var S = Math.min(W / 13, h / 6.9), cy = h / 2, h2 = s.half ? Math.round(cy + 42) : h;      /* 下半分を出さないときも、上半分の大きさと位置は同じ */
  return { h: h2, c: c, gap: gp, H: h2 + gp + c, S: S, cx: W / 2, cy: cy };
}
/* 水面の濃淡。距離は 1 度だけ計算して覚え、毎コマは sin・cos の重ね合わせだけにする（値は m2Y と同じ） */
function m2Field(s, ctx, W, g, q) {
  var nx = Math.max(2, Math.round(W / 2)), ny = Math.max(2, Math.round(g.h / 2)), key = [W, g.h, g.cy, g.S, q.d, q.lam, q.opp, s.w1, s.w2].join(), F = s._f;
  if (!F || F.key !== key) {
    F = s._f = { key: key, C: new Float32Array(nx * ny), S: new Float32Array(nx * ny) }; var i = 0, sg = q.opp ? -1 : 1, kk = TAU / q.lam;
    for (var b = 0; b < ny; b++) for (var a = 0; a < nx; a++, i++) {
      var x = ((a + 0.5) * W / nx - g.cx) / g.S, y = ((b + 0.5) * g.h / ny - g.cy) / g.S, r1 = kk * Math.hypot(x + q.d / 2, y), r2 = kk * Math.hypot(x - q.d / 2, y);
      F.C[i] = (s.w1 ? Math.cos(r1) : 0) + (s.w2 ? sg * Math.cos(r2) : 0); F.S[i] = (s.w1 ? Math.sin(r1) : 0) + (s.w2 ? sg * Math.sin(r2) : 0);
    }
  }
  waterCS(ctx, W, g.h, nx, ny, F.C, F.S, Math.sin(TAU * s.t / q.T), Math.cos(TAU * s.t / q.T), 2);
}
/* 円のうち、上下 ±hh〔px〕の枠に入る所だけを描く（枠の外の長い破線は、見えないのに重い） */
function ringIn(ctx, x, y, R, hh) {
  if (!(R > 0)) return; if (R <= hh) { ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke(); return; }
  var a = Math.asin(hh / R); ctx.beginPath(); ctx.arc(x, y, R, -a, a); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, R, Math.PI - a, Math.PI + a); ctx.stroke();
}
function m2Curve(q, D, sg, yy) { var a = D / 2, b2 = q.d * q.d / 4 - a * a; return sg * a * Math.sqrt(1 + yy * yy / b2); }
function drawM2S2(s, ctx, W, H) {
  var g = m2Geo(W, s), q = m2q(s), t = s.t; ctx.clearRect(0, 0, W, H);
  if (s._sy !== g.h + g.gap) { s._sy = g.h + g.gap; s.bSum.style.top = (g.h + g.gap + 24) + 'px'; }
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, g.h, 12); ctx.clip();
  if (s.dim === 2) m2Top(s, ctx, W, g, q, t); else m2Solid(s, ctx, W, g, q, t);
  ctx.restore();
  if (s.ax) m2Cut(s, ctx, 0, g.h + g.gap, W, g.c, q);
}
/* 強めあう線（実線）・弱めあう線（破線）。put(点の並び, strong)。双曲線と、差がちょうど d のときの半直線（波源の外側） */
function m2Lines(s, q, X, Yy, put, N) {
  N = N || 60;                                             /* 1 本の半分の点の数 */
  [['ls', true], ['lw', false]].forEach(function (p) {
    if (!s[p[0]] || !s.w1 || !s.w2) return;
    m2Diffs(q, p[1]).forEach(function (D) {
      [1, -1].forEach(function (sg) {
        if (D < 1e-9 && sg < 0) return; var pts = [], i;
        if (q.d - D < 1e-6) { for (i = 0; i <= N; i++) pts.push([sg * (q.d / 2 + (X - q.d / 2) * i / N), 0]); }
        else for (i = -N; i <= N; i++) { var yy = Yy * i / N; pts.push([m2Curve(q, D, sg, yy), yy]); }
        put(pts, p[1], D);
      });
    });
  });
}
/* 波面が重なっている所：山と山・谷と谷＝強めあう点 ●、山と谷＝弱めあう点 ○（2026-12-27 千葉さん）。
   S₁ から r₁・S₂ から r₂ の 2 つの円の交点を、本当の波面の位置から求める。返す値：[x, y, 強めあう] */
function m2Cross(q, t, rm, strong, weak) {
  var o = [], R = function (opp) { var a = []; for (var k = 0; k < 2; k++) for (var n = -1; n < 60; n++) { var f = t / q.T; f -= Math.floor(f); var r = q.lam * (f - 0.25 - k * 0.5 - (opp ? 0.5 : 0) + n); if (r > 1e-6 && r < rm) a.push([r, k]); } return a; }, A = R(false), B = R(q.opp);
  A.forEach(function (a) { B.forEach(function (b) {
    var st = a[1] === b[1]; if (!(st ? strong : weak) || a[0] + b[0] < q.d - 1e-9 || Math.abs(a[0] - b[0]) > q.d + 1e-9) return;
    var x = (a[0] * a[0] - b[0] * b[0]) / (2 * q.d), y = Math.sqrt(Math.max(0, a[0] * a[0] - (x + q.d / 2) * (x + q.d / 2))); o.push([x, y, st]); if (y > 1e-6) o.push([x, -y, st]);
  }); });
  return o;
}
function m2Dots(s, ctx, q, t, rm, at, W, h) {
  if (!(s.ps || s.pw) || !s.w1 || !s.w2) return; var P = m2Cross(q, t, rm, s.ps, s.pw).filter(function (p) { return !(s.dim === 3 && s.half && p[1] < 0); });
  [true, false].forEach(function (st) {
    ctx.save(); ctx.beginPath(); P.forEach(function (p) { if (p[2] !== st) return; var a = at(p[0], p[1]); if (a.x < -8 || a.x > W + 8 || a.y < -8 || a.y > h + 8) return; ctx.moveTo(a.x + 5, a.y); ctx.arc(a.x, a.y, 5, 0, TAU); });
    ctx.fillStyle = st ? '#ff7a00' : '#fff'; ctx.strokeStyle = st ? '#fff' : '#d2261f'; ctx.lineWidth = st ? 1.4 : 2.4; ctx.fill(); ctx.stroke(); ctx.restore();
  });
}
function m2Top(s, ctx, W, g, q, t) {
  var X = function (x) { return g.cx + x * g.S; }, Y = function (y) { return g.cy - y * g.S; };
  m2Field(s, ctx, W, g, q);
  /* 波面：山＝実線、谷＝破線。S₁ は橙、S₂ は青 */
  var rm = Math.hypot(W, g.h) / g.S;
  [[s.w1, -1, M2C.a, 0], [s.w2, 1, M2C.b2, q.opp ? 0.5 : 0]].forEach(function (p) {
    if (!p[0]) return; ctx.save(); ctx.strokeStyle = p[2];
    for (var k = 0; k < 2; k++) for (var n = -1; n < 60; n++) { var r = q.lam * (t / q.T - 0.25 - k * 0.5 - p[3] + n) ; r -= Math.floor(t / q.T) * q.lam; if (r <= 0.02 || r > rm) continue; ctx.setLineDash(k ? [4, 4] : []); ctx.lineWidth = k ? 1.1 : 1.8; ringIn(ctx, X(p[1] * q.d / 2), Y(0), r * g.S, g.cy + 4); }
    ctx.restore();
  });
  var pj = function (p) { return { x: X(p[0]), y: Y(p[1]) }; }, tags = [];
  if (s.ax) m2Axis(ctx, W, g.cy, true);                               /* 下の断面図の線。下の図の横軸と同じ黒い矢印 */
  m2Lines(s, q, W / 2 / g.S + 0.2, g.cy / g.S + 0.2, function (pts, st, D) {
    var a = pts.map(pj); polyLine(ctx, a, 'rgba(255,255,255,.8)', st ? 5 : 4, st ? null : [8, 6]); polyLine(ctx, a, st ? '#0a8f45' : '#12b76a', st ? 3 : 2.2, st ? null : [8, 6]);
    if (st && q.d - D > 1e-6) { var e = m2Curve(q, D, pts[60][0] < 0 ? -1 : 1, (g.cy - 13) / g.S); tags.push([X(e), Math.floor(D / q.lam + 1e-6)]); }
  });
  m2Dots(s, ctx, q, t, rm, function (x, y) { return { x: X(x), y: Y(y) }; }, W, g.h);
  /* 点 P と l₁・l₂ */
  var px = X(s.P[0]), py = Y(s.P[1]); [[-1, '1', M2C.a], [1, '2', M2C.b2]].forEach(function (p) {
    if (!m2Has(s, p[0])) return; var sx = X(p[0] * q.d / 2), mx = (sx + px) / 2, my = (g.cy + py) / 2; polyLine(ctx, [{ x: sx, y: g.cy }, { x: px, y: py }], 'rgba(255,255,255,.85)', 4.5); polyLine(ctx, [{ x: sx, y: g.cy }, { x: px, y: py }], '#14171c', 1.8, [4, 3]);
    m2Tag(ctx, 'l', p[1], mx + p[0] * (s.ov ? 36 : 14), my, W, g.h);
  });
  tags.sort(function (a, b) { return a[1] - b[1]; }); var used = []; tags.forEach(function (q) { if (q[0] < 24 || q[0] > W - 24) return; [13, 31, 49].some(function (y) { if (used.some(function (u) { return Math.abs(u[0] - q[0]) < 40 && Math.abs(u[1] - y) < 17; }) || (Math.abs(q[0] - px) < 40 && Math.abs(py - y) < 27)) return false; used.push([q[0], y]); m2Pill(ctx, 'm = ' + q[1], q[0], y, 10.5, '#0a6b35'); return true; }); });      /* 近い線の札は、段をずらして全部書く */
  [-1, 1].forEach(function (k) { if (m2Has(s, k)) srcTop(ctx, X(k * q.d / 2), g.cy, Math.sin(TAU * t / q.T) * (k > 0 && q.opp ? -1 : 1), 0.8); else return; m2Tag(ctx, 'S', k < 0 ? '1' : '2', X(k * q.d / 2), g.cy + 24, W, g.h); });
  if (s.ov) m2Over(s, ctx, q, t, function (x, y) { return { x: X(x), y: Y(y) }; });
  if (s.ov) m2Tag(ctx, 'P', '', px + (px > W - 48 ? -32 : 32), py, W, g.h, 1); else m2P(ctx, px, py, W, g.h);
}
/* S₁S₂ を通る線：上の図と下の断面図で、同じ太さの黒い矢印（2026-12-27 千葉さん） */
function m2Axis(ctx, W, y, halo, col) {
  ctx.save(); if (halo) { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(6, y); ctx.lineTo(W - 4, y); ctx.stroke(); }
  ctx.strokeStyle = ctx.fillStyle = col || '#14171c'; ctx.lineWidth = col ? 2 : 2.6; ctx.beginPath(); ctx.moveTo(6, y); ctx.lineTo(W - 16, y); ctx.stroke(); m2Head(ctx, W - 5, y, 0); ctx.restore();
}
function m2Head(ctx, x, y, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-13, -6); ctx.lineTo(-13, 6); ctx.closePath(); ctx.fill(); ctx.restore(); }
/* 点 P での重なり方を、水面の図に重ねて描く：S₁P・S₂P の線の上の波（橙・青）と、点 P での合成（緑）。右の 1 次元の図と同じ波。
   波の変位は、線に垂直な向きにかく（P が波源の真上にあっても波の形が見えるように）。at：水面の点 → 画面の点 */
function m2Over(s, ctx, q, t, at) {
  var p = at(s.P[0], s.P[1]), a = clamp((p.y - 10) / 2, 10, 20), v = [0, 0];
  [[s.w1, -1, M2C.a, 1], [s.w2, 1, '#2f7bdc', q.opp ? -1 : 1]].forEach(function (k, n) {
    if (!k[0]) return; var xs = k[1] * q.d / 2, l = Math.hypot(s.P[0] - xs, s.P[1]), o = at(xs, 0), L = Math.hypot(p.x - o.x, p.y - o.y); if (L < 6) return;
    var nx = (p.y - o.y) / L, ny = -(p.x - o.x) / L; if (ny > 1e-6 || (Math.abs(ny) <= 1e-6 && nx > 0)) { nx = -nx; ny = -ny; }
    var f = function (r) { return k[3] * Math.sin(TAU * (t / q.T - r / q.lam)); }, c = [], N = 240; for (var i = 0; i <= N; i++) { var w = i / N, b = at(xs + (s.P[0] - xs) * w, s.P[1] * w), h = a * f(l * w); c.push({ x: b.x + nx * h, y: b.y + ny * h }); }
    polyLine(ctx, c, 'rgba(255,255,255,.9)', 6.5); polyLine(ctx, c, k[2], 3.2); v[n] = f(l);
  });
  var y = function (u) { return p.y - a * u; }, sum = v[0] + v[1]; ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.beginPath(); ctx.roundRect(p.x - 19, y(2) - 9, 38, 4 * a + 18, 9); ctx.fill(); ctx.restore();
  dotted(ctx, p.x - 17, p.y, p.x + 17, p.y, 'rgba(20,23,28,.7)', [4, 3]);
  if (s.w1) m2VArrow(ctx, p.x - 11, p.y, y(v[0]), M2C.a, 3.2); if (s.w2) m2VArrow(ctx, p.x + 11, y(v[0]), y(sum), '#2f7bdc', 3.2); m2VArrow(ctx, p.x, p.y, y(sum), M2C.sum, 4.2); bead(ctx, p.x, y(sum), 6.5, M2C.sum);
}
function m2P(ctx, x, y, W, h) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#d1352b'; ctx.stroke(); ctx.restore(); m2Tag(ctx, 'P', '', x + (x > W - 34 ? -19 : 19), y, W, h, 1); }
function m2Pill(ctx, tx, x, y, sz, col) { ctx.save(); ctx.font = '700 ' + sz + 'px ' + FONT; var w = ctx.measureText(tx).width + 10; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - sz * 0.8, w, sz * 1.6, 5); ctx.fill(); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx, x, y + 0.5); ctx.restore(); }
/* 立体の図の右下に、小さく「ドラッグして視点を動かせます」（canvas の中に描く図用。①-1・③-1 は dragNote） */
function m2DragTag(ctx, W, y) { ctx.save(); ctx.font = '700 10.5px ' + FONT; var w = ctx.measureText('ドラッグして視点を動かせます').width + 10; ctx.restore(); m2Pill(ctx, 'ドラッグして視点を動かせます', W - w / 2 - 6, y, 10.5, '#3a414c'); }
function m2Tag(ctx, s, sub, x, y, W, h, up) { x = clamp(x, 14, W - 14); y = clamp(y, 12, h - 12); ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.roundRect(x - 11, y - 11, 22, 22, 6); ctx.fill(); ctx.restore(); if (up) label(ctx, s, x, y, { size: 14, bold: true, halo: false }); else sym(ctx, s, x, y, { size: 15, sub: sub, halo: false }); }
/* λ の何倍か。0.5 の倍数ならきっちり、ほかは小数 2 けた */
function m2Lam(n) { var k = Math.round(n * 2) / 2, on = Math.abs(n - k) < 0.005; return (on ? (k === 1 ? '' : String(k)) : fmt(n, 2)) + 'λ'; }
/* 3 次元：水面を画面いっぱいに塗る（2026-12-27 千葉さん「画面全体に波が進んでいる感じ」）。
   画面のたての列ごとに、手前から奥へ高さを調べ、手前の波にかくれない所だけを塗る。高さは m2Y と同じ重ね合わせ
   （距離は向きが変わったときだけ計算して覚える）。色は高さ（山＝明るい）＋斜面の向きの明暗 */
var M2SOL = { Z: 0.13, D: 4.5 };                          /* Z：変位 1 の高さ〔cm〕、D：断面で見せる水の深さ（変位の単位） */
function m2SolidGeo(W, g, c) { var S = g.S, el = c.el * Math.PI / 180; return { S: S, cx: g.cx, cy: g.cy, ce: Math.cos(el), se: Math.sin(el), ca: Math.cos(c.az * Math.PI / 180), sa: Math.sin(c.az * Math.PI / 180) }; }
function m2SolidPt(e, x, y, u) { var x1 = x * e.ca + y * e.sa, y1 = x * e.sa - y * e.ca; return { x: e.cx + x1 * e.S, y: e.cy - (u * (e.Z || M2SOL.Z) * e.ce - y1 * e.se) * e.S }; }
var _m2cv = null;
/* o：{ key, half, amp（色の幅。2 つの波なら 2）, lam, T, fn(x, y) → _wc・_ws に入れる }。変位 u = sin(2πt/T)·_wc − cos(2πt/T)·_ws。③-1 でも使う */
var _wc = 0, _ws = 0, _wk = 0;                             /* _wk：波が着く時刻（o.arr のとき） */
function m2Water3(s, ctx, W, g, e, o) {
  var st = o.st || Math.max(W < 480 ? 1.6 : 1.5, W / 620), nx = Math.ceil(W / st), ny = Math.ceil(g.h / st), Z = e.Z || M2SOL.Z, am = o.amp / 2, zm = o.amp * Z * e.ce, yn = ((g.h - e.cy) / e.S + zm) / e.se, yf = -(e.cy / e.S + zm) / e.se, nd = Math.ceil((yn - yf) * e.S * e.se / st);
  var key = [W, g.h, s.cam.az, s.cam.el, o.key].join(), F = s._f3, i, j, n = 0, half = o.half;
  if (!F || F.key !== key) {
    F = s._f3 = { key: key, C: new Float32Array(nx * nd), S: new Float32Array(nx * nd), A: new Int32Array(nx), B: new Int32Array(nx), K: o.arr ? new Float32Array(nx * nd) : null };
    for (i = 0; i < nx; i++) { F.A[i] = nd; F.B[i] = nd; }      /* A：S₁S₂ の線より奥が始まる番号、B：終わる番号（half のとき） */
    for (i = 0; i < nx; i++) for (j = 0; j < nd; j++, n++) {
      var x1 = ((i + 0.5) * st - e.cx) / e.S, y1 = yn + (yf - yn) * j / (nd - 1), x = x1 * e.ca + y1 * e.sa, y = x1 * e.sa - y1 * e.ca; o.fn(x, y); F.C[n] = _wc; F.S[n] = _ws; if (F.K) F.K[n] = _wk;
      if (half) { if (y >= 0 && F.A[i] === nd) F.A[i] = j; if (y < 0 && F.A[i] < nd && F.B[i] === nd) F.B[i] = j; }
    }
  }
  if (!_m2cv) _m2cv = document.createElement('canvas'); if (_m2cv.width !== nx || _m2cv.height !== ny) { _m2cv.width = nx; _m2cv.height = ny; }
  var im = _m2cv.getContext('2d').createImageData(nx, ny), D = new Uint32Array(im.data.buffer), sw = Math.sin(TAU * s.t / o.T), cw = Math.cos(TAU * s.t / o.T), A = WATER_COL.light[0], B = WATER_COL.light[1];
  var kz = Z * e.ce * e.S / st, k0 = e.cy / st, ks = e.se * e.S / st, gl = 1.6 / am * o.lam / ((yn - yf) / (nd - 1) * TAU * 2);
  for (i = 0, n = 0; i < nx; i++) {
    var yb = ny, up = null, j0 = half ? F.A[i] : 0, j1 = half ? F.B[i] : nd;
    for (n = i * nd + j0, j = j0; j < j1; j++, n++) {
      var u = F.K && s.t < F.K[n] ? 0 : sw * F.C[n] - cw * F.S[n], yy = k0 - u * kz + (yn + (yf - yn) * j / (nd - 1)) * ks, t = Math.max(0, Math.ceil(yy - 0.5));
      if (half && j === j0 && j0 > 0) {                     /* S₁S₂ の線で切った断面：水の側面を、水面の下へ少しだけ */
        yb = Math.max(0, Math.min(ny, Math.ceil(yy + (u + M2SOL.D * am) * kz))); for (var w = t; w < yb; w++) D[w * nx + i] = (255 << 24) | (142 << 16) | (92 << 8) | 38; yb = Math.min(yb, t); up = u; continue;
      }
      if (t < yb) {
        var li = up === null ? 0 : clamp((up - u) * gl, -1, 1), v = clamp(u * 0.25 / am + 0.46 + 0.2 * li, 0, 1);      /* li：奥へ下がる斜面＝明るい、奥へ上がる（こちらを向く）斜面＝暗い */
        var col = (255 << 24) | ((A[2] + (B[2] - A[2]) * v) << 16) | ((A[1] + (B[1] - A[1]) * v) << 8) | (A[0] + (B[0] - A[0]) * v);
        for (var r = t; r < yb; r++) D[r * nx + i] = col; yb = t;
      }
      up = u;
    }
  }
  _m2cv.getContext('2d').putImageData(im, 0, 0); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low'; ctx.drawImage(_m2cv, 0, 0, nx * st, ny * st); ctx.restore();
}
function m2Solid(s, ctx, W, g, q, t) {
  var e = m2SolidGeo(W, g, s.cam), w1 = s.w1 ? 1 : 0, w2 = s.w2 ? 1 : 0, u = function (x, y) { return m2Y(q, w1, w2, x, y, t); }, P = function (x, y) { return m2SolidPt(e, x, y, u(x, y)); }, R = (W + g.h / e.se) / e.S / 2 + 1;
  var kk = TAU / q.lam, sg = q.opp ? -w2 : w2;
  ctx.fillStyle = '#e9eef3'; ctx.fillRect(0, 0, W, g.h);
  m2Water3(s, ctx, W, g, e, { key: [q.d, q.lam, q.opp, s.w1, s.w2, s.half].join(), half: s.half, amp: 2, lam: q.lam, T: q.T, fn: function (x, y) { var r1 = kk * Math.hypot(x + q.d / 2, y), r2 = kk * Math.hypot(x - q.d / 2, y); _wc = w1 * Math.cos(r1) + sg * Math.cos(r2); _ws = w1 * Math.sin(r1) + sg * Math.sin(r2); } });
  m2Lines(s, q, R, R, function (pts, st) {
    var a = (s.half ? pts.filter(function (p) { return p[1] >= 0; }) : pts).map(function (p) { return P(p[0], p[1]); }); if (a.length < 2) return; polyLine(ctx, a, 'rgba(255,255,255,.8)', 4.5); polyLine(ctx, a, st ? '#0a8f45' : '#12b76a', st ? 2.6 : 2.6, st ? null : [8, 6]);
  }, 200);
  m2Dots(s, ctx, q, t, R * 1.5, P, W, g.h);
  if (s.ax) { var cut = []; for (var i = 0; i <= 500; i++) cut.push(P(-R + 2 * R * i / 500, 0)); polyLine(ctx, cut, 'rgba(255,255,255,.7)', 5); polyLine(ctx, cut, '#14171c', 2.6);
  for (i = 500; i > 1 && !(cut[i].x < W - 6 && cut[i].x > 6 && cut[i].y > 6 && cut[i].y < g.h - 6); i--); ctx.fillStyle = '#14171c'; m2Head(ctx, cut[i].x, cut[i].y, Math.atan2(cut[i].y - cut[Math.max(0, i - 6)].y, cut[i].x - cut[Math.max(0, i - 6)].x)); }
  [-1, 1].forEach(function (k) { if (!m2Has(s, k)) return; var o = P(k * q.d / 2, 0); srcDot(ctx, o.x, o.y); m2Tag(ctx, 'S', k < 0 ? '1' : '2', o.x, o.y + 22, W, g.h); }); m2DragTag(ctx, W, g.h - 56);
  if (s.ov) m2Over(s, ctx, q, t, function (x, y) { return m2SolidPt(e, x, y, 0); });
  var o = P(s.P[0], s.P[1]), oo = m2SolidPt(e, s.P[0], s.P[1], 0); if (o.x > 0 && o.x < W && o.y > 0 && o.y < g.h) { if (s.ov) m2Tag(ctx, 'P', '', oo.x + (oo.x > W - 48 ? -32 : 32), oo.y, W, g.h, 1); else m2P(ctx, o.x, o.y, W, g.h); }
}
/* ---- 点 P での重なり方（右の列。2026-12-27 千葉さん）----
   左の面：S₁ から P まで（長さ l₁）の波。右の面：S₂ から P まで（長さ l₂）の波。長さは同じ縮尺。
   まん中：点 P。2 つの波の変位の矢印をつないだ所が、点 P の変位（重ね合わせ） */
function m2PGeo(W) { var sm = W < 420, a = sm ? 29 : 37, g0 = sm ? 26 : 40, xc = W / 2, rise = sm ? 40 : 48, yP = 2 * a + (sm ? 46 : 50); return { a: a, g0: g0, xc: xc, rise: rise, yP: yP, L: xc - g0 - (sm ? 24 : 34), H: yP + rise + a + 46, sm: sm }; }
function m2VArrow(ctx, x, y0, y1, col, w) {
  var d = y1 < y0 ? -1 : 1, L = Math.abs(y1 - y0); if (L < 1.5) return; var h = Math.min(9, L * 0.6); ctx.save(); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1 - d * h * 0.8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x - 5.5 * h / 9, y1 - d * h); ctx.lineTo(x + 5.5 * h / 9, y1 - d * h); ctx.closePath(); ctx.fill(); ctx.restore();
}
/* 進む向きの太い矢印 */
function m2Go(ctx, x0, y0, x1, y1, col) { ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); var L = Math.hypot(x1 - x0, y1 - y0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-13, -8); ctx.lineTo(-13, -3.4); ctx.lineTo(-L, -3.4); ctx.lineTo(-L, 3.4); ctx.lineTo(-13, 3.4); ctx.lineTo(-13, 8); ctx.closePath(); ctx.fill(); ctx.restore(); }
function drawM2P(s) {
  if (!s.pcv.offsetParent) return;
  var W = Math.max(240, Math.floor(s.pbox.clientWidth - parseFloat(getComputedStyle(s.pbox).paddingLeft) * 2)), g = m2PGeo(W), ctx = prep(s.pcv, W, g.H), q = m2q(s), t = s.t, j = m2Judge(q, s.P[0], s.P[1]), a = g.a, k = g.L / Math.max(j.l1, j.l2, 2 * q.lam), yv = [0, 0];
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, g.H);
  [[-1, j.l1, s.w1, M2C.a, 1, '1'], [1, j.l2, s.w2, M2C.b, q.opp ? -1 : 1, '2']].forEach(function (p, n) {
    if (!m2Has(s, p[0])) return; var sd = p[0], l = p[1], xe = g.xc + sd * g.g0, X = function (r) { return xe + sd * (l - r) * k; }, tl = g.rise * clamp(1.5 * s.P[1] / l, -1, 1), B = function (r) { return g.yP + tl * (l - r) * k / g.L; };      /* r：波源からの道のり。B：変位 0 の線。かたむき tl は点 P の位置に合わせる：S₁S₂ の線の上なら一直線、線より下（図の下の部分）なら逆向き（2026-12-28 千葉さん） */
    var f = function (r) { return p[4] * Math.sin(TAU * (t / q.T - r / q.lam)); }, e = a + 5, r, m, half = q.lam / 2;
    /* 面。半波長ごとに色を変える */
    for (m = 0; m * half < l - 1e-9; m++) { r = Math.min(l, (m + 1) * half); ctx.fillStyle = m % 2 ? '#fff' : '#f5ecdd'; ctx.strokeStyle = '#cfc8bb'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(m * half), B(m * half) - e); ctx.lineTo(X(r), B(r) - e); ctx.lineTo(X(r), B(r) + e); ctx.lineTo(X(m * half), B(m * half) + e); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    dotted(ctx, X(0), B(0), X(l), B(l), 'rgba(20,23,28,.7)', [5, 4]);
    if (p[2]) {
      var c = []; for (m = 0; m <= 200; m++) { r = l * m / 200; c.push({ x: X(r), y: B(r) - a * f(r) }); } polyLine(ctx, c, p[3], 3);
      yv[n] = f(l); srcDot(ctx, X(0), B(0) - a * f(0)); ctx.save(); ctx.fillStyle = p[3]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(X(l), B(l) - a * yv[n], 5.5, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
      /* 進む向き */
      if (l * k > 60) { var u = Math.min(l * 0.62, l - 22 / k), r0 = u - 17 / k, r1 = u + 17 / k; m2Go(ctx, X(r0), B(r0) - e - 13, X(r1), B(r1) - e - 13, p[3]); }
    } else srcDot(ctx, X(0), B(0));
    sym(ctx, 'S', X(0) + sd * (g.sm ? 13 : 17), B(0), { size: 16, sub: p[5] });
    /* 波長 λ（波源のとなりの 1 波長）と、道のり l */
    var bar = function (ra, rb, dy, nm, sub, tail) {
      var x0 = X(ra), y0 = B(ra) + dy, x1 = X(rb), y1 = B(rb) + dy, D = Math.hypot(x1 - x0, y1 - y0); if (D < 14) return; ctx.save(); ctx.strokeStyle = ctx.fillStyle = '#14171c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      [[x0, y0, (x1 - x0) / D, (y1 - y0) / D], [x1, y1, (x0 - x1) / D, (y0 - y1) / D]].forEach(function (v) { ctx.beginPath(); ctx.moveTo(v[0], v[1]); ctx.lineTo(v[0] + v[2] * 7 - v[3] * 3.2, v[1] + v[3] * 7 + v[2] * 3.2); ctx.lineTo(v[0] + v[2] * 7 + v[3] * 3.2, v[1] + v[3] * 7 - v[2] * 3.2); ctx.closePath(); ctx.fill(); }); ctx.restore();
      if (sub) { var xm = clamp((x0 + x1) / 2, 40, W - 40); sym(ctx, nm, xm - 16, (y0 + y1) / 2 + 17, { size: 15, sub: sub }); label(ctx, '= ' + tail, xm - 4, (y0 + y1) / 2 + 17, { size: 12.5, bold: true, align: 'left' }); } else sym(ctx, nm, (x0 + x1) / 2, (y0 + y1) / 2 - 11, { size: 15 });
    };
    if (l >= q.lam && q.lam * k > 20) bar(0, q.lam, -e - 8, 'λ'); bar(0, l, e + 9, 'l', p[5], m2Lam(l / q.lam));
    label(ctx, 'P', X(l) - sd * 11, B(l) - e - 7, { size: 15, bold: true });
  });
  /* まん中：点 P */
  var y = function (v) { return g.yP - a * v; }, sum = yv[0] + yv[1], ph1 = s.w1 ? 1 : 0, ph2 = s.w2 ? (q.opp ? -1 : 1) : 0, dl = TAU * (j.l1 - j.l2) / q.lam, amp = Math.sqrt(Math.max(0, ph1 * ph1 + ph2 * ph2 + 2 * ph1 * ph2 * Math.cos(dl)));
  ctx.save(); ctx.fillStyle = 'rgba(28,143,74,.14)'; ctx.beginPath(); ctx.roundRect(g.xc - 8, y(amp) - 8, 16, 2 * a * amp + 16, 8); ctx.fill(); ctx.restore();      /* 点 P がゆれるはば */
  axisArrow(ctx, g.xc, y(-2) + 10, g.xc, y(2) - 24, '#69717d'); dotted(ctx, g.xc - g.g0, g.yP, g.xc + g.g0, g.yP, 'rgba(20,23,28,.7)', [5, 4]);
  if (s.w1) dotted(ctx, g.xc - g.g0, y(yv[0]), g.xc, y(yv[0]), M2C.a, [3, 3]);
  if (s.w2) dotted(ctx, g.xc + g.g0, y(yv[1]), g.xc, y(yv[1]), M2C.b, [3, 3]);
  var dx = g.sm ? 10 : 13; if (s.w1) m2VArrow(ctx, g.xc - dx, g.yP, y(yv[0]), M2C.a, 3.4); if (s.w2) m2VArrow(ctx, g.xc + dx, y(yv[0]), y(sum), M2C.b, 3.4);
  bead(ctx, g.xc, y(sum), 8, M2C.sum); label(ctx, s.w1 !== s.w2 ? 'P での変位' : 'P での合成波', g.xc, y(-2) + (g.sm ? 44 : 24), { size: g.sm ? 11.5 : 13, bold: true, color: '#14653a' });
}
/* 断面図：S₁S₂ を通る線の上の波。横の位置は上の図と同じ */
function m2Cut(s, ctx, X0, Y0, W, h, q) {
  var g = m2Geo(W, s), t = s.t, X = function (x) { return g.cx + x * g.S; }, inv = function (u) { return (u - g.cx) / g.S; }, my = Y0 + h / 2 + 19, A = (h / 2 - 41) / 2 + 2, w1 = s.w1 ? 1 : 0, w2 = s.w2 ? 1 : 0, sm = W < 480;
  ctx.save(); ctx.beginPath(); ctx.roundRect(X0, Y0, W, h, 12); ctx.clip(); ctx.fillStyle = '#fbfaf7'; ctx.fillRect(X0, Y0, W, h); var Yt = Y0; Y0 += M2CR; h -= M2CR; my = Y0 + h / 2 + 19; A = (h / 2 - 41) / 2 + 2;
  var both = w1 && w2, sum = both && s.sum, a = X(-q.d / 2), b = X(q.d / 2); ctx.fillStyle = 'rgba(28,143,74,.09)'; ctx.fillRect(a, Y0 + 24, b - a, h - 24);
  m2Axis(ctx, W, my, false);                                 /* 上の図の黒い線と同じ軸（2026-12-29 千葉さん） */
  /* S₁ の波＝太いオレンジ、S₂ の波＝細い青（黒い軸と見分ける）。外側で 2 つがぴったり重なっても、両方の色が見える（2026-12-28 千葉さん） */
  ctx.save(); if (sum) ctx.globalAlpha = 0.6;
  if (w1) plotD(ctx, function (u) { return my - A * m2Y(q, 1, 0, inv(u), 0, t); }, 4, W - 18, M2C.a, both ? 5 : 3);
  if (w2) plotD(ctx, function (u) { return my - A * m2Y(q, 0, 1, inv(u), 0, t); }, 4, W - 18, M2C.b, both ? 2.2 : 2.8);
  ctx.restore(); if (sum) plotD(ctx, function (u) { return my - A * m2Y(q, 1, 1, inv(u), 0, t); }, 4, W - 18, M2C.sum, 3.2);
  /* 上の図の「強めあう線・弱めあう線」が、この断面を横切る所（2026-12-27 千葉さん）：同じ色・同じ線で上からつなぐ。外側が全部強めあう（弱めあう）ときは、軸に太い線 */
  if (w1 && w2) [['ls', true, '#0a8f45', null], ['lw', false, '#12b76a', [8, 6]]].forEach(function (p) {
    if (!s[p[0]]) return; m2Diffs(q, p[1]).forEach(function (D) { [1, -1].forEach(function (k) {
      if (D < 1e-9 && k < 0) return; var x = X(k * D / 2);
      if (q.d - D < 1e-6) { polyLine(ctx, [{ x: x, y: my }, { x: k > 0 ? W - 18 : 6, y: my }], p[2], 6, p[3]); return; }
      polyLine(ctx, [{ x: x, y: Y0 + 43 }, { x: x, y: Y0 + h - 3 }], p[2], p[1] ? 2.6 : 2, p[3]);
    }); });
  });
  /* 節（波源の間）：同位相は中点から λ/4 + nλ/2、逆位相は中点から nλ/2 */
  var sz = sm ? 10 : 11.5, ty = Y0 + 34;
  if (sum) {      /* 腹（緑の点線）と節（紫の点）。名前は、せまいときは中点の近くだけ */
    var qg = q.lam / 4 * g.S, used = {}, nm = function (n, x, col) { if (qg < 13) { if (used[n] || x < -1e-9 || Object.keys(used).some(function (k) { return Math.abs(used[k] - X(x)) < 14; })) return; used[n] = X(x); } label(ctx, n, X(x), Y0 + h - 8, { size: 11, bold: true, color: col }); };
    for (var na = -40; na <= 40; na++) { var xa = (na / 2 + (q.opp ? 0.25 : 0)) * q.lam; if (Math.abs(xa) < q.d / 2 - 1e-9) { dotted(ctx, X(xa), my - 2 * A, X(xa), my + 2 * A, 'rgba(28,143,74,.55)', [3, 3]); nm('腹', xa, '#14653a'); } }
    m2Nodes(q).forEach(function (x) { nodeDot(ctx, X(x), my); nm('節', x, '#5a2f99'); });
  }
  if ((s.ps || s.pw) && both) { var cs = m2Cross(q, t, W / g.S, s.ps, s.pw).filter(function (p) { return Math.abs(p[1]) < 1e-4; }).map(function (p) { return { x: X(p[0]), y: my - A * m2Y(q, 1, sum ? 1 : 0, p[0], 0, t) * (sum || p[2] ? 1 : 0), s: p[2] }; }); cs.forEach(function (p) { ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, TAU); ctx.fillStyle = p.s ? '#ff7a00' : '#fff'; ctx.strokeStyle = p.s ? '#fff' : '#d2261f'; ctx.lineWidth = p.s ? 1.4 : 2.4; ctx.fill(); ctx.stroke(); ctx.restore(); }); }
  [-1, 1].forEach(function (k) { if (m2Has(s, k)) srcDot(ctx, X(k * q.d / 2), my - A * m2Y(q, sum || k < 0 ? w1 : 0, sum || k > 0 ? w2 : 0, k * q.d / 2, 0, t)); });
  if (Math.abs(s.P[1]) < 1e-9 && (w1 || w2)) {      /* 点 P が S₁S₂ を通る線の上にあるとき、この波の上にも P を出す（2026-12-30 千葉さん） */
    var pX = X(s.P[0]), pY = my - (sum || w1 + w2 === 1 ? A * m2Y(q, w1, w2, s.P[0], 0, t) : 0); ctx.save(); ctx.beginPath(); ctx.arc(pX, pY, 6.5, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#d1352b'; ctx.stroke(); ctx.restore(); label(ctx, 'P', pX + (pX > W - 34 ? -15 : 15), pY - 11, { size: 14, bold: true, color: '#d1352b' });
  }
  var lx = sm ? 8 : 14, lg = function (n, col, w) { polyLine(ctx, [{ x: lx, y: Yt + 38 }, { x: lx + 16, y: Yt + 38 }], col, w); label(ctx, n, lx + 20, Yt + 38, { size: sm ? 10.5 : 12, bold: true, align: 'left' }); lx += sm ? 42 : 84; }; if (w1) lg(sm ? 'S₁' : 'S₁ の波', M2C.a, both ? 5 : 3); if (w2) lg(sm ? 'S₂' : 'S₂ の波', M2C.b, 2.4); if (sum && W >= 300) lg('合成波', M2C.sum, 3.2);
  label(ctx, '図の中の線上の断面での、1 次元の波', W / 2, Yt + 14, { size: sm ? 12 : 14, bold: true });
  if (sum) {
    var o = m2Outside(q) < 1e-6; if (b - a > 100) label(ctx, sm && b - a < 120 ? '定在波' : '波源の間：定在波', (a + b) / 2, ty, { size: sz, bold: true, color: '#14653a' });
    if (a > 96) { label(ctx, o ? '外側：0' : (sm ? '← 進行波' : '← 外側：進行波'), a - 10, ty, { size: sz, bold: true, align: 'right' }); label(ctx, o ? '外側：0' : (sm ? '進行波 →' : '外側：進行波 →'), b + 10, ty, { size: sz, bold: true, align: 'left' }); }
  }
  ctx.restore();
}
function m2Nodes(q) { var o = []; for (var n = -40; n <= 40; n++) { var x = (n / 2 + (q.opp ? 0 : 0.25)) * q.lam; if (Math.abs(x) < q.d / 2 - 1e-9) o.push(x); } return o; }
/* 点 P：つかんで動かす。水面を押すと、そこへ移る。3 次元ではドラッグで回す */
function m2s2Bind(s) {
  var cv = s.cv, on = null, last = null, moved = false;
  var pos = function (ev) { var r = cv.getBoundingClientRect(), g = m2Geo(s.W, s), x = ev.clientX - r.left, y = ev.clientY - r.top; return { x: (x - g.cx) / g.S, y: (g.cy - y) / g.S, in: y < g.h, near: Math.hypot(x - g.cx - s.P[0] * g.S, y - g.cy + s.P[1] * g.S) < 26, g: g }; };
  var put = function (p) { var g = p.g, mx = (s.W / 2 - 10) / g.S, my = (g.cy - 10) / g.S, lo = s.half ? 0 : -my; s.P = m2Snap(m2q(s), [clamp(p.x, -mx, mx), clamp(p.y, lo, my)], g.S); if (s.half) s.P[1] = Math.abs(s.P[1]); s.draw(); s.renderRight(); };
  cv.addEventListener('touchstart', function (ev) { if (s.dim === 2 && ev.touches.length === 1 && pos(ev.touches[0]).near) ev.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', function (ev) {
    ev.stopImmediatePropagation(); var p = pos(ev); if (!p.in) return; last = { x: ev.clientX, y: ev.clientY }; moved = false;
    on = s.dim === 3 ? 'cam' : p.near ? 'P' : 'tap'; if (on !== 'tap') { cv.setPointerCapture(ev.pointerId); ev.preventDefault(); }
  }, true);
  cv.addEventListener('pointermove', function (ev) {
    ev.stopImmediatePropagation(); var p = pos(ev);
    if (!on) { cv.style.cursor = !p.in || s.dim === 3 || p.near ? 'grab' : 'pointer'; return; }
    var dx = ev.clientX - last.x, dy = ev.clientY - last.y; if (Math.hypot(dx, dy) > 4) moved = true;
    if (on === 'P') put(p);
    if (on === 'cam') { last = { x: ev.clientX, y: ev.clientY }; s.cam.az = (s.cam.az - dx * 0.32 + 540) % 360 - 180; s.cam.el = clamp(s.cam.el - dy * 0.26, M2EL, 88); m2s2Sync(s); s.draw(); }
  }, true);
  cv.addEventListener('pointerup', function (ev) { ev.stopImmediatePropagation(); if (on === 'tap' && !moved) put(pos(ev)); on = null; }, true);
  cv.addEventListener('pointercancel', function (ev) { ev.stopImmediatePropagation(); on = null; }, true);
}
function rightM2S2(s, R) {
  var q = m2q(s), j = m2Judge(q, s.P[0], s.P[1]), half = '\\left(m+\\dfrac12\\right)\\lambda', st = q.opp ? half : 'm\\lambda', wk = q.opp ? 'm\\lambda' : half;
  var n = j.on ? (j.k === 0 ? '0' : j.k % 2 ? '\\dfrac{' + j.k + '}{2}\\lambda' : (j.k === 2 ? '' : j.k / 2) + '\\lambda') : fmt(j.D / q.lam, 2) + '\\lambda', ln = function (l) { return m2Lam(l / q.lam).replace('λ', '\\lambda'); };
  R.innerHTML = mathify('<div class="qcard"><p class="qt">干渉条件の式<span class="qsub">（' + (q.opp ? '逆位相' : '同位相') + 'で振動する 2 波源の場合）</span></p>' +
    '<table class="reltab grid1 m2tab"><tbody><tr><th>強めあう</th><td class="l">$|l_1-l_2|=' + st + '$</td></tr><tr><th>弱めあう</th><td class="l">$|l_1-l_2|=' + wk + '$</td></tr></tbody></table><p>$m=0,\\,1,\\,2,\\,\\cdots$　$|l_1-l_2|$ を<b>経路差</b>という。</p>' +
    '<p class="qnow"><span class="qtag now">点 P</span><span class="nw">$l_1=' + fmt(j.l1, 2) + '$ cm</span>、<span class="nw">$l_2=' + fmt(j.l2, 2) + '$ cm</span></p>' +
    '<p class="qnow m2now"><span class="nw">$|l_1-l_2|=|' + ln(j.l1) + '-' + ln(j.l2) + '|=' + n + '$</span> → <b class="jg ' + (j.k2 || 'N') + '">' + (j.k2 === 'S' ? '強めあう' : j.k2 === 'W' ? '弱めあう' : 'その間') + '</b></p></div>');
  if (!s.Rlow) return;
  var o = m2Outside(q) < 1e-6;
  s.Rlow.innerHTML = mathify('<div class="qcard"><p class="qt">S₁ と S₂ を通る線の上では</p><p>波源の間では、逆向きに進む 2 つの波が重なって<b>定在波</b>ができる（<a class="xlink" href="#2-1">②-1</a> と同じ）。中点は<b>' + (q.opp ? '節' : '腹') + '</b>で、節の間隔は $\\dfrac{\\lambda}{2}=' + fmt(q.lam / 2, 2) + '$ cm。</p>' +
    '<p class="m2out">' + (o ? '波源の外側では、2 つの波がいつも逆位相で重なり、打ち消しあって $0$ になる。' : '波源の外側では、2 つの波が同じ向きに進むので、進行波になる。') + '</p>' +
    '<p>この図では、波の速さ $v=20$ cm/s、$\\lambda=vT=' + num2(q.lam) + '$ cm、1 つの波の振幅 $1.0$ mm とした。</p>' + basicLink('2-1', '②-1') + '</div>');
}
