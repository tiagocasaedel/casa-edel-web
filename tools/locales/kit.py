exec(open('base.py').read())
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
LIT = sys.argv[1]=='on'; S=int(sys.argv[2]); PCT=int(sys.argv[3])
random.seed(7)
# ---------- letras en relieve: se dibujan, se calcan y se extruyen ----------
def txt_mask(t,wght,wdth,shear=0,px=260,track=0):
    f=ImageFont.truetype('archivo.ttf',px); f.set_variation_by_axes([wght,wdth]); x=60; W=int(sum(f.getlength(c)+track for c in t))+320; im=Image.new('L',(W,int(px*1.6)),0); d=ImageDraw.Draw(im)
    for c in t: d.text((x,int(px*.12)),c,255,font=f); x+=f.getlength(c)+track
    a=np.array(im)
    if shear:
        h,w=a.shape; a=cv2.warpAffine(a,np.float32([[1,-shear,shear*h*.8],[0,1,0]]),(w+int(shear*h),h))
    return a
def logo_mask(kind):   # EDEL del cartel original, sacado del logo
    i=np.array(Image.open('/home/claude/casa-edel-web/img/intro-logo.png').convert('RGBA').crop((330,100,1100,296))).astype(int); r,g,b,al=[i[...,k] for k in range(4)]
    m=((al>120)&(r>130)&(g<90)&(b<90)) if kind=='cara' else (al>120); m=(m*255).astype(np.uint8)
    n,l,st_,_=cv2.connectedComponentsWithStats(m); mx=st_[1:,4].max(); [m.__setitem__(l==k,0) for k in range(1,n) if st_[k,4]<mx*.3 or st_[k,0]<2]
    return cv2.GaussianBlur(cv2.resize(m,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC),(0,0),3)
def fit(mask,w):
    ys,xs=np.where(mask>127); return w*(ys.max()-ys.min())/(xs.max()-xs.min())
def relief(mask,M,s0,z0,height,depth,m,off=0,bev=.006,ref=None):   # M: funcion pared (s,z,d)->xyz ; ref: caja de referencia
    _,b=cv2.threshold(mask,127,255,0); b=cv2.copyMakeBorder(b,4,4,4,4,cv2.BORDER_CONSTANT); cs,_=cv2.findContours(b,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    if ref is None: ys,xs=np.where(b>0); ref=(xs.min(),ys.min(),xs.max(),ys.max())
    k=height/(ref[3]-ref[1]); cu=bpy.data.curves.new('l','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=depth/2; cu.bevel_depth=bev; cu.bevel_resolution=2
    for c in cs:
        if cv2.contourArea(c)<60: continue
        p=cv2.approxPolyDP(c,1.1,True)[:,0,:]; sp=cu.splines.new('POLY'); sp.points.add(len(p)-1); sp.use_cyclic_u=True
        for q,(x,y) in zip(sp.points,p): q.co=((x-ref[0])*k,(ref[3]-y)*k,0,1)
    o=bpy.data.objects.new('l',cu); sc.collection.objects.link(o); cu.materials.append(m); A,B_,C_=Vector(M(s0,z0,off+depth/2)),Vector(M(s0+1,z0,off+depth/2)),Vector(M(s0,z0+1,off+depth/2)); X=B_-A; Y_=C_-A; Z=X.cross(Y_)
    from mathutils import Matrix
    o.matrix_world=Matrix(((X.x,Y_.x,Z.x,A.x),(X.y,Y_.y,Z.y,A.y),(X.z,Y_.z,Z.z,A.z),(0,0,0,1))); return ref,(ref[2]-ref[0])*k
# ---------- paredes ----------
def wall(o,ang):  # origen y direccion; normal hacia afuera = derecha de la direccion girada
    ox,oy=o; c,s=math.cos(ang),math.sin(ang); nx,ny=s,-c
    return lambda a,z,d=0: (ox+c*a+nx*d, oy+s*a+ny*d, z)
def hexa(M,s0,s1,z0,z1,d0,d1,m,uv=True,bev=0):
    v=[M(s,z,d) for d in (d1,d0) for z in (z0,z1) for s in (s0,s1)]
    f=[(0,1,3,2),(5,4,6,7),(1,5,7,3),(4,0,2,6),(2,3,7,6),(4,5,1,0)]
    me=bpy.data.meshes.new('h'); me.from_pydata(v,[],f); o=bpy.data.objects.new('h',me); sc.collection.objects.link(o); me.materials.append(m)
    if uv:
        u=me.uv_layers.new(); P=[(s,z,d) for d in (d1,d0) for z in (z0,z1) for s in (s0,s1)]
        for i,ff in enumerate(f):
            for j,vi in enumerate(ff): s,z,d=P[vi]; u.data[i*4+j].uv=(s,z) if i<2 else ((d+s0,z) if i<4 else (s,d))
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    return o
def openwall(M,s0,s1,z0,z1,ops,m,t=.3):   # pared con huecos
    X=sorted({s0,s1,*[a for o in ops for a in o[:2]]}); Z=sorted({z0,z1,*[a for o in ops for a in o[2:4]]})
    for a,b in zip(X,X[1:]):
        for c,d in zip(Z,Z[1:]):
            if any(o[0]<=a and b<=o[1] and o[2]<=c and d<=o[3] for o in ops): continue
            hexa(M,a,b,c,d,-t,0,m)
def frame(M,s0,s1,z0,z1,w,m,d0=-.12,d1=.06):
    hexa(M,s0-w,s1+w,z1,z1+w,d0,d1,m); hexa(M,s0-w,s1+w,z0-w,z0,d0,d1+.04,m); hexa(M,s0-w,s0,z0,z1,d0,d1,m); hexa(M,s1,s1+w,z0,z1,d0,d1,m)
def quad(p,m,th=.02):
    me=bpy.data.meshes.new('q'); me.from_pydata([tuple(x) for x in p],[],[tuple(range(len(p)))]); o=bpy.data.objects.new('q',me); sc.collection.objects.link(o); me.materials.append(m); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; return o
def light(kind,loc,e,c,size=.3,tgt=None,ang=70,sy=None):
    l=bpy.data.lights.new('x',kind); l.energy=e; l.color=c
    if kind=='SPOT': l.spot_size=math.radians(ang); l.spot_blend=.8; l.shadow_soft_size=size
    elif kind=='AREA': l.shape='RECTANGLE'; l.size=size; l.size_y=sy or size
    else: l.shadow_soft_size=size
    o=bpy.data.objects.new('x',l); sc.collection.objects.link(o); o.location=loc
    if tgt is not None: o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
def tex(n,build,**k):
    m=mat(n,**k); t=m.node_tree; build(t,t.nodes['Principled BSDF']); return m
def bricks(c1,c2,mo,w,h,ms=.012,off=.5,bump=.25,noise=.25):
    def f(t,b):
        u=t.nodes.new('ShaderNodeUVMap'); br=t.nodes.new('ShaderNodeTexBrick'); br.offset=off; br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=w; br.inputs['Row Height'].default_value=h; br.inputs['Mortar Size'].default_value=ms; br.inputs['Color1'].default_value=(*c1,1); br.inputs['Color2'].default_value=(*c2,1); br.inputs['Mortar'].default_value=(*mo,1)
        t.links.new(u.outputs[0],br.inputs['Vector']); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.7; n.inputs['Detail'].default_value=6; mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=noise
        t.links.new(u.outputs[0],n.inputs['Vector']); r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.7; t.links.new(n.outputs[0],r.inputs[0]); t.links.new(br.outputs[0],mx.inputs[6]); t.links.new(r.outputs[0],mx.inputs[7]); t.links.new(mx.outputs[2],b.inputs['Base Color'])
        bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02; bp.invert=True; t.links.new(br.outputs[1],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
    return f
def plaster(c,st=.12):
    def f(t,b):
        co=t.nodes.new('ShaderNodeTexCoord'); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.1; n.inputs['Detail'].default_value=9; t.links.new(co.outputs['Object'],n.inputs[0]); r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72; r.color_ramp.elements[0].color=(*[v*(1-st) for v in c],1); r.color_ramp.elements[1].color=(*c,1); t.links.new(n.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],b.inputs['Base Color'])
        n2=t.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=60; t.links.new(co.outputs['Object'],n2.inputs[0]); bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.08; bp.inputs['Distance'].default_value=.01; t.links.new(n2.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
    return f
PRODC=[(.62,.03,.02),(.03,.07,.35),(.75,.72,.66),(.8,.42,.04),(.05,.28,.12),(.12,.12,.14),(.7,.68,.62),(.35,.05,.05)]
PM=[mat('p%d'%i,Base_Color=(*c,1),Roughness=.45) for i,c in enumerate(PRODC)]
WOOD=mat('wood',Base_Color=(.42,.36,.28,1),Roughness=.6); INW=mat('inw',Base_Color=(.62,.57,.48,1),Roughness=.9)
def shop(M,s0,s1,z0,z1,depth=2.4,e=130,shelves=None):   # interior con estanterias y mercaderia
    hexa(M,s0,s1,z0,z1,-depth-.1,-depth,INW); hexa(M,s0,s1,z0-.1,z0,-depth,-.3,WOOD); hexa(M,s0,s1,z1,z1+.1,-depth,-.3,INW); hexa(M,s0-.08,s0,z0,z1,-depth,-.3,INW); hexa(M,s1,s1+.08,z0,z1,-depth,-.3,INW)
    n=shelves or max(3,int((z1-z0)/.42)); hz=(z1-z0)/n
    for i in range(n):
        z=z0+i*hz; hexa(M,s0+.05,s1-.05,z,z+.03,-depth,-depth+.5,WOOD); s=s0+.1
        while s<s1-.25:
            w=random.uniform(.12,.34); h=random.uniform(.35,.85)*hz
            if random.random()<.88: hexa(M,s,s+w,z+.03,z+.03+h,-depth+.05,-depth+random.uniform(.3,.46),random.choice(PM))
            s+=w+random.uniform(.01,.05)
    if LIT:
        a=Vector(M((s0+s1)/2,z1-.06,-depth*.45)); light('AREA',a,e*.24*(s1-s0)/3,(1,.8,.56),size=(s1-s0)*.8,sy=.5,tgt=a+Vector((0,0,-1)))
GL=mat('gl',Base_Color=(.9,.95,1,1),Roughness=.02,IOR=1.45,Transmission_Weight=1); GL.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.28
BULB=emi(mat('bulb',Base_Color=(1,.8,.5,1)),(1,.62,.26),16) if LIT else mat('bulb',Base_Color=(.5,.45,.38,1),Roughness=.2)
WIRE=mat('wire',Base_Color=(.02,.02,.025,1),Roughness=.6); BR=bpy.data.meshes.new('bl')
import bmesh
bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=12,v_segments=8,radius=.055); bm.to_mesh(BR); BR.materials.append(BULB); [setattr(p,'use_smooth',True) for p in BR.polygons]
def garland(a,b,n,sag=.22):   # guirnalda de lamparitas
    a,b=Vector(a),Vector(b); P=[]
    for i in range(n*3+1): t=i/(n*3); P.append(tuple(a.lerp(b,t)+Vector((0,0,-sag*4*t*(1-t)))))
    curve('g',P,.011,WIRE,poly=True)
    for i in range(n): q=Vector(P[i*3+1]); o=bpy.data.objects.new('b',BR); sc.collection.objects.link(o); o.location=q-Vector((0,0,.075))
def poly(pts,z0,z1,m,uv=1):
    n=len(pts); me=bpy.data.meshes.new('s'); me.from_pydata([(x,y,z1) for x,y in pts]+[(x,y,z0) for x,y in pts],[],[tuple(range(n))]+[(i+n,(i+1)%n+n,(i+1)%n,i) for i in range(n)]+[tuple(range(2*n-1,n-1,-1))]); o=bpy.data.objects.new('s',me); sc.collection.objects.link(o); me.materials.append(m); u=me.uv_layers.new()
    for p in me.polygons:
        for li in p.loop_indices: v=me.vertices[me.loops[li].vertex_index].co; u.data[li].uv=(v.x,v.y)
    return o
def finish(target,dist,az,el,W,H,ortho_w,out,lens=95,ty=0):
    world((.16,.22,.45),.34 if not LIT else .26)
    sun=bpy.data.lights.new('m','SUN'); sun.energy=.5; sun.color=(.5,.64,1); sun.angle=.05; so=bpy.data.objects.new('m',sun); sc.collection.objects.link(so); so.rotation_euler=(math.radians(48),0,math.radians(38))
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; T=Vector(target); a,e=math.radians(az),math.radians(el)
    dist=ortho_w*lens/36; co.location=T+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*dist; co.rotation_euler=(T-co.location).to_track_quat('-Z','Y').to_euler(); cam.lens=lens; cam.sensor_width=36; cam.shift_y=ty; cam.clip_end=500
    r=sc.render; r.resolution_x=W; r.resolution_y=H; r.resolution_percentage=PCT; r.engine='CYCLES'; c=sc.cycles; c.samples=S; c.use_denoising=True; c.max_bounces=8; c.sample_clamp_indirect=6; r.film_transparent=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.35 if LIT else .55
    r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.filepath=out; bpy.ops.render.render(write_still=True)
