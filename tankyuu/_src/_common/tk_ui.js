/* =========================================================================
   探究ページ共通：図（canvas）の準備・章のタブ・トースト（2026-12-20）
   ========================================================================= */
(function (TK) {
  'use strict';
  /* 図を、画面に出ている大きさ × 画面の細かさで描く（横長の枠に押しこんで字がつぶれないように） */
  TK.canvas = function (cv, cssH) {
    var box = cv.parentElement;
    if (cssH) box.style.height = cssH + 'px';
    var w = Math.max(160, Math.round(box.clientWidth || 600)), h = Math.max(120, Math.round(box.clientHeight || 360));
    var dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  };
  TK.FONT = '"Hiragino Sans","Yu Gothic",Meiryo,"Noto Sans JP",sans-serif';
  TK.font = function (px, bold) { return (bold ? '700 ' : '') + px + 'px ' + TK.FONT; };
  TK.toast = function (msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  };
  TK.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- 章のタブ（#章-節 のアドレス。アドレス欄はいつも正式な形） ---------- */
  TK.chapters = function (opt) {
    var tabs = [].slice.call(document.querySelectorAll('.tabs a[data-chap]'));
    var chaps = [].slice.call(document.querySelectorAll('.chap'));
    var bar = document.querySelector('.tabbar');
    function barH() { return bar ? bar.getBoundingClientRect().height : 0; }
    function show(ch, secId, scroll) {
      chaps.forEach(function (c) { c.classList.toggle('on', c.dataset.chap === ch); });
      tabs.forEach(function (a) { var on = a.dataset.chap === ch; a.classList.toggle('on', on); a.setAttribute('aria-current', on ? 'page' : 'false');
        if (on && a.scrollIntoView) { var p = a.parentElement; p.scrollLeft = Math.max(0, a.offsetLeft - p.clientWidth / 2 + a.clientWidth / 2); } });
      if (opt && opt.onShow) opt.onShow(ch);
      if (TK.splitUpdate) TK.splitUpdate();
      if (scroll) {
        var target = document.getElementById(secId) || document.querySelector('.chap.on');
        var head = target && target.querySelector ? (target.querySelector('.sec-head') || target) : target;
        var go = function () { if (!head) return; var y = head.getBoundingClientRect().top + window.pageYOffset - barH() - 24;
          window.scrollTo({ top: Math.max(0, y), behavior: 'auto' }); };
        go(); requestAnimationFrame(go); setTimeout(go, 250);
      }
    }
    function fromHash(scroll) {
      var h = decodeURIComponent((location.hash || '').replace(/^#/, ''));
      var m = /^(\d+)(?:-(\d+))?$/.exec(h);
      var ch = chaps.length ? chaps[0].dataset.chap : '1', sec = null;
      if (m && chaps.some(function (c) { return c.dataset.chap === m[1]; })) {
        ch = m[1]; sec = 's' + m[1] + '-' + (m[2] || '1');
        if (!document.getElementById(sec)) sec = null;
        if (!m[2] && history.replaceState) history.replaceState(null, '', '#' + m[1] + '-1');
      } else if (h && opt && opt.alias && opt.alias[h]) { var a = opt.alias[h].split('-'); ch = a[0]; sec = 's' + opt.alias[h]; if (history.replaceState) history.replaceState(null, '', '#' + opt.alias[h]); }
      show(ch, sec, scroll && !!(m || (opt && opt.alias && opt.alias[h])));
    }
    tabs.forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); var ch = a.dataset.chap;
        if (history.replaceState) history.replaceState(null, '', '#' + ch + '-1'); show(ch, 's' + ch + '-1', true); });
    });
    document.addEventListener('click', function (e) {     /* 本文の中の #章-節 へのリンク */
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || a.closest('.tabs')) return;
      var m = /^#(\d+)-(\d+)$/.exec(a.getAttribute('href')); if (!m) return;
      e.preventDefault(); if (history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
      show(m[1], 's' + m[1] + '-' + m[2], true);
    });
    window.addEventListener('hashchange', function () { fromHash(true); });
    fromHash(true);
    return { show: show };
  };

  /* ---------- 左右 2 列の仕切りをドラッグして、左右の幅の割合を変える（2026-12-21） ----------
     sel の要素（2 つの子を左右に並べた grid）の間に、つまみ（.splitter）を置く。
     opt.bp：この幅（px）以下の画面では 1 列なので、つまみを出さない。opt.isWide(g)：bp の代わりに 2 列かどうかを決める関数。
     動かしたら window に 'tk-split' を送る（ページはそれで図をかき直す）。ダブルクリックで元の割合に戻す。 */
  var splits = [];
  TK.splitters = function (sel, opt) {
    opt = opt || {};
    [].forEach.call(document.querySelectorAll(sel), function (g) {
      if (g.querySelector(':scope > .splitter')) return;
      var kids = [].filter.call(g.children, function (c) { return !c.classList.contains('splitter'); });
      if (kids.length !== 2) return;
      var h = document.createElement('div'); h.className = 'splitter'; h.tabIndex = 0;
      h.setAttribute('role', 'separator'); h.setAttribute('aria-orientation', 'vertical');
      h.setAttribute('aria-label', '左右の幅を変える（ドラッグ、または ← → キー）');
      h.title = 'ドラッグで左右の幅を変えられます（ダブルクリックで元に戻す）';
      g.classList.add('has-split'); g.appendChild(h);
      var sp = { g: g, h: h, a: kids[0], frac: null, opt: opt };
      function wide() { return opt.isWide ? opt.isWide(g) : window.innerWidth > (opt.bp || 900); }
      function gap() { return parseFloat(getComputedStyle(g).columnGap) || 18; }
      sp.update = function () {
        if (!wide() || !g.offsetWidth) { g.style.gridTemplateColumns = ''; h.hidden = true; return; }
        if (sp.frac != null) g.style.gridTemplateColumns = 'minmax(0,' + sp.frac + 'fr) minmax(0,' + (1 - sp.frac) + 'fr)';
        var gr = g.getBoundingClientRect(), ar = sp.a.getBoundingClientRect();
        if (ar.width >= gr.width - 4) { h.hidden = true; return; }   /* 1 列に並んでいる */
        h.hidden = false; h.style.left = (ar.right - gr.left + gap() / 2 - 7) + 'px';
        h.setAttribute('aria-valuenow', String(Math.round((sp.frac != null ? sp.frac : (ar.width / (gr.width - gap()))) * 100)));
      };
      var raf = 0;
      function setFrac(f) {
        var W = g.getBoundingClientRect().width - gap(), min = Math.min(.45, (opt.min || 220) / Math.max(1, W));
        sp.frac = Math.max(min, Math.min(1 - min, f)); sp.update();
        if (!raf) raf = requestAnimationFrame(function () { raf = 0; window.dispatchEvent(new CustomEvent('tk-split')); });
      }
      h.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return; e.preventDefault(); h.setPointerCapture(e.pointerId); h.classList.add('drag'); document.body.classList.add('splitting');
        function mv(ev) { var r = g.getBoundingClientRect(); setFrac((ev.clientX - r.left - gap() / 2) / (r.width - gap())); }
        function up() { h.classList.remove('drag'); document.body.classList.remove('splitting'); h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); }
        h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
      });
      h.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault();
        var gr = g.getBoundingClientRect(), cur = sp.frac != null ? sp.frac : sp.a.getBoundingClientRect().width / (gr.width - gap());
        setFrac(cur + (e.key === 'ArrowRight' ? .03 : -.03));
      });
      h.addEventListener('dblclick', function () { sp.frac = null; g.style.gridTemplateColumns = ''; sp.update(); window.dispatchEvent(new CustomEvent('tk-split')); });
      splits.push(sp); sp.update();
    });
    if (!TK._splitBound) { TK._splitBound = true; window.addEventListener('resize', function () { TK.splitUpdate(); }); }
  };
  TK.splitUpdate = function () { splits.forEach(function (sp) { sp.update(); }); };

  /* ---------- 節の番号を、見出しが見えなくなってもタブの帯の下の左上に残す ---------- */
  TK.secpin = function () {
    var pin = document.createElement('div'); pin.className = 'secpin'; pin.setAttribute('aria-hidden', 'true'); document.body.appendChild(pin);
    var bar = document.querySelector('.tabbar');
    function upd() {
      if (window.innerWidth < 768) { pin.hidden = true; return; }
      var bh = bar ? bar.getBoundingClientRect().bottom : 0, cur = null;
      [].slice.call(document.querySelectorAll('.chap.on .sec')).forEach(function (s) {
        var r = s.getBoundingClientRect(); if (r.top < bh + 4 && r.bottom > bh + 60) cur = s; });
      if (!cur) { pin.hidden = true; return; }
      var head = cur.querySelector('.sec-head'), hr = head.getBoundingClientRect();
      if (hr.bottom > bh) { pin.hidden = true; return; }
      var num = cur.querySelector('.secnum'), r = cur.getBoundingClientRect();
      pin.textContent = num ? num.textContent : '';
      pin.hidden = false;
      var room = r.left;                                     /* カードの左の余白 */
      if (room > 76) { pin.className = 'secpin wide'; pin.style.left = Math.max(8, r.left - pin.offsetWidth - 12) + 'px'; }
      else { pin.className = 'secpin narrow'; pin.style.left = Math.max(2, r.left - 6) + 'px'; }
      pin.style.top = (bh + 8) + 'px';
    }
    window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); setTimeout(upd, 300);
    return upd;
  };
})(window.TK || (window.TK = {}));
