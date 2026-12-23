// O mundo de Serra Morta: lugares, linhagens, pistas e o segredo da cidade.

export const ATRIBUTOS = {
  corpo: 'Corpo',
  astucia: 'Astúcia',
  vontade: 'Vontade',
  oculto: 'Oculto',
};

export const DIFICULDADES = { facil: 9, medio: 12, dificil: 15 };
export const TIPOS = ['pista', 'cura', 'vigilia'];
export const BADALADAS_MAX = 12;
export const VIDA_MAX = 10;
export const SOMBRA_MAX = 6;
export const PISTAS_POR_GRUPO = { 2: 6, 3: 8, 4: 10, 5: 11, 6: 12 };

export const LINHAGENS = {
  sedenta: {
    nome: 'Vampiro', resumo: 'Morreu uma vez. A fome ficou.',
    atributos: { corpo: 3, astucia: 2, vontade: 0, oculto: 2 },
    poder: { nome: 'Fome antiga', texto: 'Rola dois dados e fica com o maior. Custa 1 de Sombra.' },
  },
  uivante: {
    nome: 'Lobisomem', resumo: 'A lua chama, e o corpo responde.',
    atributos: { corpo: 4, astucia: 1, vontade: 2, oculto: 0 },
    poder: { nome: 'Pele rasgada', texto: 'Soma 6 à rolagem. Custa 1 de Vida.' },
  },
  benzedeira: {
    nome: 'Bruxa', resumo: 'Herdou as rezas que o padre finge não ouvir.',
    atributos: { corpo: 0, astucia: 1, vontade: 3, oculto: 3 },
    poder: { nome: 'Arruda e sal', texto: 'Uma falha sua vira sucesso com custo.' },
  },
  vigia: {
    nome: 'Vigia', resumo: 'A família caça o que anda na neblina há cinco gerações.',
    atributos: { corpo: 3, astucia: 3, vontade: 1, oculto: 0 },
    poder: { nome: 'Guarda alta', texto: 'Ninguém no mesmo lugar perde Vida nesta rodada.' },
  },
  medium: {
    nome: 'Médium', resumo: 'Os mortos falam. O difícil é fazê-los parar.',
    atributos: { corpo: 0, astucia: 2, vontade: 1, oculto: 4 },
    poder: { nome: 'Voz emprestada', texto: 'Se o dado cair em 9 ou menos, rola de novo.' },
  },
  herdeira: {
    nome: 'Duplicata', resumo: 'Alguém tem o seu rosto, e chegou à cidade antes de você.',
    atributos: { corpo: 1, astucia: 4, vontade: 2, oculto: 0 },
    poder: { nome: 'Em dois lugares', texto: 'Quem estiver no mesmo lugar soma 3 à rolagem, você também.' },
  },
};

export const LOCAIS = {
  pensao: { nome: 'Pensão da Dona Cida', resumo: 'Sopa quente, paredes finas e uma dona que conta tudo, menos o que importa.', vizinhos: ['matriz', 'arquivo', 'estacao'] },
  matriz: { nome: 'Igreja Matriz', resumo: 'O sino não tem corda desde 1992. Mesmo assim, tocou.', vizinhos: ['pensao', 'arquivo', 'cemiterio'] },
  arquivo: { nome: 'Arquivo Municipal', resumo: 'O último lugar onde Teodora Vilaça foi vista.', vizinhos: ['pensao', 'matriz', 'casarao'] },
  casarao: { nome: 'Casarão Vilaça', resumo: 'Fortuna de café, janelas pregadas por dentro.', vizinhos: ['arquivo', 'lago'] },
  lago: { nome: 'Espelho d’Água', resumo: 'A represa cobriu o bairro antigo. Em noite calma, dá para ver os telhados.', vizinhos: ['casarao', 'mata', 'estacao'] },
  mata: { nome: 'Mata das Araucárias', resumo: 'As trilhas mudam de lugar quando ninguém olha.', vizinhos: ['lago', 'cemiterio', 'estacao'] },
  estacao: { nome: 'Estação Velha', resumo: 'O último trem passou em 1959. O relógio discorda.', vizinhos: ['pensao', 'lago', 'mata'] },
  cemiterio: { nome: 'Cemitério do Alto', resumo: 'Cinco mausoléus de família e uma cova sem nome.', vizinhos: ['matriz', 'mata'] },
};

export const PISTAS = {
  pensao: [
    'O livro de hóspedes tem a mesma assinatura em 1926, 1959 e 1992: “S., sineiro”.',
    'Dona Cida guarda cinco colheres de prata, uma por família do pacto. A dos Vilaça está preta.',
  ],
  matriz: [
    'Há uma parede falsa na torre, erguida por dentro. Os tijolos têm marcas de unha.',
    'No bronze do sino lê-se: “Enquanto eu tocar, ela não desce”.',
  ],
  arquivo: [
    'Teodora marcou as datas: 1893, 1926, 1959, 1992. Trinta e três anos, sempre no inverno.',
    'A ata de 1893 registra o pagamento de um sineiro que nunca voltou para receber.',
  ],
  casarao: [
    'O retrato do fundador mostra seis homens. O sexto rosto foi raspado.',
    'Uma carta de Teodora: “Ele não quer vingança. Quer que alguém diga o nome dele”.',
  ],
  lago: [
    'Sob a água, o sino da capela antiga ainda balança. Foi fundido junto com o da Matriz.',
    'Uma caixa de lata traz a certidão de batismo de um menino: Silvério, filho de ninguém.',
  ],
  mata: [
    'A névoa nasce de um poço seco, e recua quando ouve metal bater.',
    'Pegadas recentes de mulher sobem a trilha da torre. Nenhuma desce.',
  ],
  estacao: [
    'O telegrama nunca enviado: “Cidade segura. Homem emparedado. Que Deus nos esqueça”.',
    'O relógio da estação para à meia-noite em ponto, na hora em que o sino escolhe alguém.',
  ],
  cemiterio: [
    'A cova sem nome está vazia, e a terra foi mexida por baixo.',
    'Atrás dos cinco mausoléus alguém riscou, muitas vezes, a letra S.',
  ],
};

export const FINAL_ESCOLHAS = [
  { texto: 'Quebrar o sino, custe o que custar', atributo: 'corpo', dificuldade: 'dificil', tipo: 'final', rota: 'quebrar' },
  { texto: 'Dizer em voz alta o nome do Sineiro', atributo: 'oculto', dificuldade: 'dificil', tipo: 'final', rota: 'nomear' },
  { texto: 'Tomar o lugar de Teodora na torre', atributo: 'vontade', dificuldade: 'dificil', tipo: 'final', rota: 'trocar' },
  { texto: 'Soltar Teodora e correr antes da última badalada', atributo: 'astucia', dificuldade: 'dificil', tipo: 'final', rota: 'fugir' },
];

export const SEGREDO = `Em 1893, uma névoa viva descia da serra e levava gente. Cinco famílias fundadoras descobriram que ela recuava ao som do bronze. Contrataram um órfão, Silvério, para tocar o sino a noite inteira, e o emparedaram vivo na torre para que nunca parasse. Ele é o Sineiro. A cada 33 anos (1926, 1959, 1992, 2025) as forças dele acabam e o sino chama alguém para substituí-lo. Teodora Vilaça, arquivista e descendente do fundador, descobriu tudo e subiu a torre por vontade própria, para dizer o nome dele. Está viva, presa, e o tempo acaba na décima segunda badalada. O Sineiro não é um vilão: é uma vítima cansada. A névoa é que tem fome.`;
