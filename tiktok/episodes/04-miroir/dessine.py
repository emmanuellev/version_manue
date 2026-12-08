from PIL import Image, ImageDraw, ImageFilter
import numpy as np, cv2
k=1080/576
im=Image.open('r1.jpg').convert('RGB').resize((1080,1920),Image.LANCZOS)
a=np.array(im)
def efface(box,thr=110,dil=9):
    x0,y0,x1,y1=box
    g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    m=np.zeros(g.shape,np.uint8)
    sub=(g[y0:y1,x0:x1]<thr).astype(np.uint8)*255
    m[y0:y1,x0:x1]=sub
    m=cv2.dilate(m,np.ones((dil,dil),np.uint8))
    return cv2.inpaint(a,m,12,cv2.INPAINT_TELEA)
# mouth zone original ~ (270,410)-(345,440)
B=[int(v*k) for v in (265,405,350,445)]
nu=efface(B)
Image.fromarray(nu).save('nu.png')
print(B)
S=3  # supersample
W,H=1080*S,1920*S
nuI=Image.fromarray(nu)
def calque():
    return Image.new('RGBA',(W,H),(0,0,0,0))
def pose(base,c):
    c=c.resize((1080,1920),Image.LANCZOS)
    b=base.convert('RGBA'); b.alpha_composite(c); return b.convert('RGB')
cx,cy=577,797
LW=7
def bouche(w,h,lang=True):
    c=calque(); d=ImageDraw.Draw(c)
    if w==0:
        d.arc([(cx-62)*S,(cy-40)*S,(cx+62)*S,(cy+14)*S],25,155,fill=(20,18,20,255),width=LW*S)
        return c
    bx=[(cx-w/2)*S,(cy-h/2+4)*S,(cx+w/2)*S,(cy+h/2+4)*S]
    d.ellipse(bx,fill=(70,26,34,255),outline=(20,18,20,255),width=LW*S)
    if lang:
        m=Image.new('L',(W,H),0); ImageDraw.Draw(m).ellipse([bx[0]+LW*S,bx[1]+LW*S,bx[2]-LW*S,bx[3]-LW*S],fill=255)
        t=calque(); ImageDraw.Draw(t).ellipse([(cx-w*0.32)*S,(cy+h*0.12+4)*S,(cx+w*0.32)*S,(cy+h*0.9+4)*S],fill=(232,110,128,255))
        t.putalpha(Image.fromarray(np.minimum(np.array(t.split()[3]),np.array(m))))
        c.alpha_composite(t)
    return c
pose(nuI,bouche(0,0)).save('b_ferme.jpg',quality=95)
pose(nuI,bouche(46,30,False)).save('b_petit.jpg',quality=95)
pose(nuI,bouche(66,50)).save('b_moyen.jpg',quality=95)
pose(nuI,bouche(84,74)).save('b_grand.jpg',quality=95)
# eyes
yeux=[(442,660),(709,660)]; R=76
EB=[340,560,820,760]
def sans_yeux():
    return Image.fromarray(efface(EB,thr=110,dil=7))
ne=sans_yeux()
def clos(base):
    c=calque(); d=ImageDraw.Draw(c)
    for (x,y) in yeux:
        d.arc([(x-R)*S,(y-R*0.55)*S,(x+R)*S,(y+R*0.55)*S],10,170,fill=(20,18,20,255),width=LW*S)
    return pose(base,c)

# closed eyes on mouth-less + mouth from ferme composited later by parler: need full image w/ eyes closed
ec=Image.fromarray(efface(EB,thr=110,dil=7)) if False else None
def las(base):
    c=calque(); d=ImageDraw.Draw(c)
    for (x,y) in yeux:
        r=R-5; cut=y-R*0.08
        m=Image.new('L',(W,H),0); ImageDraw.Draw(m).ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=255)
        ImageDraw.Draw(m).rectangle([0,cut*S,W,H],fill=0)
        f=calque(); ImageDraw.Draw(f).rectangle([0,0,W,H],fill=(214,204,196,255)); f.putalpha(m)
        c.alpha_composite(f)
        import math
        dx=math.sqrt(max(r*r-(cut-y)**2,0))
        d.line([(x-dx)*S,cut*S,(x+dx)*S,cut*S],fill=(20,18,20,255),width=LW*S)
    return pose(base,c)
# blink image: eyes erased then closed arcs, full face (mouth ferme)
bl=Image.fromarray(efface(EB,thr=110,dil=7))
bl=clos(bl); bl.save('y_clos.jpg',quality=95)
las(Image.open('b_ferme.jpg')).save('y_las.jpg',quality=95)
g=Image.new('RGB',(4*360,2*360))
for i,f in enumerate(['b_ferme','b_petit','b_moyen','b_grand','y_clos','y_las']):
    g.paste(Image.open(f+'.jpg').crop((357,520,797,960)).resize((360,360)),((i%4)*360,(i//4)*360))
g.save('faces.png')
