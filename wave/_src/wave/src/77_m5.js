/* ===== 77_m5.js ===== */
/* =========================================================================
   77_m5.js … 章 ⑤ ドップラー効果　⑤-1 波源が動く／⑤-2 観測者も動く
   ・水面の波：f = 10 Hz、波の速さ V = 20 cm/s（止まった波源なら λ = 2.0 cm）。長さは cm
   ・場所 (x, y)、時刻 t の変位 u = sin 2πft′。t′：そこに今着いた波が波源を出た時刻。|r − r_S(t′)| = V(t − t′) を解いて出す（近似なし。波の減衰は考えない）
   ・山の波面：山を出した時刻 t′n = (n + 1/4)/f の波源の位置を中心とする、半径 V(t − t′n) の円
   ・音は、もとの振動数 400 Hz を同じ比で変えて鳴らす（押したときだけ）
   ========================================================================= */
'use strict';
var M5 = { f: 10, V: 20, L: 20, x0: -6.5, Hz: 400 };       /* L：図の横はば */
var M5C = { cone: '#ffd21f', front: '#c0392b', back: '#1663b5' };
/* 波源から見た位置 D = (dx, dy) に今着いている波の、出てからの時間 τ。波より速い波源では 2 つある（円すいの外は 0 個） */
function m5Tau(dx, dy, vS, o) {
  var V = M5.V, d2 = dx * dx + dy * dy, a = V * V - vS * vS, b = dx * vS, q; o.n = 0;
  if (Math.abs(a) < 1e-6) { if (b < -1e-9) { o.a = -d2 / (2 * b); o.n = 1; } return; }
  q = b * b + a * d2; if (q < 0) return; q = Math.sqrt(q);
  if (a > 0) { o.a = (b + q) / a; o.n = 1; } else if (b < 0) { o.a = (b + q) / a; o.b = (b - q) / a; o.n = 2; }
}
/* 変位。old：true なら、ずっと前から波を出していた（⑤-2） */
var _m5o = { n: 0, a: 0, b: 0 };
function m5U(x, y, t, x0, vS, old) { var o = _m5o, u = 0; m5Tau(x - x0 - vS * t, y, vS, o); if (o.n > 0 && (old || o.a <= t)) u += Math.sin(TAU * M5.f * (t - o.a)); if (o.n > 1 && (old || o.b <= t)) u += Math.sin(TAU * M5.f * (t - o.b)); return u; }
var _m5s = null;
function m5Field(ctx, g, t, x0, vS, old) {
  var st = 3, nx = Math.round(g.W / st), ny = Math.round(g.h / st), d = waterBuf(nx, ny), L = waterLUT(), n = 0, o = _m5o, i, j, f = M5.f, sup = vS >= M5.V, amp = sup ? 1.7 : 1.1, xs = x0 + vS * t;
  if (!_m5s) { _m5s = new Float32Array(1025); for (i = 0; i <= 1024; i++) _m5s[i] = Math.sin(TAU * i / 1024); }
  for (j = 0; j < ny; j++) { var y = (g.cy - (j + 0.5) * g.h / ny) / g.S; for (i = 0; i < nx; i++) {
    var u = 0, p; m5Tau(((i + 0.5) * g.W / nx - g.cx) / g.S - xs, y, vS, o);
    if (o.n > 0 && (old || o.a <= t)) { p = f * (t - o.a); u = _m5s[(p - Math.floor(p)) * 1024 | 0]; } if (o.n > 1 && (old || o.b <= t)) { p = f * (t - o.b); u += _m5s[(p - Math.floor(p)) * 1024 | 0]; }
    p = 256.5 + 256 * u / amp; d[n++] = L[p < 0 ? 0 : p > 512 ? 512 : p | 0];
  } }
  waterPut(ctx, 0, 0, g.W, g.h);
}
/* 山の波面。[{ x（中心）, r, te }]、新しい順 */
function m5Crests(t, x0, vS, rmax, old) { var o = [], n = Math.floor(M5.f * t - 0.25 + 1e-9); for (; ; n--) { var te = (n + 0.25) / M5.f, r = M5.V * (t - te); if ((!old && te < 0) || r > rmax || o.length > 60) break; o.push({ x: x0 + vS * te, r: r, te: te }); } return o; }
function m5Geo(W, cut) { var lo = window.innerHeight < 560, h = lo ? clamp(window.innerHeight - (cut ? 200 : 120), 150, 260) : Math.round(clamp(W * (cut ? 0.5 : 0.56), 190, 380)), c = cut ? (lo ? 92 : 128) : 0; return { W: W, h: h, c: c, gap: 10, H: h + (cut ? 10 + c : 0), S: W / M5.L, cx: W / 2, cy: h / 2 }; }
function m5Lam(vS) { return { f: (M5.V - vS) / M5.f, b: (M5.V + vS) / M5.f }; }
/* 動く向きの矢印（波源の上） */
function m5Vel(ctx, x, y, v, name, col) { if (Math.abs(v) < 1e-9) return; var L = Math.min(56, 14 + Math.abs(v) * 2.6), d = v > 0 ? 1 : -1; polyLine(ctx, [{ x: x, y: y }, { x: x + d * (L - 6), y: y }], 'rgba(255,255,255,.9)', 7); m2Go4(ctx, x, y, x + d * L, y, col, 4); m2Tag(ctx, 'v', name, x + d * (L * 0.5), y - 19, 1e4, 1e4); }

/* =====================================================================
   ⑤-1 波源が動く
   ===================================================================== */
var M51 = { r: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5], b: [[0, '0'], [0.1, '0.1V'], [0.3, '0.3V'], [0.6, '0.6V'], [1.5, '1.5V']] };
function m51q(s) { var vS = +(s.v.k * M5.V).toFixed(6); return { k: s.v.k, vS: vS, x0: s.v.k ? M5.x0 : 0, L: m5Lam(vS) }; }
DEFS.m5s1 = {
  id: 'm5s1', mode: 'mode5', num: 1,
  title: '波源が動くとき', short: '波源が動くとき',
  desc: '波源が動きながら波を出すと、前と後ろで波長が変わる。<span class="todo">スタートを押して波面の間隔を見よう。次に波源の速さを変えて、波源の前（右）と後ろ（左）の波長を比べよう。</span>',
  noReal: true, strobe: false, baseRate: 0.1,
  vars: [{ k: 'k', label: '波源の速さ $v_\\mathrm{S}$', aria: '波源の速さ', stops: M51.r, def: 0.3, fmt: function (x) { return x === 0 ? '0（止まっている）' : (x === 1 ? '' : fmt(x, 1)) + '$V$ = ' + fmt(x * M5.V, x * M5.V < 10 ? 1 : 0) + ' cm/s'; } }],
  init: function (s) { s.dim = 2; s.wf = true; s.cam = { az: 0, el: 24 }; },
  onDefaults: function (s) { m51Sync(s); s.resize(); },
  onChanged: function (s) { m51Snd(s); m51Sync(s); return 'keepT'; },
  tEnd: function (s) { return s.v.k ? Math.min(1.2, +(14.7 / (s.v.k * M5.V)).toFixed(2)) : 1.2; }      /* 波源が図の右はしに着くまで */,
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function (s, w) { return m5Geo(w, true).H; },
  afterBuild: function (s) {
    s.L.closest('.sec').classList.add('m3sec');
    var q = el('div', 'quick'); q.appendChild(el('span', 'seglbl', mathify('$v_\\mathrm{S}$ を選ぶ'))); s.kB = M51.b.map(function (b) { var e = el('button', 'b', mathify(b[0] ? '$' + b[1] + '$' : '$0$')); e.type = 'button'; e.addEventListener('click', function () { s.v.k = b[0]; s.syncSliders(true); s.changed('k'); s.resetT(); s.togglePlay(); }); q.appendChild(e); return e; }); s.varbox.appendChild(q);
    var d = el('div', 'dimrow'); s.cw.insertAdjacentElement('beforebegin', d);
    s.dSeg = segBtns(d, '2・3 次元の切りかえ', [[2, '2 次元（水面）'], [3, '3 次元（音）']], function () { return s.dim; }, function (x) { s.dim = x; m51Sync(s); s.draw(); s.renderRight(); }); s.dSeg.classList.add('dim');
    s.bWf = m3Chk(d, s, 'wf', '山の波面', null); d.appendChild(s.bDef); s.row1b.hidden = true;
    /* 音 */
    var a = el('div', 'sndrow'); s.cw.insertAdjacentElement('afterend', a); a.appendChild(el('span', 'seglbl', '音にすると（もとの音 400 Hz）'));
    s.sB = [['f', '🔊 前方で聞く'], ['o', '🔊 止まっている波源'], ['b', '🔊 後方で聞く']].map(function (b) { var e = el('button', 'b', b[1]); e.type = 'button'; e.dataset.s = b[0]; e.addEventListener('click', function () { s.snd = s.snd === b[0] ? null : b[0]; m51Snd(s, true); }); a.appendChild(e); return e; });
    AUDIO.onChange(function (o) { if (o !== 'm5s1') { s.snd = null; } m51Sync(s); });
    attachCam(s.cv, s.cam, function () { if (s.dim === 3) s.draw(); }); s.cv.classList.remove('cam3d');
    slowNote(s, '※ 水面の波は、実際の約 1/10 の速さで描いている。'); m51Sync(s);
  },
  sync: function (s) { m51Sync(s); },
  draw: function (s, ctx, W, H) {
    var g = m5Geo(W, true); ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, g.h, 12); ctx.clip(); if (s.dim === 3) m51Ball(s, ctx, g); else m51Top(s, ctx, g); ctx.restore(); m51Cut(s, ctx, g);
  },
  right: function (s, R) {
    var q = m51q(s), L = q.L, sup = q.k > 1, eq = q.k === 1, row = function (n, l, f) { return '<tr><th>' + n + '</th><td>' + l + '</td><td>' + f + '</td></tr>'; }, V = M5.V;
    R.innerHTML = mathify('<div class="qcard"><p class="qt">波源が動くときの波長と振動数</p><p>波の速さ $V$ は、波源が動いても変わらない。1 周期の間に波源が $v_\\mathrm{S}T$ だけ進むので、前方の波長は縮み、後方の波長はのびる。</p>' +
      '<div class="qeq">$$\\text{前方}\\quad\\lambda\'=\\frac{V-v_\\mathrm{S}}{f}$$</div><div class="qeq key">$$f\'=\\frac{V}{\\lambda\'}=\\frac{V}{V-v_\\mathrm{S}}f$$</div><p>後方では、$v_\\mathrm{S}$ の符号が逆になり、$\\lambda\'=\\dfrac{V+v_\\mathrm{S}}{f}$、$f\'=\\dfrac{V}{V+v_\\mathrm{S}}f$</p>' +
      '<table class="reltab m3t"><thead><tr><th>この図</th><th>波長</th><th>振動数</th></tr></thead><tbody>' + row('波源', '$2.0$ cm', '$10$ Hz') + (sup || eq ? row('前方', '波は先に行けない', '―') : row('前方', '$' + fmt(L.f, 1) + '$ cm', '$' + sig(V / L.f, 2) + '$ Hz')) + row('後方', '$' + fmt(L.b, 1) + '$ cm', '$' + fmt(V / L.b, 1) + '$ Hz') + '</tbody></table>' +
      '<p>波の速さ $V=20$ cm/s は、前方も後方も同じ。</p></div>' +
      '<div class="qcard"><p class="qt">波源が波より速いとき（衝撃波）</p><p>$v_\\mathrm{S}>V$ では、波源が自分の出した波面を追いこす。波面が V 字の線（空間では円すい面）の上に重なり、強い波になる。これを<b>衝撃波</b>という。</p><div class="qeq">$$\\sin\\theta=\\frac{V}{v_\\mathrm{S}}$$</div><p>' + (sup ? m3Now('<span class="nw">$\\sin\\theta=\\dfrac{1}{' + fmt(q.k, 1) + '}$</span>、<span class="nw">$\\theta=' + Math.round(Math.asin(1 / q.k) / RAD) + '\\degree$</span>') : '超音速で飛ぶ飛行機から聞こえる大きな音は、この衝撃波である。') + '</p></div>');
  }
};
function m51Sync(s) {
  if (!s.bWf) return; s.dSeg.sync(); setChk(s.bWf, s.wf); s.bWf.style.visibility = s.dim === 3 ? 'hidden' : ''; s.kB.forEach(function (b, i) { b.classList.toggle('on', Math.abs(M51.b[i][0] - s.v.k) < 1e-9); }); s.cv.style.touchAction = s.dim === 3 ? 'none' : 'pan-y'; s.cv.style.cursor = s.dim === 3 ? 'grab' : 'default';
  s.sB.forEach(function (b) { b.classList.toggle('on', s.snd === b.dataset.s && AUDIO.owner() === 'm5s1'); b.setAttribute('aria-pressed', b.classList.contains('on') ? 'true' : 'false'); if (b.dataset.s === 'f') { b.disabled = s.v.k >= 1; if (b.disabled) b.dataset.why = '波源が波と同じ速さか、それより速いので、波は波源の前に出られない。'; else delete b.dataset.why; } }); s.cv.setAttribute('aria-label', s.dim === 3 ? '空間に広がる波を、半分に切って見た図' : '水面を上から見た図');
}
function m51Hz(s) { return s.snd === 'f' ? M5.Hz / (1 - s.v.k) : s.snd === 'b' ? M5.Hz / (1 + s.v.k) : M5.Hz; }
function m51Snd(s, press) { if (!s.snd) { if (AUDIO.owner() === 'm5s1') AUDIO.stop(); m51Sync(s); return; } if (s.snd === 'f' && s.v.k >= 1) { s.snd = null; AUDIO.stop(); return; } if (press || AUDIO.owner() === 'm5s1') { var k = s.snd; AUDIO.play('m5s1', [{ f: m51Hz(s), amp: 1 }], 0.7); s.snd = k; } m51Sync(s); }
/* 衝撃波の線：波源から後ろへ、角 θ（sin θ = V/vS） */
function m51Cone(ctx, x, y, th, L) { [1, -1].forEach(function (k) { var a = { x: x - L * Math.cos(th), y: y + k * L * Math.sin(th) }; polyLine(ctx, [{ x: x, y: y }, a], 'rgba(20,23,28,.55)', 6.5); polyLine(ctx, [{ x: x, y: y }, a], M5C.cone, 3.6); }); }
function m51Top(s, ctx, g) {
  var q = m51q(s), t = s.t, X = m3X(g), xs = q.x0 + q.vS * t, x = X(xs), cs = m5Crests(t, q.x0, q.vS, 30), sm = g.W < 480; m5Field(ctx, g, t, q.x0, q.vS, false);
  if (s.wf) cs.forEach(function (c) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ringIn(ctx, X(c.x), g.cy, c.r * g.S, g.h / 2 + 4); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(c.x), g.cy, 2.4, 0, TAU); ctx.fill(); ctx.restore(); });      /* 小さい白い点：その波面を出したときの波源の位置 */
  if (q.k > 1 && t > 0) { var th = Math.asin(1 / q.k), L = Math.min(q.vS * t * Math.cos(th), 26) * g.S; m51Cone(ctx, x, g.cy, th, L); if (L > 90) { ctx.save(); ctx.strokeStyle = M5C.cone; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, g.cy, 46, Math.PI, Math.PI + th); ctx.stroke(); ctx.restore(); m2Tag(ctx, 'θ', '', x - 62 * Math.cos(th / 2), g.cy - 62 * Math.sin(th / 2), g.W, g.h); } }
  polyLine(ctx, [{ x: 0, y: g.cy }, { x: g.W, y: g.cy }], 'rgba(20,23,28,.5)', 1.2);
  srcTop(ctx, x, g.cy, Math.sin(TAU * M5.f * t), 0.9); m2Pill(ctx, '波源', x, g.cy + 24, 12, '#14171c'); m5Vel(ctx, x, g.cy - 26, q.vS, 'S', '#d1352b');
  m2Pill(ctx, '後方', 26, 16, 12.5, M5C.back); m2Pill(ctx, '前方', g.W - 26, 16, 12.5, M5C.front);
  if (!t && !s.playing) m2Pill(ctx, '▶ スタートで、波源が波を出しながら' + (q.k ? '進む' : 'ゆれる'), g.W / 2, g.h - 16, sm ? 11 : 13, '#a8560a');
}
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
  m2Pill(ctx, '空間に広がる波を、半分に切って見た図', g.W / 2, 16, g.W < 420 ? 10.5 : 12.5, '#14171c'); if (!t && !s.playing) m2Pill(ctx, '▶ スタートで波が広がる。図はドラッグで回せる', g.W / 2, g.h - 16, g.W < 420 ? 10.5 : 13, '#a8560a');
}
/* 下：波源が動く線の上の y-x 図 */
function m51Cut(s, ctx, g) {
  var q = m51q(s), t = s.t, X = m3X(g), W = g.W, Y0 = g.h + g.gap, h = g.c, my = Y0 + h * 0.6, A = Math.min(20, h * 0.17) * (q.k > 1 ? 0.62 : 1), xs = q.x0 + q.vS * t, sm = W < 480;
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, Y0, W, h, 12); ctx.clip(); ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, Y0, W, h); m2Axis(ctx, W, my, false);
  plotD(ctx, function (u) { return my - A * m5U((u - g.cx) / g.S, 0, t, q.x0, q.vS, false); }, 4, W - 18, M2C.sum, 2.6); srcDot(ctx, X(xs), my - (q.k > 1 ? 0 : A * Math.sin(TAU * M5.f * t)));
  label(ctx, '波源が動く線の上の y-x 図（波形）', W / 2, Y0 + 13, { size: sm ? 12 : 14, bold: true });
  var cs = m5Crests(t, q.x0, q.vS, 40), dim = function (a, b, tx, col) { if (a > b) { var c = a; a = b; b = c; } if (a < -M5.L / 2 + 0.2 || b > M5.L / 2 - 0.6) return false; var y = my - A - 10; dimH(ctx, X(a), X(b), y, col, '', { ticks: false }); m2Pill(ctx, tx, clamp(X((a + b) / 2), 56, W - 56), y - 13, sm ? 11 : 12.5, col); return true; }, i;
  for (i = 0; i + 1 < cs.length; i++) if (q.k < 1 && dim(cs[i].x + cs[i].r, cs[i + 1].x + cs[i + 1].r, 'λ′ = ' + fmt(q.L.f, 1) + ' cm', M5C.front)) break;
  for (i = 0; i + 1 < cs.length; i++) if (cs[i].x - cs[i].r < (q.k > 1 ? q.x0 - 0.2 : xs - 0.6) && dim(cs[i].x - cs[i].r, cs[i + 1].x - cs[i + 1].r, 'λ′ = ' + fmt(q.L.b, 1) + ' cm', M5C.back)) break;
  ctx.restore();
}

/* =====================================================================
   ⑤-2 観測者も動く（右向きを正。波源は左、観測者は右）
   観測者（ボート）が受け取る波の数 ＝ その間に着いた山の数。1.0 秒間で f′ 個
   ===================================================================== */
function m52q(s) { var S = s.v.vS, O = s.v.vO; return { vS: S, vO: O, xs: -8, xo: 5.5 - O / 2, f: M5.f * (M5.V - O) / (M5.V - S) }; }
function m52Te(q, t) { return ((M5.V - q.vO) * t - q.xo + q.xs) / (M5.V - q.vS); }                               /* 時刻 t に観測者に着いた波が、波源を出た時刻 */
function m52N(q, t) { var c = function (t) { return Math.floor(M5.f * m52Te(q, t) - 0.25 + 1e-9); }; return c(t) - c(0); }   /* t = 0 から、観測者が受け取った山の数 */
DEFS.m5s2 = {
  id: 'm5s2', mode: 'mode5', num: 2,
  title: '観測者も動くとき', short: '観測者も動くとき',
  desc: '水面のボートが波に向かって進むと、1 秒間に出会う波の数が増える。<span class="todo">スタートを押して、ボートが 1.0 秒間に受け取る山の数を数えよう。観測者と波源の速度を変えて、数がどう変わるか比べよう。</span>',
  noReal: true, strobe: false, baseRate: 0.1,
  vars: [{ k: 'vO', label: '観測者の速度 $v_\\mathrm{O}$（右向きが正）', aria: '観測者の速度', min: -8, max: 8, step: 2, def: -4, fmt: function (x) { return (x > 0 ? '+' : '') + fmt(x, 1) + ' cm/s'; } }, { k: 'vS', label: '波源の速度 $v_\\mathrm{S}$（右向きが正）', aria: '波源の速度', min: 0, max: 8, step: 2, def: 0, fmt: function (x) { return (x > 0 ? '+' : '') + fmt(x, 1) + ' cm/s'; } }],
  init: function (s) { s.wf = true; },
  onChanged: function () { return 'keepT'; },
  onDefaults: function (s) { setChk(s.bWf, s.wf); },
  tEnd: function () { return 1; },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function (s, w) { return m5Geo(w).H; },
  sync: function (s) { setChk(s.bWf, s.wf); },
  afterBuild: function (s) {
    s.L.closest('.sec').classList.add('m3sec'); var d = el('div', 'dimrow'); s.cw.insertAdjacentElement('beforebegin', d); s.bWf = m3Chk(d, s, 'wf', '山の波面'); setChk(s.bWf, s.wf); d.appendChild(s.bDef); s.row1b.hidden = true; slowNote(s, '※ 実際の約 1/10 の速さで描いている。');
    s.R.innerHTML = ''; var gh = el('div', 'ghost'); s.R.appendChild(gh);
    s.wg = new WGraph({
      host: gh, key: 'yt5', title: '観測者（ボート）の $y$-$t$ 図（振動の様子）', xKey: 'm5s2-t', xsym: 't', xunit: 's', ysym: 'y', yunit: 'mm', noReset: true, lockY: true,
      xDef: function () { return { lo: 0, hi: 1 }; }, yDef: function () { return { lo: -1.4, hi: 1.4 }; }, H: function () { return 170; }, N: 420,
      series: function () { var q = m52q(s), f = function (t) { return Math.sin(TAU * M5.f * m52Te(q, t)); }; return [{ color: M2C.sum, width: 1.8, alpha: 0.22, pick: false, f: f }, { color: M2C.sum, width: 2.8, x0: 0, x1: s.t, f: f }]; },
      now: function () { return s.t; }, front: function (ctx, g) { var q = m52q(s), n = 0, k0 = Math.floor(M5.f * m52Te(q, 0) - 0.25 + 1e-9); for (var k = k0 + 1; k < k0 + 40; k++) { var te = (k + 0.25) / M5.f, t = (te * (M5.V - q.vS) + q.xo - q.xs) / (M5.V - q.vO); if (t > s.t + 1e-9) break; n++; bead(ctx, g.X(t), g.Y(1), 4.4, M3C.sel); label(ctx, String(n), g.X(t), g.Y(1) - 11, { size: 11, bold: true, color: '#a8560a' }); } }
    });
    s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
  },
  draw: function (s, ctx, W, H) {
    var g = m5Geo(W), q = m52q(s), t = s.t, X = m3X(g), xs = q.xs + q.vS * t, xo = q.xo + q.vO * t, u = Math.sin(TAU * M5.f * m52Te(q, t)), n = m52N(q, t), sm = W < 480, hit = false; ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, g.h, 12); ctx.clip();
    m5Field(ctx, g, t, q.xs, q.vS, true);
    if (s.wf) m5Crests(t, q.xs, q.vS, 26, true).forEach(function (c) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ringIn(ctx, X(c.x), g.cy, c.r * g.S, g.h / 2 + 4); ctx.restore(); if (Math.abs(c.x + c.r - xo) < 0.35) hit = true; });
    polyLine(ctx, [{ x: 0, y: g.cy }, { x: W, y: g.cy }], 'rgba(20,23,28,.4)', 1.2);
    srcTop(ctx, X(xs), g.cy, Math.sin(TAU * M5.f * t), 0.9); m2Pill(ctx, '波源', X(xs), g.cy + 24, 12, '#14171c'); m5Vel(ctx, X(xs), g.cy - 26, q.vS, 'S', '#d1352b');
    if (hit) { ctx.save(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X(xo), g.cy - 6, 30, 0, TAU); ctx.stroke(); ctx.restore(); }
    m52Boat(ctx, X(xo), g.cy - u * 3, sm ? 0.85 : 1.05); m2Pill(ctx, '観測者', X(xo), g.cy + 28, 12, '#14171c'); m5Vel(ctx, X(xo), g.cy - 46, q.vO, 'O', '#0a7d46');
    ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.beginPath(); ctx.roundRect(W / 2 - 118, 8, 236, 34, 10); ctx.fill(); label(ctx, '受け取った山の数：', W / 2 - 106, 25, { size: 14, bold: true, align: 'left', halo: false }); label(ctx, n + ' 個', W / 2 + 104, 25, { size: 21, bold: true, align: 'right', color: '#c9670c', halo: false });
    ctx.restore(); if (s.wg) s.wg.draw();
  },
  right: function (s, R) {
    var q = m52q(s), v = function (x) { return x < 0 ? '(' + fmt(x, 1) + ')' : fmt(x, 1); };
    R.innerHTML = mathify('<div class="qcard"><p class="qt">ドップラー効果の式</p><p>観測者から見た波の速さは $V-v_\\mathrm{O}$、波長は $\\lambda\'=\\dfrac{V-v_\\mathrm{S}}{f}$ なので、1 秒間に受け取る波の数（振動数）は</p><div class="qeq key">$$f\'=\\frac{V-v_\\mathrm{O}}{\\lambda\'}=\\frac{V-v_\\mathrm{O}}{V-v_\\mathrm{S}}f$$</div><p>波源から観測者に向かう向きを、速度の正の向きとする。</p>' +
      '<p class="qnow"><span class="qtag now">この図</span></p><div class="qeq">$$f\'=\\frac{20-' + v(q.vO) + '}{20-' + v(q.vS) + '}\\times10=' + sig(q.f, 2) + '\\ \\mathrm{Hz}$$</div></div>' +
      '<div class="qcard"><p class="qt">【発展】斜めに動くとき</p><p>波源の速度の向きが、観測者に向かう向きと角 $\\theta$ をなすときは、$v_\\mathrm{S}$ の代わりに、観測者に向かう向きの成分 $v_\\mathrm{S}\\cos\\theta$ を使う。</p><div class="qeq">$$f\'=\\frac{V}{V-v_\\mathrm{S}\\cos\\theta}f$$</div></div>');
  }
};
/* 横から見たボート。(x, y)：水面の点 */
function m52Boat(ctx, x, y, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineWidth = 1.5; ctx.strokeStyle = '#3b2a1c'; var sh = function (c, f) { ctx.beginPath(); f(); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.stroke(); };
  sh('#ffffff', function () { ctx.roundRect(-4.5, -15, 9, 12, 3); }); sh('#f7cfa6', function () { ctx.arc(0, -20, 5.4, 0, TAU); }); sh('#e23b2e', function () { ctx.arc(0, -21, 5.8, Math.PI, TAU); });
  sh('#e8a552', function () { ctx.moveTo(-21, -6); ctx.lineTo(21, -6); ctx.quadraticCurveTo(17, 6, 9, 6); ctx.lineTo(-9, 6); ctx.quadraticCurveTo(-17, 6, -21, -6); }); ctx.beginPath(); ctx.moveTo(-19, -1.5); ctx.lineTo(19, -1.5); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
}
