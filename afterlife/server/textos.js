// Textos do mestre de reserva. Cada escolha: [texto, atributo, dificuldade, se der certo, se der errado]
export const CENAS = {
  pensao: {
    chegada: ['A pensão cheira a caldo de mandioca e cera. Dona Cida põe um prato a mais na mesa, sem explicar para quem.', 'No corredor de cima, uma porta que ninguém alugou bate devagar, como quem respira.', 'A chaleira apita. Dona Cida só a tira do fogo depois de contar até doze.'],
    escolhas: [
      ['Folhear o livro de hóspedes enquanto Dona Cida serve', 'astucia', 'facil', 'as páginas antigas se abrem no lugar certo, gastas de tanto alguém voltar a elas', 'o livro se fecha com a mão dela em cima. “Curiosidade aqui se paga adiantado.”'],
      ['Perguntar sobre Teodora olhando nos olhos dela', 'vontade', 'medio', 'Dona Cida desvia o olhar para o armário da prataria, e isso já é uma resposta', 'ela responde com tanta calma que só depois você nota que a pergunta sumiu da sua cabeça'],
      ['Entrar no quarto que ninguém alugou', 'corpo', 'medio', 'a fechadura cede; a cama está feita, e ainda quente', 'a porta se fecha às suas costas e o frio leva alguns minutos para soltar você'],
      ['Tocar o prato vazio e escutar', 'oculto', 'medio', 'a louça vibra sob os dedos, e um homem agradece a sopa', 'algo do outro lado da mesa toca você de volta'],
    ],
  },
  matriz: {
    chegada: ['A nave está escura. Lá em cima, o bronze estala, como se esfriasse depois de muito uso.', 'Padre Anselmo varre o mesmo ladrilho há tempo demais. Ele não pergunta por que você veio.', 'Uma das velas do altar queima para baixo. A torre range em resposta.'],
    escolhas: [
      ['Subir a escada da torre no escuro', 'corpo', 'medio', 'você conta os degraus e encontra um a mais, onde não deveria haver parede', 'um degrau some debaixo do seu pé, e a queda é longa o bastante para pensar nela'],
      ['Pressionar Padre Anselmo', 'astucia', 'medio', 'o padre larga a vassoura. “Eu só guardo a chave. Nunca tive coragem de usar.”', 'ele faz o sinal da cruz, mas é para você, não por você'],
      ['Encostar a testa no bronze do sino', 'oculto', 'dificil', 'o metal conta a história inteira em uma única nota', 'a nota entra pelo osso e continua lá dentro'],
      ['Rezar em voz alta até algo responder', 'vontade', 'medio', 'outra voz completa a oração, com as palavras antigas', 'outra voz completa a oração, e erra o final de propósito'],
    ],
  },
  arquivo: {
    chegada: ['As luminárias verdes do arquivo acendem sozinhas, uma por vez, até a mesa de Teodora.', 'O café na mesa dela tem uma película fria. Os óculos estão dobrados sobre uma data.', 'Entre as estantes, um carrinho de livros anda meio metro e para.'],
    escolhas: [
      ['Refazer a última pesquisa de Teodora', 'astucia', 'facil', 'as fichas formam uma sequência, e a sequência tem ritmo de sino', 'você lê a mesma página quatro vezes. Na quarta, ela traz o seu nome'],
      ['Forçar o armário de aço da prefeitura', 'corpo', 'medio', 'a gaveta se abre com um gemido e cheiro de mofo', 'o metal morde a sua mão e fica com um pouco dela'],
      ['Ligar o gravador que ficou sobre a mesa', 'oculto', 'medio', 'debaixo do chiado, alguém bate num tijolo: três vezes, pausa, três vezes', 'a gravação é da sua voz, dizendo coisas que você ainda não disse'],
      ['Ficar no silêncio até entender o que falta', 'vontade', 'medio', 'falta uma pasta, e o pó mostra para que lado ela foi levada', 'o silêncio também estava esperando entender você'],
    ],
  },
  casarao: {
    chegada: ['As janelas foram pregadas por dentro. No salão, a mesa de jantar está posta para cinco famílias.', 'O relógio do casarão anda para trás, com muita educação.', 'Um piano desafinado solta uma tecla no andar de cima. Só uma. Depois espera.'],
    escolhas: [
      ['Examinar o retrato do fundador', 'astucia', 'medio', 'a tinta raspada ainda guarda o relevo de um rosto muito jovem', 'os cinco homens do retrato parecem ter mudado de lugar para ver você melhor'],
      ['Arrancar as tábuas do quarto fechado', 'corpo', 'medio', 'a madeira cede e o quarto solta um suspiro de décadas', 'os pregos estavam ali por um motivo, e um deles encontra a sua palma'],
      ['Sentar na sexta cadeira', 'oculto', 'dificil', 'a sala inteira se vira para ouvir você, como a ele nunca ouviram', 'por um instante, a cidade inteira se esquece de que você existe'],
      ['Ler em voz alta as cartas da família', 'vontade', 'medio', 'sua voz falha na linha certa, a que alguém tentou queimar', 'cada carta termina com um pedido de perdão, e o peso passa para você'],
    ],
  },
  lago: {
    chegada: ['A represa está lisa como vidro preto. Lá embaixo, um telhado; no telhado, uma luz.', 'O barco está amarrado no lado de dentro da água.', 'A névoa caminha sobre o lago com passos curtos, como quem procura uma chave.'],
    escolhas: [
      ['Mergulhar até a capela afundada', 'corpo', 'dificil', 'a porta da capela se abre para dentro, e o ar lá embaixo ainda é de 1893', 'uma mão pequena segura seu tornozelo só o suficiente para assustar'],
      ['Remar em silêncio, seguindo a luz', 'astucia', 'medio', 'a luz para exatamente sobre o que você procurava', 'o remo volta mais leve. A outra metade ficou com alguém'],
      ['Perguntar à água quem mora nela', 'oculto', 'medio', 'os nomes sobem como bolhas, e você decora todos', 'a água pergunta o mesmo a você, e gosta da resposta'],
      ['Encarar o próprio reflexo até ele piscar', 'vontade', 'medio', 'ele pisca primeiro, e aponta', 'ele não pisca. Ele sorri'],
    ],
  },
  mata: {
    chegada: ['As araucárias abrem os braços lá no alto. Aqui embaixo, a trilha pela qual você veio já é outra.', 'Um sino de vaca toca na névoa. Não há vacas nesta serra desde o inverno passado.', 'Pinhões caem em círculo perfeito ao redor de um poço seco.'],
    escolhas: [
      ['Seguir as pegadas antes que a névoa as apague', 'astucia', 'medio', 'as marcas são de sapato urbano, passo firme, sem pressa nem medo', 'as pegadas dão a volta e terminam atrás de você'],
      ['Descer no poço seco', 'corpo', 'dificil', 'no fundo, a pedra é morna, e respira', 'a corda encurta enquanto você desce'],
      ['Bater metal com metal e ver a névoa recuar', 'vontade', 'facil', 'ela recua como bicho, e deixa algo no chão', 'ela recua, toma impulso, e volta'],
      ['Deixar a névoa passar por dentro de você', 'oculto', 'medio', 'por um segundo você enxerga a cidade como ela: cinco luzes e uma porta', 'ela passa, mas esquece um pedaço seu do lado de fora'],
    ],
  },
  estacao: {
    chegada: ['O relógio da plataforma marca a hora certa pela primeira vez em décadas.', 'No banco de espera, uma mala sem dono. A etiqueta ainda está úmida de tinta.', 'Os trilhos vibram. Nenhum trem. Só a vibração, chegando.'],
    escolhas: [
      ['Vasculhar a sala do telégrafo', 'astucia', 'facil', 'debaixo da mesa, um rolo de papel que ninguém teve coragem de mandar', 'o aparelho começa a bater sozinho, e você entende só a palavra “corra”'],
      ['Abrir a mala abandonada', 'corpo', 'medio', 'roupas de criança, um terço, e um papel dobrado em quatro', 'a mala se fecha sobre a sua mão como uma boca paciente'],
      ['Comprar uma passagem no guichê vazio', 'oculto', 'medio', 'o bilhete aparece carimbado, e a data não é de hoje', 'o preço era uma lembrança, e você já não sabe qual'],
      ['Esperar o trem que não existe', 'vontade', 'medio', 'ele passa sem som, e nas janelas estão todos os que o sino levou', 'ele para. A porta se abre bem na sua frente, por tempo demais'],
    ],
  },
  cemiterio: {
    chegada: ['Os cinco mausoléus olham para a cidade. A cova sem nome olha para a torre.', 'Alguém acendeu uma vela nova na cova vazia, e o vento desvia dela.', 'A delegada Iracema Prado fuma encostada no portão. “Abri o caixão”, diz. “Não pergunte.”'],
    escolhas: [
      ['Comparar as datas das lápides', 'astucia', 'facil', 'um morto a cada trinta e três anos, e nenhum deles foi enterrado aqui de verdade', 'a última lápide da fila está em branco, e recém-polida'],
      ['Cavar a cova sem nome', 'corpo', 'medio', 'a pá bate em madeira, e a madeira está arranhada por dentro', 'a terra devolve cada pá que você tira, com juros'],
      ['Chamar quem estiver acordado', 'oculto', 'medio', 'um deles vem, educado, com terra na gola, e aponta a torre', 'todos vêm'],
      ['Convencer a delegada a contar o que viu', 'vontade', 'medio', 'Iracema apaga o cigarro. “Pedras. Encheram o caixão de pedras.”', 'ela ri sem achar graça e anota o seu nome'],
    ],
  },
};

export const GERAIS = [
  ['Recuperar o fôlego e cuidar das feridas', 'vontade', 'facil', 'cura', 'o mundo fica quieto o bastante para doer menos', 'o descanso não vem; a névoa cochicha do outro lado da porta'],
  ['Vigiar a névoa e atrasar o próximo toque', 'astucia', 'medio', 'vigilia', 'você encontra o ritmo dela e, por um momento, segura a badalada no ar', 'você vigia a névoa e só tarde demais percebe que era ela quem vigiava'],
];

export const CUSTOS = {
  carne: ['Mas custa sangue.', 'O corpo paga a conta.', 'Você sai mancando, com a resposta na mão.'],
  alma: ['Mas algo da névoa fica em você.', 'Depois disso, sua sombra demora a acompanhar.', 'Você vai se lembrar disso sempre que fechar os olhos.'],
};

export const DESASTRES = ['Longe dali, o sino toca. Uma vez a mais do que devia.', 'A cidade inteira ouve o sino, e cada um finge que não.'];

export const SUSSURROS = [
  'O Sineiro sabe seu nome. Ele o disse com carinho.',
  'Alguém da mesa vai hesitar na torre. A névoa ainda não decidiu quem.',
  'Você se lembra desta cidade. Só que nunca esteve aqui antes.',
  'Se subir a torre, não olhe para a parede. Olhe para os tijolos.',
  'Há uma voz na névoa que imita a sua. Ela está melhorando.',
  'Teodora deixou um bilhete para você. Está datado de amanhã.',
];

export const ABERTURA = 'Inverno de 2025. Faz três noites que Teodora Vilaça sumiu, e o sino da Matriz, sem corda há décadas, voltou a tocar. A névoa desceu a serra e fechou a estrada. Quem entrou em Serra Morta hoje só sai depois da décima segunda badalada, ou não sai. Vocês se encontram na mesa comprida da Pensão da Dona Cida, cada um com um motivo para estar ali e um para não contar.';

export const FINAL_CENA = 'As peças se encaixam, e a cidade percebe. A névoa empurra todos, rua por rua, até a torre da Matriz. Atrás da parede falsa há um homem muito antigo e muito jovem, com as mãos em carne viva no bronze. Ao lado dele, Teodora segura a corda que não existe. “Ele não aguenta mais”, ela diz. “E eu não vou aguentar muito.” O que vocês fizerem agora será lembrado, ou nunca terá acontecido.';

export const DESFECHOS = {
  quebrar: ['O bronze racha de cima a baixo, e o som que sai não é de sino: é um suspiro de cento e trinta e dois anos. O Sineiro desaba, livre, e a névoa sobe a serra como maré vazante. Pela manhã, Serra Morta vê o próprio céu.', 'O bronze racha, mas a névoa estava esperando exatamente isso. Sem sino, nada a segura. Ela entra pelas janelas, uma casa por vez, sem pressa nenhuma.'],
  nomear: ['“Silvério.” O nome atravessa a torre, e o homem ergue o rosto como quem acorda. Ninguém o dizia desde 1893. Ele solta o bronze, sorri, e a névoa, que também era solidão, se desfaz em chuva fina.', 'O nome sai torto, engolido pela névoa. O Sineiro estende a mão na direção da voz, e não alcança. O sino toca, e agora sabe também o nome de vocês.'],
  trocar: ['Quem subiu no lugar de Teodora segura o bronze e entende: não era preciso força, era preciso companhia. Dividido por todos, o toque dura a noite inteira. Ao amanhecer, o pacto acaba, porque desta vez ninguém ficou só.', 'A troca é aceita. Teodora desce a escada chorando. Lá em cima, a parede começa a se fechar, tijolo por tijolo, por dentro.'],
  fugir: ['Vocês puxam Teodora pela mão e correm. O Sineiro, em seu último gesto, segura a décima segunda badalada no ar até que o último de vocês cruze a porta. A névoa fica para trás. Ele também.', 'Vocês correm bem. A estrada também corre. Ao passar pela terceira vez diante da mesma torre, Teodora para. “Nós nunca saímos”, diz.'],
  noite: ['', 'A décima segunda badalada cai sobre a cidade como uma tampa. As luzes se apagam em ordem alfabética. Na manhã seguinte, a pensão tem hóspedes novos no livro, todos com a letra de vocês, todos com a data de 1893.'],
};
