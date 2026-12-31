/* =========================================================================
   58_xcommon.js … モード ②X 線（2-1〜2-3）に共通の部品（2026-11-04）
   ・スライダーを ▶ スタートの上に 2 列で並べる（光電効果の peArrange と同じ見た目）
   ・波（正弦波の線）を線分にそって描く
   ========================================================================= */
'use strict';
var XRAY_COL = '#6b3fc2';                  /* X 線の色（目に見えないので、光の色ではなく紫で描く） */
var XPLANE_COL = ['#1663b5', '#1c8a4a', '#e07b18', '#b0367f', '#5a6b7c', '#7b3fd4'];   /* 面ごとの色（2-1） */

/* スライダーを ▶ スタートの上へ。keys の順に 2 列（せまいときは 1 列）。「すべて最初の設定に戻す」とチェックは ▶ スタートの行へ */
function xArrange(s, keys) {
  var ctr = s.L.querySelector('.ctrls'), sl = ctr.querySelector('.row2.sliders');
  ctr.insertBefore(sl, ctr.firstChild);
  sl.classList.add('pesliders', 'xsliders');
  var grid = el('div', 'xgrid'); s.varbox.innerHTML = ''; s.varbox.classList.remove('cols2'); s.varbox.appendChild(grid);
  keys.forEach(function (k) { if (s.sl[k]) { grid.appendChild(s.sl[k].row); if (s.sl[k].mk) s.sl[k].row.classList.add('hasmk'); } });   /* hasmk：目印の字（線の下）のぶん、下をあける */
  var btns = ctr.querySelector('.playbar .btns'), r1b = s.row1b;
  s.bDef.classList.add('gapL'); btns.appendChild(s.bDef);
  if (r1b) { [].slice.call(r1b.querySelectorAll(':scope > button')).forEach(function (b) { if (b !== s.bDef) btns.appendChild(b); }); r1b.hidden = true; }
  s.btnRow = btns; s.xgrid = grid;
  return grid;
}
/* チェックのボタン（押すと ON／OFF） */
function xChk(s, b, on) { b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }

/* 線分 (x0,y0)→(x1,y1) にそって正弦波を描く。lamPx：波長〔px〕、ph0：始点での位相〔rad〕、amp：ふれ〔px〕 */
function waveLine(ctx, x0, y0, x1, y1, lamPx, ph0, amp, col, lw, alpha) {
  var L = Math.hypot(x1 - x0, y1 - y0); if (L < 1) return;
  var ux = (x1 - x0) / L, uy = (y1 - y0) / L, px = -uy, py = ux, n = Math.max(8, Math.ceil(L / 2.5));
  ctx.save(); ctx.globalAlpha = alpha === undefined ? 1 : alpha; ctx.strokeStyle = col; ctx.lineWidth = lw || 1.8; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  for (var i = 0; i <= n; i++) {
    var sx = L * i / n, w = amp * Math.sin(ph0 + TAU * sx / lamPx);
    var X = x0 + ux * sx + px * w, Y = y0 + uy * sx + py * w;
    i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
  }
  ctx.stroke(); ctx.restore();
}
/* 矢じりだけ（線の先 (x, y)、向き (ux, uy)） */
function headAt(ctx, x, y, ux, uy, col, sz) {
  sz = sz || 8; var wa = sz * 0.55;
  ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x - ux * sz - uy * wa, y - uy * sz + ux * wa); ctx.lineTo(x - ux * sz + uy * wa, y - uy * sz - ux * wa); ctx.closePath(); ctx.fill(); ctx.restore();
}
/* 数値を a×10ⁿ の TeX に */
function xSci(x, dg) {
  if (!isFinite(x) || x === 0) return '0';
  var e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e);
  if (Math.abs(+m.toFixed(dg)) >= 10) { m /= 10; e += 1; }
  return m.toFixed(dg) + '\\times10^{' + e + '}';
}
function xDeg(x) { return x * Math.PI / 180; }
/* 横ならびにするか（横置きのスマホ：高さが低いときは幅 420 からでも横ならびにして 1 画面に入れる） */
function xWide(W, th) { return W >= th || (W >= 420 && innerHeight < 560); }
/* 解説の箱（光電効果と同じ見た目）。inner は「現在の値」の中身、point は Point の箱 */
function xRight(s, R, valuesHTML, pointHTML, noteHTML) {
  R.innerHTML = mathify('<div class="qcard pex">' + peValuesBox(s, valuesHTML) + (pointHTML || '') + (noteHTML || '') + '</div>');
  peBindValues(s, R);
}
