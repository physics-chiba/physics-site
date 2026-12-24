// 物理の検算：node test/physics.js
const P=require('../src/30_physics.js');let bad=0,n=0,worst={E:0,home:0,land:0,ang:0,hp:0,xm:0,N:1e9,jump:0};
const chk=(c,m)=>{n++;if(!c){bad++;console.log('NG',m)}};
const t0=Date.now();
for(const h0 of [3.7,4,4.5,5])for(const th of [30,45,60])for(const k of [100,200,400])for(const mu of [0,.1,.3,.5,.6])for(const bridge of [false,true]){
 const v={h0,th,k,mu,bridge},D=P.solve(v),id=JSON.stringify(v),e=D.ev;
 let E=0,prev=null,jump=0;for(let i=0;i<=3000;i++){const t=D.tEnd*i/3000,q=P.sample(D,t);
  if(!(e.tPad&&t>=e.tPad)&&!(e.tMat&&t>=e.tMat))E=Math.max(E,Math.abs(q.E-q.Wf-D.E0)/D.E0);
  if(prev){const d=Math.hypot(q.x-prev.x,q.y-prev.y,q.z-prev.z);jump=Math.max(jump,d-(Math.max(q.speed,prev.speed)+.02)*D.tEnd/3000)}prev=q;}
 worst.E=Math.max(worst.E,E);worst.jump=Math.max(worst.jump,jump);
 chk(E<1e-6,'E '+E+id);chk(jump<1e-3,'とび '+jump+id);
 worst.xm=Math.max(worst.xm,Math.abs(e.xMax-Math.sqrt(2*(h0-mu*1)*9.8/k)));
 if(!bridge){worst.land=Math.max(worst.land,Math.abs(e.landY-.6));worst.ang=Math.max(worst.ang,Math.abs(e.landAngle+30));}
 if(mu===0){worst.home=Math.max(worst.home,Math.abs(e.hEnd-h0));chk(e.reached,'戻る'+id)}
 else if(bridge)worst.hp=Math.max(worst.hp,Math.abs(e.hEnd-(h0-2*mu)));
 else chk(!e.reached,'届かないはず'+id);
 // レールから離れない：N＝m(v²κ + g ny)>=0 を数値の曲率で
 for(const p of D.pieces)if(p.kind==='track')for(let i=0;i<p.t.length;i+=7){const s=p.s[i],d=1e-4;if(s<d||s>p.T.len-d)continue;
  const a=p.T.at(s-d),b=p.T.at(s+d),c=p.T.at(s);const ax=(b.tx-a.tx)/2/d,ay=(b.ty-a.ty)/2/d;const N=(p.v[i]**2*(ax*c.nx+ay*c.ny)+9.8*c.ny)/9.8;
  if(p.T.tag(s)!=='bridge'&&N<worst.N){worst.N=N;worst.Nid=id+p.T.tag(s)} if(p.T.tag(s)==='bridge'&&N<-1e-3)chk(false,'橋で浮く'+N+id)}
}
chk(worst.N>-1e-3,'レールから離れる '+worst.N+worst.Nid);
console.log(`検査 ${n} 件、NG ${bad}`,worst,(Date.now()-t0)/288+' ms/本');
const D=P.solve({h0:4,th:45,k:200,mu:0});const e=D.ev;console.log('既定',{往復:D.tEnd,飛距離:D.X,縮み:e.xMax,最下点:Math.sqrt(2*9.8*4),壁x:D.xWall,戻り:e.hEnd});
for(const mu of [.1,.3,.5,.6]){const q=P.solve({h0:4,th:45,k:200,mu});console.log(mu,'帰りの飛距離',q.ev.backRange.toFixed(2),'クッション',!!q.ev.pad,'つなぐと',P.solve({h0:4,th:45,k:200,mu,bridge:true}).ev.hEnd.toFixed(4))}
process.exit(bad?1:0);
