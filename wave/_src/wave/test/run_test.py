"""wave.html の自動テスト。 python3 test/run_test.py （2 回走らせて、結果が完全に一致することを確かめる）
・物理の検算（TEST.check）／ページエラー 0／外部への通信 0／共通フッター
・320〜1440 px で横スクロールなし、式やカードの中のはみ出しなし
・▶ スタートの光・再生・図が上下しない・ドラッグ・①-5 の予想のしくみ・②-2 の線と点 P・ヒーロー
（節の id は番号とちがう：m1s0＝①-1、m1s1＝①-2、m1s2＝①-3、m1s3＝①-4、m1s4＝①-5、m2s1＝②-1、m2s2＝②-2、③・④ は番号のとおり）
"""
import json, sys, os, glob
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'out', 'wave.html'); PAGE = 'file://' + os.path.abspath(OUT)
EXE = (glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome') or [None])[0]
WIDTHS = [320, 360, 390, 768, 1024, 1440]
OVER = """()=>{const bad=[];document.querySelectorAll('.mode.on .qeq,.mode.on .qcard,.mode.on .eqpick,.mode.on .predbox,.mode.on .secdesc,.mode.on .ctrls,.mode.on .eqform,.mode.on .secfoot,.mode.on .secfoot .ufe,.mode.on .dimrow,.mode.on .phsw,.mode.on .kindrow,.mode.on .stpc,.mode.on .varbox,.mode.on .playbar,.mode.on .stpgo,.mode.on table,#hero .ideas a,#tabs .tabs-in,.card.purpose')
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
        r['desc0'] = J("(()=>{const e=document.querySelector('#m1s0 .secdesc .dtx').cloneNode(true);e.querySelector('.onn').remove();return e.textContent;})()") == '物理本編の波動分野は、物理基礎の波動を特に 2 次元に拡張していきます。その結果、波同士の重なり合いは平面的な模様を描き、私たちがよく目にする干渉や屈折、反射現象が起こることが、全て説明できます。最重要なのが「位相（タイミング）」の考え方です。右のスイッチをクリックして。'
        r['nums'] = J("[...document.querySelectorAll('article.sec .secnum')].map(e=>e.textContent.trim()).join(' ')")
        r['ph0'] = J("""()=>{const s=TEST.sims().m1s0,u=()=>s.pcv.map(c=>c.toDataURL());s.setT(.36);const o=[],a=u();s.phBtns.forEach(b=>{b.click();const n=u();o.push(n.every((x,i)=>x!==a[i]));b.click();o.push(u().every((x,i)=>x===a[i]));});s.resetT();return o;}""")
        # ①-1：「1 次元を表示」で 2 次元の図に断面の波が重なり（すみの水面は同じまま）、もう一度で消える
        r['flat'] = J("""()=>{const s=TEST.sims().m1s0,u=k=>s.pcv[k].toDataURL();s.setT(.36);const w=u(1),px=()=>[...s.pcv[1].getContext('2d').getImageData(40,30,20,10).data].join(),c=px();s.bFlat.click();const same=u(1)!==w&&px()===c,lb=[s.bFlat.textContent,s.nm2.textContent];s.bFlat.click();const back=u(1)===w;s.resetT();return [same,lb,back,s.bFlat.textContent];}""")
        r['top'] = J("""()=>{const s=TEST.sims().m1s0,u=()=>s.pcv[2].toDataURL();s.setT(.36);const w=u(),l0=s.bTop.textContent;s.bTop.click();const a=[l0==='2 次元にもどす',s.cam.az===0&&s.cam.el===90,s.bTop.textContent==='3 次元にする',u()!==w];s.bTop.click();a.push(u()===w,s.bTop.textContent===l0);s.bTop.click();s.bDef.click();a.push(s.cam.az===0&&s.cam.el===38&&s.bTop.textContent===l0);s.resetT();return a;}""")
        # スタートの光
        g.reload(); g.wait_for_timeout(900); r['glow'] = [J("document.getElementById('bPlay').classList.contains('sg-glow')")]
        g.click('#bPlay'); g.wait_for_timeout(500); r['glow'] += [J("document.getElementById('bPlay').classList.contains('sg-glow')"), J("document.getElementById('bPlay').textContent"), J('__hero.running()')]
        # 各節：最後まで再生 → 「▶ 最初から」、図の上はしが動かない、同時に動くのは 1 つ
        pl = {}
        for k in ['m1s0', 'm1s1', 'm1s2', 'm1s3', 'm2s1', 'm2s2', 'm3s1', 'm3s2', 'm3s3', 'm4s1', 'm4s2', 'm4s3', 'm4s4', 'm5s1', 'm5s2']:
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
        # ①-2・①-3：step① から順に 1 段ずつ出て、吹き出しも同じ所まで出る。高さは変わらない。左右 1：1
        r['steps'] = J("""()=>{const S=TEST.sims(),run=s=>{const o=[],h=[],p=[],E=s.Rdyn.closest('article');s.stp=0;s.renderRight();for(let i=0;i<6;i++){if(s.playing)s.togglePlay();s.setT(1.3);o.push([s.stp,E.querySelectorAll('.stpx.on').length,E.querySelectorAll('.stpb.big').length,E.querySelectorAll('.stpgo .on').length]);h.push(E.offsetHeight);p.push(s.cv.toDataURL());(s.Rdyn.querySelector('.stpb.big')||s.Rdyn.querySelector('.stpgo .stpb')).click();}
          s.toDefaults();return {o,h:new Set(h).size,bub:[p[0]!==p[1],p[1]!==p[2],p[2]!==p[3],p[3]===p[4],p[5]===p[1]],stp:s.stp};};
          const a=run(S.m1s1),b=run(S.m1s2);S.m1s2.kSeg.children[1].click();const c=run(S.m1s2);S.m1s2.toDefaults();return [a,b,c];}""")
        # step①：最初にもどり、原点だけが動く（ひもは平らなまま・点 P は 0）。step②：最初にもどり、波が始まる
        r['step12'] = J("""()=>{const s=TEST.sims().m1s1;s.toDefaults();s.setT(1.3);s.Rdyn.querySelector('.stpb.big').click();const a=[s.stp,s.playing,s.t<.05,m1Only(s)];s.step(1);const m=s.t>.2;s.Rdyn.querySelector('.stpb.big').click();const b=[s.stp,s.playing,s.t<.05,m1Only(s)];s.toDefaults();return [a,m,b,s.stp,s.tEnd()];}""")
        # step②：P の変位が最大値の 7 割で止まる。step③（右上のボタンで直接）：少し見せてから x/v 巻きもどし、原点の変位が同じ 7 割。P を動かしても、再生しても、こわれない
        J("(()=>{const s=TEST.sims().m1s1;s.toDefaults();s.Rdyn.querySelectorAll('.stpgo .stpb')[1].click();for(let i=0;i<900&&s.playing;i++)s.step(.02);})()"); r['s2'] = J("(()=>{const s=TEST.sims().m1s1;return [s.playing,+(m1s1Y(s,3,s.t)/.2).toFixed(6),s.Rdyn.querySelectorAll('.stpx.on').length];})()")
        st3 = []
        for k in ('m1s1', 'm1s2'):
            J("k=>{const s=TEST.sims()[k];s.toDefaults();s.Rdyn.querySelectorAll('.stpgo .stpb')[2].click();}", k); a3 = J("k=>{const s=TEST.sims()[k];return [s.playing,s.ref.hold,s.Rdyn.querySelectorAll('.stpx.on').length];}", k); g.wait_for_timeout(1400)
            st3.append(a3 + J("k=>{const s=TEST.sims()[k],o=[s.playing,s.inWindow];for(let i=0;i<900&&s.playing;i++)s.step(.02);o.push(+(m1s1Y(s,0,s.t)/.2).toFixed(6),+Math.abs(s.t-s.ref.ts).toFixed(6),m1Ref(s).done);s.v.x=2;s.changed('x');o.push(m1Ref(s).done,+(m1s1Y(s,0,s.t)/.2).toFixed(6),+Math.abs(s.t-s.ref.ts).toFixed(6));s.togglePlay();const t=s.t;s.step(.1);o.push(s.t>t,m1Ref(s)===null);s.toDefaults();return o;}", k))
        r['s3'] = st3
        r['phi_eq'] = J("(()=>{const s=TEST.sims().m1s2;s.kSeg.children[1].click();const o=M1PH.map(p=>{s.v.ph=p[0]*Math.PI;s.changed('ph');return s.Rdyn.querySelectorAll('.stpc .katex-display annotation')[1].textContent;});s.toDefaults();return o;})()")
        r['kind'] = J("(()=>{const s=TEST.sims().m1s2,o=[];[0,1].forEach(i=>{s.kSeg.children[i].click();o.push(s.kind,s.sl.ph.row.style.display);});s.toDefaults();return o.concat(s.kind);})()")
        r['ratio'] = J("(()=>{const e=document.getElementById('m1s1'),a=e.querySelector('.sL').offsetWidth,b=e.querySelector('.sR').offsetWidth;return +(a/(a+b)).toFixed(3);})()")
        r['one_row'] = J("new Set([...document.querySelectorAll('#m1s1 .varbox .vrow')].map(e=>Math.round(e.getBoundingClientRect().top))).size")
        r['m1s3_def'] = J("[TEST.sims().m1s3.v.xc,TEST.sims().m1s3.tEnd()]")
        J("TEST.sims().m1s2.toDefaults(); location.hash='#1-3'"); g.wait_for_timeout(400); r['hash3'] = J("Math.abs(document.getElementById('m1s2').getBoundingClientRect().top-document.getElementById('tabs').getBoundingClientRect().bottom)<14")
        # ①-4：同位相・逆位相の点のスイッチ、視点。どの向きでも図が枠の中で、消えない
        J("location.hash='#1-4'"); g.wait_for_timeout(400); q = J("(()=>{const c=TEST.sims().m1s3.cv.getBoundingClientRect();return {x:c.left+c.width/2,y:c.top+c.height/2};})()")
        g.mouse.move(q['x'], q['y']); g.mouse.down(); g.mouse.move(q['x'] + 100, q['y'] - 60, steps=10); g.mouse.up(); r['cam'] = J("[+TEST.sims().m1s3.cam.az.toFixed(2), +TEST.sims().m1s3.cam.el.toFixed(2)]")
        r['ph3'] = J("""()=>{const s=TEST.sims().m1s3,u=()=>s.cv.toDataURL(),a=u(),o=[];s.phBtns.forEach(b=>{b.click();o.push(u()!==a,m1s3Pts(s).x.length>0);b.click();o.push(u()===a);});return o;}""")
        r['cam_all'] = J("""()=>{const bad=[];const ks=[['m1s0',s=>s.pcv[2]],['m1s3',s=>s.cv]];ks.forEach(([k,f])=>{const s=TEST.sims()[k];s.setT(.4);for(let az=-180;az<180;az+=15)for(let el=0;el<=88;el+=11){s.cam.az=az;s.cam.el=el;s.draw();
          const c=f(s),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,W=c.width,H=c.height;let ink=0,edge=0;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const i=(y*W+x)*4;if(d[i]<150||d[i+2]<150){ink++;if(x<2||y<2||x>W-4||y>H-4)edge++;}}if(ink<(el===0?40:100)||edge>0)bad.push([k,az,el,ink,edge]);}s.toDefaults();});return bad;}""")
        # ①-5：予想する前は再生できない・図が見えない・理由が出る。3 つ選ぶと再生でき、答えが出る。式を変えるとまた隠す
        J("location.hash='#1-5'"); g.wait_for_timeout(400); S = 'TEST.sims().m1s4'
        e4 = {'before': J(f"[{S}.bPlay.disabled,{S}.g2.classList.contains('hid'),getComputedStyle({S}.wg.cv).visibility,document.querySelector('#m1s4 .hidnote')!==null]")}
        J(f"{S}.bPlay.dispatchEvent(new PointerEvent('pointerdown',{{bubbles:true}}))"); e4['why'] = J("document.querySelector('#m1s4 .toast')?.textContent")
        J("document.querySelectorAll('#m1s4 .predbox .seg').forEach((s,i)=>document.querySelectorAll('#m1s4 .predbox .seg')[i].children[i===0?0:1].click())")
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
        J("location.hash='#3-1'"); g.wait_for_timeout(400); J("(()=>{const s=TEST.sims().m3s3;s.wSeg.children[3].click();s.v.i=0;s.changed('i');s.cv.scrollIntoView({block:'center'});})()"); g.wait_for_timeout(200)
        q = J("(()=>{const s=TEST.sims().m3s3,c=s.cv.getBoundingClientRect(),G=m3Geo(s.W,s);return {x:c.left+m3X(G)(0),y:c.top+m3Y(G)(1),d:G.S};})()")
        g.mouse.move(q['x'], q['y']); g.mouse.down(); g.mouse.move(q['x'] + 2 * q['d'], q['y'], steps=8); g.mouse.up(); e['ray'] = J("+TEST.sims().m3s3.x0.toFixed(1)"); J("TEST.sims().m3s3.toDefaults()")
        e['sw'] = J("""()=>{const S=TEST.sims(),o={};['m2s2','m3s1','m3s2','m3s3','m4s3','m5s1','m5s2'].forEach(k=>{activateMode('mode'+k[1]);const s=S[k];s.toDefaults();if(k==='m3s3'||k==='m3s2')s.wSeg.children[3].click();s.setT(k==='m2s2'?.013:.63);const L=s.L,u=()=>s.cv.toDataURL(),a=u();let n=0,bad=0;L.querySelectorAll('.seg button:not(.on),.chkb').forEach(b=>{if(b.closest('.dimview')||b.closest('.sndrow')||b.classList.contains('fullb'))return;const c=b.classList.contains('chkb'),p=c?b:b.parentNode.querySelector('.on');b.click();n++;if(u()===a)bad++;p.click();if(u()!==a)bad++;});o[k]=[n,bad];s.toDefaults();});return o;}""")
        e['law'] = J("(()=>{activateMode('mode3');const s=TEST.sims().m3s3,o=[],tx=()=>s.L.closest('article').querySelector('.sR').textContent;s.v.i=45;s.changed('i');s.renderRight();o.push(tx().includes('30'));s.kSeg.children[1].click();s.v.i=60;s.changed('i');s.renderRight();o.push(tx().includes('屈折波は出ない'));s.toDefaults();return o;})()")
        # ④-2：step が 1 段ずつ進む・step② は最後まで動いて止まる・高さは同じ。④-1：1 コマ進める
        e['step4'] = J("""()=>{activateMode('mode4');const s=TEST.sims().m4s2,E=s.L.closest('article'),o=[];s.toDefaults();[0,1].forEach(k=>{s.kSeg.children[k].click();const h=new Set(),p=new Set();for(let i=1;i<=4;i++){s.Rdyn.querySelector('.stpb.big').click();const w=s.playing;for(let j=0;j<900&&s.playing;j++)s.step(.02);h.add(E.offsetHeight);p.add(s.cv.toDataURL());o.push([s.stp,w,s.Rdyn.querySelectorAll('.stpx.on').length,s.bPlay.textContent]);}o.push(h.size,p.size);});s.toDefaults();return o.concat(s.kind,s.v.i,s.stp);}""")
        e['koma'] = J("(()=>{const s=TEST.sims().m4s1,o=[];s.toDefaults();for(let i=0;i<9;i++){s.bKoma.click();o.push(+s.t.toFixed(3));}s.toDefaults();return o;})()"); r['m34'] = e
        # ②-2 の全画面、①-4 のカモのドラッグ、③ はスタート前は静かな水面、⑤ の音
        J("(()=>{activateMode('mode2');const s=TEST.sims().m2s2;s.bFull.scrollIntoView({block:'center'});s.bFull.id='fullTest';})()"); g.wait_for_timeout(200); g.click('#fullTest'); g.wait_for_timeout(500)
        e = {'full': J("(()=>{const s=TEST.sims().m2s2,r=s.L.getBoundingClientRect();return [!!document.querySelector('.fullon'),Math.abs(r.width-innerWidth)<20,s.L.scrollHeight<=innerHeight+4,s.W>1000];})()")}
        g.keyboard.press('Escape'); J("document.fullscreenElement&&document.exitFullscreen()"); g.wait_for_timeout(400); e['full'].append(J("!document.querySelector('.fullon')"))
        J("location.hash='#1-4'"); g.wait_for_timeout(400); q = J("(()=>{const s=TEST.sims().m1s3,c=s.cv.getBoundingClientRect();return [c.left+s._dk.x,c.top+s._dk.y,s.cam.az,s.dk];})()"); g.mouse.move(q[0], q[1]); g.mouse.down(); g.mouse.move(q[0] - 80, q[1] + 10, steps=6); g.mouse.up()
        e['duck'] = J("a=>{const s=TEST.sims().m1s3,o=[s.dk!==a[3],s.cam.az===a[2]];s.toDefaults();return o.concat(s.dk===a[3]);}", q)
        e['run'] = J("()=>{activateMode('mode3');const o=[];['m3s1','m3s2','m3s3'].forEach(k=>{const s=TEST.sims()[k];s.toDefaults();const n=()=>{const d=s.cv.getContext('2d').getImageData(0,Math.round(s.cv.height*.4),s.cv.width,1).data,h=new Set();for(let i=0;i<d.length;i+=4)h.add(d[i]+','+d[i+1]);return h.size;},a=n();s.setT(1.2);o.push([a,n()]);s.toDefaults();});return o;}")
        e['snd'] = J("()=>{activateMode('mode5');const s=TEST.sims().m5s1,o=[];s.sB.forEach(b=>{b.click();const w=AUDIO._state();o.push(+m51Hz(s).toFixed(1),!!w&&w.owner==='m5s1'&&w.n===1);b.click();o.push(AUDIO._state()===null);});s.toDefaults();return o;}"); r['v5'] = e
        # 準備中の章・タブ
        tb = []
        for i in range(5):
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
            for f in range(2):      # ①-5：式の 2 つの形・いちばん長い数で、はみ出しなし。答えを出した状態でも
                g.evaluate("f=>{const s=TEST.sims().m1s4;activateMode('mode1');document.querySelectorAll('#m1s4 .eqform .seg button')[f].click();s.q.T=2;s.q.lam=f?3.2:1.6;m1s4New(s);s.pred={dir:1,T:2,lam:1.6};s.togglePlay();s.togglePlay();}", f)
                o += [g.evaluate('document.documentElement.scrollWidth<=innerWidth'), g.evaluate(OVER)]
            o.append(g.evaluate("(()=>{const t=[...document.querySelectorAll('#tabs .tab')];return t.every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1;})})()"))
            o.append(g.evaluate("[...document.querySelectorAll('.mode')].map(m=>{activateMode(m.id);return document.documentElement.scrollWidth<=innerWidth;}).every(x=>x)"))
            for d in range(2):      # ②-2：2 つの次元・逆位相・線を全部出した状態
                g.evaluate("d=>{activateMode('mode2');const s=TEST.sims().m2s2;s.ls=s.lw=true;s.opp=d>0;s.dSeg.children[d].click();s.v.d=6;s.sync2();s.renderRight();TEST.sims().m1s2;}", d); g.wait_for_timeout(60)
                o2 = [g.evaluate('document.documentElement.scrollWidth<=innerWidth'), g.evaluate(OVER)]; o += [o2[0] and not o2[1]] if not o2[1] else [o2]
            bad = g.evaluate("over=>{const S=TEST.sims(),o=[],f=new Function('return ('+over+')()'),ck=n=>{if(document.documentElement.scrollWidth>innerWidth)o.push(n+' page');f().forEach(x=>o.push(n+' '+x));};activateMode('mode3');S.m3s1.kSeg.children[1].click();S.m3s2.kSeg.children[1].click();ck('a');S.m3s1.kSeg.children[0].click();S.m3s1.dSeg.children[1].click();S.m3s3.kSeg.children[1].click();S.m3s3.v.i=60;S.m3s3.changed('i');S.m3s3.renderRight();ck('b');S.m3s1.bPr.click();S.m3s2.wSeg.children[3].click();ck('b2');activateMode('mode5');S.m5s1.v.k=1.5;S.m5s1.changed('k');S.m5s1.renderRight();S.m5s2.v.vS=8;S.m5s2.changed('vS');S.m5s2.renderRight();ck('e');activateMode('mode4');m42To(S.m4s2,4);ck('c');S.m4s2.kSeg.children[1].click();m42To(S.m4s2,4);S.m4s3.kSeg.children[1].click();ck('d');return o;}", OVER)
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
    ok = same and a['check']['all_ok'] and not a['errors'] and not a['external'] and all(a['footer']) and not a['cam_all'] and a['flat'][0] and a['flat'][2] and all(a['top']) and all(x['h'] == 1 and all(x['bub']) and x['stp'] == 0 for x in a['steps']) and a['desc0'] and all(a['ph0']) and all(a['ph3']) and not a['m2']['cam'] and a['m2']['P0'][0] and abs(a['ratio'] - 0.5) < 0.002 and a['m2']['solid'] and a['s2'][:2] == [False, 0.7] and all(x[5] == 0.7 and x[9] == 0.7 and x[7] and x[8] and x[11] and x[12] for x in a['s3']) and a['one_row'] == 1 and a['m34']['ray'] == 2 and all(x[1] == 0 for x in a['m34']['sw'].values()) and all(a['m34']['law']) and all(a['v5']['full']) and all(a['v5']['duck']) and all(y > x for x, y in a['v5']['run']) and a['v5']['snd'] == [571.4, True, True, 400, True, True, 307.7, True, True] and all(x[0] == 1 and x[1] == '▶ 最初から' and x[2] == 0 and x[3] and x[4] for x in a['play'].values()) and all(x[0] and not x[1] and all(x[2:6:2]) and not any(x[3:6:2]) and all(v is True for v in x[6:]) for x in a['widths'].values())
    print('2 回一致:', same, ' 判定:', 'OK' if ok else 'NG'); sys.exit(0 if ok else 1)
