import asyncio, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
W=int(sys.argv[1])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':W,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#4-1'); await pg.wait_for_timeout(600)
        for cyc,ts in [('rect',[9.0,10.6,22.0,99]),('tri',[99]),('carnot',[99])]:
            await pg.click('#s41 button.seg[data-g="cyc"][data-v="%s"]'%cyc); await pg.wait_for_timeout(200)
            for t in ts:
                await pg.evaluate('S41.run.t=Math.min(%f,S41.TT()); S41.draw();'%t); await pg.wait_for_timeout(100)
                await (await pg.query_selector('#s41 canvas.main')).screenshot(path='test/f41_%s_%d_%d.png'%(cyc,int(t*10),W))
        print(await pg.evaluate('document.querySelector("#s41 .msgbox").innerText'))
        print(errs); await b.close()
asyncio.run(main())
