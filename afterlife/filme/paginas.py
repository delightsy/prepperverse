import numpy as np,cv2,math,random
from PIL import Image,ImageDraw,ImageFont
W,H=1500,2100;rg=np.random.default_rng(7);F=lambda n,s:ImageFont.truetype(f'f/{n}.ttf',s)
def fbm(w,h,e,o=6,s=0):
    r=np.random.default_rng(s);z=np.zeros((h,w),np.float32);a=1
    for i in range(o):
        n=max(2,int(e*2**i));z+=a*cv2.resize(r.random((n*h//w+2,n+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);a*=.55
    return (z-z.min())/(z.max()-z.min())
def pergaminho(s):
    a=fbm(W,H,3,7,s);b=fbm(W,H,18,5,s+50);y,x=np.mgrid[0:H,0:W];bd=np.minimum.reduce([x,W-x,y,H-y])/W;t=np.clip(1-bd*5.5+(a-.5)*.7,0,1)**1.6
    c=np.array([222,196,150])*(.80+.24*a[...,None])*(.94+.10*b[...,None]);c=c*(1-t[...,None]*.62)+np.array([92,58,28])*t[...,None]*.62
    r=np.random.default_rng(s)
    for _ in range(5):
        cx,cy,R=r.integers(0,W),r.integers(0,H),r.integers(60,260);d=np.hypot(x-cx,y-cy)/R+(a-.5)*.5;m=np.clip(1-abs(d-1)*7,0,1)*.16+np.clip(1-d,0,1)*.07;c*=(1-m[...,None]*np.array([.6,.8,1.1]))
    c*=(1+.035*rg.normal(size=(H,W,1)));return np.clip(c,0,255)
def gravar(arq,w,h):
    im=Image.open(arq).convert('RGBA');bb=im.getbbox();im=im.crop(bb);k=min(w/im.width,h/im.height);im=im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS);a=np.asarray(im).astype(np.float32)/255;al=a[...,3];g=a[...,:3].mean(-1)
    g=np.where(al>.5,g,1);v=g[al>.5];g=np.clip((g-np.percentile(v,2))/(np.percentile(v,97)-np.percentile(v,2)),0,1)
    cl=cv2.createCLAHE(3,(6,6)).apply((g*255).astype(np.uint8))/255.;g=(.45*g+.55*cl).astype(np.float32);bl=cv2.GaussianBlur(g,(0,0),1.2);hh,ww=g.shape;y,x=np.mgrid[0:hh,0:ww].astype(np.float32);rel=cv2.GaussianBlur(g,(0,0),9)*26
    t=np.zeros_like(g)
    for ang,per,l0,l1 in((38,6.2,.0,.86),(-40,6.6,.0,.52),(4,6.0,.0,.27)):
        r=math.radians(ang);f=(x*math.sin(r)+y*math.cos(r)+rel)/per;on=.5+.5*np.cos(f*2*math.pi);lar=np.clip((l1-bl)/(l1-l0),0,1)*.92;t=np.maximum(t,np.clip((on-(1-lar))*4,0,1)*(lar>.02))
    e=np.hypot(cv2.Sobel(bl,cv2.CV_32F,1,0),cv2.Sobel(bl,cv2.CV_32F,0,1));ea=np.hypot(cv2.Sobel(cv2.GaussianBlur(al,(0,0),1.4),cv2.CV_32F,1,0),cv2.Sobel(cv2.GaussianBlur(al,(0,0),1.4),cv2.CV_32F,0,1))
    t=np.maximum(t,np.clip((e-.42)*2.2,0,1));t=np.maximum(np.where(al>.4,t,0),np.clip(ea*.9,0,1))
    nz=(fbm(ww,hh,9,5,2)-.5)*.16;u,vv=x/ww,y/hh
    lado=(al[:,:3].mean()>.12,al[:,-3:].mean()>.12);fb=(.30 if 'bruxa' in arq else .20) if al[-4:].mean()>.12 else 0
    fd=np.ones_like(t)
    if fb:fd*=np.clip((1-vv+nz)/fb,0,1)**1.3
    if lado[0]:fd*=np.clip((u+nz)/.14,0,1)
    if lado[1]:fd*=np.clip((1-u+nz)/.14,0,1)
    return cv2.GaussianBlur((t*fd).astype(np.float32),(0,0),.7)
SEP=np.array([40,20,10]);SAN=np.array([128,14,10])
def tinta(p,m,x,y,c=SEP,f=.93):
    h,w=m.shape;y0,x0=max(0,y),max(0,x);y1,x1=min(H,y+h),min(W,x+w);mm=(m[y0-y:y1-y,x0-x:x1-x]*f)[...,None];p[y0:y1,x0:x1]=p[y0:y1,x0:x1]*(1-mm)+c*mm
class Folha:
    def __init__(s,seed):s.p=pergaminho(seed);s.k=Image.new('L',(W,H));s.r=Image.new('L',(W,H));s.dk=ImageDraw.Draw(s.k);s.dr=ImageDraw.Draw(s.r)
    def fim(s,arq):
        fa=.72+.4*fbm(W,H,60,4,3)
        for l,c in((s.k,SEP),(s.r,SAN)):m=cv2.GaussianBlur(np.asarray(l).astype(np.float32)/255,(0,0),.8)*np.clip(fa,0,1);tinta(s.p,m,0,0,c)
        Image.fromarray(s.p.clip(0,255).astype(np.uint8)).save(arq,quality=93)
def moldura(d,x0,y0,x1,y1):
    d.rectangle((x0,y0,x1,y1),outline=235,width=4);d.rectangle((x0+13,y0+13,x1-13,y1-13),outline=200,width=2)
    for cx,cy in((x0,y0),(x1,y0),(x0,y1),(x1,y1)):
        for r in(44,30,14):d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=235,width=3)
        for k in range(8):a=k*math.pi/4;d.line((cx,cy,cx+44*math.cos(a),cy+44*math.sin(a)),fill=220,width=2)
def runa(d,x,y,h,s,f=230,w=5):
    r=random.Random(s);d.line((x,y,x,y+h),fill=f,width=w)
    for _ in range(r.choice((2,3))):a=r.uniform(0,.8)*h;d.line((x,y+a,x+r.choice((-1,1))*h*.38,y+a+r.uniform(-.35,.35)*h),fill=f,width=w)
def circulo(d,cx,cy,R,n=7,f=230):
    for r,w in((R,6),(R*.86,3),(R*.60,3)):d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=f,width=w)
    p=[(cx+R*.84*math.sin(k*2*math.pi/n),cy-R*.84*math.cos(k*2*math.pi/n)) for k in range(n)]
    for k in range(n):d.line((*p[k],*p[(k+3)%n]),fill=f,width=3)
    for k in range(18):a=k*math.pi/9;runa(d,cx+R*.93*math.sin(a),cy-R*.93*math.cos(a)-R*.04,R*.08,k,f,3)
T={'bruxa':('Da Bruxa',['lucem portat'],'Antes do sino, antes da serra ter nome, uma mulher acendeu a primeira vela e a noite respondeu. Dela descendem todas as que sabem pedir. A bruxa não cria o poder: toma emprestado, e paga. Reconhece-se pela chama que se inclina quando ela passa e pelo sal que não lhe atravessa a soleira. Não minta diante dela. O que ela escreve neste livro acontece.','Tudo o que ela acende, alguém apaga.'),
 'vampiro':('Do Vampiro',['bis natus'],'Morreu uma vez e recusou a segunda. Caminha entre os convidados, fala baixo, conhece o nome de seus avós. Não respira, salvo por educação. A sede é antiga e tem boas maneiras. Só entra onde é chamado; por isso será gentil. Teme o sol, a madeira viva e o fim das conversas. Se ele sorrir para você, conte os passos até a porta.','Não o convide. Nunca o convide.'),
 'lobo':('Do Lobisomem',['luna vocat'],'Vinte e sete dias é homem, e sofre como homem. Na noite cheia os ossos se partem um a um para caber no outro. Não reconhece mãe, irmão ou promessa. O pelo nasce por dentro. Ouve um coração a meia légua e corre mais do que o medo. Sua mordida é veneno até para os mortos. Ao amanhecer chora, e não sabe por quem.','Quando os cães calarem, corra.'),
 'dupla':('Da Duplicata',['eadem facies'],'A natureza não perdoa quem vence a morte, e de tempos em tempos devolve o mesmo rosto. São duas, separadas por séculos, iguais até na cicatriz. O sangue de uma desfaz o que o sangue da outra selou. Quando se encontram, um espelho mente. Observe o reflexo com atenção: a verdadeira pisca. A outra apenas espera.','Uma delas não é você.')}
def texto(f,t,seed):
    nome,lat,corpo,nota=t;d,r=f.dk,f.dr;moldura(d,110,110,W-110,H-110);r.text((W/2,225),nome,font=F('gotica',150),fill=245,anchor='mt');d.line((330,430,W-330,430),fill=220,width=3);[d.regular_polygon((W/2+k*40,430,12),4,rotation=0,fill=230) for k in(-1,0,1)]
    x0,x1,y=230,W-230,520;fo=F('fell',61);cap=corpo[0];r.rectangle((x0,y,x0+235,y+235),outline=240,width=5);r.text((x0+118,y+118),cap,font=F('gotica',235),fill=245,anchor='mm');ws=corpo[1:].split();l=''
    def lim():return x0+265 if y<750 else x0
    first=True
    for w in ws+['\0']:
        q=(l+' '+w).strip()
        if w=='\0' or fo.getlength(q)>x1-lim():
            pal=l.split()
            if w!='\0' and len(pal)>1:
                sp=(x1-lim()-sum(fo.getlength(p) for p in pal))/(len(pal)-1);x=lim()
                for p in pal:d.text((x,y),p,font=fo,fill=238);x+=fo.getlength(p)+sp
            else:d.text((lim(),y),l,font=fo,fill=238)
            y+=80;l=w
        else:l=q
    im=Image.new('L',(1100,130));ImageDraw.Draw(im).text((550,60),nota,font=F('felli',74),fill=240,anchor='mm');im=im.rotate(3,expand=True,resample=3);f.r.paste(255,(200,y+30),im)
    yb=min(H-330,y+190)
    if yb+230<H-120:
        for k in range(9):runa(d,360+k*98,yb+20,100,seed*10+k,215)
def ilustra(f,arq,t,seed,alt=1330):
    d=f.dk;moldura(d,110,110,W-110,H-110);cy=1010
    circulo(d,W/2,cy-60,560,7+seed%3,95)
    m=gravar(arq,1060,alt);h,w=m.shape;x,y=(W-w)//2,1660-h
    # apaga o círculo atrás da figura
    al=np.asarray(Image.open(arq).convert('RGBA').crop(Image.open(arq).convert('RGBA').getbbox()).resize((w,h)))[...,3];f.k.paste(0,(x,y),Image.fromarray((al>90).astype(np.uint8)*255))
    tinta(f.p,m,x,y);f.dr.text((W/2,1770),t[0],font=F('gotica',128),fill=245,anchor='mt');d.text((W/2,1935),t[1][0],font=F('felli',52),fill=225,anchor='mt')
for i,(k,a) in enumerate((('bruxa','g_bruxa'),('vampiro','g_vamp'),('lobo','g_lobo'),('dupla','g_dupla'))):
    f=Folha(20+i);ilustra(f,a+'.png',T[k],i,1330 if k!='dupla' else 1000);f.fim(f'pg_{k}_e.jpg');f=Folha(40+i);texto(f,T[k],i);f.fim(f'pg_{k}_d.jpg')
f=Folha(61);circulo(f.dk,W/2,H/2-120,520);f.dr.text((W/2,H/2-120),'Bestiário',font=F('gotica',230),fill=245,anchor='mm');f.dk.text((W/2,H-440),'o que caminha depois do fim',font=F('felli',78),fill=235,anchor='mm');moldura(f.dk,110,110,W-110,H-110);f.fim('pg_rosto.jpg')
# capa: máscara do relevo dourado
c=Image.new('L',(W,H));d=ImageDraw.Draw(c);moldura(d,90,90,W-90,H-90);moldura(d,150,150,W-150,H-150);circulo(d,W/2,H/2-100,470,7,255)
d.ellipse((W/2-190,H/2-290,W/2+190,H/2+90),fill=0,outline=255,width=9)
R=165;d.ellipse((W/2-R,H/2-100-R,W/2+R,H/2-100+R),fill=255);d.ellipse((W/2-R+95,H/2-100-R-10,W/2+R+95,H/2-100+R-10),fill=0)
d.text((W/2,300),'BESTIARIVM',font=F('cinzel900',118),fill=255,anchor='mm')
for k in range(9):runa(d,W/2-392+k*98,H-420,120,k+70,255,8)
c=c.filter(__import__('PIL.ImageFilter',fromlist=['x']).GaussianBlur(1.5));c.save('capa.png')
