/* ===== 76_m4s4.js ===== */
/* =========================================================================
   76_m4s4.js … ④-4 透過・反射・屈折・回折の小学生の隊列による理解（2026-12-27 千葉さん）
   手をつないだ小学生の横一列＝波面、列と列の間＝波長、進む速さ＝波の速さ。スライダーはなし。4 つの図を同時に動かす
   ・長さは、列の幅 270 px のときの px。v1（砂浜）は 4 つの図で共通。屈折だけは、曲がり方がはっきり見えるように、海の速さを v1/2.5、列が出る間かくを 2.0 s、入射角を 50° にした（2026-12-29 千葉さん「もっと劇的に遅く」）
   ・1 人ずつ、波の射線にそって動かす（列の形は計算の結果として曲がる。曲げる細工はしない）
   ========================================================================= */
'use strict';
var M44 = { v1: 42, n: Math.SQRT2, T: 1.25, W: 270, H: 350, tEnd: 30, i: 50 * RAD, nf: 2.5, Tf: 2.0, i2: 40 * RAD, bd: { t: 165, r: 292, f: 150, d: 150 }, z: { t: 1 / 1.1, r: 1 / 1.1, f: 1 / 1.3, d: 1 / 1.1 } };      /* z：図の縮め方（屈折は 1.3 倍、ほかは 1.1 倍ズームアウト。2026-12-29 千葉さん）。bd：境界・壁の高さ。i：屈折の入射角、nf：屈折の v1/v2（屈折角は約 18°）、Tf：屈折の列の間かく、i2：反射の入射角 */
var M44K = [
  { k: 't', name: '透過', cap: '海に入ると遅くなる。前の列から順に遅くなるので、列と列の間がつまる。<b>波長が短くなる</b>。' },
  { k: 'r', name: '反射', cap: '壁に着いた人から順に、はね返るとする。列は、来たときと<b>同じ角度</b>でもどっていく。' },
  { k: 'f', name: '屈折', cap: '先に海に入った人から遅くなる。まだ砂浜にいる人は速いので、<b>列が折れ曲がる</b>。' },
  { k: 'd', name: '回折', cap: 'すき間を通りぬけた人たちは、横にも広がっていく。<b>壁の後ろ側にも回りこむ</b>。' }
];
DEFS.m4s4 = {
  id: 'm4s4', mode: 'mode4', num: 4,
  title: '透過・反射・屈折・回折の小学生の隊列の行進による理解', short: '小学生の隊列の行進による理解',
  desc: '小学生が手をつないで横一列になり、何列も続けて歩いていく。<b>1 つの列が波面</b>、<b>列と列の間が波長</b>と考えよう。<span class="todo">スタートを押して、4 つの場面で列がどう変わるか見くらべよう。</span>',
  noReal: true, strobe: false, baseRate: 1,
  tEnd: function () { return M44.tEnd; },
  tFmt: function (t) { return fmt(t, 1) + ' s'; },
  height: function () { return 8; },
  init: function (s) { s.ray = false; },
  onDefaults: function (s) { setChk(s.bRay, false); s.bRay.classList.add('pushme'); },
  afterBuild: function (s) {
    document.getElementById('m4s4').classList.add('wide1'); s.cv.style.display = 'none'; s.cw.classList.add('bare');
    var rr = el('div', 'rayrow'); s.cw.appendChild(rr); s.bRay = el('button', 'b chkb pushme', '法線と射線を書く'); s.bRay.type = 'button'; rr.appendChild(s.bRay); setChk(s.bRay, false);
    s.bRay.addEventListener('click', function () { s.ray = !s.ray; s.bRay.classList.remove('pushme'); setChk(s.bRay, s.ray); s.draw(); });      /* 2026-12-29 千葉さん */
    s.tri = el('div', 'tri4'); s.cw.appendChild(s.tri);
    s.pcv = M44K.map(function (q) { var b = el('div', 'tribox'); b.appendChild(el('p', 'triname', q.name)); var c = el('canvas'); c.setAttribute('aria-label', q.name + '：小学生の隊列が進む様子'); b.appendChild(c); b.appendChild(el('p', 'tricap', mathify(q.cap))); s.tri.appendChild(b); return c; });
    defAtEnd(s);
  },
  draw: function (s) { if (s.pcv) M44K.forEach(function (q, n) { drawM44(s, n, q.k); }); }
};
/* 隊列の中の 1 人の位置。kind、横の番号 j、歩き始めてからの時間 τ → { x, y, sea, psi（進む向き。0 ＝ 手前、正 ＝ 右、π ＝ 奥。体と顔はこの向きに向ける）, a（うすさ）, th } */
var M44J = { t: [-54, -18, 18, 54], r: [-45, -15, 15, 45], f: [-102, -68, -34, 0, 34, 68, 102], d: [-144, -120, -96, -72, -48, -24, 0, 24, 48, 72, 96, 120, 144] };
/* 縮めた図の、もとの長さでのはば・高さ・境界の位置 */
function m44Dim(k) { var q = M44, z = q.z[k]; return { W: q.W / z, H: q.H / z, B: q.bd[k] / z }; }
function m44Pos(kind, j, tau) {
  var q = M44, G = m44Dim(kind), D = q.v1 * tau, B = G.B, p = M44J[kind][j], cx = G.W / 2, z, i, x;
  if (kind === 't') { z = D - B; return { x: cx - 22 + p, y: z < 0 ? D : B + z / q.n, sea: z > 0 }; }
  if (kind === 'd') { z = D - B; if (z < 0) return { x: cx + p, y: D }; if (Math.abs(p) > 50) return { x: cx + p, y: B - 9, a: Math.max(0, 1 - z / 14) }; var th = p / 48 * 72 * RAD; return { x: cx + p + z * Math.sin(th), y: B + z * Math.cos(th), th: th, psi: th }; }
  i = kind === 'r' ? q.i2 : q.i; x = p / Math.cos(i); var c0 = cx + (kind === 'r' ? 0 : -8), s0 = B / Math.cos(i) - (kind === 'r' ? 165 : 10); z = D - s0 - x * Math.sin(i);      /* z：壁・境界に着いてからの道のり */
  if (z < 0) return { x: c0 + x + z * Math.sin(i), y: B + z * Math.cos(i), psi: i };
  if (kind === 'r') return { x: c0 + x + z * Math.sin(i), y: B - z * Math.cos(i), psi: Math.PI - i };
  var r = Math.asin(Math.sin(i) / q.nf); return { x: c0 + x + z / q.nf * Math.sin(r), y: B + z / q.nf * Math.cos(r), sea: true, psi: r };
}
/* 小学生 1 人（紅白帽・体操服）。覚えておいた絵をはる。(x, y)：足もと。o.psi：進む向き。体と顔を、進む向きに回して描く（10° ごと。2026-12-28 千葉さん）
   頭は球と考え、目・ほお・口・髪の境目を、向きの分だけ回した所に置く */
var _kid = {};
function m44Kid(ctx, x, y, cap, o, step, k) {
  var d10 = Math.round((o.psi || 0) / RAD / 10), key = [cap, !!o.sea, d10, step].join(), c = _kid[key], Q = 4, w = 28, h = 40;
  if (!c) {
    c = _kid[key] = document.createElement('canvas'); c.width = w * Q; c.height = h * Q; var g = c.getContext('2d'); g.scale(Q, Q); g.translate(w / 2, h - 5); if (d10 < 0) g.scale(-1, 1); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#3b2a1c'; g.lineWidth = 0.9;
    var a = Math.abs(d10) * 10 * RAD, sn = Math.sin(a), cs = Math.cos(a), sk = '#f7cfa6', box = function (col, x, y, w, h, r) { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); }, st = step ? 1 : -1, wd = function (W, D) { return Math.hypot(W * cs, D * sn); }, on = function (off, R) { var t = a + off * RAD; return Math.cos(t) > 0.12 ? R * Math.sin(t) : null; };
    if (!o.sea) [[-1, st], [1, -st]].forEach(function (l) { var lx = l[0] * 2.7 * cs - l[0] * 0.5 * sn + l[1] * 2.1 * sn, up = l[1] * 1.3 * Math.max(0.35, Math.abs(cs)); box(sk, lx - 1.6, -7, 3.2, 6 + up, 1.2); box('#fff', lx - 2.2 - 0.3 * sn, -2.2 + up, 4.4 + 1.6 * sn, 2.8, 1.2); });
    var b1 = wd(10.4, 7.4), b2 = wd(10.8, 7.8); box('#24427a', -b1 / 2, -11, b1, 5.2, 1.6); box('#fff', -b2 / 2, -18.5, b2, 8.6, 2.6);
    var tx = on(-24, 4.6); if (tx !== null) { g.fillStyle = '#9fc3e6'; g.fillRect(tx - 1.3 * Math.max(0.4, cs), -16.4, 2.6 * Math.max(0.4, cs), 2.2); }      /* 胸の名ふだ */
    g.fillStyle = sk; g.beginPath(); g.arc(0, -24, 6.6, 0, TAU); g.fill(); g.stroke();
    if (a > 0.1) { g.save(); g.beginPath(); g.arc(0, -24, 6.2, 0, TAU); g.clip(); var xb = 6.6 * Math.sin(a - 100 * RAD); g.fillStyle = '#4a3020'; g.beginPath(); g.moveTo(-8, -32); g.lineTo(xb, -32); g.lineTo(xb, -22.4); g.quadraticCurveTo(xb - 0.6, -19.4, xb - 2.4, -18.2); g.lineTo(-8, -16); g.closePath(); if (a > 2.9) g.rect(-8, -32, 16, 13.4); g.fill(); g.restore(); if (a > 0.35 && a < 2.6) { g.fillStyle = sk; g.beginPath(); g.ellipse(6.4 * Math.sin(a - 88 * RAD), -23, 1.2, 1.7, 0, 0, TAU); g.fill(); g.stroke(); } }
    [-22, 22].forEach(function (f) { var e = on(f, 6.3); if (e !== null) { g.fillStyle = '#2b1d14'; g.beginPath(); g.ellipse(e, -23.2, 0.95 * Math.max(0.55, Math.cos(a + f * RAD)), 1, 0, 0, TAU); g.fill(); } }); [-42, 42].forEach(function (f) { var e = on(f, 6.1); if (e !== null) { g.fillStyle = 'rgba(240,120,110,.55)'; g.beginPath(); g.ellipse(e, -21.3, 1.3 * Math.max(0.5, Math.cos(a + f * RAD)), 1.2, 0, 0, TAU); g.fill(); } });
    var mo = on(0, 6.2); if (mo !== null) { g.beginPath(); g.ellipse(mo, -21.4, 1.5 * Math.max(0.5, cs), 1.4, 0, 0.2, Math.PI - 0.2); g.stroke(); }
    g.fillStyle = cap; g.beginPath(); g.arc(0, -25.2, 7, Math.PI, TAU); g.closePath(); g.fill(); g.stroke(); if (cs > -0.35) { g.beginPath(); g.ellipse(4.6 * sn, -25.2 + 0.5 * cs, 7.6 - 2.6 * sn, 1.7, 0, 0, TAU); g.fill(); g.stroke(); }
    if (o.sea) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.fillStyle = 'rgba(120,190,232,.75)'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(0, -5.6, 8.6, 3, 0, 0, TAU); g.fill(); g.stroke(); }
  }
  ctx.drawImage(c, x - w / 2 * k, y - (h - 5) * k, w * k, h * k);
}
function drawM44(s, n, kind) {
  var w = Math.max(120, Math.floor(s.pcv[n].parentNode.clientWidth)), k = w / M44.W, h = Math.round(M44.H * k), ctx = prep(s.pcv[n], w, h), G = m44Dim(kind), B = G.B, t = s.t, m, j, q = M44, kk = w < 200 ? 1.12 : 1, KS = kk * (kind === 'd' ? 0.84 : 1), L = [], js = M44J[kind];
  ctx.save(); ctx.scale(k * M44.z[kind], k * M44.z[kind]);
  var sand = '#f1dfb8', sea = '#7cc0ea', W = G.W, H = G.H;
  ctx.fillStyle = kind === 'd' ? sea : sand; ctx.fillRect(0, 0, W, H);
  if (kind === 'd') ctx.fillStyle = sand, ctx.fillRect(0, 0, W, H);
  if (kind === 't' || kind === 'f') {
    ctx.fillStyle = sea; ctx.fillRect(0, B, W, H - B); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.moveTo(0, B - 3); for (j = 0; j <= 24; j++) ctx.quadraticCurveTo((j - 0.5) * 15, B + (j % 2 ? -7 : 2), j * 15, B - 2); ctx.lineTo(W, B + 5); ctx.lineTo(0, B + 5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (j = 0; j < 22; j++) { var a = (j * 97) % W, b = B + 18 + (j * 53) % (H - B - 24); ctx.moveTo(a, b); ctx.quadraticCurveTo(a + 6, b - 4, a + 12, b); } ctx.stroke();
  }
  ctx.fillStyle = 'rgba(160,120,60,.35)'; for (j = 0; j < 46; j++) { var px = (j * 71) % W, py = (j * 131) % (kind === 't' || kind === 'f' ? B - 8 : H); ctx.fillRect(px, py, 1.6, 1.6); }
  /* 隊列：0 番の列は、始めから少し入った所にいる */
  for (m = 0; m < 40; m++) { var tau = t - m * (kind === 'f' ? q.Tf : q.T) + 0.95; if (tau < -0.3) break; if (tau > (kind === 'f' ? 34 : 22)) continue; L.push({ m: m, P: js.map(function (_, j) { return m44Pos(kind, j, tau); }), tau: tau }); }
  /* つないだ手 */
  L.forEach(function (r) {
    var red = r.m % 2 === 0; ctx.lineWidth = 3.2; ctx.lineCap = ctx.lineJoin = 'round';
    for (var j = 0; j + 1 < r.P.length; j++) {
      var a = r.P[j], b = r.P[j + 1], al = Math.min(a.a === undefined ? 1 : a.a, b.a === undefined ? 1 : b.a), oy = -15 * KS; if (al < 0.02 || (kind === 'd' && (a.th === undefined) !== (b.th === undefined))) continue; ctx.globalAlpha = al; ctx.beginPath(); ctx.moveTo(a.x, a.y + oy);
      if (a.th !== undefined) { var c = m44Mid(js, j, r.tau); ctx.quadraticCurveTo(2 * c.x - (a.x + b.x) / 2, 2 * c.y - (a.y + b.y) / 2 + oy, b.x, b.y + oy); } else ctx.lineTo(b.x, b.y + oy);
      ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 4.4; ctx.stroke(); ctx.strokeStyle = red ? '#ff8d7e' : '#fff3dc'; ctx.lineWidth = 2.8; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
  /* 壁 */
  var wall = function (x0, x1, y, hh) { ctx.fillStyle = '#9a6b3f'; ctx.fillRect(x0, y, x1 - x0, hh); ctx.strokeStyle = 'rgba(60,35,15,.55)'; ctx.lineWidth = 1.2; ctx.strokeRect(x0, y, x1 - x0, hh); ctx.beginPath(); for (var u = x0 + 20; u < x1; u += 20) { ctx.moveTo(u, y); ctx.lineTo(u, y + hh); } ctx.stroke(); };
  if (kind === 'r') wall(-2, W + 2, B + 1, H - B);
  var all = []; L.forEach(function (r) { r.P.forEach(function (p, j) { all.push([p, r.m, j, r.tau]); }); }); all.sort(function (a, b) { return a[0].y - b[0].y; });
  var wd = kind !== 'd', kid = function (c) { var p = c[0]; if (p.y < -6 || p.y > H + 34 || p.x < -14 || p.x > W + 14 || p.a === 0) return; ctx.globalAlpha = p.a === undefined ? 1 : p.a; var st = Math.floor(c[3] * (p.sea ? (kind === 'f' ? 1.5 : 2.4) : 3.4) + c[2] * 0.5) % 2; m44Kid(ctx, p.x, p.y - (st ? 0.8 : 0), c[1] % 2 ? '#ffffff' : '#e23b2e', p, st, KS); ctx.globalAlpha = 1; };
  all.forEach(function (c) { if (!wd && c[0].y >= B - 1) { wd = true; wall(-2, W / 2 - 60, B - 6, 13); wall(W / 2 + 60, W + 2, B - 6, 13); } kid(c); }); if (!wd) { wall(-2, W / 2 - 60, B - 6, 13); wall(W / 2 + 60, W + 2, B - 6, 13); }
  /* 名前と波長 */
  ctx.restore(); W = q.W; H = q.H; B = q.bd[kind]; if (s.ray) m44Rays(ctx, kind, k * q.z[kind], w);      /* ここから下は、縮める前の長さで書く */
  var sz = w < 200 ? 10 : 12.5, pill = function (tx, x, y, col) { m2Pill(ctx, tx, x * k, y * k, sz, col || '#14171c'); }, l1 = q.v1 * q.T * q.z[kind], l2 = l1 / q.n;
  if (kind === 't') { pill('砂浜：速い', W - 46, 14); pill('海：遅い', W - 40, H - 14); [[B - 12 - l1, l1, '1'], [B + 62, l2, '2']].forEach(function (d) { var x = (W - 40) * k; ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.beginPath(); ctx.roundRect(x - 9, (d[0] - 4) * k, 44 * k, (d[1] + 8) * k, 6); ctx.fill(); ctx.restore(); dimV(ctx, x, d[0] * k, (d[0] + d[1]) * k, '#14171c', '', 1); sym(ctx, 'λ', x + 15, (d[0] + d[1] / 2) * k, { size: w < 200 ? 14 : 18, sub: d[2] }); }); }
  if (kind === 'f') { pill('砂浜：速い', W - 46, 14); pill('海：遅い', 40, H - 14); }
  if (kind === 'r') pill('壁', W - 24, H - 22, '#5d4425');
  if (kind === 'd') { pill('壁', 24, B + 22, '#5d4425'); }
}
/* 法線（黒い破線）と射線（オレンジの矢印）。人の通り道と同じ線の上に書く。K：もとの長さ 1 の画素 */
function m44Rays(ctx, kind, K, w) {
  var q = M44, G = m44Dim(kind), sm = w < 200, P = function (x, y) { return { x: x * K, y: y * K }; }, cx = G.W / 2, B = G.B, col = '#d9480f', L = 175,
    ray = function (a, b, at) { polyLine(ctx, [a, b], 'rgba(255,255,255,.9)', 6); polyLine(ctx, [a, b], col, 3); var x = a.x + (b.x - a.x) * at, y = a.y + (b.y - a.y) * at, u = Math.hypot(b.x - a.x, b.y - a.y), c = (b.x - a.x) / u, s = (b.y - a.y) / u; m2Go4(ctx, x - c * 16, y - s * 16, x, y, col, 3.4); },
    nor = function (x, y0, y1) { polyLine(ctx, [P(x, y0), P(x, y1)], 'rgba(255,255,255,.85)', 5); polyLine(ctx, [P(x, y0), P(x, y1)], '#14171c', 2, [8, 5]); }, tag = function (t, x, y, c) { m2Pill(ctx, t, clamp(x, 20, w - 20), y, sm ? 10 : 12.5, c); }, R = sm ? 24 : 34;
  if (kind === 't') { var x = cx - 22; ray(P(x, 0), P(x, B), 0.55); ray(P(x, B), P(x, G.H), 0.55); nor(x, B - 62, B + 62); tag('法線', x * K + 26, (B - 44) * K, '#14171c'); tag('射線', x * K + 26, B * K * 0.4, col); return; }
  if (kind === 'd') { [-48, -24, 0, 24, 48].forEach(function (p) { var th = p / 48 * 72 * RAD, a = P(cx + p, B), b = P(cx + p + L * Math.sin(th), B + L * Math.cos(th)); ray(P(cx + p, 0), a, 0.6); ray(a, b, 0.62); }); tag('射線', (cx + 48) * K + 24, B * K * 0.45, col); return; }
  var i = kind === 'r' ? q.i2 : q.i, x0 = cx - (kind === 'r' ? 0 : 8), o = P(x0, B), r = kind === 'r' ? i : Math.asin(Math.sin(i) / q.nf), M = 420;
  nor(x0, B - 150, kind === 'r' ? B : B + 150); ray(P(x0 - M * Math.sin(i), B - M * Math.cos(i)), o, 0.72);
  if (kind === 'r') ray(o, P(x0 + M * Math.sin(i), B - M * Math.cos(i)), 0.3); else ray(o, P(x0 + M * Math.sin(r), B + M * Math.cos(r)), 0.34);
  m42Ang(ctx, o.x, o.y, -Math.PI / 2 - i, -Math.PI / 2, R, M3C.i, kind === 'r' ? 'θ' : 'θ1', sm);
  if (kind === 'r') m42Ang(ctx, o.x, o.y, -Math.PI / 2, -Math.PI / 2 + i, R, M3C.j, 'θ′', sm); else m42Ang(ctx, o.x, o.y, Math.PI / 2 - r, Math.PI / 2, R * 1.3, M3C.j, 'θ2', sm);
  tag('法線', o.x + (kind === 'r' ? 0 : 24), (B - (kind === 'r' ? 158 : 96)) * K, '#14171c'); tag('射線', o.x - 130 * Math.sin(i) * K - 22, (B - 130 * Math.cos(i)) * K + 6, col);
}
/* 回折：となりの 2 人の間の、まん中の向きの点（つないだ手を、まるくかくため） */
function m44Mid(js, j, tau) { var p = (js[j] + js[j + 1]) / 2, G = m44Dim('d'), z = M44.v1 * tau - G.B, th = p / 48 * 72 * RAD; return { x: G.W / 2 + p + z * Math.sin(th), y: G.B + z * Math.cos(th) }; }
