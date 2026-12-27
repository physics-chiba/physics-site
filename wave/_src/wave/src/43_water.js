/* ===== 43_water.js ===== */
/* =========================================================================
   43_water.js … 水面を上から見た濃淡（山＝明るい、谷＝暗い）
   ・waterField(ctx, X, Y, w, h, f, opt)：f(px, py) → 変位。opt.amp で割って −1〜1 にする
   ・2 px ごとに計算してなめらかに拡大する（重くしない）。計算は本当の変位だけから
   ========================================================================= */
'use strict';
var WATER_COL = { light: [[22, 82, 150], [226, 244, 255]], dark: [[8, 34, 74], [150, 210, 255]] };
function waterRGB(u, dark) {
  var c = dark ? WATER_COL.dark : WATER_COL.light, k = clamp(u, -1, 1) * 0.5 + 0.5;
  return [c[0][0] + (c[1][0] - c[0][0]) * k, c[0][1] + (c[1][1] - c[0][1]) * k, c[0][2] + (c[1][2] - c[0][2]) * k];
}
/* 色の表（−1〜1 を 512 段）。1 画素ずつ色を計算せず、表を引くだけにして軽くする（2026-12-27）。tone：弱い波を見やすくする指数（色だけ） */
var _wlut = {};
function waterLUT(dark, tone) {
  var key = (dark ? 'd' : 'l') + (tone || 1); if (_wlut[key]) return _wlut[key];
  var L = new Uint32Array(513); for (var i = 0; i <= 512; i++) { var u = i / 256 - 1; if (tone && tone !== 1) u = (u < 0 ? -1 : 1) * Math.pow(Math.abs(u), tone); var c = waterRGB(u, dark); L[i] = (255 << 24) | (Math.floor(c[2]) << 16) | (Math.floor(c[1]) << 8) | Math.floor(c[0]); }
  return _wlut[key] = L;
}
var _wcv = null, _wctx = null, _wimg = null, _wd = null;
function waterBuf(nx, ny) {
  if (!_wcv) { _wcv = document.createElement('canvas'); _wctx = _wcv.getContext('2d'); }
  if (_wcv.width !== nx || _wcv.height !== ny || !_wimg) { _wcv.width = nx; _wcv.height = ny; _wimg = _wctx.createImageData(nx, ny); _wd = new Uint32Array(_wimg.data.buffer); }
  return _wd;
}
function waterPut(ctx, X, Y, w, h) { _wctx.putImageData(_wimg, 0, 0); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low'; ctx.drawImage(_wcv, X, Y, w, h); ctx.restore(); }      /* 拡大は 'low'（となりとの平均）で十分なめらか。'high' は重い */
function waterField(ctx, X, Y, w, h, f, opt) {
  opt = opt || {};
  var st = opt.step || 2, nx = Math.max(2, Math.round(w / st)), ny = Math.max(2, Math.round(h / st)), k = 256 / (opt.amp || 1), d = waterBuf(nx, ny), L = waterLUT(opt.dark), n = 0, sx = w / nx, sy = h / ny;
  for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) { var v = f((i + 0.5) * sx, (j + 0.5) * sy) * k + 256.5; d[n++] = L[v < 0 ? 0 : v > 512 ? 512 : v | 0]; }
  waterPut(ctx, X, Y, w, h);
}
/* u = sw·C − cw·S（場所ごとの C・S は覚えてある）をそのまま塗る。いちばん軽い形 */
function waterCS(ctx, w, h, nx, ny, C, S, sw, cw, amp, tone) {
  var d = waterBuf(nx, ny), L = waterLUT(false, tone), N = nx * ny, a = sw * 256 / amp, b = cw * 256 / amp; for (var n = 0; n < N; n++) { var v = a * C[n] - b * S[n] + 256.5; d[n] = L[v < 0 ? 0 : v > 512 ? 512 : v | 0]; }
  waterPut(ctx, 0, 0, w, h);
}
/* 波源からの距離だけで決まる波（円い波）：距離の番号を覚えて、毎コマは距離ごとの色の表だけを作る。R〔px〕：いちばん遠い距離 */
var _wrad = {};
function waterRadial(ctx, X, Y, w, h, cx, cy, f) {
  var nx = Math.max(2, Math.round(w / 2)), ny = Math.max(2, Math.round(h / 2)), key = [nx, ny, w, h, cx, cy].join(), Q = _wrad.key === key ? _wrad : null, n = 0, i;
  if (!Q) { Q = _wrad = { key: key, I: new Uint16Array(nx * ny), m: 0 }; for (var b = 0; b < ny; b++) for (var a = 0; a < nx; a++, n++) { var r = Math.round(Math.hypot((a + 0.5) * w / nx - cx, (b + 0.5) * h / ny - cy) * 2); Q.I[n] = r; if (r > Q.m) Q.m = r; } }
  var d = waterBuf(nx, ny), L = waterLUT(), T = new Uint32Array(Q.m + 1); for (i = 0; i <= Q.m; i++) T[i] = L[Math.round(clamp(f(i / 2), -1, 1) * 256 + 256)];
  for (n = 0; n < d.length; n++) d[n] = T[Q.I[n]];
  waterPut(ctx, X, Y, w, h);
}
