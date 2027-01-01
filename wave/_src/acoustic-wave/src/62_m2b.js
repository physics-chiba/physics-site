/* ===== 62_m2b.js ===== */
/* =========================================================================
   62_m2b.js … モード②　②-2 音の屈折 〜夏の昼と冬の晴れた夜の汽笛〜（id：a2s3）／②-3 音の透過・反射・回折（id：a2s4）
   ========================================================================= */
'use strict';
/* =====================================================================
   ②-2。横から見た図。音の速さが高さに比例して変わる（c = c0(1 ± z/R)）とき、射線は円弧、波面も円になる（近似なし）
   ・R：曲がりの目安〔m〕。本当の値 340 ÷（0.6ΔT/100）を 1/20 にして、曲がり方を 20 倍に見せている
   ・図の中の長さ：横 330 m。汽笛の高さ 12 m、聞く人の耳の高さ 8 m（見やすいように大きく描いた）
   ===================================================================== */
var A23 = { W: 330, x0: 44, hs: 12, he: 8, c: 340, EX: 20, K: 5, dt: 0.08, VOL: 0.3 };
function a23Q(s) { var d = s.v.d, R = d > 0 ? 340 / (0.6 * d / 100) / A23.EX : 1e7; return { R: R, sg: s.day ? -1 : 1, x: s.v.x, d: d, day: s.day }; }
/* 角 th〔rad〕で出た音の、t〔s〕後の位置 [x, z]（z：地面からの高さ）。z′ ＝ 1 ± z/R を高さとする半平面の円弧 */
function a23Pt(q, th, t) { var a = q.sg * th, f0 = Math.PI / 2 + a, f = 2 * Math.atan(Math.tan(f0 / 2) * Math.exp(-A23.c * t / q.R)), se = 1 / Math.cos(a); return [q.R * (Math.tan(a) + se * Math.cos(f)), A23.hs + q.sg * q.R * (se * Math.sin(f) - 1)]; }
/* 地面に着く時刻（着かなければ Infinity） */
function a23Hit(q, th) { var a = q.sg * th, g = 1 - q.sg * A23.hs / q.R, sn = g * Math.cos(a); if (q.sg < 0 && (a <= 0 || sn >= 1)) return Infinity; var h = Math.asin(clamp(sn, -1, 1)); if (q.sg < 0) h = Math.PI - h; return q.R / A23.c * (Math.log(Math.tan((Math.PI / 2 + a) / 2)) - Math.log(Math.tan(h / 2))); }
/* 汽笛から聞く人まで、地面にじゃまされずに届く射線の角。届かなければ null（音の陰） */
function a23To(q, x) { var X = x / q.R, z = 1 + q.sg * (A23.he - A23.hs) / q.R, cx = (X * X + z * z - 1) / (2 * X), rh = Math.hypot(1, cx); if (q.sg < 0 && cx > 0 && cx < X && A23.hs - q.R * (rh - 1) < -1e-9) return null; return q.sg * Math.atan(cx); }
/* 昼に、音が直接届くいちばん遠い距離 */
function a23Edge(q) { if (q.sg > 0 || q.d === 0) return Infinity; var g = 1 + A23.hs / q.R, z = 1 + (A23.hs - A23.he) / q.R; return q.R * (Math.sqrt(g * g - 1) + Math.sqrt(g * g - z * z)); }
function a23Temp(q) { return q.day ? [30, 30 - q.d] : [0, q.d]; }      /* [地面の近く, 上空 100 m]〔℃〕 */
DEFS.a2s3 = {
  id: 'a2s3', mode: 'mode2', num: 2, title: '音の屈折 〜夏の昼と冬の晴れた夜の汽笛〜', short: '屈折 〜昼と夜の汽笛〜',
  desc: '同じ空気の中でも、場所によって気温がちがうと音の速さが変わり、音は少しずつ<b>屈折</b>して曲がって進む。<span class="todo">「夏の昼」と「冬の晴れた夜」を切りかえて、遠くの人に汽笛が届くかどうかを比べよう。</span>',
  strobe: false,
  vars: [
    { k: 'x', label: '聞く人までの距離', aria: '聞く人までの距離', min: 60, max: 270, step: 5, def: 230, tu: 'm', fmt: function (x) { return x + ' m'; } },
    { k: 'd', label: '地面の近くと上空の気温の差', aria: '気温の差', min: 0, max: 15, step: 1, def: 10, tu: '℃', fmt: function (x) { return x + ' ℃'; } }
  ],
  init: function (s) { s.day = true; s.show = 'r'; }, onDefaults: function (s) { a23Sync(s); s.dSeg.classList.add('pushseg'); s.snd(); }, onChanged: function (s) { s.snd(); return 'keepT'; },
  tEnd: function () { return 12; }, tFmt: function (t) { return fmt(t / A23.K, 2) + ' s'; },
  height: function (s, w) { return Math.round(clamp(w * 0.56, 230, window.innerHeight < 560 ? 270 : 380)); },
  buttons: [],
  afterBuild: function (s) {
    s.R.innerHTML = ''; s.R.appendChild(el('div', 'qcard', mathify('<p class="qt">屈折の法則</p><p class="a23t"></p><canvas class="a23law" role="img" aria-label="下の媒質 1 から上の媒質 2 へ、左下の汽笛から進む波の波面"></canvas><div class="a23f"></div><div class="qeq key">$$\\frac{\\sin\\theta_1}{\\sin\\theta_2}=\\frac{v_1}{v_2}=\\frac{\\lambda_1}{\\lambda_2}=n_{12}$$</div><p class="qnote">くわしくは → <a class="xlink" href="wave.html#3-4">「波動の基本性質」③-4</a></p>'))); s.lcv = s.R.querySelector('.a23law'); s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
    var kr = el('div', 'kindrow'); s.L.insertBefore(kr, s.L.querySelector('.ctrls')); s.dSeg = segBtns(kr, '昼と夜の切りかえ', [[true, '☀ 夏の昼'], [false, '🌙 冬の晴れた夜']], function () { return s.day; }, function (d) { s.day = d; s.dSeg.classList.remove('pushseg'); a23Sync(s); s.snd(); s.draw(); s.renderRight(); }); s.dSeg.classList.add('dim', 'pushseg');
    s.wSeg = segBtns(el('div'), '波面・射線の表示', [['f', '波面'], ['r', '射線'], ['b', '両方']], function () { return s.show; }, function (x) { s.show = x; a23Sync(s); s.draw(); });
    viewPanel(s, [['波面と射線', [s.wSeg]]]).insertAdjacentElement('beforebegin', sndBox(s, 'a2s3', '🔊 聞く人に届く汽笛', function () { return [{ f: 440 }, { f: 554 }]; }, function () { return A23.VOL * (a23To(a23Q(s), s.v.x) === null ? 0.06 : 1); }));
    slowNote(s, '※ 実際の約 1/' + A23.K + ' の速さで描いている。曲がり方は、実際の約 ' + A23.EX + ' 倍に大きくした。波面は、間をあけて一部だけ描いている。');
    grabBind(s, function (x, y) { return Math.abs(x - (A23.x0 + s.v.x) * s.W / A23.W) < 24 && y > s.H * 0.55; }, function (x) { s.v.x = Math.round(clamp(x / s.W * A23.W - A23.x0, 60, 270) / 5) * 5; s.changed('x'); s.syncSliders(); });
    a23Sync(s);
  },
  draw: drawA23, right: rightA23
};
function a23Sync(s) { s.dSeg.sync(); s.wSeg.sync(); if (s._ld !== s.day) { s._ld = s.day; s.R.querySelector('.a23f').innerHTML = m33Fig(s.day); s.R.querySelector('.a23t').innerHTML = s.day ? '<b>☀ 夏の昼</b>を 2 つの層にした簡単な図：下が速く、上が遅い' : '<b>🌙 冬の晴れた夜</b>を 2 つの層にした簡単な図：下が遅く、上が速い'; } }
var A23TH = [-12, -5, 2, 9, 16, 23, 31, 41, 53, 67, 82];
function drawA23(s, ctx, W, H) {
  var q = a23Q(s), S = W / A23.W, yg = H - (W < 480 ? 30 : 40), X = function (x) { return (A23.x0 + x) * S; }, Y = function (z) { return yg - z * S; }, sm = W < 480, i, t = s.t / A23.K, g = ctx.createLinearGradient(0, 0, 0, yg), ink = q.day ? '#14171c' : '#fff';
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, H, 12); ctx.clip();
  if (q.day) { g.addColorStop(0, '#8cc6ee'); g.addColorStop(0.55, '#d3e9f6'); g.addColorStop(1, '#fbe0c2'); } else { g.addColorStop(0, '#3a3558'); g.addColorStop(0.5, '#26345c'); g.addColorStop(1, '#13264a'); } ctx.fillStyle = g; ctx.fillRect(0, 0, W, yg);
  ctx.fillStyle = q.day ? '#b9c98a' : '#2f3f38'; ctx.fillRect(0, yg, W, H - yg);
  if (q.day) { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(W * 0.62, 30, 15, 0, TAU); ctx.fill(); } else { ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(W * 0.62, 30, 13, 0, TAU); ctx.fill(); ctx.fillStyle = '#39365a'; ctx.beginPath(); ctx.arc(W * 0.62 + 7, 26, 12, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.8)'; for (i = 0; i < 26; i++) ctx.fillRect((i * 137.5) % W, (i * 53.3) % (yg * 0.5), 1.6, 1.6); }
  /* 音の陰 */
  var ed = a23Edge(q); if (ed < 400) { var E = [], th = -Math.acos(1 / (1 + A23.hs / q.R)); for (i = 0; i <= 90; i++) { var p = a23Pt(q, th, i / 90 * 1.3), pg = a23Pt(q, th, 0); if (p[0] > q.R * Math.tan(-th) - 1e-6) E.push({ x: X(p[0]), y: Y(p[1]) }); } if (E.length > 1) { ctx.beginPath(); ctx.moveTo(E[0].x, yg); E.forEach(function (p) { ctx.lineTo(p.x, p.y); }); ctx.lineTo(W + 5, E[E.length - 1].y); ctx.lineTo(W + 5, yg); ctx.closePath(); ctx.fillStyle = 'rgba(20,23,28,.17)'; ctx.fill(); } }
  /* 射線：地面に着いた所で終わり */
  var ray = function (th, col, w) { var hit = a23Hit(q, th), P = []; for (var k = 0; k <= 160; k++) { var tt = Math.min(k / 160 * 1.5, hit), p = a23Pt(q, th, tt); P.push({ x: X(p[0]), y: Y(p[1]) }); if (tt === hit || p[0] > 300 || p[1] > 260) break; } if (w > 3) polyLine(ctx, P, 'rgba(255,255,255,.9)', w + 3.5); polyLine(ctx, P, col, w); return P; }, head = function (P, f, col) { var n = Math.max(3, Math.floor(P.length * f)); if (P.length < 6) return; n = Math.min(n, P.length - 1); while (n > 5 && (P[n].x > W - 8 || P[n].y < 8)) n = Math.floor(n * 0.8); var a = P[n - 2], b = P[n]; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x)); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(-6, -5); ctx.lineTo(-6, 5); ctx.closePath(); ctx.fill(); ctx.restore(); };
  if (s.show !== 'f') A23TH.forEach(function (d) { var c = q.day ? '#d9720c' : '#ffb45c'; head(ray(d * RAD, c, 1.7), 0.42, c); });
  /* 波面：同じ時刻に出た音の並び。地面に着いた所は消える */
  if (s.show !== 'r') for (var n = 0; n * A23.dt <= t + 1.5; n++) { var a = t + 1.5 - n * A23.dt;      /* 汽笛は 1.5 s 前から鳴っている（はじめから波面が見えるように） */ if (a > 1.5) continue; var seg = []; for (i = 0; i <= 150; i++) { var th = (-88 + 176 * i / 150) * RAD, ok = a23Hit(q, th) > a; if (ok) { var p = a23Pt(q, th, a); seg.push({ x: X(p[0]), y: Y(p[1]) }); } if ((!ok || i === 150) && seg.length) { if (seg.length > 1) polyLine(ctx, seg, q.day ? 'rgba(22,82,150,.8)' : 'rgba(170,215,255,.9)', 1.8); seg = []; } } }
  /* 聞く人に届く射線 */
  var to = a23To(q, q.x), hx = X(q.x), hy = Y(A23.he); if (to !== null) { var P = [], tx; for (i = 0; i <= 200; i++) { var p = a23Pt(q, to, i / 200 * 1.5); if (p[0] > q.x) break; P.push({ x: X(p[0]), y: Y(p[1]) }); } P.push({ x: hx, y: hy }); polyLine(ctx, P, 'rgba(255,255,255,.9)', 6.5); polyLine(ctx, P, '#d1352b', 3.4); }
  /* 電車と聞く人 */
  var k = S / 2, tx = X(0); ctx.save(); ctx.translate(tx, yg); ctx.scale(k, k); ctx.fillStyle = '#f6f2e9'; ctx.strokeStyle = '#2b323c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-88, -24); ctx.lineTo(-6, -24); ctx.quadraticCurveTo(10, -22, 14, -6); ctx.lineTo(14, -4); ctx.lineTo(-88, -4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1663b5'; ctx.fillRect(-88, -12, 100, 4); ctx.fillStyle = q.day ? '#7fb6e0' : '#ffe9a8'; [-78, -60, -42, -24].forEach(function (a) { ctx.fillRect(a, -21, 12, 7); }); ctx.beginPath(); ctx.moveTo(-6, -21); ctx.lineTo(1, -21); ctx.lineTo(7, -14); ctx.lineTo(-6, -14); ctx.fill(); ctx.fillStyle = '#2b323c'; [-74, -58, -26, -10].forEach(function (a) { ctx.beginPath(); ctx.arc(a, -3, 4, 0, TAU); ctx.fill(); }); ctx.restore(); ctx.beginPath(); ctx.arc(tx, Y(A23.hs), 5, 0, TAU); ctx.fillStyle = '#d1352b'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();
  person(ctx, hx, hy, (yg - hy) / 40, '#d1352b'); m2Pill(ctx, '汽笛', tx - 6, yg + 13, sm ? 10.5 : 12, '#14171c'); m2Pill(ctx, '聞く人', hx, yg + 13, sm ? 10.5 : 12, '#14171c');
  m2Pill(ctx, to !== null ? '届く' : '届きにくい（音の陰）', clamp(hx, sm ? 60 : 80, W - (sm ? 64 : 84)), hy - (sm ? 20 : 24), sm ? 11 : 14, to !== null ? '#0a7d46' : '#d1352b');
  /* 気温・音の速さの矢印（向きは「大きい方」） */
  if (q.d > 0) [['気温', '高', '低', '#d1352b', 60], ['音の速さ', '大', '小', '#d9720c', 22]].forEach(function (p) { var x = W - (p[4] === 60 ? (sm ? 74 : 92) : (sm ? 27 : 34)), ya = 44, yb = Math.round(yg * 0.56), up = !q.day; ctx.fillStyle = 'rgba(255,255,255,.86)'; rrect(ctx, x - (p[4] === 60 ? (sm ? 17 : 20) : (sm ? 24 : 29)), ya - 34, p[4] === 60 ? (sm ? 34 : 40) : (sm ? 48 : 58), yb - ya + 52, 7); ctx.fill(); label(ctx, p[0], x, ya - 24, { size: sm ? 10 : 12, bold: true, color: p[3] }); label(ctx, up ? p[1] : p[2], x, ya - 10, { size: 12, bold: true, color: p[3] }); label(ctx, up ? p[2] : p[1], x, yb + 8, { size: 12, bold: true, color: p[3] }); m2VArrow(ctx, x, up ? yb - 2 : ya, up ? ya : yb - 2, p[3], 3.4); });
  ctx.restore(); a23Law(s);
}
/* 屈折の法則のカード（2027-01-01）：波面の図（動く）と射線の図（wave.html ③-4 と同じ形）。媒質 1 がいつも下で、波は左下から上へ入る。昼：速い → 遅い（45° → 30°）、夜：遅い → 速い（30° → 45°）。6 回目 */
var M3C = { i: '#d1352b', r: '#0a7d46' };
function m3FigArc(x, y, R, a0, a1, col) { var p = function (a) { return (x + R * Math.sin(a)).toFixed(1) + ' ' + (y - R * Math.cos(a)).toFixed(1); }; return '<path d="M' + p(a0) + 'A' + R + ' ' + R + ' 0 0 1 ' + p(a1) + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>'; }      /* 角は、真上から右回り */
function m3FigArrow(x, y, a) { return '<path d="M0 -8L5.5 6L-5.5 6Z" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (a / RAD).toFixed(1) + ')" fill="#14171c"/>'; }
function m3FigSym(x, y, s, sub, an, col) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" class="fs" text-anchor="' + (an || 'middle') + '"' + (col ? ' style="fill:' + col + '"' : '') + '>' + s + (sub ? '<tspan class="fb" dy="4">' + sub + '</tspan>' : '') + '</text>'; }
function m33Fig(day) {
  var x = 150, y = 92, H = 84, a = (day ? 45 : 30) * RAD, b = (day ? 30 : 45) * RAD, ta = Math.tan(a), tb = Math.tan(b), F = '#f7f7f5', L = '#dfe4ee', q = function (X, Y, n) { return '<text x="' + X + '" y="' + Y + '" class="fs">v<tspan class="fb" dy="4">' + n + '</tspan><tspan dy="-4">, λ</tspan><tspan class="fb" dy="4">' + n + '</tspan><tspan dy="-4">, f</tspan></text>'; };
  return '<svg class="lawfig" viewBox="0 -18 300 202" role="img" aria-label="下の媒質 1 から上の媒質 2 へ進む波の屈折。入射波・屈折波・法線、角 θ₁・θ₂ と、それぞれの速さ・波長・振動数"><rect x="0" y="0" width="300" height="' + y + '" fill="' + (day ? L : F) + '"/><rect x="0" y="' + y + '" width="300" height="92" fill="' + (day ? F : L) + '"/>' +
    '<path d="M' + x + ' 4V180" stroke="#14171c" stroke-width="1.4" stroke-dasharray="5 4"/><path d="M' + (x - H * ta).toFixed(1) + ' ' + (y + H) + 'L' + x + ' ' + y + 'L' + (x + H * tb).toFixed(1) + ' ' + (y - H) + '" fill="none" stroke="#14171c" stroke-width="2.4"/><path d="M0 ' + y + 'H300" stroke="#14171c" stroke-width="2.2"/>' +
    m3FigArrow(x - 46 * ta, y + 46, a) + m3FigArrow(x + 58 * tb, y - 58, b) + m3FigArc(x, y, 36, Math.PI, Math.PI + a, M3C.i) + m3FigArc(x, y, 36, 0, b, M3C.r) + '<circle cx="' + (x - H * ta).toFixed(1) + '" cy="' + (y + H) + '" r="5" fill="#d1352b"/>' +
    m3FigSym(x - 52 * Math.sin(a / 2) - 1, y + 52 * Math.cos(a / 2) + 5, 'θ', '1', '', M3C.i) + m3FigSym(x + 52 * Math.sin(b / 2) + 1, y - 52 * Math.cos(b / 2) + 5, 'θ', '2', '', M3C.r) +
    q(8, 154, 1) + q(226, 62, 2) + '<text x="150" y="-4" text-anchor="middle">法線</text><text x="8" y="136">入射波</text><text x="226" y="44">屈折波</text><text x="8" y="' + (y - 8) + '">媒質 2（' + (day ? '遅い' : '速い') + '）</text><text x="8" y="' + (y + 19) + '">媒質 1（' + (day ? '速い' : '遅い') + '）</text></svg>';
}
function a23Law(s) {
  var c = s.lcv; if (!c || !c.offsetParent) return; var W = Math.max(200, Math.floor(c.clientWidth)), H = Math.round(W * 0.62), ctx = prep(c, W, H), st = 2, nx = Math.ceil(W / st), ny = Math.ceil(H / st), d = waterBuf(nx, ny), L = waterLUT(), yb = Math.round(H * 0.5), day = s.day, k1 = TAU / (W * (day ? 0.24 : 0.17)), k2 = k1 * (day ? Math.SQRT2 : Math.SQRT1_2), a = (day ? 45 : 30) * RAD, b = (day ? 30 : 45) * RAD, w = TAU * s.t / 2.4, n = 0;
  for (var j = 0; j < ny; j++) { var y = (j + 0.5) * st - yb; for (var i = 0; i < nx; i++) { var x = (i + 0.5) * st, p = y > 0 ? k1 * (x * Math.sin(a) - y * Math.cos(a)) : k2 * (x * Math.sin(b) - y * Math.cos(b)); d[n++] = L[256.5 + 225 * Math.sin(p - w) | 0]; } }
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, H, 10); ctx.clip(); waterPut(ctx, 0, 0, W, H); ctx.fillStyle = 'rgba(20,23,28,.14)'; if (day) ctx.fillRect(0, 0, W, yb); else ctx.fillRect(0, yb, W, H - yb); polyLine(ctx, [{ x: 0, y: yb }, { x: W, y: yb }], '#fff', 5); polyLine(ctx, [{ x: 0, y: yb }, { x: W, y: yb }], '#14171c', 2.6);
  /* 左下の汽笛から出る射線 */
  var hy = H - 16, sx = 22, ix = sx + (hy - yb) * Math.tan(a), ux = ix + (yb - 8) * Math.tan(b); [['rgba(255,255,255,.9)', 6], ['#d9720c', 3]].forEach(function (c) { polyLine(ctx, [{ x: sx, y: hy }, { x: ix, y: yb }, { x: ux, y: 8 }], c[0], c[1]); }); arrow3(ctx, ix + (ux - ix) * 0.5, yb + (8 - yb) * 0.5, ix + (ux - ix) * 0.62, yb + (8 - yb) * 0.62, '#d9720c', 3); arrow3(ctx, sx + (ix - sx) * 0.5, hy + (yb - hy) * 0.5, sx + (ix - sx) * 0.64, hy + (yb - hy) * 0.64, '#d9720c', 3);
  ctx.beginPath(); ctx.arc(sx, hy, 7, 0, TAU); ctx.fillStyle = '#d1352b'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); m2Pill(ctx, '汽笛（音源）', sx + 52, hy, 11.5, '#14171c');
  label(ctx, day ? '遅い' : '速い', W - 36, yb * 0.4, { size: 22, bold: true }); label(ctx, day ? '速い' : '遅い', W - 36, yb + (H - yb) * 0.66, { size: 22, bold: true }); m2Pill(ctx, '媒質 2（上）：波長が' + (day ? '短い' : '長い'), W - 80, yb - 15, 11.5, '#14171c'); m2Pill(ctx, '媒質 1（下）：波長が' + (day ? '長い' : '短い'), W - 80, yb + 16, 11.5, '#14171c'); ctx.restore();
}
function rightA23(s, R) {
  var q = a23Q(s), T = a23Temp(q), V = T.map(WAVE.V), to = a23To(q, q.x), ed = a23Edge(q);
  R.innerHTML = mathify('<div class="qcard"><p class="qt">音の曲がり方</p>' + (q.d === 0 ? '<p>どの高さでも速さが同じなので、波面は円（球面）のまま広がり、射線はまっすぐになる。</p>' : '<p class="keybox">音は、<b>遅いほうへ曲がる</b></p><p>波面のうち、速いほうが先に進むので、波面が傾く。射線は波面に垂直なので、<b>' + (q.day ? '上へ曲がる' : '下へ曲がる') + '</b>。</p><p>' + (q.day ? '音は上へにげていくので、遠くの人には届きにくい。' : '上へ出た音も地面にもどってくるので、遠くの人にもよく聞こえる。') + '</p>') +
    '<p class="qnow"><span class="qtag now">この図</span>聞く人（' + q.x + ' m）に、汽笛は<b>' + (to !== null ? '届く' : '届きにくい') + '</b>。' + (ed < 1e4 ? '図の中で直接届くのは、約 ' + Math.round(ed / 5) * 5 + ' m まで。' : '') + '</p></div>' +
    '<div class="qcard"><p class="qt">気温と音の速さ（' + (q.day ? '夏の昼' : '冬の晴れた夜') + 'の例）</p><table class="reltab grid1"><thead><tr><th></th><th>気温</th><th>音の速さ</th></tr></thead><tbody><tr><th>上空</th><td>' + T[1] + ' ℃</td><td>' + fmt(V[1], 1) + ' m/s</td></tr><tr><th>地面の近く</th><td>' + T[0] + ' ℃</td><td>' + fmt(V[0], 1) + ' m/s</td></tr></tbody></table><p>$V=331.5+0.6\\,t$ なので、気温が高い所ほど音は速い。' + (q.d === 0 ? '気温の差がなければ、音はまっすぐ進む。' : q.day ? '昼は、日光で地面が熱くなり、地面の近くのほうが速い。' : '晴れた夜は、地面が冷えるので、上空のほうが速い。') + '</p></div>');
}

/* =====================================================================
   ②-3 音の透過・反射・回折（図を 3 つ並べて同時に動かす）
   ・透過・回折：図の横幅 9.4 m、実際の 1/K の速さ。反射（やまびこ）：横幅 85 m、壁まで 68 m、実際の 1/20 の速さ
   ・回折は、線の音源と、まっすぐな塀のふち（半平面）の式（フレネル積分）から求める。塀で反射した音と地面で反射した音は描かない
   ===================================================================== */
var A24 = { V: 340, Vw: 1500, L: 9.4, K: 340, d: 68, Kr: 20, sx: -3.4, sz: 1.5, hw: 3.0, ox: 2.6, oz: 1.4 };
/* ∫ e^{is²}ds（−∞ 〜 w）÷（−∞ 〜 ∞）→ [実部, 虚部]。フレネル積分の近似式（誤差 0.002 以下） */
function a24F(w) { var u = Math.abs(w) * Math.sqrt(2 / Math.PI), f = (1 + 0.926 * u) / (2 + 1.792 * u + 3.104 * u * u), g = 1 / (2 + 4.142 * u + 3.492 * u * u + 6.67 * u * u * u), c = Math.cos(Math.PI * u * u / 2), n = Math.sin(Math.PI * u * u / 2), C = 0.5 + f * n - g * c, S = 0.5 - f * c - g * n, a = w > 0 ? 0.5 + C : 0.5 - C, b = w > 0 ? 0.5 + S : 0.5 - S; return [(a + b) / 2, (b - a) / 2]; }
/* 塀があるときの波 → [C, S, 着くまでの道のり]。C + iS = e^{ikR}·F(±√(k(L − R)))。R：まっすぐの距離、L：塀の上のふちを通る距離 */
function a24Dif(lam, x, z) { var k = TAU / lam, R = Math.hypot(x - A24.sx, z - A24.sz), L = Math.hypot(A24.sx, A24.hw - A24.sz) + Math.hypot(x, z - A24.hw), sh = x > 0 && z < A24.hw + (A24.hw - A24.sz) / -A24.sx * x, F = a24F((sh ? -1 : 1) * Math.sqrt(Math.max(0, k * (L - R)))), c = Math.cos(k * R), n = Math.sin(k * R); if (x <= 0) F = [1, 0]; return [F[0] * c - F[1] * n, F[0] * n + F[1] * c, sh ? L : R]; }
function a24Heard(f) { var p = a24Dif(A24.V / f, A24.ox, A24.oz); return Math.hypot(p[0], p[1]); }
DEFS.a2s4 = {
  id: 'a2s4', mode: 'mode2', num: 3, title: '音の透過・反射・回折', short: '透過・反射・回折',
  desc: '音は、別の物質の中へ入り（<b>透過</b>）、壁ではね返り（<b>反射</b>）、物の後ろへ回りこむ（<b>回折</b>）。<span class="todo">スタートを押して 3 つの場面を見くらべ、振動数を変えて、塀の向こうへの回りこみ方を比べよう。</span>',
  strobe: false,
  vars: [{ k: 'f', label: '振動数 $f$', aria: '振動数', stops: [170, 200, 250, 340, 425, 500, 680], prop: true, def: 340, tu: 'Hz', fmt: function (x) { return x + ' Hz'; } }],
  init: function () { }, onChanged: function () { return 'keepT'; },
  tEnd: function () { return 12; }, tFmt: function (t) { return fmt(t, 1) + ' s'; }, height: function () { return 8; }, buttons: [],
  afterBuild: function (s) {
    document.getElementById('a2s4').classList.add('wide1'); s.cv.style.display = 'none'; s.cw.classList.add('bare'); defAtEnd(s); var pb = s.L.querySelector('.playbar'), old = s.varbox.parentNode; pb.insertBefore(s.varbox, s.bDef); pb.classList.add('fbar'); if (!old.children.length) old.style.display = 'none';      /* 振動数は時間バーの右 */
    s.tri = el('div', 'tri3 m24'); s.cw.appendChild(s.tri); s.txt = [];
    s.pcv = ['透過：空気から水へ', '反射：やまびこ', '回折：塀の向こうの声'].map(function (n) { var b = el('div', 'tribox'), c = el('canvas'), p = el('p', 'm24t'); b.appendChild(el('p', 'triname', n)); c.setAttribute('aria-label', n); b.appendChild(c); b.appendChild(p); s.tri.appendChild(b); s.txt.push(p); return c; });
    slowNote(s, '※ 左と右は実際の約 1/' + A24.K + '、まん中は約 1/' + A24.Kr + ' の速さで描いている。水面では、実際にはほとんどの音が反射する（図では、水の中の波も同じ濃さで描いた）。');
    a24Txt(s);
  },
  draw: function (s) { if (!s.pcv) return; a24Txt(s); s.pcv.forEach(function (c, i) { var w = Math.max(200, Math.floor(c.parentNode.clientWidth)), h = Math.round(w * 0.84); [drawA24a, drawA24b, drawA24c][i](s, prep(c, w, h), w, h); }); }
};
function a24Txt(s) {
  var f = s.v.f, back = s.t / A24.Kr >= 2 * A24.d / A24.V, key = f + '|' + back; if (s._tk === key) return; s._tk = key; var la = A24.V / f, lw = A24.Vw / f, h = a24Heard(f);
  s.txt[0].innerHTML = mathify('水の中では音が速いので、<b>波長が約 4.4 倍</b>になる。振動数は変わらない。<p>空気 $\\lambda_1=\\dfrac{340}{' + f + '}=' + sig(la, 2) + '$ m</p><p>水 $\\lambda_2=\\dfrac{1500}{' + f + '}=' + sig(lw, 2) + '$ m</p>');
  s.txt[1].innerHTML = mathify('手をたたいてから、反射した音が聞こえるまでの時間で、壁までの距離が分かる。' + '<div class="stack"><div' + (back ? '' : ' class="hid"') + '><p><b>0.40 s</b> でもどったので、往復の距離は $340\\times0.40$ m</p><p>距離 $L=\\dfrac{340\\times 0.40}{2}=68$ m</p></div><p' + (back ? ' class="hid"' : '') + '>もどってくるまでの時間を、図のストップウォッチで読もう。</p></div><span class="sm">コウモリは、超音波の反射でえものの位置を知る。</span>');
  s.txt[2].innerHTML = mathify('姿は見えなくても、声は回りこんで届く。<b>低い音（波長が長い音）ほど、よく回りこむ。</b><br>波長 $\\lambda=' + sig(la, 2) + '$ m<br>塀がないときの <b class="big">' + Math.round(h * 100) + ' %</b> の振幅で届く');
}
/* 波の場。fn(x, y) → [C, S, 着く時刻の道のり〔m〕]（x, y は図の画素）。f：図の振動数、v：図の速さ〔m/s〕 */
function a24Field(s, id, ctx, W, H, key, fn, ph, dist, bg) {
  var st = 2.5, nx = Math.round(W / st), ny = Math.round(H / st), F = (s._F = s._F || {})[id], n = 0; key = [W, H, key].join();
  if (!F || F.key !== key) { F = s._F[id] = { key: key, C: new Float32Array(nx * ny), S: new Float32Array(nx * ny), D: new Float32Array(nx * ny) }; for (var b = 0; b < ny; b++) for (var a = 0; a < nx; a++, n++) { var p = fn((a + 0.5) * W / nx, (b + 0.5) * H / ny); F.C[n] = p[0]; F.S[n] = p[1]; F.D[n] = p[2]; } }
  var d = waterBuf(nx, ny), L = waterLUT(), sw = Math.sin(ph) * 256, cw = Math.cos(ph) * 256; for (n = 0; n < d.length; n++) d[n] = F.D[n] > dist ? bg : L[clamp(sw * F.C[n] - cw * F.S[n] + 256.5, 0, 512) | 0]; waterPut(ctx, 0, 0, W, H);
}
var A24BG = waterLUT()[256];      /* まだ波が来ていない所：変位 0 の色 */
/* 透過：上が空気、下が水。上から平面波 */
function drawA24a(s, ctx, W, H) {
  var S = W / A24.L, yb = Math.round(H * 0.46), t = s.t / A24.K, f = s.v.f, la = A24.V / f, lw = A24.Vw / f, ka = TAU / la, kw = TAU / lw, r = A24.V / A24.Vw;
  a24Field(s, 'a', ctx, W, H, f, function (x, y) { var up = y < yb, p = up ? ka * y / S : ka * yb / S + kw * (y - yb) / S; return [Math.cos(p), Math.sin(p), up ? y / S : yb / S + (y - yb) / S * r]; }, TAU * f * t, A24.V * t, A24BG);
  ctx.fillStyle = 'rgba(0,120,140,.24)'; ctx.fillRect(0, yb, W, H - yb); polyLine(ctx, [{ x: 0, y: yb }, { x: W, y: yb }], '#fff', 3);
  /* 山の波面 */
  var ph = f * t - 0.25; for (var n = 0; n < 60; n++) { var d = (ph - n) / f; if (d <= 0) break; var y = A24.V * d * S; if (y > yb) y = yb + (d - yb / S / A24.V) * A24.Vw * S; if (y < H) polyLine(ctx, [{ x: 0, y: y }, { x: W, y: y }], 'rgba(255,255,255,.85)', 2); }
  dimV(ctx, W - 58, yb - la * S - 6, yb - 6, '#14171c', '', 1); m2Tag(ctx, 'λ', '1', W - 36, yb - la * S / 2 - 6, W, H); var y2 = Math.min(H - 8, yb + 8 + lw * S); if (lw * S < H - yb - 12) { dimV(ctx, W - 58, yb + 8, y2, '#14171c', '', 1); m2Tag(ctx, 'λ', '2', W - 36, (yb + 8 + y2) / 2, W, H); }
  arrow(ctx, 22, 34, 22, 74, 'vel', COL.vel); m2Pill(ctx, '空気 340 m/s', W / 2, 16, 13, '#14171c'); m2Pill(ctx, '水 1500 m/s', W / 2, H - 16, 13, '#0b4f6c');
  /* 水の中の人 */
  person(ctx, W * 0.3, yb + (H - yb) * 0.42, 0.9, '#d1352b');
}
/* 反射：手をたたいた音（短い波の列）が壁ではね返る */
function drawA24b(s, ctx, W, H) {
  var S = W / 85, x0 = 8 * S, xw = x0 + A24.d * S, yg = H - 46, y0 = yg - 30, t = s.t / A24.Kr, D = A24.V * t, i; ctx.fillStyle = '#e6f1f8'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#b9c98a'; ctx.fillRect(0, yg, W, H - yg); ctx.fillStyle = '#8d8375'; ctx.beginPath(); ctx.moveTo(xw, yg); ctx.lineTo(xw, 24); ctx.lineTo(W, 10); ctx.lineTo(W, yg); ctx.fill(); ctx.strokeStyle = 'rgba(60,50,40,.35)'; ctx.lineWidth = 1.2; for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(xw + 3, 50 + i * 36); ctx.lineTo(W, 40 + i * 36); ctx.stroke(); }
  /* 進む波（青）と、壁にうつった音源から来る反射波（オレンジ） */
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, xw, yg); ctx.clip(); [[x0, '22,99,181'], [2 * xw - x0, '217,114,12']].forEach(function (p) { for (i = 0; i < 3; i++) { var r = (D - i * 2.2) * S; if (r <= 0 || r > 2.4 * W) continue; ctx.strokeStyle = 'rgba(' + p[1] + ',' + (0.95 - i * 0.22) + ')'; ctx.lineWidth = 2.6 - i * 0.5; ctx.beginPath(); ctx.arc(p[0], y0, r, 0, TAU); ctx.stroke(); } }); ctx.restore();
  person(ctx, x0, y0, 0.75, '#d1352b'); var T = 2 * A24.d / A24.V, back = t >= T; if (back) { m2Pill(ctx, '聞こえた！', x0 + 44, y0 - 24, 13, '#d9720c'); } else if (t > 0 && t < 0.03) m2Pill(ctx, 'パン！', x0 + 34, y0 - 24, 13, '#1663b5');
  dimH(ctx, x0, xw, yg + 14, '#14171c', '', {}); m2Pill(ctx, back ? 'L = 68 m' : 'L = ？', (x0 + xw) / 2, yg + 14, 12.5, '#14171c'); label(ctx, '壁', (xw + W) / 2, yg - 14, { size: 13, bold: true, color: '#fff', halo: false });
  /* ストップウォッチ */
  var cx = W * 0.42, cy = 40; ctx.fillStyle = '#14171c'; rrect(ctx, cx - 58, cy - 20, 116, 38, 19); ctx.fill(); ctx.font = '700 21px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = back ? '#ffb45c' : '#fff'; ctx.fillText('⏱ ' + fmt(Math.min(t, T), 2) + ' s', cx, cy); m2Pill(ctx, '音の速さ 340 m/s', cx, cy + 32, 11.5, '#14171c');
}
/* 回折：塀（高さ 3 m）の向こうへ */
function drawA24c(s, ctx, W, H) {
  var S = W / A24.L, xo = W * 0.5, yg = H - 26, t = s.t / A24.K, f = s.v.f, X = function (x) { return xo + x * S; }, Y = function (z) { return yg - z * S; }, lam = A24.V / f;
  a24Field(s, 'c', ctx, W, H, f, function (x, y) { return a24Dif(lam, (x - xo) / S, (yg - y) / S); }, TAU * f * t, A24.V * t, A24BG);
  /* 山の波面：まっすぐ届く所は音源から、塀の陰はふちから広がる円 */
  var a = Math.atan2(A24.hw - A24.sz, -A24.sx), Ls = Math.hypot(A24.sx, A24.hw - A24.sz), hr = a24Heard(f); ctx.save(); ctx.lineWidth = 2; for (var n = 0; n < 60; n++) { var r = (f * t - 0.25 - n) * lam; if (r <= 0) break; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(X(A24.sx), Y(A24.sz), r * S, -a, -1.5 * Math.PI, true); ctx.stroke(); { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, X(0), H); ctx.clip(); ctx.beginPath(); ctx.arc(X(A24.sx), Y(A24.sz), r * S, Math.PI / 2, -a, true); ctx.stroke(); ctx.restore(); } if (r > Ls) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.25 + 0.75 * hr).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(X(0), Y(A24.hw), (r - Ls) * S, -a, Math.PI / 2); ctx.stroke(); } } ctx.restore();
  dotted(ctx, X(A24.sx), Y(A24.sz), X(0) - A24.sx * 0 + W, Y(A24.hw) - W * Math.tan(a), 'rgba(20,23,28,.55)', [5, 4]);
  ctx.fillStyle = '#b9c98a'; ctx.fillRect(0, yg, W, H - yg); ctx.fillStyle = '#6d7683'; ctx.fillRect(X(0) - 5, Y(A24.hw), 10, yg - Y(A24.hw)); label(ctx, '塀', X(0), yg + 13, { size: 13, bold: true });
  person(ctx, X(A24.sx), Y(A24.sz), A24.sz * S / 40, '#1663b5'); person(ctx, X(A24.ox), Y(A24.oz), A24.oz * S / 40, '#d1352b'); m2Pill(ctx, '話す人', X(A24.sx), yg + 13, 12, '#14171c'); m2Pill(ctx, '聞く人', X(A24.ox), yg + 13, 12, '#14171c');
}
