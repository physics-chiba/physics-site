/* =========================================================================
   ①-1 シリンダーに閉じ込められた気体（第2回で作り直し）と ①-5 ボイル・シャルルの法則
   装置の表し方は shin-phys.github.io/thermo_dynamics を参考に（① 準備 ② 操作）。
   ========================================================================= */
/* 準備と操作のボタン（①-1・①-5 で共通）。アイコンは小さな SVG */
var ICON = {
  lock:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 9V6.5a4 4 0 0 1 8 0V9" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="9" width="12" height="9" rx="2" fill="#e0a526" stroke="#7a5a10"/></svg>',
  unlock:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 9V6.5a4 4 0 0 1 8 0" fill="none" stroke="currentColor" stroke-width="2"/><rect x="2" y="9" width="12" height="9" rx="2" fill="#e0a526" stroke="#7a5a10"/></svg>',
  hand:'<svg viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="7" cy="10" rx="5.5" ry="5" fill="#f6d9bd" stroke="#a97b4c"/><path d="M11 7h7v6h-7" fill="#f6d9bd" stroke="#a97b4c"/></svg>',
  ins:'<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="2" fill="#d9b98c" stroke="#7a5230"/><path d="M2 12 12 2M2 18 18 2M8 18 18 8" stroke="#8a5a2b" stroke-width="1.4"/></svg>',
  bath:'<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="5" width="16" height="13" rx="2" fill="#bcd8f2" stroke="#3f7fc0"/><path d="M2 8q2-2 4 0t4 0 4 0 4 0" fill="none" stroke="#2f6fb0" stroke-width="1.6"/></svg>',
  fire:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 0 2 1 3 2 3 0-3-1-5 1-8z" fill="#ff6a2a"/><path d="M10 10c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="#ffd25a"/></svg>',
  /* 第9回：押す・引く（シリンダーとピストンと矢印）、おもりを乗せる・とる */
  push:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 4H2v12h11" fill="#eef1f5" stroke="#5b636e" stroke-width="1.4"/><rect x="8" y="4.5" width="2.6" height="11" fill="#9aa4b0" stroke="#3a414c" stroke-width=".8"/><path d="M19 10h-7" stroke="#7b3fd4" stroke-width="2.2"/><path d="M13.5 6.8 10.8 10l2.7 3.2" fill="none" stroke="#7b3fd4" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  pull:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4H1v12h9" fill="#eef1f5" stroke="#5b636e" stroke-width="1.4"/><rect x="6" y="4.5" width="2.6" height="11" fill="#9aa4b0" stroke="#3a414c" stroke-width=".8"/><path d="M9 10h8" stroke="#7b3fd4" stroke-width="2.2"/><path d="M15.3 6.8 18 10l-2.7 3.2" fill="none" stroke="#7b3fd4" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  wOn:'<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="9" width="12" height="7" rx="1.5" fill="#6d747d" stroke="#2b323c"/><path d="M10 1v6M7.4 4.6 10 7.2l2.6-2.6" fill="none" stroke="#c9670c" stroke-width="2" stroke-linejoin="round"/><path d="M2 18h16" stroke="#5b636e" stroke-width="1.6"/></svg>',
  wOff:'<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="2" width="12" height="7" rx="1.5" fill="#6d747d" stroke="#2b323c"/><path d="M10 17v-6M7.4 13.4 10 10.8l2.6 2.6" fill="none" stroke="#c9670c" stroke-width="2" stroke-linejoin="round"/><path d="M2 18h16" stroke="#5b636e" stroke-width="1.6"/></svg>',
  ice:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 6l5-3 5 3v8l-5 3-5-3z" fill="#d6ecfb" stroke="#2f8fe8" stroke-width="1.4"/><path d="M5 6l5 3 5-3M10 9v8" fill="none" stroke="#2f8fe8" stroke-width="1.2"/></svg>'
};
function H_prep(withHand, withMove){
  return '<div class="prepbox"><div class="pgrp"><span class="ph">① 準備</span>'+
    '<span class="pl2">ピストン</span><span class="seg2" data-g="pis"><button type="button" class="b pb" data-v="lock">'+ICON.lock+'固定</button><button type="button" class="b pb" data-v="free">'+ICON.unlock+'自由</button>'+
      (withHand? '<button type="button" class="b pb" data-v="hand">'+ICON.hand+'手で動かす</button>' : '')+'</span>'+
    '<span class="pl2">容器</span><span class="seg2" data-g="cont"><button type="button" class="b pb" data-v="ins">'+ICON.ins+'断熱材</button><button type="button" class="b pb" data-v="bath">'+ICON.bath+'恒温槽</button></span></div>'+
    '<div class="pgrp"><span class="ph">② 操作</span><button type="button" class="b hbtn" data-h="1">'+ICON.fire+'加熱する</button><button type="button" class="b hbtn cold" data-h="-1">'+ICON.ice+'冷却する</button>'+
      (withMove? '<span class="pl2">手の動き</span><button type="button" class="b mbtn" data-m="-1">'+ICON.push+'押す（圧縮）</button><button type="button" class="b mbtn" data-m="1">'+ICON.pull+'引く（膨張）</button>' : '')+'</div></div>';
}
/* 第3回：その節で使わないボタンは暗くして押せないようにする。
   ok …{pis:["hand"], cont:["bath"], heat:false, move:true}（書いていないものは押せる） */
function prepLock(sec, ok, why){ why=why||{};
  var setW=function(b, w){ if(b.disabled && w) b.dataset.why=w; else delete b.dataset.why; };
  sec.querySelectorAll('.prepbox .pb').forEach(function(b){ var g=b.parentElement.dataset.g, list=ok[g];
    b.disabled=!!(list && list.indexOf(b.dataset.v)<0); setW(b, why.prep); });
  sec.querySelectorAll('.prepbox .hbtn').forEach(function(b){ b.disabled=(ok.heat===false); setW(b, why.heat); });
  sec.querySelectorAll('.prepbox .mbtn').forEach(function(b){ b.disabled=(ok.move===false); setW(b, why.move); });
}
/* 第7回：トースト。図の上のはしに一言を短く出して消す（押せないボタンを押したときなど） */
function toast(sec, html, ms){ var cv=sec.querySelector("canvas.main"); if(!cv) return; var host=cv.parentElement, el=host.querySelector(":scope > .toast");
  if(!el){ el=document.createElement("div"); el.className="toast"; el.setAttribute("role","status"); host.appendChild(el); if(getComputedStyle(host).position==="static") host.style.position="relative"; }
  el.innerHTML=html; el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
  clearTimeout(el._tm); el._tm=setTimeout(function(){ el.classList.remove("show"); }, ms||2600); }
/* 押せない（暗い）ボタンでも pointerdown は届くので、そこで理由を出す */
document.addEventListener("pointerdown", function(ev){ var b=ev.target && ev.target.closest && ev.target.closest("button");
  if(!b || !b.disabled) return; var sec=b.closest(".sec"); if(!sec) return;
  toast(sec, b.dataset.why || "このボタンは、いまは使えない。"); }, true);
/* 準備のボタンの選択を表示に反映 */
function syncPrep(sec, pis, cont){
  sec.querySelectorAll('.seg2[data-g="pis"] .pb').forEach(function(b){ var on=(b.dataset.v===pis); b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
  sec.querySelectorAll('.seg2[data-g="cont"] .pb').forEach(function(b){ var on=(b.dataset.v===cont); b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
}

/* ---------------- 3 次元の縦のシリンダー（①-1 の「３次元表示」） ----------------
   cx …軸の画面上の x、yB …閉じた端（底）の内側の面の y、R …内側の半径、L …気体の高さ、Lm …シリンダーの高さ */
function drawCyl3D(c, o){
  var cx=o.cx, yB=o.yB, R=o.R, L=o.L, Lm=o.Lm, k=0.32, ry=R*k, wt=(o.cont==="ins")? 13 : 8, pt=o.pt||14, yP=yB-L, yT=yB-Lm;
  var ell=function(y, r, fill, stroke, half){ c.beginPath(); if(half===1) c.ellipse(cx,y,r,r*k,0,0,Math.PI); else if(half===-1) c.ellipse(cx,y,r,r*k,0,Math.PI,2*Math.PI); else c.ellipse(cx,y,r,r*k,0,0,7);
    if(fill){ c.fillStyle=fill; c.fill(); } if(stroke){ c.strokeStyle=stroke; c.stroke(); } };
  c.save(); c.lineWidth=1.3;
  /* 恒温槽（うしろの水） */
  if(o.cont==="bath"){ var Rb=R+wt+22, yW=yB-Math.max(Math.min(Lm*0.80, L+pt-3), 12);   /* 水面はピストンの上面より下 */
    c.fillStyle="rgba(84,156,224,.20)"; c.fillRect(cx-Rb, yW, 2*Rb, yB+wt+14-yW); ell(yB+wt+14, Rb, "rgba(84,156,224,.20)", "#3f7fc0", 1);
    c.strokeStyle="#3f7fc0"; c.beginPath(); c.moveTo(cx-Rb,yW); c.lineTo(cx-Rb,yB+wt+14); c.moveTo(cx+Rb,yW); c.lineTo(cx+Rb,yB+wt+14); c.stroke();
    ell(yW, Rb, "rgba(84,156,224,.30)", "#2f6fb0"); }
  /* うしろの壁（内側） */
  var wallF="#e3e7ec";
  c.fillStyle=wallF; c.fillRect(cx-R, yT, 2*R, yB-yT); ell(yT, R, null, "#5b636e", -1);
  /* 底 */
  ell(yB, R, (o.cont==="ins")? "#d9b98c" : "#cfd5dc", "#5b636e");
  /* 気体の色 */
  if(L>2){ c.fillStyle=gasTint(o.T, 0.30); c.fillRect(cx-R, yP, 2*R, L); ell(yB, R, gasTint(o.T,0.30)); }
  /* ヒーター（底の上の輪） */
  if(o.heater){ var hc=(o.heat>0)? "#ff5a2a" : (o.heat<0)? "#2f8fe8" : "#7a828c"; c.save(); if(o.heat){ c.shadowColor=hc; c.shadowBlur=12; }
    /* 底に置いた、うず巻きの電熱線（斜めから見るので上下につぶれた形） */
    c.strokeStyle=hc; c.lineWidth=2.4; c.lineCap="round"; c.beginPath();
    for(var a=0;a<=160;a++){ var th=a/160*Math.PI*2*2.6, rr=R*(0.16+0.58*a/160), x=cx+rr*Math.cos(th), y=yB-5+rr*k*Math.sin(th); if(a) c.lineTo(x,y); else c.moveTo(x,y); } c.stroke(); c.restore();
  }   /* 第47回：熱の矢印は分子のあとに太く描く（下） */
  /* 分子（奥から順に） */
  if(o.gas && L>6){ var r=o.r||4.2, ms=o.gas.m.map(function(q){ var u=2*q.y-1, w=2*(q.z===undefined? 0.5 : q.z)-1, d=Math.hypot(u,w); if(d>0.92){ u*=0.92/d; w*=0.92/d; }
      return {X:cx+u*R, Y:yB-r-(L-2*r)*q.x-w*ry, w:w}; }).sort(function(a,b){ return b.w-a.w; });
    ms.forEach(function(m){ ball(c, m.X, m.Y, r*(1-0.12*m.w), 0, heatCol(gasLv(o.T))); }); }
  if(o.heater && o.heat){ var ph=((o.clk||0)*0.9)%1, lwA=Math.min(17, R*0.3);   /* 第47回：加熱・冷却の矢印を太く白ふちで、分子の上に */
    /* 第48回：位置は前のまま（加熱は底のヒーターから上へ、冷却は横へ） */
    if(o.heat>0 && L>60) heatFlow(c, cx+R*0.45, yB-16, cx+R*0.45, Math.max(yP+8, yB-62), lwA, ph, {k:1, halo:true});
    if(o.heat<0) heatFlow(c, cx+R*0.25, yB-Math.min(L*0.45, 70), cx+R+wt+34, yB-Math.min(L*0.45, 70), lwA, ph, {k:1, cool:true, halo:true}); }
  /* ピストン（円板） */
  var pc=pistonCols(o.pr);
  c.fillStyle=pc[1]; c.fillRect(cx-R, yP-pt, 2*R, pt); ell(yP, R, pc[1], "#3a4654", 1);
  var pg=c.createLinearGradient(cx-R,0,cx+R,0); pg.addColorStop(0,pc[1]); pg.addColorStop(0.45,pc[0]); pg.addColorStop(1,pc[1]);
  c.fillStyle=pg; c.fillRect(cx-R, yP-pt, 2*R, pt); ell(yP, R, null, "#3a4654", 1); ell(yP-pt, R, pc[0], "#3a4654");
  c.strokeStyle="#3a4654"; c.beginPath(); c.moveTo(cx-R,yP-pt); c.lineTo(cx-R,yP); c.moveTo(cx+R,yP-pt); c.lineTo(cx+R,yP); c.stroke();
  if(o.rod){ c.fillStyle="#d8d2c4"; c.strokeStyle="#8b8172"; rrect(c, cx-4, yP-pt-o.rod, 8, o.rod, 3); c.fill(); c.stroke(); }
  /* 前の壁（断熱材なら厚い茶色、ふつうは透明の筒） */
  /* 断熱材：中が見えるように、手前は切り取って、左右の厚みと上のふち・底の板だけを描く */
  if(o.cont==="ins"){ var Ro=R+wt;
    c.save(); c.fillStyle="#d9b98c"; c.strokeStyle="#7a5230";
    c.beginPath(); c.ellipse(cx,yB+wt,Ro,Ro*k,0,0,Math.PI); c.lineTo(cx-Ro,yB); c.ellipse(cx,yB,Ro,Ro*k,0,Math.PI,0,true); c.closePath(); c.fill(); c.stroke();
    c.fillRect(cx-Ro, yT, wt, yB-yT); c.fillRect(cx+R, yT, wt, yB-yT);
    c.beginPath(); c.ellipse(cx,yT,Ro,Ro*k,0,0,7); c.ellipse(cx,yT,R,ry,0,0,7,true); c.fill("evenodd"); c.stroke();
    c.beginPath(); c.rect(cx-Ro,yT,wt,yB-yT); c.rect(cx+R,yT,wt,yB-yT); c.clip(); c.strokeStyle="#8a5a2b"; c.lineWidth=1; for(var y2=yT-30;y2<yB+30;y2+=7){ c.beginPath(); c.moveTo(cx-Ro,y2+wt); c.lineTo(cx-R,y2); c.moveTo(cx+R,y2+wt); c.lineTo(cx+Ro,y2); c.stroke(); } c.restore();
    c.strokeStyle="#7a5230"; c.beginPath(); c.moveTo(cx-Ro,yT); c.lineTo(cx-Ro,yB+wt); c.moveTo(cx+Ro,yT); c.lineTo(cx+Ro,yB+wt); c.stroke(); }
  c.strokeStyle="#5b636e"; c.lineWidth=1.4; c.beginPath(); c.moveTo(cx-R,yT); c.lineTo(cx-R,yB); c.moveTo(cx+R,yT); c.lineTo(cx+R,yB); c.stroke();
  ell(yB, R, null, "#5b636e", 1); ell(yT, R, null, "#5b636e", 1);
  c.restore();
  if(L>44) T(c, "p, V, T", cx-R*0.35, yB-L*0.55, {size:15, bold:true, it:true, serif:true, col:"#1f3b57", align:"center", halo:true});
  var fy=(yP-pt-yT>40)? (yP-pt+yT)/2 : yT-16;
  T(c, "p₀", cx+R*0.5, fy-6, {size:14, bold:true, it:true, serif:true, col:COLG.atm, align:"center", halo:true}); T(c, "（大気圧）", cx+R*0.5, fy+9, {size:9.5, bold:true, col:COLG.atm, align:"center", halo:true});
  return {rodEnd:[cx, yP-pt-(o.rod||0)], yP:yP};
}

/* ---------------- ①-1 シリンダーに閉じ込められた気体 ----------------
   縦のシリンダー（開いた端が上）。準備：ピストン 固定／自由、容器 断熱材／恒温槽。操作：加熱・冷却、ポンプ、弁。
   状態：n〔mol〕、T〔K〕、V〔×10⁻² m³〕。p＝nRT/V。自由のとき p＝1.0×10⁵ Pa（下の止め具に乗っているときを除く） */
var S11 = {
  VMAX:6.0, VMIN:0.5, PF:1.0, MPM:20, G:5/3,
  /* 第40回：右の列が左の列と横に並ぶとき、「理想気体の状態方程式」のカードの上端を、p・V・T・n のパネル（.gpanel）の上端にそろえる。
     たたんだカードを開いて下へ押されたときは、すき間を先に使う（すき間 0 より小さくはしない）。縦に並ぶ（せまい画面）ときは何もしない */
  alignEq:function(){ var sec=this.sec; if(!sec) return; var card=sec.querySelector(".sR .eqc11"), pan=sec.querySelector(".ctrls .gpanel"), sL=sec.querySelector(".sL"), sR=sec.querySelector(".sR");
    if(!card || !pan || !sL || !sR) return; var side=sR.getBoundingClientRect().left > sL.getBoundingClientRect().left+60;
    var cur=parseFloat(card.style.marginTop)||0; if(!side){ if(cur) card.style.marginTop=""; return; }
    var nat=card.getBoundingClientRect().top-cur, want=Math.max(0, Math.round(pan.getBoundingClientRect().top-nat));
    if(Math.abs(want-cur)>=1) card.style.marginTop=want? want+"px" : ""; },
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    var ctr=sec.querySelector(".ctrls");
    ctr.insertAdjacentHTML("afterbegin", H_prep(false).replace('<div class="pgrp"><span class="ph">② 操作</span>',
      '<div class="pgrp"><span class="ph">② 操作</span><span class="pumpcol"><button class="b play" type="button" id="bPlay">▶ ポンプを押す</button><button class="b valve" type="button">弁を開く</button></span>')+
      panelHTML(["p","V","T","n"]));
    var rs=sec.querySelector(".rsrow"); sec.querySelector(".prepbox .pgrp:last-child").appendChild(rs.querySelector(".resetall")); rs.remove();
    /* 第12回：「表示 ２次元 ３次元」のボタン式に */
    this.dt=dimToggle(this.cv.parentElement, 2, function(d){ self.d3=(d===3); self.draw(); }, true);
    this.gas=new Gas(0, 11); this.clk=0;
    this.reset0();
    sec.querySelector("#bPlay").addEventListener("click", function(){ self.pump(1); });
    sec.querySelector(".valve").addEventListener("click", function(){ self.pump(-1); });
    sec.querySelectorAll(".hbtn").forEach(function(b){ b.addEventListener("click", function(){ self.heat(parseFloat(b.dataset.h)); }); });
    sec.querySelectorAll('.seg2 .pb').forEach(function(b){ b.addEventListener("click", function(){ var g=b.parentElement.dataset.g; if(g==="pis") self.setPis(b.dataset.v); else { self.cont=b.dataset.v; self.note=(self.cont==="bath")? "恒温槽に入れた。気体の温度は恒温槽の温度（"+Math.round(self.T)+" K）に保たれる。" : "断熱材で囲んだ。外との熱の出入りはない。"; } syncPrep(sec, self.pis, self.cont); self.draw(); }); });
    sec.querySelector(".resetall").addEventListener("click", function(){ self.reset0(); self.d3=false; self.dt.set(2); self.draw(); });
    onResize(this.cv.parentElement, function(){ self.draw(); self.alignEq(); });
    /* 第40回：たたんだ 2 枚（n, p, V, T とは何か／準備の意味）を開け閉めしたら、状態方程式のカードの位置を合わせ直す */
    sec.querySelectorAll(".sR details.qdet").forEach(function(d){ d.addEventListener("toggle", function(){ self.alignEq(); }); });
    [0, 200, 800, 2000].forEach(function(ms){ setTimeout(function(){ self.alignEq(); }, ms); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ self.alignEq(); });
    idleLoop(sec, function(dt){ self.tick(dt); self.draw(); });
    this.draw();
  },
  reset0:function(){ this.n=0; this.T=300; this.V=2.5; this.pis="lock"; this.cont="ins"; this.fr={n:0,T:300,V:2.5}; this.tg={n:0,T:300,V:2.5}; this.tau=1;
    this.store=2.0; this.gas.setN(0); this.pumpT=-1; this.valveT=-1; this.heatDir=0; this.hT=0; this.note="まだ分子が入っていない。「ポンプを押す」で分子を入れよう。"; syncPrep(this.sec, this.pis, this.cont); this.updCard(); },
  p:function(n,T,V){ return (n>0 && V>0)? n*RGAS*T/(V*1e-2)/1e5 : 0; },
  Vfree:function(n,T){ return Math.max(this.VMIN, n*RGAS*T/(this.PF*1e5)*100); },
  busy:function(){ return this.tau<1; },
  go:function(n,T,V,why){ if(this.busy()) return false;
    if(V>this.VMAX*0.98 || this.p(n,T,V)>4.0 || T<150 || T>600){ this.note="これ以上は変えられない（シリンダーに収まらない、または範囲の外）。"; this.limT=2.2; this.draw(); return false; }
    this.fr={n:this.n,T:this.T,V:this.V}; this.tg={n:n,T:T,V:V}; this.tau=0; this.note=why; return true; },
  pump:function(d){ var g=this.tg, n=Math.round((g.n+0.2*d)*10)/10;
    if(d>0 && this.store<0.199){ this.note="ポンプの中の分子（初めは 2.0 mol）は、もう全部送りこんだ。"; toast(this.sec, "ポンプの中の分子は、もう全部送りこんだ。"); this.draw(); return; }
    if(n<0){ this.note="もう分子は残っていない。"; toast(this.sec, "もう分子は残っていない。"); this.draw(); return; }
    var V=(this.pis==="free")? this.Vfree(n,g.T) : g.V;
    var why=(d>0? "ポンプで分子を入れた（"+tex("n")+" が増える）。" : "弁を開いて分子を出した（"+tex("n")+" が減る）。")+(this.pis==="free"? "ピストンが自由に動くので、圧力はそのまま、体積が変わる。" : "ピストンは固定なので、体積はそのまま、圧力が変わる。");
    if(this.go(n, g.T, V, why)){ if(d>0){ this.pumpT=0; this.store=Math.round((this.store-0.2)*10)/10; } else this.valveT=0; } },
  heat:function(d){ var g=this.tg;
    if(g.n<=0){ this.note="まず、ポンプで分子を入れよう。"; this.draw(); return; }
    if(this.cont==="bath"){ this.note="恒温槽に入れているので、ヒーターの熱は恒温槽に逃げ（冷却しても恒温槽から熱が入り）、温度は変わらない。「断熱材」にしてから試そう。"; this.heatDir=d; this.hT=0; this.bathEsc=d; this.bEscT=0; this.draw(); return; }
    var T=g.T+50*d, V=(this.pis==="free")? this.Vfree(g.n,T) : g.V;
    var why=(d>0? "加熱した。" : "冷却した。")+(this.pis==="free"? "ピストンが自由に動くので圧力は変わらず、温度と体積が"+(d>0? "増える（定圧変化）。" : "減る（定圧変化）。") : "ピストンが固定なので体積は変わらず、温度と圧力が"+(d>0? "上がる（定積変化）。" : "下がる（定積変化）。"));
    if(this.go(g.n, T, V, why)){ this.heatDir=d; this.hT=0; } },
  setPis:function(v){ if(this.busy()) return; var g=this.tg; this.pis=v;
    if(v==="lock"){ this.note="ピストンを固定した。体積は変わらない。"; return; }
    if(g.n<=0){ this.go(0, g.T, this.VMIN, "ピストンを自由にした。中に気体がないので、ピストンは下の止め具まで下がる。"); return; }
    var p1=this.p(g.n,g.T,g.V), V2, T2=g.T;
    if(this.cont==="ins"){ V2=g.V*Math.pow(p1/this.PF, 1/this.G); T2=this.PF*1e5*V2*1e-2/(g.n*RGAS); if(V2<this.VMIN){ V2=this.VMIN; T2=g.T*Math.pow(g.V/V2, this.G-1); } }
    else V2=this.Vfree(g.n, g.T);
    this.go(g.n, Math.round(T2), V2, "ピストンを自由にした。ピストンは、気体の圧力が大気圧（1.0×10⁵ Pa）になる位置までゆっくり動いて止まる"+(this.cont==="ins"? "（断熱材で囲んでいるので温度も変わる）。" : "（恒温槽で温度は一定）。")); },
  tick:function(dt){
    var g=this.tg, a=this.fr, run=this.tau<1;
    this.tau=Math.min(1,this.tau+dt/0.9); var e=this.tau*this.tau*(3-2*this.tau);
    this.n=a.n+(g.n-a.n)*e; this.T=a.T+(g.T-a.T)*e; this.V=a.V+(g.V-a.V)*e;
    var sg=function(d,eps){ return run && Math.abs(d)>eps? Math.sign(d) : 0; };
    this.dir={n:sg(g.n-a.n,1e-4), T:sg(g.T-a.T,0.1), V:sg(g.V-a.V,1e-4), p:sg(this.p(g.n,g.T,g.V)-this.p(a.n,a.T,a.V),1e-4)};
    var cnt=Math.round(this.n*this.MPM), old=this.gas.m.length; this.gas.setN(cnt);
    for(var i=old;i<cnt;i++){ var q=this.gas.m[i]; q.x=0.05; q.y=0.04; q.vx=Math.abs(q.vx)+0.3; }
    if(this.pumpT>=0){ this.pumpT+=dt; if(this.pumpT>1.0) this.pumpT=-1; }
    if(this.limT>0) this.limT-=dt;
    if(this.valveT>=0){ this.valveT+=dt; if(this.valveT>1.0) this.valveT=-1; }
    if(this.heatDir){ this.hT+=dt; if(this.hT>(this.bathEsc? 2.6 : 1.4) && !this.busy()){ this.heatDir=0; this.bathEsc=0; } }
    /* 第5回：ポンプで分子を入れる前は、加熱・冷却を押せない */
    var noGas=(this.tg.n<=0); if(this._noGas!==noGas){ this._noGas=noGas; this.sec.querySelectorAll(".prepbox .hbtn").forEach(function(b){ b.disabled=noGas; if(noGas) b.dataset.why="まず「ポンプを押す」で、分子を入れよう。"; else delete b.dataset.why; }); }
    this.clk+=dt;
    var gg=this.geo; if(gg) this.gas.step(dt, Math.max(1,gg.L), gg.h, 55*Math.sqrt(this.T/300), 4.2);
    this.updCard();
  },
  /* 右の列のカード：状態方程式に、いまの値を入れて見せる */
  updCard:function(){ var el=this.sec.querySelector(".eqlive"); if(!el) return;
    var p=this.p(this.n,this.T,this.V), pv=p*1e5*this.V*1e-2, nrt=this.n*RGAS*this.T;
    var h='<div class="eqrow"><span class="el">'+tex("pV")+'</span>＝ <span class="nw"><b>'+p.toFixed(2)+'</b>×10⁵ Pa</span> × <span class="nw"><b>'+this.V.toFixed(2)+'</b>×10⁻² m³</span> <span class="nw">＝ <b class="ev">'+Math.round(pv)+'</b> J</span></div>'+
          '<div class="eqrow"><span class="el">'+tex("nRT")+'</span>＝ <span class="nw"><b>'+this.n.toFixed(2)+'</b> mol</span> × 8.31 × <span class="nw"><b>'+Math.round(this.T)+'</b> K</span> <span class="nw">＝ <b class="ev">'+Math.round(nrt)+'</b> J</span></div>';
    if(this._ch!==h){ el.innerHTML=h; this._ch=h; } },
  draw:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return clamp(W*0.62, 360, 440); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<560, h=narrow? 96 : 116, cx=narrow? W*0.56 : W*0.50, yB=H-46, Lmax=H-150, L=Lmax*this.V/this.VMAX, rod=46;
    var p=this.p(this.n,this.T,this.V), lock=(this.pis==="lock"), bath=(this.cont==="bath"), wt=(bath? 9 : 13);
    this.geo={L:L, h:h};
    /* 床 */
    var gy=yB+(bath? 40 : wt);
    ground(c, 8, W-8, gy);
    var hx=cx-h/2-(bath? 40 : 20), px=Math.max(36, hx-(narrow? 52 : 78));
    /* ポンプ（左）：中に分子。押すと取っ手が下がり、分子がホースを通ってシリンダーへ */
    var pd=(this.pumpT>=0)? Math.sin(Math.PI*clamp(this.pumpT/0.9,0,1)) : 0, pt0=yB-170, pb0=gy-2, bw=26;
    c.save(); c.fillStyle="#eef2f6"; c.strokeStyle="#5b636e"; c.lineWidth=1.3; rrect(c, px-bw/2, pt0+14, bw, pb0-pt0-14, 4); c.fill(); c.stroke();
    var py=pt0+18+pd*60; c.fillStyle="#7f95ab"; c.fillRect(px-bw/2+2, py, bw-4, 7);
    c.fillStyle="#7a828c"; c.fillRect(px-2, pt0-16+pd*60, 4, py-(pt0-16+pd*60)); c.fillStyle="#3a414c"; rrect(c, px-22, pt0-22+pd*60, 44, 8, 3); c.fill();
    /* ポンプの中の分子（はじめに 2.0 mol 分。ポンプで送った分だけ減る）。上下の壁の間を行ったり来たりする */
    var np=Math.round(this.store*this.MPM), R0=rng(5), top=py+11, bot=pb0-6;
    for(var k=0;k<40;k++){ var a0=R0(), b0=R0(), sp=0.35+0.5*R0(); if(k>=np) continue;
      var mx=px-bw/2+5+(bw-10)*a0, my=top+(bot-top)*tri(b0+this.clk*sp*0.8);
      c.save(); c.globalAlpha=0.22; ball(c, mx, my, 2.9, 0, heatCol(gasLv(300))); c.restore(); }   /* 第12回：ポンプの中の分子はごくうすく */
    /* 第6回：ポンプの胴にうすい色をぬり、中の分子は少し見えにくくする（胴の表面ごしに見える感じ） */
    c.fillStyle="rgba(196,210,226,.55)"; c.fillRect(px-bw/2+1, py+7, bw-2, pb0-py-8);
    c.fillStyle="rgba(255,255,255,.35)"; c.fillRect(px-bw/2+4, py+9, 4, pb0-py-12);
    c.strokeStyle="#5b636e"; c.lineWidth=1.3; rrect(c, px-bw/2, pt0+14, bw, pb0-pt0-14, 4); c.stroke();
    /* ホース：ポンプの横 → シリンダーの左の壁の下（断熱材をつらぬく） */
    var hy=yB-10, hs=[[px+bw/2,hy],[cx-h/2,hy]];
    c.strokeStyle="#5b636e"; c.lineWidth=7; c.beginPath(); c.moveTo(hs[0][0],hs[0][1]); c.lineTo(hs[1][0],hs[1][1]); c.stroke();
    c.strokeStyle="#dfe3e8"; c.lineWidth=4; c.stroke(); c.restore();
    /* 第12回：ポンプとシリンダーの間のバルブ。ポンプを押しているときだけ開く（白抜き）。名前は書かない */
    var bvx=(hs[0][0]+hs[1][0])/2, bop=(this.pumpT>=0); c.save(); c.fillStyle="#5b636e"; c.fillRect(bvx-1.5, hy-15, 3, 8); rrect(c, bvx-7, hy-19, 14, 4, 2); c.fill();
    c.fillStyle=bop? "#ffffff" : "#5b636e"; c.strokeStyle="#3a414c"; c.lineWidth=1.5; c.beginPath(); c.arc(bvx, hy, 5.5, 0, 7); c.fill(); c.stroke();
    if(!bop){ c.strokeStyle="#dfe3e8"; c.lineWidth=1.6; c.beginPath(); c.moveTo(bvx, hy-4); c.lineTo(bvx, hy+4); c.stroke(); } c.restore();
    if(this.pumpT>=0){ var tt=clamp(this.pumpT/0.9,0,1); for(var j=0;j<4;j++){ var u=clamp(tt*1.4-j*0.12,0,1);
      ball(c, hs[0][0]+(hs[1][0]-hs[0][0])*u, hy, 3.2, 0, heatCol(gasLv(300))); } }
    T(c, "ポンプ", px, pt0-34, {size:11.5, bold:true, col:COL.sub, align:"center"});
    /* 弁（右の壁の下） */
    var vx=cx+h/2+(this.cont==="ins"? 13 : 8);
    c.save(); c.strokeStyle="#5b636e"; c.lineWidth=6; c.beginPath(); c.moveTo(vx, yB-12); c.lineTo(vx+26, yB-12); c.stroke(); c.strokeStyle="#dfe3e8"; c.lineWidth=3; c.stroke();
    /* 第4回：弁は赤・緑をやめて灰色（ほかの色とかぶらないように）。開いているときは白抜き */
    c.fillStyle=(this.valveT>=0)? "#ffffff" : "#5b636e"; c.strokeStyle="#3a414c"; c.lineWidth=1.6; c.beginPath(); c.arc(vx+14, yB-12, 5.5, 0, 7); c.fill(); c.stroke(); c.restore();
    T(c, "弁", vx+14, yB+4, {size:10.5, bold:true, col:COL.sub, align:"center"});
    if(this.valveT>=0){ var tv=clamp(this.valveT/0.9,0,1); for(var j2=0;j2<4;j2++){ var u2=clamp(tv*1.5-j2*0.15,0,1); ball(c, vx+28+u2*40, yB-12-u2*16*Math.sin(j2), 3.2, 0, heatCol(gasLv(this.T))); } }
    /* シリンダー本体 */
    var g;
    if(this.d3) g=drawCyl3D(c, {cx:cx, yB:yB, R:h/2, L:L, Lm:Lmax, T:this.T, gas:this.gas, r:4.2, cont:this.cont, heater:true, heat:this.heatDir, clk:this.clk, rod:rod});
    else g=drawCylinder(c, new CylFrame(cx, yB, "up"), {L:L, Lmax:Lmax, h:h, T:this.T, gas:this.gas, r:4.2, pt:14, rod:rod, cont:this.cont, heater:true, heat:this.heatDir, bathEsc:(this.cont==="bath"? this.bathEsc||0 : 0), clk:this.clk, lock:lock, thermo:true, thLen:50, noGas:this.n<=0.004, pvt:this.n>0.004, bathT:this.T});
    if(this.d3){ /* 3 次元でも温度計（左の壁から） */
      c.save(); c.translate(cx-h/2-6, yB-26); c.rotate(-Math.PI/2); thermometer(c, 0, 26, -58, this.T, 100, 700, {noVal:true, noNum:true, tw:8, br:6}); c.restore();
      T(c, Math.round(this.T)+" K", cx-h/2-70, yB-40, {size:12, bold:true, col:"#a03028", align:"right", halo:true});
      if(lock) T(c, "固定", cx+h/2+30, g.yP-8, {size:12, bold:true, col:"#3a414c", align:"center", halo:true});
      if(bath) T(c, "恒温槽 "+Math.round(this.T)+" K", cx-h/2-14, yB+30, {size:11, bold:true, col:"#1f5f99", halo:true});
      if(this.cont==="ins") T(c, "断熱材", cx, yB+26, {size:10.5, bold:true, col:"#7a5230", align:"center", halo:true}); }
    /* 第12回：これ以上は変えられないとき、気体のすぐそばにも書く */
    if(this.limT>0){ var la=Math.min(1, this.limT/0.4), lyy=yB-L*0.5-(this.d3? 10 : 0); c.save(); c.globalAlpha=la; c.font="800 13px "+FONT; var lw2=c.measureText("これ以上は変えられない").width+22;
      c.fillStyle="rgba(255,255,255,.95)"; c.shadowColor="rgba(20,23,28,.3)"; c.shadowBlur=10; rrect(c, cx-lw2/2, lyy-14, lw2, 28, 14); c.fill(); c.shadowBlur=0; c.strokeStyle="#c0392b"; c.lineWidth=2; c.stroke();
      T(c, "これ以上は変えられない", cx, lyy+1, {size:13, bold:true, col:"#c0392b", align:"center"}); c.restore(); }
    /* ヒーターの名前 */
    var hlx=Math.min(cx+h/2+30, W-118);
    T(c, "ヒーター（冷却器）", hlx, yB-34+(hlx<cx+h/2+30? 16 : 0), {size:10.5, bold:true, col:(this.heatDir>0? "#d2401a" : this.heatDir<0? "#1f6fb2" : COL.sub), halo:true});
    c.save(); c.strokeStyle="rgba(90,99,110,.55)"; c.lineWidth=1; c.beginPath(); c.moveTo(cx+h/2+28, yB-34); c.lineTo(cx+h*0.1, yB-12); c.stroke(); c.restore();
    /* 押す前：名前を書いておく */
    if(this.n<=0.004){ var yp=yB-L-7;
      T(c, "シリンダー", cx-h/2-14, yB-Lmax*0.70, {size:13, bold:true, col:"#3a414c", align:"right", halo:true});
      c.save(); c.strokeStyle="#3a414c"; c.lineWidth=1.2; c.beginPath(); c.moveTo(cx-h/2-12, yB-Lmax*0.70); c.lineTo(cx-h/2-2, yB-Lmax*0.66); c.stroke(); c.restore();
      T(c, "ピストン", cx+h/2+24, yp, {size:13, bold:true, col:"#3a4654", halo:true});
      c.save(); c.strokeStyle="#3a4654"; c.lineWidth=1.2; c.beginPath(); c.moveTo(cx+h/2+22, yp); c.lineTo(cx+h/2-6, yp); c.stroke(); c.restore(); }
    notebook(c,W,H);
    var nz=this.n>0.004, d=this.dir||{};
    setPanel(this.sec, { p:[nz? p.toFixed(2) : "0.00", d.p||0], V:[this.V.toFixed(2), d.V||0], T:[String(Math.round(this.T)), d.T||0], n:[this.n.toFixed(2), d.n||0] });
    var mh='<span>'+this.note+'</span>';
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ---------------- ①-5 ボイル・シャルルの法則 ----------------
   1.0 mol の単原子分子。変化：温度一定（ボイル）・圧力一定（シャルル）・自由に動かす。
   ピストン 固定／自由／手で自由に動かす（ドラッグ）、容器 断熱材／恒温槽。右に p-V 図（通った点を線で残す） */
var S15 = {
  n:1.0, PF:1.0, G:5/3, VMAX:6.0,
  MODES:{boyle:{pis:"hand", cont:"bath"}, charles:{pis:"free", cont:"ins"}, free:{pis:"hand", cont:"ins"}},
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    var ctr=sec.querySelector(".ctrls"); ctr.insertAdjacentHTML("beforeend", H_prep(true,true)+panelHTML(["p","V","T"]));
    panelRow(sec, null);   /* 第14回：①-4 と同じく「すべて最初の設定に戻す」はパネルの右 */
    this.gas=new Gas(20, 15); this.clk=0;
    this.sm=wireSeg(sec,"chg",function(v){ self.setMode(v); });
    sec.querySelectorAll('.seg2 .pb').forEach(function(b){ b.addEventListener("click", function(){ var g=b.parentElement.dataset.g; if(g==="pis"){ self.setPis(b.dataset.v); self._pisB=null; } else { self.cont=b.dataset.v; self.note=(self.cont==="bath")? "恒温槽に入れた。温度は一定に保たれる。" : "断熱材で囲んだ。熱の出入りはない。";
      /* 第23回：恒温槽で「手で動かす」に変えたあと、断熱材に戻したら前のピストンに戻す */
      if(self.cont==="ins" && self._pisB && self.pis==="hand"){ var pb=sec.querySelector('.seg2[data-g="pis"] .pb[data-v="'+self._pisB+'"]'); if(pb && !pb.disabled){ self.setPis(self._pisB); self.note="断熱材で囲んだ。熱の出入りはない。ピストンは前の「"+({lock:"固定", free:"自由"})[self._pisB]+"」に戻した。"; } } if(self.cont==="ins") self._pisB=null;
      /* 第22回：恒温槽を選んだら、ピストンも「手で動かす」に（押せるときだけ） */
      var hb=sec.querySelector('.seg2[data-g="pis"] .pb[data-v="hand"]'); if(self.cont==="bath" && hb && !hb.disabled && self.pis!=="hand"){ self._pisB=self.pis; self.setPis("hand"); self.note="恒温槽に入れた。温度は一定に保たれる。ピストンは手で動かす（押す・引くで等温変化）。"; } } syncPrep(sec,self.pis,self.cont); self.draw(); }); });
    sec.querySelectorAll(".hbtn").forEach(function(b){ b.addEventListener("click", function(){ self.heat(parseFloat(b.dataset.h)); }); });
    /* 第3回：押す・引く（手で動かすときだけ押せる）。体積を 0.5 ずつ、なめらかに変える */
    sec.querySelectorAll(".mbtn").forEach(function(b){ b.addEventListener("click", function(){ if(self.pis!=="hand") return;
      self.mvTo=clamp(Math.round((self.V+0.5*parseFloat(b.dataset.m))*2)/2, 1.0, self.VMAX*0.95); }); });
    sec.querySelector(".resetall").addEventListener("click", function(){ self.sm.set("boyle"); self.reset0("boyle"); self.draw(); });
    /* ピストンのドラッグ（手で自由に動かすときだけ。当たり判定はピストン・棒・手） */
    var drag=false, pos=function(ev){ var r=self.cv.getBoundingClientRect(), e=ev.touches? ev.touches[0] : ev; return [e.clientX-r.left, e.clientY-r.top]; };
    var down=function(ev){ if(self.pis!=="hand" || !self.g) return; var q=pos(ev), g=self.g; if(Math.abs(q[0]-g.cx)<g.hw+30 && q[1]>g.yTop-g.rod-30 && q[1]<g.yTop+22){ drag=true; self.dy=q[1]-g.yTop; ev.preventDefault(); } };
    var move=function(ev){ var q=pos(ev), g=self.g; if(!g) return; if(!drag){ self.cv.style.cursor=(self.pis==="hand" && Math.abs(q[0]-g.cx)<g.hw+30 && q[1]>g.yTop-g.rod-30 && q[1]<g.yTop+22)? "ns-resize" : ""; return; }
      ev.preventDefault(); var L=g.yB-(q[1]-self.dy), V=clamp(L/g.Lmax*self.VMAX, 0.8, self.VMAX*0.95); self.dragTo(V); };
    var up=function(){ drag=false; };
    this.cv.addEventListener("mousedown", down); window.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
    this.cv.addEventListener("touchstart", down, {passive:false}); window.addEventListener("touchmove", function(ev){ if(drag) move(ev); }, {passive:false}); window.addEventListener("touchend", up);
    this.reset0("boyle");   /* 第14回：はじめはボイルの法則 */
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ self.tick(dt); self.draw(); });
    this.draw();
  },
  reset0:function(mode){ this.V=2.5; this.T=300; this.tgT=this.T; this.tgV=this.V; this.heatDir=0; this.trail=[[this.V,this.p()]]; this.setMode(mode||"free", true); },
  p:function(V,T){ V=(V===undefined)? this.V : V; T=(T===undefined)? this.T : T; return this.n*RGAS*T/(V*1e-2)/1e5; },
  /* 第5回：ボイル・シャルルを選んだときは、準備が自動で決まり、ほかは暗くして押せない。「自由に変化させる」のときだけ全部えらべる */
  lockMove:function(){ var m=this.mode;
    var fr="ほかの準備にするには「自由に変化させる」を選ぼう。";
    if(m==="boyle") prepLock(this.sec, {pis:["hand"], cont:["bath"], heat:true, move:true}, {prep:"ボイルの法則は、温度一定（手で動かす＋恒温槽）で調べる。"+fr});
    else if(m==="charles") prepLock(this.sec, {pis:["free"], cont:["ins"], heat:true, move:false}, {prep:"シャルルの法則は、圧力一定（ピストン自由＋断熱材）で調べる。"+fr, move:"シャルルの法則では、手でピストンを動かさない（ピストンは自由）。"});
    else prepLock(this.sec, {move:(this.pis==="hand")}, {move:"押す・引くは、ピストンを「手で動かす」にしたときだけ使える。"}); },
  setMode:function(m, quiet){ var o=this.MODES[m]; this.mode=m; this.pis=o.pis; this.cont=o.cont; this.mvTo=null; syncPrep(this.sec, this.pis, this.cont); this.lockMove();
    if(this.pis==="free") this.toFree();
    this.note={boyle:"恒温槽に入れて、ピストンを手で動かす。<b>ピストンをドラッグ</b>して体積を変えよう（温度一定）。", charles:"ピストンは自由（圧力一定）。断熱材で囲み、中のヒーターで<b>加熱・冷却</b>しよう。", free:"ピストンを手で動かす（断熱材で囲んでいる）。<b>ピストンをドラッグ</b>したり、加熱・冷却したりしてみよう。"}[m];
    this.trail=[[this.V,this.p()]]; this.draw(); },
  setPis:function(v){ this.pis=v; this.mvTo=null; this.lockMove(); if(v==="free") this.toFree(); this.note={lock:"ピストンを固定した。", free:"ピストンを自由にした。気体の圧力は大気圧と同じになる。", hand:"ピストンを手で動かす。ピストンをドラッグするか、「押す」「引く」を押そう。"}[v]; },
  toFree:function(){ var p1=this.p(); if(Math.abs(p1-this.PF)<1e-3) return;
    var V2=(this.cont==="ins")? this.V*Math.pow(p1/this.PF,1/this.G) : this.V*p1/this.PF; V2=clamp(V2,0.8,this.VMAX*0.95);
    this.tgV=V2; this.tgT=(this.cont==="ins")? this.PF*1e5*V2*1e-2/(this.n*RGAS) : this.T; },
  /* 第26回：押しこめる限界（p-V 図の上の端 3.45×10⁵ Pa をこえない体積）。等温なら pV＝一定、断熱なら pV^γ＝一定 */
  vMinHand:function(){ var PM=3.45, p=this.p(); return Math.max(0.8, this.cont==="bath"? this.V*p/PM : this.V*Math.pow(p/PM, 1/this.G)); },
  dragTo:function(V){ var V0=this.V, T0=this.T, vm=this.vMinHand(); if(V<vm){ V=Math.max(V0<vm? V0 : vm, Math.min(V0, vm)); this.mvTo=null; if(!this._lim){ this._lim=1; toast(this.sec, "これ以上は押しこめない（p-V 図の外に出てしまう）。"); } } else this._lim=0;
    if(Math.abs(V-V0)>1e-5){ this.mvDir=Math.sign(V-V0); this.mvT=0.35; }
    /* 第26回：大きく動かしたときも、途中の点を本当の曲線（等温線・断熱線）の上に細かく入れる（前は飛んだ 2 点を直線で結んでいたので、往復すると線がずれて見えた） */
    var nS=Math.ceil(Math.abs(V-V0)/0.02), self=this;
    for(var i=1;i<=nS;i++){ var Vi=V0+(V-V0)*i/nS, Ti=(this.cont==="bath")? T0 : T0*Math.pow(V0/Vi, this.G-1); this.V=Vi; this.T=Ti; this.addTrail(); }
    this.V=V; this.T=(this.cont==="bath")? T0 : T0*Math.pow(V0/V, this.G-1);
    this.tgV=this.V; this.tgT=this.T; this.addTrail();
    this.note=(this.cont==="bath")? "恒温槽の中なので温度は一定（ボイルの法則：圧力は体積に反比例）。引くと恒温槽から熱が入り、その熱がそのまま気体の仕事になる（押すと恒温槽へ熱が出る）。" : "断熱材で囲んでいるので、圧縮すると温度が上がり、膨張させると下がる（断熱変化）。"; },
  heat:function(d){
    if(this.cont==="bath"){ this.note="恒温槽に入れているので、ヒーターの熱は恒温槽に逃げ、温度は変わらない。「断熱材」にしてから試そう。"; this.heatDir=d; this.hT=0; this.bathEsc=d; return; }
    var T2=clamp(this.tgT+50*d, 150, 700), V2=(this.pis==="free")? this.n*RGAS*T2/(this.PF*1e5)*100 : this.tgV;
    if(V2>this.VMAX*0.95){ this.note="これ以上は加熱できない（シリンダーに収まらない）。"; return; }
    this.tgT=T2; this.tgV=V2; this.heatDir=d; this.hT=0;
    this.note=(this.pis==="free")? "ピストンは自由に動くので圧力は一定。温度が上がると体積が増える（シャルルの法則）。" : (this.pis==="lock"? "ピストンは固定なので体積は一定。温度が上がると圧力が上がる。" : "手でピストンを押さえているので体積は一定。温度が上がると圧力が上がる。");
    if(d<0) this.note=this.note.replace("上がると","下がると").replace("上がる。","下がる。").replace("増える","減る"); },
  addTrail:function(){ var a=this.trail[this.trail.length-1], q=[this.V,this.p()]; if(!a || Math.hypot(a[0]-q[0],a[1]-q[1])>0.03){ this.trail.push(q); if(this.trail.length>600) this.trail.shift(); } },
  tick:function(dt){
    if(this.mvTo!=null){ var dd=this.mvTo-this.V, stp=Math.sign(dd)*Math.min(Math.abs(dd), 1.2*dt); if(Math.abs(dd)<1e-4) this.mvTo=null; else this.dragTo(this.V+stp); }
    var k=1-Math.exp(-dt*3.2), dv=this.tgV-this.V, dT=this.tgT-this.T;
    if(Math.abs(dv)>1e-4 || Math.abs(dT)>0.05){ this.V+=dv*k; this.T+=dT*k; this.addTrail(); }
    if(this.heatDir){ this.hT+=dt; if(this.hT>(this.bathEsc? 2.6 : 1.6) && Math.abs(dT)<0.5){ this.heatDir=0; this.bathEsc=0; } }
    if(this.mvT>0) this.mvT-=dt;
    this.clk+=dt; if(this.g) this.gas.step(dt, Math.max(1,this.g.L), this.g.hw*2, 52*Math.sqrt(this.T/300), 4); },
  /* 第28回：右上のカードに、いまの値で pV/T を計算して見せる（①-1 の状態方程式のカードと同じ形） */
  updCard15:function(){ var el=this.sec.querySelector(".eqlive"); if(!el) return; var p=this.p(), pv=p*1e5*this.V*1e-2;
    /* 第29回：横スクロールにしない。数と単位は切らずに、区切りのところで改行する */
    var h='<div class="eqrow"><span class="el">'+tex("\\dfrac{pV}{T}")+'</span>＝ <span class="nw"><b>'+p.toFixed(2)+'</b>×10⁵ Pa</span> × <span class="nw"><b>'+this.V.toFixed(2)+'</b>×10⁻² m³</span> ÷ <span class="nw"><b>'+Math.round(this.T)+'</b> K</span> <span class="nw">＝ <b class="ev">'+(pv/this.T).toFixed(2)+'</b> J/K</span></div>';
    if(this._ch!==h){ el.innerHTML=h; this._ch=h; } },
  draw:function(){ this.updCard15();
    var self=this, f=fitCanvas(this.cv, function(W){ return W<620? clamp(W*1.25, 480, 580) : clamp(W*0.55, 360, 430); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<620, aw=narrow? W : W*0.42, ah=narrow? H*0.52 : H, h=narrow? 90 : 104, cx=aw*0.46, yB=ah-40, Lmax=ah-110, L=Lmax*this.V/this.VMAX, p=this.p(), rod=40;
    this.g={cx:cx, yB:yB, Lmax:Lmax, L:L, hw:h/2, yTop:yB-L-14, rod:rod};
    ground(c, 8, aw-8, yB+(this.cont==="bath"? 40 : 22));
    var bf=(this.cont==="bath" && this.pis==="hand" && this.mvT>0)? this.mvDir : 0;
    var g=drawCylinder(c, new CylFrame(cx, yB, "up"), {L:L, Lmax:Lmax, h:h, T:this.T, gas:this.gas, r:4, pt:14, rod:rod, cont:this.cont, heater:true, heat:this.heatDir, bathEsc:(this.cont==="bath"? this.bathEsc||0 : 0), bathFlow:bf, clk:this.clk,
      lock:(this.pis==="lock"), hand:(this.pis==="hand"), thermo:true, thLen:44, bathT:this.T});
    if(this.pis==="hand") T(c, "↕ ドラッグ", g.rodEnd[0]+28, g.rodEnd[1]+22, {size:11.5, bold:true, col:"#9c4e06", halo:true});
    /* p-V 図 */
    var gx0=narrow? 50 : aw+40, gy0=H-38, gx1=W-14, gy1=narrow? ah+18 : 24;
    var P=plotFrame(c, gx0, gy0, gx1, gy1, [0,6], [0,3.5], {xl:"V〔×10⁻² m³〕", yl:"p〔×10⁵ Pa〕", xstep:1, ystep:1});
    var kk=this.n*RGAS/1e3;
    [300, 600].forEach(function(Tt){ curve(c, P, function(v){ return kk*Tt/v; }, 0.5, 5.9, "#d5cfc3", 1.2, [5,4], [0,3.5]); T(c, Tt+" K", P.X(5.75), P.Y(kk*Tt/5.75)-9, {size:10, col:COL.sub, align:"center", halo:true}); });
    curve(c, P, function(v){ return kk*self.T/v; }, 0.5, 5.9, "#e0457b", 1.4, [4,3], [0,3.5]);
    /* 第26回：図の外に出る部分は切り取る（前は上の端にはりつけていたので、V 軸に平行な線に見えた） */
    c.save(); c.beginPath(); c.rect(P.x0, P.y1-2, P.x1-P.x0+4, P.y0-P.y1+2); c.clip(); c.strokeStyle="#1f6fb2"; c.lineWidth=2.2; c.lineJoin="round"; c.beginPath(); this.trail.forEach(function(q,i){ var x=P.X(q[0]), y=P.Y(q[1]); if(i) c.lineTo(x,y); else c.moveTo(x,y); }); c.stroke(); c.restore();
    dot(c, P.X(this.V), P.Y(Math.min(p,3.48)), 6.5, "#c0392b");
    T(c, "点線（赤）：いまの温度の等温線", P.x1, P.y1+4, {size:10.5, col:"#e0457b", align:"right", halo:true});
    notebook(c,W,H);
    setPanel(this.sec, {p:[p.toFixed(2),0], V:[this.V.toFixed(2),0], T:[String(Math.round(this.T)),0]});
    var mh='<span>'+this.note+'</span><br>'+tex("\\dfrac{pV}{T}")+' = <span class="num">'+(p*1e5*this.V*1e-2/this.T).toFixed(2)+'</span> J/K（いつも一定）';
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};
