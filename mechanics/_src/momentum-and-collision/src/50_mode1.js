/* ===== 50_mode1.js ===== */
/* =========================================================================
   1 : 運動量と力積の関係
   ========================================================================= */
const DT_C = 0.20;          // 接触時間 Δt [s]（全体で共通）
const PSC  = 24;            // 運動量の矢印の縮尺 [px / (kg·m/s)]
const VSC1 = 22;            // 速度の矢印の縮尺 [px / (m/s)]
const FSC1 = 2.0;           // 力の矢印の縮尺 [px / N]（接触中の力に厳密に比例）

/* -------------------------------------------------------------------------
   1-1 直線上で動く物体に力積を加える（ハンマーでたたく）
   ------------------------------------------------------------------------- */
DEFS.m1s1 = {
  id:"m1s1", num:"1", title:"直線上で動く物体に力積を加える（ハンマーでたたく）", short:"運動量変化と力積の関係（直線上）",
  /* 説明文は 3 行以内。スタートを押せば見て分かることは書かない。オレンジ（.hl）は「何が起きるか」の一言（第 38 回） */
  desc:"<p>なめらかな水平面を速さ $v=2.0$ m/s で等速で動く物体（質量 $m=2.0$ kg）を、<span class=\"hl\">ハンマーで 1 回たたく</span>。</p>",
  descFn:(v)=>"<p>なめらかな水平面を"+(v.kv===0?"静止している":"速さ "+symVal(v.kv,"v",2.0,"m/s")+" で等速で動く")+"物体（質量 "+symVal(v.mk||1,"m",2.0,"kg")+"）を、<span class=\"hl\">ハンマーで 1 回たたく</span>。</p>",
  vars:[{k:"J", label:"$|\\vec{F}\\Delta t|$", min:0, max:6, step:0.5, def:2.0, unit:"N·s", dec:1}],
  adj:{masses:[{k:"mk",sym:"m",opts:[1,2,3],def:1}], speeds:[{k:"kv",sym:"v",opts:[0,1,2,3],def:1}]},
  make(v){
    const m=2.0*v.mk, v0=2.0*(v.kv===undefined?1:v.kv), J=v.J, DT=DT_C;
    const psc=pScale(m*(v0+6/m)), vsc=vScale(v0+6/m);          // 矢印の縮尺（大きな質量・速さでもはみ出さない）
    const sz=Math.sqrt(v.mk);                            // 物体の大きさ：面積が質量に比例（辺は √m 倍）
    const w=0.64*sz, h=0.50*sz, xb0=0.90;
    /* たたく時刻：速い初速を選んでも、当たる場所が図の右に寄りすぎないようにする（第 21 回） */
    const tC=Math.min(1.00, 3.40/Math.max(v0,0.5));
    const xHit=xb0+v0*tC, v1=v0+J/m;
    /* 終わりの時刻：運動量の矢印（物体の上に中央そろえ）とラベルが右端からはみ出さない所まで
       （下限は 0.12 s。0.45 s にしていたため、質量 3m・初速 3v・力積 6.0 で物体が図の外へ出ていた） */
    const tEnd=tC+DT_C+0.6*clamp((8.0-xHit-(m*v1*psc/2)/60-0.55)/Math.max(v1,0.5), 0.12, 1.10);   // 衝突後は短め（60%）
    const Lh=0.95, alpha=75*Math.PI/180;               // 柄の長さ・当たる瞬間の柄の傾き（つけ根が上、頭が下）
    const headOff=0.32;                                  // 頭の半分の長さ（頭の軸＝当たる向き。drawHammer の HL0/2 = 20/64 m）
    const Tx=xHit-w/2-headOff, Ty=h*0.70;                // 当たる瞬間の頭の中心
    const Px=Tx-Lh*Math.cos(alpha), Py=Ty+Lh*Math.sin(alpha);
    /* 頭は左上から反時計回りに振り下ろされ、左を通って下から物体の左の面に当たる（当たる瞬間の頭の速度は右向き）。
       振りの大きさは |FΔt| に比例。物体の通り道（右側・低い所）には入らない */
    const phi1=2*Math.PI-alpha, phi0=(170-40*J/6)*Math.PI/180;
    const Tsw=0.40, Trb=0.50;
    const st=(t)=>{
      let x,vv,F=0,tau=-1,contact=false;
      if(t<tC){ x=xb0+v0*t; vv=v0; }
      else if(t<tC+DT){ tau=t-tC; x=xHit; vv=v0+bumpJ(J,DT,tau)/m; F=bumpF(J,DT,tau); contact=true; }
      else { x=xHit+v1*(t-tC-DT); vv=v1; }
      /* ハンマーの角度とつぶれ */
      let phi=phi0, sq=0;
      if(J>0){
        if(t>=tC-Tsw && t<tC){ const u=(t-(tC-Tsw))/Tsw; phi=phi0+(phi1-phi0)*u*u; }
        else if(t>=tC && t<tC+DT){ phi=phi1; sq=Math.sin(Math.PI*(t-tC)/DT); }
        else if(t>=tC+DT && t<tC+DT+Trb){ const u=(t-tC-DT)/Trb; phi=phi1+(phi0-phi1)*(1-(1-u)*(1-u)); }
        else if(t>=tC+DT+Trb) phi=phi0;
      }
      return {x,v:vv,F,tau,contact,phi,sq,p:m*vv,K:0.5*m*vv*vv,after:t>=tC+DT};
    };
    const Jtex=fmt(J,1), mtex=fmt(m,1);
    return {
      id:"m1s1", world:{x0:-0.10,x1:8.10,y0:-1.95,y1:2.40}, minPxPerM:60, maxH:330, tEnd,
      snapsLeft:true, snapWorld:{x0:-2.00,x1:2.00,y0:-0.30,y1:2.40}, snapH:150,
      snaps:[{label:"たたく前",t:tC*0.6,dx:st(tC*0.6).x},{label:"途中（たたいている間）",t:tC+DT/2,dx:xHit,onlyInner:true},{label:"後",t:tEnd,dx:st(tEnd).x}],
      slowmo:{label:"たたく瞬間", t0:Math.max(0,tC-0.05), t1:tC+DT+0.10, k:0.10},
      assume:'右向きを正の向きとする。接触時間 $\\Delta t=0.20$ s。接触中の力は山の形で変わり、平均の力は $\\bar{F}=|\\vec{F}\\Delta t|/\\Delta t$（山の面積 ＝ 長方形の面積）。',
      st,
      draw(P,s,t,o){
        const c=P.c;
        P.ground(0,-0.10,8.10);
        /* ---- 運動量と力積のベクトル図（一直線）：上の段＝たたく前＋力積、下の段＝たたいた後 ---- */
        { const ox=0.55, y1=-0.75, y2=-1.35, Jn=(s.tau>=0? bumpJ(J,DT,s.tau) : (s.after? J : 0));   // ベクトル図はアニメの下（地面の下）
          const p0=m*v0, pn=s.p, show2=(s.contact||s.after);
          c.save(); c.fillStyle="#1b1f24"; c.beginPath(); c.arc(P.X(ox),P.Y(y1),2.6,0,7); c.fill();
          if(show2){ c.beginPath(); c.arc(P.X(ox),P.Y(y2),2.6,0,7); c.fill(); } c.restore();
          if(p0*psc>1) P.vec(ox,y1,p0*psc,0,COL.p,null,{lw:2.6,head:11,noTick:true});
          P.jtextW(ox,y1+0.30,"（たたく前）m@v"+(p0<1e-9?" = 0":""),{size:12,col:COL.p,bold:true,align:"left"});
          if(Jn*psc>1) P.vec(ox+p0*psc/P.s,y1,Jn*psc,0,COL.J,(Jn>=J-1e-9?"@FΔt":null),{off:0,lx:-Jn*psc/2,ly:16,lw:2.6,head:11,noTick:true});
          if(show2){
            if(pn*psc>1) P.vec(ox,y2,pn*psc,0,COL.p,null,{lw:2.6,head:11,noTick:true});
            P.jtextW(ox,y2-0.30,(s.after?"（たたいた後）m@v'":"（たたいている間）m@v'"),{size:12,col:COL.p,bold:true,align:"left"});
          }
          if(s.after){ c.save(); c.strokeStyle="#9aa4ae"; c.setLineDash([3,3]); c.lineWidth=1;
            c.beginPath(); c.moveTo(P.X(ox)+(p0+J)*psc,P.Y(y1)+6); c.lineTo(P.X(ox)+(p0+J)*psc,P.Y(y2)-6); c.stroke(); c.restore(); }
          /* ---- ベクトル図の右（2 マスぶん離して）に、見出しつきで公式（第 21・22 回） ---- */
          if(!o.snap){
            const FX=4.05, SZ=14.5;
            const seg=(yw, parts, ind)=>{ let X=P.X(FX)+(ind||0); const Y=P.Y(yw);
              parts.forEach(([txt,col])=>{ P.jtext(X, Y, txt, {size:SZ, col:col, bold:true, align:"left"});
                X+=P.jwidth(txt,{size:SZ,bold:true}); }); };
            P.jtextW(FX,-0.50,"運動量の変化 ＝ 力積",{size:14.5,col:"#31465e",bold:true,align:"left"});
            seg(-0.86, [["m@v",COL.p],["　＋　","#31465e"],["@FΔt",COL.J],["　＝　","#31465e"],["m@v'",COL.p]], 24);
            P.jtextW(FX,-1.20,"変形して、",{size:14.5,col:"#31465e",bold:true,align:"left"});
            seg(-1.52, [["@FΔt",COL.J],["　＝　","#31465e"],["m@v'",COL.p],["　−　","#31465e"],["m@v",COL.p]], 24);
          }
        }
        /* ---- 物体 ---- */
        P.rectW(s.x-w/2,0,w,h,"#fff",COL.ink,2.2,2);
        if(o.labels) P.mtextW(s.x,h/2,(v.mk===1?"m":v.mk+"m"),{size:15,align:"center",col:COL.ink});
        /* 速度（物体の上・二重線の矢印）と運動量（その上）。3 コマ図の「途中」は描かない */
        if(!o.onlyInner){ const gp=(o.snap? h*0.6 : 0);                    // 3 コマ図では小球半分ぶん離す
          vArrow(P,s.x,h+0.30+gp,s.v,vsc,(s.after?"@v'":"@v"),COL.v);
          { const L=s.p*psc; if(L>4) P.vec(s.x-ctrOff(P,L),h+0.66+2*gp,L,0,COL.p,(s.after?"m@v'":"m@v"),{off:8,lalign:"left",lw:2.6,head:11,noTick:true}); } }
        /* ---- ハンマー（頭は柄に垂直な円筒。当たると長い辺（軸の向き）に、物体に接している端を固定してつぶれる） ---- */
        /* 3 コマ図の「衝突前」ではハンマーを描かない（図がせまくて物体と重なるため：第 20 回） */
        if(!(o.snap && o.snapI===0)){
          const k=P.s/64, th=-s.phi, cp=hammerComp(k,s.sq);   // つぶれた分だけ柄ごと当たる向き（局所 −y 方向）に進めて、ぶつかる面は物体に付けたまま
          drawHammer(c,P.X(Px)+cp*Math.sin(th),P.Y(Py)-cp*Math.cos(th),P.L(Lh),th,s.sq,k,-1); }
        /* ---- 接触中の力（作用・反作用。同じ作用点から 4px ずらす） ---- */
        if(s.contact && s.F>0 && o.inner!==false){
          const xL=s.x-w/2, yc=h*0.70, L=s.F*FSC1, d=2/P.s;
          P.vec(xL,yc+d, L,0,COL.iA,"F",{off:6,ly:-13,lw:3.0,head:10});          // ラベルは矢の先の少し上（物体の m と重ねない）
          P.vec(xL,yc-d,-L,0,COL.iB,"F",{off:6,ly:-13,lw:3.0,head:10});
          c.save(); c.beginPath(); c.arc(P.X(xL),P.Y(yc),4.2,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
        }
        if(o.allForces){ mgArrow(P,s.x+4/P.s,h/2,m,20/(m*G),(v.mk===1?"mg":v.mk+"mg")); NArrow(P,s.x,0,m*G,20/(m*G),"N",-8); }
      },
      readout(s,t){ return [
        {k:"速度 "+MV("v"),v:fmt(s.v,2),u:"m/s"},{k:"運動量 "+MV("p")+" = "+MV("m")+MV("v"),v:fmt(s.p,2),u:"kg·m/s",wide:1},
        {k:"力 "+MV("F"),v:fmt(s.F,1),u:"N"},{k:"運動エネルギー "+MV("K"),v:fmt(s.K,2),u:"J",wide:1}];},
      graphs(){
        const Fb=(J>0? J/DT : 0);
        return [
          {title:"F–t 図（物体が受ける力）", unit:"N", dec:0, ymax:Math.max(1,(6/DT)*(Math.PI/2)*0.42),
           series:[{label:"物体が受ける力 $F$", col:COL.iA, fn:(t)=>bumpF(J,DT,t-tC), fill:true}],
           annot:(c,mp,t,started)=>{ gDt(c,mp,tC,tC+DT,"$Δt$");
             if(started) gNote(c,mp,["山の面積 ＝ 力積","|@FΔt| = "+Jtex+" N·s"],COL.J,"tr"); }},
          {title:"#F–t 図（平均の力）", unit:"N", dec:0, ymax:Math.max(1,(6/DT)*(Math.PI/2)*0.42),
           series:[{label:"平均の力 #F = |@FΔt|/Δt", col:COL.iA, fn:(t)=>((t>=tC&&t<=tC+DT)?Fb:0), fill:true, avg:true, dash:[5,4]}],
           annot:(c,mp,t,started)=>{ gDt(c,mp,tC,tC+DT,"$Δt$");
             if(started) gNote(c,mp,["山の面積","＝ 長方形の面積","＝ 力積 "+Jtex+" N·s"],COL.J,"tr"); }},
          {title:"v–t 図（速度）", unit:"m/s", ymin:0, ymax:v0+6/m+0.2,
           series:[{label:"速度 $v$", col:COL.v, fn:(t)=>st(t).v}],
           annot:(c,mp,t,started)=>{ if(started&&J>0){ gStep(c,mp,tC+DT,v0,v1,"$Δv$ = "+fmt(J/m,1),COL.v,12); gNote(c,mp,["$Δv$ = |@FΔt|/$m$"],COL.v,"tl"); } },
           alt:{title:"p–t 図（運動量）", unit:"kg·m/s", ymin:0, ymax:(v0+6/m+0.2)*m,     // v–t 図の m 倍（m=1.0 kg なら同じ目盛り）
             series:[{label:"運動量 $p$ = $mv$", col:COL.p, fn:(t)=>st(t).p}],
             annot:(c,mp,t,started)=>{ if(started&&J>0){ gStep(c,mp,tC+DT,m*v0,m*v1,"$Δp$ = "+Jtex,COL.J,12); gNote(c,mp,["段差 $Δp$ = |@FΔt|"],COL.J,"tl"); } }}},
          {title:"K–t 図（運動エネルギー）", kind:"K", unit:"J", ymin:0, ymax:Math.max(4,0.5*m*(v0+6/m)**2*1.02),
           series:[{label:"運動エネルギー $K$ = ½$mv^2$", col:COL.T, fn:(t)=>st(t).K}],
           annot:(c,mp,t,started)=>{ if(started&&J>0) gNote(c,mp,["$K$ は $v^2$ に比例するので","段差は |@FΔt| に比例しない"],COL.T,"tr"); }}
        ];
      },
      eqs(s,t){
        const cM=TC(COL.p,mtex+'\\times '+fmt(v0,1)), cJ=TC(COL.J,Jtex), cMp=TC(COL.p,mtex+"\\times v'");
        const list=[{title:"運動量と力積の関係（たたく前 ＋ 力積 ＝ たたいた後）",
          lines:[T1_MV+'+'+T1_J+'='+T1_MVp+(s.after? '\\qquad '+cM+'+'+cJ+'='+cMp+'\\;\\Rightarrow\\; v\'='+fmt(v1,1)+'\\ \\text{m/s}' : '')]}];
        if(s.after) list.push({title:"運動量の変化 ＝ 受けた力積",
          lines:[T1_MVp+'-'+T1_MV+'='+T1_J+'\\qquad '+TC(COL.p,mtex+'\\times '+fmt(v1,1))+'-'+cM+'='+TC(COL.J,fmt(m*v1-m*v0,1))+'\\ \\text{N·s}'],
          note:"力積の大きさは F–t 図の山の面積（＝平均の力 × Δt）に等しい。"});
        return list;
      },
      note(s,t){ return `<div class="ttl">＜考え方＞</div>
        <ol><li>ハンマーが当たっている<b>短い時間 $\\Delta t$ の間だけ</b>、物体は力 $F$ を受ける（F–t 図の山）。</li>
        <li>山の面積が<b>力積 $|\\vec{F}\\Delta t|$</b>。平均の力 $\\bar F$ の長方形にすると同じ面積になる。</li>
        <li>力積の分だけ<b>運動量 $p=mv$ が変わる</b>（p–t 図の段差 ＝ $|\\vec{F}\\Delta t|$）。</li>
        <li>同じ力積でも<b>質量が大きいほど速さの変化 $\\Delta v=|\\vec{F}\\Delta t|/m$ は小さい</b>。$m$・$2m$・$3m$ で見くらべよう。</li></ol>`; },
      events:[
        {t0:0.02,t1:tC,col:COL.v,bub:"等速で動いている（"+(v0>0? "$v$ = "+fmt(v0,1)+" m/s" : "静止")+"）",
         text:"力がはたらいていないので<b>等速</b>で動いている（"+(v0>0? "速さ $v="+fmt(v0,1)+"$ m/s、質量 $m="+fmt(m,1)+"$ kg" : "静止、質量 $m="+fmt(m,1)+"$ kg")+"）。運動量は $p=mv="+fmt(m*v0,1)+"$ kg·m/s。",
         at:(s)=>[s.x, h+1.30]},
        {t0:tC,t1:tC+DT,col:COL.J,bub:"ピコッ！",sound:"pico",
         text:"ハンマーが当たっている間（$\\Delta t$）だけ、物体は力 $\\vec{F}$ を受ける。この間に受ける<b>力積 $\\vec{F}\\Delta t$</b> の分だけ運動量が変わる。ハンマーも同じ大きさで逆向きの力を受ける（作用・反作用）。",
         at:(s)=>[s.x, h+1.30]},
        {t0:tC+DT,t1:tEnd,bubT1:tC+DT+0.55,col:COL.p,bub:(J>0?"速さ "+fmt(v0,1)+" → "+fmt(v1,1)+" m/s":"力積 0：速さは変わらない"),
         text:(J>0? "たたく前の速さ $"+fmt(v0,1)+"$ m/s が、たたいたあとは $"+fmt(v1,1)+"$ m/s になった（$\\Delta v=|F\\Delta t|/m="+fmt(J/m,1)+"$ m/s）。あとは力がはたらかないので、運動量 $mv'$ のまま等速で動く。$mv+F\\Delta t=mv'$ を図の上のベクトル図と立式で確かめよう。"
                  : "力積が $0$ なので運動量は変わらず、速さも変わらない。スライドバーで $|\\vec{F}\\Delta t|$ を大きくしてみよう。"),
         at:(s)=>[s.x, h+1.30]}
      ]
    };
  }
};

/* -------------------------------------------------------------------------
   1-2 平面上を動く物体に力積を加える（バットで向きを変える・真上から見た図）
   ------------------------------------------------------------------------- */
function dirWord(ang){                    // ang：東から反時計回り [deg] → 「北西向き」
  const names=["東","北東","北","北西","西","南西","南","南東"];
  let a=((ang%360)+360)%360; const i=Math.round(a/45)%8; return names[i]+"向き";
}
DEFS.m1s2 = {
  id:"m1s2", num:"2", title:"平面上を動く物体に力積を加える（バットで向きを変える）", short:"運動量変化と力積の関係（平面上）",
  viewBtn:{label:"🧊 3次元に戻る", on:"真上から見る", v3d:true},
  desc:"<p>真上から見た図。なめらかな水平面上を速さ $2v=8.0$ m/s で等速で動くボール（質量 $m=0.50$ kg）に、<span class=\"hl\">バットを当てて進む向きを変える</span>。</p>",
  descFn:(v)=>"<p>真上から見た図。なめらかな水平面上を"+(v.kv===0?"静止している":"速さ "+symVal(v.kv,"v",4.0,"m/s")+" で等速で動く")+"ボール（質量 "+symVal(v.km||1,"m",0.50,"kg",2)+"）に、<span class=\"hl\">バットを当てて進む向きを変える</span>。</p>",
  noForceBtn:true,
  vars:[{k:"J", label:"$|\\vec{F}\\Delta t|$", min:0, max:6, step:0.5, def:5.5, unit:"N·s", dec:1},
        {k:"th", label:"$\\theta$", min:15, max:90, step:15, def:45, unit:"°", dec:0}],
  /* 「ねらい」のプリセット（スライドバーの右・オレンジ）：第 21 回 */
  presetLabel:"バットの当て方",
  /* 力積の上限は 6.0 N·s なので、そのねらいが実現できる質量・初速（$m$・$2v$）にもどしてから設定する */
  presets:[{label:"向きが 90° 変わるだけ", set:()=>({km:1, kv:2, th:45, J:5.5})},
           {label:"静止させる",            set:()=>({km:1, kv:2, th:90, J:4.0})},
           {label:"逆向きに打ち返す",      set:()=>({km:1, kv:2, th:90, J:6.0})}],
  adj:{masses:[{k:"km",sym:"m",opts:[1,2,3],def:1}], speeds:[{k:"kv",sym:"v",opts:[0,1,2,3],def:2}]},
  make(v){
    const m=0.50*(v.km||1), v0=4.0*(v.kv===undefined?2:v.kv), J=v.J, th=v.th*Math.PI/180, DT=DT_C, r=0.20*Math.sqrt(v.km||1);
    const psc=pScale(m*v0+6), vsc=vScale(v0+6/m), K2=Math.min(30, 170/Math.max(m*v0+6,1e-6));   // 左上のベクトル図は大きめに
    const ux=Math.cos(th), uy=Math.sin(th), nx=-Math.sin(th), ny=Math.cos(th);   // u＝バットの向き、n＝バットが押す向き
    const xH=4.35, yH=1.25, x0=(v0>0? 0.55 : xH), tC=(v0>0? (xH-x0)/v0 : 0.95);      // 当たる位置は固定。速いほど早く当たる
    const p0=m*v0, p1x=p0+J*nx, p1y=J*ny, v1x=p1x/m, v1y=p1y/m, v1=Math.hypot(v1x,v1y);
    const ang1=Math.atan2(v1y,v1x)*180/Math.PI;
    /* 終わりの時刻：はね返ったボールが図の外に出る前まで */
    let dEx=9; [[v1x,0.35,7.35,xH],[v1y,0.35,4.45,yH]].forEach(([vv,lo,hi,c0])=>{ if(vv>1e-6) dEx=Math.min(dEx,(hi-c0)/vv); else if(vv<-1e-6) dEx=Math.min(dEx,(lo-c0)/vv); });
    const tEnd=tC+DT+0.6*clamp(0.92*dEx,0.15,0.70);
    const A=0.28+0.42*J/6, Tsw=0.40, Trb=0.45;                 // バットの振り（|FΔt| が大きいほど大きい）
    const BL=1.65, bcx0=xH-nx*r-ux*0.38, bcy0=yH-ny*r-uy*0.38;  // 当たる瞬間のバットの中心
    const st=(t)=>{
      let x,y,vx,vy,F=0,tau=-1,contact=false,off=-A;
      if(t<tC){ x=x0+v0*t; y=yH; vx=v0; vy=0; if(t>=tC-Tsw){ const u=(t-(tC-Tsw))/Tsw; off=-A*(1-u*u); } }
      else if(t<tC+DT){ tau=t-tC; x=xH; y=yH; const Jn=bumpJ(J,DT,tau); vx=v0+Jn*nx/m; vy=Jn*ny/m; F=bumpF(J,DT,tau); contact=true; off=0; }
      else { const d=t-tC-DT; x=xH+v1x*d; y=yH+v1y*d; vx=v1x; vy=v1y; const u=Math.min(1,d/Trb); off=A*0.35*(1-(1-u)*(1-u)); }
      return {x,y,vx,vy,F,tau,contact,off,px:m*vx,py:m*vy,K:0.5*m*(vx*vx+vy*vy),after:t>=tC+DT,
              bx:bcx0+nx*off, by:bcy0+ny*off};
    };
    const Jtex=fmt(J,2), thd=v.th;
    return {
      ripples:[{t:tC, at:()=>[xH-nx*r, yH-ny*r]}],                   // バットがボールに当たった点から輪が広がる（第 39 回）
      id:"m1s2", world:{x0:-0.10,x1:7.70,y0:-0.95,y1:4.75}, minPxPerM:58, maxH:360, tEnd, posDir:{type:"2d",xl:"x",xn:"東",yl:"y",yn:"北"},
      bubBox:{x0:-0.10,x1:6.30},                                       // 吹き出しは右上の「正の向き」にかぶらない所まで
      snapsLeft:true, snapWorld:{x0:2.00,x1:6.70,y0:0.10,y1:4.30}, snapH:170,
      snaps:[{label:"当たる前",t:tC*0.6},{label:"途中（当たっている間）",t:tC+DT/2,onlyInner:true},{label:"後",t:tEnd}],
      plane3d:{x0:0.10,x1:7.55,y0:0.10,y1:4.55},                       // 斜め上から見るときの「なめらかな水平面」の範囲
      slowmo:{label:"当たる瞬間", t0:Math.max(0,tC-0.05), t1:tC+DT+0.10, k:0.10},
      assume:'東向きを $x$、北向きを $y$ とする。接触時間 $\\Delta t=0.20$ s。バットは進む向きと角 $\\theta$ をなし、力積 $\\vec{F}\\Delta t$ はバットに垂直。真上から見た図なので重力・垂直抗力は考えない。',
      st,
      draw(P,s,t,o){
        const c=P.c;
        /* ===== 斜め上から見た 3 次元の図（スタート前・「3 次元で見る」のとき） ===== */
        if(o.v3d && o.cam){
          const cam=o.cam, rect=this.plane3d;
          draw3dGround(P,cam,rect,{step:1,xl:"$x$（東）",yl:"$y$（北）",axAt:[rect.x1-1.5,rect.y0+0.30]});
          /* バット（板の上の長方形。進む向きと角 θ） */
          { const bx=s.bx, by=s.by, hw=0.115, hl=BL/2, cs=Math.cos(th), sn=Math.sin(th);
            const pts=[[-hl,-hw],[hl,-hw],[hl,hw],[-hl,hw]].map(q=>[bx+q[0]*cs-q[1]*sn, by+q[0]*sn+q[1]*cs]);
            poly3(P,cam,pts,0.26,"#c49a5e","#8a6529",1.6); }
          /* ボールと速度・運動量 */
          ball3(P,cam,s.x,s.y,r,"#fff",COL.ink,2.2);
          { const sp=Math.hypot(s.vx,s.vy);
            if(sp>0.05){ const k=1.0/Math.max(1,v0/1.6);
              arr3(P,cam,[s.x,s.y,r],[s.x+s.vx*k,s.y+s.vy*k,r],COL.v,(s.after?"@v'":"@v"),{dbl:true,lw:2.2});
              const kp=k/Math.max(m,0.25)*0.7;
              arr3(P,cam,[s.x,s.y,r*1.9],[s.x+s.px*kp,s.y+s.py*kp,r*1.9],COL.p,(s.after?"m@v'":"m@v"),{lw:2.6}); } }
          /* 接触中の力積の向き */
          if(s.contact && s.F>0 && o.inner!==false)
            arr3(P,cam,[s.x,s.y,r],[s.x+nx*0.9,s.y+ny*0.9,r],COL.iA,"F",{lw:3.0,head:12});
          P.jtext(10,40,"■ 斜め上から見た図（ドラッグで視点が回ります）",{size:11.5,col:"#31465e",bold:true});
          P.jtext(10,57,"▶ 右上の「真上から見る」で、真上からの図になります",{size:11,col:"#c2700f",bold:true});
          return;
        }
        /* うすい方眼と方位 */
        c.save(); c.strokeStyle="#eef1f4"; c.lineWidth=1;
        for(let gx=0;gx<=7.7;gx+=1){ c.beginPath(); c.moveTo(P.X(gx),P.Y(-0.85)); c.lineTo(P.X(gx),P.Y(4.75)); c.stroke(); }
        for(let gy=0;gy<=4.75;gy+=1){ c.beginPath(); c.moveTo(P.X(-0.1),P.Y(gy)); c.lineTo(P.X(7.7),P.Y(gy)); c.stroke(); }
        c.restore();
        /* ---- ベクトル三角形（右下の空いた所。3 コマ図では描かない） ---- */
        if(!o.snap){ const ox=1.35, oy=2.55, Jn=(s.tau>=0? bumpJ(J,DT,s.tau) : (s.after? J : 0));   // ベクトル図は左上（大きめ）
          const X0=P.X(ox), Y0=P.Y(oy), lin=(v.th>=85);   // θ≈90°：3 本が一直線に重なるので、2-1 と同じく段をずらす
          c.save(); c.fillStyle="#1b1f24"; c.beginPath(); c.arc(X0,Y0,2.6,0,7); c.fill(); c.restore();
          if(p0*K2>1) P.vec(ox,oy,p0*K2,0,COL.p,null,{lw:2.6,head:11,noTick:true});
          if(lin){ const dy=16;                                            // 上の段＝力積、中＝当たる前、下の段＝当たった後
            P.jtext(X0+p0*K2+8,Y0,"（当たる前）m@v"+(p0<1e-9?" = 0":""),{size:12,col:COL.p,bold:true,align:"left"});   // 矢印の右（左は図の端）
            if(Jn*K2>1){
              P.vec(ox+p0*K2/P.s,oy+dy/P.s,Jn*K2*nx,0,COL.J,(Jn>=J-1e-9?"@FΔt":null),{off:0,lx:-Jn*K2*nx/2,ly:-14,lw:2.6,head:11,noTick:true});
              c.save(); c.strokeStyle="#9aa4ae"; c.setLineDash([3,3]); c.lineWidth=1; c.beginPath(); c.moveTo(X0+p0*K2,Y0-5); c.lineTo(X0+p0*K2,Y0-dy+4); c.stroke(); c.restore(); }
            if(s.after||s.contact){ const px=s.px*K2;
              if(Math.abs(px)>2) P.vec(ox,oy-dy/P.s,px,0,COL.p,null,{lw:2.6,head:11,noTick:true});
              c.save(); c.fillStyle="#1b1f24"; c.beginPath(); c.arc(X0,Y0+dy,2.6,0,7); c.fill(); c.restore();
              if(s.after){ P.jtext(X0+px/2,Y0+dy+14,"（当たった後）m@v'"+(Math.abs(px)<=2?" = 0":""),{size:12,col:COL.p,bold:true,align:"center"});
                c.save(); c.strokeStyle="#9aa4ae"; c.setLineDash([3,3]); c.lineWidth=1; c.beginPath(); c.moveTo(X0+px,Y0-dy+5); c.lineTo(X0+px,Y0+dy-4); c.stroke(); c.restore(); } }
          } else {
          P.jtext(X0+p0*K2/2,Y0+15,"（当たる前）m@v",{size:12,col:COL.p,bold:true,align:"center"});
          if(Jn*K2>1){ const bx=ox+p0*K2/P.s;
            P.vec(bx,oy,Jn*K2*nx,-Jn*K2*ny,COL.J,(Jn>=J-1e-9?"@FΔt":null),{off:0,lx:-Jn*K2*nx/2+12*ny,ly:Jn*K2*ny/2+12*nx,lw:2.6,head:11,noTick:true}); }
          if(s.after||s.contact){ const px=s.px*K2, py=-s.py*K2, L=Math.hypot(px,py);
            if(L>2){ P.vec(ox,oy,px,py,COL.p,null,{lw:2.6,head:11,noTick:true});
              if(s.after){ /* ラベルは三角形の外側（上または左）に置く */
                let n1x=py/L, n1y=-px/L; if(n1y>1e-6 || (Math.abs(n1y)<=1e-6 && n1x>0)){ n1x=-n1x; n1y=-n1y; }
                const d=(Math.abs(py)<1? 30 : 16), al=(n1x<-0.3?"right":(n1x>0.3?"left":"center"));   // ラベルの側に合わせて寄せる
                P.jtext(X0+px/2+d*n1x, Y0+py/2+d*n1y, "（当たった後）m@v'",{size:12,col:COL.p,bold:true,align:al}); } } }
          }
          if(o.started&&s.after) P.jtextW(0.25,(lin?2.55-0.95:2.05),"m@v ＋ @FΔt ＝ m@v'"+(lin?"（一直線）":"（ベクトルの三角形）"),{size:11,col:"#c2700f",bold:true,align:"left"});
        }
        /* ---- バット ---- */
        drawBat(c,P.X(s.bx),P.Y(s.by),P.L(BL),-th,P.s/64);
        /* ---- ボールと速度・運動量（進む向きの左がわに離して置く） ---- */
        P.ball(s.x,s.y,r,"#fff",COL.ink,2.2);
        if(!o.onlyInner){ const sp=Math.hypot(s.vx,s.vy); if(sp>0.05){ const ex=s.vx/sp, ey=s.vy/sp, lx=-ey, ly=ex, gp=(o.snap? r : 0);
            if(o.labels) P.mtextW(s.x-lx*0.40-ex*0.10,s.y-ly*0.40-ey*0.10,"m",{size:15,align:"center",col:COL.ink});   // 矢印と反対がわ
            const L=sp*vsc, Lp=Math.hypot(s.px,s.py)*psc;
            P.vec(s.x+lx*(0.32+gp)-ex*ctrOff(P,L), s.y+ly*(0.32+gp)-ey*ctrOff(P,L), ex*L,-ey*L, COL.v,(s.after?"@v'":"@v"),{off:12,lw:2.2,tick:"vel"});
            P.vec(s.x+lx*(0.66+2*gp)-ex*ctrOff(P,Lp), s.y+ly*(0.66+2*gp)-ey*ctrOff(P,Lp), ex*Lp,-ey*Lp, COL.p,(s.after?"m@v'":"m@v"),{off:14,lw:2.6,head:11,noTick:true}); } }
        /* ---- 接触中の力（作用・反作用） ---- */
        if(s.contact && s.F>0 && o.inner!==false){
          const cx=s.x-nx*r, cy=s.y-ny*r, L=s.F*1.2, d=2/P.s;
          P.vec(cx+ux*d,cy+uy*d, nx*L,-ny*L,COL.iA,"F",{off:11,lw:3.0,head:10});
          P.vec(cx-ux*d,cy-uy*d,-nx*L, ny*L,COL.iB,"F",{off:11,lw:3.0,head:10});
          c.save(); c.beginPath(); c.arc(P.X(cx),P.Y(cy),4.2,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
        }
        /* 角 θ（バットと、ボールの進む向き） */
        if(o.labels){ const ax=s.bx+ux*BL*0.42, ay=s.by+uy*BL*0.42;
          P.line(ax,ay,ax+0.75,ay,"#8b96a2",1.1,[4,3]);
          P.angle(ax,ay,0,th,0.34,"θ","#5b6672"); }
      },
      readout(s,t){ return [
        {k:MV("v","x"),v:fmt(s.vx,2),u:"m/s"},{k:MV("v","y"),v:fmt(s.vy,2),u:"m/s"},
        {k:"速さ |"+MV("v")+"|",v:fmt(Math.hypot(s.vx,s.vy),2),u:"m/s",wide:1},
        {k:"|"+MV("p")+"|",v:fmt(Math.hypot(s.px,s.py),2),u:"kg·m/s",wide:1},
        {k:"力 "+MV("F"),v:fmt(s.F,1),u:"N"},{k:MV("K"),v:fmt(s.K,2),u:"J"}];},
      graphs(){
        const Fb=(J>0? J/DT : 0);
        return [
          {title:"F–t 図（ボールが受ける力）", unit:"N", dec:0, ymax:Math.max(1,(6/DT)*(Math.PI/2)*0.42),
           series:[{label:"ボールが受ける力の大きさ $F$", col:COL.iA, fn:(t)=>bumpF(J,DT,t-tC), fill:true}],
           annot:(c,mp,t,started)=>{ gDt(c,mp,tC,tC+DT,"$Δt$"); if(started) gNote(c,mp,["山の面積 ＝ 力積","|@FΔt| = "+Jtex+" N·s"],COL.J,"tr"); }},
          {title:"#F–t 図（平均の力）", unit:"N", dec:0, ymax:Math.max(1,(6/DT)*(Math.PI/2)*0.42),
           series:[{label:"平均の力 #F = |@FΔt|/Δt", col:COL.iA, fn:(t)=>((t>=tC&&t<=tC+DT)?Fb:0), fill:true, avg:true, dash:[5,4]}],
           annot:(c,mp,t,started)=>{ gDt(c,mp,tC,tC+DT,"$Δt$"); if(started) gNote(c,mp,["山の面積","＝ 長方形の面積","＝ 力積 "+Jtex+" N·s"],COL.J,"tr"); }},
          /* 平面の運動なので、2-2 と同じく $x$ 成分・$y$ 成分をそれぞれ出す（第 21 回） */
          {title:"v–t 図（$x$ 成分）", unit:"m/s",
           series:[{label:"ボールの $v_x$", col:COL.v, fn:(t)=>st(t).vx}],
           /* 1-1 と同じように、段差が力積（の成分）であることを図の中で示す（第 22 回） */
           alt:{title:"p–t 図（$x$ 成分）", unit:"kg·m/s",
             series:[{label:"ボールの $p_x$", col:COL.p, fn:(t)=>st(t).px}],
             annot:(c,mp,t,started)=>{ if(started&&J>0){ gStep(c,mp,tC+DT,p0,p1x,"$Δp_x$",COL.J,14);
               gNote(c,mp,["段差 $Δp_x$ ＝ 力積の $x$ 成分","＝ −|@FΔt| sin "+thd+"° = "+fmt(J*nx,2)],COL.J,"bl"); } }},
           annot:(c,mp,t,started)=>{ if(started&&J>0) gStep(c,mp,tC+DT,v0,v1x,"$Δv_x$ = "+fmt(v1x-v0,2),COL.v,12); }},
          {title:"v–t 図（$y$ 成分）", unit:"m/s",
           series:[{label:"ボールの $v_y$", col:COL.v, fn:(t)=>st(t).vy}],
           alt:{title:"p–t 図（$y$ 成分）", unit:"kg·m/s",
             series:[{label:"ボールの $p_y$", col:COL.p, fn:(t)=>st(t).py}],
             annot:(c,mp,t,started)=>{ if(started&&J>0){ gStep(c,mp,tC+DT,0,p1y,"$Δp_y$",COL.J,14);
               gNote(c,mp,["段差 $Δp_y$ ＝ 力積の $y$ 成分","＝ |@FΔt| cos "+thd+"° = "+fmt(J*ny,2)],COL.J,"tl"); } }},
           annot:(c,mp,t,started)=>{ if(started&&J>0) gStep(c,mp,tC+DT,0,v1y,"$Δv_y$ = "+fmt(v1y,2),COL.v,12); }},
          {title:"K–t 図（運動エネルギー）", kind:"K", unit:"J", ymin:0, ymax:Math.max(6,0.5*m*(v0+6/m)**2*0.5),
           series:[{label:"運動エネルギー $K$ = ½$m$|$v$|²", col:COL.T, fn:(t)=>st(t).K}],
           annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,(Math.abs(v1-v0)<0.02?["速さが同じなので $K$ も同じ","（運動量は向きが変わった）"]:["$K$ は速さ |$v$| で決まる"]),COL.T,"tr"); }}
        ];
      },
      eqs(s,t){
        const list=[{title:"運動量と力積の関係（ベクトルの足し算）",
          lines:[T_MV+'+'+T_J+'='+T_MVp+(s.after? '\\qquad\\text{（図の三角形）}':'')]}];
        if(s.after){
          list.push({title:"成分に分けて（東向きを $x$、北向きを $y$）",
            lines:['x:\\; '+TC(COL.p,fmt(m,2)+'\\times '+fmt(v0,1))+TC(COL.J,'-'+Jtex+'\\sin '+thd+'^\\circ')+'='+TC(COL.p,fmt(m,2)+"\\,v_x'")+'\\;\\Rightarrow\\; v_x\'='+fmt(v1x,2)+'\\ \\text{m/s}',
                   'y:\\; '+TC(COL.p,'0')+TC(COL.J,'+'+Jtex+'\\cos '+thd+'^\\circ')+'='+TC(COL.p,fmt(m,2)+"\\,v_y'")+'\\;\\Rightarrow\\; v_y\'='+fmt(v1y,2)+'\\ \\text{m/s}'],
            note:"速さ $|\\vec{v}'|="+fmt(v1,2)+"$ m/s、向きは東から反時計回りに "+fmt(ang1,0)+"°（"+dirWord(ang1)+"）。"});
          list.push({title:"運動量の変化 ＝ 受けた力積（ベクトルの引き算）",
            lines:[T_MVp+'-'+T_MV+'='+T_J+'\\qquad |'+T_J+'|=\\sqrt{('+fmt(p1x-p0,2)+')^2+('+fmt(p1y,2)+')^2}='+Jtex+'\\ \\text{N·s}']});
        }
        return list;
      },
      note(s,t){ return `<div class="ttl">＜考え方＞</div>
        <ol><li>力積 $\\vec{F}\\Delta t$ は<b>バットが押す向き</b>（バットに垂直）にはたらく。</li>
        <li>$m\\vec{v}+\\vec{F}\\Delta t=m\\vec{v}'$ は<b>ベクトルの足し算</b>。図の三角形で、$m\\vec{v}$ の先に $\\vec{F}\\Delta t$ をつなぐと $m\\vec{v}'$ になる。</li>
        <li>運動量の変化 $m\\vec{v}'-m\\vec{v}$ が力積。<b>向きが変わるだけでも運動量は変わる</b>。</li>
        <li>1 の一直線の図と、この三角形は同じことをしている。</li></ol>`; },
      events:[
        {t0:0.02,t1:tC,col:COL.sys,side:true,bub:"東向きに等速\n（$v$ = "+fmt(v0,1)+" m/s）",
         text:"ボールは東向きに<b>等速</b>で動いている（速さ $v="+fmt(v0,1)+"$ m/s、質量 $m="+fmt(m,2)+"$ kg）。運動量は $mv="+fmt(m*v0,2)+"$ kg·m/s。"},
        {t0:tC,t1:tC+DT,col:COL.J,bub:"コン！",sound:"pon",
         text:"バットが当たっている間（$\\Delta t$）だけ、ボールはバットに垂直な向きの力 $\\vec{F}$ を受ける。その力積 $\\vec{F}\\Delta t$ の分だけ運動量ベクトルが変わる。",
         at:(s)=>[s.x, s.y+0.95]},
        {t0:tC+DT,t1:tEnd,col:COL.sys,side:true,
         bub:(v1<0.05? "止まった\n（m@v' ＝ 0）" : (J>0? ((Math.abs(ang1)<22.5 && v1<v0-1e-6)? "勢いが弱まって\n東に進んだ" : dirWord(ang1)+"に\nはね返った") : "力積 0：向きも\n速さも変わらない")),
         text:"当たる前は東向きに速さ $"+fmt(v0,1)+"$ m/s。"+(v1<0.05? "当たったあとは<b>静止した</b>（$m\\vec{v}+\\vec{F}\\Delta t=0$）。" : "はね返ったあとは "+dirWord(ang1)+"に速さ $"+fmt(v1,2)+"$ m/s"+(Math.abs(v1-v0)<0.02?"（速さは同じで向きだけ変わった）":"")+"。")+"運動量 $m\\vec{v}'$ は $m\\vec{v}$ と $\\vec{F}\\Delta t$ のベクトルの和。図の左上の三角形と立式で確かめよう。",
         at:(s)=>[s.x, s.y+0.95]}
      ]
    };
  }
};

