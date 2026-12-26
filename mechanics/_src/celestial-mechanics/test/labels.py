"""図の中の字の重なりと端の切れ、力と速度の矢印の長さを、たくさんの場面で数える。
   python test/labels.py <HTML> <幅> <画像の出力先> [節の頭,…]
   場面＝（はじめの値、各変数の最小・最大）×（時刻 6 つ）。力と速度の表示は全部オン"""
import sys, os, json, time, base64
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
F, W, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3]; PRE = tuple(sys.argv[4].split(",")) if len(sys.argv) > 4 else ("m",)
os.makedirs(OUT, exist_ok=True); t0 = time.time()
from scan_hook import HOOK
ONE = """async(id)=>{ TEST.goto(id); const d=DEFS[id]; let s=st.sims[id]; const R={}, IM=[]; let n=0;
 const on=()=>['showF','showFW','showV'].forEach(k=>{ if(k in s.o) s.o[k]=true; });
 const cfg=[['はじめ',{}]]; (typeof d.vars==='function'?[]:d.vars||[]).forEach(x=>{ cfg.push([x.k+'最小',{[x.k]:x.min}],[x.k+'最大',{[x.k]:x.max}]); });
 on(); rebuildSim(id); const cv=()=>secEl(id).querySelector('[id=mainCv]'); if(!cv()) return {n,R,IM}; const v0=Object.assign({},s.v);
 for(const [nm,o] of cfg){ Object.assign(s.v,v0,o); s._vis=true;
  for(const f of [0,.13,.37,.55,.8,.999]){ let G=[]; const g0=window.gravArrow; window.gravArrow=function(...a){G.push(+a[5].toFixed(0));return g0.apply(this,a)};
   try{ withSim(id,()=>{ const T=typeof d.tEnd==='function'?d.tEnd(V(s),s):d.tEnd; s.t=T*f; s.playing=false; renderSim(id); }); }catch(e){ R['エラー '+e]=1 } window.gravArrow=g0; n++;
   const c=cv(),t=c.getContext('2d')._T||[],w=c.width/2,h=c.height/2,add=z=>{ (R[z]=R[z]||[]).push(nm+f) };
   for(let i=0;i<t.length;i++){ const a=t[i],N=x=>x.replace(/[0-9.]+/g,'#').slice(0,22); if(a[1]<-1||a[2]<-1||a[3]>w+1||a[4]>h+1) add('切れ「'+N(a[0])+'」');
    for(let j=i+1;j<t.length;j++){ const b=t[j]; if(a[0]!==b[0]&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>2&&Math.min(a[4],b[4])-Math.max(a[2],b[2])>2) add('重「'+N(a[0])+'」×「'+N(b[0])+'」'); } }
   if(nm==='はじめ'&&(f===0||f===.37||f===.8)) IM.push([f,G.join(','),c.toDataURL()]); else if(f===.37) IM.push([nm,G.join(','),c.toDataURL()]); } await new Promise(r=>setTimeout(r,0)); }
 return {n,R,IM,sc:+(cv().offsetWidth/(cv().width/2)).toFixed(2)}; }"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": W, "height": 900}); pg.set_default_timeout(40000); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:///C", "data:", "blob:")) else r.abort())
    pg.add_init_script(HOOK); pg.goto("file:///" + os.path.abspath(F).replace("\\", "/").replace(" ", "%20"), wait_until="domcontentloaded"); pg.wait_for_function("window.TEST"); tot = 0
    from PIL import Image, ImageDraw, ImageFont; import io; FT = ImageFont.truetype("C:/Windows/Fonts/meiryo.ttc", 15)
    for i in pg.evaluate("TEST.sims()"):
        if not i.startswith(PRE): continue
        r = pg.evaluate(ONE, i); k = sum(len(x) if isinstance(x, list) else 1 for x in r["R"].values()); tot += k
        print(f"{i} 場面 {r['n']} 倍率 {r.get('sc')} 重なり・切れ {k}")
        for z, x in sorted(r["R"].items(), key=lambda q: -len(q[1]) if isinstance(q[1], list) else 0)[:9]: print("    ", len(x) if isinstance(x, list) else x, z, (x[0] if isinstance(x, list) else ""))
        ims = [(str(a), g, Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))).convert("RGBA")) for a, g, u in r["IM"][:9]]
        if ims:
            w = 560 if W > 600 else 340; h = max(int(q.height * w / q.width) for _, _, q in ims) + 24; s = Image.new("RGB", (3 * (w + 8), ((len(ims) + 2) // 3) * h), "white"); d = ImageDraw.Draw(s)
            for n, (a, g, q) in enumerate(ims): x, y = n % 3 * (w + 8), n // 3 * h; d.text((x + 4, y), f"{a} 力{g}", font=FT, fill="black"); q = q.resize((w, int(q.height * w / q.width)), Image.LANCZOS); s.paste(q, (x, y + 22), q)
            s.save(f"{OUT}/L_{i}_{W}.png")
    b.close()
print("合計", tot, "エラー", er, "%d 秒" % (time.time() - t0))
