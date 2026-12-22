# 静止画（ヒーローと ② 章のはじめ）を 3D 版から撮る：python3 test/poster.py → src/poster_mode1.b64.txt・poster_mode2.b64.txt
import sys;sys.path.insert(0,'/home/claude/pd/test')
from lib import *
JS="""([m,H,f,c,fo,w])=>{const s=m===1?S11:S21;s.root.scrollIntoView();s.ensure();s.S.resize(1280,H,1.5);const q=s.o.engine.sample(s.D,s.D.tEnd*f);if(m===1)s.S.pose(q);else s.S.pose2(q);s.S.view(c,fo,w);s.S.render();
 const k=document.createElement('canvas');k.width=1280;k.height=H;k.getContext('2d').drawImage(s.gl,0,0,1280,H);return k.toDataURL('image/jpeg',.82)}"""
with sync_playwright() as p:
    b=launch(p);c=b.new_context(viewport={'width':1280,'height':900});g=c.new_page();g.add_init_script("window.__KEEP=true")
    for m,h,a in [(1,'#1-1',[1,560,.243,{'az':-24,'el':15},{'x':8.1,'y':1.15,'z':.6},.86]),(2,'#2-1',[2,480,.03,{'az':-20,'el':13,'padL':20,'padR':20,'zoom':1.0,'py':-10},{'x':5.5,'y':1.0,'z':.6},0])]:
        g.goto(PAGE+h);g.reload();g.wait_for_timeout(1200);open(f'src/poster_mode{m}.b64.txt','w').write(g.evaluate(JS,a).split(',')[1])
    b.close()
