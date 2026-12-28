exec(open('kit.py').read())
W0=9.4; H=8.0; F=wall((-W0/2,0),0)
cream=tex('cream',plaster((.80,.76,.60),.07),Roughness=.75); green=tex('green',plaster((.03,.36,.15),.1),Roughness=.6); conc=tex('conc',plaster((.42,.40,.36),.3),Roughness=.9)
alu=mat('alu',Base_Color=(.78,.79,.8,1),Metallic=.75,Roughness=.3); dk=mat('dk',Base_Color=(.03,.03,.035,1),Roughness=.35); gate=mat('gate',Base_Color=(.82,.78,.62,1),Roughness=.45)
canv=mat('canv',Base_Color=(.24,.225,.225,1),Roughness=.85); canv2=mat('canv2',Base_Color=(.20,.19,.19,1),Roughness=.85); wh=mat('wh',Base_Color=(.93,.93,.92,1),Roughness=.4)
chrome=mat('chrome',Base_Color=(.34,.44,.68,1),Metallic=.7,Roughness=.18); halo=mat('halo',Base_Color=(.05,.07,.16,1),Metallic=.6,Roughness=.3)
if LIT: emi(chrome,(.45,.62,1),.10); emi(wh,(1,.96,.9),.75)
# frente: portada vidriada, tres ventanas altas, reja a la izquierda
sf=(3.15,9.0,.32,3.35); up=[(3.45,5.05,6.45,7.0),(5.45,7.05,6.45,7.0),(7.45,9.05,6.45,7.0)]; ga=(.75,2.75,.2,4.05)
openwall(F,0,W0,0,H,[sf,ga]+up,cream,t=.35); hexa(F,-.02,.62,0,H+.02,-.36,.05,green); hexa(F,-.02,W0+.02,H-.55,H+.05,-.36,.06,green)
for o in up:
    hexa(F,o[0],o[1],o[2],o[3],-.3,-.28,mat('win',Base_Color=(.02,.03,.05,1),Roughness=.08) if not LIT else emi(mat('win',Base_Color=(.1,.08,.05,1),Roughness=.1),(1,.66,.34),.5)); frame(F,o[0]+.05,o[1]-.05,o[2]+.05,o[3]-.05,.05,alu,-.26,-.18)
# reja
hexa(F,ga[0],ga[1],ga[2],ga[3],-1.3,-1.2,cream); frame(F,ga[0]+.05,ga[1]-.05,ga[2]+.05,ga[3]-.05,.07,gate,-.06,.05)
for i in range(23): s=ga[0]+.09+i*(ga[1]-ga[0]-.18)/22; hexa(F,s-.014,s+.014,ga[2],ga[3],-.02,.01,gate)
for i in range(5): z=ga[2]+(i+.5)*(ga[3]-ga[2])/5; hexa(F,ga[0],ga[1],z-.02,z+.02,-.03,.02,gate); hexa(F,ga[0],ga[1],z+.1,z+.125,-.03,.02,gate)
# vidriera
shop(F,sf[0],sf[1],sf[2],sf[3],3.2,330,7); hexa(F,sf[0],sf[1],sf[2],sf[3],-.2,-.19,GL); frame(F,sf[0]+.05,sf[1]-.05,sf[2]+.05,sf[3]-.05,.06,alu,-.26,-.12)
D1=7.75
for s in (4.85,6.45): hexa(F,s-.04,s+.04,sf[2],sf[3],-.26,-.12,alu)
hexa(F,D1-.05,D1+.05,sf[2],sf[3],-.26,-.1,alu); hexa(F,sf[0],sf[1],2.72,2.8,-.26,-.12,alu); frame(F,D1+.13,sf[1]-.13,sf[2]+.1,2.66,.06,alu,-.24,-.1); curve('h',[F(D1+.98,1.15,-.05),F(D1+1.0,1.25,.03),F(D1+1.0,1.65,.03),F(D1+.98,1.75,-.05)],.022,alu)
# mostrador adentro
hexa(F,3.7,6.6,.32,1.35,-2.3,-1.7,mat('mst',Base_Color=(.85,.85,.83,1),Roughness=.3)); hexa(F,3.65,6.65,1.35,1.42,-2.36,-1.62,dk); hexa(F,3.9,6.4,.62,1.05,-1.7,-1.68,green)
# escalon y vereda
hexa(F,-.05,W0+.05,0,.2,-.3,.18,tex('gran',plaster((.30,.30,.31),.45),Roughness=.45)); hexa(F,sf[0]-.2,W0,.2,.32,-.4,.1,conc)
# toldo
a0,a1=2.35,9.25; D=1.75; Zt,Zb=4.75,3.62
quad([F(a0+.55,Zt,.03),F(a1-.0,Zt,.03),F(a1+.05,Zb,D),F(a0,Zb,D)],canv); quad([F(a0,Zb,D),F(a1+.05,Zb,D),F(a1+.05,Zb-.5,D),F(a0,Zb-.5,D)],canv2); hexa(F,a0-.01,a1+.06,Zb-.07,Zb+.03,D-.02,D+.05,wh)
quad([F(a0+.55,Zt,.03),F(a0,Zb,D),F(a0,Zb-.5,D),F(a0+.12,Zb-.5,D-.35)],canv2); quad([F(a1,Zt,.03),F(a1+.05,Zb,D),F(a1+.05,Zb-.5,D),F(a1+.03,Zb-.5,D-.35)],canv2)
for i in range(1,5): s=a0+i*(a1-a0)/5; hexa(F,s-.006,s+.006,Zb-.5,Zb-.07,D+.004,D+.008,canv)
a=txt_mask('MATERIALES ELÉCTRICOS',900,112,track=6); relief(a,F,3.95,3.22,fit(a,3.95)*1.0,.012,wh,D+.02,.001)
# letras plateadas
def sign(t,sh,s,z,w,wd,tr=8,wg=900):
    m=txt_mask(t,wg,wd,shear=sh,track=tr); h=fit(m,w); r,_=relief(m,F,s,z,h,.06,halo,.05); relief(cv2.erode(m,np.ones((9,9))),F,s,z,h,.10,chrome,.10,ref=r)
sign('CASA',.26,3.35,5.38,2.35,112,16); sign('EDEL',.26,6.0,5.38,2.5,112,16); sign('Express',.2,7.0,4.9,1.75,100,2,800)
# equipo de aire
hexa(F,1.0,2.2,4.75,6.35,.18,.62,mat('ac',Base_Color=(.8,.79,.75,1),Roughness=.5),bev=.03)
for z in (5.15,5.93):
    P=[F(1.45+.33*math.cos(t),z+.33*math.sin(t),.63) for t in [i*math.pi/16 for i in range(32)]]; curve('r',P,.02,dk,poly=True,cyc=True)
    for r in (.08,.16,.24): curve('r',[F(1.45+r*math.cos(t),z+r*math.sin(t),.63) for t in [i*math.pi/12 for i in range(24)]],.01,dk,poly=True,cyc=True)
    for k in range(5): t=k*1.256; curve('r',[F(1.45,z,.625),F(1.45+.3*math.cos(t),z+.3*math.sin(t),.625)],.016,dk,poly=True)
hexa(F,1.0,1.06,4.6,4.75,0,.62,alu); hexa(F,2.14,2.2,4.6,4.75,0,.62,alu)
# volumen
RS=wall((W0/2,0),math.pi/2); hexa(RS,0,7,0,H-.02,-.3,-.001,tex('med',plaster((.55,.53,.47),.25),Roughness=.9)); LS=wall((-W0/2,7),-math.pi/2); hexa(LS,0,7,0,H-.02,-.3,-.001,conc); poly([(-W0/2+.2,.2),(W0/2-.2,.2),(W0/2-.2,7),(-W0/2+.2,7)],H-.5,H-.42,conc); hexa(wall((.5,3),0),0,2,H-.4,H+.7,-1.5,0,conc)
# vereda
def rr(x0,x1,y0,y1,r):
    p=[]
    for cx,cy,a in ((x1-r,y0+r,-90),(x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180)): p+=[(cx+r*math.cos(math.radians(a+i*9)),cy+r*math.sin(math.radians(a+i*9))) for i in range(11)]
    return p
side=tex('side',bricks((.20,.20,.215),(.25,.25,.265),(.08,.08,.09),.4,.4,.014,0,.3,.35),Roughness=.42); cur=mat('cur',Base_Color=(.40,.40,.41,1),Roughness=.6); asp=mat('asp',Base_Color=(.035,.037,.045,1),Roughness=.38)
poly(rr(-6.6,6.6,-3.5,8,1.1),-.02,0,side); poly(rr(-6.75,6.75,-3.68,8.1,1.2),-.16,-.012,cur); poly(rr(-7.9,7.9,-5.3,8.6,1.9),-.5,-.15,asp)
garland(F(.05,H+.02,.14),F(3.15,H+.02,.14),11,.16); garland(F(3.15,H+.02,.14),F(6.25,H+.02,.14),11,.16); garland(F(6.25,H+.02,.14),F(W0-.05,H+.02,.14),11,.16)
for i in range(4): garland(F(a0+i*(a1-a0)/4,Zb-.5,D+.03),F(a0+(i+1)*(a1-a0)/4,Zb-.5,D+.03),8,.1)
if LIT:
    light('AREA',F(6.2,4.95,1.7),92,(1,.88,.70),size=6.2,sy=.2,tgt=F(6.2,6.6,0)); light('SPOT',F(.3,.35,1.0),260,(.7,1,.75),.1,F(.3,6,0),60); light('SPOT',F(1.75,.35,1.3),120,(1,.78,.5),.1,F(1.75,3.5,-.5),80); light('AREA',F(1.7,4.4,1.4),35,(1,.8,.55),size=1.4,sy=.2,tgt=F(1.7,6,0))
    for s in (3.6,5.9,8.2): light('POINT',F(s,3.3,.9),40,(1,.72,.42),.1)
finish((-.3,1.4,2.75),0,-20,11,1800,1200,19.8,'/home/claude/local/express_%s.png'%sys.argv[1])
