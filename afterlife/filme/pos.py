# pos.py fmt saida.mp4 : montagem, brilho, halação, grão, cor
import sys,cv2,numpy as np,subprocess,os
from linha import *
f,out=sys.argv[1:3];W,H=(720,1280) if f=='P' else (1280,720);r,n=linha();rg=np.random.default_rng(1);cache={}
def ler(c,q):
    k=(c,q)
    if k not in cache:
        if len(cache)>6:cache.pop(next(iter(cache)))
        a=f'q/{f}/{c}_{q:04d}.png' if c else None
        im=cv2.imread(a) if a and os.path.exists(a) else None
        cache[k]=np.zeros((H,W,3),np.float32) if im is None else cv2.resize(im,(W,H),interpolation=cv2.INTER_LANCZOS4).astype(np.float32)/255
    return cache[k]
y,x=np.mgrid[0:H,0:W].astype(np.float32);d=np.hypot((x-W/2)/(W*.5),(y-H/2)/(H*.5));vin=1-.42*np.clip((d-.45)/.95,0,1)**1.7;vin=vin[...,None]
grao=[cv2.GaussianBlur(rg.normal(size=(H,W)).astype(np.float32),(0,0),.75) for _ in range(9)]
def zoom(im,k):
    M=np.float32([[k,0,W/2*(1-k)],[0,k,H/2*(1-k)]]);return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def ab(im):
    # aberração cromática leve nas bordas
    o=im.copy();o[...,2]=zoom(im[...,2],1.0022);o[...,0]=zoom(im[...,0],.9985);return o
def quadro(t):
    im=None;fl=0
    for i,(c,a,b,xx,t0) in enumerate(r):
        k=t-t0
        if 0<=k<b-a+1:
            q=ler(c,a+k)
            if c and i and r[i-1][0] and not xx and k<2 and c.startswith('pg'):fl=max(fl,.10*(2-k))
            if xx and k<xx and im is not None:
                m=(k+1)/(xx+1);m=m*m*(3-2*m)
                if c in('bruxa','vampira','lobo','dupla'):im=zoom(im,1+.10*m);q=zoom(q,1.06-.06*m);fl=max(fl,.34*np.sin(np.pi*m))
                im=im*(1-m)+q*m
            else:im=q
            if c=='titulo':im=im*min(1,k/14)
            if c=='dupla' and b-a-k<5:im=im*((b-a-k)/5)
            if c=='velas' and k<14:im=im*(k/14)
    # brilho e halação
    lin=im**2.2;s=cv2.resize(lin,(W//2,H//2),interpolation=cv2.INTER_AREA);l=s.max(-1,keepdims=True);br=s*np.clip((l-.30)/.5,0,1);g=sum(cv2.GaussianBlur(br,(0,0),e)*p for e,p in((3,.30),(11,.26),(34,.24)))
    an=cv2.GaussianBlur(s*np.clip((l-.75)/.25,0,1),(0,0),sigmaX=70,sigmaY=1.1)*.35;g=g+an*np.float32([1.0,.55,.55]);g=cv2.resize(g,(W,H))
    ha=cv2.resize(cv2.GaussianBlur(br,(0,0),7),(W,H))*np.float32([.02,.10,.34]);lin=lin+g+ha
    if fl:lin=lin*(1+fl*1.6)+np.float32([.20,.42,.9])*fl*.32
    o=np.clip(lin,0,None);o=1-np.exp(-o*1.12) if False else o/(1+.16*o)*1.10;o=np.clip(o,0,1)**(1/2.2);o=ab(o)
    o=o+(o-cv2.GaussianBlur(o,(0,0),1.3))*.38;o=o*vin
    lu=o.mean(-1,keepdims=True);o=o+(lu<.5)*(.5-lu)*np.float32([.012,.004,-.002])
    gr=np.roll(grao[t%9],(int(rg.integers(H)),int(rg.integers(W))),(0,1))[...,None];o=o+gr*(.017+.020*(1-abs(2*lu-1)));return (np.clip(o,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if len(sys.argv)>3:
        [cv2.imwrite(f'{out}{t}.png',quadro(int(t))) for t in sys.argv[3:]];sys.exit()
    p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 24 -i - -i trilha.wav -c:v libx264 -preset slow -crf 22 -maxrate 6M -bufsize 12M -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 160k -movflags +faststart {out}'.split(),stdin=subprocess.PIPE)
    for t in range(n):p.stdin.write(quadro(t).tobytes())
    p.stdin.close();print(p.wait(),n)
