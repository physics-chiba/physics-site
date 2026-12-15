# 第36回：節のアドレス（#3-1 など）で開いたとき、見出しが帯に隠れず、帯の下端＋約 24px に来るか。全節 × 幅。
# 使い方：python3 test/landing.py 320 390 ...（幅）。さらに目次（コンテンツ一覧）から飛んだときも各幅 6 節で確かめる。
import sys
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
from playwright.sync_api import sync_playwright
URL=URL
JS="""(sid)=>{var tb=document.getElementById('tabs'), r=tb.getBoundingClientRect(), el=document.getElementById(sid), h=el.querySelector('.sechead');
 return [Math.round(r.top), Math.round(r.bottom), Math.round(h.getBoundingClientRect().top)]}"""
widths=[int(x) for x in sys.argv[1:]] or [320,390,768,1024,1280,1440]
bad=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in widths:
        pg=b.new_page(viewport={'width':w,'height':900 if w>=768 else 800}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL); pg.wait_for_timeout(800)
        toc=pg.evaluate("()=>{var o=[],seen={}; document.querySelectorAll('a[data-toc]').forEach(a=>{var h=a.getAttribute('href'); if(h&&!seen[h]){seen[h]=1;o.push([h.slice(1),a.dataset.toc]);}}); return o}")
        res=[]
        for addr,sid in toc:
            pg.goto('about:blank'); pg.goto(URL+'#'+addr); pg.wait_for_timeout(3900)
            t,bt,ht=pg.evaluate(JS, sid); gap=ht-bt; ok = t<=1 and 18<=gap<=30
            if not ok: bad+=1
            res.append(f"{addr}:{gap}{'' if ok else '✗(top '+str(t)+')'}")
        # 目次から飛ぶ（ページ内）
        jr=[]
        for addr,sid in toc[::4]:
            pg.evaluate("()=>window.scrollTo(0,0)"); pg.wait_for_timeout(100)
            pg.evaluate(f"()=>document.querySelector('a[data-toc=\"{sid}\"]').click()"); pg.wait_for_timeout(2200)
            t,bt,ht=pg.evaluate(JS, sid); gap=ht-bt; ok= t<=1 and 18<=gap<=30
            if not ok: bad+=1
            jr.append(f"{addr}:{gap}{'' if ok else '✗'}")
        print(w, 'errs',len(errs), 'bar',bt, '| load', ' '.join(res), '| toc', ' '.join(jr), flush=True)
        pg.close()
    b.close()
print('NG', bad)
