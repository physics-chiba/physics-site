import asyncio
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#2-1-1'); await pg.wait_for_timeout(600)
        await (await pg.query_selector('#s21 .sL')).screenshot(path='test/ns21.png')
        await pg.evaluate('gotoSec("s31")'); await pg.wait_for_timeout(400)
        await (await pg.query_selector('#s31 .sL')).screenshot(path='test/ns31.png')
        await pg.evaluate('gotoSec("s51")'); await pg.wait_for_timeout(400)
        await (await pg.query_selector('#s51')).screenshot(path='test/ns51.png')
        print(errs); await b.close()
asyncio.run(main())
