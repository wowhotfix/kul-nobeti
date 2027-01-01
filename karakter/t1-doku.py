# T1 zırhının dokuları: python3 -I karakter/t1-doku.py <hazırlık klasörü> <tex klasörü> zirh1b.bin [zirh1c]. zirh1b-metal: G pürüz, B metal; lacivert kumaş ve deri metal gibi parlamaz
import sys,numpy as np
from PIL import Image
d,o=sys.argv[1:3];ad=sys.argv[4] if len(sys.argv)>4 else 'zirh1b';rd=lambda f,z:np.asarray(Image.open(f'{d}/{f}.img').convert('RGB').resize((z,z),Image.LANCZOS)).astype(np.float32)/255
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
c=rd('renk',2048)
# kasıkta görünmeyen yerleri Tripo metal gibi boyamış, koşarken beyaz parlıyor: o üçgenler lacivert kumaşa boyanır
import json,struct
from PIL import ImageDraw,ImageFilter
h=open(sys.argv[3],'rb').read();L=struct.unpack('<I',h[:4])[0];M=json.loads(h[4:4+L])['meta'][0];B=4+L;ar=lambda t,k,w:np.frombuffer(h,t,M['n']*w,B+M[k]).reshape(-1,w)
P=ar(np.int16,'p',3)/32767*M['e'];U=ar(np.uint16,'u',2)/65535*2048;X=np.frombuffer(h,np.uint16,M['i'],B+M['x']).reshape(-1,3);NN=ar(np.int8,'q',4)/127;NY=NN[:,1];IC=-NN[:,0]*np.sign(P[:,0])
yer=Image.new('L',(2048,2048));dr=ImageDraw.Draw(yer);q=P[X].mean(1);G=np.cross(P[X[:,1]]-P[X[:,0]],P[X[:,2]]-P[X[:,0]]);ny=(G/np.maximum(np.linalg.norm(G,axis=1,keepdims=True),1e-12))[:,1];sec=(abs(q[:,0])<.085)&(q[:,1]>.66)&(q[:,1]<.93)&((ny<-.25)|(abs(q[:,0])<.05))&(abs(q[:,2])<.12);sec|=(abs(q[:,0])<.12)&(q[:,1]>.7)&(q[:,1]<.92)&(q[:,2]>-.08)&((IC[X].mean(1)>.45)|(NN[X,2].mean(1)<-.2))
for t in X[sec]:dr.polygon([tuple(v) for v in U[t]],fill=255)
yer=np.asarray(yer.filter(ImageFilter.MaxFilter(5))).astype(np.float32)/255;mavi=ss(.03,.07,c[...,2]-c[...,0])*(1-ss(.35,.5,c.max(2)));yer=yer*(1-mavi)
print('boyanan üçgen',sec.sum());c=c*(1-yer[...,None])+np.array([.035,.06,.15],np.float32)*yer[...,None]
r,g,b=c[...,0],c[...,1],c[...,2]
bez=np.maximum(yer,ss(.05,.11,(b-r))*(1-ss(.35,.5,c.max(2))));altin=ss(.2,.42,(r-b)/np.maximum(r,.05))*ss(.3,.5,r)
c=c*(1+altin[...,None]*np.array([.55,.25,-.35],np.float32));im=Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8))
im.save(o+'/'+ad+'-renk.webp',quality=80,method=6);im.resize((1024,1024),Image.LANCZOS).save(o+'/'+ad+'-renk-k.webp',quality=82,method=6)
m=rd('orm',1024);z=np.asarray(Image.fromarray((bez*255).astype(np.uint8)).resize((1024,1024)))/255.
q=np.stack([0*z,np.maximum(np.clip(m[...,1],.28,1),z*.85),m[...,2]*(1-z)],2);Image.fromarray((q*255).astype(np.uint8)).save(o+'/'+ad+'-metal.webp',quality=80,method=6)
Image.fromarray((rd('norm',1024)*255).astype(np.uint8)).save(o+'/'+ad+'-normal.webp',quality=84,method=6);print('kumaş %',bez.mean()*100,'altın %',altin.mean()*100,'metal',m[...,2].mean(),'pürüz',m[...,1].mean())
