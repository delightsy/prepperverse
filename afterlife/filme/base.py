import bpy,math,random,os,sys
import numpy as np
from mathutils import Vector as V, Matrix, Euler
R=os.path.dirname(os.path.abspath(__file__))
def novo(fmt='P',alt=1152,spp=20,rapido=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;r=s.render;r.engine='CYCLES';c=s.cycles
    c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.04;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL';c.denoising_prefilter='FAST';c.denoising_quality='BALANCED'
    c.max_bounces=4;c.diffuse_bounces=2;c.glossy_bounces=2;c.transmission_bounces=3;c.transparent_max_bounces=12;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4;c.sample_clamp_direct=30;c.use_light_tree=True
    a,b=(9,16) if fmt=='P' else (16,9)
    m=alt*rapido/16;r.resolution_x,r.resolution_y=int(m*a)//2*2,int(m*b)//2*2
    r.use_persistent_data=True;r.fps=24;r.use_motion_blur=True;r.motion_blur_shutter=.5;r.image_settings.file_format='PNG';r.threads_mode='AUTO'
    s.view_settings.view_transform='AgX'
    try:s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e:print(e)
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.004,.005,.008,1);s['fmt']=fmt
    return s
def lig(o):
    bpy.context.scene.collection.objects.link(o);return o
def mundo(c,f=1):
    n=bpy.context.scene.world.node_tree.nodes['Background'];n.inputs[0].default_value=(*c,1);n.inputs[1].default_value=f
def importa(i,alt=None,rot=0,junta=True,fora=()):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{R}/obj/{i}.glb');n=[o for o in bpy.data.objects if o not in a]
    ms=[o for o in n if o.type=='MESH' and not o.name.startswith('Icosphere')]
    for o in ms:
        w=o.matrix_world.copy();o.parent=None;o.matrix_world=w
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms:o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active
    for x in n:
        try:
            if x!=o:bpy.data.objects.remove(x)
        except ReferenceError:pass
    o.modifiers.clear();bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    co=pts(o)
    if alt:
        lo,hi=co.min(0),co.max(0);k=alt/(hi[2]-lo[2]);co=(co-[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]])*k
        c,s=math.cos(rot),math.sin(rot);co=np.c_[co[:,0]*c-co[:,1]*s,co[:,0]*s+co[:,1]*c,co[:,2]];poe(o,co)
    return o
def pts(o):
    a=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3).copy()
def poe(o,co):
    o.data.vertices.foreach_set('co',co.astype(np.float32).ravel());o.data.update()
def chave(o,nome,co):
    if not o.data.shape_keys:o.shape_key_add(name='b')
    k=o.shape_key_add(name=nome);k.data.foreach_set('co',co.astype(np.float32).ravel());return k
def anima(alvo,prop,ks,interp='BEZIER',idx=-1):
    for f,v in ks:
        if idx>=0: getattr(alvo,prop)[idx]=v
        else: setattr(alvo,prop,v)
        alvo.keyframe_insert(prop,frame=f,index=idx)
    curvas(alvo.id_data if hasattr(alvo,'id_data') else alvo,interp)
def curvas(ident,interp):
    ad=ident.animation_data
    if not ad or not ad.action:return
    for l in ad.action.layers:
        for st in l.strips:
            for b in st.channelbags:
                for fc in b.fcurves:
                    for k in fc.keyframe_points:k.interpolation=interp
def camera(ks,lente=50,fstop=2.0,interp='BEZIER',treme=0,rolar=0):
    """ks: [(quadro, pos, alvo, foco|None)]"""
    d=bpy.data.cameras.new('cam');c=lig(bpy.data.objects.new('cam',d));bpy.context.scene.camera=c
    d.sensor_fit='VERTICAL' if bpy.context.scene['fmt']=='P' else 'HORIZONTAL';d.sensor_width=36;d.sensor_height=36 if d.sensor_fit=='VERTICAL' else 24;d.lens=lente;d.clip_start=.002;d.clip_end=500;d.dof.use_dof=True;d.dof.aperture_fstop=fstop;d.dof.aperture_blades=0
    al=lig(bpy.data.objects.new('alvo',None));fo=lig(bpy.data.objects.new('foco',None));d.dof.focus_object=fo
    for k in ks:
        f,p,a=k[:3];q=k[3] if len(k)>3 and k[3] else a
        for o,v in((c,p),(al,a),(fo,q)):o.location=v;o.keyframe_insert('location',frame=f)
    for o in(c,al,fo):curvas(o,interp)
    t=c.constraints.new('TRACK_TO');t.target=al;t.track_axis='TRACK_NEGATIVE_Z';t.up_axis='UP_Y'
    if treme:
        rnd=random.Random(4)
        for o,g in((al,treme),):
            for ax in range(3):
                fcs=[fc for l in o.animation_data.action.layers for st in l.strips for b in st.channelbags for fc in b.fcurves if fc.array_index==ax]
                for fc in fcs:
                    n=fc.modifiers.new('NOISE');n.strength=g;n.scale=9;n.phase=rnd.random()*90
    return c
def luz(tipo,pos,alvo,en,cor=(1,1,1),tam=.5,tamy=None):
    d=bpy.data.lights.new('l',tipo);o=lig(bpy.data.objects.new('l',d));o.location=pos;d.energy=en;d.color=cor
    if tipo=='AREA':
        d.size=tam
        if tamy:d.shape='RECTANGLE';d.size_y=tamy
    elif tipo in('POINT','SPOT'):d.shadow_soft_size=tam
    if alvo is not None:o.rotation_euler=(V(alvo)-V(pos)).to_track_quat('-Z','Y').to_euler()
    return o
class M:
    """atalho de nós"""
    def __init__(s,nome='m'):
        s.m=bpy.data.materials.new(nome);s.m.use_nodes=True;s.t=s.m.node_tree;s.p=s.t.nodes.get('Principled BSDF');s.o=[n for n in s.t.nodes if n.type=='OUTPUT_MATERIAL'][0]
    def n(s,t,**k):
        x=s.t.nodes.new('ShaderNode'+t)
        for a,b in k.items():setattr(x,a,b)
        return x
    def l(s,a,b):s.t.links.new(a,b)
    def pr(s,**k):
        for a,b in k.items():
            i=s.p.inputs[a.replace('_',' ')]
            if hasattr(b,'links'):s.l(b,i)
            else:i.default_value=b
        return s
    def ruido(s,esc,det=6,rug=.6,vec=None,dist=0):
        x=s.n('TexNoise');x.inputs['Scale'].default_value=esc;x.inputs['Detail'].default_value=det;x.inputs['Roughness'].default_value=rug;x.inputs['Distortion'].default_value=dist
        s.l(vec or s.coord(),x.inputs['Vector']);return x.outputs[0]
    def coord(s,q='Object'):
        if not hasattr(s,'_c'):s._c=s.n('TexCoord')
        return s._c.outputs[q]
    def rampa(s,f,*st):
        r=s.n('ValToRGB');e=r.color_ramp.elements
        while len(e)<len(st):e.new(.5)
        for i,(p,c) in enumerate(st):e[i].position=p;e[i].color=c if len(c)==4 else (*c,1)
        s.l(f,r.inputs[0]);return r.outputs[0]
    def bump(s,h,f=.3,d=.01,n=None):
        b=s.n('Bump');b.inputs['Strength'].default_value=f;b.inputs['Distance'].default_value=d;s.l(h,b.inputs['Height'])
        if n:s.l(n,b.inputs['Normal'])
        return b.outputs[0]
    def mix(s,f,a,b,modo='MIX'):
        x=s.n('Mix',data_type='RGBA',blend_type=modo)
        for i,v in((x.inputs[0],f),(x.inputs[6],a),(x.inputs[7],b)):
            if hasattr(v,'links'):s.l(v,i)
            else:i.default_value=v if isinstance(v,(int,float)) else (*v,1)[:4]
        return x.outputs[2]
    def conta(s,op,a,b=0.):
        x=s.n('Math',operation=op)
        for i,v in enumerate((a,b)):
            if hasattr(v,'links'):s.l(v,x.inputs[i])
            else:x.inputs[i].default_value=v
        return x.outputs[0]
    def img(s,arq,cor=True,uv=None):
        x=s.n('TexImage');x.image=bpy.data.images.load(arq if arq[0]=='/' else f'{R}/{arq}',check_existing=True)
        if not cor:x.image.colorspace_settings.name='Non-Color'
        if uv:s.l(uv,x.inputs[0])
        return x
def aplica(o,m):o.data.materials.clear();o.data.materials.append(m.m if isinstance(m,M) else m)
def malha(nome,vs,fs,suave=True,uvs=None):
    me=bpy.data.meshes.new(nome);me.from_pydata([tuple(map(float,v)) for v in vs],[],fs);me.update()
    if suave:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if uvs is not None:
        l=me.uv_layers.new();vi=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',vi);l.data.foreach_set('uv',np.asarray(uvs,np.float32)[vi].ravel())
    return lig(bpy.data.objects.new(nome,me))
def grade(n,m):return [(i*(m)+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1) for i in range(n-1) for j in range(m-1)]
def brilho(cor,f):
    m=M('em');e=m.n('Emission');e.inputs[0].default_value=(*cor,1);e.inputs[1].default_value=f;m.l(e.outputs[0],m.o.inputs[0]);return m
def faiscas(n,caixa,cor=(1,.35,.08),f=40,tam=.004,q=60,sobe=.4,seed=1):
    """partículas luminosas, instâncias com deriva animada"""
    rn=random.Random(seed);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1);bpy.ops.object.shade_smooth();b=bpy.context.object;aplica(b,brilho(cor,f));me=b.data;bpy.data.objects.remove(b)
    lo,hi=caixa
    for i in range(n):
        o=lig(bpy.data.objects.new('f',me));o.scale=[tam*rn.uniform(.4,1.4)]*3;p=[rn.uniform(lo[k],hi[k]) for k in range(3)];d=[rn.uniform(-.25,.25)*sobe,rn.uniform(-.25,.25)*sobe,sobe*rn.uniform(.4,1.2)]
        for fr in(0,q):o.location=[p[k]+d[k]*fr/24 for k in range(3)];o.keyframe_insert('location',frame=fr)
        curvas(o,'LINEAR');o.visible_shadow=False;o.visible_diffuse=False
def nevoa(pos,tam,cor,f,alvo,seed=0,esc=1.2,vel=.05,q=60):
    """cartão de névoa macia, voltado para a câmera"""
    bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;o.location=pos;o.scale=(tam[0],tam[1],1);o.rotation_euler=(V(alvo)-V(pos)).to_track_quat('Z','Y').to_euler()
    m=M('nev');c=m.coord('UV');mp=m.n('Mapping');m.l(c,mp.inputs[0]);mp.inputs['Scale'].default_value=(tam[0]/tam[1],1,1);mp.inputs['Location'].default_value=(seed*3.7,seed*1.9,0);mp.inputs['Location'].keyframe_insert('default_value',frame=0);mp.inputs['Location'].default_value=(seed*3.7+vel*q/24,seed*1.9,vel*q/36);mp.inputs['Location'].keyframe_insert('default_value',frame=q);curvas(m.t,'LINEAR')
    r=m.ruido(esc*2,5,.55,mp.outputs[0],.6);g=m.n('TexGradient',gradient_type='SPHERICAL');mq=m.n('Mapping');mq.inputs['Location'].default_value=(-1,-1,0);mq.inputs['Scale'].default_value=(2,2,1);m.l(c,mq.inputs[0]);m.l(mq.outputs[0],g.inputs[0])
    a=m.conta('MULTIPLY',m.rampa(r,(.35,(0,0,0)),(.75,(1,1,1))),m.conta('POWER',g.outputs[0],1.3));a=m.conta('MULTIPLY',a,f)
    e=m.n('Emission');e.inputs[0].default_value=(*cor,1);t=m.n('BsdfTransparent');x=m.n('MixShader');m.l(m.conta('MINIMUM',a,1.),x.inputs[0]);m.l(t.outputs[0],x.inputs[1]);m.l(e.outputs[0],x.inputs[2]);m.l(x.outputs[0],m.o.inputs[0]);aplica(o,m)
    o.visible_shadow=o.visible_diffuse=o.visible_glossy=False;return o
def pelo(o,n,comp,mat,mask=None,raio=.0012,seg=5,grav=.5,jit=.35,seed=3,filhos=6):
    """pelo em curvas: segue a superfície e a gravidade"""
    rg=np.random.default_rng(seed);me=o.data;me.calc_loop_triangles();T=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('vertices',T);T=T.reshape(-1,3);co=pts(o);w=mask if mask is not None else np.ones(len(co))
    a,b,c=co[T[:,0]],co[T[:,1]],co[T[:,2]];nr=np.cross(b-a,c-a);ar=np.linalg.norm(nr,axis=1)+1e-12;nr/=ar[:,None];p=ar*w[T].mean(1);k=rg.choice(len(T),n,p=p/p.sum());u=rg.random((n,2));f=u.sum(1)>1;u[f]=1-u[f]
    P=a[k]+(b-a)[k]*u[:,:1]+(c-a)[k]*u[:,1:];N=nr[k];L=comp*(.5+.7*rg.random(n))*np.clip(w[T].mean(1)[k],.15,1)
    g=np.array([0,0,-1.]);tg=g-N*(N@g)[:,None];tg/=np.linalg.norm(tg,axis=1)[:,None]+1e-6
    # tufos: direção com ruído espacial
    q=np.floor(P/(comp*.45));h=np.sin(q@np.array([[12.9,78.2,37.7],[93.9,17.1,51.3],[27.6,61.2,8.1]]).T)*43758.5;tu=(h-np.floor(h))-.5
    d=N*.75+tg*.65+tu*jit*1.5+rg.normal(0,jit*.35,(n,3));d/=np.linalg.norm(d,axis=1)[:,None]
    X=np.empty((n,seg,3));X[:,0]=P-N*comp*.02
    for i in range(1,seg):
        d=d+g*grav/seg;d/=np.linalg.norm(d,axis=1)[:,None];X[:,i]=X[:,i-1]+d*(L/(seg-1))[:,None]
    return fios(X,raio,mat)
def fios(X,raio,mat,ponta=.15):
    n,seg=X.shape[:2];h=bpy.data.hair_curves.new('pelo');h.add_curves([seg]*n);h.points.foreach_set('position',X.astype(np.float32).ravel())
    r=h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT');r.data.foreach_set('value',np.tile(raio*np.linspace(1,ponta,seg),n).astype(np.float32))
    o=lig(bpy.data.objects.new('pelo',h));h.materials.append(mat.m);return o
def matpelo(cor,rug=.35,var=.3):
    m=M('pelo');b=m.n('BsdfHairPrincipled');b.parametrization='COLOR';b.inputs['Color'].default_value=(*cor,1);b.inputs['Roughness'].default_value=rug
    b.inputs['Radial Roughness'].default_value=.4;b.inputs['Random Roughness'].default_value=var;m.l(b.outputs[0],m.o.inputs[0]);return m
def rende(s,saida,quadros):
    import time
    for f in quadros:
        d=f'{saida}{f:04d}.png'
        if os.path.exists(d):continue
        s.frame_set(f);s.cycles.seed=f;s.render.filepath=d+'.tmp.png';t=time.time();bpy.ops.render.render(write_still=True);os.replace(d+'.tmp.png',d);print(f'Q {saida} {f} {time.time()-t:.1f}s',flush=True)
