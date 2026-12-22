// Uma mesa: jogadores, chat, rodadas. Não conhece rede; avisa mudanças por callbacks.
import { randomInt, randomUUID } from 'node:crypto';
import { LINHAGENS, LOCAIS, PISTAS, ATRIBUTOS, TIPOS, DIFICULDADES, FINAL_ESCOLHAS, BADALADAS_MAX, VIDA_MAX, PISTAS_POR_GRUPO } from './mundo.js';
import { rolar, efeitos, aplicar, desfecho, limitar } from './regras.js';
import { narrar as narrarReserva, escolhasDe } from './mestre-reserva.js';

export const REACOES = ['arrepio', 'suspeito', 'juntos', 'risos'];
const limpo = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]+/g, ' ').trim().slice(0, n);
const erro = (msg) => { throw Object.assign(new Error(msg), { publico: true }); };

export class Mesa {
  constructor({ codigo, titulo, publica = true, ritmo = 120, mestreIA = null, d20 = () => randomInt(1, 21), espera = 3500, aoMudar = () => {}, aoRegistrar = () => {} }) {
    Object.assign(this, { codigo, mestreIA, d20, espera, aoMudar, aoRegistrar });
    this.titulo = limpo(titulo, 40) || 'Mesa sem nome';
    this.publica = !!publica;
    this.ritmo = [0, 60, 120, 240].includes(ritmo) ? ritmo : 120;
    this.tocada = Date.now();
    this.jogadores = [];
    this.registro = [];
    this.zerar();
  }

  zerar() {
    Object.assign(this, { fase: 'lobby', rodada: 0, badaladas: 0, pistas: [], cenas: {}, prazo: null, memoria: '', diario: [], final: null, ultimos: [], naTorre: false });
    clearTimeout(this.relogio);
  }

  // ---- jogadores ----
  entrar({ nome, linhagem, bio }) {
    if (this.fase !== 'lobby') erro('Esta história já começou.');
    if (this.jogadores.length >= 6) erro('A mesa está cheia: o máximo é 6 pessoas.');
    if (!Object.hasOwn(LINHAGENS, linhagem)) erro('Escolha uma linhagem.');
    nome = limpo(nome, 24);
    if (nome.length < 2) erro('Dê um nome ao personagem.');
    if (this.jogadores.some((j) => j.nome.toLowerCase() === nome.toLowerCase())) erro('Já existe alguém com esse nome na mesa.');
    const j = { id: randomUUID().slice(0, 8), chave: randomUUID(), nome, linhagem, bio: limpo(bio, 160), online: true };
    this.preparar(j);
    this.jogadores.push(j);
    this.registrar({ canal: 'mesa', tipo: 'sistema', texto: `${j.nome} chegou à cidade.` });
    this.mudou();
    return j;
  }

  preparar(j) {
    Object.assign(j, { atributos: { ...LINHAGENS[j.linhagem].atributos }, vida: VIDA_MAX, sombra: 0, brasas: 3, local: 'pensao', acao: null, caido: false });
  }

  presenca(id, online) {
    const j = this.jogador(id);
    j.online = online;
    if (this.fase === 'escolha') {
      if (!online && !this.jogadores.some((x) => x.online)) { clearTimeout(this.relogio); this.prazo = null; } // mesa vazia pausa
      else { if (online && this.ritmo && !this.prazo) this.armar(); this.talvezResolver(); }
    }
    this.mudou();
  }

  sair(id) {
    const j = this.jogador(id);
    if (this.fase !== 'lobby') return this.presenca(id, false);
    this.jogadores = this.jogadores.filter((x) => x !== j);
    this.registrar({ canal: 'mesa', tipo: 'sistema', texto: `${j.nome} foi embora antes da névoa.` });
    this.mudou();
  }

  jogador(id) { return this.jogadores.find((j) => j.id === id) ?? erro('Você não está nesta mesa.'); }
  get anfitriao() { return (this.jogadores.find((j) => j.online) ?? this.jogadores[0])?.id; }
  get meta() { return PISTAS_POR_GRUPO[limitar(this.jogadores.length, 2, 6)]; }

  // ---- chat ----
  registrar(e) {
    const item = { id: randomUUID().slice(0, 8), t: Date.now(), reacoes: {}, ...e };
    this.registro.push(item);
    if (this.registro.length > 400) this.registro.shift();
    this.aoRegistrar(this, item);
    return item;
  }

  falar(id, { canal, texto }) {
    const j = this.jogador(id);
    texto = limpo(texto, 500);
    if (!texto) return;
    this.registrar({ canal: canal === 'fora' ? 'fora' : 'mesa', tipo: 'fala', autor: id, nome: j.nome, linhagem: j.linhagem, local: j.local, texto });
  }

  reagir(id, { item, reacao }) {
    this.jogador(id);
    const e = this.registro.find((x) => x.id === item);
    if (!e || !REACOES.includes(reacao) || (e.para && e.para !== id)) return;
    const quem = new Set(e.reacoes[reacao] ?? []);
    quem.has(id) ? quem.delete(id) : quem.add(id);
    e.reacoes[reacao] = [...quem];
    this.aoRegistrar(this, e);
  }

  // ---- rodadas ----
  async comecar(id) {
    if (id !== this.anfitriao) erro('Só quem abriu a mesa pode começar.');
    if (this.fase !== 'lobby') return;
    if (this.jogadores.length < 2) erro('São necessárias pelo menos 2 pessoas.');
    this.rodada = 1;
    await this.narrar('abertura', []);
  }

  recomecar(id) {
    if (id !== this.anfitriao) erro('Só quem abriu a mesa pode recomeçar.');
    if (this.fase !== 'fim') return;
    this.zerar();
    this.registro = [];
    this.jogadores = this.jogadores.filter((j) => j.online);
    this.jogadores.forEach((j) => this.preparar(j));
    this.registrar({ canal: 'mesa', tipo: 'sistema', texto: 'A névoa volta ao começo. Outra noite, a mesma cidade.' });
    this.mudou();
  }

  agir(id, a) {
    const j = this.jogador(id);
    if (this.fase !== 'escolha') erro('Espere o mestre terminar.');
    if (j.caido) erro('Você está sem forças nesta rodada.');
    const poder = !!a.poder && j.brasas > 0;
    if (a.tipo === 'escolha') {
      const e = this.cenas[j.local]?.escolhas[a.indice];
      if (!e) erro('Essa escolha não existe mais.');
      j.acao = { ...e, indice: a.indice, poder };
    } else if (a.tipo === 'livre') {
      if (this.naTorre) erro('Na torre só restam quatro caminhos.');
      const texto = limpo(a.texto, 200);
      if (texto.length < 4) erro('Descreva o que você quer fazer.');
      if (!Object.hasOwn(ATRIBUTOS, a.atributo)) erro('Escolha um atributo.');
      j.acao = { texto, atributo: a.atributo, dificuldade: 'medio', tipo: 'pista', livre: true, poder };
    } else if (a.tipo === 'viajar') {
      if (this.naTorre) erro('A névoa fechou as saídas da torre.');
      if (!LOCAIS[j.local].vizinhos.includes(a.local)) erro('Não há caminho direto até lá.');
      j.acao = { viajar: a.local, texto: `Ir para ${LOCAIS[a.local].nome}` };
    } else erro('Ação desconhecida.');
    this.mudou();
    this.talvezResolver();
  }

  talvezResolver() {
    if (this.fase !== 'escolha') return;
    const ativos = this.jogadores.filter((j) => j.online && !j.caido);
    if (this.jogadores.some((j) => j.online) && ativos.every((j) => j.acao)) this.resolver();
  }

  armar() {
    clearTimeout(this.relogio);
    this.prazo = this.ritmo ? Date.now() + this.ritmo * 1000 : null;
    if (this.ritmo) {
      this.relogio = setTimeout(() => this.resolver(), this.ritmo * 1000);
      this.relogio.unref?.();
    }
  }

  async resolver() {
    if (this.fase !== 'escolha') return;
    clearTimeout(this.relogio);
    this.fase = 'narrando';
    this.prazo = null;
    const agindo = this.jogadores.filter((j) => j.acao && !j.acao.viajar);
    const mesmoLugar = (a, b) => a.local === b.local;
    const poderDe = (j) => (j.acao.poder ? j.linhagem : null);
    const resultados = [];
    let vigiou = false;

    for (const j of agindo) {
      const a = j.acao;
      const ajuda = a.livre ? 0 : 2 * agindo.filter((o) => o !== j && mesmoLugar(o, j) && o.acao.indice === a.indice).length;
      const uniao = agindo.some((o) => mesmoLugar(o, j) && poderDe(o) === 'herdeira') ? 3 : 0;
      const r = rolar({ jogador: j, atributo: a.atributo, dificuldade: a.dificuldade, bonus: ajuda + uniao, poder: poderDe(j), d20: this.d20 });
      resultados.push({ id: j.id, nome: j.nome, local: j.local, texto: a.texto, atributo: a.atributo, tipo: a.tipo, rota: a.rota, poder: a.poder ? LINHAGENS[j.linhagem].poder.nome : null, ajuda: ajuda + uniao, ...r });
    }
    for (const r of resultados) {
      const j = this.jogador(r.id);
      const e = efeitos(r.faixa, r.tipo, r.atributo);
      if (agindo.some((o) => mesmoLugar(o, j) && poderDe(o) === 'vigia')) e.vida = Math.max(0, e.vida);
      if (j.acao.poder) {
        j.brasas -= 1;
        if (j.linhagem === 'sedenta') e.sombra += 1;
        if (j.linhagem === 'uivante') e.vida -= 1;
      }
      if (e.badaladas < 0) { if (vigiou) e.badaladas = 0; vigiou = true; }
      if (e.pistas) {
        const nova = PISTAS[r.local].map((texto, n) => ({ id: `${r.local}-${n}`, local: r.local, texto })).find((p) => !this.pistas.some((q) => q.id === p.id));
        if (nova) { this.pistas.push(nova); r.pista = nova.texto; } else e.sombra -= 1;
      }
      aplicar(j, e);
      this.badaladas = limitar(this.badaladas + e.badaladas, 0, BADALADAS_MAX);
      r.efeitos = { vida: e.vida, sombra: e.sombra, badaladas: e.badaladas };
      this.registrar({ ...r, canal: 'mesa', tipo: 'dado', autor: r.id, id: randomUUID().slice(0, 8) });
      if (r.pista) this.registrar({ canal: 'mesa', tipo: 'pista', local: r.local, texto: r.pista });
    }
    for (const j of this.jogadores) {
      if (j.caido) { j.caido = false; aplicar(j, { vida: 4, sombra: 1 }); }
      else if (j.vida === 0) {
        j.caido = true;
        this.registrar({ canal: 'mesa', tipo: 'sistema', texto: `${j.nome} cai. A névoa cuida disso por uma rodada.` });
      }
      if (j.acao?.viajar) {
        j.local = j.acao.viajar;
        this.registrar({ canal: 'mesa', tipo: 'sistema', texto: `${j.nome} segue para ${LOCAIS[j.local].nome}.` });
      }
      j.acao = null;
    }
    this.ultimos = resultados;
    this.badaladas = limitar(this.badaladas + 1, 0, BADALADAS_MAX);
    this.rodada += 1;
    this.mudou();

    let fase = 'rodada';
    if (this.naTorre) { this.final = desfecho(resultados, this.jogadores.length); fase = 'fim'; }
    else if (this.badaladas >= BADALADAS_MAX) { this.final = { rota: 'noite', vitoria: false }; fase = 'fim'; }
    else if (this.pistas.length >= this.meta) { this.naTorre = true; fase = 'final'; this.jogadores.forEach((j) => { j.local = 'matriz'; j.caido = false; j.vida = Math.max(j.vida, 3); }); }
    await this.narrar(fase, resultados);
  }

  contexto(fase, resultados) {
    const ocupados = fase === 'fim' ? [] : [...new Set(this.jogadores.map((j) => j.local))];
    return {
      fase, rodada: this.rodada, badaladas: this.badaladas, locais_ocupados: ocupados,
      pistas_encontradas: this.pistas.map((p) => p.texto), memoria: this.memoria, ultimas_cenas: this.diario.slice(-6),
      jogadores: this.jogadores.map((j) => ({ id: j.id, nome: j.nome, linhagem: LINHAGENS[j.linhagem].nome, bio: j.bio, local: j.local, vida: j.vida, sombra: j.sombra, caido: j.caido })),
      acoes_resolvidas: resultados.map((r) => ({ jogador: r.id, nome: r.nome, local: r.local, acao: r.texto, atributo: r.atributo, resultado: r.faixa, poder: r.poder, pista_liberada: r.pista ?? null })),
      falas_recentes: this.registro.filter((e) => e.tipo === 'fala' && e.canal === 'mesa').slice(-8).map((e) => `${e.nome}: ${e.texto}`),
      final: this.final,
    };
  }

  async narrar(fase, resultados) {
    this.fase = 'narrando';
    this.mudou();
    const ctx = this.contexto(fase, resultados);
    const reserva = () => narrarReserva({ fase, rodada: this.rodada, jogadores: this.jogadores, resultados, locais: ctx.locais_ocupados, final: this.final });
    let saida;
    const pausa = new Promise((ok) => setTimeout(ok, resultados.length && this.espera ? Math.max(this.espera, resultados.length * 1050) : 0)); // tempo de ver os dados caírem
    if (this.mestreIA) {
      try { saida = await this.mestreIA(ctx); }
      catch (e) {
        console.error(`[mesa ${this.codigo}] mestre de IA falhou:`, e.message);
        this.registrar({ canal: 'mesa', tipo: 'sistema', texto: 'O mestre de IA não respondeu. O mestre de reserva conduz esta rodada.' });
      }
    }
    await pausa;
    this.aceitar(fase, saida, reserva);
  }

  // A saída da IA é conferida campo a campo; o que faltar vem do mestre de reserva.
  aceitar(fase, saida, reserva) {
    const base = reserva();
    saida ??= base;
    if (saida.memoria) this.memoria = limpo(saida.memoria, 1500);
    if (fase === 'fim') {
      this.fase = 'fim';
      this.cenas = {};
      this.registrar({ canal: 'mesa', tipo: 'desfecho', vitoria: this.final.vitoria, texto: String(saida.desfecho || base.desfecho).slice(0, 4000) });
      return this.mudou();
    }
    this.cenas = {};
    for (const b of base.cenas) {
      const c = saida.cenas.find((x) => x.local === b.local) ?? b;
      const texto = String(c.narracao || b.narracao).slice(0, 3000);
      let escolhas = (c.escolhas ?? [])
        .filter((e) => e.texto && Object.hasOwn(ATRIBUTOS, e.atributo) && Object.hasOwn(DIFICULDADES, e.dificuldade) && TIPOS.includes(e.tipo))
        .slice(0, 4)
        .map((e) => ({ texto: limpo(e.texto, 140), atributo: e.atributo, dificuldade: e.dificuldade, tipo: e.tipo }));
      if (this.naTorre) escolhas = FINAL_ESCOLHAS;
      else if (escolhas.length < 2) escolhas = escolhasDe(b.local, this.rodada);
      this.cenas[b.local] = { escolhas };
      this.registrar({ canal: 'mesa', tipo: 'mestre', local: b.local, texto });
      this.diario.push({ rodada: this.rodada, local: b.local, texto });
    }
    this.diario = this.diario.slice(-12);
    for (const s of (saida.sussurros ?? []).slice(0, 1)) {
      if (this.jogadores.some((j) => j.id === s.jogador)) this.registrar({ canal: 'mesa', tipo: 'sussurro', para: s.jogador, texto: limpo(s.texto, 400) });
    }
    for (const c of (saida.consequencias ?? []).slice(0, 2)) {
      const j = this.jogadores.find((x) => x.id === c.jogador);
      if (!j || j.caido) continue;
      const vida = Math.max(limitar(Math.trunc(c.vida) || 0, -1, 1), 1 - j.vida); // a IA nunca derruba ninguém
      const sombra = limitar(Math.trunc(c.sombra) || 0, -1, 1);
      if (!vida && !sombra) continue;
      aplicar(j, { vida, sombra });
      this.registrar({ canal: 'mesa', tipo: 'consequencia', nome: j.nome, efeitos: { vida, sombra }, texto: limpo(c.motivo, 240) });
    }
    this.fase = 'escolha';
    if (this.jogadores.some((j) => j.online)) this.armar();
    this.mudou();
    if (this.jogadores.every((j) => j.caido || !j.online)) this.talvezResolver();
  }

  // ---- visão de cada pessoa ----
  mudou() { this.tocada = Date.now(); this.aoMudar(this); }
  registroPara(id) { return this.registro.filter((e) => !e.para || e.para === id); }
  visao(id) {
    return {
      codigo: this.codigo, titulo: this.titulo, publica: this.publica, ritmo: this.ritmo, fase: this.fase, rodada: this.rodada,
      badaladas: this.badaladas, pistas: this.pistas, meta: this.meta, naTorre: this.naTorre, final: this.final,
      resta: this.prazo ? Math.max(0, this.prazo - Date.now()) : null, anfitriao: this.anfitriao, eu: id, mestre: this.mestreIA ? 'ia' : 'reserva',
      escolhas: this.cenas[this.jogador(id).local]?.escolhas ?? [],
      jogadores: this.jogadores.map(({ chave, ...j }) => j),
    };
  }
}
