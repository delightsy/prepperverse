from cenas import *
PW,PH=.24,.336;ESP=.052;NS=36
def papel(arq,claro=1.):
    m=M('papel');t=m.img(arq,uv=m.coord('UV')) if arq else None;f=m.ruido(900,3);h=m.conta('ADD',m.conta('MULTIPLY',m.ruido(14,5),1.),m.conta('MULTIPLY',f,.10));c=t.outputs[0] if t else m.rampa(m.ruido(9,5),(.3,(.42,.30,.17)),(.7,(.62,.48,.29)))
    m.pr(Base_Color=m.mix(1.,c,(claro,)*3,'MULTIPLY'),Roughness=.72,Normal=m.bump(h,.35,.004));m.p.inputs['Subsurface Weight'].default_value=.0;return m
def perfil(lado,frac,s):
    """altura da pilha: frac=quanto do miolo está desse lado"""
    e=ESP*frac;g=min(1,frac*2,(1-frac)*2+.001);x=s*(1-.012*g);z=e*(1-np.exp(-s/.013)*.55*g)+.004*np.sin(np.clip(s/PW,0,1)*math.pi)*g;return np.c_[lado*x,z]
ss=np.linspace(0,PW,NS)
def folha_em(p,fr=.5,curl=1.):
    """perfil de uma folha virando; p 0 (direita) a 1 (esquerda)"""
    a=perfil(1,1-fr,ss);b=perfil(-1,fr,ss);da=np.diff(a,axis=0);db=np.diff(b,axis=0);ta=np.arctan2(da[:,1],da[:,0]);tb=np.arctan2(db[:,1],db[:,0]);tb=np.where(tb<0,tb+2*math.pi,tb)
    u=ss[1:]/PW;lag=.55*curl;q=np.clip(p*(1+lag)-lag*(1-u),0,1);q=q*q*(3-2*q);t=ta+(tb-ta)*q;ds=PW/(NS-1);x=np.r_[0,np.cumsum(np.cos(t)*ds)];z0=a[0,1]*(1-p)+b[0,1]*p;z=np.r_[0,np.cumsum(np.sin(t)*ds)]+z0;return np.c_[x,z+.0006+.0026*p*np.clip(ss/.03,0,1)]
def malha_folha(pr,esp=0,nome='folha',flip=False,ond=0.,seed=0):
    ny=14;y=np.linspace(-PH/2,PH/2,ny);v=[];uv=[];rn=np.random.default_rng(seed);fa=rn.random()*6
    for i in range(NS):
        for j in range(ny):v.append((pr[i,0],y[j],pr[i,1]+esp+ond*math.sin(j*.8+fa)*(i/NS)**2));u=i/(NS-1);uv.append((1-u if flip else u,j/(ny-1)))
    return np.array(v),grade(NS,ny),uv
def pilha(lado,arq,frac,ate=None):
    """miolo: topo com a página e laterais riscadas"""
    pr=perfil(lado,frac,ss);v,f,uv=malha_folha(pr,0,flip=lado<0);o=malha('pag',v,f,True,uv);aplica(o,papel(arq))
    bo=M('borda');mp=bo.n('Mapping');bo.l(bo.coord(),mp.inputs[0]);mp.inputs['Scale'].default_value=(1.,1.,60);n=bo.ruido(14,4,.7,mp.outputs[0]);bo.pr(Base_Color=bo.rampa(n,(.3,(.16,.10,.05)),(.7,(.58,.44,.26))),Roughness=.85,Normal=bo.bump(n,.7,.002))
    def bordas(pr):
        w=[];g=[]
        for yy in(-PH/2,PH/2):
            b=len(w)
            for i in range(NS):w+=[(pr[i,0],yy,pr[i,1]),(pr[i,0],yy,0)]
            g+=[(b+2*i,b+2*i+1,b+2*i+3,b+2*i+2) for i in range(NS-1)]
        b=len(w);w+=[(pr[-1,0],-PH/2,pr[-1,1]),(pr[-1,0],-PH/2,0),(pr[-1,0],PH/2,0),(pr[-1,0],PH/2,pr[-1,1])];g.append((b,b+1,b+2,b+3));return w,g
    w,g=bordas(pr);q=malha('bordas',w,g,False);aplica(q,bo)
    if ate:
        fr2,f0,f1=ate
        for i in range(1,5):
            t=i/4;p2=perfil(lado,frac+(fr2-frac)*t,ss)
            for x,c in((o,malha_folha(p2,0)[0]),(q,np.array(bordas(p2)[0]))):
                k=chave(x,f'h{i}',c)
                for u,v in((i-1,0),(i,1),(i+1,0)):
                    if u<=4:k.value=v;k.keyframe_insert('value',frame=f0+(f1-f0)*u/4)
        for x in(o,q):curvas(x.data.shape_keys,'LINEAR')
    return o,q
def folha(frente,verso,f0,dur,fr=.5,ond=.003,seed=0,chaves=12,curl=1.):
    base=malha_folha(folha_em(0,fr,curl),0,ond=0,seed=seed);o=malha('folha',base[0],base[1],True,base[2]);ks=[]
    for k in range(1,chaves+1):p=k/chaves;ks.append(chave(o,f'k{k}',malha_folha(folha_em(p,fr,curl),0,ond=ond*math.sin(math.pi*p),seed=seed)[0]))
    for k,s in enumerate(ks,1):
        t=lambda q:f0+dur*q/chaves
        for q,v in((k-1,0),(k,1),(k+1,0)):
            if q<=chaves:s.value=v;s.keyframe_insert('value',frame=t(q))
    curvas(o.data.shape_keys,'LINEAR')
    m=papel(frente);t=m.n('TexImage');
    if verso:
        t.image=bpy.data.images.load(f'{R}/{verso}',check_existing=True);sx=m.n('Mapping');sx.inputs['Scale'].default_value=(-1,1,1);sx.inputs['Location'].default_value=(1,0,0);m.l(m.coord('UV'),sx.inputs[0]);m.l(sx.outputs[0],t.inputs[0]);ge=m.n('NewGeometry');mx=[l.from_node for l in m.p.inputs['Base Color'].links][0];ant=mx.inputs[6].links[0].from_socket;m.l(m.mix(ge.outputs['Backfacing'],ant,t.outputs[0]),mx.inputs[6])
    else:m.t.nodes.remove(t)
    aplica(o,m);return o
def couro(emb=True):
    m=M('couro');vo=m.n('TexVoronoi');vo.inputs['Scale'].default_value=260;m.l(m.coord(),vo.inputs['Vector']);r=m.ruido(11,8,.65);h=m.conta('ADD',m.conta('MULTIPLY',vo.outputs[0],.35),r);c=m.rampa(r,(.3,(.020,.005,.004)),(.55,(.075,.018,.013)),(.78,(.14,.045,.028)));m.pr(Base_Color=c,Roughness=m.rampa(r,(.3,(.62,)*3),(.7,(.33,)*3)),Normal=m.bump(h,.55,.003))
    if emb:
        mp=m.n('Mapping');mp.inputs['Scale'].default_value=(1/PW/1.03,1/PH/1.03,1);mp.inputs['Location'].default_value=(.0,.5,0);m.l(m.coord(),mp.inputs[0]);g=m.img('capa.png',False,mp.outputs[0]);g.extension='CLIP';sz=m.n('SeparateXYZ');m.l(m.coord(),sz.inputs[0]);em=m.conta('MULTIPLY',g.outputs[0],m.conta('GREATER_THAN',sz.outputs[2],0.));gs=m.conta('MULTIPLY',em,m.rampa(m.ruido(30,6,.7),(.28,(.15,)*3),(.42,(1,)*3)))
        m.l(m.mix(gs,c,(.95,.60,.22)),m.p.inputs['Base Color']);m.l(gs,m.p.inputs['Metallic']);m.l(m.bump(m.conta('SUBTRACT',m.conta('MULTIPLY',h,.25),m.conta('MULTIPLY',em,.55)),.8,.0035),m.p.inputs['Normal']);m.l(m.mix(gs,m.rampa(r,(.3,(.62,)*3),(.7,(.33,)*3)),(.27,)*3),m.p.inputs['Roughness'])
    return m
def tampa(lado,z,mat):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(PW*1.03,PH*1.06,.007);bpy.ops.object.transform_apply(scale=True);co=pts(o);co[:,0]+=PW*1.03/2;poe(o,co);b=o.modifiers.new('b','BEVEL');b.width=.0028;b.segments=4;bpy.ops.object.shade_smooth();aplica(o,mat);o.location=(0,0,z);return o
OURO=None
def ouro():
    m=M('ouro');r=m.ruido(40,7,.65);m.pr(Base_Color=m.rampa(r,(.35,(.10,.05,.018)),(.6,(.72,.45,.17))),Metallic=1.,Roughness=m.rampa(r,(.3,(.5,)*3),(.7,(.2,)*3)),Normal=m.bump(r,.4,.002));return m
def cantos(tp,z=.0042):
    g=ouro()
    for x,y,a in((PW*1.03,-PH*.53,0),(PW*1.03,PH*.53,1)):
        s=-1 if a else 1;w=.042;v=[(x+.001,y-s*.001,z),(x-w,y-s*.001,z),(x-w*.55,y+s*w*.55,z+.002),(x+.001,y+s*w,z)];o=malha('canto',v,[(0,1,2,3)],False);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.003;so.offset=0;b=o.modifiers.new('b','BEVEL');b.width=.001;b.segments=2;aplica(o,g);o.parent=tp
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.005,location=(x-.012,y+s*.012,z+.002));bpy.ops.object.shade_smooth();e=bpy.context.object;aplica(e,g);e.parent=tp
def mesa():
    m=M('mad');mp=m.n('Mapping');m.l(m.coord(),mp.inputs[0]);mp.inputs['Scale'].default_value=(1.2,14,1);v=m.ruido(2.2,10,.68,mp.outputs[0],1.2);r=m.ruido(70,4,.6,mp.outputs[0]);se=m.n('SeparateXYZ');m.l(m.coord(),se.inputs[0]);fd=m.conta('PINGPONG',se.outputs[1],.085);fe=m.rampa(m.conta('MULTIPLY',fd,11.),(0,(0,)*3),(.028,(1,)*3))
    c=m.mix(fe,(.002,.001,.001),m.rampa(v,(.28,(.012,.005,.003)),(.52,(.055,.024,.012)),(.75,(.11,.052,.026))));m.pr(Base_Color=c,Roughness=m.rampa(v,(.3,(.30,)*3),(.7,(.52,)*3)),Normal=m.bump(m.conta('ADD',m.conta('MULTIPLY',fe,.6),m.conta('ADD',m.conta('MULTIPLY',v,.5),m.conta('MULTIPLY',r,.12))),.6,.006))
    bpy.ops.mesh.primitive_plane_add(size=6);o=bpy.context.object;aplica(o,m);return o
_c={}
def cera():
    m=M('cera');se=m.n('SeparateXYZ');m.l(m.coord('Generated'),se.inputs[0]);m.pr(Base_Color=m.rampa(se.outputs[2],(0,(.50,.33,.18)),(1,(.90,.72,.48))),Roughness=.36,Normal=m.bump(m.ruido(60,4),.15,.003));m.p.inputs['Subsurface Weight'].default_value=1.;m.p.inputs['Subsurface Scale'].default_value=.03;m.p.inputs['Subsurface Radius'].default_value=(1,.42,.16);return m
def vela(pos,h,r,seed,mat,acende=None,q=110,E=.8,luzes=True):
    """vela derretida, com escorridos"""
    rg=np.random.default_rng(seed);na=72;nz=44;v=[];th=np.linspace(0,2*math.pi,na,endpoint=False);es=[(rg.random()*2*math.pi,rg.uniform(.25,.95),rg.uniform(.10,.20)) for _ in range(9)]
    borda=1+.05*np.sin(th*2+seed)+.035*np.sin(th*5+seed*2)
    for i in range(nz):
        t=i/(nz-1);z=h*t*np.where(t>.9,1-(1-borda)*(t-.9)*4,1);rr=np.full(na,r*(1+.10*(1-t)**6))
        for a,c,l in es:
            d=np.angle(np.exp(1j*(th-a)));k=np.exp(-(d/l)**2)*(1/(1+np.exp(-(t-(1-c))*34)));bul=np.exp(-((t-(1-c)-.02)/.03)**2)*np.exp(-(d/l)**2);rr+=r*(.13*k+.12*bul)
        v+=list(np.c_[rr*np.cos(th),rr*np.sin(th),np.broadcast_to(z,na)])
    for k,(fr,dz) in enumerate(((.86,.004),(.72,-.010),(.4,-.014),(.02,-.014))):v+=list(np.c_[r*fr*np.cos(th),r*fr*np.sin(th),np.full(na,h+dz*r/.03)])
    n2=nz+4;f=[(i*na+j,i*na+(j+1)%na,(i+1)*na+(j+1)%na,(i+1)*na+j) for i in range(n2-1) for j in range(na)];o=malha('vela',v,f);o.location=pos;o.rotation_euler=(0,0,seed);aplica(o,mat)
    # poça de cera na base
    p=[(0,0,.0008)];w=[]
    for j in range(na):a=th[j];R0=r*(1.35+.28*math.sin(a*3+seed)+.14*math.sin(a*7+seed*2));p+=[(R0*.80*math.cos(a),R0*.80*math.sin(a),.0042),(R0*math.cos(a),R0*math.sin(a),.0)]
    for j in range(na):k=(j+1)%na;w+=[(0,1+2*j,1+2*k),(1+2*j,2+2*j,2+2*k,1+2*k)]
    b=malha('poca',p,w);b.location=pos;aplica(b,mat)
    pv=_c.setdefault('pavio',None)
    m=M('pav');m.pr(Base_Color=(.01,.008,.006,1),Roughness=1);bpy.ops.mesh.primitive_cylinder_add(radius=.0013,depth=.02,location=(pos[0],pos[1],pos[2]+h-.004));aplica(bpy.context.object,m)
    chama((pos[0],pos[1],pos[2]+h+.002),.050*rg.uniform(.85,1.15),15,q=q,seed=seed,luzE=E if luzes else 0,acende=acende,raio=.0075)
def caveira(pos,rot,h=.17):
    o=importa('b0251e48',h,rot);o.location=pos;return o
def livros(pos,seed,n=4):
    rn=random.Random(seed);z=pos[2]
    for i in range(n):
        w,l,e=rn.uniform(.16,.2),rn.uniform(.22,.28),rn.uniform(.028,.05);bpy.ops.mesh.primitive_cube_add(size=1,location=(pos[0]+rn.uniform(-.01,.01),pos[1]+rn.uniform(-.01,.01),z+e/2));o=bpy.context.object;o.scale=(w,l,e);bpy.ops.object.transform_apply(location=False,scale=True);b=o.modifiers.new('b','BEVEL');b.width=.004;b.segments=3;o.rotation_euler=(0,0,rn.uniform(-.25,.25)+pos[3]);aplica(o,couro(False));z+=e
        q=o.copy();q.data=o.data.copy();lig(q);c=pts(q)*[1.0,.97,.78];c[:,0]+=.006;poe(q,c);aplica(q,papel(None))
def livro_fechado(abre=None,dur=26):
    ct=couro();tampa(1,.0035,couro(False));rot=lig(bpy.data.objects.new('dob',None));rot.location=(0,0,.007+ESP+.0035);tp=tampa(1,0,ct);tp.parent=rot;cantos(tp)
    o,q=pilha(1,'pg_bruxa_d.jpg' if abre else 'pg_rosto.jpg',.999,(.5,21,62) if abre else None)
    if abre:
        z=pilha(-1,'pg_dupla_e.jpg',.002,(.5,38,77));z[0].location=z[1].location=(0,0,.007)
        for x in z:
            for f,ve in((1,True),(35,True),(36,False)):x.hide_render=ve;x.keyframe_insert('hide_render',frame=f)
    for x in(o,q):x.location=(0,0,.007)
    # lombada
    v=[];na=16
    for i in range(na+1):
        a=math.pi/2+math.pi*i/na
        for y in(-PH*.53,PH*.53):v.append((math.cos(a)*.016-.001,y,(ESP+.014)/2*(1+math.sin(a))))
    aplica(malha('lomb',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(na)]),couro(False))
    if abre:
        for f,a in((abre,0),(abre+5,-.05),(abre+dur*.55,-1.9),(abre+dur,-math.pi)):rot.rotation_euler=(0,a,0);rot.keyframe_insert('rotation_euler',frame=f)
        for f,h in((abre+dur*.35,.007+ESP+.0035),(abre+dur,.0035)):rot.location=(0,0,h);rot.keyframe_insert('location',frame=f)
        for x in bpy.data.objects:
            if x.name=='lomb':
                for f,k in((abre+dur*.3,1),(abre+dur,.10)):x.scale=(1,1,k);x.keyframe_insert('scale',frame=f)
    return rot
def aberto(e,d):
    for l in(1,-1):
        t=tampa(l,.0035,couro(False));t.rotation_euler=(0,0,0 if l>0 else math.pi)
    a=pilha(-1,e,.5);b=pilha(1,d,.5)
    for x in(*a,*b):x.location=(0,0,.007)
def aura(E=1.,q=110,alto=False):
    mundo((.010,.006,.0045),.6);luz('AREA',(-.9,.9,1.1),(0,0,.05),7*E,(.42,.55,1),.6)
def velas(fmt,**k):
    """a chama corre de vela em vela até o grimório"""
    s=novo(fmt,**k);p=P(s);n=112;aura(1.,n);mesa();livro_fechado();mt=cera();rn=random.Random(12)
    # corredor de velas: vem de longe (y negativo) até o livro
    fila=[]
    for i in range(9):
        y=-2.55+i*.285
        for sg in(-1,1):
            x=PW/2+sg*((.17 if p else .235)+.04*rn.random()+(.02 if i%2 else 0)+max(0,i-6)*.045);h=rn.uniform(.07,.20);fila.append((x,y+(.10 if sg>0 else 0)+rn.uniform(-.02,.02),h,rn.uniform(.020,.031),5+i*5.6+(2.8 if sg>0 else 0)))
    for i,(x,y,h,r,f) in enumerate(fila):vela((x,y,0),h,r,i+1,mt,acende=f,q=n,E=.42)
    for i,(x,y,h,r) in enumerate(((-.17,.30,.24,.030),(-.09,.36,.17,.026),(.40,.33,.27,.031),(.33,.40,.16,.027),(.50,.22,.12,.029),(-.26,.16,.13,.027),(.12,.47,.21,.028))):vela((x,y,0),h,r,40+i,mt,acende=57+i*2.4,q=n,E=.55)
    caveira((-.33,.42,0),math.radians(25));livros((.62,.48,0,.3),3,5);livros((-.52,.52,0,-.3),5,4)
    luz('AREA',(PW/2,.5,.7),(PW/2,0,.05),2.2,(1,.55,.25),.3)
    faiscas(70,((-.5,-2.4,.05),(.8,.6,.7)),(1,.42,.12),14,.0011,n,.05)
    cx=PW/2
    camera([(1,(cx-.13,-2.95,.13),(cx-.22,-2.4,.13),(fila[0][0],fila[0][1],.13)),(28,(cx-.03,-2.5,.17),(cx-.03,-1.6,.12),(fila[4][0],fila[4][1],.12)),(72,(cx+.02,-1.25,.27),(cx,-.1,.07),(cx,-.10,.06)),(n,(cx,-.50 if p else -.52,.40 if p else .34),(cx,.0,.05),(cx,-.03,.06))],32 if p else 28,1.6,treme=.004)
    return s,n
def abre(fmt,**k):
    """a capa se abre sozinha e as páginas disparam"""
    s=novo(fmt,**k);p=P(s);n=80;aura(1.,n);mesa();mt=cera();livro_fechado(4,26)
    for i,(x,y,h,r) in enumerate(((-.33,.21,.20,.030),(-.38,.02,.10,.027),(.37,.26,.24,.031),(.44,.08,.13,.027),(.05,.34,.16,.028),(-.12,.38,.25,.027),(.25,.40,.12,.029),(-.36,-.22,.07,.028),(.42,-.20,.08,.027))):vela((x,y,0),h,r,40+i,mt,q=n,E=.75)
    caveira((-.50,.40,0),math.radians(25));livros((.66,.40,0,.3),3,5)
    pgs=['pg_bruxa_d.jpg','pg_vampiro_e.jpg','pg_lobo_d.jpg','pg_dupla_e.jpg','pg_vampiro_d.jpg']
    for i in range(15):
        o=folha('pg_rosto.jpg' if i==0 else pgs[(i*2)%5],'pg_bruxa_e.jpg' if i==14 else pgs[(i*2+1)%5],21+i*2.75,15,.004+i*.0354,.006,i,10);o.location=(0,0,.0072+i*.00005)
    faiscas(90,((-.4,-.35,.02),(.5,.4,.5)),(1,.45,.14),16,.0009,n,.12)
    li=luz('AREA',(PW*.3,0,.10),(PW*.3,0,1),0,(1,.55,.22),.15)
    camera([(1,(PW/2,-.50 if p else -.52,.40 if p else .34),(PW/2,.0,.05),(PW/2,-.03,.06)),(34,(PW*.25,-.40,.56 if p else .44),(PW*.18,.01,.06),(PW*.3,-.02,.08)),(n,(-.02,-.20,.60 if p else .46),(0,.01,.06),(0,0,.045))],32 if p else 28,2.0,treme=.003)
    return s,n
def pagina(fmt,qual,ant,n=34,modo=0,**k):
    """uma folha pousa e a câmera rasga a gravura de perto"""
    s=novo(fmt,**k);p=P(s);aura(.9,n);mesa();mt=cera();aberto(f'pg_{ant}_e.jpg',f'pg_{qual}_d.jpg');o=folha(f'pg_{ant}_d.jpg',f'pg_{qual}_e.jpg',-7,17,.5,.004,3,14);o.location=(0,0,.0072)
    for i,(x,y,h,r) in enumerate(((-.33,.21,.16,.030),(-.36,.02,.08,.027),(.37,.22,.18,.031),(.05,.30,.13,.028),(-.12,.33,.19,.027))):vela((x,y,0),h,r,40+i,mt,q=n,E=.62)
    luz('AREA',(-.42,-.30,.22),(-.12,0,.03),3.0,(1,.60,.32),.12)
    faiscas(40,((-.35,-.25,.04),(.2,.25,.3)),(1,.45,.14),12,.0006,n,.10)
    c=V((-PW*.51,.012,.036));z=1. if p else .62
    K=[[(1,c+V((.17,-.20,.20)),c+V((.05,-.05,0))),(12,c+V((.09,-.17,.24)),c+V((.02,-.0,0))),(n,c+V((0,-.012 if p else .022,.255*(1.12 if p else 1.0))),c+V((0,.012 if p else .040,0)))],
       [(1,c+V((-.16,-.16,.12)),c+V((-.03,.03,0))),(12,c+V((-.10,-.12,.18)),c+V((0,.02,0))),(n,c+V((0,-.012 if p else .022,.255*(1.12 if p else 1.0))),c+V((0,.02 if p else .040,0)))],
       [(1,c+V((.03,-.26,.13)),c+V((0,-.08,0))),(12,c+V((.03,-.19,.20)),c+V((0,-.01,0))),(n,c+V((0,-.012 if p else .022,.27*(1.12 if p else 1.0))),c+V((0,.012 if p else .040,0)))],
       [(1,c+V((.20,.02,.12)),c+V((.03,.03,0))),(12,c+V((.12,-.04,.20)),c+V((0,.02,0))),(n,c+V((0,-.012 if p else .022,.255*(1.12 if p else 1.0))),c+V((0,.012 if p else .040,0)))]][modo]
    camera(K,34 if p else 30,2.2,treme=.0012);return s,n
import cenas
cenas.velas=velas;cenas.abre=abre
cenas.pg_bruxa=lambda f,**k:pagina(f,'bruxa','dupla',34,0,**k)
cenas.pg_vampiro=lambda f,**k:pagina(f,'vampiro','bruxa',30,1,**k)
cenas.pg_lobo=lambda f,**k:pagina(f,'lobo','vampiro',30,2,**k)
cenas.pg_dupla=lambda f,**k:pagina(f,'dupla','lobo',30,3,**k)
