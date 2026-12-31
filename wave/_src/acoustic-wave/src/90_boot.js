/* ===== 90_boot.js ===== */
/* =========================================================================
   90_boot.js … 自動テスト用の窓口（window.TEST）と、物理の検算 check()
   ========================================================================= */
'use strict';
function check() {
  var out = {}, near = function (a, b, tol) { return Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b)); }, e, i, t;
  /* ①-1：V = 331.5 + 0.6t、λ = V/f */
  out.V = [WAVE.V(0), WAVE.V(15), +WAVE.V(-20).toFixed(6), WAVE.V(40)]; out.V_ok = out.V[0] === 331.5 && near(out.V[1], 340.5) && near(out.V[2], 319.5) && near(out.V[3], 355.5);
  out.m11 = M11.f.map(function (f) { var q = m11Q({ v: { lf: lg(f), tc: 15 } }); return [q.f, +q.lam.toPrecision(4), +q.L.toPrecision(3), q.K, +(q.L / q.lam).toFixed(1)]; });
  out.m11_ok = out.m11.every(function (r, i) { return r[0] === M11.f[i] && near(r[1], 340.5 / r[0], 1e-3) && r[4] >= 2 && r[4] <= 20; });
  /* 図の中の波：r だけ離れた粒は、r/V 遅れて音源と同じ振動。届く前は 0。密の所で密度の変化が最大、変位は 0。粒は追いこさない（振幅 × 2π/λ < 1） */
  e = 0; var s = { v: { lf: lg(440), tc: 15 } }, q = m11Q(s), A = M11.AMP * q.lam;
  for (t = 0.05; t < 9; t += 0.0713) for (i = 0; i < 40; i++) { var r = i / 40 * q.L, d = r / (q.V / q.K); e = Math.max(e, Math.abs(m11U(q, r, t) - (t < d ? 0 : m11U(q, 0, t - d)))); }
  LONG.marks(q.lam, q.fS, 7.3, q.L).forEach(function (m) { e = Math.max(e, Math.abs(m11U(q, m.x, 7.3)), Math.abs(m11D(q, m.x, 7.3) - (m.k === 'mitsu' ? 1 : -1))); });
  for (i = 1; i < 400; i++) { var a = i / 400 * q.L, h = q.L / 400; if (a + h + A * m11U(q, a + h, 7.3) <= a + A * m11U(q, a, 7.3)) e = 9; }
  out.m11wave = +e.toExponential(1); out.m11wave_ok = e < 1e-9;
  /* となりあう密と密の間が λ */
  var C = LONG.marks(q.lam, q.fS, 7.3, q.L).filter(function (m) { return m.k === 'mitsu'; }); out.lam_ok = C.length > 4 && C.every(function (m, i) { return !i || near(m.x - C[i - 1].x, q.lam, 1e-9); });
  /* ①-2：最初は λ = 1.2 m、T = 2.0 s */
  var m = m1s3Q({ v: { v: M1.s3.v0, f: M1.s3.f0, A: M1.s3.A0 } }); out.m12_ok = near(m.lam, 1.2) && near(m.T, 2);
  /* ①-3：弦は両端が節。閉管（3 倍振動）は、閉じた端が節・開いた端が腹 */
  out.eig_ok = Math.abs(EIG.string(2, 0)) < 1e-9 && Math.abs(EIG.string(2, 1)) < 1e-9 && EIG.closed(3, 0) === 0 && near(Math.abs(EIG.closed(3, 1)), 1);
  /* ドップラー：正面から来る・遠ざかるときは V/(V∓v)。いま届いた音は、本当に τ 前にその位置から出た。式の符号 4 組（680 Hz、20 m/s） */
  e = Math.max(Math.abs(DOP.ratio(5, 0, 0.3) - 1 / 0.7), Math.abs(DOP.ratio(-5, 0, 0.3) - 1 / 1.3));
  [[3, 1], [-2, 4], [0, 2], [7, -3]].forEach(function (p) { var r = DOP.tau(p[0], p[1], 0.3); e = Math.max(e, Math.abs(Math.hypot(p[0] + 0.3 * r, p[1]) - r)); });
  out.dop = [[20, -20], [20, 20], [-20, -20], [-20, 20]].map(function (v) { return +DOP.f(680, 340, v[0], v[1]).toFixed(1); }); out.dop_ok = e < 1e-9 && JSON.stringify(out.dop) === '[765,680,680,604.4]';
  out.all_ok = out.V_ok && out.m11_ok && out.m11wave_ok && out.lam_ok && out.m12_ok && out.eig_ok && out.dop_ok;
  return out;
}
window.TEST = {
  check: check,
  sims: function () { return SIM_BY_ID; },
  state: function () { var o = {}; Object.keys(SIM_BY_ID).forEach(function (k) { var s = SIM_BY_ID[k]; o[k] = { v: s.v, t: +s.t.toFixed(6), playing: s.playing, dim: s.dim, trans: s.trans, cam: s.cam }; }); return o; }
};
