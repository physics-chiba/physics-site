import sys, pathlib, json, itertools
from playwright.sync_api import sync_playwright
PAGE = pathlib.Path(sys.argv[1]).resolve()
CASES = {'m1-3': [{'th': t, 'h': h} for t in (15, 30, 45, 60, 75) for h in (1, 3, 5)],
         'm1-4': [{'th': t, 'v0': v} for t in (15, 30, 45, 60, 75) for v in (3, 6, 8)],
         'm2-3': [{'k': k, 'd': d} for k in (40, 45, 50, 55, 60) for d in (0, 0.02, 0.04)],
         'm1-12': [{'k': k, 'd': d} for k in (40, 45, 50, 55, 60) for d in (0, 0.01, 0.02, 0.03, 0.04)]}
with sync_playwright() as pw:
    b = pw.chromium.launch(); p = b.new_page(viewport={'width': 1440, 'height': 1000})
    p.goto(PAGE.as_uri()); p.wait_for_timeout(1200)
    tot = 0
    for sid, cs in CASES.items():
        p.evaluate('(id) => { gotoSim(id); TEST.pause(); }', sid); p.wait_for_timeout(200)
        for vv in cs:
            p.evaluate('(vv) => { var o = {}; DEFS[st.cur].vars.forEach(function (x) { o[x.k] = x.def; }); Object.keys(vv).forEach(function (k) { o[k] = vv[k]; }); TEST.set({vars: o, opts: {showF: true, showV: true, showA: false}}); }', vv)
            for f in (0.0, 0.3, 0.62, 1.0):
                r = p.evaluate('(f) => { var d = DEFS[st.cur], s = st.sims[st.cur]; s.t = d.tEnd(V(s)) * f; window.__labelLog = []; renderActive(); return TEST.labelOverlap(); }', f)
                r = [x for x in r if x['cv'] == r[0]['cv']] if r else []
                if r:
                    tot += len(r); print(sid, vv, f, [(x['a'], x['b'], x['ox'], x['oy']) for x in r][:4])
    print('total', tot); b.close()
