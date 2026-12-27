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
  /* ①-1・①-2：λ = 2.0 m、v = 4.0 m/s → T = 0.50 s、f = 2.0 Hz */
  out.m1s1_ok = near(M1.s1.v * M1.s1.T, 2.0) && near(1 / M1.s1.T, 2.0) && near(M1.s2.lam / M1.s2.T, 4.0);
  /* 波が届く前は 0（t < x/v） */
  out.m1s1_front = WV.yFrom0(0.2, 0.5, 4, 3.0, 0.7499) === 0 && WV.yFrom0(0.2, 0.5, 4, 3.0, 0.80) !== 0;
  /* mλ 離れた点は同位相（変位の差 0）、(m + 1/2)λ 離れた点は逆位相（変位の和 0） */
  var e1 = 0, e2 = 0;
  for (var m = 0; m < 4; m++) for (t = 0; t < 2; t += 0.0137) for (x = 0; x < 2; x += 0.13) { e1 = Math.max(e1, Math.abs(m1s2Y(x, t) - m1s2Y(x + m * 2.0, t))); e2 = Math.max(e2, Math.abs(m1s2Y(x, t) + m1s2Y(x + (m + 0.5) * 2.0, t))); }
  out.same_phase = +e1.toExponential(1); out.opp_phase = +e2.toExponential(1); out.phase_ok = e1 < 1e-9 && e2 < 1e-9 && WV.phase(4, 2) === 1 && WV.phase(3, 2) === -1 && WV.phase(2.5, 2) === 0;
  /* ①-4：y = −0.30 sin 2π(t/1.0 − x/0.80) → T = 1.0 s、λ = 0.80 m、v = 0.80 m/s、正の向き */
  var q = M1S4.def, n = EQN.num(q), e4 = 0;
  out.m1s4 = { T: q.T, lam: q.lam, v: EQN.v(q), dir: EQN.dir(q), written: [n.t, n.x] };
  for (t = 0; t < 3; t += 0.0171) { for (x = 0; x < 2; x += 0.1) e4 = Math.max(e4, Math.abs(EQN.y(q, x, t) + 0.30 * Math.sin(2 * Math.PI * (t / 1.0 - x / 0.80)))); }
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
  out.all_ok = out.delay_ok && out.m1s1_ok && out.m1s1_front && out.phase_ok && out.m1s4_ok && out.m1s4_all_ok && out.water_ok && out.refr_deg === 30;
  return out;
}
window.TEST = {
  check: check,
  sims: function () { return SIM_BY_ID; },
  state: function () { var o = {}; Object.keys(SIM_BY_ID).forEach(function (k) { var s = SIM_BY_ID[k]; o[k] = { v: s.v, t: +s.t.toFixed(6), playing: s.playing, xA: s.xA, xB: s.xB, q: s.q, pred: s.pred, shown: s.shown, cam: s.cam }; }); return o; }
};
