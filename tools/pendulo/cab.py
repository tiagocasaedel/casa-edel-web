exec(open('base.py').read())
k=sys.argv[1]; ppu=float(sys.argv[2]); S=int(sys.argv[3])
W,H=14,10
red=mat('r',Base_Color=(.5,.008,.005,1),Roughness=.3,Coat_Weight=.15,Coat_Roughness=.1)
navy=mat('n',Base_Color=(.006,.012,.10,1),Roughness=.3,Coat_Weight=.15,Coat_Roughness=.1)
wht=mat('w',Base_Color=(.78,.76,.70,1),Roughness=.34,Coat_Weight=.3)
cu=mat('c',Base_Color=(.93,.42,.2,1),Metallic=1,Roughness=.22)
R=.2
def cable(pts,m,tip=False):
    curve('c',pts,R,m)
    if tip:
        a,b=Vector(pts[-2]),Vector(pts[-1]); d=(b-a).normalized(); u=d.orthogonal().normalized(); v=d.cross(u)
        for i in range(19):
            rr=0 if i==0 else (.062 if i<7 else .122); an=i*math.pi/3 if i<7 else i*math.pi/6
            q=[]
            for j in range(16):
                t=j/15; A=an+t*2.2; q.append(b-d*.05+d*t*.85+(u*math.cos(A)+v*math.sin(A))*rr)
            curve('s',q,.031,cu,poly=True)
if k=='a': # abajo a la izquierda: entran por la izquierda y salen por abajo
    cable([(-2,8.2,.25),(1.5,8.4,.25),(3.4,6.2,.3),(3.2,3.6,.25),(5.2,2.0,.25),(8.5,2.4,.3),(10.4,1.0,.25),(10.8,-2,.25)],navy)
    cable([(-2,6.9,.3),(1.2,7.2,.7),(2.6,5.2,.75),(2.0,2.8,.3),(4.0,.9,.3),(7.0,1.2,.75),(8.6,-.2,.5),(8.8,-3,.3)],red)
    cable([(-2,5.6,.25),(.6,5.6,.3),(1.3,3.8,1.5),(.7,1.8,1.5),(2.4,.0,.3),(3.4,-3,.3)],wht)
    cable([(-2,3.2,.3),(1.4,2.6,.6),(3.6,3.6,1.1),(5.4,5.4,.8),(7.2,5.2,.4),(8.3,4.1,.3)],red,True)
else:   # arriba a la derecha
    cable([(16,2.0,.25),(12.4,1.7,.25),(10.7,3.8,.3),(11.0,6.3,.25),(8.8,8.0,.25),(5.6,7.5,.3),(3.8,9.2,.25),(3.6,12,.25)],red)
    cable([(16,3.4,.3),(12.8,3.0,.7),(11.5,5.0,.75),(12.0,7.3,.3),(10,9.1,.3),(7.2,8.7,.75),(5.6,10.3,.5),(5.4,13,.3)],navy)
    cable([(16,4.8,.25),(13.4,4.6,.3),(12.7,6.4,1.6),(13.3,8.4,1.6),(11.6,10,.3),(10.6,13,.3)],wht)
    cable([(16,7.2,.3),(12.6,7.6,.6),(10.4,6.5,1.1),(8.7,4.8,.8),(7.0,5.1,.4),(5.9,6.1,.3)],navy,True)
catcher(); world((.9,.93,1),.4); area((-4,16,14),6,6,1350,(1,.97,.93),(7,5,0)); area((18,2,12),4,8,350,(.85,.9,1),(7,5,0))
render(W,H,ppu,S,f'/home/claude/foco/cab_{k}.png')
