import bpy, math, sys, random
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def mat(n,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def emi(m,c,s):
    b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=s; return m
def curve(n,pts,r,m,poly=False,cyc=False):
    c=bpy.data.curves.new(n,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.resolution_u=24; c.use_fill_caps=True
    if poly:
        s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=cyc
        for p,q in zip(s.points,pts): p.co=(*q,1)
    else:
        s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.order_u=4; s.use_endpoint_u=True
        for p,q in zip(s.points,pts): p.co=(*q,1)
    o=bpy.data.objects.new(n,c); sc.collection.objects.link(o); c.materials.append(m); return o
def area(loc,sx,sy,e,c,tgt):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=c
    o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def world(c,s):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*c,1); b.inputs[1].default_value=s
def catcher():
    bpy.ops.mesh.primitive_plane_add(size=80); o=bpy.context.object; o.is_shadow_catcher=True; return o
def render(W,H,ppu,S,out):   # vista desde arriba (z), ortográfica
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
    cam.type='ORTHO'; cam.ortho_scale=max(W,H); co.location=(W/2,H/2,30); r=sc.render; r.resolution_x=int(W*ppu); r.resolution_y=int(H*ppu)
    r.engine='CYCLES'; c=sc.cycles; c.samples=S; c.use_denoising=True; r.film_transparent=True; sc.view_settings.view_transform='Standard'
    r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.filepath=out; bpy.ops.render.render(write_still=True)
