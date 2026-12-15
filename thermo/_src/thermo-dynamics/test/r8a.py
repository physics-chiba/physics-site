import asyncio
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1440,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#3-1'); await pg.wait_for_timeout(600)
        await (await pg.query_selector('#s31 .ctrls')).screenshot(path='test/o31.png')
        # isothermal: choose T, pull then push (compression)
        await pg.click('#s31 button.seg[data-g="path"][data-v="T"]'); await pg.wait_for_timeout(200)
        await pg.click('#s31 .prepbox .mbtn[data-m="1"]'); await pg.wait_for_timeout(2500)
        await pg.click('#s31 .prepbox .mbtn[data-m="-1"]'); await pg.wait_for_timeout(1200)
        await (await pg.query_selector('#s31 canvas.main')).screenshot(path='test/o31b.png')
        await pg.wait_for_timeout(1500)
        await (await pg.query_selector('#s31 canvas.main')).screenshot(path='test/o31c.png')
        print(errs); await b.close()
asyncio.run(main())
