"""wave.html の自動テスト。 python3 test/run_test.py （2 回走らせて、結果が完全に一致することを確かめる）
・物理の検算（TEST.check）／ページエラー 0／外部への通信 0／共通フッター
・320〜1440 px で横スクロールなし、式やカードの中のはみ出しなし
・▶ スタートの光・再生・図が上下しない・ドラッグ・①-4 の予想のしくみ・ヒーロー
"""
import json, sys, os, glob
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'out', 'wave.html'); PAGE = 'file://' + os.path.abspath(OUT)
EXE = (glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome') or [None])[0]
WIDTHS = [320, 360, 390, 768, 1024, 1440]
OVER = """()=>{const bad=[];document.querySelectorAll('.mode.on .qeq,.mode.on .qcard,.mode.on .eqpick,.mode.on .predbox,.mode.on .secdesc,.mode.on .ctrls,.mode.on .eqform,#hero .ideas a,#tabs .tabs-in,.card.purpose')
 .forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+1)bad.push((e.closest('article')||{}).id+' '+e.className+' '+(e.scrollWidth-e.clientWidth));});return bad;}"""


def run_once():
    r = {}
    html = open(OUT, encoding='utf-8').read()
    foot = open(os.path.join(HERE, '..', 'src', '99_footer.html'), encoding='utf-8').read().rstrip()
    r['footer'] = [foot in html, 'physics-chiba.goatcounter.com' in html, 'sg-glow' in html]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=EXE); errs, ext = [], []
        def page(w, h=900):
            g = b.new_page(viewport={'width': w, 'height': h})
            g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            g.on('request', lambda q: ext.append(q.url) if not q.url.startswith(('file:', 'data:', 'blob:')) else None)
            return g
        g = page(1440); g.goto(PAGE); g.wait_for_timeout(900); J = g.evaluate
        r['check'] = J('TEST.check()')
        # ヒーロー：動いているのは 1 枚だけ・押すと章へ・図の再生で止まる
        r['hero'] = {'cards': J("document.querySelectorAll('#hero .h5c').length"), 'on': J("document.querySelectorAll('#hero .h5c.on').length"), 'running': J('__hero.running()')}
        r['hero_px'] = J("""()=>{const px=()=>[...document.querySelectorAll('#hero .h5c canvas')].map(c=>c.toDataURL());
          const o=[];for(let k=0;k<4;k++){__hero.frame(1.1,k);const a=px();__hero.frame(1.4,k);const b=px();o.push(b.map((v,i)=>v!==a[i]?i:-1).filter(i=>i>=0));}return o;}""")
        J("document.querySelectorAll('#hero .h5c')[2].click()"); r['hero_link'] = J("[location.hash, document.querySelector('.mode.on').id]")
        J("document.querySelectorAll('#hero .ideas a')[1].click()"); r['idea2'] = J("document.querySelector('.mode.on').id")
        J("document.querySelectorAll('#hero .ideas a')[0].click()"); g.wait_for_timeout(300); r['idea1'] = J("[document.querySelector('.mode.on').id, Math.abs(document.getElementById('m1s1').getBoundingClientRect().top-document.getElementById('tabs').getBoundingClientRect().bottom)<14]")
        # ①-0：説明の文は一字も変えない
        r['desc0'] = J("document.querySelector('#m1s0 .secdesc').textContent") == '物理本編の波動分野は、物理基礎の波動を特に 2 次元に拡張していきます。その結果、波同士の重なり合いは平面的な模様を描き、私たちがよく目にする干渉や屈折、反射現象が起こります。'
        # ①-0：「1 次元にもどす」で左の図とまったく同じ絵になり、もう一度で 2 次元にもどる。波源は大きさと明るさが変わる
        r['flat'] = J("""()=>{const s=TEST.sims().m1s0,u=k=>s.pcv[k].toDataURL();s.setT(.36);const w=u(1);s.bFlat.click();const same=innerWidth>760&&u(1)===u(0),lb=[s.bFlat.textContent,s.nm2.textContent];s.bFlat.click();const back=u(1)===w;s.resetT();return [same,lb,back,s.bFlat.textContent];}""")
        r['top'] = J("""()=>{const s=TEST.sims().m1s0,u=()=>s.pcv[2].toDataURL();s.setT(.36);const w=u(),l0=s.bTop.textContent;s.bTop.click();const a=[l0==='2 次元にもどす',s.cam.az===0&&s.cam.el===90,s.bTop.textContent==='3 次元にする',u()!==w];s.bTop.click();a.push(u()===w,s.bTop.textContent===l0);s.bTop.click();s.bDef.click();a.push(s.cam.el===32&&s.bTop.textContent===l0);s.resetT();return a;}""")
        # スタートの光
        g.reload(); g.wait_for_timeout(900); r['glow'] = [J("document.getElementById('bPlay').classList.contains('sg-glow')")]
        g.click('#bPlay'); g.wait_for_timeout(500); r['glow'] += [J("document.getElementById('bPlay').classList.contains('sg-glow')"), J("document.getElementById('bPlay').textContent"), J('__hero.running()')]
        # 各節：最後まで再生 → 「▶ 最初から」、図の上はしが動かない、同時に動くのは 1 つ
        pl = {}
        for k in ['m1s0', 'm1s1', 'm1s2', 'm1s3']:
            pl[k] = J("""k=>{const s=TEST.sims()[k],top=()=>s.cw.getBoundingClientRect().top+scrollY,h=()=>document.getElementById(k).offsetHeight;s.resetT();const a=top(),ha=h();s.togglePlay();
              const n=Object.values(TEST.sims()).filter(q=>q.playing).length;let mv=0,mh=0;for(let i=0;i<4000&&s.playing;i++){s.step(.05);mv=Math.max(mv,Math.abs(top()-a));mh=Math.max(mh,Math.abs(h()-ha));}
              const o=[n,s.bPlay.textContent,+(s.t-s.tEnd()).toFixed(9),mv<.5,mh<.5];s.resetT();return o;}""", k)
        r['play'] = pl
        # ①-1：P をドラッグ・波が届く時刻
        J("scrollToSec('m1s1')"); g.wait_for_timeout(400)
        q = J("(()=>{const s=TEST.sims().m1s1,c=s.cv.getBoundingClientRect(),G=m1s1Geo(s.W,s.H);return {x:c.left+G.x0+3*G.SX,y:c.top+G.cy,d:G.SX};})()")
        g.mouse.move(q['x'], q['y']); g.mouse.down(); g.mouse.move(q['x'] + 1.5 * q['d'], q['y'], steps=8); g.mouse.up()
        r['dragP'] = J("TEST.sims().m1s1.v.x"); r['P_wait'] = J("(()=>{const s=TEST.sims().m1s1,q=m1s1Q(s);return [m1s1Y(s,q.x,q.dly-.001),Math.abs(m1s1Y(s,q.x,q.dly+.1)-m1s1Y(s,0,.1))<1e-12];})()")
        J("TEST.sims().m1s1.toDefaults()")
        # ①-1：① から順に押すと 1 段ずつ出て、吹き出しも同じ所まで出る。押しても高さは変わらない。左右 4：6
        J("TEST.sims().m1s1.setT(1.3)")
        r['steps'] = J("""()=>{const s=TEST.sims().m1s1,o=[],h=[],p=[];for(let i=0;i<6;i++){o.push([s.stp,document.querySelectorAll('#m1s1 .stpx.on').length,document.querySelectorAll('#m1s1 .stpb').length]);h.push(document.getElementById('m1s1').offsetHeight);p.push(s.cv.toDataURL());s.Rdyn.querySelector('.stpb').click();}
          s.toDefaults();return {o,h:new Set(h).size,bub:[p[0]!==p[1],p[1]!==p[2],p[2]!==p[3],p[3]===p[4]],stp:s.stp};}""")
        r['ratio'] = J("(()=>{const e=document.getElementById('m1s1'),a=e.querySelector('.sL').offsetWidth,b=e.querySelector('.sR').offsetWidth;return +(a/(a+b)).toFixed(3);})()")
        r['one_row'] = J("new Set([...document.querySelectorAll('#m1s1 .varbox .vrow')].map(e=>Math.round(e.getBoundingClientRect().top))).size")
        r['m1s3_def'] = J("[TEST.sims().m1s3.v.xc,TEST.sims().m1s3.tEnd()]")
        # ①-2：間隔のボタンと判定、ドラッグの吸いつき
        ph = []
        for i in range(4):
            J("i=>TEST.sims().m1s2.gapSeg.children[i].click()", i); ph.append(J("document.querySelector('#m1s2 .phnow').textContent"))
        r['phase'] = ph; J("TEST.sims().m1s2.toDefaults(); location.hash='#1-2'"); g.wait_for_timeout(400)
        q = J("(()=>{const s=TEST.sims().m1s2,c=s.wg.cv.getBoundingClientRect(),G=s.wg.g;return {x:c.left+G.X(s.xB),y:c.top+G.Y(m1s2Y(s.xB,s.t)),X:c.left+G.X(s.xA+2)+5};})()")
        g.mouse.move(q['x'], q['y']); g.mouse.down(); g.mouse.move(q['X'], q['y'], steps=8); g.mouse.up(); r['dragB'] = J("+TEST.sims().m1s2.xB.toFixed(6)")
        # ①-3：視点。どの向きでも図が枠の中で、消えない
        J("location.hash='#1-3'"); g.wait_for_timeout(400); q = J("(()=>{const c=TEST.sims().m1s3.cv.getBoundingClientRect();return {x:c.left+c.width/2,y:c.top+c.height/2};})()")
        g.mouse.move(q['x'], q['y']); g.mouse.down(); g.mouse.move(q['x'] + 100, q['y'] - 60, steps=10); g.mouse.up(); r['cam'] = J("[+TEST.sims().m1s3.cam.az.toFixed(2), +TEST.sims().m1s3.cam.el.toFixed(2)]")
        r['cam_all'] = J("""()=>{const bad=[];const ks=[['m1s0',s=>s.pcv[2]],['m1s3',s=>s.cv]];ks.forEach(([k,f])=>{const s=TEST.sims()[k];s.setT(.4);for(let az=-180;az<180;az+=15)for(let el=0;el<=88;el+=11){s.cam.az=az;s.cam.el=el;s.draw();
          const c=f(s),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,W=c.width,H=c.height;let ink=0,edge=0;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const i=(y*W+x)*4;if(d[i]<150||d[i+2]<150){ink++;if(x<2||y<2||x>W-4||y>H-4)edge++;}}if(ink<100||edge>0)bad.push([k,az,el,ink,edge]);}s.toDefaults();});return bad;}""")
        # ①-4：予想する前は再生できない・図が見えない・理由が出る。3 つ選ぶと再生でき、答えが出る。式を変えるとまた隠す
        J("location.hash='#1-4'"); g.wait_for_timeout(400); S = 'TEST.sims().m1s4'
        e4 = {'before': J(f"[{S}.bPlay.disabled,{S}.g2.classList.contains('hid'),getComputedStyle({S}.wg.cv).visibility,document.querySelector('#m1s4 .hidnote')!==null]")}
        J(f"{S}.bPlay.dispatchEvent(new PointerEvent('pointerdown',{{bubbles:true}}))"); e4['why'] = J("document.querySelector('#m1s4 .toast')?.textContent")
        J("document.querySelectorAll('#m1s4 .predbox .seg').forEach((s,i)=>document.querySelectorAll('#m1s4 .predbox .seg')[i].children[i===0?0:1].click())")
        e4['ready'] = J(f"[{S}.bPlay.disabled,{S}.pred]"); J(f"{S}.bPlay.click()"); g.wait_for_timeout(200)
        e4['shown'] = J(f"[{S}.shown,{S}.playing,getComputedStyle({S}.wg.cv).visibility,[...document.querySelectorAll('#m1s4 .anstab td:last-child')].map(e=>e.textContent).join('')]")
        parts = []
        for i in range(4):
            J("i=>document.querySelectorAll('#m1s4 .eqp')[i].click()", i); parts.append(J(f"[{S}.q,{S}.shown,{S}.pred.T,{S}.playing]"))
        e4['parts'] = parts; J("document.querySelectorAll('#m1s4 .eqform .seg button')[1].click()"); e4['formV'] = J(f"[{S}.q,EQN.num({S}.q)]")
        J(f"{S}.bDef.click()"); e4['def'] = J(f"{S}.q"); r['m1s4'] = e4
        # 準備中の章・タブ
        tb = []
        for i in range(5):
            J("i=>document.querySelectorAll('#tabs .tab')[i].click()", i); tb.append(J("[document.querySelector('.mode.on').id,document.querySelector('.mode.on').querySelectorAll('article.sec').length,document.querySelector('.mode.on .soon')!==null]"))
        r['tabs'] = tb
        # ページ一覧
        J("document.getElementById('bPages').click()"); g.wait_for_timeout(300); r['drawer'] = J("[document.querySelectorAll('#siteDrawer .dr-sec li').length>20, document.getElementById('siteDrawer').hidden]"); g.keyboard.press('Escape')
        g.close()
        # 幅
        wd = {}
        for w in WIDTHS:
            g = page(w); g.goto(PAGE); g.wait_for_timeout(700)
            o = [g.evaluate('document.documentElement.scrollWidth<=innerWidth'), g.evaluate(OVER)]
            for f in range(2):      # ①-4：式の 2 つの形・いちばん長い数で、はみ出しなし。答えを出した状態でも
                g.evaluate("f=>{const s=TEST.sims().m1s4;document.querySelectorAll('#m1s4 .eqform .seg button')[f].click();s.q.T=2;s.q.lam=f?3.2:1.6;m1s4New(s);s.pred={dir:1,T:2,lam:1.6};s.togglePlay();s.togglePlay();}", f)
                o += [g.evaluate('document.documentElement.scrollWidth<=innerWidth'), g.evaluate(OVER)]
            o.append(g.evaluate("(()=>{const t=[...document.querySelectorAll('#tabs .tab')];return t.every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1;})})()"))
            o.append(g.evaluate("[...document.querySelectorAll('.mode')].map(m=>{activateMode(m.id);return document.documentElement.scrollWidth<=innerWidth;}).every(x=>x)"))
            wd[w] = o; g.close()
        r['widths'] = wd; r['errors'] = errs; r['external'] = ext; b.close()
    return r


if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(2) as ex: fa, fc = ex.submit(run_once), ex.submit(run_once); a, c = fa.result(), fc.result()   # 2 回を同時に
    print(json.dumps(a, ensure_ascii=False, indent=1))
    same = json.dumps(a, sort_keys=True) == json.dumps(c, sort_keys=True)
    ok = same and a['check']['all_ok'] and not a['errors'] and not a['external'] and all(a['footer']) and not a['cam_all'] and a['flat'][0] and a['flat'][2] and all(a['top']) and a['steps']['h'] == 1 and all(a['steps']['bub']) and a['ratio'] == 0.4 and a['one_row'] == 1 and all(x[0] and not x[1] and all(x[2:6:2]) and not any(x[3:6:2]) and x[6] and x[7] for x in a['widths'].values())
    print('2 回一致:', same, ' 判定:', 'OK' if ok else 'NG'); sys.exit(0 if ok else 1)
