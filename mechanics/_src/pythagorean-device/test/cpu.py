import sys,time,subprocess;sys.path.insert(0,'/home/claude/pd/test')
from lib import *
def cpu():
    t=0
    for l in subprocess.run("cat /proc/[0-9]*/stat 2>/dev/null",shell=True,capture_output=True,text=True).stdout.split('\n'):
        if '(chrome)' in l: f=l.rsplit(')',1)[1].split();t+=int(f[11])+int(f[12])
    return t/100
with sync_playwright() as p:
    for h,id in [('#1-1','s11'),('#2-1','s21')]:
        b=launch(p);e=[];x=[];g=page(b,1280,800,e,x,h);g.wait_for_timeout(10500)
        a=cpu();time.sleep(6);print(h,'何もしない',round((cpu()-a)/6*100,1),'%')
        g.locator(f'#{id} .play').click();t=time.time();g.wait_for_function(f"DEFS.{id}.sim.state==='done'",timeout=150000);print(h,'実時間の再生',round(time.time()-t,1),'s',g.evaluate(f"(()=>{{const s=DEFS.{id}.sim;return [s.bPlay.textContent,+(s.b-s.a).toFixed(2),s.lowQ||false]}})()"),e,x);b.close()
