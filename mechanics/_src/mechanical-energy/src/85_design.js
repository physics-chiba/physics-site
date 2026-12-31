/* ===== 85_design.js：デザインの動き（basics-of-motion-on-plane.html の 85_design.js をこのページ用に直した・第32回） =====
   ・ヒーローのステージ：左＝なめらかな斜面、右＝摩擦のある斜面。それぞれ K・U・E の棒（案 B）。
   ・スライドバーの塗り（--p）、タブ列の下の読み進みの線（--prog）、要点カード、フッター。
   ・ボタンプレス・浮くボタン・トースト（スキル physics-sim-page §3.7）。
   ・画面に見えていないとき・タブが隠れているとき・ページの図の再生中・動きを減らす設定・一時停止のときは動かさない。 */
(function () {
  'use strict';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var JP = '"Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic",YuGothic,Meiryo,sans-serif';
  var MATH = '"KaTeX_Math","KaTeX_Main",serif';

  /* ===== ヒーローのステージ（★第32回★ 案 B：左右 2 等分）=====
     左＝なめらかな斜面、右＝摩擦のある斜面を、同じ高さ h からすべり下りる物体。それぞれの右に K・U・E の棒。
     左：K が増えた分だけ U が減り、E＝K＋U は一定。右：動摩擦力の負の仕事の分だけ E が減る（減った分は灰色の点線の枠）。
     物理は本物の式：a＝g sinθ（左）、a＝g(sinθ − μ′cosθ)（右）。時間も同じ g で比べる（右のほうが遅く着く）。
     暗い地なので、エネルギーの色は同じ色相の明るい版（K 緑・U 茶・E 青灰）。 */
  function initStage() {
    var cv = document.getElementById('heroCv'); if (!cv) return;
    var ctx = cv.getContext('2d');
    var C = { ink: '#f3f6fa', dim: 'rgba(243,246,250,.69)', faint: 'rgba(243,246,250,.22)', acc: '#4fa8ff', acc2: '#9fd0ff', rim: '#2f7fd6',
      K: '#3ccf86', U: '#c99a62', E: '#b4c3d6', lost: 'rgba(170,182,198,.55)', fric: '#3fd6d0' };
    var W = 0, H = 0, dpr = 1, run = false, raf = 0, last = 0, t = 0, paused = false, rate = 1, g = null;
    var TH = 30 * Math.PI / 180, MU = 0.3;
    var aL = Math.sin(TH), aR = Math.sin(TH) - MU * Math.cos(TH);      /* g を 1 とした加速度 */
    var TR = 3.2, TL = TR * Math.sqrt(aR / aL);                          /* 下まで着く時間（右のほうが長い） */
    var HOLD = 1.5, CYC = TR + HOLD;
    var LOSS = MU * Math.cos(TH) / Math.sin(TH);                         /* 右の、下まで来たときの E の減り（はじめの E を 1） */
    function setup() {
      var r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(280, r.width); H = Math.max(170, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* 広い画面は左右に 2 等分、せまい画面（スマホ）は上下に 2 段 */
      var vert = W < 560, A, B;
      if (vert) { A = { x: 0, y: 0, w: W, h: H / 2 }; B = { x: 0, y: H / 2, w: W, h: H / 2 }; }
      else { A = { x: 0, y: 0, w: W / 2, h: H }; B = { x: W / 2, y: 0, w: W / 2, h: H }; }
      g = { vert: vert, A: A, B: B, sc: Math.min(1, Math.min(A.w / 420, A.h / 250)) };
    }
    function text(s, x, y, col, size, al, bold) {
      ctx.save(); ctx.fillStyle = col; ctx.font = (bold ? '700 ' : '600 ') + size + 'px ' + JP; ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.restore();
    }
    function mtext(s, x, y, col, size, al) {        /* 記号（斜体） */
      ctx.save(); ctx.fillStyle = col; ctx.textBaseline = 'middle'; ctx.textAlign = al || 'center';
      ctx.font = 'italic ' + size + 'px ' + MATH; ctx.fillText(s, x, y); ctx.restore();
    }
    function arrow(x1, y1, x2, y2, col, w) {
      var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); if (L < 2) return;
      var ux = dx / L, uy = dy / L, hl = Math.min(10, L * 0.45), hw = hl * 0.5;
      ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w || 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * hl * 0.9, y2 - uy * hl * 0.9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - ux * hl - uy * hw, y2 - uy * hl + ux * hw); ctx.lineTo(x2 - ux * hl + uy * hw, y2 - uy * hl - ux * hw); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    /* 1 つの区画：斜面＋物体＋ K・U・E の棒。rough＝摩擦あり */
    function panel(R, rough, tt) {
      var sc = g.sc, cs = Math.cos(TH), sn = Math.sin(TH);
      var barW = Math.max(14, 20 * sc), gap = Math.max(5, 7 * sc), barsW = 3 * barW + 2 * gap;
      var padX = Math.max(14, R.w * 0.05), top = R.y + (g.vert ? 30 : 48), bot = R.y + R.h - (g.vert ? 30 : 40);
      var slopeW = R.w - 2 * padX - barsW - Math.max(18, R.w * 0.06);
      var Ls = Math.min(slopeW / cs, (bot - top) / sn);
      var X0 = R.x + padX, Y0 = bot - Ls * sn, X1 = X0 + Ls * cs, Y1 = bot;  /* 斜面の上（X0,Y0）→ 下（X1,Y1） */
      /* 台と床 */
      ctx.save(); ctx.fillStyle = 'rgba(159,208,255,.07)'; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X1, Y1); ctx.lineTo(X0, Y1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.dim; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X0 - 6, Y1); ctx.lineTo(X1 + 16, Y1); ctx.moveTo(X0, Y1); ctx.lineTo(X0, Y0); ctx.lineTo(X1, Y1); ctx.stroke();
      if (rough) {                                   /* あらい面：面にそった短い斜線 */
        ctx.strokeStyle = 'rgba(243,246,250,.45)'; ctx.lineWidth = 1;
        for (var q = 0.04; q < 0.99; q += 0.045) { var hx = X0 + Ls * q * cs, hy = Y0 + Ls * q * sn; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - 5, hy + 6); ctx.stroke(); }
      }
      ctx.restore();
      /* 高さ h の寸法 */
      ctx.save(); ctx.strokeStyle = C.faint; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0 - 10, Y0); ctx.lineTo(X0 - 10, Y1); ctx.stroke(); ctx.restore();
      mtext('h', X0 - 18, (Y0 + Y1) / 2, C.dim, Math.max(11, 13 * sc), 'right');
      /* 運動（u＝下までの割合 0〜1） */
      var Tm = rough ? TR : TL, tau = Math.min(tt, Tm), f = (tau / Tm) * (tau / Tm);
      var b = Math.max(16, 24 * sc), s = f * (Ls - b * 0.9) + b * 0.45;
      var nx = sn, ny = -cs;                           /* 斜面から外向き（右上がわ） */
      var Px = X0 + s * cs, Py = Y0 + s * sn, Cx = Px + nx * b / 2, Cy = Py + ny * b / 2;
      ctx.save(); ctx.translate(Cx, Cy); ctx.rotate(TH);
      var gr = ctx.createLinearGradient(0, -b / 2, 0, b / 2); gr.addColorStop(0, C.acc2); gr.addColorStop(1, C.rim);
      ctx.fillStyle = gr; ctx.fillRect(-b / 2, -b / 2, b, b);
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.strokeRect(-b / 2, -b / 2, b, b); ctx.restore();
      /* 動摩擦力（すべっているあいだだけ。接する面から、運動と逆向き＝斜面にそって上向き） */
      if (rough && tt > 0.02 && tt < Tm) {
        var FL = Math.max(22, 34 * sc);
        arrow(Px, Py, Px - cs * FL, Py - sn * FL, C.fric, 2.6);
        text('動摩擦力', Px - cs * FL + nx * 16, Py - sn * FL + ny * 16, C.fric, Math.max(10, 11.5 * sc), 'center', true);
      }
      /* エネルギー（はじめの E を 1） */
      var x = f, U = 1 - x, E = rough ? 1 - LOSS * x : 1, K = Math.max(0, E - U);
      var bx = R.x + R.w - padX - barsW, by = bot, bh = Math.max(40, (bot - top) * 0.92);
      var vals = [[K, C.K, 'K'], [U, C.U, 'U'], [E, C.E, 'E']];
      vals.forEach(function (v, i) {
        var x0 = bx + i * (barW + gap), hh = v[0] * bh;
        ctx.save(); ctx.fillStyle = 'rgba(243,246,250,.06)'; ctx.fillRect(x0, by - bh, barW, bh);
        ctx.fillStyle = v[1]; ctx.fillRect(x0, by - hh, barW, hh); ctx.restore();
        mtext(v[2], x0 + barW / 2, by + 13, v[1], Math.max(12, 15 * sc), 'center');
        if (i === 2 && rough && v[0] < 0.999) {      /* 失われた分（動摩擦力の仕事） */
          ctx.save(); ctx.strokeStyle = C.lost; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2; ctx.strokeRect(x0 + 0.5, by - bh + 0.5, barW - 1, bh - hh); ctx.restore();
        }
      });
      /* はじめの E の高さの点線 */
      ctx.save(); ctx.strokeStyle = 'rgba(180,195,214,.5)'; ctx.setLineDash([2, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx - 4, by - bh); ctx.lineTo(bx + barsW + 4, by - bh); ctx.stroke(); ctx.restore();
      /* 見出しとひとこと */
      var ts = Math.max(11, 12.5 * sc);
      text(rough ? 'あらい斜面（摩擦あり）' : 'なめらかな斜面（摩擦なし）', R.x + padX, R.y + (g.vert ? 14 : 22), C.ink, ts, 'left', true);
      var msg = rough ? (x > 0.02 ? 'E が減る' : '') : (x > 0.02 ? 'E は一定' : '');
      if (msg) text(msg, bx + barsW / 2, R.y + (g.vert ? 14 : 22), rough ? '#d6dde7' : C.E, Math.max(10, 11.5 * sc), 'center', true);
      if (rough && x > 0.02) text('減った分＝動摩擦力の仕事', bx + barsW, by - bh - 10, '#c3ccd8', Math.max(9.5, 10.5 * sc), 'right');
    }
    function draw(tt) {
      if (!g) return;
      ctx.clearRect(0, 0, W, H);
      var c = ((tt % CYC) + CYC) % CYC;
      ctx.save(); ctx.strokeStyle = 'rgba(160,200,255,.12)'; ctx.setLineDash([4, 6]); ctx.beginPath();
      if (g.vert) { ctx.moveTo(12, H / 2); ctx.lineTo(W - 12, H / 2); } else { ctx.moveTo(W / 2, 12); ctx.lineTo(W / 2, H - 12); }
      ctx.stroke(); ctx.restore();
      panel(g.A, false, c); panel(g.B, true, c);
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
    setup(); t = TR; draw(t);                         /* 動かないとき（動きを減らす設定など）は、下まで来た場面を見せる */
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
      Array.prototype.forEach.call(document.querySelectorAll('#secstack #bPlay.sg-glow, #secstack #bPlay.pulse'), function (b) {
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
    f.innerHTML = '<div class="ft-in"><p class="ft-mark">Mechanical Energy &amp; Work<span>力学的エネルギー 〜非保存力の仕事との関係〜</span></p>' +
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
