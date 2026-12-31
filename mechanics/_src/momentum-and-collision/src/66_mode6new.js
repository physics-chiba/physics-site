/* ===== 66_mode6new.js ===== */
/* =========================================================================
   ⑥-1 ロケットの分離・⑥-2 台の上を走るラジコンカー（第 34 回で追加。千葉さんの添付図 1・2 より。⑥-2 は第 35 回で歩く人からラジコンカーに変更）
   どちらも portScene（65_mode5.js）にのせて、他の入試レベルのシムと同じ 4 グラフ・立式・運動量パネルにする。
   ========================================================================= */

/* =======================================================================
   ⑥-1 ロケットの分離
   質量 M のエンジン E と質量 m の宇宙船 S が結合して速さ V で進む。E を後方に分離すると、
   S に対する E の相対的な速さが u になる（E は S から見て後ろ向きに u）。どちらも前向きに進む。
     運動量保存：(M+m)V = M v_E + m v_S、相対速度：v_S − v_E = u
     → v_S = V + Mu/(M+m)、v_E = V − mu/(M+m)
   分離の力（内力）は、ばねの打ち出し（⑥-3）と同じく短い時間 tExp のあいだだけはたらく。
   ======================================================================= */
const ROCKET_SV = { on:false };                  /* いま「宇宙船 S 上の観測者」から見ているか（吹き出しの速さを相対速度にするため） */
function SCR(kk){
  kk=kk||{}; const M=2.0*(kk.kmA||1), m=1.0*(kk.kmB||1), V=2.0, u=1.5;
  const mt=M+m, vS1=V+M*u/mt, vE1=V-m*u/mt;
  const tSep=0.50, tExp=0.15, tEnd=tSep+tExp+1.10;
  const wE=1.60, hE=0.56, wS=0.72, hS0=hE, hS1=hE*0.62, yc=0.72;   // E は長方形、S は右（前）がせまい台形
  const d0=wE/2+wS/2, Xc0=1.55;                                  // 結合しているときの中心どうしの距離・重心のはじめの位置
  const om=Math.PI/(2*tExp), K0=0.5*mt*V*V;
  const VSR=vScale(Math.max(vS1,u)+0.3);
  const relOf=(tau)=>(tau<=0? 0 : (tau<tExp? u*Math.sin(om*tau) : u));                      // S に対する E の相対的な速さ（後ろ向き）
  const sepOf=(tau)=>(tau<=0? 0 : (tau<tExp? u*(1-Math.cos(om*tau))/om : u/om+u*(tau-tExp)));  // 相対的な速さの積分（すき間）
  const top=yc+hE/2;
  const BUBSR=(s)=>{ const r=ROCKET_SV.on;
    const L=[{x:s.xE, y:top+1.70, col:COL.A, text:(r? (s.w>1e-6? "相対的な速さ "+fmt(s.w,2)+" m/s" : "静止して見える") : spdText(s.vE))}];
    if(!r) L.push({x:s.xS, y:top+2.10, col:COL.B, text:spdText(s.vS)});      // S 上の観測者から見るときは、S の「静止して見える」は出さない（第 35 回）
    return L; };
  return {
    id:"qR", world:{x0:-0.10,x1:8.45,y0:-0.55-PANEL_H-0.34,y1:3.55}, sideY:0.10, minPxPerM:46, maxH:640, tEnd,
    fx(s,t){ const tau=t-tSep; if(tau<=0||tau>=tExp) return [0,0];
      const a=u*om*Math.cos(om*tau), F=m*M/mt*a; return [-F, F]; }, fwin:[tSep,tSep+tExp],
    massAB:[M,m], vAB:(s)=>[s.vE,s.vS],
    slowmo:{label:'分離の瞬間', t0:Math.max(0,tSep-0.05), t1:tSep+tExp+0.12, k:0.10},
    assume:'右向きを正の向きとする。宇宙空間で、重力や空気の抵抗ははたらかない。分離の力は短い時間 $\\Delta t$ だけはたらく内力。',
    panelAt:{x0:0.05,x1:8.30,yTop:-0.55}, chainLab:["M@V","m@V"], chainLab1:["M@v_E","m@v_S"], chainWords:["分離前","分離後"], vals:{M,m,V,u,vS1,vE1,K0},
    snapWorld:{x0:-2.55,x1:2.55,y0:-0.55,y1:2.70}, snapH:180, snapTitle:"■ 分離前・途中・分離後",
    snaps:[{label:"分離前",t:tSep*0.6,dx:Xc0+V*tSep*0.6+0.10},
           {label:"途中（分離の力がはたらく）",t:tSep+tExp*0.5,onlyInner:true,dx:Xc0+V*(tSep+tExp*0.5)+0.10},
           {label:"分離後",t:tEnd,dx:Xc0+V*tEnd+0.45}],
    st(t){ const tau=t-tSep, w=relOf(tau), d=d0+sepOf(tau), Xc=Xc0+V*t;
      return {xE:Xc-d*m/mt, xS:Xc+d*M/mt, vE:V-w*m/mt, vS:V+w*M/mt, w, d, push:(tau>0&&tau<tExp), after:tau>=tExp};
    },
    follow(s){ return (s.xE+s.xS)/2; },
    draw(P,s,t,o){
      const c=P.c, sv=!!(o.view && !o.snap);                  // 宇宙船 S 上の観測者から見る
      const DX=(sv? s.xS-5.40 : 0);            // S 上の観測者から見るときは、S を図の右寄り（x = 5.4）に止めて描く
      this._dx=DX; ROCKET_SV.on=sv;
      const xE=s.xE-DX, xS=s.xS-DX;
      if(!o.snap){ P.jtextW(0.00,2.86,"宇宙空間（重力・空気の抵抗は無視）",{size:11,col:"#aab3bd",cap:1});
        P.vec(0.05,2.48,32,0,"#c3ccd6","x",{off:9,lw:1.2,size:12,noTick:true}); }
      /* エンジン E（長方形）と宇宙船 S（前がせまい台形） */
      P.rectW(xE-wE/2,yc-hE/2,wE,hE,"#eef0f3",COL.ink,2.2,2);
      const sl=xS-wS/2, sr=xS+wS/2;
      P.poly([[sl,yc-hS0/2],[sr,yc-hS1/2],[sr,yc+hS1/2],[sl,yc+hS0/2]],"#eef0f3",COL.ink,2.2);
      if(o.labels && !o.snap){ P.mtextW(xE,yc+0.08,"E:M",{size:15,align:"center",col:COL.A});
        P.mtextW(xS,yc+0.08,"S:m",{size:13.5,align:"center",col:COL.B}); }
      /* 速度（二重線）は物体の上。S の観測者から見るときは、S に対する相対速度（S は止まって見える） */
      const lab=(nm)=>(s.after? "v_"+nm : (t<0.02? "V" : (s.push? "" : "V")));
      if(!o.onlyInner){ const gp=(o.snap? 0.22 : 0), yv=top+(o.snap? 0.22 : 0.80)+gp;      // S の上に観測者が立つので、矢印はその上
        if(sv){ if(s.w>1e-6) vArrow(P,xE,yv,-(s.w),VSR,"u",COL.A); }
        else { vArrow(P,xE,yv,s.vE,VSR,lab("E"),COL.A); vArrow(P,xS,yv,s.vS,VSR,lab("S"),COL.B); } }
      this._pAt=(sv? [] : [{x:xE,y:top+1.22,p:M*s.vE,lab:(s.after?"M@v_E":"M@V"),col:COL.A},{x:xS,y:top+1.62,p:m*s.vS,lab:(s.after?"m@v_S":"m@V"),col:COL.B}]);
      /* 分離の力（内力）：E と S の境目で、E は後ろ向き・S は前向きに押される */
      if(s.push && o.inner!==false){ const f=this.fx(s,t)[1], L=Math.max(28,Math.min(62,f*0.9)), xg=xE+wE/2, xs=xS-wS/2;
        P.vec(xg,yc-0.13,-L,0,COL.iA,"F",{off:11,lw:2.8,head:9});      // 名前（E:M・S:m）とかさねないよう、少し下で
        P.vec(xs,yc-0.13, L,0,COL.iB,"F",{off:11,lw:2.8,head:9});
        if(o.snap || o.figure) P.jtextW((xg+xs)/2,yc-hE/2-0.30,"分離の力（内力）",{size:10.5,col:COL.inner,align:"center"}); }   // アニメでは「内力！」の吹き出しが下から指すので、文字は 3 コマ図だけ
      /* 観測者：外の観測者（宇宙空間に止まっている）と、宇宙船 S の上の観測者。いまの視点はオレンジで目立たせる */
      if(!o.snap && !o.figure){
        const ON="#e07b18", OFF="#9aa4ae";
        P.observer(0.18-DX,-0.10,false,(sv?OFF:ON));
        P.jtextW(0.36-DX,-0.02,"外の観測者"+(sv?"":"（いまの視点）"),{size:10.5,col:(sv?OFF:ON),bold:!sv});
        P.observer(xS-0.08,yc+hS1/2+0.02,false,(sv?ON:OFF));
        P.jtextW(xS+0.16,yc+hS1/2+0.52,"S 上の観測者"+(sv?"（いまの視点）":""),{size:10.5,col:(sv?ON:OFF),bold:sv});
        if(sv) P.jtextW(0.05,-0.30,"■ 宇宙船 S 上の観測者から見た運動（S は止まって見え、E の速度は S に対する相対速度）",{size:10.5,col:"#c2700f",bold:true});
      }
    },
    readout(s,t){ return [{k:MV("v","E")+"（エンジン）",v:fmt(s.vE,2),u:"m/s",wide:1},{k:MV("v","S")+"（宇宙船）",v:fmt(s.vS,2),u:"m/s",wide:1},
      {k:"相対的な速さ "+MV("u"),v:fmt(s.vS-s.vE,2),u:"m/s",wide:1},
      {k:"運動量 "+MV("p")+" の和",v:fmt(M*s.vE+m*s.vS,2),u:"kg·m/s",wide:1}];},
    q(s){ const pE=M*s.vE,pS=m*s.vS,KE=.5*M*s.vE*s.vE,KS=.5*m*s.vS*s.vS;
      return {p:{parts:[{label:"エンジン $M$",col:COL.A,val:pE,mass:M},{label:"宇宙船 $m$",col:COL.B,val:pS,mass:m}],total:pE+pS},
              e:{parts:[{label:"E の $K$",col:COL.A,val:KE},{label:"S の $K$",col:COL.B,val:KS},
                        {label:"はじめの値",col:COL.lost,val:K0,dash:[5,4]}],total:KE+KS}};},
    events:[
      {t0:0.02,t1:tSep,col:COL.v,bub:null,bubs:BUBSR,
       text:"分離する前は、エンジン E と宇宙船 S が一体となって速さ $V$ で等速で進む。"},
      /* 「内力！」の吹き出しはロケットの下に置き、しっぽを上（E と S の境目）に向ける（第 35 回・千葉さんの指示） */
      {t0:tSep,t1:tSep+tExp,col:COL.inner,bub:"内力！（分離の力）",bubs:BUBSR,below:true,bubDx:44,
       text:"E と S がおたがいを押し合う力は<b>内力</b>。E は後ろ向き、S は前向きに同じ大きさの力積を受けるので、運動量の和は変わらない。",
       at:(s)=>[(s.xE+wE/2+s.xS-wS/2)/2, yc-hE/2-0.04]},
      {t0:tSep+tExp,t1:tEnd,col:COL.sys,side:true,bubs:BUBSR,bub:"分離！",
       text:"分離後、S は速く（$v_S="+fmt(vS1,2)+"$ m/s）、E は遅く（$v_E="+fmt(vE1,2)+"$ m/s）なった。どちらも前向き。S から見ると E は後ろ向きに速さ $u="+fmt(u,1)+"$ m/s で遠ざかる。運動量の和 $(M+m)V$ は変わらない。"}
    ]
  };
}

/* =======================================================================
   ⑥-2 台の上を走るラジコンカー（第 35 回：歩く人がそれらしく見えないので、ラジコンカーに変更。千葉さんの指示）
   なめらかな水平面上の台 AB（質量 M・長さ L）の中央にラジコンカー（質量 m）。台と車の重心は原点 O。
   車は右へ走り出し、台に対して d だけ進んだところで止まる（端 B には着かない）。水平方向の外力がないので、重心は O から動かない：
     m x_車 + M x_台 = 0、x_車 − x_台 = r（台に対する車の位置）→ x_台 = −m r/(m+M)、x_車 = M r/(m+M)
   走り方は、台に対する速さが 0 → 最大 → 0 となめらかに変わる形（sin²）。
   ======================================================================= */
function SCW(kk){
  kk=kk||{}; const m=2.0*(kk.kmA||1), M=4.0*(kk.kmB||1), mt=m+M;
  /* 第 35 回：走る時間を 5 秒に（千葉さんの指示）。速すぎず遅すぎないよう、台を 8.0 m にのばし、台に対して 3.0 m 走らせる */
  const L=8.0, hb=0.40, t0=0.40, T=5.00, tEnd=t0+T+0.60, R=3.0;           // R＝台に対して進む距離 d（端 B に着く前に止まる）
  const CAR={len:1.20, wr:0.14, hc:0.26, hk:0.20};                        // 車の長さ・車輪の半径・車体と屋根の高さ
  const Hc=2*CAR.wr+CAR.hc*0.55+CAR.hk;                                   // 車の高さ（床から屋根まで）
  const rOf=(tau)=>(tau<=0? 0 : (tau>=T? R : R*(tau/T-Math.sin(2*Math.PI*tau/T)/(2*Math.PI))));
  const wOf=(tau)=>((tau<=0||tau>=T)? 0 : (R/T)*(1-Math.cos(2*Math.PI*tau/T)));
  const aOf=(tau)=>((tau<=0||tau>=T)? 0 : (R/T)*(2*Math.PI/T)*Math.sin(2*Math.PI*tau/T));
  const VSW=vScale(2*R/T*M/mt+0.4)*1.2;
  const yPG=hb+CAR.wr*1.15+CAR.hc/2, yG=(m*yPG+M*hb/2)/mt;   // 車の重心（車体のまん中）の高さ・全体の重心の高さ
  const BUBSW=(s)=>[{x:s.xp, y:hb+Hc+1.05, col:COL.A, text:spdText(s.vp)},
                    {x:s.xb-L*0.32, y:hb+0.95, col:COL.B, text:spdText(s.vb)}];
  return {
    id:"qW", world:{x0:-5.60,x1:4.65,y0:-0.85-PANEL_H-0.34,y1:2.62}, minPxPerM:40, maxH:620, tEnd, speed:1.0,   // 実時間で再生（5 秒走る）
    fx(s,t){ const F=m*M/mt*aOf(t-t0); return [F, -F]; }, fwin:[t0,t0+T],
    massAB:[m,M], vAB:(s)=>[s.vp,s.vb], pmax:m*M/mt*2*R/T,
    slowmo:{label:'走り出しの瞬間', t0:Math.max(0,t0-0.05), t1:t0+1.20, k:0.15},
    assume:'右向きを正の向きとする。台と床の間はなめらか（摩擦なし）。ラジコンカーの車輪と台の間には摩擦があり、ラジコンカーはこの摩擦力で走る。台の長さ $L='+fmt(L,1)+'$ m。',
    panelAt:{x0:-5.45,x1:4.50,yTop:-0.85}, chainLab:["m@v","M@V"], chainWords:["走る前","止まった後"], vals:{m,M,L,R},
    snapWorld:{x0:-5.45,x1:4.45,y0:-0.70,y1:1.95}, snapH:150, snapTitle:"■ 走る前・途中・止まった後",
    snaps:[{label:"走る前",t:0,dx:0},{label:"走っている途中",t:t0+T*0.25,onlyInner:true,dx:0},{label:"止まったとき",t:tEnd,dx:0}],
    st(t){ const tau=t-t0, r=rOf(tau), w=wOf(tau);
      return {r, xb:-m*r/mt, xp:M*r/mt, vb:-m*w/mt, vp:M*w/mt, walk:(tau>0&&tau<T), done:tau>=T};
    },
    follow(s){ return 0; },
    draw(P,s,t,o){
      const c=P.c;
      P.ground(0,-5.60,4.65);
      if(!o.snap){ P.jtextW(-5.45,2.44,"台と床の間はなめらか（摩擦なし）",{size:11,col:"#aab3bd",cap:1}); }
      /* x 軸と原点 O（床に固定） */
      c.save(); c.strokeStyle=COL.ink; c.lineWidth=1.4; c.beginPath(); c.moveTo(P.X(0),P.Y(0)-1); c.lineTo(P.X(0),P.Y(0)+8); c.stroke(); c.restore();
      P.mtextW(0,-0.36,"O",{size:14,align:"center",col:COL.ink});
      if(!o.snap) P.mtextW(4.48,-0.36,"x",{size:14,align:"center",col:COL.ink});
      /* 台 AB */
      P.rectW(s.xb-L/2,0,L,hb,"#fff",COL.ink,2.2,2);
      P.mtextW(s.xb-L/2-0.16,hb+0.30,"A",{size:14,align:"center",col:COL.ink});
      P.mtextW(s.xb+L/2+0.18,hb+0.30,"B",{size:14,align:"center",col:COL.ink});
      if(o.labels && !o.snap) P.mtextW(s.xb-L*0.32,hb/2,"台:M",{size:13,align:"center",col:COL.B});
      /* ラジコンカー（車輪は台に対して転がった分だけ回る） */
      drawRCCar(P,s.xp,hb,CAR,s.r/CAR.wr,COL.A);
      if(o.labels && !o.snap) P.mtextW(s.xp-CAR.len/2-0.08,yPG+0.24,"車:m",{size:12.5,align:"right",col:COL.A});   // 車の左（外）。車体の中は車輪と重心の点でせまいので
      /* 速度（二重線）は物体の上：車は屋根の上、台は台の左側の上 */
      if(!o.onlyInner){ const gp=(o.snap? 0.20 : 0);
        vArrow(P,s.xp,hb+Hc+0.22+gp,s.vp,VSW,"v",COL.A);
        vArrow(P,s.xb-L*0.32,hb+0.24+gp,s.vb,VSW,"V",COL.B); }
      this._pAt=[{x:s.xp,y:hb+Hc+0.66,p:m*s.vp,lab:"m@v",col:COL.A},{x:s.xb-L*0.32,y:hb+0.68,p:M*s.vb,lab:"M@V",col:COL.B}];
      /* 車輪と台がおよぼし合う摩擦力（内力） */
      if(s.walk && o.inner!==false){ const F=this.fx(s,t)[0], L1=Math.max(Math.abs(F)>0.02? 16 : 0, Math.min(56,Math.abs(F)*40))*Math.sign(F);
        if(Math.abs(L1)>2){ P.vec(s.xp,hb+0.05, L1,0,COL.iA,"f",{off:11,lw:2.8,head:9});
          P.vec(s.xp,hb-0.05,-L1,0,COL.iB,"f",{off:11,lw:2.8,head:9});
          c.save(); c.beginPath(); c.arc(P.X(s.xp),P.Y(hb),4,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
          if(!o.snap) P.jtextW(s.xp,-0.62,"車輪と台の摩擦力（内力）",{size:10.5,col:COL.inner,align:"center"}); } }
      /* 車の重心・台の重心（第 37 回・千葉さんの指示）。2 つを結ぶ線分の上に全体の重心 G がある（M:m に内分） */
      { c.save(); c.strokeStyle="#9aa4ae"; c.setLineDash([2,3]); c.lineWidth=1.2; c.beginPath(); c.moveTo(P.X(s.xp),P.Y(yPG)); c.lineTo(P.X(s.xb),P.Y(hb/2)); c.stroke(); c.restore();
        const dot=(x,y,col)=>{ c.save(); c.beginPath(); c.arc(P.X(x),P.Y(y),o.snap?2.6:3.6,0,7); c.fillStyle=col; c.fill(); c.strokeStyle="#fff"; c.lineWidth=1.2; c.stroke(); c.restore(); };
        dot(s.xp,yPG,COL.A); dot(s.xb,hb/2,COL.B);
        if(!o.snap){ P.jtextW(s.xp-CAR.len/2-0.08,yPG,"車の重心",{size:10,col:COL.A,bold:true,align:"right"});   // 車の左（外）
          P.jtextW(s.xb-0.10,hb*0.30,"台の重心",{size:10,col:COL.B,bold:true,align:"right"}); } }      // 台の中・点の左（台は左へ動くので G の文字と重ならない）
      /* 全体の重心 G：はじめから終わりまで原点 O の真上から動かない */
      { const xG=(m*s.xp+M*s.xb)/mt;
        c.save(); c.strokeStyle="#e07b18"; c.setLineDash([3,3]); c.lineWidth=1.2; c.beginPath(); c.moveTo(P.X(xG),P.Y(yG)); c.lineTo(P.X(xG),P.Y(0)); c.stroke(); c.restore();
        c.save(); c.strokeStyle="#e07b18"; c.lineWidth=3; const X=P.X(xG), Y=P.Y(yG), k=6;
        c.beginPath(); c.moveTo(X-k,Y-k); c.lineTo(X+k,Y+k); c.moveTo(X-k,Y+k); c.lineTo(X+k,Y-k); c.stroke(); c.restore();
        if(!o.snap) P.jtextW(xG+0.14,hb*0.30,"全体の重心 G",{size:10,col:"#c2700f",bold:true,align:"left"}); }   // 文字は台の中・G の右下（車輪・摩擦力の矢印と重ねない）
    },
    readout(s,t){ return [{k:MV("v")+"（ラジコンカー）",v:fmt(s.vp,2),u:"m/s",wide:1},{k:MV("V")+"（台）",v:fmt(s.vb,2),u:"m/s",wide:1},
      {k:"ラジコンカーの位置 "+MV("x"),v:fmt(s.xp,2),u:"m",wide:1},{k:"台の中央の位置",v:fmt(s.xb,2),u:"m",wide:1},
      {k:"重心の位置 "+MV("x","G"),v:fmt((m*s.xp+M*s.xb)/mt,2),u:"m",wide:1}];},
    q(s){ const pp=m*s.vp,pb=M*s.vb,Kp=.5*m*s.vp*s.vp,Kb=.5*M*s.vb*s.vb;
      return {p:{parts:[{label:"ラジコンカー $m$",col:COL.A,val:pp,mass:m},{label:"台 $M$",col:COL.B,val:pb,mass:M}],total:pp+pb},
              e:{parts:[{label:"ラジコンカーの $K$",col:COL.A,val:Kp},{label:"台の $K$",col:COL.B,val:Kb}],total:Kp+Kb}};},
    events:[
      {t0:0.02,t1:t0,col:COL.v,bub:null,bubs:BUBSW,text:"ラジコンカーも台も静止している。ラジコンカーと台をまとめた重心 G は、原点 O の真上にある。"},
      {t0:t0,t1:t0+T,col:COL.inner,bub:"内力！\n（車輪と台の摩擦力）",bubs:BUBSW,
       text:"ラジコンカーの車輪が台を後ろへけり、その反作用で前へ進む。この摩擦力は<b>内力</b>なので、運動量の和は 0 のまま。ラジコンカーが右へ動くと、台は左へ動く。",
       at:(s)=>[s.xp-1.60, hb+Hc+1.05]},     // 右上の「正の向き」と重ねないよう、車の左上
      {t0:t0+T,t1:tEnd,col:COL.sys,side:true,bubs:BUBSW,bub:"重心は\n動かない",
       text:"ラジコンカーが止まると、台も止まる。ラジコンカーは右へ $"+fmt(M*R/mt,2)+"$ m、台は左へ $"+fmt(m*R/mt,2)+"$ m 動いた。重心 G は原点 O の真上から動いていない。"}
    ]
  };
}
/* ラジコンカー（横から見た姿）。(x, y)＝車輪が台にふれる高さ・車の中央、k＝寸法、rot＝車輪の回転角、col＝線の色 */
function drawRCCar(P,x,y,k,rot,col){
  const c=P.c, s=P.s, X=P.X(x), Y=P.Y(y), Lh=k.len*s/2, wr=k.wr*s, hc=k.hc*s, hk=k.hk*s;
  const yb=Y-wr*1.15, yt=yb-hc;                                         // 車体の下の線・上の線
  c.save(); c.lineJoin="round"; c.lineCap="round";
  /* アンテナ（後ろの上） */
  c.strokeStyle=col; c.lineWidth=1.6; c.beginPath(); c.moveTo(X-Lh*0.70,yt); c.lineTo(X-Lh*0.95,yt-hk*2.0); c.stroke();
  c.beginPath(); c.arc(X-Lh*0.95,yt-hk*2.0,2.6,0,7); c.fillStyle=col; c.fill();
  /* 屋根（台形）と車体 */
  c.beginPath(); c.moveTo(X-Lh*0.50,yt); c.lineTo(X-Lh*0.30,yt-hk); c.lineTo(X+Lh*0.28,yt-hk); c.lineTo(X+Lh*0.52,yt); c.closePath();
  c.fillStyle="#fff"; c.fill(); c.strokeStyle=col; c.lineWidth=2.2; c.stroke();
  c.beginPath(); if(c.roundRect) c.roundRect(X-Lh,yt,2*Lh,hc,5); else c.rect(X-Lh,yt,2*Lh,hc);
  c.fillStyle="#fff"; c.fill(); c.stroke();
  /* 車輪（2 つ）：転がった分だけスポークが回る */
  [-0.58,0.58].forEach(f=>{ const cx=X+Lh*f, cy=Y-wr;
    c.beginPath(); c.arc(cx,cy,wr,0,7); c.fillStyle="#3d4753"; c.fill();
    c.beginPath(); c.arc(cx,cy,wr*0.45,0,7); c.fillStyle="#fff"; c.fill();
    c.strokeStyle="#fff"; c.lineWidth=1.6; c.beginPath();
    for(let i=0;i<3;i++){ const a=rot+i*Math.PI*2/3; c.moveTo(cx,cy); c.lineTo(cx+Math.cos(a)*wr*0.92, cy+Math.sin(a)*wr*0.92); }
    c.stroke(); c.beginPath(); c.arc(cx,cy,wr*0.18,0,7); c.fillStyle="#3d4753"; c.fill(); });
  c.restore();
}

/* ---- ⑥-1 ロケットの分離 ---- */
DEFS.m6sR = { id:"m6sR", num:"1", title:"ロケットの分離",
  /* 第 38 回：3 行以内に。v_E・v_S の記号や「E も前向きに進む」はスタートを押せば図で分かるので省いた */
  desc:"<p>宇宙船 S（質量 $m=1.0$ kg）とエンジン E（質量 $M=2.0$ kg）が結合し、速さ $V=2.0$ m/s で進む。E を<span class=\"hl\">後方に分離</span>すると、S 上の観測者に対する E の相対的な速さは $u=1.5$ m/s になる。</p>",
  descFn:(v)=>"<p>宇宙船 S（質量 "+symVal(v.kmB||1,"m",1.0,"kg")+"）とエンジン E（質量 "+symVal(v.kmA||1,"M",2.0,"kg")+"）が結合し、速さ $V=2.0$ m/s で進む。E を<span class=\"hl\">後方に分離</span>すると、S 上の観測者に対する E の相対的な速さは $u=1.5$ m/s になる。</p>",
  showF:false, viewBtn:{seg:["外から見る","宇宙船 S 上の観測者から見る"]},
  adj:{masses:[{k:"kmA",name:"エンジン E",sym:"M",opts:[1,2,3],def:1},{k:"kmB",name:"宇宙船 S",sym:"m",opts:[1,2,3],def:1}], note:"（ロケットの速さ $V$ と相対的な速さ $u$ は変えません）"},
  make(v){ const sc=SCR(v), V=sc.vals;
    return portScene(sc, {syms:{mA:"M",mB:"m",vA:"V",vB:"V",vA1:"v_E",vB1:"v_S",nameA:"エンジン E",nameB:"宇宙船 S"},
    fA:"E が受けた分離の力", fB:"S が受けた分離の力", vNote:["S は速く、E は遅くなる","（どちらも前向き）"], vWhere:"mr", eNote:["分離のしくみが仕事をしたので","運動エネルギーの和は増える"], eWhere:"br",
    eqExtra:(s0,s1,sc2)=>[
      {title:"宇宙船 S に対するエンジン E の相対的な速さ $u$", badge:"ok", lines:["v_S-v_E=u\\qquad "+fmt(V.vS1,2)+"-"+fmt(V.vE1,2)+"="+fmt(V.u,1)]},
      {title:"運動エネルギーの和", badge:"ng", lines:["\\tfrac12(M+m)V^2\;\\to\;\\tfrac12Mv_E^2+\\tfrac12mv_S^2\\qquad "+fmt(V.K0,2)+"\\ \\text{J}\;\\to\;"+fmt(.5*V.M*V.vE1*V.vE1+.5*V.m*V.vS1*V.vS1,2)+"\\ \\text{J}"],
       note:"増えた分は、分離のしくみ（ばねや火薬など）がした仕事。運動量は保存しても、運動エネルギーは保存しない。"}],
    note:`<div class="ttl">＜考え方＞</div><ol><li>分離のときに E と S がおよぼし合う力は<b>内力</b>。大きさが同じで向きが逆（作用・反作用）なので、力積も打ち消し合う。</li>
      <li>宇宙空間で外力ははたらかないので、<b>運動量の和は分離の前後で変わらない</b>：$(M+m)V=Mv_E+mv_S$。</li>
      <li>未知数は $v_E$ と $v_S$ の 2 つ。もう 1 つの式が、次の「相対的な速さ」の式。</li></ol>
      <div class="ttl" style="margin-top:1em">宇宙船 S 上の観測者に対するエンジン E の相対的な速さ $u$ について</div>
      <p>$u$ は、<b>分離した後の宇宙船 S に乗っている観測者</b>から見たエンジン E の速さ。S から見ると E は<b>後ろ向き</b>に遠ざかるので、S に対する E の相対速度は $v_E-v_S=-u$、つまり $$v_S-v_E=u$$</p>
      <p>※「外の観測者（宇宙空間に止まっている観測者）から見た E の速さ」でも、「分離する前のロケット（速さ $V$）から見た E の速さ」でもない。<b>だれから見た速さか</b>を、問題文の「〜に対する」で必ず確かめよう。</p>
      <p>運動量保存の式と連立すると $$v_S=V+\\frac{M}{M+m}u,\\qquad v_E=V-\\frac{m}{M+m}u$$ いまの値では $v_S=${fmt(V.vS1,2)}$ m/s、$v_E=${fmt(V.vE1,2)}$ m/s（差はちょうど $u=${fmt(V.u,1)}$ m/s）。</p>
      <p>左上のスイッチで「宇宙船 S 上の観測者から見る」にすると、S は止まって見え、E が後ろ向きに速さ $u$ で遠ざかっていくようすが見える。</p>`}); } };

/* ---- ⑥-2 台の上を走るラジコンカー ---- */
DEFS.m6sW = { id:"m6sW", num:"2", title:"台の上を走るラジコンカー",
  desc:"<p>なめらかな水平面上の台 AB（質量 $M=4.0$ kg）の中央にラジコンカー（質量 $m=2.0$ kg）がのっていて、全体の重心は原点 O にある。ラジコンカーが<span class=\"hl\">台に対して $d=3.0$ m 走って止まる</span>。</p>",
  descFn:(v)=>"<p>なめらかな水平面上の台 AB（質量 "+symVal(v.kmB||1,"M",4.0,"kg")+"）の中央にラジコンカー（質量 "+symVal(v.kmA||1,"m",2.0,"kg")+"）がのっていて、全体の重心は原点 O にある。ラジコンカーが<span class=\"hl\">台に対して $d=3.0$ m 走って止まる</span>。</p>",
  showF:false,
  adj:{masses:[{k:"kmA",name:"ラジコンカー",sym:"m",opts:[1,2,3],def:1},{k:"kmB",name:"台",sym:"M",opts:[1,2,3],def:1}], note:"（はじめは静止しているので、初速の調整はありません）"},
  make(v){ const sc=SCW(v), V=sc.vals, mt=V.m+V.M, dxb=-V.m*V.R/mt, dxp=V.M*V.R/mt;
    return portScene(sc, {syms:{mA:"m",mB:"M",vA:"\\cdot 0",vB:"\\cdot 0",vA1:"v",vB1:"V",nameA:"ラジコンカー",nameB:"台"},
    fA:"ラジコンカーが受けた摩擦力", fB:"台が受けた摩擦力", vNote:["ラジコンカーが右へ進むと台は左へ","重心の速度はいつも 0"], vWhere:"mr", eNote:["モーター（電池）が仕事をして","運動エネルギーが生まれる"], eWhere:"tr",
    eqExtra:(s0,s1,sc2)=>[
      {title:"重心の位置（はじめ ＝ あと）", badge:"ok", lines:["x_G=\\frac{m\\,x_{\\text{車}}+M\\,x_{\\text{台}}}{m+M}=0"]},
      {title:"ラジコンカーと台の移動距離", lines:["m\\,\\Delta x_{\\text{車}}+M\\,\\Delta x_{\\text{台}}=0,\\quad \\Delta x_{\\text{車}}-\\Delta x_{\\text{台}}=d",
        "\\Delta x_{\\text{台}}=-\\frac{m}{m+M}\\,d="+fmt(dxb,2)+"\\ \\text{m},\\quad \\Delta x_{\\text{車}}=\\frac{M}{m+M}\\,d="+fmt(dxp,2)+"\\ \\text{m}"]}],
    note:`<div class="ttl">＜考え方＞</div><ol><li>ラジコンカーの車輪は台を後ろへけり、その反作用で前へ進む。車輪と台の摩擦力は<b>内力</b>。床はなめらかなので、水平方向の外力ははたらかない。</li>
      <li>はじめは静止しているので、<b>運動量の和は 0 のまま</b>：$0=mv+MV$。ラジコンカーが右へ進むと、台は左へ動く。ラジコンカーが止まれば台も止まる。</li>
      <li>運動量の和が 0 なので、重心の速度も 0。<b>重心は動かない</b>。</li></ol>
      <div class="ttl" style="margin-top:1em">物体系の重心の位置はどこにあるか</div>
      <p>ラジコンカー（質量 $m$・位置 $x_{\\text{車}}$）と台（質量 $M$・中央の位置 $x_{\\text{台}}$）をまとめた物体系の重心 G の位置は $$x_G=\\frac{m\\,x_{\\text{車}}+M\\,x_{\\text{台}}}{m+M}$$ G は、ラジコンカーと台の中央を結ぶ線分を<b>質量の逆比 $M:m$ に内分する点</b>で、重いほうに近い。</p>
      <p>はじめはラジコンカーも台の中央も $x=0$ にあるので、$x_G=0$（原点 O）。重心の速度 $v_G=\\dfrac{mv+MV}{m+M}$ は、運動量の和が 0 なのでいつも 0。だから、ラジコンカーが走っているあいだも止まったあとも、<b>重心はずっと原点 O の真上</b>にある（図のオレンジの ×）。</p>
      <p>ラジコンカーが台に対して $d$ だけ進むと、重心が動かないことから $m\\,\\Delta x_{\\text{車}}+M\\,\\Delta x_{\\text{台}}=0$。いまの値では、ラジコンカーは右へ ${fmt(dxp,2)} m、台は左へ ${fmt(-dxb,2)} m 動く（足すと $d=${fmt(V.R,1)}$ m）。</p>
      <p>内力だけがはたらくとき、重心の速度が一定になることは <a href="#m5s41">⑤-4-1</a> でも確かめられる。</p>`}); } };

