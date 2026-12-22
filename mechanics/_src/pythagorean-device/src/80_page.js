/* =========================================================================
   80_page.js：ページの骨組み（ヒーロー・タブ列・章の扉・節のカード・目次・アドレス #1-1）
   thermal-energy の 80_page.js と同じ作り。
   ========================================================================= */
var VIDEO = { ready:false, src:"pythagorean-device_files/mode1.mp4", ready2:false, src2:"pythagorean-device_files/mode2.mp4" };   /* 動画ができたら ready（モード 1）・ready2（モード 2）を true にする */
var MODES = [
  {id:"mode1", name:"物理基礎の範囲", en:"Rail, Loops, Jump and Spring",
   lead:"高い斜面から出発した小球が、3 段の宙返り、ジャンプ、ばねを通って、来た道を戻ってくる。運動エネルギーと位置エネルギーは入れ替わり続けるが、その和（<b>力学的エネルギー</b>）はどうなるだろうか。",
   secs:["s11","s12"]}
];
var DEFS = {
  s11:{num:1, mode:0, title:"摩擦がないとき、最初の高さに戻れるか", short:"摩擦がないとき", sim:S11,
    desc:'斜面・宙返り・ジャンプ・ばねを通った小球は、最初の高さまで戻ってこられるだろうか。<span class="todo">予想してから、スタートを押そう。</span>図はドラッグで回せる。拡大・縮小は、左下のつまみか、2 本の指で。',
    opts:'', sliders:H_slider("h0","出発点の高さ $h_0$",3.5,5,0.1,4)+H_slider("th","斜面の角 $\\theta$",30,60,5,45)+H_slider("k","ばね定数 $k$",100,400,50,200),
    right:function(){ return '<div class="qcard"><p class="qt">力学的エネルギー保存則</p><p>レールの垂直抗力は、いつも動く向きに垂直なので<b>仕事をしない</b>。仕事をするのは重力とばねの弾性力（保存力）だけなので、力学的エネルギーは一定になる。</p><div class="qeq">'+tex("\\tfrac{1}{2}mv^2+mgh+\\tfrac{1}{2}kx^2=mgh_0",true)+'</div><p>宙返りの途中でも、空中でも、この式は成り立つ。</p></div>'+
      '<div class="qcard"><p class="qt">谷底での速さ</p><p>'+tex("h=0")+' なので '+tex("\\tfrac{1}{2}mv^2=mgh_0")+'。</p><div class="qeq">'+tex("v=\\sqrt{2gh_0}",true)+'</div><p class="live lv"></p><p>斜面の角 '+tex("\\theta")+' は式に出てこない。急な斜面でも緩やかな斜面でも、谷底での速さは同じ。</p></div>'+
      '<div class="qcard"><p class="qt">ばねが一番縮んだとき</p><p>一瞬止まる（'+tex("v=0")+'）ので '+tex("\\tfrac{1}{2}kx^2=mgh_0")+'。</p><div class="qeq">'+tex("x=\\sqrt{\\dfrac{2mgh_0}{k}}",true)+'</div><p class="live lx"></p><p>硬いばねほど縮みは小さいが、蓄えるエネルギーは同じ。</p></div>'; }},
  s12:{num:2, mode:0, title:"摩擦があると、どこまで戻れるか", short:"摩擦があるとき", sim:S12,
    desc:'ばねの手前に<b>粗い面</b>（赤茶色の所）がある。粗い面では動摩擦力が負の仕事をするので、力学的エネルギーは保存されない。<span class="todo">スタートを押して、帰りのジャンプに注目しよう。</span>',
    opts:H_chk("bridge","ジャンプの間をレールでつなぐ",false), sliders:H_slider("mu","動摩擦係数 $\\mu'$",0,0.5,0.1,0.3)+H_slider("h0","出発点の高さ $h_0$",3.5,5,0.1,4)+H_slider("k","ばね定数 $k$",100,400,50,200),
    right:function(){ return '<div class="qcard"><p class="qt">力学的エネルギーの変化</p><p>動摩擦力 '+tex("\\mu' N=\\mu' mg")+' は、動く向きと逆にはたらく。粗い面を合計 '+tex("s")+' だけ滑ると、動摩擦力がした仕事の分だけ力学的エネルギーが変わる。</p><div class="qeq">'+tex("E-mgh_0=-\\mu' mgs",true)+'</div></div>'+
      '<div class="qcard"><p class="qt">戻ってくる高さ '+tex("h'")+'（レールでつないだとき）</p><p>長さ '+tex("\\ell")+' の粗い面を往復で 2 回通るので '+tex("s=2\\ell")+'。</p><div class="qeq">'+tex("mgh'-mgh_0=-2\\mu' mg\\ell",true)+tex("h'=h_0-2\\mu'\\ell",true)+'</div><p class="live lh"></p><p>質量 '+tex("m")+' もばね定数 '+tex("k")+' も式に残らない。</p></div>'; }}
};
var CIRC = "①②③④⑤⑥⑦⑧⑨";
function secAddr(sid){ var d=DEFS[sid]; return (d.mode+1)+"-"+d.num; }
function secHTML(sid, first){ var d=DEFS[sid];
  return '<article class="sec full" id="'+sid+'"><div class="sL"><div class="sechead"><span class="secnum">'+CIRC[d.mode]+'-'+d.num+'</span><h2>'+d.title+'</h2></div><div class="secdesc">'+d.desc+'</div>'+
    '<div class="ctrls"><div class="row1 row1b">'+H_reset()+d.opts+'</div><div class="row2 pd" style="--c:'+d.sim.o.sliders.length+'">'+d.sliders+'</div></div>'+H_pdplay(first)+H_pdstage(d.sim.o)+'<div class="msgbox pdmsg"></div></div><div class="sR">'+d.right()+'</div></article>'; }
function heroStage(){
  var P='data:image/jpeg;base64,/*__POSTER__*/', alt='斜面、3 段の宙返り、ジャンプ、ばねがつながった装置';
  return '<figure class="stage">'+(VIDEO.ready? '<video controls playsinline preload="none" poster="'+P+'" src="'+VIDEO.src+'" aria-label="'+alt+'"></video>' : '<img src="'+P+'" alt="'+alt+'">')+
    '<figcaption class="stagecap"><span class="sct">'+(VIDEO.ready? '高さ 4.0 m から出発した小球が、来た道を逆にたどって同じ高さまで戻ってくる。' : '動画は制作中。下の <a href="#1-1" data-toc="s11" style="color:#9fd0ff">①-1</a> で、この装置を自分で動かせる。')+'</span></figcaption></figure>';
}
function buildPage(){
  var atom='<svg class="atom" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#3ea0e0" stroke-width="2"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#7b5bd6" stroke-width="2" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#e07b18" stroke-width="2" transform="rotate(120 16 16)"/><circle cx="16" cy="16" r="3.6" fill="#5aa7ff"/></svg>';
  var card=function(n,h,f,t){ return '<li><a href="#'+h+'"><span class="in" aria-label="'+CIRC[n-1]+'"><b>'+n+'</b></span><span class="ie">'+tex(f)+'</span><span class="ij">'+t+'</span><span class="ia" aria-hidden="true">→</span></a></li>'; };
  document.getElementById("hero").innerHTML =
    '<div class="hero-in"><div class="hero-top"><nav class="crumbs" aria-label="現在地"><a class="crumb-home" href="'+SITE_HOME+'" title="楽楽（らくらく）高校物理のトップページへ">'+atom+'<span>楽楽（らくらく）高校物理</span></a><span class="cs" aria-hidden="true">/</span><a class="crumb" href="'+SITE_HOME+'#sec-mechanics">力学</a><span class="cs" aria-hidden="true">/</span><span class="crumb now" aria-current="page">ピタゴラ装置</span><span class="kdot"></span><span class="en">Conservation of Mechanical Energy</span></nav></div>'+
    '<h1 class="hero-title"><span class="t1"><span class="nb">ピタゴラ装置で見る</span> <span class="nb">力学的エネルギー保存</span></span></h1>'+
    '<div class="introrow"><p class="lead2">高い所から出発した小球は、宙返りをしても、空を飛んでも、ばねに跳ね返されても、最初の高さまで戻ってこられるだろうか。装置の形や、摩擦、反発係数を自分で変えて確かめよう。</p>'+
    '<button id="bToc" class="tocbtn" type="button" aria-haspopup="true" aria-expanded="false"><span class="ti" aria-hidden="true"></span>コンテンツ一覧</button></div><div id="tocpanel" class="tocpanel" hidden></div>'+heroStage()+
    '<ol class="ideas">'+card(1,"1-1","\\tfrac{1}{2}mv^2+mgh=mgh_0","形が違っても、和は一定")+card(2,"1-1","\\tfrac{1}{2}kx^2=mgh_0","ばねに蓄えて、また戻る")+card(3,"1-2","h'=h_0-2\\mu'\\ell","摩擦があると戻りきれない")+'</ol></div>';
  document.getElementById("tabs").innerHTML='<div class="tabs-in"><div class="navsite"><a class="navhome" href="'+SITE_HOME+'" aria-label="ホーム（楽楽高校物理のトップページ）" title="ホーム（楽楽高校物理のトップページ）"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.8 12 4l8.5 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></a><button class="navpages" id="bPages" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="siteDrawer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor"/></svg><span>ページ一覧</span></button></div>'+
    MODES.map(function(m,i){ return '<button class="tab" type="button" data-mode="'+m.id+'"><span class="tn">'+CIRC[i]+'</span><span class="tl">'+m.name+'</span></button>'; }).join("")+'</div><span class="tprog" aria-hidden="true"></span>';
  var h="", first=true;
  MODES.forEach(function(m,i){
    h+='<section class="mode" id="'+m.id+'"><header class="modehead"><div class="mh-num" aria-hidden="true"><span>'+(i+1)+'</span></div><div class="mh-body"><p class="mh-en">Chapter '+String(i+1).padStart(2,"0")+' — '+m.en+'</p><h2><span class="mh-c">'+CIRC[i]+'</span>'+m.name+'</h2><p class="mh-lead">'+m.lead+'</p></div></header>'+
       '<div class="seclinks">'+m.secs.map(function(s){ return '<a href="#'+secAddr(s)+'" data-toc="'+s+'">'+CIRC[i]+'-'+DEFS[s].num+'　'+DEFS[s].short+'</a>'; }).join("")+'</div>'+(m.stage? m.stage() : '');
    m.secs.forEach(function(s){ h+=secHTML(s, first); first=false; }); h+='</section>'; });
  h+='<div class="card purpose"><p class="lead">このページの目的</p><ol><li>保存力だけが仕事をするとき、途中の形によらず力学的エネルギーが一定に保たれることを確かめる。</li><li>斜面の角やばね定数を変えても、谷底での速さと戻ってくる高さが変わらない理由を、式で説明できるようになる。</li><li>動摩擦力が仕事をすると、その仕事の分だけ力学的エネルギーが減ることを確かめる。</li><li>同じ質量の弾性衝突では速度がそっくり受け渡されること、宙返りできる条件、反発係数が 1 より小さいと戻れない理由を説明できるようになる。</li></ol></div><footer></footer>';
  document.getElementById("wrap").innerHTML=h;
  var tp=document.getElementById("tocpanel");
  tp.innerHTML='<div class="tochead"><b>コンテンツ一覧</b><button type="button" class="tocx" aria-label="閉じる">×</button></div>'+MODES.map(function(m,i){ return '<div class="tocmode">'+CIRC[i]+' '+m.name+'</div><ul>'+m.secs.map(function(s){ return '<li><a href="#'+secAddr(s)+'" data-toc="'+s+'">'+CIRC[i]+'-'+DEFS[s].num+' '+DEFS[s].title+'</a></li>'; }).join("")+'</ul>'; }).join("");
  var bT=document.getElementById("bToc"), closeToc=function(){ tp.hidden=true; bT.setAttribute("aria-expanded","false"); };
  bT.addEventListener("click", function(ev){ ev.stopPropagation(); tp.hidden=!tp.hidden; bT.setAttribute("aria-expanded", tp.hidden?"false":"true"); });
  tp.querySelector(".tocx").addEventListener("click", closeToc);
  document.addEventListener("click", function(ev){ if(!tp.hidden && !tp.contains(ev.target) && ev.target!==bT) closeToc(); });
  document.addEventListener("keydown", function(ev){ if(ev.key==="Escape") closeToc(); });
  document.querySelectorAll("a[data-toc]").forEach(function(a){ a.addEventListener("click", function(ev){ ev.preventDefault(); closeToc(); gotoSec(a.dataset.toc); }); });
  document.querySelectorAll("#tabs .tab").forEach(function(b){ b.addEventListener("click", function(){ activateMode(b.dataset.mode); history.replaceState(null,"","#"+b.dataset.mode); window.scrollTo({top:contentTop(), behavior:"auto"}); }); });
  window.addEventListener("hashchange", function(){ gotoHash(); });
  var vd=document.querySelector("#hero video"); if(vd) vd.addEventListener("error", function(){ document.querySelector("#hero .sct").textContent="動画を読みこめませんでした。下の ①-1 で、この装置を自分で動かせます。"; });
}
var BUILT = {};
function activateMode(id){
  document.querySelectorAll(".mode").forEach(function(s){ s.classList.toggle("on", s.id===id); });
  document.querySelectorAll("#tabs .tab").forEach(function(b){ b.classList.toggle("on", b.dataset.mode===id); });
  var m=MODES.filter(function(x){ return x.id===id; })[0]; if(!m) return;
  if(!BUILT[id]){ BUILT[id]=true; m.secs.forEach(function(s){ DEFS[s].sim.init(document.getElementById(s)); }); }
  else setTimeout(function(){ m.secs.forEach(function(s){ DEFS[s].sim.draw(); }); }, 0);
}
function redrawAll(){ SIMS.forEach(function(s){ if(s.root) s.draw(); }); }
function contentTop(){ var h=document.getElementById("hero"); return h? h.offsetTop+h.offsetHeight : 0; }
function tabbarH(){ var tb=document.getElementById("tabs"), p=tb && getComputedStyle(tb).position; return (p==="sticky"||p==="fixed")? tb.getBoundingClientRect().height : 0; }
function gotoSec(sid){ var d=DEFS[sid]; if(!d) return;
  activateMode(MODES[d.mode].id); history.replaceState(null,"","#"+secAddr(sid));
  var go=function(){ var el=document.getElementById(sid); if(el) window.scrollTo({top: el.getBoundingClientRect().top + window.pageYOffset - tabbarH() - 10, behavior:"auto"}); };
  requestAnimationFrame(function(){ requestAnimationFrame(go); }); setTimeout(go, 220); }
function gotoHash(){ var hs=(location.hash||"").slice(1), mm=hs.match(/^(\d)-(\d)$/);
  if(mm){ var sid=null; Object.keys(DEFS).forEach(function(k){ if(DEFS[k].mode===+mm[1]-1 && DEFS[k].num===+mm[2]) sid=k; }); if(sid){ gotoSec(sid); return true; } }
  if(MODES.some(function(m){ return m.id===hs; })){ activateMode(hs); return true; } return false; }
document.addEventListener("DOMContentLoaded", function(){ buildPage(); if(!gotoHash()) activateMode("mode1"); if(document.fonts) document.fonts.load('italic 14px "KaTeX_Math"').then(redrawAll); });
/* 検算（ブラウザの中でも同じ計算が合っているか） */
window.TEST = { check:function(){ var r={}; [["free",{h0:4,th:45,k:200,mu:0}],["rough",{h0:4,th:45,k:200,mu:0.3}],["bridge",{h0:4,th:45,k:200,mu:0.3,bridge:true}]].forEach(function(x){ var D=PHY.solve(x[1]), w=0; for(var i=0;i<=2000;i++){ var t=D.tEnd*i/2000, q=PHY.sample(D,t); if((D.ev.tPad&&t>=D.ev.tPad)||(D.ev.tMat&&t>=D.ev.tMat)) break; w=Math.max(w,Math.abs(q.E-q.Wf-q.E0)/q.E0); }
  r[x[0]]={drift:w, hEnd:+D.ev.hEnd.toFixed(6), reached:!!D.ev.reached, xMax:+D.ev.xMax.toFixed(6), tEnd:+D.tEnd.toFixed(5)}; });
  [["m2",{phi:80,e:1,mu:0,k:200}],["m2small",{phi:20,e:1,mu:0,k:200}],["m2fall",{phi:50,e:1,mu:0,k:200}],["m2e",{phi:80,e:0.9,mu:0,k:200}]].forEach(function(x){ var D=PHY2.solve(x[1]), w=0; for(var i=0;i<=2000;i++){ var q=PHY2.sample(D,D.tEnd*i/2000); w=Math.max(w,Math.abs(q.E+q.lossX-q.Wf-q.E0)/q.E0); } r[x[0]]={drift:w,exact:D.exact,phiEnd:+D.phiEnd.toFixed(4),tEnd:+D.tEnd.toFixed(4),reach4:D.reach4}; });
  return r; } };
