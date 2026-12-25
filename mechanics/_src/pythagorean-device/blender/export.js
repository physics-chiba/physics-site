// 3D 版と同じ計算（src/30_physics.js・32_physics2.js）から、装置の形と 1 コマごとのようすを JSON に書き出す
// node blender/export.js <1|2> <fps> <出力.json> [pov]　pov＝小球の後ろから追う動画（0.5 倍の速さ）
const P1=require('../src/30_physics.js'),P2=require('../src/32_physics2.js'),CAM=require('../src/34_camera.js'),fs=require('fs');
const mode=+process.argv[2],fps=+process.argv[3]||24,out=process.argv[4];
const R=.15,GA=.09,RT=.022,DROP=Math.sqrt((R+RT)**2-GA*GA),E=mode===1?P1:P2;
const v=mode===1?{h0:4,th:45,k:200,mu:0,bridge:false}:{phi:80,e:1,mu:0,k:200},D=E.solve(v),C=D.C,FL=mode===1?-.36:C.FL;
const tubes=[],ties=[],posts=[],boxes=[],lines=[];
const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},ad=(a,b,k)=>a.map((x,i)=>x+b[i]*k);
const fr=(T,s)=>{const q=T.at(s),t=[q.tx,q.ty,q.tz],u=[q.nx,q.ny,0],b=nm(cr(t,u));return{p:[q.x,q.y,q.z],t,u,b,q}};
function rails(T,s0,s1){for(const k of[-1,1]){const n=Math.ceil((s1-s0)/.05),pts=[];for(let i=0;i<=n;i++){const f=fr(T,s0+(s1-s0)*i/n);pts.push(ad(ad(f.p,f.u,-DROP),f.b,k*GA))}tubes.push({pts,r:RT,mat:'rail'})}
 const N=Math.round((s1-s0)/.24);for(let i=0;i<N;i++){const f=fr(T,s0+(s1-s0)*(i+.5)/N);ties.push({p:ad(f.p,f.u,-DROP-RT-.013),t:f.t,u:f.u,b:f.b})}}
function post(x,y,z,r){if(y-FL<.05||(!r&&posts.some(q=>Math.abs(q.x-x)<.4&&Math.abs(q.z-z)<.2)))return;posts.push({x,y0:FL,y1:y,z,r:r||.035})}
function postsOn(T,s0,s1,st){const n=Math.max(1,Math.round((s1-s0)/st));for(let i=0;i<=n;i++){const q=T.at(s0+(s1-s0)*i/n);if(q.ny<.3)continue;const e=DROP+RT+.026;post(q.x-q.nx*e,q.y-q.ny*e,q.z)}}
const box=(w,h,d,mat,x,y,z)=>boxes.push({s:[w,h,d],c:[x,y,z],mat});
function loops(T,Rs){let li=0;T.segs.forEach((q,i)=>{if(q.tag.indexOf('loop'))return;const Rr=(Rs||C.loops)[li++],p=T.at(T.st[i]),z=p.z-.34,top=2*Rr+DROP+RT;post(p.x,top+.05,z,.045);const m=p.z+C.shift/2;box(.06,.05,m-z+.14,'post',p.x,top+.045,(m+z)/2+.02)})}
const G={mode,pov:process.argv[5]==='pov',FL,R,C:{Lp:C.Lp,Lr:C.Lr,py:C.py,w:C.w,L0:C.L0,d:C.d},springTw:.008+.010*Math.log2(v.k/100)};
if(mode===1){const T1=D.T1,T2=D.T2;rails(T1,0,T1.len);rails(T2,0,T2.len);T1.segs.forEach((q,i)=>{const a=T1.st[i];if(q.tag==='slope')postsOn(T1,a,a+q.len,1.1);else if(q.tag==='hill')postsOn(T1,a+.05,a+q.len-.05,q.len>2?.95:1.1);else if(q.tag==='flat')postsOn(T1,a+.1,a+q.len-.1,.8);else if(q.tag==='ramp')postsOn(T1,a,a+q.len-.12,.75)});
 postsOn(T2,.12,T2.st[1],.75);postsOn(T2,T2.st[1],T2.st[4]-.1,.9);postsOn(T2,T2.st[5]+.1,T2.len,.9);loops(T2,[C.loop2]);box(.16,1.0,.8,'wall',D.xWall+R+.13,FL+.5,D.z);G.spring={x:D.xSpring,y:0,z:D.z};
 const pts=[];for(let i=0;i<=60;i++){const q=D.bridgeSeg.at(D.bridgeSeg.len*i/60);pts.push([q.x,q.y,q.z])}G.arc=pts;G.h0=4;G.x1=D.xWall;G.exit=D.hill.x1}
else{const T=D.T,U=D.U,top=C.H-R;rails(T,0,D.sJ[0]);rails(U,D.sD,U.len);postsOn(U,D.sD+.35,U.len-.05,.8);G.exit=D.lip.x;T.segs.forEach((q,i)=>{const a=T.st[i];if(['stand','flat','slope','climb'].includes(q.tag))postsOn(T,a+.06,a+q.len-.06,1)});loops(T);
 const xl=D.xP,xr=D.xp+C.Xe,xw=U.at(D.sD).x;box(D.xe-xl,top-FL,.9,'block',(xl+D.xe)/2,(top+FL)/2,D.z);box(xw-xr,top-FL,.9,'block',(xr+xw)/2,(top+FL)/2,D.z);const ga=C.ga,cg=Math.cos(ga),sg=Math.sin(ga),at=(a,b)=>[D.pS.x+a*cg+b*sg,D.pS.y-a*sg+b*cg,D.z],wc=at(C.L0+R+.13,.14),wb=at(C.L0+R+.13,0);boxes.push({s:[.16,1.0,.8],c:wc,mat:'wall',rot:ga});for(const k of[-.3,.3])post(wb[0],wb[1]-.2,D.z+k,.05);
 G.spring={x:D.pS.x,y:D.pS.y,z:D.z,ga};G.rod={x:D.xp,y:C.py,z:D.z};box(.06,C.py-FL,.3,'post',D.xp,(C.py+FL)/2,D.z);G.pv=[D.xb,D.yp,0];for(const z of[-.55,.55])post(D.xb,D.yp+.05,z,.05);box(.09,.09,1.2,'post',D.xb,D.yp+.05,0);
 const th=-v.phi*Math.PI/180;G.ghost=[D.xb+C.Lp*Math.sin(th),D.yp-C.Lp*Math.cos(th),0];G.x1=D.xWall}
// ---- 時間割：[計算の秒数, 速さ] を並べる。はじめと終わりは止めて見せる（棒の場面もスローにしない：千葉さん 2026-12-23） ----
const pov=process.argv[5]==='pov',holdA=pov?1.2:3.4,holdB=pov?1.6:2.6,seg=[[D.tEnd,.5]];
const simAt=[];{const n0=Math.round(holdA*fps);for(let i=0;i<n0;i++)simAt.push(0);const tot=seg.reduce((a,s)=>a+s[0]/s[1],0),N=Math.round(tot*fps);for(let i=1;i<=N;i++){let u=tot*i/N,t=0;for(const s of seg){const d=s[0]/s[1];if(u<=d+1e-9){t+=u*s[1];break}u-=d;t+=s[0]}simAt.push(Math.min(D.tEnd,t))}for(let i=0;i<Math.round(holdB*fps);i++)simAt.push(D.tEnd)}
const pick=t=>{const q=E.sample(D,t),o={t,x:q.x,y:q.y,z:q.z,vx:q.vx,vy:q.vy,vz:q.vz,sp:q.speed,nx:q.nx,ny:q.ny,tag:q.tag,K:q.K,Kr:q.Kr||0,Ug:q.Ug,Us:q.Us,E:q.E,xs:q.xs,back:!!q.back,h:q.h===undefined?q.y:q.h};if(mode===2){o.main=q.main;o.P=[q.P.x,q.P.y];o.th=q.P.th;o.b=q.b.map(b=>[b.x,b.y,b.z]);o.psi=q.rod.psi}return o};
const shot=CAM.plan(D,E.sample,mode===2,false);   // カメラの場面（ページと同じ）
const frames=simAt.map(t=>Object.assign(pick(t),{c:shot.at(t)}));
Object.assign(G,{tubes,ties,posts,boxes,fps,frames,E0:D.E0,tEnd:D.tEnd,ev:(mode===2?D.ev:[])});fs.writeFileSync(out,JSON.stringify(G));console.log('モード',mode,'コマ',frames.length,'=',(frames.length/fps).toFixed(1),'s',(fs.statSync(out).size/1e6).toFixed(1)+'MB');
