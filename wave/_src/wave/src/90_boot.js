/* ===== 90_boot.js ===== */
/* =========================================================================
   90_boot.js … 自動テスト用の窓口（window.TEST）と、物理の検算 check()
   ========================================================================= */
'use strict';
function check() {
  var out = {}, near = function (a, b, tol) { return Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b)); }, e, x, t;
  /* 波の式：位置 x の変位は、x/v 前の波源の変位（y₀(t − x/v)）と同じ */
  e = 0; for (t = 0; t < 3; t += 0.0173) for (x = 0; x <= 6; x += 0.0731) if (t > x / 4) e = Math.max(e, Math.abs(WV.yFrom0(0.2, 0.5, 4, x, t) - WV.y(0.2, 0.5, 2.0, x, t)), Math.abs(WV.y0(0.2, 0.5, t - x / 4) - WV.y(0.2, 0.5, 2.0, x, t)));
  out.delay_vs_formula = +e.toExponential(1); out.delay_ok = e < 1e-12;
  /* ①-2〜①-4：λ = 2.0 m、v = 4.0 m/s → T = 0.50 s、f = 2.0 Hz */
  out.m1s1_ok = near(M1.s1.v * M1.s1.T, 2.0) && near(1 / M1.s1.T, 2.0);
  /* 負の向き・初期位相：WV の計算と、画面に書いた式が同じ。山が進む向き。φ = 0 なら ①-2 と同じ */
  var en = 0; for (t = 0; t < 2; t += 0.0173) for (x = 0; x <= 6; x += 0.0731) {
    en = Math.max(en, Math.abs(WV.yNeg(0.2, 0.5, 4, x, t) - 0.2 * Math.sin(2 * Math.PI * (t / 0.5 + x / 2))), Math.abs(WV.yNeg(0.2, 0.5, 4, x, t) - WV.yNeg(0.2, 0.5, 4, x - 4 * 0.01, t + 0.01)));
    M1PH.forEach(function (p) { en = Math.max(en, Math.abs(WV.yPhi(0.2, 0.5, 4, p[0] * Math.PI, x, t) - 0.2 * Math.sin(2 * Math.PI * (t / 0.5 - x / 2) + p[0] * Math.PI))); }); en = Math.max(en, Math.abs(WV.yPhi(0.2, 0.5, 4, 0, x, t) - WV.y(0.2, 0.5, 2, x, t)));
  }
  out.negphi = +en.toExponential(1); out.negphi_ok = en < 1e-12;
  /* step②・step③：止める時刻 ts の点 P の変位と、x/v ちがう時刻 te の原点の変位が、どちらも最大値の 7 割。時刻は 0〜2.0 s の中 */
  var es = 0, tb = 0; ['pos', 'neg', 'phi'].forEach(function (kd) { M1PH.forEach(function (p) { for (var k = kd === 'neg' ? 20 : 0; k <= 60; k += kd === 'neg' ? 20 : 1) {
    var s = { kind: kd, v: { x: k / 10, ph: p[0] * Math.PI } }, ts = m1Ts(s), te = m1RefTe(s, ts); es = Math.max(es, Math.abs(m1s1Y(s, k / 10, ts) - 0.14), Math.abs(m1s1Y(s, 0, te) - 0.14)); if (ts < 0 || te < 0 || ts >= 2 || te >= 2) tb++;
  } }); });
  out.step3 = [+es.toExponential(1), tb]; out.step3_ok = es < 1e-9 && !tb;
  /* ①-3：t = 0 に点 P に届き、x/v 後に原点に届く。先頭でとぎれない。点 P の変位は、x/v 後の原点の変位と同じ。届いた後は、画面の式と同じ */
  var ng = 0, ok3 = true; for (var xp = 2; xp <= 6; xp += 2) { var sn = { kind: 'neg', v: { x: xp } }, dl = xp / 4;
    ok3 = ok3 && m1s1Y(sn, xp, 0) === 0 && m1s1Y(sn, 0, dl - 0.001) === 0 && m1s1Y(sn, xp, 0.05) > 0 && m1s1Y(sn, 0, dl + 0.05) > 0;
    for (t = 0.003; t < 2; t += 0.0137) { ng = Math.max(ng, Math.abs(m1s1Y(sn, xp, t) - m1s1Y(sn, 0, t + dl)), Math.abs(m1s1Y(sn, xp, t) - 0.2 * Math.sin(2 * Math.PI * (t / 0.5 + xp / 2)))); ok3 = ok3 && Math.abs(m1s1Y(sn, xp - 4 * t + 1e-7, t)) < 1e-5; } }
  /* ①-4：t = 0 は原点だけが位相 φ の変位で、ほかはまだ 0。点 P は x/v までは 0、そのあと原点より x/v 遅れて同じ振動 */
  M1PH.forEach(function (p) { var sp = { kind: 'phi', v: { x: 3, ph: p[0] * Math.PI } }; ok3 = ok3 && near(m1s1Y(sp, 0, 0), 0.2 * Math.sin(p[0] * Math.PI)) && m1s1Y(sp, 0.1, 0) === 0 && m1s1Y(sp, 3, 0.749) === 0; for (t = 0.753; t < 2; t += 0.0137) ng = Math.max(ng, Math.abs(m1s1Y(sp, 3, t) - m1s1Y(sp, 0, t - 0.75)), Math.abs(m1s1Y(sp, 3, t) - 0.2 * Math.sin(2 * Math.PI * (t / 0.5 - 1.5) + p[0] * Math.PI))); });
  out.m1s2_front = [+ng.toExponential(1), ok3]; out.negphi_ok = out.negphi_ok && ng < 1e-9 && ok3;
  /* 波が届く前は 0（t < x/v） */
  out.m1s1_front = WV.yFrom0(0.2, 0.5, 4, 3.0, 0.7499) === 0 && WV.yFrom0(0.2, 0.5, 4, 3.0, 0.80) !== 0;
  /* mλ 離れた点は同位相（変位の差 0）、(m + 1/2)λ 離れた点は逆位相（変位の和 0） */
  var e1 = 0, e2 = 0;
  for (var m = 0; m < 4; m++) for (t = 0; t < 2; t += 0.0137) for (x = 0; x < 2; x += 0.13) { e1 = Math.max(e1, Math.abs(m1s3Y(x, t) - m1s3Y(x + m * 2.0, t)), Math.abs(m1s3Y(x, t) - m1s3Y(x, t + m * 0.5))); e2 = Math.max(e2, Math.abs(m1s3Y(x, t) + m1s3Y(x + (m + 0.5) * 2.0, t)), Math.abs(m1s3Y(x, t) + m1s3Y(x, t + (m + 0.5) * 0.5))); }
  out.same_phase = +e1.toExponential(1); out.opp_phase = +e2.toExponential(1); out.phase_ok = e1 < 1e-9 && e2 < 1e-9 && WV.phase(4, 2) === 1 && WV.phase(3, 2) === -1 && WV.phase(2.5, 2) === 0;
  /* ①-6：y = 0.30 sin 2π(t/1.0 − x/0.80) → T = 1.0 s、λ = 0.80 m、v = 0.80 m/s、正の向き */
  var q = M1S4.def, n = EQN.num(q), e4 = 0;
  out.m1s4 = { T: q.T, lam: q.lam, v: EQN.v(q), dir: EQN.dir(q), written: [n.t, n.x] };
  for (t = 0; t < 3; t += 0.0171) { for (x = 0; x < 2; x += 0.1) e4 = Math.max(e4, Math.abs(EQN.y(q, x, t) - 0.30 * Math.sin(2 * Math.PI * (t / 1.0 - x / 0.80)))); }
  out.m1s4_ok = near(EQN.v(q), 0.80) && EQN.dir(q) === 1 && n.t === 1 && n.x === 0.8 && e4 < 1e-9;
  /* どの部品の組でも、画面に書いた数から計算した波と、図の波が同じ。山が進む向きも答えと同じ */
  var e5 = 0, bad = 0, cnt = 0, dirBad = 0;
  ['a', 'v'].forEach(function (f) { M1S4.T.forEach(function (T) { M1S4[f === 'v' ? 'v' : 'lam'].forEach(function (X) { var L = f === 'v' ? +(X * T).toFixed(6) : X; [1, -1].forEach(function (s) { [1, -1].forEach(function (g) {
    var p = { s: s, g: g, T: T, lam: L, form: f }, w = EQN.num(p); cnt++;
    if (Math.abs(parseFloat(num2(w.t)) - w.t) > 1e-9 || Math.abs(parseFloat(num2(w.x)) - w.x) > 1e-9) bad++;
    for (var k = 0; k < 40; k++) e5 = Math.max(e5, Math.abs(EQN.y(p, k * 0.037, k * 0.051) - EQN.yWritten(p, k * 0.037, k * 0.051)));
    var dt = T / 50, dx = EQN.dir(p) * EQN.v(p) * dt; for (k = 0; k < 10; k++) if (Math.abs(EQN.y(p, 0.3 + k * 0.1 + dx, dt) - EQN.y(p, 0.3 + k * 0.1, 0)) > 1e-9) dirBad++;
  }); }); }); }); });
  out.m1s4_all = [cnt, bad, dirBad, +e5.toExponential(1)]; out.m1s4_all_ok = !bad && !dirBad && e5 < 1e-9;
  /* 水面の式（ヒーローの絵）：|l₁ − l₂| = 2λ で振幅 2、2.5λ で 0。壁は腹。屈折は境界で変位がつながる。45° → 30° */
  var y25 = Math.sqrt((2.5 * 2.5 / 1.5625 - 1) * 2.4375), a1 = 0, a2 = 0, w0 = 0, wm = 0, jm = 0;
  for (t = 0; t < 1; t += 0.001) {
    a1 = Math.max(a1, Math.abs(WATER.two(4, 1, 1, 2, 3, t))); a2 = Math.max(a2, Math.abs(WATER.two(4, 1, 1, 2.5, y25, t)));
    w0 = Math.max(w0, Math.abs(WATER.refl(1, 1, 0.7, 0.3, 0, t))); wm = Math.max(wm, Math.abs(WATER.refl(1, 1, 0.7, 0.3, 0.25 / Math.cos(0.7), t)));
    jm = Math.max(jm, Math.abs(WATER.refr(1, 1, Math.PI / 4, Math.SQRT2, 0.37, -1e-12, t) - WATER.refr(1, 1, Math.PI / 4, Math.SQRT2, 0.37, 0, t)));
  }
  out.water = [+a1.toFixed(3), +a2.toFixed(3), +w0.toFixed(3), +wm.toFixed(3), +jm.toExponential(1)]; out.water_ok = near(a1, 2, 1e-3) && a2 < 1e-3 && near(w0, 2, 1e-3) && wm < 1e-9 && jm < 1e-9;
  out.refr_deg = +(Math.asin(Math.sin(Math.PI / 4) / Math.SQRT2) * 180 / Math.PI).toFixed(6);
  /* ②-1：節は全時刻 0（波が両方届いたあと）、腹は 2A、節の間隔 λ/2 */
  var a0 = 0; for (t = 6; t <= 10; t += 0.01) { a0 = Math.max(a0, Math.abs(m2s1R(6, t) + m2s1L(6, t))); }
  out.m2s1 = +a0.toFixed(3); out.m2s1_ok = near(a0, 2, 1e-3);
  /* 両方届いた所だけの節：x の節に 2 つの波が着くのは t = max(x, 12 − x)/2 */
  var n1 = 0; for (t = 6; t <= 10; t += 0.01) [1, 3, 5, 7, 9, 11].forEach(function (x) { if (t * 2 >= Math.max(x, 12 - x)) n1 = Math.max(n1, Math.abs(m2s1R(x, t) + m2s1L(x, t))); }); out.m2s1_node = +n1.toExponential(1); out.m2s1_ok = out.m2s1_ok && n1 < 1e-9;
  /* ②-1 の逆位相：中点は節、腹（奇数 m）は 2A、止まる時刻 10 s で腹がいちばん大きい */
  var o0 = 0, o1 = 0; for (t = 6; t <= 10; t += 0.01) { o0 = Math.max(o0, Math.abs(m2s1R(6, t) - m2s1L(6, t))); o1 = Math.max(o1, Math.abs(m2s1R(7, t) - m2s1L(7, t))); } out.m2s1_opp = o0 < 1e-9 && near(o1, 2, 1e-3) && near(Math.abs(m2s1R(7, 10) - m2s1L(7, 10)), 2, 1e-9) && near(Math.abs(m2s1R(6, 9.5) + m2s1L(6, 9.5)), 2, 1e-9); out.m2s1_ok = out.m2s1_ok && out.m2s1_opp;
  /* ②-2：強めあう線の上は振幅 2、弱めあう線・節の上は 0（間隔・周期・同位相／逆位相の全部の組）。線の本数。外側の振幅 */
  var bs = 0, bw = 0, bn = 0, bo = 0; [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6].forEach(function (d) { [0.03, 0.04, 0.05, 0.06, 0.08].forEach(function (T) { [false, true].forEach(function (op) {
    var q = { d: d, T: T, lam: +(20 * T).toFixed(6), opp: op }, amp = function (x, y) { var a = m2Y(q, 1, 1, x, y, 0), b = m2Y(q, 1, 1, x, y, T / 4); return Math.hypot(a, b); };
    [true, false].forEach(function (st) { m2Diffs(q, st).forEach(function (D) { if (d - D < 1e-6) return; [-3, 0.7, 2.2].forEach(function (y) { [1, -1].forEach(function (g) { var a = amp(m2Curve(q, D, g, y), y); if (st) bs = Math.max(bs, Math.abs(a - 2)); else bw = Math.max(bw, a); }); }); }); });
    m2Nodes(q).forEach(function (x) { bn = Math.max(bn, amp(x, 0)); }); bo = Math.max(bo, Math.abs(amp(d / 2 + 1.3, 0) - 2 * m2Outside(q)));
  }); }); });
  var q4 = { d: 4, T: 0.05, lam: 1, opp: false }, q4o = { d: 4, T: 0.05, lam: 1, opp: true }, nl = function (q) { return m2Nodes(q).length; }, sp = m2Snap(q4, [1.03, 2.0]);
  out.m2s2 = [+bs.toExponential(1), +bw.toExponential(1), +bn.toExponential(1), +bo.toExponential(1), nl(q4), nl(q4o), m2Judge(q4, 2, 3).D, m2Judge(q4, 2, 3).k2, m2Judge(q4o, 2, 3).k2, m2Judge(q4, sp[0], sp[1]).on, m2Outside(q4o) < 1e-9];
  out.m2s2_ok = bs < 1e-7 && bw < 1e-7 && bn < 1e-7 && bo < 1e-7 && nl(q4) === 8 && nl(q4o) === 7 && m2Judge(q4, 2, 3).k2 === 'S' && m2Judge(q4o, 2, 3).k2 === 'W' && near(m2Judge(q4, 2, 3).D, 2);
  /* ②-2 の点：山×山・谷×谷は変位 ±2、山×谷は 0（どの時刻でも） */
  var bc = 0; [q4, q4o, { d: 3.5, T: 0.08, lam: 1.6, opp: true }].forEach(function (q) { [0, 0.013, 0.031].forEach(function (t) { m2Cross(q, t, 6, true, true).forEach(function (p) { bc = Math.max(bc, Math.abs(Math.abs(m2Y(q, 1, 1, p[0], p[1], t)) - (p[2] ? 2 : 0))); }); }); });
  out.m2pt = [+bc.toExponential(1), m2Cross(q4, 0.01, 6, true, false).length, m2Cross(q4, 0.01, 6, false, true).length]; out.m2pt_ok = bc < 1e-6 && out.m2pt[1] > 20 && out.m2pt[2] > 20;
  /* 着く時刻 τ の傾き × v ＝ 進む向きの単位ベクトル（波面と射線は垂直） */
  var gt = function (f, x, y) { var h = 1e-4, a = f(x, y)[1]; return [(f(x + h, y)[1] - a) / h, (f(x, y + h)[1] - a) / h]; }, G0 = { W: 1300, h: 740, S: 100, cx: 650, cy: 651 };
  /* ③-3：反射波の進む向きは入射波を y だけ逆にした向き（i = j）、壁の上では 2 つの波が同じ時刻に同じ振幅で着く（腹）。点の波源の反射波は、壁に映った波源からの道のりで決まる */
  var r2 = 0; [0, 20, 45, 75].forEach(function (d) { var a = d * RAD, b = m3Beam(G0, a), w = m32W({}, b), p = gt(w[0], 0.7, 1.1), q = gt(w[1], 0.7, 1.1);
    r2 = Math.max(r2, Math.abs(p[0] * M3.v - Math.sin(a)), Math.abs(p[1] * M3.v + Math.cos(a)), Math.abs(q[0] - p[0]), Math.abs(q[1] + p[1])); for (x = -3; x < 3; x += 0.4) { var u = w[0](x, 0), v = w[1](x, 0); r2 = Math.max(r2, Math.abs(u[0] - v[0]), Math.abs(u[1] - v[1])); } });
  out.m3s2 = +r2.toExponential(1); out.m3s2_ok = r2 < 1e-6;
  /* ③-4：境界で着く時刻と振幅がつながる・屈折の法則・速さ v₂ で進む・臨界角 45°・全反射の振幅 */
  var r3 = 0, r4 = 0; [false, true].forEach(function (rev) { [0, 15, 30, 45, 60, 75].forEach(function (d) { var q = m33q({ rev: rev, v: { i: d } }), b = m3Beam(G0, q.i), w = m33W(q, b, false), up = function (x) { var a = w[0](x, 0), c = w[1] ? w[1](x, 0) : [0, a[1]]; return [a[0] + c[0], a[1]]; }; for (x = -4; x < 4; x += 0.37) { var A = up(x), B = w[0](x, -1e-12); r3 = Math.max(r3, Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1])); }
    if (!q.tot) { var g = gt(w[0], 0.4, -1.3); r4 = Math.max(r4, Math.abs(Math.hypot(g[0], g[1]) * q.v2 - 1), Math.abs(g[0] * q.v2 - q.sr), Math.abs(Math.sin(q.i) / Math.max(q.sr, 1e-12) - (d ? q.v1 / q.v2 : 0))); } }); });
  var tot = function (d) { return m33q({ rev: true, v: { i: d } }).tot; };
  out.m3s3 = [+r3.toExponential(1), +r4.toExponential(1), +(m33q({ rev: false, v: { i: 45 } }).r / RAD).toFixed(6), +(m33q({ rev: true, v: { i: 45 } }).r / RAD).toFixed(3), tot(45), tot(50)];
  out.m3s3_ok = r3 < 1e-7 && r4 < 2e-3 && out.m3s3[2] === 30 && Math.abs(out.m3s3[3] - 90) < 0.01 && !tot(45) && tot(50);
  /* ④-1：どの素元波も、次の波面にちょうど接する（中心から次の波面までの距離 = vt）。4 回で 4.0 cm 進む */
  var h1 = 0; [0, 1].forEach(function (kd) { for (t = 0.001; t < 0.2; t += 0.0077) { var a = m41St(t), R0 = (kd ? M4.s1.x0 : M4.s1.r0) + a.k * M4.s1.d; m41Pts(kd, R0, true).forEach(function (p) { h1 = Math.max(h1, Math.abs((kd ? R0 + a.u - Math.abs(p[0]) : R0 + a.u - Math.hypot(p[0], p[1])) - a.u)); }); h1 = Math.max(h1, Math.abs(a.k * M4.s1.d + a.u - M3.v * t)); } });
  out.m4s1 = +h1.toExponential(1); out.m4s1_ok = h1 < 1e-9;
  /* ④-2：AC ⊥ DC、AB ⊥ BD、途中の点の素元波も直線 DC に接する、反射は i = j、屈折は sin i/sin r = √2 */
  var h2 = 0; ['re', 'rf'].forEach(function (kd) { for (var d = 25; d <= 60; d += 5) { var q = m42q({ kind: kd, v: { i: d } }), L = q.L, dc = [q.C[0] - L, q.C[1]], n = Math.hypot(dc[0], dc[1]); h2 = Math.max(h2, Math.abs(q.C[0] * dc[0] + q.C[1] * dc[1]), Math.abs(q.B[0] * (q.B[0] - L) + q.B[1] * q.B[1]), Math.abs(Math.hypot(q.B[0] - L, q.B[1]) - q.BD), Math.abs(kd === 're' ? q.r - q.i : Math.sin(q.i) / Math.sin(q.r) - Math.SQRT2));
    for (var m = 1; m < 6; m++) h2 = Math.max(h2, Math.abs(Math.abs((L * m / 6 - L) * dc[1]) / n - (1 - m / 6) * q.AC)); } });
  out.m4s2 = +h2.toExponential(1); out.m4s2_ok = h2 < 1e-9;
  /* ④-3：とても広いすき間では平面波（振幅 1）、障害物 + すき間 = 平面波、幅が波長と同じなら 30° の向きにも半分以上の振幅で広がり、6 倍なら 0.12 倍より小さい、せまいすき間は 1/√r */
  var am = function (l, a, r, d) { var p = m43Gap(l, a, r * Math.cos(d * RAD), r * Math.sin(d * RAD)); return Math.hypot(p[0], p[1]); }, wide = m43Gap(1, 30, 1.3, 0), bb = m43Psi({ ob: true, a: 2, lam: 1 }, 3, 1.1), gg = m43Psi({ ob: false, a: 2, lam: 1 }, 3, 1.1);
  var fr = 0; [10, 20, 30, 40, 50, 60].forEach(function (d) { var b = Math.PI * Math.sin(d * RAD); fr = Math.max(fr, Math.abs(am(2, 2, 15, d) / am(2, 2, 15, 0) - Math.cos(d * RAD) * Math.sin(b) / b)); });      /* 遠くの振幅の分布は、単スリットの式 cosθ・sin β/β（β = πa sinθ/λ）と同じ */
  out.m4s3 = [+Math.hypot(wide[0] - Math.cos(TAU * 1.3), wide[1] - Math.sin(TAU * 1.3)).toFixed(3), +fr.toFixed(4), +am(2, 2, 15, 30) / am(2, 2, 15, 0) > 0.5 && am(1, 6, 15, 30) / am(1, 6, 15, 0) < 0.12, +(am(2, 0.5, 4, 0) / am(2, 0.5, 8, 0)).toFixed(3)];
  out.m4s3_ok = out.m4s3[0] < 0.12 && fr < 0.02 && out.m4s3[2] && Math.abs(out.m4s3[3] - Math.SQRT2) < 0.03 && Math.hypot(bb[0] + gg[0] - 1, bb[1] + gg[1]) < 1e-9;
  /* ④-4：屈折した列の角は sinθ₂ = sin50°/2.5（約 18°）、間は λ₁/2.5。反射した列は来たときと同じ角 */
  var dg = function (k, j0, j1, tau) { var a = m44Pos(k, j0, tau), b = m44Pos(k, j1, tau); return Math.abs(Math.atan2(b.y - a.y, b.x - a.x)) / RAD; }, g1 = m44Pos('f', 2, 9), g2 = m44Pos('f', 2, 9 - M44.Tf);
  out.m4s4 = [+dg('f', 0, 6, 1).toFixed(6), +dg('f', 0, 6, 11).toFixed(6), +dg('r', 0, 3, 1).toFixed(6), +dg('r', 0, 3, 11).toFixed(6), +(Math.hypot(g1.x - g2.x, g1.y - g2.y) / M44.v1 / M44.Tf).toFixed(6)];
  out.m4s4_ok = JSON.stringify(out.m4s4) === JSON.stringify([50, +(Math.asin(Math.sin(50 * RAD) / 2.5) / RAD).toFixed(6), 40, 40, 0.4]);
  /* ⑤：山の間隔は前 (V−vS)/f・後ろ (V+vS)/f、山の円の上は変位 1、衝撃波の線は円の接線で sin θ = V/vS、観測者の数えた山 = f′ */
  var e5 = 0; [0, 2, 6, 12, 18].forEach(function (v) { var c = m5Crests(1, -6.5, v, 99), L = m5Lam(v); e5 = Math.max(e5, Math.abs(c[1].x + c[1].r - c[2].x - c[2].r + 0) - 0 > 0 ? Math.abs(Math.abs(c[1].x + c[1].r - c[2].x - c[2].r) - L.f) : 0, Math.abs(Math.abs(c[1].x - c[1].r - c[2].x + c[2].r) - L.b)); [0.3, 1.2, 2.5].forEach(function (a) { e5 = Math.max(e5, Math.abs(m5U(c[3].x + c[3].r * Math.cos(a), c[3].r * Math.sin(a), 1, -6.5, v, false) - 1)); }); });
  /* ⑤-1：初めの 0.4 s は止まったまま波を出す。波が出た時刻 t′ を二分法で求めた値と同じ */
  [2, 6, 12, 18].forEach(function (v) { [0.3, 0.6, 1.1].forEach(function (t) { [[9, 0], [-9, 0], [3, 4], [-5, -3.5]].forEach(function (p) { var f = function (e) { return Math.hypot(p[0] + 6.5 - v * Math.max(0, e - 0.4), p[1]) - M5.V * (t - e); }, a = -5, b = t, m; for (var i = 0; i < 80; i++) { m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } e5 = Math.max(e5, Math.abs(m5U(p[0], p[1], t, -6.5, v, false, 0.4) - (a < 0 ? 0 : Math.sin(TAU * M5.f * a)))); }); }); });
  [24, 30].forEach(function (v) { var th = Math.asin(M5.V / v); m5Crests(0.5, -6.5, v, 99).forEach(function (c) { e5 = Math.max(e5, Math.abs((-6.5 + v * 0.5 - c.x) * Math.sin(th) - c.r)); }); });
  var n5 = [[0, 0], [-4, 0], [4, 0], [-8, 0], [0, 4], [-4, 4]].map(function (p) { var q = m52q({ def: DEFS.m5s3, v: { vO: p[0], vS: p[1] } }); return [m52N(q, q.h + 1), +q.f.toFixed(3)]; }); n5.forEach(function (p) { if (Math.abs(p[0] - p[1]) > 1) e5 = 9; });
  out.m5 = [+e5.toExponential(1), n5]; out.m5_ok = e5 < 1e-6 && n5[0][0] === 10 && n5[1][0] === 12;
  /* ③-2：境界の前後で、山と山の間が v/f */
  var qb = m3bQ({ v: { h: 1 } }), cb = m3bCrests(qb, 6.4), h3 = 0; cb.forEach(function (x, i) { if (Math.abs(m3bU(qb, x, 6.4) - 1) > 1e-6) h3 = 1; if (i && cb[i - 1] > M3B.xb) h3 = Math.max(h3, Math.abs(x - cb[i - 1] - qb.l2)); if (i && x < M3B.xb) h3 = Math.max(h3, Math.abs(x - cb[i - 1] - qb.l1)); });
  out.m3sB = +h3.toExponential(1); out.m3sB_ok = h3 < 1e-6 && Math.abs(qb.v1 / qb.v2 - 2) < 1e-9;
  /* ⑥：屈折の道のりは屈折の法則を満たす・S→Q→P ＝ S′P・平面波の経路差 ＝ 時刻の差・波面の点には本当にその時刻に着く */
  var h6 = [0, 0, 0]; ['a', 'b'].forEach(function (bd) { var s6 = { bd: bd, pt: true, look: 't', v: { i: 30 } }, q = m6q(s6); [[1, 1], [4, 2], [7, 0.4], [3, 5]].forEach(function (p) { var u = m6Foot(q, 3, p[0], p[1]); h6[0] = Math.max(h6[0], Math.abs(u / Math.hypot(u, 3) / q.v1 - (p[0] - u) / Math.hypot(p[0] - u, p[1]) / q.v2)); });
    m6Front(q, 3, 0.4).forEach(function (p) { if (p[1] < -0.02) h6[1] = Math.max(h6[1], Math.abs(m6Tau(q, 3, p[0], -p[1]) - 0.4)); });
    s6.look = 'r'; s6.pt = false; q = m6q(s6); var w6 = m33W(q, m3Beam(G0, q.i), q.R); h6[2] = Math.max(h6[2], Math.abs((w6[1](1, 1.5)[1] - w6[0](1, 1.5)[1]) * q.v1 - m6D(q, s6, [1, 1.5]))); });
  out.m6 = h6.map(function (x) { return +x.toExponential(1); }); out.m6_ok = h6[0] < 1e-9 && h6[1] < 1e-6 && h6[2] < 1e-9;
  out.all_ok = out.m3sB_ok && out.m6_ok && out.m4s4_ok && out.m5_ok && out.m2pt_ok && out.m3s2_ok && out.m3s3_ok && out.m4s1_ok && out.m4s2_ok && out.m4s3_ok && out.step3_ok && out.negphi_ok && out.m2s1_ok && out.m2s2_ok && out.delay_ok && out.m1s1_ok && out.m1s1_front && out.phase_ok && out.m1s4_ok && out.m1s4_all_ok && out.water_ok && out.refr_deg === 30;
  return out;
}
window.TEST = {
  check: check,
  sims: function () { return SIM_BY_ID; },
  state: function () { var o = {}; Object.keys(SIM_BY_ID).forEach(function (k) { var s = SIM_BY_ID[k]; o[k] = { v: s.v, t: +s.t.toFixed(6), playing: s.playing, xA: s.xA, xB: s.xB, q: s.q, pred: s.pred, shown: s.shown, cam: s.cam }; }); return o; }
};
