/* =========================================================================
   83_chapter4.js：④ 章「おもしろ装置（ハイレベル）」（2026-12-24。はじめは ③「自由」）
   はじめに装置の全体（案 1「橋は間に合うか」）を Blender の動画（文字なし）で見せ、その下で、部分ごとの短い動く図と解説を交互に並べる。
   最後に、おまけの装置（案 4「いちばん下から始まる」）を置く。スライダーで変えるシミュレーションは置かない（千葉さん 2026-12-24）。
   動きは free/phys.js の計算、絵は free/scene.js（scene.bundle.js の SCENE3D.FREE）。3D を描く場所は 1 つだけで、いま見えている図に写す。
   ========================================================================= */
var FR = (function(){
  var F=null, cv=null, items=[], cur=null, last=0, W=0, H=0, on=false, NOMV=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches), M4=15.52032470703125;
  function eng(){ if(F||F===false) return F; try{ window.__M4=M4; cv=document.createElement("canvas"); F=SCENE3D.FREE.create(cv,true); }catch(e){ F=false; } return F; }
  function camAt(C,u){ if(C.length<2) return C[0]; u=u*u*(3-2*u); return C[0].map(function(v,i){ return v+(C[1][i]-v)*u; }); }
  function draw(q){ if(!eng()){ q.box.classList.add("nogl"); return; } var P=F.build(q.n); if(!q.P){ q.P=P; if(q.clip){ var k=q.clip(P.S); q.a=k.a; q.b=k.b; q.cam=k.cam; } else { q.a=P.t0; q.b=P.t1; } if(q.t===null) q.t= q.clip? q.a+(q.b-q.a)*(q.still||.5) : (q.still||q.a); }
    var w=q.box.clientWidth, h=q.box.clientHeight, pr=Math.min(1.75,window.devicePixelRatio||1); if(!w||!h) return; if(W!==w*pr||H!==h*pr){ W=w*pr; H=h*pr; F.size(w,h,pr); } if(q.cv.width!==cv.width||q.cv.height!==cv.height){ q.cv.width=cv.width; q.cv.height=cv.height; }
    F.look(q.view||"follow"); F.set(q.az||0,q.el||0); var t=Math.max(q.a,Math.min(q.b,q.t)); F.draw(t, q.cam? camAt(q.cam,(t-q.a)/(q.b-q.a)) : null); q.cv.getContext("2d").drawImage(cv,0,0); q.drawn=true; if(q.after) q.after(t,P); }
  function pick(){ var best=null, m=0.35; items.forEach(function(q){ if(q.play && q.vis>m){ m=q.vis; best=q; } }); return best; }
  function tick(n){ if(!on) return; requestAnimationFrame(tick); var dt=Math.min(.06,(n-last)/1000); last=n; if(document.hidden) return; items.forEach(function(q){ if(q.vis>0 && !q.drawn) draw(q); }); var q=pick(); if(!q) return; if(q.t===null) draw(q);
    if(q.clip){ if(q.hold>0){ q.hold-=dt; if(q.hold<=0) q.t=q.a; return; } q.t+=dt*q.rate; if(q.t>=q.b){ q.t=q.b; q.hold=.9; } } else { q.t+=dt*q.rate; if(q.t>=q.b){ q.t=q.b; q.play=false; q.end=true; } } draw(q); if(q.lab) q.lab(); }
  var io=("IntersectionObserver" in window)? new IntersectionObserver(function(es){ es.forEach(function(e){ var q=e.target._q; if(!q) return; q.vis=e.isIntersecting? e.intersectionRatio : 0; }); },{threshold:[0,.05,.35,.5,.65,.8,1]}) : null;
  function add(q){ q.t=null; q.vis=io?0:1; q.box._q=q; items.push(q); if(io) io.observe(q.box); return q; }
  function start(){ if(on) return; on=true; last=performance.now(); requestAnimationFrame(tick); }
  function stop(){ on=false; }
  window.addEventListener("resize",function(){ items.forEach(function(q){ q.drawn=false; }); });
  return { add:add, draw:draw, start:start, stop:stop, items:items, still:NOMV };
})();
/* 大きな図：▶ で始まる。時間のバー・速さ・追う／全体・全画面。ドラッグで向きを変えられる */
function F3_stage(id,n,label){ return '<figure class="f3st" id="'+id+'" data-n="'+n+'"><div class="f3box"><canvas role="img" aria-label="'+label+'"></canvas><p class="f3cap" aria-live="off"></p><button type="button" class="vplay" aria-label="動かす"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" fill="currentColor"/></svg></button><p class="f3no">この端末では、立体の図を表示できない。</p></div>'+
  '<div class="f3bar"><button type="button" class="f3go">▶ スタート</button><button type="button" class="f3rs">↺ はじめから</button><input type="range" min="0" max="1000" value="0" aria-label="時間"><span class="f3g" data-g="rate"><button type="button" data-v="1">1倍</button><button type="button" data-v="0.5" class="on">0.5倍</button><button type="button" data-v="0.2">0.2倍</button></span><span class="f3g" data-g="view"><button type="button" data-v="follow" class="on">追う</button><button type="button" data-v="all">全体</button></span><button type="button" class="f3fs">全画面</button></div></figure>'; }
function F3_wireStage(el){ var box=el.querySelector(".f3box"), rg=el.querySelector("input"), go=el.querySelector(".f3go"), big=el.querySelector(".vplay"), cap=el.querySelector(".f3cap"), fs=el.querySelector(".f3fs"), first=true;
  var q=FR.add({box:box,cv:box.querySelector("canvas"),n:+el.dataset.n,rate:.5,play:false,view:"follow",still:+el.dataset.n===1? 5.55 : 4.35,
    after:function(t,P){ var s=""; if(!first) P.cap.forEach(function(c){ if(t>=c[0]) s=c[1]; }); cap.textContent=s; cap.hidden=!s; rg.value=first? 0 : (t-P.t0)/(P.t1-P.t0)*1000; }});
  q.lab=function(){ go.textContent=q.play? "❚❚ 一時停止" : q.end? "▶ もう一度" : first? "▶ スタート" : "▶ つづき"; big.hidden=!first; };
  var toggle=function(){ if(first||q.end){ first=false; q.end=false; if(!q.P) FR.draw(q); q.t=q.a; q.play=true; } else q.play=!q.play; q.lab(); FR.draw(q); };
  go.addEventListener("click",toggle); big.addEventListener("click",toggle);
  el.querySelector(".f3rs").addEventListener("click",function(){ first=false; q.end=false; if(!q.P) FR.draw(q); q.t=q.a; q.play=false; q.lab(); FR.draw(q); });
  rg.addEventListener("input",function(){ first=false; q.end=false; q.play=false; if(!q.P) FR.draw(q); q.t=q.a+(q.b-q.a)*rg.value/1000; q.lab(); FR.draw(q); });
  el.querySelectorAll(".f3g").forEach(function(g){ g.querySelectorAll("button").forEach(function(b){ b.addEventListener("click",function(){ g.querySelectorAll("button").forEach(function(x){ x.classList.toggle("on",x===b); }); if(g.dataset.g==="rate") q.rate=+b.dataset.v; else { q.view=b.dataset.v; q.az=q.el=0; } FR.draw(q); }); }); });
  if(el.requestFullscreen) fs.addEventListener("click",function(){ if(document.fullscreenElement===el) document.exitFullscreen(); else { var r=el.requestFullscreen(); if(r&&r.catch) r.catch(function(){}); } }); else fs.hidden=true;
  var was=false; document.addEventListener("fullscreenchange",function(){ var now=document.fullscreenElement===el; if(!now && !was) return; was=now;   /* ほかの動画が全画面になったときは、何もしない */
    fs.textContent=document.fullscreenElement===el? "全画面をやめる" : "全画面"; setTimeout(function(){ FR.draw(q); },80); });
  var d=null; box.addEventListener("pointerdown",function(e){ if(e.target.closest("button")) return; d=[e.clientX,e.clientY]; box.setPointerCapture(e.pointerId); });
  box.addEventListener("pointermove",function(e){ if(!d) return; q.az=Math.max(-170,Math.min(170,(q.az||0)+(d[0]-e.clientX)*.3)); q.el=Math.max(-12,Math.min(70,(q.el||0)+(e.clientY-d[1])*.22)); d=[e.clientX,e.clientY]; if(!q.play) FR.draw(q); });
  ["pointerup","pointercancel"].forEach(function(k){ box.addEventListener(k,function(){ d=null; }); }); q.lab(); el._q=q; }
/* 部分ごとの短い図：見えている間、くり返し動く。押すと止まる */
var F3_CLIPS={
  same:{rate:.4,still:.62,f:function(S){ return {a:-.45,b:S.ev.hit5+.62,cam:[[1.45,1.15,5.9,17,-30],[1.9,.95,5.2,15,-22]]}; }},
  domino:{rate:.8,still:.62,f:function(S){ return {a:S.ev.hit5+.3,b:S.ev.floor+.25,cam:[[3.55,.55,2.9,13,8],[5.3,1.35,7.4,11,3]]}; }},
  bridge:{rate:.3,still:.72,f:function(S){ return {a:S.ev.race-.25,b:S.ev.box+.55,cam:[[S.gap[0]-.7,2.85,9.4,10,-2],[S.gap[0]+.2,2.95,9.4,10,-4]]}; }},
  race:{rate:.3,still:.6,f:function(S){ return {a:S.ev.race-.12,b:S.ev.race+1.3,cam:[[S.xR+1.6,S.y0+1.4,5.6,12,-12],[S.xR+2.4,S.y0+1.2,5.6,12,-12]]}; }},
  loop:{rate:.3,still:.55,f:function(S){ var R=S.race, e=R.log[3].off.t; return {a:S.ev.race+e-.75,b:S.ev.race+e+.95,cam:[[S.xR+R.xl+.1,S.y0+.95,4.7,8,-10],[S.xR+R.xl+.45,S.y0+.9,4.7,8,-10]]}; }},
  lever:{n:4,rate:.2,still:.62,f:function(S){ var x=S.dom[9].x+2.35; return {a:S.ev.top-.42,b:S.ev.top+.42,cam:[[x-.15,2.55,4.9,13,-6],[x+.1,2.55,4.9,13,-6]]}; }},
  tray:{n:4,rate:.4,still:.6,f:function(S){ var x=S.dom[9].x+2.35+S.race.W+.35; return {a:S.ev.race+S.race.log[1].end-.35,b:S.ev.hit5+.25,cam:[[x-.05,2.15,8.0,12,-6],[x+.35,2.15,8.0,12,-6]]}; }},
  hill:{rate:.5,still:.45,f:function(S){ var R=S.race; return {a:S.ev.race+R.log[1].hill-.25,b:S.ev.race+R.log[3].stop+.55,cam:[[S.xR+R.x3+.6,S.y0+.85,6.9,11,-6],[S.xR+R.x3+.1,S.y0+.8,6.9,11,-6]]}; }}
};
function F3_clip(k,cap){ return '<figure class="f3cl" data-clip="'+k+'"><div class="f3box"><canvas role="img" aria-label="'+cap+'"></canvas><button type="button" class="f3pp" aria-label="図を止める">❚❚</button><p class="f3no">この端末では、立体の図を表示できない。</p></div><figcaption>'+cap+'（'+F3_CLIPS[k].rate+' 倍で再生中）</figcaption></figure>'; }
function F3_sec(k,cap,body){ return function(sid){ var d=DEFS[sid]; return '<article class="sec full f3sec" id="'+sid+'"><div class="sechead"><span class="secnum">④-'+d.num+'</span><h2>'+d.title+'</h2></div>'+F3_clip(k,cap)+'<div class="f3tx">'+body()+'</div></article>'; }; }
var F3_NOSIM={o:{sliders:[]},init:function(root){ F3_init(root); },draw:function(){}};
function F3_def(id,num,title,html){ DEFS[id]={num:num,mode:3,title:title,sim:F3_NOSIM,html:html}; }
MODES.push({id:"mode4", name:"おもしろ装置（ハイレベル）", en:"A Machine of Our Own", secs:["s41","s42","s43","s44","s45","s46","s47"],
  stage:function(){ return '<div class="f3top"><h3>ドミノと橋</h3>'+'<figure class="mstage" id="f3main">'+H_video('data:image/jpeg;base64,/*__POSTER5__*/',VIDEO.src3,"五つの球、ドミノ、はね橋、宙返り、丘がつながった装置","","")+'</figure></div>'; }});
F3_def("s41",1,"ばらばらの高さから放した球が、同時に下に着く",F3_sec("same","ばらばらの高さから放した球が同時に下に着く",function(){ return '<p>高い所の球ほど、下までの道のりは長い。それでも五つは同時に着く。高い所ほど坂が急なので、早くから速くなるからだ。道のりの長さと速さが、ちょうどつり合う形になっている。この曲線を<b>サイクロイド</b>といい、転がる車輪の縁の一点が描く線をひっくり返した形をしている。</p><p>下で待つ止め板は重く、球が一つや二つ当たっても倒れない。三つ以上が同時に当たって、はじめて倒れる重さにした。球が同時に着くことで装置が動く。</p>'; }));
F3_def("s42",2,"小さな板が、大きな板を倒す",F3_sec("domino","高さ 5 cm の板から始まり、1.5 倍ずつ大きくなって、十枚目は 1.9 m になる",function(){ return '<p>立っている板は、はじめから重力による位置エネルギーをもっている。前の板は、それを放すきっかけを与えるだけでよい。だから、小さな板が自分より大きな板を倒せる。</p><p>縦・横・厚さがすべて 1.5 倍になると、質量は '+tex("1.5^3")+' 倍、重心の高さは 1.5 倍になる。位置エネルギー '+tex("mgh")+' は '+tex("1.5^4\\fallingdotseq 5")+' 倍だ。これを九回くり返すので、十枚目の板がもつ位置エネルギーは、一枚目の<b>約 220 万倍</b>になる。</p>'; }));
F3_def("s43",3,"ちょうど降りてくる橋",F3_sec("bridge","橋がおりきった 0.1 秒後に、先頭の箱がやってくる",function(){ return '<p>はね橋は、ひもで板につながっている。板が倒れるとひもがゆるみ、橋は自分の重さでおりてくる。一方、二階の仕切りは、別の板につながっている。板が倒れるとひもが引かれ、滑車を通って仕切りが上がる。</p><p>箱がすき間に着くまでの時間は、斜面の高さとレールの長さで決まる。この装置では、橋がおりた 0.1 秒後に箱が着くように、レールの長さを合わせた。仕切りが開くのが 0.1 秒より早まると、箱は橋に間に合わない。</p>'; }));
F3_def("s44",4,"形による運動の違い",F3_sec("race","質量の等しい箱・球・円柱・輪を、同じ高さから同時に放す",function(){ return '<p>高さが同じなので、はじめの位置エネルギー '+tex("mgH")+' はどれも等しい。箱は滑るだけなので、すべてが '+tex("\\tfrac{1}{2}mv^2")+' に変わる。ところが、転がる物は<b>回ることにもエネルギーを使う</b>。その分だけ、前へ進む速さは遅くなる。</p><p class="hatten3"><b>＜発展＞</b> 回転の運動エネルギーは、慣性モーメント '+tex("I")+' と角速度 '+tex("\\omega")+' を使って '+tex("\\tfrac{1}{2}I\\omega^2")+' と表される。大学で学ぶ内容だ。質量が外側に集まっているほど '+tex("I")+' は大きいので、輪が一番遅くなる。</p>'+
  '<div class="f3v">'+[["箱",7.03,"#3f7fb5"],["球",5.94,"#f2a900"],["円柱",5.74,"#8bc34a"],["輪",4.97,"#e4573d"]].map(function(r){ return '<div><span>'+r[0]+'</span><i style="width:'+(r[1]/7.03*100).toFixed(1)+'%;background:'+r[2]+'"></i><b>'+r[1].toFixed(2)+' m/s</b></div>'; }).join("")+'<p>斜面を下りきったときの速さ</p></div>'; }));
F3_def("s45",5,"レールを離れる輪",F3_sec("loop","箱・球・円柱は宙返りを回りきり、輪だけがてっぺんの手前で離れる",function(){ return '<p>宙返りの頂上でレールから離れないためには、'+tex("v^2\\geqq gr")+' の速さがいる。出発の高さが同じでも、転がる物は遅い。だから、回りきるのに必要な高さも物によって違う。箱は半径 '+tex("r")+' の 2.5 倍、球は 2.7 倍、円柱は 2.75 倍、輪は 3 倍だ。</p><p>この装置の出発点は、最下点から測って '+tex("r")+' の <b>2.8 倍</b>の高さにある。円柱までは足りて、輪だけが足りない。輪はてっぺんの手前でレールを離れ、反対側のレールにぶつかって、少し遅くなって出てくる。</p>'; }));
F3_def("s46",6,"つるつるの丘の上で、一瞬止まる輪",F3_sec("hill","輪は丘を越えられずに戻り、レールの上で止まる",function(){ return '<p>青い丘には摩擦がない。ここでは回転の速さを変える力がはたらかないので、<b>回る方に使ったエネルギーは、高さに変えられない。</b>箱・球・円柱は越えられるが、半分を回転に使っている輪は、途中までしか上がれずに戻ってくる。</p><p>戻った輪は、後ろ向きに進みながら、前向きに転がるときの向きに回り続けている。摩擦のあるレールに入ると、動摩擦力が、進む勢いと回る勢いを同時に減らす。</p><p class="hatten3"><b>＜発展＞</b> 輪は '+tex("I=mr^2")+' なので、進む勢い '+tex("mv")+' と回る勢い '+tex("I\\omega/r=mr\\omega")+' の大きさがちょうど等しい。二つは同時に 0 になり、輪はその場でぴたりと止まる。</p>'; }));
F3_def("s47",7,"おまけ　３段装置",function(sid){ return '<article class="sec full f3sec f3bonus" id="'+sid+'"><div class="sechead"><span class="secnum">④-7</span><h2>おまけ　３段装置</h2></div><p class="f3ld">上の装置のいとこです。</p>'+F3_stage("f3sub",4,"小さなドミノから始まり、大きな板が四つの物体を引き上げる装置")+'<div class="f3tx"><p>最後の板が倒れるときに失う位置エネルギーで、四つの物体をのせた台を引き上げる。板が床に着いたとき、台はまだ上向きに動いている。そこから先も上がっていき、出発点と同じ高さで、ちょうど速さが 0 になる。</p></div><div class="f3two">'+F3_clip('lever','台のうでがオレンジの棒に当たると、てこのように仕切りがはね上がる')+F3_clip('tray','三つそろうと受け皿の方が重くなって沈み、ひもが五つの球の仕切りを引き上げる')+'</div></article>'; });
function F3_init(root){ root.querySelectorAll(".f3cl").forEach(function(el){ var k=F3_CLIPS[el.dataset.clip], b=el.querySelector(".f3pp"), q=FR.add({box:el.querySelector(".f3box"),cv:el.querySelector("canvas"),n:k.n||1,rate:k.rate,clip:k.f,still:k.still,play:!FR.still}); var lab=function(){ b.textContent=q.play? "❚❚" : "▶"; b.setAttribute("aria-label",q.play? "図を止める" : "図を動かす"); }; b.addEventListener("click",function(){ q.play=!q.play; lab(); }); lab(); el._q=q; });
  root.querySelectorAll(".f3st").forEach(F3_wireStage);
  if(root.id==="s41"){ FR.start();
    /* 動画を再生している間は、下の図を描かない（動画をなめらかにするため） */
    var mv=document.querySelector("#f3main video"), vfull=function(){ var f=document.fullscreenElement||document.webkitFullscreenElement; return !!(f && f.classList.contains("vbox")); }; if(mv){ mv.addEventListener("play",FR.stop); ["pause","ended","emptied"].forEach(function(e){ mv.addEventListener(e,function(){ if(document.getElementById("mode4").classList.contains("on") && !vfull()) FR.start(); }); });
      /* 動画が全画面の間は、裏の図を動かさない。全画面をやめたとき、動画が止まっていれば動かす */
      ["fullscreenchange","webkitfullscreenchange"].forEach(function(e){ document.addEventListener(e,function(){ if(vfull()) FR.stop(); else if(mv.paused && document.getElementById("mode4").classList.contains("on")) FR.start(); }); }); }
    /* ④ のタブを開いたら（指やマウスをのせたときも）、動画を先に読みこみ始める。通信量を節約する設定のときはしない */
    var pre=function(){ var c=navigator.connection; if(mv && mv.preload==="none" && !(c && (c.saveData || /2g/.test(c.effectiveType||"")))) mv.preload="auto"; }, tb=document.querySelector('.tab[data-mode="mode4"]'); if(tb) ["pointerenter","pointerdown","focus"].forEach(function(e){ tb.addEventListener(e,pre); }); if(document.getElementById("mode4").classList.contains("on")) pre();
    /* ほかの章を見ている間は描かない */
    new MutationObserver(function(){ if(document.getElementById("mode4").classList.contains("on")){ FR.start(); pre(); } else FR.stop(); }).observe(document.getElementById("mode4"),{attributes:true,attributeFilter:["class"]}); } }
