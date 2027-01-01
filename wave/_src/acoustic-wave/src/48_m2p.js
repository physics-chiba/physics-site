/* ===== 48_m2p.js ===== */
/* =========================================================================
   48_m2p.js … wave.html ②-2（60_m2.js）から写した部品：強めあう点・弱めあう点、観測者での波の重なり方（1 次元）、全画面のボタン
   ・drawM2P の s は、①音源 A・B を結ぶ線を x 軸にとった入れもの { q, t, P, w1, w2, pcv, pbox }（②-1-1 の a21Prox が作る）
   ========================================================================= */
'use strict';
function m2Judge(q, x, y) {
  var l1 = Math.hypot(x + q.d / 2, y), l2 = Math.hypot(x - q.d / 2, y), D = Math.abs(l1 - l2), n = D / q.lam * 2, k = Math.round(n), on = Math.abs(n - k) < 0.02;
  return { l1: l1, l2: l2, D: D, k: k, on: on, k2: on ? ((k % 2 === 0) !== q.opp ? 'S' : 'W') : '' };
}
function m2Cross(q, t, rm, strong, weak) {
  var o = [], R = function (opp) { var a = []; for (var k = 0; k < 2; k++) for (var n = -1; n < 60; n++) { var f = t / q.T; f -= Math.floor(f); var r = q.lam * (f - 0.25 - k * 0.5 - (opp ? 0.5 : 0) + n); if (r > 1e-6 && r < rm) a.push([r, k]); } return a; }, A = R(false), B = R(q.opp);
  A.forEach(function (a) { B.forEach(function (b) {
    var st = a[1] === b[1]; if (!(st ? strong : weak) || a[0] + b[0] < q.d - 1e-9 || Math.abs(a[0] - b[0]) > q.d + 1e-9) return;
    var x = (a[0] * a[0] - b[0] * b[0]) / (2 * q.d), y = Math.sqrt(Math.max(0, a[0] * a[0] - (x + q.d / 2) * (x + q.d / 2))); o.push([x, y, st]); if (y > 1e-6) o.push([x, -y, st]);
  }); });
  return o;
}
function ringIn(ctx, x, y, R, hh) {
  if (!(R > 0)) return; if (R <= hh) { ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke(); return; }
  var a = Math.asin(hh / R); ctx.beginPath(); ctx.arc(x, y, R, -a, a); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, R, Math.PI - a, Math.PI + a); ctx.stroke();
}
function m2Lam(n) { var k = Math.round(n * 2) / 2, on = Math.abs(n - k) < 0.005; return (on ? (k === 1 ? '' : String(k)) : fmt(n, 2)) + 'λ'; }
function m2DragTag(ctx, W, y) { ctx.save(); ctx.font = '700 10.5px ' + FONT; var w = ctx.measureText('ドラッグして視点を動かせます').width + 10; ctx.restore(); m2Pill(ctx, 'ドラッグして視点を動かせます', W - w / 2 - 6, y, 10.5, '#3a414c'); }
function m2PGeo(W) { var sm = W < 420, a = sm ? 29 : 37, g0 = sm ? 26 : 40, xc = W / 2, rise = sm ? 40 : 48, yP = 2 * a + (sm ? 46 : 50); return { a: a, g0: g0, xc: xc, rise: rise, yP: yP, L: xc - g0 - (sm ? 24 : 34), H: yP + rise + a + 46, sm: sm }; }
function m2Go(ctx, x0, y0, x1, y1, col) { ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); var L = Math.hypot(x1 - x0, y1 - y0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-13, -8); ctx.lineTo(-13, -3.4); ctx.lineTo(-L, -3.4); ctx.lineTo(-L, 3.4); ctx.lineTo(-13, 3.4); ctx.lineTo(-13, 8); ctx.closePath(); ctx.fill(); ctx.restore(); }
function drawM2P(s) {
  if (!s.pcv.offsetParent) return;
  var W = Math.max(240, Math.floor(s.pbox.clientWidth - parseFloat(getComputedStyle(s.pbox).paddingLeft) * 2)), g = m2PGeo(W), ctx = prep(s.pcv, W, g.H), q = s.q, t = s.t, j = m2Judge(q, s.P[0], s.P[1]), a = g.a, k = g.L / Math.max(j.l1, j.l2, 2 * q.lam), yv = [0, 0];
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, g.H);
  [[-1, j.l1, s.w1, M2C.a, 1, '1'], [1, j.l2, s.w2, M2C.b, q.opp ? -1 : 1, '2']].forEach(function (p, n) {
    if (!p[2] && (s.w1 || s.w2)) return; var sd = p[0], l = p[1], xe = g.xc + sd * g.g0, X = function (r) { return xe + sd * (l - r) * k; }, tl = g.rise * clamp(1.5 * s.P[1] / l, -1, 1), B = function (r) { return g.yP + tl * (l - r) * k / g.L; };      /* r：波源からの道のり。B：変位 0 の線。かたむき tl は点 P の位置に合わせる：S₁S₂ の線の上なら一直線、線より下（図の下の部分）なら逆向き（2026-12-28 千葉さん） */
    var f = function (r) { return p[4] * Math.sin(TAU * (t / q.T - r / q.lam)); }, e = a + 5, r, m, half = q.lam / 2;
    /* 面。半波長ごとに色を変える */
    for (m = 0; m * half < l - 1e-9; m++) { r = Math.min(l, (m + 1) * half); ctx.fillStyle = m % 2 ? '#fff' : '#f5ecdd'; ctx.strokeStyle = '#cfc8bb'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(m * half), B(m * half) - e); ctx.lineTo(X(r), B(r) - e); ctx.lineTo(X(r), B(r) + e); ctx.lineTo(X(m * half), B(m * half) + e); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    dotted(ctx, X(0), B(0), X(l), B(l), 'rgba(20,23,28,.7)', [5, 4]);
    if (p[2]) {
      var c = []; for (m = 0; m <= 200; m++) { r = l * m / 200; c.push({ x: X(r), y: B(r) - a * f(r) }); } polyLine(ctx, c, p[3], 3);
      yv[n] = f(l); srcDot(ctx, X(0), B(0) - a * f(0)); ctx.save(); ctx.fillStyle = p[3]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(X(l), B(l) - a * yv[n], 5.5, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
      /* 進む向き */
      if (l * k > 60) { var u = Math.min(l * 0.62, l - 22 / k), r0 = u - 17 / k, r1 = u + 17 / k; m2Go(ctx, X(r0), B(r0) - e - 13, X(r1), B(r1) - e - 13, p[3]); }
    } else srcDot(ctx, X(0), B(0));
    label(ctx, n ? 'B' : 'A', X(0) + sd * (g.sm ? 13 : 17), B(0), { size: 16, bold: true });
    /* 波長 λ（波源のとなりの 1 波長）と、道のり l */
    var bar = function (ra, rb, dy, nm, sub, tail) {
      var x0 = X(ra), y0 = B(ra) + dy, x1 = X(rb), y1 = B(rb) + dy, D = Math.hypot(x1 - x0, y1 - y0); if (D < 14) return; ctx.save(); ctx.strokeStyle = ctx.fillStyle = '#14171c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      [[x0, y0, (x1 - x0) / D, (y1 - y0) / D], [x1, y1, (x0 - x1) / D, (y0 - y1) / D]].forEach(function (v) { ctx.beginPath(); ctx.moveTo(v[0], v[1]); ctx.lineTo(v[0] + v[2] * 7 - v[3] * 3.2, v[1] + v[3] * 7 + v[2] * 3.2); ctx.lineTo(v[0] + v[2] * 7 + v[3] * 3.2, v[1] + v[3] * 7 - v[2] * 3.2); ctx.closePath(); ctx.fill(); }); ctx.restore();
      if (sub) { var xm = clamp((x0 + x1) / 2, 40, W - 40); sym(ctx, nm, xm - 16, (y0 + y1) / 2 + 17, { size: 15, sub: sub }); label(ctx, '= ' + tail, xm - 4, (y0 + y1) / 2 + 17, { size: 12.5, bold: true, align: 'left' }); } else sym(ctx, nm, (x0 + x1) / 2, (y0 + y1) / 2 - 11, { size: 15 });
    };
    if (l >= q.lam && q.lam * k > 20) bar(0, q.lam, -e - 8, 'λ'); bar(0, l, e + 9, 'l', p[5], m2Lam(l / q.lam));
  });
  /* まん中：点 P */
  var y = function (v) { return g.yP - a * v; }, sum = yv[0] + yv[1], ph1 = s.w1 ? 1 : 0, ph2 = s.w2 ? (q.opp ? -1 : 1) : 0, dl = TAU * (j.l1 - j.l2) / q.lam, amp = Math.sqrt(Math.max(0, ph1 * ph1 + ph2 * ph2 + 2 * ph1 * ph2 * Math.cos(dl)));
  ctx.save(); ctx.fillStyle = 'rgba(28,143,74,.14)'; ctx.beginPath(); ctx.roundRect(g.xc - 8, y(amp) - 8, 16, 2 * a * amp + 16, 8); ctx.fill(); ctx.restore();      /* 点 P がゆれるはば */
  axisArrow(ctx, g.xc, y(-2) + 10, g.xc, y(2) - 24, '#69717d'); dotted(ctx, g.xc - g.g0, g.yP, g.xc + g.g0, g.yP, 'rgba(20,23,28,.7)', [5, 4]);
  if (s.w1) dotted(ctx, g.xc - g.g0, y(yv[0]), g.xc, y(yv[0]), M2C.a, [3, 3]);
  if (s.w2) dotted(ctx, g.xc + g.g0, y(yv[1]), g.xc, y(yv[1]), M2C.b, [3, 3]);
  var dx = g.sm ? 10 : 13; if (s.w1) m2VArrow(ctx, g.xc - dx, g.yP, y(yv[0]), M2C.a, 3.4); if (s.w2) m2VArrow(ctx, g.xc + dx, y(yv[0]), y(sum), M2C.b, 3.4);
  bead(ctx, g.xc, y(sum), 8, M2C.sum); label(ctx, s.w1 !== s.w2 ? '観測者での変位' : '観測者での合成波', g.xc, y(-2) + (g.sm ? 44 : 24), { size: g.sm ? 11.5 : 13, bold: true, color: '#14653a' });
}
function fullBtn(s, row) {
  var sec = s.L.closest('.sec'), b = s.bFull = el('button', 'b fullb pushme', '⛶ 全画面'); b.type = 'button'; row.appendChild(b);
  var fit = function () { if (!s.fs) return; var u = 0; [].forEach.call(s.L.children, function (c) { if (c !== s.cw && c.offsetParent !== null) u += c.offsetHeight + 12; }); s.fsH = window.innerHeight - u - 22; s.resize(); s.draw(); };
  s.setFull = function (on) {
    if (s.fs === on) return; s.fs = on; s.L.classList.toggle('fullon', on); sec.classList.toggle('secfull', on); document.documentElement.classList.toggle('hasfull', on); b.textContent = on ? '✕ 全画面をやめる（Esc）' : '⛶ 全画面';
    if (on) { if (sec.requestFullscreen) { var p = sec.requestFullscreen(); if (p && p.catch) p.catch(function () {}); } fit(); setTimeout(fit, 60); }
    else { if (document.fullscreenElement === sec) document.exitFullscreen(); s.resize(); s.draw(); s.L.scrollIntoView({ block: 'nearest' }); }
  };
  b.addEventListener('click', function () { b.classList.remove('pushme'); s.setFull(!s.fs); });
  document.addEventListener('fullscreenchange', function () { if (s.fs && !document.fullscreenElement) s.setFull(false); else if (!s.fs && document.fullscreenElement === sec) document.exitFullscreen(); else fit(); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && s.fs) s.setFull(false); }); window.addEventListener('resize', function () { setTimeout(fit, 30); });
}
