const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto('file:///home/claude/bp/dist/basics-of-motion-on-plane.html');await p.waitForTimeout(1500);
const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');
const g=async()=>(await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value;
async function m(){const a=await g();await p.waitForTimeout(3000);return ((await g()-a)/3*100).toFixed(1);}
for(const id of ['m1-8','m2-2b']){await p.evaluate(id=>TEST.goto(id),id);await p.waitForTimeout(3000);
 const r=[await m(),await m(),await m()];
 const gl=await p.evaluate(()=>[...document.querySelectorAll('#bPlay.sg-glow')].map(b=>{const r=b.getBoundingClientRect();return b.closest('.simsec').dataset.sim+'@'+Math.round(r.top)}).join());
 await p.evaluate(()=>document.querySelectorAll('#bPlay').forEach(b=>{b.__sgDone=1;b.classList.remove('sg-glow')}));await p.waitForTimeout(500);
 console.log(id,'glow',r.join(' '),gl,'| noglow',await m(),await m());
 await p.evaluate(()=>document.querySelectorAll('#bPlay').forEach(b=>{b.__sgDone=0}));}
await b.close();})();
