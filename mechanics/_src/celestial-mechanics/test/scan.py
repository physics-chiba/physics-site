"""図の点検。python test/scan.py <HTML> <幅> <出力先> [節の頭]
   万有引力・速度の矢印の長さ、文字の重なり、端の切れを、始め・途中・終わりで調べ、画像を保存する"""
import sys, os, json, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
F, W, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3]; PRE = tuple(sys.argv[4].split(",")) if len(sys.argv) > 4 else ("m",)
os.makedirs(OUT, exist_ok=True); t0 = time.time()
HOOK = """(()=>{ const C=CanvasRenderingContext2D.prototype,f=C.fillText,r=C.clearRect;
 C.clearRect=function(...a){this._T=[];return r.apply(this,a)};
 C.fillText=function(s,x,y,...z){ if(String(s).trim()){const m=this.measureText(s),t=this.getTransform(); const g=(X,Y)=>[(t.a*X+t.c*Y+t.e)/2,(t.b*X+t.d*Y+t.f)/2];
  const a=g(x-m.actualBoundingBoxLeft,y-m.actualBoundingBoxAscent),b=g(x+m.actualBoundingBoxRight,y+m.actualBoundingBoxDescent);(this._T=this._T||[]).push([String(s),a[0],a[1],b[0],b[1]]);} return f.call(this,s,x,y,...z)}; })()"""
ONE = """async([id,f])=>{ const d=DEFS[id],s=st.sims[id]; if(f===0){ TEST.goto(id); ['showF','showFW','showV'].forEach(k=>{ if(k in s.o) s.o[k]=true; }); rebuildSim(id); }
 const T=withSim(id,()=>typeof d.tEnd==='function'?d.tEnd(V(s),s):d.tEnd);
 secEl(id).scrollIntoView(); TEST.pause(T*f); await new Promise(r=>setTimeout(r,50)); s._vis=true;
 const G=[],VV=[]; const g0=window.gravArrow,v0=window.velArrow;
 window.gravArrow=function(c,a,b,x,y,L,...z){G.push([+Math.hypot(x-a,y-b).toFixed(1),+L.toFixed(1)]);return g0(c,a,b,x,y,L,...z)};
 window.velArrow=function(c,x,y,p,q,k,...z){VV.push(+(Math.hypot(p,q)*k).toFixed(1));return v0(c,x,y,p,q,k,...z)};
 TEST.pause(T*f); withSim(id,()=>renderSim(id)); window.gravArrow=g0; window.velArrow=v0;
 const bad=[]; for(const c of secEl(id).querySelectorAll('canvas')){ if(!c.offsetWidth||!c._T&&!c.getContext('2d')._T) continue; const x=c.getContext('2d'),t=x._T||[],w=c.width/2,h=c.height/2;
  for(let i=0;i<t.length;i++){ const a=t[i]; if(a[1]<-1||a[2]<-1||a[3]>w+1||a[4]>h+1) bad.push('切れ '+c.id+' 「'+a[0]+'」');
   for(let j=i+1;j<t.length;j++){ const b=t[j],ox=Math.min(a[3],b[3])-Math.max(a[1],b[1]),oy=Math.min(a[4],b[4])-Math.max(a[2],b[2]); if(ox>2&&oy>2&&a[0]!==b[0]) bad.push('重なり '+c.id+' 「'+a[0]+'」×「'+b[0]+'」'); } } }
 const m=secEl(id).querySelector('[id=mainCv]'); return {G,VV,bad:[...new Set(bad)],scale:m?+(m.offsetWidth/(m.width/2)).toFixed(2):null,hs:document.documentElement.scrollWidth-innerWidth}; }"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": W, "height": 900}); pg.set_default_timeout(15000); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:///C", "data:", "blob:")) else r.abort())
    pg.add_init_script(HOOK); pg.goto("file:///" + os.path.abspath(F).replace("\\", "/").replace(" ", "%20"), wait_until="domcontentloaded"); pg.wait_for_function("window.TEST"); pg.wait_for_timeout(400)
    for i in pg.evaluate("TEST.sims()"):
        if not i.startswith(PRE): continue
        tab = pg.evaluate("i=>DEFS[i].tab", i)
        for f in (0, .37, .8):
            r = pg.evaluate(ONE, [i, f]); print(i, tab[:12], "t=%.2f" % f, "倍率", r["scale"], "横はみ出し", r["hs"], "力[中心まで,長さ]", r["G"], "速度", r["VV"])
            for x in r["bad"][:12]: print("     ", x)
            c = pg.locator(f"#{'mainCv'} >> visible=true")
            h = pg.evaluate_handle("i=>secEl(i).querySelector('[id=mainCv]')", i).as_element()
            if h: h.screenshot(path=f"{OUT}/{i}_{W}_{int(f*100)}.png")
    b.close()
print("エラー", er, "%d 秒" % (time.time() - t0))
