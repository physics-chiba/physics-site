/* ===== 72_m3b.js ===== */
/* =========================================================================
   72_m3b.js … モード③　③-4 確認テスト「ドップラー基本」（a3s4）／③-5 ベルトコンベアーで理解するドップラー効果（a3s5）
   ========================================================================= */
'use strict';
/* =====================================================================
   ③-4 3 問。正の向き・波長・振動数を選び、式の符号の穴（押すと ＋ と − が入れかわる）を埋める。答えは「答え合わせ」のあとに出す
   obs：観測者の側（−1 ＝ 音源の左）。wS・wO：右向きを正とした速度〔m/s〕。答えは全部 a34Ans で計算する
   ===================================================================== */
var A34 = [
  { t: '音源が動く', f: 540, obs: -1, wS: 20, wO: 0, src: 'car' },
  { t: '観測者が動く', f: 680, obs: -1, wS: 0, wO: 20, src: 'fork' },
  { t: '両方動く', f: 400, obs: -1, wS: -20, wO: -4, src: 'car' }
];
function a34Ans(p) { var vS = p.obs * p.wS + 0, vO = p.obs * p.wO + 0, f = DOP.f(p.f, 340, vS, vO); return { dir: p.obs, lam: vS > 0 ? -1 : vS < 0 ? 1 : 0, hi: f > p.f + 1e-9 ? 1 : f < p.f - 1e-9 ? -1 : 0, vS: vS, vO: vO, f: f, l0: 340 / p.f, l: (340 - vS) / p.f }; }
var A34Q = [['dir', '正の向き', [[-1, '← 左'], [1, '右 →']]], ['lam', '波長', [[1, '長い'], [-1, '短い'], [0, '同じ']]], ['hi', '振動数', [[1, '高い'], [-1, '低い'], [0, '同じ']]]];
var A34S = [];
DEFS.a3s4 = {
  id: 'a3s4', mode: 'mode3', num: 4, custom: true, title: '確認テスト「ドップラー基本」', short: '確認テスト「ドップラー基本」',
  html: function () { return '<p class="secdesc">音の速さは 340 m/s とする。<span class="todo">正の向き・波長・振動数を選び、式の <b>？</b> を押して符号を入れ、「答え合わせ」を押そう。</span></p><div class="tri3 q34">' + A34.map(function (p, i) { return '<div class="tribox q34b" data-i="' + i + '"><p class="triname">問 ' + (i + 1) + '　' + p.t + '（$f=' + p.f + '$ Hz）</p><canvas role="img" aria-label="問 ' + (i + 1) + ' の図"></canvas><div class="q34r"></div><div class="q34f"></div><p class="q34m" role="status"></p><div class="q34go"><button type="button" class="b primary q34a">答え合わせ</button><button type="button" class="b q34n">もう一度</button></div><div class="q34x"></div></div>'; }).map(mathify).join('') + '</div>'; },
  build: function (art) {
    [].forEach.call(art.querySelectorAll('.q34b'), function (bx, i) {
      var p = A34[i], st = A34S[i] = { bx: bx, a: {}, sg: {}, done: false }, r = bx.querySelector('.q34r');
      A34Q.forEach(function (g) { var d = el('div', 'q34l'); d.appendChild(el('span', 'seglbl', g[1])); g[2].forEach(function (o) { var b = el('button', 'b q34o', o[1]); b.type = 'button'; b.dataset.k = g[0]; b.dataset.v = o[0]; b.addEventListener('click', function () { if (st.done) return; st.a[g[0]] = o[0]; a34Sync(i); }); d.appendChild(b); }); d.appendChild(el('span', 'q34ox')); r.appendChild(d); });
      /* 式：符号の所だけ穴 */
      var hole = function (k, v) { return '<span class="q34h">340 − ( <button type="button" class="b q34s" data-k="' + k + '" aria-label="符号（押すと変わる）">？</button> ' + v + ' )</span>'; }, F = bx.querySelector('.q34f');
      F.innerHTML = mathify('$f\'=$') + '<span class="q34fr"><span>' + (p.wO ? hole('O', Math.abs(p.wO)) : '340') + '</span><span>' + (p.wS ? hole('S', Math.abs(p.wS)) : '340') + '</span></span><span>× ' + p.f + '</span><span class="q34ox"></span>';
      [].forEach.call(F.querySelectorAll('.q34s'), function (b) { b.addEventListener('click', function () { if (st.done) return; st.sg[b.dataset.k] = st.sg[b.dataset.k] === 1 ? -1 : 1; a34Sync(i); }); });
      bx.querySelector('.q34a').addEventListener('click', function () { if (st.done) return; if (a34Left(i)) { bx.querySelector('.q34m').textContent = 'まだ選んでいない所が ' + a34Left(i) + ' つある。'; return; } st.done = true; a34Sync(i); });
      bx.querySelector('.q34n').addEventListener('click', function () { st.a = {}; st.sg = {}; st.done = false; a34Sync(i); });
      a34Sync(i);
    });
    window.addEventListener('resize', function () { setTimeout(a34Draw, 120); });
  }
};
function a34Left(i) { var p = A34[i], s = A34S[i]; return A34Q.filter(function (g) { return s.a[g[0]] === undefined; }).length + (p.wO && !s.sg.O ? 1 : 0) + (p.wS && !s.sg.S ? 1 : 0); }
function a34Sync(i) {
  var p = A34[i], s = A34S[i], A = a34Ans(p), bx = s.bx, ok = {}, q = function (c) { return bx.querySelector(c); }, ox = function (e, y) { e.textContent = s.done ? (y ? '○' : '×') : ''; e.className = 'q34ox ' + (y ? 'ok' : 'ng'); };
  A34Q.forEach(function (g, n) { ok[g[0]] = s.a[g[0]] === A[g[0]]; [].forEach.call(bx.querySelectorAll('.q34o[data-k=' + g[0] + ']'), function (b) { var v = +b.dataset.v; b.classList.toggle('on', s.a[g[0]] === v); b.setAttribute('aria-pressed', s.a[g[0]] === v ? 'true' : 'false'); b.classList.toggle('ans', s.done && v === A[g[0]]); b.classList.toggle('bad', s.done && s.a[g[0]] === v && v !== A[g[0]]); }); ox(bx.querySelectorAll('.q34l .q34ox')[n], ok[g[0]]); });
  ok.f = (!p.wO || s.sg.O === Math.sign(A.vO)) && (!p.wS || s.sg.S === Math.sign(A.vS)); [].forEach.call(bx.querySelectorAll('.q34s'), function (b) { var v = s.sg[b.dataset.k]; b.textContent = v ? (v > 0 ? '＋' : '−') : '？'; b.classList.toggle('on', !!v); b.classList.toggle('bad', s.done && v !== Math.sign(A['v' + b.dataset.k])); }); ox(q('.q34f .q34ox'), ok.f);
  var all = ok.dir && ok.lam && ok.hi && ok.f, x = q('.q34x'); q('.q34m').textContent = ''; q('.q34a').style.display = s.done ? 'none' : ''; q('.q34n').style.display = s.done ? '' : 'none'; x.classList.toggle('show', s.done);
  /* 答えは、答え合わせのあとにだけページに入れる */
  x.innerHTML = !s.done ? '' : mathify('<p class="q34big ' + (all ? 'ok' : 'ng') + '">' + (all ? '〇' : '×') + '<small>' + (all ? '正解！' : 'おしい。赤い所を見直そう。') + '</small>' + '</p><p>正の向きは「音源 → 観測者」なので<b>左</b>。' + (p.wS ? '音源は' + (A.vS > 0 ? '正の向きに動くので $v_\\mathrm{S}=+' : '正の向きと反対に動くので $v_\\mathrm{S}=-') + Math.abs(A.vS) + '$ m/s。' : '') + (p.wO ? '観測者は' + (A.vO > 0 ? '正の向きに動くので $v_\\mathrm{O}=+' : '正の向きと反対に動くので $v_\\mathrm{O}=-') + Math.abs(A.vO) + '$ m/s。' : '') + '</p><p class="q34e">$f\'=\\dfrac{V-v_\\mathrm{O}}{V-v_\\mathrm{S}}f$</p><p class="q34e">$\\phantom{f\'}=\\dfrac{' + a3Num(A.vO) + '}{' + a3Num(A.vS) + '}\\times ' + p.f + '=$ <b>' + Math.round(A.f) + ' Hz</b></p><p>' + (p.wS ? '音源が' + (A.vS > 0 ? '近づくので波長は短く' : '遠ざかるので波長は長く') + 'なる（' + sig(A.l0, 2) + ' m → ' + sig(A.l, 2) + ' m）。' : '音源は動かないので、波長は ' + sig(A.l0, 2) + ' m のまま。') + (p.wO ? '観測者は' + (A.vO > 0 ? '音源から遠ざかる向きに動くので、受け取る波の数は減る。' : '音源に向かって動くので、受け取る波の数がふえる。') : '') + (p.wO && p.wS ? '音源の方が速いので、合わせると音は' + (A.hi > 0 ? '高く' : '低く') + '聞こえる。' : '') + '</p>');
  a34Draw(i);
}
function a34Draw(only) {
  A34.forEach(function (p, i) {
    if (typeof only === 'number' && only !== i) return; var s = A34S[i], c = s && s.bx.querySelector('canvas'); if (!c || !c.offsetParent) return; var W = Math.max(200, Math.floor(c.clientWidth)), H = 132, x = prep(c, W, H), yb = 100, xo = W * 0.22, xs = W * 0.74;
    x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, W, H); x.fillStyle = '#c9b98f'; x.fillRect(8, yb, W - 16, 5); a3Man(x, xo, yb - 19, 1, A3.C.R); if (p.src === 'car') a3Car(x, xs, yb - 17, 1, p.wS < 0 ? -1 : 1); else { x.save(); x.translate(xs, yb - 34); x.scale(0.8, 0.8); x.strokeStyle = '#6d7683'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, -26); x.lineTo(-10, 2); x.quadraticCurveTo(-10, 12, 0, 12); x.quadraticCurveTo(10, 12, 10, 2); x.lineTo(10, -26); x.moveTo(0, 12); x.lineTo(0, 30); x.stroke(); x.fillStyle = '#6b4a2a'; x.fillRect(-20, 30, 40, 12); x.restore(); }
    [[xo, p.wO, A3.C.R], [xs, p.wS, A3.C.S]].forEach(function (o) { if (!o[1]) return; var d = o[1] > 0 ? 1 : -1, L = Math.abs(o[1]) > 10 ? 52 : 30; arrow3(x, o[0] - d * L / 2, 44, o[0] + d * L / 2, 44, o[2], 4); label(x, Math.abs(o[1]) + ' m/s', o[0], 28, { size: 13.5, bold: true, color: o[2] }); });
    label(x, '観測者', xo, 119, { size: 12, bold: true }); label(x, '音源', xs, 119, { size: 12, bold: true }); if (s.done) { var m = (xo + xs) / 2; arrow3(x, m + 34, 78, m - 28, 78, '#e07b18', 5); x.beginPath(); x.arc(m - 38, 78, 9, 0, TAU); x.fillStyle = '#e07b18'; x.fill(); label(x, '＋', m - 38, 78.5, { size: 13, bold: true, color: '#fff', halo: false }); label(x, '正の向き', m, 62, { size: 11, bold: true, color: '#a8560a' }); }
  });
}

/* =====================================================================
   ③-5 ベルトコンベアー。置く人＝音源、取る人＝観測者、ベルトの速さ V ＝ 60 cm/s、1 秒に 1 個（f ＝ 1 回/s）置く。長さは cm、時間は実際の速さ
   ・どの step も、前からずっと同じ速さで動いている途中から始まる（t ＝ 0 からすぐに f′ の数で届く）。箱は、置いた所からベルトといっしょに進むだけ（置いた人が動いても、箱の速さは変わらない）
   ・step⑤：置き直す人が、上のベルトの箱を取り、すぐに下のベルト（左向き）に置く
   ===================================================================== */
var A5 = { V: 60, L: 600, D: 200 }, A5C = { S: '#d1352b', O: '#0a7d46', R: '#7a4fb8' };
var A5T = ['', 'どちらも静止', '音源が動く', '観測者が動く', '両方動く', '置き直す人'];
/* m：1 近づく、−1 遠ざかる、0 静止。vS・vO は右向きが正（取る人は右側にいる） */
function a5Q(step, m, u) {
  var S = step === 2 || step === 4 ? m * u : 0, O = step === 3 || step === 4 || step === 5 ? -m * u : 0;
  return { S: S, O: O, xS: S > 0 ? -262 : S < 0 ? -50 : -262, xO: O < 0 ? (step === 5 ? 255 : 262) : O > 0 ? 50 : (S < 0 ? 262 : 230), two: step === 5, xP: -262 };
}
function a5S(q, t) { return q.xS + q.S * t; }
function a5O(q, t) { return q.xO + q.O * t; }
/* n 番目の箱（t ＝ n に置く）を、取る人が取る時刻 */
function a5Take(q, n) { return (q.xO - a5S(q, n) + A5.V * n) / (A5.V - q.O); }
/* step⑤：置き直された箱が、下のベルトの左はしの人に届く時刻 */
function a5Back(q, n) { var t = a5Take(q, n); return t + (a5O(q, t) - q.xP) / A5.V; }
function a5Lam(q) { return A5.V - q.S; }
function a5F(q) { return (A5.V - q.O) / (A5.V - q.S); }
function a5F2(q) { return a5F(q) * A5.V / (A5.V + q.O); }      /* 下のベルトは左向き：置き直す人の「正の向き」は左なので、vS ＝ −q.O */
function a5Cnt(q, t, fn) { var c = 0; for (var n = -60; n <= t; n++) { var a = fn(q, n); if (a > 1e-9 && a <= t) c++; } return c; }
DEFS.a3s5 = {
  id: 'a3s5', mode: 'mode3', num: 5, title: 'ベルトコンベアーで理解するドップラー効果', short: 'ベルトコンベアー',
  desc: '1 秒に 1 個ずつ箱を置く人が<b>音源</b>、箱を取る人が<b>観測者</b>、箱の間隔が<b>波長</b>である。<span class="todo">step① から順にスタートを押して、「箱の間隔」と「1 秒間に取る箱の数」のどちらが変わるか見よう。</span>',
  strobe: false, noReal: true,
  vars: [{ k: 'u', label: '人の歩く速さ', aria: '人の歩く速さ', stops: [10, 20, 30], prop: true, tu: 'cm/s', def: 20, fmt: function (x) { return x + ' cm/s'; } }],
  init: function (s) { s.stp = 1; s.m = 1; }, onDefaults: function (s) { a5Sync(s); s.stSeg.classList.add('pushseg'); }, onChanged: function () { return 'keepT'; },
  tEnd: function (s) { return s.stp === 1 ? 10 : Math.round(A5.D / s.v.u * 10) / 10; }, tFmt: function (t) { return fmt(t, 1) + ' s'; },
  height: function () { return Math.min(window.innerWidth < 560 ? 372 : 390, Math.max(300, window.innerHeight - 90)); }, buttons: [],
  afterBuild: function (s) {
    var kr = el('div', 'kindrow'); s.L.insertBefore(kr, s.L.querySelector('.ctrls')); s.stSeg = segBtns(kr, '手順', [1, 2, 3, 4, 5].map(function (i) { return [i, 'step' + CIRC[i - 1] + ' ' + A5T[i]]; }), function () { return s.stp; }, function (x) { s.stp = x; s.stSeg.classList.remove('pushseg'); if (x === 5 && s.m === 9) s.m = 1; a5Sync(s); s.resetT(); s.draw(); s.renderRight(); }); s.stSeg.classList.add('st5');
    var k2 = el('div', 'kindrow a5m'); kr.insertAdjacentElement('afterend', k2); s.mRow = k2; s.mSeg = segBtns(k2, '動く向き', [[1, '近づく'], [-1, '遠ざかる'], [9, '3 つをならべてくらべる']], function () { return s.m; }, function (x) { s.m = x; a5Sync(s); s.resetT(); s.draw(); s.renderRight(); });
    defAtEnd(s); a5Sync(s);
  },
  draw: a5Draw, right: a5Right
};
function a5Sync(s) { if (!s.mSeg) return; s.stSeg.sync(); s.mSeg.sync(); s.mRow.style.visibility = s.stp === 1 ? 'hidden' : 'visible'; s.mSeg.lastChild.style.display = s.stp === 5 ? 'none' : ''; }
function a5Box(ctx, x, y, a, c) { ctx.fillStyle = c || '#e9a23b'; ctx.strokeStyle = '#7a4a10'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.rect(x - a / 2, y - a, a, a); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y - a); ctx.lineTo(x, y); ctx.stroke(); }
function a5Belt(ctx, W, y, dir, t, S) { ctx.fillStyle = '#6d7683'; rrect(ctx, 6, y, W - 12, 9, 4.5); ctx.fill(); ctx.fillStyle = '#c4cad2'; var p = 30 * S, o = ((dir * A5.V * t * S) % p + p) % p; for (var x = 12 + o; x < W - 14; x += p) ctx.fillRect(x, y + 3, 7, 3); }
function a5Go(ctx, x, y, v, c) { if (!v) return; var d = v > 0 ? 1 : -1, L = 20 + Math.abs(v) * 0.7; arrow3(ctx, x - d * L / 2, y, x + d * L / 2, y, c, 4); }
/* 1 本のベルト。y：ベルトの上の面。big：大きく描く */
function a5Row(ctx, W, y, q, t, k, sm, nm) {
  var S = W / A5.L, X = function (x) { return W / 2 + x * S; }, xs = a5S(q, t), xo = a5O(q, t), a = (sm ? 11 : 17) * k, n, last = null, prev = null, best = 1e9; a5Belt(ctx, W, y, 1, t, S);
  for (n = Math.floor(t); n > -60; n--) { if (a5Take(q, n) <= t) continue; var x = a5S(q, n) + A5.V * (t - n); if (x > 330) continue; a5Box(ctx, X(x), y, a); if (prev !== null && x < xo - 10 && prev > xs + 5 && Math.abs((prev + x) / 2 - (xs + xo) / 2) < best) { best = Math.abs((prev + x) / 2 - (xs + xo) / 2); last = [prev, x]; } prev = x; }
  [[xs, q.S, A5C.S, '置く人（音源）', t - Math.floor(t) < 0.16], [xo, q.O, q.two ? A5C.R : A5C.O, q.two ? '置き直す人' : '取る人（観測者）', false]].forEach(function (o) { var h = 40 * k; a3Man(ctx, X(o[0]), y - 22 * k - (sm ? 9 : 14), k * (sm ? 0.8 : 1), o[2]); if (o[4]) { ctx.strokeStyle = o[2]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(o[0]), y - a / 2, a, 0, TAU); ctx.stroke(); } a5Go(ctx, X(o[0]), y - 22 * k - (sm ? 9 : 14) - 30 * k, o[1], o[2]); if (nm) m2Pill(ctx, o[3], clamp(X(o[0]), sm ? 44 : 54, W - (sm ? 44 : 54)), y - 22 * k - (sm ? 9 : 14) - 47 * k, sm ? 10 : 12.5, o[2]); });
  return { X: X, gap: last, xo: xo };
}
/* 横置きのスマホなど、低い画面（H < 372）では、段の間をつめる */
function a5Draw(s, ctx, W, H) {
  var lo = H < 372, t = s.t, sm = W < 480, u = s.v.u, cmp = s.m === 9 && s.stp > 1, q; ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, W, H);
  if (cmp) { [[0, '静止'], [1, '近づく'], [-1, '遠ざかる']].forEach(function (p, i) { q = a5Q(s.stp, p[0], u); var g = lo ? 100 : 124, u0 = lo ? 72 : 88, y = u0 + i * g; if (i) polyLine(ctx, [{ x: 8, y: y - u0 }, { x: W - 8, y: y - u0 }], '#d5cfc3', 1); a5Row(ctx, W, y, q, t, 0.8, sm, false); m2Pill(ctx, p[1], lo ? W / 2 : sm ? 34 : 44, y - u0 + 14, sm ? 12 : 15, '#14171c'); label(ctx, '間隔 ' + a5Lam(q) + ' cm　取る数 ' + fmt(a5F(q) + 1e-9, 2) + ' 個/秒', W - 10, y + 22, { size: sm ? 11 : 13.5, bold: true, align: 'right', color: '#3a414c' }); label(ctx, '取った箱：' + a5Cnt(q, t, a5Take) + ' 個', 10, y + 22, { size: sm ? 11.5 : 14, bold: true, align: 'left', color: A5C.O }); }); return; }
  q = a5Q(s.stp, s.stp === 1 ? 0 : s.m, u); var yb = lo ? 104 : 124, r = a5Row(ctx, W, yb, q, t, 1, sm, true), S = W / A5.L; var bx = q.two ? (lo ? 130 : 14) : sm ? 20 : W * 0.3; arrow3(ctx, bx, yb + 22, bx + 46, yb + 22, '#3a414c', 3); label(ctx, q.two ? 'V は一定' : 'ベルトの速さ V は変わらない', bx + 54, yb + 22, { size: sm ? 10.5 : 12.5, bold: true, align: 'left', color: '#3a414c' });
  { var g = r.gap; if (g) { dimH(ctx, r.X(g[0]), r.X(g[1]), yb - (sm ? 17 : 25), '#a8560a', '', {}); m2Pill(ctx, '間隔 ' + a5Lam(q) + ' cm', r.X((g[0] + g[1]) / 2), yb - (sm ? 32 : 42), sm ? 11 : 13, '#a8560a'); } }
  var y2;
  if (q.two) {
    y2 = lo ? 209 : 258; a5Belt(ctx, W, y2, -1, t, S); var a = sm ? 11 : 17; for (var n = -60; n <= t; n++) { var ta = a5Take(q, n); if (ta > t || a5Back(q, n) <= t) continue; a5Box(ctx, r.X(a5O(q, ta) - A5.V * (t - ta)), y2, a, '#b79be0'); }
    a3Man(ctx, r.X(q.xP), y2 - 36, sm ? 0.8 : 1, A5C.O); m2Pill(ctx, '取る人（観測者）', clamp(r.X(q.xP), 54, W), y2 - 82, sm ? 10 : 12.5, A5C.O); ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = A5C.R; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r.X(r.xo), yb + 12); ctx.lineTo(r.X(r.xo), y2 - 4); ctx.stroke(); ctx.restore(); arrow3(ctx, r.X(r.xo), y2 - 34, r.X(r.xo), y2 - 18, A5C.R, 3); arrow3(ctx, W / 2 + 28, y2 + 22, W / 2 - 24, y2 + 22, '#3a414c', 3);
    label(ctx, 'スタートしてから', 12, H - (lo ? 64 : 78), { size: 12, bold: true, align: 'left', color: '#69717d' }); label(ctx, '置き直した箱 ' + a5Cnt(q, t, a5Take) + ' 個', 12, H - (lo ? 42 : 54), { size: sm ? 14 : 18, bold: true, align: 'left', color: A5C.R }); label(ctx, '左の人が取った箱 ' + a5Cnt(q, t, a5Back) + ' 個', 12, H - (lo ? 17 : 26), { size: sm ? 14 : 18, bold: true, align: 'left', color: A5C.O }); return;
  }
  /* 下：置いた時刻と、取った時刻をならべる */
  var T = s.def.tEnd(s), x0 = sm ? 62 : 96, x1 = W - 18, TX = function (t) { return x0 + (x1 - x0) * t / T; }, y1 = lo ? 164 : 206; y2 = lo ? 202 : 256; 
  [[y1, '置いた時刻', A5C.S, function (q, n) { return n; }], [y2, '取った時刻', A5C.O, a5Take]].forEach(function (p) { polyLine(ctx, [{ x: x0, y: p[0] }, { x: x1, y: p[0] }], '#9aa1ab', 1.2); label(ctx, p[1], x0 - 8, p[0], { size: sm ? 10 : 13, bold: true, align: 'right', color: p[2] }); for (var n = -60; n <= t; n++) { var a = p[3](q, n); if (a > 1e-9 && a <= t) a5Box(ctx, TX(a), p[0] + 7, sm ? 8 : 12, p[2]); } }); polyLine(ctx, [{ x: TX(t), y: y1 - 20 }, { x: TX(t), y: y2 + 20 }], '#14171c', 1.6);
  label(ctx, 'スタートしてから取った箱', 14, H - (lo ? 58 : 66), { size: sm ? 12 : 14, bold: true, align: 'left', color: '#69717d' }); label(ctx, a5Cnt(q, t, a5Take) + ' 個', 14, H - (lo ? 28 : 34), { size: 30, bold: true, align: 'left', color: A5C.O }); label(ctx, '（' + fmt(t, 1) + ' 秒間）', 100, H - (lo ? 26 : 32), { size: 14, bold: true, align: 'left', color: '#69717d' });
}
var A5V = [['kTAEnhEAdZ4', '動画 1「波源が動くとき」（約 4 分）'], ['tSqme4MJ3W4', '動画 2「観測者が動くとき」（約 2 分）']];
function a5Right(s, R) {
  var u = s.v.u, one = s.m === 9 ? 1 : s.m, q = a5Q(s.stp, s.stp === 1 ? 0 : one, u), nm = one > 0 ? '近づく' : '遠ざかる', n60 = function (v) { return v ? '60' + (v > 0 ? '-' : '+') + Math.abs(v) : '60'; }, why = ['', '箱は 60 cm おきに並び、1 秒に 1 個ずつ届く。<b>置く数と取る数は同じ</b>。', '置く人が' + (one > 0 ? '箱を追いかけながら置くので、<b>間隔がせまくなる</b>' : 'はなれながら置くので、<b>間隔が広くなる</b>') + '。箱の速さは変わらない。', '<b>間隔は変わらない</b>。取る人が' + (one > 0 ? '箱に向かって歩くので、<b>次の箱が早く来る</b>' : '箱からにげる向きに歩くので、<b>次の箱がおそく来る</b>') + '。', '間隔も、取る早さも変わる。<b>2 つの効果をかけ合わせる</b>。', '取った箱を、すぐに反対向きのベルトに置き直す。取るときは「観測者」、置くときは「音源」の役で、<b>動く反射板</b>と同じである。'][s.stp];
  R.innerHTML = mathify('<div class="qcard"><p class="qt">step' + CIRC[s.stp - 1] + ' ' + A5T[s.stp] + (s.stp > 1 ? '（' + nm + '）' : '') + '</p><p>' + why + '</p><p class="qnow"><span class="qtag now">箱の間隔</span>$\\lambda\'=\\dfrac{' + n60(q.S) + '}{1}=' + a5Lam(q) + '$ cm</p><p class="qnow"><span class="qtag now">' + (q.two ? '置き直す数' : '取る数') + '</span>$f\'=\\dfrac{' + n60(q.O) + '}{' + n60(q.S) + '}\\times 1=' + fmt(a5F(q) + 1e-9, 2) + '$ 個/秒</p>' + (q.two ? '<p class="qnow"><span class="qtag now">左の人が取る数</span>$f\'\'=\\dfrac{60}{' + n60(-q.O) + '}\\times ' + fmt(a5F(q) + 1e-9, 2) + '=' + fmt(a5F2(q) + 1e-9, 2) + '$ 個/秒</p>' : '') + '</div>' +
    '<div class="qcard"><p class="qt">ベルトコンベアーと音</p><table class="reltab"><tbody>' + [['箱を置く人', '音源'], ['箱を取る人', '観測者'], ['ベルト', '空気（媒質）'], ['ベルトの速さ', '音の速さ $V$'], ['箱の間隔', '波長 $\\lambda$'], ['1 秒間に置く数', '振動数 $f$'], ['1 秒間に取る数', '聞こえる振動数 $f\'$']].map(function (p) { return '<tr><th>' + p[0] + '</th><td>' + p[1] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
    '<div class="qcard"><p class="qt">ぜひ見てみよう</p>' + A5V.map(function (v, i) { return '<p class="a5v' + (s.stp === i + 2 ? ' on' : '') + '"><a class="xlink" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + v[0] + '">' + v[1] + '</a><small>step' + CIRC[i + 1] + '</small></p>'; }).join('') + '<p class="qnote">動画の中の「波源」は、このページの「音源」と同じ意味。YouTube が開く。</p></div>');
}
