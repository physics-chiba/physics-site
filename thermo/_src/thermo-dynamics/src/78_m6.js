/* ================================================================
   第16回（2026-11-30）
   ④-3 スターリングエンジン（低温度差型。お湯の上に置くと回るもの）
   ⑥-1 なぜ洗濯物が乾くのか 〜ボルツマン分布〜
   ================================================================ */

/* ---------------- ④-3 スターリングエンジン（第16回、第17回で ④-2 から移動・作り直し） ----------------
   モデル（シュミットの考え方を簡単にしたもの）：
   ・中の空気はひとつながり（ディスプレーサの周りのすき間と、上の板の穴でパワーシリンダーにつながる）。圧力はどこも同じ。
   ・下の板の温度 Tb、上の板の温度 Tt。ディスプレーサが上にあると、空気は下の板の側に集まる。
   ・ディスプレーサの高さ z＝(1−cosθ)/2、パワーピストンがつくる体積 Vp＝Vs(1−sinθ)/2（ディスプレーサより 90° おくれる）
   ・下の空間 Vb＝V0·z（温度 Tb）、上の空間＋パワーシリンダー Vt＝V0(1−z)＋Vp（温度 Tt）、p＝nR／(Vb/Tb＋Vt/Tt)
   ・体積の単位 ×10⁻⁴ m³、圧力の単位 ×10⁵ Pa（p×V×10 で J）
   ・下が熱いと時計回り、下が冷たい（氷の上）と反時計回りに回る */
var S4S = {
  V0:1.0, VS:0.06, TT:293, NC:8,   /* 第26回：見せる時間を 2 倍（4 周 → 8 周） */
  SRC:{hot:{Tb:353, name:"熱湯の上", rps:0.55}, ice:{Tb:273, name:"氷の上", rps:0.32}},
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox"); this.clk=0; this.src="hot";
    this.run=new Runner({ again:true, step:function(dt){ self.clk+=dt; self.tb.sync(); return self.run.t>=self.dur(); }, draw:function(){ self.draw(); }, reset:function(){} });
    this.run.bind(sec);
    this.tb=wireTimeBar(sec, this.run, function(){ return self.dur(); }, function(){});
    this.s1=wireSeg(sec, "src", function(v){ self.src=v; self.run.reset(); self.tb.sync(); self.draw(); });
    sec.querySelector(".resetall").addEventListener("click", function(){ self.src="hot"; self.s1.set("hot"); resetSlow(sec,self.run); self.run.reset(); self.tb.sync(); self.draw(); });
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ if(self.run.state!=="run"){ self.clk+=dt; self.draw(); } });
    this.draw();
  },
  dur:function(){ return this.NC/this.SRC[this.src].rps; },
  Tb:function(){ return this.SRC[this.src].Tb; },
  dir:function(){ return this.Tb()>this.TT? 1 : -1; },
  st:function(th){ var z=(1-Math.cos(th))/2, vp=(1-Math.sin(th))/2, Tb=this.Tb(), Tt=this.TT, nR=this.V0/Tt;
    var Vb=this.V0*z, Vt=this.V0*(1-z)+this.VS*vp, p=nR/(Vb/Tb+Vt/Tt); return {z:z, vp:vp, Vb:Vb, Vt:Vt, V:Vb+Vt, p:p, zv:Math.sin(th)}; },
  cyc:function(){ var d=this.dir(), N=720, W=0, Qb=0, Qt=0, a=this.st(0);
    for(var i=1;i<=N;i++){ var b=this.st(d*2*Math.PI*i/N), pm=(a.p+b.p)/2; W+=pm*(b.V-a.V); Qb+=pm*(b.Vb-a.Vb); Qt+=pm*(b.Vt-a.Vt); a=b; }
    return {W:W*10, Qb:Qb*10, Qt:Qt*10}; },
  phase:function(th){ var d=this.dir(), a=((d*th)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)*180/Math.PI, hotBottom=d>0;
    if(a>=45 && a<135) return hotBottom? "加熱（空気が熱い下の側へ移る）" : "加熱（空気が熱い上の側へ移る）";
    if(a>=135 && a<225) return "膨張（ピストンが押し上げられる）";
    if(a>=225 && a<315) return hotBottom? "冷却（空気が冷たい上の側へ移る）" : "冷却（空気が冷たい下の側へ移る）";
    return "圧縮（ピストンが下がる）"; },
  /* 上の板の穴の上にパワーシリンダー。ディスプレーサの周りにはすき間 */
  drawEngine:function(c, cx, baseY, R, th, s, Tb){
    var hot=this.src==="hot", hc=R*0.22, pt=5, yTop=baseY-hc-2*pt, clk=this.clk;
    if(hot){ var cw=R*1.55, ch=R*1.05, y0=baseY+pt+2;
      c.save(); c.beginPath(); c.moveTo(cx-cw/2, y0); c.lineTo(cx-cw*0.42, y0+ch); c.lineTo(cx+cw*0.42, y0+ch); c.lineTo(cx+cw/2, y0); c.closePath();
      c.fillStyle="rgba(220,236,250,.55)"; c.fill(); c.strokeStyle="#9fb4c8"; c.lineWidth=2; c.stroke();
      c.beginPath(); c.moveTo(cx-cw*0.49, y0+ch*0.12); c.lineTo(cx-cw*0.425, y0+ch-4); c.lineTo(cx+cw*0.425, y0+ch-4); c.lineTo(cx+cw*0.49, y0+ch*0.12); c.closePath();
      var gr=c.createLinearGradient(0,y0,0,y0+ch); gr.addColorStop(0,"rgba(239,140,100,.55)"); gr.addColorStop(1,"rgba(214,90,60,.45)"); c.fillStyle=gr; c.fill(); c.restore();
      for(var k=0;k<5;k++){ var ph=((clk*0.35+k/5)%1), sx=cx-cw*0.62+(k%2)*cw*1.24, sy=y0+ch*0.2-ph*R*0.5; c.save(); c.globalAlpha=0.45*(1-ph); c.strokeStyle="#b9c3cf"; c.lineWidth=2.2; c.beginPath();
        c.moveTo(sx, sy); c.bezierCurveTo(sx-8, sy-10, sx+8, sy-20, sx, sy-30); c.stroke(); c.restore(); }
      T(c, "熱湯（約 80 °C）", cx+cw*0.5+10, y0+ch*0.6, {size:12, bold:true, col:"#b5462e", halo:true}); }
    else { var iw=R*1.7, ih=R*0.62, y1=baseY+pt+2;
      c.save(); c.fillStyle="rgba(200,230,250,.8)"; rrect(c, cx-iw/2, y1, iw, ih, 6); c.fill(); c.strokeStyle="#8fb8d8"; c.lineWidth=2; c.stroke();
      c.strokeStyle="rgba(255,255,255,.85)"; c.lineWidth=3; c.beginPath(); c.moveTo(cx-iw/2+10, y1+8); c.lineTo(cx-iw/2+40, y1+8); c.moveTo(cx+iw/4, y1+ih-12); c.lineTo(cx+iw/2-14, y1+ih-12); c.stroke(); c.restore();
      T(c, "氷（0 °C）", cx+iw/2+10, y1+ih*0.55, {size:12, bold:true, col:"#1f5f99", halo:true}); }
    var bcol=Tb>this.TT? "#e8a08c" : "#a9cfee", pw=R*0.16, ph2=R*0.42, px=cx-R*0.06, py0=yTop-ph2;
    c.save(); c.fillStyle="rgba(230,240,248,.55)"; c.fillRect(cx-R+6, yTop+pt, 2*R-12, hc); c.strokeStyle="#9aa6b2"; c.lineWidth=1.2; c.strokeRect(cx-R+6, yTop+pt, 2*R-12, hc);
    c.fillStyle=bcol; rrect(c, cx-R, baseY, 2*R, pt, 2); c.fill();
    /* 上の板：パワーシリンダーの下に穴 */
    c.fillStyle="#c9d0d8"; c.fillRect(cx-R, yTop, (px-pw/2+3)-(cx-R), pt); c.fillRect(px+pw/2-3, yTop, (cx+R)-(px+pw/2-3), pt); c.fillStyle="rgba(230,240,248,.9)"; c.fillRect(px-pw/2+3, yTop, pw-6, pt);
    var dh=hc*0.36, dy=yTop+pt+(hc-dh)*(1-s.z), gp=Math.max(6, R*0.07); c.fillStyle="#f3f1ea"; c.strokeStyle="#b9b2a3"; rrect(c, cx-R+6+gp, dy, 2*R-12-2*gp, dh, 3); c.fill(); c.stroke();
    c.fillStyle="#aab3bd"; [-R+3, R-3].forEach(function(dx){ c.fillRect(cx+dx-1.5, yTop, 3, hc+2*pt); }); c.restore();
    c.save(); c.fillStyle="rgba(240,244,248,.85)"; c.fillRect(px-pw/2, py0, pw, ph2); c.strokeStyle="#8d96a0"; c.lineWidth=1.4; c.beginPath(); c.moveTo(px-pw/2, yTop); c.lineTo(px-pw/2, py0); c.moveTo(px+pw/2, yTop); c.lineTo(px+pw/2, py0); c.stroke();
    var pistY=py0+ph2*0.62-s.vp*ph2*0.42; c.fillStyle="#7d8793"; c.fillRect(px-pw/2+2, pistY, pw-4, 7); c.restore();
    var hubX=cx+R*0.04, hubY=yTop-R*1.02, Rf=R*0.78, rc=R*0.12;
    c.save(); c.strokeStyle="#b7bec6"; c.lineWidth=R*0.07; c.lineCap="round"; c.beginPath(); c.moveTo(cx+R*0.42, yTop); c.quadraticCurveTo(cx+R*0.5, hubY+R*0.25, hubX+4, hubY+4); c.stroke(); c.restore();
    c.save(); c.translate(hubX, hubY); c.rotate(th); c.strokeStyle="#c9a35a"; c.lineWidth=R*0.085; c.beginPath(); c.arc(0,0,Rf,0,7); c.stroke();
    c.lineWidth=R*0.045; for(var i=0;i<6;i++){ var a0=i*Math.PI/3; c.beginPath(); c.moveTo(Math.cos(a0)*R*0.12, Math.sin(a0)*R*0.12);
      c.quadraticCurveTo(Math.cos(a0+0.55)*Rf*0.62, Math.sin(a0+0.55)*Rf*0.62, Math.cos(a0+0.75)*Rf*0.96, Math.sin(a0+0.75)*Rf*0.96); c.stroke(); }
    c.fillStyle="#9c7b3a"; c.beginPath(); c.arc(0,0,R*0.07,0,7); c.fill(); c.restore();
    var pinP=[hubX+rc*Math.cos(th), hubY+rc*Math.sin(th)], pinD=[hubX+rc*Math.cos(th+Math.PI/2), hubY+rc*Math.sin(th+Math.PI/2)];
    c.save(); c.strokeStyle="#6b7480"; c.lineWidth=2.4; c.beginPath(); c.moveTo(pinP[0], pinP[1]); c.lineTo(px, pistY); c.stroke();
    var drx=cx+R*0.12; c.beginPath(); c.moveTo(pinD[0], pinD[1]); c.lineTo(drx, yTop-R*0.30); c.lineTo(drx, dy+dh/2); c.stroke();
    [pinP, pinD].forEach(function(q){ c.fillStyle="#3a414c"; c.beginPath(); c.arc(q[0], q[1], 3.2, 0, 7); c.fill(); }); c.restore();
    var d=this.dir(), ar=Rf+16; c.save(); c.strokeStyle="#e07b18"; c.lineWidth=2.6; c.beginPath();
    if(d>0) c.arc(hubX, hubY, ar, -Math.PI*0.42, -Math.PI*0.12); else c.arc(hubX, hubY, ar, -Math.PI*0.12, -Math.PI*0.42, true); c.stroke();
    var ea=d>0? -Math.PI*0.12 : -Math.PI*0.42, ex=hubX+ar*Math.cos(ea), ey=hubY+ar*Math.sin(ea), tx=-Math.sin(ea)*d, ty=Math.cos(ea)*d;
    c.fillStyle="#e07b18"; c.beginPath(); c.moveTo(ex+tx*8, ey+ty*8); c.lineTo(ex-ty*5-tx*2, ey+tx*5-ty*2); c.lineTo(ex+ty*5-tx*2, ey-tx*5-ty*2); c.closePath(); c.fill(); c.restore();
    T(c, d>0? "時計回り" : "反時計回り", hubX+ar*0.75, hubY-ar*0.86, {size:12, bold:true, col:"#c9670c", halo:true});
    T(c, "フライホイール", hubX-Rf-10, hubY-Rf*0.5, {size:11, bold:true, col:COL.sub, align:"right", halo:true});
    T(c, "パワーピストン", px-pw/2-8, py0+8, {size:10.5, bold:true, col:COL.sub, align:"right", halo:true});
    T(c, "ディスプレーサ", cx-R-8, dy+dh/2, {size:10.5, bold:true, col:COL.sub, align:"right", halo:true});
    T(c, "上の板（室温 20 °C）", cx+R+8, yTop+2, {size:10.5, bold:true, col:"#3a414c", halo:true});
    T(c, "下の板（"+(Tb-273)+" °C）", cx+R+8, baseY+4, {size:10.5, bold:true, col:Tb>this.TT? "#b5462e" : "#1f5f99", halo:true}); },
  /* しくみ（断面）：空気はひとつながり。ディスプレーサの周りのすき間を通って上下に移り、上の板の穴からパワーシリンダーにも通じる */
  drawSection:function(c, x0, y0, w, h, s, Tb, running){
    var Tt=this.TT, hotB=Tb>Tt, cw=Math.min(w*0.64, 380), cx=x0+w*0.42, ch=Math.min(h*0.46, 170), yb=y0+h-30, yt=yb-ch, gp=Math.max(12, cw*0.07), clk=this.clk;
    var cBot=hotB? "rgba(230,110,80,.30)" : "rgba(90,160,220,.28)", cTop=hotB? "rgba(90,160,220,.28)" : "rgba(230,110,80,.30)";
    var dh=ch*0.30, dy=yt+(ch-dh)*(1-s.z), pw=Math.max(34, cw*0.14), ph=Math.min(h*0.36, 130, yt-8-(y0+(w>520? 22 : 38))-16), px=cx+cw*0.16, py0=yt-8-ph, pistY=py0+ph*0.70-s.vp*ph*0.50;
    /* 気体（上の空間・すき間・パワーシリンダーはつながっている） */
    c.save(); c.fillStyle=cTop; c.fillRect(cx-cw/2, yt, cw, dy-yt); c.fillRect(px-pw/2, pistY, pw, yt-pistY); c.fillStyle=cBot; c.fillRect(cx-cw/2, dy+dh, cw, yb-dy-dh);
    var gg=c.createLinearGradient(0,dy,0,dy+dh); gg.addColorStop(0,cTop); gg.addColorStop(1,cBot); c.fillStyle=gg; c.fillRect(cx-cw/2, dy, gp, dh); c.fillRect(cx+cw/2-gp, dy, gp, dh); c.restore();
    /* 板（上の板には穴） */
    c.save(); c.fillStyle=hotB? "#e07b55" : "#7fb4df"; c.fillRect(cx-cw/2-6, yb, cw+12, 8);
    c.fillStyle=hotB? "#7fb4df" : "#e07b55"; c.fillRect(cx-cw/2-6, yt-8, (px-pw/2)-(cx-cw/2-6), 8); c.fillRect(px+pw/2, yt-8, (cx+cw/2+6)-(px+pw/2), 8);
    c.fillStyle=cTop; c.fillRect(px-pw/2, yt-8, pw, 8); c.restore();
    c.save(); c.strokeStyle="#5b636e"; c.lineWidth=1.6; c.beginPath(); c.moveTo(cx-cw/2, yt); c.lineTo(cx-cw/2, yb); c.moveTo(cx+cw/2, yt); c.lineTo(cx+cw/2, yb); c.stroke();
    c.beginPath(); c.moveTo(px-pw/2, yt-8); c.lineTo(px-pw/2, py0); c.moveTo(px+pw/2, yt-8); c.lineTo(px+pw/2, py0); c.stroke(); c.restore();
    c.save(); c.fillStyle="#6b7480"; c.fillRect(px-pw/2+2, pistY-8, pw-4, 8); c.strokeStyle="#6b7480"; c.lineWidth=2; c.beginPath(); c.moveTo(px, pistY-8); c.lineTo(px, py0-14); c.stroke(); c.restore();
    c.save(); c.fillStyle="#f3f1ea"; c.strokeStyle="#b9b2a3"; rrect(c, cx-cw/2+gp, dy, cw-2*gp, dh, 4); c.fill(); c.stroke(); c.restore();
    T(c, "ディスプレーサ", cx-cw*0.12, dy+dh/2, {size:11, bold:true, col:"#69717d", align:"center"});
    /* 空気の分子（熱い側は速く動く） */
    /* 第18回：上の空間の分子は、パワーシリンダーの中にも入る（面積に比例して配る） */
    var R0=rng(91), NA=22, aTop=Math.max(0,cw*(dy-yt)), aCyl=Math.max(0,(pw-4)*(yt-pistY)), aBot=Math.max(0,cw*(yb-dy-dh)), Vt=aTop+aCyl;
    var nTop=Math.round(NA*(1-s.z)), nCyl=Vt>0? Math.round(nTop*aCyl/Vt) : 0, nBot=NA-nTop; nTop-=nCyl;
    var put=function(n, xa, xb, ya, yb2, fast){ for(var i=0;i<n;i++){ var bx=R0(), by=R0(), sp=fast? 1.6 : 0.8, x=xa+5+Math.max(0,xb-xa-10)*tri(bx+clk*0.13*sp*(0.5+R0())), y=ya+4+Math.max(0,(yb2-ya-8))*tri(by+clk*0.17*sp*(0.5+R0())); ball(c, x, y, 3, 0, fast? "#e8846a" : "#7fb0dc"); } };
    if(dy-yt>8) put(nTop, cx-cw/2+gp, cx+cw/2-gp, yt, dy, !hotB); if(yt-pistY>10) put(nCyl, px-pw/2+2, px+pw/2-2, pistY, yt, !hotB); if(yb-dy-dh>8) put(nBot, cx-cw/2+gp, cx+cw/2-gp, dy+dh, yb, hotB);
    T(c, "パワーピストン", px+pw/2+8, pistY-4, {size:10.5, bold:true, col:"#3a414c", halo:true});
    if(w>520) T(c, "すき間を空気が通る", cx+cw/2+10, (dy+dh/2), {size:10, bold:true, col:"#2f7fd6", halo:true});
    else T(c, "↕ ディスプレーサの周りのすき間を空気が通る", x0+10, y0+29, {size:10, bold:true, col:"#2f7fd6"});
    T(c, hotB? "熱い下の板" : "冷たい下の板（氷）", cx-cw/2, yb+21, {size:11, bold:true, col:hotB? "#b5462e" : "#1f5f99"});
    T(c, hotB? "冷たい上の板（室温）" : "熱い上の板（室温）", cx-cw/2, yt-16, {size:11, bold:true, col:hotB? "#1f5f99" : "#b5462e"});
    T(c, "中の空気はひとつながりで、圧力はどこも同じ", x0+10, y0+14, {size:10.5, col:COL.sub}); },
  draw:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return W<640? clamp(W*2.9, 1000, 1100) : clamp(W*0.45, 460, 520);   /* 第18回：前の 6 割くらいに */ }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<640, t=this.run.t, rps=this.SRC[this.src].rps, d=this.dir(), th=d*2*Math.PI*rps*t, s=this.st(th), Tb=this.Tb(), running=this.run.state==="run";
    /* 第17回：右の列のカードをなくしたので全幅。上＝エンジン（左）としくみ（右）、下＝エネルギーの流れ（左、④-2 と同じ形）と p-V 図（右） */
    var R0=narrow? [0,0,W,H*0.28] : [0,0,W*0.48,H*0.52], R1=narrow? [0,H*0.28,W,H*0.53] : [W*0.48,0,W,H*0.52],
        R2=narrow? [0,H*0.53,W,H*0.74] : [0,H*0.52,W*0.40,H], R3=narrow? [0,H*0.74,W,H] : [W*0.40,H*0.52,W,H];
    graphTitle(c, "低温度差スターリングエンジン（"+this.SRC[this.src].name+"）", R0[0]+14, R0[1]+18);
    T(c, "いま："+this.phase(th), R0[0]+14, R0[1]+40, {size:12, bold:true, col:"#c0392b", halo:true});
    var Re=Math.min((R0[2]-R0[0])*(narrow? 0.17 : 0.20), (R0[3]-R0[1]-96)/3.22, 120); var ecx=R0[0]+(R0[2]-R0[0])*(narrow? 0.50 : 0.40), eby=R0[3]-1.12*Re-16; this.drawEngine(c, ecx, eby, Re, th, s, Tb);
    graphTitle(c, "しくみ（拡大図）", R1[0]+14, R1[1]+18);
    this.drawSection(c, R1[0]+8, R1[1]+30, R1[2]-R1[0]-16, R1[3]-R1[1]-34, s, Tb, running);
    /* 第28回：左のエンジンの本体を点線で囲み、右の「しくみ（拡大図）」へ点線を伸ばして、拡大図だと分かるように */
    (function(){ var bx0=ecx-Re*1.06, bx1=ecx+Re*1.06, by0=eby-Re*0.22-10-Re*0.42-Re*0.12, by1=eby+8, sx0=R1[0]+8, sy0=R1[1]+30, sx1=R1[2]-8, sy1=R1[3]-4;
      c.save(); c.setLineDash([5,4]); c.strokeStyle="#7a8696"; c.lineWidth=1.4; c.strokeRect(bx0, by0, bx1-bx0, by1-by0); c.beginPath();
      if(narrow){ c.moveTo(bx0, by1); c.lineTo(sx0, sy0); c.moveTo(bx1, by1); c.lineTo(sx1, sy0); } else { c.moveTo(bx1, by0); c.lineTo(sx0, sy0); c.moveTo(bx1, by1); c.lineTo(sx0, sy1); }
      c.stroke(); c.setLineDash([]); c.strokeRect(sx0, sy0, sx1-sx0, sy1-sy0); c.restore(); })();
    c.save(); c.strokeStyle="#d5cfc3"; c.beginPath(); c.moveTo(10, R2[1]-2); c.lineTo(W-10, R2[1]-2); c.stroke(); c.restore();
    /* エネルギーの流れ（1 サイクル）：熱湯のときは高温が下、低温が上。氷のときは逆 */
    var q=this.cyc(), hotB=Tb>this.TT, Qin=hotB? q.Qb : q.Qt, Qout=-(hotB? q.Qt : q.Qb), ph=(this.clk*0.9)%1, on=running || t>0;
    graphTitle(c, "エネルギーの流れ（1 サイクル）", R2[0]+14, R2[1]+20);
    var bx=R2[0]+(R2[2]-R2[0])*0.42, bw=Math.min(150,(R2[2]-R2[0])*0.46), bh=narrow? 34 : 42, top=R2[1]+(narrow? 52 : 66), bot=R2[3]-(narrow? 26 : 34), yE=(top+bot)/2;
    var yH=hotB? bot : top, yL=hotB? top : bot, sH=hotB? -1 : 1;
    var box=function(y, fill, stroke, l1, l2, col){ c.save(); c.fillStyle=fill; c.strokeStyle=stroke; c.lineWidth=1.5; rrect(c, bx-bw/2, y-bh/2, bw, bh, 8); c.fill(); c.stroke(); c.restore();
      T(c, l1, bx, y-(l2? 7 : 0), {size:12, bold:true, col:col, align:"center"}); if(l2) T(c, l2, bx, y+10, {size:10, col:col, align:"center"}); };
    heatFlow(c, bx, yH+sH*(bh/2+2), bx, yE-sH*(bh/2+2), 14, on? ph : 0, {k:0.9});
    heatFlow(c, bx, yE+sH*(bh/2+2), bx, yL-sH*(bh/2+2), 6+8*Qout/Qin, on? ph : 0, {k:0.55, cool:true});
    box(yH, "#fde3dc", "#c0392b", "高温 "+(hotB? Tb : this.TT)+" K", hotB? "熱湯 → 下の板" : "室温の空気 → 上の板", "#9b2b21");
    box(yE, "#eef0f3", "#5b636e", "エンジン", "", "#14171c");
    box(yL, "#dceefc", "#1f6fb2", "低温 "+(hotB? this.TT : Tb)+" K", hotB? "上の板 → 室温の空気" : "下の板 → 氷", "#1f5f99");
    blockArrow(c, bx+bw/2+3, yE, bx+bw/2+40, yE, 9, "#5cc47a");
    var wl=SYM(c,"W",null,bx+bw/2+46,yE-2,{size:13,bold:true,col:COL.work,halo:true}); T(c, " ＝ "+(q.W*1e3).toFixed(0)+" mJ", bx+bw/2+46+wl, yE-2, {size:11, bold:true, col:COL.work, halo:true});
    var lq=function(sub, v, y){ SYM(c,"Q",sub,bx-bw/2-10,y,{size:13,bold:true,col:COL.heat,halo:true,align:"right"}); T(c, (v*1e3).toFixed(0)+" mJ", bx-bw/2-10, y+16, {size:11, bold:true, col:COL.heat, align:"right", halo:true}); };
    lq("in", Qin, (yH+yE)/2-6); lq("out", Qout, (yE+yL)/2-6);
    /* p-V 図（軸の一部を拡大） */
    var gx0=R3[0]+(narrow? 60 : 84), gy0=R3[3]-44, gx1=R3[2]-(narrow? 14 : 30), gy1=R3[1]+52;
    if(gx1-gx0>1.9*(gy0-gy1)) gx1=gx0+1.9*(gy0-gy1);   /* 第18回：横長になりすぎないように */
    var pmin=1e9, pmax=-1e9; for(var i=0;i<=72;i++){ var si=this.st(i*Math.PI/36); pmin=Math.min(pmin,si.p); pmax=Math.max(pmax,si.p); }
    var Thi=Math.max(Tb,this.TT), Tlo=Math.min(Tb,this.TT), nR=this.V0/this.TT, V1=this.V0, V2=this.V0+this.VS;
    pmin=Math.min(pmin, nR*Tlo/V2); pmax=Math.max(pmax, nR*Thi/V1);
    var ys=0.05, pr=[Math.floor(pmin/ys)*ys-ys*0.5, Math.ceil(pmax/ys)*ys+ys*0.5];
    graphTitle(c, "p-V 図（軸の一部を拡大）", R3[0]+20, R3[1]+20);
    var P=plotFrame(c, gx0, gy0, gx1, gy1, [0.99,1.075], pr, {xl:"V〔×10⁻⁴ m³〕", yl:"p〔×10⁵ Pa〕", xstep:0.02, ystep:ys, noO:true, xz:true});
    c.save(); c.strokeStyle="#9aa1ab"; c.lineWidth=1.4; c.setLineDash([5,4]); c.beginPath();
    for(var j=0;j<=30;j++){ var v=V1+(V2-V1)*j/30, pp=nR*Thi/v; if(j) c.lineTo(P.X(v),P.Y(pp)); else c.moveTo(P.X(v),P.Y(pp)); }
    for(var j2=0;j2<=30;j2++){ var v2=V2-(V2-V1)*j2/30; c.lineTo(P.X(v2),P.Y(nR*Tlo/v2)); } c.closePath(); c.stroke(); c.restore();
    T(c, "点線：理想のサイクル（等温 2 つ＋定積 2 つ）", P.x0+6, P.Y(pr[0])-12, {size:10, col:COL.sub, halo:true});
    c.save(); c.fillStyle="rgba(92,196,122,.16)"; c.strokeStyle="#c0392b"; c.lineWidth=2.4; c.beginPath();
    for(var k=0;k<=120;k++){ var sk=this.st(d*2*Math.PI*k/120); if(k) c.lineTo(P.X(sk.V),P.Y(sk.p)); else c.moveTo(P.X(sk.V),P.Y(sk.p)); } c.closePath(); c.fill(); c.stroke();
    var a1=this.st(d*0.9), a2=this.st(d*1.05); arrow(c, P.X(a1.V),P.Y(a1.p),P.X(a2.V),P.Y(a2.p),"#c0392b",1.8,9);
    var b1=this.st(d*4.0), b2=this.st(d*4.15); arrow(c, P.X(b1.V),P.Y(b1.p),P.X(b2.V),P.Y(b2.p),"#c0392b",1.8,9); c.restore();
    dot(c, P.X(s.V), P.Y(s.p), 6.5, "#c0392b");
    T(c, "囲まれた面積 ＝ 1 周の仕事", (P.x0+P.x1)/2, (P.Y(pr[0])+P.Y(pr[1]))/2+(hotB? 4 : 0), {size:10.5, bold:true, col:"#1c6b3a", align:"center", halo:true});
    notebook(c,W,H);
    var e=q.W/Qin, ec=1-Tlo/Thi;
    var mh='いま：<b>'+this.phase(th)+'</b>　圧力 '+tex("p")+' = <span class="num">'+s.p.toFixed(3)+'</span>×10⁵ Pa　体積 '+tex("V")+' = <span class="num">'+s.V.toFixed(3)+'</span>×10⁻⁴ m³'+
      '<br>1 周で '+tex("W")+' ≒ <span class="num">'+(q.W*1e3).toFixed(0)+'</span> mJ、熱効率 ≒ <span class="num">'+e.toFixed(2)+'</span>（このモデルは理想化していて、2 つの温度で決まる最大の値 '+tex("1-\\dfrac{T_\\mathrm{L}}{T_\\mathrm{H}}")+' ＝ '+ec.toFixed(2)+' になる。実物はずっと小さい）';
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; if(window.renderMathInElement) try{ renderMathInElement(this.msg); }catch(er){} }
  }
};

/* ---------------- ⑥-1 なぜ洗濯物が乾くのか 〜ボルツマン分布〜 ----------------
   ・飛び出せる分子の割合はボルツマン分布のすそ（エネルギーの大きい分子）。温度が上がるとすそが広がる。
   ・図の分布は見やすく誇張（飛び出すのに必要なエネルギー E* を 5kT₂₅ にしてある。実際は約 17kT）。
   ・乾く速さ ∝ 飽和水蒸気圧 ps(T)×(1−湿度)×(1＋0.6×風速)。ps はテテンスの式。 */
var S6W = {
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox"); this.clk=0;
    this.Tc=25; this.RH=60; this.wind=1; this.wet=1; this.ev=[]; this.vap=[]; this.R=rng(57);
    this.sT=wireSlider(sec,"Tc",function(v){ return v.toFixed(0)+" °C"; },function(v){ self.Tc=v; });
    this.sH=wireSlider(sec,"RH",function(v){ return v.toFixed(0)+" %"; },function(v){ self.RH=v; });
    this.sW=wireSlider(sec,"wind",function(v){ return v.toFixed(0)+" m/s"; },function(v){ self.wind=v; });
    var rs3=sec.querySelector(".rsrow"), p3=sec.querySelector(".pair3"); if(rs3 && p3){ p3.appendChild(rs3.querySelector(".resetall")); rs3.remove(); p3.classList.add("withrs3"); }
    sec.querySelector(".resetall").addEventListener("click", function(){ self.Tc=25; self.RH=60; self.wind=1; self.sT.set(25); self.sH.set(60); self.sW.set(1); resetSlow(sec,self.run); self.run.reset(); self.tb.sync(); self.wet=1; self.ev=[]; self.draw(); });
    /* 第17回：スタート・リセット・時間バー。乾くのは再生しているあいだだけ（時間バーの位置から乾きぐあいを決める） */
    this.run=new Runner({ again:true, step:function(dt){ self.step(dt, true); self.tb.sync(); return self.run.t>=self.DUR || self.wet<=0; }, draw:function(){ self.draw(); }, reset:function(){ self.wet=1; self.ev=[]; } });
    this.run.bind(sec);
    this.tb=wireTimeBar(sec, this.run, function(){ return self.DUR; }, function(){ self.wet=Math.max(0, 1-self.run.t*self.rate()/self.rate0()/45); self.ev=[]; self.draw(); });
    for(var i=0;i<14;i++) this.vap.push({x:this.R(), y:this.R(), vx:0, vy:0});
    this.mol=[]; for(var j=0;j<34;j++) this.mol.push({x:this.R(), y:this.R(), e:this.sampleE(), ph:this.R()*6.28});
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ if(self.run.state!=="run"){ self.step(dt, false); self.draw(); } });
    this.draw();
  },
  ps:function(Tc){ return 6.1078*Math.exp(17.27*Tc/(Tc+237.3)); },        /* 飽和水蒸気圧〔hPa〕 */
  rate:function(){ return this.ps(this.Tc)*(1-this.RH/100)*(1+0.6*this.wind); },
  rate0:function(){ return this.ps(25)*0.4*1.6; },
  /* 25 °C の kT を 1 とした、図の中の温度。
     第25回：E* を誇張して 5 にしているので、本当の温度の比（35 °C で 1.03 倍）のままだと、すその面積は 1.2 倍しか変わらない。
     すその面積の比が、本当の比（飽和水蒸気圧の比。35 °C で 1.78 倍、5 °C で 0.28 倍）になるように、図の中の温度も誇張する（二分法で求める） */
  kT:function(){ if(this._kc && this._kc[0]===this.Tc) return this._kc[1];
    var self=this, fE=function(E,k){ return 2*Math.sqrt(E/Math.PI)*Math.pow(k,-1.5)*Math.exp(-E/k); },
      tail=function(k){ var s=0; for(var E=self.ES; E<=self.ES+40*k; E+=0.02) s+=fE(E,k)*0.02; return s; },
      want=this.ps(this.Tc)/this.ps(25)*tail(1), lo=0.4, hi=2.5;
    for(var i=0;i<40;i++){ var m=(lo+hi)/2; if(tail(m)<want) lo=m; else hi=m; }
    this._kc=[this.Tc, (lo+hi)/2]; return this._kc[1]; },
  ES:5,                                                                       /* 飛び出すのに必要なエネルギー（図では誇張） */
  sampleE:function(){ var R=this.R||Math.random, k=this.kT? this.kT() : 1; var g=function(){ return gauss(R); }; var a=g(), b=g(), d=g(); return 0.5*k*(a*a+b*b+d*d); },  /* 3 自由度：平均 3/2 kT */
  DUR:90,
  step:function(dt, live){ var self=this; this.clk+=dt; var r=this.rate()/this.rate0();
    if(live) this.wet=Math.max(0, this.wet-dt*r/45);                                  /* 25 °C・60 %・1 m/s で約 45 秒（時間を縮めて見せる） */
    /* 分子のエネルギーはときどき入れかわる（まわりとのやりとり） */
    this.mol.forEach(function(m){ if(self.R()<dt*1.5) m.e=self.sampleE(); });
    /* 飛び出す（蒸発）：エネルギーが E* をこえた表面の分子が出ていく。見やすさのため、回数は乾く速さに比例させる */
    var nOut=(live && this.wet>0.01)? dt*1.6*r*(0.6+0.4*this.wet) : 0;
    if(this.R()<nOut){ var cand=this.mol.filter(function(m){ return m.y>0.55; }); if(cand.length){ var m=cand[Math.floor(this.R()*cand.length)]; m.e=this.ES+0.5+this.R()*1.5; this.ev.push({x:m.x, y:0, t:0, out:true}); m.flash=1; } }
    /* 戻る（凝結）：空気中の水蒸気が多いほど多い */
    var nIn=dt*1.6*(this.ps(this.Tc)/this.ps(25))*(this.RH/100)*0.4*(this.wet>0.01? 1 : 0.4);
    if(live && this.R()<nIn) this.ev.push({x:this.R(), y:1, t:0, out:false});
    this.ev.forEach(function(e){ e.t+=dt; }); this.ev=this.ev.filter(function(e){ return e.t<1.6; });
    this.mol.forEach(function(m){ if(m.flash) m.flash=Math.max(0, m.flash-dt*1.2); });
    var nv=Math.round(4+12*(this.RH/100)*this.ps(this.Tc)/this.ps(25)); while(this.vap.length<nv) this.vap.push({x:-0.05, y:this.R()}); if(this.vap.length>nv) this.vap.length=nv;
    this.vap.forEach(function(v){ v.x+=dt*(0.03+0.09*self.wind)+(self.R()-0.5)*0.02; v.y+=(self.R()-0.5)*0.03; if(v.x>1.05) { v.x=-0.05; v.y=self.R(); } v.y=clamp(v.y,0,1); }); },
  /* 左：干したシャツ */
  shirt:function(c, cx, cy, s){ var wet=this.wet, col="rgb("+Math.round(70+150*(1-wet))+","+Math.round(120+105*(1-wet))+","+Math.round(170+70*(1-wet))+")";
    c.save(); c.strokeStyle="#8d96a0"; c.lineWidth=2; c.beginPath(); c.moveTo(cx-s*1.5, cy-s*0.92); c.lineTo(cx+s*1.5, cy-s*0.92); c.stroke();
    /* 第17回：ハンガーごと、フックのところを中心にゆれる（シャツがハンガーからはなれない） */
    var sw=Math.sin(this.clk*2.2)*0.03*this.wind; c.translate(cx, cy-s*0.92); c.rotate(sw); c.translate(-cx, -(cy-s*0.92));
    c.strokeStyle="#5b636e"; c.lineWidth=2.4; c.beginPath(); c.moveTo(cx, cy-s*0.92); c.lineTo(cx, cy-s*0.78); c.moveTo(cx-s*0.62, cy-s*0.62); c.lineTo(cx, cy-s*0.8); c.lineTo(cx+s*0.62, cy-s*0.62); c.stroke();
    c.beginPath(); c.moveTo(cx-s*0.62, cy-s*0.62); c.lineTo(cx-s*1.0, cy-s*0.28); c.lineTo(cx-s*0.8, cy-s*0.06); c.lineTo(cx-s*0.56, cy-s*0.22); c.lineTo(cx-s*0.56, cy+s*0.72);
    c.lineTo(cx+s*0.56, cy+s*0.72); c.lineTo(cx+s*0.56, cy-s*0.22); c.lineTo(cx+s*0.8, cy-s*0.06); c.lineTo(cx+s*1.0, cy-s*0.28); c.lineTo(cx+s*0.62, cy-s*0.62); c.quadraticCurveTo(cx, cy-s*0.38, cx-s*0.62, cy-s*0.62); c.closePath();
    c.fillStyle=col; c.fill(); c.strokeStyle="#33414f"; c.lineWidth=1.6; c.stroke();
    if(wet>0.3){ c.fillStyle="rgba(40,80,140,"+(0.25*wet)+")"; for(var i=0;i<4;i++){ var dx=(i-1.5)*s*0.3, dy=s*0.74+((this.clk*0.8+i*0.27)%1)*s*0.3; c.beginPath(); c.arc(cx+dx, cy+dy, 2.6, 0, 7); c.fill(); } }
    c.restore();
    /* 風の矢印 */
    for(var k=0;k<Math.min(4,this.wind+ (this.wind>0? 1 : 0));k++){ var ph=((this.clk*(0.4+0.25*this.wind)+k/4)%1), x=cx-s*1.9+ph*s*0.9, y=cy-s*0.2+k*s*0.24; c.save(); c.globalAlpha=0.6*(1-Math.abs(ph-0.5)*2); arrow(c, x, y, x+s*0.45, y, "#7fa7c9", 2, 7); c.restore(); }
    if(this.wind>0) T(c, "風", cx-s*1.9, cy-s*0.38, {size:11, bold:true, col:"#4f7ea8"}); },
  draw:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return W<640? clamp(W*2.35, 860, 1000) : clamp(W*0.40, 380, 450); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<640, R1=narrow? [0,0,W,H*0.30] : [0,0,W*0.24,H], R2=narrow? [0,H*0.30,W,H*0.64] : [W*0.24,0,W*0.58,H], R3=narrow? [0,H*0.64,W,H] : [W*0.58,0,W,H];
    /* 左：シャツ */
    graphTitle(c, "干した洗濯物", R1[0]+14, R1[1]+20, {size:12});
    var s=Math.min((R1[2]-R1[0])*0.30, (R1[3]-R1[1])*0.30), scx=(R1[0]+R1[2])/2+s*0.25, scy=R1[1]+(R1[3]-R1[1])*0.50;
    this.shirt(c, scx, scy, s);
    var bw=Math.min(150,(R1[2]-R1[0])*0.6), by=R1[3]-30, bx=(R1[0]+R1[2])/2-bw/2;
    T(c, "乾きぐあい", bx, by-12, {size:11, bold:true, col:"#3a414c"}); c.save(); c.fillStyle="#ede9e1"; rrect(c, bx, by, bw, 10, 5); c.fill(); c.fillStyle="#e07b18"; rrect(c, bx, by, bw*(1-this.wet), 10, 5); c.fill(); c.restore();
    T(c, Math.round((1-this.wet)*100)+" %", bx+bw+6, by+5, {size:11, bold:true, col:"#9c4e06"});
    /* 拡大の円と、まん中への点線 */
    var zx=scx+s*0.3, zy=scy+s*0.2; c.save(); c.strokeStyle="#9aa1ab"; c.lineWidth=1.5; c.beginPath(); c.arc(zx, zy, 7, 0, 7); c.stroke(); c.restore();
    /* まん中：表面の拡大図 */
    var mx0=R2[0]+12, my0=R2[1]+34, mw=R2[2]-R2[0]-24, mh=R2[3]-R2[1]-46;
    graphTitle(c, "表面の拡大（水分子）", R2[0]+14, R2[1]+20, {size:12});
    c.save(); c.setLineDash([3,4]); c.strokeStyle="#9aa1ab"; c.beginPath(); c.moveTo(zx+7, zy); c.lineTo(mx0, my0+mh*0.7); c.stroke(); c.restore();
    c.save(); c.fillStyle="#fbfdff"; rrect(c, mx0, my0, mw, mh, 14); c.fill(); c.strokeStyle="#9aa1ab"; c.lineWidth=1.5; c.stroke(); c.clip();
    var fy=my0+mh*0.78, wy=fy-mh*(0.06+0.22*this.wet);   /* 布の上面と水面 */
    c.fillStyle="rgba(140,190,235,.30)"; c.fillRect(mx0, wy, mw, fy-wy);
    c.strokeStyle="#c8b79a"; c.lineWidth=7; for(var i=0;i<8;i++){ var x=mx0+mw*(i+0.5)/8; c.beginPath(); c.ellipse(x, fy+10, mw/16, 8, 0, Math.PI, 0); c.stroke(); }
    c.fillStyle="#e9dfcc"; c.fillRect(mx0, fy+10, mw, my0+mh-fy-10);
    T(c, "布（シャツの繊維）", mx0+10, my0+mh-12, {size:10.5, bold:true, col:"#8a6a3a"});
    /* 空気中の水蒸気（湿度が高いほど多い） */
    this.vap.forEach(function(v){ ball(c, mx0+mw*v.x, my0+12+(wy-my0-30)*v.y, 3.6, 0, "#8fc4ef"); });
    /* 水の分子：速いほど赤く、大きく揺れる */
    var nm=Math.max(4, Math.round(this.mol.length*(0.25+0.75*this.wet))), clk=this.clk;
    this.mol.slice(0,nm).forEach(function(m,i){ var amp=2+3*Math.sqrt(m.e), x=mx0+10+(mw-20)*m.x+Math.sin(clk*(3+m.e)+m.ph)*amp, y=wy+6+(fy-wy-12)*m.y+Math.cos(clk*(2.6+m.e)+m.ph)*amp*0.6;
      var hot=clamp(m.e/self.ES,0,1), col="rgb("+Math.round(80+175*hot)+","+Math.round(150-60*hot)+","+Math.round(230-170*hot)+")"; ball(c, x, y, 4.2, 0, col);
      /* 第25回：飛び出す前の分子につけていた丸の印はやめた */ });
    /* 飛び出す／戻る分子（文字は、いちばん新しい 1 つだけ） */
    var lastOut=[null,null]; this.ev.forEach(function(e){ lastOut[e.out? 0 : 1]=e; });
    this.ev.forEach(function(e){ var u=e.t/1.6, x, y; if(e.out){ x=mx0+mw*e.x+u*mw*0.25*self.wind/3; y=wy-u*(wy-my0); } else { x=mx0+mw*e.x; y=my0+u*(wy-my0); }
      ball(c, x, y, 4.2, 0, e.out? "#e0603a" : "#5c9fd8"); if(u<0.6 && e===lastOut[e.out? 0 : 1]){ c.save(); c.globalAlpha=1-u/0.6; var rt=e.out? (x+70>mx0+mw) : (x-60>mx0); T(c, e.out? "飛び出した！" : "戻った", rt? x-8 : x+8, y-6, {size:10, bold:true, col:e.out? "#c0392b" : "#1f6fb2", halo:true, align:rt? "right" : "left"}); c.restore(); } });
    c.restore();
    T(c, "水面", mx0+6, wy-8, {size:10, col:"#1f6fb2", halo:true});
    /* 右：ボルツマン分布（分子のエネルギーの分布） */
    var gx0=R3[0]+50, gy0=R3[3]-54, gx1=R3[2]-14, gy1=R3[1]+52;
    graphTitle(c, "エネルギーの分布（ボルツマン分布）", R3[0]+14, R3[1]+20, {size:12});
    var P=plotFrame(c, gx0, gy0, gx1, gy1, [0,8], [0,1], {xl:"E（運動エネルギー）", yl:"分子の数の割合", xstep:1, noYt:true, noXt:true, xlDy:42});
    var fE=function(E,k){ return 2*Math.sqrt(E/Math.PI)*Math.pow(k,-1.5)*Math.exp(-E/k); }, mx=fE(0.5*0.94,0.94)*1.08*1.25, k=this.kT()   /* 第17回：縦は 80 % に */, ES=this.ES;
    var Y=function(v){ return P.Y(v/mx); };
    /* すそ（E*より大きい部分）をぬる */
    c.save(); c.beginPath(); c.moveTo(P.X(ES), P.Y(0)); for(var E=ES; E<=8; E+=0.05) c.lineTo(P.X(E), Y(fE(E,k))); c.lineTo(P.X(8), P.Y(0)); c.closePath(); c.fillStyle="rgba(224,96,58,.35)"; c.fill(); c.restore();
    curve(c, {X:P.X, Y:function(v){ return Y(v); }}, function(E){ return fE(E,1); }, 0.001, 8, "#9aa1ab", 1.6, [5,4]);
    curve(c, {X:P.X, Y:function(v){ return Y(v); }}, function(E){ return fE(E,k); }, 0.001, 8, "#c0392b", 2.6);
    /* 第17回：文字がグラフと重ならないように。拡大の小窓は上、点線と「飛び出すのに必要なエネルギー」は小窓の下 */
    var ix0=P.X(4.1), ix1=P.x1-4, iy1=P.y1+52, iy0=P.Y(0)-50, big=iy0-iy1>50, dTop=big? iy0 : P.y1+30;
    c.save(); c.strokeStyle="#14171c"; c.lineWidth=1.4; c.setLineDash([3,3]); c.beginPath(); c.moveTo(P.X(ES), P.Y(0)); c.lineTo(P.X(ES), dTop); c.stroke(); c.restore();
    /* 第26回：「飛び出すのに必要なエネルギー」は縦線の下（E 軸の上の位置）に */
    T(c, "飛び出すのに必要な", P.X(ES), P.Y(0)+12, {size:10, bold:true, align:"center", halo:true}); T(c, "エネルギー E*", P.X(ES), P.Y(0)+25, {size:10, bold:true, align:"center", halo:true});
    if(big){ c.save(); c.fillStyle="rgba(255,255,255,.95)"; c.strokeStyle="#c9c3b8"; rrect(c, ix0, iy1, ix1-ix0, iy0-iy1, 8); c.fill(); c.stroke(); c.restore();
      T(c, "拡大図", ix0+2, iy1-8, {size:10, bold:true, col:"#3a414c", halo:true});
      var Ii={X:function(E){ return ix0+6+(ix1-ix0-12)*(E-4)/4; }, Y:function(v){ return iy0-6-(iy0-iy1-14)*v; }}, sc=11/mx;   /* 第25回：35 °C でも枠からはみ出さない倍率 */
      c.save(); c.beginPath(); c.moveTo(Ii.X(ES), Ii.Y(0)); for(var E2=ES; E2<=8; E2+=0.05) c.lineTo(Ii.X(E2), Ii.Y(Math.min(1,fE(E2,k)*sc))); c.lineTo(Ii.X(8), Ii.Y(0)); c.closePath(); c.fillStyle="rgba(224,96,58,.35)"; c.fill(); c.restore();
      curve(c, Ii, function(E){ return Math.min(1, fE(E,1)*sc); }, 4, 8, "#9aa1ab", 1.4, [5,4]); curve(c, Ii, function(E){ return Math.min(1, fE(E,k)*sc); }, 4, 8, "#c0392b", 2.2);
      c.save(); c.strokeStyle="#14171c"; c.setLineDash([3,3]); c.beginPath(); c.moveTo(Ii.X(ES), Ii.Y(0)); c.lineTo(Ii.X(ES), iy1+4); c.stroke(); c.restore();
      /* 第26回：「飛び出せる分子」は赤い部分のすぐ上 */
      var lx=ES+0.9, ly=clamp(Ii.Y(Math.min(1, fE(lx,k)*sc))-9, iy1+12, Ii.Y(0)-14); T(c, "飛び出せる分子", Ii.X(lx), ly, {size:10, bold:true, col:"#c0392b", halo:true}); }
    else T(c, "飛び出せる分子", P.X(ES)+8, P.Y(0)-14, {size:10, bold:true, col:"#c0392b", halo:true});
    T(c, "点線＝25 °C、実線＝いま "+Math.round(this.Tc)+" °C", P.x1, P.y1+2, {size:10.5, col:COL.sub, align:"right", halo:true});
    T(c, "（図は見やすく誇張。温度の差も大きく描いている）", P.x1, P.y1+17, {size:10, col:COL.sub, align:"right", halo:true});
    notebook(c,W,H);
    var ratio=this.ps(this.Tc)/this.ps(25), rr=this.rate()/this.rate0();
    var mh='気温 <b>'+Math.round(this.Tc)+' °C</b>：飛び出せるほど速い分子の数は 25 °C のときの約 <span class="num">'+ratio.toFixed(2)+'</span> 倍（飽和水蒸気圧の比）。'+
      '<br>湿度 '+Math.round(this.RH)+' %・風 '+Math.round(this.wind)+' m/s を合わせた乾く速さは、25 °C・湿度 60 %・風 1 m/s のときの約 <span class="num">'+rr.toFixed(2)+'</span> 倍'+(this.RH>=100? '（湿度 100 % では、飛び出す分子と戻る分子の数が等しく、乾かない）' : '')+'。';
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};
