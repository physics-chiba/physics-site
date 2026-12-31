/* ---------------- ①-1 圧力とは何か（スポンジとおもり） ----------------
   第17回：同じ重さのおもり（直方体 8 cm × 8 cm × 20 cm）を、底面積の小さい向き（立てる）と大きい向き（寝かせる）で
   スポンジに置き、へこみ方の違いを見せる。スタートで、少し高い位置のおもりをそっと下ろして置く。
   へこみの深さは圧力 p＝F/S に比例させる（スポンジをばねのように考えたモデル）。
   世界座標［cm］：x 右、y 奥、z 上。スポンジの下の面 z＝0、上の面 z＝HS。左のスポンジの中心 x＝−XC、右は x＝＋XC。 */
var S09 = {
  HS:8, SW:24, SD:14, XC:15, A:8, B:20, H0:3.5, KD:0.0011, KP:0.0008, WR:2.6, T1:1.4, T2:0.9,
  init:function(sec){
    var self=this; this.sec=sec;
    this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.m=2.0; this.show="F"; this.v3=false; this.cam={az:-30, el:24};
    this.run=new Runner({
      startText:"▶ スタート（おもりを置く）",
      step:function(){ return self.run.t>=self.T1+self.T2+0.3; },
      draw:function(){ self.draw(); },
      info:function(){ return ''; }   /* 第18回：時間の欄は出さない */
    });
    this.run.bind(sec);
    /* 第18回：質量は 2.0 kg に固定（スライダーなし）。表示の切りかえ「力 F｜圧力 p の矢印」はリセットの右。「圧力 p の矢印」は押すまで光らせる */
    this.sg=wireSeg(sec,"show",function(v){ self.show=v; if(v==="p") pb.classList.remove("pglow"); self.draw(); });
    var pb=sec.querySelector('button.seg[data-g="show"][data-v="p"]'); pb.classList.add("pglow");
    var btns=sec.querySelector(".playbar .btns"), grp=document.createElement("span"); grp.className="showgrp";
    var lab=[].slice.call(sec.querySelectorAll(".segl")).filter(function(e){ return /表示/.test(e.textContent); })[0]; if(lab) grp.appendChild(lab);
    sec.querySelectorAll('button.seg[data-g="show"]').forEach(function(b){ grp.appendChild(b); }); btns.appendChild(grp);
    /* ３次元表示（はじめは２次元。「３次元表示」は押されるまで光る） */
    var b3=sec.querySelector(".v3btn"), vb=document.createElement("div"); vb.className="viewbtns3";
    vb.innerHTML='<button class="b tiny3" type="button" data-az="-30" data-el="24">斜め上から</button><button class="b tiny3" type="button" data-az="0" data-el="0">横から</button>';
    this.cv.parentElement.style.position="relative"; this.cv.parentElement.appendChild(vb);
    var set3=function(on){ self.v3=on; b3.classList.toggle("on", on); b3.setAttribute("aria-pressed", on); b3.textContent=on? "２次元表示にする" : "３次元表示"; vb.hidden=!on; self.draw(); };
    b3.addEventListener("click", function(){ b3.classList.remove("pglow"); set3(!self.v3); });
    vb.querySelectorAll("button").forEach(function(b){ b.addEventListener("click", function(){ self.cam.az=parseFloat(b.dataset.az); self.cam.el=parseFloat(b.dataset.el); self.draw(); }); });
    var cv=this.cv, last=null;
    cv.addEventListener("pointerdown", function(ev){ if(!self.v3) return; last={x:ev.clientX,y:ev.clientY}; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); });
    cv.addEventListener("pointermove", function(ev){ if(!self.v3 || !last) return; var dx=ev.clientX-last.x, dy=ev.clientY-last.y; last={x:ev.clientX,y:ev.clientY};
      self.cam.az=((self.cam.az - dx*0.32 + 540)%360)-180; self.cam.el=clamp(self.cam.el - dy*0.26, 0, 88); self.draw(); ev.preventDefault(); });
    var end=function(){ last=null; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    sec.querySelector(".resetall").addEventListener("click", function(){
      self.show="F"; self.sg.set("F"); pb.classList.add("pglow"); self.cam={az:-30, el:24}; set3(false); b3.classList.add("pglow"); self.run.rate=1;
      var sb=sec.querySelector(".slowb"); if(sb) sb.classList.remove("on"); self.run.reset(); });
    onResize(this.cv.parentElement, function(){ self.draw(); });
    set3(false);
  },
  /* 2 つのおもり：k＝0 は立てる（底面 8×8）、k＝1 は寝かせる（底面 20×8）。a×b は底面の x×y、h は高さ */
  blk:function(k){ return k===0? {a:this.A, b:this.A, h:this.B, xc:-this.XC} : {a:this.B, b:this.A, h:this.A, xc:this.XC}; },
  F:function(){ return this.m*9.8; },
  S:function(k){ var o=this.blk(k); return o.a*o.b; },                 /* ［cm²］ */
  p:function(k){ return this.F()/(this.S(k)*1e-4); },                  /* ［Pa］ */
  /* いまの状態：lift＝おもりの底がスポンジの上の面からどれだけ上か［cm］、s＝へこみの割合（0〜1） */
  phase:function(){ var t=this.run.t, T1=this.T1, T2=this.T2;
    if(this.run.state==="idle") return {lift:this.H0, s:0};
    if(t<T1) return {lift:this.H0*(1-t/T1), s:0};
    var u=Math.min(1,(t-T1)/T2); return {lift:0, s:1-Math.pow(1-u,3)}; },
  /* へこみの深さ（スポンジの局所座標 X・Y、中心 0）。底面の長方形の中は一定、外は WR の幅でなめらかに 0 へ */
  dip:function(k, X, Y, s){ var o=this.blk(k), d=this.KD*this.p(k)*s; if(d<=0) return 0;
    var rx=Math.max(Math.abs(X)-o.a/2,0), ry=Math.max(Math.abs(Y)-o.b/2,0), r=Math.hypot(rx,ry);
    return r>=this.WR? 0 : d*(0.5+0.5*Math.cos(Math.PI*r/this.WR)); },
  draw:function(){ if(this.v3) this.draw3(); else this.draw2();
    var h='おもりの質量 '+tex("m")+' ＝ <b>'+this.m.toFixed(1)+'</b> kg　スポンジを押す力 '+tex("F")+' ＝ '+tex("mg")+' ＝ <b>'+this.F().toFixed(1)+'</b> N（どちらも同じ）';
    if(this._mh!==h){ this._mh=h; this.msg.innerHTML=h; } },
  /* 第18回：図の下に「底面積 S ＝ 64 cm²」「圧力 p ＝ F/S ≒ 3.1×10³ Pa」（それぞれの図の下） */
  sup:function(n){ return String(n).replace(/-/g,"⁻").replace(/[0-9]/g,function(d){ return "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]; }); },
  pstr:function(p){ var e=Math.floor(Math.log10(p)), m=p/Math.pow(10,e); if(m>=9.95){ m/=10; e++; } return m.toFixed(1)+"×10"+this.sup(e); },
  eqs:function(c, k, x, y){ var col=k? "#1663b5":"#c0392b", o={size:12.5, bold:true, col:col}, oi={size:14, bold:true, col:col};
    /* 2026-12-31：せまい画面で左右の文字が重ならないよう、となりとの境目（図のまん中）より内側に収まる大きさまで縮める */
    var cw=c.canvas.clientWidth||9999, maxw=2*Math.min(x, cw-x, Math.abs(cw/2-x))-10;
    var put=function(parts, yy){   /* 1 回目は透明で幅をはかり、2 回目に中央そろえで描く */
      var draw1=function(xx){ parts.forEach(function(q){ xx+= q[1]? SYM(c,q[0],null,xx,yy,oi) : T(c,q[0],xx,yy,o); }); return xx; };
      c.save(); c.globalAlpha=0; var tw=draw1(0); c.restore();
      if(tw>maxw && maxw>0){ var f=Math.max(0.72, maxw/tw); o={size:12.5*f, bold:true, col:col}; oi={size:14*f, bold:true, col:col}; c.save(); c.globalAlpha=0; tw=draw1(0); c.restore(); }
      draw1(x-tw/2); o={size:12.5, bold:true, col:col}; oi={size:14, bold:true, col:col}; };
    put([["底面積 "],["S",1],[" ＝ "+this.S(k)+" cm²"]], y);
    put([["圧力 "],["p",1],[" ＝ "],["F",1],["/"],["S",1],[" ≒ "+this.pstr(this.p(k))+" Pa"]], y+18); },
  /* ---------- ２次元（真横から見た図） ---------- */
  draw2:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return clamp(W*0.62, 340, 470); }), c=f.c, W=f.W, H=f.H;
    var s=Math.min((W-24)/(2*this.XC+this.SW+6), (H-116)/(this.HS+this.H0+this.B+2)), X=function(x){ return W/2+x*s; }, Yb=H-84, Y=function(z){ return Yb-z*s; };
    c.clearRect(0,0,W,H);
    var ph=this.phase(), HS=this.HS;
    for(var k=0;k<2;k++){
      var o=this.blk(k), xc=o.xc, L=this.SW/2, n=60, prof=[];
      for(var i=0;i<=n;i++){ var xl=-L+2*L*i/n; prof.push([xl, HS-this.dip(k,xl,0,ph.s)]); }
      /* スポンジ（断面） */
      c.save(); c.beginPath(); c.moveTo(X(xc-L),Y(0)); prof.forEach(function(q){ c.lineTo(X(xc+q[0]),Y(q[1])); }); c.lineTo(X(xc+L),Y(0)); c.closePath();
      c.fillStyle="#f6e08f"; c.fill(); c.strokeStyle="#9c7a1c"; c.lineWidth=1.6; c.stroke(); c.restore();
      /* スポンジの点：へこんだ所ほど縦につまる */
      c.save(); c.fillStyle="#a98422";
      for(var xi=-L+0.8; xi<L-0.4; xi+=1.0){ var top=HS-this.dip(k,xi,0,ph.s);
        for(var zi=0.6; zi<HS; zi+=1.0){ c.beginPath(); c.arc(X(xc+xi),Y(zi*top/HS),1.3,0,7); c.fill(); } }
      c.restore();
      /* 床 */
      c.save(); c.strokeStyle="#3a414c"; c.lineWidth=1.4; c.beginPath(); c.moveTo(X(xc-L-1.2),Y(0)); c.lineTo(X(xc+L+1.2),Y(0)); c.stroke(); c.restore();
      /* おもり */
      var zb=HS-this.dip(k,0,0,ph.s)+ph.lift;
      c.save(); c.fillStyle="#9aa1ab"; c.strokeStyle="#3a414c"; c.lineWidth=1.8; c.fillRect(X(xc-o.a/2),Y(zb+o.h),o.a*s,o.h*s); c.strokeRect(X(xc-o.a/2),Y(zb+o.h),o.a*s,o.h*s); c.restore();
      T(c,"同じ重さ "+this.m.toFixed(1)+" kg", X(xc), Y(zb+o.h)-10, {size:12, bold:true, col:"#3a414c", halo:true, align:"center"});
      /* 力 F（おもりがスポンジを押す力）または圧力の矢印：おもりが置かれてから */
      if(ph.lift<=0){
        var zc=zb;
        if(this.show==="F"){ var Lf=Math.min(5.2*s*this.m/2.0, (zc-0.6)*s+30); fArrow(c,X(xc),Y(zc),X(xc),Y(zc)+Lf,COL.faceF,3.2,11);
          var w1=T(c,"力 ",X(xc)+8,Y(zc)+Lf*0.62,{size:13,bold:true,col:COL.faceF,halo:true}); SYM(c,"F",null,X(xc)+8+w1,Y(zc)+Lf*0.62,{size:15,bold:true,col:COL.faceF,halo:true}); }
        else { var La=this.KP*this.p(k)*s, nA=Math.max(2,Math.round(o.a/1.6));
          for(var j=0;j<nA;j++){ var xa=-o.a/2+(j+0.5)*o.a/nA; arrow(c,X(xc+xa),Y(zc),X(xc+xa),Y(zc)+La,COL.press,2,7); }
          var lx=X(xc+o.a/2)+6, ly=Y(zc)+Math.max(10,La*0.6); if(lx+46>W){ lx=X(xc)-20; ly=Y(zc)+La+12; }   /* 右にはみ出すときは矢印の下に */
          var w2=T(c,"圧力 ",lx,ly,{size:12.5,bold:true,col:"#8a6a00",halo:true}); SYM(c,"p",null,lx+w2,ly,{size:14,bold:true,col:"#8a6a00",halo:true}); }
      }
      this.lab2(c, k, X(xc), H-67); this.eqs(c, k, X(xc), H-30);
      T(c,"スポンジ", X(xc-L)+3, Y(HS)-8, {size:10.5, bold:true, col:"#7a5d12", halo:true});
    }
    T(c,"真横から見た断面", 8, 12, {size:10.5, col:COL.sub});   /* 2026-12-31：右上は「３次元表示」のボタンになったので左上へ */
  },
  /* 図の下の 2 行の見出し */
  lab2:function(c, k, x, y){ var col=k? "#1663b5":"#c0392b";
    T(c, k? "底面積が大きい" : "底面積が小さい", x, y, {size:12.5, bold:true, col:col, align:"center"});
    T(c, k? "→ 圧力が小さい" : "→ 圧力が大きい", x, y+17, {size:12.5, bold:true, col:col, align:"center"}); },
  /* ---------- ３次元（斜め上から。ドラッグで回せる） ---------- */
  draw3:function(){
    var self=this, f=fitCanvas(this.cv, function(W){ return clamp(W*0.6, 330, 470); }), c=f.c, W=f.W, H=f.H;
    var az=this.cam.az, el=this.cam.el, HS=this.HS, L=this.SW/2, D=this.SD/2, XC=this.XC, ph=this.phase();
    /* 縮尺の固定：2 つのスポンジとおもり（いちばん高い位置）がいつも入る */
    var pj0=mkProj3(az,el,1,0,0), x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    [-XC-L,XC+L].forEach(function(x){ [-D,D].forEach(function(y){ [0,HS+self.H0+self.B].forEach(function(z){ var p=pj0.p([x,y,z]); x0=Math.min(x0,p.x); x1=Math.max(x1,p.x); y0=Math.min(y0,p.y); y1=Math.max(y1,p.y); }); }); });
    var mg=14, S=Math.min((W-2*mg)/(x1-x0), (H-2*mg-84)/(y1-y0)), cx=W/2-S*(x0+x1)/2, cy=(H-80)/2-S*(y0+y1)/2+10;
    var pj=mkProj3(az,el,S,cx,cy), P=function(q){ return pj.p(q); }, V=pj.view;
    c.clearRect(0,0,W,H);
    var Q=[];   /* 小さな面（4 点）を全部集めて、奥から順に塗る */
    var shade=function(base, n){ var l=0.55+0.45*Math.max(0, v3dot(v3unit(n),[-0.35,-0.45,0.82])); return "rgb("+base.map(function(v){ return Math.round(v*l); }).join(",")+")"; };
    for(var k=0;k<2;k++){
      var o=this.blk(k), xc=o.xc, st=1.0, nx=Math.round(2*L/st), ny=Math.round(2*D/st);
      var zt=function(X,Y){ return HS-self.dip(k,X,Y,ph.s); };
      /* スポンジの上の面 */
      for(var i=0;i<nx;i++) for(var j=0;j<ny;j++){ var xa=-L+i*st, xb=xa+st, ya=-D+j*st, yb=ya+st;
        var q=[[xc+xa,ya,zt(xa,ya)],[xc+xb,ya,zt(xb,ya)],[xc+xb,yb,zt(xb,yb)],[xc+xa,yb,zt(xa,yb)]];
        var n=v3cross(v3sub(q[1],q[0]),v3sub(q[3],q[0])); if(n[2]<0) n=v3mul(n,-1);
        if(v3dot(n,V)>0) Q.push({q:q, col:shade([246,224,143],n)}); }
      /* スポンジの側面（4 枚）：上のはしはへこみに合わせる。点の模様つき */
      var side=function(pts, nrm){ if(v3dot(nrm,V)<=1e-6) return;
        for(var a=0;a<pts.length-1;a++){ var A=pts[a], B=pts[a+1];
          var q=[[A[0],A[1],0],[B[0],B[1],0],[B[0],B[1],B[2]],[A[0],A[1],A[2]]]; Q.push({q:q, col:shade([236,208,118],nrm), dots:true}); } };
      var edge=function(fn, m){ var a=[]; for(var t=0;t<=m;t++){ var u=t/m, p=fn(u); a.push([xc+p[0],p[1],zt(p[0],p[1])]); } return a; };
      side(edge(function(u){ return [-L+2*L*u,-D]; },nx),[0,-1,0]); side(edge(function(u){ return [-L+2*L*u,D]; },nx),[0,1,0]);
      side(edge(function(u){ return [-L,-D+2*D*u]; },ny),[-1,0,0]); side(edge(function(u){ return [L,-D+2*D*u]; },ny),[1,0,0]);
      /* おもり（直方体）：見えている面を 1 cm くらいに分けて入れる */
      var zb=HS-this.dip(k,0,0,ph.s)+ph.lift, a2=o.a/2, b2=o.b/2;
      var box=[[[-a2,-b2,0],[a2,-b2,0],[a2,-b2,o.h],[-a2,-b2,o.h],[0,-1,0]],[[a2,b2,0],[-a2,b2,0],[-a2,b2,o.h],[a2,b2,o.h],[0,1,0]],
               [[-a2,b2,0],[-a2,-b2,0],[-a2,-b2,o.h],[-a2,b2,o.h],[-1,0,0]],[[a2,-b2,0],[a2,b2,0],[a2,b2,o.h],[a2,-b2,o.h],[1,0,0]],
               [[-a2,-b2,o.h],[a2,-b2,o.h],[a2,b2,o.h],[-a2,b2,o.h],[0,0,1]]];
      box.forEach(function(fc){ var nrm=fc[4]; if(v3dot(nrm,V)<=1e-6) return;
        var p0=fc[0], e1=v3sub(fc[1],fc[0]), e2=v3sub(fc[3],fc[0]), m1=Math.max(1,Math.round(Math.hypot(e1[0],e1[1],e1[2])/1.2)), m2=Math.max(1,Math.round(Math.hypot(e2[0],e2[1],e2[2])/1.2));
        var col= nrm[2]>0.5? shade(k? [176,208,240] : [244,190,182], nrm) : shade([186,192,201],nrm);   /* 2026-12-31：上の面は色を付ける（左は赤、右は青） */
        for(var u=0;u<m1;u++) for(var w=0;w<m2;w++){ var g=function(a,b){ var q=v3add(v3add(p0,v3mul(e1,a/m1)),v3mul(e2,b/m2)); return [xc+q[0],q[1],zb+q[2]]; };
          Q.push({q:[g(u,w),g(u+1,w),g(u+1,w+1),g(u,w+1)], col:col, blk:{k:k, u:u, w:w, m1:m1, m2:m2}}); } });
    }
    Q.forEach(function(it){ it.sp=it.q.map(P); it.d=(it.sp[0].d+it.sp[1].d+it.sp[2].d+it.sp[3].d)/4; });
    Q.sort(function(a,b){ return a.d-b.d; });
    Q.forEach(function(it){ var sp=it.sp; c.beginPath(); sp.forEach(function(p,i){ if(i) c.lineTo(p.x,p.y); else c.moveTo(p.x,p.y); }); c.closePath();
      c.fillStyle=it.col; c.fill(); c.strokeStyle=it.col; c.lineWidth=1.1; c.stroke();
      if(it.dots){ var mx=(sp[0].x+sp[1].x+sp[2].x+sp[3].x)/4, h=it.q[3][2]; c.fillStyle="#a98422";
        for(var zz=0.6; zz<h; zz+=1.0){ var a=P([(it.q[0][0]+it.q[1][0])/2,(it.q[0][1]+it.q[1][1])/2,zz]); c.beginPath(); c.arc(a.x,a.y,Math.max(0.8,S*0.09),0,7); c.fill(); } }
      if(it.blk){ var b=it.blk; c.strokeStyle="#3a414c"; c.lineWidth=1.3; c.beginPath();   /* おもりのふちの線 */
        if(b.u===0){ c.moveTo(sp[0].x,sp[0].y); c.lineTo(sp[3].x,sp[3].y); } if(b.u===b.m1-1){ c.moveTo(sp[1].x,sp[1].y); c.lineTo(sp[2].x,sp[2].y); }
        if(b.w===0){ c.moveTo(sp[0].x,sp[0].y); c.lineTo(sp[1].x,sp[1].y); } if(b.w===b.m2-1){ c.moveTo(sp[3].x,sp[3].y); c.lineTo(sp[2].x,sp[2].y); } c.stroke(); } });
    /* 矢印と文字（いちばん前に） */
    for(var k2=0;k2<2;k2++){ var o2=this.blk(k2), zb2=HS-this.dip(k2,0,0,ph.s)+ph.lift, top=P([o2.xc+o2.a/2, -o2.b/2, zb2+o2.h]);
      var tc=P([o2.xc, 0, zb2+o2.h]); T(c,"同じ重さ "+this.m.toFixed(1)+" kg", tc.x, Math.min(tc.y, top.y)-12, {size:12, bold:true, col:"#3a414c", halo:true, align:"center"});
      if(ph.lift<=0){
        if(this.show==="F"){ var Lf=5.2*this.m/2.0, a0=P([o2.xc,0,zb2]), a1=P([o2.xc,0,zb2-Lf]); fArrow(c,a0.x,a0.y,a1.x,a1.y,COL.faceF,3.2,11);
          var w1=T(c,"力 ",a1.x+8,(a0.y+a1.y)/2+8,{size:13,bold:true,col:COL.faceF,halo:true}); SYM(c,"F",null,a1.x+8+w1,(a0.y+a1.y)/2+8,{size:15,bold:true,col:COL.faceF,halo:true}); }
        else { var La=this.KP*this.p(k2), na=Math.max(2,Math.round(o2.a/2.4)), nb=Math.max(2,Math.round(o2.b/2.4));
          for(var ia=0;ia<na;ia++) for(var ib=0;ib<nb;ib++){ var xa2=o2.xc-o2.a/2+(ia+0.5)*o2.a/na, ya2=-o2.b/2+(ib+0.5)*o2.b/nb, p0=P([xa2,ya2,zb2]), p1=P([xa2,ya2,zb2-La]); arrow(c,p0.x,p0.y,p1.x,p1.y,COL.press,1.8,6); }
          var pp=P([o2.xc+o2.a/2,-o2.b/2,zb2]); var w2=T(c,"圧力 ",pp.x+6,pp.y+12,{size:12.5,bold:true,col:"#8a6a00",halo:true}); SYM(c,"p",null,pp.x+6+w2,pp.y+12,{size:14,bold:true,col:"#8a6a00",halo:true}); }
      }
      /* 2026-12-31：上の面に線を引いて「面積 S」（左のおもりは左へ、右のおもりは右へ） */
      if(el>3){ var tp=[[-1,-1],[1,-1],[1,1],[-1,1]].map(function(s){ return P([o2.xc+s[0]*o2.a/2, s[1]*o2.b/2, zb2+o2.h]); });
        areaLabel(c, tp, k2? 1 : -1, k2? "#1663b5" : "#c0392b", W, 30); }   /* 少し下（おもりの横）に置き、左上の視点ボタンと重ねない */
      var lx=k2? W*0.74 : W*0.26; this.lab2(c, k2, lx, H-67); this.eqs(c, k2, lx, H-30);   /* ３次元は 2 つのスポンジが近いので、文字は図の幅の 1/4・3/4 に */
    }
    T(c,"ドラッグで回せる", W-10, 56, {size:10.5, col:COL.sub, align:"right", halo:true});   /* 2026-12-31：右上は「２次元表示に戻す」のボタンなので、その下へ */
  }
};
