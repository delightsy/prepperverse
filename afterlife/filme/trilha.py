# trilha original, sintetizada e sincronizada aos cortes
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
from linha import linha
SR=44100;r,n=linha();D=n/24+2.5;N=int(D*SR);seco=np.zeros((N,2));molh=np.zeros((N,2));rg=np.random.default_rng(3)
T0={c:t/24 for c,a,b,x,t in r if c};hz=lambda m:440*2**((m-69)/12)
def filt(x,f,t='low',o=2):return sosfilt(butter(o,np.clip(np.array(f)/(SR/2),1e-4,.99),t,output='sos'),x)
def poe(x,t,g=1.,pan=0.,rv=.4):
    i=int(t*SR);
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];L=np.cos((pan+1)*np.pi/4)*1.414;R=np.sin((pan+1)*np.pi/4)*1.414;s=np.c_[x*L,x*R]*g;seco[i:i+len(x)]+=s*(1-rv*.5);molh[i:i+len(x)]+=s*rv
def tt(d):return np.arange(int(d*SR))/SR
def env(d,a,s,pw=1.5):
    t=tt(d);return np.clip(t/a,0,1)**pw*np.clip((d-t)/s,0,1)**1.5
def serra(f,d,vib=.0):
    t=tt(d);ph=np.cumsum(f*(1+vib*np.sin(2*np.pi*(5.1+rg.random())*t+rg.random()*6)))/SR+rg.random();return 2*(ph%1)-1
def cordas(ns,t,d,g=.05,corte=1400,a=.8,s=1.2,abre=None):
    for m in ns:
        x=sum(serra(hz(m)*2**(c/1200),d,.0022) for c in(-11,-5,0,6,12))/5;x=filt(x,[70,corte],'band')
        if abre:k=np.linspace(0,1,len(x))**2;x=x*(1-k)+filt(sum(serra(hz(m)*2**(c/1200),d,.003) for c in(-9,0,8))/3,[90,abre],'band')*k*1.7
        poe(x*env(d,a,s),t,g,rg.uniform(-.6,.6),.55)
def coro(ns,t,d,g=.05,a=.7,s=1.):
    for m in ns:
        x=sum(serra(hz(m)*2**(c/1200),d,.006) for c in(-8,3,9))/3;y=sum(filt(x,[f*.90,f*1.10],'band')*q for f,q in((620,1.),(1080,.55),(2650,.22)));poe(y*env(d,a,s),t,g*3,rg.uniform(-.7,.7),.8)
def sub(t,g=.8,f0=88,f1=27,d=2.6):
    q=tt(d);f=f1+(f0-f1)*np.exp(-q*7);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-q*1.7);x=np.tanh(x*1.8)*.7;poe(x,t,g,0,.12);k=filt(rg.normal(size=len(q))*np.exp(-q*30),[60,900],'band');poe(k,t,g*.55,0,.5)
def metal(t,g=.22,base=26,d=3.2):
    for m in(base,base+7,base+12,base+13):
        x=sum(serra(hz(m)*2**(c/1200),d) for c in(-14,-4,5,13))/4;q=tt(d);k=np.exp(-q*1.5)[:len(x)];y=filt(x,[45,520])if 0 else filt(x,650);y=y*(1-k)+np.tanh(filt(x,1900)*2)*k*.7;poe(y*np.minimum(q/.05,1)*np.exp(-q*1.15),t,g,rg.uniform(-.4,.4),.45)
def ar(t,d,g=.2,f0=300,f1=4000,sobe=True,pan=(0,0)):
    q=tt(d);x=rg.normal(size=len(q));B=10;y=np.zeros(len(q));k=np.linspace(0,1,len(q)) if sobe else np.linspace(1,0,len(q))
    for b in range(B):c=f0*(f1/f0)**(b/(B-1));w=np.exp(-((k*(B-1)-b)/1.1)**2);y+=filt(x,[c*.75,c*1.3],'band')*w
    e=(q/d)**2.2 if sobe else np.minimum(q/.03,1)*np.exp(-q/d*4.5);poe(y*e,t,g,pan[0],.4)
def rev(t,d,g):# prato ao contrário
    q=tt(d);x=filt(rg.normal(size=len(q)),[2500,11000],'band')*np.exp((q-d)*4.2/d*1.4);x[-400:]*=np.linspace(1,0,400);poe(x,t-d,g,0,.3)
def fogo(t,g=.12,pan=0):
    q=tt(.55);x=filt(rg.normal(size=len(q)),[180,1500],'band')*np.minimum(q/.02,1)*np.exp(-q*7);poe(x,t,g,pan,.45);q=tt(.05);poe(filt(rg.normal(size=len(q)),[2500,8000],'band')*np.exp(-q*110),t,g*1.1,pan,.3)
def pagina(t,g=.16,d=.38,pan=0):
    q=tt(d);x=filt(rg.normal(size=len(q)),[700,7000],'band');m=np.abs(filt(rg.normal(size=len(q)),38))**.7;m/=m.max();e=np.sin(np.pi*np.clip(q/d,0,1))**.8;poe(x*m*e,t,g*1.5,pan,.25);b=tt(.12);poe(filt(rg.normal(size=len(b)),[90,420],'band')*np.exp(-b*42),t+d*.86,g*2.2,pan,.3)
def sino(t,m=50,g=.2,d=7):
    q=tt(d)
    for a,b,c in((.5,.5,.35),(1,.7,.5),(1.19,.42,.7),(1.5,.28,.9),(2,.36,1.2),(2.52,.18,1.8),(3.01,.13,2.4),(4.1,.08,4)):poe(np.sin(2*np.pi*hz(m)*a*q+rg.random())*np.exp(-q*c)*np.minimum(q/.003,1),t,g*b,rg.uniform(-.2,.2),.75)
def piano(t,m,g=.12):
    q=tt(4.5);f=hz(m)
    for h in range(1,8):poe(np.sin(2*np.pi*f*h*np.sqrt(1+.0004*h*h)*q)*np.exp(-q*(.7+.55*h))*np.minimum(q/.006,1),t,g/h**1.55,(m-66)/40,.6)
def coracao(t,g=.5):
    for a,b in((0,1),(.27,.7)):q=tt(.5);poe(np.sin(2*np.pi*np.cumsum(38+34*np.exp(-q*26))/SR)*np.exp(-q*10),t+a,g*b,0,.1)
def rugido(t,d=1.3,g=.6):
    q=tt(d);f=(74+38*np.sin(np.pi*np.clip(q/d,0,1)**.7))*(1+.05*filt(rg.normal(size=len(q)),22)*8);ph=np.cumsum(f)/SR;x=(2*(ph%1)-1)+.8*(2*((ph*.5)%1)-1);gr=.55+.45*np.sign(np.sin(2*np.pi*np.cumsum(27+9*np.sin(q*7))/SR));x=x*gr+rg.normal(size=len(q))*.8;y=sum(filt(x,[c*.72,c*1.35],'band')*k for c,k in((230,1.),(560,.95),(1150,.6),(2500,.32)));y=np.tanh(y*2.6);poe(y*np.minimum(q/.07,1)*np.clip((d-q)/(d*.5),0,1)**1.3,t,g*.42,0,.55);poe(filt(y,140)*np.minimum(q/.05,1)*np.exp(-q*1.6),t,g*1.1,0,.1)
def tique(t,g=.1):q=tt(.03);poe(filt(rg.normal(size=len(q)),[1800,5200],'band')*np.exp(-q*160),t,g,rg.uniform(-.3,.3),.35)
# cama grave contínua
q=tt(D);b=sum(np.sin(2*np.pi*hz(m)*c*q+rg.random()*6)*k for m,c,k in((26,1,.5),(26,1.004,.4),(33,1,.22),(38,1.002,.16)));fim_d=T0['dupla']+2.5;poe(b*np.clip(q/3,0,1)*np.where((q>fim_d-.2)&(q<T0['titulo']+.2),.15,1)*np.clip((D-q)/2.2,0,1),0,.11,0,.2)
poe(filt(rg.normal(size=len(q)),[180,700],'band')*(.6+.4*np.sin(q*.7))*np.clip(q/2,0,1)*np.clip((D-q)/2.5,0,1),0,.020,0,.6)
# 1 velas
for i in range(9):
    for s in(0,1):f=5+i*5.6+(2.8 if s else 0);fogo(f/24,.17-.006*i,-.6+1.2*s)
for i in range(7):fogo((57+i*2.4)/24,.10,(-.5,-.3,.6,.4,.7,-.6,.1)[i])
for t,m in((.5,74),(1.45,69),(2.35,77),(3.2,76),(3.75,69)):piano(t,m,.13)
cordas((50,57,62),.4,4.6,.035,900,1.6,1.4);cordas((53,65),2.2,3.2,.03,1200,1.3,1.);sino(3.4,38,.12)
# 2 livro
a=T0['abre'];rev(a+.2,1.,.05);q=tt(1.0);poe(filt(serra(58,1.)*(.5+.5*np.sign(np.sin(2*np.pi*(14+10*q)*q))),[300,1400],'band')*env(1.,.2,.4),a+.12,.10,-.2,.5);sub(a+1.2,.55);pagina(a+1.0,.2,.4,-.3)
for i in range(15):pagina(a+(21+i*2.75)/24,.11+.004*i,.42,-.3+.05*i)
ar(a+.8,2.5,.20,250,3200);cordas((50,57,62,65),a+.4,2.9,.040,1100,1.4,.3,3800);coro((62,65),a+1.0,2.3,.03)
# 3 páginas e criaturas
def vira(c,m):t=T0[c];sub(t,.34,70,34,1.2);pagina(t-.05,.24,.4,-.2);piano(t+.32,m,.15);piano(t+.32,m-12,.10);[tique(t+.12+k*.25,.05) for k in range(4)];rev(t+27/24,.8,.10);ar(t+.35,.75,.12,400,5200)
def flash(c,ac,d,g=.75):t=T0[c]+.10;sub(t,g);metal(t,.17,ac[0]);cordas(ac[1],t,d,.05,1700,.12,.35);ar(t,.9,.10,200,2600,False)
vira('pg_bruxa',74);flash('bruxa',(26,(50,57,62,65,69)),1.95);coro((69,74,77),T0['bruxa']+.1,1.9,.05,.35,.4);sino(T0['bruxa']+.15,62,.07)
vira('pg_vampiro',73);flash('vampira',(25,(49,56,61,64,68)),2.05);t=T0['vampira'];[coracao(t+.35+k*.62,.55) for k in range(3)];cordas((80,81),t+.4,1.6,.020,5000,.9,.2);rev(t+1.0,.7,.09);sub(t+1.02,.4)
vira('pg_lobo',70);flash('lobo',(22,(46,53,58,61,65)),1.9,.8);t=T0['lobo'];[sub(t+.42*k+.4,.42,75,38,.6) for k in range(4)];ar(t+.4,1.3,.16,300,4200)
q=tt(1.5);poe(np.tanh(filt(serra(52,1.5)*(.5+.5*np.sign(np.sin(2*np.pi*23*q)))+.5*rg.normal(size=len(q)),[70,420],'band')*3)*env(1.5,.7,.2),t+.25,.13,-.2,.3)
t=T0['rugido'];sub(t,.95,110,24);metal(t,.24,21);rugido(t+.05,1.22,.85)
vira('pg_dupla',69);t=T0['dupla']+.1;cordas((57,64,69),t,2.4,.030,900,.7,.4);[piano(t+.25+k*.42,m,.12) for k,m in enumerate((81,80,76,81))];cordas((85,86),t+1.1,1.25,.022,6000,1.,.05);q=tt(1.3);poe(sum(np.sin(2*np.pi*f*q) for f in(1318,1322,1977))*env(1.3,1.1,.04)*.2,t+1.05,.10,.2,.7);sub(t+1.42,.5);coracao(t+1.5,.6);rev(t+2.38,1.1,.16);ar(t+1.2,1.18,.20,300,6500)
# 4 título: silêncio, golpe, tema
t=T0['titulo'];sub(t+.10,1.05,120,24,4.);metal(t+.10,.30,26,4.5);ar(t+.10,2.,.14,160,3000,False);sino(t+.15,50,.26,7)
for k,(ac,d) in enumerate((((38,50,57,62,65),2.0),((34,46,53,62,65),1.7),((38,45,57,62,66,69),3.9))):
    o=t+.25+(0,1.75,3.35)[k];cordas(ac,o,d+.6,.062,2300,.35,.9 if k<2 else 2.2);coro([m+12 for m in ac[-3:]],o,d+.6,.055,.4,.9 if k<2 else 2.0)
for q0,m in((.35,74),(.8,77),(1.25,76),(1.75,74),(2.2,70),(2.7,77),(3.36,78),(4.1,81),(4.85,74)):piano(t+q0,m,.15)
rev(t+3.36,1.3,.13);sub(t+3.36,1.0,110,25,3.6);metal(t+3.36,.26,26,3.4);sino(t+3.4,62,.12)
# sala
L=int(3.4*SR);k=np.arange(L)/SR;ir=np.c_[[filt(rg.normal(size=L),[140,6500],'band')*np.exp(-k*2.1)*(1-np.exp(-k*90)) for _ in(0,1)]].T;ir/=np.sqrt((ir**2).sum(0))
w=np.c_[[fftconvolve(molh[:,c],ir[:,c])[:N] for c in(0,1)]].T;x=seco+w*.62;x=np.c_[filt(x[:,0],24,'high'),filt(x[:,1],24,'high')]
# mestre: compressão suave e limite
e=np.sqrt(filt((x**2).mean(1),6,'low',1).clip(1e-9));g=(np.maximum(e,.10)/.10)**-.42;x=x*g[:,None];x=x/np.percentile(np.abs(x),99.8)*.80;x=np.tanh(x*1.05)*.80;x[-int(.6*SR):]*=np.linspace(1,0,int(.6*SR))[:,None]
wavfile.write('trilha.wav',SR,(x*32767).astype(np.int16));print('dur',D,'pico',abs(x).max())
for i in range(int(D)):print(i,round(20*np.log10(np.sqrt((x[i*SR:(i+1)*SR]**2).mean())+1e-9),1),end=' | ')
