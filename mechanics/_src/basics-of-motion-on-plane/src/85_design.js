/* ===== 85_design.js：デザインの動き（simple-harmonic-motion.html の 85_design.js をこのページ用に直した） =====
   ・ヒーローのステージ：左＝斜面をすべり上がってもどる物体、右＝斜方投射。
     1 回目は運動の様子だけ、2 回目は力を表示して、もう一度動かす（グラフ・分解した力・「〇回目」の文字は出さない）。
   ・スライドバーの塗り（--p）、タブ列の下の読み進みの線（--prog）、要点カード、フッター。
   ・ボタンプレス・浮くボタン・トースト（スキル physics-sim-page §3.7）。
   ・画面に見えていないとき・タブが隠れているとき・ページの図の再生中・動きを減らす設定・一時停止のときは動かさない。 */
(function () {
  'use strict';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var JP = '"Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic",YuGothic,Meiryo,sans-serif';
  var MATH = '"KaTeX_Math","KaTeX_Main",serif';

  /* ===== ヒーローのステージ ===== */
  function initStage() {
    var cv = document.getElementById('heroCv'); if (!cv) return;
    var ctx = cv.getContext('2d');
    var C = { ink: '#f3f6fa', dim: 'rgba(243,246,250,.69)', faint: 'rgba(243,246,250,.22)', acc: '#4fa8ff', acc2: '#9fd0ff', rim: '#2f7fd6',
      force: '#ff6b5e', forceD: 'rgba(255,107,94,.9)' };
    var W = 0, H = 0, dpr = 1, run = false, raf = 0, last = 0, t = 0, paused = false, rate = 1, g = null;
    /* 時間割（秒）：1 回目の運動 → 少し止める → 力を出す → 2 回目の運動 → 少し止める */
    var MOVE = 3.0, T1 = MOVE, T2 = T1 + 0.8, T3 = T2 + 0.7, T4 = T3 + MOVE, CYC = T4 + 1.3;
    var TH = 30 * Math.PI / 180;                       /* 斜面の角 */
    function setup() {
      var r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(280, r.width); H = Math.max(170, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* 広い画面は左右に 2 等分、せまい画面（スマホ）は上下に 2 段 */
      var vert = W < 560, L, Rg;
      if (vert) { L = { x: 0, y: 0, w: W, h: H / 2 }; Rg = { x: 0, y: H / 2, w: W, h: H / 2 }; }
      else { L = { x: 0, y: 0, w: W / 2, h: H }; Rg = { x: W / 2, y: 0, w: W / 2, h: H }; }
      var sc = Math.min(1, Math.min(L.w / 420, L.h / 250));     /* 小さい区画では矢印・物体を小さく */
      var pad = Math.max(14, L.w * 0.06);
      /* 左（上）：斜面（左下 A から右上へ） */
      var ybL = L.y + L.h - (vert ? 40 : Math.max(30, H * 0.16)), topL = L.y + 36;
      var Ls = Math.min((L.w - 2 * pad) / Math.cos(TH), (ybL - topL) / Math.sin(TH));
      var Ax = L.x + pad + Math.max(0, (L.w - 2 * pad - Ls * Math.cos(TH)) * (vert ? 0.5 : 0.3));
      /* 右（下）：放物線（打ち出す点と同じ高さの地面） */
      var ybR = Rg.y + Rg.h - (vert ? 26 : Math.max(30, H * 0.16)), topR = Rg.y + (vert ? 14 : 40);
      var R = Math.min((Rg.w - 2 * pad) * 0.86, (ybR - topR) * 2.4), hmax = Math.min(ybR - topR, R * 0.62);
      g = { vert: vert, L: L, Rg: Rg, pad: pad, sc: sc, Ls: Ls, Ax: Ax, Ay: ybL, ybR: ybR,
        b: Math.max(20, 34 * sc), Fg: Math.max(40, 80 * sc),
        R: R, hmax: hmax, x0: Rg.x + (Rg.w - R) / 2, rb: Math.max(6, 9 * sc) };
    }
    function text(s, x, y, col, size, al, bold) {
      ctx.save(); ctx.fillStyle = col; ctx.font = (bold ? '700 ' : '600 ') + size + 'px ' + JP; ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.restore();
    }
    function mtext(s, sub, x, y, col, size, al) {     /* 記号（斜体）＋ sin・cos（立体）＋ θ（斜体） */
      var parts = [[s, 1]];
      if (sub) { var m = /^(\s*)(sin|cos)(θ)$/.exec(sub); if (m) parts.push([' ' + m[2], 0], [m[3], 1]); else parts.push([sub, 0]); }
      ctx.save(); ctx.fillStyle = col; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      var fonts = ['' + size + 'px "KaTeX_Main",serif', 'italic ' + size + 'px ' + MATH], w = 0;
      parts.forEach(function (q) { ctx.font = fonts[q[1]]; q.push(ctx.measureText(q[0]).width); w += q[2]; });
      var x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x;
      parts.forEach(function (q) { ctx.font = fonts[q[1]]; ctx.fillText(q[0], x0, y); x0 += q[2]; });
      ctx.restore();
    }
    function arrow(x1, y1, x2, y2, col, dash, w) {
      var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); if (L < 2) return;
      var ux = dx / L, uy = dy / L, hl = Math.min(11, L * 0.45), hw = hl * 0.5;
      ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w || 2.6; ctx.lineCap = 'round';
      if (dash) ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * hl * 0.9, y2 - uy * hl * 0.9); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - ux * hl - uy * hw, y2 - uy * hl + ux * hw); ctx.lineTo(x2 - ux * hl + uy * hw, y2 - uy * hl - ux * hw); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    function tick1(x1, y1, x2, y2, col) {             /* 同じ大きさの力に「｜」の印（スキル §3） */
      var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); if (L < 19) return;
      var mx = x1 + dx * 0.42, my = y1 + dy * 0.42, nx = -dy / L * 5.6, ny = dx / L * 5.6;
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx - nx, my - ny); ctx.lineTo(mx + nx, my + ny); ctx.stroke(); ctx.restore();
    }
    function ball(x, y, r, a) {
      ctx.save(); ctx.globalAlpha = a; var gr = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
      gr.addColorStop(0, '#fff'); gr.addColorStop(.3, C.acc2); gr.addColorStop(1, C.rim);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
    }
    /* いまの場面：p＝1 回目／2 回目、u＝運動の経過時間、fa＝力の矢印の濃さ */
    function phase(tt) {
      var c = ((tt % CYC) + CYC) % CYC;
      if (c < T1) return { p: 1, u: c, fa: 0 };
      if (c < T2) return { p: 1, u: MOVE, fa: 0 };
      if (c < T3) return { p: 2, u: 0, fa: (c - T2) / (T3 - T2) };
      if (c < T4) return { p: 2, u: c - T3, fa: 1 };
      return { p: 2, u: MOVE, fa: 1 };
    }
    function drawSlope(ph) {
      var Ls = g.Ls, Ax = g.Ax, Ay = g.Ay, b = g.b, cs = Math.cos(TH), sn = Math.sin(TH);
      var Bx = Ax + Ls * cs, By = Ay - Ls * sn;
      /* 斜面（三角の台）と床 */
      ctx.save(); ctx.fillStyle = 'rgba(159,208,255,.07)'; ctx.beginPath(); ctx.moveTo(Ax, Ay); ctx.lineTo(Bx, By); ctx.lineTo(Bx, Ay); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.dim; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(Ax - 10, Ay); ctx.lineTo(Bx + 6, Ay); ctx.moveTo(Ax, Ay); ctx.lineTo(Bx, By); ctx.lineTo(Bx, Ay); ctx.stroke();
      ctx.strokeStyle = C.faint; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(Ax, Ay, 30, -TH, 0); ctx.stroke(); ctx.restore();
      mtext('θ', '', Ax + 36, Ay - 8, C.dim, 13, 'left');
      /* 位置：のぼって止まり、もどる（加速度は一定） */
      var s0 = Ls * 0.12, smax = Ls * (g.vert ? 0.56 : 0.66) - b, a = 8 * smax / (MOVE * MOVE), v0 = a * MOVE / 2;
      var s = s0 + v0 * ph.u - 0.5 * a * ph.u * ph.u;
      var nx = -sn, ny = -cs;                           /* 斜面から外向きの法線 */
      var Px = Ax + s * cs, Py = Ay - s * sn, Cx = Px + nx * b / 2, Cy = Py + ny * b / 2;
      /* いちばん高い点の目印（1 回目の終わりから） */
      if (ph.p === 2 || ph.u > MOVE / 2) {
        var sTop = s0 + smax, Tx = Ax + sTop * cs, Ty = Ay - sTop * sn;
        ctx.save(); ctx.strokeStyle = 'rgba(159,208,255,.35)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
        ctx.translate(Tx + nx * b / 2, Ty + ny * b / 2); ctx.rotate(-TH); ctx.strokeRect(-b / 2, -b / 2, b, b); ctx.restore();
      }
      /* 物体 */
      ctx.save(); ctx.translate(Cx, Cy); ctx.rotate(-TH);
      var gr = ctx.createLinearGradient(0, -b / 2, 0, b / 2); gr.addColorStop(0, C.acc2); gr.addColorStop(1, C.rim);
      ctx.fillStyle = gr; ctx.globalAlpha = ph.fa > 0 ? 1 - 0.45 * ph.fa : 1; ctx.fillRect(-b / 2, -b / 2, b, b);
      ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.strokeRect(-b / 2, -b / 2, b, b); ctx.restore();
      /* 力（重力＝中心から、垂直抗力＝接するところから）。分解した力は描かない（2026-12-13 千葉さん） */
      if (ph.fa > 0) {
        ctx.save(); ctx.globalAlpha = ph.fa;
        var F = g.Fg, Fc = F * cs;
        arrow(Cx, Cy, Cx, Cy + F, C.force, false, 2.8);                          /* mg */
        arrow(Px, Py, Px + nx * Fc, Py + ny * Fc, C.force, false, 2.8);          /* N */
        var fs = Math.max(11, 13 * g.sc);
        mtext('mg', '', Cx + 6, Cy + F + 2, C.force, fs + 1, 'left');
        mtext('N', '', Px + nx * Fc - 4, Py + ny * Fc - 7, C.force, fs + 1, 'right');
        ctx.restore();
      }
      text('斜面をすべり上がる物体', g.L.x + g.L.w / 2, g.L.y + g.L.h - 11, C.dim, 11);
    }
    function drawProj(ph) {
      var x0 = g.x0, yb = g.ybR, R = g.R, h = g.hmax, rb = g.rb, Rg = g.Rg;
      ctx.save(); ctx.strokeStyle = C.dim; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(Rg.x + g.pad * 0.6, yb); ctx.lineTo(Rg.x + Rg.w - g.pad * 0.6, yb); ctx.stroke(); ctx.restore();
      function pos(u) { var f = u / MOVE; return { x: x0 + R * f, y: yb - 4 * h * f * (1 - f) }; }
      /* 軌跡と、一定の時間ごとの位置（ストロボ） */
      ctx.save(); ctx.strokeStyle = 'rgba(79,168,255,.55)'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (var i = 0; i <= 80; i++) { var q = pos(ph.u * i / 80); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
      ctx.stroke(); ctx.restore();
      var dt = MOVE / 10;
      for (var k = 0; k * dt <= ph.u - dt * 0.5; k++) { var gq = pos(k * dt); ball(gq.x, gq.y, rb * 0.62, 0.35); }
      var p = pos(ph.u);
      ball(p.x, p.y, rb, ph.fa > 0 ? 1 - 0.35 * ph.fa : 1);
      if (ph.fa > 0) {
        ctx.save(); ctx.globalAlpha = ph.fa;
        var F = g.Fg * 0.8, fs = Math.max(11, 13 * g.sc);
        arrow(p.x, p.y, p.x, p.y + F, C.force, false, 2.8);
        mtext('mg', '', p.x + 7, p.y + F - 2, C.force, fs + 1, 'left');
        ctx.restore();
      }
      text('斜めに投げた物体（斜方投射）', Rg.x + Rg.w / 2, Rg.y + Rg.h - 11, C.dim, 11);
    }
    function draw(tt) {
      if (!g) return;
      ctx.clearRect(0, 0, W, H);
      var ph = phase(tt);
      /* まん中の仕切り */
      ctx.save(); ctx.strokeStyle = 'rgba(160,200,255,.12)'; ctx.setLineDash([4, 6]); ctx.beginPath(); if (g.vert) { ctx.moveTo(12, H / 2); ctx.lineTo(W - 12, H / 2); } else { ctx.moveTo(W / 2, 12); ctx.lineTo(W / 2, H - 26); } ctx.stroke(); ctx.restore();
      drawSlope(ph); drawProj(ph);
    }
    function pageBusy() {
      try { return (st.shown || []).some(function (id) { return st.sims[id] && st.sims[id].playing; }); } catch (e) { return false; }
    }
    function frame(ts) {
      if (!run) return;
      if (pageBusy()) { stop(); return; }              /* ページの図の再生中は止める（同時に動くのは 1 つだけ） */
      var dtm = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts;
      t += dtm * rate; draw(t);
      raf = requestAnimationFrame(frame);
    }
    function start() { if (run || RM || paused || pageBusy()) return; run = true; last = 0; raf = requestAnimationFrame(frame); }
    function stop() { run = false; cancelAnimationFrame(raf); }
    setup(); t = T3 + MOVE * 0.3; draw(t);             /* 動かないとき（動きを減らす設定など）は、力を出した場面を見せる */
    if (!RM) t = 0;
    window.__hero = { frame: function (tt) { stop(); t = tt; draw(tt); }, start: start, stop: stop, cycle: CYC };
    var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { setup(); draw(t); }, 120); });
    function onScreen() { var r = cv.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (en) { (en.isIntersecting && !document.hidden) ? start() : stop(); }); }, { threshold: 0.05 }).observe(cv);
    } else start();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (onScreen()) start(); });
    var ctl = document.querySelector('#hero .stagectl');
    if (ctl) {
      var pp = ctl.querySelector('.pp'), sl = ctl.querySelector('.slow');
      if (sl) { if (RM) sl.hidden = true;
        sl.addEventListener('click', function () { rate = (rate === 1 ? 0.35 : 1); sl.setAttribute('aria-pressed', rate < 1 ? 'true' : 'false'); if (!paused) start(); }); }
      if (pp) { if (RM) pp.hidden = true;
        pp.addEventListener('click', function () { paused = !paused; pp.classList.toggle('paused', paused); pp.setAttribute('aria-label', paused ? '再生' : '一時停止');
          if (paused) { stop(); draw(t); } else start(); }); }
    }
    /* ページの図の ▶ スタートを押したら止める */
    document.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('#bPlay')) stop(); }, true);
  }

  /* スライドバーの塗り：値が変わったら --p を書きかえる（プログラムから値を入れたときも、軽い見回りで拾う） */
  function syncRange(el) {
    var mn = parseFloat(el.min) || 0, mx = parseFloat(el.max), v = parseFloat(el.value);
    var p = (isFinite(mx) && mx > mn) ? (v - mn) / (mx - mn) * 100 : 0, s = p.toFixed(1) + '%';
    if (el._p !== s) { el._p = s; el.style.setProperty('--p', s); }
  }
  function initRanges() {
    document.addEventListener('input', function (ev) { if (ev.target && ev.target.type === 'range') syncRange(ev.target); }, true);
    var sweep = function () {
      if (document.hidden) return;
      Array.prototype.forEach.call(document.querySelectorAll('#secstack input[type=range]'), syncRange);
      /* 光っている ▶ スタートが画面の外にあるときは、光の輪のアニメを止める（見えないのに CPU を使っていた） */
      Array.prototype.forEach.call(document.querySelectorAll('#secstack #bPlay.sg-glow'), function (b) {
        var r = b.getBoundingClientRect(), off = r.bottom < 0 || r.top > innerHeight;
        if (b.classList.contains('offv') !== off) b.classList.toggle('offv', off);
      });
    };
    sweep(); setInterval(sweep, 150);
  }

  /* タブ列の下の読み進みの線 */
  function initProgress() {
    var nav = document.getElementById('tabs'); if (!nav) return;
    var pend = false;
    var upd = function () { pend = false; var h = document.documentElement, max = h.scrollHeight - innerHeight;
      nav.style.setProperty('--prog', max > 0 ? Math.min(1, Math.max(0, scrollY / max)).toFixed(4) : 0); };
    window.addEventListener('scroll', function () { if (!pend) { pend = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener('resize', upd); upd();
  }

  /* ヒーローの 3 つの要点：#1 のような章なら章の頭へ、#1-5 のような節ならその節へ */
  function initIdeas() {
    Array.prototype.forEach.call(document.querySelectorAll('#hero .ideas a'), function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault(); var h = a.getAttribute('href');
        if (/^#\d$/.test(h)) { gotoMode(+h.slice(1)); window.scrollTo({ top: contentTop(), behavior: 'auto' }); return; }
        var q = parseHash(h); if (q.id) gotoSim(q.id);
      });
    });
  }

  /* タブ列：ヒーローを過ぎたら .stuck */
  function initStuck() {
    var hero = document.getElementById('hero'), nav = document.getElementById('tabs');
    if (!hero || !nav || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) { es.forEach(function (en) { nav.classList.toggle('stuck', !en.isIntersecting); hero.classList.toggle('off', !en.isIntersecting); }); }, { threshold: 0 }).observe(hero);
  }

  /* フッター：題名と章の目次 */
  function initFooter() {
    var f = document.querySelector('#wrap footer'); if (!f) return;
    document.body.insertBefore(f, document.getElementById('wrap').nextSibling);
    var items = MODES.map(function (M) { return '<li><a href="#' + M.n + '" data-mode="' + M.n + '"><b>' + CIRC[M.n - 1] + '</b>' + M.name + '</a></li>'; }).join('');
    f.innerHTML = '<div class="ft-in"><p class="ft-mark">Motion in One and Two Dimensions<span>一次元運動と平面運動 〜グラフで見る等加速度運動〜</span></p>' +
      '<ul class="ft-nav">' + items + '</ul>' +
      '<div class="ft-base"><span><a class="ft-home" href="' + HOME_URL + '">⌂ 楽楽（らくらく）高校物理 トップページ</a>　／　高校物理 ・ 力学</span><span class="ft-r"><button type="button" class="ft-pages">ほかのページ一覧</button><a href="#top" class="ft-top">▲ ページの一番上へ</a></span></div></div>';
    Array.prototype.forEach.call(f.querySelectorAll('a[data-mode]'), function (a) {
      a.addEventListener('click', function (ev) { ev.preventDefault(); gotoMode(+a.getAttribute('data-mode')); window.scrollTo({ top: contentTop(), behavior: 'auto' }); });
    });
    var fp = f.querySelector('.ft-pages'); if (fp) fp.addEventListener('click', function () { if (window.SITENAV) window.SITENAV.open(); });
    var tp = f.querySelector('.ft-top'); if (tp) tp.addEventListener('click', function (ev) { ev.preventDefault(); window.scrollTo({ top: 0, behavior: 'auto' }); });
  }

  /* §3.7 01b：押すと図が動くボタン（▶ スタート・↺ リセット）は、押した瞬間に少し浮く */
  function initLift() {
    var SEL = '#bPlay, #bReset';
    document.addEventListener('pointerdown', function (ev) {
      var b = ev.target.closest && ev.target.closest(SEL); if (!b || b.disabled) return;
      b.classList.remove('lift'); void b.offsetWidth; b.classList.add('lift');
      clearTimeout(b._lt); b._lt = setTimeout(function () { b.classList.remove('lift'); }, 450);
    }, true);
  }
  /* §3.7 07：押せないボタンを押したら、図の上のはしに理由を短く出す */
  function toast(sec, html) {
    var cv = sec.querySelector('#mainCv'); if (!cv) return;
    var host = cv.parentElement, el = host.querySelector(':scope > .toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); host.appendChild(el); if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; }
    el.innerHTML = html; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(el._tm); el._tm = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }
  window.secToast = toast;
  function initToast() {
    document.addEventListener('pointerdown', function (ev) {
      var b = ev.target && ev.target.closest && ev.target.closest('button');
      if (!b || !b.disabled) return; var sec = b.closest('.simsec'); if (!sec) return;
      toast(sec, b.getAttribute('data-why') || 'このボタンは、いまは使えません。');
    }, true);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initFooter(); initStage(); initRanges(); initProgress(); initIdeas(); initStuck(); initLift(); initToast();
  });
})();
