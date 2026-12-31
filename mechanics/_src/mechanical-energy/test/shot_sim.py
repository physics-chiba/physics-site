# python3 -I shot_sim.py <html> <outdir> <sim> <W> <frac,frac,...> [vars json]
import sys, pathlib, json
from playwright.sync_api import sync_playwright
PAGE = pathlib.Path(sys.argv[1]).resolve(); OUT = pathlib.Path(sys.argv[2]).resolve(); OUT.mkdir(parents=True, exist_ok=True)
sid = sys.argv[3]; W = int(sys.argv[4]); fr = [float(x) for x in sys.argv[5].split(',')]
vv = json.loads(sys.argv[6]) if len(sys.argv) > 6 else {}
with sync_playwright() as pw:
    b = pw.chromium.launch(); p = b.new_page(viewport={'width': W, 'height': 1000})
    p.goto(PAGE.as_uri()); p.wait_for_timeout(1200)
    p.evaluate('(id) => { gotoSim(id); TEST.pause(); }', sid); p.wait_for_timeout(300)
    if vv: p.evaluate('(vv) => { var o = {}; DEFS[st.cur].vars.forEach(function (x) { o[x.k] = x.def; }); Object.keys(vv).forEach(function (k) { o[k] = vv[k]; }); TEST.set({vars: o}); }', vv)
    for f in fr:
        p.evaluate('(f) => { var d = DEFS[st.cur], s = st.sims[st.cur]; s.t = d.tEnd(V(s)) * f; s.playing = false; setPlayLabel(); renderActive(); }', f)
        p.wait_for_timeout(250)
        el = p.query_selector('.simsec[data-sim="%s"] .cv' % sid) or p.query_selector('.simsec[data-sim="%s"]' % sid)
        tag = '%s_%d_%s%s.png' % (sid, W, ('%.2f' % f), ('_' + '_'.join('%s%s' % kv for kv in vv.items()) if vv else ''))
        el.screenshot(path=str(OUT / tag)); print(tag)
    b.close()
