# halo de camara sobre lo que tiene luz propia + exportacion a la web
import cv2,numpy as np
from PIL import Image
D='/home/claude/casa-edel-web/img/portada/'
for s in 'ce':
    for k in 'dm':
        for n in '01':
            a=np.array(Image.open(f'/home/claude/cuadra/{s}_{k}{n}.png').convert('RGBA')).astype(np.float32)/255; al=a[...,3:]; lin=(a[...,:3]**2.2)*al
            if n=='1':
                y=lin.max(2,keepdims=True); br=lin*np.clip((y-.52)/.4,0,1); W=a.shape[1]; g=sum(cv2.GaussianBlur(br,(0,0),W*r)*w for r,w in ((.0025,.30),(.009,.26),(.032,.30))); g=g*np.array([1.0,.80,.58])
                out=lin+g*(1-lin); ga=np.clip(g.max(2,keepdims=True)*1.5,0,1); A=al+ga*(1-al)
            else: out=lin; A=al
            c=np.clip(out/np.maximum(A,1e-4),0,1)**(1/2.2); o=(np.concatenate([c,A],2)*255+.5).clip(0,255).astype(np.uint8); i=Image.fromarray(o)
            i.save(D+f'local-{"central" if s=="c" else "express"}-{k}{n}.webp',quality=84 if n=='1' else 78,alpha_quality=88,method=6)
