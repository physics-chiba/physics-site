/* =========================================================================
   40_ebar.js：エネルギーの縦バー。mechanical-energy の 45_defs.js の energyBar を写したもの
   （K を下、U を上に積む。てっぺんが E。失われた分は、はじめの E まで薄い灰色）。色・線の形は変えない。
   ========================================================================= */
function fade(hex,a){ var n=parseInt(hex.slice(1),16); return "rgba("+(n>>16)+","+((n>>8)&255)+","+(n&255)+","+a+")"; }
function energyBar(ctx, x, yTop, yBot, w, m, hi, E0) {
  function Yv(e) { return yBot - e / hi * (yBot - yTop); }
  var yE = Yv(m.E);
  ctx.save();
  ctx.strokeStyle = '#c9d2da'; ctx.lineWidth = 1; ctx.strokeRect(x, yTop, w, yBot - yTop);
  if (E0 !== undefined && E0 - m.E > 1e-3) {
    var yE0 = Yv(E0);
    ctx.fillStyle = fade(COL.areaNeg, 0.30); ctx.fillRect(x, yE0, w, yE - yE0);
    ctx.strokeStyle = fade(COL.areaNeg, 0.8); ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(x, yE0); ctx.lineTo(x + w, yE0); ctx.stroke(); ctx.setLineDash([]);
  }
  var up = yBot, mids = [];
  [ { e: m.K, col: COL.eK, a: 0.60, nm: ['K', ''], kc: '#14663d' },
    { e: m.Kr || 0, col: COL.eK, a: 0.25, nm: ['K', '棒'], kc: '#14663d', dash: true },   /* モード 2 の棒の運動エネルギー（同じ緑・点線） */
    { e: m.Ug, col: COL.eU, a: 0.45, nm: ['U', 'g'], kc: COL.eU },
    { e: m.Us, col: COL.eU, a: 0.22, nm: ['U', 'k'], kc: COL.eU, dash: true } ].forEach(function (g) {
    if (!(g.e > 1e-9)) return;
    var ph = yBot - Yv(g.e), yb = up - ph;
    if (ph >= 0.6) {
      ctx.fillStyle = fade(g.col, g.a); ctx.fillRect(x, yb, w, ph);
      ctx.strokeStyle = g.col; ctx.lineWidth = 1.3; if (g.dash) ctx.setLineDash([3, 2]);
      ctx.strokeRect(x, yb, w, ph); ctx.setLineDash([]);
    }
    if (ph > 15) mids.push({ y: (up + yb) / 2, g: g });
    up = yb;
  });
  ctx.strokeStyle = COL.eE; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 4, yE); ctx.lineTo(x + w + 4, yE); ctx.stroke();
  function sym(b, sub, cx, y, col, sz, al) {
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = col;
    ctx.font = 'italic ' + sz + 'px ' + MATHF; var wb = ctx.measureText(b).width;
    ctx.font = Math.round(sz * 0.72) + 'px ' + SERIF + ',' + FONT; var ws = sub ? ctx.measureText(sub).width : 0;
    var X = al === 'left' ? cx : cx - (wb + ws) / 2;
    ctx.font = 'italic ' + sz + 'px ' + MATHF; ctx.fillText(b, X, y);
    if (sub) { ctx.font = Math.round(sz * 0.72) + 'px ' + SERIF + ',' + FONT; ctx.fillText(sub, X + wb, y + sz * 0.26); }
  }
  mids.forEach(function (q) { sym(q.g.nm[0], q.g.nm[1], x + w / 2, q.y, q.g.kc, 15); });
  sym('E', '', x + w + 7, yE, COL.eE, 15, 'left');
  ctx.font = '600 10.5px ' + FONT; ctx.textAlign = 'center'; ctx.fillStyle = COL.sub;
  ctx.fillText('エネルギー', x + w / 2, yBot + 13);
  ctx.restore();
}
