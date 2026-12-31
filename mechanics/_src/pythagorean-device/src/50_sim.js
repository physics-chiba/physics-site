/* =========================================================================
   50_sim.js：3D シミュレーションの共通のしくみ（モード 1・2 とも）
   ・運動は engine.solve() が最後まで計算したものを、時刻 t で読み出して置くだけ（時間バーでも同じ）
   ・描くのは、動いているとき・視点や値を変えたときだけ
   opt：{engine, two（モード 2 か）, friction, def, sliders, phase, msg, end, live}
   ========================================================================= */
var SIMS = [];
var VIEWS = { diag:{az:-26,el:17}, side:{az:0,el:1}, top:{az:0,el:86} };
function numU(x,d,u){ return fx(x,d)+' <small>'+u+'</small>'; }

function H_pdplay(first,o){
  return '<div class="pdplay"><button class="b play" type="button"'+(first? ' id="bPlay"' : '')+'>▶ スタート</button>'+
    '<span class="spdl">再生速度</span><span class="spd" role="group" aria-label="再生速度"><button type="button" data-r="1" aria-pressed="true">1倍</button><button type="button" data-r="0.5" aria-pressed="false">0.5</button><button type="button" data-r="0.25" aria-pressed="false">0.25</button></span>'+
    '<button class="b rst" type="button">↺ リセット</button><span class="slowg">'+(o.two? '<button class="slowb" type="button" data-slow="rod">棒の部分だけスローで見る</button>' : '')+'<button class="slowb" type="button" data-slow="spring">ばねの部分だけスローで見る</button></span>'+
    '<label class="tb"><span>時間</span><input type="range" min="0" max="1000" step="1" value="0" aria-label="時間"><output>0.00 s</output></label></div>';
}
function H_pdstage(o){
  return '<div class="pdrow"><div class="pdstage"><canvas class="gl" aria-label="'+o.aria+'"></canvas><canvas class="ov"></canvas><canvas class="eb"></canvas>'+
    '<button class="gbtn" type="button" aria-pressed="false" title="K・U・E を重ねた図を表示する"><span>グラフを表示</span></button>'+
    '<div class="pdview"><button class="b v on" type="button" data-v="diag">ななめ</button><button class="b v" type="button" data-v="side">横から</button><button class="b v" type="button" data-v="top">上から</button>'+
    H_chk("follow","小球を追う",true)+H_chk("guide","基準線を表示",true)+H_chk("vel","速度を表示",true)+H_chk("force","力を表示",false)+(o.bridge? H_chk("bridge","ジャンプの間をレールでつなぐ",false) : '')+'</div>'+
    '<div class="pdzoom sgs-host" role="group" aria-label="拡大と縮小"><span class="sgs-name">拡大</span><button type="button" class="stp" data-z="-1" aria-label="縮小">−</button><input type="range" min="-100" max="100" step="1" value="0" aria-label="拡大・縮小"><button type="button" class="stp" data-z="1" aria-label="拡大">＋</button></div>'+
    '<div class="pdmap" role="group" aria-label="コースのどこを見ているか"><button type="button" data-m="-1" aria-label="左を見る">◀</button><canvas></canvas><button type="button" data-m="1" aria-label="右を見る">▶</button></div></div>'+
    '<div class="pdgraph" hidden><p class="gt">'+tex("K")+'・'+tex("U")+'・'+tex("E")+' を重ねた図</p><canvas></canvas><p class="gl2"><span class="k">'+tex("K")+' 運動エネルギー</span><span class="u">'+tex("U")+' 位置エネルギー</span><span class="e">'+tex("E=K+U")+'</span><button type="button" class="grs">スケールをリセット</button></p></div></div>'+
    '<div class="pdeq" aria-live="off"><span class="ph"></span><span class="fm"></span><span class="nt"></span></div><div class="pdval"></div><p class="pdnote"></p><p class="pdnext" role="status"></p>';
}

function PdSim(id, opt){ this.id=id; this.o=opt; this.v=Object.assign({},opt.def); this.t=0; this.a=0; this.b=0; this.rate=1; this.state="idle"; this.view0="diag"; this.cam=Object.assign({},VIEWS[this.view0]); this.zoom=1; this.px=0; this.py=0; this.follow=true; this.lead=0; this.free=null; this.endUp=0; this.hd=1; this.showG=true; this.showV=true; this.showF=false; this.rod=null; this.dirty=true; SIMS.push(this); }
PdSim.prototype.init = function(root){
  var s=this, o=this.o; this.root=root; var q=function(x){ return root.querySelector(x); };
  this.stage=q(".pdstage"); this.gl=q("canvas.gl"); this.ov=q("canvas.ov"); this.eb=q("canvas.eb"); this.bPlay=q(".play"); this.tr=q(".tb input"); this.to=q(".tb output");
  this.ph=q(".pdeq .ph"); this.fm=q(".pdeq .fm"); this.nt=q(".pdeq .nt"); this.val=q(".pdval"); this.note=q(".pdnote"); this.next=q(".pdnext"); this.res=q(".pdres"); this.msg=q(".pdres .pdmsg"); this.gp=q(".pdgraph"); this.gb=q(".gbtn"); this.zr=q(".pdzoom input"); this.map=q(".pdmap canvas");
  try{ this.S=SCENE3D.create(this.stage,{hand:HANDSHAPE,keep:!!window.__KEEP}); }
  catch(e){ this.S=null; [this.gl,this.ov,this.eb,q(".pdview"),q(".pdzoom")].forEach(function(x){ x.hidden=true; }); this.stage.insertAdjacentHTML("beforeend",'<p class="pdnogl">このブラウザでは 3D の図を表示できません。別のブラウザ（Chrome・Edge・Safari の新しい版）で開いてください。</p>'); }
  /* 図の中の文字 */
  this.lab={}; [["bub","pdbub"],["h0",""],["zero","u"],["rough","r"],["end",""],["n0",""],["n1",""],["n2",""],["n3",""]].forEach(function(x){ var d=document.createElement("div"); d.className="pdlab "+x[1]; d.style.display="none"; s.stage.appendChild(d); s.lab[x[0]]=d; });
  this.lab.zero.innerHTML='基準面 '+tex("h=0"); if(o.two) ["振り子","1","2","3"].forEach(function(n,i){ var d=s.lab["n"+i]; d.textContent=n; if(i) d.classList.add("num"); });
  /* 値 */
  var J=function(t){ return '<small class="jn">（'+t+'）</small>'; };
  var cells=[["v","速さ "+tex("v"),""]].concat(o.two? [] : [["h","高さ "+tex("h"),""],["x","ばねの縮み "+tex("x"),""]],[["K",tex("K")+J(o.two? '運動：小球・振り子' : '運動エネルギー'),"k"]],o.two? [["Kr",tex("K")+J('運動：棒'),"k"]] : [],[["Ug",tex("U_g")+J('重力'),"u"],["Us",tex("U_k")+J('ばね'),"u"],["E",tex("E")+J('力学的エネルギー'),"e"]],o.friction? [["L","失われた分","l"]] : []);
  this.val.style.setProperty("--n",cells.length); this.val.innerHTML=cells.map(function(c){ return '<div class="'+c[2]+'">'+c[1]+'<b data-c="'+c[0]+'"></b></div>'; }).join(""); this.cell={}; this.val.querySelectorAll("b").forEach(function(b){ s.cell[b.dataset.c]=b; });
  /* スライダー */
  this.W={}; o.sliders.forEach(function(k){ var F={h0:function(x){ return fx(x,1)+" m"; }, th:function(x){ return fx(x,0)+"°"; }, phi:function(x){ return fx(x,0)+"°"; }, k:function(x){ return fx(x,0)+" N/m"; }, mu:function(x){ return fx(x,1); }, e:function(x){ return fx(x,1); }}[k];
    s.W[k]=wireSlider(root,k,F,function(x){ s.v[k]=x; s.changed(); }); });
  if(q('[data-chk="bridge"]')) this.cBridge=wireChk(root,"bridge",function(on){ s.v.bridge=on; s.changed(); });
  root.querySelectorAll('.slowb').forEach(function(b){ b.addEventListener("click",function(){ s.playSlow(b.dataset.slow); }); });
  this.cFollow=wireChk(root,"follow",function(on){ s.follow=on; s.free=null; s.lead=on && (s.t>s.a || s.state==="run")? 1 : 0; s.draw(); });
  this.cG=wireChk(root,"guide",function(on){ s.showG=on; s.draw(); });
  this.cVel=wireChk(root,"vel",function(on){ s.showV=on; s.draw(); }); this.cF=wireChk(root,"force",function(on){ s.showF=on; s.draw(); });
  /* 再生 */
  this.bPlay.addEventListener("click",function(){ s.toggle(); }); q(".rst").addEventListener("click",function(){ s.reset(); });
  root.querySelectorAll(".spd button").forEach(function(b){ b.addEventListener("click",function(){ s.setRate(+b.dataset.r); }); });
  this.tr.addEventListener("input",function(){ s.ensure(); s.stop(); s.endRod(); s.lead=1; s.t=s.a+(s.b-s.a)*(+s.tr.value)/1000; s.state=s.t>=s.b-1e-9? "done" : s.t>s.a? "pause" : "idle"; s.label(); s.draw(); });
  q(".resetall").addEventListener("click",function(){ s.stop(); s.endRod(); s.state="idle"; s.D=s.GD=null; s.dirty=true; s.t=s.a=0; s.v=Object.assign({},o.def); Object.keys(s.W).forEach(function(k){ s.W[k].set(s.v[k]); }); if(s.cBridge) s.cBridge.set(!!s.v.bridge);
    s.free=null; s.follow=true; s.cFollow.set(true); s.showG=true; s.cG.set(true); s.showV=true; s.cVel.set(true); s.showF=false; s.cF.set(false); s.setGraph(false); s.setRate(1); s.setView(s.view0,true); s.changed(); });
  /* グラフ */
  this.G2=new EGraph(this.gp.querySelector("canvas"),function(){ s.draw(); }); this.gb.addEventListener("click",function(){ s.setGraph(s.gp.hidden); s.draw(); }); q(".grs").addEventListener("click",function(){ s.G2.view=null; s.draw(); });
  /* 視点と拡大：1 本指・左ドラッグ＝回す、2 本指＝つまんで拡大・移動、右ドラッグ・Shift＋ドラッグ＝移動、左下のつまみ＝拡大 */
  root.querySelectorAll(".pdview .v").forEach(function(b){ b.addEventListener("click",function(){ s.setView(b.dataset.v); }); });
  var P={}, mode=null; var two=function(){ var k=Object.keys(P); return k.length>=2? [P[k[0]],P[k[1]]] : null; }, mid=function(a,b){ return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))}; };
  this.gl.addEventListener("contextmenu",function(ev){ ev.preventDefault(); });
  this.gl.addEventListener("pointerdown",function(ev){ P[ev.pointerId]={x:ev.clientX,y:ev.clientY}; mode=(ev.button===2||ev.shiftKey)? "pan" : "rot"; try{ s.gl.setPointerCapture(ev.pointerId); }catch(e){} s.gl.classList.add("drag"); ev.preventDefault(); });
  this.gl.addEventListener("pointermove",function(ev){ var p=P[ev.pointerId]; if(!p) return; var b4=two(), m0=b4&&mid(b4[0],b4[1]), dx=ev.clientX-p.x, dy=ev.clientY-p.y; p.x=ev.clientX; p.y=ev.clientY;
    if(m0){ var w=two(), m1=mid(w[0],w[1]), r=s.gl.getBoundingClientRect(); s.px+=m1.x-m0.x; s.py+=m1.y-m0.y; s.zoomAt(s.zoom*m1.d/m0.d, m1.x-r.left, m1.y-r.top); }
    else if(mode==="pan"){ s.px+=dx; s.py+=dy; s.clampPan(); s.draw(); }
    else { s.cam.az=((s.cam.az-dx*0.32+540)%360)-180; s.cam.el=clamp(s.cam.el+dy*0.26,1,88); s.markView(); s.draw(); } ev.preventDefault(); });
  var up=function(ev){ delete P[ev.pointerId]; if(!Object.keys(P).length) s.gl.classList.remove("drag"); }; this.gl.addEventListener("pointerup",up); this.gl.addEventListener("pointercancel",up);
  this.gl.addEventListener("wheel",function(ev){ if(!ev.ctrlKey) return; ev.preventDefault(); var r=s.gl.getBoundingClientRect(); s.zoomAt(s.zoom*Math.exp(-ev.deltaY*0.01),ev.clientX-r.left,ev.clientY-r.top); },{passive:false});   /* タッチパッドのピンチ（Ctrl つきで届く）だけ。ふつうのホイールでは変えない */
  this.zr.addEventListener("input",function(){ s.zoomAt(Math.pow(4,s.zr.value/100)); }); root.querySelectorAll(".pdzoom button").forEach(function(b){ b.addEventListener("click",function(){ s.zoomAt(s.zoom*(b.dataset.z>0? 1.25 : 0.8)); }); });
  this.initMap();
  onResize(this.stage,function(){ s.size(); s.draw(); }); window.addEventListener("resize",function(){ s.size(); s.draw(); });
  this.note.innerHTML=o.cond; this.size(); this.markView(); this.changed(); this.label();
};
PdSim.prototype.setGraph = function(on){ this.gp.hidden=!on; this.gb.setAttribute("aria-pressed",on); this.gb.firstChild.textContent=on? "グラフを隠す" : "グラフを表示"; this.root.querySelector(".pdrow").classList.toggle("g",on); this.size(); };
PdSim.prototype.clampPan = function(){ this.px=clamp(this.px,-this.w*this.zoom,this.w*this.zoom); this.py=clamp(this.py,-this.h*this.zoom,this.h*this.zoom); };
PdSim.prototype.zoomAt = function(z,x,y){ z=clamp(z,0.25,4); var cx=(this.w-this.bw-this.gw)/2, cy=this.h/2, k=z/this.zoom; if(x===undefined){ x=cx; y=cy; } this.px=(x-cx)-((x-cx)-this.px)*k; this.py=(y-cy)-((y-cy)-this.py)*k; this.zoom=z; this.zr.value=Math.log(z)/Math.log(4)*100; this.zr.style.setProperty("--p",((+this.zr.value+100)/2).toFixed(1)+"%"); this.clampPan(); this.draw(); };
PdSim.prototype.size = function(){
  var W=Math.floor(this.stage.clientWidth); if(!W) return; var full=this.root.querySelector(".pdrow").clientWidth, H=Math.round(clamp(Math.min(full*0.44, window.innerHeight-270), full<560? 290 : 260, 600));
  this.w=W; this.h=H; this.gl.style.height=H+"px"; if(this.S) this.S.resize(W,H,Math.min(this.lowQ? 1 : 1.75,window.devicePixelRatio||1));
  this.gw=full<560? 30 : 36; this.bw=full<560? 62 : 84; this.bh=Math.min(H-(window.innerWidth>640? 88 : 16),full<560? 200 : 330);   /* 右下のコースの図と重ならない長さ */
  var d=Math.min(2,window.devicePixelRatio||1), f=function(c,w,h){ c.width=w*d; c.height=h*d; c.style.width=w+"px"; c.style.height=h+"px"; c._w=w; c._h=h; }; f(this.eb,this.bw,this.bh); f(this.ov,W,H); this.ebd=d; this.eb.style.right=(this.gw+6)+"px"; this.gb.style.width=(this.gw-8)+"px"; this.gb.style.height=this.bh+"px";
  this.mw=full<560? 132 : 232; this.mh=full<560? 34 : 46; f(this.map,this.mw,this.mh);
};
/* 値が変わった：装置を組み直して、はじめに戻す（運動の計算は、いるときにする） */
PdSim.prototype.changed = function(){ this.stop(); this.endRod(); this.state="idle"; this.dirty=true; this.D=null; this.GD=null; this.t=this.a=0; this.lead=0; this.label();
  var s=this; if(this.pend) return; this.pend=true; requestAnimationFrame(function(){ s.pend=false; s.rebuild(); s.draw(); }); };
PdSim.prototype.rebuild = function(){ if(!this.dirty) return; this.dirty=false; var o=this.o; this.G=o.engine.build(this.v); if(this.S){ if(o.two) this.S.build2(this.G); else { this.S.build(this.G,{friction:o.friction}); this.S.trail([]); } } if(o.live) o.live(this); };
PdSim.prototype.ensure = function(){ this.rebuild(); if(!this.D){ var D=this.D=this.o.engine.solve(this.v); this.a=0; this.T=D.tEnd; this.loop=o_exact(this,D); this.b=this.loop? 2*D.tEnd : D.tEnd; this.shot=null; } return this.D; };
/* 最初の高さに戻ってきたときは、そのまま 2 回目へ続ける（同じ運動のくり返し）。lt＝いまの回の中の時刻 */
/* 1 回目の終わり（最初の高さに戻った瞬間）の前後 */
PdSim.prototype.turn = function(){ return this.state==="done" || (this.loop && Math.abs(this.t-this.T)<0.3); };
function o_exact(s,D){ return s.o.two? !!D.exact : !!D.ev.reached && !(s.v.mu>0); }
PdSim.prototype.lt = function(t){ if(t===undefined) t=this.t; return this.loop && t>this.T+1e-9? t-this.T : t; };
PdSim.prototype.now = function(){ if(this.o.two) this.ensure(); if(this.D) return this.o.engine.sample(this.D,this.lt());
  var p=this.G.T1.at(0), E=this.G.E0; return {x:p.x,y:p.y,z:p.z,nx:p.nx,ny:p.ny,vx:0,vy:0,vz:0,speed:0,xs:0,w:0,tag:"slope",back:false,t:0,s:0,K:0,Ug:E,Us:0,E:E,Wf:0,E0:E}; };
PdSim.prototype.setRate = function(r){ this.rate=r; this.root.querySelectorAll(".spd button").forEach(function(b){ b.setAttribute("aria-pressed", +b.dataset.r===r); }); if(this.w) this.draw(); };
PdSim.prototype.setView = function(k,quiet){ this.cam=Object.assign({},VIEWS[k]); this.zoom=1; this.px=this.py=0; this.zr.value=0; this.zr.style.setProperty("--p","50%"); this.markView(); if(!quiet) this.draw(); };
PdSim.prototype.markView = function(){ var c=this.cam; this.root.querySelectorAll(".pdview .v").forEach(function(b){ var V=VIEWS[b.dataset.v]; b.classList.toggle("on", Math.abs(V.az-c.az)<.5 && Math.abs(V.el-c.el)<.5); }); };
PdSim.prototype.label = function(){ var s=this.state; this.bPlay.innerHTML= s==="run"? "❚❚ 一時停止" : s==="pause"? "▶ 再開" : s==="done"? "▶ 最初から" : "▶ スタート"; this.bPlay.classList.toggle("pglow", s!=="run"); };
PdSim.prototype.stop = function(){ cancelAnimationFrame(this.raf); };
PdSim.prototype.reset = function(){ this.stop(); this.endRod(); this.t=this.a; this.lead=0; if(this.follow) this.free=null; this.state="idle"; this.label(); this.draw(); };
PdSim.prototype.pause = function(){ this.stop(); this.state="pause"; this.label(); };
/* 棒の部分・ばねの部分だけ、横の近くから 1/10 の速さで見る。終わったら一時停止し、▶ 再開で元の視点と速さに戻る */
PdSim.prototype.factor = function(){ return this.rod && this.state!=="done" ? 0.1 : 1; };
PdSim.prototype.playSlow = function(kind){ this.endRod(); var D=this.ensure(), G=this.G, E=this.o.engine, two=this.o.two, s=this, w;
  if(kind==="rod"){ var R=D.ev.filter(function(q){ return q.kind==="rod"; }); if(!R.length){ toast(this.stage,"この設定では、小球が棒まで届かない。"); return; }
    var h4=R.filter(function(q){ return q.a===2; })[0], fl=D.ev.filter(function(q){ return q.kind==="fall" && q.a===1; })[0];
    w={a:R[0].t-0.14, b:Math.max(h4? h4.t+0.16 : R[0].t+0.6, fl? fl.t+0.4 : 0), h4:h4, h3:R[0], fl:fl, fc:{x:G.xp,y:G.C.py+0.57,z:G.z}, zm:1.6}; }
  else { var a=two? (D.ev.filter(function(q){ return q.kind==="spring"; })[0]||{}).t : D.ev.tSpring; if(a===undefined){ toast(this.stage,"この設定では、小球がばねまで届かない。"); return; }
    var e=a+0.002, xm=0, q; while(e<D.tEnd && (q=E.sample(D,e)).xs>0){ xm=Math.max(xm,q.xs); e+=0.001; }
    w={a:a-0.09, b:e+0.10, xm:xm, dt:e-a, v:E.sample(D,a-0.002).speed, fc:{x:G.xSpring+0.35,y:(two? G.pS.y-0.2 : 0)+0.22,z:G.z}, zm:1.9}; }
  this.stop(); this.rod=Object.assign(w,{kind:kind, b:Math.min(w.b,this.b), cam:Object.assign({},this.cam), zoom:this.zoom, px:this.px, py:this.py}); this.cam=Object.assign({},VIEWS.side); this.zoom=1; this.px=this.py=0; this.markView(); this.t=this.rod.a; this.state="idle"; this.toggle(); };
/* はじめに物体を放す手。hd＝手が来てつまむまで（0〜1）、そのあとは時刻 t で決まる（開いて、上へ引っこむ）。{x,y,z,op（0 つまむ〜1 開く）,away（離れている長さ）} */
var NOMOVE = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
PdSim.prototype.handNow = function(){ var S=function(x){ x=clamp(x,0,1); return x*x*(3-2*x); }, t=this.t, G=this.G, p, th; if(this.rod || NOMOVE) return null;
  if(t<=this.a+1e-9){ if(this.state!=="run" && this.state!=="pause") return null; } else if(t>1.9) return null;
  if(this.o.two){ th=-this.v.phi*Math.PI/180; p={x:G.xb+G.C.Lp*Math.sin(th),y:G.yp-G.C.Lp*Math.cos(th),z:0}; } else p=G.T1.at(0);
  return t<=this.a+1e-9? {x:p.x,y:p.y,z:p.z,op:1-S((this.hd-0.42)/0.25),away:2.8*(1-S(this.hd/0.55))} : {x:p.x,y:p.y,z:p.z,op:S(t/0.3),away:3.4*S((t-0.16)/1.5)}; };
PdSim.prototype.endRod = function(){ var w=this.rod; if(!w) return; this.rod=null; this.cam=w.cam; this.zoom=w.zoom; this.px=w.px; this.py=w.py; this.markView(); };
function toast(host,text){ var el=host.querySelector(":scope > .toast"); if(!el){ el=document.createElement("div"); el.className="toast"; el.setAttribute("role","status"); host.appendChild(el); } el.textContent=text; el.classList.remove("show"); void el.offsetWidth; el.classList.add("show"); clearTimeout(el._tm); el._tm=setTimeout(function(){ el.classList.remove("show"); },2600); }
PdSim.prototype.toggle = function(){
  if(this.state==="run"){ this.pause(); return; }
  var s=this; SIMS.forEach(function(x){ if(x!==s && x.state==="run") x.pause(); });
  this.ensure(); if(this.rod && this.rod.end) this.endRod(); if(this.state==="done") this.t=this.a; if(this.state!=="pause") this.hd=this.t<=this.a+1e-9 && !this.rod && !NOMOVE? 0 : 1; this.state="run"; if(this.follow && this.free){ this.free=null; if(this.t>this.a) this.lead=1; } if(!this.follow || this.rod) this.lead=1; this.label();
  var bar=this.root.querySelector(".pdplay"); window.scrollTo({top:window.pageYOffset+bar.getBoundingClientRect().top-tabbarH()-8, behavior:"auto"});
  var last=0, slow=0, n=0;
  var loop=function(ts){ if(s.state!=="run") return; var raw=last? (ts-last)/1000 : 0; last=ts;
    if(raw>0 && !s.lowQ){ n++; if(raw>0.042) slow++; if(n>=40){ if(slow>24){ s.lowQ=true; if(s.S){ s.S.setShadow(false); s.size(); } } n=slow=0; } }   /* 遅い端末では、影と細かさを落とす */
    if(s.lead<1 || s.hd<1){ s.lead=Math.min(1,s.lead+Math.min(0.06,raw)/0.9); s.hd=Math.min(1,s.hd+Math.min(0.06,raw)/1.3); s.draw(); s.raf=requestAnimationFrame(loop); return; }   /* 先にカメラが場面へ寄り、手が物体をつまむ。手を放すと動き出す */
    var lim=s.rod? s.rod.b : s.b; s.t=Math.min(lim, s.t+Math.min(0.06,raw)*s.rate*s.factor()); if(s.rod && s.t>=lim-1e-9){ s.rod.end=true; s.state="pause"; s.label(); } else if(s.t>=s.b-1e-9){ s.state="done"; s.label(); }
    s.draw(); if(s.state==="run") s.raf=requestAnimationFrame(loop); };
  this.raf=requestAnimationFrame(loop);
};
/* いまカメラが見る点（34_camera.js）。free＝コースの図で選んだ所を見ている */
PdSim.prototype.shotNow = function(){ var D=this.ensure(), nar=(this.w-this.bw-this.gw)<430; if(!this.shot || this.shotN!==nar){ this.shot=CAMPLAN.plan(D,this.o.engine.sample,!!this.o.two,nar); this.shotN=nar; }
  var p=this.free? {x:this.free.x,y:0.95,z:0.45} : this.shot.at(this.lt()); p.vis=this.shot.vis; p.need=this.shot.need; if(!this.o.two && !this.free) p.y+=this.G.hill.h-2.95;   /* ページでは上にボタンが並ぶので、丘の頂上の小球と重ならないように少し上を見る（動画は下に式の行があるので上げない） */
  if(this.endUp>0 && !this.free){ var H=this.topH(), k=this.endUp, V=Math.max(p.vis,H+2.6); k=k*k*(3-2*k); p.y+=(Math.max(p.y,H/2+0.12)-p.y)*k; p.vis+=(V-p.vis)*k; } return p; };
PdSim.prototype.topH = function(){ var G=this.G; return this.o.two? G.yp-G.C.Lp*Math.cos(this.v.phi*Math.PI/180) : this.v.h0; };
/* 「最初の高さには戻らない」と出すときは、どの向きから見ていても最初の高さの線を出し、線が入るまで 1.2 秒かけてゆっくりひく */
PdSim.prototype.endLine = function(q){ var s=this, lost=this.state==="done" && this.D && this.o.end(this,q).bub; if(!lost){ this.endUp=0; return; } if(this.endUp>0) return; this.endUp=0.001; var t0=0;
  var go=function(ts){ if(!(s.endUp>0)) return; if(!t0) t0=ts; s.endUp=Math.min(1,Math.max(0.001,(ts-t0)/1200)); s.draw(); if(s.endUp<1) requestAnimationFrame(go); }; requestAnimationFrame(go); };
/* 基準線は、横から（ほぼ横から）見ているときだけ描く。斜めや上からだと、高さの線に見えないため */
PdSim.prototype.guideOn = function(){ return this.showG && Math.abs(Math.sin(this.cam.az*Math.PI/180))<0.18 && this.cam.el<=10; };
/* コース全体の図：いま見えている範囲（枠）と主役の小球。枠のドラッグ・◀▶ で、カメラを左右に平行移動する */
PdSim.prototype.mapX = function(){ var G=this.G, a=this.o.two? G.xb-G.C.Lp-0.4 : -0.6, b=G.xWall+0.5; return {a:a,b:b,k:(this.mw-8)/(b-a)}; };
PdSim.prototype.setFree = function(x){ var m=this.mapX(); if(this.rod) this.endRod(); if(this.state==="run" && this.follow){ this.follow=false; this.cFollow.set(false); } this.px=this.py=0; this.free={x:clamp(x,m.a+1,m.b-1)}; if(this.state!=="run") this.draw(); };
PdSim.prototype.viewX = function(){ return this.free? this.free.x : this.vr? (this.vr[0]+this.vr[1])/2 : 0; };
PdSim.prototype.initMap = function(){ var s=this, c=this.map, g=null, tw=0;
  var X=function(ev){ var r=c.getBoundingClientRect(), m=s.mapX(); return m.a+((ev.clientX-r.left)/r.width*s.mw-4)/m.k; };
  c.addEventListener("pointerdown",function(ev){ cancelAnimationFrame(tw); var x=X(ev), w=s.vr||[0,0], all=!s.free && !(s.follow && s.lead>0); g=!all && x>w[0] && x<w[1]? s.viewX()-x : 0; try{ c.setPointerCapture(ev.pointerId); }catch(e){} s.setFree(x+g); ev.preventDefault(); });
  c.addEventListener("pointermove",function(ev){ if(g===null) return; s.setFree(X(ev)+g); ev.preventDefault(); });
  var up=function(){ g=null; }; c.addEventListener("pointerup",up); c.addEventListener("pointercancel",up);
  this.root.querySelectorAll(".pdmap button").forEach(function(b){ b.addEventListener("click",function(){ cancelAnimationFrame(tw); var x0=s.viewX(), m=s.mapX(), x1=clamp(x0+3*b.dataset.m,m.a+1,m.b-1), t0=0; var go=function(ts){ if(!t0) t0=ts; var u=Math.min(1,(ts-t0)/280); s.setFree(x0+(x1-x0)*u*(2-u)); if(u<1) tw=requestAnimationFrame(go); }; tw=requestAnimationFrame(go); }); }); };
PdSim.prototype.drawMap = function(q){ var c=this.map.getContext("2d"), G=this.G, two=this.o.two, m=this.mapX(), w=this.mw, h=this.mh, S=this.S, XR=this.w-this.bw-this.gw-10, i, lo=null, hi=null, X=function(x){ return 4+(x-m.a)*m.k; }, yb=h-(two? 13 : 9), ky=Math.min(m.k,(yb-4)/((two? G.yp : this.v.h0)+0.1)), Y=function(y){ return yb-y*ky; };
  for(i=0;i<=80;i++){ var x=m.a+(m.b-m.a)*i/80, P=S.project(x,0.4,0.45); if(P.ok && P.x>=0 && P.x<=XR){ if(lo===null) lo=x; hi=x; } } this.vr=lo===null? null : [lo,hi];
  c.setTransform(this.ebd,0,0,this.ebd,0,0); c.clearRect(0,0,w,h); if(this.vr){ c.fillStyle="rgba(224,123,24,.16)"; c.strokeStyle="#e07b18"; c.lineWidth=2; c.beginPath(); c.rect(Math.max(1,X(lo)),1,Math.min(w-1,X(hi))-Math.max(1,X(lo)),h-2); c.fill(); c.stroke(); }
  c.strokeStyle="#38475a"; c.lineWidth=1.6; c.lineJoin="round"; var line=function(T,n,b){ c.beginPath(); for(var i=0;i<=n;i++){ var p=T.at((b||T.len)*i/n); if(i) c.lineTo(X(p.x),Y(p.y)); else c.moveTo(X(p.x),Y(p.y)); } c.stroke(); };
  if(two){ var T=G.T, C=G.C, xl=G.xP; line(T,220,G.sJ[0]); c.save(); c.setLineDash([2,2]); c.lineWidth=1; line(T.segs[T.st.indexOf(G.sJ[0])],20); c.restore(); c.fillStyle="#b9b2a5"; c.fillRect(X(xl),Y(C.H-.15),(G.xe-xl)*m.k,h-3-Y(C.H-.15)); c.fillRect(X(G.xp+C.Xe),Y(C.H-.15),(G.U.at(G.sD).x-G.xp-C.Xe)*m.k,h-3-Y(C.H-.15)); line({len:G.U.len-G.sD,at:function(s){ return G.U.at(G.sD+s); }},16); c.lineWidth=1; c.beginPath(); c.moveTo(X(G.xb),Y(0)); c.lineTo(X(G.xb),Y(G.yp)); c.lineTo(X(q.P.x),Y(q.P.y)); c.stroke(); c.fillStyle="#4b6178"; c.beginPath(); c.arc(X(q.P.x),Y(q.P.y),2.6,0,7); c.fill(); }
  else { line(G.T1,200); line(G.T2,160); c.save(); if(!this.v.bridge){ c.setLineDash([3,3]); c.lineWidth=1; } line(G.bridgeSeg,24); c.restore(); }
  c.fillStyle="#6b7480"; c.fillRect(X(G.xWall+.1),Y((two? G.U.at(G.U.len).y : 0)+.7),2.5,.9*ky+2); c.fillStyle="#f2a900"; c.strokeStyle="#7a5200"; c.lineWidth=1; c.beginPath(); c.arc(X(q.x),Y(q.y),3.6,0,7); c.fill(); c.stroke(); };
/* 主役の物体にはたらく力。大きさは mg の何倍か */
PdSim.prototype.forces = function(q){ var g=9.8, R=0.15, F=[], o=this.o, D=this.G, s=this; if(q.tag==="rod") return []; F.push({k:"mg",parts:[["mg",true]],p:[q.x,q.y],d:[0,-1],mag:1});
  if(q.tag==="pend"){ var L=D.C.Lp; F.push({k:"S",parts:[["S",true]],p:[q.x+q.nx*R,q.y+q.ny*R],d:[q.nx,q.ny],mag:Math.max(0,q.ny+q.speed*q.speed/g/L)}); return F; }
  if(q.air) return F; if(q.tag==="pit"||q.tag==="short"||q.tag==="rest"){ F.push({k:"N",parts:[["N",true]],p:[q.x,q.y-R],d:[0,1],mag:1}); return F; }
  var T=o.two? (q.main===3? D.U : D.T) : (this.D? (this.D.pieces.filter(function(p){ return p.kind==="track" && s.lt()<=p.t[p.t.length-1]+1e-9; })[0]||{}).T : D.T1); if(!T) T=D.T1; var sq=o.two? q.b[q.main-1].s : q.s, h=1e-3, a=T.at(clamp(sq-h,0,T.len)), b=T.at(clamp(sq+h,0,T.len)), ds=Math.min(T.len,sq+h)-Math.max(0,sq-h);
  var N=q.ny+q.speed*q.speed*((b.tx-a.tx)*q.nx+(b.ty-a.ty)*q.ny)/ds/g; if(q.tag==="bridge" && N<0.02) N=0; F.push({k:"N",parts:[["N",true]],p:[q.x-q.nx*R,q.y-q.ny*R],d:[q.nx,q.ny],mag:Math.max(0,N)});
  if(q.tag==="rough" && this.v.mu>0 && q.speed>0) F.push({k:"fr",parts:[["μ′N",true]],p:[q.x,q.y-R],d:[-Math.sign(q.vx),0],mag:this.v.mu*Math.max(0,N)}); if(q.xs>0) F.push({k:"k",parts:[["kx",true]],p:[q.x+q.ny*R,q.y-q.nx*R],d:[-q.ny,q.nx],mag:this.v.k*q.xs/g}); return F; };
PdSim.prototype.draw = function(){
  if(!this.root || !this.w || !this.root.offsetParent) return; if(this.dirty) this.rebuild();
  var q=this.now(), D=this.D, S=this.S, G=this.G, s=this, o=this.o;
  this.endLine(q);
  if(S){
    S.hand(this.handNow(),!!o.two); if(o.two) S.pose2(q); else { S.pose(q);
      var tr=[]; if(D && o.friction && !this.v.bridge && !D.ev.reached) D.pieces.forEach(function(p){ if(p.kind==="air" && p.back) for(var a=p.t0;a<=Math.min(p.t1,s.t);a+=0.03) tr.push(PHY.sample(D,a)); }); S.trail(tr); }
    var u=this.follow? this.lead : 0, fc=this.free || (u>0 && !this.rod)? this.shotNow() : null, zm=this.zoom; u=this.free? 1 : u*u*(3-2*u); if(this.rod){ u=1; fc=this.rod.fc; zm*=this.rod.zm; }
    this.cam.padR=this.bw+this.gw+14; this.cam.padL=this.w<560? 6 : 26; this.cam.zoom=zm; this.cam.px=this.px; this.cam.py=this.py; S.view(this.cam,fc,u); S.setGuides(this.guideOn() || this.endUp>0, this.guideOn()); S.render(); this.drawMap(q); this.labels(q);
    var v=this.ov.getContext("2d"); v.setTransform(this.ebd,0,0,this.ebd,0,0); v.clearRect(0,0,this.w,this.h); drawVectors(v,q,this.showF? this.forces(q) : null,this.showV && this.lab.bub.style.display==="none",S.project,0.15);
    var c=this.eb.getContext("2d"); c.setTransform(this.ebd,0,0,this.ebd,0,0); c.clearRect(0,0,this.bw,this.bh); energyBar(c,this.bw/2-18,14,this.bh-24,30,q,G.E0*1.05,o.friction? G.E0 : undefined);
  }
  if(!this.gp.hidden){ this.ensure(); var tT=o.oneway && this.loop && this.D.ev.tTurn;   /* ①-1：帰りは行きの逆をたどるので、グラフは片道分だけ。帰りは、いまの位置の縦線が逆向きに進む（千葉さん 2026-12-25） */
    if(!this.GD){ var gb=tT || this.b, d=this.GD={t:[],K:[],U:[],E:[],E0:G.E0,T:gb-this.a,xl:tT? "行きの t〔s〕" : ""}, M=this.loop && !tT? 1400 : 700; for(var i=0;i<=M;i++){ var tg=this.a+(gb-this.a)*i/M, p=o.engine.sample(this.D,this.lt(tg)); d.t.push(tg-this.a); d.K.push(p.K+(p.Kr||0)); d.U.push(p.Ug+p.Us); d.E.push(p.E); } }
    var tn=this.t; if(tT){ tn=this.lt(); if(tn>tT) tn=tT*Math.max(0,this.T-tn)/(this.T-tT); }
    this.GD.now={t:tn-this.a,K:q.K+(q.Kr||0),U:q.Ug+q.Us,E:q.E}; var gw=this.gp.clientWidth-20; this.G2.draw(this.GD,gw,Math.max(170,(this.gp.offsetTop===this.stage.offsetTop? this.h : 270)-86)); }
  var ph=o.phase(this,q), key=ph.join("|"); if(this._k!==key){ this._k=key; this.ph.textContent=ph[0]; this.fm.innerHTML=tex(ph[1]); }
  var f=this.factor()*this.rate, nt=[]; if(this.showF) nt.push('長い力の矢印は途中を省き、'+tex("mg")+' の何倍かを書いてある'); if(this.loop && this.t>this.T+1e-9) nt.push('2 回目'); if(f<1) nt.push('約 1/'+Math.round(1/f)+' の速さ'); nt=nt.join("　"); if(this._n!==nt){ this._n=nt; this.nt.innerHTML=nt; }
  var C=this.cell, set=function(k,h){ if(C[k] && C[k]._h!==h){ C[k]._h=h; C[k].innerHTML=h; } };
  set("v",numU(this.loop && this.state==="done"? 0 : q.speed,2,"m/s")); if(!o.two){ set("h",numU(q.y,2,"m")); set("x",numU(q.xs,2,"m")); } else set("Kr",numU(q.Kr,1,"J")); set("K",numU(q.K,1,"J")); set("Ug",numU(q.Ug,1,"J")); set("Us",numU(q.Us,1,"J")); set("E",numU(q.E,1,"J")); set("L",numU(Math.max(0,G.E0-q.E),1,"J"));
  var tt=this.t-this.a, TT=this.b-this.a; this.to.textContent=fx(tt,2)+" s"; if(document.activeElement!==this.tr || this.state==="run") this.tr.value=TT>0? tt/TT*1000 : 0; this.tr.style.setProperty("--p",(TT>0? tt/TT*100 : 0).toFixed(1)+"%");
  if(this.cBridge) this.root.querySelector('[data-chk="bridge"]').classList.toggle("pushme", this.state==="done" && !this.v.bridge && this.v.mu>0);
  var m=o.msg(this,q), nx=(this.rod? (this.rod.end? '「再開」を押すと、続きがふつうの速さで動く。' : '') : o.next(this))||''; if(this._m!==m){ this._m=m; this.msg.innerHTML=m; this.res.hidden=!m; } if(this._x!==nx){ this._x=nx; this.next.innerHTML=nx? '<span>'+nx+'</span>' : ''; }
};
/* 3D の点に、文字を重ねる。操作ボタン・縦バーの下や、図の外に来るものは出さない */
PdSim.prototype.labels = function(q){
  var S=this.S, G=this.G, L=this.lab, s=this, o=this.o, W=this.w, H=this.h, vb=this.root.querySelector(".pdview"), fl=getComputedStyle(vb).position==="static", vh=fl? 0 : vb.offsetHeight+12, vw=fl? 0 : vb.offsetWidth+12, XR=W-this.bw-this.gw-12, used=[], mp=this.root.querySelector(".pdmap"), mw=mp.offsetWidth, mh=mp.offsetHeight, gd=this.guideOn(), gt=gd || this.endUp>0, xl=this.vr? this.vr[0]+0.25 : -9;
  function put(el,on,x,y,z,ax,ay,dx,dy,force){ if(!on){ el.style.display="none"; return; } el.style.display=""; var p=S.project(x,y,z), w=el.offsetWidth, h=el.offsetHeight, X=p.x-w*ax+(dx||0), Y=p.y-h*ay+(dy||0);
    if(force){ X=clamp(X,6,XR-w-4); Y=clamp(Y,vh+4,H-h-44); } else X=Math.max(4,X);
    var hit=used.some(function(r){ return X<r[2]&&X+w>r[0]&&Y<r[3]&&Y+h>r[1]; });
    if(!force && ((X+w>W-mw-14 && Y+h>H-mh-14) || !p.ok || hit || p.x<0 || p.x>W || X+w>XR || Y<2 || Y+h>H-2 || (Y<vh && X<vw) || (!fl && Y+h>H-40 && X<170))){ el.style.display="none"; return; }
    used.push([X,Y,X+w,Y+h]); el.style.transform="translate("+X.toFixed(1)+"px,"+Y.toFixed(1)+"px)"; }
  /* 最初の高さの文字：線の左はしから順に、ほかと重ならない所に置く */
  function top(x0,y){ var r=s.vr||[0,0]; x0=Math.max(x0,xl); for(var i=0;i<8;i++){ put(L.h0,gt,x0+(r[1]-x0)*i/9,y,0,0,1,4,-4); if(!gt || L.h0.style.display!=="none") return; } }
  var end=this.state==="done" && this.D? o.end(this,q) : null, bub=end && end.bub;                    /* 戻れなかったときの吹き出し */
  if(bub && L.bub.textContent!==bub) L.bub.textContent=bub; put(L.bub,!!bub,q.x,q.y,q.z,.5,1,0,-46,true);
  if(end && end.h) L.end.innerHTML=tex(end.h); put(L.end,!!(end&&end.h),q.x,q.y,q.z,0,.5,18,-20);
  if(!o.two){
    L.h0.innerHTML=tex("h_0="+fx(this.v.h0,1)+"\\,\\mathrm{m}"); top(-.35,this.v.h0); put(L.zero,gd,Math.max(-.35,xl),S.base,.45,0,0,4,4);
    if(o.friction){ L.rough.classList.toggle("r",this.v.mu>0); L.rough.innerHTML=(this.v.mu>0? "粗い面" : "なめらかな面")+' '+tex("\\ell=1.0\\,\\mathrm{m}"); put(L.rough,true,G.T2.at(G.T2.st[2]).x+.5,-.36,G.lip2.z+.35,.5,0,0,6); }
  } else {
    var C=G.C, th=-this.v.phi*Math.PI/180; { L.h0.textContent="振り子の最初の高さ"; { const xb=G.xb+C.Lp*Math.sin(th); top(xb-.5,G.yp-C.Lp*Math.cos(th)); } put(L.zero,gd,Math.max(G.xb-C.Lp-.3,xl),S.base,.45,0,0,4,4); L.rough.innerHTML='粗い面 '+tex("\\ell=0.5\\,\\mathrm{m}"); put(L.rough,this.v.mu>0,G.xp+C.Xe+G.sr0+.25,C.H-.3,G.z+.5,.5,0,0,0); }
    put(L.n0,!(this.showF && q.main===0),q.P.x,q.P.y,0,.5,0,0,16); if(!this.showF) q.b.forEach(function(b,i){ var o=q.main===i+1 && q.ny<0.5 && !q.air;   /* 宙返りの途中では、番号をレールの外側に置く（内側の速度の矢印に重ねない） */
      if(o) put(L["n"+(i+1)],true,b.x,b.y,b.z,.5,.5,-q.nx*27,q.ny*27); else put(L["n"+(i+1)],true,b.x,b.y,b.z,.5,0,0,15); }); else q.b.forEach(function(b,i){ put(L["n"+(i+1)],q.main!==i+1,b.x,b.y,b.z,.5,0,0,15); });
  }
};
