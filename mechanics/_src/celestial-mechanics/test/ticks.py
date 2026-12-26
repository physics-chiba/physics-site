"""グラフの目盛りの数字が、線の位置と合っているか。全グラフ × 各変数の最小・最大。
   python test/ticks.py <HTML> <画像の出力先>
   ①目盛りの数字が、軸の値と同じ（丸めで違っていない） ②数字どうしが重ならない・枠から切れない
   ③時間の横軸は、いまの点の値が「t = …」の表示と同じ単位"""
import sys, os, io, base64, re
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); F, OUT = sys.argv[1:3]
JS = r"""async()=>{ const NG={}, IM=[]; let n=0, k=0; const add=(a,b)=>{ (NG[a]=NG[a]||[]).push(b) };
 let T=null, SP=null; const L0=window.label, P0=window.plot, A0=window.axisLine; let AXN=null;
 window.axisLine=function(c,P,lo,hi,nrm,name,sg,o){ AXN={P,nrm}; const r=A0.apply(this,arguments); AXN=null; return r; };
 window.label=function(c,s,x,y,o){ if(T&&AXN&&s!==''&&isFinite(+s)){ c.save(); c.font=(o.size||12)+'px '+FONT; const w=c.measureText(s).width; c.restore();
   const h=o.align==='right'?[x-w,x]:o.align==='left'?[x,x+w]:[x-w/2,x+w/2]; T.push({s:+s,x,y,h,v:Math.abs(AXN.nrm.x)>.5,P:AXN.P,nrm:AXN.nrm}); } return L0.apply(this,arguments); };
 window.plot=function(cv,sp){ T=[]; P0(cv,sp); const t=T; T=null; k++; const id=st.cur+' '+cv.id.slice(3);
  t.forEach((a,i)=>{ const p=a.P(a.s), d=a.v?p.y+a.nrm.y*13-a.y:p.x+a.nrm.x*13-a.x; if(Math.abs(d)>.6) add(id+' 数字が位置と違う', a.s);
   if(a.h[0]<0||a.h[1]>320) add(id+' 切れ',a.s); const b=t[i+1]; if(b&&!a.v&&!b.v&&b.h[0]-a.h[1]<2) add(id+' 重なり',a.s+','+b.s); });
  const d=DEFS[st.cur], s=st.sims[st.cur], m=/\[(分|日|時間|秒|年)\]/.exec(sp.xlabel||''); 
  if(/^t/.test(sp.xlabel||'')&&m&&sp.cursors&&sp.cursors[0]&&sp.cursors[0].x&&d.tFmt){ const q=/([\d.]+)\s*(分|日|時間|秒|年)/.exec(d.tFmt(s.t,V(s))); if(q&&q[2]===m[1]&&Math.abs(q[1]-sp.cursors[0].x)>.06) add(id+' 時刻が合わない',q[0]+' / '+sp.cursors[0].x); if(q&&q[2]!==m[1]) add(id+' 単位が違う（表示'+q[2]+'・軸'+m[1]+'）',1); } };
 for(const id of TEST.sims()){ TEST.goto(id); const d=DEFS[id], s=st.sims[id], v0=Object.assign({},s.v), cfg=[['はじめ',{}]];
  if(typeof d.vars!=='function') (d.vars||[]).forEach(x=>cfg.push([x.k+'小',{[x.k]:x.min}],[x.k+'大',{[x.k]:x.max}]));
  for(const kind of ['sun','earth']){ if(!SYS_SIMS.includes(id)&&kind==='earth') continue; if(SYS_SIMS.includes(id)){ s.v.sys=v0.sys=kind; s.v.sys14=v0.sys14=kind; s.o.sys=s.o.sys14=kind; }
  for(const [nm,o] of cfg){ Object.assign(s.v,v0,o); s.playing=false; try{ graphsOf(d,s).forEach(g=>s.open[g.key]=true); rebuildSim(id); withSim(id,()=>{ const E=typeof d.tEnd==='function'?d.tEnd(V(s),s):d.tEnd; s.t=E*.37; renderSim(id); }); n++; }catch(e){ add(id+' エラー '+e,nm) }
   if(nm==='はじめ') document.querySelectorAll('#sec__'+id+' canvas[id^=gc_]').forEach(c=>IM.push([id+' '+c.id.slice(3)+' '+kind,c.toDataURL()])); }
  Object.assign(s.v,v0); } await new Promise(r=>setTimeout(r,0)); }
 return {n,k,NG,IM}; }"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1280, "height": 900}); pg.set_default_timeout(280000); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:", "data:", "blob:")) else r.abort())
    pg.goto("file:///" + os.path.abspath(F).replace("\\", "/").replace(" ", "%20")); pg.wait_for_function("window.TEST"); r = pg.evaluate(JS); b.close()
print("場面", r["n"], "グラフ", r["k"], "エラー", er)
for a, x in r["NG"].items(): print("  ", a, len(x), x[:4])
print("だめ", sum(len(x) for x in r["NG"].values()))
from PIL import Image, ImageDraw, ImageFont
FT = ImageFont.truetype("C:/Windows/Fonts/meiryo.ttc", 14); I = [(a, Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))).convert("RGBA")) for a, u in r["IM"]]
I = [(a, q.resize((400, int(q.height * 400 / q.width)))) for a, q in I]; s = Image.new("RGB", (5 * 410, (len(I) + 4) // 5 * 400), "white"); d = ImageDraw.Draw(s)
for n, (a, q) in enumerate(I): x, y = n % 5 * 410, n // 5 * 400; d.text((x + 4, y), a, font=FT, fill="black"); s.paste(q, (x, y + 20), q)
s.save(OUT + "/ticks.png")
