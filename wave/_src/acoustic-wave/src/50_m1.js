/* ===== 50_m1.js ===== */
/* =========================================================================
   50_m1.js … モード① 音の基礎　①-1 音波とは（2 回目に作り直し。2026-12-31 千葉さん）
   ・手本：wave.html の ①-1（同じ波を 1・2・3 次元で同時に描く。波源をスピーカーにした）と、wave-basics の ③-1（空気の粒の下に横波表示、右にオシロスコープ）
   ・時刻は 3 つとも同じ。2 次元と 3 次元は縮尺も同じ（同じ波面が同時に画面の横から出る。2027-01-01 千葉さん）。3 次元は、波面（山）を球面で描く（4 回目：上にも進むことを見せる。2027-01-01 千葉さん）。音は初めからマイクまで届いている
   ・2 次元の濃淡は、横波表示の変位（音の進む向きのずれが正）
   ========================================================================= */
'use strict';
var M11 = { f: [131, 165, 196, 220, 262, 330, 392, 440, 523, 659, 784, 880], K: 400, L: 4, VOL: 0.4, EL: 18, AZ: -28, R3: 2.0 };
var lg = function (x) { return Math.log(x) / Math.LN10; };
function lenTxt(x) { x *= 1 + 1e-9; /* 34.05 → 34.1（四捨五入）。小数の誤差で切り捨てにならないように */ return x >= 1 ? sig(x, 3) + ' m' : x >= 0.01 ? sig(x * 100, 3) + ' cm' : sig(x * 1000, 3) + ' mm'; }
/* fS・vS：図の中の振動数と速さ（実際の 1/K） */
function m11Q(s) { var V = WAVE.V(s.v.tc), f = s.v.f; return { f: f, A: s.v.A, V: V, T: 1 / f, lam: V / f, fS: f / M11.K, vS: V / M11.K }; }
function m11T(s, q) { return s.t + M11.L / q.vS; }                        /* 音が出はじめてからの時刻（マイクまで届いた所から見せる） */
function m11Y(q, r, t) { return Math.sin(TAU * (q.fS * t - r / q.lam)); }      /* 変位（−1〜1） */
/* 注目する波面（山）の、音源からの距離。rmax まで行ったら、次に出る山に移る */
function m11Crest(q, t, rmax) { var d = t - 0.25 / q.fS, n = Math.ceil(rmax / q.lam - 1e-9), P = n / q.fS, r = q.vS * (d - Math.floor(d / P) * P); return r <= rmax ? r : null; }
DEFS.a1s1 = {
  id: 'a1s1', mode: 'mode1', num: 1,
  title: '音波とは', short: '音波とは',
  desc: '音波は縦波で、音源から<b>まわりの全部の向き</b>に広がる。下の 3 つの図は、同じ音を 1 次元・2 次元・3 次元で見たものである。<span class="todo">「一つの波面に注目」を ON にしてスタートを押し、同じ波面を 3 つの図で追いかけよう。</span>',
  strobe: false,
  varCols: [['f', 'A', 'tc'], ['T', 'V', 'lam']], varColNote: { 1: '以下の 3 つは、左の値で決まる（直接は変えられない）' },
  vars: [
    { k: 'f', label: '振動数 $f$（音の高さ）', aria: '振動数', stops: M11.f, prop: true, tu: 'Hz', def: 440, fmt: function (x) { return x + ' Hz'; } },
    { k: 'A', label: '振幅 $A$（音の大きさ）', aria: '振幅', stops: [0.2, 0.4, 0.6, 0.8, 1.0], prop: true, ticks: [[0.2, '小'], [1, '大']], def: 0.6, fmt: function (x) { return Math.round(x * 5) + ' / 5'; } },
    { k: 'tc', label: '気温 $t$', aria: '気温', min: -10, max: 40, step: 1, def: 15, tu: '℃', fmt: function (x) { return fmt(x, 0).replace('-', '−') + ' ℃'; } },
    meterVar('T', '周期 $T$', '周期', function (x) { return sig(x, 3) + ' ms'; }, 8),
    meterVar('V', '音の速さ $V$', '音の速さ', function (x) { return fmt(x, 1) + ' m/s'; }, 360),
    meterVar('lam', '波長 $\\lambda$', '波長', function (x) { return sig(x * (1 + 1e-9), 3) + ' m'; }, 2.8)
  ],
  disp: function (s, k) { var q = m11Q(s); return k === 'T' ? q.T * 1000 : k === 'V' ? q.V : k === 'lam' ? q.lam : s.v[k]; },
  init: function (s) { s.phS = false; s.phO = false; s.crest = false; s.flat = false; s.cam = Object.assign(s.cam || {}, { az: M11.AZ, el: M11.EL }); },
  onDefaults: function (s) { s.swSync(); setChk(s.bCr, false); s.bCr.classList.add('pushme'); m11Lab(s); m11Snd(s, true); },
  onChanged: function (s) { m11Snd(s, true); return 'keepT'; },
  tEnd: function () { return 80; },
  tFmt: function (t) { return fmt(t / M11.K * 1000, 1) + ' ms'; },
  height: function () { return window.innerHeight < 560 ? 226 : 262; },
  buttons: [],
  afterBuild: function (s) {
    s.R.innerHTML = ''; var sw = el('div', 'row2 sliders inR'); sw.appendChild(s.varbox); s.R.appendChild(sw); s.varbox.classList.add('inR');
    s.scope = new Scope(s.R, 'オシロスコープ（マイクで受けた空気の振動）'); s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
    /* 同位相・逆位相・一つの波面のスイッチ（wave.html ①-1 と同じ） */
    var g = document.createElement('div'); phaseSw(s, g, '音源と同位相の点', '音源と逆位相の点');
    s.bCr = el('button', 'b chkb phb crb pushme', '一つの波面に注目'); s.bCr.type = 'button';
    s.bCr.addEventListener('click', function () { s.crest = !s.crest; s.bCr.classList.remove('pushme'); setChk(s.bCr, s.crest); s.draw(); }); setChk(s.bCr, false);
    viewPanel(s, [['', [s.bCr].concat(s.phBtns)]]);
    /* 🔊 */
    var sr = el('div', 'spkrow'), sb = el('button', 'b spk pushme', '🔊 音を鳴らす'); sb.type = 'button'; s.spk = sb;
    sb.addEventListener('click', function () { sb.classList.remove('pushme'); m11Snd(s, false); }); sr.appendChild(sb); spkVol(sb, 'a1s1'); s.L.querySelector('.vpanel').insertAdjacentElement('beforebegin', sr);
    AUDIO.onChange(function () { m11SpkSync(s); });
    /* 2 次元・3 次元の図 */
    var tri = el('div', 'tri3 two m11'); s.cw.insertAdjacentElement('afterend', tri);
    s.pcv = ['2 次元（真上から）', '3 次元（斜め上から）'].map(function (n, k) { var b = el('div', 'tribox hasflat'), p = el('p', 'triname', n), c = el('canvas'); c.setAttribute('aria-label', n); b.appendChild(p); b.appendChild(c); tri.appendChild(b); if (k) s.nm3 = p; return c; });
    s.bFlat = el('button', 'b flatb'); s.bFlat.type = 'button'; s.pcv[0].parentNode.appendChild(s.bFlat); s.bFlat.addEventListener('click', function () { s.flat = !s.flat; m11Lab(s); s.draw(); });
    s.bTop = el('button', 'b flatb'); s.bTop.type = 'button'; s.pcv[1].parentNode.appendChild(s.bTop); s.bTop.addEventListener('click', function () { var top = m11Top(s); s.cam.az = top ? M11.AZ : 0; s.cam.el = top ? M11.EL : 90; s.draw(); });
    attachCam(s.pcv[1], s.cam, function () { s.draw(); }, 0); dragNote(s.pcv[1].parentNode); dragNote(s.pcv[0].parentNode, 1);
    var nt = slowSet(el('p', 'slownote', ''), '※ 実際の約 1/' + M11.K + ' の速さで描いている。2 次元の明るい所は横波表示の山、暗い所は谷。3 次元の半球は、地面に置いた音源から出た山の波面。粒の動きは大きくし、音が遠くで弱まる様子は描いていない。'); tri.insertAdjacentElement('afterend', nt);
    m11Lab(s); m11SpkSync(s);
  },
  draw: function (s, ctx, W, H) { m11Draw1(s, ctx, W, H); m11Draw23(s); m11Scope(s); },
  right: function (s, R) {
    var q = m11Q(s), tc = s.v.tc, tt = tc < 0 ? '(' + tc + ')' : tc;
    R.innerHTML = mathify('<div class="qcard"><p class="qt">空気中の音の速さと波長</p><div class="qeq key">$$V=331.5+0.6\\,t\\qquad V=f\\lambda$$</div><p>$V$〔m/s〕は音の速さ、$t$〔℃〕は気温。気温が高いほど、音は速く伝わる。振動数を変えても、音の速さは変わらない。</p>' +
      '<p class="qnow"><span class="qtag now">いま</span>$V=331.5+0.6\\times ' + tt + '=' + fmt(q.V, 1) + '$ m/s<br>$\\lambda=\\dfrac{V}{f}=\\dfrac{' + fmt(q.V, 1) + '}{' + q.f + '}=' + sig(q.lam * (1 + 1e-9), 3) + '$ m</p><p class="qnote">人に聞こえる音の振動数は、およそ 20〜20000 Hz。それより高い音を<b>超音波</b>という。<a class="xlink" href="https://physics-chiba.github.io/physics-site/wave/wave-basics.html#3-1">詳しくはこちら →</a></p></div>');
  }
};
function m11Top(s) { return s.cam.el > 89 && s.cam.az === 0; }
function m11Lab(s) {
  s.bFlat.textContent = s.flat ? '1 次元を消す' : '1 次元を表示'; s.bFlat.setAttribute('aria-pressed', s.flat ? 'true' : 'false');
  var top = m11Top(s), a = top ? '斜めから見る' : '真上から見る'; if (s.bTop.textContent !== a) { s.bTop.textContent = a; s.nm3.textContent = top ? '3 次元（真上から）' : '3 次元（斜め上から）'; }
}
/* 🔊：押したら鳴らす／止める。retune：値を変えたとき、鳴っていれば新しい高さ・大きさで鳴らし直す */
function m11Snd(s, retune) { var on = AUDIO.owner() === 'a1s1', go = function () { AUDIO.play('a1s1', [{ f: s.v.f }], M11.VOL * s.v.A / 0.6); }; if (retune) { if (on) go(); } else if (on) AUDIO.stop(); else go(); m11SpkSync(s); }
function m11SpkSync(s) { if (s.spk) spkLab(s.spk, 'a1s1', '🔊 音を鳴らす'); }
function spkLab(b, owner, name) { var on = AUDIO.owner() === owner; b.textContent = on ? '■ 音を止める' : name; b.classList.toggle('on', on); }
/* スピーカー（横から）。箱は動かず、振動板 xd だけが動く */
function speaker1(ctx, xb, xd, cy, h) {
  ctx.save(); ctx.strokeStyle = '#2b323c'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
  ctx.fillStyle = '#3a414c'; rrect(ctx, xb, cy - h * 0.26, 13, h * 0.52, 3); ctx.fill();
  ctx.beginPath(); ctx.moveTo(xb + 13, cy - h * 0.2); ctx.lineTo(xd, cy - h / 2); ctx.lineTo(xd, cy + h / 2); ctx.lineTo(xb + 13, cy + h * 0.2); ctx.closePath(); ctx.fillStyle = '#8b939e'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2b323c'; ctx.fillRect(xd - 2, cy - h / 2, 4, h); ctx.restore();
}
/* 小さなスピーカー（上から・立体の図）。(x, y) が音の出る所。a：向き（0 ＝ 右）、u：振動板のずれ −1〜1 */
function spkIcon(ctx, x, y, k, a, u) { ctx.save(); ctx.translate(x, y); ctx.rotate(a || 0); ctx.scale(k, k); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.rect(-19, -6, 8, 12); ctx.moveTo(-11, -5); ctx.lineTo(1, -12); ctx.lineTo(1, 12); ctx.lineTo(-11, 5); ctx.stroke(); ctx.fillStyle = '#2b323c'; ctx.fillRect(-19, -6, 8, 12); ctx.beginPath(); ctx.moveTo(-11, -5); ctx.lineTo(0, -12); ctx.lineTo(0, 12); ctx.lineTo(-11, 5); ctx.closePath(); ctx.fillStyle = '#6d7683'; ctx.fill(); ctx.fillStyle = '#14171c'; ctx.fillRect(-1 + 2.2 * (u || 0), -12, 3.4, 24); ctx.restore(); }

/* ---------- 1 次元：空気の粒と、その下の横波表示 ---------- */
function m11Geo(W) { var nar = W < 520, x0 = nar ? 56 : 88, x1 = W - (nar ? 30 : 38); return { nar: nar, x0: x0, x1: x1, S: (x1 - x0) / M11.L }; }
function m11Draw1(s, ctx, W, H) {
  var q = m11Q(s), g = m11Geo(W), t = m11T(s, q), y0 = 32, b = Math.round(H * 0.33), yc = y0 + b / 2, X = function (x) { return g.x0 + x * g.S; }, uM = 0.09 * Math.min(q.lam, 1.0) * q.A, P = [], i, j;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(91,122,144,.06)'; ctx.fillRect(g.x0, y0, g.x1 - g.x0, b);
  /* 空気の粒（均一に並べて、変位だけずらす） */
  var nx = Math.round((g.x1 - g.x0) / (g.nar ? 6 : 7)), ny = 8, xd = X(uM * m11Y(q, 0, t)); ctx.fillStyle = 'rgba(58,65,76,.7)'; ctx.beginPath();
  for (i = 1; i <= nx; i++) { var xe = M11.L * i / nx, px = X(xe + uM * m11Y(q, xe, t)); if (px < xd + 3 || px > g.x1 + 2) continue; for (j = 0; j < ny; j++) { var py = y0 + b * (j + 0.5) / ny; ctx.moveTo(px + 1.9, py); ctx.arc(px, py, 1.9, 0, TAU); } } ctx.fill();
  speaker1(ctx, g.nar ? 8 : 18, xd, yc, b * 0.94); micShape(ctx, g.x1 + (g.nar ? 10 : 14), yc);
  arrow(ctx, g.x0, 17, g.x0 + 50, 17, 'vel', COL.vel); label(ctx, '音の進む向き', g.x0 + 58, 17, { size: 12, bold: true, color: COL.vel, align: 'left' }); label(ctx, '1 次元', 10, 17, { size: 13, bold: true, align: 'left' });
  label(ctx, 'スピーカー', g.nar ? 30 : 50, y0 + b + 13, { size: g.nar ? 10 : 12, bold: true, color: COL.ink2 }); label(ctx, 'マイク', g.x1 + (g.nar ? 8 : 16), y0 + b + 13, { size: g.nar ? 10 : 12, bold: true, color: COL.ink2 });
  /* 横波表示 */
  var yA = Math.round(y0 + b + (H - y0 - b) * 0.5) + 4, a = 32 * q.A, Yy = function (r) { return yA - a * m11Y(q, r, t); };
  axisArrow(ctx, g.x0 - 6, yA, g.x1 + 14, yA); axisArrow(ctx, g.x0, yA + 40, g.x0, yA - 44); label(ctx, '横波表示', g.x0 - 10, yA - 30, { size: g.nar ? 10.5 : 12.5, bold: true, color: COL.ink2, align: 'right' }); label(ctx, '（変位）', g.x0 - 10, yA - 14, { size: 10.5, color: COL.ink2, align: 'right' });
  plotF(ctx, function (u) { return m11Y(q, (u - g.x0) / g.S, t); }, g.x0, g.x1, function (v) { return yA - v * a; }, WCOL.cut, 3);
  phaseR(s, q.lam, M11.L).forEach(function (p) { dotted(ctx, X(p.r), y0, X(p.r), Yy(p.r), '#ff7a00', p.opp ? [5, 4] : [1, 0]); glowDot(ctx, X(p.r), Yy(p.r), p.opp, true); });
  if (s.crest) { var r = m11Crest(q, t, M11.L); if (r !== null) { polyLine(ctx, [{ x: X(r), y: y0 - 3 }, { x: X(r), y: yA - a }], M1CR, 3); ctx.beginPath(); ctx.arc(X(r), yA - a, 7.5, 0, TAU); ctx.fillStyle = M1CR; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); } }
  /* 波長（止まっているとき）とものさし */
  if (!s.playing) { var c = m11Crest(q, t, q.lam) || 0; if (c + q.lam < M11.L) dimH(ctx, X(c), X(c + q.lam), yA + 46, '#c9670c', 'λ', { below: true }); }
  var ry = H - 8; ctx.strokeStyle = '#3a414c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(g.x1 - g.S, ry); ctx.lineTo(g.x1, ry); ctx.moveTo(g.x1 - g.S, ry - 4); ctx.lineTo(g.x1 - g.S, ry + 2); ctx.moveTo(g.x1, ry - 4); ctx.lineTo(g.x1, ry + 2); ctx.stroke(); label(ctx, '1 m', g.x1 - g.S / 2, ry - 9, { size: 11, bold: true, color: COL.ink2 });
}
/* ---------- 2 次元・3 次元 ---------- */
function m11Draw23(s) {
  if (!s.pcv) return; m11Lab(s);
  var q = m11Q(s), t = m11T(s, q), w = Math.max(150, Math.floor(s.pcv[0].parentNode.clientWidth)), H = window.innerHeight < 560 ? 220 : Math.round(clamp(w * 0.86, sm ? 238 : 220, 290)), sm = w < 230, mx = sm ? 6 : 12, mt = 12, mb = sm ? 70 : 52, ww = w - 2 * mx, wh = H - mt - mb, P = wh / 2 / M11.R3, cx = w / 2, cy = mt + wh / 2, i;
  var cr = s.crest ? m11Crest(q, t, M11.L) : null, rs = phaseR(s, q.lam, Math.hypot(ww, wh * 1.7) / 2 / P), y0 = m11Y(q, 0, t), ring = function (r, f, n) { var c = []; for (var k = 0; k <= n; k++) c.push(f(r * Math.cos(k / n * TAU), r * Math.sin(k / n * TAU))); return c; };
  /* 2 次元 */
  var ctx = prep(s.pcv[0], w, H), at = function (x, y) { return { x: cx + x * P, y: cy + y * P }; }; ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, w, H);
  waterRadial(ctx, mx, mt, ww, wh, cx - mx, wh / 2, function (r) { return q.A * m11Y(q, r / P, t); });
  ctx.save(); ctx.beginPath(); ctx.rect(mx, mt, ww, wh); ctx.clip(); rs.forEach(function (p) { glowLine(ctx, ring(p.r, at, 120), p.opp, true); }); if (cr !== null) crestLine(ctx, ring(cr, at, 120)); ctx.restore();
  if (s.flat) { var fy = function (u) { return q.A * m11Y(q, Math.abs(u - cx) / P, t); }, fY = function (v) { return cy - 0.45 * P * v; }; polyLine(ctx, [{ x: mx, y: cy }, { x: w - mx, y: cy }], WCOL.cut, 1.4); plotF(ctx, fy, mx, w - mx, fY, 'rgba(255,255,255,.9)', 7); plotF(ctx, fy, mx, w - mx, fY, WCOL.cut, 3.4); }
  spkIcon(ctx, cx, cy, sm ? 0.75 : 1, 0, y0); m2Pill(ctx, 'スピーカー', cx, cy + 24 + (s.flat ? 14 : 0), sm ? 10 : 11.5, '#14171c');
  /* 3 次元 */
  ctx = prep(s.pcv[1], w, H); ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, w, H); ctx.save(); ctx.translate(mx, mt); ctx.beginPath(); ctx.rect(0, 0, ww, wh); ctx.clip(); m11Sph(s, ctx, ww, wh, q, t, cr, y0, sm); ctx.restore();
}
/* 3 次元：地面に置いた音源から、上もふくめた全部の向きに広がる半球の波（山の波面）。正射影。地面より下には波を描かない。地面の上の円は、2 次元の図と同じ */
function m11Sph(s, ctx, W, H, q, t, cr, u0, sm) {
  var az = s.cam.az * RAD, el = s.cam.el * RAD, ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el), S = H / 2 / M11.R3, cx = W / 2, cy = H * (0.5 + 0.24 * ce), Rm = Math.max(Math.hypot(W / 2, cy), Math.hypot(W / 2, (H - cy) / Math.max(se, 0.2))) / S, top = m11Top(s);
  var P = function (x, y, z) { var v = x * sa - y * ca; return { x: cx + (x * ca + y * sa) * S, y: cy + (v * se - z * ce) * S, d: v * ce + z * se }; }, g, i, j, G = Rm * 1.25;
  var ring0 = function (r) { var A = []; for (j = 0; j <= 80; j++) A.push(P(r * Math.cos(j / 80 * TAU), r * Math.sin(j / 80 * TAU), 0)); return A; };
  /* 空と地面（0.5 m ごとの方眼） */
  ctx.fillStyle = '#eaf2fa'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, G * S, Math.max(1.5, G * S * se), 0, 0, TAU); ctx.fillStyle = '#e3dcc6'; ctx.fill(); ctx.clip();
  ctx.strokeStyle = 'rgba(110,90,50,.2)'; ctx.lineWidth = 1; ctx.beginPath(); for (i = -14; i <= 14; i++) [[P(i / 2, -7, 0), P(i / 2, 7, 0)], [P(-7, i / 2, 0), P(7, i / 2, 0)]].forEach(function (l) { ctx.moveTo(l[0].x, l[0].y); ctx.lineTo(l[1].x, l[1].y); }); ctx.stroke(); ctx.restore();
  /* 半球 1 枚：ふちほど濃い塗り＋緯線・経線（奥はうすく、手前は濃く） */
  var ball = function (r, rgb, k) {
    var al = clamp(1.25 - r / Rm, 0.3, 1) * k, N = 40, R = r * S, L = [], bk = new Path2D(), fr = new Path2D(), c; g = ctx.createRadialGradient(cx, cy, R * 0.5, cx, cy, R); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(1, 'rgba(' + rgb + ',' + 0.22 * al + ')'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, TAU); ctx.ellipse(cx, cy, R, R * se, 0, 0, Math.PI); ctx.fill();
    for (i = 1; i <= 2; i++) { c = []; for (j = 0; j <= N; j++) c.push(P(r * Math.cos(i * 30 * RAD) * Math.cos(j / N * TAU), r * Math.cos(i * 30 * RAD) * Math.sin(j / N * TAU), r * Math.sin(i * 30 * RAD))); L.push(c); }
    for (i = 0; i < 6; i++) { c = []; for (j = 0; j <= N; j++) c.push(P(r * Math.cos(j / N * Math.PI) * Math.cos(i * 30 * RAD), r * Math.cos(j / N * Math.PI) * Math.sin(i * 30 * RAD), r * Math.sin(j / N * Math.PI))); L.push(c); }
    L.forEach(function (c) { for (j = 0; j < N; j++) { var p = c[j].d + c[j + 1].d > 0 ? fr : bk; p.moveTo(c[j].x, c[j].y); p.lineTo(c[j + 1].x, c[j + 1].y); } });
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(' + rgb + ',' + 0.16 * al + ')'; ctx.stroke(bk); ctx.strokeStyle = 'rgba(' + rgb + ',' + 0.5 * al + ')'; ctx.lineWidth = 1.2; ctx.stroke(fr);
    polyLine(ctx, ring0(r), 'rgba(' + rgb + ',' + 0.95 * al + ')', k > 1 ? 4.4 : 2.4); ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, TAU); ctx.strokeStyle = 'rgba(' + rgb + ',' + 0.8 * al + ')'; ctx.lineWidth = k > 1 ? 3.4 : 1.6; ctx.stroke();
  };
  var f = q.fS * t - 0.25; f -= Math.floor(f); for (var n = Math.ceil(Rm / q.lam); n >= 0; n--) { var r = (f + n) * q.lam; if (r > 0.02 && r < Rm && !(cr !== null && Math.abs(r - cr) < 1e-6)) ball(r, '22,99,181', 0.35 + 0.65 * q.A); }
  if (cr !== null && cr > 0.02 && cr < Rm) ball(cr, '214,24,111', 1.5);
  phaseR(s, q.lam, Rm).forEach(function (p) { glowLine(ctx, ring0(p.r), p.opp, true); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, p.r * S, Math.PI, TAU); ctx.strokeStyle = '#ff7a00'; ctx.lineWidth = 2.2; if (p.opp) ctx.setLineDash([8, 5]); ctx.stroke(); ctx.restore(); });
  /* 右の向きの横波表示（ボタンで） */
  if (s.flat) { var c = []; for (i = -120; i <= 120; i++) { var x = Rm * i / 120; var pf = P(x, 0, 0); pf.y -= 0.45 * S * q.A * m11Y(q, Math.abs(x), t); c.push(pf); }      /* 変位は画面の上向きに描く（真上から見ても波形が見える） */ polyLine(ctx, c, 'rgba(255,255,255,.9)', 6); polyLine(ctx, c, WCOL.cut, 3); }
  /* 上・横へ進む向き */
  if (!top) [[0, 0, 1], [1, 0, 0], [-1, 0, 0]].forEach(function (v) { var a = P(v[0] * 0.32, 0, v[2] * 0.32), b = P(v[0] * 0.95, 0, v[2] * 0.95); if (Math.hypot(a.x - b.x, a.y - b.y) > 14) arrow(ctx, a.x, a.y, b.x, b.y, 'vel', COL.vel); });
  spkIcon(ctx, cx, cy - (top ? 0 : 7), sm ? 0.75 : 1, 0, u0); if (!top) { var u = P(0, 0, 0.95), d = P(0, -1.55, 0); m2Pill(ctx, '上', u.x + 17, u.y + 6, sm ? 10 : 12, '#14171c'); m2Pill(ctx, '地面', clamp(d.x, 24, W - 24), Math.min(d.y, H - 12), sm ? 9.5 : 11, '#6b5a2e'); }
}
/* オシロスコープ：横 1 目盛り 1 ms（10 ms ぶん）。波形は止まって見える（wave-basics ③-1 と同じ） */
function m11Scope(s) {
  var sc = s.scope; if (!sc || !sc.cv.offsetParent) return; var q = m11Q(s), W = Math.max(220, Math.floor(sc.cv.clientWidth || 300)), H = Math.round(clamp(W * 0.52, 140, 210)), key = [W, q.f, q.A].join('|'); if (sc._k === key) return; sc._k = key;
  var ctx = prep(sc.cv, W, H); ctx.clearRect(0, 0, W, H); sc.screen(ctx, 0, 0, W, H, { t0: 0, span: 0.010, yMax: 1, traces: [{ f: function (t) { return q.A * Math.sin(TAU * q.f * t); }, fmax: q.f }], label: '横 1 目盛り 1 ms', labelR: q.f + ' Hz' });
  sc.cap.innerHTML = mathify('1 周期 $T=' + sig(q.T * 1000, 3) + '$ ms（10 ms の間に ' + sig(0.010 * q.f, 3) + ' 回振動）');
}
/* 図の中の白い札（wave.html の 60_m2.js から） */
function m2Pill(ctx, tx, x, y, sz, col) { ctx.save(); ctx.font = '700 ' + sz + 'px ' + FONT; var w = ctx.measureText(tx).width + 10; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - sz * 0.8, w, sz * 1.6, 5); ctx.fill(); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx, x, y + 0.5); ctx.restore(); }
