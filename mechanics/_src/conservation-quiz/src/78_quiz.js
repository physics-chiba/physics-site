/* =========================================================================
   78_quiz.js … 解答・採点・得点・送信（直す前のページと同じしくみ）
   ========================================================================= */
function initQuiz(wrap){
  // 解答ボタン
  const state={};
  SHOWN.forEach(p=>state[p.n]={p:null,e:null,open:false});
  wrap.querySelectorAll(".opt").forEach(b=>{
    b.addEventListener("click",()=>{
      const n=+b.dataset.q, c=b.dataset.c, k=b.dataset.k;
      const prob=SHOWN.find(x=>x.n===n);
      if(state[n].done) return;
      state[n][c]=k;
      b.parentElement.querySelectorAll(".opt").forEach(o=>o.classList.remove("sel"));
      b.classList.add("sel");
      if(state[n].p&&state[n].e) judge(prob,state[n]);
    });
  });



  /* ---------------- 解答の送信（Google スプレッドシート） ---------------- */
  (function(){
    const box=document.getElementById("sendbox");
    if(!box) return;
    const URL=(window.SUBMIT_URL||"").trim();
    const btn=document.getElementById("sendBtn"), msg=document.getElementById("sendMsg");
    const cls=document.getElementById("sfCls"), nam=document.getElementById("sfName"), cpy=document.getElementById("copyBtn");
    const memo=document.getElementById("sfMemo");
    if(URL) box.classList.remove("hidden");
    function payload(){
      let sum=0;
      const answers=SHOWN.map(p=>{ const st=state[p.n];
        const okP=!!st.okP, okE=!!st.okE; sum+=(okP?1:0)+(okE?1:0);
        return {n:p.n, p:(st.p?OPT[st.p]:""), e:(st.e?OPT[st.e]:""), okP, okE};
      });
      return {key:(window.QUIZ_KEY||""), quiz:(window.QUIZ_NAME||document.title),
              cls:(cls.value||"").trim(), name:(nam.value||"").trim(),
              memo:((memo&&memo.value)||"").trim(),
              score:sum, total:SHOWN.length*2, answers};
    }
    window.updateSend=function(){
      const all=SHOWN.every(p=>state[p.n].done);
      if(!btn) return;
      btn.disabled=!all;
      if(!all) msg.textContent="すべての問題に答えると送信できます。";
      else if(!msg.dataset.sent) msg.textContent="クラスと名前を入れて「送信する」を押してください。";
    };
    if(cpy) cpy.addEventListener("click",()=>{
      const d=payload();
      const line=[d.cls,d.name,d.score+"/"+d.total].concat(d.answers.map(a=>"Q"+a.n+":"+a.p+"/"+a.e))
                 .concat([d.memo?("コメント:"+d.memo.replace(/[\t\n\r]+/g," ")):""]).join("\t");
      navigator.clipboard.writeText(line).then(()=>{ msg.textContent="解答をコピーしました。フォームなどに貼りつけてください。"; },
        ()=>{ msg.textContent="コピーできませんでした。"; });
    });
    if(btn) btn.addEventListener("click",async ()=>{
      const d=payload();
      if(!d.name){ msg.textContent="名前を入れてください。"; nam.focus(); return; }
      btn.disabled=true; msg.textContent="送信しています…";
      const body=JSON.stringify(d);
      let ok=false, detail="";
      try{
        const r=await fetch(URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body});
        const txt=await r.text();
        ok=true; detail=/^ok/i.test(txt)?"先生に届きました。おつかれさま！":"送信しました。";
      }catch(e){
        try{ await fetch(URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body});
             ok=true; detail="送信しました（受信確認はできません）。"; }
        catch(e2){ ok=false; detail="送信できませんでした。ネット接続を確かめて、もう一度押してください。"; }
      }
      msg.textContent=detail;
      if(ok){ msg.dataset.sent="1"; msg.classList.add("done"); btn.textContent="送信ずみ"; }
      else { btn.disabled=false; }
    });
    window.updateSend();
  })();

  updateScore();

  function judge(prob,st){
    const n=prob.n; st.done=true;
    document.querySelectorAll('.opt[data-q="'+n+'"]').forEach(o=>{
      const c=o.dataset.c,k=o.dataset.k;
      o.classList.remove("sel");
      const mine=(st[c]===k), right=(k===prob.ans[c]);
      let h='<span class="otx">'+OPT[k]+'</span>';
      if(mine) h+='<span class="mine">'+(right?"\u2714":"\u2716")+' あなたの答え</span>';
      if(right){ o.classList.add("right"); h+='<span class="mk">\u25cb 正解</span>'; }
      else if(mine){ o.classList.add("wrong"); h+='<span class="mk">\u00d7 不正解</span>'; }
      else o.classList.add("dim");
      o.innerHTML=h; o.disabled=true; o.dataset.why="この問題は、もう答えています。";
    });
    const okP=st.p===prob.ans.p, okE=st.e===prob.ans.e;
    const j=document.getElementById("judge"+n);
    const nmP=(prob.one?"① 小球の運動量":"① 運動量"), nmE=(prob.one?"② 小球の力学的エネルギー":"② 力学的エネルギー");
    let jm;
    if(okP&&okE)   jm='<span class="g">🎉 両方とも正解！すばらしい！</span>';
    else if(okP)   jm='<span class="g">◯ '+nmP+' は正解！</span><span class="b">　ですが '+nmE+' が違います</span>';
    else if(okE)   jm='<span class="g">◯ '+nmE+' は正解！</span><span class="b">　ですが '+nmP+' が違います</span>';
    else           jm='<span class="b">× 両方とも違います。解説をじっくり読んでみよう。</span>';
    j.innerHTML=jm;
    st.okP=okP; st.okE=okE;
    const pt=(okP?1:0)+(okE?1:0);
    const pe=document.getElementById("qpt"+n);
    if(pe){ pe.classList.remove("hidden");
      pe.className="qpt p"+pt;
      pe.innerHTML='<b>'+pt+'</b> 点 / 2 点'; }
    const art=document.getElementById(qid(n));
    if(art) art.classList.add("done","d"+pt);
    openPanel(prob);
    updateScore();
  }

  function updateScore(){
    const undone=SHOWN.filter(p=>!state[p.n].done);
    const tb=document.getElementById("todobox");
    if(tb){
      if(undone.length===0) tb.classList.add("hidden");
      else{
        tb.classList.remove("hidden");
        document.getElementById("todonum").innerHTML=
          `未回答　<b>${undone.length}</b> <span class="sof">/ ${SHOWN.length} 問</span>`;
        const S=SHORT;
        document.getElementById("todotbl").innerHTML=
          '<span class="scelllab">押すと、その問題へ飛びます。</span>'+
          undone.map(p=>`<a class="scell su" href="#${qid(p.n)}" title="${S[p.n]||""}">問 ${p.n}</a>`).join("");
      }
    }
    if(window.updateSend) window.updateSend();
    const all=undone.length===0;
    const box=document.getElementById("scorebox");
    if(!all || !box) return;
    let sum=0;
    const cells=SHOWN.map(p=>{
      const st=state[p.n], sc=(st.okP?1:0)+(st.okE?1:0); sum+=sc;
      const cls=sc===2?"s2":(sc===1?"s1":"s0");
      return `<a class="scell ${cls}" href="#${qid(p.n)}" title="問 ${p.n}へ">問 ${p.n}<b>${sc}</b></a>`;
    }).join("");
    document.getElementById("scoretbl").innerHTML=
      '<span class="scelllab">まちがえた問題の<b>解説</b>をもう一度読んでみよう</span>'+cells;
    const full=SHOWN.length*2, ratio=sum/full;
    document.getElementById("scorenum").innerHTML=
      `あなたの得点　<b>${sum}</b> <span class="sof">/ ${full} 点</span>`;
    const msg=document.getElementById("scoremsg");
    const lv=sum===full?"gold":(ratio>=0.8?"pass":(ratio>=0.55?"near":"more"));
    msg.innerHTML=QUIZ.msgs[lv]; msg.className="scoremsg "+lv;       /* ことばは 60_info.js */
    box.classList.remove("hidden");
  }

  function openPanel(prob){
    const n=prob.n;
    document.getElementById("lock"+n).style.display="none";
    document.getElementById("body"+n).classList.remove("hidden");
    new Sim(document.getElementById("sim"+n), prob.scene(), {stageHost:document.getElementById("stage"+n)});
  }
}

function drawStatic(cv, sc){
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const ZMAX=sc.figZoom||1.45;          // 切り取ったあとの拡大の上限
  const rr=dpr*ZMAX;                    // 拡大してもぼけないよう、オフスクリーンは高解像度で描く
  const W=Math.max(240, cv.parentElement.clientWidth||400);
  const w=sc.figWorld||sc.world;
  const wW=w.x1-w.x0, wH=w.y1-w.y0;
  const cap=sc.figH||190;
  const s=Math.min(W/wW, cap/wH), H=wH*s;

  /* いったんオフスクリーンに描いてから、余白を切り取って表示する */
  const off=document.createElement("canvas");
  off.width=Math.round(W*rr); off.height=Math.round(H*rr);
  const oc=off.getContext("2d"); oc.setTransform(rr,0,0,rr,0,0);
  oc.clearRect(0,0,W,H);
  const P=new Painter(oc);
  P.setView(s, -w.x0*s + (W-wW*s)/2, w.y1*s);
  P.ticksOn();
  const t0=sc.figT||0;
  sc.draw(P, sc.st(t0), t0, {forces:false, allForces:false, inner:false, figure:true,
                             obs:false, labels:true, started:false, t:t0});
  P.ticksDraw();

  const IW=off.width, IH=off.height;
  let dat; try{ dat=oc.getImageData(0,0,IW,IH).data; }catch(e){ dat=null; }
  if(sc.figNoCrop) dat=null;          /* 余白ごと使う図（切り取らない） */
  let x0=0,y0=0,x1=IW-1,y1=IH-1, bands=[];
  if(dat){
    const rowInk=new Uint8Array(IH), colInk=new Uint8Array(IW);
    for(let y=0;y<IH;y++) for(let x=0;x<IW;x++){
      if(dat[(y*IW+x)*4+3]>10){ rowInk[y]=1; colInk[x]=1; }
    }
    x0=0; while(x0<IW&&!colInk[x0]) x0++;
    x1=IW-1; while(x1>x0&&!colInk[x1]) x1--;
    y0=0; while(y0<IH&&!rowInk[y0]) y0++;
    y1=IH-1; while(y1>y0&&!rowInk[y1]) y1--;
    if(x1<=x0||y1<=y0){ x0=0;y0=0;x1=IW-1;y1=IH-1; }
    const pad=Math.round(8*rr);
    x0=Math.max(0,x0-pad); x1=Math.min(IW-1,x1+pad);
    y0=Math.max(0,y0-pad); y1=Math.min(IH-1,y1+pad);
    /* まん中の大きな空白帯は詰める */
    const MIN=Math.round(34*rr), KEEP=Math.round(16*rr);
    let y=y0;
    while(y<=y1){
      if(!rowInk[y]){ let s2=y; while(y<=y1&&!rowInk[y]) y++;
        if(y-s2>MIN && s2>y0 && y<=y1) bands.push([s2,y]); }
      else y++;
    }
    var KEEPPX=KEEP;
  }
  /* 表示用スライスを作る */
  const slices=[]; let cur=y0, cut=0;
  bands.forEach(([a,b])=>{ slices.push([cur,a]); slices.push([a,a+KEEPPX]); cut+=(b-a)-KEEPPX; cur=b; });
  slices.push([cur,y1+1]);
  const cw=x1-x0+1, ch=(y1-y0+1)-cut;

  const scl=Math.min(W/(cw/rr), ZMAX);
  const dispW=Math.max(60,Math.round(cw/rr*scl)), dispH=Math.max(40,Math.round(ch/rr*scl));
  cv.style.width=dispW+"px"; cv.style.height=dispH+"px";
  cv.width=Math.round(dispW*dpr); cv.height=Math.round(dispH*dpr);
  const ctx=cv.getContext("2d");
  ctx.clearRect(0,0,cv.width,cv.height);
  const k=cv.width/cw;
  let dy=0;
  slices.forEach(([a,b])=>{ if(b<=a) return;
    ctx.drawImage(off, x0,a,cw,b-a, 0,Math.round(dy*k),Math.round(cw*k),Math.round((b-a)*k));
    dy+=b-a; });
}

