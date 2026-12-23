# renders de argila que viram gravuras em bico de pena
from cenas import *
import sys
def prep(c,d,sz,arq,w=900,h=1100):
    s=bpy.context.scene;s.render.use_motion_blur=False;s.render.film_transparent=True;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard';s.view_settings.look='None';mundo((1,1,1),.10)
    cam=camera([(1,c+V(d).normalized()*sz*5.3,c)],85,64);cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=36;s.frame_set(1);s.render.filepath=f'{R}/{arq}.png';bpy.ops.render.render(write_still=True)
arg=M
def argila():
    m=M('arg');m.pr(Base_Color=(.75,.75,.75,1),Roughness=.7);return m
def d(a,z=.03):a=math.radians(a);return(math.sin(a),-math.cos(a),z)
def L(c,a,r,e=1):luz('AREA',c+V(d(a-55,.7))*r,c,70*e*r*r/4,tam=r*.25);luz('AREA',c+V(d(a+140,.5))*r,c,60*e*r*r/4,tam=r*.2)
q=sys.argv[1]
novo('P',spp=14)
if q=='lobo':
    o=importa('e9eac2b7',2.25);aplica(o,argila());pelo(o,60000,.07,matpelo((.5,.5,.5),.5),np.clip((pts(o)[:,2]-.3)/.4,0,1),.0022,4,.5,.4);c=V((0,0,1.13));L(c,48,4,1.5);prep(c,d(48),1.08,'g_lobo')
if q=='bruxa':
    o=importa('d4714df6',1.3);aplica(o,argila());c=V((0,-.05,.66));L(c,40,3,1.3);prep(c,d(42),.66,'g_bruxa')
if q=='vamp':
    o=importa('28f9b79a',1.84);c=V((0,-.08,1.57));L(c,30,1.5,1.5);prep(c,d(24),.27,'g_vamp')
if q=='dupla':
    o=importa('7670d1c2',.27);h=cabelo(o,matpelo((.22,.2,.2),.35),30000);A=lig(bpy.data.objects.new('a',None));o.parent=A;h.parent=A;A.rotation_euler=(0,0,math.radians(62));A.location=(-.125,0,0)
    B=lig(bpy.data.objects.new('b',None))
    for x in(o,h):y=x.copy();lig(y);y.parent=B
    B.rotation_euler=(0,0,math.radians(-62));B.location=(.125,0,0);c=V((0,0,.10));luz('AREA',c+V((0,-1,.8)),c,14,tam=.3);luz('AREA',c+V((0,-.1,.7)),c,6,tam=.2);prep(c,(0,-1,.03),.17,'g_dupla')
