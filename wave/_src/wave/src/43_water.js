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
var _wcv = null, _wimg = null;
function waterField(ctx, X, Y, w, h, f, opt) {
  opt = opt || {};
  var st = opt.step || 2, nx = Math.max(2, Math.round(w / st)), ny = Math.max(2, Math.round(h / st)), amp = opt.amp || 1;
  if (!_wcv) _wcv = document.createElement('canvas');
  if (_wcv.width !== nx || _wcv.height !== ny || !_wimg) { _wcv.width = nx; _wcv.height = ny; _wimg = _wcv.getContext('2d').createImageData(nx, ny); }
  var d = _wimg.data, c = opt.dark ? WATER_COL.dark : WATER_COL.light, a = c[0], b = c[1], k = 0, sx = w / nx, sy = h / ny;
  for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
    var u = clamp(f((i + 0.5) * sx, (j + 0.5) * sy) / amp, -1, 1) * 0.5 + 0.5;
    d[k++] = a[0] + (b[0] - a[0]) * u; d[k++] = a[1] + (b[1] - a[1]) * u; d[k++] = a[2] + (b[2] - a[2]) * u; d[k++] = 255;
  }
  _wcv.getContext('2d').putImageData(_wimg, 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(_wcv, X, Y, w, h); ctx.restore();
}
