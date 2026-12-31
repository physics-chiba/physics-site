const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/bp/dist/basics-of-motion-on-plane.html#3-5');await p.waitForTimeout(1200);
const sec='.simsec[data-sim="m2-4"] ';
console.log(await p.evaluate(()=>document.querySelector('.simsec[data-sim="m2-4"] .asktxt').textContent));
const n=await p.$$eval(sec+'[data-act]',e=>e.map(x=>x.textContent));console.log(n);
const res=[];
for(let i=0;i<n.length;i++){await p.click(sec+'#act_'+i);
 for(const [v0,th] of [[10,20],[25,80],[18,45]]){await p.evaluate(([v0,th])=>{TEST.focus('m2-4');const s=st.sims['m2-4'];s.v.v0=v0;s.v.th=th;renderActive();},[v0,th]);
  res.push(await p.evaluate(()=>{const s=st.sims['m2-4'];const c=document.querySelector('.simsec[data-sim="m2-4"] #gc_y');return s.view.s.toFixed(3)+'|'+(c&&c._map?c._map.xmax:'-')}));}}
console.log('scales',[...new Set(res)]);
await p.click(sec+'#act_2');
await p.click(sec+'button.tk[data-pane="ans"]');await p.waitForTimeout(200);
console.log(await p.evaluate(()=>document.querySelector('#ansbox').innerText));
// verify one answer actually wins
const w=await p.evaluate(()=>{TEST.focus('m2-4');const s=st.sims['m2-4'];s.v.v0=17;s.v.th=50;return TEST.win('m2-4')});console.log('win 17/50',w);
await p.evaluate(()=>{const s=st.sims['m2-4'];s.v.v0=15;s.v.th=30;renderActive();});
const el=await p.$('.simsec[data-sim="m2-4"]');await p.evaluate(()=>{const r=document.querySelector('.simsec[data-sim="m2-4"]').getBoundingClientRect();scrollBy(0,r.top-70)});await p.waitForTimeout(200);
await p.screenshot({path:'kago_1440.png'});
await p.click(sec+'#act_5');await p.evaluate(()=>{TEST.focus('m2-4');const s=st.sims['m2-4'];s.v.v0=20;s.v.th=80;s.t=P.m24.tEnd(V(s));renderActive();});await p.waitForTimeout(200);
await p.screenshot({path:'kago_1440b.png'});
const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>errs.push(e.message));await q.goto('file:///home/claude/bp/dist/basics-of-motion-on-plane.html#3-5');await q.waitForTimeout(1200);
await q.click(sec+'button.tk[data-pane="ans"]');await q.waitForTimeout(200);
console.log('hs390',await q.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
await (await q.$(sec+'.think')).screenshot({path:'kago_390_ans.png'});
console.log('errs',errs);await b.close();})();
