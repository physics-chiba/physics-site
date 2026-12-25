# §5 の自動テスト：python3 test/sweep.py（結果を JSON で出す。2 回走らせて同じになること）
import sys,json,time;sys.path.insert(0,'/home/claude/pd/test')
from lib import *
R={}
OV="""()=>{const bad=[];const de=document.documentElement;if(de.scrollWidth>de.clientWidth)bad.push('page '+de.scrollWidth);
 document.querySelectorAll('.pdgraph,.qeq,.pdeq,.pdval div,.msgbox,.qcard,.pdnote,.pdnext,.kai,.kaibar,.kp,.pdmap,.pdplay,.pdview,.row1b,.vrow,.ideas a,.modehead,.pdval b,.katex-display').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')bad.push(e.className+':'+e.scrollWidth+'>'+e.clientWidth)});
 document.querySelectorAll('.qcard .katex,.pdeq .katex,.pdmsg .katex').forEach(e=>{const h=e.closest('.qcard,.pdeq,.pdmsg').getBoundingClientRect(),r=e.getBoundingClientRect();if(r.right>h.right+1)bad.push('式はみ出し '+Math.round(r.right-h.right))});return bad}"""
LAB="""()=>{const out=[];for(const s of SIMS){if(!s.root||!s.root.offsetParent)continue;const v=[...s.stage.querySelectorAll('.pdlab,.pdview button,canvas.eb,.gbtn,.pdzoom,.pdmap')].filter(e=>e.offsetParent&&e.style.display!=='none').map(e=>[e.textContent||'bar',e.getBoundingClientRect()]);
 for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){const a=v[i][1],b=v[j][1];if(a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1)out.push(s.id+':'+v[i][0]+'×'+v[j][0])}}return out}"""
with sync_playwright() as p:
    b=launch(p);err=[];ext=[]
    hs={};fit={}
    for w,h in [(320,640),(360,740),(390,844),(414,896),(768,1024),(1024,768),(1280,800),(1440,900),(1366,650),(1280,560),(844,390)]:
        g=page(b,w,h,err,ext,'#1-1');g.evaluate("document.querySelectorAll('.kb').forEach(d=>d.click())");bad=g.evaluate(OV)
        for md,ids in [('mode1',['s11','s12']),('mode2',['s21'])]:
            g.evaluate("(m)=>activateMode(m)",md);g.wait_for_timeout(500)
            for id in ids:
                for gr in [False,True]:
                    g.evaluate("([id,o])=>{const s=DEFS[id].sim;s.setGraph(o);s.showF=o;s.cF.set(o)}",[id,gr])
                    for f in [0,.2,.45,.55,.7,1]:
                        g.evaluate(AT,[id,f]);bad+=[f'{id}@{f} '+x for x in g.evaluate(OV)+g.evaluate(LAB)]
                g.evaluate("(id)=>{const s=DEFS[id].sim;s.setGraph(false);s.showF=false;s.cF.set(false);s.reset()}",id)
        g.evaluate("activateMode('mode1')");g.wait_for_timeout(200)
        hs[f'{w}x{h}']=sorted(set(bad))
        g.evaluate("window.scrollTo(0,0)");g.evaluate("S11.reset();S11.setRate(1)");g.locator('#s11 .play').click();g.wait_for_timeout(300)
        fit[f'{w}x{h}']=g.evaluate("()=>{const n=document.getElementById('tabs').getBoundingClientRect().bottom,r=x=>document.querySelector('#s11 '+x).getBoundingClientRect();return {bar:Math.round(r('.pdplay').top-n),stageIn:r('.pdstage').bottom<=innerHeight+1,valIn:r('.pdval').bottom<=innerHeight+1}}")
        g.context.close()
    R['横スクロール・はみ出し・文字の重なり']=hs;R['スタート後']=fit
    g=page(b,1440,900,err,ext)
    # 視点を総なめ
    n=g.evaluate("""()=>{let bad=0,n=0;const s=S12;s.ensure();s.lead=1;const gx=s.gl.getContext('webgl2'),px=new Uint8Array(4);/* 描き終わりを待つ（ためこむと次の操作が時間切れになる） */for(const f of [0,.3,.6])for(let az=-180;az<180;az+=30)for(let el=1;el<=88;el+=14.5){s.t=s.D.tEnd*f;s.cam.az=az;s.cam.el=el;for(const fo of [true,false]){s.follow=fo;s.draw();gx.readPixels(0,0,1,1,gx.RGBA,gx.UNSIGNED_BYTE,px);n++;const q=s.now(),P=s.S.project(q.x,q.y,q.z);if(!(P.x>0&&P.x<s.w&&P.y>0&&P.y<s.h))bad++}}s.follow=true;s.setView('diag');s.reset();return [n,bad]}""")
    R['視点の総なめ（通り, 小球が枠の外）']=n
    # ドラッグ
    g.evaluate("gotoSec('s11')");g.wait_for_timeout(500);bx=g.locator('#s11 canvas.gl').bounding_box();cx,cy=bx['x']+400,bx['y']+250
    g.mouse.move(cx,cy);g.mouse.down();g.mouse.move(cx+50,cy+20,steps=5);g.mouse.up();R['ドラッグ後の視点']=g.evaluate("[+S11.cam.az.toFixed(1),+S11.cam.el.toFixed(1)]")
    # ホイールで大きさが変わらない
    y0=g.evaluate("scrollY");g.mouse.wheel(0,120);g.wait_for_timeout(200);R['ホイールはページが動くだけ']=g.evaluate("scrollY")!=y0
    # 拡大・縮小：つまみ、2 本指、タッチパッドのピンチ（Ctrl つきホイール）、右ドラッグで移動
    g.evaluate("S11.zr.value=50;S11.zr.dispatchEvent(new Event('input'))");z1=g.evaluate("S11.zoom");bx=g.locator('#s11 canvas.gl').bounding_box();cd=g.context.new_cdp_session(g)
    g.evaluate("S11.setView('diag')");T=lambda t,a,c:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':a,'y':bx['y']+250,'id':0},{'x':c,'y':bx['y']+250,'id':1}] if t!='touchEnd' else []})
    T('touchStart',500,600);T('touchMove',460,640);T('touchMove',430,670);T('touchEnd',0,0);z2=g.evaluate("+S11.zoom.toFixed(2)")
    g.mouse.move(500,bx['y']+250);g.keyboard.down('Control');g.mouse.wheel(0,40);g.keyboard.up('Control');z3=g.evaluate("+S11.zoom.toFixed(2)")
    p0=g.evaluate("S11.px");g.mouse.down(button='right');g.mouse.move(560,bx['y']+250,steps=3);g.mouse.up(button='right');R['拡大：つまみ・2 本指・タッチパッド、右ドラッグの移動']=[z1,z2,z3,round(g.evaluate("S11.px")-p0)]
    g.evaluate("S11.setGraph(true);S11.draw()");g.locator('#s11 .pdgraph').scroll_into_view_if_needed();gb=g.locator('#s11 .pdgraph canvas').bounding_box();g.mouse.move(gb['x']+150,gb['y']+120);g.mouse.down();g.mouse.move(gb['x']+110,gb['y']+120,steps=3);g.mouse.up();R['グラフのドラッグ→リセット']=[g.evaluate("S11.G2.view.x0>0")];g.locator('#s11 .grs').click();R['グラフのドラッグ→リセット'].append(g.evaluate("S11.G2.view===null"));g.evaluate("S11.setGraph(false)")
    # 小球（主役）が、縦バーやボタンに隠れず見える場面にいるか（主役が替わった直後の 1 秒は除く）
    see={}
    for w,h in [(1440,900),(1024,768),(768,1024),(390,844)]:
        q=page(b,w,h,err,ext,'#1-1')
        for md,ids in [('mode1',['s11','s12']),('mode2',['s21'])]:
            q.evaluate("(m)=>activateMode(m)",md);q.wait_for_timeout(400)
            for id in ids: see[f'{w} {id}']=q.evaluate("""(id)=>{const s=DEFS[id].sim;s.ensure();s.stop();s.lead=1;s.state='pause';let n=0,o=0,px=null,jt=-9;for(let t=0;t<=s.T;t+=.05){s.t=t;const p=s.now(),f=s.shotNow();s.cam.padR=s.bw+s.gw+14;s.cam.padL=s.w<560?6:26;s.cam.zoom=1;s.cam.px=s.cam.py=0;s.S.view(s.cam,f,1);const P=s.S.project(p.x,p.y,p.z);if(px!==null&&Math.abs(p.x-px)>1.5)jt=t;px=p.x;if(t-jt<1.1)continue;n++;if(P.x<4||P.x>s.w-s.bw-s.gw-10||P.y<4||P.y>s.h-4||[...s.root.querySelectorAll('.pdview button,.pdzoom,.pdmap')].some(b=>{const r=b.getBoundingClientRect(),g=s.gl.getBoundingClientRect();return P.x>r.left-g.left-4&&P.x<r.right-g.left+4&&P.y>r.top-g.top-4&&P.y<r.bottom-g.top+4}))o++}return [n,o]}""",id)
        q.context.close()
    R['小球が見える所にいる（調べた数, 外れ）']=see
    # 2 回くり返す・2 回目も同じ・畳んだ解説・終わりのひとこと
    q=page(b,1440,900,err,ext);R['くり返し']=q.evaluate("()=>[S11,S12].map(s=>{s.ensure();const T=s.T;s.t=T+2;const a=s.now().x;s.t=2;const c=s.now().x;return [s.loop,+(s.b/T).toFixed(3),Math.abs(a-c)<1e-9]}).concat([[...document.querySelectorAll('.kp')].map(d=>!d.hidden)])");q.context.close()
    # 「最初の高さには戻らない」のとき、最初の高さの線と文字が見える
    q=page(b,1440,900,err,ext);el={}
    for w,h in [(1440,900),(390,844)]:
        q.set_viewport_size({'width':w,'height':h})
        for id,v in [('s12',{'mu':.3,'bridge':False}),('s12',{'mu':.3,'bridge':True}),('s12',{'mu':.3,'bridge':False,'h0':5}),('s21',{'phi':50,'e':1,'mu':0}),('s21',{'phi':80,'e':.9,'mu':0}),('s21',{'phi':80,'e':1,'mu':.5})]:
            q.evaluate("(id)=>activateMode(id==='s21'?'mode2':'mode1')",id);q.wait_for_timeout(300)
            q.evaluate("([id,v])=>{const s=DEFS[id].sim;s.setView('diag');Object.assign(s.v,v);s.changed();s.rebuild();s.ensure();s.lead=1;s.t=s.b;s.state='done';s.label();s.draw()}",[id,v]);q.wait_for_timeout(2200)
            el[f'{w} {id} {v}']=q.evaluate("(id)=>{const s=DEFS[id].sim,n=s.now(),H=s.topH(),m=s.vr||[0,0];let c=0;for(let i=0;i<=20;i++){const P=s.S.project(m[0]+(m[1]-m[0])*i/20,H,0);if(P.x>0&&P.x<s.w-s.bw-s.gw&&P.y>4&&P.y<s.h)c++}const B=s.S.project(n.x,n.y,n.z);return [s.lab.bub.textContent,s.lab.h0.style.display!=='none',c>=12,B.x>0&&B.x<s.w-s.bw-s.gw&&B.y>0&&B.y<s.h,+s.endUp.toFixed(2)]}",id)
            if w==1440: q.locator('#'+id+' .pdstage').screenshot(path='/tmp/end%d.png'%len(el))
    R['戻らないとき（文, 高さの文字, 線, 小球が見える）']=el;q.context.close()
    # 宙返りと振り子の全体が画面に入っているか（止めている間）
    whole={}
    for w,h in [(1440,900),(1024,768),(768,1024),(390,844)]:
        q=page(b,w,h,err,ext,'#1-1')
        for md,ids in [('mode1',['s11']),('mode2',['s21'])]:
            q.evaluate("(m)=>activateMode(m)",md);q.wait_for_timeout(400)
            for id in ids: whole[f'{w} {id}']=q.evaluate("""(id)=>{const s=DEFS[id].sim;s.ensure();s.stop();s.lead=1;s.state='pause';const r=[];s.shotNow();for(const H of s.shot.holds){s.t=(H.a+H.b)/2;s.draw();let o=0,n=0;const chk=(x,y,z)=>{const P=s.S.project(x,y,z);n++;if(P.x<0||P.x>s.w-s.bw-s.gw-10||P.y<0||P.y>s.h)o++};
              if(H.k===1){const T=id==='s21'?s.G.T:s.G.T1;T.segs.forEach((g,i)=>{if((g.tag.indexOf('loop')===0||g.tag==='hill'))for(let k=0;k<=24;k++){const p=T.at(T.st[i]+g.len*k/24);chk(p.x,p.y,p.z)}})}else{const C=s.G.C;for(let k=0;k<=10;k++){const a=-s.v.phi*Math.PI/180*k/10;chk(s.G.xb+C.Lp*Math.sin(a),s.G.yp-C.Lp*Math.cos(a),0)}}r.push([H.k===1?'宙返り':'振り子',n,o])}return r}""",id)
        q.context.close()
    R['止めている間、宙返り・振り子の全体が入る（点の数, 外れ）']=whole
    # 基準線は横からのときだけ・コースの図で動かす・つなぐスイッチが光る・勉強する表
    q=page(b,1440,900,err,ext);R['基準線（ななめ・横・上・少し斜め・OFF）']=q.evaluate("()=>{const s=S11,r=[];for(const v of ['diag','side','top']){s.setView(v);r.push([s.guideOn(),s.lab.zero.style.display!=='none'])}s.setView('side');s.cam.az=8;s.cam.el=6;r.push(s.guideOn());s.showG=false;r.push(s.guideOn());s.showG=true;s.setView('diag');return r}")
    q.locator('#s11 .play').click();q.wait_for_timeout(1600);bx=q.locator('#s11 .pdmap canvas').bounding_box();q.mouse.move(bx['x']+60,bx['y']+20);q.mouse.down();q.mouse.move(bx['x']+200,bx['y']+20,steps=5);q.mouse.up();x1=q.evaluate("[S11.follow,+S11.free.x.toFixed(1),S11.state]");q.locator('#s11 [data-m="-1"]').click();q.wait_for_timeout(700);x2=q.evaluate("+S11.free.x.toFixed(1)");q.locator('#s11 [data-chk="follow"]').click();R['コースの図：ドラッグ→左ボタン→追うに戻す']=[x1,x2,q.evaluate("[S11.follow,S11.free]")]
    R['つなぐスイッチの光（終わる前・後・ON の後）']=q.evaluate("()=>{const s=S12,b=s.root.querySelector('[data-chk=bridge]'),r=[],k=()=>r.push(b.classList.contains('pushme'));s.ensure();s.t=1;s.state='pause';s.draw();k();s.t=s.b;s.state='done';s.draw();k();b.click();s.draw();k();return r}")
    q.evaluate("activateMode('mode2')");R['勉強する表のリンク']=q.evaluate("[...document.querySelectorAll('.study')].map(t=>t.querySelectorAll('a').length)");LK=q.evaluate("[...new Set([...document.querySelectorAll('.study a')].map(a=>a.getAttribute('href')))]");q.context.close()
    ix=open('/mnt/user-data/uploads/GitHub/physics-site/index.html').read() if __import__('os').path.exists('/mnt/user-data/uploads/GitHub/physics-site/index.html') else None
    if ix:
        bad=[]
        for l in LK:
            f,_,a=l.partition('#');i=ix.find('u:BASE+"mechanics/'+f+'"',ix.find('const SITE = ['));j=ix.find('u:BASE+',i+10)
            if i<0 or (a and 'h:"#'+a+'"' not in ix[i:j]): bad.append(l)
        R['index.html にないリンク']=bad
    # スタートの光
    g=page(b,1440,900,err,ext);g.wait_for_timeout(700);a=g.evaluate("document.querySelector('#bPlay').classList.contains('sg-glow')");g.locator('#bPlay').click();g.wait_for_timeout(300);c=g.evaluate("[document.querySelector('#bPlay').classList.contains('sg-glow'),document.querySelector('#bPlay').textContent]");R['スタートの光→押した後']=[a]+c
    # 途中で値を変える → はじめに戻る／最後まで再生（時間を飛ばす）
    g.evaluate("S11.W.h0.set(5);S11.v.h0=5;S11.changed()");g.wait_for_timeout(200);R['値を変えた後']=g.evaluate("[S11.state,S11.bPlay.textContent,+S11.G.E0.toFixed(1)]")
    ends={}
    for mu in [0,.1,.3,.5]:
        for br in [False,True]:
            ends[f'μ={mu} つなぐ={br}']=g.evaluate("""([mu,br])=>{const s=S12;s.v.mu=mu;s.v.bridge=br;s.changed();s.rebuild();s.ensure();s.t=s.D.tEnd;s.state='done';s.label();s.draw();return s.bPlay.textContent+'｜'+s.ph.textContent+'｜'+s.cell.h.textContent+'｜'+s.cell.E.textContent+'｜'+s.cell.L.textContent+'｜'+(s.lab.bub.style.display===''?'【'+s.lab.bub.textContent+'】':'')+s.msg.textContent.slice(0,30)+'｜'+s.next.textContent}""",[mu,br])
    g.evaluate("activateMode('mode2')");g.wait_for_timeout(500)
    for v in [[20,1,0],[40,1,0],[70,1,0],[80,1,0],[80,1,.5],[80,.9,0],[80,.5,0],[90,1,.3]]:
        ends['②-1 φ=%s e=%s μ=%s'%tuple(v)]=g.evaluate("""([p,e,m])=>{const s=S21;Object.assign(s.v,{phi:p,e:e,mu:m});s.changed();s.rebuild();s.ensure();s.t=s.b;s.state='done';s.label();s.draw();return s.ph.textContent+'｜'+s.cell.E.textContent+'｜'+s.cell.L.textContent+'｜'+(s.lab.bub.style.display===''?'【'+s.lab.bub.textContent+'】':'')+s.msg.textContent+'｜'+s.next.textContent}""",v)
    rods={}
    for v in [[80,1],[80,.9],[80,.7],[20,1]]:
        g.evaluate("([p,e])=>{const s=S21;Object.assign(s.v,{phi:p,e:e,mu:0});s.changed();s.rebuild()}",v);g.locator('#s21 [data-slow=rod]').click();g.wait_for_timeout(150)
        rods['φ=%s e=%s'%tuple(v)]=g.evaluate("()=>{const s=S21;if(!s.rod){const t=s.stage.querySelector('.toast');return [s.state,t.textContent]}const f=s.factor(),z=s.nt.textContent,a=s.cam.az;s.stop();s.t=s.rod.b;s.rod.end=true;s.state='pause';s.label();s.draw();const m=s.msg.textContent,b=s.bPlay.textContent;s.toggle();const r=[f,z,a,b,m,s.rod===null,s.cam.az,s.factor()];s.reset();return r}")
    R['棒の部分だけスローで見る']=rods
    g.evaluate("activateMode('mode1')");g.wait_for_timeout(300)
    R['終わりの表示']=ends
    g.locator('#s12 .resetall').click();g.wait_for_timeout(200);R['すべて戻す']=g.evaluate("JSON.stringify(S12.v)+S12.state")
    pos={}
    for hs2 in ['#1-1','#1-2','#2-1']:
        for w,h in [(1440,900),(1024,768),(390,844)]:
            q=page(b,w,h,err,ext,hs2);q.wait_for_timeout(400);pos[f'{hs2} {w}']=q.evaluate("(h)=>{const s=document.querySelector('#s'+h[1]+h[3]);return Math.round(s.querySelector('h2').getBoundingClientRect().top-document.getElementById('tabs').getBoundingClientRect().bottom)}",hs2)
            q.evaluate("window.scrollBy(0,320)");q.wait_for_timeout(300);pos[f'{hs2} {w} 番号']=q.evaluate("document.querySelector('.secpin').classList.contains('on')?document.querySelector('.secpin').textContent:'なし'");q.context.close()
    R['アドレスで開いた見出しの位置・節の番号']=pos
    R['TEST.check']=g.evaluate("TEST.check()")
    g.locator('#bPages').click();g.wait_for_timeout(400);R['ページ一覧の件数']=g.evaluate("document.querySelectorAll('#siteDrawer .dr-sec a').length");g.keyboard.press('Escape');g.wait_for_timeout(400);R['Esc で閉じる']=g.evaluate("document.getElementById('siteDrawer').hidden")
    R['ホームへのリンク']=g.evaluate("[document.querySelector('.crumb-home').href,document.querySelector('.navhome').href,document.querySelector('.ft-home').href]")
    R['ページのエラー']=err;R['外への読みこみ']=[u for u in ext];b.close()
json.dump(R,open(sys.argv[1] if len(sys.argv)>1 else '/tmp/r.json','w'),ensure_ascii=False,indent=1);print(json.dumps(R,ensure_ascii=False,indent=1))
