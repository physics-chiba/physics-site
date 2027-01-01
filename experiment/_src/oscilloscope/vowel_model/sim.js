// 声の模型：声帯のパルス → 共鳴（時間で変わる）→ 口からの放射 → マイクの性質 → 雑音
const J={a:0};
const M={'あ':[775,1163,2500],'い':[263,2263,3050],'う':[363,1300,2290],'え':[475,1738,2450],'お':[550,838,2500]};
const W={'あ':[888,1363,2900],'い':[325,2725,3450],'う':[375,1675,2840],'え':[483,2317,2950],'お':[483,925,2900]};
const V=['あ','い','う','え','お'];
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function speaker(r){const g=()=>Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.283*r());const fem=r()<.5,sc=Math.exp(.04*g()),S={fem,g,r};
 S.F={};V.forEach(v=>{const b=(fem?W:M)[v];S.F[v]=[b[0]*sc*Math.exp(.09*g()),b[1]*sc*Math.exp(.06*g()),b[2]*sc*Math.exp(.04*g()),(fem?4100:3500)*sc,(fem?4900:4500)*sc];});
 S.f0=fem?170+110*r():90+70*r();S.tilt=.90+.085*r();S.bw=[60,80,120,180,250].map(b=>b*Math.exp(.3*g()));
 S.hp=60+200*r();S.eq=[[300+700*r(),5*g()],[1200+1500*r(),5*g()],[2800+2000*r(),5*g()]];S.snr=12+28*r();S.rev=.25*r();return S}
function peakEQ(x,fs,f,db){const A=Math.pow(10,db/40),w=2*Math.PI*f/fs,al=Math.sin(w)/(2*.9),c=Math.cos(w);const b0=1+al*A,b1=-2*c,b2=1-al*A,a0=1+al/A,a1=-2*c,a2=1-al/A;let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const y=(b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=x[i];y2=y1;y1=y;x[i]=y}}
function say(S,mode,fs=16000,order=V){const r=S.r,L=5*fs,x=new Float32Array(L),truth=[];
 // 区切って言う（sep）／続けて言う（con）
 const d=mode==='sep'?.35+.35*r():.3+.35*r(),gap=mode==='sep'?.12+.2*r():0,tr=.06+.06*r();let t=.4;const seg=order.map(v=>{const s={v,a:t,b:t+d};t+=d+gap;return s});
 let ph=0,pg=0,y=[0,1,2,3,4].map(()=>[0,0]),lp=0,prev=0;const f0=S.f0;
 for(let i=0;i<L;i++){const T=i/fs;let amp=0,k=seg.findIndex(s=>T>=s.a&&T<s.b);if(k<0){x[i]=0;if(!(i%1)){}y.forEach(q=>{q[0]*=.99;q[1]*=.99});continue}
  const s=seg[k];let F=S.F[s.v];if(mode==='con'){const n=seg[k+1],p=seg[k-1];if(n&&T>s.b-tr/2){const u=.5*(1-Math.cos(Math.PI*((T-s.b+tr/2)/tr)));F=F.map((f,j)=>f+(S.F[n.v][j]-f)*u)}else if(p&&T<s.a+tr/2){const u=.5*(1-Math.cos(Math.PI*((T-s.a+tr/2)/tr)));F=F.map((f,j)=>S.F[p.v][j]+(f-S.F[p.v][j])*u)}}
  const a0=mode==='sep'||k===0?Math.min(1,(T-s.a)/.03):1,a1=mode==='sep'||k===seg.length-1?Math.min(1,(s.b-T)/.05):1;amp=a0*a1;
  const f=f0*(1+.06*Math.sin(2*T+1)-.06*(T-2)/2+.006*S.g());ph+=f/fs;let p=0;if(ph>=1){ph-=1;p=1-ph}
  lp=S.tilt*lp+p*amp+1e-3*amp*S.g();pg=.7*pg+lp;let e=pg;                      // 声帯の音の傾き
  for(let j=0;j<5;j++){const R=Math.exp(-Math.PI*S.bw[j]/fs),c=2*R*Math.cos(2*Math.PI*F[j]/fs),G=1-c+R*R;const o=G*e+c*y[j][0]-R*R*y[j][1];y[j][1]=y[j][0];y[j][0]=o;e=o}
  x[i]=e-prev;prev=e}
 S.eq.forEach(q=>peakEQ(x,fs,q[0],q[1]));for(let q=0;q<2;q++){const k=Math.exp(-2*Math.PI*S.hp/fs);let a=0,b=0;for(let i=0;i<L;i++){const o=k*(b+x[i]-a);a=x[i];b=o;x[i]=o}}
 const D=[.011,.019,.031].map(z=>Math.round(z*fs));for(let i=L-1;i>=D[2];i--)x[i]+=S.rev*(x[i-D[0]]+.7*x[i-D[1]]+.5*x[i-D[2]]);
 let e=0,n=0;for(let i=0;i<L;i++)if(x[i]){e+=x[i]*x[i];n++}const q=.08/Math.sqrt(e/n),ns=.08*Math.pow(10,-S.snr/20);let pn=0;for(let i=0;i<L;i++){pn=.8*pn+.6*S.g();x[i]=x[i]*q+ns*pn}
 return{x,seg,text:order.join('')}}
module.exports={V,rng,speaker,say};
