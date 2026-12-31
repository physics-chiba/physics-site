/* ===== 85_design.js ===== */
/* =========================================================================
   デザイン試作の動き（2026-10）
   ・ヒーローの「衝突のステージ」：A（m）が静止した B（2m）に当たる。e を 1 → 0.5 → 0 と変えてくり返す。
     ストロボ写真のように一定の時間ごとの位置を残し、上には運動量の「足し算の図」を出す。
     赤（p_A）＋青（p_B）の和＝白い矢印は、衝突の前後でまったく同じ長さのまま。
   ・スライドバーの塗り（--p）、タブ列の下の進み具合（--prog）。
   ・画面に見えていないとき・動きを減らす設定のときは動かさない（重くしない：第 21 回の教訓）。
   ========================================================================= */
(function(){
  "use strict";
  const RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = { A:"#ff6b5b", B:"#5aa7ff", J:"#ff4fae", T:"#f6f2e9", dim:"rgba(243,239,230,.42)", grid:"rgba(243,239,230,.10)", brand:"#e07b18" };
  /* ヒーローを黒×青にしたとき（17_hero_blue.css の --h-acc）は、飾りの色（e の文字と点）も青にする。物理の色（A・B・力積）は変えない：第 39 回 */
  { const hh=document.getElementById("hero"), hb=(hh? getComputedStyle(hh).getPropertyValue("--h-acc").trim() : ""); if(hb) C.brand=hb; }
  const SER = '"KaTeX_Main","Times New Roman",serif', MATH = '"KaTeX_Math","KaTeX_Main",serif', MONO = '"KaTeX_Typewriter",ui-monospace,monospace',
        JP = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic",YuGothic,"Noto Sans JP",Meiryo,sans-serif';
  const ES = [1.0, 0.5, 0.0], ENAME = {1:"弾性衝突", 0.5:"非弾性衝突", 0:"完全非弾性衝突"};
  const mA = 1, mB = 2;

  function initStage(){
    const cv = document.getElementById("heroCv"); if(!cv) return;
    const ctx = cv.getContext("2d");
    let W=0, H=0, dpr=1, run=false, raf=0, last=0;
    let cyc=0, t=0, ghosts=[], lastGhost=-1, sc=null, lockE=null, paused=false, rate=1;

    function setup(){
      const r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio||1);
      W = Math.max(280, r.width); H = Math.max(160, r.height);
      cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr); ctx.setTransform(dpr,0,0,dpr,0,0);
      const s = Math.max(W<640? .86 : .72, Math.min(1.15, H/260));
      const rA = 19*s, rB = 19*s*Math.SQRT2, gY = H*0.86;
      const xA0 = W*0.10 + rA, xB0 = W*0.52, gap = xB0 - rB - (xA0 + rA);
      const tc = 1.25, v = gap/tc;
      sc = { s, rA, rB, gY, xA0, xB0, tc, v, k: Math.min(W*0.15, 190) };
    }
    function state(tt, e){
      const { xA0, xB0, tc, v } = sc;
      if(tt < tc) return { xA:xA0+v*tt, xB:xB0, vA:v, vB:0 };
      const vA1 = (mA - e*mB)/(mA+mB)*v, vB1 = (1+e)*mA/(mA+mB)*v, d = tt - tc;
      return { xA:xA0+v*tc+vA1*d, xB:xB0+vB1*d, vA:vA1, vB:vB1 };
    }
    /* 矢印（ピクセル単位）。dbl＝二重線（このページの「速度」の約束）は使わず、運動量なので一本線 */
    function arrow(x1,y1,x2,y2,col,lw,head){
      const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy); if(L<2) return;
      const ux=dx/L, uy=dy/L, h=Math.min(head||10, L*0.6);
      ctx.save(); ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=lw||2.4; ctx.lineCap="round";
      ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2-ux*h*0.7,y2-uy*h*0.7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-ux*h-uy*h*0.48,y2-uy*h+ux*h*0.48); ctx.lineTo(x2-ux*h+uy*h*0.48,y2-uy*h-ux*h*0.48); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    /* p_A のような「斜体の文字＋添え字」 */
    function sym(x,y,b,sub,col,size,align){
      ctx.save(); ctx.fillStyle=col; ctx.textBaseline="alphabetic";
      ctx.font = "italic "+size+"px "+MATH; const wb = ctx.measureText(b).width;
      ctx.font = Math.round(size*0.68)+"px "+SER; const ws = sub? ctx.measureText(sub).width : 0;
      let X = x; if(align==="center") X -= (wb+ws)/2; else if(align==="right") X -= wb+ws;
      ctx.font = "italic "+size+"px "+MATH; ctx.fillText(b, X, y);
      if(sub){ ctx.font = Math.round(size*0.68)+"px "+SER; ctx.fillText(sub, X+wb+1, y+size*0.22); }
      ctx.restore(); return wb+ws;
    }
    function ball(x,y,r,col,lab,alpha,ghost){
      ctx.save(); ctx.globalAlpha = alpha;
      if(ghost){ ctx.strokeStyle=col; ctx.lineWidth=1.3; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.stroke(); ctx.restore(); return; }
      const g = ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);
      g.addColorStop(0,"#fff"); g.addColorStop(.18,col); g.addColorStop(1,shade(col,-.38));
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
      ctx.shadowColor=col; ctx.shadowBlur=24; ctx.globalAlpha=alpha*.35; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
      ctx.shadowBlur=0; ctx.globalAlpha=alpha;
      ctx.fillStyle="#fff"; ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.font="italic "+Math.round(r*0.78)+"px "+MATH; ctx.fillText(lab, x, y+1);
      ctx.restore();
    }
    function shade(hex,k){ const n=parseInt(hex.slice(1),16); let r=n>>16,g=(n>>8)&255,b=n&255;
      const f=(c)=>Math.round(k<0? c*(1+k) : c+(255-c)*k); return "rgb("+f(r)+","+f(g)+","+f(b)+")"; }

    function draw(tt, e, fade){
      const { s, rA, rB, gY, k, tc, v } = sc;
      ctx.clearRect(0,0,W,H);
      ctx.save(); ctx.globalAlpha = fade;
      /* 床：細い線＋目盛り（ものさし） */
      ctx.strokeStyle="rgba(243,239,230,.28)"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,gY+.5); ctx.lineTo(W,gY+.5); ctx.stroke();
      ctx.strokeStyle=C.grid; for(let x=0; x<W; x+=20){ const big = (x%100===0); ctx.beginPath(); ctx.moveTo(x+.5,gY); ctx.lineTo(x+.5,gY+(big?9:4)); ctx.stroke(); }
      /* ストロボ（一定の時間ごとの位置） */
      ghosts.forEach((g,i)=>{ const a = 0.10 + 0.32*(i+1)/ghosts.length;
        ball(g.xA, gY-rA, rA, C.A, "", a, true); ball(g.xB, gY-rB, rB, C.B, "", a*(g.vB? 1 : .55), true); });
      const q = state(tt, e);
      /* 床に落ちる影（接地感） */
      [[q.xA,rA],[q.xB,rB]].forEach(([x,r])=>{ const g = ctx.createRadialGradient(x, gY+1, 0, x, gY+1, r*1.25);
        g.addColorStop(0,"rgba(0,0,0,.55)"); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle = g;
        ctx.save(); ctx.translate(x, gY+1); ctx.scale(1, .22); ctx.beginPath(); ctx.arc(0, 0, r*1.25, 0, 7); ctx.restore(); ctx.fill(); });
      ball(q.xA, gY-rA, rA, C.A, "m", 1, false);
      ball(q.xB, gY-rB, rB, C.B, "2m", 1, false);
      /* 物体のすぐ上：それぞれの運動量（一本線・その物体の色） */
      const pA = mA*q.vA/v, pB = mB*q.vB/v, fs = Math.round(15*s);
      const yA = gY - 2*rA - 14*s, yB = gY - 2*rB - 14*s;
      if(Math.abs(pA) > 0.01){ arrow(q.xA - pA*k/2, yA, q.xA + pA*k/2, yA, C.A, 2.6, 10);      
        sym(q.xA - Math.abs(pA)*k/2 - 7, yA+5, "p", "A", C.A, fs, "right"); }               // A の名前はいつも左はし（B と重ねない・向きが変わっても飛ばない）
      if(Math.abs(pB) > 0.01){ arrow(q.xB - pB*k/2, yB, q.xB + pB*k/2, yB, C.B, 2.6, 10);
        sym(q.xB + Math.abs(pB)*k/2 + 7, yB+5, "p", "B", C.B, fs, "left"); }
      /* 衝突の瞬間：作用・反作用の力積（マゼンタ）をしばらく出す。
         物体の絵の「上」に重ねて描く（e=0 では 2 球がくっついたままなので、下に描くと B が受ける力積が B の絵に隠れてしまう：第 27 回） */
      const dt = tt - tc;
      if(dt >= 0 && dt < 0.55){
        const a = 1 - dt/0.55, xc = q.xA + rA + ((q.xB - rB) - (q.xA + rA))/2, yc = gY - Math.min(rA,rB);
        const J = mA*(v - (mA - e*mB)/(mA+mB)*v)/v, L = 22 + J*k*0.34;
        ctx.save(); ctx.globalAlpha = fade*a;
        const imp = (x1,x2)=>{ arrow(x1, yc, x2, yc, "rgba(14,17,21,.75)", 7, 14); arrow(x1, yc, x2, yc, C.J, 3.2, 12); };   // 暗いふち＋マゼンタ（球の上でも見える）
        imp(xc-1, xc-1-L); imp(xc+1, xc+1+L);
        ctx.fillStyle=C.J; ctx.beginPath(); ctx.arc(xc, yc, 3.4, 0, 7); ctx.fill();
        ctx.font="700 "+Math.round(11.5*s)+"px "+JP; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("作用・反作用（力積は大きさが同じで逆向き）", xc, gY + (H-gY)/2 + 1);
        ctx.restore();
      }
      /* 左上：運動量の足し算（赤＋青＝白）。白い矢印は衝突の前後でまったく同じ */
      const PX = 24, X0 = PX + k*0.40, Y0 = 26*s + 6, Y1 = Y0 + 26*s, Y1b = Y1 + 16*s, Y2 = Y1b + 24*s;   // 赤・青・白を 1 段ずつずらす（重ならない：第 27 回）
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      ctx.fillStyle = C.dim; ctx.font = "700 "+Math.max(11, Math.round(10.5*s))+"px "+JP; ctx.fillText("運動量の和", PX, Y0);
      const lw0 = ctx.measureText("運動量の和").width;
      if(W > 560){ ctx.font = "italic "+Math.round(10.5*s)+"px "+SER; ctx.fillText("vector sum", PX + lw0 + 8, Y0); }
      ctx.strokeStyle = "rgba(243,239,230,.22)"; ctx.setLineDash([2,3]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(X0+.5, Y1-9); ctx.lineTo(X0+.5, Y2+7); ctx.moveTo(X0+k+.5, Y1-9); ctx.lineTo(X0+k+.5, Y2+7); ctx.stroke(); ctx.setLineDash([]);
      if(Math.abs(pA) > 0.01) arrow(X0, Y1, X0 + pA*k, Y1, C.A, 2.6, 10);
      ctx.strokeStyle = "rgba(243,239,230,.45)"; ctx.setLineDash([2,2]); ctx.beginPath(); ctx.moveTo(X0 + pA*k + .5, Y1); ctx.lineTo(X0 + pA*k + .5, Y1b); ctx.stroke(); ctx.setLineDash([]);   // 赤の先から青を始める（つなぎの点線）
      if(Math.abs(pB) > 0.01) arrow(X0 + pA*k, Y1b, X0 + (pA+pB)*k, Y1b, C.B, 2.6, 10);
      ctx.fillStyle = C.B; ctx.beginPath(); ctx.arc(X0 + pA*k, Y1b, 2.2, 0, 7); ctx.fill();
      arrow(X0, Y2, X0 + (pA+pB)*k, Y2, C.T, 3.4, 12);
      ctx.fillStyle = "#fff"; [Y1,Y2].forEach(yy=>{ ctx.beginPath(); ctx.arc(X0, yy, 2.6, 0, 7); ctx.fill(); });
      /* 白い矢印の右：p_A + p_B = 一定 */
      let x = X0 + k + 18; const f2 = Math.round(15*s);
      x += sym(x, Y2 + 5, "p", "A", C.A, f2, "left") + 6;
      ctx.fillStyle = C.T; ctx.font = f2+"px "+SER; ctx.fillText("+", x, Y2 + 5); x += ctx.measureText("+").width + 6;
      x += sym(x, Y2 + 5, "p", "B", C.B, f2, "left") + 8;
      ctx.fillStyle = C.T; ctx.font = f2+"px "+SER; ctx.fillText("=", x, Y2 + 5); x += ctx.measureText("=").width + 8;
      ctx.font = "700 "+Math.round(13.5*s)+"px "+JP; ctx.fillText("一定", x, Y2 + 5);
      /* 数値（等幅）：p_A・p_B・和（単位 mv） */
      if(W > 560){
        const fy = Y2 + 28*s, fz = Math.round(11.5*s), f = (z)=> (z>=0? "+" : "−") + Math.abs(z).toFixed(2);
        let xx = PX; const seg = (b, sb, col, val)=>{ xx += sym(xx, fy, b, sb, col, fz, "left") + 6;
          ctx.font = fz+"px "+MONO; ctx.fillStyle = "rgba(243,239,230,.7)"; ctx.fillText(val, xx, fy); xx += ctx.measureText(val).width + 18; };
        seg("p","A",C.A,f(pA)); seg("p","B",C.B,f(pB)); seg("p","A+B",C.T,f(pA+pB));
        ctx.font = "italic "+fz+"px "+SER; ctx.fillStyle = C.dim; ctx.fillText("× mv", xx - 10, fy);
      }
      /* 右上：いまの反発係数 */
      const es = (e===1? "1.0" : (e===0? "0" : "0.5")), fe = Math.round(24*s);
      ctx.textAlign = "left"; ctx.font = fe+"px "+SER; const wv = ctx.measureText(" = "+es).width;
      ctx.font = "italic "+fe+"px "+MATH; const we = ctx.measureText("e").width;
      const ex = W - 24 - wv - we, ey = Y0 + 16*s;
      ctx.fillStyle = C.T; ctx.fillText("e", ex, ey); ctx.font = fe+"px "+SER; ctx.fillText(" = "+es, ex + we, ey);
      ctx.textAlign = "right"; ctx.fillStyle = C.brand; ctx.font = "700 "+Math.round(11.5*s)+"px "+JP; ctx.fillText(ENAME[e], W - 24, ey + 22*s);
      ES.forEach((ee,i)=>{ ctx.beginPath(); ctx.arc(W - 27 - (2-i)*13, ey + 38*s, 3, 0, 7); ctx.fillStyle = (ee===e? C.brand : "rgba(243,239,230,.2)"); ctx.fill(); });
      ctx.restore();
    }
    const DUR = 3.1, FADE = 0.45;
    function frame(ts){
      if(!run) return;
      const dtm = last? Math.min(0.05,(ts-last)/1000) : 0; last = ts;
      t += dtm*rate;                       // スロー：時間の進みを遅くする（ストロボの間隔は物理の時間のまま）
      const e = (lockE!==null? lockE : ES[cyc % ES.length]);
      if(t - lastGhost >= 0.16 || lastGhost < 0){ const q = state(t, e); ghosts.push({xA:q.xA, xB:q.xB, vB:q.vB}); if(ghosts.length > 16) ghosts.shift(); lastGhost = t; }
      let fade = 1; if(t < FADE*0.6) fade = t/(FADE*0.6); else if(t > DUR - FADE) fade = Math.max(0,(DUR - t)/FADE);
      draw(t, e, fade);
      if(t >= DUR){ t = 0; cyc++; ghosts = []; lastGhost = -1; }
      raf = requestAnimationFrame(frame);
    }
    function start(){ if(run || RM || paused) return; run = true; last = 0; raf = requestAnimationFrame(frame); }
    function stop(){ run = false; cancelAnimationFrame(raf); }
    function still(e){                     /* 動きを減らす設定・一時停止：ストロボ写真 1 枚 */
      e = (e===undefined? (lockE!==null? lockE : 1) : e);
      ghosts = []; for(let tt=0; tt<=2.6; tt+=0.2){ const q = state(tt, e); ghosts.push({xA:q.xA, xB:q.xB, vB:q.vB}); }
      draw(2.6, e, 1);
    }
    setup(); if(RM) still(); else draw(0, 1, 0);
    /* 確認用（自動テストから決まった瞬間の絵を描かせる） */
    window.__hero = { frame:(tt,e)=>{ stop(); ghosts=[]; for(let u=0; u<=tt+1e-9; u+=0.16){ const q=state(u,e); ghosts.push({xA:q.xA,xB:q.xB,vB:q.vB}); } if(ghosts.length>16) ghosts=ghosts.slice(-16); draw(tt,e,1); }, start, stop };
    let rz = 0; window.addEventListener("resize", ()=>{ clearTimeout(rz); rz = setTimeout(()=>{ setup(); if(RM || paused) still(); }, 120); });
    if("IntersectionObserver" in window){
      new IntersectionObserver((es)=>{ es.forEach(en=>{ (en.isIntersecting && !document.hidden)? start() : stop(); }); }, {threshold:0.05}).observe(cv);
    } else start();
    document.addEventListener("visibilitychange", ()=>{ if(document.hidden) stop(); else { const r=cv.getBoundingClientRect(); if(r.bottom>0 && r.top<innerHeight) start(); } });
    /* 操作：e をえらぶ（自動＝1 → 0.5 → 0 のくり返し）・一時停止 */
    const ctl = document.querySelector("#hero .stagectl");
    if(ctl){
      const eb = ctl.querySelectorAll("button[data-e]"), pp = ctl.querySelector(".pp"), sl = ctl.querySelector(".slow");
      if(sl){ if(RM) sl.hidden = true;
        sl.addEventListener("click", ()=>{ rate = (rate===1? 0.3 : 1); sl.setAttribute("aria-pressed", rate<1? "true" : "false"); }); }
      eb.forEach(b=>b.addEventListener("click", ()=>{
        const v = b.dataset.e; lockE = (v==="auto"? null : parseFloat(v));
        eb.forEach(x=>x.setAttribute("aria-pressed", x===b? "true" : "false"));
        t = 0; ghosts = []; lastGhost = -1; if(lockE===null) cyc = 0;
        if(RM || paused) still(); }));
      if(pp){ if(RM){ pp.hidden = true; }
        pp.addEventListener("click", ()=>{ paused = !paused; pp.classList.toggle("paused", paused); pp.setAttribute("aria-label", paused? "再生" : "一時停止");
          if(paused){ stop(); still(); } else { t = 0; ghosts = []; lastGhost = -1; start(); } }); }
    }
    /* シムを再生したら止める（同時に動くのは 1 つだけ：第 21 回） */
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
        if(typeof activateMode === "function") activateMode(id);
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
    f.innerHTML = '<div class="ft-in"><p class="ft-mark">Momentum &amp; Impulse<span>運動量変化と力積の関係 〜「衝突」を理解するために〜</span></p>'+
      '<ul class="ft-nav">'+items+'</ul>'+
      '<div class="ft-base"><span><a class="ft-home" href="'+SITE_HOME+'">⌂ 楽楽（らくらく）高校物理 トップページ</a>　／　高校物理 ・ 力学</span><span class="ft-r"><button type="button" class="ft-pages">ほかのページ一覧</button><a href="#top" class="ft-top">▲ ページの一番上へ</a></span></div></div>';
    f.querySelectorAll("a[data-mode]").forEach(a=>a.addEventListener("click", (ev)=>{ ev.preventDefault(); const id = a.dataset.mode;
      activateMode(id); history.replaceState(null, "", "#"+id); window.scrollTo({top:(typeof contentTop==="function"? contentTop() : 0), behavior:"auto"}); }));
    const fp = f.querySelector(".ft-pages"); if(fp) fp.addEventListener("click", ()=>{ if(window.SITENAV) window.SITENAV.open(); });
    const tp = f.querySelector(".ft-top"); if(tp) tp.addEventListener("click", (ev)=>{ ev.preventDefault(); window.scrollTo({top:0, behavior:"auto"}); });
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    initFooter(); initDecorate(); initStage(); initRanges(); initProgress(); initIdeas(); initStuck();
  });
})();

