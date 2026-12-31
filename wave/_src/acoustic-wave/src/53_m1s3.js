/* ===== 53_m1s3.js ===== */
/* =========================================================================
   ①-3 復習しよう：カード 3 枚（うなり・音の三要素・弦と気柱の固有振動）。押すと「波の基礎」の該当する節へ
   ・小さな絵は 3 枚いっしょにゆっくり動く。画面の外・図の再生中・「動きを減らす」設定では止める（同時に動くのは 1 つ）
   ・REV.frame(t) で決まった瞬間を描ける（テスト用）
   ========================================================================= */
'use strict';
var REVC = [
  { t: 'うなり', eq: '$f=|f_1-f_2|$', to: '3-2', tx: '振動数が少しだけちがう 2 つの音が重なると、音の大きさが周期的に変わる。' },
  { t: '音の三要素', to: '3-1', tx: '音の大きさは振幅、高さは振動数、音色は波形のちがいで決まる。' },
  { t: '弦と気柱の固有振動', to: '3-3', tx: '弦や管の中には定在波ができ、決まった振動数の音が出る。' }
];
var REV = (function () {
  var cvs = [], t = 0, last = 0, run = false, vis = false, RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function curve(x, f, x0, x1, col, w, dash) { x.save(); x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; if (dash) x.setLineDash(dash); x.beginPath(); for (var a = x0; a <= x1; a += 1.5) { if (a === x0) x.moveTo(a, f(a)); else x.lineTo(a, f(a)); } x.stroke(); x.restore(); }
  var D = [
    /* うなり：sin 2πf₁τ + sin 2πf₂τ。f₁：f₂ = 14：16（図の横幅の中の回数）。包絡線は 2|cos| */
    function (x, W, H, t) { var cy = H / 2, A = H * 0.19, u = function (a) { return a / W + t * 0.09; }, env = function (a) { return 2 * Math.abs(Math.cos(TAU * u(a))); };
      curve(x, function (a) { return cy - A * env(a); }, 0, W, '#e07b18', 1.6, [5, 4]); curve(x, function (a) { return cy + A * env(a); }, 0, W, '#e07b18', 1.6, [5, 4]);
      curve(x, function (a) { return cy - A * (Math.sin(TAU * 14 * u(a)) + Math.sin(TAU * 16 * u(a))); }, 0, W, '#1663b5', 1.8);
      for (var n = Math.ceil(t * 0.09 * 4 - 1); n <= (1 + t * 0.09) * 4 + 1; n++) { var X = (n / 4 - t * 0.09) * W; if (X > 14 && X < W - 14) label(x, n % 2 ? '小' : '大', X, H - 11, { size: 12, bold: true, color: n % 2 ? COL.sub : '#a8560a' }); } },
    /* 音の三要素：大きさ＝振幅、高さ＝振動数、音色＝波形（倍音の混ざり方）が、ゆっくり変わる */
    function (x, W, H, t) { var h = H / 3, x0 = 58, k = 0.5 - 0.5 * Math.cos(TAU * t / 5), w = W - x0 - 10, ph = t * 0.8;
      [['大きさ', '#d1352b', function (u) { return (0.3 + 0.7 * k) * Math.sin(TAU * (4 * u + ph)); }], ['高さ', '#1663b5', function (u) { return 0.75 * Math.sin(TAU * ((3 + 4 * k) * u + ph)); }], ['音色', '#1c8f4a', function (u) { var a = TAU * (4 * u + ph); return 0.68 * (Math.sin(a) + k * (0.55 * Math.sin(2 * a) + 0.35 * Math.sin(3 * a))) / (1 + 0.35 * k); }]].forEach(function (r, i) { var cy = h * (i + 0.5); label(x, r[0], 9, cy, { size: 12.5, bold: true, color: r[1], align: 'left' }); dotted(x, x0, cy, W - 10, cy, 'rgba(20,23,28,.2)'); curve(x, function (a) { return cy - h * 0.4 * r[2]((a - x0) / w); }, x0, W - 10, r[1], 2); }); },
    /* 弦（2 倍振動）と、閉管の気柱（3 倍振動）。式は EIG（30_physics.js） */
    function (x, W, H, t) { var c = Math.cos(TAU * t / 1.6), x0 = 26, x1 = W - 26, w = x1 - x0, y1 = H * 0.27, y2 = H * 0.72, A = H * 0.15, p = H * 0.17;
      var one = function (m, cy, col, f) { [1, -1].forEach(function (g) { curve(x, function (a) { return cy - g * A * f(m, (a - x0) / w); }, x0, x1, col + '55', 1.2, [4, 3]); }); curve(x, function (a) { return cy - c * A * f(m, (a - x0) / w); }, x0, x1, col, 2.4); };
      x.fillStyle = '#3a414c'; [x0, x1].forEach(function (a) { x.fillRect(a - 3, y1 - 13, 6, 26); }); one(2, y1, '#7a3b12', EIG.string);
      x.fillStyle = '#eaf1f7'; x.fillRect(x0, y2 - p, w, 2 * p); one(3, y2, '#1663b5', EIG.closed); x.strokeStyle = '#3a414c'; x.lineWidth = 3; x.beginPath(); x.moveTo(x1, y2 - p); x.lineTo(x0, y2 - p); x.lineTo(x0, y2 + p); x.lineTo(x1, y2 + p); x.stroke();
      label(x, '弦', 11, y1, { size: 12, bold: true, color: '#7a3b12' }); label(x, '管', 11, y2, { size: 12, bold: true, color: '#1663b5' }); }
  ];
  function draw() { cvs.forEach(function (c, i) { if (!c.offsetParent) return; var W = Math.max(160, Math.floor(c.clientWidth)), H = 150, x = prep(c, W, H); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); D[i](x, W, H, t); }); }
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
  title: '復習しよう', short: '復習しよう',
  html: function () {
    return '<p class="secdesc">どれも物理基礎の内容。忘れていたら、カードを押して復習しよう。</p><div class="revs">' + REVC.map(function (c) {
      return '<a class="revcard" href="wave-basics.html#' + c.to + '"><b class="rvt">' + c.t + (c.eq ? '<span class="rveq">' + mathify(c.eq) + '</span>' : '') + '</b><canvas aria-hidden="true"></canvas><span class="rvx">' + c.tx + '</span><span class="rvn">物理基礎の内容。忘れていたら復習しよう。</span><span class="rvl">「波の基礎」' + CIRC[+c.to[0] - 1] + '-' + c.to[2] + ' を開く →</span></a>'; }).join('') + '</div>';
  },
  build: function (art) { REV.build(art); }
};
