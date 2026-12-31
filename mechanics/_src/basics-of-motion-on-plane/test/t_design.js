const {chromium}=require('playwright');
const URL='file:///home/claude/bp/dist/basics-of-motion-on-plane.html';
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const errs=[];
async function page(w,h,hash){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(hash+' '+e.message));
 p.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text())});await p.goto(URL+(hash||''));await p.waitForTimeout(900);return p;}
// hero frames
let p=await page(1440,900,'');
for(const t of [1.6,4.2,5.2,6.4]){await p.evaluate(t=>__hero.frame(t),t);const el=await p.$('#heroCv');await el.screenshot({path:`hero_${t}.png`});}
// tab click
await p.evaluate(()=>window.scrollTo(0,3000));
await p.click('#tabs .tab[data-mode="3"]');await p.waitForTimeout(300);
console.log('tab3', await p.evaluate(()=>({y:scrollY,ct:contentTop(),hash:location.hash,mode:st.mode,mh:document.querySelector('#modehost h2').textContent})));
// seclink click
await p.click('#modehost .seclinks a[data-toc="m2-2b"]');await p.waitForTimeout(400);
console.log('seclink', await p.evaluate(()=>{const r=document.querySelector('.simsec[data-sim="m2-2b"]').getBoundingClientRect();return {top:Math.round(r.top),nav:Math.round(document.getElementById('tabs').getBoundingClientRect().bottom),hash:location.hash,on:document.querySelector('#modehost .seclinks a.on').textContent}}));
// start
await p.evaluate(()=>{TEST.focus('m2-2b');});
const bp=await p.$('.simsec[data-sim="m2-2b"] #bPlay'); await bp.click(); await p.waitForTimeout(300);
console.log('start', await p.evaluate(()=>{const r=document.querySelector('.simsec[data-sim="m2-2b"] .ctrl').getBoundingClientRect();return {row:Math.round(r.top),nav:Math.round(document.getElementById('tabs').getBoundingClientRect().bottom)}}));
await p.waitForTimeout(4000);
console.log('label end', await p.evaluate(()=>document.querySelector('.simsec[data-sim="m2-2b"] #bPlay').textContent));
// wheel
const g=await p.evaluate(()=>{TEST.focus('m2-2b');return TEST.gview('vy')});
await p.evaluate(()=>{const c=document.querySelector('.simsec[data-sim="m2-2b"] canvas[id^="gc_"]');c.dispatchEvent(new WheelEvent('wheel',{deltaY:200,bubbles:true,cancelable:true}));});
console.log('wheel gview', JSON.stringify(await p.evaluate(()=>st.sims['m2-2b'].gview)));
// secpin
await p.evaluate(()=>{const r=document.querySelector('.simsec[data-sim="m2-2b"]').getBoundingClientRect();scrollBy(0,r.top-60+200)});await p.waitForTimeout(300);
console.log('secpin', await p.evaluate(()=>{const e=document.querySelector('.secpin');return {on:e.classList.contains('on'),txt:e.textContent,l:e.style.left}}));
await p.screenshot({path:'pin_1440.png'});
// toast on game
await p.evaluate(()=>TEST.goto('m1-8'));await p.waitForTimeout(400);
const dis=await p.evaluate(()=>{const b=document.querySelector('.simsec[data-sim="m1-8"] #bPlay');return b.disabled});
const bb=await p.evaluate(()=>{const r=document.querySelector('.simsec[data-sim="m1-8"] #bPlay').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
await p.mouse.move(bb[0],bb[1]);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(200);
console.log('toast',dis, await p.evaluate(()=>{const t=document.querySelector('.simsec[data-sim="m1-8"] .toast');return t&&t.classList.contains('show')&&t.textContent}));
// CPU idle
const cdp=await p.context().newCDPSession(p); await cdp.send('Performance.enable');
async function cpu(){const m1=(await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value;await p.waitForTimeout(3000);const m2=(await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value;return ((m2-m1)/3*100).toFixed(1)+'%';}
console.log('cpu content', await cpu());
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(500);
console.log('cpu hero', await cpu());
await p.close();
// hashes
for(const h of ['#3-2','#m2-2','#5','#3','#5-2','#2-1!q']){const q=await page(1440,900,h);await q.waitForTimeout(400);
 console.log(h, JSON.stringify(await q.evaluate(()=>({mode:st.mode,view:st.view,y:Math.round(scrollY),ct:contentTop(),notice:!document.getElementById('qnotice').hidden,q:st.qmode}))));
 if(h==='#2-1!q'){await q.screenshot({path:'qnotice.png'});await q.mouse.click(700,600);await q.waitForTimeout(400);console.log(' after',await q.evaluate(()=>{const r=document.querySelector('.simsec[data-sim="m1-9"]').getBoundingClientRect();return Math.round(r.top)}));}
 await q.close();}
// horizontal scroll
for(const [w,h] of [[320,640],[360,740],[390,844],[414,896],[768,1024],[1024,768],[1280,800],[1440,900],[844,390]]){const q=await page(w,h,'');
 const r=await q.evaluate(async()=>{const out=[];for(const n of [1,2,3,4,5]){gotoMode(n);await new Promise(r=>setTimeout(r,250));out.push(document.documentElement.scrollWidth-innerWidth);}return out;});
 console.log('hscroll',w,r.join(','));
 if(w===1024||w===768) await q.screenshot({path:`w${w}.png`});
 await q.close();}
console.log('errs',errs);
await b.close();})();
