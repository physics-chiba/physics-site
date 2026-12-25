"""描いたコマに重ねる透明な絵を作る：速度の矢印と、画面の下の 1 行（場面の名前・式・横に倒したエネルギーのバー）。
python overlay.py <1|2> <描いたコマのフォルダ（pos.json がある所）> <json> <ページの html> <出力フォルダ> [コマ番号,…]
ページと同じ部品（energyBar・drawVectors・phase1・phase2・KaTeX）をブラウザで動かして描くので、色・形・式はページと同じになる。"""
import sys,json,os,math
from playwright.sync_api import sync_playwright
m,src,js,page,out=int(sys.argv[1]),sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5];os.makedirs(out,exist_ok=True)
G=json.load(open(js));P=json.load(open(src+'/pos.json'));import struct,glob
KS=1280/struct.unpack('>I',open(sorted(glob.glob(src+'/0*.png'))[0],'rb').read(24)[16:20])[0]                    # お試し（小さい画面）で描いたコマの座標を 1280 px にそろえる
for q in P.values():q['c']=[x*KS for x in q['c']]
FR=[dict(t=f['t'],c=P[str(i)]['c'],key=P[str(i)]['key']) for i,f in enumerate(G['frames'])]
only=[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else range(len(FR))
SETUP="""([m,FR,fps,FOV])=>{
 const s=m===1?S11:S21;activateMode(m===1?'mode1':'mode2');s.ensure();
 document.body.style.background='transparent';document.documentElement.style.background='transparent';[...document.body.children].forEach(e=>{if(!/STYLE|SCRIPT/.test(e.tagName))e.style.setProperty('display','none','important')});
 const st=document.createElement('style');st.textContent='#ovl{position:fixed;left:0;top:0;width:1280px;height:720px;overflow:hidden}#ovl canvas{position:absolute;left:0;top:0}#ovl .fx{position:absolute;left:90px;top:'+(FOV>.6?28:584)+'px;width:1100px;height:60px;box-sizing:border-box;display:flex;align-items:center;gap:20px;padding:0 24px 0 10px;border-radius:999px;background:rgba(255,255,255,.92);box-shadow:0 2px 8px rgba(20,23,28,.16);white-space:nowrap}#ovl .ph{background:#14171c;color:#fff;font-weight:800;font-size:23px;border-radius:999px;padding:5px 22px;min-width:140px;text-align:center}#ovl .fm{font-size:27px;color:#14171c}';document.head.appendChild(st);
 const o=document.createElement('div');o.id='ovl';o.innerHTML='<div class="fx"><span class="ph"></span><span class="fm"></span></div><canvas width="1280" height="720"></canvas>';document.body.appendChild(o);
 const c=o.querySelector('canvas').getContext('2d');c.canvas._w=1280;c.canvas._h=720;const N=FR.length,T=s.T;
 /* 場面の名前と式：0.4 秒より短い場面は、前の表示を続ける。ただし、動く物体が替わったときはすぐ切りかえる */
 const ph=FR.map(f=>{s.t=f.t;s.state=f.t>=T-1e-9?'done':f.t>0?'pause':'idle';const q=s.o.engine.sample(s.D,f.t);let p;if(m===2){const e=s.D.ev;s.D.ev=[];s.T=1e9;s.loop=false;p=phase2(s,q);s.D.ev=e}else{s.T=1e9;s.loop=false;p=phase1(s,q)}s.T=T;return p});
 const key=ph.map(p=>p.join('|')),seg=[];key.forEach((k,i)=>{if(seg.length&&seg[seg.length-1].k===k)seg[seg.length-1].b=i;else seg.push({k,a:i,b:i})});const show=[];let cur=ph[0];seg.forEach(g=>{const w=ph[g.a][0].split('：'),v=cur[0].split('：');if(g.b-g.a+1>=fps*.4||g.a===0||(w.length>1&&w[0]!==v[0]))cur=ph[g.a];for(let i=g.a;i<=g.b;i++)show[i]=cur});
 /* ばねは短いので、押し始めから少し長め（0.9 秒）に出す。モード 2 は棒→ばね→棒が続くので、次が始まるまで出しておく */
 let e=-1;if(m===2){let hold=null;ph.forEach((p,i)=>{if(p[0]==='棒が倒れる')hold=p;else if(p[1].includes('kx'))hold=[p[0].replace(/ばね(を押す|に押される)/,'ばね'),p[1]];else if(/坂|斜面|ジャンプ|宙返り|最下点/.test(p[0]))hold=null;if(hold)show[i]=hold})}
 else ph.forEach((p,i)=>{if(p[1].includes('kx')&&i>e){const k=p[0].replace(/ばね(を押す|に押される)/,'ばね');e=i+Math.round(fps*.9);for(let j=i;j<=e&&j<N;j++)show[j]=[k,p[1]]}});
 /* 小球の後ろから追う動画（FOV が広い）では、小球が下に来るので、この行を画面の上に置く */
 /* エネルギーのバー：式と同じ行の右に、横に倒して置く（千葉さん 2026-12-23）。左から K・K棒・Ug・Uk を積み、右のはしが E。色と線は 40_ebar.js と同じ。文字が動かないように、行の大きさとバーの位置は変えない */
 const BX=800,BW=352,BY=FOV>.6?43:599,BH=30;
 const bar=q=>{const hi=s.G.E0*1.0,W=e=>e/hi*BW,xE=BX+W(q.E);c.save();c.strokeStyle='#c9d2da';c.lineWidth=1;c.strokeRect(BX,BY,BW,BH);
  if(s.G.E0-q.E>1e-3){c.fillStyle=fade(COL.areaNeg,.30);c.fillRect(xE,BY,BX+BW-xE,BH)}
  let x=BX;const T=(a,b,X,col)=>{c.textBaseline='middle';c.textAlign='left';c.fillStyle=col;c.font='italic 19px '+MATHF;const wa=c.measureText(a).width;c.font='14px '+SERIF+','+FONT;const wb=b?c.measureText(b).width:0,x0=X-(wa+wb)/2;c.font='italic 19px '+MATHF;c.fillText(a,x0,BY+BH/2);if(b){c.font='14px '+SERIF+','+FONT;c.fillText(b,x0+wa,BY+BH/2+5)}return wa+wb};
  [[q.K,COL.eK,.60,'K','','#14663d'],[q.Kr||0,COL.eK,.25,'K','棒','#14663d',1],[q.Ug,COL.eU,.45,'U','g',COL.eU],[q.Us,COL.eU,.22,'U','k',COL.eU,1]].forEach(g=>{if(!(g[0]>1e-9))return;const w=W(g[0]);if(w>=.6){c.fillStyle=fade(g[1],g[2]);c.fillRect(x,BY,w,BH);c.strokeStyle=g[1];c.lineWidth=1.3;if(g[6])c.setLineDash([3,2]);c.strokeRect(x,BY,w,BH);c.setLineDash([])}if(w>(g[4]==='棒'?36:26))T(g[3],g[4],x+w/2,g[5]);x+=w});
  c.strokeStyle=COL.eE;c.lineWidth=3;c.beginPath();c.moveTo(xE,BY-5);c.lineTo(xE,BY+BH+5);c.stroke();T('E','',xE+13,COL.eE);c.restore()};
 window.__f=i=>{const f=FR[i],q=s.o.engine.sample(s.D,f.t),[X,Y,Z,rx,ry,rz]=f.key,cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
  const R=[[cy*cz,sx*sy*cz-cx*sz,cx*sy*cz+sx*sz],[cy*sz,sx*sy*sz+cx*cz,cx*sy*sz-sx*cz],[-sy,sx*cy,cx*cy]],k=360/Math.tan(FOV/2);
  const proj=(x,y,z)=>{const d=[x-X,-z-Y,y-Z],l=[0,1,2].map(j=>R[0][j]*d[0]+R[1][j]*d[1]+R[2][j]*d[2]);return {x:640+l[0]/-l[2]*k,y:360-l[1]/-l[2]*k}};
  const e=proj(q.x,q.y,q.z);window.__err=Math.max(window.__err||0,Math.hypot(e.x-f.c[0],e.y-f.c[1]));
  c.clearRect(0,0,1280,720);drawVectors(c,q,null,true,proj,.15);bar(q);
  const p=show[i];if(window.__k!==p.join()){window.__k=p.join();o.querySelector('.ph').textContent=p[0];o.querySelector('.fm').innerHTML=tex(p[1])}const u=o.querySelector('.fx').getBoundingClientRect();return [u.left,u.top,f.c[0],f.c[1]]};return [N,seg.length]}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1280,'height':720});g.goto('file://'+page);g.wait_for_timeout(900)
    print(g.evaluate(SETUP,[m,FR,G['fps'],math.radians(44 if G.get('pov') else 30)]));g.wait_for_timeout(300);hit=[]
    for i in only:
        r=g.evaluate('__f(%d)'%i)
        if 80<r[2]<1200 and (r[3]<112 if G.get('pov') else r[3]>562):hit.append(i)
        g.screenshot(path=f'{out}/{i:05d}.png',omit_background=True)
    print('位置のずれ px',round(g.evaluate('__err'),2),'下の行と小球が重なるコマ',len(hit),hit[:8]);b.close()
