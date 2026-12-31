/* =========================================================================
   62_x2.js … ②-2（参考）DNA の二重らせん構造の発見（2026-11-04）
   「なぜ、らせんから X 字の回折像（干渉縞）が生まれるのか」
   ① 右上がりの平行な線 → 点の列は線に垂直な向き（右下がり）
   ② 左上がりの平行な線 → 点の列は逆向き
   ③ ジグザグ（①＋②）→ 2 本の点の列が交わって X 字
   ④ らせん（1 本）：横から見た影はジグザグに近い（正弦波の形）→ X 字
   ⑤ 二重らせん（DNA）：2 本のらせん（3/8 巻きずらす）＋ 1 巻きに 10 個の塩基対 → X 字と上下の強い点、4 番目の縞が消える
   回折像は計算で出す：物体を点の集まりとして F(q) = Σ e^{i q·r}、強さ |F|²（フラウンホーファー回折）。
   単位：nm。らせんの間隔（ピッチ）P、半径 r。
   ========================================================================= */
'use strict';
var X2_SHAPES = [
  { k: 'G', label: '① 均一な間隔で並んだ点' },          /* 教科書の干渉（結晶・回折格子）はこれ。2026-11-04 千葉さん */
  { k: 'L', label: '② 均一な間隔で直線に並んだ点' },    /* 1 列だけ（縦）。2026-11-04 千葉さん */
  { k: 'A', label: '③ 右上がりの平行な線' },
  { k: 'B', label: '④ 左上がりの平行な線' },
  { k: 'C', label: '⑤ ジグザグ（③＋④）' },
  { k: 'D', label: '⑥ らせん（1 本）' },
  { k: 'E', label: '⑦ 二重らせん（DNA）' }
];
/* ① 均一な間隔で並んだ点：縦の間隔 P/2、横の間隔 r（9 列） */
function x2Grid(P, r, zh, one) { var out = [], n = one ? 0 : 4; for (var z = -Math.floor(zh / (P / 2)) * P / 2; z <= zh + 1e-9; z += P / 2) for (var i = -n; i <= n; i++) out.push({ x: i * r, z: z }); return out; }
var X2_TURNS = 5, X2_NQ = 128, X2_QM = TAU * 12 / 3.4;     /* 計算するのは 5 巻きぶん。回折像は 128×128、q の範囲は ±2π×12/3.4 nm⁻¹（いつも同じ縮尺） */
var X2_COLA = '#1663b5', X2_COLB = '#1c8a4a';
/* 物体の点：{x, z, y(奥行き), w, s(どの線か：'a' 右上がり／'b' 左上がり／1・2 らせん)} */
function x2Points(sh, P, r) {
  var pts = [], z0 = -X2_TURNS * P / 2, z1 = -z0, dz = 0.03;
  if (sh === 'G' || sh === 'L') { x2Grid(P, r, z1, sh === 'L').forEach(function (q) { pts.push({ x: q.x, z: q.z, y: 0, w: 1, s: 'g' }); }); return pts; }
  if (sh === 'A' || sh === 'B' || sh === 'C') {
    for (var z = z0; z <= z1 + 1e-9; z += dz) {
      var u = ((z - z0) / P) % 1, rise = u < 0.5;
      var x = rise ? -r + 4 * r * u : r - 4 * r * (u - 0.5);
      if (sh === 'A' && !rise) continue; if (sh === 'B' && rise) continue;
      pts.push({ x: x, z: z, y: 0, w: 1, s: rise ? 'a' : 'b' });
    }
    return pts;
  }
  if (sh === 'D') {                                   /* らせん（1 本）：切れ目のない線（細かく点を並べる） */
    for (var z2 = z0; z2 <= z1 + 1e-9; z2 += dz) { var a2 = TAU * z2 / P; pts.push({ x: r * Math.cos(a2), y: r * Math.sin(a2), z: z2, w: 1, s: 1, ph: a2 }); }
    return pts;
  }
  var n = Math.round(X2_TURNS * 10);                  /* 二重らせん：1 巻きに 10 個の原子（塩基対の間隔 P/10）× 2 本 */
  for (var m = 0; m <= n; m++) {
    var zz = z0 + m * P / 10, ph = TAU * zz / P;
    pts.push({ x: r * Math.cos(ph), y: r * Math.sin(ph), z: zz, w: 1, s: 1, ph: ph });
    if (sh === 'E') { var ph2 = ph - TAU * 3 / 8; pts.push({ x: r * Math.cos(ph2), y: r * Math.sin(ph2), z: zz, w: 1, s: 2, ph: ph2 }); }
  }
  return pts;
}
/* 回折像（強さ 0〜1、X2_NQ×X2_NQ）。キャッシュつき */
function x2Pattern(s) {
  var key = s.shape + '|' + s.v.P.toFixed(3) + '|' + s.v.r.toFixed(3);
  if (s.pat && s.pat.key === key) return s.pat;
  var N = X2_NQ, pts = x2Points(s.shape, s.v.P, s.v.r), np = pts.length, q = new Float64Array(N);
  for (var i = 0; i < N; i++) q[i] = -X2_QM + 2 * X2_QM * (i + 0.5) / N;
  var exr = new Float64Array(np * N), exi = new Float64Array(np * N), ezr = new Float64Array(np * N), ezi = new Float64Array(np * N);
  for (var j = 0; j < np; j++) for (i = 0; i < N; i++) {
    var a = q[i] * pts[j].x, b = q[i] * pts[j].z;
    exr[j * N + i] = Math.cos(a); exi[j * N + i] = Math.sin(a); ezr[j * N + i] = Math.cos(b); ezi[j * N + i] = Math.sin(b);
  }
  var I = new Float64Array(N * N), mx = 0, sig = 0.095;     /* sig：原子の大きさ（外側ほど弱くなる） */
  for (var iz = 0; iz < N; iz++) {
    var fr = new Float64Array(N), fi = new Float64Array(N);
    for (j = 0; j < np; j++) {
      var zr = ezr[j * N + iz], zi = ezi[j * N + iz], o = j * N;
      for (var ix = 0; ix < N; ix++) { var xr = exr[o + ix], xi = exi[o + ix]; fr[ix] += zr * xr - zi * xi; fi[ix] += zr * xi + zi * xr; }
    }
    for (ix = 0; ix < N; ix++) {
      var qq = q[ix] * q[ix] + q[iz] * q[iz], v = (fr[ix] * fr[ix] + fi[ix] * fi[ix]) * Math.exp(-qq * sig * sig);
      I[iz * N + ix] = v;
      if (Math.sqrt(qq) > X2_QM * 0.07 && v > mx) mx = v;          /* まん中（素通りした X 線）はのぞいて、いちばん強い所で割る */
    }
  }
  for (i = 0; i < N * N; i++) I[i] = Math.min(1, I[i] / (mx || 1));
  /* 画像（フィルム：強い所ほど黒い） */
  var cv = s.patCv || (s.patCv = document.createElement('canvas')); cv.width = N; cv.height = N;
  var cx = cv.getContext('2d'), im = cx.createImageData(N, N), bg = [240, 239, 234], dk = [28, 30, 38];
  for (iz = 0; iz < N; iz++) for (ix = 0; ix < N; ix++) {
    var val = Math.pow(I[iz * N + ix], 0.62), p = ((N - 1 - iz) * N + ix) * 4;     /* 上が qz の正 */
    if (Math.hypot(q[ix], q[iz]) < X2_QM * 0.045) val = 0;                          /* まん中は板でさえぎる（素通りした X 線） */
    im.data[p] = bg[0] + (dk[0] - bg[0]) * val; im.data[p + 1] = bg[1] + (dk[1] - bg[1]) * val; im.data[p + 2] = bg[2] + (dk[2] - bg[2]) * val; im.data[p + 3] = 255;
  }
  cx.putImageData(im, 0, 0);
  s.pat = { key: key, I: I, cv: cv, n: np };
  return s.pat;
}
/* 線（らせん）の傾き：縦軸からの角 β（tanβ = 横のふれの速さ）。ジグザグは 4r/P、らせん（正弦波）は軸を横ぎる所で 2πr/P */
function x2Beta(s) { var zig = 'ABC'.indexOf(s.shape) >= 0; return Math.atan((zig ? 4 : TAU) * s.v.r / s.v.P); }
function x2Geo(s, W, H) {
  var narrow = !xWide(W, 540), pad = 10;
  if (narrow) { var oh = Math.round(W * 0.62), side = Math.min(W - 2 * pad, H - oh - 36); return { narrow: true, ob: { x: pad, y: 26, w: W - 2 * pad, h: oh - 30 }, pb: { x: (W - side) / 2, y: oh + 26, w: side, h: side } }; }
  var side2 = Math.min(H - 44, W * 0.54);
  return { narrow: false, ob: { x: pad, y: 30, w: W - side2 - 3 * pad - 20, h: H - 44 }, pb: { x: W - side2 - pad, y: 30, w: side2, h: side2 } };
}
function drawX2(s, ctx, W, H) {
  var g = s.g = x2Geo(s, W, H), sh = s.shape, P = s.v.P, r = s.v.r, rot = s.P ? s.P.rot : 0;
  ctx.fillStyle = '#fbfcfe'; ctx.fillRect(0, 0, W, H);
  /* 物体 */
  var ob = g.ob, cx = ob.x + ob.w / 2, cy = ob.y + ob.h / 2, zh = 2.0 * P;   /* 見せるのは 4 巻き（上下 2 巻きずつ） */
  var sc = Math.min(ob.h / (2 * zh + 0.6), ob.w / (2 * 1.6 + 1.6)), X = function (x) { return cx + x * sc; }, Y = function (z) { return cy - z * sc; };
  label(ctx, 'X 線を当てる物体（横から見た形）', ob.x + 2, 14, { size: 11.5, bold: true, color: '#3a414c', align: 'left' });
  dotted(ctx, cx, Y(zh + 0.25), cx, Y(-zh - 0.25), 'rgba(20,23,28,.18)', [3, 4]);
  ctx.save(); ctx.beginPath(); ctx.rect(ob.x, Y(zh + 0.2), ob.w, 2 * (zh + 0.2) * sc); ctx.clip();
  if (sh === 'G' || sh === 'L') {
    x2Grid(P, r, zh + 0.2, sh === 'L').forEach(function (q) { ctx.fillStyle = '#cf6a45'; ctx.beginPath(); ctx.arc(X(q.x), Y(q.z), Math.max(3, sc * 0.09), 0, TAU); ctx.fill(); });
  } else if ('ABC'.indexOf(sh) >= 0) {
    var z0 = -X2_TURNS * P / 2;
    for (var kk = -3; kk <= 3; kk++) {
      var za = z0 + (Math.round((-zh - z0) / P) + kk) * P;
      [['a', za, -r, za + P / 2, r], ['b', za + P / 2, r, za + P, -r]].forEach(function (q) {
        if ((sh === 'A' && q[0] === 'b') || (sh === 'B' && q[0] === 'a')) return;
        ctx.strokeStyle = q[0] === 'a' ? X2_COLA : X2_COLB; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(X(q[2]), Y(q[1])); ctx.lineTo(X(q[4]), Y(q[3])); ctx.stroke();
      });
    }
  } else {
    /* らせん：奥（y < 0）を先に、手前を後に。回転は rot */
    var strands = sh === 'E' ? [0, -TAU * 3 / 8] : [0], segs = [];
    strands.forEach(function (off, si) {
      for (var z = -zh - 0.3; z < zh + 0.3; z += 0.04) {
        var a1 = TAU * z / P + off + rot, a2 = TAU * (z + 0.04) / P + off + rot;
        segs.push({ x1: r * Math.cos(a1), z1: z, x2: r * Math.cos(a2), z2: z + 0.04, y: r * Math.sin((a1 + a2) / 2), si: si });
      }
    });
    if (sh === 'E') {                                   /* 塩基対（はしごの段）：1 巻きに 10 段 */
      for (var m = Math.ceil((-zh - 0.3) / (P / 10)); m * P / 10 < zh + 0.3; m++) {
        var zz = m * P / 10, b1 = TAU * zz / P + rot, b2 = b1 - TAU * 3 / 8;
        segs.push({ rung: true, x1: r * Math.cos(b1), z1: zz, x2: r * Math.cos(b2), z2: zz, y: (r * Math.sin(b1) + r * Math.sin(b2)) / 2 });
      }
    }
    segs.sort(function (p, q) { return p.y - q.y; });
    segs.forEach(function (q) {
      var dep = (q.y / r + 1) / 2;                       /* 0：奥 … 1：手前 */
      if (q.rung) { ctx.strokeStyle = 'rgba(160,120,70,' + (0.25 + 0.45 * dep).toFixed(2) + ')'; ctx.lineWidth = 2.2; }
      else { ctx.strokeStyle = q.si ? 'rgba(28,138,74,' + (0.3 + 0.7 * dep).toFixed(2) + ')' : 'rgba(22,99,181,' + (0.3 + 0.7 * dep).toFixed(2) + ')'; ctx.lineWidth = 3 + 2.2 * dep; }
      ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(q.x1), Y(q.z1)); ctx.lineTo(X(q.x2), Y(q.z2)); ctx.stroke();
    });
    /* 原子（1 巻きに 10 個） */
    var at = [];
    strands.forEach(function (off, si) { for (var m2 = Math.ceil((-zh - 0.3) / (P / 10)); m2 * P / 10 < zh + 0.3; m2++) { var z2 = m2 * P / 10, a = TAU * z2 / P + off + rot; at.push({ x: r * Math.cos(a), y: r * Math.sin(a), z: z2, si: si }); } });
    at.sort(function (p, q) { return p.y - q.y; });
    at.forEach(function (q) { var dep = (q.y / r + 1) / 2; ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * dep; ctx.fillStyle = q.si ? '#0f6b38' : '#0b4a8c'; ctx.beginPath(); ctx.arc(X(q.x), Y(q.z), 2.4 + 1.6 * dep, 0, TAU); ctx.fill(); ctx.restore(); });
  }
  ctx.restore();
  /* 寸法：らせんの間隔 P と 幅 2r */
  var xP = Math.min(ob.x + ob.w - 6, X(r) + 26);
  ctx.save(); ctx.strokeStyle = '#14171c'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
  ctx.beginPath(); ctx.moveTo(X(r) + 4, Y(0.25 * P)); ctx.lineTo(xP + 4, Y(0.25 * P)); ctx.moveTo(X(r) + 4, Y(1.25 * P)); ctx.lineTo(xP + 4, Y(1.25 * P)); ctx.stroke(); ctx.restore();
  dimLineV(ctx, xP, Y(1.25 * P), Y(0.25 * P)); sym(ctx, 'P', xP + 6, Y(0.75 * P), { size: 15, align: 'left' });
  /* 線の傾き β（縦軸から） */
  var be = x2Beta(s);
  if (s.showDir && sh !== 'G' && sh !== 'L') {
    var len = Math.min(ob.h * 0.22, 70), yb = Y(-1.35 * P);
    [[1, X2_COLA], [-1, X2_COLB]].forEach(function (q) {
      if ((sh === 'A' && q[0] < 0) || (sh === 'B' && q[0] > 0)) return;
      ctx.save(); ctx.strokeStyle = q[1]; ctx.lineWidth = 2; ctx.setLineDash([5, 3]); ctx.beginPath();
      ctx.moveTo(cx - q[0] * Math.sin(be) * len, yb + Math.cos(be) * len); ctx.lineTo(cx + q[0] * Math.sin(be) * len, yb - Math.cos(be) * len); ctx.stroke(); ctx.restore();
    });
  }
  label(ctx, sh === 'E' ? '二重らせん（1 巻きに 10 段の塩基対）' : (sh === 'D' ? 'らせん（1 本）' : (sh === 'G' ? '均一な間隔で並んだ点（縦 P/2・横 r）' : (sh === 'L' ? '縦 1 列に並んだ点（間隔 P/2）' : '平らな線（紙の上の線）'))), cx, ob.y + ob.h - 4, { size: 10.5, color: '#69717d' });
  /* 回折像 */
  var pb = g.pb, pt = x2Pattern(s);
  label(ctx, 'フィルムに写る回折像（計算）', pb.x + pb.w / 2, g.narrow ? pb.y - 12 : 14, { size: 11.5, bold: true, color: '#3a414c' });
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(pt.cv, pb.x, pb.y, pb.w, pb.h); ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(20,23,28,.25)'; ctx.strokeRect(pb.x + 0.5, pb.y + 0.5, pb.w - 1, pb.h - 1); ctx.restore();
  var pcx = pb.x + pb.w / 2, pcy = pb.y + pb.h / 2;
  ctx.save(); ctx.fillStyle = '#9aa1ab'; ctx.beginPath(); ctx.arc(pcx, pcy, pb.w * 0.024, 0, TAU); ctx.fill(); ctx.restore();
  if (s.showDir && sh !== 'G' && sh !== 'L') {           /* 点の列の向き：線に垂直（横軸から β） */
    var Lp = pb.w * 0.5;
    [[1, X2_COLA], [-1, X2_COLB]].forEach(function (q) {
      if ((sh === 'A' && q[0] < 0) || (sh === 'B' && q[0] > 0)) return;
      var ux = Math.cos(be), uy = q[0] * Math.sin(be);                  /* 画面：右下がり（右上がりの線に垂直） */
      ctx.save(); ctx.strokeStyle = q[1]; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.85; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(pcx - ux * Lp, pcy - uy * Lp); ctx.lineTo(pcx + ux * Lp, pcy + uy * Lp); ctx.stroke(); ctx.restore();
    });
  }
}
DEFS.x2 = {
  id: 'x2', num: 3, title: '（参考）DNAの二重らせん構造の発見', short: '（参考）DNAの二重らせん構造', mode: 'mode2',
  desc: 'DNA に X 線を当てると、X 字の回折像が写る。<span class="todo">①〜⑦を切りかえて、X 字ができるわけを考えよう。</span>',   /* 説明は 2 行まで（2026-11-05 千葉さん） */
  noTime: true, noStep: true, strobe: false,
  vars: [
    { k: 'P', label: 'らせんの間隔（1 巻きの長さ）$P$', min: 2.0, max: 5.0, step: 0.1, def: 3.4, aria: 'らせんの間隔', fmt: function (x) { return x.toFixed(1) + ' nm'; },
      mark: function () { return [{ x: 3.4, label: '$\\text{DNA}$', cls: 'dnam' }]; } },
    { k: 'r', label: 'らせんの半径 $r$', min: 0.4, max: 1.6, step: 0.05, def: 1.0, aria: 'らせんの半径', fmt: function (x) { return x.toFixed(2) + ' nm'; },
      mark: function () { return [{ x: 1.0, label: '$\\text{DNA}$', cls: 'dnam' }]; } }
  ],
  varCols: [['P', 'r']],
  buttons: [
    { k: 'dir', label: '線の傾きと、点の列の向きを表示', cls: 'chkb', onClick: function (s, b) { s.showDir = !s.showDir; xChk(s, b, s.showDir); s.draw(); } }
  ],
  init: function (s) { s.P = { rot: 0 }; s.shape = 'E'; s.showDir = false; },
  height: function (s, w) { return !xWide(w, 540) ? Math.round(w * 0.62 + w * 0.9 + 30) : Math.round(clamp(Math.min(w * 0.58, innerHeight - 30), 300, 440)); },
  afterBuild: function (s) {
    var grid = xArrange(s, ['P', 'r']); peGlow(s);
    var ctr = s.L.querySelector('.ctrls'), slBox = ctr.querySelector('.row2.sliders');
    /* 物体のボタンは左の上（大きな字）。らせんの間隔・半径のスライダーは右の列の上（現在の値の上）へ（2026-11-04 千葉さん） */
    var box = el('div', 'pesliders xsliders shapebox'); ctr.insertBefore(box, ctr.firstChild);
    var row = el('div', 'shaperow'); row.appendChild(el('span', 'mlab', '物体'));
    var sg = el('div', 'seg shapeseg'); sg.setAttribute('role', 'group'); sg.setAttribute('aria-label', 'X 線を当てる物体');
    s.shBtns = X2_SHAPES.map(function (q) {
      var b = el('button', 'b shapeb' + (q.k === 'E' ? ' dnaglow' : ''), q.label); b.type = 'button'; b.dataset.k = q.k;   /* ⑥ 二重らせんはいつも光らせて目立たせる */
      b.addEventListener('click', function () { s.shape = q.k; x2SyncBtns(s); s.changed('shape'); });
      sg.appendChild(b); return b;
    });
    row.appendChild(sg); box.appendChild(row); x2SyncBtns(s);
    s.R.innerHTML = ''; slBox.classList.add('x2rsl'); s.R.appendChild(slBox);
    s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
  },
  onDefaults: function (s) { x2SyncBtns(s); xChk(s, s.extra.dir, false); },
  onChanged: function () { return 'keepT'; },
  beforeStep: function (s, t0, t1) { s.P.rot += (t1 - t0) * 0.9; },
  tEnd: function () { return 1e9; },
  draw: function (s, ctx, W, H) { drawX2(s, ctx, W, H); },
  msg: function (s) {
    var m = {
      G: '均一な間隔で規則正しく並んだ点（結晶の中の原子の並び）に X 線を当てると、回折像も<b>規則正しく並んだ点</b>になる（ラウエ斑点）。並びの間隔が大きいほど、像の点の間隔はせまい。',
      A: '右上がりの平行な線の並びは、回折格子と同じはたらきをする。回折像の点は、<b>線に垂直な向き</b>（右下がり）に 1 列に並ぶ。',
      B: '左上がりの平行な線では、点の列も逆向き（右上がり）になる。',
      L: '直線上に 1 列に、均一な間隔で並んだ点では、回折像は点ではなく、列に垂直な向きにのびた<b>縞</b>（横の縞）になる。縞の間隔は、点の間隔が大きいほどせまい。',
      C: 'ジグザグは ③ と ④ を重ねたもの。2 本の点の列が交わって、<b>X 字</b>になる。',
      D: 'らせんを横から見た影は、ジグザグ（正弦波の形）に近い。だから、らせんからも X 字の像が生まれる。' + (s.playing ? '（らせんを回しても、写る像は変わらない）' : ''),
      E: 'DNA の二重らせん：X 字は「らせん」であること、横の縞の間隔はらせんの間隔 $P$、X の開き方はらせんの傾きを表す。上下のはしの強い点は、塩基対の間隔（$P/10$）からできる。'
    };
    return m[s.shape];
  },
  right: function (s, R) {
    var be = x2Beta(s) * 180 / Math.PI, sh = s.shape, st = function (k) { return sh === k ? ' on' : ''; };
    var v = sh === 'L' ? '<p class="eqr"><span class="eql">点の間隔（縦 1 列）</span>$\\dfrac{P}{2} = ' + (s.v.P / 2).toFixed(2) + '$ nm</p><p class="eqr sub">1 列の点 → 列に垂直な縞。列をたくさん並べる（①）と、縞が点に分かれる。</p>' : sh === 'G' ? '<p class="eqr"><span class="eql">点の並びの間隔</span>縦 $\dfrac{P}{2} = ' + (s.v.P / 2).toFixed(2) + '$ nm、横 $r = ' + s.v.r.toFixed(2) + '$ nm</p>' +
      '<p class="eqr sub">回折像の点の間隔は、並びの間隔に反比例する（縦に広い並び → 像の点は縦につまる）。</p>' : '<p class="eqr"><span class="eql">線（らせん）の傾き：縦軸からの角</span>$\\beta = ' + be.toFixed(1) + '^\\circ$　（$\\tan\\beta = ' + ('ABC'.indexOf(sh) >= 0 ? '\\dfrac{4r}{P}' : '\\dfrac{2\\pi r}{P}') + '$）</p>' +
      '<p class="eqr"><span class="eql">X 字の腕：横軸からの角</span>$\\beta = ' + be.toFixed(1) + '^\\circ$（線に垂直な向き）</p>' +
      '<p class="eqr sub">DNA は $P = 3.4$ nm、$r = 1.0$ nm、1 巻きに 10 段の塩基対（間隔 $0.34$ nm）。</p>';
    var pt = '<div class="ptbox"><span class="ptag">Point</span>' +
      '<p class="pt' + st('G') + '">均一な間隔で並んだ点 → 回折像も規則正しく並んだ点（ラウエ斑点）。' + (sh === 'G' ? '<em>いまはこちら</em>' : '') + '</p>' +
      '<p class="pt' + st('L') + '">直線に 1 列に並んだ点 → 列に垂直な縞。' + (sh === 'L' ? '<em>いまはこちら</em>' : '') + '</p>' +
      '<p class="pt' + st('A') + st('B') + '">平行な線の並び → 回折像の点は<b>線に垂直な向き</b>に並ぶ（回折格子と同じ）。' + ((sh === 'A' || sh === 'B') ? '<em>いまはこちら</em>' : '') + '</p>' +
      '<p class="pt' + (sh === 'C' ? ' on' : '') + '">ジグザグ ＝ 右上がり ＋ 左上がり → 2 本の点の列が交わって X 字。' + (sh === 'C' ? '<em>いまはこちら</em>' : '') + '</p>' +
      '<p class="pt' + ((sh === 'D' || sh === 'E') ? ' on' : '') + '">らせんの影はジグザグ（正弦波）の形 → X 字。らせんの間隔 $P$ が大きいほど、横の縞の間隔はせまい。' + ((sh === 'D' || sh === 'E') ? '<em>いまはこちら</em>' : '') + '</p></div>';
    var note = '<p class="qnote">1952 年、ロザリンド・フランクリンらは、結晶化した DNA に X 線を当てて X 字の回折像を写した。これが、DNA が二重らせん構造をとることを裏づけた。<br>回折像は、物体を小さな点（原子）の集まりと考え、各点で散乱された X 線を重ね合わせて計算した（強い所ほど黒い。まん中の素通りした X 線はさえぎっている）。<br>' +
      '二重らせんでは、2 本のらせんが 3/8 巻きずれているので、下から数えて 4 番目の横の縞が消える。これも、ワトソンとクリックが二重らせんの模型を組み立てる手がかりになった。</p>';
    xRight(s, R, v, pt, note);
  }
};
function x2SyncBtns(s) { (s.shBtns || []).forEach(function (b) { var on = b.dataset.k === s.shape; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
