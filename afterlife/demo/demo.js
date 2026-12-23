// Demonstração: a mesa roda no próprio navegador, com dois companheiros controlados pelo jogo.
import { Mesa, REACOES } from '../server/mesa.js';
import { LINHAGENS, LOCAIS, ATRIBUTOS, BADALADAS_MAX, VIDA_MAX, SOMBRA_MAX } from '../server/mundo.js';

const memoria = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
for (const nome of ['sessionStorage', 'localStorage']) Object.defineProperty(window, nome, { value: memoria(), configurable: true });
window.confirm = () => true;
history.replaceState = () => {};

const ELENCO = [['Iolanda', 'benzedeira', 'Prometi à minha avó que nunca subiria aquela torre.'], ['Tomé', 'vigia', 'Meu pai ouviu o sino em 1992.'], ['Celeste', 'sedenta', 'Já dormi naquela pensão. Em 1959.']];
const FALAS = ['Vocês também sentiram o frio mudar?', 'Se nos separarmos, combinamos onde?', 'Não gostei do jeito que ela olhou para nós.', 'Fiquem perto. A névoa está ouvindo.', 'Conto as badaladas. Alguém mais está contando?', 'Se eu disser que está tudo bem, não acreditem.', 'Isso já aconteceu antes. Tenho certeza.'];
const sorteio = (l) => l[Math.floor(Math.random() * l.length)];
const esgotado = (mesa, l) => mesa.pistas.filter((p) => p.local === l).length >= 2;

function passoAtePista(mesa, de) {
  const fila = [[de]], vistos = new Set([de]);
  while (fila.length) {
    const c = fila.shift(), fim = c.at(-1);
    if (!esgotado(mesa, fim)) return c[1];
    for (const v of LOCAIS[fim].vizinhos) if (!vistos.has(v)) { vistos.add(v); fila.push([...c, v]); }
  }
  return null;
}

window.WebSocket = class {
  constructor() {
    this.readyState = 1; this.mesa = null; this.eu = null;
    setTimeout(() => { this.onopen?.(); this.enviar({ t: 'mundo', linhagens: LINHAGENS, locais: LOCAIS, atributos: ATRIBUTOS, reacoes: REACOES, limites: { badaladas: BADALADAS_MAX, vida: VIDA_MAX, sombra: SOMBRA_MAX }, mesas: [] }); });
  }
  enviar(m) { const data = JSON.stringify(m); setTimeout(() => this.onmessage?.({ data })); }
  async send(texto) {
    const m = JSON.parse(texto), { mesa, eu } = this;
    try {
      if (m.t === 'criar') this.criar(m);
      else if (m.t === 'entrar') throw Object.assign(new Error('Na demonstração, use “Abrir uma mesa”.'), { publico: true });
      else if (m.t === 'voltar') this.enviar({ t: 'perdida' });
      else if (!mesa) return;
      else if (m.t === 'sair') { clearTimeout(mesa.relogio); mesa.fase = 'fechada'; this.mesa = null; }
      else if (m.t === 'comecar') await mesa.comecar(eu);
      else if (m.t === 'recomecar') mesa.recomecar(eu);
      else if (m.t === 'agir') mesa.agir(eu, m.acao);
      else if (m.t === 'falar') mesa.falar(eu, m);
      else if (m.t === 'reagir') mesa.reagir(eu, m);
    } catch (e) { if (!e.publico) console.error(e); this.enviar({ t: 'erro', texto: e.publico ? e.message : 'Algo se perdeu na névoa. Tente de novo.' }); }
  }
  criar(m) {
    const mesa = new Mesa({
      ...m.mesa, publica: false, codigo: 'NEVOA',
      aoMudar: (x) => { if (this.mesa === x) { this.enviar({ t: 'estado', estado: x.visao(this.eu) }); this.companheiros(x); } },
      aoRegistrar: (x, item) => { if (this.mesa === x && (!item.para || item.para === this.eu)) this.enviar({ t: 'registro', item }); },
    });
    const j = mesa.entrar(m.personagem);
    const livres = ELENCO.filter(([nome, lin]) => nome.toLowerCase() !== j.nome.toLowerCase() && lin !== j.linhagem).slice(0, 2);
    this.bots = livres.map(([nome, linhagem, bio]) => mesa.entrar({ nome, linhagem, bio }).id);
    mesa.registrar({ canal: 'mesa', tipo: 'sistema', texto: `Demonstração: ${livres.map((x) => x[0]).join(' e ')} são controlados pelo jogo.` });
    this.mesa = mesa; this.eu = j.id; this.vista = '';
    this.enviar({ t: 'sentou', codigo: mesa.codigo, id: j.id, chave: j.chave, registro: mesa.registroPara(j.id) });
    mesa.mudou();
  }
  companheiros(mesa) {
    if (mesa.fase !== 'escolha') { this.vista = ''; return; }
    const meu = mesa.jogador(this.eu);
    if (mesa.naTorre && !meu.acao) return; // na torre, esperam a sua decisão
    const vez = `${mesa.rodada}`;
    if (this.vista === vez) return;
    this.vista = vez;
    this.bots.forEach((id, n) => setTimeout(() => this.agirPor(mesa, id, vez), 2500 + n * 2200 + Math.random() * 1500));
    if (mesa.rodada > 1 && Math.random() < 0.55) setTimeout(() => { if (this.mesa === mesa) mesa.falar(sorteio(this.bots), { canal: 'mesa', texto: sorteio(FALAS) }); }, 1500 + Math.random() * 3000);
  }
  agirPor(mesa, id, vez) {
    if (this.mesa !== mesa || mesa.fase !== 'escolha' || `${mesa.rodada}` !== vez) return;
    const j = mesa.jogador(id), meu = mesa.jogador(this.eu);
    if (j.caido || j.acao) return;
    const poder = Math.random() < 0.3, passo = !mesa.naTorre && esgotado(mesa, j.local) && passoAtePista(mesa, j.local);
    if (passo) return mesa.agir(id, { tipo: 'viajar', local: passo });
    const opcoes = mesa.cenas[j.local].escolhas, junto = meu.local === j.local && meu.acao?.indice;
    let indice = Number.isInteger(junto) && (mesa.naTorre || Math.random() < 0.6) ? junto : -1;
    if (indice < 0) indice = opcoes.map((e, i) => [j.atributos[e.atributo] + (e.tipo === 'cura' ? (j.vida < 5 ? 9 : -9) : 0) + Math.random() * 3, i]).sort((a, b) => b[0] - a[0])[0][1];
    mesa.agir(id, { tipo: 'escolha', indice, poder });
  }
};
