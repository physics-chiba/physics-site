const {c,inv,data}=require('./feat.js'),fs=require('fs');const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
if(!isMainThread){parentPort.postMessage(data(workerData,130).map(d=>({v:d.v,g:d.g,fr:d.fr.map(f=>Array.from(f))})))}
else Promise.all([11,2e7,4e7,8e7].map(s=>new Promise(r=>new Worker(__filename,{workerData:s}).on('message',r)))).then(R=>{const A=R.flat(),n=12,mu=[...Array(10)].map(()=>({n:0,m:Array(n).fill(0)}));
 A.forEach(d=>d.fr.forEach(f=>{const q=mu[d.g*5+d.v];q.n++;f.forEach((x,i)=>q.m[i]+=x)}));mu.forEach(q=>q.m=q.m.map(x=>x/q.n));
 const P=[...Array(n)].map(()=>Array(n).fill(0));let N=0;A.forEach(d=>d.fr.forEach(f=>{N++;const r=f.map((x,i)=>x-mu[d.g*5+d.v].m[i]);for(let i=0;i<n;i++)for(let j=0;j<n;j++)P[i][j]+=r[i]*r[j]}));for(let i=0;i<n;i++)for(let j=0;j<n;j++)P[i][j]/=N;for(let i=0;i<n;i++)P[i][i]+=.02;
 const I=inv(P),L=[...Array(n)].map(()=>Array(n).fill(0));for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=I[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];L[i][j]=i===j?Math.sqrt(s):s/L[j][j]}
 const W=L[0].map((_,j)=>L.map(r=>+r[j].toFixed(3)));   // 上三角：w=L^T x
 fs.writeFileSync(__dirname+'/model.json',JSON.stringify({mu:mu.map(q=>q.m.map(x=>+x.toFixed(3))),W}));console.log(N,P.map((r,i)=>Math.sqrt(r[i]).toFixed(2)).join(' '));});
