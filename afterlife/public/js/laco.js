// O fio de sangue que costura a abertura. Sai de uma cena onde entra na seguinte e termina amarrando o logo.
// Coordenadas: centro da tela, y para cima, unidade = altura da tela. 'b' = metade da largura visível.
const recuo = () => { const a = innerWidth / innerHeight; return Math.max(1, (0.8 / Math.max(a, 0.3)) * 0.62); };
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function caminho(estado, b, z, logo, t) {
  const { cena } = estado, lado = Math.max(b * 0.7, (b + 0.22 / z) / 2);
  const o = (x, y) => [x / z, y / z], v = Math.sin(t * 1.3) * 0.006;
  if (cena === 1) return [[0, -0.62], o(0.12, -0.38), o(-0.02, -0.27 + v), o(-0.15, -0.19), o(-0.05, -0.10), o(0.15, -0.05 + v), o(0.27, 0.06), o(0.205, 0.215), [b * 0.55 + 0.1, 0.27 + v], [b + 0.08, 0.14]];
  if (cena === 2) return [[-b - 0.08, 0.14], [-b * 0.6 - 0.06, 0.05 + v], o(-0.142, -0.125), o(-0.05, -0.215 + v), o(0.06, -0.21 + v), o(0.142, -0.125), [b * 0.55 + 0.1, -0.10 + v], [b + 0.08, -0.16]];
  if (cena === 3) return [[-b - 0.08, -0.16], [-Math.max(b * 0.7 + 0.05, 0.34 / z), -0.27 + v], o(-0.30, -0.22), o(-0.33, 0.02 + v), o(-0.27, 0.28), o(-0.02, 0.425), o(0.26, 0.37 + v), o(0.42, 0.17), [b * 0.7 + 0.1, 0.10 + v], [b + 0.08, 0.05]];
  if (cena === 4) return [[-b - 0.08, 0.05], [-lado, b < 0.35 ? -0.09 : -0.16], o(-0.20, -0.20 + v), o(-0.055, -0.128), o(0, -0.120 + Math.sin(t * 34) * 0.0022), o(0.055, -0.128), o(0.20, -0.20 - v), [lado, b < 0.35 ? -0.12 : -0.16], [b + 0.08, -0.10]];
  if (cena === 5 && logo.alvo) {
    const L = logo.largura * (1 + 0.045 * (1 - suave(0, 1, estado.c))), p = ([px, py], dx = 0, dy = 0) => [(px + dx) * L, (py + dy) * L], { a1, a2, fim, pe } = logo.alvo, vao = fim[0] - a2[0], y = fim[1];
    // atravessa o A como a travessa que falta, some atrás das letras e corre por baixo da palavra
    const r = [[-b - 0.08, p(a1)[1] - 0.10], p(pe, -0.10, 0.02), p(pe, 0.005, 0.105), p(a1, 0.012, 0.004), p(a2, -0.012, -0.002), p(a2, 0.030, -0.050), p([a2[0] + vao * 0.16, y], 0, -0.040), p([a2[0] + vao * 0.38, y], 0, -0.060 + v * 0.2), p([a2[0] + vao * 0.66, y], 0, -0.034), p([a2[0] + vao * 0.88, y], 0, -0.046), p(fim, 0.012, -0.030), p(fim, 0.018, -0.078)];
    r.tras = logo.razao === 1 ? [3.55, 6.7] : [3.55, 5.6]; return r;
  }
  return null;
}
function curva(pts, passos = 16) { // Catmull-Rom
  const r = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let k = 0; k < passos; k++) { const t = k / passos, t2 = t * t, t3 = t2 * t; r.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t3))); }
  }
  r.push(pts.at(-1));
  return r;
}

export function criarLaco(tela) {
  const x = tela.getContext('2d'); let esc = 1;
  const medir = () => { esc = Math.min(devicePixelRatio || 1, 2); tela.width = innerWidth * esc; tela.height = innerHeight * esc; };
  addEventListener('resize', medir); medir();
  return function pintar({ estado, relogio, logo }) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height);
    const { cena, c } = estado, H = tela.height, b = tela.width / H / 2;
    const pts = caminho(estado, b, recuo(), logo, relogio);
    if (!pts || estado.f <= 0.01 || (cena === 5 && c === 1 && !estado.v)) return;
    const linha = curva(pts), n = linha.length - 1;
    const cabeca = cena === 5 ? suave(0, 0.42, c) : suave(0.02, 0.80, c) * 0.55 + Math.min(1, c / 0.85) * 0.45, ate = Math.floor(cabeca * n);
    if (ate < 1) return;
    x.globalAlpha = cena === 5 ? Math.min(1, estado.f) * (estado.v > 0 || c < 1 ? 1 : 0) : Math.min(1, estado.f * 1.4);
    x.translate(tela.width / 2, H / 2); x.scale(H, -H); x.lineCap = 'round';
    const base = cena === 5 ? 0.0062 * Math.min(1, logo.largura * 0.9 + 0.2) : 0.0062;
    // espessura viva: engrossa e afina como líquido, com gotas que correm pelo fio
    const larg = linha.slice(0, ate + 1).map((_, i) => {
      const s = i / n, onda = 0.62 + 0.55 * (0.5 + 0.5 * Math.sin(s * 23 + 1.3)) * (0.5 + 0.5 * Math.sin(s * 9.3 + 0.4)) + 0.75 * Math.exp(-(((s - ((relogio * 0.13) % 1.2)) * 34) ** 2)) + 0.5 * Math.exp(-(((s - ((relogio * 0.13 + 0.55) % 1.2)) * 40) ** 2));
      return base * onda * Math.min(1, (ate - i + 2) / 22) * Math.min(1, (i + 3) / 8);
    });
    const trecho = (de, fim) => {
      const camada = (cor, k, dx = 0, dy = 0) => { x.strokeStyle = cor; for (let i = Math.max(0, de); i < Math.min(ate, fim); i++) { x.lineWidth = Math.max(0.0003, (larg[i] + larg[i + 1]) * k / 2); x.beginPath(); x.moveTo(linha[i][0] + dx, linha[i][1] + dy); x.lineTo(linha[i + 1][0] + dx, linha[i + 1][1] + dy); x.stroke(); } };
      camada('#1c0003', 1.5, 0.0012, -0.0022); camada('#5a040b', 1.15); camada('#8c0811', 0.78, -0.0003, 0.0004); camada('#b8131b', 0.36, -0.0007, 0.001); camada('rgba(255,176,160,.8)', 0.10, -0.001, 0.0017);
    };
    if (pts.tras) {
      const [i0, i1] = pts.tras.map((k) => Math.round(k * 16));
      trecho(i0, i1);
      x.save(); x.globalAlpha = Math.min(1, estado.v * 1.6); x.globalCompositeOperation = 'destination-out'; x.scale(1, -1);
      const L = logo.largura * (1 + 0.045 * (1 - suave(0, 1, c))); x.drawImage(logo.letras, -L / 2, -L * logo.razao / 2, L, L * logo.razao); x.restore();
      trecho(0, i0 + 1); trecho(i1 - 1, n);
    } else trecho(0, n);
    // gota na ponta
    const [gx, gy] = linha[ate], cheia = cena === 5 ? suave(0.42, 0.62, c) : 1, r = base * (0.75 + 0.85 * cheia);
    x.fillStyle = '#7d0710'; x.beginPath(); x.moveTo(gx, gy + r * 2.6); x.bezierCurveTo(gx + r * 0.4, gy + r, gx + r, gy + r * 0.4, gx + r, gy - r * 0.2); x.arc(gx, gy - r * 0.2, r, 0, Math.PI, true); x.bezierCurveTo(gx - r, gy + r * 0.4, gx - r * 0.4, gy + r, gx, gy + r * 2.6); x.fill();
    x.fillStyle = 'rgba(255,170,155,.9)'; x.beginPath(); x.arc(gx - r * 0.35, gy + r * 0.05, r * 0.2, 0, 7); x.fill();
  };
}
