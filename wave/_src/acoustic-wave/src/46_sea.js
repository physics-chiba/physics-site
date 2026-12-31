/* ===== 46_sea.js ===== */
/* =========================================================================
   46_sea.js … wave.html から写した部品（同位相の点・注目する波面・波源の点・塗った水面）と、オシロスコープ・マイク（wave-basics.html から）
   ・seaSolid だけは、変位 1 の高さ o.Z と、振幅 o.A を渡せるようにした
   ========================================================================= */
'use strict';
var M2C = { a: '#e07b18', b: '#1663b5', b2: '#0b2f63', sum: '#1c8f4a', node: '#7a4fb8' }, M2EL = 26, M1CR = '#d6186f', M2SOL = { Z: 0.13, D: 4.5 }, RAD = Math.PI / 180;
var _m2cv = null, _wc = 0, _ws = 0, _wk = 0;
function phaseSw(s, host, a, b) {
  var bs = [['phS', a], ['phO', b]].map(function (p) {
    var e = el('button', 'b chkb phb', p[1]); e.type = 'button';
    e.addEventListener('click', function () { s[p[0]] = !s[p[0]]; s.swSync(); s.draw(); }); host.appendChild(e); return e;
  });
  s.swSync = function () { setChk(bs[0], s.phS); setChk(bs[1], s.phO); }; s.swSync(); s.phBtns = bs;
}
function phaseR(s, lam, rmax) {
  var o = []; for (var k = 1; k * lam / 2 <= rmax + 1e-9; k++) if (k % 2 ? s.phO : s.phS) o.push({ r: k * lam / 2, opp: k % 2 === 1 }); return o;
}
function glowDot(ctx, x, y, opp, on) {
  ctx.save(); ctx.globalAlpha = on === false ? 0.3 : 1;
  if (on !== false) { ctx.shadowColor = '#ff9a2e'; ctx.shadowBlur = 14; }
  ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fillStyle = opp ? '#fff' : '#ff7a00'; ctx.fill(); if (on !== false) ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = opp ? 3 : 1.8; ctx.strokeStyle = opp ? '#ff7a00' : '#fff'; ctx.stroke(); ctx.restore();
}
function glowLine(ctx, pts, opp, on) {
  if (pts.length < 2) return; ctx.save(); ctx.globalAlpha = on === false ? 0.35 : 1;
  if (on !== false) polyLine(ctx, pts, 'rgba(255,255,255,.75)', 6);
  ctx.globalAlpha = on === false ? 0.35 : 1; polyLine(ctx, pts, '#ff7a00', on === false ? 1.6 : 3.4, opp ? [8, 5] : null); ctx.restore();
}
function crestLine(ctx, pts) { polyLine(ctx, pts, 'rgba(255,255,255,.9)', 8); polyLine(ctx, pts, M1CR, 4.6); }
function srcDot(ctx, x, y) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fillStyle = '#14171c'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore(); }
function srcTop(ctx, x, y, u, k) {
  var r = (8.5 + 5 * u) * k, g = Math.round(150 + 105 * u);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; ctx.fill();
  ctx.lineWidth = 2.4 * Math.max(k, 0.8); ctx.strokeStyle = '#14171c'; ctx.stroke(); ctx.restore();
}
function m2SolidGeo(W, g, c) { var S = g.S, el = c.el * Math.PI / 180; return { S: S, cx: g.cx, cy: g.cy, ce: Math.cos(el), se: Math.sin(el), ca: Math.cos(c.az * Math.PI / 180), sa: Math.sin(c.az * Math.PI / 180) }; }
function m2SolidPt(e, x, y, u) { var x1 = x * e.ca + y * e.sa, y1 = x * e.sa - y * e.ca; return { x: e.cx + x1 * e.S, y: e.cy - (u * (e.Z || M2SOL.Z) * e.ce - y1 * e.se) * e.S }; }
function m2Water3(s, ctx, W, g, e, o) {
  var st = o.st || Math.max(W < 480 ? 1.6 : 1.5, W / 620), nx = Math.ceil(W / st), ny = Math.ceil(g.h / st), Z = e.Z || M2SOL.Z, am = o.amp / 2, zm = o.amp * Z * e.ce, yn = ((g.h - e.cy) / e.S + zm) / e.se, yf = -(e.cy / e.S + zm) / e.se, nd = Math.ceil((yn - yf) * e.S * e.se / st);
  var key = [W, g.h, s.cam.az, s.cam.el, o.key].join(), F = s._f3, i, j, n = 0, half = o.half;
  if (!F || F.key !== key) {
    F = s._f3 = { key: key, C: new Float32Array(nx * nd), S: new Float32Array(nx * nd), A: new Int32Array(nx), B: new Int32Array(nx), K: o.arr ? new Float32Array(nx * nd) : null };
    for (i = 0; i < nx; i++) { F.A[i] = nd; F.B[i] = nd; }      /* A：S₁S₂ の線より奥が始まる番号、B：終わる番号（half のとき） */
    for (i = 0; i < nx; i++) for (j = 0; j < nd; j++, n++) {
      var x1 = ((i + 0.5) * st - e.cx) / e.S, y1 = yn + (yf - yn) * j / (nd - 1), x = x1 * e.ca + y1 * e.sa, y = x1 * e.sa - y1 * e.ca; o.fn(x, y); F.C[n] = _wc; F.S[n] = _ws; if (F.K) F.K[n] = _wk;
      if (half) { if (y >= 0 && F.A[i] === nd) F.A[i] = j; if (y < 0 && F.A[i] < nd && F.B[i] === nd) F.B[i] = j; }
    }
  }
  if (!_m2cv) _m2cv = document.createElement('canvas'); if (_m2cv.width !== nx || _m2cv.height !== ny) { _m2cv.width = nx; _m2cv.height = ny; }
  var im = _m2cv.getContext('2d').createImageData(nx, ny), D = new Uint32Array(im.data.buffer), sw = Math.sin(TAU * s.t / o.T), cw = Math.cos(TAU * s.t / o.T), A = WATER_COL.light[0], B = WATER_COL.light[1];
  var kz = Z * e.ce * e.S / st, k0 = e.cy / st, ks = e.se * e.S / st, gl = 1.6 / am * o.lam / ((yn - yf) / (nd - 1) * TAU * 2);
  for (i = 0, n = 0; i < nx; i++) {
    var yb = ny, up = null, j0 = half ? F.A[i] : 0, j1 = half ? F.B[i] : nd;
    for (n = i * nd + j0, j = j0; j < j1; j++, n++) {
      var u = F.K && s.t < F.K[n] ? 0 : sw * F.C[n] - cw * F.S[n], yy = k0 - u * kz + (yn + (yf - yn) * j / (nd - 1)) * ks, t = Math.max(0, Math.ceil(yy - 0.5));
      if (half && j === j0 && j0 > 0) {                     /* S₁S₂ の線で切った断面：水の側面を、水面の下へ少しだけ */
        yb = Math.max(0, Math.min(ny, Math.ceil(yy + (u + M2SOL.D * am) * kz))); for (var w = t; w < yb; w++) D[w * nx + i] = (255 << 24) | (142 << 16) | (92 << 8) | 38; yb = Math.min(yb, t); up = u; continue;
      }
      if (t < yb) {
        var li = up === null ? 0 : clamp((up - u) * gl, -1, 1), v = clamp(u * 0.25 / am + 0.46 + 0.2 * li, 0, 1);      /* li：奥へ下がる斜面＝明るい、奥へ上がる（こちらを向く）斜面＝暗い */
        var col = (255 << 24) | ((A[2] + (B[2] - A[2]) * v) << 16) | ((A[1] + (B[1] - A[1]) * v) << 8) | (A[0] + (B[0] - A[0]) * v);
        for (var r = t; r < yb; r++) D[r * nx + i] = col; yb = t;
      }
      up = u;
    }
  }
  _m2cv.getContext('2d').putImageData(im, 0, 0); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low'; ctx.drawImage(_m2cv, 0, 0, nx * st, ny * st); ctx.restore();
}
function m2Tag(ctx, s, sub, x, y, W, h, up) { x = clamp(x, 14, W - 14); y = clamp(y, 12, h - 12); ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.roundRect(x - 11, y - 11, 22, 22, 6); ctx.fill(); ctx.restore(); if (up) label(ctx, s, x, y, { size: 14, bold: true, halo: false }); else sym(ctx, s, x, y, { size: 15, sub: sub, halo: false }); }
function m2VArrow(ctx, x, y0, y1, col, w) {
  var d = y1 < y0 ? -1 : 1, L = Math.abs(y1 - y0); if (L < 1.5) return; var h = Math.min(9, L * 0.6); ctx.save(); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1 - d * h * 0.8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x - 5.5 * h / 9, y1 - d * h); ctx.lineTo(x + 5.5 * h / 9, y1 - d * h); ctx.closePath(); ctx.fill(); ctx.restore();
}
/* p：{ cam, t }、g：{ W, h, S, cx, cy }、o：{ key, lam, T, Z, A }。波源（原点）から円に広がる波。返す関数 (x, y) → 水面の上の点 */
function seaSolid(p, ctx, g, o) {
  var e = m2SolidGeo(g.W, g, p.cam), k = TAU / o.lam; e.Z = o.Z;
  m2Water3(p, ctx, g.W, g, e, { key: [o.key, g.S, p.play ? 1 : 0].join(), half: false, amp: 1, lam: o.lam, T: o.T, st: p.play ? 2.1 : Math.max(1.5, g.W / 370), fn: function (x, y) { var r = Math.hypot(x, y); _wc = o.A * Math.cos(r * k); _ws = o.A * Math.sin(r * k); } });
  return function (x, y) { return m2SolidPt(e, x, y, o.A * Math.sin(TAU * (p.t / o.T - Math.hypot(x, y) / o.lam))); };
}
function seaCut(ctx, g, P, col) { var c = [], R = Math.hypot(g.W, g.h * 2.3) / g.S / 2 + 0.5; for (var i = 0; i <= 240; i++) c.push(P(-R + 2 * R * i / 240, 0)); polyLine(ctx, c, 'rgba(255,255,255,.85)', 6); polyLine(ctx, c, col, 3.2); }
function micShape(ctx, x, y) {
  ctx.save(); ctx.fillStyle = '#3a414c'; rrect(ctx, x - 6, y - 16, 16, 30, 8); ctx.fill();
  ctx.strokeStyle = '#3a414c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + 2, y + 14); ctx.lineTo(x + 2, y + 40); ctx.stroke();
  ctx.fillRect(x - 10, y + 40, 24, 4); ctx.restore();
}
function Scope(host, title) {
  var box = el('div', 'scope'), hd = el('div', 'scopehd');
  hd.appendChild(el('span', 'scopet', title || 'オシロスコープ'));
  /* 右上のつまみの飾り（3 つ）は消した（2026-12-13 千葉さん） */
  this.cv = el('canvas', 'scopecv'); box.appendChild(hd); box.appendChild(this.cv);
  this.cap = el('div', 'scopecap', ''); box.appendChild(this.cap);
  host.appendChild(box); this.box = box;
}
/* 画面 1 枚：(x, y, w, h) の中に、t0〜t0 + span の y(t) を描く。o：{ span, t0, traces:[{ f, col, lw, alpha }], yMax, env, cursor, label, labelR, divT } */
Scope.prototype.screen = function (ctx, x, y, w, h, o) {
  ctx.save();
  ctx.fillStyle = '#0d1a14'; rrect(ctx, x, y, w, h, 6); ctx.fill();
  ctx.beginPath(); rrect(ctx, x, y, w, h, 6); ctx.clip();
  /* 方眼 */
  ctx.strokeStyle = 'rgba(120,220,170,.13)'; ctx.lineWidth = 1;
  for (var i = 1; i < 10; i++) { var gx = Math.round(x + w * i / 10) + 0.5; ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); }
  for (var j = 1; j < 8; j++) { var gy = Math.round(y + h * j / 8) + 0.5; ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(120,220,170,.32)'; ctx.beginPath(); ctx.moveTo(x, y + h / 2 + 0.5); ctx.lineTo(x + w, y + h / 2 + 0.5); ctx.moveTo(x + w / 2 + 0.5, y); ctx.lineTo(x + w / 2 + 0.5, y + h); ctx.stroke();
  var yM = o.yMax || 1, Y = function (v) { return y + h / 2 - v / yM * (h * 0.42); };
  /* 包絡線（点線） */
  if (o.env) {
    ctx.strokeStyle = 'rgba(255,214,120,.75)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
    [1, -1].forEach(function (sg) { ctx.beginPath(); for (var p = 0; p <= w; p += 2) { var t = o.t0 + o.span * p / w, v = sg * o.env(t); if (p) ctx.lineTo(x + p, Y(v)); else ctx.moveTo(x + p, Y(v)); } ctx.stroke(); });
    ctx.setLineDash([]);
  }
  (o.traces || []).forEach(function (tr) {
    ctx.save(); ctx.globalAlpha = tr.alpha || 1; ctx.strokeStyle = tr.col || '#7dffb4'; ctx.lineWidth = tr.lw || 1.8;
    ctx.shadowColor = tr.col || '#7dffb4'; ctx.shadowBlur = tr.glow === false ? 0 : 6;
    var per = o.span * (tr.fmax || 0) / w;                              /* 1 画素あたりの周期の数 */
    if (per > 0.6) {
      /* 細かすぎる：画素ごとの最大・最小で塗る */
      ctx.fillStyle = ctx.strokeStyle; ctx.globalAlpha = (tr.alpha || 1) * 0.85;
      for (var p2 = 0; p2 < w; p2++) {
        var lo = 1e9, hi = -1e9;
        for (var k = 0; k <= 24; k++) { var tt = o.t0 + o.span * (p2 + k / 24) / w, vv = tr.f(tt); if (vv < lo) lo = vv; if (vv > hi) hi = vv; }
        ctx.fillRect(x + p2, Y(hi), 1, Math.max(1, Y(lo) - Y(hi)));
      }
    } else {
      var N = Math.max(400, Math.ceil(w * 4));
      ctx.beginPath();
      for (var n = 0; n <= N; n++) { var t2 = o.t0 + o.span * n / N, v2 = tr.f(t2); if (n) ctx.lineTo(x + w * n / N, Y(v2)); else ctx.moveTo(x + w * n / N, Y(v2)); }
      ctx.stroke();
    }
    ctx.restore();
  });
  if (o.cursor !== undefined) { var cx = x + (o.cursor - o.t0) / o.span * w; ctx.strokeStyle = 'rgba(255,214,120,.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y + h); ctx.stroke(); }
  if (o.mark) { ctx.fillStyle = 'rgba(255,214,120,.16)'; var mx0 = x + (o.mark[0] - o.t0) / o.span * w, mx1 = x + (o.mark[1] - o.t0) / o.span * w; ctx.fillRect(mx0, y, Math.max(2, mx1 - mx0), h); }
  ctx.restore();
  ctx.save(); ctx.font = '600 10.5px ' + FONT; ctx.fillStyle = 'rgba(190,240,215,.85)'; ctx.textBaseline = 'top';
  if (o.label) ctx.fillText(o.label, x + 6, y + 5);
  if (o.labelR) { ctx.textAlign = 'right'; ctx.fillText(o.labelR, x + w - 6, y + 5); }
  ctx.restore();
};
/* 1 目盛りの時間の書き方 */
function divTxt(s) { if (s >= 1) return sig(s, 2) + ' s'; if (s >= 1e-3) return sig(s * 1000, 2) + ' ms'; return sig(s * 1e6, 2) + ' μs'; }

function plotF(ctx, f, x0, x1, Y, col, w, st) {      /* st：横の刻み〔px〕 */
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath();
  for (var x = x0; x < x1; x += st || 2.5) { if (x === x0) ctx.moveTo(x, Y(f(x))); else ctx.lineTo(x, Y(f(x))); } ctx.lineTo(x1, Y(f(x1)));
  ctx.stroke(); ctx.restore();
}
