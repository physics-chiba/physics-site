"""ページの 3D 版で使う手を書き出す：python hand_web.py ../src/38_hand.js
形は hand.py と同じ（あらい網）。つまんだ形の頂点と、開いた形までの動きだけを持ち、ページの中で間をつなぐ。"""
import sys,json,base64,numpy as np
sys.path.insert(0,__file__.rsplit('/',1)[0] if '/' in __file__ else '.');import hand
v,f=hand.mesh(0,.034);A,B=hand.pts(0),hand.pts(1);W=np.zeros(len(v));D=np.zeros_like(v)
def seg(p,q,r,s):
    p,q=np.array(p),np.array(q);d=q-p;t=np.clip((v-p)@d/(d@d),0,1);return np.linalg.norm(v-p-t[:,None]*d,axis=1)-(r+(s-r)*t),t
def add(d,m):
    global D,W
    w=np.exp(-np.maximum(d,-.05)/.018);W=W+w;D=D+w[:,None]*m
for k in A:
    for i in range(3):
        d,t=seg(A[k][i][0],A[k][i+1][0],A[k][i][1],A[k][i+1][1]);m0=np.array(B[k][i][0])-A[k][i][0];m1=np.array(B[k][i+1][0])-A[k][i+1][0];add(d,m0+(m1-m0)*t[:,None])
for a,b,ra,rb in hand.PALM:add(seg(a,b,ra*hand.PF,rb*hand.PF)[0],np.zeros(3))
D/=W[:,None]
# 動画と同じように、面をならす
E=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);E=np.concatenate([E,E[:,::-1]]);C=np.bincount(E[:,0],minlength=len(v))[:,None]
for _ in range(4):v=v*.5+.5*np.stack([np.bincount(E[:,0],v[E[:,1],k],len(v)) for k in range(3)],1)/C
q=lambda a:base64.b64encode(np.round(a*10000).astype('<i2').tobytes()).decode()
assert len(v)<65536 and np.abs(v).max()<3.2
N=[[[round(float(x),4) for x in np.concatenate([c,n,t,[r]])] for c,n,t,r in hand.nails(o)] for o in(0,1)]
# 人さし指でちょんと押す手
pv,pf=hand.mesh('point',.036);E=np.concatenate([pf[:,[0,1]],pf[:,[1,2]],pf[:,[2,0]]]);E=np.concatenate([E,E[:,::-1]]);C=np.bincount(E[:,0],minlength=len(pv))[:,None]
for _ in range(4):pv=pv*.5+.5*np.stack([np.bincount(E[:,0],pv[E[:,1],k],len(pv)) for k in range(3)],1)/C
PN=[[round(float(x),4) for x in np.concatenate([c,n,t,[r]])] for c,n,t,r in hand.nails('point')]
PT=dict(v=q(pv),f=base64.b64encode(pf.astype('<u2').tobytes()).decode(),nails=PN)
open(sys.argv[1],'w').write('/* 物体を放す手の形（blender/hand_web.py が作る。直接直さない） */\nvar HANDSHAPE='+json.dumps(dict(v=q(v),d=q(D),f=base64.b64encode(f.astype('<u2').tobytes()).decode(),nails=N,pt=PT),separators=(',',':'))+';\n')
print(len(v),len(f))
