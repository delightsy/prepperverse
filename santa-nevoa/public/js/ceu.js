// Céu da abertura: lua, serra, torre e névoa num único shader. As letras surgem quando a luz passa por trás delas.
import { FRAG_CENAS } from './cenas.js';
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 R;uniform float T;uniform float K;uniform float V;uniform sampler2D L;uniform float A;uniform float F;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}
float serra(float x,float s,float o){return n(vec2(x*s+o,o))*.6+n(vec2(x*s*2.7+o,o*2.))*.28+n(vec2(x*s*9.+o,3.))*.05;}
float caixa(vec2 p,vec2 c,vec2 b){vec2 d=abs(p-c)-b;return max(d.x,d.y);}
float letra(vec2 q){vec2 u=vec2(q.x/A+.5,q.y/A*2.+.5);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;return texture2D(L,u).r;}
void main(){
  vec2 q=(gl_FragCoord.xy-.5*R)/R.y;float asp=R.x/R.y;
  float px=1.5/R.y;
  vec2 luz=vec2(mix(-.62,.62,smoothstep(0.,1.,K))*A,.03+.05*sin(K*3.14));
  float pronto=smoothstep(.86,1.,K);
  vec2 lua=vec2(min(.36*asp,.62),.29);
  vec3 c=mix(vec3(.050,.105,.092),vec3(.012,.026,.026),smoothstep(-.35,.5,q.y));
  float dl=length(q-lua);
  float disco=smoothstep(.062+px,.062-px,dl);
  float manchas=.72+.28*fbm(q*22.+3.);
  c+=vec3(.36,.48,.42)*exp(-dl*5.5)*.34;
  c=mix(c,vec3(.90,.93,.84)*manchas,disco*(.55+.3*pronto));
  float f1=fbm(q*2.1+vec2(T*.018,-T*.006)+fbm(q*3.+T*.02));
  c+=vec3(.13,.21,.185)*pow(f1,2.2)*.75;
  float s1=-.20+serra(q.x,1.6,3.)*.26;
  c=mix(c,vec3(.045,.088,.080)+vec3(.05,.08,.07)*f1,smoothstep(px,-px,q.y-s1));
  float s2=-.36+serra(q.x,2.3,11.)*.24;
  float tx=-min(.33*asp,.52);vec2 t=q-vec2(tx,-.36+serra(tx,2.3,11.)*.24-.01);
  float torre=min(caixa(t,vec2(0.,.07),vec2(.026,.08)),max(abs(t.x)*2.6+t.y-.235,.145-t.y));
  torre=min(torre,min(caixa(t,vec2(0.,.255),vec2(.0016,.025)),caixa(t,vec2(0.,.262),vec2(.009,.0016))));
  torre=min(torre,min(caixa(t,vec2(.062,.03),vec2(.05,.035)),max(abs(t.x-.062)*.6+t.y-.099,.062-t.y)));
  float massa=min(q.y-s2,torre);
  c=mix(c,vec3(.014,.030,.028),smoothstep(px,-px,massa));
  float jan=max(length((t-vec2(0.,.112))*vec2(1.,.62))-.0085,.0);
  c+=vec3(.95,.36,.22)*(smoothstep(px*1.5,0.,jan)*.9+exp(-jan*70.)*.16)*(.75+.25*sin(T*1.7)*sin(T*.9));
  // raios: a luz atravessa o vão das letras
  if(V>.001){
    vec2 d=(luz-q)/28.;vec2 s=q+d*h(gl_FragCoord.xy*.01+fract(T))*.9;float r=0.,w=1.;
    for(int i=0;i<28;i++){r+=letra(s)*w*exp(-4.2*length((s-luz)/vec2(1.3,1.)));s+=d;w*=.955;}
    r/=9.;
    float forca=smoothstep(0.,.08,K)*(1.-.78*pronto);
    float poeira=.55+.75*fbm(q*5.+vec2(-T*.05,T*.03));
    c+=(vec3(.80,.90,.80)*r*1.9*poeira)*forca*V;
    c+=vec3(.55,.70,.62)*exp(-length((q-luz)*vec2(.7,1.5))*7.)*.24*forca*V;
    float m=letra(q);
    float passou=smoothstep(.10*A,-.10*A,q.x-luz.x+(fbm(q*9.+2.)-.5)*.16*A);
    float perto=exp(-abs(q.x-luz.x)*6./A);
    float veu=smoothstep(.15,.62,fbm(q*4.+vec2(T*.03,0.)));
    vec3 tinta=mix(vec3(.50,.62,.55),vec3(.93,.94,.86),.45+.55*smoothstep(-.10*A,.13*A,q.y));
    float brilho=passou*(.70+.24*pronto+.14*veu)+perto*(1.-pronto)*.8;
    c=mix(c,tinta*min(brilho,1.25),m*clamp(passou+perto*.6*(1.-pronto),0.,1.)*V);
    float borda=clamp(letra(q-vec2(.0022,.0028))-m,0.,1.);
    c+=vec3(.85,.30,.20)*borda*passou*.42*V;
  }
  float base=fbm(vec2(q.x*1.5-T*.035,q.y*4.5+T*.012)+fbm(q*2.-T*.02)*.8);
  c=mix(c,vec3(.34,.45,.405),clamp(smoothstep(.36,.82,base)*smoothstep(.02,-.52,q.y)*.82,0.,1.));
  c*=1.-.42*pow(length(q/vec2(max(asp,.8),1.05)),2.4);
  c+=(h(gl_FragCoord.xy+fract(T)*91.)-.5)*.022;
  gl_FragColor=vec4(pow(max(c,0.),vec3(.92))*F,1.);
}`;

export async function criarCeu(tela, { parado = false } = {}) {
  const gl = tela.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const compilar = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const montar = (frag, nomes) => {
    const prog = gl.createProgram();
    gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(prog, 0, 'p');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return null; }
    return { prog, u: Object.fromEntries(nomes.map((k) => [k, gl.getUniformLocation(prog, k)])) };
  };
  const titulo = montar(FRAG, ['R', 'T', 'K', 'V', 'A', 'L', 'F']), cenas = montar(FRAG_CENAS, ['R', 'T', 'S', 'C', 'F']);
  if (!titulo) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  await document.fonts.load('200px Gloock', 'Santa Névoa').catch(() => {});
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  function pintarTitulo() {
    const c = Object.assign(document.createElement('canvas'), { width: 2048, height: 1024 });
    const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 1024);
    x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    const ajustar = (t, larg) => { x.font = '100px Gloock, serif'; x.font = `${100 * larg / x.measureText(t).width}px Gloock, serif`; };
    // "Santa" pequeno, pousado no ombro do "N"; o acento de "Névoa" fica livre
    ajustar('Névoa', 1640); x.fillText('Névoa', 204, 760);
    ajustar('Santa', 560); x.fillText('Santa', 1180, 318);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  pintarTitulo();

  let escala = Math.min(devicePixelRatio || 1, 1.5), larguraTitulo = 1;
  const medir = () => {
    tela.width = Math.max(1, Math.round(innerWidth * escala)); tela.height = Math.max(1, Math.round(innerHeight * escala));
    gl.viewport(0, 0, tela.width, tela.height);
    larguraTitulo = Math.min((innerWidth / innerHeight) * 1.08, 1.18);
  };
  medir();
  const estado = { k: parado ? 1 : 0, titulo: 1, cena: -1, c: 0, f: 1, temCenas: !!cenas, rodando: false };
  let ultimo = 0, lentos = 0, relogio = 0;
  function pintar() {
    if (estado.cena >= 0 && cenas) {
      const { prog, u } = cenas; gl.useProgram(prog);
      gl.uniform2f(u.R, tela.width, tela.height); gl.uniform1f(u.T, relogio % 3600);
      gl.uniform1f(u.S, estado.cena); gl.uniform1f(u.C, estado.c); gl.uniform1f(u.F, estado.f);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }
    const { prog, u } = titulo; gl.useProgram(prog); gl.uniform1f(u.F, estado.f);
    gl.uniform2f(u.R, tela.width, tela.height);
    gl.uniform1f(u.T, relogio % 3600); gl.uniform1f(u.K, estado.k); gl.uniform1f(u.V, estado.titulo); gl.uniform1f(u.A, larguraTitulo); gl.uniform1i(u.L, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function quadro(agora) {
    if (!estado.rodando) return;
    const dt = ultimo ? agora - ultimo : 16; ultimo = agora;
    relogio += Math.min(dt, 100) / 1000;
    if (dt > 34 && dt < 400) { if (++lentos > 12 && escala > 0.65) { escala = Math.max(0.65, escala * 0.8); lentos = 0; medir(); } } else lentos = Math.max(0, lentos - 1);
    pintar();
    requestAnimationFrame(quadro);
  }
  addEventListener('resize', () => { medir(); pintar(); });
  return {
    estado, pintar,
    ligar() { if (parado) return pintar(); if (!estado.rodando) { estado.rodando = true; ultimo = 0; requestAnimationFrame(quadro); } },
    desligar() { estado.rodando = false; },
  };
}
