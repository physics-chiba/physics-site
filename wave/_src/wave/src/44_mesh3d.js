/* ===== 44_mesh3d.js ===== */
/* =========================================================================
   44_mesh3d.js … 立体で見る図（正射影の網の目。面は塗らない）
   ・meshSurf(ctx, pj, o)：高さ o.f(a, b)（−1〜1 くらい）を網の目で描く。a：0〜o.nx、b：0〜o.ny の番号ではなく本当の座標
   ・線は高さで色を変える。色を 14 段にまとめて一度に描く（重くしない）
   ・attachCam(cv, cam, redraw)：ドラッグで視点を回す（よこ＝回りこみ、たて＝見下ろす角 0〜88°）
   ========================================================================= */
'use strict';
var MESH_N = 14;
/* o：{ x0, x1, y0, y1, nx, ny, f(x, y) → 高さ, amp, P(x, y, z) → {x, y}, alpha, w } */
function meshSurf(ctx, o) {
  var nx = o.nx, ny = o.ny, pt = [], i, j, amp = o.amp || 1, bins = [];
  for (j = 0; j <= ny; j++) { var row = []; for (i = 0; i <= nx; i++) { var x = o.x0 + (o.x1 - o.x0) * i / nx, y = o.y0 + (o.y1 - o.y0) * j / ny, z = o.f(x, y), p = o.P(x, y, z); row.push([p.x, p.y, z / amp]); } pt.push(row); }
  for (i = 0; i < MESH_N; i++) bins.push([]);
  var add = function (a, b) { bins[clamp(Math.floor(((a[2] + b[2]) / 2 * 0.5 + 0.5) * MESH_N), 0, MESH_N - 1)].push(a, b); };
  for (j = 0; j <= ny; j++) for (i = 0; i < nx; i++) add(pt[j][i], pt[j][i + 1]);
  for (i = 0; i <= nx; i++) for (j = 0; j < ny; j++) add(pt[j][i], pt[j + 1][i]);
  ctx.save(); ctx.lineWidth = o.w || 0.8; ctx.globalAlpha = o.alpha === undefined ? 0.85 : o.alpha;
  bins.forEach(function (b, k) {
    if (!b.length) return;
    var c = waterRGB(((k + 0.5) / MESH_N * 2 - 1) * 0.8 - 0.25, false);
    ctx.strokeStyle = 'rgb(' + c.map(Math.round).join(',') + ')'; ctx.beginPath();
    for (var m = 0; m < b.length; m += 2) { if (!m || b[m] !== b[m - 1]) ctx.moveTo(b[m][0], b[m][1]); ctx.lineTo(b[m + 1][0], b[m + 1][1]); }      /* つながる線は 1 本にまとめる */
    ctx.stroke();
  });
  ctx.restore();
}
/* 折れ線（投影ずみの点の配列） */
function polyLine(ctx, pts, col, w, dash) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w || 2; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.stroke(); ctx.restore();
}
function attachCam(cv, cam, redraw, lo) {      /* lo：見下ろす角の下限（省けば 0） */
  var last = null;
  cv.classList.add('cam3d'); cv.style.cursor = 'grab';
  cv.addEventListener('pointerdown', function (ev) { last = { x: ev.clientX, y: ev.clientY }; cv.setPointerCapture(ev.pointerId); cv.style.cursor = 'grabbing'; ev.preventDefault(); });
  cv.addEventListener('pointermove', function (ev) {
    if (!last) return;
    var dx = ev.clientX - last.x, dy = ev.clientY - last.y; last = { x: ev.clientX, y: ev.clientY };
    cam.az = (cam.az - dx * 0.32 + 540) % 360 - 180;
    cam.el = clamp(cam.el - dy * 0.26, lo || 0, 88);
    redraw(); ev.preventDefault();
  });
  var end = function () { last = null; cv.style.cursor = 'grab'; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
}
