// Regras puras: dados, resultados e custos. Quem decide números é sempre o servidor, nunca a IA.
import { DIFICULDADES, VIDA_MAX, SOMBRA_MAX } from './mundo.js';

export const limitar = (n, min, max) => Math.max(min, Math.min(max, n));

export function rolar({ jogador, atributo, dificuldade, bonus = 0, poder = null, d20 }) {
  const cd = DIFICULDADES[dificuldade];
  const dados = [d20()];
  let dado = dados[0];
  let mod = (jogador.atributos[atributo] ?? 0) + bonus;
  if (jogador.sombra >= SOMBRA_MAX) mod -= 2;

  if (poder === 'sedenta') { dados.push(d20()); dado = Math.max(...dados); }
  if (poder === 'medium' && dado <= 9) { dados.push(d20()); dado = dados[1]; }
  if (poder === 'uivante') mod += 6;

  const total = dado + mod;
  let faixa;
  if (dado === 1) faixa = 'desastre';
  else if (dado === 20 || total >= cd + 7) faixa = 'critico';
  else if (total >= cd) faixa = 'sucesso';
  else if (total >= cd - 4) faixa = 'parcial';
  else faixa = 'falha';
  if (poder === 'benzedeira' && (faixa === 'falha' || faixa === 'desastre')) faixa = 'parcial';
  return { dados, dado, mod, total, cd, faixa };
}

// Traduz o resultado em efeitos. Corpo e Astúcia ferem a carne; Vontade e Oculto, a alma.
export function efeitos(faixa, tipo, atributo) {
  const e = { vida: 0, sombra: 0, badaladas: 0, pistas: 0 };
  const ferir = (n) => {
    if (atributo === 'corpo' || atributo === 'astucia') e.vida -= n;
    else e.sombra += 1;
  };
  const bom = faixa === 'critico' || faixa === 'sucesso';
  if (tipo === 'pista') {
    if (bom || faixa === 'parcial') e.pistas = 1;
    if (faixa === 'critico') e.sombra -= 1;
  } else if (tipo === 'cura') {
    e.vida += { critico: 4, sucesso: 3, parcial: 1 }[faixa] ?? 0;
    if (bom) e.sombra -= 1;
  } else if (tipo === 'vigilia' && bom) e.badaladas -= 1;

  if (faixa === 'parcial' && tipo !== 'cura') ferir(1);
  if (faixa === 'falha' && tipo !== 'cura') ferir(2);
  if (faixa === 'desastre') { e.vida -= 2; e.sombra += 1; e.badaladas += 1; }
  return e;
}

export function aplicar(jogador, { vida = 0, sombra = 0 }) {
  jogador.vida = limitar(jogador.vida + vida, 0, VIDA_MAX);
  jogador.sombra = limitar(jogador.sombra + sombra, 0, SOMBRA_MAX);
}

// O desfecho segue a rota mais votada; empate fica com a rota que rolou melhor.
export function desfecho(resultados, total) {
  const valor = { critico: 2, sucesso: 1, parcial: 0.5, falha: 0, desastre: -0.5 };
  const rotas = {};
  let forca = 0;
  for (const r of resultados) {
    if (!r.rota) continue;
    const v = valor[r.faixa];
    forca += v;
    rotas[r.rota] ??= { votos: 0, forca: 0 };
    rotas[r.rota].votos += 1;
    rotas[r.rota].forca += v;
  }
  const [rota] = Object.entries(rotas)
    .sort((a, b) => b[1].votos - a[1].votos || b[1].forca - a[1].forca)[0] ?? ['fugir'];
  return { rota, vitoria: forca >= total / 2 };
}
