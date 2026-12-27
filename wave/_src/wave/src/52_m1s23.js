/* ===== 52_m1s23.js ===== */
/* =========================================================================
   ①-2 y-x 図・y-t 図と位相／①-3 位置と時間を 1 枚の曲面で
   色：y-x 図（波形）＝茶、y-t 図（1 点の振動）＝緑がかった青。点 A＝青、点 B＝オレンジ
   ========================================================================= */
'use strict';
/* ---------- ①-2 ---------- */
var M1S2_GAP = [[0.5, '$\\dfrac{\\lambda}{2}$'], [1, '$\\lambda$'], [1.5, '$\\dfrac{3}{2}\\lambda$'], [2, '$2\\lambda$']];
function m1s2Y(x, t) { var q = M1.s2; return WV.y(q.A, q.T, q.lam, x, t); }
function m1s2Gap(s) { return Math.abs(s.xB - s.xA) / M1.s2.lam; }
DEFS.m1s2 = {
  id: 'm1s2', mode: 'mode1', num: 2,
  title: '$y$-$x$ 図・$y$-$t$ 図と位相', short: 'y-x 図・y-t 図と位相',
  desc: '時刻を止めると波形（$y$-$x$ 図）、位置を決めるとその点の振動（$y$-$t$ 図）が見える。<span class="todo">点 A・B の間隔を変えて、2 つの振動がぴったり重なる間隔を見つけよう。</span>',
  strobe: false, baseRate: 0.25,
  init: function (s) { s.xA = M1.s2.xA; s.xB = M1.s2.xA + M1.s2.lam / 2; },
  onDefaults: function (s) { if (s.gapSeg) s.gapSeg.sync(); },
  tEnd: function () { return 3 * M1.s2.T; },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  tInfo: function () { return periodInfo(M1.s2.T); },
  height: function () { return 8; },
  afterBuild: function (s) {
    s.cv.style.display = 'none'; s.cw.classList.add('bare');
    var lb = el('span', 'seglbl', 'A と B の間隔'); s.row1b.insertBefore(lb, s.row1b.firstChild);
    s.gapSeg = segBtns(s.row1b, 'A と B の間隔', M1S2_GAP, function () { return +m1s2Gap(s).toFixed(6); }, function (n) {
      s.xB = s.xA + n * M1.s2.lam; if (s.xB > 3 * M1.s2.lam) { s.xA = M1.s2.xA; s.xB = s.xA + n * M1.s2.lam; }
      s.gapSeg.sync(); s.draw(); s.renderRight();
    });
    lb.insertAdjacentElement('afterend', s.gapSeg);
    s.wg = new WGraph({
      host: s.cw, key: 'yx', title: '$y$-$x$ 図：時刻を止めて、全部の点を見る', xKey: 'm1s2-x', xsym: 'x', xunit: 'm', ysym: 'y', yunit: 'm', noReset: true, lockY: true,
      xDef: function () { return { lo: 0, hi: 3 * M1.s2.lam }; }, yDef: function () { return { lo: -0.2, hi: 0.2 }; },
      xTicks: 'lam', period: function () { return M1.s2.lam; }, H: function () { return 270; },
      series: function () { return [{ color: WCOL.wave, width: 2.6, f: function (x) { return m1s2Y(x, s.t); } }]; },
      front: function (ctx, g) {
        label(ctx, 't = ' + fmt(s.t, 2) + ' s の波形', g.R.x1 - 4, g.R.y0 + 6, { size: 12.5, bold: true, color: WCOL.wave, align: 'right' });
        var y0 = g.Y(-M1.s2.A) + 12, a = g.X(Math.min(s.xA, s.xB)), b = g.X(Math.max(s.xA, s.xB));
        [['A', s.xA, WCOL.A], ['B', s.xB, WCOL.B]].forEach(function (p) {
          var px = g.X(p[1]), py = g.Y(m1s2Y(p[1], s.t));
          dotted(ctx, px, g.Y(M1.s2.A) - 2, px, y0 + 5, fade(p[2], 0.6), [3, 4]);
          bead(ctx, px, py, 7.5, p[2]); label(ctx, p[0], px + 14, py - 12, { size: 15, bold: true, color: p[2] });
        });
        if (b - a > 26) { dimH(ctx, a, b, y0, '#14171c', '', { ticks: false }); label(ctx, gapText(m1s2Gap(s)), (a + b) / 2, y0 + 12, { size: 12, bold: true }); }
      },
      drag: function (px, py, g, test) {
        var pick = null; ['xA', 'xB'].forEach(function (k) { var d = Math.hypot(px - g.X(s[k]), py - g.Y(m1s2Y(s[k], s.t))); if (d < 20 && (!pick || d < pick.d)) pick = { k: k, d: d }; });
        if (!pick) return null; if (test) return true;
        var o = pick.k === 'xA' ? 'xB' : 'xA';
        return { move: function (mx) {
          var x = clamp(g.xa.lo + (mx - g.R.x0) / (g.R.x1 - g.R.x0) * (g.xa.hi - g.xa.lo), 0, 3 * M1.s2.lam), h = M1.s2.lam / 2, k = Math.round((x - s[o]) / h), sn = s[o] + k * h;
          if (k !== 0 && sn > -1e-9 && sn < 3 * M1.s2.lam + 1e-9 && Math.abs(g.X(sn) - mx) < 8) x = sn;      /* λ/2 の整数倍の間隔に吸いつく */
          s[pick.k] = x; s.gapSeg.sync(); s.draw(); s.renderRight();
        }, end: function () { } };
      }
    });
    s.R.innerHTML = ''; var gh = el('div', 'ghost'); s.R.appendChild(gh);
    s.wgt = new WGraph({
      host: gh, key: 'yt', title: '$y$-$t$ 図：点 A・B を決めて、動きを見る', xKey: 'm1s2-t', xsym: 't', xunit: 's', ysym: 'y', yunit: 'm', noReset: true, lockY: true,
      xDef: function () { return { lo: 0, hi: 3 * M1.s2.T }; }, yDef: function () { return { lo: -0.2, hi: 0.2 }; },
      xTicks: 'T', period: function () { return M1.s2.T; }, H: function () { return 200; },
      series: function () {
        var fa = function (t) { return m1s2Y(s.xA, t); }, fb = function (t) { return m1s2Y(s.xB, t); };
        return [{ color: WCOL.A, width: 7, alpha: 0.12, pick: false, f: fa }, { color: WCOL.B, width: 2, alpha: 0.3, dash: [7, 5], pick: false, f: fb },
          { color: WCOL.A, width: 7, alpha: 0.4, x0: 0, x1: s.t, f: fa }, { color: WCOL.B, width: 2.4, dash: [7, 5], x0: 0, x1: s.t, f: fb }];
      },
      now: function () { return s.t; },
      front: function (ctx, g) {
        bead(ctx, g.X(s.t), g.Y(m1s2Y(s.xA, s.t)), 6, WCOL.A); bead(ctx, g.X(s.t), g.Y(m1s2Y(s.xB, s.t)), 4, WCOL.B);
        label(ctx, 'A（太い線）', g.R.x1 - 78, g.R.y1 - 6, { size: 11, bold: true, color: WCOL.A, align: 'right' }); label(ctx, 'B（破線）', g.R.x1 - 4, g.R.y1 - 6, { size: 11, bold: true, color: WCOL.B, align: 'right' });
      }
    });
    s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
  },
  draw: function (s) { if (s.wg) { s.wg.draw(); s.wgt.draw(); } },
  right: function (s, R) {
    var n = m1s2Gap(s), ph = WV.phase(s.xB - s.xA, M1.s2.lam), nm = n < 1e-6 ? '同じ点' : (ph === 1 ? '同位相' : (ph === -1 ? '逆位相' : 'どちらでもない'));
    R.innerHTML = mathify('<div class="qcard"><p class="qt">同位相と逆位相</p>' +
      '<p class="qnow phnow"><span class="qtag now">いま</span><span class="nw">間隔 ' + fmt(n * M1.s2.lam, 2) + ' m（' + gapText(n) + '）</span> → <b class="ph' + (ph === 1 ? 'S' : ph === -1 ? 'O' : 'N') + '">' + nm + '</b></p>' +
      '<p><b>同位相</b>（いつも同じ変位・同じ向きに動く）</p><div class="qeq">$$\\text{AB 間の距離}=m\\lambda$$</div>' +
      '<p><b>逆位相</b>（いつも変位が逆で、逆向きに動く）</p><div class="qeq">$$\\text{AB 間の距離}=\\left(m+\\frac12\\right)\\lambda$$</div>' +
      '<p>$m=0,\\,1,\\,2,\\,\\cdots$。波の式の $2\\pi\\left(\\dfrac{t}{T}-\\dfrac{x}{\\lambda}\\right)$ を<b>位相</b>という。$x$ が $\\lambda$ 変わると、位相は $2\\pi$ 変わって同じ動きにもどる。</p>' + basicLink('1-2', '①-2') + '</div>');
  }
};
/* 間隔の書き方：λ/2 の整数倍は分数、ほかは小数 */
function gapText(n) {
  var k = Math.round(n * 2);
  if (Math.abs(n * 2 - k) < 1e-6) return k === 0 ? '0' : (k % 2 ? (k === 1 ? 'λ/2' : (k / 2).toFixed(1) + 'λ') : (k === 2 ? 'λ' : k / 2 + 'λ'));
  return n.toFixed(2) + 'λ';
}

/* ---------- ①-3 ---------- */
var M1S3 = { X: 4.0, TT: 1.5 };                       /* x：0〜4.0 m（2λ）、t：0〜1.5 s（3T。2026-12-27 千葉さん） */
function m1s3Y(x, t) { var q = M1.s3; return WV.y(q.A, q.T, q.lam, x, t); }
DEFS.m1s3 = {
  id: 'm1s3', mode: 'mode1', num: 3,
  title: '位置と時間を 1 枚の曲面で', short: '位置と時間を 1 枚の曲面で',
  desc: '変位 $y$ は、位置 $x$ と時刻 $t$ の両方で決まる。全部まとめて描くと、波打つ 1 枚の曲面になる。<span class="todo">曲面をドラッグで回し、茶色の線が $y$-$x$ 図、緑の線が $y$-$t$ 図と同じ形か見よう。</span>',
  strobe: false, baseRate: 0.15,
  vars: [{ k: 'xc', label: '注目する点の $x$ 座標', aria: '注目する点の x 座標', min: 0, max: M1S3.X, step: 0.1, def: M1.s3.xc, fmt: function (x) { return fmt(x, 1) + ' m'; } }],
  init: function (s) { s.cam = { az: -38, el: 30 }; },
  onChanged: function () { return 'keepT'; },
  tEnd: function () { return M1S3.TT; },
  tFmt: function (t) { return fmt(t, 2) + ' s'; },
  views: [{ label: '斜め上から', az: -38, el: 30 }, { label: '$x$ 軸を横に見る', az: 0, el: 0 }, { label: '$t$ 軸を横に見る', az: -90, el: 0 }],
  onView: function (s, i) { var v = s.def.views[i]; s.cam.az = v.az; s.cam.el = v.el; },
  drag3d: function (s, dx, dy) {
    s.cam.az = (s.cam.az - dx * 0.32 + 540) % 360 - 180; s.cam.el = clamp(s.cam.el - dy * 0.26, 0, 88);
    s.vbtns.forEach(function (b, i) { var v = s.def.views[i]; b.classList.toggle('on', Math.abs(v.az - s.cam.az) < 0.5 && Math.abs(v.el - s.cam.el) < 0.5); });
  },
  height: function (s, w) { var h = Math.round(clamp(w * 0.62, 300, 430)); return window.innerHeight < 560 ? Math.max(230, Math.min(h, window.innerHeight - 110)) : h; },
  afterBuild: function (s) {
    s.vbtns.forEach(function (b) { b.innerHTML = mathify(b.innerHTML); });
    var vb = s.cw.querySelector('.viewbtns'); vb.classList.add('under'); vb.appendChild(s.bDef); s.row1b.hidden = true; s.cw.insertAdjacentElement('beforebegin', vb);   /* 視点のボタンは図のすぐ上（図の文字と重ねない） */
    slowNote(s, '※ 実際の約 1/7 の速さで描いている。');
    s.R.innerHTML = ''; var gh = el('div', 'ghost'); s.R.appendChild(gh);
    s.wg = new WGraph({
      host: gh, key: 'yx3', title: '時刻 $t$ の $y$-$x$ 図（波形）', xKey: 'm1s3-x', xsym: 'x', xunit: 'm', ysym: 'y', yunit: 'm', noReset: true, lockY: true,
      xDef: function () { return { lo: 0, hi: M1S3.X }; }, yDef: function () { return { lo: -0.2, hi: 0.2 }; }, H: function () { return 160; },
      series: function () { return [{ color: WCOL.wave, width: 2.8, f: function (x) { return m1s3Y(x, s.t); } }]; },
      now: function () { return s.v.xc; }, front: function (ctx, g) { srcDot(ctx, g.X(s.v.xc), g.Y(m1s3Y(s.v.xc, s.t))); }
    });
    s.wgt = new WGraph({
      host: gh, key: 'yt3', title: '位置 $x$ の $y$-$t$ 図（振動の様子）', xKey: 'm1s3-t', xsym: 't', xunit: 's', ysym: 'y', yunit: 'm', noReset: true, lockY: true,
      xDef: function () { return { lo: 0, hi: M1S3.TT }; }, yDef: function () { return { lo: -0.2, hi: 0.2 }; }, H: function () { return 160; },
      series: function () { return [{ color: '#1c8f4a', width: 2.8, f: function (t) { return m1s3Y(s.v.xc, t); } }]; },
      now: function () { return s.t; }, front: function (ctx, g) { srcDot(ctx, g.X(s.t), g.Y(m1s3Y(s.v.xc, s.t))); }
    });
    s.Rdyn = el('div', 'rdyn'); s.R.appendChild(s.Rdyn);
  },
  draw: function (s, ctx, W, H) { drawM1S3(s, ctx, W, H); if (s.wg) { s.wg.draw(); s.wgt.draw(); } },
  right: function (s, R) {
    R.innerHTML = mathify('<div class="qcard"><p class="qt">1 つの式、2 つの図</p><div class="qeq">$$y=A\\sin2\\pi\\left(\\frac{t}{T}-\\frac{x}{\\lambda}\\right)$$</div>' +
      '<p><b style="color:#7a3b12">$t$ を決める</b>と、$x$ だけの式になる（$y$-$x$ 図）。山と山の間は波長 $\\lambda$。</p>' +
      '<p><b style="color:#1c8f4a">$x$ を決める</b>と、$t$ だけの式になる（$y$-$t$ 図）。山と山の間は周期 $T$。</p></div>');
  }
};
function drawM1S3(s, ctx, W, H) {
  ctx.fillStyle = '#fbfaf7'; ctx.fillRect(0, 0, W, H);
  var BX = 1.35, BY = 1.3, BZ = 0.34, mob = W < 520, c = s.cam;
  var f = fitScale(mkProj(c.az, c.el, 1, 0, 0), BX, BY, BZ * 1.35, W, H, mob ? 36 : 56), pj = mkProj(c.az, c.el, f.S, f.cx, f.cy);
  var P = function (x, t, y) { return pj.p([(x / M1S3.X * 2 - 1) * BX, (t / M1S3.TT * 2 - 1) * BY, y / M1.s3.A * BZ]); };
  var line = function (a, b, col, w) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w || 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore(); };
  /* 時刻 t・位置 x を決めた面（うすい板） */
  var A = M1.s3.A * 1.25, plane = function (p, col) { ctx.save(); ctx.globalAlpha = 0.09; ctx.fillStyle = col; ctx.beginPath(); p.forEach(function (q, i) { if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.55; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); };
  plane([P(0, s.t, -A), P(M1S3.X, s.t, -A), P(M1S3.X, s.t, A), P(0, s.t, A)], WCOL.wave);
  plane([P(s.v.xc, 0, -A), P(s.v.xc, M1S3.TT, -A), P(s.v.xc, M1S3.TT, A), P(s.v.xc, 0, A)], '#1c8f4a');
  meshSurf(ctx, { x0: 0, x1: M1S3.X, y0: 0, y1: M1S3.TT, nx: mob ? 48 : 64, ny: mob ? 44 : 62, f: m1s3Y, amp: M1.s3.A, P: P, alpha: meshAlpha(c.el) * 0.8 });
  /* 軸（原点 x = 0・t = 0 から） */
  var O = P(0, 0, 0), ex = P(M1S3.X * 1.07, 0, 0), et = P(0, M1S3.TT * 1.1, 0), ey0 = P(0, 0, -A), ey = P(0, 0, A * 1.18);
  var names = [], ax = function (a, b, n, u) { var L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 20) return; axisArrow(ctx, a.x, a.y, b.x, b.y, '#14171c'); names.push(function () { sym(ctx, n, b.x + (b.x - a.x) / L * 15, b.y + (b.y - a.y) / L * 13, { size: 16, tail: u }); }); };
  ax(O, ex, 'x', '[m]'); ax(O, et, 't', '[s]'); ax(ey0, ey, 'y', '[m]');
  /* 目盛り */
  if (Math.hypot(ex.x - O.x, ex.y - O.y) > 80) [1, 2, 3, 4].forEach(function (x) { var p = P(x, 0, 0); line(p, { x: p.x, y: p.y - 5 }, '#14171c', 1.2); label(ctx, x + '.0', p.x, p.y - 12, { size: 10.5, color: COL.ink2 }); });
  if (Math.hypot(et.x - O.x, et.y - O.y) > 80) [0.5, 1, 1.5].forEach(function (t) { var p = P(0, t, 0), b = P(0, t, -A); line({ x: p.x, y: p.y - 3 }, { x: p.x, y: p.y + 4 }, '#14171c', 1.2); names.push(function () { label(ctx, fmt(t, 1), b.x - 8, b.y + 11, { size: 10.5, color: COL.ink2 }); }); });      /* t の目盛りの数字は、緑の長方形の下（線と重ねない） */
  /* 2 つの面の上の波の線 */
  var cx = [], ct = [], i;
  for (i = 0; i <= 160; i++) { var x = M1S3.X * i / 160, t = M1S3.TT * i / 160; cx.push(P(x, s.t, m1s3Y(x, s.t))); ct.push(P(s.v.xc, t, m1s3Y(s.v.xc, t))); }
  polyLine(ctx, ct, 'rgba(255,255,255,.85)', 6); polyLine(ctx, ct, '#1c8f4a', 3.4);
  polyLine(ctx, cx, 'rgba(255,255,255,.85)', 6); polyLine(ctx, cx, WCOL.wave, 3.4);
  var d = P(s.v.xc, s.t, m1s3Y(s.v.xc, s.t)); srcDot(ctx, d.x, d.y);
  names.forEach(function (f) { f(); });                    /* 軸の名前は波の線の上に */
  /* 名前は、それぞれの長方形のすぐ近く（茶：上の辺の右はしの上、緑：下の辺の手前の角の下） */
  var hi = function (a, b) { return a.x >= b.x ? a : b; }, lo = function (a, b) { return a.y >= b.y ? a : b; }, sz = mob ? 11 : 12.5;
  var p1 = hi(P(0, s.t, A), P(M1S3.X, s.t, A)), p2 = lo(P(s.v.xc, 0, -A), P(s.v.xc, M1S3.TT, -A));
  tagAt(ctx, 't = ' + fmt(s.t, 2) + ' s の y-x 図（波形）', p1.x, p1.y - 24, sz, WCOL.wave, W, H, 0);
  tagAt(ctx, 'x = ' + fmt(s.v.xc, 1) + ' m の y-t 図（振動の様子）', p2.x, p2.y + 32, sz, '#1c8f4a', W, H, 18);
}
/* 白地の名札（枠からはみ出さない） */
function tagAt(ctx, tx, x, y, sz, col, W, H, right) {      /* right：0 なら x が中央、正なら x からその分右に左はしをそろえる */
  ctx.save(); ctx.font = '700 ' + sz + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  var w = ctx.measureText(tx).width + 14, h = sz + 9; if (right) x += w / 2 + right; x = clamp(x, w / 2 + 5, W - w / 2 - 5); y = clamp(y, h / 2 + 5, H - h / 2 - 5);
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 6); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = col; ctx.fillText(tx, x, y + 0.5); ctx.restore();
}
