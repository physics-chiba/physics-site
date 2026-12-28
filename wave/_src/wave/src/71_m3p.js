/* ===== 71_m3p.js ===== */
/* =========================================================================
   71_m3p.js … ③-3 の下「反射のときの位相変化（物理基礎の復習）」（2026-12-28 千葉さん）
   ・左右の列をまとめた所に、2 つの 1 次元の図を並べる。左：③-3 の 1 本の射線の上の波、右：ひもの波（「波の基礎」②-2 と同じ見せ方）
   ・2 つの図は同じ時刻・同じ式。波源から端まで L = 6 cm（3 波長）、f = 10 Hz、λ = 2.0 cm
   ・入射波 y = s(t − x/v)、反射波 y = ±s(t − (2L − x)/v)（自由端 +、固定端 −）。仮想波源は x = 2L の点（固定端では逆位相で振動する）
   ========================================================================= */
'use strict';
var M3P = { L: 6, in: '#e07b18', re: '#1663b5' };
function m3Ps(s, p) { return p <= 0 || (s.pulse && p >= 0.5) ? 0 : Math.sin(TAU * p); }                                  /* 波源の振動。p：たった時間 ÷ 周期。パルスは山 1 つ */
function m3Pi(s, x, t) { return m3Ps(s, t / M3.T - x / M3.lam); }                                                          /* 入射波 */
function m3Pr(s, x, t) { return (s.fix ? -1 : 1) * m3Ps(s, t / M3.T - (2 * M3P.L - x) / M3.lam); }                        /* 反射波（x > L では、仮想波源から来る波） */
function m3PGeo(W) { var two = W >= 760, w = two ? (W - 28) / 2 : W, sm = w < 480, Rm = sm ? 46 : 64, a = sm ? 20 : 27, e = a + 5, h = 2 * Rm + 2 * e + 88; return { two: two, w: w, sm: sm, Rm: Rm, a: a, e: e, h: h, H: two ? h : 2 * h + 18 }; }
DEFS.m3sP = {
  id: 'm3sP', mode: 'mode3', num: 0, title: '反射のときの位相変化', noReal: true, strobe: false, baseRate: 0.1, vars: [],
  init: function (s) { s.fix = false; s.pulse = false; s.comp = true; s.sum = false; s.vi = false; },
  onDefaults: function (s) { m3PSync(s); },
  tEnd: function (s) { return s.pulse ? 0.7 : 1.2; },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  height: function (s, w) { return m3PGeo(w).H; },
  sync: function (s) { m3PSync(s); },
  afterBuild: function (s) {
    var r = el('div', 'kindrow lab'), go = function (k) { return function (x) { s[k] = x; if (s.t > s.tEnd()) s.setT(s.tEnd()); m3PSync(s); s.draw(); s.renderRight(); }; }; s.L.insertBefore(r, s.L.querySelector('.ctrls'));
    r.appendChild(el('span', 'seglbl', '端')); s.fSeg = segBtns(r, '端の種類', [[false, '自由端'], [true, '固定端']], function () { return s.fix; }, go('fix'));
    r.appendChild(el('span', 'seglbl', '入射波の形')); s.pSeg = segBtns(r, '入射波の形', [[false, '連続波'], [true, 'パルス（山 1 つ）']], function () { return s.pulse; }, go('pulse'));
    r.appendChild(el('p', 'm3psay', '波が反射するとき、位相が変わる可能性がある。<span class="l">左</span><span class="u">上</span>のボタンで自由端と固定端を切りかえてスタートを押してシミュレーションしよう。'));
    var d = el('div'); s.bC = m3Chk(d, s, 'comp', '入射波と反射波', function () { m3PSync(s); }); s.bS = m3Chk(d, s, 'sum', '合成波', function () { m3PSync(s); }); s.bV = m3Chk(d, s, 'vi', '仮想波源', function () { m3PSync(s); });
    var p = viewPanel(s, [['波', [s.bC, s.bS]], ['発展', [s.bV]]]), pb = s.L.querySelector('.playbar'); pb.classList.add('oneline'); pb.appendChild(p); pb.appendChild(s.bDef);      /* スタート・時間・表示・「すべて最初」を 1 行に（2026-12-28 千葉さん） */
    slowNote(s, '※ 実際の約 1/10 の速さで描いている。2 つの図は、同じ時刻の同じ波。'); s.cv.setAttribute('aria-label', '左：1 本の射線の上の入射波と反射波、右：ひもの端での反射'); m3PSync(s);
  },
  draw: function (s, ctx, W) {
    var G = m3PGeo(W); ctx.clearRect(0, 0, W, G.H); m3PCard(ctx, 0, 0, G, '③-3 の、1 本の射線の上の波'); m3PRay(s, ctx, G); ctx.save(); ctx.translate(G.two ? G.w + 28 : 0, G.two ? 0 : G.h + 18); m3PCard(ctx, 0, 0, G, 'ひもの波で見ると（物理基礎の１次元）'); m3PRope(s, ctx, G); ctx.restore();
  },
  right: function (s, R) {
    var on = function (f) { return s.fix === f ? ' class="onc"' : ''; };
    R.innerHTML = mathify('<div class="qcard"><p class="qt">自由端反射と固定端反射</p><table class="reltab grid1 endtab"><thead><tr><th></th><th' + on(false) + '>自由端</th><th' + on(true) + '>固定端</th></tr></thead><tbody><tr><th>端の様子</th><td' + on(false) + '>自由に動ける</td><td' + on(true) + '>動けない</td></tr><tr><th>位相の変化</th><td' + on(false) + '><b>変わらない</b><br>（山 → 山）</td><td' + on(true) + '><b>$\\pi$ ずれる</b><br>（山 → 谷）</td></tr><tr><th>連続波の端</th><td' + on(false) + '>腹</td><td' + on(true) + '>節</td></tr></tbody></table>' + basicLink('2-2', '②-2') + '</div>' +
      '<div class="qcard"><p class="qt">波の速さが変わる境界で反射するとき（参考）</p><ul class="refl"><li><b>遅い側 → 速い側</b>：反射波の位相は変わりにくい（自由端寄り）</li><li><b>速い側 → 遅い側</b>：反射波の位相が $\\pi$ ずれやすい（固定端寄り）</li></ul><p class="qnote">ひもの波や光で成り立つ。水面波を水面の高さで見ると、逆になる。</p><p class="keybox">光の反射以外では、入試で位相がどうなるかは問題文で指示される。覚える必要はない</p></div>' +
      '<div class="qcard"><p class="qt">発展：仮想波源</p><p>反射波は、端について波源と対称な点（<b>仮想波源</b>）から、まっすぐ進んできた波と同じになる。固定端のときは、仮想波源が<b>逆位相</b>で振動すると考える。</p><p>平面の波での使い方は、<a class="xlink" href="#6-2">⑥-2</a> で学ぶ。</p></div>');
    s.bV2 = m3Chk(R.lastElementChild, s, 'vi', '仮想波源', function () { m3PSync(s); }); setChk(s.bV2, s.vi);      /* 上の「表示」の仮想波源と同じスイッチ */
  }
};
function m3PSync(s) { if (!s.bV) return; s.fSeg.sync(); s.pSeg.sync(); setChk(s.bC, s.comp); setChk(s.bS, s.sum); setChk(s.bV, s.vi); if (s.bV2) setChk(s.bV2, s.vi); }
function m3PCard(ctx, x, y, G, name) { ctx.save(); ctx.beginPath(); ctx.roundRect(x + 0.5, y + 0.5, G.w - 1, G.h - 1, 12); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#e6e1d7'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); label(ctx, name, x + G.w / 2, y + 16, { size: G.sm ? 12.5 : 14, bold: true, color: COL.ink }); }
/* 左：射線に沿った帯を、壁の所で折って描く（m3Graph と同じ）。帯のかたむきは一定にする */
function m3PRay(s, ctx, G) {
  var L = M3P.L, w = G.w, xf = w / 2, yf = 38 + G.Rm + G.e, o = { xf: xf, yf: yf, k: (w / 2 - 14) / L, L: w / 2 - 14, Rm: G.Rm, e: G.e, A: G.a, W: w, sm: G.sm }, th = 35 * RAD, F = { f: function (r, q) { return q.up ? m3Pr(s, L - r, s.t) : m3Pi(s, L + r, s.t); } }, col = s.fix ? '#14171c' : '#8b6a43', seg = function (q) { m3Strip(ctx, Object.assign({ lam: M3.lam, th: th, d0: -L }, q), F, o); };
  if (s.vi) seg({ a: -L, b: 0, up: true, bg: '#f3efe2', off: true, name: '' });
  seg({ a: 0, b: L, up: true, bg: '#e3edf8', wcol: M3P.re, name: '反射波 →', off: !s.comp }); seg({ a: -L, b: 0, wcol: M3P.in, name: '入射波 →', off: !s.comp });
  if (s.vi) seg({ a: -L, b: 0, up: true, bare: true, wcol: '#8a7a3a', dash: [7, 5], name: '' });      /* 手前の帯にかくれないように、線だけをもう一度 */
  polyLine(ctx, [{ x: xf, y: yf - G.e - 10 }, { x: xf, y: yf + G.e + 6 }], col, 5); label(ctx, s.fix ? '壁（固定端）' : '壁（自由端）', xf + (s.vi ? 48 : 0), yf + G.e + 18, { size: G.sm ? 11.5 : 13, bold: true, color: s.fix ? COL.ink : '#5d4425' });
  if (s.vi) m2Pill(ctx, s.fix ? '仮想波源（逆位相）' : '仮想波源', G.sm ? 66 : 78, Math.min(G.h - 14, yf + G.Rm * 0.67 + G.e + 14), G.sm ? 10.5 : 12.5, '#6b5a12');
}
/* 右：ひも。x = 0 が波源、x = L が端。端の右は、仮想波源を出すときだけ使う */
function m3PRope(s, ctx, G) {
  var L = M3P.L, w = G.w, t = s.t, x0 = 18, k = (w - 2 * x0) / (2 * L), cy = Math.round(G.h / 2) + 14, A = G.a * 1.05, X = function (x) { return x0 + x * k; }, Y = function (y) { return cy - y * A; }, inv = function (u) { return (u - x0) / k; }, xe = X(L), sum = function (x) { return m3Pi(s, x, t) + m3Pr(s, x, t); }, x, f = function (g) { return function (u) { return Y(g(s, inv(u), t)); }; };
  ctx.save(); ctx.fillStyle = 'rgba(224,123,24,.06)'; ctx.fillRect(xe, 34, w - xe - 8, G.h - 44); ctx.restore(); dotted(ctx, X(0), cy, X(2 * L), cy, 'rgba(20,23,28,.35)', [4, 4]);
  if (s.sum) plotD(ctx, function (u) { return Y(sum(inv(u))); }, X(0), xe, M2C.sum, 3.4);
  for (x = 0; x <= L + 1e-9; x += 0.25) bead(ctx, X(x), Y(sum(x)), G.sm ? 2.2 : 2.8, '#a5764a');
  if (s.comp) { plotD(ctx, f(m3Pi), X(0), Math.min(xe, X(t * M3.v)), M3P.in, 2.6); if (t * M3.v > L) plotD(ctx, f(m3Pr), Math.max(X(0), X(2 * L - t * M3.v)), xe, M3P.re, 2.6); }
  if (s.vi) { if (t > 0) plotD(ctx, f(m3Pr), Math.max(xe, X(2 * L - t * M3.v)), X(2 * L), '#8a7a3a', 2.4, [7, 5]); srcDot(ctx, X(2 * L), Y((s.fix ? -1 : 1) * m3Ps(s, t / M3.T))); m2Pill(ctx, s.fix ? '仮想波源（逆位相）' : '仮想波源', w - (s.fix ? (G.sm ? 62 : 72) : (G.sm ? 36 : 42)), G.h - 20, G.sm ? 10.5 : 12.5, '#6b5a12'); }
  /* 端：自由端は、棒にそって動く輪。固定端は壁 */
  var ye = Y(sum(L)), y1 = cy - 2.25 * A, y2 = cy + 2.25 * A;
  if (s.fix) { ctx.save(); ctx.fillStyle = '#8b6a43'; ctx.fillRect(xe, y1, 9, y2 - y1); ctx.restore(); ctx.beginPath(); ctx.arc(xe, cy, 5.5, 0, TAU); ctx.fillStyle = '#14171c'; ctx.fill(); }
  else { polyLine(ctx, [{ x: xe, y: y1 }, { x: xe, y: y2 }], '#69717d', 3); ctx.save(); ctx.beginPath(); ctx.ellipse(xe, ye, 8, 5, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#14171c'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.restore(); }
  srcDot(ctx, X(0), Y(m3Ps(s, t / M3.T) + m3Pr(s, 0, t))); label(ctx, '波源', X(0) + 6, cy + 2.25 * A + 8, { size: 12, bold: true, color: COL.ink }); label(ctx, s.fix ? '固定端' : '自由端', xe, cy + 2.25 * A + 14, { size: 13, bold: true, color: COL.ink });
  if (!s.vi) { var tx = s.fix ? ['端は動けない', '位相が π ずれる', '山 → 谷'] : ['端は自由に動ける', '位相は変わらない', '山 → 山']; tx.forEach(function (n, i) { label(ctx, n, (xe + w - 8) / 2 + 6, cy + (i - 1) * (G.sm ? 21 : 27), { size: (i === 1 ? 1.12 : 1) * (G.sm ? 12 : 15), bold: true, color: i === 1 ? '#c0392b' : COL.ink }); }); }
  /* 「山」「谷」の名前（パルスのとき） */
  if (s.pulse && s.comp) { var d = t * M3.v - 0.5, r = 2 * L - d; if (d > 0.3 && d < L - 0.4) label(ctx, '山', X(d), Y(1) - 13, { size: 13, bold: true, color: '#a8560a' }); if (r < L - 0.4 && r > 0.3) label(ctx, s.fix ? '谷' : '山', X(r), s.fix ? Y(-1) + 13 : Y(1) - 13, { size: 13, bold: true, color: M3P.re }); }
}
/* ③-3 のカードの下に、左右の列をまたぐ場所を作って入れる */
function m3PMount(host) {
  var d = el('div', 'sub33', mathify('<h3>反射のときの位相変化<span class="nw">（物理基礎の復習）</span></h3>')), L = el('div', 'simhost'), R = el('div', 'sub33r'); d.id = 'm3sP'; d.appendChild(L); d.appendChild(R); host.appendChild(d);
  return new Sim(DEFS.m3sP, L, R);
}
