// Servidor: entrega o site e conecta as mesas por WebSocket.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { WebSocketServer } from 'ws';
import { Mesa, REACOES } from './mesa.js';
import { criarMestreIA } from './mestre-ia.js';
import { LINHAGENS, LOCAIS, ATRIBUTOS, BADALADAS_MAX, VIDA_MAX, SOMBRA_MAX } from './mundo.js';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const MAX_MESAS = Number(process.env.MAX_MESAS) || 100;

export function criarServidor({ mestreIA = criarMestreIA(), opcoesMesa = {} } = {}) {
  const mesas = new Map();
  const http = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p === '/') p = '/index.html';
      const arquivo = path.normalize(path.join(RAIZ, p));
      if (!arquivo.startsWith(RAIZ + path.sep)) throw new Error('fora');
      const corpo = await readFile(arquivo);
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(arquivo)] ?? 'application/octet-stream',
        'Cache-Control': /\.(woff2|mp4)$/.test(arquivo) ? arquivo.endsWith('.mp4') ? 'public, max-age=86400' : 'public, max-age=31536000' : 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        'Content-Length': corpo.length,
      });
      res.end(corpo);
    } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Não encontrado'); }
  });

  const wss = new WebSocketServer({ server: http, maxPayload: 8 * 1024 });
  const enviar = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
  const naMesa = (mesa) => [...wss.clients].filter((ws) => ws.mesa === mesa);
  const lista = () => [...mesas.values()].filter((m) => m.publica && m.fase === 'lobby' && m.jogadores.length > 0 && m.jogadores.length < 6)
    .map((m) => ({ codigo: m.codigo, titulo: m.titulo, pessoas: m.jogadores.length }));
  const avisarLista = () => { const l = lista(); for (const ws of wss.clients) if (!ws.mesa) enviar(ws, { t: 'mesas', mesas: l }); };

  function abrir({ titulo, publica, ritmo }) {
    if (mesas.size >= MAX_MESAS) throw Object.assign(new Error('Todas as mesas estão ocupadas. Tente mais tarde.'), { publico: true });
    let codigo;
    do codigo = Array.from({ length: 5 }, () => LETRAS[randomInt(LETRAS.length)]).join(''); while (mesas.has(codigo));
    const mesa = new Mesa({
      codigo, titulo, publica, ritmo, mestreIA, ...opcoesMesa,
      aoMudar: (m) => { for (const ws of naMesa(m)) if (m.jogadores.some((j) => j.id === ws.eu)) enviar(ws, { t: 'estado', estado: m.visao(ws.eu) }); avisarLista(); },
      aoRegistrar: (m, item) => { for (const ws of naMesa(m)) if (!item.para || item.para === ws.eu) enviar(ws, { t: 'registro', item }); },
    });
    mesas.set(codigo, mesa);
    return mesa;
  }

  function sentar(ws, mesa, j) {
    for (const o of naMesa(mesa)) if (o.eu === j.id && o !== ws) { o.mesa = null; o.eu = null; o.close(4001, 'outra aba'); }
    ws.mesa = mesa; ws.eu = j.id;
    enviar(ws, { t: 'sentou', codigo: mesa.codigo, id: j.id, chave: j.chave, registro: mesa.registroPara(j.id) });
    mesa.presenca(j.id, true);
  }

  const acoes = {
    criar(ws, m) {
      const mesa = abrir(m.mesa ?? {});
      try { sentar(ws, mesa, mesa.entrar(m.personagem ?? {})); } catch (e) { mesas.delete(mesa.codigo); throw e; }
    },
    entrar(ws, m) {
      const mesa = mesas.get(String(m.codigo ?? '').toUpperCase().trim());
      if (!mesa) throw Object.assign(new Error('Nenhuma mesa com esse código.'), { publico: true });
      sentar(ws, mesa, mesa.entrar(m.personagem ?? {}));
    },
    voltar(ws, m) {
      const mesa = mesas.get(m.codigo);
      const j = mesa?.jogadores.find((x) => x.id === m.id && x.chave === m.chave);
      if (!j) return enviar(ws, { t: 'perdida' });
      sentar(ws, mesa, j);
    },
  };
  const naCadeira = {
    comecar: (mesa, id) => mesa.comecar(id),
    recomecar: (mesa, id) => mesa.recomecar(id),
    agir: (mesa, id, m) => mesa.agir(id, m.acao ?? {}),
    falar: (mesa, id, m) => mesa.falar(id, m),
    reagir: (mesa, id, m) => mesa.reagir(id, m),
  };

  wss.on('connection', (ws) => {
    ws.vivo = true; ws.fichas = 20; ws.cobrado = Date.now();
    ws.on('pong', () => { ws.vivo = true; });
    ws.on('error', () => {});
    enviar(ws, { t: 'mundo', linhagens: LINHAGENS, locais: LOCAIS, atributos: ATRIBUTOS, reacoes: REACOES, limites: { badaladas: BADALADAS_MAX, vida: VIDA_MAX, sombra: SOMBRA_MAX }, mesas: lista() });
    ws.on('message', async (dados) => {
      const agora = Date.now(); // no máximo 4 mensagens por segundo, com folga para rajadas
      ws.fichas = Math.min(20, ws.fichas + (agora - ws.cobrado) / 250); ws.cobrado = agora;
      if (ws.fichas < 1) return;
      ws.fichas -= 1;
      try {
        const m = JSON.parse(dados);
        if (!m || typeof m !== 'object') return;
        if (m.t === 'sair' && ws.mesa) { const { mesa, eu } = ws; ws.mesa = null; ws.eu = null; mesa.sair(eu); enviar(ws, { t: 'mesas', mesas: lista() }); if (!mesa.jogadores.length) mesas.delete(mesa.codigo); }
        else if (ws.mesa && Object.hasOwn(naCadeira, m.t)) await naCadeira[m.t](ws.mesa, ws.eu, m);
        else if (!ws.mesa && Object.hasOwn(acoes, m.t)) acoes[m.t](ws, m);
      } catch (e) {
        if (!e.publico) console.error(e);
        enviar(ws, { t: 'erro', texto: e.publico ? e.message : 'Algo se perdeu na névoa. Tente de novo.' });
      }
    });
    ws.on('close', () => { if (ws.mesa) ws.mesa.presenca(ws.eu, false); });
  });

  const ronda = setInterval(() => {
    for (const ws of wss.clients) { if (!ws.vivo) { ws.terminate(); continue; } ws.vivo = false; ws.ping(); }
    for (const m of mesas.values()) if (!m.jogadores.some((j) => j.online) && Date.now() - m.tocada > 6 * 3600e3) { clearTimeout(m.relogio); mesas.delete(m.codigo); }
  }, 30_000);
  http.on('close', () => { clearInterval(ronda); wss.close(); });
  return { http, wss, mesas };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const porta = Number(process.env.PORT) || 3000;
  criarServidor().http.listen(porta, () => {
    console.log(`Afterlife aberta em http://localhost:${porta}`);
    console.log(process.env.ANTHROPIC_API_KEY ? 'Mestre: IA' : 'Mestre: reserva (defina ANTHROPIC_API_KEY para ligar o mestre de IA)');
  });
}
