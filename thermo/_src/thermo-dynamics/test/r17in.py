import asyncio
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1440,'height':900}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await pg.evaluate('gotoSec("s3c")'); await pg.wait_for_timeout(300)
        q='''()=>{ var t=document.querySelector('#s3c .tgt[data-t="T"]'), v=document.querySelector('#s3c .tgt[data-t="V"]'); return [t.disabled,t.min,t.max,t.step,v.disabled,v.min,v.max]; }'''
        for k in ['V','P','T','A']:
            await pg.click(f'#s3c button.seg[data-v="{k}"]'); await pg.wait_for_timeout(150); print(k, await pg.evaluate(q))
        await pg.click('#s3c button.seg[data-v="T"]'); await pg.fill('#s3c .tgt[data-t="V"]','9'); await pg.dispatch_event('#s3c .tgt[data-t="V"]','change')
        print('clamped', await pg.evaluate("document.querySelector('#s3c .tgt[data-t=\"V\"]').value"))
        await pg.fill('#s3c .tgt[data-t="V"]','4'); await pg.click('#s3c .mbtn[data-m="1"]'); await pg.wait_for_timeout(1500)
        print('V after', await pg.evaluate('S3C.V'))
        await (await pg.query_selector('#s3c .ctrls')).screenshot(path='test/r17_ctrls.png')
        print(errs); await b.close()
asyncio.run(main())
