/* ===== 85_design.js ===== */
/* =========================================================================
   デザイン試作の動き（2026-10）
   ・ヒーローのステージ：等速円運動・鉛直ばね振り子・右へ流れるストロボを並べて、単振動は等速円運動の影であることを見せる。
   ・スライドバーの塗り（--p）、タブ列の下の進み具合（--prog）。
   ・画面に見えていないとき・動きを減らす設定のときは動かさない（重くしない：第 21 回の教訓）。
   ========================================================================= */
(function(){
  "use strict";
  const RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MATH = '"KaTeX_Math","KaTeX_Main",serif',
        JP = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic",YuGothic,"Noto Sans JP",Meiryo,sans-serif';

  /* ===== ヒーロー：波の式・干渉・屈折・ホイヘンスの原理の 4 枚（反射は 2026-12-27 千葉さんの指示で消した） =====
     動くのは同時に 1 枚だけ（HOLD 秒ごとに順番に入れかわる）。絵を押すとその章へ。
     どれも 30_physics.js の式から描く。長さ・時間は絵のための単位（λ＝LM(W) px：せまい絵では短くする。T＝1.6 s） */
  function initStage(){
    const cards = [...document.querySelectorAll("#hero .h5c")]; if(!cards.length) return;
    const cap = document.querySelector("#hero .stagecap .sct");
    const HOLD = 4.8, T = 1.6, LM = (W)=>clamp(W/7, 15, 28), BLUE = "#4fa8ff", PALE = "#9fd0ff", INK = "#f3f6fa";
    const cvs = cards.map(c=>c.querySelector("canvas")), tm = cards.map((_, i)=>[2.35, 0.9, 0.7, 2.1][i]);
    let act = 0, held = 0, run = false, raf = 0, last = 0, paused = false, rate = 1, size = [];
    function setup(){ const dpr = Math.min(2, window.devicePixelRatio||1);
      size = cvs.map(cv=>{ const r = cv.getBoundingClientRect(), W = Math.max(60, Math.round(r.width)), H = Math.max(60, Math.round(r.height));
        cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr); const x = cv.getContext("2d"); x.setTransform(dpr,0,0,dpr,0,0); return {x, W, H}; }); }
    const line = (x, p, col, w)=>{ x.strokeStyle = col; x.lineWidth = w; x.beginPath(); p.forEach((q,i)=> i? x.lineTo(q[0],q[1]) : x.moveTo(q[0],q[1])); x.stroke(); };
    const dot = (x, X, Y, r, col)=>{ x.fillStyle = col; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
    const ray = (x, a, b)=>{ line(x, [a, b], INK, 2); const t = Math.atan2(b[1]-a[1], b[0]-a[0]); x.fillStyle = INK; x.beginPath(); x.moveTo(b[0]+3*Math.cos(t), b[1]+3*Math.sin(t)); [2.6,-2.6].forEach(e=>x.lineTo(b[0]+9*Math.cos(t+e), b[1]+9*Math.sin(t+e))); x.fill(); };
    const D = [
      /* 波の式：左はしの波源の単振動が、右へ遅れて伝わる */
      (x, W, H, t)=>{ const cy = H/2, A = Math.min(46, H*0.27), lam = Math.max(70, W*0.42), x0 = 14, y = (u)=>WV.y(A, T, lam, u, t);
        line(x, [[0,cy],[W,cy]], "rgba(243,246,250,.2)", 1); const p = []; for(let u=0; u<=W-x0; u+=2) p.push([x0+u, cy - y(u)]); line(x, p, BLUE, 2.6);
        for(let u=0; u<=W-x0; u+=lam/8) dot(x, x0+u, cy - y(u), 3, PALE); dot(x, x0, cy - y(0), 6.5, INK); },
      /* 干渉 */
      (x, W, H, t)=>{ const LAM = LM(W), cx = W/2, cy = H*0.5, d = 3*LAM; waterField(x, 0, 0, W, H, (i,j)=>WATER.two(d, LAM, T, i-cx, j-cy, t), {dark:true, amp:2}); const u = Math.sin(TAU*t/T); srcTop(x, cx-d/2, cy, u, LAM/28); srcTop(x, cx+d/2, cy, u, LAM/28); },
      /* 屈折：入射角 45°、v₁/v₂ = √2 → 屈折角 30° */
      (x, W, H, t)=>{ const LAM = LM(W), by = Math.round(H*0.46), n = Math.SQRT2, i0 = Math.PI/4; waterField(x, 0, 0, W, H, (i,j)=>WATER.refr(LAM*1.15, T, i0, n, i-W/2, j-by, t), {dark:true});
        x.fillStyle = "rgba(4,14,34,.28)"; x.fillRect(0, by, W, H-by); line(x, [[0,by],[W,by]], INK, 1.5); const L = Math.min(by-8, W/2-8), M = H-by-12; ray(x, [W/2-L, by-L], [W/2, by]); ray(x, [W/2, by], [W/2+M*Math.tan(Math.PI/6), by+M]); },
      /* ホイヘンスの原理：波面の各点から出る素元波と、それに共通に接する次の波面 */
      (x, W, H, t)=>{ const u = (t % (T*2))/(T*2), x0 = W*0.24, r = u*W*0.52; x.strokeStyle = "rgba(159,208,255,.5)"; x.lineWidth = 1.1;
        line(x, [[x0,0],[x0,H]], BLUE, 2); for(let j=H/2-9*18; j<=H/2+9*18; j+=18){ x.strokeStyle = "rgba(159,208,255,.5)"; x.lineWidth = 1.1; x.beginPath(); x.arc(x0, j, r, -Math.PI/2, Math.PI/2); x.stroke(); dot(x, x0, j, 3, BLUE); }
        line(x, [[x0+r,0],[x0+r,H]], INK, 2.8); }
    ];
    function one(k){ const s = size[k]; if(!s) return; s.x.save(); s.x.fillStyle = "#101a2b"; s.x.fillRect(0,0,s.W,s.H); D[k](s.x, s.W, s.H, tm[k]); s.x.restore(); }
    function mark(){ cards.forEach((c,i)=>c.classList.toggle("on", i===act)); if(cap){ const h = "<b>"+HERO5[act].name+"</b>："+mathify(HERO5[act].cap); if(cap._h !== h){ cap._h = h; cap.innerHTML = h; } } }
    function frame(ts){ if(!run) return; const dt = last? Math.min(0.05,(ts-last)/1000) : 0; last = ts;
      tm[act] += dt*rate; held += dt; one(act); if(held > HOLD){ held = 0; act = (act+1)%cards.length; mark(); }
      raf = requestAnimationFrame(frame); }
    function start(){ if(run || RM || paused) return; run = true; last = 0; raf = requestAnimationFrame(frame); }
    function stop(){ run = false; cancelAnimationFrame(raf); }
    const all = ()=>cards.forEach((_,i)=>one(i));
    setup(); all(); mark();
    window.__hero = { frame:(t, k)=>{ stop(); if(k !== undefined) act = k; mark(); tm[act] = t; one(act); }, start, stop, act:()=>act, running:()=>run };
    cards.forEach((c,i)=>{ c.addEventListener("click", (ev)=>{ ev.preventDefault(); const id = HERO5[i].to; activateMode(id); history.replaceState(null, "", "#"+id); window.scrollTo({top:contentTop(), behavior:"auto"}); });
      c.addEventListener("pointerenter", (ev)=>{ if(ev.pointerType === "mouse" && act !== i){ act = i; held = 0; mark(); } }); });
    let rz = 0; window.addEventListener("resize", ()=>{ clearTimeout(rz); rz = setTimeout(()=>{ setup(); all(); }, 120); });
    const stage = document.querySelector("#hero .h5");
    if("IntersectionObserver" in window){
      new IntersectionObserver((es)=>{ es.forEach(en=>{ (en.isIntersecting && !document.hidden)? start() : stop(); }); }, {threshold:0.05}).observe(stage);
    } else start();
    document.addEventListener("visibilitychange", ()=>{ if(document.hidden) stop(); else { const r=stage.getBoundingClientRect(); if(r.bottom>0 && r.top<innerHeight) start(); } });
    const ctl = document.querySelector("#hero .stagectl");
    if(ctl){
      const pp = ctl.querySelector(".pp"), sl = ctl.querySelector(".slow");
      if(sl){ if(RM) sl.hidden = true;
        sl.addEventListener("click", ()=>{ rate = (rate===1? 0.3 : 1); sl.setAttribute("aria-pressed", rate<1? "true" : "false"); }); }
      if(pp){ if(RM){ pp.hidden = true; }
        pp.addEventListener("click", ()=>{ paused = !paused; pp.classList.toggle("paused", paused); pp.setAttribute("aria-label", paused? "再生" : "一時停止"); if(paused) stop(); else start(); }); }
    }
    /* 図の再生を始めたら止める（同時に動くのは 1 つだけ） */
    document.addEventListener("click", (ev)=>{ if(ev.target.closest && ev.target.closest("button.b.play")) stop(); }, true);
  }

  /* スライドバーの塗り：値が変わったら --p を書きかえる（プログラムから値を入れたときも、軽い見回りで拾う） */
  function syncRange(el){ const mn = parseFloat(el.min)||0, mx = parseFloat(el.max), v = parseFloat(el.value);
    const p = (isFinite(mx) && mx>mn)? (v-mn)/(mx-mn)*100 : 0; const s = p.toFixed(1)+"%";
    if(el._p !== s){ el._p = s; el.style.setProperty("--p", s); } }
  function initRanges(){
    document.addEventListener("input", (ev)=>{ if(ev.target && ev.target.type === "range") syncRange(ev.target); }, true);
    const sweep = ()=>{ if(document.hidden) return; document.querySelectorAll(".mode.on input[type=range], .modebar input[type=range]").forEach(syncRange); alignTicks(); };
    sweep(); setInterval(sweep, 120);
  }

  /* スライドバーの下の目盛りの文字（e=0・e=0.5・e=1）を、つまみの位置にきっちり合わせる（第 29 回）
     文字の列を「左右の余白」で合わせていたので、ラベルやボタンの幅が変わるとずれていた。
     スライドバーの実際の位置と幅を測り、つまみの中心が来る位置に 1 つずつ置く（等間隔の目盛りとして） */
  function alignTicks(){
    document.querySelectorAll(".mode.on .vrow.ticks, .modebar .vrow.ticks").forEach(tr=>{
      let row = tr.previousElementSibling; while(row && !row.querySelector("input[type=range]")) row = row.previousElementSibling;
      const inp = row && row.querySelector("input[type=range]"); if(!inp) return;
      const ri = inp.getBoundingClientRect(); if(ri.width < 10) return;
      tr.classList.add("tk-on");
      const rt = tr.getBoundingClientRect(), TH = 9, sp = tr.children, n = sp.length;
      const key = Math.round(ri.left - rt.left)+":"+Math.round(ri.width); if(tr._tk === key) return; tr._tk = key;
      for(let i=0; i<n; i++){ const f = n>1? i/(n-1) : 0.5; sp[i].style.left = (ri.left - rt.left + TH + f*(ri.width - 2*TH)).toFixed(1)+"px"; }
    });
  }
  window.addEventListener("resize", ()=>{ document.querySelectorAll(".vrow.ticks").forEach(t=>{ t._tk = null; }); alignTicks(); });

  /* タブ列の下の進み具合 */
  function initProgress(){
    const nav = document.getElementById("tabs"); if(!nav) return;
    let pend = false;
    const upd = ()=>{ pend = false; const h = document.documentElement, max = h.scrollHeight - innerHeight;
      nav.style.setProperty("--prog", max>0? Math.min(1, Math.max(0, scrollY/max)).toFixed(4) : 0); };
    window.addEventListener("scroll", ()=>{ if(!pend){ pend = true; requestAnimationFrame(upd); } }, {passive:true});
    window.addEventListener("resize", upd); upd();
  }

  /* ヒーローの 3 つの要点：その章を開いて、本文の頭までスクロール */
  function initIdeas(){
    document.querySelectorAll("#hero .ideas a").forEach(a=>{
      a.addEventListener("click", (ev)=>{ ev.preventDefault(); const id = a.getAttribute("href").slice(1);
        /* 「#3-2」のような節のアドレスなら、その章を開いて節までスクロール（2026-10-18：ヒーローの式③ → ③-2 が動かなかった） */
        const q = (typeof parseHash === "function") ? parseHash("#"+id) : {};
        if(q.mode && q.sec){ activateMode(q.mode.id); history.replaceState(null, "", "#"+id); scrollToSec(q.sec); return; }
        if(q.mode) activateMode(q.mode.id); else if(typeof activateMode === "function") activateMode(id);   /* まだ節のない章（準備中）は、章だけ開く */
        history.replaceState(null, "", "#"+id);
        window.scrollTo({top: (typeof contentTop === "function"? contentTop() : 0), behavior:"auto"}); });
    });
  }

  /* 「■ 見出し」の ■ を、色のついた小さな四角にする（文字の■は環境で形がばらつく） */
  function decorate(root){
    if(!root) return;
    root.querySelectorAll(".gtitle span, .stagetitle, .ttl, .mt").forEach(el=>{
      if(el.dataset.sq) return; const n = el.firstChild;
      if(n && n.nodeType === 3 && /^\s*■\s*/.test(n.nodeValue)){ n.nodeValue = n.nodeValue.replace(/^\s*■\s*/, ""); const i = document.createElement("i"); i.className = "sq"; i.setAttribute("aria-hidden","true"); el.insertBefore(i, n); }
      el.dataset.sq = "1";
    });
  }
  function initDecorate(){
    if(typeof activateMode !== "function") return;
    const orig = activateMode;
    const showTab = ()=>{ const row = document.querySelector("#tabs .tabs-in"), on = row && row.querySelector(".tab.on"); if(!on || row.scrollWidth <= row.clientWidth) return;
      const l = on.offsetLeft - 24, r = on.offsetLeft + on.offsetWidth + 24;
      if(l < row.scrollLeft) row.scrollLeft = l; else if(r > row.scrollLeft + row.clientWidth) row.scrollLeft = r - row.clientWidth; };   // スマホ：選んだタブが見えるように横に送る
    const cur = ()=>document.querySelectorAll("#tabs .tab").forEach(b=>{ if(b.classList.contains("on")) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
    activateMode = function(id){ const r = orig.apply(this, arguments); decorate(document.getElementById(id)); showTab(); cur(); return r; };   // 章を開いたあと（シムは初めて開いたときに作られる）
    showTab(); cur();
    document.querySelectorAll(".mode.on").forEach(decorate);
  }
  /* タブ列：ヒーローを過ぎたら .stuck */
  function initStuck(){
    const hero = document.getElementById("hero"), nav = document.getElementById("tabs"); if(!hero || !nav || !("IntersectionObserver" in window)) return;
    new IntersectionObserver((es)=>{ es.forEach(en=>nav.classList.toggle("stuck", !en.isIntersecting)); }, {threshold:0}).observe(hero);
    const nb = nav.querySelector(".navbrand"); if(nb) nb.addEventListener("click", (ev)=>{ ev.preventDefault(); window.scrollTo({top:0, behavior:"auto"}); });
  }
  /* フッター：題名と章の目次 */
  function initFooter(){
    const f = document.querySelector("#wrap footer") || document.querySelector("body > footer"); if(!f) return;
    document.body.appendChild(f);
    const C = "①②③④⑤⑥⑦⑧⑨";
    const items = (typeof MODES !== "undefined"? MODES : []).map((m,i)=>'<li><a href="#'+m.id+'" data-mode="'+m.id+'"><b>'+C[i]+'</b>'+m.name+'</a></li>').join("");
    f.innerHTML = '<div class="ft-in"><p class="ft-mark">Fundamental Properties of Waves<span>波動の基本性質 〜一直線の波から、平面に広がる波へ〜</span></p>'+
      '<ul class="ft-nav">'+items+'</ul>'+
      '<div class="ft-base"><span><a class="ft-home" href="'+SITE_HOME+'">⌂ 楽楽（らくらく）高校物理 トップページ</a>　／　高校物理 ・ 波動</span><span class="ft-r"><button type="button" class="ft-pages">ほかのページ一覧</button><a href="#top" class="ft-top">▲ ページの一番上へ</a></span></div></div>';
    f.querySelectorAll("a[data-mode]").forEach(a=>a.addEventListener("click", (ev)=>{ ev.preventDefault(); const id = a.dataset.mode;
      activateMode(id); history.replaceState(null, "", "#"+id); window.scrollTo({top:(typeof contentTop==="function"? contentTop() : 0), behavior:"auto"}); }));
    const fp = f.querySelector(".ft-pages"); if(fp) fp.addEventListener("click", ()=>{ if(window.SITENAV) window.SITENAV.open(); });
    const tp = f.querySelector(".ft-top"); if(tp) tp.addEventListener("click", (ev)=>{ ev.preventDefault(); window.scrollTo({top:0, behavior:"auto"}); });
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    initFooter(); initDecorate(); initStage(); initRanges(); initProgress(); initIdeas(); initStuck();
  });
})();



