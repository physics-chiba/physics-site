"""2 つの HTML が同じ動きをするかをくらべる。
   python test/same.py <前の HTML> <今の HTML> [m1,m2 のように節の頭で分ける]
   TEST.check()／節の図のピクセル（始め・途中・終わり）／文字／計算結果
   全部を 1 回で走らせると長いので、m1 と m2,m3,m4 のように分けて 2 本同時に走らせる"""
import sys, json, os, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
U = lambda p: "file:///" + os.path.abspath(p).replace("\\", "/").replace(" ", "%20")
PRE = tuple(sys.argv[3].split(",")) if len(sys.argv) > 3 else ("m",)
ONE = """async(id)=>{ const h=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(s)))).map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,12);
 const out={}; TEST.goto(id); const d=DEFS[id], s=st.sims[id]; secEl(id).scrollIntoView(); for(let i=0;i<40&&s._vis!==true;i++) await new Promise(r=>setTimeout(r,50));
 const T=withSim(id,()=>typeof d.tEnd==='function'?d.tEnd(V(s),s):d.tEnd);
 for(const f of [0,.37,.999]){ TEST.pause(T*f); await new Promise(r=>setTimeout(r,60)); s._vis=true; TEST.pause(T*f); withSim(id,()=>renderSim(id)); const sec=secEl(id);
  out[f]={T, cv:await Promise.all([...sec.querySelectorAll('canvas')].map(async c=>c.id+' '+c.width+'x'+c.height+' '+await h(c.toDataURL()))),
   txt:sec.innerText, res:TEST.result(), ro:TEST.readout()}; }
 return out; }"""


def run(b, p):
    pg = b.new_page(viewport={"width": 1440, "height": 900}); pg.set_default_timeout(20000)
    er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:///C", "data:", "blob:")) else r.abort())
    pg.goto(U(p), wait_until="domcontentloaded"); pg.wait_for_function("window.TEST"); pg.wait_for_timeout(500)
    o = {"check": pg.evaluate("TEST.check()"), "toc": pg.evaluate("document.querySelector('#tocpanel').textContent")}
    for i in pg.evaluate("TEST.sims()"):
        if i.startswith(PRE): o[i] = pg.evaluate(ONE, i)
    pg.close(); return o, er


t0 = time.time()
with sync_playwright() as p:
    b = p.chromium.launch(); A, ea = run(b, sys.argv[1]); B, eb = run(b, sys.argv[2]); b.close()
n = 0
for k in A:
    if A[k] == B.get(k): continue
    n += 1; print("★ちがう", k)
    if k in ("check", "toc"): print("  ", A[k], "\n  ", B.get(k)); continue
    for f in A[k]:
        for q in A[k][f]:
            if A[k][f][q] != B[k][f].get(q): print("  ", f, q, str(A[k][f][q])[:200], "\n      ", str(B[k][f].get(q))[:200])
print("エラー", ea, eb, "／くらべた節", [k for k in A if k not in ("check", "toc")], "／ちがい", n, "／%d 秒" % (time.time() - t0))
