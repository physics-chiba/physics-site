/* =========================================================================
   85_design.js … デザイン統一キット 5 章（momentum-and-collision.html の 85_design.js）から。
   電気回路のページ用に変えたところ（2026-10-27）：
   ・initStage（運動量のページの衝突のアニメ）は外した。ヒーローのアニメは hero-js（97_hero_js.html）にある。
   ・タブ：このページの JS（70_ui.js）が付ける aria-selected に合わせて .on を付ける。押したら本文の頭へ。
   ・要点カード・フッターの目次：そのタブを click() してから、シミュレーションの位置へ。
   ・「3. 補足」の小見出しへのピル、ポイント解説の「■」を小さな四角に。
   ========================================================================= */
/* ===== ここから下はキットの説明（もとのまま） =====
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
  /* 運動量のページの衝突のアニメ（initStage）と、その定数はここから外した（ヒーローは hero-js） */

  /* スライドバーの塗り：値が変わったら --p を書きかえる（プログラムから値を入れたときも、軽い見回りで拾う） */
  function syncRange(el){ const mn = parseFloat(el.min)||0, mx = parseFloat(el.max), v = parseFloat(el.value);
    const p = (isFinite(mx) && mx>mn)? (v-mn)/(mx-mn)*100 : 0; const s = p.toFixed(1)+"%";
    if(el._p !== s){ el._p = s; el.style.setProperty("--p", s); } }
  function initRanges(){
    document.addEventListener("input", (ev)=>{ if(ev.target && ev.target.type === "range") syncRange(ev.target); }, true);
    const sweep = ()=>{ if(document.hidden) return; document.querySelectorAll("input[type=range]").forEach(el=>{ if(el.offsetParent !== null) syncRange(el); }); };   // このページ用：見えているスライドバー全部（目盛りの文字はない）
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
      a.addEventListener("click", (ev)=>{ ev.preventDefault(); gotoTab(a.getAttribute("href").slice(1)); });   // このページ用：#dc・#cl・#ac のタブを開いてシミュレーションへ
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
    /* このページ用：タブの選択はページの JS（70_ui.js）が aria-selected で付ける。それに合わせて .on・aria-current を付ける */
    const tabs = Array.prototype.slice.call(document.querySelectorAll("#tabs .tab"));
    const showTab = ()=>{ const row = document.querySelector("#tabs .tabs-in"), on = row && row.querySelector(".tab.on"); if(!on || row.scrollWidth <= row.clientWidth) return;
      const l = on.offsetLeft - 24, r = on.offsetLeft + on.offsetWidth + 24;
      if(l < row.scrollLeft) row.scrollLeft = l; else if(r > row.scrollLeft + row.clientWidth) row.scrollLeft = r - row.clientWidth; };   // スマホ：選んだタブが見えるように横に送る
    /* シミュレーションの章の扉を、えらんだタブ（モード）に合わせる（2026-12-09 千葉さん：「① 抵抗の直流回路」のようにモード名と一致させる） */
    const CH1 = { "tab-dc":["1","Chapter 01 — DC Circuits with Resistors","抵抗の直流回路"],
                  "tab-cl":["2","Chapter 02 — Capacitors and Coils in DC Circuits","コンデンサー・コイルの直流回路"],
                  "tab-ac":["3","Chapter 03 — AC Circuits","交流回路"] };
    const setCh1 = (id)=>{ const h = document.getElementById("ch1"), c = CH1[id]; if(!h || !c) return;
      const n = h.querySelector(".mh-num span"), e = h.querySelector(".mh-en"), t = h.querySelector("h2");
      if(n) n.textContent = c[0]; if(e) e.textContent = c[1]; if(t) t.textContent = c[2]; };
    const cur = ()=>{ tabs.forEach(b=>{ const on = b.getAttribute("aria-selected") === "true"; b.classList.toggle("on", on);
      if(on){ b.setAttribute("aria-current","page"); setCh1(b.id); } else b.removeAttribute("aria-current"); }); showTab(); };
    if("MutationObserver" in window){ const mo = new MutationObserver(cur); tabs.forEach(b=>mo.observe(b, {attributes:true, attributeFilter:["aria-selected"]})); }
    cur();
    /* タブを押したら（ページの JS がモードを切りかえたあと）本文の頭までもどす。ページの一番上ではない */
    tabs.forEach(b=>b.addEventListener("click", ()=>{ window.scrollTo({top:Math.min(window.pageYOffset, contentTop()), behavior:"auto"}); }));
    /* ポイント解説の「■ 見出し」の ■ を小さな四角に（解説はプリセットを選ぶたびに書きかわる） */
    const pe = document.getElementById("preset-explain");
    const sq = ()=>{ if(!pe) return; pe.querySelectorAll(".col-sec > b").forEach(el=>{ if(el.dataset.sq) return; const n = el.firstChild;
      if(n && n.nodeType === 3 && /^\s*■\s*/.test(n.nodeValue)){ n.nodeValue = n.nodeValue.replace(/^\s*■\s*/, ""); const i = document.createElement("i"); i.className = "sq"; i.setAttribute("aria-hidden","true"); el.insertBefore(i, n); }
      el.dataset.sq = "1"; }); };
    if(pe && "MutationObserver" in window) new MutationObserver(sq).observe(pe, {childList:true, subtree:true});
    sq();
  }
  /* このページ用：本文の頭（ヒーローの下）と、タブを開いてシミュレーションへ行く動き */
  function contentTop(){ const h = document.getElementById("hero"); return h? h.offsetTop + h.offsetHeight : 0; }
  function gotoTab(id){ const b = document.getElementById("tab-"+id); if(b && b.getAttribute("aria-selected") !== "true") b.click();
    window.scrollTo({top:contentTop(), behavior:"auto"}); }
  window.CWM_NAV = { contentTop, gotoTab };
  /* 「3. 補足」の小見出し（h3）に id（sup-1〜3）を付ける：ヒーローのコンテンツ一覧から飛べるように。
     補足の中身は起動のときに入るので、入ったら付ける。（h3 へのピルは不要とのことで外した：2026-10-27 千葉さん） */
  function initSeclinks(){
    const sup = document.getElementById("supplement"); if(!sup) return;
    const make = ()=>{ const hs = sup.querySelectorAll("h3"); hs.forEach((h,i)=>{ if(!h.id) h.id = "sup-"+(i+1); }); return hs.length; };
    if(!make() && "MutationObserver" in window){ const mo = new MutationObserver(()=>{ if(make()) mo.disconnect(); }); mo.observe(sup, {childList:true}); }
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
    /* このページ用：目次はタブ ①②③ と章 1・2・3 */
    const TABS = [["dc","①","抵抗の直流回路"],["cl","②","コンデンサー・コイルの直流回路"],["ac","③","交流回路"]];
    const CH = [["ch1","1","シミュレーション"],["ch2","2","このシミュレーションで注目してほしいこと"]];
    const items = TABS.map(t=>'<li><a href="#'+t[0]+'" data-tab="'+t[0]+'"><b>'+t[1]+'</b>'+t[2]+'</a></li>').join("")+
                  CH.map(c=>'<li><a href="#'+c[0]+'"><b>'+c[1]+'</b>'+c[2]+'</a></li>').join("");
    f.innerHTML = '<div class="ft-in"><p class="ft-mark">Electric Circuits<span>電気回路 〜電位は「高さ」、<span class="nw">電流は「水の流れの強さ」〜</span></span></p>'+
      '<ul class="ft-nav">'+items+'</ul>'+
      '<div class="ft-base"><span><a class="ft-home" href="'+SITE_HOME+'">⌂ 楽楽（らくらく）高校物理 トップページ</a>　／　高校物理 ・ 電磁気</span><span class="ft-r"><button type="button" class="ft-pages">ほかのページ一覧</button><a href="#top" class="ft-top">▲ ページの一番上へ</a></span></div></div>';
    f.querySelectorAll("a[data-tab]").forEach(a=>a.addEventListener("click", (ev)=>{ ev.preventDefault(); gotoTab(a.dataset.tab); }));
    const fp = f.querySelector(".ft-pages"); if(fp) fp.addEventListener("click", ()=>{ if(window.SITENAV) window.SITENAV.open(); });
    const tp = f.querySelector(".ft-top"); if(tp) tp.addEventListener("click", (ev)=>{ ev.preventDefault(); window.scrollTo({top:0, behavior:"auto"}); });
  }

  /* 長い数式（ポイント解説のコラムなど）を、箱の幅に収まるまで小さくする（2026-12-13：スマホで横スクロールが出ていた）。
     いちばん小さくて 55%。解説はプリセットを選ぶたびに書きかわるので、そのたびと、画面の幅が変わったとき・コラムを開いたときに測り直す */
  function fitMath(){
    document.querySelectorAll("#wrap .katex-display").forEach(d=>{
      const k = d.querySelector(".katex"); if(!k) return;
      k.style.fontSize = "";
      const have = d.clientWidth; if(!have) return;               // 閉じているコラムの中は測れない（開いたときに測る）
      let f = 1;
      for(let i=0; i<6 && d.scrollWidth > have + 1 && f > 0.55; i++){ f = Math.max(0.55, f * have / d.scrollWidth * 0.98); k.style.fontSize = (f*1.21).toFixed(3)+"em"; }
    });
  }
  function initFitMath(){
    let pend = false; const req = ()=>{ if(pend) return; pend = true; requestAnimationFrame(()=>{ pend = false; fitMath(); }); };
    const pe = document.getElementById("preset-explain");
    if(pe && "MutationObserver" in window) new MutationObserver(req).observe(pe, {childList:true, subtree:true});
    document.addEventListener("toggle", req, true);
    window.addEventListener("resize", req); window.addEventListener("load", req); req();
  }
  document.addEventListener("DOMContentLoaded", ()=>{
    initFooter(); initDecorate(); initRanges(); initProgress(); initIdeas(); initStuck(); initSeclinks(); initFitMath();   // initStage はヒーローの hero-js へ
  });
})();

