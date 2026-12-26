"""画面のテスト。python test/page.py <HTML のフォルダ> <basic|advanced> <幅,幅,…> [スクリーンショットの出力先]
   エラー・外への読みこみ・横スクロール（ページ・式・箱）・着地・タブ・スタート・図の中の文字の重なりとはみ出し・CPU"""
import sys,json,os
from playwright.sync_api import sync_playwright
D,K,VS=sys.argv[1],sys.argv[2],[int(x) for x in sys.argv[3].split(",")]; OUT=sys.argv[4] if len(sys.argv)>4 else None
HT={320:700,360:740,390:844,414:896,768:1024,844:390,1024:768,1280:800,1440:900}
U="file:///"+os.path.abspath(os.path.join(D,f"conservation-quiz-{K}.html")).replace("\\","/").replace(" ","%20")
HOOK="""(()=>{ const C=CanvasRenderingContext2D.prototype, f=C.fillText, r=C.clearRect;
 C.clearRect=function(...a){ this._T=[]; return r.apply(this,a); };
 C.fillText=function(s,x,y,...z){ if(String(s).trim()){ const m=this.measureText(s), t=this.getTransform(), k=t.a||1; const g=(X,Y)=>[(t.a*X+t.c*Y+t.e)/k,(t.b*X+t.d*Y+t.f)/k];
   const a=g(x-m.actualBoundingBoxLeft,y-m.actualBoundingBoxAscent), b=g(x+m.actualBoundingBoxRight,y+m.actualBoundingBoxDescent); (this._T=this._T||[]).push([String(s),a[0],a[1],b[0],b[1]]); } return f.call(this,s,x,y,...z); }; })()"""
WIDE="""()=>{ const o=[]; const sw=document.documentElement.scrollWidth-innerWidth; if(sw>0) o.push('PAGE '+sw);
 document.querySelectorAll('.mode.on *,.pbox *,footer *,#tabs *,.hero *').forEach(e=>{ if(!e.clientWidth) return; const c=getComputedStyle(e);
  if(/auto|scroll|hidden|clip/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+1&&!e.closest('.katex')) o.push('BOX '+e.className+' '+e.scrollWidth+'>'+e.clientWidth);
  if(e.matches('.b,.tab,.nb,.opt,.scell,.cell,button,h2,h3,canvas')){ const r=e.getBoundingClientRect(); if(r.right>innerWidth+1||r.left<-1) o.push('OUT '+e.className+' '+r.right); } });
 document.querySelectorAll('.mode.on .katex-display,.mode.on .katex').forEach(d=>{ const P=d.closest('.exp,.briefbox,.stmt,.advcase,.advbox'); if(!P||!P.clientWidth) return; const R=P.getBoundingClientRect(); d.querySelectorAll('.base').forEach(b=>{ if(b.getBoundingClientRect().right>R.right+1) o.push('EQ '+d.textContent.slice(0,30)); }); });
 return [...new Set(o)]; }"""
OVER="""()=>{ const bad=[]; const chk=(cv,nm)=>{ const T=(cv.getContext('2d')._T||[]), W=cv.clientWidth, H=cv.clientHeight;
  T.forEach((a,i)=>{ if(a[1]<-2||a[3]>W+2||a[2]<-2||a[4]>H+2) bad.push(nm+' はみ出し '+a[0]+' '+[a[1],a[3],W].map(Math.round));
   for(let j=0;j<i;j++){ const b=T[j], w=Math.min(a[3],b[3])-Math.max(a[1],b[1]), h=Math.min(a[4],b[4])-Math.max(a[2],b[2]); if(w>3&&h>3) bad.push(nm+' 重なり '+b[0]+'×'+a[0]); } }); };
  SIMS.forEach(s=>{ if(!s.cv.offsetParent) return; const q=s.cv.closest('article').id; s.started=true;
   for(const all of [false,true]) for(const lab of [false,true]) for(const f of [0.002,.25,.5,.75,1]){ s.showF=all; s.showLab=lab; s.t=s.sc.tEnd*f; s.draw(); chk(s.cv,`${q} 図${all?'力':''}${lab?'記号':''}`); }
   chk(s.gcv,q+' グラフ'); for(const k of ['stcv','sncv','mmcv']) if(s[k]) chk(s[k],q+' '+k); s.resetAll(); });
  return [...new Set(bad)]; }"""
tot=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in VS:
        h=HT.get(w,800); cx=b.new_context(viewport={"width":w,"height":h}); pg=cx.new_page(); pg.add_init_script(HOOK); bad=[]
        pg.on("pageerror",lambda e:bad.append("ERR "+str(e))); pg.on("console",lambda m:bad.append("CON "+m.text) if m.type=="error" else None)
        pg.on("request",lambda r:bad.append("EXT "+r.url[:70]) if r.url.startswith("http") else None)
        pg.goto(U); pg.wait_for_timeout(500)
        if OUT: pg.wait_for_timeout(900); pg.screenshot(path=f"{OUT}/{K}_{w}_top.png")
        n=pg.evaluate("PROBS.length"); modes=pg.evaluate("MODES.map(m=>[m.id,m.qs])"); over=[]; gaps=[]
        # 全部の問題に、章を開きながら答える
        for m,qs in modes:
            pg.click(f"[data-mode={m}]"); pg.wait_for_timeout(60)
            y=pg.evaluate("[scrollY,document.getElementById('hero').offsetHeight]")
            if y[0]>y[1]+2: bad.append(f"タブの着地 {m} {y}")
            pg.evaluate("qs=>qs.forEach(q=>{['p','e'].forEach(c=>document.querySelector(`#${qid(q)} .opt[data-c=${c}]`).click()); document.querySelector(`#${qid(q)} .expbtn`).click();})",qs); pg.wait_for_timeout(250)
            bad+=[m+" "+x for x in pg.evaluate(WIDE)]; over+=pg.evaluate(OVER)
            if OUT:
                pg.add_style_tag(content="#tabs,.secpin{visibility:hidden!important}")
                for q in qs: pg.locator("#"+pg.evaluate("q=>qid(q)",q)+" .sL").screenshot(path=f"{OUT}/{K}_{w}_L{q}.png"); pg.evaluate("q=>{const s=SIMS.find(s=>s.cv.closest('#'+qid(q))); s.t=s.sc.tEnd*.45; s.started=true; s.showF=true; s.draw();}",q); pg.locator(f"#sim{q}").screenshot(path=f"{OUT}/{K}_{w}_S{q}.png"); pg.locator(f"#exp{q}").screenshot(path=f"{OUT}/{K}_{w}_E{q}.png")
                pg.evaluate("document.querySelectorAll('style').forEach(s=>{if(s.textContent.startsWith('#tabs,.secpin'))s.remove()})")
                if not qs: pg.locator("#"+m).screenshot(path=f"{OUT}/{K}_{w}_{m}.png")
        if pg.locator("#scorebox.hidden").count() or pg.locator("#todobox:not(.hidden)").count(): bad.append("得点が出ない")
        # アドレスで開いたときの着地
        ids=[pg.evaluate("q=>qid(q)",q) for m,qs in modes for q in qs]+["venn"]+(["advbox","cmlab"] if K=="advanced" else [])
        for i in ids:
            pg.goto("about:blank"); pg.goto(U+"#"+i); pg.wait_for_timeout(420)
            g=pg.evaluate("i=>{const e=document.getElementById(i),t=e.querySelector('.secnum,h3').getBoundingClientRect().top; return [t-document.getElementById('tabs').getBoundingClientRect().bottom, e.offsetParent?1:0, scrollY+innerHeight>=document.documentElement.scrollHeight-2]}",i); gaps.append(round(g[0]))
            if not g[1] or g[0]<8 or (g[0]>40 and not g[2]): bad.append(f"着地 {i} {g}")
        # スタート・最初から・設定を戻す・左上の番号
        q=ids[0]; pg.goto("about:blank"); pg.goto(U+"#"+q); pg.wait_for_timeout(300); pg.evaluate("document.querySelectorAll('#q1 .opt[data-k=yes]').forEach(b=>b.click())"); pg.click("#q1 button.play"); pg.wait_for_timeout(500)
        s=pg.evaluate("[document.querySelector('#q1 .ctrls').getBoundingClientRect().top-document.getElementById('tabs').getBoundingClientRect().bottom,document.querySelector('#q1 button.play').textContent,document.querySelector('.secpin').classList.contains('on')]")
        if not(5<s[0]<16) or "一時停止" not in s[1]: bad.append(f"スタート {s}")
        if s[2]!=(w>=768) and w!=844: bad.append(f"左上の番号 {s}")
        pg.evaluate("SIMS[0].t=SIMS[0].sc.tEnd-.01"); pg.wait_for_timeout(300)
        if pg.inner_text("#q1 button.play")!="▶ 最初から": bad.append("最初から")
        pg.click("#q1 .resetall"); 
        if pg.evaluate("SIMS[0].t")!=0 or pg.inner_text("#q1 button.play")!="▶ スタート": bad.append("設定を戻す")
        if K=="advanced":
            pg.click("[data-mode=mode4]"); pg.click(".blk >> nth=0"); 
            if pg.inner_text(".blk >> nth=0")!="1": bad.append("空欄")
            for m in "ABC":
                pg.click(f".cmtab[data-m={m}]"); pg.click("#cmlabplay"); pg.wait_for_timeout(350)
                if "一時停止" not in pg.inner_text("#cmlabplay"): bad.append("実験室 "+m)
                bad+=["実験室 "+x for x in pg.evaluate(WIDE)]
                if OUT: pg.locator("#cmlab").screenshot(path=f"{OUT}/{K}_{w}_lab{m}.png")
                pg.click("#cmlabplay")
        # 何もしていないときの CPU
        cd=cx.new_cdp_session(pg); cd.send("Performance.enable"); g=lambda:{x["name"]:x["value"] for x in cd.send("Performance.getMetrics")["metrics"]}["TaskDuration"]
        pg.wait_for_timeout(500); a=g(); pg.wait_for_timeout(2000); cpu=(g()-a)/2*100
        if cpu>5: bad.append("CPU %.1f"%cpu)
        tot+=len(bad); print(json.dumps({"w":w,"bad":bad,"gap":[min(gaps),max(gaps)],"cpu":round(cpu,1),"nover":len(over),"over":over},ensure_ascii=False)); cx.close()
    b.close()
print("OK" if not tot else "NG",tot)
