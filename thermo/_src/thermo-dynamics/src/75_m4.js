/* =========================================================================
   モード④ 熱サイクルと熱機関（4-1〜4-3）、モード⑥ カルノーサイクル（6-1）
   ========================================================================= */
/* サイクルの定義。単位：p ×10⁵ Pa、V ×10⁻² m³（pV は ×10³ J）、単原子分子 1 mol */
var CYC = {
  /* 第8回：wt …おもり（on＝のせている区間、off＝この区間の前に手でおろす。最後にまたのせて A に戻る） */
  rect:{ name:"長方形のサイクル（定積＋定圧）", wt:{on:[0,1], off:2}, e:"（＝ 2/13）", pts:{A:[2,1],B:[2,2],C:[4,2],D:[4,1]},
    seg:[{f:"A",t:"B",k:"V",nm:"定積加圧"},{f:"B",t:"C",k:"P",nm:"定圧膨張"},{f:"C",t:"D",k:"V",nm:"定積減圧"},{f:"D",t:"A",k:"P",nm:"定圧圧縮"}] },
  /* 第8回：定積＋定圧＋等温（A→B 定積で圧力 2 倍、B→C 等温膨張で体積 2 倍、C→A 定圧圧縮） */
  tri:{ name:"定積＋定圧＋等温のサイクル", e:"", pts:{A:[2,1],B:[2,2],C:[4,1]},
    seg:[{f:"A",t:"B",k:"V",nm:"定積加圧"},{f:"B",t:"C",k:"T",nm:"等温膨張"},{f:"C",t:"A",k:"P",nm:"定圧圧縮"}] },
  /* 第9回：スターリングサイクル（等温＋定積）。高温 500 K・低温 300 K（カルノーと同じ）、V は 1.5 と 3.0 */
  stir:(function(){ var TH=500, TL=300, V1=1.5, V2=3.0, k=RGAS/1e3;
    return { name:"スターリングサイクル（等温＋定積）", TH:TH, TL:TL, pts:{A:[V1,k*TH/V1],B:[V2,k*TH/V2],C:[V2,k*TL/V2],D:[V1,k*TL/V1]},
      seg:[{f:"A",t:"B",k:"T",nm:"等温膨張",Tc:TH},{f:"B",t:"C",k:"V",nm:"定積減圧"},{f:"C",t:"D",k:"T",nm:"等温圧縮",Tc:TL},{f:"D",t:"A",k:"V",nm:"定積加圧"}] }; })(),
  carnot:(function(){ var g=5/3, TH=500, TL=300, VA=1.0, VB=2.0, r=Math.pow(TH/TL,1/(g-1)), VC=VB*r, VD=VA*r, k=RGAS/1e3;
    return { name:"カルノーサイクル（等温＋断熱）", e:"（＝ 1 − 300/500）", TH:TH, TL:TL, pts:{A:[VA,k*TH/VA],B:[VB,k*TH/VB],C:[VC,k*TL/VC],D:[VD,k*TL/VD]},
      seg:[{f:"A",t:"B",k:"T",nm:"等温膨張",Tc:TH},{f:"B",t:"C",k:"A",nm:"断熱膨張"},{f:"C",t:"D",k:"T",nm:"等温圧縮",Tc:TL},{f:"D",t:"A",k:"A",nm:"断熱圧縮"}] }; })()
};
/* 区間 s の途中（u）の [V, p] と、そこまでのエネルギー [Q, W_した, ΔU]（×10³ J） */
function cycSt(C, s, u){ var a=C.pts[s.f], b=C.pts[s.t], g=5/3, V, p;
  if(s.k==="V"){ V=a[0]; p=a[1]+(b[1]-a[1])*u; }
  else if(s.k==="L"){ V=a[0]+(b[0]-a[0])*u; p=a[1]+(b[1]-a[1])*u; }   /* 第9回：p-V 図上の直線 */
  else { V=a[0]+(b[0]-a[0])*u; p=(s.k==="P")? a[1] : (s.k==="T")? a[0]*a[1]/V : a[1]*Math.pow(a[0]/V,g); }
  var A=a[0]*a[1], Ws=(s.k==="V")? 0 : (s.k==="L")? (a[1]+p)/2*(V-a[0]) : (s.k==="P")? a[1]*(V-a[0]) : (s.k==="T")? A*Math.log(V/a[0]) : (A-p*V)/(g-1), dU=1.5*(p*V-A);
  return {V:V, p:p, Q:dU+Ws, W:Ws, dU:dU}; }

/* ---------------- ④-1 熱サイクル ----------------
   4 つの変化を 4 s ずつ。変化が終わるごとに、下に模式図（教科書のサイクルの模式図の形）を残す */
var S41 = {
  SD:4,
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.cyc="rect"; this.clk=0;
    this.run=new Runner({ again:true, step:function(dt){ self.clk+=dt; self.tb.sync(); return self.run.t>=self.TT(); }, draw:function(){ self.draw(); }, reset:function(){} });
    this.run.bind(sec);
    this.tb=wireTimeBar(sec, this.run, function(){ return self.TT(); }, function(){});
    var setDesc=function(){ var d=sec.querySelector(".cycdesc"); if(d){ d.innerHTML=CYCDESC[self.cyc]; } };
    this.sc=wireSeg(sec,"cyc",function(v){ self.cyc=v; setDesc(); self.run.reset(); self.tb.sync(); self.marks(); self.flow(); });
    /* 第12回：時間のバーに状態の名前（A・B・C…）。押すとその時刻へとぶ */
    var tbar=sec.querySelector(".tbar"); tbar.classList.add("withmk"); tbar.insertAdjacentHTML("beforeend", '<div class="tmarks"></div>');
    this.mkbox=tbar.querySelector(".tmarks");
    this.mkbox.addEventListener("click", function(ev){ var b=ev.target.closest && ev.target.closest("button[data-t]"); if(!b) return; var inp=tbar.querySelector("input");
      inp.value=Math.round(1000*parseFloat(b.dataset.t)/self.TT()); inp.dispatchEvent(new Event("input")); });
    onResize(tbar, function(){ self.marks(); }); setTimeout(function(){ self.marks(); }, 60);
    sec.querySelector(".resetall").addEventListener("click", function(){ self.cyc="rect"; self.sc.set("rect"); var d=sec.querySelector(".cycdesc"); if(d) d.innerHTML=CYCDESC.rect; resetSlow(sec,self.run); self.run.reset(); self.tb.sync(); self.flow(); });
    this.flow();
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ if(self.run.state!=="run"){ self.clk+=dt; self.draw(); } });
    this.draw();
  },
  /* 時間のバーの印：状態 f にいる時刻（その区間の前の「固定具・おもり」の時間の始め）。最後の A は 1 周の終わり */
  marks:function(){ var self=this, C=CYC[this.cyc], a=this.sched(), TTt=this.TT(), box=this.mkbox; if(!box) return;
    var inp=box.parentElement.querySelector("input"), br=box.parentElement.getBoundingClientRect(), ir=inp.getBoundingClientRect(); if(!ir.width) return;
    var th=9, x0=ir.left-br.left+th, w=ir.width-2*th, L=[], seen={};
    a.forEach(function(q){ var i=q.i; if(q.k==="ret"){ L.push([C.seg[C.seg.length-1].t, q.t0]); return; } if(seen[i]) return; seen[i]=1; L.push([C.seg[i].f, q.t0]); });
    box.style.left="0px"; box.style.width=br.width+"px";
    box.innerHTML=L.map(function(o){ return '<button type="button" data-t="'+o[1].toFixed(3)+'" style="left:'+(x0+w*o[1]/TTt).toFixed(1)+'px" aria-label="状態 '+o[0]+' へ">'+o[0]+'</button>'; }).join(""); },
  TR:1.6,
  /* 第8回：時間の並び。区間（4 s）のほかに、おもりを手でおろす時間と、最後に A に戻る（おもりを乗せる）時間 */
  /* 第19回：こま j（区間 j。j＝区間の数のときは A に戻るこま）の前の準備の動作 */
  contOf:function(C,s){ if(s.k==="A") return "断熱材で囲む"; var Qf=cycSt(C,s,1).Q; if(s.k==="T"){ if(s.cn) return s.cn; var hot=s.Tc? (C.TH? s.Tc>=C.TH-1e-6 : s.Tc>400) : Qf>0; return hot? "高温の恒温槽に入れる" : "低温の恒温槽に入れる"; }
    return Qf>5e-3? "高温物体に接触" : Qf<-5e-3? "低温物体に接触" : "断熱材で囲む"; },
  prepList:function(C,j){ var n=C.seg.length, ret=(j===n), s=ret? C.seg[0] : C.seg[j], pv=(j>0)? C.seg[j-1] : null, L=[];
    if(pv && this.lockOf(C,j-1)!==this.lockOf(C,ret? 0 : j)) L.push(this.lockOf(C,ret? 0 : j)? "固定具をつける" : "固定具をはずす");
    if(C.wt && !ret && C.wt.off===j) L.push("おもりをおろす");
    if(C.wt && ret) L.push("おもりを乗せる");
    var cn=this.contOf(C,s); if(!pv || this.contOf(C,pv)!==cn) L.push(cn);
    if(!ret && (s.k==="T" || s.k==="A" || s.k==="L")) L.push(C.pts[s.t][0]>C.pts[s.f][0]? "手を添えて引く" : "手で押す");
    return L; },
  /* 第9回：区間と区間のあいだで、固定具をつける・はずす時間（とおもりをおろす時間）を入れる */
  lockOf:function(C,i){ return C.seg[i].k==="V"; },
  sched:function(){ var C=CYC[this.cyc], a=[], self=this, n=C.seg.length;
    C.seg.forEach(function(s,i){ var lk=(i>0)? [self.lockOf(C,i-1), self.lockOf(C,i)] : null, w=!!(C.wt && C.wt.off===i);
      if(w || (lk && lk[0]!==lk[1])) a.push({k:"off", i:i, d:self.TR, lk:lk, w:w}); a.push({k:"seg", i:i, d:self.SD}); });
    var lkr=[this.lockOf(C,n-1), this.lockOf(C,0)];
    a.push({k:"ret", i:n, d:(C.wt || lkr[0]!==lkr[1])? this.TR : 1.0, lk:lkr}); var t0=0; a.forEach(function(q){ q.t0=t0; t0+=q.d; }); return a; },
  TT:function(){ var a=this.sched(), q=a[a.length-1]; return q.t0+q.d; },
  /* いまの段（t における） */
  phase:function(t){ var a=this.sched(), q=a[0]; for(var i=0;i<a.length;i++){ if(t>=a[i].t0-1e-9) q=a[i]; } return {q:q, u:clamp((t-q.t0)/q.d,0,1)}; },
  /* 模式図 1 こま。j …こまの番号（区間の番号。最後は「① A→B（変化前）」）、o …{u:状態の進み, live:変化中, lift:おもりの持ち上げ 0〜1（null＝おもりなし）, hand:手を描く} */
  frame:function(c, C, j, x, y, w, h, o){
    var ret=(j===C.seg.length), si=ret? 0 : j, s=C.seg[si], st=cycSt(C,s,ret? 0 : o.u), Q=ret? 0 : st.Q, Wd=ret? 0 : st.W, live=!!o.live, ad=(s.k==="A");
    c.save(); c.fillStyle=live? "#fffaf1" : "#fff"; c.strokeStyle=live? "#e07b18" : "#e6e1d7"; c.lineWidth=live? 2 : 1; rrect(c,x,y,w,h,10); c.fill(); c.stroke(); c.restore();
    var big=w>200;
    /* 第13回：最後のこまは「⑤ A に戻る」 */
    T(c, ret? CIRC[j]+" "+s.f+" に戻る" : CIRC[si]+" "+s.f+"→"+s.t+(big? "　" : " ")+s.nm, x+8, y+13, {size:big? 11.5 : 10.5, bold:true});
    var by=y+h-14, cw=Math.min(w*0.34, 70), cx=x+w*0.46, Tk=st.p*st.V*1e3/RGAS, iso=(s.k==="T"), hot=(Q>5e-3), cold=(Q<-5e-3);
    if(ret){ Tk=C.pts.A[0]*C.pts.A[1]*1e3/RGAS; }
    if(!this.gs) this.gs=[0,1,2,3,4].map(function(q){ return new Gas(12, 41+q); });
    var VV=st.V, ch=h-80, L=ch*0.62*VV/4.6, cyB=by-14, F=new CylFrame(cx, cyB, "up");
    ground(c, cx-cw/2-22, cx+cw/2+22, by-2);
    var bathHot=iso? (s.Tc? (C.TH? s.Tc>=C.TH-1e-6 : s.Tc>400) : hot) : false, keep=(!live && !ret && o.u>=1);
    /* 第10回：④ 章のサイクルでは、熱は「高温物体・低温物体に接触させて」出し入れする（吸熱・放熱）。ヒーター（冷却器）は使わない */
    var Qf=cycSt(C,s,1).Q, hotS=(Qf>5e-3), coldS=(Qf<-5e-3), body=(!iso && !ad && (hotS||coldS));
    if(iso){ hotS=bathHot || (!s.Tc && Qf>0); }
    drawCylinder(c, F, {L:L, Lmax:ch*0.80, h:cw, T:Tk, gas:this.gs[j], r:2.6, pt:8, wall:6, lock:(s.k==="V" || !!o.forceLock), lockA:o.lockA, hand:(s.k==="T"||s.k==="A"||s.k==="L") && !o.noHand, rod:16,
      /* 第27回：終わったこま（u≧1）も熱の矢印を残す（止めた絵で） */
      cont:(iso? "bath" : body? (hotS? "hot" : "cold") : "ins"), bathT:Tk, noInsLab:true, heater:false, heat:0, bodyFlow:((live || keep) && body && Math.abs(Q)>5e-4? (hotS? 1 : -1) : 0),
      bathFlow:((live || keep) && iso? (hot? 1 : cold? -1 : 0) : 0), clk:keep? 0.35 : this.clk+j, thermo:true, thLen:18, p0:false, pvt:false});
    /* 第13回：右上に、その状態の内部エネルギー U（単原子分子 1 mol、U＝3/2 pV）。変化の途中は「A→B の途中」、終わったら「状態 B」 */
    var Uu=o.u, Uv=1.5*(ret? C.pts[s.f][0]*C.pts[s.f][1] : st.p*st.V)*1e3, Ut=ret? "（状態 "+s.f+"）" : (Uu<=0? "（状態 "+s.f+"）" : Uu>=1? "（状態 "+s.t+"）" : "（"+s.f+"→"+s.t+" の途中）");
    var uy=y+46; c.save(); c.font="800 "+(big? 11 : 10)+"px "+FONT; var uw=c.measureText("U ＝ "+Math.round(Uv)+" J"+Ut).width; c.restore();
    var ux=x+w-8-uw; SYM(c,"U",null,ux,uy,{size:big? 11.5 : 10.5,bold:true,col:COL.dU,halo:true}); T(c, " ＝ "+Math.round(Uv)+" J"+Ut, ux+9, uy, {size:big? 11 : 10, bold:true, col:COL.dU, halo:true});
    /* 容器の名前は左上 */
    T(c, iso? (s.bl || (hotS? "高温の恒温槽" : "低温の恒温槽")) : body? (hotS? "高温物体（吸熱）" : "低温物体（放熱）") : "断熱材", x+8, y+30, {size:10, bold:true, col:iso? (hotS? "#9b2b21" : "#1f5f99") : body? (hotS? "#9b2b21" : "#1f5f99") : "#7a5230"});
    /* 第19回：変化させる前の準備の動作を、シリンダーの上のあいているところに書く（準備中はオレンジ） */
    var pl=this.prepList(C,j);
    if(pl.length){ var lines=[], cur="準備："; pl.forEach(function(t2,i2){ var add=(i2? "・" : "")+t2; if(cur.length+add.length>(big? 17 : 12) && cur!=="準備："){ lines.push(cur); cur="　"+t2; } else cur+=add; }); lines.push(cur);
      lines.forEach(function(l2,i2){ T(c, l2, cx, y+64+i2*14, {size:big? 10.5 : 9.5, bold:true, col:o.prepNow? "#c9670c" : "#69717d", align:"center", halo:true}); }); }
    /* おもり（と、おもりを持つ手） */
    if(o.lift!==null && o.lift!==undefined){ var wy=cyB-L-8, dy=o.lift*Math.min(56, wy-(y+40)), ww2=cw*0.62, wx0=cx-ww2/2, wtop=wy-14-dy;
      c.save(); c.beginPath(); c.rect(x+1,y+18,w-2,h-19); c.clip();
      c.save(); c.fillStyle="#6d747d"; c.strokeStyle="#2b323c"; c.lineWidth=1; rrect(c, wx0, wtop, ww2, 14, 3); c.fill(); c.stroke(); c.restore();
      T(c, "おもり", cx, wtop+7, {size:9.5, bold:true, col:"#fff", align:"center"});
      if(o.hand) hand(c, cx, wtop-8, -Math.PI/2);
      c.restore(); }
    by=cyB-ch*0.3;
    var hx=cx+cw/2+26;
    /* 第10回：Q のすぐ下に、その熱の値（右上の数字はやめた） */
    if(!ret && Math.abs(Qf)>5e-3 && !ad){ SYM(c,"Q",(s.f+s.t).length<=2? s.f+s.t : null,hx,by-20,{size:12.5,bold:true,col:COL.heat,halo:true});
      T(c, (Q>=0? "+" : "−")+Math.abs(Q*1e3).toFixed(0)+" J", hx, by-2, {size:10.5, bold:true, col:COL.heat, halo:true}); }
    /* 第10回：膨張か圧縮かは、区間の始めと終わりの体積で決める（始まった直後に「された」が出ていた） */
    if(!ret && s.k!=="V"){ var up=(C.pts[s.t][0]>C.pts[s.f][0]), ax=cx-cw/2-22, ay=cyB-L-4; blockArrow(c, ax, up? ay+6 : ay-22, ax, up? ay-22 : ay+6, 7, "#5cc47a");
      symW(c, up? "した" : "された", ax-6, ay-28, {size:12, bold:true, col:COL.work, align:"right", halo:true}); }
  },
  draw:function(){
    var self=this, C=CYC[this.cyc], n=C.seg.length, NF=n+1;
    var f=fitCanvas(this.cv, function(W){ return W<700? clamp(W*2.7, 980, 1120) : clamp(W*0.56, 520, 620); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<700, t=this.run.t, TT=this.TT(), ph=this.phase(t), q=ph.q, done=t>=TT-1e-6;
    /* いまの区間 k と進み u（p-V 図・表に使う） */
    var k=(q.k==="seg")? q.i : (q.k==="off")? q.i : n-1, u=(q.k==="seg")? ph.u : (q.k==="off")? 0 : 1, kfull=(q.k==="off")? q.i : (q.k==="ret")? n : q.i;
    var gh=narrow? H*0.30 : H*0.50;
    /* p-V 図 */
    /* 第13回：T-V 図（クリックで開く）。開いたら p-V 図の右に並べる */
    var pvR=narrow? W-14 : W*0.60; if(this.tvOpen) pvR=narrow? W*0.50-8 : W*0.33;
    var P=plotFrame(c, 50, gh-30, pvR, 22, [0,5], [0,4.5], {xl:"V〔×10⁻² m³〕", yl:"p〔×10⁵ Pa〕", xstep:1, ystep:1});
    var path=function(upto, uu){ var pts=[]; for(var i=0;i<n;i++){ if(i>upto) break; var m=(i<upto)? 30 : Math.max(1,Math.round(30*uu)); for(var j=0;j<=m;j++){ var s=cycSt(C,C.seg[i],(i<upto)? j/30 : uu*j/m); pts.push([s.V,s.p]); } } return pts; };
    var full=path(n,1);
    /* 第12回：囲まれた面積は 1 周が終わってから。途中は ③-1 と同じく、いまの区間の下の面積に色をぬり「W_した ＝ ○○ J」 */
    c.save(); c.beginPath(); full.forEach(function(p2,i){ if(i) c.lineTo(P.X(p2[0]),P.Y(p2[1])); else c.moveTo(P.X(p2[0]),P.Y(p2[1])); }); c.closePath();
    if(done){ c.fillStyle="rgba(92,196,122,.30)"; c.fill(); } c.strokeStyle="#c9c3b8"; c.lineWidth=1.3; c.setLineDash([5,4]); c.stroke(); c.restore();
    var si=(q.k==="seg")? q.i : (q.k==="off" && q.i>0)? q.i-1 : (q.k==="ret")? n-1 : -1, su=(q.k==="seg")? u : 1;
    if(!done && si>=0 && C.seg[si].k!=="V" && su>0.01){ var sg=C.seg[si], e0=cycSt(C,sg,0), eN=cycSt(C,sg,su), Wn=cycSt(C,sg,su).W, pos=Wn>=0;
      c.save(); c.beginPath(); c.moveTo(P.X(e0.V),P.Y(0)); for(var j3=0;j3<=40;j3++){ var s3=cycSt(C,sg,su*j3/40); c.lineTo(P.X(s3.V),P.Y(s3.p)); } c.lineTo(P.X(eN.V),P.Y(0)); c.closePath();
      c.fillStyle=pos? "rgba(92,196,122,.30)" : "rgba(231,76,60,.22)"; c.fill(); c.clip(); c.strokeStyle=pos? "rgba(28,143,74,.5)" : "rgba(192,57,43,.42)"; c.lineWidth=1;
      var Yt=P.Y(4.5), Yb=P.Y(0), hg=Yb-Yt; for(var kx=Math.min(P.X(e0.V),P.X(eN.V))-hg; kx<Math.max(P.X(e0.V),P.X(eN.V))+9; kx+=9){ c.beginPath(); c.moveTo(kx,Yb); c.lineTo(kx+hg,Yt); c.stroke(); } c.restore();
      var mS=cycSt(C,sg,0.5), lc=pos? "#1c6b3a" : "#a03028", oo={size:13, bold:true, col:lc, halo:true}, lxx=P.X(mS.V)-52, lyy=P.Y(mS.p)-(Math.abs(e0.p-eN.p)<0.05? 30 : 16);
      lxx+=symW(c, "した", lxx, lyy, oo); T(c, " ＝ "+(Wn*1e3>=0.5? "+" : Wn*1e3<=-0.5? "−" : "")+Math.abs(Wn*1e3).toFixed(0)+" J", lxx, lyy, {size:13, bold:true, col:lc, halo:true}); }
    var cur=(q.k==="ret")? path(n,1) : path(k,u); c.save(); c.strokeStyle="#c0392b"; c.lineWidth=2.8; c.beginPath(); cur.forEach(function(p2,i){ if(i) c.lineTo(P.X(p2[0]),P.Y(p2[1])); else c.moveTo(P.X(p2[0]),P.Y(p2[1])); }); c.stroke(); c.restore();
    for(var i=0;i<n;i++){ var a=cycSt(C,C.seg[i],0.48), b=cycSt(C,C.seg[i],0.55); arrow(c, P.X(a.V), P.Y(a.p), P.X(b.V), P.Y(b.p), "#3a414c", 1.4, 9); }
    Object.keys(C.pts).forEach(function(nm){ var p2=C.pts[nm], dx=(nm==="A"||nm==="B")? -9 : 9, dy=(nm==="B"||nm==="C")? -10 : 12;
      if(self.cyc==="carnot" || self.cyc==="hp"){ dx=(nm==="A"||nm==="D")? -9 : 9; dy=(nm==="A"||nm==="B")? -8 : 12; }
      if(self.cyc==="tri"){ dx=(nm==="C")? 9 : -9; dy=(nm==="B")? -10 : 12; }
      if(self.cyc==="stir"){ dx=(nm==="A"||nm==="D")? -9 : 9; dy=(nm==="A"||nm==="B")? -8 : 12; }
      dot(c, P.X(p2[0]), P.Y(p2[1]), 4, "#3a414c"); T(c, nm, P.X(p2[0])+dx, P.Y(p2[1])+dy, {size:13, bold:true, serif:true, align:dx<0? "right" : "left", halo:true});
      /* 第9回：点のそばに温度（名前と反対の横に） */
      var tdx=dx<0? 8 : -8, tdy=dy; if(self.cyc==="hp" && (nm==="B" || nm==="D")){ tdx=-tdx; tdy=-tdy; }   /* 第27回：ヒートポンプは B と D の温度が重ならないよう反対側に */
      if(!(narrow && self.tvOpen)) ptTemp(c, P.X(p2[0]), P.Y(p2[1]), p2[0]*p2[1]*1e3/RGAS, {dx:tdx, dy:tdy, col:"#69717d"}); });   /* せまい画面で T-V 図を開いたら、温度は T-V 図で読む */
    if(this.cyc==="carnot"){ T(c, "500 K の等温線", P.X(1.6), P.Y(C.pts.A[0]*C.pts.A[1]/1.6)-12, {size:10, col:"#c0392b", halo:true}); T(c, "300 K", P.X(3.6), P.Y(C.pts.D[0]*C.pts.D[1]/3.6)+14, {size:10, col:"#1f6fb2", halo:true}); }
    if(this.cyc==="tri"){ T(c, "等温線", P.X(3.0), P.Y(4/3.0)-12, {size:10, col:"#c0392b", halo:true}); }
    if(this.cyc==="stir"){ T(c, "500 K の等温線", P.X(2.25), P.Y(C.pts.A[0]*C.pts.A[1]/2.25)-12, {size:10, col:"#c0392b", halo:true}); T(c, "300 K", P.X(2.25), P.Y(C.pts.D[0]*C.pts.D[1]/2.25)+14, {size:10, col:"#1f6fb2", halo:true}); }
    var now=(q.k==="ret")? {V:C.pts.A[0], p:C.pts.A[1]} : cycSt(C,C.seg[k],u); dot(c, P.X(now.V), P.Y(now.p), 6.5, "#c0392b");
    tvButton(this.sec, this, pvR-(narrow? 150 : 172), 0);   /* 第16回：p-V 図と重ならないよう、図の上のすき間に */
    if(this.tvOpen){ var Q=tvFrame(c, pvR+52, gh-30, narrow? W-14 : W*0.60, 22), Tq=function(s3){ return Math.min(s3.p*s3.V*1e3/RGAS, 1190); };
      graphTitle(c, "T-V 図", pvR+96, 14);
      c.save(); c.strokeStyle="#c9c3b8"; c.lineWidth=1.3; c.setLineDash([5,4]); c.beginPath(); C.seg.forEach(function(sg2,i){ for(var j4=0;j4<=30;j4++){ var s4=cycSt(C,sg2,j4/30); if(i===0 && j4===0) c.moveTo(Q.X(s4.V),Q.Y(Tq(s4))); else c.lineTo(Q.X(s4.V),Q.Y(Tq(s4))); } }); c.stroke(); c.restore();
      c.save(); c.strokeStyle="#c0392b"; c.lineWidth=2.8; c.beginPath(); var first=true; for(var i5=0;i5<n;i5++){ if(q.k!=="ret" && !done && i5>k) break; var um=(q.k==="ret" || done || i5<k)? 1 : u;
        for(var j5=0;j5<=30;j5++){ var s5=cycSt(C,C.seg[i5],um*j5/30); if(first){ c.moveTo(Q.X(s5.V),Q.Y(Tq(s5))); first=false; } else c.lineTo(Q.X(s5.V),Q.Y(Tq(s5))); } } c.stroke(); c.restore();
      Object.keys(C.pts).forEach(function(nm){ var p3=C.pts[nm], T3=Math.min(p3[0]*p3[1]*1e3/RGAS,1190); dot(c, Q.X(p3[0]), Q.Y(T3), 4, "#3a414c"); T(c, nm, Q.X(p3[0])-7, Q.Y(T3)-9, {size:12.5, bold:true, serif:true, align:"right", halo:true}); });
      dot(c, Q.X(now.V), Q.Y(Math.min(now.p*now.V*1e3/RGAS,1190)), 6, "#c0392b"); }
    if(done){ var vs=Object.keys(C.pts).map(function(nm){ return C.pts[nm][0]; }), cxm=(Math.min.apply(null,vs)+Math.max.apply(null,vs))/2;
      T(c, C.hp? "囲まれた面積 ＝ 1 周で外から気体にした仕事" : "囲まれた面積 ＝ 1 周で気体がした仕事", P.X(cxm), (this.cyc==="tri")? P.Y(0.55) : (this.cyc==="hp")? P.Y(0.45) : P.Y(this.cyc==="carnot"? 1.25 : 1.5), {size:11, bold:true, col:"#1c6b3a", align:"center", halo:true}); }
    /* 表 */
    var tot={qi:0, qo:0, w:0};
    var rows=C.seg.map(function(s,i){ var e=(i<kfull || done)? cycSt(C,s,1) : (i===k && q.k==="seg")? cycSt(C,s,u) : null; if(e){ if(e.Q>0) tot.qi+=e.Q; else tot.qo-=e.Q; tot.w+=e.W; } return [s,e]; });
    if(!narrow){ var tx=W*0.64, ty=34, lh=24;
      T(c, "熱と仕事〔J〕", tx, ty-12, {size:12, bold:true});
      SYM(c,"Q",null,tx+90+64,ty+8,{size:12.5,bold:true,col:COL.heat,align:"right"}); symW(c,"した",tx+90+128,ty+8,{size:12.5,bold:true,col:COL.work,align:"right"}); T(c,"ΔU",tx+90+192,ty+8,{size:12,bold:true,col:COL.dU,align:"right"});
      rows.forEach(function(r,i){ var y=ty+8+lh*(i+1); T(c, r[0].f+"→"+r[0].t, tx, y, {size:11.5, bold:true}); if(!r[1]) return;
        [r[1].Q, r[1].W, r[1].dU].forEach(function(v,j){ T(c, (v*1e3>=0.5? "+" : v*1e3<=-0.5? "−" : "")+Math.abs(v*1e3).toFixed(0), tx+90+(j+1)*64, y, {size:11.5, col:[COL.heat,COL.work,COL.dU][j], align:"right"}); }); });
      var yt=ty+8+lh*(n+1)+6; c.save(); c.strokeStyle="#d5cfc3"; c.beginPath(); c.moveTo(tx,yt-14); c.lineTo(W-14,yt-14); c.stroke(); c.restore();
      /* 第19回：1 サイクルが終わったら、③-3 の左下の表のように「合計」の行 */
      if(done){ var sm=[0,0,0]; rows.forEach(function(r){ if(r[1]){ sm[0]+=r[1].Q; sm[1]+=r[1].W; sm[2]+=r[1].dU; } });
        T(c, "合計", tx, yt, {size:11.5, bold:true}); sm.forEach(function(v,j){ T(c, (v*1e3>=0.5? "+" : v*1e3<=-0.5? "−" : "")+Math.abs(v*1e3).toFixed(0), tx+90+(j+1)*64, yt, {size:11.5, bold:true, col:[COL.heat,COL.work,COL.dU][j], align:"right"}); });
        yt+=lh+6; c.save(); c.strokeStyle="#d5cfc3"; c.beginPath(); c.moveTo(tx,yt-14); c.lineTo(W-14,yt-14); c.stroke(); c.restore(); }
      if(done && C.hp){ /* 第27回：ヒートポンプは Q_L（外気から）・Q_H（室内へ）・W（外から）・成績係数 */
        SYM(c,"Q","L",tx,yt,{size:12,bold:true,col:COL.heat}); T(c," = "+(tot.qi*1e3).toFixed(0)+" J（外気から吸う）", tx+24, yt, {size:12, bold:true, col:COL.heat});
        SYM(c,"Q","H",tx,yt+lh,{size:12,bold:true,col:COL.heat}); T(c," = "+(tot.qo*1e3).toFixed(0)+" J（室内へ出す）", tx+24, yt+lh, {size:12, bold:true, col:COL.heat});
        var ww2=symW(c,"された",tx,yt+2*lh,{size:12,bold:true,col:COL.work}); T(c," = "+(-tot.w*1e3).toFixed(0)+" J（外から）", tx+ww2, yt+2*lh, {size:12, bold:true, col:COL.work});
        T(c,"成績係数 "+(tot.qo/(-tot.w)).toFixed(2)+"（＝ "+C.TH+"/("+C.TH+"−"+Math.round(C.TL)+")）", tx, yt+3*lh, {size:12.5, bold:true}); }
      else if(done){ SYM(c,"Q","in",tx,yt,{size:12,bold:true,col:COL.heat}); T(c," = "+(tot.qi*1e3).toFixed(0)+" J", tx+24, yt, {size:12, bold:true, col:COL.heat});
        SYM(c,"Q","out",tx,yt+lh,{size:12,bold:true,col:COL.heat}); T(c," = "+(tot.qo*1e3).toFixed(0)+" J", tx+30, yt+lh, {size:12, bold:true, col:COL.heat});
        var ww=symW(c,"した",tx,yt+2*lh,{size:12,bold:true,col:COL.work}); T(c," = "+(tot.w*1e3).toFixed(0)+" J", tx+ww, yt+2*lh, {size:12, bold:true, col:COL.work});
        SYM(c,"e",null,tx,yt+3*lh,{size:13,bold:true}); T(c," = "+(tot.w/tot.qi).toFixed(3)+(C.e||""), tx+10, yt+3*lh, {size:12.5, bold:true});
        }
    }
    /* 模式図：区間ごとに 1 こま＋最後に「① A→B（変化前）」。こまの間に右向きの太い矢印 */
    var ga=narrow? 22 : 24, cols=narrow? 2 : NF, rowsN=Math.ceil(NF/cols), fy=gh+8, fw=(W-16-(cols-1)*ga)/cols, fh=(H-fy-8)/rowsN-(rowsN>1? 8 : 0);
    var vis=function(j){ if(done) return true; if(j===n) return q.k==="ret"; return j<kfull || (j===kfull && (q.k!=="ret")) || q.k==="ret"; };
    var wtState=function(j){ /* おもりの持ち上げ（null＝なし）と手 */
      if(!C.wt) return {lift:null};
      if(j===n){ var pu=(q.k==="ret" && !done)? ph.u : 1; return {lift:Math.max(0,1-pu*1.25), hand:pu<0.95}; }
      if(C.wt.on.indexOf(j)>=0) return {lift:0};
      if(j===C.wt.off && q.k==="off" && q.i===j && q.w) return {lift:ph.u, hand:true};
      return {lift:null}; };
    var pos=function(j){ return [8+(j%cols)*(fw+ga), fy+Math.floor(j/cols)*(fh+8)]; };
    for(var j=0;j<NF;j++){ if(!vis(j)) break; var xy=pos(j), ws=wtState(j);
      var isNow=!done && ((q.k==="seg" && q.i===j) || (q.k==="off" && q.i===j) || (q.k==="ret" && j===n));
      /* 固定具をつける・はずすところ（いまの段だけ動かす） */
      /* 第19回：固定具の出し入れは準備の時間の前の 65 %。手はそのあとで描く */
      var lkA, lkM, pu2=Math.min(1, ph.u/0.65); if(isNow && (q.k==="off" || q.k==="ret") && q.lk && q.lk[0]!==q.lk[1]){ lkA=q.lk[1]? pu2 : 1-pu2; }
      var sj=(j===n)? C.seg[0] : C.seg[j];
      if(lkA!==undefined && sj.k!=="V"){ /* この区間は固定しない：はずす前の固定具を描くため、一時的に固定として描く */ }
      this.frame(c, C, j, xy[0], xy[1], fw, fh, {u:(j===k && q.k==="seg" && !done)? u : (j===kfull && q.k==="off")? 0 : 1, live:(isNow && q.k==="seg" && t>0), lift:ws.lift, hand:ws.hand, lockA:lkA, forceLock:(lkA!==undefined), noHand:(isNow && (q.k==="off" || q.k==="ret") && !done && ph.u<0.65), prepNow:(isNow && (q.k==="off" || q.k==="ret") && !done)});
      if(isNow){ c.save(); c.strokeStyle="#e07b18"; c.lineWidth=2; rrect(c,xy[0],xy[1],fw,fh,10); c.stroke(); c.restore(); }
      if(j+1<NF && vis(j+1) && (j%cols)<cols-1){ var ax0=xy[0]+fw+3, ay0=xy[1]+fh*0.5; blockArrow(c, ax0, ay0, ax0+ga-6, ay0, 9, "#b0806a"); } }
    notebook(c,W,H);
    var lkTxt=function(q2){ return (q2.lk && q2.lk[0]!==q2.lk[1])? (q2.lk[1]? '固定具をつける' : '固定具をはずす') : ''; };
    var nowTxt=(q.k==="off")? [lkTxt(q), q.w? '手でおもりをおろす' : ''].filter(Boolean).join('・')+'（このあと '+CIRC[q.i]+' '+C.seg[q.i].f+'→'+C.seg[q.i].t+'）' : (q.k==="ret")? ((lkTxt(q)? lkTxt(q)+'・' : '')+(C.wt? '手でおもりを乗せて、初めの状態 A に戻った' : '初めの状態 A に戻った')) :
      CIRC[k]+' '+C.seg[k].f+'→'+C.seg[k].t+'（'+C.seg[k].nm+'）';
    var mh='<b>'+C.name+'</b>：いまは '+nowTxt+(this.cyc==="carnot"? '（詳しくは <a href="#6-3">⑥-3</a>）' : '')+
      (done && C.hp? '<br>外気から吸う熱 '+tex("Q_\\mathrm{L}")+' = '+(tot.qi*1e3).toFixed(0)+' J、室内へ出す熱 '+tex("Q_\\mathrm{H}")+' = '+(tot.qo*1e3).toFixed(0)+' J、外からした仕事 '+tex("W")+' = '+(-tot.w*1e3).toFixed(0)+' J（'+tex("Q_\\mathrm{H}=Q_\\mathrm{L}+W")+'）。成績係数 '+tex("\\dfrac{Q_\\mathrm{H}}{W}")+' = <span class="num">'+(tot.qo/(-tot.w)).toFixed(2)+'</span>（加えた仕事の '+(tot.qo/(-tot.w)).toFixed(1)+' 倍の熱を室内へ運べる）' :
       done? '<br>'+tex("Q_\\mathrm{in}")+' = '+(tot.qi*1e3).toFixed(0)+' J、'+tex("Q_\\mathrm{out}")+' = '+(tot.qo*1e3).toFixed(0)+' J、'+tex(WS+"=Q_\\mathrm{in}-Q_\\mathrm{out}")+' = '+(tot.w*1e3).toFixed(0)+' J、熱効率 '+tex("e")+' = <span class="num">'+(tot.w/tot.qi).toFixed(3)+'</span>' : '');
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ---------------- ④-2 熱機関（エンジン） ----------------
   オットーサイクル（30_gas.js の OTTO）。1 サイクル 8 s、2 サイクルで止まる */
var S42 = {
  CT:8, NC:2,
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox"); this.clk=0;
    this.run=new Runner({ again:true, step:function(dt){ self.clk+=dt; self.tb.sync(); return self.run.t>=self.CT*self.NC; }, draw:function(){ self.draw(); }, reset:function(){} });
    this.run.bind(sec);
    this.tb=wireTimeBar(sec, this.run, function(){ return self.CT*self.NC; }, function(){});
    sec.querySelector(".resetall").addEventListener("click", function(){ resetSlow(sec,self.run); self.run.reset(); self.tb.sync(); });
    onResize(this.cv.parentElement, function(){ self.draw(); });
    this.draw();
  },
  draw:function(){
    /* 第5回：④-3 と同じ並べ方。左上＝エンジン、左下＝熱の流れの図、右＝p-V 図 */
    var self=this, f=fitCanvas(this.cv, function(W){ return W<640? clamp(W*1.9, 720, 860) : clamp(W*0.74, 470, 560); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<640, t=this.run.t, u=t/this.CT, st=ottoState(Math.min(u, this.NC-1e-6)), running=this.run.state==="run";
    var R1=narrow? [0,0,W,H*0.42] : [0,0,W*0.50,H*0.64], R2=narrow? [0,H*0.42,W,H*0.64] : [0,H*0.64,W*0.50,H], R3=narrow? [0,H*0.64,W,H] : [W*0.50,0,W,H];
    var ew=Math.min(84,(R1[2]-R1[0])*0.24), ex=R1[0]+(R1[2]-R1[0])*0.42, ey=R1[1]+118, Hs=Math.max(40,(R1[3]-ey-12)/2.62);
    var g=drawEngine(c, ex, ey, ew, Hs, st, this.clk, false);
    T(c, "吸気弁", ex-ew/2-12, ey+4, {size:10.5, bold:true, col:"#1f6fb2", align:"right", halo:true}); T(c, "排気弁", ex+ew/2+12, ey+4, {size:10.5, bold:true, col:"#b5462e", halo:true});
    c.save(); c.strokeStyle="rgba(90,99,110,.6)"; c.lineWidth=1; c.beginPath(); c.moveTo(ex-ew/2-10, ey+2); c.lineTo(ex-ew*0.30, ey-6); c.moveTo(ex+ew/2+10, ey+2); c.lineTo(ex+ew*0.30, ey-6); c.stroke(); c.restore();
    T(c, "点火プラグ", ex, ey-84, {size:10, bold:true, col:COL.sub, align:"center", halo:true});
    if(st.kind==="burn"){ heatFlow(c, ex+ew/2+50, ey+30, ex+ew/2+12, ey+30, 11, (this.clk*1.2)%1, {k:0.9}); SYM(c,"Q","in",ex+ew/2+54,ey+16,{size:13,bold:true,col:COL.heat,halo:true}); }
    if(st.kind==="blow"){ heatFlow(c, ex+ew/2+12, ey+30, ex+ew/2+50, ey+30, 11, (this.clk*1.2)%1, {k:0.9}); SYM(c,"Q","out",ex+ew/2+54,ey+16,{size:13,bold:true,col:COL.heat,halo:true}); }
    T(c, "いまの行程：", R1[0]+12, R1[1]+14, {size:11.5, bold:true, col:COL.sub}); T(c, st.name, R1[0]+86, R1[1]+14, {size:13, bold:true, col:"#c0392b"});
    /* 熱の流れの図（④-3 の図と同じ形）：高温（燃えた気体）→ エンジン → 低温（大気）、エンジンから外へ仕事 W */
    var k=OTTO.g-1, Qin=(OTTO.p3-OTTO.p2)*OTTO.Vc/k*10, Qout=(OTTO.p4-1)*OTTO.Vm/k*10, Wn=Qin-Qout;
    graphTitle(c, "熱の流れ（1 サイクル）", R2[0]+14, R2[1]+16);
    var x0b=R2[0]+12, x1b=R2[2]-12, my=R2[1]+(R2[3]-R2[1])*0.58, bwS=Math.min(96,(x1b-x0b)*0.27), bh2=46, ph2=(this.clk*0.9)%1, on=running;
    var box=function(x,y,w,h2,fill,stroke,l1,l2,col){ c.save(); c.fillStyle=fill; c.strokeStyle=stroke; c.lineWidth=1.5; rrect(c,x-w/2,y-h2/2,w,h2,8); c.fill(); c.stroke(); c.restore();
      T(c, l1, x, y-(l2? 8 : 0), {size:12, bold:true, col:col, align:"center"}); if(l2) T(c, l2, x, y+10, {size:10.5, col:col, align:"center"}); };
    var xa=x0b+bwS/2, xc=(x0b+x1b)/2, xh=x1b-bwS/2;
    heatFlow(c, xa+bwS/2+2, my, xc-bwS/2-2, my, 18, on? ph2 : 0, {k:0.9});
    heatFlow(c, xc+bwS/2+2, my, xh-bwS/2-2, my, 6+12*Qout/Qin, on? ph2 : 0, {k:0.55, cool:true});
    box(xa, my, bwS, bh2, "#fde3dc", "#c0392b", "高温", "燃えた気体", "#9b2b21");
    box(xc, my, bwS, bh2, "#eef0f3", "#5b636e", "エンジン", "", "#14171c");
    box(xh, my, bwS, bh2, "#dceefc", "#1f6fb2", "低温", "大気", "#1f5f99");
    blockArrow(c, xc, my-bh2/2-3, xc, my-bh2/2-40, 9, "#5cc47a");
    var ww=SYM(c,"W",null,xc+12,my-bh2/2-26,{size:14,bold:true,col:COL.work,halo:true}); T(c, " = "+Math.round(Wn)+" J", xc+12+ww, my-bh2/2-26, {size:11.5, bold:true, col:COL.work, halo:true});
    var lq=function(sub,val,x,col){ SYM(c,"Q",sub,x,my+bh2/2+16,{size:14,bold:true,col:col,halo:true,align:"center"}); T(c, Math.round(val)+" J", x, my+bh2/2+33, {size:11.5, bold:true, col:col, align:"center", halo:true}); };
    lq("in", Qin, (xa+xc)/2, "#c0392b"); lq("out", Qout, (xc+xh)/2, "#1f6fb2");
    if(narrow){ T(c, "※ 点火と排気弁を開くときの変化は、実際は一瞬で起こる。", 8, H-20, {size:9, col:COL.sub}); T(c, "　図では見えるように、そのあいだクランクを止めて、ゆっくり見せている。", 8, H-8, {size:9, col:COL.sub}); }
    else T(c, "※ 点火と排気弁を開くときの変化は、実際は一瞬で起こる。図では見えるように、そのあいだクランクを止めて、ゆっくり見せている。", 8, H-8, {size:9, col:COL.sub});
    /* p-V 図 */
    var gx0=R3[0]+56, gy0=R3[3]-(narrow? 70 : 40), gx1=R3[2]-14, gy1=R3[1]+44;
    if(!narrow){ var gh3=Math.min(gy0-gy1, (gx1-gx0)*0.78), mid3=(gy0+gy1)/2; gy1=mid3-gh3/2; gy0=mid3+gh3/2; }   /* 第9回：縦長すぎないように（④-3 と同じくらい） */
    graphTitle(c, "p-V 図（オットーサイクル）", R3[0]+24, gy1-24);
    var P=plotFrame(c, gx0, gy0, gx1, gy1, [0,4.5], [0,50], {xl:"V〔×10⁻⁴ m³〕", yl:"p〔×10⁵ Pa〕", xstep:1, ystep:10});
    var pts=[]; for(var q0=0;q0<=400;q0++) pts.push(ottoState(q0/400));
    c.save(); c.fillStyle="rgba(92,196,122,.18)"; c.beginPath();
    pts.filter(function(q){ return q.kind!=="in" && q.kind!=="out"; }).forEach(function(q,i){ if(i) c.lineTo(P.X(q.V),P.Y(q.p)); else c.moveTo(P.X(q.V),P.Y(q.p)); }); c.closePath(); c.fill();
    c.strokeStyle="#c9c3b8"; c.lineWidth=1.3; c.setLineDash([5,4]); c.beginPath(); pts.forEach(function(q,i){ if(i) c.lineTo(P.X(q.V),P.Y(q.p)); else c.moveTo(P.X(q.V),P.Y(q.p)); }); c.stroke(); c.restore();
    var uu=u%1; if(t>=this.CT*this.NC-1e-6){ uu=1; }
    c.save(); c.strokeStyle="#c0392b"; c.lineWidth=2.6; c.beginPath(); var n=Math.round(400*uu); for(var j=0;j<=n;j++){ var q=ottoState(Math.min(j/400,0.99999)); if(j) c.lineTo(P.X(q.V),P.Y(q.p)); else c.moveTo(P.X(q.V),P.Y(q.p)); } c.stroke(); c.restore();
    /* 第9回：角の点に温度（吸気を 300 K として、T は pV に比例） */
    [[OTTO.Vm,1,8,12],[OTTO.Vc,OTTO.p2,8,6],[OTTO.Vc,OTTO.p3,10,-2],[OTTO.Vm,OTTO.p4,8,-10]].forEach(function(q){ dot(c, P.X(q[0]), P.Y(q[1]), 3.5, "#3a414c"); ptTemp(c, P.X(q[0]), P.Y(q[1]), 300*q[0]*q[1]/OTTO.Vm, {dx:q[2], dy:q[3], col:"#69717d"}); });
    dot(c, P.X(st.V), P.Y(st.p), 6.5, "#c0392b");
    T(c, "圧縮（断熱）", P.X(1.05)+6, P.Y(Math.pow(OTTO.Vm/1.05,OTTO.g))+6, {size:10.5, col:COL.sub, halo:true});
    T(c, "膨張（断熱）", P.X(1.6), P.Y(OTTO.p3*Math.pow(OTTO.Vc/1.6,OTTO.g))-12, {size:10.5, col:COL.sub, halo:true});
    T(c, "吸気・排気", P.X(OTTO.Vm)-8, P.Y(1)-10, {size:10.5, col:COL.sub, align:"right", halo:true});   /* 第13回：軸の数字と重ならないよう右上に */
    T(c, "点火", P.X(OTTO.Vc)+8, P.Y((OTTO.p2+OTTO.p3)/2), {size:10.5, col:COL.heat, halo:true});
    notebook(c,W,H);
    var e=1-Math.pow(OTTO.Vc/OTTO.Vm, OTTO.g-1);
    var mh='いまの行程：<b>'+st.name+'</b>　体積 '+tex("V")+' = <span class="num">'+st.V.toFixed(2)+'</span> ×10⁻⁴ m³　圧力 '+tex("p")+' = <span class="num">'+st.p.toFixed(1)+'</span> ×10⁵ Pa'+
      '<br>圧縮比 '+(OTTO.Vm/OTTO.Vc).toFixed(0)+' のオットーサイクルの熱効率は '+tex("e")+' ≒ <span class="num">'+e.toFixed(2)+'</span>（理想化した値。実際のガソリン機関は 0.2〜0.3）';
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};

/* ---------------- ④-2 ヒートポンプ（第27回：④-1 と同じ作りに） ----------------
   カルノーサイクルを逆向きに回す（A→D 断熱膨張、D→C 外気で等温膨張、C→B 断熱圧縮、B→A 室内で等温圧縮）。
   ④-1 の S41（p-V 図・T-V 図・熱と仕事の表・1 サイクルの連続図）をそのまま使う（Object.create）。室内 320 K、外気 TL はスライダー */
function makeHP(TL){ var g=5/3, TH=320, VA=1.0, VB=2.0, r=Math.pow(TH/TL,1/(g-1)), k=RGAS/1e3;
  return { name:"ヒートポンプ（逆向きのカルノーサイクル）", hp:true, TH:TH, TL:TL, pts:{A:[VA,k*TH/VA],B:[VB,k*TH/VB],C:[VB*r,k*TL/(VB*r)],D:[VA*r,k*TL/(VA*r)]},
    seg:[{f:"A",t:"D",k:"A",nm:"断熱膨張"},{f:"D",t:"C",k:"T",nm:"等温膨張",Tc:TL,bl:"外気（低温）",cn:"外気に触れさせる"},
         {f:"C",t:"B",k:"A",nm:"断熱圧縮"},{f:"B",t:"A",k:"T",nm:"等温圧縮",Tc:TH,bl:"室内（高温）",cn:"室内の空気に触れさせる"}] }; }
CYC.hp=makeHP(260);
var S43 = Object.create(S41);
S43.init=function(sec){
  var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
  this.cyc="hp"; this.clk=0; this.gs=null; this.tvOpen=false; this.TL=260; CYC.hp=makeHP(260);
  this.run=new Runner({ again:true, step:function(dt){ self.clk+=dt; self.tb.sync(); return self.run.t>=self.TT(); }, draw:function(){ self.draw(); }, reset:function(){} });
  this.run.bind(sec);
  this.tb=wireTimeBar(sec, this.run, function(){ return self.TT(); }, function(){});
  this.sL=wireSlider(sec,"TL",function(v){ return v.toFixed(0)+" K（"+Math.round(v-273)+" ℃）"; },function(v){ self.TL=v; CYC.hp=makeHP(v); self.run.reset(); self.tb.sync(); self.marks(); self.flow(); });
  var tbar=sec.querySelector(".tbar"); tbar.classList.add("withmk"); tbar.insertAdjacentHTML("beforeend", '<div class="tmarks"></div>');
  this.mkbox=tbar.querySelector(".tmarks");
  this.mkbox.addEventListener("click", function(ev){ var b=ev.target.closest && ev.target.closest("button[data-t]"); if(!b) return; var inp=tbar.querySelector("input");
    inp.value=Math.round(1000*parseFloat(b.dataset.t)/self.TT()); inp.dispatchEvent(new Event("input")); });
  onResize(tbar, function(){ self.marks(); }); setTimeout(function(){ self.marks(); }, 60);
  sec.querySelector(".resetall").addEventListener("click", function(){ self.TL=260; self.sL.set(260); CYC.hp=makeHP(260); resetSlow(sec,self.run); self.run.reset(); self.tb.sync(); self.marks(); self.flow(); });
  onResize(this.cv.parentElement, function(){ self.draw(); });
  idleLoop(sec, function(dt){ if(self.run.state!=="run"){ self.clk+=dt; self.draw(); } });
  /* 第32回：エアコンのカードの「冷房のとき」スイッチ */
  var acc=sec.querySelector(".accard"), sw=acc && acc.querySelector(".acsw");
  if(sw) sw.addEventListener("click", function(){ var on=sw.getAttribute("aria-pressed")!=="true"; sw.setAttribute("aria-pressed", on? "true" : "false"); acc.classList.toggle("cooling", on);
    var w=acc.querySelector(".acwhen"); if(w) w.textContent=on? "（冷房のとき）" : "（暖房のとき）"; });
  this.flow(); this.draw();
};
/* 成績係数のカードの中の「エネルギーの流れ」 */
S43.flow=function(){ var b=this.sec.querySelector(".flowbox.hp"); if(!b) return; var C=CYC.hp, s=cycSum(C);
  b.innerHTML=flowSVG({pump:true, hot:"室内", cold:"外気", TH:C.TH, TL:Math.round(C.TL), qh:-s.qo, ql:s.qi, w:-s.w}); };
/* 1 サイクルの熱と仕事の合計（×10³ J → J）。qi＝受け取った熱、qo＝放出した熱（負）、w＝気体がした仕事 */
function cycSum(C){ var qi=0, qo=0, w=0; C.seg.forEach(function(sg){ var e=cycSt(C,sg,1); if(e.Q>0) qi+=e.Q; else qo+=e.Q; w+=e.W; }); return {qi:qi*1e3, qo:qo*1e3, w:w*1e3}; }
/* 第27回：エネルギーの流れの図（SVG）。熱機関（④-1）とヒートポンプ（④-2）を同じ形で、向きだけ逆に描いて対にする。
   o …{pump, hot, cold, TH, TL, qh（高温側の熱の大きさ）, ql（低温側）, w（仕事の大きさ）} */
function flowSVG(o){ var W=300, H=270, bx=96, bw=108, bh=44, yT=10, yM=113, yB=216, mx=bx+bw/2, red="#c0392b", blue="#1f6fb2", grn="#1c8f4a", org="#e07b18";
  var qmax=Math.max(o.qh, o.ql, 1), wd=function(q){ return 6+16*q/qmax; };
  var arr=function(x,y1,y2,wq,col){ var up=y2<y1, hd=10, a=wq/2; var tip=y2, base=up? y2+hd : y2-hd;
    return '<path d="M'+(x-a)+' '+y1+' L'+(x-a)+' '+base+' L'+(x-a-5)+' '+base+' L'+x+' '+tip+' L'+(x+a+5)+' '+base+' L'+(x+a)+' '+base+' L'+(x+a)+' '+y1+' Z" fill="'+col+'" opacity=".85"/>'; };
  var box=function(y,fill,st,l1,l2,col){ return '<rect x="'+bx+'" y="'+y+'" width="'+bw+'" height="'+bh+'" rx="9" fill="'+fill+'" stroke="'+st+'" stroke-width="1.6"/>'+
    '<text x="'+mx+'" y="'+(y+(l2? 19 : 27))+'" text-anchor="middle" font-size="13" font-weight="800" fill="'+col+'">'+l1+'</text>'+(l2? '<text x="'+mx+'" y="'+(y+35)+'" text-anchor="middle" font-size="11" fill="'+col+'">'+l2+'</text>' : ''); };
  var lab=function(x,y,sym,sub,val,col,anc){ return '<text x="'+x+'" y="'+y+'" text-anchor="'+(anc||"start")+'" font-size="14" font-weight="800" fill="'+col+'" font-style="italic" font-family="KaTeX_Main,serif">'+sym+'<tspan font-size="10" font-style="normal" dy="3">'+sub+'</tspan></text>'+
    (val!==null? '<text x="'+x+'" y="'+(y+16)+'" text-anchor="'+(anc||"start")+'" font-size="11" font-weight="700" fill="'+col+'">'+Math.round(val)+' J</text>' : ''); };
  var g='<svg class="flowsvg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="エネルギーの流れの図">';
  g+=box(yT,"#fde3dc",red,o.hot||"高温の物体",o.TH? "高温 "+o.TH+" K" : "", "#9b2b21");
  g+=box(yM,"#eef0f3","#5b636e",o.pump? "ヒートポンプ" : "熱機関", "（中の気体）", "#14171c");
  g+=box(yB,"#dceefc",blue,o.cold||"低温の物体",o.TL? "低温 "+o.TL+" K" : "", "#1f5f99");
  var ax=mx-14;
  if(!o.pump){ g+=arr(ax, yT+bh+2, yM-2, wd(o.qh), org)+arr(ax, yM+bh+2, yB-2, wd(o.ql), org);
    g+=lab(ax+22, yT+bh+22, "Q", "in", o.qh, org)+lab(ax+22, yM+bh+22, "Q", "out", o.ql, org);
    var wy=yM+bh/2; g+='<path d="M'+(bx+bw+2)+' '+(wy-6)+' L'+(bx+bw+44)+' '+(wy-6)+' L'+(bx+bw+44)+' '+(wy-12)+' L'+(bx+bw+60)+' '+wy+' L'+(bx+bw+44)+' '+(wy+12)+' L'+(bx+bw+44)+' '+(wy+6)+' L'+(bx+bw+2)+' '+(wy+6)+' Z" fill="'+grn+'" opacity=".85"/>';
    g+=lab(bx+bw+8, wy-30, "W", "した", o.w, grn)+'<text x="'+(bx+bw+8)+'" y="'+(wy+26)+'" font-size="10.5" font-weight="700" fill="'+grn+'">外へ仕事</text>'; }
  else { g+=arr(ax, yB-2, yM+bh+2, wd(o.ql), org)+arr(ax, yM-2, yT+bh+2, wd(o.qh), org);
    g+=lab(ax+22, yT+bh+22, "Q", "H", o.qh, org)+lab(ax+22, yM+bh+22, "Q", "L", o.ql, org);
    var wy2=yM+bh/2; g+='<path d="M'+(bx-60)+' '+(wy2-6)+' L'+(bx-18)+' '+(wy2-6)+' L'+(bx-18)+' '+(wy2-12)+' L'+(bx-2)+' '+wy2+' L'+(bx-18)+' '+(wy2+12)+' L'+(bx-18)+' '+(wy2+6)+' L'+(bx-60)+' '+(wy2+6)+' Z" fill="'+grn+'" opacity=".85"/>';
    g+=lab(bx-58, wy2-30, "W", "", o.w, grn)+'<text x="'+(bx-58)+'" y="'+(wy2+26)+'" font-size="10.5" font-weight="700" fill="'+grn+'">外から仕事</text>'; }
  return g+'</svg>'; }
S41.flow=function(){ var b=this.sec && this.sec.querySelector(".flowbox.eng"); if(!b) return; var C=CYC[this.cyc], s=cycSum(C);
  b.innerHTML=flowSVG({pump:false, TH:C.TH, TL:C.TL, qh:s.qi, ql:-s.qo, w:s.w}); };

/* ---------------- ⑥-1 カルノーサイクル（第3回：⑤ から ⑥ へ） ----------------
   T_H・T_L をスライダーで。V_A＝1.0、V_B＝2.0（×10⁻² m³）、単原子分子 1 mol */
var S61 = {
  SD:2.5,
  init:function(sec){
    var self=this; this.sec=sec; this.cv=sec.querySelector("canvas.main"); this.msg=sec.querySelector(".msgbox");
    this.TH=600; this.TL=300; this.clk=0; this.gas=new Gas(24, 61);
    this.run=new Runner({ again:true, step:function(dt){ self.clk+=dt; self.mv(dt); self.tb.sync(); return self.run.t>=4*self.SD; }, draw:function(){ self.draw(); }, reset:function(){} });
    this.run.bind(sec);
    this.tb=wireTimeBar(sec, this.run, function(){ return 4*self.SD; }, function(){});
    this.sH=wireSlider(sec,"TH",function(v){ return v.toFixed(0)+" K"; },function(v){ self.TH=v; self.run.reset(); self.tb.sync(); });
    this.sL=wireSlider(sec,"TL",function(v){ return v.toFixed(0)+" K"; },function(v){ self.TL=v; self.run.reset(); self.tb.sync(); });
    sec.querySelector(".resetall").addEventListener("click", function(){ self.TH=600; self.TL=300; self.sH.set(600); self.sL.set(300); resetSlow(sec,self.run); self.run.reset(); self.tb.sync(); });
    onResize(this.cv.parentElement, function(){ self.draw(); });
    idleLoop(sec, function(dt){ if(self.run.state!=="run"){ self.clk+=dt; self.mv(dt); self.draw(); } });
    this.draw();
  },
  C:function(){ var g=5/3, VA=1.0, VB=2.0, r=Math.pow(this.TH/this.TL,1/(g-1)), k=RGAS/1e3;
    return {pts:{A:[VA,k*this.TH/VA],B:[VB,k*this.TH/VB],C:[VB*r,k*this.TL/(VB*r)],D:[VA*r,k*this.TL/(VA*r)]},
      seg:[{f:"A",t:"B",k:"T",nm:"等温膨張（高温の物体から熱を受け取る）",cont:"hot",dir:1},{f:"B",t:"C",k:"A",nm:"断熱膨張（温度が下がる）",cont:"ins",dir:1},
           {f:"C",t:"D",k:"T",nm:"等温圧縮（低温の物体へ熱を出す）",cont:"cold",dir:-1},{f:"D",t:"A",k:"A",nm:"断熱圧縮（温度が上がる）",cont:"ins",dir:-1}]}; },
  now:function(){ var C=this.C(), t=this.run.t, k=Math.min(3,Math.floor(t/this.SD)), u=clamp((t-k*this.SD)/this.SD,0,1); if(t>=4*this.SD-1e-6){ k=3; u=1; } return {C:C, k:k, u:u, q:cycSt(C, C.seg[k], u)}; },
  mv:function(dt){ var n=this.now(), Tk=n.q.p*n.q.V*1e3/RGAS; if(this.g) this.gas.step(dt, this.g.L, this.g.h, 52*Math.sqrt(Tk/300), 4); },
  /* 第17回：⑥-3 オットーサイクル・④-2 ヒートポンプと同じ並べ方。左上＝シリンダー、左下＝エネルギーの流れ、右＝p-V 図 */
  draw:function(){
    /* 第28回：p-V 図の縦を前の 6 割に（せまい画面は図の下の部分だけ短くする） */
    var NK=0.56+0.44*0.6, self=this, f=fitCanvas(this.cv, function(W){ return W<640? clamp(W*1.9, 720, 860)*NK : clamp(W*0.50, 380, 460); }), c=f.c, W=f.W, H=f.H;
    c.clearRect(0,0,W,H);
    var narrow=W<640, n=this.now(), C=n.C, k=n.k, u=n.u, q=n.q, t=this.run.t, done=t>=4*this.SD-1e-6, sg=C.seg[k], Tk=q.p*q.V*1e3/RGAS, running=this.run.state==="run", Hb=narrow? H/NK : H;
    var R1=narrow? [0,0,W,Hb*0.32] : [0,0,W*0.48,H*0.54], R2=narrow? [0,Hb*0.32,W,Hb*0.56] : [0,H*0.54,W*0.48,H], R3=narrow? [0,Hb*0.56,W,H] : [W*0.48,(H-(44+0.6*(H-82)+38))/2-20,W,(H+(44+0.6*(H-82)+38))/2-20];
    var ox=R1[0]+44, h=Math.min(80,(R1[3]-R1[1])*0.40), Lmax=(R1[2]-R1[0])-ox-96, vmax0=C.pts.C[0], L=Lmax*q.V/(vmax0*1.05), cy=R1[1]+(R1[3]-R1[1])*0.58;
    this.g={L:L, h:h};
    var cont=(sg.cont==="ins")? "ins" : "bath";
    drawCylinder(c, new CylFrame(ox, cy, "right"), {L:L, Lmax:Lmax, h:h, T:Tk, gas:this.gas, r:3.6, pt:13, rod:28, hand:true, cont:cont, bathT:(sg.cont==="hot"? this.TH : this.TL), noInsLab:false, thermo:true, thLen:22, clk:this.clk, p0:false});
    var CC=["#c0392b","#7a6635","#1f6fb2","#7a6635"];
    T(c, CIRC[k]+" "+sg.f+"→"+sg.t+"　"+sg.nm, R1[0]+12, R1[1]+16, {size:narrow? 11.5 : 12.5, bold:true, col:CC[k]});
    if(sg.cont!=="ins") T(c, sg.cont==="hot"? "（高温の物体 "+this.TH+" K）" : "（低温の物体 "+this.TL+" K）", ox-10, cy+h/2+48, {size:10.5, col:COL.sub});
    var rodX=ox+L+13+28+30; T(c, sg.dir>0? "気体がピストンを押す →" : "← 手で押す", Math.min(rodX, R1[2]-70), cy+h/2+30, {size:11, bold:true, col:"#9c4e06", align:"center", halo:true});
    if(running && sg.k==="T"){ var ph=(this.clk*0.9)%1, hx=ox+Math.min(L*0.5, 60);
      if(sg.cont==="cold") heatFlow(c, hx, cy+h/2-10, hx, cy+h/2+40, 10, ph, {k:0.6, cool:true}); else heatFlow(c, hx, cy+h/2+40, hx, cy+h/2-10, 10, ph, {k:0.9}); }
    /* エネルギーの流れ（1 サイクル）：高温 → エンジン → 低温、上へ仕事 W */
    var Qin=RGAS*this.TH*Math.log(2), Qout=RGAS*this.TL*Math.log(2), Wn=Qin-Qout;
    graphTitle(c, "エネルギーの流れ（1 サイクル）", R2[0]+16, R2[1]+18);
    var x0b=R2[0]+12, x1b=R2[2]-12, my=R2[1]+(R2[3]-R2[1])*0.62, bwS=Math.min(96,(x1b-x0b)*0.27), bh2=46, ph2=(this.clk*0.9)%1, on=running || done;
    var box=function(x,y,w,h2,fill,stroke,l1,l2,col){ c.save(); c.fillStyle=fill; c.strokeStyle=stroke; c.lineWidth=1.5; rrect(c,x-w/2,y-h2/2,w,h2,8); c.fill(); c.stroke(); c.restore();
      T(c, l1, x, y-(l2? 8 : 0), {size:12, bold:true, col:col, align:"center"}); if(l2) T(c, l2, x, y+10, {size:11, col:col, align:"center"}); };
    var xa=x0b+bwS/2, xc=(x0b+x1b)/2, xh=x1b-bwS/2;
    heatFlow(c, xa+bwS/2+2, my, xc-bwS/2-2, my, 18, on? ph2 : 0, {k:0.9});
    heatFlow(c, xc+bwS/2+2, my, xh-bwS/2-2, my, 6+12*Qout/Qin, on? ph2 : 0, {k:0.55, cool:true});
    box(xa, my, bwS, bh2, "#fde3dc", "#c0392b", "高温", this.TH+" K", "#9b2b21");
    box(xc, my, bwS, bh2, "#eef0f3", "#5b636e", "熱機関", "", "#14171c");
    box(xh, my, bwS, bh2, "#dceefc", "#1f6fb2", "低温", this.TL+" K", "#1f5f99");
    blockArrow(c, xc, my-bh2/2-3, xc, my-bh2/2-40, 9, "#5cc47a");
    var ww=SYM(c,"W",null,xc+12,my-bh2/2-26,{size:14,bold:true,col:COL.work,halo:true}); T(c, " = "+Math.round(Wn)+" J", xc+12+ww, my-bh2/2-26, {size:11.5, bold:true, col:COL.work, halo:true});
    var lq=function(sub,val,x,col){ SYM(c,"Q",sub,x,my+bh2/2+16,{size:14,bold:true,col:col,halo:true,align:"center"}); T(c, Math.round(val)+" J", x, my+bh2/2+33, {size:11.5, bold:true, col:col, align:"center", halo:true}); };
    lq("in", Qin, (xa+xc)/2, "#c0392b"); lq("out", Qout, (xc+xh)/2, "#1f6fb2");
    /* p-V 図（時計回り） */
    var vmax=C.pts.C[0]*1.1, pmax=C.pts.A[1]*1.15;
    graphTitle(c, "p-V 図（カルノーサイクル）", R3[0]+(narrow? 16 : 24), R3[1]+20);
    var P=plotFrame(c, R3[0]+56, R3[3]-38, R3[2]-14, R3[1]+44, [0,vmax], [0,pmax], {xl:"V〔×10⁻² m³〕", yl:"p〔×10⁵ Pa〕"});
    var all=[]; C.seg.forEach(function(s2){ for(var j=0;j<=40;j++){ var q2=cycSt(C,s2,j/40); all.push([q2.V,q2.p]); } });
    c.save(); c.fillStyle="rgba(92,196,122,"+(done? 0.32 : 0.12)+")"; c.beginPath(); all.forEach(function(p2,i){ if(i) c.lineTo(P.X(p2[0]),P.Y(p2[1])); else c.moveTo(P.X(p2[0]),P.Y(p2[1])); }); c.closePath(); c.fill(); c.restore();
    C.seg.forEach(function(s2,i){ c.save(); c.strokeStyle=CC[i]; c.lineWidth=2.6; c.globalAlpha=(i<=k || done)? 1 : 0.35; c.beginPath();
      var top=(i===k && !done)? u : 1; for(var j=0;j<=40;j++){ var q2=cycSt(C,s2,(i>k && !done)? j/40 : top*j/40); if(j) c.lineTo(P.X(q2.V),P.Y(q2.p)); else c.moveTo(P.X(q2.V),P.Y(q2.p)); } c.stroke(); c.restore();
      var mid=cycSt(C,s2,0.55), nx=cycSt(C,s2,0.6); arrow(c, P.X(mid.V), P.Y(mid.p), P.X(nx.V), P.Y(nx.p), CC[i], 2, 9); });
    ["A","B","C","D"].forEach(function(nm){ var p2=C.pts[nm], dx=(nm==="A"||nm==="D")? -9 : 9, dy=(nm==="A"||nm==="B")? -9 : 13; dot(c, P.X(p2[0]), P.Y(p2[1]), 4, "#3a414c"); T(c, nm, P.X(p2[0])+dx, P.Y(p2[1])+dy, {size:13, bold:true, serif:true, align:dx<0? "right" : "left", halo:true}); });
    var lab=function(sub, val, x, y, col){ var w=SYM(c,"T",sub,x,y,{size:13,bold:true,col:col,halo:true}); T(c," = "+val+" K", x+w, y, {size:11.5, bold:true, col:col, halo:true}); };
    lab("H", this.TH, P.X((C.pts.A[0]+C.pts.B[0])/2)+8, P.Y((C.pts.A[1]+C.pts.B[1])/2)-8, "#c0392b");
    lab("L", this.TL, P.X((C.pts.C[0]+C.pts.D[0])/2)-30, P.Y((C.pts.C[1]+C.pts.D[1])/2)+(narrow? -14 : 20), "#1f6fb2");   /* 第28回：せまい画面は V 軸の目盛りと重ならないよう線の上に */
    dot(c, P.X(q.V), P.Y(q.p), 6.5, CC[k]);
    notebook(c,W,H);
    var e1=Wn/Qin, e2=1-this.TL/this.TH;
    var mh='いまは '+CIRC[k]+' '+sg.f+'→'+sg.t+'（'+sg.nm+'）<br>'+tex("e=\\dfrac{"+WS+"}{Q_\\mathrm{in}}")+' = '+Math.round(Wn)+' / '+Math.round(Qin)+' = <span class="num">'+e1.toFixed(3)+'</span>　'+tex("1-\\dfrac{T_\\mathrm{L}}{T_\\mathrm{H}}")+' = 1 − '+this.TL+'/'+this.TH+' = <span class="num">'+e2.toFixed(3)+'</span>（等しい）';
    if(this._mh!==mh){ this.msg.innerHTML=mh; this._mh=mh; }
  }
};
