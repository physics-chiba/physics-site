import asyncio
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1440,'height':1000}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL+'#1-1'); await pg.wait_for_timeout(700)
        bt=await pg.query_selector('#s11 .prepbox .hbtn'); print('disabled', await bt.is_disabled())
        bb=await bt.bounding_box(); await pg.mouse.click(bb['x']+10,bb['y']+8); await pg.wait_for_timeout(350)
        await (await pg.query_selector('#s11 .sL')).screenshot(path='test/t11.png')
        print('toast:', await pg.evaluate('(document.querySelector("#s11 .toast")||{}).textContent'))
        await pg.evaluate('gotoSec("s12")'); await pg.wait_for_timeout(400)
        await pg.click('#s12 button[data-chk="fgas"]'); await pg.wait_for_timeout(400)
        await (await pg.query_selector('#s12 .pnrow')).screenshot(path='test/t12.png')
        await pg.evaluate('gotoSec("s15")'); await pg.wait_for_timeout(400)
        dis=await pg.query_selector('#s15 .prepbox button:disabled')
        if dis:
            bb=await dis.bounding_box(); await pg.mouse.click(bb['x']+8,bb['y']+8); await pg.wait_for_timeout(350)
            print('toast15:', await pg.evaluate('(document.querySelector("#s15 .toast")||{}).textContent'))
        await pg.evaluate('gotoSec("s21")'); await pg.wait_for_timeout(400)
        for i,(sel,v,name) in enumerate([('#s21 .parts21:not(.p2) .tbar input',1.0,'c'),('#s21 .parts21:not(.p2) .tbar input',5.85,'m')]):
            await pg.evaluate('(()=>{var i=document.querySelector("%s"); var mx=parseFloat(i.max); i.value=%f; i.dispatchEvent(new Event("input",{bubbles:true}));})()'%(sel,v))
            await pg.wait_for_timeout(200)
            await (await pg.query_selector('#s21 canvas.main')).screenshot(path='test/t21%s.png'%name)
        print(errs); await b.close()
asyncio.run(main())
