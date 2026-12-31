# -*- coding: utf-8 -*-
"""作業前／後の記録：TEST.check()、何もしていないときの CPU、全モード・全セクションのスクリーンショット（1440・390）。
使い方: python3 -I record.py <html> <outdir>"""
import sys, json, pathlib
from playwright.sync_api import sync_playwright
PAGE = pathlib.Path(sys.argv[1]).resolve(); OUT = pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
def cpu(p, sec=5):
    c = p.context.new_cdp_session(p); c.send('Performance.enable')
    def td(): return {m['name']: m['value'] for m in c.send('Performance.getMetrics')['metrics']}['TaskDuration']
    a = td(); p.wait_for_timeout(sec * 1000); b = td()
    return round((b - a) / sec * 100, 2)
res = {}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for W in [1440, 390]:
        p = b.new_page(viewport={'width': W, 'height': 900}); errs = []; reqs = []
        p.on('pageerror', lambda e: errs.append(str(e)))
        p.on('request', lambda r: reqs.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        p.goto(PAGE.as_uri()); p.wait_for_timeout(1500)
        if W == 1440:
            res['check'] = p.evaluate('() => window.TEST.check()')
            p.evaluate('() => window.scrollTo(0,0)'); p.wait_for_timeout(500)
            res['cpu_idle_top'] = cpu(p)
            p.screenshot(path=str(OUT / ('top_%d.png' % W)))
        ids = p.evaluate('() => window.TEST.sims()')
        for sid in ids:
            p.evaluate('(id) => window.TEST.goto(id)', sid); p.wait_for_timeout(250)
            el = p.query_selector('.simsec[data-sim="%s"]' % sid)
            if el: el.screenshot(path=str(OUT / ('%s_%d.png' % (sid, W))))
        p.screenshot(path=str(OUT / ('last_%d.png' % W)), full_page=False)
        res['errors_%d' % W] = errs; res['ext_requests_%d' % W] = reqs[:10]
        p.close()
    b.close()
json.dump(res, open(OUT / 'record.json', 'w'), ensure_ascii=False, indent=1, sort_keys=True)
print('cpu', res.get('cpu_idle_top'), 'errors', res['errors_1440'], res['errors_390'], 'ext', res['ext_requests_1440'])
