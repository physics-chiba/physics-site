import asyncio
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#4-2'); await pg.wait_for_timeout(500)
        await pg.click('#s42 button.play'); await pg.wait_for_timeout(3000)
        await (await pg.query_selector('#s42 canvas')).screenshot(path='test/n42.png')
        for s in ['s12','s33']:
            await pg.evaluate('gotoSec("%s")'%s); await pg.wait_for_timeout(400)
            await (await pg.query_selector('#'+s+' .sL')).screenshot(path='test/n%s.png'%s)
        print(errs); await b.close()
asyncio.run(main())
