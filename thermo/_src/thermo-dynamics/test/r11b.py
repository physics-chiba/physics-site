import asyncio
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1440,'height':900}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await pg.evaluate('gotoSec("s12")'); await pg.wait_for_timeout(300)
        for x in await pg.query_selector_all('#s12 .chkb'): await x.click()
        await pg.wait_for_timeout(500)
        cv=await pg.query_selector('#s12 canvas'); await cv.screenshot(path='test/r11_12f.png')
        await pg.click('#s12 .seg:nth-child(3)'); await pg.wait_for_timeout(1500); await cv.screenshot(path='test/r11_12g.png')
        print(errs); await b.close()
asyncio.run(main())
