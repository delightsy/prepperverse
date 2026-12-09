/* Destaque vivo: uma imagem parada que ganha vida em WebGL.
   camp   (Camp Half Blood II): árvores balançam com a brisa, nuvens andam, a grama ondula,
          a água cintila, vaga-lumes piscam e duas pessoas caminham pela trilha.
   dragon (Tales of Five Kings): nuvens passam, três dragões circulam o castelo (somem por
          trás das torres), a luz das nuvens corre pela pedra e o mato dos penhascos balança.
   Só roda no slide ativo do destaque e só enquanto ele está na tela.
   (De propósito, roda mesmo com "reduzir movimento": a cena é a capa.) */
(() => {
  'use strict';

  const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

  const FS_CAMP = `
precision highp float;
uniform sampler2D uPlate, uMask, uWater, uAtlas, uSky;
uniform vec2 uRes, uImg, uFocus, uAtlasSize, uSkySize;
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
  d.x += m.g * 7.5 * sway * gust2;
  d.y += m.g * 1.5 * sin(t * .93 + ph);
  // folhas farfalhando
  d += m.g * 1.3 * gust2 * (vec2(noise(p * .06 + t * .9), noise(p * .06 - t * .8 + 7.3)) - .5);
  // grama ondulando com a rajada
  d.x += m.b * (1.6 * sin(t * 1.5 + p.x * .02 + p.y * .07) + 1.4 * (gust - .5)) * gust2;
  d.y += m.b * .5 * sin(t * 1.9 + p.x * .03);
  // água cintilando
  d += wat * vec2(sin(p.y * .8 + t * 2.1) * .5 + sin(p.x * .05 - t * 1.3) * .3, sin(p.x * .13 + t * 1.6) * .25);

  // nuvens: uma faixa de céu correndo para a direita (espelhada para não ter emenda) atrás das árvores
  vec3 ground = tex(p + d);
  float skyA = texture2D(uMask, (p + d) / uImg).r;
  float u = (p.x - t * 9.) / uSkySize.x;
  u = mod(u, 2.); u = u < 1. ? u : 2. - u;
  vec2 v2 = vec2(u, clamp(p.y / uSkySize.y, 0., 1.));
  vec3 clouds = texture2D(uSky, v2).rgb;
  // segunda camada mais lenta, deslocada, quebra a repetição
  float u2 = (p.x * .8 - t * 4.5 + 230.) / uSkySize.x; u2 = mod(u2, 2.); u2 = u2 < 1. ? u2 : 2. - u2;
  clouds = mix(clouds, texture2D(uSky, vec2(u2, v2.y)).rgb, .35);
  float k = 1. - smoothstep(170., 232., p.y);
  vec3 sky = mix(tex(p), clouds, k);
  vec3 col = mix(ground, sky, skyA);

  // sombra de nuvem passando devagar sobre o campo
  float gnd = smoothstep(480., 560., p.y);
  float shade = noise(vec2(p.x * .0012 - t * .03, p.y * .002));
  col *= 1. + gnd * (shade - .5) * .26;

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
    float sz = mix(2.4, 4.4, b);
    float dd = length(p - c0p);
    glow += vec3(1., .9, .45) * blink * (exp(-dd * dd / (sz * sz)) * 1.1 + exp(-dd * dd / (sz * sz * 22.)) * .3);
  }
  col += glow;

  gl_FragColor = vec4(col, 1.);
}`;

  const FS_DRAGON = `
precision highp float;
uniform sampler2D uPlate, uMask, uAtlas, uSky;
uniform vec2 uRes, uImg, uFocus, uAtlasSize, uSkySize;
uniform float uTime, uScale;
uniform vec4 uD[3], uDA[3], uDL[3];
uniform float uDO[3];

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 tex(vec2 px){ return texture2D(uPlate, clamp(px / uImg, vec2(.0005), vec2(.9995))).rgb; }
float mirror(float u){ u = mod(u, 2.); return u < 1. ? u : 2. - u; }

void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 vis = uRes / uScale;
  vec2 p = (uImg - vis) * uFocus + frag / uScale;
  vec3 m = texture2D(uMask, p / uImg).rgb;   // R = céu, G = mato
  float t = uTime;

  // mato dos penhascos balançando
  float gust = noise(vec2(p.x * .002 - t * .08, t * .03));
  vec2 d = m.g * vec2(1.3 * sin(t * 1.7 + p.x * .035 + p.y * .06) + 1.6 * (gust - .5), .4 * sin(t * 2.1 + p.x * .04));
  vec3 ground = tex(p + d);

  // nuvens: duas camadas da faixa de céu correndo para a direita, espelhadas para não ter emenda
  float v = clamp(p.y / uSkySize.y, 0., 1.);
  vec3 c1 = texture2D(uSky, vec2(mirror((p.x - t * 11.) / uSkySize.x), v)).rgb;
  vec3 c2 = texture2D(uSky, vec2(mirror((p.x * .85 - t * 5. + 300.) / uSkySize.x), v)).rgb;
  vec3 clouds = mix(c1, c2, .35);
  float k = 1. - smoothstep(320., 412., p.y);
  vec3 col = mix(ground, mix(tex(p), clouds, k), m.r);

  // luz do sol passando entre as nuvens sobre a pedra e o penhasco
  float sh = noise(vec2(p.x * .0011 - t * .028, p.y * .0016 + t * .004));
  col *= 1. + (1. - m.r) * (sh - .5) * .34;

  // dragões (atlas pré-multiplicado), de trás para a frente
  for (int i = 0; i < 3; i++) {
    vec4 D = uD[i], A = uDA[i], L = uDL[i];
    vec2 q = (p - D.xy) / D.z;                 // pixels do recorte, com origem no corpo
    float ca = cos(L.w), sa = sin(L.w);
    q = vec2(ca * q.x + sa * q.y, -sa * q.x + ca * q.y);
    q.x /= D.w;                                 // vira de lado (afina na curva)
    q.y /= 1. + L.z;                            // batida de asa
    vec2 l = q + L.xy;
    if (l.x >= 0. && l.y >= 0. && l.x <= A.z && l.y <= A.w) {
      vec4 s = texture2D(uAtlas, (A.xy + l) / uAtlasSize);
      s.rgb = mix(s.rgb, vec3(.70, .76, .86) * s.a, clamp((1. - D.z) * .8, 0., .4));   // névoa de distância
      s *= mix(1., m.r, uDO[i]);                // atrás do castelo, a pedra cobre
      col = col * (1. - s.a) + s.rgb;
    }
  }

  gl_FragColor = vec4(col, 1.);
}`;

  /* ---------- cenas ---------- */
  const SCENES = {
    camp: {
      fs: FS_CAMP,
      size: [1673, 940],
      tex: { uPlate: 'assets/live/camp_plate.webp', uMask: 'assets/live/camp_mask.png', uWater: 'assets/live/camp_water.png', uAtlas: ['assets/live/camp_atlas.png', true], uSky: 'assets/live/camp_sky.webp' },
      vec2: { uSkySize: [580, 238], uAtlasSize: [100, 97] },
      setup(gl, U) {
        // pés de cada pessoa no ponto onde aparecem na foto; o caminho vai da ponte até sair embaixo
        const P = [[1548, 671], [1500, 689], [1466, 703], [1390, 727], [1300, 757], [1220, 781], [1143, 801], [1070, 815], [1000, 829], [920, 843], [850, 857], [750, 876], [650, 895], [550, 915], [450, 936], [360, 958], [280, 985]];
        const height = (y) => 65 + (y - 801) * 0.17;   // altura de uma pessoa conforme a profundidade
        const L = [0];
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
        // A vem na nossa direção (de frente); B se afasta rumo à ponte (de costas)
        const people = [
          { ax: 0, aw: 62, ah: 97, ox: 1114, oy: 721, foot: [1143, 801], dir: 1, speed: 7.5 },
          { ax: 62, aw: 38, ah: 72, ox: 1447, oy: 643, foot: [1466, 703], dir: -1, speed: 6.5 },
        ].map((pp) => ({ ...pp, s0: arcOf(pp.foot), h0: height(pp.foot[1]) }));
        const spr = new Float32Array(8), sprA = new Float32Array(8), sprAlpha = new Float32Array(2);
        return (t) => {
          const order = people.map((pp) => {
            const travelled = (t * pp.speed) % span;
            let s = pp.dir > 0 ? pp.s0 + travelled : pp.s0 - travelled;
            if (pp.dir > 0 && s > total + 30) s -= span; if (pp.dir < 0 && s < -30) s += span;
            const f = at(s), k = height(f[1]) / pp.h0;
            const alpha = Math.max(0, Math.min(1, s / fade));   // some/aparece na ponta da ponte; na outra ponta sai do quadro
            const bob = Math.abs(Math.sin(s / (8.5 * k) * Math.PI)) * 1.1 * k;
            const fx = pp.foot[0] - pp.ox, fy = pp.foot[1] - pp.oy;
            return { y: f[1], r: [f[0] - fx * k, f[1] - fy * k - bob, pp.aw * k, pp.ah * k], a: [pp.ax, 0, pp.aw, pp.ah], alpha };
          }).sort((a, b) => a.y - b.y);
          order.forEach((o, i) => { spr.set(o.r, i * 4); sprA.set(o.a, i * 4); sprAlpha[i] = o.alpha; });
          gl.uniform4fv(U('uSpr'), spr); gl.uniform4fv(U('uSprA'), sprA); gl.uniform1fv(U('uSprAlpha'), sprAlpha);
        };
      },
    },

    dragon: {
      fs: FS_DRAGON,
      size: [1743, 902],
      tex: { uPlate: 'assets/live/dragon_plate.webp', uMask: 'assets/live/dragon_mask.png', uAtlas: ['assets/live/dragon_atlas.png', true], uSky: 'assets/live/dragon_sky.webp' },
      vec2: { uSkySize: [563, 420], uAtlasSize: [416, 251] },
      setup(gl, U) {
        // cada dragão anda numa elipse em volta do castelo; começa exatamente onde está na imagem.
        // frente = metade de baixo da elipse (passa na frente das torres), fundo = metade de cima (a pedra cobre)
        const dragons = [
          { ax: 0, aw: 158, ah: 251, lx: 77.7, ly: 126.5, orig: [249.7, 126.5], face: 1, cx: 760, rx: 640, ry: 130, front: 1, period: 80, sBack: .55, sFront: 1.15, flap: 0 },
          { ax: 158, aw: 130, ah: 165, lx: 51.9, ly: 81.7, orig: [480.9, 295.7], face: -1, cx: 900, rx: 520, ry: 90, front: 1, period: 64, sBack: .6, sFront: 1.1, flap: 2.1 },
          { ax: 288, aw: 128, ah: 72, lx: 67.9, ly: 38.1, orig: [1109.9, 90.1], face: 1, cx: 1000, rx: 420, ry: 40, front: -1, period: 100, sBack: .9, sFront: 1.4, flap: 4.2 },
        ].map((g) => {
          const c = Math.max(-1, Math.min(1, (g.orig[0] - g.cx) / g.rx));
          const sn = g.front * Math.sqrt(1 - c * c);           // seno do ponto de partida (frente: positivo)
          const ph0 = Math.atan2(sn, c);
          const cy = g.orig[1] - g.ry * sn;
          // sentido: no ponto de partida ele voa para onde está olhando
          const w = (2 * Math.PI / g.period) * (-g.face * Math.sign(sn || 1));
          const sc = (s) => g.sBack + (g.sFront - g.sBack) * (s + 1) / 2;
          return { ...g, ph0, cy, w, base: 1 / sc(sn), sc };
        });
        const D = new Float32Array(12), DA = new Float32Array(12), DL = new Float32Array(12), DO = new Float32Array(3);
        return (t) => {
          const list = dragons.map((g, i) => {
            const ph = g.ph0 + g.w * t, sn = Math.sin(ph), cs = Math.cos(ph);
            const x = g.cx + g.rx * cs, y = g.cy + g.ry * sn + Math.sin(t * .7 + i * 2) * 5;
            const vx = -g.rx * sn * g.w, vy = g.ry * cs * g.w;
            const sp = Math.hypot(vx, vy) || 1;
            let turn = (vx / sp) * 3 * g.face;                    // 1 = como na foto, -1 = espelhado; afina na curva
            turn = Math.sign(turn || 1) * Math.max(.14, Math.min(1, Math.abs(turn)));
            const scale = g.sc(sn) * g.base;
            const glide = Math.max(0, Math.sin(t * .23 + g.flap));  // alterna planar e bater asas
            const flap = .17 * Math.sin(t * 3.0 + g.flap) * Math.min(1, glide * 2);
            const ang = Math.atan2(vy, Math.abs(vx)) * .35 * Math.sign(vx || 1);
            const occl = sn < 0 ? Math.min(1, -sn * 4) : 0;       // metade de trás: atrás do castelo
            return { depth: sn, d: [x, y, scale, turn], a: [g.ax, 0, g.aw, g.ah], l: [g.lx, g.ly, flap, ang], o: occl };
          }).sort((a, b) => a.depth - b.depth);
          list.forEach((o, i) => { D.set(o.d, i * 4); DA.set(o.a, i * 4); DL.set(o.l, i * 4); DO[i] = o.o; });
          gl.uniform4fv(U('uD'), D); gl.uniform4fv(U('uDA'), DA); gl.uniform4fv(U('uDL'), DL); gl.uniform1fv(U('uDO'), DO);
        };
      },
    },
  };

  const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });

  function makeRunner(canvas, sc, focus) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, sc.fs)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const cache = {}; const U = (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(prog, n)));
    const texFrom = (img, unit, name, premul) => {
      const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!premul);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(U(name), unit);
    };
    const names = Object.keys(sc.tex);
    const frame = sc.setup(gl, U);
    const ready = Promise.all(names.map((n) => loadImg([].concat(sc.tex[n])[0]))).then((imgs) => {
      imgs.forEach((img, i) => texFrom(img, i, names[i], [].concat(sc.tex[names[i]])[1]));
      gl.uniform2f(U('uImg'), sc.size[0], sc.size[1]);
      gl.uniform2f(U('uFocus'), focus[0], focus[1]);
      Object.entries(sc.vec2 || {}).forEach(([n, v]) => gl.uniform2f(U(n), v[0], v[1]));
    });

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
      frame(t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    return { ready, draw, gl, t0: 0 };
  }

  // ---- controle: um único laço, só para o canvas do slide ativo e visível ----
  const runners = new WeakMap();
  let active = null, raf = 0, visible = true;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { es.forEach((e) => { if (e.target === active) { visible = e.isIntersecting; kick(); } }); }) : null;

  const loop = (now) => {
    raf = 0;
    if (!active || !visible || document.hidden) return;
    const r = runners.get(active);
    if (r && r.ok) {
      // cada cena tem seu próprio relógio: começa do zero, igual à imagem parada, e continua de onde parou
      if (!r.t0) r.t0 = now - (r.paused || 0) * 1000;
      const t = (now - r.t0) / 1000; r.paused = t;
      r.draw(t);
      if (!active.classList.contains('is-on')) active.classList.add('is-on');
    }
    raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && active && visible && !document.hidden) raf = requestAnimationFrame(loop); };
  const pause = (c) => { const r = c && runners.get(c); if (r) r.t0 = 0; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(active); kick(); });

  function start(canvas) {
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
    if (active && active !== canvas) { pause(active); if (io) io.unobserve(active); }
    active = canvas; visible = true;
    if (io) io.observe(canvas);
    kick();
  }

  // chamado pelo catálogo a cada troca de slide do destaque
  function sync(root) {
    const on = root && root.querySelector('.hero__slide.is-active .art__live');
    if (active && active !== on) { const r = runners.get(active); if (r) { r.t0 = 0; r.paused = 0; } active.classList.remove('is-on'); if (io) io.unobserve(active); active = null; }
    if (on) start(on);
  }

  window.PV = window.PV || {};
  window.PV.live = { sync };
})();
