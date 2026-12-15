import asyncio
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1440,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#2-1-1'); await pg.wait_for_timeout(700)
        for t,n in [(1.3,'a'),(1.9,'b'),(5.67+0.25,'m')]:
            await pg.evaluate('S21.run.t=%f; S21.draw1? S21.draw1() : S21.draw();'%t); await pg.wait_for_timeout(100)
            await (await pg.query_selector('#s21 canvas.main')).screenshot(path='test/t21%s.png'%n)
        await pg.evaluate('S21.run2.t=2.05; S21.draw2();'); await (await pg.query_selector('#s21 canvas.c2')).screenshot(path='test/t21d.png')
        await pg.evaluate('gotoSec("s22")'); await pg.wait_for_timeout(300)
        await pg.click('#s22 button.play'); await pg.wait_for_timeout(2500)
        await (await pg.query_selector('#s22 canvas.main')).screenshot(path='test/t22.png')
        print(errs); await b.close()
asyncio.run(main())
