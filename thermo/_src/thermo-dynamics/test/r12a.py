import asyncio, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
# usage: r12a.py W sec "js-or-click;..." name
async def main():
    W=int(sys.argv[1]); sec=sys.argv[2]; acts=sys.argv[3]; name=sys.argv[4]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':W,'height':900}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await pg.evaluate(f'gotoSec("{sec}")'); await pg.wait_for_timeout(400)
        for a in [x for x in acts.split(';;') if x.strip()]:
            if a.startswith('w'): await pg.wait_for_timeout(int(a[1:]))
            elif a.startswith('js:'): await pg.evaluate(a[3:])
            else: await pg.click(a)
        await (await pg.query_selector('#'+sec)).screenshot(path=f'test/{name}_{W}.png'); print(W, sec, errs); await b.close()
asyncio.run(main())
