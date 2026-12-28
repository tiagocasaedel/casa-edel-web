import cv2,numpy as np
from PIL import Image
def L(f): return cv2.imread(f,-1).astype(np.float32)
def sv(a,f,w,q=88):
    im=Image.fromarray(cv2.cvtColor(a.clip(0,255).astype(np.uint8),cv2.COLOR_BGRA2RGBA)); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); im.save(f,quality=q,alpha_quality=90,method=6)
D='/home/claude/casa-edel-web/img/portada/'
for k in 'ab':
    i=L(f'cab_{k}.png'); a=i[...,3]/255; a=np.clip((a-.035)/.965,0,1); h,w=a.shape
    x=np.linspace(0,1,w)[None]; y=np.linspace(0,1,h)[:,None]
    f=(np.clip((1-x)/.12,0,1)*np.clip(y/.12,0,1)) if k=='a' else (np.clip(x/.12,0,1)*np.clip((1-y)/.12,0,1))
    i[...,3]=a*f*255; cv2.imwrite(f'c_{k}.png',i.astype(np.uint8)); sv(i,D+f'pendulo-cables-{k}.webp',1100)
off=L('neon_off.png'); on=L('neon_on.png')
def fade(i):
    a=np.clip((i[...,3]/255-.03)/.97,0,1); h,w=a.shape
    x=np.linspace(0,1,w)[None]; y=np.linspace(0,1,h)[:,None]; i[...,3]=a*np.clip(np.minimum(x,1-x)/.03,0,1)*np.clip(np.minimum(y,1-y)/.07,0,1)*255; return i
off=fade(off); on=fade(on)
m=((on[...,:3].min(2)>150)&(on[...,3]>200)).astype(np.uint8); s=on.shape[1]/900
d=cv2.distanceTransform(m,cv2.DIST_L2,5); t=np.clip(d/(6.5*s),0,1); t=(t*t*(3-2*t))[...,None]
sm=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)[...,None]
rgb=on[...,:3]*(1-sm)+(np.array([90,196,255.])*(1-t)+np.array([225,248,255.])*t)*sm; a=on[...,3:]/255
g=np.clip(cv2.GaussianBlur(m.astype(np.float32),(0,0),7*s)*.75+cv2.GaussianBlur(m.astype(np.float32),(0,0),20*s)*.7,0,.85)
h,w=g.shape; x=np.linspace(0,1,w)[None]; y=np.linspace(0,1,h)[:,None]; g=g*np.clip(np.minimum(x,1-x)/.05,0,1)*np.clip(np.minimum(y,1-y)/.13,0,1)
g=g[...,None]*(1-sm); A=g+a*(1-g); P=(np.array([70,170,255.])*g+rgb*a*(1-g))/np.maximum(A,1e-4)
o=np.concatenate([P,A*255],2); cv2.imwrite('n_on.png',o.clip(0,255).astype(np.uint8)); cv2.imwrite('n_off.png',off.astype(np.uint8))
sv(o,D+'pendulo-2027-on.webp',1400); sv(off,D+'pendulo-2027-off.webp',1400)
