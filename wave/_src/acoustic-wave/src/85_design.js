/* ===== 85_design.js ===== */
/* =========================================================================
   デザイン試作の動き（2026-10）
   ・ヒーローのステージ：救急車が観測者の前を通りすぎる（ドップラー効果）。
   ・スライドバーの塗り（--p）、タブ列の下の進み具合（--prog）。
   ・画面に見えていないとき・動きを減らす設定のときは動かさない（重くしない：第 21 回の教訓）。
   ========================================================================= */
(function(){
  "use strict";
  const RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MATH = '"KaTeX_Math","KaTeX_Main",serif',
        JP = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic",YuGothic,"Noto Sans JP",Meiryo,sans-serif';

  /* ===== ヒーロー：救急車が観測者の前を通りすぎる =====
     上：波面（本当に出た所を中心に、音の速さで広がる円）。下：いま観測者に聞こえる音の高さ（DOP.ratio。30_physics.js）。横の位置は救急車と同じ
     救急車の速さは音の速さの 0.3 倍（変化が見えるように、本物より速くした） */
  function initStage(){
    const cv = document.querySelector("#hero .stage > canvas"); if(!cv) return;
    const K = 0.3, T = 0.24, BLUE = "79,168,255", PALE = "#9fd0ff", INK = "#f3f6fa";
    let W = 0, H = 0, x = null, t = 0, run = false, raf = 0, last = 0, paused = false, rate = 1;
    const geo = ()=>{ const lam = clamp(W/24, 19, 42), Vp = lam/T, m = 70; return {lam, Vp, v:K*Vp, xs:-m, xe:W+m, xo:W*0.5, y:H*0.31, dy:Math.min(32, H*0.11), per:(W+2*m)/(K*Vp)}; };
    function setup(){ const dpr = Math.min(2, window.devicePixelRatio||1), r = cv.getBoundingClientRect(); W = Math.max(240, Math.round(r.width)); H = Math.max(150, Math.round(r.height));
      cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr); x = cv.getContext("2d"); x.setTransform(dpr,0,0,dpr,0,0); }
    const txt = (s, X, Y, sz, col, al)=>{ x.font = "700 "+sz+"px "+JP; x.textAlign = al||"center"; x.textBaseline = "middle"; x.fillStyle = col; x.fillText(s, X, Y); };
    function car(X, Y, k){ x.save(); x.translate(X, Y); x.scale(k, k); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(-28,-28,56,23,4); x.fill(); x.fillStyle = "#d1352b"; x.fillRect(-28,-16,56,4); x.fillRect(-7,-34,11,6);
      x.fillStyle = "#7fb6e0"; x.beginPath(); x.roundRect(13,-25,13,8,2); x.fill(); x.fillStyle = "#d1352b"; x.fillRect(-14,-25,3,8); x.fillRect(-16.5,-22.5,8,3); [-16,16].forEach(a=>{ x.fillStyle = "#0b0e13"; x.beginPath(); x.arc(a,-5,6.5,0,7); x.fill(); x.fillStyle = "#9aa1ab"; x.beginPath(); x.arc(a,-5,3,0,7); x.fill(); }); x.restore(); }
    function man(X, Y, k, col){ x.save(); x.translate(X, Y); x.scale(k, k); x.lineCap = "round"; [["#0b0e13",8],[col,3.6]].forEach(q=>{ x.strokeStyle = q[0]; x.lineWidth = q[1]; x.beginPath(); x.arc(0,-40,7.5,0,7); x.moveTo(0,-32); x.lineTo(0,-14); x.lineTo(-8,0); x.moveTo(0,-14); x.lineTo(8,0); x.moveTo(-10,-25); x.lineTo(10,-25); x.stroke(); }); x.restore(); }
    function draw(){ if(!x) return; const g = geo(), tt = t % g.per, xc = g.xs + g.v*tt, sm = W < 560, yb = Math.round(H*0.55), k = sm? 0.8 : 1.15;
      x.clearRect(0,0,W,H);
      /* 波面：図の外を走っていたときに出た音も描く */
      x.save(); x.beginPath(); x.rect(0,0,W,yb); x.clip(); x.lineWidth = 2;
      const n1 = Math.floor(tt/T); for(let n=n1; n>n1-90; n--){ const te = n*T, r = g.Vp*(tt-te); if(r > W*1.2) break; x.strokeStyle = "rgba("+BLUE+","+(0.12+0.78*Math.exp(-r/(W*0.3))).toFixed(3)+")"; x.beginPath(); x.arc(g.xs+g.v*te, g.y, r, 0, 7); x.stroke(); }
      x.restore();
      x.fillStyle = "rgba(222,232,245,.28)"; x.fillRect(0, g.y+10*k, W, 1.5);
      car(xc, g.y+11*k, k); man(g.xo, g.y+g.dy+22*k, k*0.95, PALE); txt("観測者", g.xo + (sm?30:42), g.y+g.dy+8*k, sm?11:13, PALE);
      /* 聞こえる音の高さ */
      const y0 = yb+(H-yb)*0.58, A = (H-yb)*0.27/0.43, x0 = sm? 74 : 104, x1 = W-16, yx = H-(sm?15:17), LT = "rgba(222,232,245,.85)", Y = (q)=>y0 - A*(q-1)*1.0, P = (X)=>DOP.ratio(g.xo-X, g.dy, K);
      x.fillStyle = "rgba(8,11,16,.55)"; x.fillRect(0, yb, W, H-yb); x.fillStyle = "rgba(222,232,245,.16)"; x.fillRect(0, yb, W, 1);
      x.setLineDash([4,5]); x.strokeStyle = "rgba(222,232,245,.35)"; x.lineWidth = 1; x.beginPath(); x.moveTo(x0,y0); x.lineTo(x1,y0); x.stroke(); x.setLineDash([]);
      /* 縦軸（聞こえる音の高さ）と横軸（時間） */
      x.strokeStyle = x.fillStyle = INK; x.lineWidth = 1.8; x.beginPath(); x.moveTo(x0,yx); x.lineTo(x0,yb+12); x.moveTo(x0,yx); x.lineTo(x1,yx); x.stroke(); x.beginPath(); x.moveTo(x0,yb+5); x.lineTo(x0-5,yb+15); x.lineTo(x0+5,yb+15); x.fill(); x.beginPath(); x.moveTo(x1+7,yx); x.lineTo(x1-3,yx-5); x.lineTo(x1-3,yx+5); x.fill();
      [[1/(1-K),"高い"],[1,"もとの高さ"],[1/(1+K),"低い"]].forEach(q=>{ x.fillRect(x0-4, Y(q[0])-0.8, 8, 1.6); txt(q[1], x0-9, Y(q[0]), sm?10.5:13, LT, "right"); });
      const cur = (a, b, col, w)=>{ x.strokeStyle = col; x.lineWidth = w; x.beginPath(); for(let X=a; X<b; X+=3) X===a? x.moveTo(X,Y(P(X))) : x.lineTo(X,Y(P(X))); x.lineTo(b,Y(P(b))); x.stroke(); };
      cur(x0, x1, "rgba("+BLUE+",.3)", 1.6); if(xc > x0) cur(x0, Math.min(x1,xc), "rgb("+BLUE+")", 3);
      if(xc > x0 && xc < x1){ x.fillStyle = INK; x.beginPath(); x.arc(xc, Y(P(xc)), 5, 0, 7); x.fill(); }
      txt("聞こえる音の高さ", x0+12, yb+(sm?10:12), sm?10.5:13, INK, "left"); txt("時間", x1-2, yx-(sm?11:13), sm?10.5:13, INK, "right");
    }
    function frame(ts){ if(!run) return; const dt = last? Math.min(0.05,(ts-last)/1000) : 0; last = ts; t += dt*rate; draw(); raf = requestAnimationFrame(frame); }
    function start(){ if(run || RM || paused) return; run = true; last = 0; raf = requestAnimationFrame(frame); }
    function stop(){ run = false; cancelAnimationFrame(raf); }
    setup(); t = geo().per*0.4; draw();
    window.__hero = { frame:(u)=>{ stop(); t = geo().per*u; draw(); }, start, stop, running:()=>run };      /* frame(u)：1 回通りすぎる時間を 1 とした時刻 u */
    let rz = 0; window.addEventListener("resize", ()=>{ clearTimeout(rz); rz = setTimeout(()=>{ setup(); draw(); }, 120); });
    if("IntersectionObserver" in window){
      new IntersectionObserver((es)=>{ es.forEach(en=>{ (en.isIntersecting && !document.hidden)? start() : stop(); }); }, {threshold:0.05}).observe(cv);
    } else start();
    document.addEventListener("visibilitychange", ()=>{ if(document.hidden) stop(); else { const r=cv.getBoundingClientRect(); if(r.bottom>0 && r.top<innerHeight) start(); } });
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
    f.innerHTML = '<div class="ft-in"><p class="ft-mark">Sound Waves and the Doppler Effect<span>音波 〜聞こえる音の高さは、なぜ変わる？〜</span></p>'+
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



