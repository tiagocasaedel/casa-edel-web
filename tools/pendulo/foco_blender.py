import bpy, math, sys
from mathutils import Vector
S=int(sys.argv[1]); PCT=int(sys.argv[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def mat(n,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def lathe(n,pts,m,seg=128,smooth=True):
    v=[];f=[]
    for r,z in pts:
        for i in range(seg):
            a=2*math.pi*i/seg; v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(pts)-1):
        for i in range(seg):
            k=(i+1)%seg; f.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.update()
    o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); me.materials.append(m)
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    if smooth: bpy.ops.object.shade_auto_smooth(angle=0.6)
    o.select_set(False); return o
def tube(n,pts,r,m,cyc=False):
    c=bpy.data.curves.new(n,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True
    s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=cyc
    for p,q in zip(s.points,pts): p.co=(*q,1)
    o=bpy.data.objects.new(n,c); sc.collection.objects.link(o); c.materials.append(m); return o
# vidrio: perfil exterior (r,z), largo y apenas panzón
def prof(t):  # bezier por puntos
    return t
P=[(0,0),(.42,.03),(.78,.17),(1.04,.42),(1.18,.8),(1.24,1.3),(1.24,2.1),(1.19,3.0),(1.09,3.9),(.96,4.7),(.82,5.4),(.72,5.95),(.68,6.4),(.68,6.75)]
def cat(P,n=10):
    o=[]
    Q=[(-P[1][0],P[1][1])]+P+[(P[-1][0],P[-1][1]+.3)]
    for i in range(1,len(Q)-2):
        for j in range(n):
            t=j/n;a,b,c,d=Q[i-1:i+3]
            o.append(tuple(.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t**3) for k in(0,1)))
    o.append(P[-1]); o[0]=(0,0); return [(max(r,0),z) for r,z in o]
out=cat(P); th=.045
inn=[(max(r-th,0),z+th*max(0,1-r/1.0)) for r,z in out]
glass=mat('g',Base_Color=(1,.97,.93,1),Roughness=0,IOR=1.45,Transmission_Weight=1)
lathe('glass',out+[ (inn[-1][0],inn[-1][1]) ]+inn[::-1],glass)
# rayo
bolt=mat('b',Base_Color=(1,.42,.05,1),Roughness=.3); b=bolt.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(1,.36,.03,1); b.inputs['Emission Strength'].default_value=1.0
B=[(.20,4.75),(-.56,2.62),(-.03,2.62),(-.30,.72),(.58,3.12),(.06,3.12),(.50,4.75)]
me=bpy.data.meshes.new('bolt'); d=.07
n=len(B); me.from_pydata([(x,-d,z) for x,z in B]+[(x,d,z) for x,z in B],[],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)])
o=bpy.data.objects.new('bolt',me); sc.collection.objects.link(o); me.materials.append(bolt)
bv=o.modifiers.new('b','BEVEL'); bv.width=.05; bv.segments=4
o.rotation_euler[2]=math.radians(-10)
core=mat('co',Base_Color=(1,.8,.4,1)); k=core.node_tree.nodes['Principled BSDF']; k.inputs['Emission Color'].default_value=(1,.78,.32,1); k.inputs['Emission Strength'].default_value=1.0
cx=sum(p[0] for p in B)/7
CB=[(.13,4.62),(-.40,2.74),(.12,2.74),(-.10,1.66),(.42,3.0),(-.06,3.0),(.36,4.62)]
brass=mat('br',Base_Color=(.83,.55,.24,1),Metallic=1,Roughness=.24)
steel=mat('st',Base_Color=(.75,.72,.68,1),Metallic=1,Roughness=.2)
tube('w1',[(-.17,0,6.6),(-.17,0,5.6),(.27,0,5.1),(.33,0,4.72)],.022,steel)
tube('w2',[(.17,.05,6.6),(.17,.05,5.5),(.40,.05,5.0),(.40,.02,4.72)],.022,steel)
lathe('stem',[(0,5.35),(.1,5.38),(.17,5.5),(.2,5.8),(.3,6.3),(.5,6.7),(0,6.7)],glass)
# casquillo y portalámparas
lathe('cap',[(.66,6.55),(.74,6.55),(.76,6.6),(.76,6.9),(.7,6.95),(.7,7.0)],brass)
blk=mat('k',Base_Color=(.012,.013,.02,1),Roughness=.22,Coat_Weight=.6,Coat_Roughness=.08)
pts=[(.7,6.86),(.93,6.86),(.97,6.9),(.97,7.12),(.93,7.17)]
z=7.17
for i in range(7): pts+=[(.93,z+.02),(.87,z+.055),(.87,z+.085),(.93,z+.12)]; z+=.14
pts+=[(.93,z+.25),(.90,z+.36),(.78,z+.47),(.5,z+.55),(.34,z+.57)]; zt=z+.57
lathe('sock',pts,blk)
lathe('nut',[(.0,zt-.02),(.36,zt-.02),(.38,zt+.02),(.38,zt+.2),(.34,zt+.25),(.2,zt+.28),(.17,zt+.55),(.13,zt+.6),(0,zt+.6)],brass)
print('top',zt+.6)
# luces
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.42,.6,1); w.node_tree.nodes['Background'].inputs[1].default_value=.12
def area(loc,sx,sy,e,c,tgt=(0,0,4)):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=c
    o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-7,-3.5,5),1.3,9,300,(1,1,1)); area((7.5,-1.5,4.5),.7,9,200,(.8,.88,1)); area((-2.5,-6,13),2.5,1.5,420,(1,.95,.9))
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
H=9.3; W=2.8
cam.lens=135; cam.sensor_fit='VERTICAL'; cam.sensor_height=36; D=H/(36/135)
co.location=(0,-D,H/2-.1); co.rotation_euler=(math.pi/2,0,0)
r=sc.render; r.resolution_y=1700; r.resolution_x=int(1700*W/H); r.resolution_percentage=PCT
r.engine='CYCLES'; c=sc.cycles; c.samples=S; c.use_denoising=True; c.film_transparent_glass=True; c.film_transparent_roughness=.1; r.film_transparent=True
c.max_bounces=16; c.transmission_bounces=16; c.transparent_max_bounces=16; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=6
sc.view_settings.view_transform='Standard'
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='8'
r.filepath='/home/claude/foco/o.png'; bpy.ops.render.render(write_still=True)
