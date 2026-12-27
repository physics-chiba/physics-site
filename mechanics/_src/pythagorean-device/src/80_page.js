/* =========================================================================
   80_page.js：ページの骨組み（ヒーロー・タブ列・章の扉・節のカード・目次・アドレス #1-1）
   thermal-energy の 80_page.js と同じ作り。
   ========================================================================= */
var VIDEO = { ready:true, src:"pythagorean-device_files/mode1.mp4", ready2:true, src2:"pythagorean-device_files/mode2.mp4", pov:true, povsrc:"pythagorean-device_files/mode1_pov.mp4", povsrc2:"pythagorean-device_files/mode2_pov.mp4", src3:"pythagorean-device_files/mode3.mp4" };   /* 2026-12-23 に入れた。false にすると、動画の代わりに静止画だけになる */
var MODES = [
  {id:"mode1", name:"物理基礎", en:"Rail, Hill, Jump, Loop and Spring",
   secs:["s11","s12"], stage:function(){ var P='data:image/jpeg;base64,/*__POSTER__*/', alt='斜面、急な丘、ジャンプ、小さい宙返り、ばねがつながった装置';
     return '<figure class="mstage">'+(VIDEO.ready? H_video(P,VIDEO.src,alt,VIDEO.povsrc,'data:image/jpeg;base64,/*__POSTER3__*/') : '<img src="'+P+'" alt="'+alt+'">')+(VIDEO.ready? '' : '<figcaption>動画は制作中。下の <a href="#1-1" data-toc="s11">①-1</a> で、この装置を自分で動かせる。</figcaption>')+'</figure>'; }}
];
var DEFS = {
  s11:{num:1, mode:0, title:"斜面と急な丘", sim:S11,
    study:["slope","hill","jump","loopB","springK"], opts:'', sliders:H_slider("h0","出発点の高さ $h_0$",3,5,0.1,4)+H_slider("th","斜面の角 $\\theta$",30,60,5,45)+H_slider("k","ばね定数 $k$",100,400,50,200),
    right:function(){ return '<div class="qrow"><div class="qcard"><p class="qt">力学的エネルギー保存則</p><p>レールの垂直抗力は、いつも動く向きに垂直なので<b>仕事をしない</b>。仕事をするのは重力とばねの弾性力（保存力）だけなので、力学的エネルギーは一定になる。</p><div class="qeq">'+tex("\\tfrac{1}{2}mv^2+mgh+\\tfrac{1}{2}kx^2=mgh_0",true)+'</div><p>丘を越えているときも、空中でも、宙返りの途中でも、この式は成り立つ。</p></div>'+
      '<div class="qcard"><p class="qt">急な丘の頂上</p><p>丘の頂上の高さ '+tex("H")+' は、出発点より 0.35 m だけ低い。'+tex("\\tfrac{1}{2}mv^2+mgH=mgh_0")+' より</p><div class="qeq">'+tex("v=\\sqrt{2g(h_0-H)}",true)+'</div><p class="live lk"></p><p>上るにつれて遅くなり、下りると谷底で元の速さに戻る。出発点より高い丘は、越えられない。</p></div></div>'+
      '<div class="qrow"><div class="qcard"><p class="qt">谷底での速さ</p><p>'+tex("h=0")+' なので '+tex("\\tfrac{1}{2}mv^2=mgh_0")+'。</p><div class="qeq">'+tex("v=\\sqrt{2gh_0}",true)+'</div><p class="live lv"></p><p>斜面の角 '+tex("\\theta")+' は式に出てこない。急な斜面でも緩やかな斜面でも、谷底での速さは同じ。</p></div>'+
      '<div class="qcard"><p class="qt">ばねが一番縮んだとき</p><p>一瞬止まる（'+tex("v=0")+'）ので '+tex("\\tfrac{1}{2}kx^2=mgh_0")+'。</p><div class="qeq">'+tex("x=\\sqrt{\\dfrac{2mgh_0}{k}}",true)+'</div><p class="live lx"></p><p>硬いばねほど縮みは小さいが、蓄えるエネルギーは同じ。</p></div></div>'; }},
  s12:{num:2, mode:0, title:"摩擦あり", sim:S12,
    opts:'', study:["slope","hill","jump","fric","loopB","springK"], sliders:H_slider("mu","動摩擦係数 $\\mu'$",0,0.6,0.1,0.5)+H_slider("h0","出発点の高さ $h_0$",3,5,0.1,4)+H_slider("k","ばね定数 $k$",100,400,50,200),
    right:function(){ return '<div class="qcard"><p class="qt">力学的エネルギーの変化</p><p>動摩擦力 '+tex("\\mu' N=\\mu' mg")+' は、動く向きと逆にはたらく。粗い面を合計 '+tex("s")+' だけ滑ると、動摩擦力がした仕事の分だけ力学的エネルギーが変わる。</p><div class="qeq">'+tex("E-mgh_0=-\\mu' mgs",true)+'</div></div>'+
      '<div class="qcard"><p class="qt">戻ってくる高さ '+tex("h'")+'（レールでつないだとき）</p><p>長さ '+tex("\\ell")+' の粗い面を往復で 2 回通るので '+tex("s=2\\ell")+'。</p><div class="qeq">'+tex("mgh'-mgh_0=-2\\mu' mg\\ell",true)+tex("h'=h_0-2\\mu'\\ell",true)+'</div><p class="live lh"></p><p>質量 '+tex("m")+' もばね定数 '+tex("k")+' も式に残らない。</p></div>'; }}
};
var CIRC = "①②③④⑤⑥⑦⑧⑨";
function secAddr(sid){ var d=DEFS[sid]; return (d.mode+1)+"-"+d.num; }
function secHTML(sid, first){ var d=DEFS[sid]; if(d.html) return d.html(sid);
  return '<article class="sec full" id="'+sid+'"><div class="sL"><div class="sechead"><span class="secnum">'+CIRC[d.mode]+'-'+d.num+'</span><h2>'+d.title+'</h2></div>'+
    '<div class="ctrls">'+(d.opts? '<div class="row1 row1b">'+d.opts+'</div>' : '')+'<div class="row2 pd" style="--c:'+d.sim.o.sliders.length+'">'+d.sliders+H_reset()+'</div></div>'+H_pdplay(first,d.sim.o)+H_pdstage(d.sim.o)+'</div>'+
    '<div class="kai"><div class="kaibar"><button type="button" class="kb" aria-expanded="false" data-p="0">解説<small>（クリックで開く）</small></button><button type="button" class="kb" aria-expanded="false" data-p="1">それぞれの物理について勉強する<small>（クリックで開く）</small></button></div><div class="kp sR" hidden><div class="qcard pdres" hidden><p class="qt">いまの結果</p><p class="pdmsg"></p></div>'+d.right()+'</div><div class="kp" hidden>'+studyHTML(d.study)+'</div></div></article>'; }
/* 動画：まんなかの再生ボタンを押すと、その場で始まる。自動では全画面にしない（千葉さん 2026-12-25）。再生が始まると右上に「全画面」ボタンを出す。全画面の ✕ は、全画面をやめるだけで再生は続ける。終わったら「もう一度再生」「戻る」をまんなかに出す。
   全画面にするのは動画だけでなく、まわりの枠（.vbox）ごと（全画面のままボタンを出すため）。iPhone は動画だけが全画面になるので、戻ったあとの画面にボタンが出る。
   「小球の視点の場合」：小球の後ろから追いかける動画に切りかえる（VIDEO.pov が true のときだけ出す） */
function H_video(P,src,alt,pov,P2){ return '<div class="vwrap"><div class="vbox" data-povposter="'+P2+'"><video playsinline preload="none" controlslist="nofullscreen" poster="'+P+'" src="'+src+'" data-main="'+src+'" data-pov="'+pov+'" aria-label="'+alt+'"></video><button type="button" class="vplay" aria-label="動画を再生する"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" fill="currentColor"/></svg></button><div class="vtap" aria-hidden="true"></div><p class="vload" role="status" hidden></p><div class="verr" hidden><p>動画を読みこめませんでした。</p><button type="button" class="vre">↻ もう一度読みこむ</button></div><button type="button" class="vfs">全画面</button><button type="button" class="vx" aria-label="全画面をやめる">✕</button><div class="vend" hidden><button type="button" class="vagain">↺ もう一度再生</button><button type="button" class="vback">戻る</button></div></div>'+(VIDEO.pov&&pov? '<div class="vpov"><button type="button" aria-pressed="false">小球の視点の場合</button></div>' : '')+'</div>'; }
function wireVideo(box){ var v=box.querySelector("video"), b=box.querySelector(".vplay"), end=box.querySelector(".vend"), pb=box.parentNode.querySelector(".vpov button"), d=document, P0=v.getAttribute("poster");
  var isFull=function(){ return d.fullscreenElement===box || d.webkitFullscreenElement===box; };
  var full=function(){ if(isFull()) return; try{ var r= box.requestFullscreen? box.requestFullscreen() : box.webkitRequestFullscreen? box.webkitRequestFullscreen() : v.webkitEnterFullscreen? v.webkitEnterFullscreen() : null; if(r && r.catch) r.catch(function(){}); }catch(e){} };
  var er=box.querySelector(".verr"), tp=-1e9, at=0;
  var play=function(){ tp=performance.now(); end.hidden=true; box.classList.add("on"); v.controls=true; var p=v.play(); if(p && p.catch) p.catch(function(){}); };
  var home=function(){ at=0; v.pause(); v.controls=false; end.hidden=true; box.classList.remove("on"); try{ if(isFull()) (d.exitFullscreen||d.webkitExitFullscreen).call(d); }catch(e){} v.load(); };
  b.addEventListener("click",play); box.querySelector(".vfs").addEventListener("click",full);
  /* 画面のどこを押しても、再生・一時停止。下の操作の帯だけは、そのまま使えるように空けてある（.vtap） */
  /* 再生を押した直後と、読みこみを待っている間は、もう一度押しても止めない（二度押しで、始まってすぐ止まっていた。2026-12-27） */
  box.querySelector(".vtap").addEventListener("click",function(){ if(v.paused) play(); else if(performance.now()-tp>700 && v.readyState>2) v.pause(); });
  box.querySelector(".vagain").addEventListener("click",function(){ v.currentTime=0; play(); });
  box.querySelector(".vback").addEventListener("click",home); box.querySelector(".vx").addEventListener("click",function(){ try{ (d.exitFullscreen||d.webkitExitFullscreen).call(d); }catch(e){} });
  v.addEventListener("ended",function(){ v.controls=false; end.hidden=false; if(v.webkitDisplayingFullscreen && v.webkitExitFullscreen) v.webkitExitFullscreen(); end.querySelector(".vagain").focus({preventScroll:true}); });
  /* 読みこみに失敗したら「もう一度読みこむ」を出す。押すと、止まった所から続ける */
  v.addEventListener("timeupdate",function(){ if(v.currentTime>0) at=v.currentTime; });
  var fail=function(){ b.hidden=true; end.hidden=true; v.controls=false; er.hidden=false; };
  v.addEventListener("error",fail); v.addEventListener("playing",function(){ if(!er.hidden){ er.hidden=true; v.controls=true; } });
  box.querySelector(".vre").addEventListener("click",function(){ var s=at; er.hidden=true; b.hidden=false; v.load(); if(s>0.5) v.addEventListener("loadedmetadata",function(){ v.currentTime=s; },{once:true}); play(); });
  /* 読みこみを待っている間は、どこまで読めたかを出す（止まったのか、待てばよいのかが分かるように。千葉さん 2026-12-25） */
  var L=box.querySelector(".vload"), tm=0, upd=function(){ var n=v.buffered.length, q=n&&v.duration? Math.round(v.buffered.end(n-1)/v.duration*100) : 0; L.textContent="動画を読みこみ中　"+q+"％"; }, off=function(){ clearInterval(tm); tm=0; L.hidden=true; };
  v.addEventListener("waiting",function(){ if(tm) return; var k=0, z=-1, still=0; tm=setInterval(function(){ if(++k<2) return; upd(); L.hidden=false;
    /* 途中で通信が切れると、エラーは出ずに黙って待ち続ける。10 秒間まったく読めなければ、「もう一度読みこむ」を出す */
    var n=v.buffered.length, q=n? v.buffered.end(n-1) : 0; if(q!==z){ z=q; still=performance.now(); } else if(performance.now()-still>10000){ off(); fail(); } },300); }); ["playing","pause","ended","emptied","error"].forEach(function(e){ v.addEventListener(e,off); });
  if(pb) pb.addEventListener("click",function(){ var on=pb.getAttribute("aria-pressed")!=="true"; pb.setAttribute("aria-pressed",on); pb.textContent=on? "もとの視点の場合" : "小球の視点の場合"; home(); at=0; er.hidden=true; b.hidden=false; v.src=on? v.dataset.pov : v.dataset.main; v.poster=on? (box.dataset.povposter||"") : P0; v.load(); }); }
function buildPage(){
  var atom='<svg class="atom" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#3ea0e0" stroke-width="2"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#7b5bd6" stroke-width="2" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#e07b18" stroke-width="2" transform="rotate(120 16 16)"/><circle cx="16" cy="16" r="3.6" fill="#5aa7ff"/></svg>';
  document.getElementById("hero").innerHTML =
    '<div class="hero-in"><div class="hero-top"><nav class="crumbs" aria-label="現在地"><a class="crumb-home" href="'+SITE_HOME+'" title="楽楽（らくらく）高校物理のトップページへ">'+atom+'<span>楽楽（らくらく）高校物理</span></a><span class="cs" aria-hidden="true">/</span><a class="crumb" href="'+SITE_HOME+'#sec-mechanics">力学</a><span class="cs" aria-hidden="true">/</span><span class="crumb now" aria-current="page">ピタゴラ装置</span><span class="kdot"></span><span class="en">Mechanical Energy</span></nav><div class="topbtns" role="group" aria-label="ページ全体の表示"><button id="btnTx" type="button"></button></div></div>'+
    '<h1 class="hero-title"><span class="t1"><span class="nb">ピタゴラ装置で学ぶ</span> <span class="nb">力学的エネルギー</span></span></h1>'+
    '<div class="introrow"><p class="lead2">高い所から出発した小球は、丘を越えても、宙返りをしても、空を飛んでも、ばねに跳ね返されても、最初の高さまで戻ってこられるだろうか。装置の形や、摩擦、反発係数を自分で変えて確かめよう。</p>'+
    '<button id="bToc" class="tocbtn" type="button" aria-haspopup="true" aria-expanded="false"><span class="ti" aria-hidden="true"></span>コンテンツ一覧</button></div><div id="tocpanel" class="tocpanel" hidden></div>'+'</div>';
  document.getElementById("tabs").innerHTML='<div class="tabs-in"><div class="navsite"><a class="navhome" href="'+SITE_HOME+'" aria-label="ホーム（楽楽高校物理のトップページ）" title="ホーム（楽楽高校物理のトップページ）"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.8 12 4l8.5 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></a><button class="navpages" id="bPages" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="siteDrawer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor"/></svg><span>ページ一覧</span></button></div>'+
    MODES.map(function(m,i){ return '<button class="tab" type="button" data-mode="'+m.id+'"><span class="tn">'+CIRC[i]+'</span><span class="tl">'+m.name+'</span></button>'; }).join("")+'</div><span class="tprog" aria-hidden="true"></span>';
  var h="", first=true;
  MODES.forEach(function(m,i){
    h+='<section class="mode" id="'+m.id+'"><header class="modehead"><div class="mh-num" aria-hidden="true"><span>'+(i+1)+'</span></div><div class="mh-body"><p class="mh-en">Chapter '+String(i+1).padStart(2,"0")+' — '+m.en+'</p><h2><span class="mh-c">'+CIRC[i]+'</span>'+m.name+'</h2></div></header>'+
       (m.secs.length<2? '' : '<div class="seclinks">'+m.secs.map(function(s){ return '<a href="#'+secAddr(s)+'" data-toc="'+s+'">'+CIRC[i]+'-'+DEFS[s].num+'　'+DEFS[s].title+'</a>'; }).join("")+'</div>')+(m.stage? m.stage() : '');
    m.secs.forEach(function(s){ h+=secHTML(s, first); first=false; }); h+='</section>'; });
  h+='<div class="card purpose"><p class="lead">このページの目的</p><ol><li>保存力だけが仕事をするとき、途中の形によらず力学的エネルギーが一定に保たれることを確かめる。</li><li>斜面の角やばね定数を変えても、谷底での速さと戻ってくる高さが変わらない理由を、式で説明できるようになる。</li><li>動摩擦力が仕事をすると、その仕事の分だけ力学的エネルギーが減ることを確かめる。</li><li>同じ質量の弾性衝突では速度がそっくり受け渡されること、宙返りできる条件、反発係数が 1 より小さいと戻れない理由を説明できるようになる。</li><li>二つの物体の運動で、運動量が保存される条件と力学的エネルギーが保存される条件を、別々に判断できるようになる。</li></ol></div>'+
    '<section class="card refs" aria-labelledby="refsTitle"><h2 id="refsTitle">本ページ作成のために参考にした WEB サイト</h2><p>このシミュレーションは、Eng Ntwali様の<a class="refurl" href="https://x.com/TheophileNm/status/2133451131606987157/video/1" target="_blank" rel="noopener">https://x.com/TheophileNm/status/2133451131606987157/video/1</a>の動画を参考に作成しました。</p></section><footer></footer>';
  document.getElementById("wrap").innerHTML=h;
  var tp=document.getElementById("tocpanel");
  tp.innerHTML='<div class="tochead"><b>コンテンツ一覧</b><button type="button" class="tocx" aria-label="閉じる">×</button></div>'+MODES.map(function(m,i){ return '<div class="tocmode">'+CIRC[i]+' '+m.name+'</div><ul>'+m.secs.map(function(s){ return '<li><a href="#'+secAddr(s)+'" data-toc="'+s+'">'+CIRC[i]+'-'+DEFS[s].num+' '+DEFS[s].title+'</a></li>'; }).join("")+'</ul>'; }).join("");
  var bT=document.getElementById("bToc"), closeToc=function(){ tp.hidden=true; bT.setAttribute("aria-expanded","false"); };
  bT.addEventListener("click", function(ev){ ev.stopPropagation(); tp.hidden=!tp.hidden; bT.setAttribute("aria-expanded", tp.hidden?"false":"true"); });
  tp.querySelector(".tocx").addEventListener("click", closeToc);
  document.addEventListener("click", function(ev){ if(!tp.hidden && !tp.contains(ev.target) && ev.target!==bT) closeToc(); });
  document.addEventListener("keydown", function(ev){ if(ev.key==="Escape") closeToc(); });
  document.querySelectorAll("a[data-toc]").forEach(function(a){ a.addEventListener("click", function(ev){ ev.preventDefault(); closeToc(); gotoSec(a.dataset.toc); }); });
  document.querySelectorAll(".kb").forEach(function(b){ b.addEventListener("click",function(){ var on=b.getAttribute("aria-expanded")!=="true"; b.setAttribute("aria-expanded",on); b.closest(".kai").querySelectorAll(".kp")[+b.dataset.p].hidden=!on; }); });
  document.querySelectorAll("#tabs .tab").forEach(function(b){ b.addEventListener("click", function(){ activateMode(b.dataset.mode); history.replaceState(null,"","#"+b.dataset.mode); window.scrollTo({top:contentTop(), behavior:"auto"}); }); });
  window.addEventListener("hashchange", function(){ gotoHash(); });
  document.querySelectorAll(".vbox").forEach(wireVideo); wireTx();
}
/* 説明を閉じる（2026-12-24）：熱力学のページの「式・考え方エリアを閉じる」と同じ形。右上のスイッチは全部のモード、③-1 の右上のスイッチはモード 3 だけ。
   右上を押すと、モード 3 も同じ向きにそろう。そのあと ③-1 のスイッチで、モード 3 だけを変えられる。はじめは OFF（説明を出す） */
var TXSW={all:false, m3:true};   /* m3＝③ の説明を隠しているか。ボタンは「説明を表示」で、はじめは OFF。押されるまで光らせる（千葉さん 2026-12-25） */
function syncTx(){ document.querySelectorAll(".btx3").forEach(function(t3){ t3.setAttribute("aria-pressed",TXSW.m3? "false" : "true"); t3.classList.toggle("on",!TXSW.m3); if(!TXSW.m3) t3.classList.remove("pushme"); }); [["btnTx",TXSW.all]].forEach(function(q){ var b=document.getElementById(q[0]); if(!b) return; b.innerHTML='<span class="sw" aria-hidden="true"><i></i></span><span class="swl">説明を閉じる</span><span class="swv">'+(q[1]? "ON" : "OFF")+'</span>'; b.setAttribute("aria-pressed",q[1]? "true" : "false"); b.classList.toggle("off",!q[1]); });
  document.body.classList.toggle("notx",TXSW.all); var m=document.getElementById("mode3"); if(m) m.classList.toggle("notx3",TXSW.m3); }
function wireTx(){ var a=document.getElementById("btnTx"); a.addEventListener("click",function(){ TXSW.all=TXSW.m3=!TXSW.all; syncTx(); setTimeout(redrawAll,30); }); document.querySelectorAll(".btx3").forEach(function(b){ b.addEventListener("click",function(){ TXSW.m3=!TXSW.m3; syncTx(); }); }); syncTx(); }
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
