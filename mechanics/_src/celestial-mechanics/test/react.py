"""グラフが時間に反応するか。python test/react.py <HTML>
   時刻 0・20・50・80 % で、開いた全グラフの「いまの点」の座標と絵をくらべる"""
import sys, os
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); F = sys.argv[1]
JS = """()=>{const O=[],P0=window.plot;let L={};window.plot=(cv,sp)=>{L[cv.id]=(sp.cursors||[]).filter(c=>c.x>=sp.xmin-1e-9&&c.x<=sp.xmax*1.0001).map(c=>[+c.x.toPrecision(4),+c.y.toPrecision(4)]);return P0(cv,sp)};
 for(const i of TEST.sims()){const d=DEFS[i],s=st.sims[i]||(TEST.goto(i),st.sims[i]);TEST.goto(i);const S=st.sims[i],vs=SYS_SIMS.includes(i)?['sun','earth']:(i==='m4-4'?[1,2,3]:['-']);
  for(const k of vs){if(k==='sun'||k==='earth'){applySysKind(k)}else if(k!=='-')S.v.topic=S.o.topic=k;S.playing=false;graphsOf(d,S).forEach(g=>S.open[g.key]=true);rebuildSim(i);
   const G={};for(const f of [0,.2,.5,.8]){withSim(i,()=>{const E=typeof d.tEnd==='function'?d.tEnd(V(S),S):d.tEnd;S.t=E*f;L={};renderSim(i)});secEl(i).querySelectorAll('canvas[id^=gc_]').forEach(c=>{(G[c.id.slice(3)]=G[c.id.slice(3)]||[]).push([JSON.stringify(L[c.id]),c.toDataURL()])})}
   for(const g in G)O.push([i,k,g,new Set(G[g].map(q=>q[1])).size,G[g].map(q=>q[0])])}}
 return O}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1280, "height": 900}); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto("file:///" + os.path.abspath(F).replace("\\", "/").replace(" ", "%20")); pg.wait_for_function("window.TEST"); R = pg.evaluate(JS); b.close()
for i, k, g, n, c in R: print("動く  " if n == 4 else "★" + str(n) + " 種", i, k, g, " ".join(c)[:150])
T0 = [r for r in R if r[3] < 4 and (r[2] in ("r", "v", "ds", "rt", "vt", "vs", "vr5", "r5", "rvt", "xt", "th", "uni"))]
print("時間が横軸なのに動かない", [r[:3] for r in T0])
print("グラフ", len(R), "動かない", sum(r[3] < 4 for r in R), "エラー", er)
