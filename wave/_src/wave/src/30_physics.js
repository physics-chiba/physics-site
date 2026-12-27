/* ===== 30_physics.js ===== */
/* =========================================================================
   30_physics.js … 物理の計算だけ（純粋な関数。描画を混ぜない）
   記号は教科書にそろえる：振幅 A・波長 λ・周期 T・振動数 f・速さ v。
   ★ 波はすべて「波源の単振動が、距離 r だけ離れた所へ r/v 遅れて伝わる」ことから作る：
     y(r, t) = y₀(t − r/v)、y₀(t) = A sin (2π/T)t。位相の細工はしない。減衰と分散は考えない。
   ========================================================================= */
'use strict';
var TAU = Math.PI * 2;
function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
function roundTo(x, step) { return Math.round(x / step) * step; }

var WV = {
  /* 波源の単振動 */
  y0: function (A, T, t) { return A * Math.sin(TAU / T * t); },
  /* x 軸の正の向きに進む正弦波（ずっと前から波が出ている） */
  y: function (A, T, lam, x, t) { return A * Math.sin(TAU * (t / T - x / lam)); },
  /* t = 0 に波源が動き始めた波：波が届くまで（t < r/v）は 0 */
  yFrom0: function (A, T, v, r, t) { var u = t - r / v; return u <= 0 ? 0 : WV.y0(A, T, u); },
  /* x 軸の負の向きに進む波（原点は y0）：位置 x の点は、原点より x/v 早く同じ振動をする */
  yNeg: function (A, T, v, x, t) { return WV.y0(A, T, t + x / v); },
  /* 正の向きに進む、原点の初期位相が φ の波 */
  yPhi: function (A, T, v, ph, x, t) { return A * Math.sin(TAU / T * (t - x / v) + ph); },
  /* 2 点の距離 d〔m〕から同位相（1）・逆位相（−1）・どちらでもない（0） */
  phase: function (d, lam) {
    var n = Math.abs(d) / lam * 2, k = Math.round(n);
    return Math.abs(n - k) > 1e-6 ? 0 : (k % 2 ? -1 : 1);
  }
};

/* ①-4：y = s·A sin 2π(t/T + g·x/λ)　s：振幅の前の符号、g：t と x の間の符号。
   g = −1 → x 軸の正の向き、g = ＋1 → 負の向き */
var EQN = {
  A: 0.30,
  y: function (q, x, t) { return q.s * EQN.A * Math.sin(TAU * (t / q.T + q.g * x / q.lam)); },
  dir: function (q) { return -q.g; },
  v: function (q) { return q.lam / q.T; },
  /* 式の形 → 式に書く数。a（周期の形）：2π(t/T, x/λ)　v（速さの形）：(2π/T)(t, x/v) */
  num: function (q) { return { t: q.T, x: q.form === 'v' ? q.lam / q.T : q.lam }; },
  /* 式に書いた数だけから計算した変位（書いた式と図が同じ波であることの検算用） */
  yWritten: function (q, x, t) {
    var n = EQN.num(q), T = parseFloat(num2(n.t)), k = parseFloat(num2(n.x));
    return q.s * EQN.A * Math.sin(q.form === 'v' ? TAU / T * (t + q.g * x / k) : TAU * (t / T + q.g * x / k));
  }
};

/* 水面（平面）の波：長さは cm、時間は s。変位は振幅 1 とした値 */
var WATER = {
  /* 1 つの波源（t = 0 に動き始める） */
  one: function (T, v, r, t) { return WV.yFrom0(1, T, v, r, t); },
  /* 2 つの波源（ずっと前から）。opp：逆位相 */
  two: function (d, lam, T, x, y, t, opp) {
    var a = Math.hypot(x + d / 2, y), b = Math.hypot(x - d / 2, y);
    return Math.sin(TAU * (t / T - a / lam)) + (opp ? -1 : 1) * Math.sin(TAU * (t / T - b / lam));
  },
  /* 反射（壁 y = 0、水面は y > 0。壁は腹）：入射波＋反射波。i：入射角〔rad〕 */
  refl: function (lam, T, i, x, y, t) {
    var a = x * Math.sin(i), b = y * Math.cos(i);
    return Math.sin(TAU * (t / T - (a - b) / lam)) + Math.sin(TAU * (t / T - (a + b) / lam));
  },
  /* 屈折（境界 y = 0。y < 0 が媒質 1、y > 0 が媒質 2。下へ進む）。i：入射角〔rad〕、n：v₁/v₂ */
  refr: function (lam1, T, i, n, x, y, t) {
    if (y < 0) return Math.sin(TAU * (t / T - (x * Math.sin(i) + y * Math.cos(i)) / lam1));
    var sr = Math.sin(i) / n, l2 = lam1 / n;
    return Math.sin(TAU * (t / T - (x * sr + y * Math.sqrt(1 - sr * sr)) / l2));
  }
};
/* 聞こえる音の範囲 20 Hz〜20 kHz（32_audio.js が使う。wave-basics の WAVE.audible と同じ） */
var WAVE = { audible: function (f) { return f >= 20 && f <= 20000; } };
