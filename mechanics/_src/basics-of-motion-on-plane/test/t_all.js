const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const errs=[];
async function run(url){const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.waitForTimeout(1200);
 const chk=await p.evaluate(()=>JSON.stringify(TEST.check()));
 const ids=await p.evaluate(()=>TEST.sims());const res=[];
 for(const id of ids){const r=await p.evaluate(async id=>{TEST.goto(id);const s=st.sims[id],d=DEFS[id];if(d.dragStart){return id+':drag';}
   document.querySelector('.simsec[data-sim="'+id+'"] #bPlay').click(); s.slow=false;
   const T=d.tEnd(V(s)); const t0=performance.now(); while(s.playing && performance.now()-t0<T*1000+3000){await new Promise(r=>setTimeout(r,100));}
   return id+':'+(s.playing?'STILL':'end')+':'+document.querySelector('.simsec[data-sim="'+id+'"] #bPlay').textContent;},id);res.push(r);}
 await p.close();return {chk,res};}
const n=await run('file:///home/claude/bp/dist/basics-of-motion-on-plane.html');
const o=await (async()=>{const p=await b.newPage();await p.goto('file:///home/claude/work/cur.html');await p.waitForTimeout(1000);const c=await p.evaluate(()=>JSON.stringify(TEST.check()));await p.close();return c;})();
console.log('check same:',n.chk===o);console.log(n.res.join('\n'));console.log('errs',errs);
await b.close();})();
