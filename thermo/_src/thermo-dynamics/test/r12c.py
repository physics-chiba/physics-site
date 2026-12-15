import asyncio
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        for W in [1440,390]:
            ctx=await b.new_context(viewport={'width':W,'height':900}, accept_downloads=True); pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(500)
            await pg.evaluate('gotoSec("s3c")'); await pg.wait_for_timeout(300)
            await pg.evaluate('''()=>{ var S=S3C; function r(){ for(var i=0;i<30&&S.cur;i++) S.tick(0.2); }
              S.weight(1); S.kind="V"; S.op("V",1);r(); S.op("V",1);r(); S.kind="P"; S.op("P",1);r(); S.op("P",1);r(); S.kind="V"; S.op("V",-1);r(); S.op("V",-1);r(); S.weight(-1); S.kind="P"; S.op("P",-1);r(); S.op("P",-1);r(); S.draw(); }''')
            await pg.wait_for_timeout(900)
            await (await pg.query_selector('#s3c')).screenshot(path=f'{OUT}r12_3c_done_{W}.png')
            async with pg.expect_download() as dl: await pg.click('#s3c .savecyc')
            d=await dl.value; await d.save_as(f'{OUT}r12_cyc_{W}.pdf'); print('pdf', d.suggested_filename)
            await pg.evaluate('S3C.saved=false')
            await pg.click('#s3c .prepbox .hbtn[data-h="1"]'); await pg.wait_for_timeout(300)
            await (await pg.query_selector('#s3c canvas.main')).screenshot(path=f'{OUT}r12_3c_ask_{W}.png')
            await pg.click('#s3c .askbox .an'); await pg.wait_for_timeout(1500)
            print(W, errs, await pg.evaluate('[S3C.done, S3C.steps.length]'))
            await ctx.close()
        await b.close()
asyncio.run(main())
