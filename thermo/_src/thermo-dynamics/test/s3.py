import asyncio, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    W=int(sys.argv[1])
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':W,'height':900}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await (await pg.query_selector('#hero canvas')).screenshot(path=f'{OUT}h_{W}.png')
        for s in ['s31','s32','s33','s41','s42']:
            await pg.evaluate(f'gotoSec("{s}")'); await pg.wait_for_timeout(300)
            b2=await pg.query_selector(f'#{s} #bPlay, #{s} .play')
            if b2: await b2.click(); await pg.wait_for_timeout(1600)
            await (await pg.query_selector(f'#{s} canvas.main')).screenshot(path=f'{OUT}x_{s}_{W}.png')
        print(errs); await b.close()
asyncio.run(main())
