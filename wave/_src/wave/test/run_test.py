"""wave.html の自動テスト。 python3 test/run_test.py （2 回走らせて、結果が完全に一致することを確かめる）
・物理の検算（TEST.check）／ページエラー 0／外部への通信 0／共通フッター
・320〜1440 px で横スクロールなし、式やカードの中のはみ出しなし
・▶ スタートの光・再生・図が上下しない・ドラッグ・①-6 の予想のしくみ・②-2 の線と点 P・ヒーロー
（節の id は番号とちがう：m1s0＝①-1、m1s1＝①-2、m1s2＝①-3、m1s2p＝①-4、m1s3＝①-5、m1s4＝①-6、m2s1＝②-1、m2s2＝②-2、③・④ は番号のとおり）
"""
import json, sys, os, glob
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'out', 'wave.html'); PAGE = 'file://' + os.path.abspath(OUT)
EXE = (glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome') or [None])[0]
WIDTHS = [320, 360, 390, 768, 1024, 1440]
OVER = """()=>{const bad=[];document.querySelectorAll('.mode.on .qeq,.mode.on .qcard,.mode.on .eqpick,.mode.on .predbox,.mode.on .secdesc,.mode.on .ctrls,.mode.on .eqform,.mode.on .secfoot,.mode.on .secfoot .ufe,.mode.on .dimrow,.mode.on .vpanel,.mode.on .vpanel .vpb,.mode.on .m6ex,.mode.on .m6exb,.mode.on .sub33,.mode.on .sub33r,.mode.on .phsw,.mode.on .kindrow,.mode.on .stpc,.mode.on .varbox,.mode.on .playbar,.mode.on .stpgo,.mode.on table,#hero .ideas a,#tabs .tabs-in,.card.purpose')
 .forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+1)bad.push((e.closest('article')||{}).id+' '+e.className+' '+(e.scrollWidth-e.clientWidth));});return bad;}"""


def run_once(widths):      # widths が空なら本体の確認、あればその幅だけの確認（分けて同時に走らせる）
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
        if not widths: main(r, page)
        else: r['widths'] = {w: width(page, w) for w in widths}
        r['errors'] = errs; r['external'] = ext; b.close()
    return r


def main(r, page):
    if True:
        g = page(1440); g.goto(PAGE); g.wait_for_timeout(900); J = g.evaluate
        r['check'] = J('TEST.check()')
        # ヒーロー：動いているのは 1 枚だけ・押すと章へ・図の再生で止まる
        r['hero'] = {'cards': J("document.querySelectorAll('#hero .h5c').length"), 'on': J("document.querySelectorAll('#hero .h5c.on').length"), 'running': J('__hero.running()')}
        r['hero_px'] = J("""()=>{const px=()=>[...document.querySelectorAll('#hero .h5c canvas')].map(c=>c.toDataURL());
          const o=[];for(let k=0;k<4;k++){__hero.frame(1.1,k);const a=px();__hero.frame(1.4,k);const b=px();o.push(b.map((v,i)=>v!==a[i]?i:-1).filter(i=>i>=0));}return o;}""")
        J("document.querySelectorAll('#hero .h5c')[2].click()"); r['hero_link'] = J("[location.hash, document.querySelector('.mode.on').id]")
        J("document.querySelectorAll('#hero .ideas a')[1].click()"); r['idea2'] = J("document.querySelector('.mode.on').id")
        J("document.querySelectorAll('#hero .ideas a')[0].click()"); g.wait_for_timeout(300); r['idea1'] = J("[document.querySelector('.mode.on').id, Math.abs(document.getElementById('m1s1').getBoundingClientRect().top-document.getElementById('tabs').getBoundingClientRect().bottom)<14]")
        # ①-1：説明の文（千葉さんの指定。2026-12-27）。スイッチを押すと 3 つの図とも絵が変わり、もう一度で元にもどる
        r['desc0'] = J("(()=>{const e=document.querySelector('#m1s0 .secdesc .dtx').cloneNode(true);e.querySelector('.onn').remove();return e.textContent;})()") == '物理本編の波動分野は、物理基礎の波動を特に 2 次元に拡張していきます。その結果、波同士の重なり合いは平面的な模様を描き、私たちがよく目にする干渉や屈折、反射現象が起こることが、全て説明できます。最重要なのが「位相（タイミング）」の考え方です。右のスイッチをクリックしてからスタートを押そう。'
        r['nums'] = J("[...document.querySelectorAll('article.sec .secnum')].map(e=>e.textContent.trim()).join(' ')")
        r['ph0'] = J("""()=>{const s=TEST.sims().m1s0,u=()=>s.pcv.map(c=>c.toDataURL());s.setT(.36);const o=[],a=u();s.phBtns.forEach(b=>{b.click();const n=u();o.push(n.every((x,i)=>x!==a[i]));b.click();o.push(u().every((x,i)=>x===a[i]));});s.resetT();return o;}""")
        # ①-1：「1 次元を表示」で 2 次元の図に断面の波が重なり（すみの水面は同じまま）、もう一度で消える
        r['flat'] = J("""()=>{const s=TEST.sims().m1s0,u=k=>s.pcv[k].toDataURL();s.setT(.36);const w=u(1),px=()=>[...s.pcv[1].getContext('2d').getImageData(40,30,20,10).data].join(),c=px();s.bFlat.click();const same=u(1)!==w&&px()===c,lb=[s.bFlat.textContent,s.nm2.textContent];s.bFlat.click();const back=u(1)===w;s.resetT();return [same,lb,back,s.bFlat.textContent];}""")
        r['top'] = J("""()=>{const s=TEST.sims().m1s0,u=()=>s.pcv[2].toDataURL();s.setT(.36);const w=u(),l0=s.bTop.textContent;s.bTop.click();const a=[l0==='2 次元にもどす',s.cam.az===0&&s.cam.el===90,s.bTop.textContent==='3 次元にする',u()!==w];s.bTop.click();a.push(u()===w,s.bTop.textContent===l0);s.bTop.click();s.bDef.click();a.push(s.cam.az===0&&s.cam.el===38&&s.bTop.textContent===l0);s.resetT();return a;}""")
        # スタートの光。「1 本の射線」・波面と射線・波源の速度は、開いた直後から光っている
        g.reload(); g.wait_for_timeout(900); r['glow1'] = J("(()=>{const S=(()=>{[3,5,6].forEach(i=>activateMode('mode'+i));activateMode('mode1');return TEST.sims();})();return [S.m3s2,S.m3s3,S.m6s1].map(s=>s.b1r.classList.contains('pushme')).concat(S.m3s3.wSeg.classList.contains('pushseg'),S.m5s2.sl.vS.row.classList.contains('pushrow'));})()"); r['glow'] = [J("document.getElementById('bPlay').classList.contains('sg-glow')")]
        g.click('#bPlay'); g.wait_for_timeout(500); r['glow'] += [J("document.getElementById('bPlay').classList.contains('sg-glow')"), J("document.getElementById('bPlay').textContent"), J('__hero.running()')]
        # 各節：最後まで再生 → 「▶ 最初から」、図の上はしが動かない、同時に動くのは 1 つ
        pl = {}
        for k in ['m1s0', 'm1s1', 'm1s2', 'm1s2p', 'm1s3', 'm2s1', 'm2s2', 'm3s1', 'm3sB', 'm3s2', 'm3sP', 'm3s3', 'm4s1', 'm4s2', 'm4s3', 'm4s4', 'm5s1', 'm5s2', 'm6s1', 'm6s2', 'm6s3', 'm6s4']:
            pl[k] = J("""k=>{activateMode('mode'+k[1]);const s=TEST.sims()[k],top=()=>s.cw.getBoundingClientRect().top+scrollY,h=()=>document.getElementById(k).offsetHeight;s.resetT();const a=top(),ha=h();s.togglePlay();
              const n=Object.values(TEST.sims()).filter(q=>q.playing).length;let mv=0,mh=0;for(let i=0;i<4000&&s.playing;i++){s.step(.05);mv=Math.max(mv,Math.abs(top()-a));mh=Math.max(mh,Math.abs(h()-ha));}
              const o=[n,s.bPlay.textContent,+(s.t-s.tEnd()).toFixed(9),mv<.5,mh<.5];s.resetT();return o;}""", k)
        r['play'] = pl; J("activateMode('mode1')")
        # ①-2：P をドラッグ・波が届く時刻
        J("scrollToSec('m1s1')"); g.wait_for_timeout(400)
        q = J("(()=>{const s=TEST.sims().m1s1,c=s.cv.getBoundingClientRect(),G=m1s1Geo(s.W,s.H);return {x:c.left+G.x0+3*G.SX,y:c.top+G.cy,d:G.SX};})()")
        g.mouse.move(q['x'], q['y']); g.mouse.down(); g.mouse.move(q['x'] + 1.5 * q['d'], q['y'], steps=8); g.mouse.up()
        r['dragP'] = J("TEST.sims().m1s1.v.x"); r['P_wait'] = J("(()=>{const s=TEST.sims().m1s1,q=m1s1Q(s);return [m1s1Y(s,q.x,q.dly-.001),Math.abs(m1s1Y(s,q.x,q.dly+.1)-m1s1Y(s,0,.1))<1e-12];})()")
        J("TEST.sims().m1s1.toDefaults()")
        # ①-2〜①-4：step① から順に 1 段ずつ出て、吹き出しも同じ所まで出る。高さは、開く前がいちばん低く、開くと増える（2026-12-30）。左右 1：1
        r['steps'] = J("""()=>{const S=TEST.sims(),run=s=>{const o=[],h=[],p=[],E=s.Rdyn.closest('article');s.stp=0;s.renderRight();for(let i=0;i<6;i++){if(s.playing)s.togglePlay();s.setT(1.3);o.push([s.stp,E.querySelectorAll('.stpx.on').length,E.querySelectorAll('.stpb.big').length,E.querySelectorAll('.stpgo .on').length]);h.push(E.offsetHeight);p.push(s.cv.toDataURL());(s.Rdyn.querySelector('.stpb.big')||s.Rdyn.querySelector('.stpgo .stpb')).click();}
          s.toDefaults();return {o,h:(h[0]+60<h[1]&&h[1]<=h[2]&&h[2]<h[3]&&h[3]<h[4]&&h[5]===h[1])?1:h,bub:[p[0]!==p[1],p[1]!==p[2],p[2]!==p[3],p[3]===p[4],p[5]===p[1]],stp:s.stp};};
          const a=run(S.m1s1),b=run(S.m1s2),c=run(S.m1s2p);return [a,b,c];}""")
        # step①：最初にもどり、原点だけが動く（ひもは平らなまま・点 P は 0）。step②：最初にもどり、波が始まる
        r['step12'] = J("""()=>{const s=TEST.sims().m1s1;s.toDefaults();s.setT(1.3);s.Rdyn.querySelector('.stpb.big').click();const a=[s.stp,s.playing,s.t<.05,m1Only(s)];s.step(1);const m=s.t>.2;s.Rdyn.querySelector('.stpb.big').click();const b=[s.stp,s.playing,s.t<.05,m1Only(s)];s.toDefaults();return [a,m,b,s.stp,s.tEnd()];}""")
        # step②：P の変位が最大値の 7 割で止まる。step③（右上のボタンで直接）：少し見せてから x/v 巻きもどし、原点の変位が同じ 7 割。P を動かしても、再生しても、こわれない
        J("(()=>{const s=TEST.sims().m1s1;s.toDefaults();s.Rdyn.querySelectorAll('.stpgo .stpb')[1].click();for(let i=0;i<900&&s.playing;i++)s.step(.02);})()"); r['s2'] = J("(()=>{const s=TEST.sims().m1s1;return [s.playing,+(m1s1Y(s,3,s.t)/.2).toFixed(6),s.Rdyn.querySelectorAll('.stpx.on').length];})()")
        st3 = []
        for k in ('m1s1', 'm1s2', 'm1s2p'):
            J("k=>{const s=TEST.sims()[k];s.toDefaults();s.Rdyn.querySelectorAll('.stpgo .stpb')[2].click();}", k); a3 = J("k=>{const s=TEST.sims()[k];return [s.playing,s.ref.hold,s.Rdyn.querySelectorAll('.stpx.on').length];}", k); g.wait_for_timeout(1400)
            st3.append(a3 + J("k=>{const s=TEST.sims()[k],o=[s.playing,s.inWindow];for(let i=0;i<900&&s.playing;i++)s.step(.02);o.push(+(m1s1Y(s,0,s.t)/.2).toFixed(6),+Math.abs(s.t-s.ref.ts).toFixed(6),m1Ref(s).done);s.v.x=2;s.changed('x');o.push(m1Ref(s).done,+(m1s1Y(s,0,s.t)/.2).toFixed(6),+Math.abs(s.t-s.ref.ts).toFixed(6));s.togglePlay();const t=s.t;s.step(.1);o.push(s.t>t,m1Ref(s)===null);s.toDefaults();return o;}", k))
        r['s3'] = st3
        r['phi_eq'] = J("(()=>{const s=TEST.sims().m1s2p;const o=M1PH.map(p=>{s.v.ph=p[0]*Math.PI;s.changed('ph');const a=s.Rdyn.querySelectorAll('.stpc .katex-display annotation');return [1,3,5].map(i=>a[i].textContent);});s.toDefaults();return o;})()")
        r['kind'] = J("(()=>{const S=TEST.sims();return [S.m1s2.kind,!!S.m1s2.sl.ph,S.m1s2p.kind,!!S.m1s2p.sl.ph,S.m1s2.wg0===undefined,S.m1s4.wgO!==undefined,document.querySelectorAll('.ufe .phtip a').length];})()")
        # 17 回目（2026-12-29）：クイズの 2 つの図、φ のスライダーの光、カモと注目する点、コマ送り、④-4 の人数とボタン、⑤-1 の初めの 4 周期、文
        r['v17'] = J("""()=>{const S=TEST.sims(),o={};['mode1','mode2','mode4','mode5','mode6','mode3','mode1'].forEach(m=>activateMode(m));let s=S.m1s4;const T=document.body.textContent;
          s.toDefaults();const a=s.gh.offsetHeight,vz=()=>getComputedStyle(s.eqb).visibility,h0=s.g2.offsetHeight,v0=vz();s.pred={dir:1,T:1,lam:.8};s.togglePlay();s.togglePlay();o.quiz=[a===0,s.gh.offsetHeight>200,v0==='hidden',vz()==='visible',h0===s.g2.offsetHeight,s.eqb.scrollWidth<=s.eqb.clientWidth];s.toDefaults();o.quiz.push(s.gh.offsetHeight===0,vz()==='hidden');
          s=S.m1s2p;s.toDefaults();const r=s.sl.ph.row.classList;o.phi=[r.contains('pushrow')];s.v.ph=Math.PI;s.changed('ph');o.phi.push(!r.contains('pushrow'));s.toDefaults();o.phi.push(r.contains('pushrow'));
          s=S.m1s2;s.toDefaults();o.neg=[s.v.x===4];s=S.m1s3;s.toDefaults();o.duck=[!m1s3Same(s),s.wgo===undefined];s.dk=s.v.xc;o.duck.push(m1s3Same(s));s.toDefaults();
          activateMode('mode2');s=S.m2s1;s.toDefaults();const k=[];for(let i=0;i<40;i++){s.bKoma.click();k.push(s.t);}o.koma=[k[0]===.25,k[1]===.5,k[37]===9.5,k[38]===0,s.tEnd()===9.5];s.toDefaults();
          activateMode('mode4');s=S.m4s4;s.toDefaults();s.setT(9);const p=s.pcv.map(c=>c.toDataURL());s.bRay.click();const q=s.pcv.map(c=>c.toDataURL());o.ray=[M44J.f.length===7,q.every((x,i)=>x!==p[i])];s.bRay.click();o.ray.push(s.pcv.every((c,i)=>c.toDataURL()===p[i]));s.toDefaults();
          activateMode('mode5');s=S.m5s1;s.toDefaults();const w=m51q(s);o.hold=[m51Xs(w,.39)===w.x0,m51Xs(w,.5)>w.x0,!!document.querySelector('#m5s1 .shockcv')];s.toDefaults();
          activateMode('mode1');s=S.m1s0;s.toDefaults();s.setT(.3);const w0=s.pcv.map(c=>c.toDataURL());s.bFlat.click();const w1=s.pcv.map(c=>c.toDataURL());s.bFlat.click();o.v19=[w0[0]===w1[0],w0[1]!==w1[1],w0[2]!==w1[2],s.pcv.every((c,i)=>c.toDataURL()===w0[i])];
          s=S.m1s4;s.toDefaults();o.v19.push(!s.bPlay.classList.contains('pushme'));s.pred=m1s4Ans(s.q);m1s4Sync(s);o.v19.push(s.bPlay.classList.contains('pushme'),s.pbox.querySelector('.again').textContent==='もう一度数式を作る');s.toDefaults();
          activateMode('mode4');s=S.m4s1;s.toDefaults();const u0=s.pcv.map(c=>c.toDataURL());s.setT(.012);o.v19.push(s.pcv.every((c,i)=>c.toDataURL()!==u0[i]));s.toDefaults();o.v19.push(T.includes('のスイッチをクリックしてからスタートを押そう。'));
          /* 20 回目：③-4 は、どの入射角でもオレンジの射線と波源の交点が図の中・上下は同じ広さ／ボタンの名前／④-1 はスイッチなし／④-2 の三角形 2 つ */
          activateMode('mode3');s=S.m3s3;s.toDefaults();for(let i=0;i<=75;i+=5){s.v.i=i;s.changed('i');const g=m3Geo(s.W,s),p=s.def.rays(s).slice(-1)[0].pts[0];o.v19.push(p[1]<g.cy/g.S-.1&&Math.abs(g.cy*2-g.h)<1e-9);}s.toDefaults();
          o.v19.push(s.b1r.textContent==='射線上の波の進み方',S.m3s2.b1r.textContent==='射線上の波の進み方',!T.includes('1 本の射線'),S.m2s2.bOv.innerText.includes('1 次元'),!S.m4s1.extra.env,S.m4s1.bDef.style.display==='none',T.includes('2 種類の波の波面の進み方は、ホイヘンスの原理で理解できる。'),S.m4s2.Rdyn.querySelectorAll('.tripair svg').length===2);activateMode('mode4');
          o.txt=[!T.includes('定在波の視点'),T.includes('反射・透過or屈折'),!T.includes('カモの運動'),T.includes('0（静止）')||T.includes('（静止）')];activateMode('mode1');return o;}""")
        r['ratio'] = J("(()=>{const e=document.getElementById('m1s1'),a=e.querySelector('.sL').offsetWidth,b=e.querySelector('.sR').offsetWidth;return +(a/(a+b)).toFixed(3);})()")
        r['one_row'] = J("new Set([...document.querySelectorAll('#m1s1 .varbox .vrow')].map(e=>Math.round(e.getBoundingClientRect().top))).size")
        r['m1s3_def'] = J("[TEST.sims().m1s3.v.xc,TEST.sims().m1s3.tEnd()]")
        J("TEST.sims().m1s2.toDefaults(); location.hash='#1-3'"); g.wait_for_timeout(400); r['hash3'] = J("Math.abs(document.getElementById('m1s2').getBoundingClientRect().top-document.getElementById('tabs').getBoundingClientRect().bottom)<14")
        # ①-5：同位相・逆位相の点のスイッチ、視点。どの向きでも図が枠の中で、消えない
        J("location.hash='#1-5'"); g.wait_for_timeout(400); q = J("(()=>{const c=TEST.sims().m1s3.cv.getBoundingClientRect();return {x:c.left+c.width/2,y:c.top+c.height/2};})()")
        g.mouse.move(q['x'], q['y']); g.mouse.down(); g.mouse.move(q['x'] + 100, q['y'] - 60, steps=10); g.mouse.up(); r['cam'] = J("[+TEST.sims().m1s3.cam.az.toFixed(2), +TEST.sims().m1s3.cam.el.toFixed(2)]")
        r['ph3'] = J("""()=>{const s=TEST.sims().m1s3,u=()=>s.cv.toDataURL(),a=u(),o=[];s.phBtns.forEach(b=>{b.click();o.push(u()!==a,m1s3Pts(s).x.length>0);b.click();o.push(u()===a);});return o;}""")
        r['cam_all'] = J("""()=>{const bad=[];const ks=[['m1s0',s=>s.pcv[2]],['m1s3',s=>s.cv]];ks.forEach(([k,f])=>{const s=TEST.sims()[k];s.setT(.4);for(let az=-180;az<180;az+=15)for(let el=k==='m1s0'?M2EL:0;el<=88;el+=11){s.cam.az=az;s.cam.el=el;s.draw();
          const c=f(s),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,W=c.width,H=c.height;let ink=0,edge=0;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const i=(y*W+x)*4;if(d[i]<150||d[i+2]<150){ink++;if(x<2||y<2||x>W-4||y>H-4)edge++;}}if(ink<(el===0?40:100)||edge>0)bad.push([k,az,el,ink,edge]);}s.toDefaults();});return bad;}""")
        # ①-6：予想する前は再生できない・図が見えない・理由が出る。3 つ選ぶと再生でき、答えが出る。式を変えるとまた隠す
        J("location.hash='#1-6'"); g.wait_for_timeout(400); S = 'TEST.sims().m1s4'
        e4 = {'before': J(f"[{S}.bPlay.disabled,{S}.g2.classList.contains('hid'),getComputedStyle({S}.wg.cv).visibility,document.querySelector('#m1s4 .hidnote')!==null]")}
        J(f"{S}.bPlay.dispatchEvent(new PointerEvent('pointerdown',{{bubbles:true}}))"); e4['why'] = J("document.querySelector('#m1s4 .toast')?.textContent")
        J("document.querySelectorAll('#m1s4 .predbox .seg').forEach((s,i)=>document.querySelectorAll('#m1s4 .predbox .seg')[i].children[i===0?0:(k=>m1s4Opts(TEST.sims().m1s4.q)[k].indexOf(TEST.sims().m1s4.q[k]))(i===1?'T':'lam')].click())")
        e4['ready'] = J(f"[{S}.bPlay.disabled,{S}.pred]"); J(f"{S}.bPlay.click()"); g.wait_for_timeout(200)
        e4['ox'] = J("[...document.querySelectorAll('#m1s4 .predbox .oxbig')].map(e=>e.textContent+(e.parentNode.classList.contains('on')?1:0)+(parseFloat(getComputedStyle(e).fontSize)>40?1:0)).join(' ')")
        e4['shown'] = J(f"[{S}.shown,{S}.playing,getComputedStyle({S}.wg.cv).visibility,[...document.querySelectorAll('#m1s4 .anstab td:last-child')].map(e=>e.textContent).join('')]")
        parts = []
        for i in range(4):
            J("i=>document.querySelectorAll('#m1s4 .eqp')[i].click()", i); parts.append(J(f"[{S}.q,{S}.shown,{S}.pred.T,{S}.playing]"))
        e4['parts'] = parts; J("document.querySelectorAll('#m1s4 .eqform .seg button')[1].click()"); e4['formV'] = J(f"[{S}.q,EQN.num({S}.q)]")
        J(f"{S}.bDef.click()"); e4['def'] = J(f"{S}.q"); r['m1s4'] = e4
        # ②-1：スイッチ。②-2：線の数、点 P のドラッグと吸いつき、次元の切りかえ、3 次元はどの向きでも枠の中
        J("location.hash='#2-2'"); g.wait_for_timeout(500); D = 'TEST.sims().m2s2'
        e = {'m2s1': J("(()=>{const s=TEST.sims().m2s1;s.setT(9);s.extra.sum.click();const o=[s.sum,s.nodes];s.toDefaults();return o.concat(s.sum);})()")}
        e['cur'] = J("location.hash+' '+document.querySelector('.mode.on').id"); e['lines'] = J("(()=>{const s="+D+";return [false,true].map(o=>{s.opp=o;const q=m2q(s),r=[m2Diffs(q,true).length,m2Diffs(q,false).length];s.opp=false;return r;});})()")
        J(D + ".cv.scrollIntoView({block:'center'})"); g.wait_for_timeout(200)
        at = lambda x, y: J("([x,y])=>{const s="+D+",c=s.cv.getBoundingClientRect(),G=m2Geo(s.W,s);return [c.left+G.cx+x*G.S,c.top+G.cy-y*G.S];}", [x, y])
        a, z = at(2, 3), at(0.03, 1.5); g.mouse.move(*a); g.mouse.down(); g.mouse.move(*z, steps=8); g.mouse.up(); e['P0'] = J("(()=>{const s="+D+",j=m2Judge(m2q(s),s.P[0],s.P[1]);return [Math.abs(j.D)<1e-6,j.k2,document.querySelector('#m2s2 .jg').textContent];})()")
        e['half'] = J("(()=>{const s="+D+",a=s.H,b=s.bHalf.textContent;s.bHalf.click();return [s.H>a,b,s.bHalf.textContent,s.half];})()"); g.wait_for_timeout(200)
        z = at(-3, -1.2); g.mouse.click(*z); e['P1'] = J(D + ".P.map(v=>+v.toFixed(1))"); e['half'] += J("(()=>{const s="+D+";s.bHalf.click();return s.P.map(v=>+v.toFixed(1));})()")
        e['opp'] = J("(()=>{const s="+D+";s.P=[0,1.5];s.oSeg.children[1].click();const o=[document.querySelector('#m2s2 .jg').textContent,document.querySelector('#m2s2 .m2out').textContent.includes('打ち消しあって')];s.v.d=3.5;s.renderRight();o.push(document.querySelector('#m2s2 .m2out').textContent.includes('打ち消しあって'));s.toDefaults();return o.concat(s.opp,s.P);})()")
        e['dim'] = J("(()=>{const s="+D+",u=()=>s.cv.toDataURL(),h=s.cv.offsetHeight,o=[];s.setT(.06);const p=[0,1].map(i=>{s.dSeg.children[i].click();return u();});o.push(new Set(p).size,s.H>=h,s.vBox.style.visibility);s.vB.forEach(b=>{b.click();o.push(b.classList.contains('on'));});s.toDefaults();o.push(s.dim);return o;})()")
        e['cam'] = J("""()=>{const s=TEST.sims().m2s2,bad=[];s.dim=3;s.ls=s.lw=true;s.setT(.0625);m2s2Sync(s);s.resize();const g=m2Geo(s.W,s);for(let az=-180;az<180;az+=15)for(let el=M2EL;el<=90;el+=8){s.cam.az=az;s.cam.el=el;s.draw();const c=s.cv,k=c.width/s.W,W=c.width,H=Math.round(g.h*k),d=c.getContext('2d').getImageData(0,0,W,H).data;let gap=0;const M=Math.round(16*k);for(let y=2;y<H-2;y+=3)for(let x=2;x<W-2;x+=3){if((x<M||x>W-M)&&(y<M||y>H-M))continue;const i=(y*W+x)*4;if(d[i+3]<250)gap++;}if(gap)bad.push([az,el,gap]);}s.toDefaults();return bad;}""")      # 水面がすきまなく枠いっぱい
        e['solid'] = J("""()=>{const s=TEST.sims().m2s2;let er=0;[false,true].forEach(o=>{s.opp=o;s.dim=3;s.resize();s.setT(.0333);const q=m2q(s),g=m2Geo(s.W,s),E=m2SolidGeo(s.W,g,s.cam),F=s._f3,st=Math.max(s.W<480?1.6:1.5,s.W/620),nx=Math.ceil(s.W/st),nd=F.C.length/nx,zm=2*M2SOL.Z*E.ce,yn=((g.h-E.cy)/E.S+zm)/E.se,yf=-(E.cy/E.S+zm)/E.se;for(let n=0;n<F.C.length;n+=997){const i=Math.floor(n/nd),j=n%nd,x1=((i+.5)*st-E.cx)/E.S,y1=yn+(yf-yn)*j/(nd-1);er=Math.max(er,Math.abs(Math.sin(TAU*s.t/q.T)*F.C[n]-Math.cos(TAU*s.t/q.T)*F.S[n]-m2Y(q,1,1,x1*E.ca+y1*E.sa,x1*E.sa-y1*E.ca,s.t)));}});s.toDefaults();return er<1e-5;}""")
        r['m2'] = e
        # ③：射線のドラッグ、切りかえ（どれも絵が変わる）、入射角と屈折角の表示、全反射
        e = {}
        J("location.hash='#3-1'"); g.wait_for_timeout(400); J("(()=>{const s=TEST.sims().m3s3;s.b1r.click();s.wSeg.children[3].click();s.v.i=0;s.changed('i');s.cv.scrollIntoView({block:'center'});})()"); g.wait_for_timeout(200)
        q = J("(()=>{const s=TEST.sims().m3s3,c=s.cv.getBoundingClientRect(),G=m3Geo(s.W,s);return {x:c.left+m3X(G)(0),y:c.top+m3Y(G)(1),d:G.S};})()")
        g.mouse.move(q['x'], q['y']); g.mouse.down(); g.mouse.move(q['x'] + 2 * q['d'], q['y'], steps=8); g.mouse.up(); e['ray'] = J("+TEST.sims().m3s3.x0.toFixed(1)"); J("TEST.sims().m3s3.toDefaults()")
        e['sw'] = J("""()=>{const S=TEST.sims(),o={};['m2s2','m3s1','m3s2','m3sP','m3s3','m4s3','m5s1','m5s2','m6s1','m6s2','m6s2:1','m6s2:2'].forEach(k=>{activateMode('mode'+k[1]);const kk=k.split(':'),s=S[kk[0]];s.toDefaults();if(kk[1])s.exB[+kk[1]].click();if(k==='m3s3'||k==='m3s2'||k==='m6s1')s.wSeg.children[3].click();s.setT(k==='m2s2'?.013:.63);const L=s.L,u=()=>(Array.isArray(s.pcv)?s.pcv:[s.cv]).map(c=>c.toDataURL()).join(),a=u();let n=0,bad=0;L.querySelectorAll('.seg button:not(.on),.chkb').forEach(b=>{if(b.closest('.dimview')||b.closest('.sndrow')||b.closest('.gkrow')||b.disabled||b.classList.contains('fullb')||!b.offsetParent)return;const c=b.classList.contains('chkb'),p=c?b:b.parentNode.querySelector('.on');b.click();n++;if(u()===a)bad++;p.click();if(u()!==a)bad++;});o[k]=[n,bad];s.toDefaults();});return o;}""")
        e['law'] = J("(()=>{activateMode('mode3');const s=TEST.sims().m3s3,o=[],tx=()=>s.L.closest('article').querySelector('.sR').textContent;s.v.i=45;s.changed('i');s.renderRight();o.push(tx().includes('30'));s.kSeg.children[1].click();s.v.i=60;s.changed('i');s.renderRight();o.push(tx().includes('屈折波は出ない'));s.toDefaults();return o;})()")
        # ④-2：step が 1 段ずつ進む・step② は最後まで動いて止まる・高さは同じ。④-1：1 コマ進める
        e['step4'] = J("""()=>{activateMode('mode4');const s=TEST.sims().m4s2,E=s.L.closest('article'),o=[];s.toDefaults();[0,1].forEach(k=>{s.kSeg.children[k].click();const h=new Set(),p=new Set();for(let i=1;i<=4;i++){s.Rdyn.querySelector('.stpb.big').click();const w=s.playing;for(let j=0;j<900&&s.playing;j++)s.step(.02);h.add(E.offsetHeight);p.add(s.cv.toDataURL());o.push([s.stp,w,s.Rdyn.querySelectorAll('.stpx.on').length,s.bPlay.textContent]);}o.push(h.size,p.size);});s.toDefaults();return o.concat(s.kind,s.v.i,s.stp);}""")
        e['koma'] = J("(()=>{const s=TEST.sims().m4s1,o=[];s.toDefaults();for(let i=0;i<9;i++){s.bKoma.click();o.push(+s.t.toFixed(3));}s.toDefaults();return o;})()"); r['m34'] = e
        # ②-2 の全画面、①-5 のカモのドラッグ、③ はスタート前は静かな水面、⑤ の音
        J("(()=>{activateMode('mode2');const s=TEST.sims().m2s2;s.bFull.scrollIntoView({block:'center'});s.bFull.id='fullTest';})()"); g.wait_for_timeout(200); g.click('#fullTest'); g.wait_for_timeout(500)
        e = {'full': J("(()=>{const s=TEST.sims().m2s2,r=s.L.getBoundingClientRect();return [!!document.querySelector('.fullon'),(()=>{const R=s.R.closest('.sR').getBoundingClientRect(),h=s.L.closest('.sec');return Math.abs(r.width+R.width-innerWidth)<20&&R.left>=r.right-1&&R.height>=innerHeight-2&&h.scrollHeight<=innerHeight+4;})(),s.L.parentElement.scrollHeight<=innerHeight+4,s.W>700&&s.Rdyn.offsetHeight>100&&s.pcv.offsetHeight>50,getComputedStyle(s.bFull).color!==getComputedStyle(s.bFull).backgroundColor];})()")}
        g.keyboard.press('Escape'); J("document.fullscreenElement&&document.exitFullscreen()"); g.wait_for_timeout(400); e['full'].append(J("!document.querySelector('.fullon')"))
        J("location.hash='#1-5'"); g.wait_for_timeout(400); q = J("(()=>{const s=TEST.sims().m1s3,c=s.cv.getBoundingClientRect();return [c.left+s._dk.x,c.top+s._dk.y,s.cam.az,s.dk];})()"); g.mouse.move(q[0], q[1]); g.mouse.down(); g.mouse.move(q[0] - 80, q[1] + 10, steps=6); g.mouse.up()
        e['duck'] = J("a=>{const s=TEST.sims().m1s3,o=[s.dk!==a[3],s.cam.az===a[2]];s.toDefaults();return o.concat(s.dk===a[3]);}", q)
        e['run'] = J("()=>{activateMode('mode3');const o=[];['m3s1','m3s2','m3s3'].forEach(k=>{const s=TEST.sims()[k],cv=Array.isArray(s.pcv)?s.pcv[3]:s.cv;s.toDefaults();const n=()=>{const d=cv.getContext('2d').getImageData(0,Math.round(cv.height*.4),cv.width,1).data,h=new Set();for(let i=0;i<d.length;i+=4)h.add(d[i]+','+d[i+1]);return h.size;},a=n();s.setT(1.2);o.push([a,n()]);s.toDefaults();});return o;}")
        # ③-1：4 つの図。点 P は 2 次元の図でつかんで動かし、グラフはその図のほうに切りかわる。1 次元を表示・2 次元にもどす・3 次元のドラッグ
        e['m31'] = J("()=>{const s=TEST.sims().m3s1,u=k=>s.pcv[k].toDataURL(),o=[];s.toDefaults();s.setT(.63);o.push(s.pcv.length===4&&!s.gcv&&s.R.querySelectorAll('canvas').length===0&&s.wSeg.closest('.vpanel')!==null);s.bFl.concat(s.bTp).forEach((b,k)=>{const a=u(k),t=b.textContent;b.click();const x=u(k)!==a&&b.textContent!==t;b.click();o.push(x&&u(k)===a&&b.textContent===t);});return o;}")
        J("TEST.sims().m3s1.pcv[3].scrollIntoView({block:'center'})"); g.wait_for_timeout(200); q = J("(()=>{const c=TEST.sims().m3s1.pcv[3].getBoundingClientRect();return [c.left+c.width/2,c.top+c.height/2];})()"); g.mouse.move(*q); g.mouse.down(); g.mouse.move(q[0] - 60, q[1] - 200, steps=6); g.mouse.up()
        e['m31'].append(J("(()=>{const s=TEST.sims().m3s1,c=s.pn[3].cam,ok=Math.abs(c.az-10.2)<.1&&c.el===88&&s.pn[2].cam.az===0;s.toDefaults();return ok&&s.pn[3].cam.az===-9&&s.pn[3].cam.el===46;})()"))
        # ①-1：「すべて最初の設定に戻す」のあとも、3 次元をドラッグで回せる
        J("(()=>{activateMode('mode1');const s=TEST.sims().m1s0;s.toDefaults();s.pcv[2].scrollIntoView({block:'center'});})()"); g.wait_for_timeout(250); q = J("(()=>{const c=TEST.sims().m1s0.pcv[2].getBoundingClientRect();return [c.left+c.width/2,c.top+c.height/2];})()"); g.mouse.move(*q); g.mouse.down(); g.mouse.move(q[0] + 50, q[1], steps=5); g.mouse.up(); e['m31'].append(J("(()=>{const s=TEST.sims().m1s0,ok=Math.abs(s.cam.az+16)<.1;s.toDefaults();return ok;})()"))
        J("(()=>{activateMode('mode5');const s=TEST.sims().m5s1;s.toDefaults();s.dSeg.children[1].click();s.cv.scrollIntoView({block:'center'});})()"); g.wait_for_timeout(250); q = J("(()=>{const c=TEST.sims().m5s1.cv.getBoundingClientRect();return [c.left+c.width/2,c.top+c.height/2];})()"); g.mouse.move(*q); g.mouse.down(); g.mouse.move(q[0] + 50, q[1], steps=5); g.mouse.up(); e['m31'].append(J("(()=>{const s=TEST.sims().m5s1,ok=Math.abs(s.cam.az+16)<.1;s.toDefaults();return ok;})()"))
        # ③-2：動画と同じ、6 波分の列。止まったとき、左は反射波だけ・右は入射波も残る。波が通った所は 0
        e['tr'] = J("()=>{activateMode('mode3');const s=TEST.sims().m3s2;s.toDefaults();const o=[];[0,15,45,75].forEach(i=>{s.v.i=i;s.changed('i');const b=m3Beam(m3Geo(s.W,s),i*RAD),w=m32W(s,b),T=s.tEnd(),on=(f,x,y)=>{const k=f(x,y)[1];return T>k&&T<k+M3.N*M3.T;};o.push(i===0||(!on(w[0],-b.vx,.1)&&on(w[0],b.vx,.1)),on(w[1],b.vx*.6,2));});s.toDefaults();return o;}")
        e['snd'] = J("()=>{const s=TEST.sims().m5s1;return [document.querySelectorAll('.sndrow').length===0,s.sB===undefined];}"); r['v5'] = e
        # 9 回目（2026-12-28）：1 本の射線（最初は光り、押すと 1 次元の波が出る）・②-2 は 10 周期・④-2 の A と B・⑤-1 の寸法は再生中に動かない・⑤-2 の 2 人・③-2 の 3 つの現象
        e = {}
        e['one'] = J("()=>['m3s2','m3s3','m6s1'].map(k=>{activateMode('mode'+k[1]);const s=TEST.sims()[k];s.toDefaults();s.setT(.7);const a=s.cv.toDataURL(),o=[s.b1r.classList.contains('pushme'),s.gbox.offsetHeight===0];s.b1r.click();o.push(!s.b1r.classList.contains('pushme'),s.gbox.offsetHeight>150,s.cv.toDataURL()!==a);s.b1r.click();o.push(s.cv.toDataURL()===a);s.toDefaults();o.push(s.b1r.classList.contains('pushme'));return o.every(x=>x);})")
        e['T10'] = J("()=>{const s=TEST.sims().m2s2,o=[+s.tEnd().toFixed(3)];s.v.T=.08;o.push(+s.tEnd().toFixed(3));s.toDefaults();return o;}")
        e['two'] = J("()=>{const s=TEST.sims().m5s2,o=[];[[-4,0],[0,0],[4,0],[-4,4]].forEach(v=>{s.v.vO=v[0];s.v.vS=v[1];const q=m52q(s);o.push([m52N(q,1),m52Nf(q,1)]);});s.toDefaults();return o;}")
        e['kw3'] = J("(()=>{activateMode('mode3');return [...document.querySelectorAll('.kw3list a')].map(a=>a.getAttribute('href')+a.querySelector('b').textContent).concat(document.querySelector('#mode3 .kw3').textContent);})()")
        e['fig6'] = J("(()=>{activateMode('mode6');return [...document.querySelectorAll('#m6s1 .lawfig .fs')].map(t=>t.textContent).join(' ');})()")
        # ⑥-2：点 P のドラッグ（強めあう所に吸いつく）、壁では「屈折波のみ」が押せない、動く波源のとき観測者のグラフが出る
        J("(()=>{const s=TEST.sims().m6s2;s.toDefaults();s.exB[1].click();s.cv.scrollIntoView({block:'center'});})()"); g.wait_for_timeout(250)
        at6 = lambda x, y: J("([x,y])=>{const s=TEST.sims().m6s2,c=s.cv.getBoundingClientRect(),G=m6Geo(s.W);return [c.left+G.cx+x*G.S,c.top+G.cy-y*G.S];}", [x, y])
        a, z = at6(4, 1.732), at6(-3, 1.6); g.mouse.move(*a); g.mouse.down(); g.mouse.move(*z, steps=8); g.mouse.up()
        e['P6'] = J("(()=>{const s=TEST.sims().m6s2;return [+s.P[0].toFixed(1),+(m6D(m6q(s),s,s.P)/2).toFixed(4),document.querySelector('#m6s2 .jg').textContent];})()")
        e['m6'] = J("()=>{const s=TEST.sims().m6s2,o=[];s.toDefaults();s.bSeg.children[2].click();o.push(s.lSeg.children[1].disabled);s.setT(.4);o.push(!s.gbox,!s.sl.k,!s.L.closest('article').textContent.includes('ドップラー'));s.bSeg.children[0].click();const a=s.pSeg.getBoundingClientRect(),b=s.bSeg.getBoundingClientRect();o.push(Math.abs(a.top-b.top)<3&&b.left>a.right);s.toDefaults();return o.concat(s.bd,s.pt,s.look);}")
        r['v9'] = e
        # 10 回目（2026-12-28）：どの節も「表示のパネル → スタートの行 → 図」の順。⑥-2 の 3 つの例。③-3 の下の位相変化。③-3 の仮想波源
        e = {}
        e['order'] = J("()=>{const o=[];Object.entries(TEST.sims()).forEach(([k,s])=>{activateMode('mode'+k[1]);const y=n=>n.getBoundingClientRect(),v=s.L.querySelector('.vpanel'),b=s.bPlay.closest('.playbar,.ctrls'),f0=Array.isArray(s.pcv)?s.pcv[0]:s.cv,f=f0.offsetParent?f0:s.L.querySelector('.cvwrap');if(!b||y(b).bottom>y(f).top+1)o.push(k+' play');if(v&&v.offsetParent&&!b.contains(v)&&y(v).bottom>y(b).top+1)o.push(k+' view');const mid=y(f).top-y(b).bottom;if(mid>90)o.push(k+' gap '+Math.round(mid));});return o;}")
        e['ex6'] = J("()=>{activateMode('mode6');const s=TEST.sims().m6s2;return [0,1,2].map(k=>{s.toDefaults();s.exB[2-k].click();s.exB[k].click();const q=m6q(s);return [s.exB.map(b=>b.classList.contains('on')),q.look,s.pt,s.bd,s.vi,s.pp,s.t,q.look==='r'?+(m6D(q,s,s.P)/q.l1).toFixed(3):null];});}")
        e['vi6'] = J("()=>{const s=TEST.sims().m6s2,o=[];[1,2].forEach(k=>{s.exB[k].click();s.setT(1.5);const lo=()=>{const c=s.cv,d=c.getContext('2d').getImageData(0,Math.round(c.height*.8),c.width,1).data;let a=255,b=0;for(let i=0;i<d.length;i+=4){a=Math.min(a,d[i]);b=Math.max(b,d[i]);}return b-a;};const on=lo();s.bVi.click();s.bPp.click();const off=lo();o.push(on>30&&off<on);});s.toDefaults();return o;}")
        e['ph33'] = J("()=>{activateMode('mode3');const s=TEST.sims().m3sP,o=[];[false,true].forEach(fx=>{s.fix=fx;s.pulse=false;let m=0;for(let t=.8;t<.9;t+=.0005)m=Math.max(m,Math.abs(m3Pi(s,6,t)+m3Pr(s,6,t)));o.push(+m.toFixed(2));});s.toDefaults();const a=s.R.querySelectorAll('a').length;return o.concat(a>=2,s.R.textContent.includes('覚える必要はない'));}")
        e['vi33'] = J("()=>{const s=TEST.sims().m3s2;s.toDefaults();s.setT(.6);const a=s.cv.toDataURL(),h=s.cv.offsetHeight;s.bVi.click();const o=[s.cv.toDataURL()!==a,s.cv.offsetHeight===h];s.bVi.click();o.push(s.cv.toDataURL()===a);s.toDefaults();return o;}")
        # 10 回目のコメント分：⑤-1 の観測者の言葉（式と同じ振動数。波が届くまでは「まだ来ない」）・3 次元は水面・⑤-2 の最初の値・⑥-1 の 1 次元の図は右の列で図と並ぶ・屈折波も反射波も振幅は入射波より小さい・⑥-2 の波の重なり方
        e['say'] = J("()=>{activateMode('mode5');const s=TEST.sims().m5s1,o=[];[[.3,1.5],[.3,.1],[0,1.1],[1.5,.7],[.3,.3]].forEach(v=>{s.v.k=v[0];const q=m51q(s);o.push(m51Say(q,v[1],1),m51Say(q,v[1],-1));});s.toDefaults();return o;}")
        e['d3'] = J("()=>{const s=TEST.sims().m5s1;s.dSeg.children[1].click();const u=()=>s.cv.toDataURL();s.setT(.4);const a=u();s.setT(.42);const o=[u()!==a,s.bWf.offsetParent===null];s.toDefaults();return o.concat(TEST.sims().m5s2.v.vO===-6);}")
        e['side'] = J("()=>{activateMode('mode6');const s=TEST.sims().m6s1;s.toDefaults();s.b1r.click();const a=s.gbox.getBoundingClientRect(),b=s.cv.getBoundingClientRect(),o=[a.left>b.right,a.top<b.bottom&&a.bottom>b.top];s.setT(.8);[0,1].forEach(k=>{s.gSeg.children[k].click();const G=s.def.graph(s);let m=0,n=0;for(let i=0;i<400;i++){s.t=i/400*s.tEnd();const g=s.def.graph(s);m=Math.max(m,Math.abs(g.f(-.5)));n=Math.max(n,Math.abs(g.f(.5)));}o.push(+m.toFixed(2),+n.toFixed(2));});s.toDefaults();return o;}")
        e['ov'] = J("()=>{const s=TEST.sims().m6s2;s.exB[1].click();s.setT(1.43);const u=()=>s.cv.toDataURL(),a=u();s.bOv.click();const b=u();s.bVi.click();const c=u();s.toDefaults();return [a!==b,b!==c,Math.abs(s._ov[0]-s._ov[1])<1e-4];}")
        r['v10'] = e
        # 11 回目（2026-12-28）：①-1 の「一つの波面に注目」（追うのは本当の山・端まで行ったら次の山）、③-4 の「波面上に並ぶ点」と表示の連動、②-2 の光るボタン、消した文
        e = {}
        e['crest'] = J("()=>{activateMode('mode1');const s=TEST.sims().m1s0,q=M1.s0,R=6;s.toDefaults();const g=s.bCr.classList.contains('pushme');let bad=0,jump=0,last=null;for(let t=q.T/4+.0005;t<q.tEnd;t+=.001){const r=m1Crest(t,R);if(r===null)continue;if(Math.abs(WATER.one(q.T,q.v,r,t)-1)>1e-6)bad++;if(last!==null&&r<last-.1){jump++;if(r>.05)bad++;}last=r;}s.setT(1.02);const u=()=>s.pcv.map(c=>c.toDataURL()),a=u();s.bCr.click();const b=u(),o=[g,bad===0,jump>=5,m1Crest(0,R)===null,a.every((x,i)=>x!==b[i]),!s.bCr.classList.contains('pushme')];s.toDefaults();return o.concat(!s.crest,!s.bCr.classList.contains('on'),!document.getElementById('m1s0').textContent.includes('うすい印'));}")
        e['dots'] = J("()=>{activateMode('mode3');const s=TEST.sims().m3s3,o=[];[['n','r'],['f','b'],['r','r'],['b','b']].forEach(p=>{s.toDefaults();s.show=p[0];s.b1.click();o.push(s.show===p[1]&&s.dots);});s.show='b';s.wSeg.children[0].click();o.push(!s.dots&&s.show==='n');s.toDefaults();return o;}")
        e['m22'] = J("""()=>{activateMode('mode2');const s=TEST.sims().m2s2,o=[];s.toDefaults();s.setT(.27);const h0=s.H,g0=getComputedStyle(s.bSum).display;s.bAx.click();o.push(g0==='none',s.H>h0+100,s.bAx.textContent==='直線S₁S₂上の波形を隠す');
          const tags=()=>{const L=[],f=window.sym;const g=m2Has(s,-1),h=m2Has(s,1);return [g,h];};
          o.push(s.sum===false,s.bSum.classList.contains('pushme'),!s.bSum.disabled);s.bSum.click();o.push(s.sum,!s.bSum.classList.contains('pushme'),s.bSum.classList.contains('on'));
          s.extra.w2.click();o.push(tags().join()==='true,false',s.bSum.disabled&&!!s.bSum.dataset.why);s.extra.w1.click();s.extra.w2.click();o.push(tags().join()==='false,true');s.toDefaults();o.push(tags().join()==='true,true',s.sum===false&&s.ax===false);s.bAx.click();
          const c=getComputedStyle(s.bSum),r=s.bSum.getBoundingClientRect(),v=s.cv.getBoundingClientRect(),G=m2Geo(s.W,s);o.push(c.position==='absolute',r.top>v.top+G.h,r.bottom<v.bottom,r.right<=v.right);s.toDefaults();return o;}""")
        e['hz'] = J("""()=>{activateMode('mode5');const s=TEST.sims().m5s2,o=[],A=window.__labelLog;s.toDefaults();[[-6,0,'13'],[-8,8,'23'],[8,2,'6.7'],[0,0,'10']].forEach(p=>{s.v.vO=p[0];s.v.vS=p[1];window.__labelLog=[];s.setT(.5);const T=window.__labelLog.filter(x=>x.pill).map(x=>x.text);o.push(T.includes('10 Hz を放出')&&T.filter(x=>/Hz だな/.test(x)).length===2&&T.includes(p[2]+' Hz だな'));});window.__labelLog=A;s.toDefaults();return o;}""")
        e['ovg'] = J("()=>{activateMode('mode2');const s=TEST.sims().m2s2;s.toDefaults();const a=s.bOv.classList.contains('pushme');s.bOv.click();const b=!s.bOv.classList.contains('pushme');s.toDefaults();return [a,b,s.bOv.classList.contains('pushme')];}")
        # 点検で直した所：クイズの正解の場所がかたよらない・⑤-2 で数える山の数は f′ を四捨五入した数・⑤-2 の 2 人は図の中・⑥-2 の 45° をこえたときの文・「音源」は使わない
        e['quiz'] = J("()=>{const n={T:[0,0,0],lam:[0,0,0]};let bad=0;[.5,1,2].forEach(T=>['a','v'].forEach(f=>M1S4[f==='a'?'lam':'v'].forEach(b=>[1,-1].forEach(s=>[1,-1].forEach(g=>{const q={s,g,T,lam:f==='a'?b:b*T,form:f},o=m1s4Opts(q);['T','lam'].forEach(k=>{const i=o[k].findIndex(x=>x===q[k]);if(i<0)bad++;else n[k][i]++;});})))));return [bad===0,...n.T.concat(n.lam).map(x=>x>=16&&x<=32)];}")
        e['cnt'] = J("()=>{let b=0,o=0;for(let O=-8;O<=8;O+=2)for(let S=0;S<=8;S+=2){const q=m52q({v:{vO:O,vS:S}});if(m52N(q,1)!==Math.round(q.f))b++;[q.xo,q.xo+O].forEach(x=>{if(x>8.95||x<.3)o++;});if(q.xo+O-(q.xs+S)<1.2)o++;}return [b===0,o===0];}")
        e['txt'] = J("()=>{activateMode('mode6');const s=TEST.sims().m6s2;s.exB[2].click();const h=i=>{s.v.i=i;s.renderRight();return s.R.textContent;};const a=h(45),b=h(60);s.toDefaults();return [a.includes('ではね返って'),!b.includes('ではね返って'),b.includes('延ばした線'),!document.getElementById('wrap').textContent.includes('音源')];}")
        # 図が画面の外にあるときに ▶ スタートを押しても、図が見える所まで動いて、再生が続く
        J("()=>{activateMode('mode1');const s=TEST.sims().m1s0;s.toDefaults();window.scrollTo(0,scrollY+s.bPlay.getBoundingClientRect().top-innerHeight+30);}"); g.wait_for_timeout(200); g.click('#bPlay'); g.wait_for_timeout(500)
        e['fig'] = J("()=>{const s=TEST.sims().m1s0,c=s.cw.getBoundingClientRect(),b=s.bPlay.getBoundingClientRect(),o=[s.playing,s.t>0,c.top<innerHeight-24,b.top>=tabbarH()];s.toDefaults();return o;}")
        # スタート時のスクロール（13 回目）：図が少しでも見えていれば動かさない。②-2 だけは、「2 つの波源の振動の仕方」の行がいちばん上
        e['scr'] = J("()=>{const o=[],S=TEST.sims(),go=(s,y)=>{s.toDefaults();scrollTo(0,0);scrollTo(0,s.cw.getBoundingClientRect().top-innerHeight+y);const a=scrollY;s.togglePlay();s.togglePlay();return [a,scrollY];};activateMode('mode4');let r=go(S.m4s1,80);o.push(r[0]===r[1]);r=go(S.m4s1,-10);o.push(r[0]!==r[1]);activateMode('mode2');r=go(S.m2s2,80);const k=S.m2s2.L.querySelector('.kindrow.lab').getBoundingClientRect().top-tabbarH();o.push(Math.abs(k-8)<2);S.m2s2.toDefaults();return o;}")
        # ⑥-3・⑥-4：問いのカード・表示・答えの検算・問題と解答の窓
        e['x3'] = J("""()=>{const eq=(a,b,d)=>Math.abs(a-b)<(d||1e-9),o=[];
          o.push(eq(x3D(8,0),2),eq(x3D(8,0),2.5*X3.lam),eq(X3.f*X3.lam,X3.v),[4,5,6,7].every(n=>x3L(n)>0&&x3L(n)<8&&eq(x3D(x3L(n),0),(n-.5)*X3.lam)),x3L(2)>8&&x3L(1)>8,eq(x3L(8),0),eq((6-7*X3.lam)/2,.2));
          let m=0;for(let x=.05;x<8;x+=.001)if((x3D(x-.001,0)/X3.lam-.5)%1<(x3D(x,0)/X3.lam-.5)%1)m++;o.push(m===4);
          const num=(im,t)=>{const h=1e-5,p=u=>x3Te(8,im?6:0,u);return X3.f*(p(t+h)-p(t-h))/(2*h);};[[0,3],[0,7.5],[1,1],[1,2.6],[1,5],[1,7.9]].forEach(q=>o.push(eq(num(q[0],q[1]),x3F(!!q[0],q[1]),1e-4)));o.push(eq(x3F(false,3),20/3),eq(x3F(true,2.5+1e-9),6.25,1e-6),x3F(true,8)<5.4);return o;}""")
        e['x4'] = J("""()=>{const eq=(a,b,d)=>Math.abs(a-b)<(d||1e-9),o=[];
          o.push([0,1,2,3].every(n=>eq(x4D(x4X(n),1),(n+.5)*X4.lam)),x4X(3)>0&&x4X(4)<0);let c=0,p=null;for(let x=-40;x<=40;x+=.0007){const v=Math.cos(Math.PI*x4D(x,1)/X4.lam);if(p!==null&&p*v<0)c++;p=v;}o.push(c===8);
          const F=m6Front(X4.q,1,1.5),T=F[F.length-1],S=F[(F.length-1)/2];o.push(eq(T[0],Math.sqrt(5)/2,1e-3),eq(T[1],0,1e-3),eq(S[1],-.25),eq(m6Tau(X4.q,1,0,.25),1.5));
          const n=F.length,d=[F[n-1][0]-F[n-2][0],F[n-1][1]-F[n-2][1]];o.push(eq(d[1]/Math.hypot(d[0],d[1]),Math.sqrt(5)/6,2e-2));
          const D=(f,t)=>(f(t+1e-5)-f(t-1e-5))/2e-5;[[.2,.2],[.4,.1]].forEach(q=>{o.push(eq(D(t=>x4TeR(q[0],t),1),(1-q[0])/(1+q[0]),1e-6),eq(D(t=>x4TeB(q[0],q[1],t),1),(1-2*q[1])/(1+q[0]),1e-6));const z={u:0};for(let i=0;i<3;i++)x4TeQ(q[0],0,X4.p0+q[1],1,z);o.push(eq(x4TeQ(q[0],0,X4.p0+q[1],1,z),x4TeB(q[0],q[1],1),1e-6));});
          [.1,.3,X4.u0].forEach(u=>o.push(eq(m6xTau(0,2,u,1),x4Back(u))));o.push(eq(X4.f*x4Back(X4.u0),4.5),X4.f*x4Back(.5)<5.5);return o;}""")
        e['ex'] = J("""()=>{activateMode('mode6');const o=[],q=(a,b)=>document.querySelector('#'+a+' [data-exam='+b+']');[['m6s3',10,6],['m6s4',8,4]].forEach(k=>{q(k[0],'prob').click();const v=document.getElementById('examov');o.push(!v.hidden,v.querySelectorAll('.exol li').length===k[1],![...v.querySelectorAll('*')].some(e=>e.children.length===0&&e.textContent.includes('$')));document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));o.push(v.hidden);q(k[0],'ans').click();o.push(v.querySelectorAll('.exqa').length===k[1],![...v.querySelectorAll('canvas')].some(c=>!c.width||!c.offsetHeight));v.querySelector('.exclose').click();o.push(v.hidden,!document.body.classList.contains('exopen'));});return o;}""")
        e['cards'] = J("""()=>{const o=[];['m6s3','m6s4'].forEach(k=>{const s=TEST.sims()[k];s.toDefaults();const im=[];s.cB.forEach((b,i)=>{b.click();o.push(b.classList.contains('on')&&s.sc===s.items[i][0]&&s.t===0);s.setT(s.tEnd()*.6);s.draw();[...s.L.querySelectorAll('.vpanel .chkb')].filter(x=>x.offsetParent&&!x.disabled).forEach(x=>{const a=s.cv.toDataURL();x.click();o.push(a!==s.cv.toDataURL()||s.sc+x.textContent);x.click();o.push(a===s.cv.toDataURL());});[...s.wSeg.children].filter(x=>x.offsetParent&&!x.disabled&&!x.classList.contains('on')).forEach(x=>{const a=s.cv.toDataURL();x.click();o.push(a!==s.cv.toDataURL()||s.sc+x.textContent);});im.push(s.cv.toDataURL());});o.push(new Set(im).size===im.length);s.toDefaults();});return o.filter(x=>x!==true);}""")
        # 14 回目：③-3 の下（題・説明の箱・1 行の操作・仮想波源のスイッチ 2 つ）、全画面のボタンが光る、⑥-3 の題
        e['v14'] = J("()=>{const S=TEST.sims(),o=[];activateMode('mode2');S.m2s2.toDefaults();o.push(S.m2s2.bFull.classList.contains('pushme'));activateMode('mode3');const s=S.m3sP,h=document.getElementById('m3sP');s.toDefaults();o.push(!h.querySelector('.secdesc'),h.querySelector('.m3psay').textContent.includes('位相が変わる可能性がある'),h.querySelector('.m3psay').offsetHeight<=s.pSeg.offsetHeight+14,h.textContent.includes('光の反射以外では、'));const c=[s.bPlay,s.L.querySelector('.tbox'),s.L.querySelector('.vpanel'),s.bDef].map(x=>x.getBoundingClientRect()),W=s.L.offsetWidth;o.push(c.every((r,i)=>!i||r.left>=c[i-1].right-1),Math.max(...c.map(r=>r.top))<Math.min(...c.map(r=>r.bottom)),c[1].width<W*.27);s.bV2.click();o.push(s.vi,s.bV.classList.contains('on'));s.bV.click();o.push(!s.vi,!s.bV2.classList.contains('on'));s.toDefaults();o.push(document.querySelector('#m6s3 h2').textContent==='円形波の反射（千葉工大）');return o;}")
        r['v11'] = e
        # 15 回目（2026-12-28）：③-1 の表と「十分遠くで」、③-3 は平面波だけ・壁の下は薄い、位相変化の自動スイッチ（モード⑥だけ）と判定、定在波の視点、解説の PDF と同じ言葉
        e = {}
        e['t31'] = J("()=>{activateMode('mode3');const s=TEST.sims().m3s1,y=n=>n.getBoundingClientRect(),o=[];s.toDefaults();const h=[...s.tri.querySelectorAll('.m31h')],q=[...s.tri.querySelectorAll('.m31r')],pb=s.L.querySelector('.playbar');o.push(h.map(x=>x.textContent).join('|'),q.map(x=>x.textContent).join('|'),!s.varbox,pb.contains(s.bDef)&&pb.contains(s.L.querySelector('.vpanel')),y(s.bFar).bottom<=y(s.pcv[0]).top&&Math.abs(y(s.bFar).top+y(s.bFar).height/2-y(h[1]).top-y(h[1]).height/2)<6);return o;}")
        J("()=>{const s=TEST.sims().m3s1;s.setT(.63);window.__a=s.pcv[0].toDataURL();s.bFar.click();}"); g.wait_for_timeout(1000); e['far'] = J("()=>{const s=TEST.sims().m3s1,o=[s.fz,s.pcv[0].toDataURL()!==window.__a,s.bFl[0].style.visibility];s.bFar.click();return o;}"); g.wait_for_timeout(1000); e['far'].append(J("()=>{const s=TEST.sims().m3s1,o=s.fz===1&&s.pcv[0].toDataURL()===window.__a;s.toDefaults();return o;}"))
        e['r33'] = J("()=>{const s=TEST.sims().m3s2,E=document.getElementById('m3s2'),c=E.querySelector('.credlast'),o=[!s.kSeg,E.textContent.includes('球面波')];s.toDefaults();const G=m3Geo(s.W,s);o.push((G.h-G.cy)/G.h<.03,!E.querySelector('.vifold').open,c===E.lastElementChild,!E.querySelector('.sR').textContent.includes('最も大きくゆれる'));return o;}")
        e['ph'] = J("()=>{const S=TEST.sims(),on=b=>b.classList.contains('on')+b.textContent,o=[];activateMode('mode6');const a=S.m6s1,s=S.m6s2;a.toDefaults();o.push(on(a.bPh));a.kSeg.children[1].click();o.push(on(a.bPh));a.toDefaults();s.toDefaults();s.lSeg.children[0].click();[0,1,2].forEach(k=>{s.bSeg.children[k].click();o.push(on(s.bPh)+document.querySelector('#m6s2 .jg').textContent+!!document.querySelector('#m6s2 .stcard'));});s.toDefaults();o.push(s.bPh.disabled&&!!s.bPh.dataset.why,on(S.m6s3.bPh),on(S.m6s4.bPh),!S.m3s2.bPh&&!S.m3s3.bPh);return o;}")
        e['crest'] = J("()=>{const s=TEST.sims().m6s2,o=[];['a','b','w'].forEach(bd=>{Object.assign(s,{bd,look:'r',pt:true});const q=m6q(s),w=m6W(q,s,m3Beam(m6Geo(s.W),q.i)),t=1.3;let m=1;for(let n=0;n<4;n++){const r=q.v1*(t-(.25+q.ph+n)/M3.f),y=2;if(r<y+3.01)continue;const x=Math.sqrt(r*r-(y+3)*(y+3)),k=w[1](x,y);m=Math.min(m,k[0]*Math.sin(TAU*M3.f*(t-k[1]))/Math.abs(q.R));}o.push(+m.toFixed(6));});s.toDefaults();return o;}")
        e['st'] = J("()=>{const o=[];Object.keys(M6ST).forEach(k=>{const p=M6ST[k];let n=0;for(;(n+.5)*p.lam<=2*p.a+1e-9;n++);const c=m6xHyp(null,0,p.a,p.lam/2,-5,5);let m=0;c.forEach(q=>m=Math.max(m,Math.abs(Math.hypot(q[0],q[1]+p.a)-Math.hypot(q[0],q[1]-p.a)-p.lam/2)));o.push(n,m<1e-9);});TEST.sims().m6s3.cB[1].click();TEST.sims().m6s4.cB[0].click();return o.concat(!!document.querySelector('#m6s3 .stcard'),!!document.querySelector('#m6s4 .stcard'));}")
        r['v15'] = e
        # 21 回目（2026-12-30）：スライダーは全部同じ形、⑥-3・⑥-4 は答えの線・グラフをスタートのあとに出す、問いと番号、①-3・①-4 の吹き出しと数字
        e = {}
        e['sl'] = J("""()=>{const o=[],S=TEST.sims();let n=0;Object.keys(S).forEach(k=>{const s=S[k];if(!s.L)return;const bs=[...s.L.querySelectorAll('.vrow')].concat([...s.L.querySelectorAll('.tbox')]);activateMode(s.def.mode);if(s.def.id==='m6s4')m6xSet(s,'c');bs.forEach(b=>{if(!b.offsetParent)return;n++;const r=x=>b.querySelector(x).getBoundingClientRect(),h=r('.vhead .vl'),v=r('.vhead .vv'),d=r('.vbar>button:first-child'),i=r('.vbar input'),u=r('.vbar>button:last-child'),t=[...b.querySelectorAll('.stoptk>span')].filter(x=>getComputedStyle(x).display!=='none'),T=t.map(x=>x.getBoundingClientRect());const ok=h.right<=v.left+1&&v.right>=u.right-14&&v.bottom<=i.top+6&&d.right<=i.left&&i.right<=u.left&&t.length>=2&&T.every((q,j)=>q.top>=i.top+10&&(!j||q.left>T[j-1].right));if(!ok)o.push(k+(b.dataset.k||':t')+[h.right,v.left,v.right,u.right,v.bottom,i.top,t.length].map(Math.round));});});return [n,o];}""")
        e['tb'] = J("""()=>{activateMode('mode1');const s=TEST.sims().m1s1,o=[];s.toDefaults();s.tup.click();o.push(+s.t.toFixed(3));s.tup.click();s.tdn.click();o.push(+s.t.toFixed(3));s.sl.x.up.click();o.push(+s.v.x.toFixed(2));s.toDefaults();activateMode('mode4');const m=TEST.sims().m4s2;m.toDefaults();m.setT(0);o.push(m.trw.querySelectorAll('.stoptk span').length>2);return o;}""")
        e['rv'] = J("""()=>{activateMode('mode6');const o=[],sw=s=>[s.vi,s.pp,s.lw,s.ls,s.ov,s.ray].filter(x=>x).length;['m6s3','m6s4'].forEach(k=>{const s=TEST.sims()[k];s.toDefaults();s.items.forEach(it=>{m6xSet(s,it[0]);const g0=(s.draw(),''),a=sw(s),d=s.R.querySelector('.m6xans').open;s.setT(.5);o.push(k+it[0]+a+g0+d+'>'+sw(s)+(s.gbox.style.display||'on'));});s.toDefaults();o.push(sw(s));});return o;}""")
        e['qz'] = J("""()=>{const o=[];['m6s3','m6s4'].forEach(k=>{const s=TEST.sims()[k];s.items.forEach(it=>{m6xSet(s,it[0]);s.def.quiz[it[0]].forEach((q,i)=>{const n=q.o.n||q.o.length;for(let c=0;c<n;c++){s.R.querySelector('[data-q="'+i+'"][data-k="'+c+'"]').click();const m=s.R.querySelectorAll('.m6xqi')[i].querySelector('.m6xcm').textContent;if((c===q.a)!==m.startsWith('正解')||m.length<8)o.push(k+it[0]+i+c+m);}});if(k==='m6s4')o.push([...s.R.querySelectorAll('.m6xqq i,.m6xans .qt')].filter(x=>!/^〔[AB]〕\\(|この問題のポイント|定在波の考え/.test(x.textContent)).map(x=>x.textContent).join('/'));});s.toDefaults();});o.push(TEST.sims().m6s3.R.querySelector('.m6xqq').textContent);return o;}""")
        e['ov'] = J("""()=>{activateMode('mode6');const o=[],s=TEST.sims().m6s3;m6xSet(s,'b');const d=s.R.querySelector('.m6xans');d.open=true;return [!!d.querySelector('.stcard canvas'),s.R.textContent.includes('undefined')||s.R.textContent.includes('$')];}""")
        e['cm'] = J("""()=>{const o=[];activateMode('mode2');const s=TEST.sims().m2s2;s.toDefaults();const q=m2q(s),a=m2Snap(q,[1.1,.1],45),b=m2Snap(q,[1.03,2.05],45);o.push(a[1]===0,Math.abs((Math.hypot(b[0]+2,b[1])-Math.hypot(b[0]-2,b[1]))/q.lam*2%1)<1e-6||'snap',s.bSum.textContent==='合成波と腹・節を表示');o.push(document.querySelectorAll('.lead2 a').length===2,document.querySelector('.lead2').textContent.startsWith('波の本質は「時間的・空間的繰り返し」です。'),document.querySelector('#m4s4 h2').textContent.includes('隊列の行進'));activateMode('mode4');o.push(!document.querySelector('#m4s1 .vpanel'));const m=TEST.sims().m4s2;m.toDefaults();m.kSeg.children[1].click();m42To(m,4);const y=[...m.R.querySelectorAll('.tripair svg')].map(v=>{const n=[...v.querySelectorAll('text')].filter(x=>x.textContent==='A')[0];return [v.viewBox.baseVal.height,+v.querySelector('path').getAttribute('d').match(/^M\\S+ ([\\d.]+)/)[1]].join();});o.push(y.length===2&&y[0]===y[1]);m.toDefaults();activateMode('mode6');o.push(document.querySelector('#m6s1 .m3t').textContent.includes('変わらないまたは'));return o;}""")
        J("()=>{TEST.sims().m6s3.toDefaults();}")
        r['v21'] = e
        # 準備中の章・タブ
        tb = []
        for i in range(6):
            J("i=>document.querySelectorAll('#tabs .tab')[i].click()", i); tb.append(J("[document.querySelector('.mode.on').id,document.querySelector('.mode.on').querySelectorAll('article.sec').length,document.querySelector('.mode.on .soon')!==null]"))
        r['tabs'] = tb
        # ページ一覧
        J("document.getElementById('bPages').click()"); g.wait_for_timeout(300); r['drawer'] = J("[document.querySelectorAll('#siteDrawer .dr-sec li').length>20, document.getElementById('siteDrawer').hidden]"); g.keyboard.press('Escape')
        g.close()


def width(page, w):
    if True:
        if True:
            g = page(w); g.goto(PAGE); g.wait_for_timeout(700)
            o = [g.evaluate('document.documentElement.scrollWidth<=innerWidth'), g.evaluate(OVER)]
            for f in range(2):      # ①-6：式の 2 つの形・いちばん長い数で、はみ出しなし。答えを出した状態でも
                g.evaluate("f=>{const s=TEST.sims().m1s4;activateMode('mode1');document.querySelectorAll('#m1s4 .eqform .seg button')[f].click();s.q.T=2;s.q.lam=f?3.2:1.6;m1s4New(s);s.pred={dir:1,T:2,lam:1.6};s.togglePlay();s.togglePlay();}", f)
                o += [g.evaluate('document.documentElement.scrollWidth<=innerWidth'), g.evaluate(OVER)]
            o.append(g.evaluate("(()=>{const t=[...document.querySelectorAll('#tabs .tab')];return t.every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1;})})()"))
            o.append(g.evaluate("[...document.querySelectorAll('.mode')].map(m=>{activateMode(m.id);return document.documentElement.scrollWidth<=innerWidth;}).every(x=>x)"))
            for d in range(2):      # ②-2：2 つの次元・逆位相・線を全部出した状態
                g.evaluate("d=>{activateMode('mode2');const s=TEST.sims().m2s2;s.ls=s.lw=true;s.ax=true;s.opp=d>0;s.dSeg.children[d].click();s.v.d=6;s.sync2();s.renderRight();TEST.sims().m1s2;}", d); g.wait_for_timeout(60)
                o2 = [g.evaluate('document.documentElement.scrollWidth<=innerWidth'), g.evaluate(OVER)]; o += [o2[0] and not o2[1]] if not o2[1] else [o2]
            bad = g.evaluate("over=>{const S=TEST.sims(),o=[],f=new Function('return ('+over+')()'),ck=n=>{if(document.documentElement.scrollWidth>innerWidth)o.push(n+' page');f().forEach(x=>o.push(n+' '+x));};activateMode('mode3');ck('a');S.m3s2.bVi.click();S.m3sP.fSeg.children[1].click();S.m3sP.bV.click();S.m3sP.pSeg.children[1].click();ck('a2');S.m3s1.wSeg.children[2].click();S.m3s1.bFl[0].click();S.m3s1.bFl[1].click();S.m3s3.kSeg.children[1].click();S.m3s3.v.i=60;S.m3s3.changed('i');S.m3s3.renderRight();ck('b');S.m3s2.wSeg.children[3].click();ck('b2');activateMode('mode5');S.m5s1.v.k=1.5;S.m5s1.changed('k');S.m5s1.renderRight();S.m5s2.v.vS=8;S.m5s2.changed('vS');S.m5s2.renderRight();ck('e');activateMode('mode3');['m3s2','m3s3'].forEach(k=>S[k].one||S[k].b1r.click());ck('f');activateMode('mode6');S.m6s1.b1r.click();S.m6s1.kSeg.children[1].click();ck('g');[0,1,2].forEach(i=>{S.m6s2.exB[i].click();ck('ex'+i);});S.m6s2.exB[1].click();S.m6s2.bLw.click();S.m6s2.bOv.click();ck('h');S.m6s2.pSeg.children[1].click();ck('i');S.m6s2.pSeg.children[0].click();S.m6s2.lSeg.children[1].click();ck('k');['m6s3','m6s4'].forEach(k=>S[k].cB.forEach((b,i)=>{b.click();S[k].setT(S[k].tEnd());ck(k+i);}));activateMode('mode4');m42To(S.m4s2,4);ck('c');S.m4s2.kSeg.children[1].click();m42To(S.m4s2,4);S.m4s3.kSeg.children[1].click();ck('d');return o;}", OVER)
            o += [not bad if not bad else bad]; g.close(); return o


if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    def join(fs):
        a = {'widths': {}, 'errors': [], 'external': []}
        for f in fs:
            x = f.result(); a['widths'].update(x.pop('widths', {})); a['errors'] += x.pop('errors'); a['external'] += x.pop('external'); a.update(x)
        return a
    parts = [[], WIDTHS[:2], WIDTHS[2:4], WIDTHS[4:]]
    with ProcessPoolExecutor(4) as ex: runs = [[ex.submit(run_once, p) for p in parts] for _ in range(2)]; a, c = join(runs[0]), join(runs[1])   # 2 回
    print(json.dumps(a, ensure_ascii=False, indent=1))
    same = json.dumps(a, sort_keys=True) == json.dumps(c, sort_keys=True)
    V = a['v15']; ok15 = all(V['t31'][2:]) and V['far'][1] and V['far'][3] and V['r33'] == [True, False, True, True, True, True] and V['ph'][:5] == ['trueπ ずれる', 'false変わらない', 'trueπ ずれる弱めあうfalse', 'false変わらないその間false', 'false変わらない強めあうtrue'] and V['ph'][8] and V['crest'] == [1, 1, 1] and V['st'] == [3, True, 8, True, 4, True, True, True]
    V = a['v21']; ok21 = V['sl'][0] >= 40 and not V['sl'][1] and V['tb'][3] and all(x.split('>')[0].endswith('0false') for x in V['rv'] if isinstance(x, str)) and [x for x in V['qz'] if x] == ['(1)入射波と反射波を表す、正しい図はどれ？'] and V['ov'] == [True, False] and all(x is True for x in V['cm'])
    ok = same and ok15 and ok21 and all(all(x) for x in a['v17'].values()) and all(a['v11']['m22'] if 'm22' in a['v11'] else [True]) and a['kind'] == ['neg', False, 'phi', True, True, True, 2] and a['check']['all_ok'] and not a['errors'] and not a['external'] and all(a['footer']) and not a['cam_all'] and a['flat'][0] and a['flat'][2] and all(a['top']) and all(x['h'] == 1 and all(x['bub']) and x['stp'] == 0 for x in a['steps']) and a['desc0'] and all(a['ph0']) and all(a['ph3']) and not a['m2']['cam'] and a['m2']['P0'][0] and abs(a['ratio'] - 0.5) < 0.002 and a['m2']['solid'] and a['s2'][:2] == [False, 0.7] and all(x[5] == 0.7 and x[9] == 0.7 and x[7] and x[8] and x[11] and x[12] for x in a['s3']) and a['one_row'] == 1 and a['m34']['ray'] == 2 and all(x[1] == 0 for x in a['m34']['sw'].values()) and all(a['m34']['law']) and all(a['v5']['full']) and all(a['v5']['duck']) and all(a['v5']['m31']) and all(a['v5']['tr']) and all(y > x for x, y in a['v5']['run']) and all(a['v9']['one']) and a['v9']['T10'] == [4, 4] and a['v9']['two'][:3] == [[12, 10], [10, 10], [8, 10]] and a['v9']['P6'][2] == '強めあう' and all(a['v9']['m6'][:5]) and not a['v10']['order'] and [x[0].index(True) for x in a['v10']['ex6']] == [0, 1, 2] and all(sum(x[0]) == 1 and x[6] == 0 for x in a['v10']['ex6']) and a['v10']['ex6'][1][7] == 1 and a['v10']['ex6'][2][7] == 2 and all(a['v10']['vi6']) and a['v10']['ph33'] == [2, 0, True, True] and all(a['v10']['vi33']) and a['v10']['say'] == ['14 Hz だな', '7.7 Hz だな', 'まだ来ない', 'まだ来ない', '10 Hz だな', '10 Hz だな', 'まだ来ない', '4.0 Hz だな', 'まだ来ない', '10 Hz だな'] and all(a['v10']['d3']) and a['v10']['side'] == [True, True, 1, 0.8, 1, 0.4] and all(a['v10']['ov']) and all(a['glow1']) and all(all(x) for k, x in a['v11'].items() if k != 'cards') and a['v11']['cards'] == [] and a['v5']['snd'] == [True, True] and all(x[0] == 1 and x[1] == '▶ 最初から' and x[2] == 0 and x[3] and x[4] for x in a['play'].values()) and all(x[0] and not x[1] and all(x[2:6:2]) and not any(x[3:6:2]) and all(v is True for v in x[6:]) for x in a['widths'].values())
    if not same: print('2 回でちがう所:', [(k, a[k], c.get(k)) if k != 'play' else [(n, v, c['play'][n]) for n, v in a['play'].items() if v != c['play'][n]] for k in a if json.dumps(a[k], sort_keys=True) != json.dumps(c.get(k), sort_keys=True)])
    print('2 回一致:', same, ' 判定:', 'OK' if ok else 'NG'); sys.exit(0 if ok else 1)
