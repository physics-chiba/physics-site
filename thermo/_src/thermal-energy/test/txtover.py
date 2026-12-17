import asyncio, sys, json
from tepath import URL, OUT   # ページの場所と出力先（tepath.py）。2026-12-16 に thermo-dynamics の test から写した
from playwright.async_api import async_playwright
SECS=["s11","s16","s14","s17","s15","s12","s13","s21","s22","s30","s31","s23"]   # ①-1〜①-7、②-1・②-2、③-1〜③-3 の順（id と番号はずれている）
HOOK=r'''()=>{ if(window.__hooked) return; window.__hooked=1; var oT=T, oF=fitCanvas;
  window.fitCanvas=function(cv,h){ var r=oF.apply(this,arguments); cv.__tx=[]; return r; };
  window.T=function(c,s,x,y,o){ var w=oT.apply(this,arguments); try{ var m=c.getTransform(), d=window.devicePixelRatio||1; if(Math.abs(m.b)<1e-6 && Math.abs(m.c)<1e-6 && c.canvas.__tx){ o=o||{}; var sz=(o.size||13)*m.a/d, al=o.align||"left", base=o.base||"middle";
      var X=(m.a*x+m.e)/d, Y=(m.d*y+m.f)/d, W=w*m.a/d, x0=al==="center"? X-W/2 : al==="right"? X-W : X, y0=base==="middle"? Y-sz*0.45 : base==="top"? Y : Y-sz*0.85;
      if(String(s).trim()) c.canvas.__tx.push([String(s), x0, y0, x0+W, y0+sz*0.9]); } }catch(e){} return w; }; }'''
CHK=r'''(sec)=>{ var out=[]; document.querySelectorAll("#"+sec+" canvas").forEach(function(cv,ci){ var A=cv.__tx||[], seen={}; A=A.filter(function(a){ var k=a.map(function(v){ return typeof v==="number"? Math.round(v) : v; }).join("|"); if(seen[k]) return false; seen[k]=1; return true; });
  for(var i=0;i<A.length;i++) for(var j=i+1;j<A.length;j++){ var a=A[i], b=A[j], ix=Math.min(a[3],b[3])-Math.max(a[1],b[1]), iy=Math.min(a[4],b[4])-Math.max(a[2],b[2]); if(ix<=1 || iy<=1) continue;
    var ar=ix*iy, sm=Math.min((a[3]-a[1])*(a[4]-a[2]), (b[3]-b[1])*(b[4]-b[2])); if(ar>0.2*sm) out.push([ci, a[0].slice(0,22), b[0].slice(0,22), Math.round(a[1]), Math.round(a[2])]); } }); return out; }'''
async def main():
    widths=[int(x) for x in sys.argv[1:]] or [360,390,600,768,844,1024,1180,1440]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        for W in widths:
            pg=await b.new_page(viewport={'width':W,'height':900}); await pg.goto(URL); await pg.wait_for_timeout(300)
            await pg.evaluate(HOOK); tot=0
            for s in SECS:
                await pg.evaluate(f'gotoSec("{s}")'); await pg.wait_for_timeout(100)
                await pg.evaluate('(s)=>{ var d=document.querySelector("#"+s+" details"); if(d) d.open=true; }', s)
                bp=await pg.query_selector(f'#{s} button.b.play')
                if bp and await bp.is_visible(): await bp.click(); await pg.wait_for_timeout(2500)
                await pg.evaluate('(s)=>{ document.querySelectorAll("#"+s+" .tvbtn").forEach(function(b){ b.click(); }); }', s); await pg.wait_for_timeout(300)
                r=await pg.evaluate(CHK, s)
                if r: tot+=len(r); print(W, s, r[:6])
            print(W,'total',tot); await pg.close()
        await b.close()
asyncio.run(main())
