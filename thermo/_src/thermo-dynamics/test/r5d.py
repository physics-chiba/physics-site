import asyncio
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1440,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#4-1'); await pg.wait_for_timeout(500)
        await pg.click('#s41 button.play'); await pg.wait_for_timeout(5000)
        await (await pg.query_selector('#s41 canvas.main')).screenshot(path='test/g41.png')
        await pg.evaluate('gotoSec("s42")'); await pg.wait_for_timeout(300)
        await pg.click('#s42 button.play'); await pg.wait_for_timeout(4000)
        await (await pg.query_selector('#s42')).screenshot(path='test/g42.png')
        await pg.evaluate('gotoSec("s51")'); await pg.wait_for_timeout(300)
        await (await pg.query_selector('#s51 .sechead')).screenshot(path='test/g51.png')
        print(errs); await b.close()
asyncio.run(main())
