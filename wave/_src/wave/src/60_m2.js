/* ===== 60_m2.js ===== */
/* =========================================================================
   60_m2.js … 章 ② 波の重なり合い（干渉）　②-1 左右の波源からの波／②-2 2 つの波源の干渉
   色：S₁（左の波源）から右へ＝橙、S₂（右の波源）から左へ＝青、合成波＝緑（②-1 と ②-2 の断面図でそろえる）
   ========================================================================= */
'use strict';
var M2C = { a: '#e07b18', b: '#1663b5', b2: '#0b2f63', sum: '#1c8f4a', node: '#7a4fb8' };
var M2 = {
  s1: { L: 12, A: 1.0, f: 0.50, v: 2.0 },                                  /* wave-basics ②-1 の最初の設定と同じ：T = 2.0 s、λ = 4.0 m */
  s2: { v: 20, d: 4.0, T: 0.050, tEnd: 0.30, P: [2.0, 3.0], A: 1.0 }       /* 長さ cm、速さ 20 cm/s（どの周期でも同じとする）、振幅 1.0 mm */
};
/* 方眼（1 m ごと） */
function gridPaper(ctx, x0, y0, x1, y1, step, cx, cy) {
  ctx.save(); ctx.strokeStyle = '#eef0f2'; ctx.lineWidth = 1; ctx.beginPath(); var k, v;
  for (k = Math.ceil((x0 - cx) / step - 0.01); (v = cx + k * step) <= x1 + 0.5; k++) { ctx.moveTo(Math.round(v) + 0.5, y0); ctx.lineTo(Math.round(v) + 0.5, y1); }
  for (k = Math.ceil((y0 - cy) / step); (v = cy + k * step) <= y1; k++) { ctx.moveTo(x0, Math.round(v) + 0.5); ctx.lineTo(x1, Math.round(v) + 0.5); }
  ctx.stroke(); ctx.restore();
}
function plotD(ctx, f, a, b, col, w, dash) { if (!(b > a)) return; ctx.save(); if (dash) ctx.setLineDash(dash); plotF(ctx, f, a, b, function (y) { return y; }, col, w); ctx.restore(); }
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
function m2s1Geo(W, H) { var x0 = W < 520 ? 26 : 40, x1 = W - x0; return { x0: x0, x1: x1, S: (x1 - x0) / M2.s1.L, cy: Math.round(H / 2) + (W < 560 ? 18 : 10) }; }
function m2s1R(x, t) { var q = M2.s1; return WV.yFrom0(q.A, 1 / q.f, q.v, x, t); }                   /* 左の波源から右へ */
function m2s1L(x, t) { var q = M2.s1; return WV.yFrom0(q.A, 1 / q.f, q.v, q.L - x, t); }             /* 右の波源から左へ */
function m2chk(k, st, label, cls, link) { return { k: k, label: label, cls: 'chkb ' + (cls || ''), onClick: function (s) { s[st] = !s[st]; if (link) link(s); s.sync2(); s.draw(); } }; }
function m2syncer(s, map) { s.sync2 = function () { map.forEach(function (m) { setChk(s.extra[m[0]], s[m[1]]); if (m[2]) s.extra[m[0]].classList.toggle('fglow', !s[m[1]] && !s.touched2[m[0]]); if (s[m[1]]) s.touched2[m[0]] = true; }); }; s.touched2 = {}; s.sync2(); }
DEFS.m2s1 = {
  id: 'm2s1', mode: 'mode2', num: 1,
  title: '左右の波源からの波（物理基礎復習）', short: '左右の波源からの波（物理基礎復習）',
  desc: '左右の波源から同じ波を出す。2 つの波が重なると、変位は足し合わされる（<b>重ね合わせの原理</b>）。<span class="todo">スタートを押し、「合成波を表示」で、重なった所がどんな波になるか見よう。</span>',
  strobe: false,
  init: function (s) { s.sum = false; s.comp = true; s.node = false; s.beads = true; },
  onDefaults: function (s) { s.touched2 = {}; s.sync2(); },
  buttons: [m2chk('sum', 'sum', '合成波を表示', '', function (s) { if (s.sum && !s.touched2.sum) s.node = true; }), m2chk('comp', 'comp', '元の 2 つの波を表示'), m2chk('node', 'node', '腹・節を表示'), m2chk('beads', 'beads', '媒質の点を表示')],
  tEnd: function () { return 20; },
  tFmt: function (t) { return fmt(t, 1) + ' s'; },
  height: function (s, w) { return Math.min(Math.round(4.6 * m2s1Geo(w, 300).S + (w < 560 ? 104 : 88)), Math.max(260, window.innerHeight - 90)); },
  afterBuild: function (s) {
    s.row1b.appendChild(s.bDef); s.cw.appendChild(s.extra.sum); s.extra.sum.classList.add('sumov');
    m2syncer(s, [['sum', 'sum', 1], ['comp', 'comp'], ['node', 'node'], ['beads', 'beads']]);
  },
  draw: function (s, ctx, W, H) { drawM2S1(s, ctx, W, H); },
  right: function (s, R) {
    R.innerHTML = mathify('<div class="qcard"><p class="qt">重ね合わせと定在波</p>' +
      '<p><b>重ね合わせの原理</b>：2 つの波が重なると、変位は足し合わされる。$y=y_1+y_2$</p>' +
      '<p>振幅と波長が同じで、逆向きに進む 2 つの波が重なると、どちらにも進まない波ができる。これを<b>定在波</b>という。</p>' +
      '<table class="reltab grid1"><tbody><tr><th>節</th><td class="l">まったく振動しない点。となりの節との間隔は $\\dfrac{\\lambda}{2}$</td></tr><tr><th>腹</th><td class="l">最も大きく振動する点。振幅は $2A$</td></tr></tbody></table>' +
      '<p class="qnow"><span class="qtag now">この図</span><span class="nw">$A=1.0$ m</span>、<span class="nw">$\\lambda=\\dfrac{v}{f}=\\dfrac{2.0}{0.50}=4.0$ m</span></p><p>節の間隔は $2.0$ m、腹の振幅は $2.0$ m。</p>' +
      '<p><a class="xlink" href="#2-2">②-2</a> では、この 2 つの波源をそのまま水面に置く。</p>' + basicLink('2-1', '②-1') + '</div>');
  }
};
function drawM2S1(s, ctx, W, H) {
  var g = m2s1Geo(W, H), q = M2.s1, t = s.t, lam = q.v / q.f, nar = W < 560, top = nar ? 58 : 38;
  var SY = Math.min(g.S, (H - top - 70) / 4), X = function (x) { return g.x0 + x * g.S; }, Y = function (y) { return g.cy - y * SY; }, inv = function (u) { return (u - g.x0) / g.S; };
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  gridPaper(ctx, g.x0, top, g.x1, H - 26, g.S, g.x0, g.cy);
  ctx.save(); ctx.strokeStyle = '#9aa1ab'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(g.x0, g.cy); ctx.lineTo(g.x1, g.cy); ctx.stroke(); ctx.restore();
  var fr = q.v * t, lo = Math.max(0, q.L - fr), hi = Math.min(q.L, fr), sum = function (x) { return m2s1R(x, t) + m2s1L(x, t); };
  if (s.comp) {
    plotD(ctx, function (u) { return Y(m2s1R(inv(u), t)); }, g.x0, X(hi), M2C.a, 2, [7, 4]);
    plotD(ctx, function (u) { return Y(m2s1L(inv(u), t)); }, X(lo), g.x1, M2C.b, 2, [7, 4]);
  }
  if (s.sum) plotD(ctx, function (u) { return Y(sum(inv(u))); }, g.x0, g.x1, M2C.sum, 3.2);
  if (s.beads) for (var k = 0; k <= 48; k++) bead(ctx, X(k / 4), Y(sum(k / 4)), nar ? 2.6 : 3.6, '#a5764a');
  /* 腹・節：2 つの波が両方とも届いている所だけ。中点 x = L/2 は腹 */
  if (s.node && hi > lo) for (var n = -6; n <= 6; n++) {
    var x = q.L / 2 + n * lam / 4; if (x < lo - 1e-9 || x > hi + 1e-9) continue;
    if (n % 2) { nodeDot(ctx, X(x), g.cy); label(ctx, '節', X(x), g.cy + 2 * SY + 13, { size: 12, bold: true, color: '#5a2f99' }); }
    else { dotted(ctx, X(x), Y(2), X(x), Y(-2), 'rgba(28,143,74,.45)', [3, 3]); label(ctx, '腹', X(x), Y(2) - 9, { size: 12, bold: true, color: '#14653a' }); }
  }
  [[0, 'S', '1', '左の波源 ', M2C.a], [q.L, 'S', '2', '右の波源 ', M2C.b]].forEach(function (p) { srcDot(ctx, X(p[0]), Y(sum(p[0]))); label(ctx, p[3] + (p[2] === '1' ? 'S₁' : 'S₂'), X(p[0]), H - 12, { size: 11.5, bold: true, color: p[4] }); });
  legendR(ctx, [[M2C.a, 1, 2, nar ? '右向き' : '右向きに進む波'], [M2C.b, 1, 2, nar ? '左向き' : '左向きに進む波'], [M2C.sum, 0, 3, '合成波']], g.x1 + 8, nar ? 46 : 16);
  label(ctx, '1 目盛り 1 m', W / 2, H - 12, { size: 10.5, color: COL.sub });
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
function m2Snap(q, p) {
  var x = p[0], y = p[1], f = function (a, b) { return Math.hypot(a + q.d / 2, b) - Math.hypot(a - q.d / 2, b); }, h = q.lam / 2, D = f(x, y), tg = Math.round(D / h) * h;
  if (Math.abs(D - tg) > 0.06 * q.lam || Math.abs(tg) > q.d - 1e-6) return p;
  for (var i = 0; i < 6; i++) { var e = 1e-4, gx = (f(x + e, y) - f(x - e, y)) / (2 * e), gy = (f(x, y + e) - f(x, y - e)) / (2 * e), g2 = gx * gx + gy * gy; if (g2 < 1e-3) return p; var r = tg - f(x, y); x += r * gx / g2; y += r * gy / g2; }
  return [x, y];
}
function m2Outside(q) { var p = Math.PI * q.d / q.lam; return Math.abs(q.opp ? Math.sin(p) : Math.cos(p)); }        /* 波源の外側の振幅 ÷ 2A */
var M2DIM = [[1, '1 次元'], [2, '2 次元'], [3, '3 次元']], M2VIEW = [['斜め上から', -28, 38], ['真上から', 0, 90]], M2EL = 26;      /* 立体は、水面が画面いっぱいに見える向き（見下ろす角 26° 以上）だけ。真横の形は下の断面図で見る */
DEFS.m2s2 = {
  id: 'm2s2', mode: 'mode2', num: 2,
  title: '2 つの波源の干渉', short: '2 つの波源の干渉',
  desc: '<a class="xlink" href="#2-1">②-1</a> の左右の波源を、そのまま水面に置いた。<span class="todo">「強めあう線」「弱めあう線」を出し、点 P をその上に動かして、2 つの波源からの距離の差を調べよう。</span>',
  strobe: false, baseRate: 0.05,
  vars: [
    { k: 'd', label: '波源の間隔', aria: '波源の間隔', min: 1, max: 6, step: 0.5, def: M2.s2.d, fmt: function (x) { return fmt(x, 1) + ' cm'; } },
    { k: 'T', label: '周期 $T$', aria: '周期', stops: [0.030, 0.040, 0.050, 0.060, 0.080], def: M2.s2.T, fmt: function (x) { return fmt(x, 3) + ' s'; } }
  ],
  init: function (s) { s.opp = false; s.w1 = true; s.w2 = true; s.ls = false; s.lw = false; s.half = true; s.dim = 2; s.P = M2.s2.P.slice(); s.cam = { az: M2VIEW[0][1], el: M2VIEW[0][2] }; },
  onDefaults: function (s) { s.touched2 = {}; s.sync2(); m2s2Sync(s); s.resize(); },
  onChanged: function () { return 'keepT'; },
  buttons: [m2chk('w1', 'w1', 'S₁ の波', 'sw1'), m2chk('w2', 'w2', 'S₂ の波', 'sw2'), m2chk('ls', 'ls', '強めあう線'), m2chk('lw', 'lw', '弱めあう線')],
  tEnd: function () { return M2.s2.tEnd; },
  tFmt: function (t) { return fmt(t, 3) + ' s'; },
  height: function (s, w) { return m2Geo(w, s).H; },
  afterBuild: function (s) {
    s.L.insertAdjacentElement('beforebegin', el('div', 'm4hcredit', '本教材の画面構成・機能は、PHYSICS STUDIO（物理工房）の「水面波の干渉」を参考に作成しました。'));
    s.oSeg = segBtns(s.row1b, '2 つの波源の振動', [[false, '同位相'], [true, '逆位相']], function () { return s.opp; }, function (o) { s.opp = o; m2s2Sync(s); s.draw(); s.renderRight(); }); var ob = el('div', 'oppbox'); ob.appendChild(el('span', 'seglbl', '2 つの波源の振動の仕方')); ob.appendChild(s.oSeg); s.row1b.insertBefore(ob, s.row1b.firstChild);
    s.row1b.appendChild(s.bDef);
    /* 1・2・3 次元の切りかえ：図のすぐ上に大きく */
    var dr = el('div', 'dimrow'); s.cw.insertAdjacentElement('beforebegin', dr);
    s.dSeg = segBtns(dr, '1・2・3 次元の切りかえ', M2DIM, function () { return s.dim; }, function (d) { s.dim = d; m2s2Sync(s); s.resize(); s.draw(); }); s.dSeg.classList.add('dim');
    s.vBox = el('span', 'dimview'); dr.appendChild(s.vBox);
    s.vB = M2VIEW.map(function (v) { var b = el('button', 'b', v[0]); b.type = 'button'; b.addEventListener('click', function () { s.cam.az = v[1]; s.cam.el = v[2]; m2s2Sync(s); s.draw(); }); s.vBox.appendChild(b); return b; });
    slowNote(s, '※ 実際の約 1/20 の速さで描いている。');
    /* 水面の下半分（S₁S₂ より手前）は、最初は出さない。上半分と対称なので、ボタンで出す（2026-12-27 千葉さん） */
    var hb = el('div', 'halfrow'); s.bHalf = el('button', 'b halfb'); s.bHalf.type = 'button'; hb.appendChild(s.bHalf); s.cw.insertAdjacentElement('afterend', hb);
    s.bHalf.addEventListener('click', function () { s.half = !s.half; if (s.half) s.P[1] = Math.abs(s.P[1]); m2s2Sync(s); s.resize(); s.draw(); s.renderRight(); });
    s.R.innerHTML = ''; s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn); s.pbox = el('div', 'qcard ppbox', mathify('<p class="qt">点 P での波の重なり方</p>')); s.pcv = el('canvas', 'ppcv'); s.pcv.setAttribute('aria-label', '2 つの波源から点 P までの波と、点 P の振動'); s.pbox.appendChild(s.pcv); s.R.appendChild(s.pbox); s.Rlow = el('div', 'rdyn'); s.R.appendChild(s.Rlow);
    m2syncer(s, [['w1', 'w1'], ['w2', 'w2'], ['ls', 'ls', 1], ['lw', 'lw', 1]]);
    m2s2Sync(s); m2s2Bind(s);
  },
  draw: function (s, ctx, W, H) { drawM2S2(s, ctx, W, H); if (s.pcv) drawM2P(s); },
  right: function (s, R) { rightM2S2(s, R); }
};
function m2s2Sync(s) {
  s.oSeg.sync(); s.dSeg.sync(); s.vBox.style.visibility = s.dim === 3 ? 'visible' : 'hidden'; if (s.bHalf) { s.bHalf.textContent = s.half ? '下半分を表示する' : '下半分を隠す'; s.bHalf.parentNode.style.display = s.dim === 2 ? '' : 'none'; } s.cv.style.touchAction = s.dim === 3 ? 'none' : 'pan-y';
  s.vB.forEach(function (b, i) { b.classList.toggle('on', Math.abs(s.cam.az - M2VIEW[i][1]) < 0.5 && Math.abs(s.cam.el - M2VIEW[i][2]) < 0.5); });
  s.cv.setAttribute('aria-label', ['S₁S₂ を通る線の上の波', '水面を上から見た図', '水面を立体で見た図'][s.dim - 1]);
}
/* 図の割りつけ：上に水面（h）、下に断面図（c）。1 次元のときは断面図だけを全体に。S：1 cm の画素 */
function m2Geo(W, s) {
  var lo = window.innerHeight < 560, h = lo ? clamp(window.innerHeight - 190, 170, 260) : Math.round(clamp(W * 0.56, 250, 400)), c = lo ? 90 : 128;
  var S = Math.min(W / 13, h / 6.9), cy = h / 2, h2 = s.half && s.dim !== 3 ? Math.round(cy + 42) : h;      /* 下半分を出さないときも、上半分の大きさと位置は同じ */
  return { h: h2, c: c, gap: 10, H: h2 + 10 + c, S: S, cx: W / 2, cy: cy };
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
  var sw = Math.sin(TAU * s.t / q.T), cw = Math.cos(TAU * s.t / q.T), n = 0;
  waterField(ctx, 0, 0, W, g.h, function () { var u = sw * F.C[n] - cw * F.S[n]; n++; return u; }, { amp: 2 });
}
function m2Curve(q, D, sg, yy) { var a = D / 2, b2 = q.d * q.d / 4 - a * a; return sg * a * Math.sqrt(1 + yy * yy / b2); }
function drawM2S2(s, ctx, W, H) {
  var g = m2Geo(W, s), q = m2q(s), t = s.t; ctx.clearRect(0, 0, W, H);
  if (s.dim === 1) { m2Cut(s, ctx, 0, 0, W, g.H, q, true); return; }
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, g.h, 12); ctx.clip();
  if (s.dim === 2) m2Top(s, ctx, W, g, q, t); else m2Solid(s, ctx, W, g, q, t);
  ctx.restore();
  m2Cut(s, ctx, 0, g.h + g.gap, W, g.c, q, false);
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
function m2Top(s, ctx, W, g, q, t) {
  var X = function (x) { return g.cx + x * g.S; }, Y = function (y) { return g.cy - y * g.S; };
  m2Field(s, ctx, W, g, q);
  /* 波面：山＝実線、谷＝破線。S₁ は橙、S₂ は青 */
  var rm = Math.hypot(W, g.h) / g.S;
  [[s.w1, -1, M2C.a, 0], [s.w2, 1, M2C.b2, q.opp ? 0.5 : 0]].forEach(function (p) {
    if (!p[0]) return; ctx.save(); ctx.strokeStyle = p[2];
    for (var k = 0; k < 2; k++) for (var n = -1; n < 60; n++) { var r = q.lam * (t / q.T - 0.25 - k * 0.5 - p[3] + n) ; r -= Math.floor(t / q.T) * q.lam; if (r <= 0.02 || r > rm) continue; ctx.setLineDash(k ? [4, 4] : []); ctx.lineWidth = k ? 1.1 : 1.8; ctx.beginPath(); ctx.arc(X(p[1] * q.d / 2), Y(0), r * g.S, 0, TAU); ctx.stroke(); }
    ctx.restore();
  });
  var pj = function (p) { return { x: X(p[0]), y: Y(p[1]) }; }, tags = [];
  /* 下の断面図が、この水面のどこか */
  polyLine(ctx, [{ x: 0, y: g.cy }, { x: W, y: g.cy }], 'rgba(255,255,255,.75)', 5.5); polyLine(ctx, [{ x: 0, y: g.cy }, { x: W, y: g.cy }], WCOL.cut, 3);
  m2Lines(s, q, W / 2 / g.S + 0.2, g.cy / g.S + 0.2, function (pts, st, D) {
    var a = pts.map(pj); polyLine(ctx, a, 'rgba(255,255,255,.8)', st ? 5 : 4, st ? null : [8, 6]); polyLine(ctx, a, st ? '#0a8f45' : '#12b76a', st ? 3 : 2.2, st ? null : [8, 6]);
    if (st && q.d - D > 1e-6) { var e = m2Curve(q, D, pts[60][0] < 0 ? -1 : 1, (g.cy - 13) / g.S); tags.push([X(e), Math.floor(D / q.lam + 1e-6)]); }
  });
  /* 点 P と l₁・l₂ */
  var px = X(s.P[0]), py = Y(s.P[1]); [[-1, '1', M2C.a], [1, '2', M2C.b2]].forEach(function (p) {
    var sx = X(p[0] * q.d / 2), mx = (sx + px) / 2, my = (g.cy + py) / 2; polyLine(ctx, [{ x: sx, y: g.cy }, { x: px, y: py }], 'rgba(255,255,255,.85)', 4.5); polyLine(ctx, [{ x: sx, y: g.cy }, { x: px, y: py }], '#14171c', 1.8, [4, 3]);
    m2Tag(ctx, 'l', p[1], mx + p[0] * 14, my, W, g.h);
  });
  tags.sort(function (a, b) { return a[1] - b[1]; }); var used = []; tags.forEach(function (q) { if (q[0] < 24 || q[0] > W - 24 || used.some(function (u) { return Math.abs(u - q[0]) < 40; }) || (Math.abs(q[0] - px) < 40 && py < 40)) return; used.push(q[0]); m2Pill(ctx, 'm = ' + q[1], q[0], 13, 10.5, '#0a6b35'); });
  [-1, 1].forEach(function (k) { srcTop(ctx, X(k * q.d / 2), g.cy, Math.sin(TAU * t / q.T) * (k > 0 && q.opp ? -1 : 1), 0.8); m2Tag(ctx, 'S', k < 0 ? '1' : '2', X(k * q.d / 2), g.cy + 24, W, g.h); });
  var ct = W < 480 ? '断面図' : '下の断面図はこの線の上'; ctx.save(); ctx.font = '700 11.5px ' + FONT; var cw = ctx.measureText(ct).width + 10; ctx.restore();
  m2Pill(ctx, ct, W - cw / 2 - 6, g.cy + 24, 11.5, '#a8560a');
  m2P(ctx, px, py, W, g.h);
}
function m2P(ctx, x, y, W, h) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#d1352b'; ctx.stroke(); ctx.restore(); m2Tag(ctx, 'P', '', x + (x > W - 34 ? -19 : 19), y, W, h, 1); }
function m2Pill(ctx, tx, x, y, sz, col) { ctx.save(); ctx.font = '700 ' + sz + 'px ' + FONT; var w = ctx.measureText(tx).width + 10; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - sz * 0.8, w, sz * 1.6, 5); ctx.fill(); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx, x, y + 0.5); ctx.restore(); }
function m2Tag(ctx, s, sub, x, y, W, h, up) { x = clamp(x, 14, W - 14); y = clamp(y, 12, h - 12); ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.roundRect(x - 11, y - 11, 22, 22, 6); ctx.fill(); ctx.restore(); if (up) label(ctx, s, x, y, { size: 14, bold: true, halo: false }); else sym(ctx, s, x, y, { size: 15, sub: sub, halo: false }); }
/* λ の何倍か。0.5 の倍数ならきっちり、ほかは小数 2 けた */
function m2Lam(n) { var k = Math.round(n * 2) / 2, on = Math.abs(n - k) < 0.005; return (on ? (k === 1 ? '' : String(k)) : fmt(n, 2)) + 'λ'; }
/* 3 次元：水面を画面いっぱいに塗る（2026-12-27 千葉さん「画面全体に波が進んでいる感じ」）。
   画面のたての列ごとに、手前から奥へ高さを調べ、手前の波にかくれない所だけを塗る。高さは m2Y と同じ重ね合わせ
   （距離は向きが変わったときだけ計算して覚える）。色は高さ（山＝明るい）＋斜面の向きの明暗 */
var M2SOL = { Z: 0.13 };
function m2SolidGeo(W, g, c) { var S = g.S * 1.2, el = c.el * Math.PI / 180; return { S: S, cx: W / 2, cy: g.h * 0.52, ce: Math.cos(el), se: Math.sin(el), ca: Math.cos(c.az * Math.PI / 180), sa: Math.sin(c.az * Math.PI / 180) }; }
function m2SolidPt(e, x, y, u) { var x1 = x * e.ca + y * e.sa, y1 = x * e.sa - y * e.ca; return { x: e.cx + x1 * e.S, y: e.cy - (u * M2SOL.Z * e.ce - y1 * e.se) * e.S }; }
var _m2cv = null;
function m2Water3(s, ctx, W, g, q, e) {
  var st = W < 480 ? 1.5 : 1.25, nx = Math.ceil(W / st), ny = Math.ceil(g.h / st), zm = 2 * M2SOL.Z * e.ce, yn = ((g.h - e.cy) / e.S + zm) / e.se, yf = -(e.cy / e.S + zm) / e.se, nd = Math.ceil((yn - yf) * e.S * e.se / st);
  var key = [W, g.h, s.cam.az, s.cam.el, q.d, q.lam, q.opp, s.w1, s.w2].join(), F = s._f3, i, j, n = 0;
  if (!F || F.key !== key) {
    F = s._f3 = { key: key, C: new Float32Array(nx * nd), S: new Float32Array(nx * nd) }; var kk = TAU / q.lam, sg = q.opp ? -1 : 1;
    for (i = 0; i < nx; i++) for (j = 0; j < nd; j++, n++) {
      var x1 = ((i + 0.5) * st - e.cx) / e.S, y1 = yn + (yf - yn) * j / (nd - 1), x = x1 * e.ca + y1 * e.sa, y = x1 * e.sa - y1 * e.ca, r1 = kk * Math.hypot(x + q.d / 2, y), r2 = kk * Math.hypot(x - q.d / 2, y);
      F.C[n] = (s.w1 ? Math.cos(r1) : 0) + (s.w2 ? sg * Math.cos(r2) : 0); F.S[n] = (s.w1 ? Math.sin(r1) : 0) + (s.w2 ? sg * Math.sin(r2) : 0);
    }
  }
  if (!_m2cv) _m2cv = document.createElement('canvas'); if (_m2cv.width !== nx || _m2cv.height !== ny) { _m2cv.width = nx; _m2cv.height = ny; }
  var im = _m2cv.getContext('2d').createImageData(nx, ny), D = new Uint32Array(im.data.buffer), sw = Math.sin(TAU * s.t / q.T), cw = Math.cos(TAU * s.t / q.T), A = WATER_COL.light[0], B = WATER_COL.light[1];
  var kz = M2SOL.Z * e.ce * e.S / st, k0 = e.cy / st, ks = e.se * e.S / st, gl = 1.6 * q.lam / ((yn - yf) / (nd - 1) * TAU * 2);
  for (i = 0, n = 0; i < nx; i++) {
    var yb = ny, up = null;
    for (j = 0; j < nd; j++, n++) {
      var u = sw * F.C[n] - cw * F.S[n], yy = k0 - u * kz + (yn + (yf - yn) * j / (nd - 1)) * ks, t = Math.max(0, Math.ceil(yy - 0.5));
      if (t < yb) {
        var li = up === null ? 0 : clamp((up - u) * gl, -1, 1), v = clamp(u * 0.25 + 0.46 + 0.2 * li, 0, 1);      /* li：奥へ下がる斜面＝明るい、奥へ上がる（こちらを向く）斜面＝暗い */
        var col = (255 << 24) | ((A[2] + (B[2] - A[2]) * v) << 16) | ((A[1] + (B[1] - A[1]) * v) << 8) | (A[0] + (B[0] - A[0]) * v);
        for (var r = t; r < yb; r++) D[r * nx + i] = col; yb = t;
      }
      up = u;
    }
  }
  _m2cv.getContext('2d').putImageData(im, 0, 0); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(_m2cv, 0, 0, nx * st, ny * st); ctx.restore();
}
function m2Solid(s, ctx, W, g, q, t) {
  var e = m2SolidGeo(W, g, s.cam), w1 = s.w1 ? 1 : 0, w2 = s.w2 ? 1 : 0, u = function (x, y) { return m2Y(q, w1, w2, x, y, t); }, P = function (x, y) { return m2SolidPt(e, x, y, u(x, y)); }, R = (W + g.h / e.se) / e.S / 2 + 1;
  m2Water3(s, ctx, W, g, q, e);
  m2Lines(s, q, R, R, function (pts, st) {
    var a = pts.map(function (p) { return P(p[0], p[1]); }); polyLine(ctx, a, 'rgba(255,255,255,.8)', 4.5); polyLine(ctx, a, st ? '#0a8f45' : '#12b76a', st ? 2.6 : 2.6, st ? null : [8, 6]);
  }, 200);
  var cut = []; for (var i = 0; i <= 500; i++) cut.push(P(-R + 2 * R * i / 500, 0)); polyLine(ctx, cut, 'rgba(255,255,255,.7)', 5); polyLine(ctx, cut, WCOL.cut, 3);
  [-1, 1].forEach(function (k) { var o = P(k * q.d / 2, 0); srcDot(ctx, o.x, o.y); m2Tag(ctx, 'S', k < 0 ? '1' : '2', o.x, o.y + 22, W, g.h); });
  var o = P(s.P[0], s.P[1]); if (o.x > 0 && o.x < W && o.y > 0 && o.y < g.h) m2P(ctx, o.x, o.y, W, g.h);
}
/* ---- 点 P での重なり方（右の列。2026-12-27 千葉さん）----
   左の面：S₁ から P まで（長さ l₁）の波。右の面：S₂ から P まで（長さ l₂）の波。長さは同じ縮尺。
   まん中：点 P。2 つの波の変位の矢印をつないだ所が、点 P の変位（重ね合わせ） */
function m2PGeo(W) { var sm = W < 420, a = sm ? 29 : 37, g0 = sm ? 26 : 40, xc = W / 2, rise = sm ? 40 : 48, yP = 2 * a + 34; return { a: a, g0: g0, xc: xc, rise: rise, yP: yP, L: xc - g0 - (sm ? 24 : 34), H: yP + rise + a + 46, sm: sm }; }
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
    var sd = p[0], l = p[1], xe = g.xc + sd * g.g0, X = function (r) { return xe + sd * (l - r) * k; }, B = function (r) { return g.yP + g.rise * (l - r) * k / g.L; };      /* r：波源からの道のり。B：変位 0 の線 */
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
  });
  /* まん中：点 P */
  var y = function (v) { return g.yP - a * v; }, sum = yv[0] + yv[1], ph1 = s.w1 ? 1 : 0, ph2 = s.w2 ? (q.opp ? -1 : 1) : 0, dl = TAU * (j.l1 - j.l2) / q.lam, amp = Math.sqrt(Math.max(0, ph1 * ph1 + ph2 * ph2 + 2 * ph1 * ph2 * Math.cos(dl)));
  ctx.save(); ctx.fillStyle = 'rgba(28,143,74,.14)'; ctx.beginPath(); ctx.roundRect(g.xc - 8, y(amp) - 8, 16, 2 * a * amp + 16, 8); ctx.fill(); ctx.restore();      /* 点 P がゆれるはば */
  axisArrow(ctx, g.xc, y(-2) + 10, g.xc, y(2) - 24, '#69717d'); dotted(ctx, g.xc - g.g0, g.yP, g.xc + g.g0, g.yP, 'rgba(20,23,28,.7)', [5, 4]);
  if (s.w1) dotted(ctx, g.xc - g.g0, y(yv[0]), g.xc, y(yv[0]), M2C.a, [3, 3]);
  if (s.w2) dotted(ctx, g.xc + g.g0, y(yv[1]), g.xc, y(yv[1]), M2C.b, [3, 3]);
  var dx = g.sm ? 10 : 13; if (s.w1) m2VArrow(ctx, g.xc - dx, g.yP, y(yv[0]), M2C.a, 3.4); if (s.w2) m2VArrow(ctx, g.xc + dx, y(yv[0]), y(sum), M2C.b, 3.4);
  bead(ctx, g.xc, y(sum), 8, M2C.sum); label(ctx, 'P', g.xc, y(-2) + 22, { size: 15, bold: true });
}
/* 断面図：S₁S₂ を通る線の上の波。横の位置は上の図と同じ。big：1 次元の表示（元の 2 つの波も出す） */
function m2Cut(s, ctx, X0, Y0, W, h, q, big) {
  var g = m2Geo(W, s), t = s.t, X = function (x) { return g.cx + x * g.S; }, inv = function (u) { return (u - g.cx) / g.S; }, my = Y0 + h / 2 + (big ? 6 : 9), A = (h / 2 - (big ? 78 : 32)) / 2, w1 = s.w1 ? 1 : 0, w2 = s.w2 ? 1 : 0, sm = W < 480;
  ctx.save(); ctx.beginPath(); ctx.roundRect(X0, Y0, W, h, 12); ctx.clip(); ctx.fillStyle = '#fbfaf7'; ctx.fillRect(X0, Y0, W, h);
  var a = X(-q.d / 2), b = X(q.d / 2); ctx.fillStyle = 'rgba(28,143,74,.09)'; ctx.fillRect(a, Y0, b - a, h);
  axisArrow(ctx, 8, my, W - 8, my, '#69717d');
  var L = function (f, col, w, ds) { plotD(ctx, function (u) { return my - A * f(inv(u)); }, 4, W - 14, col, w, ds); };
  if (big) { if (w1) L(function (x) { return m2Y(q, 1, 0, x, 0, t); }, 'rgba(224,123,24,.5)', 5); if (w2) L(function (x) { return m2Y(q, 0, 1, x, 0, t); }, M2C.b, 1.8, [7, 4]); }
  L(function (x) { return m2Y(q, w1, w2, x, 0, t); }, M2C.sum, big ? 3.2 : 2.6);
  /* 節（波源の間）：同位相は中点から λ/4 + nλ/2、逆位相は中点から nλ/2 */
  var both = w1 && w2, sz = sm ? 10 : 11.5, ty = Y0 + (big ? 44 : 12);
  if (both) m2Nodes(q).forEach(function (x) { nodeDot(ctx, X(x), my); });
  if (both && big) { var nd = m2Nodes(q), k = nd.filter(function (x) { return x > 0; }); if (k.length > 1) dimH(ctx, X(k[0]), X(k[1]), my + 2 * A + 16, '#5a2f99', 'λ/2', { below: true }); label(ctx, '○：節', X(0), Y0 + h - 12, { size: 12, bold: true, color: '#5a2f99' }); }
  [-1, 1].forEach(function (k) { var x = k * q.d / 2; srcDot(ctx, X(x), my - A * m2Y(q, w1, w2, x, 0, t)); if (big) m2Tag(ctx, 'S', k < 0 ? '1' : '2', X(x), my + 2 * A + 26, W, Y0 + h); });
  if (both) {
    var o = m2Outside(q) < 1e-6; if (b - a > 100) label(ctx, sm && b - a < 120 ? '定在波' : '波源の間：定在波', (a + b) / 2, ty, { size: sz, bold: true, color: '#14653a' });
    if (a > 96) { label(ctx, o ? '外側：0' : (sm ? '← 進行波' : '← 外側：進行波'), a - 10, ty, { size: sz, bold: true, align: 'right' }); label(ctx, o ? '外側：0' : (sm ? '進行波 →' : '外側：進行波 →'), b + 10, ty, { size: sz, bold: true, align: 'left' }); }
  }
  if (big) legendR(ctx, [['rgba(224,123,24,.5)', 0, 5, sm ? 'S₁ の波' : 'S₁ から出た波'], [M2C.b, 1, 2, sm ? 'S₂ の波' : 'S₂ から出た波'], [M2C.sum, 0, 3, '合成波']], W - 8, Y0 + 18);
  ctx.restore();
}
function m2Nodes(q) { var o = []; for (var n = -40; n <= 40; n++) { var x = (n / 2 + (q.opp ? 0 : 0.25)) * q.lam; if (Math.abs(x) < q.d / 2 - 1e-9) o.push(x); } return o; }
/* 点 P：つかんで動かす。水面を押すと、そこへ移る。3 次元ではドラッグで回す */
function m2s2Bind(s) {
  var cv = s.cv, on = null, last = null, moved = false;
  var pos = function (ev) { var r = cv.getBoundingClientRect(), g = m2Geo(s.W, s), x = ev.clientX - r.left, y = ev.clientY - r.top; return { x: (x - g.cx) / g.S, y: (g.cy - y) / g.S, in: y < g.h, near: Math.hypot(x - g.cx - s.P[0] * g.S, y - g.cy + s.P[1] * g.S) < 26, g: g }; };
  var put = function (p) { var g = p.g, mx = (s.W / 2 - 10) / g.S, my = (g.cy - 10) / g.S, lo = s.half ? 0 : -my; s.P = m2Snap(m2q(s), [clamp(p.x, -mx, mx), clamp(p.y, lo, my)]); if (s.half) s.P[1] = Math.abs(s.P[1]); s.draw(); s.renderRight(); };
  cv.addEventListener('touchstart', function (ev) { if (s.dim === 2 && ev.touches.length === 1 && pos(ev.touches[0]).near) ev.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', function (ev) {
    ev.stopImmediatePropagation(); var p = pos(ev); if (!p.in || s.dim === 1) return; last = { x: ev.clientX, y: ev.clientY }; moved = false;
    on = s.dim === 3 ? 'cam' : p.near ? 'P' : 'tap'; if (on !== 'tap') { cv.setPointerCapture(ev.pointerId); ev.preventDefault(); }
  }, true);
  cv.addEventListener('pointermove', function (ev) {
    ev.stopImmediatePropagation(); var p = pos(ev);
    if (!on) { cv.style.cursor = !p.in || s.dim === 1 ? 'default' : s.dim === 3 || p.near ? 'grab' : 'pointer'; return; }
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
  R.innerHTML = mathify('<div class="qcard"><p class="qt">強めあう点・弱めあう点（' + (q.opp ? '逆位相' : '同位相') + '）</p>' +
    '<table class="reltab grid1 m2tab"><tbody><tr><th>強めあう</th><td class="l">$|l_1-l_2|=' + st + '$</td></tr><tr><th>弱めあう</th><td class="l">$|l_1-l_2|=' + wk + '$</td></tr></tbody></table><p>$m=0,\\,1,\\,2,\\,\\cdots$　$|l_1-l_2|$ を<b>経路差</b>という。</p>' +
    '<p class="qnow"><span class="qtag now">点 P</span><span class="nw">$l_1=' + fmt(j.l1, 2) + '$ cm</span>、<span class="nw">$l_2=' + fmt(j.l2, 2) + '$ cm</span></p>' +
    '<p class="qnow m2now"><span class="nw">$|l_1-l_2|=|' + ln(j.l1) + '-' + ln(j.l2) + '|=' + n + '$</span> → <b class="jg ' + (j.k2 || 'N') + '">' + (j.k2 === 'S' ? '強めあう' : j.k2 === 'W' ? '弱めあう' : 'その間') + '</b></p></div>');
  if (!s.Rlow) return;
  var o = m2Outside(q) < 1e-6;
  s.Rlow.innerHTML = mathify('<div class="qcard"><p class="qt">S₁ と S₂ を通る線の上では</p><p>波源の間では、逆向きに進む 2 つの波が重なって<b>定在波</b>ができる（<a class="xlink" href="#2-1">②-1</a> と同じ）。中点は<b>' + (q.opp ? '節' : '腹') + '</b>で、節の間隔は $\\dfrac{\\lambda}{2}=' + fmt(q.lam / 2, 2) + '$ cm。</p>' +
    '<p class="m2out">' + (o ? '波源の外側では、2 つの波がいつも逆位相で重なり、打ち消しあって $0$ になる。' : '波源の外側では、2 つの波が同じ向きに進むので、進行波になる。') + '</p>' +
    '<p>この図では、波の速さ $v=20$ cm/s、$\\lambda=vT=' + num2(q.lam) + '$ cm、1 つの波の振幅 $1.0$ mm とした。</p>' + basicLink('2-1', '②-1') + '</div>');
}
