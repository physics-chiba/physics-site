// カメラの検査：node test/camera.js　全部の設定で、振り子・宙返りのあいだカメラが止まっているか、小球が画面からはみ出さないか
const P1=require('../src/30_physics.js'),P2=require('../src/32_physics2.js'),C=require('../src/34_camera.js');let n=0,ng=0,A=[0,0,0];
function run(E,v,two){const D=E.solve(v),p=C.plan(D,E.sample,two);let off=0,ot='',sp=0,mv=0,px=null,jt=-9;for(let t=0;t<D.tEnd-.011;t+=.005){const q=E.sample(D,t),c=p.at(t),c2=p.at(t+.005),s=Math.hypot(c2.x-c.x,c2.y-c.y)/.005;if(px!==null&&Math.abs(q.x-px)>1.5)jt=t;px=q.x;const q3=E.sample(D,Math.min(D.tEnd,t+.62));if(t-jt>1.1&&Math.abs(q3.x-q.x)<9){sp=Math.max(sp,s);if(/loop|pend/.test(q.tag))mv+=s*.005;const o=Math.abs(q.x-c.x);if(o>off){off=o;ot=q.tag+t.toFixed(2)}}}
 n++;const bad=off>4.6||mv>.02;if(bad){ng++;console.log('NG',JSON.stringify(v),'小球のずれ',off.toFixed(2),ot,'止まるはずの間に動いた',mv.toFixed(3))}A=[Math.max(A[0],off),Math.max(A[1],sp),Math.max(A[2],mv)]}
for(const h0 of[3.5,4,5])for(const th of[30,45,60])for(const mu of[0,.3,.5,.6])for(const bridge of[false,true])run(P1,{h0,th,k:200,mu,bridge},false);
for(const phi of[20,45,70,80,90])for(const e of[1,.9,.5])for(const mu of[0,.5,.6])run(P2,{phi,e,mu,k:200},true);
console.log('見る点と小球のよこのずれ 最大',A[0].toFixed(2),'m、カメラの最大の速さ',A[1].toFixed(1),'m/s、振り子・宙返り中に動いた長さ',A[2].toFixed(3),'m');console.log('検査',n,'NG',ng);
const D=P1.solve({h0:4,th:45,k:200,mu:0}),q=C.plan(D,P1.sample,false);console.log('need',q.need.toFixed(2),'vis',q.vis,JSON.stringify(q.holds));const D2=P2.solve({phi:80,e:1,mu:0,k:200}),q2=C.plan(D2,P2.sample,true);console.log('need',q2.need.toFixed(2),'vis',q2.vis,JSON.stringify(q2.holds));
