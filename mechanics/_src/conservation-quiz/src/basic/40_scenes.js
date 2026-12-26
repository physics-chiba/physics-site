/* =========================================================================
   Part 3 : 場面（シーン）の定義  問1〜問10
   ========================================================================= */

/* ---- 共通の描画ヘルパ ---- */
function MV(a,b){ return '<i style="font-family:KaTeX_Math,serif">'+a+'</i>'+(b?'<sub style="font-size:.8em">'+b+'</sub>':''); }
function vArrow(P,cx,ytop,v,VSC,lab,col,dy,labMid){
  if(Math.abs(v)*VSC<4) return;
  const dx=v*VSC, x0=cx-(dx/2)/P.s;
  P.vec(x0, ytop, dx, dy||0, col||COL.v, labMid?null:lab, {off:12,lw:2.2,tick:"vel"});
  if(labMid&&lab) P.mtextW(cx, ytop+0.26, lab, {size:14, align:"center", col:col||COL.v});
}
function vArrow2(P,cx,cy,vx,vy,VSC,lab,col){
  const dx=vx*VSC, dy=-vy*VSC;
  if(Math.hypot(dx,dy)<4) return;
  P.vec(cx, cy, dx, dy, col||COL.v, lab, {off:12,lw:2.2,tick:"vel"});
}
function fLen(F,FSC){ return F*FSC; }      /* 力の矢印の長さ＝力の大きさ×縮尺（頭打ちなし。1 枚の図の中では同じ縮尺を使う） */
function mgArrow(P,cx,cy,m,FSC,lab,op){ P.vec(cx,cy,0,fLen(m*G,FSC),COL.mg,lab||"mg",Object.assign({off:11,lw:2},op||{})); }
function NArrow(P,cx,ycon,N,FSC,lab,offpx){ P.vec(cx+(offpx||0)/P.s,ycon,0,-fLen(N,FSC),COL.N,lab||"N",{off:11,lw:2}); }

/* 鉛直の速度ベクトル（つねに物体の上側の空間を使う） */
function vArrowV(P,x,y,v,VSC,lab,col){
  const L=Math.abs(v)*VSC; if(L<4) return;
  const Lk=L*(P.k||1);
  if(v<0) P.vec(x, y+Lk/P.s, 0, L, col||COL.v, lab, {off:0,lx:15,ly:-Lk*0.5,lw:2.2,tick:"vel"});
  else    P.vec(x, y, 0, -L, col||COL.v, lab, {off:12,lw:2.2,tick:"vel"});
}

/* 接点から描く「内力」（作用・反作用）の矢印 */
function drawInner(P,xc,y,F){
  const L=Math.max(42, Math.min(72, F*5.0));
  P.vec(xc,y,-L,0,COL.iA,"F",{off:11,lw:3.0,head:10});
  P.vec(xc,y, L,0,COL.iB,"F",{off:11,lw:3.0,head:10});
  P.c.save(); P.c.beginPath(); P.c.arc(P.X(xc),P.Y(y),4.5,0,7);
  P.c.fillStyle=COL.inner; P.c.fill(); P.c.restore();
  P.jtextW(xc,y+0.52,"接点",{size:10.5,col:COL.inner,align:"center"});
}

/* 一体化した2球（完全非弾性）の描画などで使う小物 */
function blockLabel(P,x,y,txt,o){ P.mtextW(x,y,txt,Object.assign({size:15,align:"center",col:COL.ink},o||{})); }

/* =======================================================================
   問1 : なめらかな水平面での弾性衝突（同質量）
   ======================================================================= */
function SC1(){
  const m=1, v0=2, r=0.36, xA0=3.0, xB0=5;
  const tC=(xB0-xA0-2*r)/v0;      // 接触開始
  const DT=0.22;                  // 接触している時間 Δt
  const Xc0=xB0-r;                // 接触開始時の重心位置
  const tEnd=1.70, Fmag=m*v0/DT;
  return {
    id:"q1", world:{x0:2.35,x1:7.65,y0:-0.95,y1:2.85}, minPxPerM:62, maxH:290, tEnd,
    ab:{ta:0.3, tb:1.4},
    slowmo:{t0:Math.max(0,tC-0.05), t1:tC+DT+0.12, k:0.09},
    assume:'数値は $m=1.0$ kg（A・B とも同じ質量）、$v_0=2.0$ m/s、接触時間 $\\Delta t=0.22$ s として計算。',
    stages:[
      {label:"衝突前", balls:[
        {x:0.14,name:"A:m",v:{lab:"v_0",len:56}},
        {x:0.58,name:"B:m",v:{lab:"v=0",len:0}}]},
      {label:"衝突時", contactAt:0.44, impulse:true, h:104, note:"Δt［s］接触",
        balls:[{name:"A"},{name:"B"}]},
      {label:"衝突後", balls:[
        {x:0.18,name:"A",v:{lab:"v_A'=0",len:0}},
        {x:0.60,name:"B",v:{lab:"v_B'=v_0",len:56}}]}
    ],
    st(t){
      let xA,xB,vA,vB,contact=false,d;
      if(t<tC){ xA=xA0+v0*t; xB=xB0; vA=v0; vB=0; d=xB-xA; }
      else{
        const Xc=Xc0+(v0/2)*(t-tC);
        if(t<tC+DT){ const tau=t-tC,u=tau/DT;
          d=2*r-v0*tau+v0*tau*tau/DT; vA=v0*(1-u); vB=v0*u; contact=true; }
        else{ const tau=t-tC-DT; d=2*r+v0*tau; vA=0; vB=v0; }
        xA=Xc-d/2; xB=Xc+d/2;
      }
      return {xA,xB,vA,vB,r,d,contact,F:contact?Fmag:0};
    },
    follow(s){ return (s.xA+s.xB)/2; },
    preBubbles(s){ return [{x:s.xB,y:1.92,text:"静止 v=0",col:COL.B}]; },
    draw(P,s,t,o){
      P.ground(0,2.35,7.65);
      P.jtextW(2.45,2.68,"なめらかな水平面（摩擦なし）",{size:11,col:"#aab3bd",cap:1});
      P.vec(2.55,2.34,34,0,"#c3ccd6","x",{off:10,lw:1.2,size:12,noTick:true});
      [["A",s.xA,s.vA,COL.A],["B",s.xB,s.vB,COL.B]].forEach(([nm,x,v,col])=>{
        P.ball(x,r,r,"#fff",COL.ink,2.2);
        if(o.labels) P.mtextW(x,1.62,nm+":m",{size:15,align:"center",col:col});
        vArrow(P,x,1.28,v,26,(nm==="A"&&t<tC)?"v_0":"v",col);
        if(o.allForces){ mgArrow(P,x+4/P.s,r,m,6.0,"mg"); NArrow(P,x,0,m*G,6.0,"N",-8); }
      });
      if(s.contact && o.inner!==false) drawInner(P,(s.xA+s.xB)/2,r,s.F);
    },
    readout(s,t){ return [
      {k:MV("v","A"),v:fmt(s.vA,2),u:"m/s"},{k:MV("v","B"),v:fmt(s.vB,2),u:"m/s"},
      {k:"運動量 "+MV("p")+" の和",v:fmt(m*s.vA+m*s.vB,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(0.5*m*v0*v0,2),u:"J",wide:1}];},
    q(s){ const pA=m*s.vA,pB=m*s.vB,KA=.5*m*s.vA*s.vA,KB=.5*m*s.vB*s.vB;
      const U=Math.max(0,0.5*m*v0*v0-KA-KB);   // 接触中に変形として蓄えられる弾性エネルギー
      return {p:{parts:[{label:"A",col:COL.A,val:pA,mass:m},{label:"B",col:COL.B,val:pB,mass:m}],total:pA+pB},
              e:{parts:[{label:"A の K",col:COL.A,val:KA},{label:"B の K",col:COL.B,val:KB},
                        {label:"変形の弾性エネルギー",col:COL.U,val:U}],total:KA+KB+U}};},
    events:[
      {t0:tC,t1:tC+DT,col:COL.inner,bub:"内力！\n（作用・反作用）",
       text:"2 球がおよぼし合う力は<b>内力</b>。大きさが同じで向きが逆なので、系全体では力積が打ち消し合い、運動量の総和は変わらない。",
       at:(s)=>[(s.xA+s.xB)/2, r+1.05]},
      {t0:tC+DT,t1:tEnd,bubT1:tC+DT+0.5,col:COL.C,bub:"弾性衝突！",
       text:"弾性衝突（$e=1$）なので、$A$ の運動エネルギーがそっくり $B$ に移り、$A$ は静止する。",
       at:(s)=>[(s.xA+s.xB)/2, 1.80]}
    ]
  };
}

/* =======================================================================
   問2 : 完全非弾性衝突（同質量）
   ======================================================================= */
function SC2(){
  const m=1, v0=2, r=0.36, xA0=3.0, xB0=5;
  const tC=(xB0-xA0-2*r)/v0, DT=0.22, Xc0=xB0-r, vf=v0/2;
  const tEnd=1.85, E0=0.5*m*v0*v0, Fmag=m*vf/DT, dEnd=2*r-v0*DT/2;
  return {
    id:"q2", world:{x0:2.35,x1:7.65,y0:-0.95,y1:2.85}, minPxPerM:62, maxH:290, tEnd,
    ab:{ta:0.3,tb:1.5},
    slowmo:{t0:Math.max(0,tC-0.05), t1:tC+DT+0.12, k:0.09},
    assume:'数値は $m=1.0$ kg（A・B とも同じ質量）、$v_0=2.0$ m/s、接触時間 $\\Delta t=0.22$ s として計算。',
    stages:[
      {label:"衝突前", balls:[
        {x:0.14,name:"A:m",v:{lab:"v_0",len:56}},
        {x:0.58,name:"B:m",v:{lab:"v=0",len:0}}]},
      {label:"衝突時", contactAt:0.44, impulse:true, h:104, note:"Δt［s］接触",
        balls:[{name:"A"},{name:"B"}]},
      {label:"衝突後", contactAt:0.50, note:"一体となって動く",
        balls:[{name:"A"},{name:"B",v:{lab:"v'=v_0/2",len:28}}]}
    ],
    st(t){
      let xA,xB,vA,vB,contact=false,d;
      if(t<tC){ xA=xA0+v0*t; xB=xB0; vA=v0; vB=0; d=xB-xA; }
      else{
        const Xc=Xc0+vf*(t-tC);
        if(t<tC+DT){ const tau=t-tC,u=tau/DT;
          d=2*r-v0*tau+v0*tau*tau/(2*DT); vA=v0*(1-u/2); vB=v0*u/2; contact=true; }
        else{ d=dEnd; vA=vf; vB=vf; }
        xA=Xc-d/2; xB=Xc+d/2;
      }
      return {xA,xB,vA,vB,r,d,contact,one:t>=tC+DT,F:contact?Fmag:0};
    },
    follow(s){ return (s.xA+s.xB)/2; },
    preBubbles(s){ return [{x:s.xB,y:1.92,text:"静止 v=0",col:COL.B}]; },
    draw(P,s,t,o){
      P.ground(0,2.35,7.65);
      P.jtextW(2.45,2.68,"なめらかな水平面（摩擦なし）",{size:11,col:"#aab3bd",cap:1});
      P.vec(2.55,2.34,34,0,"#c3ccd6","x",{off:10,lw:1.2,size:12,noTick:true});
      [["A",s.xA,s.vA,COL.A],["B",s.xB,s.vB,COL.B]].forEach(([nm,x,v,col])=>{
        P.ball(x,r,r,"#fff",COL.ink,2.2);
        if(o.labels) P.mtextW(x,1.62,nm+":m",{size:15,align:"center",col:col});
        if(!(s.one&&nm==="A")) vArrow(P,s.one?(s.xA+s.xB)/2:x,1.28,v,26,(nm==="A"&&t<tC)?"v_0":"v",s.one?COL.A:col);
        if(o.allForces){ mgArrow(P,x+4/P.s,r,m,6.0,"mg"); NArrow(P,x,0,m*G,6.0,"N",-8); }
      });
      if(s.contact && o.inner!==false) drawInner(P,(s.xA+s.xB)/2,r,s.F);
    },
    readout(s,t){ return [{k:MV("v","A"),v:fmt(s.vA,2),u:"m/s"},{k:MV("v","B"),v:fmt(s.vB,2),u:"m/s"},
      {k:"運動量 "+MV("p")+" の和",v:fmt(m*(s.vA+s.vB),2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(0.5*m*(s.vA*s.vA+s.vB*s.vB),2),u:"J",wide:1}];},
    q(s){ const pA=m*s.vA,pB=m*s.vB,KA=.5*m*s.vA*s.vA,KB=.5*m*s.vB*s.vB;
      return {p:{parts:[{label:"A",col:COL.A,val:pA,mass:m},{label:"B",col:COL.B,val:pB,mass:m}],total:pA+pB},
              e:{parts:[{label:"A の K",col:COL.A,val:KA},{label:"B の K",col:COL.B,val:KB},
                        {label:"はじめの値",col:COL.lost,val:E0,dash:[5,4]}],total:KA+KB}};},
    events:[
      {t0:tC,t1:tC+DT,col:COL.inner,bub:"内力！\n（作用・反作用）",
       text:"2 球がおよぼし合う力は<b>内力</b>。向きが逆で大きさが等しいので、運動量の総和は変わらない。いっぽうこの力は変形をともなう<b>非保存力</b>なので、力学的エネルギーは減っていく。",
       at:(s)=>[(s.xA+s.xB)/2, r+1.05]},
      {t0:tC+DT,t1:tEnd,bubT1:tC+DT+0.5,col:COL.U,bub:"合体！",
       text:"完全非弾性衝突（$e=0$）。2 物体は一体となり $v=\\dfrac{v_0}{2}$。$K$ は $\\dfrac12 mv_0^{2}\\to\\dfrac14 mv_0^{2}$ と半分になり、残りは熱・変形に変わる。",
       at:(s)=>[(s.xA+s.xB)/2,1.80]}
    ]
  };
}

/* =======================================================================
   問3 : 板の上をすべる小物体（動摩擦）
   ======================================================================= */
function SC3(){
  const m=1,M=3,mu=0.3,v0=3;
  const am=-mu*G, aM=mu*m*G/M, t1=v0/(mu*G+mu*m*G/M), vf=m*v0/(m+M);
  const bw=3.2,bh=0.30, mw=0.55,mh=0.45, X0=0.55,x0=1.10, tEnd=1.25;
  const N1=m*G, fr=mu*N1, E0=0.5*m*v0*v0;
  return {
    id:"q3", world:{x0:0.15,x1:5.05,y0:-1.20,y1:2.6}, minPxPerM:64, maxH:285, tEnd,
    slowmo:{label:'動き出しの瞬間', t0:0, t1:0.30, k:0.10},
    assume:'数値は $m=1.0$ kg、$M=3.0$ kg、$\\mu=0.30$、$v_0=3.0$ m/s（板と床の間は摩擦なし）として計算。',
    snaps:[{label:"(a) 運動開始の瞬間",t:0},{label:"すべっている途中（摩擦力がはたらく）",t:t1*0.5},{label:"(b) 板に対して静止",t:t1}],
    st(t){ let xm,XM,vm,vM;
      if(t<t1){ xm=x0+v0*t+0.5*am*t*t; vm=v0+am*t; XM=X0+0.5*aM*t*t; vM=aM*t; }
      else{ const d=t-t1; xm=x0+v0*t1+0.5*am*t1*t1+vf*d; vm=vf; XM=X0+0.5*aM*t1*t1+vf*d; vM=vf; }
      return {xm,XM,vm,vM,slip:t<t1};
    },
    follow(s){ return s.XM+bw/2; },
    draw(P,s,t,o){
      P.ground(0,0.15,5.05);
      P.jtextW(0.25,2.45,"板と床の間の摩擦は無視（なめらか）",{size:11,col:"#aab3bd",cap:1});
      P.vec(0.3,2.05,32,0,"#c3ccd6","x",{off:9,lw:1.2,size:12,noTick:true});
      P.rectW(s.XM,0,bw,bh,"#fff",COL.ink,2.2,2);
      P.rectW(s.xm-mw/2,bh,mw,mh,"#fff",COL.ink,2.2,2);
      if(o.labels){ P.mtextW(s.xm,bh+mh+0.55,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(s.XM+bw*0.80,bh/2,"M",{size:15,align:"center",col:COL.B}); }
      vArrow(P,s.xm,bh+mh+0.18,s.vm,20,t<0.05?"v_0":"v",COL.A);
      vArrow(P,s.XM+bw*0.80,bh+0.12,s.vM,20,"V",COL.B);
      if(s.slip && t>0.0001 && o.inner!==false){   // すべっている間だけ動摩擦力（内力）がはたらく
        P.vec(s.xm,bh+0.05,-fr*13,0,COL.iA,"f",{off:11,lw:2.8,head:9});
        P.vec(s.xm,bh-0.05, fr*13,0,COL.iB,"f",{off:11,lw:2.8,head:9});
        P.c.save(); P.c.beginPath(); P.c.arc(P.X(s.xm),P.Y(bh),4,0,7); P.c.fillStyle=COL.inner; P.c.fill(); P.c.restore();
        P.jtextW(s.xm,-1.06,"動摩擦力（内力）",{size:10.5,col:COL.inner,align:"center"});
      }
      if(o.allForces){
        mgArrow(P,s.xm+3/P.s,bh+mh/2,m,1.7,"mg"); NArrow(P,s.xm,bh,N1,1.7,"N",-8);
        mgArrow(P,s.XM+bw*0.16,bh/2,M,1.7,"Mg");
        NArrow(P,s.XM+bw*0.16,0,(m+M)*G,1.7,"N'",-9);
      }
    },
    readout(s,t){ return [{k:MV("v")+"（小物体）",v:fmt(s.vm,2),u:"m/s",wide:1},{k:MV("V")+"（板）",v:fmt(s.vM,2),u:"m/s",wide:1},
      {k:"運動量 "+MV("p")+" の和",v:fmt(m*s.vm+M*s.vM,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*s.vm*s.vm+.5*M*s.vM*s.vM,2),u:"J",wide:1}];},
    q(s){ const pm=m*s.vm,pM=M*s.vM,Km=.5*m*s.vm*s.vm,KM=.5*M*s.vM*s.vM;
      return {p:{parts:[{label:"小物体 m",col:COL.A,val:pm,mass:m},{label:"板 M",col:COL.B,val:pM,mass:M}],total:pm+pM},
              e:{parts:[{label:"m の K",col:COL.A,val:Km},{label:"M の K",col:COL.B,val:KM},
                        {label:"はじめの値",col:COL.lost,val:E0,dash:[5,4]}],total:Km+KM}};},
    events:[
      {t0:0.04,t1:t1,col:COL.inner,bub:"内力！\n（お互いにはたらく力）",
       text:"小物体と板がおよぼし合う動摩擦力は<b>内力</b>。だから運動量の総和は変わらない。しかし動摩擦力は<b>非保存力</b>なので、力学的エネルギーは減っていく。",
       at:(s)=>[s.xm, bh+mh+0.78]},
      {t0:t1,t1:tEnd,bubT1:t1+0.45,col:COL.U,bub:"板に対して静止",
       text:"速度がそろい、以後は一体で等速。失われた力学的エネルギーは $\\mu m g\\,\\ell$（$\\ell$ は板の上をすべった相対距離）で、すべて<b>熱エネルギー（摩擦熱）</b>になった。",
       at:(s)=>[s.xm, bh+mh+0.95]}
    ]
  };
}

/* =======================================================================
   問4 : ばねのついた物体 A が B に追いつく
   ======================================================================= */
function SC4(){
  const m=1,vA0=2,vB0=1,k=50,w=0.62,h=0.5,L0=0.8;
  const dCon=w+L0, xA0=2.4, xB0=4.6;
  const t1=(xB0-xA0-dCon)/(vA0-vB0);
  const om=Math.sqrt(k/(m/2)), amp=(vA0-vB0)/om, tHalf=Math.PI/om, tQ=tHalf/2;
  const Vc=(vA0+vB0)/2, Xc1=(xA0+vA0*t1+xB0+vB0*t1)/2, tEnd=1.75;
  return {
    id:"q4", world:{x0:1.7,x1:8.0,y0:-0.9,y1:2.5}, minPxPerM:58, maxH:270, tEnd, springE:true,
    assume:'数値は $m=1.0$ kg（A・B とも同じ質量）、$v=1.0$ m/s、ばね定数 $k=50$ N/m として計算。',
    slowmo:{label:'ばねが縮む瞬間', t0:Math.max(0,t1-0.05), t1:t1+tHalf+0.12, k:0.10},
    snaps:[{label:"(a) ばねが触れる前",t:0.35},{label:"ばねが縮んでいる途中",t:t1+tQ*0.5},{label:"(b) 相対速度が 0",t:t1+tQ}],
    st(t){ let xA,xB,vA,vB,u=0,d;
      if(t<t1){ xA=xA0+vA0*t; xB=xB0+vB0*t; vA=vA0; vB=vB0; d=xB-xA; }
      else{ const Xc=Xc1+Vc*(t-t1);
        if(t<t1+tHalf){ const tau=t-t1; u=amp*Math.sin(om*tau); d=dCon-u;
          const du=amp*om*Math.cos(om*tau); vA=Vc+du/2; vB=Vc-du/2; }
        else{ d=dCon+(vA0-vB0)*(t-t1-tHalf); vA=vB0; vB=vA0; }
        xA=Xc-d/2; xB=Xc+d/2;
      }
      return {xA,xB,vA,vB,u,d,contact:(t>=t1&&t<t1+tHalf)};
    },
    follow(s){ return (s.xA+s.xB)/2; },
    draw(P,s,t,o){
      P.ground(0,1.7,8.0);
      P.jtextW(1.85,2.35,"なめらかで水平な床",{size:11,col:"#aab3bd",cap:1});
      const sx=s.xA+w/2, ex=s.xB-w/2, sEnd=(s.contact?ex:sx+L0);
      P.spring(sx,h*0.55,sEnd,h*0.55,7,6,"#0f7a5a",2);
      P.rectW(s.xA-w/2,0,w,h,"#fff",COL.ink,2.2,2);
      P.rectW(s.xB-w/2,0,w,h,"#fff",COL.ink,2.2,2);
      if(!o.started) P.jtextW(sEnd+0.10,h*0.55,"ばね",{size:11.5,col:"#0f7a5a",bold:true});
      if(o.labels){ P.mtextW(s.xA,h+0.55,"A:m",{size:15,align:"center",col:COL.A});
        P.mtextW(s.xB,h+0.55,"B:m",{size:15,align:"center",col:COL.B}); }
      const ph4=(t<t1)?0:((t<t1+tHalf)?1:2);
      vArrow(P,s.xA,h+0.20,s.vA,26,(ph4===0?"2v":(ph4===1?"v_1":"v")),COL.A);
      vArrow(P,s.xB,h+0.20,s.vB,26,(ph4===0?"v":(ph4===1?"v_2":"2v")),COL.B);
      if(s.contact && o.inner!==false){ const F=k*s.u, L=Math.max(30,Math.min(64,F*4.5));
        P.vec(sx,h*0.55,-L,0,COL.iA,"F",{off:11,lw:2.8,head:9});
        P.vec(ex,h*0.55, L,0,COL.iB,"F",{off:11,lw:2.8,head:9});
        P.jtextW((sx+ex)/2,-0.55,"ばねの弾性力（内力）",{size:10.5,col:COL.inner,align:"center"});
      }
      if(o.allForces){
        mgArrow(P,s.xA+3/P.s,h/2,m,3.0,"mg"); NArrow(P,s.xA,0,m*G,3.0,"N",-8);
        mgArrow(P,s.xB+3/P.s,h/2,m,3.0,"mg"); NArrow(P,s.xB,0,m*G,3.0,"N",-8);
      }
    },
    readout(s,t){ return [{k:MV("v","A"),v:fmt(s.vA,2),u:"m/s"},{k:MV("v","B"),v:fmt(s.vB,2),u:"m/s"},
      {k:"ばねの縮み",v:fmt(s.u,3),u:"m",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*s.vA*s.vA+.5*s.vB*s.vB+.5*k*s.u*s.u,2),u:"J",wide:1}];},
    q(s){ const pA=m*s.vA,pB=m*s.vB,KA=.5*m*s.vA*s.vA,KB=.5*m*s.vB*s.vB,U=.5*k*s.u*s.u;
      return {p:{parts:[{label:"A",col:COL.A,val:pA,mass:m},{label:"B",col:COL.B,val:pB,mass:m}],total:pA+pB},
              e:{parts:[{label:"A の K",col:COL.A,val:KA},{label:"B の K",col:COL.B,val:KB},
                        {label:"ばねの弾性エネルギー",col:COL.U,val:U}],total:KA+KB+U}};},
    events:[
      {t0:t1,t1:t1+tQ,col:COL.inner,bub:"内力！\n（ばねの弾性力）",
       text:"ばねが $B$ を押し、その反作用で $A$ が押される。これは<b>内力</b>で、しかも弾性力は<b>保存力</b>である。",
       at:(s)=>[(s.xA+s.xB)/2,h+0.95]},
      {t0:t1+tQ,t1:t1+tHalf,col:COL.U,bub:"相対速度 0",
       text:"ばねが最も縮んだ瞬間。2 物体の速度は等しく $\\dfrac{3}{2}v$。減った運動エネルギーは<b>ばねの弾性エネルギー</b>として蓄えられているだけで、失われてはいない。",
       at:(s)=>[(s.xA+s.xB)/2,h+0.95]},
      {t0:t1+tHalf,t1:tEnd,bubT1:t1+tHalf+0.75,col:COL.C,bub:"分離！ A は v、B は 2v",
       text:"ばねが自然長に戻って 2 物体は離れる。速さは入れかわり（$v$ と $2v$）、力学的エネルギーの総和ははじめと同じ。結果として<b>弾性衝突と同じ</b>ことが起きた。",
       at:(s)=>[(s.xA+s.xB)/2,h+0.95]}
    ]
  };
}

/* =======================================================================
   問5 : ばねを内蔵した物体 A から物体 B を打ち出す
   ======================================================================= */
function SC5(){
  const M=3,m=1,vB=3,vA=-1,tRel=0,tExp=0.15;
  const amp0=()=>(vB-vA)/(Math.PI/(2*tExp));
  const om=Math.PI/(2*tExp), amp=(vB-vA)/om, dNat=0.40+amp0(), Xc=3.6, tEnd=0.95;
  const kSp=(om*om)*(M*m/(M+m)), U0=0.5*kSp*amp*amp;
  const wA=1.40,hA=1.35,r=0.30,nd=1.05,ny0=0.40,ny1=1.02,yB=(ny0+ny1)/2;
  return {
    id:"q5", world:{x0:1.15,x1:7.85,y0:-0.9,y1:3.0}, minPxPerM:58, maxH:290, tEnd, springE:true,
    assume:'数値は $M=3.0$ kg、$m=1.0$ kg、打ち出しの速さ $v=3.0$ m/s（ばねに蓄えられていたエネルギー 6.0 J）として計算。',
    slowmo:{label:'打ち出しの瞬間', t0:Math.max(0,tRel-0.05), t1:tRel+tExp+0.12, k:0.10},
    snaps:[{label:"(a) 打ち出す前",t:0},{label:"ばねが伸びている途中",t:tRel+tExp*0.5},{label:"(b) 打ち出した直後",t:0.45}],
    st(t){ let d,va,vb,u;
      if(t<tRel){ d=dNat-amp; va=0; vb=0; u=amp; }
      else if(t<tRel+tExp){ const tau=t-tRel; d=dNat-amp*Math.cos(om*tau); u=amp*Math.cos(om*tau);
        const dd=amp*om*Math.sin(om*tau); va=-dd*m/(M+m); vb=dd*M/(M+m); }
      else{ d=dNat+(vB-vA)*(t-tRel-tExp); va=vA; vb=vB; u=0; }
      return {xA:Xc-d*m/(M+m), xB:Xc+d*M/(M+m), va, vb, u, d,
              held:t<tRel, push:(t>=tRel&&t<tRel+tExp), fly:t>=tRel+tExp};
    },
    follow(s){ return (s.xA+s.xB)/2; },
    preBubbles(s){ return [{x:s.xB+0.80,y:yB+0.80,text:"静止 v=0",col:COL.A}]; },
    draw(P,s,t,o){
      P.ground(0,1.15,7.85);
      P.jtextW(1.3,2.82,"なめらかで水平な床",{size:11,col:"#aab3bd",cap:1});
      const xL=s.xA-wA/2, xR=s.xA+wA/2, xn=xR-nd;      // コの字（右側にくぼみ）
      P.poly([[xL,0],[xR,0],[xR,ny0],[xn,ny0],[xn,ny1],[xR,ny1],[xR,hA],[xL,hA]],"#f2f2f2",COL.ink,2.2);
      if(!s.fly) P.spring(xn+0.02,yB,s.xB-r,yB,4,4.0,"#0f7a5a",1.8);
      if(!s.fly && !o.started) P.jtextW((xn+0.02+s.xB-r)/2,ny0-0.22,"ばね",{size:11.5,col:"#0f7a5a",align:"center",bold:true});
      P.ball(s.xB,yB,r,"#fff",COL.ink,2.2);
      if(o.labels){ P.mtextW(s.xA-0.55,hA+0.62,"B:M",{size:15,align:"center",col:COL.B});
        P.mtextW(s.xB+0.80,yB+0.55,"A:m",{size:15,align:"center",col:COL.A}); }
      vArrow(P,s.xA,hA+0.30,s.va,26,"V",COL.B);
      vArrow(P,s.xB,hA+0.30,s.vb,26,"v",COL.A);
      if(s.push && o.inner!==false){ const F=kSp*s.u, L=Math.max(30,Math.min(60,F*1.1));
        P.vec(xn+0.02,yB,-L,0,COL.iB,"F",{off:11,lw:2.8,head:9});
        P.vec(s.xB-r,yB, L,0,COL.iA,"F",{off:11,lw:2.8,head:9});
        P.jtextW(s.xA+0.4,-0.55,"ばねの弾性力（内力）",{size:10.5,col:COL.inner,align:"center"});
      }
      if(o.allForces){
        mgArrow(P,s.xA-0.50,hA/2,M,1.7,"Mg"); NArrow(P,s.xA-0.50,0,M*G,1.7,"N",-8);
        mgArrow(P,s.xB+3/P.s,yB,m,1.7,"mg");
      }
    },
    readout(s,t){ return [{k:MV("V")+"（B）",v:fmt(s.va,2),u:"m/s",wide:1},{k:MV("v")+"（A）",v:fmt(s.vb,2),u:"m/s",wide:1},
      {k:"運動量 "+MV("p")+" の和",v:fmt(M*s.va+m*s.vb,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*M*s.va*s.va+.5*m*s.vb*s.vb+.5*kSp*s.u*s.u,2),u:"J",wide:1}];},
    q(s){ const pA=M*s.va,pB=m*s.vb,KA=.5*M*s.va*s.va,KB=.5*m*s.vb*s.vb,U=.5*kSp*s.u*s.u;
      return {p:{parts:[{label:"B（M）",col:COL.B,val:pA,mass:M},{label:"A（m）",col:COL.A,val:pB,mass:m}],total:pA+pB},
              e:{parts:[{label:"B の K",col:COL.B,val:KA},{label:"A の K",col:COL.A,val:KB},
                        {label:"ばねの弾性エネルギー",col:COL.U,val:U}],total:KA+KB+U}};},
    events:[
      {t0:tRel,t1:tRel+tExp,col:COL.inner,bub:"内力！\n（ばねの弾性力）",
       text:"ばねが 2 物体を押し合う。これは<b>内力</b>なので、運動量の和は $0$ のまま変わらない。",
       at:(s)=>[(s.xA+s.xB)/2,hA+1.05]},
      {t0:tRel+tExp,t1:tEnd,bubT1:tRel+tExp+0.5,col:COL.C,bub:"分離",
       text:"$MV+mv=0$ より 2 物体は左右に分かれる。運動エネルギーの和は増えたが、その分だけ<b>ばねの弾性エネルギーが減った</b>ので、力学的エネルギーの総和は変わらない。",
       at:(s)=>[(s.xA+s.xB)/2,hA+1.05]}
    ]
  };
}

/* =======================================================================
   問6 : 2次元の弾性衝突（上から見た図）
   ======================================================================= */
function SC6(){
  const m1=1,m2=2,r1=0.34,r2=0.46,t1=0.80,DT=0.12;
  const n=[0.44721,-0.89443];
  const C1=[4.3435,2.513], C2=[4.7012,1.7975];
  const v1=[1.8,-0.9], v2=[1.0,0.6];
  const dv=(v1[0]-v2[0])*n[0]+(v1[1]-v2[1])*n[1];
  const v1p=[v1[0]-2*m2/(m1+m2)*dv*n[0], v1[1]-2*m2/(m1+m2)*dv*n[1]];
  const v2p=[v2[0]+2*m1/(m1+m2)*dv*n[0], v2[1]+2*m1/(m1+m2)*dv*n[1]];
  const S1=[C1[0]-v1[0]*t1,C1[1]-v1[1]*t1], S2=[C2[0]-v2[0]*t1,C2[1]-v2[1]*t1];
  const E1=[C1[0]+(v1[0]+v1p[0])*DT/2, C1[1]+(v1[1]+v1p[1])*DT/2];
  const E2=[C2[0]+(v2[0]+v2p[0])*DT/2, C2[1]+(v2[1]+v2p[1])*DT/2];
  const E0=.5*m1*(v1[0]**2+v1[1]**2)+.5*m2*(v2[0]**2+v2[1]**2);
  const tEnd=1.65;
  return {
    id:"q6", world:{x0:2.3,x1:7.2,y0:0.55,y1:5.05}, minPxPerM:66, maxH:320, tEnd,
    assume:'数値は $m=1.0$ kg、$M=2.0$ kg、弾性衝突（$e=1$）として計算。図は水平面を真上から見たもの。',
    slowmo:{t0:Math.max(0,t1-0.05), t1:t1+DT+0.10, k:0.10},
    snaps:[{label:"(a) 衝突前",t:0.35},{label:"衝突中",t:t1+DT*0.5,forces:false,onlyInner:true},{label:"(b) 衝突後",t:1.35}],
    momFig:{ title:"■ 運動量ベクトルの和（衝突前 → 衝突後）", H:206, sc:40,
      t1:"衝突前の運動量", t2:"衝突後の運動量",
      note:"運動量の和（大きさも向きも）は変わらない",
      sum1:"m@v+M@V", sum2:"m@v'+M@V'", sumT1:0.5, sumOff1:-20, sumT2:0.52, sumOff2:24,
      before:[{p:[m1*v1[0],m1*v1[1]],col:COL.A,lab:"m@v",side:-1},
              {p:[m2*v2[0],m2*v2[1]],col:COL.B,lab:"M@V",side:1}],
      after :[{p:[m1*v1p[0],m1*v1p[1]],col:COL.A,lab:"m@v'",side:-1},
              {p:[m2*v2p[0],m2*v2p[1]],col:COL.B,lab:"M@V'",side:1}] },
    st(t){ let p1,p2,u1,u2,contact=false;
      if(t<t1){ p1=[S1[0]+v1[0]*t,S1[1]+v1[1]*t]; p2=[S2[0]+v2[0]*t,S2[1]+v2[1]*t]; u1=v1; u2=v2; }
      else if(t<t1+DT){ const tau=t-t1,u=tau/DT; contact=true;
        u1=[v1[0]+(v1p[0]-v1[0])*u, v1[1]+(v1p[1]-v1[1])*u];
        u2=[v2[0]+(v2p[0]-v2[0])*u, v2[1]+(v2p[1]-v2[1])*u];
        p1=[C1[0]+v1[0]*tau+(v1p[0]-v1[0])*tau*tau/(2*DT), C1[1]+v1[1]*tau+(v1p[1]-v1[1])*tau*tau/(2*DT)];
        p2=[C2[0]+v2[0]*tau+(v2p[0]-v2[0])*tau*tau/(2*DT), C2[1]+v2[1]*tau+(v2p[1]-v2[1])*tau*tau/(2*DT)];
      } else { const d=t-t1-DT; p1=[E1[0]+v1p[0]*d,E1[1]+v1p[1]*d]; p2=[E2[0]+v2p[0]*d,E2[1]+v2p[1]*d]; u1=v1p; u2=v2p; }
      return {p1,p2,u1,u2,contact};
    },
    draw(P,s,t,o){
      P.c.save(); P.c.strokeStyle="#eef1f4"; P.c.lineWidth=1;
      for(let x=3;x<7.2;x+=1){ P.c.beginPath(); P.c.moveTo(P.X(x),P.Y(0.65)); P.c.lineTo(P.X(x),P.Y(4.1)); P.c.stroke(); }
      for(let y=1;y<4.1;y+=1){ P.c.beginPath(); P.c.moveTo(P.X(2.4),P.Y(y)); P.c.lineTo(P.X(7.1),P.Y(y)); P.c.stroke(); }
      P.c.restore();
      P.jtextW(2.4,4.30,"上から見た図（なめらかな水平面）",{size:11,col:"#aab3bd",cap:1});
      if(!o.onlyInner){
        P.vec(2.5,0.95,30,0,"#c3ccd6","x",{off:9,lw:1.2,size:12,noTick:true});
        P.vec(2.5,0.95,0,-30,"#c3ccd6","y",{off:9,lw:1.2,size:12,noTick:true});
      }
      P.ball(s.p1[0],s.p1[1],r1,"#fff",COL.ink,2.2);
      P.ball(s.p2[0],s.p2[1],r2,"#fff",COL.ink,2.2);
      if(o.labels){ P.mtextW(s.p1[0]-0.48,s.p1[1]+0.34,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(s.p2[0]-0.60,s.p2[1]+0.38,"M",{size:15,align:"center",col:COL.B}); }
      if(!o.onlyInner){
        vArrow2(P,s.p1[0],s.p1[1]+r1+0.14,s.u1[0],s.u1[1],26,t<t1?"@v":"@v'",COL.A);
        vArrow2(P,s.p2[0],s.p2[1]-r2-0.14,s.u2[0],s.u2[1],26,t<t1?"@V":"@V'",COL.B);
      }
      if(s.contact && o.inner!==false){
        const cx=(s.p1[0]*r2+s.p2[0]*r1)/(r1+r2), cy=(s.p1[1]*r2+s.p2[1]*r1)/(r1+r2);
        P.vec(cx,cy,-n[0]*46, n[1]*46,COL.iA,"F",{off:11,lw:2.8,head:9});
        P.vec(cx,cy, n[0]*46,-n[1]*46,COL.iB,"F",{off:11,lw:2.8,head:9});
        P.c.save(); P.c.beginPath(); P.c.arc(P.X(cx),P.Y(cy),4.5,0,7); P.c.fillStyle=COL.inner; P.c.fill(); P.c.restore();
      }
      if(!o.figure && !o.onlyInner){     // 運動量ベクトルの和（衝突前・中・後でつねに同じ）
        const Px=m1*s.u1[0]+m2*s.u2[0], Py=m1*s.u1[1]+m2*s.u2[1], K=26;
        P.jtextW(2.44,4.97,"運動量の和（つねに同じ）",{size:10.5,col:"#1b1f24",bold:true});
        P.arrowPx(2.46,4.60,Px*K,-Py*K,"#1b1f24",3.2,12);
      }
    },
    readout(s,t){ const px=m1*s.u1[0]+m2*s.u2[0], py=m1*s.u1[1]+m2*s.u2[1];
      return [{k:"合計 "+MV("p","x"),v:fmt(px,2),u:"",wide:1},{k:"合計 "+MV("p","y"),v:fmt(py,2),u:"",wide:1},
        {k:"力学的 "+MV("E")+" の和",v:fmt(E0,2),u:"J",wide:1}];},
    q(s){ const p1=m1*s.u1[0],p2=m2*s.u2[0];
      const K1=.5*m1*(s.u1[0]**2+s.u1[1]**2), K2=.5*m2*(s.u2[0]**2+s.u2[1]**2);
      const U=Math.max(0,E0-K1-K2);
      return {p:{parts:[{label:"m の p_x",col:COL.A,val:p1,mass:m1},{label:"M の p_x",col:COL.B,val:p2,mass:m2}],
                 total:p1+p2, ylabel:"合計 p_y", ytotal:m1*s.u1[1]+m2*s.u2[1]},
              e:{parts:[{label:"m の K",col:COL.A,val:K1},{label:"M の K",col:COL.B,val:K2},
                        {label:"変形の弾性エネルギー",col:COL.U,val:U}],total:K1+K2+U}};},
    events:[
      {t0:t1,t1:t1+DT,col:COL.inner,bub:"内力！\n（お互いにはたらく力）",
       text:"衝突の力は 2 球を結ぶ方向（法線方向）にはたらく<b>内力</b>。向きが逆で大きさが等しいので、運動量は $x$ 成分も $y$ 成分も保存される。",
       at:(s)=>[(s.p1[0]+s.p2[0])/2, Math.max(s.p1[1],s.p2[1])+0.62]},
      {t0:t1+DT,t1:tEnd,bubT1:t1+DT+0.5,col:COL.C,bub:"弾性衝突（2次元）",
       text:"運動量は<b>ベクトルとして</b>保存される（$m\\vec{v}+M\\vec{V}=m\\vec{v}'+M\\vec{V}'$）。弾性衝突なので運動エネルギーの和も保存される。",
       at:(s)=>[6.10, 3.95]}
    ]
  };
}

/* =======================================================================
   問7 : 自由に動ける三角台の上を小物体がすべり降りる
   ======================================================================= */
function SC7(){
  const m=1,M=3,th=Math.PI/6,h=1.4,S=h/Math.sin(th);
  const aRel=G*Math.sin(th)*(M+m)/(M+m*Math.sin(th)*Math.sin(th));
  const Aw=-m*aRel*Math.cos(th)/(M+m);
  const bs=0.34, Send=S-bs;
  const t1=Math.sqrt(2*Send/aRel), Xw0=2.60, base=h/Math.tan(th);
  const Nf=m*G*M*Math.cos(th)/(M+m*Math.sin(th)*Math.sin(th));
  const nx=Math.sin(th), ny=Math.cos(th);
  return {
    totalOffset:false, showVG:true, cmFrame:true, id:"q7", world:{x0:1.30,x1:6.35,y0:-1.72,y1:2.80}, minPxPerM:74, maxH:372, tEnd:t1,
    slowmo:{label:'すべり出しの瞬間', t0:0, t1:0.28, k:0.10},
    assume:'数値は $m=1.0$ kg、$M=3.0$ kg、$\\theta=30^\\circ$、$h=1.4$ m（床も斜面もなめらか）として計算。',
    snaps:[{label:"(a) 運動開始直後",t:0.02},{label:"すべり降りている途中",t:t1*0.55},{label:"(b) 地面についたとき",t:t1}],
    st(t){ const Xw=Xw0+0.5*Aw*t*t, Vw=Aw*t, s=0.5*aRel*t*t, vs=aRel*t, sp=s+bs/2;
      return {Xw,Vw,bx:Xw+sp*Math.cos(th),by:h-sp*Math.sin(th),
              vbx:Vw+vs*Math.cos(th),vby:-vs*Math.sin(th),s};
    },
    preBubbles(s){ return [{x:s.bx+0.35,y:s.by+0.62,text:"静止 v=0",col:COL.A}]; },
    draw(P,s,t,o){
      P.ground(0,1.30,6.35);
      if(o.cm && !o.figure && !o.snap) P.jtextW(1.36,2.66,"■ 重心とともに動く観測者から見た運動（重心は水平方向に動かないので見え方は同じ）",{size:10,col:"#7a5aa8",bold:true});
      else P.jtextW(1.40,2.66,"床も斜面もなめらか",{size:11,col:"#aab3bd",cap:1});
      P.poly([[s.Xw,0],[s.Xw,h],[s.Xw+base,0]],"#f4f7fa",COL.ink,2.2);
      if(o.labels){ P.mtextW(s.Xw+base*0.45,h*0.28,"M",{size:15,col:COL.B,align:"center"});
        P.mtextW(s.bx-0.40,s.by+0.40,"m",{size:15,align:"center",col:COL.A}); }
      if(!o.snap) P.mtextW(s.Xw-0.10,-0.32,"A",{size:12,col:"#c3ccd6",align:"center"});
      const c=P.c; c.save(); c.translate(P.X(s.bx),P.Y(s.by)); c.rotate(th);
      c.beginPath(); c.rect(-P.L(bs)/2,-P.L(bs),P.L(bs),P.L(bs));
      c.fillStyle="#fff"; c.fill(); c.strokeStyle=COL.ink; c.lineWidth=2.2; c.stroke(); c.restore();
      const cxB=s.bx+0.30*Math.cos(th)+0.36*Math.sin(th), cyB=s.by-0.30*Math.sin(th)+0.36*Math.cos(th);
      const VS=16, vdx=s.vbx*VS, vdy=-s.vby*VS;
      if(Math.hypot(vdx,vdy)>6) P.vec(cxB,cyB,vdx,vdy,COL.A,"v",{off:12,lw:2.6,head:13,tick:"vel"});
      vArrow(P,s.Xw+base*0.62,0.16,s.Vw,22,"V",COL.B);
      if(o.inner!==false){   // 2物体の間の力＝垂直抗力（作用・反作用）
        const SC=6.0, Nx=nx*Nf*SC, Ny=-ny*Nf*SC;
        decomp(P,s.bx,s.by, Nx, Ny,"#f9a3d3","N_x","N_y",11.5);
        decomp(P,s.bx,s.by,-Nx,-Ny,"#f9a3d3","N_x","N_y",11.5);
        P.vec(s.bx,s.by, Nx, Ny,COL.iA,"N",{off:15,lw:3.0,head:14,lx:-9,ly:-5});
        P.vec(s.bx,s.by,-Nx,-Ny,COL.iB,"N'",{off:13,lw:3.0,head:14});
        c.save(); c.beginPath(); c.arc(P.X(s.bx),P.Y(s.by),5,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
        // 水平成分だけを取り出して比べる（地面の下の余白に）
        const xc=s.Xw+base*0.52, yy=-0.55;
        P.vec(xc,yy, Nx,0,COL.iA,"N_x",{off:12,lw:2.6,head:13,size:13});
        P.vec(xc,yy,-Nx,0,COL.iB,"N_x",{off:12,lw:2.6,head:13,size:13});
        c.save(); c.beginPath(); c.arc(P.X(xc),P.Y(yy),4,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
        P.jtextW(xc,yy-(o.snap?0.50:0.26),o.snap?"水平成分は打ち消し合う":"内力の水平成分：大きさが同じで逆向き → 打ち消し合う",{size:10.5,col:COL.inner,align:"center"});
      }
      if(o.allForces){
        mgArrow(P,s.bx-bs*0.5*Math.sin(th)+4/P.s, s.by+bs*0.5*Math.cos(th), m,1.9,"mg");
        mgArrow(P,s.Xw+base*0.40,0.55,M,1.9,"Mg");
        NArrow(P,s.Xw+base*0.80,0,M*G+Nf*Math.cos(th),1.9,"N_床",-9);
      }
      /* 重心（水平方向には動かない）と観測者 */
      if(!o.figure && !o.snap){
        const Xc=(m*s.bx+M*(s.Xw+base/3))/(m+M);
        c.save(); c.strokeStyle="#e6b0b0"; c.setLineDash([3,3]); c.lineWidth=1;
        c.beginPath(); c.moveTo(P.X(Xc),P.Y(0)); c.lineTo(P.X(Xc),P.Y(-0.22)); c.stroke(); c.restore();
        P.jtextW(Xc+0.14,-0.20,"重心",{size:10,col:"#c0392b"});
        P.observer(Xc,-1.44,"重心系の観測者","#7a5aa8");
      }
    },
    readout(s,t){ return [{k:MV("v","x")+"（m）",v:fmt(s.vbx,2),u:"m/s",wide:1},{k:MV("v","y")+"（m）",v:fmt(s.vby,2),u:"m/s",wide:1},
      {k:MV("V")+"（台）",v:fmt(s.Vw,2),u:"m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*(s.vbx**2+s.vby**2)+.5*M*s.Vw*s.Vw+m*G*s.by,2),u:"J",wide:1}];},
    q(s){ const p1=m*s.vbx,p2=M*s.Vw, K1=.5*m*(s.vbx**2+s.vby**2), K2=.5*M*s.Vw*s.Vw, U=m*G*s.by;
      return {p:{parts:[{label:"m の p_x",col:COL.A,val:p1,mass:m},{label:"M の p_x",col:COL.B,val:p2,mass:M}],
                 total:p1+p2, ylabel:"合計 p_y（鉛直）", ytotal:m*s.vby},
              e:{parts:[{label:"m の K",col:COL.A,val:K1},{label:"M の K",col:COL.B,val:K2},
                        {label:"重力の位置エネルギー",col:COL.U,val:U}],total:K1+K2+U}};},
    events:[
      {t0:0.15,t1:t1*0.72,col:COL.inner,bub:"内力！\n（お互いにはたらく力）",
       text:"小物体と台がおよぼし合う垂直抗力は<b>内力</b>。斜面に垂直なので<b>水平成分 $N_x=N\\sin\\theta$ と鉛直成分 $N_y=N\\cos\\theta$</b> に分けて考える。水平成分は大きさが同じで逆向きなので打ち消し合い、<b>水平方向の運動量の和は 0 のまま</b>。",
       at:(s)=>[s.bx+1.35,s.by+0.95]},
      {t0:t1*0.72,t1:t1,col:COL.U,bub:"鉛直方向は保存しない",
       text:"鉛直方向には<b>重力</b>と<b>床からの垂直抗力</b>という外力があるので、運動量の鉛直成分は保存されない（グラフの赤い破線）。いっぽう、はたらく力は重力（保存力）と仕事の和が 0 の抗力だけなので、力学的エネルギーは保存される。",
       at:(s)=>[s.bx+0.2,s.by+0.85]}
    ]
  };
}

/* =======================================================================
   問8 : 三角台がストッパーで固定されている場合
   ======================================================================= */
function SC8(){
  const m=1,M=3,th=Math.PI/6,h=1.4,S=h/Math.sin(th),a=G*Math.sin(th);
  const bs=0.34, Send=S-bs;
  const t1=Math.sqrt(2*Send/a), Xw=2.60, base=h/Math.tan(th), Nf=m*G*Math.cos(th);
  const nx=Math.sin(th), ny=Math.cos(th);
  return {
    id:"q8", xr:[1.20,6.60], world:{x0:1.30,x1:5.80,y0:-1.20,y1:2.80}, minPxPerM:74, maxH:345, tEnd:t1,
    slowmo:{label:'すべり出しの瞬間', t0:0, t1:0.30, k:0.10},
    assume:'数値は $m=1.0$ kg、$M=3.0$ kg、$\\theta=30^\\circ$、$h=1.4$ m（斜面はなめらか・台は固定）として計算。',
    snaps:[{label:"(a) 運動開始直後",t:0.02},{label:"すべり降りている途中",t:t1*0.55},{label:"(b) 地面についたとき",t:t1}],
    st(t){ const s=0.5*a*t*t, vs=a*t, sp=s+bs/2;
      return {Xw,Vw:0,bx:Xw+sp*Math.cos(th),by:h-sp*Math.sin(th),vbx:vs*Math.cos(th),vby:-vs*Math.sin(th),s};},
    preBubbles(s){ return [{x:s.bx+0.35,y:s.by+0.62,text:"静止 v=0",col:COL.A}]; },
    draw(P,s,t,o){
      P.ground(0,o.figure||o.snap?1.30:1.22,o.figure||o.snap?5.80:6.58);
      P.jtextW(1.40,2.66,"斜面はなめらか。台はストッパーで固定",{size:11,col:"#aab3bd",cap:1});
      P.poly([[Xw,0],[Xw,h],[Xw+base,0]],"#f4f7fa",COL.ink,2.2);
      P.rectW(Xw-0.18,0,0.18,0.34,"#222","#222",1.5,1);
      P.rectW(Xw+base,0,0.18,0.34,"#222","#222",1.5,1);
      P.jtextW(Xw+base+0.26,0.22,"ストッパー",{size:10.5,col:"#7a828b"});
      if(o.labels){ P.mtextW(Xw+base*0.45,h*0.28,"M",{size:15,col:COL.B,align:"center"});
        P.mtextW(s.bx-0.40,s.by+0.40,"m",{size:15,align:"center",col:COL.A}); }
      const c=P.c; c.save(); c.translate(P.X(s.bx),P.Y(s.by)); c.rotate(th);
      c.beginPath(); c.rect(-P.L(bs)/2,-P.L(bs),P.L(bs),P.L(bs));
      c.fillStyle="#fff"; c.fill(); c.strokeStyle=COL.ink; c.lineWidth=2.2; c.stroke(); c.restore();
      { const cb=s.bx+0.30*Math.cos(th)+0.36*Math.sin(th), cy2=s.by-0.30*Math.sin(th)+0.36*Math.cos(th), VS=16;
        const vdx=s.vbx*VS, vdy=-s.vby*VS;
        if(Math.hypot(vdx,vdy)>6) P.vec(cb,cy2,vdx,vdy,COL.A,"v",{off:12,lw:2.6,head:13,tick:"vel"}); }
      if(o.inner!==false){
        const SC=6.0, Nx=nx*Nf*SC, Ny=-ny*Nf*SC;
        decomp(P,s.bx,s.by, Nx, Ny,"#f9a3d3","N_x","N_y",11.5);
        decomp(P,s.bx,s.by,-Nx,-Ny,"#f9a3d3","N_x","N_y",11.5);
        P.vec(s.bx,s.by, Nx, Ny,COL.iA,"N",{off:15,lw:3.0,head:14,lx:-9,ly:-5});
        P.vec(s.bx,s.by,-Nx,-Ny,COL.iB,"N'",{off:13,lw:3.0,head:14});
        c.save(); c.beginPath(); c.arc(P.X(s.bx),P.Y(s.by),5,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
        P.vec(Xw-0.09,0.17,48,0,COL.ext,"F",{off:12,lw:2.8,head:13});
        P.jtextW(Xw+0.35,-0.78,"ストッパーからの外力",{size:10.5,col:COL.ext,align:"center"});
      }
      if(o.allForces){
        mgArrow(P,s.bx-bs*0.5*Math.sin(th)+4/P.s, s.by+bs*0.5*Math.cos(th), m,1.9,"mg");
        mgArrow(P,Xw+base*0.40,0.55,M,1.9,"Mg");
        NArrow(P,Xw+base*0.76,0,M*G+Nf*Math.cos(th),1.9,"N_床",-9);
      }
    },
    readout(s,t){ return [{k:MV("v","x")+"（m）",v:fmt(s.vbx,2),u:"m/s",wide:1},{k:MV("v","y")+"（m）",v:fmt(s.vby,2),u:"m/s",wide:1},
      {k:"運動量 "+MV("p","x")+" の和",v:fmt(m*s.vbx,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*(s.vbx**2+s.vby**2)+m*G*s.by,2),u:"J",wide:1}];},
    q(s){ const p1=m*s.vbx, K1=.5*m*(s.vbx**2+s.vby**2), U=m*G*s.by;
      return {p:{parts:[{label:"m の p_x",col:COL.A,val:p1,mass:m},{label:"M（固定）",col:COL.B,val:0,mass:M}],
                 total:p1, ylabel:"合計 p_y（鉛直）", ytotal:m*s.vby},
              e:{parts:[{label:"m の K",col:COL.A,val:K1},{label:"重力の位置エネルギー",col:COL.U,val:U}],total:K1+U}};},
    events:[
      {t0:0.15,t1:t1*0.72,col:COL.ext,bub:"外力！\n（ストッパー）",
       text:"ストッパーが台を押さえている。これは<b>外力</b>なので、2 物体の運動量の総和は保存されない（水平・鉛直とも増えていく）。",
       at:(s)=>[5.15,1.65]},
      {t0:t1*0.72,t1:t1,col:COL.C,bub:"エネルギーは保存",
       text:"はたらく力は<b>重力（保存力）</b>と、仕事をしない<b>垂直抗力</b>だけ。摩擦がないので力学的エネルギーは保存される（$mgh=\\tfrac12 mv^2$）。",
       at:(s)=>[s.bx+0.2,s.by+1.30]}
    ]
  };
}

/* =======================================================================
   問9・問10 : なめらかな曲面と斜面をもつ台（固定なし）に、小物体がすべり上がる
     運動は、小物体の道のり s と速さ w（どちらも台から見た値）を RK4 で解く。台の速さは水平方向の運動量保存から出す。
     N(1/m＋sin²φ/M)＝w²κ＋g cosφ（κ：曲面の曲がりぐあい。斜面では 0）
   ======================================================================= */
let RAMP=null;
function rampRun(){
  if(RAMP) return RAMP;
  const m=2,M=1,v0=6,th=Math.PI/6,R=2.4,H=0.86,xs=-0.72;          /* xs：はじめの小物体の位置（台の左はし＝0） */
  const sA=R*th, base=R*Math.sin(th)+(H-R*(1-Math.cos(th)))/Math.tan(th), P0=m*v0, t0=-xs/v0;
  const geo=(s)=>{ if(s<=0) return [s,0,0,0]; if(s<sA){ const f=s/R; return [R*Math.sin(f),R*(1-Math.cos(f)),f,1/R]; }
    return [R*Math.sin(th)+(s-sA)*Math.cos(th), R*(1-Math.cos(th))+(s-sA)*Math.sin(th), th, 0]; };
  const Nof=(s,w)=>{ const g=geo(s), S=Math.sin(g[2]); return (w*w*g[3]+G*Math.cos(g[2]))/(1/m+S*S/M); };
  const acc=(s,w)=>{ const f=geo(s)[2]; return -G*Math.sin(f)-Nof(s,w)*Math.sin(f)/M*Math.cos(f); };
  const dt=2e-4, S=[0], W=[v0], X=[0]; let s=0,w=v0,x=0,top=0;
  const VX=(s,w)=>(P0-m*w*Math.cos(geo(s)[2]))/(m+M);
  while(s>=0){
    const a1=acc(s,w), s2=s+w*dt/2, w2=w+a1*dt/2, a2=acc(s2,w2), s3=s+w2*dt/2, w3=w+a2*dt/2, a3=acc(s3,w3), s4=s+w3*dt, w4=w+a3*dt, a4=acc(s4,w4);
    const sn=s+dt*(w+2*w2+2*w3+w4)/6, wn=w+dt*(a1+2*a2+2*a3+a4)/6;
    x+=dt*(VX(s,w)+4*VX((s+sn)/2,(w+wn)/2)+VX(sn,wn))/6;
    if(w>0&&wn<=0) top=(S.length-1+w/(w-wn))*dt;
    s=sn; w=wn; S.push(s); W.push(w); X.push(x);
  }
  const n=S.length, tb=(n-2+S[n-2]/(S[n-2]-S[n-1]))*dt, Vb=2*m*v0/(m+M), vb=(m-M)*v0/(m+M), Xb=X[n-2]+Vb*(tb-(n-2)*dt);
  const st=(t)=>{
    let s,w,X0;
    if(t<=t0){ s=v0*(t-t0); return {on:false,Xw:0,Vw:0,bx:s,by:0,f:0,vbx:v0,vby:0,N:0,w:v0}; }
    const u=(t-t0)/dt;
    if(t-t0>=tb){ const d=t-t0-tb; return {on:false,Xw:Xb+Vb*d,Vw:Vb,bx:Xb+vb*d,by:0,f:0,vbx:vb,vby:0,N:0,w:vb-Vb}; }
    const i=Math.min(n-2,Math.floor(u)), k=u-i; s=Math.max(0,lerp(S[i],S[i+1],k)); w=lerp(W[i],W[i+1],k); X0=lerp(X[i],X[i+1],k);
    const g=geo(s), V=VX(s,w);
    return {on:true,Xw:X0,Vw:V,bx:X0+g[0],by:g[1],f:g[2],vbx:V+w*Math.cos(g[2]),vby:w*Math.sin(g[2]),N:Nof(s,w),w};
  };
  const pts=[[0,0]]; for(let i=1;i<=24;i++){ const f=th*i/24; pts.push([R*Math.sin(f),R*(1-Math.cos(f))]); } pts.push([base,H],[base,0]);
  let A=0,C=0; pts.forEach((p,i)=>{ const q=pts[(i+1)%pts.length], c=p[0]*q[1]-q[0]*p[1]; A+=c; C+=(p[0]+q[0])*c; });
  return RAMP={m,M,v0,H,base,pts,cx:C/(3*A),xs,t0,tTop:t0+top,tDown:t0+tb,u:P0/(m+M),st};
}
/* 図の中の字を、ほかの字・矢印・物体と重ならない所へ置く（問 9・10）。
   labs：{x,y（画面 px の基準点）,t,col,size,ux,uy（置きたい向き）}　boxes：さけたい四角 [x0,y0,x1,y1]　segs：さけたい線 [x0,y0,x1,y1]
   前のコマに置いた場所を少しだけ優先して、字がちらちら動かないようにする（mem） */
function placeLabels(P,labs,segs,boxes,mem){
  const c=P.c, put=[], hit=(a,b,g)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>-g&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>-g;
  const cross=(a,s)=>{ let n=0; for(let i=0;i<=12;i++){ const x=s[0]+(s[2]-s[0])*i/12,y=s[1]+(s[3]-s[1])*i/12; if(x>a[0]-2&&x<a[2]+2&&y>a[1]-2&&y<a[3]+2) n++; } return n; };
  const wid=(t,z)=>{ let w=0,s=1; for(const q of t){ if(q==="_"){ s=.72; continue; } w+=z*s*(q==="M"?1.05:q==="m"?.88:q==="N"?.9:q==="'"?.3:q==="床"?1:.56); } return w; };
  labs.forEach(l=>{
    const w=wid(l.t,l.size), h=l.size*(l.t.includes("_")?1.0:.86); let best=null;
    for(const d of [11,15,20,26,33,41,50]) for(let k=0;k<16;k++){
      const th=k*Math.PI/8, ux=Math.cos(th), uy=Math.sin(th), X=l.x+ux*(d+w*.3*Math.abs(ux)), Y=l.y+uy*d, b=[X-w/2,Y-h/2,X+w/2,Y+h/2+(l.t.includes("_")?2:0)];
      let q=d*1.1-9*(ux*l.ux+uy*l.uy);
      if(b[0]<3||b[2]>(P.cw||1e9)-3) q+=2000;
      put.forEach(z=>{ if(hit(b,z,2)) q+=1000; }); boxes.forEach(z=>{ if(hit(b,z,1)) q+=z[4]||60; }); segs.forEach(z=>{ q+=9*cross(b,z); });
      if(mem&&mem[l.t]&&mem[l.t][0]===d&&mem[l.t][1]===k) q-=7;
      if(!best||q<best.q) best={q,X,Y,b,d,k};
    }
    if(mem) mem[l.t]=[best.d,best.k];
    put.push(best.b);
    if(best.d>=26){ const X=clamp(l.x,best.b[0],best.b[2]), Y=clamp(l.y,best.b[1],best.b[3]); c.save(); c.strokeStyle=l.col; c.globalAlpha=.55; c.lineWidth=.9; c.beginPath(); c.moveTo(l.x,l.y); c.lineTo(X,Y); c.stroke(); c.restore(); }
    P.mtext(best.X,best.Y,l.t,{col:l.col,size:l.size,align:"center"});
  });
}
function SCRamp(down){
  const r=rampRun(), {m,M,v0,H,base,u}=r, bs=0.34, FSC=1.7, tEnd=down?r.tDown+0.17:r.tTop, sT=r.st(r.tTop), hT=sT.by, VS=down?10:12;
  const x1=down?r.st(tEnd).Xw+base+2.0:sT.Xw+base+1.05, x0=down?-1.6:-1.35;
  const Xg=(s)=>(m*s.bx+M*(s.Xw+r.cx))/(m+M), Xg0=Xg(r.st(0));
  let DX=0; const mem={};
  const sc={
    totalOffset:false, showVG:true, cmFrame:true, id:down?"q10":"q9", world:{x0,x1,y0:down?-2.7:-1.6,y1:down?4.05:2.95}, minPxPerM:down?58:88, maxH:350, tEnd,
    figWorld:{x0:-1.35,x1:3.2,y0:-0.35,y1:1.45}, figH:200, snapY:[-0.95,2.0], snapW:down?[-1.25,3.30]:[-1.25,2.95],
    slowmo:down?{label:'台からおりる瞬間', t0:r.tDown-0.16, t1:tEnd, k:0.12}:{label:'最高点に近づくところ', t0:r.tTop-0.22, t1:r.tTop, k:0.12},
    assume:'数値は $m=2.0$ kg（小物体）、$M=1.0$ kg（台）、$v_0=6.0$ m/s（床も台の面もなめらか）として計算。'+
      (down?'床におりたあとの速さは、小物体が $v=2.0$ m/s、台が $V=8.0$ m/s。':'最高点での速さは、小物体も台も $u=4.0$ m/s、高さは $h=0.61$ m。'),
    snapTitle:down?"■ (a)・最高点・(b)":"■ (a)・途中・(b)",
    snaps:down?[{label:"(a) すべり上がる前",t:0},{label:"最高点（同じ速さ）",t:r.tTop,dx:-sT.Xw-0.3},{label:"(b) 床におりた後",t:r.tDown+0.07,dx:-r.st(r.tDown+0.07).bx-0.85}]
              :[{label:"(a) すべり上がる前",t:0},{label:"すべり上がっている途中",t:r.t0+(r.tTop-r.t0)*0.5,dx:-r.st(r.t0+(r.tTop-r.t0)*0.5).Xw-0.45},{label:"(b) 最高点（同じ速さ）",t:r.tTop,dx:-sT.Xw-0.45}],
    st:r.st,
    preBubbles(s){ return [{x:base*0.72,y:H+0.12,text:"台は静止",col:COL.B}]; },
    draw(P,s,t,o){
      DX=o.cm?Xg(s)-Xg0:0;
      const auto=!o.figure, labs=[], segs=[], boxes=[];
      /* 矢印をかいて、字はあとでまとめて置く（問題の図だけは、前からの置き方） */
      const V=(x,y,dx,dy,col,lab,op)=>{ if(!auto){ P.vec(x,y,dx,dy,col,lab,op); return; }
        P.vec(x,y,dx,dy,col,null,op); const X=P.X(x),Y=P.Y(y),X2=X+dx*P.k,Y2=Y+dy*P.k,l=Math.hypot(dx,dy)||1; if(l*P.k<.7) return;
        segs.push([X,Y,X2,Y2]); labs.push({x:X2,y:Y2,t:lab,col,size:op.size||14,ux:dx/l,uy:dy/l}); };
      const bx=s.bx-DX, Xw=s.Xw-DX, vx=s.vbx-(o.cm?u:0), VW=s.Vw-(o.cm?u:0), nx=-Math.sin(s.f), ny=Math.cos(s.f), top=Math.abs(t-r.tTop)<0.004;
      const L0=o.snap?-20:(o.figure?-1.3:x0+0.04), L1=o.snap?20:(o.figure?3.15:x1-0.04), c=P.c;
      P.ground(0,L0,L1,null,o.cm?-DX*P.s:0);
      if(o.cm){ c.save(); c.strokeStyle="#c9a86a"; c.lineWidth=2.4; c.lineCap="round"; c.beginPath(); c.rect(P.X(L0),P.Y(0),P.X(L1)-P.X(L0),15); c.clip();
        for(let g=Math.floor((L0+DX)/0.8)*0.8; g<L1+DX; g+=0.8){ const X=P.X(g-DX); c.beginPath(); c.moveTo(X,P.Y(0)+2); c.lineTo(X,P.Y(0)+12); c.stroke(); } c.restore(); }
      if(o.cm&&!o.figure&&!o.snap) P.jtextW(x0+0.06,(down?3.88:2.80),"■ 重心とともに動く観測者から見た運動（グラフは地面から見た値）",{size:10.5,col:"#7a5aa8",bold:true});
      else if(!o.figure) P.jtextW(x0+0.06,(down?3.88:2.80),"床も台の面もなめらか",{size:11,col:"#aab3bd",cap:1});
      P.poly(r.pts.map(p=>[p[0]+Xw,p[1]]),"#f4f7fa",COL.ink,2.2);
      if(o.labels&&!auto){ P.mtextW(Xw+base-0.27,0.20,"M",{size:15,col:COL.B,align:"center"}); P.mtextW(bx-0.36,s.by+0.24,"m",{size:15,align:"center",col:COL.A}); }
      c.save(); c.translate(P.X(bx),P.Y(s.by)); c.rotate(-s.f); c.beginPath(); c.rect(-P.L(bs)/2,-P.L(bs),P.L(bs),P.L(bs));
      c.fillStyle="#fff"; c.fill(); c.strokeStyle=COL.ink; c.lineWidth=2.2; c.stroke(); c.restore();
      if(top&&!o.figure&&!down){ P.line(bx-1.15,hT,bx,hT,"#5b6672",1.2,[4,3]); P._skipTick=true;      /* 最高点の高さ h */
        P.arrowPx(bx-1.0,0,0,-P.L(hT)/P.k,"#5b6672",1.4,7); P.arrowPx(bx-1.0,hT,0,P.L(hT)/P.k,"#5b6672",1.4,7); P._skipTick=false; segs.push([P.X(bx-1),P.Y(0),P.X(bx-1),P.Y(hT)],[P.X(bx-1.15),P.Y(hT),P.X(bx),P.Y(hT)]); labs.push({x:P.X(bx-1),y:P.Y(hT/2),t:"h",col:"#5b6672",size:14,ux:-1,uy:0}); }
      /* 速度：小物体は物体の右上から、台は台の右上から */
      const lv=o.cm?"v'":(t<=r.t0?"v_0":(top?"u":"v")), lV=o.cm?"V'":(top?"u":"V"), kv=VS*P.k/P.s;
      const yv=s.by+bs+(o.snap&&!s.on?0.36:0.16)+(s.on?0.30*Math.min(1,s.by/0.3):0);
      if(Math.hypot(vx,s.vby)*VS>4) V(vx<0?bx-0.02:bx+0.10,yv+(s.vby<0?-s.vby*kv+0.22:0),vx*VS,-s.vby*VS,COL.A,lv,{off:12,lw:2.6,head:12,tick:"vel"});
      if(Math.abs(VW)*VS>4) V(Xw+base-(VW>0?0.16:0.02),H+0.16,VW*VS,0,COL.B,lV,{off:12,lw:2.6,head:12,tick:"vel"});
      if(o.inner!==false&&s.on){
        const F=s.N*FSC, Nx=nx*F, Ny=-ny*F;
        if(!o.snap){ decomp(P,bx,s.by,Nx,Ny,"#f9a3d3","","",11); decomp(P,bx,s.by,-Nx,-Ny,"#f9a3d3","","",11); }
        V(bx,s.by,Nx,Ny,COL.iA,"N",{off:11,lw:3,head:11}); V(bx,s.by,-Nx,-Ny,COL.iB,"N'",{off:12,lw:3,head:11});
        c.save(); c.beginPath(); c.arc(P.X(bx),P.Y(s.by),4,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
      }
      if(o.allForces){
        const cx=bx+nx*bs/2, cy=s.by+ny*bs/2;
        V(cx+(s.on?-5:4)/P.s,cy,0,m*G*FSC,COL.mg,"mg",{lw:2});
        if(!s.on) V(bx-4/P.s,0,0,-m*G*FSC,COL.N,"N",{lw:2});
        V(Xw+r.cx,H*0.36,0,M*G*FSC,COL.mg,"Mg",{lw:2});
        V(Xw+r.cx-24/P.s,0,0,-(M*G+(s.on?s.N*Math.cos(s.f):0))*FSC,COL.N,"N_床",{lw:2});
      }
      if(!o.figure&&!o.snap&&!(P.fitW&&down&&o.allForces&&!o.cm)){      /* スマホの問 10：力を全部出すあいだは、観測者を出さない（重なるため） */
        const xg=Xg(s)-DX, y=(down?-2.7:-1.6)+22/P.s;
        c.save(); c.strokeStyle="#e6b0b0"; c.setLineDash([3,3]); c.lineWidth=1; c.beginPath(); c.moveTo(P.X(xg),P.Y(0)); c.lineTo(P.X(xg),P.Y(y)-32); c.stroke(); c.restore();
        P.observer(xg,y,"重心系の観測者","#7a5aa8");
        const gl=o.cm||P.fitW||P.X(xg)+150>P.cw?"重心":"重心（水平方向は等速 u）";
        P.jtext(P.X(xg)+12,P.Y(y)-(P.s<45?10:24),gl,{size:10.5,col:"#c0392b"});
        { const X=P.X(xg),Y=P.Y(y),q=Y-(P.s<45?10:24); boxes.push([X-8,Y-36,X+8,Y,300],[X+11,q-7,X+14+gl.length*10.5,q+7,1000],[X-40,Y+5,X+40,Y+20,1000]); }
      }
      if(auto){
        if(o.labels) labs.push({x:P.X(bx)-P.L(bs/2),y:P.Y(s.by+bs*0.6),t:"m",col:COL.A,size:15,ux:-1,uy:0},{x:P.X(Xw+base),y:P.Y(H*0.32),t:"M",col:COL.B,size:15,ux:1,uy:0});
        boxes.push([P.X(bx)-P.L(bs*.55),P.Y(s.by+bs),P.X(bx)+P.L(bs*.55),P.Y(s.by),25]);
        boxes.push([-1e4,P.Y(0)-1,1e4,P.Y(0)+9,22],[-1e4,P.Y(sc.world.y0)+(P.fitW?4:-2),1e4,1e5,2000]);
        if(!o.snap){ const e=o.started?sc.events.filter(e=>t>=e.t0&&t<=Math.min(e.t1,e.bubT1===undefined?9:e.bubT1)).pop():null, b=e?[e.at(s),e.bub]:(o.started?null:[[sc.preBubbles(s)[0].x,sc.preBubbles(s)[0].y],sc.preBubbles(s)[0].text]);
          if(b) boxes.push([...P.bubbleBox(P.X(b[0][0]),P.Y(b[0][1]),b[1]),1000]); }
        r.pts.forEach((p,i)=>{ if(i>0&&i<r.pts.length) segs.push([P.X(p[0]+Xw),P.Y(p[1]),P.X(r.pts[i-1][0]+Xw),P.Y(r.pts[i-1][1])]); });
        placeLabels(P,labs,segs,boxes,o.snap?null:mem);
      }
    },
    readout(s,t){ return [{k:MV("v","x")+"（小物体）",v:fmt(s.vbx,2),u:"m/s",wide:1},{k:MV("V")+"（台）",v:fmt(s.Vw,2),u:"m/s",wide:1},
      {k:"小物体の高さ",v:fmt(s.by,2),u:"m",wide:1},
      {k:"運動量 "+MV("p","x")+" の和",v:fmt(m*s.vbx+M*s.Vw,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*(s.vbx**2+s.vby**2)+.5*M*s.Vw**2+m*G*s.by,2),u:"J",wide:1}];},
    q(s){ const p1=m*s.vbx,p2=M*s.Vw,K1=.5*m*(s.vbx**2+s.vby**2),K2=.5*M*s.Vw**2,U=m*G*s.by;
      return {p:{parts:[{label:"m の p_x",col:COL.A,val:p1,mass:m},{label:"M の p_x",col:COL.B,val:p2,mass:M}],total:p1+p2,ylabel:"合計 p_y（鉛直）",ytotal:m*s.vby},
              e:{parts:[{label:"m の K",col:COL.A,val:K1},{label:"M の K",col:COL.B,val:K2},{label:"重力の位置エネルギー",col:COL.U,val:U}],total:K1+K2+U}};},
    events:[
      {t0:r.t0,t1:r.tTop-(down?0:0.10),bubT1:r.t0+0.34,col:COL.inner,bub:"内力！\n（2 物体がおよぼし合う垂直抗力）",
       text:"小物体と台がおよぼし合う垂直抗力 $N$・$N'$ は<b>内力</b>。水平成分は大きさが同じで逆向きなので、小物体はおそくなり、台は速くなるが、<b>水平方向の運動量の和は変わらない</b>。",
       at:(s)=>[s.bx-DX+(down?1.6:1.2),(down?2.3:1.68)]}
    ].concat(down?[
      {t0:r.tTop,t1:r.tDown,bubT1:r.tTop+0.26,col:COL.C,bub:"最高点：同じ速さ u",
       text:"最高点に達した瞬間、小物体は台に対して止まっていて、2 物体は<b>同じ速さ $u$</b> で動く。このあとも小物体は台を右向きにおし続けるので、すべりおりるあいだも<b>台はさらに速くなる</b>。",
       at:(s)=>[s.bx-DX,(down?2.3:1.68)]},
      {t0:r.tDown,t1:tEnd,col:COL.C,bub:"床におりた！",
       text:"小物体が床におりると、位置エネルギーは $0$ にもどる。<b>水平方向の運動量も、力学的エネルギーも、はじめと同じ</b>。全体としては、弾性衝突と同じ結果になる。",
       at:(s)=>[s.bx-DX,1.35]}
    ]:[
      {t0:r.tTop-0.10,t1:tEnd,col:COL.C,bub:"最高点：同じ速さ u",
       text:"最高点に達した瞬間、小物体は台に対して止まる。このとき 2 物体は<b>同じ速さ $u$</b> で動いている。減った運動エネルギーは、すべて重力による位置エネルギー $mgh$ に変わった。",
       at:(s)=>[s.bx-DX-0.1,1.72]}
    ])
  };
  return sc;
}
const SC16=()=>SCRamp(false), SC17=()=>SCRamp(true);

/* =======================================================================
   問9 : ばねでつながれた同質量の2物体（対称に引いて放す）
   ======================================================================= */
function SC9(){
  const m=1,k=20,L0=1.3,amp=0.5,om=Math.sqrt(k/(m/2)),Xc=3.0,r=0.25;
  const T=2*Math.PI/om, tEnd=1.5*T+1.0;
  return {
    totalOffset:false, showVG:true, id:"q9", world:{x0:0.7,x1:5.3,y0:-1.45,y1:2.75}, minPxPerM:70, maxH:270, tEnd, springE:true,
    slowmo:{label:'手を放した瞬間', t0:0, t1:0.32, k:0.10},
    assume:'数値は $m=1.0$ kg（左右とも同じ質量）、$k=20$ N/m、自然長 1.3 m、はじめの長さ 1.8 m として計算。',
    snaps:[{label:"(a) 手を放した直後",t:0.01},{label:"ばねが縮んでいる途中",t:T/8},{label:"(b) ばねが自然長のとき",t:T/4}],
    st(t){ const d=L0+amp*Math.cos(om*t), dd=-amp*om*Math.sin(om*t);
      return {x1:Xc-d/2, x2:Xc+d/2, v1:-dd/2, v2:dd/2, d, u:d-L0}; },
    preBubbles(s){ return [{x:s.x1,y:r+1.80,text:"静止 v=0",col:COL.A},{x:s.x2,y:r+1.80,text:"静止 v=0",col:COL.B}]; },
    draw(P,s,t,o){
      const yF=r+0.20, yCap=r+0.76, yLab=r+1.10, yV=r+1.44;
      P.ground(0,0.72,5.28);
      P.jtextW(0.74,-0.84,"なめらかで水平な床",{size:11,col:"#aab3bd",cap:1});
      if(!o.figure){
        P.c.save(); P.c.strokeStyle="#e6b0b0"; P.c.setLineDash([3,3]); P.c.lineWidth=1;
        P.c.beginPath(); P.c.moveTo(P.X(Xc),P.Y(r)); P.c.lineTo(P.X(Xc),P.Y(-1.05)); P.c.stroke(); P.c.restore();
        P.jtextW(Xc,-1.16,"重心（動かない）",{size:10.5,col:"#c0392b",align:"center"});
      }
      P.spring(s.x1,r,s.x2,r,7,6,"#0f7a5a",2);
      if(!o.started) P.jtextW((s.x1+s.x2)/2-0.55,-0.40,"ばね",{size:11.5,col:"#0f7a5a",align:"center",bold:true});
      P.ball(s.x1,r,r,"#fff",COL.ink,2.2); P.ball(s.x2,r,r,"#fff",COL.ink,2.2);
      if(!o.figure) P.ball(Xc,r,0.07,"#e02020","#a01010",1.2);
      if(o.labels){ P.mtextW(s.x1,yLab,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(s.x2,yLab,"m",{size:15,align:"center",col:COL.B}); }
      vArrow(P,s.x1,yV,s.v1,26,"v_1",COL.A,0,true);
      vArrow(P,s.x2,yV,s.v2,26,"v_2",COL.B,0,true);
      if(o.inner!==false && Math.abs(s.u)>0.02){ const F=k*s.u, L=Math.abs(F)*4.0*(F>=0?1:-1);
        P.arrowPx(s.x1+r,yF, L,0,COL.iA,2.8,9);
        P.arrowPx(s.x2-r,yF,-L,0,COL.iB,2.8,9);
        const dw=L*P.k/(2*P.s);
        P.mtextW(s.x1+r+dw, yF+0.20,"F",{col:COL.iA,size:14,align:"center"});
        P.mtextW(s.x2-r-dw, yF+0.20,"F",{col:COL.iB,size:14,align:"center"});
        P.jtextW(Xc,yCap,"ばねの弾性力（内力）",{size:10.5,col:COL.inner,align:"center"}); }
      if(o.allForces){
        mgArrow(P,s.x1+3/P.s,r,m,2.4,"mg"); NArrow(P,s.x1,0,m*G,2.4,"N",-8);
        mgArrow(P,s.x2+3/P.s,r,m,2.4,"mg"); NArrow(P,s.x2,0,m*G,2.4,"N",-8);
      }
    },
    readout(s,t){ return [{k:MV("v","1"),v:fmt(s.v1,2),u:"m/s"},{k:MV("v","2"),v:fmt(s.v2,2),u:"m/s"},
      {k:"運動量 "+MV("p")+" の和",v:fmt(m*(s.v1+s.v2),2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*(s.v1**2+s.v2**2)+.5*k*s.u*s.u,2),u:"J",wide:1}];},
    q(s){ const p1=m*s.v1,p2=m*s.v2,K1=.5*m*s.v1*s.v1,K2=.5*m*s.v2*s.v2,U=.5*k*s.u*s.u;
      return {p:{parts:[{label:"左 m",col:COL.A,val:p1,mass:m},{label:"右 m",col:COL.B,val:p2,mass:m}],total:p1+p2},
              e:{parts:[{label:"左の K",col:COL.A,val:K1},{label:"右の K",col:COL.B,val:K2},
                        {label:"ばねの弾性エネルギー",col:COL.U,val:U}],total:K1+K2+U}};},
    events:[
      {t0:0.02,t1:T/4,col:COL.inner,bub:"内力！\n（ばねの弾性力）",
       text:"2 球を引き合うばねの力は<b>内力</b>。外力がないので運動量の総和ははじめの $0$ のまま。したがって<b>重心は動かない</b>。",
       at:(s)=>[Xc,r+1.84]},
      {t0:T/4,t1:tEnd,bubT1:T/4+0.45,col:COL.C,bub:"自然長・速さ最大",
       text:"自然長になった瞬間、ばねの弾性エネルギーは $0$ で運動エネルギーが最大。弾性力は<b>保存力</b>なので、両者の和はつねに一定である。",
       at:(s)=>[Xc,r+1.84]}
    ]
  };
}

/* =======================================================================
   問10 : ばねでつながれた質量の異なる2物体（右を固定してから外す）
   ======================================================================= */
/* eq＝true：右も同じ質量 m（問 17） */
function SC10(eq){
  const m1=1,m2=eq?1:2,k=20,L0=1.3,A1=0.5;
  const om1=Math.sqrt(k/m1);              // 右を固定している間の左球の角振動数
  const tH=Math.PI/(2*om1);               // 自然長・速さ最大の瞬間に固定を外す
  const v1H=A1*om1, Vcm=m1*v1H/(m1+m2);
  const mu=m1*m2/(m1+m2), om2=Math.sqrt(k/mu), amp2=v1H/om2;
  const x2f=3.85, XcmH=(m1*(x2f-L0)+m2*x2f)/(m1+m2);
  const r1=eq?0.25:0.22,r2=eq?0.25:0.30, tB=tH+Math.PI/(2*om2), tEnd=tH+(eq?2.25:3.30);
  const Xc0=(m1*(x2f-L0-A1)+m2*x2f)/(m1+m2);   // t=0 の重心の位置
  let DX=0;                                    // 重心系表示のときの平行移動量
  const E0=0.5*k*A1*A1;
  return {
    totalOffset:false, showVG:true, cmFrame:true, id:"q10", xr:[1.35,eq?7.10:6.88], world:{x0:1.35,x1:6.55,y0:-1.45,y1:eq?3.15:2.85}, minPxPerM:64, maxH:eq?294:275, tEnd, springE:true,
    slowmo:{label:'固定を外す瞬間', t0:Math.max(0,tH-0.05), t1:tH+0.28, k:0.10},
    assume:'数値は '+(eq?'$m=1.0$ kg（左右とも同じ質量）、':'$m=1.0$ kg（左）、$2m=2.0$ kg（右）、')+'$k=20$ N/m、自然長 1.3 m、左球を 0.5 m 引いた状態から出発。右球の固定は $t=0.35$ s で外す。',
    snaps:[{label:eq?"(a) 固定を外した直後":"(a) 手を放した直後",t:tH+0.004},
           {label:"ばねが縮んでいる途中",t:tH+(tB-tH)*0.5},
           {label:"(b) ばねが最も縮んだとき",t:tB}],
    st(t){
      if(t<tH){ const x1=x2f-L0-A1*Math.cos(om1*t), v1=A1*om1*Math.sin(om1*t), d=x2f-x1;
        return {x1, x2:x2f, v1, v2:0, d, u:d-L0, hold:true, Xc:(m1*x1+m2*x2f)/(m1+m2)}; }
      const tau=t-tH, Xc=XcmH+Vcm*tau;
      const d=L0-amp2*Math.sin(om2*tau), dd=-amp2*om2*Math.cos(om2*tau);
      return {x1:Xc-d*m2/(m1+m2), x2:Xc+d*m1/(m1+m2),
              v1:Vcm-dd*m2/(m1+m2), v2:Vcm+dd*m1/(m1+m2), d, u:d-L0, hold:false, Xc};
    },
    preBubbles(s){ return [{x:s.x1,y:r2*0.8+1.86,text:"静止 v=0",col:COL.A},
                           {x:s.x2+0.55,y:r2*0.8+1.86,text:"手で押さえている",col:COL.B}]; },
    draw(P,s,t,o){
      const yc=r2*0.8, yF=yc+0.24, yCap=yc+0.80, yLab=yc+1.14, yV=yc+1.48;
      DX = o.cm ? (s.Xc-Xc0) : 0;                       // 重心系なら重心が止まって見えるように平行移動
      const x1=s.x1-DX, x2=s.x2-DX, Xc=s.Xc-DX;
      const Vc=(m1*s.v1+m2*s.v2)/(m1+m2);
      const v1=o.cm? s.v1-Vc : s.v1, v2=o.cm? s.v2-Vc : s.v2;
      P.ground(0,1.38,o.figure||o.snap?6.52:(eq?7.08:6.86),null, o.cm? -DX*P.s : 0);
      if(o.cm){                          // 重心系では地面が動いて見える → 目印を流す
        const c2=P.c, step=0.8;
        c2.save(); c2.strokeStyle="#c9a86a"; c2.lineWidth=2.4; c2.lineCap="round";
        c2.beginPath(); c2.rect(P.X(1.38),P.Y(0),P.X(eq?7.08:6.86)-P.X(1.38),15); c2.clip();
        for(let g=Math.floor((1.0+DX)/step)*step; g<7.4+DX; g+=step){
          const X=P.X(g-DX); c2.beginPath(); c2.moveTo(X,P.Y(0)+2); c2.lineTo(X,P.Y(0)+12); c2.stroke();
        }
        c2.restore();
      }
      if(o.cm) P.jtextW(1.40,-1.34,"■ 重心とともに動く観測者から見た運動（グラフは地面から見た値）",
                        {size:10.5,col:"#7a5aa8",bold:true});
      else P.jtextW(1.40,-0.84,"なめらかで水平な床",{size:11,col:"#aab3bd",cap:1});
      if(!o.figure){
        const yBot=o.snap?-1.05:-0.54;
        P.c.save(); P.c.strokeStyle="#e6b0b0"; P.c.setLineDash([3,3]); P.c.lineWidth=1;
        P.c.beginPath(); P.c.moveTo(P.X(Xc),P.Y(yc)); P.c.lineTo(P.X(Xc),P.Y(yBot)); P.c.stroke(); P.c.restore();
        if(o.snap){
          P.jtextW(Xc,-1.16,"重心（等速直線運動）",{size:10.5,col:"#c0392b",align:"center"});
        } else {
          P.observer(Xc,-0.90,"重心系の観測者","#7a5aa8");
          P.jtextW(Xc+0.16,eq?-0.64:-0.28, o.cm||(eq&&P.fitW)?"重心":(s.hold?"重心":"重心（等速直線運動）"),{size:10.5,col:"#c0392b"});
        }
      }
      P.spring(x1,yc,x2,yc,7,6,"#0f7a5a",2);
      if(!o.started&&!(eq&&P.fitW&&o.allForces)) P.jtextW((x1+x2)/2-0.45,-0.40,"ばね",{size:11.5,col:"#0f7a5a",align:"center",bold:true});
      P.ball(x1,r1,r1,"#fff",COL.ink,2.2); P.ball(x2,r2,r2,"#fff",COL.ink,2.2);
      if(!o.figure) P.ball(Xc,yc,0.07,"#e02020","#a01010",1.2);
      if(s.hold){ drawHand(P, x2, yc, r2, 1);
        if(!eq||!P.fitW||P.fitW>320) P.jtextW(x2+r2*2.6+(eq?0.32:0),yc+0.80,"手で押さえる",{size:10.5,col:"#8a5a12",align:"center"}); }
      if(o.labels){ P.mtextW(x1,yLab,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(x2,yLab,eq?"m":"2m",{size:15,align:"center",col:COL.B}); }
      vArrow(P,x1,yV,v1,26,o.cm?"v_1'":"v_1",COL.A,0,true);
      vArrow(P,x2,yV,v2,26,o.cm?"v_2'":"v_2",COL.B,0,true);
      if(o.inner!==false && Math.abs(s.u)>0.02){
        const F=k*s.u, L=Math.abs(F)*4.0*(F>=0?1:-1);
        P.arrowPx(x1+r1,yF, L,0,COL.iA,2.8,9);
        P.arrowPx(x2-r2,yF,-L,0,COL.iB,2.8,9);
        const dw=L*P.k/(2*P.s);
        P.mtextW(x1+r1+dw, yF+0.20,"F",{col:COL.iA,size:14,align:"center"});
        P.mtextW(x2-r2-dw, yF+0.20,"F",{col:COL.iB,size:14,align:"center"});
        P.jtextW((x1+x2)/2,yCap,"ばねの弾性力（内力）",{size:10.5,col:COL.inner,align:"center"});
      }
      if(o.inner!==false && s.hold && Math.abs(s.u)>0.03){
        const Fh=k*s.u, L=Math.abs(Fh)*4.0*(Fh>=0?1:-1);
        P.vec(x2+r2,yc,L,0,COL.ext,"F",{off:11,lw:2.6,head:9});
        P.jtextW(x2+(eq?(P.fitW&&P.fitW<300?1.45:1.20):0.95),eq?-0.68:-0.44,"外力（手が押さえる力）",{size:10.5,col:COL.ext,align:"center"});
      }
      if(o.allForces){
        mgArrow(P,x1+3/P.s,r1,m1,2.0,"mg");  NArrow(P,x1,0,m1*G,2.0,"N",-12);
        mgArrow(P,x2+3/P.s,r2,m2,2.0,eq?"mg":"2mg"); NArrow(P,x2,0,m2*G,2.0,"N",13);
      }
    },
    readout(s,t){ return [{k:MV("v","1"),v:fmt(s.v1,2),u:"m/s"},{k:MV("v","2"),v:fmt(s.v2,2),u:"m/s"},
      {k:"運動量 "+MV("p")+" の和",v:fmt(m1*s.v1+m2*s.v2,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m1*s.v1**2+.5*m2*s.v2**2+.5*k*s.u*s.u,2),u:"J",wide:1}];},
    q(s){ const p1=m1*s.v1,p2=m2*s.v2,K1=.5*m1*s.v1*s.v1,K2=.5*m2*s.v2*s.v2,U=.5*k*s.u*s.u;
      return {p:{parts:[{label:"左 m",col:COL.A,val:p1,mass:m1},{label:eq?"右 m":"右 2m",col:COL.B,val:p2,mass:m2}],total:p1+p2},
              e:{parts:[{label:"左の K",col:COL.A,val:K1},{label:"右の K",col:COL.B,val:K2},
                        {label:"ばねの弾性エネルギー",col:COL.U,val:U}],total:K1+K2+U}};},
    events:[
      {t0:0.02,t1:tH,col:COL.ext,bub:"外力！\n（右球を固定する力）",
       text:"右球を固定している間は、手（外力）が系に力積を与えるので<b>運動量の総和は増えていく</b>（グラフの黒線）。いっぽう固定された球は動かないので外力は仕事をせず、力学的エネルギーは一定のまま。",
       at:(s)=>[(s.x1+s.x2)/2-DX, r2*0.8+(eq?2.08:1.88)]},
      {t0:tH,t1:tEnd,bubT1:tH+0.50,col:COL.C,bub:"固定を外した！",
       text:eq?"ここから先は外力がない。運動量の総和は変わらず、<b>重心は右向きに等速直線運動</b>する。質量が同じなので、2 球は<b>交互に一瞬止まりながら</b>右へ進む。弾性力は内力かつ保存力なので、力学的エネルギーも保存される。":"ここから先は外力がない。運動量の総和は $mv_1+2mv_2$ に固定され、<b>重心は右向きに等速直線運動</b>する。ばねの弾性力は内力かつ保存力なので、力学的エネルギーも保存される。",
       at:(s)=>[(s.x1+s.x2)/2-DX, r2*0.8+(eq?2.08:1.88)]}
    ]
  };
}


/* =======================================================================
   問11 : 手を離されて自由落下する 2 物体
   ======================================================================= */
function SC11(){
  const m=1, M=3, rA=0.22, rB=0.34;
  const xA=3.85, xB=5.35, y0=3.95, yRef=0.30;
  const tEnd=Math.sqrt(2*3.0/G);
  const st=(t)=>({ y:y0-0.5*G*t*t, v:-G*t });
  return {
    id:"q11", allF:true, world:{x0:2.55,x1:6.65,y0:-0.55,y1:5.20}, minPxPerM:54, maxH:398, tEnd,
    figWorld:{x0:-1.08,x1:9.47,y0:1.35,y1:4.95}, figH:900, figZoom:1, figNoCrop:true,
    comp:"y", totalOffset:false,
    assume:'数値は $m=1.0$ kg、$M=3.0$ kg、落とす高さ 3.0 m として計算。空気の抵抗はない。',
    slowmo:{label:'放した瞬間', t0:0, t1:0.25, k:0.12},
    snaps:[{label:"(a) 手を放した瞬間",t:0.004},
           {label:"落ちている途中",t:tEnd*0.62},
           {label:"(b) しばらく経ったとき",t:tEnd},],
    st,
    preBubbles(s){ return [{x:(xA+xB)/2,y:4.48,text:"2 物体を同時に静かに放す",col:COL.C}]; },
    draw(P,s,t,o){
      const c=P.c;
      if(!o.figure && !o.snap) P.jtextW(2.60,5.06,"空気の抵抗はない",{size:11,col:"#aab3bd",cap:1});
      /* 落ちる道すじ（破線） */
      c.save(); c.strokeStyle="#c9d6e4"; c.setLineDash([4,4]); c.lineWidth=1.1;
      [xA,xB].forEach(x=>{ c.beginPath(); c.moveTo(P.X(x),P.Y(y0)); c.lineTo(P.X(x),P.Y(0.55)); c.stroke(); });
      c.restore();
      /* 重力の向き */
      P._skipTick=true; P.arrowPx(2.95,y0+0.10,0,52,"#2c5f96",2.2,10); P._skipTick=false;
      P.mtextW(2.76,y0-0.22,"g",{size:15,col:"#2c5f96",align:"center"});
      P.ball(xA,s.y,rA,"#fff",COL.ink,2.2);
      P.ball(xB,s.y,rB,"#fff",COL.ink,3.0);
      if(o.labels){ P.mtextW(xA,s.y+rA+0.30,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(xB,s.y+rB+0.30,"M",{size:15,align:"center",col:COL.B}); }
      vArrowV(P,xA+0.30,s.y,s.v,13,"v",COL.A);
      vArrowV(P,xB+0.40,s.y,s.v,13,"V",COL.B);
      /* 2 つの速度ベクトルは、つねに同じ長さ（＝同じ速さ） */
      {
        const LV=Math.abs(s.v)*13*(P.k||1);
        if(LV>=26){
          const xa=xA+0.30, xb=xB+0.40, yTop=s.y+LV/P.s;
          c.save(); c.strokeStyle="#5cb98a"; c.setLineDash([3,3]); c.lineWidth=1.3;
          c.beginPath(); c.moveTo(P.X(xa),P.Y(yTop)); c.lineTo(P.X(xb),P.Y(yTop)); c.stroke();
          c.beginPath(); c.moveTo(P.X(xa),P.Y(s.y));  c.lineTo(P.X(xb),P.Y(s.y));  c.stroke();
          c.restore();
        }
      }
      if(o.inner!==false){
        P.jtextW(2.60,-0.02,o.snap?"内力：なし":"内力：なし（2 物体は力をおよぼし合わない）",{size:10.5,col:COL.inner});
        P.jtextW(2.60,-0.46,o.snap?"外力：重力だけ":"外力：重力（鉛直向き）だけ",{size:10.5,col:"#c0392b"});
      }
      if(o.allForces){ const low=(s.y<1.75);
        mgArrow(P,xA+3/P.s,s.y,m,1.9,"mg",low?{off:0,lx:-25,ly:-2}:null);
        mgArrow(P,xB+3/P.s,s.y,M,1.9,"Mg",low?{off:0,lx:-27,ly:-2}:null); }
    },
    readout(s,t){ return [{k:"速さ",v:fmt(-s.v,2),u:"m/s"},
      {k:"合計 "+MV("p","y"),v:fmt((m+M)*s.v,2),u:"kg·m/s",wide:1},
      {k:"合計 "+MV("p","x"),v:"0.00",u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*(m+M)*s.v*s.v+(m+M)*G*(s.y-yRef),2),u:"J",wide:1}];},
    q(s){ const p1=m*s.v, p2=M*s.v, K1=.5*m*s.v*s.v, K2=.5*M*s.v*s.v, U=(m+M)*G*(s.y-yRef);
      return {p:{parts:[{label:"m の p_y",col:COL.A,val:p1,mass:m},{label:"M の p_y",col:COL.B,val:p2,mass:M}],
                 total:p1+p2},
              e:{parts:[{label:"m の K",col:COL.A,val:K1},{label:"M の K",col:COL.B,val:K2},
                        {label:"重力による位置エネルギー",col:COL.U,val:U}],total:K1+K2+U}};},
    events:[
      {t0:0.02,t1:tEnd*0.55,col:COL.mg,bub:"内力はゼロ！外力は重力だけ",
       text:"2 物体はふれ合っていないので、<b>内力はまったくない</b>。はたらくのは<b>重力（外力）</b>だけである。外力の力積を受け続けるので、<b>運動量の総和はどんどん大きくなる（保存されない）</b>。",
       at:(s)=>[(xA+xB)/2, 4.48]},
      {t0:tEnd*0.55,t1:tEnd,bubT1:tEnd,col:COL.C,bub:"エネルギーは保存",
       text:"重力は<b>保存力</b>で、空気の抵抗もない。運動エネルギーが増えたぶんだけ位置エネルギーが減るので、力学的エネルギーの総和は一定である。",
       at:(s)=>[(xA+xB)/2, 4.48]}
    ]
  };
}

/* =======================================================================
   問12 : 定滑車に糸をかけてつないだ 2 物体
   ======================================================================= */
function SC12(){
  const m=1, M=3, a=(M-m)*G/(M+m), h=1.20;
  const Xp=4.50, Yp=2.80, Rp=0.30, r=0.20;
  const xA=Xp-Rp, xB=Xp+Rp, yA0=r, yB0=h+r, yCe=3.45;
  const Tn=2*m*M*G/(m+M);
  const tEnd=Math.sqrt(2*h/a);
  const st=(t)=>{ const s=Math.min(h,0.5*a*t*t), v=(s<h? a*t : a*tEnd);
    return {s, yA:yA0+s, yB:yB0-s, vA:v, vB:-v}; };
  return {
    id:"q12", allF:true, world:{x0:2.55,x1:6.45,y0:-1.40,y1:4.65}, minPxPerM:60, maxH:410, tEnd,
    figWorld:{x0:3.25,x1:6.15,y0:-0.45,y1:3.85}, figH:220,
    comp:"y", totalOffset:false,
    assume:'数値は $m=1.0$ kg（A）、$M=3.0$ kg（B）、B のはじめの高さ $h=1.2$ m として計算。滑車と糸はなめらかで軽く、糸は伸びない。',
    slowmo:{label:'動き出しの瞬間', t0:0, t1:0.22, k:0.12},
    snaps:[{label:"(a) B を放した瞬間",t:0.004},
           {label:"動いている途中",t:tEnd*0.62},
           {label:"(b) B が床に着く直前",t:tEnd-0.004}],
    st,
    preBubbles(s){ return [{x:Xp+1.05,y:yB0+0.52,text:"B を静かに放す",col:COL.B}]; },
    draw(P,s,t,o){
      const c=P.c;
      P.ground(0,2.60,6.40);
      /* 天井と滑車 */
      P.rectW(3.60,yCe,1.80,0.18,"#e9edf1","#333",2,2);
      c.save(); c.strokeStyle="#8b96a2"; c.lineWidth=1;
      for(let x=3.65;x<5.40;x+=0.20){ c.beginPath(); c.moveTo(P.X(x),P.Y(yCe)); c.lineTo(P.X(x-0.11),P.Y(yCe+0.18)); c.stroke(); }
      c.restore();
      P.line(Xp,yCe,Xp,Yp,"#5b6672",2.2);
      P.ball(Xp,Yp,Rp,"#f2f4f7",COL.ink,2.4);
      P.ball(Xp,Yp,0.05,"#5b6672","#5b6672",1.2);
      if(!o.snap && !o.started) P.jtextW(Xp+Rp+0.16,Yp+0.22,"定滑車",{size:10.5,col:"#5b6672"});
      /* 糸 */
      c.save(); c.strokeStyle="#8a6a3a"; c.lineWidth=2.0;
      c.beginPath(); c.moveTo(P.X(xA),P.Y(s.yA)); c.lineTo(P.X(xA),P.Y(Yp)); c.stroke();
      c.beginPath(); c.moveTo(P.X(xB),P.Y(s.yB)); c.lineTo(P.X(xB),P.Y(Yp)); c.stroke();
      c.beginPath(); c.arc(P.X(Xp),P.Y(Yp),P.L(Rp),Math.PI,0,false); c.stroke(); c.restore();
      /* 小球 */
      P.ball(xA,s.yA,r,"#fff",COL.ink,2.2);
      P.ball(xB,s.yB,r,"#eef3f9",COL.ink,2.4);
      P.jtextW(xA-0.78,s.yA,"A",{size:11.5,col:COL.A,align:"center",bold:true});
      P.jtextW(xB+0.78,s.yB,"B",{size:11.5,col:COL.B,align:"center",bold:true});
      if(o.labels){ P.mtextW(xA-0.78,s.yA+0.34,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(xB+0.78,s.yB+0.34,"M",{size:15,align:"center",col:COL.B}); }
      if(o.figure){ P.line(xB+0.98,0,xB+0.98,yB0,"#5b6672",1.2);
        P._skipTick=true; P.arrowPx(xB+0.98,0,0,-P.L(yB0)/P.k,"#5b6672",1.4,8); P.arrowPx(xB+0.98,yB0,0,P.L(yB0)/P.k,"#5b6672",1.4,8); P._skipTick=false;
        P.mtextW(xB+1.18,yB0*0.5,"h",{size:16,col:"#5b6672",align:"center"}); }
      vArrowV(P,xA-0.42,s.yA,s.vA,15,"v",COL.A);
      vArrowV(P,xB+0.42,s.yB,s.vB,15,"V",COL.B);
      if(o.inner!==false){
        const FS=1.8;                                  // この図の力の縮尺（px/N）。張力 T・重力・軸の力で共通
        P.arrowPx(xA,s.yA+r,0,-Tn*FS,COL.iA,2.6,10);
        P.arrowPx(xB,s.yB+r,0,-Tn*FS,COL.iB,2.6,10);
        P.mtextW(xA-0.26,s.yA+r+0.44,"T",{col:COL.iA,size:14,align:"center"});
        P.mtextW(xB+0.26,s.yB+r+0.44,"T",{col:COL.iB,size:14,align:"center"});
        P.arrowPx(Xp,Yp,0,-2*Tn*FS,"#c0392b",2.8,11);      // 滑車の軸が支える力＝張力 2 つ分（軽い滑車）
        P.mtextW(Xp+0.26,Yp+0.46,"2T",{col:"#c0392b",size:14,align:"center"});
        P.jtextW(2.60,-0.82,o.snap?"内力：糸の張力（上向き）":"内力：糸の張力 … 2 つとも上向きで、打ち消し合わない",{size:10.5,col:COL.inner});
        P.jtextW(2.60,-1.17,o.snap?"外力：重力・軸の力":"外力：重力・滑車の軸が支える力（赤）",{size:10.5,col:"#c0392b"});
      }
      if(o.allForces){ mgArrow(P,xA-3/P.s,s.yA,m,1.8,"mg",{off:0,lx:-26,ly:-6}); mgArrow(P,xB+3/P.s,s.yB,M,1.8,"Mg"); }
    },
    readout(s,t){ return [{k:MV("v")+"（A・上向き）",v:fmt(s.vA,2),u:"m/s",wide:1},
      {k:"合計 "+MV("p","y"),v:fmt(m*s.vA+M*s.vB,2),u:"kg·m/s",wide:1},
      {k:"糸の張力 "+MV("T"),v:fmt(Tn,2),u:"N",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*s.vA*s.vA+.5*M*s.vB*s.vB+m*G*s.yA+M*G*s.yB,2),u:"J",wide:1}];},
    q(s){ const p1=m*s.vA, p2=M*s.vB, K1=.5*m*s.vA*s.vA, K2=.5*M*s.vB*s.vB, U=m*G*s.yA+M*G*s.yB;
      return {p:{parts:[{label:"A の p_y",col:COL.A,val:p1,mass:m},{label:"B の p_y",col:COL.B,val:p2,mass:M}],
                 total:p1+p2},
              e:{parts:[{label:"A の K",col:COL.A,val:K1},{label:"B の K",col:COL.B,val:K2},
                        {label:"重力による位置エネルギー",col:COL.U,val:U}],total:K1+K2+U}};},
    events:[
      {t0:0.02,t1:tEnd*0.55,col:COL.inner,bub:"張力は打ち消し合わない！",
       text:"糸でつながれていても、<b>滑車で向きが変わる</b>ので、A にはたらく張力も B にはたらく張力も<b>どちらも上向き</b>。向きが逆ではないので打ち消し合わず、さらに重力と滑車の軸からの力（外力）もある。だから<b>運動量は保存しない</b>。",
       at:(s)=>[Xp, yCe+0.42]},
      {t0:tEnd*0.55,t1:tEnd,bubT1:tEnd,col:COL.C,bub:"エネルギーは保存",
       text:"糸の張力は、上がる A には<b>正の仕事</b>、下がる B には<b>負の仕事</b>をする。大きさはどちらも $Ts$ で等しいので、<b>2 物体全体では張力の仕事の和が 0</b>。残るのは保存力である重力だけなので、力学的エネルギーの総和は一定である。",
       at:(s)=>[Xp, yCe+0.42]}
    ]
  };
}

/* ---- 弾丸の絵 ---- */
function bulletW(P,xTip,y,col){
  const c=P.c, L=0.26, H=0.11;
  const X=P.X(xTip), Y=P.Y(y), LL=P.L(L), HH=P.L(H);
  c.save(); c.fillStyle=col||"#4b586a"; c.strokeStyle="#31465e"; c.lineWidth=1.2;
  c.beginPath(); c.moveTo(X,Y); c.lineTo(X-HH*0.9,Y-HH/2); c.lineTo(X-LL,Y-HH/2);
  c.lineTo(X-LL,Y+HH/2); c.lineTo(X-HH*0.9,Y+HH/2); c.closePath(); c.fill(); c.stroke(); c.restore();
}

/* =======================================================================
   問13 : 木材に打ちこまれた弾丸（木材は固定されている）
   ======================================================================= */
function SC13(){
  const m=1, M=5, v0=3.0, L=1.5, f=3*m*v0*v0/(2*L);   // 抵抗力 9.0 N
  const acc=f/m, tPen=v0/acc, D=v0*v0/(2*acc);        // L/3 だけ進入
  const XB=4.15, hB=0.85, t1=0.42, tEnd=t1+tPen+0.45;
  const E0=0.5*m*v0*v0;
  const st=(t)=>{
    if(t<t1) return {ph:0, d:0, xb:XB-v0*(t1-t), vb:v0, xW:XB, vW:0};
    if(t<t1+tPen){ const tau=t-t1;
      return {ph:1, d:v0*tau-0.5*acc*tau*tau, xb:XB+v0*tau-0.5*acc*tau*tau, vb:v0-acc*tau, xW:XB, vW:0}; }
    return {ph:2, d:D, xb:XB+D, vb:0, xW:XB, vW:0};
  };
  return {
    id:"q13", xr:[1.92,7.05], world:{x0:2.30,x1:7.05,y0:-1.15,y1:2.60}, minPxPerM:78, maxH:300, tEnd,
    figWorld:{x0:2.40,x1:6.95,y0:-0.35,y1:1.55}, figH:200,
    totalOffset:false,
    assume:'数値は $m=1.0$ kg（弾丸）、$M=5.0$ kg（木材）、$v=3.0$ m/s、$L=1.5$ m として計算。抵抗力は一定で $9.0$ N、進入する深さは $L/3=0.5$ m。',
    slowmo:{label:'打ちこまれる瞬間', t0:t1-0.06, t1:t1+0.30, k:0.12},
    snaps:[{label:"(a) 打ちこむ直前",t:t1-0.10},
           {label:"木材の中を進んでいる途中",t:t1+tPen*0.5},
           {label:"(b) 止まったとき",t:t1+tPen+0.10}],
    st,
    preBubbles(s){ return [{x:XB+L/2,y:hB+0.86,text:"床に固定されている",col:COL.B}]; },
    draw(P,s,t,o){
      P.ground(0,o.figure||o.snap?2.32:1.94,7.03);
      if(!o.figure && !o.snap) P.jtextW(2.36,2.36,"木材は床に固定されている",{size:11,col:"#aab3bd",cap:1});
      P.rectW(s.xW,0,L,hB,"#efe3cf","#8a6a3a",2.4,2);
      /* ストッパー */
      P.rectW(s.xW-0.18,0,0.18,0.34,"#222","#222",1.5,1);
      P.rectW(s.xW+L,0,0.18,0.34,"#222","#222",1.5,1);
      if(!o.snap) P.jtextW(s.xW+L+0.26,0.16,"ストッパー",{size:10.5,col:"#5b6672"});
      if(o.labels){ P.mtextW(s.xW+L*0.62,hB*0.46,"M",{size:15,align:"center",col:COL.B});
        P.mtextW(s.xb-0.34,hB*0.55+0.30,"m",{size:15,align:"center",col:COL.A}); }
      if(o.figure){ P._skipTick=true;
        P.arrowPx(s.xW,hB+0.26, P.L(L)/P.k,0,"#5b6672",1.4,8);
        P.arrowPx(s.xW+L,hB+0.26,-P.L(L)/P.k,0,"#5b6672",1.4,8);
        P._skipTick=false;
        P.mtextW(s.xW+L/2,hB+0.50,"L",{size:15,col:"#5b6672",align:"center"}); }
      /* 弾丸の通り道 */
      if(s.d>0){ P.line(s.xW,hB*0.55,s.xb,hB*0.55,"#c9b48f",1.4,[3,3]); }
      bulletW(P,s.xb,hB*0.55);
      vArrow(P,s.xb-0.30,hB+0.62,s.vb,26,"v",COL.A,0,true);
      if(o.inner!==false && s.ph===1){
        P.arrowPx(s.xb,hB*0.55,-42,0,COL.iA,2.8,10);
        P.arrowPx(s.xb,hB*0.55, 42,0,COL.iB,2.8,10);
        P.mtextW(s.xb-0.42,hB*0.55-0.32,"f",{col:COL.iA,size:14,align:"center"});
        P.mtextW(s.xb+0.42,hB*0.55-0.32,"f",{col:COL.iB,size:14,align:"center"});
        P.vec(s.xW+L+0.18,hB*0.22,-38,0,"#c0392b","F",{off:11,lw:2.6,head:11,noTick:true});
      }
      if(o.inner!==false){
        P.jtextW(2.36,-0.52,o.snap?"内力：弾丸と木材の抵抗力":"内力：弾丸と木材の間の抵抗力（作用・反作用）",{size:10.5,col:COL.inner});
        P.jtextW(2.36,-0.88,o.snap?"外力：ストッパー・床の力":"外力：ストッパーと床が木材を支える力（水平にもはたらく）",{size:10.5,col:"#c0392b"});
      }
      if(o.allForces){ mgArrow(P,s.xW+L*0.30,hB*0.5,M,1.1,"Mg",{off:0,lx:-17,ly:-8}); NArrow(P,s.xW+L*0.30,0,M*G,1.1,"N",-10); }
    },
    readout(s,t){ return [{k:MV("v")+"（弾丸）",v:fmt(s.vb,2),u:"m/s",wide:1},
      {k:"進入した深さ",v:fmt(s.d,2),u:"m",wide:1},
      {k:"運動量 "+MV("p")+" の和",v:fmt(m*s.vb,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*s.vb*s.vb,2),u:"J",wide:1}];},
    q(s){ const p1=m*s.vb, K1=.5*m*s.vb*s.vb;
      return {p:{parts:[{label:"弾丸 m",col:COL.A,val:p1,mass:m},{label:"木材 M",col:COL.B,val:0,mass:M}],total:p1},
              e:{parts:[{label:"弾丸の K",col:COL.A,val:K1},{label:"木材の K",col:COL.B,val:0},
                        {label:"はじめの値",col:COL.lost,val:E0,dash:[5,4]}],total:K1}};},
    events:[
      {t0:t1,t1:t1+tPen,col:COL.B,bub:"外力！（ストッパー）",
       text:"弾丸と木材の間の抵抗力は<b>内力</b>だが、木材が動かないのは<b>ストッパーと床（＝地球）</b>が水平方向に支えているから。これは<b>外力</b>なので、運動量は $mv \\to 0$ と保存されない。",
       at:(s)=>[XB+L/2, hB+1.02]},
      {t0:t1+tPen,t1:tEnd,bubT1:t1+tPen+0.5,col:COL.U,bub:"エネルギーも失われた",
       text:"抵抗力は<b>非保存力</b>で、弾丸が木材の中をすべりながら仕事をする。運動エネルギー $\\tfrac12 mv^{2}$ はすべて熱などに変わり、力学的エネルギーは保存されない。",
       at:(s)=>[XB+L/2, hB+1.02]}
    ]
  };
}

/* =======================================================================
   問14 : 木材に打ちこまれた弾丸（木材は固定されていない）
   ======================================================================= */
function SC14(){
  const m=1, M=5, v0=3.0, L=1.5, f=9.0;
  const mu=m*M/(m+M), tPen=mu*v0/f, D=mu*v0*v0/(2*f), vf=m*v0/(m+M);
  const XB=4.15, hB=0.85, t1=0.42, tEnd=t1+tPen+0.70;
  const E0=0.5*m*v0*v0, XG0=(m*XB+M*(XB+L/2))/(m+M);
  const dW=(tau)=>0.5*(f/M)*tau*tau;
  let DX=0;
  const st=(t)=>{
    if(t<t1) return {ph:0, d:0, xb:XB-v0*(t1-t), vb:v0, xW:XB, vW:0};
    if(t<t1+tPen){ const tau=t-t1;
      const xW=XB+dW(tau), vW=(f/M)*tau;
      const vb=v0-(f/m)*tau, xb=XB+v0*tau-0.5*(f/m)*tau*tau;
      return {ph:1, d:xb-xW, xb, vb, xW, vW}; }
    const tau=t-t1-tPen, xW=XB+dW(tPen)+vf*tau;
    return {ph:2, d:D, xb:xW+D, vb:vf, xW, vW:vf};
  };
  return {
    id:"q14", xr:[1.88,7.35], world:{x0:2.30,x1:7.35,y0:-1.35,y1:3.15}, minPxPerM:70, maxH:334, tEnd,
    figWorld:{x0:2.40,x1:7.10,y0:-0.35,y1:1.55}, figH:200,
    totalOffset:false, showVG:true, cmFrame:true,
    assume:'数値は $m=1.0$ kg（弾丸）、$M=5.0$ kg（木材）、$v=3.0$ m/s、抵抗力は問 12 と同じ $9.0$ N として計算。床はなめらか。',
    slowmo:{label:'打ちこまれる瞬間', t0:t1-0.06, t1:t1+0.28, k:0.12},
    snaps:[{label:"(a) 打ちこむ直前",t:t1-0.10},
           {label:"木材の中を進んでいる途中",t:t1+tPen*0.5},
           {label:"(b) 一体となって動く",t:t1+tPen+0.25}],
    st,
    preBubbles(s){ return [{x:XB+L/2,y:hB+0.86,text:"固定されていない（床はなめらか）",col:COL.B}]; },
    draw(P,s,t,o){
      const XG=(m*s.xb+M*(s.xW+L/2))/(m+M);
      DX = o.cm ? (XG-XG0) : 0;
      const VG=(m*s.vb+M*s.vW)/(m+M);
      const xb=s.xb-DX, xW=s.xW-DX;
      const vb=o.cm? s.vb-VG : s.vb, vW=o.cm? s.vW-VG : s.vW;
      P.ground(0,o.figure||o.snap?2.32:1.90,7.33,null, o.cm? -DX*P.s : 0);
      if(o.cm) P.jtextW(2.36,-1.24,"■ 重心とともに動く観測者から見た運動（グラフは地面から見た値）",{size:10.5,col:"#7a5aa8",bold:true});
      else if(!o.figure && !o.snap) P.jtextW(5.62,2.92,P.capH?"床はなめらか（木材は自由に動ける）":"床はなめらか",{size:11,col:"#aab3bd",cap:1});
      P.rectW(xW,0,L,hB,"#efe3cf","#8a6a3a",2.4,2);
      if(o.labels){ P.mtextW(xW+L*0.62,hB*0.46,"M",{size:15,align:"center",col:COL.B});
        P.mtextW(xb-0.34,hB*0.55+0.30,"m",{size:15,align:"center",col:COL.A}); }
      if(o.figure){ P._skipTick=true;
        P.arrowPx(xW,hB+0.26, P.L(L)/P.k,0,"#5b6672",1.4,8);
        P.arrowPx(xW+L,hB+0.26,-P.L(L)/P.k,0,"#5b6672",1.4,8);
        P._skipTick=false;
        P.mtextW(xW+L/2,hB+0.50,"L",{size:15,col:"#5b6672",align:"center"}); }
      if(s.d>0) P.line(xW,hB*0.55,xb,hB*0.55,"#c9b48f",1.4,[3,3]);
      bulletW(P,xb,hB*0.55);
      vArrow(P,xb-0.30,hB+0.62,vb,26,"v",COL.A,0,true);
      vArrow(P,xW+L*0.72,hB+0.62,vW,26,"V",COL.B,0,true);
      if(!o.figure && !o.snap){
        const xg=XG-DX;
        P.c.save(); P.c.strokeStyle="#e6b0b0"; P.c.setLineDash([3,3]); P.c.lineWidth=1;
        P.c.beginPath(); P.c.moveTo(P.X(xg),P.Y(0)); P.c.lineTo(P.X(xg),P.Y(-0.52)); P.c.stroke(); P.c.restore();
        P.observer(xg,-0.88,"重心系の観測者","#7a5aa8");
        P.jtextW(xg+0.16,-0.26,"重心（等速直線運動）",{size:10.5,col:"#c0392b"});
      }
      if(o.inner!==false && s.ph===1){
        P.arrowPx(xb,hB*0.55,-42,0,COL.iA,2.8,10);
        P.arrowPx(xb,hB*0.55, 42,0,COL.iB,2.8,10);
        P.mtextW(xb-0.42,hB*0.55-0.32,"f",{col:COL.iA,size:14,align:"center"});
        P.mtextW(xb+0.42,hB*0.55-0.32,"f",{col:COL.iB,size:14,align:"center"});
      }
      if(o.inner!==false){
        P.jtextW(2.36,o.snap?2.92:2.98,o.snap?"内力：弾丸と木材の抵抗力":"内力：弾丸と木材の間の抵抗力（作用・反作用）",{size:10.5,col:COL.inner});
        P.jtextW(2.36,o.snap?2.58:2.70,o.snap?"外力：重力と垂直抗力のみ":"外力：重力と垂直抗力（つり合う）… 水平方向の外力はない",{size:10.5,col:"#c0392b"});
      }
      if(o.allForces){ mgArrow(P,xW+L*0.30,hB*0.5,M,1.1,"Mg",{off:0,lx:-17,ly:-8}); NArrow(P,xW+L*0.30,0,M*G,1.1,"N",-10); }
    },
    readout(s,t){ return [{k:MV("v")+"（弾丸）",v:fmt(s.vb,2),u:"m/s"},{k:MV("V")+"（木材）",v:fmt(s.vW,2),u:"m/s"},
      {k:"進入した深さ",v:fmt(s.d,2),u:"m",wide:1},
      {k:"運動量 "+MV("p")+" の和",v:fmt(m*s.vb+M*s.vW,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*s.vb*s.vb+.5*M*s.vW*s.vW,2),u:"J",wide:1}];},
    q(s){ const p1=m*s.vb, p2=M*s.vW, K1=.5*m*s.vb*s.vb, K2=.5*M*s.vW*s.vW;
      return {p:{parts:[{label:"弾丸 m",col:COL.A,val:p1,mass:m},{label:"木材 M",col:COL.B,val:p2,mass:M}],total:p1+p2},
              e:{parts:[{label:"弾丸の K",col:COL.A,val:K1},{label:"木材の K",col:COL.B,val:K2},
                        {label:"はじめの値",col:COL.lost,val:E0,dash:[5,4]}],total:K1+K2}};},
    events:[
      {t0:t1,t1:t1+tPen,col:COL.inner,bub:"内力だけ！（水平方向）",
       text:"弾丸と木材の間の抵抗力は<b>内力</b>（作用・反作用）。床はなめらかで水平方向の外力はないので、<b>運動量の総和は保存される</b>。$mv=(m+M)v'$ より、一体となったあとの速さは $v'=\\dfrac{m}{m+M}v$ である。",
       at:(s)=>[s.xW-DX+L/2, hB+1.02]},
      {t0:t1+tPen,t1:tEnd,bubT1:t1+tPen+0.5,col:COL.U,bub:"エネルギーは失われた",
       text:"抵抗力は<b>非保存力</b>。弾丸が木材に対してすべるあいだ、力×すべった距離だけ力学的エネルギーが熱に変わる。<b>運動量は保存されるのにエネルギーは保存されない</b>——完全非弾性衝突とまったく同じ構造である。",
       at:(s)=>[s.xW-DX+L/2, hB+1.02]}
    ]
  };
}


/* =======================================================================
   問11（この問題のみ 1 物体）: 高さ h から落として、反発係数 e の床ではね返る小球
   ======================================================================= */
function SC15(){
  const m=1, h=2.00, e=0.70, r=0.17, X=4.55, yRef=0;
  const v1=Math.sqrt(2*G*h), v2=e*v1, hUp=e*e*h;
  const t1=Math.sqrt(2*h/G), DT=0.07, t2=v2/G, tEnd=t1+DT+t2;
  const E0=m*G*h, E1=m*G*hUp;
  const st=(t)=>{
    if(t<t1) return {ph:0, y:r+h-0.5*G*t*t, v:-G*t, u:0};
    if(t<t1+DT){ const u=(t-t1)/DT;
      return {ph:1, y:r, v:-v1+(v1+v2)*u, u}; }
    const tau=t-t1-DT;
    return {ph:2, y:r+v2*tau-0.5*G*tau*tau, v:v2-G*tau, u:0};
  };
  return {
    id:"q15", allF:true, world:{x0:2.85,x1:6.35,y0:-1.15,y1:3.05}, minPxPerM:74, maxH:352, tEnd,
    figWorld:{x0:3.05,x1:6.15,y0:-0.35,y1:2.70}, figH:215,
    comp:"y", totalOffset:false, one:true, figT:0.004,
    assume:'数値は $m=1.0$ kg、$h=2.0$ m、$e=0.70$ として計算。空気の抵抗はない。衝突直前の速さは $v_1=6.3$ m/s、直後は $v_2=ev_1=4.4$ m/s、はね上がる高さは $e^{2}h=0.98$ m。',
    slowmo:{label:'床との衝突の瞬間', t0:t1-0.06, t1:t1+DT+0.10, k:0.07},
    snapTitle:"■ (a)・衝突の直後・(b)",
    snaps:[{label:"(a) 1 回目の衝突の直前（速さ v₁）",t:t1-0.004},
           {label:"1 回目の衝突の直後（速さ v₂）",t:t1+DT+0.004},
           {label:"(b) 最高点に達したとき",t:tEnd}],
    st,
    preBubbles(s){ return [{x:X+0.90,y:r+h+0.28,text:"静かに放す",col:COL.A}]; },
    draw(P,s,t,o){
      const c=P.c;
      P.ground(0,2.88,6.32);
      if(!o.figure && !o.snap) P.jtextW(2.92,2.88,"空気の抵抗はない",{size:11,col:"#aab3bd",cap:1});
      /* 高さ h（落とす高さ）と e^2 h（はね返って上がる高さ）の矢印 */
      c.save(); c.strokeStyle="#c9d6e4"; c.setLineDash([4,4]); c.lineWidth=1.1;
      c.beginPath(); c.moveTo(P.X(X),P.Y(0)); c.lineTo(P.X(X),P.Y(r+h)); c.stroke();
      c.beginPath(); c.moveTo(P.X(3.35),P.Y(r+h)); c.lineTo(P.X(X+0.12),P.Y(r+h)); c.stroke();
      c.restore();
      if(!o.figure){ c.save(); c.strokeStyle="#9ad7b6"; c.setLineDash([4,4]); c.lineWidth=1.2;
        c.beginPath(); c.moveTo(P.X(X-0.12),P.Y(r+hUp)); c.lineTo(P.X(5.85),P.Y(r+hUp)); c.stroke(); c.restore(); }
      P._skipTick=true;
      P.arrowPx(3.35,0,0,-P.L(r+h)/P.k,"#31465e",1.8,9);
      P.arrowPx(3.35,r+h,0, P.L(r+h)/P.k,"#31465e",1.8,9);
      if(!o.figure){
        P.arrowPx(5.85,0,0,-P.L(r+hUp)/P.k,"#1c8f4a",1.8,9);
        P.arrowPx(5.85,r+hUp,0, P.L(r+hUp)/P.k,"#1c8f4a",1.8,9);
      }
      P._skipTick=false;
      P.mtextW(3.16,(r+h)/2,"h",{size:16,col:"#31465e",align:"center"});
      if(!o.figure) P.mtextW(6.12,(r+hUp)/2,"e^{2}h",{size:15,col:"#1c8f4a",align:"center"});
      if(o.figure){ P.ball(X,r,r,"#fff",COL.ink,2.2);
        P.vec(X+0.52,r+0.88,0,40,COL.A,"v_1",{off:0,lx:16,ly:-2,lw:2.2,noTick:true}); }
      P.ball(X,s.y,r,"#fff",COL.ink,2.2);
      if(o.labels) P.mtextW(X-0.44,s.y+0.40,"m",{size:15,align:"center",col:COL.A});
      let vlab="v";
      if(s.ph===0 && (t1-t)<0.10) vlab="v_1";
      else if(s.ph===2 && (t-t1-DT)<0.10) vlab="v_2";
      vArrowV(P,X+(o.snap?0.24:0.46),s.y,s.v,13,vlab,COL.A);
      if(o.inner!==false){
        if(s.ph===1){
          const NF=m*(v1+v2)/DT;
          P.vec(X,0,0,-NF*0.28,"#c0392b","N",{off:11,lw:3.0,head:11,noTick:true});
          if(!o.snap){ P.jtextW(X-0.14,0.72,"床からの",{size:10,col:"#c0392b",align:"right"}); P.jtextW(X-0.14,0.52,"垂直抗力（撃力）",{size:10,col:"#c0392b",align:"right"}); }
          else P.jtextW(X-0.05,1.62,"垂直抗力（撃力）",{size:10,col:"#c0392b",align:"center"});
        }
        P.jtextW(2.92,-0.52,o.snap?"内力：なし（小球 1 個）":"内力：なし（小球 1 個だけを考えている）",{size:10.5,col:COL.inner});
        P.jtextW(2.92,-0.88,"外力：重力と床からの垂直抗力",{size:10.5,col:"#c0392b"});
      }
      if(o.allForces && s.ph!==1) mgArrow(P,X+3/P.s,s.y,m,2.6,"mg",(s.y<r+0.55)?{off:0,lx:-24,ly:-4}:null);
    },
    readout(s,t){ const K=.5*m*s.v*s.v, U=m*G*(s.y-r);
      return [{k:"速度 "+MV("v","y"),v:fmt(s.v,2),u:"m/s",wide:1},
        {k:"運動量 "+MV("p","y"),v:fmt(m*s.v,2),u:"kg·m/s",wide:1},
        {k:"力学的 "+MV("E"),v:fmt(K+U+(s.ph===1?Math.max(0,(E0+(E1-E0)*s.u)-K-U):0),2),u:"J",wide:1}];},
    q(s){ const K=.5*m*s.v*s.v, U=m*G*(s.y-r);
      const D=(s.ph===1)?Math.max(0,(E0+(E1-E0)*s.u)-K-U):0;
      return {p:{parts:[{label:"小球の p_y",col:COL.A,val:m*s.v,mass:m}],total:m*s.v},
              e:{parts:[{label:"運動エネルギー K",col:COL.A,val:K},
                        {label:"重力による位置エネルギー",col:COL.U,val:U},
                        {label:"変形のエネルギー",col:COL.lost,val:D},
                        {label:"はじめの値",col:COL.grey,val:E0,dash:[5,4]}],total:K+U+D}};},
    events:[
      {t0:0.02,t1:t1,col:COL.mg,bub:"落ちているあいだ",
       text:"落ちているあいだ、はたらくのは<b>重力（外力）</b>だけ。鉛直方向の運動量は下向きにどんどん大きくなる。いっぽう重力は<b>保存力</b>なので、力学的エネルギーは一定のままである。",
       at:(s)=>[X, r+h+0.42]},
      {t0:t1,t1:t1+DT+0.30,col:COL.B,bub:"床から大きな力積！",
       text:"衝突の瞬間、床は小球に<b>非常に大きな垂直抗力（外力）</b>をおよぼす。この力積で運動量は下向きから上向きへ<b>向きが変わる</b>。さらに $e\\lt 1$ なので、この衝突で力学的エネルギーの一部が失われる。",
       at:(s)=>[X, r+h+0.42]},
      {t0:t1+DT+0.30,t1:tEnd,bubT1:tEnd,col:COL.U,bub:"高さは e²h までしか上がらない",
       text:"はね返った直後の速さは $v_2=ev_1$ なので、上がる高さは $e^{2}h$。$e=0.7$ なら $0.49h$ までしか上がらない。<b>運動量も力学的エネルギーも保存されていない</b>ことが、グラフからも読み取れる。",
       at:(s)=>[X, r+h+0.42]}
    ]
  };
}
const SC18=()=>SC10(true);      /* 問 17 */
