/* ===== 45_mode0.js ===== */
/* =========================================================================
   0 : ニュートンのゆりかご（同じ質量の球の弾性衝突 → 持ち上げた数だけ反対側から同じ速さで飛び出す）
   物理：各球は長さ L の振り子（θ'' = −(g/L) sinθ）。となり合う球が触れて近づいていれば、
         同じ質量の弾性衝突（e=1）＝速度の交換を、落ち着くまでくり返す（1 ステップの中で連鎖する）。
         時間に対して決まった動きにするため、make() のときに表を作っておき st(t) は補間で返す。
   ========================================================================= */
/* ゆりかごの共通部分。C = {id, num, title, desc, N, masses:[…], nLR:(v)=>[nL,nR], proof, choices, extraNote} */
function cradleDef(C){ return {
  id:C.id, num:C.num, title:C.title, short:C.short, desc:C.desc, proof:C.proof,
  layout:C.layout, memo:C.memo, high:C.high,
  steppers:(C.memoSec? undefined : [{k:"th", label:"持ち上げる角 $\\theta_0$", min:10, max:50, step:5, def:35, unit:"°", dec:0}]),
  vars:(C.eVar? [{k:"e", label:"反発係数 $e$", min:0, max:1, step:0.1, def:1, unit:"", dec:1, ticks:["$e=0$","$e=0.5$","$e=1$"]}] : undefined),
  choices:C.choices,
  noForceBtn:true, noTbar:true,
  make(v){
    const N=C.N, MS=C.masses, L=1.50, g=G, RS=MS.map(mm=>0.22*Math.sqrt(mm));   // 球の大きさは面積が質量に比例
    const [nL,nR]=C.nLR(v);
    const e=(v.e===undefined? 1 : v.e), elastic=(e>=1-1e-9);
    const th0=(v.th||35)*Math.PI/180, v0=Math.sqrt(2*g*L*(1-Math.cos(th0)));   // 最下点での速さ
    const TMAX=(elastic? 5.2 : 14), dt=1/1200, NF=Math.ceil(TMAX/dt)+2;         // e<1 は周期にならないので長めに
    const XP=[]; { let x=0; for(let i=0;i<N;i++){ XP.push(x+RS[i]); x+=2*RS[i]; } const cx=x/2; for(let i=0;i<N;i++) XP[i]-=cx; }   // つり下げ点の x（球の大きさぶんずつ並べる）
    const xp=(i)=>XP[i];
    /* ---- 表を作る ---- */
    const TH=new Float32Array(NF*N), OM=new Float32Array(NF*N), HIT=new Uint8Array(NF);   // HIT[k]＝k 行目と k+1 行目の間で衝突した（第 30 回）
    const th=new Array(N).fill(0), om=new Array(N).fill(0);
    for(let i=0;i<nL;i++) th[i]=-th0;
    for(let i=N-nR;i<N;i++) th[i]=th0;
    let tFirst=-1; const hits=[], hitV=[];                                       // 衝突（速度の交換）が起きた時刻と、そのときの相対速度（音の大きさに使う）
    for(let k=0;k<NF;k++){
      for(let i=0;i<N;i++){ TH[k*N+i]=th[i]; OM[k*N+i]=om[i]; }
      for(let i=0;i<N;i++){ om[i]+=-(g/L)*Math.sin(th[i])*dt; th[i]+=om[i]*dt; }
      let swapped=false;
      for(let pass=0; pass<N; pass++){
        let done=true;
        for(let i=0;i<N-1;i++){
          const xi=xp(i)+L*Math.sin(th[i]), xj=xp(i+1)+L*Math.sin(th[i+1]);
          if(xj-xi<=RS[i]+RS[i+1]+1e-6 && om[i+1]<om[i]){
            const wa=om[i], wb=om[i+1], ma=MS[i], mb=MS[i+1]; if(wa-wb>0.12){ swapped=Math.max(swapped||0, (wa-wb)*L); }   // 衝突（反発係数 e）：同じ質量・e=1 なら速度の交換（音は本当の衝突だけ・相対速度を覚える）
            om[i]=(ma*wa+mb*wb-e*mb*(wa-wb))/(ma+mb); om[i+1]=(ma*wa+mb*wb+e*ma*(wa-wb))/(ma+mb); done=false; HIT[k]=1;
            if(xj-xi<RS[i]+RS[i+1]-1e-9){ const d=(RS[i]+RS[i+1]-(xj-xi))/2/L; th[i]-=d; th[i+1]+=d; }
          }
        }
        if(done) break;
      }
      if(swapped){ const t=k*dt; if(tFirst<0) tFirst=t; if(!hits.length || t-hits[hits.length-1]>0.3){ hits.push(t); hitV.push(swapped); } }
    }
    const st=(t)=>{
      const f=Math.max(0,Math.min(NF-2,t/dt)), k=Math.floor(f);
      /* 衝突をまたぐ 2 行のあいだは補間しない（ぶつかる前と後の速度を混ぜると、その一瞬だけ速度が打ち消し合って
         K の和が下がり、K–t 図の山の中に縦線が出た：第 30 回）。近いほうの行の値をそのまま使う */
      const a0=f-k, a=(HIT[k]? (a0<0.5? 0 : 1) : a0);
      const ths=[], oms=[], xs=[], ys=[], vxs=[], vys=[]; let px=0, K=0, moving=0;
      for(let i=0;i<N;i++){
        const T=TH[k*N+i]*(1-a)+TH[(k+1)*N+i]*a, W=OM[k*N+i]*(1-a)+OM[(k+1)*N+i]*a;
        ths.push(T); oms.push(W); xs.push(xp(i)+L*Math.sin(T)); ys.push(L-L*Math.cos(T)+RS[i]);
        const vx=L*W*Math.cos(T), vy=L*W*Math.sin(T); vxs.push(vx); vys.push(vy);
        px+=MS[i]*vx; K+=0.5*MS[i]*(vx*vx+vy*vy); if(Math.abs(L*W)>0.05) moving++;
      }
      return {ths,oms,xs,ys,vxs,vys,px,K,moving};
    };
    /* 1 周期（はじめの配置にもどる時刻）を表から探し、止めるまでそこでつないでくり返す（sc.loop） */
    let tEnd=2.0;
    if(elastic){ const T0=2*Math.PI*Math.sqrt(L/g); let best=Infinity, kb=Math.round(T0/dt);
      for(let k=Math.round(0.85*T0/dt); k<Math.min(NF-2,Math.round(1.35*T0/dt)); k++){ let s=0; for(let i=0;i<N;i++) s+=Math.abs(TH[k*N+i]-TH[i])+0.3*Math.abs(OM[k*N+i]); if(s<best){ best=s; kb=k; } }
      tEnd=Math.min(TMAX-0.05, kb*dt); }
    else tEnd=TMAX-0.05;                                                        // e<1：長く見せて終わる（くり返しはしない）
    /* 衝突の時刻をかたまりにまとめる（1 回のふれ合いで連鎖する衝突は 1 つと数える）：第 21 回 */
    const hitGroups=[]; hits.forEach(h=>{ if(!hitGroups.length || h-hitGroups[hitGroups.length-1]>0.30) hitGroups.push(h); });
    const r=Math.max.apply(null,RS), yP=L+r, VSC=Math.min(22, 60/Math.max(v0,1e-6));
    const nMove=(nL+nR), tc=(tFirst>0? tFirst : 0.5), anyHit=(tFirst>0);
    const same=MS.every(x=>Math.abs(x-MS[0])<1e-9), NM=(C.labels||["A","B","C","D","E"]);   // 全部同じ質量か（ちがえば言い回しを変える）
    const colOf=(i)=>(i<nL? COL.A : (i>=N-nR? COL.B : COL.ink));
    /* 動いている球だけ、その球の色で速さの吹き出しを出す */
    const bubsC=(s)=>{ const out=[];
      for(let i=0;i<N;i++){ const sp=Math.hypot(s.vxs[i],s.vys[i]);
        if(sp>0.15) out.push({x:s.xs[i], y:s.ys[i]+RS[i]+0.40, col:colOf(i), text:spdText(sp)}); }
      return out; };
    const kOut=(nL>0&&nR>0)? "左から放した "+nL+" 個ぶんは右へ、右から放した "+nR+" 個ぶんは左へ" : (nL>0? "反対側（右）から "+nL+" 個" : (nR>0? "反対側（左）から "+nR+" 個" : ""));
    return {
      id:C.id, memoLink:()=>(nMove? memoLinkOf(MS[0], MS[N-1], e, 1, (nL>0&&nR>0? -1 : 0)) : null), world:{x0:-2.45,x1:2.45,y0:-0.30,y1:yP+0.55}, minPxPerM:70, maxH:420, tEnd, noFbar:true, loop:elastic,
      hintTop:34,                            // ⑤へのリンクは右上の「正の向き」の下に（第 21 回）
      speed:0.85,                            // ふりこはゆっくり見えすぎるので少し速く（第 21 回）
      snapsLeft:true, snapH:150, snapWorld:{x0:-2.45,x1:2.45,y0:-0.30,y1:yP+0.30},
      snaps:((nMove&&anyHit&&!C.memoSec)? [{label:"衝突前",t:Math.max(0.02,tc-0.14)},{label:"途中（ふれ合う瞬間）",t:tc+0.01,onlyInner:true},{label:"後",t:Math.min(tEnd,tc+0.42)}] : null),
      slowmo:{label:"最初の衝突の瞬間", t0:Math.max(0,tc-0.06), t1:tc+0.16, k:0.08},
      assume:'右向きを正の向きとする。放した球が最下点に来たときの速さは $v_0=\\sqrt{2gL(1-\\cos\\theta_0)}='+fmt(v0,2)+'$ m/s。球どうしの衝突は反発係数 $e='+fmt(e,1)+'$（'+(same? '同じ質量なので $v_1\'=\\tfrac{(1-e)v_1+(1+e)v_2}{2}$、$v_2\'=\\tfrac{(1+e)v_1+(1-e)v_2}{2}$' : '質量がちがうので、運動量保存の式と反発係数の式を連立して衝突後の速度を決める')+'）で、となり合う球の衝突を順にくり返している。糸の張力は運動の向きに垂直で仕事をしない。',
      fnote:"※ 糸の張力と重力の矢印は省略しています",
      st,
      preBubbles(s){ return nMove? [{x:0,y:yP+0.30,text:"同時に静かに放す",col:COL.v}] : [{x:0,y:yP+0.30,text:"上のボタンで持ち上げる球を選ぼう",col:COL.grey}]; },
      draw(P,s,t,o){
        const c=P.c;
        /* 支えの棒 */
        c.save(); c.strokeStyle="#6b5a45"; c.lineWidth=7; c.lineCap="round";
        c.beginPath(); c.moveTo(P.X(-2.2),P.Y(yP)); c.lineTo(P.X(2.2),P.Y(yP)); c.stroke(); c.restore();
        /* 最下点の目印（うすい破線） */
        c.save(); c.strokeStyle="#dfe5ea"; c.setLineDash([4,4]); c.lineWidth=1;
        c.beginPath(); c.moveTo(P.X(-2.2),P.Y(0)); c.lineTo(P.X(2.2),P.Y(0)); c.stroke(); c.restore();
        for(let i=0;i<N;i++){
          const x=s.xs[i], y=s.ys[i];
          c.save(); c.strokeStyle="#8b96a2"; c.lineWidth=1.2; c.beginPath(); c.moveTo(P.X(xp(i)),P.Y(yP)); c.lineTo(P.X(x),P.Y(y)); c.stroke(); c.restore();
        }
        for(let i=0;i<N;i++){
          const x=s.xs[i], y=s.ys[i], col=colOf(i), ri=RS[i];
          P.ball(x,y,ri,"#fff",col,2.2);
          if(o.labels) P.mtextW(x,y,(C.labels? C.labels[i] : String(i+1)),{size:13,align:"center",col});
          const sp=Math.hypot(s.vxs[i],s.vys[i]);
          if(sp>0.06 && !o.onlyInner){ const ux=s.vxs[i]/sp, uy=s.vys[i]/sp, gp=(o.snap? ri : 0);   // 速度は球の外側（進む向きの先）から出す
            vArrow2(P, x+ux*(ri+0.05+gp), y+uy*(ri+0.05+gp), s.vxs[i], s.vys[i], VSC, "@v", col); }
        }
        /* 高さの目印（持ち上げた高さ） */
        if(nMove && !o.snap){ const hL=L*(1-Math.cos(th0));
          c.save(); c.strokeStyle="#9ad7b6"; c.setLineDash([4,4]); c.lineWidth=1.2;
          c.beginPath(); c.moveTo(P.X(-2.2),P.Y(hL)); c.lineTo(P.X(2.2),P.Y(hL)); c.stroke(); c.restore();
          P.jtextW(-2.15,hL-0.17,"放した高さ",{size:10,col:"#1c8f4a"}); }     /* 点線の下に（第 21 回） */
      },
      readout(s,t){ return [
        {k:"動いている球",v:String(s.moving),u:"個"},{k:"運動量 "+MV("p","x")+" の合計",v:fmt(s.px,2),u:"kg·m/s",wide:1},
        {k:"運動エネルギーの合計",v:fmt(s.K,2),u:"J",wide:1}]; },
      graphs(){
        const cols=[COL.A,"#e07b18","#1b1f24","#7a5aa8",COL.B]; this.noKsum=!elastic;
        return [
          {title:"v–t 図（各球の速度の $x$ 成分）", unit:"m/s", sym:true,
           series:Array.from({length:N},(_,i)=>({label:"球 "+(i+1), col:cols[i], fn:(t)=>st(t).vxs[i]})),
           annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,(same&&elastic? ["質量が同じで e = 1 なので、","衝突のたびに速度が交換する"] : ["衝突のたびに速度が変わる","（運動量の和は変わらない）"]),COL.v,"tr"); }},
          {title:"p–t 図（全部の球の運動量の $x$ 成分）", unit:"kg·m/s", sym:true,
           series:[{label:"運動量 $p_x$（全部の球）", col:COL.p, fn:(t)=>st(t).px}],
           annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["衝突の前後で運動量は同じ","（ふれ合う球の間の力は内力）"],COL.J,"tr"); }},
          {title:"K–t 図（運動エネルギー）", kind:"K", unit:"J", ymin:0,
           series:[{label:"運動エネルギー $K$（全部の球）", col:COL.T, fn:(t)=>st(t).K}],
           annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,(elastic? ["衝突の前後で $K$ も同じ","（弾性衝突）"] : ["$e$ < 1：衝突のたびに $K$ が減る","（運動量は変わらない）"]),COL.T,"tr"); }}
        ];
      },
      eqs(s,t){
        if(!nMove) return [];
        if(C.eqs) return C.eqs(s,t,{e,elastic,v0});
        const k=Math.max(nL,nR);
        return [
          {title:"運動量保存の法則（衝突の前後）", badge:"ok",
           lines:[TC(COL.p,"k\\,mv")+"="+TC(COL.p,"k'\\,mv'")+(s.moving? "\\qquad "+TC(COL.p,k+"\\times "+fmt(MS[0],1)+"\\times "+fmt(v0,2))+"="+TC(COL.p,"k'\\times "+fmt(MS[0],1)+"\\times v'") : "")],
           note:"$k$ 個が速さ $v$ で当たり、$k'$ 個が速さ $v'$ で飛び出すとする。"},
          (elastic? {title:"運動エネルギー保存（弾性衝突）", badge:"ok",
           lines:["\\tfrac12 k\\,mv^2=\\tfrac12 k'\\,mv'^2"],
           note:"2 本の式を連立すると $k'=k$、$v'=v$：<b>当てた数と同じ数の球が、同じ速さで飛び出す</b>（3 個当てて 1 個が 3 倍の速さで飛び出すのでは、運動エネルギーが合わない）。"}
           : {title:"反発係数 $e\\lt 1$ のとき",
           lines:["e=-\\frac{v_1'-v_2'}{v_1-v_2}\\;("+fmt(e,1)+")"],
           note:"となり合う球の衝突のたびに相対速度が $e$ 倍になり、速度は完全には移らない。運動量の和は変わらないが、運動エネルギーは衝突のたびに減り、やがて全部の球がいっしょに揺れる。"})
        ];
      },
      note(s,t){ if(C.note) return C.note(s,t,{e,elastic,nL,nR}); return `<div class="ttl">＜考え方＞</div>
        <ol><li><b>質量が同じで、反発係数 $e=1$（弾性衝突）なら、2 球の速度は交換する</b>（②-1・④-1）。となり合う球にこれが順に伝わる。</li>
        <li>運動量だけなら「1 個が ${nMove} 倍の速さで飛び出す」でもよいが、運動エネルギーも保存するので<b>同じ数が同じ速さで</b>飛び出す。</li>
        <li>両側から放したときは、左右それぞれの運動量が伝わって、${kOut||"…"} が飛び出す（運動量の和は打ち消し合っても、球ごとの運動量は別々に伝わる）。</li></ol>`; },
      events: (nMove && !anyHit)? [
        {t0:0.02,t1:tEnd,col:COL.sys,side:true,bub:"全部いっしょに\n揺れる\n（衝突しない）",
         text:"持ち上げた球どうしはいっしょに動くので衝突は起きない。振り子として揺れるだけ。",
         at:(s)=>[0, yP+0.30]}
      ] : nMove? hits.map((h,i)=>({t0:h,t1:h+0.06,sound:"pon",silent:true,vol:Math.min(1,hitV[i]/Math.max(hitV[0],1e-6))})).filter(ev=>ev.t0<tEnd).concat([   // ぶつかるたびに音（弱い衝突ほど小さく）
        {t0:0.02,t1:tc,col:COL.sys,side:true,bub:"持ち上げた球が\n落ちてくる",
         text:"放した球は振り子の運動で最下点に向かう（糸の張力は仕事をしないので、速さは $v_0=\\sqrt{2gL(1-\\cos\\theta_0)}="+fmt(v0,2)+"$ m/s になる）。",
         at:(s)=>[0, yP+0.30]},
        {t0:tc+0.22,t1:tEnd,col:COL.sys,side:true,bub:(same? (nL>0&&nR>0? "左右それぞれ\n同じ数が飛び出す" : "同じ数の球が\n同じ速さで飛び出す")
                  : (nL>0&&nR>0? "同じ速さで\nぶつかると、\n重い "+NM[1]+" が止まる" : (nL>0? "軽い "+NM[0]+" ははね返り、\n重い "+NM[1]+" が動き出す" : "重い "+NM[1]+" が当たると、\n軽い "+NM[0]+" は速く飛び出す"))),
         text:(!same? "質量がちがうので速度はそのまま移らない。運動量保存と反発係数の 2 式を連立して求めた速度になる（証明は <a href=\"#m5s5\">⑤5</a>）。" :
               "<b>質量が同じで $e=1$ なので、ふれ合った 2 球の速度は交換する</b>。運動量保存と運動エネルギー保存の両方を満たすのは「当てた数と同じ数の球が、同じ速さで飛び出す」ときだけ。"+(nL>0&&nR>0? "両側から放すと、"+kOut+" が飛び出す。" : "")+"止めるまでくり返す（時間は 1 往復ぶんで、その先は同じ動き）。"),
         at:(s)=>[0, yP+0.30]}
      ]).concat(hitGroups.filter(h=>h<tEnd-0.05).map(h=>({          // ★衝突の吹き出しは「ぶつかるたび」に出す（半周期ごと：第 21 回）
        t0:h, t1:Math.min(tEnd, h+0.22), col:COL.inner, bub:(same? "衝突！\n速度が交換される" : "衝突！"),
        text:(same? "ふれ合う球の間の力は<b>内力</b>。同じ質量の弾性衝突なので、となりの球に<b>速度がそのまま移る</b>。これが列の中を順に伝わる。"
                  : "ふれ合う球の間の力は<b>内力</b>なので、運動量の和は変わらない。質量がちがうので速度はそのまま移らず、運動量保存と反発係数の 2 式を連立して決まる。"),
        at:(s)=>[0, yP+0.30]}))) : []
    };
  }
}; }

DEFS.m2s3 = cradleDef({ id:"m2s3", num:"3-1", title:"補足：ニュートンのゆりかごで遊ぼう　<span class=\"nw\">～同質量の場合～</span>",   // ②-3-1（第 27 回で番号を 3-1 に）
  desc:"<p>同じ質量 $m=1.0$ kg の小球 5 個を、糸（長さ $L=1.5$ m）でつるして並べ、<span class=\"hl\">端の球を持ち上げて放す</span>。</p>",
  N:5, masses:[1,1,1,1,1], massNote:"$m=1.0$ kg、5 個の球は同じ大きさ。", eVar:true,
  choices:[{k:"nL", label:"持ち上げる数　左から", opts:[0,1,2,3,4,5], def:1, onSet:(v)=>{ if((v.nL|0)+(v.nR|0)>5) v.nR=5-(v.nL|0); }},
           {k:"nR", label:"右から", opts:[0,1,2,3,4,5], def:0, onSet:(v)=>{ if((v.nL|0)+(v.nR|0)>5) v.nL=5-(v.nR|0); }}],
  nLR:(v)=>{ const nL=Math.max(0,Math.min(5,v.nL|0)); return [nL, Math.max(0,Math.min(5,Math.min(v.nR|0, 5-nL)))]; }
});

/* 2-4：2 個・質量 1:3（左＝m、右＝3m） */
DEFS.m2s4 = cradleDef({ id:"m2s4", num:"3-2", title:"補足：ニュートンのゆりかごで遊ぼう　<span class=\"nw\">～質量比1:3の場合～</span>", short:"～質量比1:3の場合～",   // ②-3-2
  desc:"<p>小球 A（質量 $m=1.0$ kg）と B（質量 $3m=3.0$ kg）を、糸（長さ $L=1.5$ m）でつるして並べ、<span class=\"hl\">持ち上げて放す</span>。</p>",
  N:2, masses:[1,3], labels:["A","B"], massNote:"A：$m=1.0$ kg、B：$3m=3.0$ kg（大きさは面積が質量に比例）。", eVar:true,
  choices:[{k:"lift", label:"持ち上げる", opts:["左（A）","右（B）","両方"], def:"左（A）"}],
  nLR:(v)=>{ const c=v.lift||"左（A）"; return [(c==="左（A）"||c==="両方")?1:0, (c==="右（B）"||c==="両方")?1:0]; },
  eqs:(s,t,q)=>[
    {title:"運動量保存の法則（衝突の前後）", badge:"ok", lines:["mv_A+3mv_B=mv_A'+3mv_B'"]},
    {title:"反発係数の式", lines:["e=-\\frac{v_A'-v_B'}{v_A-v_B}\\;("+fmt(q.e,1)+")"],
     note:(q.elastic? "2 式を連立すると $v_A'=\\dfrac{-v_A+3v_B}{2}$、$v_B'=\\dfrac{v_A+v_B}{2}$（証明は <a href=\"#m5s5\">⑤5</a>）。" : "$e\\lt 1$ なので衝突のたびに運動エネルギーが減る。")}],
  note:(s,t,q)=>`<div class="ttl">＜考え方＞</div><ol>
    <li>左（$m$）だけ持ち上げると、静止している $3m$ に $m$ がぶつかる。$e=1$ なら <b>2 つは同じ速さ $v/2$ で逆向きに進む</b>（$m$ ははね返る）。</li>
    <li>両方を同じ角まで持ち上げると、同じ速さで正面衝突する。$e=1$ なら <b>$3m$ は静止し、$m$ は $2v$ ではね返る</b>（そのあと $m$ は高く上がり、次の衝突でまた…とくり返す）。</li>
    <li>右（$3m$）だけ持ち上げると、$m$ は $\\tfrac{3}{2}v$ で飛び出し、$3m$ は $\\tfrac{1}{2}v$ で同じ向きに進み続ける。</li></ol>`
});

