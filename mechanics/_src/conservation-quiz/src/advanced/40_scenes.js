/* =========================================================================
   難関大受験編 Part 3 : 共通ヘルパ ＋ 問11〜問20 のシーン
   ========================================================================= */

/* ---- 共通の描画ヘルパ（基本編と同じもの） ---- */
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
function mgArrow(P,cx,cy,m,FSC,lab){ P.vec(cx,cy,0,fLen(m*G,FSC),COL.mg,lab||"mg",{off:11,lw:2}); }
function NArrow(P,cx,ycon,N,FSC,lab,offpx){ P.vec(cx+(offpx||0)/P.s,ycon,0,-fLen(N,FSC),COL.N,lab||"N",{off:11,lw:2}); }

/* =======================================================================
   問11 : 台車の中で、2 本のばねにつながれた小球が振動する
   ======================================================================= */
function SC11(){
  const m=1, M=3, kA=25, kB=15, k=kA+kB;   // 左右でばね定数が異なる
  const mu=m*M/(m+M), om=Math.sqrt(k/mu), A=0.45;
  const Xc=4.05;
  const T=2*Math.PI/om, tEnd=2.2*T;
  const cw=2.60, rw=0.16, base=2*rw, ch=1.16, wt=0.14;   // 車輪・本体
  const cTop=base+ch, flY=base+0.70;                     // 上は開いている／内側の床
  const r=0.19, yb=flY+r;                                // 小球は内側の床の上
  
  const yF1=1.82, yF2=2.20, yCap=2.72, yVm=3.05, yVM=3.05;
  const st=(t)=>{
    const u=A*Math.cos(om*t), du=-A*om*Math.sin(om*t);
    return {xm:Xc+u*M/(m+M), xM:Xc-u*m/(m+M), vm:du*M/(m+M), vM:-du*m/(m+M), u, du};
  };
  return {
    id:"q1", world:{x0:2.15,x1:5.95,y0:-1.25,y1:4.15}, minPxPerM:62, maxH:392, tEnd, springE:true,
    figWorld:{x0:2.35,x1:5.75,y0:-0.30,y1:2.10}, figH:205,
    totalOffset:false, showVG:true, cmFrame:true,
    assume:'数値は $m=1.0$ kg（小球）、$M=3.0$ kg（台車）、ばね定数 $k_1=25$ N/m・$k_2=15$ N/m（合わせると $k_1+k_2=40$ N/m）、はじめのずれ 0.45 m として計算。床も台車の内側もなめらか。',
    slowmo:{label:'動き出しの瞬間', t0:0, t1:0.30, k:0.10},
    snaps:[{label:"(a) 手を放した直後",t:0.004},
           {label:"小球が台車の中央を通るとき",t:T/4},
           {label:"(b) 反対側にいちばん寄ったとき",t:T/2}],
    st,
    preBubbles(s){ return [{x:s.xm+0.45,y:3.46,text:"静止 v=0",col:COL.A},
                           {x:s.xM-1.05,y:3.46,text:"静止 V=0",col:COL.B}]; },
    draw(P,s,t,o){
      P.ground(0,2.17,5.93);
      if(o.cm) P.jtextW(2.20,4.00,"■ 重心とともに動く観測者から見た運動（重心の速度は 0 なので見え方は同じ）",{size:10,col:"#7a5aa8",bold:true});
      else P.jtextW(2.20,4.00,"床も台車の内側もなめらか",{size:11,col:"#aab3bd",cap:1});
      const xL=s.xM-cw/2, xR=s.xM+cw/2;
      /* 台車：上が開いた U 字＋車輪 */
      P.poly([[xL,base],[xR,base],[xR,cTop],[xR-wt,cTop],[xR-wt,flY],[xL+wt,flY],[xL+wt,cTop],[xL,cTop]],
             "#f2f4f7",COL.ink,2.4);
      [xL+cw*0.24, xR-cw*0.24].forEach(x=>{
        P.ball(x,rw,rw,"#fff",COL.ink,2.0); P.ball(x,rw,rw*0.40,"#fff",COL.ink,1.6); });
      P.spring(xL+wt,yb,s.xm-r,yb,7,4.4,"#0f7a5a",1.9);
      P.spring(s.xm+r,yb,xR-wt,yb,5,4.4,"#0f7a5a",1.9);
      if(o.figure){
        P.jtextW(s.xm+0.74,yb+0.66,"小球",{size:12,col:"#1b1f24",align:"center"});
        P.line(s.xm+0.56,yb+0.58,s.xm+0.14,yb+0.16,"#8b96a2",1.1);
        P.jtextW(s.xM,base+0.34,"台車",{size:13,col:"#1b1f24",align:"center"});
        P.mtextW((xL+wt+s.xm-r)/2,yb+0.42,"k_1",{size:14,col:"#0f7a5a",align:"center"});
        P.mtextW((s.xm+r+xR-wt)/2,yb+0.42,"k_2",{size:14,col:"#0f7a5a",align:"center"});
      }else if(!o.started){
        P.mtextW((xL+wt+s.xm-r)/2,cTop+0.24,"k_1",{size:14,col:"#0f7a5a",align:"center"});
        P.mtextW((s.xm+r+xR-wt)/2,cTop+0.24,"k_2",{size:14,col:"#0f7a5a",align:"center"});
        P.jtextW(s.xM,base+0.34,"台車",{size:12,col:"#8b96a2",align:"center"});
      }
      P.ball(s.xm,yb,r,"#fff",COL.ink,2.2);
      if(o.labels){ P.mtextW(s.xm,yb+r+0.30,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(xL-0.14,base+ch*0.55,"M",{size:15,align:"right",col:COL.B}); }
      vArrow(P,s.xm,yVm,s.vm,26,"v",COL.A,0,true);
      vArrow(P,s.xM-cw*0.40,yVM,s.vM,26,"V",COL.B,0,true);
      if(!o.figure && !o.snap){
        P.c.save(); P.c.strokeStyle="#e6b0b0"; P.c.setLineDash([3,3]); P.c.lineWidth=1;
        P.c.beginPath(); P.c.moveTo(P.X(Xc),P.Y(0)); P.c.lineTo(P.X(Xc),P.Y(-0.52)); P.c.stroke(); P.c.restore();
        P.observer(Xc,-0.90,"重心系の観測者","#7a5aa8");
        P.jtextW(Xc+0.16,-0.28,"重心（動かない）",{size:10.5,col:"#c0392b"});
      } else if(!o.figure){
        P.c.save(); P.c.strokeStyle="#e6b0b0"; P.c.setLineDash([3,3]); P.c.lineWidth=1;
        P.c.beginPath(); P.c.moveTo(P.X(Xc),P.Y(yb)); P.c.lineTo(P.X(Xc),P.Y(-0.80)); P.c.stroke(); P.c.restore();
        P.jtextW(Xc,-0.92,"重心（動かない）",{size:10.5,col:"#c0392b",align:"center"});
      }
      if(o.inner!==false && Math.abs(s.u)>0.015){
        /* ばねは 2 本 → 弾性力は全部で 4 つ。同じばねの両端は等しく、左右では大きさが違う */
        const q=o.snap?0.62:1, LA=kA*s.u*4.4*q, LB=kB*s.u*4.4*q;      // コマ図では矢印どうしが重ならない長さにする（4 本とも同じ割合）
        const pairs=[[xL+wt, yF1,  LA, COL.iB],[s.xm-r, yF1, -LA, COL.iA],
                     [s.xm+r, yF2, -LB, COL.iA],[xR-wt, yF2,  LB, COL.iB]];
        pairs.forEach(([x,y,L,cc])=>{
          P.c.save(); P.c.strokeStyle="#f3b6da"; P.c.setLineDash([2,3]); P.c.lineWidth=1;
          P.c.beginPath(); P.c.moveTo(P.X(x),P.Y(yb)); P.c.lineTo(P.X(x),P.Y(y)); P.c.stroke(); P.c.restore();
          P.arrowPx(x,y,L,0,cc,2.8,10);
          P.mtextW(x+L*P.k/(2*P.s), y+0.22,"F",{col:cc,size:13.5,align:"center"});
        });
        P.jtextW(s.xM,yCap,o.snap?"ばねの弾性力（内力）":"ばねの弾性力（内力）… 同じばねの両端は大きさが等しい",{size:10.5,col:COL.inner,align:"center"});
      }
      if(o.allForces){
        mgArrow(P,s.xm+3/P.s,yb,m,1.5,"mg");
        mgArrow(P,s.xM+cw*0.34,base+ch*0.42,M,1.5,"Mg");
        NArrow(P,s.xM+cw*0.34,0,(m+M)*G,1.5,"N",-10);
      }
    },
    readout(s,t){ return [{k:MV("v")+"（小球）",v:fmt(s.vm,2),u:"m/s",wide:1},{k:MV("V")+"（台車）",v:fmt(s.vM,2),u:"m/s",wide:1},
      {k:"運動量 "+MV("p")+" の和",v:fmt(m*s.vm+M*s.vM,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*s.vm*s.vm+.5*M*s.vM*s.vM+.5*k*s.u*s.u,2),u:"J",wide:1}];},
    q(s){ const p1=m*s.vm,p2=M*s.vM,K1=.5*m*s.vm*s.vm,K2=.5*M*s.vM*s.vM,U=.5*k*s.u*s.u;
      return {p:{parts:[{label:"小球 m",col:COL.A,val:p1,mass:m},{label:"台車 M",col:COL.B,val:p2,mass:M}],total:p1+p2},
              e:{parts:[{label:"小球の K",col:COL.A,val:K1},{label:"台車の K",col:COL.B,val:K2},
                        {label:"ばねの弾性エネルギー",col:COL.U,val:U}],total:K1+K2+U}};},
    events:[
      {t0:0.02,t1:T/4,col:COL.inner,bub:"内力！\n（ばねの弾性力）",
       text:"ばねは 2 本あるので、弾性力は<b>全部で 4 つ</b>（左のばねが小球と左の壁を引き、右のばねが小球と右の壁を押す）。<b>同じばねの両端にはたらく 2 力は大きさが等しく向きが逆</b>だが、$k_1 \\ne k_2$ なので左右のばねの力の大きさはちがう。4 つとも<b>内力</b>である。床はなめらかで水平方向の外力はないので、運動量の総和ははじめの $0$ のまま。したがって<b>重心は動かない</b>。",
       at:(s)=>[s.xM, 3.46]},
      {t0:T/4,t1:tEnd,bubT1:T/4+0.5,col:COL.C,bub:"重心は動かない",
       text:"小球が右へ動けば台車は左へ動く。$m v + M V = 0$ が保たれるので $|V|=\\dfrac{m}{M}|v|$。ばねの弾性力は<b>保存力</b>だから、力学的エネルギーの総和も一定である。",
       at:(s)=>[s.xM, 3.46]}
    ]
  };
}

/* =======================================================================
   問12 : 壁にばねでつながれた台車 A に、台車 B が弾性衝突する
   ======================================================================= */
function SC12(){
  const m=1, k=50, v0=2.0, w=0.72, h=0.44, rw=0.11, yb=2*rw, hh=yb+h;
  const Xw=6.05, xA0=5.10, xB0=3.30;
  const DT=0.22, omc=Math.PI/DT, kc=(m/2)*omc*omc;
  const t1=(xA0-w-xB0)/v0;
  const om=Math.sqrt(k/m), Tq=Math.PI/om;      // A がばねで往復する時間（半周期）
  const t2=t1+DT+Tq, t3=t2+DT;
  const tMax=t1+DT+Tq/2, tEnd=t3+1.15;
  const xB0f=xA0-w;                            // 接触中の B の位置
  const XG0=(xA0+xB0f)/2;
  let DX12=0;
  const st=(t)=>{
    if(t<t1) return {xA:xA0, xB:xB0f-v0*(t1-t), vA:0, vB:v0, u:0, contact:false, def:0, ph:0};
    if(t<t1+DT){                                // 1 回目の衝突（この間だけは内力だけ）
      const tau=t-t1, du=v0*Math.cos(omc*tau);
      return {xA:xA0, xB:xB0f, vA:v0/2-du/2, vB:v0/2+du/2, u:0, contact:true,
              def:(v0/omc)*Math.sin(omc*tau), ph:1};
    }
    if(t<t2){                                   // A がばねを縮めて戻ってくる
      const tau=t-t1-DT, u=(v0/om)*Math.sin(om*tau);
      return {xA:xA0+u, xB:xB0f, vA:v0*Math.cos(om*tau), vB:0, u, contact:false, def:0, ph:2};
    }
    if(t<t3){                                   // 2 回目の衝突
      const tau=t-t2, du=v0*Math.cos(omc*tau);
      return {xA:xA0, xB:xB0f, vA:-v0/2-du/2, vB:-v0/2+du/2, u:0, contact:true,
              def:(v0/omc)*Math.sin(omc*tau), ph:3};
    }
    return {xA:xA0, xB:xB0f-v0*(t-t3), vA:0, vB:-v0, u:0, contact:false, def:0, ph:4};
  };
  return {
    id:"q2", xr:[1.62,6.66], world:{x0:2.55,x1:6.45,y0:-1.45,y1:2.85}, minPxPerM:76, maxH:306, tEnd, springE:true,
    figWorld:{x0:2.60,x1:6.40,y0:-0.30,y1:1.75}, figH:200,
    totalOffset:false, showVG:true, cmFrame:true,
    assume:'数値は $m=1.0$ kg（A・B とも同じ質量）、$v_0=2.0$ m/s、ばね定数 $k=50$ N/m、衝突は弾性衝突（接触時間 $\\Delta t=0.22$ s）として計算。床はなめらか。',
    slowmo:{label:'1 回目の衝突の瞬間', t0:Math.max(0,t1-0.05), t1:t1+DT+0.10, k:0.10},
    snaps:[{label:"(a) 衝突直前",t:Math.max(0,t1-0.10)},
           {label:"衝突直後（B は静止）",t:t1+DT+0.02},
           {label:"(b) ばねが最も縮んだとき",t:tMax}],
    st,
    preBubbles(s){ return [{x:s.xA,y:hh+1.30,text:"静止 v=0",col:COL.A}]; },
    draw(P,s,t,o){
      const XG=(s.xA+s.xB)/2, VG=(s.vA+s.vB)/2;
      DX12 = o.cm ? (XG-XG0) : 0;
      const xA=s.xA-DX12, xB=s.xB-DX12, XwD=Xw-DX12;
      const vA=o.cm? s.vA-VG : s.vA, vB=o.cm? s.vB-VG : s.vB;
      P.ground(0,o.figure||o.snap?2.57:1.64,6.43,null, o.cm? -DX12*P.s : 0);
      if(o.cm) P.jtextW(2.60,-1.30,"■ 重心とともに動く観測者から見た運動（グラフは地面から見た値）",{size:10.5,col:"#7a5aa8",bold:true});
      else P.jtextW(2.63,2.70,"床はなめらか",{size:11,col:"#aab3bd",cap:1});
      P.wall(XwD,0,1.60,1);
      P.spring(xA+w/2,yb+h*0.55,XwD,yb+h*0.55,8,6,"#0f7a5a",2);
      if(!o.started) P.jtextW((xA+w/2+XwD)/2,hh+0.24,"ばね",{size:11.5,col:"#0f7a5a",align:"center",bold:true});
      P.cartW(xB,0,w,h,rw,"#fff",COL.ink,2.2);
      P.cartW(xA,0,w,h,rw,"#fff",COL.ink,2.2);
      if(o.figure){ P.jtextW(xA,yb+h*0.45,"A",{size:12,col:COL.A,align:"center",bold:true});
        P.jtextW(xB,yb+h*0.45,"B",{size:12,col:COL.B,align:"center",bold:true}); }
      if(!o.figure && !o.snap){
        const xg=XG-DX12;
        P.c.save(); P.c.strokeStyle="#e6b0b0"; P.c.setLineDash([3,3]); P.c.lineWidth=1;
        P.c.beginPath(); P.c.moveTo(P.X(xg),P.Y(0)); P.c.lineTo(P.X(xg),P.Y(-0.56)); P.c.stroke(); P.c.restore();
        P.observer(xg,-0.94,"重心系の観測者","#7a5aa8");
        P.jtextW(xg+0.16,-0.30,"重心",{size:10.5,col:"#c0392b"});
      }
      if(o.labels){ P.mtextW(xA,hh+0.98,"A:m",{size:15,align:"center",col:COL.A});
        P.mtextW(xB,hh+0.98,"B:m",{size:15,align:"center",col:COL.B}); }
      vArrow(P,xA,hh+0.26,vA,26,"v_A",COL.A,0,true);
      vArrow(P,xB,hh+0.26,vB,26,"v_B",COL.B,0,true);
      if(o.inner!==false && s.contact){
        const F=kc*s.def, L=Math.max(24,Math.min(56,Math.abs(F)*2.6)), xc=(xA+xB)/2, yF=yb+h*0.58;
        P.arrowPx(xc,yF,-L,0,COL.iB,3.0,11);
        P.arrowPx(xc,yF, L,0,COL.iA,3.0,11);
        const dw=L*P.k/(2*P.s)+0.10;
        P.mtextW(xc-dw,yF+0.34,"F",{col:COL.iB,size:14,align:"center"});
        P.mtextW(xc+dw,yF+0.34,"F",{col:COL.iA,size:14,align:"center"});
        P.c.save(); P.c.beginPath(); P.c.arc(P.X(xc),P.Y(yF),4.2,0,7); P.c.fillStyle=COL.inner; P.c.fill(); P.c.restore();
        P.jtextW(2.58,-0.42,"内力（作用・反作用）",{size:10.5,col:COL.inner});
      }
      if(o.inner!==false && !s.contact && Math.abs(s.u)>0.02){
        const F=-k*s.u, L=Math.abs(F)*1.3*(F>=0?1:-1);
        P.arrowPx(xA+w/2,yb+h*0.58,L,0,COL.ext,2.8,11);
        P.mtextW(xA+w/2+L*P.k/(2*P.s),yb+h*0.58+0.30,"F",{col:COL.ext,size:14,align:"center"});
        P.jtextW(XwD-0.95,hh+0.66,"外力（壁からの力）",{size:10.5,col:COL.ext,align:"center"});
      }
      if(o.allForces){
        mgArrow(P,xA+3/P.s,yb+h/2,m,3.0,"mg"); NArrow(P,xA,0,m*G,3.0,"N",-10);
        mgArrow(P,xB+3/P.s,yb+h/2,m,3.0,"mg"); NArrow(P,xB,0,m*G,3.0,"N",-10);
      }
    },
    readout(s,t){ return [{k:MV("v","A"),v:fmt(s.vA,2),u:"m/s"},{k:MV("v","B"),v:fmt(s.vB,2),u:"m/s"},
      {k:"運動量 "+MV("p")+" の和",v:fmt(m*(s.vA+s.vB),2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*(s.vA*s.vA+s.vB*s.vB)+.5*k*s.u*s.u+.5*kc*s.def*s.def,2),u:"J",wide:1}];},
    q(s){ const pA=m*s.vA,pB=m*s.vB,KA=.5*m*s.vA*s.vA,KB=.5*m*s.vB*s.vB;
      const U=.5*k*s.u*s.u+.5*kc*s.def*s.def;
      return {p:{parts:[{label:"A",col:COL.A,val:pA,mass:m},{label:"B",col:COL.B,val:pB,mass:m}],total:pA+pB},
              e:{parts:[{label:"A の K",col:COL.A,val:KA},{label:"B の K",col:COL.B,val:KB},
                        {label:"ばね（と変形）の弾性エネルギー",col:COL.U,val:U}],total:KA+KB+U}};},
    events:[
      {t0:t1,t1:t1+DT,col:COL.inner,bub:"この一瞬だけは内力だけ",
       text:"衝突の瞬間だけを見れば、はたらくのは A と B が押し合う<b>内力</b>だけ（ばねはまだ自然長で力は $0$）。だからこの一瞬では運動量は保存され、同質量の弾性衝突なので<b>速度が入れかわる</b>。",
       at:(s)=>[(s.xA+s.xB)/2-DX12, hh+1.42]},
      {t0:t1+DT,t1:t2,col:COL.ext,bub:"外力！\n（壁がばねを通しておよぼす力）",
       text:"A がばねを縮め始めると、<b>壁</b>がばねを通して系に力をおよぼす。これは<b>外力</b>だから、(a) から (b) までを通して見ると運動量の総和は保存されない（$mv_0 \\to 0$）。いっぽうばねの弾性力は<b>保存力</b>で床もなめらかなので、力学的エネルギーの総和は保存される。",
       at:(s)=>[s.xA-DX12, hh+1.42]},
      {t0:t2,t1:tEnd,bubT1:t2+0.6,col:COL.C,bub:"はね返されて B が戻っていく",
       text:"ばねが A を押し返し、A はふたたび B に衝突して静止する。B は速さ $v_0$ で逆向きに走り去る。運動量の総和は $+mv_0 \\to -mv_0$ と<b>向きが逆になった</b>。壁（＝地球）が外力の力積を与えたからである。力学的エネルギーは最初から最後まで一定。",
       at:(s)=>[s.xB-DX12, hh+1.42]}
    ]
  };
}

/* =======================================================================
   問13 : 上から落ちてきた小球が、自由に動ける斜め台の斜面ではね返る
   ======================================================================= */
function SC13(){
  const m=1, M=3, v0=4.0, e=1.0, th=Math.PI/6;        // 傾角 30°、はねかえり係数 1（弾性衝突）
  const sn=Math.sin(th), cs=Math.cos(th);
  const J=(1+e)*v0*cs/(1/m+sn*sn/M);                  // 真下向きに落ちてきた場合
  const vx1=-J*sn/m, vy1=-v0+J*cs/m, Vx1=J*sn/M;
  const h=1.10, bs=h/Math.tan(th), r=0.20, Xw0=4.05;
  const f=0.55, Cx=Xw0+f*bs, Cy=f*h;
  const bxC=Cx-r*sn, byC=Cy+r*cs;
  const tHit=v0/G, DT=0.05;
  const y0=byC+0.5*G*tHit*tHit;
  const bxE=bxC, byE=byC, XwE=Xw0;                     // 接触中（Δt）は位置を止めて扱う
  const tL=(vy1+Math.sqrt(vy1*vy1+2*G*(byE-r)))/G;
  const tEnd=tHit+DT+tL*0.97;
  const E0=0.5*m*v0*v0+m*G*(byC-r);
  const E1=0.5*m*(vx1*vx1+vy1*vy1)+0.5*M*Vx1*Vx1+m*G*(byE-r);
  const XG0=(m*bxC+M*(Xw0+bs/2))/(m+M);
  let DX=0;
  const st=(t)=>{
    if(t<tHit){
      return {ph:0, bx:bxC, by:byC+0.5*G*(tHit*tHit-t*t), vbx:0, vby:-G*t, Xw:Xw0, VX:0}; }
    if(t<tHit+DT){ const u=(t-tHit)/DT;
      return {ph:1, u, bx:bxC, by:byC,
              vbx:vx1*u, vby:-v0+(vy1+v0)*u, Xw:Xw0, VX:Vx1*u}; }
    const tau=t-tHit-DT;
    return {ph:2, bx:bxE+vx1*tau, by:byE+vy1*tau-0.5*G*tau*tau,
            vbx:vx1, vby:vy1-G*tau, Xw:XwE+Vx1*tau, VX:Vx1};
  };
  return {
    id:"q3", xr:[2.22,7.42], world:{x0:2.70,x1:7.15,y0:-1.35,y1:2.95}, minPxPerM:62, maxH:305, tEnd,
    totalOffset:false, showVG:true, cmFrame:true, figT:0.004,
    assume:'数値は $m=1.0$ kg（小球）、$M=3.0$ kg（斜め台）、$\\theta=30^\\circ$、'+
           '落とす高さ $0.82$ m（斜面に当たる直前の速さ $v_0=4.0$ m/s）、斜面に垂直な向きのはねかえり係数 $e=1$ として計算。床も斜面もなめらか。',
    slowmo:{label:'衝突の瞬間', t0:Math.max(0,tHit-0.06), t1:tHit+DT+0.10, k:0.08},
    snaps:[{label:"(a) 小球が最初の高さにあるとき",t:0.004},
           {label:"衝突中（床から力積を受ける）",t:tHit+DT*0.5},
           {label:"(b) はね返った直後",t:tHit+DT+0.01}],
    st,
    preBubbles(s){ return [{x:s.Xw+bs+0.60,y:h*0.55+0.80,text:"静止 V=0",col:COL.B},
                           {x:bxC-0.05,y:y0+0.34,text:"静かに放す",col:COL.A}]; },
    draw(P,s,t,o){
      const XG=(m*s.bx+M*(s.Xw+bs/2))/(m+M);
      DX = o.cm ? (XG-XG0) : 0;
      const bx=s.bx-DX, Xw=s.Xw-DX;
      const VG=(m*s.vbx+M*s.VX)/(m+M);
      const vbx=o.cm? s.vbx-VG : s.vbx, VX=o.cm? s.VX-VG : s.VX;
      P.ground(0,o.figure||o.snap?2.72:2.24,o.figure||o.snap?7.13:7.40, null, o.cm? -DX*P.s : 0);
      P.jtextW(2.76,2.46,"床も斜面もなめらか",{size:11,col:"#aab3bd",cap:1});
      if(o.figure){                                    // 落ちてきた道すじ（破線）
        P.c.save(); P.c.strokeStyle="#c9d6e4"; P.c.setLineDash([4,4]); P.c.lineWidth=1.2;
        P.c.beginPath(); P.c.moveTo(P.X(bxC),P.Y(y0)); P.c.lineTo(P.X(bxC),P.Y(byC)); P.c.stroke(); P.c.restore();
      }
      P.poly([[Xw,0],[Xw+bs,0],[Xw+bs,h]],"#f4f7fa",COL.ink,2.2);
      P.ball(bx,s.by,r,"#fff",COL.ink,2.2);
      if(o.labels){ P.mtextW(bx-0.34,s.by+0.02,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(Xw+bs*0.74,h*0.22,"M",{size:15,align:"center",col:COL.B}); }
      if(!o.snap && !o.figure) P.jtextW(Xw+bs*0.55,h*0.42,"θ=30°",{size:10.5,col:"#8b96a2"});
      { const VS=17, dx=vbx*VS, dy=-s.vby*VS, len=Math.hypot(dx,dy);
        if(len>5){
          if(s.ph<=0){ const y1=s.by+r+len/P.s;
            P.arrowPx(bx,y1,0,len,COL.A,2.6,13,"vel");
            P.mtextW(bx-0.28,y1-0.10,"v_0",{col:COL.A,size:14,align:"center"});
          } else P.vec(bx,s.by,dx,dy,COL.A,"v'",{off:12,lw:2.6,head:13,tick:"vel"});
        } }
      vArrow(P,Xw+bs+0.58,h*0.55,VX,26,"V",COL.B,0,true);
      if(!o.figure && !o.snap){
        const xg=XG-DX;
        P.c.save(); P.c.strokeStyle="#e6b0b0"; P.c.setLineDash([3,3]); P.c.lineWidth=1;
        P.c.beginPath(); P.c.moveTo(P.X(xg),P.Y(0)); P.c.lineTo(P.X(xg),P.Y(-0.56)); P.c.stroke(); P.c.restore();
        P.observer(xg,-0.94,"重心系の観測者","#7a5aa8");
        P.jtextW(xg+0.16,-0.30,"重心",{size:10.5,col:"#c0392b"});
        if(o.cm) P.jtextW(2.76,-1.24,"■ 重心とともに動く観測者から見た運動（グラフは地面から見た値）",{size:10.5,col:"#7a5aa8",bold:true});
      }
      if(o.inner!==false && s.ph===1){
        const L=48, ux=-sn, uy=cs;
        P.arrowPx(bxC-DX,byC-r*0.1, L*ux,-L*uy,COL.iA,3.0,11);
        P.arrowPx(bxC-DX,byC-r*0.1,-L*ux, L*uy,COL.iB,3.0,11);
        P.c.save(); P.c.beginPath(); P.c.arc(P.X(bxC-DX),P.Y(byC-r*0.1),4.5,0,7); P.c.fillStyle=COL.inner; P.c.fill(); P.c.restore();
        P.jtextW(bxC-DX-0.55,byC+0.80,"内力（斜面に垂直）",{size:10.5,col:COL.inner,align:"center"});
        NArrow(P,Xw+bs*0.34,0,J/DT*cs+M*G,L/(J/DT),"N",-10);      // 床の力＝内力の鉛直成分＋Mg（内力と同じ縮尺）
        P.jtextW(Xw+bs*0.34,-0.52,"外力（床から）",{size:10.5,col:COL.N,align:"center"});
      }
      if(o.allForces && s.ph!==1){
        mgArrow(P,bx+3/P.s,s.by,m,1.9,"mg");
        mgArrow(P,Xw+bs*0.74,h*0.30,M,1.9,"Mg");
        NArrow(P,Xw+bs*0.74,0,M*G,1.9,"N",-10);
      }
    },
    readout(s,t){ return [{k:MV("v","x"),v:fmt(s.vbx,2),u:"m/s"},{k:MV("v","y"),v:fmt(s.vby,2),u:"m/s"},
      {k:"合計 "+MV("p","x"),v:fmt(m*s.vbx+M*s.VX,2),u:"kg·m/s",wide:1},
      {k:"合計 "+MV("p","y"),v:fmt(m*s.vby,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(this.q(s).e.total,2),u:"J",wide:1}];},
    q(s){ const p1=m*s.vbx, p2=M*s.VX;
      const K1=.5*m*(s.vbx*s.vbx+s.vby*s.vby), K2=.5*M*s.VX*s.VX, U=m*G*(s.by-r);
      const D=(s.ph===1)?Math.max(0,(E0+(E1-E0)*s.u)-K1-K2-U):0;
      return {p:{parts:[{label:"小球の p_x",col:COL.A,val:p1,mass:m},{label:"台の p_x",col:COL.B,val:p2,mass:M}],
                 total:p1+p2, ylabel:"合計 p_y", ytotal:m*s.vby},
              e:{parts:[{label:"小球の K",col:COL.A,val:K1},{label:"台の K",col:COL.B,val:K2},
                        {label:"重力の位置エネルギー",col:COL.U,val:U},
                        {label:"接触中の変形のエネルギー",col:COL.lost,val:D}],total:K1+K2+U+D}};},
    events:[
      {t0:tHit,t1:tHit+DT+0.25,col:COL.N,bub:"外力！\n（床からの垂直抗力）",
       text:"2 物体の間ではたらくのは<b>斜面に垂直な抗力（内力）</b>だけ。いっぽう床は台に<b>鉛直上向きの大きな垂直抗力</b>をおよぼす。これは外力なので鉛直方向の運動量は保存されない。<b>水平方向には外力がない</b>ので、水平成分の和ははじめの $0$ のまま保存される。",
       at:(s)=>[s.Xw-DX+bs*0.35, h+0.95]},
      {t0:tHit+DT+0.25,t1:tEnd,bubT1:tHit+DT+0.9,col:COL.U,bub:"力学的エネルギーは保存",
       text:"斜面も床もなめらかで、はねかえり係数は $e=1$（弾性衝突）。非保存力の仕事はないので、<b>力学的エネルギーの総和は最初から最後まで一定</b>である。「水平方向の運動量しか保存されない」ことと「エネルギーは保存される」ことは<b>別の話</b>である。",
       at:(s)=>[s.Xw-DX+bs*0.5, h+0.65]}
    ]
  };
}

/* =======================================================================
   問14 : ストッパーで固定された斜め台に、上から小球が落ちてはね返る
   ======================================================================= */
function SC14(){
  const m=1, M=3, v0=4.0, e=1.0, th=Math.PI/6;
  const sn=Math.sin(th), cs=Math.cos(th);
  const J=(1+e)*m*v0*cs;                      // 台は固定（M→∞ とみなす）
  const vx1=-J*sn/m, vy1=-v0+J*cs/m;
  const h=1.10, bs=h/Math.tan(th), r=0.20, Xw=4.05;
  const f=0.55, Cx=Xw+f*bs, Cy=f*h;
  const bxC=Cx-r*sn, byC=Cy+r*cs;
  const tHit=v0/G, DT=0.05;
  const y0=byC+0.5*G*tHit*tHit;
  const tL=(vy1+Math.sqrt(vy1*vy1+2*G*(byC-r)))/G;
  const tEnd=tHit+DT+tL*0.97;
  const E0=0.5*m*v0*v0+m*G*(byC-r);
  const E1=0.5*m*(vx1*vx1+vy1*vy1)+m*G*(byC-r);
  const XG0=(m*bxC+M*(Xw+bs/2))/(m+M);
  let DX14=0;
  const st=(t)=>{
    if(t<tHit) return {ph:0, bx:bxC, by:byC+0.5*G*(tHit*tHit-t*t), vbx:0, vby:-G*t, VX:0};
    if(t<tHit+DT){ const u=(t-tHit)/DT;
      return {ph:1, u, bx:bxC, by:byC, vbx:vx1*u, vby:-v0+(vy1+v0)*u, VX:0}; }
    const tau=t-tHit-DT;
    return {ph:2, bx:bxC+vx1*tau, by:byC+vy1*tau-0.5*G*tau*tau, vbx:vx1, vby:vy1-G*tau, VX:0};
  };
  return {
    id:"q4", xr:[1.70,7.15], world:{x0:2.70,x1:7.15,y0:-1.35,y1:2.95}, minPxPerM:62, maxH:305, tEnd,
    totalOffset:false, showVG:true, cmFrame:true, figT:0.004,
    assume:'数値は $m=1.0$ kg（小球）、$M=3.0$ kg（斜め台・ストッパーで固定）、$\\theta=30^\\circ$、'+
           '落とす高さ $0.82$ m（斜面に当たる直前の速さ $v_0=4.0$ m/s）、はねかえり係数 $e=1$ として計算。斜面はなめらか。',
    slowmo:{label:'衝突の瞬間', t0:Math.max(0,tHit-0.06), t1:tHit+DT+0.10, k:0.08},
    snaps:[{label:"(a) 小球が最初の高さにあるとき",t:0.004},
           {label:"衝突中（ストッパーが台を止める）",t:tHit+DT*0.5},
           {label:"(b) はね返った直後",t:tHit+DT+0.01}],
    st,
    preBubbles(s){ return [{x:Xw+bs+0.70,y:h*0.55+0.80,text:"固定されて動かない",col:COL.B},
                           {x:bxC-0.05,y:y0+0.34,text:"静かに放す",col:COL.A}]; },
    draw(P,s,t,o){
      const XG=(m*s.bx+M*(Xw+bs/2))/(m+M), VG=(m*s.vbx)/(m+M);
      DX14 = o.cm ? (XG-XG0) : 0;
      const bx=s.bx-DX14, XwD=Xw-DX14;
      const vbx=o.cm? s.vbx-VG : s.vbx;
      P.ground(0,o.figure||o.snap?2.72:1.72,7.13, null, o.cm? -DX14*P.s : 0);
      if(o.cm) P.jtextW(2.76,-1.24,"■ 重心とともに動く観測者から見た運動（グラフは地面から見た値）",{size:10.5,col:"#7a5aa8",bold:true});
      else P.jtextW(2.76,2.46,"斜面はなめらか。台はストッパーで固定",{size:11,col:"#aab3bd",cap:1});
      if(o.figure){
        P.c.save(); P.c.strokeStyle="#c9d6e4"; P.c.setLineDash([4,4]); P.c.lineWidth=1.2;
        P.c.beginPath(); P.c.moveTo(P.X(bxC),P.Y(y0)); P.c.lineTo(P.X(bxC),P.Y(byC)); P.c.stroke(); P.c.restore();
      }
      P.poly([[XwD,0],[XwD+bs,0],[XwD+bs,h]],"#f4f7fa",COL.ink,2.2);
      P.rectW(XwD-0.20,0,0.20,0.36,"#222","#222",1.5,1);
      P.rectW(XwD+bs,0,0.20,0.36,"#222","#222",1.5,1);
      if(!o.snap) P.jtextW(XwD+bs+0.26,0.18,"ストッパー",{size:10.5,col:"#5b6672"});
      P.ball(bx,s.by,r,"#fff",COL.ink,2.2);
      if(o.labels){ P.mtextW(bx-0.34,s.by+0.02,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(XwD+bs*0.74,h*0.22,"M",{size:15,align:"center",col:COL.B}); }
      if(!o.snap && !o.figure) P.jtextW(XwD+bs*0.55,h*0.42,"θ=30°",{size:10.5,col:"#8b96a2"});
      { const VS=17, dx=vbx*VS, dy=-s.vby*VS, len=Math.hypot(dx,dy);
        if(len>5){
          if(s.ph<=0){ const y1=s.by+r+len/P.s;
            P.arrowPx(bx,y1,0,len,COL.A,2.6,13,"vel");
            P.mtextW(bx-0.28,y1-0.10,"v_0",{col:COL.A,size:14,align:"center"});
          } else P.vec(bx,s.by,dx,dy,COL.A,"v'",{off:12,lw:2.6,head:13,tick:"vel"});
        } }
      if(!o.figure && !o.snap){
        const xg=XG-DX14;
        P.c.save(); P.c.strokeStyle="#e6b0b0"; P.c.setLineDash([3,3]); P.c.lineWidth=1;
        P.c.beginPath(); P.c.moveTo(P.X(xg),P.Y(0)); P.c.lineTo(P.X(xg),P.Y(-0.56)); P.c.stroke(); P.c.restore();
        P.observer(xg,-0.94,"重心系の観測者","#7a5aa8");
        P.jtextW(xg+0.16,-0.30,"重心",{size:10.5,col:"#c0392b"});
      }
      if(o.inner!==false && s.ph===1){
        const L=48, ux=-sn, uy=cs;
        P.arrowPx(bxC-DX14,byC-r*0.1, L*ux,-L*uy,COL.iA,3.0,11);
        P.arrowPx(bxC-DX14,byC-r*0.1,-L*ux, L*uy,COL.iB,3.0,11);
        P.c.save(); P.c.beginPath(); P.c.arc(P.X(bxC-DX14),P.Y(byC-r*0.1),4.5,0,7); P.c.fillStyle=COL.inner; P.c.fill(); P.c.restore();
        P.jtextW(bxC-DX14-0.55,byC+0.80,"内力（斜面に垂直）",{size:10.5,col:COL.inner,align:"center"});
        P.vec(XwD+bs+0.20,0.18,-40,0,COL.ext,"F",{off:11,lw:2.8,head:11});
        P.jtextW(XwD+bs*0.46,-0.52,"外力（ストッパー・床から）",{size:10.5,col:COL.ext,align:"center"});
      }
      if(o.allForces && s.ph!==1){
        mgArrow(P,bx+3/P.s,s.by,m,1.9,"mg");
        mgArrow(P,XwD+bs*0.74,h*0.30,M,1.9,"Mg");
        NArrow(P,XwD+bs*0.74,0,M*G,1.9,"N",-10);
      }
    },
    readout(s,t){ return [{k:MV("v","x"),v:fmt(s.vbx,2),u:"m/s"},{k:MV("v","y"),v:fmt(s.vby,2),u:"m/s"},
      {k:"合計 "+MV("p","x"),v:fmt(m*s.vbx,2),u:"kg·m/s",wide:1},
      {k:"合計 "+MV("p","y"),v:fmt(m*s.vby,2),u:"kg·m/s",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(this.q(s).e.total,2),u:"J",wide:1}];},
    q(s){ const p1=m*s.vbx, p2=0;
      const K1=.5*m*(s.vbx*s.vbx+s.vby*s.vby), K2=0, U=m*G*(s.by-r);
      const D=(s.ph===1)?Math.max(0,(E0+(E1-E0)*s.u)-K1-K2-U):0;
      return {p:{parts:[{label:"小球の p_x",col:COL.A,val:p1,mass:m},{label:"台の p_x",col:COL.B,val:p2,mass:M}],
                 total:p1+p2, ylabel:"合計 p_y", ytotal:m*s.vby},
              e:{parts:[{label:"小球の K",col:COL.A,val:K1},{label:"台の K",col:COL.B,val:K2},
                        {label:"重力の位置エネルギー",col:COL.U,val:U},
                        {label:"接触中の変形のエネルギー",col:COL.lost,val:D}],total:K1+K2+U+D}};},
    events:[
      {t0:tHit,t1:tHit+DT+0.25,col:COL.ext,bub:"外力！\n（ストッパー・床）",
       text:"斜面が小球を押し返すとき、その反作用で台は斜め下に押される。台が動かないのは<b>ストッパーと床（＝地球）</b>が支えているから。これは<b>外力</b>なので、<b>水平方向も鉛直方向も</b>運動量は保存されない（水平は $0 \\to -3.46$、鉛直は $0 \\to +2.0$）。",
       at:(s)=>[Xw-DX14+bs*0.35, h+0.95]},
      {t0:tHit+DT+0.25,t1:tEnd,bubT1:tHit+DT+0.9,col:COL.U,bub:"エネルギーだけは保存",
       text:"斜面はなめらかで、はねかえり係数は $e=1$。ストッパーも床も動かないので<b>外力は仕事をしない</b>。だから<b>運動量はどの方向も保存されないのに、力学的エネルギーは保存される</b>。①と②はまったく別の基準で判断することを、この問題で確かめてほしい。",
       at:(s)=>[Xw-DX14+bs*0.5, h+0.65]}
    ]
  };
}

/* =======================================================================
   問15 : ひもで結ばれた 2 物体が、重心のまわりを等速円運動する（上から見た図）
   ======================================================================= */
function SC15(){
  const m1=1, m2=3, L=2.00, om=2.0;
  const r1=L*m2/(m1+m2), r2=L*m1/(m1+m2);
  const Xc=4.55, Yc=1.95, T=2*Math.PI/om, tEnd=1.25*T;
  const Tn=m1*r1*om*om;                                  // 張力
  const R1=0.24, R2=0.34;
  const st=(t)=>{
    const f=om*t, c=Math.cos(f), s=Math.sin(f);
    return {f, x1:Xc+r1*c, y1:Yc+r1*s, x2:Xc-r2*c, y2:Yc-r2*s,
            v1x:-r1*om*s, v1y:r1*om*c, v2x:r2*om*s, v2y:-r2*om*c};
  };
  return {
    id:"q5", world:{x0:1.95,x1:7.15,y0:-1.30,y1:5.10}, minPxPerM:50, maxH:340, tEnd,
    totalOffset:false, showVG:true, cmFrame:true,
    assume:'数値は $m=1.0$ kg、$M=3.0$ kg、ひもの長さ $L=2.0$ m、角速度 $\\omega=2.0$ rad/s として計算。床はなめらかで、図は真上から見たもの。',
    slowmo:{label:'回りはじめの瞬間', t0:0, t1:0.35, k:0.12},
    snaps:[{label:"(a) はじめの位置",t:0.004},
           {label:"1/4 回転したとき",t:T/4},
           {label:"(b) 半回転したとき",t:T/2}],
    st,
    preBubbles(s){ return [{x:Xc,y:4.02,text:"重心のまわりを等速円運動",col:COL.C}]; },
    draw(P,s,t,o){
      const c=P.c;
      c.save(); c.strokeStyle="#eef1f4"; c.lineWidth=1;
      for(let x=2;x<7.1;x+=1){ c.beginPath(); c.moveTo(P.X(x),P.Y(0.05)); c.lineTo(P.X(x),P.Y(3.85)); c.stroke(); }
      for(let y=0;y<3.9;y+=1){ c.beginPath(); c.moveTo(P.X(2.0),P.Y(y)); c.lineTo(P.X(7.1),P.Y(y)); c.stroke(); }
      c.restore();
      if(o.cm && !o.snap && !o.figure) P.jtextW(2.05,4.92,"■ 重心とともに動く観測者から見た運動（重心の速度は 0 なので見え方は同じ）",{size:10,col:"#7a5aa8",bold:true});
      else P.jtextW(2.05,4.92,"上から見た図（なめらかな水平面）",{size:11,col:"#aab3bd",cap:1});
      /* 円軌道（破線） */
      if(!o.figure){ c.save(); c.strokeStyle="#dfe6ee"; c.setLineDash([4,4]); c.lineWidth=1.2;
        [r1,r2].forEach(r=>{ c.beginPath(); c.arc(P.X(Xc),P.Y(Yc),P.L(r),0,7); c.stroke(); });
        c.restore(); }
      /* ひも */
      P.line(s.x1,s.y1,s.x2,s.y2,"#8a6a3a",2.2);
      if(!o.started) P.jtextW((s.x1+s.x2)/2+0.10,(s.y1+s.y2)/2-0.30,"軽いひも",{size:10.5,col:"#8a6a3a"});
      P.ball(s.x1,s.y1,R1,"#fff",COL.ink,2.2);
      P.ball(s.x2,s.y2,R2,"#fff",COL.ink,2.2);
      if(!o.figure) P.ball(Xc,Yc,0.07,"#e02020","#a01010",1.2);
      if(o.labels){ P.mtextW(s.x1+0.42,s.y1+0.30,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(s.x2-0.50,s.y2+0.38,"M",{size:15,align:"center",col:COL.B}); }
      /* 速度（接線方向） */
      vArrow2(P,s.x1,s.y1,s.v1x,s.v1y,20,"v",COL.A);
      vArrow2(P,s.x2,s.y2,s.v2x,s.v2y,20,"V",COL.B);
      /* 張力（内力・向心方向） */
      if(o.inner!==false){
        const LT=34, ux1=(Xc-s.x1)/r1, uy1=(Yc-s.y1)/r1, px1=-uy1, py1=ux1;
        P.arrowPx(s.x1,s.y1, LT*ux1,-LT*uy1,COL.iA,2.8,10);
        P.arrowPx(s.x2,s.y2,-LT*ux1, LT*uy1,COL.iB,2.8,10);
        P.mtextW(s.x1+ux1*0.34+px1*0.34, s.y1+uy1*0.34+py1*0.34,"T",{col:COL.iA,size:14,align:"center"});
        P.mtextW(s.x2-ux1*0.34+px1*0.34, s.y2-uy1*0.34+py1*0.34,"T",{col:COL.iB,size:14,align:"center"});
        P.jtextW(2.02,-0.40,"ひもの張力（内力）",{size:10.5,col:COL.inner});
      }
      if(!o.figure && !o.snap){
        c.save(); c.strokeStyle="#e6b0b0"; c.setLineDash([3,3]); c.lineWidth=1;
        c.beginPath(); c.moveTo(P.X(Xc),P.Y(Yc)); c.lineTo(P.X(Xc),P.Y(-0.46)); c.stroke(); c.restore();
        P.observer(Xc,-0.86,"重心系の観測者","#7a5aa8");
        P.jtextW(Xc+0.16,-0.24,"重心（動かない）",{size:10.5,col:"#c0392b"});
      }
    },
    readout(s,t){ return [{k:"合計 "+MV("p","x"),v:fmt(m1*s.v1x+m2*s.v2x,2),u:"kg·m/s",wide:1},
      {k:"合計 "+MV("p","y"),v:fmt(m1*s.v1y+m2*s.v2y,2),u:"kg·m/s",wide:1},
      {k:"張力 "+MV("T"),v:fmt(Tn,2),u:"N",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m1*(s.v1x*s.v1x+s.v1y*s.v1y)+.5*m2*(s.v2x*s.v2x+s.v2y*s.v2y),2),u:"J",wide:1}];},
    q(s){ const p1=m1*s.v1x, p2=m2*s.v2x;
      const K1=.5*m1*(s.v1x*s.v1x+s.v1y*s.v1y), K2=.5*m2*(s.v2x*s.v2x+s.v2y*s.v2y);
      return {p:{parts:[{label:"m の p_x",col:COL.A,val:p1,mass:m1},{label:"M の p_x",col:COL.B,val:p2,mass:m2}],
                 total:p1+p2, ylabel:"合計 p_y", ytotal:m1*s.v1y+m2*s.v2y},
              e:{parts:[{label:"m の K",col:COL.A,val:K1},{label:"M の K",col:COL.B,val:K2}],total:K1+K2}};},
    events:[
      {t0:0.05,t1:T/2,col:COL.inner,bub:"内力！\n（ひもの張力）",
       text:"2 物体を引き合うひもの張力は<b>内力</b>で、大きさは等しく向きは逆。面はなめらかなので水平方向の外力はなく、運動量の総和ははじめの $0$ のまま。だから<b>重心は動かない</b>。",
       at:(s)=>[Xc, 4.02]},
      {t0:T/2,t1:tEnd,bubT1:T/2+0.6,col:COL.C,bub:"張力は仕事をしない",
       text:"張力はつねに<b>速度に垂直</b>（向心方向）なので<b>仕事をしない</b>。摩擦もないので、2 物体の運動エネルギーはそれぞれ一定に保たれ、力学的エネルギーの総和も一定である。",
       at:(s)=>[Xc, 4.02]}
    ]
  };
}

/* =======================================================================
   問6 : 互いの万有引力で共通重心のまわりを回る地球と月（重心上の観測者から見る）
   ======================================================================= */
function SC16(){
  const m=1, M=3, L=1.30, om=1.6, V0=0;
  const r1=L*M/(m+M), r2=L*m/(m+M);
  const Gp=om*om*L*L*L/(m+M), U0=-Gp*m*M/L;              // 万有引力の位置エネルギー（一定）
  const T=2*Math.PI/om, tEnd=1.70*T;
  const X0=4.45, Yc=1.85, R1=0.16, R2=0.30;
  const st=(t)=>{
    const f=om*t, c=Math.cos(f), s=Math.sin(f), Xg=X0+V0*t;
    return {f, Xg, x1:Xg+r1*c, y1:Yc+r1*s, x2:Xg-r2*c, y2:Yc-r2*s,
            v1x:V0-r1*om*s, v1y:r1*om*c, v2x:V0+r2*om*s, v2y:-r2*om*c};
  };
  return {
    id:"q6", world:{x0:1.85,x1:7.05,y0:-1.55,y1:4.40}, minPxPerM:56, maxH:340, tEnd,
    figWorld:{x0:3.00,x1:5.90,y0:0.55,y1:3.20}, figH:210,
    eNoteG:"万有引力による位置エネルギーを含む", pUnit:"運動量 p（相対値）", eUnit:"エネルギー E（相対値）",
    totalOffset:false, showVG:true, cmFrame:true,
    assume:'数値は月 $m=1.0$、地球 $M=3.0$（相対値）、中心間の距離 $L=1.3$、角速度 $\\omega=1.6$ として計算。まわりに他の天体はなく、図は<b>共通重心上の観測者</b>から見たものである。',
    slowmo:{label:'動きはじめ', t0:0, t1:0.35, k:0.12},
    snaps:[{label:"(a) はじめの位置",t:0.004},
           {label:"1/4 回転したとき",t:T/4},
           {label:"(b) 半回転したとき",t:T/2}],
    st,
    follow(s){ return s.Xg; },
    preBubbles(s){ return [{x:s.Xg,y:3.36,text:"まわりに他の天体はない",col:COL.C}]; },
    draw(P,s,t,o){
      const c=P.c, DX=o.cm?(s.Xg-X0):0;
      const x1=s.x1-DX, x2=s.x2-DX, Xg=s.Xg-DX;
      const v1x=o.cm? s.v1x-V0 : s.v1x, v2x=o.cm? s.v2x-V0 : s.v2x;
      /* 星（背景） */
      c.save(); c.fillStyle="#dfe6ee";
      for(let i=0;i<34;i++){ const sx=1.4+((i*2.713)%6.1), sy=-0.9+((i*1.517)%4.7);
        const X=P.X(sx-DX*0.35), Y=P.Y(sy); c.beginPath(); c.arc(X,Y,1.5,0,7); c.fill(); }
      c.restore();
      P.jtextW(1.90,4.22,"宇宙空間（まわりに他の天体はない）",{size:11,col:"#aab3bd",cap:1});
      if(!o.figure){ c.save(); c.strokeStyle="#dfe6ee"; c.setLineDash([4,4]); c.lineWidth=1.2;
        [r1,r2].forEach(r=>{ c.beginPath(); c.arc(P.X(Xg),P.Y(Yc),P.L(r),0,7); c.stroke(); }); c.restore(); }
      P.ball(x2,s.y2,R2,"#8fb6e0","#2c5f96",2.2);
      P.ball(x1,s.y1,R1,"#d9d9d9","#8b96a2",2.2);
      if(!o.figure) P.ball(Xg,Yc,0.06,"#e02020","#a01010",1.2);
      if(o.labels){ P.mtextW(x1+0.34,s.y1+0.26,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(x2-0.44,s.y2-0.30,"M",{size:15,align:"center",col:COL.B}); }
      if(!o.snap){ P.jtextW(x1-0.34,s.y1-0.10,"月",{size:10.5,col:"#5b6672",align:"center"});
        P.jtextW(x2+0.52,s.y2+0.30,"地球",{size:10.5,col:"#2c5f96",align:"center"}); }
      vArrow2(P,x1,s.y1,v1x,s.v1y,22,"v",COL.A);
      vArrow2(P,x2,s.y2,v2x,s.v2y,22,"V",COL.B);
      if(o.inner!==false){
        const LT=32, ux=(Xg-x1)/r1, uy=(Yc-s.y1)/r1, pxu=-uy, pyu=ux;
        P.arrowPx(x1,s.y1, LT*ux,-LT*uy,COL.iA,2.8,10);
        P.arrowPx(x2,s.y2,-LT*ux, LT*uy,COL.iB,2.8,10);
        P.mtextW(x1+ux*0.30+pxu*0.30, s.y1+uy*0.30+pyu*0.30,"F",{col:COL.iA,size:14,align:"center"});
        P.mtextW(x2-ux*0.30+pxu*0.30, s.y2-uy*0.30+pyu*0.30,"F",{col:COL.iB,size:14,align:"center"});
        P.jtextW(Xg,0.30,"万有引力（内力）",{size:10.5,col:COL.inner,align:"center"});
      }
      if(!o.figure && !o.snap){
        c.save(); c.strokeStyle="#e6b0b0"; c.setLineDash([3,3]); c.lineWidth=1;
        c.beginPath(); c.moveTo(P.X(Xg),P.Y(Yc-0.42)); c.lineTo(P.X(Xg),P.Y(-0.46)); c.stroke(); c.restore();
        P.observer(Xg,-0.86,"共通重心上の観測者","#7a5aa8");
        P.jtextW(Xg+0.16,-0.24,"共通重心（静止して見える）",{size:10.5,col:"#c0392b"});
        if(o.cm) P.jtextW(1.90,-1.42,"■ 重心とともに動く観測者から見た運動（重心は静止しているので見え方は同じ）",{size:10,col:"#7a5aa8",bold:true});
      }
    },
    readout(s,t){ return [{k:"合計 "+MV("p","x"),v:fmt(m*s.v1x+M*s.v2x,2),u:"",wide:1},
      {k:"合計 "+MV("p","y"),v:fmt(m*s.v1y+M*s.v2y,2),u:"",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*(s.v1x*s.v1x+s.v1y*s.v1y)+.5*M*(s.v2x*s.v2x+s.v2y*s.v2y)+U0,2),u:"",wide:1}];},
    q(s){ const p1=m*s.v1x, p2=M*s.v2x;
      const K1=.5*m*(s.v1x*s.v1x+s.v1y*s.v1y), K2=.5*M*(s.v2x*s.v2x+s.v2y*s.v2y);
      return {p:{parts:[{label:"月の p_x",col:COL.A,val:p1,mass:m},{label:"地球の p_x",col:COL.B,val:p2,mass:M}],
                 total:p1+p2, ylabel:"合計 p_y", ytotal:m*s.v1y+M*s.v2y},
              e:{parts:[{label:"月の K",col:COL.A,val:K1},{label:"地球の K",col:COL.B,val:K2},
                        {label:"万有引力の位置エネルギー",col:COL.U,val:U0}],total:K1+K2+U0}};},
    events:[
      {t0:0.05,t1:T/2,col:COL.inner,bub:"内力！\n（万有引力）",
       text:"地球と月が引き合う万有引力は<b>内力</b>（作用・反作用）。まわりに他の天体がないので<b>外力は 0</b>。したがって運動量の総和は変わらず、<b>重心は等速直線運動</b>を続ける。",
       at:(s)=>[s.Xg, 3.36]},
      {t0:T/2,t1:tEnd,bubT1:T/2+0.7,col:COL.C,bub:"万有引力は保存力",
       text:"万有引力は<b>保存力</b>である。円軌道なので中心間の距離は一定に保たれ、位置エネルギーも一定。2 物体の運動エネルギーの和も一定なので、力学的エネルギーの総和は保存される。",
       at:(s)=>[s.Xg, 3.36]}
    ]
  };
}

/* =======================================================================
   問17 : 太陽のまわりを公転する「地球と月」の 2 物体系
   ======================================================================= */
function SC17(){
  const m=1, M=3, L=0.85, om=5.2;                        // 地球–月
  const R=1.70, OM=1.05;                                  // 太陽まわりの公転
  const r1=L*M/(m+M), r2=L*m/(m+M);
  const Gp=om*om*L*L*L/(m+M), U0=-Gp*m*M/L;
  const Sx=4.55, Sy=1.45, Rs=0.40;
  const Tp=2*Math.PI/OM, tEnd=1.05*Tp;
  const Usun=-2.4;                                        // 太陽との位置エネルギー（円軌道なので一定）
  const st=(t)=>{
    const Ph=OM*t, f=om*t;
    const Xg=Sx+R*Math.cos(Ph), Yg=Sy+R*Math.sin(Ph);
    const Vgx=-R*OM*Math.sin(Ph), Vgy=R*OM*Math.cos(Ph);
    const c=Math.cos(f), s=Math.sin(f);
    return {Ph, Xg, Yg, Vgx, Vgy,
            x1:Xg+r1*c, y1:Yg+r1*s, x2:Xg-r2*c, y2:Yg-r2*s,
            v1x:Vgx-r1*om*s, v1y:Vgy+r1*om*c, v2x:Vgx+r2*om*s, v2y:Vgy-r2*om*c};
  };
  return {
    id:"q7", world:{x0:1.65,x1:7.45,y0:-2.10,y1:4.55}, minPxPerM:46, maxH:352, tEnd,
    eNoteG:"万有引力による位置エネルギーを含む", pUnit:"運動量 p（相対値）", eUnit:"エネルギー E（相対値）",
    totalOffset:false, showVG:true, cmFrame:true,
    assume:'数値は月 $m=1.0$、地球 $M=3.0$（相対値）、公転半径 $R=1.70$、公転の角速度 $\\Omega=1.05$、地球–月の角速度 $\\omega=5.2$ として計算。軌道はどちらも円とする。',
    slowmo:{label:'動きはじめ', t0:0, t1:0.35, k:0.12},
    snaps:[{label:"(a) はじめの位置",t:0.004},
           {label:"1/4 公転したとき",t:Tp/4},
           {label:"(b) 半分公転したとき",t:Tp/2}],
    st,
    preBubbles(s){ return [{x:2.85,y:3.85,text:"太陽が外から引く（外力）",col:COL.ext}]; },
    draw(P,s,t,o){
      const c=P.c, DXx=o.cm?(s.Xg-Sx):0, DXy=o.cm?(s.Yg-Sy):0;
      const x1=s.x1-DXx, y1=s.y1-DXy, x2=s.x2-DXx, y2=s.y2-DXy, Xg=s.Xg-DXx, Yg=s.Yg-DXy;
      c.save(); c.fillStyle="#dfe6ee";
      for(let i=0;i<30;i++){ const sx=1.8+((i*2.913)%5.5), sy=-1.1+((i*1.717)%5.2);
        c.beginPath(); c.arc(P.X(sx),P.Y(sy),1.5,0,7); c.fill(); }
      c.restore();
      P.jtextW(4.95,4.42,"太陽のまわりを公転する地球と月",{size:11,col:"#aab3bd",cap:1});
      if(!o.figure){ c.save(); c.strokeStyle="#e6dfc8"; c.setLineDash([5,5]); c.lineWidth=1.3;
        c.beginPath(); c.arc(P.X(Sx-DXx),P.Y(Sy-DXy),P.L(R),0,7); c.stroke(); c.restore(); }
      /* 太陽 */
      P.ball(Sx-DXx,Sy-DXy,Rs,"#ffcf5a","#e0a11a",2.2);
      if(!o.snap) P.jtextW(Sx-DXx,Sy-DXy-Rs-0.28,"太陽",{size:11,col:"#c2700f",align:"center"});
      if(!o.figure){ c.save(); c.strokeStyle="#dfe6ee"; c.setLineDash([3,3]); c.lineWidth=1;
        c.beginPath(); c.arc(P.X(Xg),P.Y(Yg),P.L(r1),0,7); c.stroke(); c.restore(); }
      P.ball(x2,y2,0.24,"#8fb6e0","#2c5f96",2.0);
      P.ball(x1,y1,0.13,"#d9d9d9","#8b96a2",2.0);
      if(!o.figure) P.ball(Xg,Yg,0.06,"#e02020","#a01010",1.2);
      if(o.labels){ P.mtextW(x1+0.30,y1+0.36,"m",{size:14,align:"center",col:COL.A});
        P.mtextW(x2-0.44,y2-0.34,"M",{size:14,align:"center",col:COL.B}); }
      vArrow2(P,Xg,Yg,s.Vgx,s.Vgy,22,"V_G",COL.C);
      if(o.inner!==false){
        /* 太陽からの万有引力（外力） */
        const ux=(Sx-DXx-Xg), uy=(Sy-DXy-Yg), rr=Math.hypot(ux,uy);
        P.arrowPx(Xg,Yg, 44*ux/rr, -44*uy/rr, COL.ext, 3.0, 11);
        if(o.snap) P.mtextW(Xg+0.52*ux/rr+0.36*uy/rr, Yg+0.52*uy/rr-0.36*ux/rr,"F",{col:COL.ext,size:14,align:"center"});
        else P.jtextW(Xg+0.55*ux/rr-0.80*uy/rr, Yg+0.55*uy/rr+0.80*ux/rr,"万有引力",{col:COL.ext,size:11,align:"center"});
        P.jtextW(1.72,-1.10,"外力：太陽の万有引力",{size:10.5,col:COL.ext});
        P.jtextW(1.72,-1.58,"内力：地球と月の引力",{size:10.5,col:COL.inner});
        /* 地球と月の間（内力） */
        const wx=(Xg-x1), wy=(Yg-y1), rw=Math.hypot(wx,wy);
        P.arrowPx(x1,y1, 26*wx/rw, -26*wy/rw, COL.iA, 2.4, 9);
        P.arrowPx(x2,y2,-26*wx/rw,  26*wy/rw, COL.iB, 2.4, 9);
      }
      if(!o.figure && !o.snap){
        const bvv=Math.hypot(s.Vgx,s.Vgy)||1, bx=-s.Vgx/bvv, by=-s.Vgy/bvv;
        const orx=Math.cos(s.Ph), ory=Math.sin(s.Ph);
        const obX=Xg-0.50*bx-0.72*orx, obY=Yg-0.50*by-0.72*ory;
        c.save(); c.strokeStyle="#e6b0b0"; c.setLineDash([3,3]); c.lineWidth=1;
        c.beginPath(); c.moveTo(P.X(Xg),P.Y(Yg)); c.lineTo(P.X(obX),P.Y(obY+0.28)); c.stroke(); c.restore();
        P.observer(obX,obY,"重心系の観測者","#7a5aa8");
        if(o.cm) P.jtextW(1.72,-2.02,"■ 重心とともに動く観測者から見た運動（グラフは静止系の値）",{size:10.5,col:"#7a5aa8",bold:true});
      }
    },
    readout(s,t){ return [{k:"合計 "+MV("p","x"),v:fmt(m*s.v1x+M*s.v2x,2),u:"",wide:1},
      {k:"合計 "+MV("p","y"),v:fmt(m*s.v1y+M*s.v2y,2),u:"",wide:1},
      {k:"力学的 "+MV("E")+" の和",v:fmt(.5*m*(s.v1x*s.v1x+s.v1y*s.v1y)+.5*M*(s.v2x*s.v2x+s.v2y*s.v2y)+U0+Usun,2),u:"",wide:1}];},
    q(s){ const p1=m*s.v1x, p2=M*s.v2x;
      const K1=.5*m*(s.v1x*s.v1x+s.v1y*s.v1y), K2=.5*M*(s.v2x*s.v2x+s.v2y*s.v2y);
      return {p:{parts:[{label:"月の p_x",col:COL.A,val:p1,mass:m},{label:"地球の p_x",col:COL.B,val:p2,mass:M}],
                 total:p1+p2, ylabel:"合計 p_y", ytotal:m*s.v1y+M*s.v2y},
              e:{parts:[{label:"月の K",col:COL.A,val:K1},{label:"地球の K",col:COL.B,val:K2},
                        {label:"万有引力の位置エネルギー",col:COL.U,val:U0+Usun}],total:K1+K2+U0+Usun}};},
    events:[
      {t0:0.05,t1:Tp/2,col:COL.ext,bub:"外力！（太陽の万有引力）",
       text:"地球と月を 2 物体系とみると、<b>太陽からの万有引力は外力</b>である。系の運動量の大きさは変わらないが<b>向きが変わり続ける</b>ので、運動量は保存されない。重心は太陽のまわりを回る。",
       at:(s)=>[2.85, 3.85]},
      {t0:Tp/2,t1:tEnd,bubT1:Tp/2+0.9,col:COL.C,bub:"万有引力は保存力",
       text:"太陽の万有引力も地球–月の万有引力も<b>保存力</b>である。円軌道なので太陽からの距離も中心間の距離も一定で、位置エネルギーは変わらない。よって力学的エネルギーの総和は保存される。",
       at:(s)=>[2.85, 3.85]}
    ]
  };
}


/* =======================================================================
   問8 : ひもで結ばれた 2 小球（天井に固定 → A をはなす → 最下点で B もはなす）
   ======================================================================= */
function SC18(){
  const m=1, l=0.50, Ox=3.35, Oy=3.35, r=0.105, yRef=1.05;
  const v0=Math.sqrt(2*G*l), om=v0/l, tHalf=Math.PI/om;
  /* 第 1 相：B を固定したままの単振り子（ψ＝鉛直下向きからの角、初期 π/2） */
  const N=900, dtP=0.002;
  const PS=new Float64Array(N+1), PW=new Float64Array(N+1);
  (function(){ let p=Math.PI/2, w=0; const f=(q)=>-G/l*Math.sin(q);
    for(let i=0;i<=N;i++){ PS[i]=p; PW[i]=w;
      const a1=w,b1=f(p),a2=w+dtP/2*b1,b2=f(p+dtP/2*a1),
            a3=w+dtP/2*b2,b3=f(p+dtP/2*a2),a4=w+dtP*b3,b4=f(p+dtP*a3);
      p+=dtP/6*(a1+2*a2+2*a3+a4); w+=dtP/6*(b1+2*b2+2*b3+b4); } })();
  let iR=1; while(iR<N && PS[iR]>0) iR++;
  const tRel=iR*dtP, tEnd=tRel+tHalf*1.02;
  const st=(t)=>{
    if(t<tRel){ const x=Math.min(N-1e-6,Math.max(0,t/dtP)), i=Math.floor(x), f=x-i;
      const ps=PS[i]+(PS[i+1]-PS[i])*f, w=PW[i]+(PW[i+1]-PW[i])*f;
      return {free:false, ps,
              ax:Ox-l*Math.sin(ps), ay:Oy-l*Math.cos(ps),
              vax:-l*Math.cos(ps)*w, vay:l*Math.sin(ps)*w,
              bx:Ox, by:Oy, vbx:0, vby:0}; }
    const tt=t-tRel, ph=-Math.PI/2+om*tt, c=Math.cos(ph), sg=Math.sin(ph);
    const Xg=Ox+v0/2*tt, Yg=Oy-l/2-0.5*G*tt*tt, Vgy=-G*tt;
    return {free:true, tt, Xg, Yg, ph,
            ax:Xg+l/2*c, ay:Yg+l/2*sg, bx:Xg-l/2*c, by:Yg-l/2*sg,
            vax:v0/2-l/2*om*sg, vay:Vgy+l/2*om*c,
            vbx:v0/2+l/2*om*sg, vby:Vgy-l/2*om*c};
  };
  const CX=(s)=>(s.ax+s.bx)/2, CY=(s)=>(s.ay+s.by)/2;
  const CX0=Ox, CY0=Oy-l/2, PINX=3.70, PINY=2.30;
  return {
    id:"q8", xr:[2.15,5.60], world:{x0:2.30,x1:5.60,y0:0.55,y1:3.95}, minPxPerM:60, maxH:440, tEnd,
    figWorld:{x0:2.42,x1:5.30,y0:2.40,y1:3.80}, figH:215,
    totalOffset:false, showVG:true, cmFrame:true, figT:0.004,
    eNoteG:"重力による位置エネルギーを含む",
    assume:'数値は $m=1.0$ kg、$l=0.50$ m として計算（$v_0=\\sqrt{2gl}=3.13$ m/s、共通重心のまわりを半周する時間は $\\pi\\sqrt{l/2g}=0.50$ s）。'+
           'アニメは「A をはなす瞬間」から始まる。$t=0$（B をはなす瞬間）は、A が最下点に来たときである。',
    slowmo:{label:'B をはなす瞬間', t0:Math.max(0,tRel-0.10), t1:tRel+0.14, k:0.10},
    snaps:[{label:"(a) t = 0（B をはなした瞬間）",t:tRel+0.002},
           {label:"1/4 回転したとき",t:tRel+tHalf/2},
           {label:"(b) 半周したとき",t:tRel+tHalf}],
    st,
    preBubbles(s){ return [{x:Ox-l-0.02,y:Oy-0.66,text:"A を静かにはなす",col:COL.A},
                           {x:Ox+0.62,y:Oy-0.44,text:"B は固定したまま",col:COL.B}]; },
    draw(P,s,t,o){
      const c=P.c;
      const useCM=(o.cm && s.free);
      const DX=useCM?(CX(s)-PINX):0, DY=useCM?(CY(s)-PINY):0;
      const VGx=useCM?v0/2:0, VGy=useCM?-G*s.tt:0;
      const ax=s.ax-DX, ay=s.ay-DY, bx=s.bx-DX, by=s.by-DY, oy=Oy-DY, ox=Ox-DX;
      /* 天井 */
      P.rectW(2.35-DX,oy,3.20,0.18,"#e9edf1","#333",2,2);
      c.save(); c.strokeStyle="#8b96a2"; c.lineWidth=1;
      for(let x=2.40;x<5.55;x+=0.22){ c.beginPath(); c.moveTo(P.X(x-DX),P.Y(oy)); c.lineTo(P.X(x-0.12-DX),P.Y(oy+0.18)); c.stroke(); }
      c.restore();
      if(!o.figure && !o.snap && !o.cm) P.jtextW(2.34,3.82,"水平な天井",{size:10.5,col:"#aab3bd",cap:1});
      /* はじめの位置・振れる道すじ */
      if(o.figure || (!o.snap && !o.started)){
        const pg=Math.PI/2-0.96;                       // 図の中の小球の位置（振れ角 55°）
        c.save(); c.strokeStyle="#b9c9dd"; c.setLineDash([5,4]); c.lineWidth=1.4;
        c.beginPath(); c.arc(P.X(ox),P.Y(oy),P.L(l),Math.PI,Math.PI/2,true); c.stroke(); c.restore();
        const gx=ox-l*Math.sin(pg), gy=oy-l*Math.cos(pg);
        P.line(ox,oy,gx,gy,"#b9a184",1.8);
        P.ball(gx,gy,r,"#f2f5f8","#a9b6c4",1.8);
        /* 振れる向きの矢印（円弧の接線） */
        {const aa=Math.PI-0.52;
         const px0=ox+l*Math.cos(aa), py0=oy-l*Math.sin(aa);
         const tx=Math.sin(aa), ty=-Math.cos(aa);
         P._skipTick=true; P.arrowPx(px0,py0, 26*tx, 26*ty, "#5b6672",2.2,10); P._skipTick=false;}
        /* θ の弧 */
        c.save(); c.strokeStyle="#5b6672"; c.lineWidth=1.4;
        c.beginPath(); c.arc(P.X(ox),P.Y(oy),P.L(0.30),Math.PI,Math.PI/2+pg,true); c.stroke(); c.restore();
        const am=(Math.PI+Math.PI/2+pg)/2;
        P.mtextW(ox+0.44*Math.cos(am),oy-0.44*Math.sin(am),"θ",{size:16,col:"#5b6672",align:"center"});
        /* 重力の向き */
        P._skipTick=true;
        P.arrowPx(5.05,oy-0.34,0,30,"#333",2.2,10); P._skipTick=false;
        P.mtextW(4.88,oy-0.50,"g",{size:15,col:"#333",align:"center"});
      }
      /* 重心の放物線 */
      if(s.free && !o.figure && !useCM){
        c.save(); c.strokeStyle="#e6b0b0"; c.setLineDash([3,3]); c.lineWidth=1.1; c.beginPath();
        for(let i=0;i<=60;i++){ const tt=s.tt*i/60;
          const X=P.X(Ox+v0/2*tt-DX), Y=P.Y(Oy-l/2-0.5*G*tt*tt-DY);
          i?c.lineTo(X,Y):c.moveTo(X,Y); }
        c.stroke(); c.restore();
      }
      if(s.free && !o.figure){
        c.save(); c.strokeStyle="#dfe6ee"; c.setLineDash([4,4]); c.lineWidth=1.1;
        c.beginPath(); c.arc(P.X(s.Xg-DX),P.Y(s.Yg-DY),P.L(l/2),0,7); c.stroke(); c.restore();
      }
      /* ひも */
      P.line(ax,ay,bx,by,"#8a6a3a",2.0);
      if(!o.started && !o.snap) P.mtextW((ax+bx)/2,(ay+by)/2+0.15,"l",{size:15,align:"center",col:"#8a6a3a"});
      /* 小球 */
      const dx=bx-ax, dy=by-ay, dd=Math.hypot(dx,dy)||1, ux=dx/dd, uy=dy/dd, qx=-uy, qy=ux;
      P.ball(ax,ay,r,"#fff",COL.ink,2.4);
      P.ball(bx,by,r,"#eef3f9",COL.ink,2.4);
      if(o.figure){
        P.jtextW(ax-0.30,ay-0.02,"A",{size:12,col:COL.A,align:"center",bold:true});
        P.jtextW(bx+0.30,by-0.02,"B",{size:12,col:COL.B,align:"center",bold:true});
        P.mtextW(ax,ay-r-0.24,"m",{size:15,align:"center",col:COL.A});
        P.mtextW(bx,by-r-0.24,"m",{size:15,align:"center",col:COL.B});
        P.mtextW(bx+0.06,by+0.26,"O",{size:15,align:"center",col:"#5b6672"});
      }else{
        const z=o.snap?1.7:1;                     // 小さいコマ図では、名札を少し離す
        P.jtextW(ax-0.26*z*ux,ay-0.26*z*uy,"A",{size:11.5,col:COL.A,align:"center",bold:true});
        P.jtextW(bx+0.26*z*ux,by+0.26*z*uy,"B",{size:11.5,col:COL.B,align:"center",bold:true});
        if(o.labels){ P.mtextW(ax-0.26*ux+0.22*qx,ay-0.26*uy+0.22*qy,"m",{size:14,align:"center",col:COL.A});
          P.mtextW(bx+0.26*ux+0.22*qx,by+0.26*uy+0.22*qy,"m",{size:14,align:"center",col:COL.B}); }
        if(!s.free) P.mtextW(bx+0.32,by+0.26,"O",{size:14,align:"center",col:"#5b6672"});
      }
      /* 速度 */
      vArrow2(P,ax,ay,s.vax-VGx,s.vay-VGy,17,"v",COL.A);
      vArrow2(P,bx,by,s.vbx-VGx,s.vby-VGy,17,"V",COL.B);
      /* 力 */
      if(o.inner!==false){
        const LT=s.free?26:22;      // B をはなしたあとは T＝mg（m(v0/2)²÷(l/2)＝mg）なので、重力と同じ長さ
        P.arrowPx(ax+r*ux,ay+r*uy, LT*ux,-LT*uy,COL.iA,2.6,10);
        P.arrowPx(bx-r*ux,by-r*uy,-LT*ux, LT*uy,COL.iB,2.6,10);
        const sq=(Math.abs(qy)<0.25? -Math.sign(qx) : Math.sign(qy))||1, sm=ax>=bx?1:-1;      // T の字は上がわ、mg の字は外がわに置く
        P.mtextW(ax+0.13*ux+0.15*qx*sq, ay+0.13*uy+0.15*qy*sq,"T",{col:COL.iA,size:13,align:"center"});
        P.mtextW(bx-0.13*ux+0.15*qx*sq, by-0.13*uy+0.15*qy*sq,"T",{col:COL.iB,size:13,align:"center"});
        if(!s.free){
          P.arrowPx(bx,by+r,0,-22,"#c0392b",2.6,10);
          P.jtextW(2.34,o.snap?1.10:1.72,"内力：ひもの張力",{size:10.5,col:COL.inner});
          P.jtextW(2.34,o.snap?0.78:1.42,"外力：天井が B を支える力・重力",{size:10.5,col:"#c0392b"});
        }else{
          P.arrowPx(ax,ay,0,26,"#c0392b",2.4,9,"inner");      // T＝mg なので、T と同じ「等しい印」にする
          P.arrowPx(bx,by,0,26,"#c0392b",2.4,9,"inner");
          if(!o.snap){ P.mtextW(ax+0.23*sm,ay-22*P.k/P.s,"mg",{col:"#c0392b",size:13,align:"center"});
            P.mtextW(bx-0.23*sm,by-22*P.k/P.s,"mg",{col:"#c0392b",size:13,align:"center"}); }
          P.jtextW(2.34,o.snap?1.10:1.72,"内力：ひもの張力",{size:10.5,col:COL.inner});
          P.jtextW(2.34,o.snap?0.78:1.42,"外力：重力だけ（鉛直向き）",{size:10.5,col:"#c0392b"});
        }
      }
      if(o.cm && !o.figure && !o.snap)
        P.jtextW(2.34,1.10,"■ 重心とともに動く観測者から見た運動（t = 0 以降。グラフは地面から見た値）",{size:10.5,col:"#7a5aa8",bold:true});
      /* 重心と観測者 */
      if(!o.figure && !o.snap){
        const cx=CX(s)-DX, cy=CY(s)-DY;
        P.ball(cx,cy,0.045,"#e02020","#a01010",1.2);
        c.save(); c.strokeStyle="#e6b0b0"; c.setLineDash([3,3]); c.lineWidth=1;
        c.beginPath(); c.moveTo(P.X(cx),P.Y(cy)); c.lineTo(P.X(cx+0.78),P.Y(cy-0.20)); c.stroke(); c.restore();
        P.observer(cx+0.95,cy-0.34,"重心系の観測者","#7a5aa8");
      }
    },
    readout(s,t){
      const px=m*(s.vax+s.vbx), py=m*(s.vay+s.vby);
      const K=.5*m*(s.vax*s.vax+s.vay*s.vay)+.5*m*(s.vbx*s.vbx+s.vby*s.vby);
      const U=m*G*(s.ay-yRef)+m*G*(s.by-yRef);
      return [{k:"合計 "+MV("p","x"),v:fmt(px,2),u:"kg·m/s",wide:1},
              {k:"合計 "+MV("p","y"),v:fmt(py,2),u:"kg·m/s",wide:1},
              {k:"力学的 "+MV("E")+" の和",v:fmt(K+U,2),u:"J",wide:1}];},
    q(s){
      const p1=m*s.vax, p2=m*s.vbx, y1=m*s.vay, y2=m*s.vby;
      const K1=.5*m*(s.vax*s.vax+s.vay*s.vay), K2=.5*m*(s.vbx*s.vbx+s.vby*s.vby);
      const U=m*G*(s.ay-yRef)+m*G*(s.by-yRef);
      return {p:{parts:[{label:"A の p_x",col:COL.A,val:p1,mass:m},{label:"B の p_x",col:COL.B,val:p2,mass:m}],
                 total:p1+p2, ylabel:"合計 p_y", ytotal:y1+y2},
              e:{parts:[{label:"A の K",col:COL.A,val:K1},{label:"B の K",col:COL.B,val:K2},
                        {label:"重力による位置エネルギー",col:COL.U,val:U}],total:K1+K2+U}};},
    events:[
      {t0:0.02,t1:tRel,col:COL.B,bub:"B は天井に固定",
       text:"この区間では B が天井に固定されているので、<b>天井からの力（外力）</b>がはたらいている。だから水平方向の運動量も保存されず、$0$ から $mv_0$ へと増えていく。問われているのは <b>$t=0$ 以降</b>であることに注意しよう。",
       at:(s)=>[4.95, 2.15]},
      {t0:tRel,t1:tRel+tHalf*0.45,col:COL.inner,bub:"B をはなした！外力は重力だけ",
       text:"天井からの力がなくなり、外力は<b>重力（鉛直向き）</b>だけになった。ひもの張力は<b>内力</b>である。したがって<b>水平方向の運動量だけ</b>が保存される（$mv_0$ のまま）。鉛直方向は重力の力積でどんどん増えていく。",
       at:(s)=>[4.95, 1.75]},
      {t0:tRel+tHalf*0.45,t1:tEnd,bubT1:tRel+tHalf*0.95,col:COL.C,bub:"重心は放物運動",
       text:"重心は<b>水平方向は等速・鉛直方向は自由落下</b>、つまり放物運動をする。2 球はその重心のまわりを<b>等速円運動</b>する。ひもの張力は速度に垂直で仕事をしないので、力学的エネルギーの総和は最初から最後まで<b>一定</b>である。",
       at:(s)=>[4.95, 3.05]}
    ]
  };
}

/* =======================================================================
   問19 : 静止した原子核の α 崩壊
   ======================================================================= */
function SC19(){
  const m1=1, m2=5;                       // α 粒子 : 娘核（相対値）
  const v1=3.0, v2=-m1*v1/m2;
  const Xc=3.90, Yc=1.70, t0=0.18, tEnd=2.05;
  const SP=0.27;                          // 図の動きの速さの倍率（α 粒子と娘核で共通。速さの比は正しい）
  const d=0.12, R0=0.46, R1=0.16, R2=0.40;
  const Enuc=0.5*m1*v1*v1+0.5*m2*v2*v2;
  const st=(t)=>{
    if(t<t0) return {sp:false, x1:Xc, x2:Xc, v1:0, v2:0};
    const τ=t-t0;
    return {sp:true, x1:Xc+m2*d+SP*v1*τ, x2:Xc-m1*d+SP*v2*τ, v1, v2, near:τ<0.16};
  };
  return {
    id:"q9", world:{x0:1.60,x1:7.40,y0:-1.45,y1:3.95}, minPxPerM:54, maxH:320, tEnd,
    totalOffset:false, showVG:true, cmFrame:true,
    eNoteG:"質量欠損のエネルギーは含めない", pUnit:"運動量 p（相対値）", eUnit:"エネルギー E（相対値）",
    assume:'数値は α 粒子 $m=1.0$、娘核 $M=5.0$（相対値）、α 粒子の速さ $3.0$ として計算。まわりに他の物体はなく、重力の影響は無視できる。図の動きは約 0.3 倍の速さ（2 つとも同じ割合）。',
    slowmo:{label:'崩壊の瞬間', t0:Math.max(0,t0-0.06), t1:t0+0.18, k:0.10},
    snaps:[{label:"(a) 崩壊前（静止）",t:t0-0.05},
           {label:"崩壊の瞬間（内力）",t:t0+0.004},
           {label:"(b) 崩壊後",t:t0+0.30}],
    st,
    preBubbles(s){ return [{x:Xc,y:Yc+R0+0.62,text:"静止した原子核",col:COL.B}]; },
    draw(P,s,t,o){
      const c=P.c;
      if(o.cm && !o.snap && !o.figure) P.jtextW(1.66,3.78,"■ 重心とともに動く観測者から見た運動（重心の速度は 0 なので見え方は同じ）",{size:10,col:"#7a5aa8",bold:true});
      else P.jtextW(1.66,3.78,"まわりに他の物体はない（重力は無視）",{size:11,col:"#aab3bd",cap:1});
      if(!s.sp){
        P.ball(Xc,Yc,R0,"#dfe9f6","#2c5f96",2.4);
        P.jtextW(Xc,Yc-R0-0.30,"原子核",{size:11.5,col:"#2c5f96",align:"center"});
        if(o.labels) P.mtextW(Xc,Yc+R0+0.34,"M",{size:15,align:"center",col:COL.B});
        P.jtextW(1.66,-0.14,"崩壊で質量がわずかに減る（質量欠損）",{size:10.5,col:"#c2700f"});
      }else{
        P.ball(s.x2,Yc,R2,"#dfe9f6","#2c5f96",2.4);
        P.ball(s.x1,Yc,R1,"#ffd98a","#c2700f",2.2);
        P.jtextW(s.x2,Yc-R2-0.30,"娘核",{size:11.5,col:"#2c5f96",align:"center"});
        P.jtextW(s.x1,Yc-R1-0.34,"α 粒子",{size:10.5,col:"#c2700f",align:"center"});
        if(o.labels){ P.mtextW(s.x1,Yc+R1+0.36,"m",{size:14,align:"center",col:COL.A});
          P.mtextW(s.x2,Yc+R2+0.34,"M-m",{size:14,align:"center",col:COL.B}); }
        vArrow2(P,s.x1+R1,Yc,s.v1,0,16,"v",COL.A);
        vArrow2(P,s.x2-R2,Yc,s.v2,0,16,"V",COL.B);
        if(o.inner!==false && s.near){
          P.arrowPx(s.x1,Yc+0.62, 40,0,COL.iA,2.8,10);
          P.arrowPx(s.x2,Yc+0.62,-40,0,COL.iB,2.8,10);
          P.mtextW(s.x1+0.42,Yc+0.86,"F",{col:COL.iA,size:14,align:"center"});
          P.mtextW(s.x2-0.42,Yc+0.86,"F",{col:COL.iB,size:14,align:"center"});
        }
      }
      if(o.inner!==false) P.jtextW(1.66,-0.62,"内力だけ（外力はない）",{size:10.5,col:COL.inner});
      if(!o.figure && !o.snap){
        c.save(); c.strokeStyle="#e6b0b0"; c.setLineDash([3,3]); c.lineWidth=1;
        c.beginPath(); c.moveTo(P.X(Xc),P.Y(Yc-R2-0.10)); c.lineTo(P.X(Xc),P.Y(-0.62)); c.stroke(); c.restore();
        P.observer(Xc,-1.00,"重心系の観測者","#7a5aa8");
        P.jtextW(Xc+0.16,-0.44,"重心（動かない）",{size:10.5,col:"#c0392b"});
      }
    },
    readout(s,t){ return [{k:"合計 "+MV("p"),v:fmt(m1*s.v1+m2*s.v2,2),u:"",wide:1},
      {k:"運動エネルギーの和",v:fmt(.5*m1*s.v1*s.v1+.5*m2*s.v2*s.v2,2),u:"",wide:1},
      {k:"質量欠損のエネルギー",v:fmt(Enuc-(.5*m1*s.v1*s.v1+.5*m2*s.v2*s.v2),2),u:"",wide:1}];},
    q(s){ const p1=m1*s.v1, p2=m2*s.v2, K1=.5*m1*s.v1*s.v1, K2=.5*m2*s.v2*s.v2;
      return {p:{parts:[{label:"α 粒子",col:COL.A,val:p1,mass:m1},{label:"娘核",col:COL.B,val:p2,mass:m2}],total:p1+p2},
              e:{parts:[{label:"α 粒子の K",col:COL.A,val:K1},{label:"娘核の K",col:COL.B,val:K2},
                        {label:"質量欠損のエネルギー（力学的エネルギーではない）",col:COL.lost,dash:[5,4],val:Enuc-K1-K2}],
                 total:K1+K2}};},
    events:[
      {t0:t0-0.05,t1:t0+0.55,col:COL.inner,bub:"内力！（外力はない）",
       text:"核が 2 つに分かれるときに押し合う力は<b>内力</b>で、外力はまったくない。だから運動量の総和ははじめの $0$ のまま。$mv+(M-m)V=0$ より、<b>α 粒子と娘核は必ず逆向き</b>に飛び、速さの比は質量の逆比になる。",
       at:(s)=>[Xc, Yc+R0+0.62]},
      {t0:t0+0.55,t1:tEnd,bubT1:t0+1.2,col:COL.B,bub:"運動エネルギーが増えた",
       text:"崩壊前の運動エネルギーは $0$ だったのに、崩壊後は $0$ ではない。増えたぶんは、もとの原子核が $\\alpha$ 粒子と娘核に変わるときの<b>質量欠損</b>によるエネルギー（$E=\\Delta m c^2$）から来たもので、力学的エネルギーだけを見ると<b>保存していない</b>。",
       at:(s)=>[Xc, Yc+R0+0.62]}
    ]
  };
}

/* =======================================================================
   問20 : コンプトン効果（波長 λ の X 線と静止した電子）
   ======================================================================= */
function SC20(){
  const me=4, p1=3.0, th=60*Math.PI/180, cs=Math.cos(th), sn=Math.sin(th);
  const bq=2*me-2*p1*cs, cq=p1*p1-2*me*p1;
  const p2=(-bq+Math.sqrt(bq*bq-4*cq))/2;              // 散乱 X 線の運動量 h/λ'
  const pex=p1-p2*cs, pey=-p2*sn, pe=Math.hypot(pex,pey);
  const phi=Math.atan2(-pey,pex);                      // 電子が飛ぶ角（x 軸の下側）
  const vex=pex/me, vey=pey/me;
  const E1=p1, E2=p2, Ke=(pex*pex+pey*pey)/(2*me);     // c=1 の単位系
  const SP=2.0;                                        // 表示上の速さ倍率（比は正しい）
  const Xc=4.05, Yc=1.72, t0=0.60, tEnd=t0+0.95;
  const vG=p1/me;
  const st=(t)=>{
    if(t<t0){ const d=t0-t;
      return {sp:false, px:Xc-SP*1.0*d, py:Yc, ex:Xc, ey:Yc}; }
    const q=t-t0;
    return {sp:true, px:Xc+SP*cs*q, py:Yc+SP*sn*q,
            ex:Xc+SP*vex*q, ey:Yc+SP*vey*q, near:q<0.22};
  };
  /* 波（進行方向 (ux,uy) の後方へ n 波長ぶん描く） */
  const wave=(P,xh,yh,ux,uy,lam,col,n,maxLen)=>{
    const c=P.c, qx=-uy, qy=ux;
    c.save(); c.strokeStyle=col; c.lineWidth=2.4; c.lineCap="round"; c.beginPath();
    const Ln=Math.min(lam*(n||3.2), (maxLen===undefined? 1e9 : Math.max(0,maxLen))), N=110;
    for(let i=0;i<=N;i++){ const d=Ln*i/N, aa=Math.sin(2*Math.PI*d/lam)*0.115;
      const X=P.X(xh-ux*d+qx*aa), Y=P.Y(yh-uy*d+qy*aa);
      i?c.lineTo(X,Y):c.moveTo(X,Y); }
    c.stroke(); c.restore();
    P.arrowPx(xh-ux*0.14,yh-uy*0.14, ux*18, -uy*18, col, 2.6, 11);
  };
  /* 角の弧 */
  const arcW=(P,x,y,R,a0,a1,col,lab)=>{
    const c=P.c; c.save(); c.strokeStyle=col; c.lineWidth=1.3;
    c.beginPath(); c.arc(P.X(x),P.Y(y),P.L(R),-a1,-a0); c.stroke(); c.restore();
    const am=(a0+a1)/2;
    P.mtextW(x+(R+0.26)*Math.cos(am), y+(R+0.26)*Math.sin(am), lab, {size:15,align:"center",col:col});
  };
  return {
    id:"q10", world:{x0:1.55,x1:7.05,y0:-1.35,y1:4.05}, minPxPerM:54, maxH:330, tEnd,
    totalOffset:false, showVG:true, cmFrame:true,
    eNoteG:"X 線のエネルギーを含む", pUnit:"運動量 p（相対値）", eUnit:"エネルギー E（相対値）",
    assume:'数値は電子の質量 $m=4.0$、入射 X 線の運動量 $h/\\lambda=3.0$、散乱角 $\\theta=60^\\circ$（光速 $c=1$ とする相対値）として計算。'+
           '$hc/\\lambda$ をエネルギー、$h/\\lambda$ を運動量、電子の運動エネルギーを $\\tfrac12 mv^2$ とした。結果は $h/\\lambda^{\\prime}=2.11$、$mv=2.67$、$\\varphi=43^\\circ$。',
    slowmo:{label:'衝突の瞬間', t0:t0-0.10, t1:t0+0.14, k:0.08},
    snaps:[{label:"(a) 衝突前",t:t0-0.30},
           {label:"衝突の瞬間（内力だけ）",t:t0+0.14},
           {label:"(b) 衝突後",t:t0+0.62}],
    st,
    preBubbles(s){ return [{x:2.75,y:Yc+1.42,text:"静止した電子に X 線が当たる",col:COL.A}]; },
    draw(P,s,t,o){
      const c=P.c, DX=o.cm?(SP*vG*(Math.max(0,Math.min(t,tEnd))-t0)):0;
      const OX=Xc-DX;
      /* 座標軸 */
      c.save(); c.strokeStyle="#8b96a2"; c.lineWidth=1.4;
      c.beginPath(); c.moveTo(P.X(1.70),P.Y(Yc)); c.lineTo(P.X(6.75),P.Y(Yc)); c.stroke();
      c.beginPath(); c.moveTo(P.X(OX),P.Y(Yc-1.15)); c.lineTo(P.X(OX),P.Y(Yc+1.95)); c.stroke();
      c.restore();
      P._skipTick=true;
      P.arrowPx(6.75,Yc,10,0,"#8b96a2",1.4,8);
      P.arrowPx(OX,Yc+1.95,0,-10,"#8b96a2",1.4,8);
      P._skipTick=false;
      P.mtextW(6.86,Yc-0.16,"x",{size:14,col:"#5b6672",align:"center"});
      P.mtextW(OX-0.26,Yc+1.90,"y",{size:14,col:"#5b6672",align:"center"});
      if(!o.figure && !o.snap)
        P.jtextW(1.60,-0.18,o.cm?"■ 全運動量が 0 に見える観測者から見た運動（グラフは静止系の値）":"まわりに他の物体はない（外力なし）",
                 {size:10.5,col:o.cm?"#7a5aa8":"#aab3bd",bold:!!o.cm,cap:!o.cm});
      if(!s.sp){
        wave(P,s.px-DX,s.py,1,0,0.40,"#e07b18",2.8);
        P.jtextW(1.62,Yc+1.05,"入射 X 線（波長 λ）",{size:11,col:"#c2700f"});
        P.tagW(2.55,Yc+0.52,"運動量 h/λ","#c2700f",11);
        P.ball(OX,Yc,0.15,"#dbe7f6",COL.A,2.2);
        P.jtextW(OX+0.06,Yc-0.36,"電子（静止）",{size:11,col:COL.A});
        if(o.labels) P.mtextW(OX-0.30,Yc+0.30,"m",{size:14,align:"center",col:COL.A});
      }else{
        /* 散乱 X 線 */
        wave(P,s.px-DX,s.py,cs,sn,0.40*p1/p2,"#e07b18",3.0,Math.hypot(s.px-Xc,s.py-Yc));
        P.jtextW(OX+0.34,Yc+1.90,o.snap?"散乱 X 線":"散乱 X 線（波長 λ′）",{size:11,col:"#c2700f"});
        P.tagW(OX+1.78,Yc+1.50,"運動量 h/λ′","#c2700f",11);
        /* 電子 */
        c.save(); c.strokeStyle="#b9c9dd"; c.setLineDash([4,4]); c.lineWidth=1;
        c.beginPath(); c.moveTo(P.X(OX),P.Y(Yc));
        c.lineTo(P.X(OX+2.30*Math.cos(-phi)),P.Y(Yc+2.30*Math.sin(-phi))); c.stroke(); c.restore();
        P.ball(s.ex-DX,s.ey,0.15,"#dbe7f6",COL.A,2.2);
        vArrow2(P,s.ex-DX,s.ey,vex,vey,70,"v",COL.A);
        P.jtextW(OX+0.10,Yc-1.02,o.snap?"電子":"はね飛ばされた電子",{size:11,col:COL.A});
        P.tagW(OX+1.95,Yc-0.38,"運動量 mv",COL.A,11);
        /* 角 */
        arcW(P,OX,Yc,0.60,0,th,"#5b6672","θ");
        arcW(P,OX,Yc,0.86,-phi,0,"#5b6672","φ");
        if(o.inner!==false && s.near){
          const bxp=OX-1.35, byp=Yc+0.80, ju=pex/pe, jv=pey/pe;
          P.arrowPx(bxp,byp, 30*ju,-30*jv,COL.iA,2.8,10);
          P.arrowPx(bxp,byp,-30*ju, 30*jv,COL.iB,2.8,10);
        }
      }
      if(o.inner!==false) P.jtextW(1.60,0.40,"内力だけ（外力はない）",{size:10.5,col:COL.inner});
      if(!o.figure && !o.snap){
        const xo=Xc-1.05-DX+SP*vG*Math.max(0,Math.min(t,tEnd));
        P.observer(xo,-0.95,"全運動量が 0 に見える観測者","#7a5aa8");
      }
    },
    readout(s,t){ const P1=s.sp?p2*cs:p1, P2=s.sp?pex:0, Y1=s.sp?p2*sn:0, Y2=s.sp?pey:0;
      return [{k:"合計 "+MV("p","x"),v:fmt(P1+P2,2),u:"",wide:1},
              {k:"合計 "+MV("p","y"),v:fmt(Y1+Y2,2),u:"",wide:1},
              {k:"エネルギーの和",v:fmt(s.sp?E2+Ke:E1,2),u:"",wide:1}];},
    q(s){ const P1=s.sp?p2*cs:p1, P2=s.sp?pex:0, Y1=s.sp?p2*sn:0, Y2=s.sp?pey:0;
      const K1=s.sp?E2:E1, K2=s.sp?Ke:0;
      return {p:{parts:[{label:"X 線の p_x",col:COL.U,val:P1,mass:0},{label:"電子の p_x",col:COL.A,val:P2,mass:me}],
                 total:P1+P2, ylabel:"合計 p_y", ytotal:Y1+Y2},
              e:{parts:[{label:"X 線のエネルギー",col:COL.U,val:K1},{label:"電子の K",col:COL.A,val:K2}],total:K1+K2}};},
    events:[
      {t0:t0-0.05,t1:t0+0.40,col:COL.inner,bub:"内力だけ！",
       text:"X 線（光子）と電子がおよぼし合う力は<b>内力</b>だけで、外からはたらく力はない。したがって<b>運動量はベクトルとして保存</b>される。$x$ 成分・$y$ 成分をそれぞれ式にすると、図の ⓑ ⓒ の 2 式になる。",
       at:(s)=>[2.55, 2.85]},
      {t0:t0+0.40,t1:tEnd,bubT1:t0+0.85,col:COL.C,bub:"エネルギーも保存",
       text:"X 線のエネルギー $hc/\\lambda$ と電子の運動エネルギーの和も保存される（図の ⓐ 式）。X 線はエネルギーの一部を電子にわたすので、散乱 X 線は<b>波長がのびる</b>（$\\lambda^{\\prime} \\gt \\lambda$）。これがコンプトン効果である。",
       at:(s)=>[2.55, 2.85]}
    ]
  };
}

