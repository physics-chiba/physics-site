/* ===== 70_m3.js ===== */
/* =========================================================================
   70_m3.js … 章 ③ 波の進み方（透過・反射・屈折）　③-1 波面と射線／③-2 反射／③-3 透過と屈折
   ・座標〔cm〕：図のまん中（③-2・③-3 は壁・境界の上）が原点。y は図の上向き
   ・水面の変位は u = Σ a sin{2π(t − τ)/T}（τ：波が着く時刻。t < τ なら 0）。a・τ は場所ごとに 1 度だけ計算して覚える（位相は本当の道のりから。細工はしない）
   ・振動数 f = 10 Hz、波の速さ 20 cm/s（λ = 2.0 cm）。③-3 の遅い所は 20/√2 cm/s（λ = 2.0/√2 cm）
   ・どの節も：波面／射線／両方の切りかえ、射線はドラッグで動かす、「射線の上の波」は右の列の下（射線を出したときだけ）
   ========================================================================= */
'use strict';
var M3 = { f: 10, T: 0.10, v: 20, lam: 2.0, v2: 20 / Math.SQRT2, lam2: 2 / Math.SQRT2, tEnd: 2.0, half: 6.5 };      /* half：射線の上の波のグラフに出す、壁・境界の前後の道のり */
var M3C = { ray: '#14171c', sel: '#ff7a00', front: '#ffffff', front2: '#ffe36b', i: '#d1352b', j: '#0a7d46', r: '#0a7d46' };
var RAD = Math.PI / 180;
/* ---------- 共通の部品（④-3 でも使う） ---------- */
function m3Geo(W, s) {
  var lo = window.innerHeight < 560, h = lo ? clamp(window.innerHeight - 90, 200, 300) : Math.round(clamp(W * 0.6, 264, 430)), S = Math.min(W / 13, h / 7.4) * (s.v && s.v.Z || 1);      /* Z：図の拡大（③-1） */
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
function m3Wave(s, ctx, g, key, ws, amp) {
  var nx = Math.max(2, Math.round(g.W / 2)), ny = Math.max(2, Math.round(g.h / 2)), N = nx * ny, i, w = TAU / M3.T, F = s._f; key = [g.W, g.h, g.cy, g.S, key].join();
  if (!F || F.key !== key) F = s._f = { key: key, w: ws.map(function (f) {
    var o = { C: new Float32Array(N), S: new Float32Array(N), K: new Float32Array(N), max: 0 }, i = 0; for (var b = 0; b < ny; b++) for (var a = 0; a < nx; a++, i++) { var p = f(((a + 0.5) * g.W / nx - g.cx) / g.S, (g.cy - (b + 0.5) * g.h / ny) / g.S); o.C[i] = p[0] * Math.cos(w * p[1]); o.S[i] = p[0] * Math.sin(w * p[1]); o.K[i] = p[0] ? p[1] : 1e9; if (p[0]) o.max = Math.max(o.max, p[1]); } return o; }) };
  if (!_m3u || _m3u.length !== N) _m3u = new Float32Array(N); var U = _m3u, t = s.t, sw = Math.sin(w * t), cw = Math.cos(w * t); U.fill(0);
  F.w.forEach(function (o) { var C = o.C, S = o.S, K = o.K; if (t > o.max) for (i = 0; i < N; i++) U[i] += sw * C[i] - cw * S[i]; else for (i = 0; i < N; i++) if (t > K[i]) U[i] += sw * C[i] - cw * S[i]; });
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
/* 円い波面（山）。中心 (x0, y0) */
function m3Circles(ctx, g, t, T, lam, x0, y0, col, ya, yb, rf) {      /* rf：波が届いている半径 */
  var X = m3X(g), Y = m3Y(g), ph = t / T - 0.25, r0 = lam * (ph - Math.floor(ph)), rm = Math.min(Math.hypot(x0, y0) + 14, rf); ctx.save(); ctx.beginPath(); ctx.rect(0, Y(yb), g.W, Y(ya) - Y(yb)); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 2.2;
  for (var r = r0 + lam * Math.max(0, Math.floor((Math.hypot(x0, y0) - 9) / lam)); r < rm; r += lam) if (r > 0.05) { ctx.beginPath(); ctx.arc(X(x0), Y(y0), Math.max(0, r * g.S), 0, TAU); ctx.stroke(); }
  ctx.restore();
}
/* 線分を長方形で切る（Liang–Barsky）。[a, b] または null */
function m3Clip(a, b, x0, y0, x1, y1) {
  var dx = b[0] - a[0], dy = b[1] - a[1], t0 = 0, t1 = 1, P = [-dx, dx, -dy, dy], Q = [a[0] - x0, x1 - a[0], a[1] - y0, y1 - a[1]];
  for (var i = 0; i < 4; i++) { if (Math.abs(P[i]) < 1e-12) { if (Q[i] < 0) return null; } else { var r = Q[i] / P[i]; if (P[i] < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); } }
  return t0 < t1 - 1e-9 ? [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]] : null;
}
/* 射線（折れ線）。向きの矢印は、それぞれのまっすぐな部分のまん中 */
function m3Ray(ctx, g, pts, sel, dashFrom) {
  var X = m3X(g), Y = m3Y(g), vx = g.W / g.S, vy0 = (g.cy - g.h) / g.S, vy1 = g.cy / g.S, w = sel ? 3.6 : 1.7, col = sel ? M3C.sel : M3C.ray, i;
  for (i = 0; i + 1 < pts.length; i++) {
    var c = m3Clip(pts[i], pts[i + 1], -vx / 2, vy0, vx / 2, vy1); if (!c) continue;
    var a = { x: X(c[0][0]), y: Y(c[0][1]) }, b = { x: X(c[1][0]), y: Y(c[1][1]) }; polyLine(ctx, [a, b], 'rgba(255,255,255,.85)', w + 2.6); polyLine(ctx, [a, b], col, w);
    var L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 44) continue; var u = 0.62; ctx.save(); ctx.translate(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u); ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
    var k = sel ? 1.35 : 1; ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(9 * k, 0); ctx.lineTo(-6 * k, -6 * k); ctx.lineTo(-6 * k, 6 * k); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
  }
}
/* 直角の印。点 (x, y)〔cm〕、射線の向き (ux, uy) */
function m3Right(ctx, g, x, y, ux, uy, sel) {
  var X = m3X(g)(x), Y = m3Y(g)(y); if (X < 4 || X > g.W - 4 || Y < 4 || Y > g.h - 4) return; var k = sel ? 10 : 7.5, ax = -ux * k, ay = uy * k, bx = -uy * k, by = -ux * k;
  ctx.save(); [['rgba(255,255,255,.95)', 4], [sel ? '#c0392b' : '#14171c', sel ? 2 : 1.4]].forEach(function (c) { ctx.strokeStyle = c[0]; ctx.lineWidth = c[1]; ctx.beginPath(); ctx.moveTo(X + ax, Y + ay); ctx.lineTo(X + ax + bx, Y + ay + by); ctx.lineTo(X + bx, Y + by); ctx.stroke(); }); ctx.restore();
}
/* 山の道のり d = λ(t/T − 1/4 + n) のうち、[a, b] に入るもの */
function m3Crests(t, T, lam, a, b) { var o = [], ph = t / T - 0.25, d = lam * (ph - Math.floor(ph)); d += lam * Math.ceil((a - d) / lam - 1e-9); for (; d <= b + 1e-9; d += lam) o.push(d); return o; }
function m3Dot(ctx, x, y, sel) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, sel ? 6 : 4.4, 0, TAU); ctx.fillStyle = sel ? M3C.sel : '#0b2f63'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
/* 角の印：点 (x, y)〔cm〕、上（または下）向きの法線から、射線の向き th まで。name：i・j・r */
function m3Ang(ctx, g, x, y, up, sg, th, name, col, R) {
  if (th < 0.5 * RAD) return; var X = m3X(g)(x), Y = m3Y(g)(y), a0 = up ? -Math.PI / 2 : Math.PI / 2, a1 = a0 + (up ? sg : -sg) * th; ctx.save();
  ctx.fillStyle = col; ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.moveTo(X, Y); ctx.arc(X, Y, R, a0, a1, a1 < a0); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(X, Y, R, a0, a1, a1 < a0); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore();
  var m = (a0 + a1) / 2, q = R + 17; m2Tag(ctx, name, '', X + q * Math.cos(m), Y + q * Math.sin(m), g.W, g.h);
}
function m3Normal(ctx, g, x, ya, yb) { var X = m3X(g)(x), Y = m3Y(g); polyLine(ctx, [{ x: X, y: Y(ya) }, { x: X, y: Y(yb) }], 'rgba(255,255,255,.85)', 4); polyLine(ctx, [{ x: X, y: Y(ya) }, { x: X, y: Y(yb) }], '#14171c', 1.6, [9, 4, 2, 4]); }

/* ---------- 射線の上の波（右の列の一番上。いつも出す） ----------
   G：{ a, b（道のりの範囲）, seg：[{ a, b, lam, bg, name }], f(r) → 変位, wall（折れる所）, wallName, zero（0 と書く位置） } */
function m3Graph(s) {
  if (!s.gcv || !s.gcv.offsetParent) return;
  var W = Math.max(240, Math.floor(s.gbox.clientWidth - parseFloat(getComputedStyle(s.gbox).paddingLeft) * 2)), H = 196, ctx = prep(s.gcv, W, H), G = s.def.graph(s), x0 = 26, x1 = W - 14, my = 112, A = 40, X = function (r) { return x0 + 8 + (r - G.a) / (G.b - G.a) * (x1 - x0 - 22); };
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  G.seg.forEach(function (q) { if (q.bg) { ctx.fillStyle = q.bg; ctx.fillRect(X(q.a), 26, X(q.b) - X(q.a), 146); } if (q.name) label(ctx, q.name, (X(q.a) + X(q.b)) / 2, 15, { size: 12.5, bold: true, color: q.col || COL.ink }); });
  axisArrow(ctx, x0, my, x1 + 6, my, '#14171c'); axisArrow(ctx, X(G.a), my + A + 14, X(G.a), my - A - 26, '#14171c'); sym(ctx, 'y', X(G.a) - 11, my - A - 20, { size: 15 });
  if (G.wall !== undefined) { polyLine(ctx, [{ x: X(G.wall), y: 26 }, { x: X(G.wall), y: 172 }], G.wallCol || '#14171c', G.wallCol ? 5 : 1.6, G.wallCol ? null : [5, 4]); label(ctx, G.wallName, X(G.wall), 183, { size: 11.5, bold: true }); }
  G.seg.forEach(function (q) {
    if (q.off) return; plotD(ctx, function (u) { var r = G.a + (u - X(G.a)) / (X(G.b) - X(G.a)) * (G.b - G.a); return my - A * G.f(clamp(r, q.a, q.b)); }, X(q.a), X(q.b), M3C.sel, 3);
    m3Crests(s.t, M3.T, q.lam, Math.max(0, q.a - q.d0), Math.min(q.b - q.d0, q.lam * s.t / M3.T)).forEach(function (d) { m3Dot(ctx, X(d + q.d0), my - A * G.f(clamp(d + q.d0, q.a, q.b)), true); });
    if (q.dim) { var m = (q.a + q.b) / 2; dimH(ctx, X(m - q.lam / 2), X(m + q.lam / 2), 51, '#14171c', '', { ticks: false }); sym(ctx, 'λ', X(m) - (q.sub ? 2 : 0), 39, { size: 15, sub: q.sub }); }
  });
  if (G.P !== undefined) { var xp = X(G.P), yp = my - A * G.f(G.P); dotted(ctx, xp, 30, xp, 172, 'rgba(209,53,43,.7)', [4, 3]); ctx.save(); ctx.beginPath(); ctx.arc(xp, yp, 7, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#d1352b'; ctx.stroke(); ctx.restore(); label(ctx, 'P', xp, 20, { size: 15, bold: true }); m2Pill(ctx, '波源', X(0) + 6, 183, 11, '#14171c'); }
  if (!G.wallName || W > 330) label(ctx, G.P !== undefined ? '波源からの道のり' : '射線に沿った道のり', x1, 183, { size: 11, color: COL.sub, align: 'right' });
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
    onDefaults: function (s) { m3Sync(s); s.resize(); },
    afterBuild: function (s) {
      s.L.closest('.sec').classList.add('m3sec');
      if (o.top) { s.kRow = el('div', 'kindrow'); s.L.insertBefore(s.kRow, s.L.querySelector('.ctrls')); o.top(s, s.kRow); }
      s.dr = el('div', 'dimrow'); s.cw.insertAdjacentElement('beforebegin', s.dr); if (o.dims) o.dims(s, s.dr);
      s.wSeg = segBtns(s.dr, '波面・射線の表示', o.seg, function () { return s.show; }, function (x) { s.show = x; m3Sync(s); s.draw(); }); s.wSeg.classList.add('dim');
      if (o.extra) o.extra(s, s.dr);
      s.dr.appendChild(s.bDef); s.row1b.hidden = true;
      slowNote(s, o.note || '※ 実際の約 1/10 の速さで描いている。白い線は、山の波面。');
      s.R.innerHTML = ''; s.gbox = el('div', 'qcard ppbox', mathify('<p class="qt">' + o.gTitle + '</p>')); s.gcv = el('canvas', 'ppcv'); s.gcv.setAttribute('aria-label', '射線の上の波'); s.gbox.appendChild(s.gcv);
      s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn); s.R.appendChild(s.gbox);      /* グラフは、説明のカードの下（2026-12-27 千葉さん） */
      if (o.credit) s.R.appendChild(el('div', 'm4hcredit', o.credit));
      m3Sync(s); (o.bind || m3Bind)(s);
    },
    draw: function (s, ctx, W, H) {
      var g = m3Geo(W, s); ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, g.h, 12); ctx.clip(); o.pic(s, ctx, g); ctx.restore(); m3Graph(s);
    }
  }, o);
}
/* 射線の上の波のグラフは、射線を出しているときだけ */
function m3Sync(s) { if (s.wSeg) s.wSeg.sync(); if (s.gbox) s.gbox.style.display = (s.def.graphOn ? s.def.graphOn(s) : s.show === 'r' || s.show === 'b') ? '' : 'none'; if (s.def.sync) s.def.sync(s); }
/* 射線：近くを押すと選ぶ。そのままドラッグで動かす。def.rays(s) → [{ v（値）, pts, sel }]、def.rayAt(s, x, y, leg) → 値、def.setRay(s, v) */
function m3Bind(s) {
  var cv = s.cv, on = null, last = null, leg = 0, off = 0, moved = false;
  var pos = function (ev) { var r = cv.getBoundingClientRect(), g = m3Geo(s.W, s); return { x: (ev.clientX - r.left - g.cx) / g.S, y: (g.cy - ev.clientY + r.top) / g.S, S: g.S }; };
  var near = function (p) {
    var best = null; if (s.show === 'f' || s.show === 'n') return null; s.def.rays(s).forEach(function (r) { for (var i = 0; i + 1 < r.pts.length; i++) { var a = r.pts[i], b = r.pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((p.x - a[0]) * dx + (p.y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(p.x - a[0] - u * dx, p.y - a[1] - u * dy) * p.S - (r.sel ? 6 : 0); if (!best || d < best.d) best = { d: d, r: r, leg: i }; } });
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
function m3Now(html) { return '<p class="qnow"><span class="qtag now">この図</span>' + html + '</p>'; }

/* =====================================================================
   ③-1 波の進み方 〜波面と射線〜。スタートで、波源から波が伝わっていく（2026-12-27 千葉さん）
   ・s.v.Z：図の拡大（m3Geo が使う）。点 P はつかんで動かす。「点 P を通る射線」を ON にしたときだけ、その射線と、射線の上の波のグラフを出す
   ===================================================================== */
var M31 = { bar: 5.4, P: [3.0, 1.5] };                     /* bar：まっすぐな波源の位置（図の左。拡大しても左はし） */
function m31Src(s) { return s.pl ? -M31.bar / s.v.Z : 0; }
function m31R(s, x, y) { return s.pl ? Math.abs(x - m31Src(s)) : Math.hypot(x, y); }                          /* 波源からの道のり */
function m31U(s, x, y, t) { var r = m31R(s, x, y); return t * M3.v < r ? 0 : Math.sin(TAU * (t / M3.T - r / M3.lam)); }
function m31Ray(s, v) { var L = 9 / s.v.Z + 1; return s.pl ? [[m31Src(s), v], [L * 1.2, v]] : [[0, 0], [L * Math.cos(v), L * Math.sin(v)]]; }      /* v：角（点の波源）、高さ（まっすぐな波源） */
function m31PV(s) { return s.pl ? s.P[1] : Math.atan2(s.P[1], s.P[0]); }
DEFS.m3s1 = m3Def({
  id: 'm3s1', num: 1,
  title: '波の進み方　〜波面と射線〜', short: '波の進み方 〜波面と射線〜',
  desc: '同じ位相の点をつらねた面を<b>波面</b>、波の進む向きを示す線を<b>射線</b>という。<span class="todo">スタートを押して、波面が広がる様子を見よう。点 P を動かし、点 P を通る射線も出してみよう。</span>',
  gTitle: '点 P を通る射線の上の波<span class="nw">（1 次元）</span>',
  vars: [{ k: 'Z', label: '図の拡大・縮小', aria: '図の拡大・縮小', stops: [0.4, 0.5, 0.7, 1, 1.4, 2], def: 1, fmt: function (x) { return fmt(x, 1) + ' 倍'; } }],
  seg: [['f', '波面'], ['r', '射線'], ['b', '両方']],
  init: function (s) { s.pl = false; s.show = 'f'; s.dim = 2; s.pr = false; s.P = M31.P.slice(); s.cam = { az: 0, el: 38 }; },
  onChanged: function (s) { m31Fit(s); return 'keepT'; },
  top: function (s, r) { s.kSeg = segBtns(r, '波源の形', [[false, '点の波源（球面波）'], [true, 'まっすぐな波源（平面波）']], function () { return s.pl; }, function (x) { s.pl = x; m31Fit(s); m3Sync(s); s.draw(); s.renderRight(); }); },
  dims: function (s, r) {
    s.dSeg = segBtns(r, '2・3 次元の切りかえ', M2DIM, function () { return s.dim; }, function (d) { s.dim = d; m3Sync(s); s.draw(); }); s.dSeg.classList.add('dim');
    s.vBox = el('span', 'dimview over'); s.cw.appendChild(s.vBox);
    s.vB = M2VIEW.map(function (v) { var b = el('button', 'b', v[0]); b.type = 'button'; b.addEventListener('click', function () { s.cam.az = v[1]; s.cam.el = v[2]; m3Sync(s); s.draw(); }); s.vBox.appendChild(b); return b; });
  },
  extra: function (s, r) { s.bPr = m3Chk(r, s, 'pr', '点 P を通る射線を表示'); },
  sync: function (s) {
    if (!s.vB || !s.bPr) return; s.kSeg.sync(); s.dSeg.sync(); setChk(s.bPr, s.pr); s.vBox.style.display = s.dim === 3 ? '' : 'none'; s.cv.style.touchAction = s.dim === 3 ? 'none' : 'pan-y';
    s.vB.forEach(function (b, i) { b.classList.toggle('on', Math.abs(s.cam.az - M2VIEW[i][1]) < 0.5 && Math.abs(s.cam.el - M2VIEW[i][2]) < 0.5); }); s.cv.setAttribute('aria-label', s.dim === 3 ? '水面を立体で見た図' : '水面を上から見た図');
  },
  graphOn: function (s) { return s.pr; },
  rays: function (s) {
    var b = [], k, v = m31PV(s), Z = s.v.Z, o = []; if (s.show !== 'f') { if (s.pl) for (k = -2; k <= 2; k++) b.push(k * 1.3 / Z); else for (k = 0; k < 12; k++) b.push(k / 12 * TAU - Math.PI + Math.PI / 12); }
    b.forEach(function (a) { var d = s.pl ? Math.abs(a - v) * Z / 1.3 : Math.abs(Math.atan2(Math.sin(a - v), Math.cos(a - v))) / 0.52; if (!s.pr || d > 0.4) o.push({ pts: m31Ray(s, a) }); }); if (s.pr) o.push({ pts: m31Ray(s, v), sel: true }); return o;
  },
  graph: function (s) {
    var rp = m31R(s, s.P[0], s.P[1]), b = Math.max(8, rp + 1.5);
    return { a: 0, b: b, P: rp, seg: [{ a: 0, b: b, d0: 0, lam: M3.lam, dim: rp > 0 && b < 16 }], f: function (r) { return s.t * M3.v < r ? 0 : Math.sin(TAU * (s.t / M3.T - r / M3.lam)); } };
  },
  bind: m31Bind,
  pic: function (s, ctx, g) {
    if (s.dim === 3) { m31Solid(s, ctx, g); return; }
    var X = m3X(g), Y = m3Y(g), sx = m31Src(s), rf = s.t * M3.v, rs = s.def.rays(s), u = Math.sin(TAU * s.t / M3.T);
    m3Wave(s, ctx, g, [s.pl, s.v.Z].join(), [function (x, y) { return [1, m31R(s, x, y) / M3.v]; }], 1.15);
    if (s.show !== 'r') m3Crests(s.t, M3.T, M3.lam, 0.05, Math.min(rf, 24)).forEach(function (d) {
      ctx.save(); ctx.strokeStyle = M3C.front; ctx.lineWidth = 2.2; if (s.pl) [1, -1].forEach(function (k) { ctx.beginPath(); ctx.moveTo(X(sx + k * d), 0); ctx.lineTo(X(sx + k * d), g.h); ctx.stroke(); }); else ringIn(ctx, X(0), Y(0), d * g.S, g.h / 2 + 4); ctx.restore();
    });
    rs.forEach(function (r) { m3Ray(ctx, g, r.pts, r.sel); if (r.sel || s.show === 'b') { var p = r.pts[0], e = r.pts[1], L = Math.hypot(e[0] - p[0], e[1] - p[1]), ux = (e[0] - p[0]) / L, uy = (e[1] - p[1]) / L; if (s.show !== 'r') m3Crests(s.t, M3.T, M3.lam, 0.8, Math.min(L, rf)).forEach(function (d) { m3Right(ctx, g, p[0] + ux * d, p[1] + uy * d, ux, uy, r.sel); }); } });
    if (s.pl) { ctx.save(); ctx.fillStyle = '#14171c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; var w = 7 + 2.5 * u; ctx.beginPath(); ctx.roundRect(X(sx) - w / 2, 10, w, g.h - 20, 3); ctx.stroke(); ctx.fill(); ctx.restore(); }
    else srcTop(ctx, X(0), Y(0), u, 0.9);
    m2Pill(ctx, '波源', Math.max(26, X(sx)), s.pl ? g.h - 16 : Y(0) + 25, 12, '#14171c'); m2P(ctx, X(s.P[0]), Y(s.P[1]), g.W, g.h);
    if (!s.t && !s.playing) bubble(ctx, '▶ スタートで、波が伝わっていく', s.pl ? g.W / 2 : X(0), Y(0) - 14, { size: g.W < 420 ? 12 : 14 });
  },
  right: function (s, R) {
    R.innerHTML = mathify('<div class="qcard"><p class="qt">波面と射線</p><p class="keybox">波面と射線は、いつも垂直</p>' +
      '<p><b>球面波</b>：点の波源から出る波。波面は、波源を中心とする球面（水面では円）になる。</p>' +
      '<p><b>平面波</b>：波面が平面になる波（水面では直線）。射線はどれも平行になる。</p>' +
      '<p>波源から十分に遠い所では、球面波の波面の一部は平面とみなせる。</p>' +
      m3Now('<span class="nw">$f=10$ Hz</span>、<span class="nw">$\\lambda=2.0$ cm</span>、<span class="nw">$v=f\\lambda=20$ cm/s</span>') + '</div>');
  }
});
/* 拡大したとき・波源を変えたとき、点 P を図の中に入れる */
function m31Fit(s) { if (!s.W) return; var g = m3Geo(s.W, s), mx = (g.W / 2 - 14) / g.S, my = (g.h / 2 - 14) / g.S; s.P = [clamp(s.P[0], s.pl ? m31Src(s) + 0.3 : -mx, mx), clamp(s.P[1], -my, my)]; }
/* 点 P：つかんで動かす。水面を押すと、そこへ移る。3 次元ではドラッグで回す（②-2 と同じ） */
function m31Bind(s) {
  var cv = s.cv, on = null, last = null, moved = false, pos = function (ev) { var r = cv.getBoundingClientRect(), g = m3Geo(s.W, s), x = ev.clientX - r.left, y = ev.clientY - r.top; return { x: (x - g.cx) / g.S, y: (g.cy - y) / g.S, near: Math.hypot(x - g.cx - s.P[0] * g.S, y - g.cy + s.P[1] * g.S) < 26 }; };
  var put = function (p) { s.P = [p.x, p.y]; m31Fit(s); s.draw(); };
  cv.addEventListener('touchstart', function (ev) { if (s.dim === 2 && ev.touches.length === 1 && pos(ev.touches[0]).near) ev.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', function (ev) { ev.stopImmediatePropagation(); var p = pos(ev); last = { x: ev.clientX, y: ev.clientY }; moved = false; on = s.dim === 3 ? 'cam' : p.near ? 'P' : 'tap'; if (on !== 'tap') { cv.setPointerCapture(ev.pointerId); ev.preventDefault(); } }, true);
  cv.addEventListener('pointermove', function (ev) {
    ev.stopImmediatePropagation(); var p = pos(ev); if (!on) { cv.style.cursor = s.dim === 3 || p.near ? 'grab' : 'pointer'; return; } var dx = ev.clientX - last.x, dy = ev.clientY - last.y; if (Math.hypot(dx, dy) > 4) moved = true;
    if (on === 'P') put(p); if (on === 'cam') { last = { x: ev.clientX, y: ev.clientY }; s.cam.az = (s.cam.az - dx * 0.32 + 540) % 360 - 180; s.cam.el = clamp(s.cam.el - dy * 0.26, M2EL, 88); m3Sync(s); s.draw(); }
  }, true);
  cv.addEventListener('pointerup', function (ev) { ev.stopImmediatePropagation(); if (on === 'tap' && !moved) put(pos(ev)); on = null; }, true);
  cv.addEventListener('pointercancel', function (ev) { ev.stopImmediatePropagation(); on = null; }, true);
}
/* 立体：②-2 と同じ塗る水面。波面は山の尾根 */
function m31Solid(s, ctx, g) {
  var W = g.W, el0 = s.cam.el * RAD, e = { S: g.S, cx: g.cx, cy: g.cy, ce: Math.cos(el0), se: Math.sin(el0), ca: Math.cos(s.cam.az * RAD), sa: Math.sin(s.cam.az * RAD), Z: 0.30 }, k = TAU / M3.lam, sx = m31Src(s), rf = s.t * M3.v, far = 14 / s.v.Z + 4;
  m2Water3(s, ctx, W, g, e, { key: [s.pl, s.v.Z].join(), half: false, amp: 1, lam: M3.lam, T: M3.T, arr: true, fn: function (x, y) { var r = m31R(s, x, y), a = r * k; _wc = Math.cos(a); _ws = Math.sin(a); _wk = r / M3.v; } });
  var P = function (x, y) { return m2SolidPt(e, x, y, m31U(s, x, y, s.t)); };
  if (s.show !== 'r') m3Crests(s.t, M3.T, M3.lam, 0.05, Math.min(rf, far)).forEach(function (d) {
    var c = [], i; if (s.pl) { [1, -1].forEach(function (sg) { c = []; for (i = -1; i <= 1; i++) c.push(P(sx + sg * d, i * far)); polyLine(ctx, c, M3C.front, 2.2); }); return; }
    for (i = -80; i <= 80; i++) c.push(P(d * Math.cos(Math.PI * i / 80), d * Math.sin(Math.PI * i / 80))); polyLine(ctx, c, M3C.front, 2.2);
  });
  s.def.rays(s).forEach(function (r) {
    var p = r.pts[0], q = r.pts[1], c = []; for (var i = 0; i <= 160; i++) c.push(P(p[0] + (q[0] - p[0]) * i / 160, p[1] + (q[1] - p[1]) * i / 160));
    polyLine(ctx, c, 'rgba(255,255,255,.8)', r.sel ? 6 : 3.6); polyLine(ctx, c, r.sel ? M3C.sel : M3C.ray, r.sel ? 3.6 : 1.6);
  });
  if (s.pl) { var b = []; for (var i = -8; i <= 8; i++) b.push(P(sx, i * 0.42 / s.v.Z)); polyLine(ctx, b, '#fff', 9); polyLine(ctx, b, '#14171c', 6); }
  else { var o = P(0, 0); srcDot(ctx, o.x, o.y); }
  var pp = P(s.P[0], s.P[1]); m2P(ctx, pp.x, pp.y, W, g.h);
}

/* =====================================================================
   ③-2・③-3 に共通：幅のある平面波（2026-12-27 作り直し）
   スタートを押すと、静かな水面に、左上から幅 w の平面波が進んできて、壁ではね返る（境界で曲がる）。線は、ボタンで後から重ねる。
   ・道のり：入射波 d = x sin i − y cos i、反射波 d = x sin i + y cos i、屈折波 d₂ = x sin r − y cos r（どれも壁・境界の原点から）
   ・着く時刻：τ = (d − d0)/v₁。屈折波は τ = d₂/v₂ − d0/v₁（境界で同じ時刻になる：sin i/v₁ = sin r/v₂）。d0：図に入ってくる所の道のり
   ・はしはなめらかに消す（幅のはしでの回折は描かない。④-3 で扱う）
   ===================================================================== */
function m3Beam(g, i) {
  var si = Math.sin(i), ci = Math.cos(i), yT = g.cy / g.S, vx = g.W / g.S / 2, w = Math.max(3, Math.min(4.6, 9 * ci)), h = w / 2, d0 = Infinity, n, try1 = function (x, y) { if (Math.abs(x * ci + y * si) < h) d0 = Math.min(d0, x * si - y * ci); };
  for (n = 0; n <= 120; n++) { try1(-vx + 2 * vx * n / 120, yT); try1(-vx, yT * n / 120); } if (d0 > 0) d0 = -yT; return { si: si, ci: ci, w: w, h: h, d0: d0, yT: yT, vx: vx };
}
function m3Env(b, p) { var u = clamp((b.h + 0.3 - Math.abs(p)) / 0.6, 0, 1); return u * u * (3 - 2 * u); }
/* 山の波面（帯の幅だけの線分）。ds：道のり、u：進む向き、n：波面の向き、h：帯の半分の幅、y0・y1：描く範囲 */
function m3Band(ctx, g, ds, u, n, h, y0, y1, col) {
  var X = m3X(g), Y = m3Y(g); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath();
  ds.forEach(function (d) { var c = m3Clip([u[0] * d - n[0] * h, u[1] * d - n[1] * h], [u[0] * d + n[0] * h, u[1] * d + n[1] * h], -20, y0, 20, y1); if (!c) return; ctx.moveTo(X(c[0][0]), Y(c[0][1])); ctx.lineTo(X(c[1][0]), Y(c[1][1])); }); ctx.stroke(); ctx.restore();
}
/* 道のり d = d0〜d0 + vt のうちの山。t0：原点に着く時刻（その道のりの 0） */
function m3BCr(t, lam, t0, a, b) { var v = lam / M3.T; return m3Crests(t, M3.T, lam, 0, t * v).map(function (d) { return d - t0 * v; }).filter(function (d) { return d > a && d < b; }); }
var M3SEG4 = [['n', '波だけ'], ['f', '波面'], ['r', '射線'], ['b', '両方']];

/* ---------- ③-2 反射（壁は腹。反射波は、鏡に映った波源から出た波と同じ） ---------- */
var M32 = { xs: -2.4, ys: 3.0 };
function m32X(s) { return s.pt ? M32.xs + M32.ys * Math.tan(s.v.i * RAD) : s.x0; }                               /* 選んだ射線が壁に当たる所 */
/* 入射波・反射波：(x, y) → [振幅, 着く時刻] */
function m32W(s, b) {
  if (s.pt) return [function (x, y) { return [y < 0 ? 0 : 1, Math.hypot(x - M32.xs, y - M32.ys) / M3.v]; }, function (x, y) { return [y < 0 ? 0 : 1, Math.hypot(x - M32.xs, y + M32.ys) / M3.v]; }];
  return [function (x, y) { return [y < 0 ? 0 : m3Env(b, x * b.ci + y * b.si), (x * b.si - y * b.ci - b.d0) / M3.v]; }, function (x, y) { return [y < 0 ? 0 : m3Env(b, x * b.ci - y * b.si), (x * b.si + y * b.ci - b.d0) / M3.v]; }];
}
DEFS.m3s2 = m3Def({
  id: 'm3s2', num: 2,
  title: '反射', short: '反射',
  desc: '波が壁に当たると、壁ではね返って進む。<span class="todo">スタートを押して、波がはね返る様子を見よう。次に「波面」「射線」を出して、入射角 $i$ と反射角 $j$ を比べよう。</span>',
  gTitle: '射線の上の波<span class="nw">（1 次元）</span>',
  vars: [{ k: 'i', label: '入射角 $i$', aria: '入射角', min: 0, max: 75, step: 5, def: 45, fmt: function (x) { return Math.round(x) + '°'; } }],
  seg: M3SEG4,
  init: function (s) { s.pt = false; s.show = 'n'; s.w1 = true; s.w2 = true; s.x0 = 0; },
  cyf: function (s) { return s.pt ? 0.56 : 0.88; },
  top: function (s, r) { s.kSeg = segBtns(r, '波源の形', [[false, '平面波'], [true, '点の波源（球面波）']], function () { return s.pt; }, function (x) { s.pt = x; if (x) s.v.i = Math.min(s.v.i, 60); m3Sync(s); s.syncSliders(true); s.draw(); s.renderRight(); }); },
  extra: function (s, r) { s.b1 = m3Chk(r, s, 'w1', '入射波'); s.b2 = m3Chk(r, s, 'w2', '反射波'); },
  sync: function (s) { if (!s.b2) return; s.kSeg.sync(); setChk(s.b1, s.w1); setChk(s.b2, s.w2); },
  rays: function (s) {
    if (s.pt) return m3List([-45, -30, -15, 0, 15, 30, 45, 60], s.v.i, 6, function (d) { var x = M32.xs + M32.ys * Math.tan(d * RAD), a = d * RAD; return [[M32.xs, M32.ys], [x, 0], [x + 12 * Math.sin(a), 12 * Math.cos(a)]]; });
    var b = m3Beam(m3Geo(s.W, s), s.v.i * RAD), o = [-2, 0, 2].map(function (k) { return k * b.w * 0.2 / b.ci; }); return m3List(o, clamp(s.x0, -b.h / b.ci, b.h / b.ci), 0.7, function (x) { return [[x - 16 * b.si, 16 * b.ci], [x, 0], [x + 16 * b.si, 16 * b.ci]]; });
  },
  rayAt: function (s, x, y, leg) { if (s.pt) return Math.atan2(x - M32.xs, leg ? y + M32.ys : M32.ys - y) / RAD; var t = Math.tan(s.v.i * RAD); return leg ? x - y * t : x + y * t; },
  setRay: function (s, v) { if (s.pt) s.v.i = clamp(Math.round(v), 0, 60); else { var b = m3Beam(m3Geo(s.W, s), s.v.i * RAD); s.x0 = clamp(v, -b.h / b.ci, b.h / b.ci); } },
  graph: function (s) {
    var a = s.v.i * RAD, b = m3Beam(m3Geo(s.W, s), a), L0 = s.pt ? M32.ys / Math.cos(a) : s.x0 * b.si - b.d0, h = M3.half, st = Math.max(-h, -L0);      /* L0：波が出た所（図に入る所）から壁までの道のり */
    return { a: -h, b: h, wall: 0, wallCol: '#8b6a43', wallName: '壁（腹）', seg: [{ a: st, b: 0, d0: -L0, lam: M3.lam, name: '入射波 →', off: !s.w1, dim: s.w1 && -st > 2.6 }, { a: 0, b: h, d0: -L0, lam: M3.lam, name: '反射波 →', bg: 'rgba(10,125,70,.08)', off: !s.w2, dim: s.w2 }], f: function (r) { return s.t * M3.v < r + L0 ? 0 : Math.sin(TAU * (s.t / M3.T - (r + L0) / M3.lam)); } };
  },
  pic: function (s, ctx, g) {
    var X = m3X(g), Y = m3Y(g), a = s.v.i * RAD, x0 = m32X(s), b = m3Beam(g, a), yT = b.yT, sw = Math.sin(a), cw = Math.cos(a), t0 = -b.d0 / M3.v, rf = s.t * M3.v, W2 = m32W(s, b);
    m3Wave(s, ctx, g, [s.pt, s.v.i, s.w1, s.w2].join(), [s.w1 && W2[0], s.w2 && W2[1]].filter(Boolean), s.w1 && s.w2 ? 1.6 : 1.15);
    if (s.show === 'f' || s.show === 'b') {
      if (s.pt) { if (s.w1) m3Circles(ctx, g, s.t, M3.T, M3.lam, M32.xs, M32.ys, M3C.front, 0, yT, rf); if (s.w2) m3Circles(ctx, g, s.t, M3.T, M3.lam, M32.xs, -M32.ys, M3C.front2, 0, yT, rf); }
      else { var ds = m3BCr(s.t, M3.lam, t0, -20, 20); if (s.w1) m3Band(ctx, g, ds, [sw, -cw], [cw, sw], b.h, 0, yT, M3C.front); if (s.w2) m3Band(ctx, g, ds, [sw, cw], [cw, -sw], b.h, 0, yT, M3C.front2); }
    }
    /* 壁 */
    ctx.save(); ctx.fillStyle = s.pt ? '#efe6d8' : '#c9ad84'; ctx.fillRect(0, Y(0), g.W, g.h - Y(0)); ctx.fillStyle = '#8b6a43'; ctx.fillRect(0, Y(0), g.W, 5); ctx.restore();
    var ry = s.show === 'r' || s.show === 'b';
    if (s.pt && s.w2 && s.show !== 'n') {                  /* 鏡に映った波源と、そこからの波（破線） */
      ctx.save(); ctx.beginPath(); ctx.rect(0, Y(0) + 5, g.W, g.h); ctx.clip(); ctx.strokeStyle = 'rgba(120,95,20,.55)'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 5]); m3Crests(s.t, M3.T, M3.lam, 0.05, Math.min(rf, 12)).forEach(function (r) { ctx.beginPath(); ctx.arc(X(M32.xs), Y(-M32.ys), r * g.S, 0, TAU); ctx.stroke(); }); ctx.restore();
    }
    if (ry) {
      var rs = s.def.rays(s);
      if (s.pt && s.w2) rs.forEach(function (r) { polyLine(ctx, [{ x: X(M32.xs), y: Y(-M32.ys) }, { x: X(r.pts[1][0]), y: Y(0) }], r.sel ? M3C.sel : 'rgba(20,23,28,.5)', r.sel ? 2.4 : 1.2, [6, 5]); });
      rs.forEach(function (r) { m3Ray(ctx, g, s.w1 && s.w2 ? r.pts : s.w1 ? r.pts.slice(0, 2) : s.w2 ? r.pts.slice(1) : [], r.sel); });
      if (s.show === 'b') { var q = rs[rs.length - 1].pts, L0 = s.pt ? M32.ys / cw : q[1][0] * sw - b.d0; m3Crests(s.t, M3.T, M3.lam, 0.6, rf).forEach(function (d) { var z = d - L0; if (s.w1 && z < -0.5) m3Right(ctx, g, q[1][0] + z * sw, -z * cw, sw, -cw, true); if (s.w2 && z > 0.5) m3Right(ctx, g, q[1][0] + z * sw, z * cw, sw, cw, true); }); }
      x0 = rs[rs.length - 1].pts[1][0]; m3Normal(ctx, g, x0, -0.35, Math.min(3.6, yT - 0.5)); if (s.w1) m3Ang(ctx, g, x0, 0, true, -1, a, 'i', M3C.i, 46); if (s.w2) m3Ang(ctx, g, x0, 0, true, 1, a, 'j', M3C.j, 46);
    }
    if (s.pt) { srcTop(ctx, X(M32.xs), Y(M32.ys), Math.sin(TAU * s.t / M3.T), 0.9); m2Pill(ctx, '波源', X(M32.xs) - 34, Y(M32.ys), 12, '#14171c'); if (s.w2 && s.show !== 'n') { srcTop(ctx, X(M32.xs), Y(-M32.ys), Math.sin(TAU * s.t / M3.T), 0.7); m2Pill(ctx, '壁に映った波源', X(M32.xs) + 66, Y(-M32.ys) + (g.W < 480 ? 16 : 0), 12, '#6b5a12'); } }
    m2Pill(ctx, '壁', g.W - 22, Y(0) + (s.pt ? 18 : Math.max(14, (g.h - Y(0)) / 2 + 3)), 12, '#5d4425'); if (!s.pt) m3Hint(s, ctx, g, b);
  },
  note: '※ 実際の約 1/10 の速さで描いている。白い線は入射波の山、黄色い線は反射波の山の波面。',
  right: function (s, R) {
    var i = Math.round(s.v.i);
    R.innerHTML = mathify('<div class="qcard"><p class="qt">反射の法則</p><div class="qeq key">$$i=j$$</div><p><b>入射角 $i$</b>・<b>反射角 $j$</b> は、壁に垂直な線（法線）と射線の間の角。</p>' + m3Now('<span class="nw">$i=' + i + '\\degree$</span>、<span class="nw">$j=' + i + '\\degree$</span>') +
      '<p>反射しても、波の速さ・振動数・波長は変わらない。</p>' + (s.pt ? '<p>反射波は、壁に対して波源と対称な点（壁に映った波源）から出た波と同じ形になる。</p>' : '') +
      '<p>この図では、水面の波が壁で最も大きくゆれる（壁の所が<b>腹</b>）。1 次元の波の<b>自由端反射</b>にあたる。</p>' + basicLink('2-2', '②-2') + '</div>');
  }
});
/* まだ波が来ていないとき：どこから来るかを示す */
function m3Hint(s, ctx, g, b) {
  if (s.t || s.playing) return; var X = m3X(g), Y = m3Y(g), k = Math.min(5.2, Math.abs(b.d0) - 0.9), x = X(-k * b.si), y = Y(k * b.ci); m2Go4(ctx, x, y, x + 62 * b.si, y + 62 * b.ci, '#e07b18', 6); m2Pill(ctx, '▶ スタートで、波がここから進んでくる', Math.max(x + 24, 128), Math.max(18, y - 16), g.W < 420 ? 11 : 13, '#a8560a');
}

/* =====================================================================
   ③-3 透過と屈折（境界 y = 0。上が媒質 1、下が媒質 2。波は上から下へ）
   ・屈折波の位相は、境界で入射波とつながる（sin i/λ₁ = sin r/λ₂）。振幅は 1 とする
   ・反射波（スイッチ）の振幅：水面の変位がつながる条件から R = (v₁cos i − v₂cos r)/(v₁cos i + v₂cos r)
   ・全反射：反射波の振幅 1。媒質 2 には進む波がなく、境界のすぐ下だけがゆれる（深さとともに小さくなる）。反射のときの位相のずれは考えない
   ===================================================================== */
function m33q(s) {
  var a = s.v.i * RAD, l1 = s.rev ? M3.lam2 : M3.lam, l2 = s.rev ? M3.lam : M3.lam2, v1 = s.rev ? M3.v2 : M3.v, v2 = s.rev ? M3.v : M3.v2, sr = Math.sin(a) * l2 / l1, tot = sr > 1 + 1e-9; sr = Math.min(1, sr); var cr = Math.sqrt(1 - sr * sr), ci = Math.cos(a);
  return { i: a, l1: l1, l2: l2, v1: v1, v2: v2, sr: sr, cr: cr, r: Math.asin(sr), tot: tot, R: tot ? 1 : (v1 * ci - v2 * cr) / (v1 * ci + v2 * cr), kap: tot ? TAU / l2 * Math.sqrt(Math.pow(Math.sin(a) * l2 / l1, 2) - 1) : 0 };
}
/* 入射波、屈折波（全反射のときは境界のすぐ下のゆれ）、反射波：(x, y) → [振幅, 着く時刻] */
function m33W(q, b, ref) {
  var tr = q.sr / Math.max(q.cr, 1e-3), ti = b.si / b.ci, t0 = -b.d0 / q.v1;
  var o = [function (x, y) { if (y >= 0) return [m3Env(b, x * b.ci + y * b.si), (x * b.si - y * b.ci) / q.v1 + t0]; if (q.tot) return [2 * m3Env(b, x * b.ci) * Math.exp(q.kap * y), x * b.si / q.v1 + t0]; return [m3Env(b, (x + y * tr) * b.ci), (x * q.sr - y * q.cr) / q.v2 + t0]; }];
  if (q.tot || ref) o.push(function (x, y) { return [y < 0 ? 0 : q.R * m3Env(b, (x - y * ti) * b.ci), (x * b.si + y * b.ci) / q.v1 + t0]; }); return o;
}
DEFS.m3s3 = m3Def({
  id: 'm3s3', num: 3,
  title: '透過と屈折', short: '透過と屈折',
  desc: '波の速さが変わる境界を通ると、波長が変わる。<span class="todo">スタートを押して、境界で波が曲がる様子を見よう。次に「波面」「射線」を出し、入射角 $i$ を変えて比べよう。</span>',
  gTitle: '射線の上の波<span class="nw">（1 次元）</span>',
  credit: '本教材の画面構成・機能は、湯淺弘一氏（宮崎県 高校物理教諭）の「高校物理のイメージ教材」より「波の屈折」を参考に作成しました。',
  vars: [{ k: 'i', label: '入射角 $i$', aria: '入射角', min: 0, max: 75, step: 5, def: 45, fmt: function (x) { return Math.round(x) + '°'; } }],
  seg: M3SEG4,
  init: function (s) { s.rev = false; s.show = 'n'; s.dots = false; s.ref = false; s.x0 = 0; },
  top: function (s, r) {
    s.kSeg = segBtns(r, '波の進む向き', [[false, '媒質 1（速い）→ 媒質 2（遅い）'], [true, '媒質 1（遅い）→ 媒質 2（速い）']], function () { return s.rev; }, function (x) { s.rev = x; m3Sync(s); s.draw(); s.renderRight(); });
    /* 入射角の目盛りの上：0° だけが「透過」、ほかは全部「屈折」 */
    var inp = s.sl.i.inp, h = el('div', 'iband', '<span class="a">透過</span><span class="b">屈折</span>'); inp.parentNode.classList.add('hasband'); inp.parentNode.appendChild(h); s.band = h;
  },
  extra: function (s, r) { s.b1 = m3Chk(r, s, 'dots', '射線に沿って並ぶ点'); s.b2 = m3Chk(r, s, 'ref', '反射波も表示'); },
  onResize: function (s) { var p = s.sl.i.inp; if (s.band && p.offsetWidth) { s.band.style.left = p.offsetLeft + 'px'; s.band.style.width = p.offsetWidth + 'px'; s.band.style.top = p.offsetTop - 15 + 'px'; } },
  sync: function (s) { if (!s.b2) return; s.kSeg.sync(); setChk(s.b1, s.dots); setChk(s.b2, s.ref); },
  rays: function (s) {
    var q = m33q(s), b = m3Beam(m3Geo(s.W, s), q.i), o = [-2, 0, 2].map(function (k) { return k * b.w * 0.2 / b.ci; });
    return m3List(o, clamp(s.x0, -b.h / b.ci, b.h / b.ci), 0.7, function (x) { return [[x - 16 * b.si, 16 * b.ci], [x, 0], q.tot ? [x + 16 * b.si, 16 * b.ci] : [x + 16 * q.sr, -16 * q.cr]]; });
  },
  rayAt: function (s, x, y, leg) { var q = m33q(s), t = Math.tan(q.i); return !leg ? x + y * t : q.tot ? x - y * t : x + y * q.sr / Math.max(0.05, q.cr); },
  setRay: function (s, v) { var b = m3Beam(m3Geo(s.W, s), s.v.i * RAD); s.x0 = clamp(v, -b.h / b.ci, b.h / b.ci); },
  graph: function (s) {
    var q = m33q(s), b = m3Beam(m3Geo(s.W, s), q.i), L0 = s.x0 * b.si - b.d0, h = M3.half, l = q.tot ? q.l1 : q.l2, d2 = L0 * l / q.l1;      /* 図に入る所から境界までの道のり（媒質 2 の長さに直したものが d2） */
    return { a: -h, b: h, wall: 0, wallName: '境界', seg: [{ a: Math.max(-h, -L0), b: 0, d0: -L0, lam: q.l1, sub: '1', name: '媒質 1（' + (s.rev ? '遅い' : '速い') + '）', dim: true }, { a: 0, b: h, d0: -d2, lam: l, sub: q.tot ? '1' : '2', name: q.tot ? '反射波（媒質 1）' : '媒質 2（' + (s.rev ? '速い' : '遅い') + '）', bg: q.tot ? 'rgba(209,53,43,.08)' : 'rgba(20,80,150,.09)', dim: true }],
      f: function (r) { var p = s.t / M3.T - (r < 0 ? (r + L0) / q.l1 : (r + d2) / l); return p < 0 ? 0 : Math.sin(TAU * p); } };
  },
  pic: function (s, ctx, g) {
    var X = m3X(g), Y = m3Y(g), q = m33q(s), b = m3Beam(g, q.i), si = b.si, ci = b.ci, yT = b.yT, yB = (g.cy - g.h) / g.S, rf = q.tot || s.ref, t0 = -b.d0 / q.v1;
    m3Wave(s, ctx, g, [s.v.i, s.rev, s.ref].join(), m33W(q, b, s.ref), q.tot ? 1.6 : 1.15);
    ctx.save(); ctx.fillStyle = 'rgba(20,23,28,.16)'; if (s.rev) ctx.fillRect(0, 0, g.W, g.cy); else ctx.fillRect(0, g.cy, g.W, g.h - g.cy); ctx.restore();      /* 遅い所（浅い所）を少し暗く */
    if (s.show === 'f' || s.show === 'b') {
      var ds = m3BCr(s.t, q.l1, t0, -20, 20); m3Band(ctx, g, ds, [si, -ci], [ci, si], b.h, 0, yT, M3C.front); if (!q.tot && q.cr > 0.02) m3Band(ctx, g, m3BCr(s.t, q.l2, t0, -20, 20), [q.sr, -q.cr], [q.cr, q.sr], b.h * q.cr / ci, yB, 0, M3C.front); if (rf) { ctx.save(); if (!q.tot) ctx.globalAlpha = 0.6; m3Band(ctx, g, ds, [si, ci], [ci, -si], b.h, 0, yT, M3C.front2); ctx.restore(); }
    }
    polyLine(ctx, [{ x: 0, y: g.cy }, { x: g.W, y: g.cy }], '#fff', 5); polyLine(ctx, [{ x: 0, y: g.cy }, { x: g.W, y: g.cy }], '#14171c', 2.6);
    if (s.show === 'r' || s.show === 'b') {
      var rs = s.def.rays(s), xs = rs[rs.length - 1].pts[1][0], both = s.show === 'b'; if (s.ref && !q.tot) { polyLine(ctx, [{ x: X(xs), y: g.cy }, { x: X(xs + 9 * si), y: Y(9 * ci) }], '#fff', 4); polyLine(ctx, [{ x: X(xs), y: g.cy }, { x: X(xs + 9 * si), y: Y(9 * ci) }], M3C.sel, 2, [7, 5]); }
      rs.forEach(function (r) { m3Ray(ctx, g, r.pts, r.sel); });
      rs.forEach(function (r) {
        var x = r.pts[1][0], T0 = t0 + x * si / q.v1, u2 = q.tot ? [si, ci] : [q.sr, -q.cr], l2 = q.tot ? q.l1 : q.l2;
        m3BCr(s.t, q.l1, T0, -16, 0).forEach(function (d) { var px = x + d * si, py = -d * ci; if (r.sel && both && d < -0.4) m3Right(ctx, g, px, py, si, -ci, true); if (s.dots) m3Dot(ctx, X(px), Y(py), r.sel); });
        m3BCr(s.t, l2, T0, 0, 16).forEach(function (d) { var px = x + d * u2[0], py = d * u2[1]; if (r.sel && both && d > 0.4) m3Right(ctx, g, px, py, u2[0], u2[1], true); if (s.dots) m3Dot(ctx, X(px), Y(py), r.sel); });
      });
      m3Normal(ctx, g, xs, 2.6, -2.6); m3Ang(ctx, g, xs, 0, true, -1, q.i, 'i', M3C.i, 46); if (q.tot) m3Ang(ctx, g, xs, 0, true, 1, q.i, 'j', M3C.j, 46); else m3Ang(ctx, g, xs, 0, false, 1, q.r, 'r', M3C.r, 46);
    }
    var sm = g.W < 480, nm = function (n, slow) { return '媒質 ' + n + '：' + (slow ? '遅い・波長が短い' : '速い・波長が長い'); }, pl = function (tx, y) { ctx.save(); ctx.font = '700 ' + (sm ? 11 : 12.5) + 'px ' + FONT; var w = ctx.measureText(tx).width + 10; ctx.restore(); m2Pill(ctx, tx, g.W - w / 2 - 8, y, sm ? 11 : 12.5, '#14171c'); };
    pl(nm(1, s.rev), g.cy - 17); pl(nm(2, !s.rev), g.cy + 18); if (q.tot && s.t > t0) bubble(ctx, '全反射！', X(0) + 10, Y(-0.25), { size: 15, side: 'up', dx: sm ? -58 : 0, bg: '#fde2dc', border: '#d1352b', color: '#9b2418' }); m3Hint(s, ctx, g, b);
  },
  right: function (s, R) {
    var q = m33q(s), i = Math.round(s.v.i), n = s.rev ? '\\dfrac{1}{\\sqrt2}' : '\\sqrt2', crit = s.rev && i === 45, r = q.r / RAD, rt = Math.abs(r - Math.round(r)) < 1e-6 ? Math.round(r) : fmt(r, 1);
    R.innerHTML = mathify('<div class="qcard"><p class="qt">屈折の法則</p><div class="qeq key">$$\\frac{\\sin i}{\\sin r}=\\frac{v_1}{v_2}=\\frac{\\lambda_1}{\\lambda_2}=n_{12}$$</div><p>$n_{12}$ を、媒質 1 に対する媒質 2 の<b>屈折率（相対屈折率）</b>という。</p>' +
      m3Now('<span class="nw">$n_{12}=' + n + '$</span>、<span class="nw">$i=' + i + '\\degree$</span> → ' + (q.tot ? '<b class="jg2">屈折波は出ない（全反射）</b>' : '<span class="nw">$r=' + rt + '\\degree$</span>' + (i === 0 ? '　（まっすぐ透過する）' : ''))) +
      '<table class="reltab m3t"><thead><tr><th></th><th>媒質 1</th><th>媒質 2</th></tr></thead><tbody><tr><th>速さ</th><td>$' + (s.rev ? '14' : '20') + '$ cm/s</td><td>$' + (s.rev ? '20' : '14') + '$ cm/s</td></tr><tr><th>波長</th><td>$' + (s.rev ? '1.4' : '2.0') + '$ cm</td><td>$' + (s.rev ? '2.0' : '1.4') + '$ cm</td></tr><tr><th>振動数</th><td>$10$ Hz</td><td>$10$ Hz</td></tr></tbody></table>' +
      '<p class="keybox">振動数 $f$ は変わらない</p>' +
      (s.rev ? '<p><b>【発展】全反射</b>：遅い所から速い所へ進むときは $r\\gt i$ になる。$r=90\\degree$ になる入射角を<b>臨界角</b>といい、この図では $45\\degree$。' + (crit ? '<b>いま、ちょうど臨界角。</b>' : '') + '入射角が臨界角をこえると、波は全部反射する。</p>' : '') + '</div>');
  }
});
