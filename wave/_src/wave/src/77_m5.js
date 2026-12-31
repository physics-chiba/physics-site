/* ===== 77_m5.js ===== */
/* =========================================================================
   77_m5.js … 章 ⑤ ドップラー効果　⑤-1 波源が動く／⑤-2 観測者が動く／⑤-3 両方動く
   ・水面の波：f = 10 Hz、波の速さ V = 20 cm/s（止まった波源なら λ = 2.0 cm）。長さは cm
   ・場所 (x, y)、時刻 t の変位 u = sin 2πft′。t′：そこに今着いた波が波源を出た時刻。|r − r_S(t′)| = V(t − t′) を解いて出す（近似なし。波の減衰は考えない）
   ・山の波面：山を出した時刻 t′n = (n + 1/4)/f の波源の位置を中心とする、半径 V(t − t′n) の円
   ========================================================================= */
'use strict';
var M5 = { f: 10, V: 20, L: 20, x0: -6.5 };       /* L：図の横はば */
var M5C = { cone: '#ffd21f', front: '#c0392b', back: '#1663b5' };
/* 波源から見た位置 D = (dx, dy) に今着いている波の、出てからの時間 τ。波より速い波源では 2 つある（円すいの外は 0 個） */
function m5Tau(dx, dy, vS, o) {
  var V = M5.V, d2 = dx * dx + dy * dy, a = V * V - vS * vS, b = dx * vS, q; o.n = 0;
  if (Math.abs(a) < 1e-6) { if (b < -1e-9) { o.a = -d2 / (2 * b); o.n = 1; } return; }
  q = b * b + a * d2; if (q < 0) return; q = Math.sqrt(q);
  if (a > 0) { o.a = (b + q) / a; o.n = 1; } else if (b < 0) { o.a = (b + q) / a; o.b = (b - q) / a; o.n = 2; }
}
/* 変位。old：true なら、ずっと前から波を出していた（⑤-2・⑤-3） */
var _m5o = { n: 0, a: 0, b: 0 };
/* h：初めに波源が x0 で止まったまま波を出す時間（⑤-1）。止まっている間に出た波（t′ < h）と、動き出してから出た波（t′ ≥ h）に分けて足す */
function m5U(x, y, t, x0, vS, old, h) {
  var o = _m5o, u = 0, m = h ? t - h : t; if (h) { var a = Math.hypot(x - x0, y) / M5.V; if (a <= t && a > m) u += Math.sin(TAU * M5.f * (t - a)); if (m <= 0) return u; }
  m5Tau(x - x0 - vS * m, y, vS, o); if (o.n > 0 && (old || o.a <= m)) u += Math.sin(TAU * M5.f * (t - o.a)); if (o.n > 1 && (old || o.b <= m)) u += Math.sin(TAU * M5.f * (t - o.b)); return u;
}
var _m5s = null;
function m5Field(ctx, g, t, x0, vS, old, h) {
  var st = 3, nx = Math.round(g.W / st), ny = Math.round(g.h / st), d = waterBuf(nx, ny), L = waterLUT(), n = 0, o = _m5o, i, j, f = M5.f, sup = vS >= M5.V, amp = sup ? 1.7 : 1.1, m = h ? t - h : t, xs = x0 + vS * Math.max(0, m), x, a;
  if (!_m5s) { _m5s = new Float32Array(1025); for (i = 0; i <= 1024; i++) _m5s[i] = Math.sin(TAU * i / 1024); }
  for (j = 0; j < ny; j++) { var y = (g.cy - (j + 0.5) * g.h / ny) / g.S; for (i = 0; i < nx; i++) {
    var u = 0, p; x = ((i + 0.5) * g.W / nx - g.cx) / g.S; if (m > 0 || !h) m5Tau(x - xs, y, vS, o); else o.n = 0;
    if (h) { a = Math.hypot(x - x0, y) / M5.V; if (a <= t && a > m) { p = f * (t - a); u = _m5s[(p - Math.floor(p)) * 1024 | 0]; } }
    if (o.n > 0 && (old || o.a <= m)) { p = f * (t - o.a); u += _m5s[(p - Math.floor(p)) * 1024 | 0]; } if (o.n > 1 && (old || o.b <= m)) { p = f * (t - o.b); u += _m5s[(p - Math.floor(p)) * 1024 | 0]; }
    p = 256.5 + 256 * u / amp; d[n++] = L[p < 0 ? 0 : p > 512 ? 512 : p | 0];
  } }
  waterPut(ctx, 0, 0, g.W, g.h);
}
/* 山の波面。[{ x（中心）, r, te }]、新しい順 */
function m5Crests(t, x0, vS, rmax, old, h) { var o = [], n = Math.floor(M5.f * t - 0.25 + 1e-9); for (; ; n--) { var te = (n + 0.25) / M5.f, r = M5.V * (t - te); if ((!old && te < 0) || r > rmax || o.length > 60) break; o.push({ x: x0 + vS * (h ? Math.max(0, te - h) : te), r: r, te: te }); } return o; }
function m5Geo(W, cut) { var lo = window.innerHeight < 560, h = lo ? clamp(window.innerHeight - (cut ? 200 : 120), 150, 260) : Math.round(clamp(W * (cut ? 0.5 : 0.56), cut ? 190 : 250, 380)) + (cut && W < 480 ? 28 : 0), up = !cut ? 0 : lo ? 20 : W < 480 ? 16 : 0, c = cut ? (lo ? 92 : 128) : 0; return { W: W, h: h, c: c, gap: 10, H: h + (cut ? 10 + c : 0), S: W / M5.L, cx: W / 2, cy: h / 2 + up }; }
function m5Lam(vS) { return { f: (M5.V - vS) / M5.f, b: (M5.V + vS) / M5.f }; }
/* 動く向きの矢印（波源の上） */
function m5Vel(ctx, x, y, v, name, col, W, side) {      /* side：札を矢印の後ろに置く（2 つの矢印が近いとき） */ if (Math.abs(v) < 1e-9) return; var L = Math.min(56, 14 + Math.abs(v) * 2.6), d = v > 0 ? 1 : -1; if (W) x = clamp(x + d * L, 8, W - 8) - d * L;      /* 図の外に出ないように */
  polyLine(ctx, [{ x: x, y: y }, { x: x + d * (L - 6), y: y }], 'rgba(255,255,255,.9)', 7); m2Go4(ctx, x, y, x + d * L, y, col, 4); m2Tag(ctx, 'v', name, side ? x - d * 15 : x + d * (L * 0.5), side ? y : y - 19, 1e4, 1e4); }

/* =====================================================================
   ⑤-1 波源が動く
   ===================================================================== */
var M51 = { r: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5], n0: 4, b: [[0, '0'], [0.1, '0.1V'], [0.3, '0.3V'], [0.6, '0.6V'], [1, '1.0V'], [1.5, '1.5V']] };
function m51q(s) { var vS = +(s.v.k * M5.V).toFixed(6); return { k: s.v.k, vS: vS, x0: s.v.k ? M5.x0 : 0, L: m5Lam(vS), h: vS ? M51.n0 / M5.f : 0 }; }      /* n0・h：初めの 4 周期は、その場で波を出す（2026-12-29 千葉さん） */
function m51Xs(q, t) { return q.x0 + q.vS * Math.max(0, t - q.h); }
DEFS.m5s1 = {
  id: 'm5s1', mode: 'mode5', num: 1,
  title: '波源が動くとき', short: '波源が動くとき',
  desc: '波源が動きながら波を出すと、前と後ろで波長が変わる。波源は、初めの 4 周期はその場で波を出し、そのあと動き出す。<span class="todo">スタートを押して波面の間隔を見よう。次に波源の速さを変えて、波源の前（右）と後ろ（左）の波長を比べよう。</span>',
  noReal: true, strobe: false, baseRate: 0.1,
  vars: [{ k: 'k', label: '波源の速さ $v_\\mathrm{S}$', aria: '波源の速さ', stops: M51.r, tu: '$V$', def: 0.3, fmt: function (x) { return x === 0 ? '0（止まっている）' : (x === 1 ? '' : fmt(x, 1)) + '$V$ = ' + fmt(x * M5.V, x * M5.V < 10 ? 1 : 0) + ' cm/s'; } }],
  init: function (s) { s.dim = 2; s.wf = true; s.cam = Object.assign(s.cam || {}, { az: 0, el: 38 }); },
  onDefaults: function (s) { s.sho = false; m51Sync(s); s.resize(); },
  onChanged: function (s) { m51Sync(s); return 'keepT'; },
  tEnd: function (s) { var v = s.v.k * M5.V; return !v ? 1.2 : +(M51.n0 / M5.f + Math.min(1.2, (s.v.k < 1 ? 14.3 : 12.3) / v)).toFixed(2); }      /* 波源が前方の観測者の手前に着くまで（速い波源では、前方の観測者に波が届いてから少しあとまで） */,
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function (s, w) { return m5Geo(w, true).H; },
  afterBuild: function (s) {
    s.L.closest('.sec').classList.add('m3sec');
    var q = el('div', 'quick'); q.appendChild(el('span', 'seglbl', mathify('$v_\\mathrm{S}$ を選ぶ'))); s.kB = M51.b.map(function (b) { var e = el('button', 'b', mathify(b[0] ? '$' + b[1] + '$' : '$0$（静止）')); e.type = 'button'; e.addEventListener('click', function () { s.v.k = b[0]; s.syncSliders(true); s.changed('k'); s.resetT(); s.togglePlay(); }); q.appendChild(e); return e; }); s.varbox.appendChild(q);
    var d = el('div');
    s.dSeg = segBtns(d, '2・3 次元の切りかえ', [[2, '2 次元'], [3, '3 次元']], function () { return s.dim; }, function (x) { s.dim = x; m51Sync(s); s.draw(); s.renderRight(); }); s.dSeg.classList.add('dim');
    s.bWf = m3Chk(d, s, 'wf', '山の波面', null); viewPanel(s, [['見る向き', [s.dSeg]], ['波面', [s.bWf]]]);
    attachCam(s.cv, s.cam, function () { if (s.dim === 3) s.draw(); }, M2EL); s.cv.classList.remove('cam3d');
    slowNote(s, '※ 水面の波は、実際の約 1/10 の速さで描いている。'); m51Sync(s);
  },
  sync: function (s) { m51Sync(s); },
  draw: function (s, ctx, W, H) {
    var g = m5Geo(W, true); ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, g.h, 12); ctx.clip(); if (s.dim === 3) m51Solid(s, ctx, g); else m51Top(s, ctx, g); var q = m51q(s), lo = window.innerHeight < 560; m5State(ctx, [['波源', q.vS && s.t >= q.h ? q.vS : 0, '#c0392b']], W / 2, W < 480 || lo ? 17 : 26, W < 480 || lo ? 18 : 26); ctx.restore(); m51Cut(s, ctx, g);
  },
  right: function (s, R) {
    var q = m51q(s), L = q.L, sup = q.k > 1, eq = q.k === 1, row = function (n, l, f) { return '<tr><th>' + n + '</th><td>' + l + '</td><td>' + f + '</td></tr>'; }, V = M5.V;
    R.innerHTML = mathify('<div class="qcard"><p class="qt">波源が動くときの波長と振動数の式</p><p>波の速さ $V$ は、波源が動いても変わらない。1 周期の間に波源が $v_\\mathrm{S}T$ だけ進むので、前方の波長は縮み、後方の波長はのびる。</p>' +
      '<div class="qeq">$$\\text{前方}\\quad\\lambda\'=\\frac{V-v_\\mathrm{S}}{f}$$</div><div class="qeq key">$$f\'=\\frac{V}{\\lambda\'}=\\frac{V}{V-v_\\mathrm{S}}f$$</div><p>後方では、$v_\\mathrm{S}$ の符号が逆になり、$\\lambda\'=\\dfrac{V+v_\\mathrm{S}}{f}$、$f\'=\\dfrac{V}{V+v_\\mathrm{S}}f$</p>' +
      '<table class="reltab m3t"><thead><tr><th>この図</th><th>波長</th><th>振動数</th></tr></thead><tbody>' + row('波源', '$2.0$ cm', '$10$ Hz') + (sup || eq ? row('前方', '波は先に行けない', '―') : row('前方', '$' + fmt(L.f, 1) + '$ cm', '$' + sig(V / L.f, 2) + '$ Hz')) + row('後方', '$' + fmt(L.b, 1) + '$ cm', '$' + fmt(V / L.b, 1) + '$ Hz') + '</tbody></table>' +
      '<p>波の速さ $V=20$ cm/s は、前方も後方も同じ。</p></div>' +
      '<details class="qcard vifold"' + (s.sho ? ' open' : '') + '><summary class="qt">（発展）波源が波より速いとき（衝撃波）<small>（クリックで開く）</small></summary><p>$v_\\mathrm{S}>V$ では、波源が自分の出した波面を追いこす。</p><canvas class="shockcv" role="img" aria-label="波より速く進む波源と、V 字に重なる波面"></canvas><p>波面が V 字の線（空間では円すい面）の上に重なり、強い波になる。これを<b>衝撃波</b>という。</p><div class="qeq">$$\\sin\\theta=\\frac{V}{v_\\mathrm{S}}$$</div><p>' + (sup ? m3Now('<span class="nw">$\\sin\\theta=\\dfrac{1}{' + fmt(q.k, 1) + '}$</span>、<span class="nw">$\\theta=' + Math.round(Math.asin(1 / q.k) / RAD) + '\\degree$</span>') : '超音速で飛ぶ飛行機から聞こえる大きな音は、この衝撃波である。') + '</p></details>'); m51Shock(R.querySelector('.shockcv')); R.querySelector('.vifold').addEventListener('toggle', function (e) { s.sho = e.target.open; });
  }
};
function m51Sync(s) {
  if (!s.bWf) return; s.dSeg.sync(); setChk(s.bWf, s.wf); s.bWf.style.display = s.dim === 3 ? 'none' : ''; vpSync(s); s.kB.forEach(function (b, i) { b.classList.toggle('on', Math.abs(M51.b[i][0] - s.v.k) < 1e-9); }); s.cv.style.touchAction = s.dim === 3 ? 'none' : 'pan-y'; s.cv.style.cursor = s.dim === 3 ? 'grab' : 'default';
  s.cv.setAttribute('aria-label', s.dim === 3 ? '水面を斜め上から見た図' : '水面を上から見た図');
}
/* 衝撃波の線：波源から後ろへ、角 θ（sin θ = V/vS） */
function m51Cone(ctx, x, y, th, L) { [1, -1].forEach(function (k) { var a = { x: x - L * Math.cos(th), y: y + k * L * Math.sin(th) }; polyLine(ctx, [{ x: x, y: y }, a], 'rgba(20,23,28,.55)', 6.5); polyLine(ctx, [{ x: x, y: y }, a], M5C.cone, 3.6); }); }
function m51Top(s, ctx, g) {
  var q = m51q(s), t = s.t, X = m3X(g), xs = m51Xs(q, t), x = X(xs), cs = m5Crests(t, q.x0, q.vS, 30, false, q.h), sm = g.W < 480; m5Field(ctx, g, t, q.x0, q.vS, false, q.h);
  if (s.wf) cs.forEach(function (c) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ringIn(ctx, X(c.x), g.cy, c.r * g.S, g.h / 2 + 4); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(c.x), g.cy, 2.4, 0, TAU); ctx.fill(); ctx.restore(); });      /* 小さい白い点：その波面を出したときの波源の位置 */
  if (q.k > 1 && t > q.h) { var th = Math.asin(1 / q.k), L = Math.min(q.vS * (t - q.h) * Math.cos(th), 26) * g.S; m51Cone(ctx, x, g.cy, th, L); if (L > 90) { ctx.save(); ctx.strokeStyle = M5C.cone; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, g.cy, 46, Math.PI, Math.PI + th); ctx.stroke(); ctx.restore(); m2Tag(ctx, 'θ', '', x - 62 * Math.cos(th / 2), g.cy - 62 * Math.sin(th / 2), g.W, g.h); } }
  polyLine(ctx, [{ x: 0, y: g.cy }, { x: g.W, y: g.cy }], 'rgba(20,23,28,.5)', 1.2);
  m2Pill(ctx, '波源', X(M51O) - x < (sm ? 78 : 60) ? x - (sm && X(M51O) - x < 45 ? 62 : 32) : x, g.cy + 20, 12, '#14171c');      /* 波源は、丸をかかずに筒だけ（⑤-2 と同じ。2026-12-29 千葉さん） */ m51Cast(s, ctx, g, q, t, function (x) { return { x: X(x), y: g.cy }; }, sm ? 0.8 : 1);
  if (window.innerHeight >= 560) m2Pill(ctx, '後方 ←', 36, g.h - 16, 12.5, M5C.back); if (window.innerHeight >= 560) m2Pill(ctx, '→ 前方', g.W - 36, g.h - 16, 12.5, M5C.front);      /* スマホの横置きでは、観測者の名前と重なるので書かない */
  if (!t && !s.playing) m2Pill(ctx, q.k ? '▶ スタートで、4 周期たつと動き出す' : '▶ スタートで、波源が波を出す', g.W / 2, g.h - 16, sm ? 11 : 13, '#a8560a');
}
/* 縦の筒（水面をたたく波源）。(x, y)：水面の点。u：波源の変位（筒は水面といっしょに上下する）、k：大きさ */
function m51Tube(ctx, x, y, u, k) {
  var w = 7 * k, h = 40 * k, b = y - 3 * k - (1 + u) * 6 * k, gr = ctx.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, '#6d7785'); gr.addColorStop(0.4, '#e9edf2'); gr.addColorStop(1, '#59626f');
  ctx.save(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#14171c'; ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - w, b - h); ctx.lineTo(x - w, b); ctx.ellipse(x, b, w, w * 0.4, 0, Math.PI, 0, true); ctx.lineTo(x + w, b - h); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, b - h, w, w * 0.4, 0, 0, TAU); ctx.fillStyle = '#f4f6f9'; ctx.fill(); ctx.stroke(); ctx.restore(); return b - h - w * 0.4;
}
var M51O = 9;                                              /* 観測者の位置（前方 +9 cm、後方 −9 cm。波源が動く線の上） */
/* 観測者の言葉。波が届くまでは待っている。sg：+1 前方、−1 後方 */
function m51Say(q, t, sg) { var lam = sg > 0 ? q.L.f : q.L.b, te = t - Math.abs(sg * M51O - q.x0) / M5.V; if (te >= 0 && (!q.vS || te < q.h)) return '10 Hz だな';      /* te：いま着いた波が出た時刻。止まっている間に出た波は 10 Hz */
  return te >= 0 && (sg < 0 || q.k < 1) ? (sg > 0 ? sig(M5.V / lam, 2) : fmt(M5.V / lam, 1).replace(/^10\.0$/, '10')) + ' Hz だな' : 'まだ来ない'; }
function m51Man(ctx, x, y, sg, k) { stickman(ctx, x, y, 0, -1, 34 * k, '#fff', 5.5); stickman(ctx, x, y, 0, -1, 34 * k, sg > 0 ? M5C.front : M5C.back, 2.6); }
/* 筒・波源の言葉・速さの矢印・観測者（2 次元と 3 次元で共通）。P(x)：動く線の上の点 → 画面の点 */
function m51Cast(s, ctx, g, q, t, P, k) {
  var xs = m51Xs(q, t), o = P(xs), u = Math.sin(TAU * M5.f * t), sm = g.W < 480, top, bo = { size: sm ? 11 : 13.5, side: 'up' };
  [-1, 1].forEach(function (sg) { var p = P(sg * M51O); m51Man(ctx, p.x, p.y, sg, k); bubble(ctx, m51Say(q, t, sg), p.x, p.y + 5, Object.assign({ bg: '#fff', border: sg > 0 ? M5C.front : M5C.back, color: sg > 0 ? M5C.front : M5C.back }, bo)); m2Pill(ctx, (sg > 0 ? '前方' : '後方') + 'の観測者', clamp(p.x, sm ? 38 : 46, g.W - (sm ? 38 : 46)), Math.min(p.y + (sm ? 46 : 54), g.h - (window.innerHeight < 560 ? 14 : 36)), sm ? 10.5 : 12.5, sg > 0 ? M5C.front : M5C.back); });
  var arr = function () { if (!q.vS || t < q.h) return; var e = P(xs + 1), d = e.x - o.x, L = Math.min(56, 14 + q.vS * 2.6) * clamp(Math.abs(d) / g.S, 0, 1) * (sm ? 0.75 : 1), sx = d < 0 ? -1 : 1, x1 = o.x + sx * 13 * k, y1 = o.y - 20 * k, pf = P(M51O), ro = Math.abs(pf.x - o.x) - 16 * k; if (L <= 9) return; if (13 * k + L > ro) x1 = o.x + sx * (ro - L);      /* 前方の観測者に重ねない */
    polyLine(ctx, [{ x: x1, y: y1 }, { x: x1 + sx * (L - 6), y: y1 }], 'rgba(255,255,255,.9)', 7); m2Go4(ctx, x1, y1, x1 + sx * L, y1, '#d1352b', 4); return { x: 13 * k + L > ro ? o.x - sx * 24 : o.x + sx * Math.max(13 * k + L / 2, 7 * k + 14), y: y1 - 18 }; }, av = arr();
  top = m51Tube(ctx, o.x, o.y, u, k); if (av) m2Tag(ctx, 'v', 'S', av.x, av.y, 1e4, 1e4); bubble(ctx, '10 Hz を放出', o.x, Math.max(top - 1, 30), { size: sm ? 11 : 13.5, side: 'down' });
}
/* 3 次元：同じ水面波を、斜め上から見る（2026-12-28 千葉さん。音の 3 次元は、音のシミュレーションで） */
function m51Solid(s, ctx, g) {
  var q = m51q(s), t = s.t, sg = { S: g.S, cx: g.cx, cy: g.cy + 14 }, e = m2SolidGeo(g.W, sg, s.cam), sup = q.vS > M5.V, amp = sup ? 1.7 : 1, sw = Math.sin(TAU * t * M5.f), cw = Math.cos(TAU * t * M5.f), xs = m51Xs(q, t), U = function (x, y) { return m5U(x, y, t, q.x0, q.vS, false, q.h); }, P = function (x) { return m2SolidPt(e, x, 0, 0); }; e.Z = 0.3;
  ctx.fillStyle = '#e9eef3'; ctx.fillRect(0, 0, g.W, g.h); m2Water3(s, ctx, g.W, g, e, { key: [t, q.k].join(), amp: amp * 1.1, lam: 2, T: 1 / M5.f, st: Math.max(1.7, g.W / 500), fn: function (x, y) { var u = U(x, y); _wc = u * sw; _ws = -u * cw; } });
  if (q.k > 1 && t > q.h) { var th = Math.asin(1 / q.k), L = Math.min(q.vS * (t - q.h) * Math.cos(th), 26), o = P(xs); [1, -1].forEach(function (k) { var a = m2SolidPt(e, xs - L * Math.cos(th), k * L * Math.sin(th), 0); polyLine(ctx, [o, a], 'rgba(20,23,28,.55)', 6); polyLine(ctx, [o, a], M5C.cone, 3.4); }); }
  polyLine(ctx, [P(-14), P(14)], 'rgba(20,23,28,.4)', 1.2); m51Cast(s, ctx, g, q, t, P, g.W < 480 ? 0.85 : 1.15); m2DragTag(ctx, g.W, g.h - 13);
  if (!t && !s.playing) m2Pill(ctx, '▶ スタートで、筒が水面をたたく', g.W / 2, g.h - (g.W < 480 ? 34 : 16), g.W < 480 ? 11 : 13, '#a8560a');
}
/* （発展）衝撃波のカードの小さい図：vS ＝ 2V のとき（θ ＝ 30°）。時間 t の間に、波は Vt、波源は vS t 進む */
function m51Shock(cv) {
  if (!cv) return; var W = 340, H = 178, ctx, d = Math.min(3, (window.devicePixelRatio || 1) * 1.5), th = 30 * RAD, x0 = 84, D = 200, y = H / 2, R = D * Math.sin(th), i; cv.width = W * d; cv.height = H * d; ctx = cv.getContext('2d'); ctx.scale(d, d); R = 100 * 0.78; D = R / Math.sin(th);
  ctx.fillStyle = '#eaf4fc'; ctx.beginPath(); ctx.roundRect(0, 0, W, H, 10); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, H, 10); ctx.clip();
  var xs = x0 + D + 40; x0 += 40; for (i = 0; i <= 4; i++) { var u = i / 4; if (u === 1) break; ctx.strokeStyle = '#1663b5'; ctx.lineWidth = i ? 1.5 : 2.2; ctx.beginPath(); ctx.arc(x0 + D * u, y, R * (1 - u), 0, TAU); ctx.stroke(); ctx.fillStyle = '#1663b5'; ctx.beginPath(); ctx.arc(x0 + D * u, y, 2.6, 0, TAU); ctx.fill(); }
  m51Cone(ctx, xs, y, th, D * Math.cos(th) + 26); var tx = x0 + R * Math.sin(th), ty = y - R * Math.cos(th);
  polyLine(ctx, [{ x: x0, y: y }, { x: xs, y: y }], '#14171c', 1.6); m2Go4(ctx, x0, y, tx, ty, '#c0392b', 2.4); m42Sq(ctx, tx, ty, -Math.sin(th), Math.cos(th), Math.cos(th), Math.sin(th), 9);
  srcDot(ctx, xs, y); m2Go4(ctx, xs + 8, y, Math.min(W - 6, xs + 44), y, '#d1352b', 3.4);
  ctx.strokeStyle = '#a8560a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(xs, y, 34, Math.PI, Math.PI + th); ctx.stroke(); sym(ctx, 'θ', xs - 46, y - 11, { size: 15 });
  m2Pill(ctx, 'Vt', x0 + (tx - x0) * 0.5 - 15, y + (ty - y) * 0.55, 12.5, '#c0392b'); sym(ctx, 'v', x0 + D * 0.5 - 6, y + 14, { size: 15, sub: 'S', tail: 't' }); label(ctx, '波源', Math.min(xs + 10, W - 20), y + 18, { size: 11.5, bold: true }); label(ctx, '衝撃波', xs - 62, y - 62, { size: 12.5, bold: true, color: '#a8560a' });
  ctx.restore();
}
/* 下：波源が動く線の上の y-x 図 */
function m51Cut(s, ctx, g) {
  var q = m51q(s), t = s.t, X = m3X(g), W = g.W, Y0 = g.h + g.gap, h = g.c, my = Y0 + h * 0.6, A = Math.min(20, h * 0.17) * (q.k > 1 ? 0.62 : 1), xs = m51Xs(q, t), tm = t - q.h, sm = W < 480;
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, Y0, W, h, 12); ctx.clip(); ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, Y0, W, h); m2Axis(ctx, W, my, false);
  plotF(ctx, function (u) { return m5U((u - g.cx) / g.S, 0, t, q.x0, q.vS, false, q.h); }, 4, W - 18, function (v) { return my - A * v; }, M2C.sum, 2.6, q.k > 0.5 ? 0.6 : 2);      /* 前方の短い波がギザギザにならないように、細かく */ m51Tube(ctx, X(xs), my - (q.k > 1 ? 0 : A * Math.sin(TAU * M5.f * t)), -1, sm ? 0.5 : 0.62);      /* 波源：上の図と同じ筒（黒丸にしない。2026-12-29 千葉さん） */
  [-1, 1].forEach(function (k) { m51Man(ctx, X(k * M51O), my - A * m5U(k * M51O, 0, t, q.x0, q.vS, false, q.h), k, sm ? 0.62 : 0.8); });
  label(ctx, '波源が動く線の上の y-x 図（波形）', W / 2, Y0 + 13, { size: sm ? 12 : 14, bold: true });
  /* 波長の寸法線：再生中は、決まった位置に置いたまま動かさない（2026-12-28 千葉さん）。止めているときは、その近くの山と山の間に合わせる */
  var cs = m5Crests(t, q.x0, q.vS, 40, false, q.h).filter(function (c) { return c.te >= q.h - 1e-9; }), run = s.playing, dim = function (sg, lam, col) {
    var c = sg * (M5.L / 2 - 1.8 - lam / 2), a, b, i, best = 1e9; if (sg > 0 && (q.k >= 1 || c - lam / 2 < xs + 0.3 || q.x0 + M5.V * tm < c + lam / 2)) return; if (sg < 0 && (c + lam / 2 > (q.k > 1 ? q.x0 : xs - 0.3) || q.x0 - M5.V * tm > c - lam / 2)) return;
    a = c - lam / 2; b = c + lam / 2; if (!run) for (i = 0; i + 1 < cs.length; i++) { var u = cs[i].x + sg * cs[i].r, v = cs[i + 1].x + sg * cs[i + 1].r, m = (u + v) / 2; if (Math.min(u, v) < -M5.L / 2 + 0.1 || Math.max(u, v) > M5.L / 2 - 0.5) continue; if (Math.abs(m - c) < best) { best = Math.abs(m - c); a = Math.min(u, v); b = Math.max(u, v); } }
    var y = my - A - 10; dimH(ctx, X(a), X(b), y, col, '', { ticks: false }); m2Pill(ctx, 'λ′ = ' + fmt(lam, 1) + ' cm', clamp(X(run ? c : (a + b) / 2), 56, W - 56), y - 13, sm ? 11 : 12.5, col);
  };
  dim(1, q.L.f, M5C.front); dim(-1, q.L.b, M5C.back);
  ctx.restore();
}

/* 図の上に大きく書く、運動の状態（2026-12-31 千葉さん）。items：[名前, 速度（0 なら静止中）, 色]。(x, y)：1 行目。left：左にそろえる。step：行の間（0 なら横にならべる） */
function m5State(ctx, items, x, y, size, left, step) {
  items.forEach(function (e) {
    var tx = e[0] + '：' + (e[1] ? (e[1] > 0 ? '右' : '左') + 'に運動中' : '静止中'), w; ctx.save(); ctx.font = '700 ' + size + 'px ' + FONT; w = ctx.measureText(tx).width + 10; ctx.restore();
    m2Pill(ctx, tx, left ? x + w / 2 : x, y, size, e[1] ? e[2] : '#14171c'); if (step) y += step; else x += w + 8;
  });
}

/* =====================================================================
   ⑤-2 観測者が動く（波源は止まっている）／⑤-3 波源も観測者も動く（右向きを正。波源は左、観測者は右）
   観測者（ボート）は、初めの 4 周期（0.4 s）は止まっていて、そのあと動き出す。⑤-3 の波源は、初めから動き続けている（観測者が動き出したときから、式のとおりの振動数になるように）
   観測者が受け取る波の数 ＝ その間に着いた山の数。動き出してから 1.0 秒間で f′ 個
   ===================================================================== */
var _m52o = {}, M52H = M51.n0 / M5.f;
/* sm：上に「運動の状態」と「受け取った山の数」の場所をあけ、波源の動く線を下げる。lo（スマホの横置き）：止まっている観測者まで図に入るように縮める */
function m52Geo(W, both) {
  var g = m5Geo(W); g.lo = window.innerHeight < 560; g.sm = W < 480; g.S = W / (both ? 24 : 20);
  if (g.lo) { g.S = Math.min(g.S, (g.h - 30) / 8.8); g.cy = 30 + (g.h - 30) / 2 - 22; }
  else if (g.sm) { g.bt = both ? 62 : 34; g.cy = g.bt + 60 + 78; g.H = g.h = Math.round(g.cy + 3.5 * g.S + 48); }
  else { g.cy = Math.max(g.h / 2, 160); g.H = g.h = Math.round(Math.max(g.h, g.cy + 3.5 * g.S + 48)); }
  return g;
}
function m52q(s) {
  var B = !!s.def.both, S = B ? s.v.vS : 0, O = s.v.vO, h = M52H, q = { both: B, vS: S, vO: O, h: h, xs: B ? -11 : -9, xo: (B ? 7 : 4.9) - O / 2, f: M5.f * (M5.V - O) / (M5.V - S), fh: M5.f * M5.V / (M5.V - S), F: B ? [9.6, -3.5] : [8.2, -3.5] }, k = B + '_' + S + '_' + O, x0 = q.xo, i;
  if (!(k in _m52o)) { for (i = 0; i <= 30; i++) { q.xo = x0 - i * 0.05; if (m52N(q, h + 1) === Math.round(q.f) && m52N(q, h + 0.995) === Math.round(q.f)) break; } _m52o[k] = i > 30 ? x0 : q.xo; }      /* 1.0 秒間に数える山の数が f′ を四捨五入した数になるように、最初の位置を少しだけずらす */
  q.xo = _m52o[k]; return q;
}
function m52Xo(q, t) { return q.xo + q.vO * Math.max(0, t - q.h); }
function m52Te(q, t) { return (M5.V * t - m52Xo(q, t) + q.xs) / (M5.V - q.vS); }                               /* 時刻 t に観測者に着いた波が、波源を出た時刻 */
function m52Ta(q, te) { var t = (te * (M5.V - q.vS) + q.xo - q.xs) / M5.V; return t <= q.h ? t : (te * (M5.V - q.vS) + q.xo - q.vO * q.h - q.xs) / (M5.V - q.vO); }      /* 逆に、時刻 te に出た波が観測者に着く時刻 */
/* 止まっている観測者 q.F = [x, y]。波源が動く線から少しはなれた所。時刻 t に着いた波が、波源を出た時刻 */
var M52C = '#7a4fb8';
function m52Tf(q, t) { var o = { n: 0, a: 0, b: 0 }; m5Tau(q.F[0] - q.xs - q.vS * t, q.F[1], q.vS, o); return t - o.a; }
function m52C(fn, q, t) { return Math.floor(M5.f * fn(q, t) - 0.25 + 1e-9); }
function m52Nf(q, t) { return m52C(m52Tf, q, Math.max(t, q.h)) - m52C(m52Tf, q, q.h); }
function m52N(q, t) { return m52C(m52Te, q, Math.max(t, q.h)) - m52C(m52Te, q, q.h); }   /* 観測者が、動き出してから受け取った山の数 */
var M52V = function (x) { return (x > 0 ? '+' : '') + fmt(x, 1) + ' cm/s'; };
function m52Def(o) {
  var B = o.both, xk = o.id + '-t', T1 = +(M52H + 1).toFixed(2);
  /* 2 つの y-t 図。fn：着いた波が出た時刻、ta：山 k が着く時刻。動き出してからの山に番号を付ける */
  var graph = function (s, gh, key, title, col, fn, ta, mv) {
    return new WGraph({
      host: gh, key: key + o.id, title: title, xKey: xk, xsym: 't', xunit: 's', ysym: 'y', yunit: 'mm', noReset: true, lockY: true,
      xDef: function () { return { lo: 0, hi: T1 }; }, yDef: function () { return { lo: -1.4, hi: 1.4 }; }, H: function () { return 170; }, N: 560,
      series: function () { var q = m52q(s), f = function (t) { return Math.sin(TAU * M5.f * fn(q, t)); }; return [{ color: col, width: 1.8, alpha: 0.22, pick: false, f: f }, { color: col, width: 2.8, x0: 0, x1: s.t, f: f }]; },
      now: function () { return s.t; }, front: function (ctx, g) {
        var q = m52q(s), k0 = m52C(fn, q, q.h), k, t, x = g.X(q.h); polyLine(ctx, [{ x: x, y: g.Y(1.4) }, { x: x, y: g.Y(-1.4) }], 'rgba(20,23,28,.55)', 1.4, [5, 4]); if (mv && q.vO) label(ctx, '動き出す', x - 5, g.Y(-1.2), { size: 11, bold: true, align: 'right', color: '#0a7d46' });
        for (k = k0 + 1; k < k0 + 40; k++) { t = ta(q, (k + 0.25) / M5.f); if (t > s.t + 1e-9) break; bead(ctx, g.X(t), g.Y(1), 4.4, M3C.sel); if (k - k0 < 10 || !((k - k0) % 2) || g.X(ta(q, (k + 1.25) / M5.f)) - g.X(t) > 15) label(ctx, String(k - k0), g.X(t), g.Y(1) - 11, { size: 11, bold: true, color: '#a8560a' }); }      /* せまいときは、2 けたの数字を 1 つおきに */
      }
    });
  };
  return {
  id: o.id, mode: 'mode5', num: o.num, both: B, title: o.title, short: o.title, desc: o.desc,
  noReal: true, strobe: false, baseRate: 0.1,
  vars: [{ k: 'vO', label: '観測者の速度 $v_\\mathrm{O}$（右向きが正）', aria: '観測者の速度', min: -8, max: 8, step: 2, ticks: [-8, 0, 8], tu: 'cm/s', def: -6, fmt: M52V }].concat(B ? [{ k: 'vS', label: '波源の速度 $v_\\mathrm{S}$（右向きが正）', aria: '波源の速度', min: 0, max: 8, step: 2, tu: 'cm/s', def: 4, fmt: M52V }] : []),
  init: function (s) { s.wf = true; },
  onChanged: function (s, k) { if (k === 'vS') s.sl.vS.row.classList.remove('pushrow'); return 'keepT'; },
  onDefaults: function (s) { setChk(s.bWf, s.wf); if (B) s.sl.vS.row.classList.add('pushrow'); },
  tEnd: function () { return T1; },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function (s, w) { return m52Geo(w, B).H; },
  sync: function (s) { setChk(s.bWf, s.wf); },
  afterBuild: function (s) {
    s.L.closest('.sec').classList.add('m3sec'); s.bWf = m3Chk(el('div'), s, 'wf', '山の波面'); setChk(s.bWf, s.wf); viewPanel(s, [['波面', [s.bWf]]]); slowNote(s, '※ 実際の約 1/10 の速さで描いている。'); if (B) s.sl.vS.row.classList.add('pushrow');      /* 触るまで光らせる */
    s.R.innerHTML = ''; s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn); var gh = el('div', 'ghost'); s.R.appendChild(gh);      /* 式のカード → 2 つのグラフ */
    s.wg = graph(s, gh, 'yt5', '動く観測者（ボート）の $y$-$t$ 図（振動の様子）', M2C.sum, m52Te, m52Ta, true);
    s.wg2 = graph(s, gh, 'yt5b', '止まっている観測者の $y$-$t$ 図', M52C, m52Tf, function (q, te) { return te + Math.hypot(q.F[0] - q.xs - q.vS * te, q.F[1]) / M5.V; });
  },
  draw: function (s, ctx, W, H) {
    var g = m52Geo(W, B), q = m52q(s), t = s.t, X = m3X(g), go = t >= q.h - 1e-9 && t > 0, xs = q.xs + q.vS * t, xo = m52Xo(q, t), u = Math.sin(TAU * M5.f * m52Te(q, t)), n = m52N(q, t), sm = g.sm, hit = false; ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, g.h, 12); ctx.clip();
    m5Field(ctx, g, t, q.xs, q.vS, true);
    if (s.wf) m5Crests(t, q.xs, q.vS, 32, true).forEach(function (c) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ringIn(ctx, X(c.x), g.cy, c.r * g.S, g.h); ctx.restore(); if (Math.abs(c.x + c.r - xo) < 0.35) hit = true; });
    polyLine(ctx, [{ x: 0, y: g.cy }, { x: W, y: g.cy }], 'rgba(20,23,28,.4)', 1.2);
    /* 波源の筒・「10 Hz を放出」・「〇 Hz だな」は ⑤-1 にそろえる（2026-12-28 千葉さん） */
    var x0 = X(xs), x1 = X(xo), gap = x1 - x0, near = gap < (sm ? 105 : 150), k = sm ? 0.8 : 1, bo = { size: sm ? 11 : 13.5 }, vL = Math.min(14 + q.vS * 2.6, gap - 13 * k - 26);
    var say = function (f, x, y, side, col, dx) { bubble(ctx, f + ' Hz だな', x, y, Object.assign({ bg: '#fff', border: col, color: col, side: side, dx: dx || 0 }, bo)); };
    m2Pill(ctx, '波源', Math.max(x0 - (near ? (sm ? 34 : 8) : 0), 20), g.cy + 20, 12, '#14171c');
    if (q.vS && vL > 9) { var ay = g.cy - 20 * k, ax = x0 + 13 * k; polyLine(ctx, [{ x: ax, y: ay }, { x: ax + vL - 6, y: ay }], 'rgba(255,255,255,.9)', 7); m2Go4(ctx, ax, ay, ax + vL, ay, '#d1352b', 4); }
    var top = m51Tube(ctx, x0, g.cy, Math.sin(TAU * M5.f * t), k); if (q.vS) m2Tag(ctx, 'v', 'S', near ? x0 - 22 * k : x0 + 13 * k + vL / 2, near ? g.cy - 20 * k : g.cy - 20 * k - 18, 1e4, 1e4);
    if (hit) { ctx.save(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x1, g.cy - 6, sm ? 24 : 30, 0, TAU); ctx.stroke(); ctx.restore(); }
    m52Boat(ctx, x1, g.cy - u * 3, sm ? 0.85 : 1.05); if (sm) m2Pill(ctx, '観測者', x1 + (near ? 44 : -44), g.cy, 11, '#14171c'); else m2Pill(ctx, '観測者', Math.min(x1 + (near ? 8 : 0), W - 26), g.cy + 20, 12, '#14171c'); if (go) m5Vel(ctx, x1, g.cy + (sm ? 15 : 38), q.vO, 'O', '#0a7d46', W, true);
    bubble(ctx, '10 Hz を放出', x0, Math.max(top - 1, 30), Object.assign({ side: 'down', dx: near ? -(sm ? 34 : 40) : 0 }, bo)); say(sig(go ? q.f : q.fh, 2), x1, g.cy - (sm ? 25 : 32), 'down', '#0a7d46', near ? (sm ? 30 : 38) : 0);
    /* 止まっている観測者。聞こえる振動数は、今着いている波から出す（波源の動く線から外れているので、少しずつ変わる） */
    var fx = X(q.F[0]), fy = g.cy - q.F[1] * g.S, uf = Math.sin(TAU * M5.f * m52Tf(q, t)), nf = m52Nf(q, t), ff = +(M5.f * (m52Tf(q, t + 1e-3) - m52Tf(q, t - 1e-3)) / 2e-3).toFixed(4); if (s.wf && m5Crests(t, q.xs, q.vS, 32, true).some(function (c) { return Math.abs(Math.hypot(q.F[0] - c.x, q.F[1]) - c.r) < 0.35; })) { ctx.save(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(fx, fy - 6, sm ? 24 : 30, 0, TAU); ctx.stroke(); ctx.restore(); }
    m52Boat(ctx, fx, fy - uf * 3, sm ? 0.75 : 1.05, true); m2Pill(ctx, sm ? '止まっている' : '止まっている観測者', fx - (sm ? 60 : 96), fy, sm ? 10.5 : 12, '#5a2f99'); say(sig(ff, 2), fx, fy + (sm ? 7 : 9), 'up', '#5a2f99');
    /* 図の上：左に運動の状態、右上に受け取った山の数（2026-12-31 千葉さん） */
    var st = [['観測者', go ? q.vO : 0, '#0a7d46']]; if (B) st.unshift(['波源', q.vS, '#c0392b']);
    if (g.lo) m5State(ctx, st, 6, 17, 15, true, 0); else if (sm) m5State(ctx, st, 8, 18, W < 300 ? 17 : 19, true, 28); else m5State(ctx, st, 10, 24, B ? 21 : 25, true, 38);
    if (!t && !s.playing && q.vO && !g.lo) { var hx = W < 280 ? '▶ 4 周期たつと動き出す' : sm ? '▶ スタートで、4 周期たつと動き出す' : '▶ スタートで、4 周期たつと観測者が動き出す'; ctx.save(); ctx.font = '700 ' + (sm ? 10.5 : 13) + 'px ' + FONT; var hw = ctx.measureText(hx).width + 10; ctx.restore(); m2Pill(ctx, hx, sm ? 5 + hw / 2 : Math.min(W / 2, fx - 70 - hw / 2), g.h - (sm ? 12 : 16), sm ? 10.5 : 13, '#a8560a'); }
    m52Box(ctx, W, g, [[q.vO ? '動く観測者' : '観測者', n, '#0a7d46'], ['止まっている観測者', nf, '#5a2f99']]);
    ctx.restore(); if (s.wg) s.wg.draw(); if (s.wg2) s.wg2.draw();
  },
  right: function (s, R) {
    var q = m52q(s), v = function (x) { return x < 0 ? '(' + fmt(x, 1) + ')' : fmt(x, 1); }, now = function (d) { return '<p class="qnow"><span class="qtag now">この図</span>（観測者が動き出してから）</p><div class="qeq">$$f\'=\\frac{20-' + v(q.vO) + '}{' + d + '}\\times10=' + sig(q.f, 2) + '\\ \\mathrm{Hz}$$</div>'; };
    R.innerHTML = mathify(B ? '<div class="qcard"><p class="qt">まとめの式<span class="qsub">（波源も観測者も動く場合）</span></p><p>波源が動くと、前方の波長は $\\lambda\'=\\dfrac{V-v_\\mathrm{S}}{f}$ になる（<a class="xlink" href="#5-1">⑤-1</a>）。その波を、観測者は速さ $V-v_\\mathrm{O}$ で受け取る（<a class="xlink" href="#5-2">⑤-2</a>）ので</p><div class="qeq key">$$f\'=\\frac{V-v_\\mathrm{O}}{\\lambda\'}=\\frac{V-v_\\mathrm{O}}{V-v_\\mathrm{S}}f$$</div><p>波源から観測者に向かう向きを、速度の正の向きとする。</p>' + now('20-' + v(q.vS)) + '</div>' :
      '<div class="qcard"><p class="qt">ドップラー効果の式<span class="qsub">（観測者が動く場合）</span></p><p>波源が止まっていれば、波長は $\\lambda=\\dfrac{V}{f}$ のまま変わらない。観測者から見た波の速さは $V-v_\\mathrm{O}$ になるので、1 秒間に受け取る波の数（振動数）は</p><div class="qeq key">$$f\'=\\frac{V-v_\\mathrm{O}}{\\lambda}=\\frac{V-v_\\mathrm{O}}{V}f$$</div>' + now('20') + '</div>');
  }
  };
}
/* 受け取った山の数（図の右上） */
function m52Box(ctx, W, g, rows) {
  var tiny = W < 300, sm = g.sm, lo = g.lo, bw = lo ? 330 : tiny ? 196 : sm ? 218 : 262, bh = lo ? 42 : 60, bx = W - bw - 6, by = lo ? 4 : sm ? g.bt : 6, tt = '動き出してから受け取った山の数', bg = function () { ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill(); };
  bg(); label(ctx, tt, bx + bw / 2, by + 11, { size: sm ? 11 : 11.5, bold: true, color: COL.ink2, halo: false });
  rows.forEach(function (r, i) { var y = lo ? by + 29 : by + 28 + i * 20, l = bx + 10 + (lo ? i * 145 : 0), e = lo ? (i ? bx + bw - 10 : bx + 143) : bx + bw - 10; label(ctx, r[0] + '：', l, y, { size: lo || sm ? 11.5 : 14, bold: true, align: 'left', color: r[2], halo: false }); label(ctx, r[1] + ' 個', e, y, { size: sm || lo ? 15 : 19, bold: true, align: 'right', color: '#c9670c', halo: false }); });
}
DEFS.m5s2 = m52Def({ id: 'm5s2', num: 2, both: false, title: '観測者が動くとき', desc: '水面のボートが波に向かって進むと、1 秒間に出会う波の数が増える。ボートは、初めの 4 周期は止まっていて、そのあと動き出す。<span class="todo">スタートを押して、動き出してから 1.0 秒間に受け取る山の数を、止まっている観測者と比べよう。次に観測者の速度を変えて、数がどう変わるか調べよう。</span>' });
DEFS.m5s3 = m52Def({ id: 'm5s3', num: 3, both: true, title: '波源も観測者も両方動くとき', desc: '波源が動くと波長が変わり、観測者が動くと 1 秒間に出会う波の数が変わる。波源は初めから動いていて、ボートは 4 周期たつと動き出す。<span class="todo">スタートを押して、観測者が受け取る山の数を数えよう。次に波源と観測者の速度を変えて、数がどう変わるか比べよう。</span>' });
/* 横から見たボート。(x, y)：水面の点 */
function m52Boat(ctx, x, y, k, fix) {      /* fix：止まっている観測者（帽子とふねの色を変え、いかりのロープを付ける） */
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineWidth = 1.5; ctx.strokeStyle = '#3b2a1c'; var sh = function (c, f) { ctx.beginPath(); f(); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.stroke(); };
  sh('#ffffff', function () { ctx.roundRect(-4.5, -15, 9, 12, 3); }); sh('#f7cfa6', function () { ctx.arc(0, -20, 5.4, 0, TAU); }); sh(fix ? '#7a4fb8' : '#e23b2e', function () { ctx.arc(0, -21, 5.8, Math.PI, TAU); });
  sh(fix ? '#c9b3e6' : '#e8a552', function () { ctx.moveTo(-21, -6); ctx.lineTo(21, -6); ctx.quadraticCurveTo(17, 6, 9, 6); ctx.lineTo(-9, 6); ctx.quadraticCurveTo(-17, 6, -21, -6); }); ctx.beginPath(); ctx.moveTo(-19, -1.5); ctx.lineTo(19, -1.5); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
}
