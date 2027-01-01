/* ===== 53_m1s3.js ===== */
/* =========================================================================
   ①-3 うなり・三要素・固有振動：カード 3 枚（うなり・音の三要素・弦と気柱の固有振動。3 回目に描き直し）。押すと「波の基礎」の該当する節へ
   ・小さな絵は 3 枚いっしょにゆっくり動く。画面の外・図の再生中・「動きを減らす」設定では止める（同時に動くのは 1 つ）
   ・REV.frame(t) で決まった瞬間を描ける（テスト用）
   ========================================================================= */
'use strict';
var REVC = [
  { t: 'うなり', eq: '$\\boldsymbol{f=|f_1-f_2|}$', to: '3-2', tx: '振動数が少しだけちがう 2 つのおんさを同時に鳴らすと、音の大きさが周期的に変わり、ウォーン、ウォーンと聞こえる。' },
  { t: '音の三要素', to: '3-1', tx: '音の大きさは振幅、高さは振動数、音色は波形のちがいで決まる。' },
  { t: '弦と気柱の固有振動', to: '3-3', tx: '弦や管の中には定在波ができ、決まった振動数の音が出る。閉管では、奇数倍の振動だけができる。' }
];
var REV = (function () {
  var cvs = [], t = 0, last = 0, run = false, vis = false, RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function curve(x, f, x0, x1, col, w, dash) { x.save(); x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; if (dash) x.setLineDash(dash); x.beginPath(); for (var a = x0; a <= x1; a += 1.5) { if (a === x0) x.moveTo(a, f(a)); else x.lineTo(a, f(a)); } x.stroke(); x.restore(); }
  /* 音の三要素の波形（1 周期ぶんを u ＝ 0〜1 で表す）。フルート・クラリネットの倍音の表は、wave-basics の M3_INST（④-1）と同じ */
  var FL = [[1, 1], [2, 0.45], [3, 0.2], [4, 0.08], [5, 0.04]].map(function (p) { return [p[0], p[1], 0]; }), CL = [[1, 1], [3, 0.75], [5, 0.5], [7, 0.32], [9, 0.2], [11, 0.12], [13, 0.06]].map(function (p) { return [p[0], p[1], 0]; });
  function mix(P, u) { var y = 0; P.forEach(function (p) { y += p[1] * Math.sin(TAU * p[0] * u + p[2]); }); return y; }
  function scr(x, X, Y, w, h, name, f) { x.save(); x.beginPath(); x.roundRect(X, Y, w, h, 7); x.clip(); x.fillStyle = '#0d1a14'; x.fillRect(X, Y, w, h); x.strokeStyle = 'rgba(120,220,170,.2)'; x.lineWidth = 1; for (var i = 1; i < 6; i++) { x.beginPath(); x.moveTo(X + w * i / 6, Y); x.lineTo(X + w * i / 6, Y + h); x.stroke(); } x.strokeStyle = 'rgba(120,220,170,.4)'; x.beginPath(); x.moveTo(X, Y + (h - 18) / 2); x.lineTo(X + w, Y + (h - 18) / 2); x.stroke();
    curve(x, function (a) { return Y + (h - 18) / 2 - (h - 26) / 2 * f((a - X) / w); }, X, X + w, '#7dffb4', 2); x.restore(); label(x, name, X + w / 2, Y + h - 10, { size: 12, bold: true, color: '#fff', halo: false }); }
  /* おんさ（wave-basics の forkShape と同じ形）。d：先の広がり */
  function fork(x, X, Y, k, d, col) { x.save(); x.translate(X, Y); x.scale(k, k); x.strokeStyle = col; x.lineCap = 'round'; x.lineWidth = 6; x.beginPath(); x.moveTo(-11 - d, -44); x.lineTo(-11, -6); x.quadraticCurveTo(-11, 6, 0, 6); x.quadraticCurveTo(11, 6, 11, -6); x.lineTo(11 + d, -44); x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(0, 6); x.lineTo(0, 26); x.stroke(); x.fillStyle = '#6b4a2a'; rrect(x, -24, 25, 48, 13, 3); x.fill(); x.restore(); }
  var D = [
    /* うなり：左右のおんさ（f₁、f₂。f₂ の方が少し高い）→ まん中の人。下：2 つの音と、重なった音。T₀ の間の波の数は 8 と 9（1 つちがう） */
    function (x, W, H, t) {
      var n1 = 8, n2 = 9, p = (t / 6) % 1 * 2, env = Math.abs(Math.cos(Math.PI * p)), cx = W / 2, fy = 62, xa = 38, xb = W - 38, i, C1 = '#e07b18', C2 = '#1663b5';
      [[xa, 1, C1, n1], [xb, -1, C2, n2]].forEach(function (o) { x.save(); x.beginPath(); x.rect(o[1] > 0 ? xa + 18 : cx + 15, 0, cx - 15 - xa - 18, 104); x.clip(); var lam = 150 / o[3]; for (i = 0; i < 14; i++) { var r = ((t * 1.1 + i) % 14) * lam; x.strokeStyle = o[2]; x.globalAlpha = clamp(1.05 - r / (cx - xa) * 0.75, 0.15, 1); x.lineWidth = 1.7; x.beginPath(); x.arc(o[0], fy - 16, r, 0, TAU); x.stroke(); } x.restore(); fork(x, o[0], fy, 0.95, 2.4 * Math.sin(t * 31 * o[3] / n1), o[2]); });
      label(x, '振動数 f₁', 6, 113, { size: 12, bold: true, color: '#a8560a', align: 'left' }); label(x, 'f₂（f₁ より少し高い）', W - 6, 113, { size: 12, bold: true, color: C2, align: 'right' });
      person(x, cx, 44, 1, '#14171c'); x.fillStyle = 'rgba(28,143,74,' + (0.25 + 0.75 * env) + ')'; label(x, env > 0.75 ? '大きい' : env < 0.3 ? '小さい' : '', cx, 20, { size: 14, bold: true, color: env > 0.5 ? '#0a7d46' : '#d1352b' });
      var x0 = 12, w = W - 24, u = function (a) { return (a - x0) / w * 2; }, yy = [146, 184, 246], A = 13;
      [0, 1, 2].forEach(function (k) { dotted(x, x0 + w * k / 2, 128, x0 + w * k / 2, 290, 'rgba(10,125,70,.55)'); }); [0.5, 1.5].forEach(function (k) { dotted(x, x0 + w * k / 2, 128, x0 + w * k / 2, 290, 'rgba(209,53,43,.45)'); });
      curve(x, function (a) { return yy[0] - A * Math.cos(TAU * n1 * u(a)); }, x0, x0 + w, C1, 1.8); curve(x, function (a) { return yy[1] - A * Math.cos(TAU * n2 * u(a)); }, x0, x0 + w, C2, 1.8);
      [1, -1].forEach(function (g) { curve(x, function (a) { return yy[2] - g * 2 * A * Math.abs(Math.cos(Math.PI * u(a))); }, x0, x0 + w, '#d1352b', 1.3, [4, 3]); }); curve(x, function (a) { return yy[2] - A * (Math.cos(TAU * n1 * u(a)) + Math.cos(TAU * n2 * u(a))); }, x0, x0 + w, '#1c8f4a', 2);
      label(x, '重なった音', x0 + 2, 210, { size: 11.5, bold: true, color: '#14653a', align: 'left' }); [[0.5, '小', '#d1352b'], [1, '大', '#0a7d46'], [1.5, '小', '#d1352b']].forEach(function (o) { label(x, o[1], x0 + w * o[0] / 2, 282, { size: 14, bold: true, color: o[2] }); });
      dimH(x, x0, x0 + w / 2, 300, '#14171c', '', {}); label(x, 'うなり 1 回：波の数が 1 つちがう', x0 + w / 2, 318, { size: 12, bold: true }); var px = x0 + w * p / 2; polyLine(x, [{ x: px, y: 128 }, { x: px, y: 276 }], '#14171c', 1.6); x.beginPath(); x.arc(px, yy[2] - 2 * A * Math.cos(TAU * n1 * p) * 0.5 - A * Math.cos(TAU * n2 * p), 5, 0, TAU); x.fillStyle = '#14171c'; x.fill(); },
    /* 音の三要素：3 段。それぞれ 2 つの画面を見くらべる */
    function (x, W, H, t) { var g = 8, w = (W - g) / 2, h = 82, ph = t * 0.25, S = function (a, n) { return function (u) { return a * Math.sin(TAU * (n * u - ph * n / 2)); }; }, F = function (P, k) { return function (u) { return k * mix(P, 3 * u - ph * 1.5); }; };
      [['大きさ', '振幅のちがい', '#d1352b', ['小さな音', S(0.4, 2)], ['大きな音', S(0.95, 2)]], ['高さ', '振動数のちがい', '#1663b5', ['低い音', S(0.8, 2)], ['高い音', S(0.8, 4)]], ['音色', '波形のちがい', '#1c8f4a', ['クラリネット', F(CL, 0.55)], ['フルート', F(FL, 0.72)]]].forEach(function (r, i) { var y = i * 110; label(x, r[0], 2, y + 11, { size: 15, bold: true, color: r[2], align: 'left' }); label(x, '… ' + r[1], 54, y + 11, { size: 12.5, bold: true, color: '#3a414c', align: 'left' }); scr(x, 0, y + 24, w, h, r[3][0], r[3][1]); scr(x, w + g, y + 24, w, h, r[4][0], r[4][1]); }); },
    /* 弦・開管・閉管の固有振動を 3 つずつ。式は EIG（30_physics.js） */
    function (x, W, H, t) { var g = 10, w = (W - 2 * g) / 3, c = Math.cos(TAU * t / 1.8), B = '#1663b5', S = '#7a3b12';
      [['弦', S, EIG.string, [1, 2, 3], 0], ['開管', B, EIG.open, [1, 2, 3], 1], ['閉管', B, EIG.closed, [1, 3, 5], 2]].forEach(function (k, i) { var X0 = i * (w + g) + 5, X1 = X0 + w - 10; label(x, k[0], (X0 + X1) / 2, 12, { size: 15, bold: true, color: k[1] });
        k[3].forEach(function (m, r) { var cy = 58 + r * 102, A = 20, f = function (a) { return k[2](m, (a - X0) / (X1 - X0)); };
          if (k[4]) { x.fillStyle = '#eaf1f7'; x.fillRect(X0, cy - 26, X1 - X0, 52); x.strokeStyle = '#3a414c'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X1, cy - 26); x.lineTo(X0, cy - 26); if (k[4] === 2) x.lineTo(X0, cy + 26); else x.moveTo(X0, cy + 26); x.lineTo(X1, cy + 26); x.stroke(); }
          [1, -1].forEach(function (q) { curve(x, function (a) { return cy - q * A * f(a); }, X0, X1, k[1] + '66', 1.2, [4, 3]); }); curve(x, function (a) { return cy - c * A * f(a); }, X0, X1, k[1], 2.4);
          if (!k[4]) { x.fillStyle = '#3a414c'; x.fillRect(X0 - 3, cy - 13, 5, 26); x.fillRect(X1 - 2, cy - 13, 5, 26); }
          label(x, m === 1 ? '基本振動' : m + ' 倍振動', (X0 + X1) / 2, cy + 40, { size: 12, bold: true, color: '#3a414c' }); }); }); }
  ];
  function draw() { cvs.forEach(function (c, i) { if (!c.offsetParent) return; var W = Math.max(160, Math.floor(c.clientWidth)), H = 330, x = prep(c, W, H); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); D[i](x, W, H, t); }); }
  function busy() { return SIMS.some(function (s) { return s.playing; }); }
  function tick(ts) { if (!vis || document.hidden || busy()) { run = false; return; } t += last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts; draw(); requestAnimationFrame(tick); }
  function go() { if (run || RM || !vis || busy()) return; run = true; last = 0; requestAnimationFrame(tick); }
  return {
    build: function (art) { cvs = [].slice.call(art.querySelectorAll('canvas')); draw(); window.addEventListener('resize', function () { setTimeout(draw, 120); });
      if (window.IntersectionObserver) new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; go(); }, { threshold: 0.2 }).observe(art.querySelector('.revs'));
      setInterval(go, 500); },
    frame: function (x) { vis = false; t = x; draw(); }, running: function () { return run; }, draw: draw
  };
})();
DEFS.a1s3 = {
  id: 'a1s3', mode: 'mode1', num: 3, custom: true,
  title: 'うなり・三要素・固有振動（復習）', short: 'うなり・三要素・固有振動（復習）',
  html: function () {
    return '<p class="secdesc">どれも物理基礎の内容。忘れていたら復習しよう。</p><div class="revs">' + REVC.map(function (c) {
      return '<a class="revcard" href="wave-basics.html#' + c.to + '"><b class="rvt">' + c.t + '</b><canvas aria-hidden="true"></canvas>' + (c.eq ? '<span class="rveq"><small>1 秒間のうなりの回数</small>' + mathify(c.eq) + '</span>' : '') + '<span class="rvx">' + c.tx + '</span><span class="rvl">「波の基礎」' + CIRC[+c.to[0] - 1] + '-' + c.to[2] + ' を開く →</span></a>'; }).join('') + '</div>';
  },
  build: function (art) { REV.build(art); }
};
