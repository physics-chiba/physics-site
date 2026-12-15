import asyncio, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
W=int(sys.argv[1]); secs=sys.argv[2].split(',')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':W,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        for s in secs:
            act=None
            if ':' in s: s,act=s.split(':',1)
            await pg.evaluate('gotoSec("%s")'%s); await pg.wait_for_timeout(400)
            if act:
                for a in act.split(';'):
                    if a.startswith('w'): await pg.wait_for_timeout(int(a[1:]))
                    else: await pg.click(a)
            await (await pg.query_selector('#'+s)).screenshot(path='test/x_%s_%d.png'%(s,W))
        print(errs); await b.close()
asyncio.run(main())
