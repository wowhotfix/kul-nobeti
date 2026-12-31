# Köz çatlaklarının ışık resmi: python3 boss/isi.py <renk.img> <boss3-yan.webp> [mor]. mor: Küllerin Beyi'nin mor taşları. Boyadaki turuncu bulunur, biraz kalınlaştırılır, çevresine sıcak hale eklenir
import sys
from PIL import Image,ImageFilter
import numpy as np
a=(np.asarray(Image.open(sys.argv[1]).convert('RGB'))/255.)**2.2;r,g,b=a[...,0],a[...,1],a[...,2]
M=Image.fromarray(((np.clip((np.minimum(r*1.6,b)-2.2*g-.015)/.05,0,1) if sys.argv[3:]==['mor'] else np.clip((g-1.4*b-.02)/.07,0,1)*(r>1.9*g)*np.clip((r-.12)/.15,0,1))*255).astype('uint8'))
f=lambda x:np.asarray(x)/255.
e=np.clip(f(M.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5)))+f(M.filter(ImageFilter.GaussianBlur(14)))*1.1,0,1)
Image.fromarray((e*255).astype('uint8')).resize((512,512),Image.LANCZOS).convert('RGB').save(sys.argv[2],quality=82,method=6)
