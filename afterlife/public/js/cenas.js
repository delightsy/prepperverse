// As cenas da abertura, num shader só. S: cena, C: andamento de 0 a 1, F: luz geral, V: presença do logo.
export const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
export const FRAG = `precision highp float;
uniform vec2 R;uniform float T,S,C,F,V,A,Q;uniform sampler2D N,M;
float P;
// ruído lido de uma textura: evita as falhas de precisão que apareciam em celulares
float n(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 t=texture2D(N,(mod(i,256.)+.5)/256.);return mix(mix(t.r,t.g,f.x),mix(t.b,t.a,f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+17.3;a*=.5;}return v;}
float grao(){return fract(sin(dot(mod(gl_FragCoord.xy,251.)+fract(T)*37.,vec2(12.9898,78.233)))*4375.85)-.5;}
vec4 masc(vec2 q,vec2 c,float s){vec2 u=(q-c)/s+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture2D(M,u);}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float fumo(vec2 q,float v){return fbm(q*2.2+vec2(T*.05*v,-T*.03*v)+1.6*fbm(q*1.7-T*.03*v));}
vec3 lua(vec2 q,vec2 c,float r,vec3 cor){
  vec2 p=(q-c)/r;float d=length(p);
  float rel=.55+.55*fbm(p*2.2+4.)-.35*smoothstep(.52,.72,fbm(p*1.5+9.))+.12*n(p*13.);
  float borda=sqrt(max(0.,1.-d*d));
  return cor*(rel*(.35+.75*borda)*smoothstep(1.+P/r,1.-P/r,d)+.42*exp(-max(d-1.,0.)*2.4)*smoothstep(1.-2.*P/r,1.,d)+.10*exp(-d*.7));
}
float fagulhas(vec2 q,float dens){
  float s=0.;
  for(int i=0;i<3;i++){float k=float(i);vec2 p=q*(5.+k*3.)+vec2(sin(T*.4+k)*.5+k*7.,-T*(.55+k*.22));vec2 id=floor(p);float r=n(id*1.7+k*31.);vec2 o=p-id-.5-.32*vec2(sin(T+r*40.),cos(T*1.3+r*30.));s+=smoothstep(.10,.0,length(o*vec2(1.,.75)))*step(1.-dens,r)*(.5+.5*sin(T*6.+r*60.));}
  return s;
}
// 1. a gota
vec3 gota(vec2 q){
  q*=1.08-.14*C;float hz=.13,t0=.40;
  vec3 cL=vec3(1.,.20,.13);vec2 pl=vec2(0.,.31);
  vec3 c=vec3(.010,.008,.012)+vec3(.07,.022,.028)*fumo(q,1.)*smoothstep(-.1,.4,q.y+.25);
  c+=lua(q,pl,.105,cL*.95);
  c=mix(c,c*.35+vec3(.05,.012,.014),smoothstep(.45,.8,fbm(q*vec2(1.6,6.)+T*.03))*.8*smoothstep(.6,.2,q.y));
  float mata=hz+.012+.055*n(vec2(q.x*4.,2.))+.028*abs(fract(q.x*19.)-.5)*n(vec2(floor(q.x*19.),5.))*2.;
  c=mix(c,vec3(.006,.004,.007),smoothstep(P,-P,q.y-mata));
  if(q.y<hz){
    float y=hz-q.y,d=.30/max(y,.004);vec2 w=vec2(q.x*d*1.9,d)-vec2(0.,.30/.27);
    float r=length(w),tp=max(0.,C-t0)*4.3,fr=tp*.52;
    float env=exp(-abs(r-fr)*4.2)*exp(-tp*.35)*step(.001,tp);
    float onda=cos((r-fr)*34.)*env;
    float calm=(n(vec2(q.x*4.,y*70.-T*.8))-.5)*.02*(y+.1);
    vec2 rf=vec2(q.x+onda*.05*y*w.x/max(r,.1)+calm,hz+y+onda*.085*(y+.15)+calm*2.);
    vec3 a=vec3(.012,.007,.011)+vec3(.05,.014,.018)*fbm(rf*2.);
    a+=lua(vec2(rf.x,rf.y),pl,.105,cL*.62);
    a+=cL*.13*exp(-abs(rf.x)*8.)*(1.-y)*(.5+n(vec2(q.x*9.,y*90.-T)));
    float raio=fr*.62*(.75+.5*fbm(w*2.6+3.));
    float mancha=smoothstep(raio,raio*.55,r)*step(.001,tp);
    a=mix(a,vec3(.20,.006,.012)*(.55+.9*fbm(w*3.-T*.1))+vec3(.8,.16,.12)*pow(max(onda,0.),2.)*.7,mancha*.82);
    a+=vec3(1.,.42,.34)*pow(max(onda,0.),3.)*.38;
    c=mix(c,a,smoothstep(0.,P*2.,y));
  }
  float tq=clamp(C/t0,0.,1.);float gy=mix(.62,-.14,tq*tq);
  if(C<t0){vec2 g=q-vec2(0.,gy);float rr=.017;float dd=length(g*vec2(1.,g.y>0.?.42:1.))-rr*(g.y>0.?1.-g.y*9.:1.);
    vec3 cor=vec3(.36,.008,.016)+vec3(1.,.55,.5)*smoothstep(.008,.0,length(g-vec2(-.005,.005)))+vec3(.5,.03,.03)*smoothstep(.014,0.,length(g-vec2(.004,-.008)));
    c=mix(c,cor,smoothstep(P,-P,dd));}
  return c;
}
// 2. a bruxa e o círculo
vec3 bruxa(vec2 q){
  q*=1.14-.20*C;vec2 o=vec2(0.,.085);
  vec3 fogo=vec3(1.,.36,.12);
  float fu=fumo(q,1.6);
  vec3 c=vec3(.012,.007,.009)+vec3(.16,.036,.024)*fu*exp(-length(q-o)*2.4)*(.4+C);
  vec2 p=q-o;float r=length(p),an=atan(p.x,p.y)/6.28318;an=an<0.?an+1.:an;
  float feito=smoothstep(0.,.02,C*1.5-an),tremor=(n(vec2(an*60.,T*2.))-.5)*.004;
  float li=0.;
  li+=exp(-abs(r-.345+tremor)*330.)+exp(-abs(r-.300-tremor)*480.)*.7;
  float ga=fract(an*24.)-.5;float gi=floor(an*24.);
  vec2 gp=vec2(ga*.30/3.82*24./24.*3.82*.26,r-.322);float gh=n(vec2(gi*3.7,1.));
  float runa=min(abs(gp.x),min(abs(gp.x-gp.y*(gh-.5)*3.),abs(gp.y-(gh-.5)*.02)+step(.012,abs(gp.x))));
  li+=exp(-runa*620.)*step(abs(gp.y),.013)*.7;
  float rot=T*.06,est=1.;
  for(int i=0;i<7;i++){float a1=6.28318*float(i)*3./7.+rot,a2=6.28318*float(i+1)*3./7.+rot;est=min(est,seg(p,.298*vec2(sin(a1),cos(a1)),.298*vec2(sin(a2),cos(a2))));}
  li+=exp(-est*520.)*.55;
  float br=exp(-abs(r-.32)*13.)*.34;
  c+=fogo*(li*1.25+br*(.6+fu))*feito*(.85+.15*sin(T*11.)*sin(T*7.));
  // chão com velas
  float hz=-.335;
  if(q.y<hz){float y=hz-q.y;c=vec3(.030,.013,.011)*(.5+fbm(vec2(q.x/(y+.12)*1.4,1.6/(y+.12))*2.))+fogo*.16*exp(-y*7.)*exp(-abs(q.x)*2.2)*(.4+C);}
  for(int i=0;i<9;i++){float k=float(i)-4.,x=k*.125+.02*sin(k*5.),yb=hz-.012-.050*(1.-k*k/18.)+.05*step(20.,k);if(i==4)continue;vec2 v=q-vec2(x,yb);float a=.035+.03*n(vec2(k*3.+20.,3.));
    float ace=smoothstep(.03*float(i),.03*float(i)+.06,C);
    c=mix(c,vec3(.34,.17,.09)*(.25+ace*smoothstep(0.,a,v.y)),smoothstep(P,-P,max(abs(v.x)-.0095,max(-v.y,v.y-a))));
    vec2 fl=v-vec2(sin(T*8.+k*3.)*.0018,a+.016);fl.x*=1.+smoothstep(-.01,.03,fl.y)*2.;
    c+=ace*(vec3(1.,.74,.38)*smoothstep(.004,-.004,length(fl*vec2(2.1,.8))-.0115)+fogo*.30*exp(-length(v-vec2(0.,a+.015))*26.));}
  vec2 cb=vec2(0.,-.015);float s=.80;
  vec4 m=masc(q,cb,s);float e=.006;
  float gx=masc(q+vec2(e,0.),cb,s).g-masc(q-vec2(e,0.),cb,s).g,gy=masc(q+vec2(0.,e),cb,s).g-masc(q-vec2(0.,e),cb,s).g;
  float rim=clamp(length(vec2(gx,gy))*1.5,0.,1.);
  vec3 corpo=vec3(.010,.006,.008)+fogo*pow(rim,2.2)*(.25+.95*feito)*smoothstep(.62,.1,length(q-o))*.85;
  c=mix(c,corpo,m.r);
  c+=vec3(1.,.5,.2)*fagulhas(q,.30)*.9*smoothstep(.1,.5,C);
  return c;
}
float morcego(vec2 p,float b){p.x=abs(p.x);float y=p.y-(p.x*(.55*b)-p.x*p.x*.6*b);float asa=max(abs(y-.10+.35*p.x)-.17*(1.-p.x)*(.75+.25*abs(sin(p.x*9.))),p.x-1.);return min(asa,length(p*vec2(1.,.55))-.12);}
// 3. o vampiro
vec3 vampiro(vec2 q){
  float z=1.10-.12*C;q*=z;
  vec3 frio=vec3(.52,.60,.82);
  vec2 v=q-vec2(0.,.05);float larg=.255;
  float arco=v.y<.12?abs(v.x)-larg:max(length(v-vec2(-larg*.55,.12))-larg*1.55,length(v-vec2(larg*.55,.12))-larg*1.55);
  arco=max(arco,-v.y-.36);
  float fu=fumo(q,1.2);
  vec3 ceu=frio*(.16+.36*fu)+lua(q,vec2(.05,.27),.115,vec3(.95,.97,1.05))*.9;
  float caix=min(abs(abs(v.x)-.088)-.0045,min(abs(v.y-.12)-.005,abs(v.y+.10)-.004));
  caix=v.y>.12?abs(abs(v.x)-.088*(1.-pow(clamp((v.y-.12)/.36,0.,1.),1.6)))-.004:caix;
  ceu=mix(ceu,vec3(.012,.012,.02),smoothstep(P,-P,caix));
  vec3 par=vec3(.020,.020,.030)*(.4+1.1*fbm(q*vec2(7.,10.)));
  par+=frio*.10*exp(-max(arco,0.)*9.);
  vec3 c=mix(par,ceu,smoothstep(P,-P,arco));
  // feixes que descem da janela
  vec2 fd=q-vec2(.05,.36);float ang=fd.x/(abs(fd.y)+.18);
  float fx=smoothstep(.15,.65,fbm(vec2(ang*4.5,T*.05)))*smoothstep(1.,.1,abs(ang))*smoothstep(.36,-.05,q.y);
  c+=frio*fx*.17*(.5+fu);
  float hz=-.31;
  if(q.y<hz){float y=hz-q.y;float px=q.x/(1.+y*4.);
    float lz=smoothstep(.30,.18,abs(px))*(.45+.55*smoothstep(.004,.02,abs(abs(px)-.088)));
    c=vec3(.013,.013,.020)+frio*lz*.30*exp(-y*4.)*(.6+.6*fbm(q*vec2(5.,30.)));
    c*=1.-.85*smoothstep(.10,.05,abs(px))*step(0.,y);}
  float s=.70+.22*C;vec2 cb=vec2(0.,-.045+.02*C);
  vec4 m=masc(q,cb,s);float e=.0055;
  float gx=masc(q+vec2(e,0.),cb,s).g-masc(q-vec2(e,0.),cb,s).g,gy=masc(q+vec2(0.,e),cb,s).g-masc(q-vec2(0.,e),cb,s).g;
  float rim=pow(clamp(length(vec2(gx,gy-.0))*1.5,0.,1.),2.4);
  vec3 corpo=vec3(.007,.007,.012)+frio*rim*.75*smoothstep(-.4,.25,q.y);
  c=mix(c,corpo,m.r);
  float ol=smoothstep(.42,.55,C);
  for(int i=0;i<2;i++){vec2 o=q-cb-vec2((float(i)*2.-1.)*.0150,.2990)*s;c+=vec3(1.,.07,.04)*ol*(smoothstep(.0050,.0015,length(o*vec2(.7,1.5)))*1.6+exp(-length(o)*150.)*.50);}
  float b=max(0.,C-.50)*2.;
  for(int i=0;i<11;i++){float k=float(i),a=k*2.4+.4,v2=.35+.5*n(vec2(k*4.1,7.));vec2 bp=vec2(cos(a)*.62*v2*b*1.8,.08+(sin(a)*.30+.26)*b*v2*1.6);float tm=.014+.075*b*v2;
    float d=morcego((q-bp)/tm*mat2(.95,.3,-.3,.95),sin(T*17.+k*2.))*tm;c=mix(c,vec3(.006,.006,.010),smoothstep(P,-P,d)*step(.001,b));}
  return c;
}
// 4. o lobisomem
vec3 lobo(vec2 q){
  q*=1.12-.16*C;
  vec3 cL=mix(vec3(1.,.62,.42),vec3(1.,.17,.09),smoothstep(.1,.6,C));
  float fu=fumo(q+3.,1.4);
  vec3 c=vec3(.014,.008,.012)+vec3(.10,.026,.026)*fu;
  vec2 pl=vec2(.055,.10);
  c+=lua(q,pl,.315,cL*.92);
  c=mix(c,vec3(.035,.012,.016),smoothstep(.50,.78,fbm(q*vec2(1.5,7.)+vec2(T*.06,3.)))*.72);
  for(int i=0;i<3;i++){float k=float(i),e=9.-k*2.4,x=q.x+C*.05*k+k*2.3,id=floor(x*e),fx=abs(fract(x*e)-.5)/e;float al=-.30-.035*k+.13*n(vec2(id*2.3,k*5.));
    float d=fx-(al-q.y)*(.20+.05*sin((al-q.y)*150.))*step(q.y,al);d=max(d,q.y-al);d=min(d,q.y+.40+.03*k);
    c=mix(c,mix(vec3(.12,.034,.034),vec3(.010,.006,.009),k/2.),smoothstep(P*1.5,-P*1.5,d));
    c+=vec3(.14,.035,.030)*smoothstep(.4,.8,fbm(vec2(q.x*2.-T*.08*(k+1.),q.y*5.+k)))*smoothstep(.0,-.4,q.y)*.35;}
  vec2 cb=vec2(-.02,-.075);float s=.98;
  float tr=smoothstep(.30,.66,C),lim=fbm(q*7.+T*.2)*.7+.15+(q.y+.15)*.35;float qual=smoothstep(lim-.05,lim+.05,tr*1.25-.05);
  vec2 qd=q+(vec2(n(q*26.+T*3.),n(q*26.-T*3.))-.5)*.030*sin(tr*3.1416);
  vec4 m=masc(qd,cb,s);float f=mix(m.r,m.b,qual);float e=.006;
  vec4 mx=masc(qd+vec2(e,0.),cb,s)-masc(qd-vec2(e,0.),cb,s),my=masc(qd+vec2(0.,e),cb,s)-masc(qd-vec2(0.,e),cb,s);
  float bx=cb.x-.498*s;if(qd.x<bx+.004)f=smoothstep(P,-P,qd.y+.352-(qd.x-bx)*.10);
  float rim=pow(clamp(length(mix(vec2(mx.g,my.g),vec2(mx.a,my.a),qual))*1.5,0.,1.),2.4);
  c=mix(c,vec3(.008,.005,.007)+cL*rim*.70*smoothstep(-.42,.0,q.y),f);
  c+=cL*exp(-abs(tr*1.25-.05-lim)*22.)*max(m.r,m.b)*sin(tr*3.1416)*.9;
  c+=vec3(1.,.36,.2)*fagulhas(q+5.,.22)*.55;
  return c;
}
// 5. a duplicata
vec3 duplicata(vec2 q){
  q*=1.05-.10*C;float lado=step(0.,q.x);
  float larg=min(R.x/R.y*.5,.62);
  vec3 cor=mix(vec3(.40,.50,.74),vec3(1.,.20,.13),smoothstep(-.03,.03,q.x));
  float fu=fumo(vec2(abs(q.x),q.y),1.2);
  vec3 c=vec3(.010,.008,.013)+cor*(.16+.34*fu)*exp(-abs(q.x)*4.2)*.85+cor*.05*fu;
  c+=cor*.26*exp(-length(q-vec2(0.,.02))*4.5);
  float s=1.02;float af=mix(.085,.022,smoothstep(0.,.85,C));
  // o perfil olha para o centro; o outro lado é o mesmo rosto
  vec2 cb=vec2(-.145*s,-.005),u=vec2(af-abs(q.x),max(q.y,cb.y-.485*s));
  vec4 m=masc(u,cb-vec2(0.,0.),s);float e=.0060;
  float gx=masc(u+vec2(e,0.),cb,s).g-masc(u-vec2(e,0.),cb,s).g,gy=masc(u+vec2(0.,e),cb,s).g-masc(u-vec2(0.,e),cb,s).g;
  float rim=pow(clamp(length(vec2(gx,gy))*1.45,0.,1.),2.)*smoothstep(-.02,.012,-gx*1.)*exp(-abs(q.x)*2.2);
  float pele=smoothstep(.0,.45,1.-abs(q.x)*2.1)*.035;
  c=mix(c,vec3(.008,.006,.010)+cor*(rim*.95+pele*(.4+fu)),m.r);
  // só uma delas abre os olhos
  float ab=smoothstep(.50,.62,C)*lado;vec2 o=vec2(abs(q.x)-af-.112,q.y-.056);
  c+=vec3(1.,.18,.09)*ab*(smoothstep(.0085,.004,length(o*vec2(1.,1.7)))*1.5+exp(-length(o)*42.)*.6);
  // o espelho entre as duas
  float rac=0.;float g=smoothstep(.62,.95,C);
  for(int i=0;i<9;i++){float k=float(i),a=k*.698+.35+n(vec2(k*7.,2.))*.5;vec2 dr=vec2(cos(a),sin(a));vec2 w=q-vec2(0.,.01);float t=dot(w,dr),pd=abs(dot(w,vec2(-dr.y,dr.x))+(n(vec2(t*15.,k*4.))-.5)*.05*t);rac+=exp(-pd*650.)*step(0.,t)*step(t,g*(.12+.42*n(vec2(k*5.,9.))));}
  c+=vec3(.95,.88,.88)*rac*.30*step(.62,C);
  c+=vec3(.9,.85,.9)*exp(-abs(q.x)*700.)*.10*(1.-g);
  return c;
}
// 6. o logo: metal envelhecido sobre fumaça cor de vinho
vec3 fundo(vec2 q){
  float a=fbm(q*1.5+vec2(T*.018,-T*.012)),b=fbm(q*2.1+2.4*a+vec2(-T*.02,T*.015));
  vec3 c=mix(vec3(.010,.004,.008),vec3(.24,.012,.026),smoothstep(.28,.82,b));
  c+=vec3(.30,.024,.030)*pow(b,3.)*1.2;
  c*=.35+1.05*exp(-dot(q/vec2(max(R.x/R.y,.75),1.),q/vec2(max(R.x/R.y,.75),1.))*3.6);
  return c;
}
vec4 tl(vec2 u){return (u.x<0.||u.x>1.||u.y<0.||u.y>1.)?vec4(0.):texture2D(M,u);}
vec3 titulo(vec2 q){
  vec3 c=fundo(q)*(.45+.55*V);
  if(V<.001)return c;
  float esc=A*(1.+.045*(1.-smoothstep(0.,1.,C)));
  vec2 u=vec2(q.x/esc+.5,q.y/(esc*Q)+.5);vec2 e=vec2(.0016,.0016/Q);
  float som=tl(u+vec2(-.004,.007/Q)).g;c*=1.-.80*som*V;
  c+=vec3(.55,.030,.030)*pow(tl(u).g,1.)*.10*V;
  vec4 m=tl(u);
  if(m.r>.002){
    float gx=tl(u+vec2(e.x,0.)).g-tl(u-vec2(e.x,0.)).g,gy=tl(u+vec2(0.,e.y)).g-tl(u-vec2(0.,e.y)).g;
    vec3 nn=normalize(vec3(-gx*2.6,-gy*2.6,.62));
    float risco=fbm(u*vec2(90.,24.))*.6+fbm(u*vec2(14.,10.)+4.)*.6;
    nn=normalize(nn+vec3((risco-.6)*.16,(fbm(u*40.)-.5)*.14,0.));
    float ceu=nn.y*.5+.5;
    vec3 met=mix(vec3(.13,.030,.036),vec3(.40,.37,.38),smoothstep(.22,.50,ceu));
    met=mix(met,vec3(.95,.91,.86),smoothstep(.52,.80,ceu));
    met=mix(met,vec3(.30,.28,.31),smoothstep(.86,.99,ceu)*.6);
    float face=smoothstep(.86,.985,nn.z);
    met=mix(met,mix(vec3(.50,.47,.46),vec3(.88,.85,.80),smoothstep(.30,.68,u.y+.10*(risco-.5))),face*.62);
    met*=mix(.62,1.12,smoothstep(.30,.72,u.y));
    float brilho=pow(max(dot(nn,normalize(vec3(-.45,.72,.62))),0.),26.);
    met+=vec3(1.,.95,.88)*brilho*.95;
    met+=vec3(.75,.05,.04)*pow(max(dot(nn,normalize(vec3(.55,-.75,.35))),0.),5.)*.55;
    met*=.62+.50*risco;
    float surge=smoothstep(0.,.35,V*1.5-fbm(q*5.+2.)*.6);
    c=mix(c,met*mix(.10,1.,smoothstep(.15,1.,V)),m.r*surge);
  }
  return c;
}
void main(){
  vec2 q=(gl_FragCoord.xy-.5*R)/R.y;
  // em tela estreita, a câmera recua para caber a cena
  float rec=S<4.5?max(1.,.80/max(R.x/R.y,.3)*.62):1.;q*=rec;P=1.2*rec/R.y;
  vec3 c=S<.5?gota(q):S<1.5?bruxa(q):S<2.5?vampiro(q):S<3.5?lobo(q):S<4.5?duplicata(q):titulo(q);
  q/=rec;
  c*=1.-.60*pow(length(q/vec2(max(R.x/R.y,.62),1.05)),2.2);
  c=c*(1.+c*.12)/(1.+c*.42)*1.16;
  c=pow(max(c,0.),vec3(.90))*F+grao()*.020;
  gl_FragColor=vec4(c,1.);
}`;
