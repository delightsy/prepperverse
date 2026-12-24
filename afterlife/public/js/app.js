import * as som from './som.js';
import { criarMapa, retrato, PONTOS } from './mapa.js';

const $ = (q, r = document) => r.querySelector(q);
const so = (l) => l.filter((f) => f != null && f !== false);
const h = (tag, props = {}, ...filhos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'value') e.value = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...so(filhos.flat()));
  return e;
};
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FAIXAS = { critico: 'Sucesso brilhante', sucesso: 'Sucesso', parcial: 'Sucesso com custo', falha: 'Falha', desastre: 'Desastre' };
const DIF = { facil: 'fácil', medio: 'arriscado', dificil: 'perigoso' };
const TIPO = { pista: 'busca pista', cura: 'recupera', vigilia: 'atrasa o sino', final: 'decisão final' };

let ws, mundo, estado, registro = [], mesas = [], mapa, filaDados = [], canal = 'mesa', selecionado = null, linhagem = 'medium', aba = 'historia', poder = false, naoLidas = 0, fimPrazo = null, rodadaVista = 0, modoCasa = 'criar', tentativa = 0;
const convite = location.hash.slice(1).toUpperCase().match(/^[A-Z]{5}$/)?.[0];
const guardar = (v) => { for (const a of [sessionStorage, localStorage]) try { v ? a.setItem('afterlife', JSON.stringify(v)) : a.removeItem('afterlife'); } catch {} };
const lerDe = (a) => { try { return JSON.parse(a.getItem('afterlife')); } catch { return null; } };

function avisar(texto) { const a = $('#aviso'); a.textContent = texto; a.classList.add('ver'); clearTimeout(avisar.t); avisar.t = setTimeout(() => a.classList.remove('ver'), 4200); }
function tela(nome) {
  document.body.dataset.tela = nome;
  for (const id of ['intro', 'casa', 'jogo']) $(`#${id}`).hidden = id !== nome;
  $('#som').hidden = nome === 'intro';
}

// ---------- som ----------
function pintarSom() { const b = $('#som'), on = som.tocando(); b.textContent = on ? 'Som ligado' : 'Som desligado'; b.setAttribute('aria-pressed', on); }
let mudo = false, emFilme = true; // a abertura tem trilha própria: a música do jogo só entra depois dela
async function ligarSom() { const ok = await som.ligar().catch(() => false); pintarSom(); return ok; }
$('#som').onclick = async () => { mudo = som.tocando(); if (mudo) { som.desligar(); pintarSom(); } else await ligarSom(); };
// música por padrão: qualquer primeiro toque liga, a menos que a pessoa tenha desligado
for (const ev of ['pointerup', 'keydown']) addEventListener(ev, (e) => { if (!mudo && !emFilme && !som.tocando() && !e.target.closest?.('#som')) ligarSom(); });

// ---------- abertura ----------
// Um filme com a trilha embutida, em pé ou deitado conforme a tela. O último quadro é o logo.
const filme = $('#filme');
async function baixarFilme() {
  let r = await fetch(`filme/abertura-${innerWidth < innerHeight ? 'retrato' : 'paisagem'}.mp4`);
  if (!r.ok) { r = await fetch('filme/abertura-retrato.mp4'); filme.classList.add('inteiro'); }
  if (!r.ok) throw new Error('filme');
  const total = Number(r.headers.get('content-length')) || 0, partes = []; let lido = 0;
  for (const leitor = r.body.getReader(); ;) {
    const { done, value } = await leitor.read(); if (done) break;
    partes.push(value); lido += value.length;
    if (total) $('#espera').style.setProperty('--p', Math.min(1, lido / total));
  }
  filme.src = URL.createObjectURL(new Blob(partes, { type: 'video/mp4' }));
  await new Promise((ok, erro) => { filme.onloadeddata = ok; filme.onerror = erro; filme.load(); setTimeout(ok, 4000); });
}
async function abertura() {
  if (lerDe(sessionStorage) && !convite) return entrarNaCasa(); // recarregou no meio do jogo
  if (parado) return fimDoFilme(true);
  const espera = setTimeout(() => { $('#espera').hidden = false; }, 500);
  try { await baixarFilme(); } catch { return fimDoFilme(true); } finally { clearTimeout(espera); $('#espera').hidden = true; }
  // O navegador só libera som depois de um toque. Se já estiver liberado, começa sozinho.
  if (await rodarFilme()) return;
  $('#portao').hidden = false;
  $('#portao').onclick = async () => { som.preparar(); $('#portao').hidden = true; if (!await rodarFilme()) fimDoFilme(true); };
}
async function rodarFilme() {
  try { await filme.play(); } catch { return false; }
  $('#pular').hidden = false;
  $('#pular').onclick = () => fimDoFilme(true);
  filme.onended = () => fimDoFilme(false);
  return true;
}
function fimDoFilme(pulou) {
  if (pulou) { filme.pause(); filme.hidden = true; $('#intro').classList.add('logo'); }
  emFilme = false; filme.onended = null;
  $('#pular').hidden = $('#espera').hidden = true;
  const entrar = $('#atravessar'); entrar.hidden = false; entrar.focus({ preventScroll: true });
  entrar.onclick = () => { som.sopro(); entrarNaCasa(); };
  ligarSom();
}
function entrarNaCasa() {
  emFilme = false;
  filme.pause(); if (filme.src) URL.revokeObjectURL(filme.src); filme.removeAttribute('src');
  if (convite) modoCasa = 'entrar';
  pintarSom(); tela(estado ? 'jogo' : 'casa'); if (!estado) pintarCasa();
}

// ---------- rede ----------
const pedir = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); else avisar('Sem conexão. Tentando voltar…'); };
function conectar() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => { tentativa = 0; document.body.classList.remove('sem-rede'); const c = lerDe(sessionStorage); if (c && (!convite || c.codigo === convite)) pedir({ t: 'voltar', ...c }); };
  ws.onclose = (e) => {
    if (e.code === 4001) { estado = null; try { sessionStorage.removeItem('afterlife'); } catch {} avisar('Seu personagem foi aberto em outra aba.'); tela('casa'); pintarCasa(); }
    document.body.classList.add('sem-rede'); setTimeout(conectar, Math.min(8000, 600 * 2 ** tentativa++));
  };
  ws.onmessage = ({ data }) => { const m = JSON.parse(data); receber[m.t]?.(m); };
}
const receber = {
  mundo(m) { mundo = m; mesas = m.mesas; if (!estado && document.body.dataset.tela === 'casa') pintarCasa(); },
  mesas(m) { mesas = m.mesas; pintarMesas(); },
  sentou(m) { registro = m.registro; guardar({ codigo: m.codigo, id: m.id, chave: m.chave }); history.replaceState(null, '', `#${m.codigo}`); rodadaVista = 0; estado = null; $('#jogo').replaceChildren(); },
  estado(m) {
    const antes = estado; estado = m.estado;
    fimPrazo = estado.resta != null ? Date.now() + estado.resta : null;
    if (estado.rodada !== rodadaVista) { if (rodadaVista && estado.rodada > 1) som.sino(0.6); rodadaVista = estado.rodada; poder = false; }
    if (antes && estado.fase === 'escolha' && antes.fase !== 'escolha' && document.hidden) document.title = 'Sua vez em Afterlife';
    som.definirTensao(estado.fase === 'lobby' ? 0 : estado.naTorre ? 1 : estado.badaladas / 12);
    if (document.body.dataset.tela !== 'jogo' && document.body.dataset.tela !== 'intro') tela('jogo');
    pintarJogo();
    if (antes && estado.fase !== antes.fase && canal === 'mesa') requestAnimationFrame(mostrarCena);
  },
  registro({ item }) {
    const i = registro.findIndex((e) => e.id === item.id);
    if (i >= 0) { registro[i] = item; $(`[data-item="${item.id}"]`)?.replaceWith(cartao(item)); return; }
    registro.push(item);
    if (item.tipo === 'dado' && !parado) { filaDados.push(item); if (filaDados.length === 1) mostrarDado(); }
    if (item.tipo === 'sussurro') som.sopro();
    if (item.canal !== canal) { if (item.tipo === 'fala') { naoLidas++; pintarCanais(); } return; }
    acrescentar(item);
  },
  perdida() { guardar(null); estado = null; history.replaceState(null, '', location.pathname); avisar('Aquela mesa já não existe.'); if (document.body.dataset.tela !== 'intro') { tela('casa'); pintarCasa(); } },
  erro(m) { avisar(m.texto); },
};
document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = 'Afterlife'; });

// ---------- casa ----------
// Modelos 3D da abertura (CC BY 4.0), alterados.
const CREDITOS = [
  ['Werewolf', 'C-List', 'e9eac2b701e646c5a549d72acc399962'],
  ['Werewolf bust', 'João Lacerda', 'fc71a39d7ace4631a5d7ac4d6cb39903'],
  ['vampire', 'verena boeck', '28f9b79a73fc49ebbfe95f9f4d24ff7b'],
  ['Veiled Vestal (Raffaele Monti)', 'light_heists', 'd4714df6a4a84e2ead5cf99abd5592c4'],
  ['Lisa - Woman Head with BlendShapes', 'skullvez', '7670d1c2742b4188a989f1b3205a628b'],
  ['Bat Animation Fly', 'Zinaida.Kovrova', 'f72642a034744cf5966f29a85eba4d05'],
  ['Human Skull', 'Sergey Egelsky', 'b0251e48e906418ebae34b7f811ca065'],
];
function pintarCasa() {
  if (!mundo) return;
  const v = (id) => $(`#${id}`)?.value ?? '';
  const nome = v('f-nome'), bio = v('f-bio'), titulo = v('f-titulo'), codigo = v('f-codigo') || convite || '';
  const guardada = !lerDe(sessionStorage) && lerDe(localStorage);
  const l = mundo.linhagens[linhagem];
  const enviar = (e) => {
    e.preventDefault();
    const personagem = { nome: v('f-nome'), bio: v('f-bio'), linhagem };
    if (modoCasa === 'criar') pedir({ t: 'criar', personagem, mesa: { titulo: v('f-titulo'), publica: $('#f-publica').checked, ritmo: Number(v('f-ritmo')) } });
    else pedir({ t: 'entrar', codigo: v('f-codigo'), personagem });
  };
  $('#casa').replaceChildren(...so([
    h('header', {}, h('p', { class: 'marca' }, 'Afterlife'), h('p', {}, 'Em Serra Morta, o sino da Matriz voltou a tocar sem corda. Junte de 2 a 6 pessoas, decidam juntos e descubram quem ele está chamando.')),
    guardada && h('button', { class: 'principal', onclick: () => pedir({ t: 'voltar', ...guardada }) }, `Voltar para a mesa ${guardada.codigo}`),
    h('form', { onsubmit: enviar, autocomplete: 'off' },
      h('section', { class: 'quem' },
        h('h2', {}, 'Quem é você nesta cidade?'),
        h('div', { class: 'linhagens', role: 'radiogroup', 'aria-label': 'Linhagem' }, Object.entries(mundo.linhagens).map(([id, x]) =>
          h('button', { type: 'button', role: 'radio', 'aria-checked': String(id === linhagem), id: `lin-${id}`, class: `l-${id}`, onclick: () => { linhagem = id; pintarCasa(); $(`#lin-${id}`).focus(); } }, retrato(id), x.nome))),
        h('div', { class: `ficha l-${linhagem}` },
          h('p', { class: 'fala' }, l.resumo),
          h('dl', {}, Object.entries(l.atributos).map(([a, n]) => h('div', {}, h('dt', {}, mundo.atributos[a]), h('dd', { 'aria-label': `${n} de 4` }, [1, 2, 3, 4].map((i) => h('i', { class: i <= n ? 'on' : '' })))))),
          h('p', {}, h('b', {}, l.poder.nome), ` ${l.poder.texto}`)),
        h('label', {}, 'Nome do personagem', h('input', { id: 'f-nome', maxlength: 24, required: true, minlength: 2, value: nome })),
        h('label', {}, 'O que você esconde? (opcional; o mestre lê, e o grupo vê na sua ficha)', h('textarea', { id: 'f-bio', maxlength: 160, rows: 2, value: bio }))),
      h('section', { class: 'mesa' },
        h('div', { class: 'troca' }, [['criar', 'Abrir uma mesa'], ['entrar', 'Entrar numa mesa']].map(([m, t]) => h('button', { type: 'button', 'aria-pressed': String(modoCasa === m), onclick: () => { modoCasa = m; pintarCasa(); } }, t))),
        modoCasa === 'criar'
          ? [h('label', {}, 'Nome da mesa', h('input', { id: 'f-titulo', maxlength: 40, value: titulo, placeholder: 'A noite dos cinco sobrenomes' })),
            h('label', {}, 'Tempo por rodada', h('select', { id: 'f-ritmo' }, h('option', { value: 120 }, '2 minutos'), h('option', { value: 60 }, '1 minuto'), h('option', { value: 240 }, '4 minutos'), h('option', { value: 0 }, 'Sem relógio'))),
            h('label', { class: 'marcar' }, h('input', { type: 'checkbox', id: 'f-publica', checked: true }), 'Mostrar na lista de mesas abertas'),
            h('button', { class: 'principal' }, 'Abrir a mesa')]
          : [h('label', {}, 'Código da mesa', h('input', { id: 'f-codigo', maxlength: 5, required: true, value: codigo, class: 'codigo', autocapitalize: 'characters' })),
            h('button', { class: 'principal' }, 'Sentar à mesa'), h('h3', {}, 'Mesas abertas'), h('div', { id: 'mesas' })])),
    h('details', { class: 'nota' }, h('summary', {}, 'Créditos da abertura'), h('p', {}, 'Modelos 3D do Sketchfab, sob licença CC BY 4.0, com alterações:'), h('ul', {}, CREDITOS.map(([n, a, i]) => h('li', {}, h('a', { href: `https://sketchfab.com/3d-models/${i}`, target: '_blank', rel: 'noopener' }, n), `, de ${a}`)))),
  ]));
  pintarMesas();
}
function pintarMesas() {
  $('#mesas')?.replaceChildren(...(mesas.length ? mesas.map((m) => h('button', { type: 'button', class: 'mesa-aberta', onclick: () => { $('#f-codigo').value = m.codigo; $('#f-nome').value ? $('#casa form').requestSubmit() : $('#f-nome').focus(); } }, h('b', {}, m.titulo), h('span', {}, `${m.pessoas} de 6`))) : [h('p', {}, 'Nenhuma mesa aberta agora. Abra a primeira.')]));
}

// ---------- jogo ----------
const eu = () => estado.jogadores.find((j) => j.id === estado.eu);
function montarJogo() {
  mapa = criarMapa({ locais: mundo.locais, aoEscolher: (id) => { selecionado = selecionado === id ? null : id; pintarJogo(); } });
  $('#jogo').replaceChildren(
    h('header', { id: 'topo' }),
    h('section', { id: 'painel-mapa', 'aria-label': 'Mapa' }, h('div', { id: 'rolo' }, mapa.svg), h('button', { id: 'ver-tudo', 'aria-pressed': 'false', onclick: verTudo }, 'Ver tudo'), h('div', { id: 'lugar' })),
    h('section', { id: 'painel-historia', 'aria-label': 'História' }, h('div', { id: 'canais' }), h('div', { id: 'conversa', role: 'log' }), h('div', { id: 'vez' }),
      h('form', { id: 'falar', onsubmit: (e) => { e.preventDefault(); const c = $('#texto'); if (c.value.trim()) pedir({ t: 'falar', canal, texto: c.value }); c.value = ''; } },
        h('input', { id: 'texto', maxlength: 500, autocomplete: 'off', 'aria-label': 'Mensagem' }), h('button', {}, 'Enviar'))),
    h('aside', { id: 'painel-grupo', 'aria-label': 'Grupo e pistas' }),
    h('nav', { id: 'abas' }), h('div', { id: 'dado', 'aria-hidden': 'true' }));
  arrastar($('#rolo'));
  repintarConversa();
}
function pintarJogo() {
  if (!mundo || !estado) return;
  if (!$('#topo')) montarJogo();
  const j = estado, meu = eu();
  $('#jogo').dataset.aba = aba; $('#jogo').dataset.fase = j.fase;
  $('#topo').replaceChildren(
    h('div', {}, h('b', {}, j.titulo), h('button', { class: 'discreto', title: 'Copiar convite', onclick: () => navigator.clipboard?.writeText(`${location.origin}${location.pathname}#${j.codigo}`).then(() => avisar('Convite copiado.'), () => avisar(`Código: ${j.codigo}`)) }, `Convite ${j.codigo}`)),
    h('div', { class: 'badaladas', role: 'img', 'aria-label': `${j.badaladas} de ${mundo.limites.badaladas} badaladas` }, Array.from({ length: mundo.limites.badaladas }, (_, i) => h('i', { class: i < j.badaladas ? 'on' : '' }))),
    h('button', { class: 'discreto', onclick: ({ target: b }) => { if (b.dataset.certeza) { pedir({ t: 'sair' }); guardar(null); estado = null; registro = []; history.replaceState(null, '', location.pathname); $('#jogo').replaceChildren(); som.definirTensao(0); tela('casa'); pintarCasa(); } else { b.dataset.certeza = 1; b.textContent = 'Sair mesmo?'; setTimeout(() => { delete b.dataset.certeza; b.textContent = 'Sair'; }, 3000); } } }, 'Sair'));
  mapa.atualizar({ estado, selecionado });
  const vista = `${meu.local}|${aba}`;
  if (vista !== vistaMapa) { vistaMapa = vista; centralizar(); }
  pintarLugar(meu); pintarCanais(); pintarVez(meu); pintarGrupo();
  $('#abas').replaceChildren(...[['mapa', 'Mapa'], ['historia', 'História'], ['grupo', 'Grupo e pistas']].map(([id, t]) => h('button', { 'aria-current': aba === id ? 'page' : null, onclick: () => { aba = id; pintarJogo(); if (id === 'historia') descer(true); } }, t)));
}
function pintarLugar(meu) {
  const id = selecionado, caixa = $('#lugar');
  caixa.hidden = !id;
  if (!id) return;
  const l = mundo.locais[id], achadas = estado.pistas.filter((p) => p.local === id).length;
  const gente = estado.jogadores.filter((j) => j.local === id).map((j) => j.nome).join(', ');
  const pode = estado.fase === 'escolha' && !estado.naTorre && !meu.caido && l.vizinhos.includes(meu.local);
  caixa.replaceChildren(h('button', { class: 'fechar', 'aria-label': 'Fechar', onclick: () => { selecionado = null; pintarJogo(); } }, 'Fechar'), h('h3', {}, l.nome), h('p', {}, l.resumo),
    h('p', { class: 'nota' }, `Pistas encontradas aqui: ${achadas} de 2. ${gente ? `Aqui agora: ${gente}.` : 'Ninguém está aqui.'}`),
    pode ? h('button', { class: 'principal', onclick: () => { pedir({ t: 'agir', acao: { tipo: 'viajar', local: id } }); aba = 'historia'; selecionado = null; } }, 'Ir para cá (usa a rodada)')
      : meu.local === id ? h('p', { class: 'nota' }, 'Você está aqui.') : h('p', { class: 'nota' }, l.vizinhos.includes(meu.local) ? 'Espere sua vez para viajar.' : `Chega-se por: ${l.vizinhos.map((v) => mundo.locais[v].nome).join(', ')}.`));
}
function pintarCanais() {
  $('#canais')?.replaceChildren(...[['mesa', 'Na história'], ['fora', 'Fora do jogo']].map(([id, t]) => h('button', { 'aria-pressed': String(canal === id), onclick: () => { canal = id; naoLidas = 0; repintarConversa(); pintarCanais(); } }, t, id !== canal && naoLidas ? h('span', { class: 'conta' }, String(naoLidas)) : null)));
  const c = $('#texto'); if (c) c.placeholder = canal === 'mesa' ? `Falar como ${eu().nome}` : 'Conversar com o grupo';
}

// ---------- mapa: arrastar e centralizar ----------
let vistaMapa = '';
function centralizar() {
  const r = $('#rolo'); if (!r) return;
  const [x, y] = PONTOS[eu().local], g = mapa.svg.getBoundingClientRect();
  r.scrollTo({ left: (x / 960) * g.width - r.clientWidth / 2, top: (y / 700) * g.height - r.clientHeight / 2, behavior: parado ? 'auto' : 'smooth' });
}
function verTudo() { const t = $('#rolo').classList.toggle('tudo'); $('#ver-tudo').textContent = t ? 'Aproximar' : 'Ver tudo'; $('#ver-tudo').setAttribute('aria-pressed', t); if (!t) centralizar(); }
function arrastar(r) { // no toque, a rolagem nativa já resolve
  let de = null, moveu = false;
  r.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) { de = [e.clientX, e.clientY, r.scrollLeft, r.scrollTop]; moveu = false; } });
  addEventListener('pointermove', (e) => { if (!de) return; const dx = e.clientX - de[0], dy = e.clientY - de[1]; if (Math.hypot(dx, dy) > 5) moveu = true; if (moveu) { r.scrollLeft = de[2] - dx; r.scrollTop = de[3] - dy; } });
  addEventListener('pointerup', () => { de = null; });
  r.addEventListener('click', (e) => { if (moveu) { e.stopPropagation(); moveu = false; } }, true);
}

// ---------- a vez ----------
function pintarVez(meu) {
  const v = $('#vez'), livreAberto = $('#livre')?.open, livreTexto = $('#livre-texto')?.value ?? '', livreAttr = $('#livre-attr')?.value, foco = document.activeElement?.id;
  const dono = estado.anfitriao === estado.eu, nomeDono = estado.jogadores.find((j) => j.id === estado.anfitriao)?.nome;
  if (estado.fase === 'lobby') {
    const n = estado.jogadores.length;
    return v.replaceChildren(h('p', {}, n < 2 ? `Mande o código ${estado.codigo} para o grupo. Faltam pessoas para começar (mínimo 2).` : `${n} de 6 pessoas à mesa.`), dono ? h('button', { class: 'principal', disabled: n < 2, onclick: () => pedir({ t: 'comecar' }) }, 'Começar a noite') : h('p', { class: 'nota' }, `Esperando ${nomeDono} começar.`));
  }
  if (estado.fase === 'fim') return v.replaceChildren(h('p', {}, estado.final?.vitoria ? 'Serra Morta amanheceu.' : 'A névoa ficou com esta noite.'), dono ? h('button', { class: 'principal', onclick: () => { registro = []; pedir({ t: 'recomecar' }); setTimeout(repintarConversa, 150); } }, 'Jogar outra noite') : h('p', { class: 'nota' }, `${nomeDono} pode abrir outra noite.`));
  if (estado.fase === 'narrando') return v.replaceChildren(h('p', { class: 'narrando' }, 'O mestre está escrevendo'));
  if (meu.caido) return v.replaceChildren(h('p', {}, 'Você está sem forças. Na próxima rodada, volta com um pouco mais de sombra.'));

  const faltam = estado.jogadores.filter((j) => j.online && !j.caido && !j.acao).map((j) => j.nome);
  const p = mundo.linhagens[meu.linhagem].poder;
  const agir = (acao) => pedir({ t: 'agir', acao: { ...acao, poder } });
  const botoes = estado.escolhas.map((e, i) => {
    const juntos = estado.jogadores.filter((j) => j.id !== meu.id && j.local === meu.local && j.acao?.indice === i).map((j) => j.nome);
    return h('button', { id: `e-${i}`, class: `escolha${meu.acao?.indice === i ? ' minha' : ''}`, 'aria-pressed': String(meu.acao?.indice === i), onclick: () => agir({ tipo: 'escolha', indice: i }) },
      h('span', {}, e.texto), h('small', {}, `${mundo.atributos[e.atributo]} +${meu.atributos[e.atributo]}, ${DIF[e.dificuldade]}, ${TIPO[e.tipo]}`), juntos.length ? h('small', { class: 'ajuda' }, `Com ${juntos.join(' e ')}: +${2 * juntos.length}`) : null);
  });
  v.replaceChildren(
    h('div', { class: 'estado-vez' }, h('p', {}, meu.acao ? (faltam.length ? `Decidido. Falta: ${faltam.join(', ')}.` : 'Os dados vão rolar.') : 'O que você faz?'), h('span', { id: 'tempo' })),
    h('div', { class: 'escolhas' }, botoes),
    h('div', { class: 'extras' },
      h('label', { class: 'marcar poder', title: p.texto }, h('input', { type: 'checkbox', id: 'usar-poder', checked: poder, disabled: !meu.brasas, onchange: (e) => { poder = e.target.checked; const a = meu.acao; if (a && !a.viajar) agir(a.livre ? { tipo: 'livre', texto: a.texto, atributo: a.atributo } : { tipo: 'escolha', indice: a.indice }); } }), h('span', {}, h('b', {}, p.nome), ` ${p.texto} Restam ${meu.brasas}.`)),
      !estado.naTorre && h('details', { id: 'livre', open: livreAberto }, h('summary', {}, meu.acao?.livre ? `Sua ação: ${meu.acao.texto}` : 'Fazer outra coisa'),
        h('form', { onsubmit: (e) => { e.preventDefault(); agir({ tipo: 'livre', texto: $('#livre-texto').value, atributo: $('#livre-attr').value }); } },
          h('input', { id: 'livre-texto', maxlength: 200, minlength: 4, required: true, value: livreTexto, placeholder: 'Descreva sua ação', 'aria-label': 'Descreva sua ação' }),
          h('select', { id: 'livre-attr', 'aria-label': 'Atributo' }, Object.entries(mundo.atributos).map(([a, n]) => h('option', { value: a, selected: a === livreAttr }, `${n} +${meu.atributos[a]}`))), h('button', {}, 'Tentar')))));
  if (foco && v.querySelector(`#${CSS.escape(foco)}`)) $(`#${CSS.escape(foco)}`).focus({ preventScroll: true });
}
setInterval(() => { const t = $('#tempo'); if (!t) return; const r = fimPrazo ? Math.max(0, Math.ceil((fimPrazo - Date.now()) / 1000)) : null; t.textContent = r == null ? '' : `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; t.classList.toggle('acabando', r != null && r <= 15); }, 250);

// ---------- grupo ----------
function pintarGrupo() {
  const barra = (n, max, c, nome) => h('div', { class: `barra ${c}`, role: 'img', 'aria-label': `${nome} ${n} de ${max}` }, h('span', {}, nome), h('div', {}, h('i', { style: `width:${(n / max) * 100}%` })), h('b', {}, String(n)));
  $('#painel-grupo').replaceChildren(
    h('h2', {}, 'À mesa'),
    ...estado.jogadores.map((j) => h('article', { class: `pessoa l-${j.linhagem}${j.online ? '' : ' fora'}` }, retrato(j.linhagem),
      h('div', {}, h('h3', {}, j.nome, j.id === estado.eu ? ' (você)' : ''), h('p', { class: 'nota' }, `${mundo.linhagens[j.linhagem].nome}. ${!j.online ? 'Fora do ar' : estado.fase === 'escolha' ? (j.caido ? 'Sem forças' : j.acao ? 'Já decidiu' : 'Pensando') : mundo.locais[j.local].nome}`),
        j.bio ? h('p', { class: 'fala' }, j.bio) : null, estado.fase !== 'lobby' ? [barra(j.vida, mundo.limites.vida, 'vida', 'Vida'), barra(j.sombra, mundo.limites.sombra, 'sombra', 'Sombra')] : null))),
    h('h2', {}, `Pistas: ${estado.pistas.length} de ${estado.meta}`),
    estado.pistas.length ? h('ul', { class: 'pistas' }, estado.pistas.map((p) => h('li', {}, h('b', {}, mundo.locais[p.local].nome), p.texto))) : h('p', { class: 'nota' }, `Reúnam ${estado.meta} pistas antes da décima segunda badalada para chegar à torre.`),
    h('p', { class: 'nota' }, estado.mestre === 'ia' ? 'Mestre: inteligência artificial. A história reage ao que vocês escrevem.' : 'Mestre: reserva, com textos prontos. A história não reage ao chat.'));
}

// ---------- conversa ----------
const sinal = (n) => (n > 0 ? `+${n}` : `${n}`);
const efeitoTexto = (e = {}) => [e.vida && `Vida ${sinal(e.vida)}`, e.sombra && `Sombra ${sinal(e.sombra)}`, e.badaladas && `Sino ${sinal(e.badaladas)}`].filter(Boolean).join(', ');
function cartao(e) {
  const paragrafos = (t) => t.split(/\n+/).map((p) => h('p', {}, p));
  const corpo = {
    fala: () => [retrato(e.linhagem), h('div', {}, h('b', {}, e.nome), h('p', {}, e.texto))],
    mestre: () => [h('h4', {}, mundo.locais[e.local]?.nome ?? ''), ...paragrafos(e.texto)],
    desfecho: () => [h('h4', {}, e.vitoria ? 'Amanhece' : 'A noite fica'), ...paragrafos(e.texto)],
    sistema: () => [h('p', {}, e.texto)],
    pista: () => [h('h4', {}, 'Pista encontrada'), h('p', {}, e.texto)],
    sussurro: () => [h('h4', {}, 'Só você ouve'), h('p', {}, e.texto)],
    consequencia: () => [h('p', {}, h('b', {}, `${e.nome}: `), e.texto, ` (${efeitoTexto(e.efeitos)})`)],
    dado: () => [h('div', { class: 'face' }, String(e.dado)), h('div', {}, h('p', {}, h('b', {}, e.nome), ` ${e.texto}`), h('small', {}, `${mundo.atributos[e.atributo]}: ${e.dado} ${e.mod < 0 ? '−' : '+'} ${Math.abs(e.mod)} = ${e.total}, precisava de ${e.cd}${e.poder ? `. ${e.poder}` : ''}`), h('small', { class: 'faixa' }, FAIXAS[e.faixa], efeitoTexto(e.efeitos) ? `. ${efeitoTexto(e.efeitos)}` : ''))],
  }[e.tipo]?.() ?? [];
  const reage = ['fala', 'mestre', 'dado', 'desfecho'].includes(e.tipo);
  return h('article', { class: `item ${e.tipo}${e.linhagem ? ` l-${e.linhagem}` : ''}${e.faixa ? ` f-${e.faixa}` : ''}${e.autor && e.autor === estado?.eu ? ' minha' : ''}`, 'data-item': e.id }, ...corpo,
    reage ? h('div', { class: 'reacoes' }, mundo.reacoes.map((r) => { const q = e.reacoes?.[r] ?? []; return h('button', { class: q.length ? 'tem' : '', 'aria-pressed': String(q.includes(estado?.eu)), onclick: () => pedir({ t: 'reagir', item: e.id, reacao: r }) }, r, q.length ? ` ${q.length}` : ''); })) : null);
}
const pertoDoFim = () => { const c = $('#conversa'); return !c || c.scrollHeight - c.scrollTop - c.clientHeight < 160; };
function descer(forcar) { const c = $('#conversa'); if (c && forcar) c.scrollTop = c.scrollHeight; }
// ao abrir a vez, o painel cresce: volta ao começo da narração do lugar em que se está
function mostrarCena() {
  const c = $('#conversa'); if (!c || !estado) return;
  const ult = registro.findLast((e) => e.tipo === 'desfecho' || (e.tipo === 'mestre' && e.local === eu().local)), el = ult && $(`[data-item="${ult.id}"]`);
  if (el && ['escolha', 'fim'].includes(estado.fase)) c.scrollTo({ top: el.offsetTop - c.offsetTop - 8, behavior: parado ? 'auto' : 'smooth' }); else descer(true);
}
function repintarConversa() { $('#conversa')?.replaceChildren(...registro.filter((e) => e.canal === canal).map(cartao)); descer(true); }
function acrescentar(item) {
  const c = $('#conversa'); if (!c) return;
  const perto = pertoDoFim() || item.autor === estado?.eu, el = cartao(item);
  el.classList.add('nova'); c.append(el);
  // narrações longas: leva ao começo do texto, não ao fim
  if (perto) { if (item.tipo === 'mestre' && el.offsetHeight > c.clientHeight * 0.7) c.scrollTop = el.offsetTop - c.offsetTop - 12; else descer(true); }
}

// ---------- dado ----------
function mostrarDado() {
  const e = filaDados[0], caixa = $('#dado');
  if (!e || !caixa || document.hidden) { filaDados = []; return; }
  som.dado();
  const num = h('b', {}, '…');
  const forma = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  forma.setAttribute('viewBox', '-52 -58 104 116');
  forma.innerHTML = '<path class="d0" d="M0-54L47-27V27L0 54-47 27V-27z"/><path class="d1" d="M0-54L47-27 30 17z M0-54L-47-27-30 17z"/><path class="d2" d="M0 54L47 27 30 17-30 17-47 27z"/><path class="d3" d="M0-54L30 17H-30z"/>';
  const texto = h('p', {}, e.nome);
  caixa.replaceChildren(h('div', { class: `d20 f-${e.faixa}` }, forma, num), texto); caixa.classList.add('ver');
  const rapido = filaDados.length > 2, gira = rapido ? 420 : 800, t0 = performance.now();
  const giro = setInterval(() => { num.textContent = 1 + Math.floor(Math.random() * 20); if (performance.now() - t0 > gira) { clearInterval(giro); num.textContent = e.dado; caixa.firstChild?.classList.add('caiu'); texto.textContent = `${e.nome}: ${FAIXAS[e.faixa]}`; } }, 60);
  setTimeout(() => { filaDados.shift(); caixa.classList.remove('ver'); if (filaDados.length) setTimeout(mostrarDado, 120); }, gira + (rapido ? 500 : 1150));
}

conectar();
abertura();
