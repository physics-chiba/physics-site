import asyncio, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        for W,H in [(1440,900),(390,844)]:
            pg=await b.new_page(viewport={'width':W,'height':H}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(500)
            async def shot(s,n): await (await pg.query_selector('#'+s)).screenshot(path=f'{OUT}r11_{n}_{W}.png')
            # 1-2 horizontal
            await pg.evaluate('gotoSec("s12")'); await pg.wait_for_timeout(600); await shot('s12','12')
            # 3-2 : 定積, heat a bit
            await pg.evaluate('gotoSec("s32")'); await pg.wait_for_timeout(300)
            await pg.click('#s32 .seg[data-v="V"]'); await pg.wait_for_timeout(200)
            await pg.click('#s32 .prepbox .hbtn[data-h="1"]'); await pg.wait_for_timeout(1500)
            await pg.click('#s32 .tvbtn'); await pg.wait_for_timeout(300); await shot('s32','32')
            # 3-3 : 定積 heat x3 then 定圧
            await pg.evaluate('gotoSec("s3c")'); await pg.wait_for_timeout(300)
            for i in range(3):
                await pg.click('#s3c .prepbox .hbtn[data-h="1"]'); await pg.wait_for_timeout(1100)
            await shot('s3c','3c_a')
            await pg.click('#s3c .seg[data-v="T"]'); await pg.wait_for_timeout(200)
            await pg.evaluate('[...document.querySelectorAll("#s3c .prepbox .mbtn")].filter(b=>!b.disabled).pop().click()'); await pg.wait_for_timeout(1100)
            await pg.click('#s3c .tvbtn'); await pg.wait_for_timeout(300); await shot('s3c','3c_b')
            # 3-4
            await pg.evaluate('gotoSec("s33")'); await pg.wait_for_timeout(300)
            await pg.evaluate('document.querySelector("#s33 details.di34").open=true'); await pg.click('#s33 button.b.play'); await pg.wait_for_timeout(9000); await shot('s33','33')
            # 5-3 until float
            await pg.evaluate('gotoSec("s53")'); await pg.wait_for_timeout(300)
            await pg.click('#s53 .hbtn[data-until]'); await pg.wait_for_timeout(9000); await shot('s53','53')
            print(W, errs)
            await pg.close()
        await b.close()
asyncio.run(main())
