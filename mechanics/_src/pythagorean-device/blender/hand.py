"""小球をつまむ右手の形を作る。hand(op)：op＝0 つまんでいる、1 放して開いた。
座標：小球の中心が原点。+z＝親指の側、-z＝人さし指・中指の側、+y＝手首の側（m）。指の骨を太さのちがう棒でつなぎ、なめらかに溶け合わせて 1 つの面にする。"""
import numpy as np
from skimage import measure
R=.15
# それぞれの指：[(位置, 太さ), …] を付け根から指先へ。つまんでいる形と、開いた形
SHUT=dict(
 thumb=[((.10,.98,.02),.105),((.13,.66,.23),.082),((.07,.33,.30),.062),((.02,.02,.212),.050)],
 index=[((.17,.74,-.10),.070),((.13,.46,-.36),.056),((.08,.18,-.33),.048),((.04,-.03,-.205),.042)],
 middle=[((.03,.78,-.13),.071),((-.02,.48,-.41),.057),((-.05,.17,-.37),.049),((-.06,-.05,-.205),.043)],
 ring=[((-.11,.78,-.12),.067),((-.17,.50,-.40),.054),((-.18,.22,-.44),.047),((-.17,.02,-.34),.041)],
 little=[((-.23,.77,-.08),.058),((-.29,.55,-.32),.046),((-.31,.34,-.38),.040),((-.30,.17,-.32),.035)])
OPEN=dict(
 thumb=[((.10,.98,.02),.105),((.15,.70,.28),.082),((.14,.40,.46),.062),((.12,.10,.52),.050)],
 index=[((.17,.74,-.10),.070),((.17,.46,-.42),.056),((.16,.16,-.52),.048),((.15,-.08,-.52),.042)],
 middle=[((.03,.78,-.13),.071),((.0,.46,-.48),.057),((-.01,.12,-.58),.049),((-.01,-.14,-.57),.043)],
 ring=[((-.11,.78,-.12),.067),((-.16,.48,-.47),.054),((-.18,.17,-.58),.047),((-.19,-.05,-.58),.041)],
 little=[((-.23,.77,-.08),.058),((-.30,.52,-.38),.046),((-.34,.27,-.48),.040),((-.36,.08,-.50),.035)])
# やせて見えないように、付け根ほど太くする（千葉さん 2026-12-23）
FAT=dict(thumb=(1.50,1.72,1.88,1.80),index=(1.42,1.86,1.90,1.78),middle=(1.42,1.86,1.90,1.78),ring=(1.42,1.86,1.90,1.78),little=(1.36,1.90,1.95,1.85))
PF=1.55                                                    # 手のひらと手首
PALM=[((.10,.86,-.05),(.09,1.18,.01),.085,.100),((.0,.82,-.08),(.02,1.20,.0),.095,.105),((-.12,.82,-.07),(-.05,1.20,.0),.090,.100),((-.17,.88,-.05),(-.09,1.18,.0),.070,.090),((.03,1.15,.0),(.03,1.65,.02),.118,.112),((-.05,1.15,.0),(-.04,1.65,.02),.112,.108)]
def cone(P,a,b,ra,rb):
    a,b=np.array(a,np.float32),np.array(b,np.float32);d=b-a;t=np.clip(((P-a)@d)/float(d@d),0,1);return np.sqrt(((P-a-t[...,None]*d)**2).sum(-1))-(ra+(rb-ra)*t)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def place(L,n):
    """太くした分だけ、指どうしと小球から離す"""
    o=[]
    for i,((x,y,z),r) in enumerate(L):
        e=r*(FAT[n][i]-1);dx={'thumb':.0,'index':.085,'middle':.022,'ring':-.045,'little':-.120}[n]
        dx*=(.10,.75,1,1)[i];dy=(.07,.0,0,0)[i] if n!='thumb' else 0             # 付け根は手のひらの中へ入れて、出っ張らせない（千葉さん 2026-12-23）
        o.append(((x+dx,y+dy,z+(e if n=='thumb' else -e)*(1 if i==3 else .15 if i==0 else .7)),r))
    return o
def pts(op):return {n:[(tuple(np.array(p)*(1-op)+np.array(q)*op),r*fa) for (p,r),(q,_),fa in zip(place(SHUT[n],n),place(OPEN[n],n),FAT[n])] for n in SHUT}
def mesh(op,h=.0135):
    lo,hi=np.array([-.74,-.32,-.92]),np.array([.56,1.76,.88]);n=np.ceil((hi-lo)/h).astype(int);X=np.stack(np.meshgrid(*[lo[i]+h*np.arange(n[i]) for i in range(3)],indexing='ij'),-1).astype(np.float32)
    D=None
    for a,b,ra,rb in PALM:
        q=cone(X,a,b,ra*PF,rb*PF);D=q if D is None else smin(D,q,.07)
    F=pts(op)
    for k in('index','middle','ring','little','thumb'):
        f=None;P=F[k]
        for (p,ra),(q,rb) in zip(P,P[1:]):
            c=cone(X,p,q,ra,rb);f=c if f is None else np.minimum(f,c)           # 節がふくらまないように、そのままつなぐ
        D=smin(D,f,.10 if k=='thumb' else .085)
    # 小球には食いこませない
    D=np.maximum(D,R*1.0-np.sqrt((X**2).sum(-1)))
    v,t,_,_=measure.marching_cubes(D,0,spacing=(h,h,h));return v+lo,t[:,::-1]
def nails(op):
    """爪：(中心, 外向き, 指先の向き, 大きさ)。指の腹（小球の側）と反対の面に置く"""
    o=[];F=pts(op)
    for k in F:
        (p,r0),(q,r)=F[k][-2],F[k][-1];p,q=np.array(p),np.array(q);t=(q-p)/np.linalg.norm(q-p);s=np.array([0,0,1. if k=='thumb' else -1.]);n=s-t*(s@t);n/=np.linalg.norm(n);o.append((q-t*r*.05+n*r*.80,n,t,r))
    return o
