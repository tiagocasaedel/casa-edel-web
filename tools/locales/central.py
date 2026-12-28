exec(open('kit.py').read())
Q=math.pi/4; WF=7.4; A=(-WF/2,0); B0=(WF/2,0); LL=10.4; LR=6.4; H=6.7
F=wall(A,0); R=wall(B0,Q); Lw=wall((A[0]-math.cos(Q)*LL,A[1]+math.sin(Q)*LL),-Q)   # la izquierda se recorre de atras hacia la esquina
tile=tex('tile',bricks((.17,.085,.066),(.25,.125,.095),(.07,.04,.035),.14,.62,.012,.5,.3,.45),Roughness=.42)
gray=tex('gray',plaster((.66,.655,.61),.12),Roughness=.75); cream=tex('cream',plaster((.80,.74,.57),.08),Roughness=.7); conc=tex('conc',plaster((.42,.40,.36),.3),Roughness=.9)
awn=mat('awn',Base_Color=(.40,.50,.27,1),Roughness=.8); awd=mat('awd',Base_Color=(.33,.42,.22,1),Roughness=.8); teal=mat('teal',Base_Color=(.01,.17,.13,1),Roughness=.7)
alu=mat('alu',Base_Color=(.7,.7,.7,1),Metallic=.8,Roughness=.35); dk=mat('dk',Base_Color=(.03,.03,.035,1),Roughness=.4)
grn=mat('grn',Base_Color=(.012,.10,.05,1),Roughness=.35); grd=mat('grd',Base_Color=(.02,.035,.03,1),Roughness=.5)
redp=mat('redp',Base_Color=(.52,.02,.016,1),Roughness=.3,Coat_Weight=.4); white=mat('white',Base_Color=(.92,.9,.86,1),Roughness=.3)
if LIT: emi(redp,(.75,.03,.02),.55); emi(white,(1,.93,.82),1.7)
# ---- frente (ochava)
win=(1.05,6.55,1.15,3.02); openwall(F,0,WF,0,3.75,[win],tile); hexa(F,0.02,WF-.02,3.75,H-.12,-.3,-.02,gray); hexa(F,-.02,WF+.02,H-.12,H,-.34,.04,gray)
frame(F,*win,.13,cream); shop(F,win[0],win[1],win[2],win[3],2.6,190)
for i in range(1,6): s=win[0]+i*(win[1]-win[0])/6; hexa(F,s-.025,s+.025,win[2],win[3],-.16,-.1,alu)
hexa(F,win[0],win[1],win[2],win[3],-.14,-.13,GL)
quad([F(win[0]-.12,3.12,.05),F(win[1]+.12,3.12,.05),F(win[1]+.12,2.72,.5),F(win[0]-.12,2.72,.5)],teal)
# letras del frente
a=txt_mask('ELECTRICIDAD',900,125,track=16); relief(a,F,1.33,5.50,fit(a,4.70),.07,grd)
a=txt_mask('CASA',900,125,track=26); relief(a,F,1.10,4.66,fit(a,1.92),.07,grd)
M1=logo_mask('todo'); hh=fit(M1,2.78); ref,_=relief(M1,F,3.30,4.60,hh,.05,grd); relief(logo_mask('cara'),F,3.30,4.60,hh,.09,grn,.05,ref=ref)
# ---- ala izquierda: s=LL es la esquina
o1=[(LL-2.35,LL-.75,1.15,2.95),(LL-4.05,LL-3.0,.12,2.85),(LL-5.5,LL-4.55,1.15,2.85),(LL-8.4,LL-6.4,.75,2.85)]
sm=[(LL-9.7+i*.85,LL-9.13+i*.85,4.35,5.05) for i in range(4)]
openwall(Lw,0,LL,0,3.75,o1,tile); openwall(Lw,LL-6.3,LL,3.75,H,[],tile); openwall(Lw,0,LL-6.3,3.75,5.75,sm,tile); hexa(Lw,-.02,LL-6.28,5.75,5.87,-.34,.05,cream); hexa(Lw,LL-6.32,LL+.03,H,H+.1,-.34,.05,cream)
for o in sm: hexa(Lw,o[0],o[1],o[2],o[3],-.2,-.18,dk)
frame(Lw,sm[0][0],sm[3][1],4.35,5.05,.16,cream,-.05,.06)
for i in range(3): hexa(Lw,sm[i][1],sm[i+1][0],4.35,5.05,-.05,.05,cream)
for k,o in enumerate(o1):
    frame(Lw,*o,.11,cream); shop(Lw,o[0],o[1],o[2],o[3],1.9,150); hexa(Lw,o[0],o[1],o[2],o[3],-.14,-.13,GL); m=(o[0]+o[1])/2; hexa(Lw,m-.025,m+.025,o[2],o[3],-.16,-.1,alu if k!=1 else dk)
for a_,b_ in ((LL-5.7,LL-.6),(LL-8.55,LL-6.25)): quad([Lw(a_,3.1,.05),Lw(b_,3.1,.05),Lw(b_,2.7,.5),Lw(a_,2.7,.5)],teal)
# cartel rojo luminoso
hexa(Lw,LL-4.6,LL-1.0,4.15,5.85,.12,.42,redp,bev=.03); a=txt_mask('ELECTRICIDAD',900,110,track=12); relief(a,Lw,LL-4.35,5.22,fit(a,3.1),.04,white,.42)
a=txt_mask('CASA',900,105,track=10); relief(a,Lw,LL-4.38,4.52,fit(a,1.0),.04,white,.42); M2=logo_mask('cara'); relief(M2,Lw,LL-3.2,4.46,fit(M2,1.98),.04,white,.42)
# ---- ala derecha
sq=[(1.35,1.9,4.35,5.0),(2.35,2.9,4.35,5.0),(3.1,3.65,4.35,5.0)]
openwall(R,0,LR-2.2,0,H,sq,tile); hexa(R,-.03,LR-2.2,H,H+.1,-.34,.05,cream); hexa(R,LR-2.2,LR,0,7.3,-.3,-.05,conc)
for o in sq: hexa(R,o[0],o[1],o[2],o[3],-.2,-.18,dk)
frame(R,1.35,3.65,4.35,5.0,.15,cream,-.05,.06); hexa(R,1.9,2.35,4.35,5.0,-.05,.05,cream); hexa(R,2.9,3.1,4.35,5.0,-.05,.05,cream); hexa(R,.45,.8,1.5,2.1,0,.12,white if not LIT else mat('wh2',Base_Color=(.8,.8,.76,1)))
hexa(R,1.4,2.0,2.4,2.95,-.02,.1,dk)
# pilares de la esquina
hexa(F,-.02,.28,3.75,H,-.3,.03,tile); hexa(F,WF-.28,WF+.02,3.75,H,-.3,.03,tile)
# techo
cor=[A,B0,R(LR,0)[:2],(R(LR,0)[0]-6,R(LR,0)[1]+5),(Lw(0,0)[0]+5.5,Lw(0,0)[1]+6),Lw(0,0)[:2]]; cz=[(x*.985,y+.12) for x,y in cor]; poly(cz,5.55,5.65,conc); ro=[(A[0]+.1,.15),(B0[0]-.1,.15),(R(LR-2.2,0)[0]-.2,R(LR-2.2,0)[1]),(0,9.5),(Lw(LL-6.3,0)[0]+.25,Lw(LL-6.3,0)[1]+.1)]; poly(ro,6.3,6.4,conc)
hexa(wall((-1,4),0),0,2.2,6.4,7.4,-1.6,0,conc)   # tanque
# ---- toldo que dobla la esquina
D=1.35; Zt,Zb=3.78,3.2; bis=(-math.sin(Q/2)/math.cos(Q/2)*D); Po=(A[0]+bis,-D)
F0=lambda x,z:(x,-D,z); L0=Lw(0,Zb,D)
quad([(A[0],-.03,Zt),(B0[0]+.1,-.03,Zt),(B0[0]+.1,-D,Zb),(Po[0],Po[1],Zb)],awn); quad([Lw(-.1,Zt,.03),(A[0],-.03,Zt),(Po[0],Po[1],Zb),L0],awn)
quad([(Po[0],Po[1],Zb),(B0[0]+.1,-D,Zb),(B0[0]+.1,-D,Zb-.42),(Po[0],Po[1],Zb-.42)],awd); quad([L0,(Po[0],Po[1],Zb),(Po[0],Po[1],Zb-.42),Lw(0,Zb-.42,D)],awd); quad([(B0[0]+.1,-.03,Zt),(B0[0]+.1,-D,Zb),(B0[0]+.1,-D,Zb-.42),(B0[0]+.1,-.03,Zb-.42)],awd)
# ---- vereda, cordon amarillo y calle
def off(d):
    a=Lw(-.5,0,d); b=(A[0]-math.tan(Q/2)*d,-d); c=(B0[0]+math.tan(Q/2)*d,-d); e=R(LR+.5,0,d); pts=[a[:2]]
    for P,Aq,Bq in ((b,a,c),(c,b,e)):
        P=Vector(P); u=(Vector(Aq[:2])-P).normalized(); v=(Vector(Bq[:2])-P).normalized(); k=min(2.6,d*.75)
        for i in range(13): t=i/12; pts.append(tuple((1-t)**2*(P+u*k)+2*t*(1-t)*P+t*t*(P+v*k)))
    pts.append(e[:2]); return pts
back=[(R(LR+.8,0)[0]-5,R(LR+.8,0)[1]+5.2),(Lw(-.8,0)[0]+5,Lw(-.8,0)[1]+5.2)]
side=tex('side',bricks((.30,.11,.085),(.37,.14,.11),(.13,.06,.05),.2,.2,.012,0,.3,.4),Roughness=.5); yel=mat('yel',Base_Color=(.78,.50,.03,1),Roughness=.5); asp=mat('asp',Base_Color=(.035,.037,.045,1),Roughness=.38)
poly(off(3.35)+back,-.02,.0,side); poly(off(3.52)+back,-.16,-.012,yel); poly(off(4.5)+back,-.5,-.15,asp)
# cartel de la calle, farol
def pole(x,y,h,m=dk,r=.045): bar=curve('p',[(x,y,0),(x,y,h)],r,m,poly=True)
px,py=2.9,-2.7; pole(px,py,2.75); SG=wall((px-1.35,py-.03),0); hexa(SG,0,1.3,2.25,2.68,-.02,.02,dk); a=txt_mask('M. Candioti',800,90); relief(a,SG,.1,2.45,.15,.012,mat('w3',Base_Color=(.9,.9,.9,1)),.02,.001); a=txt_mask('2900',800,90); relief(a,SG,.42,2.3,.09,.012,mat('w4',Base_Color=(.9,.9,.9,1)),.02,.001)
# ---- guirnaldas en el borde de arriba y del toldo
garland((A[0],-.12,H-.02),(0,-.12,H-.02),12,.16); garland((0,-.12,H-.02),(B0[0],-.12,H-.02),12,.16); garland(Lw(LL-6.2,H,.12),Lw(LL-3.1,H,.12),10,.16); garland(Lw(LL-3.1,H,.12),Lw(LL,H,.12),10,.16); garland(R(0,H,.12),R(LR-2.3,H,.12),15,.2)
for i in range(3): garland((Po[0]+i*(B0[0]+.1-Po[0])/3,-D-.03,Zb-.42),(Po[0]+(i+1)*(B0[0]+.1-Po[0])/3,-D-.03,Zb-.42),9,.1)
Pl=Vector((Po[0],Po[1],Zb-.42)); P0=Vector(Lw(0,Zb-.42,D))
for i in range(4): garland(tuple(P0.lerp(Pl,i/4)),tuple(P0.lerp(Pl,(i+1)/4)),9,.1)
if LIT:
    light('AREA',F(WF/2,4.0,1.15),84,(1,.86,.66),size=6.6,sy=.2,tgt=F(WF/2,5.7,0))
    for s in (1.2,3.7,6.2): light('POINT',F(s,3.0,.75),42,(1,.68,.38),.1)
    for s in (LL-.8,LL-3.4,LL-6,LL-8.6): light('POINT',Lw(s,3.0,.75),40,(1,.68,.38),.1)
    light('AREA',Lw(LL-3,3.95,1.2),60,(1,.75,.5),size=5,sy=.2,tgt=Lw(LL-3,6.0,0)); light('SPOT',R(2.4,.3,1.2),260,(1,.6,.32),.1,R(2.4,5,0),70); light('AREA',Lw(LL-8.2,3.95,1.0),34,(1,.7,.42),size=3.4,sy=.2,tgt=Lw(LL-8.2,5.2,0))
finish((-1.75,1.4,1.75),0,-15,13,1800,1200,24,'/home/claude/local/central_%s.png'%sys.argv[1])
