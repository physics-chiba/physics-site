/* ===== 60_m2.js ===== */
/* =========================================================================
   60_m2.js … モード② 音の性質　（②-1-1 は 61_a21.js）②-1-2 音の干渉 〜クインケ管〜（id：a2s2）
   ・音の速さは 340 m/s。音の大きさ ＝ 重なった波の振幅 ÷ 2A（0〜1）。2 つの波の振幅は同じとし、距離による弱まりは描かない
   ・音の大きさのグラフは、歩いた所・引き出した所だけに出る（答えを最初から見せない）
   ========================================================================= */
'use strict';
var A2 = { V: 340, K: 2000, d: 0.5, X: 1.20, Y: 0.56, YM: 0.5, VOL: 0.3 };      /* d：スピーカーの間隔の最初の値、X：歩く線まで〔m〕 */
function loudWord(r) { return r > 0.97 ? '最大' : r > 0.7 ? '大きい' : r > 0.3 ? '中くらい' : r > 0.03 ? '小さい' : '最小'; }
function loudCol(r) { return r > 0.7 ? '#0a8f45' : r > 0.3 ? '#c9670c' : '#d1352b'; }
/* 音を鳴らす・止めるボタンと音量。vol() は 0〜1、voices() は鳴らす音 */
function sndBox(s, owner, name, voices, vol) {
  var sr = el('div', 'spkrow'), b = el('button', 'b spk pushme', name); b.type = 'button'; s.spk = b; sr.appendChild(b); spkVol(b, owner);
  b.addEventListener('click', function () { b.classList.remove('pushme'); if (AUDIO.owner() === owner) AUDIO.stop(); else AUDIO.play(owner, voices(), vol()); spkLab(b, owner, name); });
  s.snd = function (re) { if (AUDIO.owner() !== owner) return; if (re) AUDIO.play(owner, voices(), vol()); else AUDIO.setVol(owner, vol()); };
  AUDIO.onChange(function () { spkLab(b, owner, name); }); return sr;
}
/* 図の中の「主役」をつかんで動かす。hit(x, y) → つかめるか、move(x, y)。つかめない所は、ページのスクロールをじゃましない */
function grabBind(s, hit, move) {
  var cv = s.cv, on = false, pos = function (ev) { var r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  cv.addEventListener('touchstart', function (ev) { var p = pos(ev.touches[0]); if (ev.touches.length === 1 && hit(p[0], p[1])) ev.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', function (ev) { var p = pos(ev); ev.stopImmediatePropagation(); if (!hit(p[0], p[1])) return; on = true; cv.setPointerCapture(ev.pointerId); cv.style.cursor = 'grabbing'; ev.preventDefault(); }, true);
  cv.addEventListener('pointermove', function (ev) { var p = pos(ev); ev.stopImmediatePropagation(); if (on) move(p[0], p[1]); else cv.style.cursor = hit(p[0], p[1]) ? 'grab' : 'default'; }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function (ev) { ev.stopImmediatePropagation(); on = false; }, true); });
}
/* 人（上半身と足。(x, y) は耳の高さ） */
function person(ctx, x, y, k, col) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round'; [['#fff', 7], [col, 3.4]].forEach(function (q) { ctx.strokeStyle = q[0]; ctx.lineWidth = q[1]; ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, TAU); ctx.moveTo(0, 8); ctx.lineTo(0, 26); ctx.lineTo(-7, 40); ctx.moveTo(0, 26); ctx.lineTo(7, 40); ctx.moveTo(-9, 15); ctx.lineTo(9, 15); ctx.stroke(); }); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill(); ctx.restore(); }

/* =====================================================================
   ②-1-2 クインケ管。P で 2 つに分かれ、左の道（A）と右の道（B）を通って Q で重なる
   ・管は、まっすぐな部分（長さ a）と半円（半径 r）。右の管を x だけ引き出すと、右の道は 2x 長くなる
   ===================================================================== */
var A22 = { a: 0.24, r: 0.07, K: 850, xm: 0.30 };
function a22Q(s) { return { f: s.v.f, lam: A2.V / s.v.f, x: s.v.x }; }
function a22Amp(q, x) { return Math.abs(Math.cos(TAU * x / q.lam)); }      /* 経路差 2x → |cos(π·2x/λ)| */
/* 道の上の点：P からの道のり d。sd：−1 左、1 右。b：まっすぐな部分の長さ。返す値 [x, y, 法線x, 法線y]〔m〕（y は上向き、まん中が 0） */
function a22Pt(sd, b, d) { var r = A22.r, h = Math.PI * r; if (d <= b) return [sd * d, r, 0, 1]; if (d <= b + h) { var a = Math.PI / 2 - (d - b) / r; return [sd * (b + r * Math.cos(a)), r * Math.sin(a), sd * Math.cos(a), Math.sin(a)]; } return [sd * (2 * b + h - d), -r, 0, -1]; }
function a22L(b) { return 2 * b + Math.PI * A22.r; }
function a22Geo(W) { if (window.innerHeight < 560) W = Math.min(W, 440); var S = (W - 20) / (2 * A22.a + A22.xm + 2 * A22.r + 0.09), th = clamp(S * 0.055, 14, 34); return { S: S, th: th, xc: 12 + (A22.a + A22.r + 0.035) * S, yc: 62 + th / 2 + A22.r * S, yb: 62 + th + 2 * A22.r * S + 62 }; }
DEFS.a2s2 = {
  id: 'a2s2', mode: 'mode2', num: '1-2', title: '音の干渉 〜クインケ管〜', short: '干渉 〜クインケ管〜',
  desc: 'P から入れた音は、左の管（A）と右の管（B）に分かれ、Q で重なって干渉する。このような装置を<b>クインケ管</b>という。<span class="todo">🔊 を押し、右の管をゆっくり引き出して、音が最小になる所を探そう。</span>',
  strobe: false,
  vars: [
    { k: 'x', label: '引き出した長さ $x$', aria: '引き出した長さ', min: 0, max: 0.3, step: 0.005, def: 0, tu: 'm', fmt: function (x) { return fmt(x, 3) + ' m'; } },
    { k: 'f', label: '振動数 $f$', aria: '振動数', min: 500, max: 1700, step: 10, def: 850, tu: 'Hz', fmt: function (x) { return x + ' Hz'; } }
  ],
  init: function (s) { s.lo = s.hi = s.v ? s.v.x || 0 : 0; s.rec = false; }, onDefaults: function (s) { s.lo = s.hi = s.v.x; s.rec = false; s._gk = ''; s.snd(true); s.sl.x.row.classList.add('pushrow'); },
  onChanged: function (s, k) { if (k === 'f') { s.lo = s.hi = s.v.x; s.rec = false; } else s.rec = true; s.lo = Math.min(s.lo, s.v.x); s.hi = Math.max(s.hi, s.v.x); if (k === 'x') s.sl.x.row.classList.remove('pushrow'); s.snd(k === 'f'); return 'keepT'; },
  tEnd: function () { return 20; }, tFmt: function (t) { return fmt(t / A22.K * 1000, 1) + ' ms'; },
  height: function (s, w) { return Math.round(a22Geo(w).yb + (w < 480 ? 122 : window.innerHeight < 560 ? 124 : 146)); },
  buttons: [],
  afterBuild: function (s) {
    s.R.innerHTML = ''; s.gbox = el('div', 'qcard', '<p class="qt">引き出した長さと音の大きさ</p>'); s.gcv = el('canvas', 'a22g'); s.gcv.setAttribute('aria-label', '引き出した長さと音の大きさのグラフ'); s.gbox.appendChild(s.gcv); s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn); s.R.insertBefore(s.gbox, s.Rdyn);
    s.sl.x.row.classList.add('pushrow'); s.L.querySelector('.playbar').insertAdjacentElement('beforebegin', sndBox(s, 'a2s2', '🔊 Q で聞こえる音', function () { return [{ f: s.v.f }]; }, function () { return 0.4 * a22Amp(a22Q(s), s.v.x); })); defAtEnd(s);
    s.pbx = el('div', 'a22pb', '<p class="qt">A を通る道と B を通る道を、まっすぐにのばして比べる</p>'); s.pc2 = el('canvas'); s.pc2.setAttribute('aria-label', 'A の道と B の道の長さの比較'); s.pbx.appendChild(s.pc2); s.cw.insertAdjacentElement('afterend', s.pbx);
    slowNote(s, '※ 実際の約 1/' + A22.K + ' の速さで描いている。管の中の波は、横波表示で描いた。');
    grabBind(s, function (x, y) { var g = a22Geo(s.W), e = g.xc + (A22.a + s.v.x) * g.S; return x > e - 40 && x < e + A22.r * g.S + 40 && Math.abs(y - g.yc) < A22.r * g.S + g.th; }, function (x) { var g = a22Geo(s.W); s.v.x = Math.round(clamp((x - g.xc) / g.S - A22.a - A22.r, 0, A22.xm) / 0.005) * 0.005; s.v.x = +s.v.x.toFixed(3); s.changed('x'); s.syncSliders(); });
  },
  draw: drawA22, right: rightA22
};
function drawA22(s, ctx, W, H) {
  var q = a22Q(s), g = a22Geo(W), t = s.t / A22.K, sm = W < 480, X = function (x) { return g.xc + x * g.S; }, Y = function (y) { return g.yc - y * g.S; }, w = TAU * q.f * t, a = g.th * 0.36, i;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  var path = function (sd, b, n) { var L = a22L(b), P = []; for (var i = 0; i <= n; i++) { var p = a22Pt(sd, b, L * i / n); P.push({ x: X(p[0]), y: Y(p[1]), nx: p[2], ny: -p[3] }); } return P; }, tube = function (P, c, e) { ctx.save(); ctx.lineCap = 'butt'; polyLine(ctx, P, c, g.th + 5); polyLine(ctx, P, e, g.th); ctx.restore(); };
  var bB = A22.a + q.x, PA = path(-1, A22.a, 200), PB = path(1, bB, 240);
  tube(PB, '#8a929c', '#eef4fb'); tube(PA, '#5b6470', '#fdf3e6');
  /* 引き出してのびた所（上と下に x ずつ）を、赤く光らせる */
  if (q.x > 0.002) [A22.r, -A22.r].forEach(function (y) { var x0 = X(A22.a), x1 = X(bB); ctx.save(); ctx.shadowColor = '#ff6a3d'; ctx.shadowBlur = 16; ctx.fillStyle = '#d1352b'; ctx.fillRect(x0, Y(y) - g.th / 2 - 6, x1 - x0, g.th + 12); ctx.shadowBlur = 0; ctx.fillStyle = '#ffd3c7'; ctx.fillRect(x0, Y(y) - g.th / 2, x1 - x0, g.th); ctx.restore(); });
  /* 左の管は、右の管の外がわに 0.10 m かぶさっている */
  [A22.r, -A22.r].forEach(function (y) { ctx.save(); ctx.strokeStyle = '#5b6470'; ctx.lineWidth = 3.2; [1, -1].forEach(function (k) { ctx.beginPath(); ctx.moveTo(X(-0.002), Y(y) + k * (g.th / 2 + 2)); ctx.lineTo(X(0.10), Y(y) + k * (g.th / 2 + 2)); ctx.stroke(); }); ctx.restore(); });
  /* 入口 P・出口 Q */
  ctx.fillStyle = '#5b6470'; ctx.fillRect(g.xc - g.th / 2 - 2.5, Y(A22.r) - g.th / 2 - 20, g.th + 5, 22); ctx.fillRect(g.xc - g.th / 2 - 2.5, Y(-A22.r) + g.th / 2 - 2, g.th + 5, 22); ctx.fillStyle = '#fff'; ctx.fillRect(g.xc - g.th / 2, Y(A22.r) - g.th / 2 - 21, g.th, 24); ctx.fillRect(g.xc - g.th / 2, Y(-A22.r) + g.th / 2 - 3, g.th, 24);
  /* 2 つの波（横波表示）。P からの道のり d だけ遅れる */
  [[PA, a22L(A22.a), M2C.a], [PB, a22L(bB), M2C.b]].forEach(function (p) { var n = p[0].length - 1, c = p[0].map(function (o, i) { var u = a * Math.sin(w - TAU * p[1] * i / n / q.lam); return { x: o.x + o.nx * u, y: o.y + o.ny * u }; }); polyLine(ctx, c, p[2], sm ? 2.2 : 2.8); });
  spkIcon(ctx, g.xc, Y(A22.r) - g.th / 2 - 23, sm ? 0.85 : 1, Math.PI / 2, Math.sin(w)); label(ctx, 'P', g.xc + g.th / 2 + 16, Y(A22.r) - g.th / 2 - 14, { size: 16, bold: true }); label(ctx, 'Q', g.xc + g.th / 2 + 16, Y(-A22.r) + g.th / 2 + 12, { size: 16, bold: true });
  label(ctx, 'A', X(-A22.a - A22.r) + g.th / 2 + 15, g.yc, { size: 16, bold: true, color: '#a8560a' }); label(ctx, 'B', X(bB + A22.r) - g.th / 2 - 15, g.yc, { size: 16, bold: true, color: M2C.b });
  if (q.x > 0.02) { dimH(ctx, X(A22.a), X(bB), Y(A22.r) - g.th / 2 - 16, '#d1352b', '', {}); m2Pill(ctx, 'x = ' + fmt(q.x, 3) + ' m', (X(A22.a) + X(bB)) / 2, Y(A22.r) - g.th / 2 - 34, sm ? 11 : 13, '#d1352b'); }
  else { var ax = X(bB + A22.r) + g.th / 2 + 10; arrow(ctx, ax, g.yc, ax + 44, g.yc, 'vel', '#e07b18'); m2Pill(ctx, 'ドラッグで引き出す', Math.min(ax + 40, W - 60), g.yc + 22, sm ? 10 : 12, '#a8560a'); }
  /* 音の大きさ */
  var am = a22Amp(q, q.x), ex = g.xc + g.th / 2 + 38, ey = Y(-A22.r) + g.th / 2 + 34, bw = Math.min(170, W - ex - 80); person(ctx, g.xc, ey, 0.42, '#d1352b'); ctx.fillStyle = '#ece8df'; rrect(ctx, ex, ey - 5, bw, 12, 6); ctx.fill(); if (am > 0.02) { ctx.fillStyle = loudCol(am); rrect(ctx, ex, ey - 5, Math.max(6, bw * am), 12, 6); ctx.fill(); } label(ctx, '音の大きさ：' + loudWord(am), ex, ey - 17, { size: sm ? 11 : 13, bold: true, color: loudCol(am), align: 'left' });
  /* Q での振動（y-t）：いまの時刻が左はし */
  var gy = g.yb + (sm || H < g.yb + 130 ? 58 : 70), x0 = sm ? 34 : 60, x1 = W - 16, A = sm || H < g.yb + 130 ? 21 : 26, dA = a22L(A22.a), dB = a22L(bB), T = 2.5 / q.f, fn = function (d, u) { return Math.sin(w + TAU * q.f * T * (u - x0) / (x1 - x0) - TAU * d / q.lam); };
  axisArrow(ctx, x0, gy, x1 + 8, gy); axisArrow(ctx, x0, gy + 2 * A + 6, x0, gy - 2 * A - 12); sym(ctx, 't', x1 + 2, gy + 14, { size: 14 });
  label(ctx, 'Q での振動', x0 + 8, gy - 2 * A - 8, { size: 12.5, bold: true, align: 'left' }); var lx = x1 - (sm ? 168 : 260); [['A からの波', M2C.a], ['B からの波', M2C.b], ['重なった波', M2C.sum]].forEach(function (p) { label(ctx, sm ? p[0].slice(0, 1) === '重' ? '合成' : p[0].slice(0, 1) : p[0], lx, gy - 2 * A - 8, { size: 11.5, bold: true, color: p[1], align: 'left' }); lx += sm ? 50 : 88; });
  plotF(ctx, function (u) { return fn(dA, u); }, x0, x1, function (v) { return gy - A * v; }, M2C.a, 2); plotF(ctx, function (u) { return fn(dB, u); }, x0, x1, function (v) { return gy - A * v; }, M2C.b, 2); plotF(ctx, function (u) { return fn(dA, u) + fn(dB, u); }, x0, x1, function (v) { return gy - A * v; }, M2C.sum, 3.4);
  drawA22g(s, q); drawA22p(s, q, w);
}
/* 2 つの道をまっすぐにのばして、左はし（P）をそろえて並べる。B の長い分 2x が経路差。半波長ごとに色を変える */
function drawA22p(s, q, w) {
  if (!s.pc2 || !s.pc2.offsetParent) return; var W = Math.max(220, Math.floor(s.pc2.clientWidth)), H = 176, ctx = prep(s.pc2, W, H), sm = W < 480, x0 = sm ? 30 : 44, LA = a22L(A22.a), LB = LA + 2 * q.x, S = (W - x0 - 30) / (LA + 2 * A22.xm), X = function (d) { return x0 + d * S; }, h = 17, D = 2 * q.x, n = D / q.lam, k = Math.round(2 * n), on = Math.abs(2 * n - k) < 0.03, i;
  ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, W, H);
  [[34, LA, 'A', M2C.a, '#fdf3e6'], [90, LB, 'B', M2C.b, '#eef4fb']].forEach(function (p) {
    ctx.fillStyle = p[4]; ctx.fillRect(x0, p[0] - h, LA * S, 2 * h);
    if (p[2] === 'B') for (i = 0; i * q.lam / 2 < D - 1e-9; i++) { var a = LA + i * q.lam / 2, b = Math.min(LB, a + q.lam / 2); ctx.fillStyle = i % 2 ? '#ffe9df' : '#ffc3b2'; ctx.fillRect(X(a), p[0] - h, (b - a) * S, 2 * h); }
    ctx.strokeStyle = '#5b6470'; ctx.lineWidth = 1.6; ctx.strokeRect(x0, p[0] - h, p[1] * S, 2 * h); plotF(ctx, function (u) { return Math.sin(w - TAU * (u - x0) / S / q.lam); }, x0, X(p[1]), function (v) { return p[0] - 12 * v; }, p[3], 2.6);
    label(ctx, p[2], x0 - (sm ? 14 : 20), p[0], { size: 17, bold: true, color: p[3] }); label(ctx, 'Q', X(p[1]) + 12, p[0], { size: 13, bold: true }); ctx.beginPath(); ctx.arc(X(p[1]), p[0] - 12 * Math.sin(w - TAU * p[1] / q.lam), 5, 0, TAU); ctx.fillStyle = p[3]; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
  });
  label(ctx, 'P', x0, 9, { size: 13, bold: true }); if (q.lam < LA) { dimH(ctx, X(0), X(q.lam), 62, '#3a414c', '', {}); m2Pill(ctx, 'λ', X(q.lam / 2), 62, 13, '#14171c'); }
  if (D > 0.001) { dotted(ctx, X(LA), 34 + h, X(LA), 128, '#d1352b', [4, 3]); dotted(ctx, X(LB), 90 + h, X(LB), 128, '#d1352b', [4, 3]); if (D * S > 12) dimH(ctx, X(LA), X(LB), 121, '#d1352b', '', {}); }
  var tx = '経路差 2x = ' + fmt(D, 2) + ' m = ' + fmt(n, 2) + 'λ', st = on ? (k % 2 ? '半波長の奇数倍 → 弱めあう' : k ? '波長の整数倍 → 強めあう' : '経路差 0 → 強めあう') : 'その間'; label(ctx, tx, W / 2, 144, { size: sm ? 15 : 19, bold: true, color: '#c0261c' }); label(ctx, st, W / 2, 165, { size: sm ? 12 : 14, bold: true, color: on ? (k % 2 ? '#d1352b' : '#0a6b35') : '#69717d' });
}
/* 右の列のグラフ。引き出した所だけ記録 */
function drawA22g(s, q) {
  if (!s.gcv || !s.gcv.offsetParent) return; var W = Math.max(200, Math.floor(s.gbox.clientWidth - 2 * parseFloat(getComputedStyle(s.gbox).paddingLeft))), H = 170, key = [W, q.f, q.x, s.lo, s.hi, s.rec].join(); if (s._gk === key) return; s._gk = key;
  var ctx = prep(s.gcv, W, H), x0 = 34, x1 = W - 22, y0 = H - 34, y1 = 26, X = function (x) { return x0 + (x1 - x0) * x / A22.xm; }, Y = function (v) { return y0 - (y0 - y1) * v; }, i, P = []; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  for (i = 0; i <= 6; i++) { dotted(ctx, X(i * 0.05), y1, X(i * 0.05), y0, 'rgba(20,23,28,.18)'); if (i % 2 === 0) label(ctx, fmt(i * 0.05, 2), X(i * 0.05), y0 + 12, { size: 11, color: COL.ink2 }); }
  axisArrow(ctx, x0, y0, x1 + 14, y0); axisArrow(ctx, x0, y0, x0, y1 - 14); label(ctx, '引き出した長さ x〔m〕', (x0 + x1) / 2, H - 8, { size: 11.5, bold: true, color: COL.ink2 }); label(ctx, '音の大きさ', x0 + 8, 9, { size: 11.5, bold: true, color: '#14653a', align: 'left' });
  if (!s.rec) { m2Pill(ctx, '管を引き出すと、ここに記録される', (x0 + x1) / 2, (y0 + y1) / 2, 12.5, '#a8560a'); return; }
  /* 5 mm ごとに 1 点ずつ、引き出した所だけ記録 */
  for (i = Math.round(s.lo / 0.005); i <= Math.round(s.hi / 0.005); i++) P.push({ x: X(i * 0.005), y: Y(a22Amp(q, i * 0.005)) }); if (P.length > 1) polyLine(ctx, P, 'rgba(28,143,74,.45)', 2); P.forEach(function (p) { ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, TAU); ctx.fillStyle = '#1c8f4a'; ctx.fill(); }); var am = a22Amp(q, q.x); ctx.beginPath(); ctx.arc(X(q.x), Y(am), 6, 0, TAU); ctx.fillStyle = loudCol(am); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
}
/* 最小・最大の所（刻み 0.005 m の半分以内）。n：経路差 2x が λ/2 の何倍か */
function a22Hit(q) { var n = Math.round(4 * q.x / q.lam); return n > 0 && Math.abs(q.x - n * q.lam / 4) <= 0.00251 ? n : 0; }
function rightA22(s, R) {
  var q = a22Q(s), n = a22Hit(q), mn = n % 2 === 1, l = mn ? 4 * q.x / n : 0;
  R.innerHTML = mathify('<div class="qcard"><p class="qt">2 つの道のりの差</p><p>右の管を $x$ だけ引き出すと、上と下の両方がのびるので、B を通る道は <b>$2x$</b> だけ長くなる。</p><table class="reltab grid1"><tbody><tr><th>強めあう（最大）</th><td class="l">$2x=m\\lambda$</td></tr><tr><th>弱めあう（最小）</th><td class="l">$2x=\\left(m+\\dfrac{1}{2}\\right)\\lambda$</td></tr></tbody></table><p>$m=0,\\ 1,\\ 2,\\ \\cdots$</p><p class="qnow"><span class="qtag now">いま</span>$2x=2\\times ' + fmt(q.x, 3) + '=' + fmt(2 * q.x, 2 + (Math.abs(q.x * 200 - Math.round(q.x * 200)) > 1e-6 ? 1 : 0)) + '$ m</p></div>' +
    '<div class="qcard"><p class="qt">最小の所から、波長と音の速さを求める</p>' + (mn ? '<p><b>' + (n + 1) / 2 + ' 回目の最小</b>：$2x=' + (n === 1 ? '\\dfrac{\\lambda}{2}' : '\\dfrac{' + n + '}{2}\\lambda') + '$ なので</p><p>$\\lambda=' + (n === 1 ? '4x=4\\times ' + fmt(q.x, 3) : '\\dfrac{4x}{' + n + '}=\\dfrac{4\\times ' + fmt(q.x, 3) + '}{' + n + '}') + '=' + sig(l * (1 + 1e-9), 2) + '$ m</p><p>$V=f\\lambda=' + q.f + '\\times ' + sig(l * (1 + 1e-9), 2) + '=' + Math.round(q.f * +sig(l * (1 + 1e-9), 2)) + '$ m/s</p><p class="qnote">管の長さは 5 mm きざみで読むので、求めた値には少しずれが出ることがある。</p>' : '<p>管を引き出して、音が最小になる所で止めよう。そこで計算が出る。</p>') + '</div>');
}
