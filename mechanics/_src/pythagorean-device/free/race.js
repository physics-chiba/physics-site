/* 競走：箱・球・円柱・輪が、斜面 → 宙返り → つるつるの丘を通る */
const G=9.8;


export function Race(o){o=Object.assign({r:.9,H:2.52,Rf:1.1,l3:.9,l5:2.3,hc:1.5,Ru:1.6,pl:1.6,mu:.6},o);const {r,H,Rf,l3,l5,hc,Ru,pl,mu}=o,th=Math.PI/4,y0=Rf*(1-Math.cos(th)),xs=(H-y0)/Math.tan(th),l1=(H-y0)/Math.sin(th),l2=Rf*th,x1=xs+Rf*Math.sin(th),l4=2*Math.PI*r,sh=.25,xl=x1+l3,x2=xl+sh,x3=x2+l5,
  au=Math.acos(1-hc/2/Ru),lu=2*Ru*au,x4=x3+2*Ru*Math.sin(au),S0=l1+l2+l3,S1=S0+l4,S2=S1+l5,S3=S2+lu;
 const at=s=>{if(s<l1)return [s*Math.cos(th),H-s*Math.sin(th)];s-=l1;if(s<l2){const a=th-s/Rf;return [x1-Rf*Math.sin(a),Rf*(1-Math.cos(a))]}s-=l2;if(s<l3)return [x1+s,0];s-=l3;if(s<l4){const a=s/r;return [xl+r*Math.sin(a)+sh*a/6.2832,r*(1-Math.cos(a))]}s-=l4;if(s<l5)return [x2+s,0];s-=l5;if(s<lu/2){const a=s/Ru;return [x3+Ru*Math.sin(a),Ru*(1-Math.cos(a))]}if(s<lu){const a=(lu-s)/Ru;return [x4-Ru*Math.sin(a),hc-Ru*(1-Math.cos(a))]}return [x4+s-lu,hc]};
 const dt=.002,log=[],run=[0,.4,.5,1].map((b,k)=>{let s=0,t=0,v=0,w=0,fly=null,E=2*G*H/(1+b),o2=[],ph=0,ev={};     /* E＝転がっているときの v²＋2gy/(1+b)。w＝回転の速さ（周の速さ） */
  for(;t<9;t+=dt){let p=fly?[fly.x,fly.y]:at(s);o2.push([p[0],p[1],(o2.length?o2[o2.length-1][2]:0)+w*dt/.12, fly? S0+r*((Math.atan2(fly.x-xl-sh*.6,-(fly.y-r))+6.28319)%6.28319) : s]);
   if(fly){fly.vy-=G*dt;fly.x+=fly.vx*dt;fly.y+=fly.vy*dt;const X=fly.x-xl-sh*.6,Y=fly.y-r,d=Math.hypot(X,Y);if(d>=r&&t-fly.t>.05){const nx=X/d,ny=Y/d,tx=-ny,ty=nx,vt=fly.vx*tx+fly.vy*ty,vn=fly.vx*nx+fly.vy*ny;let a=Math.atan2(X,-Y);if(a<0)a+=2*Math.PI;s=S0+a*r;v=(vt+b*w)/(1+b);w=v;ev.hit={t,a:a*57.3,y:fly.y,vt,vn};E=v*v+2*G*at(s)[1]/(1+b);ev.Erem=(1+b)*E/2/G;fly=null}continue}
   if(ph==0&&s<S2){v=w=Math.sqrt(Math.max(1e-4,E-2*G*p[1]/(1+b)));if(s>S0&&s<S1&&!ev.hit&&v*v/r<-G*Math.cos((s-S0)/r)){const a=(s-S0)/r;ev.off={t,a:a*57.3,v};fly={x:p[0],y:p[1],vx:v*Math.cos(a),vy:v*Math.sin(a),t};continue}if(s>S0&&!ev.loop)ev.loop=t;if(s>S0-l3+.5&&!ev.flat)ev.flat=t;s+=v*dt;continue}
   if(ph==0){ph=1;ev.v2=v;ev.hill=t}
   if(ph==1){const u=v*v-0,q=ev.v2*ev.v2-2*G*p[1];if(q<=1e-3){ph=2;ev.top=p[1];ev.tTop=t;v=0;continue}v=Math.sqrt(q);if(s>S3&&!ev.bell)ev.bell=t;if(o.tray){ if(s>S3+pl-.32){ ph=7; ev.end=t; continue; } } else if(s>S3+pl-.3-k*.3){ph=9;v=0;w=0;ev.end=t}s+=v*dt;continue}
   if(ph==2){const q=2*G*(ev.top-p[1]);v=-Math.sqrt(Math.max(1e-3,q));s+=v*dt;if(s<=S2){ph=3;ev.back=t}continue}
   if(ph==3){const f=mu*G*dt;if(Math.abs(w-v)<2*f){v=w=(v+b*w)/(1+b);ph=8;ev.stop=t;ev.vs=v;ev.xs=p[0];continue}v+=f;w-=f/b;s+=v*dt;continue}
   if(ph==7){const x=s-(S3+pl-.32);v+=(-900*x-60*v)*dt;w=v;s+=v*dt;continue}     /* 受け皿の奥のクッション（ばね＋減衰）に当たって止まる */
   if(ph==8){s+=v*dt;w=v}}
  log.push(ev);return o2});
 return {at,run,dt,log,len:S3+pl,S0,S1,S2,S3,x1,xl,x2,x3,x4,o,W:x4+pl}}

