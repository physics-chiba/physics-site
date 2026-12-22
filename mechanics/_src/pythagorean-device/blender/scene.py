"""Blender（bpy 5.3）で装置を描く。動きは export.js の JSON を読んで置くだけ。
python scene.py <json> <出力フォルダ> [--engine CYCLES|EEVEE|WORKBENCH] [--samples 8] [--size 1280x720] [--frames 0,50,100 | --range a:b] [--motion]
もう描いたコマ（同じ名前の画像）は描き直さない。時刻と構図が同じコマは写す。小球の画面の位置は pos.json に書き出す。"""
import bpy,json,sys,os,math,time,shutil,argparse
from mathutils import Vector,Matrix
from bpy_extras.object_utils import world_to_camera_view
a=argparse.ArgumentParser();a.add_argument('js');a.add_argument('out');a.add_argument('--engine',default='CYCLES');a.add_argument('--samples',type=int,default=8);a.add_argument('--size',default='1280x720');a.add_argument('--frames');a.add_argument('--range');a.add_argument('--bounces',type=int,default=3);a.add_argument('--blur',action='store_true');a.add_argument('--posonly',action='store_true');a.add_argument('--limit',type=float,default=0)
A=a.parse_args();G=json.load(open(A.js));os.makedirs(A.out,exist_ok=True);W,H=map(int,A.size.split('x'));FR=G['frames'];M2=G['mode']==2;R=G['R'];FL=G['FL']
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
BALL=[mat('b%d'%i,c,.22,0,.6) for i,c in enumerate(['#f2a900','#8bc34a','#4fc3f7','#ef6f5e'])]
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
for b in G['boxes']:box(b['s'],b['c'],MT[b['mat']])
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
    B=[ball(m) for m in BALL];bob=ball(MT['bob']);g=ball(gh);g.location=V(G['ghost']);pv=V(G['pv']);st=cyl((0,0,0),(0,G['C']['Lp'],0),.012,MT['string'],8);q=G['rod'];Lr=G['C']['Lr'];w2=G['C']['w']
    def rf(b):
        bmesh.ops.create_cube(b,size=1);bmesh.ops.scale(b,vec=(2*w2,.2,Lr),verts=b.verts);bmesh.ops.translate(b,vec=(0,0,Lr/2),verts=b.verts)
    rod=link(prim('rod',rf,MT['rod'],.012),V((q['x'],q['y'],q['z'])));cyl((q['x'],q['y'],q['z']-.18),(q['x'],q['y'],q['z']+.18),.05,MT['rail'])
else:B=[ball(BALL[0])]
sg=G['spring'];tw=G['springTw'];L0=G['C']['L0'];n=9*20;SPR=[(i/n,.115*math.cos(i/20*2*math.pi),.115*math.sin(i/20*2*math.pi)) for i in range(n+1)];sc=curve('spring',[(0,0,0)]*(n+1),tw,MT['spring'],2);plate=box((.05,.27,.27),(0,0,0),MT['plate']);last=[None]
def spring(x):
    if last[0]==x:return
    last[0]=x;L=L0-x;x0=sg['x']+x+R+.05;pts=[(x0+tw+u*(L-2*tw),sg['y']+a,sg['z']+b) for u,a,b in SPR];sc.data.splines[0].points.foreach_set('co',[c for p in pts for c in(*V(p),1)]);sc.data.update_tag();plate.location=V((x0-.025,sg['y'],sg['z']))
# 点線（ジャンプの道すじ・最初の高さ）
def dash(pts,r,on=.13,off=.1):
    L=0;P=[Vector(p) for p in pts];cum=[0]
    for i in range(1,len(P)):cum.append(cum[-1]+(P[i]-P[i-1]).length)
    def at(s):
        i=max(1,next((k for k in range(1,len(P)) if cum[k]>=s),len(P)-1));return P[i-1].lerp(P[i],(s-cum[i-1])/max(1e-9,cum[i]-cum[i-1]))
    s=0
    while s<cum[-1]:cyl(at(s),at(min(cum[-1],s+on)),r,MT['line'],8);s+=on+off
if not M2:dash(G['arc'],.011);dash([(-.35,G['h0'],-.55),(G['x1'],G['h0'],-.55)],.008,.2,.16)
else:g0=G['ghost'];dash([(g0[0]-.4,g0[1],0),(1.4,g0[1],0)],.009)
# カメラ
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);C.objects.link(cam);S.camera=cam;cd.sensor_fit='VERTICAL';cd.angle=math.radians(30);cd.clip_end=300;S.render.resolution_x=W;S.render.resolution_y=H
sm=lambda x:(lambda u:u*u*(3-2*u))(max(0,min(1,x)))
fps=G['fps'];n0=next(i for i,f in enumerate(FR) if f['t']>0);nE=next(i for i,f in enumerate(FR) if f['t']>=G['tEnd']-1e-9)
OV=dict(az=-20,el=12,t=(11.0,1.3,.6),d=30) if not M2 else dict(az=-20,el=12,t=(7.0,.9,.6),d=27)
slow=[f['slow'] for f in FR];k=int(fps*.45);SL=[sum(slow[max(0,i-k):i+k+1])/(2*k+1) for i in range(len(FR))]
def camera(i):
    f=FR[i];w=sm((i-(n0-.5*fps))/(1.5*fps));u=i/len(FR)
    az=OV['az']*(1-w)+(-30+16*math.sin(u*2*math.pi))*w;el=OV['el']*(1-w)+(13+3*math.sin(u*4*math.pi))*w;d=math.exp(math.log(OV['d'])*(1-w)+math.log(9.2)*w);F=f['f'];t=[OV['t'][j]*(1-w)+(F[0],F[1]*.75+.55,F[2])[j]*w for j in range(3)]
    if M2 and SL[i]>0:
        s=sm(SL[i]*1.6);q=G['rod'];az=az*(1-s)+(-14)*s;el=el*(1-s)+7*s;d=d*(1-s)+6.0*s;t=[t[j]*(1-s)+(q['x'],.62,q['z'])[j]*s for j in range(3)]
    if i>nE-.8*fps:                                      # 最後は少し引いて、最初の高さと見くらべる
        s=sm((i-(nE-.8*fps))/(2.2*fps));d=d*(1-s)+(11.5 if not M2 else 11)*s;t=[t[j]*(1-s)+((2.4,2.3,.2) if not M2 else (.2,1.7,.2))[j]*s for j in range(3)];az=az*(1-s)-20*s
    A_,E_=math.radians(az),math.radians(el);D=Vector((math.sin(A_)*math.cos(E_),math.sin(E_),math.cos(A_)*math.cos(E_)));p=Vector(t)+D*d;cam.location=V(p);cam.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler();return d
def pose(i):
    f=FR[i]
    if M2:
        for o,p in zip(B,f['b']):o.location=V(p)
        bob.location=V((*f['P'],0));d=bob.location-pv;st.location=pv+d.normalized()*(G['C']['Lp']-R)/2;st.scale=(1,1,(G['C']['Lp']-R)/G['C']['Lp']);st.rotation_quaternion=d.to_track_quat('Z','Y');rod.rotation_euler=(0,f['psi'],0)
    else:B[0].location=V((f['x'],f['y'],f['z']))
    spring(f['xs']);return camera(i)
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
pos={};T0=time.time();n=0;key={};prev=None
for i in range(len(FR)):
    pose(i);bpy.context.view_layer.update();f=FR[i];P=lambda p:(lambda q:[round(q.x*W,2),round((1-q.y)*H,2)])(world_to_camera_view(S,cam,V(p)));pos[i]=dict(c=P((f['x'],f['y'],f['z'])),up=P((f['x'],f['y']+R,f['z'])),v=P((f['x']+f['vx']*.05,f['y']+f['vy']*.05,f['z']+f['vz']*.05)),key=[round(x,5) for x in (*cam.location,*cam.rotation_euler,f['t'])])
json.dump(pos,open(os.path.join(A.out,'pos.json'),'w'))
if A.posonly:sys.exit()
for i in idx:
    fn=os.path.join(A.out,'%05d.png'%i)
    if os.path.exists(fn):prev=i;continue
    if A.limit and time.time()-T0>A.limit:break
    if prev is not None and pos[prev]['key']==pos[i]['key']:shutil.copy(os.path.join(A.out,'%05d.png'%prev),fn);prev=i;continue
    pose(i);r.filepath=fn[:-4]+'_tmp.png';t=time.time();bpy.ops.render.render(write_still=True);os.replace(r.filepath,fn);n+=1;prev=i;print('FRAME',i,round(time.time()-t,2),'s',flush=True)
print('DONE',n,'枚',round(time.time()-T0,1),'s',flush=True);os._exit(0)
