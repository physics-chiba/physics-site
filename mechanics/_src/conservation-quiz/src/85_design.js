/* 見た目の動き：スライドバーの塗り・読み進みの線・フッター・トースト・式の大きさ。ヒーローの動画は無し（2026-12-25 千葉さん） */
/* 長い式：0.78 倍までで 1 行に入るなら小さくして 1 行に（「＝」の途中で切らない）。入らなければ「⟹」「⟶」のうしろで改行する。
   1 つのかたまり（base）が枠より広いときだけ、そのかたまりが入るまで小さくする */
/* 2 つの式を \qquad でならべた所で、かたまり（base）を 2 つに分けておく（せまいときに、そこで改行できるように） */
function splitEq(d){ if(d._sp) return; d._sp=1; d.querySelectorAll(".katex-html>.base").forEach(b=>{ let cur=b;
  [...b.children].forEach((e,i,a)=>{ if(cur!==b) cur.appendChild(e);
    if(e.classList.contains("mspace")&&e.style.marginRight==="2em"&&i<a.length-1){ e.classList.add("kqs"); const n=document.createElement("span"); n.className="base kq"; b.querySelectorAll(":scope>.strut").forEach(s=>n.appendChild(s.cloneNode())); cur.after(n); cur=n; } }); }); }
function fitEq(root){ root.querySelectorAll(".katex-display").forEach(d=>{ const k=d.querySelector(".katex"); k.style.fontSize=""; d.classList.remove("one"); d.querySelectorAll(".kbr").forEach(e=>e.remove()); splitEq(d); d.querySelectorAll(".kqs").forEach(e=>e.style.display=""); const W=d.clientWidth; if(!W) return;
  const bs=[...d.querySelectorAll(".base")].map(b=>b.getBoundingClientRect().width), sum=bs.reduce((a,b)=>a+b,0), r=W/sum*.98;
  if(r>=1){ d.classList.add("one"); return; }
  if(r>=.78){ d.classList.add("one"); k.style.fontSize=(1.02*r)+"em"; return; }
  const B=[...d.querySelectorAll(".katex-html>.base")]; let line=0, mx=0;
  B.forEach((b,i)=>{ line+=b.getBoundingClientRect().width; mx=Math.max(mx,line); const q=B[i+1]&&B[i+1].classList.contains("kq"); if(q) b.querySelectorAll(".kqs").forEach(e=>e.style.display="none"); if(q||i<B.length-1&&/[⟹⟶]\s*$/.test(b.textContent)){ const s=document.createElement("span"); s.className="kbr"; b.after(s); line=0; } });
  const q=Math.max(W/Math.max(...bs)*.98<1?W/Math.max(...bs)*.98:0, W/mx*.98>=.78?W/mx*.98:0)||1; if(q<1) k.style.fontSize=(1.02*q)+"em"; }); }
let _tel=null,_ttm=0;
function toast(t){ if(!_tel){ _tel=document.createElement("div"); _tel.className="toast"; _tel.setAttribute("role","status"); document.body.appendChild(_tel); }
  _tel.textContent=t; _tel.style.top=(Math.max(0,$id("tabs").getBoundingClientRect().bottom)+14)+"px"; _tel.classList.add("show"); clearTimeout(_ttm); _ttm=setTimeout(()=>_tel.classList.remove("show"),2600); }
document.addEventListener("pointerdown",(ev)=>{ const b=ev.target.closest&&ev.target.closest("button"); if(b&&b.disabled) toast(b.dataset.why||"このボタンは、いまは使えない。"); },true);
document.addEventListener("DOMContentLoaded",()=>{
  const f=document.querySelector("#wrap footer"); document.body.appendChild(f);
  f.innerHTML='<div class="ft-in"><p class="ft-mark">'+QUIZ.en+'<span>運動量保存則と力学的エネルギー保存則の適用範囲　〜'+QUIZ.sub+'〜</span></p><ul class="ft-nav">'+MODES.map((m,i)=>'<li><a href="#'+m.id+'"><b>'+CIRC[i]+'</b>'+m.name+'</a></li>').join("")+'</ul>'+
    '<div class="ft-base"><span><a class="ft-home" href="'+SITE_HOME+'">⌂ 楽楽（らくらく）高校物理 トップページ</a>　／　高校物理 ・ 力学</span><span class="ft-r"><button type="button" class="ft-pages">ほかのページ一覧</button><a href="#top" class="ft-top">▲ ページの一番上へ</a></span></div></div>';
  f.querySelector(".ft-pages").addEventListener("click",()=>window.SITENAV.open());
  f.querySelector(".ft-top").addEventListener("click",(ev)=>{ ev.preventDefault(); window.scrollTo({top:0,behavior:"auto"}); });
  const nav=$id("tabs"); let q=false;
  const upd=()=>{ q=false; const mx=document.documentElement.scrollHeight-innerHeight; nav.style.setProperty("--prog",mx>0?Math.min(1,scrollY/mx).toFixed(4):0); };
  addEventListener("scroll",()=>{ if(!q){ q=true; requestAnimationFrame(upd); } },{passive:true}); upd();
});
