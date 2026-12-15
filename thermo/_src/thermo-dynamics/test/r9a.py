import asyncio, sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
W=int(sys.argv[1])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':W,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#3-3'); await pg.wait_for_timeout(700)
        async def op(sel, n=1):
            for i in range(n):
                await pg.click(sel); await pg.wait_for_timeout(1050)
        # rectangle-ish cycle: V heat x4 (p 1->2), weight x2, P heat x2 (V 2.5->3.5), V cool x4 (p->1), weights off x2, P cool x2
        await op('#s3c .prepbox .hbtn[data-h="1"]',4)
        await op('#s3c .prepbox .wbtn[data-w="1"]',2)
        await pg.click('#s3c button.seg[data-v="P"]'); await pg.wait_for_timeout(100)
        await op('#s3c .prepbox .hbtn[data-h="1"]',2)
        await (await pg.query_selector('#s3c')).screenshot(path='test/c3_mid_%d.png'%W)
        await pg.click('#s3c button.seg[data-v="V"]'); await pg.wait_for_timeout(100)
        await op('#s3c .prepbox .hbtn[data-h="-1"]',4)
        await op('#s3c .prepbox .wbtn[data-w="-1"]',2)
        await pg.click('#s3c button.seg[data-v="P"]'); await pg.wait_for_timeout(100)
        await op('#s3c .prepbox .hbtn[data-h="-1"]',2)
        await pg.wait_for_timeout(300)
        await (await pg.query_selector('#s3c')).screenshot(path='test/c3_done_%d.png'%W)
        print(await pg.evaluate('document.querySelector("#s3c .msgbox").innerText.slice(0,200)'))
        print(errs); await b.close()
asyncio.run(main())
