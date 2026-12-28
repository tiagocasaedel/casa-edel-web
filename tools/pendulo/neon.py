exec(open('base.py').read())
on=sys.argv[1]=='on'; ppu=float(sys.argv[2]); S=int(sys.argv[3])
W,H=15,6.4
tub=emi(mat('t',Base_Color=(1,.93,.8,1),Roughness=.15),(1,.86,.55),1.15) if on else mat('t',Base_Color=(.86,.82,.76,1),Roughness=.08,Coat_Weight=1)
met=mat('m',Base_Color=(.05,.05,.06,1),Metallic=.6,Roughness=.35); blk=mat('k',Base_Color=(.012,.012,.016,1),Roughness=.3)
Z=.75; r=.19
def arc(cx,cy,rx,ry,a,b,n=40): return [(cx+rx*math.cos(math.radians(a+(b-a)*i/n)),cy+ry*math.sin(math.radians(a+(b-a)*i/n)),Z) for i in range(n+1)]
def rnd(p,rad=.35):  # redondea esquinas de una poligonal
    o=[p[0]]
    for i in range(1,len(p)-1):
        A,B,C=map(Vector,(p[i-1],p[i],p[i+1])); u=(A-B).normalized(); v=(C-B).normalized(); s=B+u*rad; e=B+v*rad
        o+=[tuple((1-t)**2*s+2*t*(1-t)*B+t*t*e) for t in [j/12 for j in range(13)]]
    return o+[p[-1]]
def dig(ch,x):
    w,h,y0=2.7,4.6,.9; cx=x+w/2
    for k,o in enumerate((0,)):
        if ch=='2':
            R1=w/2-o; top=arc(cx,y0+h-w/2,R1,R1,168,-35); bx=x+o*1.05
            p=top+rnd([top[-1],(bx+(.0),y0+o,Z),(x+w-(0),y0+o,Z)],.3)[1:]
            if o: p=top+rnd([top[-1],(x+o*2.0,y0+o,Z),(x+w,y0+o,Z)],.25)[1:]
        elif ch=='0':
            rr=w/2-o; m=y0+h/2; p=[(cx+rr,m+.26,Z)]+arc(cx,y0+h-w/2,rr,rr,0,180)+arc(cx,y0+w/2,rr,rr,180,360)+[(cx+rr,m-.26,Z)]
        else:
            p=rnd([(x,y0+h-o,Z),(x+w-o*1.75,y0+h-o,Z),(x+w*.36-o*.55*1.0,y0,Z)],.28) if o else rnd([(x,y0+h,Z),(x+w,y0+h,Z),(x+w*.36,y0,Z)],.28)
        # las puntas del tubo doblan hacia la pared
        p=[(p[0][0],p[0][1],.05)]+[(p[0][0],p[0][1],Z-.12)]+p+[(p[-1][0],p[-1][1],Z-.12),(p[-1][0],p[-1][1],.05)]
        curve('n',p,r,tub,poly=True)
        for e in (p[0],p[-1]): curve('cap',[(e[0],e[1],0),(e[0],e[1],.42)],r+.07,blk,poly=True)
        for i in (len(p)//4,len(p)*3//5):
            q=p[i]; curve('s',[(q[0],q[1],0),(q[0],q[1],Z-.1)],.045,met,poly=True)
for c,x in zip('2027',(.75,4.35,7.95,11.55)): dig(c,x)
catcher(); world((.9,.92,1),.5 if not on else .35); area((-3,14,13),6,6,900 if not on else 420,(1,.97,.93),(7,3,0))
render(W,H,ppu,S,f'/home/claude/foco/neon_{sys.argv[1]}.png')
