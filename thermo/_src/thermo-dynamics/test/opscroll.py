# 第33回：③ 章で操作したあと、「変化」の行〜変化後のパネルの下が画面に入るか（タブレットの大きさで）
from playwright.sync_api import sync_playwright
from tdpath import URL, OUT   # ページの場所と出力先（tdpath.py）
VP=[(1180,820),(1024,768),(1024,700),(1133,744),(1133,680),(744,1133),(1366,650),(820,1180),(768,1024),(1440,900),(390,844)]
# 第52回：ページが「どこへスクロールせよ」と命令したかを記録する
SPY="window.__to=null;{const o=window.scrollTo.bind(window);window.scrollTo=function(a,b){window.__to=typeof a==='object'?a.top:b;return o.apply(null,arguments);};}"
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in VP:
        pg=b.new_page(viewport={'width':w,'height':h}); pg.add_init_script(SPY); out=[]
        for hs,s,sim in (('#3-1','s31','S31'),('#3-2','s32','S32'),('#3-3','s3c','S3C')):
            pg.goto(URL+hs); pg.wait_for_timeout(4000)   # 第36回：アドレスで開いたときの位置合わせ（約 3.5 秒）が終わってから
            pg.evaluate("()=>window.scrollTo(0,0)"); pg.wait_for_timeout(200)
            pg.evaluate(f"()=>{{var s=document.getElementById('{s}'); s.scrollIntoView(); }}"); pg.wait_for_timeout(200)
            pg.evaluate("()=>{window.__to=null;}")
            pg.evaluate(f"()=>{{document.querySelector('#{s} .prepbox .hbtn:not([disabled])').click();}}")
            # 第52回：決まった時間だけ待つと、描画の遅い PC ではスクロールが始まる前・途中で測ってしまう。
            #   ページが命令した位置（SPY が記録）に着くまで待つ（最大 30 秒。着かなければ NG）。1.5 秒は必ず待つ
            t=pg.evaluate("""async()=>{const t0=performance.now(), go=()=>__to===null || Math.abs(scrollY-Math.max(0,Math.min(__to,document.documentElement.scrollHeight-innerHeight)))<=2;
              for(;;){ await new Promise(r=>setTimeout(r,50)); const n=performance.now()-t0; if(n>1500 && go()) return Math.round(n); if(n>30000) return -1; }}""")
            r=pg.evaluate(f"""()=>{{var s=document.getElementById('{s}'), row=s.querySelector('.row1b')||s.querySelector('.ctrls'), cv={sim}.cv, th=document.getElementById('tabs').getBoundingClientRect().height;
              var top=row.getBoundingClientRect().top, bot=cv.getBoundingClientRect().top+{sim}._pb; return [Math.round(th), Math.round(top), Math.round(bot), innerHeight, Math.round(bot-top)]}}""")
            ok = t>=0 and r[1]>=r[0]-2 and r[2]<=r[3]+2
            out.append(f"{s}: need {r[4]} / avail {r[3]-r[0]} {'OK' if ok else 'NG'} (top {r[1]} bot {r[2]})"+('' if t>=0 else ' ← 30 秒待っても命令した位置に着かない'))
        print(w,h,' | '.join(out))
        pg.close()   # 第52回：閉じないと、後ろの幅ほど遅くなる
    b.close()
