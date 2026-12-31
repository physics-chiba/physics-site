"""スマホ（タッチ）での確認。 python3 test/phone.py"""
import os, sys, glob, json
from concurrent.futures import ProcessPoolExecutor
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); PAGE = 'file://' + os.path.abspath(os.path.join(HERE, '..', 'out', 'wave.html'))
EXE = (glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome') or [None])[0]


def one(dn):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=EXE); c = b.new_context(**p.devices[dn]); g = c.new_page(); errs = []; J = g.evaluate
        g.on('pageerror', lambda e: errs.append(str(e))); g.goto(PAGE); g.wait_for_timeout(900); cdp = c.new_cdp_session(g); r = {}
        def drag(x, y, dx, dy):
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
            for k in range(1, 11): cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x + dx * k / 10, 'y': y + dy * k / 10}]}); g.wait_for_timeout(16)
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); g.wait_for_timeout(100)
        def mid(js):      # 画面に入ってから上の節の高さが決まるので、2 回合わせてから位置を測る
            for _ in (0, 1): J(f"{js}.scrollIntoView({{block:'center'}})"); g.wait_for_timeout(200)
            return J(f"(()=>{{const c={js};const r=c.getBoundingClientRect();return {{x:r.left+r.width/2,y:r.top+r.height/2,l:r.left,t:r.top}};}})()")
        g.tap('#bPlay'); g.wait_for_timeout(200); r['tap_play'] = J('TEST.sims().m1s0.playing'); J('TEST.sims().m1s0.resetT()')
        q = mid('TEST.sims().m1s0.pcv[2]'); y0 = J('scrollY'); drag(q['x'], q['y'], 60, 30); r['cam0'] = J('TEST.sims().m1s0.cam.az!==0') and J('scrollY') == y0
        q = mid('TEST.sims().m1s1.cv'); d = J('(()=>{const s=TEST.sims().m1s1,G=m1s1Geo(s.W,s.H);return {x:G.x0+3*G.SX,y:G.cy,s:G.SX};})()'); drag(q['l'] + d['x'], q['t'] + d['y'], d['s'], 0); r['dragP'] = J('TEST.sims().m1s1.v.x')
        q = mid('TEST.sims().m1s2.cv'); d = J('(()=>{const s=TEST.sims().m1s2,G=m1s1Geo(s.W,s.H);return {x:G.x0+4*G.SX,y:G.cy,s:G.SX};})()'); drag(q['l'] + d['x'], q['t'] + d['y'], -2 * d['s'], 0); r['dragB'] = J('TEST.sims().m1s2.v.x')
        q = mid('TEST.sims().m1s3.cv'); drag(q['x'], q['y'], 50, 0); r['cam3'] = J('+TEST.sims().m1s3.cam.az.toFixed(1)')
        J("activateMode('mode2')"); g.wait_for_timeout(300); q = mid('TEST.sims().m2s2.cv'); d = J('(()=>{const s=TEST.sims().m2s2,G=m2Geo(s.W,s);return {x:G.cx+s.P[0]*G.S,y:G.cy-s.P[1]*G.S,s:G.S};})()'); y0 = J('scrollY'); drag(q['l'] + d['x'], q['t'] + d['y'], -d['s'], d['s']); r['P2'] = J('TEST.sims().m2s2.P.map(v=>+v.toFixed(1))'); r['P2s'] = J('scrollY') == y0
        g.tap('#m2s2 .seg.dim button:nth-child(2)'); q = mid('TEST.sims().m2s2.cv'); drag(q['x'], q['y'] - 60, 50, 20); r['cam2'] = J('+TEST.sims().m2s2.cam.az.toFixed(1)'); J("activateMode('mode1')")
        # ③〜⑤：点 P・射線・観測者は指で動かせる。どの節もスタートを指で押すと動く
        J("activateMode('mode3')"); g.wait_for_timeout(300); J("TEST.sims().m3s3.b1r.id='ray1'"); g.tap('#ray1'); q = mid('TEST.sims().m3s3.cv'); d = J('(()=>{const s=TEST.sims().m3s3,G=m3Geo(s.W,s);return {x:m3X(G)(s.x0||0),y:m3Y(G)(0),s:G.S,x0:s.x0};})()'); drag(q['l'] + d['x'], q['t'] + d['y'] - 4, d['s'], 0); r['ray'] = J('TEST.sims().m3s3.x0') != d['x0']
        st = []
        for k in ('m3s1', 'm3sB', 'm3s2', 'm3sP', 'm3s3', 'm4s1', 'm4s2', 'm4s3', 'm4s4', 'm5s1', 'm5s2', 'm5s3', 'm6s1', 'm6s2', 'm6s3', 'm6s4'):
            J(f"activateMode('mode{k[1]}')"); mid(f'TEST.sims().{k}.bPlay'); g.tap(f'#{k} button.play'); g.wait_for_timeout(250); st.append(J(f'TEST.sims().{k}.playing&&TEST.sims().{k}.t>0')); J(f'TEST.sims().{k}.resetT()')
        r['taps'] = st; J("activateMode('mode1')")
        J("scrollToSec('m1s4')"); g.wait_for_timeout(300)
        for i in (0, 1, 2): g.tap(f'#m1s4 .predbox .pg:nth-of-type({i + 1}) .seg button:nth-child(2)')
        g.tap('#m1s4 button.play'); g.wait_for_timeout(200); r['m1s4'] = J('[TEST.sims().m1s4.shown,TEST.sims().m1s4.playing]')
        r['pin'] = J("(()=>{const p=document.querySelector('.secpin');return !p||!p.classList.contains('on');})()"); r['hscroll'] = J('document.documentElement.scrollWidth<=innerWidth')
        # いちばん高い図が 1 画面に入る（横置きも）
        g.set_viewport_size({'width': 844, 'height': 390}); g.wait_for_timeout(400); r['land_h'] = J("Math.max(...[...document.querySelectorAll('.mode.on canvas')].filter(c=>c.offsetParent).map(c=>c.offsetHeight))"); r['land_scroll'] = J('document.documentElement.scrollWidth<=innerWidth')
        r['errors'] = errs; b.close(); return dn, r


if __name__ == '__main__':
    with ProcessPoolExecutor(2) as ex: res = list(ex.map(one, ['iPhone 13', 'Pixel 7']))
    for x in res: print(json.dumps(x, ensure_ascii=False))
    ok = all(r['tap_play'] and r['cam0'] and r['dragP'] == 4 and r['dragB'] == 2 and r['P2'] != [2, 3] and r['P2s'] and r['cam2'] != 0 and r['ray'] and all(r['taps']) and r['cam3'] != -38 and all(r['m1s4']) and r['pin'] and r['hscroll'] and r['land_scroll'] and not r['errors'] for _, r in res)
    print('判定:', 'OK' if ok else 'NG'); sys.exit(0 if ok else 1)
