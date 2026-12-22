// Mapa de Santa Névoa, desenhado em SVG. Clicar num lugar abre seus detalhes.
const NS = 'http://www.w3.org/2000/svg';
export const s = (tag, attrs = {}, ...filhos) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) e.setAttribute(k, v);
  e.append(...filhos.filter((f) => f != null));
  return e;
};

export const PONTOS = {
  cemiterio: [505, 118], mata: [800, 190], matriz: [330, 235], arquivo: [165, 385],
  pensao: [430, 400], estacao: [690, 415], casarao: [205, 575], lago: [545, 590],
};
const RUAS = {
  'pensao-matriz': 'M430 400C400 350 350 300 330 235', 'pensao-arquivo': 'M430 400C340 430 250 380 165 385', 'pensao-estacao': 'M430 400C520 370 600 440 690 415',
  'matriz-arquivo': 'M330 235C240 260 190 310 165 385', 'matriz-cemiterio': 'M330 235C390 200 420 130 505 118', 'arquivo-casarao': 'M165 385C130 460 170 520 205 575',
  'casarao-lago': 'M205 575C300 640 420 570 545 590', 'lago-mata': 'M545 590C780 640 880 400 800 190', 'lago-estacao': 'M545 590C570 510 650 490 690 415',
  'mata-cemiterio': 'M800 190C700 120 600 160 505 118', 'mata-estacao': 'M800 190C740 260 750 350 690 415',
};
export const rua = (a, b) => RUAS[`${a}-${b}`] ?? RUAS[`${b}-${a}`];

const parede = '#d9dccb', sombra = '#93a294', telha = '#8f3a2c', telhaSombra = '#6b2a22', luz = '#f0b98a', escuro = '#14241f';
const P = (d, fill) => s('path', { d, fill });
const janela = (x, y, w = 5, h = 8) => s('rect', { x, y, width: w, height: h, rx: 1, fill: luz });
const casa = (x, y, w, h, t = 14) => [
  P(`M${x} ${y}h${w}v${h}h${-w}z`, parede), P(`M${x + w * 0.62} ${y}h${w * 0.38}v${h}h${-w * 0.38}z`, sombra),
  P(`M${x - 5} ${y}L${x + 7} ${y - t}H${x + w - 7}L${x + w + 5} ${y}z`, telha), P(`M${x + w * 0.62} ${y}V${y - t}H${x + w - 7}L${x + w + 5} ${y}z`, telhaSombra),
];
const DESENHOS = {
  matriz: () => [P('M-4 -4h42v34h-42z', sombra), P('M-6 -4L17 -24L42 -4z', telha), P('M-28 -36h26v66h-26z', parede), P('M-12 -36h10v66h-10z', sombra), P('M-31 -36L-15 -72L1 -36z', telha), P('M-15 -72L1 -36H-12z', telhaSombra), P('M-20 -12v-8a5 5 0 0 1 10 0v8z', '#e0523d'), P('M-16 -84h2v12h-2zM-19 -80h8v2h-8z', parede), P('M-20 30v-12a5 5 0 0 1 10 0v12z', escuro), janela(10, 4, 5, 12), janela(24, 4, 5, 12)],
  pensao: () => [...casa(-34, -14, 68, 42, 18), janela(-26, -6), janela(-13, -6), janela(0, -6), janela(14, -6), P('M-7 28V12h12v16z', escuro), janela(-26, 11), janela(14, 11), P('M16 -44h7v14h-7z', sombra)],
  arquivo: () => [P('M-32 -12h64v42h-64z', parede), P('M12 -12h20v42h-20z', sombra), P('M-37 -12L0 -34L37 -12z', '#b9c0ae'), P('M-26 -8h5v38h-5zM-13 -8h5v38h-5zM5 -8h5v38h-5zM20 -8h5v38h-5z', '#eef0e2'), P('M-5 30V10h7v20z', escuro), P('M-40 30h80v5h-80z', '#b9c0ae')],
  casarao: () => [...casa(-46, -8, 92, 38, 22), ...casa(-14, -34, 28, 26, 12), janela(-4, -26, 8, 10), ...[-38, -25, 20, 33].flatMap((x) => [P(`M${x} 2h7v13h-7z`, escuro), P(`M${x - 1} 4l9 8M${x - 1} 12l9 -8`, 'none')]), P('M-6 30V8h12v22z', escuro)],
  lago: () => [P('M-15 -14h30v18h-30z', '#4d7770'), P('M-20 -14L0 -28L20 -14z', '#5d857c'), P('M-3 -38h6v14h-6z', '#5d857c'), janela(-3, -8, 6, 8), P('M-34 8q8 -5 17 0t17 0t17 0t17 0v3q-8 5 -17 0t-17 0t-17 0t-17 0z', '#a9c8bb'), P('M24 -2h26l-5 9h-16z', telhaSombra)],
  mata: () => [[-30, 8, 0.9], [26, 12, 0.95], [-2, 22, 1.25]].map(([x, y, k]) => s('g', { transform: `translate(${x} ${y}) scale(${k})` }, P('M-2.5 6h5l-1 -58h-3z', '#5b4433'), P('M-24 -48q24 14 48 0q-6 -9 -24 -6q-18 -3 -24 6z', '#2f6a50'), P('M-17 -58q17 11 34 0q-6 -8 -17 -5q-11 -3 -17 5z', '#3d7f5f'), P('M-15 -34q15 9 30 0q-15 1 -30 0z', '#255741'))),
  estacao: () => [P('M-44 16h88v6h-88z', '#b9c0ae'), ...casa(-30, -14, 60, 30, 12), P('M-40 -14h80l-6 6h-68z', telhaSombra), janela(-22, -4), P('M-5 16V-4h9v20z', escuro), janela(12, -4), s('circle', { cx: 0, cy: -32, r: 9, fill: '#eef0e2' }), P('M-1 -38h2v7h-2zM0 -33h5v2h-5z', escuro)],
  cemiterio: () => [P('M-34 24V-2a9 9 0 0 1 18 0v26z', parede), P('M-22 24V-10a9 9 0 0 1 6 8v26z', sombra), P('M16 24V-2a9 9 0 0 1 18 0v26z', parede), P('M-9 24V-14h18v38z', parede), P('M2 24V-14h7v38z', sombra), P('M-12 -14L0 -26L12 -14z', '#b9c0ae'), P('M-1.5 -40h3v14h-3zM-6 -36h12v3h-12z', '#eef0e2'), P('M-3 24V4h7v20z', escuro)],
};
const SIGILOS = {
  sedenta: 'M0 -8C5 -2 6 1 6 3A6 6 0 0 1 -6 3C-6 1 -5 -2 0 -8z', uivante: 'M4 -7A8 8 0 1 0 4 7A6 6 0 1 1 4 -7z', benzedeira: 'M0 8V-8M0 4C-6 4 -7 0 -7 -2C-3 -2 0 0 0 4C0 0 3 -2 7 -2C7 0 6 4 0 4M0 -2C-4 -2 -5 -5 -5 -7C-2 -7 0 -5 0 -2C0 -5 2 -7 5 -7C5 -5 4 -2 0 -2',
  vigia: 'M0 -8L7 -5V1C7 5 3 7 0 8C-3 7 -7 5 -7 1V-5z', medium: 'M-8 0C-4 -6 4 -6 8 0C4 6 -4 6 -8 0zM0 -3A3 3 0 1 0 0 3A3 3 0 1 0 0 -3z', herdeira: 'M-4 -6A4 4 0 1 1 -4 2A4 4 0 1 1 -4 -6zM-1 1L6 8M3 5L6 2',
};
const TRACO = new Set(['benzedeira', 'herdeira']);
export function sigilo(linhagem) {
  return s('path', { d: SIGILOS[linhagem] ?? '', class: TRACO.has(linhagem) ? 'traco' : 'cheio', 'fill-rule': 'evenodd' });
}
export const retrato = (linhagem) => s('svg', { viewBox: '-12 -12 24 24', class: `retrato l-${linhagem}`, 'aria-hidden': 'true' }, sigilo(linhagem));

export function criarMapa({ locais, aoEscolher }) {
  const svg = s('svg', { viewBox: '0 0 960 700', role: 'group', 'aria-label': 'Mapa de Santa Névoa', preserveAspectRatio: 'xMidYMid slice' });
  const grad = (id, tipo, paradas, extra = {}) => s(tipo, { id, ...extra }, ...paradas.map(([o, c, a = 1]) => s('stop', { offset: o, 'stop-color': c, 'stop-opacity': a })));
  svg.append(s('defs', {},
    grad('m-chao', 'linearGradient', [[0, '#1d3f35'], [1, '#13302a']], { x2: 0, y2: 1 }),
    grad('m-agua', 'linearGradient', [[0, '#3f6f6b'], [1, '#1c4145']], { x2: 0, y2: 1 }),
    grad('m-nevoa', 'radialGradient', [[0, '#cfe0d4', 0.75], [0.55, '#b4cbbf', 0.35], [1, '#b4cbbf', 0]]),
    grad('m-luz', 'radialGradient', [[0, '#f0a878', 0.5], [1, '#f0a878', 0]])));
  svg.append(P('M0 0H960V700H0z', 'url(#m-chao)'),
    P('M0 0H960V95C860 60 800 150 690 90C590 40 560 100 440 60C330 25 250 110 130 80C80 65 40 90 0 110z', '#16342c'),
    P('M560 170C640 90 760 60 960 120V330C900 300 850 330 780 300C700 290 600 260 560 170z', '#1a3b2f'),
    P('M0 160C90 130 180 170 200 230C160 290 60 290 0 270z', '#244c3e'), P('M600 250C700 260 730 340 640 360C560 350 540 280 600 250z', '#27503f'),
    P('M60 470C160 420 330 470 340 560C330 650 180 690 40 640z', '#2b5441'),
    P('M80 610q60 -26 120 -14M86 632q80 -26 160 -12M300 520q-30 -26 -80 -30M316 545q-10 -14 -20 -20', 'none'));
  // cafezal
  svg.append(s('g', { stroke: '#3c6a4f', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '1 11', fill: 'none' }, ...[0, 14, 28, 42].map((d) => s('path', { d: `M60 ${600 + d * 0.8}q50 -22 100 -${10 + d / 4}` })), ...[0, 13, 26].map((d) => s('path', { d: `M${262 + d} 505q34 20 40 60` }))));
  // represa
  svg.append(P('M400 640C390 560 450 520 560 525C660 520 740 540 790 610C830 670 800 700 800 700H410C410 690 402 670 400 640z', '#0f2a27'), P('M408 650C398 575 456 532 560 535C655 530 735 552 780 618C812 670 790 700 790 700H415z', 'url(#m-agua)'),
    s('path', { d: 'M640 575q14 -6 28 0t28 0M690 640q14 -6 28 0t28 0M450 655q14 -6 28 0t28 0M600 672q14 -6 28 0t28 0', stroke: '#86aea5', 'stroke-width': 2, fill: 'none', opacity: 0.6 }));
  // trilhos
  const trilho = 'M960 470C860 440 780 450 690 446C600 440 560 470 520 480C420 500 360 480 340 450';
  svg.append(s('path', { d: trilho, stroke: '#0f2520', 'stroke-width': 12, fill: 'none', 'stroke-dasharray': '3 8' }), s('path', { d: trilho, stroke: '#8d9a8b', 'stroke-width': 2, fill: 'none' }));
  // árvores soltas
  const mato = [[620, 70], [660, 110], [705, 75], [870, 110], [915, 170], [880, 250], [720, 215], [910, 290], [640, 180], [60, 200], [110, 215], [230, 120], [280, 90], [590, 310], [860, 380], [905, 420], [360, 650], [50, 430], [560, 240]];
  svg.append(...mato.map(([x, y], i) => s('g', { transform: `translate(${x} ${y}) scale(${0.62 + (i % 4) * 0.1})` }, P('M-2 4h4l-1 -46h-2z', '#4a3a2e'), P('M-20 -40q20 12 40 0q-5 -8 -20 -5q-15 -3 -20 5z', i % 2 ? '#2f6a50' : '#28594a'), P('M-13 -48q13 8 26 0q-4 -6 -13 -4q-9 -2 -13 4z', '#3a785b'))));
  // vila
  svg.append(...[[270, 330], [320, 355], [250, 300], [500, 330], [540, 350], [360, 440], [300, 400], [90, 330], [100, 440], [480, 455], [255, 420]].map(([x, y], i) => s('g', { transform: `translate(${x} ${y}) scale(.62)`, opacity: 0.92 }, ...casa(-16, -6, 32, 22, 11), i % 3 ? janela(-9, 2) : null)));

  const ruas = {};
  for (const [id, d] of Object.entries(RUAS)) svg.append(s('path', { d, class: 'rua-base' }), (ruas[id] = s('path', { d, class: 'rua' })));
  const rota = s('path', { class: 'rota', d: '' }); svg.append(rota);

  const lugares = {}, pinos = s('g', {});
  for (const [id, [x, y]] of Object.entries(PONTOS).sort((a, b) => a[1][1] - b[1][1])) {
    const nome = locais[id].nome, larg = nome.length * 8.4 + 24;
    const g = s('g', { class: 'lugar', transform: `translate(${x} ${y})`, tabindex: 0, role: 'button', 'aria-label': nome },
      s('circle', { r: 62, cy: -4, fill: 'transparent' }), s('circle', { class: 'halo', r: 78, fill: 'url(#m-luz)' }), s('g', { class: 'predio' }, ...DESENHOS[id]()),
      s('g', { class: 'placa', transform: 'translate(0 52)' }, s('rect', { x: -larg / 2, y: -14, width: larg, height: 27, rx: 4 }), s('text', { 'text-anchor': 'middle', y: 5 }, nome)),
      s('g', { class: 'selos', transform: 'translate(0 76)' }));
    g.addEventListener('click', () => aoEscolher(id));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); aoEscolher(id); } });
    lugares[id] = g; svg.append(g);
  }
  const nevoa = s('g', { class: 'nevoa', 'pointer-events': 'none' }, ...[[120, 60, 330, 130], [820, 90, 360, 150], [900, 520, 300, 170], [40, 560, 260, 150], [480, 690, 420, 110], [470, 250, 300, 90], [250, 470, 280, 90], [700, 330, 280, 100]].map(([cx, cy, rx, ry], i) => s('ellipse', { cx, cy, rx, ry, fill: 'url(#m-nevoa)', class: `banco b${i % 3}`, 'data-n': i })));
  svg.append(nevoa, pinos);

  return {
    svg,
    atualizar({ estado, selecionado }) {
      const eu = estado.jogadores.find((j) => j.id === estado.eu), destino = eu.acao?.viajar;
      for (const [id, g] of Object.entries(lugares)) {
        g.classList.toggle('aqui', eu.local === id);
        g.classList.toggle('perto', locais[eu.local].vizinhos.includes(id));
        g.classList.toggle('marcado', selecionado === id);
        const achadas = estado.pistas.filter((p) => p.local === id).length;
        g.querySelector('.selos').replaceChildren(...[0, 1].map((i) => s('circle', { cx: i * 14 - 7, r: 4.5, class: i < achadas ? 'achada' : 'falta' })));
      }
      for (const [id, r] of Object.entries(ruas)) r.classList.toggle('aberta', id.split('-').includes(eu.local));
      rota.setAttribute('d', destino ? rua(eu.local, destino) : '');
      const f = estado.badaladas / 12;
      nevoa.querySelectorAll('.banco').forEach((b) => { const n = Number(b.dataset.n); b.style.opacity = n < 5 ? 0.35 + f * 0.6 : Math.max(0, f * 1.25 - 0.35); });
      const porLocal = {};
      for (const j of estado.jogadores) (porLocal[j.local] ??= []).push(j);
      const novos = [];
      for (const [id, gente] of Object.entries(porLocal)) gente.forEach((j, i) => {
        const [x, y] = PONTOS[id], larg = Math.min(gente.length, 3), linha = Math.floor(i / 3);
        let pino = pinos.querySelector(`[data-j="${j.id}"]`);
        if (!pino) { pino = s('g', { 'data-j': j.id, class: 'pino' }, s('circle', { r: 15 }), sigilo(j.linhagem), s('title', {}, j.nome)); pinos.append(pino); }
        pino.setAttribute('class', `pino l-${j.linhagem}${j.id === estado.eu ? ' eu' : ''}${j.online ? '' : ' fora'}`);
        pino.style.transform = `translate(${x + 48 + (i % 3) * 25 - (larg - 1) * 4}px, ${y - 30 + linha * 32}px)`;
        novos.push(j.id);
      });
      [...pinos.children].forEach((p) => { if (!novos.includes(p.dataset.j)) p.remove(); });
    },
  };
}
