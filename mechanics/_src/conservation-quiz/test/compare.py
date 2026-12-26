"""直す前の版（git のコミット。.html のファイルでもよい）と、問題・答え・解説・計算・図・採点が同じかをくらべる。
   python test/compare.py <新しい HTML のフォルダ> <basic|advanced> [くらべるコミット]"""
import sys,json,subprocess,tempfile,os,hashlib
from playwright.sync_api import sync_playwright
D,K=sys.argv[1],sys.argv[2]; REV=sys.argv[3] if len(sys.argv)>3 else "7fb6dc1"
N=f"conservation-quiz-{K}.html"; T=tempfile.mkdtemp(); OLD=os.path.join(T,N)
open(OLD,"wb").write(open(REV,"rb").read() if REV.endswith(".html") else subprocess.check_output(["git","show",f"{REV}:mechanics/{N}"]))
# 2026-12-26 に基本編へ問 9・10・17 を足した。前の番号 → 今の番号（足す前の版とくらべるとき）
MAP={"9":"11","10":"12","11":"13","12":"14","13":"15","14":"16","15":"18"} if K=="basic" else {}
URI=lambda p:"file:///"+os.path.abspath(p).replace("\\","/").replace(" ","%20")
DATA="""async()=>{ await document.fonts.ready; await Promise.all(['italic 17px KaTeX_Math','16px KaTeX_Main'].map(f=>document.fonts.load(f)));
 const H=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(s)))].slice(0,6).map(x=>x.toString(16)).join('');
 const o={}; for(const p of PROBS){ const sc=p.scene(), r={};
  r.text=JSON.stringify([p.stmt,p.ab,p.ans,p.opts,p.exp,p.brief,p.eNote,p.one,Object.values(p.ans).map(k=>OPT[k])]);
  const v=[]; for(let i=0;i<=60;i++){ const t=sc.tEnd*i/60, st=sc.st(t); v.push(sc.q(st,t), sc.readout?sc.readout(st,t):0); }
  r.calc=JSON.stringify(v)+JSON.stringify((sc.events||[]).map(e=>[e.t0,e.t1,e.text]))+JSON.stringify([sc.stages,sc.momFig,sc.snaps,sc.assume,sc.tEnd]);
  const im=[]; for(const f of [0,.2,.45,.7,1]) for(const all of [false,true]) for(const cm of [false,true]){ const c=document.createElement('canvas'); c.width=720;c.height=460; const P=new Painter(c.getContext('2d'));
    const w=sc.world,s=Math.min(720/(w.x1-w.x0),460/(w.y1-w.y0)); P.setView(s,-w.x0*s,w.y1*s); const t=sc.tEnd*f; P.ticksOn(); sc.draw(P,sc.st(t),t,{forces:all,allForces:all,inter:true,obs:false,labels:all,started:t>0,cm,t}); P.ticksDraw(); im.push(c.toDataURL()); }
  if(sc.stages){ const c=document.createElement('canvas'); c.width=560;c.height=400; drawStages(c.getContext('2d'),560,sc.stages); im.push(c.toDataURL()); }
  if(sc.snaps){ const c=document.createElement('canvas'); c.width=720;c.height=400; drawSnaps(c.getContext('2d'),720,sc); im.push(c.toDataURL()); }
  if(sc.momFig){ const c=document.createElement('canvas'); c.width=600;c.height=400; drawMomSum(c.getContext('2d'),600,sc.momFig); im.push(c.toDataURL()); }
  r.fig=im.join('|'); for(const k in r) r[k]=await H(r[k]); r.nfig=im.length; o[p.n]=r; } return o; }"""
ANS="""(pat)=>{ const n=PROBS.length; PROBS.forEach((p,i)=>['p','e'].forEach((c,j)=>{ const ok=pat==='all'||(pat==='mix'&&(i+j)%3); const k=ok?p.ans[c]:p.opts[c].find(x=>x!==p.ans[c]); document.querySelector(`.opt[data-q="${p.n}"][data-c="${c}"][data-k="${k}"]`).click(); }));
 return [PROBS.map(p=>document.getElementById('judge'+p.n).textContent+document.getElementById('qpt'+p.n).textContent), document.getElementById('scorenum').textContent, document.getElementById('scoremsg').textContent,
  SIMS.map(s=>JSON.stringify([s.pSeries,s.vSeries,s.eSeries].map(a=>a.map(x=>[x.label,x.col,x.vals]))))]; }"""
res={}
with sync_playwright() as p:
    b=p.chromium.launch()
    for k,u in (("old",URI(OLD)),("new",URI(os.path.join(D,N)))):
        pg=b.new_page(viewport={"width":1440,"height":900}); pg.goto(u); pg.wait_for_timeout(500); r={"data":pg.evaluate(DATA)}
        for pat in ("all","mix","none"):
            pg.goto("about:blank"); pg.goto(u); pg.wait_for_timeout(300); r[pat]=pg.evaluate(ANS,pat)
        res[k]=r
    b.close()
bad=0
if len(res["old"]["data"])==len(res["new"]["data"]): MAP={}
for n,o in res["old"]["data"].items():
    w=res["new"]["data"].get(MAP.get(n,n)); d=[k for k in o if not w or o[k]!=w[k]]; bad+=len(d)
    print(f"問{n}: "+("同じ（文・計算・図 %d 枚）"%o["nfig"] if not d else "★ちがう "+str(d)))
if MAP: print("問の数がちがうので、採点とグラフの値は問ごとにくらべる")
for pat in ("all","mix","none"):
    if MAP:
        f=lambda r,i:(r[pat][0][i].replace(" ","") if pat!="mix" else "",r[pat][3][i]); d=[n for n in res["old"]["data"] if f(res["old"],int(n)-1)!=f(res["new"],int(MAP.get(n,n))-1)]; bad+=len(d); print(pat,res["new"][pat][1],"同じ" if not d else "★ちがう %s"%d); continue
    d=[i for i in range(4) if res["old"][pat][i]!=res["new"][pat][i]]; bad+=len(d); print("採点・グラフの値",pat,res["new"][pat][1],"同じ" if not d else "★ちがう %s"%d)
print("OK" if not bad else "NG",len(res["new"]["data"]),"問")
