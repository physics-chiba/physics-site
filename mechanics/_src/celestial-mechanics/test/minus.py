"""負の数のマイナスが、実際の画面で見えるか。python test/minus.py <HTML> <画像の出力先> 幅x拡大,… [節,…]
   マイナスの場所の「いちばん濃い所」の濃さ（0〜1）を測る。0.35 未満を「だめ」とする"""
import sys, os, io, warnings
warnings.filterwarnings("ignore")
from playwright.sync_api import sync_playwright
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8"); F, OUT = sys.argv[1:3]; W = [x.split("x") for x in sys.argv[3].split(",")]
HOOK = """(()=>{const f=CanvasRenderingContext2D.prototype.fillText,c=CanvasRenderingContext2D.prototype.clearRect;
 CanvasRenderingContext2D.prototype.clearRect=function(){this._M=[];return c.apply(this,arguments)};
 CanvasRenderingContext2D.prototype.fillText=function(s,x,y){ if(/^[-−][0-9]/.test(s)){const m=this.measureText(s[0]),t=this.getTransform(),y1=y+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2;
  (this._M=this._M||[]).push([s,(x-m.actualBoundingBoxLeft)*t.a+t.e,(x+m.actualBoundingBoxRight)*t.a+t.e,y1*t.d+t.f,this.canvas.width,this.canvas.height]);} return f.apply(this,arguments)};})()"""
tot = ng = 0; pic = []
with sync_playwright() as p:
    for w, dpr in W:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": int(w), "height": 900}, device_scale_factor=float(dpr)); pg.set_default_timeout(60000); pg.add_init_script(HOOK)
        pg.goto("file:///" + os.path.abspath(F).replace("\\", "/").replace(" ", "%20")); pg.wait_for_function("window.TEST"); lo = []
        for i in (sys.argv[4].split(",") if len(sys.argv) > 4 else pg.evaluate("TEST.sims()")):
            pg.evaluate("i=>{TEST.goto(i);const s=st.sims[i];s.playing=false;graphsOf(DEFS[i],s).forEach(g=>s.open[g.key]=true);rebuildSim(i);withSim(i,()=>renderSim(i))}", i)
            H = pg.evaluate("i=>[...secEl(i).querySelectorAll('canvas')].map((c,k)=>{c.dataset.mk=k;return [k,c.id,c.offsetWidth?(c.getContext('2d')._M||[]):[]]}).filter(q=>q[2].length)", i)
            for k, cid, M in H:
                e = pg.locator(f"#sec__{i} canvas[data-mk='{k}']"); e.scroll_into_view_if_needed(); pg.wait_for_timeout(60)
                q = Image.open(io.BytesIO(e.screenshot())).convert("L")
                for s, x0, x1, y, cw, ch in M:
                    a, h, r = q.width / cw, q.height / ch, round(2 * float(dpr)); bx = (int(x0 * a), int(y * h) - r, int(x1 * a) + 1, int(y * h) + r + 1); mid = (bx[0] + bx[2]) // 2
                    if bx[0] < 0 or bx[3] > q.height: continue
                    bg = max(q.crop((max(0, bx[0] - 6), max(0, bx[1] - 4), bx[2] + 2, min(q.height, bx[3] + 4))).getdata()); v = (bg - min(q.crop((mid, bx[1], mid + 1, bx[3])).getdata())) / 255; tot += 1
                    if v < .35: ng += 1; lo.append(f"{i} {cid} {s} {v:.2f}")
                if dpr == "1" and w == "1280": pic.append(q)
        print(w, "拡大", dpr, "だめ", len(lo), lo[:6], flush=True); b.close()
print("マイナス", tot, "だめ", ng)
pic = pic[:12]
if not pic: sys.exit()
s = Image.new("L", (1700, sum(max(q.height for q in pic[n:n+3]) + 8 for n in range(0, len(pic), 3))), 255); y = 0
for n in range(0, len(pic), 3):
    x = 0
    for q in pic[n:n+3]: s.paste(q, (x, y)); x += 565 if q.width < 560 else q.width + 5
    y += max(q.height for q in pic[n:n+3]) + 8
s.save(OUT + "/minus.png")
