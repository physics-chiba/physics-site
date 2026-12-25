/* モード 3 の計算の検査 */
import {solve,row,push,G,plan1,plan4} from './phys.js';
let ng=0,n=0;const chk=(c,s)=>{n++;if(!c){ng++;console.log('NG',s)}};
const run=(dt)=>{const D=row(0,10,.05,1.5,150),K=[];for(let i=0;i<9;i++)K.push(push(D,i,i+1,.05));D[0].w=5;let E0=null,up=0,pr=null;const r=solve(D,K,dt,7,(t,B)=>{const E=B.reduce((a,b)=>a+.5*b.I*b.w*b.w+b.m*G*(b.h/2*Math.cos(b.q)+b.d/2*Math.sin(b.q)),0);if(E0==null)E0=E;if(pr!=null)up=Math.max(up,E-pr);pr=E},(t,B)=>B[9].tm);
 let pen=0;r.rec.forEach(q=>{for(let i=0;i<9;i++){const c=K[i].C(q[i],q[i+1]);if(c!=null)pen=Math.min(pen,c)}});return {t:D[9].tm,up:up/E0,pen}};
const a=run(.0005),b=run(.00025);console.log('最後の板が床に着く',a.t,b.t,'1 刻みのエネルギーの増え',a.up,'めりこみ',a.pen);
chk(Math.abs(a.t-b.t)<.06,'刻みで変わる');chk(a.up<1e-4,'エネルギーが増える');chk(a.pen>-.008,'めりこみ');
const P=plan1();chk(P.need[0]<1,'球 1 つで倒れる');chk(P.need[4]>1.3,'球 5 つで倒れない');chk(P.margin>.05&&P.margin<.2,'橋の余裕');chk(P.end*2<=30,'案1 が 30 秒をこえる '+P.end*2);
chk([0,1,2].every(k=>P.race.log[k].bell),'三つが丘を越える');chk(P.race.log[3].top<1.5&&Math.abs(P.race.log[3].vs)<.02,'輪が止まる');
const Q=plan4();chk(Math.abs(Q.top-Q.race.o.H)<.01,'台が届く '+Q.top);chk(Q.end*2<=30,'案4 が 30 秒をこえる '+Q.end*2);/* 台のてこ：棒に当たるまで開かない・止まったとき 40° 以上・物体の道をふさがない */
{const E=Q.ev,L=Q.LV,up=t=>Q.ch.rec[Math.min(Q.ch.rec.length-1,Math.round(t/Q.ch.dt))][10];let w=0;for(let t=0;t<E.top;t+=.002)if(up(t)<L.H-L.d-.01)w=Math.max(w,Math.abs(Q.lev(t)));chk(w<1e-9,'当たる前に開く '+w);chk(Q.lev(E.top)>.7,'開ききらない');chk(E.race===E.top,'止まった瞬間に走り出す');
 for(let k=0;k<4;k++)for(let i=0;i<200;i++){const p=Q.race.run[k][i],th=Q.lev(E.top),bx=L.px+.505*Math.cos(th)+.13*Math.sin(th),by=L.H+.505*Math.sin(th)-.13*Math.cos(th);chk(Math.hypot(p[0]-bx,p[1]-by)>.15,'仕切りに当たる '+k+' '+i)}
 const T=Q.TR;chk(T.net(2)<0&&T.net(3)>0,'三つで初めて沈む');chk(E.sink>=E.race+Q.race.log[2].end,'三つそろう前に沈む');chk(Math.abs(Q.sink(E.go5)-T.free)<1e-9,'棒の下のはしが球の中心をこえたときに放す');
 /* 球が、右どなりの棒の下を通るとき、棒は球の上にある */
 [1,.82,.64,.46,.28].forEach((q,i,A)=>{for(let t=0;t<Q.cyc.t1;t+=.005){const p=Q.cyc.at(Q.cyc.s(q,t)),h=Q.sink(E.go5+t);A.forEach((r,j)=>{if(j<i)return;const c=Q.cyc.at(4*Q.cyc.a*r),dx=c[0]+.143-p[0];if(Math.abs(dx)<.13){const top=p[1]+Math.sqrt(.0169-dx*dx);chk(c[1]-T.free+h>top-.012,'棒に当たる '+i+' '+j+' '+t.toFixed(2)+' '+(c[1]-T.free+h-top).toFixed(3))}})}});}
console.log('検査',n,'NG',ng,'板の重さ',Q.M.toFixed(1),'角',P.trig);
