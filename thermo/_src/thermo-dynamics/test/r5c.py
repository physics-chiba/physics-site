import asyncio, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    W=int(sys.argv[1])
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':W,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#3-1'); await pg.wait_for_timeout(600)
        await pg.click('#s31 .hbtn[data-h="1"]'); await pg.wait_for_timeout(1900)
        await pg.click('#s31 button.seg[data-v=T]'); await pg.click('#s31 .mbtn[data-m="1"]'); await pg.wait_for_timeout(1000)
        await (await pg.query_selector('#s31')).screenshot(path=f'{OUT}e31_{W}.png')
        await pg.click('#s31 .fbtn[data-f=ext]'); await pg.wait_for_timeout(900)
        await (await pg.query_selector('#s31 canvas.main')).screenshot(path=f'{OUT}e31x_{W}.png')
        await pg.evaluate('gotoSec("s32")'); await pg.wait_for_timeout(300)
        await pg.click('#s32 .hbtn[data-h="1"]'); await pg.wait_for_timeout(3500)
        await (await pg.query_selector('#s32 .sL')).screenshot(path=f'{OUT}e32_{W}.png')
        await pg.evaluate('gotoSec("s33")'); await pg.wait_for_timeout(400)
        await pg.click('#s33 button.play'); await pg.wait_for_timeout(3000)
        await (await pg.query_selector('#s33')).screenshot(path=f'{OUT}e33_{W}.png')
        print(errs); await b.close()
asyncio.run(main())
