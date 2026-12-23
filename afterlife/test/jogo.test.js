import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { WebSocket } from 'ws';
import { Mesa } from '../server/mesa.js';
import { rolar, efeitos } from '../server/regras.js';
import { criarServidor } from '../server/index.js';
import { criarMestreIA } from '../server/mestre-ia.js';
import { LINHAGENS, LOCAIS } from '../server/mundo.js';

const LIN = Object.keys(LINHAGENS);
const sorte = (n) => () => n;
const novaMesa = (n, op = {}) => {
  const m = new Mesa({ codigo: 'TESTE', ritmo: 0, espera: 0, ...op });
  for (let i = 0; i < n; i++) m.entrar({ nome: `Pessoa ${i}`, linhagem: LIN[i] });
  return m;
};
const assentar = async (m) => { while (m.fase === 'narrando') await new Promise((r) => setTimeout(r, 1)); };

test('poderes mudam a rolagem como descrito', () => {
  const j = { atributos: { corpo: 0, oculto: 0 }, sombra: 0 };
  const seq = (...v) => () => v.shift();
  assert.equal(rolar({ jogador: j, atributo: 'corpo', dificuldade: 'medio', poder: 'sedenta', d20: seq(3, 15) }).dado, 15);
  assert.equal(rolar({ jogador: j, atributo: 'corpo', dificuldade: 'medio', poder: 'medium', d20: seq(9, 14) }).dado, 14);
  assert.equal(rolar({ jogador: j, atributo: 'corpo', dificuldade: 'medio', poder: 'uivante', d20: seq(6) }).faixa, 'sucesso');
  assert.equal(rolar({ jogador: j, atributo: 'corpo', dificuldade: 'medio', poder: 'benzedeira', d20: seq(1) }).faixa, 'parcial');
  assert.equal(efeitos('desastre', 'pista', 'corpo').badaladas, 1);
});

test('mesa exige 2 pessoas e aceita no máximo 6', async () => {
  const uma = novaMesa(1);
  await assert.rejects(uma.comecar(uma.anfitriao), /pelo menos 2/);
  const cheia = novaMesa(6);
  assert.throws(() => cheia.entrar({ nome: 'Sétima', linhagem: 'vigia' }), /cheia/);
});

test('mapa: caminhos são de mão dupla e só se anda para vizinhos', async () => {
  for (const [id, l] of Object.entries(LOCAIS)) for (const v of l.vizinhos) assert.ok(LOCAIS[v].vizinhos.includes(id), `${id}-${v}`);
  const m = novaMesa(2);
  await m.comecar(m.anfitriao);
  assert.throws(() => m.agir(m.jogadores[0].id, { tipo: 'viajar', local: 'lago' }), /caminho direto/);
});

test('sussurro só aparece para quem o recebeu, e chaves nunca vazam', () => {
  const m = novaMesa(2);
  const [a, b] = m.jogadores;
  m.registrar({ canal: 'mesa', tipo: 'sussurro', para: a.id, texto: 'segredo' });
  assert.ok(m.registroPara(a.id).some((e) => e.texto === 'segredo'));
  assert.ok(!m.registroPara(b.id).some((e) => e.texto === 'segredo'));
  assert.ok(!JSON.stringify(m.visao(b.id)).includes(a.chave));
});

test('quem cai volta, e um grupo inteiro caído não trava a mesa', async () => {
  const m = novaMesa(2, { d20: sorte(2) });
  await m.comecar(m.anfitriao);
  m.jogadores.forEach((j) => { j.vida = 1; });
  for (const j of m.jogadores) m.agir(j.id, { tipo: 'livre', texto: 'Enfrentar', atributo: 'corpo' });
  m.jogadores.forEach((j) => { j.vida = Math.min(j.vida, 1); });
  await new Promise((r) => setTimeout(r, 30));
  await assentar(m);
  assert.equal(m.fase, 'escolha');
  assert.ok(m.jogadores.some((j) => !j.caido));
});

test('toda partida termina, de 2 a 6 pessoas, com equilíbrio razoável', async (t) => {
  for (let n = 2; n <= 6; n++) {
    let vitorias = 0, torre = 0, rodadas = 0;
    const N = 150;
    for (let k = 0; k < N; k++) {
      const m = novaMesa(n);
      await m.comecar(m.anfitriao);
      for (let r = 0; r < 60 && m.fase !== 'fim'; r++) {
        for (const j of [...m.jogadores]) {
          if (m.fase !== 'escolha' || j.caido || j.acao) continue;
          const esgotado = m.pistas.filter((p) => p.local === j.local).length >= 2;
          const viz = LOCAIS[j.local].vizinhos;
          if (!m.naTorre && (esgotado || Math.random() < 0.12)) m.agir(j.id, { tipo: 'viajar', local: viz[Math.floor(Math.random() * viz.length)] });
          else m.agir(j.id, { tipo: 'escolha', indice: Math.floor(Math.random() * 4), poder: Math.random() < 0.3 });
        }
        await assentar(m);
      }
      assert.equal(m.fase, 'fim');
      vitorias += m.final.vitoria; torre += m.naTorre; rodadas += m.rodada;
    }
    t.diagnostic(`${n} pessoas: vitória ${Math.round(100 * vitorias / N)}%, chegou à torre ${Math.round(100 * torre / N)}%, ${(rodadas / N).toFixed(1)} rodadas`);
    assert.ok(vitorias / N > 0.15 && vitorias / N < 0.95);
  }
});

test('mestre de IA: narração, limites e queda para o mestre de reserva', async () => {
  let pedido, modo = 'ok';
  const api = createServer((req, res) => {
    let c = ''; req.on('data', (d) => { c += d; }); req.on('end', () => {
      pedido = JSON.parse(c);
      if (modo === 'erro') { res.writeHead(400, { 'content-type': 'application/json' }); return res.end('{"type":"error","error":{"type":"invalid_request_error","message":"x"}}'); }
      const ctx = JSON.parse(pedido.messages[0].content);
      const texto = JSON.stringify({
        cenas: [{ local: 'pensao', narracao: 'NARRADO', escolhas: ['A', 'B', 'C', 'D'].map((x) => ({ texto: x, atributo: 'corpo', dificuldade: 'facil', tipo: 'pista' })) }],
        sussurros: [{ jogador: ctx.jogadores[0].id, texto: 'psiu' }],
        consequencias: [{ jogador: ctx.jogadores[1].id, vida: -99, sombra: 99, motivo: 'abuso' }], desfecho: '', memoria: 'lembrar',
      });
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ id: 'm', type: 'message', role: 'assistant', model: 'x', content: [{ type: 'text', text: texto }], stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1 } }));
    });
  });
  await new Promise((r) => api.listen(0, r));
  const m = novaMesa(2, { mestreIA: criarMestreIA({ apiKey: 'teste', baseURL: `http://127.0.0.1:${api.address().port}` }) });
  await m.comecar(m.anfitriao);
  assert.equal(pedido.output_config.format.type, 'json_schema');
  assert.ok(m.registro.some((e) => e.tipo === 'mestre' && e.texto === 'NARRADO'));
  assert.equal(m.visao(m.anfitriao).escolhas[0].texto, 'A');
  assert.equal(m.jogadores[1].vida, 9);
  assert.equal(m.jogadores[1].sombra, 1);
  modo = 'erro';
  const log = console.error; console.error = () => {};
  for (const j of m.jogadores) m.agir(j.id, { tipo: 'escolha', indice: 0 });
  await new Promise((r) => setTimeout(r, 100)); await assentar(m);
  console.error = log;
  assert.equal(m.fase, 'escolha');
  assert.ok(m.registro.some((e) => /mestre de reserva/.test(e.texto ?? '')));
  api.close(); api.closeAllConnections();
});

test('pela rede: criar, entrar, jogar uma rodada e reconectar', async (t) => {
  const { http, wss } = criarServidor({ mestreIA: null, opcoesMesa: { espera: 0 } });
  t.after(() => { for (const ws of wss.clients) ws.terminate(); http.close(); });
  await new Promise((r) => http.listen(0, r));
  const ligar = async () => {
    const ws = new WebSocket(`ws://127.0.0.1:${http.address().port}`);
    ws.caixa = []; ws.on('message', (d) => ws.caixa.push(JSON.parse(d)));
    await new Promise((r) => ws.on('open', r));
    ws.pedir = (o) => ws.send(JSON.stringify(o));
    ws.ate = async (f) => { for (let i = 0; i < 300; i++) { const x = ws.caixa.findLast(f); if (x) return x; await new Promise((r) => setTimeout(r, 5)); } throw new Error('esperou demais'); };
    return ws;
  };
  const a = await ligar(), b = await ligar();
  a.pedir({ t: 'criar', mesa: { titulo: 'Noite' }, personagem: { nome: 'Ana', linhagem: 'medium' } });
  const s = await a.ate((m) => m.t === 'sentou');
  b.pedir({ t: 'entrar', codigo: s.codigo.toLowerCase(), personagem: { nome: 'Beto', linhagem: 'vigia' } });
  await b.ate((m) => m.t === 'sentou');
  a.pedir({ t: 'comecar' });
  await b.ate((m) => m.t === 'estado' && m.estado.fase === 'escolha');
  for (const ws of [a, b]) ws.pedir({ t: 'agir', acao: { tipo: 'escolha', indice: 0 } });
  await b.ate((m) => m.t === 'estado' && m.estado.rodada === 2 && m.estado.fase === 'escolha');
  assert.equal(b.caixa.filter((m) => m.t === 'registro' && m.item.tipo === 'dado').length, 2);
  a.close();
  await b.ate((m) => m.t === 'estado' && m.estado.jogadores.some((j) => !j.online));
  const c = await ligar();
  c.pedir({ t: 'voltar', codigo: s.codigo, id: s.id, chave: s.chave });
  assert.ok((await c.ate((m) => m.t === 'sentou')).registro.length > 3);
  const r = await fetch(`http://127.0.0.1:${http.address().port}/..%2fpackage.json`);
  assert.equal(r.status, 404);
});
