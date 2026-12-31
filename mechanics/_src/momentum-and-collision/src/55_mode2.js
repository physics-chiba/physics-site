/* ===== 55_mode2.js ===== */
/* =========================================================================
   3 : 反発係数
   ========================================================================= */

/* -------------------------------------------------------------------------
   3-1 1 物体の反発係数（高さ h から落として床ではね返る：鉛直方向の衝突）
   ------------------------------------------------------------------------- */
DEFS.m3s1 = {
  id:"m3s1", num:"1", title:"1物体の反発係数", maxW:430,
  desc:"<p>小球（質量 $m=1.0$ kg）を高さ $h=2.0$ m から静かに放す。<span class=\"hl\">床に当たってはね返る</span>（反発係数 $e=0.5$）。</p>",
  descFn:(v)=>"<p>小球（質量 "+symVal(v.km||1,"m",1.0,"kg")+"）を高さ "+symVal(v.kh||1,"h",2.0,"m")+" から静かに放す。<span class=\"hl\">床に当たってはね返る</span>（反発係数 $e="+fmt(v.e,1)+"$）。</p>",
  vars:[{k:"e", label:"反発係数 $e$", min:0, max:1, step:0.1, def:0.5, unit:"", dec:1, ticks:["$e=0$","$e=0.5$","$e=1$"]}],
  adj:{masses:[{k:"km",sym:"m",opts:[1,2,3],def:1}], speeds:[{k:"kh",sym:"h",opts:[1,1.5,2],def:1}], speedLabel:"落とす高さ"},
  noForceBtn:true,
  make(v){
    const m=1.0*(v.km||1), h=2.0*(v.kh||1), e=v.e, DT=DT_C, r=0.22*Math.sqrt(v.km||1), X=2.35;
    const v1=Math.sqrt(2*G*h), v2=e*v1, hUp=e*e*h;                       // 衝突直前の速さ v1（下向き）、直後の速さ v2（上向き）
    const t1=Math.sqrt(2*h/G), t2=v2/G, tEnd=t1+DT+(t2>0.08? t2 : 0.30);          // 最高点で終わる（e=0 なら少し待つ）
    const J=m*(v2+v1);                                                    // 床から受けた力積（上向き・正）
    const VSC1=vScale(v1)*0.9;
    const st=(t)=>{
      let y,vv,F=0,tau=-1,contact=false;
      if(t<t1){ y=r+h-0.5*G*t*t; vv=-G*t; }
      else if(t<t1+DT){ tau=t-t1; y=r; vv=-v1+bumpJ(J,DT,tau)/m; F=bumpF(J,DT,tau); contact=true; }
      else { const d=t-t1-DT; y=Math.max(r, r+v2*d-0.5*G*d*d); vv=(y>r+1e-9||v2>0? v2-G*d : 0); if(y<=r+1e-9 && v2-G*d<0){ vv=0; } }
      return {y,v:vv,F,tau,contact,p:m*vv,K:0.5*m*vv*vv,U:m*G*(y-r),after:t>=t1+DT,u:(tau>=0? bumpJ(1,DT,tau):(t>=t1+DT?1:0))};
    };
    const etex=fmt(e,2), E0=m*G*h, E1=m*G*hUp;
    return {
      ripples:[{t:t1, at:()=>[X,0]}],                                   // 床に当たった点から輪が広がる（第 39 回）
      id:"m3s1", world:{x0:-0.10,x1:6.20,y0:-0.95,y1:h+2.35}, minPxPerM:40, maxH:350, tEnd, posDir:{type:"2d",xl:"x",yl:"y"},
      speed:0.80,                            // 落下とはね返りはゆっくり見えすぎるので少し速く（第 21 回）
      slowmo:{label:"床に当たる瞬間", t0:Math.max(0,t1-0.05), t1:t1+DT+0.10, k:0.10},
      assume:'上向きを正の向きとする。接触時間 $\\Delta t=0.20$ s、空気の抵抗はない。衝突直前の速さ $v_1=\\sqrt{2gh}='+fmt(v1,2)+'$ m/s、直後の速さ $v_2=ev_1='+fmt(v2,2)+'$ m/s、はね上がる高さ $e^2h='+fmt(hUp,2)+'$ m。接触中の力は山の形で変わる。',
      fnote:"※ 床からの力だけ表示しています（重力の矢印は省略）",
      st,
      preBubbles(s){ return [{x:X+0.95,y:r+h+0.30,text:"静かに放す",col:COL.v}]; },
      draw(P,s,t,o){
        const c=P.c;
        P.ground(0,-0.10,6.20);
        /* 高さ h（落とす高さ）と e²h（はね返って上がる高さ）の矢印 */
        c.save(); c.strokeStyle="#d9dee4"; c.setLineDash([1.5,4]); c.lineWidth=1.1; c.lineCap="round";       // 落ちる道すじ：うすい点線
        c.beginPath(); c.moveTo(P.X(X),P.Y(0)); c.lineTo(P.X(X),P.Y(r+h)); c.stroke(); c.restore();
        c.save(); c.strokeStyle="#31465e"; c.setLineDash([6,3]); c.lineWidth=1.2;                            // 高さ h の基準線：濃い破線
        c.beginPath(); c.moveTo(P.X(0.95),P.Y(r+h)); c.lineTo(P.X(X+0.12),P.Y(r+h)); c.stroke(); c.restore();
        const showUp=(o.started && s.after && hUp>0.02);
        if(showUp){ c.save(); c.strokeStyle="#9ad7b6"; c.setLineDash([4,4]); c.lineWidth=1.2;
          c.beginPath(); c.moveTo(P.X(X-0.12),P.Y(r+hUp)); c.lineTo(P.X(3.25),P.Y(r+hUp)); c.stroke(); c.restore(); }
        P._skipTick=true;
        P.arrowPx(0.95,0,0,-P.L(r+h)/P.k,"#31465e",1.8,9); P.arrowPx(0.95,r+h,0,P.L(r+h)/P.k,"#31465e",1.8,9);
        if(showUp){ P.arrowPx(3.25,0,0,-P.L(r+hUp)/P.k,"#1c8f4a",1.8,9); P.arrowPx(3.25,r+hUp,0,P.L(r+hUp)/P.k,"#1c8f4a",1.8,9); }
        P._skipTick=false;
        P.mtextW(0.70,(r+h)/2,"h",{size:16,col:"#31465e",align:"center"});
        if(showUp) P.mtextW(3.52,(r+hUp)/2,"e^2h",{size:15,col:"#1c8f4a",align:"center"});
        /* ---- アニメが終わったら：衝突直前・直後の速度をならべて比べる図と、反発係数の式（大きく） ---- */
        if(o.started && t>=tEnd-1e-9){
          /* 中の配置は px で決める（アニメを小さくしても文字が重ならないように） */
          const bx0=3.75, bx1=6.10, by0=0.10, by1=h+1.30, cxL=4.35, cxR=5.50, rr=0.20;
          const Yt=P.Y(by1), Yb=P.Y(by0), Xm=(P.X(bx0)+P.X(bx1))/2, w2y=(Y)=>(P.oy-Y)/P.s;
          c.save(); c.fillStyle="rgba(255,255,255,.94)"; c.strokeStyle="#c9d1d9"; c.lineWidth=1;
          c.beginPath(); c.rect(P.X(bx0),Yt,P.L(bx1-bx0),Yb-Yt); c.fill(); c.stroke(); c.restore();
          const yLine=Yb-84, yb=w2y(yLine)+rr, Lmax=Math.max(10, yLine-(Yt+42));     // 下から：式 2 行・ラベル・小球の線
          const sk=P._skipTick; P._skipTick=true;
          [[cxL,"衝突直前",-v1,"速度 $v_1$（<0）"],[cxR,"衝突直後",v2,"速度 $v_2$（>0）"]].forEach(([cx,ttl,u,txt])=>{
            P.jtext(P.X(cx),Yt+12,ttl,{size:11,bold:true,col:"#31465e",align:"center"});
            c.save(); c.strokeStyle="#8b96a2"; c.lineWidth=1.2; c.beginPath(); c.moveTo(P.X(cx-0.45),yLine); c.lineTo(P.X(cx+0.45),yLine); c.stroke(); c.restore();
            P.ball(cx,yb,rr,"#f6f7f9","#8b96a2",1.4);
            const L=Math.min(Lmax, Math.abs(u)*VSC1*0.75);
            if(L>3){ if(u<0) P.vec(cx+0.34,w2y(yLine-L),0,L,COL.v,null,{lw:2.2,head:10,dbl:true,noTick:true}); else P.vec(cx+0.34,w2y(yLine),0,-L,COL.v,null,{lw:2.2,head:10,dbl:true,noTick:true}); }   // 矢印は小球の横
            P.jtext(P.X(cx),yLine+13,txt,{size:10.5,col:COL.v,bold:true,align:"center"}); });
          P._skipTick=sk;
          P.mline(Xm, Yb-46, ["e = −", {num:"v_2",den:"v_1"}, " = "+fmt(e,2)], {size:15,align:"center",col:"#1b1f24"});
          P.mline(Xm, Yb-16, ["= −", {num:fmt(v2,2),den:"−"+fmt(v1,2)}, ""], {size:12.5,align:"center",col:"#5b6672"});
        }
        /* ---- 小球・速度・運動量 ---- */
        P.ball(X,s.y,r,"#fff",COL.ink,2.2);
        if(o.labels) P.mtextW(X-0.44,s.y+0.40,"m",{size:15,align:"center",col:COL.ink});
        let vlab="@v"; if(s.after||(s.contact&&s.v>=0)) vlab="@v_2"; else if(s.contact||(t>0 && t1-t<0.12)) vlab="@v_1";
        vArrowV(P,X+0.50,s.y,s.v,VSC1,vlab,COL.v);
        { const L=s.p*VSC1*(m>1?0.6:1); if(Math.abs(L)>4){ const xp=X+1.15;
            if(s.v<0) P.vec(xp,s.y+Math.abs(L)/P.s,0,Math.abs(L),COL.p,(s.after?"m@v_2":"m@v"),{off:0,lx:16,ly:-Math.abs(L)*0.5,lw:2.6,head:11,noTick:true});
            else P.vec(xp,s.y,0,-L,COL.p,"m@v_2",{off:12,lw:2.6,head:11,noTick:true}); } }
        /* ---- 床からの力（作用・反作用） ---- */
        if(s.contact && Math.abs(s.F)>0 && o.inner!==false){
          const L=Math.min(70,Math.abs(s.F)*FSC1*0.6), d=2/P.s;
          P.vec(X+d,0,0,-L,COL.iA,"N",{off:11,lw:3.0,head:10});
          P.vec(X-d,0,0,L,COL.iB,"N",{off:11,lw:3.0,head:10});
          c.save(); c.beginPath(); c.arc(P.X(X),P.Y(0),4.2,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
          P.jtextW(X+0.35,-0.55,"床からの垂直抗力（撃力）",{size:10.5,col:COL.iA,bold:true});
        }
      },
      readout(s,t){ return [
        {k:"速度 "+MV("v","y"),v:fmt(s.v,2),u:"m/s"},{k:"高さ",v:fmt(s.y-r,2),u:"m"},{k:"運動量 "+MV("p","y"),v:fmt(s.p,2),u:"kg·m/s",wide:1},
        {k:"力 "+MV("N"),v:fmt(s.F,1),u:"N"},{k:MV("K"),v:fmt(s.K,2),u:"J"}];},
      graphs(){
        const Fb=J/DT, Fpk=(m*2*v1/DT)*(Math.PI/2);
        return [
          {title:"F–t 図（床から受ける力）", unit:"N", dec:0, ymin:0, ymax:Fpk*0.5,
           series:[{label:"床から受ける垂直抗力 $N$（上向き＝正）", col:COL.iA, fn:(t)=>bumpF(J,DT,t-t1), fill:true}],
           annot:(c,mp,t,started)=>{ gDt(c,mp,t1,t1+DT,"$Δt$"); if(started) gNote(c,mp,["山の面積 ＝ 力積","$NΔt$ = $m$($v_2$+$v_1$) = "+fmt(J,2)+" N·s"],COL.J,"tr"); }},
          {title:"#F–t 図（平均の力）", unit:"N", dec:0, ymin:0, ymax:Fpk*0.5,
           series:[{label:"平均の力 #N", col:COL.iA, fn:(t)=>((t>=t1&&t<=t1+DT)?Fb:0), fill:true, avg:true, dash:[5,4]}],
           annot:(c,mp,t,started)=>{ gDt(c,mp,t1,t1+DT,"$Δt$"); if(started) gNote(c,mp,["山の面積","＝ 長方形の面積","＝ 力積 "+fmt(J,2)],COL.J,"tr"); }},
          {title:"v–t 図（速度：上向きが正）", unit:"m/s", ymin:-v1*1.1, ymax:Math.max(v2*1.1,1),
           series:[{label:"速度 $v$", col:COL.v, fn:(t)=>st(t).v}],
           annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["直前 $v_1$ = −"+fmt(v1,2),"直後 $v_2$ = $ev_1$ = "+fmt(v2,2)],COL.v,"br"); },
           alt:{title:"p–t 図（運動量）", unit:"kg·m/s", ymin:-m*v1*1.1, ymax:Math.max(m*v2*1.1,1),
             series:[{label:"運動量 $p$ = $mv$", col:COL.p, fn:(t)=>st(t).p}],
             annot:(c,mp,t,started)=>{ if(started){ gStep(c,mp,t1+DT,-m*v1,m*v2,"$Δp$ = "+fmt(J,2),COL.J,12); gNote(c,mp,["段差 $Δp$ ＝ 床からの力積","= $m$(1+$e$)$v_1$"],COL.J,"tr"); } }}},
          {title:"E–t 図（エネルギー）", kind:"K", unit:"J", ymin:0, ymax:E0*1.15,
           series:[{label:"運動エネルギー $K$", col:COL.T, fn:(t)=>st(t).K},{label:"位置エネルギー $U$", col:COL.U, fn:(t)=>st(t).U},
                   {label:"力学的エネルギー $K$+$U$", col:"#1b1f24", thick:true, fn:(t)=>{ const q=st(t); return q.K+q.U+(q.contact? Math.max(0,(E0+(E1-E0)*q.u)-q.K-q.U):0); }}],
           annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["衝突で $K$+$U$ は $e^2$ 倍に","= "+fmt(E1,2)+" J（はじめ "+fmt(E0,2)+" J）"],COL.T,"tr"); }}
        ];
      },
      eqs(s,t){
        const list=[{title:"反発係数の定義（床との衝突）",
          lines:['e=\\frac{|v_2|}{|v_1|}=-\\frac{v_2}{v_1}'+(s.after? '\\qquad '+etex+'=-\\frac{'+fmt(v2,2)+'}{-'+fmt(v1,2)+'}\;\\Rightarrow\; v_2=e\\,v_1='+fmt(v2,2)+'\\ \\text{m/s}':'')],
          note:"（はね返った直後の速さ）÷（当たる直前の速さ）。$e=1$ なら同じ速さで、$e=0$ ならはね返らない。"}];
        if(s.after) list.push({title:"はね上がる高さ", lines:['\\tfrac12 mv_2^2=mgh\'\;\\Rightarrow\; h\'=\\frac{v_2^2}{2g}=\\frac{e^2v_1^2}{2g}=e^2h\\qquad h\'='+etex+'^2\\times '+fmt(h,1)+'='+fmt(hUp,2)+'\\ \\text{m}'],
          note:"落とす高さ $h$ の $e^2$ 倍までしか上がらない（$v_1=\\sqrt{2gh}$、$v_2=ev_1$）。"});
        if(s.after) list.push({title:"運動量と力積の関係（床から受けた力積）", fold:true,
          lines:['mv_2-mv_1='+TC(COL.J,'N\\Delta t')+'\\qquad '+TC(COL.p,fmt(m,1)+'\\times '+fmt(v2,2))+'-'+TC(COL.p,fmt(m,1)+'\\times(-'+fmt(v1,2)+')')+'='+TC(COL.J,fmt(J,2))+'\\ \\text{N·s}',
                 TC(COL.J,'N\\Delta t')+'=m(1+e)v_1']});
        return list;
      },
      note(s,t){ return `<div class="ttl">＜考え方＞</div>
        <ol><li>反発係数 $e$ は「はね返った直後の速さ ÷ 当たる直前の速さ」。速度の<b>符号は逆</b>になるので $v_2=-ev_1$（下向きを負とすると $v_1\\lt 0$、$v_2\\gt 0$）。</li>
        <li>落ちるあいだと上がるあいだは重力だけがはたらき、力学的エネルギーは保存する：$v_1=\\sqrt{2gh}$、上がる高さ $h'=v_2^2/2g=e^2h$。</li>
        <li>床から受ける力積は<b>上向き</b>で、大きさは $m(1+e)v_1$。運動エネルギーは衝突で $e^2$ 倍になる（$e\\lt 1$ なら減る）。</li></ol>`; },
      events:[
        {t0:0.02,t1:t1,col:COL.v,bub:null,
         bubs:(s)=>[{x:X, y:s.y+r+0.42+(s.v<0? Math.abs(s.v)*VSC1/60 : 0), col:COL.v, text:spdText(s.v)}],
         text:"落ちているあいだ、はたらくのは<b>重力</b>だけ。速さは $v=gt$ で増え、床に当たる直前の速さは $v_1=\\sqrt{2gh}="+fmt(v1,2)+"$ m/s。"},
        {t0:t1,t1:t1+DT,col:COL.J,bub:"床から力積！",sound:"pon",
         text:"床に当たっている間（$\\Delta t$）、小球は床から<b>上向きの大きな力（撃力）</b>を受ける。この力積で運動量が下向きから上向きに変わる。",
         at:(s)=>[X-0.55, r+h+0.42]},
        {t0:t1+DT,t1:tEnd,col:COL.sys,side:true,sideLeft:true,bubs:(s)=>[{x:X, y:s.y+r+0.42, col:COL.v, text:spdText(s.v)}],
         bub:(e>0? "$e$ = "+etex+"\n高さは $e^2h$\n= "+fmt(hUp,2)+" m まで" : "$e$ = 0\nはね返らない"),
         text:"当たる直前の速さは $"+fmt(v1,2)+"$ m/s。反発係数 $e="+etex+"$ なので、はね返った直後の速さはその $e$ 倍の $"+fmt(v2,2)+"$ m/s（向きは逆）。上がる高さは $e^2h="+fmt(hUp,2)+"$ m。運動エネルギーは $e^2$ 倍の $"+fmt(e*e*0.5*m*v1*v1,2)+"$ J になった（当たる前は $"+fmt(0.5*m*v1*v1,2)+"$ J）。",
         at:(s)=>[X-0.55, r+h+0.42]}
      ]
    };
  }
};


/* -------------------------------------------------------------------------
   3-2 床との斜めの衝突（4 パターン：e＝1.0／0.5 × 摩擦なし／あり）
   ------------------------------------------------------------------------- */
DEFS.m3s2 = {
  id:"m3s2", num:"2", title:"1物体の床との斜め衝突", maxW:380, deschint:"穴うめの確認：□ をクリックすると答えが出ます", noTbar:true,
  desc:`<p>小球（質量 $m=1.0$ kg）が、床と 30° の向きに速さ $v=5.0$ m/s で飛んできて、<span class="hl">床に当たってはね返る</span>。</p>`,
  grid:true,                                            // 2×2 のコマ（パターンごとにスタートボタンつき・グラフなし）
  patterns:[{label:"$e=1.0$　摩擦がないとき", set:{e:1.0, mu:0}},{label:"$e=0.5$　摩擦がないとき", set:{e:0.5, mu:0}},
            {label:"$e=1.0$　摩擦があるとき", set:{e:1.0, mu:0.3}},{label:"$e=0.5$　摩擦があるとき", set:{e:0.5, mu:0.3}}],
  cellMini:true, cellScale:0.72,                         // コマは 70% の大きさ・説明文や立式は出さず穴うめだけ（質量・初速のボタンもなし）
  extra(el,sim){
    const v=sim.v, fr=v.mu>0;
    const ans=[fr? K("\\lt") : K("="), K("-e\\,v_y")];                 // 答え（属性に入れると KaTeX の引用符でこわれるので配列で持つ）
    el.innerHTML=`<div class="fill">
      <div class="fl">${K("v_x'")}<button class="blank" data-i="0">？</button>${K("v_x")}
        <span class="mini">（床に平行な成分：${fr?"摩擦力の力積で減る":"力を受けないので変わらない"}）</span></div>
      <div class="fl">${K("v_y'")}${K("=")}<button class="blank" data-i="1">？</button>
        <span class="mini">（床に垂直な成分：反発係数で決まる）</span></div></div>`;
    el.querySelectorAll(".blank").forEach(b=>{ b.addEventListener("click",()=>{ b.innerHTML=ans[+b.dataset.i]; b.classList.add("open"); }); });
  },
  make(v){
    const m=1.0*(v.km||1), e=v.e, DT=DT_C, r=0.25*Math.sqrt(v.km||1);
    /* 摩擦がある 2 つのコマは、衝突後の水平成分がどちらも同じ値（vx の 0.65 倍）になるように μ を決める（e がちがっても見た目の比べやすさを優先） */
    const VXR=0.65, mu=(v.mu>0? (1-VXR)*Math.sqrt(3)/(1+e) : 0);    // vx′ = vx − μ(1+e)|vy| = VXR·vx（入射 30°：|vy| = vx/√3）
    const sp=5.0*(v.kv||1), vx0=sp*Math.sqrt(3)/2, vy0=sp*0.5;                 // 入射：床と 30°（横に広く使えるように x 成分を大きく）・下向きを y 正
    const VSC1=vScale(sp)*1.1;                                                  // この場面だけの速度の縮尺
    const vy1=-e*vy0, vx1=Math.max(0, vx0-mu*(1+e)*vy0);
    const JN=m*(vy1-vy0), JF=m*(vx1-vx0);                             // 垂直抗力の力積（負＝上向き）、摩擦力の力積（負＝左向き）
    const x0=0.55, y0=2.20, tC=(y0-r)/vy0, xC=x0+vx0*tC, tEnd=tC+DT+0.30*5.0/sp;
    const st=(t)=>{
      let x,y,vx,vy,FN=0,FF=0,tau=-1,contact=false;
      if(t<tC){ x=x0+vx0*t; y=y0-vy0*t; vx=vx0; vy=vy0; }
      else if(t<tC+DT){ tau=t-tC; x=xC; y=r; vx=vx0+bumpJ(JF,DT,tau)/m; vy=vy0+bumpJ(JN,DT,tau)/m; FN=-bumpF(JN,DT,tau); FF=bumpF(JF,DT,tau); contact=true; }
      else { const d=t-tC-DT; x=xC+vx1*d; y=r-vy1*d; vx=vx1; vy=vy1; }
      return {x,y,vx,vy,FN,FF,tau,contact,after:t>=tC+DT,K:0.5*m*(vx*vx+vy*vy)};
    };
    const etex=fmt(e,1);
    /* 物体の吹き出し：向きつきの速さ（画面の向きで言う。y は下向きが正） */
    const BUBS32=(s)=>[{x:s.x+1.05, y:s.y+r+0.40, col:COL.v,
      text:spdText(Math.hypot(s.vx,s.vy), undefined, dirWord8(s.vx,-s.vy))}];   // 速度の矢印は進む向きの左がわなので、吹き出しは右上に
    const compFig=(P,cx,cy,vx,vy,lab,labx,laby,o)=>{           // 速度と成分（破線の長方形）を描く。y は下向き正
      const L=VSC1*0.9, dx=vx*L, dy=vy*L, c=P.c, X=P.X(cx), Y=P.Y(cy);
      c.save(); c.strokeStyle=COL.v; c.setLineDash([4,3]); c.globalAlpha=0.55; c.lineWidth=1.2;
      c.beginPath(); c.moveTo(X+dx,Y); c.lineTo(X+dx,Y+dy); c.moveTo(X,Y+dy); c.lineTo(X+dx,Y+dy); c.stroke(); c.restore();
      if(Math.abs(dx)>6) P.vec(cx,cy,dx,0,COL.v,labx,{lw:1.8,head:10,off:11,size:12.5,tick:"velx"});
      if(Math.abs(dy)>6) P.vec(cx,cy,0,dy,COL.v,laby,{lw:1.8,head:10,off:11,size:12.5,tick:"vely"});
      P.vec(cx,cy,dx,dy,COL.v,lab,{lw:2.2,off:12,tick:"vel",noTick:true});   // 二重線・しるしなし（向きがちがうので等しくない）
    };
    return {
      ripples:[{t:tC, at:()=>[xC,0]}],                                  // 床に当たった点から輪が広がる（第 39 回）
      id:"m3s2", world:{x0:0.10,x1:6.60,y0:-1.15,y1:3.05}, minPxPerM:30, maxH:420, tEnd, posDir:{type:"2d",xl:"x",yl:"y",ydown:true},
      sideY:0.55,                            // 緑の吹き出しの高さ（図の左上・成分の図と重ならない所）：第 22 回
      slowmo:{label:"床に当たる瞬間", t0:Math.max(0,tC-0.05), t1:tC+DT+0.10, k:0.10},
      fnote:"※ 2 物体間（床と小球）の力だけ表示しています（重力は無視）",
      assume:'床に平行な向きを $x$、床に垂直で下向きを $y$ とする。床との反発係数は $e=-v_y\'/v_y$（床に垂直な成分だけで決まる）。接触時間 $\\Delta t=0.20$ s、摩擦があるときは $v_x\'=v_x-\\mu(1+e)|v_y|$'+(mu>0? '（$\\mu='+fmt(mu,2)+'$）' : '')+'。重力は無視。最後まで再生して、$\\vec{v}$ と $\\vec{v}\'$ を成分に分けた図で確かめよう。',
      st,
      draw(P,s,t,o){
        const c=P.c;
        /* 床のようす：摩擦なし＝つるつる（水色の帯・光沢）、摩擦あり＝ざらざら（茶色の帯・砂粒）。帯の上に地面の線と斜線を重ねる */
        { const X0=P.X(0.10), X1=P.X(6.60), Y=P.Y(0), H=14;
          c.save(); c.beginPath(); c.rect(X0,Y+1,X1-X0,H); c.clip();
          if(mu>0){ c.fillStyle="#d9b48a"; c.fillRect(X0,Y+1,X1-X0,H);
            c.fillStyle="#7a4a1a"; let sd=7;                             // 決まった並びの砂粒（毎回同じ見た目）
            for(let k=0;k<420;k++){ sd=(sd*1103515245+12345)%2147483648; const gx=X0+(sd/2147483648)*(X1-X0); sd=(sd*1103515245+12345)%2147483648; const gy=Y+2+(sd/2147483648)*(H-3);
              c.beginPath(); c.arc(gx,gy,1.5,0,7); c.fill(); }
          } else { const gr=c.createLinearGradient(0,Y+1,0,Y+1+H); gr.addColorStop(0,"#bfe4fa"); gr.addColorStop(0.45,"#ffffff"); gr.addColorStop(1,"#8ecdf0");
            c.fillStyle=gr; c.fillRect(X0,Y+1,X1-X0,H); }
          c.restore();
          P.jtextW(6.50,-0.82,(mu>0? "ざらざらした床（摩擦あり）" : "つるつるの床（摩擦なし）"),{size:11,bold:true,col:(mu>0? "#8a5a12" : "#1663b5"),align:"right"});   // 床の帯と重ならない高さ
        }
        P.ground(0,0.10,6.60);
        /* x・y の軸（y は下向き） */
        /* 入射・反射の道すじ（うすい破線） */
        c.save(); c.strokeStyle="#dfe5ea"; c.setLineDash([4,4]); c.lineWidth=1;
        c.beginPath(); c.moveTo(P.X(x0),P.Y(y0)); c.lineTo(P.X(xC),P.Y(r)); c.stroke();
        if(o.started&&s.after){ c.beginPath(); c.moveTo(P.X(xC),P.Y(r)); c.lineTo(P.X(s.x),P.Y(s.y)); c.stroke(); }
        c.restore();
        /* アニメが終わったら（頂点まで行ったら）当たる前の v と当たった後の v′ を成分に分けたベクトル図を描く */
        const comp=(o.started && t>=tEnd-1e-9);
        if(comp){
          P.ball(x0,y0,r,"#f6f7f9","#c3ccd6",1.6);
          compFig(P,x0,y0,vx0,vy0,"@v","v_x","v_y",o);
          const gx=xC+2.8*r, gy=r;                            // 当たった点から小球 1 個ぶん右へ離して描く（入射の図と重ねない。高さは床の上のまま）
          P.ball(gx,gy,r,"#f6f7f9","#c3ccd6",1.6);
          compFig(P,gx,gy,vx1,vy1,"@v'","v_x'","v_y'",o);
        }
        /* 小球と速度。成分の図が出たら、動いている小球は描かない
           （うすく描いていたが、衝突後の図の中に紛れこんで読みにくかった：第 21 回） */
        if(!comp){
          P.ball(s.x,s.y,r,"#fff",COL.ink,2.2);
          // 成分の図が出ているときは、小球の矢印は成分の図だけにする
          const spd=Math.hypot(s.vx,s.vy);
          if(spd>0.05){ const ex=s.vx/spd, ey=-s.vy/spd, lx=-ey, ly=ex, L=spd*VSC1*0.9;   // 進む向きの左がわに離す（画面の上向き）
            const ox=s.x+lx*0.42-ex*ctrOff(P,L), oy=s.y+ly*0.42-ey*ctrOff(P,L);
            P.vec(ox,oy,ex*L,-ey*L,COL.v,(s.after?"@v'":"@v"),{off:12,lw:2.2,tick:"vel",noTick:true}); }
        }
        /* 接触中の力：垂直抗力（上向き）と摩擦力（左向き・オレンジ） */
        if(s.contact && o.inner!==false){
          const LN=Math.abs(s.FN)*1.0, d=2/P.s;
          if(LN>1){ P.vec(xC+d,0,0,-LN,COL.iA,"N",{off:11,lw:3.0,head:10}); P.vec(xC-d,0,0,LN,COL.iB,"N",{off:11,lw:3.0,head:10}); }
          c.save(); c.beginPath(); c.arc(P.X(xC),P.Y(0),4.2,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
          if(mu>0 && Math.abs(s.FF)>0.5){ const LF=Math.abs(s.FF)*2.6;                       // 摩擦力は小さいので縮尺を大きめに
            P.vec(xC-r*0.6,0.07,-LF,0,COL.U,"f",{off:12,lw:3.2,head:11,noTick:true});
            P.jtextW(xC-r*0.6-LF/P.s-0.15,0.42,"摩擦力",{size:11,col:COL.U,bold:true,align:"right"}); }
        }
      },
      readout(s,t){ return [
        {k:MV("v","x"),v:fmt(s.vx,2),u:"m/s"},{k:MV("v","y")+"（下向き正）",v:fmt(s.vy,2),u:"m/s",wide:1},
        {k:"垂直抗力 "+MV("N"),v:fmt(-s.FN,1),u:"N"},{k:"摩擦力 "+MV("f"),v:fmt(-s.FF,1),u:"N"},{k:MV("K"),v:fmt(s.K,2),u:"J"}];},
      graphs(){
        const FNb=-JN/DT, FFb=-JF/DT, pk=(m*2*vy0/DT)*(Math.PI/2);
        const ser=[{label:"垂直抗力 $N$（上向き）", col:COL.iA, fn:(t)=>-bumpF(JN,DT,t-tC), fill:true}];
        const serB=[{label:"平均の垂直抗力", col:COL.iA, fn:(t)=>((t>=tC&&t<=tC+DT)?FNb:0), fill:true, avg:true, dash:[5,4]}];
        if(mu>0){ ser.push({label:"摩擦力 $f$（左向き）", col:COL.U, fn:(t)=>-bumpF(JF,DT,t-tC)});
                  serB.push({label:"平均の摩擦力", col:COL.U, fn:(t)=>((t>=tC&&t<=tC+DT)?FFb:0)}); }
        return [
          {title:"F–t 図（床から受ける力）", unit:"N", dec:0, ymin:0, ymax:pk*0.45, series:ser,
           annot:(c,mp,t,started)=>{ gDt(c,mp,tC,tC+DT,"$Δt$"); if(started) gNote(c,mp,["$N$ の山の面積","= $m$(1+$e$)|$v_y$| = "+fmt(-JN,2)].concat(mu>0?["f の山の面積 = "+fmt(-JF,2)]:[]),COL.J,"tr"); }},
          {title:"#F–t 図（平均の力）", unit:"N", dec:0, ymin:0, ymax:pk*0.45, series:serB,
           annot:(c,mp,t,started)=>{ gDt(c,mp,tC,tC+DT,"$Δt$"); if(started) gNote(c,mp,["山の面積","＝ 長方形の面積","＝ 力積"],COL.J,"tr"); }},
          {title:"v–t 図（速度の成分）", unit:"m/s", ymin:-3.8, ymax:3.8,
           series:[{label:"床に平行 $v_x$", col:COL.v, fn:(t)=>st(t).vx},{label:"床に垂直 $v_y$（下向き正）", col:"#0d8f7a", dash:[6,3], fn:(t)=>st(t).vy}],
           annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["$v_x'$ "+(mu>0?"<":"=")+" $v_x$", "$v_y'$ = −$ev_y$ = "+fmt(vy1,2)],COL.v,"mr"); },
           alt:{title:"p–t 図（運動量の成分）", unit:"kg·m/s", ymin:-3.8, ymax:3.8,
             series:[{label:"$p_x$ = $mv_x$", col:COL.p, fn:(t)=>m*st(t).vx},{label:"$p_y$ = $mv_y$", col:"#4aa37a", dash:[6,3], fn:(t)=>m*st(t).vy}],
             annot:(c,mp,t,started)=>{ if(started){ gStep(c,mp,tC+DT,m*vy0,m*vy1,"$Δp_y$ = "+fmt(JN,2),COL.J,12);
               gNote(c,mp,["$Δp_y$ ＝ $N$ の力積"].concat(mu>0?["$Δp_x$ = "+fmt(JF,2)+" ＝ $f$ の力積"]:[]),COL.J,"tr"); } }}},
          {title:"K–t 図（運動エネルギー）", kind:"K", unit:"J", ymin:0, ymax:0.5*m*sp*sp*1.05,
           series:[{label:"運動エネルギー $K$", col:COL.T, fn:(t)=>st(t).K}],
           annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,[(e<1||mu>0)?"$K$ は減る":"$K$ は変わらない（$e$=1・摩擦なし）"],COL.T,"tr"); }}
        ];
      },
      eqs(s,t){
        const list=[{title:"反発係数（床に垂直な成分で決まる）",
          lines:["e=-\\frac{v_y'}{v_y}"+(s.after? "\\qquad v_y'=-e\\,v_y=-"+etex+"\\times "+fmt(vy0,2)+"="+fmt(vy1,2)+"\\ \\text{m/s}":"")]}];
        if(s.after) list.push({title:(mu>0? "床に平行な成分（摩擦があるとき）":"床に平行な成分（摩擦がないとき）"),
          lines:[mu>0? "v_x'<v_x\\qquad m v_x'-m v_x="+TC(COL.U,"-f\\Delta t")+"="+fmt(JF,2)+"\\ \\text{N·s}\\;\\Rightarrow\\; v_x'="+fmt(vx1,2)+"\\ \\text{m/s}"
                     : "v_x'=v_x="+fmt(vx0,2)+"\\ \\text{m/s}\\qquad\\text{（床に平行な力を受けないので運動量の }x\\text{ 成分は変わらない）}"]});
        return list;
      },
      note(s,t){ return `<div class="ttl">＜考え方＞</div>
        <ol><li>速度を<b>床に平行な成分 $v_x$</b> と<b>床に垂直な成分 $v_y$</b> に分けて考える。</li>
        <li>床に垂直な成分は、反発係数で $v_y'=-e\\,v_y$（$e=1$ なら同じ大きさで向きが逆、$e=0.5$ なら大きさが半分）。</li>
        <li>床に平行な成分は、<b>摩擦がなければ変わらない</b>（$v_x'=v_x$）。<b>摩擦があると摩擦力の力積で減る</b>（$v_x'\\lt v_x$）。</li></ol>`; },
      events:[
        {t0:0.02,t1:tC,col:COL.v,bub:null,bubs:BUBS32,
         text:"小球は斜め下向きに速さ $v="+fmt(sp,1)+"$ m/s（床と 30°）で飛んでくる。成分は $v_x="+fmt(vx0,2)+"$ m/s、$v_y="+fmt(vy0,2)+"$ m/s（下向きが正）。"},
        {t0:tC,t1:tC+DT,col:COL.J,bub:(mu>0?"垂直抗力と摩擦力！":"床から垂直抗力！"),sound:"pon",
         text:(mu>0? "床に当たっている間、小球は<b>上向きの垂直抗力</b>と<b>左向きの摩擦力</b>を受ける。垂直抗力の力積で $v_y$ が、摩擦力の力積で $v_x$ が変わる。"
                   : "床に当たっている間、小球は<b>上向きの垂直抗力</b>だけを受ける（摩擦なし）。だから床に平行な成分 $v_x$ は変わらず、垂直な成分 $v_y$ だけが変わる。"),
         at:(s)=>[xC, r+1.55]},
        /* 緑の吹き出しは図の左上に出し、アニメが終わったあとも消さない（成分の図と重ならない：第 22 回） */
        {t0:tC+DT,t1:tEnd,col:COL.sys,side:true,sideLeft:true,bubs:BUBS32,bub:"$v_y' = −ev_y$\n$v_x'$ "+(mu>0?"< $v_x$":"= $v_x$"),
         text:"当たる前：$v_x="+fmt(vx0,2)+"$ m/s、$v_y="+fmt(vy0,2)+"$ m/s → はね返ったあと：$v_x'="+fmt(vx1,2)+"$ m/s、$v_y'="+fmt(vy1,2)+"$ m/s。下の穴うめで確かめよう。",
         at:(s)=>[Math.min(s.x+1.6,4.4), s.y+r+0.45]}
      ]
    };
  }
};

