# render.py fmt cena [passo] : renderiza só o que falta
import sys;from base import *;import cenas,livro
f,c=sys.argv[1:3];os.makedirs(f'{R}/q/{f}',exist_ok=True)
spp={'titulo':14,'velas':10,'abre':10}.get(c,12);s,n=getattr(cenas,c)(f,alt=1024,spp=spp)
rende(s,f'{R}/q/{f}/{c}_',range(1,n+1));open(f'{R}/q/{f}/{c}.ok','w').write(str(n))
