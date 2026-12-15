import asyncio,sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        for W in [1440,390]:
            pg=await b.new_page(viewport={'width':W,'height':900}); await pg.goto(URL); await pg.wait_for_timeout(500)
            for s in sys.argv[1:]:
                await pg.evaluate(f'gotoSec("{s}")'); await pg.wait_for_timeout(400)
                el=await pg.query_selector(f'#{s} .tbar'); await el.screenshot(path=f'test/tb_{s}_{W}.png')
                print(s,W,await pg.evaluate(f'''(()=>{{var t=document.querySelector('#{s} .tbar'),i=t.querySelector('input').getBoundingClientRect(),m=t.querySelector('.tmarks');return [t.getBoundingClientRect().height,i.top-t.getBoundingClientRect().top,i.height,m?m.getBoundingClientRect().top-t.getBoundingClientRect().top:null]}})()'''))
            await pg.close()
        await b.close()
asyncio.run(main())
