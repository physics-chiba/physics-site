# 第33回：③ 章で操作したあと、「変化」の行〜変化後のパネルの下が画面に入るか（タブレットの大きさで）
from playwright.sync_api import sync_playwright
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
VP=[(1180,820),(1024,768),(1024,700),(1133,744),(1133,680),(744,1133),(1366,650),(820,1180),(768,1024),(1440,900),(390,844)]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in VP:
        pg=b.new_page(viewport={'width':w,'height':h}); out=[]
        for hs,s,sim in (('#3-1','s31','S31'),('#3-2','s32','S32'),('#3-3','s3c','S3C')):
            pg.goto(URL+hs); pg.wait_for_timeout(4000)   # 第36回：アドレスで開いたときの位置合わせ（約 3.5 秒）が終わってから
            pg.evaluate("()=>window.scrollTo(0,0)"); pg.wait_for_timeout(200)
            pg.evaluate(f"()=>{{var s=document.getElementById('{s}'); s.scrollIntoView(); }}"); pg.wait_for_timeout(200)
            pg.evaluate(f"()=>{{document.querySelector('#{s} .prepbox .hbtn:not([disabled])').click();}}")
            # 第52回：1.5 秒と決めて待つと、遅い PC ではスクロールの途中で測ってしまう。位置が 1 秒間変わらなくなるまで待つ（最大 12 秒。1.5 秒は必ず待つ）
            t=pg.evaluate("""async()=>{const t0=performance.now(); let y=scrollY, c=t0;
              for(;;){ await new Promise(r=>setTimeout(r,50)); const n=performance.now(); if(Math.abs(scrollY-y)>0.5){ y=scrollY; c=n; } if((n-t0>1500 && n-c>1000) || n-t0>12000) return Math.round(c-t0); }}""")
            r=pg.evaluate(f"""()=>{{var s=document.getElementById('{s}'), row=s.querySelector('.row1b')||s.querySelector('.ctrls'), cv={sim}.cv, th=document.getElementById('tabs').getBoundingClientRect().height;
              var top=row.getBoundingClientRect().top, bot=cv.getBoundingClientRect().top+{sim}._pb; return [Math.round(th), Math.round(top), Math.round(bot), innerHeight, Math.round(bot-top)]}}""")
            ok = r[1]>=r[0]-2 and r[2]<=r[3]+2
            out.append(f"{s}: need {r[4]} / avail {r[3]-r[0]} {'OK' if ok else 'NG'} (top {r[1]} bot {r[2]}, {t} ms で止まった)")
        print(w,h,' | '.join(out))
        pg.close()   # 第52回：閉じないと後ろの幅ほど遅くなり、スクロールの途中で測ってしまう
    b.close()
