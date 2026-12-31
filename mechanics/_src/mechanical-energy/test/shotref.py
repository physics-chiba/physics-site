import sys, pathlib
from playwright.sync_api import sync_playwright
PAGE = pathlib.Path(sys.argv[1]).resolve(); OUT = pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for W in [1440, 1024, 390]:
        p = b.new_page(viewport={'width': W, 'height': 900})
        p.goto(PAGE.as_uri()); p.wait_for_timeout(1800)
        p.screenshot(path=str(OUT / ('hero_%d.png' % W)))
        h = p.evaluate("() => { var h=document.getElementById('hero'); return h? h.offsetTop+h.offsetHeight : 0; }")
        p.evaluate('(y) => window.scrollTo(0, y - 10)', h); p.wait_for_timeout(500)
        p.screenshot(path=str(OUT / ('chap_%d.png' % W)))
        p.evaluate('(y) => window.scrollTo(0, y + 700)', h); p.wait_for_timeout(500)
        p.screenshot(path=str(OUT / ('sec_%d.png' % W)))
        p.evaluate('() => window.scrollTo(0, document.documentElement.scrollHeight)'); p.wait_for_timeout(500)
        p.screenshot(path=str(OUT / ('foot_%d.png' % W)))
        p.close()
    b.close()
