import asyncio, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
W=int(sys.argv[1])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':W,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#5-4'); await pg.wait_for_timeout(700)
        await (await pg.query_selector('#s54 canvas.main')).screenshot(path='test/p54a_%d.png'%W)
        await pg.evaluate('S54.P=1.015e5; S54.draw();'); await pg.wait_for_timeout(60)
        await (await pg.query_selector('#s54 canvas.main')).screenshot(path='test/p54b_%d.png'%W)
        print(errs); await b.close()
asyncio.run(main())
