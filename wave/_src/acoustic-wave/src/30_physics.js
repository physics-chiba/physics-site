/* ===== 30_physics.js ===== */
/* =========================================================================
   30_physics.js … 物理の計算だけ（純粋な関数。描画を混ぜない）
   記号は教科書にそろえる：音の速さ V・振動数 f・波長 λ・周期 T・気温 t〔℃〕、音源の速度 vS・観測者の速度 vO。
   ★ 波はすべて「音源の振動が、距離 r だけ離れた所へ r/V 遅れて伝わる」ことから作る。位相の細工はしない。
   ★ 速度の正の向きは、いつも「音源 → 観測者」。
   ========================================================================= */
'use strict';
var TAU = Math.PI * 2;
function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
function roundTo(x, step) { return Math.round(x / step) * step; }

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

/* ---------- 音 ---------- */
var WAVE = {
  /* 音の速さ V = 331.5 + 0.6t（t：気温〔℃〕） */
  V: function (tC) { return 331.5 + 0.6 * tC; },
  lam: function (v, f) { return v / f; },
  /* 人に聞こえる音の範囲〔Hz〕（32_audio.js も使う） */
  AUD_LO: 20, AUD_HI: 20000,
  audible: function (f) { return f >= 20 && f <= 20000; }
};
/* ---------- ①-3：縦波（右へ進む）。右向きの変位 u(x, t)。疎密は −∂u/∂x ---------- */
var LONG = {
  u: function (A, lam, f, x, t) { return t - x / (f * lam) < 0 ? 0 : A * Math.sin(TAU * f * (t - x / (f * lam))); },
  /* 媒質の密度の変化（つりあいのときを 0。正なら密）：−∂u/∂x */
  dens: function (A, lam, f, x, t) { return t - x / (f * lam) < 0 ? 0 : A * TAU / lam * Math.cos(TAU * f * (t - x / (f * lam))); },
  /* 時刻 t の、密・疎の点（つりあいの位置 x。0 ≦ x ≦ xmax、波の届いている所だけ） */
  marks: function (lam, f, t, xmax) {
    var v = f * lam, out = [], front = v * t;
    /* 密：位相 2πf(t − x/v) = 2πn（cos = 1）、疎：2πn + π */
    for (var n = -2; n < 400; n++) {
      [[0, 'mitsu'], [0.5, 'so']].forEach(function (p) {
        var x = v * (t - (n + p[0]) / f);
        if (x >= 0 && x <= Math.min(xmax, front)) out.push({ x: x, k: p[1] });
      });
      if (v * (t - n / f) < -xmax) break;
    }
    return out.sort(function (a, b) { return a.x - b.x; });
  }
};

/* ---------- ①-2 縦波の値（wave-basics の M1.s3 と同じ） ---------- */
var M1 = { s3: { L: 2.4, A: [0.03, 0.06, 0.09, 0.12, 0.15], A0: 0.12, v: [0.4, 0.6, 0.8, 1.0, 1.2], v0: 0.6, f: [0.25, 0.5, 0.75, 1.0], f0: 0.5 } };   /* 最初は λ = v/f = 1.2 m */

/* ---------- ①-3 弦と気柱の固有振動（開口端補正は考えない）。u：0〜1 の位置（弦の長さ・管の長さを 1 とする） ---------- */
var EIG = {
  string: function (m, u) { return Math.sin(m * Math.PI * u); },              /* 両端が節 */
  open: function (m, u) { return Math.cos(m * Math.PI * u); },                 /* 開管：両端が腹 */
  closed: function (m, u) { return Math.sin(m * Math.PI / 2 * u); }            /* 閉管：u = 0 の閉じた端が節、u = 1 の開いた端が腹。m は奇数 */
};

/* ---------- ドップラー効果 ---------- */
var DOP = {
  /* 音源が x 軸の正の向きに速さ kV で動くとき、いまの音源から (dx, dy) の点にいま届いている音が、何 s 前に出た音か（× V の長さで返す）。k < 1 */
  tau: function (dx, dy, k) { var a = 1 - k * k, b = dx * k; return (b + Math.sqrt(b * b + a * (dx * dx + dy * dy))) / a; },
  /* f′ = (V − vO)/(V − vS)·f。vS・vO は「音源 → 観測者」が正の成分 */
  f: function (f, V, vS, vO) { return (V - vO) / (V - vS) * f; },
  /* 止まっている観測者に、いま届いている音の振動数 ÷ f。音を出したときの音源から観測者への向きの成分で決まる */
  ratio: function (dx, dy, k) { var r = DOP.tau(dx, dy, k), xe = dx + k * r; return 1 / (1 - k * xe / r); }
};
