/* ===== 72_m3b.js ===== */
/* =========================================================================
   72_m3b.js … ③-2 波の速さが変わる境界（壁や深さが違う場所など）（2026-12-28 千葉さん）
   ・「波の基礎」①-4 の水面波がもと。水槽が途中から浅くなる。上：横から見た図（1 次元）、下：上から見た図（2 次元）。横の位置は 2 つの図で同じ
   ・浅い水の波の速さ v = √(gh)。f = 1.0 Hz、水槽の長さ 3.0 m、まん中（1.5 m）が境界。長さは cm
   ・変位 u = sin 2πf(t − τ(x))、τ(x)：左はしの波源から x まで進むのにかかる時間。反射波は描かない
   ========================================================================= */
'use strict';
var M3B = { f: 1, g: 980, L: 300, xb: 150, h1: 4, tEnd: 10, c1: '#1663b5', c2: '#c0392b' };
function m3bQ(s) { var v1 = Math.sqrt(M3B.g * M3B.h1), v2 = Math.sqrt(M3B.g * s.v.h); return { h2: s.v.h, v1: v1, v2: v2, l1: v1 / M3B.f, l2: v2 / M3B.f }; }
function m3bTau(q, x) { return x < M3B.xb ? x / q.v1 : M3B.xb / q.v1 + (x - M3B.xb) / q.v2; }
function m3bU(q, x, t) { var p = t - m3bTau(q, x); return p < 0 ? 0 : Math.sin(TAU * M3B.f * p); }
/* 山の位置 */
function m3bCrests(q, t) { var o = [], tb = M3B.xb / q.v1; for (var te = 0.25 / M3B.f; te <= t + 1e-9; te += 1 / M3B.f) { var d = t - te, x = d < tb ? d * q.v1 : M3B.xb + (d - tb) * q.v2; if (x <= M3B.L) o.push(x); } return o.sort(function (a, b) { return a - b; }); }
function m3bGeo(W) { var sm = W < 480, lo = window.innerHeight < 560, m = sm ? 8 : 14, D = sm ? 72 : 96, top = sm ? 84 : 92, h1 = top + D + 26, h2 = lo ? 90 : sm ? 118 : 168; return { W: W, sm: sm, x0: m + (sm ? 10 : 16), x1: W - m, ys: top, D: D, dc: D / M3B.h1, h1: h1, gap: 34, y2: h1 + 34, h2: h2, H: h1 + 34 + h2 }; }
DEFS.m3sB = {
  id: 'm3sB', mode: 'mode3', num: 2,
  title: '波の速さが変わる境界（壁や深さが違う場所など）', short: '波の速さが変わる境界',
  desc: '水面の波は、深いほど速い。この水槽は、途中から浅くなっている。<span class="todo">スタートを押し、境界を過ぎた波の速さ（矢印の長さ）と波長がどう変わるか見よう。</span>',
  noReal: true, strobe: false, baseRate: 1,
  vars: [{ k: 'h', label: '浅い所の深さ', aria: '浅い所の深さ', min: 1, max: 4, step: 1, tu: 'cm', def: 1, fmt: function (x) { return x + ' cm' + (x === 4 ? '（同じ深さ）' : ''); } }],
  init: function () { },
  onChanged: function () { return 'keepT'; },
  tEnd: function () { return M3B.tEnd; },
  tFmt: function (t) { return fmt(t, 1) + ' s'; },
  height: function (s, w) { return m3bGeo(w).H; },
  afterBuild: function (s) { s.L.closest('.sec').classList.add('m3sec'); defAtEnd(s); slowNote(s, '※ 深さと波の高さは拡大して描いている。本当は反射波も存在するが、上の図では描いていない。'); },
  draw: function (s, ctx, W, H) { drawM3B(s, ctx, W, H); },
  right: function (s, R) {
    var q = m3bQ(s), n = function (x) { return Math.round(x); }, same = q.h2 === M3B.h1;
    R.innerHTML = mathify('<div class="qcard"><p class="qt">水面波の速さ</p><div class="qeq key">$$v=\\sqrt{gh}$$</div><p>$g$ は重力加速度、$h$ は深さ。浅くなると波は遅くなる。振動数 $f$ は変わらないので、$v=f\\lambda$ から、波長も短くなる。</p>' +
      '<table class="reltab m3t"><thead><tr><th>この図</th><th>深い所</th><th>浅い所</th></tr></thead><tbody><tr><th>深さ</th><td>$4$ cm</td><td>$' + q.h2 + '$ cm</td></tr><tr><th>速さ</th><td>$' + n(q.v1) + '$ cm/s</td><td>$' + n(q.v2) + '$ cm/s</td></tr><tr><th>波長</th><td>$' + n(q.l1) + '$ cm</td><td>$' + n(q.l2) + '$ cm</td></tr><tr><th>振動数</th><td>$1.0$ Hz</td><td>$1.0$ Hz</td></tr></tbody></table>' + (same ? '<p>深さが同じなので、ここは境界にならない。</p>' : '') + '</div>' +
      '<div class="qcard"><p class="qt">屈折の法則<span class="qsub">（<a class="xlink" href="#3-4">③-4</a> で学ぶ）</span></p><div class="qeq key">$$\\frac{\\sin\\theta_1}{\\sin\\theta_2}=\\frac{v_1}{v_2}=\\frac{\\lambda_1}{\\lambda_2}$$</div><p>この図では、波が境界に垂直に入るので $\\theta_1=\\theta_2=0\\degree$。波は曲がらず、まっすぐ<b>透過</b>する。</p></div>' +
      '<div class="qcard kw3card"><p class="qt">速さが変わる境界で起こること</p><p>このように波の速さが変わる境界で、次の 3 つの現象（反射・透過or屈折）が起こる。透過と屈折は、どちらか一方だけが起こる。</p><ul class="kw3list"><li><a href="#3-3"><b>反射</b><span>境界ではね返って進む</span></a></li><li><a href="#3-4"><b>透過</b><span>境界を通りぬけて進む</span></a></li><li><a href="#3-4"><b>屈折</b><span>境界で折れ曲がって進む</span></a></li></ul><p>壁は、波がその先に進めない境界である。壁では、波はすべて反射する。</p></div>');
  }
};
/* 波長の寸法線：再生中は動かさない。止めているときは、近くの山と山の間に合わせる */
function m3bDims(s, q, cs, X, put) {
  [[M3B.xb * 0.62, q.l1, 0, M3B.xb, '1'], [M3B.xb + (M3B.L - M3B.xb) * 0.5, q.l2, M3B.xb, M3B.L, '2']].forEach(function (d) {
    var a = d[0] - d[1] / 2, b = d[0] + d[1] / 2, best = 1e9, i; if (s.t < m3bTau(q, b) + 0.25 / M3B.f) return; if (!s.playing) { for (i = 0; i + 1 < cs.length; i++) { var u = cs[i], v = cs[i + 1], m = Math.abs((u + v) / 2 - d[0]); if (u >= d[2] - 1e-6 && v <= d[3] + 1e-6 && m < best) { best = m; a = u; b = v; } } }
    put(X(a), X(b), d[4]);
  });
}
function drawM3B(s, ctx, W, H) {
  var g = m3bGeo(W), q = m3bQ(s), t = s.t, k = (g.x1 - g.x0) / M3B.L, X = function (x) { return g.x0 + x * k; }, xb = X(M3B.xb), A = Math.min(g.sm ? 9 : 12, q.h2 * g.dc * 0.55), yb = g.ys + g.D, y2 = g.ys + q.h2 * g.dc, u0 = m3bU(q, 0, t), cs = m3bCrests(q, t), sz = g.sm ? 11.5 : 14, i, same = q.h2 === M3B.h1, vk = (g.sm ? 78 : 150) / q.v1;
  ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, W, H);
  /* 横から見た図：水、底 */
  ctx.save(); var gr = ctx.createLinearGradient(0, g.ys, 0, yb); gr.addColorStop(0, '#8fc6ee'); gr.addColorStop(1, '#4d93cf'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(X(0) - 7, yb); ctx.lineTo(X(0) - 7, g.ys - A * u0); for (i = 0; i <= 300; i++) ctx.lineTo(X(i), g.ys - A * m3bU(q, i, t)); ctx.lineTo(X(M3B.L), y2); ctx.lineTo(xb, y2); ctx.lineTo(xb, yb); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d3b98c'; ctx.beginPath(); ctx.moveTo(X(0) - 8, yb); ctx.lineTo(xb, yb); ctx.lineTo(xb, y2); ctx.lineTo(X(M3B.L) + 6, y2); ctx.lineTo(X(M3B.L) + 6, g.h1 - 8); ctx.lineTo(X(0) - 8, g.h1 - 8); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#8b6a43'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(X(0) - 8, yb); ctx.lineTo(xb, yb); ctx.lineTo(xb, y2); ctx.lineTo(X(M3B.L) + 6, y2); ctx.stroke();
  ctx.strokeStyle = '#7d8794'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(0) - 8, g.ys - 26); ctx.lineTo(X(0) - 8, yb); ctx.stroke(); ctx.restore();
  dotted(ctx, X(0), g.ys, X(M3B.L), g.ys, 'rgba(20,23,28,.4)', [5, 4]);
  plotF(ctx, function (u) { return m3bU(q, (u - g.x0) / k, t); }, X(0), X(M3B.L), function (v) { return g.ys - A * v; }, '#0f4c8a', 2.8);
  /* 波源の棒 */
  ctx.save(); ctx.fillStyle = '#14171c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(X(0) - 5, g.ys - A * u0 - 30, 10, 36, 4); ctx.stroke(); ctx.fill(); ctx.restore();
  m2Pill(ctx, '波源', X(0) + (g.sm ? 24 : 30), g.ys - 25, g.sm ? 10.5 : 12, '#14171c');
  /* 深さ */
  var dep = function (x, y, h) { dimV(ctx, x, g.ys + 2, y - 2, '#14171c', '', 1); m2Pill(ctx, '深さ ' + h + ' cm', x + (g.sm ? 38 : 46), Math.max((g.ys + y) / 2, g.ys + 14), g.sm ? 10.5 : 12.5, '#14171c'); }; dep(X(M3B.xb * 0.42), yb, M3B.h1); dep(X(M3B.xb + 50), y2, q.h2);
  /* 速さの矢印（長さは速さに比例）と名前 */
  var spd = function (y, xm, v, n, col, nm) { var L = v * vk; label(ctx, nm, xm, y - 14, { size: sz, bold: true, color: col }); m2Go(ctx, xm - L / 2, y + 6, xm + L / 2, y + 6, col); var tx = Math.round(v) + ' cm/s'; label(ctx, tx, xm + (g.sm ? 9 : 12), y + 26, { size: g.sm ? 11 : 13, bold: true, color: col }); sym(ctx, 'v', xm - (g.sm ? 28 : 34), y + 25, { size: g.sm ? 14 : 17, sub: n, color: col }); };
  var c1 = X(M3B.xb / 2), c2 = X((M3B.xb + M3B.L) / 2); spd(20, c1 + (g.sm ? 6 : 0), q.v1, '1', M3B.c1, '深い：速い'); spd(20, c2, q.v2, '2', same ? M3B.c1 : M3B.c2, same ? '同じ深さ：同じ速さ' : '浅い：遅い');
  /* 上から見た図 */
  var nx = Math.round((g.x1 - g.x0) / 2), ny = 4, N = nx * ny; if (!s._u || s._u.length !== N) s._u = new Float32Array(N); for (i = 0; i < nx; i++) { var v = m3bU(q, (i + 0.5) / nx * M3B.L, t); for (var j = 0; j < ny; j++) s._u[j * nx + i] = v; }
  label(ctx, '横から見た図（1 次元）', X(M3B.xb / 2), g.h1 - 17, { size: g.sm ? 11 : 13, bold: true, color: '#5d4425' }); label(ctx, '上から見た図（2 次元）', W / 2, g.y2 - 15, { size: sz, bold: true });
  ctx.save(); ctx.translate(g.x0, g.y2); ctx.beginPath(); ctx.roundRect(-4, 0, g.x1 - g.x0 + 4, g.h2 - 2, 10); ctx.clip(); waterCS(ctx, g.x1 - g.x0, g.h2, nx, ny, s._u, s._u, 1, 0, 1.15); ctx.restore();
  if (!same) { ctx.fillStyle = 'rgba(20,23,28,.16)'; ctx.fillRect(xb, g.y2, g.x1 - xb, g.h2 - 2); }
  ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.beginPath(); cs.forEach(function (x) { ctx.moveTo(X(x), g.y2 + 1); ctx.lineTo(X(x), g.y2 + g.h2 - 3); }); ctx.stroke(); ctx.restore();
  var bw = 7.5 + 4 * u0, ba = { x: X(0) + 3, y: g.y2 + 10 }, bb = { x: X(0) + 3, y: g.y2 + g.h2 - 12 }; polyLine(ctx, [ba, bb], '#fff', bw + 3.5); polyLine(ctx, [ba, bb], '#14171c', bw); m2Pill(ctx, '波源', X(0) + (g.sm ? 28 : 34), g.y2 + g.h2 - 18, g.sm ? 10.5 : 12, '#14171c');
  [[c1 + (g.sm ? 6 : 0), q.v1, M3B.c1, '1'], [c2, q.v2, same ? M3B.c1 : M3B.c2, '2']].forEach(function (a) { var L = a[1] * vk, y = g.y2 + g.h2 * 0.42; polyLine(ctx, [{ x: a[0] - L / 2, y: y }, { x: a[0] + L / 2 - 12, y: y }], 'rgba(255,255,255,.9)', 17); m2Go(ctx, a[0] - L / 2, y, a[0] + L / 2, y, a[2]); m2Tag(ctx, 'v', a[3], a[0], y + 24, W, H); });
  /* 境界（2 つの図を通す） */
  if (!same) { polyLine(ctx, [{ x: xb, y: g.ys - 30 }, { x: xb, y: y2 }], '#14171c', 1.8, [6, 4]); polyLine(ctx, [{ x: xb, y: g.y2 }, { x: xb, y: g.y2 + g.h2 - 2 }], '#fff', 4); polyLine(ctx, [{ x: xb, y: g.y2 }, { x: xb, y: g.y2 + g.h2 - 2 }], '#14171c', 2.2); m2Pill(ctx, '境界', xb, g.ys - 38, g.sm ? 11 : 12.5, '#14171c'); m2Pill(ctx, '透過 →', xb + (g.sm ? 34 : 44), g.y2 + g.h2 - 18, g.sm ? 13 : 17, '#c0392b'); }
  /* 波長（横から見た図の、水面のすぐ上） */
  m3bDims(s, q, cs, X, function (a, b, n) { var y = g.ys - A - 9; dimH(ctx, a, b, y, '#14171c', '', { ticks: false }); m2Tag(ctx, 'λ', n, (a + b) / 2, y + 1, W, H); });
}
