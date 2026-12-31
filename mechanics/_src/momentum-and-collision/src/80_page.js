/* ===== 80_page.js ===== */
/* =========================================================================
   Part 4 : ページ組み立て（タブ・セクション・アンカー・矢印の定義・検算）
   ========================================================================= */
MODES.push(
  {id:"m1", name:"運動量と力積の関係",   secs:["m1s1","m1s2"],
   lead:"物体が力積 $\\vec{F}\\Delta t$ を受けると、運動量 $m\\vec{v}$ がその分だけ変わる：$m\\vec{v}+\\vec{F}\\Delta t=m\\vec{v}'$。"},
  {id:"m2", name:"運動量の保存",         secs:["m2s1","m2s2","m2s3","m2s4"],
   lead:"$m_Av_A+m_Bv_B=m_Av_A'+m_Bv_B'$。2 物体が受ける力積は大きさが同じで向きが逆（作用・反作用）。よって、運動量の和は変わらない。これを直線上、平面上で確かめる。運動量変化と力積の関係から運動量保存則が導かれることを理解しよう。"},
  {id:"m3", name:"反発係数",             secs:["m3s1","m3s2","m3s3"],
   lead:"反発係数 $e$ ＝（衝突後の相対的速さ）÷（衝突前の相対的速さ）。1 物体、斜め衝突、2 物体のそれぞれで定義を確認する。"},
  {id:"m4", name:"2物体の衝突（様々なe）", secs:["m4s1","m4s2","m4s3","m4s4"],
   modeVars:[{k:"e", label:"反発係数 $e$", min:0, max:1, step:0.1, def:1, dec:1, ticks:["$e=0$","$e=0.5$","$e=1$"],
     presets:[{label:"$e=0$（完全非弾性衝突）",v:0},{label:"$e=0.5$（非弾性衝突）",v:0.5},{label:"$e=1$（完全弾性衝突）",v:1}]}],
   lead:"同じ初期条件のまま $e$ だけを変える。運動量の和は変わらないが、運動エネルギーは $e$ が小さいほど減る。"},
  {id:"m5", name:"「衝突」で覚えておくべき5つのこと", secs:["m5s1","m5s2","m5s3","m5s41","m5s42","m5s5"],
   lead:"衝突の問題で「これだけは覚えておく」5 つ。どれも<b>成り立つ条件（質量・反発係数）とセットで</b>覚えること。条件がちがえば成り立たない。"},
  {id:"m6", name:"2物体の衝突 ～入試レベル～", secs:["m6sR","m6sW","m6s1","m6s2","m6s3","m6s4"],
   lead:"ロケットの分離・台の上を走るラジコンカー・分裂・摩擦のある板・ばね付き物体・動く斜め台。どれも「内力だけ」なら運動量の和は保存する。"}
);

const SIM_BY_ID = {};
const MODE_BUILT = {};

const QUIZ_HTML='<p class="quizlink">このページを最後まで理解したら、確認のために<a href="https://physics-chiba.github.io/physics-site/mechanics/conservation-quiz-basic.html" target="_blank" rel="noopener">クイズ</a>に挑戦してみよう。</p>';
function buildPage(){
  const wrap=document.getElementById("wrap");
  let h="";
  const CIRC="①②③④⑤⑥⑦⑧⑨";
  /* ===== ヒーロー（デザイン試作）：題名・リード・コンテンツ一覧・全体スイッチ・衝突のステージ ===== */
  const EN=["Momentum &amp; Impulse","Conservation of Momentum","Coefficient of Restitution","Collisions from e = 0 to 1","Five Things to Remember","Exam-Level Problems"];
  document.getElementById("hero").innerHTML=`
    <div class="hero-in">
      <div class="hero-top">
        <nav class="crumbs" aria-label="現在地"><a class="crumb-home" href="${SITE_HOME}" title="楽楽（らくらく）高校物理のトップページへ"><svg class="atom" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#3ea0e0" stroke-width="2"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#7b5bd6" stroke-width="2" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#e07b18" stroke-width="2" transform="rotate(120 16 16)"/><circle cx="16" cy="16" r="3.6" fill="#5aa7ff"/></svg><span>楽楽（らくらく）高校物理</span></a><span class="cs" aria-hidden="true">/</span><a class="crumb" href="${SITE_HOME}#sec-mechanics">力学</a><span class="cs" aria-hidden="true">/</span><span class="crumb now" aria-current="page">運動量と力積</span><span class="kdot"></span><span class="en">Momentum, Impulse &amp; Collision</span></nav>
        <div class="topbtns" role="group" aria-label="ページ全体の表示"><button id="btnEq" type="button"></button><button id="btnKt" type="button"></button></div>
      </div>
      <h1 class="hero-title"><span class="t1"><span class="nb">運動量変化と</span><span class="nb">力積の関係</span></span><span class="t2">〜「衝突」を理解するために〜</span></h1>
      <div class="introrow">
        <p class="lead2">運動量（運動の勢い）は、どうやれば変わるか？　衝突の際に保存されるものは何か？　キーワードは「お互いに内力を及ぼすとき」です。</p>
        <button id="bToc" class="tocbtn" type="button" aria-haspopup="true" aria-expanded="false"><span class="ti" aria-hidden="true"></span>コンテンツ一覧</button>
      </div>
      <div id="tocpanel" class="tocpanel" hidden></div>
      <figure class="stage" aria-label="2 つの物体の衝突。運動量の和は衝突の前後で変わらない">
        <canvas id="heroCv"></canvas>
        <figcaption class="stagecap"><span class="live" aria-hidden="true"></span><span class="sct">A（質量 $m$）が、静止している B（質量 $2m$）に衝突する。反発係数 $e$ が変わっても、運動量の和 $p_A+p_B$ は衝突の前後で変わらない。</span>
          <span class="stagectl" role="group" aria-label="反発係数 e をえらぶ"><span class="sl-l">$e$</span><button type="button" data-e="auto" aria-pressed="true">自動</button><button type="button" data-e="1" aria-pressed="false">1</button><button type="button" data-e="0.5" aria-pressed="false">0.5</button><button type="button" data-e="0" aria-pressed="false">0</button><span class="sep" aria-hidden="true"></span><button type="button" class="slow" aria-pressed="false" title="ゆっくり再生">🐢 スロー</button><button type="button" class="pp" aria-label="一時停止"><i></i></button></span></figcaption>
      </figure>
      <ol class="ideas">
        <li><a href="#m1"><span class="in" aria-label="①"><b>1</b></span><span class="ie">$m\\vec{v}+\\vec{F}\\Delta t=m\\vec{v}'$</span><span class="ij">運動量の変化 ＝ 力積</span><span class="ia" aria-hidden="true">→</span></a></li>
        <li><a href="#m2"><span class="in" aria-label="②"><b>2</b></span><span class="ie">$m_Av_A+m_Bv_B=m_Av_A'+m_Bv_B'$</span><span class="ij">内力だけなら、運動量の和は保存</span><span class="ia" aria-hidden="true">→</span></a></li>
        <li><a href="#m3"><span class="in" aria-label="③"><b>3</b></span><span class="ie">$e=-\\dfrac{v_A'-v_B'}{v_A-v_B}$</span><span class="ij">反発係数 ＝ 離れる速さ ÷ 近づく速さ</span><span class="ia" aria-hidden="true">→</span></a></li>
      </ol>
    </div>`;
  document.getElementById("tabs").innerHTML=`<div class="tabs-in"><div class="navsite"><a class="navhome" href="${SITE_HOME}" aria-label="ホーム（楽楽高校物理のトップページ）" title="ホーム（楽楽高校物理のトップページ）"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.8 12 4l8.5 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></a><button class="navpages" id="bPages" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="siteDrawer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor"/></svg><span>ページ一覧</span></button></div>`+MODES.map((m,i)=>`<button class="tab" type="button" data-mode="${m.id}"><span class="tn">${CIRC[i]}</span><span class="tl">${m.name}</span></button>`).join("")+`</div><span class="tprog" aria-hidden="true"></span>`;
  MODES.forEach((m,i)=>{
    h+=`<section class="mode" id="${m.id}">
      <header class="modehead"><div class="mh-num" aria-hidden="true"><span>${i+1}</span></div><div class="mh-body"><p class="mh-en">Chapter ${String(i+1).padStart(2,"0")} — ${EN[i]}</p><h2><span class="mh-c">${CIRC[i]}</span>${m.name}</h2><p class="mh-lead">${m.lead}</p>${(m.id==="m4"||m.id==="m6")? QUIZ_HTML : ""}</div></header>
      <div class="seclinks">`+m.secs.filter(s=>DEFS[s]).map(s=>`<a href="#${(i+1)+"-"+DEFS[s].num}">${CIRC[i]}-${DEFS[s].num}　${DEFS[s].short||DEFS[s].title}</a>`).join("")+`</div>
      <div class="modebar" id="mbar_${m.id}"></div>`;
    m.secs.forEach(sid=>{
      const d=DEFS[sid]; if(!d) return;
      if(d.grid){                                            // 2×2：パターンごとのコマ（グラフなし）
        h+=`<article class="sec grid4" id="${sid}"><div class="sL">
          <div class="sechead"><span class="secnum">${CIRC[i]}-${d.num}</span><h2>${d.title}</h2></div>
          <div class="secdesc descrow"><div>${d.desc||""}</div>${d.deschint? `<div class="deschint">${d.deschint}</div>` : ""}</div>
          <div class="cells">`+d.patterns.map((p,k)=>`<div class="gcell"><div class="cellhead">${p.label}</div><div class="simhost" id="simL_${sid}_${k}"></div></div>`).join("")+`</div>
        </div></article>`;
        return;
      }
      h+=`<article class="sec${d.layout==="memo"?" memo":""}${d.high?" high":""}" id="${sid}">
        <div class="sL">
          <div class="sechead"><span class="secnum">${CIRC[i]}-${d.num}</span><h2>${d.title}</h2></div>
          <div class="secdesc">${d.desc||""}</div>
          <div class="simhost" id="simL_${sid}"></div>
        </div>
        <div class="sR" id="simR_${sid}"></div>
      </article>`;
    });
    h+=`</section>`;
  });
  /* ページ下の注意の箱（第 40 回：「グラフの操作」の説明は千葉さんの指示で削除。注意だけ残す） */
  h+=`<div class="gnote">
    <p class="gh"><b>注意：</b></p>
    <ul>
      <li>接触時間 $\\Delta t$ は本来もっと短い（ボールとバットなら 1/1000 秒ほど）のですが、この教材では何が起きているかが分かるように長めにとっています。</li>
      <li>どの図も、はじめは<b>2 物体が互いに及ぼし合う力（内力）だけ</b>を表示しています。タブの下の「2物体間の力だけを表示」のスイッチを OFF にすると、重力・垂直抗力なども出ます（糸の張力など、図によってはまだ省略しているものもあります）。</li>
    </ul></div>`;
  h+=`<div class="card purpose" style="margin-top:6px">
    <p class="lead">【目的】</p>
    <ol>
      <li>物体が力積 $\\vec{F}\\Delta t$ を受けると、運動量 $m\\vec{v}$ がその分だけ変わる（$m\\vec{v}+\\vec{F}\\Delta t=m\\vec{v}'$）ことを、F–t 図の山の面積とベクトル図で理解する。</li>
      <li>平面上では、運動量の変化がベクトルの引き算（三角形）になることを作図で納得する。</li>
      <li>反発係数 $e$ の意味を、壁・床（斜めの衝突）・2 物体のそれぞれで、速度の成分から理解する。</li>
      <li>2 物体の衝突では、作用・反作用の力積が打ち消し合うので<b>運動量の和が保存する</b>こと、$e\\lt 1$ なら<b>運動エネルギーだけが減る</b>ことを確かめる。</li>
    </ol>
    ${QUIZ_HTML}
  </div>`;
  h+=`<div class="pagenav"><a class="navtop" href="#top">▲ このページの一番上に移動</a></div>`;
  h+=`<footer>高校物理　運動量変化と力積の関係～「衝突」を理解するために～　／　単一 HTML・オフライン動作</footer>`;
  wrap.innerHTML=h;
  document.title="運動量変化と力積の関係～「衝突」を理解するために～";
  setupGlobalButtons();
  wrap.querySelectorAll(".purpose,.modehead,.secdesc,.sechead h2,.seclinks a,.cellhead,.gnote").forEach(el=>{ el.innerHTML=mathify(el.innerHTML); });
  document.querySelectorAll("#hero .ideas .ie, #hero .stagecap .sct, #hero .stagectl .sl-l").forEach(el=>{ el.innerHTML=mathify(el.innerHTML); });
  MODES.forEach(m=>{ m.secs.forEach(sid=>{ if(DEFS[sid]) DEFS[sid].mode=m.id; }); buildModeBar(m); });
  buildToc();

  document.querySelectorAll("#tabs .tab").forEach(b=>{
    /* タブを押したら一気に上へ（ゆっくりスクロールすると、下から画面が流れてきて目が回る：第 20 回） */
    b.addEventListener("click",()=>{ activateMode(b.dataset.mode); history.replaceState(null,"","#"+b.dataset.mode); window.scrollTo({top:Math.min(window.pageYOffset, contentTop()),behavior:"auto"}); });
  });
  window.addEventListener("hashchange",()=>gotoHash());
  gotoHash(true);
  document.fonts.ready.then(()=>{ SIMS.forEach(s=>s.draw()); });
}

/* タブの見出しの下の共有の操作：共有の変数（モード 4 の e）／全ての力を表示／速度を表示／記号を隠す */
function buildModeBar(m){
  const bar=document.getElementById("mbar_"+m.id); if(!bar) return;
  const ms=modeState(m.id);
  (m.modeVars||[]).forEach(vd=>{ ms.vars[vd.k]=vd.def; });
  const simsOf=()=>SIMS.filter(s=>s.def.mode===m.id);
  if(m.modeVars&&m.modeVars.length){
    const vb=document.createElement("div"); vb.className="varbox"; bar.appendChild(vb);
    m.modeVars.forEach(vd=>{
      let inp=null, val=null, pbs=[];
      const setV=(x)=>{ ms.vars[vd.k]=x; if(inp){ inp.value=String(x); val.textContent=fmt(x,vd.dec===undefined?1:vd.dec)+(vd.unit?" "+vd.unit:""); }
        pbs.forEach(b=>{ const on=Math.abs(b._v-x)<1e-9; b.classList.toggle("warm",on); b.classList.toggle("pt",!on); });
        simsOf().forEach(sm=>sm.rebuild()); };
      if(vd.presets){                                            // e=0／0.5／1 のオレンジのボタン（スライドバーの左上）
        const pr=document.createElement("div"); pr.className="presets"; vb.appendChild(pr);
        pbs=vd.presets.map(p=>{ const b=document.createElement("button"); b.className="tiny pt"; b.innerHTML=mathify(p.label); b._v=p.v;
          b.addEventListener("click",()=>setV(p.v)); pr.appendChild(b); return b; });
        vd._setV=setV;
      }
      const row=document.createElement("div"); row.className="vrow";
      const lab=document.createElement("span"); lab.className="vl"; lab.innerHTML=mathify(vd.label); row.appendChild(lab);
      inp=document.createElement("input"); inp.type="range"; inp.min=String(vd.min); inp.max=String(vd.max); inp.step=String(vd.step); inp.value=String(vd.def);
      val=document.createElement("span"); val.className="vv"; val.textContent=fmt(vd.def,vd.dec===undefined?1:vd.dec)+(vd.unit?" "+vd.unit:"");
      inp.addEventListener("input",()=>{ setV(parseFloat(inp.value)); });
      pbs.forEach(b=>{ const on=Math.abs(b._v-vd.def)<1e-9; b.classList.toggle("warm",on); b.classList.toggle("pt",!on); });
      /* スライドバーだけでなく、−／＋ の上下ボタンでも 1 目盛りずつ変えられる（第 20 回） */
      const nudge=(d)=>setV(Math.min(vd.max,Math.max(vd.min,+(ms.vars[vd.k]+d*vd.step).toFixed(6))));
      const dn=document.createElement("button"); dn.className="tiny nudge"; dn.textContent="−"; dn.title="1 目盛り小さく"; dn.addEventListener("click",()=>nudge(-1));
      const up=document.createElement("button"); up.className="tiny nudge"; up.textContent="＋"; up.title="1 目盛り大きく"; up.addEventListener("click",()=>nudge(+1));
      row.appendChild(inp); row.appendChild(dn); row.appendChild(val); row.appendChild(up); vb.appendChild(row);
      if(vd.ticks){ const tr=document.createElement("div"); tr.className="vrow ticks"; tr.innerHTML=vd.ticks.map(tk=>'<span>'+mathify(tk)+'</span>').join(""); vb.appendChild(tr); }
      ms._inputs=ms._inputs||{}; ms._inputs[vd.k]=inp;
    });
  }
  const lbl=document.createElement("span"); lbl.className="lbl"; lbl.textContent="表示："; bar.appendChild(lbl);
  /* チェックボックス（白・塗りつぶしなし）。key の値と「チェック」の対応は inv で反転できる */
  const mk=(txt,key,inv)=>{ const lab=document.createElement("label"); lab.className="chk";
    const cb=document.createElement("input"); cb.type="checkbox"; cb.checked=inv? !ms[key] : !!ms[key];
    cb.addEventListener("change",()=>{ ms[key]=inv? !cb.checked : cb.checked; simsOf().forEach(sm=>{ sm.draw(); sm.forceNote&&sm.forceNote(); }); });
    lab.appendChild(cb); lab.appendChild(document.createTextNode(" "+txt)); bar.appendChild(lab); return cb; };
  /* 「全て p–t グラフ」のスイッチは廃止（v–t 図と p–t 図を最初から並べる：第 35 回） */
  if(!m.noForceBtn) mk("2物体間の力だけを表示","showF",true);
  mk("速度を表示","showV",false);
  mk("記号を隠す","showLab",true);
}

/* ---- 右上の緑のボタン（式・考え方エリア／K–t 図）とアドレス（?eq=open&kt=open） ---- */
function readUrlState(){
  const q=new URLSearchParams(location.search);
  if(q.get("eq")==="open") GLOBAL.hideEq=false; if(q.get("eq")==="closed") GLOBAL.hideEq=true;
  if(q.get("kt")==="open") GLOBAL.hideK=false; if(q.get("kt")==="closed") GLOBAL.hideK=true;
}
function setUrlState(){
  const q=new URLSearchParams(location.search);
  q.set("eq",GLOBAL.hideEq?"closed":"open"); q.set("kt",GLOBAL.hideK?"closed":"open"); q.delete("allp");
  history.replaceState(null,"","?"+q.toString()+location.hash);
}
function syncGlobalButtons(){
  const bE=document.getElementById("btnEq"), bK=document.getElementById("btnKt");
  /* スイッチの形（デザイン試作）：つまみ＋文字。ON／OFF は aria-pressed と文字の両方で示す */
  const sw=(b,label,on)=>{ b.innerHTML='<span class="sw" aria-hidden="true"><i></i></span><span class="swl">'+label+'</span><span class="swv">'+(on?"ON":"OFF")+'</span>';
    b.setAttribute("aria-pressed",on?"true":"false"); b.classList.toggle("off",!on); };
  sw(bE,"式・考え方エリアを閉じておく",GLOBAL.hideEq);       // 第 35 回：「閉じる」→「閉じておく」（たたんでおくだけで、クリックで開ける）
  sw(bK,"エネルギーのグラフを閉じておく",GLOBAL.hideK);   // 第 36 回：K–t 図と E–t 図の両方をまとめて扱うので「エネルギーのグラフ」
}
function setupGlobalButtons(){
  const bE=document.getElementById("btnEq"), bK=document.getElementById("btnKt");
  /* スイッチを押したら、シムごとに開いていた分もいったんリセットする */
  bE.addEventListener("click",()=>{ GLOBAL.hideEq=!GLOBAL.hideEq; syncGlobalButtons(); setUrlState(); SIMS.forEach(s=>{ s.openEq=false; s.openNt=false; s.applyHide(); }); });
  bK.addEventListener("click",()=>{ GLOBAL.hideK=!GLOBAL.hideK; syncGlobalButtons(); setUrlState(); SIMS.forEach(s=>{ s.kOpen=false; s.applyGlobal(); }); });
  syncGlobalButtons(); setUrlState();
  /* 開いた瞬間の案内 */
  const lines=[]; if(GLOBAL.hideEq) lines.push("<b>式・考え方エリアはたたんであります。</b>各シミュレーションの「▶ 立式を見る」「▶ ＜考え方＞を見る」をクリックすると開きます。全部開きたいときは、ページ上部のスイッチ「式・考え方エリアを閉じておく」を OFF にしよう。");
  if(GLOBAL.hideK) lines.push("<b>エネルギーのグラフ（K–t 図・E–t 図）はたたんであります。</b>グラフの「▶ クリックで開く」を押すと開きます。全部開きたいときは、ページ上部のスイッチ「エネルギーのグラフを閉じておく」を OFF にしよう。");
  if(lines.length){
    const bg=document.createElement("div"); bg.className="notice-bg"; const n=document.createElement("div"); n.className="notice";
    n.innerHTML=lines.join("<br>")+'<button class="cls">OK（閉じる）</button>'; document.body.appendChild(bg); document.body.appendChild(n);
    const close=()=>{ bg.remove(); n.remove(); }; bg.addEventListener("click",close); n.querySelector(".cls").addEventListener("click",close);
  }
}
function activateMode(id){
  const m=MODES.find(x=>x.id===id); if(!m) return;
  document.querySelectorAll("#tabs .tab").forEach(b=>b.classList.toggle("on",b.dataset.mode===id));
  document.querySelectorAll(".mode").forEach(s=>s.classList.toggle("on",s.id===id));
  SIMS.forEach(s=>{ if(s.def.mode!==id && s.playing){ s.playing=false; s.smEnd=undefined; s.syncPlayLabel(); } });   // 他のタブへ行ったら動いているシムは止める
  { let ch=false;
    if((id==="m4"||id==="m5"||id==="m6") && GLOBAL.hideK){ GLOBAL.hideK=false; ch=true; }   // 4・5・6 では K–t 図を開く（以後は開いたまま）
    if((id==="m3"||id==="m6") && !GLOBAL.hideEq){ GLOBAL.hideEq=true; ch=true; }        // 3・6 では式・考え方エリアを閉じる
    if(ch){ syncGlobalButtons(); setUrlState(); SIMS.forEach(s=>s.applyGlobal()); } }
  if(!MODE_BUILT[id]){
    MODE_BUILT[id]=1;
    m.secs.forEach(sid=>{ const d=DEFS[sid]; if(!d) return;
      if(d.grid){
        d.patterns.forEach((p,k)=>{
          const cd=Object.assign({}, d, {id:sid+"_"+k, patterns:null, fixed:p.set, hideAssume:k>0});
          const s=new Sim(document.getElementById("simL_"+sid+"_"+k), null, cd);
          SIM_BY_ID[sid+"_"+k]=s; if(k===0) SIM_BY_ID[sid]=s; });
        return;
      }
      SIM_BY_ID[sid]=new Sim(document.getElementById("simL_"+sid), document.getElementById("simR_"+sid), d); });
  } else {
    SIMS.filter(s=>s.def.mode===id).forEach(s=>{ s.resize(); s.draw(); });
  }
}
/* =========================================================================
   アドレス（第 24 回）
   ・セクション ＝ 「#モード番号-セクション番号」。セクション番号は画面に出ている番号
     （⑤の 4-1・4-2 はそのまま `#5-4-1`・`#5-4-2`）。
   ・モードだけなら `#m1`（前からの書き方）。古い `#m1s1` の形も読める。
   ========================================================================= */
const hasDef=(k)=>Object.prototype.hasOwnProperty.call(DEFS,k);
function modeNoOf(mid){ return MODES.findIndex(m=>m.id===mid)+1; }
function addrOf(sid){                                   // "m5s41" → "5-4-1"
  const m=MODES.find(x=>x.secs.indexOf(sid)>=0); if(!m||!hasDef(sid)) return sid;
  return modeNoOf(m.id)+"-"+DEFS[sid].num;
}
function parseHash(h){
  h=String(h||"").replace("#","");
  const cut=h.search(/[!?]/); if(cut>=0) h=h.slice(0,cut);
  const LEGACY={"2-3":"2-3-1","2-4":"2-3-2"};             // 第 27 回でゆりかごを ②-3-1・②-3-2 に付けかえた。前のアドレスも読めるように
  if(Object.prototype.hasOwnProperty.call(LEGACY,h)) h=LEGACY[h];
  const m=/^(\d+)-(.+)$/.exec(h);                       // 新しい書き方 #1-1・#5-4-1
  if(m){
    const mo=MODES[+m[1]-1];
    if(mo){ const sid=mo.secs.find(s=>hasDef(s)&&String(DEFS[s].num)===m[2]);
      if(sid) return {mode:mo, sec:sid}; }
    return {};
  }
  const mo=MODES.find(x=>x.id===h); if(mo) return {mode:mo};                  // #m1（モードだけ）
  if(hasDef(h)){ const mm=MODES.find(x=>x.secs.indexOf(h)>=0);                // 古い書き方 #m1s1
    if(mm) return {mode:mm, sec:h}; }
  return {};
}
/* 上に固定したタブ列の高さ（スマホでは固定していないので 0） */
/* 本文の始まり（ヒーローの下＝タブ列がふつうに置かれている位置）：タブを押したらここまでもどす（デザイン試作） */
function contentTop(){ const h=document.getElementById("hero"); return h? h.offsetTop+h.offsetHeight : 0; }
function tabbarH(){
  const tb=document.getElementById("tabs"); if(!tb) return 0;
  return (getComputedStyle(tb).position==="sticky")? tb.getBoundingClientRect().height : 0;
}
function scrollToSec(sid){
  const go=()=>{ const el=document.getElementById(sid); if(!el) return;
    const y=el.getBoundingClientRect().top+window.pageYOffset-tabbarH()-8;
    window.scrollTo({top:Math.max(0,y),behavior:"auto"}); };
  go(); requestAnimationFrame(()=>requestAnimationFrame(go)); setTimeout(go,180);
}
/* ===== コンテンツ一覧（モードとセクションの題名から自動で作る） ===== */
function buildToc(){
  const p=document.getElementById("tocpanel"), b=document.getElementById("bToc"); if(!p||!b) return;
  let h='<div class="tochead"><b>コンテンツ一覧</b><button type="button" class="tocx" aria-label="閉じる">×</button></div>';
  MODES.forEach((m,i)=>{
    h+='<div class="tocmode">'+"①②③④⑤⑥⑦⑧⑨"[i]+" "+m.name+'</div><ul>';
    m.secs.forEach(sid=>{ const d=DEFS[sid]; if(!d) return;
      const t=String(d.title).replace(/<br>/g,"　").replace(/<[^>]+>/g,"");
      h+='<li><a href="#'+addrOf(sid)+'" data-toc="'+sid+'">'+"①②③④⑤⑥⑦⑧⑨"[i]+"-"+d.num+'　'+mathify(t)+'</a></li>'; });
    h+='</ul>';
  });
  p.innerHTML=h;
  const close=()=>{ p.hidden=true; b.setAttribute("aria-expanded","false"); };
  b.addEventListener("click",(ev)=>{ ev.stopPropagation(); p.hidden=!p.hidden; b.setAttribute("aria-expanded",p.hidden?"false":"true"); });
  p.querySelector(".tocx").addEventListener("click",close);
  document.addEventListener("click",(ev)=>{ if(!p.hidden && !p.contains(ev.target) && ev.target!==b) close(); });
  document.addEventListener("keydown",(ev)=>{ if(ev.key==="Escape") close(); });
  p.querySelectorAll("[data-toc]").forEach(a=>{
    a.addEventListener("click",(ev)=>{
      ev.preventDefault(); close();
      const sid=a.getAttribute("data-toc"), mo=MODES.find(x=>x.secs.indexOf(sid)>=0); if(!mo) return;
      activateMode(mo.id);
      history.replaceState(null,"","#"+addrOf(sid));
      scrollToSec(sid);
    });
  });
}
function gotoHash(first){
  const q=parseHash(location.hash);
  if(!q.mode){ if(first) activateMode(MODES[0].id); return; }
  activateMode(q.mode.id);
  if(q.sec){
    /* 古い書き方で開いたときは #1-1 の形に直しておく */
    const want="#"+addrOf(q.sec);
    if(first && location.hash!==want && history.replaceState) history.replaceState(null,"",want);
    scrollToSec(q.sec);
  }
}

/* ---- 検算（自動テストから window.TEST.check() で呼ぶ） ---- */
function check(){
  const out={};
  /* 1-1：v' = v + |FΔt|/m、p の段差 = |FΔt|、F–t 図の面積 = |FΔt| */
  { const d=DEFS.m1s1; let worst=0, area=0;
    [[1,2],[2,2],[3,6],[1,0],[3,0.5]].forEach(([mk,J])=>{
      const sc=d.make({mk,J,kv:1}); const s0=sc.st(0.2), s1=sc.st(sc.tEnd);
      worst=Math.max(worst, Math.abs(s1.v-(2.0+J/(2.0*mk))), Math.abs((s1.p-s0.p)-J));   // 1-1 の質量は 2.0 kg が基準
      const g=sc.graphs()[0].series[0]; const N=4000; let a=0;
      for(let i=0;i<N;i++){ const t=sc.tEnd*(i+0.5)/N; a+=g.fn(t)*sc.tEnd/N; }
      area=Math.max(area,Math.abs(a-J));
    });
    out.m1s1_vprime_err=worst; out.m1s1_Ft_area_err=area; }
  /* モード1-2：既定（θ=45°, |FΔt|=√2 mv）で v' ⊥ v かつ |v'| = |v| */
  { const sc=DEFS.m1s2.make({J:Math.SQRT2*2.0, th:45, km:1, kv:1}); const s1=sc.st(sc.tEnd), s0=sc.st(0);
    out.m1s2_perp_err=Math.abs(s0.vx*s1.vx+s0.vy*s1.vy); out.m1s2_speed_err=Math.abs(Math.hypot(s1.vx,s1.vy)-Math.hypot(s0.vx,s0.vy)); }
  /* 3-1：v' = −e v、|FΔt| = m(1+e)|v| */
  { let w=0; [0,0.3,0.5,1].forEach(e=>{ const sc=DEFS.m3s1.make({e,km:1,kh:1}); const t1=Math.sqrt(2*2.0/G), sb=sc.st(t1-1e-6), sa=sc.st(t1+0.2+1e-6), se=sc.st(t1+0.2+e*Math.sqrt(2*G*2.0)/G);
      w=Math.max(w, Math.abs(sa.v+e*sb.v), Math.abs((se.y-0.22)-e*e*2.0)); }); out.m3s1_err=w; }                       // 直後の速度 v2=−e v1、最高点の高さ e²h
  { let w=0; [[1,0],[2,0],[1,1],[2,1],[3,0]].forEach(([nL,nR])=>{ const sc=DEFS.m2s3.make({nL,nR,th:35}); const s0=sc.st(0.02), s1=sc.st(sc.tEnd);
      const E=(q)=>q.K+q.ys.reduce((a,y)=>a+1.0*G*(y-0.22),0), E0=E(s0); w=Math.max(w, Math.abs(E(s1)-E0)/Math.max(E0,1e-9)>0.05?1:0); }); out.m0_ok=1-w; }   // ゆりかご：終わりでもエネルギーがほぼ保たれる
  /* 3-2：vy' = −e vy、摩擦なし vx' = vx、摩擦あり vx' < vx */
  { let w=0, ok=1; [[1,0],[0.5,0],[1,0.3],[0.5,0.3]].forEach(([e,mu])=>{ const sc=DEFS.m3s2.make({e,mu,comp:false,km:1,kv:1}); const s0=sc.st(0), s1=sc.st(sc.tEnd);
      w=Math.max(w, Math.abs(s1.vy+e*s0.vy)); if(mu===0) w=Math.max(w,Math.abs(s1.vx-s0.vx)); else if(!(s1.vx<s0.vx-1e-6)) ok=0; }); out.m3s2_err=w; out.m3s2_friction_slows=ok; }
  /* 2-1・4（e=1）：(m,v)→(m,0)：0, v ／ (m,2v)→(m,v)：v, 2v ／ (m,2v)→(2m,v)：2v/3, 5v/3。運動量・運動エネルギーの和が保存 */
  { const exp={m4s1:[0,2],m4s2:[-2,4],m4s3:[4/3,10/3],m4s4:[0,4],m2s1:[0,2]}; let w=0, cons=0;
    Object.keys(exp).forEach(id=>{ const d=DEFS[id], v={e:1}; (d.adj.masses.concat(d.adj.speeds)).forEach(a=>{ v[a.k]=a.def; });
      const sc=d.make(v); const s1=sc.st(sc.tEnd), s0=sc.st(0);
      w=Math.max(w, Math.abs(s1.vA-exp[id][0]), Math.abs(s1.vB-exp[id][1]));
      cons=Math.max(cons, Math.abs((s1.pA+s1.pB)-(s0.pA+s0.pB)), Math.abs((s1.KA+s1.KB)-(s0.KA+s0.KB))); });
    out.m4_e1_vprime_err=w; out.m4_e1_conservation_err=cons; }
  /* 4 e=0：同じ速度、運動量は保存・運動エネルギーは減る。質量・速さを変えても */
  { let w=0, ok=1; ["m4s1","m4s2","m4s3"].forEach(id=>{ [[1,1,1,0],[2,1,2,1],[1,3,3,0]].forEach(([kmA,kmB,kvA,kvB])=>{ const sc=DEFS[id].make({e:0,kmA,kmB,kvA,kvB}); const s1=sc.st(sc.tEnd), s0=sc.st(0);
      w=Math.max(w, Math.abs(s1.vA-s1.vB), Math.abs((s1.pA+s1.pB)-(s0.pA+s0.pB)));
      if(!((s1.KA+s1.KB) < (s0.KA+s0.KB)-1e-6)) ok=0; }); }); out.m4_e0_err=w; out.m4_e0_K_decreases=ok; }
  /* 5・2-2：質量・速さを変えても運動量の和（x 成分）が保存 */
  { let w=0; [["m6sR",{kmA:2,kmB:3}],["m6sW",{kmA:2,kmB:3}],["m6s1",{kmA:2,kmB:1,kv:2}],["m6s2",{kmA:3,kmB:1,kv:2}],["m6s3",{kmA:1,kmB:3,kvA:3,kvB:0}],["m6s4",{kmA:2,kmB:1}],["m2s2",{kmA:3,kmB:1,kvA:2,kvB:0}]].forEach(([id,v])=>{
      const sc=DEFS[id].make(v); const q0=sc.q(sc.st(0)), q1=sc.q(sc.st(sc.tEnd)); w=Math.max(w, Math.abs(q1.p.total-q0.p.total)); }); out.m5_conservation_err=w; }
  return out;
}

const TEST = window.TEST = {
  sims:SIMS, defs:DEFS, modes:MODES, byId:SIM_BY_ID, check,
  activate:(id)=>{ activateMode(id); },
  sim:(id)=>SIM_BY_ID[id],
  setVar:(id,k,val)=>{ const s=SIM_BY_ID[id]; if(s.ms.vars[k]!==undefined){ s.ms.vars[k]=val; if(s.ms._inputs&&s.ms._inputs[k]) s.ms._inputs[k].value=String(val); }
    s.v[k]=val; if(s.sliders&&s.sliders[k]) s.sliders[k].value=String(val); s.syncMass&&s.syncMass(); s.syncPat&&s.syncPat(); s.syncAdj&&s.syncAdj(); s.syncChoices&&s.syncChoices(); s.syncSteppers&&s.syncSteppers(); s.rebuild(); },
  mode:(id)=>modeState(id),
  toEnd:(id)=>{ const s=SIM_BY_ID[id]; s.started=true; TEST.topView(s); s.t=s.sc.tEnd; s.tsl.value=String(s.t); s.syncPlayLabel(); s.draw(); },
  setT:(id,t)=>{ const s=SIM_BY_ID[id]; s.started=t>0; if(t>0) TEST.topView(s); s.t=t; s.tsl.value=String(t); s.syncPlayLabel(); s.draw(); },
  /* スタートを押したときと同じく、3 次元の図は真上から見た図にする */
  topView:(s)=>{ if(s.def.viewBtn && s.def.viewBtn.v3d && s.viewOn){ s.viewOn=false; s.syncView(); } },
  /* 各グラフ系列の最小値・最大値（保存量の検証に使う） */
  minmax:(id)=>{ const s=SIM_BY_ID[id]; const o={};
    s.gspec.forEach((g,i)=>{ if(!g) return; [g].concat(g.alt?[g.alt]:[]).forEach(gg=>{ (gg.series||[]).forEach(se=>{
      let mn=Infinity,mx=-Infinity; se.vals.forEach(v=>{ mn=Math.min(mn,v); mx=Math.max(mx,v); });
      o[gg.title+"/"+se.label]=[+mn.toFixed(6),+mx.toFixed(6)]; }); }); });
    return o; }
};

document.addEventListener("DOMContentLoaded", ()=>{ readUrlState(); buildPage(); });

