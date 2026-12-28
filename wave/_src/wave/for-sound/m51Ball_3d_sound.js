/* 音のシミュレーションで使うために残した部品（2026-12-28。wave.html では使っていない。ビルドにも入らない）
   ⑤-1 にあった「3 次元（音）」：空間に広がる球面波のドップラー効果と衝撃波（円すい）。m51q・m5Crests・mkProj などは wave の src/77_m5.js・40_draw.js にある */
/* 3 次元：空間に広がる球面波を、波源を通る面で半分に切って見る（奥の半分だけ描く） */
function m51Ball(s, ctx, g) {
  var q = m51q(s), t = s.t, S = g.S * 1.25, pj = mkProj(s.cam.az, s.cam.el, S, g.cx, g.cy + 10), P = function (x, y, z) { return pj.p([x, y, z]); }, cs = m5Crests(t, q.x0, q.vS, 8), i;
  ctx.fillStyle = '#eef4fa'; ctx.fillRect(0, 0, g.W, g.h);
  var ln = function (f, n, col, w) { var a = []; for (var i = 0; i <= n; i++) a.push(f(i / n)); polyLine(ctx, a, col, w); }, pt = function (c, al, be) { return P(c.x + c.r * Math.cos(al), c.r * Math.sin(al) * Math.sin(be), c.r * Math.sin(al) * Math.cos(be)); };
  cs.slice().reverse().forEach(function (c) {
    if (c.r < 0.05) return; var al = clamp(1.3 - c.r / 8, 0.25, 1); ctx.save(); ctx.globalAlpha = al * 0.75; [0.25, 0.5, 0.75].forEach(function (b) { ln(function (u) { return pt(c, u * Math.PI, b * Math.PI); }, 28, '#3f86c8', 1); }); [0.25, 0.5, 0.75].forEach(function (a) { ln(function (u) { return pt(c, a * Math.PI, u * Math.PI); }, 20, '#3f86c8', 1); });
    ctx.globalAlpha = al * 0.13; ctx.fillStyle = '#1663b5'; ctx.beginPath(); for (i = 0; i <= 60; i++) { var p = pt(c, i / 60 * TAU, 0); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); } ctx.fill(); ctx.globalAlpha = al; ln(function (u) { return pt(c, u * TAU, 0); }, 72, '#1663b5', 2.4); ctx.restore();      /* 切り口の円 */
  });
  var xs = q.x0 + q.vS * t, a = P(-9, 0, 0), b = P(9, 0, 0); axisArrow(ctx, a.x, a.y, b.x, b.y, '#14171c');
  if (q.k > 1 && t > 0) { var th = Math.asin(1 / q.k), L = Math.min(q.vS * t * Math.cos(th), 14), rr = L * Math.sin(th), xr = xs - L * Math.cos(th), o = P(xs, 0, 0); for (i = 0; i <= 8; i++) { var e = P(xr, rr * Math.sin(i / 8 * Math.PI), rr * Math.cos(i / 8 * Math.PI)); ctx.save(); ctx.globalAlpha = i % 8 ? 0.6 : 1; polyLine(ctx, [o, e], '#d69a00', i % 8 ? 1.4 : 3.6); ctx.restore(); } ln(function (u) { return P(xr, rr * Math.sin(u * Math.PI), rr * Math.cos(u * Math.PI)); }, 24, '#d69a00', 2); }
  var o1 = P(xs, 0, 0); srcDot(ctx, o1.x, o1.y); m2Pill(ctx, '音源', o1.x, o1.y + 22, 12, '#14171c'); m5Vel(ctx, o1.x, o1.y - 20, q.vS * Math.cos(s.cam.az * RAD), 'S', '#d1352b');
  m2Pill(ctx, '空間に広がる波を、半分に切って見た図', g.W / 2, 16, g.W < 420 ? 10.5 : 12.5, '#14171c'); m2DragTag(ctx, g.W, g.h - 13); if (!t && !s.playing) m2Pill(ctx, '▶ スタートで波が広がる', g.W / 2, g.h - (g.W < 480 ? 36 : 16), g.W < 420 ? 10.5 : 13, '#a8560a');
}
