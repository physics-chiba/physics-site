import bpy, math, json, sys
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
OUT = sys.argv[sys.argv.index('--')+1]
TEST = '--test' in sys.argv
G=9.8; TH=math.radians(15); L=3.0; S0=0.15; R=0.12; BOX=0.24
FLOOR=3.6; FPS=30
sn,cs=math.sin(TH),math.cos(TH)
H=L*sn; XB=L*cs
d=Vector((cs,0,-sn)); n=Vector((sn,0,cs)); top=Vector((0,0,H))
aB=G*sn; aR=5/7*G*sn
def s_of(a,t):
    tb=math.sqrt(2*(L-S0)/a)
    if t<=tb: return S0+0.5*a*t*t, False
    return L+a*tb*(t-tb), True
tBox=math.sqrt(2*(L-S0)/aB); tBall=math.sqrt(2*(L-S0)/aR)
TEND=tBall+0.45
def pose(a,t,hgt):
    s,fl=s_of(a,max(t,0))
    if not fl: return top+d*s+n*hgt, s, False
    return Vector((XB+(s-L),0,hgt)), s, True

# ---- clean scene
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.device='CPU'
sc.cycles.samples=16; sc.cycles.use_denoising=True
sc.render.resolution_x=960; sc.render.resolution_y=540
sc.render.fps=FPS
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True
w.node_tree.nodes['Background'].inputs[0].default_value=(0.80,0.85,0.92,1)
w.node_tree.nodes['Background'].inputs[1].default_value=0.9

def mat(name,rgb,rough=0.5):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1); b.inputs['Roughness'].default_value=rough
    return m
def srgb(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((x+0.055)/1.055)**2.4 if x>0.04045 else x/12.92 for x in c)

# ---- slope (wedge prism)
import bmesh
me=bpy.data.meshes.new('wedge'); bm=bmesh.new()
W=0.62
vs=[bm.verts.new(v) for v in [(0,-W,0),(XB,-W,0),(0,-W,H),(0,W,0),(XB,W,0),(0,W,H)]]
for f in [(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(0,2,5,3)]: bm.faces.new([vs[i] for i in f])
bm.normal_update(); bm.to_mesh(me); bm.free()
wedge=bpy.data.objects.new('wedge',me); sc.collection.objects.link(wedge)
wedge.data.materials.append(mat('wood',srgb('d9c7a6'),0.7))
# floor
bpy.ops.mesh.primitive_plane_add(size=1,location=(XB/2+FLOOR/2-0.6,0,0))
fl=bpy.context.object; fl.scale=(80,80,1); fl.data.materials.append(mat('floor',srgb('eef0f2'),0.8))
# lane lines on slope + floor, finish line at bottom
lm=mat('line',srgb('5b6470'),0.6); fm=mat('finish',srgb('d6453d'),0.5)
for y in (-0.6,0,0.6):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object
    o.scale=(L,0.012,0.004); o.rotation_euler=(0,TH,0)
    o.location=top+d*(L/2)+n*0.002+Vector((0,y,0)); o.data.materials.append(lm)
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object
    o.scale=(FLOOR,0.012,0.004); o.location=(XB+FLOOR/2,y,0.002); o.data.materials.append(lm)
bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object
o.scale=(0.03,1.24,0.006); o.location=(XB+0.015,0,0.003); o.data.materials.append(fm)

# ---- ball with beach-ball pattern (object coords)
bpy.ops.mesh.primitive_uv_sphere_add(radius=R,segments=64,ring_count=32)
ball=bpy.context.object; bpy.ops.object.shade_smooth()
m=bpy.data.materials.new('ball'); m.use_nodes=True; nt=m.node_tree
tc=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ')
mul=nt.nodes.new('ShaderNodeMath'); mul.operation='MULTIPLY'
gt=nt.nodes.new('ShaderNodeMath'); gt.operation='GREATER_THAN'; gt.inputs[1].default_value=0
mix=nt.nodes.new('ShaderNodeMix'); mix.data_type='RGBA'
mix.inputs['A'].default_value=(*srgb('f4f1ea'),1); mix.inputs['B'].default_value=(*srgb('e2622e'),1)
nt.links.new(tc.outputs['Object'],sep.inputs[0]); nt.links.new(sep.outputs['X'],mul.inputs[0])
nt.links.new(sep.outputs['Z'],mul.inputs[1]); nt.links.new(mul.outputs[0],gt.inputs[0])
nt.links.new(gt.outputs[0],mix.inputs['Factor'])
bs=nt.nodes['Principled BSDF']; nt.links.new(mix.outputs['Result'],bs.inputs['Base Color'])
bs.inputs['Roughness'].default_value=0.35
ball.data.materials.append(m); ball.location.y=-0.3
# ---- box
bpy.ops.mesh.primitive_cube_add(size=BOX); box=bpy.context.object
bv=bpy.data.objects  # noqa
bpy.ops.object.modifier_add(type='BEVEL'); box.modifiers[0].width=0.012; box.modifiers[0].segments=3
box.data.materials.append(mat('box',srgb('3a72c9'),0.45))

# ---- light & camera
sun=bpy.data.lights.new('sun','SUN'); sun.energy=3.2; sun.angle=math.radians(6)
so=bpy.data.objects.new('sun',sun); sc.collection.objects.link(so)
so.rotation_euler=(math.radians(40),math.radians(-15),math.radians(-35))
cam=bpy.data.cameras.new('cam'); cam.lens=32
co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
def aim(loc,tgt):
    co.location=loc; dirv=Vector(tgt)-Vector(loc)
    co.rotation_euler=dirv.to_track_quat('-Z','Y').to_euler()

# ---- timeline: shot1 real time (wide), shot2 1/3 slow close-up of the ball
frames=[]
HOLD=15
n1=int(round(TEND*FPS))
for i in range(HOLD+n1+1): frames.append(('wide',max(0,(i-HOLD)/FPS)))
for i in range(12): frames.append(('wide',TEND))
SL0,SL1=1.0,TEND
n2=int(round((SL1-SL0)*FPS*3))
for i in range(n2+1): frames.append(('close',SL0+i/(FPS*3)))
for i in range(15): frames.append(('close',SL1))
if TEST: frames=[frames[0], frames[HOLD+n1]]

done_keys={}
sc.cycles.max_bounces=4; sc.cycles.diffuse_bounces=2; sc.cycles.glossy_bounces=2; sc.cycles.transparent_max_bounces=2
meta={'fps':FPS,'tBox':tBox,'tBall':tBall,'theta':15,'frames':[]}
for k,(shot,t) in enumerate(frames):
    pb,sb,flb=pose(aB,t,BOX/2); pr,sr,flr=pose(aR,t,R)
    box.location=pb+Vector((0,0.3,0)); box.rotation_euler=(0,0 if flb else TH,0)
    ball.location=pr+Vector((0,-0.3,0)); ball.rotation_euler=(0,sr/R,0)
    u=(k/(len(frames)-1))
    if shot=='wide':
        aim(Vector((2.2+0.5*u, -5.0, 1.45)), Vector((2.45+0.4*u,0,0.62)))
    else:
        bx=ball.location.x
        bz=ball.location.z
        aim(Vector((bx+0.15,-1.55,bz+0.30)), Vector((bx+0.05,-0.3,bz+0.03)))
    bpy.context.view_layer.update()
    def px(p):
        v=world_to_camera_view(sc,co,p); return [v.x*960,(1-v.y)*540,v.z]
    meta['frames'].append({'shot':shot,'t':t,'ball':px(ball.location+Vector((0,0,R+0.05))),
        'box':px(box.location+Vector((0,0,BOX/2+0.05))),'slow':shot=='close'})
    import os, shutil
    fp=f'{OUT}/f{k:04d}.png'
    key=(shot,round(t,6))
    if key in done_keys: shutil.copy(done_keys[key],fp)
    elif not os.path.exists(fp):
        sc.render.filepath=fp; bpy.ops.render.render(write_still=True)
    done_keys[key]=fp
    print('frame',k,len(frames),flush=True)
json.dump(meta,open(f'{OUT}/meta.json','w'))
