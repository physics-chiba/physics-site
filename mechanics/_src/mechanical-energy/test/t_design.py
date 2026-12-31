# -*- coding: utf-8 -*-
"""第32回（デザイン移植）の確認。python3 -I t_design.py <新しい html> <元の html>"""
import sys, json, pathlib
from playwright.sync_api import sync_playwright
NEW = pathlib.Path(sys.argv[1]).resolve(); OLD = pathlib.Path(sys.argv[2]).resolve()
NG = []; INFO = {}
def cpu(p, sec=5):
    c = p.context.new_cdp_session(p); c.send('Performance.enable')
    td = lambda: {m['name']: m['value'] for m in c.send('Performance.getMetrics')['metrics']}['TaskDuration']
    a = td(); p.wait_for_timeout(sec * 1000); return round((td() - a) / sec * 100, 2)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    # 1. TEST.check をくらべる
    chk = {}
    for nm, f in [('old', OLD), ('new', NEW)]:
        p = b.new_page(viewport={'width': 1440, 'height': 900}); p.goto(f.as_uri()); p.wait_for_timeout(1200)
        chk[nm] = p.evaluate('() => window.TEST.check()'); p.close()
    diff = sorted(k for k in set(chk['old']) | set(chk['new']) if chk['old'].get(k) != chk['new'].get(k))
    INFO['check_diff'] = diff
    if diff: NG.append('TEST.check がちがう: %s' % diff)
    # 2. 全シミュレーション：▶ スタート → スクロール位置 → 最後まで
    p = b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; reqs = []
    p.on('pageerror', lambda e: errs.append(str(e)))
    p.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    p.on('request', lambda r: reqs.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
    p.goto(NEW.as_uri()); p.wait_for_timeout(1500)
    INFO['cpu_idle_top'] = cpu(p)
    p.evaluate('() => gotoSim("m1-3")'); p.wait_for_timeout(1500)
    INFO['cpu_idle_sec'] = cpu(p)
    p.evaluate('() => window.scrollTo(0, 0)'); p.wait_for_timeout(500)
    ids = p.evaluate('() => window.TEST.sims()')
    pos = []
    for sid in ids:
        p.evaluate('(id) => { gotoSim(id); window.TEST.pause(); }', sid); p.wait_for_timeout(250)
        p.evaluate('(id) => { useSim(id); st.focus = id; $("bPlay").click(); }', sid); p.wait_for_timeout(250)
        r = p.evaluate('''(id) => { useSim(id); var b = $("bPlay"), row = b.closest(".ctrl") || b;
            var nav = document.getElementById("tabs").getBoundingClientRect().bottom;
            return { top: row.getBoundingClientRect().top, nav: nav, playing: st.sims[id].playing }; }''', sid)
        pos.append((sid, round(r['top'] - r['nav'], 1)))
        if abs(r['top'] - r['nav'] - 8) > 2: NG.append('%s スタートの帯の位置 %.1f（タブ列の下 +8 のはず）' % (sid, r['top'] - r['nav']))
        if not r['playing']: NG.append(sid + ' 再生されない')
        p.evaluate('(id) => { useSim(id); window.TEST.toEnd(); }', sid); p.wait_for_timeout(120)
        lab = p.evaluate('(id) => { useSim(id); return $("bPlay").textContent; }', sid)
        if '最初から' not in lab: NG.append(sid + ' 終わりのボタン: ' + lab)
        bad = p.evaluate('(id) => /NaN|undefined|Infinity/.test(document.querySelector(\'.simsec[data-sim="\'+id+\'"]\').innerText)', sid)
        if bad: NG.append(sid + ' 画面に NaN など')
    INFO['start_pos'] = pos
    # 3. 3 段の式：全シミュレーションで全グラフを開いて、はみ出しを数える
    over = []
    for W in [1440, 1024, 390, 320]:
        p.set_viewport_size({'width': W, 'height': 900})
        for sid in ids:
            p.evaluate('(id) => { gotoSim(id); window.TEST.pause(); }', sid); p.wait_for_timeout(60)
            p.evaluate('''(id) => { useSim(id); var s = st.sims[id], d = DEFS[id]; graphsOf(d, s).forEach(function (g) { s.open[g.key] = true; }); window.TEST.toEnd(); renderActive(); }''', sid)
            p.wait_for_timeout(120)
            o = p.evaluate('''(id) => { var sec = document.querySelector('.simsec[data-sim="' + id + '"]'), out = [];
                Array.prototype.forEach.call(sec.querySelectorAll('.fv'), function (fv) {
                  if (!fv.offsetParent) return;
                  var r = fv.getBoundingClientRect(), k = fv.firstElementChild;
                  if (!k) return; var rk = k.getBoundingClientRect();
                  if ((fv.classList.contains('fwrap') && fv.scrollWidth > fv.clientWidth + 1) || rk.right > r.right + 1.5 || rk.left < r.left - 1.5) out.push(fv.textContent.slice(0, 40)); });
                return out; }''', sid)
            if o: over.append((W, sid, o[:3]))
    INFO['formula_overflow'] = over
    if over: NG.append('式のはみ出し %d 件' % len(over))
    # 4. 横スクロール
    hs = {}
    for (W, H) in [(320, 700), (360, 760), (390, 844), (414, 896), (768, 1024), (1024, 768), (1280, 800), (1440, 900), (844, 390), (1024, 768)]:
        p.set_viewport_size({'width': W, 'height': H})
        for m in ['m1-1', 'm2-1', 'm3-1']:
            p.evaluate('(id) => gotoSim(id)', m); p.wait_for_timeout(200)
            if p.evaluate('() => document.documentElement.scrollWidth > window.innerWidth + 1'): hs.setdefault('%dx%d' % (W, H), []).append(m)
    INFO['hscroll'] = hs
    if hs: NG.append('横スクロール %s' % hs)
    # 5. アドレス
    adr = {}
    for h, want in [('#m1-9', 'm1-9'), ('#1-9', 'm1-9'), ('#m3-4', 'm3-4'), ('#2', 'm2-1'), ('#zzz', 'm1-1'), ('#constructor', 'm1-1'), ('#2-3', 'm2-3')]:
        q = b.new_page(viewport={'width': 1440, 'height': 900}); q.goto(NEW.as_uri() + h); q.wait_for_timeout(900)
        got = q.evaluate('() => st.view'); adr[h] = got
        if got != want: NG.append('アドレス %s → %s（%s のはず）' % (h, got, want))
        q.close()
    INFO['address'] = adr
    # 6. 共通フッター・外部通信・エラー
    html = NEW.read_text(encoding='utf-8')
    if 'physics-chiba.goatcounter.com' not in html or 'sg-glow' not in html: NG.append('共通フッターがない')
    if 'scroll-behavior:smooth' in html.replace(' ', ''): NG.append('smooth がある')
    INFO['errors'] = errs; INFO['ext'] = reqs
    if errs: NG.append('エラー %s' % errs[:3])
    if reqs: NG.append('外部通信 %s' % reqs[:3])
    if INFO['cpu_idle_sec'] > 5: NG.append('CPU %.1f%%' % INFO['cpu_idle_sec'])
    b.close()
json.dump(INFO, open("t_design_out.json","w"), ensure_ascii=False, indent=1); print({k: (v if k != "formula_overflow" else len(v)) for k, v in INFO.items() if k not in ("start_pos",)}); print("start_pos", INFO["start_pos"][:5]); print("overflow widths", sorted(set(x[0] for x in INFO["formula_overflow"])))
print('\n'.join('NG ' + x for x in NG) if NG else 'OK')
