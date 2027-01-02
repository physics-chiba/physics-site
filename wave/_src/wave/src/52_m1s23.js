/* ===== 52_m1s23.js ===== */
/* =========================================================================
   ①-3 正弦波の式 ※負の向きに進む波（id：m1s2）／①-4 正弦波の式 ※原点が初期位相のある振動の場合（id：m1s2p）。図・段は 50_m1.js の m1DeriveDef と共通
   ①-5 y-xグラフとy-tグラフをまとめて表示 〜カモの振動〜（id：m1s3）
   ========================================================================= */
'use strict';
/* ---------- ①-3・①-4 ---------- */
var M1PH = [[0, '0'], [1 / 6, '\\dfrac{\\pi}{6}'], [1 / 4, '\\dfrac{\\pi}{4}'], [1 / 3, '\\dfrac{\\pi}{3}'], [1 / 2, '\\dfrac{\\pi}{2}'], [2 / 3, '\\dfrac{2\\pi}{3}'], [3 / 4, '\\dfrac{3\\pi}{4}'], [1, '\\pi'], [3 / 2, '\\dfrac{3\\pi}{2}']];
DEFS.m1s2 = m1DeriveDef({
  id: 'm1s2', num: 3,
  title: '正弦波の式　※負の向きに進む波', short: '正弦波の式 ※負の向きに進む波',
  desc: '<a class="xlink" href="#1-2">①-2</a> とは逆に、波が点 P から原点に向かって進む。$t=0$ に、波が初めて点 P に届く。<span class="todo">スタートを押して、原点が点 P よりどれだけ遅れて動き始めるか見よう。点 P はドラッグで動かせる。</span>',
  gTitle: '原点と点 P の $y$-$t$ 図',
  vars: M1NEGV,
  init: function (s) { s.kind = 'neg'; s.stp = 0; s.ref = null; }
});
DEFS.m1s2p = m1DeriveDef({
  id: 'm1s2p', num: 4,
  title: '正弦波の式　※原点が初期位相のある振動の場合', short: '正弦波の式 ※原点が初期位相のある振動の場合',
  desc: '原点が、$t=0$ のときに位相 $\\phi$ から振動を始めるときの波の式も、<a class="xlink" href="#1-2">①-2</a> と同じ考え方で組み立てられる。<span class="todo">初期位相 $\\phi$ を変えて、波形と式がどう変わるか見よう。</span>',
  gTitle: '原点と点 P の $y$-$t$ 図',
  vars: M1VARS.concat([{ k: 'ph', label: '初期位相 $\\phi$', aria: '初期位相', ticks: [[0, '0'], [Math.PI / 2, 'π/2'], [3 * Math.PI / 2, '3π/2']], stops: M1PH.map(function (p) { return p[0] * Math.PI; }), def: Math.PI / 2, fmt: function (x) { return '$' + M1PH.filter(function (p) { return Math.abs(p[0] * Math.PI - x) < 1e-9; })[0][1].replace(/\\dfrac\{(.+)\}\{(.+)\}/, '$1/$2') + '$'; } }]),
  init: function (s) { s.kind = 'phi'; s.stp = 0; s.ref = null; },
  onDefaults: function (s) { s.sl.ph.row.classList.add('pushrow'); },
  after: function (s) { s.sl.ph.row.classList.add('pushrow'); }      /* 大事なスライダーなので、触るまで光らせる（2026-12-29 千葉さん） */
});

/* ---------- ①-5 ---------- */
var M1S3 = { X: 4.0, TT: 1.5, duck: 3.0 };                       /* x：0〜4.0 m（2λ）、t：0〜1.5 s（3T。2026-12-27 千葉さん）。duck：カモの最初の位置（s.dk） */
function m1s3Y(x, t) { var q = M1.s3; return WV.y(q.A, q.T, q.lam, x, t); }
DEFS.m1s3 = {
  id: 'm1s3', mode: 'mode1', num: 5,
  title: 'y-xグラフとy-tグラフをまとめて表示　〜カモの振動〜', short: 'y-xグラフとy-tグラフをまとめて表示 〜カモの振動〜',
  desc: '変位 $y$ は、位置 $x$ と時刻 $t$ の両方で決まる。全部まとめて描くと、波打つ 1 枚の曲面になる。<span class="todo">曲面をドラッグで回し、茶色の線が $y$-$x$ 図、緑の線が $y$-$t$ 図と同じ形か見よう。</span>',
  strobe: false, baseRate: 0.15,
  vars: [{ k: 'xc', label: '注目する点の $x$ 座標', aria: '注目する点の x 座標', min: 0, max: M1S3.X, step: 0.1, tu: 'm', def: M1.s3.xc, fmt: function (x) { return fmt(x, 1) + ' m'; } }],
  init: function (s) { s.cam = { az: -38, el: 30 }; s.phS = false; s.phO = false; s.dk = M1S3.duck; },
  onDefaults: function (s) { s.dk = M1S3.duck; s.swSync(); },
  onChanged: function () { return 'keepT'; },
  tEnd: function () { return M1S3.TT; },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  views: [{ label: '斜め上から', az: -38, el: 30 }, { label: '$x$ 軸を横に見る', az: 0, el: 0 }, { label: '$t$ 軸を横に見る', az: -90, el: 0 }],
  onView: function (s, i) { var v = s.def.views[i]; s.cam.az = v.az; s.cam.el = v.el; },
  drag3d: function (s, dx, dy) {
    s.cam.az = (s.cam.az - dx * 0.32 + 540) % 360 - 180; s.cam.el = clamp(s.cam.el - dy * 0.26, 0, 88);
    s.vbtns.forEach(function (b, i) { var v = s.def.views[i]; b.classList.toggle('on', Math.abs(v.az - s.cam.az) < 0.5 && Math.abs(v.el - s.cam.el) < 0.5); });
  },
  height: function (s, w) { var h = Math.round(clamp(w * 0.62, 300, 430)); return window.innerHeight < 560 ? Math.max(230, Math.min(h, window.innerHeight - 110)) : h; },
  afterBuild: function (s) {
    s.vbtns.forEach(function (b) { b.innerHTML = mathify(b.innerHTML); });
    var vb = s.cw.querySelector('.viewbtns'); var ps = el('span'); phaseSw(s, ps, '同位相の<br>点を表示', '逆位相の<br>点を表示'); s.phBtns.forEach(function (b) { b.innerHTML = b.innerHTML.replace('<br>', ''); }); viewPanel(s, [['見る向き', s.vbtns], ['振動のタイミングが同じ点・逆の点', s.phBtns]]); vb.remove();
    slowNote(s, '※ 実際の約 1/7 の速さで描いている。');
    s.R.innerHTML = ''; var gh = el('div', 'ghost'); s.R.appendChild(gh);
    s.wg = new WGraph({
      host: gh, key: 'yx3', title: '時刻 $t$ の $y$-$x$ 図（波形）', xKey: 'm1s3-x', xsym: 'x', xunit: 'm', ysym: 'y', yunit: 'm', noReset: true, lockY: true,
      xDef: function () { return { lo: 0, hi: M1S3.X }; }, yDef: function () { return { lo: -0.2, hi: 0.2 }; }, H: function () { return 160; },
      series: function () { return [{ color: WCOL.wave, width: 2.8, f: function (x) { return m1s3Y(x, s.t); } }]; },
      now: function () { return s.v.xc; }, front: function (ctx, g) { m1s3Pts(s).x.forEach(function (p) { glowDot(ctx, g.X(p.x), g.Y(m1s3Y(p.x, s.t)), p.opp); }); m1s3Hit(s, ctx, g.X(s.dk), g.Y(m1s3Y(s.dk, s.t)), 0.62); duck(ctx, g.X(s.dk), g.Y(m1s3Y(s.dk, s.t)), 0.62); srcDot(ctx, g.X(s.v.xc), g.Y(m1s3Y(s.v.xc, s.t))); }
    });
    s.wgt = new WGraph({
      host: gh, key: 'yt3', title: '注目する点の位置 $x$ の $y$-$t$ 図（振動の様子）', xKey: 'm1s3-t', xsym: 't', xunit: 's', ysym: 'y', yunit: 'm', noReset: true, lockY: true,
      xDef: function () { return { lo: 0, hi: M1S3.TT }; }, yDef: function () { return { lo: -0.2, hi: 0.2 }; }, H: function () { return 160; },
      series: function () { return [{ color: '#1c8f4a', width: 2.8, f: function (t) { return m1s3Y(s.v.xc, t); } }]; },
      now: function () { return s.t; }, front: function (ctx, g) { m1s3Pts(s).t.forEach(function (p) { glowDot(ctx, g.X(p.t), g.Y(m1s3Y(s.v.xc, p.t)), p.opp); }); if (m1s3Same(s)) { m1s3Hit(s, ctx, g.X(s.t), g.Y(m1s3Y(s.v.xc, s.t)), 0.62); duck(ctx, g.X(s.t), g.Y(m1s3Y(s.v.xc, s.t)), 0.62); } srcDot(ctx, g.X(s.t), g.Y(m1s3Y(s.v.xc, s.t))); }
    });
    s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
    m1s3Duck(s);
  },
  draw: function (s, ctx, W, H) { drawM1S3(s, ctx, W, H); if (s.wg) { s.wg.draw(); s.wgt.draw(); } },
  right: function (s, R) {
    R.innerHTML = mathify('<div class="qcard"><p class="qt">1 つの式、2 つの図</p><div class="qeq">$$y=A\\sin2\\pi\\left(\\frac{t}{T}-\\frac{x}{\\lambda}\\right)$$</div>' +
      '<p><b style="color:#7a3b12">$t$ を決める</b>と、$x$ だけの式になる（$y$-$x$ 図）。山と山の間は波長 $\\lambda$。</p>' +
      '<p><b style="color:#1c8f4a">$x$ を決める</b>と、$t$ だけの式になる（$y$-$t$ 図）。山と山の間は周期 $T$。</p></div>' +
      '<div class="qcard"><p class="qt">同位相・逆位相の点</p><p>$\\sin$ の中身 $2\\pi\\left(\\dfrac{t}{T}-\\dfrac{x}{\\lambda}\\right)$ を<b>位相</b>という。</p>' +
      '<p><b>同位相</b>の点は、位相が $2\\pi$ ずれた点。$x$ が $\\lambda$、または $t$ が $T$ ずれるごとにあり、いつも同じ変位になる。</p>' +
      '<p><b>逆位相</b>の点は、位相が $\\pi$ ずれた点。$x$ が $\\dfrac{\\lambda}{2}$、または $t$ が $\\dfrac{T}{2}$ ずれた所にあり、変位の正負が逆になる。</p></div>');
  }
};
/* カモをつかんで、x 軸の向きに動かす（図の中の x 軸の向きに、指の動きを写す）。カモのほかの所のドラッグは、これまでどおり曲面を回す */
function m1s3Duck(s) {
  var cv = s.cv, on = false, pos = function (ev) { var r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }, hit = function (p) { return s._dk && Math.hypot(p.x - s._dk.x, p.y - s._dk.y) < 28; };
  cv.addEventListener('pointerdown', function (ev) { if (!hit(pos(ev))) return; on = true; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); ev.stopImmediatePropagation(); }, true);
  cv.addEventListener('pointermove', function (ev) {
    var p = pos(ev); if (!on) { if (hit(p)) { cv.style.cursor = 'ew-resize'; ev.stopImmediatePropagation(); } return; }
    var a = s._dk.a, b = s._dk.b, dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy; if (L > 100) s.dk = clamp(roundTo(((p.x - a.x) * dx + (p.y - a.y) * dy) / L * M1S3.X, 0.05), 0, M1S3.X); if (L > 100 && Math.abs(s.dk - s.v.xc) < 0.13) s.dk = s.v.xc;      /* 注目する点に吸いつく */ s.draw(); ev.stopImmediatePropagation();
  }, true);
  var end = function (ev) { if (!on) return; on = false; ev.stopImmediatePropagation(); }; cv.addEventListener('pointerup', end, true); cv.addEventListener('pointercancel', end, true);
}
/* カモと注目する点が同じ所：光る輪で囲む（2026-12-29 千葉さん） */
function m1s3Same(s) { return Math.abs(s.dk - s.v.xc) < 0.03; }
function m1s3Hit(s, ctx, x, y, k) { if (!m1s3Same(s)) return; ctx.save(); ctx.beginPath(); ctx.arc(x, y - 8 * k, 31 * k, 0, TAU); ctx.fillStyle = 'rgba(255,210,63,.35)'; ctx.fill(); ctx.shadowColor = '#ff9a2e'; ctx.shadowBlur = 12; ctx.strokeStyle = '#ff7a00'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
/* 黒い点（xc, t）と同位相・逆位相の点：いまの波形の上（x）と、注目する点の振動の上（t） */
function m1s3Pts(s) {
  var q = M1.s3, o = { x: [], t: [] };
  for (var k = -8; k <= 8; k++) {
    if (!k || !(k % 2 ? s.phO : s.phS)) continue;
    var x = s.v.xc + k * q.lam / 2, t = s.t + k * q.T / 2, opp = k % 2 !== 0;
    if (x > -1e-9 && x < M1S3.X + 1e-9) o.x.push({ x: x, opp: opp }); if (t > -1e-9 && t < M1S3.TT + 1e-9) o.t.push({ t: t, opp: opp });
  }
  return o;
}
function drawM1S3(s, ctx, W, H) {
  ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, W, H);
  var BX = 1.35, BY = 1.3, BZ = 0.34, mob = W < 520, c = s.cam;
  var f = fitScale(mkProj(c.az, c.el, 1, 0, 0), BX, BY, BZ * 1.35, W, H, mob ? 36 : 56), pj = mkProj(c.az, c.el, f.S, f.cx, f.cy);
  var P = function (x, t, y) { return pj.p([(x / M1S3.X * 2 - 1) * BX, (t / M1S3.TT * 2 - 1) * BY, y / M1.s3.A * BZ]); };
  var line = function (a, b, col, w) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w || 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore(); };
  /* 時刻 t・位置 x を決めた面（うすい板） */
  var A = M1.s3.A * 1.25, plane = function (p, col) { ctx.save(); ctx.globalAlpha = 0.09; ctx.fillStyle = col; ctx.beginPath(); p.forEach(function (q, i) { if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.55; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); };
  plane([P(0, s.t, -A), P(M1S3.X, s.t, -A), P(M1S3.X, s.t, A), P(0, s.t, A)], WCOL.wave);
  plane([P(s.v.xc, 0, -A), P(s.v.xc, M1S3.TT, -A), P(s.v.xc, M1S3.TT, A), P(s.v.xc, 0, A)], '#1c8f4a');
  /* 半周期ごとの y-x 図だけを、うすく描く（網の目は細かすぎるのでやめた。2026-12-27 千葉さん） */
  for (var kh = 0; kh * M1.s3.T / 2 <= M1S3.TT + 1e-9; kh++) { var hs = [], th = kh * M1.s3.T / 2; for (var ih = 0; ih <= 120; ih++) { var xh = M1S3.X * ih / 120; hs.push(P(xh, th, m1s3Y(xh, th))); } ctx.save(); ctx.globalAlpha = 0.2 + 0.35 * clamp(c.el / 22, 0, 1); polyLine(ctx, hs, '#5b8fc4', 1.8); ctx.restore(); }
  /* 軸（原点 x = 0・t = 0 から） */
  var O = P(0, 0, 0), ex = P(M1S3.X * 1.07, 0, 0), et = P(0, M1S3.TT * 1.1, 0), ey0 = P(0, 0, -A), ey = P(0, 0, A * 1.18);
  var names = [], ax = function (a, b, n, u) { var L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 20) return; axisArrow(ctx, a.x, a.y, b.x, b.y, '#14171c'); names.push(function () { sym(ctx, n, b.x + (b.x - a.x) / L * 15, b.y + (b.y - a.y) / L * 13, { size: 16, tail: u }); }); };
  ax(O, ex, 'x', '[m]'); ax(O, et, 't', '[s]'); ax(ey0, ey, 'y', '[m]');
  /* 目盛り */
  if (Math.hypot(ex.x - O.x, ex.y - O.y) > 80) [1, 2, 3, 4].forEach(function (x) { var p = P(x, 0, 0); line(p, { x: p.x, y: p.y - 5 }, '#14171c', 1.2); label(ctx, x + '.0', p.x, p.y - 12, { size: 10.5, color: COL.ink2 }); });
  if (Math.hypot(et.x - O.x, et.y - O.y) > 80) [0.5, 1, 1.5].forEach(function (t) { var p = P(0, t, 0), b = P(0, t, -A); line({ x: p.x, y: p.y - 3 }, { x: p.x, y: p.y + 4 }, '#14171c', 1.2); names.push(function () { label(ctx, fmt(t, 1), b.x - 8, b.y + 11, { size: 10.5, color: COL.ink2 }); }); });      /* t の目盛りの数字は、緑の長方形の下（線と重ねない） */
  /* 2 つの面の上の波の線 */
  var cx = [], ct = [], i;
  for (i = 0; i <= 160; i++) { var x = M1S3.X * i / 160, t = M1S3.TT * i / 160; cx.push(P(x, s.t, m1s3Y(x, s.t))); ct.push(P(s.v.xc, t, m1s3Y(s.v.xc, t))); }
  polyLine(ctx, ct, 'rgba(255,255,255,.85)', 6); polyLine(ctx, ct, '#1c8f4a', 3.4);
  polyLine(ctx, cx, 'rgba(255,255,255,.85)', 6); polyLine(ctx, cx, WCOL.wave, 3.4);
  /* 同位相・逆位相：位相が同じ値の所は、曲面の上のまっすぐな線になる（高さも同じ）。線と、2 つの図の上の点を光らせる */
  if (s.phS || s.phO) {
    var y0 = m1s3Y(s.v.xc, s.t), sl = M1.s3.T / M1.s3.lam;
    for (var k = -12; k <= 12; k++) {
      if (!(k % 2 ? s.phO : s.phS)) continue;
      var tx = function (x) { return s.t + (x - s.v.xc) * sl + k * M1.s3.T / 2; }, xa = Math.max(0, s.v.xc + (-s.t - k * M1.s3.T / 2) / sl), xb = Math.min(M1S3.X, s.v.xc + (M1S3.TT - s.t - k * M1.s3.T / 2) / sl);
      if (xb - xa > 0.02) { ctx.save(); ctx.globalAlpha = 0.75; polyLine(ctx, [P(xa, tx(xa), k % 2 ? -y0 : y0), P(xb, tx(xb), k % 2 ? -y0 : y0)], '#ff7a00', 2, k % 2 ? [7, 5] : null); ctx.restore(); }
    }
    var pp = m1s3Pts(s);
    pp.x.forEach(function (p) { var c = P(p.x, s.t, m1s3Y(p.x, s.t)); glowDot(ctx, c.x, c.y, p.opp); }); pp.t.forEach(function (p) { var c = P(s.v.xc, p.t, m1s3Y(s.v.xc, p.t)); glowDot(ctx, c.x, c.y, p.opp); });
  }
  var dk = P(s.dk, s.t, m1s3Y(s.dk, s.t)), a0 = P(0, s.t, 0), a1 = P(M1S3.X, s.t, 0); m1s3Hit(s, ctx, dk.x, dk.y, mob ? 0.8 : 1); duck(ctx, dk.x, dk.y, mob ? 0.8 : 1); s._dk = { x: dk.x, y: dk.y - 7, a: a0, b: a1 };      /* 水面に浮かぶカモ。x 軸の向きにドラッグできる（2026-12-27 千葉さん） */
  var d = P(s.v.xc, s.t, m1s3Y(s.v.xc, s.t)); srcDot(ctx, d.x, d.y);
  names.forEach(function (f) { f(); });                    /* 軸の名前は波の線の上に */
  if (m1s3Same(s)) bubble(ctx, '注目する点にカモがいる', dk.x, dk.y - (mob ? 34 : 42), { size: mob ? 11 : 13, bg: '#fff3df', border: '#e07b18', color: '#a8560a' });
  if (!s.playing && !m1s3Same(s)) bubble(ctx, '注目する点', d.x, d.y + (mob ? 8 : -8), mob ? { size: 11, dx: -30, side: 'up' } : { size: 13, dx: -46 });      /* 止まっている間だけ */
  if (!s.playing && !m1s3Same(s)) bubble(ctx, 'カモはドラッグして動かせる', dk.x, dk.y - (mob ? 26 : 34), { size: mob ? 10.5 : 12.5, dx: mob ? -20 : 30 });
  /* 名前は、それぞれの長方形のすぐ近く（茶：上の辺の右はしの上、緑：下の辺の手前の角の下） */
  var hi = function (a, b) { return a.x >= b.x ? a : b; }, lo = function (a, b) { return a.y >= b.y ? a : b; }, sz = mob ? 11 : 12.5;
  var p1 = hi(P(0, s.t, A), P(M1S3.X, s.t, A)), p2 = lo(P(s.v.xc, 0, -A), P(s.v.xc, M1S3.TT, -A));
  tagAt(ctx, 't = ' + fmt(s.t, 2) + ' s の y-x 図（波形）', p1.x, !s.playing && Math.abs(p1.x - dk.x) < 170 ? Math.min(p1.y - 40, dk.y - (mob ? 72 : 84)) : p1.y - 40, sz, WCOL.wave, W, H, 0);
  tagAt(ctx, 'x = ' + fmt(s.v.xc, 1) + ' m の y-t 図（振動の様子）', p2.x, p2.y + 32, sz, '#1c8f4a', W, H, 18);
}
/* 水面に浮かぶカモ。(x, y)：水面の点（体の下の方がここに来る）、k：大きさ（1 で幅 44 px）。波の変位で上下するだけで、横には動かない */
function duck(ctx, x, y, k) {
  ctx.save(); ctx.translate(x, y - 7 * k); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineWidth = 1.3; ctx.strokeStyle = '#3b2a1c';
  var shape = function (col, f) { ctx.beginPath(); f(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); };
  shape('#b98a5c', function () { ctx.moveTo(-23, -8); ctx.quadraticCurveTo(-18, -3, -11, -6); ctx.quadraticCurveTo(-2, -10, 6, -7); ctx.quadraticCurveTo(17, -5, 15, 4); ctx.quadraticCurveTo(12, 12, -3, 12); ctx.quadraticCurveTo(-19, 12, -23, -8); ctx.closePath(); });      /* 体 */
  shape('#8a5f3a', function () { ctx.moveTo(-14, -1); ctx.quadraticCurveTo(-4, -8, 6, -1); ctx.quadraticCurveTo(1, 8, -8, 6); ctx.quadraticCurveTo(-13, 4, -14, -1); ctx.closePath(); });      /* 羽 */
  shape('#fff', function () { ctx.moveTo(5, -8); ctx.quadraticCurveTo(11, -4, 17, -7); ctx.lineTo(16, -11); ctx.lineTo(6, -11); ctx.closePath(); });      /* 首の白い輪 */
  shape('#f3b01c', function () { ctx.moveTo(19, -19); ctx.quadraticCurveTo(29, -19, 28, -14.5); ctx.quadraticCurveTo(22, -12, 18, -13.5); ctx.closePath(); });      /* くちばし */
  shape('#1f8a5b', function () { ctx.arc(11.5, -18, 9.2, 0, TAU); });      /* 頭 */
  ctx.beginPath(); ctx.arc(14.5, -20, 2.5, 0, TAU); ctx.fillStyle = '#14171c'; ctx.fill(); ctx.beginPath(); ctx.arc(15.4, -20.9, 0.95, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.beginPath(); ctx.arc(10, -14.5, 2, 0, TAU); ctx.fillStyle = 'rgba(255,150,150,.7)'; ctx.fill();
  ctx.restore();
}
/* カモを玉（半径 r）の上に乗せる。玉はカモのあとに描けば、足もとに見える。頭のてっぺんの高さを返す（「波の基礎」と同じ。②-1） */
function duckOn(ctx, x, y, r, k) { var yd = y - r - 4 * k; duck(ctx, x, yd, k); return yd - 35 * k; }
/* スタートを押す前の案内（目立つ吹き出し） */
function duckCall(ctx, text, x, yTop, size, dx) { bubble(ctx, text, x, yTop - 2, { size: size, dx: dx || 0, bg: '#fff6dc', border: '#e07b18', color: '#c9670c' }); }
/* 白地の名札（枠からはみ出さない） */
function tagAt(ctx, tx, x, y, sz, col, W, H, right) {      /* right：0 なら x が中央、正なら x からその分右に左はしをそろえる */
  ctx.save(); ctx.font = '700 ' + sz + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  var w = ctx.measureText(tx).width + 14, h = sz + 9; if (right) x += w / 2 + right; x = clamp(x, w / 2 + 5, W - w / 2 - 5); y = clamp(y, h / 2 + 5, H - h / 2 - 5);
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 6); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = col; ctx.fillText(tx, x, y + 0.5); ctx.restore();
}
