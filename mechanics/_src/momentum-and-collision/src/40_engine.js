/* ===== 40_engine.js ===== */
/* =========================================================================
   Part 2 : シミュレーション・エンジン（操作系／描画ループ／4 枚の連動グラフ／立式）
   姉妹ページ conservation-quiz-basic.html の Sim クラスを引き継ぎ、
   スライドバー・質量ボタン・パターンボタン・4 グラフ・立式・効果音を足したもの
   ========================================================================= */

const SIMS = [];
/* ページ全体の状態（右上の緑のボタンとアドレスで決まる）：式・考え方を閉じる／K–t 図を閉じる
   （「全て p–t グラフ」は第 35 回で廃止。v–t 図と p–t 図は最初から並べて出す） */
const GLOBAL = {hideEq:true, hideK:true};
/* グラフの並びかえ（第 35 回・千葉さんの指示）
   各シムの graphs() は [F, F̄, v（alt に p）, …, K] を返す。これを
     1 段目：F–t 図（「F̄ を表示」で同じ枠が F̄–t 図に切りかわる）｜K–t 図（F̄ の図があった場所）
     2 段目〜：v–t 図｜p–t 図（alt を外して横に並べる。背景を同じ色にして「似た図」であることを見せる）
   に並べかえる。F の図がないシム（noFbar）は、v–t｜p–t の段のあとに K–t 図を置く。 */
function relayoutGraphs(raw, sc){
  raw=raw||[]; if(!raw.length) return raw;
  let F=null, i0=0;
  if(!sc.noFbar && raw.length>=2 && raw[0] && raw[1]){ F=Object.assign({}, raw[0], {fbar:raw[1]}); i0=2; }
  const rest=raw.slice(i0), K=rest.find(g=>g && g.kind==="K"), others=rest.filter(g=>g!==K);
  const out=[];
  if(F) out.push(F, K||null);
  others.forEach(g=>{
    if(g && g.alt){ const v=Object.assign({}, g); delete v.alt; v.tint=1; out.push(v, Object.assign({}, g.alt, {tint:1})); }
    else out.push(g); });
  /* alt を使わずに最初から v–t と p–t を並べているシム（⑦の振り子・⑤3 など）も同じ色にする */
  const isV=(g)=>g && /^v–t/.test(g.title), isP=(g)=>g && /^p–t/.test(g.title);
  if(out.some(isV) && out.some(isP)) out.forEach(g=>{ if(isV(g)||isP(g)) g.tint=1; });
  if(!F && K) out.push(K);
  return out;
}
/* v–t 図・p–t 図の枠の背景（同じ色） */
const G_TINT="rgba(47,111,178,.075)";
/* 目盛りの「きりのよい」幅：1・2・5 × 10^k */
function niceStep(range, n){ const raw=range/Math.max(1,n||4); const p=Math.pow(10,Math.floor(Math.log10(raw))); const r=raw/p;
  return (r<=1?1:(r<=2?2:(r<=5?5:10)))*p; }
/* 縦軸の範囲と目盛り幅：0 をふくみ、分割数が maxDiv 以下になる中で「いちばん細かい」1・2・5×10^k を選ぶ。
   （最大値が 3.0 のとき、幅 1 で 3 本しか線が出ないのを避ける＝幅 0.5 で 6 本にする） */
function niceRange(mn, mx, maxDiv){
  maxDiv=maxDiv||8;
  const span=Math.max(mx-mn,1e-9), k0=Math.floor(Math.log10(span/maxDiv))-1;
  for(let k=k0;k<k0+8;k++){ const p=Math.pow(10,k);
    for(const q of [1,2,5]){ const s=q*p;
      const a=Math.floor(mn/s+1e-9)*s, b=Math.ceil(mx/s-1e-9)*s;
      if((b-a)/s<=maxDiv+1e-9) return {mn:a, mx:(b-a<1e-9? a+s : b), step:s}; } }
  return {mn:mn, mx:mx, step:niceStep(span,4)};
}
/* タブ（モード）ごとに共有する状態：力の表示・速度の表示・記号の表示・共有の変数（モード 4 の e など） */
const MODE_STATE = {};
function modeState(id){ if(!MODE_STATE[id]) MODE_STATE[id]={showF:false, showV:true, showLab:true, hideEq:false, vars:{}}; return MODE_STATE[id]; }
const EMPTY_MSG = '<div style="width:100%;font-size:.92em">▶ スタートを押すと、ここに場面ごとの説明が出ます。</div>';
const EMPTY_EQ  = '▶ スタートを押すと、ここに立式が出ます。';
const EMPTY_NOTE= '▶ スタートを押すと、ここに＜考え方＞が出ます。';

class Sim{
  /* hostL：図と操作を入れる要素、hostR：グラフを入れる要素、def：セクションの定義 */
  constructor(hostL, hostR, def){
    this.def=def; this.hostL=hostL; this.hostR=hostR;
    this.v={};
    (def.vars||[]).forEach(vd=>{ this.v[vd.k]=vd.def; });
    (def.steppers||[]).forEach(sp=>{ this.v[sp.k]=sp.def; });
    (def.choices||[]).forEach(ch=>{ this.v[ch.k]=ch.def; });
    if(def.masses) this.v[def.masses.k]=def.masses.def;
    if(def.adj){ (def.adj.masses||[]).concat(def.adj.speeds||[]).forEach(a=>{ this.v[a.k]=(a.def===undefined?1:a.def); }); }
    (def.toggles||[]).forEach(tg=>{ this.v[tg.k]=!!tg.def; });
    if(def.patterns){ Object.assign(this.v, def.patterns[def.patDef||0].set); }
    if(def.fixed) Object.assign(this.v, def.fixed);           // 2×2 の各コマ：パターンを固定
    this.noR=!hostR;                                          // 右の列（グラフ・考え方）を持たないコマ
    this.ms=modeState(def.mode||"_"); Object.assign(this.v, this.ms.vars);
    this.sc=def.make(this.v);
    /* 再生の速さ。ふつうは 0.45 倍（衝突の一瞬を見せるため）。
       ふりこや落下のようにゆっくり見えすぎる場面は sc.speed で上げる（第 21 回） */
    this.t=0; this.playing=false; this.slow=false; this.speed=(this.sc.speed||0.45);
    this.started=false; this.gMode="v"; this.showFbar=false;   /* gMode は「v」のまま（p–t 図への切りかえは第 35 回で廃止） */ this._snd={}; this.tMax=0;
    this.build();
    this.precompute();
    this.resize();
    this.draw();
    SIMS.push(this);
  }

  /* ---------------- DOM ---------------- */
  build(){
    const sc=this.sc, def=this.def, h=this.hostL;
    h.innerHTML="";
    /* パターンのボタン（4 パターンの切りかえなど） */
    if(def.patterns){
      const pr=document.createElement("div"); pr.className="patrow"; h.appendChild(pr);
      this.patBtns=def.patterns.map((p,i)=>{
        const b=this.mkBtn("", "b", ()=>{ Object.assign(this.v,p.set); this.syncPat(); this.rebuild(true); });
        b.innerHTML=mathify(p.label); pr.appendChild(b); return b;
      });
      this.syncPat();
    }
    const ct=document.createElement("div"); ct.className="ctrls"; h.appendChild(ct);
    const r1=document.createElement("div"); r1.className="row1"; ct.appendChild(r1);
    const bt=document.createElement("div"); bt.className="btns"; r1.appendChild(bt);
    this.bPlay=this.mkBtn("▶ スタート","b play",()=>this.togglePlay()); bt.appendChild(this.bPlay); if(!document.getElementById("bPlay")) this.bPlay.id="bPlay";
    this.bSlow=this.mkBtn("🐢 スロー","b",()=>{ this.slow=!this.slow; this.bSlow.classList.toggle("on",this.slow); }); bt.appendChild(this.bSlow);
    bt.appendChild(this.mkBtn("リセット","b rst",()=>this.reset()));   // rst：押すと図が動くボタン（浮く動き。87_ui.js）
    this.bSM=this.mkBtn("","b sm",()=>this.slowmoRun()); bt.appendChild(this.bSM);
    this.syncSM();
    /* そのシムだけの表示チェック（def.checks）：スローモーションのボタンのとなりに、縦にコンパクトに並べる（第 21 回） */
    if(def.checks){
      const cb=document.createElement("div"); cb.className="simchecks";
      def.checks.forEach(ck=>{
        const lab=document.createElement("label"); lab.className="chk";
        const inp=document.createElement("input"); inp.type="checkbox"; inp.checked=!!ck.def; this.v[ck.k]=!!ck.def;
        inp.addEventListener("change",()=>{ this.v[ck.k]=inp.checked; this.draw(); });
        lab.appendChild(inp); lab.appendChild(document.createTextNode(" "+ck.label)); cb.appendChild(lab);
      });
      bt.appendChild(cb);
    }

    /* スライドバーの箱（ボタン列の右） */
    if((def.vars&&def.vars.length)||def.masses||def.choices){
      const vb=document.createElement("div"); vb.className="varbox"; r1.appendChild(vb);
      this.sliders={}; this.slVals={};
      (def.vars||[]).forEach(vd=>{
        const row=document.createElement("div"); row.className="vrow";
        const lab=document.createElement("span"); lab.className="vl"; lab.innerHTML=mathify(vd.label); row.appendChild(lab);
        const inp=document.createElement("input"); inp.type="range"; inp.min=String(vd.min); inp.max=String(vd.max); inp.step=String(vd.step); inp.value=String(this.v[vd.k]);
        inp.addEventListener("input",()=>{ this.v[vd.k]=parseFloat(inp.value); this.rebuild(); });
        row.appendChild(inp); this.sliders[vd.k]=inp;
        /* スライドバーだけでなく、−／＋ の上下ボタンでも 1 目盛りずつ変えられる（第 20 回） */
        const nudge=(d)=>{ const x=Math.min(vd.max,Math.max(vd.min,+(this.v[vd.k]+d*vd.step).toFixed(6)));
          this.v[vd.k]=x; inp.value=String(x); this.rebuild(); };
        const dn=this.mkBtn("−","tiny nudge",()=>nudge(-1));  dn.title="1 目盛り小さく";
        const up=this.mkBtn("＋","tiny nudge",()=>nudge(+1)); up.title="1 目盛り大きく";
        const val=document.createElement("span"); val.className="vv";
        row.appendChild(dn); row.appendChild(val); row.appendChild(up); this.slVals[vd.k]=val;
        vb.appendChild(row);
        if(vd.ticks){
          const tr=document.createElement("div"); tr.className="vrow ticks";
          tr.innerHTML=vd.ticks.map(tk=>'<span>'+mathify(tk)+'</span>').join(""); vb.appendChild(tr);
        }
      });
      /* 選択のボタン列（def.choices=[{k,label,opts:[…],unit}]）：スライドバーの行の下に 1 行で横にならべる */
      if(def.choices){
        const cr=document.createElement("div"); cr.className="vrow choices"; ct.appendChild(cr); this.chBtns=this.chBtns||[];
        def.choices.forEach(ch=>{
          const lab=document.createElement("span"); lab.className="vl"; lab.innerHTML=mathify(ch.label); cr.appendChild(lab);
          const grp=document.createElement("span"); grp.className="chgrp"; cr.appendChild(grp);
          ch.opts.forEach(o=>{ const b=this.mkBtn(String(o)+(ch.unit||""),"tiny ch",()=>{ this.v[ch.k]=o; if(ch.onSet) ch.onSet(this.v); this.syncChoices(); this.rebuild(); });
            b._k=ch.k; b._v=o; grp.appendChild(b); this.chBtns.push(b); });
        });
        this.syncChoices();
      }
      if(def.masses){
        const mr=document.createElement("div"); mr.className="mrow";
        const ml=document.createElement("span"); ml.className="ml"; ml.innerHTML=mathify(def.masses.label||"質量"); mr.appendChild(ml);
        this.mBtns=def.masses.opts.map(o=>{
          const b=this.mkBtn("","tiny",()=>{ this.v[def.masses.k]=o.v; this.syncMass(); this.rebuild(); });
          b.innerHTML=mathify(o.label); b._v=o.v; mr.appendChild(b); return b;
        });
        vb.appendChild(mr); this.syncMass();
      }
      this.syncVals();
    }

    /* 上下ボタンの箱（def.steppers=[{k,label,min,max,step,unit,dec}]）：時間 t の箱と同じ場所（varbox の左） */
    if(def.steppers){
      const sb=document.createElement("div"); sb.className="tbox stepbox"; this.stepEls={};
      def.steppers.forEach(sp=>{
        const row=document.createElement("span"); row.className="steprow";
        const lab=document.createElement("span"); lab.className="vl"; lab.innerHTML=mathify(sp.label); row.appendChild(lab);
        const dn=this.mkBtn("▼","tiny st",()=>{ this.v[sp.k]=Math.max(sp.min,+(this.v[sp.k]-sp.step).toFixed(6)); this.syncSteppers(); this.rebuild(); });
        const val=document.createElement("span"); val.className="vv";
        const up=this.mkBtn("▲","tiny st",()=>{ this.v[sp.k]=Math.min(sp.max,+(this.v[sp.k]+sp.step).toFixed(6)); this.syncSteppers(); this.rebuild(); });
        row.appendChild(dn); row.appendChild(val); row.appendChild(up); sb.appendChild(row); this.stepEls[sp.k]=val;
      });
      const vbox=r1.querySelector(".varbox"), grp=document.createElement("div"); grp.className="sliders";
      grp.appendChild(sb); if(vbox){ r1.insertBefore(grp,vbox); grp.appendChild(vbox); } else r1.appendChild(grp);
      this.syncSteppers();
    }
    /* 時間 t のバー：スタートボタンと同じ行、スライドバーの箱の左どなりに、別の箱（他のスライドバーと区別）で置く */
    const r2=document.createElement("div"); r2.className="row2"; ct.appendChild(r2);
    this.tsl=document.createElement("input"); this.tsl.type="range"; this.tsl.min="0"; this.tsl.max=String(sc.tEnd); this.tsl.step=String(sc.tEnd/1000); this.tsl.value="0";
    this.tsl.addEventListener("input",()=>{ this.t=parseFloat(this.tsl.value); this.started=this.t>0; this.playing=false; this.syncPlayLabel(); this.draw(); });
    { const tb=document.createElement("div"); tb.className="tbox";
      const lab=document.createElement("span"); lab.className="vl"; lab.innerHTML='時間 <i style="font-family:KaTeX_Math,serif">t</i>'; tb.appendChild(lab);
      tb.appendChild(this.tsl); this.tval=document.createElement("span"); this.tval.className="vv"; this.tval.textContent="0.00 s"; tb.appendChild(this.tval);
      const vbox=r1.querySelector(".varbox"), grp=(r1.querySelector(".sliders")||document.createElement("div")); grp.className="sliders";   // 時間 t の箱＋スライドバーの箱はいっしょに折り返す
      if(def.noTbar){ tb.style.display="none"; }                                                  // noTbar：時間のバーを置かない（3-2 のコマ・ゆりかご）
      if(grp.firstChild) grp.insertBefore(tb,grp.firstChild); else grp.appendChild(tb);
      if(vbox && !grp.contains(vbox)){ r1.insertBefore(grp,vbox); grp.appendChild(vbox); } else if(!grp.parentNode && !def.noTbar) r1.appendChild(grp); }
    /* この箱（.sliders）が「時間バーのとなり」。質量・初速のボタン群や観測者のボタンはここに入れる */
    this.tgrp=r1.querySelector(".sliders")||r1;
    /* 質量・初速のボタン群は右の列の右上に置く（第 35 回）。右の列がないコマ（noR）だけ図の下 */
    /* そのシムだけの「ねらい」プリセット（スライドバーの右・オレンジ。選ばれていないと薄オレンジ）：第 21 回 */
    if(def.presets){
      const pb=document.createElement("div"); pb.className="presetbox";
      if(def.presetLabel){ const pl=document.createElement("div"); pl.className="pl"; pl.textContent=def.presetLabel; pb.appendChild(pl); }
      this.psBtns=def.presets.map(ps=>{
        const b=this.mkBtn(ps.label,"tiny pt",()=>{ Object.assign(this.v, ps.set(this.v)); this.syncPresets(); this.rebuild(); });
        pb.appendChild(b); b._ps=ps; return b; });
      /* 「ねらい」の箱は操作の右はしに、いちばん上の行（▶ スタート・🐢 スローの段）とそろえて置く（第 25 回） */
      ct.classList.add("haspreset"); ct.appendChild(pb); this.syncPresets();
    }
    (def.toggles||[]).forEach(tg=>{
      const b=this.mkBtn("","tiny",()=>{ this.v[tg.k]=!this.v[tg.k]; b.textContent=this.v[tg.k]?tg.on:tg.label; b.classList.toggle("on",!!this.v[tg.k]); this.draw(); });
      b.textContent=this.v[tg.k]?tg.on:tg.label; b.classList.toggle("on",!!this.v[tg.k]);
      (tg.row==="sm"? bt : r2).appendChild(b);                 // row:"sm" はスローモーションと同じ行の右端
    });
    if(def.cmFrame){
      this.cmOn=false;
      this.bCM=this.mkBtn("👁 重心系の観測者から見た運動","tiny",()=>{ this.cmOn=!this.cmOn;
        this.bCM.textContent=this.cmOn?"👁 地面から見た運動にもどす":"👁 重心系の観測者から見た運動";
        this.bCM.classList.toggle("on",this.cmOn); this.bCM.classList.toggle("glow",!this.cmOn); this.draw(); });
      this.bCM.classList.add("glow");                          // 押してほしいので光らせる
      this.bCM.classList.add("wide");
      (def.cmTop===false? r2 : this.tgrp).appendChild(this.bCM);      // 時間バーのとなり
    }

    this.wrap=document.createElement("div"); this.wrap.className="cvwrap";
    if(def.viewBtn){                                          // アニメの右上のボタン（オレンジ）。ON で opt.view=true（3 次元のときは opt.v3d）
      this.viewOn=!!def.viewBtn.v3d;                          // 3 次元は最初から斜め上の視点
      if(def.viewBtn.v3d){
        this.cam3={az:CAM0.az, el:CAM0.el};
        const bar=document.createElement("div"); bar.className="viewbtns";
        this.bView =this.mkBtn("🧊 斜め上から見る","tiny viewbtn",()=>{ this.viewOn=true;  this.cam3.az=CAM0.az; this.cam3.el=CAM0.el; this.syncView(); this.draw(); });
        this.bTop  =this.mkBtn("真上から見る",    "tiny viewbtn",()=>{ this.viewOn=false; this.syncView(); this.draw(); });
        bar.appendChild(this.bView); bar.appendChild(this.bTop);
        this.wrap.appendChild(bar);
      } else if(def.viewBtn.seg){
        /* 観測者の切りかえを「スイッチ」（左右つながった 2 つのボタン）にして、操作のいちばん左上に置く
           （circular-motion.html 3-1 と同じ形。第 34 回・千葉さんの指示）。seg=["外から見る","○○から見る"] */
        const sr=document.createElement("div"); sr.className="row0";
        const sg=document.createElement("div"); sg.className="seg"; sg.setAttribute("role","group"); sg.setAttribute("aria-label","どの観測者から見るか");
        /* 見え方が大きく変わる 2 つめ（「○○から見る」）は、押されるまで光らせる（pushme。physics-sim-page §3.5・§3.7：第 39 回） */
        this.segBtns=def.viewBtn.seg.map((lab,i)=>{ const b=this.mkBtn("","b obs"+(i?" rotb pushme":""),()=>{ this.viewOn=(i===1); if(i===1) b.classList.remove("pushme"); this.syncView(); this.draw(); });
          b.innerHTML=lab; sg.appendChild(b); return b; });
        this.bView=this.segBtns[1];
        /* segAt:"tbar"：スイッチを時間バーの左どなりに置く（⑥-6。第 37 回・千葉さんの指示）。ふつうは操作のいちばん左上 */
        if(def.viewBtn.segAt==="tbar"){ sg.classList.add("intbar"); this.tgrp.insertBefore(sg, this.tgrp.firstChild); }
        else { sr.appendChild(sg); ct.insertBefore(sr, ct.firstChild); }
      } else {
        this.bView=this.mkBtn("","tiny viewbtn",()=>{ this.viewOn=!this.viewOn; this.syncView(); this.draw(); });
        /* 立場を変えるボタン（3-3 の「B から見た立場」・6-4 の「重心系の観測者」）は時間バーのとなりに置く */
        this.bView.classList.add("inbar","wide"); this.tgrp.appendChild(this.bView);
      }
    }
    this.cv=document.createElement("canvas"); if(def.viewBtn&&def.viewBtn.v3d) this.cv.className="cam3d"; this.wrap.appendChild(this.cv); h.appendChild(this.wrap);
    if(def.viewBtn){ this.syncView(); if(def.viewBtn.v3d) this.bindCamDrag(); }
    this.fin=document.createElement("div"); this.fin.className="finale hidden"; this.wrap.appendChild(this.fin);   // アニメの終わりに中央に出す一言
    this.hint=document.createElement("div"); this.hint.className="simhint hidden"; this.wrap.appendChild(this.hint);   // ⑤へのリンク（当てはまるときだけ）
    this.ctx=this.cv.getContext("2d"); this.P=new Painter(this.ctx);
    /* 「※ 2 物体間の力だけ表示しています」の注記は、各シムには書かず、ページのいちばん下の
       「接触時間 Δt は…」と同じエリアにまとめた（第 21 回）。要素は 3 コマ図の置き場所の目印として残す */
    this.fnote=document.createElement("div"); this.fnote.className="fnote"; this.fnote.style.display="none"; h.appendChild(this.fnote);

    this.msg=document.createElement("div"); this.msg.className="msgbox empty"; this.msg.innerHTML=EMPTY_MSG; h.appendChild(this.msg);
    /* 「式・考え方エリアを閉じておく」が ON のときは、立式・＜考え方＞を消さずに「たたむ」だけ。
       ボタンをクリックすると、そのシムだけ開く（第 35 回・千葉さんの指示）。⑤（memo）は自前のたたみボタンを使う */
    if(def.layout!=="memo" && !def.cellMini){ this.eqHF=this.mkBtn("","eqfold hf",()=>{ this.openEq=!this.openEq; this.applyHide(); }); h.appendChild(this.eqHF); }
    this.eqz=document.createElement("div"); this.eqz.className="eqzone wait"; this.eqz.textContent=EMPTY_EQ; h.appendChild(this.eqz);
    if(def.proof){ this.prf=document.createElement("div"); this.prf.className="proof"; this.prf.innerHTML=mathify(typeof def.proof==="function"? def.proof() : def.proof); h.appendChild(this.prf); }   // 式の下の「証明」
    this.ro=document.createElement("div"); this.ro.className="readout"; h.appendChild(this.ro);
    this.asm=document.createElement("div"); this.asm.className="assume"; h.appendChild(this.asm);
    if(def.hideAssume || def.layout==="memo"){ this.asm.style.display="none"; this.fnote.style.display="none"; }
    if(def.cellMini){ [this.msg,this.eqz,this.ro,this.asm,this.fnote].forEach(el=>{ el.style.display="none"; }); }   // 穴うめだけ残すコマ

    if(this.noR){                                             // グラフなしのコマ：穴うめだけ図の下に置く
      this.buildAdj(h);
      if(def.extra){ this.extra=document.createElement("div"); h.insertBefore(this.extra,this.msg); def.extra(this.extra,this); }   // 穴うめは式エリアの上
      this.stageHost=document.createElement("div"); h.appendChild(this.stageHost);
      this.buildStages();
      window.addEventListener("resize",()=>{ this.resize(); this.draw(); });
      return;
    }
    /* ---- 右の列：グラフ 4 枚（⑤の「覚えておくべき」レイアウトでは、グラフは左のアニメの下） ---- */
    const R=this.hostR; R.innerHTML="";
    /* 質量・初速を選ぶボタンは、どのシムも右の列のいちばん上（右上）に置く（第 35 回・千葉さんの指示） */
    if(def.adj){ const ah=document.createElement("div"); ah.className="adjhost"; R.appendChild(ah); this.buildAdj(ah); }
    const memo=(def.layout==="memo");
    /* graphsUnderProof：⑤1・⑤2 は、グラフを右の列の「証明」の下に置く（第 22 回） */
    const gUnder=(memo && def.graphsUnderProof);
    const G=(gUnder? document.createElement("div") : (memo? h : R)); if(gUnder) G.className="gbox";
    this.gHost=G;
    const gt=document.createElement("div"); gt.className="gtitle"; gt.innerHTML='<span>■ グラフ</span>'; G.appendChild(gt);   // 「（アニメと連動・オレンジの縦線が現在時刻）」は消した（第 35 回）
    this.bRS=this.mkBtn("スケールをリセット","tiny",()=>this.resetGraphView()); this.bRS.style.marginLeft="auto"; gt.appendChild(this.bRS);
    const gw=document.createElement("div"); gw.className="graphs"; gw.style.position="relative"; G.appendChild(gw);
    this.gcv=document.createElement("canvas"); gw.appendChild(this.gcv); this.gctx=this.gcv.getContext("2d");
    /* 「p–t 図に切りかえ」ボタンは廃止（v–t 図と p–t 図を最初から並べる：第 35 回） */
    this.bFb=this.mkBtn("","tiny warm gswitch",()=>{ this.showFbar=!this.showFbar; this.syncFb(); this.draw(); });
    this.bFb.style.cssText="position:absolute;z-index:2"; gw.appendChild(this.bFb); this.syncFb();
    /* 「エネルギーのグラフを閉じておく」が ON のとき、K–t 図（E–t 図）の枠はたたんでおき、クリックでそのシムだけ開く。開いたら右上の「たたむ」でもどす（第 35 回） */
    this.bKf=this.mkBtn("▲ たたむ","tiny gswitch",()=>{ this.kOpen=false; this.resize(); this.draw(); });
    this.bKf.style.cssText="position:absolute;z-index:2;display:none"; gw.appendChild(this.bKf);
    this.gcv.addEventListener("click",(ev)=>{ const i=this.phAt(ev); if(i<0) return; this.kOpen=true; this.resize(); this.draw(); });
    this.gmaps=[]; this.bindGraphDrag();
    /* グラフの下の「左＝速度 v、右＝…」の案内は出さない（操作の説明はページ下の注記エリアにまとめた：第 23 回） */
    this.note=document.createElement("div"); this.note.className="note wait"; this.note.textContent=EMPTY_NOTE;
    this.stageHost=document.createElement("div");
    if(memo){
      (gUnder? h : G).appendChild(this.msg);                   // 場面ごとの説明はアニメ・グラフの下（左）
      if(def.memo){ const md=document.createElement("div"); md.className="memohead"; md.innerHTML=mathify(def.memo); R.appendChild(md); }
      if(def.extraFig){ this.xfbox=document.createElement("div"); this.xfbox.className="stagebox";
        const xt=document.createElement("div"); xt.className="stagetitle"; xt.textContent=def.extraFig.title; this.xfbox.appendChild(xt);
        this.xfcv=document.createElement("canvas"); this.xfbox.appendChild(this.xfcv); this.xfctx=this.xfcv.getContext("2d"); R.appendChild(this.xfbox);
        /* この canvas の左半分に描く K–t 図（gi=99）も、他のグラフと同じようにドラッグできるようにする（第 20 回） */
        this.bindGraphDrag(this.xfcv, (i)=>(i===99? {x:0,y:0,w:Math.floor((this.xfW||420)/2)-4, h:def.extraFig.H} : null)); }
      if(this.prf) R.appendChild(this.prf);                    // 証明はすぐ見えるように立式より先
      if(gUnder) R.appendChild(G);                             // グラフは証明の下（第 22 回）
      this.eqfold=this.mkBtn("▶ 立式を見る（クリックで開く）","eqfold",()=>{ this.eqOpen=!this.eqOpen; this.syncEqFold(); });
      R.appendChild(this.eqfold); R.appendChild(this.eqz); this.eqOpen=false; this.syncEqFold();
      /* ＜考え方＞も、立式と同じようにデフォルトでたたんでおく（第 20 回） */
      this.ntfold=this.mkBtn("▶ ＜考え方＞を見る（クリックで開く）","eqfold",()=>{ this.ntOpen=!this.ntOpen; this.syncNtFold(); });
      R.appendChild(this.ntfold); R.appendChild(this.note); this.ntOpen=false; this.syncNtFold();
      R.appendChild(this.stageHost);
      this.ro.remove();                                        // 細かい数値の欄は出さない
    } else {
      R.appendChild(this.msg);                                 // 場面ごとの説明（灰色の枠）はグラフの下・＜考え方＞の上
      this.ntHF=this.mkBtn("","eqfold hf",()=>{ this.openNt=!this.openNt; this.applyHide(); }); R.appendChild(this.ntHF);   // ＜考え方＞のたたみボタン（第 35 回）
      R.appendChild(this.note);
      if(def.extra){ this.extra=document.createElement("div"); R.appendChild(this.extra); def.extra(this.extra,this); }
      if(sc.snapsLeft) this.fnote.insertAdjacentElement("afterend",this.stageHost); else R.appendChild(this.stageHost);   // (a)・途中・(b) の図を左（アニメの下）に置く場面もある
      R.appendChild(this.ro);                                  // 細かい数値は右の列のいちばん下
    }
    this.applyHide();
    this.buildStages();

    window.addEventListener("resize",()=>{ this.resize(); this.draw(); });
  }
  buildStages(){
    const sc=this.sc, host=this.stageHost; host.innerHTML="";
    this.sncv=null; this.mmcv=null;
    if(sc.snaps){
      const nw=document.createElement("div"); nw.className="stagebox"; host.appendChild(nw);
      const nt=document.createElement("div"); nt.className="stagetitle"; nt.textContent=sc.snapTitle||"■ 衝突前・途中・後"; nw.appendChild(nt);
      this.snsc=document.createElement("div"); this.snsc.className="stagescroll"; nw.appendChild(this.snsc);
      this.sncv=document.createElement("canvas"); this.snsc.appendChild(this.sncv); this.snctx=this.sncv.getContext("2d"); this.snbox=nw;
    }
    if(sc.momFig && !sc.momFigInCanvas){
      const mw=document.createElement("div"); mw.className="stagebox"; host.appendChild(mw);
      const mt=document.createElement("div"); mt.className="stagetitle"; mt.textContent=sc.momFig.title; mw.appendChild(mt);
      this.mmsc=document.createElement("div"); this.mmsc.className="stagescroll"; mw.appendChild(this.mmsc);
      this.mmcv=document.createElement("canvas"); this.mmsc.appendChild(this.mmcv); this.mmctx=this.mmcv.getContext("2d"); this.mmbox=mw;
    }
  }
  syncPat(){ if(!this.patBtns) return; const def=this.def;
    this.patBtns.forEach((b,i)=>{ const p=def.patterns[i]; const on=Object.keys(p.set).every(k=>this.v[k]===p.set[k]); b.classList.toggle("on",on); }); }
  syncMass(){ if(!this.mBtns) return; const k=this.def.masses.k; this.mBtns.forEach(b=>b.classList.toggle("on",b._v===this.v[k])); }
  syncVals(){ (this.def.vars||[]).forEach(vd=>{ const el=this.slVals[vd.k]; if(el) el.innerHTML=(vd.fmt? vd.fmt(this.v[vd.k]) : fmt(this.v[vd.k],vd.dec===undefined?1:vd.dec))+(vd.unit?" "+vd.unit:""); }); }
  syncSM(){ const sm=this.sc.slowmo; if(!sm){ this.bSM.classList.add("hidden"); return; } this.bSM.classList.remove("hidden");
    this.bSM.innerHTML="🔍 "+(sm.label||"衝突の瞬間")+"を<br>ｽﾛｰﾓｰｼｮﾝ"; }
  /* 「式・考え方エリアを閉じる」：立式と＜考え方＞をたたむ */
  /* ⑤3 の左半分：K–t 図を別の canvas に描く */
  drawKt(c,W,H,t){ const g=this.xfspec; if(!g) return; this.chart(c,0,0,W,H,g,t,0,[],[],1,99); }
  syncEqFold(){ if(!this.eqfold) return;
    this.eqfold.textContent=(this.eqOpen? "▼ 立式を閉じる" : "▶ 立式を見る（クリックで開く）");
    this.eqfold.classList.toggle("on",this.eqOpen); this.eqz.style.display=(this.eqOpen? "" : "none"); }
  /* プリセットのボタン：いまの設定と一致しているものを濃いオレンジにする */
  syncPresets(){ if(!this.psBtns) return;
    this.psBtns.forEach(b=>{ const s=b._ps.set(this.v);
      const on=Object.keys(s).every(k=>Math.abs((this.v[k]||0)-s[k])<1e-6);
      b.classList.toggle("on",on); }); }
  syncNtFold(){ if(!this.ntfold) return;
    this.ntfold.textContent=(this.ntOpen? "▼ ＜考え方＞を閉じる" : "▶ ＜考え方＞を見る（クリックで開く）");
    this.ntfold.classList.toggle("on",this.ntOpen); this.note.style.display=(this.ntOpen? "" : "none"); }
  /* ⑤「覚えておくべき」では、式と証明は ON/OFF に関係なくいつも出す */
  applyHide(){ const fold=(this.def.layout==="memo"? false : !!GLOBAL.hideEq);
    const hEq=fold && !this.openEq, hNt=fold && !this.openNt && !!this.ntHF;   // 右の列がないコマ（noR）は、数値の欄も立式といっしょにたたむ
    if(this.eqz) this.eqz.style.display=hEq?"none":"";
    if(this.prf) this.prf.style.display=hEq?"none":"";
    if(this.note) this.note.style.display=hNt?"none":"";
    if(this.ro&&!this.def.cellMini) this.ro.style.display=(this.ntHF? hNt : hEq)?"none":"";
    if(this.eqHF){ this.eqHF.style.display=fold?"":"none"; this.eqHF.textContent=(this.openEq? "▼ 立式をたたむ" : "▶ 立式を見る（クリックで開く）"); this.eqHF.classList.toggle("on",!!this.openEq); }
    if(this.ntHF){ this.ntHF.style.display=fold?"":"none"; this.ntHF.textContent=(this.openNt? "▼ ＜考え方＞をたたむ" : "▶ ＜考え方＞を見る（クリックで開く）"); this.ntHF.classList.toggle("on",!!this.openNt); }
    if(this.eqfold) this.syncEqFold();                        // ⑤は立式だけたたんだままにする
    if(this.ntfold) this.syncNtFold();                        // ⑤は＜考え方＞もたたんだまま
  }
  applyGlobal(){ this.applyHide(); if(!this.noR){ this.resize(); this.draw(); } }
  /* 「F̄ を表示」：F–t 図の枠がそのまま F̄–t 図に切りかわる。もう一度押すと F–t 図にもどる（第 35 回） */
  syncFb(){ this.bFb.innerHTML=(this.showFbar? K("F")+" にもどす" : K("\\bar{F}")+" を表示"); this.bFb.classList.toggle("on",this.showFbar); }
  syncPlayLabel(){
    if(this.playing) this.bPlay.textContent="⏸ 一時停止";
    else if(this.t>=this.sc.tEnd-1e-9) this.bPlay.textContent="▶ 最初から";
    else if(this.t>0) this.bPlay.textContent="▶ 再開";
    else this.bPlay.textContent="▶ スタート";
  }
  mkBtn(txt,cls,fn){ const b=document.createElement("button"); b.className=cls; b.textContent=txt; b.addEventListener("click",fn); return b; }

  /* 変数が変わったとき：場面を作り直す（時刻は保つ） */
  rebuild(){
    Object.assign(this.v, this.ms.vars);
    this.sc=this.def.make(this.v); this.speed=(this.sc.speed||0.45);
    this.playing=false; this.smEnd=undefined; this.bSM.classList.remove("on");
    this.t=0; this.started=false;                          // 変数を変えたらアニメを止めて最初にもどす
    this.tsl.max=String(this.sc.tEnd); this.tsl.step=String(this.sc.tEnd/1000); this.tsl.value=String(this.t);
    this.syncVals(); this.syncSM(); this.syncPlayLabel(); this._snd={}; this._eqKey=null; this.tMax=this.t; this.syncAdj(); this.syncPresets(); this.gx=null; this.gview=null;
    if(this.def.descFn){ const el=document.querySelector("#"+this.def.id+" .secdesc"); if(el) el.innerHTML=mathify(this.def.descFn(this.v)); }
    this.buildStages();
    if(this.def.extra&&this.extra) this.def.extra(this.extra,this);
    this.precompute(); this.resize(); this.draw();
  }

  /* ---------------- 事前計算（グラフ用系列・メッセージ欄の高さ） ---------------- */
  precompute(){
    const sc=this.sc, N=420; this.ts=[];
    for(let i=0;i<=N;i++) this.ts.push(sc.tEnd*i/N);
    this.gspec=(this.noR||!sc.graphs)? [] : relayoutGraphs(sc.graphs(), sc);   // [F（F̄）, K, v, p, …]
    this.gspec.forEach(g=>{ if(!g) return;
      (g.series||[]).forEach(s=>{ s.vals=this.ts.map(t=>s.fn(t)); });
      if(g.fbar) (g.fbar.series||[]).forEach(s=>{ s.vals=this.ts.map(t=>s.fn(t)); });
    });
    this.xfspec=(sc.extraSpec||null);                          // ⑤3：本体のグラフとは別に描く図（K–t）
    if(this.xfspec) (this.xfspec.series||[]).forEach(s=>{ s.vals=this.ts.map(t=>s.fn(t)); });
    /* メッセージ欄の高さ確保：最長メッセージを不可視でレンダリングして測る */
    const probe=document.createElement("div");
    probe.className="msgbox"; probe.style.position="absolute"; probe.style.visibility="hidden";
    probe.style.width=(this.hostL.clientWidth||600)+"px"; probe.style.left="-9999px";
    document.body.appendChild(probe);
    let maxH=0;
    const cands=(sc.events||[]).map(e=>e.text).filter(x=>x!==undefined).concat(["静止 $v=0$"]);
    cands.forEach(tx=>{ probe.innerHTML=mathify(tx); maxH=Math.max(maxH,probe.offsetHeight); });
    document.body.removeChild(probe);
    this.msg.style.height=Math.max(maxH,34)+"px";
    this.asm.innerHTML=sc.assume? mathify(sc.assume) : "";
  }

  /* ---------------- レイアウト ---------------- */
  resize(){
    const sc=this.sc, dpr=Math.min(2,window.devicePixelRatio||1);
    let availW=Math.max(240,this.wrap.clientWidth||this.hostL.clientWidth||600);
    if(this.def.maxW) availW=Math.min(availW,this.def.maxW);                     // 小さく見せたいシム（3-1・3-2）
    const wW=sc.world.x1-sc.world.x0, wH=sc.world.y1-sc.world.y0;
    const cs=(this.def.cellScale||this.def.scale||1), maxH=(sc.maxH||330)*cs;
    let s=Math.min(availW/wW, maxH/wH);
    /* いちばん小さい縮尺（minPxPerM）より下げない。ただし「あと少しで収まる」ときだけ 14% まで下げて、
       タブレットの横置きなどで図がちょっとだけはみ出すのを防ぐ（第 21 回） */
    const smin=(sc.minPxPerM||0)*cs;
    if(s<smin) s=((availW/wW)>=smin*0.86? availW/wW : smin);
    const cssW=Math.max(availW, wW*s), cssH=wH*s;
    this.cssW=cssW; this.cssH=cssH; this.scale=s;
    this.cv.style.width=cssW+"px"; this.cv.style.height=cssH+"px";
    this.cv.width=Math.round(cssW*dpr); this.cv.height=Math.round(cssH*dpr);
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
    this.P.setView(s, -sc.world.x0*s + (cssW-wW*s)/2, sc.world.y1*s); this.P.cw=cssW;
    this.wrap.classList.toggle("scrollable", cssW>availW+2);
    if(this.noR) return;
    /* グラフ：横幅が 500px 以上なら 2×2、それより狭ければ縦 1 列 */
    const gW=Math.max(240,((this.gHost||this.hostR).clientWidth-28)||600);
    const two=gW>=500; const ph=two?178:170, n=Math.max(1,this.vspec().length), rowsN=(two? Math.ceil(n/2) : n);
    this.gTwo=two; const gH=rowsN*(ph+4)+2;
    this.gcv.style.width=gW+"px"; this.gcv.style.height=gH+"px";
    this.gcv.width=Math.round(gW*dpr); this.gcv.height=Math.round(gH*dpr);
    this.gctx.setTransform(dpr,0,0,dpr,0,0);
    this.gW=gW; this.gH=gH; this.gPH=ph;
    { const vs=this.vspec(), iK=vs.findIndex(g=>g && g.kind==="K"), on=(iK>=0 && GLOBAL.hideK && this.kOpen && !this.sc.alwaysK);
      this.bKf.style.display=(on? "" : "none");
      if(on){ const rk=this.panelRect(iK); this.bKf.style.left=(rk.x+rk.w-this.bKf.offsetWidth-6)+"px"; this.bKf.style.top=(rk.y+2)+"px"; } }
    const r0=this.panelRect(0), g0=this.vspec()[0];
    this.bFb.style.display=((g0 && g0.fbar)? "" : "none");
    this.bFb.style.left=(r0.x+r0.w-this.bFb.offsetWidth-6)+"px"; this.bFb.style.top=(r0.y+2)+"px";
    if(this.sncv){
      const nW=Math.max(this.sc.snaps.length>=3?520:480,(this.snsc.clientWidth||this.hostR.clientWidth||600)-4);
      const L=snapsLayout(this.sc,nW);
      this.sncv.style.width=nW+"px"; this.sncv.style.height=L.H+"px";
      this.sncv.width=Math.round(nW*dpr); this.sncv.height=Math.round(L.H*dpr);
      this.snctx.setTransform(dpr,0,0,dpr,0,0);
      drawSnaps(this.snctx, nW, this.sc);
      const sc2=this.sc;
      this.snbox._z={w:nW,h:L.H,draw:(c)=>drawSnaps(c,nW,sc2)}; regZoom(this.snbox);
    }
    if(this.xfcv){
      const cfg=this.def.extraFig, W=Math.max(300,(this.xfbox.clientWidth||420)-4), H=cfg.H;
      this.xfcv.style.width=W+"px"; this.xfcv.style.height=H+"px";
      this.xfcv.width=Math.round(W*dpr); this.xfcv.height=Math.round(H*dpr);
      this.xfctx.setTransform(dpr,0,0,dpr,0,0); this.xfW=W;
    }
    if(this.mmcv){
      const cfg=this.sc.momFig;
      const mW=Math.max(480,(this.mmsc.clientWidth||this.hostR.clientWidth||600)-4), mH=cfg.H;
      this.mmcv.style.width=mW+"px"; this.mmcv.style.height=mH+"px";
      this.mmcv.width=Math.round(mW*dpr); this.mmcv.height=Math.round(mH*dpr);
      this.mmctx.setTransform(dpr,0,0,dpr,0,0);
      drawMomSum(this.mmctx, mW, cfg);
      this.mmbox._z={w:mW,h:mH,draw:(c)=>drawMomSum(c,mW,cfg)}; regZoom(this.mmbox);
    }
  }
  panelRect(i){
    const pad=6, W=this.gW, ph=this.gPH;
    if(this.gTwo){ const w=(W-pad*3)/2; return {x:pad+(i%2)*(w+pad), y:2+Math.floor(i/2)*(ph+4), w, h:ph}; }
    return {x:pad, y:2+i*(ph+4), w:W-pad*2, h:ph};
  }

  /* ---------------- 操作 ---------------- */
  /* 視点ボタンの文字（3 次元のときは「▶ スタートで真上から」の約束に合わせる） */
  syncView(){ const d=this.def.viewBtn; if(!d||!this.bView) return;
    if(d.v3d){                                                 // 視点プリセット：いまの視点と一致しているボタンを濃くする
      const near=(a,b)=>Math.abs(a-b)<0.5;
      this.bView.classList.toggle("on", this.viewOn);
      this.bTop .classList.toggle("on", !this.viewOn);
      this.bTop .classList.toggle("glow", this.viewOn);        // 3 次元のときは「真上から見る」を光らせる
      this.bTop .classList.toggle("big",  this.viewOn);        // しかも大きく、はねるように（第 20 回）
      this.bTop .textContent=(this.viewOn? "👆 真上から見る！" : "真上から見る");
      return; }
    if(d.seg && this.segBtns){ this.segBtns[0].classList.toggle("on",!this.viewOn); this.segBtns[1].classList.toggle("on",!!this.viewOn);
      this.segBtns.forEach((b,i)=>b.setAttribute("aria-pressed",(i===1)===!!this.viewOn?"true":"false")); return; }
    this.bView.textContent=(this.viewOn? d.on : d.label); this.bView.classList.toggle("on",this.viewOn);
    this.bView.classList.toggle("glow",!this.viewOn); }                    // 押してほしいので光らせる
  /* 3 次元のときだけ：図の上をドラッグして視点を回す */
  /* 動かす量は「前回からの差分」。絶対差にすると、端（真横・真上）で止まったあと
     もどすときに「その分だけ空ぶり」して、動かないように見える（千葉さんの指摘） */
  bindCamDrag(){
    const cv=this.cv; let last=null;
    cv.addEventListener("pointerdown",(ev)=>{ if(!this.viewOn) return;
      last={x:ev.clientX,y:ev.clientY}; try{ cv.setPointerCapture(ev.pointerId); }catch(e){}
      cv.style.cursor="grabbing"; ev.preventDefault(); });
    cv.addEventListener("pointermove",(ev)=>{
      if(!last){ cv.style.cursor=(this.viewOn?"grab":""); return; }
      const dx=ev.clientX-last.x, dy=ev.clientY-last.y; last={x:ev.clientX,y:ev.clientY};
      const rc=cv.getBoundingClientRect(), k=this.cssW/Math.max(1,rc.width);      // 画面が小さいときも同じ速さで回るように
      this.cam3.az=((this.cam3.az - dx*k*0.32 + 540)%360)-180;                    // 横：回り込む
      this.cam3.el=clamp(this.cam3.el - dy*k*0.26, 0, 88);                        // たて：上へドラッグ＝見下ろす（0°＝真横）
      this.syncView(); this.draw(); ev.preventDefault(); });
    const up=()=>{ last=null; cv.style.cursor=(this.viewOn?"grab":""); };
    cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up); cv.addEventListener("lostpointercapture",up);
  }
  /* 同時に動くアニメは 1 つだけにする。いくつも動いたままだと、あとのシムが重くなる（第 21 回） */
  stopOthers(){ SIMS.forEach(s=>{ if(s!==this && s.playing){ s.playing=false; s.smEnd=undefined; s.bSM&&s.bSM.classList.remove("on"); s.syncPlayLabel(); s.draw(); } }); }
  /* 画面から出ている（別のタブ・スクロールで見えない）シムは動かさない */
  visible(){ const el=this.wrap; if(!el || el.offsetParent===null) return false;
    const r=el.getBoundingClientRect();
    return r.bottom>-120 && r.top<(window.innerHeight||800)+120; }
  togglePlay(){
    if(this.t>=this.sc.tEnd-1e-9){ this.t=0; this._snd={}; }
    if(this.t<1e-9){ this._looped=false; this._loops=0; }
    this.playing=!this.playing; this.started=true; this.smEnd=undefined; this.bSM.classList.remove("on");
    this.syncPlayLabel();
    sfxWarm();
    if(this.playing){ this.stopOthers(); this.kick(); } else this.draw();
  }
  /* 再生の輪（requestAnimationFrame の連なり）は 1 本だけにする（第 29 回）。
     再生中に「スローモーション」を押すと、もう 1 本の輪ができて 2 倍の回数描いていた（押すたびに増えて重くなる） */
  kick(){ this.last=performance.now(); if(this._loopOn) return; this._loopOn=true; this.loop(); }
  reset(){ this.playing=false; this.t=0; this.started=false; this.smEnd=undefined; this._snd={}; this.tMax=0; this._looped=false; this._loops=0;
    this.bSM.classList.remove("on"); this.syncPlayLabel(); this.tsl.value="0"; this.draw(); }
  slowmoRun(){
    const sm=this.sc.slowmo; if(!sm) return;
    this.t=sm.t0; this.started=true; this.smEnd=sm.t1; this.smK=sm.k||0.10; this._snd={};
    this.playing=true; this.syncPlayLabel(); this.bSM.classList.add("on");
    this.stopOthers(); this.kick();
  }
  loop(){
    if(!this.playing){ this._loopOn=false; return; }
    /* 画面の外に出たら止める（ゆりかごのように止めるまでくり返す図が裏で回り続けるのを防ぐ） */
    if(!this.visible()){ this.playing=false; this._loopOn=false; this.smEnd=undefined; this.bSM.classList.remove("on"); this.syncPlayLabel(); this.draw(); return; }
    const now=performance.now(), dt=Math.min(0.05,(now-this.last)/1000); this.last=now;
    const smk=(this.smEnd!==undefined && this.t<this.smEnd)? this.smK : 1;
    this.t += dt*this.speed*(this.slow?0.28:1)*smk;
    if(this.smEnd!==undefined && this.t>=this.smEnd){
      this.smEnd=undefined; this.bSM.classList.remove("on"); this.playing=false;
    }
    if(this.t>=this.sc.tEnd){ if(this.sc.loop){ this.t-=this.sc.tEnd; this._snd={}; this._looped=true; this._loops=(this._loops||0)+1; } else { this.t=this.sc.tEnd; this.playing=false; } }   // loop：止めるまでくり返す
    this.tsl.value=String(this.t);
    this.draw();
    this.syncPlayLabel();
    if(this.playing) requestAnimationFrame(()=>this.loop()); else this._loopOn=false;
  }

  /* ---------------- 描画 ---------------- */
  draw(){
    const sc=this.sc, P=this.P, c=this.ctx, t=this.t;
    if(this.tval) this.tval.textContent=fmt(t,2)+" s";
    c.clearRect(0,0,this.cssW,this.cssH);
    if(this.started) this.tMax=Math.max(this.tMax||0,t); else this.tMax=0;
    if(sc.loop && this._looped) this.tMax=sc.tEnd;
    const st=sc.st(t);
    const ms=this.ms;
    const v3d=!!(this.viewOn && this.def.viewBtn && this.def.viewBtn.v3d);
    const opt={forces:ms.showF, allForces:ms.showF, inner:true, obs:false, labels:ms.showLab, showV:ms.showV, started:this.started, cm:(!!this.cmOn || (!!this.viewOn && !!(this.def.viewBtn&&this.def.viewBtn.cm))), view:!!this.viewOn, v3d:v3d, cam:(v3d? fitCam(this.cam3.az,this.cam3.el,sc.plane3d||{x0:sc.world.x0,x1:sc.world.x1,y0:0,y1:sc.world.y1},this.cssW,this.cssH) : null), t:t, v:this.v, gMode:this.gMode};
    P.hideVel=!ms.showV;
    P.bubX=(sc.bubBox? [P.X(sc.bubBox.x0), P.X(sc.bubBox.x1)] : null);          // 吹き出しを置いてよい左右の範囲
    P.btop=((this.def.viewBtn&&this.def.viewBtn.v3d)? 36 : 4);                  // 視点ボタンの下から
    P.ticksOn(); sc.draw(P,st,t,opt); P.ticksDraw();
    if(!v3d) drawPosDir(P, this.cssW, sc.posDir, 0);   // 視点のボタンは図の外（時間バーのとなり）に出したので、ずらさない
    this.forceNote();
    if(!this.started && sc.preBubbles){
      sc.preBubbles(st).forEach(b=>{ const q=(v3d? opt.cam.p(b.x,b.y,0.9) : {x:P.X(b.x),y:P.Y(b.y)}); P.bubble(q.x,q.y,b.text,b.col||COL.v,null,!!b.below); });
    }
    let shown=null;
    (sc.events||[]).forEach((e,i)=>{
      if(this.started && t>=e.t0 && t<=e.t1){
        if(!e.silent) shown=e;
        const bT=(e.bubEnd!==undefined? e.bubEnd : e.t1);    // 吹き出しは区間の終わりまで出しっぱなし（千葉さんの指示。bubEnd を指定したときだけ早じまい）
        if(t<=bT){
          const bl=[];                                        // この場面の吹き出しをぜんぶ集めてから、重ならないように並べる
          const toPx=(x,y)=>(v3d? opt.cam.p(x,y,0.9) : {x:P.X(x-(sc._dx||0)),y:P.Y(y)});
          if(e.side && e.bub){                                 // 「全体に関わること」は図の右まん中（しっぽは中心側）
            const yy=P.Y((sc.sideY!==undefined? sc.sideY : sc.world.y1*0.5));
            const b=P.bubbleSide((e.sideLeft? 8 : this.cssW-8), yy, e.bub, e.col||COL.sys, !!e.sideLeft); this._sideBox=b; }
          else if(e.at && e.bub!==null){ const p=e.at(st), q=toPx(p[0],p[1]);
            bl.push({X:q.x,Y:q.y,text:(e.bub||e.short||""),col:(e.col||COL.v),below:!!e.below,sys:true,dx:(e.bubDx||0)}); }
          if(e.bubs) e.bubs(st,t).forEach(b=>{ if(!b||!b.text) return; const q=toPx(b.x,b.y);
            bl.push({X:q.x,Y:q.y,text:b.text,col:(b.col||COL.v),below:!!b.below,sys:false}); });
          layoutBubbles(P,bl).forEach(b=>P.bubble(b.X,b.Y,b.text,b.col,null,b.below,b.cx));
        }
        if(e.sound && this.playing && !this._snd[i]){ this._snd[i]=1; sfx(e.sound, e.vol); }
      }
      if(t<e.t0-0.02) this._snd[i]=0;
    });
    /* 方眼ノートの地：ほかを全部描いたあとで「うしろ」に敷く（destination-over）。第 29 回：
       ・地面と同じ座標（1 m の線が図の中の方眼と重なる）に固定し、
       ・「B から見た立場」「重心系」で観測者が動くときは、地面といっしょに方眼も流れる（sc._dx・sc._dy） */
    /* リップル：衝突・接触した点から、オレンジの輪が 2 重に広がって消える（sc.ripples=[{t, at:()=>[x,y]}]。physics-sim-page §3.7：第 39 回）
       age は「見ている人の時間」〔s〕。スロー・スローモーションのときはゆっくり広がる。3 次元の視点では描かない */
    if(this.started && sc.ripples && !v3d){
      const smk=(this.smEnd!==undefined && t<this.smEnd)? this.smK : 1, k=(this.speed||0.45)*(this.slow?0.28:1)*smk;
      sc.ripples.forEach(rp=>{ const age=(t-rp.t)/k; if(!(age>=0) || age>0.75) return; const q=rp.at();
        ripple(c, P.X(q[0]-(sc._dx||0)), P.Y(q[1]), age, 1); });
    }
    if(!v3d){ c.save(); c.globalCompositeOperation="destination-over"; notebookGrid(c, this.cssW, this.cssH, P, -(sc._dx||0)*P.s, (sc._dy||0)*P.s); c.restore(); }
    if(shown){ if(this.msg._k!==shown){ this.msg.innerHTML='<div style="width:100%">'+mathify(shown.text)+'</div>'; this.msg.className="msgbox"; this.msg._k=shown; } }
    else if(this.msg._k!==null){ this.msg.innerHTML=EMPTY_MSG; this.msg.className="msgbox empty"; this.msg._k=null; }
    if(this.cssW>this.wrap.clientWidth+2 && sc.follow && this.playing){
      const target=P.X(sc.follow(st))-this.wrap.clientWidth/2;
      this.wrap.scrollLeft=clamp(target,0,this.cssW-this.wrap.clientWidth);
    }
    if(this.xfcv) this.def.extraFig.draw(this.xfctx, this.xfW, this.def.extraFig.H, this, t);
    this.memoHint();
    this.readout(st,t);
    this.eqs(st,t);
    if(!this.noR){ this.notes(st,t); this.graphs(t); }
    this.finale(t);
  }
  /* いまの設定が「⑤ 覚えておくべき 5 つのこと」に当てはまるときだけ、図の右に案内を出す */
  memoHint(){
    const f=this.sc.memoLink, h=this.hint; if(!h) return;
    let o=(f && this.def.layout!=="memo")? f() : null;
    /* ⑤へのリンクは、どのシムでも「アニメが終わってから」出す（途中に出ると図と重なって読みにくい：第 22 回）。
       ゆりかごのように止めるまでくり返す図は、2 周期ぶん終わったら出す（第 23 回） */
    const done=(this.started && (this.t>=this.sc.tEnd-1e-9 || (this.sc.loop && (this._loops||0)>=2)));
    if(o && !done) o=null;
    const key=o? o.a+"|"+o.t : null;
    if(key===this._hintKey) return; this._hintKey=key;
    if(!o){ h.classList.add("hidden"); return; }
    h.classList.remove("hidden");
    h.innerHTML=mathify(o.t)+'<br><a href="#'+o.a+'">詳しくはリンクをクリック！</a>';
    /* ふつうは緑の吹き出しのすぐ下。sc.hintTop を指定したシム（ゆりかご）は「正の向き」の下あたり（第 21 回） */
    h.style.top=(this.sc.hintTop!==undefined? this.sc.hintTop : Math.round(this.P.Y((this.sc.sideY!==undefined? this.sc.sideY : this.sc.world.y1*0.5))+46))+"px";
    h.classList.toggle("left",!!o.left);
  }
  /* アニメが終わったあと、アニメの中央に出す一言（sc.finale = {text, hidden}。hidden は「○○」で、クリックすると出る） */
  finale(t){
    const f=this.sc.finale, show=!!(f && this.started && t>=this.sc.tEnd-1e-9);
    if(!show){ this.fin.classList.add("hidden"); this._finKey=null; return; }
    const key=f.text+"|"+f.hidden;
    if(this._finKey!==key){ this._finKey=key; this._finOpen=false;
      this.fin.innerHTML='<span class="ft">'+f.text+'</span><button class="fq">○○</button>';
      this.fin.querySelector(".fq").addEventListener("click",(ev)=>{ ev.target.textContent=f.hidden; ev.target.classList.add("open"); }); }
    if(f.y!==undefined) this.fin.style.top=Math.round(this.P.Y(f.y))+"px";     // 位置は world 座標で指定できる（小球の上あたり）
    this.fin.classList.remove("hidden");
  }
  forceNote(){ /* 注記はページ下の共通エリアにまとめたので、各シムには何も書かない（第 21 回） */ }
  readout(st,t){
    const sc=this.sc;
    let h='<span class="cell">時間 <i style="font-family:KaTeX_Math,serif">t</i> = <span class="v">'+fmt(t,2)+'</span> s</span>';
    (sc.readout? sc.readout(st,t):[]).forEach(r=>{
      h+='<span class="cell">'+r.k+' = <span class="'+(r.wide?"v2":"v")+'">'+r.v+'</span> '+(r.u||"")+'</span>';
    });
    if(h===this._roKey) return; this._roKey=h;     // 中身が変わったときだけ書きかえる（再生中の負担を減らす：第 21 回）
    this.ro.innerHTML=h;
  }
  /* 立式（図の下）：sc.eqs(s,t) が [{title, badge, lines:[tex…], note}] を返す。スタート後に出す */
  eqs(st,t){
    const sc=this.sc;
    const list=(this.started && sc.eqs)? sc.eqs(st,t) : null;
    this._eqOpen=this._eqOpen||{};
    const key=list? JSON.stringify(list)+JSON.stringify(this._eqOpen) : "";
    if(key===this._eqKey) return; this._eqKey=key; this._eqLast=[st,t];
    if(!list || !list.length){ this.eqz.className="eqzone wait"; this.eqz.textContent=EMPTY_EQ; return; }
    let h="";
    list.forEach((q,i)=>{
      const open=(!q.fold)||!!this._eqOpen[q.title];             // fold:true の式は既定でたたむ（題名をクリックで開く）
      h+='<div class="eqt'+(q.fold?' fold':'')+'" data-t="'+String(q.title||"").replace(/"/g,"&quot;")+'"><span class="bd">'+(q.num||("①②③④⑤"[i]||""))+'</span>'+mathify(q.title||"")+
         (q.badge==="ok"?'<span class="eqok">○ 成り立つ</span>':(q.badge==="ng"?'<span class="eqng">✕ 成り立たない</span>':""))+
         (q.fold?'<span class="eqtog">'+(open?"▼ たたむ":"▶ クリックで開く")+'</span>':"")+'</div>';
      if(!open) return;
      /* 「文字式 \qquad 数値代入」は行を分けて、数値の行を式の下に置く（千葉さんの指示） */
      (q.lines||[]).forEach(L=>{ String(L).split(/\\qquad\s*/).forEach((part,j)=>{ if(part.trim()) h+='<div class="eql'+(j?' sub':'')+'">'+K(part,true)+'</div>'; }); });
      if(q.note) h+='<div class="eqn">'+mathify(q.note)+'</div>';
    });
    this.eqz.className="eqzone"; this.eqz.innerHTML=h;
    this.eqz.querySelectorAll(".eqt.fold").forEach(el=>{ el.addEventListener("click",()=>{ const k=el.dataset.t; this._eqOpen[k]=!this._eqOpen[k]; this._eqKey=null; this.eqs(this._eqLast[0],this._eqLast[1]); }); });
  }
  /* グラフの下：質量・初速の調整ボタン（2 行・小さめ）。def.adj = {masses:[{k,name,sym,opts,def}], speeds:[...]} */
  buildAdj(host){
    const def=this.def; if(!def.adj) return;
    const box=document.createElement("div"); box.className="adj"; host.appendChild(box);
    this.adjBtns=[];
    /* 質量の行と初速の行で A・B の位置がそろうように、表（grid）にする：見出し｜1 つめ（A）｜2 つめ（B）（第 35 回） */
    const nCol=Math.max((def.adj.masses||[]).length,(def.adj.speeds||[]).length,1);
    box.style.gridTemplateColumns="auto repeat("+nCol+", auto)";
    const row=(ttl,items)=>{ if(!items||!items.length) return;
      const r0=document.createElement("div"); r0.className="arow"; box.appendChild(r0);
      const l=document.createElement("span"); l.className="al"; l.textContent=ttl; r0.appendChild(l);
      items.forEach(a=>{
        const r=document.createElement("span"); r.className="aitem"; r0.appendChild(r);
        if(a.name){ const n=document.createElement("span"); n.className="an"; n.innerHTML=mathify(a.name); r.appendChild(n); }
        a.opts.forEach(mult=>{
          const b=document.createElement("button"); b.className="tiny aj";
          b.innerHTML=mathify(mult===0? "$0$" : (mult===1? "$"+a.sym+"$" : (mult===-1? "$-"+a.sym+"$" : "$"+mult+a.sym+"$")));
          b._k=a.k; b._v=mult; b._dis=a.disable; b._why=a.why;   // why：押せないときにトーストで出す理由（87_ui.js）
          b.addEventListener("click",()=>{ if(b.disabled) return; this.v[a.k]=mult; this.syncAdj(); this.rebuild(); });
          r.appendChild(b); this.adjBtns.push(b); });
      }); };
    if(def.adj.top) box.classList.add("top");
    row("質量", def.adj.masses); row(def.adj.speedLabel||"初速", def.adj.speeds);
    if(def.adj.note){ const n=document.createElement("div"); n.className="anote"; n.innerHTML=mathify(def.adj.note); box.appendChild(n); }
    this.syncAdj();
  }
  syncAdj(){ (this.adjBtns||[]).forEach(b=>{ b.classList.toggle("on",this.v[b._k]===b._v);
    const dis=(b._dis? !!b._dis(this.v, b._v) : false); b.disabled=dis; if(dis) b.classList.remove("on");
    if(dis) b.dataset.why=(b._why||"この組み合わせは選べない。"); else delete b.dataset.why; }); }
  syncChoices(){ (this.chBtns||[]).forEach(b=>b.classList.toggle("on",this.v[b._k]===b._v)); }
  syncSteppers(){ (this.def.steppers||[]).forEach(sp=>{ const el=this.stepEls&&this.stepEls[sp.k]; if(el) el.textContent=fmt(this.v[sp.k],sp.dec||0)+(sp.unit||""); }); }
  notes(st,t){
    const sc=this.sc;
    const html=(this.started && sc.note)? (typeof sc.note==="function"? sc.note(st,t) : sc.note) : null;
    if(html===this._noteKey) return; this._noteKey=html;
    if(!html){ this.note.className="note wait"; this.note.textContent=EMPTY_NOTE; return; }
    this.note.className="note"; this.note.innerHTML=mathify(html);
  }

  /* ---------- 4 枚の連動グラフ ---------- */
  graphs(t){
    const c=this.gctx, W=this.gW, H=this.gH;
    c.clearRect(0,0,W,H);
    const vs=this.vspec();
    this.gmaps=[];
    /* F–t 図と F̄–t 図は縦軸のスケールをそろえる（切りかえても目盛りが変わらないように、両方の系列の範囲の和集合を使う） */
    { const g0=vs[0]; if(g0 && g0.fbar){ let lo=Infinity, hi=-Infinity;
        [g0,g0.fbar].forEach(gg=>(gg.series||[]).forEach(se=>(se.vals||[]).forEach(v=>{ if(isFinite(v)){ lo=Math.min(lo,v); hi=Math.max(hi,v); } })));
        [g0,g0.fbar].forEach(gg=>{ if(gg.ymin!==undefined) lo=Math.min(lo,gg.ymin); if(gg.ymax!==undefined) hi=Math.max(hi,gg.ymax); });
        if(isFinite(lo)&&isFinite(hi)){ g0.ylink=[lo,hi]; g0.fbar.ylink=[lo,hi]; } } }
    /* v–t 図・p–t 図の枠の背景を同じ色で塗る。2 列のときは、となり合う 2 枚をひとつづきに塗る */
    { const done={};
      vs.forEach((g,i)=>{ if(!g || !g.tint || done[i]) return; let r=this.panelRect(i);
        if(this.gTwo && i%2===0 && vs[i+1] && vs[i+1].tint){ const r2=this.panelRect(i+1); r={x:r.x, y:r.y, w:r2.x+r2.w-r.x, h:r.h}; done[i+1]=1; }
        c.save(); c.fillStyle=G_TINT; c.beginPath(); const x=r.x-3, y=r.y-1, w=r.w+6, h=r.h+2;
        if(c.roundRect) c.roundRect(x,y,w,h,8); else c.rect(x,y,w,h); c.fill(); c.restore(); }); }
    const rsvOf=(j)=>(j===0? (this.bFb.offsetWidth||70)+10 : ((vs[j] && vs[j].kind==="K" && this.bKf.style.display!=="none")? (this.bKf.offsetWidth||60)+10 : 0));   // 右上のボタンの分だけ凡例をよける
    /* 凡例の行数：F–t と F̄–t、同じ行のとなりの図とそろえる（枠の高さがちがって「縦軸が変わった」ように見えないように） */
    const rowsOf=(j)=>{ const gg=vs[j]; if(!gg || gg.placeholderK) return 1; const r=this.panelRect(j);
      return Math.max(this.legendRows(gg,r.x,r.w,rsvOf(j)), (gg.fbar? this.legendRows(gg.fbar,r.x,r.w,rsvOf(j)) : 1)); };
    vs.forEach((g,i)=>{
      if(!g) return;                                          // 空の枠（図なし）
      const r=this.panelRect(i);
      if(g.placeholderK){                                     // 「エネルギーのグラフを閉じておく」が ON のときの K–t 図（E–t 図）の枠（クリックで開く）
        const P=new Painter(c); P.setView(1,0,0);
        P.jtext(r.x+2, r.y+13, g.title, {size:11.5,bold:true,col:"#31465e"});
        c.save(); c.strokeStyle="#e6eaef"; c.setLineDash([4,4]); c.strokeRect(r.x+44,r.y+34,r.w-54,r.h-50); c.restore();
        c.save(); c.fillStyle="rgba(255,255,255,.7)"; c.fillRect(r.x+44,r.y+34,r.w-54,r.h-50); c.restore();
        P.jtext(r.x+r.w/2, r.y+r.h/2+4, "▶ クリックで開く", {size:12,bold:true,col:"#5b6672",align:"center"});
        return;
      }
      const spec=(i===0 && g.fbar && this.showFbar)? g.fbar : g;   // F̄ を表示：同じ枠が F̄–t 図に切りかわる
      let rows=rowsOf(i); if(this.gTwo){ const j=(i%2===0? i+1 : i-1); rows=Math.max(rows, rowsOf(j)); }
      this.chart(c, r.x, r.y, r.w, r.h, spec, t, rsvOf(i), null, null, rows, i);
    });
  }
  /* 実際に出す図の並び（「エネルギーのグラフを閉じておく」のときは、K–t 図の枠を「クリックで開く」にたたむ。kOpen＝そのシムだけ開いた） */
  vspec(){ const hk=(GLOBAL.hideK && !this.sc.alwaysK && !this.kOpen); if(!hk) return this.gspec;
    return this.gspec.map(g=>((g && g.kind==="K")? {placeholderK:true, title:g.title} : g)); }
  /* クリックした場所が、たたんだ K–t 図の枠なら、その番号（ちがえば −1） */
  phAt(ev){ const rc=this.gcv.getBoundingClientRect(), px=ev.clientX-rc.left, py=ev.clientY-rc.top, vs=this.vspec();
    for(let i=0;i<vs.length;i++){ if(!vs[i] || !vs[i].placeholderK) continue; const r=this.panelRect(i);
      if(px>=r.x && px<=r.x+r.w && py>=r.y && py<=r.y+r.h) return i; } return -1; }
  /* グラフのドラッグ：中＝上下左右に動かす（横は全部の図で共有、縦はその図だけ）、左の目盛り＝縦の拡大縮小、下の目盛り＝横の拡大縮小 */
  /* グラフをドラッグで動かす。cv と rectOf を変えれば、別の canvas（⑤3 の K–t 図）にも同じ操作をつけられる */
  bindGraphDrag(cv, rectOf){
    cv=cv||this.gcv; rectOf=rectOf||((i)=>(i>=90? null : this.panelRect(i)));
    const redraw=()=>{ this.graphs(this.t);
      if(this.xfcv && this.def.extraFig) this.def.extraFig.draw(this.xfctx, this.xfW, this.def.extraFig.H, this, this.t); };
    let drag=null;
    const hit=(ev)=>{ const rc=cv.getBoundingClientRect(), px=ev.clientX-rc.left, py=ev.clientY-rc.top;
      for(let i=0;i<(this.gmaps||[]).length;i++){ const m=this.gmaps[i]; if(!m) continue; const r=rectOf(i); if(!r) continue;
        if(px<r.x||px>r.x+r.w||py<r.y||py>r.y+r.h) continue;
        const inX=(px>=m.L&&px<=m.R), inY=(py>=m.T&&py<=m.B);
        if(inX&&inY) return {i,m,kind:"pan",px,py};
        if(px<m.L&&inY) return {i,m,kind:"yzoom",px,py};
        if(py>m.B&&inX) return {i,m,kind:"xzoom",px,py};
      } return null; };
    cv.addEventListener("pointerdown",(ev)=>{ const h=hit(ev); if(!h) return; drag=h; drag.x0=[...(this.gx||[0,this.sc.tEnd])]; drag.y0=[h.m.mn,h.m.mx];
      cv.setPointerCapture(ev.pointerId); cv.style.cursor=(h.kind==="pan"?"grabbing":(h.kind==="yzoom"?"ns-resize":"ew-resize")); ev.preventDefault(); });
    cv.addEventListener("pointermove",(ev)=>{
      if(!drag){ const h=hit(ev); cv.style.cursor=(h? (h.kind==="pan"?"grab":(h.kind==="yzoom"?"ns-resize":"ew-resize")) : ((cv===this.gcv && this.phAt(ev)>=0)? "pointer" : "")); return; }
      const rc=cv.getBoundingClientRect(), px=ev.clientX-rc.left, py=ev.clientY-rc.top, m=drag.m, dx=px-drag.px, dy=py-drag.py;
      this.gview=this.gview||{};
      if(drag.kind==="pan"){ const kx=(drag.x0[1]-drag.x0[0])/(m.R-m.L), ky=(drag.y0[1]-drag.y0[0])/(m.B-m.T);
        this.gx=[drag.x0[0]-dx*kx, drag.x0[1]-dx*kx]; this.gview[drag.i]=[drag.y0[0]+dy*ky, drag.y0[1]+dy*ky]; }
      else if(drag.kind==="yzoom"){ const f=Math.exp(-dy/120), c0=(drag.y0[0]+drag.y0[1])/2, hh=(drag.y0[1]-drag.y0[0])/2/f; this.gview[drag.i]=[c0-hh,c0+hh]; }
      else { const f=Math.exp(dx/120), c0=(drag.x0[0]+drag.x0[1])/2, hh=(drag.x0[1]-drag.x0[0])/2/f; this.gx=[c0-hh,c0+hh]; }
      redraw(); });
    const up=()=>{ drag=null; cv.style.cursor=""; };
    cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
  }
  resetGraphView(){ this.gx=null; this.gview=null; this.graphs(this.t);
    if(this.xfcv && this.def.extraFig) this.def.extraFig.draw(this.xfctx, this.xfW, this.def.extraFig.H, this, this.t); }
  legendRows(g,x,w,rsv){
    const PJ=new Painter(this.gctx); PJ.setView(1,0,0);
    const L=x+44, RL=x+w-10-(rsv||0); let lrows=1, lxm=L+2;
    (g.series||[]).forEach(s=>{ const tw=PJ.jwidth(s.label,{size:10.5})+16; if(lxm+tw>RL-2){ lrows++; lxm=L+2; } lxm+=tw; });
    return lrows;
  }
  chart(c,x,y,w,h,g,t,rsv,bg,ov,lrowsMin,gi){
    const series=g.series||[]; bg=bg||[]; ov=ov||[];
    const L=x+44, R=x+w-10, RL=R-(rsv||0);
    const PJ=new Painter(c); PJ.setView(1,0,0);
    let lrows=Math.max(1,lrowsMin||1), lxm=L+2;
    { let n=1; series.forEach(s=>{ const tw=PJ.jwidth(s.label,{size:10.5})+16; if(lxm+tw>RL-2){ n++; lxm=L+2; } lxm+=tw; }); lrows=Math.max(lrows,n); }
    const T=y+26+lrows*13, B=y+h-16;
    let mn=Infinity,mx=-Infinity;
    series.concat(bg).concat(ov).forEach(s=>s.vals.forEach(v=>{ if(isFinite(v)){ mn=Math.min(mn,v); mx=Math.max(mx,v);} }));
    if(g.ymax!==undefined) mx=Math.max(mx,g.ymax);
    if(g.ymin!==undefined) mn=Math.min(mn,g.ymin);
    if(g.ylink){ mn=Math.min(mn,g.ylink[0]); mx=Math.max(mx,g.ylink[1]); }      // となりの図と同じスケール
    if(!isFinite(mn)){mn=0;mx=1;}
    /* 縦軸：必ず 0 をふくみ、きりのよい目盛り（1・2・5×10^k）に合わせて範囲を決める */
    mn=Math.min(mn,0); mx=Math.max(mx,0);
    if(mx-mn<1e-9){ mx=mn+1; }
    const dmn=mn, dmx=mx;
    let nr=niceRange(mn,mx,8); mn=nr.mn; mx=nr.mx; let ystep=nr.step;
    /* ★グラフの縦軸には「余裕」をつくる（第 20 回）
       データの最大値が枠の上端ぎりぎりだと、線が切れて見えてしまう。
       上端（下端）まで 0.55 目盛り以内にデータが来ていたら、目盛り 1 つぶん外へのばす。
       0 側の端（正の値しかない図の下端など）はのばさない。 */
    if(g.pad!==false){
      /* 上は「正の値がある」か「下に負の値がある」ときにのばす（値が 0 の線が枠の上端に乗ると見えない：第 21 回） */
      if((dmx>0 || dmn<0) && dmx>mx-ystep*0.55) mx+=ystep;
      if(dmn<0 && dmn<mn+ystep*0.55) mn-=ystep;
    }
    if(g.sym){ const a=Math.max(-mn,mx); mn=-a; mx=a; }          // 上下対称の目盛り（作用・反作用の F–t 図）
    const tE=this.sc.tEnd;
    /* ドラッグで動かした範囲があればそれを使う（横軸はグラフどうしで共有、縦軸はグラフごと） */
    const vw=(this.gview&&this.gview[gi])||null; if(vw){ mn=vw[0]; mx=vw[1]; }
    const xr=this.gx||[0,tE]; const xa=xr[0], xb=xr[1];
    const XX=(tt)=>L+(R-L)*(tt-xa)/(xb-xa), YY=(v)=>B-(B-T)*(v-mn)/(mx-mn);
    const map={XX,YY,L,R,T,B,tE,mn,mx};
    if(this.gmaps) this.gmaps[gi]={L,R,T,B,mn,mx,xa,xb};
    c.save();
    c.font='11px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    /* うすい目盛り線（縦・横） */
    if(vw||g.sym) ystep=niceRange(mn,mx,8).step;   // ドラッグ中・上下対称のときだけ目盛り幅を取り直す
    const xstep=niceStep(xb-xa,4);
    c.save(); c.fillStyle="#ffffff"; c.beginPath(); c.roundRect? c.roundRect(L,T,R-L,B-T,6) : c.rect(L,T,R-L,B-T); c.fill(); c.restore();   // グラフの面は白（右の列の紙の色から浮かせる：お試し）
    c.strokeStyle="#eef1f4"; c.lineWidth=1;
    for(let v=Math.ceil(mn/ystep-1e-9)*ystep; v<=mx+1e-9; v+=ystep){ const Y=YY(v); c.beginPath(); c.moveTo(L,Y); c.lineTo(R,Y); c.stroke(); }
    for(let v=Math.ceil(xa/xstep-1e-9)*xstep; v<=xb+1e-9; v+=xstep){ const X=XX(v); c.beginPath(); c.moveTo(X,T); c.lineTo(X,B); c.stroke(); }
    /* 外枠の線はやめる（白い面だけで区切る：お試し） */
    { const ttl=g.title+(g.unit? "　["+g.unit+"]":""), avail=RL-8-(x+2), tw=PJ.jwidth(ttl,{size:11.5,bold:true});
      PJ.jtext(x+2, y+9, ttl, {size:(tw>avail? Math.max(9,11.5*avail/tw) : 11.5),bold:true,col:"#31465e"}); }   // ボタンと重なるなら小さく
    c.font='11px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
    /* 軸は矢印（横軸 t は 0 の高さ、縦軸は t=0 の位置。ドラッグで 0 が枠の外に出たら枠の端に置く） */
    { const Y0=Math.min(B,Math.max(T,YY(0))), X0=Math.min(R,Math.max(L,XX(0))), PA=new Painter(c); PA.setView(1,0,0);
      PA.arrowRaw(L,Y0,(R-L)+9,0,"#5b6672",1.3,8); PA.arrowRaw(X0,B,0,-(B-T)-9,"#5b6672",1.3,8); }
    /* 目盛りの数字（縦は 0 をふくむきりのよい値、横は t） */
    const ydec=Math.max(0,-Math.floor(Math.log10(ystep)+1e-9)), xdec=Math.max(0,-Math.floor(Math.log10(xstep)+1e-9));
    c.fillStyle="#8b96a2"; c.textAlign="right"; c.font='10px KaTeX_Main, "Hiragino Kaku Gothic ProN",sans-serif';
    for(let v=Math.ceil(mn/ystep-1e-9)*ystep; v<=mx+1e-9; v+=ystep){ c.fillText(fmt(v,ydec),L-4,YY(v)+3); }
    c.textAlign="center";
    for(let v=Math.ceil(xa/xstep-1e-9)*xstep; v<=xb+1e-9; v+=xstep){ c.fillText(fmt(v,xdec)+(Math.abs(v-xb)<xstep*0.5?" s":""),XX(v),B+12); }
    /* 枠の外には描かない */
    c.save(); c.beginPath(); c.rect(L,T,R-L,B-T); c.clip();
    /* 曲線は「これまでに再生した時刻」まで描く（スタート前に答えを見せない） */
    const tShow=(this.started? Math.max(this.tMax||0,t)+1e-9 : -1);
    /* 平均の力の図では、うしろに「山」を斜線で描く */
    bg.forEach(s=>{
      c.save(); c.beginPath(); let first=true, lastX=XX(0);
      this.ts.forEach((tt,i)=>{ if(tt>tShow) return; const X=XX(tt),Y=YY(s.vals[i]); lastX=X; if(first){ c.moveTo(X,YY(0)); c.lineTo(X,Y); first=false; } else c.lineTo(X,Y); });
      c.lineTo(lastX,YY(0)); c.closePath(); c.clip();
      c.strokeStyle=s.col; c.globalAlpha=0.55; c.lineWidth=1;
      for(let X=L-(B-T); X<R; X+=6){ c.beginPath(); c.moveTo(X,B); c.lineTo(X+(B-T),T); c.stroke(); }
      c.restore();
      c.beginPath(); c.strokeStyle=s.col; c.lineWidth=1.2; c.setLineDash([]); c.globalAlpha=0.8;
      this.ts.forEach((tt,i)=>{ if(tt>tShow) return; const X=XX(tt),Y=YY(s.vals[i]); i?c.lineTo(X,Y):c.moveTo(X,Y); });
      c.stroke(); c.globalAlpha=1;
    });
    /* 塗り（山の面積など） */
    series.forEach(s=>{ if(!s.fill) return;
      c.beginPath(); let first=true, lastX=XX(0);
      this.ts.forEach((tt,i)=>{ if(tt>tShow) return; const X=XX(tt),Y=YY(s.vals[i]); lastX=X; if(first){ c.moveTo(X,YY(0)); c.lineTo(X,Y); first=false; } else c.lineTo(X,Y); });
      c.lineTo(lastX,YY(0)); c.closePath(); c.fillStyle=s.fillCol||"rgba(230,0,126,.13)"; c.fill();
    });
    /* 系列（和の太い線も、ずらさずに正しい高さに描く） */
    const ord=series.slice().sort((a,b)=>(b.thick?1:0)-(a.thick?1:0));
    ord.forEach(s=>{
      const dy=0;
      c.beginPath(); c.strokeStyle=s.col; c.lineWidth=s.thick?3.2:1.9;
      if(s.dash) c.setLineDash(s.dash); else c.setLineDash([]);
      this.ts.forEach((tt,i)=>{ if(tt>tShow) return; const X=XX(tt),Y=YY(s.vals[i])+dy; i?c.lineTo(X,Y):c.moveTo(X,Y); });
      c.stroke(); c.setLineDash([]);
    });
    /* 「F̄ を表示」：F–t 図の上に平均の力の長方形（破線）を重ねる */
    ov.forEach(s=>{
      c.save(); c.strokeStyle=s.col; c.setLineDash([5,4]); c.lineWidth=1.6; c.beginPath();
      this.ts.forEach((tt,i)=>{ if(tt>tShow) return; const X=XX(tt),Y=YY(s.vals[i]); i?c.lineTo(X,Y):c.moveTo(X,Y); });
      c.stroke(); c.restore();
    });
    /* 平均の力の高さに破線 */
    const avgs=[]; series.concat(ov).forEach(s=>{ if(!s.avg || tShow<0) return; let v=0; s.vals.forEach(q=>{ if(Math.abs(q)>Math.abs(v)) v=q; }); if(Math.abs(v)<1e-9) return;
      const Y=YY(v); avgs.push({Y,v,col:s.col}); c.save(); c.strokeStyle=s.col; c.setLineDash([4,3]); c.lineWidth=1; c.beginPath(); c.moveTo(L,Y); c.lineTo(R,Y); c.stroke(); c.restore(); });
    c.restore();                                              // ここまで枠の中だけ
    /* 注記（Δt の幅・段差・文） */
    if(g.annot) g.annot(c,map,t,this.started && tShow>=tE-1e-6,this);
    /* F̄ の文字は山のすぐ右（Δt の範囲＝map.occ の右）。注記と重ならない */
    avgs.forEach(a=>{ const X=(map.occ? Math.min(map.occ[1]-6, R-16) : L+8), Y=a.Y, v=a.v;
      const P=new Painter(c); P.setView(1,0,0); P.mtext(X,Y+(v>0?-9:9),"F",{col:a.col,size:12.5,align:"left"});
      c.save(); c.strokeStyle=a.col; c.lineWidth=1.2; c.beginPath(); c.moveTo(X,Y+(v>0?-17:1)); c.lineTo(X+9,Y+(v>0?-17:1)); c.stroke(); c.restore(); });
    /* 現在時刻マーカー（枠の中だけ） */
    const i=clamp(Math.round(t/tE*(this.ts.length-1)),0,this.ts.length-1);
    c.save(); c.beginPath(); c.rect(L-6,T-6,R-L+12,B-T+12); c.clip();
    c.strokeStyle="#e07b18"; c.lineWidth=1.4; c.beginPath(); c.moveTo(XX(t),T); c.lineTo(XX(t),B); c.stroke();
    series.forEach(s=>{ const dy=0;
      c.beginPath(); c.fillStyle=s.col; c.arc(XX(t),YY(s.vals[i])+dy,s.thick?5:4.2,0,7); c.fill();
      c.strokeStyle="#fff"; c.lineWidth=1.6; c.stroke(); });
    c.restore();
    /* 凡例 */
    let lx=L+2, ly=y+29;
    series.forEach(s=>{
      const tw=PJ.jwidth(s.label,{size:10.5})+16;
      if(lx+tw>RL-2){ lx=L+4; ly+=13; }
      c.strokeStyle=s.col; c.lineWidth=s.thick?2.8:1.5;
      if(s.dash)c.setLineDash(s.dash);
      c.beginPath(); c.moveTo(lx,ly-3); c.lineTo(lx+11,ly-3); c.stroke(); c.setLineDash([]);
      PJ.jtext(lx+14,ly-4,s.label,{size:10.5,col:"#5b6672"});
      lx+=tw;
    });
    c.restore();
  }
}

/* ---- グラフの注記に使う小さな部品 ---- */
/* 接触時間 Δt の幅：2 本の破線と両矢印 */
function gDt(c,m,t0,t1,label,yFrac){
  const X0=m.XX(t0), X1=m.XX(t1), Y=m.T+(m.B-m.T)*(yFrac===undefined?0.30:yFrac);
  m.occ=[X0-16,X1+16];                                       // 山のある範囲（注記はここを避ける）
  c.save(); c.strokeStyle="#c2700f"; c.setLineDash([3,3]); c.lineWidth=1;
  c.beginPath(); c.moveTo(X0,m.T); c.lineTo(X0,m.B); c.moveTo(X1,m.T); c.lineTo(X1,m.B); c.stroke(); c.setLineDash([]);
  c.restore();
  const P=new Painter(c); P.setView(1,0,0); P.ticksOn(); P._recs=null;
  const gap=X1-X0;
  if(gap>=14){ P.arrowRaw(X0,Y,gap,0,"#c2700f",1.3,6); P.arrowRaw(X1,Y,-gap,0,"#c2700f",1.3,6); }
  else { P.arrowRaw(X0-14,Y,14,0,"#c2700f",1.3,6); P.arrowRaw(X1+14,Y,-14,0,"#c2700f",1.3,6); }
  { const lab=label||"$Δt$", w=P.jwidth(lab,{size:11.5,bold:true});                     // 白い下地（山の上でも読めるように）。記号は $…$ で数式に
    c.save(); c.fillStyle="rgba(255,255,255,.85)"; c.fillRect((X0+X1)/2-w/2-3, Y-11-7, w+6, 14); c.restore();
    P.jtext((X0+X1)/2, Y-11, lab, {col:"#c2700f", size:11.5, bold:true, align:"center"}); }
}
/* 段差の高さ（縦の両矢印＋ラベル） */
function gStep(c,m,tx,y0,y1,label,col,dx){
  const X=m.XX(tx)+(dx||10), Y0=m.YY(y0), Y1=m.YY(y1);
  if(Math.abs(Y1-Y0)<3) return;
  const P=new Painter(c); P.setView(1,0,0);
  P.arrowRaw(X,Y0,0,Y1-Y0,col||COL.J,1.5,7); P.arrowRaw(X,Y1,0,Y0-Y1,col||COL.J,1.5,7);
  c.save(); c.strokeStyle=col||COL.J; c.setLineDash([2,3]); c.lineWidth=1;
  c.beginPath(); c.moveTo(m.XX(tx),Y0); c.lineTo(X,Y0); c.moveTo(m.XX(tx),Y1); c.lineTo(X,Y1); c.stroke(); c.restore();
  P.jtext(X+6,(Y0+Y1)/2,label,{col:col||COL.J,size:11.5,bold:true,align:"left"});
}
/* グラフの中の文（右下 or 指定位置） */
function gNote(c,m,lines,col,where){
  const P=new Painter(c); P.setView(1,0,0);
  const arr=Array.isArray(lines)?lines:[lines];
  where=where||"br";
  let right=(where==="tr"||where==="br");
  const wmax=Math.max.apply(null, arr.map(s=>P.jwidth(s,{size:11,bold:true})));
  /* 山（Δt の範囲）と重ならない幅に、文字を小さくして入れる。それでも入らなければ、広い方の側に移す */
  const availOf=(r)=>(m.occ? (r? m.R-6-(m.occ[1]) : m.occ[0]-(m.L+6)) : (m.R-m.L-12));
  let avail=availOf(right);
  if(m.occ && wmax*8.5/11>avail && availOf(!right)>avail){ right=!right; avail=availOf(right); where=(where[0]==="t"?"t":(where[0]==="b"?"b":"m"))+(right?"r":"l"); }
  let size=11;
  if(wmax>avail) size=Math.max(8.5, 11*avail/wmax);
  const o={size:size,bold:true,col:col||"#c2700f"}, lh=size+2;
  if(where==="tl"){ arr.forEach((s,i)=>P.jtext(m.L+6,m.T+10+i*lh,s,Object.assign({align:"left"},o))); }
  else if(where==="tr"){ arr.forEach((s,i)=>P.jtext(m.R-6,m.T+10+i*lh,s,Object.assign({align:"right"},o))); }
  else if(where==="bl"){ arr.forEach((s,i)=>P.jtext(m.L+6,m.B-10-(arr.length-1-i)*lh,s,Object.assign({align:"left"},o))); }
  else if(where==="mr"||where==="ml"){ const y0=(m.T+m.B)/2-(arr.length-1)*lh/2;                       // 縦の中央
    arr.forEach((s,i)=>P.jtext(where==="mr"? m.R-6 : m.L+6, y0+i*lh, s, Object.assign({align:(where==="mr"?"right":"left")},o))); }
  else { arr.forEach((s,i)=>P.jtext(m.R-6,m.B-10-(arr.length-1-i)*lh,s,Object.assign({align:"right"},o))); }
}
/* 接触中の力の形（すそが平らな釣り鐘型：1−cos）。J=力積、DT=接触時間、tau=接触開始からの時間。山の高さは平均の 2 倍 */
function bumpF(J,DT,tau){ if(tau<0||tau>DT) return 0; return (J/DT)*(1-Math.cos(2*Math.PI*tau/DT)); }
/* 山の面積の途中までの値（速度の変化に使う）：∫0^tau F dt = (J/Δt)(τ − (Δt/2π) sin(2πτ/Δt)) */
function bumpJ(J,DT,tau){ if(tau<=0) return 0; if(tau>=DT) return J; return (J/DT)*(tau-(DT/(2*Math.PI))*Math.sin(2*Math.PI*tau/DT)); }
/* bumpJ(1,DT,τ)（0→1 の割合）をさらに時間で積分したもの（接触中の位置に使う） */
function bumpJI(DT,tau){ if(tau<=0) return 0; if(tau>=DT) return DT/2; return tau*tau/(2*DT)+(DT/(4*Math.PI*Math.PI))*(Math.cos(2*Math.PI*tau/DT)-1); }

/* セクション定義の登録先（id → def）とモードの一覧 */
const DEFS = {};
const MODES = [];
/* ベクトル図・立式で使う色つき TeX */
const TC = (col, tex) => '\\textcolor{'+col+'}{'+tex+'}';
const T_MV  = TC(COL.p, 'm\\vec{v}'), T_MVp = TC(COL.p, "m\\vec{v}'"), T_J = TC(COL.J, '\\vec{F}\\Delta t');
/* 一直線上の運動の式では矢印を付けない（千葉さんの指示） */
const T1_MV = TC(COL.p, 'mv'), T1_MVp = TC(COL.p, "mv'"), T1_J = TC(COL.J, 'F\\Delta t');

