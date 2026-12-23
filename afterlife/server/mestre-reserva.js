// Mestre de reserva: conduz a história com textos prontos quando a IA não está disponível.
import { LOCAIS } from './mundo.js';
import { CENAS, GERAIS, CUSTOS, DESASTRES, SUSSURROS, ABERTURA, FINAL_CENA, DESFECHOS } from './textos.js';

const um = (lista, n) => lista[((n % lista.length) + lista.length) % lista.length];

export function escolhasDe(local, rodada) {
  const todas = CENAS[local].escolhas;
  const lista = [0, 1, 2].map((i) => um(todas, rodada + i)).map(([texto, atributo, dificuldade]) => ({ texto, atributo, dificuldade, tipo: 'pista' }));
  const [texto, atributo, dificuldade, tipo] = um(GERAIS, rodada + local.length);
  return [...lista, { texto, atributo, dificuldade, tipo }];
}

function contar(r, n) {
  const bom = r.faixa === 'critico' || r.faixa === 'sucesso' || r.faixa === 'parcial';
  const base = [...CENAS[r.local].escolhas.map((e) => [e[0], e[3], e[4]]), ...GERAIS.map((e) => [e[0], e[4], e[5]])]
    .find((e) => e[0] === r.texto);
  let frase = base ? (bom ? base[1] : base[2])
    : bom ? 'a aposta funciona, e a cidade abre uma fresta' : 'a cidade não aceita a aposta, e cobra por ela';
  frase = `${r.nome}: ${frase}${/[.!?”]$/.test(frase) ? '' : '.'}`;
  if (r.faixa === 'parcial') frase += ` ${um(r.atributo === 'corpo' || r.atributo === 'astucia' ? CUSTOS.carne : CUSTOS.alma, n)}`;
  if (r.faixa === 'desastre') frase += ` ${um(DESASTRES, n)}`;
  return frase;
}

export function narrar({ rodada, fase, jogadores, resultados = [], locais, final }) {
  if (fase === 'fim') {
    return { desfecho: DESFECHOS[final.rota][final.vitoria ? 0 : 1], cenas: [], sussurros: [], consequencias: [] };
  }
  if (fase === 'final') {
    const antes = resultados.map(contar).join('\n\n');
    return { cenas: [{ local: 'matriz', narracao: [antes, FINAL_CENA].filter(Boolean).join('\n\n'), escolhas: [] }], sussurros: [], consequencias: [] };
  }
  const contados = new Set();
  const cenas = locais.map((local, i) => {
    const partes = resultados
      .map((r, n) => ({ r, n }))
      .filter(({ r }) => jogadores.find((j) => j.id === r.id)?.local === local)
      .map(({ r, n }) => { contados.add(r.id); return contar(r, rodada + n); });
    const cena = rodada === 1 ? ABERTURA : um(CENAS[local].chegada, rodada + i);
    return { local, narracao: [...partes, cena].join('\n\n'), escolhas: escolhasDe(local, rodada) };
  });
  const alvo = rodada > 1 && rodada % 2 === 0 ? um(jogadores, rodada / 2) : null;
  return {
    cenas,
    sussurros: alvo ? [{ jogador: alvo.id, texto: um(SUSSURROS, rodada / 2 + jogadores.length) }] : [],
    consequencias: [],
  };
}
export const nomeLocal = (l) => LOCAIS[l]?.nome ?? l;
