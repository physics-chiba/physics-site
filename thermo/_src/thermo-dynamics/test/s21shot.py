import sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in [int(x) for x in sys.argv[1:]]:
        pg=b.new_page(viewport={'width':w,'height':900}); pg.goto(URL+'#2-1-1'); pg.wait_for_timeout(1200)
        pg.evaluate("()=>document.getElementById('s21').scrollIntoView()"); pg.wait_for_timeout(800)
        pg.evaluate("()=>{var r=document.querySelector('#s21 .pt21[data-p=\"2\"] input[type=range]'); r.value=r.max; r.dispatchEvent(new Event('input',{bubbles:true})); }"); pg.wait_for_timeout(300)
        pg.locator('#s21 canvas.c2').screenshot(path=f'{OUT}s21_{w}.png')
        pg.locator('#s21 .secdesc').screenshot(path=f'{OUT}s21desc_{w}.png')
    b.close()
