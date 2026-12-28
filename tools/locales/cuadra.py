import sys
STAGE=int(sys.argv[1]); SAMP=sys.argv[2]; PC=sys.argv[3]; CAM=sys.argv[4]     # 0 todo apagado, 1 Express prendido, 2 los dos y la calle
sys.argv=['x','off',SAMP,PC]
exec(open('kit.py').read())
from mathutils import Matrix
def bulbs(on):
    global BULB,BR
    BULB=emi(mat('bulb',Base_Color=(1,.8,.5,1)),(1,.60,.24),17) if on else mat('bulb',Base_Color=(.5,.45,.38,1),Roughness=.2)
    BR=bpy.data.meshes.new('bl'); bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=12,v_segments=8,radius=.055); bm.to_mesh(BR); BR.materials.append(BULB); [setattr(p,'use_smooth',True) for p in BR.polygons]
def imgp(M,s,z,h,f,d=-.6):   # producto real en la vidriera
    im=bpy.data.images.load('/home/claude/casa-edel-web/img/portada/'+f); w=h*im.size[0]/im.size[1]
    me=bpy.data.meshes.new('i'); me.from_pydata([M(s-w/2,z,d),M(s+w/2,z,d),M(s+w/2,z+h,d),M(s-w/2,z+h,d)],[],[(0,1,2,3)]); u=me.uv_layers.new(); [setattr(u.data[i],'uv',c) for i,c in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    m=bpy.data.materials.new('im'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; n=t.nodes.new('ShaderNodeTexImage'); n.image=im; t.links.new(n.outputs[0],b.inputs['Base Color']); t.links.new(n.outputs[1],b.inputs['Alpha']); t.links.new(n.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.55 if LIT else 0; b.inputs['Roughness'].default_value=.5
    o=bpy.data.objects.new('i',me); sc.collection.objects.link(o); me.materials.append(m)
def cut(src,a,b):
    i=src.index(a); j=src.index(b,i); return src[:i]+src[j:]
C=open('central.py').read().replace("exec(open('kit.py').read())",""); C=cut(C,"# ---- vereda","# cartel de la calle"); C=C[:C.index("finish(")]
X=open('express.py').read().replace("exec(open('kit.py').read())",""); X=cut(X,"# vereda","garland("); X=X[:X.index("finish(")]
# ---- central
LIT=STAGE>=2; bulbs(LIT); exec(C); Fc,Lc,Rc,Ac,Bc,LLc=F,Lw,R,A,B0,LL
for s,f,h in ((1.75,'pendulo-cable.webp',1.15),(2.75,'pendulo-led.webp',.95),(3.75,'pendulo-disyuntor.webp',1.05),(4.75,'pendulo-pinza.webp',1.1),(5.8,'pendulo-termica.webp',1.0)): imgp(Fc,s,1.2,h,f,-.55)
imgp(Lc,LLc-1.55,1.2,1.1,'pendulo-llave.webp'); imgp(Lc,LLc-7.4,.85,1.3,'pendulo-cable.webp')
# ---- express, corrido por la misma vereda
before=set(sc.objects); LIT=STAGE>=1; bulbs(LIT); exec(X); Fe=F
for s,f,h in ((4.0,'pendulo-cable.webp',1.25),(5.6,'pendulo-led.webp',1.0),(7.1,'pendulo-disyuntor.webp',1.1)): imgp(Fe,s,.4,h,f,-.7)
bpy.context.view_layer.update(); GA=5.8; a0=Lc(-GA-9.4/2,0,.0); T=Matrix.Translation((a0[0],a0[1],0))@Matrix.Rotation(-math.pi/4,4,'Z')
for o in set(sc.objects)-before: o.matrix_world=T@o.matrix_world
# ================= la cuadra =================
LIT=STAGE>=2; W=Lc
dkw=lambda c,r=.85: tex('v',plaster(c,.28),Roughness=r); glass=mat('gd',Base_Color=(.01,.014,.025,1),Roughness=.06); wood=mat('wd',Base_Color=(.10,.05,.03,1),Roughness=.5); iron=mat('ir',Base_Color=(.02,.02,.024,1),Roughness=.45); trim=mat('tr',Base_Color=(.42,.40,.36,1),Roughness=.8); shut=mat('sh',Base_Color=(.22,.24,.25,1),Roughness=.5)
def door(M,s,w,h,m=wood): hexa(M,s,s+w,0.15,h,-.22,-.14,m); frame(M,s,s+w,.15,h,.09,trim,-.2,.03); hexa(M,s+w*.5-.012,s+w*.5+.012,.15,h,-.14,-.12,iron); [hexa(M,s+.12+k*w*.5,s+w*.5-.12+k*w*.5,z,z+.7,-.14,-.115,m,bev=.01) for k in (0,1) for z in (.4,1.35)]
def window(M,s,w,z,h,bars=False,sh=False):
    hexa(M,s,s+w,z,z+h,-.22,-.18,glass); frame(M,s,s+w,z,z+h,.08,trim,-.2,.04); hexa(M,s+w/2-.025,s+w/2+.025,z,z+h,-.18,-.12,trim); hexa(M,s-.15,s+w+.15,z-.14,z-.06,0,.14,trim)
    if sh: [hexa(M,s,s+w,z+i*.075,z+i*.075+.055,-.12,-.08,shut) for i in range(int(h/.075))]
    if bars: [hexa(M,s+i*.14,s+i*.14+.02,z,z+h,.03,.05,iron) for i in range(int(w/.14)+1)]; hexa(M,s,s+w,z+h*.5,z+h*.5+.025,.025,.055,iron)
def house(s0,w,h,c,kind,depth=9):
    M=lambda a,z,d=0:W(s0+a,z,d); m=dkw(c); ops=[]
    if kind=='casa': ops=[(w*.12,w*.12+1.5,1.0,2.6),(w*.5,w*.5+1.0,.15,2.6)]
    if kind=='dos': ops=[(.6,1.7,.15,2.6),(2.4,w-.6,.15,2.7)]+[(x,x+1.25,4.0,6.2) for x in (.8,w/2-.6,w-2.05)]
    if kind=='dep': ops=[(w/2-.8,w/2+.8,.15,2.7)]+[(x,x+1.7,z,z+1.7) for z in (4.1,7.1,10.1) for x in (.8,w-2.5)]
    if kind=='local': ops=[(.5,w-.5,.15,3.0)]
    openwall(M,0,w,0,h,ops,m); hexa(M,0,w,0,h-.1,-depth,-.31,m); hexa(M,-.05,w+.05,h,h+.14,-.4,.12,trim); hexa(M,0,w,.0,.55,0,.03,dkw((c[0]*.6,c[1]*.6,c[2]*.6)))
    if kind=='casa': window(M,w*.12,1.5,1.0,1.6,True,True); door(M,w*.5,1.0,2.6); hexa(M,.2,w-.2,3.2,3.3,0,.09,trim)
    if kind=='dos':
        door(M,.6,1.1,2.6); g=(2.4,w-.6); [hexa(M,g[0],g[1],.15+i*.13,.15+i*.13+.11,-.16,-.12,shut) for i in range(19)]
        for x in (.8,w/2-.6,w-2.05): window(M,x,1.25,4.0,2.2,False,x>1)
        hexa(M,.4,w-.4,3.55,3.7,0,1.0,trim); [hexa(M,.4+i*.13,.4+i*.13+.018,3.7,4.6,.94,.96,iron) for i in range(int((w-.8)/.13)+1)]; hexa(M,.4,w-.4,4.6,4.64,.93,.98,iron)
    if kind=='dep':
        door(M,w/2-.8,1.6,2.7,glass)
        for z in (4.1,7.1,10.1):
            for x in (.8,w-2.5): window(M,x,1.7,z,1.7); hexa(M,x-.25,x+1.95,z-.5,z-.38,0,.95,trim); hexa(M,x-.25,x+1.95,z-.38,z+.45,.9,.94,mat('bv',Base_Color=(.05,.07,.09,1),Roughness=.1))
    if kind=='local': [hexa(M,.5,w-.5,.15+i*.12,.15+i*.12+.1,-.16,-.12,shut) for i in range(24)]; hexa(M,.3,w-.3,3.15,3.8,0,.1,mat('cl',Base_Color=(.06,.08,.1,1),Roughness=.6))
house(-GA,GA-.05,4.3,(.30,.27,.24),'casa'); x=-GA-9.4
for w,h,c,k in ((7.6,7.4,(.26,.25,.27),'dos'),(6.4,4.5,(.30,.22,.18),'casa'),(8.6,13.2,(.22,.24,.27),'dep'),(6.2,4.4,(.24,.26,.25),'local'),(7.0,7.2,(.29,.27,.23),'dos'),(7,4.6,(.25,.22,.2),'casa'),(9,10.5,(.2,.22,.25),'dep'),(8,4.6,(.24,.24,.24),'casa'),(12,7,(.22,.22,.24),'dos')): x-=w; house(x,w-.05,h,c,k)
# calle de la derecha y edificios de atras
RW=lambda a,z,d=0:Rc(a,z,d)
for a,w,h in ((6.6,8,5),(14.8,7,8),(22,10,5.5),(32.3,12,11)): hexa(RW,a,a+w,0,h,-9,0,dkw((.24,.23,.23))); [hexa(RW,a+b,a+b+1.3,z,z+1.5,-.02,.01,glass) for b in (1,w-2.6) for z in ([1.2,4.4] if h>6 else [1.2])]
random.seed(11); few=emi(mat('few'),(1,.60,.28),.28); fw=mat('fw',Base_Color=(.02,.03,.06,1),Roughness=.15); BK=[mat('bk%d'%i,Base_Color=(*c,1),Roughness=.95) for i,c in enumerate(((.055,.07,.13),(.075,.085,.14),(.045,.06,.12)))]
for i in range(30):
    a=-72+i*4.4+random.uniform(-1,1); h=random.choice([8,10,12,14,17,21,11,9]); w=random.uniform(7,12); d=-random.uniform(20,58); hexa(W,a,a+w,0,h,d-8,d,BK[i%3]); hexa(W,a-.1,a+w+.1,h,h+.35,d-8,d+.12,BK[(i+1)%3])
    if random.random()<.5: hexa(W,a+w*.3,a+w*.3+2.4,h,h+2.0,d-5,d-2,BK[i%3])
    n=int(w/1.75); hexa(W,a+w*.5-.04,a+w*.5+.04,0,h,d,d+.12,BK[(i+1)%3])
    for zz in range(1,int((h-1)/2.7)+1):
        for q in range(n): b=a+.55+q*(w-.6)/n; z=zz*2.7-.6; hexa(W,b,b+.85,z,z+1.15,d-.02,d+.03,few if False else fw)
# antena que se ve detras de la central
ax,ay,_=W(6.5,0,-15); at=mat('at',Base_Color=(.35,.35,.38,1),Roughness=.6)
for z in range(0,19):
    r0,r1=.8*(1-z/22),.8*(1-(z+1)/22)
    for k in range(3): p=k*2.094; q=p+2.094; curve('t',[(ax+r0*math.cos(p),ay+r0*math.sin(p),z),(ax+r1*math.cos(p),ay+r1*math.sin(p),z+1)],.05,at,poly=True); curve('t',[(ax+r0*math.cos(p),ay+r0*math.sin(p),z),(ax+r1*math.cos(q),ay+r1*math.sin(q),z+1)],.025,at,poly=True)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.16,location=(ax,ay,19.2)); bpy.context.object.data.materials.append(emi(mat('rl'),(1,.05,.03),14))
# ---- suelo: vereda, cordon, asfalto mojado, senda
tq=math.tan(math.pi/8)
def edge(d):
    b=Vector((Ac[0]-tq*d,-d)); c=Vector((Bc[0]+tq*d,-d)); a=Vector(W(-75,0,d)[:2]); e=Vector(RW(60,0,d)[:2]); pts=[tuple(a)]
    for P,A_,B_ in ((b,a,c),(c,b,e)):
        u=(A_-P).normalized(); v=(B_-P).normalized(); k=min(2.6,d*.75); pts+=[tuple((1-t)**2*(P+u*k)+2*t*(1-t)*P+t*t*(P+v*k)) for t in [i/12 for i in range(13)]]
    return pts+[tuple(e)]
bk=[RW(60,0,-12)[:2],W(-75,0,-12)[:2]]
side=tex('side',bricks((.26,.105,.085),(.33,.135,.11),(.10,.05,.045),.2,.2,.012,0,.3,.45),Roughness=.36); yel=mat('yel',Base_Color=(.75,.47,.03,1),Roughness=.45)
poly(edge(3.35)+bk,-.05,0,side); poly(edge(3.52)+bk,-.2,-.012,yel)
def wet(t,b):
    co=t.nodes.new('ShaderNodeTexCoord'); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.22; n.inputs['Detail'].default_value=5; t.links.new(co.outputs['Object'],n.inputs[0]); r=t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=.42; r.inputs[2].default_value=.62; r.inputs[3].default_value=.07; r.inputs[4].default_value=.42; t.links.new(n.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],b.inputs['Roughness'])
    f=t.nodes.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=38; f.inputs['Detail'].default_value=3; t.links.new(co.outputs['Object'],f.inputs[0]); mu=t.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; t.links.new(f.outputs[0],mu.inputs[0]); t.links.new(r.outputs[0],mu.inputs[1]); bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.02; t.links.new(mu.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
asp=tex('asp',wet,Base_Color=(.022,.024,.03,1)); bpy.ops.mesh.primitive_plane_add(size=400,location=(0,0,-.17)); bpy.context.object.data.materials.append(asp)
pnt=mat('pnt',Base_Color=(.62,.62,.6,1),Roughness=.4)
def strip(M,a0,a1,d0,d1): hexa(M,a0,a1,-.169,-.164,d0,d1,pnt)
for i in range(9): strip(W,LLc+1.5-3.0,LLc+1.5-.2,4.3+i*1.0,4.3+i*1.0+.5)
for i in range(16): strip(W,-46+i*3.6,-44.2+i*3.6,8.0,8.14)
# ---- arboles
bark=mat('bark',Base_Color=(.09,.06,.045,1),Roughness=.9); LV=[mat('l%d'%i,Base_Color=(*c,1),Roughness=.55) for i,c in enumerate(((.035,.10,.03),(.05,.14,.04),(.025,.075,.025)))]
def tree(s,d=2.7,h=6.2,R0=1.9,seed=1):
    rd=random.Random(seed); x,y,_=W(s,0,d); top=Vector((x,y,h*.52)); curve('tr',[(x,y,-.05),(x+.05,y,h*.25),tuple(top)],.13,bark); cl=[]
    for k in range(6): a=k*1.05+rd.random(); q=top+Vector((math.cos(a)*R0*.62,math.sin(a)*R0*.62,rd.uniform(.5,1.7))); curve('br',[tuple(top-Vector((0,0,.4))),tuple(top.lerp(q,.5)+Vector((0,0,.2))),tuple(q)],.045,bark); cl.append(q)
    cl.append(top+Vector((0,0,1.7))); V_,F_,I_=[],[],[]
    for q in cl:
        for i in range(620):
            v=Vector((rd.gauss(0,1),rd.gauss(0,1),rd.gauss(0,1))).normalized()*(rd.random()**.4)*R0*.62; p=q+Vector((v.x,v.y,v.z*.75)); u=Vector((rd.gauss(0,1),rd.gauss(0,1),rd.gauss(0,1))).normalized(); w=u.orthogonal().normalized(); z=.11*rd.uniform(.7,1.4); b=len(V_); V_+=[tuple(p-u*z),tuple(p+w*z*.5),tuple(p+u*z),tuple(p-w*z*.5)]; F_.append((b,b+1,b+2,b+3)); I_.append(rd.randrange(3))
    me=bpy.data.meshes.new('lv'); me.from_pydata(V_,[],F_); [me.materials.append(m) for m in LV]; me.polygons.foreach_set('material_index',I_); o=bpy.data.objects.new('lv',me); sc.collection.objects.link(o)
for k,s in enumerate((-GA-9.4-1.2,-25.5,-34,-43.5,-53)): tree(s,2.75,6.0+k%2*.8,1.8+k%3*.15,k+3)
tr=RW(9,0,2.7); 
# ---- autos estacionados
def car(M,s,c,flip=1,sc_=1.0):
    pm=mat('car',Base_Color=(*c,1),Metallic=.35,Roughness=.22,Coat_Weight=1,Coat_Roughness=.04); L=4.1
    body=[(0,.30),(.02,.62),(.12,.78),(.95,.92),(1.55,1.40),(1.75,1.47),(3.0,1.47),(3.25,1.40),(3.85,.98),(4.02,.92),(4.1,.70),(4.08,.32)]
    def loft(prof,d0,d1,m,inset=.0,bev=.05):
        n=len(prof); me=bpy.data.meshes.new('b'); vs=[]
        for d,k in ((d0,0),(d1,1)):
            for x,z in prof: ins=inset*max(0,(z-.9)/.55); vs.append(M(s+flip*x*sc_,z*sc_,d+(ins if k==0 else -ins)))
        fs=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]; me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new('b',me); sc.collection.objects.link(o); me.materials.append(m)
        bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=.3; return o
    loft(body,3.85,5.5,pm,.2); wn=[(1.13,.97),(1.62,1.37),(2.32,1.40),(2.32,.97)]; w2=[(2.40,.97),(2.40,1.40),(3.05,1.39),(3.62,1.0)]
    for p in (wn,w2): loft(p,5.27,5.42,glass,.13,.01)
    tyre=mat('ty',Base_Color=(.012,.012,.013,1),Roughness=.7); rim=mat('rm',Base_Color=(.22,.22,.24,1),Metallic=.7,Roughness=.4)
    for x in (.82,3.28):
        for d,k in ((5.42,1),(3.93,-1)):
            for r,w,m in ((.31,.22,tyre),(.19,.25,rim)):
                a=Vector(M(s+flip*x*sc_,.15,d-w/2)); b=Vector(M(s+flip*x*sc_,.15,d+w/2)); bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=(b-a).length,location=(a+b)/2); o=bpy.context.object; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); o.data.materials.append(m); bv=o.modifiers.new('b','BEVEL'); bv.width=.03; bv.segments=3
    lt=mat('lt',Base_Color=(.8,.85,.9,1),Roughness=.1); rl=mat('rl2',Base_Color=(.4,.01,.01,1),Roughness=.15)
    for d in (4.0,5.12): hexa(M,min(s+flip*.02,s+flip*.2),max(s+flip*.02,s+flip*.2),.66,.8,d,d+.26,lt,bev=.02); hexa(M,min(s+flip*3.98,s+flip*4.12),max(s+flip*3.98,s+flip*4.12),.68,.86,d,d+.24,rl,bev=.02)
    hexa(M,min(s+flip*.3,s+flip*3.9),max(s+flip*.3,s+flip*3.9),.2,.3,3.95,5.4,tyre)
Wc=lambda a,z,d=0:W(a,z-.17,d)
car(Wc,-5.35,(.30,.02,.015)); car(Wc,-19.9,(.55,.56,.58)); car(Wc,-31.5,(.02,.03,.07)); car(Wc,-41,(.4,.38,.34))
# ---- postes, cables y alumbrado
conp=mat('cp',Base_Color=(.28,.25,.2,1),Roughness=.85); PS=(-3.4,-16.2,-29.5,-43,-57); D0=3.0; PT=[Vector(RW(2.6,0,D0))]+[Vector(W(s,0,D0)) for s in PS]
lamp=emi(mat('lamp'),(1,.72,.42),22) if LIT else mat('lamp',Base_Color=(.4,.4,.42,1),Roughness=.3); nrm=Vector(W(0,0,1))-Vector(W(0,0,0))
for i,p in enumerate(PT):
    curve('po',[tuple(p),tuple(p+Vector((0,0,8.3)))],.12 if i else .09,conp,poly=True); u=(Vector(W(1,0,0))-Vector(W(0,0,0)))
    for z in (7.6,8.05): a=p+Vector((0,0,z)); curve('cr',[tuple(a-nrm*.75),tuple(a+nrm*.75)],.045,iron,poly=True); 
    arm=p+Vector((0,0,6.7)); curve('ar',[tuple(arm),tuple(arm+nrm*.9+Vector((0,0,.35))),tuple(arm+nrm*1.7+Vector((0,0,.4)))],.04,iron); q=arm+nrm*1.7+Vector((0,0,.34)); bpy.ops.mesh.primitive_cube_add(size=1,location=q); o=bpy.context.object; o.scale=(.55,.24,.1); o.rotation_euler[2]=math.atan2(nrm.y,nrm.x); o.data.materials.append(iron)
    bpy.ops.mesh.primitive_cube_add(size=1,location=q-Vector((0,0,.06))); o=bpy.context.object; o.scale=(.46,.18,.03); o.rotation_euler[2]=math.atan2(nrm.y,nrm.x); o.data.materials.append(lamp)
    if LIT and i in (0,1,2,3): light('SPOT',tuple(q-Vector((0,0,.12))),900 if i<3 else 420,(1,.68,.38),.12,tuple(q-Vector((0,0,9))),120)
for a,b in zip(PT,PT[1:]):
    for z in (7.6,8.05):
        for k in (-.7,-.25,.25,.7):
            P=[]; 
            for i in range(17): t=i/16; P.append(tuple(a.lerp(b,t)+nrm*k+Vector((0,0,z+.04-.55*4*t*(1-t)*(1+.15*k)))))
            curve('ca',P,.013,WIRE,poly=True)
for i,(s,z) in enumerate(((3,6.2),(-3,4.2),(-8,7.2))): p=PT[min(1,i)]+Vector((0,0,7.6)); q=Vector(W(s,z,0)); curve('ac',[tuple(p.lerp(q,t)+Vector((0,0,-.5*4*t*(1-t)))) for t in [j/12 for j in range(13)]],.013,WIRE,poly=True)
# guirnaldas que cruzan la vereda uniendo los dos locales
bulbs(LIT); H1=Vector(W(LLc-.3,6.55,.15)); P1,P2=PT[1]+Vector((0,0,6.3)),PT[2]+Vector((0,0,6.3)); PR=[(Vector(RW(.3,6.6,.15)),PT[0]+Vector((0,0,6.2)),.3),(Vector(W(.2,5.9,.15)),P1,.5),(P1,Vector(W(-5.95,7.7,.2)),.25),(Vector(W(-15.05,7.7,.2)),P2,.2),(P2,Vector(W(-22.6,7.4,.15)),.5)]
for a,b,g in PR: garland(a,b,max(5,int((b-a).length/.42)),g)
# ================= camara =================
world((.10,.15,.36),.30); sun=bpy.data.lights.new('m','SUN'); sun.energy=.42; sun.color=(.45,.60,1); sun.angle=.06; so=bpy.data.objects.new('m',sun); sc.collection.objects.link(so); so.rotation_euler=(math.radians(50),0,math.radians(20))
if CAM=='d': tg,az,el,ow,WW,HH,lens,sy=W(-6.9,3.0,0),-30,5.5,49,2400,1160,50,.10
else: tg,az,el,ow,WW,HH,lens,sy=W(3.6,3.4,0),-15,7.5,28.6,1300,1300,52,.07
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; Tg=Vector(tg); a,e=math.radians(az),math.radians(el); dist=ow*lens/36
co.location=Tg+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*dist; co.rotation_euler=(Tg-co.location).to_track_quat('-Z','Y').to_euler(); cam.lens=lens; cam.sensor_width=36; cam.shift_y=sy; cam.clip_end=900
r=sc.render; r.resolution_x=WW; r.resolution_y=HH; r.resolution_percentage=PCT; r.engine='CYCLES'; c=sc.cycles; c.samples=S; c.use_denoising=True; c.max_bounces=8; c.sample_clamp_indirect=5; c.use_adaptive_sampling=True; c.adaptive_threshold=.025; r.film_transparent=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.3
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.filepath='/home/claude/cuadra/%s%d.png'%(CAM,STAGE); bpy.ops.render.render(write_still=True)
