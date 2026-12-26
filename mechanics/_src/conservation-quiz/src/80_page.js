/* =========================================================================
   80_page.js … ページの組み立て（ヒーロー・タブ・章・問題のカード・採点・アドレス）
   骨組みは単振動のページと同じ。題名・章の分け方は 60_info.js（基本編・難関大受験編で別）。
   アドレス：#q1（問題）・#mode1（章）・#venn（適用範囲の図）・#advbox（難関大受験編の解説）
   ========================================================================= */
const CIRC="①②③④⑤⑥⑦⑧⑨";
const $id=(i)=>document.getElementById(i);
const SHOWN=PROBS;
const qid=(n)=>QID[n]||"q"+n;      /* 問の番号 → アドレス（60_info.js の QID） */
const probOf=(n)=>SHOWN.find(p=>p.n===n);
const modeOfQ=(n)=>MODES.find(m=>m.qs.includes(n));

const ATOM='<svg class="atom" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#3ea0e0" stroke-width="2"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#7b5bd6" stroke-width="2" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="14" ry="5.6" fill="none" stroke="#e07b18" stroke-width="2" transform="rotate(120 16 16)"/><circle cx="16" cy="16" r="3.6" fill="#5aa7ff"/></svg>';
const HOMEICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.8 12 4l8.5 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const LISTICO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor"/></svg>';

/* ---------- 適用範囲の図（広い画面は横ならび、スマホはたてならび） ---------- */
function vennSVG(){
  const T=(x,y,s,fill,txt,b)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}"${b?' font-weight="700"':''} fill="${fill}">${txt}</text>`;
  const bl=(t)=>`<tspan class="bl">${t}</tspan>`;
  const FF=`font-family="'Hiragino Kaku Gothic ProN','Yu Gothic',Meiryo,sans-serif"`;
  const B="#1663b5",O="#c2700f",O2="#6b4415",G="#14683a",S="#3a414c",I="#14171c";
  return `<svg class="vw" viewBox="0 0 900 340" ${FF} role="img" aria-label="2 つの保存則の適用範囲">
  <rect x="2" y="2" width="896" height="336" fill="#faf8f4" stroke="#d5cfc3" stroke-width="1.5" rx="20"/>
  <ellipse cx="330" cy="170" rx="270" ry="118" fill="#e8f0fb" stroke="${B}" stroke-width="2"/>
  <ellipse cx="590" cy="170" rx="270" ry="118" fill="#fdf0e2" stroke="#e07b18" stroke-width="2" fill-opacity="0.75"/>
  <ellipse cx="460" cy="170" rx="72" ry="62" fill="#ecf7ef" stroke="#1c8f4a" stroke-width="2"/>
  ${T(215,36,19,B,'運動量保存の法則<tspan font-size="12" font-weight="400">が成り立つ場合</tspan>',1)}
  ${T(285,94,13,S,'条件：'+bl("内力")+'の力積のみがあり、')}${T(285,113,13,S,bl("外力")+'の力積がない')}
  ${T(690,36,19,O,'力学的エネルギー保存の法則<tspan font-size="12" font-weight="400">が成り立つ場合</tspan>',1)}
  ${T(655,94,13,O2,'条件：'+bl("保存力")+'の仕事のみがあり、')}${T(655,113,13,O2,bl("非保存力")+'の仕事がない')}
  ${T(225,152,19,I,'非弾性衝突',1)}${T(225,176,17,I,'0 ≦ e &lt; 1')}${T(225,212,12.5,S,'2 物体の衝突')}${T(225,230,12.5,S,'摩擦力で力を及ぼしあう運動　など')}
  ${T(460,166,15,G,'弾性衝突',1)}${T(460,190,15,G,'e = 1')}
  ${T(692,166,12.5,O2,'重力による落下')}${T(692,186,12.5,O2,'ばねの弾性力による運動')}${T(692,206,12.5,O2,'万有引力による運動　など')}
  ${T(450,318,19,S,'どちらも成り立たない場合',1)}</svg>
  <svg class="vn" viewBox="0 0 360 640" ${FF} role="img" aria-label="2 つの保存則の適用範囲">
  <rect x="1" y="1" width="358" height="638" fill="#faf8f4" stroke="#d5cfc3" stroke-width="1.5" rx="20"/>
  <ellipse cx="180" cy="215" rx="164" ry="170" fill="#e8f0fb" stroke="${B}" stroke-width="2"/>
  <ellipse cx="180" cy="405" rx="164" ry="170" fill="#fdf0e2" stroke="#e07b18" stroke-width="2" fill-opacity="0.75"/>
  <ellipse cx="180" cy="310" rx="66" ry="44" fill="#ecf7ef" stroke="#1c8f4a" stroke-width="2"/>
  ${T(180,30,17,B,'運動量保存の法則<tspan font-size="12" font-weight="400">が成り立つ場合</tspan>',1)}
  ${T(180,100,14,S,'条件：'+bl("内力")+'の力積のみがあり、')}${T(180,120,14,S,bl("外力")+'の力積がない')}
  ${T(180,151,18,I,'非弾性衝突',1)}${T(180,173,16,I,'0 ≦ e &lt; 1')}${T(180,199,13.5,S,'2 物体の衝突')}${T(180,218,13.5,S,'摩擦力で力を及ぼしあう運動　など')}
  ${T(180,306,15,G,'弾性衝突',1)}${T(180,328,15,G,'e = 1')}
  ${T(180,424,13.5,O2,'重力による落下')}${T(180,444,13.5,O2,'ばねの弾性力による運動')}${T(180,464,13.5,O2,'万有引力による運動　など')}
  ${T(180,502,14,O2,'条件：'+bl("保存力")+'の仕事のみがあり、')}${T(180,522,14,O2,bl("非保存力")+'の仕事がない')}
  ${T(180,594,15.5,O,'力学的エネルギー保存の法則<tspan font-size="11" font-weight="400">が成り立つ場合</tspan>',1)}
  ${T(180,624,15,S,'どちらも成り立たない場合',1)}</svg>`;
}

function cardHTML(p){
  const ahP=p.one?"小球の運動量":"2 物体の運動量の総和", ahE=p.one?"小球の力学的エネルギー":"2 物体の力学的エネルギーの総和";
  const note=p.eNote?`<span style="font-weight:400;font-size:.9em">（${typeof p.eNote==="string"?p.eNote:"ばねの弾性エネルギーを含む"}）</span>`:"";
  const col=(c,h)=>`<div class="anscol"><p class="ah">${h}は保存</p>${p.opts[c].map(k=>`<button type="button" class="opt" data-q="${p.n}" data-c="${c}" data-k="${k}">${OPT[k]}</button>`).join("")}</div>`;
  return `<article class="sec q" id="${qid(p.n)}"><div class="sL">
    <div class="sechead"><span class="secnum">問 ${p.n}</span><h2>${SHORT[p.n]||""}</h2><span class="qpt hidden" id="qpt${p.n}"></span></div>
    <div class="stmt">${p.stmt}</div><div class="figbox"><canvas id="fig${p.n}"></canvas></div>
    <div class="abline">${p.ab||""}</div>
    <div class="ansgrid">${col("p","① "+ahP)}${col("e","② "+ahE+note)}</div>
    <div class="judge" id="judge${p.n}" role="status"></div><div class="stagehost hidden" id="stage${p.n}"></div></div>
    <div class="sR" id="right${p.n}"><div class="rhead">解答・解説</div>
      <div class="locked" id="lock${p.n}"><div>① と ② を<b>両方えらぶ</b>と、ここにアニメーションと解説が表示されます。</div></div>
      <div class="foldbody hidden" id="body${p.n}"><div id="sim${p.n}"></div><div class="briefbox">${p.brief||""}</div>
        <div class="ansline">答え：① <b>${OPT[p.ans.p]}</b>　　② <b>${OPT[p.ans.e]}</b></div>
        <button type="button" class="b expbtn" data-exp="${p.n}">▶ 詳しい解説を見る</button><div class="exp hidden" id="exp${p.n}">${p.exp}</div></div></div></article>`;
}

function buildPage(){
  $id("hero").innerHTML='<div class="hero-in"><div class="hero-top"><nav class="crumbs" aria-label="現在地"><a class="crumb-home" href="'+SITE_HOME+'" title="楽楽（らくらく）高校物理のトップページへ">'+ATOM+'<span>楽楽（らくらく）高校物理</span></a><span class="cs" aria-hidden="true">/</span><a class="crumb" href="'+SITE_HOME+'#sec-mechanics">力学</a><span class="cs" aria-hidden="true">/</span><span class="crumb now" aria-current="page">保存則クイズ　'+QUIZ.sub+'</span><span class="kdot"></span><span class="en">'+QUIZ.en+'</span></nav></div>'+
    '<h1 class="hero-title"><span class="t1">'+["運動量保存則と","力学的エネルギー保存則の","適用範囲"].map(s=>'<span class="nb" data-sh="'+s+'">'+s+'</span>').join("<wbr>")+'</span><span class="t2'+(QUIZ.subRed?' t2red':'')+'">〜'+QUIZ.sub+'〜</span></h1>'+
    '<div class="introrow"><p class="lead2">'+QUIZ.lead+'<a class="leadlink" href="'+QUIZ.other.href+'">'+QUIZ.other.t+'</a></p><button id="bToc" class="tocbtn" type="button" aria-haspopup="true" aria-expanded="false"><span class="ti" aria-hidden="true"></span>コンテンツ一覧</button></div><div id="tocpanel" class="tocpanel" hidden></div>'+
    '<ol class="ideas">'+[["#venn","$m_1v_1+m_2v_2=$ 一定","外力の力積がないとき"],["#venn","$\\dfrac{1}{2}mv^2+U=$ 一定","非保存力の仕事がないとき"],["#q"+QUIZ.elastic,"$e=1$（弾性衝突）","2 つの保存則がどちらも成り立つ衝突"]]
      .map((a,i)=>'<li><a href="'+a[0]+'"><span class="in" aria-hidden="true"><b>'+(i+1)+'</b></span><span class="ie">'+mathify(a[1])+'</span><span class="ij">'+a[2]+'</span><span class="ia" aria-hidden="true">→</span></a></li>').join("")+'</ol></div>';
  $id("tabs").innerHTML='<div class="tabs-in"><div class="navsite"><a class="navhome" href="'+SITE_HOME+'" aria-label="ホーム（楽楽高校物理のトップページ）" title="ホーム（楽楽高校物理のトップページ）">'+HOMEICO+'</a><button class="navpages" id="bPages" type="button" aria-label="ページ一覧" aria-haspopup="dialog" aria-expanded="false" aria-controls="siteDrawer">'+LISTICO+'<span>ページ一覧</span></button></div>'+
    MODES.map((m,i)=>'<button class="tab" type="button" data-mode="'+m.id+'"><span class="tn">'+CIRC[i]+'</span><span class="tl">'+m.name+'</span><span class="ts">'+m.short+'</span></button>').join("")+'</div><span class="tprog" aria-hidden="true"></span>';

  let h="";
  MODES.forEach((m,i)=>{
    h+=`<section class="mode" id="${m.id}"><header class="modehead"><div class="mh-num" aria-hidden="true"><span>${i+1}</span></div><div class="mh-body"><p class="mh-en">Chapter ${String(i+1).padStart(2,"0")} — ${m.en}</p><h2>${m.name}</h2></div></header>`;
    if(m.qs.length) h+=`<div class="seclinks">${m.qs.map(n=>`<a href="#${qid(n)}">問 ${n}　${SHORT[n]}</a>`).join("")}</div>`;
    if(i===0) h+=`<div class="card vcard" id="venn"><div class="vhead"><h3>運動についての、2 つの保存則の適用範囲</h3><button type="button" class="b" id="blankBtn"></button></div>${vennSVG()}</div>`;
    if(m.qs.length) h+=`<div class="card instr"><h3>【問題】</h3><p>次の問題では、次の 2 つの量は (a) (b) を比較してどうなるか。保存するか、保存しないかで答えよ。どの問題も空気抵抗は無視し、物体は全て質点とみなす。</p>
      <div class="two"><span>① 2 物体の運動量の総和</span><span>② 2 物体の力学的エネルギーの総和</span></div>
      <p><span class="todo">問題ごとに ① ② の両方を選ぼう。</span>　アニメーションと解説が現れます。${i?'　<a class="vlink" href="#venn">2 つの保存則の適用範囲の図を見る</a>':''}</p></div>`;
    m.qs.forEach(n=>{ const p=probOf(n); if(p) h+=cardHTML(p); });
    if(m.html) h+=m.html();
    h+="</section>";
  });
  h+=`<div class="pbox" id="todobox"><h3>まだ答えていない問題</h3><div class="bignum" id="todonum"></div><div class="cells2" id="todotbl"></div><p class="target">${QUIZ.target}</p></div>
  <div class="pbox hidden" id="scorebox"><h3>結果</h3><div class="bignum" id="scorenum"></div><div class="scoremsg" id="scoremsg"></div><div class="cells2" id="scoretbl"></div></div>
  <div class="pbox hidden" id="sendbox"><h3>結果を先生に送る</h3><div class="sendrow">
    <label class="sfl">クラス<input id="sfCls" type="text" maxlength="12" placeholder="2-A"></label><label class="sfl">名前<input id="sfName" type="text" maxlength="24" placeholder="山田 太郎"></label>
    <button type="button" class="sendbtn" id="sendBtn" disabled data-why="すべての問題に答えると送信できます。">送信する</button><button type="button" class="b" id="copyBtn">解答をコピー</button></div>
    <label class="sfarea">（任意入力）質問または要望、ページで気になることやミスの指摘を記入してください。<textarea id="sfMemo" rows="3" maxlength="600" placeholder="例：問 7 の解説がよく分かりませんでした／問 12 のグラフの目盛りが読みにくいです"></textarea></label>
    <div class="sendmsg" id="sendMsg">すべての問題に答えると送信できます。</div></div>
  <div class="nextlink"><a href="${QUIZ.other.href}">${QUIZ.other.t}</a></div>
  <div class="card purpose"><p class="lead">【目的】</p><p>${QUIZ.goal}</p></div><footer></footer>`;
  const wrap=$id("wrap"); wrap.innerHTML=h;
  wrap.querySelectorAll(".stmt,.exp,.briefbox,.advbox").forEach(el=>{ el.innerHTML=mathify(el.innerHTML); });

  /* 条件のことばを隠す／表示 */
  const bb=$id("blankBtn"); let hid=!!QUIZ.blankHidden;
  const blank=()=>{ document.querySelectorAll("#venn .bl").forEach(el=>{ if(el.dataset.txt===undefined) el.dataset.txt=el.textContent;
      el.textContent=hid?"　　　　":el.dataset.txt; if(hid) el.setAttribute("text-decoration","underline"); else el.removeAttribute("text-decoration"); });
    bb.textContent=hid?"条件のことばを表示":"条件のことばを隠す"; };
  bb.addEventListener("click",()=>{ hid=!hid; blank(); }); blank();

  wrap.querySelectorAll(".expbtn").forEach(b=>b.addEventListener("click",()=>{ const el=$id("exp"+b.dataset.exp), open=!el.classList.toggle("hidden");
    b.textContent=open?"▼ 詳しい解説を閉じる":"▶ 詳しい解説を見る"; fitEq(el); }));
  initQuiz(wrap); buildToc();
  document.querySelectorAll("#tabs .tab").forEach(b=>b.addEventListener("click",()=>{ activateMode(b.dataset.mode); setHash(b.dataset.mode); window.scrollTo({top:Math.min(scrollY,contentTop()),behavior:"auto"}); }));
  /* ページの中のリンク（目次・要点・未回答・得点表・節へのピル）は、章を開いてから飛ぶ */
  document.addEventListener("click",(ev)=>{ const a=ev.target.closest&&ev.target.closest('a[href^="#"]'); if(!a||a.classList.contains("secpin")) return;
    const id=a.getAttribute("href").slice(1); if(id==="top"||!id) return; ev.preventDefault();
    if(!$id(id)) return;
    closeToc();
    /* 「戻る」で、押す前に見ていた章と位置へ帰れるように履歴を足す（足さないと、ページの外へ出て答えが消える） */
    history.replaceState({m:document.querySelector(".mode.on").id,y:scrollY},""); history.pushState(null,"","#"+id); go(id); });
  let back=0;
  window.addEventListener("popstate",(e)=>{ const s=e.state; if(!s||!s.m) return; back=Date.now(); activateMode(s.m);
    const f=()=>window.scrollTo({top:s.y,behavior:"auto"}); f(); requestAnimationFrame(()=>requestAnimationFrame(f)); });
  window.addEventListener("hashchange",()=>{ if(Date.now()-back>300) go(location.hash.slice(1)); });
  if(!go(location.hash.slice(1),true)) activateMode(MODES[0].id);
  let rz=0; window.addEventListener("resize",()=>{ clearTimeout(rz); rz=setTimeout(redraw,120); });
  document.fonts.ready.then(redraw);
  Promise.all(["italic 17px KaTeX_Math","16px KaTeX_Main"].map(f=>document.fonts.load(f))).then(redraw);
}
const setHash=(id)=>history.replaceState(null,"","#"+id);
function redraw(){
  SHOWN.forEach(p=>{ const cv=$id("fig"+p.n); if(cv.offsetParent) drawStatic(cv,p._sc||(p._sc=p.scene())); });
  SIMS.forEach(s=>{ if(s.cv.offsetParent){ s.resize(); s.draw(); } });
  document.querySelectorAll(".mode.on .exp:not(.hidden),.mode.on .advbox").forEach(fitEq);
  if(window.LABDRAW) window.LABDRAW();
}
function activateMode(id){
  document.querySelectorAll("#tabs .tab").forEach(b=>{ const on=b.dataset.mode===id; b.classList.toggle("on",on); on?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"); });
  document.querySelectorAll(".mode").forEach(s=>s.classList.toggle("on",s.id===id));
  SIMS.forEach(s=>{ if(s.playing&&!s.cv.offsetParent){ s.playing=false; s.bPlay.textContent="▶ 再開"; } });
  redraw();
}
const contentTop=()=>{ const h=$id("hero"); return h.offsetTop+h.offsetHeight; };
const tabbarH=()=>$id("tabs").getBoundingClientRect().height;      /* sticky。実際の高さで数える */
function scrollToEl(e,gap){ const f=()=>window.scrollTo({top:Math.max(0,e.getBoundingClientRect().top+scrollY-tabbarH()-gap),behavior:"auto"}); f(); requestAnimationFrame(()=>requestAnimationFrame(f)); }
/* ▶ スタート：操作の帯がタブの帯のすぐ下に来るように */
function scrollCtrl(e){ scrollToEl(e,10); }
/* アドレスの先を開く。無ければ false */
function go(id,first){
  if(!id) return false; const e=$id(id); if(!e) return false;
  const m=e.closest(".mode"); if(!m) return false;
  activateMode(m.id);
  if(e===m){ if(!first||scrollY>contentTop()) window.scrollTo({top:contentTop(),behavior:"auto"}); if(first) setTimeout(()=>window.scrollTo({top:contentTop(),behavior:"auto"}),60); return true; }
  scrollToEl(e,e.classList.contains("sec")?0:12); if(first) setTimeout(()=>scrollToEl(e,e.classList.contains("sec")?0:12),200);
  return true;
}
function closeToc(){ const p=$id("tocpanel"); if(p){ p.hidden=true; $id("bToc").setAttribute("aria-expanded","false"); } }
function buildToc(){
  const p=$id("tocpanel"), b=$id("bToc");
  p.innerHTML='<div class="tochead"><b>コンテンツ一覧</b><button type="button" class="tocx" aria-label="閉じる">×</button></div>'+
    MODES.map((m,i)=>'<div class="tocmode">'+CIRC[i]+' '+m.name+'</div><ul>'+(i?"":'<li><a href="#venn">2 つの保存則の適用範囲（図）</a></li>')+m.qs.map(n=>'<li><a href="#'+qid(n)+'">問 '+n+'　'+SHORT[n]+'</a></li>').join("")+(m.toc||[]).map(t=>'<li><a href="#'+t[0]+'">'+t[1]+'</a></li>').join("")+'</ul>').join("");
  b.addEventListener("click",(ev)=>{ ev.stopPropagation(); p.hidden=!p.hidden; b.setAttribute("aria-expanded",String(!p.hidden)); });
  p.querySelector(".tocx").addEventListener("click",closeToc);
  document.addEventListener("click",(ev)=>{ if(!p.hidden&&!p.contains(ev.target)) closeToc(); });
  document.addEventListener("keydown",(ev)=>{ if(ev.key==="Escape") closeToc(); });
}
document.addEventListener("DOMContentLoaded",buildPage);
