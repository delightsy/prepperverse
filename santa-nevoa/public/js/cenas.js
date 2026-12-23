// As quatro cenas que antecedem o título. S: cena, C: andamento de 0 a 1, F: luz geral (fusões com o preto).
export const DURACAO = 4300;
export const LEGENDAS = ['Em 1893, esta cidade fez uma promessa.', 'O sino não tem corda. Mesmo assim, toca.', 'Alguém foi procurar a verdade na mata.', 'Restam doze badaladas.'];
export const FRAG_CENAS = `precision highp float;
uniform vec2 R;uniform float T;uniform float S;uniform float C;uniform float F;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}
float P;
float cx(vec2 p,vec2 c,vec2 b){vec2 d=abs(p-c)-b;return max(d.x,d.y);}
float dentro(float d){return smoothstep(P,-P,d);}
// casas que só existem no reflexo
vec3 agua(vec2 q){
  float hz=.12;q*=1.-.10*C;
  float f=fbm(q*vec2(2.,5.)+vec2(T*.05,0.));
  vec3 c=mix(vec3(.10,.17,.16),vec3(.02,.04,.045),smoothstep(hz,.55,q.y));
  float margem=hz+.018+.05*n(vec2(q.x*2.2,4.))+.012*n(vec2(q.x*26.,1.));
  c=mix(c,vec3(.022,.042,.04),dentro(q.y-margem));
  if(q.y<hz){
    float pr=hz-q.y;
    float on=(n(vec2(q.x*5.,pr*60.-T*.9))-.5)*.030*(pr+.12)+(n(vec2(q.x*2.,pr*22.+T*.5))-.5)*.03*pr;
    vec2 r=vec2(q.x+on,pr);
    c=mix(vec3(.075,.13,.125),vec3(.012,.024,.028),smoothstep(0.,.5,pr));
    float luz=0.,mas=0.;
    for(int i=0;i<9;i++){
      float k=float(i),x=(k-4.)*.17+.05*sin(k*7.1),w=.05+.022*fract(k*.37),a=.10+.09*fract(k*.71+.2);
      vec2 p=r-vec2(x,0.);
      mas=max(mas,max(dentro(cx(p,vec2(0.,a*.5),vec2(w,a*.5))),dentro(max(abs(p.x)*.9+(p.y-a)-w*1.05,a-p.y))));
      float apaga=1.-smoothstep(.25+k*.075,.29+k*.075,C)*step(.5,abs(k-5.));
      vec2 j=vec2(abs(p.x)-w*.48,p.y-a*.62);
      luz+=(smoothstep(.013,.004,max(abs(j.x),abs(j.y)*.7))+.10*exp(-length(j)*26.))*apaga;
    }
    c=mix(c,vec3(.012,.020,.022),mas*.85);
    c+=vec3(.95,.66,.38)*luz*.85;
    c+=vec3(.10,.15,.14)*smoothstep(.60,.80,n(vec2(q.x*7.,pr*80.-T*1.2)))*.35;
  }
  return mix(c,vec3(.20,.27,.25),smoothstep(.45,.9,f)*exp(-abs(q.y-hz)*7.)*.8);
}
// o sino contra a janela da torre
vec3 sino(vec2 q){
  q*=1.06-.12*C;
  float g=sin(T*1.35)*.24;vec2 o=vec2(0.,.40);
  vec3 c=vec3(.035,.045,.043)*(.6+.8*fbm(q*vec2(9.,16.)));
  vec2 v=q-vec2(0.,-.02);
  float arco=min(cx(v,vec2(0.,-.14),vec2(.31,.30)),length(v-vec2(0.,.16))-.31);
  float ceu=.5+.6*fbm(q*2.3+vec2(T*.05,0.));
  vec3 fora=mix(vec3(.62,.70,.62),vec3(.20,.30,.29),smoothstep(-.4,.5,q.y))*ceu;
  c=mix(c,fora,smoothstep(.006,-.006,arco));
  c+=vec3(.42,.50,.44)*exp(-max(arco,0.)*7.)*.30*(.5+.7*fbm(q*4.-T*.04));
  vec2 p=q-o;p=vec2(p.x*cos(g)-p.y*sin(g),p.x*sin(g)+p.y*cos(g));
  float y=-p.y;
  float perfil=.075+.055*smoothstep(.10,.18,y)+.035*smoothstep(.18,.42,y)+.085*smoothstep(.40,.56,y);
  float corpo=max(abs(p.x)-perfil,max(.10-y,y-.56));
  corpo=min(corpo,length(p-vec2(0.,-.115))-.072);
  corpo=min(corpo,cx(p,vec2(0.,-.03),vec2(.018,.07)));
  corpo=min(corpo,length((p-vec2(sin(T*1.35-.7)*.05,-.585)))-.036);
  float viga=cx(q,vec2(0.,.42),vec2(2.,.035));
  float lado=p.x/max(perfil,.01);
  vec3 bronze=vec3(.030,.036,.034)+vec3(.42,.46,.38)*pow(clamp(abs(lado),0.,1.),7.)*.8;
  bronze+=vec3(.14,.15,.12)*(smoothstep(.006,.0,abs(y-.44))+smoothstep(.006,.0,abs(y-.20)));
  c=mix(c,bronze,dentro(corpo));
  return mix(c,vec3(.012,.018,.017),dentro(viga));
}
// uma lanterna some e reaparece entre as araucárias
vec3 mata(vec2 q){
  float an=C*.30;
  vec3 c=mix(vec3(.30,.38,.35),vec3(.07,.12,.115),smoothstep(-.4,.5,q.y))*(.65+.6*fbm(q*2.+vec2(T*.04,0.)));
  vec2 l=vec2(-.42+.95*C,-.17+.010*sin(T*7.));
  for(int i=0;i<4;i++){
    float k=float(i),pr=.35+k*.35,e=5.2-k*1.15;
    if(i==2){float d=length(q-l);c+=vec3(1.,.50,.26)*(smoothstep(.013,.005,d)*1.3+exp(-d*11.)*.55+exp(-d*3.5)*.10);}
    vec2 p=vec2(q.x+an*pr+k*3.7,q.y);
    float id=floor(p.x*e),fx=(fract(p.x*e)-.5+(h(vec2(id,k))-.5)*.5)/e;
    float gr=(.007+.012*k*.55)*(.7+.6*h(vec2(id,k+9.)));
    float d=abs(fx+(n(vec2(p.y*3.,id))-.5)*.012)-gr*(1.-.3*p.y);
    float topo=.20+.07*k+.10*h(vec2(id,k+3.));
    float u=p.y-topo,lar=(.085+.02*k);
    float copa=max(abs(u-.55*fx*fx/lar)-.013*(1.-abs(fx)/lar)-.004,abs(fx)-lar);
    float u2=u+.052;copa=min(copa,max(abs(u2-.55*fx*fx/lar)-.011*(1.-abs(fx)/(lar*.72)),abs(fx)-lar*.72));
    d=min(max(d,p.y-topo),copa);
    float chao=q.y+.33+.05*k-.05*n(vec2(p.x*2.4,k));
    d=min(d,chao);
    vec3 cor=mix(vec3(.17,.235,.22),vec3(.010,.018,.017),k/3.);
    c=mix(c,cor,dentro(d));
    c=mix(c,vec3(.27,.35,.32),smoothstep(.35,.85,fbm(vec2(q.x*2.+T*.06*(k+1.),q.y*5.+k*4.)))*smoothstep(.15,-.45,q.y)*.42);
  }
  return c;
}
// doze velas, uma por badalada
vec3 velas(vec2 q){
  q=(q-vec2(0.,-.02))*(1.10-.16*C);
  vec3 c=vec3(.018,.022,.021)*(.7+.6*fbm(q*3.));
  float larg=min(R.x/R.y*.90,1.25),passo=larg/12.,mesa=q.y+.20,r=min(passo*.27,.024);
  vec3 madeira=vec3(.085,.046,.030)*(.6+.8*n(vec2(q.x*5.,q.y*90.)));
  float claro=0.,vivo=0.;
  for(int i=0;i<12;i++){
    float k=float(i),x=(k-5.5)*passo,a=.10+.075*h(vec2(k,2.));
    float ordem=mod(k*5.+3.,12.),fim=i==7?2.:.10+ordem*.066;
    float on=1.-smoothstep(fim,fim+.03,C);
    vec2 p=q-vec2(x,-.20);
    float corpo=max(abs(p.x)-r-.002*n(vec2(p.y*60.,k)),max(-p.y,p.y-a));
    vec3 cera=mix(vec3(.10,.095,.085),vec3(.78,.60,.40),on*smoothstep(a-.10,a,p.y))*(.55+.45*sqrt(max(0.,1.-pow(p.x/r,2.))));
    c=mix(c,cera,dentro(corpo));
    vec2 f=p-vec2(sin(T*5.+k*2.)*.0025,a+.030);f.x*=1.+smoothstep(-.02,.045,f.y)*2.2;
    float ch=length(f*vec2(2.1,.78))-.020;
    c+=on*(vec3(1.,.72,.38)*smoothstep(.006,-.006,ch)+vec3(1.,.48,.20)*exp(-length(p-vec2(0.,a+.03))*19.)*.34*(.9+.1*sin(T*9.+k)));
    claro+=on*exp(-abs(q.x-x)*5.);
    float fu=smoothstep(fim,fim+.05,C)*(1.-smoothstep(fim+.10,fim+.30,C));
    float sx=p.x+(n(vec2(p.y*14.-T*1.5,k))-.5)*.05*smoothstep(a,a+.25,p.y);
    c+=vec3(.30,.32,.30)*fu*exp(-abs(sx)*130.)*smoothstep(a,a+.02,p.y)*smoothstep(a+.32,a+.05,p.y)*.6;
  }
  if(mesa<0.)c=madeira*(.10+claro*.55)*exp(mesa*2.4);
  return c;
}
void main(){
  vec2 q=(gl_FragCoord.xy-.5*R)/R.y;P=1.3/R.y;
  vec3 c=S<.5?agua(q):S<1.5?sino(q):S<2.5?mata(q):velas(q);
  c*=1.-.55*pow(length(q/vec2(max(R.x/R.y,.8),1.05)),2.);
  c+=(h(gl_FragCoord.xy+fract(T)*91.)-.5)*.024;
  gl_FragColor=vec4(max(c,0.)*F,1.);
}`;
