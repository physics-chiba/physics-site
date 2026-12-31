/* ===== 60_mode34.js ===== */
/* =========================================================================
   直線上の 2 物体の衝突（2-1 運動量の保存・3-3 2 物体の反発係数・4 いろいろな e で共通に使う）
   ========================================================================= */
const COL_PA = COL.A, COL_PB = COL.B;      // 運動量の矢印：A は赤、B は青（速度は同じ色の二重線の矢印）
/* 説明文に入れる質量の書き方："$m$"・"$2m$"（倍率から） */
function mWord(k,sym){ sym=sym||"m"; return "$"+(k===1?"":k)+sym+"$"; }
/* 2 物体の説明文：質量が同じなら「（質量同じ、…）」、ちがえば A（質量 m）B（質量 2m）と書く */
function desc2(v,tail,base){ const kA=v.kmA||1, kB=v.kmB||1, head=((v.kvB||0)<0);
  const bm=(base&&base.m)||1.0, bv=(base&&base.v)||2.0, kvA=(v.kvA===undefined?1:v.kvA);
  let kvB=(v.kvB===undefined?0:v.kvB); if(kvB>=0 && kvB>=kvA) kvB=kvA-1;               // icOf と同じそろえ方
  /* 第 38 回：3 行以内に短く。「m_B > m_A」「弾性衝突」などの言いかえは、スタートを押せば分かるので書かない。オレンジ（.hl）は衝突のしかた */
  const how=(head? "と<span class=\"hl\">正面衝突する</span>" : "に<span class=\"hl\">後ろから衝突する</span>");
  const vB=(kvB===0? "静止" : (kvB<0? "速度 " : "速さ ")+symVal(kvB,"v",bv,"m/s")+(kvB<0?"（左向き）":""));
  return "<p>なめらかな水平面上で、A（質量 "+symVal(kA,"m",bm,"kg")+"、速さ "+symVal(kvA,"v",bv,"m/s")+"）が B（質量 "+symVal(kB,"m",bm,"kg")+"、"+vB+"）"+how+(tail?"（"+tail+"）":"")+"。</p>"; }
/* 質量の大小関係の一言：M と m の実際の値から「M > m」などを作る */
function relWord(big,small,bs,ss){ return (big>small+1e-9? "$"+bs+"\\gt "+ss+"$" : (Math.abs(big-small)<1e-9? "$"+bs+"="+ss+"$" : "$"+bs+"\\lt "+ss+"$"))+" とする"; }
function eWord(e){ return "反発係数 $e="+fmt(e,1)+"$"; }   // 第 38 回：「弾性衝突」などの言いかえは説明文に書かない（衝突後の説明に出る）
/* 矢印のラベルの置き方：tail=根もと側（A 用）、tip=先端側（B 用）。矢印の向き（L の符号）で左右を切りかえる */
function labTail(L,extra){ return Object.assign(L>=0? {off:0,lx:-L-8,lalign:"right"} : {off:0,lx:-L+8,lalign:"left"}, extra||{}); }
function labTip(L,extra){ return Object.assign({off:8,lalign:(L>=0?"left":"right")}, extra||{}); }
/* 矢印の縮尺：大きな質量・速さでも図からはみ出さないように、その場面の最大値で頭打ちにする */
function pScale(pmax){ return Math.min(PSC, 150/Math.max(pmax,1e-6)); }
function vScale(vmax){ return Math.min(VSC1, 100/Math.max(vmax,1e-6)); }

/* ---- 運動量の和のベクトル図（2 段：衝突前／衝突後。A は赤、B は青、和は細い黒＋「全運動量」の注記） ----
   o = {ox, y1, y2, pA0, pB0, pA, pB, show2, lab2, after, psc, labA, labB, sumNote} */
function drawMomChain(P,o){
  const c=P.c, LO={size:11.5,bold:true,align:"left"}, psc=o.psc||PSC, labA=o.labA||"m_A@v_A", labB=o.labB||"m_B@v_B", COL_PA=o.colA||COL.A, COL_PB=o.colB||COL.B;
  /* 矢印は「B → A」の順につなぐ（B の矢印は根もとが固定で、衝突中に左から右へのびる。A は先端が和の位置に固定されて縮む） */
  const chain=(y,pa,pb,head,showLab,prime,note)=>{
    c.save(); c.fillStyle="#1b1f24"; c.beginPath(); c.arc(P.X(o.ox),P.Y(y),2.6,0,7); c.fill(); c.restore();
    let x=o.ox, bEnd=P.X(o.ox);
    if(Math.abs(pb)*psc>1){ P.vec(x,y+0.10,pb*psc,0,COL_PB,null,{lw:2.6,head:11,noTick:true}); x+=pb*psc/P.s; }
    if(showLab){ const sB=head+(prime&&o.labB1? o.labB1 : labB+(prime?"'":""))+(Math.abs(pb)<1e-6?" = 0":""); P.jtextW(o.ox,y+0.24,sB,Object.assign({col:COL_PB},LO)); bEnd=P.X(o.ox)+P.jwidth(sB,LO)+6; }
    if(Math.abs(pa)*psc>1){ P.vec(x,y,pa*psc,0,COL_PA,null,{lw:2.6,head:11,noTick:true});
      if(showLab){ const sA=(prime&&o.labA1? o.labA1 : labA+(prime?"'":"")), wA=P.jwidth(sA,LO), tip=P.X(x)+pa*psc;
        const lx=(pa>=0? Math.max(tip-wA, bEnd) : Math.max(P.X(x)-wA, bEnd));      // B のラベルと重なるなら右にずらす
        P.jtext(lx,P.Y(y+0.10)-15,sA,Object.assign({col:COL_PA},LO)); }
      x+=pa*psc/P.s; }
    const tot=(pa+pb)*psc;
    P.vec(o.ox,y-0.11,tot,0,"#1b1f24",null,{lw:1.4,head:8,tick:"ptot"});
    if(note && o.sumNote!==false) P.jtext(P.X(o.ox)+Math.max(tot,0)+10, P.Y(y-0.11)+1, "← 黒の細い矢印＝全運動量（A＋B の和）", {size:9.5,col:"#5b6672"});
    return x;
  };
  const W0="（"+((o.words&&o.words[0])||"衝突前")+"）", W1="（"+((o.words&&o.words[1])||"衝突後")+"）";   // ⑥-1 は「分離前／分離後」など（第 34 回）
  chain(o.y1,o.pA0,o.pB0,W0,true,false,true);
  if(o.show2){
    const xe=chain(o.y2,o.pA,o.pB,W1,o.lab2,true,false);
    if(o.after){ c.save(); c.strokeStyle="#9aa4ae"; c.setLineDash([3,3]); c.lineWidth=1;
      c.beginPath(); c.moveTo(P.X(xe),P.Y(o.y1)+6); c.lineTo(P.X(xe),P.Y(o.y2)-4); c.stroke(); c.restore(); }
  }
}
/* ---- 1 物体の「運動量変化 ＝ 力積」の 3 段図（上＝前、中＝力積、下＝後）。1 次元 ----
   o = {ox, y, p0, J, p1, col, jcol, name, psc, phase:'before'|'contact'|'after', Jn（今までの力積）} */
function drawImpulseRows(P,o){
  const c=P.c, psc=o.psc||PSC, dy=0.40, y1=o.y, y2=o.y-dy, y3=o.y-2*dy, nm=o.name, LO={size:11,bold:true};
  c.save(); c.fillStyle="#1b1f24"; c.beginPath(); c.arc(P.X(o.ox),P.Y(y1),2.4,0,7); c.fill(); c.restore();
  const L0=o.lab0||("m_"+nm+"@v_"+nm);
  const W0="（"+((o.words&&o.words[0])||"衝突前")+"）", W1="（"+((o.words&&o.words[1])||"衝突後")+"）";
  P.jtextW(o.ox,y1+0.22,W0+L0+(Math.abs(o.p0)<1e-6?" = 0":""),Object.assign({col:o.col},LO));
  if(Math.abs(o.p0)*psc>1) P.vec(o.ox,y1,o.p0*psc,0,o.col,null,{lw:2.4,head:10,noTick:true});
  const Jn=o.Jn;
  if(Math.abs(Jn)*psc>1){
    P.vec(o.ox+o.p0*psc/P.s,y2,Jn*psc,0,o.jcol,(Math.abs(Jn)>=Math.abs(o.J)-1e-9?(o.jlab||"@F_"+nm+"$Δt$"):null),{off:0,lx:-Jn*psc/2,ly:-13,size:12,lw:2.4,head:10,noTick:true});
    c.save(); c.strokeStyle="#9aa4ae"; c.setLineDash([3,3]); c.lineWidth=1;
    c.beginPath(); c.moveTo(P.X(o.ox)+o.p0*psc,P.Y(y1)+5); c.lineTo(P.X(o.ox)+o.p0*psc,P.Y(y2)-4); c.stroke(); c.restore();
  }
  if(o.phase!=="before"){
    c.save(); c.fillStyle="#1b1f24"; c.beginPath(); c.arc(P.X(o.ox),P.Y(y3),2.4,0,7); c.fill(); c.restore();
    if(Math.abs(o.p1)*psc>1) P.vec(o.ox,y3,o.p1*psc,0,o.col,null,{lw:2.4,head:10,noTick:true});
    if(o.phase==="after"){
      P.jtextW(o.ox,y3-0.22,W1+(o.lab1||(L0+"'"))+(Math.abs(o.p1)<1e-6?" = 0":""),Object.assign({col:o.col},LO));
      c.save(); c.strokeStyle="#9aa4ae"; c.setLineDash([3,3]); c.lineWidth=1;
      c.beginPath(); c.moveTo(P.X(o.ox)+o.p1*psc,P.Y(y2)+5); c.lineTo(P.X(o.ox)+o.p1*psc,P.Y(y3)-4); c.stroke(); c.restore();
    }
  }
}

/* ---- 3-3：衝突前後の速度と「B に対する A の相対速度」を比べる図（パネルと同じ場所）。衝突前の行は最初から、衝突後の行・相対速度・式は終わってから ----
   o = {x0,x1,yTop, vA,vB,vA1,vB1, rA,rB, e, vsc, done} */
function drawRelFig(P,o){
  const c=P.c, x0=o.x0, x1=o.x1, yT=o.yTop, W=x1-x0, vsc=o.vsc*0.8, xm=x0+4.35;
  const mlab=(x,y,math,jp,col,size)=>{ const w=P.mtextW(x,y,math,{size:size||12,col}); if(jp) P.jtext(P.X(x)+w+2,P.Y(y),jp,{size:(size||12)-1,col,bold:true}); };
  const box=(x,y,w,h,fill)=>{ c.save(); c.fillStyle=fill; c.beginPath(); c.roundRect? c.roundRect(P.X(x),P.Y(y+h),P.L(w),P.L(h),10) : c.rect(P.X(x),P.Y(y+h),P.L(w),P.L(h)); c.fill(); c.restore(); };
  box(x0,yT-PANEL_H,xm-x0-0.06,PANEL_H,"#f4f6f9"); box(xm+0.06,yT-PANEL_H,x1-xm-0.06,PANEL_H,"#fdf8ee");
  P.jtextW(xm+0.06+(x1-xm-0.06)/2, yT-0.16, "B に対する A の相対速度", {size:10.5,col:"#5b6672",bold:true,align:"center"});
  const sk=P._skipTick; P._skipTick=true;
  const row=(yg,ttl,uA,uB,labA,labB,show)=>{                 // 左：小球 2 つと速度（地面つき）
    P.jtextW(x0+0.08, yg+0.95, ttl, {size:10.5,col:"#31465e",bold:true});
    if(!show) return;
    c.save(); c.strokeStyle="#8b96a2"; c.lineWidth=1.2; c.beginPath(); c.moveTo(P.X(x0+0.08),P.Y(yg)); c.lineTo(P.X(xm-0.14),P.Y(yg)); c.stroke(); c.restore();
    const r=0.24, xa=x0+0.70, xb=x0+2.75;
    [[xa,uA,COL.A,"A",labA],[xb,uB,COL.B,"B",labB]].forEach(([x,u,col,nm,lab])=>{
      P.ball(x,yg+r,r,"#fff",col,1.8); P.mtextW(x,yg+r,nm,{size:11,align:"center",col});
      const L=u*vsc;
      if(Math.abs(L)>2) P.vec(x+(u>=0?r:-r),yg+r,L,0,col,lab,{off:0,lx:-L/2,ly:-13,lw:2.2,head:9,dbl:true,noTick:true,size:12});
      else mlab(x-0.20,yg+r+0.42,lab+" = 0",null,col,12); });
  };
  const rel=(yc,uA,uB,labA,labB,labD,col)=>{                  // 右：同じ点から vA・vB を重ね、差を太い矢印で
    const ox=xm+0.55, L1=uA*vsc, L2=uB*vsc;
    if(Math.abs(L1)>2) P.vec(ox,yc+0.30,L1,0,COL.A,labA,{off:9,lw:2.0,head:9,dbl:true,noTick:true,lalign:(uA>=0?"left":"right"),size:11.5}); else mlab(ox+0.08,yc+0.30,labA+" = 0",null,COL.A,11.5);
    if(Math.abs(L2)>2) P.vec(ox,yc+0.02,L2,0,COL.B,labB,{off:9,lw:2.0,head:9,dbl:true,noTick:true,lalign:(uB>=0?"left":"right"),size:11.5}); else mlab(ox+0.08,yc+0.02,labB+" = 0",null,COL.B,11.5);
    c.save(); c.strokeStyle="#9aa4b0"; c.setLineDash([3,3]); c.lineWidth=1;
    [L1,L2].forEach(L=>{ c.beginPath(); c.moveTo(P.X(ox)+L,P.Y(yc+0.42)); c.lineTo(P.X(ox)+L,P.Y(yc-0.46)); c.stroke(); }); c.restore();
    const D=L1-L2; if(Math.abs(D)>2) P.vec(ox+L2/P.s,yc-0.30,D,0,col,null,{lw:6,head:12,noTick:true});
    mlab(ox+Math.max(L1,L2,0)/P.s+0.14, yc-0.30, labD[0], labD[1], col, 12);
  };
  row(yT-1.30,"衝突前", o.vA,o.vB,"v_A","v_B",true);
  row(yT-2.55,"衝突後", o.vA1,o.vB1,"v_A'","v_B'",o.done);
  const sg=(x)=>(x>1e-9?"（正）":(x<-1e-9?"（負）":"（0）")), pr=(x)=>{ const f=fmt(x,2).replace("-","−"); return x<0? "("+f+")" : f; };
  rel(yT-0.95, o.vA,o.vB,"v_A","v_B",["v_A − v_B",sg(o.vA-o.vB)],"#c2700f");
  if(o.done){ rel(yT-2.20, o.vA1,o.vB1,"v_A'","v_B'",["v_A' − v_B'",sg(o.vA1-o.vB1)],"#1663b5");
    P.mline(P.X(x0+W/2), P.Y(yT-3.00), ["e = −", {num:"v_A' − v_B'",den:"v_A − v_B"}, " = −", {num:fmt(o.vA1,2).replace("-","−")+" − "+pr(o.vB1),den:fmt(o.vA,1).replace("-","−")+" − "+pr(o.vB)}, " = "+fmt(o.e,2)], {size:16,align:"center",col:"#1b1f24"}); }
  P._skipTick=sk;
}

/* ---- 2 物体の「運動量パネル」：見出し＋｜全体（A＋B）｜の下に｜A｜B｜（薄い色の領域で分ける） ----
   o = {x0,x1,yTop, pA0,pB0,pA,pB, JA,JB,JAn,JBn, phase, psc, labA,labB, nameA,nameB, colA,colB, jcolA,jcolB, started, after} */
const PANEL_H = 3.63;                                   // パネルの高さ [world]（見出し 0.28＋全体 1.47＋すき間 0.06＋A/B 1.82。題名の行のぶんだけ矢印を下げる）
function drawMomPanel(P,o){
  const c=P.c, x0=o.x0, x1=o.x1, yT=o.yTop, W=x1-x0, gap=0.06;
  const hHead=0.28, hAll=1.47, hAB=1.82, colA=o.colA||COL.A, colB=o.colB||COL.B, nA=o.nameA||"A", nB=o.nameB||"B";
  const yA0=yT-hHead, yA1=yA0-hAll, yB0=yA1-gap, yB1=yB0-hAB, xm=x0+W/2;
  const box=(x,y,w,h,fill)=>{ c.save(); c.fillStyle=fill;               // 枠線なし・角丸の面（お試しデザイン）
    c.beginPath(); c.roundRect? c.roundRect(P.X(x),P.Y(y+h),P.L(w),P.L(h),10) : c.rect(P.X(x),P.Y(y+h),P.L(w),P.L(h)); c.fill(); c.restore(); };
  /* 見出し（色の説明） */
  P.jtextW(x0+0.05, yT-0.13, "赤矢印：A、青矢印：B、黒矢印：A と B の運動量の和", {size:10.5,col:"#5b6672",bold:true});
  /* 領域 */
  box(x0,yA1,W,hAll,"#f4f6f9"); box(x0,yB1,W/2-gap/2,hAB,"#fdf3f2"); box(xm+gap/2,yB1,W/2-gap/2,hAB,"#eef4fb");
  /* 領域の題名は右上（せまいパネルでは省く：見出しの色の説明だけで分かる） */
  if(P.L(W)>=380){
    P.jtextW(x1-0.08, yA0-0.13, "全体（"+nA+"＋"+nB+"）の運動量", {size:10,col:"#5b6672",bold:true,align:"right"});
    P.jtextW(xm-gap/2-0.08, yB0-0.13, nA+" の運動量変化 ＝ 力積", {size:10,col:colA,bold:true,align:"right"});
    P.jtextW(x1-0.08, yB0-0.13, nB+" の運動量変化 ＝ 力積", {size:10,col:colB,bold:true,align:"right"});
  }
  /* 全体：運動量の和の 2 段（領域の中でセンタリング。位置は「前」と最終の「後」の矢印の広がりから決めるので途中で動かない） */
  const pAf=(o.pAf!==undefined? o.pAf : o.pA), pBf=(o.pBf!==undefined? o.pBf : o.pB), psc=o.psc||PSC, LABW=118;
  const extent=(rows)=>{ let mn=0, mx=0; rows.forEach(([a,b])=>{ [0,b*psc,(a+b)*psc].forEach(q=>{ mn=Math.min(mn,q); mx=Math.max(mx,q); }); }); return [mn,Math.max(mx,mn+LABW)]; };
  const cen=(xa,xb,rows)=>{ const [mn,mx]=extent(rows); return xa+((xb-xa)*P.s-(mx-mn))/2/P.s-mn/P.s; };
  drawMomChain(P,{ox:cen(x0,x1,[[o.pA0,o.pB0],[pAf,pBf]]), y1:yA0-0.57, y2:yA0-1.12, pA0:o.pA0, pB0:o.pB0, pA:o.pA, pB:o.pB, show2:(o.phase!=="before"), lab2:(o.phase==="after"), after:(o.phase==="after"), psc:o.psc, labA:o.labA, labB:o.labB, labA1:o.labA1, labB1:o.labB1, words:o.words, colA, colB, sumNote:false});
  if(o.started&&o.phase==="after") P.jtextW(x1-0.08, yA1+0.12, "運動量の和は変わらない", {size:10.5,col:"#c2700f",bold:true,align:"right"});
  /* A・B：運動量変化＝力積の 3 段 */
  const jl=(nm)=>(/^[A-Za-z]$/.test(nm)? "@F_"+nm+"Δt" : "@FΔt");
  const ext1=(p0,J,p1)=>{ let mn=0,mx=0; [0,p0*psc,(p0+J)*psc,p1*psc].forEach(q=>{ mn=Math.min(mn,q); mx=Math.max(mx,q); }); return [mn,Math.max(mx,mn+LABW)]; };
  const cen1=(xa,xb,p0,J,p1)=>{ const [mn,mx]=ext1(p0,J,p1); return xa+((xb-xa)*P.s-(mx-mn))/2/P.s-mn/P.s; };
  drawImpulseRows(P,{ox:cen1(x0,xm-gap/2,o.pA0,o.JA,pAf), y:yB0-0.50, p0:o.pA0, J:o.JA, Jn:o.JAn, p1:o.pA, col:colA, jcol:(o.jcolA||COL.J), name:nA, jlab:jl(nA), lab0:o.labA, lab1:o.labA1, words:o.words, psc:o.psc, phase:o.phase});
  drawImpulseRows(P,{ox:cen1(xm+gap/2,x1,o.pB0,o.JB,pBf), y:yB0-0.50, p0:o.pB0, J:o.JB, Jn:o.JBn, p1:o.pB, col:colB, jcol:(o.jcolB||COL.Jb), name:nB, jlab:jl(nB), lab0:o.labB, lab1:o.labB1, words:o.words, psc:o.psc, phase:o.phase});
  if(o.started&&o.phase==="after") P.jtextW(x1-0.08, yB1-0.14, nA+" と "+nB+" が受けた力積は、大きさが同じで逆向き", {size:10.5,col:"#c2700f",bold:true,align:"right"});
}

/* cfg = {id, mA, mB, vA, vB, e, lab:{A,B}, eqs:'2'|'4', figAB, foldImp, numNote, assumeExtra, vNote, note, bub, after} */
function twoBody1D(cfg, v){
  const mA=cfg.mA, mB=cfg.mB, vA=cfg.vA, vB=cfg.vB, e=(v&&v.e!==undefined? v.e : cfg.e), DT=DT_C;
  const rA=0.30*Math.sqrt(mA), rB=0.30*Math.sqrt(mB);                     // 大きさは面積が質量に比例
  const vA1=(mA*vA+mB*vB-e*mB*(vA-vB))/(mA+mB), vB1=(mA*vA+mB*vB+e*mA*(vA-vB))/(mA+mB);
  const JA=mA*(vA1-vA), JB=mB*(vB1-vB);                                  // A が受けた力積（負）・B が受けた力積（正）
  const psc=pScale(Math.max(Math.abs(mA*vA)+Math.abs(mB*vB), Math.abs(mA*vA1)+Math.abs(mB*vB1))), vsc=vScale(Math.max(Math.abs(vA),Math.abs(vB),Math.abs(vA1),Math.abs(vB1)));
  const RMAX=Math.max(rA,rB);
  const tC=Math.min(0.70, 2.2/Math.max(vA-vB,0.5));
  const xA0=0.55, xB0=xA0+rA+rB+(vA-vB)*tC, xAc=xA0+vA*tC, xBc=xB0+vB*tC;
  /* 終わりの時刻：B の矢印（速度・運動量のうち長い方の半分＋ラベル）が右端からはみ出さない所まで */
  const halfArrow=Math.max(vB1*vsc, mB*vB1*psc)/2/62+0.45;
  let tail=Math.max(0.45, Math.min(1.35, (7.90-halfArrow-xBc-rB)/Math.max(vB1,0.8)));
  if(vA1<-0.05){ const halfA=Math.max(Math.abs(vA1)*vsc, Math.abs(mA*vA1)*psc)/2/62+0.45; tail=Math.max(0.3, Math.min(tail, (xAc-rA-halfA+0.10)/(-vA1))); }   // A が左端から出ない所まで
  /* 衝突後は短め（60%）。cfg.extraEnd を足すと、はみ出さない範囲でもう少し長く見せる（第 23 回） */
  const tEnd=tC+DT+Math.min(tail, 0.6*tail+(cfg.extraEnd||0));
  const K0=0.5*mA*vA*vA+0.5*mB*vB*vB, K1=0.5*mA*vA1*vA1+0.5*mB*vB1*vB1, dK=K0-K1;
  const st=(t)=>{
    let xA,xB,uA,uB,F=0,tau=-1,contact=false;
    if(t<tC){ xA=xA0+vA*t; xB=xB0+vB*t; uA=vA; uB=vB; }
    else if(t<tC+DT){ tau=t-tC; xA=xAc; xB=xBc; uA=vA+bumpJ(JA,DT,tau)/mA; uB=vB+bumpJ(JB,DT,tau)/mB; F=bumpF(JB,DT,tau); contact=true; }
    else { const d=t-tC-DT; xA=xAc+vA1*d; xB=xBc+vB1*d; uA=vA1; uB=vB1; }
    const KA=0.5*mA*uA*uA, KB=0.5*mB*uB*uB;
    const D=contact? Math.max(0, (K0+(K1-K0)*bumpJ(1,DT,tau))-(KA+KB)) : 0;     // 接触中の変形のエネルギー
    return {xA,xB,vA:uA,vB:uB,F,tau,contact,after:t>=tC+DT,pA:mA*uA,pB:mB*uB,KA,KB,D,
            JAn:(tau>=0? bumpJ(JA,DT,tau) : (t>=tC+DT? JA : 0)), JBn:(tau>=0? bumpJ(JB,DT,tau) : (t>=tC+DT? JB : 0))};
  };
  const lA=cfg.lab.A, lB=cfg.lab.B, etex=fmt(e,2);
  const f1=(x)=>fmt(x,2);
  const figAB=true, yTop=(cfg.yTop!==undefined? cfg.yTop : -0.62);   // 運動量パネルはアニメの下（地面の下）
  const YB=2*Math.max(rA,rB)+1.25;                         // 吹き出しの高さ（速度・運動量の矢印より上）
  const VW={on:false};                                     // 「B から見た立場」かどうか（draw が毎回書きこむ）
  /* 物体ごとの吹き出し：速さだけ。A は赤、B は青 */
  const bubsAB=(s)=>{ const uA=s.vA-(VW.on? s.vB : 0), uB=(VW.on? 0 : s.vB);
    return [{x:s.xA, y:YB, text:spdText(uA), col:COL.A},
            {x:s.xB, y:YB, text:spdText(uB), col:COL.B}]; };
  /* アニメが終わったあとにアニメの中央に出す「○○」つきの一言（タブ 4 だけ）。○○ はクリックで出る */
  let finale=null;
  if(cfg.quiz && !cfg.noFinale){                                           // 4-4 はアニメ中央への表示をしない（緑の吹き出しで足りる：第 20 回）
    const r13=(Math.abs(mB-3*mA)<1e-9? [mA,mB,vA,vB] : (Math.abs(mA-3*mB)<1e-9? [mB,mA,vB,vA] : null));   // 質量 1:3（どちら向きでも）
    if(e===1 && Math.abs(mA-mB)<1e-9) finale={text:"質量が同じで e=1 なら ", hidden:"速度が交換する"};
    else if(e===1 && r13 && Math.abs(r13[2]+r13[3])<1e-9 && Math.abs(r13[2])>1e-9) finale={text:"質量 1:3 が同じ速さで正面衝突、e=1 なら ", hidden:"重い 3m が静止し、軽い m は 2v ではね返る"};
    else if(e===1 && r13 && Math.abs(r13[3])<1e-9) finale={text:"止まっている 3m に m がぶつかる、e=1 なら ", hidden:"2 つは同じ速さ v/2 で逆向きに進む"};
    else if(e===0) finale={text:"e=0 なら ", hidden:"衝突後は一体となって動く（相対速度が 0）"};
    if(finale) finale.y=3.25;                                              // 吹き出しより上（小球の上あたり）
  }
  return {
    id:cfg.id, memoLink:()=>memoLinkOf(mA,mB,e,vA,vB), snapsLeft:true,
    snaps:(cfg.noSnaps? null : (()=>{ const c=(tt)=>{ const q=st(tt); return (q.xA+q.xB)/2; };
      const t1s=Math.max(0.02,tC*0.5), t2s=tC+DT/2, t3s=tEnd;
      return [{label:"衝突前",t:t1s,dx:c(t1s)},{label:"途中（接触中）",t:t2s,dx:c(t2s),onlyInner:true},{label:"後",t:t3s,dx:c(t3s)}]; })()),
    snapWorld:{x0:-2.55,x1:2.55,y0:-0.30,y1:3.95}, snapH:185,
    world:{x0:-0.10,x1:7.90,y0:yTop-PANEL_H-0.34,y1:((cfg.quiz||cfg.relFig)? 3.62 : 2.95)}, minPxPerM:62, maxH:((cfg.quiz||cfg.relFig)? 440 : 400), tEnd, finale,
    speed:(cfg.speed||0.45),                 // 場面によって再生の速さを変えられる（第 21 回）
    slowmo:{label:"衝突の瞬間", t0:Math.max(0,tC-0.05), t1:tC+DT+0.10, k:0.10},
    ripples:[{t:tC, at:()=>[xAc+rA, Math.min(rA,rB)]}],      // 2 球がふれる点（接点の高さは小さい方の球の中心）から輪が広がる（第 39 回）
    assume:'右向きを正の向きとする。接触時間 $\\Delta t=0.20$ s。'+(cfg.assumeExtra||'')+'接触中の力は山の形で変わり、2 球が変形して運動エネルギーの一部が「変形のエネルギー」になる（K–t 図のオレンジ）。',
    st,
    draw(P,s,t,o){
      const c=P.c;
      /* ---- 「B から見た立場」：B が止まって見えるように平行移動し、速度は B に対する相対速度にする ---- */
      /* 重心は等速で動く（接触中に 2 球の位置を止めている分を混ぜない：第 21 回） */
      const xG0=(mA*xA0+mB*xB0)/(mA+mB), vGn=(mA*vA+mB*vB)/(mA+mB), xGn=xG0+vGn*t;
      const cmOn=!!(o.cm && cfg.cmFrame);                                // 重心系の観測者から見た運動
      const vw=!!(o.view && cfg.viewB), DX=(vw? s.xB-xB0 : (cmOn? xGn-xG0 : 0)), vRef=(vw? s.vB : (cmOn? vGn : 0)); this._dx=DX; VW.on=vw;
      P.ground(0,-0.10,7.90,null,(DX? -DX*P.s : 0));                     // 観測者が動くとき（B の立場・重心系）は地面の斜線も流れる（第 29 回）
      if(vw){                                                            // 地面が動いて見える（斜線が流れる。目印の縦線は書かない：第 20 回）
        P.jtextW(0.05,-0.42,"■ B とともに動く観測者から見た運動（B は止まって見え、A の速度は B に対する相対速度）",{size:10.5,col:"#c2700f",bold:true});
      }
      /* ---- 運動量パネル（全体の和／A の変化＝力積／B の変化＝力積）。3-3 は代わりに「衝突前後の速度と相対速度」の図 ---- */
      if(o.snap||o.figure){ /* 3 コマ図ではパネルを描かない */ }
      else if(cfg.relFig) drawRelFig(P,{x0:0.20, x1:7.80, yTop:yTop, vA, vB, vA1, vB1, rA, rB, e, vsc, done:(o.started && s.after)});
      else drawMomPanel(P,{x0:0.20, x1:7.80, yTop:yTop, pA0:mA*vA, pB0:mB*vB, pA:s.pA, pB:s.pB, pAf:mA*vA1, pBf:mB*vB1, JA, JB, JAn:s.JAn, JBn:s.JBn,
        phase:(s.after?"after":(s.contact?"contact":"before")), psc, started:o.started});
      /* ---- 2 球・速度（二重線）・運動量（A は赤、B は青） ---- */
      [["A",s.xA-DX,s.vA-vRef,rA,COL.A,lA,s.pA,COL_PA,"m_A@v_A"],["B",s.xB-DX,s.vB-vRef,rB,COL.B,lB,s.pB,COL_PB,"m_B@v_B"]].forEach(([nm,x,u,r,col,lab,p,pc,plab])=>{
        P.ball(x,r,r,"#fff",COL.ink,2.2);
        if(o.labels) P.mtextW(x,r,lab,{size:14,align:"center",col:COL.ink});
        P.mtextW(x,2*r+0.20,nm,{size:12,align:"center",col:col});
        if(vw && nm==="B"){ P.observer(x,2*r+0.34,false,"#e07b18"); P.jtextW(x+0.28,2*r+0.62,"観測者（B に乗っている）",{size:10.5,col:"#e07b18",bold:true}); }
        if(vw && nm==="B") return;                                        // B から見れば B は止まっている
        if(vw) p=0;                                                        // B から見た立場では運動量の矢印は出さない
        /* A（左の物体）の名前は矢印の根もと側に、B は矢印の先に置く（接触中に重ならないように） */
        const vlab=(vw? (s.after?"v_A'−v_B'":"v_A−v_B") : (s.after?"@v_"+nm+"'":"@v_"+nm)), Lv=u*vsc, L=p*psc;
        /* A のラベルは「B から遠い側」に置く（左へ向く矢印なら先＝左がわ）。B は矢印の先に置く */
        /* 3 コマ図では、ラベルは矢印の真上（コマの端で切れないように） */
        const optA=(len,ex)=>(o.snap? Object.assign({off:0, lx:(nm==="A"? -len*0.80 : -len*0.20)*P.k, ly:-13, lalign:"center"}, ex||{})   // ★lx は P.k で縮まないので自分でかける
          : (nm!=="A"? labTip(len,ex)
            : (len<0? labTip(len,ex) : Object.assign(labTail(len,ex), {lxmin:3}))));   // A はいつも左。図の左端で切れそうなら右へずらす
        if(o.onlyInner) return;                                            // 3 コマ図の「途中」は速度も運動量も描かない（変化の途中なので）
        const gp=(o.snap? 0.30 : 0);                                       // 3 コマ図では、小球からも矢印どうしも小球半分ぶん離す
        const yV=2*RMAX+0.46+gp, yP=2*RMAX+0.86+2*gp;                      // A も B も同じ高さ（大きさのちがう球でも矢印が入り組まない）
        const z0=(nm==="A"? -0.30 : 0.30), za=(nm==="A"? "right" : "left");   // 速度・運動量が 0 のときの「= 0」の置き場所
        if(Math.abs(Lv)>3) P.vec(x-ctrOff(P,Lv),yV,Lv,0,col,vlab,optA(Lv,{lw:2.2,tick:"vel"}));
        else if(o.started && !P.hideVel) P.mtextW(x+(o.snap?0:z0),yV+0.10,vlab.replace(/@/g,"")+" = 0",{size:12,col,align:(o.snap?"center":za)});   // 「速度を表示」OFF なら「$v_A$ = 0」も出さない
        if(Math.abs(L)>3) P.vec(x-ctrOff(P,L),yP,L,0,pc,(s.after?plab+"'":plab),optA(L,{lw:2.6,head:11,noTick:true}));
        else if(o.started) P.mtextW(x+(o.snap?0:z0),yP+0.10,(s.after?plab+"'":plab).replace(/@/g,"")+" = 0",{size:12,col:pc,align:(o.snap?"center":za)});
        if(o.allForces){ mgArrow(P,x+4/P.s,r,(nm==="A"?mA:mB),20/(mA*G),(nm==="A"?"m_Ag":"m_Bg")); NArrow(P,x,0,(nm==="A"?mA:mB)*G,20/(mA*G),"N",-8); }
      });
      /* ---- 接触中の内力（作用・反作用：同じ接点から 4px ずらす。A は左・B は右） ---- */
      if(s.contact && s.F>0 && o.inner!==false){
        const xc=s.xA-DX+rA, yc=(rA<rB? rA : rB), L=s.F*FSC1*0.8, d=2/P.s;   // 接点の高さは小さい方の球の中心
        P.vec(xc,yc+d,-L,0,COL.iA,"F",{off:11,lw:3.0,head:10});
        P.vec(xc,yc-d, L,0,COL.iB,"F",{off:11,lw:3.0,head:10});
        c.save(); c.beginPath(); c.arc(P.X(xc),P.Y(yc),4.2,0,7); c.fillStyle=COL.inner; c.fill(); c.restore();
      }
    },
    readout(s,t){ return [
      {k:MV("v","A"),v:f1(s.vA),u:"m/s"},{k:MV("v","B"),v:f1(s.vB),u:"m/s"},
      {k:"運動量の和",v:f1(s.pA+s.pB),u:"kg·m/s",wide:1},{k:"運動エネルギーの和",v:f1(s.KA+s.KB),u:"J",wide:1},{k:"力 "+MV("F"),v:fmt(s.F,1),u:"N"}];},
    graphs(){
      const Fb=JB/DT, pk=(mA*Math.abs(JA)/mA/DT)*(Math.PI/2);
      const g=[
        {title:"F–t 図（A・B が受けた力）", unit:"N", dec:0, sym:true,
         series:[{label:"A が受けた力", col:COL.iA, fn:(t)=>-bumpF(JB,DT,t-tC), fill:true, fillCol:"rgba(224,17,95,.13)"},
                 {label:"B が受けた力", col:COL.iB, fn:(t)=>bumpF(JB,DT,t-tC), fill:true, fillCol:"rgba(142,47,208,.13)"}],
         annot:(c,mp,t,started)=>{ gDt(c,mp,tC,tC+DT,"$Δt$",0.16); if(started) gNote(c,mp,["上下対称","（作用・反作用）"],COL.J,"tr"); }},
        {title:"#F–t 図（平均の力）", unit:"N", dec:0, sym:true,
         series:[{label:"A が受けた平均の力", col:COL.iA, fn:(t)=>((t>=tC&&t<=tC+DT)?-Fb:0), fill:true, avg:true, dash:[5,4], fillCol:"rgba(224,17,95,.13)"},
                 {label:"B が受けた平均の力", col:COL.iB, fn:(t)=>((t>=tC&&t<=tC+DT)?Fb:0), fill:true, avg:true, dash:[5,4], fillCol:"rgba(142,47,208,.13)"}],
         annot:(c,mp,t,started)=>{ gDt(c,mp,tC,tC+DT,"$Δt$",0.16); if(started) gNote(c,mp,["面積＝長方形","A "+f1(JA)+"・B +"+f1(JB),"和は 0"],COL.J,"tr"); }},
        {title:"v–t 図（A と B の速度）", unit:"m/s", ymin:Math.min(0,vA1*1.05), ymax:Math.max(vA,vB1)*1.05,
         series:[{label:"A の速度 $v_A$", col:COL.A, fn:(t)=>st(t).vA},{label:"B の速度 $v_B$", col:COL.B, fn:(t)=>st(t).vB}],
         annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,cfg.vNote(vA1,vB1),COL.v,cfg.vWhere||"br"); },
         alt:{title:"p–t 図（運動量：A・B・和）", unit:"kg·m/s", ymin:Math.min(0,mA*vA1*1.05),
           series:[{label:"A の運動量 $p_A$", col:COL_PA, fn:(t)=>st(t).pA},{label:"B の運動量 $p_B$", col:COL_PB, fn:(t)=>st(t).pB},
                   {label:"和 $p_A$ + $p_B$", col:COL.tot, thick:true, fn:(t)=>{ const s=st(t); return s.pA+s.pB; }}],
           annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,["A が減った分だけ B が増える","和（太い黒線）は一定"],"#1b1f24","br"); }}},
        {title:"K–t 図（運動エネルギー：A・B・和）", kind:"K", unit:"J", ymin:0, ymax:K0*1.28,
         series:[{label:"A の $K$", col:COL.A, fn:(t)=>st(t).KA},{label:"B の $K$", col:COL.B, fn:(t)=>st(t).KB},
                 {label:"変形のエネルギー", col:COL.U, fn:(t)=>st(t).D},
                 {label:"和", col:COL.tot, thick:true, fn:(t)=>{ const s=st(t); return s.KA+s.KB+s.D; }},
                 {label:"はじめの値", col:COL.lost, dash:[5,4], fn:(t)=>K0}],
         annot:(c,mp,t,started)=>{ if(started) gNote(c,mp,(dK>1e-6? ["失われた $K$ = "+f1(dK)+" J（$e$ = "+etex+"）"] : ["和は変わらない（$e$ = 1）"]),COL.T,"tr"); }}
      ];
      return g;
    },
    eqs(s,t){
      const cA=TC(COL_PA,'m_Av_A'), cB=TC(COL_PB,'m_Bv_B'), cA1=TC(COL_PA,"m_Av_A'"), cB1=TC(COL_PB,"m_Bv_B'");
      const nA=f1(mA)+'\\times'+f1(vA), nB=f1(mB)+'\\times'+f1(vB), nA1=f1(mA)+'\\times'+f1(vA1), nB1=f1(mB)+'\\times'+f1(vB1);
      const list=[{title:"運動量保存の法則（衝突前の和 ＝ 衝突後の和）", badge:"ok",
        lines:[cA+'+'+cB+'='+cA1+'+'+cB1+(s.after? '\\qquad '+TC(COL_PA,nA)+'+'+TC(COL_PB,nB)+'='+TC(COL_PA,nA1)+'+'+TC(COL_PB,nB1)+'\\;('+f1(mA*vA+mB*vB)+')':'')]}];
      if(cfg.eqs==="4" && s.after){
        list.push({title:"A の運動量変化と力積の関係", fold:!!cfg.foldImp, lines:[cA1+'-'+cA+'='+TC(COL.J,'F_A\\Delta t')+'\\qquad '+TC(COL_PA,nA1)+'-'+TC(COL_PA,nA)+'='+TC(COL.J,f1(JA))+'\\ \\text{N·s（左向き）}']});
        list.push({title:"B の運動量変化と力積の関係", fold:!!cfg.foldImp, lines:[cB1+'-'+cB+'='+TC(COL.Jb,'F_B\\Delta t')+'\\qquad '+TC(COL_PB,nB1)+'-'+TC(COL_PB,nB)+'='+TC(COL.Jb,'+'+f1(JB))+'\\ \\text{N·s（右向き）}'],
          note:"作用・反作用なので $F_A\\Delta t=-F_B\\Delta t$。②と③をたすと右辺が打ち消し合って ① になる。"});
      }
      if(!cfg.noE) list.push({title:"反発係数の式"+(e===1?"（弾性衝突 $e=1$）":""),
        lines:['e=-\\frac{v_A\'-v_B\'}{v_A-v_B}'+(s.after? '\\qquad '+etex+'=-\\frac{'+f1(vA1)+'-'+f1(vB1)+'}{'+f1(vA)+'-'+f1(vB)+'}':'')],
        note:(s.after? (e===1? "$e=1$：衝突後の相対的速さ ＝ 衝突前の相対的速さ。運動エネルギーの和も変わらない。" : (e===0? "$e=0$：衝突後の相対的速さが 0 ＝ くっついて同じ速度になる（完全非弾性衝突）。" : "$0\\lt e\\lt 1$：衝突後の相対的速さは衝突前の相対的速さの $e$ 倍。運動エネルギーの和は減る。")) : "")});
      if(cfg.relFig && list.length>1){ const last=list.pop(); list.unshift(last); }   // 3-3 は反発係数の式を最初に
      return list;
    },
    note(s,t){ return cfg.note(vA1,vB1,dK,e,mA,mB); },
    events:[
      {t0:0.02,t1:tC,col:COL.v,bub:null,bubs:bubsAB,
       text:"衝突の前、A は速さ $v_A="+f1(vA)+"$ m/s（質量 $m_A="+f1(mA)+"$ kg）、B は"+(Math.abs(vB)<1e-9? "静止している" : "速さ $v_B="+f1(vB)+"$ m/s（質量 $m_B="+f1(mB)+"$ kg）")+"。運動量の和は $"+f1(mA*vA+mB*vB)+"$ kg·m/s。"},
      {t0:tC,t1:tC+DT,col:COL.inner,bub:"ドンッ！",sound:"don",
       text:"衝突の間（$\\Delta t$）、A と B は<b>大きさが同じで向きが逆の力</b>を受ける（作用・反作用）。だから受ける力積も打ち消し合い、<b>運動量の和は変わらない</b>。",
       at:(s)=>[(s.xA+s.xB)/2, YB]},
      {t0:tC+DT,t1:tEnd,col:COL.sys,side:true,bub:cfg.bub(vA1,vB1,e,mA,mB,vA,vB),bubs:bubsAB,
       text:cfg.after(vA1,vB1,dK,e,vA,vB),
       at:(s)=>[(s.xA+s.xB)/2, YB]}
    ]
  };
}

/* ---- 質量・初速の調整（グラフの下の 2 行）。倍率で持ち、make(v) で実際の値にする ---- */
const ADJ2 = (mAdef,mBdef,vAdef,vBdef,vBopts)=>({
  masses:[{k:"kmA",name:"A",sym:"m",opts:[1,2,3],def:mAdef},{k:"kmB",name:"B",sym:"m",opts:[1,2,3],def:mBdef}],
  speeds:[{k:"kvA",name:"A",sym:"v",opts:[1,2,3],def:vAdef},{k:"kvB",name:"B",sym:"v",opts:(vBopts||[0,1,2]),def:vBdef}],
  note:(vBopts&&vBopts[0]<0? "（B は左向き（負）の速度。正面衝突）" : "（B の速さが A 以上だと追いつかないので、B は A より小さい値にそろえます）")
});
/* v（倍率）→ 実際の質量と速度。m=1.0 kg、v=2.0 m/s が基準。B が A に追いつけない組み合わせは B を A より 1 段おそくする */
function icOf(v,base){
  const bm=(base&&base.m)||1.0, bv=(base&&base.v)||2.0;
  let kvB=v.kvB; if(kvB>=0 && kvB>=v.kvA) kvB=v.kvA-1;                        // 追いつけない組（B が同じ向きに速い）だけ B を遅くする
  return {mA:bm*v.kmA, mB:bm*v.kmB, vA:bv*v.kvA, vB:bv*kvB,
    numNote:"A：$m_A="+fmt(bm*v.kmA,1)+"$ kg、$v_A="+fmt(bv*v.kvA,1)+"$ m/s ／ B：$m_B="+fmt(bm*v.kmB,1)+"$ kg、"+(kvB===0? "静止" : "$v_B="+fmt(bv*kvB,1)+"$ m/s"+(kvB<0?"（左向き）":"")),
    lab:{A:(v.kmA===1?"m":v.kmA+"m"), B:(v.kmB===1?"m":v.kmB+"m")}};
}

const NOTE3 = (vA1,vB1,dK,e,mA,mB)=>`<div class="ttl">＜考え方＞</div>
  <ol><li>衝突の間、A が受ける力と B が受ける力は<b>大きさが同じで向きが逆</b>（作用・反作用）。F–t 図の 2 つの山は<b>上下対称</b>。</li>
  <li>だから 2 物体が受ける<b>力積も大きさが同じで向きが逆</b>。A の運動量が減った分だけ B の運動量が増える。</li>
  <li>したがって<b>運動量の和は変わらない</b>（運動量保存の法則）。②＋③ ＝ ① がそのしくみ。</li>
  <li>${e===1? "弾性衝突（$e=1$）では運動エネルギーの和も変わらない。" : "$e\\lt 1$ なので運動エネルギーの和は "+fmt(dK,2)+" J だけ減る（熱や変形に変わる）。運動量の和は減らない。"}</li>
  </ol>`;
const VNOTE3 = (vA1,vB1)=>["衝突後：$v_A'$ = "+fmt(vA1,2)+"、$v_B'$ = "+fmt(vB1,2)];
/* 衝突後の一言（図の右まん中・緑）。★「質量が同じ」かつ「e=1」は 1 セットで扱う。
   条件に当てはまらないときは「交換」の話をいっさい出さない（千葉さんの指示） */
const BUB3 = (vA1,vB1,e,mA,mB,vA,vB)=>(
  (Math.abs(e-1)<1e-9 && Math.abs(mA-mB)<1e-9)? "質量が同じで $e=1$\nなので\n速度が交換する"
  : (e===0? "$e=0$ なので\n一体となって動く"
  : "$e$ = "+fmt(e,2)+"\n衝突後の相対的速さは\n衝突前の "+fmt(e,2)+" 倍"));
const AFTER3 = (vA1,vB1,dK,e,vA,vB)=>{ const bef="衝突前は $v_A="+fmt(vA,2)+"$ m/s、$v_B="+fmt(vB,2)+"$ m/s → ";
  return (e===1? "弾性衝突（$e=1$）。"+bef+"衝突後は $v_A'="+fmt(vA1,2)+"$ m/s、$v_B'="+fmt(vB1,2)+"$ m/s。運動量の和も運動エネルギーの和も変わらない。"
  : (e===0? "完全非弾性衝突（$e=0$）。"+bef+"2 物体はくっついて同じ速度 $"+fmt(vA1,2)+"$ m/s になる。運動量の和は変わらないが、運動エネルギーは "+fmt(dK,2)+" J 減った。"
  : "$e="+fmt(e,2)+"$。"+bef+"衝突後は $v_A'="+fmt(vA1,2)+"$ m/s、$v_B'="+fmt(vB1,2)+"$ m/s。運動量の和は変わらないが、運動エネルギーは "+fmt(dK,2)+" J 減った。")); };

/* ---- 2-1 運動量の保存（直線上の衝突・弾性 e=1）：A・B それぞれの「運動量変化＝力積」の図つき ---- */
DEFS.m2s1 = { id:"m2s1", num:"1", title:"直線上の衝突",
  desc:desc2({kmA:1,kmB:1,kvA:1,kvB:0},eWord(1)), descFn:(v)=>desc2(v,eWord(v.e===undefined?1:v.e)),
  vars:[{k:"e", label:"反発係数 $e$", min:0, max:1, step:0.1, def:1, unit:"", dec:1, ticks:["$e=0$","$e=0.5$","$e=1$"]}],
  adj:ADJ2(1,1,1,0),
  make(v){ const e=(v.e===undefined? 1 : v.e), ic=icOf(v);
    return twoBody1D(Object.assign({id:"m2s1", e:e, eqs:"4", vNote:VNOTE3, note:NOTE3, bub:BUB3, after:AFTER3,
      assumeExtra:"上の 3 つの図：運動量の和（黒の細い矢印＝全運動量）、A の運動量変化と力積、B の運動量変化と力積。反発係数 $e$ を変えて、衝突後の速度がどう変わるか確かめよう。"}, ic), v); } };

/* ---- 4 2 物体の衝突（いろんな e）：3 つの初期条件。e はタブの見出しの下で共有（既定 e=1） ---- */
const IC3 = [
  {s:"s1", title:"A（$m$, $v$）と B（$m$, 静止）",  def:[1,1,1,0]},
  {s:"s2", title:"A（$m$, $2v$）と B（$m$, $-v$）",                 def:[1,1,2,-1], vBopts:[-3,-2,-1,0]},
  {s:"s3", title:"A（$m$, $2v$）と B（$2m$, $v$）",           def:[1,2,2,1]},
  {s:"s4", title:"A（$3m$, $v$）と B（$m$, $-v$）",       def:[3,1,1,-1], vBopts:[-3,-2,-1,0]}
];
/* 質量 1:3・e=1 の 2 つの結果（4-4 と 2-4 で使う証明） */
const PROOF13 = `<div class="ttl">■ 質量が 1:3 で反発係数 $e=1$ のとき（証明）</div>
<p>A（質量 $m$、速度 $v_A$）と B（質量 $3m$、速度 $v_B$）の衝突後の速度を $v_A'$、$v_B'$ とする。運動量保存の式と反発係数の式を連立する：</p>
$$mv_A+3mv_B=mv_A'+3mv_B'\\qquad 1=-\\frac{v_A'-v_B'}{v_A-v_B}$$
<p>2 式から $v_A'=\\dfrac{-2v_A+6v_B}{4}=\\dfrac{-v_A+3v_B}{2}$、$v_B'=\\dfrac{2v_A+2v_B}{4}=\\dfrac{v_A+v_B}{2}$。</p>
<p><b>①「止まっている物体（$3m$）に質量が小さいもの（$m$）がぶつかる」</b>：$v_A=v$、$v_B=0$ を入れると $v_A'=-\\dfrac{v}{2}$、$v_B'=\\dfrac{v}{2}$。<b>2 つは同じ速さ $\\dfrac{v}{2}$ で逆向きに進む</b>（$m$ ははね返る）。</p>
<p><b>②「同じ速さで正面からぶつかる」</b>：$v_A=v$、$v_B=-v$ を入れると $v_A'=-2v$、$v_B'=0$。<b>質量が大きい $3m$ は静止し、$m$ は $2v$ ではね返る</b>。</p>`;
IC3.forEach((ic,i)=>{
  DEFS["m4"+ic.s] = { id:"m4"+ic.s, num:String(i+1), title:ic.title,
    desc:desc2({kmA:ic.def[0],kmB:ic.def[1],kvA:ic.def[2],kvB:ic.def[3]},eWord(1)), descFn:(v)=>desc2(v,eWord(v.e===undefined?1:v.e)),
    adj:ADJ2.apply(null,ic.def.concat([ic.vBopts])),
    make(v){ const e=(v.e===undefined? 1 : v.e), icv=icOf(v);
      return twoBody1D(Object.assign({id:"m4"+ic.s, e:e, eqs:"4", quiz:true, noFinale:(ic.s==="s4"), foldImp:true, vNote:VNOTE3, note:NOTE3, bub:BUB3, after:AFTER3,
        assumeExtra:"$e=0$ はくっつく完全非弾性衝突、$e=1$ は完全弾性衝突。$e$ を変えて見くらべよう。"}, icv), v); } };
});

/* ---- 3-3 2 物体の反発係数（直線上で衝突する 2 物体） ---- */
DEFS.m3s3 = { id:"m3s3", num:"3", title:"2物体の反発係数", viewBtn:{label:"👁 B から見た立場", on:"👁 地面から見た運動にもどす"},
  desc:"<p>なめらかな水平面上で、A（質量 $m=1.0$ kg、速さ $v=3.0$ m/s）が静止している B（質量 $3m=3.0$ kg）に<span class=\"hl\">衝突する</span>（反発係数 $e=0.7$）。</p>",
  descFn:(v)=>"<p>なめらかな水平面上で、A（質量 "+symVal(v.kmA||1,"m",1.0,"kg")+"、速さ "+symVal(v.kvA===undefined?1:v.kvA,"v",3.0,"m/s")+"）が"+((v.kvB||0)===0?"静止している ":"")+"B（質量 "+symVal(v.kmB||1,"m",1.0,"kg")+"）に<span class=\"hl\">衝突する</span>（反発係数 $e="+fmt(v.e,1)+"$）。</p>",
  vars:[{k:"e", label:"反発係数 $e$", min:0, max:1, step:0.1, def:0.7, unit:"", dec:1, ticks:["$e=0$","$e=0.5$","$e=1$"]}],
  adj:ADJ2(1,3,1,0),
  make(v){ const ic=icOf(v,{m:1.0,v:3.0});
    return twoBody1D(Object.assign({id:"m3s3", e:v.e, eqs:"4", foldImp:true, relFig:true, viewB:true, vWhere:"tr", noSnaps:true, speed:0.65,
    assumeExtra:"2 物体の反発係数は $e=-(v_A'-v_B')/(v_A-v_B)$（衝突後の相対的速さ ÷ 衝突前の相対的速さ）。$e$ を変えて確かめよう。",
    vNote:(a,b)=>["衝突後：$v_A'$ = "+fmt(a,2)+"、$v_B'$ = "+fmt(b,2),"衝突後の相対的速さ = e × 衝突前の相対的速さ"],
    note:(vA1,vB1,dK,e)=>`<div class="ttl">＜考え方＞</div>
      <ol><li>2 物体の反発係数は「衝突後の相対的速さ ÷ 衝突前の相対的速さ」：$e=-\\dfrac{v_A'-v_B'}{v_A-v_B}$。</li>
      <li>衝突後の 2 つの速度は、<b>運動量保存の式と反発係数の式を連立</b>して求める（未知数 2 つ・式 2 本）。</li>
      <li>$e$ を変えても運動量の和は変わらない。運動エネルギーの和は $e=1$ のときだけ変わらず、$e\\lt 1$ なら減る（今は ${fmt(dK,2)} J 減る）。</li></ol>`,
    bub:BUB3, after:AFTER3}, ic), v); } };

