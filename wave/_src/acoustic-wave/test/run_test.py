"""acoustic-wave.html の自動テスト。 python3 test/run_test.py （2 回走らせて、結果が完全に一致することを確かめる）
・物理の検算（TEST.check）／ページエラー 0／外部への通信 0／共通フッター
・320〜1440 px と横置き 844×390 で横スクロールなし、はみ出しなし
・モード①②③：最後まで再生・図が上下しない・スイッチ・🔊・ドラッグ・視点の総なめ・復習カード・ヒーロー
（節の id：a1s1〜a1s3＝①-1〜①-3、a2s1＝②-1-1、a2s2＝②-1-2、a2s3＝②-2、a2s4＝②-3、a3s1〜a3s5＝③-1〜③-5）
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
        IDS = ['a1s1', 'a1s2', 'a2s1', 'a2s2', 'a2s3', 'a2s4', 'a3s1', 'a3s2', 'a3s3', 'a3s5', 'a4s1', 'a4s3', 'a4s4']
        r['play'] = {k: J("""k=>{activateMode('mode'+k[1]);const s=TEST.sims()[k];s.resetT();const top=()=>s.cw.getBoundingClientRect().top+scrollY,h=()=>document.getElementById(k).offsetHeight,a=top(),ha=h();s.togglePlay();
          const n=Object.values(TEST.sims()).filter(q=>q.playing).length;let mv=0,mh=0;for(let i=0;i<3000&&s.playing;i++){s.step(.1);mv=Math.max(mv,Math.abs(top()-a));mh=Math.max(mh,Math.abs(h()-ha));}
          const o=[n,s.bPlay.textContent,+(s.t-s.tEnd()).toFixed(6),mv<.5,mh];s.resetT();return o;}""", k) for k in IDS}; J("activateMode('mode1')")
        # ①-1：全部の振動数で、3 つの図・オシロスコープが出て、値が正しい。スイッチとボタン
        r['m11'] = J("""()=>{const s=TEST.sims().a1s1,o=[];M11.f.forEach(f=>{s.v.f=f;s.changed('f');o.push([f,s.Rdyn.textContent.includes('NaN'),s.scope.cap.textContent.length>5]);});s.toDefaults();
          const u=()=>[s.cv,...s.pcv].map(c=>c.toDataURL()),df=(a,b)=>a.map((x,i)=>x!==b[i]);let a=u();for(const b of [s.bCr,...s.phBtns,s.bFlat,s.bTop]){b.click();const n=u();o.push([b.textContent,df(a,n)]);a=n;}s.toDefaults();return o;}""")
        # 🔊：押したときだけ・もう一度で止まる
        r['spk'] = J("""()=>['a1s1','a2s1','a2s2','a2s3'].map(k=>{activateMode(k[1]==='1'?'mode1':'mode2');const s=TEST.sims()[k],o=[AUDIO.owner()||null];s.spk.click();o.push(AUDIO.owner(),s.spk.textContent);s.spk.click();o.push(AUDIO.owner()||null,s.spk.textContent);return o;})"""); J("activateMode('mode1')")
        # 3 次元：実際にドラッグ・どの向きでも図が消えない
        q = J("(()=>{const s=TEST.sims().a1s1;s.pcv[1].scrollIntoView({block:'center'});const c=s.pcv[1].getBoundingClientRect();return [c.left+c.width/2,c.top+c.height/2]})()")
        g.mouse.move(*q); g.mouse.down(); g.mouse.move(q[0] + 100, q[1] - 40, steps=8); g.mouse.up(); r['cam'] = J("[+TEST.sims().a1s1.cam.az.toFixed(2),+TEST.sims().a1s1.cam.el.toFixed(2)]")
        r['cam_all'] = J("""()=>{const bad=[],s=TEST.sims().a1s1;s.setT(s.tEnd()/2);for(let az=-180;az<180;az+=30)for(let el=0;el<=90;el+=15){s.cam.az=az;s.cam.el=el;s.draw();const c=s.pcv[1],W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data;let k=0,n=0;for(let y=30;y<H*.75;y+=5)for(let x=30;x<W-30;x+=5){n++;const p=(y*W+x)*4;if(d[p+2]-d[p]>40)k++;}if(k<n*.04)bad.push([az,el,k,n]);}s.toDefaults();return bad;}""")
        # ②：アドレス・主役のドラッグ（観測者、管、聞く人）・スイッチ・式の入れかわり
        J("location.hash='#2-1-1'"); g.wait_for_timeout(500); r['hash'] = J("[document.querySelector('.mode.on').id,Math.round(document.getElementById('a2s1').getBoundingClientRect().top)<140]")
        def drag(k, a, d):
            c = J("k=>{const c=TEST.sims()[k].cv;c.scrollIntoView({block:'center'});const r=c.getBoundingClientRect();return [r.left,r.top];}", k); e = J(a); x, y = c[0] + e[0], c[1] + e[1]
            g.mouse.move(x, y); g.mouse.down(); g.mouse.move(x + d[0], y + d[1], steps=6); g.mouse.up(); return J("k=>[TEST.sims()[k].v,TEST.sims()[k].y]", k)
        r['drag'] = [drag('a2s1', "(()=>{const s=TEST.sims().a2s1,g=a21Geo(s.W,s.H);return [g.x0+1.2*g.S,g.cy]})()", (0, -60)), drag('a2s2', "(()=>{const s=TEST.sims().a2s2,g=a22Geo(s.W);return [g.xc+(A22.a+A22.r)*g.S,g.yc]})()", (80, 0)), drag('a2s3', "(()=>{const s=TEST.sims().a2s3;return [(44+s.v.x)*s.W/330,s.H-50]})()", (-120, 0))]
        r['m2'] = J("""()=>{const S=TEST.sims(),o=[];['a2s1','a2s2','a2s3','a2s4'].forEach(k=>S[k].toDefaults());let s=S.a2s1;const t=()=>s.Rdyn.textContent.replace(/\\s+/g,'').slice(0,60)+'|'+(s.Rdyn.querySelector('.ldtag')||{}).textContent;for(const y of [0,.25]){a21Walk(s,y);for(const i of [0,1]){s.oSeg.children[i].click();o.push(t());}}for(const b of [s.bPs,s.bPw,s.bOv,s.b1,s.b1,s.b2,s.b2]){const a=s.cv.toDataURL()+s.pcv.toDataURL();b.click();o.push([b.textContent,a!==s.cv.toDataURL()+s.pcv.toDataURL()]);}for(const d of [1,0]){const a=s.cv.toDataURL();s.dSeg.children[d].click();o.push([s.dim,a!==s.cv.toDataURL()]);}s.v.d=.8;s.changed('d');a21Walk(s,-.5);a21Walk(s,.5);o.push(t());s.bFull.click();o.push([s.fs,s.bFull.textContent,s.varbox.offsetHeight>20]);s.setFull(false);o.push(s.fs);
          for(const f of [850,1700,3400]){s.v.f=f;s.changed('f');}s=S.a2s2;for(const x of [0,.05,.1,.3]){s.v.x=x;s.changed('x');o.push(s.Rdyn.lastChild.textContent.replace(/\\s+/g,'').slice(-90));}
          s=S.a2s3;for(const i of [0,1]){s.dSeg.children[i].click();for(const d of [0,10,15]){s.v.d=d;s.changed('d');s.setT(7);o.push(s.Rdyn.querySelector('.qnow').textContent);}for(const j of [0,1,2])s.wSeg.children[j].click();}
          s=S.a2s4;for(const f of [170,200,250,340,425,500,680]){s.v.f=f;s.changed('f');s.setT(9);o.push(s.txt[2].querySelector('.big').textContent);}['a2s1','a2s2','a2s3','a2s4'].forEach(k=>S[k].toDefaults());return o;}""")
        # ③：向き・速さを端まで変えて NaN なし、🔊、確認テスト、ベルトの全 step
        J("activateMode('mode3')"); g.wait_for_timeout(300)
        r['m3'] = J("""()=>{const S=TEST.sims(),o=[];for(const k of ['a3s1','a3s2','a3s3']){const s=S[k],n=[];let bad=0;for(const key of Object.keys(s.dir))for(const d of [-1,0,1]){s.dir[key]=d;for(const p of [0,1]){const st=s.def.vars.find(v=>v.k===key).stops;s.v[key]=st[p?st.length-1:0];s.changed(key);s.setT(s.tEnd());const x=document.getElementById(k).textContent;if(/NaN|Infinity/.test(x))bad++;n.push((s.colL.textContent.match(/\\d+ Hz/)||[])[0]);}}
          s.toDefaults();s.setT(s.tEnd());const a=s.c2.toDataURL();s.setT(s.tEnd()/2);const b=a!==s.c2.toDataURL(),z=[];for(const c of [s.spk,s.spL,s.spR]){c.click();z.push(AUDIO.owner());}s.spR.click();z.push(AUDIO.owner()||null);s.toDefaults();o.push([k,bad,n,b,z]);}
          const B=[...document.querySelectorAll('#a3s4 .q34b')];B.forEach((b,i)=>{const go=b.querySelector('.q34a'),x=b.querySelector('.q34x');go.click();o.push(b.querySelector('.q34m').textContent,x.textContent);const A=a34Ans(A34[i]);for(const good of [0,1]){for(const k of ['dir','lam','hi'])b.querySelector(`[data-k=${k}][data-v="${good?A[k]:(A[k]===1?-1:1)}"]`).click();b.querySelectorAll('.q34s').forEach(q=>{const v=Math.sign(A['v'+q.dataset.k])*(good?1:-1);q.click();if(v<0)q.click();});go.click();o.push(x.textContent.slice(0,6),x.querySelector('.q34e b').textContent);b.querySelector('.q34n').click();}});
          const s=S.a3s5;for(let i=0;i<s.stSeg.children.length;i++){s.stSeg.children[i].click();for(let j=0;j<(i?3:1);j++){s.mSeg.children[j].click();s.setT(s.tEnd());o.push([i+1,j,s.R.textContent.includes('NaN'),s.tEnd()]);}}s.toDefaults();o.push([s.stp,s.m]);return o;}"""); J("activateMode('mode1')")
        # ④：速さと向きを端まで、スイッチ、予想、確認テスト、音を鳴らしたまま別の節へ
        J("activateMode('mode4')"); g.wait_for_timeout(300)
        r['m4'] = J("""()=>{const S=TEST.sims(),o=[];for(const k of ['a4s1','a4s3']){const s=S[k];let bad=0,n=0;if(k==='a4s3'){o.push([s.colL.textContent.includes('？ Hz'),s.spL.style.visibility]);s.pbs[2][1].click();o.push([s.pans.textContent.slice(0,6),s.colL.textContent.includes('？'),s.spL.style.visibility]);}
          for(const key of Object.keys(s.dir))for(const d of [-1,0,1]){s.dir[key]=d;const st=s.def.vars.find(v=>v.k===key).stops;for(const x of [st[0],st[st.length-1]]){s.v[key]=x;s.changed(key);s.renderRight();s.setT(s.tEnd());n++;if(s.tEnd()<=1||/NaN|Infinity/.test(document.getElementById(k).textContent))bad++;}}
          const c=s.c2||s.cv,a=c.toDataURL();s.bOne.click();o.push([k,n,bad,a!==c.toDataURL()]);s.toDefaults();}
          let s=S.a4s1;for(const b of s.spks){b.click();o.push([b.textContent,AUDIO.owner()]);}s.spks[2].click();o.push(AUDIO.owner()||null);for(const b of s.exSeg.children){b.click();o.push(s.kS.map(k=>k.querySelector('.a4eq b').textContent));}s.toDefaults();
          s=S.a4s4;for(const v of [20,102,170])for(const d of [1,3]){s.v.vS=v;s.v.d=d;s.changed('vS');s.bSide.click();o.push(s.Rdyn.querySelector('b').textContent);}for(const d of [1,0]){const a=s.cv.toDataURL();s.dSeg.children[d].click();o.push(a!==s.cv.toDataURL());}s.toDefaults();
          A42.forEach((p,i)=>{const A=a42Ans(p),B=document.querySelectorAll('#a4s2 .q34b')[i].querySelectorAll('.q42r');o.push(B[1].querySelector('.q34a').disabled);B.forEach((b,r)=>{for(const good of [0,1]){b.querySelector(`[data-k=dir][data-v="${good?A[r].dir:-A[r].dir}"]`).click();b.querySelector(`[data-k=role][data-v="${good?A[r].role:(A[r].role==='O'?'S':'O')}"]`).click();const q=b.querySelector('.q34s');q.click();if(A[r].sg<0)q.click();b.querySelector('.q34a').click();o.push([b.querySelector('.q34big').textContent.slice(0,5),b.querySelector('.q34e b').textContent]);if(!good)b.querySelector('.q34n').click();}});o.push(B[1].querySelector('.q42f').textContent);B[0].querySelector('.q34n').click();o.push(B[1].querySelector('.q34a').disabled);});return o;}""")
        r['six'] = J("""()=>{const S=TEST.sims(),o=[S.a1s1.tEnd(),S.a2s3.show,a3Num(-102,0),a3Num(0,-68),a4N(-34),!!document.querySelector('#mode3 .mh-eq .katex')];let s=S.a4s3;s.dir.w=1;s.v.w=0;s.changed('w');s.renderRight();o.push(s.colR.textContent.includes('-0 '),/NaN/.test(s.colR.textContent));s.toDefaults();
          s=S.a4s4;for(const d of [1,0]){s.dSeg.children[d].click();const h=s.cv.height,a=s.cv.toDataURL();s.bOne.click();o.push(a!==s.cv.toDataURL(),h===s.cv.height);s.bOne.click();}s.toDefaults();return o;}""")
        J("activateMode('mode3')"); g.wait_for_timeout(200); J("document.querySelector('#a3s1 .playbar .spk').scrollIntoView({block:'center'})"); g.wait_for_timeout(200); g.click('#a3s1 .playbar .spk'); g.wait_for_timeout(200); q = J("AUDIO.owner()"); J("document.getElementById('a3s2').scrollIntoView()"); g.wait_for_timeout(500); r['leave'] = [q, J("AUDIO.owner()||null")]
        J("document.querySelector('#a3s2 .playbar .spk').scrollIntoView({block:'center'})"); g.wait_for_timeout(200); g.click('#a3s2 .playbar .spk'); g.wait_for_timeout(200); q = J("AUDIO.owner()"); J("document.querySelector('#a3s1 .seg button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); r['leave'] += [q, J("AUDIO.owner()||null")]; J("activateMode('mode1')")
        # ①-3：リンクと、絵が動くこと
        r['rev'] = J("""()=>{const c=[...document.querySelectorAll('#a1s3 canvas')],u=()=>c.map(x=>x.toDataURL());REV.frame(.4);const a=u();REV.frame(1.3);return [u().map((x,i)=>x!==a[i]),[...document.querySelectorAll('#a1s3 a')].map(x=>x.getAttribute('href'))];}""")
        r['sizes'] = {}
        for w, h in SIZES:
            g = page(w, h)
            r['sizes'][f'{w}x{h}'] = g.evaluate("""()=>{const o=[],bad=[];for(const m of ['mode1','mode2','mode3','mode4']){activateMode(m);o.push(document.documentElement.scrollWidth-innerWidth);document.querySelectorAll('#hero *,#wrap *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1&&!e.closest('.katex'))bad.push(e.tagName+'.'+e.className);});
              document.querySelectorAll('.qcard,.varbox,.vpanel,.playbar,.kindrow,.spkrow,.tribox,.q34f,.dopcol,.dopst,.dopexp,.m24t,table,.revcard,#hero .ideas a,#tabs .tabs-in').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+1)bad.push('in '+e.className+(e.scrollWidth-e.clientWidth)+' '+(e.closest('.sec')||{}).id);});}
              return [o,[...new Set(bad)],Object.values(TEST.sims()).filter(s=>s.cv.offsetParent&&s.cv.getBoundingClientRect().height>innerHeight-60).map(s=>s.def.id)];}"""); g.close()
        # スマホ（指でさわる）：🔊・次元・スタートを順にタップ
        c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2); g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(PAGE); g.wait_for_timeout(700)
        g.tap('#a1s1 .spk'); g.tap('#a1s1 .crb'); g.tap('#bPlay'); g.wait_for_timeout(300)
        r['touch'] = g.evaluate("[AUDIO.owner(),TEST.sims().a1s1.crest,TEST.sims().a1s1.playing,TEST.sims().a1s1.t>0,document.documentElement.scrollWidth]"); c.close()
        r['errors'] = errs; r['external'] = ext; b.close()
    return r


from concurrent.futures import ProcessPoolExecutor      # 2 回を同時に走らせる（たがいに独立）
with ProcessPoolExecutor(2) as ex: a, b = list(ex.map(one, range(2)))
print(json.dumps(a, ensure_ascii=False, indent=1)); print('2 回一致：', json.dumps(a) == json.dumps(b))
