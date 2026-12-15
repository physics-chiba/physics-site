/* =========================================================================
   52_wheatstone.js … モード① ホイートストンブリッジ（①-1 しくみ・①-2 未知の抵抗を求めよう）
   ・回路（教科書の形）：a（左・電池の＋）、b（右）、c（上）、d（下）
       R₁：a–c（既知）、R₃：c–b（可変抵抗＝すべり抵抗器）、R₂：a–d（既知）、Rₓ：d–b（未知）、検流計 G：d–c
   ・つり合い：R₁/R₂ = R₃/Rₓ（検流計の電流 0）→ Rₓ = R₂R₃/R₁
   ・解き方はメートルブリッジと同じ節点電位法（検流計の内部抵抗も入れて解く）。
     ほかの描画（回路図・立体図）と共通に使えるよう、結果はメートルブリッジと同じ名前で返す：
       節点 A=a、B=b、D=c、P=d。電流 I.R＝R₁（a→c）、I.X＝R₃（c→b）、I.AP＝R₂（a→d）、I.PB＝Rₓ（d→b）、I.G＝d→c（正）
   ・すべり抵抗器：左はしに端子が 2 つ（コイルの左はし・つまみのレール）。右はしの端子は使わない。
     つまみが左（端子の側）ほど抵抗が小さく、右へすべらせると大きい
   ========================================================================= */
'use strict';
var WB = { R3MAX: 50, R3MIN: 0.5, SNAP: 0.5 };
var WB_DEF = { V: 3.0, R1: 10, R2: 20, Rx: 30, R3: 5 };   /* つり合いは R₃ ＝ R₁Rₓ/R₂ ＝ 15 Ω */

function wbSolve(o) {
  var V = o.V, Rg = o.Rg || MB.RG, R1 = o.R1, R2 = o.R2, R3 = Math.max(WB.R3MIN, o.R3), Rx = o.Rx;
  var el = [
    { k: 'R', a: 'A', b: 'D', r: R1 }, { k: 'X', a: 'D', b: 'B', r: R3 },
    { k: 'AP', a: 'A', b: 'P', r: R2 }, { k: 'PB', a: 'P', b: 'B', r: Rx }, { k: 'G', a: 'P', b: 'D', r: Rg }
  ];
  var known = { A: V, B: 0 }, idx = { P: 0, D: 1 }, G = [[0, 0], [0, 0]], b = [0, 0];
  el.forEach(function (e) {
    var g = 1 / e.r;
    [[e.a, e.b], [e.b, e.a]].forEach(function (q) {
      var n = q[0], m = q[1]; if (!(n in idx)) return;
      G[idx[n]][idx[n]] += g; if (m in idx) G[idx[n]][idx[m]] -= g; else b[idx[n]] += g * known[m];
    });
  });
  var x = mbLinSolve(G, b), v = { A: V, B: 0, P: x[0], D: x[1] }, I = {}, U = {};
  el.forEach(function (e) { U[e.k] = v[e.a] - v[e.b]; I[e.k] = U[e.k] / e.r; });
  return { V: V, Rg: Rg, L: 50, v: v, I: I, U: U, Itot: I.R + I.AP, wb: { R1: R1, R2: R2, R3: R3, Rx: Rx } };
}
function wbBalR3(st) { return st.R1 * st.Rx / st.R2; }                       /* つり合いの R₃ */
function wbNearBal(st) { return Math.abs(st.R3 - wbBalR3(st)) < 0.05 || Math.abs(st.s.I.G) < 5e-6; }
/* ±1 mA の目盛り（st.fs が小さい）のときは、吸いつきを 0.05 Ω にせまくして 0.01 Ω 刻み（針が 0 に近づくようすが見える） */
function wbSnap(st, R) { var b = wbBalR3(st), sn = st.fs < 0.01 ? 0.05 : WB.SNAP; return (b >= WB.R3MIN && b <= WB.R3MAX && Math.abs(R - b) < sn) ? b : null; }
function wbDragR3(st, R) { var y = wbSnap(st, R), q = st.fs < 0.01 ? 100 : 10; return y !== null ? y : +clamp(Math.round(R * q) / q, WB.R3MIN, WB.R3MAX).toFixed(2); }

/* 状態のことば */
function wbStatus(st, hide) {
  var s = st.s, I = s.I.G, b = wbBalR3(st), pv = function (gt) { return hide ? '' : '（' + fmt(s.v.P, 2) + ' V ' + (gt ? '＞' : '＜') + ' ' + fmt(s.v.D, 2) + ' V）'; };
  var out = (b < WB.R3MIN || b > WB.R3MAX) ? '<br>※ いまの $R_1$・$R_2$ では、可変抵抗の範囲（' + WB.R3MIN + '〜' + WB.R3MAX + ' Ω）で 0 A にできない。$R_1$ か $R_2$ を変えよう。' : '';
  if (Math.abs(I) < 5e-6) return { cls: 'ok', html: mathify('<b>検流計に電流が流れない（針は 0）。</b>点 c と点 d が同じ電位（同じ高さ）になっている。これが<b>つり合いの状態</b>。') };
  if (wbNearBal(st)) return { cls: 'ok', html: mathify('<b>ほぼ 0 A</b>（検流計 ' + fmtIg(I) + '）。可変抵抗の目盛り 0.1 Ω では、これ以上は合わせられない。ここがつり合いの状態。') };
  if (I > 0) return { cls: '', html: mathify('検流計の針は<b>右</b>にふれる（電流は <b>d → c</b>）。点 d のほうが点 c より電位が高い' + pv(true) + '。可変抵抗のつまみを<b>右</b>へ（$R_3$ を大きく）すると、c の電位が上がる。' + out) };
  return { cls: '', html: mathify('検流計の針は<b>左</b>にふれる（電流は <b>c → d</b>）。点 c のほうが点 d より電位が高い' + pv(false) + '。可変抵抗のつまみを<b>左</b>へ（$R_3$ を小さく）すると、c の電位が下がる。' + out) };
}
/* 回路図の右：つり合いの式（0 A のときだけ） */
function wbFormula(box, st, hideX) {
  if (!wbNearBal(st)) { box.hidden = true; return; }
  box.hidden = false;
  var s = st.s.wb, R3 = fmt(s.R3, 1);
  var h = '<p class="fh">0 A になった！ つり合いの式</p><div class="fe">$\\dfrac{R_1}{R_2}=\\dfrac{R_3}{R_x}$</div>';
  if (hideX) h += '<p>$R_1$ ＝ ' + s.R1 + ' Ω、$R_2$ ＝ ' + s.R2 + ' Ω、$R_3$ ＝ ' + R3 + ' Ω を入れると</p><div class="fe">$\\dfrac{' + s.R1 + '}{' + s.R2 + '}=\\dfrac{' + R3 + '}{R_x}$</div><p>が成り立つ。ここから $R_x$ を求めよう。</p>';
  else h += '<div class="fe">$\\dfrac{R_1}{R_2}=\\dfrac{' + s.R1 + '}{' + s.R2 + '}\\fallingdotseq ' + fmt(s.R1 / s.R2, 3) + '$</div><div class="fe">$\\dfrac{R_3}{R_x}=\\dfrac{' + R3 + '}{' + s.Rx + '}\\fallingdotseq ' + fmt(s.R3 / s.Rx, 3) + '$</div><p class="ok">両辺が等しく、式が成り立っている。</p>';
  box.innerHTML = mathify(h);
}

/* ---------------- 実験装置の図（仮の座標 1000×610） ---------------- */
var WBA = { VH: 610, OFF: 0, RX: 640, RY: 12, RS: 0.55 };   /* すべり抵抗器の画像を (RX, RY) に RS 倍で置く。OFF：上に検流計の拡大を置くぶん、図を下げる量 */
var RH_XR = 455;                                          /* つまみが動ける右はし（画像の x。右の白い出っぱりの手前まで） */
function wbKnobCX(R3) { return RH_IMG.XL + (R3 / WB.R3MAX) * (RH_XR - RH_IMG.XL); }        /* つまみの中心（画像の x） */
function wbKnobV(R3) {                                     /* つまみの中心（図の座標） */
  var cx = wbKnobCX(R3), dx = cx - RH_IMG.KC[0];
  return [WBA.RX + cx * WBA.RS, WBA.RY + (RH_IMG.KC[1] + RH_IMG.SLOPE * dx) * WBA.RS];
}
function wbR3FromX(vx) { var cx = (vx - WBA.RX) / WBA.RS; return (cx - RH_IMG.XL) / (RH_XR - RH_IMG.XL) * WB.R3MAX; }
function drawWBApparatus(cv, o) {
  var nar = (cv.clientWidth || 600) < 560;
  WBA.OFF = nar ? 370 : 200;   /* せまい画面：検流計の拡大と「これをドラッグ」の吹き出しのぶん */
  var f = fitCanvas(cv, (WBA.VH + WBA.OFF) / 1000, 190, 900), c = f.c, k = f.W / 1000, s = o.s, w = s.wb;
  var fz = function (px) { return Math.max(nar ? 9.5 : 10.5, px * k) / k; };
  var F = function (px, wt) { c.font = (wt || '') + ' ' + fz(px) + 'px ' + FONT; };
  var Fm = function (px) { c.font = 'italic ' + fz(px) + 'px ' + MATHF; };
  c.clearRect(0, 0, f.W, f.H);
  c.save(); c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
  var GN = { from: 'c', to: 'd' };                       /* 検流計：右にふれる＝電流は d → c */
  if (nar) galvZoom(c, s, o.fs || 0.05, 110, 6, 890, 262, F, GN); else galvZoom(c, s, o.fs || 0.05, 290, 6, 700, 190, F, GN);   /* 検流計の真上に拡大 */
  c.translate(0, WBA.OFF);
  var curve = function (pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) { var p = pts[i]; if (p.length === 6) c.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); else if (p.length === 4) c.quadraticCurveTo(p[0], p[1], p[2], p[3]); else c.lineTo(p[0], p[1]); } };
  var lead = function (pts, col) { c.strokeStyle = 'rgba(20,23,28,.14)'; c.lineWidth = 5.5; curve(pts); c.stroke(); c.strokeStyle = col || '#2b3038'; c.lineWidth = 2.8; curve(pts); c.stroke(); };
  var tag = function (t, x, y) { Fm(22); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#14171c'; c.fillText(t, x, y); };
  var screw = function (p) { c.fillStyle = '#e9c88f'; c.beginPath(); c.arc(p[0], p[1], 3.2, 0, 7); c.fill(); c.strokeStyle = '#6b5a45'; c.lineWidth = 1; c.stroke(); };
  var post = function (p, h) {
    c.fillStyle = '#6b5a45'; c.beginPath(); c.ellipse(p[0], p[1] + h, 8, 4.5, 0, 0, 7); c.fill();
    var g = c.createLinearGradient(p[0] - 6, 0, p[0] + 6, 0); g.addColorStop(0, '#a77c3e'); g.addColorStop(.5, '#e9c88f'); g.addColorStop(1, '#a77c3e');
    c.fillStyle = g; c.fillRect(p[0] - 6, p[1], 12, h); c.fillStyle = '#c9a26a'; c.beginPath(); c.ellipse(p[0], p[1], 6, 3, 0, 0, 7); c.fill();
  };
  var block = function (p, name) {                       /* 導線をまとめてつなぐ端子台（a・b・d） */
    c.save(); c.shadowColor = 'rgba(20,23,28,.18)'; c.shadowBlur = 6; c.shadowOffsetY = 2;
    c.fillStyle = '#3a414c'; rrect(c, p[0] - 18, p[1] + 6, 36, 18, 5); c.fill(); c.restore();
    post([p[0], p[1] - 12], 20); tag(name, p[0] - 30, p[1] - 6);
  };
  var gL = [462, 46], gR = [538, 46], rL = [94, 104], rR = [206, 104];
  var pa = [60, 372], pd = [500, 372], pb = [930, 372];                   /* 端子台 a・d・b（頭は y−12） */
  var ta = [pa[0], pa[1] - 12], td = [pd[0], pd[1] - 12], tb = [pb[0], pb[1] - 12];
  var A1 = [WBA.RX + RH_IMG.T1[0] * WBA.RS, WBA.RY + RH_IMG.T1[1] * WBA.RS];   /* すべり抵抗器：左はしの外側の端子（つまみのレールにつながる） */
  var A2 = [WBA.RX + RH_IMG.T2[0] * WBA.RS, WBA.RY + RH_IMG.T2[1] * WBA.RS];   /* 左はしの内側の端子（コイルの左はし） */
  var bx0 = 330, bw = 250, bcy = 522, earL = [bx0 + 34.4 * bw / 720, bcy + 1], earR = [bx0 + 686.6 * bw / 720, bcy + 1];

  /* ---- 抵抗箱 R₁ ---- */
  (function () {
    var cx = 150, cy = 118, rx = 84, ry = 26, h = 44;
    c.save(); c.shadowColor = 'rgba(20,23,28,.18)'; c.shadowBlur = 12; c.shadowOffsetY = 4;
    var g = c.createLinearGradient(cx - rx, 0, cx + rx, 0); g.addColorStop(0, '#d9dde2'); g.addColorStop(.5, '#f6f7f8'); g.addColorStop(1, '#c4cad1');
    c.fillStyle = g; c.beginPath(); c.moveTo(cx - rx, cy); c.lineTo(cx - rx, cy + h); c.ellipse(cx, cy + h, rx, ry, 0, Math.PI, 0, true); c.lineTo(cx + rx, cy); c.closePath(); c.fill(); c.restore();
    c.strokeStyle = '#4a4f57'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(cx - rx, cy); c.lineTo(cx - rx, cy + h); c.ellipse(cx, cy + h, rx, ry, 0, Math.PI, 0, true); c.lineTo(cx + rx, cy); c.stroke();
    c.fillStyle = '#fbfaf7'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill(); c.stroke();
    [[-46, -4], [-18, -12], [14, -12], [44, -4], [-28, 10], [4, 12], [34, 10]].forEach(function (q) {
      c.fillStyle = '#3a414c'; c.beginPath(); c.ellipse(cx + q[0], cy + q[1], 6, 4, 0, 0, 7); c.fill(); c.fillStyle = '#9aa1ab'; c.beginPath(); c.ellipse(cx + q[0], cy + q[1] - 1.5, 4, 2.4, 0, 0, 7); c.fill(); });
    c.textAlign = 'center'; c.textBaseline = 'top';
    if (nar) { F(15, '700'); c.fillStyle = '#9c4e06'; c.fillText('R₁ ' + fmt(w.R1, 0) + ' Ω', cx, cy + h + ry + 8); }
    else { F(14, '700'); c.fillStyle = '#14171c'; c.fillText('既知の抵抗', cx - 16, cy + h + ry + 6); symText(c, cx + 44, cy + h + ry + 22, 'R', '1', '#14171c', fz(17), 'left');
      F(14, '700'); c.fillStyle = '#9c4e06'; c.fillText(fmt(w.R1, 0) + ' Ω', cx, cy + h + ry + 26); }
  })();

  /* ---- 板にのった抵抗（R₂・Rₓ）。x0 から 164 の幅、たんしは x0+28・x0+138 ---- */
  var plate = function (x0, y0, base, sub, val) {
    var x1 = x0 + 164, d = 16, pL = [x0 + 28, y0 - 10], pR = [x0 + 138, y0 - 10];
    c.save(); c.shadowColor = 'rgba(20,23,28,.18)'; c.shadowBlur = 10; c.shadowOffsetY = 4;
    c.fillStyle = '#e8d6b4'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1 + d, y0 - 22); c.lineTo(x0 + d, y0 - 22); c.closePath(); c.fill(); c.restore();
    c.fillStyle = '#cdb489'; c.fillRect(x0, y0, x1 - x0, 9);
    c.strokeStyle = 'rgba(110,78,36,.55)'; c.lineWidth = 1.2; c.strokeRect(x0, y0, x1 - x0, 9);
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + d, y0 - 22); c.lineTo(x1 + d, y0 - 22); c.lineTo(x1, y0); c.stroke();
    c.fillStyle = '#fff'; rrect(c, x0 + 58, y0 - 22, 50, 14, 4); c.fill(); c.strokeStyle = '#e07b18'; c.lineWidth = 2; rrect(c, x0 + 58, y0 - 22, 50, 14, 4); c.stroke();
    c.strokeStyle = '#4a4f57'; c.lineWidth = 2; c.beginPath(); c.moveTo(pL[0], pL[1] - 5); c.lineTo(x0 + 58, y0 - 15); c.moveTo(x0 + 108, y0 - 15); c.lineTo(pR[0], pR[1] - 5); c.stroke();
    [pL, pR].forEach(function (p) { c.fillStyle = '#6b5a45'; c.beginPath(); c.ellipse(p[0], p[1] - 4, 7, 4.5, 0, 0, 7); c.fill(); c.fillStyle = '#c9a26a'; rrect(c, p[0] - 5, p[1] - 18, 10, 13, 3); c.fill(); });
    c.textAlign = 'center'; c.textBaseline = 'top';
    if (nar) { F(15, '700'); c.fillStyle = '#9c4e06'; c.fillText(base + sub + ' ' + val, x0 + 82, y0 + 18); }
    else { F(14, '700'); c.fillStyle = '#14171c'; c.fillText(sub === '₂' ? '既知の抵抗' : '未知の抵抗', x0 + 70, y0 + 16); symText(c, x0 + 122, y0 + 32, 'R', sub === '₂' ? '2' : 'x', '#14171c', fz(17), 'left');
      F(14, '700'); c.fillStyle = '#9c4e06'; c.fillText(val, x0 + 82, y0 + 36); }
    return [[pL[0], pL[1] - 18], [pR[0], pR[1] - 18]];
  };
  var p2 = plate(150, 368, 'R', '₂', fmt(w.R2, 0) + ' Ω');
  var px = plate(640, 368, 'R', 'ₓ', o.hideX ? '？ Ω' : fmt(w.Rx, 0) + ' Ω');

  /* ---- すべり抵抗器 R₃（千葉さんの画像。つまみだけ動かす） ---- */
  (function () {
    var X = WBA.RX, Y = WBA.RY, S = WBA.RS, IW = RH_IMG.W * S, IH = RH_IMG.H * S;
    if (RH_BASE.complete && RH_BASE.naturalWidth) c.drawImage(RH_BASE, X, Y, IW, IH);
    var dx = wbKnobCX(w.R3) - RH_IMG.KC[0], dy = RH_IMG.SLOPE * dx;
    if (RH_KNOB.complete && RH_KNOB.naturalWidth) c.drawImage(RH_KNOB, X + (RH_IMG.KX + dx) * S, Y + (RH_IMG.KY + dy) * S, RH_IMG.KW * S, RH_IMG.KH * S);
    var cx = X + IW / 2;
    c.textAlign = 'center'; c.textBaseline = 'top';
    if (nar) { F(15, '700'); c.fillStyle = '#9c4e06'; c.fillText('R₃ ' + fmt(w.R3, 1) + ' Ω', cx, Y + IH + 4); }
    else { F(14, '700'); c.fillStyle = '#14171c'; c.fillText('可変抵抗（すべり抵抗器）', cx - 14, Y + IH + 4); symText(c, cx + 100, Y + IH + 20, 'R', '3', '#14171c', fz(17), 'left');
      F(14, '700'); c.fillStyle = '#9c4e06'; c.fillText(fmt(w.R3, 1) + ' Ω', cx, Y + IH + 24); }
    if (!nar) { F(11.5); c.fillStyle = '#69717d'; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText('つまみが左ほど小さく、右ほど大きい', cx + 22, Y + IH + 44); }
  })();

  /* ---- 端子台・導線 ---- */
  block(pa, 'a'); block(pd, 'd'); block(pb, 'b');
  post(rL, 18); post(rR, 18);
  lead([ta, [30, 300, 10, 450, earL[0] - 30, earL[1]], [earL[0] - 10, earL[1], earL[0], earL[1]]], '#c0392b');   /* a → 電池の＋ */
  lead([tb, [990, 440, 760, 420, earR[0] + 40, earR[1]], [earR[0] + 10, earR[1], earR[0], earR[1]]]);                  /* b → 電池の− */
  lead([rL, [20, 120, 40, 280, ta[0], ta[1]]]);                                  /* R₁ の左 → a */
  lead([p2[0], [140, 320, 90, 330, ta[0], ta[1]]]);                              /* R₂ の左 → a */
  lead([p2[1], [360, 300, 430, 300, td[0], td[1]]]);                             /* R₂ の右 → d */
  lead([px[0], [600, 300, 560, 300, td[0], td[1]]]);                             /* Rₓ の左 → d */
  lead([px[1], [850, 300, 900, 300, tb[0], tb[1]]]);                             /* Rₓ の右 → b */
  lead([rR, [300, 70, 380, 20, gL[0], gL[1]]]);                                  /* R₁ の右 → c（検流計の左のたんし） */
  lead([A1, [600, 150, 520, 10, gL[0], gL[1]]]);                                 /* すべり抵抗器（左はしの外側の端子）→ c */
  lead([A2, [655, 220, 645, 336, 760, 336], [860, 336, tb[0] - 6, tb[1] - 40, tb[0], tb[1]]]);   /* すべり抵抗器（左はしの手前の端子）→ b */
  [rL, rR, p2[0], p2[1], px[0], px[1], ta, td, tb].forEach(screw);

  /* ---- 検流計 G ---- */
  (function () {
    var x0 = 432, x1 = 568, y0 = 58, y1 = 206, d = 12, cx = 500;
    c.save(); c.shadowColor = 'rgba(20,23,28,.22)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
    var gb = c.createLinearGradient(x0, 0, x1, 0); gb.addColorStop(0, '#c9d9ec'); gb.addColorStop(.5, '#e4eef8'); gb.addColorStop(1, '#b7cbe2');
    c.fillStyle = gb; rrect(c, x0, y0, x1 - x0, y1 - y0, 10); c.fill(); c.restore();
    c.strokeStyle = '#1663b5'; c.lineWidth = 2; rrect(c, x0, y0, x1 - x0, y1 - y0, 10); c.stroke();
    c.fillStyle = '#9fb8d6'; c.beginPath(); c.moveTo(x0 + 6, y0); c.lineTo(x0 + 6 + d, y0 - 10); c.lineTo(x1 - 6 + d, y0 - 10); c.lineTo(x1 - 6, y0); c.closePath(); c.fill();
    [gL, gR].forEach(function (p) { c.fillStyle = '#9aa1ab'; rrect(c, p[0] - 6, p[1] - 4, 12, 14, 3); c.fill(); c.fillStyle = '#6b737e'; c.beginPath(); c.ellipse(p[0], p[1] - 4, 6, 3, 0, 0, 7); c.fill(); });
    c.fillStyle = '#fbfaf7'; rrect(c, x0 + 10, y0 + 10, x1 - x0 - 20, 96, 8); c.fill();
    var pcx = cx, pcy = y0 + 98, R = 68, Aa = 50 * Math.PI / 180;
    c.strokeStyle = '#14171c'; c.fillStyle = '#14171c';
    for (var j = -10; j <= 10; j++) { var a = -Math.PI / 2 + Aa * j / 10, big = j % 5 === 0, r0 = R - (big ? 12 : 7); c.lineWidth = big ? 1.6 : 1; c.beginPath(); c.moveTo(pcx + Math.cos(a) * r0, pcy + Math.sin(a) * r0); c.lineTo(pcx + Math.cos(a) * R, pcy + Math.sin(a) * R); c.stroke(); }
    F(11, '800'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('0', pcx, pcy - R + 20);
    c.font = 'italic bold ' + fz(16) + 'px ' + MATHF; c.fillStyle = '#1663b5'; c.fillText('G', pcx, pcy - 26);
    var I = s.I.G, fs = o.fs || 0.05, an = -Math.PI / 2 + Aa * clamp(I / fs, -1.08, 1.08);
    c.strokeStyle = '#c0392b'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(pcx, pcy); c.lineTo(pcx + Math.cos(an) * (R - 4), pcy + Math.sin(an) * (R - 4)); c.stroke();
    c.fillStyle = '#2b3038'; c.beginPath(); c.arc(pcx, pcy, 5, 0, 7); c.fill();
    if (!nar) { F(14, '700'); c.fillStyle = '#14171c'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('検流計', x0 - 12, y0 + 72); }
    tag('c', gL[0] - 22, gL[1] - 10);
  })();
  /* d → 検流計の右のたんし（検流計の前を通る） */
  lead([td, [520, 300, 600, 60, gR[0], gR[1]]]);
  screw(gR); screw(gL);

  /* ---- 電池（画像） ---- */
  (function () {
    var h = bw * 187 / 720, y0 = bcy - h / 2, sc = bw / 720;
    if (BAT_IMG.complete && BAT_IMG.naturalWidth) c.drawImage(BAT_IMG, bx0, y0, bw, h);
    F(14, '800'); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(fmt(s.V, 1) + ' V', bx0 + 368 * sc, y0 + 93 * sc);
    F(13, '700'); c.fillStyle = '#14171c'; c.textBaseline = 'top'; c.fillText('電池', bx0 + bw / 2, y0 + h + 4);
  })();
  c.restore();
}
/* すべり抵抗器のつまみのドラッグ。onR(R3) を呼ぶ */
function bindWBDrag(cv, getR, onR, getGain) {   /* getGain は bindApparatusDrag と同じ */
  var drag = false, lx = 0, v = 0;
  var gain = function () { return getGain ? getGain() : 1; };
  var toV = function (ev) { var r = cv.getBoundingClientRect(), k = r.width / 1000; return { x: (ev.clientX - r.left) / k, y: (ev.clientY - r.top) / k - WBA.OFF }; };
  var near = function (p) { var q = wbKnobV(getR()); return Math.abs(p.x - q[0]) < 40 && p.y > q[1] - 40 && p.y < q[1] + 16; };
  var onRail = function (p) { var a = wbKnobV(0), b = wbKnobV(WB.R3MAX); if (p.x < a[0] - 10 || p.x > b[0] + 10) return false; var t = (p.x - a[0]) / (b[0] - a[0]), yr = a[1] + (b[1] - a[1]) * t; return Math.abs(p.y - yr) < 22; };
  cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', function (ev) {
    var p = toV(ev);
    if (!near(p) && !onRail(p)) return;
    drag = true; lx = p.x; v = getR();
    if (!near(p) && gain() === 1) { v = wbR3FromX(p.x); onR(v); }
    cv.setPointerCapture && cv.setPointerCapture(ev.pointerId); cv.style.cursor = 'grabbing'; ev.preventDefault();
  });
  cv.addEventListener('pointermove', function (ev) {
    var p = toV(ev);
    if (drag) { v = clamp(v + (wbR3FromX(p.x) - wbR3FromX(lx)) * gain(), WB.R3MIN, WB.R3MAX); lx = p.x; onR(v); return; }
    cv.style.cursor = near(p) ? 'grab' : onRail(p) ? 'pointer' : 'default';
  });
  var end = function () { drag = false; cv.style.cursor = 'default'; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
}

/* ---------------- 2 つの道すじに沿った電位（a → c → b と a → d → b） ---------------- */
function drawWBplot(cv, o) {
  var f = fitCanvas(cv, 0.8, 170, 300), c = f.c, s = o.s;
  c.clearRect(0, 0, f.W, f.H);
  var P = plotFrame(c, f.W, f.H, { xa: -0.1, xb: 2.1, ya: 0, yb: s.V * 1.08, xt: 1, padL: 36, padR: 10, xtl: function (x) { return ['a', 'c・d', 'b'][Math.round(x)] || ''; }, xlab: '', ylab: '電位〔V〕' });
  var line = function (vm, col, dash) {
    c.save(); if (dash) c.setLineDash([7, 5]); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(P.X(0), P.Y(s.V)); c.lineTo(P.X(1), P.Y(vm)); c.lineTo(P.X(2), P.Y(0)); c.stroke(); c.restore();
  };
  line(s.v.D, '#e07b18', false); line(s.v.P, '#1663b5', true);
  var yc = P.Y(s.v.D), yd = P.Y(s.v.P), x1 = P.X(1);
  if (Math.abs(yc - yd) > 6) {
    c.strokeStyle = '#14171c'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x1, yc); c.lineTo(x1, yd); c.stroke();
    c.fillStyle = '#14171c'; var dn = yd > yc ? 1 : -1; arrowHead(c, x1, yd - dn * 5, 0, dn, 4.5); arrowHead(c, x1, yc + dn * 5, 0, -dn, 4.5);
    c.font = '11.5px ' + FONT; c.textAlign = 'left'; c.textBaseline = 'middle'; haloText(c, '電位差 ' + fmt(Math.abs(s.U.G), 3) + ' V', x1 + 8, (yc + yd) / 2, '#14171c');
  }
  var cUp = yc <= yd;                                     /* 上にある点の名前は上、下にある点の名前は下に書く */
  [[yc, '#e07b18', 'c ' + fmt(s.v.D, 2) + ' V', cUp ? -1 : 1], [yd, '#1663b5', 'd ' + fmt(s.v.P, 2) + ' V', cUp ? 1 : -1]].forEach(function (q) {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x1, q[0], 6, 0, 7); c.fill(); c.strokeStyle = q[1]; c.lineWidth = 2.4; c.stroke();
    c.font = 'bold 12px ' + FONT; c.textAlign = 'right'; c.textBaseline = q[3] < 0 ? 'bottom' : 'top'; haloText(c, q[2], x1 - 9, q[0] + q[3] * 8, q[1]);
  });
  c.font = 'bold 11px ' + FONT; c.textAlign = 'right'; c.textBaseline = 'top';
  haloText(c, '― a→c→b（R₁・R₃）', P.R - 4, P.T + 4, '#9c4e06'); haloText(c, '- - a→d→b（R₂・Rₓ）', P.R - 4, P.T + 20, '#1663b5');
}

/* ====================== ①-1 ホイートストンブリッジのしくみ ====================== */
var WB_HINT = '<span class="deschint">▶ 可変抵抗のつまみ（紺色）をドラッグ</span><button type="button" class="b tiny zerob">0 A のスライダー<br>位置にする</button>';
var WB_GO = '原理は <a href="#" class="golink" data-go="p2">③-2 つり合いの式の導き方</a> へ（メートルブリッジと同じ考え方）。';
function wbCommon(Lh, Rh, st, opt) {
  /* opt = { hideX, full }：full のとき ①-1（立体図・グラフ・表・内部抵抗） */
  var solve = function () { st.s = wbSolve(st); }; solve();
  bindGoLinks(Lh.parentNode);
  var zb = Lh.parentNode.querySelector('.zerob');
  if (zb) zb.addEventListener('click', function () { var b = wbBalR3(st); if (b >= WB.R3MIN && b <= WB.R3MAX) { st.R3 = b; hideTip(); changed(); } });
  var bApp = mkBox(Lh, '実験装置'); var cvA = mkCanvas(bApp);
  var msg = el('div', 'msgbox mbmsg'); Lh.appendChild(msg);
  var cb = opt.full ? circBox(Lh, '回路図　<small>導線の色＝電位の色</small>') : null;
  var ctr = el('div', 'ctrls mbctrls'); Rh.appendChild(ctr);
  var vb = el('div', 'varbox cols2 mbvars'); ctr.appendChild(vb);
  var sl = [];
  /* スライダーは回路の抵抗の並びと同じ：R₁ R₃ ／ R₂ Rₓ（①-2 は Rₓ のところを空ける） */
  sl.push(mkSlider(vb, { label: '既知の抵抗 $R_1$', min: 1, max: 50, step: 1, get: function () { return st.R1; }, set: function (x) { st.R1 = x; changed(); }, fmtv: function (x) { return x + ' Ω'; } }));
  sl.push(mkSlider(vb, { label: '可変抵抗 $R_3$', cls: 'lrow3', min: WB.R3MIN, max: WB.R3MAX, step: 0.1, num: true, unit: 'Ω', aria: '可変抵抗 R3', snap: function (x) { return wbSnap(st, x); }, get: function () { return st.R3; }, set: function (x) { st.R3 = x; hideTip(); changed(); } }));
  sl.push(mkSlider(vb, { label: '既知の抵抗 $R_2$', min: 1, max: 50, step: 1, get: function () { return st.R2; }, set: function (x) { st.R2 = x; changed(); }, fmtv: function (x) { return x + ' Ω'; } }));
  var segRg = null, seg = null;
  if (!opt.full) vb.appendChild(el('div', 'vrow cell blankcell'));
  if (opt.full) {
    sl.push(mkSlider(vb, { label: '未知の抵抗 $R_x$', min: 1, max: 100, step: 1, get: function () { return st.Rx; }, set: function (x) { st.Rx = x; changed(); }, fmtv: function (x) { return x + ' Ω'; } }));
    var rgc = el('div', 'vrow cell rgcell wide'); vb.appendChild(rgc);
    segRg = mkSeg(rgc, mathify('検流計の内部抵抗 $R_g$'), [[1, '1 Ω'], [10, '10 Ω'], [100, '100 Ω'], [1000, '1000 Ω']], function () { return st.Rg; }, function (v) { st.Rg = v; changed(); });
    var row = el('div', 'row1 mbrow'); ctr.appendChild(row);
    seg = mkSeg(row, '検流計の目盛り', [[0.05, '±50 mA'], [0.001, '±1 mA（細かく）']], function () { return st.fs; }, function (v) { st.fs = v; fineNote.hidden = v > 0.01; draw(); });
    var fineNote = el('p', 'finenote', '±1 mA のときは、針が目盛りの中に入ると、つまみがゆっくり動く（針を見ながら細かく合わせられる）。'); fineNote.hidden = true; ctr.appendChild(fineNote);
    var bDef = el('button', 'b tiny resetall', 'すべて最初の設定に戻す'); bDef.type = 'button'; row.appendChild(bDef);
    bDef.addEventListener('click', function () { for (var k in WB_DEF) st[k] = WB_DEF[k]; st.Rg = MB.RG; st.fs = 0.05; fineNote.hidden = true; seg.sync(); segRg.sync(); changed(); });
  }
  var R = { st: st, sl: sl, msg: msg, cb: cb, cvA: cvA, ctr: ctr, extra: [] };
  var play = null, bPlay = null, cv3 = null, cvV = null, tbl = null;
  if (opt.full) {
    var vbtn = el('span', 'viewbtns'), bTop = el('button', 'b tiny viewb on', '斜め上'), bSide = el('button', 'b tiny viewb', '真横');
    bTop.type = bSide.type = 'button'; vbtn.appendChild(bTop); vbtn.appendChild(bSide);
    var b3 = mkBox(Rh, '水流モデルの立体図', vbtn); b3.classList.add('box3d');
    var pbar = el('div', 'mbplay'); b3.appendChild(pbar);
    bPlay = el('button', 'b play', '▶ 水の流れを見る'); bPlay.type = 'button'; bPlay.id = 'bPlay'; pbar.appendChild(bPlay);
    pbar.appendChild(el('span', 'mbnote', '高さ＝電位、色＝電位の色、水の粒の速さ＝電流'));
    var hv = el('div', 'varbox mbvars hmvars'); b3.appendChild(hv);
    var slH = mkSlider(hv, { label: '縦の倍率（高さ＝電位の目盛り）', min: 0.5, max: 3, step: 0.1, get: function () { return st.hm; }, set: function (x) { st.hm = x; slH.sync(); requestDraw(draw3); }, fmtv: function (x) { return '× ' + fmt(x, 1); } });
    cv3 = mkCanvas(b3, 'cv3d');
    var pair = el('div', 'mbpair'); Rh.appendChild(pair);
    var bV = mkBox(pair, '2 つの道すじに沿った電位'); cvV = mkCanvas(bV);
    bV.appendChild(el('p', 'mbcap', mathify('上の道（a→c→b）と下の道（a→d→b）。c と d の高さがそろうと 0 A。')));
    var bT = mkBox(pair, '各部分の電圧と電流'); tbl = el('div', 'mbtbl'); bT.appendChild(tbl);
    var setView = function (top) { if (top) { st.view.az = D3.VIEW_TOP.az; st.view.tilt = D3.VIEW_TOP.tilt; } else st.view.tilt = 0.05; bTop.classList.toggle('on', top); bSide.classList.toggle('on', !top); draw3(); };
    bTop.addEventListener('click', function () { setView(true); }); bSide.addEventListener('click', function () { setView(false); });
    D3.bindDrag(cv3, st, function () { requestDraw(draw3); }, function () { bTop.classList.remove('on'); bSide.classList.remove('on'); });
    play = { playing: false, tick: function (dt) { D3.advance(st, dt); draw3(); } };
    PLAY.list.push(play);
    bPlay.addEventListener('click', function () { play.playing = !play.playing; syncPlay(); if (play.playing) playKick(); else draw3(); });
  }
  function syncPlay() { if (bPlay) { bPlay.textContent = play.playing ? '❚❚ 一時停止' : '▶ 水の流れを見る'; bPlay.classList.toggle('on', play.playing); } }
  /* はじめは「これをドラッグ」の吹き出し（つまみをさす） */
  var tip = el('div', 'dragtip downr', '<span>これをドラッグ</span>'); cvA.parentNode.appendChild(tip);
  function hideTip() { if (tip) { tip.remove(); tip = null; } }
  function placeTip() { if (!tip) return; var k = cvA.clientWidth / 1000, q = wbKnobV(st.R3); tip.className = 'dragtip ' + (cvA.clientWidth < 560 ? 'down' : 'downr'); tip.style.left = (q[0] * k) + 'px'; tip.style.top = ((q[1] - 30 + WBA.OFF) * k) + 'px'; }
  bindWBDrag(cvA, function () { return st.R3; }, function (r) {
    hideTip(); st.R3 = wbDragR3(st, r); changed();
    if (play && !play.playing) { play.playing = true; syncPlay(); playKick(); }     /* つまみを動かしたら、水の流れを見せはじめる */
   }, function () { return (st.fs < 0.01 && Math.abs(st.s.I.G) < st.fs * 1.05) ? 0.03 : 1; });   /* ±1 mA で針が目盛りの中にあるときだけゆっくり */
  function draw3() { if (cv3) D3.render(cv3, st); }
  function drawTbl() {
    if (!tbl) return;
    var s = st.s, w = s.wb, r = function (nm, Rv, U, I, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><th>' + mathify(nm) + '</th><td>' + Rv + '</td><td>' + fmtVal(U, 'V') + '</td><td>' + fmtVal(I, 'A') + '</td></tr>'; };
    tbl.innerHTML = '<table><thead><tr><th></th><th>抵抗</th><th>電圧</th><th>電流</th></tr></thead><tbody>' +
      r('$R_1$', fmtR(w.R1), s.U.R, s.I.R) + r('$R_3$', fmtR(w.R3), s.U.X, s.I.X) +
      r('$R_2$', fmtR(w.R2), s.U.AP, s.I.AP) + r('$R_x$', fmtR(w.Rx), s.U.PB, s.I.PB) +
      r('検流計', fmtR(s.Rg), s.U.G, s.I.G, Math.abs(s.I.G) < 5e-6 ? 'zero' : 'g') + '</tbody></table>' +
      '<p class="mbpot">c の電位 <b>' + fmt(s.v.D, 3) + ' V</b><br>d の電位 <b>' + fmt(s.v.P, 3) + ' V</b></p>' +
      '<p class="mbfoot">b を 0 V とする。電流は電源の＋から出る向きが正（検流計は d → c が正）。</p>';
  }
  function draw() {
    drawWBApparatus(cvA, { s: st.s, fs: st.fs, hideX: opt.hideX }); placeTip();
    var cbx = cb || R.cb;
    if (cbx) { drawCircuit2d(cbx.cv, { s: st.s, hideX: opt.hideX }); wbFormula(cbx.fm, st, opt.hideX); }
    draw3(); if (cvV) drawWBplot(cvV, { s: st.s }); drawTbl();
    var m = wbStatus(st, opt.hideX); msg.className = 'msgbox mbmsg ' + m.cls; msg.innerHTML = m.html;
  }
  function changed() { solve(); sl.forEach(function (q) { q.sync(); }); if (segRg) segRg.sync(); requestDraw(draw); }
  R.draw = draw; R.changed = changed; R.syncPlay = syncPlay;
  return R;
}
DEFS.w1 = {
  num: 1, title: 'ホイートストンブリッジのしくみ', short: 'しくみ',
  desc: '可変抵抗 $R_3$ のつまみを動かして、検流計の針が 0 を指すところを探そう。そのとき、点 c と点 d の電位（立体図の高さ）はどうなっているか。' + WB_GO + '<br>' + WB_HINT,
  build: function (Lh, Rh) {
    var st = { V: WB_DEF.V, R1: WB_DEF.R1, R2: WB_DEF.R2, R3: WB_DEF.R3, Rx: WB_DEF.Rx, Rg: MB.RG, fs: 0.05, hm: 1.6, view: { az: D3.VIEW_TOP.az, tilt: D3.VIEW_TOP.tilt }, phase: {} };
    var R = wbCommon(Lh, Rh, st, { full: true });
    R.syncPlay(); R.draw(); LIVE.push({ redraw: R.draw });
    DEFS.w1.st = st; DEFS.w1.changed = R.changed;
  }
};
/* ====================== ①-2 未知の抵抗を求めよう ====================== */
var WB_XLIST = [12, 16, 22, 30, 36, 44, 50, 64, 80];
DEFS.w2 = {
  num: 2, title: '未知の抵抗を求めよう', short: '未知の抵抗を求めよう',
  desc: '$R_x$ の値は隠してあります。可変抵抗 $R_3$ を調節して検流計の針を 0 にし、$\\dfrac{R_1}{R_2}=\\dfrac{R_3}{R_x}$ から $R_x$ を求めよう。' + WB_GO + '<br>' + WB_HINT,
  build: function (Lh, Rh) {
    var pick = function (not) { var c; do { c = WB_XLIST[Math.floor(Math.random() * WB_XLIST.length)]; } while (c === not); return c; };
    var st = { V: WB_DEF.V, R1: WB_DEF.R1, R2: WB_DEF.R2, R3: WB_DEF.R3, Rx: 30, Rg: MB.RG, fs: 0.05 };   /* はじめの Rx は計算しやすい 30 Ω（R₃ ＝ 15 Ω でつり合う） */
    var R = wbCommon(Lh, Rh, st, { hideX: true });
    var card = el('div', 'qcard mbq'); Rh.appendChild(card);
    card.innerHTML = mathify('<p class="qt">求め方</p>' +
      '<ol class="mbsteps"><li>可変抵抗のつまみを動かして、検流計の針が 0 を指すところを探す。</li>' +
      '<li>そのときの $R_3$ の値を読む。</li>' +
      '<li>つり合いの式 $\\dfrac{R_1}{R_2}=\\dfrac{R_3}{R_x}$ を $R_x$ について解き、数値を入れて計算する（整数の位まで合っていれば正解）。</li></ol>' +
      '<div class="mbans"><label>$R_x$ ＝ <span class="spin"><input type="number" class="numin ansin" step="any" min="0" inputmode="decimal" aria-label="Rx の値"><span class="spinb"><button type="button" class="sup" aria-label="1 大きく">▲</button><button type="button" class="sdn" aria-label="1 小さく">▼</button></span></span> Ω</label>' +
      '<button type="button" class="b chk">答え合わせ</button></div>' +
      '<div class="mbfb" aria-live="polite"></div>' +
      '<div class="mbbtns"><button type="button" class="b tiny newx">新しい Rₓ にする</button><button type="button" class="b tiny show">答えを見る</button></div>');
    R.cb = circBox(Rh, '回路図');
    var ans = card.querySelector('.ansin'), fb = card.querySelector('.mbfb');
    var stepAns = function (d) { var x = parseFloat(ans.value); x = isFinite(x) ? Math.round(x) + d : (d > 0 ? 1 : 0); ans.value = String(Math.max(0, Math.min(999, x))); };
    card.querySelector('.sup').addEventListener('click', function () { stepAns(1); });
    card.querySelector('.sdn').addEventListener('click', function () { stepAns(-1); });
    ans.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowUp') { ev.preventDefault(); stepAns(1); } else if (ev.key === 'ArrowDown') { ev.preventDefault(); stepAns(-1); } });
    card.querySelector('.chk').addEventListener('click', function () {
      var x = parseFloat(ans.value);
      if (!isFinite(x) || x <= 0) { fb.className = 'mbfb ng'; fb.innerHTML = mathify('$R_x$ の値を数字で入れよう。'); return; }
      if (Math.abs(x - st.Rx) < 1) { fb.className = 'mbfb ok'; fb.innerHTML = mathify('<b>正解！</b>　$R_x$ ＝ ' + st.Rx + ' Ω。'); }
      else { fb.className = 'mbfb ng'; fb.innerHTML = mathify('<b>ちがうようです。</b>' + (wbNearBal(st) ? '式の $R_1$・$R_2$・$R_3$ の位置を確かめよう。' : '検流計の針はまだ 0 になっていない。つまみをもう少し動かそう。')); }
    });
    card.querySelector('.newx').addEventListener('click', function () { st.Rx = pick(st.Rx); st.R3 = WB_DEF.R3; ans.value = ''; fb.className = 'mbfb'; fb.innerHTML = ''; R.changed(); });
    card.querySelector('.show').addEventListener('click', function () {
      var b = wbBalR3(st);
      fb.className = 'mbfb show'; fb.innerHTML = mathify('$R_x$ ＝ <b>' + st.Rx + ' Ω</b>。いまの $R_1$ ＝ ' + st.R1 + ' Ω、$R_2$ ＝ ' + st.R2 + ' Ω では、つり合いは $R_3$ ＝ ' + fmt(b, 1) + ' Ω。<br>$R_x = \\dfrac{R_2 R_3}{R_1} = \\dfrac{' + st.R2 + '\\times' + fmt(b, 1) + '}{' + st.R1 + '}\\fallingdotseq ' + fmt(st.R2 * +b.toFixed(1) / st.R1, 1) + '$ Ω');
    });
    R.draw(); LIVE.push({ redraw: R.draw });
    DEFS.w2.st = st; DEFS.w2.changed = R.changed;
  }
};
