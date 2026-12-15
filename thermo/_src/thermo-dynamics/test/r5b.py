import asyncio, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    W=int(sys.argv[1])
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':W,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#2-1-1'); await pg.wait_for_timeout(600)
        await pg.click('#s21 .pt21[data-p="1"] button.play'); await pg.wait_for_timeout(1500)
        await pg.click('#s21 .pt21[data-p="2"] button.play'); await pg.wait_for_timeout(5600)
        await (await pg.query_selector('#s21')).screenshot(path=f'{OUT}c21_{W}.png')
        await pg.evaluate('S21.run2.t=12.99'); await pg.wait_for_timeout(600)
        await (await pg.query_selector('#s21 canvas.c2')).screenshot(path=f'{OUT}c21e_{W}.png')
        for s in ['s22','s23','s24']:
            await pg.evaluate(f'gotoSec("{s}")'); await pg.wait_for_timeout(300)
            if s=='s22':
                await pg.click('#s22 button.play'); await pg.wait_for_timeout(3000)
            await (await pg.query_selector(f'#{s}')).screenshot(path=f'{OUT}c{s}_{W}.png')
        print(errs, await pg.evaluate('location.hash')); await b.close()
asyncio.run(main())
