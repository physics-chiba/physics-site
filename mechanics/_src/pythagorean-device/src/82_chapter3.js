/* =========================================================================
   82_chapter3.js：③ 章「２体運動と運動量保存」（2026-12-24）
   十二の短い 3D のアニメを 3×4 のカードに並べ、その下に、動く台の上のばねと円弧（固定あり・固定なし）を左右に並べる。
   運動は free/duo.js（元は conservation-quiz-basic.html と cart-spring-arc.html）。文字は図の中ではなくカードに書く。
   3D を描く場所は 1 つだけで、見えているカードに順に写す。
   ========================================================================= */
var DU = (function(){
  var F=null, cv=null, on=false, last=0, turn=0, slow=0, all=true, items=[], NOMV=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);
  function eng(){ if(F||F===false) return F; try{ cv=document.createElement("canvas"); F=SCENE3D.DUO.create(cv); }catch(e){ F=false; } return F; }
  function draw(q){ if(!eng()){ q.box.classList.add("nogl"); return; } var o=q.o||(q.o=F.get(q.k)); if(q.t===null) q.t=o.a+(o.b-o.a)*(q.still||.5); var w=q.box.clientWidth, h=q.box.clientHeight, pr=Math.min(1.75,window.devicePixelRatio||1); if(!w||!h) return;
    F.size(w,h,pr); F.draw(q.k,Math.min(o.b,q.t)); if(q.cv.width!==cv.width||q.cv.height!==cv.height){ q.cv.width=cv.width; q.cv.height=cv.height; } q.cv.getContext("2d").drawImage(cv,0,0); q.drawn=true; }
  /* 左右の台は同じ時計で動かす（group が同じものは、長い方が終わるまで待つ） */
  function step(q,dt){ var o=q.o; if(!o||!q.play) return false; if(q.t===null||q.fresh){ q.t=o.a; q.w=0; q.fresh=false; } if(o.loop){ q.t+=dt*o.rate; if(q.t>=o.b) q.t-=o.b-o.a; return true; }
    var end=q.g? Math.max.apply(null,items.filter(function(x){ return x.g===q.g&&x.o; }).map(function(x){ return x.o.b; })) : o.b; if(q.w>0){ q.w-=dt; if(q.w<=0){ q.t=o.a; q.w=0; return true; } return false; } q.t+=dt*o.rate; if(q.t>=end){ q.t=end; q.w=o.hold; } return true; }
  function tick(n){ if(!on) return; requestAnimationFrame(tick); if(n-last<30) return; var dt=Math.min(.08,(n-last)/1000); last=n; if(document.hidden) return; var t0=performance.now(), vis=items.filter(function(q){ return q.vis; }); vis.forEach(function(q){ if(!q.drawn) draw(q); });
    var L=vis.filter(function(q){ return step(q,dt); }); if(slow>1) L=L.filter(function(q,i){ return (i+turn)%slow===0; }); turn++; L.forEach(draw); var c=performance.now()-t0; slow= c>26? Math.min(4,Math.max(2,slow+1)) : c<9&&slow>1? slow-1 : slow; }                                  /* 重い端末では、1 回に描く数をへらす */
  var io=("IntersectionObserver" in window)? new IntersectionObserver(function(es){ es.forEach(function(e){ var q=e.target._q; if(q) q.vis=e.isIntersecting; }); },{rootMargin:"40px"}) : null;
  function add(q){ q.t=null; q.play=!NOMV; q.fresh=true; q.vis=!io; q.box._q=q; items.push(q); if(io) io.observe(q.box); return q; }
  function start(){ if(on) return; on=true; last=performance.now(); requestAnimationFrame(tick); }
  function stop(){ on=false; }
  function show(k,v){ if(!eng()) return; F.show[k]=v; items.forEach(function(q){ q.drawn=false; }); if(!on) items.forEach(function(q){ if(q.vis) draw(q); }); }
  function setAll(p){ all=p; items.forEach(function(q){ q.play=p; if(q.lab) q.lab(); }); }
  window.addEventListener("resize",function(){ items.forEach(function(q){ q.drawn=false; }); });
  return { add:add, draw:draw, start:start, stop:stop, items:items, setAll:setAll, show:show, still:NOMV };
})();
/* 文章は千葉さんが Excel で直したもの（2026-12-25）。何が保存するかは、文字ではなくマークで示す（意味は一番上の凡例） */
var D3_MK={ p:["運動量　保存",'<i class="mk mk-p" aria-hidden="true">p</i>'], h:["水平方向の運動量　保存",'<i class="mk mk-h" aria-hidden="true">p<b></b></i>'], e:["力学的エネルギー保存",'<i class="mk mk-e" aria-hidden="true">E</i>'] };
var D3_KIND={ both:"pe", mom:"p", hor:"he", ene:"e" };
var D3=[
  ["1","弾性衝突","both",.52,"赤は止まり、青が同じ速さで動き出す。質量が等しい弾性衝突では、このように速度が入れかわる。"],
  ["2","完全非弾性衝突","mom",.8,"黒いマジックテープでくっつき、一体になって進む。質量が等しいので、速さはぶつかる前の半分になる。力学的エネルギーは減少するが、運動量は保存されている。"],
  ["3","摩擦のある板の上を滑る物体","mom",.45,"摩擦力は上の物体を遅くし板を速くする。２体はやがて同じ速さになる。"],
  ["4","ばね付き物体の衝突","both",.42,"ばねが元に戻ると、速さが入れかわって離れる。つまり、A と同様に、質量が等しい弾性衝突なので速度が入れかわっている。"],
  ["5","分裂","both",.55,"縮んだばねが、２体を反対向きに押し出す。",1],
  ["6","2 次元の弾性衝突","both",.3,"斜めに当たると、向きも速さも変わる。それでも、運動量のベクトルの和は変わらず、重心速度も一定である。",2],
  ["8","斜面を滑り上がる運動","hor",.5,"摩擦がなく、水平方向には外力もない。小物体が最高点に来たとき、小物体と台の速度は等しくなる。"],
  ["7","斜め台を滑る物体","hor",.62,"水平方向には外力がないので、水平方向の運動量の和は 0 のまま。",1],
  ["9","木材に打ちこまれた弾丸","mom",.5,"弾丸は木材の中で遅くなり、木材は動き出す。最後は一体になって進む。"],
  ["14","ばねでつながれた 2 球（同じ質量）　同時に放す","both",.2,"左右に同じだけ引いて、同時に放す。二つはいつも逆向きに同じ速さで動き、重心は動かない。",1],
  ["16","ばねでつながれた 2 球（同じ質量）　片方を先に放す","both",.4,"右の球を押さえたまま、左の球を放す。その後右も放すと、重心が一定の速さで進む。質量が等しいので、二つの球は交互に一瞬止まる。",1],
  ["15","ばねでつながれた 2 球（違う質量）　片方を先に放す","both",.4,"右の球を押さえたまま、左の球を放す。その後右も放すと、伸び縮みしながら、重心が一定の速さで進む。",1]
];
function D3_card(k,title,kind,still,text,cm,g,sym){ var ks=D3_KIND[kind].split(""), lab=ks.map(function(q){ return D3_MK[q][0].replace("　","が").replace("ー保存","ーが保存"); }).join("、");
  return '<figure class="dcard"><div class="dh"><h3>'+(sym? '<b class="dsym">'+sym+'</b>' : '')+'<span>'+title.replace("（","<wbr>（")+'</span></h3><span class="dmk" role="img" aria-label="'+lab+'" title="'+lab+'">'+ks.map(function(q){ return D3_MK[q][1]; }).join("")+'</span></div><div class="dbox" data-k="'+k+'" data-still="'+still+'"'+(g? ' data-g="'+g+'"' : '')+'><canvas role="img" aria-label="'+title+'のアニメ"></canvas><button type="button" class="dpp" aria-label="'+title+'のアニメを止める">❚❚</button><p class="f3no">この端末では、立体の図を表示できない。</p></div>'+(text? '<figcaption>'+text+'</figcaption>' : '')+'</figure>'; }
function D3_legend(){ return '<div class="dleg">'+["p","h","e"].map(function(q){ return '<span>'+D3_MK[q][1]+D3_MK[q][0]+'</span>'; }).join("")+'</div>'; }
/* スイッチの列。③-1 の上と ③-2 の中に同じものを置き、どちらを押しても両方が変わる */
function D3_ctl(){ return '<div class="dctl">'+H_chk("vel","速度を表示",true)+H_chk("force","それぞれが及ぼしあう力を表示",false)+H_chk("cm","重心を表示",false)+'<button class="b chkb btx3 pushme" type="button">説明を表示</button><button type="button" class="dall">❚❚ 全部止める</button></div>'; }
var D3_SIM={o:{sliders:[]},init:function(root){ D3_init(root); },draw:function(){}};
MODES.push({id:"mode3", name:"２体運動と運動量保存", en:"Two Bodies and Momentum", secs:["s31","s32"],
  stage:function(){ return '<div class="dtop"><p class="dq">２物体全体について、運動量の合計は保存するでしょうか？力学的エネルギーの合計は？</p>'+D3_legend()+'</div>'; }});
DEFS.s31={num:1,mode:2,title:"２体運動",sim:D3_SIM,html:function(sid){ return '<article class="sec full dsec" id="'+sid+'"><div class="sechead"><span class="secnum">③-1</span><h2>２体運動</h2></div>'+D3_ctl()+'<div class="dgrid">'+D3.map(function(d,i){ return D3_card(d[0],d[1],d[2],d[3],d[4],d[5],null,"ABCDEFGHIJKL"[i]); }).join("")+'</div><p class="dnote"><span class="dn-f"><span class="dv dfa" aria-hidden="true"></span><span class="dv dfb" aria-hidden="true"></span>赤紫と紫の矢印は、それぞれが及ぼしあう力</span><span class="dn-c"><span class="dg" aria-hidden="true"></span>丸い印は重心　<span class="dv dvk" aria-hidden="true"></span>黒い矢印は重心速度（G と H は水平方向だけ）</span></p></article>'; }};
DEFS.s32={num:2,mode:2,title:"ばね付き台車",sim:D3_SIM,html:function(sid){ return '<article class="sec full dsec" id="'+sid+'"><div class="sechead"><span class="secnum">③-2</span><h2>ばね付き台車</h2></div><p class="dlead">ばねで小球を打ち出し、斜面と円弧を走らせる。違いは、台を床に固定したかどうか。詳しくはこちら。<a href="cart-spring-arc.html">動く台の上のばねと円弧面上の運動</a>　よく出るこの台上の運動を、数値を変えてシミュレーションできます。</p>'+D3_ctl()+'<div class="dgrid two">'+
  D3_card("fix","台を固定する","ene",.62,"床が台を押さえる力（外力）がはたらくので、小球の水平方向の運動量は変わっていく。力学的エネルギーは保存される。",0,"arc")+
  D3_card("free","台を固定しない","hor",.62,"水平方向は外力がはたらかないので、２体全体の水平方向の運動量の和は保存。最初止まっているので常に和は０で、小球が左へ動くと、台は右へ動く。力学的エネルギーは保存される。小球が円弧の真横に来た瞬間、台は一度止まる。",0,"arc")+'</div><p class="dnote"><span>小球と台の質量は等しく、摩擦はないとする。</span><span class="dn-f"><span class="dv dfa" aria-hidden="true"></span><span class="dv dfb" aria-hidden="true"></span>赤紫と紫の矢印は、それぞれが及ぼしあう力</span><span class="dn-c"><span class="dg" aria-hidden="true"></span>丸い印は重心　<span class="dv dvk" aria-hidden="true"></span>黒い矢印は重心速度（どちらも水平方向だけ）</span></p></article>'+
  '<section class="card dmore" aria-labelledby="dmoreT"><h2 id="dmoreT">詳しく勉強したい人は</h2><div class="dlinks"><a href="conservation-quiz-basic.html"><b>運動量保存則と力学的エネルギー保存則の適用範囲　基本編</b><span>入試基礎編。２体運動を問題と解説・グラフで学べるサイトです</span></a><a href="conservation-quiz-advanced.html"><b>運動量保存則と力学的エネルギー保存則の適用範囲　応用編</b><span>難関入試編。複雑な２体運動をまとめたサイトです</span></a></div></section>'; }};
function D3_init(root){ root.querySelectorAll(".dbox").forEach(function(el){ var b=el.querySelector(".dpp"), ti=b.getAttribute("aria-label").replace("を止める",""), q=DU.add({box:el,cv:el.querySelector("canvas"),k:el.dataset.k,still:+el.dataset.still,g:el.dataset.g||null}); if(DU.still) q.fresh=false;
    q.lab=function(){ b.textContent=q.play? "❚❚" : "▶"; b.setAttribute("aria-label",ti+(q.play? "を止める" : "を動かす")); }; b.addEventListener("click",function(){ var p=!q.play; DU.items.forEach(function(x){ if(x===q||(q.g&&x.g===q.g)){ x.play=p; x.lab(); } }); }); q.lab(); });
  if(root.id!=="s32") return;   /* 二つの節ができてから、スイッチをつなぐ */
  var m=document.getElementById("mode3"), all=function(q,f){ m.querySelectorAll(q).forEach(f); }, lab=function(){ var p=DU.items.some(function(q){ return q.play; }); all(".dall",function(b){ b.textContent=p? "❚❚ 全部止める" : "▶ 全部動かす"; }); };
  all(".dall",function(b){ b.addEventListener("click",function(){ DU.setAll(!DU.items.some(function(q){ return q.play; })); lab(); }); }); m.addEventListener("click",function(e){ if(e.target.closest(".dpp")) lab(); }); setTimeout(lab,0);
  var K={vel:["v","voff",true],force:["f","fon",false],cm:["c","con",false]};
  all(".dctl [data-chk]",function(b){ b.addEventListener("click",function(){ var k=b.dataset.chk, v=b.getAttribute("aria-pressed")!=="true", q=K[k]; all('.dctl [data-chk="'+k+'"]',function(x){ x.setAttribute("aria-pressed",v); x.classList.toggle("on",v); }); m.classList.toggle(q[1],q[2]? !v : v); DU.show(q[0],v); }); });
  DU.start(); new MutationObserver(function(){ if(m.classList.contains("on")) DU.start(); else DU.stop(); }).observe(m,{attributes:true,attributeFilter:["class"]}); }
