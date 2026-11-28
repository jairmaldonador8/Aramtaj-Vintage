# Usage: python entregables/_shared/preview.py <pdf> <out.png> [dpi] [maxpages]
import sys, pymupdf
from PIL import Image
pdf,out=sys.argv[1],sys.argv[2]; dpi=int(sys.argv[3]) if len(sys.argv)>3 else 45; mx=int(sys.argv[4]) if len(sys.argv)>4 else 40
d=pymupdf.open(pdf); ims=[]
for i,pg in enumerate(d):
    if i>=mx: break
    p=pg.get_pixmap(dpi=dpi); ims.append(Image.frombytes('RGB',[p.width,p.height],p.samples))
cols=min(4,len(ims)); rows=(len(ims)+cols-1)//cols; w=max(i.width for i in ims); h=max(i.height for i in ims)
s=Image.new('RGB',(cols*(w+12),rows*(h+12)),(120,120,120))
for k,im in enumerate(ims): s.paste(im,((k%cols)*(w+12),(k//cols)*(h+12)))
s.save(out); print(len(d),'pages')
