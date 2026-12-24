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
 if(e===1&&mu===0){ if(H<R||H>=2.5*R3){chk(D.exact,'戻るはず '+D.phiEnd+id+say(D));wH=Math.max(wH,Math.abs(D.phiEnd-phi))} else chk(D.left,'離れるはず'+id);}
 if(H>=2.5*R3&&e===1)chk(D.reach4,'ばねまで'+id);
 if(e<1)chk(!D.exact,'e<1 で戻った'+id);
 if(k===200&&(mu===0||(mu===.5&&phi>=80))&&[20,50,70,80].includes(phi)&&e!==.5)console.log(id,'終',D.why,'φ′',D.phiEnd.toFixed(3),'T',D.tEnd.toFixed(2),(Date.now()-t0)+'ms',say(D));}
console.log('検査',n,'NG',bad,{エネルギー:wE,戻る角:wH});process.exit(bad?1:0)
