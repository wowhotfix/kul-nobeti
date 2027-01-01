# T2 zırhının dokuları: python3 -I karakter/t2-doku.py <hazırlık klasörü> <tex klasörü>. zirh2-kor: çatlakların parlama haritası (0 sönük, 1 akkor)
import sys,numpy as np
from PIL import Image,ImageFilter
d,o=sys.argv[1:3];im=Image.open(d+'/renk.img').convert('RGB');c=np.asarray(im).astype(np.float32)/255
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
r,g,b=c[...,0],c[...,1],c[...,2];s=(r-b)/np.maximum(r,.05);q=g/np.maximum(r,.05)
k=ss(.55,.8,s)*ss(.32,.62,r)*ss(.17,.27,q);k=k*(.45+.55*ss(.3,.62,q))
m=Image.fromarray((k*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)).resize((1024,1024),Image.LANCZOS);m.convert('RGB').save(o+'/zirh2-kor.webp',quality=84,method=6)
im.save(o+'/zirh2-renk.webp',quality=80,method=6);im.resize((1024,1024),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,50,2)).save(o+'/zirh2-renk-k.webp',quality=82,method=6)
Image.open(d+'/norm.img').convert('RGB').resize((1024,1024),Image.LANCZOS).save(o+'/zirh2-normal.webp',quality=84,method=6);print('parlayan %',(k>.3).mean()*100)
