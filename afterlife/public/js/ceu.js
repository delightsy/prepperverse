// Motor da abertura: carrega texturas, desenha a cena atual e cuida da resolução.
import { VERT, FRAG } from './cenas.js';
import { criarMascaras, criarLogo, LOGO, FONTE } from './silhuetas.js';

const MASCARA = [null, 'bruxa', 'vampiro', 'lobo', 'perfil', 'logo'];

export async function criarCeu(tela, { parado = false, aoPintar = () => {} } = {}) {
  const gl = tela.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [tipo, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog), ...gl.getAttachedShaders(prog).map((s) => gl.getShaderInfoLog(s))); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['R', 'T', 'S', 'C', 'F', 'V', 'A', 'Q', 'N', 'M'].map((k) => [k, gl.getUniformLocation(prog, k)]));
  gl.uniform1i(u.N, 0); gl.uniform1i(u.M, 1);

  const textura = ({ largura, altura, px }, { repetir, mip }) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !repetir);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, largura, altura, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const borda = repetir ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, borda); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, borda);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mip ? gl.LINEAR : gl.NEAREST);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  };
  // cada texel guarda também os três vizinhos: um acesso por amostra de ruído
  const v = crypto.getRandomValues(new Uint8Array(65536)), px = new Uint8Array(65536 * 4);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const o = (y * 256 + x) * 4, x1 = (x + 1) & 255, y1 = (y + 1) & 255; px[o] = v[y * 256 + x]; px[o + 1] = v[y * 256 + x1]; px[o + 2] = v[y1 * 256 + x]; px[o + 3] = v[y1 * 256 + x1]; }
  const ruido = textura({ largura: 256, altura: 256, px }, { repetir: true });

  await document.fonts.load(`700 100px ${FONTE}`, 'Afterlife').catch(() => {});
  const mascaras = {};
  if (!parado) for (const [nome, m] of Object.entries(await criarMascaras())) mascaras[nome] = textura(m, { mip: true });

  let escala = Math.min(devicePixelRatio || 1, 1.5), alta = null, largura = 1;
  const medir = () => {
    tela.width = Math.max(1, Math.round(innerWidth * escala)); tela.height = Math.max(1, Math.round(innerHeight * escala));
    gl.viewport(0, 0, tela.width, tela.height);
    const asp = innerWidth / innerHeight, a = asp < 0.95;
    if (a !== alta) { alta = a; if (mascaras.logo) gl.deleteTexture(mascaras.logo); mascaras.logo = textura(criarLogo(a), { mip: true }); }
    largura = a ? Math.min(asp * 1.0, 0.86) : Math.min(asp * 0.96, 1.62);
  };
  medir();
  const estado = { cena: 5, c: 1, f: 1, v: parado ? 1 : 0, rodando: false };
  let ultimo = 0, lentos = 0, relogio = 0;
  function pintar() {
    gl.uniform2f(u.R, tela.width, tela.height); gl.uniform1f(u.T, relogio % 600);
    gl.uniform1f(u.S, estado.cena); gl.uniform1f(u.C, estado.c); gl.uniform1f(u.F, estado.f); gl.uniform1f(u.V, estado.v);
    gl.uniform1f(u.A, largura); gl.uniform1f(u.Q, alta ? 1 : 0.5);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ruido);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mascaras[MASCARA[estado.cena]] ?? ruido);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    aoPintar({ estado, relogio, logo: { largura, ...LOGO[alta ? 'alta' : 'larga'] } });
  }
  function quadro(agora) {
    if (!estado.rodando) return;
    const dt = ultimo ? agora - ultimo : 16; ultimo = agora; relogio += Math.min(dt, 100) / 1000;
    if (dt > 34 && dt < 400) { if (++lentos > 12 && escala > 0.65) { escala = Math.max(0.65, escala * 0.8); lentos = 0; medir(); } } else lentos = Math.max(0, lentos - 1);
    pintar(); requestAnimationFrame(quadro);
  }
  addEventListener('resize', () => { medir(); pintar(); });
  return {
    estado, pintar, definirRelogio(t) { relogio = t; },
    ligar() { if (parado) return pintar(); if (!estado.rodando) { estado.rodando = true; ultimo = 0; requestAnimationFrame(quadro); } },
    desligar() { estado.rodando = false; },
  };
}
