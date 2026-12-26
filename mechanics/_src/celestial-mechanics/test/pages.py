"""全節の画面のテスト。  python test/pages.py <HTML> <幅x高さ,…> [play]
   着地は、図の上に「描画対象」の切りかえがある節だけスマホで 73px になる（切りかえを隠さないため。前の版も同じ）
   横スクロール（ページ全体・箱の中）、アドレスで開いたときの見出しの位置、エラー、外への読みこみ
   play を付けると、自動で動かないか／スタート→最後で「▶ 最初から」→もう一度／すべて戻す／止まっているときの CPU も見る"""
import sys, os, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
U = "file:///" + os.path.abspath(sys.argv[1]).replace("\\", "/").replace(" ", "%20"); t0 = time.time()
SC = """()=>{const o=[...document.querySelectorAll('body *')].filter(e=>{const c=getComputedStyle(e);return /auto|scroll/.test(c.overflowX)&&e.clientWidth>0&&e.scrollWidth>e.clientWidth+1}).map(e=>(e.closest('article')||{id:'?'}).id+' '+(e.className||e.tagName)+' '+(e.scrollWidth-e.clientWidth));
 return [document.documentElement.scrollWidth-innerWidth,[...new Set(o)]]}"""
# 書体が届き、飛び終わって、位置が 0.6 秒動かなくなるまで待つ（PC が混んでいると飛ぶ前に測ってしまうため。最長 12 秒）
STILL = """async()=>{await document.fonts.ready;const w=ms=>new Promise(r=>setTimeout(r,ms));const t0=Date.now();let y=-1,n=0;while(Date.now()-t0<12000){await new Promise(r=>requestAnimationFrame(r));await w(100);const v=scrollY+'/'+document.documentElement.scrollHeight;if(v===y&&scrollY>0){if(++n>=6)return 1}else n=0;y=v}return 0}"""
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for wh in sys.argv[2].split(","):
        w, h = map(int, wh.split("x")); er, ex, g, sc = [], [], {}, {}
        pg = b.new_page(viewport={"width": w, "height": h}); pg.set_default_timeout(90000); pg.on("pageerror", lambda e: er.append(str(e)))
        pg.on("request", lambda r: None if r.url.startswith(("file:", "data:", "blob:")) or "gc.zgo.at" in r.url or "goatcounter" in r.url else ex.append(r.url))
        pg.goto(U, wait_until="domcontentloaded"); pg.wait_for_function("window.TEST"); ids = pg.evaluate("TEST.sims()")
        for i in ids:
            pg.goto("about:blank"); pg.goto(U + "#" + i, wait_until="domcontentloaded"); pg.wait_for_function("window.TEST"); pg.evaluate(STILL)
            g[i] = pg.evaluate("i=>{const s=document.getElementById('sec__'+i),t=s.querySelector('.simtitle').getBoundingClientRect().top;return Math.round(t-tabBarH())}", i)
            if i in ("m1-1", "m2-2", "m3-1", "m4-3"):
                pg.evaluate("()=>{TEST.sims().forEach(i=>0);TEST.openAll()}"); pg.wait_for_timeout(200); r = pg.evaluate(SC)
                if r[0] > 0 or r[1]: sc[i] = r
        ng = {k: v for k, v in g.items() if not 15 <= v <= 85}; bad += len(ng) + len(sc) + len(er) + len(ex)
        print(wh, "着地", min(g.values()), "〜", max(g.values()), "範囲の外", ng, "横スクロール", sc, "エラー", er, "外", ex, flush=True)
        if "play" in sys.argv:
            for i in [i for i in ids if len(sys.argv) < 5 or i.startswith(tuple(sys.argv[4].split(',')))]:
                pg.goto("about:blank"); pg.goto(U + "#" + i, wait_until="domcontentloaded"); pg.wait_for_function("window.TEST"); pg.wait_for_timeout(500)
                S = f"st.sims['{i}']"; bt = pg.locator(f"#sec__{i} [id=bPlay]"); L = lambda: bt.inner_text().strip(); T = lambda: pg.evaluate(S + ".t")
                n = []; n.append(("自動で動かない", T() == 0 and not pg.evaluate("Object.values(st.sims).some(s=>s.playing)")))
                c = pg.context.new_cdp_session(pg); c.send("Performance.enable"); q = lambda: {m["name"]: m["value"] for m in c.send("Performance.getMetrics")["metrics"]}["TaskDuration"]
                pg.wait_for_timeout(9500); x = q(); pg.wait_for_timeout(1500); cpu = (q() - x) / 1.5 * 100
                f0 = pg.evaluate(f"JSON.stringify({S}.v)"); bt.click(); pg.wait_for_timeout(400); n.append(("スタート", T() > 0 and "一時停止" in L()))
                n.append(("再生の帯がタブの下", abs(pg.evaluate(f"document.querySelector('#sec__{i} [id=bPlay]').getBoundingClientRect().top-tabBarH()")) < 60))
                bt.click(); a = T(); pg.wait_for_timeout(200); n.append(("一時停止", T() == a and "スタート" in L()))
                pg.evaluate(f"()=>{{const d=DEFS['{i}'],s={S};const E=typeof d.tEnd==='function'?withSim('{i}',()=>d.tEnd(V(s),s)):d.tEnd;s.t=E*.985}}"); bt.click()
                try: pg.wait_for_function(f"document.querySelector('#sec__{i} [id=bPlay]').innerText.includes('最初から')", timeout=15000); e = True
                except Exception: e = False
                n.append(("最後で止まる", e)); bt.click(); pg.wait_for_timeout(250); n.append(("もう一度", pg.evaluate(S + ".playing") and pg.evaluate(f"(()=>{{const d=DEFS['{i}'],s={S};const E=typeof d.tEnd==='function'?withSim('{i}',()=>d.tEnd(V(s),s)):d.tEnd;return s.t<E*.5}})()")))
                pg.locator(f"#sec__{i} [id=bResetAll]").click(); pg.wait_for_timeout(250); n.append(("すべて戻す", T() == 0 and not pg.evaluate(S + ".playing") and pg.evaluate(f"JSON.stringify({S}.v)") == f0))
                k = [a for a, o in n if not o]; bad += len(k) + (cpu > 7); print("  ", i, "NG " + str(k) if k else "OK", "CPU %.1f%%" % cpu, flush=True)
            print("  エラー", er); bad += len(er)
        pg.close()
    b.close()
print("だめ", bad, "／%d 秒" % (time.time() - t0))
