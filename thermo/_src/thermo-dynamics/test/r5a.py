import asyncio, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    W=int(sys.argv[1])
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':W,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(400)
        await pg.evaluate('gotoSec("s11")'); await pg.wait_for_timeout(300)
        await (await pg.query_selector('#s11 .prepbox')).screenshot(path=f'test/a11p_{W}.png')
        await pg.click('#s11 #bPlay'); await pg.wait_for_timeout(1300)
        await pg.click('#s11 .seg2[data-g=cont] .pb[data-v=bath]'); await pg.click('#s11 .hbtn[data-h="1"]'); await pg.wait_for_timeout(700)
        await (await pg.query_selector('#s11 canvas.main')).screenshot(path=f'test/a11b_{W}.png')
        await pg.click('#s11 .seg2[data-g=cont] .pb[data-v=ins]'); await pg.click('#s11 .hbtn[data-h="-1"]'); await pg.wait_for_timeout(600)
        await (await pg.query_selector('#s11 canvas.main')).screenshot(path=f'test/a11c_{W}.png')
        await pg.evaluate('gotoSec("s12")'); await pg.wait_for_timeout(400)
        await (await pg.query_selector('#s12 .sL')).screenshot(path=f'test/a12_{W}.png')
        await pg.click('#s12 button[data-v=u]'); await pg.wait_for_timeout(1500)
        await pg.click('#s12 button[data-v=uw]'); await pg.wait_for_timeout(250)
        await (await pg.query_selector('#s12 canvas.main')).screenshot(path=f'test/a12w_{W}.png')
        await pg.evaluate('gotoSec("s13")'); await pg.wait_for_timeout(300)
        await pg.click('#s13 .mbtn[data-m="1"]'); await pg.wait_for_timeout(2500)
        await (await pg.query_selector('#s13 .sL')).screenshot(path=f'test/a13_{W}.png')
        await pg.evaluate('gotoSec("s14")'); await pg.wait_for_timeout(300)
        await (await pg.query_selector('#s14 .ctrls')).screenshot(path=f'test/a14_{W}.png')
        await pg.evaluate('gotoSec("s15")'); await pg.wait_for_timeout(300)
        await pg.click('#s15 button.seg[data-v=boyle]'); await pg.wait_for_timeout(200)
        await pg.click('#s15 .mbtn[data-m="1"]'); await pg.wait_for_timeout(300)
        await (await pg.query_selector('#s15 .sL')).screenshot(path=f'test/a15_{W}.png')
        print(errs); await b.close()
asyncio.run(main())
