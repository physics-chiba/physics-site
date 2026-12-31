/* ===== 60_m2.js ===== */
/* =========================================================================
   60_m2.js … モード② 音の性質　②-1-1 音の干渉 〜2 つのスピーカー〜（id：a2s1）／②-1-2 音の干渉 〜クインケ管〜（id：a2s2）
   ・音の速さは 340 m/s。音の大きさ ＝ 重なった波の振幅 ÷ 2A（0〜1）。2 つの波の振幅は同じとし、距離による弱まりは描かない
   ・音の大きさのグラフは、歩いた所・引き出した所だけに出る（答えを最初から見せない）
   ========================================================================= */
'use strict';
var A2 = { V: 340, K: 2000, h: 0.25, X: 1.20, Y: 0.56, VOL: 0.3 };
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
   ②-1-1 2 つのスピーカー。座標〔m〕：B(0, 0.25)、A(0, −0.25)、観測者 (1.20, y)。P は y = 0、Q は y = 0.25（B の正面）
   ===================================================================== */
function a21Q(s) { return { f: s.v.f, lam: A2.V / s.v.f, y: s.v.y, opp: s.opp, d: 2 * A2.h }; }
/* 大きさ |cos(πΔ/λ)|（同位相）、|sin(πΔ/λ)|（逆位相） */
function a21Amp(q, x, y) { var D = Math.hypot(x, y + A2.h) - Math.hypot(x, y - A2.h), p = Math.PI * D / q.lam; return Math.abs(q.opp ? Math.sin(p) : Math.cos(p)); }
function a21J(q) { var l1 = Math.hypot(A2.X, q.y + A2.h), l2 = Math.hypot(A2.X, q.y - A2.h), D = Math.abs(l1 - l2), n = 2 * D / q.lam, k = Math.round(n), on = Math.abs(n - k) < 0.03; return { l1: l1, l2: l2, D: D, n: D / q.lam, on: on, st: (k % 2 === 0) !== q.opp, k: k }; }
function a21Geo(W, H) { var S = Math.min((W - 26) / 1.86, (H - 8) / (2 * A2.Y + 0.1)); return { S: S, x0: 34 + (W < 480 ? 0 : 14), cy: H / 2, xl: 0 }; }
DEFS.a2s1 = {
  id: 'a2s1', mode: 'mode2', num: '1-1', title: '音の干渉 〜2 つのスピーカー〜', short: '干渉 〜2 つのスピーカー〜',
  desc: '2 つのスピーカーから同じ振動数の音を出すと、2 つの音が<b>干渉</b>して、大きく聞こえる所と小さく聞こえる所ができる。<span class="todo">🔊 を押し、点線の上を P から Q まで歩いて、音の大きさを聞こう。次に「逆位相」に切りかえて、P での音がどう変わるか確かめよう。</span>',
  strobe: false,
  vars: [
    { k: 'y', label: '観測者の位置（中心線から）', aria: '観測者の位置', min: -0.5, max: 0.5, step: 0.01, def: 0, tu: 'm', fmt: function (x) { return fmt(x, 2).replace('-', '−') + ' m'; } },
    { k: 'f', label: '振動数 $f$', aria: '振動数', min: 850, max: 3400, step: 50, def: 1700, tu: 'Hz', fmt: function (x) { return x + ' Hz'; } }
  ],
  init: function (s) { s.opp = false; s.ls = false; s.lw = false; s.lo = s.hi = 0; },
  onDefaults: function (s) { a21Sync(s); s.snd(true); [s.bS, s.bW].forEach(function (b) { b.classList.add('pushme'); }); },
  onChanged: function (s, k) { if (k === 'f') { s.lo = s.hi = s.v.y; } s.lo = Math.min(s.lo, s.v.y); s.hi = Math.max(s.hi, s.v.y); s.snd(k === 'f'); return 'keepT'; },
  tEnd: function () { return 20; }, tFmt: function (t) { return fmt(t / A2.K * 1000, 2) + ' ms'; },
  height: function (s, w) { return Math.round(clamp(w * 0.68, 250, window.innerHeight < 560 ? 280 : 450)); },
  buttons: [],
  afterBuild: function (s) {
    s.R.innerHTML = ''; s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
    var kr = el('div', 'kindrow lab'); kr.appendChild(el('span', 'seglbl', '2 つのスピーカーの振動の仕方')); s.L.insertBefore(kr, s.L.querySelector('.ctrls'));
    s.oSeg = segBtns(kr, '2 つのスピーカーの振動', [[false, '同位相'], [true, '逆位相']], function () { return s.opp; }, function (o) { s.opp = o; s.lo = s.hi = s.v.y; a21Sync(s); s.snd(); s.draw(); s.renderRight(); });
    var go = function (y) { var b = el('button', 'b viewbtn', y ? 'Q に立つ' : 'P に立つ'); b.type = 'button'; b.addEventListener('click', function () { s.v.y = y; s.changed('y'); s.syncSliders(); }); return b; }, ln = function (k, n) { var b = el('button', 'b chkb pushme', n); b.type = 'button'; b.addEventListener('click', function () { s[k] = !s[k]; b.classList.remove('pushme'); a21Sync(s); s.draw(); }); return b; };
    s.bS = ln('ls', '強めあう線'); s.bW = ln('lw', '弱めあう線');
    var vp = viewPanel(s, [['観測者', [go(0), go(A2.h)]], ['強めあう所・弱めあう所', [s.bS, s.bW]]]); vp.insertAdjacentElement('beforebegin', sndBox(s, 'a2s1', '🔊 観測者に聞こえる音', function () { return [{ f: s.v.f }]; }, function () { return A2.VOL * a21Amp(a21Q(s), A2.X, s.v.y); }));
    slowNote(s, '※ 実際の約 1/' + A2.K + ' の速さで描いている。真上から見た図。実線は波の山。音が遠くで弱まる様子は描いていない。');
    grabBind(s, function (x, y) { var g = a21Geo(s.W, s.H); return Math.abs(x - g.x0 - A2.X * g.S) < 30; }, function (x, y) { var g = a21Geo(s.W, s.H), p = clamp((g.cy - y) / g.S, -0.5, 0.5); [0, A2.h].forEach(function (z) { if (Math.abs(p - z) < 0.018) p = z; }); s.v.y = Math.round(p * 100) / 100; s.changed('y'); s.syncSliders(); });
    a21Sync(s);
  },
  draw: drawA21, right: rightA21
};
function a21Sync(s) { s.oSeg.sync(); setChk(s.bS, s.ls); setChk(s.bW, s.lw); }
function drawA21(s, ctx, W, H) {
  var q = a21Q(s), g = a21Geo(W, H), t = s.t / A2.K, X = function (x) { return g.x0 + x * g.S; }, Y = function (y) { return g.cy - y * g.S; }, wx = X(A2.X), sm = W < 480, i, k = TAU / q.lam, sg = q.opp ? -1 : 1;
  /* 2 つの波の重ね合わせ（場所ごとの値は覚えておく） */
  var nx = Math.round(W / 2), ny = Math.round(H / 2), key = [W, H, q.f, q.opp].join(), F = s._f;
  if (!F || F.key !== key) { F = s._f = { key: key, C: new Float32Array(nx * ny), S: new Float32Array(nx * ny) }; i = 0; for (var b = 0; b < ny; b++) for (var a = 0; a < nx; a++, i++) { var x = ((a + 0.5) * W / nx - g.x0) / g.S, y = (g.cy - (b + 0.5) * H / ny) / g.S, r1 = k * Math.hypot(x, y + A2.h), r2 = k * Math.hypot(x, y - A2.h); F.C[i] = Math.cos(r1) + sg * Math.cos(r2); F.S[i] = Math.sin(r1) + sg * Math.sin(r2); } }
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, H, 12); ctx.clip(); var w = TAU * q.f * t; waterCS(ctx, W, H, nx, ny, F.C, F.S, Math.sin(w), Math.cos(w), 2);
  /* 山の波面：A は橙、B は紺 */
  [[-1, M2C.a, 0], [1, M2C.b2, q.opp ? 0.5 : 0]].forEach(function (p) { ctx.strokeStyle = p[1]; ctx.lineWidth = 1.6; var f = q.f * t - 0.25 - p[2]; f -= Math.floor(f); for (var n = 0; (f + n) * q.lam < 2; n++) { ctx.beginPath(); ctx.arc(X(0), Y(p[0] * A2.h), (f + n) * q.lam * g.S, 0, TAU); ctx.stroke(); } });
  /* 強めあう線（実線）・弱めあう線（破線）。経路差 D の双曲線 */
  [['ls', true], ['lw', false]].forEach(function (p) { if (!s[p[0]]) return; for (var m = 0; ; m++) { var D = (m + (p[1] !== q.opp ? 0 : 0.5)) * q.lam; if (D > q.d - 1e-9) break; [1, -1].forEach(function (z) { if (D < 1e-9 && z < 0) return; var P = [], B2 = q.d * q.d / 4 - D * D / 4; for (var j = 0; j <= 60; j++) { var x = 1.6 * j / 60; P.push({ x: X(x), y: Y(z * D / 2 * Math.sqrt(1 + x * x / B2)) }); } polyLine(ctx, P, 'rgba(255,255,255,.85)', 5, p[1] ? null : [9, 6]); polyLine(ctx, P, p[1] ? '#0a8f45' : '#d1352b', p[1] ? 3 : 2.4, p[1] ? null : [9, 6]); }); } });
  /* 中心線・歩く線 */
  polyLine(ctx, [{ x: X(0), y: Y(0) }, { x: wx, y: Y(0) }], 'rgba(20,23,28,.75)', 1.2, [8, 4, 2, 4]);
  ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.fillRect(wx, 0, W - wx, H); polyLine(ctx, [{ x: wx, y: 0 }, { x: wx, y: H }], '#14171c', 2, [6, 5]);
  /* 音の大きさのグラフ：歩いた所だけ */
  var gx = wx + (sm ? 16 : 22), gw = Math.max(30, W - gx - 12), P2 = []; for (i = 0; i <= 200; i++) { var yy = s.lo + (s.hi - s.lo) * i / 200; P2.push({ x: gx + gw * a21Amp(q, A2.X, yy), y: Y(yy) }); }
  dotted(ctx, gx, 22, gx, H - 8, 'rgba(20,23,28,.4)'); if (s.hi > s.lo) { ctx.beginPath(); ctx.moveTo(gx, Y(s.lo)); P2.forEach(function (p) { ctx.lineTo(p.x, p.y); }); ctx.lineTo(gx, Y(s.hi)); ctx.closePath(); ctx.fillStyle = 'rgba(28,143,74,.13)'; ctx.fill(); polyLine(ctx, P2, '#1c8f4a', 2.4); }
  label(ctx, '音の大きさ', gx + gw / 2, 12, { size: sm ? 10.5 : 12, bold: true, color: '#14653a' });
  /* P・Q・スピーカー・観測者 */
  [['P', 0], ['Q', A2.h]].forEach(function (p) { ctx.beginPath(); ctx.arc(wx, Y(p[1]), 4.5, 0, TAU); ctx.fillStyle = '#14171c'; ctx.fill(); m2Tag(ctx, p[0], '', wx - 32, Y(p[1]) - 13, W, H, 1); });
  var u = Math.sin(w); [[-1, 'A', u], [1, 'B', sg * u]].forEach(function (p) { spkIcon(ctx, X(0), Y(p[0] * A2.h), sm ? 0.9 : 1.15, 0, p[2]); m2Tag(ctx, p[1], '', X(0) - 8, Y(p[0] * A2.h) + 27, W, H, 1); });
  var py = Y(q.y), am = a21Amp(q, A2.X, q.y); [[-1, M2C.a, 'l', '1'], [1, M2C.b2, 'l', '2']].forEach(function (p) { polyLine(ctx, [{ x: X(0), y: Y(p[0] * A2.h) }, { x: wx, y: py }], 'rgba(255,255,255,.9)', 4.5); polyLine(ctx, [{ x: X(0), y: Y(p[0] * A2.h) }, { x: wx, y: py }], p[1], 2, [5, 3]); m2Tag(ctx, p[2], p[3], X(0.42), (Y(p[0] * A2.h) * 0.65 + py * 0.35) - p[0] * 15, W, H); });
  ctx.save(); ctx.strokeStyle = loudCol(am); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(gx, py); ctx.lineTo(gx + gw * am, py); ctx.stroke(); ctx.restore(); person(ctx, wx, py, 0.62, '#d1352b'); m2Pill(ctx, loudWord(am), gx + gw / 2, py + (py > H - 40 ? -17 : 18), sm ? 11 : 13, loudCol(am));
  if (s.lo === s.hi) m2Pill(ctx, '↕ ドラッグで歩く', wx - (sm ? 66 : 84), py + 40, sm ? 10 : 12, '#a8560a');
  /* 寸法 */
  if (!sm) { dimH(ctx, X(0), wx, H - 14, '#14171c', '', {}); m2Pill(ctx, '1.20 m', X(0.6), H - 14, 11.5, '#14171c'); m2Pill(ctx, 'AB 間 0.50 m', 48, 14, 11.5, '#14171c'); }
  ctx.restore();
}
function rightA21(s, R) {
  var q = a21Q(s), j = a21J(q), am = a21Amp(q, A2.X, q.y), c = function (n, e) { return '<tr><th>' + n + '</th><td class="l">$' + e + '$</td></tr>'; }, e0 = '|l_1-l_2|=m\\lambda', e1 = '|l_1-l_2|=\\left(m+\\dfrac{1}{2}\\right)\\lambda';
  R.innerHTML = mathify('<div class="qcard"><p class="qt">干渉の条件（' + (q.opp ? '逆位相' : '同位相') + 'の場合）</p><table class="reltab grid1"><tbody>' + c('強めあう（大きい）', q.opp ? e1 : e0) + c('弱めあう（小さい）', q.opp ? e0 : e1) + '</tbody></table><p>$m=0,\\ 1,\\ 2,\\ \\cdots$　$|l_1-l_2|$ を<b>経路差</b>という。' + (q.opp ? '逆位相では、片方の波が半周期ずれて出るので、強めあう条件と弱めあう条件が入れかわる。' : '') + '</p>' +
    '<p class="qnow"><span class="qtag now">観測者</span><span class="nw">$l_1=' + fmt(j.l1, 2) + '$ m、</span><span class="nw">$l_2=' + fmt(j.l2, 2) + '$ m</span></p><p>$|l_1-l_2|=' + fmt(j.D, 2) + '$ m $=' + fmt(j.n, 2) + '\\lambda$ → <span class="ldtag" style="background:' + loudCol(am) + '">' + (j.on ? (j.st ? '強めあう' : '弱めあう') : 'その間') + '</span></p></div>' +
    '<div class="qcard"><p class="qt">中心線の上（P）では</p><p>P は A と B から同じ距離にあるので、経路差は 0。' + (q.opp ? '<b>逆位相</b>では、いつも山と谷が重なり、<b>弱めあう</b>。' : '<b>同位相</b>では、いつも山と山が重なり、<b>強めあう</b>。') + '</p></div>' +
    '<div class="qcard"><p class="qt">波長</p><p>$\\lambda=\\dfrac{V}{f}=\\dfrac{340}{' + q.f + '}=' + sig(q.lam * (1 + 1e-9), 3) + '$ m</p></div>');
}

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
  init: function (s) { s.mx = 0; }, onDefaults: function (s) { s.snd(true); s.sl.x.row.classList.add('pushrow'); },
  onChanged: function (s, k) { if (k === 'f') s.mx = s.v.x; s.mx = Math.max(s.mx, s.v.x); if (k === 'x') s.sl.x.row.classList.remove('pushrow'); s.snd(k === 'f'); return 'keepT'; },
  tEnd: function () { return 20; }, tFmt: function (t) { return fmt(t / A22.K * 1000, 1) + ' ms'; },
  height: function (s, w) { return Math.round(a22Geo(w).yb + (w < 480 ? 122 : window.innerHeight < 560 ? 124 : 146)); },
  buttons: [],
  afterBuild: function (s) {
    s.R.innerHTML = ''; s.gbox = el('div', 'qcard', '<p class="qt">引き出した長さと音の大きさ</p>'); s.gcv = el('canvas', 'a22g'); s.gcv.setAttribute('aria-label', '引き出した長さと音の大きさのグラフ'); s.gbox.appendChild(s.gcv); s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn); s.R.insertBefore(s.gbox, s.Rdyn);
    s.sl.x.row.classList.add('pushrow'); s.L.querySelector('.playbar').insertAdjacentElement('beforebegin', sndBox(s, 'a2s2', '🔊 Q で聞こえる音', function () { return [{ f: s.v.f }]; }, function () { return 0.4 * a22Amp(a22Q(s), s.v.x); })); defAtEnd(s);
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
  /* 引き出す前の位置（点線） */
  if (q.x > 0.004) { ctx.save(); ctx.strokeStyle = '#9aa1ab'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(X(A22.a), g.yc, A22.r * g.S + g.th / 2, -Math.PI / 2, Math.PI / 2); ctx.stroke(); ctx.restore(); }
  tube(PB, '#8a929c', '#eef4fb'); tube(PA, '#5b6470', '#fdf3e6');
  /* 左の管は、右の管の外がわに 0.10 m かぶさっている */
  [A22.r, -A22.r].forEach(function (y) { ctx.save(); ctx.strokeStyle = '#5b6470'; ctx.lineWidth = 3.2; [1, -1].forEach(function (k) { ctx.beginPath(); ctx.moveTo(X(-0.002), Y(y) + k * (g.th / 2 + 2)); ctx.lineTo(X(0.10), Y(y) + k * (g.th / 2 + 2)); ctx.stroke(); }); ctx.restore(); });
  /* 入口 P・出口 Q */
  ctx.fillStyle = '#5b6470'; ctx.fillRect(g.xc - g.th / 2 - 2.5, Y(A22.r) - g.th / 2 - 20, g.th + 5, 22); ctx.fillRect(g.xc - g.th / 2 - 2.5, Y(-A22.r) + g.th / 2 - 2, g.th + 5, 22); ctx.fillStyle = '#fff'; ctx.fillRect(g.xc - g.th / 2, Y(A22.r) - g.th / 2 - 21, g.th, 24); ctx.fillRect(g.xc - g.th / 2, Y(-A22.r) + g.th / 2 - 3, g.th, 24);
  /* 2 つの波（横波表示）。P からの道のり d だけ遅れる */
  [[PA, a22L(A22.a), M2C.a], [PB, a22L(bB), M2C.b]].forEach(function (p) { var n = p[0].length - 1, c = p[0].map(function (o, i) { var u = a * Math.sin(w - TAU * p[1] * i / n / q.lam); return { x: o.x + o.nx * u, y: o.y + o.ny * u }; }); polyLine(ctx, c, p[2], sm ? 2.2 : 2.8); });
  spkIcon(ctx, g.xc, Y(A22.r) - g.th / 2 - 23, sm ? 0.85 : 1, Math.PI / 2, Math.sin(w)); label(ctx, 'P', g.xc + g.th / 2 + 16, Y(A22.r) - g.th / 2 - 14, { size: 16, bold: true }); label(ctx, 'Q', g.xc + g.th / 2 + 16, Y(-A22.r) + g.th / 2 + 12, { size: 16, bold: true });
  label(ctx, 'A', X(-A22.a - A22.r) + g.th / 2 + 15, g.yc, { size: 16, bold: true, color: '#a8560a' }); label(ctx, 'B', X(bB + A22.r) - g.th / 2 - 15, g.yc, { size: 16, bold: true, color: M2C.b });
  if (q.x > 0.02) { dimH(ctx, X(A22.a + A22.r), X(bB + A22.r), Y(A22.r) - g.th / 2 - 16, '#d1352b', '', {}); m2Pill(ctx, 'x = ' + fmt(q.x, 3) + ' m', (X(A22.a + A22.r) + X(bB + A22.r)) / 2, Y(A22.r) - g.th / 2 - 34, sm ? 11 : 13, '#d1352b'); }
  else { var ax = X(bB + A22.r) + g.th / 2 + 10; arrow(ctx, ax, g.yc, ax + 44, g.yc, 'vel', '#e07b18'); m2Pill(ctx, 'ドラッグで引き出す', Math.min(ax + 40, W - 60), g.yc + 22, sm ? 10 : 12, '#a8560a'); }
  /* 音の大きさ */
  var am = a22Amp(q, q.x), ex = g.xc + g.th / 2 + 38, ey = Y(-A22.r) + g.th / 2 + 34, bw = Math.min(170, W - ex - 80); person(ctx, g.xc, ey, 0.42, '#d1352b'); ctx.fillStyle = '#ece8df'; rrect(ctx, ex, ey - 5, bw, 12, 6); ctx.fill(); if (am > 0.02) { ctx.fillStyle = loudCol(am); rrect(ctx, ex, ey - 5, Math.max(6, bw * am), 12, 6); ctx.fill(); } label(ctx, '音の大きさ：' + loudWord(am), ex, ey - 17, { size: sm ? 11 : 13, bold: true, color: loudCol(am), align: 'left' });
  /* Q での振動（y-t）：いまの時刻が左はし */
  var gy = g.yb + (sm || H < g.yb + 130 ? 58 : 70), x0 = sm ? 34 : 60, x1 = W - 16, A = sm || H < g.yb + 130 ? 21 : 26, dA = a22L(A22.a), dB = a22L(bB), T = 2.5 / q.f, fn = function (d, u) { return Math.sin(w + TAU * q.f * T * (u - x0) / (x1 - x0) - TAU * d / q.lam); };
  axisArrow(ctx, x0, gy, x1 + 8, gy); axisArrow(ctx, x0, gy + 2 * A + 6, x0, gy - 2 * A - 12); sym(ctx, 't', x1 + 2, gy + 14, { size: 14 });
  label(ctx, 'Q での振動', x0 + 8, gy - 2 * A - 8, { size: 12.5, bold: true, align: 'left' }); var lx = x1 - (sm ? 168 : 260); [['A からの波', M2C.a], ['B からの波', M2C.b], ['重なった波', M2C.sum]].forEach(function (p) { label(ctx, sm ? p[0].slice(0, 1) === '重' ? '合成' : p[0].slice(0, 1) : p[0], lx, gy - 2 * A - 8, { size: 11.5, bold: true, color: p[1], align: 'left' }); lx += sm ? 50 : 88; });
  plotF(ctx, function (u) { return fn(dA, u); }, x0, x1, function (v) { return gy - A * v; }, M2C.a, 2); plotF(ctx, function (u) { return fn(dB, u); }, x0, x1, function (v) { return gy - A * v; }, M2C.b, 2); plotF(ctx, function (u) { return fn(dA, u) + fn(dB, u); }, x0, x1, function (v) { return gy - A * v; }, M2C.sum, 3.4);
  drawA22g(s, q);
}
/* 右の列のグラフ。引き出した所まで */
function drawA22g(s, q) {
  if (!s.gcv || !s.gcv.offsetParent) return; var W = Math.max(200, Math.floor(s.gbox.clientWidth - 2 * parseFloat(getComputedStyle(s.gbox).paddingLeft))), H = 170, key = [W, q.f, q.x, s.mx].join(); if (s._gk === key) return; s._gk = key;
  var ctx = prep(s.gcv, W, H), x0 = 34, x1 = W - 22, y0 = H - 34, y1 = 26, X = function (x) { return x0 + (x1 - x0) * x / A22.xm; }, Y = function (v) { return y0 - (y0 - y1) * v; }, i, P = []; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  for (i = 0; i <= 6; i++) { dotted(ctx, X(i * 0.05), y1, X(i * 0.05), y0, 'rgba(20,23,28,.18)'); if (i % 2 === 0) label(ctx, fmt(i * 0.05, 2), X(i * 0.05), y0 + 12, { size: 11, color: COL.ink2 }); }
  axisArrow(ctx, x0, y0, x1 + 14, y0); axisArrow(ctx, x0, y0, x0, y1 - 14); label(ctx, '引き出した長さ x〔m〕', (x0 + x1) / 2, H - 8, { size: 11.5, bold: true, color: COL.ink2 }); label(ctx, '音の大きさ', x0 + 8, 9, { size: 11.5, bold: true, color: '#14653a', align: 'left' });
  for (i = 0; i <= 300; i++) P.push({ x: X(s.mx * i / 300), y: Y(a22Amp(q, s.mx * i / 300)) }); if (s.mx > 0) polyLine(ctx, P, '#1c8f4a', 2.6); var am = a22Amp(q, q.x); ctx.beginPath(); ctx.arc(X(q.x), Y(am), 6, 0, TAU); ctx.fillStyle = loudCol(am); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
}
/* 最小・最大の所（刻み 0.005 m の半分以内）。n：経路差 2x が λ/2 の何倍か */
function a22Hit(q) { var n = Math.round(4 * q.x / q.lam); return n > 0 && Math.abs(q.x - n * q.lam / 4) <= 0.00251 ? n : 0; }
function rightA22(s, R) {
  var q = a22Q(s), n = a22Hit(q), mn = n % 2 === 1, l = mn ? 4 * q.x / n : 0;
  R.innerHTML = mathify('<div class="qcard"><p class="qt">2 つの道のりの差</p><p>右の管を $x$ だけ引き出すと、上と下の両方がのびるので、B を通る道は <b>$2x$</b> だけ長くなる。</p><table class="reltab grid1"><tbody><tr><th>強めあう（最大）</th><td class="l">$2x=m\\lambda$</td></tr><tr><th>弱めあう（最小）</th><td class="l">$2x=\\left(m+\\dfrac{1}{2}\\right)\\lambda$</td></tr></tbody></table><p>$m=0,\\ 1,\\ 2,\\ \\cdots$</p><p class="qnow"><span class="qtag now">いま</span>$2x=2\\times ' + fmt(q.x, 3) + '=' + fmt(2 * q.x, 2 + (Math.abs(q.x * 200 - Math.round(q.x * 200)) > 1e-6 ? 1 : 0)) + '$ m</p></div>' +
    '<div class="qcard"><p class="qt">最小の所から、波長と音の速さを求める</p>' + (mn ? '<p><b>' + (n + 1) / 2 + ' 回目の最小</b>：$2x=' + (n === 1 ? '\\dfrac{\\lambda}{2}' : '\\dfrac{' + n + '}{2}\\lambda') + '$ なので</p><p>$\\lambda=' + (n === 1 ? '4x=4\\times ' + fmt(q.x, 3) : '\\dfrac{4x}{' + n + '}=\\dfrac{4\\times ' + fmt(q.x, 3) + '}{' + n + '}') + '=' + sig(l * (1 + 1e-9), 2) + '$ m</p><p>$V=f\\lambda=' + q.f + '\\times ' + sig(l * (1 + 1e-9), 2) + '=' + Math.round(q.f * +sig(l * (1 + 1e-9), 2)) + '$ m/s</p><p class="qnote">管の長さは 5 mm きざみで読むので、求めた値には少しずれが出ることがある。</p>' : '<p>管を引き出して、音が最小になる所で止めよう。そこで計算が出る。</p>') + '</div>');
}
