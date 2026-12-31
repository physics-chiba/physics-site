/* ===== 70_mode6.js ===== */
/* =========================================================================
   2-2 : 2 物体の平面上の衝突（姉妹ページの問6 のシーンを流用。質量・速さは倍率で変えられる）
   ========================================================================= */
/* =======================================================================
   問6 : 2次元の弾性衝突（上から見た図）
   ======================================================================= */
function SC6(kk){
  kk=kk||{}; const kA=(kk.kmA||1), kB=(kk.kmB||1), sA=(kk.kvA===undefined?1:kk.kvA), sB=(kk.kvB===undefined?1:kk.kvB);
  const m1=1*kA,m2=2*kB,r1=0.34*Math.sqrt(kA),r2=0.46*Math.sqrt(kB),DT=0.12;
  const kt=Math.max(sA,sB,0.5), t1=0.80/kt;                    // 速いほど早く当たる（出発点は同じ）
  const n=[0.44721,-0.89443];
  const C1=[4.3435,2.513], C2=[C1[0]+(r1+r2)*n[0], C1[1]+(r1+r2)*n[1]];
  const v1=[1.8*sA,-0.9*sA], v2=[1.0*sB,0.6*sB];
  const dv=(v1[0]-v2[0])*n[0]+(v1[1]-v2[1])*n[1];
  const v1p=[v1[0]-2*m2/(m1+m2)*dv*n[0], v1[1]-2*m2/(m1+m2)*dv*n[1]];
  const v2p=[v2[0]+2*m1/(m1+m2)*dv*n[0], v2[1]+2*m1/(m1+m2)*dv*n[1]];
  const S1=[C1[0]-v1[0]*t1,C1[1]-v1[1]*t1], S2=[C2[0]-v2[0]*t1,C2[1]-v2[1]*t1];
  const E1=[C1[0]+(v1[0]+v1p[0])*DT/2, C1[1]+(v1[1]+v1p[1])*DT/2];
  const E2=[C2[0]+(v2[0]+v2p[0])*DT/2, C2[1]+(v2[1]+v2p[1])*DT/2];
  const E0=.5*m1*(v1[0]**2+v1[1]**2)+.5*m2*(v2[0]**2+v2[1]**2);
  const Jn=m2*((v2p[0]-v2[0])*n[0]+(v2p[1]-v2[1])*n[1]);      // M が受けた力積の n 方向成分
  const tEnd=t1+DT+0.44/kt+(kk.extraEnd||0);      // extraEnd：衝突のあとをもう少し長く見せる（⑤4-2：第 20 回）
  const hyp=(a)=>Math.hypot(a[0],a[1]);
  /* 吹き出し：中央（全体に関わること）は 2 球の上、物体ごとの速さはそれぞれの球の上 */
  const YB6=(s)=>Math.max(s.p1[1]+r1, s.p2[1]+r2)+1.30;
  const vmax=Math.max(hyp(v1),hyp(v2),hyp(v1p),hyp(v2p),1e-6), pmax=Math.max(m1*hyp(v1),m2*hyp(v2),m1*hyp(v1p),m2*hyp(v2p),1e-6);
  const VS6=Math.min(26,60/vmax), PS6=Math.min(26,90/pmax), MS6=Math.min(40,120/pmax);   // 矢印の縮尺（はみ出さないように頭打ち）
  return {
    ripples:[{t:t1, at:()=>[C1[0]+r1*n[0], C1[1]+r1*n[1]]}],      // 2 球がふれる点から輪が広がる（第 39 回）
    id:"q6", memoLink:()=>({t:"平面の衝突でも、重心の速度ベクトルは衝突しても変わりません。", a:"m5s42", left:true, afterEnd:true}), world:{x0:0.2,x1:9.3,y0:0.55-3.6,y1:5.40}, minPxPerM:66, maxH:560, tEnd, snapsLeft:true, posDir:{type:"2d",xl:"x",yl:"y"}, snapWorld:{x0:2.3,x1:7.2,y0:0.55,y1:4.6},
    plane3d:{x0:2.35,x1:7.15,y0:0.60,y1:4.95},                       // 斜め上から見るときの水平面
    bubBox:{x0:2.35,x1:7.15},                                        // 吹き出しは水平面の上だけ（左右の力積の三角形にかぶらない）
    eFixed:true,                                                     // このシムは弾性衝突（e=1）のみ
    impBox:{ L:{x0:0.30,x1:2.25,y0:2.55,y1:4.95}, R:{x0:7.25,x1:9.20,y0:1.55,y1:3.95}, sc:PS6 },
    fx(s,t){ const F=(s.contact? bumpF(1,DT,t-t1)*Jn : 0); return [-F, F]; }, fwin:[t1,t1+DT], nvec:n, Jn:Jn, m12:[m1,m2], v12:[v1,v2,v1p,v2p], e:1,
    assume:'真上から見た図。衝突の力は 2 球の中心を結ぶ向き（法線方向 $\\vec{n}$）にはたらく。',
    slowmo:{t0:Math.max(0,t1-0.05), t1:t1+DT+0.10, k:0.10},
    snaps:[{label:"衝突前",t:0.35},{label:"衝突中",t:t1+DT*0.5,forces:false,onlyInner:true},{label:"衝突後",t:1.35}],
    momFig:{ title:"■ 運動量ベクトルの和（衝突前 → 衝突後）：平行四辺形の対角線", H:206, sc:MS6, para:true,
      t1:"衝突前の運動量", t2:"衝突後の運動量",
      note:"運動量の和（大きさも向きも）は変わらない",
      sum1:"m@v+M@V", sum2:"m@v'+M@V'", sumT1:0.5, sumOff1:-20, sumT2:0.52, sumOff2:24,
      before:[{p:[m1*v1[0],m1*v1[1]],col:COL.A,lab:"m@v",side:-1},
              {p:[m2*v2[0],m2*v2[1]],col:COL.B,lab:"M@V",side:1}],
      after :[{p:[m1*v1p[0],m1*v1p[1]],col:COL.A,lab:"m@v'",side:-1},
              {p:[m2*v2p[0],m2*v2p[1]],col:COL.B,lab:"M@V'",side:1}] },
    st(t){ let p1,p2,u1,u2,contact=false;
      if(t<t1){ p1=[S1[0]+v1[0]*t,S1[1]+v1[1]*t]; p2=[S2[0]+v2[0]*t,S2[1]+v2[1]*t]; u1=v1; u2=v2; }
      else if(t<t1+DT){ const tau=t-t1,u=bumpJ(1,DT,tau), iu=bumpJI(DT,tau); contact=true;   // 力は釣り鐘型の山（bumpF）
        u1=[v1[0]+(v1p[0]-v1[0])*u, v1[1]+(v1p[1]-v1[1])*u];
        u2=[v2[0]+(v2p[0]-v2[0])*u, v2[1]+(v2p[1]-v2[1])*u];
        p1=[C1[0]+v1[0]*tau+(v1p[0]-v1[0])*iu, C1[1]+v1[1]*tau+(v1p[1]-v1[1])*iu];
        p2=[C2[0]+v2[0]*tau+(v2p[0]-v2[0])*iu, C2[1]+v2[1]*tau+(v2p[1]-v2[1])*iu];
      } else { const d=t-t1-DT; p1=[E1[0]+v1p[0]*d,E1[1]+v1p[1]*d]; p2=[E2[0]+v2p[0]*d,E2[1]+v2p[1]*d]; u1=v1p; u2=v2p; }
      return {p1,p2,u1,u2,contact};
    },
    draw(P,s,t,o){
      /* ===== 斜め上から見た 3 次元の図（スタート前・「3 次元に戻る」のとき） ===== */
      if(o.v3d && o.cam && !o.figure && !o.snap){
        const cam=o.cam, kv=1.0;
        draw3dGround(P,cam,this.plane3d,{step:1});
        [[s.p1,s.u1,r1,COL.A,(t<t1?"@v":"@v'"),(t<t1?"m@v":"m@v'"),m1],
         [s.p2,s.u2,r2,COL.B,(t<t1?"@V":"@V'"),(t<t1?"M@V":"M@V'"),m2]].forEach(a=>{
          const p=a[0], u=a[1], rr=a[2], col=a[3];
          ball3(P,cam,p[0],p[1],rr,"#fff",col,2.4);
          if(Math.hypot(u[0],u[1])>0.05){
            arr3(P,cam,[p[0],p[1],rr],[p[0]+u[0]*kv,p[1]+u[1]*kv,rr],col,a[4],{dbl:true,lw:2.2});
            arr3(P,cam,[p[0],p[1],rr*2.0],[p[0]+a[6]*u[0]*kv*0.55,p[1]+a[6]*u[1]*kv*0.55,rr*2.0],col,a[5],{lw:2.6}); } });
        if(s.contact && o.inner!==false){
          const cx=(s.p1[0]*r2+s.p2[0]*r1)/(r1+r2), cy=(s.p1[1]*r2+s.p2[1]*r1)/(r1+r2), rr=Math.min(r1,r2);
          arr3(P,cam,[cx,cy,rr],[cx-n[0]*0.8,cy-n[1]*0.8,rr],COL.iA,"F",{lw:3.0,head:12});
          arr3(P,cam,[cx,cy,rr],[cx+n[0]*0.8,cy+n[1]*0.8,rr],COL.iB,"F",{lw:3.0,head:12}); }
        P.jtext(10,40,"■ 斜め上から見た図（ドラッグで視点が回ります）",{size:11.5,col:"#31465e",bold:true});
        P.jtext(10,57,"▶ 右上の「真上から見る」で、真上からの図になります",{size:11,col:"#c2700f",bold:true});
        return;
      }
      P.c.save(); P.c.strokeStyle="#eef1f4"; P.c.lineWidth=1;
      for(let x=3;x<7.2;x+=1){ P.c.beginPath(); P.c.moveTo(P.X(x),P.Y(0.65)); P.c.lineTo(P.X(x),P.Y(4.1)); P.c.stroke(); }
      for(let y=1;y<4.1;y+=1){ P.c.beginPath(); P.c.moveTo(P.X(2.4),P.Y(y)); P.c.lineTo(P.X(7.1),P.Y(y)); P.c.stroke(); }
      P.c.restore();
      P.jtextW(2.4,4.30,"上から見た図（なめらかな水平面）",{size:11,col:"#aab3bd",cap:1});
      P.ball(s.p1[0],s.p1[1],r1,"#fff",COL.ink,2.2);
      P.ball(s.p2[0],s.p2[1],r2,"#fff",COL.ink,2.2);
      if(o.labels){ P.mtextW(s.p1[0]-0.48,s.p1[1]+0.34,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(s.p2[0]-0.60,s.p2[1]+0.38,"M",{size:15,align:"center",col:COL.B}); }
      if(!o.onlyInner){
        vArrow2(P,s.p1[0],s.p1[1]+r1+0.14,s.u1[0],s.u1[1],VS6,t<t1?"@v":"@v'",COL.A);
        vArrow2(P,s.p2[0],s.p2[1]-r2-0.14,s.u2[0],s.u2[1],VS6,t<t1?"@V":"@V'",COL.B);
        /* 運動量ベクトル（他のタブと同じく、速度とは別に。球の中心から） */
        if(!o.snap){
          const pa=[m1*s.u1[0],m1*s.u1[1]], pb=[m2*s.u2[0],m2*s.u2[1]];
          if(Math.hypot(pa[0],pa[1])*PS6>4) P.vec(s.p1[0],s.p1[1],pa[0]*PS6,-pa[1]*PS6,COL.A,(t<t1?"m@v":"m@v'"),{off:12,lw:2.8,head:11,noTick:true});
          if(Math.hypot(pb[0],pb[1])*PS6>4) P.vec(s.p2[0],s.p2[1],pb[0]*PS6,-pb[1]*PS6,COL.B,(t<t1?"M@V":"M@V'"),{off:12,lw:2.8,head:11,noTick:true});
        }
      }
      if(s.contact && o.inner!==false){
        const cx=(s.p1[0]*r2+s.p2[0]*r1)/(r1+r2), cy=(s.p1[1]*r2+s.p2[1]*r1)/(r1+r2);
        P.vec(cx,cy,-n[0]*46, n[1]*46,COL.iA,"F",{off:11,lw:2.8,head:9});
        P.vec(cx,cy, n[0]*46,-n[1]*46,COL.iB,"F",{off:11,lw:2.8,head:9});
        P.c.save(); P.c.beginPath(); P.c.arc(P.X(cx),P.Y(cy),4.5,0,7); P.c.fillStyle=COL.inner; P.c.fill(); P.c.restore();
      }
      if(this.impBox && !o.figure && !o.onlyInner && !o.snap){     // 左上・右上：運動量と力積の関係（m@v + F⃗Δt = m@v'）の三角形
        const ib=this.impBox, u=(s.contact? bumpJ(1,DT,t-t1) : (t>=t1+DT? 1 : 0));
        drawImpTri(P, ib.L, "m が受ける力積 −@FΔt", [m1*v1[0],m1*v1[1]], [-Jn*n[0]*u,-Jn*n[1]*u], u>0, COL.A, COL.iA, ["m@v","−@FΔt","m@v'"], ib.sc, "m@v − @FΔt = m@v'", [-Jn*n[0],-Jn*n[1]]);
        drawImpTri(P, ib.R, "M が受ける力積 @FΔt",  [m2*v2[0],m2*v2[1]], [ Jn*n[0]*u, Jn*n[1]*u], u>0, COL.B, COL.iB, ["M@V","@FΔt","M@V'"], ib.sc, "M@V + @FΔt = M@V'", [Jn*n[0],Jn*n[1]]);
      }
      if(this.momFig && !o.figure && !o.onlyInner && !o.snap){     // 下：運動量ベクトルの和（衝突前 → 衝突後）を平行四辺形で
        const cfg=Object.assign({}, this.momFig, {t2:(s.contact? "衝突中の運動量" : "衝突後の運動量"),
          after:(t<t1? [] : [{p:[m1*s.u1[0],m1*s.u1[1]],col:COL.A,lab:"m@v'",side:-1},{p:[m2*s.u2[0],m2*s.u2[1]],col:COL.B,lab:"M@V'",side:1}]),   // ぶつかってから描く
          sum2:"m@v'+M@V'", afterL:this.momFig.after}),
          k=0.80, W=P.L(9.1)/k, X=P.X(0.2), Y=P.Y(0.55)+8;      // アニメの下（右の平行四辺形は今の運動量でリアルタイムに描く）
        const c=P.c; c.save(); c.translate(X,Y); c.scale(k,k);
        c.fillStyle="#f7f9fb"; c.strokeStyle="#dfe5ea"; c.lineWidth=1; c.beginPath(); c.rect(0,0,W,cfg.H+22); c.fill(); c.stroke();
        c.translate(0,22); drawMomSum(c,W,cfg,true); c.restore();
        P.jtext(X+6,Y+11,cfg.title.replace("■ ",""),{size:11,col:"#31465e",bold:true});
      }
    },
    readout(s,t){ const px=m1*s.u1[0]+m2*s.u2[0], py=m1*s.u1[1]+m2*s.u2[1];
      return [{k:"合計 "+MV("p","x"),v:fmt(px,2),u:"",wide:1},{k:"合計 "+MV("p","y"),v:fmt(py,2),u:"",wide:1},
        {k:"力学的 "+MV("E")+" の和",v:fmt(E0,2),u:"J",wide:1}];},
    q(s){ const p1=m1*s.u1[0],p2=m2*s.u2[0];
      const K1=.5*m1*(s.u1[0]**2+s.u1[1]**2), K2=.5*m2*(s.u2[0]**2+s.u2[1]**2);
      const U=Math.max(0,E0-K1-K2);
      return {p:{parts:[{label:"m の $p_x$",col:COL.A,val:p1,mass:m1},{label:"M の $p_x$",col:COL.B,val:p2,mass:m2}],
                 total:p1+p2, ylabel:"合計 p_y", ytotal:m1*s.u1[1]+m2*s.u2[1]},
              e:{parts:[{label:"m の $K$",col:COL.A,val:K1},{label:"M の $K$",col:COL.B,val:K2},
                        {label:"変形の弾性エネルギー",col:COL.U,val:U}],total:K1+K2+U}};},
    events:[
      {t0:0.02,t1:t1,col:COL.sys,side:true,sideLeft:true,bub:"それぞれ等速で\n動いている",
       text:"衝突の前、m は速さ $"+fmt(Math.hypot(v1[0],v1[1]),2)+"$ m/s、M は速さ $"+fmt(Math.hypot(v2[0],v2[1]),2)+"$ m/s で動いている。運動量はベクトルなので、$x$ 成分と $y$ 成分に分けて考える。"},
      {t0:t1,t1:t1+DT,col:COL.inner,bub:"内力！\n（お互いにはたらく力）",sound:"pon",   // 衝突の音（2-2・⑤4-2：第 22 回）
       text:"衝突の力は 2 球を結ぶ方向（法線方向）にはたらく<b>内力</b>。向きが逆で大きさが等しいので、運動量は $x$ 成分も $y$ 成分も保存される。",
       at:(s)=>[(s.p1[0]+s.p2[0])/2, YB6(s)]},
      {t0:t1+DT,t1:tEnd,col:COL.sys,side:true,sideLeft:true,bub:"弾性衝突\n（2 次元）",
       text:"運動量は<b>ベクトルとして</b>保存される（$m\\vec{v}+M\\vec{V}=m\\vec{v}'+M\\vec{V}'$）。弾性衝突なので運動エネルギーの和も保存される。",
       at:(s)=>[(s.p1[0]+s.p2[0])/2, YB6(s)]}
    ]
  };
}

/* 運動量と力積の関係の三角形（アニメの中の小箱）：p0 → その先に J、原点から p1=p0+J。show=false なら p0 だけ */
function drawImpTri(P, box, title, p0, J, show, col, jcol, labs, SC, eq, Jfin){
  const c=P.c, X0=P.X(box.x0), X1=P.X(box.x1), Y0=P.Y(box.y1), Y1=P.Y(box.y0), W=X1-X0, H=Y1-Y0;
  c.save(); c.fillStyle="rgba(255,255,255,.92)"; c.strokeStyle="#c9d1d9"; c.lineWidth=1; c.beginPath(); c.rect(X0,Y0,W,H); c.fill(); c.stroke(); c.restore();
  P.jtext(X0+W/2, Y0+11, title, {size:10.5,bold:true,col:"#31465e",align:"center"});
  const a=[p0[0]*SC,-p0[1]*SC], j=[J[0]*SC,-J[1]*SC], b=[a[0]+j[0],a[1]+j[1]];
  const jf=(Jfin? [Jfin[0]*SC,-Jfin[1]*SC] : j), bf=[a[0]+jf[0],a[1]+jf[1]];       // 最終の三角形で位置を決める（m@v は動かない）
  const pts=[[0,0],a,bf]; let mnx=0,mxx=0,mny=0,mxy=0; pts.forEach(q=>{ mnx=Math.min(mnx,q[0]); mxx=Math.max(mxx,q[0]); mny=Math.min(mny,q[1]); mxy=Math.max(mxy,q[1]); });
  const ox=X0+(W-(mxx-mnx))/2-mnx, oy=Y0+22+(H-(eq?42:30)-(mxy-mny))/2-mny;
  if(eq&&show) P.jtext(X0+W/2, Y1-10, eq, {size:10.5,bold:true,col:"#31465e",align:"center"});
  const gx=(a[0]+bf[0])/3, gy=(a[1]+bf[1])/3;                                 // 最終の三角形の重心（ラベルは外側へ・動かない）
  const lab=(x1,y1,x2,y2,txt,cc)=>{ const mx=(x1+x2)/2, my=(y1+y2)/2; let nx=mx-gx, ny=my-gy; const L=Math.hypot(nx,ny)||1; nx/=L; ny/=L;
    P.mtext(ox+mx+nx*13, oy+my+ny*13, txt, {col:cc,size:12,align:"center"}); };
  const sk=P._skipTick; P._skipTick=true;
  P.arrowRaw(ox,oy,a[0],a[1],col,2.4,10); lab(0,0,a[0],a[1],labs[0],col);
  if(show){
    P.arrowRaw(ox+a[0],oy+a[1],j[0],j[1],jcol,2.6,10); lab(a[0],a[1],bf[0],bf[1],labs[1],jcol);
    P.arrowRaw(ox,oy,b[0],b[1],col,2.4,10); lab(0,0,bf[0],bf[1],labs[2],col);
  }
  P._skipTick=sk;
  c.save(); c.fillStyle="#1b1f24"; c.beginPath(); c.arc(ox,oy,2.4,0,7); c.fill(); c.restore();
}

/* ---- 2-2 平面上の衝突（問 6） ---- */
DEFS.m2s2 = { id:"m2s2", num:"2", title:"平面上の衝突（真上から見た図）",
  desc:`<p>なめらかな水平面上を動く小球 m（質量 $m=1.0$ kg、速さ $2.01$ m/s）と M（質量 $M=2.0$ kg、速さ $1.17$ m/s）が、<span class="hl">斜めに弾性衝突（$e=1$）する</span>。</p>`,
  descFn:(v)=>{ const sc=SC6(v), hy=(a)=>fmt(Math.hypot(a[0],a[1]),2);
    return "<p>なめらかな水平面上を動く小球 m（質量 "+symVal(v.kmA||1,"m",1.0,"kg")+"、速さ $"+hy(sc.v12[0])+"$ m/s）と M（質量 "+symVal(v.kmB||1,"M",2.0,"kg")+"、速さ $"+hy(sc.v12[1])+"$ m/s）が、<span class=\"hl\">斜めに弾性衝突（$e=1$）する</span>。</p>"; },
  showF:false, scale:0.8, viewBtn:{label:"🧊 3次元に戻る", on:"真上から見る", v3d:true},
  adj:{masses:[{k:"kmA",name:"m",sym:"m",opts:[1,2,3],def:1},{k:"kmB",name:"M",sym:"M",opts:[1,2,3],def:1}],
       speeds:[{k:"kvA",name:"m",sym:"v",opts:[0,1,2,3],def:1},{k:"kvB",name:"M",sym:"V",opts:[0,1,2,3],def:1}]},
  make(v){
    const sc=SC6(v); const n=sc.nvec, [m1,m2]=sc.m12, [v1,v2,v1p,v2p]=sc.v12, Jn=sc.Jn;
    const t0=sc.fwin[0], t1=sc.fwin[1], DT=t1-t0;
    const origDraw=sc.draw; sc.draw=function(P,s,t,o){ P.hideCap=true; origDraw.call(sc,P,s,t,o); };
    sc.momFigInCanvas=true;                                   // 図はアニメの中（左上）に描くので、下の枠には出さない
    const f2=(x)=>fmt(x,2);
    const st=sc.st;
    sc.graphs=function(){
      return [
        {title:"F–t 図（衝突の力：法線方向の成分）", unit:"N", dec:0, sym:true,
         series:[{label:"m が受けた力（−$n$ 向き）", col:COL.iA, fn:(t)=>sc.fx(st(t),t)[0], fill:true, fillCol:"rgba(224,17,95,.13)"},
                 {label:"M が受けた力（+$n$ 向き）", col:COL.iB, fn:(t)=>sc.fx(st(t),t)[1], fill:true, fillCol:"rgba(142,47,208,.13)"}],
         annot:(c,mp,t,started)=>{ gDt(c,mp,t0,t1,"$Δt$",0.16); if(started) gNote(c,mp,["大きさが同じで向きが逆","（作用・反作用）"],COL.J,"tr"); }},
        {title:"#F–t 図（平均の力）", unit:"N", dec:0, sym:true,
         series:[{label:"m が受けた平均の力", col:COL.iA, fn:(t)=>((t>=t0&&t<=t1)?-Jn/DT:0), fill:true, avg:true, dash:[5,4], fillCol:"rgba(224,17,95,.13)"},
                 {label:"M が受けた平均の力", col:COL.iB, fn:(t)=>((t>=t0&&t<=t1)?Jn/DT:0), fill:true, avg:true, dash:[5,4], fillCol:"rgba(142,47,208,.13)"}],
         annot:(c,mp,t,started)=>{ gDt(c,mp,t0,t1,"$Δt$",0.16); if(started) gNote(c,mp,["力積の大きさ "+f2(Jn)+" N·s","向きは逆で和は 0"],COL.J,"tr"); }},
        {title:"v–t 図（$x$ 成分）", unit:"m/s",
         series:[{label:"m の $v_x$", col:COL.A, fn:(t)=>st(t).u1[0]},{label:"M の $v_x$", col:COL.B, fn:(t)=>st(t).u2[0]}],
         alt:{title:"p–t 図（$x$ 成分と合計）", unit:"kg·m/s",
           series:[{label:"m の $p_x$", col:COL_PA, fn:(t)=>m1*st(t).u1[0]},{label:"M の $p_x$", col:COL_PB, fn:(t)=>m2*st(t).u2[0]},
                   {label:"合計 $p_x$", col:COL.tot, thick:true, fn:(t)=>{ const s=st(t); return m1*s.u1[0]+m2*s.u2[0]; }}],
           annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["$x$ 成分の合計は一定"],"#1b1f24","br"); }}},
        {title:"v–t 図（$y$ 成分）", unit:"m/s",
         series:[{label:"m の $v_y$", col:COL.A, fn:(t)=>st(t).u1[1]},{label:"M の $v_y$", col:COL.B, fn:(t)=>st(t).u2[1]}],
         alt:{title:"p–t 図（$y$ 成分と合計）", unit:"kg·m/s",
           series:[{label:"m の $p_y$", col:COL_PA, fn:(t)=>m1*st(t).u1[1]},{label:"M の $p_y$", col:COL_PB, fn:(t)=>m2*st(t).u2[1]},
                   {label:"合計 $p_y$", col:COL.tot, thick:true, fn:(t)=>{ const s=st(t); return m1*s.u1[1]+m2*s.u2[1]; }}],
           annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["$y$ 成分の合計も一定"],"#1b1f24","br"); }}},
        {title:"E–t 図（運動エネルギー）", kind:"K", unit:"J", ymin:0, ymax:5.0,
         series:[{label:"m の $K$", col:COL.A, fn:(t)=>{ const s=st(t); return .5*m1*(s.u1[0]**2+s.u1[1]**2); }},
                 {label:"M の $K$", col:COL.B, fn:(t)=>{ const s=st(t); return .5*m2*(s.u2[0]**2+s.u2[1]**2); }},
                 {label:"変形のエネルギー", col:COL.U, fn:(t)=>sc.q(st(t)).e.parts[2].val},
                 {label:"合計", col:COL.tot, thick:true, fn:(t)=>sc.q(st(t)).e.total}],
         annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["弾性衝突：$K$ の和は変わらない"],COL.T,"tr"); }}
      ];
    };
    sc.eqs=function(s,t){
      const done=(t>=sc.tEnd-1e-9);
      const list=[{title:"運動量保存の法則（ベクトル：$x$ 成分・$y$ 成分のそれぞれで成り立つ）", badge:"ok",
        lines:[TC(COL_PA,"m\\vec{v}")+"+"+TC(COL_PB,"M\\vec{V}")+"="+TC(COL_PA,"m\\vec{v}'")+"+"+TC(COL_PB,"M\\vec{V}'")+(done?
          "\\qquad x:\\;"+f2(m1*v1[0])+"+"+f2(m2*v2[0])+"="+f2(m1*v1p[0])+"+"+f2(m2*v2p[0])+"\\quad y:\\;"+f2(m1*v1[1])+"+("+f2(m2*v2[1])+")="+f2(m1*v1p[1])+"+("+f2(m2*v2p[1])+")":"")]}];
      return list;
    };
    sc.note=`<div class="ttl">＜考え方＞</div><ol><li>衝突の力は 2 球の中心を結ぶ向き（法線方向）にはたらく<b>内力</b>。大きさが同じで向きが逆。</li>
      <li>運動量は<b>ベクトルとして保存</b>する：$x$ 成分の和も $y$ 成分の和も変わらない（p–t 図）。図の左上の「運動量ベクトルの和」で、衝突前と衝突後の黒い矢印が同じことも見よう。</li>
      <li>反発係数は<b>法線方向の速度成分</b>で定義する。接線方向の速度は変わらない。</li></ol>`;
    return sc;
  } };

