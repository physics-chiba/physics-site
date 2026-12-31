/* =========================================================================
   59_x0.js … ②-1 X 線の発生（2026-11-04。教科書 p.370–371・図 12・13・例題 4）
   X 線管：フィラメント（陰極）から出た熱電子を加速電圧 V で加速し、ターゲット（陽極）の金属に当てる。
   電子のエネルギーの一部または全部が X 線光子のエネルギーになり、残りは熱になる。
   スペクトル：連続 X 線（最短波長 λ₀ = hc/eV から長い波長へ）＋ 固有 X 線（ターゲットの金属で決まる波長に鋭い山）。
   単位：波長は ×10⁻¹¹ m、加速電圧は ×10⁴ V。
   連続 X 線の形：I(λ) ∝ Zλ₀(λ/λ₀ − 1)/λ²（クラマースの式の形。λ = 2λ₀ で最大、山の高さは V に比例）。固有 X 線は eV が K 殻の電子をはじき出すエネルギーをこえたときだけ出る。
   「スペクトルができる様子」：X 線光子を 1 個ずつ検出して、波長ごとの箱（ビン 0.1×10⁻¹¹ m）に積み上げる（早送り）。
   ========================================================================= */
'use strict';
var X0_HC = PE.h * PE.c / PE.e / 1e4 * 1e11;       /* λ₀〔×10⁻¹¹ m〕＝ X0_HC ÷ V〔×10⁴ V〕（＝ 12.43） */
var X0_V0 = 3;                                      /* 最初の設定の加速電圧〔×10⁴ V〕 */
var X0_METALS = [                                   /* 固有 X 線（Kα・Kβ）の波長〔×10⁻¹¹ m〕と、K 殻の電子をはじき出すのに要る電圧〔×10⁴ V〕 */
  { k: 'Mo', name: 'モリブデン', sym: 'Mo', Z: 42, ka: 7.11, kb: 6.32, vk: 2.00, col: '#8d9bb0' },
  { k: 'Ag', name: '銀', sym: 'Ag', Z: 47, ka: 5.59, kb: 4.97, vk: 2.55, col: '#c9ced6' },
  { k: 'W', name: 'タングステン', sym: 'W', Z: 74, ka: 2.09, kb: 1.84, vk: 6.95, col: '#6c7280' }
];
var X0_XMAX = 10, X0_BIN = 0.1, X0_NB = 100;         /* 波長の軸 0〜10、ビンの幅 0.1 */
function x0Metal(k) { return X0_METALS.filter(function (m) { return m.k === k; })[0]; }
function x0Lam0(V) { return X0_HC / V; }
function x0Cont(lam, V, m) { var l0 = x0Lam0(V); return lam <= l0 ? 0 : m.Z * l0 * (lam / l0 - 1) / (lam * lam); }   /* 山の高さは V に比例（教科書の図 13 の形に近い） */
function x0LineA(V, m) { return V > m.vk ? 0.13 * m.Z * Math.pow(V / m.vk - 1, 0.5) : 0; }   /* 固有 X 線の山は、連続 X 線の山の 2〜3 倍くらい（教科書の図 13） */          /* Kα の山の高さ */
var X0_SIG = 0.035;
function x0Spec(lam, V, m) {
  var A = x0LineA(V, m), g = function (c) { return Math.exp(-Math.pow((lam - c) / X0_SIG, 2) / 2); };
  return x0Cont(lam, V, m) + (A ? A * (g(m.ka) + 0.35 * g(m.kb)) : 0);
}
/* グラフの縦軸：どの金属・電圧でも同じ縮尺（いちばん大きい山を 100 にする） */
var X0_NORM = (function () { var mx = 0; X0_METALS.forEach(function (m) { for (var l = 0.5; l < X0_XMAX; l += 0.005) mx = Math.max(mx, x0Spec(l, X0_V0, m)); }); return 90 / mx; })();   /* 最初の設定（3×10⁴ V）のいちばん大きい山を 90 に（グラフを見やすく。高い電圧では縦軸がのびる。2026-11-05 千葉さん） */
function x0Q(s) { var m = x0Metal(s.metal), V = s.v.V; return { m: m, V: V, lam0: x0Lam0(V), line: V > m.vk }; }
/* スペクトルにしたがって波長を 1 つ選ぶ（累積分布の表を引く） */
function x0CDF(s) {
  var q = x0Q(s), key = q.m.k + '|' + q.V; if (s.cdf && s.cdf.key === key) return s.cdf;
  var n = 2000, xs = new Float64Array(n + 1), cs = new Float64Array(n + 1), acc = 0;
  for (var i = 0; i <= n; i++) { var l = X0_XMAX * i / n; xs[i] = l; if (i) acc += x0Spec(l, q.V, q.m) * X0_XMAX / n; cs[i] = acc; }
  s.cdf = { key: key, xs: xs, cs: cs, tot: acc }; return s.cdf;
}
function x0Sample(s, u) {
  var c = x0CDF(s), t = u * c.tot, lo = 0, hi = c.cs.length - 1;
  while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (c.cs[mid] < t) lo = mid; else hi = mid; }
  return c.xs[hi];
}

/* ---------- 左：X 線管のアニメ ---------- */
function x0Geo(W, H) {
  var cy = Math.round(H * 0.36), x1 = Math.round(W * 0.06), x2 = Math.round(W * 0.94), th = Math.round(Math.min(H * 0.30, 120));
  var fx = x1 + Math.round((x2 - x1) * 0.17), tx = x1 + Math.round((x2 - x1) * 0.78);
  return { W: W, H: H, cy: cy, x1: x1, x2: x2, th: th, fx: fx, tx: tx, yb: Math.round(H * 0.84) };
}
function x0Step(s, dt) {
  var P = s.P, q = x0Q(s), g = s.g; if (!g) return;
  P.time += dt; P.lit = true;
  /* 熱電子：1 秒に 7 個。加速して（等加速度）ターゲットへ */
  P.acc += dt * 7;
  while (P.acc >= 1) { P.acc -= 1; P.el.push({ t0: P.time, dy: (P.rnd() - 0.5) * 10 }); }
  var Tf = 0.95 / Math.sqrt(q.V / 3);                        /* 着くまでの時間〔s〕（電圧が高いほど速い） */
  P.el = P.el.filter(function (e) {
    if (P.time - e.t0 < Tf) return true;
    P.hits.push({ t0: P.time, dy: e.dy });
    if (!P.firstHit) P.firstHit = P.time;
    if (P.rnd() < 0.45) {                                     /* 光子になる（残りは熱だけ） */
      var lam = x0Sample(s, P.rnd()), a = -Math.PI * 0.68 + (P.rnd() - 0.5) * 0.5;   /* ターゲットの斜めの面から、左上（フィラメントの側の上）へ出る（2026-11-05 千葉さん：向きが逆だった） */
      P.ph.push({ t0: P.time, lam: lam, ux: Math.cos(a), uy: Math.sin(a), dy: e.dy });
    }
    return false;
  });
  P.hits = P.hits.filter(function (h) { return P.time - h.t0 < 0.5; });
  P.ph = P.ph.filter(function (p) { return P.time - p.t0 < 1.4; });
  /* スペクトルができる様子：光子を 1 個ずつ箱に積む（はじめはゆっくり、だんだん早送り） */
  var Hs = s.hist;
  if (Hs && !Hs.done) {
    Hs.t += dt;
    var rate = 120 * Math.exp(Hs.t / 4);                    /* 1 秒に 120 個から、ゆるやかに速くなる（20000 個で約 15 秒。2026-11-05 千葉さん） */
    Hs.acc += dt * rate;
    while (Hs.acc >= 1 && Hs.n < Hs.N) {
      Hs.acc -= 1; Hs.n++;
      var l = x0Sample(s, P.rnd()), b = Math.min(X0_NB - 1, Math.floor(l / X0_BIN));
      Hs.bins[b]++;                                          /* 降ってくる粒のアニメはなし（わかりにくいので。2026-11-05 千葉さん）。すぐ積む */
    }
    if (Hs.n >= Hs.N && !Hs.drops.length) Hs.done = true;
  }
}
function drawX0(s, ctx, W, H) {
  var g = s.g = x0Geo(W, H), q = x0Q(s), P = s.P, tt = P.time, lit = P.lit;
  ctx.fillStyle = '#fbfcfe'; ctx.fillRect(0, 0, W, H);
  /* ガラス管（真空に近い） */
  ctx.save(); ctx.fillStyle = 'rgba(214,232,248,.35)'; ctx.strokeStyle = 'rgba(70,110,150,.6)'; ctx.lineWidth = 2;
  rrect(ctx, g.x1, g.cy - g.th / 2, g.x2 - g.x1, g.th, g.th / 2); ctx.fill(); ctx.stroke(); ctx.restore();
  label(ctx, '真空に近いガラス管', g.x1 + g.th * 0.45, g.cy - g.th / 2 - 10, { size: 10, color: '#3d5a78', align: 'left' });
  /* フィラメント（陰極）：熱くなって熱電子を出す */
  var fx = g.fx, fy = g.cy;
  ctx.save(); ctx.strokeStyle = lit ? '#e8731c' : '#8a5a12'; ctx.lineWidth = 2.4; ctx.beginPath();
  for (var i = 0; i <= 24; i++) { var yy = fy - 16 + 32 * i / 24, xx = fx - 6 + 6 * Math.sin(i * Math.PI / 2); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
  ctx.stroke();
  if (lit) { var gr = ctx.createRadialGradient(fx - 3, fy, 1, fx - 3, fy, 22); gr.addColorStop(0, 'rgba(255,170,60,.45)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(fx - 3, fy, 22, 0, TAU); ctx.fill(); }
  ctx.restore();
  label(ctx, 'フィラメント（陰極）', fx - 4, g.cy + g.th / 2 + 12, { size: 10.5, bold: true, color: '#3a414c' });
  /* ターゲット（陽極）：斜めの面に電子が当たる */
  var tx = g.tx, ty = g.cy, tw = Math.min(70, (g.x2 - g.tx) - 10);
  ctx.save(); ctx.fillStyle = q.m.col; ctx.strokeStyle = '#3a414c'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(tx - 22, ty + 20); ctx.lineTo(tx + 20, ty - 22); ctx.lineTo(tx + tw, ty - 22); ctx.lineTo(tx + tw, ty + 20); ctx.closePath(); ctx.fill(); ctx.stroke();   /* 斜めの面は左上を向く（電子が当たる面） */
  ctx.fillStyle = '#8a8f98'; ctx.fillRect(tx + tw, ty - 8, g.x2 - tx - tw + 6, 16); ctx.restore();
  label(ctx, (W < 480 ? 'ターゲット：' : 'ターゲット（陽極）：') + q.m.name, tx + tw / 2 + 4, g.cy + g.th / 2 + 12, { size: 10.5, bold: true, color: '#3a414c' });
  /* 回路：フィラメント（−）とターゲット（＋）の間に高電圧電源 */
  var yb = g.yb, wire = '#4d5763';
  ctx.save(); ctx.strokeStyle = wire; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(fx - 6, fy + 16); ctx.lineTo(fx - 6, yb); ctx.lineTo(W / 2 - 70, yb);
  ctx.moveTo(W / 2 + 70, yb); ctx.lineTo(g.x2 + 2, yb); ctx.lineTo(g.x2 + 2, ty); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.fillStyle = '#fbe3c4'; ctx.strokeStyle = '#c0610a'; ctx.lineWidth = 1.4; rrect(ctx, W / 2 - 70, yb - 14, 140, 28, 6); ctx.fill(); ctx.stroke(); ctx.restore();
  label(ctx, '高電圧電源  V = ' + q.V + '×10⁴ V', W / 2, yb, { size: 11, bold: true, color: '#8a4300', halo: false });
  label(ctx, '−', W / 2 - 82, yb - 12, { size: 14, bold: true, color: '#1663b5' }); label(ctx, '＋', W / 2 + 82, yb - 12, { size: 14, bold: true, color: '#c0392b' });
  /* 熱電子（加速しながらターゲットへ） */
  var Tf = 0.95 / Math.sqrt(q.V / 3), xs = fx + 6, xe = tx - 2;   /* 斜めの面に当たる x は tx − 2 − dy */
  P.el.forEach(function (e) {
    var u = (tt - e.t0) / Tf, x = xs + (xe - e.dy - xs) * u * u, y = ty + e.dy;
    electronDot(ctx, x, y, 3.6, 1, true);
  });
  if (lit) {
    label(ctx, '熱電子（加速される）', (xs + xe) / 2 - 20, ty - 22, { size: 10.5, bold: true, color: '#1663b5' });
    eArrow(ctx, xs + 30, ty + 26, xe - 30, ty + 26, 'rgba(22,99,181,.45)', 2);
  }
  /* 当たった所：熱（オレンジのにじみ） */
  P.hits.forEach(function (h) {
    var a = 1 - (tt - h.t0) / 0.5, x = tx - 2 - h.dy, y = ty + h.dy, gr = ctx.createRadialGradient(x, y, 1, x, y, 14);
    gr.addColorStop(0, 'rgba(240,110,30,' + (0.55 * a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(240,110,30,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fill();
  });
  /* X 線光子（波長が短いほど細かい波） */
  P.ph.forEach(function (p) {
    var d = 10 + (tt - p.t0) * 170, x = tx - 2 - p.dy + p.ux * d, y = ty + p.dy + p.uy * d, lp = 4 + p.lam * 1.6;
    var al = Math.max(0, 1 - Math.max(0, tt - p.t0 - 1.0) / 0.4);
    ctx.save(); ctx.globalAlpha = al; waveLine(ctx, x - p.ux * 26, y - p.uy * 26, x, y, lp, -TAU * 2 * tt, 3.2, XRAY_COL, 1.8); headAt(ctx, x + p.ux * 5, y + p.uy * 5, p.ux, p.uy, XRAY_COL, 6); ctx.restore();
  });
  if (lit) label(ctx, 'X 線', tx - 70, g.cy - g.th / 2 - 26, { size: 12, bold: true, color: XRAY_COL, align: 'left' });
  if (!lit) label(ctx, '▶ スタートで電子を加速して当てる', W / 2, g.cy - g.th / 2 - 30, { size: 13, bold: true, color: '#b35a00' });
  /* 右：スペクトル */
  if (s.plot) { var now = performance.now(); if (!s.playing || !s._pT || now - s._pT > 70) { s._pT = now; s.plot.render(); } }
}
/* ---------- 右：スペクトル ---------- */
function x0MakePlot(s, host) {
  var HC = PE.h * PE.c * 1e11 * 1e15;                  /* E〔×10⁻¹⁵ J〕＝ HC ÷ λ〔×10⁻¹¹ m〕 */
  return new Plot({
    host: host, title: 'X 線のスペクトル', legend: true, padB: 58,
    H: function (W) { return clamp(Math.round(W * 0.62), 230, 320) + 34; },
    xr0: function () { return { lo: 0, hi: X0_XMAX }; },
    yr0: function () { var q = x0Q(s), mx = 0; for (var l = 0.5; l < X0_XMAX; l += 0.005) mx = Math.max(mx, x0Spec(l, q.V, q.m)); return { lo: 0, hi: Math.max(100, Math.ceil(mx * X0_NORM * 1.08 / 25) * 25) }; },   /* 高い電圧では縦軸をのばす（縮尺はそのまま） */
    xs: function (ctx, x, y) { label(ctx, '波長〔×10⁻¹¹ m〕', x + 6, y - 11, { size: 10, bold: true, align: 'right', color: '#3a414c', clamp: false }); },
    ys: function (ctx, x, y) { label(ctx, 'X 線の強さ', x + 6, y + 3, { size: 10.5, bold: true, align: 'left', color: '#3a414c' }); },
    draw: function (ctx, P) {
      var q = x0Q(s), line = function (V, col, w, al) {
        ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath();
        for (var i = 0; i <= 2000; i++) { var l = X0_XMAX * i / 2000, X = P.X(l), Y = P.Y(x0Spec(l, V, q.m) * X0_NORM); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
        ctx.stroke(); ctx.restore();
      };
      /* 最初の設定（加速電圧 3×10⁴ V）のスペクトルを薄く（V を変えたときに比べるため） */
      if (q.V !== X0_V0 && !s.hist) line(X0_V0, '#9aa1ab', 1.6, 0.8);   /* スペクトルができる様子のときは出さない */
      var Hs = s.hist;
      if (Hs) {                                               /* 積み上げ（ヒストグラム） */
        var sc = x0CDF(s).tot / (Hs.N * X0_BIN) * X0_NORM;     /* 個数 → グラフの高さ（最後に理論の形にそろう） */
        ctx.save(); ctx.fillStyle = 'rgba(107,63,194,.55)';
        for (var b = 0; b < X0_NB; b++) if (Hs.bins[b]) { var x0 = P.X(b * X0_BIN), x1 = P.X((b + 1) * X0_BIN), y = P.Y(Hs.bins[b] * sc); ctx.fillRect(x0 + 0.4, y, x1 - x0 - 0.8, P.R.y1 - y); }
        ctx.restore();
        if (Hs.done) line(q.V, '#14171c', 1.6, 0.85);
      } else {
        var vis = s.P.firstHit ? clamp((s.P.time - s.P.firstHit) / 1.0, 0, 1) : 0;    /* 電子が当たってから、スペクトルが表れる */
        if (vis > 0) line(q.V, '#14171c', 2.4, vis);
      }
      /* 最短波長 λ₀ */
      if (s.P.firstHit || Hs) { var xl = P.X(q.lam0); dotted(ctx, xl, P.R.y0 + 10, xl, P.R.y1, 'rgba(192,57,43,.7)', [3, 3]); }
    },
    over: function (ctx, P) {
      var q = x0Q(s), shown = s.P.firstHit || s.hist;
      if (!shown) label(ctx, '▶ スタートで X 線を発生させる', (P.R.x0 + P.R.x1) / 2, (P.R.y0 + P.R.y1) / 2, { size: 12.5, bold: true, color: '#b35a00', clamp: false });
      if (shown) {
        var xl = P.X(q.lam0);
        var lf = xl - P.R.x0 > 80; label(ctx, '最短波長 λ₀', xl + (lf ? -3 : 3), P.R.y0 + 4, { size: 10.5, bold: true, color: '#c0392b', align: lf ? 'right' : 'left', clamp: false });   /* 左はしに近いときは線の右に */
        if (q.line && (!s.hist || s.hist.done)) label(ctx, '固有 X 線', P.X(q.m.ka) + 6, P.Y(x0Spec(q.m.ka, q.V, q.m) * X0_NORM) + 4, { size: 10.5, bold: true, color: '#14171c', align: 'left', clamp: false });
      }
      if (s.hist && !s.hist.done) label(ctx, 'X 線光子を 1 個ずつ検出して、波長ごとに積み上げている（早送り）', (P.R.x0 + P.R.x1) / 2, P.R.y0 + 18, { size: 10.5, bold: true, color: XRAY_COL, clamp: false });
      if (s.hist) {                                          /* 右上：検出した光子の数（概数。だんだん速くなるのがわかるように） */
        var n = s.hist.n, nr = n < 100 ? n : Math.round(n / Math.pow(10, Math.floor(Math.log10(n)) - 1)) * Math.pow(10, Math.floor(Math.log10(n)) - 1);
        label(ctx, '検出した X 線光子　約 ' + nr.toLocaleString() + ' 個', P.R.x1 - 4, P.R.y0 + 36, { size: 12, bold: true, color: XRAY_COL, align: 'right', clamp: false });
      }
      /* エネルギー（振動数）の軸：左ほど大きい */
      var ya = P.R.y1 + 32, xlo = 2.0, Elo = HC / P.xr.hi, Ehi = HC / xlo, st = niceStep(Ehi - Elo, 6);
      ctx.save(); ctx.strokeStyle = '#2b323c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(P.X(xlo), ya); ctx.lineTo(P.R.x1, ya); ctx.stroke();
      ctx.fillStyle = '#5d6875'; ctx.font = '600 10.5px ' + SER; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (var E = Math.ceil(Elo / st) * st; E <= Ehi + 1e-9; E += st) { var x = P.X(HC / E); ctx.beginPath(); ctx.moveTo(x, ya - 4); ctx.lineTo(x, ya + 1); ctx.stroke(); ctx.fillText(fmtTick(E, st), x, ya + 4); }
      ctx.restore();
      headAt(ctx, P.X(xlo) - 6, ya, -1, 0, '#2b323c', 7);
      label(ctx, '大', P.X(xlo) - 16, ya + 9, { size: 10, bold: true, color: '#3a414c', clamp: false });
      label(ctx, '振動数（エネルギー）〔×10⁻¹⁵ J〕', P.R.x1 + 6, ya + 21, { size: 10, bold: true, color: '#3a414c', align: 'right', clamp: false });
    }
  });
}
function x0StartHist(s) {
  s.hist = { bins: new Float64Array(X0_NB), drops: [], n: 0, N: 20000, t: 0, acc: 0, done: false };
  if (!s.playing) s.togglePlay();
  s.draw(); s.renderRight();
}
function x0SyncBtns(s) {
  (s.mBtns || []).forEach(function (b) { var on = b.dataset.k === s.metal; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  if (s.mW) { var m = x0Metal(s.metal); s.mW.innerHTML = mathify('固有 X 線の波長 $' + m.kb.toFixed(2) + '$・$' + m.ka.toFixed(2) + '\\times10^{-11}$ m（$V > ' + m.vk.toFixed(2) + '\\times10^{4}$ V のとき出る）'); }
}
function x0NewP(s) { s.P = { time: 0, lit: false, acc: 0, el: [], hits: [], ph: [], firstHit: 0, rnd: rng(11) }; }
DEFS.x0 = {
  id: 'x0', num: 1, title: 'X線の発生', short: 'X線の発生', mode: 'mode2',
  desc: '加速した電子をターゲットの金属に当てると、X 線が出る。<span class="todo">$V$ や金属を変えて、スペクトルの変化を見よう。</span>',   /* 説明は 2 行まで（2026-11-05 千葉さん） */
  noTime: true, noStep: true, strobe: false,
  vars: [
    { k: 'V', label: '加速電圧 $V$', stops: [2, 3, 4, 5, 6, 7, 8], stopLabels: ['2', '3', '4', '5', '6', '7', '8'],   /* 8×10⁴ V まで（2026-11-05 千葉さん） */ def: X0_V0,
      min: 2, max: 8, stopNotes: [{ i: 1, html: '▲最初の設定' }], mark: function () { return [{ x: X0_V0, label: '', cls: 'defm' }]; },   /* 最初の設定の電圧に ▼（スライダーの中）と「▲最初の設定」（数字の下） */ aria: '加速電圧', fmt: function (x) { return x + '×10<sup>4</sup> V'; } }
  ],
  varCols: [['V']],
  init: function (s) { s.metal = 'Mo'; s.hist = null; x0NewP(s); },
  height: function (s, w) { return Math.round(clamp(Math.min(w * 0.62, Math.max(innerHeight - 30, 330)), 300, 400)); },
  afterBuild: function (s) {
    var grid = xArrange(s, ['V']); peGlow(s);
    /* 加速電圧のスライダーの右に「スペクトルができる様子」 */
    var hb = el('button', 'b histb', '📊 スペクトルができる様子'); hb.type = 'button'; hb.title = 'X 線光子を 1 個ずつ検出して、波長ごとに積み上げていく様子（早送り）';
    hb.addEventListener('click', function () { x0StartHist(s); });
    var cell = el('div', 'histcell'); cell.appendChild(hb); grid.appendChild(cell); s.histB = hb;
    /* ターゲットの金属（①-1 の金属のボタンと同じ） */
    var row = el('div', 'metalrow'); row.appendChild(el('span', 'mlab', 'ターゲット'));
    var sg = el('div', 'seg metalseg'); sg.setAttribute('role', 'group'); sg.setAttribute('aria-label', 'ターゲットの金属');
    s.mBtns = X0_METALS.map(function (m) {
      var b = el('button', 'b metalb', m.name + ' <span class="msym">' + m.sym + '</span>'); b.type = 'button'; b.dataset.k = m.k;
      b.addEventListener('click', function () { s.metal = m.k; s.cdf = null; if (s.hist) s.hist = null; x0SyncBtns(s); s.plot.reset(); s.changed('metal'); });
      sg.appendChild(b); return b;
    });
    row.appendChild(sg); row.appendChild(el('span', 'mW', '')); s.mW = row.lastChild; grid.appendChild(row);
    x0SyncBtns(s);
    s.R.innerHTML = '';
    var gh = el('div', 'pgraphs'); s.R.appendChild(gh);
    s.plot = x0MakePlot(s, gh); s.plots = [s.plot];
    s.plot.leg.innerHTML = '<span><i style="border-top:3px solid #14171c"></i>いまの設定</span><span><i style="border-top:2px solid #9aa1ab"></i>最初の設定（加速電圧 3×10<sup>4</sup> V）</span><span><i style="width:10px;height:10px;background:rgba(107,63,194,.55)"></i>検出した X 線光子の数（スペクトルができる様子）</span>';
    s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
  },
  onDefaults: function (s) { x0SyncBtns(s); if (s.plot) s.plot.reset(); },
  onReset: function (s) { x0NewP(s); s.hist = null; },
  onChanged: function (s, k) { if (k === 'V') { s.cdf = null; s.hist = null; } if (s.plot) s.plot.reset(); return 'keepT'; },
  beforeStep: function (s, t0, t1) { x0Step(s, t1 - t0); },
  tEnd: function () { return 1e9; },
  draw: function (s, ctx, W, H) { drawX0(s, ctx, W, H); },
  msg: function (s) {
    var q = x0Q(s);
    if (s.hist && !s.hist.done) return 'X 線光子を 1 個ずつ検出して、その波長の箱に積み上げている。たくさん集めると、積み上げた形がスペクトル（波長ごとの X 線の強さ）になる。';
    return '最短波長 $\\lambda_0 = \\dfrac{hc}{eV}$ は加速電圧 $V$ だけで決まり、金属によらない。' + (q.line ? '鋭い山（固有 X 線）の波長は、ターゲットの金属で決まり、$V$ によらない。' : 'いまの電圧では、この金属の固有 X 線は出ない（$V$ がもっと大きいと出る）。');
  },
  right: function (s, R) {
    var q = x0Q(s), Vv = q.V * 1e4;
    var v = '<p class="eqr hl"><span class="eql">最短波長</span>$\\lambda_0 = \\dfrac{hc}{eV} = \\dfrac{' + xSci(PE.h, 2) + '\\times' + xSci(PE.c, 2) + '}{' + xSci(PE.e, 2) + '\\times' + xSci(Vv, 1) + '}$ $= ' + xSci(q.lam0 * 1e-11, 2) + '$ m</p>' +
      '<p class="eqr"><span class="eql">電子が得たエネルギー（＝ X 線光子のエネルギーの最大値）</span>$eV = ' + xSci(PE.e * Vv, 2) + '$ J</p>' +
      '<p class="eqr"><span class="eql">固有 X 線（' + q.m.name + '）</span>' + (q.line ? '$' + q.m.kb.toFixed(2) + '\\times10^{-11}$ m と $' + q.m.ka.toFixed(2) + '\\times10^{-11}$ m' : '出ない（$V > ' + q.m.vk.toFixed(2) + '\\times10^4$ V で出る）') + '</p>';
    var pt = '<div class="ptbox"><span class="ptag">Point</span>' +
      '<p class="pt on">最短波長 $\\lambda_0 = \\dfrac{hc}{eV}$：加速電圧 $V$ だけで決まる（$V$ が大きいほど短い）。</p>' +
      '<p class="pt' + (q.line ? ' on' : '') + '">固有 X 線（特性 X 線）の波長：ターゲットの金属で決まる（$V$ によらない）。</p></div>';
    var note = '<p class="qnote">スペクトル：X 線を波長ごとに分けて、それぞれの強さを表したもの。「スペクトルができる様子」では、X 線光子を 1 個ずつ検出して、その波長の箱に積み上げていく。たくさん集めると、積み上げた形がスペクトルになる。<br>連続 X 線は、電子がターゲットの中で減速したり向きを変えたりするときに出る。電子が 1 回で全部のエネルギーを失うことはまれなので、いろいろな波長の X 線が出る。</p>';
    xRight(s, R, v, pt, note);
    peRenderPlots(s); peAlignTop(s);
  }
};
