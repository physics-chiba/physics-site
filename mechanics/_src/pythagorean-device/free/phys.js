/* モード 3「自由」の計算（単位 m・kg・s）。描画なし。
   chain()：角を軸に倒れる板・橋・台を、1 つずつ 1 つの変数（角度・高さ）で表し、当たる所とひもを「押すだけ・引くだけの力」として一緒に解く */
import { Race } from './race.js';
export { Race };
export const G=9.8;
/* 物体：{q,w,I,F(q)=一般化力,max,min}。拘束：{b:[番号…],C(q…)>=0,e,on} */
export function solve(B,K,dt,T,ev,stop){
  const rec=[], n=B.length, N=Math.round(T/dt);
  for(let s=0;s<=N;s++){ const t=s*dt; if(s%4===0) rec.push(Float32Array.from(B,b=>b.q));
    if(ev) ev(t,B); if(stop&&stop(t,B)) break;
    B.forEach(b=>{ if(b.fix) b.w=0; else b.w+=b.F(b.q)/b.I*dt; });
    const act=[]; for(const k of K){ const q=k.b.map(i=>B[i].q), c=k.C(...q); if(c==null||c>0.004) continue; const h=1e-5, J=q.map((v,j)=>{ const p=q.slice(), m=q.slice(); p[j]+=h; m[j]-=h; const a=k.C(...p), b=k.C(...m); return a==null||b==null?0:(a-b)/2/h; });
      const M=J.reduce((a,j,i)=>a+(B[k.b[i]].fix?0:j*j/B[k.b[i]].I),0); if(M<1e-12) continue; const v0=J.reduce((a,j,i)=>a+j*B[k.b[i]].w,0); act.push({k,J,M,l:0,bias:c>0? -c/dt : Math.min(.6,-c*.1/dt), e:v0<-.05? -(k.e||0)*v0 : 0}); }
    const na=act.length; for(let it=0;it<60;it++) for(let ai=0;ai<na;ai++){ const a=act[ai], J=a.J, kb=a.k.b, m=J.length; let v=0; for(let i=0;i<m;i++) v+=J[i]*B[kb[i]].w; let d=(Math.max(a.bias,a.e)-v)/a.M; const l=Math.max(0,a.l+d); d=l-a.l; a.l=l; for(let i=0;i<m;i++){ const b=B[kb[i]]; if(!b.fix) b.w+=J[i]*d/b.I; } }   /* 何万回も通るので、ふつうの for で書く */
    B.forEach(b=>{ b.q+=b.w*dt; if(b.q>b.max){ b.q=b.max; if(b.w>0){ if(!b.tm) b.tm=t; b.w=0; } } if(b.q<b.min){ b.q=b.min; if(b.w<0) b.w=0; } }); }
  return {rec,dt:dt*4}; }
/* 板：右下の角 (x,0) を軸に、右へ角 q 倒れる。高さ h・厚さ d・重さ m */
export const slab=(x,h,d,m)=>({x,h,d,m,q:0,w:0,I:m*(h*h+d*d)/3,F:q=>m*G*(h/2*Math.sin(q)-d/2*Math.cos(q)),min:0,max:Math.PI/2});
/* a の右上の角が、b の左の面を押す */
export const push=(B,i,j,e)=>({b:[i,j],e:e||0,C:(p,q)=>{ const a=B[i], b=B[j], X=a.x+a.h*Math.sin(p)-b.x, Y=a.h*Math.cos(p); const s=X*Math.sin(q)+Y*Math.cos(q), u=X*Math.cos(q)-Y*Math.sin(q); if(s<-.01||s>b.h+.002) return null; return -b.d-u; }});
export const SET={TK:.07,GP:.36}; const TK=SET.TK, GP=SET.GP;
export const row=(x0,n,h0,k,rho)=>{ const L=[]; let x=x0; for(let i=0;i<n;i++){ const h=h0*Math.pow(k,i), d=h*TK; x+=d; L.push(slab(x,h,d,rho*h*d*h*.5)); x+=h*GP; } return L; };
export const Cyc=(a)=>{ const w=Math.sqrt(G/(4*a*1.4)), X=Math.PI*a; return {a,W:X,H:2*a,t1:Math.PI/2/w,w,s:(q,t)=>t<=0?4*a*q:t<Math.PI/2/w?4*a*q*Math.cos(w*t):0,at:s=>{ const p=2*Math.asin(Math.min(1,s/4/a)); return [X-a*(p+Math.sin(p)),a*(1-Math.cos(p))]; },v:q=>4*a*q*w}; };
export const EYE=.06;                                                             /* 板の上にねじでとめた輪の、中心の高さ */
export const QS=[1,.82,.64,.46,.28];

/* ---- 案 1：橋は間に合うか ---- */
export function plan1(o={}){ const S={id:1,ev:{},x:{}}, C=S.cyc=Cyc(.8), t0=S.ev.go5=0, hit=S.ev.hit5=C.t1;
  /* 止め板：球が高さ .15 m に当たる。球 1 つ 1 kg、はね返らない */
  const bx=C.W+.15+.15, P=slab(bx,.45,.15,12), L=n=>QS.slice(0,n).reduce((a,q)=>a+C.v(q)*.15,0), Eb=12*G*(Math.hypot(.45,.15)-.45)/2; S.block=P;
  const w=n=>L(n)/(P.I+n*.0225); S.need=[1,2,3,4,5].map(n=>.5*(P.I+n*.0225)*w(n)**2/Eb); P.max=1.46;
  const D=row(bx+.43-.005,10,.05,1.5,150), last=D[9], B=[P,...D]; S.dom=D;
  /* 橋：すき間の右はし (hx,y0) を軸に、左へ倒れる。q＝0 で水平、1.45 で立っている */
  const y0=S.y0=2.35, xR=S.xR=o.xR??3.1; const R=S.race=Race({l3:o.l3??4.8}); const gR=S.gap=[xR+R.xl-2.35,xR+R.xl-1.0], hx=gR[1], b=S.bl=gR[1]-gR[0], mb=5;
  const br={q:1.47,w:0,I:mb*b*b/3,F:q=>-mb*G*b/2*Math.cos(q),min:0,max:1.6}; B.push(br); const ib=B.length-1;
  const P1=S.P1=[gR[0]+.62,.19], P2=S.P2=[hx+.16,y0+1.62], eye=(b,q)=>{ const l=-b.d*.6, k=b.h+EYE; return [b.x+l*Math.cos(q)+k*Math.sin(q),-l*Math.sin(q)+k*Math.cos(q)]; }, tip=q=>eye(last,q), bt=q=>[hx-b*Math.cos(q),y0-.13+b*Math.sin(q)], d=(p,q,z)=>Math.hypot(p[0]-q[0],p[1]-q[1],z), ZR=S.zR=-1.5, ZB=S.zB=-1.19, z1=-ZR, z2=ZB-ZR; S.eye=eye; S.tip=tip;   /* ひもは、板の上の輪（奥行きのまん中）→ 床の滑車（奥）→ 柱の滑車 → 橋の先の輪 */
  S.bt=bt;
  const L0=d(tip(0),P1,z1)+d(bt(1.47),P2,z2), K=[]; for(let i=0;i<10;i++) K.push(push(B,i,i+1,i?0.05:0)); K.push({b:[10,ib],C:(q,p)=>L0-d(tip(q),P1,z1)-d(bt(p),P2,z2)});
  P.w=w(5); const r=solve(B,K,.0005,7,null,(t,B)=>last.tm&&B[ib].q<1e-4&&t>last.tm+.6);
  S.ch=r; S.ib=ib; S.ev.floor=hit+last.tm; S.ev.bridge=hit+r.rec.findIndex(q=>q[ib]<.004)*r.dt; S.ev.dom=r.dt*r.rec.findIndex(q=>q[1]>.02)+hit; S.ev.last=hit+r.rec.findIndex(q=>q[10]>.02)*r.dt;
  const box=R.run[0].findIndex(p=>xR+p[0]>gR[0]-.11)*R.dt; const mg=o.margin??.10; S.ev.race=S.ev.bridge+mg-box; S.ev.box=S.ev.race+box; { const q=r.rec[Math.round((S.ev.race-hit)/r.dt)]; S.trig=[9,10].map(i=>q[i]*57.3); }   /* 仕切りは、この時に九枚目の板についたひもが引く */
  S.margin=S.ev.box-S.ev.bridge; S.end=S.ev.race+R.log[3].stop+.9; return S; }

/* ---- 案 4：いちばん下から始まる ---- */
export function plan4(o={}){ const S={id:4,ev:{}}, R=S.race=Race({tray:1}), D=S.dom=row(.02,10,.05,1.5,150), last=D[9], B=[...D]; const m=5, a=S.att=o.a??1.5, Hp=S.Hp=o.Hp??3.6;
  const mk=M=>{ const B=row(.02,10,.05,1.5,150), l=B[9]; Object.assign(l,{m:M,I:M*(l.h*l.h+l.d*l.d)/3}); l.F=q=>M*G*(l.h/2*Math.sin(q)-l.d/2*Math.cos(q)); const car={q:0,w:0,I:m,F:()=>-m*G,min:0,max:9}; B.push(car); const P=[l.x,Hp], pt=q=>[l.x+a*Math.sin(q),a*Math.cos(q)], d=q=>Math.hypot(pt(q)[0]-P[0],pt(q)[1]-P[1]), K=[]; for(let i=0;i<9;i++) K.push(push(B,i,i+1,.05)); const d0=d(0); K.push({b:[9,10],C:(q,y)=>y-(d(q)-d0)}); B[0].w=o.w0??5; S.P0=P; S.pt=pt;
    let top=0,tt=null; const r=solve(B,K,.0005,8,(t,B)=>{ const c=B[10]; if(c.q>top) top=c.q; if(tt==null&&c.q>.4&&c.w<=0&&B[9].q>1.5){ tt=t; c.fix=1; } },(t)=>tt!=null&&t>tt+.5); return {B,r,top,tt,l}; };
  const target=R.o.H; let lo=14,hi=60; if(o.M==null) for(let i=0;i<16;i++){   /* 重さが渡されていれば、さがさない（この計算だけで 10 秒かかっていた） */
    const M=(lo+hi)/2; if(mk(M).top>target) hi=M; else lo=M; } const M=S.M=o.M??hi, q=mk(M); S.dom=q.B.slice(0,10); S.ch=q.r; S.ib=10; S.top=q.top; S.ev.last=q.r.rec.findIndex(p=>p[9]>.02)*q.r.dt; S.ev.floor=q.l.tm; S.ev.top=q.tt; S.ev.race=q.tt;   /* 台が止まった瞬間に走り出す（それまでは、台も物体も重力だけで減速しているので、物体は台の上で動かない） */
  /* 台の仕切り：てこ。支点は台、後ろのうでの上に固定の丸棒（半径と、うでの半分の太さで ρ）。台が最高点の手前 d に来ると、うでが棒に当たり、残りの d で角 lev だけ回る。
     物体が仕切りを押す力の線は支点を通るので、当たるまでは開かない */
  const LV=S.LV={px:-.35,c:.42,rho:.085,d:.36,H:R.o.H}; S.lev=t=>{ const y=q.r.rec, k=Math.max(0,Math.min(y.length-1,t/q.r.dt)), a=Math.floor(k), b=Math.min(y.length-1,a+1), up=y[a][10]+(y[b][10]-y[a][10])*(k-a), hy=LV.rho-Math.max(0,up-(LV.H-LV.d)); return hy>=LV.rho?0:Math.asin(LV.rho/Math.hypot(hy,LV.c))-Math.atan2(hy,LV.c); };
  /* 受け皿と、五つの球の仕切り：滑車の両側につるした、つるべ。受け皿 .25 kg・仕切り 2.35 kg。1 kg の物体が二つまでは仕切りの方が重く、三つそろうと受け皿が沈む */
  const TR=S.TR={mt:.25,mg:2.35,D:.5,free:.11}; TR.net=n=>TR.mt+n-TR.mg; TR.a=G*TR.net(3)/(TR.mt+3+TR.mg); S.ev.sink=S.ev.race+R.log[2].end+.12; S.sink=t=>{ const u=t-S.ev.sink; return u<=0?0:Math.min(TR.D,TR.a*u*u/2); }; S.ev.land=S.ev.sink+Math.sqrt(2*TR.D/TR.a); S.ev.go5=S.ev.sink+Math.sqrt(2*TR.free/TR.a); S.cyc=Cyc(.8); S.ev.hit5=S.ev.go5+S.cyc.t1; S.end=S.ev.hit5+1.6;
  const iF=Math.round(q.l.tm/q.r.dt); S.yF=q.r.rec[iF][10]; S.vF=(q.r.rec[iF+2][10]-q.r.rec[iF-2][10])/4/q.r.dt; return S; }
