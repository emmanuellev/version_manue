from PIL import Image
import numpy as np, cv2
def interieur(img,seed):
    a=np.array(img); g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    dark=(g<90).astype(np.uint8)
    # region fill of non-dark connected to seed
    m=np.zeros((g.shape[0]+2,g.shape[1]+2),np.uint8)
    reg=(1-dark)*255
    reg=reg.astype(np.uint8).copy()
    cv2.floodFill(reg,m,seed,128)
    inside=(reg==128)
    # add pupil: fill holes
    ins=inside.astype(np.uint8)*255
    cnts,_=cv2.findContours(ins,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    out=np.zeros_like(ins); cv2.drawContours(out,cnts,-1,255,-1)
    return out>0
def lid(img,frac):
    a=np.array(img).copy()
    for seed in [(400,610),(750,610)]:
        ins=interieur(img,seed)
        ys,xs=np.nonzero(ins); y0,y1=ys.min(),ys.max()
        cut=int(y0+(y1-y0)*frac)
        sel=ins.copy(); sel[cut:]=False
        sel=cv2.dilate(sel.astype(np.uint8),np.ones((3,3),np.uint8))>0
        a[sel]=(212,202,194)
        row=np.nonzero(ins[cut])[0]
        cv2.line(a,(int(row.min())-2,cut),(int(row.max())+2,cut),(20,18,20),8,cv2.LINE_AA)
    return Image.fromarray(a)
f=Image.open('b_ferme.jpg')
lid(f,0.5).save('y_clos.jpg',quality=95)
lid(f,0.42).save('y_las.jpg',quality=95)
g=Image.new('RGB',(720,360))
for i,n in enumerate(['y_clos','y_las']): g.paste(Image.open(n+'.jpg').crop((357,520,797,960)).resize((360,360)),(i*360,0))
g.save('faces2.png')
def clos(img):
    a=np.array(img).copy()
    for seed in [(400,610),(750,610)]:
        ins=interieur(img,seed)
        ys,xs=np.nonzero(ins); y0,y1=ys.min(),ys.max(); cut=int(y0+(y1-y0)*0.62)
        sel=cv2.dilate(ins.astype(np.uint8),np.ones((3,3),np.uint8))>0
        a[sel]=(212,202,194)
        row=np.nonzero(ins[cut])[0]
        cv2.ellipse(a,((int(row.min())+int(row.max()))//2,cut-14),((int(row.max())-int(row.min()))//2,18),0,10,170,(20,18,20),8,cv2.LINE_AA)
    return Image.fromarray(a)
clos(f).save('y_clos.jpg',quality=95)
Image.open('y_clos.jpg').crop((357,520,797,960)).resize((360,360)).save('faces3.png')
def triste(img):
    a=np.array(img).copy(); H,W=a.shape[:2]
    for seed,inner_right in [((400,610),True),((750,610),False)]:
        ins=interieur(img,seed)
        ys,xs=np.nonzero(ins); y0,y1=ys.min(),ys.max(); xa,xb=xs.min(),xs.max()
        hi=y0+(y1-y0)*0.22; lo=y0+(y1-y0)*0.5
        yl,yr=(lo,hi) if inner_right else (hi,lo)
        Y,X=np.mgrid[0:H,0:W]
        cut=yl+(yr-yl)*(X-xa)/(xb-xa)
        sel=ins&(Y<cut)
        sel=cv2.dilate(sel.astype(np.uint8),np.ones((3,3),np.uint8))>0
        a[sel]=(212,202,194)
        cv2.line(a,(int(xa)-2,int(yl)),(int(xb)+2,int(yr)),(20,18,20),8,cv2.LINE_AA)
    return Image.fromarray(a)
triste(f).save('y_las.jpg',quality=95)
Image.open('y_las.jpg').crop((357,520,797,960)).resize((360,360)).save('faces4.png')
