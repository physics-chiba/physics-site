import sys, pathlib, json
from playwright.sync_api import sync_playwright
PAGE = pathlib.Path(sys.argv[1]).resolve(); sid = sys.argv[2]; W = int(sys.argv[3])
with sync_playwright() as pw:
    b = pw.chromium.launch(); p = b.new_page(viewport={'width': W, 'height': 900})
    p.goto(PAGE.as_uri()); p.wait_for_timeout(1200)
    p.evaluate('(id) => { gotoSim(id); window.TEST.pause(); useSim(id); var s = st.sims[id], d = DEFS[id]; graphsOf(d, s).forEach(function (g) { s.open[g.key] = true; }); window.TEST.toEnd(); renderActive(); }', sid)
    p.wait_for_timeout(300)
    r = p.evaluate('''(id) => { var sec = document.querySelector('.simsec[data-sim="' + id + '"]'), out = [];
        Array.prototype.forEach.call(sec.querySelectorAll('.fv'), function (fv) { if (!fv.offsetParent) return;
          var r = fv.getBoundingClientRect(), k = fv.firstElementChild, rk = k.getBoundingClientRect();
          out.push({cls: fv.className, par: fv.parentNode.className + ' / ' + fv.closest('[class]').parentNode.className, sw: fv.scrollWidth, cw: fv.clientWidth, r: Math.round(r.right), rk: Math.round(rk.right), h: Math.round(r.height), fs: fv.style.fontSize, tr: k.style.transform, ws: getComputedStyle(fv).whiteSpace, ov: getComputedStyle(fv).overflow, t: fv.textContent.slice(0, 30)}); });
        return out; }''', sid)
    for x in r: print(json.dumps(x, ensure_ascii=False))
    el = p.query_selector('.simsec[data-sim="%s"] .side' % sid)
    el.screenshot(path='/tmp/claude-0/-home-claude/f2907bc0-581b-5f20-b654-03d7b1b5fbc3/scratchpad/me32/dbg_side.png')
    b.close()
