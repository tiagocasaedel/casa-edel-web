from PIL import Image
import numpy as np
D='/home/claude/casa-edel-web/img/portada/'
for k,sc,dy in (('central',1.0,150),('express',.88,62)):
    for s in ('on','off'):
        i=Image.open(f'/tmp/{k}_{s}.png').convert('RGBA'); a=np.array(i).astype(np.float32); x=np.arange(1800)[None]; a[...,3]*=np.clip(np.minimum(x,1799-x)/45,0,1); 
        if s=='off': a[...,:3]*=.6
        i=Image.fromarray(a.astype(np.uint8))
        w,h=int(1800*sc),int(1200*sc); i=i.resize((w,h),Image.LANCZOS); c=Image.new('RGBA',(1800,1200),(0,0,0,0)); c.paste(i,((1800-w)//2,dy)); c.save(D+f'local-{k}-{s}.webp',quality=86,alpha_quality=90,method=6); c.resize((1000,667),Image.LANCZOS).save(D+f'local-{k}-{s}-m.webp',quality=84,alpha_quality=88,method=6)
