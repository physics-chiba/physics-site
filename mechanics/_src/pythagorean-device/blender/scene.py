"""Blender（bpy 5.3）で装置を描く。動きは export.js の JSON を読んで置くだけ。
python scene.py <json> <出力フォルダ> [--engine CYCLES|EEVEE|WORKBENCH] [--samples 8] [--size 1280x720] [--frames 0,50,100 | --range a:b] [--motion]
もう描いたコマ（同じ名前の画像）は描き直さない。時刻と構図が同じコマは写す。小球の画面の位置は pos.json に書き出す。"""
import bpy,json,sys,os,math,time,shutil,argparse
from mathutils import Vector,Matrix
from bpy_extras.object_utils import world_to_camera_view
a=argparse.ArgumentParser();a.add_argument('js');a.add_argument('out');a.add_argument('--engine',default='CYCLES');a.add_argument('--samples',type=int,default=8);a.add_argument('--size',default='1280x720');a.add_argument('--frames');a.add_argument('--range');a.add_argument('--bounces',type=int,default=3);a.add_argument('--blur',action='store_true');a.add_argument('--posonly',action='store_true');a.add_argument('--nohand',action='store_true');a.add_argument('--fov',type=float,default=0);a.add_argument('--zoom',type=float,default=1);a.add_argument('--limit',type=float,default=0)
A=a.parse_args();G=json.load(open(A.js));A.nohand=A.nohand or bool(G.get('pov'));os.makedirs(A.out,exist_ok=True);W,H=map(int,A.size.split('x'));FR=G['frames'];M2=G['mode']==2;R=G['R'];FL=G['FL']
V=lambda p:Vector((p[0],-p[2],p[1]))                      # 3D 版（y が上）→ Blender（z が上）
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
def lin(h): 
    h=h.lstrip('#');f=lambda c:c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4;return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mat(n,c,r=.5,m=0,coat=0,bump=None):
    q=bpy.data.materials.new(n);q.use_nodes=True;q.diffuse_color=lin(c);b=next(x for x in q.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if coat:b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if bump:                                              # 木目
        N=q.node_tree;t=N.nodes.new('ShaderNodeTexNoise');mp=N.nodes.new('ShaderNodeMapping');tc=N.nodes.new('ShaderNodeTexCoord');rm=N.nodes.new('ShaderNodeMix');rm.data_type='RGBA';mp.inputs['Scale'].default_value=bump[1];t.inputs['Scale'].default_value=3;t.inputs['Detail'].default_value=3
        N.links.new(tc.outputs['Object'],mp.inputs[0]);N.links.new(mp.outputs[0],t.inputs['Vector']);N.links.new(t.outputs['Fac'],rm.inputs[0]);rm.inputs[6].default_value=lin(c);rm.inputs[7].default_value=lin(bump[0]);N.links.new(rm.outputs[2],b.inputs['Base Color'])
    return q
MT={'rail':mat('rail','#3c4753',.28,.75),'tie':mat('tie','#c79a62',.55,bump=('#94683a',(3,3,18))),'post':mat('post','#d9b98c',.5,bump=('#b98d58',(14,14,1.2))),'block':mat('block','#dfd9cd',.75),'wall':mat('wall','#8d97a3',.6),'plate':mat('plate','#eef0f2',.4),'spring':mat('spring','#59636f',.25,.85),'floor':mat('floor','#c6d2d9',.7),'rod':mat('rod','#a5642f',.4,coat=.4,bump=('#6f3c18',(10,10,1))),'bob':mat('bob','#4b6178',.22,.55),'string':mat('string','#5d4835',.8),'line':mat('line','#6d7681',.9)}
BALL=[mat('b%d'%i,c,.22,0,.6) for i,c in enumerate(['#f2a900','#8bc34a','#ef6f5e'])]
gh=mat('ghost','#4b6178',.5);next(x for x in gh.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Alpha'].default_value=.22
def obj(n,me,m,p=(0,0,0)):
    o=bpy.data.objects.new(n,me);C.objects.link(o);o.location=p
    if m:me.materials.append(m)
    return o
def curve(n,pts,r,m,res=3):
    c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(pts)-1);s.points.foreach_set('co',[x for p in pts for x in(*V(p),1)]);o=obj(n,c,m);return o
import bmesh
def prim(n,f,m,bev=0):
    me=bpy.data.meshes.new(n);b=bmesh.new();f(b)
    if bev:bmesh.ops.bevel(b,geom=b.edges[:],offset=bev,segments=2,affect='EDGES')
    b.to_mesh(me);b.free()
    if m:me.materials.append(m)
    return me
def link(me,p,mx=None):
    o=bpy.data.objects.new(me.name,me);C.objects.link(o)
    if mx is not None:o.matrix_world=mx
    else:o.location=p
    return o
def box(s,c,m,bev=.012):
    def f(b):
        bmesh.ops.create_cube(b,size=1);bmesh.ops.scale(b,vec=(s[0],s[2],s[1]),verts=b.verts)
    return link(prim('box',f,m,min(bev,min(s)*.3)),V(c))
def cyl(p,q,r,m,sg=20):
    p,q=V(p),V(q);L=(q-p).length
    me=prim('cyl',lambda b:bmesh.ops.create_cone(b,cap_ends=True,segments=sg,radius1=r,radius2=r,depth=L),m);me.shade_smooth();o=link(me,(p+q)/2);o.rotation_mode='QUATERNION';o.rotation_quaternion=(q-p).to_track_quat('Z','Y');return o
def ball(m,r=R):
    me=prim('ball',lambda b:bmesh.ops.create_uvsphere(b,u_segments=48,v_segments=32,radius=r),m);me.shade_smooth();return link(me,(0,0,0))
for t in G['tubes']:curve('rail',t['pts'],t['r'],MT['rail'])
def tf(b):
    bmesh.ops.create_cube(b,size=1);bmesh.ops.scale(b,vec=(.045,.27,.026),verts=b.verts)
tie=prim('tie',tf,MT['tie'],.005)
for q in G['ties']:
    x,z,y=V(q['t']),V(q['u']),V(q['b']);mx=Matrix((x,y,z)).transposed().to_4x4();mx.translation=V(q['p']);link(tie,None,mx)
for p in G['posts']:cyl((p['x'],p['y0'],p['z']),(p['x'],p['y1'],p['z']),p['r'],MT['post'])
for b in G['boxes']:box(b['s'],b['c'],MT[b['mat']]).rotation_euler=(0,b.get('rot',0),0)
# 床と背景：奥でなめらかに立ち上がる 1 枚の面（写真のスタジオと同じ形）
prof=[(30,0)]+[(-9,0)]+[(-9-9*math.sin(k*math.pi/36),9-9*math.cos(k*math.pi/36)) for k in range(1,19)]+[(-18,60)]
fm=bpy.data.meshes.new('floor');fm.from_pydata([(x,-z,y+FL) for x in(-90,130) for z,y in prof],[],[(k,k+1,k+1+len(prof),k+len(prof)) for k in range(len(prof)-1)]);fm.shade_smooth();fo=obj('floor',fm,MT['floor'])
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;N=w.node_tree;bg=N.nodes['Background'];tc=N.nodes.new('ShaderNodeTexCoord');sp=N.nodes.new('ShaderNodeSeparateXYZ');cr=N.nodes.new('ShaderNodeValToRGB');N.links.new(tc.outputs['Generated'],sp.inputs[0]);N.links.new(sp.outputs[2],cr.inputs[0]);N.links.new(cr.outputs[0],bg.inputs[0])
e=cr.color_ramp.elements;e[0].position=0;e[0].color=lin('#d8cdbb');e[1].position=.5;e[1].color=lin('#9dbbd8');bg.inputs[1].default_value=.42
def light(t,p,to,en,size,c):
    l=bpy.data.lights.new('l',t);l.energy=en;l.color=lin(c)[:3];o=bpy.data.objects.new('l',l);C.objects.link(o);o.location=V(p);o.rotation_euler=(V(to)-V(p)).to_track_quat('-Z','Y').to_euler()
    if t=='AREA':l.size=size
    else:l.angle=size
light('SUN',(-6,13,9),(0,0,0),4.2,math.radians(3),'#ffe9c8')
# 動くもの
arr=lambda k:[tuple(V(p)) for p in k]
if M2:
    B=[ball(m) for m in BALL];bob=ball(MT['bob']);g0b=ball(gh);g0b.location=V(G['ghost']);pv=V(G['pv']);st=cyl((0,0,0),(0,G['C']['Lp'],0),.012,MT['string'],8);q=G['rod'];Lr=G['C']['Lr'];w2=G['C']['w']
    def rf(b):
        bmesh.ops.create_cube(b,size=1);bmesh.ops.scale(b,vec=(2*w2,.2,Lr),verts=b.verts);bmesh.ops.translate(b,vec=(0,0,Lr/2),verts=b.verts)
    rod=link(prim('rod',rf,MT['rod'],.012),V((q['x'],q['y'],q['z'])));cyl((q['x'],q['y'],q['z']-.18),(q['x'],q['y'],q['z']+.18),.05,MT['rail'])
else:B=[ball(BALL[0])]
sg=G['spring'];tw=G['springTw'];L0=G['C']['L0'];n=9*20;SPR=[(i/n,.115*math.cos(i/20*2*math.pi),.115*math.sin(i/20*2*math.pi)) for i in range(n+1)];sc=curve('spring',[(0,0,0)]*(n+1),tw,MT['spring'],2);plate=box((.05,.27,.27),(0,0,0),MT['plate']);last=[None]
def spring(x):
    if last[0]==x:return
    last[0]=x;L=L0-x;x0=x+R+.05;ga=sg.get('ga',0);cg,sn=math.cos(ga),math.sin(ga);pt=lambda a,b,c:(sg['x']+a*cg+b*sn,sg['y']-a*sn+b*cg,sg['z']+c);pts=[pt(x0+tw+u*(L-2*tw),a,b) for u,a,b in SPR];sc.data.splines[0].points.foreach_set('co',[c for p in pts for c in(*V(p),1)]);sc.data.update_tag();plate.location=V(pt(x0-.025,0,0));plate.rotation_euler=(0,ga,0)
# 点線（ジャンプの道すじ・最初の高さ）
def dash(pts,r,on=.13,off=.1):
    L=0;P=[Vector(p) for p in pts];cum=[0]
    for i in range(1,len(P)):cum.append(cum[-1]+(P[i]-P[i-1]).length)
    def at(s):
        i=max(1,next((k for k in range(1,len(P)) if cum[k]>=s),len(P)-1));return P[i-1].lerp(P[i],(s-cum[i-1])/max(1e-9,cum[i]-cum[i-1]))
    s=0
    while s<cum[-1]:cyl(at(s),at(min(cum[-1],s+on)),r,MT['line'],8);s+=on+off
# 最高点の高さの線：はじめは出さない（答えが先に見えるため）。戻ってきて止まるところで、うっすら出す。振り子の最初の位置の影と、ジャンプの点線は出さない（千葉さん 2026-12-24）
if not M2:dash([(-.35,G['h0'],-.55),(G['x1'],G['h0'],-.55)],.008,.2,.16)
else:g0=G['ghost'];dash([(g0[0]-.4,g0[1],0),(1.4,g0[1],0)],.009)
LN=[o for o in C.objects if o.type=='MESH' and MT['line'].name in [m.name for m in o.data.materials if m]];LA=next(x for x in MT['line'].node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Alpha'];g0b_=None
def lineA(i):return round(.8*sm((FR[i]['t']-(G['tEnd']-.45))/.45),3)
# カメラ
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);C.objects.link(cam);S.camera=cam;cd.sensor_fit='VERTICAL';cd.angle=math.radians(30);cd.clip_end=300;S.render.resolution_x=W;S.render.resolution_y=H
# カメラ：はじめに全体を見せてから寄り、止まったあとで動き出す。あとは小球を追う（34_camera.js。宙返りと振り子のあいだは止まる）。
# 向きも、止まっているあいだは変えない。寄る距離は、第 5 回の 9.2 m の 1.1 倍（千葉さん 2026-12-23）
sm=lambda x:(lambda u:u*u*(3-2*u))(max(0,min(1,x)))
fps=G['fps'];n0=next(i for i,f in enumerate(FR) if f['t']>0);nE=next(i for i,f in enumerate(FR) if f['t']>=G['tEnd']-1e-9)
OV=dict(t=(G['x1']/2,1.3,.3),d=36) if not M2 else dict(t=(6.6,1.2,.6),d=27)
FD=9.2*1.1*(1.08 if M2 else 1.16);AZ0=-20;xs=[f['c']['x'] for f in FR];hx=max(f['c']['x'] for f in FR if f['tag'].startswith(('loop','hill')));xm=max(xs)
g=[sm((x-hx)/(xm-hx)) for x in xs]                       # 宙返りより右にいる間だけ、カメラの位置に合わせて少し向きを変える（止まる所で変化も 0 になる）
def camera(i):
    c=FR[i]['c'];w=(lambda u:u*u*u*(u*(6*u-15)+10))(max(0,min(1,(i-.4*fps)/(n0-.7*fps))));az=AZ0-8*g[i];el=12+0*w;d=math.exp(math.log(OV['d'])*(1-w)+math.log(FD)*w)
    d/=A.zoom;t=[OV['t'][j]*(1-w)+(c['x'],c['y']+.1,c['z'])[j]*w for j in range(3)]
    A_,E_=math.radians(az),math.radians(el);D=Vector((math.sin(A_)*math.cos(E_),math.sin(E_),math.cos(A_)*math.cos(E_)));p=Vector(t)+D*d;cam.location=V(p);cam.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler();return d
# 小球の後ろから追うカメラ：主役の位置と進む向きをならして、その後ろ・少し上・少し手前に置く。上はいつも真上（宙返りでも画面を回さない＝酔いにくいように）。
# ばねで折り返したところで、反対側（帰りの後ろ）に切りかえる
if G.get('pov'):
    # 見る向きが変わるので、床の端の向こうも床と同じ色にする（カメラから見える色だけ。照明は変えない）
    out=next(n for n in w.node_tree.nodes if n.type=='OUTPUT_WORLD');lp=w.node_tree.nodes.new('ShaderNodeLightPath');b2=w.node_tree.nodes.new('ShaderNodeBackground');mxw=w.node_tree.nodes.new('ShaderNodeMixShader');b2.inputs[0].default_value=(.66,.655,.615,1)
    N_l=w.node_tree.links;N_l.new(lp.outputs['Is Camera Ray'],mxw.inputs[0]);N_l.new(bg.outputs[0],mxw.inputs[1]);N_l.new(b2.outputs[0],mxw.inputs[2]);N_l.new(mxw.outputs[0],out.inputs[0])
    cd.angle=math.radians(44);PT=[Vector((f['x'],f['y'],f['z'])) for f in FR]
    iT=max(range(len(FR)),key=lambda i:FR[i]['xs'])
    def gs(L,i,sg,lo,hi):
        a=Vector((0,0,0));w=0
        for j in range(-int(3*sg),int(3*sg)+1):
            k=max(lo,min(hi,i+j));g_=math.exp(-j*j/2/sg/sg);a+=L[k]*g_;w+=g_
        return a/w
    N_=len(FR);PV=[None]*N_
    for lo,hi,sx in((0,iT,1),(iT+1,N_-1,-1)):
        P1=[gs(PT,i,.42*fps,lo,hi) for i in range(lo,hi+1)];n_=len(P1);DR=[]
        for i in range(n_):
            d_=P1[min(n_-1,i+3)]-P1[max(0,i-3)];d_.x=sx*max(.25,abs(d_.x));d_.y=max(-abs(d_.x),min(abs(d_.x),d_.y));d_.z=0;DR.append(d_.normalized())
        for i in range(n_):
            d_=gs(DR,i,.45*fps,0,n_-1).normalized();up_=0 if sx>0 else 1-sm(i/(1.8*fps));c_=P1[i]-d_*3.0+Vector((0,.95+.75*up_,1.15+1.0*up_));PV[lo+i]=(c_,P1[i]+d_*1.6+Vector((0,.05,0)))
    def camera(i):
        c_,t_=PV[i];cam.location=V(c_);cam.rotation_euler=(V(t_)-V(c_)).to_track_quat('-Z','Y').to_euler();return 3
def pose(i):
    f=FR[i]
    a_=lineA(i);LA.default_value=a_
    for o in LN:o.hide_render=a_<=0
    if M2:
        for o,p in zip(B,f['b']):o.location=V(p)
        bob.location=V((*f['P'],0));g0b.hide_render=True;d=bob.location-pv;st.location=pv+d.normalized()*(G['C']['Lp']-R)/2;st.scale=(1,1,(G['C']['Lp']-R)/G['C']['Lp']);st.rotation_quaternion=d.to_track_quat('Z','Y');rod.rotation_euler=(0,f['psi'],0)
    else:B[0].location=V((f['x'],f['y'],f['z']))
    if not A.nohand:
        h=handpose(i);rootH.location=(0,0,0) if h is None else V(h[0]);rootH.rotation_quaternion=HR.to_quaternion();k=None if h is None else round(h[1]*8)
        if h is not None and not POS:hmesh(h[1])
        for o in rootH.children:
            o.visible_shadow=False                                  # 手の影は出さない（手だけの影がこわく見えるため）
            if not o.name.startswith(('hand','nail')):o.hide_render=h is None
        for kk,L in HO.items():
            for o in L:o.hide_render=kk!=k
        if M2 and i<n0 and h is None:h=(None,0,Vector((G['pv'][0],G['pv'][1]-G['C']['Lp'],0)),0)
        if h is not None and h[2] is not None:
            if M2:bob.location=V(h[2]);g0b.hide_render=True;d=bob.location-pv;st.location=pv+d.normalized()*(G['C']['Lp']-R)/2;st.rotation_quaternion=d.to_track_quat('Z','Y')
            else:B[0].location=V(h[2])
        if not M2:B[0].hide_render=i<n0 and h is None
    spring(f['xs']);return camera(i)
# 手：はじめに物体をつまんで運んできて（振り子は引き上げて）、手を放したところから運動が始まる。形は hand.py
HT=dict(come=.25,grab=1.5,lift=2.7)                        # 秒：手が現れる・つかむ（モード 2）・出発点に着く
def lerp(a,b,u):return Vector(a)*(1-u)+Vector(b)*u
if not A.nohand:
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import hand
    skin=mat('skin','#d99a78',.46,0,.12);nail=mat('nail','#eab8a2',.25,0,.5);cuff=mat('cuff','#f1f3f5',.7);slv=mat('sleeve','#2f4a6d',.75)
    b_=next(x for x in skin.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b_.inputs['Subsurface Weight'].default_value=.12;b_.inputs['Subsurface Radius'].default_value=(.10,.04,.02)
    rootH=bpy.data.objects.new('hand',None);C.objects.link(rootH);rootH.rotation_mode='QUATERNION';HO={}
    def par(o):o.parent=rootH;return o
    def hmesh(op):
        k=round(op*8)
        if k in HO:return HO[k]
        v,f=hand.mesh(k/8);me=bpy.data.meshes.new('hand%d'%k);me.from_pydata([tuple(V(p)) for p in v],[],f.tolist());me.materials.append(skin);me.shade_smooth();o=par(bpy.data.objects.new('hand',me));C.objects.link(o);md=o.modifiers.new('s','SMOOTH');md.factor=.5;md.iterations=14
        L=[o]
        for q,n,t,rr in hand.nails(k/8):
            nm=prim('nail',lambda b:(bmesh.ops.create_uvsphere(b,u_segments=20,v_segments=12,radius=1),bmesh.ops.scale(b,vec=(rr*.62,rr*.95,rr*.22),verts=b.verts)),nail);nm.shade_smooth();x=V(np_(q));N_=V(np_(n)).normalized();T_=V(np_(t)).normalized();B_=T_.cross(N_);mx=Matrix((B_,T_,N_)).transposed().to_4x4();mx.translation=x;z=link(nm,None,mx);z.parent=rootH;L.append(z)
        HO[k]=L;return L
    np_=lambda a:tuple(float(x) for x in a)
    for p0,p1,ra,rb,m in(((0,1.56,.02),(0,1.70,.02),.252,.265,cuff),((0,1.66,.02),(-.05,9.0,.05),.305,.74,slv)):
        me=prim('cuff',lambda b:bmesh.ops.create_cone(b,cap_ends=True,segments=40,radius1=ra,radius2=rb,depth=(V(p1)-V(p0)).length),m,.012);me.shade_smooth();o=link(me,(V(p0)+V(p1))/2);o.rotation_mode='QUATERNION';o.rotation_quaternion=(V(p1)-V(p0)).to_track_quat('Z','Y');o.parent=rootH
    def frame(wd,th):                                      # 手首の向き wd・親指の向き th から、手の向きを作る
        y=Vector(wd).normalized();z=(Vector(th)-y*Vector(th).dot(y)).normalized();x=y.cross(z);return Matrix((V(x),V(y),V(z))).transposed()@Matrix((V((1,0,0)),V((0,1,0)),V((0,0,1)))).transposed().inverted()
    HR=frame((-.42,.90,-.10),(-.62,0,.78)) if not M2 else frame((-.34,.94,-.08),(-.55,-.1,.83))
    AW=Vector((-.45,1.0,-.35)).normalized() if not M2 else Vector((-.8,.6,-.35)).normalized()     # 引き上げていく向き
def handpose(i):
    """(手の位置, 開き, 物体の位置, 振り子の角) を返す。物体の位置が None なら計算どおり"""
    t=i/fps;tr=n0/fps;f=FR[i];o=(f['x'],f['y'],f['z']) if not M2 else (*f['P'],0)
    if t<HT['come']:return None
    if t<tr:
        if not M2:
            p=lerp((FR[0]['x']-4.5,FR[0]['y']+8.0,-.7),o,sm((t-HT['come'])/(HT['lift']-HT['come'])));return p,0,p,None
        th0=FR[0]['th'];g=HT['grab'];th=th0*sm((t-g-.15)/(HT['lift']-g-.15));pv_=G['pv'];Lp=G['C']['Lp'];b=Vector((pv_[0]+Lp*math.sin(th),pv_[1]-Lp*math.cos(th),0))
        u=sm((t-HT['come'])/(g-HT['come']));return b+AW*9*(1-u),1-sm((t-g+.15)/.3),b,th
    s0=FR[0];q=Vector((s0['x'],s0['y'],s0['z'])) if not M2 else Vector((*s0['P'],0));d=t-tr;op=sm(d/.30)
    if d>2.0:return None
    return q+AW*4.6*sm((d-.16)/1.5),op,None,None
# 描き方
E=A.engine;r=S.render;r.image_settings.file_format='PNG';r.image_settings.compression=15;r.use_persistent_data=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Punchy';S.view_settings.exposure=.55
if E=='CYCLES':
    r.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=A.samples;c.use_adaptive_sampling=False;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_prefilter='FAST';c.max_bounces=A.bounces;c.diffuse_bounces=min(2,A.bounces);c.glossy_bounces=2;c.transmission_bounces=0;c.transparent_max_bounces=3;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4
    try:c.denoising_quality='BALANCED'
    except Exception as x:print(x)
elif E=='EEVEE':r.engine='BLENDER_EEVEE';S.eevee.taa_render_samples=A.samples
else:
    r.engine='BLENDER_WORKBENCH';sh=S.display.shading;sh.light='STUDIO';sh.color_type='MATERIAL';sh.show_shadows=True;sh.show_cavity=True
idx=list(range(len(FR)))
if A.frames:idx=[int(x) for x in A.frames.split(',')]
if A.range:x,y=A.range.split(':');idx=idx[int(x):int(y)]
POS=True;pos={};T0=time.time();n=0;key={};prev=None
for i in range(len(FR)):
    pose(i);bpy.context.view_layer.update();f=FR[i];P=lambda p:(lambda q:[round(q.x*W,2),round((1-q.y)*H,2)])(world_to_camera_view(S,cam,V(p)));pos[i]=dict(c=P((f['x'],f['y'],f['z'])),up=P((f['x'],f['y']+R,f['z'])),v=P((f['x']+f['vx']*.05,f['y']+f['vy']*.05,f['z']+f['vz']*.05)),key=[round(x,5) for x in (*cam.location,*cam.rotation_euler,f['t'],lineA(i),*((lambda h:(9,9,9,9) if h is None else (*(h[0] or (8,8,8)),h[1]))(handpose(i)) if not A.nohand else ()))])
json.dump(pos,open(os.path.join(A.out,'pos.json'),'w'))
POS=False
if A.posonly:sys.exit()
for i in idx:
    fn=os.path.join(A.out,'%05d.png'%i)
    if os.path.exists(fn):prev=i;continue
    if A.limit and time.time()-T0>A.limit:break
    if prev is not None and pos[prev]['key']==pos[i]['key']:shutil.copy(os.path.join(A.out,'%05d.png'%prev),fn);prev=i;continue
    pose(i);r.filepath=fn[:-4]+'_tmp.png';t=time.time();bpy.ops.render.render(write_still=True);os.replace(r.filepath,fn);n+=1;prev=i;print('FRAME',i,round(time.time()-t,2),'s',flush=True)
print('DONE',n,'枚',round(time.time()-T0,1),'s',flush=True);os._exit(0)
