/* =========================================================================
   60_x1.js … ②-1 X 線の干渉とブラッグの条件（2026-11-04）
   教科書の図 15（右）と同じ形：平行な結晶面（間隔 d）に、面と角 θ をなす向きから X 線を当てる。
   各面の原子で反射の法則を満たす向きに散乱された X 線どうしが干渉する。隣りあう面の道のりの差は 2d sinθ。
   単位：d・λ は ×10⁻¹⁰ m、θ は °。
   図の下の帯：4 枚の面で反射した X 線（同じ波面の上）と、その合成波。
   右：反射の強さ–θ のグラフ（θ を動かした所・「結晶を回す」で走査した所だけ記録して描く）。
   強さは 4 枚の面の重ね合わせ：I = |Σ e^{ijφ}|²／16、φ = 2π·2d sinθ／λ（図と同じ 4 枚）。
   ========================================================================= */
'use strict';
var X1_N = 4;
var X1_DY = 72;                                 /* 結晶と X 線の図を下げる量〔px〕（2 行＋2 行） */                                   /* 描く面の数 */
var X1_SCAN = 9;                                /* 「結晶を回す」の速さ〔°/s〕 */
function x1Phi(s) { return TAU * 2 * s.v.d * Math.sin(xDeg(s.v.th)) / s.v.lam; }
function x1Ratio(s) { return 2 * s.v.d * Math.sin(xDeg(s.v.th)) / s.v.lam; }          /* 2d sinθ が λ の何倍か */
function x1I(th, lam, d) {                      /* 反射の強さ（0〜1） */
  var ph = TAU * 2 * d * Math.sin(xDeg(th)) / lam, re = 0, im = 0;
  for (var j = 0; j < X1_N; j++) { re += Math.cos(j * ph); im += Math.sin(j * ph); }
  return (re * re + im * im) / (X1_N * X1_N);
}
function x1Bragg(s) {                           /* ブラッグの条件を満たす θ（°）の一覧 */
  var out = []; for (var n = 1; n < 20; n++) { var sn = n * s.v.lam / (2 * s.v.d); if (sn > 1 + 1e-9) break; out.push({ n: n, th: Math.asin(Math.min(1, sn)) * 180 / Math.PI }); }
  return out;
}
function x1Rec(s) {                              /* 調べた θ の強さを記録（0.1° ごと） */
  if (!s.rec) s.rec = new Float32Array(901).fill(NaN);
  var i = Math.round(s.v.th * 10); if (i >= 0 && i <= 900) s.rec[i] = x1I(s.v.th, s.v.lam, s.v.d);
}
function x1Geo(s, W, H) {
  var narrow = W < 460, panel = narrow ? 196 : 176, Hc = H - panel;          /* 下の帯：4 本の道のりの差を取り出した図（ヤングの実験のページと同じ形） */
  /* 結晶と X 線の図は、いつも 80 % に縮めて横のまん中に置き、上を X1_DY だけあける（右上の「検出器での合成波」の箱と重なりにくく。2026-11-04 千葉さん）。
     ここの座標は縮める前（幅 W・高さ Hc）で考える */
  var y0 = Math.round(Math.max(Hc * 0.42, 140)), x0 = Math.round(W * 0.42);
  var S = clamp((Hc - y0 - 34) / (3 * 4.0), 6, 26);          /* 1×10⁻¹⁰ m あたりの px（d の最大 4.0 でも 4 枚が入る大きさ。d を変えても変わらない） */
  return { W: W, H: H, Hc: Hc, panel: panel, S: S, y0: y0, x0: x0, dp: s.v.d * S, lp: s.v.lam * S, narrow: narrow };
}
/* 結晶と X 線の図（縮める前の座標）。lens：虫めがねの中に描くとき（字は描かず、道のりの差の太線はうすくして中の波が見えるように、λ ごとの目盛りをつける） */
function x1World(s, ctx, g, W, lens) {
  var th = xDeg(s.v.th), c = Math.cos(th), sn = Math.sin(th), tt = s.P ? s.P.time : 0, k = TAU / g.lp, om = TAU * 1.1, ui = [c, sn], uo = [c, -sn];
  var nolab = function () { return { x: 0, y: 0, w: 0, h: 0 }; }, label = lens ? nolab : window.label, sym = lens ? nolab : window.sym;
  /* 結晶（原子の列＝結晶面） */
  var a = g.dp, xs0 = g.x0 - Math.ceil(g.x0 / a) * a;
  ctx.save(); ctx.fillStyle = 'rgba(214,190,160,.16)'; ctx.fillRect(0, g.y0 - a * 0.5, W, a * (X1_N - 0.5) + 14); ctx.restore();
  for (var j = 0; j < X1_N; j++) {
    var y = g.y0 + j * a;
    dotted(ctx, 0, y, W, y, 'rgba(120,90,60,.35)', [4, 4]);
    for (var x = xs0; x <= W + a; x += a) ballShape(ctx, x, y, clamp(a * 0.13, 3.2, 6), '#cf6a45', 1);
  }
  label(ctx, '結晶', 10, g.y0 + a * (X1_N - 1) + 18, { size: 11, bold: true, color: '#7a4a24', align: 'left' });
  if (!lens) label(ctx, '（太線にマウスを近づけると拡大）', W - 10, g.y0 + a * (X1_N - 1) + 40, { size: 10.5, color: '#69717d', align: 'right' });
  /* d の寸法：X 線が当たる列の上（面 1 と面 2 の原子の間。2026-11-04 千葉さん） */
  dimLineV(ctx, g.x0, g.y0 + 7, g.y0 + a - 7); sym(ctx, 'd', g.x0 + 6, g.y0 + a / 2 - 2, { size: 15, align: 'left' });
  /* X 線（4 本）：入射は左上から、反射は右上へ。面ごとに色を変える */
  var P = [];
  for (j = 0; j < X1_N; j++) P.push([g.x0, g.y0 + j * a]);
  var tin = function (p) { return Math.min((p[0] + 4) / Math.max(c, 1e-3), (p[1] - 14) / Math.max(sn, 1e-3)); };
  var tout = function (p) { return Math.min((W - p[0] - 34) / Math.max(c, 1e-3), (p[1] - 14) / Math.max(sn, 1e-3)); };
  var amp = clamp(g.lp * 0.16, 2.6, 5);
  for (j = X1_N - 1; j >= 0; j--) {
    var p = P[j], L1 = tin(p), L2 = tout(p), col = XPLANE_COL[j];
    var sx = p[0] - ui[0] * L1, sy = p[1] - ui[1] * L1;
    waveLine(ctx, sx, sy, p[0], p[1], g.lp, k * (sx * ui[0] + sy * ui[1]) - om * tt, amp, col, 1.9, 0.9);
    var ph1 = k * (p[0] * ui[0] + p[1] * ui[1]) - om * tt;
    waveLine(ctx, p[0], p[1], p[0] + uo[0] * L2, p[1] + uo[1] * L2, g.lp, ph1, amp, col, 1.9, 0.9);
    headAt(ctx, p[0] - ui[0] * 4, p[1] - ui[1] * 4, ui[0], ui[1], col, 7);
    headAt(ctx, p[0] + uo[0] * L2, p[1] + uo[1] * L2, uo[0], uo[1], col, 8);
  }
  /* 道のりの差：面 1 とくらべて、面 2・3・4 はそれぞれ d sinθ・2d sinθ・3d sinθ ずつ（入射がわと反射がわで 2 倍）。
     A・B は P₀ から各 X 線に下ろした垂線の足（破線が波面。4 本とも同じ波面の上にある）。2026-11-04 千葉さん：面 3・4 もわかるように */
  var dd = a * sn, AB = [];
  for (var jj = 1; jj < X1_N; jj++) AB.push({ j: jj, A: [P[jj][0] - ui[0] * dd * jj, P[jj][1] - ui[1] * dd * jj], B: [P[jj][0] + uo[0] * dd * jj, P[jj][1] + uo[1] * dd * jj] });
  var Al = AB[AB.length - 1];
  dotted(ctx, P[0][0], P[0][1], Al.A[0], Al.A[1], 'rgba(20,23,28,.65)', [3, 3]);
  dotted(ctx, P[0][0], P[0][1], Al.B[0], Al.B[1], 'rgba(20,23,28,.65)', [3, 3]);
  AB.forEach(function (q) {
    var p = P[q.j], col = XPLANE_COL[q.j];
    if (lens) {                                           /* 虫めがねの中：太線はうすく（下の波が見える）、λ ごとに目盛り */
      ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = 0.28; ctx.lineWidth = 9; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(q.A[0], q.A[1]); ctx.lineTo(p[0], p[1]); ctx.lineTo(q.B[0], q.B[1]); ctx.stroke(); ctx.restore();
      [[q.A, p], [p, q.B]].forEach(function (sg) {
        var L = Math.hypot(sg[1][0] - sg[0][0], sg[1][1] - sg[0][1]); if (L < 1) return;
        var ux = (sg[1][0] - sg[0][0]) / L, uy = (sg[1][1] - sg[0][1]) / L;
        ctx.save(); ctx.strokeStyle = '#14171c'; ctx.lineWidth = 0.9;
        for (var m = 0; m * g.lp <= L + 0.01; m++) { var x = sg[0][0] + ux * m * g.lp, y = sg[0][1] + uy * m * g.lp; ctx.beginPath(); ctx.moveTo(x + uy * 7, y - ux * 7); ctx.lineTo(x - uy * 7, y + ux * 7); ctx.stroke(); }
        ctx.restore();
      });
    } else {
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(q.A[0], q.A[1]); ctx.lineTo(p[0], p[1]); ctx.lineTo(q.B[0], q.B[1]); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.globalAlpha = 0.9; ctx.stroke(); ctx.restore();
    }
    [q.A, q.B].forEach(function (f) { ctx.save(); ctx.fillStyle = '#14171c'; ctx.beginPath(); ctx.arc(f[0], f[1], 2.2, 0, TAU); ctx.fill(); ctx.restore(); });
    if (dd * q.j > 9) {
      var t = (q.j === 1 ? '' : q.j) + 'd sinθ';
      label(ctx, t, (q.A[0] + p[0]) / 2 - 8, (q.A[1] + p[1]) / 2 + 2, { size: 10.5, bold: true, color: col, align: 'right' });
      label(ctx, t, (q.B[0] + p[0]) / 2 + 8, (q.B[1] + p[1]) / 2 + 2, { size: 10.5, bold: true, color: col, align: 'left' });
    }
  });
  /* θ の角（いちばん上の面で、入射がわ・反射がわ） */
  var p0 = P[0], ra = 30;
  angArc(ctx, p0[0], p0[1], ra, Math.PI + th, Math.PI, '#3a414c', true);
  angArc(ctx, p0[0], p0[1], ra, -th, 0, '#3a414c', false);
  sym(ctx, 'θ', p0[0] - ra - 7 - (th < 0.35 ? 6 : 0), p0[1] - 8 - Math.min(10, th * 12), { size: 14, align: 'right', color: '#3a414c' });
  sym(ctx, 'θ', p0[0] + ra + 7 + (th < 0.35 ? 6 : 0), p0[1] - 8 - Math.min(10, th * 12), { size: 14, align: 'left', color: '#3a414c' });
  /* 文字 */
  label(ctx, '入射 X 線', 10, 16, { size: 11.5, bold: true, color: XRAY_COL, align: 'left' });
  label(ctx, '反射 X 線 → 検出器へ', W - 10, g.y0 - 10, { size: 11, bold: true, color: XRAY_COL, align: 'right' });
  var r = x1Ratio(s), nn = Math.round(r), ok = Math.abs(r - nn) < 0.03 && nn >= 1;
  var tx = '道のりの差 2d sinθ = ' + r.toFixed(2) + ' λ';
  label(ctx, tx, W / 2, g.y0 + a * (X1_N - 1) + 22, { size: 12.5, bold: true, color: ok ? '#1c6b3a' : '#b3261e' });
  return { AB: AB, P: P };
}
/* 虫めがね：マウスが道のりの差の太線から 30 px 以内のとき、まわりを 2.6 倍に拡大 */
function x1Near(s, g, mx, my) {
  if (!g.AB) return false;
  var S = function (p) { return [g.DX + 0.8 * p[0], X1_DY + 0.8 * p[1]]; }, best = 1e9;
  var dseg = function (a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, u = clamp(((mx - a[0]) * dx + (my - a[1]) * dy) / L2, 0, 1); return Math.hypot(mx - a[0] - u * dx, my - a[1] - u * dy); };
  g.AB.forEach(function (q) { var p = S(g.Ph[q.j]), A = S(q.A), B = S(q.B); best = Math.min(best, dseg(A, p), dseg(p, B)); });
  return best < 30;
}
function x1Lens(s, ctx, g, W) {
  var m = s.mouse;
  if (!m || m.y > g.Hc || !x1Near(s, g, m.x, m.y)) { s.lensOn = false; return; }
  s.lensOn = true;
  var R = g.narrow ? 66 : 92, Z = 2.2, cx = m.x, cy = clamp(m.y, R + 4, g.Hc - R - 4), wx = (m.x - g.DX) / 0.8, wy = (m.y - X1_DY) / 0.8;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  ctx.fillStyle = '#fbfcfe'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.translate(cx, cy); ctx.scale(0.8 * Z, 0.8 * Z); ctx.translate(-wx, -wy);
  ctx.beginPath(); ctx.rect(0, 0, W, g.Hc); ctx.clip();
  x1World(s, ctx, g, W, true);
  ctx.restore();
  ctx.save(); ctx.strokeStyle = '#3a414c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R - 2, 0, TAU); ctx.stroke(); ctx.restore();
  label(ctx, '拡大（目盛りは波長 λ ごと）', cx, cy + R + 10, { size: 10.5, bold: true, color: '#3a414c' });
}
function drawX1(s, ctx, W, H) {
  var g = s.g = x1Geo(s, W, H), th = xDeg(s.v.th), c = Math.cos(th), sn = Math.sin(th), tt = s.P ? s.P.time : 0;
  var k = TAU / g.lp, om = TAU * 1.1, ui = [c, sn], uo = [c, -sn];
  x1Rec(s);
  ctx.fillStyle = '#fbfcfe'; ctx.fillRect(0, 0, W, g.Hc);
  /* 結晶と X 線の図：80 % に縮めて横のまん中へ、4 行ぶん（X1_DY）下げる。はみ出す所は切る（背景がずれないように） */
  var X1_DX = Math.round(W * (g.narrow ? 0.07 : 0.06));    /* 左は「面1」…の字のぶんだけあける（2026-11-05 千葉さん：左が空いていた） */
  ctx.save(); ctx.translate(X1_DX, X1_DY); ctx.scale(0.8, 0.8); ctx.beginPath(); ctx.rect(0, 0, W, g.Hc); ctx.clip();
  var Wd = x1World(s, ctx, g, W, false);
  ctx.restore();
  g.DX = X1_DX; g.AB = Wd.AB; g.Ph = Wd.P;
  /* 結晶面の名前（左はし。下の「まっすぐ伸ばした図」の面1〜面4 と同じ色） */
  for (var j = 0; j < X1_N; j++) label(ctx, '面' + (j + 1), 3, X1_DY + 0.8 * (g.y0 + j * g.dp), { size: g.narrow ? 9.5 : 11, bold: true, color: XPLANE_COL[j], align: 'left', clamp: false });
  /* 道のりの差（太線）にマウスを近づけると、虫めがねで拡大（中に波長がいくつ入っているか見える。2026-11-05 千葉さん） */
  x1Lens(s, ctx, g, W);
  /* 右上：検出器での合成波（波がどう重なるか・位相のずれ）。最初はたたんでおき、光るボタンで開く */
  if (s.insetOpen) x1Inset(s, ctx, g, tt, om);
  /* 下の帯：4 本の X 線の道のりの差だけを取り出して、まっすぐ伸ばした図 */
  x1PathFig(s, ctx, g);
  /* 右の列の上：測定のようす */
  x1Apparatus(s, tt);
}
function dimLineV(ctx, x, y1, y2) {
  ctx.save(); ctx.strokeStyle = '#14171c'; ctx.fillStyle = '#14171c'; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(x, y1 + 5); ctx.lineTo(x, y2 - 5); ctx.stroke();
  [[y1, 1], [y2, -1]].forEach(function (q) { ctx.beginPath(); ctx.moveTo(x, q[0]); ctx.lineTo(x - 3.5, q[0] + 7 * q[1]); ctx.lineTo(x + 3.5, q[0] + 7 * q[1]); ctx.closePath(); ctx.fill(); });
  ctx.restore();
}
/* 右上の箱：検出器に届いた 4 本の X 線（上下にずらして描く）と、その合成波（ヤングの実験のページの「点 P での合成波」と同じ考え方） */
function x1Inset(s, ctx, g, tt, om) {
  var W = g.W, ph = x1Phi(s), bw = g.narrow ? Math.min(W - 16, 230) : Math.min(250, W * 0.42), bx = W - bw - 8, by = 40;        /* 上は開け閉めのボタン */
  var rowH = g.narrow ? 12 : 14, A = g.narrow ? 4 : 5, wx = bx + 40, ww = bw - 52, lamI = ww / 3.2;
  var bh = 22 + rowH * X1_N + 62 + 18;
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.strokeStyle = 'rgba(107,63,194,.6)'; ctx.lineWidth = 1.4; rrect(ctx, bx, by, bw, bh, 9); ctx.fill(); ctx.stroke(); ctx.restore();
  label(ctx, '面1＋面2＋面3＋面4', bx + bw - 8, by + 11, { size: 9.5, color: '#69717d', align: 'right' });
  /* 4 本：検出器（右の破線）に向かって進む。面 j の波は、面 1 より j × 2d sinθ だけ遅れる */
  var y = by + 26;
  for (var j = 0; j < X1_N; j++) {
    var cy = y + rowH * j + rowH / 2;
    label(ctx, '面' + (j + 1), bx + 8, cy, { size: 9.5, bold: true, color: XPLANE_COL[j], align: 'left' });
    curve(ctx, wx, cy, ww, A, function (u) { return Math.sin(TAU * (u * ww) / lamI - om * tt - j * ph); }, XPLANE_COL[j], 1.6);
  }
  var xe = wx + ww; dotted(ctx, xe, y - 2, xe, y + rowH * X1_N + 2, 'rgba(20,23,28,.55)', [2, 2]);
  /* 山の位置（検出器に近い山）に小さな点：そろっていれば縦一列 */
  for (j = 0; j < X1_N; j++) {
    var cyj = y + rowH * j + rowH / 2, pc = om * tt + j * ph + Math.PI / 2, u0 = ((pc / TAU) % 1 + 1) % 1, xc = wx + u0 * lamI;
    while (xc + lamI <= xe) xc += lamI;
    ctx.save(); ctx.fillStyle = XPLANE_COL[j]; ctx.beginPath(); ctx.arc(xc, cyj - A, 2.4, 0, TAU); ctx.fill(); ctx.restore();
  }
  /* 合成波 */
  var re = 0, im = 0; for (j = 0; j < X1_N; j++) { re += Math.cos(j * ph); im += Math.sin(j * ph); }
  var Am = Math.hypot(re, im), a0 = Math.atan2(im, re), cy2 = y + rowH * X1_N + 32, A2 = g.narrow ? 4.2 : 5.2;   /* 4 本そろうと振幅 4 倍 */
  label(ctx, '合成波', bx + 8, cy2, { size: 9.5, bold: true, color: '#14171c', align: 'left' });
  curve(ctx, wx, cy2, ww, A2 * X1_N, function (u) { return Math.sin(TAU * (u * ww) / lamI - om * tt); }, 'rgba(20,23,28,.14)', 1);
  curve(ctx, wx, cy2, ww, A2, function (u) { return Am * Math.sin(TAU * (u * ww) / lamI - om * tt + a0); }, '#14171c', 2.4);
  var r = x1Ratio(s), n = Math.round(r), ok = Math.abs(r - n) < 0.03 && n >= 1, I = (Am / X1_N) * (Am / X1_N);
  var msg = ok ? 'そろう（強めあう）' : (I < 0.08 ? 'ずれる（打ち消しあう）' : 'ずれる（弱い）');
  label(ctx, '振幅 ' + Am.toFixed(2) + ' / ' + X1_N.toFixed(2) + '　' + msg, bx + bw - 8, by + bh - 10, { size: 10.5, bold: true, color: ok ? '#1c6b3a' : (I < 0.08 ? '#b3261e' : '#8a5a12'), align: 'right' });
}
/* 下の帯：4 本の X 線の、面 1 との道のりの差（0・2d sinθ・4d sinθ・6d sinθ）だけを取り出して、まっすぐ伸ばす。
   その中に波長 λ の波が何個入るか（λ ごとに目盛り）。整数個ならぴったり重なって強めあう */
function x1PathFig(s, ctx, g) {
  var W = g.W, y0 = g.Hc + 4, h = g.panel - 8, r = x1Ratio(s), n = Math.round(r), ok = Math.abs(r - n) < 0.03 && n >= 1;
  ctx.fillStyle = '#fbfcfe'; ctx.fillRect(0, g.Hc, W, g.panel);
  var G = '#1c8a4a';
  ctx.save(); ctx.strokeStyle = G; ctx.lineWidth = 1.4; ctx.setLineDash([6, 4]); rrect(ctx, 6, y0 + 9, W - 12, h - 10, 10); ctx.stroke(); ctx.restore();
  var head = g.narrow ? '↑ 4 本の X 線の道のりの差だけを、まっすぐ伸ばすと' : '↑ 4 本の X 線の、面 1 との道のりの差だけを取り出して、まっすぐ伸ばすと';
  ctx.save(); ctx.font = '700 11px ' + FONT; var hw = ctx.measureText(head).width + 20; ctx.fillStyle = G; rrect(ctx, 18, y0, hw, 19, 9.5); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(head, 28, y0 + 10); ctx.restore();
  var xl = g.narrow ? 46 : 52, wr = g.narrow ? 0 : 150, avail = W - xl - wr - 30, rowH = g.narrow ? 27 : 24, yr0 = y0 + 34;
  var px = clamp(avail / Math.max(0.01, 3 * r), 4, 70);              /* 波長 λ ひとつぶんの長さ〔px〕 */
  for (var j = 0; j < X1_N; j++) {
    var cy = yr0 + rowH * j, L = j * r * px, col = XPLANE_COL[j];
    label(ctx, '面' + (j + 1), 14, cy, { size: 10.5, bold: true, color: col, align: 'left' });
    if (j === 0) { label(ctx, '基準（面 1 を通る X 線）', xl, cy, { size: 10, color: '#69717d', align: 'left' }); continue; }
    ctx.save(); ctx.strokeStyle = 'rgba(28,138,74,.35)'; ctx.lineWidth = 7; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(xl, cy); ctx.lineTo(xl + L, cy); ctx.stroke(); ctx.restore();
    if (L > 2) curve(ctx, xl, cy, L, 6, function (u) { return Math.sin(TAU * u * L / px); }, col, 1.8);
    ctx.save(); ctx.strokeStyle = 'rgba(20,23,28,.6)'; ctx.lineWidth = 1;            /* λ ごとの目盛り（数えやすいように） */
    for (var m = 0; m * px <= L + 0.5; m++) { var x = xl + m * px; ctx.beginPath(); ctx.moveTo(x, cy - 9); ctx.lineTo(x, cy + 9); ctx.stroke(); }
    ctx.restore();
    var tx = j + '×2d sinθ = ' + (j * r).toFixed(2) + ' λ';
    label(ctx, tx, g.narrow ? W - 14 : xl + L + 10, g.narrow ? cy - 10 : cy, { size: 10.5, bold: true, color: col, align: g.narrow ? 'right' : 'left' });
  }
  if (px * 1 < avail) { var yl = yr0 + rowH * (X1_N - 1) + 15; ctx.save(); ctx.strokeStyle = '#14171c'; ctx.fillStyle = '#14171c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xl + 4, yl); ctx.lineTo(xl + px - 4, yl); ctx.stroke(); ctx.restore(); headAt(ctx, xl, yl, -1, 0, '#14171c', 5); headAt(ctx, xl + px, yl, 1, 0, '#14171c', 5); sym(ctx, 'λ', xl + px / 2, yl + 9, { size: 12 }); }
  var vt = ok ? '→ どれも整数個：強めあう' : '→ 整数個でない：弱めあう', vc = ok ? '#1c6b3a' : '#b3261e';
  if (!g.narrow) {
    label(ctx, '2d sinθ = ' + r.toFixed(2) + ' λ', W - 18, y0 + 44, { size: 12, bold: true, color: G, align: 'right' });
    ctx.save(); ctx.font = '700 11px ' + FONT; var vw = ctx.measureText(vt).width + 16; ctx.strokeStyle = vc; ctx.fillStyle = ok ? '#eef8f0' : '#fbefec'; ctx.lineWidth = 1.2; rrect(ctx, W - 18 - vw, y0 + 58, vw, 20, 10); ctx.fill(); ctx.stroke(); ctx.restore();
    label(ctx, vt, W - 18 - vw / 2, y0 + 68, { size: 11, bold: true, color: vc, halo: false });
  } else label(ctx, vt, W - 14, y0 + h - 33, { size: 10.5, bold: true, color: vc, align: 'right' });
  label(ctx, '波が整数個ぶん入れば、山と山がそろって強めあう（2d sinθ = nλ）。', 16, y0 + h - 15, { size: g.narrow ? 9 : 10, color: '#3a414c', align: 'left' });
}
/* 右の列の上：測定のようす（教科書の図 15 の左）。X 線管 → 結晶（θ だけ回す）→ 反射 X 線（入射の向きから 2θ）→ 検出器 */
function x1Apparatus(s, tt) {
  var cv = s.apCv; if (!cv || !cv.offsetParent) return;
  var W = Math.max(240, Math.floor(cv.clientWidth || 300)), H = clamp(Math.round(W * 0.42), 170, 220);
  var ctx = prep(cv, W, H), th = xDeg(s.v.th), I = x1I(s.v.th, s.v.lam, s.v.d);
  ctx.fillStyle = '#fbfcfe'; ctx.fillRect(0, 0, W, H);
  var cx = Math.round(W * 0.56), cy = Math.round(H * 0.78), R = Math.min(W * 0.34, H * 0.52), tx = 14, tw = 58;
  /* X 線管 */
  ctx.save(); ctx.fillStyle = '#d9dee6'; ctx.strokeStyle = '#5d6875'; ctx.lineWidth = 1.2; rrect(ctx, tx, cy - 13, tw, 26, 6); ctx.fill(); ctx.stroke(); ctx.restore();
  label(ctx, 'X 線管', tx + tw / 2, cy + 24, { size: 10.5, bold: true, color: '#3a414c' });
  /* 入射 X 線（動く破線） */
  var dash = function (x1, y1, x2, y2, al) { ctx.save(); ctx.strokeStyle = 'rgba(107,63,194,' + al.toFixed(2) + ')'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.lineDashOffset = -tt * 40; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); };
  dash(tx + tw, cy, cx, cy, 0.9);
  label(ctx, '入射 X 線', (tx + tw + cx) / 2, cy - 12, { size: 10, bold: true, color: XRAY_COL });
  /* 結晶（面が入射 X 線と θ をなす） */
  var ux = Math.cos(th), uy = -Math.sin(th), hl = Math.min(54, W * 0.13);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-th);
  ctx.fillStyle = 'rgba(214,190,160,.55)'; ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 1.2; ctx.fillRect(-hl, 0, 2 * hl, 16); ctx.strokeRect(-hl, 0, 2 * hl, 16);
  ctx.fillStyle = '#cf6a45'; for (var i = -3; i <= 3; i++) for (var k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(i * hl / 3.6, 4 + k * 8, 2, 0, TAU); ctx.fill(); }
  ctx.restore();
  label(ctx, '結晶', cx + Math.sin(th) * 30 + 14, cy + Math.cos(th) * 30 + 6, { size: 10.5, bold: true, color: '#7a4a24', align: 'left' });
  angArc(ctx, cx, cy, 24, Math.PI, Math.PI, '#3a414c', false);
  angArc(ctx, cx, cy, 22, -th, 0, '#3a414c', false);
  sym(ctx, 'θ', cx + 30 * Math.cos(th / 2) + 6, cy - 30 * Math.sin(th / 2) + 2, { size: 13, color: '#3a414c' });
  dotted(ctx, cx, cy, cx + R * 0.5, cy, 'rgba(20,23,28,.3)', [2, 3]);
  /* 反射 X 線（入射の向きから 2θ。強さに応じた濃さ）と検出器 */
  var dx = cx + Math.cos(2 * th) * R, dy = cy - Math.sin(2 * th) * R;
  s.apG = { cx: cx, cy: cy, dx: dx, dy: dy };                 /* 検出器のドラッグ用 */
  dash(cx, cy, dx, dy, 0.12 + 0.85 * I);
  ctx.save(); ctx.translate(dx, dy); ctx.rotate(-2 * th); ctx.fillStyle = '#7fbf6a'; ctx.strokeStyle = '#3f7a33'; ctx.lineWidth = 1.2; rrect(ctx, 0, -11, 28, 22, 4); ctx.fill(); ctx.stroke(); ctx.restore();
  var mx = clamp(dx + (Math.cos(2 * th) > 0 ? 24 : -84), 6, W - 74), my = clamp(dy - 20, 24, H - 40);   /* 検出器の横（上の説明の字と重ねない） */
  label(ctx, '検出器', mx + 4, my + 6, { size: 10, bold: true, color: '#2f6a25', align: 'left' });
  ctx.save(); ctx.fillStyle = '#e7ebe4'; ctx.fillRect(mx, my + 13, 64, 9); ctx.fillStyle = I > 0.85 ? '#1c8a4a' : '#e07b18'; ctx.fillRect(mx, my + 13, 64 * I, 9); ctx.strokeStyle = 'rgba(20,23,28,.3)'; ctx.strokeRect(mx + 0.5, my + 13.5, 63, 8); ctx.restore();
  label(ctx, '強さ ' + Math.round(I * 100) + ' %', mx + 32, my + 31, { size: 10, bold: true, color: I > 0.85 ? '#1c6b3a' : '#8a5a12' });
  angArc(ctx, cx, cy, 40, -2 * th, 0, 'rgba(20,23,28,.4)', false);
  label(ctx, '2θ', cx + 48 * Math.cos(th) + 4, cy - 48 * Math.sin(th) - 4, { size: 10, color: '#69717d', align: 'left' });
  label(ctx, s.scan ? '結晶を回しながら、反射 X 線の強さを測っている' : '結晶を回して、強い反射が検出される角 θ をさがす', W / 2, 12, { size: 10.5, bold: true, color: '#3a414c' });
}
function curve(ctx, x, cy, w, A, f, col, lw) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath();
  for (var i = 0; i <= 120; i++) { var u = i / 120, X = x + w * u, Y = cy - A * f(u); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
  ctx.stroke(); ctx.restore();
}
/* 反射の強さ–θ のグラフ */
function x1MakePlot(s, host) {
  return new Plot({
    host: host, title: '反射 X 線の強さ–$\\theta$ グラフ', legend: true,
    H: function (W) { return clamp(Math.round(W * 0.62), 220, 300); },
    xr0: function () { return { lo: 0, hi: 92 }; }, yr0: function () { return { lo: 0, hi: 115 }; },
    xs: function (ctx, x, y) { sym(ctx, 'θ', x - 2, y - 11, { size: 15, align: 'right', clamp: false }); label(ctx, '〔°〕', x + 6, y + 14, { size: 9.5, align: 'right', color: '#69717d' }); },
    ys: function (ctx, x, y) { label(ctx, '強さ〔%〕', x + 6, y + 3, { size: 10.5, bold: true, align: 'left', color: '#3a414c' }); },
    draw: function (ctx, P) {
      if (s.showBragg) x1Bragg(s).forEach(function (b) {
        var x = P.X(b.th); dotted(ctx, x, P.R.y0, x, P.R.y1, 'rgba(28,107,58,.7)', [4, 3]);
        var rt = x > P.R.x1 - 40; label(ctx, 'n = ' + b.n, x + (rt ? -3 : 3), P.R.y1 - 9, { size: 10, bold: true, color: '#1c6b3a', align: rt ? 'right' : 'left', clamp: false });   /* 横軸のすぐ上（「いま θ」の字と重ねない） */
      });
      var rec = s.rec; if (!rec) return;
      ctx.save(); ctx.strokeStyle = '#e07b18'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.beginPath();
      var pen = false;
      for (var i = 0; i <= 900; i++) { var v = rec[i]; if (v !== v) { pen = false; continue; } var X = P.X(i / 10), Y = P.Y(v * 100); if (pen) ctx.lineTo(X, Y); else { ctx.moveTo(X, Y); pen = true; } }
      ctx.stroke();
      for (i = 0; i <= 900; i++) { var v2 = rec[i]; if (v2 === v2 && (i === 0 || rec[i - 1] !== rec[i - 1]) && (i === 900 || rec[i + 1] !== rec[i + 1])) { ctx.fillStyle = '#e07b18'; ctx.beginPath(); ctx.arc(P.X(i / 10), P.Y(v2 * 100), 2, 0, TAU); ctx.fill(); } }
      ctx.restore();
      var Ic = x1I(s.v.th, s.v.lam, s.v.d) * 100, xc = P.X(s.v.th), yc = P.Y(Ic);
      ctx.save(); ctx.fillStyle = '#14171c'; ctx.beginPath(); ctx.arc(xc, yc, 4.5, 0, TAU); ctx.fill(); ctx.restore();
    },
    over: function (ctx, P) {
      var Ic = x1I(s.v.th, s.v.lam, s.v.d) * 100, xc = P.X(s.v.th), yc = P.Y(Ic);
      label(ctx, 'いま θ = ' + s.v.th.toFixed(1) + '°', clamp(xc + (xc > P.R.x1 - 90 ? -8 : 8), P.R.x0, P.R.x1), Math.max(P.R.y0 + 8, yc - 14), { size: 10.5, bold: true, color: '#14171c', align: xc > P.R.x1 - 90 ? 'right' : 'left', clamp: false });
    }
  });
}
DEFS.x1 = {
  id: 'x1', num: 2, title: 'X線の干渉とブラッグの条件', short: 'X線の干渉とブラッグの条件', mode: 'mode2',
  desc: '結晶面で反射した X 線は、道のりの差 $2d\\sin\\theta$ が波長の整数倍のとき強めあう。<span class="todo">強くなる角を探そう。</span>',   /* 説明は 2 行まで（2026-11-05 千葉さん） */
  noTime: true, noStep: true, strobe: false, baseRate: 1,
  vars: [
    { k: 'th', label: '結晶面と X 線のなす角 $\\theta$', min: 3, max: 87, step: 0.1, def: 20, aria: '結晶面と X 線のなす角 θ', fmt: function (x) { return x.toFixed(1) + '°'; },
      /* ブラッグの条件を満たす角に目印「n = 1」…（①-1 の振動数の ν₀ と同じ形）。目印の字を押すと、その角になる（2026-11-04 千葉さん） */
      mark: function (s) { var last = -99; return x1Bragg(s).filter(function (b) { return b.th >= 3 && b.th <= 87; }).map(function (b) { var lab = b.th - last > 4.5 ? '$n=' + b.n + '$' : ''; if (lab) last = b.th; return { x: b.th, label: lab, cls: 'bragg bn' + b.n }; }); } },
    { k: 'lam', label: 'X 線の波長 $\\lambda$', min: 0.5, max: 3.0, step: 0.01, def: 1.5, aria: 'X 線の波長', fmt: function (x) { return x.toFixed(2) + '×10<sup>−10</sup> m'; } },
    { k: 'd', label: '結晶面の間隔 $d$', min: 1.0, max: 4.0, step: 0.01, def: 3.0, aria: '結晶面の間隔', fmt: function (x) { return x.toFixed(2) + '×10<sup>−10</sup> m'; } }
  ],
  varCols: [['th', 'lam', 'd']],
  buttons: [
    { k: 'scan', label: '↻ 結晶を回す（θ を 3° から走査）', cls: 'scanb', onClick: function (s) { x1StartScan(s); } },
    { k: 'bragg', label: 'ブラッグの条件の角を表示', cls: 'chkb', onClick: function (s, b) { s.showBragg = !s.showBragg; xChk(s, b, s.showBragg); s.plot.render(); } }
  ],
  init: function (s) { s.P = { time: 0 }; s.scan = false; s.showBragg = false; s.rec = null; s.insetOpen = false; x1SyncInsetB(s); },
  height: function (s, w) { return w < 460 ? Math.round(clamp(w * 1.8, 560, 700)) : Math.round(clamp(Math.min(w * 0.95, Math.max(innerHeight - 30, 560)), 560, 640)); },   /* 横置きのスマホでも 1 画面に入るように */
  afterBuild: function (s) {
    xArrange(s, ['th', 'lam', 'd']); peGlow(s);
    /* θ の目印（n = 1 …）を押すと、その角へ */
    s.sl.th.rw.addEventListener('click', function (ev) {
      var mk = ev.target.closest && ev.target.closest('.vmark.bragg'); if (!mk) return;
      var m = /bn(\d+)/.exec(mk.className); if (!m) return;
      var b = x1Bragg(s).filter(function (q) { return q.n === +m[1]; })[0]; if (!b) return;
      s.scan = false; s.v.th = b.th; s.changed('th');
    });
    /* 「検出器での合成波」の開け閉め（いつも光らせる） */
    var ib = el('button', 'b insetb'); ib.type = 'button';
    ib.addEventListener('click', function () { s.insetOpen = !s.insetOpen; x1SyncInsetB(s); s.draw(); });
    s.cw.appendChild(ib); s.insetB = ib; x1SyncInsetB(s);
    s.R.innerHTML = '';
    var gh = el('div', 'pgraphs'); s.R.appendChild(gh);
    var ab = el('div', 'gbox apbox'); ab.appendChild(el('div', 'ghead', '<span class="gt">測定のようす</span><span class="aphint">（検出器をドラッグすると θ が変わる）</span>')); s.apCv = el('canvas', 'gcv apcv'); ab.appendChild(s.apCv); gh.appendChild(ab);
    /* 検出器をドラッグして θ を変える（入射 X 線の向きから 2θ の向きにある。2026-11-05 千葉さん） */
    var apDrag = false, apPos = function (ev) { var r = s.apCv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    var apNear = function (p) { var G = s.apG; return G && Math.hypot(p[0] - G.dx - 10, p[1] - G.dy) < 30; };
    var apSet = function (p) { var G = s.apG; if (!G) return; var a2 = Math.atan2(G.cy - p[1], p[0] - G.cx); if (a2 < 0) a2 = a2 < -Math.PI / 2 ? Math.PI : 0; s.scan = false; s.v.th = Math.round(clamp(a2 / 2 * 180 / Math.PI, 3, 87) * 10) / 10; s.changed('th'); };
    s.apCv.addEventListener('pointerdown', function (ev) { var p = apPos(ev); if (!apNear(p)) return; apDrag = true; s.apCv.setPointerCapture(ev.pointerId); ev.preventDefault(); });
    s.apCv.addEventListener('pointermove', function (ev) { var p = apPos(ev); if (apDrag) { apSet(p); ev.preventDefault(); } s.apCv.style.cursor = apDrag ? 'grabbing' : (apNear(p) ? 'grab' : 'default'); });
    var apUp = function () { apDrag = false; }; s.apCv.addEventListener('pointerup', apUp); s.apCv.addEventListener('pointercancel', apUp);
    /* 図の上のマウス：道のりの差の近くで虫めがね */
    var mpos = function (ev) { var r = s.cv.getBoundingClientRect(); s.mouse = { x: ev.clientX - r.left, y: ev.clientY - r.top }; if (!s.playing) s.draw(); };
    s.cv.addEventListener('pointermove', mpos); s.cv.addEventListener('pointerdown', mpos);
    s.cv.addEventListener('pointerleave', function () { s.mouse = null; if (!s.playing) s.draw(); });
    s.plot = x1MakePlot(s, gh); s.plots = [s.plot];
    var hd = s.plot.box.querySelector('.ghead'); hd.appendChild(s.extra.bragg); s.extra.bragg.classList.add('ghbtn');   /* 「ブラッグの条件の角を表示」はグラフの右上（2026-11-04 千葉さん） */
    s.plot.leg.innerHTML = '<span><i style="border-top:3px solid #e07b18"></i>調べた角の強さ（θ を動かした所・走査した所を記録）</span><span><i style="width:9px;height:9px;border-radius:50%;background:#14171c"></i>いまの角</span>';
    s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
  },
  onDefaults: function (s) { xChk(s, s.extra.bragg, false); },
  onChanged: function (s, k) { if (k === 'lam' || k === 'd') s.rec = null; return 'keepT'; },
  beforeStep: function (s, t0, t1) {
    var dt = t1 - t0; s.P.time += dt;
    if (s.scan) {                                       /* 走査：通りすぎた 0.1° ごとの角も、すべて記録する */
      var th0 = s.v.th; s.v.th = Math.min(87, th0 + X1_SCAN * dt);
      if (!s.rec) s.rec = new Float32Array(901).fill(NaN);
      for (var i = Math.ceil(th0 * 10); i <= Math.floor(s.v.th * 10); i++) s.rec[i] = x1I(i / 10, s.v.lam, s.v.d);
      if (s.v.th >= 87) s.scan = false;
    }
    var now = performance.now(); if (!s._rT || now - s._rT > 120) { s._rT = now; s.plot.render(); if (s.scan || !s._rr || now - s._rr > 400) { s._rr = now; s.renderRight(); } }
  },
  tEnd: function () { return 1e9; },
  draw: function (s, ctx, W, H) { drawX1(s, ctx, W, H); },
  msg: function (s) {
    var r = x1Ratio(s), n = Math.round(r);
    if (Math.abs(r - n) < 0.03 && n >= 1) return '$2d\\sin\\theta = ' + n + '\\lambda$：隣りあう面で反射した X 線の道のりの差が波長の整数倍。すべての面からの X 線が<b>同位相</b>になり、強めあう（ブラッグの条件）。';
    return '$2d\\sin\\theta$ が波長の整数倍からずれている：面ごとに位相が少しずつずれて、重ね合わせると打ち消しあう。';
  },
  right: function (s, R) {
    var r = x1Ratio(s), n = Math.round(r), ok = Math.abs(r - n) < 0.03 && n >= 1, th = s.v.th, d = s.v.d, lam = s.v.lam;
    var v = '<p class="eqr"><span class="eql">道のりの差</span>$2d\\sin\\theta = 2\\times' + d.toFixed(2) + '\\times10^{-10}\\times\\sin' + th.toFixed(1) + '^\\circ$ $= ' + (2 * d * Math.sin(xDeg(th))).toFixed(2) + '\\times10^{-10}$ m</p>' +
      '<p class="eqr' + (ok ? ' hl' : '') + '"><span class="eql">波長の何倍か</span>$\\dfrac{2d\\sin\\theta}{\\lambda} = ' + r.toFixed(2) + '$' + (ok ? '（整数 $n = ' + n + '$）' : '') + '</p>' +
      '<p class="eqr"><span class="eql">反射 X 線の強さ（4 枚の面の重ね合わせ）</span>' + Math.round(x1I(th, lam, d) * 100) + ' %</p>';
    var pt = '<div class="ptbox"><span class="ptag">Point</span><p class="pt' + (ok ? ' on' : '') + '">$2d\\sin\\theta = n\\lambda$（$n = 1, 2, 3, \\cdots$）のとき強めあう（<b>ブラッグの条件</b>）。' + (ok ? '<em>いまはこちら</em>' : '') + '</p></div>';
    var note = '<p class="qnote">$d$ がわかっている結晶を使えば X 線の波長 $\\lambda$ が、$\\lambda$ がわかっている X 線を使えば結晶面の間隔 $d$ が求められる。<br>図では 4 枚の面だけを描いている。実際の結晶では面がとても多いので、強めあう角はもっとするどく決まる。<br>※ $\\theta$ は結晶面と X 線のなす角で、反射の法則の入射角 $i$（面の法線となす角）とは異なる（$i = 90^\\circ - \\theta$）。</p>';
    xRight(s, R, v, pt, note);
    peRenderPlots(s); peAlignTop(s);
  }
};
function x1StartScan(s) {
  s.v.th = 3; s.rec = null; s.scan = true;
  if (!s.playing) s.togglePlay();
  s.changed('th');
}
function x1SyncInsetB(s) {
  var b = s.insetB; if (!b) return;
  b.innerHTML = (s.insetOpen ? '▼' : '▶') + ' 検出器での合成波<small>（クリックして' + (s.insetOpen ? '閉じる' : '開く') + '）</small>';
  b.setAttribute('aria-expanded', s.insetOpen ? 'true' : 'false');
}
