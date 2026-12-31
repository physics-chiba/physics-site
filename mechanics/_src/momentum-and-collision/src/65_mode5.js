/* ===== 65_mode5.js ===== */
/* =========================================================================
   モード 5 : 2 物体のいろいろな衝突（姉妹ページ conservation-quiz-basic.html の問3・4・5・7 のシーンをそのまま流用）
   ========================================================================= */
/* =======================================================================
   問3 : 板の上をすべる小物体（動摩擦）
   ======================================================================= */
function SC3(kk){
  kk=kk||{}; const km=kk.kmA||1, kM=kk.kmB||1, kv=kk.kv||1;
  const m=1*km,M=3*kM,mu=0.3,v0=3*kv;
  const am=-mu*G, aM=mu*m*G/M, t1=v0/(mu*G+mu*m*G/M), vf=m*v0/(m+M);
  const bw=3.2*kv*kv,bh=0.30, mw=0.55*Math.sqrt(km),mh=0.45*Math.sqrt(km), X0=0.55,x0=1.10, tEnd=t1+0.29;
  /* 図の横幅は、他のモードと同じくらいの「横長」になるようにとる（縦長になって余白が出ないように：第 23 回） */
  const WX0=-1.05, WX1=Math.max(6.10,0.55+bw+1.2), YT=-0.80;
  const N1=m*G, fr=mu*N1, E0=0.5*m*v0*v0;
  const VS3=vScale(v0);
  /* 物体ごとの速さの吹き出し（小物体は赤、板は青） */
  const BUBS3=(s)=>[{x:s.xm, y:bh+mh+1.05, col:COL.A, text:spdText(s.vm)},
                    {x:s.XM+bw*0.80, y:bh+mh+1.05, col:COL.B, text:spdText(s.vM)}];
  return {
    id:"q3", world:{x0:WX0,x1:WX1,y0:YT-PANEL_H-0.34,y1:2.6}, minPxPerM:44, maxH:630, tEnd,
    fx(s,t){ return (t<t1 && t>0)? [-fr, fr] : [0,0]; }, fwin:[0,t1],
    massAB:[m,M], vAB:(s)=>[s.vm,s.vM],
    slowmo:{label:'動き出しの瞬間', t0:0, t1:0.30, k:0.10},
    assume:'右向きを正の向きとする。動摩擦係数 $\\mu=0.30$（板と床の間は摩擦なし）。やがて小物体は板に対して静止する。',
    panelAt:{x0:WX0+0.15,x1:WX1-0.15,yTop:YT}, chainLab:["m@v","M@V"],
    snapWorld:{x0:-2.70,x1:2.70,y0:-0.85,y1:1.95}, snapH:165,
    snaps:[{label:"運動開始の瞬間",t:0,dx:(x0+X0+bw/2)/2},                                  // 小物体と板の真ん中を中心に（矢印が切れないように）
           {label:"途中（摩擦力がはたらく）",t:t1*0.5,onlyInner:true,dx:X0+0.5*aM*(t1*0.5)**2+bw/2},
           {label:"板に対して小物体が静止",t:t1,dx:X0+0.5*aM*t1*t1+bw/2}],
    st(t){ let xm,XM,vm,vM;
      if(t<t1){ xm=x0+v0*t+0.5*am*t*t; vm=v0+am*t; XM=X0+0.5*aM*t*t; vM=aM*t; }
      else{ const d=t-t1; xm=x0+v0*t1+0.5*am*t1*t1+vf*d; vm=vf; XM=X0+0.5*aM*t1*t1+vf*d; vM=vf; }
      return {xm,XM,vm,vM,slip:t<t1};
    },
    follow(s){ return s.XM+bw/2; },
    pAt(s,t){ return [{x:s.xm,y:bh+mh+0.54,p:m*s.vm,lab:(t<0.05?"m@v_0":"m@v"),col:COL.A},{x:s.XM+bw*0.80,y:bh+0.50,p:M*s.vM,lab:"M@V",col:COL.B}]; },
    draw(P,s,t,o){
      P.ground(0,WX0,WX1);
      if(!o.snap){ P.jtextW(WX0+0.10,2.45,"板と床の間の摩擦は無視（なめらか）",{size:11,col:"#aab3bd",cap:1});
        P.vec(WX0+0.15,2.05,32,0,"#c3ccd6","x",{off:9,lw:1.2,size:12,noTick:true}); }
      P.rectW(s.XM,0,bw,bh,"#fff",COL.ink,2.2,2);
      P.rectW(s.xm-mw/2,bh,mw,mh,"#fff",COL.ink,2.2,2);
      /* デコピンで小物体を弾いて、すべり出させる（circular-motion.html 3-1 と同じ。第 34 回・千葉さんの指示）。
         手は、はじめの小物体の左はしのうしろ。▶ スタート前は指を曲げて待ち、はじいたらすっと消える */
      if(!o.snap && !o.figure) flickStart(P, (o.started? t : 0), P.X(x0-mw/2)-38, P.Y(bh+mh*0.45), 0, 30);
      if(o.labels){ P.mtextW(s.xm,bh+mh+0.92,"A:m",{size:15,align:"center",col:COL.A});
        P.mtextW(s.XM+bw*0.30,bh/2,"B:M",{size:15,align:"center",col:COL.B}); }
      if(!o.onlyInner){ const gp=(o.snap? mh*0.5 : 0);
        const vs=(o.snap? VS3/(P.k||1)*1.35 : VS3);       // 3 コマ図では縮小されるぶん、速度の矢印を大きめに（3 コマとも同じ縮尺：第 20 回）
        vArrow(P,s.xm,bh+mh+0.18+gp,s.vm,vs,t<0.05?"v_0":"v",COL.A);
        vArrow(P,s.XM+bw*0.80,bh+0.12+gp,s.vM,vs,"V",COL.B); }
      if(s.slip && t>0.0001 && o.inner!==false){   // すべっている間だけ動摩擦力（内力）がはたらく
        P.vec(s.xm,bh+0.05,-fr*13,0,COL.iA,"f",{off:11,lw:2.8,head:9});
        P.vec(s.xm,bh-0.05, fr*13,0,COL.iB,"f",{off:11,lw:2.8,head:9});
        P.c.save(); P.c.beginPath(); P.c.arc(P.X(s.xm),P.Y(bh),4,0,7); P.c.fillStyle=COL.inner; P.c.fill(); P.c.restore();
        /* ラベルは「おたがいに摩擦力をおよぼし合っている所」のすぐ左上に置く（第 23 回） */
        const LT="動摩擦力（内力）";
        if(o.snap) P.jtextW(s.xm,-0.50,LT,{size:10.5,col:COL.inner,align:"center"});   // コマ図では図の下に（横がせまいので）
        else{ const LW=P.jwidth(LT,{size:10.5})/P.s;
          P.jtextW(Math.max(WX0+0.06,s.xm-0.34-LW),bh+0.34,LT,{size:10.5,col:COL.inner,align:"left"}); }
      }
      if(o.allForces){
        mgArrow(P,s.xm+3/P.s,bh+mh/2,m,3.4,"mg"); NArrow(P,s.xm,bh,N1,3.4,"N",-8);
        mgArrow(P,s.XM+bw*0.16,bh/2,M,3.4,"Mg");
        NArrow(P,s.XM+bw*0.16,0,(m+M)*G,3.4,"N'",-9);
      }
    },
    readout(s,t){ return [{k:MV("v")+"（小物体）",v:fmt(s.vm,2),u:"m/s",wide:1},{k:MV("V")+"（板）",v:fmt(s.vM,2),u:"m/s",wide:1},
      {k:"運動量 "+MV("p")+" の和",v:fmt(m*s.vm+M*s.vM,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*s.vm*s.vm+.5*M*s.vM*s.vM,2),u:"J",wide:1}];},
    q(s){ const pm=m*s.vm,pM=M*s.vM,Km=.5*m*s.vm*s.vm,KM=.5*M*s.vM*s.vM;
      return {p:{parts:[{label:"小物体 $m$",col:COL.A,val:pm,mass:m},{label:"板 $M$",col:COL.B,val:pM,mass:M}],total:pm+pM},
              e:{parts:[{label:"m の $K$",col:COL.A,val:Km},{label:"M の $K$",col:COL.B,val:KM},
                        {label:"はじめの値",col:COL.lost,val:E0,dash:[5,4]}],total:Km+KM}};},
    events:[
      {t0:0.04,t1:t1,col:COL.inner,bub:"内力！\n（お互いにはたらく力）",bubs:BUBS3,
       text:"小物体と板がおよぼし合う動摩擦力は<b>内力</b>。だから運動量の総和は変わらない。しかし動摩擦力は<b>非保存力</b>なので、力学的エネルギーは減っていく。",
       below:true, at:(s)=>[s.xm, -0.06]},
      {t0:t1,t1:tEnd,col:COL.sys,side:true,bubs:BUBS3,bub:"板に対して\n小物体が静止",
       text:"相対速度が 0 ＝ 2 物体の速度が同じになった。以後は一体となって等速で動く。失われた力学的エネルギーは $\\mu m g\\,\\ell$（$\\ell$ は板の上をすべった相対距離）で、すべて<b>熱エネルギー（摩擦熱）</b>になった。",
       at:(s)=>[s.xm, bh+mh+0.95]}
    ]
  };
}

/* =======================================================================
   問4 : ばねのついた物体 A が B に追いつく
   ======================================================================= */
function SC4(kk){
  kk=kk||{}; const kA=kk.kmA||1, kB=kk.kmB||1, sA=(kk.kvA===undefined?2:kk.kvA); let sB=(kk.kvB===undefined?1:kk.kvB); if(sB>=sA) sB=sA-1;
  const mA=1*kA,mB=1*kB,vA0=1*sA,vB0=1*sB,k=50,w=0.62,h=0.5,L0=0.8, m=mA;
  const dCon=w+L0, xA0=2.4, xB0=xA0+dCon+(vA0-vB0)*0.75;
  const t1=(xB0-xA0-dCon)/(vA0-vB0);
  const mu=mA*mB/(mA+mB), om=Math.sqrt(k/mu), amp=(vA0-vB0)/om, tHalf=Math.PI/om, tQ=tHalf/2;
  const Vc=(mA*vA0+mB*vB0)/(mA+mB), Xc1=(mA*(xA0+vA0*t1)+mB*(xB0+vB0*t1))/(mA+mB);
  const vA1=(mA*vA0+mB*vB0-mB*(vA0-vB0))/(mA+mB), vB1=(mA*vA0+mB*vB0+mA*(vA0-vB0))/(mA+mB);   // 弾性衝突と同じ結果
  const tEnd=t1+tHalf+0.33/Math.max(1,vB1/2);
  const VS4=vScale(Math.max(vA0,vB1));
  const BUBS4=(s)=>[{x:s.xA, y:Math.max(h*Math.sqrt(kA),h*Math.sqrt(kB))+1.15, col:COL.A, text:spdText(s.vA)},
                    {x:s.xB, y:Math.max(h*Math.sqrt(kA),h*Math.sqrt(kB))+1.15, col:COL.B, text:spdText(s.vB)}];
  const wA=w*Math.sqrt(kA), wB=w*Math.sqrt(kB), hA=h*Math.sqrt(kA), hB=h*Math.sqrt(kB);
  return {
    id:"q4", world:{x0:1.05,x1:8.35,y0:-1.05-PANEL_H-0.34,y1:2.5}, minPxPerM:50, maxH:630, tEnd, springE:true,
    fx(s,t){ const F=(s.contact? k*s.u : 0); return [-F, F]; }, fwin:[t1,t1+tHalf],
    massAB:[mA,mB], vAB:(s)=>[s.vA,s.vB],
    assume:'右向きを正の向きとする。ばね定数 $k=50$ N/m。ばねが縮んで相対速度が 0 になったあと、ばねがもどって 2 物体は離れる。',
    panelAt:{x0:1.20,x1:8.20,yTop:-1.05}, chainLab:["m_A@v_A","m_B@v_B"], vals:{vA1,vB1,Vc,vA0,vB0},
    slowmo:{label:'ばねが縮む瞬間', t0:Math.max(0,t1-0.05), t1:t1+tHalf+0.12, k:0.10},
    snapWorld:{x0:-1.80,x1:1.80,y0:-0.95,y1:1.75}, snapH:180,
    snaps:[
      {label:"衝突前（ばねが触れる前）",t:0.35,dx:(xA0+vA0*0.35+xB0+vB0*0.35)/2},
      {label:"途中（ばねが縮む）",t:t1+tQ*0.5,onlyInner:true,dx:Xc1+Vc*(tQ*0.5)},
      {label:"相対速度が 0",t:t1+tQ,dx:Xc1+Vc*tQ}],
    st(t){ let xA,xB,vA,vB,u=0,d;
      if(t<t1){ xA=xA0+vA0*t; xB=xB0+vB0*t; vA=vA0; vB=vB0; d=xB-xA; }
      else{ const Xc=Xc1+Vc*(t-t1), fA=mB/(mA+mB), fB=mA/(mA+mB);       // 重心からの距離は質量の逆比
        if(t<t1+tHalf){ const tau=t-t1; u=amp*Math.sin(om*tau); d=dCon-u;
          const du=amp*om*Math.cos(om*tau); vA=Vc+du*fA; vB=Vc-du*fB; }
        else{ d=dCon+(vB1-vA1)*(t-t1-tHalf); vA=vA1; vB=vB1; }
        xA=Xc-d*fA; xB=Xc+d*fB;
      }
      return {xA,xB,vA,vB,u,d,contact:(t>=t1&&t<t1+tHalf)};
    },
    follow(s){ return (s.xA+s.xB)/2; },
    draw(P,s,t,o){
      P.ground(0,1.05,8.35);
      P.jtextW(1.20,2.35,"なめらかで水平な床",{size:11,col:"#aab3bd",cap:1});
      const sx=s.xA+w/2, ex=s.xB-w/2, sEnd=(s.contact?ex:sx+L0);
      P.spring(sx,h*0.55,sEnd,h*0.55,7,6,"#0f7a5a",2);
      P.rectW(s.xA+w/2-wA,0,wA,hA,"#fff",COL.ink,2.2,2);           // 大きさは面積が質量に比例。ばね側の面は固定
      P.rectW(s.xB-w/2,0,wB,hB,"#fff",COL.ink,2.2,2);
      if(!o.started) P.jtextW(sEnd+0.10,h*0.55,"ばね",{size:11.5,col:"#0f7a5a",bold:true});
      const lA=(kA===1?"m":kA+"m"), lB=(kB===1?"m":kB+"m");
      if(o.labels){ P.mtextW(s.xA,Math.max(hA,hB)+0.95,"A:"+lA,{size:15,align:"center",col:COL.A});
        P.mtextW(s.xB,Math.max(hA,hB)+0.95,"B:"+lB,{size:15,align:"center",col:COL.B}); }
      const ph4=(t<t1)?0:((t<t1+tHalf)?1:2), hh=Math.max(hA,hB);
      this._pAt=[{x:s.xA,y:hh+0.56,p:mA*s.vA,lab:(ph4===0?"m_A@v_A":(ph4===1?"m_A@v_1":"m_A@v_A'")),col:COL.A},{x:s.xB,y:hh+0.56,p:mB*s.vB,lab:(ph4===0?"m_B@v_B":(ph4===1?"m_B@v_2":"m_B@v_B'")),col:COL.B}];
      if(!o.onlyInner){ const gp=(o.snap? hh*0.5 : 0);
        vArrow(P,s.xA,hh+0.20+gp,s.vA,VS4,(ph4===0?"v_A":(ph4===1?"v_1":"v_A'")),COL.A,0,!!o.snap);   // コマ図ではラベルを矢印の上（F と重ねない）
        vArrow(P,s.xB,hh+0.20+gp,s.vB,VS4,(ph4===0?"v_B":(ph4===1?"v_2":"v_B'")),COL.B,0,!!o.snap); }
      if(s.contact && o.inner!==false){ const F=k*s.u, L=Math.max(30,Math.min(64,F*4.5));
        P.vec(sx,h*0.55,-L,0,COL.iA,"F",{off:11,lw:2.8,head:9});
        P.vec(ex,h*0.55, L,0,COL.iB,"F",{off:11,lw:2.8,head:9});
        P.jtextW((sx+ex)/2,-0.55,"ばねの弾性力（内力）",{size:10.5,col:COL.inner,align:"center"});
      }
      if(o.allForces){
        mgArrow(P,s.xA+3/P.s,hA/2,mA,3.0,"m_Ag"); NArrow(P,s.xA,0,mA*G,3.0,"N",-8);
        mgArrow(P,s.xB+3/P.s,hB/2,mB,3.0,"m_Bg"); NArrow(P,s.xB,0,mB*G,3.0,"N",-8);
      }
    },
    readout(s,t){ return [{k:MV("v","A"),v:fmt(s.vA,2),u:"m/s"},{k:MV("v","B"),v:fmt(s.vB,2),u:"m/s"},
      {k:"ばねの縮み",v:fmt(s.u,3),u:"m",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*mA*s.vA*s.vA+.5*mB*s.vB*s.vB+.5*k*s.u*s.u,2),u:"J",wide:1}];},
    q(s){ const pA=mA*s.vA,pB=mB*s.vB,KA=.5*mA*s.vA*s.vA,KB=.5*mB*s.vB*s.vB,U=.5*k*s.u*s.u;
      return {p:{parts:[{label:"A",col:COL.A,val:pA,mass:mA},{label:"B",col:COL.B,val:pB,mass:mB}],total:pA+pB},
              e:{parts:[{label:"A の $K$",col:COL.A,val:KA},{label:"B の $K$",col:COL.B,val:KB},
                        {label:"ばねの弾性エネルギー",col:COL.U,val:U}],total:KA+KB+U}};},
    events:[
      {t0:0.02,t1:t1,col:COL.v,bub:null,bubs:BUBS4,
       text:"ばねが触れるまで、A（速さ $"+fmt(vA0,1)+"$ m/s）と B（速さ $"+fmt(vB0,1)+"$ m/s）はそれぞれ<b>等速</b>で動く。A のほうが速いので、やがて追いつく。"},
      {t0:t1,t1:t1+tQ,col:COL.inner,bub:"内力！\n（ばねの弾性力）",bubs:BUBS4,
       text:"ばねが $B$ を押し、その反作用で $A$ が押される。これは<b>内力</b>で、しかも弾性力は<b>保存力</b>である。",
       at:(s)=>[(s.xA+s.xB)/2,h+0.95]},
      {t0:t1+tQ,t1:t1+tHalf,col:COL.sys,side:true,bubs:BUBS4,bub:"相対速度 0",
       text:"ばねが最も縮んだ瞬間。2 物体の速度は等しく $"+fmt(Vc,2)+"$ m/s（衝突前は A が $"+fmt(vA0,1)+"$、B が $"+fmt(vB0,1)+"$ m/s）。減った運動エネルギーは<b>ばねの弾性エネルギー</b>として蓄えられているだけで、失われてはいない。",
       at:(s)=>[(s.xA+s.xB)/2,h+0.95]},
      {t0:t1+tHalf,t1:tEnd,col:COL.sys,side:true,bubs:BUBS4,bub:"分離！",
       text:"ばねが自然長に戻って 2 物体は離れる。衝突前 A "+fmt(vA0,1)+"・B "+fmt(vB0,1)+" m/s → 分離後 A "+fmt(vA1,2)+"・B "+fmt(vB1,2)+" m/s"+(mA===mB?"（速さが入れかわった）":"")+"。力学的エネルギーの総和ははじめと同じ。結果として<b>弾性衝突と同じ</b>ことが起きた。",
       at:(s)=>[(s.xA+s.xB)/2,h+0.95]}
    ]
  };
}

/* =======================================================================
   問5 : ばねを内蔵した物体 A から物体 B を打ち出す
   ======================================================================= */
function SC5(kk){
  kk=kk||{}; const M=3*(kk.kmA||1),m=1*(kk.kmB||1),vB=3*(kk.kv||1),vA=-m*vB/M,tRel=0,tExp=0.15;   // A＝M（打ち出す側・コの字）、B＝m（打ち出される小球）
  const amp0=()=>(vB-vA)/(Math.PI/(2*tExp));
  const om=Math.PI/(2*tExp), amp=(vB-vA)/om, dNat=0.40+amp0(), Xc=3.6, tEnd=0.63;
  const kSp=(om*om)*(M*m/(M+m)), U0=0.5*kSp*amp*amp;
  const wA=1.40,hA=1.35,r=0.30*Math.sqrt(kk.kmA||1),nd=1.05,ny0=0.40,ny1=1.02,yB=(ny0+ny1)/2;
  const VS5=vScale(Math.max(vB,-vA));
  const BUBS5=(s)=>[{x:s.xA, y:hA+1.25, col:COL.A, text:spdText(s.va)},
                    {x:s.xB, y:hA+1.25, col:COL.B, text:spdText(s.vb)}];
  return {
    id:"q5", world:{x0:0.55,x1:8.34,y0:-1.05-PANEL_H-0.34,y1:3.0}, minPxPerM:45, maxH:630, tEnd, springE:true,
    fx(s,t){ const F=(s.push? kSp*s.u : 0); return [F, -F]; }, fwin:[tRel,tRel+tExp],
    massAB:[M,m], vAB:(s)=>[s.va,s.vb],
    assume:'右向きを正の向きとする。ばねに蓄えられていたエネルギーは '+fmt(U0,1)+' J。',
    panelAt:{x0:0.70,x1:8.19,yTop:-1.05}, chainLab:["M@V","m@v"], vals:{U0,M,m,vA,vB},
    slowmo:{label:'打ち出しの瞬間', t0:Math.max(0,tRel-0.05), t1:tRel+tExp+0.12, k:0.10},
    snapWorld:{x0:-2.45,x1:2.45,y0:-0.95,y1:2.80}, snapH:185,
    snaps:[{label:"打ち出す前",t:0,dx:Xc},{label:"途中（ばねが伸びる）",t:tRel+tExp*0.5,onlyInner:true,dx:Xc},{label:"打ち出した直後",t:0.45,dx:Xc}],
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
      P.ground(0,0.55,8.34);
      P.jtextW(0.70,2.82,"なめらかで水平な床",{size:11,col:"#aab3bd",cap:1});
      const xL=s.xA-wA/2, xR=s.xA+wA/2, xn=xR-nd;      // コの字（右側にくぼみ）
      P.poly([[xL,0],[xR,0],[xR,ny0],[xn,ny0],[xn,ny1],[xR,ny1],[xR,hA],[xL,hA]],"#f2f2f2",COL.ink,2.2);
      if(!s.fly) P.spring(xn+0.02,yB,s.xB-r,yB,4,4.0,"#0f7a5a",1.8);
      if(!s.fly && !o.started) P.jtextW((xn+0.02+s.xB-r)/2,ny0-0.22,"ばね",{size:11.5,col:"#0f7a5a",align:"center",bold:true});
      P.ball(s.xB,yB,r,"#fff",COL.ink,2.2);
      if(o.labels){ P.mtextW(s.xA-0.55,hA+1.05,"A:M",{size:15,align:"center",col:COL.A});
        P.mtextW(s.xB+0.85,yB+0.75,"B:m",{size:15,align:"center",col:COL.B}); }
      this._pAt=[{x:s.xA,y:hA+0.66,p:M*s.va,lab:"M@V",col:COL.A},{x:s.xB,y:hA+0.66,p:m*s.vb,lab:"m@v",col:COL.B}];
      if(!o.onlyInner){ const gp=(o.snap? 0.30 : 0);
        vArrow(P,s.xA,hA+0.30+gp,s.va,VS5,"V",COL.A);
        vArrow(P,s.xB,hA+0.30+gp,s.vb,VS5,"v",COL.B); }
      if(s.push && o.inner!==false){ const F=kSp*s.u, L=Math.max(30,Math.min(60,F*1.1));
        P.vec(xn+0.02,yB,-L,0,COL.iB,"F",{off:11,lw:2.8,head:9});
        P.vec(s.xB-r,yB, L,0,COL.iA,"F",{off:11,lw:2.8,head:9});
        P.jtextW(s.xA+0.4,-0.55,"ばねの弾性力（内力）",{size:10.5,col:COL.inner,align:"center"});
      }
      if(o.allForces){
        mgArrow(P,s.xA-0.50,hA/2,M,2.2,"Mg"); NArrow(P,s.xA-0.50,0,M*G,2.2,"N",-8);
        mgArrow(P,s.xB+3/P.s,yB,m,2.2,"mg");
      }
    },
    readout(s,t){ return [{k:MV("V")+"（A）",v:fmt(s.va,2),u:"m/s",wide:1},{k:MV("v")+"（B）",v:fmt(s.vb,2),u:"m/s",wide:1},
      {k:"運動量 "+MV("p")+" の和",v:fmt(M*s.va+m*s.vb,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*M*s.va*s.va+.5*m*s.vb*s.vb+.5*kSp*s.u*s.u,2),u:"J",wide:1}];},
    q(s){ const pA=M*s.va,pB=m*s.vb,KA=.5*M*s.va*s.va,KB=.5*m*s.vb*s.vb,U=.5*kSp*s.u*s.u;
      return {p:{parts:[{label:"A（$M$）",col:COL.A,val:pA,mass:M},{label:"B（$m$）",col:COL.B,val:pB,mass:m}],total:pA+pB},
              e:{parts:[{label:"A の $K$",col:COL.A,val:KA},{label:"B の $K$",col:COL.B,val:KB},
                        {label:"ばねの弾性エネルギー",col:COL.U,val:U}],total:KA+KB+U}};},
    events:[
      {t0:tRel,t1:tRel+tExp,col:COL.inner,bub:"内力！\n（ばねの弾性力）",bubs:BUBS5,
       text:"ばねが 2 物体を押し合う。これは<b>内力</b>なので、運動量の和は $0$ のまま変わらない。",
       at:(s)=>[(s.xA+s.xB)/2,hA+1.05]},
      {t0:tRel+tExp,t1:tEnd,col:COL.sys,side:true,bubs:BUBS5,bub:"分離",
       text:"$MV+mv=0$ より 2 物体は左右に分かれる。運動エネルギーの和は増えたが、その分だけ<b>ばねの弾性エネルギーが減った</b>ので、力学的エネルギーの総和は変わらない。",
       at:(s)=>[(s.xA+s.xB)/2,hA+1.05]}
    ]
  };
}
/* =======================================================================
   問7 : 自由に動ける三角台の上を小物体がすべり降りる
   ======================================================================= */
function SC7(kk){
  kk=kk||{}; const m=1*(kk.kmA||1),M=3*(kk.kmB||1),th=Math.PI/6,h=1.4,S=h/Math.sin(th);
  const aRel=G*Math.sin(th)*(M+m)/(M+m*Math.sin(th)*Math.sin(th));
  const Aw=-m*aRel*Math.cos(th)/(M+m);
  const bs=0.34, Send=S-bs;
  const t1=Math.sqrt(2*Send/aRel), Xw0=2.60, base=h/Math.tan(th);
  const Nf=m*G*M*Math.cos(th)/(M+m*Math.sin(th)*Math.sin(th));
  const nx=Math.sin(th), ny=Math.cos(th);
  /* 速さの吹き出し：A は小物体の左上、B は台の左（台の中・力の矢印・運動量の矢印と重ねない：第 33 回） */
  const BUBS7=(s)=>[{x:s.bx-0.72, y:s.by+0.80, col:COL.A, text:spdText(Math.hypot(s.vbx,s.vby))},
                    {x:s.Xw-0.45, y:h*0.62, col:COL.B, text:spdText(s.Vw)}];
  return {
    totalOffset:false, showVG:true, cmFrame:true, id:"q7", posDir:{type:"2d",xl:"x",yl:"y"}, world:{x0:0.75,x1:8.54,y0:-1.80-PANEL_H-0.34,y1:2.80}, minPxPerM:42, maxH:670, tEnd:t1,
    panelAt:{x0:0.90,x1:8.39,yTop:-1.80}, chainLab:["m@v_x","M@V"],
    fx(s,t){ return [nx*Nf, -nx*Nf]; }, fwin:[0,t1],
    massAB:[m,M], vAB:(s)=>[s.vbx,s.Vw],
    slowmo:{label:'すべり出しの瞬間', t0:0, t1:0.28, k:0.10},
    assume:'右向きを正の向きとする。傾角 $\\theta=30^\\circ$（床も斜面もなめらか）。小物体がすべり降りると台は逆向きに動く（はじめは静止しているので初速はない）。',
    snapWorld:{x0:-2.20,x1:2.70,y0:-1.20,y1:2.45}, snapH:190,
    snaps:[{label:"運動開始直後",t:0.02,dx:Xw0+base/2},{label:"途中（すべり降りる）",t:t1*0.55,dx:Xw0+0.5*Aw*(t1*0.55)**2+base/2},
           {label:"地面についたとき",t:t1,dx:Xw0+0.5*Aw*t1*t1+base/2}],
    st(t){ const Xw=Xw0+0.5*Aw*t*t, Vw=Aw*t, s=0.5*aRel*t*t, vs=aRel*t, sp=s+bs/2;
      return {Xw,Vw,bx:Xw+sp*Math.cos(th),by:h-sp*Math.sin(th),
              vbx:Vw+vs*Math.cos(th),vby:-vs*Math.sin(th),s};
    },
    preBubbles(s){ return [{x:s.bx+0.35,y:s.by+0.62,text:"静止 v=0",col:COL.A}]; },
    draw(P,s,t,o){
      P.ground(0,0.75,8.54);
      P.jtextW(0.85,2.66,"床も斜面もなめらか",{size:11,col:"#aab3bd",cap:1});
      P.poly([[s.Xw,0],[s.Xw,h],[s.Xw+base,0]],"#f4f7fa",COL.ink,2.2);
      /* 名前：B:M は台の左（鉛直な面の近く）、A:m は小物体の右（第 33 回・千葉さんの指示。台の左下の「A」は消した） */
      if(o.labels){ P.mtextW(s.Xw+(o.snap? base*0.55 : 0.34),(o.snap? h*0.20 : 0.12),"B:M",{size:15,col:COL.B,align:"center"});
        P.mtextW(s.bx+0.45*Math.cos(th)+0.60*Math.sin(th),s.by-0.45*Math.sin(th)+0.60*Math.cos(th),"A:m",{size:15,align:"center",col:COL.A}); }   // 小物体の右上（速度 v と運動量 mv の矢印のあいだ）
      const c=P.c; c.save(); c.translate(P.X(s.bx),P.Y(s.by)); c.rotate(th);
      c.beginPath(); c.rect(-P.L(bs)/2,-P.L(bs),P.L(bs),P.L(bs));
      c.fillStyle="#fff"; c.fill(); c.strokeStyle=COL.ink; c.lineWidth=2.2; c.stroke(); c.restore();
      const cxB=s.bx+0.30*Math.cos(th)+0.36*Math.sin(th), cyB=s.by-0.30*Math.sin(th)+0.36*Math.cos(th);
      const VS=16, vdx=s.vbx*VS, vdy=-s.vby*VS;
      if(Math.hypot(vdx,vdy)>6) P.vec(cxB,cyB,vdx,vdy,COL.A,"v",{off:12,lw:2.6,head:13,tick:"vel"});
      /* 台の速度と運動量の矢印は、台（三角形）の上に置く（中に描くと斜面や小物体と重なる：第 21 回） */
      vArrow(P,s.Xw+base*0.75,h-0.10,s.Vw,22,"V",COL.B);
      this._pAt=[{x:s.bx+0.30*Math.cos(th)+0.92*Math.sin(th),y:s.by-0.30*Math.sin(th)+0.92*Math.cos(th),px:m*s.vbx,py:m*s.vby,lab:"m@v",col:COL.A},
                 {x:s.Xw+base*0.75,y:h+0.28,p:M*s.Vw,lab:"M@V",col:COL.B}];
      /* ---- 力の表示は、このシム専用のチェックで決める（タブの上の「2物体間の力だけを表示」とは無関係：第 21 回） ----
         既定（すべて OFF）＝ おたがいに及ぼし合う N・N' と、小物体にはたらく mg だけ */
      const q=(o.v||{}), cDec=!!q.fDecomp, cHor=!!q.fHoriz, cAll=!!q.fAll;
      if(o.inner!==false){   // 2物体の間の力＝垂直抗力（作用・反作用）
        const SC=6.0, Nx=nx*Nf*SC, Ny=-ny*Nf*SC;
        if(cDec){ decomp(P,s.bx,s.by, Nx, Ny,"#f9a3d3","N_x","N_y",11.5);
                  decomp(P,s.bx,s.by,-Nx,-Ny,"#f9a3d3","N_x","N_y",11.5); }
        P.vec(s.bx,s.by, Nx, Ny,COL.iA,"N",{off:15,lw:3.0,head:14,lx:-9,ly:-5});
        P.vec(s.bx,s.by,-Nx,-Ny,COL.iB,"N'",{off:13,lw:3.0,head:14});
        c.save(); c.beginPath(); c.arc(P.X(s.bx),P.Y(s.by),5,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
        // 水平成分だけを取り出して比べる（地面の下の余白に）
        if(cHor || (o.snap && o.snapI===0)){
          /* 小物体（N の作用点）の真下について、すべり降りるのといっしょに右へ動く（第 33 回）。
             台の Mg の名前（床の少し下）とぶつからないよう、少し下げた段に置き、説明は矢印の右に 2 行で書く */
          const xc=(o.snap? s.Xw+base*0.52 : s.bx), yy=(o.snap? -0.55 : -0.66);   // 3 コマの図は小さいので、これまでどおり台のまん中
          P.vec(xc,yy, Nx,0,COL.iA,"N_x",{off:12,lw:2.6,head:13,size:13});
          P.vec(xc,yy,-Nx,0,COL.iB,"N_x",{off:12,lw:2.6,head:13,size:13});
          c.save(); c.beginPath(); c.arc(P.X(xc),P.Y(yy),4,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
          if(o.snap){ if(o.labels) P.jtextW(xc,yy-0.26,"水平成分は打ち消し合う",{size:10.5,col:COL.inner,align:"center"}); }
          else { const xt=xc+Math.abs(Nx)/P.s+0.42;
            P.jtextW(xt,yy-0.02,"内力の水平成分は",{size:10.5,col:COL.inner});
            P.jtextW(xt,yy-0.24,"大きさが同じで逆向き → 打ち消し合う",{size:10.5,col:COL.inner}); }
        }
      }
      /* 小物体の重力：ふだんは出す。「水平方向の力だけ」なら消すが、「全ての力を表示」ならやはり出す（第 22 回） */
      if((!cHor || cAll) && !o.snap) mgArrow(P,s.bx-bs*0.5*Math.sin(th)+4/P.s, s.by+bs*0.5*Math.cos(th), m,2.4,"mg");
      if(cAll){
        mgArrow(P,s.Xw+base/3,h/3,M,2.4,"Mg");                      // 台の重力は重心（三角形の重心）から
        NArrow(P,s.Xw+base*0.80,0,M*G+Nf*Math.cos(th),2.4,"N_床",-9);
      }
      /* 重心（水平方向には動かない）と観測者 */
      if(!o.figure && !o.snap){
        const Xc=(m*s.bx+M*(s.Xw+base/3))/(m+M), Yc=(m*s.by+M*h/3)/(m+M);
        c.save(); c.strokeStyle="#e6b0b0"; c.setLineDash([3,3]); c.lineWidth=1;
        c.beginPath(); c.moveTo(P.X(Xc),P.Y(0)); c.lineTo(P.X(Xc),P.Y(-0.22)); c.stroke(); c.restore();
        P.jtextW(Xc+0.14,-0.20,"重心",{size:10,col:"#c0392b"});
        if(o.cm){                                                        // 重心系の観測者（ON のときはオレンジで目立たせ、重心の印も出す）
          c.save(); c.fillStyle="#c0392b"; c.beginPath(); c.arc(P.X(Xc),P.Y(Yc),4,0,7); c.fill(); c.restore();
          c.save(); c.strokeStyle="#e6b0b0"; c.setLineDash([3,3]); c.lineWidth=1; c.beginPath(); c.moveTo(P.X(Xc),P.Y(Yc)); c.lineTo(P.X(Xc),P.Y(0)); c.stroke(); c.restore();
          P.jtextW(Xc+0.12,Yc+0.02,"重心 G",{size:10,col:"#c0392b",bold:true});
          P.observer(Xc,-1.30,"重心系の観測者","#e07b18");
          P.jtextW(0.81,-1.68,"■ 重心系の観測者：x は動かない（運動量の x 成分の和が 0）→ 左右の見え方は地面と同じ。重心は真下に下がる",{size:9.5,col:"#c2700f",bold:true});
        } else P.observer(Xc,-1.30,"重心系の観測者","#7a5aa8");
      }
    },
    readout(s,t){ return [{k:MV("v","x")+"（m）",v:fmt(s.vbx,2),u:"m/s",wide:1},{k:MV("v","y")+"（m）",v:fmt(s.vby,2),u:"m/s",wide:1},
      {k:MV("V")+"（台）",v:fmt(s.Vw,2),u:"m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*(s.vbx**2+s.vby**2)+.5*M*s.Vw*s.Vw+m*G*s.by,2),u:"J",wide:1}];},
    q(s){ const p1=m*s.vbx,p2=M*s.Vw, K1=.5*m*(s.vbx**2+s.vby**2), K2=.5*M*s.Vw*s.Vw, U=m*G*s.by;
      return {p:{parts:[{label:"m の $p_x$",col:COL.A,val:p1,mass:m},{label:"M の $p_x$",col:COL.B,val:p2,mass:M}],
                 total:p1+p2},          /* $y$ 成分は専用の図に分けた（第 21 回） */
              e:{parts:[{label:"m の $K$",col:COL.A,val:K1},{label:"M の $K$",col:COL.B,val:K2},
                        {label:"重力の位置エネルギー",col:COL.U,val:U}],total:K1+K2+U}};},
    events:[
      {t0:0.15,t1:t1*0.72,col:COL.inner,bubs:BUBS7,bub:"内力！\n（お互いにはたらく力）",
       text:"小物体と台がおよぼし合う垂直抗力は<b>内力</b>。斜面に垂直なので<b>水平成分 $N_x=N\\sin\\theta$ と鉛直成分 $N_y=N\\cos\\theta$</b> に分けて考える。水平成分は大きさが同じで逆向きなので打ち消し合い、<b>水平方向の運動量の和は 0 のまま</b>。",
       at:(s)=>[s.bx+1.35, Math.max(s.by+0.45, h+0.95)]},      /* 台の V・MV の矢印より上に出す（第 21 回） */
      {t0:t1*0.72,t1:t1,col:COL.sys,side:true,bubs:BUBS7,bub:"鉛直方向は\n保存しない",
       text:"鉛直方向には<b>重力</b>と<b>床からの垂直抗力</b>という外力があるので、運動量の鉛直成分は保存されない（$y$ 成分の図の「合計」の線）。いっぽう、はたらく力は重力（保存力）と仕事の和が 0 の抗力だけなので、力学的エネルギーは保存される。",
       at:(s)=>[s.bx+0.2,s.by+0.85]}
    ]
  };
}

/* =========================================================================
   流用したシーンを、このページの 4 グラフ・立式のかたちに合わせる
   ext = {syms:{mA,mB,vA,vB,vA1,vB1}, eqExtra(s0,s1,sc)->[{title,lines,note}], note(html), fnote}
   ========================================================================= */
function portScene(sc, ext){
  const N=600, ts=[]; for(let i=0;i<=N;i++) ts.push(sc.tEnd*i/N);
  const q0=sc.q(sc.st(0)), q1=sc.q(sc.st(sc.tEnd));
  /* 内力の力積（数値積分） */
  let JA=0, JB=0; for(let i=0;i<N;i++){ const t=sc.tEnd*(i+0.5)/N, f=sc.fx(sc.st(t),t); JA+=f[0]*sc.tEnd/N; JB+=f[1]*sc.tEnd/N; }
  const [t0,t1]=sc.fwin, FbA=JA/(t1-t0), FbB=JB/(t1-t0);
  const parts=q0.p.parts;
  const origDraw=sc.draw;
  /* 力積の途中までの値（時刻 t までの積分）：パネルの「力積」の矢印がのびていくのに使う */
  const cumA=[0], cumB=[0]; for(let i=0;i<N;i++){ const tt=sc.tEnd*(i+0.5)/N, f=sc.fx(sc.st(tt),tt); cumA.push(cumA[i]+f[0]*sc.tEnd/N); cumB.push(cumB[i]+f[1]*sc.tEnd/N); }
  const Jat=(arr,t)=>arr[Math.max(0,Math.min(N,Math.round(t/sc.tEnd*N)))];
  const mAB=sc.massAB, vv0=sc.vAB(sc.st(0)), vvE=sc.vAB(sc.st(sc.tEnd));
  if(!sc.snapWorld) sc.snapWorld={x0:sc.world.x0, x1:sc.world.x1, y0:-1.25, y1:sc.world.y1};   // 3 コマ図はパネルの分を除いた範囲で大きく描く
  /* sc.pmax：はじめも終わりも運動量が 0 のシム（⑥-2）は、途中の最大値で縮尺を決める（第 34 回） */
  const pmax=sc.pmax || Math.max(1e-6, ...[0,sc.tEnd].map(tt=>{ const v=sc.vAB(sc.st(tt)); return Math.abs(mAB[0]*v[0])+Math.abs(mAB[1]*v[1]); }));
  sc.draw=function(P,s,t,o){ P.hideCap=true; origDraw.call(sc,P,s,t,o);
    /* 運動量ベクトル（速度の上に、物体の色の一本線で。他のタブと同じ） */
    if(!o.figure && !o.snap){ const pts=(sc.pAt? sc.pAt(s,t) : (sc._pAt||[])), psc=Math.min(pScale(pmax), 3.2*P.s/pmax);
      pts.forEach(q=>{ if(q.px!==undefined){ const dx=q.px*psc, dy=-q.py*psc; if(Math.hypot(dx,dy)>4) P.vec(q.x,q.y,dx,dy,q.col,q.lab,{off:12,lw:2.6,head:11,noTick:true}); }
        else { const L=q.p*psc; if(Math.abs(L)>4) P.vec(q.x-ctrOff(P,L),q.y,L,0,q.col,q.lab,{off:8,lalign:(L>=0?"left":"right"),lw:2.6,head:11,noTick:true}); } }); }
    /* 左上：運動量パネル（全体の和／A の変化＝力積／B の変化＝力積）。他のタブと同じ見せ方。「前」＝t=0、「後」＝内力がはたらき終わったあと */
    if(sc.panelAt && !o.figure && !o.snap){ const pa=sc.panelAt, lab=sc.chainLab||["m_A@v_A","m_B@v_B"], lab1=sc.chainLab1||[], v=sc.vAB(s);
      const psc=Math.min(pScale(pmax), ((pa.x1-pa.x0)/2-0.55)*P.s/pmax);
      drawMomPanel(P,{x0:pa.x0, x1:pa.x1, yTop:pa.yTop, pA0:mAB[0]*vv0[0], pB0:mAB[1]*vv0[1], pA:mAB[0]*v[0], pB:mAB[1]*v[1], pAf:mAB[0]*vvE[0], pBf:mAB[1]*vvE[1],
        JA, JB, JAn:Jat(cumA,t), JBn:Jat(cumB,t), phase:(t>=t1-1e-9?"after":(t>t0+1e-9?"contact":"before")), psc, labA:lab[0], labB:lab[1], labA1:lab1[0], labB1:lab1[1], words:sc.chainWords,
        nameA:(ext.syms&&ext.syms.nameA)||"A", nameB:(ext.syms&&ext.syms.nameB)||"B", started:o.started}); }
  };
  sc.graphs=function(){
    const sym=Math.abs(JA+JB)<1e-6;
    const vser=parts.map((pp,k)=>({label:String(pp.label).split("$p_x$").join("$v_x$").split("$p_y$").join("$v_y$").replace(/ の \$v_x\$$/,"").replace(/^(.*)$/,"$1 の速度"), col:pp.col, fn:(t)=>{ const q=sc.q(sc.st(t)); return q.p.parts[k].val/(q.p.parts[k].mass||1); }}));
    if(sc.showVG){ const mtot=parts.reduce((a,pp)=>a+(pp.mass||0),0)||1; vser.push({label:"重心の速度", col:COL.tot, thick:true, fn:(t)=>sc.q(sc.st(t)).p.total/mtot}); }
    const pser=parts.map((pp,k)=>({label:pp.label, col:pp.col, dash:pp.dash, fn:(t)=>sc.q(sc.st(t)).p.parts[k].val}));
    pser.push({label:"合計", col:COL.tot, thick:true, fn:(t)=>sc.q(sc.st(t)).p.total});
    const eser=q0.e.parts.map((pp,k)=>({label:pp.label, col:pp.col, dash:pp.dash, fn:(t)=>sc.q(sc.st(t)).e.parts[k].val}));
    eser.push({label:"合計", col:COL.tot, thick:true, fn:(t)=>sc.q(sc.st(t)).e.total});
    const arr=[
      {title:"F–t 図（2 物体間の内力の $x$ 成分）", unit:"N", dec:0, sym:sym,
       series:[{label:(ext.fA||"A が受けた内力"), col:COL.iA, fn:(t)=>sc.fx(sc.st(t),t)[0], fill:true, fillCol:"rgba(224,17,95,.13)"},
               {label:(ext.fB||"B が受けた内力"), col:COL.iB, fn:(t)=>sc.fx(sc.st(t),t)[1], fill:true, fillCol:"rgba(142,47,208,.13)"}],
       annot:(c,mp,t,started)=>{ gDt(c,mp,t0,t1,(t1-t0>0.3?"力がはたらく時間":"$Δt$"),(t1-t0>0.3?0.5:0.16)); if(started) gNote(c,mp,["大きさが同じで向きが逆","→ 力積も打ち消し合う"],COL.J,"tr"); }},
      {title:"#F–t 図（平均の内力）", unit:"N", dec:0, sym:sym,
       series:[{label:(ext.fA||"A が受けた内力")+"の平均", col:COL.iA, fn:(t)=>((t>=t0&&t<=t1)?FbA:0), fill:true, avg:true, dash:[5,4], fillCol:"rgba(224,17,95,.13)"},
               {label:(ext.fB||"B が受けた内力")+"の平均", col:COL.iB, fn:(t)=>((t>=t0&&t<=t1)?FbB:0), fill:true, avg:true, dash:[5,4], fillCol:"rgba(142,47,208,.13)"}],
       annot:(c,mp,t,started)=>{ gDt(c,mp,t0,t1,(t1-t0>0.3?"力がはたらく時間":"$Δt$"),(t1-t0>0.3?0.5:0.16)); if(started) gNote(c,mp,["力積 "+fmt(JA,2)+" と +"+fmt(JB,2),"和は 0"],COL.J,"tr"); }},
      {title:"v–t 図（速度の $x$ 成分）", unit:"m/s", series:vser,
       annot:(c,mp,t,started)=>{ if(started&&ext.vNote) gNote(c,mp,ext.vNote,COL.v,ext.vWhere||"br"); },
       alt:{title:"p–t 図（運動量の $x$ 成分と合計）", unit:"kg·m/s", series:pser,
         annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["合計（太い黒線）は一定"],"#1b1f24","br"); }}},
    ];
    /* 平面の運動をするシム（⑥-6）では、2-2 と同じように $y$ 成分の図も並べる（第 21 回） */
    if(ext.vyOf) arr.push({title:"v–t 図（速度の $y$ 成分）", unit:"m/s",
      series:parts.map((pp,k)=>({label:String(pp.label).split("$p_x$").join("$v_y$")+" の速度", col:pp.col, fn:(t)=>ext.vyOf(sc.st(t))[k]})),
      annot:(c,mp,t,started)=>{ if(started&&ext.vyNote) gNote(c,mp,ext.vyNote,COL.v,ext.vyWhere||"tr"); },
      alt:{title:"p–t 図（運動量の $y$ 成分と合計）", unit:"kg·m/s",
        series:parts.map((pp,k)=>({label:String(pp.label).split("$p_x$").join("$p_y$"), col:pp.col, fn:(t)=>(pp.mass||1)*ext.vyOf(sc.st(t))[k]}))
          .concat([{label:"合計 $p_y$", col:COL.tot, thick:true, fn:(t)=>parts.reduce((a,pp,k)=>a+(pp.mass||1)*ext.vyOf(sc.st(t))[k],0)}]),
        annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["合計（太い黒線）は","一定ではない"],COL.tot,"tr"); }}});
    arr.push({title:"E–t 図（エネルギー）", kind:"K", unit:"J", ymin:0, ymax:ext.eYmax, series:eser,
      annot:(c,mp,t,started)=>{ if(started&&ext.eNote) gNote(c,mp,ext.eNote,COL.T,ext.eWhere||"br"); }});
    return arr;
  };
  sc.eqs=function(s,t){
    const done=(t>=sc.tEnd-1e-9), S=ext.syms, m=sc.massAB, vv=sc.vAB, v0=vv(sc.st(0)), v1=vv(sc.st(sc.tEnd));
    const f2=(x)=>fmt(x,2);
    const cA=TC(COL_PA,S.mA+'\\,'+S.vA), cB=TC(COL_PB,S.mB+'\\,'+S.vB), cA1=TC(COL_PA,S.mA+'\\,'+S.vA1), cB1=TC(COL_PB,S.mB+'\\,'+S.vB1);
    const list=[{title:"運動量保存の法則（"+(ext.comp||"$x$ 成分")+"：はじめ ＝ あと）", badge:"ok",
      lines:[cA+'+'+cB+'='+cA1+'+'+cB1+(done? '\\qquad '+TC(COL_PA,f2(m[0])+'\\times'+f2(v0[0]))+'+'+TC(COL_PB,f2(m[1])+'\\times'+f2(v0[1]))+'='+TC(COL_PA,f2(m[0])+'\\times'+f2(v1[0]))+'+'+TC(COL_PB,f2(m[1])+'\\times'+f2(v1[1]))+'\\;('+f2(m[0]*v0[0]+m[1]*v0[1])+')':'')]}];
    if(done){
      list.push({title:S.nameA+" の運動量変化と力積の関係", fold:true, lines:[cA1+'-'+cA+'='+TC(COL.J,'F_A\\Delta t')+'\\qquad '+TC(COL_PA,f2(m[0]*v1[0]))+'-'+TC(COL_PA,f2(m[0]*v0[0]))+'='+TC(COL.J,f2(JA))+'\\ \\text{N·s}']});
      list.push({title:S.nameB+" の運動量変化と力積の関係", fold:true, lines:[cB1+'-'+cB+'='+TC(COL.Jb,'F_B\\Delta t')+'\\qquad '+TC(COL_PB,f2(m[1]*v1[1]))+'-'+TC(COL_PB,f2(m[1]*v0[1]))+'='+TC(COL.Jb,f2(JB))+'\\ \\text{N·s}'],
        note:"内力は作用・反作用なので $F_A\\Delta t=-F_B\\Delta t$。②と③をたすと右辺が打ち消し合って ① になる。"});
      if(ext.eqExtra) ext.eqExtra(sc.st(0),sc.st(sc.tEnd),sc).forEach(x=>list.push(x));
    }
    return list;
  };
  sc.note=ext.note;
  if(ext.fnote) sc.fnote=ext.fnote;
  if(ext.assume) sc.assume=ext.assume;
  return sc;
}

/* ---- 5-1 分裂（問 5） ---- */
DEFS.m6s1 = { id:"m6s1", num:"3", title:"分裂（出題元：センター試験 2016）",
  desc:"<p>なめらかな水平面上で静止している A（質量 $M=3.0$ kg）と B（質量 $m=1.0$ kg）が、<span class=\"hl\">縮めたばねを解放して分かれる</span>。B は速さ $v=3.0$ m/s で打ち出される。</p>",
  descFn:(v)=>"<p>なめらかな水平面上で静止している A（質量 "+symVal(v.kmA||1,"M",3.0,"kg")+"）と B（質量 "+symVal(v.kmB||1,"m",1.0,"kg")+"）が、<span class=\"hl\">縮めたばねを解放して分かれる</span>。B は速さ "+symVal(v.kv||1,"v",3.0,"m/s")+" で打ち出される。</p>",
  showF:false,
  adj:{masses:[{k:"kmA",name:"A",sym:"M",opts:[1,2,3],def:1},{k:"kmB",name:"B",sym:"m",opts:[1,2,3],def:1}], speeds:[{k:"kv",name:"打ち出し",sym:"v",opts:[1,2,3],def:1}]},
  make(v){ return portScene(SC5(v), {syms:{mA:"M",mB:"m",vA:"\\cdot 0",vB:"\\cdot 0",vA1:"V",vB1:"v",nameA:"A",nameB:"B"},
    fA:"A が受けたばねの力", fB:"B が受けたばねの力", vNote:["B は右へ、A は左へ"], vWhere:"mr", eNote:["ばねのエネルギーが K に変わる","（力学的エネルギーは保存）"], eWhere:"mr",
    eqExtra:(s0,s1,sc)=>{ const V=sc.vals; return [{title:"力学的エネルギー（ばねの弾性エネルギーをふくむ）", badge:"ok", lines:["U=\\tfrac12 MV^2+\\tfrac12 mv^2\\qquad "+fmt(V.U0,1)+"=\\tfrac12\\times"+fmt(V.M,1)+"\\times"+fmt(-V.vA,2)+"^2+\\tfrac12\\times"+fmt(V.m,1)+"\\times"+fmt(V.vB,1)+"^2"]}]; },
    note:`<div class="ttl">＜考え方＞</div><ol><li>ばねが 2 物体を押し合う力は<b>内力</b>。大きさが同じで向きが逆なので、力積も打ち消し合う。</li>
      <li>はじめ静止しているので<b>運動量の和は 0 のまま</b>：$0=MV+mv$。だから A（$M$）は B（$m$）と逆向きに、質量の逆比の速さで動く。</li>
      <li>ばねの弾性力は保存力なので、弾性エネルギーが 2 物体の運動エネルギーに変わるだけで、力学的エネルギーの和は変わらない。</li></ol>`}); } };

/* ---- 5-2 摩擦のある板の上をすべる物体（問 3） ---- */
DEFS.m6s2 = { id:"m6s2", num:"4", title:"摩擦のある板の上をすべる物体",
  desc:"<p>なめらかな水平面上の板 B（質量 $M=3.0$ kg）の上で、小物体 A（質量 $m=1.0$ kg）を<span class=\"hl\">デコピンで弾き、速さ $v_0=3.0$ m/s で滑り出させる</span>。A と B の間には摩擦がある。</p>",
  descFn:(v)=>"<p>なめらかな水平面上の板 B（質量 "+symVal(v.kmB||1,"M",3.0,"kg")+"）の上で、小物体 A（質量 "+symVal(v.kmA||1,"m",1.0,"kg")+"）を<span class=\"hl\">デコピンで弾き、速さ "+symVal(v.kv||1,"v_0",3.0,"m/s")+" で滑り出させる</span>。A と B の間には摩擦がある。</p>",
  showF:false,
  adj:{masses:[{k:"kmA",name:"小物体",sym:"m",opts:[1,2,3],def:1},{k:"kmB",name:"板",sym:"M",opts:[1,2,3],def:1}]},   // 初速 $v_0$ のボタンはカット（第 22 回）
  make(v){ return portScene(SC3(v), {syms:{mA:"m",mB:"M",vA:"v_0",vB:"\\cdot 0",vA1:"v'",vB1:"v'",nameA:"小物体",nameB:"板"},
    fA:"小物体が受けた動摩擦力", fB:"板が受けた動摩擦力", vNote:["速度がそろって一体になる"], vWhere:"tr", eNote:["動摩擦力は非保存力","→ 力学的エネルギーは減る（摩擦熱）"], eWhere:"mr",
    eqExtra:(s0,s1,sc)=>{ const m=sc.massAB, v0=sc.vAB(s0), v1=sc.vAB(s1); return [{title:"力学的エネルギー", badge:"ng", lines:["\\tfrac12 mv_0^2\\;\\to\\;\\tfrac12(m+M)v'^2\\qquad "+fmt(.5*m[0]*v0[0]*v0[0],2)+"\\ \\text{J}\\;\\to\\;"+fmt(.5*(m[0]+m[1])*v1[0]*v1[0],2)+"\\ \\text{J}"], note:"減った分 $\\mu mg\\,\\ell$（$\\ell$ は板の上をすべった相対距離）は摩擦熱になった。"}]; },
    note:`<div class="ttl">＜考え方＞</div><ol><li>小物体と板がおよぼし合う動摩擦力は<b>内力</b>。大きさが同じで向きが逆（作用・反作用）。</li>
      <li>力がはたらく時間は長いが、力積の和は 0 なので<b>運動量の和は変わらない</b>：$mv_0=(m+M)v'$。</li>
      <li>動摩擦力は非保存力なので、力学的エネルギーは減る（摩擦熱）。「運動量は保存するが力学的エネルギーは保存しない」典型例。</li></ol>`}); } };

/* ---- 5-3 ばね付き物体の衝突（問 4） ---- */
DEFS.m6s3 = { id:"m6s3", num:"5", title:"ばね付き物体の衝突",
  desc:"<p>なめらかな水平面上で、ばねのついた A（質量 $m=1.0$ kg、速さ $2v=2.0$ m/s）が B（質量 $m=1.0$ kg、速さ $v=1.0$ m/s）に<span class=\"hl\">後ろから衝突する</span>。</p>",
  descFn:(v)=>"<p>なめらかな水平面上で、ばねのついた A（質量 "+symVal(v.kmA||1,"m",1.0,"kg")+"、速さ "+symVal(v.kvA===undefined?2:v.kvA,"v",1.0,"m/s")+"）が B（質量 "+symVal(v.kmB||1,"m",1.0,"kg")+"、速さ "+symVal(v.kvB===undefined?1:v.kvB,"v",1.0,"m/s")+"）に<span class=\"hl\">後ろから衝突する</span>。</p>",
  showF:false,
  adj:{masses:[{k:"kmA",name:"A",sym:"m",opts:[1,2,3],def:1},{k:"kmB",name:"B",sym:"m",opts:[1,2,3],def:1}], speeds:[{k:"kvA",name:"A",sym:"v",opts:[1,2,3],def:2},{k:"kvB",name:"B",sym:"v",opts:[0,1,2],def:1}], note:"（B の速さが A 以上だと追いつかないので、B は A より小さい値にそろえます）"},
  make(v){ return portScene(SC4(v), {syms:{mA:"m_A",mB:"m_B",vA:"v_A",vB:"v_B",vA1:"v_A'",vB1:"v_B'",nameA:"A",nameB:"B"},
    fA:"A が受けたばねの力", fB:"B が受けたばねの力", vNote:["ばねがもどると速度は","弾性衝突と同じ値になる"], eNote:["縮んでいる間は弾性エネルギー","力学的エネルギーは保存"], eWhere:"tr", eYmax:3.7,
    eqExtra:(s0,s1,sc)=>{ const V=sc.vals; return [{title:"反発係数（ばねがもどったあと）", lines:["e=-\\frac{v_A'-v_B'}{v_A-v_B}\\qquad -\\frac{"+fmt(V.vA1,2)+"-"+fmt(V.vB1,2)+"}{"+fmt(V.vA0,1)+"-"+fmt(V.vB0,1)+"}=1"], note:"ばねの弾性力は保存力なので、結果は弾性衝突（$e=1$）と同じになる。"}]; },
    note:`<div class="ttl">＜考え方＞</div><ol><li>ばねが押し合う力は<b>内力</b>。運動量の和は変わらない。</li>
      <li>ばねが最も縮んだ瞬間は 2 物体の速度が等しい（相対速度 0）。減った運動エネルギーはばねの弾性エネルギーとして蓄えられる。</li>
      <li>ばねがもどると、速度は弾性衝突（$e=1$）とまったく同じ値になる（同じ質量なら速さが入れかわる）。</li></ol>`}); } };

/* ---- 5-4 斜め台をすべる物体（固定なし）（問 7） ---- */
DEFS.m6s4 = { id:"m6s4", num:"6", title:"斜め台をすべる物体（台は固定していない）",
  desc:"<p>なめらかな水平面上に置いた三角台 B（質量 $M=3.0$ kg、固定していない）の頂点（高さ $h=1.4$ m）に、小物体 A（質量 $m=1.0$ kg）を<span class=\"hl\">そっと置く</span>。</p>",
  descFn:(v)=>"<p>なめらかな水平面上に置いた三角台 B（質量 "+symVal(v.kmB||1,"M",3.0,"kg")+"、固定していない）の頂点（高さ $h=1.4$ m）に、小物体 A（質量 "+symVal(v.kmA||1,"m",1.0,"kg")+"）を<span class=\"hl\">そっと置く</span>。</p>",
  showF:false, cmFrame:false, viewBtn:{seg:["外から見る","重心系の観測者から見る"], cm:true, segAt:"tbar"},   // 切りかえはスイッチ式で左上（第 34 回）
  /* このシムだけの力の表示（タブの上の「2物体間の力だけを表示」とは無関係）：第 21 回 */
  checks:[{k:"fDecomp", label:"分解した力を表示"},
          {k:"fHoriz",  label:"水平方向の力だけ表示"},
          {k:"fAll",    label:"全ての力を表示"}],
  adj:{masses:[{k:"kmA",name:"小物体",sym:"m",opts:[1,2,3],def:1},{k:"kmB",name:"台",sym:"M",opts:[1,2,3],def:1}], note:"（はじめは静止しているので、初速の調整はありません）"},
  make(v){ return portScene(SC7(v), {syms:{mA:"m",mB:"M",vA:"\\cdot 0",vB:"\\cdot 0",vA1:"v_x",vB1:"V",nameA:"小物体",nameB:"台"}, comp:"水平方向（x 成分）",
    fA:"小物体が受けた垂直抗力の x 成分", fB:"台が受けた垂直抗力の x 成分", vNote:["小物体は右へ、台は左へ","重心の x は動かない"], vWhere:"mr", eNote:["力学的エネルギーは保存"], eWhere:"bl",
    vyOf:(s)=>[s.vby, 0], vyNote:["小物体だけ下へ","（台は水平にしか動かない）"], vyWhere:"tr",
    eqExtra:(s0,s1)=>[{title:"鉛直方向（$y$ 成分）", badge:"ng", lines:["\\text{重力と床からの垂直抗力（外力）があるので、}p_y\\text{ の和は保存しない}"]},
                      {title:"力学的エネルギー", badge:"ok", lines:["mgh=\\tfrac12 mv^2+\\tfrac12 MV^2"]}],
    note:`<div class="ttl">＜考え方＞</div><ol><li>小物体と台がおよぼし合う垂直抗力は<b>内力</b>。斜面に垂直なので、<b>水平成分と鉛直成分に分けて</b>考える。</li>
      <li>水平成分は大きさが同じで向きが逆なので打ち消し合い、床もなめらかなので<b>水平方向の運動量の和は 0 のまま</b>。</li>
      <li>鉛直方向には重力と床からの垂直抗力（外力）があるので、鉛直方向の運動量は保存しない（$y$ 成分の図の「合計」の線）。</li></ol>`}); } };

