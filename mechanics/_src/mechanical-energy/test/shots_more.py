import sys, pathlib, re
from playwright.sync_api import sync_playwright
PAGE = pathlib.Path(sys.argv[1]).resolve(); OUT = pathlib.Path(sys.argv[2]).resolve(); OUT.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = b.new_page(viewport={'width': 1440, 'height': 900}); p.goto(PAGE.as_uri()); p.wait_for_timeout(1500)
    # 目次パネル
    p.click('#bToc'); p.wait_for_timeout(400); p.screenshot(path=str(OUT / 'toc_1440.png')); p.keyboard.press('Escape')
    # ページ一覧
    p.evaluate('() => window.scrollTo(0, 1200)'); p.wait_for_timeout(300)
    p.click('#bPages'); p.wait_for_timeout(500); p.screenshot(path=str(OUT / 'drawer_1440.png')); p.keyboard.press('Escape'); p.wait_for_timeout(400)
    # モード 2・3 の節（2-1 終わり・仕事の分析）
    for sid in ['m2-1', 'm3-4']:
        p.evaluate('(id) => { gotoSim(id); TEST.toEnd(); }', sid); p.wait_for_timeout(500)
        p.evaluate('(id) => { var e = document.querySelector(\'.simsec[data-sim="\'+id+\'"]\'); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 70); }', sid); p.wait_for_timeout(500)
        p.screenshot(path=str(OUT / ('%s_1440.png' % sid)))
        p.evaluate('() => window.scrollBy(0, 650)'); p.wait_for_timeout(400)
        p.screenshot(path=str(OUT / ('%s_1440_b.png' % sid)))
    # 凡例・URL のあたり
    p.evaluate("() => { var e = document.getElementById('legend'); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 200); }"); p.wait_for_timeout(400)
    p.screenshot(path=str(OUT / 'legend_1440.png'))
    # 印刷
    p.emulate_media(media='print'); p.evaluate('() => window.scrollTo(0,0)'); p.wait_for_timeout(300)
    p.screenshot(path=str(OUT / 'print_1440.png')); p.emulate_media(media='screen')
    p.close()
    # スクリプトなし（骨組み）
    html = PAGE.read_text(encoding='utf-8')
    nos = re.sub(r'<script[\s\S]*?</script>', '', html)
    tmp = OUT / 'noscript.html'; tmp.write_text(nos, encoding='utf-8')
    for W in [1440, 390]:
        q = b.new_page(viewport={'width': W, 'height': 900}); q.goto(tmp.as_uri()); q.wait_for_timeout(500)
        q.screenshot(path=str(OUT / ('skeleton_%d.png' % W))); q.close()
    # 1024
    q = b.new_page(viewport={'width': 1024, 'height': 768}); q.goto(PAGE.as_uri()); q.wait_for_timeout(1500)
    h = q.evaluate("() => { var h=document.getElementById('hero'); return h.offsetTop+h.offsetHeight; }")
    q.evaluate('(y) => window.scrollTo(0, y + 600)', h); q.wait_for_timeout(400)
    q.screenshot(path=str(OUT / 'sec_1024.png')); q.close()
    b.close()
