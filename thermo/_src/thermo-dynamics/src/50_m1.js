/* =========================================================================
   モード① 気体の法則（1-1〜1-5）
   ========================================================================= */
/* 節が見えているあいだだけ、毎フレーム fn を呼ぶ（分子を動かす） */
function idleLoop(sec, fn){ var last=0; var go=function(ts){ var dt=last? Math.min(0.05,(ts-last)/1000) : 0; last=ts; if(secVisible(sec)) fn(dt); requestAnimationFrame(go); }; requestAnimationFrame(go); }
/* V〔m³〕を「×10⁻² m³」の数で */
function v2s(V){ return (V*100).toFixed(2); }

/* ①-1 は 51_m11.js（第2回で作り直し） */

/* 第5回：p・V・T のパネルの行に、ほかの操作（温度のボタンなど）と「すべて最初の設定に戻す」を並べる */
function panelRow(sec, extra){
  var gp=sec.querySelector(".gpanel"), w=document.createElement("div"); w.className="pnrow"; gp.parentNode.insertBefore(w, gp); w.appendChild(gp);
  if(extra){ var sd=document.createElement("div"); sd.className="pnside"; while(extra.firstChild) sd.appendChild(extra.firstChild); extra.remove(); w.appendChild(sd); }
  var r=sec.querySelector(".resetall"); if(r){ var old=r.parentElement; w.appendChild(r); if(old && old.classList.contains("rsrow") && !old.children.length) old.remove(); }
}
/* ---------------- ①-2 ピストンの力のつり合い ----------------
   n＝0.20 mol、T＝300 K（等温とする）。S＝4.9×10⁻³ m²、m＝25 kg（mg/S＝0.50×10⁵ Pa）、M＝30 kg（Mg/S＝0.60×10⁵ Pa）。
   第3回：向きを変えるときは、シリンダーをなめらかに回す（0.9 秒）。大気の分子も少し描く。p・V・T のパネル */
var S12 = {
  n:0.20, T:300, S:4.9e-3, m:25, M:30, VM:11.5e-3, AD:0.9,   /* 第8回：おもりは 30 kg（Mg の矢印が前の 3 倍） */
  DIRS:{h:{lab:"水平", dp:0}, u:{lab:"鉛直上向き", dp:0.5}, uw:{lab:"鉛直上向き（おもりあり）", dp:1.1}, d:{lab:"鉛直下向き", dp:-0.5}},
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.dir="h"; this.sh={gas:false, atm:false, grav:false};   /* 第6回：はじめは OFF（ボタンを光らせて押してもらう） */ this.p=1.0; this.gas=new Gas(26, 12); this.clk=0; this.an=null; this.wd=1;
    /* 大気の分子：外の気体と中の気体（水平のとき）が同じ密度・同じ速さになるよう、数は面積から決める（draw で使う分だけ描く） */
    var R=rng(1212); this.atm=[]; for(var k=0;k<160;k++){ var sp=0.6+0.8*R(), an=R()*Math.PI*2; this.atm.push([R(),R(),Math.cos(an)*sp,Math.sin(an)*sp]); }
    var rs=sec.querySelector(".rsrow"); sec.querySelector(".row1b").appendChild(rs.querySelector(".resetall")); rs.remove();
    sec.querySelector(".ctrls").insertAdjacentHTML("afterend", panelHTML(["p","V","T"]));
    this.sd=wireSeg(sec,"dir",function(v){ self.turn(v); });
    /* 第6回：「鉛直下向き」は鉛直上向きのボタンと同じ行（段を分けない）。力の表示のチェックは p・V・T のパネルの右へ */
    var gp=sec.querySelector(".gpanel"), fc=sec.querySelector(".fchks"), pr=document.createElement("div"); pr.className="pnrow pr12"; gp.parentNode.insertBefore(pr, gp); pr.appendChild(gp); pr.appendChild(fc);
    /* 第8回：向きのボタンも、押されるまで光らせる */
    var gbs=[].slice.call(fc.querySelectorAll("button.chkb")).concat([].slice.call(sec.querySelectorAll('button.seg[data-g="dir"]')));
    var glowAll=function(){ gbs.forEach(function(b){ b.classList.add("pushme"); }); };
    gbs.forEach(function(b){ b.addEventListener("click", function(){ b.classList.remove("pushme"); }); }); glowAll();
    this.sc={}; ["gas","atm","grav"].forEach(function(k){ self.sc[k]=wireChk(sec,"f"+k,function(on){ self.sh[k]=on; self.draw(); }); });
    sec.querySelector(".resetall").addEventListener("click", function(){ self.an=null; self.dir="h"; self.sd.set("h"); ["gas","atm","grav"].forEach(function(k){ self.sh[k]=false; self.sc[k].set(false); }); glowAll(); self.p=1.0; self.wd=1; self.draw(); });
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ if(self.wd<1) self.wd=Math.min(1, self.wd+dt/0.5);
      var dd=(self.dir==="uw" && self.wd<1)? "u" : self.dir, pt=1+self.DIRS[dd].dp; self.pd=(Math.abs(pt-self.p)>0.004)? Math.sign(pt-self.p) : 0;
      self.p+=(pt-self.p)*(1-Math.exp(-dt*3)); if(Math.abs(pt-self.p)<0.001) self.p=pt; self.clk+=dt;
      if(self.an){ self.an.t+=dt; if(self.an.t>=self.AD) self.an=null; }
      if(self.g) self.gas.step(dt, self.g.L, self.g.h, 55, 4); self.draw(); });
    this.draw();
  },
  /* 向きを変える：いまの位置・角度から、次の向きの位置・角度へ回す */
  turn:function(v){ if(v===this.dir) return;
    /* 第5回：鉛直上向き ↔ おもりあり は回さない。おもりを上からのせ、のってからピストンが下がる */
    var up=function(d){ return d==="u"||d==="uw"; };
    if(up(v) && up(this.dir) && !this.an){ this.dir=v; this.wd=(v==="uw")? 0 : 1; return; }
    var a=this.frame(this.dir, this._W||600, this._H||400);
    if(this.an){ var e=this.ease(this.an.t/this.AD); a={ang:this.an.a.ang+(this.an.b.ang-this.an.a.ang)*e, ox:this.an.a.ox+(this.an.b.ox-this.an.a.ox)*e, oy:this.an.a.oy+(this.an.b.oy-this.an.a.oy)*e, Lmax:this.an.a.Lmax+(this.an.b.Lmax-this.an.a.Lmax)*e}; }
    this.dir=v; this.an={t:0, a:a, b:this.frame(v, this._W||600, this._H||400)}; },
  ease:function(u){ u=clamp(u,0,1); return u*u*(3-2*u); },
  frame:function(dir, W, H){ var narrow=W<560, h=narrow? 80 : 96;
    if(dir==="h"){ var Lh=Math.min(W-150, 380); return {ang:0, ox:Math.max(40,(W-Lh)/2-40), oy:H*0.42, Lmax:Lh}; }
    var Lv=Math.min(H-150, 300);
    if(dir==="d") return {ang:Math.PI/2, ox:W*0.42, oy:48, Lmax:Lv};
    return {ang:-Math.PI/2, ox:W*0.42, oy:H-44, Lmax:Lv}; },
  Vof:function(p){ return this.n*RGAS*this.T/(p*1e5); },     /* m³ */
  draw:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return clamp(W*0.62, 360, 430); }), c=f.c, W=f.W, H=f.H;
    this._W=W; this._H=H; c.clearRect(0,0,W,H);
    var narrow=W<560, dir=this.dir, p=this.p, V=this.Vof(p), moving=!!this.an;
    var fr=this.frame(dir, W, H);
    if(moving){ var e=this.ease(this.an.t/this.AD), A=this.an.a, B=this.an.b; fr={ang:A.ang+(B.ang-A.ang)*e, ox:A.ox+(B.ox-A.ox)*e, oy:A.oy+(B.oy-A.oy)*e, Lmax:A.Lmax+(B.Lmax-A.Lmax)*e}; }
    var h=narrow? 80 : 96, pt=20, Lmax=fr.Lmax, L=Lmax*V/this.VM, wt=9, ox=fr.ox, oy=fr.oy;
    var d2=(dir==="h")? "right" : (dir==="d")? "down" : "up", F=new CylFrame(ox, oy, d2); F.ang=fr.ang;
    this.g={L:Math.max(L,8), h:h};
    /* 台・床・天井（回しているあいだは描かない） */
    if(!moving){ c.save(); c.strokeStyle="#5b636e"; c.fillStyle="#cdbfa6";
      if(dir==="h"){ var fy=oy+h/2+wt+40; ground(c, 10, W-10, fy); c.fillRect(ox+20, oy+h/2+wt, 14, fy-oy-h/2-wt); c.fillRect(ox+Lmax-50, oy+h/2+wt, 14, fy-oy-h/2-wt); }
      else if(dir==="d"){ var cy0=oy-wt-12; c.fillStyle="#e8e2d6"; c.fillRect(ox-h/2-40, cy0-14, h+80, 14); c.beginPath(); c.moveTo(ox-h/2-40,cy0); c.lineTo(ox+h/2+40,cy0); c.stroke();
        c.save(); c.beginPath(); c.rect(ox-h/2-40, cy0-14, h+80, 14); c.clip(); c.strokeStyle="#a9a193"; for(var k=ox-h/2-60;k<ox+h/2+50;k+=8){ c.beginPath(); c.moveTo(k,cy0-14); c.lineTo(k+10,cy0); c.stroke(); } c.restore();
        c.fillStyle="#cdbfa6"; c.fillRect(ox-h/2+6, cy0, 10, 12); c.fillRect(ox+h/2-16, cy0, 10, 12); T(c,"天井", ox+h/2+46, cy0-6, {size:10.5, col:COL.sub}); }
      else ground(c, 10, W-10, oy+wt);
      c.restore(); }
    drawCylinder(c, F, {L:L, Lmax:Lmax, h:h, T:this.T, gas:this.gas, r:4, pt:pt, mcol:heatCol(gasLv(300)), pvt:false, p0:false});
    /* 大気の分子（ピストンの外側と、シリンダーの口のまわり）。第5回：密度は水平のときの中の気体と同じ（同じ圧力・同じ温度）。
       速さも中の分子と同じくらいにする → ピストンに外から当たる回数が、水平のときの中からの回数と同じになる */
    var x0=L+pt+4, x1=Lmax+64, hh=h/2, Lh=Lmax*this.Vof(1.0)/this.VM, rho=26/(Lh*h);
    var area=(x1-x0)*(hh-4)*2+Math.max(0,x1-Lmax)*2*(30), nA=clamp(Math.round(rho*area),0,this.atm.length);
    var cnt=0, spx=46; if(moving) nA=0;   /* 第6回：向きを変えて回しているあいだは、大気の分子をかかない */
    for(var ia=0; ia<this.atm.length && cnt<nA; ia++){ var q=this.atm[ia];
      var lx=x0+(x1-x0)*tri(q[0]+self.clk*q[2]*spx/Math.max(40,x1-x0)), ly;
      if(ia%4===3 && x1>Lmax+8){ /* 口の外のまわり */ lx=Lmax+4+(x1-Lmax-4)*tri(q[0]+self.clk*q[2]*spx/40); ly=-(hh+34)+(2*hh+68)*tri(q[1]+self.clk*q[3]*spx/(2*hh+68)); }
      else ly=(-hh+4)+(h-8)*tri(q[1]+self.clk*q[3]*spx/Math.max(40,h));
      /* 第12回：見えない壁ではね返って見えないよう、口の外へ出るほどうすくして消す */
      var fa=(lx>Lmax)? clamp((x1-6-lx)/(x1-6-Lmax),0,1) : 1; if(Math.abs(ly)>hh){ fa*=clamp((hh+34-Math.abs(ly))/22,0,1); fa*=clamp((lx-Lmax-4)/18,0,1); }
      cnt++; if(fa<0.03) continue; var s2=F.to(lx,ly); c.save(); c.globalAlpha=fa; ball(c, s2[0], s2[1], 3.4, 0, "#a9bdd2"); c.restore(); }
    /* 第10回：力の表示を ON にしたら、その力をおよぼすものを光らせる。第12回：光る色は矢印の色（中の気体＝緑、大気＝黄土色、重力など＝赤） */
    if(!moving){ var pul=0.55+0.45*Math.sin(performance.now()/260), poly=function(xa,xb,ya,yb){ var q1=F.to(xa,ya), q2=F.to(xb,ya), q3=F.to(xb,yb), q4=F.to(xa,yb); c.beginPath(); c.moveTo(q1[0],q1[1]); c.lineTo(q2[0],q2[1]); c.lineTo(q3[0],q3[1]); c.lineTo(q4[0],q4[1]); c.closePath(); };
      if(this.sh.gas){ c.save(); poly(0, L, -hh, hh); c.fillStyle="rgba(28,143,74,"+(0.10+0.12*pul)+")"; c.fill(); c.shadowColor="rgba(28,143,74,.9)"; c.shadowBlur=10+8*pul; c.strokeStyle="rgba(28,143,74,"+(0.5+0.4*pul)+")"; c.lineWidth=2.5; c.stroke(); c.restore(); }
      if(this.sh.atm){ c.save(); poly(L+pt, Lmax+40, -hh, hh); c.fillStyle="rgba(181,137,0,"+(0.10+0.12*pul)+")"; c.fill(); c.shadowColor="rgba(181,137,0,.9)"; c.shadowBlur=10+8*pul; c.strokeStyle="rgba(181,137,0,"+(0.45+0.4*pul)+")"; c.lineWidth=2.5; c.stroke(); c.restore(); }
      if(this.sh.grav){ c.save(); poly(L-1, L+pt+1, -hh-1, hh+1); c.shadowColor="rgba(209,53,43,.95)"; c.shadowBlur=12+10*pul; c.strokeStyle="rgba(209,53,43,"+(0.6+0.4*pul)+")"; c.lineWidth=3; c.stroke(); c.restore(); } }
    /* おもり */
    if(dir==="uw" && !moving){ var drop=(1-this.wd)*90, w0=F.to(L+pt+drop,-h*0.36), w1=F.to(L+pt+30+drop,h*0.36); c.save(); c.fillStyle="#6d747d"; c.strokeStyle="#2b323c"; c.lineWidth=1.2;
      rrect(c, Math.min(w0[0],w1[0]), Math.min(w0[1],w1[1]), Math.abs(w1[0]-w0[0]), Math.abs(w1[1]-w0[1]), 4); c.fill(); c.stroke(); c.restore();
      var wc=F.to(L+pt+15+drop,0); T(c,"おもり", wc[0], wc[1], {size:11, bold:true, col:"#fff", align:"center"}); }
    /* 気体の部分に p, V, T（力の矢印と重ならない側） */
    var gq=F.to(Math.max(L*0.42, 16), (dir==="h")? h*0.24 : -h*0.30);
    if(L>30) T(c, "p, V, T", gq[0], gq[1], {size:14, bold:true, it:true, serif:true, col:"#1f3b57", align:"center", halo:true});
    /* 大気の名前：ピストンが動いても動かさない */
    if(!moving){ var at=(dir==="h")? [Math.min(W-50, ox+Lmax+30), oy-h/2-24] : F.to(Lmax+24, h*0.5+38);
      T(c, "大気（圧力 p₀）", at[0], at[1], {size:11, bold:true, col:COLG.atm, align:"center", halo:true}); }
    /* 力の矢印（作用点に ・）。長さは力の大きさに比例 */
    if(!moving){
      var kF=(dir==="h")? (narrow? 0.20 : 0.24) : (narrow? 0.11 : 0.13), ax=Math.cos(F.ang), ay=Math.sin(F.ang);
      var arr=function(lx, ly, fx, fy, N, col, lab, sub){ var s=F.to(lx,ly), e=[s[0]+fx*N*kF, s[1]+fy*N*kF];
        fArrow(c, s[0], s[1], e[0], e[1], col, 3, 10);
        var lxp=e[0]+(Math.abs(fx)>0.5? fx*8 : 10), lyp=e[1]+(Math.abs(fy)>0.5? fy*12 : 0), al=(fx<-0.5? "right" : "left");
        if(sub==="0S"){
          c.save(); c.font="italic 700 14px "+MATHF; var w1=c.measureText("p").width, w3=c.measureText("S").width; c.font="10px "+SERIF; var w2=c.measureText("0").width; c.restore();
          var xx=(al==="right")? lxp-(w1+w2+w3+3) : lxp, a=SYM(c,"p","0",xx,lyp,{size:14,bold:true,col:col,halo:true}); SYM(c,"S",null,xx+a+1,lyp,{size:14,bold:true,col:col,halo:true}); }
        else SYM(c, lab, sub, lxp, lyp, {size:14, bold:true, col:col, halo:true, align:al}); };
      var pS=p*1e5*this.S, p0S=1e5*this.S, mg=this.m*9.8, Mg=this.M*9.8;
      var ly1=(dir==="h")? -h*0.12 : -h*0.28, ly2=(dir==="h")? -h*0.36 : h*0.28;
      if(this.sh.gas) arr(L, ly1, ax, ay, pS, COLG.gasF, "pS", null);
      if(this.sh.atm) arr(L+pt, ly2, -ax, -ay, p0S, COLG.atm, "p", "0S");
      if(this.sh.grav){
      var cen=F.to(L+pt/2, 0);
      if(dir==="h"){ fArrow(c, cen[0]-5, cen[1], cen[0]-5, cen[1]+mg*kF, COLG.grav, 3, 9); SYM(c,"mg",null,cen[0]-10,cen[1]+mg*kF+6,{size:13,bold:true,col:COLG.grav,halo:true,align:"right"});
        var bt=F.to(L+pt/2, h/2); fArrow(c, bt[0]+5, bt[1], bt[0]+5, bt[1]-mg*kF, COLG.norm, 3, 9); SYM(c,"N",null,bt[0]+10,bt[1]+12,{size:13,bold:true,col:COLG.norm,halo:true}); }
      else { fArrow(c, cen[0], cen[1], cen[0], cen[1]+mg*kF, COLG.grav, 3, 9); SYM(c,"mg",null,cen[0]+6,cen[1]+mg*kF+(dir==="d"? 10 : -2),{size:13,bold:true,col:COLG.grav,halo:true,align:"left"}); }
      if(dir==="uw" && this.wd>=1){ var tp=F.to(L+pt, -h*0.06); fArrow(c, tp[0], tp[1], tp[0], tp[1]+Mg*kF, COLG.norm, 3, 9); SYM(c,"Mg",null,tp[0]-6,tp[1]-8,{size:13,bold:true,col:COLG.norm,halo:true,align:"right"}); } }
    }
    eqMarks(c);   /* 第11回：同じ大きさの力に「｜」 */
    notebook(c,W,H);
    this.sec.querySelectorAll(".eqtab tr[data-dir]").forEach(function(tr){ tr.classList.toggle("hl", tr.dataset.dir===dir); });
    setPanel(this.sec, {p:[p.toFixed(2), this.pd||0], V:[(V*100).toFixed(2), -(this.pd||0)], T:["300", 0, "今は等温変化（温度一定）とする"]});
    var mh='気体の圧力 '+tex("p")+' = <span class="num">'+p.toFixed(2)+'</span> ×10⁵ Pa（大気圧 '+tex("p_0")+' = 1.00 ×10⁵ Pa）'+
      '<br>'+(dir==="h"? '水平のとき、軸の向きの力は '+tex("pS")+' と '+tex("p_0S")+' だけ。' :
                 dir==="d"? '鉛直下向きでは、ピストンの重力の分だけ、気体の圧力は大気圧より小さい。' :
                 '鉛直上向きでは、ピストン'+(dir==="uw"? 'とおもり' : '')+'の重さの分だけ、気体の圧力は大気圧より大きい。');
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ---------------- ①-3 ボイルの法則 ----------------
   n＝1.0 mol。押す：V＝4.0 → 1.0（×10⁻² m³）、引く：1.0 → 4.0。8 秒。0.5 ごとに点を打つ */
var S13 = {
  DUR:8, n:1.0,
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.dirb="push"; this.Tb=300; this.gas=new Gas(36, 13); this.clk=0; this.flash=0;
    this.run=new Runner({ again:true,
      startText:function(){ return self.dirb==="push"? "▶ スタート（押す）" : "▶ スタート（引く）"; },
      step:function(dt){ self.clk+=dt; self.move(dt); return self.run.t>=self.DUR; },
      draw:function(){ self.draw(); }, reset:function(){},
      info:function(){ return ''; } });
    this.run.bind(sec);
    this.tb={sync:function(){}};                 /* 第2回：時間バー・スローはなし */
    /* 第3回：①-1 と同じ「準備・操作」。等温変化（手で動かす＋恒温槽）だけを ON にし、ほかは暗くする。押す・引くで動かす */
    var ctr=sec.querySelector(".ctrls"); ctr.insertAdjacentHTML("afterbegin", H_prep(true,true)); ctr.insertAdjacentHTML("afterend", panelHTML(["p","V","T"]));
    syncPrep(sec,"hand","bath"); prepLock(sec,{pis:["hand"], cont:["bath"], heat:false, move:true}, {prep:"この節は、温度一定（手で動かす＋恒温槽）で調べる。準備を変えるなら ①-5 へ。", heat:"この節では、加熱・冷却は使わない（温度は恒温槽で一定）。"});
    var rs=sec.querySelector(".rsrow"); if(rs){ sec.querySelector(".prepbox .pgrp:last-child").appendChild(rs.querySelector(".resetall")); rs.remove(); }
    sec.querySelectorAll(".mbtn").forEach(function(b){ b.addEventListener("click", function(){ self.dirb=(b.dataset.m==="-1")? "push" : "pull"; self.run.reset(); self.run.toggle(); }); });
    /* 第12回：押す（圧縮）・引く（膨張）は、押されるまで光らせる */
    var mbs=[].slice.call(sec.querySelectorAll(".mbtn")); mbs.forEach(function(b){ if(!b.disabled) b.classList.add("pushme"); b.addEventListener("click", function(){ mbs.forEach(function(x){ x.classList.remove("pushme"); }); }); });
    this.st=wireSeg(sec,"tb",function(v){ self.Tb=parseFloat(v); self.run.reset(); self.tb.sync(); });
    /* 第8回：温度のボタンは「② 操作」の下の行へ。p・V・T のパネルは ①-2 と同じ大きさ */
    var rb=sec.querySelector(".ctrls .row1b"), pb=sec.querySelector(".prepbox"); panelRow(sec, null);
    if(rb && pb){ rb.classList.add("tbrow"); pb.parentNode.insertBefore(rb, pb.nextSibling); }
    sec.querySelector(".resetall").addEventListener("click", function(){ self.dirb="push"; self.Tb=300; self.st.set("300"); resetSlow(sec,self.run); self.run.reset(); self.tb.sync(); });
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ if(self.run.state!=="run"){ self.clk+=dt; self.move(dt); self.draw(); } });
    this.draw();
  },
  Vt:function(t){ var u=clamp(t/this.DUR,0,1); return this.dirb==="push"? 4.0-3.0*u : 1.0+3.0*u; },   /* ×10⁻² m³ */
  move:function(dt){ var g=this.g; if(!g) return; var h0=this.gas.hits; this.gas.step(dt, g.L, g.h, 52*Math.sqrt(this.Tb/300), 4); if(this.gas.hits>h0) this.flash=0.18; this.flash=Math.max(0,this.flash-dt); },
  rate:function(L){ var s=0, vs=52*Math.sqrt(this.Tb/300); this.gas.m.forEach(function(q){ s+=Math.abs(q.vx); }); return s*vs/(2*Math.max(L-8,1)); },
  draw:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return W<620? clamp(W*1.15, 440, 520) : clamp(W*0.45, 300, 380); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<620, aw=narrow? W : W*0.52, ah=narrow? H*0.40 : H;
    var V=this.Vt(this.run.t), p=this.n*RGAS*this.Tb/(V*1e-2)/1e5;
    var ox=40, h=narrow? 72 : 92, Lmax=aw-ox-110, L=Lmax*V/4.6, cy=narrow? ah*0.52 : ah*0.44;
    this.g={L:L, h:h};
    var F=new CylFrame(ox, cy, "right");
    /* 恒温槽に入れて温度一定。手はピストンの棒の先をにぎり、ピストンと一緒に動く */
    var g=drawCylinder(c, F, {L:L, Lmax:Lmax, h:h, T:this.Tb, gas:this.gas, r:4, pt:14, rod:46, hand:true, cont:"bath", bathT:this.Tb, heater:true, thermo:true, thLen:40, clk:this.clk, bathFlow:(this.run.state==="run"? (this.dirb==="push"? -1 : 1) : 0)});
    T(c, this.dirb==="push"? "押す" : "引く", g.rodEnd[0]+20, g.rodEnd[1]-22, {size:11.5, bold:true, col:COL.sub, align:"center", halo:true});
    var rt=this.rate(L);
    T(c, "ピストンに分子が当たる回数　1 秒あたり 約 "+rt.toFixed(1)+" 回", 12, cy+h/2+44, {size:narrow? 11 : 12, bold:true, col:"#9c4e06", halo:true});
    /* p-V 図 */
    var gx0=narrow? 52 : aw+40, gy0=H-38, gx1=W-14, gy1=narrow? ah+30 : 24;
    var P=plotFrame(c, gx0, gy0, gx1, gy1, [0,5], [0,5.6], {xl:"V〔×10⁻² m³〕", yl:"p〔×10⁵ Pa〕", xstep:1, ystep:1});
    var kk=function(Tb){ return self.n*RGAS*Tb*1e-3; };      /* pV（×10⁵ Pa・×10⁻² m³） */
    [300,600].forEach(function(Tb){ curve(c, P, function(v){ return kk(Tb)/v; }, 0.42, 4.9, Tb===self.Tb? "#e0457b" : "#c9c3b8", 1.3, [5,4], [0,5.6]);
      T(c, Tb+" K", P.X(4.75), P.Y(kk(Tb)/4.75)-10, {size:10.5, bold:true, col:Tb===self.Tb? "#e0457b" : COL.sub, align:"center", halo:true}); });
    var v0=this.dirb==="push"? 4.0 : 1.0;
    for(var k=0;k<=6;k++){ var vv=this.dirb==="push"? 4.0-0.5*k : 1.0+0.5*k; if(this.dirb==="push"? vv<V-1e-6 : vv>V+1e-6) break; dot(c, P.X(vv), P.Y(kk(this.Tb)/vv), 4.2, "#1f6fb2"); }
    dot(c, P.X(V), P.Y(p), 6, "#c0392b");
    notebook(c,W,H);
    setPanel(this.sec, {p:[p.toFixed(2),0], V:[V.toFixed(2),0], T:[String(this.Tb),0, "今は等温変化（温度一定）"]});   /* 第16回 */
    var mh=tex("V")+' = <span class="num">'+V.toFixed(2)+'</span> ×10⁻² m³　'+tex("p")+' = <span class="num">'+p.toFixed(2)+'</span> ×10⁵ Pa　'+tex("pV")+' = <span class="num">'+(p*V*1e3).toFixed(0)+'</span> J'+
      '<br>当たる回数は、体積が '+v0.toFixed(1)+' ×10⁻² m³ のときの <span class="num">'+(v0/V).toFixed(2)+'</span> 倍、圧力も <span class="num">'+(v0/V).toFixed(2)+'</span> 倍。';
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ---------------- ①-4 シャルルの法則 ----------------
   n＝1.0 mol、p＝1.0×10⁵ Pa（おもりで一定）。温める：200 → 400 K、冷やす：400 → 200 K。8 秒。50 K ごとに点 */
var S14 = {
  DUR:8, n:1.0,
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.hc="heat"; this.gas=new Gas(32, 14); this.clk=0;
    this.run=new Runner({ again:true,
      startText:function(){ return self.hc==="heat"? "▶ スタート（温める）" : "▶ スタート（冷やす）"; },
      step:function(dt){ self.clk+=dt; self.move(dt); return self.run.t>=self.DUR; },
      draw:function(){ self.draw(); }, reset:function(){} });
    this.run.bind(sec);
    this.tb={sync:function(){}};                 /* 第2回：時間バー・スローはなし */
    /* 第3回：定圧変化（ピストン自由＋断熱材）だけを ON。加熱・冷却で動かす */
    var ctr=sec.querySelector(".ctrls"); ctr.insertAdjacentHTML("afterbegin", H_prep(true,true)); ctr.insertAdjacentHTML("afterend", panelHTML(["p","V","T"]));
    syncPrep(sec,"free","ins"); prepLock(sec,{pis:["free"], cont:["ins"], heat:true, move:false}, {prep:"この節は、圧力一定（ピストン自由＋断熱材）で調べる。準備を変えるなら ①-5 へ。", move:"この節では、手でピストンを動かさない（ピストンは自由）。"});
    var rs=sec.querySelector(".rsrow"); if(rs){ sec.querySelector(".prepbox .pgrp:last-child").appendChild(rs.querySelector(".resetall")); rs.remove(); }
    sec.querySelectorAll(".hbtn").forEach(function(b){ b.addEventListener("click", function(){ self.hc=(b.dataset.h==="1")? "heat" : "cool"; self.run.reset(); self.run.toggle(); }); });
    panelRow(sec, null);
    sec.querySelector(".resetall").addEventListener("click", function(){ self.hc="heat"; resetSlow(sec,self.run); self.run.reset(); self.tb.sync(); });
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ if(self.run.state!=="run"){ self.clk+=dt; self.move(dt); self.draw(); } });
    this.draw();
  },
  Tt:function(t){ var u=clamp(t/this.DUR,0,1); return this.hc==="heat"? 200+200*u : 400-200*u; },
  move:function(dt){ var g=this.g; if(g) this.gas.step(dt, g.w, g.L, 52*Math.sqrt(this.Tt(this.run.t)/300), 4); },
  draw:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return W<620? clamp(W*1.2, 470, 540) : clamp(W*0.46, 320, 390); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<620, aw=narrow? W : W*0.44, ah=narrow? H*0.47 : H, Tk=this.Tt(this.run.t), V=this.n*RGAS*Tk/1e5*100;   /* ×10⁻² m³ */
    var w=narrow? 92 : 104, baseY=ah-40, Lmax=Math.min(ah-120, 260), L=Lmax*V/3.8, ox=aw*0.5, running=(this.run.state==="run");
    this.g={w:L, L:w};     /* 縦向き：気体の部分の「幅」は L、高さは w（回した座標） */
    var F=new CylFrame(ox, baseY, "up");
    /* 断熱材で囲み、中のヒーター（冷却器）で加熱・冷却する。ピストンは自由（おもりで圧力一定） */
    ground(c, 8, aw-8, baseY+22);
    var gC=drawCylinder(c, F, {L:L, Lmax:Lmax, h:w, T:Tk, gas:this.gas, r:4, pt:14, cont:"ins", heater:true, heat:(running? (this.hc==="heat"? 1 : -1) : 0), clk:this.clk, thermo:true, thLen:40});
    T(c, "（"+Math.round(Tk-273)+" ℃）", gC.thermoLab[0], gC.thermoLab[1]-15, {size:11, bold:true, col:"#a03028", halo:true});
    T(c, "圧力 1.0×10⁵ Pa（大気圧と同じで一定）", ox, 16, {size:11, bold:true, col:COLG.p, align:"center", halo:true});
    /* V–T 図（下に ℃ の目盛り） */
    var gx0=narrow? 54 : aw+44, gy0=H-50, gx1=W-14, gy1=narrow? ah+26 : 24;
    var P=plotFrame(c, gx0, gy0, gx1, gy1, [0,450], [0,4], {xl:"T〔K〕", yl:"V〔×10⁻² m³〕", xstep:100, ystep:1, xz:false});
    T(c, "0", P.X(0), gy0+11, {size:10.5, col:COL.sub, align:"center"});
    [[-273,0],[0,273],[100,373]].forEach(function(q){ var xq=P.X(q[1]); if(q[0]===100 && xq>P.x1-62) return; T(c, q[0]+" ℃", xq, gy0+34, {size:10, col:"#a03028", align:"center", halo:true}); });   /* 第13回：右はしの T〔K〕と重なるときは 100 ℃ を書かない */
    var kv=this.n*RGAS/1e5*100;
    c.save(); c.setLineDash([5,4]); c.strokeStyle="#9aa1ab"; c.lineWidth=1.3; c.beginPath(); c.moveTo(P.X(0),P.Y(0)); c.lineTo(P.X(200),P.Y(kv*200)); c.stroke(); c.restore();
    T(c, "のばすと 0 K で V＝0", P.X(60), P.Y(kv*60)-16, {size:10.5, col:COL.sub, halo:true});
    var t0=this.hc==="heat"? 200 : 400;
    c.save(); c.strokeStyle="#1f6fb2"; c.lineWidth=2.2; c.beginPath(); c.moveTo(P.X(t0),P.Y(kv*t0)); c.lineTo(P.X(Tk),P.Y(kv*Tk)); c.stroke(); c.restore();
    for(var k=0;k<=4;k++){ var tt=this.hc==="heat"? 200+50*k : 400-50*k; if(this.hc==="heat"? tt>Tk+1e-6 : tt<Tk-1e-6) break; dot(c, P.X(tt), P.Y(kv*tt), 4.2, "#1f6fb2"); }
    dot(c, P.X(Tk), P.Y(V), 6, "#c0392b");
    notebook(c,W,H);
    setPanel(this.sec, {p:["1.00",0, "今は定圧変化（圧力一定）"], V:[V.toFixed(2),0], T:[String(Math.round(Tk)),0]});   /* 第16回 */
    var mh=tex("T")+' = <span class="num">'+Math.round(Tk)+'</span> K　'+tex("V")+' = <span class="num">'+V.toFixed(2)+'</span> ×10⁻² m³　'+tex("\\dfrac{V}{T}")+' = <span class="num">'+(V/Tk*100).toFixed(2)+'</span> ×10⁻⁴ m³/K（一定）';
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ①-5 は 51_m11.js（第2回でボイル・シャルルの法則に作り直し） */
