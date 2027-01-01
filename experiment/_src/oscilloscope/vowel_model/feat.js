// 計算で作った声から、母音ごとの特徴（12 個の数値）を集める
const fs = require('fs'), vm = require('vm'), path = require('path'), { rng, speaker, say } = require('./sim.js'), D = path.join(__dirname, '..', 'src');
const c = vm.createContext({ console, Math, Float64Array, Uint32Array }); vm.runInContext(fs.readFileSync(path.join(D, '30_dsp.js'), 'utf8') + fs.readFileSync(path.join(D, '35_vowel.js'), 'utf8'), c);
const inv=A=>{const n=A.length,M=A.map((r,i)=>r.concat(r.map((_,j)=>+(i===j))));for(let i=0;i<n;i++){let p=i;for(let k=i;k<n;k++)if(Math.abs(M[k][i])>Math.abs(M[p][i]))p=k;[M[i],M[p]]=[M[p],M[i]];const d=M[i][i];M[i]=M[i].map(v=>v/d);for(let k=0;k<n;k++)if(k!==i){const f=M[k][i];M[k]=M[k].map((v,j)=>v-f*M[i][j])}}return M.map(r=>r.slice(n))};
function data(seed,N){const o=[];for(let k=0;k<N;k++){const S=speaker(rng(seed+k*7919)),q=say(S,'sep'),g=i=>q.x[i]||0;q.seg.forEach((s,v)=>{const fr=[];for(let j=0;j<5;j++)fr.push(c.vfeature(g,(s.a+.08+(s.b-s.a-.16)*(j+.5)/5)*16000,16000));const m=fr[0].map((_,i)=>fr.reduce((a,f)=>a+f[i],0)/5);o.push({v,g:+S.fem,c:m,fr})})}return o}
module.exports={c,inv,data};
