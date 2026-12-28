from rembg import remove,new_session
from PIL import Image
import numpy as np, cv2
s=new_session('isnet-general-use'); D='/home/claude/casa-edel-web/img/portada/'
sh=Image.new('RGB',(1800,760),(28,42,120)); 
for k,n in enumerate(['cable','disyuntor','pinza','termica','led','llave']):
    i=Image.open(D+f'dark/{n}-1000.webp').convert('RGB'); o=remove(i,session=s,post_process_mask=False); a=np.array(o).astype(np.float32)
    al=a[...,3]/255; al=np.clip((al-.25)/.65,0,1)
    if n=='cable':   # el hueco del rollo: fondo azul oscuro, sin rojo
        r=np.array(i).astype(np.float32); hole=((r[...,0]<34)&(r.max(2)<75)).astype(np.uint8); hole=cv2.morphologyEx(hole,cv2.MORPH_OPEN,np.ones((9,9)))
        nn,l,st,_=cv2.connectedComponentsWithStats(hole); h=np.zeros_like(al)
        for j in range(1,nn):
            if st[j,4]>6000: h[l==j]=1
        al=al*(1-cv2.GaussianBlur(h,(0,0),1.5))
    a[...,3]=al*255; o=Image.fromarray(a.astype(np.uint8)); o=o.resize((600,750),Image.LANCZOS); o.save(D+f'pendulo-{n}.webp',quality=86,alpha_quality=90,method=6)
    t=o.resize((600,750)); sh.paste(t.resize((300,375)),(k*300,0),t.resize((300,375)))
    if k<3: sh.paste(t.resize((300,375)),(k*600,380),t.resize((300,375)))
sh.save('cut.png')
