/* Destaque vivo: uma pintura parada que ganha vida em WebGL.
   Árvores balançam com a brisa, nuvens andam, a grama ondula, a água cintila,
   vaga-lumes piscam e as pessoas caminham devagar pela trilha.
   Só roda no slide ativo do destaque e só enquanto ele está na tela. */
(() => {
  'use strict';

  const SCENES = {
    camp: {
      size: [1673, 940],
      plate: 'assets/live/camp_plate.webp',
      mask: 'assets/live/camp_mask.png',     // R = céu (folga até as árvores), G = copas, B = grama
      water: 'assets/live/camp_water.png',
      atlas: 'assets/live/camp_atlas.png',
      atlasSize: [100, 97],
      // pés de cada pessoa no ponto onde aparecem na foto; o caminho vai da ponte até sair embaixo
      path: [[1548, 671], [1500, 689], [1466, 703], [1390, 727], [1300, 757], [1220, 781], [1143, 801], [1070, 815], [1000, 829], [920, 843], [850, 857], [750, 876], [650, 895], [550, 915], [450, 936], [360, 958], [280, 985]],
      people: [
        // A vem na nossa direção (de frente); B se afasta rumo à ponte (de costas)
        { ax: 0, aw: 62, ah: 97, ox: 1114, oy: 721, foot: [1143, 801], dir: 1, speed: 7.5 },
        { ax: 62, aw: 38, ah: 72, ox: 1447, oy: 643, foot: [1466, 703], dir: -1, speed: 6.5 },
      ],
      // altura de uma pessoa (px da imagem) conforme a profundidade (y dos pés)
      height: (y) => 65 + (y - 801) * 0.17,
    },
  };

  const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `
precision highp float;
uniform sampler2D uPlate, uMask, uWater, uAtlas;
uniform vec2 uRes, uImg, uFocus, uAtlasSize;
uniform float uTime, uScale;
uniform vec4 uSpr[2], uSprA[2];
uniform float uSprAlpha[2];

float h1(float n){ return fract(sin(n) * 43758.5453); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 tex(vec2 px){ return texture2D(uPlate, clamp(px / uImg, vec2(.0005), vec2(.9995))).rgb; }

void main(){
  // ajuste "cover" com ponto de foco, em pixels da imagem (y para baixo)
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 vis = uRes / uScale;
  vec2 p = (uImg - vis) * uFocus + frag / uScale;
  vec2 uv = p / uImg;
  vec3 m = texture2D(uMask, uv).rgb;
  float wat = texture2D(uWater, uv).r;
  float t = uTime;

  vec2 d = vec2(0.);
  // brisa: rajadas que atravessam a cena da esquerda para a direita
  float gust = noise(vec2(p.x * .0016 - t * .07, t * .02));
  float gust2 = .55 + .45 * gust;
  // copas: cada árvore com sua fase; o topo mexe mais que a base
  float ph = noise(vec2(p.x * .006, 1.7)) * 6.2832;
  float sway = sin(t * .62 + ph) * .65 + sin(t * 1.21 + ph * 1.7) * .25 + sin(t * 2.3 + ph * 3.1) * .1;
  d.x += m.g * 3.2 * sway * gust2;
  d.y += m.g * .7 * sin(t * .93 + ph);
  // folhas farfalhando
  d += m.g * .55 * gust2 * (vec2(noise(p * .06 + t * .9), noise(p * .06 - t * .8 + 7.3)) - .5);
  // grama ondulando com a rajada
  d.x += m.b * (.75 * sin(t * 1.5 + p.x * .02 + p.y * .07) + .55 * (gust - .5)) * gust2;
  // água cintilando
  d += wat * vec2(sin(p.y * .8 + t * 2.1) * .5 + sin(p.x * .05 - t * 1.3) * .3, sin(p.x * .13 + t * 1.6) * .25);

  // nuvens: fluxo lento para a direita, sem invadir as árvores (R = folga até elas)
  float sp = t * .035;
  float ph0 = fract(sp), ph1 = fract(sp + .5);
  float room = m.r * 60.;
  vec2 warp = (vec2(noise(p * .004 + t * .03), noise(p * .004 - t * .025 + 3.1)) - .5) * 10. * m.r;
  vec3 c0 = tex(p + d - vec2(ph0 * room, 0.) + warp * ph0);
  vec3 c1 = tex(p + d - vec2(ph1 * room, 0.) + warp * ph1);
  vec3 col = mix(c0, c1, abs(ph0 - .5) * 2.);

  // sombra de nuvem passando devagar sobre o campo
  float ground = smoothstep(500., 560., p.y);
  float shade = noise(vec2(p.x * .0012 - t * .018, p.y * .002));
  col *= 1. + ground * (shade - .5) * .14;
  col *= 1. + (1. - ground) * m.r * (noise(p * .003 + vec2(t * .02, 0.)) - .5) * .06;

  // pessoas (atlas pré-multiplicado), de trás para a frente
  for (int i = 0; i < 2; i++) {
    vec4 r = uSpr[i];
    vec2 l = (p - r.xy) / r.zw;
    if (l.x >= 0. && l.y >= 0. && l.x <= 1. && l.y <= 1.) {
      vec4 a = texture2D(uAtlas, (uSprA[i].xy + l * uSprA[i].zw) / uAtlasSize) * uSprAlpha[i];
      col = col * (1. - a.a) + a.rgb;
    }
  }

  // vaga-lumes
  vec3 glow = vec3(0.);
  for (int i = 0; i < 28; i++) {
    float fi = float(i);
    float a = h1(fi * 3.1), b = h1(fi * 7.7), c = h1(fi * 1.3 + 4.);
    vec2 c0p = vec2(a * uImg.x, mix(400., 900., b));
    c0p += vec2(sin(t * (.09 + .07 * c) + fi) * 46., cos(t * (.07 + .05 * a) + fi * 1.7) * 26. + sin(t * .5 + fi) * 6.);
    float blink = smoothstep(.35, 1., sin(t * (.55 + .5 * c) + fi * 2.4));
    float sz = mix(1.6, 3.2, b);
    float dd = length(p - c0p);
    glow += vec3(1., .88, .42) * blink * (exp(-dd * dd / (sz * sz)) * .9 + exp(-dd * dd / (sz * sz * 22.)) * .22);
  }
  col += glow;

  gl_FragColor = vec4(col, 1.);
}`;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });

  function makeRunner(canvas, sc, focus) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    const texFrom = (img, unit, name, premul) => {
      const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!premul);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(U(name), unit);
    };
    const ready = Promise.all([sc.plate, sc.mask, sc.water, sc.atlas].map(loadImg)).then(([pl, mk, wt, at]) => {
      texFrom(pl, 0, 'uPlate'); texFrom(mk, 1, 'uMask'); texFrom(wt, 2, 'uWater'); texFrom(at, 3, 'uAtlas', true);
      gl.uniform2f(U('uImg'), sc.size[0], sc.size[1]);
      gl.uniform2f(U('uFocus'), focus[0], focus[1]);
      gl.uniform2f(U('uAtlasSize'), sc.atlasSize[0], sc.atlasSize[1]);
    });

    // caminho: comprimento acumulado para andar a velocidade constante
    const P = sc.path, L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const total = L[L.length - 1];
    const at = (s) => {
      s = Math.max(0, Math.min(total, s));
      let i = 1; while (i < L.length - 1 && L[i] < s) i++;
      const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1);
      return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k];
    };
    const arcOf = (pt) => { let best = 0, bd = 1e9; for (let s = 0; s <= total; s += 1) { const q = at(s), dd = Math.hypot(q[0] - pt[0], q[1] - pt[1]); if (dd < bd) { bd = dd; best = s; } } return best; };
    const span = total + 60, fade = 45;
    const people = sc.people.map((pp) => ({ ...pp, s0: arcOf(pp.foot), h0: sc.height(pp.foot[1]) }));
    const spr = new Float32Array(8), sprA = new Float32Array(8), sprAlpha = new Float32Array(2);

    const sizeCanvas = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      const k = Math.min(1, 2200000 / (w * h));
      const W = Math.round(w * Math.sqrt(k)), H = Math.round(h * Math.sqrt(k));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
      gl.uniform2f(U('uRes'), W, H);
      gl.uniform1f(U('uScale'), Math.max(W / sc.size[0], H / sc.size[1]));
    };

    const draw = (t) => {
      sizeCanvas();
      gl.uniform1f(U('uTime'), t);
      const order = people.map((pp) => {
        // anda pelo caminho; ao chegar ao fim, recomeça do outro lado com um fade
        const travelled = (t * pp.speed) % span;
        let s = pp.dir > 0 ? pp.s0 + travelled : pp.s0 - travelled;
        if (pp.dir > 0 && s > total + 30) s -= span; if (pp.dir < 0 && s < -30) s += span;
        const f = at(s), sc2 = sc.height(f[1]) / pp.h0;
        const alpha = Math.max(0, Math.min(1, s / fade));   // some/aparece na ponta da ponte; na outra ponta sai do quadro
        const bob = Math.abs(Math.sin(s / (8.5 * sc2) * Math.PI)) * 1.1 * sc2;
        const fx = pp.foot[0] - pp.ox, fy = pp.foot[1] - pp.oy;
        return { y: f[1], r: [f[0] - fx * sc2, f[1] - fy * sc2 - bob, pp.aw * sc2, pp.ah * sc2], a: [pp.ax, 0, pp.aw, pp.ah], alpha };
      }).sort((a, b) => a.y - b.y);
      order.forEach((o, i) => { spr.set(o.r, i * 4); sprA.set(o.a, i * 4); sprAlpha[i] = o.alpha; });
      gl.uniform4fv(U('uSpr'), spr); gl.uniform4fv(U('uSprA'), sprA); gl.uniform1fv(U('uSprAlpha'), sprAlpha);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    return { ready, draw, gl };
  }

  // ---- controle: um único laço, só para o canvas do slide ativo e visível ----
  const runners = new WeakMap();
  let active = null, raf = 0, t0 = 0, visible = true;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { es.forEach((e) => { if (e.target === active) { visible = e.isIntersecting; kick(); } }); }) : null;

  const loop = (now) => {
    raf = 0;
    if (!active || !visible || document.hidden) return;
    const r = runners.get(active);
    if (r && r.ok) { if (!t0) t0 = now; r.draw((now - t0) / 1000); if (!active.classList.contains('is-on')) active.classList.add('is-on'); }
    raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && active && visible && !document.hidden) raf = requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', kick);

  function start(canvas) {
    if (reduce.matches) return;
    let r = runners.get(canvas);
    if (!r) {
      const sc = SCENES[canvas.dataset.scene];
      if (!sc) return;
      const focus = (canvas.dataset.focus || '0.5,0.5').split(',').map(Number);
      try { r = makeRunner(canvas, sc, focus); } catch (e) { console.warn('hero-live', e); r = null; }
      if (!r) return;
      runners.set(canvas, r);
      r.ready.then(() => { r.ok = true; kick(); }).catch(() => {});
    }
    if (active && active !== canvas && io) io.unobserve(active);
    active = canvas; visible = true;
    if (io) io.observe(canvas);
    kick();
  }

  // chamado pelo catálogo a cada troca de slide do destaque
  function sync(root) {
    const on = root && root.querySelector('.hero__slide.is-active .art__live');
    if (active && active !== on) { active.classList.remove('is-on'); if (io) io.unobserve(active); active = null; }
    if (on) start(on);
  }

  window.PV = window.PV || {};
  window.PV.live = { sync };
})();
