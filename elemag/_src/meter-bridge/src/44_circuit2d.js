/* =========================================================================
   44_circuit2d.js … 回路図（ひし形のホイートストンブリッジの形）
   ・左上 R（A–D）、右上 X（D–B）、左下 金属線 AP、右下 金属線 PB、まん中 検流計（D–P）
   ・金属線の 2 つの部分は、長さ（L と 100−L）に比例した長さの箱でかく → 接点を動かすと箱の長さが変わる
   ・導線の色＝電位の色（立体図と同じ）。電流は抵抗のわき（ひし形の内側）の緑の矢印（太さ＝電流の大きさ）。検流計の電流が 0 のときは左わきに「I = 0」
   仮の座標 640×430 で描く
   ========================================================================= */
'use strict';
var C2 = { VW: 640, VH: 450, A: [110, 205], B: [530, 205], D: [320, 62], P: [320, 348], BY: 412, LX: 46, RX: 594 };

/* o = { s, hideX, labels: 'val' | 'sym'（②-2 の図は I₁・I₂ を書く） } */
function drawCircuit2d(cv, o) {
  var f = fitCanvas(cv, C2.VH / C2.VW, 220, 520), c = f.c, k = f.W / C2.VW, s = o.s;
  var nar = f.W < 500, fz = function (px) { return Math.max(o.small ? (px >= 17 ? 14 : 11.5) : (px >= 17 ? 17 : 14), px * k) / k; };   /* 回路図は小さく置くので、文字は 14〜17px より小さくしない */
  c.clearRect(0, 0, f.W, f.H); c.save(); c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
  var vmin = 0, vmax = s.V, pc = function (v) { return potentialColor(v, vmin, vmax, 1); };
  var A = C2.A, B = C2.B, D = C2.D, P = C2.P;
  var wire = function (pts, v) {
    c.strokeStyle = 'rgba(20,23,28,.55)'; c.lineWidth = 6.5; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(function (q) { c.lineTo(q[0], q[1]); }); c.stroke();
    c.strokeStyle = pc(v); c.lineWidth = 4; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(function (q) { c.lineTo(q[0], q[1]); }); c.stroke();
  };
  var lerp = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  /* 1 本の辺に抵抗の箱。frac＝箱の長さの割合、col＝ふちの色。戻り値＝箱の両はし */
  var edge = function (a, b, va, vb, frac, col, inner) {
    var len = Math.hypot(b[0] - a[0], b[1] - a[1]), bl = len * frac, t0 = (1 - frac) / 2, t1 = 1 - t0;
    var p0 = lerp(a, b, t0), p1 = lerp(a, b, t1);
    wire([a, p0], va); wire([p1, b], vb);
    var ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    c.save(); c.translate((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); c.rotate(ang);
    if (inner === 'grad') { var g = c.createLinearGradient(-bl / 2, 0, bl / 2, 0); g.addColorStop(0, pc(va)); g.addColorStop(1, pc(vb)); c.fillStyle = g; c.globalAlpha = .35; c.fillRect(-bl / 2, -11, bl, 22); c.globalAlpha = 1; }
    else { c.fillStyle = '#fff'; c.fillRect(-bl / 2, -11, bl, 22); }
    c.strokeStyle = col; c.lineWidth = 2.6; c.strokeRect(-bl / 2, -11, bl, 22);
    c.restore();
    return [p0, p1];
  };
  /* 電源のまわり（A の網＝電位 V、B の網＝0） */
  wire([A, [C2.LX, A[1]], [C2.LX, C2.BY], [300, C2.BY]], s.V);
  wire([B, [C2.RX, B[1]], [C2.RX, C2.BY], [340, C2.BY]], 0);
  /* 電源の記号（長い板＝＋が左） */
  c.strokeStyle = '#c2249a'; c.lineCap = 'butt';
  c.lineWidth = 3; c.beginPath(); c.moveTo(304, C2.BY - 22); c.lineTo(304, C2.BY + 22); c.stroke();
  c.lineWidth = 7; c.beginPath(); c.moveTo(336, C2.BY - 12); c.lineTo(336, C2.BY + 12); c.stroke(); c.lineCap = 'round';
  c.font = '700 ' + fz(15) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#c0392b'; c.fillText('＋', 290, C2.BY - 22); c.fillStyle = '#2b5c8a'; c.fillText('−', 352, C2.BY - 22);
  c.fillStyle = '#14171c'; c.font = fz(13) + 'px ' + FONT; c.fillText(fmt(s.V, 1) + ' V', 320, C2.BY + 30);

  /* 4 つの辺 */
  var eR = edge(A, D, s.V, s.v.D, 0.42, '#e07b18');
  var eX = edge(D, B, s.v.D, 0, 0.42, '#e07b18');
  var wb = s.wb, eAP, ePB;                                 /* wb：ホイートストンブリッジ（下の 2 辺も抵抗器） */
  if (wb) { eAP = edge(A, P, s.V, s.v.P, 0.42, '#e07b18'); ePB = edge(P, B, s.v.P, 0, 0.42, '#e07b18'); }
  else {
    var fl = 0.12 + 0.66 * s.L / 100, fr = 0.12 + 0.66 * (100 - s.L) / 100;
    eAP = edge(A, P, s.V, s.v.P, fl, '#5f6670', 'grad');
    ePB = edge(P, B, s.v.P, 0, fr, '#5f6670', 'grad');
  }
  if (wb) {                                               /* 可変抵抗 R3 の記号：箱をななめに横切る矢印 */
    var m3 = [(eX[0][0] + eX[1][0]) / 2, (eX[0][1] + eX[1][1]) / 2];
    c.strokeStyle = '#14171c'; c.lineWidth = 2; c.beginPath(); c.moveTo(m3[0] - 30, m3[1] + 26); c.lineTo(m3[0] + 26, m3[1] - 30); c.stroke();
    c.fillStyle = '#14171c'; arrowHead(c, m3[0] + 26, m3[1] - 30, 0.707, -0.707, 7);
  }
  /* 検流計（D–P） */
  var gc = [320, 205], gr = 25;
  wire([D, [gc[0], gc[1] - gr]], s.v.D); wire([[gc[0], gc[1] + gr], P], s.v.P);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(gc[0], gc[1], gr, 0, 7); c.fill();
  c.strokeStyle = '#2b3038'; c.lineWidth = 2.4; c.stroke();
  c.fillStyle = '#14171c'; c.font = 'italic ' + fz(19) + 'px ' + MATHF; c.fillText('G', gc[0], gc[1] + 1);

  /* 電流の矢印：抵抗のわき（ひし形の内側）に、抵抗と平行に。太さ＝電流の大きさ（電源を流れる電流のとき いちばん太い）。電流 0 のところは出さない */
  var IW = function (I) { return 3 + 9 * Math.min(1, Math.abs(I) / Math.max(1e-9, Math.abs(s.Itot))); };
  var bigArrow = function (p0, p1, w) {                       /* p0 → p1 の向きの、太さ w の矢印（白いふちどり） */
    var ux = p1[0] - p0[0], uy = p1[1] - p0[1], l = Math.hypot(ux, uy); ux /= l; uy /= l;
    var hl = 9 + w * 1.5, hw = 5 + w * 1.1, e = [p1[0] - ux * hl, p1[1] - uy * hl];
    var path = function () {
      c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(e[0], e[1]); c.stroke();
      c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(e[0] - uy * hw, e[1] + ux * hw); c.lineTo(e[0] + uy * hw, e[1] - ux * hw); c.closePath();
    };
    c.lineCap = 'butt'; c.lineJoin = 'miter';
    c.strokeStyle = '#fff'; c.lineWidth = w + 4; path(); c.stroke(); c.fillStyle = '#fff'; c.lineWidth = 4; c.stroke();
    c.strokeStyle = '#1c8f4a'; c.lineWidth = w; path(); c.fillStyle = '#1c8f4a'; c.fill();
    c.lineCap = 'round'; c.lineJoin = 'round';
  };
  var sideArrow = function (a, b, I) {
    var ux = b[0] - a[0], uy = b[1] - a[1], l = Math.hypot(ux, uy); ux /= l; uy /= l;
    var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], nx = -uy, ny = ux;
    if (nx * (gc[0] - m[0]) + ny * (gc[1] - m[1]) < 0) { nx = -nx; ny = -ny; }   /* ひし形の内側へ */
    var w = IW(I), off = 22 + w / 2, hl = 38, c0 = [m[0] + nx * off, m[1] + ny * off];
    if (Math.abs(I) >= 5e-6) { var dx = I < 0 ? -ux : ux, dy = I < 0 ? -uy : uy; bigArrow([c0[0] - dx * hl, c0[1] - dy * hl], [c0[0] + dx * hl, c0[1] + dy * hl], w); }
    return [c0[0] + nx * (w / 2 + 16), c0[1] + ny * (w / 2 + 16)];   /* 電流の名前（I₁・I₂）を書く位置：矢印のさらに内側 */
  };
  var qR = sideArrow(A, D, s.I.R), qX = sideArrow(D, B, s.I.X), qAP = sideArrow(A, P, s.I.AP), qPB = sideArrow(P, B, s.I.PB);
  /* 検流計：電流が流れていれば左わきに矢印（正＝下から上）、流れていなければ「I = 0」 */
  var gz = Math.abs(s.I.G) < 5e-6, gx = gc[0] - gr - 16;
  if (!gz) { var gw = IW(s.I.G), sg = s.I.G > 0 ? -1 : 1; bigArrow([gx, gc[1] - sg * 26], [gx, gc[1] + sg * 26], gw); }
  else {
    c.textBaseline = 'middle'; c.textAlign = 'right';
    c.font = '700 ' + fz(16) + 'px ' + FONT; var t0 = ' = 0', w0 = c.measureText(t0).width;
    haloText(c, t0, gx + 8, gc[1], '#1c8f4a');
    c.font = 'italic 700 ' + fz(18) + 'px ' + MATHF; haloText(c, 'I', gx + 8 - w0, gc[1], '#1c8f4a');
  }

  /* 点 */
  c.fillStyle = '#14171c'; [A, B, D, P].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 5, 0, 7); c.fill(); });
  var lab = function (t, x, y) { c.font = 'italic ' + fz(21) + 'px ' + MATHF; c.fillStyle = '#14171c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
  var NM = wb ? ['a', 'b', 'c', 'd'] : ['A', 'B', 'D', 'P'];
  lab(NM[0], A[0] + 2, A[1] - 22); lab(NM[1], B[0] - 2, B[1] - 22); lab(NM[2], D[0], D[1] - 22); lab(NM[3], P[0] + 22, P[1] + 16);

  /* 値の名前 */
  var mid = function (e) { return [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2]; };
  var name2 = function (e, base, sub, val, side, col) {
    var m = mid(e), dx = side[0], dy = side[1];
    var w = symText(c, m[0] + dx, m[1] + dy, base, sub, col || '#14171c', fz(19), dx < 0 ? 'right' : 'left');
    if (val) { c.font = fz(13) + 'px ' + FONT; c.fillStyle = '#5f6670'; c.textAlign = dx < 0 ? 'right' : 'left'; c.textBaseline = 'alphabetic'; c.fillText(val, m[0] + dx, m[1] + dy + fz(13) * 1.2); }
  };
  var om = function (r) { return fmt(r, r < 10 ? 2 : 1) + ' Ω'; };
  var lo = fz(13) * 1.2;                                 /* 値の行の高さ（文字の大きさに合わせてずらす） */
  if (wb) {
    name2(eR, 'R', '1', om(wb.R1), [-30, -lo - 6]);
    name2(eX, 'R', '3', om(wb.R3), [34, -lo - 6]);
    name2(eAP, 'R', '2', om(wb.R2), [-34, 36]);
    name2(ePB, 'R', 'x', o.hideX ? '？ Ω' : om(wb.Rx), [34, 36]);
  } else {
    name2(eR, 'R', '', om(s.R), [-30, -lo - 6]);
    name2(eX, 'X', '', o.hideX ? '？ Ω' : om(s.X), [30, -lo - 6]);
    name2(eAP, 'R', 'AP', om(s.Rap), [-34, 36]);
    name2(ePB, 'R', 'PB', om(s.Rpb), [34, 36]);
  }
  if (o.labels === 'sym') {                             /* ③-2：電流の名前を矢印の内側に */
    c.textBaseline = 'middle';
    symText(c, qR[0], qR[1] + 6, 'I', '1', '#1c8f4a', fz(17), 'center'); symText(c, qX[0], qX[1] + 6, 'I', '1', '#1c8f4a', fz(17), 'center');
    symText(c, qAP[0], qAP[1] + 6, 'I', '2', '#1c8f4a', fz(17), 'center'); symText(c, qPB[0], qPB[1] + 6, 'I', '2', '#1c8f4a', fz(17), 'center');
  }
  /* 検流計の電流 */
  if (nar) { c.restore(); return; }
  c.font = '700 ' + fz(13) + 'px ' + FONT; c.textAlign = 'left'; c.textBaseline = 'middle';
  var z = Math.abs(s.I.G) < 5e-6;
  haloText(c, '検流計 ' + fmtIg(s.I.G), gc[0] + gr + 10, gc[1], z ? '#1c8f4a' : '#14171c');
  c.font = fz(11.5) + 'px ' + FONT; haloText(c, z ? '電流が流れない' : (s.I.G > 0 ? '（' + NM[3] + ' → ' + NM[2] + ' の向き）' : '（' + NM[2] + ' → ' + NM[3] + ' の向き）'), gc[0] + gr + 10, gc[1] + 18, '#69717d');
  c.restore();
}
