import asyncio
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1440,'height':900}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await pg.evaluate('gotoSec("s3c")'); await pg.wait_for_timeout(300)
        await pg.click('#s3c button.seg[data-v="V"]'); await pg.fill('#s3c .tgt[data-t="T"]','400')
        await pg.click('#s3c .hbtn[data-h="1"]'); await pg.wait_for_timeout(2500)
        print('after heat', await pg.evaluate("[document.querySelector('#s3c .tgt[data-t=\"T\"]').value, Math.round(S3C.Tof(S3C.V,S3C.p))]"))
        await pg.fill('#s3c .tgt[data-t="T"]','500'); await pg.click('#s3c .resetall'); await pg.wait_for_timeout(300)
        print('after reset', await pg.evaluate("document.querySelector('#s3c .tgt[data-t=\"T\"]').value"))
        print(errs); await b.close()
asyncio.run(main())
