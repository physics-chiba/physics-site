"""⑥-2 のボタンの組み合わせを総当たりで確かめる（約 2 分）。経路差・強めあう／弱めあうの判定を、波の式からの計算と比べる。{} なら食い違いなし"""
import glob,sys,os,json
from concurrent.futures import ProcessPoolExecutor
from playwright.sync_api import sync_playwright
PAGE='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','out','wave.html'))
exe=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')[0]
JS=r"""([bd])=>{activateMode('mode6');const s=TEST.sims().m6s2,out={n:0,bad:{},maxD:0,maxA:0};const B=(k,m)=>{(out.bad[k]=out.bad[k]||[]).push(m);};
const seg=(g,i)=>{const b=g.querySelectorAll('button')[i];if(b.disabled)return false;b.click();return true;},chk=(b,k,v)=>{if(!!s[k]!==v){if(b.style.display==='none')return false;b.click();}return !!s[k]===v;};
const px=(x0,y0,w,h)=>{const c=s.cv,k=c.width/s.W;return c.getContext('2d').getImageData(x0*k,y0*k,w*k,h*k).data;},vary=d=>{let a=255,b=0;for(let i=0;i<d.length;i+=16){a=Math.min(a,d[i]);b=Math.max(b,d[i]);}return b-a;};
s.toDefaults();seg(s.bSeg,bd);
for(const look of [0,1])for(const pt of [0,1]){if(!seg(s.lSeg,look)){continue;}seg(s.pSeg,pt);
 const vals=pt===0?[30]:[0,5,10,15,20,25,30,35,40,45,50,55,60,65,70,75];
 for(const v of vals){s.v.i=v;s.changed('i');
  for(let sh=0;sh<4;sh++){const okS=seg(s.wSeg,sh);if(!okS){B('dis',[look,pt,v,sh]);continue;}
   for(let m=0;m<32;m++){const f={vi:!!(m&1),pp:!!(m&2),ls:!!(m&4),lw:!!(m&8),ov:!!(m&16)};let ok=true;for(const [b,k] of [[s.bVi,'vi'],[s.bPp,'pp'],[s.bLs,'ls'],[s.bLw,'lw'],[s.bOv,'ov']])ok=chk(b,k,f[k])&&ok;if(!ok)continue;
    s.setT(s.tEnd());out.n++;const id=[look,pt,v,sh,m].join();const q=m6q(s),g=m6Geo(s.W);
    const tx=s.L.closest('article').innerText;if(/NaN|undefined|Infinity/.test(tx))B('nan',id);
    if((s.lSeg.querySelectorAll('.on').length!==1)||(s.pSeg.querySelectorAll('.on').length!==1)||s.bSeg.querySelectorAll('.on').length!==1||s.wSeg.querySelectorAll('.on').length!==1)B('seg',id);
    if(look===0){const D=m6D(q,s,s.P);if(!isFinite(D))B('D',id);
      const vx=g.W/g.S/2,vy=g.cy/g.S,qx=s.pt?s.P[0]*M6.ys/(M6.ys+s.P[1]):s.P[0]-s.P[1]*Math.tan(q.i);if(Math.abs(s.P[0])>vx||s.P[1]>vy||s.P[1]<.2||Math.abs(qx)>vx)B('Pout',id);
      const w=m6W(q,s,m3Beam(g,q.i)),a=w[0](s.P[0],s.P[1]),b=w[1](s.P[0],s.P[1]);const d=(b[1]-a[1])*q.v1;out.maxD=Math.max(out.maxD,Math.abs(d-D));if(!a[0]||!b[0])B('noW',id);
      if(s.ov){const T=s.t,e=a[0]*Math.sin(TAU*M3.f*(T-a[1]))*(T>a[1]),h=b[0]*Math.sin(TAU*M3.f*(T-b[1]))*(T>b[1]);out.maxO=Math.max(out.maxO||0,Math.abs(s._ov[0]-e),Math.abs(s._ov[1]-h));}
      /* 図の道のり：波面 H と P は同時刻。QP+HQ */
      if(!s.pt){const Pm=[s.P[0],-s.P[1]],H=[Pm[0]-D*Math.sin(q.i),Pm[1]+D*Math.cos(q.i)],Q=[qx,0];const th=(H[0]*Math.sin(q.i)-H[1]*Math.cos(q.i)),tp=(s.P[0]*Math.sin(q.i)-s.P[1]*Math.cos(q.i));const hq=(Q[0]-H[0])*Math.sin(q.i)+(Q[1]-H[1])*(-Math.cos(q.i));out.maxD=Math.max(out.maxD,Math.abs(th-tp),Math.abs(hq+Math.hypot(Q[0]-s.P[0],s.P[1])-D));}
      let A=0;for(let j=0;j<200;j++){const t=3+j/200*M3.T;A=Math.max(A,Math.abs(a[0]*Math.sin(TAU*M3.f*(t-a[1]))+b[0]*Math.sin(TAU*M3.f*(t-b[1]))));}const th=Math.sqrt(1+q.R*q.R+2*q.R*Math.cos(TAU*D/q.l1));out.maxA=Math.max(out.maxA,Math.abs(A-th));
      const jg=document.querySelector('#m6s2 .jg').textContent;const aR=Math.abs(q.R),ex=A>1+aR-.01?'強めあう':A<1-aR+.01?'弱めあう':'その間';if(jg!==ex)B('jg',id+jg+ex);
    }
    if(look===0&&m<2){const dv=vary(px(20,g.cy+14,g.W-40,g.h-g.cy-20>60?60:30));if(f.vi&&dv<12)B('viNone',id+':'+dv);}
   }}}}
s.toDefaults();return out;}"""
def one(a):
    W,bd=a
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=exe); g=b.new_page(viewport={'width':W,'height':1000}); e=[]
        g.on('pageerror',lambda x:e.append(str(x))); g.goto(PAGE); g.wait_for_timeout(900); g.evaluate("__hero.stop()"); g.set_default_timeout(0)
        r=g.evaluate(JS,[bd]); b.close(); return W,bd,r,e
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        for W,bd,r,e in ex.map(one,[(w,d) for w in (1440,360) for d in (0,1,2)]):
            print(W,bd,r['n'],'maxD',r['maxD'],'maxA',r['maxA'],'maxO',r['maxO'],{k:(len(v),v[:4]) for k,v in r['bad'].items()},e[:3],flush=True)
