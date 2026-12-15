import asyncio, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
W=int(sys.argv[1])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':W,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#5-3'); await pg.wait_for_timeout(700)
        await (await pg.query_selector('#s53 canvas.main')).screenshot(path='test/b53a_%d.png'%W)
        await pg.evaluate('S53.T=400; S53.alt=0.6; S53.draw();'); await pg.wait_for_timeout(50)
        await pg.evaluate('S53.heat=0;'); await (await pg.query_selector('#s53 canvas.main')).screenshot(path='test/b53b_%d.png'%W)
        print(errs); await b.close()
asyncio.run(main())
