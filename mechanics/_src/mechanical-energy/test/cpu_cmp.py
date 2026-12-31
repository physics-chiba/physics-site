import sys, pathlib
from playwright.sync_api import sync_playwright
def cpu(p, sec=4):
    c = p.context.new_cdp_session(p); c.send('Performance.enable')
    td = lambda: {m['name']: m['value'] for m in c.send('Performance.getMetrics')['metrics']}['TaskDuration']
    a = td(); p.wait_for_timeout(sec * 1000); return round((td() - a) / sec * 100, 1)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for f, sid in [(sys.argv[1], sys.argv[2]), (sys.argv[3], sys.argv[4])]:
        p = b.new_page(viewport={'width': 1440, 'height': 900}); p.goto(pathlib.Path(f).resolve().as_uri()); p.wait_for_timeout(1500)
        top = cpu(p)
        p.evaluate('(id) => TEST.goto(id)', sid); p.wait_for_timeout(2000)
        sec = cpu(p)
        p.evaluate("() => document.querySelectorAll('#bPlay').forEach(function(b){b.__sgDone=1;b.classList.remove('sg-glow');b.classList.remove('pulse')})"); p.wait_for_timeout(600)
        noglow = cpu(p)
        print(pathlib.Path(f).name, 'top', top, 'sec', sec, 'noglow', noglow)
        p.close()
    b.close()
