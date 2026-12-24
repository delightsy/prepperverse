from base import *
P=lambda s:s['fmt']=='P'
def lua(pos,r,cor,f,alvo):
    bpy.ops.mesh.primitive_circle_add(vertices=128,radius=r,fill_type='NGON');o=bpy.context.object;o.location=pos;o.rotation_euler=(V(alvo)-V(pos)).to_track_quat('Z','Y').to_euler()
    m=M('lua');c=m.coord();n=m.ruido(1.1/r*1.4,9,.62,c,.3);n2=m.ruido(5/r,8,.7,c);x=m.mix(.4,m.rampa(n,(.38,(.28,.28,.3)),(.6,(1,1,1))),m.rampa(n2,(.3,(.45,.45,.47)),(.65,(1,1,1))))
    e=m.n('Emission');e.inputs[1].default_value=f;m.l(m.mix(1.,x,cor,'MULTIPLY'),e.inputs[0]);m.l(e.outputs[0],m.o.inputs[0]);aplica(o,m);o.visible_diffuse=False;return o
def chao(cor=(.012,.012,.014),rug=.35,tam=40,esc=1.5,amp=.12):
    n=160;g=np.linspace(-tam/2,tam/2,n);X,Y=np.meshgrid(g,g,indexing='ij');v=np.c_[X.ravel(),Y.ravel(),0*X.ravel()];o=malha('chao',v,grade(n,n))
    m=M('chao');h=m.ruido(esc,10,.65);m.pr(Base_Color=(*cor,1),Roughness=rug,Normal=m.bump(h,.8,amp));aplica(o,m);return o
def pele_lobo():
    m=M('couro');h=m.ruido(14,8,.6);m.pr(Base_Color=(.022,.017,.015,1),Roughness=.42,Normal=m.bump(h,.5,.02));return m
def floresta(n,raio,seed=2,cor=(.004,.004,.006)):
    rn=random.Random(seed);m=M('tr');m.pr(Base_Color=(*cor,1),Roughness=1)
    for i in range(n):
        x=rn.uniform(-raio,raio);y=rn.uniform(.55,1.2)*raio;h=rn.uniform(5,11);r=rn.uniform(.08,.2);vs=[];fs=[]
        def galho(p,d,L,r,prof):
            k=5;q=np.array(p,float);d=np.array(d,float);an=[]
            for j in range(k):
                a=np.cross(d,[.3,.9,.1]);a/=np.linalg.norm(a);b=np.cross(d,a);rr=r*(1-j/k*.75);st=len(vs)
                for t in range(5):vs.append(q+rr*(a*math.cos(t*1.257)+b*math.sin(t*1.257)))
                if j:
                    for t in range(5):fs.append((st-5+t,st-5+(t+1)%5,st+(t+1)%5,st+t))
                if prof and j>0:
                    for _ in range(3 if prof>1 else 2):
                        e=np.array([rn.uniform(-1,1),rn.uniform(-.6,.6),rn.uniform(-.1,.8)])+d*.3;galho(q,e/np.linalg.norm(e),L*rn.uniform(.25,.5),rr*.45,prof-1)
                q=q+d*L/k;d=d+np.array([rn.uniform(-.2,.2),rn.uniform(-.2,.2),.05]);d/=np.linalg.norm(d)
        galho((x,y,-.1),(rn.uniform(-.08,.08),0,1),h,r,2);aplica(malha('arv',vs,fs),m)

def chama(pos,h=.05,f=26,q=60,seed=0,luzE=1.2,acende=None,cor=(1,.50,.17),raio=None):
    """chama: gota de luz que ondula, com luz própria que treme"""
    rn=random.Random(seed);ns,nr=18,12;r=raio or h*.17;vs=[]
    for i in range(ns):
        t=i/(ns-1);rr=r*(math.sin(math.pi*min(1,t**.62))**.9)*(1-t*.35)
        for j in range(nr):a=j/nr*2*math.pi;vs.append((rr*math.cos(a),rr*math.sin(a),h*t))
    fs=[(i*nr+j,i*nr+(j+1)%nr,(i+1)*nr+(j+1)%nr,(i+1)*nr+j) for i in range(ns-1) for j in range(nr)];o=malha('chama',vs,fs);o.location=pos;co=np.array(vs)
    ks=[]
    for k in range(6):
        c=co.copy();t=c[:,2]/h;a=rn.uniform(0,6.28);b=rn.uniform(.05,.2)*h;c[:,0]+=math.cos(a)*b*t**2+.05*h*np.sin(t*5+k)*t;c[:,1]+=math.sin(a)*b*t**2;c[:,2]*=rn.uniform(.85,1.18);ks.append(chave(o,f'k{k}',c))
    fr=1
    while fr<q+6:
        for k in ks:k.value=rn.random()*.55;k.keyframe_insert('value',frame=fr)
        fr+=rn.choice((3,4,5))
    m=M('chama');g=m.n('SeparateXYZ');m.l(m.coord(),g.inputs[0]);t=m.conta('DIVIDE',g.outputs[2],h)
    c=m.rampa(t,(0,(.03,.07,.5)),(.14,(1,.28,.05)),(.38,(1,.62,.22)),(.75,(1,.48,.12)),(1,(1,.2,.03)));fo=m.rampa(t,(0,(.05,)*3),(.22,(.35,)*3),(.5,(1,)*3),(1,(.55,)*3))
    e=m.n('Emission');m.l(c,e.inputs[0]);vf=m.n('Value');vf.outputs[0].default_value=f;m.l(m.conta('MULTIPLY',fo,vf.outputs[0]),e.inputs[1]);lw=m.n('LayerWeight');lw.inputs[0].default_value=.35;tr=m.n('BsdfTransparent');x=m.n('MixShader')
    al=m.conta('MULTIPLY',m.conta('SUBTRACT',1.,m.conta('POWER',lw.outputs[1],1.6)),m.rampa(t,(0,(.2,)*3),(.25,(.95,)*3)));m.l(al,x.inputs[0]);m.l(tr.outputs[0],x.inputs[1]);m.l(e.outputs[0],x.inputs[2]);m.l(x.outputs[0],m.o.inputs[0]);aplica(o,m);o.visible_shadow=o.visible_diffuse=o.visible_glossy=False
    if luzE:
        l=luz('POINT',(pos[0],pos[1],pos[2]+h*.55),None,luzE,(1,.47,.17),h*.18);fr=1
        if acende is None:
            while fr<q+4:l.data.energy=luzE*rn.uniform(.82,1.12);l.data.keyframe_insert('energy',frame=fr);fr+=rn.choice((2,3,4))
        else:
            for a,b in((acende-1,0),(acende+1,luzE*2.2),(acende+5,luzE*.8),(acende+9,luzE*1.1),(acende+14,luzE),(acende+20,luzE*.9),(acende+30,luzE*1.05),(acende+45,luzE*.95)):l.data.energy=b;l.data.keyframe_insert('energy',frame=a)
    if acende is not None:
        for a,b in((acende-1,0),(acende+1,1.7),(acende+5,.8),(acende+9,1.08),(acende+13,1)):o.scale=(max(b,.0001)**.8,max(b,.0001)**.8,max(b,.0001));o.keyframe_insert('scale',frame=a)
    return o
def lobo(fmt,**k):
    s=novo(fmt,**k);p=P(s);mundo((.012,.010,.016),.6)
    o=importa('e9eac2b7',2.25);aplica(o,pele_lobo());co=pts(o);H=co[:,2]
    cab=(H>1.6)&(co[:,0]<co[H>1.7][:,0].min()+.62)
    w=np.clip((H-.12)/.35,0,1)*np.where(cab,.5,1.);mao=(np.abs(co[:,0]-co[:,0].mean())>.62)&(H>.9)&(H<1.45);w[mao]*=.35
    pelo(o,150000,.08,matpelo((.05,.036,.03),.32),w,.0011,5,.6,.4)
    pelo(o,40000,.16,matpelo((.035,.025,.02),.3),np.where((H>1.3)&~cab&~mao,1.,0.01),.0013,6,.5,.45,seed=8)
    chao((.0022,.002,.0022),.6,40,1.2,.25);floresta(30,20)
    c0=V((0,0,1.25));a0=math.radians(48);cam0=V((math.sin(a0)*5.,-math.cos(a0)*5.,.42)) if p else V((math.sin(a0)*4.6,-math.cos(a0)*4.6,.5));d=c0-cam0;d.z=0;d.normalize();lado=V((-d.y,d.x,0))
    lua(c0+d*24+V((0,0,5.4 if p else 4.4))+lado*(1.2 if p else .5),6.2,(1,.23,.11),1.25,cam0)
    for i in range(5):nevoa(c0+d*(1.8+i*3.2)+lado*((i%3-1)*1.6)+V((0,0,-.75+i*.2)),(10+i*3,2.2+i*.6),(.26,.07,.045) if i%2 else (.12,.05,.05),.42,cam0,seed=i,vel=.12)
    nevoa(cam0+d*2.2+V((0,0,-.42)),(5,1.0),(.09,.035,.03),.4,cam0,9,vel=.25)
    q=c0+d*3.0;luz('AREA',q+lado*2.6+V((0,0,2.4)),c0,520,(1,.30,.16),1.);luz('AREA',q-lado*2.8+V((0,0,1.9)),c0,420,(1,.25,.13),1.)
    luz('AREA',cam0+lado*3+V((0,0,3.2)),(0,0,1.6),170,(.5,.62,1),1.4)
    faiscas(60,((-4,-3,0),(4,3,4)),(1,.3,.1),22,.006,60,.35)
    n=44;a=V((0,0,1.32));camera([(1,cam0,a+V((0,0,.12)),(-.35,-.25,1.8)),(n,cam0+d*1.15-lado*.5+V((0,0,.2)),a+V((0,0,.28)),(-.35,-.25,1.8))],40 if p else 34,1.4,'LINEAR',treme=.05)
    return s,n
def rugido(fmt,**k):
    s=novo(fmt,**k);p=P(s);mundo((.012,.010,.016),.6);o=importa('fc71a39d',1.0);me=o.data;co=pts(o)
    # só a pele recebe pelo: lê a textura para poupar boca, nariz e olhos
    nm=[m.name for m in me.materials];pele=max(range(len(nm)),key=lambda i:sum(1 for q in me.polygons if q.material_index==i and co[q.vertices[0]][2]<.35))
    w=np.zeros(len(co));im=None
    for nd in me.materials[pele].node_tree.nodes:
        if nd.type=='TEX_IMAGE' and nd.outputs[0].links and nd.image.colorspace_settings.name=='sRGB':im=nd.image
    px=np.array(im.pixels[:]).reshape(im.size[1],im.size[0],4);uv=me.uv_layers[0].data
    for q in me.polygons:
        if q.material_index==pele:
            for li in q.loop_indices:
                u=uv[li].uv;c=px[int(u[1]%1*(im.size[1]-1)),int(u[0]%1*(im.size[0]-1))];w[me.loops[li].vertex_index]=1. if c[0]-c[2]<.17 and c[0]>.27 else 0.
    fr=co[:,1].min();dist=np.clip((co[:,1]-fr)/.5,0,1);w*=.10+.9*dist**1.3
    for i in range(len(nm)):
        b=me.materials[i].node_tree.nodes.get('Principled BSDF')
        if b:
            b.inputs['Roughness'].default_value=.22 if i!=pele else .5
            for l in list(b.inputs['Roughness'].links):me.materials[i].node_tree.links.remove(l)
            if i==pele:
                t=me.materials[i].node_tree;l=b.inputs['Base Color'].links
                if l:
                    x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[7].default_value=(.20,.15,.13,1);f=l[0].from_socket;t.links.new(f,x.inputs[6]);t.links.new(x.outputs[2],b.inputs['Base Color'])
    pelo(o,120000,.055,matpelo((.05,.036,.03),.32),w,.0005,5,.5,.35);pelo(o,50000,.12,matpelo((.032,.023,.019),.3),w*(co[:,1]>fr+.38),.0006,6,.5,.4,seed=8)
    c0=V((0,-.12,.60));n=30;L=(1.75 if p else 1.45)
    def cp(a,r,z):a=math.radians(a);return c0+V((math.sin(a)*r,-math.cos(a)*r,z))
    cam0=cp(62,L*1.25,-.12);d=(c0-cam0);d.z=0;d.normalize();lado=V((-d.y,d.x,0))
    lua(c0+d*9+V((0,0,1.7)),2.3,(1,.23,.11),1.1,cam0)
    for i in range(3):nevoa(c0+d*(1.2+i*1.5)+V((0,0,-.4)),(5+i,2.4),(.22,.06,.04),.35,cam0,seed=i+3,vel=.2)
    luz('AREA',c0+d*1.2+lado*1.1+V((0,0,.9)),c0,58,(1,.30,.15),.4);luz('AREA',c0+d*1.2-lado*1.2+V((0,0,.6)),c0,50,(1,.26,.13),.4);luz('AREA',c0-d*1.3+lado*1.5+V((0,0,.9)),c0,20,(.55,.68,1),.7);luz('AREA',c0-d*1.-lado*.7+V((0,0,-.8)),c0,5,(1,.3,.2),.5)
    # hálito e saliva
    boca=co[(w==0)&(co[:,1]<fr+.2)].mean(0);boca=V(boca)
    for i in range(3):
        v=nevoa(boca+V((0,-.16-.05*i,.02*i)),(.5,.36),(.5,.22,.17),.35,cam0,seed=20+i,esc=2.2,vel=.9)
        for f,q in((1,.2),(8+i*3,.7),(n,1.7)):v.scale=(.55*q,.4*q,1);v.keyframe_insert('scale',frame=f)
    faiscas(45,((-1.6,-1.6,0),(1.6,1.6,1.6)),(1,.3,.1),22,.0028,60,.3)
    camera([(1,cam0,c0+V((0,0,.03)),boca),(9,cp(50,L*.98,-.10),c0+V((0,0,.04)),boca),(n,cp(26,L*.80,-.05),c0+V((0,0,.05)),boca)],50 if p else 42,2.,treme=.035)
    return s,n
def gira(o,z0,z1,ang,eixo=(0,0),nome='gira',incl=0):
    co=pts(o);t=np.clip((co[:,2]-z0)/(z1-z0),0,1);t=t*t*(3-2*t);a=t*ang;x=co[:,0]-eixo[0];y=co[:,1]-eixo[1];n=co.copy();n[:,0]=eixo[0]+x*np.cos(a)-y*np.sin(a);n[:,1]=eixo[1]+x*np.sin(a)+y*np.cos(a)
    if incl:b=t*incl;z=n[:,2]-z0;y=n[:,1]-eixo[1];n[:,1]=eixo[1]+y*np.cos(b)-z*np.sin(b);n[:,2]=z0+y*np.sin(b)+z*np.cos(b)
    return chave(o,nome,n)
def vampira(fmt,**k):
    s=novo(fmt,**k);p=P(s);mundo((.006,.010,.02),.6);o=importa('28f9b79a',1.84);c0=V((-.018,-.15,1.665));n=46
    k1=gira(o,1.50,1.60,math.radians(-38),(-.018,-.06))
    for f,v in((1,1),(10,.97),(26,0),(n,0)):k1.value=v;k1.keyframe_insert('value',frame=f)
    for m in o.data.materials:
        b=m.node_tree.nodes.get('Principled BSDF')
        if 'skin' in m.name:b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Scale'].default_value=.006
    def cp(a,r,z):a=math.radians(a);return c0+V((math.sin(a)*r,-math.cos(a)*r,z))
    cam0=cp(8,1.35,-.02);fim=cp(-7,.60 if p else .52,.01);d=c0-cam0;d.z=0;d.normalize();lado=V((-d.y,d.x,0))
    # vitral gótico desfocado ao fundo, lua atrás
    fz=c0+d*5.;lua(fz+d*6+V((.0,0,1.5))-lado*.9,1.9,(.62,.76,1),1.5,cam0)
    pd=M('pedra');pd.pr(Base_Color=(.02,.022,.03,1),Roughness=.7,Normal=pd.bump(pd.ruido(3,8),.7,.05))
    def barra(a,b,r):
        a,b=V(a),V(b);bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(b-a).length,vertices=10,location=(a+b)/2);q=bpy.context.object;q.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();aplica(q,pd)
    Wj,Hj=1.5,2.0;ar=lambda t:(Wj*(1-t**1.7),Hj*t*.95)
    for sg in(-1,1):
        q=[fz+lado*sg*ar(i/10)[0]+V((0,0,.35+ar(i/10)[1])) for i in range(11)];[barra(q[i],q[i+1],.09) for i in range(10)];barra(fz+lado*sg*Wj+V((0,0,-3)),q[0],.09);barra(fz+lado*sg*.5+V((0,0,-3)),fz+lado*sg*.5+V((0,0,1.6)),.035)
    for z in(-1,-.3,.4,1.1):barra(fz-lado*Wj+V((0,0,z)),fz+lado*Wj+V((0,0,z)),.03)
    for i in range(3):nevoa(c0+d*(1.2+i*1.3)+V((0,0,-.1)),(4.5+i,3),(.05,.075,.14),.5,cam0,seed=i+5,vel=.12)
    luz('AREA',c0+d*.9+lado*.75+V((0,0,.55)),c0,17,(.55,.72,1),.35);luz('AREA',c0+d*.9-lado*.85+V((0,0,.3)),c0,15,(1,.10,.07),.35)
    # a luz principal acorda quando ela encara a câmera
    kx=luz('AREA',c0-d*.7+lado*.65+V((0,0,.55)),c0,0,(.80,.88,1),.28)
    for f,v in((1,.25),(14,.4),(24,4.2),(27,3.2),(n,3.8)):kx.data.energy=v;kx.data.keyframe_insert('energy',frame=f)
    luz('AREA',c0-d*.9-lado*.5+V((0,0,-.5)),c0,.7,(1,.25,.2),.5)
    # morcegos
    pr=M('mor');pr.pr(Base_Color=(.002,.002,.003,1),Roughness=.8)
    asa=[(0,.02),(.18,.16),(.42,.22),(.80,.08),(.66,.02),(.60,-.10),(.44,-.03),(.36,-.14),(.22,-.05),(.12,-.13),(0,-.06)]
    for i in range(9):
        vs=[(x,y,0) for x,y in asa]+[(-x,y,0) for x,y in asa]+[(-.05,.02,.03),(.05,.02,.03),(0,-.16,0),(-.03,.10,.05),(.03,.10,.05)];na=len(asa);o=malha('mor',vs,[tuple(range(na)),tuple(range(2*na-1,na-1,-1)),(2*na,2*na+1,2*na+4,2*na+3),(2*na,2*na+2,2*na+1)],False);aplica(o,pr);co=np.array(vs)
        bt=co.copy();bt[:,2]+=np.abs(co[:,0])*.75;bt[:,0]*=.80;k=chave(o,'cima',bt);bt=co.copy();bt[:,2]-=np.abs(co[:,0])*.55;bt[:,0]*=.86;k2=chave(o,'baixo',bt);rn=random.Random(i*7+1);fa=rn.randint(0,5)
        for f in range(-6,n+8,3):
            for kk,v in((k,((f//3+fa)%2)),(k2,1-((f//3+fa)%2))):kk.value=v;kk.keyframe_insert('value',frame=f+fa%3)
        e=rn.uniform(.10,.17);o.scale=(e,)*3;y=rn.uniform(.6,1.5);sg=rn.choice((-1,1));x0=rn.uniform(-.25,.25);z0=rn.uniform(.05,.42)
        for f,t in((1,-.5),(n,.6)):o.location=c0+d*y+lado*(x0+sg*t*1.1)+V((0,0,z0+t*.25));o.rotation_euler=(rn.uniform(.7,1.1),rn.uniform(-.3,.3),sg*.6);o.keyframe_insert('location',frame=f)
        curvas(o,'LINEAR')
    faiscas(30,(tuple(c0-V((.7,.7,.5))),tuple(c0+V((.7,.7,.5)))),(.7,.8,1),3,.0012,60,.05)
    camera([(1,cam0,c0+V((0,0,-.01)),c0+V((0,-.02,.02))),(n,fim,c0+V((0,0,.02)),c0+V((0,-.02,.03)))],62 if p else 50,2.8,treme=.004);s.cycles.denoising_prefilter='ACCURATE'
    return s,n
def bruxa(fmt,**k):
    s=novo(fmt,**k);p=P(s);mundo((.010,.006,.004),.5);o=importa('d4714df6',1.3);co=pts(o);n=44
    m=M('veu');im=m.img(f'tex_d4714df6_Image_0.png');sp=m.n('SeparateColor');m.l(im.outputs[0],sp.inputs[0]);cl=m.rampa(sp.outputs[2],(.02,(.010,.004,.004)),(.30,(.30,.25,.22)),(.75,(.72,.66,.60)));m.pr(Base_Color=cl,Roughness=.62,Normal=m.bump(m.ruido(260,3),.12,.002));m.p.inputs['Subsurface Weight'].default_value=.25;m.p.inputs['Subsurface Scale'].default_value=.02;m.p.inputs['Subsurface Radius'].default_value=(1,.45,.25);aplica(o,m)
    yf=co[co[:,2]>.35][:,1].min();bz=co[co[:,1]<yf+.10];tj=V((bz[:,0].mean(),bz[:,1].mean(),bz[:,2].max()))
    chama(tj-V((0,0,.02)),.17,11,q=60,seed=3,luzE=5.5,raio=.03);print('tigela',tj)
    chao((.02,.012,.009),.3,14,2.5,.05)
    cera=M('cera');cera.pr(Base_Color=(.75,.62,.45,1),Roughness=.4);cera.p.inputs['Subsurface Weight'].default_value=.6;cera.p.inputs['Subsurface Scale'].default_value=.03
    rn=random.Random(5)
    for i in range(26):
        a=rn.uniform(0,6.28);r=rn.uniform(.95,2.6);x,y=math.sin(a)*r,-math.cos(a)*r
        if -1.1<a-math.radians(40)<1.1 and r<3 or abs(a-6.28)<.4:continue
        h=rn.uniform(.06,.26)+(rn.uniform(.3,1.1) if r>1.7 else 0);rr=rn.uniform(.018,.032);bpy.ops.mesh.primitive_cylinder_add(radius=rr,depth=h,location=(x,y,h/2),vertices=20);bpy.ops.object.shade_smooth();aplica(bpy.context.object,cera);chama((x,y,h),.055,24,q=60,seed=i,luzE=.9)
    c0=V((0,-.10,.98))
    def cp(a,r,z):a=math.radians(a);return c0+V((math.sin(a)*r,-math.cos(a)*r,z))
    cam0=cp(66,2.5 if p else 2.2,-.42);d=c0-cam0;d.z=0;d.normalize();lado=V((-d.y,d.x,0))
    luz('AREA',c0+d*1.6+lado*1.2+V((0,0,1.4)),c0,38,(1,.36,.14),.5);luz('AREA',c0+d*1.5-lado*1.4+V((0,0,1.1)),c0,22,(.45,.55,1),.6)
    for i in range(3):nevoa(c0+d*(1.1+i*1.2)+V((0,0,-.2)),(5,2.8),(.20,.075,.02),.42,cam0,seed=i+11,vel=.15)
    faiscas(150,((-1.5,-1.6,.1),(1.5,1.5,2.0)),(1,.36,.07),45,.0030,60,.5)
    camera([(1,cam0,c0+V((0,0,-.18)),tj),(n,cp(26,1.45 if p else 1.2,.02),c0+V((0,0,.05)),c0+V((0,-.1,.13)))],52 if p else 42,1.5,treme=.008)
    return s,n

def cabelo(o,mat,n=60000,seed=1,fim=-.17,dy=0.):
    """cabelo longo, repartido ao meio, que contorna a cabeça e cai"""
    rg=np.random.default_rng(seed);co=pts(o);yf=co[:,1].min();zt=co[:,2].max();cz=zt-.105;cy=(yf+co[co[:,2]>zt-.12][:,1].max())/2;rx=np.abs(co[co[:,2]>zt-.12][:,0]);RX=np.percentile(rx,97)+.004;RY=(co[co[:,2]>zt-.12][:,1].max()-yf)/2+.004;RZ=zt-cz+.004
    C=np.array([0,cy,cz]);Rr=np.array([RX,RY,RZ]);P=[]
    while len(P)<n:
        q=rg.normal(size=(n,3));q/=np.linalg.norm(q,axis=1)[:,None];x,y,z=q.T
        q=q[(z>-.15)&~((y<-.05+np.clip(-z,0,1)*.6)&(z<.80-.30*np.abs(x)))&(np.abs(x)>.004)];P+=list(q)
    q=np.array(P[:n]);sg=np.sign(q[:,0]);cam=rg.random(n);seg=44;X=np.empty((n,seg,3));tuf=np.floor(np.arctan2(q[:,1],np.abs(q[:,0]))*16)+100*sg;fa=np.sin(tuf*12.9898)*43758.5;fa-=np.floor(fa);L=(zt-fim)*(1.12+.10*rg.random(n)+.08*fa);st=(L/seg)[:,None]
    e=(1.02+.10*cam+.03*fa)[:,None];p=C+q*Rr*e;X[:,0]=C+q*Rr*.97;v=np.zeros((n,3));v[:,2]=-1
    for i in range(1,seg):
        u=(p-C)/Rr;nu=u/np.linalg.norm(u,axis=1)[:,None];nn=nu/Rr;nn/=np.linalg.norm(nn,axis=1)[:,None];d=np.c_[sg*.9,np.full(n,.30),np.full(n,-.55)];t=d-nn*(d*nn).sum(1)[:,None];t/=np.linalg.norm(t,axis=1)[:,None]
        alto=(p[:,2]>cz-.005)[:,None];queda=np.c_[sg*.10*np.sin(i*.33+fa*6.3)-sg*.05,.05*np.cos(i*.28+fa*9)-.02,np.full(n,-1.)];v=np.where(alto,.25*v+.75*t,.72*v+.28*queda);v/=np.linalg.norm(v,axis=1)[:,None];p=p+v*st
        u=(p-C)/Rr;m=np.linalg.norm(u,axis=1)[:,None];p=np.where(alto,C+u/m*e*Rr,p)
        rp=np.c_[RX*(.90+.22*cam),RY*(.60+.45*cam)];xy=(p[:,:2]-C[:2])/rp;dd=np.linalg.norm(xy,axis=1);k=(~alto[:,0])&(dd<1);p[k,:2]=C[:2]+xy[k]/dd[k][:,None]*rp[k]
        k=(p[:,2]<zt-.085)&(p[:,1]<cy);lim=RX*(.96+.14*cam);p[k,0]=sg[k]*np.maximum(np.abs(p[k,0]),lim[k]);p[:,0]+=(tuf*0+(fa-.5)*.0012);X[:,i]=p
    X[:,:,1]+=dy;return fios(X,.00009,mat,.4)
def dupla(fmt,**k):
    s=novo(fmt,**k);p=P(s);mundo((.008,.007,.009),.6);n=60
    o=importa('7670d1c2',.27);co=pts(o);yf=co[:,1].min();zt=.27;me=o.data
    # sorriso: puxa os cantos da boca para fora e para cima
    med=np.abs(co[:,0]-0)<.004;zb=.0955
    sm=co.copy()
    for sg in(-1,1):
        cb=np.array([sg*.027,yf+.018,zb]);g=np.exp(-((co-cb)**2/np.array([.013,.03,.011])**2).sum(1));sm+=g[:,None]*np.array([sg*.0060,.0030,.0080]);ch=np.array([sg*.036,yf+.025,zb+.026]);g=np.exp(-((co-ch)**2/np.array([.014,.03,.012])**2).sum(1));sm+=g[:,None]*np.array([sg*.001,-.0022,.003])
    fr=np.array([0,yf,zb+.10]);
    mt=me.materials[0];t=mt.node_tree;b=t.nodes['Principled BSDF'];im=[q for q in t.nodes if q.type=='TEX_IMAGE'][0].image;px=np.array(im.pixels[:],np.float32).reshape(1024,1024,4);e=px.copy();e[...,:3]*=1.
    # olhos: escurece e tinge de vermelho as duas ilhas do olho
    yy,xx=np.mgrid[0:1024,0:1024]
    for (cx,cy) in((872,412),(922,208)):
        d=np.hypot(xx-cx,yy-cy);a=np.clip((62-d)/6,0,1)[...,None];lu=px[...,:3].mean(-1,keepdims=True);iris=np.clip((24-d)/3,0,1)[...,None];pup=np.clip((8-d)/2,0,1)[...,None]
        cor=lu*np.array([.10,.02,.02])*(1-iris)+iris*(lu*1.6+.15)*np.array([1.,.03,.01]);cor*=1-pup;e[...,:3]=e[...,:3]*(1-a)+cor*a
    i2=bpy.data.images.new('olhos',1024,1024);i2.pixels.foreach_set(e.ravel());i2.pack()
    i1=bpy.data.images.new('base',1024,1024);i1.pixels.foreach_set(px.ravel());i1.pack()
    def pele(nome,anim):
        m=M(nome);a=m.img(im.filepath_raw or '') if False else m.n('TexImage');a.image=i1;c=a.outputs[0]
        if anim:
            z=m.n('TexImage');z.image=i2;v=m.n('Value');c=m.mix(v.outputs[0],c,z.outputs[0])
            for f,q in((1,0),(33,0),(41,1),(n,1)):v.outputs[0].default_value=q;v.outputs[0].keyframe_insert('default_value',frame=f)
        c=m.mix(1.,c,(.92,.86,.84),'MULTIPLY');m.pr(Base_Color=c,Roughness=.40,Normal=m.bump(m.ruido(900,2),.10,.0006));m.p.inputs['Subsurface Weight'].default_value=.15;m.p.inputs['Subsurface Scale'].default_value=.004;m.p.inputs['Subsurface Radius'].default_value=(1,.3,.15);return m
    r=o.copy();r.data=me.copy();lig(r);r.data.materials.clear();r.data.materials.append(pele('pA',False).m);me.materials.clear();me.materials.append(pele('pB',True).m)
    ks=chave(o,'sorri',sm)
    for f,v in((1,0),(30,0),(46,1),(n,1.1)):ks.value=v;ks.keyframe_insert('value',frame=f)
    hm=matpelo((.018,.009,.006),.24,.25);h1=cabelo(o,hm);h2=h1.copy();h2.data=h1.data;lig(h2)
    ves=M('ves');ves.pr(Base_Color=(.012,.002,.003,1),Roughness=.7,Sheen_Weight=.6)
    def ombro():
        nz=14;na=40;v=[]
        for i in range(nz):
            t=i/(nz-1);z=.045-.30*t;rx=.045+.15*min(1,(t*2.0))**.8;ry=.043+.055*min(1,t*2.2)
            for j in range(na):a=j/na*2*math.pi;v.append((rx*math.cos(a),.02+ry*math.sin(a),z-.02*0))
        q=malha('ombro',v,[(i*na+j,i*na+(j+1)%na,(i+1)*na+(j+1)%na,(i+1)*na+j) for i in range(nz-1) for j in range(na)]);aplica(q,ves);return q
    q1=ombro();q2=ombro()
    A=lig(bpy.data.objects.new('refl',None));B=lig(bpy.data.objects.new('real',None))
    for x in(o,h1,q1):x.parent=A
    for x in(r,h2,q2):x.parent=B
    B.rotation_euler=(0,0,math.pi);ym=-.42;B.location=(0,2*ym-.0,0)
    # só o reflexo inclina a cabeça
    for f,a,g in((1,0,0),(30,0,0),(48,.05,-.13),(n,.06,-.15)):A.rotation_euler=(a,g,0);A.keyframe_insert('rotation_euler',frame=f)
    # moldura e parede
    ou=M('ouro');rr=ou.ruido(26,8,.6);ou.pr(Base_Color=ou.rampa(rr,(.35,(.06,.028,.008)),(.62,(.62,.36,.12))),Metallic=1.,Roughness=ou.rampa(rr,(.3,(.6,)*3),(.7,(.22,)*3)),Normal=ou.bump(ou.ruido(70,6,.6),.7,.008))
    cx,cz2,ax,az=0,.11,.235,.33;v=[];nu,nv=220,28
    for i in range(nu):
        a=i/nu*2*math.pi;fl=1+.10*abs(math.cos(a*9))**.5
        for j in range(nv):
            b=j/nv*2*math.pi;ra=.036*fl*(1+.22*math.cos(b*3+a*18));v.append((cx+math.cos(a)*(ax+.03+ra*math.cos(b)),ym-.012+ra*.8*math.sin(b),cz2+math.sin(a)*(az+.03+ra*math.cos(b))))
    aplica(malha('mold',v,[(i*nv+j,((i+1)%nu)*nv+j,((i+1)%nu)*nv+(j+1)%nv,i*nv+(j+1)%nv) for i in range(nu) for j in range(nv)]),ou)
    v=[];[v.extend([(cx+math.cos(a)*(ax+.02),ym,cz2+math.sin(a)*(az+.02)),(cx+math.cos(a)*3,ym,cz2+math.sin(a)*3)]) for a in [i/90*2*math.pi for i in range(90)]]
    pa=M('par');h=pa.ruido(5,8,.6);pa.pr(Base_Color=pa.rampa(h,(.3,(.010,.004,.005)),(.7,(.035,.010,.012))),Roughness=.75,Normal=pa.bump(h,.6,.02));aplica(malha('parede',v,[(2*i,2*((i+1)%90),2*((i+1)%90)+1,2*i+1) for i in range(90)],False),pa)
    # velas dos dois lados do espelho e seus reflexos
    cera=M('cera');cera.pr(Base_Color=(.75,.62,.45,1),Roughness=.4)
    for i,(x,z) in enumerate(((-.215,-.10),(.20,-.13),(.262,-.06))):
        for yy2 in(ym-.10,ym+.10):
            bpy.ops.mesh.primitive_cylinder_add(radius=.012,depth=.5,location=(x,yy2,z-.25));aplica(bpy.context.object,cera);chama((x,yy2,z),.042,20,q=80,seed=i,luzE=.16 if yy2>ym else .22)
    luz('AREA',(-.35,ym+.06,.42),(0,0,.13),2.2,(1,.70,.45),.22);luz('AREA',(.40,.30,.42),(0,0,.16),3.0,(.45,.60,1),.2);luz('AREA',(-.42,.25,.36),(0,0,.16),2.4,(1,.25,.12),.2)
    luz('AREA',(.5,-1.25,.6),(0,-.84,.15),2.2,(.5,.62,1),.3)
    vm=luz('AREA',(.0,ym+.04,-.18),(0,0,.1),0,(1,.05,.03),.25)
    for f,q in((1,0),(33,0),(42,1.1),(n,.9)):vm.data.energy=q;vm.data.keyframe_insert('energy',frame=f)
    nevoa((0,.5,.1),(2.2,1.6),(.05,.018,.02),.6,(0,-2,.1),3,q=60)
    faiscas(24,((-.4,-1.2,-.1),(.4,.2,.45)),(1,.5,.2),5,.0007,70,.02)
    f0=(0,yf,.150)
    camera([(1,(.30,-1.62,.20) if p else (.36,-1.55,.2),(.0,ym,.115),(-.02,-.84,.14)),(16,(.215,-1.25,.175),(.01,ym,.135),f0),(n,(.055,-.74,.15) if p else (.06,-.62,.14),(.0,0,.138),f0)],44 if p else 34,2.2,treme=.003)
    return s,n
# ---------------- título ----------------
def glifos(txt,fonte,alt=1.,espaco=.0,grande=()):
    """contornos da fonte como polígonos; o A perde a travessa"""
    from fontTools.ttLib import TTFont;from fontTools.pens.recordingPen import DecomposingRecordingPen;from shapely.geometry import Polygon,MultiPolygon;from shapely.ops import unary_union;from shapely import affinity as af
    f=TTFont(f'{R}/f/{fonte}.ttf');gs=f.getGlyphSet();cm=f.getBestCmap();cap=f['OS/2'].sCapHeight;x=0;out=[]
    for i,c in enumerate(txt):
        g=gs[cm[ord(c)]];pn=DecomposingRecordingPen(gs);g.draw(pn);cs=[];cur=None
        for op,a in pn.value:
            if op=='moveTo':cur=[a[0]]
            elif op=='lineTo':cur.append(a[0])
            elif op=='qCurveTo':
                pts2=list(a);p0=cur[-1]
                for q in range(len(pts2)-1):
                    c1=pts2[q];e=pts2[q+1] if q==len(pts2)-2 else((pts2[q][0]+pts2[q+1][0])/2,(pts2[q][1]+pts2[q+1][1])/2)
                    for k in range(1,9):t=k/8;cur.append(tuple((1-t)**2*p0[z]+2*t*(1-t)*c1[z]+t*t*e[z] for z in(0,1)))
                    p0=e
            elif op=='curveTo':
                p0=cur[-1]
                for k in range(1,11):t=k/10;cur.append(tuple((1-t)**3*p0[z]+3*t*(1-t)**2*a[0][z]+3*t*t*(1-t)*a[1][z]+t**3*a[2][z] for z in(0,1)))
            elif op in('closePath','endPath'):cs.append(cur)
        import pathops
        pa=pathops.Path();pp=pa.getPen()
        for q in cs:
            pp.moveTo(q[0]);[pp.lineTo(w) for w in q[1:]];pp.closePath()
        pa.simplify(fix_winding=True);cs=[[w for op,ar in ct.segments for w in ar] for ct in pa.contours];ps=[Polygon(q) for q in cs if len(q)>2];ps.sort(key=lambda q:-q.area);pol=ps[0]
        for q in ps[1:]:pol=pol.difference(q) if pol.contains(q.representative_point()) else pol.union(q)
        if c=='A':
            q=ps[1];b=q.bounds;xs=list(q.exterior.coords);topo=max(xs,key=lambda v:v[1]);esq=min(xs,key=lambda v:v[0]+v[1]*.01);dr=max(xs,key=lambda v:v[0]-v[1]*.01)
            def ext(a,y):k=(y-topo[1])/(a[1]-topo[1]);return(topo[0]+(a[0]-topo[0])*k,y)
            corte=Polygon([topo,ext(dr,cap*.075),ext(esq,cap*.075)]);pol=pol.difference(corte.buffer(1));
            if pol.geom_type!='Polygon':pol=MultiPolygon([w for w in pol.geoms if w.area>400])
        k=(grande.get(i,1.) if grande else 1.)*alt/cap;pol=pol.buffer(cap*.012,join_style=2);pol=af.scale(pol,k,k,origin=(0,0));out.append((c,af.translate(pol,x,0)));x+=(g.width/f['head'].unitsPerEm*f['head'].unitsPerEm)*k+espaco
    return out,x-espaco
def curva(pol,ext,bev,z,mat,nome='g',res=3):
    # malha própria: tampas trianguladas limpas e chanfro arredondado
    from shapely.geometry.polygon import orient;import shapely
    vs,fs=[],[]
    for g in(pol.geoms if hasattr(pol,'geoms') else [pol]):
        g=orient(g.simplify(.0012),1.)
        rings=[np.array(q.coords)[:-1] for q in(g.exterior,*g.interiors)]
        camadas=[(0,ext-bev*2)]+[(bev*(1-math.cos(t*math.pi/2/res)),ext-bev+bev*math.sin(t*math.pi/2/res)) for t in range(res+1)]
        for q in rings:
            a=q-np.roll(q,1,0);b=np.roll(q,-1,0)-q;a/=np.linalg.norm(a,axis=1)[:,None];b/=np.linalg.norm(b,axis=1)[:,None];na=np.c_[-a[:,1],a[:,0]];nb=np.c_[-b[:,1],b[:,0]];nm=na+nb;nm/=np.maximum((nm*na).sum(1),.35)[:,None];m=len(q);st=len(vs)
            for ins,zz in [(0,-ext)]+camadas:vs+=[(x,-zz,y) for x,y in q+nm*ins]
            L=len(camadas)+1
            for k in range(L-1):
                for j in range(m):fs.append((st+k*m+j,st+k*m+(j+1)%m,st+(k+1)*m+(j+1)%m,st+(k+1)*m+j))
        tp=g.buffer(-bev,join_style=2,mitre_limit=2.8)
        for h in getattr(tp,'geoms',[tp]):
            for t in shapely.constrained_delaunay_triangles(h).geoms:
                st=len(vs);vs+=[(x,-(ext-.0002),y) for x,y in list(t.exterior.coords)[:3]];fs.append((st,st+1,st+2))
    o=malha(nome,vs,fs,False);o.location=(0,-z,0);aplica(o,mat);return o
def _curva_antiga(pol,ext,bev,z,mat,nome='g',res=3):
    cu=bpy.data.curves.new(nome,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=ext;cu.bevel_depth=bev;cu.bevel_resolution=res;cu.offset=-bev
    for g in(pol.geoms if hasattr(pol,'geoms') else [pol]):
        for r in[g.exterior,*g.interiors]:
            q=list(r.coords)[:-1];sp=cu.splines.new('POLY');sp.points.add(len(q)-1);sp.use_cyclic_u=True
            for i,v in enumerate(q):sp.points[i].co=(v[0],v[1],0,1)
    o=lig(bpy.data.objects.new(nome,cu));o.rotation_euler=(math.pi/2,0,0);o.location=(0,-z,0);cu.materials.append(mat.m);return o
def spline(pt,n=260):
    from scipy.interpolate import CubicSpline
    p=np.array(pt,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1)**.5)];c=CubicSpline(d,p,bc_type='natural');q=c(np.linspace(0,d[-1],n*4));l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];u=np.linspace(0,l[-1],n);return np.c_[[np.interp(u,l,q[:,k]) for k in range(3)]].T
def estudio(s):
    """céu de estúdio que só o metal enxerga: faixas claras, horizonte preto, chão vermelho"""
    t=s.world.node_tree;N=t.nodes.new;L=t.links.new;tc=N('ShaderNodeTexCoord');sp=N('ShaderNodeSeparateXYZ');L(tc.outputs['Generated'],sp.inputs[0]);cr=N('ShaderNodeValToRGB');e=cr.color_ramp.elements
    for p,c in((.18,(.30,.012,.008)),(.34,(.10,.004,.003)),(.47,(.006,.004,.005)),(.53,(.05,.05,.06)),(.60,(.62,.60,.58)),(.67,(.12,.12,.13)),(.80,(.9,.88,.85))):
        x=e.new(p);x.color=(*c,1)
    mr=N('ShaderNodeMapRange');mr.inputs[1].default_value=-1;L(sp.outputs[2],mr.inputs[0]);L(mr.outputs[0],cr.inputs[0]);b=N('ShaderNodeBackground');b.inputs[1].default_value=.85;L(cr.outputs[0],b.inputs[0]);lp=N('ShaderNodeLightPath');mx=N('ShaderNodeMixShader');L(lp.outputs['Is Glossy Ray'],mx.inputs[0]);L(t.nodes['Background'].outputs[0],mx.inputs[1]);L(b.outputs[0],mx.inputs[2]);L(mx.outputs[0],[n for n in t.nodes if n.type=='OUTPUT_WORLD'][0].inputs[0])
def titulo(fmt,**k):
    s=novo(fmt,**k);p=P(s);mundo((.004,.001,.0015),1.);estudio(s);n=150;from shapely import affinity as af
    linhas=[]
    if p:
        a,wa=glifos('AFTER','cinzel900',1.,.02,{0:1.32});b,wb=glifos('LIFE','cinzel900',1.,.05);k2=(wa-.42)/wb;b=[(c,af.scale(q,k2,k2,origin=(0,0))) for c,q in b];wb*=k2;yb=-k2-.26
        linhas=[(c,af.translate(q,-wa/2,0)) for c,q in a]+[(c,af.translate(q,-wa/2+.42,yb)) for c,q in b];W=wa;base=yb
    else:
        a,wa=glifos('AFTERLIFE','cinzel900',1.,.03,{0:1.38});linhas=[(c,af.translate(q,-wa/2,0)) for c,q in a];W=wa;base=0
    # borda polida
    aco=M('aco');v=aco.ruido(5,9,.7);v2=aco.ruido(38,6,.65);aco.pr(Base_Color=aco.rampa(v,(.30,(.50,.48,.46)),(.60,(.92,.89,.85))),Metallic=1.,Roughness=aco.rampa(v2,(.3,(.08,)*3),(.72,(.26,)*3)),Normal=aco.bump(v2,.05,.012))
    # face rebaixada, ferro escuro gravado
    fer=M('ferro');g=fer.ruido(9,10,.72);mp=fer.n('Mapping');fer.l(fer.coord(),mp.inputs[0]);mp.inputs['Scale'].default_value=(1,7,1);es=fer.ruido(24,8,.7,mp.outputs[0]);vo=fer.n('TexVoronoi',feature='DISTANCE_TO_EDGE');vo.inputs['Scale'].default_value=5.5;fer.l(fer.coord(),vo.inputs['Vector']);rac=fer.rampa(vo.outputs[0],(0,(0,)*3),(.035,(1,)*3))
    al=fer.conta('ADD',fer.conta('MULTIPLY',es,.5),fer.conta('MULTIPLY',rac,.10));fer.pr(Base_Color=fer.rampa(g,(.25,(.30,.285,.28)),(.72,(.66,.635,.61))),Metallic=1.,Roughness=fer.rampa(g,(.3,(.17,)*3),(.7,(.30,)*3)),Normal=fer.bump(al,.05,.012))
    for c,q in linhas:
        curva(q,.17,.024,0,aco,res=3);i=q.buffer(-.045,join_style=2)
        if not i.is_empty:curva(i,.012,.005,.170,fer,res=2)
    A=linhas[0][1].bounds;ax0,ay0,ax1,ay1=A;yc=ay0+(ay1-ay0)*.335
    if p:pt=[(ax1-.50,.02,yc+.04),(ax0+.55,-.05,yc+.01),(ax0-.10,-.38,yc-.22),(ax0+.02,-.42,base+.02),(-.55,-.40,base-.40),(W/2-1.0,-.36,base-.36),(W/2+.02,-.32,base-.08)]
    else:pt=[(ax1-.55,.02,yc+.04),(ax0+.55,-.05,yc+.01),(ax0-.22,-.40,yc-.20),(ax0+.12,-.42,-.27),(ax0+2.4,-.38,-.56),(W/2-2.2,-.36,-.50),(W/2+.10,-.30,-.18)]
    X=spline(pt);cu=bpy.data.curves.new('sangue','CURVE');cu.dimensions='3D';cu.bevel_depth=.05;cu.bevel_resolution=6;sp=cu.splines.new('POLY');sp.points.add(len(X)-1);N=len(X)
    for i,q in enumerate(X):t=i/(N-1);sp.points[i].co=(*q,1);sp.points[i].radius=(.34+.95*math.sin(math.pi*min(1,t*1.02)**.8)**1.5)*min(1,(1-t)*9+.10)*min(1,t*14+.35)
    sg=M('sangue');sg.pr(Base_Color=(.55,.004,.007,1),Roughness=.05,Coat_Weight=1.,Coat_Roughness=.03);sg.p.inputs['Subsurface Weight'].default_value=.25;sg.p.inputs['Subsurface Scale'].default_value=.05;sg.p.inputs['Subsurface Radius'].default_value=(1,.05,.03);cu.materials.append(sg.m);cu.use_fill_caps=True;so=lig(bpy.data.objects.new('sangue',cu))
    for f,q in((1,.0),(22,.0),(92,1.)):cu.bevel_factor_end=q;cu.keyframe_insert('bevel_factor_end',frame=f)
    # luzes: painéis largos para o metal refletir
    cy=(base+1.2)/2;H=2.6 if p else 1.6
    luz('AREA',(-W*.55,-3.2,cy+3.4),(0,0,cy),260,(1,.95,.9),W*.9,.7);luz('AREA',(W*.6,-3.4,cy+1.4),(0,0,cy),120,(.72,.82,1),.6,3.);luz('AREA',(0,-3.,cy-3.2),(0,0,cy),95,(1,.10,.05),W,.6)
    luz('AREA',(-W*.5,2.2,cy+2.),(0,0,cy),500,(1,.10,.05),2.);luz('AREA',(W*.5,2.4,cy+1.2),(0,0,cy),420,(1,.13,.06),2.)
    cam1=V((0,-16.2 if p else -13.2,cy)) # em pé: folga para telas mais compridas que 9:16
    for i in range(6):nevoa((((i%3)-1)*W*.33,2.2+i*.9,cy+(i%2-.5)*(4.2 if p else 2.2)),(W*1.25,7. if p else 5.2),((.30,.012,.014),(.16,.006,.010))[i%2],.55,cam1,seed=i+2,esc=.8,vel=.05,q=150)
    faiscas(90,((-W*.6,-4,base-2),(W*.6,2.5,2.4)),(1,.22,.06),26,.011,150,.32)
    a0=V((ax0+.75,-.1,.55));camera([(1,V((ax0+.15,-1.15,.28)),a0,a0),(26,V((ax0+1.9,-2.0,.35)),a0+V((1.0,0,.05)),a0+V((1.0,0,0))),(88,cam1+V((0,.9,-.0)),(0,0,cy),(0,-.15,cy)),(n,cam1,(0,0,cy),(0,-.15,cy))],0,.9)
    c=s.camera.data;c.lens=(24.5 if False else 1) # recalculada abaixo
    alvoL=W*1.22 if p else W*1.20;dist=13.4 if p else 13.2;sens=36*9/16 if p else 36;c.lens=sens*dist/alvoL
    return s,n
