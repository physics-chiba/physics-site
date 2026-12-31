/* ===== 50_m1.js ===== */
/* =========================================================================
   50_m1.js … モード① 音の基礎　①-1 音波とは
   ・もと：wave-basics ①-4 の「音波」。音だけを抜き出し、1 次元 → 2 次元 → 3 次元と広げる
   ・1 次元：スピーカーの前の空気の粒／2 次元：真上から見た円／3 次元：球面を半分に切った図（ドラッグで回す）。時刻と設定は共通
   ・振動数は 2〜100000 Hz（10 倍ごとに同じ間隔）、気温は −20〜40 ℃。波長 λ = V/f は計算した値
   ・けた違いなので、図の横幅〔m〕とスローの倍率を、振動数の組（M11.SB）ごとに決める。同じ組の中では縮尺は変わらない
   ・s.t は図の中の時刻。実際の時刻は s.t / K
   ・粒の動きは見えるように拡大（振幅 0.13λ）。距離による弱まりは描かない
   ========================================================================= */
'use strict';
var M11 = {
  f: [2, 5, 10, 20, 50, 100, 200, 440, 1000, 2000, 5000, 10000, 20000, 40000, 100000], f0: 440, t0: 15,
  SB: [2, 20, 200, 2000, 20000], AMP: 0.13, VOL: 0.4,
  /* 教科書の表の値〔m/s〕 */
  tab: [['気体', 'ヘリウム（0 ℃）', '970'], ['気体', '空気（0 ℃）', '331.5'], ['気体', '窒素（0 ℃）', '337'], ['気体', '二酸化炭素（0 ℃）', '258〜268.6'], ['液体', '水（23〜27 ℃）', '1500'], ['液体', '海水（20 ℃）', '1513'], ['固体', '氷', '3230'], ['固体', '鉄', '5950']]
};
var lg = function (x) { return Math.log(x) / Math.LN10; };
function niceUp(x) { var p = Math.pow(10, Math.floor(lg(x) + 1e-9)), c = [1, 2, 5, 10]; for (var i = 0; i < c.length; i++) if (x <= c[i] * p * 1.0001) return c[i] * p; return 10 * p; }
/* 長さの書き方 */
function lenTxt(x) { x *= 1 + 1e-9; /* 34.05 → 34.1（四捨五入）。小数の誤差で切り捨てにならないように */ return x >= 1 ? sig(x, 3) + ' m' : x >= 0.01 ? sig(x * 100, 3) + ' cm' : sig(x * 1000, 3) + ' mm'; }
function lenShort(x) { return x >= 1 ? +x.toPrecision(3) + ' m' : x >= 0.01 ? +(x * 100).toPrecision(3) + ' cm' : +(x * 1000).toPrecision(3) + ' mm'; }
function hzTxt(f) { return f >= 10000 ? f / 10000 + '万 Hz' : f + ' Hz'; }
/* いまの値。L：図の横幅〔m〕、K：実際の 1/K の速さで描く、fS・vS：図の中の振動数と速さ（波長は変わらない） */
function m11Q(s) {
  var f = +Math.pow(10, s.v.lf).toPrecision(6), V = WAVE.V(s.v.tc), b = M11.SB[0]; M11.SB.forEach(function (x) { if (f >= x * 0.9999) b = x; });
  var K = 2 * b; return { f: f, V: V, lam: V / f, T: 1 / f, L: niceUp(2.2 * WAVE.V(15) / b), K: K, fS: f / K, vS: V / K };
}
function m11Fill(q) { return q.L / q.vS + 0.3 / q.fS; }      /* 波が図の右はしまで届く時刻 */
/* 音源から r の所の、変位（−1〜1）と、密度の変化（−1〜1。密が正） */
function m11U(q, r, t) { return LONG.u(1, q.lam, q.fS, r, t); }
function m11D(q, r, t) { return t - r / q.vS < 0 ? 0 : Math.cos(TAU * q.fS * (t - r / q.vS)); }
/* 密＝赤、疎＝青の、うすい色（①-2 の「密」「疎」の札と同じ色） */
function m11RGB(d) { var a = [250, 249, 246], b = d > 0 ? [246, 188, 176] : [196, 219, 243], k = Math.abs(d); return a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }); }
var M11LUT = (function () { var L = new Uint32Array(257); for (var i = 0; i <= 256; i++) { var c = m11RGB(i / 128 - 1); L[i] = (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]; } return L; })();
/* (cx, cy) からの距離だけで決まる濃淡。S：1 m の長さ〔px〕、R：描く半径〔px〕（省けば全部） */
var _air = {};
function airRadial(ctx, X, Y, w, h, cx, cy, S, q, t, R) {
  var st = 2, nx = Math.max(2, Math.round(w / st)), ny = Math.max(2, Math.round(h / st)), key = [nx, ny, cx, cy].join(), Q = _air.key === key ? _air : null, n = 0, i;
  if (!Q) { Q = _air = { key: key, I: new Uint16Array(nx * ny), m: 0 }; for (var b = 0; b < ny; b++) for (var a = 0; a < nx; a++, n++) { var r = Math.round(Math.hypot((a + 0.5) * w / nx - cx, (b + 0.5) * h / ny - cy) * 2); Q.I[n] = r; if (r > Q.m) Q.m = r; } }
  var d = waterBuf(nx, ny), T = new Uint32Array(Q.m + 1);
  for (i = 0; i <= Q.m; i++) T[i] = R && i / 2 > R ? 0 : M11LUT[Math.round(m11D(q, i / 2 / S, t) * 128 + 128)];
  for (n = 0; n < d.length; n++) d[n] = T[Q.I[n]];
  waterPut(ctx, X, Y, w, h);
}
/* 図の横幅〔m〕。組が変わったら 0.8 秒でなめらかに拡大・縮小する */
function m11L(s, q) {
  var now = performance.now(), z; if (s._sL === undefined || s._noZoom) { s._sL = q.L; s._zm = null; }
  if (s._sL !== q.L) { s._zm = { a: s._cL || s._sL, b: q.L, s: now }; s._sL = q.L; }
  z = s._zm; var L = q.L;
  if (z) { var p = clamp((now - z.s) / 800, 0, 1), e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); L = Math.exp(Math.log(z.a) + (Math.log(z.b) - Math.log(z.a)) * e); if (p >= 1) s._zm = null; else if (!s.playing) requestAnimationFrame(function () { s.draw(); }); }
  return s._cL = L;
}
DEFS.a1s1 = {
  id: 'a1s1', mode: 'mode1', num: 1,
  title: '音波とは', short: '音波とは',
  desc: '音源が振動すると、まわりの空気に密な所と疎な所ができ、次々とまわりへ伝わっていく。これが<b>音波</b>（縦波）で、球面に広がる。<span class="todo">スタートを押し、1 次元 → 2 次元 → 3 次元と切りかえよう。振動数を変えて、音の高さと波長の変わり方を確かめよう。</span>',
  strobe: false,
  vars: [
    { k: 'lf', label: '振動数 $f$', aria: '振動数', stops: M11.f.map(lg), prop: true, def: lg(M11.f0), ticks: [[lg(2), '2'], [lg(440), '440'], [5, '10万']], tu: 'Hz', fmt: function (x) { return hzTxt(+Math.pow(10, x).toPrecision(6)); } },
    { k: 'tc', label: '気温 $t$', aria: '気温', min: -20, max: 40, step: 1, def: M11.t0, tu: '℃', fmt: function (x) { return fmt(x, 0).replace('-', '−') + ' ℃'; } }
  ],
  init: function (s) { s.dim = s.dim || 1; s.cam = Object.assign(s.cam || {}, { az: -28, el: 20 }); },
  onDefaults: function (s) { s.dim = 1; m11Sync(s); m11Snd(s, true); },
  /* 値を変えたら：再生中は最初から、止まっているときは波が全体に届いた所を見せる（波長を比べやすい） */
  onChanged: function (s, k) { m11Snd(s, true); if (k === 'lf') m11Sync(s); if (s.playing) return; s.t = Math.min(s.tEnd(), m11Fill(m11Q(s))); return 'keepT'; },
  tEnd: function (s) { var q = m11Q(s); return m11Fill(q) + 12; },
  tFmt: function (t, s) { var x = t / m11Q(s).K, e = m11Q(s).K; return e < 40 ? fmt(x, 2) + ' s' : e < 4000 ? fmt(x * 1000, 1) + ' ms' : fmt(x * 1000, 3) + ' ms'; },
  height: function (s, w) { return window.innerHeight < 560 ? clamp(window.innerHeight - 110, 190, 300) : Math.round(clamp(w * 0.56, 270, 400)); },
  buttons: [],
  afterBuild: function (s) {
    s.R.innerHTML = ''; s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
    s.varbox.classList.add('two2col');
    /* 振動数の帯（超低周波・可聴音・超音波） */
    var a = lg(2), P = function (f) { return (lg(f) - a) / (5 - a) * 100; }, i0 = P(20), i1 = P(20000), row = s.sl.lf.row, sp = el('div', 'specbar');
    sp.innerHTML = [[0, i0, 'inf', '超低周波'], [i0, i1, 'aud', '人に聞こえる音<br>20〜20000 Hz'], [i1, 100, 'ult', '超音波']].map(function (z) { var st = 'left:' + z[0].toFixed(2) + '%;width:' + (z[1] - z[0]).toFixed(2) + '%'; return '<i class="spz ' + z[2] + '" style="' + st + '"></i><span class="spl ' + z[2] + '" style="' + st + '">' + z[3] + '</span>'; }).join('');
    s.sl.lf.rw.appendChild(sp); row.classList.add('hasspec');
    /* 🔊 と、計算した波長 */
    var nr = el('div', 'nowrow'), sr = el('div', 'spkrow'), sb = el('button', 'b spk pushme', '🔊 音を鳴らす'); sb.type = 'button'; s.spk = sb;
    sb.addEventListener('click', function () { sb.classList.remove('pushme'); m11Snd(s, false); }); sr.appendChild(sb); spkVol(sb, 'a1s1'); s.spkMsg = el('span', 'spkmsg', '人の耳には聞こえない'); sr.appendChild(s.spkMsg);
    s.lamNow = el('div', 'lamnow'); nr.appendChild(sr); nr.appendChild(s.lamNow); s.varbox.insertAdjacentElement('afterend', nr);
    AUDIO.onChange(function () { m11SpkSync(s); });
    /* 次元の切りかえ・視点 */
    var g = document.createElement('div'); s.dSeg = segBtns(g, '何次元で見るか', [[1, '1 次元'], [2, '2 次元'], [3, '3 次元']], function () { return s.dim; }, function (d) { s.dim = d; s._dimT = true; m11Sync(s); s.draw(); }); s.dSeg.classList.add('dim', 'pushseg');
    s.vBox = el('span', 'vwbox'); s.vB = [['斜め上から', -28, 20], ['横から', 0, 0], ['真上から', 0, 88]].map(function (v) { var b = el('button', 'b viewbtn', v[0]); b.type = 'button'; b._v = v; b.addEventListener('click', function () { s.cam.az = v[1]; s.cam.el = v[2]; s.draw(); }); s.vBox.appendChild(b); return b; });
    viewPanel(s, [['広がり方', [s.dSeg]], ['視点', [s.vBox]]]);
    s.note = slowNote(s, ''); s.dn = el('p', 'dragnote', 'ドラッグして視点を動かせます'); s.cw.appendChild(s.dn);
    m11Sync(s);
  },
  draw: function (s, ctx, W, H) { var q = m11Q(s); q.L = m11L(s, q); [m11Draw1, m11Draw2, m11Draw3][s.dim - 1](s, ctx, W, H, q); m11Ruler(ctx, W, H, q, s); if (s.dim === 3) s.vB.forEach(function (b) { b.classList.toggle('on', Math.abs(s.cam.az - b._v[1]) < 0.5 && Math.abs(s.cam.el - b._v[2]) < 0.5); }); },
  right: function (s, R) { m11Right(s, R); }
};
function m11Drag(s, dx, dy) { s.cam.az = (s.cam.az - dx * 0.32 + 540) % 360 - 180; s.cam.el = clamp(s.cam.el + dy * 0.26, 0, 88); }
function m11Sync(s) {
  if (!s.dSeg) return; var q = m11Q(s), three = s.dim === 3;
  s.dSeg.sync(); s.dSeg.classList.toggle('pushseg', !s._dimT);
  s.vBox.style.visibility = three ? 'visible' : 'hidden'; s.vBox.closest('.vpg').querySelector('.vpl').style.visibility = s.vBox.style.visibility;
  s.dn.hidden = !three; s.def.drag3d = three ? m11Drag : null; s.cv.classList.toggle('cam3d', three); s.cv.style.cursor = three ? 'grab' : 'default';
  slowSet(s.note, '※ 粒の動きを大きくして、実際の約 1/' + q.K + ' の速さで描いている。');
  m11SpkSync(s);
}
/* 🔊：押したら鳴らす／止める。retune：値を変えたとき、鳴っていれば新しい高さで鳴らし直す */
function m11Snd(s, retune) { var on = AUDIO.owner() === 'a1s1'; if (retune) { if (on) AUDIO.play('a1s1', [{ f: m11Q(s).f }], M11.VOL); } else if (on) AUDIO.stop(); else AUDIO.play('a1s1', [{ f: m11Q(s).f }], M11.VOL); m11SpkSync(s); }
function m11SpkSync(s) { if (!s.spk) return; var on = AUDIO.owner() === 'a1s1'; s.spk.textContent = on ? '■ 音を止める' : '🔊 音を鳴らす'; s.spk.classList.toggle('on', on); s.spkMsg.classList.toggle('on', !WAVE.audible(m11Q(s).f)); }
/* スピーカー（横から）。箱は動かず、振動板 xd だけが動く */
function speaker1(ctx, xb, xd, cy, h) {
  ctx.save(); ctx.strokeStyle = '#2b323c'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
  ctx.fillStyle = '#3a414c'; rrect(ctx, xb, cy - h * 0.26, 13, h * 0.52, 3); ctx.fill();
  ctx.beginPath(); ctx.moveTo(xb + 13, cy - h * 0.2); ctx.lineTo(xd, cy - h / 2); ctx.lineTo(xd, cy + h / 2); ctx.lineTo(xb + 13, cy + h * 0.2); ctx.closePath(); ctx.fillStyle = '#8b939e'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2b323c'; ctx.fillRect(xd - 2, cy - h / 2, 4, h); ctx.restore();
}
/* 音源（真上から・立体）：ふくらんだり縮んだりする玉 */
function srcBall(ctx, x, y, u, k) { var r = (10 + 3 * u) * (k || 1); ctx.save(); ctx.fillStyle = '#3a414c'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
/* 空気の粒は正方形で描く（たくさん描くので速い） */
function grains(ctx, P, sz) { ctx.fillStyle = 'rgba(40,46,56,.62)'; for (var i = 0; i < P.length; i += 2) ctx.fillRect(P[i] - sz / 2, P[i + 1] - sz / 2, sz, sz); }

/* ---------- 1 次元 ---------- */
function m11Geo1(W, H, q) { var nar = W < 520, x0 = nar ? 58 : 96, x1 = W - 12, b = Math.round(H * 0.46), y0 = Math.round(H * 0.24); return { nar: nar, x0: x0, x1: x1, S: (x1 - x0) / q.L, y0: y0, b: b, cy: y0 + b / 2 }; }
function m11Draw1(s, ctx, W, H, q) {
  var g = m11Geo1(W, H, q), t = s.t, A = M11.AMP * q.lam, X = function (x) { return g.x0 + x * g.S; }, xe, i, j, P = [];
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  var xd = X(A * m11U(q, 0, t));
  for (var px = Math.max(g.x0, xd); px < g.x1; px += 2) { ctx.fillStyle = 'rgb(' + m11RGB(m11D(q, (px + 1 - g.x0) / g.S, t)) + ')'; ctx.fillRect(px, g.y0, Math.min(2, g.x1 - px), g.b); }
  var nx = Math.round((g.x1 - g.x0) / 6.2), ny = Math.max(6, Math.round(g.b / 13));
  for (i = 1; i <= nx + 12; i++) { xe = (i - 0.5) / nx * q.L; px = X(xe + A * m11U(q, xe, t)); if (px > g.x1 - 2 || px < xd + 3) continue; for (j = 0; j < ny; j++) P.push(px, g.y0 + (j + 0.5) / ny * g.b); }
  grains(ctx, P, g.nar ? 2.2 : 2.8);
  [0.22, 0.5, 0.78].forEach(function (k) { xe = k * q.L; dotted(ctx, X(xe), g.y0 - 1, X(xe), g.y0 + g.b, 'rgba(209,53,43,.55)', [3, 4]); bead(ctx, X(xe + A * m11U(q, xe, t)), g.cy, g.nar ? 4.6 : 5.6, WCOL.beadHi); });
  speaker1(ctx, g.nar ? 8 : 22, xd, g.cy, g.b * 0.9);
  label(ctx, '音源', g.nar ? 24 : 46, g.y0 + g.b + 14, { size: 12, bold: true, color: COL.ink2 });
  arrow(ctx, W - 64, 16, W - 12, 16, 'vel', COL.vel); label(ctx, '音の進む向き', W - 70, 16, { size: g.nar ? 11 : 12.5, bold: true, color: COL.vel, align: 'right' });
  if (!g.nar) label(ctx, '赤い粒：つりあいの位置のまわりで振動するだけ', 12, 16, { size: 11.5, bold: true, color: '#9b2418', align: 'left' });
  /* 密・疎の札 */
  var M = LONG.marks(q.lam, q.fS, t, q.L);
  if (q.lam * g.S > 64) M.forEach(function (m) { var x = X(m.x), d = m.k === 'mitsu'; if (x < g.x0 + 14 || x > g.x1 - 12) return; pill(ctx, d ? '密' : '疎', x - 12, g.y0 - 25, { size: 11.5, bg: d ? '#fde2dc' : '#e3eefb', border: d ? '#d1352b' : '#1663b5', color: d ? '#9b2418' : '#123f73' }); });
  /* 波長：止まっているときだけ、となりあう密と密 */
  if (!s.playing && t > 0) { var C = M.filter(function (m) { return m.k === 'mitsu' && X(m.x) < g.x1 - 4; }), n = C.length; if (n > 1) { var c0 = C[n - 2], c1 = C[n - 1]; if ((c1.x - c0.x) * g.S > 10) { dimH(ctx, X(c0.x), X(c1.x), g.y0 + g.b + 26, '#c9670c', 'λ', { below: true }); } } }
}
/* ---------- 2 次元：真上から見た円 ---------- */
function m11Draw2(s, ctx, W, H, q) {
  var S = W / q.L, cx = W / 2, cy = H / 2, t = s.t, A = M11.AMP * q.lam * S, nar = W < 520, st = nar ? 7 : 8.5, P = [], key = [W, H, st].join(), G = s._g2, i, r, u;
  airRadial(ctx, 0, 0, W, H, cx, cy, S, q, t);
  if (!G || G.key !== key) { G = s._g2 = { key: key, a: [] }; for (var y = cy % st - st; y < H + st; y += st) for (var x = cx % st - st; x < W + st; x += st) { r = Math.hypot(x - cx, y - cy); if (r > 15) G.a.push([x, y, r, (x - cx) / r, (y - cy) / r]); } }
  for (i = 0; i < G.a.length; i++) { var p = G.a[i]; u = A * m11U(q, p[2] / S, t); if (p[2] + u > 13) P.push(p[0] + u * p[3], p[1] + u * p[4]); }
  grains(ctx, P, nar ? 1.9 : 2.3);
  /* 1 次元の図で見ていた所 */
  ctx.save(); ctx.strokeStyle = '#c9670c'; ctx.lineWidth = 1.8; ctx.setLineDash([6, 4]); ctx.strokeRect(cx + 18, cy - 15, W - cx - 24, 30); ctx.restore();
  m2Pill(ctx, nar ? '1 次元の図の所' : '1 次元の図は、ここだけを見た図', cx + (W - cx) / 2 + 4, cy + 28, nar ? 10 : 12, '#a8560a');
  for (i = 0; i < 6; i++) { var an = (i + 0.5) * TAU / 6 + 0.12, R = H * 0.36; u = A * m11U(q, R / S, t); bead(ctx, cx + (R + u) * Math.cos(an), cy + (R + u) * Math.sin(an), nar ? 4.2 : 5, WCOL.beadHi); }
  srcBall(ctx, cx, cy, m11U(q, 0, t)); m2Pill(ctx, '音源', cx, cy + 26, 12, '#14171c');
  m2Pill(ctx, '真上から見た図：円に広がる', nar ? 92 : 108, 16, nar ? 11 : 13, '#14171c');
}
/* ---------- 3 次元：球面を、音源を通る面で半分に切って見る ---------- */
function m11Hull(p) { p = p.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; }); var c = function (o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }, half = function (q) { var h = []; q.forEach(function (v) { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); }); h.pop(); return h; }; return half(p).concat(half(p.slice().reverse())); }
function m11Scale3(W, H, q) { return Math.min(W, H - 34) * 0.48 / (q.L * 0.45); }
function m11Draw3(s, ctx, W, H, q) {
  var S = m11Scale3(W, H, q), cx = W / 2, cy = H / 2 + 13, Rm = q.L * 0.45, R = Math.min(Rm, q.vS * s.t), pj = mkProj(s.cam.az, s.cam.el, S, cx, cy), nar = W < 520, t = s.t;
  var az = s.cam.az * Math.PI / 180, e = s.cam.el * Math.PI / 180, ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(e), se = Math.sin(e), i, front = ca * ce < 0;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  /* 球面の点：al 0〜π（x 軸からの角）、be 0〜π（切り口の上のはしから、奥を回って下のはしへ）。y ≦ 0 が残した半分 */
  var pt = function (r, al, be) { return pj.p([r * Math.cos(al), -r * Math.sin(al) * Math.sin(be), r * Math.sin(al) * Math.cos(be)]); };
  var shell = function (r, w, al, col) { ctx.save(); ctx.globalAlpha = al; [1, 2, 3, 4, 5].forEach(function (k) { var a = [], b = []; for (i = 0; i <= 28; i++) { a.push(pt(r, i / 28 * Math.PI, k / 6 * Math.PI)); b.push(pt(r, k / 6 * Math.PI, i / 28 * Math.PI)); } polyLine(ctx, a, col, w); polyLine(ctx, b, col, w); }); ctx.restore(); };
  var body = function () {
    if (R * S < 3) return; var h = [], n = 90; for (i = 0; i < n; i++) { var a = i / n * TAU; h.push(pj.p([R * Math.cos(a), 0, R * Math.sin(a)])); }
    /* りんかく：視線に垂直な大円のうち、残した半分にある所 */
    for (i = 0; i < n; i++) { var b = i / n * TAU, c1 = Math.cos(b), c2 = Math.sin(b), v = [c1 * ca + c2 * sa * se, -c1 * sa + c2 * ca * se, -c2 * ce]; if (v[1] <= 0) h.push(pj.p([R * v[0], R * v[1], R * v[2]])); }
    h = m11Hull(h); var gr = ctx.createRadialGradient(cx - R * S * 0.3, cy - R * S * 0.4, R * S * 0.1, cx, cy, R * S); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#c9d8e6');
    ctx.save(); ctx.globalAlpha = front ? 0.62 : 1; ctx.fillStyle = gr; ctx.beginPath(); h.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); ctx.fill(); ctx.restore(); shell(R, 1, 0.55, '#5b7a90');
  };
  /* 切り口（x–z 面）：2 次元の図と同じ濃淡を、いまの向きに写してはる */
  var face = function () {
    if (R * S < 3) return; var D = Rm * S;
    ctx.save(); ctx.translate(cx, cy); ctx.transform(ca, sa * se, 0, ce, 0, 0); airRadial(ctx, -D, -D, 2 * D, 2 * D, D, D, S, q, t, R * S);
    ctx.beginPath(); ctx.arc(0, 0, R * S, 0, TAU); ctx.restore(); ctx.save(); ctx.strokeStyle = '#5b7a90'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
    LONG.marks(q.lam, q.fS, t, Rm).forEach(function (m) { if (m.k !== 'mitsu' || m.x > R || m.x * S < 14) return; ctx.save(); ctx.translate(cx, cy); ctx.transform(ca, sa * se, 0, ce, 0, 0); ctx.beginPath(); ctx.arc(0, 0, m.x * S, 0, TAU); ctx.restore(); ctx.save(); ctx.strokeStyle = 'rgba(209,53,43,.75)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); });
  };
  if (front) { face(); srcBall(ctx, cx, cy, m11U(q, 0, t), 0.8); body(); } else { body(); face(); srcBall(ctx, cx, cy, m11U(q, 0, t), 0.8); }
  m2Pill(ctx, '音源', cx, cy + 22, 12, '#14171c');
  m2Pill(ctx, nar ? '球面に広がる（半分に切った図）' : '音は球面に広がる（半分に切って見た図）', nar ? 104 : 148, 16, nar ? 11 : 13, '#14171c');
  if (R * S > 40) m2Pill(ctx, '赤い線：密な所（波面）', nar ? 76 : 86, 38, nar ? 10.5 : 12, '#9b2418');
  if (!t && !s.playing) m2Pill(ctx, '▶ スタートで音が広がる', cx, cy + 56, 13, '#a8560a');
}
/* ものさし（右下。3 次元は左下） */
function m11Ruler(ctx, W, H, q, s) {
  var S = s.dim === 1 ? m11Geo1(W, H, q).S : s.dim === 2 ? W / q.L : m11Scale3(W, H, q), u = niceUp(q.L / (s.dim === 3 ? 11 : 6)), w = u * S, three = s.dim === 3, x1 = three ? 14 + w : W - 14, y = H - 10;
  ctx.save(); if (s.dim > 1) { ctx.fillStyle = 'rgba(255,255,255,.88)'; rrect(ctx, x1 - w - 8, y - 20, w + 16, 28, 6); ctx.fill(); }
  ctx.strokeStyle = '#14171c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x1 - w, y - 4); ctx.lineTo(x1 - w, y + 3); ctx.moveTo(x1 - w, y); ctx.lineTo(x1, y); ctx.moveTo(x1, y - 4); ctx.lineTo(x1, y + 3); ctx.stroke(); ctx.restore();
  label(ctx, lenShort(u), x1 - w / 2, y - 10, { size: 11.5, bold: true, color: COL.ink });
}
function m11Right(s, R) {
  var q = m11Q(s), tc = s.v.tc, tt = tc < 0 ? '(' + tc + ')' : tc, rows = '', last = '';
  M11.tab.forEach(function (r) { var n = M11.tab.filter(function (x) { return x[0] === r[0]; }).length; rows += '<tr>' + (r[0] !== last ? '<th rowspan="' + n + '">' + r[0] + '</th>' : '') + '<td class="l">' + r[1] + '</td><td class="r">' + r[2] + '</td></tr>'; last = r[0]; });
  s.lamNow.innerHTML = mathify('波長 $\\lambda=\\dfrac{V}{f}=\\dfrac{' + fmt(q.V, 1) + '}{' + q.f + '}$ ＝ <b>' + lenTxt(q.lam) + '</b>');
  R.innerHTML = mathify('<div class="qcard"><p class="qt">空気中の音の速さ</p><div class="qeq key">$$V=331.5+0.6\\,t$$</div><p>$V$〔m/s〕は音の速さ、$t$〔℃〕は気温。気温が高いほど、音は速く伝わる。振動数を変えても、音の速さは変わらない。</p>' +
    '<p class="qnow"><span class="qtag now">いま</span>$V=331.5+0.6\\times ' + tt + '=' + fmt(q.V, 1) + '$ m/s</p></div>' +
    '<div class="qcard"><p class="qt">いろいろな物質の中の音の速さ</p><table class="reltab grid1 spdtab"><thead><tr><th></th><th>物質</th><th>速さ〔m/s〕</th></tr></thead><tbody>' + rows + '</tbody></table><p>音は液体や固体の中も伝わる。ふつう、気体より液体、液体より固体のほうが速い。</p></div>' +
    '<div class="qcard"><p class="qt">真空中では、音は伝わらない</p><p>音波は、媒質（空気など）の振動が伝わる現象である。真空には振動する媒質がないので、音は伝わらない。</p></div>');
}
/* 図の中の白い札（wave.html の 60_m2.js から） */
function m2Pill(ctx, tx, x, y, sz, col) { ctx.save(); ctx.font = '700 ' + sz + 'px ' + FONT; var w = ctx.measureText(tx).width + 10; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - sz * 0.8, w, sz * 1.6, 5); ctx.fill(); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx, x, y + 0.5); ctx.restore(); }
