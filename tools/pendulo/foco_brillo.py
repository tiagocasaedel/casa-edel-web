import numpy as np, cv2
i=cv2.imread('o.png',-1).astype(np.float32); a=i[...,3:]/255; rgb=i[...,:3]
b,g,r=[rgb[...,k] for k in range(3)]
m=((r>225)&(g>110)&(g<200)&(b<110)&(i[...,3]>240)).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(m); k=1+np.argmax(s[1:,4]); m=(l==k).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)))
d=cv2.distanceTransform(m,cv2.DIST_L2,5); print(s[k],d.max())
t=np.clip(d/16,0,1); t=t*t*(3-2*t); t=cv2.GaussianBlur(t,(0,0),4)*m; t=t[...,None]
edge=np.array([18,120,255.]); core=np.array([190,238,255.])
sm=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)[...,None]
rgb=rgb*(1-sm)+(edge*(1-t)+core*t)*sm
# resplandor tibio dentro y fuera del vidrio
gl=(cv2.GaussianBlur(m.astype(np.float32),(0,0),14)*.55+cv2.GaussianBlur(m.astype(np.float32),(0,0),45)*.5)[...,None]*(1-sm); gl=np.clip(gl,0,.75)
c=np.array([60,165,255.])
A=gl+a*(1-gl); P=(c*gl+rgb*a*(1-gl))/np.maximum(A,1e-4)
o=np.concatenate([P,A*255],2).clip(0,255).astype(np.uint8); cv2.imwrite('o2.png',o)
