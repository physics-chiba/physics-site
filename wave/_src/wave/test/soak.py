"""全章で、ボタンとスライダーをでたらめに押して再生する（約 1 分）。two・nan・ov が 0、最後が [] なら OK"""
import glob,sys,os
from concurrent.futures import ProcessPoolExecutor
from playwright.sync_api import sync_playwright
PAGE='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','out','wave.html'))
exe=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')[0]
JS="""async([mode,seed,ms])=>{let r=seed;const R=n=>{r=(r*1103515245+12345)%2147483648;return Math.floor(r/65536)%n;};activateMode('mode'+mode);const root=document.getElementById('mode'+mode),t0=performance.now();let n=0,two=0,nan=0,ov=0,lab=[];
while(performance.now()-t0<ms){const b=[...root.querySelectorAll('button')].filter(x=>x.offsetParent&&!x.disabled&&!x.closest('.fullon')&&!x.classList.contains('fullb')&&!x.closest('.seclinks'));const x=b[R(b.length)];x.click();n++;if(R(4)===0){const i=[...root.querySelectorAll('input[type=range]')].filter(e=>e.offsetParent&&!e.disabled);if(i.length){const e=i[R(i.length)];e.value=+e.min+(+e.max-+e.min)*R(101)/100;e.dispatchEvent(new Event('input',{bubbles:true}));}}
if(R(5)===0){const p=[...root.querySelectorAll('button.play')].filter(e=>e.offsetParent&&!e.disabled&&e.textContent.includes('▶'));if(p.length)p[R(p.length)].click();}
if(Object.values(TEST.sims()).filter(s=>s.playing).length>1)two++;if(document.documentElement.scrollWidth>innerWidth){ov++;lab.push(x.textContent);}if(n%10===0&&/NaN|undefined|Infinity/.test(root.innerText))nan++;await new Promise(q=>setTimeout(q,25));}
Object.values(TEST.sims()).forEach(s=>s.toDefaults());return {n,two,nan,ov,lab:lab.slice(0,5),heap:Math.round(performance.memory.usedJSHeapSize/1e6)};}"""
def one(a):
    W,m=a
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=exe,args=['--mute-audio']); g=b.new_page(viewport={'width':W,'height':900}); e=[]; g.set_default_timeout(0)
        g.on('pageerror',lambda x:e.append(str(x))); g.on('console',lambda x:e.append(x.text) if x.type=='error' else None); g.goto(PAGE); g.wait_for_timeout(700)
        r=g.evaluate(JS,[m,m*7919+W,18000]); c=g.evaluate("TEST.check().all_ok"); b.close(); return W,m,r,c,e[:5]
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        for x in ex.map(one,[(W,m) for W in (390,1024) for m in range(1,7)]): print(*x,flush=True)
