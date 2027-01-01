const fs=require('fs'),vm=require('vm'),{V,rng,speaker,say}=require('./sim.js');
const path=require('path'),D=path.join(__dirname,'..','src')+path.sep;
function load(f){const c=vm.createContext({console,Math,Float64Array,Uint32Array});vm.runInContext(fs.readFileSync(D+'30_dsp.js','utf8')+'\n'+fs.readFileSync(f,'utf8'),c);return c}
function shuffle(r,a){a=a.slice();for(let i=a.length-1;i;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function lev(a,b){const d=[...Array(a.length+1)].map((_,i)=>[i]);for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));return d[a.length][b.length]}
const c=load(process.argv[2]||D+'35_vowel.js'),N=+(process.argv[3]||60),seed=+(process.argv[4]||1e6),FS=+(process.argv[5]||16000);
for(const mode of ['sep','con']){let hit=0,n=0,ins=0,er=0,ex=0;const cf={},by={f:[0,0],m:[0,0]};
 for(let k=0;k<N;k++){const r=rng(seed+k*7919),S=speaker(r),o=say(S,mode,FS,k%2?V:shuffle(r,V)),g=i=>o.x[i]||0,R=c.judgeVowels(g,o.x.length,FS,null);
  o.seg.forEach(s=>{const m=(s.a+s.b)/2;const h=R.segs.filter(q=>Math.min(q.t1,s.b)-Math.max(q.t0,s.a)>.03).sort((p,q)=>Math.min(q.t1,s.b)-Math.max(q.t0,s.a)-Math.min(p.t1,s.b)+Math.max(p.t0,s.a))[0];const w=h?h.ch:'－';n++;by[S.fem?'f':'m'][1]++;if(w===s.v){hit++;by[S.fem?'f':'m'][0]++}else cf[s.v+w]=(cf[s.v+w]||0)+1});
  const t=R.segs.map(s=>s.ch).join('');const e=lev(o.text,t);er+=e;if(t.length>5)ins+=t.length-5;if(!e)ex++}
 console.log(mode,'母音の正答',(hit/n*100).toFixed(1)+'%','男',(by.m[0]/by.m[1]*100).toFixed(0),'女',(by.f[0]/by.f[1]*100).toFixed(0),'余分',(ins/N).toFixed(2),'5文字とも正しい',(ex/N*100).toFixed(0)+'%',Object.entries(cf).sort((a,b)=>b[1]-a[1]).slice(0,7).map(q=>q[0][0]+'→'+q[0][1]+q[1]).join(' '))}
