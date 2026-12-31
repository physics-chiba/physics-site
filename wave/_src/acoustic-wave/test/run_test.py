"""acoustic-wave.html の自動テスト。 python3 test/run_test.py （2 回走らせて、結果が完全に一致することを確かめる）
・物理の検算（TEST.check）／ページエラー 0／外部への通信 0／共通フッター
・320〜1440 px と横置き 844×390 で横スクロールなし、はみ出しなし
・モード①：最後まで再生・図が上下しない・次元の切りかえ・波長・🔊・視点の総なめ・復習カード・ヒーロー
（節の id：a1s1＝①-1、a1s2＝①-2、a1s3＝①-3）
"""
import json, sys, os, glob
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'out', 'acoustic-wave.html'); PAGE = 'file://' + os.path.abspath(OUT)
EXE = (glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome') or [None])[0]
SIZES = [(320, 640), (360, 740), (390, 844), (768, 1024), (1024, 768), (1440, 900), (844, 390)]


def one(_): return run_once()


def run_once():
    r = {}; html = open(OUT, encoding='utf-8').read(); foot = open(os.path.join(HERE, '..', 'src', '99_footer.html'), encoding='utf-8').read().rstrip()
    r['footer'] = [foot in html, 'physics-chiba.goatcounter.com' in html, 'sg-glow' in html]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=EXE); errs, ext = [], []
        def page(w, h):
            g = b.new_page(viewport={'width': w, 'height': h})
            g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            g.on('request', lambda q: ext.append(q.url) if not q.url.startswith(('file:', 'data:', 'blob:')) else None)
            g.goto(PAGE); g.wait_for_timeout(700); return g
        g = page(1440, 900); J = g.evaluate
        r['check'] = J('TEST.check()'); r['title'] = J('document.title'); r['nums'] = J("[...document.querySelectorAll('article.sec .secnum')].map(e=>e.textContent.trim()).join(' ')")
        # ヒーロー：動く・要点カードで章へ・図の再生で止まる。スタートの光は押すと消える
        r['hero'] = J("(()=>{const c=document.querySelector('#hero canvas'),o=[__hero.running()];__hero.frame(.3);const a=c.toDataURL();__hero.frame(.6);o.push(a!==c.toDataURL());__hero.start();o.push(__hero.running());return o;})()")
        r['glow'] = [J("document.getElementById('bPlay').classList.contains('sg-glow')")]; J("scrollToSec('a1s1')"); g.wait_for_timeout(300); g.click('#bPlay'); g.wait_for_timeout(500)
        r['glow'] += [J("document.getElementById('bPlay').classList.contains('sg-glow')"), J("document.getElementById('bPlay').textContent"), J('__hero.running()'), J('REV.running()')]
        r['ideas'] = J("[...document.querySelectorAll('#hero .ideas a')].map(a=>{a.click();const m=document.querySelector('.mode.on');return m.id+' '+m.textContent.includes('準備中');})"); J("activateMode('mode1')")
        # 最後まで再生：▶ 最初から・図の上はしと節の高さが動かない・同時に動くのは 1 つ
        r['play'] = {k + str(d): J("""([k,d])=>{const s=TEST.sims()[k];if(k==='a1s1')s.dSeg.children[d].click();s.resetT();const top=()=>s.cw.getBoundingClientRect().top+scrollY,h=()=>document.getElementById(k).offsetHeight,a=top(),ha=h();s.togglePlay();
          const n=Object.values(TEST.sims()).filter(q=>q.playing).length;let mv=0,mh=0;for(let i=0;i<3000&&s.playing;i++){s.step(.05);mv=Math.max(mv,Math.abs(top()-a));mh=Math.max(mh,Math.abs(h()-ha));}
          const o=[n,s.bPlay.textContent,+(s.t-s.tEnd()).toFixed(6),mv<.5,mh<.5];s.resetT();return o;}""", [k, d]) for k, d in [('a1s1', 0), ('a1s1', 1), ('a1s1', 2), ('a1s2', 0)]}
        # 次元を切りかえても、時刻・図の位置・節の高さは同じ
        r['dim'] = J("""()=>{const s=TEST.sims().a1s1,o=[];s.setT(6);const T=()=>[s.t,s.cw.getBoundingClientRect().top+scrollY,document.getElementById('a1s1').offsetHeight].join(),a=T(),u=[];for(const i of [0,1,2]){s.dSeg.children[i].click();o.push(T()===a);u.push(s.cv.toDataURL());}o.push(new Set(u).size);return o;}""")
        # 振動数を全部動かす：波長の表示・聞こえない知らせ・図が出る。気温
        r['freq'] = J("""()=>{const s=TEST.sims().a1s1,o=[];s._noZoom=true;M11.f.forEach(f=>{s.v.lf=lg(f);s.changed('lf');for(const i of [0,1,2])s.dSeg.children[i].click();o.push([f,s.lamNow.querySelector('b').textContent,s.spkMsg.classList.contains('on'),s.sl.lf.row.querySelector('.vv,.val')?.textContent,s.note.textContent.match(/1\\/\\d+/)[0]]);});s._noZoom=false;s.toDefaults();s.v.tc=-20;s.changed('tc');o.push(s.lamNow.querySelector('b').textContent);s.toDefaults();o.push(s.lamNow.querySelector('b').textContent,s.dim,s.t);return o;}""")
        # 🔊：押したときだけ・もう一度で止まる
        r['spk'] = J("""()=>{const s=TEST.sims().a1s1,o=[AUDIO.owner()||null];s.spk.click();o.push(AUDIO.owner(),s.spk.textContent);s.spk.click();o.push(AUDIO.owner()||null,s.spk.textContent);return o;}""")
        # 3 次元：実際にドラッグ・どの向きでも図が枠の中で消えない
        J("(()=>{const s=TEST.sims().a1s1;s.setT(s.tEnd());s.dSeg.children[2].click();s.cv.scrollIntoView({block:'center'})})()"); q = J("(()=>{const c=TEST.sims().a1s1.cv.getBoundingClientRect();return [c.left+c.width/2,c.top+c.height/2]})()")
        g.mouse.move(*q); g.mouse.down(); g.mouse.move(q[0] + 100, q[1] + 60, steps=8); g.mouse.up(); r['cam'] = J("[+TEST.sims().a1s1.cam.az.toFixed(2),+TEST.sims().a1s1.cam.el.toFixed(2)]")
        r['cam_all'] = J("""()=>{const bad=[],s=TEST.sims().a1s1;for(let az=-180;az<180;az+=15)for(let el=0;el<=88;el+=11){s.cam.az=az;s.cam.el=el;s.draw();const c=s.cv,W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data;let ink=0,edge=0;for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=3){const i=(y*W+x)*4;if(d[i]<235){ink++;if(x<3||y<3||x>W-5||y>H-5)edge++;}}if(ink<900||edge)bad.push([az,el,ink,edge]);}s.toDefaults();return bad;}""")
        # ①-3：リンクと、絵が動くこと
        r['rev'] = J("""()=>{const c=[...document.querySelectorAll('#a1s3 canvas')],u=()=>c.map(x=>x.toDataURL());REV.frame(.4);const a=u();REV.frame(1.3);return [u().map((x,i)=>x!==a[i]),[...document.querySelectorAll('#a1s3 a')].map(x=>x.getAttribute('href'))];}""")
        r['sizes'] = {}
        for w, h in SIZES:
            g = page(w, h)
            r['sizes'][f'{w}x{h}'] = g.evaluate("""()=>{const s=TEST.sims().a1s1,o=[],bad=[];for(const i of [0,1,2]){s.dSeg.children[i].click();o.push(document.documentElement.scrollWidth-innerWidth);document.querySelectorAll('#hero *,#wrap *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1&&!e.closest('.katex'))bad.push(e.tagName+'.'+e.className);});
              document.querySelectorAll('.qcard,.varbox,.vpanel,.playbar,.nowrow,.specbar .spl,table,.revcard,#hero .ideas a,#tabs .tabs-in').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+1)bad.push('in '+e.className+(e.scrollWidth-e.clientWidth));});}
              return [o,[...new Set(bad)],s.cv.getBoundingClientRect().height<innerHeight-60];}"""); g.close()
        # スマホ（指でさわる）：🔊・次元・スタートを順にタップ
        c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2); g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(PAGE); g.wait_for_timeout(700)
        g.tap('#a1s1 .spk'); g.tap('#a1s1 .dim button:nth-child(3)'); g.tap('#bPlay'); g.wait_for_timeout(300)
        r['touch'] = g.evaluate("[AUDIO.owner(),TEST.sims().a1s1.dim,TEST.sims().a1s1.playing,TEST.sims().a1s1.t>0,document.documentElement.scrollWidth]"); c.close()
        r['errors'] = errs; r['external'] = ext; b.close()
    return r


from concurrent.futures import ProcessPoolExecutor      # 2 回を同時に走らせる（たがいに独立）
with ProcessPoolExecutor(2) as ex: a, b = list(ex.map(one, range(2)))
print(json.dumps(a, ensure_ascii=False, indent=1)); print('2 回一致：', json.dumps(a) == json.dumps(b))
