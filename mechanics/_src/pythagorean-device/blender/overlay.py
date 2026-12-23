"""描いたコマに重ねる透明な絵を作る：縦バー・速度の矢印・場面の名前と式。
python overlay.py <1|2> <描いたコマのフォルダ（pos.json がある所）> <json> <ページの html> <出力フォルダ> [コマ番号,…]
ページと同じ部品（energyBar・drawVectors・phase1・phase2・KaTeX）をブラウザで動かして描くので、色・形・式はページと同じになる。"""
import sys,json,os
from playwright.sync_api import sync_playwright
m,src,js,page,out=int(sys.argv[1]),sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5];os.makedirs(out,exist_ok=True)
G=json.load(open(js));P=json.load(open(src+'/pos.json'));FR=[dict(t=f['t'],c=P[str(i)]['c'],key=P[str(i)]['key']) for i,f in enumerate(G['frames'])]
only=[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else range(len(FR))
SETUP="""([m,FR,fps])=>{
 const s=m===1?S11:S21;activateMode(m===1?'mode1':'mode2');s.ensure();
 document.body.style.background='transparent';document.documentElement.style.background='transparent';[...document.body.children].forEach(e=>{if(!/STYLE|SCRIPT/.test(e.tagName))e.style.setProperty('display','none','important')});
 const st=document.createElement('style');st.textContent='#ovl{position:fixed;left:0;top:0;width:1280px;height:720px;overflow:hidden}#ovl canvas{position:absolute;left:0;top:0}#ovl .bx{position:absolute;left:930px;top:522px;width:104px;height:186px;border-radius:14px;background:rgba(255,255,255,.9);box-shadow:0 2px 8px rgba(20,23,28,.16)}#ovl .fx{position:absolute;right:366px;top:615px;transform:translateY(-50%);display:flex;align-items:center;gap:18px;padding:9px 24px 9px 12px;border-radius:999px;background:rgba(255,255,255,.92);box-shadow:0 2px 8px rgba(20,23,28,.16);white-space:nowrap}#ovl .ph{background:#14171c;color:#fff;font-weight:800;font-size:23px;border-radius:999px;padding:5px 22px;min-width:150px;text-align:center}#ovl .fm{font-size:27px;color:#14171c}';document.head.appendChild(st);
 const o=document.createElement('div');o.id='ovl';o.innerHTML='<div class="bx"></div><canvas width="1280" height="720"></canvas><div class="fx"><span class="ph"></span><span class="fm"></span></div>';document.body.appendChild(o);
 const c=o.querySelector('canvas').getContext('2d');c.canvas._w=1280;c.canvas._h=720;const N=FR.length,T=s.T;
 /* 場面の名前と式：0.4 秒より短い場面は、前の表示を続ける */
 const ph=FR.map(f=>{s.t=f.t;s.state=f.t>=T-1e-9?'done':f.t>0?'pause':'idle';const q=s.o.engine.sample(s.D,f.t);let p;if(m===2){const e=s.D.ev;s.D.ev=[];s.T=1e9;s.loop=false;p=phase2(s,q);s.D.ev=e}else{s.T=1e9;s.loop=false;p=phase1(s,q)}s.T=T;return p});
 const key=ph.map(p=>p.join('|')),seg=[];key.forEach((k,i)=>{if(seg.length&&seg[seg.length-1].k===k)seg[seg.length-1].b=i;else seg.push({k,a:i,b:i})});const show=[];let cur=ph[0];seg.forEach(g=>{if(g.b-g.a+1>=fps*.4||g.a===0)cur=ph[g.a];for(let i=g.a;i<=g.b;i++)show[i]=cur});
 /* ばねは短いので、押し始めから少し長め（0.9 秒）に出す。モード 2 は棒→ばね→棒が続くので、次が始まるまで出しておく */
 let e=-1;if(m===2){let hold=null;ph.forEach((p,i)=>{if(p[0]==='棒が倒れる')hold=p;else if(p[1].includes('kx'))hold=[p[0].replace(/ばね(を押す|に押される)/,'ばね'),p[1]];else if(/坂/.test(p[0]))hold=null;if(hold)show[i]=hold})}
 else ph.forEach((p,i)=>{if(p[1].includes('kx')&&i>e){const k=p[0].replace(/ばね(を押す|に押される)/,'ばね');e=i+Math.round(fps*.9);for(let j=i;j<=e&&j<N;j++)show[j]=[k,p[1]]}});
 /* 縦バーは、式のすぐ右に固定（千葉さん 2026-12-23）。小球はどのコマでもここまで下がってこない */
 window.__f=i=>{const f=FR[i],q=s.o.engine.sample(s.D,f.t),[X,Y,Z,rx,ry,rz]=f.key,cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
  const R=[[cy*cz,sx*sy*cz-cx*sz,cx*sy*cz+sx*sz],[cy*sz,sx*sy*sz+cx*cz,cx*sy*sz-sx*cz],[-sy,sx*cy,cx*cy]],k=360/Math.tan(Math.PI/12);
  const proj=(x,y,z)=>{const d=[x-X,-z-Y,y-Z],l=[0,1,2].map(j=>R[0][j]*d[0]+R[1][j]*d[1]+R[2][j]*d[2]);return {x:640+l[0]/-l[2]*k,y:360-l[1]/-l[2]*k}};
  const e=proj(q.x,q.y,q.z);window.__err=Math.max(window.__err||0,Math.hypot(e.x-f.c[0],e.y-f.c[1]));
  c.clearRect(0,0,1280,720);drawVectors(c,q,null,true,proj,.15);energyBar(c,960,536,688,34,q,s.G.E0*1.05);
  const p=show[i];if(window.__k!==p.join()){window.__k=p.join();o.querySelector('.ph').textContent=p[0];o.querySelector('.fm').innerHTML=tex(p[1])}const u=o.querySelector('.fx').getBoundingClientRect();return [u.left,u.top,f.c[0],f.c[1]]};return [N,seg.length]}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1280,'height':720});g.goto('file://'+page);g.wait_for_timeout(900)
    print(g.evaluate(SETUP,[m,FR,G['fps']]));g.wait_for_timeout(300);hit=[]
    for i in only:
        r=g.evaluate('__f(%d)'%i)
        if (r[2]>r[0]-24 and r[2]<1058 and r[3]>r[1]-24) or (906<r[2]<1058 and r[3]>498):hit.append(i)
        g.screenshot(path=f'{out}/{i:05d}.png',omit_background=True)
    print('位置のずれ px',round(g.evaluate('__err'),2),'縦バー・式と小球が重なるコマ',len(hit),hit[:8]);b.close()
