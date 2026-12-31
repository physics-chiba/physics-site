/* =========================================================================
   64_x3.js … ②-3 コンプトン効果（2026-11-04）
   教科書の図 16・図 17：X 線光子（エネルギー hc/λ、運動量 h/λ）が、静止している電子と弾性衝突する。
   散乱角 θ の向きに進む散乱 X 線の波長 λ' は長くなる：λ' − λ = h/(mc)·(1 − cosθ)。
   単位：λ は ×10⁻¹² m（pm）。h/(mc) = 6.63×10⁻³⁴ ÷ (9.11×10⁻³¹ × 3.00×10⁸) = 2.43×10⁻¹² m。
   アニメ：入射 X 線光子が左から来て電子に当たり、散乱 X 線光子は θ の向き（検出器）へ、電子は φ の向きへはね飛ばされる（くり返し）。
   右：散乱 X 線のスペクトル（図 16 ⓑ：もとの波長 λ と、長くなった λ' の 2 つの山）と、λ' − λ–θ のグラフ。
   ========================================================================= */
'use strict';
var X3_C = PE.h / (PE.m * PE.c) * 1e12;          /* h/(mc)〔×10⁻¹² m〕＝ 2.43 */
var X3_T = 2.8;
var X3_RED = '#d1352b';                           /* 散乱 X 線は赤（波・ベクトル・グラフすべて。2026-11-04 千葉さん） */                                    /* 1 回の衝突のくり返しの時間〔s〕 */
function x3Q(s) {
  var th = xDeg(s.v.th), lam = s.v.lam, lam2 = lam + X3_C * (1 - Math.cos(th));
  var p = PE.h / (lam * 1e-12), p2 = PE.h / (lam2 * 1e-12);                  /* 運動量〔kg·m/s〕 */
  var px = p - p2 * Math.cos(th), py = -p2 * Math.sin(th), pe = Math.hypot(px, py);
  var E = PE.h * PE.c / (lam * 1e-12), E2 = PE.h * PE.c / (lam2 * 1e-12);
  return { th: th, lam: lam, lam2: lam2, dl: lam2 - lam, p: p, p2: p2, pe: pe, phi: pe > 0 ? Math.atan2(-py, px) : 0, E: E, E2: E2, K: E - E2, v: pe / PE.m };
}
/* 波の小包（光子）。(x, y)＝まん中、(ux, uy)＝進む向き、lamPx＝波長〔px〕、nW＝波の数 */
function x3Packet(ctx, x, y, ux, uy, lamPx, nW, ph, col, alpha) {
  var Lh = nW * lamPx / 2, px = -uy, py = ux, A = 6, n = Math.max(30, Math.ceil(2 * Lh / 2));
  ctx.save(); ctx.globalAlpha = alpha === undefined ? 1 : alpha; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  var path = function () { ctx.beginPath(); for (var i = 0; i <= n; i++) { var sx = -Lh + 2 * Lh * i / n, env = Math.pow(Math.cos(Math.PI * sx / (2 * Lh)), 2), w = A * env * Math.sin(TAU * sx / lamPx - ph); var X = x + ux * sx + px * w, Y = y + uy * sx + py * w; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } };
  path(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4.6; ctx.stroke();
  path(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
  headAt(ctx, x + ux * (Lh + 8), y + uy * (Lh + 8), ux, uy, col, 8);
  ctx.restore();
}
function x3Geo(s, W, H) {
  var narrow = !xWide(W, 520), ox = Math.round(W * (narrow ? 0.40 : 0.42)), oy = Math.round(H * (narrow ? 0.50 : 0.53));
  var R = Math.min(W - ox - 50, oy - 50, W * 0.42);
  return { W: W, H: H, ox: ox, oy: oy, R: R, Sl: clamp(W / 620, 0.62, 1) * 0.95 };
}
function drawX3(s, ctx, W, H) {
  var g = s.g = x3Geo(s, W, H), q = x3Q(s), tt = s.P ? s.P.time : 0, u = (tt % X3_T) / X3_T, lit = s.P && s.P.lit;
  var O = [g.ox, g.oy], th = q.th, uth = [Math.cos(th), -Math.sin(th)], uph = [Math.cos(q.phi), Math.sin(q.phi)];
  var lp = q.lam * g.Sl, lp2 = q.lam2 * g.Sl;
  ctx.fillStyle = '#fbfcfe'; ctx.fillRect(0, 0, W, H);
  /* 座標軸（x：入射の向き）と散乱角 θ */
  dotted(ctx, 10, g.oy, W - 8, g.oy, 'rgba(20,23,28,.25)', [4, 4]);
  label(ctx, 'x', W - 10, g.oy + 12, { size: 11, color: '#69717d', align: 'right' });
  /* 物質（X 線を散乱させる物質） */
  ctx.save(); ctx.fillStyle = 'rgba(160,170,182,.22)'; ctx.strokeStyle = 'rgba(90,100,112,.45)'; rrect(ctx, g.ox - 22, g.oy - 22, 44, 44, 6); ctx.fill(); ctx.stroke(); ctx.restore();
  label(ctx, 'X 線を散乱させる物質', g.ox - 26, g.oy - 32, { size: 10, color: '#69717d', align: 'right' });   /* 箱の左上（下の「運動量の保存」と重ねない） */
  /* 検出器のうで（θ の向き） */
  var Dx = g.ox + uth[0] * g.R, Dy = g.oy + uth[1] * g.R;
  ctx.save(); ctx.strokeStyle = 'rgba(209,53,43,.35)'; ctx.lineWidth = 1.4; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(g.ox, g.oy); ctx.lineTo(Dx, Dy); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(Dx, Dy); ctx.rotate(-th); ctx.fillStyle = '#7fbf6a'; ctx.strokeStyle = '#3f7a33'; ctx.lineWidth = 1.2; rrect(ctx, 0, -11, 30, 22, 4); ctx.fill(); ctx.stroke(); ctx.restore();
  label(ctx, '検出器', Dx + uth[0] * 26, Dy + uth[1] * 26 - 14, { size: 10.5, bold: true, color: '#2f6a25' });
  var ar = 38; if (q.th > 0.01) { angArc(ctx, g.ox, g.oy, ar, -th, 0, '#3a414c', false); sym(ctx, 'θ', g.ox + Math.cos(-th / 2) * (ar + 12), g.oy + Math.sin(-th / 2) * (ar + 12), { size: 15, color: '#3a414c' }); }
  /* 光子と電子 */
  var hit = 0.38, xin0 = 8, el0 = [g.ox, g.oy];
  if (lit && u < hit) {                              /* 入射 X 線光子：左から O へ */
    var xc = xin0 + (g.ox - 30 - xin0) * (u / hit) + 30 * (u / hit);
    x3Packet(ctx, xc - 2.0 * lp, g.oy, 1, 0, lp, 3.5, TAU * 1.4 * tt, XRAY_COL, 1);
    label(ctx, '運動量 h/λ', xc - 2 * lp, g.oy - 22, { size: 11, bold: true, color: XRAY_COL });
  } else if (!lit) {
    x3Packet(ctx, g.ox - 4 * lp - 30, g.oy, 1, 0, lp, 3.5, 0, XRAY_COL, 0.9);
    label(ctx, '入射 X 線（波長 λ）', g.ox - 4 * lp - 30, g.oy - 22, { size: 11, bold: true, color: XRAY_COL });
  }
  if (lit && u >= hit && u < hit + 0.06) {           /* ぶつかった瞬間 */
    var fa = 1 - (u - hit) / 0.06, gr = ctx.createRadialGradient(g.ox, g.oy, 1, g.ox, g.oy, 26);
    gr.addColorStop(0, 'rgba(255,210,60,' + (0.9 * fa).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,210,60,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(g.ox, g.oy, 26, 0, TAU); ctx.fill();
  }
  if (lit && u >= hit) {                             /* 散乱 X 線光子は θ の向き（検出器）へ、電子は φ の向きへ */
    var f = (u - hit) / (1 - hit), dS = 20 + (g.R - 30) * f;
    x3Packet(ctx, g.ox + uth[0] * dS, g.oy + uth[1] * dS, uth[0], uth[1], lp2, 3.5, TAU * 1.4 * tt, X3_RED, 1 - Math.max(0, f - 0.92) * 10);
    label(ctx, "運動量 h/λ'", g.ox + uth[0] * dS - uth[1] * 22, g.oy + uth[1] * dS + uth[0] * 22 - 4, { size: 11, bold: true, color: X3_RED });
    var vs = clamp(q.v / 1.2e8, 0.08, 1) * g.R * 0.85, de = vs * f;
    if (q.pe > 0 && q.th > 0.01) el0 = [g.ox + uph[0] * de, g.oy + uph[1] * de];
    if (q.th > 0.01) {
      var La = clamp(14 + 30 * q.v / 1.2e8, 14, 46);
      velArrow(ctx, el0[0], el0[1] - 13, el0[0] + uph[0] * La, el0[1] - 13 + uph[1] * La);       /* 速度の矢印は電子の上に（重ねない） */
      label(ctx, '運動量 mv', el0[0] + 10 + uph[1] * 6, el0[1] + 18, { size: 11, bold: true, color: '#1663b5', align: 'left' });
    }
  }
  if (q.th > 0.01 && (!lit || u < hit)) {           /* はね飛ばされる向き（φ）の目安 */
    ctx.save(); ctx.strokeStyle = 'rgba(22,99,181,.35)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(g.ox, g.oy); ctx.lineTo(g.ox + uph[0] * g.R * 0.55, g.oy + uph[1] * g.R * 0.55); ctx.stroke(); ctx.restore();
    var ap = 30; angArc(ctx, g.ox, g.oy, ap, 0, q.phi, 'rgba(22,99,181,.7)', false);
    sym(ctx, 'ϕ', g.ox + Math.cos(q.phi / 2) * (ap + 11), g.oy + Math.sin(q.phi / 2) * (ap + 11), { size: 14, color: '#1663b5' });
  }
  electronDot(ctx, el0[0], el0[1], 6.5, 1, true);
  if (el0[0] === g.ox && el0[1] === g.oy) label(ctx, '電子（静止）', g.ox - 30, g.oy + 14, { size: 10.5, bold: true, color: '#1663b5', align: 'right' });
  else label(ctx, '電子', el0[0] - 10, el0[1] + 2, { size: 10.5, bold: true, color: '#1663b5', align: 'right' });
  /* 運動量の保存（ベクトルの三角形）：h/λ ＝ h/λ' ＋ mv */
  x3Momentum(ctx, g, q);
  /* 波長の比べ（下）：λ と λ' */
  x3Compare(ctx, g, q);
}
function x3Momentum(ctx, g, q) {
  var bx = 10, bw = !xWide(g.W, 520) ? g.W * 0.52 : g.ox - 40, L = Math.min(100, (bw - 30) / 2, (g.H - g.oy) - 70);   /* せまい画面では下の左半分 */
  if (bw < 110 || L < 50) return;
  var L2 = L * q.lam / q.lam2, A = [bx + 14 + L2 * Math.max(0, -Math.cos(q.th)), g.H - 26], Bp = [A[0] + L, A[1]];   /* θ > 90° のときは h/λ' が左向きなので、そのぶん右へ */
  label(ctx, '運動量の保存（ベクトル）', bx + 2, A[1] - L - 22, { size: 10.5, bold: true, color: '#3a414c', align: 'left' });
  var C = [A[0] + L2 * Math.cos(q.th), A[1] - L2 * Math.sin(q.th)];
  var ar = function (p0, p1, col, w) { var dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy); if (l < 3) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0] - dx / l * 6, p1[1] - dy / l * 6); ctx.stroke(); ctx.restore(); headAt(ctx, p1[0], p1[1], dx / l, dy / l, col, 8); };
  ar(A, Bp, XRAY_COL, 2.4);   /* h/λ ＝ h/λ' ＋ mv */
  ar(A, C, X3_RED, 2.4); ar(C, Bp, '#1663b5', 2.4);
  /* 辺の名前は、三角形の外がわに置く */
  var side = function (p0, p1, far, txt, col) {
    var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    if ((far[0] - mx) * nx + (far[1] - my) * ny > 0) { nx = -nx; ny = -ny; }
    label(ctx, txt, mx + nx * 13, my + ny * 11, { size: 11, bold: true, color: col });
  };
  side(A, Bp, C, 'h/λ', XRAY_COL);
  if (q.th > 0.05) { side(A, C, Bp, "h/λ'", X3_RED); side(C, Bp, A, 'mv', '#1663b5'); }
}
function x3Compare(ctx, g, q) {
  var x0 = g.ox + 30, w = Math.min(g.W - x0 - 12, 250), y1 = g.H - 52, y2 = g.H - 24;
  if (w < 130) { x0 = g.W - 172; w = 160; }
  label(ctx, '入射 X 線 λ', x0, y1 - 14, { size: 10, bold: true, color: XRAY_COL, align: 'left' });
  label(ctx, "散乱 X 線 λ'", x0, y2 - 14, { size: 10, bold: true, color: X3_RED, align: 'left' });
  var lp = q.lam * g.Sl, lp2 = q.lam2 * g.Sl, n = Math.floor((w - 70) / lp2);
  waveLine(ctx, x0 + 70, y1, x0 + 70 + lp * Math.max(1, n), y1, lp, 0, 4.5, XRAY_COL, 1.8);
  waveLine(ctx, x0 + 70, y2, x0 + 70 + lp2 * Math.max(1, n), y2, lp2, 0, 4.5, X3_RED, 1.8);
  dotted(ctx, x0 + 70 + lp * n, y1 - 8, x0 + 70 + lp * n, y2 + 8, 'rgba(20,23,28,.35)', [2, 2]);
}
/* スペクトル（図 16 ⓑ） */
function x3MakeSpec(s, host) {
  return new Plot({
    host: host, title: 'X 線のスペクトル',
    H: function (W) { return clamp(Math.round(W * 0.56), 190, 250) + 34; }, padB: 58,          /* 波長の軸の下にエネルギーの軸 */
    xr0: function () { var lam = s.v.lam; return { lo: lam - 3, hi: lam + 7 }; }, yr0: function () { return { lo: 0, hi: 1.25 }; },
    xs: function (ctx, x, y) { label(ctx, '波長〔×10⁻¹² m〕', x + 6, y - 11, { size: 10, bold: true, align: 'right', color: '#3a414c', clamp: false }); },
    ys: function (ctx, x, y) { label(ctx, '強さ', x + 6, y + 3, { size: 10.5, bold: true, align: 'left', color: '#3a414c' }); },
    draw: function (ctx, P) {
      /* もとの波長 λ の山（紫）と、長くなった λ' の山（赤）。θ が 0° に近いと 2 つが重なるので、合計のいちばん高い所が 1 になるように割る（2026-11-04：振り切れていた） */
      var q = x3Q(s), sg = 0.32, a = q.th < 0.01 ? 1 : 0.55, b = q.th < 0.01 ? 0 : 1;
      var g1 = function (x) { return a * Math.exp(-Math.pow((x - q.lam) / sg, 2) / 2); }, g2 = function (x) { return b * Math.exp(-Math.pow((x - q.lam2) / sg, 2) / 2); };
      var mx = 0; for (var i = 0; i <= 300; i++) { var x0 = P.xr.lo + (P.xr.hi - P.xr.lo) * i / 300; mx = Math.max(mx, g1(x0) + g2(x0)); }
      var line = function (f, col, w) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (var i = 0; i <= 300; i++) { var x = P.xr.lo + (P.xr.hi - P.xr.lo) * i / 300, X = P.X(x), Y = P.Y(f(x) / mx); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.restore(); };
      /* ふだんは 1 本のスペクトルだけ（分けない）。「入射 X 線と散乱 X 線を分けて表示」のときだけ、紫（もとの波長 λ）と赤（λ'）に分ける（2026-11-04 千葉さん） */
      if (!s.split) line(function (x) { return g1(x) + g2(x); }, '#14171c', 2.2);
      else { if (q.dl < 1.6 && b) line(function (x) { return g1(x) + g2(x); }, 'rgba(20,23,28,.45)', 1.2); line(g1, XRAY_COL, 2.2); if (b) line(g2, X3_RED, 2.4); }
      dotted(ctx, P.X(q.lam), P.R.y0, P.X(q.lam), P.R.y1, 'rgba(20,23,28,.4)', [3, 3]);
      if (q.th > 0.01) dotted(ctx, P.X(q.lam2), P.R.y0, P.X(q.lam2), P.R.y1, 'rgba(20,23,28,.4)', [3, 3]);
    },
    over: function (ctx, P) {
      var q = x3Q(s);
      sym(ctx, 'λ', P.X(q.lam) - (q.th > 0.01 && q.dl < 1.2 ? 8 : 0), P.R.y0 + 2, { size: 14, clamp: false });            /* 山の上（目盛りの数字と重ねない） */
      if (q.th > 0.01) sym(ctx, "λ'", P.X(q.lam2) + (q.dl < 1.2 ? 8 : 0), P.R.y0 + 2, { size: 14, clamp: false });
      label(ctx, 'θ = ' + Math.round(s.v.th) + '°', P.R.x1 - 4, P.R.y0 + 22, { size: 11, bold: true, color: '#3a414c', align: 'right', clamp: false });
      /* エネルギーの軸（E = hc/λ。左ほど大きい） */
      var ya = P.R.y1 + 32, HC = PE.h * PE.c * 1e12 * 1e15, Elo = HC / P.xr.hi, Ehi = HC / P.xr.lo, st = niceStep(Ehi - Elo, 5);
      ctx.save(); ctx.strokeStyle = '#2b323c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(P.R.x0, ya); ctx.lineTo(P.R.x1, ya); ctx.stroke();
      ctx.fillStyle = '#5d6875'; ctx.font = '600 10.5px ' + SER; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (var E = Math.ceil(Elo / st) * st; E <= Ehi + 1e-9; E += st) { var x = P.X(HC / E); ctx.beginPath(); ctx.moveTo(x, ya - 4); ctx.lineTo(x, ya + 1); ctx.stroke(); ctx.fillText(fmtTick(E, st), x, ya + 4); }
      ctx.restore();
      headAt(ctx, P.R.x0 - 6, ya, -1, 0, '#2b323c', 7);
      label(ctx, '← 大きい　エネルギー〔×10⁻¹⁵ J〕', P.R.x1 + 6, ya + 21, { size: 10, bold: true, color: '#3a414c', align: 'right', clamp: false });
      sym(ctx, 'E', P.R.x0 - 18, ya, { size: 13, clamp: false });
    }
  });
}
/* λ' − λ と θ */
function x3MakeDl(s, host) {
  return new Plot({
    host: host, title: "$\\lambda' - \\lambda$ と散乱角 $\\theta$",
    H: function (W) { return clamp(Math.round(W * 0.56), 190, 250); },
    xr0: function () { return { lo: 0, hi: 190 }; }, yr0: function () { return { lo: 0, hi: 5.9 }; },
    xs: function (ctx, x, y) { sym(ctx, 'θ', x - 2, y - 11, { size: 15, align: 'right', clamp: false }); label(ctx, '〔°〕', x + 6, y + 14, { size: 9.5, align: 'right', color: '#69717d' }); },
    ys: function (ctx, x, y) { sym(ctx, "λ'−λ", x + 6, y + 3, { size: 14, align: 'left', clamp: false }); label(ctx, '〔×10⁻¹² m〕', x + 52, y + 3, { size: 9.5, align: 'left', color: '#69717d' }); },
    draw: function (ctx, P) {
      dotted(ctx, P.R.x0, P.Y(2 * X3_C), P.R.x1, P.Y(2 * X3_C), 'rgba(20,23,28,.3)', [3, 3]);
      ctx.save(); ctx.strokeStyle = '#14171c'; ctx.lineWidth = 2.2; ctx.beginPath();
      for (var i = 0; i <= 180; i++) { var X = P.X(i), Y = P.Y(X3_C * (1 - Math.cos(xDeg(i)))); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
      ctx.stroke(); ctx.restore();
      var q = x3Q(s); ctx.save(); ctx.fillStyle = '#e07b18'; ctx.beginPath(); ctx.arc(P.X(s.v.th), P.Y(q.dl), 5, 0, TAU); ctx.fill(); ctx.restore();
    },
    over: function (ctx, P) {
      var q = x3Q(s), x = P.X(s.v.th), y = P.Y(q.dl), lf = s.v.th > 120;
      label(ctx, q.dl.toFixed(2), x + (lf ? -9 : 9), y - 12, { size: 10.5, bold: true, color: '#b35a00', align: lf ? 'right' : 'left', clamp: false });
      label(ctx, '2h/mc', P.R.x0 + 4, P.Y(2 * X3_C) - 9, { size: 10, color: '#69717d', align: 'left', clamp: false });
    }
  });
}
DEFS.x3 = {
  id: 'x3', num: 4, title: 'コンプトン効果', short: 'コンプトン効果', mode: 'mode2',
  desc: '散乱された X 線の波長 $\\lambda\'$ は、もとの波長 $\\lambda$ より長くなる。<span class="todo">散乱角 $\\theta$ を変えて確かめよう。</span>',   /* 説明は 2 行まで（2026-11-05 千葉さん） */
  noTime: true, noStep: true, strobe: false,
  vars: [
    { k: 'th', label: '散乱角 $\\theta$（検出器の向き）', min: 0, max: 180, step: 1, def: 90, aria: '散乱角 θ', fmt: function (x) { return Math.round(x) + '°'; },
      mark: function () { return [{ x: 45, label: '$45^\\circ$' }, { x: 90, label: '$90^\\circ$' }, { x: 135, label: '$135^\\circ$' }]; } },   /* 教科書の図 16 の ①②③ */
    { k: 'lam', label: '入射 X 線の波長 $\\lambda$', min: 10, max: 50, step: 0.5, def: 20, aria: '入射 X 線の波長', fmt: function (x) { return x.toFixed(1) + '×10<sup>−12</sup> m'; } }
  ],
  varCols: [['th', 'lam']],
  init: function (s) { s.P = { time: 0, lit: false }; s.split = false; if (s.splitB) xChk(s, s.splitB, false); },
  height: function (s, w) { return !xWide(w, 520) ? Math.round(w * 1.02 + 40) : Math.round(clamp(Math.min(w * 0.7, innerHeight - 30), 330, 470)); },
  afterBuild: function (s) {
    xArrange(s, ['th', 'lam']); peGlow(s);
    s.R.innerHTML = '';
    var gh = el('div', 'pgraphs two'); s.R.appendChild(gh);
    s.plotS = x3MakeSpec(s, gh); s.plotD = x3MakeDl(s, gh); s.plots = [s.plotS, s.plotD];
    /* スペクトルの右上：「入射 X 線と散乱 X 線を分けて表示」（いつも光らせる） */
    var sb = el('button', 'b chkb ghbtn glowchk', '入射 X 線と散乱 X 線それぞれを色分けして表示'); sb.type = 'button'; sb.setAttribute('aria-pressed', 'false');
    sb.addEventListener('click', function () { s.split = !s.split; xChk(s, sb, s.split); s.plotS.render(); });
    s.plotS.box.querySelector('.ghead').appendChild(sb); s.splitB = sb;
    s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
    /* アニメの下（ひとことの下）に、エネルギーの保存・運動量の保存の式（教科書の図 17 の右と同じ。2026-11-04 千葉さん） */
    var eq = el('div', 'x3eqs'); s.L.appendChild(eq);
    eq.innerHTML = mathify(
      '<div class="x3eq en"><p class="x3h">エネルギーの保存</p><p class="x3f">$\\underset{\\textcolor{#6b3fc2}{\\textbf{入射 X 線}}}{\\textcolor{#6b3fc2}{\\dfrac{hc}{\\lambda}}} = \\underset{\\textcolor{#d1352b}{\\textbf{散乱 X 線}}}{\\textcolor{#d1352b}{\\dfrac{hc}{\\lambda\'}}} + \\underset{\\textcolor{#1663b5}{\\textbf{電子}}}{\\textcolor{#1663b5}{\\dfrac{1}{2}mv^2}}$</p></div>' +
      '<div class="x3eq mo"><p class="x3h">運動量の保存</p>' +
        '<p class="x3f"><span class="x3d">$x$ 軸方向：</span>$\\textcolor{#6b3fc2}{\\dfrac{h}{\\lambda}} = \\textcolor{#d1352b}{\\dfrac{h}{\\lambda\'}}\\cos\\theta + \\textcolor{#1663b5}{mv}\\cos\\phi$</p>' +
        '<p class="x3f"><span class="x3d">$y$ 軸方向：</span>$0 = \\textcolor{#d1352b}{\\dfrac{h}{\\lambda\'}}\\sin\\theta - \\textcolor{#1663b5}{mv}\\sin\\phi$</p></div>' +
      '<div class="x3eq rs"><p class="x3h">これらから（$\\lambda\' \\fallingdotseq \\lambda$ として）</p><p class="x3f">$\\lambda\' - \\lambda = \\dfrac{h}{mc}(1 - \\cos\\theta)$</p></div>');
  },
  onReset: function (s) { s.P = { time: 0, lit: false }; },
  onDefaults: function (s) { s.P = { time: 0, lit: false }; },
  onChanged: function (s, k) { if (k === 'lam') s.plotS.reset(); return 'keepT'; },
  beforeStep: function (s, t0, t1) { s.P.lit = true; s.P.time += t1 - t0; },
  tEnd: function () { return 1e9; },
  draw: function (s, ctx, W, H) { drawX3(s, ctx, W, H); },
  msg: function (s) {
    var q = x3Q(s);
    if (q.th < 0.01) return '$\\theta = 0^\\circ$：まっすぐ進んだ X 線（電子とぶつかっていない）は、波長が変わらない。';
    return '電子にエネルギーを与えたぶん、散乱 X 線光子のエネルギー $\\dfrac{hc}{\\lambda\'}$ は小さくなり、波長 $\\lambda\'$ は長くなる。$\\theta$ が大きいほど、波長の伸び $\\lambda\' - \\lambda$ は大きい。';
  },
  right: function (s, R) {
    var q = x3Q(s);
    var v = '<p class="eqr"><span class="eql">散乱 X 線の波長</span>$\\lambda\' = \\lambda + \\dfrac{h}{mc}(1 - \\cos\\theta)$ $= ' + q.lam.toFixed(1) + ' + 2.43\\times(1 - \\cos' + Math.round(s.v.th) + '^\\circ)$ $= ' + q.lam2.toFixed(2) + '$　（$\\times10^{-12}$ m）</p>' +
      '<p class="eqr hl"><span class="eql">波長の伸び</span>$\\lambda\' - \\lambda = ' + q.dl.toFixed(2) + '\\times10^{-12}$ m</p>' +
      '<p class="eqr"><span class="eql">X 線光子のエネルギー（衝突の前 → 後）</span>$\\dfrac{hc}{\\lambda} = ' + xSci(q.E, 2) + '$ J → $\\dfrac{hc}{\\lambda\'} = ' + xSci(q.E2, 2) + '$ J</p>' +
      '<p class="eqr"><span class="eql">X 線光子の運動量（衝突の前 → 後）</span>$\\dfrac{h}{\\lambda} = ' + xSci(q.p, 2) + '$ → $\\dfrac{h}{\\lambda\'} = ' + xSci(q.p2, 2) + '$　（kg·m/s）</p>' +
      (q.th > 0.01 ? '<p class="eqr"><span class="eql">はね飛ばされた電子</span>運動エネルギー $' + xSci(q.K, 2) + '$ J、運動量 $mv = ' + xSci(q.pe, 2) + '$ kg·m/s、向き $\\phi = ' + (q.phi * 180 / Math.PI).toFixed(1) + '^\\circ$</p>' : '');
    var pt = '<div class="ptbox"><span class="ptag">Point</span>' +
      '<p class="pt on">$\\lambda\' - \\lambda = \\dfrac{h}{mc}(1 - \\cos\\theta) \\fallingdotseq 2.4\\times10^{-12}\\,\\text{m}\\times(1 - \\cos\\theta)$</p>' +
      '<p class="pt">波長の伸びは散乱角 $\\theta$ だけで決まり、入射 X 線の波長 $\\lambda$ によらない（$\\theta = 180^\\circ$ で最大 $\\dfrac{2h}{mc}$）。</p>' +
      '<p class="pt">$E = \\dfrac{hc}{\\lambda}$ より、光子のエネルギー $E$ が減ると、波長 $\\lambda$ は長くなる。</p></div>';
    var note = '<p class="qnote">コンプトンは、X 線を粒子（光子：エネルギー $\\dfrac{hc}{\\lambda}$、運動量 $\\dfrac{h}{\\lambda}$）とみなし、物質中の電子と弾性衝突をすると考えて説明した。<br>スペクトルの、もとの波長 $\\lambda$ のままの山は、原子に強く束縛された電子で散乱された X 線（原子全体と衝突するので、波長はほとんど変わらない）。<br>' +
      '波長の伸びは $10^{-12}$ m 程度なので、波長が短い X 線でないと目立たない。可視光（$10^{-7}$ m 程度）ではほとんどわからない。</p>';
    xRight(s, R, v, pt, note);
    peRenderPlots(s); peAlignTop(s);
  }
};
