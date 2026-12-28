exec(open('base.py').read())
import json
S=int(sys.argv[1]); PCT=int(sys.argv[2])
D=9.0; TH=26.2; T=73.85; E=147.7; Y=5.2       # tablero, torre, torres en +-T, estribos en +-E, semiancho
st=mat('st',Base_Color=(.62,.64,.66,1),Metallic=.25,Roughness=.45); cab=mat('cb',Base_Color=(.55,.57,.6,1),Metallic=.4,Roughness=.4)
con=mat('co',Base_Color=(.34,.33,.31,1),Roughness=.85); road=mat('ro',Base_Color=(.1,.1,.11,1),Roughness=.8)
def bar(a,b,r,m,n=6):
    a,b=Vector(a),Vector(b); d=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d.length,location=(a+b)/2); o=bpy.context.object; o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); o.data.materials.append(m); return o
def box(c,s,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c); o=bpy.context.object; o.scale=s; o.data.materials.append(m); return o
# muchas barras: una sola malla para que sea liviano
V=[];F=[]
def B(a,b,w):
    a,b=Vector(a),Vector(b); d=(b-a).normalized(); u=d.cross(Vector((0,0,1))); u=u.normalized() if u.length>.01 else Vector((1,0,0)); v=d.cross(u)
    k=len(V)
    for p in (a,b):
        for s,t in ((-1,-1),(1,-1),(1,1),(-1,1)): V.append(tuple(p+u*s*w/2+v*t*w/2))
    F.extend([(k,k+1,k+5,k+4),(k+1,k+2,k+6,k+5),(k+2,k+3,k+7,k+6),(k+3,k,k+4,k+7),(k,k+3,k+2,k+1),(k+4,k+5,k+6,k+7)])
def flush(m):
    me=bpy.data.meshes.new('m'); me.from_pydata(V,[],F); o=bpy.data.objects.new('m',me); sc.collection.objects.link(o); me.materials.append(m); V.clear(); F.clear()
L=[]   # lamparitas: (x,y,z,grupo)
for sx in (-1,1):
    x0=sx*T
    # pila de hormigon
    box((x0,0,1.2),(8.5,17,2.6),con)
    for y in (-Y,Y): box((x0,y,5),(5.6,4.4,6.4),con)
    box((x0,0,7.4),(5.0,12,1.6),con)
    # dos patas de celosia que se afinan, con cruces y dos porticos
    for y in (-Y,Y):
        n=10; lv=[]
        for i in range(n+1):
            t=i/n; w=2.5*(1-t)+.85*t; wy=1.5*(1-t)+.7*t; z=D-.6+t*(TH+.6)
            lv.append([(x0-w/2,y-wy/2,z),(x0+w/2,y-wy/2,z),(x0+w/2,y+wy/2,z),(x0-w/2,y+wy/2,z)])
        for i in range(n):
            for k in range(4):
                B(lv[i][k],lv[i+1][k],.34); j=(k+1)%4; B(lv[i][k],lv[i+1][j],.13); B(lv[i][j],lv[i+1][k],.13); B(lv[i+1][k],lv[i+1][j],.17)
        box((x0,y,D+TH+.25),(1.9,1.5,.5),st); box((x0,y,D+TH+.75),(1.1,1.0,.6),st)
        for i in range(0,14): 
            t=i/13; w=2.5*(1-t)+.85*t
            for s in (-1,1): L.append((x0+s*w/2,y-.75*(1-t)-.4*t if y<0 else y+.7,D+t*TH,'t'))
    for z,h in ((D+TH-1.2,1.8),(D+TH-9.5,1.5)):
        for e in (-.4,.4):
            B((x0+e,-Y,z),(x0+e,Y,z),.3); B((x0+e,-Y,z-h),(x0+e,Y,z-h),.3)
            for k in range(6): a=-Y+k*2*Y/6; b=a+2*Y/6; B((x0+e,a,z if k%2 else z-h),(x0+e,b,z-h if k%2 else z),.14)
flush(st)
# cables Gisclard: cordon poligonal, tensores rectos desde la cabeza de la torre y pendolas
def zc(d,span,low): t=d/span; return D+low+(TH-low)*(1-t)**2
for y in (-Y,Y):
    for sx in (-1,1):
        top=(sx*T,y,D+TH+.3)
        for side,span,low in ((-1,T,2.4),(1,T,.6)):          # hacia el centro / hacia la costa
            N=7; P=[top]
            for i in range(1,N+1):
                d=span*i/N; P.append((sx*(T+side*d),y,zc(d,span,low)))
            for a,b in zip(P,P[1:]): B(a,b,.26)
            for p in P[2:]: B(top,p,.13)
            for p in P[1:]:
                B(p,(p[0],y,D),.1)
            for a,b in zip(P,P[1:]):
                n=5
                for k in range(n): t=k/n; L.append((a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t+.1,'c'))
flush(cab)
# tablero: viga de rigidez con celosia, calzada y baranda
box((0,0,D-.55),(2*E+40,2*Y-.6,.5),road)
x=-E-20
while x<E+20:
    for y in (-Y,Y):
        B((x,y,D-1.7),(x+5.275,y,D+.1),.16); B((x+5.275,y,D+.1),(x+10.55,y,D-1.7),.16)
        for k in range(5): B((x+k*2.11,y,D),(x+k*2.11,y,D+1.15),.07)
    L.append((x+2,-Y-.1,D+1.25,'d')); L.append((x+7.2,-Y-.1,D+1.25,'d')); x+=10.55
for y in (-Y,Y):
    for z,w in ((D+.1,.3),(D-1.7,.34),(D+1.15,.1),(D+.6,.06)): B((-E-20,y,z),(E+20,y,z),w)
flush(st)
for sx in (-1,1):
    box((sx*(E+14),0,4),(30,15,9.6),con)
    for y in (-Y,Y): box((sx*E,y*1.15,D+3),(3,2.6,7),con)
# costa del otro lado: edificios bajos y arboles, casi negros, con ventanitas
random.seed(4); blg=mat('bl',Base_Color=(.02,.028,.07,1),Roughness=1); W1=emi(mat('w1'),(1,.62,.28),1.6); W2=emi(mat('w2'),(.7,.82,1),1.2)
wv={W1:([],[]),W2:([],[])}
fx=Vector((-.86,.51,0)).normalized(); rx=Vector((fx.y,-fx.x,0)); C=Vector((125,-55,.8))
for i in range(150):
    dep=rnd=random.uniform(620,900); u=-.75+1.45*i/150+random.uniform(-.004,.004); tall=random.random(); h=random.uniform(5,11) if tall<.8 else random.uniform(14,30); w=random.uniform(10,26)
    p=C+fx*dep+rx*(u*dep); o=box((p.x,p.y,h/2),(w,w,h),blg); o.rotation_euler[2]=math.atan2(fx.y,fx.x)
    q=p-fx*(w*.55)
    for k in range(int(h*w/70)+1):
        z=random.uniform(2,h-1.2); e=random.uniform(-w*.42,w*.42); m=W1 if random.random()<.75 else W2; vv,ff=wv[m]; c=q+rx*e; b=len(vv); s=.55
        vv+= [tuple(c-rx*s+Vector((0,0,z-s))),tuple(c+rx*s+Vector((0,0,z-s))),tuple(c+rx*s+Vector((0,0,z+s))),tuple(c-rx*s+Vector((0,0,z+s)))]; ff.append((b,b+1,b+2,b+3))
for m,(vv,ff) in wv.items():
    me=bpy.data.meshes.new('w'); me.from_pydata(vv,[],ff); o=bpy.data.objects.new('w',me); sc.collection.objects.link(o); me.materials.append(m)
# luz: luna fria de atras/izquierda, reflectores calidos al pie de cada torre
world((.10,.15,.34),.35)
def spot(loc,tgt,e,c,ang):
    l=bpy.data.lights.new('s','SPOT'); l.energy=e; l.color=c; l.spot_size=math.radians(ang); l.spot_blend=.7; l.shadow_soft_size=.6; o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
for sx in (-1,1):
    for y in (-Y,Y): 
        spot((sx*T+7,y*1.0-6,D+.5),(sx*T,y,D+17),30000,(1,.6,.27),50); spot((sx*T-6,y+3,D+.5),(sx*T,y,D+18),17000,(1,.55,.25),50)
    spot((sx*T+10,-24,1),(sx*T,0,5),3200,(1,.5,.22),60)
sun=bpy.data.lights.new('m','SUN'); sun.energy=.32; sun.color=(.55,.68,1); so=bpy.data.objects.new('m',sun); sc.collection.objects.link(so); so.rotation_euler=(math.radians(55),0,math.radians(-60))
for k in range(-6,8): 
    l=bpy.data.lights.new('d','POINT'); l.energy=520; l.color=(1,.7,.4); o=bpy.data.objects.new('d',l); sc.collection.objects.link(o); o.location=(k*21.1,0,D+4.5)
# camara sin inclinar (verticales derechas): cuadro u -.62..+.53, v 0..h
U0,U1=-.62,.53; W,H=2400,1100; vw=U1-U0; vh=vw*H/W
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
cam.sensor_width=36; cam.sensor_fit='HORIZONTAL'; cam.lens=36/vw; cam.shift_x=(U0+U1)/2/vw; cam.shift_y=(vh/2)/vw; cam.clip_end=3000
co.location=C; co.rotation_euler=fx.to_track_quat('-Z','Y').to_euler()
out=[]
for x,y,z,g in L:
    d=Vector((x,y,z))-C; dep=d.dot(fx)
    if dep<8: continue
    u=d.dot(rx)/dep; v=d.z/dep; X=(u-U0)/vw; Yy=1-v/vh
    if -.02<X<1.02 and 0<Yy<1: out.append([round(X,4),round(Yy,4),round(60/dep,2),{'t':0,'c':1,'d':2}[g]])
json.dump(out,open('luces.json','w'),separators=(',',':')); print('luces',len(out))
r=sc.render; r.resolution_x=W; r.resolution_y=H; r.resolution_percentage=PCT; r.engine='CYCLES'; c=sc.cycles; c.samples=S; c.use_denoising=True; r.film_transparent=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.1
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.filepath='/home/claude/puente/o.png'; bpy.ops.render.render(write_still=True)
