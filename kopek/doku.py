# köpek dokuları: python3 kopek/doku.py <hazırlık klasörü> <tex/kopek-ad>
import sys;from PIL import Image
d,o=sys.argv[1:3];g=lambda f:Image.open(f'{d}/{f}.img').convert('RGB')
def yaz(im,n,ad,q):im.resize((n,n),Image.LANCZOS).save(o+ad+'.webp',quality=q,method=6)
yaz(g('renk'),1024,'',84);yaz(g('renk'),512,'-k',80);yaz(g('norm'),1024,'-norm',80);yaz(g('orm'),512,'-orm',78)
