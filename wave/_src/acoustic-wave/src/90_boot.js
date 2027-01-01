/* ===== 90_boot.js ===== */
/* =========================================================================
   90_boot.js … 自動テスト用の窓口（window.TEST）と、物理の検算 check()
   ========================================================================= */
'use strict';
function check() {
  var out = {}, near = function (a, b, tol) { return Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b)); }, e, i, t;
  /* ①-1：V = 331.5 + 0.6t、λ = V/f */
  out.V = [WAVE.V(0), WAVE.V(15), +WAVE.V(-20).toFixed(6), WAVE.V(40)]; out.V_ok = out.V[0] === 331.5 && near(out.V[1], 340.5) && near(out.V[2], 319.5) && near(out.V[3], 355.5);
  out.m11 = M11.f.map(function (f) { var q = m11Q({ v: { f: f, A: 1, tc: 15 } }); return [f, +q.lam.toPrecision(4)]; });
  out.m11_ok = out.m11.every(function (r) { return near(r[1], 340.5 / r[0], 1e-3); });
  /* r だけ離れた粒は、r/V 遅れて音源と同じ振動。注目する波面は、いつも山（変位 1）で、速さ V で進む */
  e = 0; var q = m11Q({ v: { f: 440, A: 0.6, tc: 15 } });
  for (t = 5; t < 25; t += 0.713) { for (i = 0; i < 20; i++) { var r = i / 5; e = Math.max(e, Math.abs(m11Y(q, r, t) - m11Y(q, 0, t - r / q.vS))); } var c = m11Crest(q, t, 1.2), c2 = m11Crest(q, t + 0.01, 1.2); if (c !== null) e = Math.max(e, Math.abs(m11Y(q, c, t) - 1)); if (c !== null && c2 !== null && c2 > c) e = Math.max(e, Math.abs(c2 - c - q.vS * 0.01)); }
  out.m11wave_ok = e < 1e-9;
  /* ②-1-1：P は強めあい、Q（1700 Hz）は経路差 0.10 m ＝ λ/2 で弱めあう。逆位相で入れかわる。大きさは 2 つの波の和の振幅と同じ */
  var a = function (y, opp, f) { return a21Amp({ d: 0.5, lam: 340 / (f || 1700), opp: opp }, A2.X, y); }; e = 0;
  [[0.13, false, 1700], [-0.31, true, 2300], [0.4, false, 900]].forEach(function (p) { var k = TAU * p[2] / 340, l1 = Math.hypot(1.2, p[0] + 0.25), l2 = Math.hypot(1.2, p[0] - 0.25), m = 0; for (i = 0; i < 4000; i++) m = Math.max(m, Math.abs(Math.sin(i / 4000 * TAU - k * l1) + (p[1] ? -1 : 1) * Math.sin(i / 4000 * TAU - k * l2))); e = Math.max(e, Math.abs(m / 2 - a(p[0], p[1], p[2]))); });
  out.m211 = [a(0, false), a(0.25, false), a(0, true), a(0.25, true)].map(function (x) { return +x.toFixed(6); }); out.m211_ok = e < 1e-5 && JSON.stringify(out.m211) === '[1,0,0,1]';
  /* m の札：経路差が |l1 − l2| ＝ mλ・(m＋1/2)λ になり、そこで大きさが 1・0。間隔と振動数と位相を変えて全部 */
  e = 0; var nm = 0; [0.2, 0.5, 0.8].forEach(function (d) { [850, 1700, 3400].forEach(function (f) { [false, true].forEach(function (opp) { var q = { d: d, f: f, lam: 340 / f, opp: opp, w1: true, w2: true }; a21Ms(q, -0.5, 0.5).forEach(function (m) { var D = Math.abs(Math.hypot(1.2, m[0] + d / 2) - Math.hypot(1.2, m[0] - d / 2)) / q.lam; nm++; e = Math.max(e, Math.abs(D - m[1] - (m[2] !== opp ? 0 : 0.5)), Math.abs(a21Amp(q, 1.2, m[0]) - (m[2] ? 1 : 0))); }); }); }); });
  out.m211m = nm; out.m211m_ok = nm > 30 && e < 1e-6;
  /* ②-1-2：850 Hz（λ 0.40 m）では x ＝ 0.10・0.30 m で最小、0.20 m で最大。右の道は左より 2x 長い */
  var Q2 = { f: 850, lam: 0.4 }; out.m212 = [0, 0.1, 0.2, 0.3].map(function (x) { return [+a22Amp(Q2, x).toFixed(6), a22Hit({ lam: 0.4, x: x })]; }); out.m212_ok = JSON.stringify(out.m212) === '[[1,0],[0,1],[1,2],[0,3]]' && near(a22L(A22.a + 0.1) - a22L(A22.a), 0.2);
  /* ②-2：射線の式が、速さ c(z) の媒質の光線の方程式（dx/dt = c cosθ、dz/dt = c sinθ、dθ/dt = −c′cosθ）を数値で解いた結果と合う。届く射線は聞く人を通る */
  e = 0; [[true, 10, 0.3], [false, 10, 0.5], [true, 4, -0.05], [false, 15, 0.1]].forEach(function (p) { var q = a23Q({ v: { d: p[1], x: 200 }, day: p[0] }), x = 0, z = A23.hs, th = p[2], n = 20000, h = 0.6 / n, cz = 340 * q.sg / q.R, f = function (z) { return 340 * (1 + q.sg * (z - A23.hs) / q.R); }; for (i = 0; i < n; i++) { var tm = th - cz * Math.cos(th) * h / 2, zm = z + f(z) * Math.sin(th) * h / 2; x += f(zm) * Math.cos(tm) * h; z += f(zm) * Math.sin(tm) * h; th -= cz * Math.cos(tm) * h; } var P = a23Pt(q, p[2], 0.6); e = Math.max(e, Math.abs(P[0] - x), Math.abs(P[1] - z)); });
  out.ray = +e.toExponential(1); out.miss = 0; [[true, 100], [true, 140], [false, 100], [false, 270]].forEach(function (p) { var q = a23Q({ v: { d: 10, x: p[1] }, day: p[0] }), th = a23To(q, p[1]), m = 1e9; for (i = 0; i < 30000; i++) { var P = a23Pt(q, th, i / 20000); m = Math.min(m, Math.hypot(P[0] - p[1], P[1] - A23.he)); } out.miss = Math.max(out.miss, +m.toFixed(2)); });
  var D = a23Q({ v: { d: 10, x: 1 }, day: true }), eg = a23Edge(D); out.edge = +eg.toFixed(1); out.m22_ok = e < 1e-3 && out.miss < 0.05 && a23To(D, eg - 1) !== null && a23To(D, eg + 1) === null && a23To(a23Q({ v: { d: 10, x: 1 }, day: false }), 270) !== null;
  /* ②-3：フレネル積分の近似式と、数値で積分した値。陰と明るい所の境（w ＝ 0）は半分。低い音ほど大きく届く */
  e = 0; [-3, -1.2, -0.4, 0.6, 2].forEach(function (w) { var C = 0, S = 0, n = 200000, h = 1 / 2000 * Math.abs(w); for (i = 0; i < 2000; i++) { var u = (i + 0.5) * h; C += Math.cos(u * u) * h; S += Math.sin(u * u) * h; } var k = Math.sqrt(2 / Math.PI), g = w < 0 ? -1 : 1, re = 0.5 + g * C * k, im = 0.5 + g * S * k, F = a24F(w); e = Math.max(e, Math.abs((re + im) / 2 - F[0]), Math.abs((im - re) / 2 - F[1])); });
  out.fres = +e.toFixed(4); out.heard = [170, 340, 680].map(function (f) { return +a24Heard(f).toFixed(3); }); out.m23_ok = e < 0.003 && near(a24F(0)[0], 0.5) && out.heard[0] > out.heard[1] && out.heard[1] > out.heard[2] && near(2 * A24.d / A24.V, 0.4);
  /* ①-2：最初は λ = 1.2 m、T = 2.0 s */
  var m = m1s3Q({ v: { v: M1.s3.v0, f: M1.s3.f0, A: M1.s3.A0 } }); out.m12_ok = near(m.lam, 1.2) && near(m.T, 2);
  /* ①-3：弦は両端が節。閉管（3 倍振動）は、閉じた端が節・開いた端が腹 */
  out.eig_ok = Math.abs(EIG.string(2, 0)) < 1e-9 && Math.abs(EIG.string(2, 1)) < 1e-9 && EIG.closed(3, 0) === 0 && near(Math.abs(EIG.closed(3, 1)), 1);
  /* ドップラー：正面から来る・遠ざかるときは V/(V∓v)。いま届いた音は、本当に τ 前にその位置から出た。式の符号 4 組（680 Hz、20 m/s） */
  e = Math.max(Math.abs(DOP.ratio(5, 0, 0.3) - 1 / 0.7), Math.abs(DOP.ratio(-5, 0, 0.3) - 1 / 1.3));
  [[3, 1], [-2, 4], [0, 2], [7, -3]].forEach(function (p) { var r = DOP.tau(p[0], p[1], 0.3); e = Math.max(e, Math.abs(Math.hypot(p[0] + 0.3 * r, p[1]) - r)); });
  out.dop = [[20, -20], [20, 20], [-20, -20], [-20, 20]].map(function (v) { return +DOP.f(680, 340, v[0], v[1]).toFixed(1); }); out.dop_ok = e < 1e-9 && JSON.stringify(out.dop) === '[765,680,680,604.4]';
  /* ③：音は、te に音源がいた所から本当に V で届いている。いまの振動数が、te の進む速さ（受け取る波の数）と合う。確認テストとベルトの数 */
  e = 0; var S3 = function (k, S, L, R, w) { w = w || 0; var v = { vS: Math.abs(S), vO: Math.abs(L), vL: Math.abs(L), vR: Math.abs(R), w: Math.abs(w) }; return a3Q({ def: { kind: k }, v: v, dir: { vS: Math.sign(S), vO: Math.sign(L), vL: Math.sign(L), vR: Math.sign(R), w: Math.sign(w) } }); };
  [S3('S', 102, 0, 0), S3('S', -204, 0, 0), S3('O', 0, 68, 68), S3('B', 68, -34, -34), S3('B', -34, 68, -102), S3('W', 0, 0, 0, 68), S3('W', 34, -20, 20, -34)].forEach(function (q) { var T = a3End(q); ['L', 'R'].forEach(function (k) { [3, T * 0.6, T].forEach(function (t) { var x = a3X(q, k, t), te = a3Te(q, x, 0, t); e = Math.max(e, Math.abs(Math.abs(x - a3X(q, 'S', te) - q.wk * (t - te)) - A3.V / A3.K * (t - te))); if (Math.abs(te - A3.h) > 0.02 && Math.abs(t - A3.h) > 0.02) { var h = 1e-4, n = A3.f * (te - a3Te(q, a3X(q, k, t - h), 0, t - h)) / h; e = Math.max(e, Math.abs(n / a3Now(q, k, t) - 1)); } }); }); });
  var q1 = S3('S', 102, 0, 0); out.m31 = [a3F(q1, 'R'), a3F(q1, 'L')].map(Math.round).concat([(340 - 102) / 680, (340 + 102) / 680]); out.q34 = A34.map(function (p) { var a = a34Ans(p); return [+a.f.toFixed(6), a.dir, a.lam, a.hi, a.vS, a.vO]; });
  out.belt = []; [2, 3].forEach(function (st) { [1, -1].forEach(function (m) { var q = a5Q(st, m, 20), c = a5Cnt(q, 10, a5Take), d = Math.abs(1 / (a5Take(q, 5) - a5Take(q, 4)) - a5F(q)); e = Math.max(e, d, Math.abs(a5S(q, 4) + A5.V - a5S(q, 5) - a5Lam(q)) / 60); out.belt.push([st, m, +a5Lam(q).toFixed(3), +a5F(q).toFixed(3), c]); if (Math.abs(c - 10 * a5F(q)) > 1) e = 1; }); });
  out.m3err = +e.toExponential(0); out.m3_ok = e < 1e-5 && JSON.stringify(out.m31) === '[971,523,0.35,0.65]' && JSON.stringify(out.q34) === '[[510,-1,1,-1,-20,0],[720,-1,0,1,0,-20],[420,-1,-1,1,20,4]]';
  /* ④-1：反射した音。1 次元の式 ＝ 像の円の左はし。板の上で直接の音と位相が合う。観測者が 1 秒間に受け取る波の数 ＝ 式の f′ */
  e = 0; var S4 = function (S, R) { return a41Q({ v: { vS: Math.abs(S), vR: Math.abs(R) }, dir: { vS: Math.sign(S), vR: Math.sign(R) } }); };
  [[0, -34], [0, 20], [20, 68], [-20, -5]].forEach(function (p) { var q = S4(p[0], p[1]), F = a41F(q), h = 1e-4; [1, 3.3, 6].forEach(function (t) { var xr = a41XR(q, t), g = a41Go(q, xr, t), b = a41Back(q, A41.xO, t), c = a41Img(q, b); e = Math.max(e, Math.abs(a41Back(q, xr, t) - g), Math.abs(c.x - q.V * (t - c.t) - A41.xO), Math.abs(A41.f * (b - a41Back(q, A41.xO, t - h)) / h / F.f2 - 1), Math.abs(A41.f * (g - a41Go(q, a41XR(q, t - h), t - h)) / h / F.f1 - 1), Math.abs(A41.f * (a41Go(q, A41.xO, t) - a41Go(q, A41.xO, t - h)) / h / F.fd - 1)); }); });
  var g1 = a41F({ w: 0, u: -1 }, 678), g2 = a41F({ w: 0, u: 2 }, 513); out.m41 = [g1.f2, g1.N, g2.f2, g2.N].map(function (x) { return +x.toFixed(2); }); out.m42 = A42.map(function (p) { return a42Ans(p).map(function (a) { return [a.dir, a.role, a.sg, +a.f.toFixed(6)]; }); });
  /* ④-3：静止なら風があっても同じ。644 Hz・風 2 m/s、音源 20・観測者 5（構成案の問 A） */
  out.m43 = [a3F(S3('W', 0, 0, 0, 68), 'R'), a3F(S3('W', 0, 0, 0, 68), 'L'), 644 * (342 - 5) / (342 - 20)].map(function (x) { return +x.toFixed(3); });
  /* ④-4：時刻 te に E から出た音が届く。振動数は受け取る波の数と合う。真横で出した音が届くとき 680 Hz。712 Hz・20 m/s・cosθ ＝ −4/5 で 680 Hz */
  [[102, 2], [20, 3], [170, 1]].forEach(function (p) { var q = a44Q({ v: { vS: p[0], d: p[1] } }), h = 1e-4; [q.T * 0.2, q.T * 0.5, q.T * 0.9].forEach(function (t) { var n = a44Now(q, t); e = Math.max(e, Math.abs(A44.Vs * (t - n.te) - n.r), Math.abs(A44.f * (n.te - a44Te(q, 0, q.d, t - h)) / h / n.f - 1)); }); e = Math.max(e, Math.abs(a44Now(q, a44Side(q)).f - 680) / 680, a44Side(q) < q.T ? 0 : 1); }); out.m44 = +DOP.f(712, 340, -16, 0).toFixed(3);
  out.m4err = +e.toExponential(0); out.m4_ok = e < 1e-3 && Math.round(out.m41[0]) === 682 && Math.round(out.m41[1]) === 4 && Math.round(out.m41[2]) === 507 && Math.round(out.m41[3]) === 6 && JSON.stringify(out.m42) === '[[[1,"O",-1,720],[-1,"S",1,765]],[[1,"O",1,720],[-1,"S",-1,680]]]' && JSON.stringify(out.m43) === '[680,680,674]' && out.m44 === 680;
  out.all_ok = out.m4_ok && out.m3_ok && out.V_ok && out.m11_ok && out.m11wave_ok && out.m211_ok && out.m212_ok && out.m22_ok && out.m23_ok && out.m12_ok && out.eig_ok && out.dop_ok;
  return out;
}
window.TEST = {
  check: check,
  sims: function () { return SIM_BY_ID; },
  state: function () { var o = {}; Object.keys(SIM_BY_ID).forEach(function (k) { var s = SIM_BY_ID[k]; o[k] = { v: s.v, t: +s.t.toFixed(6), playing: s.playing, cam: s.cam }; }); return o; }
};
