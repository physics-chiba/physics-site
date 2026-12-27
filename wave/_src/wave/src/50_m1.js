/* ===== 50_m1.js ===== */
/* =========================================================================
   50_m1.js … 章 ① 波の式　①-0 物理本編の波動分野とは／①-1 波源の単振動から正弦波へ
   ========================================================================= */
'use strict';
var M1 = {
  s0: { lam: 2.0, T: 0.10, v: 20, tEnd: 3.0 },                 /* 水面波：λ = 2.0 cm、v = 20 cm/s */
  s1: { A: 0.20, T: 0.50, v: 4.0, xp: 3.0, L: 6.0, tEnd: 3.0 },
  s2: { A: 0.20, T: 0.50, lam: 2.0, xA: 0.5 },
  s3: { A: 0.20, T: 0.50, lam: 2.0, xc: 0 }
};

/* =====================================================================
   ①-0 物理本編の波動分野とは：同じ波を 1 次元・2 次元・3 次元で同時に描く
   ===================================================================== */
var M1S0_NAMES = ['1 次元（ひも）', '2 次元（水面を上から）', '3 次元（水面を立体で）'];
DEFS.m1s0 = {
  id: 'm1s0', mode: 'mode1', num: 0,
  title: '物理本編の波動分野とは', short: '物理本編の波動分野とは',
  /* この文は一字も変えない（2026-12-27 千葉さん） */
  desc: '物理本編の波動分野は、物理基礎の波動を特に 2 次元に拡張していきます。その結果、波同士の重なり合いは平面的な模様を描き、私たちがよく目にする干渉や屈折、反射現象が起こります。',
  strobe: false, baseRate: 0.1,
  init: function (s) { s.cam = { az: -35, el: 32 }; },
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
    attachCam(s.pcv[2], s.cam, function () { s.draw(); });
    s.L.querySelector('.playbar').appendChild(s.bDef); s.row1b.hidden = true;                      /* 「すべて最初の設定に戻す」は行の右端 */
    /* 2 次元の図の下の余白：同じ場所で 1 次元の図に切りかえる（2026-12-27 千葉さん） */
    s.flat = false; var b2 = s.pcv[1].parentNode; b2.classList.add('hasflat'); s.nm2 = b2.querySelector('.triname');
    s.bFlat = el('button', 'b flatb'); s.bFlat.type = 'button'; b2.appendChild(s.bFlat);
    s.bFlat.addEventListener('click', function () { s.flat = !s.flat; m1s0Flat(s); s.draw(); }); m1s0Flat(s);
    /* 3 次元の図の下の余白：真上からの視点に変える（2026-12-27 千葉さん）。もう一度押すと斜め上からにもどる */
    var b3 = s.pcv[2].parentNode; b3.classList.add('hasflat'); s.nm3 = b3.querySelector('.triname');
    s.bTop = el('button', 'b flatb'); s.bTop.type = 'button'; b3.appendChild(s.bTop);
    s.bTop.addEventListener('click', function () { var top = m1s0Top(s); s.cam.az = top ? -35 : 0; s.cam.el = top ? 32 : 90; s.draw(); }); m1s0TopLabel(s);
  },
  onDefaults: function (s) { s.cam.az = -35; s.cam.el = 32; s.flat = false; m1s0Flat(s); },
  draw: function (s) { drawM1S0(s); }
};
function m1s0Flat(s) {
  s.bFlat.textContent = s.flat ? '2 次元にする' : '1 次元にもどす'; s.nm2.textContent = s.flat ? M1S0_NAMES[0] : M1S0_NAMES[1];
  s.pcv[1].setAttribute('aria-label', s.nm2.textContent);
}
/* 真上から見ているか。ドラッグで少しでも回すと 3 次元の表示にもどる */
function m1s0Top(s) { return s.cam.el > 89 && s.cam.az === 0; }
function m1s0TopLabel(s) {
  var top = m1s0Top(s); if (s.topShown === top) return; s.topShown = top;
  s.bTop.textContent = top ? '3 次元にする' : '2 次元にもどす'; s.nm3.textContent = top ? '2 次元（真上から見る）' : M1S0_NAMES[2];
  s.pcv[2].setAttribute('aria-label', s.nm3.textContent);
}
function drawM1S0(s) {
  if (!s.pcv) return;
  if (s.bTop) m1s0TopLabel(s);
  var q = M1.s0, narrow = window.innerWidth <= 760, w = Math.max(200, Math.floor(s.pcv[0].parentNode.clientWidth)), t = s.t;
  var hd = window.innerHeight < 560 ? 260 : 330, hs = narrow ? [130, 290, 290] : [hd, hd, hd], P = clamp(w / 12, 22, 34);      /* P：1 cm の画面上の長さ（1 次元と 2 次元で同じ） */
  var y = function (r) { return WATER.one(q.T, q.v, r, t); };
  /* 1 次元：ひも（2 次元の図も「1 次元にもどす」で同じ絵になる） */
  var cx = w / 2, cy, a = narrow ? 34 : 44, ctx, rope = function (cv, H) {
  ctx = prep(cv, w, H); cy = H / 2;
  ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, w, H);
  dotted(ctx, 6, cy, w - 6, cy, 'rgba(20,23,28,.3)', [3, 4]);
  plotF(ctx, function (u) { return y(Math.abs(u - cx) / P); }, 0, w, function (v) { return cy - v * a; }, WCOL.cut, 3);
  for (var n = -Math.floor(cx / P * 4); n <= cx / P * 4; n++) { var bx = cx + n * P / 4; bead(ctx, bx, cy - y(Math.abs(n) / 4) * a, 2.6, '#8a5a2a'); }
  srcDot(ctx, cx, cy - y(0) * a);
  label(ctx, '波源', cx, cy + a + 16, { size: 12, bold: true });
  };
  rope(s.pcv[0], hs[0]);
  /* 2 次元：上から。まわりに余白（下の余白に切りかえのボタン） */
  if (s.flat) rope(s.pcv[1], hs[1]);
  else {
    var mx = narrow ? 22 : 30, mt = 24, mb = 54, wh = hs[1] - mt - mb;
    ctx = prep(s.pcv[1], w, hs[1]); ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, w, hs[1]); cy = mt + wh / 2;
    waterField(ctx, mx, mt, w - 2 * mx, wh, function (i, j) { return y(Math.hypot(i + mx - cx, j - wh / 2) / P); });
    ctx.save(); ctx.strokeStyle = WCOL.cut; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, cy); ctx.lineTo(w - mx, cy); ctx.stroke(); ctx.restore();
    srcTop(ctx, cx, cy, y(0), 1); label(ctx, '波源', cx, cy + 27, { size: 12, bold: true });
  }
  /* 3 次元：立体 */
  ctx = prep(s.pcv[2], w, hs[2]);
  ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, w, hs[2]);
  var R = 5, Lz = 0.42, pj0 = mkProj(s.cam.az, s.cam.el, 1, 0, 0), S = fitScale(pj0, R, R, Lz, w, hs[2] - 42, 12), pj = mkProj(s.cam.az, s.cam.el, S.S, S.cx, S.cy);
  var Pj = function (x, yy, z) { return pj.p([x, yy, z * Lz]); }, mob = window.innerWidth <= 760;
  meshSurf(ctx, { x0: -R, x1: R, y0: -R, y1: R, nx: mob ? 46 : 70, ny: mob ? 36 : 56, f: function (x, yy) { return y(Math.hypot(x, yy)); }, P: Pj, alpha: meshAlpha(s.cam.el), w: 0.8 });
  var cut = []; for (var i = 0; i <= 200; i++) { var x = -R + 2 * R * i / 200; cut.push(Pj(x, 0, y(Math.abs(x)))); }
  polyLine(ctx, cut, WCOL.cut, 3);
  var o = Pj(0, 0, y(0)); if (m1s0Top(s)) srcTop(ctx, o.x, o.y, y(0), 1); else srcDot(ctx, o.x, o.y);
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
function plotF(ctx, f, x0, x1, Y, col, w) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath();
  for (var x = x0; x <= x1; x += 1.5) { if (x === x0) ctx.moveTo(x, Y(f(x))); else ctx.lineTo(x, Y(f(x))); }
  ctx.stroke(); ctx.restore();
}

/* =====================================================================
   ①-1 波源の単振動から正弦波へ
   ===================================================================== */
function m1s1Q(s) { return { A: M1.s1.A, T: s.v.T, v: s.v.v, lam: s.v.v * s.v.T, x: s.v.x, dly: s.v.x / s.v.v }; }
function m1s1Y(s, x, t) { var q = m1s1Q(s); return WV.yFrom0(q.A, q.T, q.v, x, t); }
function m1s1Geo(W, H) {
  var amp = clamp(W * 0.115, 26, 62), cx = 12 + amp, x0 = cx + amp + (W < 520 ? 26 : 46), x1 = W - 26;
  return { amp: amp, SY: amp / M1.s1.A, cy: Math.round(H * 0.5) + 12, cx: cx, x0: x0, x1: x1, SX: (x1 - x0) / M1.s1.L, small: W < 560 };
}
DEFS.m1s1 = {
  id: 'm1s1', mode: 'mode1', num: 1,
  title: '波源の単振動から正弦波へ', short: '波源の単振動から正弦波へ',
  desc: '波源（原点）が単振動をすると、ひもを波が伝わる。この波を表すには、どんな式がよいだろうか。<span class="todo">スタートを押して、点 P が波源よりどれだけ遅れて動き始めるか見よう。点 P はドラッグで動かせる。</span>',
  strobe: false, baseRate: 0.25,
  vars: [
    { k: 'x', label: '点 P の位置 $x$', aria: '点 P の位置', min: 0, max: 6, step: 0.1, def: M1.s1.xp, fmt: function (x) { return fmt(x, 1) + ' m'; } },
    { k: 'T', label: '周期 $T$', aria: '周期', stops: [0.40, 0.50, 0.80, 1.0], def: M1.s1.T, fmt: function (x) { return fmt(x, 2) + ' s'; } },
    { k: 'v', label: '波の速さ $v$', aria: '波の速さ', stops: [3, 4, 5, 6], def: M1.s1.v, fmt: function (x) { return fmt(x, 1) + ' m/s'; } }
  ],
  init: function (s) { s.showB = true; s.stp = 0; },
  onDefaults: function (s) { setChk(s.extra.bb, s.showB); },
  onChanged: function (s, k) { return k === 'x' || k === 'drag' ? 'keepT' : 'stop'; },
  buttons: [{ k: 'bb', label: '吹き出し ①〜③ を表示', cls: 'chkb on', onClick: function (s, b) { s.showB = !s.showB; setChk(b, s.showB); s.draw(); if (s.showB && !s.stp) toast(s.L.closest('.sec'), '「式を組み立てる」の ① を押すと、吹き出しが出る'); } }],
  tEnd: function () { return M1.s1.tEnd; },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function (s, w) { return Math.min(Math.round(clamp(w * 0.75, 300, 340)), Math.max(290, window.innerHeight - 100)); },
  afterBuild: function (s) {
    slowNote(s, '※ 実際の約 1/4 の速さで描いている。');
    s.L.querySelector('.playbar .btns').appendChild(s.bDef); s.row1b.hidden = true;
    s.extra.bb.classList.add('bbtop'); s.cw.appendChild(s.extra.bb);          /* 吹き出しのスイッチは図の右上（2026-12-27 千葉さん） */
    s.R.innerHTML = ''; var gh = el('div', 'ghost'); s.R.appendChild(gh);
    s.wg = new WGraph({
      host: gh, key: 'yt', title: '波源と点 P の $y$-$t$ 図', xKey: 'm1s1-t', xsym: 't', xunit: 's', ysym: 'y', yunit: 'm', noReset: true, lockY: true,
      xDef: function () { return { lo: 0, hi: M1.s1.tEnd }; }, yDef: function () { return { lo: -0.2, hi: 0.2 }; },
      H: function () { return window.innerWidth > 880 ? 250 : 190; }, N: 480,
      series: function () {
        var q = m1s1Q(s), fo = function (t) { return m1s1Y(s, 0, t); }, fp = function (t) { return m1s1Y(s, q.x, t); };
        return [{ color: WCOL.A, width: 2, alpha: 0.22, pick: false, f: fo }, { color: WCOL.B, width: 2, alpha: 0.28, pick: false, f: fp },
          { color: WCOL.A, width: 2.4, x0: 0, x1: s.t, f: fo }, { color: WCOL.B, width: 2.8, x0: 0, x1: s.t, f: fp }];
      },
      now: function () { return s.t; },
      front: function (ctx, g) {
        var q = m1s1Q(s), y = g.Y(q.A * 1.24);
        dimH(ctx, g.X(0), g.X(Math.min(q.dly, M1.s1.tEnd)), y, '#14171c', 'x/v', { y2: g.Y(0) });
        [[0, WCOL.A], [q.x, WCOL.B]].forEach(function (p) { bead(ctx, g.X(s.t), g.Y(m1s1Y(s, p[0], s.t)), 4.6, p[1]); });
        label(ctx, '波源', g.R.x1 - 74, g.R.y1 - 8, { size: 11, bold: true, color: WCOL.A }); label(ctx, '点 P', g.R.x1 - 26, g.R.y1 - 8, { size: 11, bold: true, color: WCOL.B });
      }
    });
    s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
    s.Rdyn.addEventListener('click', function (ev) { var b = ev.target.closest('.stpb'); if (!b) return; s.stp = (s.stp + 1) % 5; s.stpNew = s.stp; s.renderRight(); s.stpNew = 0; s.draw(); var n = s.Rdyn.querySelector('.stpb'); if (n) n.focus({ preventScroll: true }); });
    m1s1Bind(s);
  },
  draw: function (s, ctx, W, H) { drawM1S1(s, ctx, W, H); if (s.wg) s.wg.draw(); },
  right: function (s, R) {
    var q = m1s1Q(s), D = '\\textcolor{#c9670c}';
    /* ① から順に、押すと 1 つずつ出る。まだの段は場所だけ取っておく（押しても上下に動かない） */
    var nx = ['① を見る', '② へ進む', '③ へ進む', '式を整理する'], st = function (k, h) {
      return '<div class="stpx' + (s.stp >= k ? ' on' : '') + (s.stpNew === k ? ' new' : '') + '"><div class="stpc"' + (s.stp >= k ? '' : ' aria-hidden="true"') + '>' + h + '</div>' + (s.stp === k - 1 ? '<button type="button" class="b stpb pushme">▶ ' + nx[k - 1] + '</button>' : '') + '</div>';
    };
    R.innerHTML = mathify('<div class="qcard"><p class="qt">式を組み立てる' + (s.stp >= 4 ? '<button type="button" class="b stpb again">もう一度 ① から</button>' : '') + '</p>' +
      st(1, '<p class="stp"><b>①</b>波源（原点 $x=0$）は単振動をする</p><div class="qeq">$$y=A\\sin\\frac{2\\pi}{T}t$$</div>') +
      st(2, '<p class="stp"><b>②</b>速さ $v$ の波が点 P（位置 $x$）に届くまでに、時間 ' + tex(D + '{\\dfrac{x}{v}}') + ' かかる</p>') +
      st(3, '<p class="stp"><b>③</b>だから、時刻 $t$ の点 P の変位は、時刻 ' + tex(D + '{t-\\dfrac{x}{v}}') + ' の波源の変位と同じ。① の $t$ を置きかえると</p>' +
      '<div class="qeq">$$y=A\\sin\\frac{2\\pi}{T}\\left(' + D + '{t-\\frac{x}{v}}\\right)$$</div>') +
      st(4, '<p>$v=\\dfrac{\\lambda}{T}$ より、$\\dfrac{x}{vT}=\\dfrac{x}{\\lambda}$ なので</p>' +
      '<div class="qeq key">$$y=A\\sin2\\pi\\left(\\frac{t}{T}-\\frac{x}{\\lambda}\\right)$$</div>') +
      '<p class="qnow"><span class="qtag now">点 P</span><span class="nw">$x=' + fmt(q.x, 1) + '$ m</span>、<span class="nw">$\\dfrac{x}{v}=' + fmt(q.dly, 2) + '$ s</span>、<span class="nw">$\\lambda=vT=' + sig(q.lam, 2) + '$ m</span></p>' +
      basicLink('1-1', '①-1') + '</div>');
  }
};
function drawM1S1(s, ctx, W, H) {
  var g = m1s1Geo(W, H), q = m1s1Q(s), t = s.t, X = function (x) { return g.x0 + x * g.SX; }, Y = function (y) { return g.cy - y * g.SY; };
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  /* 軸 */
  axisArrow(ctx, g.x0 - 8, g.cy, W - 8, g.cy, '#69717d'); axisArrow(ctx, g.x0, g.cy + g.amp + 14, g.x0, g.cy - g.amp - 20, '#69717d');
  sym(ctx, 'x', W - 14, g.cy + 13, { size: 14 }); sym(ctx, 'y', g.x0 + 11, g.cy - g.amp - 16, { size: 14 });
  label(ctx, 'O', g.x0 - 9, g.cy + 12, { size: 11, color: COL.ink2 });
  for (var m = 1; m <= 6; m++) { ctx.save(); ctx.strokeStyle = '#69717d'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(m), g.cy - 3); ctx.lineTo(X(m), g.cy + 3); ctx.stroke(); ctx.restore(); if (m < 6) label(ctx, m + '.0', X(m), g.cy + 13, { size: 10, color: COL.sub, bold: false }); }
  /* 波源の左の等速円運動。高さが波源の変位と同じ */
  var th = TAU * t / q.T, px = g.cx + g.amp * Math.cos(th), py = g.cy - g.amp * Math.sin(th);
  ctx.save(); ctx.strokeStyle = WCOL.circ; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.amp, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,23,28,.45)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(g.cx, g.cy); ctx.lineTo(px, py); ctx.stroke(); ctx.restore();
  dotted(ctx, px, py, g.x0, py, 'rgba(22,99,181,.75)', [3, 4]); bead(ctx, px, py, 5, WCOL.A);
  label(ctx, '等速円運動', g.cx, g.cy + g.amp + 14, { size: g.small ? 9.5 : 11, color: COL.ink2 });
  /* ひも */
  plotF(ctx, function (u) { return m1s1Y(s, (u - g.x0) / g.SX, t); }, g.x0, X(M1.s1.L), Y, WCOL.wave, 2.6);
  for (var x = 0.25; x <= M1.s1.L + 1e-9; x += 0.25) bead(ctx, X(x), Y(m1s1Y(s, x, t)), 2.8, '#a5764a');
  srcDot(ctx, g.x0, Y(m1s1Y(s, 0, t)));
  /* 点 P */
  var xp = X(q.x), yp = Y(m1s1Y(s, q.x, t)), base = g.cy + g.amp + (g.small ? 26 : 30);
  dotted(ctx, xp, g.cy - g.amp - 2, xp, base, 'rgba(201,103,12,.6)', [3, 4]);
  starShape(ctx, xp, yp, 10, '#e07b18'); label(ctx, 'P', xp + 13, yp - 12, { size: 14, bold: true, color: WCOL.B });
  /* 波源から P までの距離 x */
  if (q.x > 0.15) dimH(ctx, g.x0, xp, base, '#14171c', 'x', {});
  if (!s.showB || !s.stp) return;                           /* 吹き出しは、右の「式を組み立てる」で進んだ所まで */
  var sz = W < 400 ? 10.5 : g.small ? 12 : 13, top = g.cy - g.amp - 12;
  /* 吹き出し：① は左の上、② は下、③ は P の上（① とぶつからない位置に寄せる） */
  var b1 = bubble(ctx, g.small ? '① 単振動' : '① 波源が単振動をする', g.x0, top - 10, { size: sz, dx: g.small ? -34 : -70 });
  ctx.save(); ctx.font = 'bold ' + sz + 'px ' + FONT; var t3 = g.small ? '③ 遅れて同じ振動' : '③ P は x/v だけ遅れて同じ振動をする', w3 = ctx.measureText(t3).width + 18; ctx.restore();
  var c3 = clamp(xp, b1.x + b1.w + 8 + w3 / 2, W - 4 - w3 / 2);
  if (s.stp >= 3) bubble(ctx, t3, xp, top - 10, { size: sz, dx: c3 - xp });
  if (s.stp >= 2 && q.x > 0.15) bubble(ctx, '② 届くまでに x/v = ' + fmt(q.dly, 2) + ' s かかる', (g.x0 + xp) / 2, base + 8, { size: sz, side: 'up' });
}
/* 点 P をつかんで左右に動かす（再生中も動かせる） */
function m1s1Bind(s) {
  var cv = s.cv, on = false;
  var hit = function (ev) { var r = cv.getBoundingClientRect(), g = m1s1Geo(s.W, s.H), x = ev.clientX - r.left, y = ev.clientY - r.top; return Math.abs(x - g.x0 - s.v.x * g.SX) < 18 && Math.abs(y - g.cy) < g.amp + 26; };
  cv.addEventListener('pointerdown', function (ev) { if (!hit(ev)) return; on = true; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); ev.stopImmediatePropagation(); cv.style.cursor = 'grabbing'; }, true);
  cv.addEventListener('pointermove', function (ev) {
    if (!on) { cv.style.cursor = hit(ev) ? 'grab' : 'default'; ev.stopImmediatePropagation(); return; }
    var r = cv.getBoundingClientRect(), g = m1s1Geo(s.W, s.H);
    s.v.x = +clamp(roundTo((ev.clientX - r.left - g.x0) / g.SX, 0.1), 0, M1.s1.L).toFixed(1);
    s.changed('x'); ev.stopImmediatePropagation();
  }, true);
  var end = function (ev) { if (!on) return; on = false; cv.style.cursor = 'grab'; ev.stopImmediatePropagation(); };
  cv.addEventListener('pointerup', end, true); cv.addEventListener('pointercancel', end, true);
  cv.style.touchAction = 'pan-y';
}
