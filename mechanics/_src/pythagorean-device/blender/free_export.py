"""モード 3 の装置（free/scene.js）を、そのまま Blender 用の JSON に書き出す：python free_export.py <1|4> <fps> <出力.json>
形・材質・コマごとの位置・カメラをページの 3D から取るので、動きも形もページと同じになる。文字は入れない。"""
import sys,json,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','test'))
from lib import *
n,fps,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
JS="""([n,fps])=>{ window.__hold=1; const P=__F.build(n), K=__F.peek(), S=P.S, E=S.ev, R=S.race;
 /* 見せ場はゆっくり、ドミノは少し速く。区切りごとの速さをならして使う */
 const Z= n===1? [[P.t0,.5],[1.5,.5],[1.8,.8],[4.3,.8],[4.8,.5],[E.bridge-.35,.5],[E.bridge-.2,.25],[E.box+.2,.25],[E.box+.4,.5],[E.race+R.log[3].off.t-.7,.5],[E.race+R.log[3].off.t-.45,.33],[E.race+R.log[3].off.t+.6,.33],[E.race+R.log[3].off.t+1,.62],[P.t1,.62]] : [[P.t0,.5],[.4,.5],[.8,.8],[E.last-.3,.8],[E.last+.2,.45],[E.top,.45],[E.race+.3,.5],[E.race+R.log[3].off.t-.4,.4],[E.race+R.log[3].off.t+.5,.4],[E.go5-.6,.62],[E.go5,.45],[P.t1,.45]];
 const rate=t=>{ let i=0; while(i<Z.length-2&&t>Z[i+1][0]) i++; const a=Z[i],b=Z[i+1],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),s=u*u*(3-2*u); return a[1]+(b[1]-a[1])*s; };
 const T=[]; for(let t=P.t0;t<P.t1;t+=rate(t)/fps) T.push(t); const N0=T.length; let tl=P.t1; const Tp= n===1? E.race+R.log[3].stop+.35 : 1e9, i0=T.findIndex(t=>t>=Tp);
 /* 案 1 の終わり：輪が止まったら 3.2 秒かけて引き、鐘まで全体を映して 1.4 秒止める。その間も時計は進める（鐘のゆれが急に止まらないように） */
 if(i0<0) for(let i=0;i<fps*.8;i++) T.push(P.t1); else { const nT=i0+Math.round(fps*4.6); while(T.length<nT){ tl+=.62/fps; T.push(tl); } }
 const follow=t=>{ const D=K.D,p=D.path,i=Math.max(0,Math.min(p.length-1,(t-P.t0)/D.dt)),a=Math.floor(i),b=Math.min(p.length-1,a+1); return p[a].map((v,j)=>v+(p[b][j]-v)*(i-a)); };
 const camAt=(t,i)=>{ if(i0<0||i<i0) return undefined; const u=Math.min(1,(i-i0)/(fps*3.2)), s=u*u*u*(u*(6*u-15)+10), q=follow(t), A=[K.D.all[0]+.55,K.D.all[1]+.1,19.6,K.D.all[3],K.D.all[4]]; return q.map((v,j)=>j===2? v*Math.pow(A[2]/v,s) : v+(A[j]-v)*s); };
 __F.look('follow'); __F.size(1280,720,1); __F.draw(T[0]); const ms=[]; K.scene.traverse(o=>{ let h=o; while(h){ if(h.userData&&h.userData.hand) return; h=h.parent; } if(o.isMesh&&o.geometry.type!=='PlaneGeometry') ms.push(o); });
 const r4=x=>+x.toFixed(5), mats=[], mid=new Map(), mat=m=>{ if(!mid.has(m)){ mid.set(m,mats.length); mats.push({c:'#'+m.color.getHexString(),r:m.roughness,m:m.metalness,stripe:!!m.map}); } return mid.get(m); };
 const geo=o=>{ const g=o.geometry, p=g.attributes.position, uv=g.attributes.uv, x=g.index? Array.from(g.index.array) : [...Array(p.count).keys()]; return {v:Array.from(p.array,r4), f:x, u:o.material.map? Array.from({length:p.count},(_,i)=>r4(uv.getX(i))) : null, t:g.type}; };
 const M=ms.map(o=>{ o.updateWorldMatrix(true,false); const q={g:geo(o),mat:mat(o.material),m0:o.matrixWorld.elements.map(r4)}; if(o.isInstancedMesh) q.inst=Array.from({length:o.count},(_,i)=>Array.from(o.instanceMatrix.array.slice(i*16,i*16+16),r4)); return q; });
 const F=[], key=o=>o.matrixWorld.elements.map(r4); let all=T.map((t,fi)=>{ K.upd.forEach(f=>f(t)); __F.draw(t,camAt(t,fi)); const h=K.D.hand(t); let hm=null,op=null; if(h[0]){ op=h[1]; let g=null; K.scene.children.forEach(c=>{ if(c.userData.hand&&c.visible) g=c; }); g.updateWorldMatrix(true,false); hm=key(g); } ms.forEach(o=>o.updateWorldMatrix(true,false)); const d=K.cam.position; return {t:r4(t),k:ms.map(key),cam:K.cam.matrixWorld.elements.map(r4),h:hm,op}; });
 const mov=ms.map((_,i)=>all.some(a=>a.k[i].some((v,j)=>Math.abs(v-all[0].k[i][j])>1e-4))); const id=[]; mov.forEach((m,i)=>{ if(m) id.push(i); });
 return {n,fps,mats,meshes:M,mov:id,frames:all.map(a=>({t:a.t,k:id.map(i=>a.k[i]),cam:a.cam,h:a.h,op:a.op})),fov:K.cam.fov}; }"""
with sync_playwright() as p:
    b=launch(p);g=b.new_page(viewport={'width':1300,'height':900});g.goto('file:///home/claude/pd/dist/free-trial.html',wait_until='commit');g.wait_for_timeout(4000)
    d=g.evaluate(JS,[n,fps]);json.dump(d,open(out,'w'),separators=(',',':'));print(n,'コマ',len(d['frames']),'秒',round(len(d['frames'])/fps,1),'形',len(d['meshes']),'動く',len(d['mov']),'材質',len(d['mats']),os.path.getsize(out)//1000,'KB')
