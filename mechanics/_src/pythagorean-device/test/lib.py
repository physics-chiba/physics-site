import os
from playwright.sync_api import sync_playwright
PAGE=os.environ.get('PAGE','file:///home/claude/pd/dist/pythagorean-device.html')
def launch(p): return p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
def page(b,w,h,err,ext,hash=''):
    c=b.new_context(viewport={'width':w,'height':h});g=c.new_page()
    g.on('pageerror',lambda e:err.append(str(e)));g.on('console',lambda m:err.append(m.text) if m.type=='error' else None)
    g.on('request',lambda r:ext.append(r.url) if r.url.startswith('http') else None)
    g.goto(PAGE+hash);g.wait_for_timeout(900);return g
AT="([id,f])=>{const s=DEFS[id].sim;s.ensure();s.stop();s.lead=1;s.t=s.a+(s.b-s.a)*f;s.state=f>=1?'done':f>0?'pause':'idle';s.label();s.draw();}"
