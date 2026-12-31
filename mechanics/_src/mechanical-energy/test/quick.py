import sys, pathlib
from playwright.sync_api import sync_playwright
PAGE = pathlib.Path(sys.argv[1]).resolve(); OUT = pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
widths = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '1440,390').split(',')]
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for W in widths:
        p = b.new_page(viewport={'width': W, 'height': 900}); errs = []
        p.on('pageerror', lambda e: errs.append(str(e)))
        p.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        p.goto(PAGE.as_uri()); p.wait_for_timeout(1500)
        p.evaluate('() => window.__hero && window.__hero.frame(2.2)')
        p.screenshot(path=str(OUT / ('hero_%d.png' % W)))
        h = p.evaluate("() => { var h=document.getElementById('hero'); return h.offsetTop+h.offsetHeight; }")
        p.evaluate('(y) => window.scrollTo(0, y - 10)', h); p.wait_for_timeout(400)
        p.screenshot(path=str(OUT / ('chap_%d.png' % W)))
        p.evaluate('(y) => window.scrollTo(0, y + 900)', h); p.wait_for_timeout(400)
        p.screenshot(path=str(OUT / ('sec_%d.png' % W)))
        p.evaluate('() => window.scrollTo(0, document.documentElement.scrollHeight)'); p.wait_for_timeout(400)
        p.screenshot(path=str(OUT / ('foot_%d.png' % W)))
        sw = p.evaluate('() => document.documentElement.scrollWidth - window.innerWidth')
        print(W, 'errors', errs, 'hscroll', sw)
        p.close()
    b.close()
