"""モード 3 の装置を描く：python free.py <json> <出力フォルダ> [--size 1280x720] [--samples 8] [--frames 0,50 | --range a:b]
形と動きは free_export.py の JSON。文字・式・バーは入れない（千葉さん 2026-12-24：様子だけを見せる）。もう描いたコマは描き直さず、同じコマは写す。"""
import bpy,json,sys,os,math,time,shutil,argparse,bmesh
from mathutils import Vector,Matrix
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import hand
a=argparse.ArgumentParser();a.add_argument('js');a.add_argument('out');a.add_argument('--samples',type=int,default=8);a.add_argument('--size',default='1280x720');a.add_argument('--frames');a.add_argument('--range');A=a.parse_args()
G=json.load(open(A.js));FR=G['frames'];os.makedirs(A.out,exist_ok=True);W,H=map(int,A.size.split('x'))
C0=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))                 # 3D 版（y が上）→ Blender（z が上）。形はそのまま、置くときに回す
mx=lambda e:Matrix([[e[c*4+r] for c in range(4)] for r in range(4)])
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
def lin(h):
    h=h.lstrip('#');f=lambda c:c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4;return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mat(n,c,r=.5,m=0,coat=0,wood=None):
    q=bpy.data.materials.new(n);q.use_nodes=True;b=next(x for x in q.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if coat:b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if wood:                                              # 木目：縦（y）に長くのびた、むら
        N=q.node_tree;t=N.nodes.new('ShaderNodeTexNoise');mp=N.nodes.new('ShaderNodeMapping');tc=N.nodes.new('ShaderNodeTexCoord');rm=N.nodes.new('ShaderNodeMix');rm.data_type='RGBA';mp.inputs['Scale'].default_value=wood[1];t.inputs['Scale'].default_value=3;t.inputs['Detail'].default_value=3
        N.links.new(tc.outputs['Object'],mp.inputs[0]);N.links.new(mp.outputs[0],t.inputs['Vector']);N.links.new(t.outputs['Fac'],rm.inputs[0]);rm.inputs[6].default_value=lin(c);rm.inputs[7].default_value=lin(wood[0]);N.links.new(rm.outputs[2],b.inputs['Base Color'])
    return q
LOOK={'#36424e':('#3c4753',.28,.75,0,None),'#c08a4e':('#c9a06c',.45,0,.12,('#9c7346',(9,.9,9))),'#a8713a':('#a87a4a',.45,0,.12,('#7b5430',(9,.9,9))),'#7a4d27':('#74482a',.4,0,.3,('#4d2c15',(3,9,1))),'#c9a06a':('#d9b98c',.5,0,0,('#b98d58',(10,1,10))),'#9fd6f2':('#8fd2f5',.08,.05,.8,None),'#5a5148':('#5d4835',.8,0,0,None),'#d9d2c4':('#e6dfd0',.5,0,.1,None),'#e2a91c':('#e8ac1a',.18,.85,0,None),'#7d8893':('#74808c',.28,.8,0,None)}
MT=[]
for i,q in enumerate(G['mats']):
    k=LOOK.get(q['c']) if not q['stripe'] else None
    MT.append(mat('m%d'%i,*k) if k else mat('m%d'%i,q['c'] if not q['stripe'] else '#888888',.2,0,.6))
white=mat('stripe','#f3f0e8',.25,0,.5)
BC={0:'#3f7fb5',1:'#f2a900',2:'#8bc34a',3:'#e4573d',4:'#7b6bb5'}
st=[i for i,q in enumerate(G['mats']) if q['stripe']]                    # しま模様の球：出てくる順（五つの球 → 競走の球）
def order():
    o=[]
    for m in G['meshes']:
        if m['mat'] in st and m['mat'] not in o:o.append(m['mat'])
    return o
five=[i for i in order()];cols=(['#3f7fb5','#f2a900','#8bc34a','#e4573d','#7b6bb5','#f2a900'] if G['n']==1 else ['#f2a900','#3f7fb5','#f2a900','#8bc34a','#e4573d','#7b6bb5'])
for i,c in zip(five,cols):MT[i]=mat('ball%d'%i,c,.2,0,.6)
def mesh(n,g,m,insts=None,bev=0):
    v=g['v'];P=[(v[i],v[i+1],v[i+2]) for i in range(0,len(v),3)];f=g['f'];T=[(f[i],f[i+1],f[i+2]) for i in range(0,len(f),3)];VV=[];FF=[]
    for M in insts or [Matrix.Identity(4)]:
        b=len(VV);VV+=[tuple(M@Vector(p)) for p in P];FF+=[(x+b,y+b,z+b) for x,y,z in T]
    me=bpy.data.meshes.new(n);me.from_pydata(VV,[],FF);me.materials.append(m)
    if g['u']:
        me.materials.append(white);u=g['u']
        for p,t in zip(me.polygons,T):
            c=sum(u[k] for k in t)/3
            if c<.094 or .5<=c<.594:p.material_index=1
    b=bmesh.new();b.from_mesh(me);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-4);bmesh.ops.dissolve_limit(b,angle_limit=.01,verts=b.verts,edges=b.edges,delimit={'MATERIAL'}) if g['t']=='BoxGeometry' else None;b.to_mesh(me);b.free();me.shade_smooth();me.set_sharp_from_angle(angle=math.radians(38));o=bpy.data.objects.new(n,me);C.objects.link(o)
    if g['t']=='BoxGeometry':
        q=o.modifiers.new('b','BEVEL');q.width=.007;q.segments=2;q.limit_method='ANGLE';q.angle_limit=math.radians(50)
    return o
mov=set(G['mov']);OB={}
for i,m in enumerate(G['meshes']):
    ins=[mx(e) for e in m['inst']] if 'inst' in m else None;o=mesh('o%d'%i,m['g'],MT[m['mat']],ins);o.rotation_mode='QUATERNION';o.matrix_world=C0@mx(m['m0'])
    if i in mov:OB[i]=o
prof=[(40,0),(-13,0)]+[(-13-10*math.sin(k*math.pi/36),10-10*math.cos(k*math.pi/36)) for k in range(1,19)]+[(-23,70)]
fm=bpy.data.meshes.new('floor');fm.from_pydata([(x,-z,y) for x in(-90,130) for z,y in prof],[],[(k,k+1,k+1+len(prof),k+len(prof)) for k in range(len(prof)-1)]);fm.materials.append(mat('floor','#dfe6e9',.7));fm.shade_smooth();C.objects.link(bpy.data.objects.new('floor',fm))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;N=w.node_tree;bg=N.nodes['Background'];tc=N.nodes.new('ShaderNodeTexCoord');sp=N.nodes.new('ShaderNodeSeparateXYZ');cr=N.nodes.new('ShaderNodeValToRGB');N.links.new(tc.outputs['Generated'],sp.inputs[0]);N.links.new(sp.outputs[2],cr.inputs[0]);N.links.new(cr.outputs[0],bg.inputs[0])
e=cr.color_ramp.elements;e[0].position=0;e[0].color=lin('#d8cdbb');e[1].position=.5;e[1].color=lin('#9dbbd8');bg.inputs[1].default_value=.55
l=bpy.data.lights.new('sun','SUN');l.energy=4.2;l.angle=math.radians(3);l.color=lin('#ffe9c8')[:3];lo=bpy.data.objects.new('sun',l);C.objects.link(lo);V=lambda p:Vector((p[0],-p[2],p[1]));lo.rotation_euler=(V((0,0,0))-V((-6,13,9))).to_track_quat('-Z','Y').to_euler()
# 手
skin=mat('skin','#d99a78',.46,0,.12);nail=mat('nail','#eab8a2',.25,0,.5);cuff=mat('cuff','#f1f3f5',.7);slv=mat('sleeve','#2f4a6d',.75);b_=next(x for x in skin.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b_.inputs['Subsurface Weight'].default_value=.12;b_.inputs['Subsurface Radius'].default_value=(.10,.04,.02)
root=bpy.data.objects.new('hand',None);C.objects.link(root);HO={}
def hmesh(op):
    k=op if op=='pt' else round(op*8)
    if k in HO:return k
    h='point' if k=='pt' else k/8;v,f=hand.mesh(h);me=bpy.data.meshes.new('h');me.from_pydata([tuple(map(float,p)) for p in v],[],f.tolist());me.materials.append(skin);me.shade_smooth();o=bpy.data.objects.new('h',me);C.objects.link(o);o.parent=root;md=o.modifiers.new('s','SMOOTH');md.factor=.5;md.iterations=14;L=[o];ns=hand.nails(h)
    if k=='pt':ns=[min(ns,key=lambda q:q[0][1])]
    for q,n,t,r in ns:
        N_=Vector(map(float,n)).normalized();T_=Vector(map(float,t));T_=(T_-N_*T_.dot(N_)).normalized();B_=T_.cross(N_);bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=12,radius=1);bmesh.ops.scale(bm,vec=(r*.62,r*.95,r*.22),verts=bm.verts);me=bpy.data.meshes.new('n');bm.to_mesh(me);bm.free();me.materials.append(nail);me.shade_smooth();z=bpy.data.objects.new('n',me);C.objects.link(z);z.parent=root;M=Matrix((B_,T_,N_)).transposed().to_4x4();M.translation=Vector(map(float,q));z.matrix_local=M;L.append(z)
    HO[k]=L;return k
ARM=[]
for p0,p1,ra,rb,m in(((0,1.56,.02),(0,1.70,.02),.252,.265,cuff),((0,1.66,.02),(-.05,9.0,.05),.305,.74,slv)):
    p,q=Vector(p0),Vector(p1);bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=40,radius1=ra,radius2=rb,depth=(q-p).length);me=bpy.data.meshes.new('arm');bm.to_mesh(me);bm.free();me.materials.append(m);me.shade_smooth();me.set_sharp_from_angle(angle=.7);o=bpy.data.objects.new('arm',me);C.objects.link(o);o.parent=root;M=(q-p).to_track_quat('Z','Y').to_matrix().to_4x4();M.translation=(p+q)/2;o.matrix_local=M;ARM.append(o)
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);C.objects.link(cam);S.camera=cam;cd.sensor_fit='VERTICAL';cd.angle_y=math.radians(G['fov']);cd.clip_end=400
def pose(i):
    f=FR[i]
    for j,k in zip(G['mov'],f['k']):OB[j].matrix_world=C0@mx(k)
    cam.matrix_world=C0@mx(f['cam']);k=None
    if f['h']:k=hmesh(f['op']);root.matrix_world=C0@mx(f['h'])
    for o in ARM:o.hide_render=k is None;o.visible_shadow=False      # 手の影は出さない
    for kk,L in HO.items():
        for o in L:o.hide_render=kk!=k;o.visible_shadow=False
r=S.render;r.image_settings.file_format='PNG';r.image_settings.compression=15;r.use_persistent_data=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Punchy';S.view_settings.exposure=.98;r.resolution_x=W;r.resolution_y=H
r.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=A.samples;c.use_adaptive_sampling=False;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_prefilter='FAST';c.max_bounces=3;c.diffuse_bounces=2;c.glossy_bounces=2;c.transmission_bounces=0
try:c.denoising_quality='BALANCED'
except Exception:pass
ID=range(len(FR))
if A.frames:ID=[int(x) for x in A.frames.split(',')]
if A.range:x,y=A.range.split(':');ID=range(int(x),min(len(FR),int(y)))
fn=lambda i:os.path.join(A.out,'%05d.png'%i);n=0;t0=time.time()
for i in ID:
    if os.path.exists(fn(i)):continue
    if i>0 and os.path.exists(fn(i-1)) and all(FR[i][k]==FR[i-1][k] for k in('k','cam','h','op')):shutil.copy(fn(i-1),fn(i));continue
    pose(i);r.filepath=fn(i)[:-4]+'_tmp.png';bpy.ops.render.render(write_still=True);os.replace(r.filepath,fn(i));n+=1
    if n%20==1:print('FRAME',i,round((time.time()-t0)/n,2),flush=True)
print('DONE',n,'枚',round(time.time()-t0,1),'s',flush=True)
