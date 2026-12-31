/* ===== 75_memo.js ===== */
/* =========================================================================
   5 : 「衝突」で覚えておくべき 5 つのこと
   ベースはモード 4（2 物体の直線上の衝突）と 2-2（平面）・2-4（ゆりかご 1:3）。
   ★このモードの約束
     ・成り立つ条件（質量・反発係数）は原則として固定。アニメの上に大きく出す
     ・右は「覚えておくべきこと」→ 証明 →（クリックで開く）立式 →＜考え方＞
     ・F–t 図・F̄–t 図は出さない。細かい数値の欄も出さない
     ・レイアウト：左＝アニメ＋グラフ、右＝上のとおり（def.layout="memo"）
   ========================================================================= */

/* アニメの上に大きく出す「成り立つ条件」 */
function drawCond(P, lines, col){
  const c=P.c, W=P.cw||600, sk=P._skipTick; P._skipTick=true;
  const k=P.k; P.k=1;
  let w=0; lines.forEach(l=>{ w=Math.max(w, P.jwidth(l,{size:16,bold:true})); });
  const H=lines.length*22+12, X=W/2-(w/2+14), Y=4;
  /* 条件の帯：枠線を細く・角を丸く・面の色で見せる（お試しデザイン） */
  c.save(); c.fillStyle=(col? "#ecf7f0" : "#fdf1e2"); c.strokeStyle=(col? "rgba(28,143,74,.45)" : "rgba(224,123,24,.45)"); c.lineWidth=1;
  c.beginPath(); c.roundRect? c.roundRect(X,Y,w+28,H,H/2>16? 14 : H/2) : c.rect(X,Y,w+28,H); c.fill(); c.stroke(); c.restore();
  lines.forEach((l,i)=>{ P.jtext(W/2, Y+6+22*i+11, l, {size:16,bold:true,col:(col||"#b4540a"),align:"center"}); });
  P.k=k; P._skipTick=sk;
  P.btop=Math.max(P.btop||4, Y+H+8);                         // 吹き出しがこの箱にかぶらないように
  return Y+H;
}

/* 重心（×）と、等間隔にならぶ重心の跡・重心の速度・棒人間の観測者（直線上）
   o = {xG, vG, y（×を打つ高さ＝小球の中心の高さ）, yLow（矢印と観測者の高さ）, trail:[x…], vsc, cmOn} */
function drawCMLine(P, o){
  const c=P.c, sk=P._skipTick; P._skipTick=true;
  const yLow=(o.yLow!==undefined? o.yLow : o.y);
  c.save(); c.strokeStyle="#c2700f"; c.lineWidth=1.2;                    // 跡（うすい×）：小球が通る線の上に打つ
  o.trail.forEach(x=>{ const X=P.X(x), Y=P.Y(o.y), r=4;
    c.globalAlpha=0.45; c.beginPath(); c.moveTo(X-r,Y-r); c.lineTo(X+r,Y+r); c.moveTo(X+r,Y-r); c.lineTo(X-r,Y+r); c.stroke(); });
  c.restore();
  const X=P.X(o.xG), Y=P.Y(o.y), r=7;                                    // いまの重心（濃い×）
  c.save(); c.strokeStyle="#c2700f"; c.lineWidth=2.6; c.lineCap="round";
  c.beginPath(); c.moveTo(X-r,Y-r); c.lineTo(X+r,Y+r); c.moveTo(X+r,Y-r); c.lineTo(X-r,Y+r); c.stroke(); c.restore();
  if(yLow!==o.y){                                                        // × と下の矢印・観測者を細い破線でつなぐ
    c.save(); c.strokeStyle="#e0b98a"; c.setLineDash([3,3]); c.lineWidth=1;
    c.beginPath(); c.moveTo(X,Y+r+2); c.lineTo(X,P.Y(yLow)-10); c.stroke(); c.restore();
  }
  const L=o.vG*(o.vsc||24);
  if(Math.abs(L)>4) P.vec(o.xG, yLow, L, 0, "#c2700f", "@v_G", {off:9, lalign:(L>=0?"left":"right"), lw:2.4, head:10, noTick:true});
  P.observer(o.xG, yLow-0.68, "重心の観測者", (o.cmOn? "#e07b18" : "#b6a08a"));   // 棒人間（重心系のときは濃いオレンジ）
  P._skipTick=sk;
}

/* --------------------------------------------------------------------------
   直線上の 2 物体（twoBody1D）を「覚えておくべき」の形に仕立てる
   o = {cond:[…], condCol, cm:true, alwaysK:true, pt:true}
   -------------------------------------------------------------------------- */
function memo1D(cfg, v, o){
  const sc=twoBody1D(Object.assign({foldImp:true, noSnaps:true}, cfg), v);
  const mA=cfg.mA, mB=cfg.mB, M=mA+mB;
  sc.noFbar=true;                                              // F–t 図を出さないので「F̄ を表示」も出さない
  sc.sideY=sc.world.y1;          // 緑の吹き出しは右上（条件の箱のすぐ下）。矢印と重ねない：第 23 回
  sc.alwaysK=!!o.alwaysK;
  const g0=sc.graphs;
  if(o.pt){                                                    // ⑤3：右は p–t 図（切りかえボタンなし）。K–t 図は別の図で使う
    sc.extraSpec=g0.call(sc)[3];
    sc.graphs=function(){ const g=g0.call(this); const vt=Object.assign({},g[2]); delete vt.alt; return [vt, g[2].alt]; };
  } else {
    sc.graphs=function(){ const g=g0.call(this); return [g[2], g[3]]; };   // v–t（p–t）と K–t だけ
  }
  const origDraw=sc.draw;
  sc.draw=function(P,s,t,opt){
    origDraw.call(this,P,s,t,opt);
    if(opt.snap || opt.figure) return;
    if(o.cond) drawCond(P, (typeof o.cond==="function"? o.cond(this,s,t) : o.cond), o.condCol);
    if(o.cm && (opt.v? opt.v.showG!==false : true)){
      /* ★重心は等速直線運動をする。接触中は「見やすさのために」2 球の位置を止めているので、
         2 球の位置から重心を計算すると、その間だけ重心も止まって×の間隔がつまってしまう。
         重心は $x_G=x_G(0)+v_G t$（$v_G$ は一定）で描く（第 21 回） */
      const q0=sc.st(0), xG0=(mA*q0.xA+mB*q0.xB)/M, vG=(mA*q0.vA+mB*q0.vB)/M;
      const xGi=(tt)=>xG0+vG*tt, dx=(this._dx||0);
      const trail=[]; for(let k=0;k<=5;k++){ const tt=sc.tEnd*k/5; if(tt>t+1e-9) break; trail.push(xGi(tt)-dx); }
      const yBall=0.30*Math.sqrt(Math.max(mA,mB));                 // ×は小球の中心の高さ（＝小球が通る線の上）に打つ：第 23 回
      drawCMLine(P,{xG:xGi(t)-dx, vG:(opt.cm? 0 : vG), y:yBall, yLow:-0.50, trail, vsc:24, cmOn:!!opt.cm});
      P.jtextW(sc.world.x0+0.10, yBall, "重心 ×", {size:10.5, col:"#c2700f", bold:true});
      if(opt.cm) P.jtextW(sc.world.x0+0.10, -1.62, "■ 重心の観測者から見た運動（重心は止まって見える）", {size:10.5, col:"#c2700f", bold:true});
    }
  };
  return sc;
}

/* 5 つのことへのリンク（アニメの右まん中の下）。当てはまるときだけ出す */
function memoLinkOf(mA,mB,e,vA,vB){
  const same=Math.abs(mA-mB)<1e-9, el=Math.abs(e-1)<1e-9;
  const r13=(Math.abs(mB-3*mA)<1e-9? [vA,vB] : (Math.abs(mA-3*mB)<1e-9? [vB,vA] : null));
  if(el && r13 && (Math.abs(r13[1])<1e-9 || Math.abs(r13[0]+r13[1])<1e-9))
    return {t:"質量が 1:3 で $e=1$ の衝突です。", a:"m5s5"};
  if(el && same) return {t:"質量が同じで $e=1$ なので、2 物体の速度が交換します。", a:"m5s1"};
  if(Math.abs(e)<1e-9) return {t:"$e=0$ なので、衝突のあと 2 物体は一体となって動きます。", a:"m5s2"};
  if(e<1-1e-9) return {t:"$e\\ne 1$ なので、力学的エネルギーは減ります。", a:"m5s3"};
  return null;      // あてはまるものがなければ何も出さない（第 21 回。重心速度の一言は出さないことにした）
}

/* ---- 証明（2-4 と同じ形式） ---- */
const PF_SWAP = `<div class="ttl">■ 質量が同じ $m$ で、反発係数 $e=1$ のとき（証明）</div>
<p>衝突前の速度を $v_A$、$v_B$、衝突後を $v_A'$、$v_B'$ とする。</p>
$$m v_A+m v_B=m v_A'+m v_B' \\;\\Rightarrow\\; v_A+v_B=v_A'+v_B' \\quad \\cdots ①$$
$$1=-\\frac{v_A'-v_B'}{v_A-v_B} \\;\\Rightarrow\\; v_A'-v_B'=-(v_A-v_B) \\quad \\cdots ②$$
<p>①＋② より $2v_A'=2v_B$、すなわち $v_A'=v_B$。①−② より $2v_B'=2v_A$、すなわち $v_B'=v_A$。</p>
<p><b>よって 2 物体の速度は交換する。</b></p>`;

const PF_STICK = `<div class="ttl">■ 反発係数 $e=0$（完全非弾性衝突）のとき（証明）</div>
$$0=-\\frac{v_A'-v_B'}{v_A-v_B} \\;\\Rightarrow\\; v_A'=v_B' \\;(=V\\ \\text{とおく})$$
<p>衝突後の速さが等しい、つまり<b>離れずにいっしょに動く</b>ということ。運動量保存の式に入れると</p>
$$m_A v_A+m_B v_B=(m_A+m_B)V \\;\\Rightarrow\\; V=\\frac{m_A v_A+m_B v_B}{m_A+m_B}$$
<p><b>この $V$ は重心の速度と同じ</b>（<a href="#m5s41">⑤4-1</a>）。質量がちがっても成り立つ。</p>`;

const PF_ENERGY = `<div class="ttl">■ $e\\ne 1$ なら力学的エネルギーは減る（証明・教科書と同じ）</div>
<p>なめらかな水平面上で静止している質量 $m$ の小球 B に、速度 $v_1$ で質量 $m$ の小球 A が正面衝突する。</p>
$$m v_1+m\\times 0=m v_1'+m v_2' \\qquad e=-\\frac{v_1'-v_2'}{v_1-0}$$
<p>2 式を連立して解くと</p>
$$v_1'=\\frac{1-e}{2}v_1 \\qquad v_2'=\\frac{1+e}{2}v_1$$
<p>これを用いると、衝突前後での力学的エネルギーの変化 $\\Delta E$ は</p>
$$\\Delta E=\\Big(\\tfrac12 m v_1'^2+\\tfrac12 m v_2'^2\\Big)-\\tfrac12 m v_1^2
=\\tfrac12 m v_1^2\\Big\\{\\Big(\\tfrac{1-e}{2}\\Big)^2+\\Big(\\tfrac{1+e}{2}\\Big)^2-1\\Big\\}$$
$$=\\tfrac18 m v_1^2\\{(1-2e+e^2)+(1+2e+e^2)-4\\}=-\\tfrac14 m v_1^2(1-e^2)$$
<p><b>$e=1$（弾性衝突）なら $\\Delta E=0$ で力学的エネルギーは保存される。$0\\le e\\lt 1$（非弾性衝突）なら $\\Delta E\\lt 0$、すなわち減少する。</b></p>
<p>※ 一般に、質量が $m_A$・$m_B$ で衝突前の相対速度が $v_A-v_B$ のとき
$\\Delta E=-\\dfrac12\\mu\\,(v_A-v_B)^2(1-e^2)$、$\\mu=\\dfrac{m_Am_B}{m_A+m_B}$（換算質量）。
質量が同じ $m$ なら $\\mu=\\dfrac{m}{2}$ となって上の式にもどる。</p>`;

const PF_CM = `<div class="ttl">■ 重心の速度は衝突しても変わらない（証明・教科書と同じ）</div>
<p>2 球 A、B が $x$ 軸上を運動している。質量は $m_1$、$m_2$、速度は $v_1$、$v_2$ とする。
ある時刻において 2 球の位置がそれぞれ $x_1$、$x_2$ であるとき、2 球の重心の位置 $x_G$ は</p>
$$x_G=\\frac{m_1x_1+m_2x_2}{m_1+m_2}$$
<p>この時刻から $\\Delta t$ 後（$\\Delta t$ は十分小さいとする）の 2 球の重心の位置 $x_G'$ は</p>
$$x_G'=\\frac{m_1(x_1+v_1\\Delta t)+m_2(x_2+v_2\\Delta t)}{m_1+m_2}$$
<p>したがって重心の速度 $v_G$ は</p>
$$v_G=\\frac{x_G'-x_G}{\\Delta t}=\\frac{m_1v_1+m_2v_2}{m_1+m_2}$$
<p>A、B が外力を受けなければ、<b>運動量の和 $m_1v_1+m_2v_2$ が保存される</b>ので、上式より
<b>重心の速度 $v_G$ は衝突が起こっても変化しない</b>。すなわち重心は等速直線運動を続ける。</p>
<p>※ 反発係数や質量には関係なく、<b>運動量が保存する向きなら</b>いつでも成り立つ。</p>`;

const PF_CM2 = `<div class="ttl">■ 平面でも、重心の速度ベクトルは変わらない（証明）</div>
<p>直線のときとまったく同じ計算を、$x$ 成分と $y$ 成分のそれぞれで行えばよい。位置ベクトルを
$\\vec{r}_1$、$\\vec{r}_2$ とすると重心の位置 $\\vec{r}_G$ と速度 $\\vec{v}_G$ は</p>
$$\\vec{r}_G=\\frac{m_1\\vec{r}_1+m_2\\vec{r}_2}{m_1+m_2}\\qquad
\\vec{v}_G=\\frac{m_1\\vec{v}_1+m_2\\vec{v}_2}{m_1+m_2}$$
<p>運動量の和 $m_1\\vec{v}_1+m_2\\vec{v}_2$ は<b>ベクトルとして</b>保存されるので、
<b>$\\vec{v}_G$ は大きさも向きも変わらない</b>。だから重心は、衝突が起こっても<b>同じ向きに同じ速さで</b>進み続ける。</p>
<p>※ 運動量が保存しない向き（たとえば<a href="#m6s4">⑥-6</a> の鉛直方向）では成り立たない。</p>`;

/* ==========================================================================
   5-1 質量が同じで e=1 なら速度が交換する（ベース 4-2）
   ========================================================================== */
const ADJ5=(mAdef,mBdef,vAdef,vBdef)=>({ top:true,
  masses:[{k:"kmA",name:"A",sym:"m",opts:[1,2,3],def:mAdef},{k:"kmB",name:"B",sym:"m",opts:[1,2,3],def:mBdef}],
  speeds:[{k:"kvA",name:"A",sym:"v",opts:[1,2,3],def:vAdef},
          {k:"kvB",name:"B",sym:"v",opts:[-2,-1,0,1,2],def:vBdef,
           disable:(v,mult)=>(mult>=(v.kvA===undefined?1:v.kvA)),
           why:"B が A と同じ向きに A 以上の速さで動くと、A は B に追いつけないので選べない。"}]});   // B が A に追いつかれない組は押せない
/* ⑤1・⑤2 の説明文（ボタンの値から作る） */
function desc5(v, tail){ const kA=(v.kmA||1), kB=(v.kmB||1), kvA=(v.kvA===undefined?1:v.kvA), kvB=(v.kvB===undefined?0:v.kvB);
  return "<p>なめらかな水平面上で、A（質量 "+symVal(kA,"m",1.0,"kg")+"、速さ "+symVal(kvA,"v",2.0,"m/s")+"）と B（質量 "+symVal(kB,"m",1.0,"kg")+"、"
    +(kvB===0? "静止" : (kvB<0? "速度 " : "速さ ")+symVal(kvB,"v",2.0,"m/s")+(kvB<0?"（左向き）":""))+"）が<span class=\"hl\">衝突する</span>（"+tail+"）。</p>"; }

DEFS.m5s1 = { id:"m5s1", num:"1", layout:"memo", graphsUnderProof:true,
  title:"質量が同じで、弾性衝突 $e=1$ ならば速度が交換する", short:"同質量かつ$e=1$",
  adj:ADJ5(1,1,2,-1),                    // A の既定は $2v$（第 22 回）
  desc:desc5({kmA:1,kmB:1,kvA:2,kvB:-1},"反発係数 $e=1$"), descFn:(v)=>desc5(v,"反発係数 $e=1$"),
  memo:`<span class="mt">■ 覚えておくべきこと ①</span>
    <b>質量が同じ</b>で、しかも<b>反発係数 $e=1$（弾性衝突）</b>のとき、衝突の前後で<b>2 物体の速度は交換する</b>。<br>
    この 2 つの条件は<b>かならずセット</b>。質量がちがえば交換しないし、$e\\ne 1$ でも交換しない。`,
  proof:PF_SWAP,
  make(v){ const kA=(v.kmA||1), kB=(v.kmB||1), kvA=(v.kvA===undefined?2:v.kvA);
    let kvB=(v.kvB===undefined?-1:v.kvB); if(kvB>=kvA) kvB=kvA-1;
    const same=(kA===kB);
    return memo1D({id:"m5s1", mA:1.0*kA, mB:1.0*kB, vA:2.0*kvA, vB:2.0*kvB, e:1, eqs:"4",
      lab:{A:(kA===1?"m":kA+"m"), B:(kB===1?"m":kB+"m")},
      vNote:VNOTE3, note:NOTE3, bub:BUB3, after:AFTER3}, v,
      {condCol:(same? null : "#8b96a2"),
       cond:(same? ["$m_A=m_B$　かつ　$e=1$　→　速度が交換"] : ["$m_A$ ≠ $m_B$　かつ　$e=1$"])});
  }};

/* ==========================================================================
   5-2 e=0 なら衝突後は一体となって動く（ベース 4-3）。質量は変えられる
   ========================================================================== */
DEFS.m5s2 = { id:"m5s2", num:"2", layout:"memo", graphsUnderProof:true,
  title:"完全非弾性衝突 $e=0$ であれば、衝突後は一体となって動く", short:"$e=0$",
  desc:desc5({kmA:1,kmB:2,kvA:1,kvB:0},"反発係数 $e=0$"),
  descFn:(v)=>desc5(v,"反発係数 $e=0$"),
  adj:ADJ5(1,2,1,0),
  memo:`<span class="mt">■ 覚えておくべきこと ②</span>
    <b>反発係数 $e=0$（完全非弾性衝突）</b>なら、衝突後の相対速度が 0 になる。つまり
    <b>2 物体はくっついて、同じ速度で動く</b>。<br>
    その速度は $V=\\dfrac{m_Av_A+m_Bv_B}{m_A+m_B}$ で、<b>重心の速度</b>と同じ。
    <b>質量がちがっていてもよい</b>（質量ボタンを変えて確かめよう）。`,
  proof:PF_STICK,
  make(v){ const kA=(v.kmA||1), kB=(v.kmB===undefined? 2 : v.kmB), kvA=(v.kvA===undefined?1:v.kvA);
    let kvB=(v.kvB===undefined?0:v.kvB); if(kvB>=kvA) kvB=kvA-1;
    return memo1D({id:"m5s2", mA:1.0*kA, mB:1.0*kB, vA:2.0*kvA, vB:2.0*kvB, e:0, eqs:"4",
      lab:{A:(kA===1?"m":kA+"m"), B:(kB===1?"m":kB+"m")},
      vNote:VNOTE3, note:NOTE3, bub:BUB3, after:AFTER3}, v, {cond:["$e=0$　→　衝突後は一体（同じ速度）"]});
  }};

/* ==========================================================================
   5-3 e≠1 なら力学的エネルギーは減る（ベース 4-2）。e はスライドバーで変える
   ========================================================================== */
/* 右下の図：横軸 e・縦軸 ΔK のグラフ（いまの e が点と点線で出る） */
function drawDKfig(ctx, W, H, sim, t){
  const sc=sim.sc, e=(sim.v.e===undefined? 0.8 : sim.v.e);
  const m=1.0, u=6.0, mu=m/2, dKmax=0.5*mu*u*u;               // ΔK = −½μu²(1−e²)
  ctx.clearRect(0,0,W,H);
  const P=new Painter(ctx); P.k=1; P.setView(1,0,0); P.ticksOn();
  const L=52, R=W-16, T=34, B=H-30;
  const yTop=3, yBot=-(Math.ceil(dKmax*1.12));           // 縦軸の上は 3 まで（文字が重ならないように：第 20 回）。下はグラフに余裕をもたせる
  P.jtext(4, 12, "ΔK–e 図（失われる力学的エネルギー）", {size:11.5,bold:true,col:"#31465e"});
  const XX=(ee)=>L+(R-L)*ee, YY=(dk)=>B-(B-T)*(dk-yBot)/(yTop-yBot);
  const ystep=2, Y0=YY(0);
  ctx.save(); ctx.strokeStyle="#eef1f4"; ctx.lineWidth=1;
  for(let k=0;k<=5;k++){ const X=XX(k/5); ctx.beginPath(); ctx.moveTo(X,T); ctx.lineTo(X,B); ctx.stroke(); }
  for(let v=Math.ceil(yBot/ystep)*ystep; v<=yTop+1e-9; v+=ystep){ const Y=YY(v); ctx.beginPath(); ctx.moveTo(L,Y); ctx.lineTo(R,Y); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.strokeStyle="#e6eaef"; ctx.lineWidth=1; ctx.strokeRect(L,T,R-L,B-T); ctx.restore();
  { const PA=new Painter(ctx); PA.k=1; PA.setView(1,0,0);                    // ★軸には必ず矢印をつける
    PA.arrowRaw(L,Y0,(R-L)+9,0,"#5b6672",1.3,8); PA.arrowRaw(L,B,0,-(B-T)-9,"#5b6672",1.3,8); }
  ctx.save(); ctx.strokeStyle=COL.T; ctx.lineWidth=2.4; ctx.beginPath();
  for(let i=0;i<=100;i++){ const ee=i/100, dk=-0.5*mu*u*u*(1-ee*ee), X=XX(ee), Y=YY(dk); i?ctx.lineTo(X,Y):ctx.moveTo(X,Y); }
  ctx.stroke(); ctx.restore();
  const dkNow=-0.5*mu*u*u*(1-e*e), Xn=XX(e), Yn=YY(dkNow);
  ctx.save(); ctx.strokeStyle="#e07b18"; ctx.setLineDash([4,3]); ctx.lineWidth=1.4;
  ctx.beginPath(); ctx.moveTo(Xn,Y0); ctx.lineTo(Xn,Yn); ctx.moveTo(L,Yn); ctx.lineTo(Xn,Yn); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.fillStyle="#e07b18"; ctx.beginPath(); ctx.arc(Xn,Yn,5,0,7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.font='11px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif'; ctx.fillStyle="#5b6672"; ctx.textAlign="center";
  for(let k=0;k<=5;k++) ctx.fillText(fmt(k/5,1), XX(k/5), B+14);
  ctx.textAlign="right";
  for(let v=Math.ceil(yBot/ystep)*ystep; v<=yTop+1e-9; v+=ystep) ctx.fillText(fmt(v,0), L-5, YY(v)+4);
  ctx.restore();
  P.jtext(R, B+26, "反発係数 $e$", {size:11,col:"#5b6672",align:"right"});
  P.jtext(4, T-10, "ΔK [J]", {size:11,col:"#5b6672"});
  P.jtext(Xn+(e>0.7?-8:8), Yn-10, "e = "+fmt(e,1)+"　ΔK = "+fmt(dkNow,2)+" J",
    {size:11.5,bold:true,col:"#c2700f",align:(e>0.7?"right":"left")});
  /* e=1 の一言は枠の下のほうに（点のラベルと重ならないように：第 20 回） */
  if(e>=1-1e-9) P.jtext((L+R)/2+10, B-12, "e = 1：力学的エネルギー保存", {size:11.5,bold:true,col:COL.C,align:"center"});
  P.ticksDraw();
}

DEFS.m5s3 = { id:"m5s3", num:"3", layout:"memo",
  title:"$e=1$ でないならば、力学的エネルギーは減少する", short:"$e$ ≠ 1 なら $K$ が減る",
  desc:"<p>なめらかな水平面上で、質量 $m=1.0$ kg の A（速さ $2v=4.0$ m/s）と B（速さ $v=2.0$ m/s、左向き）が正面衝突する。<span class=\"hl\">反発係数 $e$ を変えて、失われるエネルギーを比べよう</span>。</p>",
  vars:[{k:"e", label:"反発係数 $e$", min:0, max:1, step:0.1, def:0.8, unit:"", dec:1, ticks:["$e=0$","$e=0.5$","$e=1$"]}],
  memo:`<span class="mt">■ 覚えておくべきこと ③</span>
    <b>反発係数が $e=1$ でない</b>なら、衝突で<b>力学的エネルギー（運動エネルギーの和）は減る</b>。
    減った分は熱や変形のエネルギーになる。<br>
    <b>運動量の和は $e$ に関係なくいつでも保存する</b>。「減るのはエネルギー、減らないのは運動量」。<br>
    $e=1$ のときだけ $\\Delta K=0$（保存）。スライドバーで $e$ を小さくすると、減り方が大きくなる。`,
  proof:PF_ENERGY,
  extraFig:{title:"■ 力学エネルギーの減り方（左：K–t 図　右：ΔK–e 図）", H:215,
    draw:(ctx,W,H,sim,t)=>{
      ctx.clearRect(0,0,W,H);
      const half=Math.floor(W/2);
      ctx.save(); ctx.beginPath(); ctx.rect(0,0,half-4,H); ctx.clip(); sim.drawKt(ctx,half-4,H,t); ctx.restore();
      ctx.save(); ctx.translate(half,0); drawDKfig(ctx,W-half,H,sim,t); ctx.restore();
    }},
  make(v){ const e=(v.e===undefined? 0.8 : v.e);
    return memo1D({id:"m5s3", mA:1.0, mB:1.0, vA:4.0, vB:-2.0, e:e, eqs:"4", lab:{A:"m",B:"m"},
      vNote:VNOTE3, note:NOTE3, bub:BUB3, after:AFTER3}, v,
      {pt:true, condCol:(Math.abs(e-1)<1e-9? COL.C : null),
       cond:(Math.abs(e-1)<1e-9? ["$e=1$　→　力学的エネルギー保存"] : ["$e="+fmt(e,1)+"$（$e=1$ ではない）　→　力学的エネルギーは減る"])});
  }};

/* ==========================================================================
   5-4-1（上級者）直線上：重心の速度は変わらない（ベース 4-2・e=0.6）
   ========================================================================== */
DEFS.m5s41 = { id:"m5s41", num:"4-1", layout:"memo", high:true, cmFrame:true,
  title:"（上級者）衝突前後で、運動量が保存する向きの重心速度は一定", short:"重心速度一定（直線）",
  desc:"<p>なめらかな水平面上で、質量 $m=1.0$ kg の A（速さ $2v=4.0$ m/s）と B（速さ $v=2.0$ m/s、左向き）が正面衝突する（反発係数 $e=0.6$）。<span class=\"hl\">オレンジの × が重心</span>。</p>",
  memo:`<span class="mt">■ 覚えておくべきこと ④-1（上級者）</span>
    2 物体が<b>外力を受けない</b>なら、運動量の和が保存するので
    $v_G=\\dfrac{m_1v_1+m_2v_2}{m_1+m_2}$ は<b>衝突が起こっても変わらない</b>。<br>
    つまり<b>重心は、衝突に関係なく等速直線運動を続ける</b>（図のオレンジの × は等間隔に並ぶ）。<br>
    <b>質量にも反発係数にも関係なく</b>成り立つ、いちばん強い性質。`,
  proof:PF_CM,
  toggles:[{k:"showG", label:"重心を表示：OFF", on:"重心を表示：ON", def:true, row:"sm"}],
  make(v){
    return memo1D({id:"m5s41", mA:1.0, mB:1.0, vA:4.0, vB:-2.0, e:0.6, eqs:"4", lab:{A:"m",B:"m"}, cmFrame:true, yTop:-1.90, extraEnd:0.3,
      assumeExtra:"重心の位置は $x_G=(m_Ax_A+m_Bx_B)/(m_A+m_B)$。うすい × は一定時間ごとの重心の位置で、等間隔にならぶ（＝等速）。重心の観測者から見た運動にも切りかえて見てみよう。",
      vNote:VNOTE3, note:NOTE3, bub:BUB3, after:AFTER3}, v, {cond:["重心の速度 @v_G は衝突しても変わらない"], cm:true});
  }};

/* ==========================================================================
   5-4-2（上級者）平面：重心の速度ベクトルは変わらない（ベース 2-2）
   ========================================================================== */
DEFS.m5s42 = { id:"m5s42", num:"4-2", layout:"memo", high:true, cmFrame:true, scale:0.60,
  title:"（上級者）衝突前後で、運動量が保存する向きの重心速度ベクトルは一定", short:"重心速度一定（平面）",
  desc:"<p>真上から見た図。なめらかな水平面上を動く小球 m（質量 $1.0$ kg）と M（質量 $2.0$ kg）が、斜めに弾性衝突する。<span class=\"hl\">オレンジの × が重心</span>。</p>",
  memo:`<span class="mt">■ 覚えておくべきこと ④-2（上級者）</span>
    平面の衝突でも、運動量の和は<b>ベクトルとして</b>保存されるので、
    $\\vec{v}_G=\\dfrac{m_1\\vec{v}_1+m_2\\vec{v}_2}{m_1+m_2}$ は<b>大きさも向きも変わらない</b>。<br>
    だから<b>重心は、衝突が起こってもまっすぐ等速で進み続ける</b>（オレンジの × が一直線に等間隔）。<br>
    運動量が保存しない向き（<a href="#m6s4">⑥-6</a> の鉛直方向など）では成り立たない。`,
  proof:PF_CM2,
  toggles:[{k:"showG", label:"重心を表示：OFF", on:"重心を表示：ON", def:true, row:"sm"}],
  make(v){
    const sc=SC6({extraEnd:0.6}); const [m1,m2]=sc.m12, M=m1+m2, [v1,v2,v1p,v2p]=sc.v12;   // 衝突後をもう 0.6 秒だけ見せる
    sc.noFbar=true; sc.impBox=null; sc.momFig=null; sc.snaps=null; sc.minPxPerM=40;   // 力積の三角形・運動量の和の図・3 コマ図はカット
    sc.world={x0:2.05,x1:7.45,y0:-0.60,y1:4.70};
    const st=sc.st, t1=sc.fwin[1], f2=(x)=>fmt(x,2);
    const rG=(q)=>[(m1*q.p1[0]+m2*q.p2[0])/M, (m1*q.p1[1]+m2*q.p2[1])/M];
    const vG=(q)=>[(m1*q.u1[0]+m2*q.u2[0])/M, (m1*q.u1[1]+m2*q.u2[1])/M];
    const rG0=rG(st(0));
    sc.graphs=function(){
      return [
        {title:"v–t 図（$x$ 成分）", unit:"m/s",
         series:[{label:"m の $v_x$", col:COL.A, fn:(t)=>st(t).u1[0]},{label:"M の $v_x$", col:COL.B, fn:(t)=>st(t).u2[0]},
                 {label:"重心の $v_{Gx}$", col:"#c2700f", thick:true, fn:(t)=>vG(st(t))[0]}],
         annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["重心の速度（オレンジ）は","衝突しても変わらない"],"#c2700f","br"); }},
        {title:"v–t 図（$y$ 成分）", unit:"m/s",
         series:[{label:"m の $v_y$", col:COL.A, fn:(t)=>st(t).u1[1]},{label:"M の $v_y$", col:COL.B, fn:(t)=>st(t).u2[1]},
                 {label:"重心の $v_{Gy}$", col:"#c2700f", thick:true, fn:(t)=>vG(st(t))[1]}],
         annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["$x$ 成分も $y$ 成分も一定","＝ベクトルとして一定"],"#c2700f","br"); }}
      ];
    };
    sc.assume="真上から見た図。弾性衝突（$e=1$）。重心の位置は $\\vec{r}_G=(m\\vec{r}_1+M\\vec{r}_2)/(m+M)$。うすい × は一定時間ごとの重心の位置で、一直線に等間隔にならぶ。重心の観測者から見た運動にも切りかえて見てみよう。";
    sc.eqs=function(s,t){
      const done=(t>=t1+1e-9);
      return [{title:"運動量保存の法則（ベクトル：$x$ 成分・$y$ 成分のそれぞれで成り立つ）", badge:"ok",
        lines:[TC(COL.A,"m\\vec{v}")+"+"+TC(COL.B,"M\\vec{V}")+"="+TC(COL.A,"m\\vec{v}'")+"+"+TC(COL.B,"M\\vec{V}'")+(done?
          "\\qquad x:\\;"+f2(m1*v1[0])+"+"+f2(m2*v2[0])+"="+f2(m1*v1p[0])+"+"+f2(m2*v2p[0])+"\\quad y:\\;"+f2(m1*v1[1])+"+("+f2(m2*v2[1])+")="+f2(m1*v1p[1])+"+("+f2(m2*v2p[1])+")":"")]},
        {title:"重心の速度ベクトル", lines:["\\vec{v}_G=\\frac{m\\vec{v}+M\\vec{V}}{m+M}"+(done?
          "\\qquad v_{Gx}="+f2((m1*v1[0]+m2*v2[0])/M)+"\\ \\text{m/s}\\quad v_{Gy}="+f2((m1*v1[1]+m2*v2[1])/M)+"\\ \\text{m/s（衝突の前後で同じ）}":"")],
         note:"運動量の和が保存するので、$\\vec{v}_G$ も衝突の前後で変わらない。"}];
    };
    sc.note=`<div class="ttl">＜考え方＞</div><ol>
      <li>衝突の力は 2 球の中心を結ぶ向きにはたらく<b>内力</b>。外力がないので、運動量の和は<b>ベクトルとして</b>保存する。</li>
      <li>$\\vec{v}_G$ は運動量の和を全質量で割ったものなので、<b>運動量の和が変わらなければ $\\vec{v}_G$ も変わらない</b>。</li>
      <li>だから重心（オレンジの ×）は、衝突に関係なく<b>まっすぐ等速で</b>進む。グラフの太いオレンジの線が一定なのがその証拠。</li></ol>`;
    const origDraw=sc.draw;
    sc.draw=function(P,s,t,o){
      P.hideCap=true;
      const g=rG(s), vg=vG(s), cmOn=!!o.cm;
      this._dx=(cmOn? g[0]-rG0[0] : 0); this._dy=(cmOn? g[1]-rG0[1] : 0);
      const c=P.c;
      if(cmOn){ c.save(); c.translate(-P.L(this._dx), P.L(this._dy)); }
      origDraw.call(sc,P,s,t,o);
      if(cmOn) c.restore();
      if(o.v3d || o.snap || o.figure) return;
      drawCond(P,["@v_G は衝突しても変わらない（平面）"]);
      if(o.v && o.v.showG===false) return;
      const gx=g[0]-(cmOn? g[0]-rG0[0] : 0), gy=g[1]-(cmOn? g[1]-rG0[1] : 0);
      const sk=P._skipTick; P._skipTick=true;
      c.save(); c.strokeStyle="#c2700f"; c.lineWidth=1.2; c.globalAlpha=0.45;
      for(let k=0;k<=12;k++){ const tt=sc.tEnd*k/12; if(tt>t+1e-9) break; const q=rG(st(tt));
        const X=P.X(q[0]-(cmOn? g[0]-rG0[0] : 0)), Y=P.Y(q[1]-(cmOn? g[1]-rG0[1] : 0)), r=4;
        c.beginPath(); c.moveTo(X-r,Y-r); c.lineTo(X+r,Y+r); c.moveTo(X+r,Y-r); c.lineTo(X-r,Y+r); c.stroke(); }
      c.restore();
      const X=P.X(gx), Y=P.Y(gy), r=7;
      c.save(); c.strokeStyle="#c2700f"; c.lineWidth=2.6; c.lineCap="round";
      c.beginPath(); c.moveTo(X-r,Y-r); c.lineTo(X+r,Y+r); c.moveTo(X+r,Y-r); c.lineTo(X-r,Y+r); c.stroke(); c.restore();
      const K=34;
      if(!cmOn && Math.hypot(vg[0],vg[1])*K>5) P.vec(gx,gy,vg[0]*K,-vg[1]*K,"#c2700f","@v_G",{off:11,lw:2.6,head:11,noTick:true});
      P.observer(gx, sc.world.y0+0.78, "重心の観測者", (cmOn? "#e07b18" : "#b6a08a"));
      if(cmOn) P.jtextW(sc.world.x0+0.10, sc.world.y0+0.30, "■ 重心の観測者から見た運動（重心は止まって見える）", {size:10.5,col:"#c2700f",bold:true});
      P._skipTick=sk;
    };
    return sc;
  }};

/* ==========================================================================
   5-5（上級者）質量 1:3 の弾性衝突（ベース 2-4）
   ========================================================================== */
DEFS.m5s5 = cradleDef({ id:"m5s5", num:"5", layout:"memo", high:true, memoSec:true,
  title:"（上級者）質量が 1:3 の弾性衝突（$e=1$）", short:"質量1:3かつ$e=1$",
  desc:"<p>小球 A（質量 $m=1.0$ kg）と B（質量 $3m=3.0$ kg）を、糸（長さ $L=1.5$ m）でつるして並べ、<span class=\"hl\">持ち上げて放す</span>（反発係数 $e=1$）。</p>",
  memo:`<span class="mt">■ 覚えておくべきこと ⑤（上級者）</span>
    <b>質量が 1:3</b> で <b>$e=1$（弾性衝突）</b>のとき、次の 2 つはよく出る。<br>
    ① <b>止まっている $3m$ に $m$ がぶつかると、2 つは同じ速さ $\\dfrac{v}{2}$ で逆向きに進む</b>（$m$ ははね返る）。<br>
    ② <b>同じ速さで正面衝突すると、$3m$ は静止し、$m$ は $2v$ ではね返る</b>。<br>
    「持ち上げる」のボタンで ①（左だけ）と ②（両方）を見くらべよう。`,
  proof:()=>PROOF13,
  N:2, masses:[1,3], labels:["A","B"],
  choices:[{k:"lift", label:"持ち上げる", opts:["左（A）","両方"], def:"左（A）"}],
  nLR:(v)=>{ const c=v.lift||"左（A）"; return [1, (c==="両方")?1:0]; },
  eqs:(s,t,q)=>[
    {title:"運動量保存の法則（衝突の前後）", badge:"ok", lines:["mv_A+3mv_B=mv_A'+3mv_B'"]},
    {title:"反発係数の式（$e=1$）", lines:["1=-\\frac{v_A'-v_B'}{v_A-v_B}"],
     note:"2 式を連立すると $v_A'=\\dfrac{-v_A+3v_B}{2}$、$v_B'=\\dfrac{v_A+v_B}{2}$（上の証明）。"}],
  note:(s,t,q)=>`<div class="ttl">＜考え方＞</div><ol>
    <li>左（$m$）だけ持ち上げると、静止している $3m$ に $m$ がぶつかる。<b>2 つは同じ速さ $v/2$ で逆向きに進む</b>。</li>
    <li>両方を同じ角まで持ち上げると、同じ速さで正面衝突する。<b>$3m$ は静止し、$m$ は $2v$ ではね返る</b>。</li>
    <li>どれも<b>質量 1:3・$e=1$</b> という条件つきの結果。質量の比や $e$ がちがえばこうはならない。</li></ol>`
});

