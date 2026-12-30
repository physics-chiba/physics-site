/* ===== 75_m4.js ===== */
/* =========================================================================
   75_m4.js … 章 ④ ホイヘンスの原理と回折　④-1 素元波と次の波面／④-2 反射・屈折の法則／④-3 回折
   長さは cm、f = 10 Hz、v = 20 cm/s（M3 と同じ）
   ========================================================================= */
'use strict';
var M4 = {
  s1: { r0: 0, d: 1.0, n: 5, x0: 0, R: 5.35 },         /* r0・x0：最初の波面の、波源からの距離（0：t = 0 に、波源そのものから素元波が出る。2026-12-29 千葉さん）、d：1 回に進む距離（0.050 s ぶん）、n：くり返す回数（波源はまん中。波は左右の両方へ進む。2026-12-27 千葉さん） */
  s2: { AD: 6.0, n: Math.SQRT2, tEnd: 0.30 },               /* AD〔cm〕。v₁ = 20、v₂ = 20/√2 cm/s。BD = AD sin i を tEnd の間に描く（時刻は sin i に比例） */
  s3: { gam: 0.75 }                                      /* gam：色の濃さの指数（下の m43Ref と合わせて、色だけに使う） */
};
var M4C = { bg: '#103a6e', wl: '#7fd0ff', pt: '#ffd23f', front: '#ffffff', tri1: 'rgba(224,123,24,.26)', tri2: 'rgba(22,99,181,.24)' };
/* =====================================================================
   ④-1 素元波と次の波面（左：球面波、右：平面波）
   ===================================================================== */
function m41St(t) { var q = M4.s1, st = q.d / M3.v, k = Math.min(q.n - 1, Math.floor(t / st + 1e-9)); return { k: k, u: Math.min(q.d, (t - k * st) * M3.v) }; }      /* k：何回目か、u：素元波の半径 vt */
DEFS.m4s1 = {
  id: 'm4s1', mode: 'mode4', num: 1,
  title: '素元波と次の波面', short: '素元波と次の波面',
  desc: '<a class="xlink" href="#3-1">③-1</a> で述べた 2 種類の波の波面の進み方は、ホイヘンスの原理で理解できる。波面の上のどの点も、新しい波源になって円い波（<b>素元波</b>）を出す、と考える。<span class="todo">スタートを押し、素元波に共通に接する線が、次の波面になることを見よう。</span>',
  strobe: false, baseRate: 0.025,
  init: function () {},      /* 共通に接する線は、いつも描く（スイッチと「すべて最初の設定に戻す」は、2026-12-30 千葉さんの指示で消した） */
  tEnd: function () { return M4.s1.n * M4.s1.d / M3.v; },
  tFmt: function (t) { return fmt(t, 3) + ' s'; },
  height: function () { return 8; },
  afterBuild: function (s) {
    s.cv.style.display = 'none'; s.cw.classList.add('bare'); s.tri = el('div', 'tri3 two'); s.cw.appendChild(s.tri);
    s.pcv = ['球面波', '平面波'].map(function (n) { var b = el('div', 'tribox'); b.appendChild(el('p', 'triname', n)); var c = el('canvas'); c.setAttribute('aria-label', n + 'の波面と素元波'); b.appendChild(c); s.tri.appendChild(b); return c; });
    s.bKoma = el('button', 'b act', '1 コマ進める'); s.bKoma.type = 'button'; s.bReset.insertAdjacentElement('beforebegin', s.bKoma);
    s.bKoma.addEventListener('click', function () { var h = M4.s1.d / M3.v / 2, n = Math.floor(s.t / h + 1e-6) + 1; s.playing = false; s.setT(s.ended ? 0 : n * h); s.syncPlayLabel(); });
    s.bDef.style.display = 'none';
    slowNote(s, '※ 実際の約 1/40 の速さで描いている。');
  },
  draw: function (s) { if (s.pcv) [0, 1].forEach(function (k) { drawM41(s, k); }); },
  right: function (s, R) {
    R.innerHTML = mathify('<div class="qcard"><p class="qt">ホイヘンスの原理</p><ol class="stplist"><li>波面の上の各点（<b class="cy">●</b>）から、<b>素元波</b>が出る。</li><li>素元波は、波と同じ速さ $v$ で広がる。時間 $t$ がたつと、半径は $vt$ になる。</li><li>すべての素元波に共通に接する面が、次の瞬間の<b>波面</b>になる。</li></ol><p class="keybox">次の波面は、もとの波面から $vt$ だけ進んだ所</p>' +
      '<p>これをくり返して、球面波は球面のまま広がり、平面波は平面のまま進む。</p></div><div class="m4hcredit">本教材の画面構成・機能は、湯淺弘一氏（宮崎県 高校物理教諭）の「高校物理のイメージ教材」より「ホイヘンスの原理（球面波）」「ホイヘンスの原理（平面波）」を参考に作成しました。</div>');
  }
};
/* 素元波の中心（波面の上の点）[x, y, 進む向き]。kind 0：円、1：直線（右と左） */
function m41Pts(kind, r) { var o = [], i, n; if (!kind) { if (r < 1e-9) return [[0, 0, 0]];      /* t = 0：点の波源そのもの */ n = 20; for (i = 0; i < n; i++) o.push([r * Math.cos(i / n * TAU), r * Math.sin(i / n * TAU), i / n * TAU]); } else { n = 11; for (i = 0; i < n; i++) { var y = (i / (n - 1) * 2 - 1) * M4.s1.R; o.push([r, y, 0], [-r, y, Math.PI]); } } return o; }
/* 波源が水面を動かして出した波（y = sin 2πf(t − r/v)）。先頭は波面と同じ所。濃い青の地の上に、山を明るく・谷を暗く（2026-12-29 千葉さん「波を発生させている感じ」） */
function m41Water(ctx, kind, cx, cy, w, h, S, t) {
  var R = M3.v * t * S, n, i, g, c = function (u) { var b = [16, 58, 110], e = u > 0 ? [92, 160, 214] : [3, 20, 48], a = Math.abs(u); return 'rgb(' + b.map(function (x, k) { return Math.round(x + (e[k] - x) * a); }).join() + ')'; }, u = function (r) { return Math.sin(TAU * M3.f * (t - r / S / M3.v)); };
  if (R < 0.5) return; n = Math.max(6, Math.ceil(R / 3)); g = kind ? ctx.createLinearGradient(cx - R, 0, cx + R, 0) : ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
  for (i = 0; i <= n; i++) { if (kind) { g.addColorStop(0.5 + i / n / 2, c(u(R * i / n))); g.addColorStop(0.5 - i / n / 2, c(u(R * i / n))); } else g.addColorStop(i / n, c(u(R * i / n))); }
  ctx.save(); ctx.fillStyle = g; if (kind) ctx.fillRect(cx - R, 0, 2 * R, h); else { ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill(); } ctx.restore();
}
function drawM41(s, kind) {
  var q = M4.s1, w = Math.max(130, Math.floor(s.pcv[kind].parentNode.clientWidth)), h = Math.min(w, window.innerHeight < 560 ? 280 : 460), ctx = prep(s.pcv[kind], w, h), S = Math.min(w, h) / 2 / q.R, cx = w / 2, cy = h / 2, a = m41St(s.t), sm = w < 240, i;
  ctx.fillStyle = M4C.bg; ctx.fillRect(0, 0, w, h); m41Water(ctx, kind, cx, cy, w, h, S, s.t); var us = Math.sin(TAU * M3.f * s.t);      /* us：波源の変位 */
  var front = function (r, col, lw, dash) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash); ctx.beginPath(); if (kind) [1, -1].forEach(function (d) { ctx.moveTo(cx + d * r * S, 0); ctx.lineTo(cx + d * r * S, h); }); else ctx.arc(cx, cy, r * S, 0, TAU); ctx.stroke(); ctx.restore(); }, R0 = kind ? q.x0 : q.r0;
  for (i = 0; i < a.k; i++) front(R0 + i * q.d, 'rgba(255,255,255,.35)', 1.4);
  if (s.t >= s.tEnd() - 1e-9) { front(R0 + a.k * q.d, 'rgba(255,255,255,.35)', 1.4); } else front(R0 + a.k * q.d, M4C.front, 2);
  var pts = m41Pts(kind, R0 + a.k * q.d);
  if (a.u > 0.01) pts.forEach(function (p) {               /* 素元波：進む側だけ描く（内側・うしろ向きは描かない。2026-12-27 千葉さん） */
    var x = cx + p[0] * S, y = cy - p[1] * S; ctx.strokeStyle = M4C.wl; ctx.lineWidth = 1.1; ctx.globalAlpha = 0.9; ctx.beginPath(); if (!kind && !a.k) ctx.arc(x, y, a.u * S, 0, TAU); else ctx.arc(x, y, a.u * S, -p[2] - Math.PI / 2, -p[2] + Math.PI / 2); ctx.stroke(); ctx.globalAlpha = 1;
  });
  if (a.u > 0.05) front(R0 + a.k * q.d + a.u, M4C.front, a.u > q.d - 1e-6 ? 4 : 2.6);
  var dots = function () { pts.forEach(function (p) { ctx.fillStyle = M4C.pt; ctx.beginPath(); ctx.arc(cx + p[0] * S, cy - p[1] * S, sm ? 2.2 : 3.4, 0, TAU); ctx.fill(); }); }; dots();
  if (!kind) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, (8.5 + 5 * us) * (sm ? 0.75 : 1) + (sm ? 2.4 : 3), 0, TAU); ctx.fill(); srcTop(ctx, cx, cy, us, sm ? 0.75 : 1);      /* 白いふち：暗くなっても見失わないように */ m2Pill(ctx, '波源', cx - (sm ? 21 : 27), cy + (sm ? 15 : 19), sm ? 10 : 12.5, '#14171c'); }
  else { var bt = { x: cx, y: 0 }, bb = { x: cx, y: h }, bw = (sm ? 5.5 : 8) * (1 + 0.5 * us), gr = Math.round(150 + 105 * us); polyLine(ctx, [bt, bb], '#fff', bw + (sm ? 5 : 7.5)); polyLine(ctx, [bt, bb], '#14171c', bw + (sm ? 3 : 4.5)); polyLine(ctx, [bt, bb], 'rgb(' + gr + ',' + gr + ',' + gr + ')', bw);      /* 上から見た棒：上がると太く明るく、下がると細く暗く */ if (!a.k) dots(); m2Pill(ctx, '波源', cx, h * (sm ? 0.7 : 0.75), sm ? 10 : 12.5, '#14171c'); }
  /* 名前 */
  var rr = R0 + a.k * q.d, sz = sm ? 10 : 12.5; if (a.u * S > (!a.k && !kind ? (sm ? 11 : 22) : sm ? 9 : 14)) {      /* 出始めの波を、vt の札でかくさない */ (kind ? [[1, 0], [-1, 0]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]).forEach(function (d) { var r0 = rr * S, r1 = r0 + a.u * S, m = (r0 + r1) / 2; m2Go4(ctx, cx + d[0] * r0, cy + d[1] * r0, cx + d[0] * r1, cy + d[1] * r1, '#ff9a2e'); m2Pill(ctx, 'vt', cx + d[0] * m + (d[1] ? 21 : 0), cy + d[1] * m - (d[1] ? 0 : 16), sz + 1, '#a8560a'); }); }      /* 球面波は、上下左右の 4 か所（2026-12-29 千葉さん） */
  if (s.t > 0 && !a.k) m2Pill(ctx, '波源が水面を動かす', w / 2, h - 14, Math.min(sz + 1, (w - 18) / 10), '#a8560a');
  if (!s.t && !s.playing) m2Pill(ctx, '▶ スタートで、波源から素元波が出る', w / 2, h - 14, Math.min(sz, (w - 18) / 17), '#14171c');      /* スタートを押す前だけ（2026-12-28 千葉さん） */
}
/* 細い矢印 */
function m2Go4(ctx, x0, y0, x1, y1, col, w) { var L = Math.hypot(x1 - x0, y1 - y0); if (L < 4) return; var k = Math.min(11, L * 0.6), u = (x1 - x0) / L, v = (y1 - y0) / L; ctx.save(); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w || 2.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - u * k * 0.8, y1 - v * k * 0.8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - u * k - v * k * 0.5, y1 - v * k + u * k * 0.5); ctx.lineTo(x1 - u * k + v * k * 0.5, y1 - v * k - u * k * 0.5); ctx.closePath(); ctx.fill(); ctx.restore(); }

/* =====================================================================
   ④-2 ホイヘンスの原理による反射・屈折の法則の導出
   時間は 3 つに分かれる（m42T）。step①：左上の見えない所から波面 AB が入射して A が着くまで／step②：B が D に着くまで／step③：できた波面 DC が少し進み、最後に射線をかく
   A = (0, 0)、D = (AD, 0)。AB：入射波の波面（B は D を通る射線の上）、DC：反射波（屈折波）の波面
   ===================================================================== */
function m42q(s) { var i = s.v.i * RAD, L = M4.s2.AD, si = Math.sin(i), ci = Math.cos(i), BD = L * si, rf = s.kind === 'rf', AC = rf ? BD / M4.s2.n : BD, sr = AC / L, cr = Math.sqrt(1 - sr * sr); return { i: i, L: L, si: si, ci: ci, BD: BD, AC: AC, sr: sr, cr: cr, r: Math.asin(sr), rf: rf, B: [L - BD * si, BD * ci], C: [AC * sr, (rf ? -1 : 1) * AC * cr], D: [L, 0] }; }
var M42S = {
  re: { h: ['入射波の波面 AB の A が、壁に着く', 'A から素元波が広がり、B は D まで進む', 'D から半円に引いた接線 DC が、反射波の波面', '△ACD と △DBA は合同'],
    t: ['<p class="stp"><b>step①</b>入射波の波面 AB のうち、A が先に壁に着く。</p>',
      '<p class="stp"><b>step②</b>時間 $t$ の間に、B は D まで進む<span class="nw">（$\\mathrm{BD}=vt$）</span>。A から出た素元波は、半径 $\\mathrm{AC}=vt$ の半円になる。</p>',
      '<p class="stp"><b>step③</b>D から半円に引いた接線 DC が、反射波の波面になる。AD の間の点から出た素元波も、すべて DC に接する。射線は、波面に垂直に引く。</p>',
      '<p class="stp"><b>step④</b>△ACD と △DBA は直角三角形で、AD が共通、$\\mathrm{AC}=\\mathrm{DB}=vt$ だから<b>合同</b>。</p>%TRI%<p>よって $\\angle\\mathrm{CDA}=\\angle\\mathrm{BAD}$、つまり</p><div class="qeq key">$$\\theta=\\theta\'$$</div>'] },
  rf: { h: ['入射波の波面 AB の A が、境界に着く', 'A から素元波が媒質 2 に広がり、B は D まで進む', 'D から半円に引いた接線 DC が、屈折波の波面', '△ABD と △ACD で、AD が共通'],
    t: ['<p class="stp"><b>step①</b>入射波の波面 AB のうち、A が先に境界に着く。</p>',
      '<p class="stp"><b>step②</b>時間 $t$ の間に、B は速さ $v_1$ で D まで進む<span class="nw">（$\\mathrm{BD}=v_1t$）</span>。A から出た素元波は、速さ $v_2$ で媒質 2 に広がる<span class="nw">（$\\mathrm{AC}=v_2t$）</span>。</p>',
      '<p class="stp"><b>step③</b>D から半円に引いた接線 DC が、屈折波の波面になる。AD の間の点から出た素元波も、すべて DC に接する。射線は、波面に垂直に引く。</p>',
      '<p class="stp"><b>step④</b>直角三角形 ABD と ACD で</p>%TRI%<div class="qeq">$$\\begin{aligned}\\mathrm{AD}\\sin\\theta_1&=v_1t\\\\ \\mathrm{AD}\\sin\\theta_2&=v_2t\\end{aligned}$$</div><p>2 つの式を割ると</p><div class="qeq key">$$\\frac{\\sin\\theta_1}{\\sin\\theta_2}=\\frac{v_1}{v_2}$$</div>'] }
};
DEFS.m4s2 = {
  id: 'm4s2', mode: 'mode4', num: 2,
  title: 'ホイヘンスの原理による反射・屈折の法則の導出', short: 'ホイヘンスの原理による反射・屈折の法則の導出',
  desc: '素元波を使って作図すると、<a class="xlink" href="#3-3">反射の法則</a>と<a class="xlink" href="#3-4">屈折の法則</a>を導ける。<span class="todo">反射・屈折を選び、step① から順に進もう。</span>',
  strobe: false, baseRate: 0.1,
  vars: [{ k: 'i', label: '入射角 $\\theta$', aria: '入射角', min: 25, max: 60, step: 5, tu: '°', def: 35, fmt: function (x) { return Math.round(x) + '°'; } }],
  init: function (s) { s.kind = 're'; s.stp = 0; },
  onDefaults: function (s) { m42Lab(s); },
  onChanged: function (s) { var T = m42T(s), k = s.stp; s.endWindow(); s.playing = false; s.ended = false; s.t = [0, T.a, T.b, T.c, T.b][k]; s.syncPlayLabel(); return 'keepT'; },
  tEnd: function (s) { return m42T(s).c; },
  tFmt: function (t, s) { return fmt(t - (s ? m42T(s).a : 0), 3) + ' s'; },      /* A が着いた時刻を 0 とする */
  height: function (s, w) { return m42Geo(w).h; },
  afterBuild: function (s) {
    var r = el('div', 'kindrow'); s.L.insertBefore(r, s.L.querySelector('.ctrls'));
    s.kSeg = segBtns(r, '反射・屈折の切りかえ', [['re', '反射'], ['rf', '屈折']], function () { return s.kind; }, function (k) { if (k === s.kind) return; s.kind = k; s.stp = 0; s.v.i = k === 'rf' ? 45 : 35; m42Lab(s); s.changed('i'); s.resetT(); });
    defAtEnd(s); slowNote(s, '※ 実際の約 1/10 の速さで描いている。');
    s.R.innerHTML = ''; s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
    s.Rdyn.addEventListener('click', function (ev) { var b = ev.target.closest('.stpb'); if (b) m42To(s, +b.dataset.k); });
    var tp = s.togglePlay; s.togglePlay = function () { if (!s.playing && s.stp === 4) { s.stp = 1; s.t = 0; s.stpNew = 0; s.renderRight(); } tp.call(s); };      /* ▶ スタートは、step① から step③ までを続けて見せる */
  },
  draw: function (s, ctx, W, H) { drawM42(s, ctx, W, H); },
  right: function (s, R) {
    var K = M42S[s.kind], nx = ['step① を見る', 'step② へ進む', 'step③ へ進む', 'step④ へ進む'], q = m42q(s), r = q.r / RAD;
    R.innerHTML = mathify('<div class="qcard"><div class="qhead"><p class="qt">' + (s.kind === 're' ? '反射' : '屈折') + 'の法則を導く</p><span class="stpgo" role="group" aria-label="開く段">' + [1, 2, 3, 4].map(function (k) { return '<button type="button" class="b stpb' + (s.stp >= k ? ' on' : '') + '" data-k="' + k + '">step' + CIRC[k - 1] + '</button>'; }).join('<i aria-hidden="true"></i>') + '</span></div>' +
      K.t.map(function (h, n) { var k = n + 1; return '<div class="stpx' + (s.stp >= k ? ' on' : '') + (s.stpNew === k ? ' new' : '') + '"><div class="stpc"' + (s.stp >= k ? '' : ' aria-hidden="true"') + '>' + h.replace('%TRI%', m42Tri(q)) + '</div>' + (s.stp === k - 1 ? '<button type="button" class="b stpb big pushme" data-k="' + k + '">▶ ' + nx[n] + '</button>' : '') + '</div>'; }).join('') +
      m3Now('<span class="nw">$\\theta' + (q.rf ? '_1' : '') + '=' + Math.round(s.v.i) + '\\degree$</span>、' + (q.rf ? '<span class="nw">$\\dfrac{v_1}{v_2}=\\sqrt2$</span>、<span class="nw">$\\theta_2=' + (Math.abs(r - Math.round(r)) < 1e-6 ? Math.round(r) : fmt(r, 1)) + '\\degree$</span>' : '<span class="nw">$\\theta\'=' + Math.round(s.v.i) + '\\degree$</span>')) + '</div>');
  }
};
/* step④：図の中の 2 つの三角形だけを取り出して、左右に並べる（2026-12-30 千葉さん）。反射：左 △ACD、右 △DBA（合同。等しい辺 AC・DB に印）、屈折：左 △ABD、右 △ACD。形・色・角の色は、左の図と同じで、入射角といっしょに変わる */
function m42Tri(q) {
  var W = 196, L = 124, x0 = 36, S = L / q.L, hB = q.B[1] * S, hC = Math.abs(q.C[1]) * S, H = (q.rf ? hB + hC : Math.max(hB, hC)) + 62, yAD = q.rf ? hB + 30 : H - 32,      /* yAD：AD の高さ。左右の三角形で同じ（2026-12-30 千葉さん） */
     n = function (v) { return v.toFixed(1); };
  var tri = function (V, nm, dn, fill, side, ang, atA, col, lab) {      /* V：直角の頂点、dn：下向き、atA：角が A にある */
    var y0 = yAD, A = [x0, y0], D = [x0 + L, y0], v = [x0 + V[0] * S, y0 - V[1] * S], u = function (p, r) { var l = Math.hypot(r[0] - p[0], r[1] - p[1]); return [(r[0] - p[0]) / l, (r[1] - p[1]) / l]; }, a = u(v, A), d = u(v, D), sd = atA ? D : A, m = [(v[0] + sd[0]) / 2, (v[1] + sd[1]) / 2], w = u(v, sd), o = atA ? 1 : -1, nv = [Math.abs(w[1]) * o, (dn ? 1 : -1) * Math.abs(w[0])], c = atA ? A : D, e = u(c, v), f = [atA ? 1 : -1, 0], R = 26, G = R + ((atA ? q.i : q.r) < 0.62 ? 20 : 12), bx = u([0, 0], [e[0] + f[0], e[1] + f[1]]), k = 9, tk = 6, sy = dn ? 1 : -1;
    return '<svg viewBox="0 0 ' + W + ' ' + n(H) + '" role="img" aria-label="直角三角形 ' + nm + '"><path d="M' + [A, v, D].map(function (p) { return n(p[0]) + ' ' + n(p[1]); }).join('L') + 'Z" fill="' + fill + '" stroke="#14171c" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M' + n(v[0]) + ' ' + n(v[1]) + 'L' + n(sd[0]) + ' ' + n(sd[1]) + '" stroke="' + M3C.sel + '" stroke-width="3.4"/>' +
      '<path d="M' + n(v[0] + a[0] * k) + ' ' + n(v[1] + a[1] * k) + 'L' + n(v[0] + (a[0] + d[0]) * k) + ' ' + n(v[1] + (a[1] + d[1]) * k) + 'L' + n(v[0] + d[0] * k) + ' ' + n(v[1] + d[1] * k) + '" fill="none" stroke="#14171c" stroke-width="1.4"/>' +
      (q.rf ? '' : '<path d="M' + n(m[0] - w[1] * tk) + ' ' + n(m[1] + w[0] * tk) + 'L' + n(m[0] + w[1] * tk) + ' ' + n(m[1] - w[0] * tk) + '" stroke="#14171c" stroke-width="2.4"/>') +
      '<path d="M' + n(c[0]) + ' ' + n(c[1]) + 'L' + n(c[0] + f[0] * R) + ' ' + n(c[1]) + 'A' + R + ' ' + R + ' 0 0 ' + (!!atA === !!dn ? 1 : 0) + ' ' + n(c[0] + e[0] * R) + ' ' + n(c[1] + e[1] * R) + 'Z" fill="' + col + '" fill-opacity=".28" stroke="' + col + '" stroke-width="2"/>' +
      m3FigSym(c[0] + bx[0] * G, c[1] + bx[1] * G + 5, ang[0], ang[1], '', col) + m3FigSym(m[0] + nv[0] * 16, m[1] + nv[1] * 14 + 5, side[0], side[1], atA ? 'start' : 'end', '#a8560a').replace('</text>', (side[1] ? '<tspan dy="-4">t</tspan>' : '') + '</text>') +
      '<text x="' + (x0 - 9) + '" y="' + n(y0 - sy * 14 + 5) + '" text-anchor="middle">A</text><text x="' + (x0 + L + 9) + '" y="' + n(y0 - sy * 14 + 5) + '" text-anchor="middle">D</text><text x="' + n(v[0]) + '" y="' + n(v[1] + sy * 13 + 5) + '" text-anchor="middle">' + lab + '</text><text x="' + (x0 + L / 2) + '" y="' + n(y0 - sy * 14 + 5) + '" text-anchor="middle" style="font-size:11.5px;fill:#3a414c">共通</text></svg>';
  };
  var ab = function (nm, sd, an) { return tri(q.B, nm, 0, M4C.tri1, sd, an, 1, M3C.i, 'B'); }, ac = function (sd, an) { return tri(q.C, 'ACD', q.rf, M4C.tri2, sd, an, 0, M3C.j, 'C'); };
  return '<div class="tripair">' + (q.rf ? ab('ABD', ['v', '1'], ['θ', '1']) + ac(['v', '2'], ['θ', '2']) : ac(['vt', ''], ['θ′', '']) + ab('DBA', ['vt', ''], ['θ', ''])) + '</div>';
}
/* 記号：反射は θ・θ′、屈折は θ₁・θ₂（2026-12-27 千葉さん） */
function m42Lab(s) { s.kSeg.sync(); s.L.querySelector('.vrow[data-k="i"] .vl').innerHTML = mathify('入射角 $\\theta' + (s.kind === 'rf' ? '_1' : '') + '$'); }
function m42To(s, k) {
  var T = m42T(s); s.stp = k; s.stpNew = k; s.endWindow(); s.playing = false; s.ended = false;
  if (k < 4) s.playWindow([0, T.a, T.b][k - 1], [T.a, T.b, T.c][k - 1], m1Rate(s)); else s.t = T.b; s.syncPlayLabel(); s.draw(); s.renderRight(); s.stpNew = 0;
  var n = s.Rdyn.querySelector('.stpgo .stpb[data-k="' + k + '"]'); if (n) n.focus({ preventScroll: true });
}
/* 時間の区切り。d0：最初に波面が図の外（左上）にある距離、a：A が着く、b：B が D に着く、c：波面 DC が z = 2.0 cm ぶん進み終わる */
function m42T(s) { var i = s.v.i * RAD, d0 = 2.8 * Math.sin(i) + (s.kind === 'rf' ? 4.5 : 6.2) * Math.cos(i), a = +(d0 / M3.v).toFixed(4), b = +(a + M4.s2.AD * Math.sin(i) / M3.v).toFixed(4); return { a: a, b: b, c: +(b + 0.1).toFixed(4) }; }
function m42Geo(W, rf) { var S = W / 10.6, lo = window.innerHeight < 560; if (lo) S = Math.min(S, (window.innerHeight - 100) / 8.2); return { W: W, S: S, h: Math.round(S * 8.2), cx: W / 2 - 2.7 * S, cy: S * (rf ? 4.4 : 6.1) }; }
function m42Ang(ctx, x, y, a0, a1, R, col, name, sm) { var q = Math.min(a0, a1), p = Math.max(a0, a1), m = (p + q) / 2, d = R + (sm ? 11 : 14); ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, q, p); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, y, R, q, p); ctx.stroke(); ctx.restore(); sym(ctx, name.replace(/\d/, ''), x + d * Math.cos(m), y + d * Math.sin(m), { size: sm ? 15 : 19, color: col, sub: name.replace(/\D/g, '') }); }
function m42Sq(ctx, x, y, ax, ay, bx, by, k) { ctx.save(); ctx.strokeStyle = '#14171c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + ax * k, y + ay * k); ctx.lineTo(x + (ax + bx) * k, y + (ay + by) * k); ctx.lineTo(x + bx * k, y + by * k); ctx.stroke(); ctx.restore(); }
function drawM42(s, ctx, W, H) {
  var T = m42T(s), g = m42Geo(W, s.kind === 'rf'), q = m42q(s), S = g.S, X = function (x) { return g.cx + x * S; }, Y = function (y) { return g.cy - y * S; }, P = function (p) { return { x: X(p[0]), y: Y(p[1]) }; }, t = s.t, sm = W < 480, GR = M2C.sum;
  if (s.playing && !s.inWindow) { var ph = t < T.a ? 1 : t < T.b ? 2 : 3; if (s.stp !== ph) { s.stp = ph; s.stpNew = ph; s.renderRight(); s.stpNew = 0; } }      /* ▶ スタートで続けて見るときは、右の段もいっしょに進む */
  var k = s.stp, si = q.si, ci = q.ci, A = P([0, 0]), B = P(q.B), C = P(q.C), D = P(q.D), ln = function (a, b, col, w, ds) { polyLine(ctx, [a, b], col, w, ds); }, nm = function (t, p, dx, dy, col) { label(ctx, t, p.x + dx, p.y + dy, { size: sm ? 14 : 17, bold: true, color: col || '#14171c' }); };
  var dA = Math.max(0, (T.a - t) * M3.v), u = clamp((t - T.a) / (T.b - T.a), 0, 1), z = clamp((t - T.b) / (T.c - T.b), 0, 1), on = t >= T.a - 1e-9, hitD = t >= T.b - 1e-9, last = k >= 4 || z >= 1 - 1e-9;
  ctx.fillStyle = '#eaf4fc'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = q.rf ? '#d9dee6' : '#d9c4a3'; ctx.fillRect(0, g.cy, W, H - g.cy);
  if (!q.rf) { ctx.fillStyle = '#8b6a43'; ctx.fillRect(0, g.cy, W, 5); } else ln({ x: 0, y: g.cy }, { x: W, y: g.cy }, '#69717d', 2);
  if (q.rf && sm) [['媒質 1', -44], ['速さ v₁', -30], ['媒質 2', 15], ['速さ v₂', 29]].forEach(function (r) { label(ctx, r[0], W - 6, g.cy + r[1], { size: 11, bold: true, align: 'right', color: COL.ink2 }); });
  else if (q.rf) { label(ctx, '媒質 1（速さ v₁）', W - 8, g.cy - 34, { size: sm ? 11 : 13, bold: true, align: 'right', color: COL.ink2 }); label(ctx, '媒質 2（速さ v₂）', W - 8, H - 16, { size: sm ? 11 : 13, bold: true, align: 'right', color: COL.ink2 }); }
  label(ctx, '境界面', W - 8, g.cy - 13, { size: sm ? 12 : 14, bold: true, align: 'right', color: q.rf ? '#14171c' : '#5d4425' });
  if (k >= 4) [[[A, B, D], M4C.tri1], [[A, C, D], M4C.tri2]].forEach(function (t) { ctx.fillStyle = t[1]; ctx.beginPath(); t[0].forEach(function (p, n) { if (n) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); ctx.fill(); });
  if (on) ln({ x: A.x, y: Y(q.rf ? 3.5 : 3.7) }, { x: A.x, y: Y(q.rf ? -3.4 : -0.5) }, '#14171c', 1.3, [10, 4, 2, 4]);
  /* 入射波の射線（波面の A・B の通ったあと）と、入射波の波面 */
  var a1 = [-dA * si, dA * ci], b1 = [q.B[0] + (u * q.BD - dA) * si, q.B[1] - (u * q.BD - dA) * ci];
  ln(P([-9 * si, 9 * ci]), P(a1), M3C.sel, 2.6); ln(P([q.B[0] - 9 * si, q.B[1] + 9 * ci]), P(b1), M3C.sel, 2.6);
  /* 2 本の矢印の先は、いつも同じ波面の上（波面 AB から同じ距離だけ手前。2026-12-29 千葉さん） */
  [[0, 0, (q.rf ? 1.0 : 1.35) + dA], [q.B[0], q.B[1], (q.rf ? 1.0 : 1.35) + dA]].forEach(function (p) { var hx = X(p[0] - p[2] * si), hy = Y(p[1] + p[2] * ci); m2Go4(ctx, hx - 14 * si, hy - 14 * ci, hx, hy, M3C.sel); });
  if (!on) { ln(P(a1), P(b1), GR, 4); if (t > 0) m42Sq(ctx, P(b1).x, P(b1).y, -si, -ci, -ci, si, 10); }
  else { ln(A, B, GR, u > 0 ? 2 : 4, u > 0 && k < 4 ? [7, 5] : null); m42Sq(ctx, B.x, B.y, -si, -ci, -ci, si, 10); }
  if (u > 0) {
    var y0 = q.rf ? 1 : -1, arc = function (x, r, col, w) { if (r < 0.02) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(X(x), g.cy, r * S, q.rf ? 0 : Math.PI, q.rf ? Math.PI : TAU); ctx.stroke(); ctx.restore(); };
    ctx.save(); if (z > 0) ctx.globalAlpha = 0.45; for (var n = 1; n < 6; n++) arc(q.L * n / 6, Math.max(0, u - n / 6) * q.AC, 'rgba(161,40,40,.55)', 1.4);      /* 途中の点：波面が着いてから広がる */
    arc(0, u * q.AC, '#a12828', 2.4); ctx.restore();
    if (!hitD) { ln(P([u * q.L, 0]), P(b1), GR, 4); var p2 = P(b1); ctx.fillStyle = GR; ctx.beginPath(); ctx.arc(p2.x, p2.y, 5, 0, TAU); ctx.fill(); }
    if (hitD) {
      var vt = function (a, b, tx, ox, oy) { var h = q.rf && a === B ? 0.5 : 0.68; m2Pill(ctx, tx, Math.min(a.x + (b.x - a.x) * h + ox, q.rf && a === A && k >= 4 ? A.x - 22 : 1e4), a.y + (b.y - a.y) * h + oy, sm ? 12 : 15, '#a8560a'); }, zz = k >= 4 ? 0 : z * 2 * (q.rf ? 1 / M4.s2.n : 1), mv = [zz * q.sr, -y0 * zz * q.cr];
      if (k >= 3) ln(D, C, GR, z > 0 ? 2 : 4, z > 0 ? [7, 5] : null);
      if (z > 0 && k < 4) ln(P([q.L + mv[0], mv[1]]), P([q.C[0] + mv[0], q.C[1] + mv[1]]), GR, 4);                /* 波面 DC が、少し進む */
      if (last && k >= 3) {                                                                                     /* 最後に射線 */
        var e = Math.max(1.0, zz + 0.7), e2 = e,      /* 反射波・屈折波の 2 本も、先は同じ波面の上 */
          f1 = P([q.C[0] + e * q.sr, q.C[1] - y0 * e * q.cr]), f2 = P([q.L + e2 * q.sr, -y0 * e2 * q.cr]); ln(A, f1, M3C.sel, 2.6); m2Go4(ctx, A.x, A.y, f1.x, f1.y, M3C.sel); m2Go4(ctx, D.x, D.y, f2.x, f2.y, M3C.sel);
      } else ln(A, C, '#a12828', 1.6, [5, 4]);
      if (k >= 3) { var dc = Math.hypot(D.x - C.x, D.y - C.y), ac = Math.hypot(C.x - A.x, C.y - A.y); m42Sq(ctx, C.x, C.y, (A.x - C.x) / ac, (A.y - C.y) / ac, (D.x - C.x) / dc, (D.y - C.y) / dc, 10); }
      vt(B, D, q.rf ? 'v₁t' : 'vt', sm ? 16 : 22, -8); vt(A, C, q.rf ? 'v₂t' : 'vt', sm ? -15 : -20, q.rf ? 2 : -6);
      if (k >= 3) nm('C', C, q.rf && sm && q.i > 0.55 ? -15 : -4, q.rf ? (sm && q.i > 0.55 ? 0 : 18) : -15);
      if (k === 3) { var c2 = P([(q.C[0] + q.L) / 2 + mv[0], q.C[1] / 2 + mv[1]]); var nt = (q.rf ? '屈折波' : '反射波') + 'の波面' + (z > 0 ? '' : ' DC'); m2Pill(ctx, nt, Math.min(c2.x + (sm ? 14 : 30), W - (sm ? 46 : 54) - (z > 0 ? 0 : sm ? 10 : 12)), c2.y + (q.rf ? 26 : -20), sm ? 11 : 13, '#14653a'); }
    }
  }
  if (t > 0 && !on) m2Pill(ctx, '入射波の波面', Math.max((P(a1).x + P(b1).x) / 2 + 0.9 * S, 70), Math.max(46, (P(a1).y + P(b1).y) / 2 + 0.55 * S), sm ? 11 : 13, '#14653a');
  if (on) { nm('B', B, 14, -8); nm('A', A, -14, q.rf ? 16 : 20); nm('D', D, 10, q.rf ? -13 : 20); }
  /* A・B は、step① で A が着いたときに初めて書く（2026-12-28 千葉さん） */
  /* 角 */
  var R = sm ? 24 : 36, n1 = q.rf ? 'θ1' : 'θ'; if (on) m42Ang(ctx, A.x, A.y, -Math.PI / 2 - q.i, -Math.PI / 2, R, M3C.i, n1, sm);
  if (k >= 4 && !q.rf) [[A, C], [B, D]].forEach(function (p) {      /* AC と BD は同じ長さ：線を横切る短い印（2026-12-30 千葉さん） */
    var l = Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y), ux = (p[1].x - p[0].x) / l, uy = (p[1].y - p[0].y) / l, mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2, h = sm ? 7 : 10; ln({ x: mx - uy * h, y: my + ux * h }, { x: mx + uy * h, y: my - ux * h }, '#fff', 6.5); ln({ x: mx - uy * h, y: my + ux * h }, { x: mx + uy * h, y: my - ux * h }, '#14171c', 3.4);
  });
  if (k >= 4) { m42Ang(ctx, A.x, A.y, -q.i, 0, R * 1.25, M3C.i, n1, sm); if (q.rf) { m42Ang(ctx, A.x, A.y, Math.PI / 2 - q.r, Math.PI / 2, R, M3C.j, 'θ2', sm); m42Ang(ctx, D.x, D.y, Math.PI - q.r, Math.PI, R * 1.5, M3C.j, 'θ2', sm); } else { m42Ang(ctx, A.x, A.y, -Math.PI / 2, -Math.PI / 2 + q.i, R * 0.8, M3C.j, 'θ′', sm); m42Ang(ctx, D.x, D.y, Math.PI, Math.PI + q.i, R * 1.25, M3C.j, 'θ′', sm); } }
  (on ? [A, B, D] : []).concat(hitD && k >= 3 ? [C] : []).forEach(function (p) { ctx.fillStyle = '#14171c'; ctx.beginPath(); ctx.arc(p.x, p.y, 3.6, 0, TAU); ctx.fill(); });
  /* 左下：線の色の意味（右上だと、点 B や波面の名前とぶつかる） */
  var lw = sm ? 62 : 74, ly = H - (sm ? 14 : 18); ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.roundRect(6, ly - 11, 2 * lw + 6, 22, 8); ctx.fill(); ctx.restore();
  [[GR, '波面'], [M3C.sel, '射線']].forEach(function (r, n) { var lx = 13 + n * lw; ln({ x: lx, y: ly }, { x: lx + 22, y: ly }, r[0], 4); label(ctx, r[1], lx + 28, ly, { size: sm ? 12 : 14, bold: true, align: 'left' }); });
  /* 図の左上の見出し（丸数字は右の step と同じ） */
  var tx = k ? CIRC[k - 1] + ' ' + M42S[s.kind].h[k - 1] : t > 0 ? '' : '▶ 波が左上から入射してくる'; if (tx) { var fz = sm ? 11.5 : 15; ctx.save(); ctx.font = '700 ' + fz + 'px ' + FONT; var tw = ctx.measureText(tx).width + 12; ctx.restore(); m2Pill(ctx, tx, 8 + tw / 2, sm ? 14 : 18, fz, k ? '#14171c' : '#a8560a'); }
}

/* =====================================================================
   ④-3 回折。すき間の各点から出る素元波（円い波）を足し合わせる
   ・u の位相は e^{iφ}（C = 実部、S = 虚部）。すき間 y' の素元波の寄与：(ik/2) H₁(kr) (x/r) dy'（H₁：1 次のハンケル関数。遠くでは 1/√r で弱まる円い波）
   ・障害物：さえぎられない平面波 −（障害物と同じ幅のすき間を通る波）
   ・板で反射する波は描かない
   ===================================================================== */
function m4J1Y1(x) {
  var y, p, q, z, a, J, r2pi = 0.636619772;
  if (x < 8) {
    y = x * x; J = x * (72362614232.0 + y * (-7895059235.0 + y * (242396853.1 + y * (-2972611.439 + y * (15704.48260 + y * (-30.16036606)))))) / (144725228442.0 + y * (2300535178.0 + y * (18583304.74 + y * (99447.43394 + y * (376.9991397 + y)))));
    p = x * (-0.4900604943e13 + y * (0.1275274390e13 + y * (-0.5153438139e11 + y * (0.7349264551e9 + y * (-0.4237922726e7 + y * 0.8511937935e4))))); q = 0.2499580570e14 + y * (0.4244419664e12 + y * (0.3733650367e10 + y * (0.2245904002e8 + y * (0.1020426050e6 + y * (0.3549632885e3 + y))))); return [J, p / q + r2pi * (J * Math.log(x) - 1 / x)];
  }
  z = 8 / x; y = z * z; a = x - 2.356194491; p = 1 + y * (0.183105e-2 + y * (-0.3516396496e-4 + y * (0.2457520174e-5 + y * (-0.240337019e-6)))); q = 0.04687499995 + y * (-0.2002690873e-3 + y * (0.8449199096e-5 + y * (-0.88228987e-6 + y * 0.105787412e-6))); r2pi = Math.sqrt(r2pi / x);
  return [r2pi * (Math.cos(a) * p - z * Math.sin(a) * q), r2pi * (Math.sin(a) * p + z * Math.cos(a) * q)];
}
var _m43T = {}, M43H = 0.01;
function m43Table(lam) { if (_m43T[lam]) return _m43T[lam]; var n = 1700, o = { re: new Float64Array(n), im: new Float64Array(n) }, k = TAU / lam; for (var i = 1; i < n; i++) { var r = i * M43H, h = m4J1Y1(k * r); o.re[i] = -k / 2 * h[1] / r; o.im[i] = k / 2 * h[0] / r; } o.re[0] = o.re[1]; o.im[0] = o.im[1]; return _m43T[lam] = o; }
/* 幅 a のすき間を通った波（x > 0）→ [C, S] */
function m43Gap(lam, a, x, y) {
  x = Math.max(x, 0.09); var T = m43Table(lam), N = Math.max(14, Math.ceil(a / 0.05)), dy = a / N, C = 0, S = 0; for (var n = 0; n < N; n++) { var r = Math.hypot(x, y + a / 2 - (n + 0.5) * dy) / M43H, i = Math.min(1698, Math.floor(r)), f = r - i; C += T.re[i] + (T.re[i + 1] - T.re[i]) * f; S += T.im[i] + (T.im[i + 1] - T.im[i]) * f; } return [C * x * dy, S * x * dy];
}
function m43Psi(q, x, y) { var k = TAU / q.lam, p; if (x < 0) return [Math.cos(k * x), Math.sin(k * x)]; p = m43Gap(q.lam, q.a, x, y); return q.ob ? [Math.cos(k * x) - p[0], Math.sin(k * x) - p[1]] : p; }
/* すき間から距離 r の円の上で、いちばん大きい振幅。遠い波の色がうすくならないように、色はこの値との比でぬる（向きによる強さのちがいは、そのまま残る） */
var _m43R = {};
function m43Ref(q, r) {
  var key = q.lam + '_' + q.a, T = _m43R[key], i, d; if (!T) { T = _m43R[key] = []; for (i = 0; i <= 48; i++) { var m = 1e-3; for (d = 0; d <= 80; d += 8) { var p = m43Gap(q.lam, q.a, Math.max(0.1, i / 4) * Math.cos(d * RAD), Math.max(0.1, i / 4) * Math.sin(d * RAD)); m = Math.max(m, Math.hypot(p[0], p[1])); } T.push(m); } }
  i = Math.min(47.99, r * 4); d = Math.floor(i); return T[d] + (T[d + 1] - T[d]) * (i - d);
}
function m43q(s) { return { ob: s.ob, a: s.v.a, lam: s.v.lam, T: s.v.lam / M3.v }; }
DEFS.m4s3 = {
  id: 'm4s3', mode: 'mode4', num: 3,
  title: '回折', short: '回折',
  desc: '波が、障害物の後ろに回りこむ現象を<b>回折</b>という。<span class="todo">すき間の幅と波長を変えて、どんなときに大きく回りこむか調べよう。</span>',
  strobe: false, baseRate: 0.1,
  vars: [{ k: 'a', label: 'すき間の幅', aria: 'すき間の幅', stops: [0.5, 1.0, 2.0, 3.0, 4.0, 6.0], tu: 'cm', def: 2.0, fmt: function (x) { return fmt(x, 1) + ' cm'; } }, { k: 'lam', label: '波長 $\\lambda$', aria: '波長', stops: [0.8, 1.0, 1.5, 2.0, 3.0], tu: 'cm', def: 2.0, fmt: function (x) { return fmt(x, 1) + ' cm'; } }],
  init: function (s) { s.ob = false; s.show = 'f'; s.hw = false; },
  onDefaults: function (s) { m43Sync(s); },
  onChanged: function () { return 'keepT'; },
  tEnd: function () { return M3.tEnd; },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function (s, w) { return m43Geo(w).h; },
  afterBuild: function (s) {
    s.L.closest('.sec').classList.add('m3sec'); var r = el('div', 'kindrow'); s.L.insertBefore(r, s.L.querySelector('.ctrls'));
    s.kSeg = segBtns(r, 'すき間・障害物の切りかえ', [[false, 'すき間'], [true, '障害物']], function () { return s.ob; }, function (x) { s.ob = x; m43Sync(s); s.draw(); s.renderRight(); });
    s.wSeg = segBtns(el('div'), '波面・射線の表示', [['f', '波面'], ['r', '射線'], ['b', '両方']], function () { return s.show; }, function (x) { s.show = x; m43Sync(s); s.draw(); });
    s.bHw = el('button', 'b chkb ovb', '素元波'); s.bHw.type = 'button'; s.bHw.addEventListener('click', function () { s.hw = !s.hw; m43Sync(s); s.draw(); }); viewPanel(s, [['波面と射線', [s.wSeg]], ['ホイヘンスの原理', [s.bHw]]]);
    slowNote(s, '※ 実際の約 1/10 の速さで描いている。白い線は、山の波面。すき間から遠い波は弱くなるので、色をそろえて描いている。'); m43Sync(s);
  },
  draw: function (s, ctx, W, H) { drawM43(s, ctx, W, H); },
  right: function (s, R) {
    var q = m43q(s), n = q.a / q.lam, big = n < 1.01, w = q.ob ? '障害物' : 'すき間';
    R.innerHTML = mathify('<div class="qcard"><p class="qt">回折の大きさを決めるもの</p><p class="keybox">' + w + 'の幅が、波長と同じくらいか、それより小さいと、大きく回りこむ</p>' +
      m3Now('<span class="nw">' + w + 'の幅 $' + fmt(q.a, 1) + '$ cm</span>、<span class="nw">波長 $' + fmt(q.lam, 1) + '$ cm</span>') + '<p>' + w + 'の幅は、波長の <b>$' + sig(n, 2) + '$ 倍</b>。' + (q.ob ? (n < 0.51 ? '波は障害物の後ろに大きく回りこみ、影がほとんどできない。' : big ? '波は障害物の後ろに大きく回りこみ、影はうすい。' : n < 2.6 ? '波は障害物の後ろに回りこむが、影も少しできる。' : '障害物の後ろに、波の弱い所（影）がはっきりできる。') : (big ? '波はすき間を通ったあと、円く大きく広がる。' : n < 2.6 ? '波はまっすぐ進む部分と、横に広がる部分がある。' : '波はほとんどまっすぐ進み、すき間の端で少し回りこむ。')) + '</p></div>' +
      '<div class="qcard"><p class="qt">ホイヘンスの原理で考える</p><p>' + (q.ob ? '障害物にさえぎられなかった波面の各点から素元波が出る。障害物の端の近くから出た素元波が、後ろ側に広がる。' : 'すき間の所の波面の各点から、素元波が出る。すき間が狭いと、1 つの点から出た波のように円く広がる。すき間が広いと、多くの素元波に共通に接する、まっすぐな波面ができる。') + '</p>' +
      '<p>この図は、素元波をすべて重ね合わせて計算している。</p></div>');
  }
};
function m43Sync(s) { s.kSeg.sync(); s.wSeg.sync(); setChk(s.bHw, s.hw); s.sl.a.row.querySelector('.vl').textContent = s.ob ? '障害物の幅' : 'すき間の幅'; s.cv.setAttribute('aria-label', (s.ob ? '障害物' : 'すき間') + 'の後ろに回りこむ波'); }
function m43Geo(W) { var lo = window.innerHeight < 560, S = W / 11.4; if (lo) S = Math.min(S, (window.innerHeight - 90) / 7.6); return { W: W, h: Math.round(S * 7.6), S: S, cx: W * 0.26, cy: S * 3.8 }; }
/* 射線：エネルギーの流れ（位相の進む向き）にそってたどる */
function m43Rays(q) {
  var o = [], ys = [], i, st = 0.08; if (q.ob) for (i = -4; i <= 4; i++) ys.push(i * 0.95); else for (i = -3; i <= 3; i++) ys.push(i / 3 * q.a / 2 * 0.86);
  ys.forEach(function (y) {
    if (q.ob && Math.abs(y) <= q.a / 2) { o.push({ in: y, hit: true, pts: [] }); return; } var x = 0.1, p = [[x, y]], yy = y; for (var n = 0; n < 150 && x < 8.4 && x > 0 && Math.abs(yy) < 4.4; n++) {
      var e = 0.02, a = m43Psi(q, x, yy), b = m43Psi(q, x + e, yy), c = m43Psi(q, x, yy + e), gx = a[0] * (b[1] - a[1]) - a[1] * (b[0] - a[0]), gy = a[0] * (c[1] - a[1]) - a[1] * (c[0] - a[0]), L = Math.hypot(gx, gy); if (L < 1e-12) break; x += st * gx / L; yy += st * gy / L; p.push([x, yy]);
    } o.push({ in: y, pts: p });
  }); return o;
}
function drawM43(s, ctx, W, H) {
  var g = m43Geo(W), q = m43q(s), X = m3X(g), Y = m3Y(g), key = [q.ob, q.a, q.lam].join(), i, bx = X(0); ctx.clearRect(0, 0, W, H);
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, g.W, g.h, 12); ctx.clip();
  var F = m3Field(s, ctx, g, q.T, { key: key, amp: 1.05, step: 3, fn: function (x, y) { var p = m43Psi(q, x, y), A = Math.max(1e-4, Math.hypot(p[0], p[1])), k = x <= 0 || q.ob ? 1 : Math.pow(A / m43Ref(q, Math.hypot(x, y)), M4.s3.gam) / A; _wc = p[0] * k; _ws = p[1] * k; } });
  if (s.show === 'r') m3Veil(ctx, g); else m43Crest(ctx, g, F, TAU * s.t / q.T, bx);
  if (s.hw) {                                              /* 素元波の山と、その中心 */
    var pts = [], m; if (q.ob) for (i = 0; i < 5; i++) [1, -1].forEach(function (k) { var y = q.a / 2 + 0.15 + i * 0.8; if (y < 4) pts.push(k * y); }); else { m = Math.max(1, Math.min(9, Math.round(q.a / 0.5) + 1)); for (i = 0; i < m; i++) pts.push(m === 1 ? 0 : (i / (m - 1) - 0.5) * q.a * 0.92); }
    ctx.save(); ctx.beginPath(); ctx.rect(bx, 0, g.W, g.h); ctx.clip(); ctx.strokeStyle = 'rgba(255,214,70,.95)'; ctx.lineWidth = 1.2; pts.forEach(function (y) { m3Crests(s.t, q.T, q.lam, 0.05, Math.max(3.2, q.lam * 1.6)).forEach(function (r) { ctx.globalAlpha = clamp(1.25 - r / Math.max(3.4, q.lam * 1.7), 0.15, 1); ctx.beginPath(); ctx.arc(bx, Y(y), r * g.S, 0, TAU); ctx.stroke(); }); }); ctx.restore();
    pts.forEach(function (y) { ctx.fillStyle = M4C.pt; ctx.strokeStyle = '#14171c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(bx, Y(y), 4, 0, TAU); ctx.fill(); ctx.stroke(); });
  }
  if (s.show !== 'f') {
    if (!s._ry || s._ry.key !== key) s._ry = { key: key, r: m43Rays(q) };
    s._ry.r.forEach(function (r) { var a = [{ x: 0, y: Y(r.in) }, { x: bx, y: Y(r.in) }], c = r.pts.map(function (p) { return { x: X(p[0]), y: Y(p[1]) }; }), all = a.concat(c); polyLine(ctx, all, 'rgba(255,255,255,.8)', 4); polyLine(ctx, all, M3C.ray, 1.7);
      [[a, 0.55], [c, 0.62]].forEach(function (t) { var z = t[0]; if (z.length < 2) return; var n = z.length === 2 ? 1 : Math.floor(z.length * t[1]), p = z.length === 2 ? { x: z[0].x + (z[1].x - z[0].x) * t[1], y: z[0].y } : z[n], b = z.length === 2 ? z[0] : z[n - 1], an = Math.atan2(p.y - b.y, p.x - b.x); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(an); ctx.fillStyle = M3C.ray; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -5.5); ctx.lineTo(-5, 5.5); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }); });
  }
  /* 板 */
  ctx.fillStyle = '#7a5a34'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; (q.ob ? [[-q.a / 2, q.a / 2]] : [[q.a / 2, 5], [-5, -q.a / 2]]).forEach(function (b) { ctx.beginPath(); ctx.rect(bx - 5, Y(b[1]), 10, Y(b[0]) - Y(b[1])); ctx.fill(); ctx.stroke(); });
  /* 幅 */
  var dx = bx - 18; if (q.a * g.S > 14) { polyLine(ctx, [{ x: dx, y: Y(q.a / 2) }, { x: dx, y: Y(-q.a / 2) }], 'rgba(255,255,255,.9)', 5); dimV(ctx, dx, Y(q.a / 2), Y(-q.a / 2), '#14171c', '', -1); } m2Pill(ctx, fmt(q.a, 1) + ' cm', Math.max(27, dx - 26), Y(0), W < 480 ? 11 : 12.5, '#14171c');
  ctx.restore();
}
/* 山の波面：u が最大になる所（u の位相が π/2）をつないだ線。計算した場から等高線で引く */
function m43Crest(ctx, g, F, w, bx) {
  var nx = F.nx, ny = F.ny, C = F.C, S = F.S, sw = Math.sin(w), cw = Math.cos(w), sx = g.W / nx, sy = g.h / ny, d = 2, ib = bx / sx - 0.5; ctx.save(); ctx.strokeStyle = M3C.front; ctx.lineWidth = 2; ctx.beginPath();
  for (var j = 0; j + d < ny; j += d) for (var i = 0; i + d < nx; i += d) {
    if (i <= ib && i + d > ib) continue; var id = [j * nx + i, j * nx + i + d, (j + d) * nx + i + d, (j + d) * nx + i], B = [], ok = true, k, p = [];
    for (k = 0; k < 4; k++) { var c = C[id[k]], z = S[id[k]], a = sw * c - cw * z; B.push(cw * c + sw * z); if (a < 0.3) { ok = false; break; } } if (!ok) continue;
    for (k = 0; k < 4; k++) { var b0 = B[k], b1 = B[(k + 1) % 4]; if ((b0 > 0) !== (b1 > 0)) { var f = b0 / (b0 - b1), q0 = [[0, 0], [d, 0], [d, d], [0, d]][k], q1 = [[0, 0], [d, 0], [d, d], [0, d]][(k + 1) % 4]; p.push([(i + 0.5 + q0[0] + (q1[0] - q0[0]) * f) * sx, (j + 0.5 + q0[1] + (q1[1] - q0[1]) * f) * sy]); } }
    if (p.length === 2) { ctx.moveTo(p[0][0], p[0][1]); ctx.lineTo(p[1][0], p[1][1]); }
  }
  ctx.stroke(); ctx.restore();
}
