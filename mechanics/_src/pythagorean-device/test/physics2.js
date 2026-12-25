// モード 2 の検算：node test/physics2.js
const P=require('../src/32_physics2.js'),C=P.C;let bad=0,n=0;const chk=(c,m)=>{n++;if(!c){bad++;console.log('NG',m)}};let wE=0,wH=0;
const say=(D)=>D.ev.map(q=>q.kind+(q.a!==undefined?'('+q.a+(q.b!==undefined?','+q.b:'')+')':'')+'@'+q.t.toFixed(2)).join(' ');
console.log('棒',{M:C.M.toFixed(3),I:C.I.toFixed(3),d:C.d.toFixed(3),X:C.X.toFixed(3),すき間:(2*C.Xe).toFixed(3)});
for(const phi of [20,25,30,40,50,60,70,75,80,85,90])for(const e of [1,.9,.7,.5])for(const mu of [0,.2,.5,.6])for(const k of [100,200,400]){
 if(k!==200&&e!==1)continue;const v={phi,e,mu,k},t0=Date.now(),D=P.solve(v),id=JSON.stringify(v);let E=0,mx=0;
 for(let i=0;i<=1500;i++){const q=P.sample(D,D.tEnd*i/1500);const d=Math.abs(q.E+q.lossX-q.Wf-q.E0)/q.E0;if(d>E){E=d;mx=q.t}}
 wE=Math.max(wE,E);chk(E<5e-4,'E '+E.toExponential(2)+' t='+mx.toFixed(3)+id);
 for(let i=0;i<D.F.length;i++)if(D.F[i].y.some(x=>!isFinite(x))){chk(false,'NaN'+id);break}
 const R=C.loops[0],R3=C.loops[C.loops.length-1],H=C.h1+C.Lp*(1-Math.cos(phi*Math.PI/180));
 if(e===1&&mu===0){ if(H<R||phi===80){chk(D.exact,'戻るはず '+D.phiEnd+id+say(D));wH=Math.max(wH,Math.abs(D.phiEnd-phi))} else if(phi>80)chk(D.over&&!D.exact&&D.loss.rail>1,'高く飛んで上から落ちるはず'+id); else chk(D.left,'離れるはず'+id);}
 if(H>=2.5*R3&&e===1)chk(D.reach4,'ばねまで'+id);
 if(e<1)chk(!D.exact,'e<1 で戻った'+id);
 if(k===200&&(mu===0||(mu===.5&&phi>=80))&&[20,50,70,80].includes(phi)&&e!==.5)console.log(id,'終',D.why,'φ′',D.phiEnd.toFixed(3),'T',D.tEnd.toFixed(2),(Date.now()-t0)+'ms',say(D));}
{{const J=q=>JSON.stringify([q.aj,q.xP,q.xp,q.xWall,q.lip]);for(const phi of [20,50,70,80,85,90])for(const e of [1,.9,.8,.7,.6,.5])chk(J(P.build({phi,e,mu:0,k:200}))===J(P.build({phi:80,e:1,mu:0,k:200})),'φ や e で形が変わる '+phi+' '+e);
 for(const phi of [80,90])for(const e of [.9,.8,.7,.6,.5]){const D=P.solve({phi,e,mu:0,k:200});chk(!D.ev.some(q=>q.kind==='jump'),'e<1 で台に乗る '+phi+' '+e);if(D.short)chk(D.ev.some(q=>q.kind==='pit'),'落ちたあとが無い '+phi+' '+e)}}
 /* 高く飛んだ小球：飛んでいる間は放物運動。台・棒・斜面にめりこまない */
 for(const phi of [85,90])for(const mu of [0,.2,.5]){const D=P.solve({phi,e:1,mu,k:200});for(let t=0;t<D.tEnd;t+=.002){const q=P.sample(D,t).b[1];if(q.tag!=='over'&&q.tag!=='short')continue;const K=C.H-C.r,dx=Math.max(0,D.xP-q.x),dy=q.y-K;if(q.x<D.xe)chk(q.x>=D.xP?q.y>=C.H-1e-3:dy>0?Math.hypot(dx,dy)>C.r-2e-3:dx>C.r-2e-3,'台にめりこむ '+phi+' '+mu+' '+t.toFixed(3)+' '+q.x.toFixed(3)+' '+q.y.toFixed(3))}
  for(const j of D.ev.filter(q=>q.kind==='land'&&q.on)){const a=P.sample(D,j.t-1e-4).b[j.a],b=P.sample(D,j.t+1.5e-3).b[j.a];chk(Math.hypot(a.x-b.x,a.y-b.y)<.02,'着地で飛ぶ '+phi+' '+mu)}}
 for(const phi of [80])for(const e of [1]){const D=P.solve({phi,e,mu:0,k:200}),j=D.ev.find(q=>q.kind==='jump'),id=' '+phi+' '+e;if(!j){chk(phi*e<78,'飛ぶはず'+id);continue}
  let top=null;for(let t=j.t;t<j.t+2;t+=.0005){const q=P.sample(D,t).b[j.a];if(q.tag==='plat'){top=q;break}}chk(top&&Math.abs(top.y-C.H)<1e-6&&Math.abs(top.vy)<1e-6,'最高点で台に乗る'+id);
  /* 飛んでいる間は本当に放物運動か（鉛直方向の加速度＝−g）、下る斜面で離れないか */
  let w=0;for(let t=j.t+.03;t<j.t+.3;t+=.01){const f=d=>P.sample(D,t+d).b[j.a].vy;w=Math.max(w,Math.abs((f(.004)-f(-.004))/.008+9.8))}chk(w<.05,'放物運動 '+w+id);
  let nm=9;for(let t=0;t<D.tEnd;t+=.002){const q=P.sample(D,t).b[2];if(q.tag!=='down'&&q.tag!=='spring')continue;const h=1e-3,a=D.U.at(q.s-h),b=D.U.at(Math.min(D.U.len,q.s+h));nm=Math.min(nm,q.ny+q.speed**2*((b.tx-a.tx)*q.nx+(b.ty-a.ty)*q.ny)/(2*h)/9.8)}chk(nm>=0,'斜面で離れる '+nm+id);console.log('ジャンプ',id,'鉛直の加速度のずれ',w.toFixed(4),'下る斜面の N の最小',nm.toFixed(3),'mg');}}
console.log('検査',n,'NG',bad,{エネルギー:wE,戻る角:wH});process.exit(bad?1:0)
