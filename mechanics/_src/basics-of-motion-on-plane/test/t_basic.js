const {chromium}=require('playwright');
const URL='file:///home/claude/bp/dist/basics-of-motion-on-plane.html';
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const p=await b.newPage({viewport:{width:1440,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text())});
await p.goto(URL+'#3-2');await p.waitForTimeout(1200);
const r=await p.evaluate(()=>({shown:TEST.shown(),nums:TEST.shown().map(id=>NUM[id]),titles:[...document.querySelectorAll('.simsec .simtitle')].map(e=>e.textContent),
 th:TEST.shown().map(id=>st.sims[id].v.th)}));
console.log(JSON.stringify(r));
// formula overflow count across all sims, all graphs open
const ids=await p.evaluate(()=>TEST.sims());
let bad=[];
for(const id of ids){
  const o=await p.evaluate((id)=>{TEST.goto(id); const s=st.sims[id], d=DEFS[id];
    (d.graphs||[]).forEach(g=>s.open[g.key]=true); buildPanel(); s.t=d.tEnd(V(s))*0.6; renderActive(); return 1;},id);
  await p.waitForTimeout(150);
  const r2=await p.evaluate((id)=>{ const sec=document.querySelector('.simsec[data-sim="'+id+'"]'); const out=[];
    sec.querySelectorAll('.gform .fv').forEach(fv=>{const inner=fv.firstElementChild; if(!inner) return;
      const fr=fv.getBoundingClientRect(), ir=inner.getBoundingClientRect();
      if(ir.right>fr.right+1.5 || ir.width<1) out.push((fv.closest('.gform').id)+' '+Math.round(ir.right-fr.right));
      if(fv.classList.contains('fwrap')) out.push('wrap:'+fv.closest('.gform').id);});
    return out;},id);
  if(r2.length) bad.push(id+': '+r2.join(', '));
}
console.log(bad.join('\n'));
console.log('errs',errs);
await b.close();})();
