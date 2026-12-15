import asyncio
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
JS='''()=>{ var out=[]; document.querySelectorAll("article.sec").forEach(function(s){ s.querySelectorAll(".tbar").forEach(function(tb){ var r=tb.getBoundingClientRect(); if(!r.width) return;
  var inp=tb.querySelector("input"), ir=inp? inp.getBoundingClientRect() : null, card=s.getBoundingClientRect(), p=tb.parentElement.getBoundingClientRect();
  var cs=getComputedStyle(tb), clip=(r.right>p.right+1)||(r.right>card.right+1)||(ir && (ir.width<100 || ir.right>r.right+1)); if(s.offsetParent===null) clip=false;
  if(clip) out.push([s.id, Math.round(r.left),Math.round(r.right),Math.round(p.right),Math.round(card.right), ir? Math.round(ir.width):-1]); }); }); return out; }'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        for W in [600,680,744,768,800,820,900,960,1024,1100,1180,1280]:
            pg=await b.new_page(viewport={'width':W,'height':900}); await pg.goto(URL); await pg.wait_for_timeout(400)
            secs=await pg.evaluate('[...document.querySelectorAll("article.sec")].map(s=>s.id)')
            bad=[]
            for s in secs:
                await pg.evaluate(f'gotoSec("{s}")'); await pg.wait_for_timeout(120)
                bad+= await pg.evaluate(JS)
            print(W, [x for x in bad])
            await pg.close()
        await b.close()
asyncio.run(main())
