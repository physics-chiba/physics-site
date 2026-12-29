/* ===== 50_m1.js ===== */
/* =========================================================================
   50_m1.js … 章 ① 波の式　①-1 物理本編の波動分野とは（id：m1s0）／①-2 正弦波の式 〜原点の単振動からの導出〜（id：m1s1）
   式を組み立てる図・グラフ・段は、①-3（52_m1s23.js、id：m1s2）と共通（s.kind で分ける）
   ========================================================================= */
'use strict';
var M1 = {
  s0: { lam: 2.0, T: 0.10, v: 20, tEnd: 3.0 },                 /* 水面波：λ = 2.0 cm、v = 20 cm/s */
  s1: { A: 0.20, T: 0.50, v: 4.0, xp: 3.0, L: 6.0, tEnd: 2.0 },
  s3: { A: 0.20, T: 0.50, lam: 2.0, xc: 0 }
};

/* =====================================================================
   ①-1 物理本編の波動分野とは：同じ波を 1 次元・2 次元・3 次元で同時に描く
   ===================================================================== */
var M1EL = 38;                                       /* 立体の最初の向き：オレンジの線が横一直線の正面から、この角だけ見下ろす（2026-12-27 千葉さん） */
var M1S0_NAMES = ['1 次元（ひも）', '2 次元（水面を上から）', '3 次元（水面を立体で）'];
DEFS.m1s0 = {
  id: 'm1s0', mode: 'mode1', num: 1,
  title: '物理本編の波動分野とは', short: '物理本編の波動分野とは',
  /* 文は千葉さんの指定（2026-12-27）。右（せまい画面では下）に同位相・逆位相のスイッチを置く */
  desc: '<span class="dtx">物理本編の波動分野は、物理基礎の波動を特に 2 次元に拡張していきます。その結果、波同士の重なり合いは平面的な模様を描き、私たちがよく目にする干渉や屈折、反射現象が起こることが、全て説明できます。<br>最重要なのが「<b>位相（タイミング）</b>」の考え方です。<span class="todo"><span class="onw">右</span><span class="onn">下</span>のスイッチをクリックして。</span></span>',
  strobe: false, baseRate: 0.1,
  init: function (s) { s.cam = Object.assign(s.cam || {}, { az: 0, el: M1EL });      /* 同じ入れ物のまま値だけもどす（ドラッグの係が覚えているため） */
    s.phS = false; s.phO = false; s.crest = false; },
  tEnd: function () { return M1.s0.tEnd; },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function () { return 8; },
  afterBuild: function (s) {
    document.getElementById('m1s0').classList.add('wide1');
    s.cv.style.display = 'none'; s.cw.classList.add('bare');
    s.tri = el('div', 'tri3'); s.cw.appendChild(s.tri);
    s.pcv = M1S0_NAMES.map(function (n, k) {
      var b = el('div', 'tribox'); b.appendChild(el('p', 'triname', n));
      var c = el('canvas'); c.id = 'cv_m1s0_' + (k + 1); c.setAttribute('aria-label', n); b.appendChild(c); s.tri.appendChild(b); return c;
    });
    attachCam(s.pcv[2], s.cam, function () { s.draw(); }, M2EL);
    s.L.querySelector('.playbar').appendChild(s.bDef); s.row1b.hidden = true;                      /* 「すべて最初の設定に戻す」は行の右端 */
    /* 2 次元の図の下の余白：オレンジの線の上に、1 次元の波を重ねて描く（2 次元の波は消さない。2026-12-27 千葉さん） */
    s.flat = false; var b2 = s.pcv[1].parentNode; b2.classList.add('hasflat'); s.nm2 = b2.querySelector('.triname');
    s.bFlat = el('button', 'b flatb'); s.bFlat.type = 'button'; b2.appendChild(s.bFlat);
    s.bFlat.addEventListener('click', function () { s.flat = !s.flat; m1s0Flat(s); s.draw(); }); m1s0Flat(s);
    /* 3 次元の図の下の余白：真上からの視点に変える（2026-12-27 千葉さん）。もう一度押すと斜め上からにもどる */
    var b3 = s.pcv[2].parentNode; b3.classList.add('hasflat'); s.nm3 = b3.querySelector('.triname');
    s.bTop = el('button', 'b flatb'); s.bTop.type = 'button'; b3.appendChild(s.bTop);
    s.bTop.addEventListener('click', function () { var top = m1s0Top(s); s.cam.az = 0; s.cam.el = top ? M1EL : 90; s.draw(); }); m1s0TopLabel(s); dragNote(b3); dragNote(s.pcv[0].parentNode, 1); dragNote(s.pcv[1].parentNode, 1);
    /* 説明の文の右：同位相・逆位相の点のスイッチ */
    var ds = s.L.closest('.sec').querySelector('.secdesc'); ds.classList.add('withsw'); s.phBox = el('div', 'phsw'); ds.appendChild(s.phBox);
    phaseSw(s, s.phBox, '波源と同位相の点', '波源と逆位相の点');
    s.phBox.appendChild(el('p', 'phnote', '同位相：● と実線　逆位相：○ と破線'));
    /* 1 つの山に色をつけて、3 つの図で同時に追う（2026-12-28 千葉さん） */
    s.bCr = el('button', 'b chkb phb crb pushme', '一つの波面に注目'); s.bCr.type = 'button'; s.phBox.insertBefore(s.bCr, s.phBox.firstChild);
    s.bCr.addEventListener('click', function () { s.crest = !s.crest; s.bCr.classList.remove('pushme'); setChk(s.bCr, s.crest); s.draw(); }); setChk(s.bCr, false);
  },
  onDefaults: function (s) { s.cam.az = 0; s.cam.el = M1EL; s.flat = false; m1s0Flat(s); s.swSync(); setChk(s.bCr, false); s.bCr.classList.add('pushme'); },
  draw: function (s) { drawM1S0(s); }
};
function m1s0Flat(s) {
  s.bFlat.textContent = s.flat ? '1 次元を消す' : '1 次元を表示'; s.bFlat.setAttribute('aria-pressed', s.flat ? 'true' : 'false');
}
/* 真上から見ているか。ドラッグで少しでも回すと 3 次元の表示にもどる */
function m1s0Top(s) { return s.cam.el > 89 && s.cam.az === 0; }
function m1s0TopLabel(s) {
  var top = m1s0Top(s); if (s.topShown === top) return; s.topShown = top;
  s.bTop.textContent = top ? '3 次元にする' : '2 次元にもどす'; s.nm3.textContent = top ? '2 次元（真上から見る）' : M1S0_NAMES[2];
  s.pcv[2].setAttribute('aria-label', s.nm3.textContent);
}
/* 同位相・逆位相の点のスイッチ 2 つ（①-1・①-4 で共通）。s.phS・s.phO が ON／OFF */
function phaseSw(s, host, a, b) {
  var bs = [['phS', a], ['phO', b]].map(function (p) {
    var e = el('button', 'b chkb phb', p[1]); e.type = 'button';
    e.addEventListener('click', function () { s[p[0]] = !s[p[0]]; s.swSync(); s.draw(); }); host.appendChild(e); return e;
  });
  s.swSync = function () { setChk(bs[0], s.phS); setChk(bs[1], s.phO); }; s.swSync(); s.phBtns = bs;
}
/* 波源から k·λ/2 の距離の並び（k が偶数：同位相、奇数：逆位相）。スイッチが ON のものだけ */
function phaseR(s, lam, rmax) {
  var o = []; for (var k = 1; k * lam / 2 <= rmax + 1e-9; k++) if (k % 2 ? s.phO : s.phS) o.push({ r: k * lam / 2, opp: k % 2 === 1 }); return o;
}
/* 光る点：同位相＝中をぬる、逆位相＝中が白い。on = false：うすく */
function glowDot(ctx, x, y, opp, on) {
  ctx.save(); ctx.globalAlpha = on === false ? 0.3 : 1;
  if (on !== false) { ctx.shadowColor = '#ff9a2e'; ctx.shadowBlur = 14; }
  ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fillStyle = opp ? '#fff' : '#ff7a00'; ctx.fill(); if (on !== false) ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = opp ? 3 : 1.8; ctx.strokeStyle = opp ? '#ff7a00' : '#fff'; ctx.stroke(); ctx.restore();
}
/* 光る線（投影ずみの点の並び）：同位相＝実線、逆位相＝破線 */
function glowLine(ctx, pts, opp, on) {
  if (pts.length < 2) return; ctx.save(); ctx.globalAlpha = on === false ? 0.35 : 1;
  if (on !== false) polyLine(ctx, pts, 'rgba(255,255,255,.75)', 6);
  ctx.globalAlpha = on === false ? 0.35 : 1; polyLine(ctx, pts, '#ff7a00', on === false ? 1.6 : 3.4, opp ? [8, 5] : null); ctx.restore();
}
/* 「一つの波面に注目」：いま追っている山の、波源からの距離。端（rmax）まで行ったら、次に波源から出る山に移る。まだ山が出ていないときは null */
var M1CR = '#d6186f';
function m1Crest(t, rmax) {
  var q = M1.s0, d = t - q.T / 4, n = Math.ceil(rmax / q.v / q.T - 1e-9); if (d < -1e-9) return null;
  var r = q.v * (d - Math.floor(d / (n * q.T) + 1e-9) * n * q.T); return r <= rmax ? Math.max(0, r) : null;
}
function crestLine(ctx, pts) { polyLine(ctx, pts, 'rgba(255,255,255,.9)', 8); polyLine(ctx, pts, M1CR, 4.6); }
function drawM1S0(s) {
  if (!s.pcv) return;
  if (s.bTop) m1s0TopLabel(s);
  var q = M1.s0, narrow = window.innerWidth <= 760, w = Math.max(200, Math.floor(s.pcv[0].parentNode.clientWidth)), t = s.t;
  var hd = window.innerHeight < 560 ? 260 : 330, hs = narrow ? [130, 290, 290] : [hd, hd, hd], P = clamp(w / 12, 22, 34);      /* P：1 cm の画面上の長さ（1 次元と 2 次元で同じ） */
  var y = function (r) { return WATER.one(q.T, q.v, r, t); }, lam = q.lam;
  var cr = s.crest ? m1Crest(t, w / 2 / P) : null;
  /* 1 次元：ひも */
  var cx = w / 2, cy, a = narrow ? 34 : 44, ctx, rope = function (cv, H) {
  ctx = prep(cv, w, H); cy = narrow ? H / 2 : 24 + (H - 78) / 2;      /* 横に並ぶときは、2 次元・3 次元のオレンジの線と同じ高さ（2026-12-29 千葉さん） */
  ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, w, H);
  dotted(ctx, 6, cy, w - 6, cy, 'rgba(20,23,28,.3)', [3, 4]);
  plotF(ctx, function (u) { return y(Math.abs(u - cx) / P); }, 0, w, function (v) { return cy - v * a; }, WCOL.cut, 3);
  for (var n = -Math.floor(cx / P * 4); n <= cx / P * 4; n++) { var bx = cx + n * P / 4; bead(ctx, bx, cy - y(Math.abs(n) / 4) * a, 2.6, '#8a5a2a'); }
  phaseR(s, lam, cx / P).forEach(function (p) { [-1, 1].forEach(function (g) { glowDot(ctx, cx + g * p.r * P, cy - y(p.r) * a, p.opp, p.r <= q.v * t); }); });
  srcDot(ctx, cx, cy - y(0) * a);
  if (cr !== null) [-1, 1].forEach(function (g) { var px = cx + g * cr * P, py = cy - y(cr) * a; ctx.save(); ctx.beginPath(); ctx.arc(px, py, 8, 0, TAU); ctx.fillStyle = M1CR; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); });
  if (s.crest && !t && !s.playing) m2Pill(ctx, '▶ スタートで、一つの山を追いかける', w / 2, cy + 24, w < 300 ? 11 : 13, M1CR);
  label(ctx, '波源', cx, cy + a + 16, { size: 12, bold: true });
  [-1, 1].forEach(function (d) { goTag(ctx, cx + d * w / 4, cy - a - 22, d, w < 300 ? 11 : 13); });
  };
  rope(s.pcv[0], hs[0]);
  /* 2 次元：上から。まわりに余白（下の余白にボタン） */
  {
    var mx = narrow ? 22 : 30, mt = 24, mb = 54, wh = hs[1] - mt - mb;
    ctx = prep(s.pcv[1], w, hs[1]); ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, w, hs[1]); cy = mt + wh / 2;
    waterRadial(ctx, mx, mt, w - 2 * mx, wh, cx - mx, wh / 2, function (r) { return y(r / P); });
    ctx.save(); ctx.strokeStyle = WCOL.cut; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, cy); ctx.lineTo(w - mx, cy); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(mx, mt, w - 2 * mx, wh); ctx.clip();
    phaseR(s, lam, Math.hypot(cx, wh) / P).forEach(function (p) { var c = []; for (var k = 0; k <= 120; k++) c.push({ x: cx + p.r * P * Math.cos(k / 120 * TAU), y: cy + p.r * P * Math.sin(k / 120 * TAU) }); glowLine(ctx, c, p.opp, p.r <= q.v * t); });
    if (cr !== null) { var cc = []; for (var j = 0; j <= 120; j++) cc.push({ x: cx + cr * P * Math.cos(j / 120 * TAU), y: cy + cr * P * Math.sin(j / 120 * TAU) }); crestLine(ctx, cc); }
    ctx.restore();
    if (s.flat) {                                          /* 「1 次元を表示」：オレンジの線の上に、断面の波を重ねる（左の図と同じ高さ） */
      var fy = function (u) { return y(Math.abs(u - cx) / P); }, fY = function (v) { return cy - v * a; };
      plotF(ctx, fy, mx, w - mx, fY, 'rgba(255,255,255,.9)', 7); plotF(ctx, fy, mx, w - mx, fY, WCOL.cut, 3.4);
      m2Pill(ctx, '断面で見ると', mx + 50, cy - a - 14, 12.5, '#a8560a'); srcDot(ctx, cx, fY(y(0)));
    } else srcTop(ctx, cx, cy, y(0), 1);
    label(ctx, '波源', cx, cy + (s.flat ? a + 14 : 27), { size: 12, bold: true });
  }
  /* 3 次元：立体 */
  ctx = prep(s.pcv[2], w, hs[2]);
  ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, w, hs[2]);
  /* 塗った水面（③-1 の 3 次元と同じ。2026-12-27 千葉さん）。大きさと 1 cm の長さは、左の 2 次元の図と同じ */
  var sx = narrow ? 22 : 30, sg = { W: w - 2 * sx, h: hs[2] - 78, S: P, cx: w / 2 - sx, cy: (hs[2] - 78) / 2 }; s.p3 = s.p3 || {}; s.p3.cam = s.cam; s.p3.t = t; s.p3.play = s.playing;
  ctx.save(); ctx.translate(sx, 24); ctx.beginPath(); ctx.rect(0, 0, sg.W, sg.h); ctx.clip();
  var Pj = seaSolid(s.p3, ctx, sg, { key: 'c', lam: lam, T: q.T, v: q.v, r: Math.hypot });
  seaCut(ctx, sg, Pj, WCOL.cut);
  phaseR(s, lam, (Math.hypot(sg.W, sg.h / Math.sin(s.cam.el * Math.PI / 180)) / 2) / P).forEach(function (p) { var c = []; for (var k = 0; k <= 160; k++) c.push(Pj(p.r * Math.cos(k / 160 * TAU), p.r * Math.sin(k / 160 * TAU))); glowLine(ctx, c, p.opp, p.r <= q.v * t); });
  if (cr !== null) { var c3 = []; for (var i3 = 0; i3 <= 160; i3++) c3.push(Pj(cr * Math.cos(i3 / 160 * TAU), cr * Math.sin(i3 / 160 * TAU))); crestLine(ctx, c3); }
  var o = Pj(0, 0); if (m1s0Top(s)) srcTop(ctx, o.x, o.y, y(0), 1); else srcDot(ctx, o.x, o.y); ctx.restore();
}
/* 真横に近づくほど、網の目をうすくする（断面の線だけが残る） */
function meshAlpha(elv) { return 0.10 + 0.75 * clamp(elv / 22, 0, 1); }
function srcDot(ctx, x, y) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fillStyle = '#14171c'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore(); }
/* 上から見た波源。上がると目に近づくので大きく明るく、下がると小さく暗くかく（u：変位 −1〜1、k：大きさの倍率） */
function srcTop(ctx, x, y, u, k) {
  var r = (8.5 + 5 * u) * k, g = Math.round(150 + 105 * u);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; ctx.fill();
  ctx.lineWidth = 2.4 * Math.max(k, 0.8); ctx.strokeStyle = '#14171c'; ctx.stroke(); ctx.restore();
}
/* 立体の図が枠に入る縮尺（±X、±Y、±Z の箱を、いまの向きで写して決める） */
function fitScale(pj0, X, Y, Z, w, h, mg) {
  var a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
  for (var k = 0; k < 8; k++) { var p = pj0.p([k & 1 ? X : -X, k & 2 ? Y : -Y, k & 4 ? Z : -Z]); a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.y); d = Math.max(d, p.y); }
  var S = Math.min((w - 2 * mg) / (b - a), (h - 2 * mg) / (d - c));
  return { S: S, cx: w / 2 - S * (a + b) / 2, cy: h / 2 - S * (c + d) / 2 };
}
function plotF(ctx, f, x0, x1, Y, col, w, st) {      /* st：横の刻み〔px〕 */
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath();
  for (var x = x0; x < x1; x += st || 2.5) { if (x === x0) ctx.moveTo(x, Y(f(x))); else ctx.lineTo(x, Y(f(x))); } ctx.lineTo(x1, Y(f(x1)));
  ctx.stroke(); ctx.restore();
}

/* =====================================================================
   ①-2 正弦波の式 〜原点の単振動からの導出〜（①-3 も同じ図・グラフ・段を使う）
   s.kind … pos：正の向き（t = 0 に波源が動き始める）／neg：負の向き／phi：正の向きで初期位相 φ。
   neg・phi は、ずっと前から伝わっている波（t = 0 に、もう波がある）
   ===================================================================== */
function m1s1Q(s) { return { A: M1.s1.A, T: M1.s1.T, v: M1.s1.v, lam: M1.s1.v * M1.s1.T, x: s.v.x, dly: s.v.x / M1.s1.v, ph: s.kind === 'phi' ? s.v.ph : 0 }; }
function m1s1Y(s, x, t) {
  var q = m1s1Q(s);
  /* 負の向き：t = 0 に、波の先頭がちょうど点 P に届く。先頭（x = xP − vt）より左は、まだ動いていない（2026-12-29 千葉さん）。
     xP は λ/2 の倍数だけにしてあるので、先頭の変位は 0（とぎれない）で、届いた後の変位は y = A sin 2π(t/T + x/λ) のまま */
  return s.kind === 'neg' ? (x <= q.x - q.v * t ? 0 : WV.yNeg(q.A, q.T, q.v, x, t)) : s.kind === 'phi' ? WV.yPhi(q.A, q.T, q.v, q.ph, x, t) : WV.yFrom0(q.A, q.T, q.v, x, t);
}
function m1s1Geo(W, H) {
  var amp = clamp(W * 0.115, 26, 62), cx = 12 + amp, x0 = cx + amp + (W < 520 ? 26 : 46), x1 = W - 26;
  return { amp: amp, SY: amp / M1.s1.A, cy: Math.round(H * 0.5) + 12, cx: cx, x0: x0, x1: x1, SX: (x1 - x0) / M1.s1.L, small: W < 560 };
}
/* step① の間は、原点だけが単振動する（ひもは止まったまま） */
function m1Only(s) { return s.stp === 1; }
var M1NEGV = [{ k: 'x', label: '点 P の位置 $x$', aria: '点 P の位置', min: 1, max: 6, step: 1, def: M1.s1.xp, fmt: function (x) { return fmt(x, 1) + ' m'; } }];      /* ①-3：λ/2 = 1.0 m きざみ */
var M1VARS = [
  { k: 'x', label: '点 P の位置 $x$', aria: '点 P の位置', min: 0, max: 6, step: 0.1, def: M1.s1.xp, fmt: function (x) { return fmt(x, 1) + ' m'; } }
];                                                         /* T と v は固定（2026-12-27 千葉さん） */
/* 段の文。D：注目する部分（オレンジ） */
var M1D = '\\textcolor{#c9670c}';
var M1STEPS = {
  pos: {
    o: '波源', bub: ['① 波源が単振動をする', '② 届くまでに x/v', '③ P は x/v だけ遅れて同じ振動をする'], bubS: ['① 単振動', '② 届くまでに x/v', '③ 遅れて同じ振動'],
    h: ['<p class="stp"><b>step①</b>波源（原点 $x=0$）は単振動をする</p><div class="qeq">$$y=A\\sin\\frac{2\\pi}{T}t$$</div>',
      '<p class="stp"><b>step②</b>速さ $v$ の波が点 P（位置 $x$）に届くまでに、時間 $' + M1D + '{\\dfrac{x}{v}}$ かかる</p>',
      '<p class="stp"><b>step③</b>だから、時刻 $t$ の点 P の変位は、時刻 $' + M1D + '{t-\\dfrac{x}{v}}$ の波源の変位と同じ。step① の $t$ を置きかえると</p><div class="qeq">$$y=A\\sin\\frac{2\\pi}{T}\\left(' + M1D + '{t-\\frac{x}{v}}\\right)$$</div>',
      '<p>$v=\\dfrac{\\lambda}{T}$ より、$\\dfrac{x}{vT}=\\dfrac{x}{\\lambda}$ なので</p><div class="qeq key">$$y=A\\sin2\\pi\\left(\\frac{t}{T}-\\frac{x}{\\lambda}\\right)$$</div>']
  },
  neg: {
    o: '原点', bub: ['① 波が届くと単振動をする', '② 原点に届くまでに x/v', '③ P は x/v だけ早く同じ振動をする'], bubS: ['① 届くと単振動', '② 原点まで x/v', '③ 早く同じ振動'],
    h: ['<p class="stp"><b>step①</b>原点（$x=0$）は、波が届くと単振動をする</p><div class="qeq">$$y=A\\sin\\frac{2\\pi}{T}t$$</div>',
      '<p class="stp"><b>step②</b>速さ $v$ の波は $x$ 軸の負の向きに進む。$t=0$ に点 P（位置 $x$）に届いた波が、原点に届くまでに、時間 $' + M1D + '{\\dfrac{x}{v}}$ かかる</p>',
      '<p class="stp"><b>step③</b>だから、時刻 $t$ の点 P の変位は、時刻 $' + M1D + '{t+\\dfrac{x}{v}}$ の原点の変位と同じ。step① の $t$ を置きかえると</p><div class="qeq">$$y=A\\sin\\frac{2\\pi}{T}\\left(' + M1D + '{t+\\frac{x}{v}}\\right)$$</div>',
      '<p>$v=\\dfrac{\\lambda}{T}$ より、$\\dfrac{x}{vT}=\\dfrac{x}{\\lambda}$ なので</p><div class="qeq key">$$y=A\\sin2\\pi\\left(\\frac{t}{T}+\\frac{x}{\\lambda}\\right)$$</div>'],
    note: '<p>正の向きに進む波（<a class="xlink" href="#1-2">①-2</a>）の式の $-$ が、$+$ に変わる。</p>'
  },
  phi: {
    o: '原点', bub: ['① 原点は位相 ϕ から始まる', '② 届くまでに x/v', '③ P は x/v だけ遅れて同じ振動をする'], bubS: ['① 位相 ϕ から', '② 届くまでに x/v', '③ 遅れて同じ振動'],
    h: ['<p class="stp"><b>step①</b>原点（$x=0$）は、$t=0$ のときの位相が $' + M1D + '{\\phi}$ の単振動をする（$\\phi$ を<b>初期位相</b>という）</p><div class="qeq">$$y=A\\sin\\left(\\frac{2\\pi}{T}t+' + M1D + '{\\phi}\\right)$$</div>' + '%PH%',
      '<p class="stp"><b>step②</b>速さ $v$ の波が点 P（位置 $x$）に届くまでに、時間 $' + M1D + '{\\dfrac{x}{v}}$ かかる</p>',
      '<p class="stp"><b>step③</b>だから、step① の $t$ を $' + M1D + '{t-\\dfrac{x}{v}}$ に置きかえると</p><div class="qeq">$$y=A\\sin\\left\\{\\frac{2\\pi}{T}\\left(' + M1D + '{t-\\frac{x}{v}}\\right)+\\phi\\right\\}$$</div>%PH3%',
      '<p>$v=\\dfrac{\\lambda}{T}$ より、$\\dfrac{x}{vT}=\\dfrac{x}{\\lambda}$ なので</p><div class="qeq key">$$y=A\\sin\\left\\{2\\pi\\left(\\frac{t}{T}-\\frac{x}{\\lambda}\\right)+\\phi\\right\\}$$</div>%PH4%'],
    note: '<p>$\\phi=0$ のときは、<a class="xlink" href="#1-2">①-2</a> の式と同じになる。</p>'
  }
};
/* ①-2・①-3・①-4 に共通のしくみ */
function m1DeriveDef(o) {
  return Object.assign({
    mode: 'mode1', strobe: false, baseRate: 0.25,
    onChanged: function (s) { return m1RefMove(s) ? 'keepStop' : 'keepT'; },
    tEnd: function () { return M1.s1.tEnd; },
    tFmt: function (t) { return fmt(t, 2) + ' s'; },
    height: function (s, w) { return Math.min(Math.round(clamp(w * 0.75, 300, 340)), Math.max(290, window.innerHeight - 100)); },
    afterBuild: function (s) {
      slowNote(s, '※ 実際の約 1/4 の速さで描いている。');
      s.L.querySelector('.playbar .btns').appendChild(s.bDef); s.row1b.hidden = true;
      s.L.closest('.sec').classList.add('derive');
      s.R.innerHTML = ''; var gh = el('div', 'ghost'); s.R.appendChild(gh);
      s.wg = new WGraph({
        host: gh, key: 'yt', title: o.gTitle, xKey: o.id + '-t', xsym: 't', xunit: 's', ysym: 'y', yunit: 'm', noReset: true, lockY: true,
        xDef: function () { return { lo: 0, hi: M1.s1.tEnd }; }, yDef: function () { return { lo: -0.2, hi: 0.2 }; },
        H: function () { return window.innerWidth > 880 ? 250 : 190; }, N: 480,
        series: function () {
          var q = m1s1Q(s), fo = function (t) { return m1s1Y(s, 0, t); }, fp = function (t) { return m1s1Y(s, q.x, t); }, only = m1Only(s);
          return [{ color: WCOL.A, width: 2, alpha: 0.22, pick: false, f: fo }].concat(only ? [] : [{ color: WCOL.B, width: 2, alpha: 0.28, pick: false, f: fp }],
            [{ color: WCOL.A, width: 2.4, x0: 0, x1: m1Ref(s) ? Math.max(s.t, s.ref.ts) : s.t, f: fo }], only ? [] : [{ color: WCOL.B, width: 2.8, x0: 0, x1: m1Ref(s) ? Math.max(s.t, s.ref.ts) : s.t, f: fp }]);
        },
        now: function () { return s.t; },
        front: function (ctx, g) {
          var q = m1s1Q(s), only = m1Only(s), y = g.Y(q.A * 1.24), nm = M1STEPS[s.kind].o, rf = m1Ref(s), d = rf ? [Math.min(rf.ts, rf.te), Math.max(rf.ts, rf.te)] : m1Lag(s);
          if (!only && d) dimH(ctx, g.X(d[0]), g.X(d[1]), y, '#14171c', 'x/v', { y2: g.Y(rf ? M1Y7 * q.A : s.kind === 'phi' ? q.A : 0) });
          /* 波が届いた瞬間（少しの間だけ）の吹き出し。①-2：点 P、①-3：原点（2026-12-29 千葉さん） */
          if (!rf && !only && s.kind !== 'phi' && q.x > 0.15 && s.t > q.dly - 1e-6 && s.t < q.dly + 0.3) bubble(ctx, s.kind === 'pos' ? '今、点 P に到達した' : '今、原点に到達した', g.X(q.dly), g.Y(0) + 4, { size: 13, side: 'up', bg: '#fff', border: s.kind === 'pos' ? '#e07b18' : WCOL.A, color: s.kind === 'pos' ? '#a8560a' : WCOL.A });
          if (rf) {                                        /* step③：P の y と、x/v ちがう時刻の原点の y が同じ */
            var yr = g.Y(M1Y7 * q.A); dotted(ctx, g.X(rf.ts), yr, g.X(rf.te), yr, M2C.sum, [4, 3]);
            m1Up(ctx, g.X(rf.ts), g.Y(0), yr, 1); if (rf.done) m1Up(ctx, g.X(rf.te), g.Y(0), yr, 1);
          }
          [[0, WCOL.A], [q.x, WCOL.B]].forEach(function (p, i) { if (i && only) return; bead(ctx, g.X(s.t), g.Y(m1s1Y(s, p[0], s.t)), 4.6, p[1]); });
          label(ctx, nm, only ? g.R.x1 - 26 : g.R.x1 - 74, g.R.y1 - 8, { size: 11, bold: true, color: WCOL.A }); if (!only) label(ctx, '点 P', g.R.x1 - 26, g.R.y1 - 8, { size: 11, bold: true, color: WCOL.B });
        }
      });
      s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
      s.Rdyn.addEventListener('click', function (ev) { var b = ev.target.closest('.stpb'); if (b) m1StepTo(s, +b.dataset.k); });
      m1s1Bind(s);
      if (o.after) o.after(s);
    },
    draw: function (s, ctx, W, H) { drawM1S1(s, ctx, W, H); if (s.wg) s.wg.draw(); if (s.wg0) { s.wg0.draw(); s.wgO.draw(); } },
    right: function (s, R) { rightM1S1(s, R, o); }
  }, o);
}
/* グラフにかく x/v の寸法の左右の時刻。pos・neg：0 から波が届くまで、phi：原点の山から P の山まで */
function m1Lag(s) {
  var q = m1s1Q(s), T = q.T, te = M1.s1.tEnd, a;
  if (s.kind !== 'phi') return [0, Math.min(q.dly, te)];
  var pk = (((Math.PI / 2 - q.ph) / TAU * T) % T + T) % T;                 /* 原点の、最初の山の時刻 */
  a = pk;
  return a + q.dly <= te + 1e-9 ? [a, a + q.dly] : null;
}
/* ---- step②・step③ の動き（2026-12-27 千葉さん） ----
   step②：点 P の変位が最大値の 7 割になる時刻 ts で止める。
   step③：その変位 y を x 軸からの矢印で示し、時間を x/v 巻きもどす。同じ変位の所は速さ v で原点まで戻る（負の向きの波は、x/v 進める）
   s.ref：{ ts, te（原点に着く時刻）, hold（巻きもどす前に少し見せる） } */
var M1Y7 = 0.7;
function m1Ts(s) {
  var q = m1s1Q(s), neg = s.kind === 'neg', te = M1.s1.tEnd, T = q.T, t = T * (0.5 - Math.asin(M1Y7) / TAU - q.ph / TAU) + (neg ? -q.dly : q.dly);
  if (neg) { while (t + T <= te - q.dly) t += T; return t; }                   /* 原点に着く時刻が、時間の終わりをこえない */
  while (t < q.dly) t += T;
  return t + T < te ? t + T : t;                                             /* もう 1 周期待つと、原点まで戻しても波が十分に見える */
}
function m1RefTe(s, ts) { return s.kind === 'neg' ? ts + m1s1Q(s).dly : ts - m1s1Q(s).dly; }
function m1Ref(s) {
  var r = s.ref; if (!r || s.stp < 3) return null;
  var done = !s.playing && Math.abs(s.t - r.te) < 1e-9 && !r.hold;
  return r.hold ? (Math.abs(s.t - r.ts) < 1e-9 && !s.playing ? r : null) : s.inWindow || done ? { ts: r.ts, te: r.te, done: done } : null;
}
function m1Rate(s) { return s.base * (s.slow ? 0.3 : 1); }
/* 点 P・φ を動かした：矢印を出しているときは、新しい P に合わせて巻きもどした所を描く */
function m1RefMove(s) {
  if (s.ref && m1Ref(s)) { var ts = m1Ts(s); s.endWindow(); s.playing = false; s.ref = { ts: ts, te: m1RefTe(s, ts) }; s.t = s.ref.te; return true; }
  else if (s.stp === 2 && s.inWindow) s.stopAt = Math.max(s.t, m1Ts(s));
  return false;
}
/* step① 〜 step③（4：λ で書きかえる）。押した段までを全部開いて、その段の動きを見せる */
function m1StepTo(s, k) {
  s.stp = k; s.stpNew = k;
  if (k <= 3) { s.ref = null; s.resetT(); }
  if (k === 1) s.togglePlay();
  if (k === 2) s.playWindow(0, m1Ts(s), m1Rate(s));
  if (k === 3) {
    var ts = m1Ts(s), r = s.ref = { ts: ts, te: m1RefTe(s, ts), hold: true }; s.t = ts; s.draw();
    SIMS.forEach(function (o) { if (o !== s && o.playing) o.togglePlay(); });
    setTimeout(function () { if (s.ref === r && m1Ref(s)) m1Rewind(s); }, 1100);
  }
  if (k === 4) { s.renderRight(); s.draw(); }
  s.stpNew = 0;
  var n = s.Rdyn.querySelector('.stpgo .stpb[data-k="' + Math.min(k, 3) + '"]'); if (n) n.focus({ preventScroll: true });
}
function m1Rewind(s) { var r = s.ref; r.hold = false; if (Math.abs(r.te - r.ts) < 1e-9) { s.draw(); return; } s.playWindow(r.ts, r.te, (r.te < r.ts ? -1 : 1) * m1Rate(s)); }
/* 変位を表す緑の太い矢印（x 軸から上へ） */
function m1Up(ctx, x, y0, y1, al) {
  ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = M2C.sum; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; var h = Math.min(11, Math.abs(y0 - y1) * 0.5), d = y1 < y0 ? 1 : -1;
  ctx.beginPath(); ctx.moveTo(x - 2.6, y0); ctx.lineTo(x - 2.6, y1 + d * h); ctx.lineTo(x - 7, y1 + d * h); ctx.lineTo(x, y1); ctx.lineTo(x + 7, y1 + d * h); ctx.lineTo(x + 2.6, y1 + d * h); ctx.lineTo(x + 2.6, y0); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
}
/* 初期位相の値を代入した式（step①・step③・整理した式の下。k：段） */
function m1PhText(s, k) {
  var i = 0; M1PH.forEach(function (p, k) { if (Math.abs(p[0] * Math.PI - s.v.ph) < 1e-9) i = k; });
  var p = M1PH[i], w = k === 4 ? '2\\pi\\left(\\frac{t}{T}-\\frac{x}{\\lambda}\\right)' : k === 3 ? '\\frac{2\\pi}{T}\\left(t-\\frac{x}{v}\\right)' : '\\frac{2\\pi}{T}t', L = k ? '\\left\\{' : '\\left(', Q = k ? '\\right\\}' : '\\right)', z = { 0: 'A\\sin' + w, 0.5: 'A\\cos' + w, 1: '-A\\sin' + w, 1.5: '-A\\cos' + w }[p[0]];
  return '<p class="subst">この図では $\\phi=' + p[1] + '$ なので</p><div class="qeq">$$y=A\\sin' + L + w + '+' + M1D + '{' + p[1].replace('\\dfrac', '\\frac') + '}' + Q + (z ? '=' + z : '') + '$$</div>';
}
function rightM1S1(s, R, o) {
  var q = m1s1Q(s), K = M1STEPS[s.kind];
  /* ① から順に、押すと 1 つずつ出る。まだの段は場所だけ取っておく（押しても上下に動かない）。右上の step①〜③ で、好きな段まで一度に開ける */
  var nx = ['step① を見る', 'step② へ進む', 'step③ へ進む', '式を整理する'];
  R.innerHTML = mathify('<div class="qcard"><div class="qhead"><p class="qt">式を組み立てる</p><span class="stpgo" role="group" aria-label="開く段">' + [1, 2, 3].map(function (k) { return '<button type="button" class="b stpb' + (s.stp >= k ? ' on' : '') + '" data-k="' + k + '">step' + '①②③'[k - 1] + '</button>'; }).join('<i aria-hidden="true"></i>') + '</span></div>' +
    K.h.map(function (h, i) {
      var k = i + 1;
      return '<div class="stpx' + (s.stp >= k ? ' on' : '') + (s.stpNew === k ? ' new' : '') + '"><div class="stpc"' + (s.stp >= k ? '' : ' aria-hidden="true"') + '>' + h.replace(/%PH(\d?)%/, function (m, d) { return m1PhText(s, +d); }) + '</div>' + (s.stp === k - 1 ? '<button type="button" class="b stpb big pushme" data-k="' + k + '">▶ ' + nx[k - 1] + '</button>' : '') + '</div>';
    }).join('') +
    '<p class="qnow"><span class="qtag now">点 P</span><span class="nw">$x=' + fmt(q.x, 1) + '$ m</span>、<span class="nw">$\\dfrac{x}{v}=' + fmt(q.dly, 2) + '$ s</span>、<span class="nw">$\\lambda=vT=' + sig(q.lam, 2) + '$ m</span></p>' +
    (K.note || '') + (o.link ? basicLink(o.link[0], o.link[1]) : '') + '</div>');
}
/* 図の下：t = 0 の波形（進む向きつき）と、原点の y-t 図（①-3・①-4。2026-12-29 千葉さん） */
function m1Pair(s, id) {
  var h = el('div', 'ghost m1pair'); s.L.appendChild(h); var o = { host: h, ysym: 'y', yunit: 'm', noReset: true, lockY: true, yDef: function () { return { lo: -0.2, hi: 0.2 }; }, H: function () { return 160; }, N: 400 };
  s.wg0 = new WGraph(Object.assign({}, o, {
    key: id + 'w0', title: '$t=0$ の $y$-$x$ 図（波形）', xKey: id + '-x', xsym: 'x', xunit: 'm', xDef: function () { return { lo: 0, hi: M1.s1.L }; },
    series: function () { return [{ color: WCOL.wave, width: 2.6, f: function (x) { return m1s1Y(s, x, 0); } }]; },
    front: function (ctx, g) {
      var d = s.kind === 'neg' ? -1 : 1, a = g.R.x1 - 44, y = g.R.y0 - 9; label(ctx, g.R.x1 - g.R.x0 < 170 ? '進む向き' : '波の進む向き', a - 7, y, { size: 11, color: COL.vel, align: 'right' }); arrow(ctx, d > 0 ? a : a + 40, y, d > 0 ? a + 40 : a, y, 'vel', COL.vel);
      srcDot(ctx, g.X(0), g.Y(m1s1Y(s, 0, 0))); starShape(ctx, g.X(s.v.x), g.Y(m1s1Y(s, s.v.x, 0)), 7, '#e07b18');
    }
  }));
  s.wgO = new WGraph(Object.assign({}, o, {
    key: id + 'o', title: '原点（$x=0$）の $y$-$t$ 図', xKey: id + '-to', xsym: 't', xunit: 's', xDef: function () { return { lo: 0, hi: M1.s1.tEnd }; },
    series: function () { var f = function (t) { return m1s1Y(s, 0, t); }; return [{ color: WCOL.A, width: 2.6, f: f }]; },
    now: function () { return s.t; }, front: function (ctx, g) { srcDot(ctx, g.X(s.t), g.Y(m1s1Y(s, 0, s.t))); }
  }));
}
DEFS.m1s1 = m1DeriveDef({
  id: 'm1s1', num: 2,
  title: '正弦波の式　〜原点の単振動からの導出〜', short: '正弦波の式 〜原点の単振動からの導出〜',
  desc: '波源（原点）が単振動をすると、ひもを波が伝わる。この波を表すには、どんな式がよいだろうか。<span class="todo">スタートを押して、点 P が波源よりどれだけ遅れて動き始めるか見よう。点 P はドラッグで動かせる。</span>',
  vars: M1VARS, gTitle: '波源と点 P の $y$-$t$ 図', link: ['1-1', '①-1'],
  init: function (s) { s.kind = 'pos'; s.stp = 0; s.ref = null; },
  after: function (s) {
    /* 左右の列の下（横いっぱい）：単位の話（2026-12-27 千葉さん）。φ は ①-4 の内容なので、吹き出しで知らせる */
    var u = function (e, n, c) { return '\\underset{\\textcolor{' + c + '}{\\text{' + n + '}}}{\\underline{' + e + '}}'; }, B = '#1663b5', O = '#c9670c';
    s.L.closest('.sec').appendChild(el('div', 'secfoot', mathify('<div class="uf"><div class="uft"><p class="qt">正弦波の式の覚え方　～$\\sin$ の中身は無次元～</p>' +
      '<p>$y=A\\sin\\left\\{2\\pi\\left(\\dfrac{t}{T}-\\dfrac{x}{\\lambda}\\right)\\right\\}$ は、「<b>$\\sin$ の中身（位相）を必ず無次元（rad）にして、外側の振幅 $A$ で変位 $y$ の単位を決める</b>」と考えると、一気にスッキリ理解できる。</p>' +
      '<ul><li>$\\dfrac{t}{T}$ は時間 ÷ 時間（s/s）、$\\dfrac{x}{\\lambda}$ は長さ ÷ 長さ（m/m）なので、どちらも単位が消える。</li><li>$2\\pi$ をかけると、角度（rad）になる。</li><li>$\\sin$ の値は $-1$ から $1$ までの、単位のない数。だから $y$ の単位は、$A$ の単位 m と同じになる。</li></ul></div>' +
      '<div class="ufe">' + katex.renderToString(u('y', 'm', O) + '=' + u('A', 'm', O) + '\\,\\sin\\Bigl\\{\\,' + u('2\\pi\\Bigl(' + u('\\dfrac{t}{T}', 's/s', B) + '-' + u('\\dfrac{x}{\\lambda}', 'm/m', B) + '\\Bigr)', 'rad（無次元）', B) + '+' + u('\\htmlClass{phb}{\\phi}', 'rad', B) + '\\,\\Bigr\\}', { displayMode: true, throwOnError: false, strict: false, macros: KTX_MAC, trust: function (c) { return c.command === '\\htmlClass'; } }) + '</div></div>')));
    var ph = s.L.closest('.sec').querySelector('.ufe .phb'); ph.closest('.katex-html').removeAttribute('aria-hidden');
    ph.appendChild(el('span', 'phtip', '初期位相は、詳しくは<br><a class="xlink" href="#1-4">①-4</a> と <a class="xlink" href="https://physics-chiba.github.io/physics-site/mechanics/simple-harmonic-motion.html#1-2">単振動のページ</a> で'));
  }
});
function drawM1S1(s, ctx, W, H) {
  var g = m1s1Geo(W, H), q = m1s1Q(s), t = s.t, X = function (x) { return g.x0 + x * g.SX; }, Y = function (y) { return g.cy - y * g.SY; };
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  /* 軸 */
  axisArrow(ctx, g.x0 - 8, g.cy, W - 8, g.cy, '#69717d'); axisArrow(ctx, g.x0, g.cy + g.amp + 14, g.x0, g.cy - g.amp - 20, '#69717d');
  sym(ctx, 'x', W - 14, g.cy + 13, { size: 14 }); sym(ctx, 'y', g.x0 + 11, g.cy - g.amp - 16, { size: 14 });
  label(ctx, 'O', g.x0 - 9, g.cy + 12, { size: 11, color: COL.ink2 });
  for (var m = 1; m <= 6; m++) { ctx.save(); ctx.strokeStyle = '#69717d'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(m), g.cy - 3); ctx.lineTo(X(m), g.cy + 3); ctx.stroke(); ctx.restore(); if (m < 6) label(ctx, m + '.0', X(m), g.cy + 13, { size: 10, color: COL.sub, bold: false }); }
  /* 波源の左の等速円運動。高さが波源の変位と同じ */
  var th = TAU * (s.kind === 'neg' ? Math.max(t, q.dly) : t) / q.T + q.ph, px = g.cx + g.amp * Math.cos(th), py = g.cy - g.amp * Math.sin(th);
  ctx.save(); ctx.strokeStyle = WCOL.circ; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.amp, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,23,28,.45)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(g.cx, g.cy); ctx.lineTo(px, py); ctx.stroke(); ctx.restore();
  dotted(ctx, px, py, g.x0, py, 'rgba(22,99,181,.75)', [3, 4]); bead(ctx, px, py, 5, WCOL.A);
  if (s.kind === 'phi' && q.ph > 0) {                       /* 初期位相 φ：t = 0 の位置までの角 */
    dotted(ctx, g.cx, g.cy, g.cx + g.amp, g.cy, 'rgba(192,57,43,.55)', [3, 3]); dotted(ctx, g.cx, g.cy, g.cx + g.amp * Math.cos(q.ph), g.cy - g.amp * Math.sin(q.ph), 'rgba(192,57,43,.8)', [3, 3]);
    ctx.save(); ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.amp * 0.36, 0, -q.ph, true); ctx.stroke(); ctx.restore();
    sym(ctx, 'ϕ', g.cx + g.amp * 0.6 * Math.cos(q.ph / 2), g.cy - g.amp * 0.6 * Math.sin(q.ph / 2), { size: 15, color: '#c0392b' });
  }
  ['原点の振動に', '対応する', '等速円運動'].forEach(function (n, i) { label(ctx, n, g.cx, g.cy + g.amp + 14 + i * (g.small ? 12 : 14), { size: g.small ? 9.5 : 11, color: COL.ink2 }); });
  /* ひも。step① の間は止まったまま（原点だけが動く）。①-3 は波が来て初めて原点が動くので、ひもも動かす */
  var only = m1Only(s) && s.kind !== 'neg', yy = function (x) { return only ? 0 : m1s1Y(s, x, t); };
  plotF(ctx, function (u) { return yy((u - g.x0) / g.SX); }, g.x0, X(M1.s1.L), Y, WCOL.wave, 2.6);
  for (var x = 0.25; x <= M1.s1.L + 1e-9; x += 0.25) bead(ctx, X(x), Y(yy(x)), 2.8, '#a5764a');
  srcDot(ctx, g.x0, Y(m1s1Y(s, 0, t)));
  /* step③：点 P の変位 y の矢印を、x/v ちがう時刻の原点まで戻す */
  var rf = m1Ref(s);
  if (rf) {
    var ya = Y(M1Y7 * q.A), xa = clamp(X(q.x - q.v * Math.abs(rf.ts - t)), g.x0, X(q.x));
    dotted(ctx, g.x0, Y(q.A), X(q.x), Y(q.A), 'rgba(20,23,28,.4)', [4, 3]); dotted(ctx, g.x0, ya, X(q.x), ya, 'rgba(20,23,28,.6)', [4, 3]);
    sym(ctx, 'A', g.x0 - 11, Y(q.A) - 2, { size: 14 }); sym(ctx, 'y', g.x0 - 11, ya + 3, { size: 14, color: '#14653a' });
    if (!rf.hold) m1Up(ctx, X(q.x), g.cy, ya, 0.32);
    m1Up(ctx, xa, g.cy, ya, 1);
  }
  /* 点 P */
  var xp = X(q.x), yp = Y(yy(q.x)), base = g.cy + g.amp + (g.small ? 26 : 30);
  dotted(ctx, xp, g.cy - g.amp - 2, xp, base, 'rgba(201,103,12,.6)', [3, 4]);
  starShape(ctx, xp, yp, rf ? 7 : 10, '#e07b18'); label(ctx, 'P', xp + 13, yp - 12, { size: 14, bold: true, color: WCOL.B });
  /* 波源から P までの距離 x */
  if (q.x > 0.15) dimH(ctx, g.x0, xp, base, '#14171c', 'x', {});
  goTag(ctx, (g.x0 + g.x1) / 2, Math.max(16, g.cy - g.amp - (g.small ? 74 : 86)), s.kind === 'neg' ? -1 : 1, g.small ? 12 : 13.5);      /* 波形の上（吹き出しの上） */
  if (!s.stp) return;                           /* 吹き出しは、右の「式を組み立てる」で進んだ所まで */
  var sz = W < 400 ? 10.5 : g.small ? 12 : 13, top = g.cy - g.amp - 12;
  /* 吹き出し：① は左の上、② は下、③ は P の上（① とぶつからない位置に寄せる） */
  var K = M1STEPS[s.kind], BB = g.small ? K.bubS : K.bub;
  if (rf) {
    var tn = '時刻 t ' + (s.kind === 'neg' ? '＋' : '−') + ' x/v の' + K.o, gr = { bg: '#eaf6ee', border: '#1c8f4a', color: '#14653a' };
    BB = [rf.done ? (W < 430 ? tn : tn + 'の変位 y') : (s.kind === 'neg' ? '時間を x/v 進める' : '時間を x/v 巻きもどす'), BB[1], W < 430 ? '時刻 t の P' : g.small ? '時刻 t の P の変位 y' : '時刻 t の点 P の変位 y'];
    if (rf.hold) BB[0] = '';
  }
  var bo = function (o) { return Object.assign(o, rf ? gr : {}); }, b1 = !BB[0] ? { x: g.x0 - 60, w: 0 } : bubble(ctx, BB[0], g.x0, top - 10, bo({ size: sz, dx: g.small ? -34 : -70 }));
  ctx.save(); ctx.font = 'bold ' + sz + 'px ' + FONT; var t3 = BB[2], w3 = ctx.measureText(t3).width + 18; ctx.restore();
  var c3 = clamp(xp, b1.x + b1.w + 8 + w3 / 2, W - 4 - w3 / 2);
  if (s.stp >= 3) bubble(ctx, t3, xp, top - 10, bo({ size: sz, dx: c3 - xp }));
  if (s.stp >= 2 && q.x > 0.15) bubble(ctx, BB[1] + ' = ' + fmt(q.dly, 2) + ' s かかる', (g.x0 + xp) / 2, base + 8, { size: sz, side: 'up' });
}
/* 点 P をつかんで左右に動かす（再生中も動かせる） */
function m1s1Bind(s) {
  var cv = s.cv, on = false;
  var hit = function (ev) { var r = cv.getBoundingClientRect(), g = m1s1Geo(s.W, s.H), x = ev.clientX - r.left, y = ev.clientY - r.top; return Math.abs(x - g.x0 - s.v.x * g.SX) < 18 && Math.abs(y - g.cy) < g.amp + 26; };
  cv.addEventListener('pointerdown', function (ev) { if (!hit(ev)) return; on = true; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); ev.stopImmediatePropagation(); cv.style.cursor = 'grabbing'; }, true);
  cv.addEventListener('pointermove', function (ev) {
    if (!on) { cv.style.cursor = hit(ev) ? 'grab' : 'default'; ev.stopImmediatePropagation(); return; }
    var r = cv.getBoundingClientRect(), g = m1s1Geo(s.W, s.H);
    var d = s.def.vars[0]; s.v.x = +clamp(roundTo((ev.clientX - r.left - g.x0) / g.SX, d.step), d.min, M1.s1.L).toFixed(1);
    s.changed('x'); ev.stopImmediatePropagation();
  }, true);
  var end = function (ev) { if (!on) return; on = false; cv.style.cursor = 'grab'; ev.stopImmediatePropagation(); };
  cv.addEventListener('pointerup', end, true); cv.addEventListener('pointercancel', end, true);
  cv.style.touchAction = 'pan-y';
}
