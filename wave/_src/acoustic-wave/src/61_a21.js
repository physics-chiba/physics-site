/* ===== 61_a21.js ===== */
/* =========================================================================
   61_a21.js … ②-1-1 音の干渉 〜2 つのスピーカー〜（id：a2s1）。4 回目に作り直し（2027-01-01 千葉さん：wave.html ②-2 と同じ操作にそろえる）
   ・座標〔m〕：B(0, d/2)、A(0, −d/2)、観測者 (1.20, s.y)。P は y ＝ 0、Q は y ＝ d/2（B の正面）
   ・音の大きさは、歩いた所だけグラフに記録。最大・最小の所を通ると「m ＝ 〇」がふえる
   ========================================================================= */
'use strict';
function a21Q(s) { return { f: s.v.f, lam: A2.V / s.v.f, T: 1 / s.v.f, y: s.y, opp: s.opp, d: s.v.d, w1: s.w1, w2: s.w2 }; }
/* 2 つの波が両方あるとき：|cos(πΔ/λ)|（同位相）、|sin(πΔ/λ)|（逆位相）。片方だけなら 1/2 */
function a21Amp(q, x, y) { if (q.w1 === false || q.w2 === false) return q.w1 || q.w2 ? 0.5 : 0; var h = (q.d || A2.d) / 2, p = Math.PI * (Math.hypot(x, y + h) - Math.hypot(x, y - h)) / q.lam; return Math.abs(q.opp ? Math.sin(p) : Math.cos(p)); }
function a21J(q) { var j = m2Judge(q, q.y, A2.X), n = 2 * j.D / q.lam, k = Math.round(n), on = Math.abs(n - k) < 0.03; return { l1: j.l1, l2: j.l2, D: j.D, n: j.D / q.lam, on: on, st: (k % 2 === 0) !== q.opp, k: k }; }
/* 歩く線の上の、最大・最小の所（lo〜hi）。[y, m, 強めあう]。同位相：強め mλ・弱め (m＋1/2)λ、逆位相はその逆 */
function a21Ms(q, lo, hi) {
  var o = [], D = function (y) { return Math.hypot(A2.X, y + q.d / 2) - Math.hypot(A2.X, y - q.d / 2); };
  for (var k = Math.ceil(2 * D(lo) / q.lam - 1e-9); k <= 2 * D(hi) / q.lam + 1e-9; k++) { var a = lo, b = hi; for (var i = 0; i < 40; i++) { var c = (a + b) / 2; if (D(c) < k * q.lam / 2) a = c; else b = c; } o.push([(a + b) / 2, Math.floor(Math.abs(k) / 2), (k % 2 === 0) !== q.opp]); }
  return o;
}
function a21Geo(W, H) { var S = Math.min((W - 26) / 1.86, (H - 8) / (2 * A2.Y + 0.1)); return { S: S, x0: 34 + (W < 480 ? 0 : 14), cy: H / 2 }; }
/* 3 次元：歩く線より左だけを、斜め上から見た面にする。(0.6, 0) を中心に回す */
function a21Geo3(s, W, H) { var g = a21Geo(W, H), wx = g.x0 + A2.X * g.S, e = m2SolidGeo(wx, { S: wx / 1.62, cx: wx / 2, cy: H / 2 + 8 }, s.cam); e.Z = 0.022; return { e: e, wx: wx, at: function (x, y, u) { return m2SolidPt(e, x - 0.6, y, u || 0); } }; }
/* 波の重なり方（1 次元）の図に渡す入れもの：A・B を結ぶ線が x 軸、観測者は (y, 1.20) */
function a21Prox(s, q) { var p = s.px || (s.px = {}); p.q = q; p.t = s.t / A2.K; p.P = [s.y, A2.X]; p.w1 = s.w1; p.w2 = s.w2; p.pcv = s.pcv; p.pbox = s.pbox; return p; }
var A21DIM = [[2, '2 次元'], [3, '3 次元']];
DEFS.a2s1 = {
  id: 'a2s1', mode: 'mode2', num: '1-1', title: '音の干渉 〜2 つのスピーカー〜', short: '干渉 〜2 つのスピーカー〜', topRow: '.kindrow.lab',
  desc: '2 つのスピーカーから同じ振動数の音を出すと、2 つの音が<b>干渉</b>して、大きく聞こえる所と小さく聞こえる所ができる。<span class="todo">🔊 を押し、人をドラッグして点線の上を歩かせ、音の大きさを記録しよう。次に「逆位相」に切りかえて、P での音がどう変わるか確かめよう。</span>',
  strobe: false,
  vars: [
    { k: 'd', label: 'スピーカーの間隔', aria: 'スピーカーの間隔', min: 0.2, max: 0.8, step: 0.05, def: A2.d, tu: 'm', fmt: function (x) { return fmt(x, 2) + ' m'; } },
    { k: 'f', label: '振動数 $f$', aria: '振動数', min: 850, max: 3400, step: 50, def: 1700, tu: 'Hz', fmt: function (x) { return x + ' Hz'; } }
  ],
  init: function (s) { s.opp = false; s.w1 = s.w2 = true; s.ps = s.pw = s.ov = false; s.dim = 2; s.y = s.lo = s.hi = 0; s.walk = false; s.cam = Object.assign(s.cam || {}, { az: 0, el: 42 }); },
  onDefaults: function (s) { [s.bFull, s.bOv, s.bPs, s.bPw].forEach(function (b) { b.classList.add('pushme'); }); a21Sync(s); s.snd(true); },
  onChanged: function (s, k) { s.lo = s.hi = s.y; s.snd(k === 'f'); return 'keepT'; },
  tEnd: function () { return 20; }, tFmt: function (t) { return fmt(t / A2.K * 1000, 2) + ' ms'; },
  height: function (s, w) { return s.fs ? Math.max(200, s.fsH) : Math.round(clamp(w * 0.68, 250, window.innerHeight < 560 ? 280 : 450)); },
  buttons: [],
  afterBuild: function (s) {
    var chk = function (k, n) { var b = el('button', 'b chkb', n); b.type = 'button'; b.addEventListener('click', function () { s[k] = !s[k]; b.classList.remove('pushme'); if (k === 'w1' || k === 'w2') { s.lo = s.hi = s.y; s.snd(); } a21Sync(s); s.draw(); s.renderRight(); }); return b; };
    var kr = el('div', 'kindrow lab'); kr.appendChild(el('span', 'seglbl', '2 つのスピーカーの振動の仕方')); s.L.insertBefore(kr, s.L.querySelector('.ctrls'));
    s.oSeg = segBtns(kr, '2 つのスピーカーの振動', [[false, '同位相'], [true, '逆位相']], function () { return s.opp; }, function (o) { s.opp = o; s.lo = s.hi = s.y; a21Sync(s); s.snd(); s.draw(); s.renderRight(); }); fullBtn(s, kr);
    s.dSeg = segBtns(el('div'), '2・3 次元の切りかえ', A21DIM, function () { return s.dim; }, function (d) { s.dim = d; a21Sync(s); s.draw(); }); s.dSeg.classList.add('dim');
    s.b1 = chk('w1', 'A の波'); s.b2 = chk('w2', 'B の波'); s.b1.classList.add('sw1'); s.b2.classList.add('sw2'); s.bOv = chk('ov', '<span>波の重なり方<br>（1 次元）</span>'); s.bOv.classList.add('two2', 'pushme'); s.bPs = chk('ps', '強めあう点 <i class="pk">●</i>'); s.bPw = chk('pw', '弱めあう点 <i class="pk w">○</i>'); s.bPs.classList.add('pushme'); s.bPw.classList.add('pushme');
    var vp = viewPanel(s, [['見る向き', [s.dSeg]], ['波', [s.b1, s.b2]], ['観測者', [s.bOv]], ['強めあう所・弱めあう所', [s.bPs, s.bPw]]]); vp.insertAdjacentElement('beforebegin', sndBox(s, 'a2s1', '🔊 観測者に聞こえる音', function () { return [{ f: s.v.f }]; }, function () { return A2.VOL * a21Amp(a21Q(s), A2.X, s.y); }));
    slowNote(s, '※ 実際の約 1/' + A2.K + ' の速さで描いている。実線は波の山、破線は谷。音が遠くで弱まる様子は描いていない。');
    s.R.innerHTML = ''; s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn); s.pbox = el('div', 'qcard ppbox', '<p class="qt">観測者での波の重なり方（1 次元）</p>'); s.pcv = el('canvas', 'ppcv'); s.pcv.setAttribute('aria-label', '2 つのスピーカーから観測者までの波と、観測者の位置での振動'); s.pbox.appendChild(s.pcv); s.R.appendChild(s.pbox); s.Rlow = el('div', 'rdyn'); s.R.appendChild(s.Rlow);
    a21Bind(s); a21Sync(s);
  },
  draw: function (s, ctx, W, H) { drawA21(s, ctx, W, H); drawM2P(a21Prox(s, a21Q(s))); }, right: rightA21
};
function a21Sync(s) { s.oSeg.sync(); s.dSeg.sync(); [[s.b1, 'w1'], [s.b2, 'w2'], [s.bOv, 'ov'], [s.bPs, 'ps'], [s.bPw, 'pw']].forEach(function (p) { setChk(p[0], s[p[1]]); }); s.cv.style.touchAction = s.dim === 3 ? 'none' : 'pan-y'; }
/* 人を y〔m〕へ。P・Q と、最大・最小の所には、近づくと乗る */
function a21Walk(s, y) {
  var q = a21Q(s); y = clamp(y, -A2.YM, A2.YM); var z = [0, q.d / 2].concat(a21Ms(q, -A2.YM, A2.YM).map(function (m) { return m[0]; })).filter(function (v) { return Math.abs(v - y) < 0.011; })[0]; s.y = z === undefined ? Math.round(y * 200) / 200 : z;
  s.lo = Math.min(s.lo, s.y); s.hi = Math.max(s.hi, s.y); s.walk = true; s.snd(); s.draw(); s.renderRight();
}
/* 人をつかむと歩く。3 次元では、ほかの所のドラッグで視点が回る */
function a21Bind(s) {
  var cv = s.cv, on = null, last = null, ax = null, pos = function (ev) { var r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  var line = function () { if (s.dim === 2) { var g = a21Geo(s.W, s.H), x = g.x0 + A2.X * g.S; return [{ x: x, y: g.cy }, { x: x, y: g.cy - g.S }]; } var G = a21Geo3(s, s.W, s.H); return [G.at(A2.X, 0), G.at(A2.X, 1)]; };
  var near = function (p) { var l = line(), x = l[0].x + (l[1].x - l[0].x) * s.y, y = l[0].y + (l[1].y - l[0].y) * s.y; return s.dim === 2 ? Math.abs(p[0] - x) < 34 : Math.hypot(p[0] - x, p[1] - y) < 42; };
  cv.addEventListener('touchstart', function (ev) { if (ev.touches.length === 1 && near(pos(ev.touches[0]))) ev.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', function (ev) { ev.stopImmediatePropagation(); var p = pos(ev); on = near(p) ? 'man' : s.dim === 3 ? 'cam' : null; if (!on) return; last = p; cv.setPointerCapture(ev.pointerId); cv.style.cursor = 'grabbing'; ev.preventDefault(); }, true);
  cv.addEventListener('pointermove', function (ev) {
    ev.stopImmediatePropagation(); var p = pos(ev); if (!on) { cv.style.cursor = near(p) || s.dim === 3 ? 'grab' : 'default'; return; }
    if (on === 'cam') { s.cam.az = clamp(s.cam.az - (p[0] - last[0]) * 0.32, -75, 75); s.cam.el = clamp(s.cam.el - (p[1] - last[1]) * 0.26, M2EL, 88); last = p; s.draw(); return; }
    var l = line(), dx = l[1].x - l[0].x, dy = l[1].y - l[0].y; a21Walk(s, ((p[0] - l[0].x) * dx + (p[1] - l[0].y) * dy) / (dx * dx + dy * dy));
  }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function (ev) { ev.stopImmediatePropagation(); on = null; }, true); });
}
function drawA21(s, ctx, W, H) {
  var q = a21Q(s), g = a21Geo(W, H), t = s.t / A2.K, Y = function (y) { return g.cy - y * g.S; }, wx = g.x0 + A2.X * g.S, sm = W < 480, i, h = q.d / 2, sg = q.opp ? -1 : 1, w = TAU * q.f * t, d3 = s.dim === 3, G = d3 ? a21Geo3(s, W, H) : null, k = TAU / q.lam, c1 = s.w1 ? 1 : 0, c2 = s.w2 ? sg : 0;
  var U = function (x, y) { return c1 * Math.sin(w - k * Math.hypot(x, y + h)) + c2 * Math.sin(w - k * Math.hypot(x, y - h)); };
  var at0 = d3 ? function (x, y) { return G.at(x, y, 0); } : function (x, y) { return { x: g.x0 + x * g.S, y: Y(y) }; }, at = d3 ? function (x, y) { return G.at(x, y, U(x, y)); } : at0;
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, H, 12); ctx.clip();
  /* ---- 波（歩く線より左）---- */
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, d3 ? wx : W, H); ctx.clip();
  if (d3) { s.p3 = s.p3 || {}; s.p3.cam = s.cam; s.p3.t = t; m2Water3(s.p3, ctx, wx, { h: H }, G.e, { key: [q.d, q.f, q.opp, s.w1, s.w2].join(), half: false, amp: 2, lam: q.lam, T: q.T, fn: function (x, y) { x += 0.6; var r1 = k * Math.hypot(x, y + h), r2 = k * Math.hypot(x, y - h); _wc = c1 * Math.cos(r1) + c2 * Math.cos(r2); _ws = c1 * Math.sin(r1) + c2 * Math.sin(r2); } }); }
  else {
    var nx = Math.round(W / 2), ny = Math.round(H / 2), key = [W, H, q.f, q.d, q.opp, s.w1, s.w2].join(), F = s._f;
    if (!F || F.key !== key) { F = s._f = { key: key, C: new Float32Array(nx * ny), S: new Float32Array(nx * ny) }; i = 0; for (var b = 0; b < ny; b++) for (var a = 0; a < nx; a++, i++) { var x = ((a + 0.5) * W / nx - g.x0) / g.S, y = (g.cy - (b + 0.5) * H / ny) / g.S, r1 = k * Math.hypot(x, y + h), r2 = k * Math.hypot(x, y - h); F.C[i] = c1 * Math.cos(r1) + c2 * Math.cos(r2); F.S[i] = c1 * Math.sin(r1) + c2 * Math.sin(r2); } }
    waterCS(ctx, W, H, nx, ny, F.C, F.S, Math.sin(w), Math.cos(w), 2);
    /* 波面：山＝実線、谷＝破線。A は橙、B は紺 */
    [[s.w1, -h, M2C.a, 0], [s.w2, h, M2C.b2, q.opp ? 0.5 : 0]].forEach(function (p) { if (!p[0]) return; ctx.save(); ctx.strokeStyle = p[2]; for (var v = 0; v < 2; v++) { ctx.setLineDash(v ? [4, 4] : []); ctx.lineWidth = v ? 1.1 : 1.8; var f = q.f * t - 0.25 - v * 0.5 - p[3]; f -= Math.floor(f); for (var n = 0; (f + n) * q.lam < (W + H) / g.S; n++) ringIn(ctx, g.x0, Y(p[1]), (f + n) * q.lam * g.S, H / 2 + Math.abs(p[1]) * g.S + 4); } ctx.restore(); });
  }
  if ((s.ps || s.pw) && s.w1 && s.w2) { var C = m2Cross(q, t, 2.2, s.ps, s.pw); [true, false].forEach(function (st) { ctx.beginPath(); C.forEach(function (p) { if (p[2] !== st || p[1] < -0.06 && !d3) return; var o = at(p[1], p[0]); if (o.x < -6 || o.x > wx + 6 || o.y < -6 || o.y > H + 6) return; ctx.moveTo(o.x + 4.6, o.y); ctx.arc(o.x, o.y, 4.6, 0, TAU); }); ctx.fillStyle = st ? '#ff7a00' : '#fff'; ctx.strokeStyle = st ? '#fff' : '#d2261f'; ctx.lineWidth = st ? 1.4 : 2.2; ctx.fill(); ctx.stroke(); }); }
  /* 中心線・歩く線 */
  polyLine(ctx, [at0(0, 0), at0(A2.X, 0)], 'rgba(20,23,28,.75)', 1.2, [8, 4, 2, 4]); if (d3) { var L3 = [at0(A2.X, -A2.YM - 0.04), at0(A2.X, A2.YM + 0.04)]; polyLine(ctx, L3, 'rgba(255,255,255,.85)', 5); polyLine(ctx, L3, '#14171c', 2.2, [6, 5]); } ctx.restore();
  /* ---- 音の大きさの記録：歩いた所だけ ---- */
  ctx.fillStyle = d3 ? '#fbfaf7' : 'rgba(255,255,255,.95)'; ctx.fillRect(wx, 0, W - wx, H); polyLine(ctx, [{ x: wx, y: 0 }, { x: wx, y: H }], d3 ? '#d5cfc3' : '#14171c', d3 ? 1.4 : 2, d3 ? null : [6, 5]);
  var gx = wx + (sm ? 16 : 24), gw = Math.max(30, Math.min(W - gx - 12, 240)), P2 = []; for (i = 0; i <= 240; i++) { var yy = s.lo + (s.hi - s.lo) * i / 240; P2.push({ x: gx + gw * a21Amp(q, A2.X, yy), y: Y(yy) }); }
  dotted(ctx, gx, 22, gx, H - 8, 'rgba(20,23,28,.4)'); if (s.hi > s.lo) { ctx.beginPath(); ctx.moveTo(gx, Y(s.lo)); P2.forEach(function (p) { ctx.lineTo(p.x, p.y); }); ctx.lineTo(gx, Y(s.hi)); ctx.closePath(); ctx.fillStyle = 'rgba(28,143,74,.13)'; ctx.fill(); polyLine(ctx, P2, '#1c8f4a', 2.4); }
  label(ctx, '音の大きさ', gx + gw / 2, 12, { size: sm ? 10.5 : 12, bold: true, color: '#14653a' });
  var py = Y(q.y), am = a21Amp(q, A2.X, q.y), both = s.w1 && s.w2; ctx.save(); ctx.strokeStyle = loudCol(am); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(gx, py); ctx.lineTo(gx + gw * am, py); ctx.stroke(); ctx.restore();
  if (s.walk && both) a21Ms(q, s.lo - 1e-6, s.hi + 1e-6).forEach(function (m) { var yy = Y(m[0]); m2Pill(ctx, 'm = ' + m[1], m[2] ? gx + gw * 0.5 : gx + (sm ? 24 : 34), yy, sm ? 10.5 : 13, m[2] ? '#0a6b35' : '#c0261c'); });
  /* ---- P・Q、スピーカー、2 つの道のり ---- */
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, d3 ? wx : W, H); ctx.clip();
  [['P', 0], ['Q', h]].forEach(function (p) { var o = at0(A2.X, p[1]); ctx.beginPath(); ctx.arc(o.x, o.y, 4.5, 0, TAU); ctx.fillStyle = '#14171c'; ctx.fill(); m2Tag(ctx, p[0], '', o.x - 32, o.y - 13, W, H, 1); });
  var me = at0(A2.X, q.y), su = Math.sin(w); [[-h, M2C.a, '1', s.w1, -1], [h, M2C.b2, '2', s.w2, 1]].forEach(function (p) { if (!p[3]) return; var o = at0(0, p[0]), T = at0(0.42, p[0] * 0.65 + q.y * 0.35); polyLine(ctx, [o, me], 'rgba(255,255,255,.9)', 4.5); polyLine(ctx, [o, me], p[1], 2, [5, 3]); if (!s.ov) m2Tag(ctx, 'l', p[2], T.x, T.y - p[4] * 15, W, H); });
  if (s.ov) a21Over(s, ctx, q, t, at0, me);
  [[-h, 'A', su, s.w1], [h, 'B', sg * su, s.w2]].forEach(function (p) { if (!p[3] && (s.w1 || s.w2)) return; var o = at0(0, p[0]); spkIcon(ctx, o.x, o.y, sm ? 0.9 : 1.15, 0, p[3] ? p[2] : 0); m2Tag(ctx, p[1], '', o.x - 8, o.y + 27, W, H, 1); });
  ctx.restore();
  person(ctx, me.x, me.y, 0.62, '#d1352b'); if (!s.walk || !both) m2Pill(ctx, loudWord(am), gx + gw / 2, py + (py > H - 40 ? -17 : 18), sm ? 11 : 13, loudCol(am));
  if (!s.walk) { var bx = Math.max(me.x - (sm ? 86 : 150), sm ? 84 : 130), by = clamp(me.y + (sm ? 52 : 66), 30, H - 30); m2Pill(ctx, '↕ 人をドラッグしよう', bx, by, sm ? 15 : 24, '#c9550a'); }
  /* 寸法 */
  if (!sm && !d3) { dimH(ctx, g.x0, wx, H - 14, '#14171c', '', {}); m2Pill(ctx, '1.20 m', g.x0 + 0.6 * g.S, H - 14, 11.5, '#14171c'); } if (!sm) m2Pill(ctx, 'AB 間 ' + fmt(q.d, 2) + ' m', 50, 14, 11.5, '#14171c'); if (d3) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, wx, H); ctx.clip(); m2DragTag(ctx, wx, H - 12); ctx.restore(); }
  ctx.restore();
}
/* 波の重なり方（1 次元）を図に重ねる：A・B から観測者までの線の上の波（橙・青）と、観測者の所での合成（緑） */
function a21Over(s, ctx, q, t, at, me) {
  var a = 15, v = [0, 0]; [[s.w1, -q.d / 2, M2C.a, 1], [s.w2, q.d / 2, '#2f7bdc', q.opp ? -1 : 1]].forEach(function (p, n) {
    if (!p[0]) return; var l = Math.hypot(A2.X, q.y - p[1]), o = at(0, p[1]), L = Math.hypot(me.x - o.x, me.y - o.y), nx = (me.y - o.y) / L, ny = -(me.x - o.x) / L; if (ny > 0) { nx = -nx; ny = -ny; }
    var f = function (r) { return p[3] * Math.sin(TAU * (q.f * t - r / q.lam)); }, c = []; for (var i = 0; i <= 240; i++) { var z = i / 240, b = at(A2.X * z, p[1] + (q.y - p[1]) * z), u = a * f(l * z); c.push({ x: b.x + nx * u, y: b.y + ny * u }); } polyLine(ctx, c, 'rgba(255,255,255,.9)', 6.5); polyLine(ctx, c, p[2], 3.2); v[n] = f(l);
  });
  var x = me.x - 32, y = function (u) { return me.y - a * u; }, sum = v[0] + v[1]; ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.beginPath(); ctx.roundRect(x - 17, y(2) - 8, 34, 4 * a + 16, 9); ctx.fill(); ctx.restore(); dotted(ctx, x - 15, me.y, x + 15, me.y, 'rgba(20,23,28,.7)', [4, 3]);
  if (s.w1) m2VArrow(ctx, x - 10, me.y, y(v[0]), M2C.a, 3); if (s.w2) m2VArrow(ctx, x + 10, y(v[0]), y(sum), '#2f7bdc', 3); m2VArrow(ctx, x, me.y, y(sum), M2C.sum, 4); bead(ctx, x, y(sum), 6, M2C.sum);
}
function rightA21(s, R) {
  var q = a21Q(s), j = a21J(q), am = a21Amp(q, A2.X, q.y), c = function (n, e) { return '<tr><th>' + n + '</th><td class="l">$' + e + '$</td></tr>'; }, e0 = '|l_1-l_2|=m\\lambda', e1 = '|l_1-l_2|=\\left(m+\\dfrac{1}{2}\\right)\\lambda';
  R.innerHTML = mathify('<div class="qcard"><p class="qt">干渉の条件（' + (q.opp ? '逆位相' : '同位相') + 'の場合）</p><table class="reltab grid1"><tbody>' + c('強めあう（大きい）', q.opp ? e1 : e0) + c('弱めあう（小さい）', q.opp ? e0 : e1) + '</tbody></table><p>$m=0,\\ 1,\\ 2,\\ \\cdots$　$|l_1-l_2|$ を<b>経路差</b>という。' + (q.opp ? '逆位相では、片方の波が半周期ずれて出るので、強めあう条件と弱めあう条件が入れかわる。' : '') + '</p>' +
    '<p class="qnow"><span class="qtag now">観測者</span><span class="nw">$l_1=' + fmt(j.l1, 2) + '$ m、</span><span class="nw">$l_2=' + fmt(j.l2, 2) + '$ m</span></p><p>$|l_1-l_2|=' + fmt(j.D, 2) + '$ m $=' + fmt(j.n, 2) + '\\lambda$ → ' + (q.w1 && q.w2 ? '<span class="ldtag" style="background:' + (j.on ? loudCol(am) : '#69717d') + '">' + (j.on ? (j.st ? '強めあう' : '弱めあう') : 'その間') + '</span>' : '<b>いまは波が ' + (q.w1 || q.w2 ? '1 つだけ' : 'ない') + '</b>') + '</p></div>');
  if (s.Rlow) s.Rlow.innerHTML = mathify('<div class="qcard"><p class="qt">中心線の上（P）では</p><p>P は A と B から同じ距離にあるので、経路差は 0。' + (q.opp ? '<b>逆位相</b>では、いつも山と谷が重なり、<b>弱めあう</b>。' : '<b>同位相</b>では、いつも山と山が重なり、<b>強めあう</b>。') + '</p></div>' +
    '<div class="qcard"><p class="qt">波長</p><p>$\\lambda=\\dfrac{V}{f}=\\dfrac{340}{' + q.f + '}=' + sig(q.lam * (1 + 1e-9), 3) + '$ m</p></div>');
}
