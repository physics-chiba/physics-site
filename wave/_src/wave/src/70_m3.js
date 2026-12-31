/* ===== 70_m3.js ===== */
/* =========================================================================
   70_m3.js … 章 ③ 波の進み方（透過・反射・屈折）　③-1 波面と射線／③-3 反射／③-4 透過と屈折（③-2 は 72_m3b.js）
   ・座標〔cm〕：図のまん中（③-3・③-4 は壁・境界の上）が原点。y は図の上向き
   ・水面の変位は u = Σ a sin{2π(t − τ)/T}（τ：波が着く時刻。t < τ なら 0）。a・τ は場所ごとに 1 度だけ計算して覚える（位相は本当の道のりから。細工はしない）
   ・振動数 f = 10 Hz、波の速さ 20 cm/s（λ = 2.0 cm）。③-4 の遅い所は 20/√2 cm/s（λ = 2.0/√2 cm）
   ・どの節も：波面／射線／両方の切りかえ、射線はドラッグで動かす、「射線の上の波」は右の列の下（射線を出したときだけ）
   ========================================================================= */
'use strict';
var M3 = { f: 10, T: 0.10, v: 20, lam: 2.0, v2: 20 / Math.SQRT2, lam2: 2 / Math.SQRT2, tEnd: 2.0, half: 6.5, N: 6 };      /* half：射線の上の波のグラフに出す、壁・境界の前後の道のり */
var M3C = { ray: '#14171c', sel: '#ff7a00', front: '#ffffff', front2: '#ffe36b', i: '#d1352b', j: '#0a7d46', r: '#0a7d46', virt: 'rgba(110,82,10,.8)' };
var RAD = Math.PI / 180;
/* ---------- 共通の部品（④-3 でも使う） ---------- */
function m3Geo(W, s) {
  var lo = window.innerHeight < 560, h = lo ? clamp(window.innerHeight - 90, 200, 300) : Math.round(clamp(W * 0.6, 264, 430)), S = Math.min(W / 13, h / 7.4) ;
  var top = s.def.top0;      /* top0：境界から上に見せたい高さ〔cm〕。③-4 は、オレンジの射線と波源の交点が見えるように、上下を同じだけ広げる（2026-12-30 千葉さん）。y0：広げる前の高さ（波源の位置は変えない） */
  if (top && h / 2 / S < top) { var y0 = h / 2 / S; if (lo) { S = h / 2 / top; y0 = Math.min(top, 3.7); } else h = Math.round(2 * top * S); return { W: W, h: h, S: S, cx: W / 2, cy: h / 2, y0: y0 }; }
  return { W: W, h: h, S: S, cx: W / 2, cy: h * s.def.cyf(s) };
}
function m3X(g) { return function (x) { return g.cx + x * g.S; }; }
function m3Y(g) { return function (y) { return g.cy - y * g.S; }; }
/* 水面の濃淡。o：{ key, amp, fn(x, y) → _wc・_ws, tone } */
function m3Field(s, ctx, g, T, o) {
  var st = o.step || 2, nx = Math.max(2, Math.round(g.W / st)), ny = Math.max(2, Math.round(g.h / st)), key = [g.W, g.h, g.cy, g.S, st, o.key].join(), F = s._f, i = 0;
  if (!F || F.key !== key) {
    F = s._f = { key: key, nx: nx, ny: ny, C: new Float32Array(nx * ny), S: new Float32Array(nx * ny) };
    for (var b = 0; b < ny; b++) for (var a = 0; a < nx; a++, i++) { o.fn(((a + 0.5) * g.W / nx - g.cx) / g.S, (g.cy - (b + 0.5) * g.h / ny) / g.S); F.C[i] = _wc; F.S[i] = _ws; }
  }
  waterCS(ctx, g.W, g.h, nx, ny, F.C, F.S, Math.sin(TAU * s.t / T), Math.cos(TAU * s.t / T), o.amp, o.tone);
  return F;
}
/* 進んでいく波の重ね合わせ。ws：[(x, y) → [振幅 a, 着く時刻 τ]]。u = Σ a sin{2π(t − τ)/T}、t < τ の所は 0（まだ波が来ていない）。a・τ は 1 度だけ計算して覚える */
var _m3u = null;
function m3Wave(s, ctx, g, key, ws, amp, dur) {      /* dur：波の列の長さ〔s〕（省けば、ずっと続く） */
  var nx = Math.max(2, Math.round(g.W / 2)), ny = Math.max(2, Math.round(g.h / 2)), N = nx * ny, i, w = TAU / M3.T, F = s._f; key = [g.W, g.h, g.cy, g.S, key].join();
  if (!F || F.key !== key) F = s._f = { key: key, w: ws.map(function (f) {
    var o = { C: new Float32Array(N), S: new Float32Array(N), K: new Float32Array(N), max: 0 }, i = 0; for (var b = 0; b < ny; b++) for (var a = 0; a < nx; a++, i++) { var p = f(((a + 0.5) * g.W / nx - g.cx) / g.S, (g.cy - (b + 0.5) * g.h / ny) / g.S); o.C[i] = p[0] * Math.cos(w * p[1]); o.S[i] = p[0] * Math.sin(w * p[1]); o.K[i] = p[0] ? p[1] : 1e9; if (p[0]) o.max = Math.max(o.max, p[1]); } return o; }) };
  if (!_m3u || _m3u.length !== N) _m3u = new Float32Array(N); var U = _m3u, t = s.t, sw = Math.sin(w * t), cw = Math.cos(w * t); U.fill(0);
  F.w.forEach(function (o) { var C = o.C, S = o.S, K = o.K; if (dur) { for (i = 0; i < N; i++) if (t > K[i] && t < K[i] + dur) U[i] += sw * C[i] - cw * S[i]; } else if (t > o.max) for (i = 0; i < N; i++) U[i] += sw * C[i] - cw * S[i]; else for (i = 0; i < N; i++) if (t > K[i]) U[i] += sw * C[i] - cw * S[i]; });
  waterCS(ctx, g.W, g.h, nx, ny, U, U, 1, 0, amp);
}
/* 射線だけの表示：水面をうすくする */
function m3Veil(ctx, g) { ctx.save(); ctx.fillStyle = 'rgba(232,240,248,.8)'; ctx.fillRect(0, 0, g.W, g.h); ctx.restore(); }
/* 平面波の山の波面。進む向き (ux, uy)、道のり d = ux·x + uy·y（位相 2πd/λ）。clip：描く範囲の y [下, 上] */
function m3Planes(ctx, g, t, T, lam, ux, uy, col, y0, y1) {
  var X = m3X(g), Y = m3Y(g), ph = t / T - 0.25; ctx.save(); ctx.beginPath(); ctx.rect(0, Y(y1), g.W, Y(y0) - Y(y1)); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.beginPath();
  for (var n = -24; n <= 24; n++) { var d = lam * (ph - Math.floor(ph) + n), px = ux * d, py = uy * d; ctx.moveTo(X(px - uy * 40), Y(py + ux * 40)); ctx.lineTo(X(px + uy * 40), Y(py - ux * 40)); }
  ctx.stroke(); ctx.restore();
}
/* 線分を長方形で切る（Liang–Barsky）。[a, b] または null */
function m3Clip(a, b, x0, y0, x1, y1) {
  var dx = b[0] - a[0], dy = b[1] - a[1], t0 = 0, t1 = 1, P = [-dx, dx, -dy, dy], Q = [a[0] - x0, x1 - a[0], a[1] - y0, y1 - a[1]];
  for (var i = 0; i < 4; i++) { if (Math.abs(P[i]) < 1e-12) { if (Q[i] < 0) return null; } else { var r = Q[i] / P[i]; if (P[i] < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); } }
  return t0 < t1 - 1e-9 ? [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]] : null;
}
/* 射線（折れ線）。向きの矢印は m3Heads で描く */
function m3Ray(ctx, g, pts, sel) {
  var X = m3X(g), Y = m3Y(g), vx = g.W / g.S, vy0 = (g.cy - g.h) / g.S, vy1 = g.cy / g.S, w = sel ? 3.6 : 1.7, i;
  for (i = 0; i + 1 < pts.length; i++) {
    var c = m3Clip(pts[i], pts[i + 1], -vx / 2, vy0, vx / 2, vy1); if (!c) continue;
    var q = c.map(function (p) { return { x: X(p[0]), y: Y(p[1]) }; }); polyLine(ctx, q, 'rgba(255,255,255,.85)', w + 2.6); polyLine(ctx, q, sel ? M3C.sel : M3C.ray, w);
  }
}
/* 向きの矢印の頭。同じ組（入射波どうし、反射波どうし…）の頭は、同じ 1 つの波面の上にそろえる（2026-12-27 千葉さん）。
   legs：[{ a, b, sel }]（a から b へ進む線分）。平面波は進む向きに測った位置 d、円い波は中心 org からの距離 d が同じ所に置く。
   d は、いちばん多くの射線で図の中に入る範囲のまん中。そこで図の外になる射線には、頭を描かない */
function m3Heads(ctx, g, legs, org) {
  var X = m3X(g), Y = m3Y(g), vx = g.W / g.S, m = 16 / g.S, lo = Infinity, hi = -Infinity, L = [];
  legs.forEach(function (r) {
    var c = m3Clip(r.a, r.b, -vx / 2, (g.cy - g.h) / g.S, vx / 2, g.cy / g.S), n = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), ux = (r.b[0] - r.a[0]) / n, uy = (r.b[1] - r.a[1]) / n; if (!c) return;
    var d = function (p) { return org ? Math.hypot(p[0] - org[0], p[1] - org[1]) : p[0] * ux + p[1] * uy; }, u = d(c[0]) + m, v = d(c[1]) - m; if (v <= u) return; lo = Math.min(lo, u); hi = Math.max(hi, v); L.push({ p: c[0], d0: u - m, u: u, v: v, ux: ux, uy: uy, sel: r.sel });
  });
  if (!L.length) return; var i, N = 240, best = 0, i0 = 0, i1 = 0, D;
  for (i = 0; i <= N; i++) { D = lo + (hi - lo) * i / N; var s = 0; L.forEach(function (r) { if (D >= r.u && D <= r.v) s += r.sel ? 1.5 : 1; }); if (s > best) { best = s; i0 = i1 = i; } else if (s === best && i1 === i - 1) i1 = i; }
  D = lo + (hi - lo) * (i0 + i1) / 2 / N;
  L.forEach(function (r) {
    if (D < r.u || D > r.v) return; var k = r.sel ? 1.35 : 1, e = D - r.d0; ctx.save(); ctx.translate(X(r.p[0] + r.ux * e), Y(r.p[1] + r.uy * e)); ctx.rotate(Math.atan2(-r.uy, r.ux));
    ctx.fillStyle = r.sel ? M3C.sel : M3C.ray; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(9 * k, 0); ctx.lineTo(-6 * k, -6 * k); ctx.lineTo(-6 * k, 6 * k); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
  });
}
/* 射線 rs の i 番目のまっすぐな部分だけを取り出す */
function m3Legs(rs, i) { return rs.map(function (r) { return { a: r.pts[i], b: r.pts[i + 1], sel: r.sel }; }); }
/* 直角の印。点 (x, y)〔cm〕、射線の向き (ux, uy) */
function m3Right(ctx, g, x, y, ux, uy, sel) {
  var X = m3X(g)(x), Y = m3Y(g)(y); if (X < 4 || X > g.W - 4 || Y < 4 || Y > g.h - 4) return; var k = sel ? 10 : 7.5, ax = -ux * k, ay = uy * k, bx = -uy * k, by = -ux * k;
  ctx.save(); [['rgba(255,255,255,.95)', 4], [sel ? '#c0392b' : '#14171c', sel ? 2 : 1.4]].forEach(function (c) { ctx.strokeStyle = c[0]; ctx.lineWidth = c[1]; ctx.beginPath(); ctx.moveTo(X + ax, Y + ay); ctx.lineTo(X + ax + bx, Y + ay + by); ctx.lineTo(X + bx, Y + by); ctx.stroke(); }); ctx.restore();
}
/* 山の道のり d = λ(t/T − 1/4 + n) のうち、[a, b] に入るもの */
function m3Crests(t, T, lam, a, b) { var o = [], ph = t / T - 0.25, d = lam * (ph - Math.floor(ph)); d += lam * Math.ceil((a - d) / lam - 1e-9); for (; d <= b + 1e-9; d += lam) o.push(d); return o; }
function m3Dot(ctx, x, y, sel) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, sel ? 6 : 4.4, 0, TAU); ctx.fillStyle = sel ? M3C.sel : '#0b2f63'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
/* 角の印：点 (x, y)〔cm〕、上（または下）向きの法線から、射線の向き th まで。name：θ・θ′・θ1・θ2（2 文字目から後ろは小さく書く） */
function m3Ang(ctx, g, x, y, up, sg, th, name, col, R) {
  if (th < 0.5 * RAD) return; var X = m3X(g)(x), Y = m3Y(g)(y), a0 = up ? -Math.PI / 2 : Math.PI / 2, a1 = a0 + (up ? sg : -sg) * th; ctx.save();
  ctx.fillStyle = col; ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.moveTo(X, Y); ctx.arc(X, Y, R, a0, a1, a1 < a0); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(X, Y, R, a0, a1, a1 < a0); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore();
  var m = (a0 + a1) / 2, q = R + 17; m2Tag(ctx, name.replace(/\d/, ''), name.replace(/\D/g, ''), X + q * Math.cos(m), Y + q * Math.sin(m), g.W, g.h);
}
function m3Normal(ctx, g, x, ya, yb) { var X = m3X(g)(x), Y = m3Y(g); polyLine(ctx, [{ x: X, y: Y(ya) }, { x: X, y: Y(yb) }], 'rgba(255,255,255,.85)', 4); polyLine(ctx, [{ x: X, y: Y(ya) }, { x: X, y: Y(yb) }], '#14171c', 1.6, [9, 4, 2, 4]); }

/* 帯 1 本（m3Graph と、③-3 の下の「位相変化」で使う）。o：{ xf, yf（壁の所の画素）, k（1 cm の画素）, L, Rm, e, A, W, sm } */
function m3Strip(ctx, q, G, o) {
  var xf = o.xf, yf = o.yf, k = o.k, L = o.L, Rm = o.Rm, e = o.e, A = o.A, W = o.W, sm = o.sm, xl = o.xl || 0;
  var rise = Rm * Math.pow(Math.cos(q.th), 2), c = Math.sqrt(1 - rise * rise / L / L), sg = q.up ? -1 : 1, X = function (r) { return xf + r * k * c; }, B = function (r) { return yf + sg * r * k * rise / L; }, half = q.lam / 2, m, r0, r1;
  /* 帯。半波長ごとに色を変える。bare：波の線だけを描く */
  ctx.save(); ctx.strokeStyle = '#cfc8bb'; ctx.lineWidth = 1;
  if (!q.bare) for (m = Math.floor((q.a - q.d0) / half + 1e-9); (r0 = Math.max(q.a, q.d0 + m * half)) < q.b - 1e-9; m++) { r1 = Math.min(q.b, q.d0 + (m + 1) * half); ctx.fillStyle = m % 2 ? '#fff' : q.bg || '#f5ecdd'; ctx.beginPath(); ctx.moveTo(X(r0), B(r0) - e); ctx.lineTo(X(r1), B(r1) - e); ctx.lineTo(X(r1), B(r1) + e); ctx.lineTo(X(r0), B(r0) + e); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore(); dotted(ctx, X(q.a), B(q.a), X(q.b), B(q.b), 'rgba(20,23,28,.7)', [5, 4]);
  var xm = X((q.a + q.b) / 2), ym = B((q.a + q.b) / 2);
  if (q.name) label(ctx, q.name, clamp(xm, xl + 70, xl + W - 70), ym - e - 15, { size: sm ? 12 : 14, bold: true, color: q.col || COL.ink });
  if (!q.off) {
    var p = []; for (m = 0; m <= 220; m++) { r0 = q.a + (q.b - q.a) * m / 220; p.push({ x: X(r0), y: B(r0) - A * G.f(clamp(r0, q.a + 1e-9, q.b - (q.a < 0 ? 1e-9 : 0)), q) }); } polyLine(ctx, p, q.wcol || M3C.sel, 3.2, q.dash);
    if (q.a < 0 && Math.abs(q.a - q.d0) < 1e-6) srcDot(ctx, p[0].x, p[0].y);
    if (q.dim) { var mr = (q.a + q.b) / 2, u = { x: X(mr - half), y: B(mr - half) + e + 9 }, v = { x: X(mr + half), y: B(mr + half) + e + 9 }, D = Math.hypot(v.x - u.x, v.y - u.y), ux = (v.x - u.x) / D, uy = (v.y - u.y) / D; axisArrow(ctx, u.x + ux * D / 2, u.y + uy * D / 2, v.x, v.y, '#14171c'); axisArrow(ctx, u.x + ux * D / 2, u.y + uy * D / 2, u.x, u.y, '#14171c'); sym(ctx, 'λ', xm - (q.sub ? 2 : 0), ym + e + 24, { size: 16, sub: q.sub }); }
  }
}
/* ---------- 射線上の波の進み方（図のすぐ下。「射線上の波の進み方」を押したときだけ。2026-12-28 千葉さん） ----------
   ②-2 の「点 P での波の重なり方」と同じ見せ方：射線に沿った帯を、壁（境界）の所で折って描く。帯のかたむきは、射線の向きに合わせて変える（実際の角より、ゆるく描く）。変位は、いつもたて向き
   G：{ h（壁の前後に出す道のり）, seg：[{ a, b, lam, d0, th（法線となす角）, up（上へもどる）, name, bg, off, dim, sub }], f(r) → 変位, amp（変位の最大）, wallName, wallCol } */
function m3Graph(s) {
  if (!s.gcv || !s.gcv.offsetParent) return;
  var W = Math.max(240, Math.floor(s.gbox.clientWidth - parseFloat(getComputedStyle(s.gbox).paddingLeft) * 2)), sm = W < 480, G = s.def.graph(s), a = sm ? 22 : 30, e = a + 5, A = a / (G.amp || 1), Rm = sm ? 50 : G.two ? 62 : 82, H = (G.two ? 2 : 1) * Rm + 2 * e + (G.memo ? 96 : 74), ctx = prep(s.gcv, W, H), L = Math.min(W / 2 - 14, 380), xf = W / 2, yf = 34 + Rm + e, k = L / G.h;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  G.seg.forEach(function (q) { m3Strip(ctx, q, G, { xf: xf, yf: yf, k: k, L: L, Rm: Rm, e: e, A: A, W: W, sm: sm }); });
  var wc = G.wallCol; polyLine(ctx, [{ x: xf, y: yf - e - 12 }, { x: xf, y: yf + e + 6 }], wc || '#14171c', wc ? 5 : 2, wc ? null : [6, 4]); label(ctx, G.wallName, xf, yf + e + 19, { size: sm ? 12 : 13, bold: true, color: wc ? '#5d4425' : COL.ink });
  if (G.memo) label(ctx, G.memo, xf + L / 2, H - 12, { size: sm ? 11.5 : 13, bold: true, color: '#c0392b' });
}

/* ---------- ③ の節に共通のしくみ ---------- */
function m3Def(o) {
  return Object.assign({
    mode: 'mode3', noReal: true, strobe: false, baseRate: 0.1,
    onChanged: function () { return 'keepT'; },
    tEnd: function () { return M3.tEnd; },
    tFmt: function (t) { return fmt(t, 2) + ' s'; },
    cyf: function () { return 0.5; },
    height: function (s, w) { return m3Geo(w, s).h; },
    onDefaults: function (s) { if (s.b1r) s.b1r.classList.add('pushme'); if (o.segGlow) s.wSeg.classList.add('pushseg'); m3Sync(s); s.resize(); },
    afterBuild: function (s) {
      s.L.closest('.sec').classList.add('m3sec');
      if (o.top) { s.kRow = el('div', 'kindrow'); s.L.insertBefore(s.kRow, s.L.querySelector('.ctrls')); o.top(s, s.kRow); }
      s.dr = el('div'); s.wSeg = segBtns(s.dr, '波面・射線の表示', o.seg, function () { return s.show; }, function (x) { s.show = x; s.wSeg.classList.remove('pushseg'); m3Sync(s); s.draw(); }); if (o.segGlow) s.wSeg.classList.add('pushseg');
      if (o.graph) s.b1r = m3Chk(s.dr, s, 'one', '射線上の波の進み方', function () { s.b1r.classList.remove('pushme'); }); if (s.b1r) s.b1r.classList.add('pushme');
      if (o.extra) o.extra(s, s.dr);
      viewPanel(s, [['波面と射線', [s.wSeg]]].concat(o.groups ? o.groups(s) : []));
      slowNote(s, o.note || '※ 実際の約 1/10 の速さで描いている。白い線は、山の波面。');
      s.R.innerHTML = ''; if (o.graph) { s.gbox = el('div', 'qcard ppbox', mathify('<p class="qt">' + o.gTitle + '</p>')); s.gcv = el('canvas', 'ppcv'); s.gcv.setAttribute('aria-label', '射線上の波の進み方（1 次元）'); s.gbox.appendChild(s.gcv); s.L.querySelector('.slownote').insertAdjacentElement('afterend', s.gbox); }
      s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
      if (o.low) { s.Rlow = el('div', 'rdyn'); s.R.appendChild(s.Rlow); }
      if (o.defTop) { s.varbox.classList.add('withdef'); s.varbox.appendChild(s.bDef); }      /* 「すべて最初…」を、スライダーの右に */
      if (o.credit) s.R.appendChild(el('div', 'm4hcredit', o.credit));
      m3Sync(s); (o.bind || m3Bind)(s);
    },
    draw: function (s, ctx, W, H) {
      var g = m3Geo(W, s); ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, g.h, 12); ctx.clip(); o.pic(s, ctx, g); ctx.restore(); m3Graph(s);
    }
  }, o);
}
/* 射線上の 1 次元の波を、水面の図の中のオレンジの射線に重ねて描く（②-2 の m2Over と同じ見せ方。2026-12-30 千葉さん）。変位は、射線に垂直な向き。式は、下の帯の図と同じ G.f */
function m3Over(s, ctx, g, pts, on) {
  var G = s.def.graph(s), X = m3X(g), Y = m3Y(g), a = clamp(g.S * 0.34, 9, 15) / (G.amp || 1), O = pts[1];
  [[0, 1], [1, 2]].forEach(function (k, n) {
    if (!on[n]) return; var A = pts[k[0]], B = pts[k[1]], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, r0 = n ? 0 : -L, r1 = n ? Math.min(L, 14) : 0, nx = uy, ny = ux, c = [], N = Math.ceil((r1 - r0) * 30);
    if (ny > 1e-6 || (Math.abs(ny) <= 1e-6 && nx > 0)) { nx = -nx; ny = -ny; }
    for (var i = 0; i <= N; i++) { var r = r0 + (r1 - r0) * i / N, h = a * G.f(clamp(r, r0, r1 - (n ? 0 : 1e-9))); c.push({ x: X(O[0] + r * ux) + nx * h, y: Y(O[1] + r * uy) + ny * h }); }
    polyLine(ctx, c, 'rgba(255,255,255,.92)', 6.4); polyLine(ctx, c, M3C.sel, 3.2);
  });
}
/* 射線の上の波は、「射線上の波の進み方」を押しているときだけ */
/* 「屈折」と「全反射」の境目を、臨界角（sin θ₁ = v₁/v₂）の位置に置く */
function m3IBand(s) {
  if (!s.band) return; var q = m33q(s), vd = s.sl.i.vd, r = q.v1 / q.v2, f = r < 1 ? (Math.asin(r) / RAD - vd.min) / (vd.max - vd.min) : 1; s.band.classList.toggle('t3', f < 1); s.band.style.setProperty('--c', f.toFixed(4));
}
function m3Sync(s) { if (s.wSeg) s.wSeg.sync(); if (s.b1r) setChk(s.b1r, s.one); if (s.gbox) s.gbox.style.display = s.one ? '' : 'none'; if (s.def.sync) s.def.sync(s); }
/* 射線：近くを押すと選ぶ。そのままドラッグで動かす。def.rays(s) → [{ v（値）, pts, sel }]、def.rayAt(s, x, y, leg) → 値、def.setRay(s, v) */
function m3Bind(s) {
  var cv = s.cv, on = null, last = null, leg = 0, off = 0, moved = false;
  var pos = function (ev) { var r = cv.getBoundingClientRect(), g = m3Geo(s.W, s); return { x: (ev.clientX - r.left - g.cx) / g.S, y: (g.cy - ev.clientY + r.top) / g.S, S: g.S }; };
  var near = function (p) {
    var best = null; if (!s.one) return null; m3Show(s).forEach(function (r) { for (var i = 0; i + 1 < r.pts.length; i++) { var a = r.pts[i], b = r.pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((p.x - a[0]) * dx + (p.y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(p.x - a[0] - u * dx, p.y - a[1] - u * dy) * p.S - (r.sel ? 6 : 0); if (!best || d < best.d) best = { d: d, r: r, leg: i }; } });
    return best && best.d < 16 ? best : null;
  };
  var set = function (v) { s.def.setRay(s, v); s.syncSliders(true); s.draw(); s.renderRight(); }, d3 = function () { return s.dim === 3; };
  cv.addEventListener('touchstart', function (ev) { if (ev.touches.length !== 1 || d3()) return; var n = near(pos(ev.touches[0])); if (n && n.r.sel) ev.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', function (ev) {
    ev.stopImmediatePropagation(); last = { x: ev.clientX, y: ev.clientY }; moved = false; if (d3()) { on = 'cam'; cv.setPointerCapture(ev.pointerId); return; }
    var p = pos(ev), n = near(p); if (!n) return; if (ev.pointerType === 'touch' && !n.r.sel) { on = 'tap'; return; }
    leg = n.leg; if (!n.r.sel) set(n.r.v); on = 'ray'; off = s.def.rayAt(s, p.x, p.y, leg) - n.r.v; if (!isFinite(off)) off = 0; cv.setPointerCapture(ev.pointerId); ev.preventDefault();
  }, true);
  cv.addEventListener('pointermove', function (ev) {
    ev.stopImmediatePropagation(); if (!on) { cv.style.cursor = d3() ? 'grab' : near(pos(ev)) ? 'grab' : 'default'; return; }
    if (Math.hypot(ev.clientX - last.x, ev.clientY - last.y) > 4) moved = true;
    if (on === 'ray') { var p = pos(ev), v = s.def.rayAt(s, p.x, p.y, leg); if (isFinite(v)) set(v - off); }
    if (on === 'cam') { s.cam.az = (s.cam.az - (ev.clientX - last.x) * 0.32 + 540) % 360 - 180; s.cam.el = clamp(s.cam.el - (ev.clientY - last.y) * 0.26, M2EL, 88); last = { x: ev.clientX, y: ev.clientY }; m3Sync(s); s.draw(); }
  }, true);
  cv.addEventListener('pointerup', function (ev) { ev.stopImmediatePropagation(); if (on === 'tap' && !moved) { var n = near(pos(ev)); if (n) set(n.r.v); } on = null; }, true);
  cv.addEventListener('pointercancel', function (ev) { ev.stopImmediatePropagation(); on = null; }, true);
}
function m3Chk(host, s, k, name, fn) { var b = el('button', 'b chkb ovb', name); b.type = 'button'; b.addEventListener('click', function () { s[k] = !s[k]; if (fn) fn(); m3Sync(s); s.draw(); s.renderRight(); }); host.appendChild(b); return b; }
/* 射線の並び。base：もとからある射線の位置、cur：選んだ射線。近い射線は重ねない */
function m3List(base, cur, gap, pts) { var o = base.filter(function (b) { return Math.abs(b - cur) > gap; }).map(function (b) { return { v: b, pts: pts(b) }; }); o.push({ v: cur, pts: pts(cur), sel: true }); return o; }
/* 描く射線：「射線」「両方」のときは全部、「射線上の波の進み方」だけのときはオレンジの 1 本。オレンジは「射線上の波の進み方」のときだけ */
function m3Show(s) { var rs = s.def.rays(s), all = s.show === 'r' || s.show === 'b'; if (!all && !s.one) return []; if (!all) return rs.slice(-1); if (!s.one) rs.forEach(function (r) { r.sel = false; }); return rs; }
/* 数式の上のシンプルな図（SVG）。角の弧の色は、左の図と同じ */
function m3FigArc(x, y, R, a0, a1, col) { var p = function (a) { return (x + R * Math.sin(a)).toFixed(1) + ' ' + (y - R * Math.cos(a)).toFixed(1); }; return '<path d="M' + p(a0) + 'A' + R + ' ' + R + ' 0 0 1 ' + p(a1) + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>'; }      /* 角は、真上から右回り */
function m3FigArrow(x, y, a) { return '<path d="M0 -8L5.5 6L-5.5 6Z" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (a / RAD).toFixed(1) + ')" fill="#14171c"/>'; }
function m3FigSym(x, y, s, sub, an, col) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" class="fs" text-anchor="' + (an || 'middle') + '"' + (col ? ' style="fill:' + col + '"' : '') + '>' + s + (sub ? '<tspan class="fb" dy="4">' + sub + '</tspan>' : '') + '</text>'; }
function m32Fig() {
  var x = 150, y = 138, a = 40 * RAD, L = 128, s = Math.sin(a), c = Math.cos(a), ln = function (d) { return '<path d="M' + x + ' ' + y + 'L' + (x + d * L * s).toFixed(1) + ' ' + (y - L * c).toFixed(1) + '" stroke="#14171c" stroke-width="2.4"/>'; };
  return '<svg class="lawfig" viewBox="0 0 300 164" role="img" aria-label="入射波と反射波、法線と角 θ・θ′ の図"><path d="M' + x + ' 20V' + y + '" stroke="#14171c" stroke-width="1.4" stroke-dasharray="5 4"/>' + ln(-1) + ln(1) + '<path d="M28 ' + y + 'H272" stroke="#14171c" stroke-width="2.6"/>' +
    m3FigArrow(x - L * 0.52 * s, y - L * 0.52 * c, Math.PI - a) + m3FigArrow(x + L * 0.62 * s, y - L * 0.62 * c, a) + m3FigArc(x, y, 42, -a, 0, M3C.i) + m3FigArc(x, y, 42, 0, a, M3C.j) +
    m3FigSym(x - 19, y - 48, 'θ', '', '', M3C.i) + m3FigSym(x + 20, y - 48, 'θ′', '', '', M3C.j) + '<text x="150" y="13" text-anchor="middle">法線</text><text x="82" y="96" text-anchor="end">入射波</text><text x="218" y="96">反射波</text><text x="272" y="156" text-anchor="end">境界面</text></svg>';
}
function m33Fig(rev) {      /* 速い → 遅い：θ₁ 45°・θ₂ 30°、逆向き：θ₁ 30°・θ₂ 45° */
  var x = 150, y = 96, H = 84, a = (rev ? 30 : 45) * RAD, b = (rev ? 45 : 30) * RAD, ta = Math.tan(a), tb = Math.tan(b), q = function (X, Y, an, n) { return '<text x="' + X.toFixed(1) + '" y="' + Y + '" class="fs" text-anchor="' + an + '">v<tspan class="fb" dy="4">' + n + '</tspan><tspan dy="-4">, λ</tspan><tspan class="fb" dy="4">' + n + '</tspan><tspan dy="-4">, f</tspan></text>'; };
  return '<svg class="lawfig" viewBox="0 -18 300 202" role="img" aria-label="媒質 1 と媒質 2 の境界での屈折。入射波・屈折波・法線、角 θ₁・θ₂ と、それぞれの速さ・波長・振動数"><rect x="0" y="0" width="300" height="' + (rev ? 96 : 184) + '" fill="' + (rev ? '#dfe4ee' : '#f7f7f5') + '"/><rect x="0" y="' + y + '" width="300" height="88" fill="' + (rev ? '#f7f7f5' : '#dfe4ee') + '"/>' +
    '<path d="M' + x + ' 2V180" stroke="#14171c" stroke-width="1.4" stroke-dasharray="5 4"/><path d="M' + (x - H * ta).toFixed(1) + ' ' + (y - H) + 'L' + x + ' ' + y + 'L' + (x + H * tb).toFixed(1) + ' ' + (y + H) + '" fill="none" stroke="#14171c" stroke-width="2.4"/><path d="M0 ' + y + 'H300" stroke="#14171c" stroke-width="2.2"/>' +
    m3FigArrow(x - 50 * ta, y - 50, Math.PI - a) + m3FigArrow(x + 56 * tb, y + 56, Math.PI - b) + m3FigArc(x, y, 36, -a, 0, M3C.i) + m3FigArc(x, y, 36, Math.PI - b, Math.PI, M3C.r) +
    m3FigSym(x - 50 * Math.sin(a / 2) - 1, y - 50 * Math.cos(a / 2) + 5, 'θ', '1', '', M3C.i) + m3FigSym(x + 52 * Math.sin(b / 2) + 1, y + 52 * Math.cos(b / 2) + 5, 'θ', '2', '', M3C.r) +
    q(x - 57 * ta - 10, 53, 'end', 1) + q(x + 76 * tb + 10, y + 73, 'start', 2) + '<text x="150" y="-4" text-anchor="middle">法線</text><text x="' + (x - 76 * ta - 8).toFixed(1) + '" y="32" text-anchor="end">入射波</text><text x="' + (x + 56 * tb + 14).toFixed(1) + '" y="' + (y + 51) + '">屈折波</text><text x="8" y="' + (y - 8) + '">媒質 1</text><text x="8" y="' + (y + 19) + '">媒質 2</text></svg>';
}
function m3Now(html) { return '<p class="qnow"><span class="qtag now">この図</span>' + html + '</p>'; }

/* =====================================================================
   塗った水面（①-1・③-1 の 3 次元で共通）。変位 u = sin{2π(t/T − r/λ)}、波が着くまで（t < r/v）は 0
   ・p：{ cam, t }（計算した距離を p の中に覚える）、g：{ W, h, S, cx, cy }、o：{ key, lam, T, v, r(x, y) → 波源からの道のり }
   ・返す関数 (x, y) → 画面の点（水面の上）
   ===================================================================== */
var SEA_Z = 0.30;                                          /* 変位 1 の高さ〔cm〕 */
function seaSolid(p, ctx, g, o) {
  var e = m2SolidGeo(g.W, g, p.cam), k = TAU / o.lam; e.Z = SEA_Z;
  m2Water3(p, ctx, g.W, g, e, { key: [o.key, g.S, p.play ? 1 : 0].join(), half: false, amp: 1, lam: o.lam, T: o.T, arr: true, st: p.play ? 2.1 : Math.max(1.5, g.W / 370), fn: function (x, y) { var r = o.r(x, y); _wc = Math.cos(r * k); _ws = Math.sin(r * k); _wk = r / o.v; } });
  return function (x, y) { var r = o.r(x, y); return m2SolidPt(e, x, y, p.t * o.v < r ? 0 : Math.sin(TAU * (p.t / o.T - r / o.lam))); };
}
/* 波源を通る横の線（y = 0）の上の波。オレンジ */
function seaCut(ctx, g, P, col) { var c = [], R = Math.hypot(g.W, g.h * 2.3) / g.S / 2 + 0.5; for (var i = 0; i <= 240; i++) c.push(P(-R + 2 * R * i / 240, 0)); polyLine(ctx, c, 'rgba(255,255,255,.85)', 6); polyLine(ctx, c, col, 3.2); }

/* =====================================================================
   ③-1 波の進み方 〜波面と射線〜（2026-12-27 千葉さん。左右の列をまとめ、4 つの図を並べる）
   ・図 k：0 ＝ 2 次元・球面波、1 ＝ 2 次元・平面波、2 ＝ 3 次元・球面波、3 ＝ 3 次元・平面波。波源はどれも図のまん中
   ・平面波は、まっすぐな波源から左右の両方へ進む（千葉さんの図）。道のりは |x|
   ===================================================================== */
var M31 = { cam: [[0, 38], [-9, 46]], mx: 12, mt: 12, mb: 50 };      /* cam：最初の向き [az, el]。球面波は正面、平面波は少し回す（2026-12-27 千葉さんの画像から読み取った角度） */
var M31N = ['2 次元：球面波（点の波源）', '2 次元：平面波（棒状の波源）', '3 次元：球面波（点の波源）', '3 次元：平面波（棒状の波源）'];
var M31F = { z: 0.12, t: 4.0 };      /* 「十分遠くで平面波になる様子」：2 次元・球面波の図を z 倍に縮小する。t：波が図のはしまで広がるのを待つ時間〔s〕（周期の 40 倍なので、位相は変わらない） */
function m31Z(s, k) { return k === 0 && s.fz || 1; }
function m31R(pl, x, y) { return pl ? Math.abs(x) : Math.hypot(x, y); }                          /* 波源からの道のり */
function m31RS(x, y) { return Math.hypot(x, y); }
function m31RP(x) { return Math.abs(x); }
function m31U(r, t) { return t * M3.v < r ? 0 : Math.sin(TAU * (t / M3.T - r / M3.lam)); }
function m31Geo(s, k) {
  var w = Math.max(200, Math.floor(s.pcv[k].parentNode.clientWidth)), W = w - 2 * M31.mx, h = Math.round(clamp(W * 0.58, 200, window.innerHeight < 560 ? 220 : 330));
  return { w: w, H: h + M31.mt + M31.mb, W: W, h: h, S: Math.min(W / 13, h / 7.4) * m31Z(s, k), cx: W / 2, cy: h / 2 };
}
/* 射線の右はし・左はし。v：球面波は角、平面波は [向き ±1, 高さ] */
function m31Ray(s, pl, v, Z) { var L = 9 / (Z || 1) + 1; return pl ? [[0, v[1]], [v[0] * L * 1.2, v[1]]] : [[0, 0], [L * Math.cos(v), L * Math.sin(v)]]; }
function m31Rays(s, pl, Z) {
  var o = [], k; if (s.show === 'f') return o;
  if (pl) for (k = -2; k <= 2; k++) o.push(m31Ray(s, 1, [1, k * 1.3]), m31Ray(s, 1, [-1, k * 1.3])); else for (k = 0; k < 12; k++) o.push(m31Ray(s, 0, k / 12 * TAU - Math.PI + Math.PI / 12, Z)); return o;
}
DEFS.m3s1 = m3Def({
  id: 'm3s1', num: 1,
  title: '波の進み方　〜波面と射線〜', short: '波の進み方 〜波面と射線〜',
  desc: '同じ位相の点をつらねた面を<b>波面</b>、波の進む向きを示す線を<b>射線</b>という。<span class="todo">スタートを押して、球面波と平面波の波面を比べよう。次に「射線」を出し、波面との関係を見よう。</span>',
  vars: [],
  seg: [['f', '波面'], ['r', '射線'], ['b', '両方']],
  init: function (s) { s.show = 'f'; s.fl = [false, false]; s.far = false; s.fz = 1; if (s.pn) m31Cam0(s); },
  height: function () { return 8; },
  sync: function (s) {
    if (!s.pcv) return;
    s.bFl.forEach(function (b, i) { b.textContent = s.fl[i] ? '1 次元を消す' : '1 次元を表示'; b.setAttribute('aria-pressed', s.fl[i] ? 'true' : 'false'); });
    s.bFl[0].style.visibility = s.far ? 'hidden' : ''; s.bFar.innerHTML = s.far ? 'もとの大きさに<br>もどす' : '十分遠くで<br>平面波になる様子'; s.bFar.setAttribute('aria-pressed', s.far ? 'true' : 'false');
    s.bTp.forEach(function (b, i) { var top = m31Top(s.pn[i + 2]); b.textContent = top ? '3 次元にする' : '2 次元にもどす'; });
  },
  bind: m31Bind,
  draw: function (s) { if (s.pcv) [0, 1, 2, 3].forEach(function (k) { if (!s.pcv[k].parentNode.clientWidth) return; s.skip[k] = s.playing && !m31Seen(s.pcv[k]); if (!s.skip[k]) m31Draw(s, k); }); },      /* 再生中は、画面に見えている図だけを描く（軽くする） */
  right: function (s, R) {
    R.innerHTML = mathify('<div class="qcard"><p class="qt">波面と射線</p><p class="keybox">波面と射線は、いつも垂直</p><p>波源から十分に遠い所では、球面波の波面の一部は平面とみなせる。</p></div>' +
      '<div class="qcard"><p><b>球面波</b>：点の波源から出る波。波面は、波源を中心とする球面（水面では円）になる。</p>' +
      '<p><b>平面波</b>：波面が平面になる波（水面では直線）。射線はどれも平行になる。</p></div>');
  }
});
function m31Seen(c) { var r = c.getBoundingClientRect(); return r.bottom > -40 && r.top < window.innerHeight + 40; }
function m31Top(p) { return p.cam.el > 89 && p.cam.az === 0; }
function m31Cam0(s) { [0, 1].forEach(function (i) { s.pn[i + 2].cam.az = M31.cam[i][0]; s.pn[i + 2].cam.el = M31.cam[i][1]; }); }
/* 図の部品を作る。操作の下に 4 つの図、いちばん下に説明のカード */
function m31Bind(s) {
  s.L.closest('.sec').classList.add('flat31'); 
  s.cv.style.display = 'none'; s.cw.classList.add('bare'); s.tri = el('div', 'tri3 two m31'); s.cw.appendChild(s.tri);
  var pb = s.L.querySelector('.playbar'); pb.classList.add('oneline'); pb.appendChild(s.L.querySelector('.vpanel')); pb.appendChild(s.bDef);      /* 「表示」と「すべて最初」を、時間バーの右に（2026-12-28 千葉さん） */
  ['', '球面波（点の波源）', '平面波（棒状の波源）'].forEach(function (n, i) { s.tri.appendChild(el('div', 'm31h' + (i ? '' : ' cor'), n)); });      /* 3 × 3 の表：横 1 列目は波の種類、縦 1 列目は次元 */
  s.bFl = []; s.bTp = []; s.skip = [];
  window.addEventListener('scroll', function () { s.pcv.forEach(function (c, k) { if (s.skip[k] && c.parentNode.clientWidth && m31Seen(c)) { s.skip[k] = false; m31Draw(s, k); } }); }, { passive: true });      /* 止めたあとに見えてきた図 */
  s.pn = [0, 1, 2, 3].map(function (k) { return { cam: k > 1 ? { az: 0, el: 38 } : null, t: 0 }; }); m31Cam0(s);
  s.pcv = M31N.map(function (n, k) {
    if (k % 2 === 0) s.tri.appendChild(el('div', 'm31r', k ? '3 次元' : '2 次元'));
    var b = el('div', 'tribox hasflat'); b.appendChild(el('p', 'triname', n)); if (!k) { s.bFar = el('button', 'b farb'); s.bFar.type = 'button'; s.bFar.addEventListener('click', function () { m31Far(s, !s.far); }); b.appendChild(s.bFar); } var c = el('canvas'); c.id = 'cv_m3s1_' + (k + 1); c.setAttribute('aria-label', n); b.appendChild(c); s.tri.appendChild(b);
    var e = el('button', 'b flatb'); e.type = 'button'; b.appendChild(e);
    if (k < 2) { s.bFl.push(e); e.addEventListener('click', function () { s.fl[k] = !s.fl[k]; m3Sync(s); s.draw(); }); }
    else { s.bTp.push(e); e.addEventListener('click', function () { var p = s.pn[k], top = m31Top(p); p.cam.az = top ? M31.cam[k - 2][0] : 0; p.cam.el = top ? M31.cam[k - 2][1] : 90; m3Sync(s); s.draw(); }); attachCam(c, s.pn[k].cam, function () { m3Sync(s); s.draw(); }, M2EL); dragNote(b); }
    return c;
  });
  m3Sync(s);
}
/* 「十分遠くで平面波になる様子」：図 1 を、なめらかに縮小する・もどす */
function m31Far(s, on) {
  var a = s.fz, b = on ? M31F.z : 1, t0 = null, D = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650, id = s._fa = (s._fa || 0) + 1; s.far = on; if (on) s.fl[0] = false; m3Sync(s);
  var f = function (now) { if (s._fa !== id || s.far !== on) return; if (t0 === null) t0 = now; var u = D ? clamp((now - t0) / D, 0, 1) : 1, e = u * u * (3 - 2 * u); s.fz = u >= 1 ? b : Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * e); m31Draw(s, 0); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function m31Draw(s, k) {
  var G = m31Geo(s, k), pl = k % 2, d3 = k > 1, p = s.pn[k], ctx = prep(s.pcv[k], G.w, G.H), g = G, X = m3X(g), Y = m3Y(g), rf = s.t * M3.v, u = Math.sin(TAU * s.t / M3.T), far = Math.min(rf, 18), rs = m31Rays(s, pl, m31Z(s, k)), i, thin = [], wide = k === 0 && s.far; p.t = s.t; p.play = s.playing;      /* 再生中は、立体の水面を少しあらく計算する（軽くする） */
  ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, G.w, G.H); ctx.save(); ctx.translate(M31.mx, M31.mt); ctx.beginPath(); ctx.roundRect(0, 0, g.W, g.h, 10); ctx.clip();
  var bar = function (a, b) { polyLine(ctx, [a, b], '#fff', 11 + 4 * u); polyLine(ctx, [a, b], '#14171c', 7.5 + 4 * u); }, one = s.fl[k % 2];
  if (d3) {
    var P = seaSolid(p, ctx, g, { key: pl, lam: M3.lam, T: M3.T, v: M3.v, r: pl ? m31RP : m31RS });
    if (s.show !== 'r') m3Crests(s.t, M3.T, M3.lam, 0.05, far).forEach(function (d) {
      var c = []; if (pl) { [1, -1].forEach(function (sg) { polyLine(ctx, [P(sg * d, -40), P(sg * d, 40)], M3C.front, 2.2); }); return; }
      for (i = 0; i <= 96; i++) c.push(P(d * Math.cos(TAU * i / 96), d * Math.sin(TAU * i / 96))); polyLine(ctx, c, M3C.front, 2.2);
    });
    rs.forEach(function (r) {
      var a = r[0], b = r[1], c = []; for (i = 0; i <= 60; i++) c.push(P(a[0] + (b[0] - a[0]) * i / 60, a[1] + (b[1] - a[1]) * i / 60));
      thin.push(c);
    });
    if (thin.length) { ctx.save(); ctx.strokeStyle = M3C.ray; ctx.lineWidth = 1.7; ctx.beginPath(); thin.forEach(function (c) { c.forEach(function (v, j) { if (j) ctx.lineTo(v.x, v.y); else ctx.moveTo(v.x, v.y); }); }); ctx.stroke(); ctx.restore(); }
    if (one) seaCut(ctx, g, P, WCOL.cut);      /* オレンジの線は「1 次元を表示」のときだけ */
    if (pl) bar(P(0, -40), P(0, 40)); else { var o = P(0, 0); if (m31Top(p)) srcTop(ctx, o.x, o.y, u, 0.9); else srcDot(ctx, o.x, o.y); }
  } else if (wide) {
    var R9 = Math.hypot(g.W, g.h) / 2 / g.S; m3Field(p, ctx, g, M3.T, { key: 'far', amp: 1.15, step: g.S < 12 ? 1 : 2, fn: function (x, y) { var a = TAU * Math.hypot(x, y) / M3.lam; _wc = Math.cos(a); _ws = Math.sin(a); } });      /* 波が図のはしまで広がったあと */
    if (s.show !== 'r') { ctx.save(); ctx.strokeStyle = M3C.front; ctx.lineWidth = clamp(g.S / 20, 0.9, 2.2); m3Crests(s.t + M31F.t, M3.T, M3.lam, 0.05, R9).forEach(function (d) { ctx.beginPath(); ctx.arc(X(0), Y(0), d * g.S, 0, TAU); ctx.stroke(); }); ctx.restore(); }
    rs.forEach(function (r) { m3Ray(ctx, g, r, false); }); m3Heads(ctx, g, rs.map(function (r) { return { a: r[0], b: r[1] }; }), [0, 0]); srcTop(ctx, X(0), Y(0), u, 0.6); m2Pill(ctx, '波源', X(0), Y(0) + 20, 12, '#14171c');
    if (s.fz < 0.2) {
      var bw = clamp(g.W * 0.13, 40, 66), bh = clamp(g.h * 0.26, 54, 84), bx = g.W - bw - 7, by = g.h / 2 - bh / 2; ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6.5; ctx.strokeRect(bx, by, bw, bh); ctx.strokeStyle = '#d2261f'; ctx.lineWidth = 3.2; ctx.strokeRect(bx, by, bw, bh); ctx.restore();
      m2Pill(ctx, '平面波に近い', g.W - 58, by + bh + 17, 13.5, '#b3271e'); m2Pill(ctx, '約 1/8 に縮小（波が広がったあと）', 112, g.h - 15, 11.5, '#14171c');
    }
  } else {
    m3Wave(p, ctx, g, [pl, g.S].join(), [function (x, y) { return [1, m31R(pl, x, y) / M3.v]; }], 1.15);
    if (s.show !== 'r') m3Crests(s.t, M3.T, M3.lam, 0.05, Math.min(rf, 24)).forEach(function (d) {
      ctx.save(); ctx.strokeStyle = M3C.front; ctx.lineWidth = 2.2; if (pl) [1, -1].forEach(function (sg) { ctx.beginPath(); ctx.moveTo(X(sg * d), 0); ctx.lineTo(X(sg * d), g.h); ctx.stroke(); }); else ringIn(ctx, X(0), Y(0), d * g.S, g.h / 2 + 4); ctx.restore();
    });
    if (one) { ctx.save(); ctx.strokeStyle = WCOL.cut; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(g.W, Y(0)); ctx.stroke(); ctx.restore(); }
    rs.forEach(function (r) {
      m3Ray(ctx, g, r, false); if (s.show !== 'b') return;
      var a = r[0], b = r[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; m3Crests(s.t, M3.T, M3.lam, 0.8, Math.min(L, rf)).forEach(function (d) { m3Right(ctx, g, a[0] + ux * d, a[1] + uy * d, ux, uy, false); });
    });
    if (pl) [1, -1].forEach(function (sg) { m3Heads(ctx, g, rs.filter(function (r) { return r[1][0] * sg > 0; }).map(function (r) { return { a: r[0], b: r[1] }; })); }); else m3Heads(ctx, g, rs.map(function (r) { return { a: r[0], b: r[1] }; }), [0, 0]);
    var A = 32, F = function (x) { return m31U(Math.abs(x - g.cx) / g.S, s.t); }, fY = function (v) { return Y(0) - v * A; };
    if (pl) bar({ x: X(0), y: -12 }, { x: X(0), y: g.h + 12 });
    if (s.fl[k]) { plotF(ctx, F, 0, g.W, fY, 'rgba(255,255,255,.9)', 7); plotF(ctx, F, 0, g.W, fY, WCOL.cut, 3.4); m2Pill(ctx, '断面で見ると', 50, Y(0) - A - 14, 12.5, '#a8560a'); srcDot(ctx, X(0), fY(u)); }
    else if (!pl) srcTop(ctx, X(0), Y(0), u, 0.9);
    if (pl) { m2Pill(ctx, '波の進む向き ←', 62, 18, 12, '#0f5aa8'); m2Pill(ctx, '→ 波の進む向き', g.W - 62, 18, 12, '#0f5aa8'); }
    m2Pill(ctx, '波源', X(0) + (pl ? 28 : 0), pl ? g.h - 16 : Y(0) + (s.fl[k] ? A + 16 : 25), 12, '#14171c');
  }
  ctx.restore();
}
/* =====================================================================
   ③-3・③-4 に共通：幅のある平面波（2026-12-27 作り直し）
   スタートを押すと、静かな水面に、左上から平面波が 6 波分だけ進んできて、壁ではね返る（境界で曲がる）。線は、ボタンで後から重ねる。
   千葉さんの水波の動画と同じ：波面は画面いっぱいに広く、波の列が通りすぎると、反射波（屈折波）だけが残る（2026-12-27）
   ・道のり：入射波 d = x sin i − y cos i、反射波 d = x sin i + y cos i、屈折波 d₂ = x sin r − y cos r（どれも壁・境界の原点から）
   ・着く時刻：τ = (d − d0)/v₁。屈折波は τ = d₂/v₂ − d0/v₁（境界で同じ時刻になる：sin i/v₁ = sin r/v₂）。d0：図に入ってくる所の道のり
   ・波の列の長さは M3.N 波分。最後の波が通ったあとは変位 0
   ===================================================================== */
/* h：選んだ射線を動かせる幅の半分（波面に沿った長さ）、d0：波が最初に入ってくる左上のかどの道のり */
function m3Beam(g, i) {
  var si = Math.sin(i), ci = Math.cos(i), yT = g.cy / g.S, y0 = g.y0 || yT, vx = g.W / g.S / 2; return { si: si, ci: ci, h: (vx - 0.4) * ci, d0: -vx * si - y0 * ci + Math.max(0.6, Math.min(4.4, 0.8 * y0) * si * ci), yT: yT, vx: vx };
}
/* まっすぐな波源（棒。③-1 の平面波と同じ）。左上のかどを横切る、波面に平行な線の上に置く。棒は図の外まで続いている（2026-12-28 千葉さん） */
function m3Bar(s, ctx, g, b, T) {
  var X = m3X(g), Y = m3Y(g), u = s.t < M3.N * M3.T - 1e-9 ? Math.sin(TAU * s.t / M3.T) : 0, c = m3Clip([b.d0 * b.si - 40 * b.ci, -b.d0 * b.ci - 40 * b.si], [b.d0 * b.si + 40 * b.ci, -b.d0 * b.ci + 40 * b.si], -b.vx, 0.06, b.vx, b.yT); if (!c) return;
  var p = c.map(function (q) { return { x: X(q[0]), y: Y(q[1]) }; }), mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2; polyLine(ctx, p, '#fff', 11 + 4 * u); polyLine(ctx, p, '#14171c', 7.5 + 4 * u); b.bx = mx; b.by = my;
  var lx = clamp(mx + (b.si > 0.05 ? -24 * b.si : 34 - mx + 0), 26, g.W - 26), ly = b.si > 0.05 ? clamp(my - 24 * b.ci, 14, g.h) : my + 20; m2Pill(ctx, '波源', lx, ly, 12, '#14171c');
}
/* 波の列の前のはしが、壁・境界の右はしに着くころに少し足した時刻で止める。そのとき、左には反射波（屈折波）だけ、右にはまだ入射波が残る */
function m3TEnd(s) { if (!s.W) return M3.tEnd; var b = m3Beam(m3Geo(s.W, s), s.v.i * RAD); return +((b.vx * 0.3 * b.si - b.d0) / M3.v + M3.N * M3.T).toFixed(2); }
/* 反射波の波面は、波が来ている所（もとの入射波が、棒の前で壁に当たった所より先）だけに描く */
function m3Back(ctx, g, b, fn) { var X = m3X(g), Y = m3Y(g), x0 = b.si > 1e-6 ? b.d0 / b.si : -1e3; ctx.save(); if (x0 > -b.vx - b.yT * b.si / b.ci - 1) { ctx.beginPath(); ctx.moveTo(X(x0), Y(0)); ctx.lineTo(X(x0 + b.yT * b.si / b.ci), Y(b.yT)); ctx.lineTo(X(60), Y(b.yT)); ctx.lineTo(X(60), Y(0)); ctx.closePath(); ctx.clip(); } fn(); ctx.restore(); }
/* 平面波の仮想波源：棒を、壁について折り返した所（破線の棒） */
function m3VBar(ctx, g, b, name) {
  var X = m3X(g), Y = m3Y(g), c = m3Clip([b.d0 * b.si - 40 * b.ci, b.d0 * b.ci + 40 * b.si], [b.d0 * b.si + 40 * b.ci, b.d0 * b.ci - 40 * b.si], -b.vx, (g.cy - g.h) / g.S, b.vx, -0.06); if (!c) return;
  var p = c.map(function (q) { return { x: X(q[0]), y: Y(q[1]) }; }), up = p[0].y < p[1].y ? p[0] : p[1], fz = g.W < 480 ? 10.5 : 12.5; polyLine(ctx, p, '#fff', 10); polyLine(ctx, p, '#8a7a3a', 6, [10, 6]);
  m2Pill(ctx, name, clamp((p[0].x + p[1].x) / 2 + (b.si > 0.05 ? 46 : 0), 36, g.W - 36), clamp((p[0].y + p[1].y) / 2 + (b.si > 0.05 ? 0 : -18), g.cy + 18, g.h - 12), fz, '#6b5a12');
}
/* 山の波面。ds：道のり、u：進む向き、n：波面の向き、y0・y1：描く範囲 */
function m3Band(ctx, g, ds, u, n, y0, y1, col, dash) {
  var h = 40;
  var X = m3X(g), Y = m3Y(g); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = dash ? 1.8 : 2.4; if (dash) ctx.setLineDash(dash); ctx.beginPath();
  ds.forEach(function (d) { var c = m3Clip([u[0] * d - n[0] * h, u[1] * d - n[1] * h], [u[0] * d + n[0] * h, u[1] * d + n[1] * h], -20, y0, 20, y1); if (!c) return; ctx.moveTo(X(c[0][0]), Y(c[0][1])); ctx.lineTo(X(c[1][0]), Y(c[1][1])); }); ctx.stroke(); ctx.restore();
}
/* 波の列（M3.N 波分）の中の山の道のり。t0：原点に着く時刻（その道のりの 0） */
function m3BCr(t, lam, t0, a, b) { var v = lam / M3.T; return m3Crests(t, M3.T, lam, Math.max(0, t - M3.N * M3.T) * v, t * v).map(function (d) { return d - t0 * v; }).filter(function (d) { return d > a && d < b; }); }
var M3SEG4 = [['n', '波だけ'], ['f', '波面'], ['r', '射線'], ['b', '両方']];

/* ---------- ③-3 反射（壁は腹。反射波は、鏡に映った波源から出た波と同じ） ---------- */
/* 入射波・反射波：(x, y) → [振幅, 着く時刻] */
function m32W(s, b) {
  var t = b.si / b.ci;      /* 波は、波源の前だけに進む（入射波は d ≧ d0、反射波は、もとの入射波が壁に当たる所が波源の前） */
  return [function (x, y) { var d = x * b.si - y * b.ci; return [y < 0 || d < b.d0 ? 0 : 1, (d - b.d0) / M3.v]; }, function (x, y) { var d = x * b.si + y * b.ci; return [(y < 0 ? !s.vi || d < b.d0 : (x - y * t) * b.si < b.d0) ? 0 : 1, (d - b.d0) / M3.v]; }];
}
DEFS.m3s2 = m3Def({
  id: 'm3s2', num: 3, tEnd: m3TEnd,
  title: '反射', short: '反射',
  desc: '波が壁に当たると、壁ではね返って進む。<span class="todo">スタートを押して、波がはね返る様子を見よう。次に「波面」「射線」を出して、入射角 $\\theta$ と反射角 $\\theta\'$ を比べよう。</span>',
  gTitle: '射線上の波の進み方<span class="nw">（1 次元）</span>',
  vars: [{ k: 'i', label: '入射角 $\\theta$', aria: '入射角', min: 0, max: 75, step: 5, tu: '°', def: 45, fmt: function (x) { return Math.round(x) + '°'; } }],
  seg: M3SEG4,
  init: function (s) { s.one = false; s.show = 'n'; s.w1 = true; s.w2 = true; s.vi = false; s.x0 = 0; },
  cyf: function (s) { return s.vi ? 0.52 : 0.98; },      /* 仮想波源を出すときは、壁の向こう（下）に場所をあける。出していないときは、壁の厚みだけ（2026-12-28 千葉さん）。図の枠の大きさは変えない */
  groups: function (s) { return [['1 次元で見る', [s.b1r]], ['描く波', [s.b1, s.b2]], ['', [s.bVi]]]; },
  extra: function (s, r) { s.b1 = m3Chk(r, s, 'w1', '入射波'); s.b2 = m3Chk(r, s, 'w2', '反射波'); s.bVi = m3Chk(r, s, 'vi', '仮想波源を表示', function () { if (s.t > s.tEnd()) s.setT(s.tEnd()); }); },
  sync: function (s) { if (!s.bVi) return; setChk(s.bVi, s.vi); setChk(s.b1, s.w1); setChk(s.b2, s.w2); },
  rays: function (s) {
    var b = m3Beam(m3Geo(s.W, s), s.v.i * RAD), o = [-4.4, -2.2, 0, 2.2, 4.4]; return m3List(o, clamp(s.x0, -b.h / b.ci, b.h / b.ci), 0.7, function (x) { var z = Math.min(-0.1, b.d0 - x * b.si); return [[x + z * b.si, -z * b.ci], [x, 0], [x + 16 * b.si, 16 * b.ci]]; });
  },
  rayAt: function (s, x, y, leg) { var t = Math.tan(s.v.i * RAD); return leg ? x - y * t : x + y * t; },
  setRay: function (s, v) { var b = m3Beam(m3Geo(s.W, s), s.v.i * RAD); s.x0 = clamp(v, -b.h / b.ci, b.h / b.ci); },
  graph: function (s) {
    var a = s.v.i * RAD, b = m3Beam(m3Geo(s.W, s), a), L0 = s.x0 * b.si - b.d0, h = M3.half, st = Math.max(-h, -L0);      /* L0：波が出た所（図に入る所）から壁までの道のり */
    return { h: h, wallCol: '#8b6a43', wallName: '壁（腹）', seg: [{ a: st, b: 0, d0: -L0, lam: M3.lam, th: a, name: '入射波 →', off: !s.w1, dim: s.w1 && -st > 2.6 }, { a: 0, b: h, d0: -L0, lam: M3.lam, th: a, up: true, name: '反射波 →', bg: '#e3f1e8', off: !s.w2, dim: s.w2 }], f: function (r) { var p = s.t / M3.T - (r + L0) / M3.lam; return p < 0 || p > M3.N ? 0 : Math.sin(TAU * p); } };
  },
  pic: function (s, ctx, g) {
    var X = m3X(g), Y = m3Y(g), a = s.v.i * RAD, x0 = s.x0, b = m3Beam(g, a), yT = b.yT, sw = Math.sin(a), cw = Math.cos(a), t0 = -b.d0 / M3.v, rf = s.t * M3.v, W2 = m32W(s, b);
    var vi = s.vi && s.w2; m3Wave(s, ctx, g, [s.v.i, s.w1, s.w2, vi].join(), [s.w1 && W2[0], s.w2 && W2[1]].filter(Boolean), s.w1 && s.w2 ? 1.6 : 1.15, M3.N * M3.T);
    if (s.show === 'f' || s.show === 'b') {
      var ds = m3BCr(s.t, M3.lam, t0, -20, 20); if (s.w1) m3Band(ctx, g, ds, [sw, -cw], [cw, sw], 0, yT, M3C.front); if (s.w2) m3Back(ctx, g, b, function () { m3Band(ctx, g, ds, [sw, cw], [cw, -sw], 0, yT, M3C.front2); });
    }
    /* 壁 */
    ctx.save(); ctx.fillStyle = vi ? 'rgba(239,230,216,.62)' : '#8b6a43'; ctx.fillRect(0, Y(0), g.W, g.h - Y(0)); ctx.fillStyle = '#8b6a43'; ctx.fillRect(0, Y(0), g.W, 5); ctx.restore();
    var ry = s.show === 'r' || s.show === 'b' || s.one;
    if (vi) m3Band(ctx, g, m3BCr(s.t, M3.lam, t0, -20, 20), [sw, cw], [cw, -sw], (g.cy - g.h) / g.S, -0.1, M3C.virt, [6, 5]);
    if (ry) {
      var rs = m3Show(s);
      if (vi) rs.forEach(function (r) { var q = r.pts[1], L = q[0] * sw - b.d0; polyLine(ctx, [{ x: X(q[0] - L * sw), y: Y(-L * cw) }, { x: X(q[0]), y: Y(0) }], r.sel ? M3C.sel : 'rgba(20,23,28,.5)', r.sel ? 2.4 : 1.2, [6, 5]); });
      rs.forEach(function (r) { m3Ray(ctx, g, s.w1 && s.w2 ? r.pts : s.w1 ? r.pts.slice(0, 2) : s.w2 ? r.pts.slice(1) : [], r.sel); });
      if (s.one) m3Over(s, ctx, g, rs[rs.length - 1].pts, [s.w1, s.w2]);
      if (s.w1) m3Heads(ctx, g, m3Legs(rs, 0)); if (s.w2) m3Heads(ctx, g, m3Legs(rs, 1));
      if (s.show === 'b') { var q = rs[rs.length - 1].pts, L0 = q[1][0] * sw - b.d0; m3Crests(s.t, M3.T, M3.lam, Math.max(0.6, rf - M3.N * M3.lam), rf).forEach(function (d) { var z = d - L0; if (s.w1 && z < -0.5) m3Right(ctx, g, q[1][0] + z * sw, -z * cw, sw, -cw, s.one); if (s.w2 && z > 0.5) m3Right(ctx, g, q[1][0] + z * sw, z * cw, sw, cw, s.one); }); }
      x0 = rs[rs.length - 1].pts[1][0]; m3Normal(ctx, g, x0, -0.35, Math.min(3.6, yT - 0.5)); if (s.w1) m3Ang(ctx, g, x0, 0, true, -1, a, 'θ', M3C.i, 46); if (s.w2) m3Ang(ctx, g, x0, 0, true, 1, a, 'θ′', M3C.j, 46);
    }
    m2Pill(ctx, '壁', g.W - 22, Y(0) + (vi ? 18 : -14), 12, '#5d4425'); m3Bar(s, ctx, g, b); if (vi) m3VBar(ctx, g, b, '仮想波源'); m3Hint(s, ctx, g, b);
  },
  credit: '本教材の画面構成・機能は、数研出版様の映像「波の反射」を参考に作成しました。',
  note: '※ 実際の約 1/10 の速さで描いている。白い線は入射波の山、黄色い線は反射波の山の波面。',
  right: function (s, R) {
    var i = Math.round(s.v.i);
    R.innerHTML = mathify('<div class="qcard"><p class="qt">反射の法則</p>' + m32Fig() + '<div class="qeq key">$$\\theta=\\theta\'$$</div><p><b>入射角 $\\theta$</b>・<b>反射角 $\\theta\'$</b> は、壁に垂直な線（法線）と射線の間の角。</p>' + m3Now('<span class="nw">$\\theta=' + i + '\\degree$</span>、<span class="nw">$\\theta\'=' + i + '\\degree$</span>') +
      '<p>反射しても、波の速さ・振動数・波長は変わらない。位相は変化する可能性がある。</p>' + 
      '</div>' +
      '<details class="qcard m2card vifold"' + (s.vio ? ' open' : '') + '><summary class="qt">発展：仮想波源<small>（クリックで開く）</small></summary><p>反射波は、<b>壁について波源と対称な位置にある「仮想波源」</b>から出て、そのまままっすぐ進んできた波と同じ形になる。「仮想波源を表示」のスイッチで、壁の向こう側に出してみよう。</p><p>入試では、これを使って、反射波と直接の波の干渉を考える問題が多い。くわしくは <a class="xlink" href="#6-2">⑥-2</a>。</p></details>'); R.querySelector('.vifold').addEventListener('toggle', function (e) { s.vio = e.target.open; });
  }
});
/* スタートの前：波が出る向きを示す。文字は図の上の端（2026-12-28 千葉さん） */
function m3Hint(s, ctx, g, b) {
  if (s.t || s.playing || !b.bx || s.one) return; var x = b.bx + 12 * b.si, y = b.by + 12 * b.ci, sz = g.W < 420 ? 11 : 13; m2Go4(ctx, x, y, x + 58 * b.si, y + 58 * b.ci, '#e07b18', 6); m2Pill(ctx, '▶ スタートで、波源から波が出る', clamp(Math.max(g.W / 2, x + 110), 110, g.W - 100), b.si < 0.05 ? b.by + 26 : 16, sz, '#a8560a');
}

/* =====================================================================
   ③-4 透過と屈折（境界 y = 0。上が媒質 1、下が媒質 2。波は上から下へ）
   ・屈折波の位相は、境界で入射波とつながる（sin i/λ₁ = sin r/λ₂）。振幅は 1 とする
   ・反射波は、全反射のときだけ描く（2026-12-28 千葉さん「反射波はなしで」）。反射波も合わせた図は ⑥-1（78_m6.js）。そこでは反射波の振幅を s.ref、屈折波の振幅を 1 + s.ref とし、境界で変位がつながるようにする
   ・全反射：反射波の振幅 1。媒質 2 には進む波がなく、境界のすぐ下だけがゆれる（深さとともに小さくなる）。反射のときの位相のずれは考えない
   ===================================================================== */
function m33q(s) {
  var a = s.v.i * RAD, l1 = s.rev ? M3.lam2 : M3.lam, l2 = s.rev ? M3.lam : M3.lam2, v1 = s.rev ? M3.v2 : M3.v, v2 = s.rev ? M3.v : M3.v2, sr = Math.sin(a) * l2 / l1, tot = sr > 1 + 1e-9; sr = Math.min(1, sr); var cr = Math.sqrt(1 - sr * sr), ci = Math.cos(a), flip = !!s.ref && !s.rev && !s.wall;      /* flip：速い → 遅い の境界で、反射波の位相が π ずれる（モード⑥だけ。2026-12-28 千葉さん） */
  return { i: a, l1: l1, l2: l2, v1: v1, v2: v2, sr: sr, cr: cr, r: Math.asin(sr), tot: tot, flip: flip, R: tot ? 1 : (s.ref || 0) * (flip ? -1 : 1), kap: tot ? TAU / l2 * Math.sqrt(Math.pow(Math.sin(a) * l2 / l1, 2) - 1) : 0 };
}
/* 入射波、屈折波（全反射のときは境界のすぐ下のゆれ）、反射波：(x, y) → [振幅, 着く時刻] */
function m33W(q, b, ref) {
  var t0 = -b.d0 / q.v1, T = ref ? M6.T : 1, ta = b.si / b.ci, tb = q.sr / Math.max(q.cr, 1e-6);      /* 波は、波源の前だけに進む */
  var o = [function (x, y) { var d = x * b.si - y * b.ci; if (y >= 0) return [d < b.d0 ? 0 : 1, d / q.v1 + t0]; if (q.tot) return [2 * Math.exp(q.kap * y), x * b.si / q.v1 + t0]; return [(x + y * tb) * b.si < b.d0 ? 0 : T, (x * q.sr - y * q.cr) / q.v2 + t0]; }];
  if (q.tot || ref) o.push(function (x, y) { return [y < 0 || (x - y * ta) * b.si < b.d0 ? 0 : q.R, (x * b.si + y * b.ci) / q.v1 + t0]; }); return o;
}
DEFS.m3s3 = m3Def({
  id: 'm3s3', num: 4, tEnd: m3TEnd, segGlow: true, defTop: true,
  title: '透過と屈折', short: '透過と屈折',
  desc: '波の速さが変わる境界を通ると、波長が変わる。<span class="todo">スタートを押して、境界で波が曲がる様子を見よう。次に「波面」「射線」を出し、入射角 $\\theta_1$ を変えて比べよう。</span>',
  gTitle: '射線上の波の進み方<span class="nw">（1 次元）</span>', top0: 5.0,
  credit: '本教材の画面構成・機能は、数研出版様の映像「波の屈折」を参考に作成しました。',
  vars: [{ k: 'i', label: '入射角 $\\theta_1$', aria: '入射角', min: 0, max: 75, step: 5, tu: '°', def: 45, fmt: function (x) { return Math.round(x) + '°'; } }],
  seg: M3SEG4,
  init: function (s) { s.rev = false; s.one = false; s.show = 'n'; s.dots = false; s.ref = false; s.x0 = 0; },
  top: function (s, r) {
    s.kSeg = segBtns(r, '波の進む向き', [[false, '媒質 1（速い）→ 媒質 2（遅い）'], [true, '媒質 1（遅い）→ 媒質 2（速い）']], function () { return s.rev; }, function (x) { s.rev = x; m3Sync(s); s.draw(); s.renderRight(); });
    /* 入射角の目盛りの上：0° だけが「透過」、臨界角までが「屈折」、それより先は「全反射」（遅い → 速い のときだけ） */
    var inp = s.sl.i.inp, h = el('div', 'iband', '<span class="a">透過</span><span class="b">屈折</span><span class="c">全反射</span>'); inp.parentNode.classList.add('hasband'); inp.parentNode.appendChild(h); s.band = h;
  },
  extra: function (s, r) { s.b1 = m3Chk(r, s, 'dots', '波面上に並ぶ点', function () { if (s.dots) s.show = s.show === 'n' ? 'r' : s.show === 'f' ? 'b' : s.show; }); },      /* ON にすると、射線も出す（波面が出ていれば「両方」。2026-12-28 千葉さん） */
  groups: function (s) { return [['1 次元で見る', [s.b1r]], ['点', [s.b1]]]; },
  onResize: function (s) { var p = s.sl.i.inp; if (s.band && p.offsetWidth) { s.band.style.left = p.offsetLeft + 'px'; s.band.style.width = p.offsetWidth + 'px'; s.band.style.top = p.offsetTop - 15 + 'px'; } },
  sync: function (s) { if (!s.b1) return; if (!s.one && (s.show === 'n' || s.show === 'f')) s.dots = false; s.kSeg.sync(); setChk(s.b1, s.dots); m3IBand(s); },
  rays: function (s) {
    var q = m33q(s), b = m3Beam(m3Geo(s.W, s), q.i), o = [-4.4, -2.2, 0, 2.2, 4.4];
    return m3List(o, clamp(s.x0, -b.h / b.ci, b.h / b.ci), 0.7, function (x) { var z = Math.min(-0.1, b.d0 - x * b.si); return [[x + z * b.si, -z * b.ci], [x, 0], q.tot ? [x + 16 * b.si, 16 * b.ci] : [x + 16 * q.sr, -16 * q.cr]]; });
  },
  rayAt: function (s, x, y, leg) { var q = m33q(s), t = Math.tan(q.i); return !leg ? x + y * t : q.tot ? x - y * t : x + y * q.sr / Math.max(0.05, q.cr); },
  setRay: function (s, v) { var b = m3Beam(m3Geo(s.W, s), s.v.i * RAD); s.x0 = clamp(v, -b.h / b.ci, b.h / b.ci); },
  graph: function (s) {
    var q = m33q(s), b = m3Beam(m3Geo(s.W, s), q.i), L0 = s.x0 * b.si - b.d0, h = M3.half, l = q.tot ? q.l1 : q.l2, d2 = L0 * l / q.l1;      /* 図に入る所から境界までの道のり（媒質 2 の長さに直したものが d2） */
    return { h: h, two: !q.tot, wallName: '境界', seg: [{ a: Math.max(-h, -L0), b: 0, d0: -L0, lam: q.l1, th: q.i, sub: '1', name: '媒質 1（' + (s.rev ? '遅い' : '速い') + '）', dim: true }, { a: 0, b: h, d0: -d2, lam: l, th: q.tot ? q.i : q.r, up: q.tot, sub: q.tot ? '1' : '2', name: q.tot ? '反射波（媒質 1）' : '媒質 2（' + (s.rev ? '速い' : '遅い') + '）', bg: q.tot ? '#fbe6e2' : '#dfe8f3', dim: true }],
      f: function (r) { var p = s.t / M3.T - (r < 0 ? (r + L0) / q.l1 : (r + d2) / l); return p < 0 || p > M3.N ? 0 : Math.sin(TAU * p); } };
  },
  pic: function (s, ctx, g) {
    var X = m3X(g), Y = m3Y(g), q = m33q(s), b = m3Beam(g, q.i), si = b.si, ci = b.ci, yT = b.yT, yB = (g.cy - g.h) / g.S, rf = (q.tot || s.ref) && s.w2 !== false, w1 = s.w1 !== false, w3 = s.w3 !== false, t0 = -b.d0 / q.v1, Wf = m33W(q, b, s.ref), W2 = [function (x, y) { var p = Wf[0](x, y); return y >= 0 ? (w1 ? p : [0, 0]) : w3 ? p : [0, 0]; }]; if (rf) W2.push(Wf[1]);
    m3Wave(s, ctx, g, [s.v.i, s.rev, s.ref, w1, rf, w3].join(), W2, q.tot ? 1.6 : s.ref ? (w1 || w3 ? 1.3 : 0.6) : 1.15, M3.N * M3.T);
    ctx.save(); ctx.fillStyle = 'rgba(20,23,28,.16)'; if (s.rev) ctx.fillRect(0, 0, g.W, g.cy); else ctx.fillRect(0, g.cy, g.W, g.h - g.cy); ctx.restore();      /* 遅い所（浅い所）を少し暗く */
    if (s.show === 'f' || s.show === 'b') {
      var ds = m3BCr(s.t, q.l1, t0, -20, 20); if (w1) m3Band(ctx, g, ds, [si, -ci], [ci, si], 0, yT, M3C.front); if (w3 && !q.tot && q.cr > 0.02) m3Band(ctx, g, m3BCr(s.t, q.l2, t0, -20, 20), [q.sr, -q.cr], [q.cr, q.sr], yB, 0, M3C.front); if (rf) m3Back(ctx, g, b, function () { m3Band(ctx, g, q.flip ? m3BCr(s.t - M3.T / 2, q.l1, t0, -20, 20) : ds, [si, ci], [ci, -si], 0, yT, M3C.front2); });
    }
    polyLine(ctx, [{ x: 0, y: g.cy }, { x: g.W, y: g.cy }], '#fff', 5); polyLine(ctx, [{ x: 0, y: g.cy }, { x: g.W, y: g.cy }], '#14171c', 2.6);
    if (s.show === 'r' || s.show === 'b' || s.one) {
      var rs = m3Show(s), xs = rs[rs.length - 1].pts[1][0], both = s.show === 'b', sr = s.gk === 'r' && !q.tot, back = rf && !q.tot ? rs.map(function (r) { var x = r.pts[1][0]; return { sel: r.sel, pts: [[x, 0], [x + 16 * si, 16 * ci]] }; }) : [];
      back.forEach(function (r) { m3Ray(ctx, g, r.pts, r.sel); }); m3Heads(ctx, g, m3Legs(back, 0));
      rs.forEach(function (r) { m3Ray(ctx, g, w1 && w3 ? r.pts : w1 ? r.pts.slice(0, 2) : w3 ? r.pts.slice(1) : [], r.sel); }); if (s.one) m3Over(s, ctx, g, sr ? [rs[rs.length - 1].pts[0]].concat(back.length ? back[back.length - 1].pts : [[xs, 0], [xs + 16 * si, 16 * ci]]) : rs[rs.length - 1].pts, [w1, sr ? rf : w3]); if (w1) m3Heads(ctx, g, m3Legs(rs, 0)); if (w3) m3Heads(ctx, g, m3Legs(rs, 1));
      rs.forEach(function (r) {
        var x = r.pts[1][0], T0 = t0 + x * si / q.v1, u2 = q.tot ? [si, ci] : [q.sr, -q.cr], l2 = q.tot ? q.l1 : q.l2;
        if (w1) m3BCr(s.t, q.l1, T0, -16, 0).forEach(function (d) { var px = x + d * si, py = -d * ci; if (both && d < -0.4 && r === rs[rs.length - 1]) m3Right(ctx, g, px, py, si, -ci, s.one); if (s.dots) m3Dot(ctx, X(px), Y(py), r.sel); });
        if (w3) m3BCr(s.t, l2, T0, 0, 16).forEach(function (d) { var px = x + d * u2[0], py = d * u2[1]; if (both && d > 0.4 && r === rs[rs.length - 1]) m3Right(ctx, g, px, py, u2[0], u2[1], s.one); if (s.dots) m3Dot(ctx, X(px), Y(py), r.sel); });
      });
      m3Normal(ctx, g, xs, 2.6, -2.6); m3Ang(ctx, g, xs, 0, true, -1, q.i, 'θ1', M3C.i, 46); if (rf) m3Ang(ctx, g, xs, 0, true, 1, q.i, s.n3 || 'θ′', s.n3 ? M6C.r3 : M3C.j, s.n3 ? 58 : 46); if (!q.tot && w3) m3Ang(ctx, g, xs, 0, false, 1, q.r, 'θ2', M3C.r, 46);
    }
    var sm = g.W < 480, nm = function (n, slow) { return '媒質 ' + n + '：' + (slow ? '波長が短い' : '波長が長い'); }, pl = function (tx, y) { ctx.save(); ctx.font = '700 ' + (sm ? 11 : 12.5) + 'px ' + FONT; var w = ctx.measureText(tx).width + 10; ctx.restore(); m2Pill(ctx, tx, g.W - w / 2 - 8, y, sm ? 11 : 12.5, '#14171c'); };
    [[s.rev, g.cy - g.h * 0.24], [!s.rev, g.cy + g.h * 0.24]].forEach(function (p) { label(ctx, p[0] ? '遅い' : '速い', g.W - (sm ? 34 : 50), p[1], { size: sm ? 22 : 32, bold: true, color: '#14171c' }); });      /* 大きく（2026-12-28 千葉さん） */
    pl(nm(1, s.rev), g.cy - 17); pl(nm(2, !s.rev), g.cy + 18); if (q.tot && s.t > t0) bubble(ctx, '全反射！', X(0) + 10, Y(-0.25), { size: 15, side: 'up', dx: sm ? -58 : 0, bg: '#fde2dc', border: '#d1352b', color: '#9b2418' }); m3Bar(s, ctx, g, b); m3Hint(s, ctx, g, b);
  },
  right: function (s, R) {
    var q = m33q(s), i = Math.round(s.v.i), n = s.rev ? '\\dfrac{1}{\\sqrt2}' : '\\sqrt2', crit = s.rev && i === 45, r = q.r / RAD, rt = Math.abs(r - Math.round(r)) < 1e-6 ? Math.round(r) : fmt(r, 1);
    R.innerHTML = mathify('<div class="qcard"><p class="qt">屈折の法則</p>' + m33Fig(s.rev) + '<div class="qeq key">$$\\frac{\\sin\\theta_1}{\\sin\\theta_2}=\\frac{v_1}{v_2}=\\frac{\\lambda_1}{\\lambda_2}=n_{12}$$</div><p>$n_{12}$ を、媒質 1 に対する媒質 2 の<b>屈折率（相対屈折率）</b>という。</p>' +
      m3Now('<span class="nw">$n_{12}=' + n + '$</span>、<span class="nw">$\\theta_1=' + i + '\\degree$</span> → ' + (q.tot ? '<b class="jg2">屈折波は出ない（全反射）</b>' : '<span class="nw">$\\theta_2=' + rt + '\\degree$</span>' + (i === 0 ? '　（まっすぐ透過する）' : ''))) +
      '<table class="reltab m3t"><thead><tr><th></th><th>媒質 1</th><th>媒質 2</th></tr></thead><tbody><tr><th>速さ</th><td>$' + (s.rev ? '14' : '20') + '$ cm/s</td><td>$' + (s.rev ? '20' : '14') + '$ cm/s</td></tr><tr><th>波長</th><td>$' + (s.rev ? '1.4' : '2.0') + '$ cm</td><td>$' + (s.rev ? '2.0' : '1.4') + '$ cm</td></tr><tr><th>振動数</th><td>$10$ Hz</td><td>$10$ Hz</td></tr></tbody></table>' +
      '<p class="keybox">振動数 $f$ は変わらない</p>' +
      (s.rev ? '<p><b>【発展】全反射</b>：遅い所から速い所へ進むときは $\\theta_2\\gt\\theta_1$ になる。$\\theta_2=90\\degree$ になる入射角を<b>臨界角</b>といい、この図では $45\\degree$。' + (crit ? '<b>いま、ちょうど臨界角。</b>' : '') + '入射角が臨界角をこえると、波は全部反射する。</p>' : '') + '</div>');
  }
});
