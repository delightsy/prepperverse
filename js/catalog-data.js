/* =========================================================
   PREPPERVERSE — conteúdo do catálogo
   art: motivo visual + paleta [fundo profundo, fundo médio, destaque]
   logo: [linha pequena acima, título principal, linha abaixo]
   ========================================================= */
window.PV_DATA = (() => {
  'use strict';

  const RATING = {
    L:  'Livre',
    10: 'Não recomendado para menores de 10 anos',
    12: 'Não recomendado para menores de 12 anos',
    14: 'Não recomendado para menores de 14 anos',
    16: 'Não recomendado para menores de 16 anos',
    18: 'Não recomendado para menores de 18 anos',
  };

  const TITLES = [
    /* ---------------- FILMES ---------------- */
    {
      id: 'chb2', type: 'movie', title: 'Camp Half Blood II',
      hero: { img: 'chb2_hero', live: 'camp', focus: [0.6, 0.45] },
      logo: ['', 'Camp Half Blood', 'II'],
      year: 2026, runtime: 141, rating: 12, ratingWhy: 'Violência fantasiosa, tensão',
      genres: ['Fantasia', 'Ficção científica', 'Drama'], universe: 'halfblood',
      isNew: true, original: true,
      tagline: 'Toda herança cobra a sua parte.',
      synopsis: 'O verão seguinte chega com outros rostos e as mesmas feridas. Uma nova geração herda o Acampamento Meio-Sangue, e com ele as escolhas, as culpas e os silêncios de quem veio antes. Quando uma crise expõe as rachaduras entre os chalés, liderar deixa de ser uma honra e vira um fardo: decidir quem proteger, o que esconder e quanto do passado repetir. Entre intrigas, lealdades testadas e a responsabilidade de manter tudo de pé, crescer pode ser a missão mais arriscada de todas.',
      cast: ['Laura Marcus', 'Julio Peña', 'Tom Holland', 'Charlie Gillespie'],
      quotes: ['Herdamos o acampamento. Ninguém avisou que vinha com as dívidas.', 'Liderar é escolher quem você vai decepcionar primeiro.', 'Os erros dos nossos pais não acabaram. Só mudaram de dono.'],
      art: { motif: 'olympus', variant: 'storm', c: ['#070d24', '#33195a', '#f5b942'] },
    },
    {
      id: 'chb', type: 'movie', title: 'Camp Half Blood',
      logo: ['', 'Camp Half Blood', ''],
      year: 2024, runtime: 128, rating: 12, ratingWhy: 'Violência fantasiosa',
      genres: ['Fantasia', 'Aventura'], universe: 'halfblood', original: true,
      tagline: 'Todo mito começa com uma criança esquecida.',
      synopsis: 'Ninguém escolhe ser filho de um deus. Quando monstros saídos dos mitos gregos começam a caçá-los, um grupo de adolescentes encontra abrigo num acampamento escondido em Long Island, onde se treina com espadas, se disputa a captura da bandeira e se aprende a conviver com uma pergunta: por que nossos pais divinos nunca vieram nos buscar?',
      cast: ['Manu Rios', 'Sadie Soverall', 'Maddie Phillips', 'Tyler Lawrence Gray', 'Amandla Stenberg'],
      quotes: ['Bem-vindos ao único lugar do mundo onde ser estranho é o mínimo.', 'Eles nos chamam de meio-sangue. Como se metade de nós não importasse.', 'O fogo do acampamento só apaga quando alguém desiste.'],
      art: { motif: 'olympus', variant: 'camp', c: ['#04162b', '#0d3a5c', '#ff8a2a'] },
    },
    {
      id: 'melicut', type: 'movie', title: 'Sons of the Prophecy',
      logo: ['', 'Sons of the Prophecy', ''],
      year: 2026, runtime: 136, rating: 16, ratingWhy: 'Violência, conteúdo perturbador',
      genres: ['Terror folclórico', 'Fantasia sombria', 'Mistério'], universe: 'halfblood', original: true,
      tagline: 'A profecia não pediu heróis.',
      synopsis: 'Eles cresceram ouvindo que eram filhos de deuses. Agora adultos, quebrados e cansados demais para acreditar em profecias, um grupo de semideuses é convocado para uma missão que nenhum deles entende, numa região rural onde os moradores ainda deixam oferendas na beira da estrada. Entre ritos esquecidos, um culto que sabe mais do que deveria e presságios cada vez mais sangrentos, eles começam a suspeitar que não foram escolhidos para salvar ninguém. Foram escolhidos para ser a oferenda.',
      cast: ['Amber Midthunder'],
      quotes: ['Ninguém aqui é herói. Somos só os que sobraram.', 'Os deuses não respondem. Mas alguma coisa nesta floresta, sim.', 'Se a profecia fala de nós, por que ela soa como um aviso?'],
      art: { motif: 'folk', c: ['#0b0a07', '#2c2a1c', '#d9b45a'] },
    },
    {
      id: 'hh', type: 'movie', title: 'Higgins Haven',
      logo: ['', 'Higgins Haven', ''],
      year: 2025, runtime: 112, rating: 18, ratingWhy: 'Violência extrema',
      genres: ['Terror', 'Slasher', 'Suspense'], universe: 'higgins', original: true,
      tagline: 'Alguns lugares não esquecem quem você foi.',
      synopsis: 'Cinco amigos alugam a velha casa às margens do lago Higgins para um último fim de semana antes que a vida adulta os separe. O refúgio, porém, guarda uma memória que nenhum deles quer encarar e, à medida que os corpos aparecem, fica claro que o assassino conhece cada segredo que eles trouxeram na mala. Fugir da floresta é possível. Fugir de si mesmo, não.',
      cast: ['Madelyn Cline', 'Savannah Lee Smith', 'Taylor Momsen', 'Rudy Pankow', 'Cha Eun-woo'],
      quotes: ['Você também ouviu isso vindo do lago?', 'A gente jurou nunca mais voltar aqui.', 'Ele não está atrás de nós. Está atrás do que a gente fez.'],
      art: { motif: 'lake', variant: 'night', c: ['#03080c', '#122429', '#c3262f'] },
    },
    {
      id: 'crimson', type: 'movie', title: 'Crimson Circle',
      logo: ['', 'Crimson Circle', ''],
      year: 2025, runtime: 124, rating: 16, ratingWhy: 'Violência, conteúdo perturbador',
      genres: ['Fantasia sombria', 'Sobrenatural', 'Suspense'], universe: 'terror', partner: 'DC',
      tagline: 'Todo poder cobra seu preço em vermelho.',
      synopsis: 'Numa cidade portuária coberta de névoa, um coven mantém há séculos um pacto escrito em sangue: a cada geração, um herdeiro é oferecido ao círculo. Quando a bruxa mais jovem se recusa a cumprir o ritual, desperta um poder que nem as mais antigas sabem nomear, e o círculo que as protegia passa a caçá-la.',
      cast: ['Anya Taylor-Joy'],
      quotes: ['O círculo não perdoa. O círculo lembra.', 'Elas me ensinaram a obedecer. O sangue me ensinou o resto.', 'Se eu quebrar o pacto, quebro todas nós.'],
      art: { motif: 'sigil', c: ['#110209', '#3d0817', '#ff3355'] },
    },
    {
      id: 'got5', type: 'movie', title: 'Game of Thrones: Tales of Five Kings',
      hero: { img: 'got5_live', live: 'dragon', focus: [0.5, 0.4] },
      logo: ['Game of Thrones', 'Tales of Five Kings', ''],
      year: 2026, runtime: 164, rating: 16, ratingWhy: 'Violência, sexo, linguagem imprópria',
      genres: ['Fantasia épica', 'Drama', 'Guerra'], universe: 'westeros',
      tagline: 'Dois irmãos. Um trono. Sete reinos divididos.',
      synopsis: 'Baelor Targaryen é o rei por direito. Para seu irmão, Maegor, é um rei ilegítimo, fraco e despreparado para segurar os Sete Reinos, e Maegor está disposto a provar isso com fogo. Dividindo o mesmo sangue, a mesma casa e o mesmo reino, os dois arrastam Westeros para uma disputa em que cada juramento tem dois lados, cada lorde escolhe um irmão e o trono de ferro se torna o prêmio de uma guerra de família.',
      cast: ['Daniel Sharman', 'Deva Cassel', 'Arnas Fedaravičius'],
      quotes: ['Você herdou a coroa, Baelor. Eu herdei a vontade.', 'Um trono não reconhece irmãos.', 'Os Sete Reinos não cabem em duas mãos.'],
      art: { motif: 'crown', c: ['#09090c', '#2a2930', '#c9a45c'] },
    },
    {
      id: 'odessa', type: 'movie', title: 'Project Odessa',
      logo: ['', 'Project Odessa', ''],
      year: 2026, runtime: 118, rating: 14, ratingWhy: 'Violência, tensão',
      genres: ['Ficção científica', 'Suspense', 'Mistério'], universe: 'odessa', original: true,
      tagline: 'Eles não querem curar você. Querem ver até onde você vai.',
      synopsis: 'Crianças com habilidades incomuns desaparecem de casa e acordam em Odessa, um complexo subterrâneo onde cientistas sem rosto medem os limites da mente humana. Para fugir, elas precisam confiar umas nas outras e em poderes que crescem mais rápido do que conseguem controlar. Do lado de fora, ninguém está procurando por elas.',
      cast: ['Mckenna Grace', 'Clara Stack', 'Diesel La Torraca', 'Mason Thames', 'Sophia Lillis'],
      quotes: ['Sujeito sete, responda: você sente quando eles mentem?', 'Se a porta não abre, a gente abre por dentro da cabeça.', 'Eles contam a gente por números. Eu sei o nome de todo mundo.'],
      art: { motif: 'lab', c: ['#03111a', '#06303b', '#5ef2e5'] },
    },
    {
      id: 'hotel', type: 'movie', title: 'Hotel',
      logo: ['', 'Hotel', ''],
      year: 2026, runtime: 116, rating: 14, ratingWhy: 'Temas sensíveis, linguagem imprópria',
      genres: ['Suspense psicológico', 'Mistério', 'Drama'], universe: 'originais', original: true,
      tagline: 'Check-in obrigatório. Check-out indisponível.',
      synopsis: 'Onde eles estão? Por que estão lá? Um grupo de adultos disfuncionais acorda em quartos de um hotel art déco impecável, sem lembrar como chegou. O concierge sorri, o café está sempre servido e toda porta de saída leva de volta ao mesmo saguão. Entre jantares tensos e confissões forçadas, eles começam a desconfiar de que estão sendo observados, e avaliados.',
      cast: ['Paris Hilton', 'Sophie Thatcher', 'Timothée Chalamet', 'Sofia Carson'],
      quotes: ['Sua estadia foi estendida por tempo indeterminado.', 'Ninguém aqui é hóspede. A gente é a atração.', 'O quarto sete estava vazio ontem. Hoje tem alguém lá dentro.'],
      art: { motif: 'deco', c: ['#0d1c17', '#1b392e', '#e7c77a'] },
    },

    /* ---------------- SÉRIES ---------------- */
    {
      id: 'possession', type: 'series', title: 'Possession',
      logo: ['', 'Possession', ''],
      year: 2025, seasons: 1, rating: 18, ratingWhy: 'Violência, conteúdo perturbador',
      genres: ['Terror', 'Sobrenatural', 'Drama'], universe: 'terror', original: true,
      tagline: 'Não é o filho deles que responde.',
      synopsis: 'Numa fazenda isolada, uma família percebe que o filho já não é o mesmo. Primeiro, os silêncios; depois, as palavras numa língua que ninguém ensinou, os animais que fogem quando ele passa e as noites em que a casa inteira parece prender a respiração. Desesperados, eles chamam a igreja, só para descobrir que aquilo que os assola está muito além do que a fé, ou a consciência humana, consegue alcançar.',
      cast: ['Wolfgang Novogratz', 'Henry Cavill', 'Emily Blunt', 'Nicholas Alexander Chavez', 'Christian Serratos', 'Violet Brinson', 'Sydney Sweeney'],
      quotes: ['Mãe, ele disse que morava aqui antes da gente.', 'Não é o vento. O vento não chama ninguém pelo nome.', 'Essa terra foi comprada. Nunca foi vendida.'],
      episodes: [
        ['O leite azedo', 'Os animais pressentem antes da família.'],
        ['Frequência', 'O rádio da cozinha sintoniza uma voz que não deveria existir.'],
        ['O que ele desenha', 'O menino apresenta um amigo que ninguém mais consegue ver.'],
        ['Colheita', 'Um vizinho insiste para que vendam a terra. Rápido.'],
        ['Água benta', 'A família chama a igreja. O padre não passa da porteira.'],
        ['Além de nós', 'O que habita a casa não cabe em nenhuma oração.'],
      ],
      art: { motif: 'farm', c: ['#0a110b', '#3a4628', '#d8e07a'] },
    },
    {
      id: 'melody', type: 'series', title: 'Melody of the Forest',
      logo: ['', 'Melody', 'of the Forest'],
      year: 2026, seasons: 1, rating: 16, ratingWhy: 'Violência, tensão',
      genres: ['Terror', 'Suspense', 'Mistério'], universe: 'terror', original: true,
      tagline: 'Quem escuta até o fim não volta igual.',
      synopsis: 'Uma viagem de carro entre amigos termina numa trilha que não aparece no GPS. Na floresta, uma melodia antiga ecoa entre as árvores sempre à mesma hora, e quem a escuta por inteiro nunca mais volta o mesmo. Um terror sobre culpa, amizade e o som que existe entre um silêncio e outro.',
      cast: ['David Corenswet', 'Kristen Stewart', 'Sydney Sweeney', 'Bill Skarsgård', 'Carson MacCormac'],
      quotes: ['Vocês estão ouvindo? Ela começou de novo.', 'Não cantem junto. Por favor, não cantem junto.', 'A floresta não está em silêncio. Ela está esperando.'],
      episodes: [
        ['Fora do mapa', 'O atalho prometia economizar duas horas.'],
        ['A primeira nota', 'Às 3h17, a floresta começa a cantar.'],
        ['Eco', 'Um deles responde à melodia, e algo responde de volta.'],
        ['Partitura', 'Um diário antigo revela quem compôs a canção.'],
        ['Silêncio', 'Para sobreviver, eles precisam parar de ouvir uns aos outros.'],
        ['Coda', 'Toda música termina. A questão é quem ainda estará lá.'],
      ],
      art: { motif: 'forest', c: ['#05130e', '#0f3227', '#9ef0c8'] },
    },
    {
      id: 'scream', type: 'series', title: 'Scream',
      logo: ['', 'Scream', ''],
      year: 2025, seasons: 1, rating: 18, ratingWhy: 'Violência extrema',
      genres: ['Terror', 'Slasher', 'Mistério'], universe: 'terror',
      tagline: 'Atenda. Ele já sabe onde você está.',
      synopsis: 'Um homicídio brutal numa cidade universitária desperta um assassino mascarado que telefona para as vítimas antes de atacar. Para sobreviver, um grupo de jovens precisa descobrir quem está por trás da máscara, sabendo que as regras dos filmes de terror talvez sejam a única coisa que ainda funciona.',
      cast: ['Margaret Qualley', 'Mikey Madison', 'Lorenzo Zurzolo', 'Lola Tung'],
      quotes: ['Qual é o seu filme de terror favorito?', 'Regra número um: nunca diga "eu já volto".', 'Todo mundo é suspeito. Inclusive você.'],
      episodes: [
        ['Quem está falando?', 'Uma ligação, uma pergunta e a primeira vítima.'],
        ['Regra número um', 'O grupo cria um manual de sobrevivência.'],
        ['Suspeitos', 'Cada álibi abre um buraco novo.'],
        ['Corte final', 'Uma festa no campus vira armadilha.'],
        ['Sem sinal', 'A cidade inteira fica sem telefone, menos ele.'],
        ['Desmascarado', 'A verdade estava na primeira cena.'],
      ],
      art: { motif: 'slash', c: ['#0a0a0b', '#1b1b1f', '#e01b2f'] },
    },
    {
      id: 'runeterra', type: 'series', title: 'Runeterra',
      logo: ['', 'Runeterra', 'A Dinastia de Noxus'],
      year: 2026, seasons: 1, rating: 14, ratingWhy: 'Violência',
      genres: ['Animação', 'Fantasia épica', 'Ação'], universe: 'runeterra', original: true,
      tagline: 'Em Noxus, a força é a única herança.',
      synopsis: 'Sob o estandarte de Noxus, um império que acredita que o poder é a única virtude, três herdeiros disputam o trono de uma dinastia erguida sobre conquistas. Entre arenas, conselhos de guerra e magias proibidas, eles aprendem que governar Noxus é, antes de tudo, sobreviver a ela.',
      cast: ['Elenco de vozes original'],
      quotes: ['Noxus não pergunta de onde você veio. Pergunta o que você venceu.', 'Um império não se herda. Se toma.', 'Fraqueza é a única traição que Noxus não perdoa.'],
      episodes: [
        ['A força é tudo', 'O imperador cai, e a sucessão começa na arena.'],
        ['Arena de sangue', 'O primeiro herdeiro prova seu valor diante da multidão.'],
        ['O Conselho Trifário', 'Política em Noxus é guerra com outro nome.'],
        ['Magia proibida', 'Uma aliança com a Rosa Negra cobra seu preço.'],
        ['Herdeiros', 'Irmãos de sangue, rivais por escolha.'],
        ['Coroa de ferro', 'Só um sai do salão do trono.'],
      ],
      art: { motif: 'noxus', c: ['#0c0305', '#390a10', '#e2452f'] },
    },
    {
      id: 'cassino', type: 'series', title: 'Cassino',
      logo: ['', 'Cassino', ''],
      year: 2025, seasons: 1, rating: 16, ratingWhy: 'Violência, drogas, linguagem imprópria',
      genres: ['Drama', 'Crime', 'Suspense'], universe: 'originais', original: true,
      tagline: 'A casa sempre cobra.',
      synopsis: 'Numa cidade onde as luzes nunca se apagam, uma crupiê ambiciosa e a herdeira de um império do jogo travam uma guerra silenciosa pelo controle do Cassino Imperial. Entre fichas marcadas, dívidas impagáveis e políticos comprados, cada aposta tem um preço, e a máfia nunca esquece um calote.',
      cast: ['Eiza González', 'Alinne Moraes'],
      quotes: ['Aqui ninguém ganha. Alguns só perdem mais devagar.', 'Toda ficha nesta mesa tem um dono. E não é você.', 'Aposte o que quiser. Só não aposte em mim.'],
      episodes: [
        ['A casa sempre ganha', 'Uma noite de recorde termina com um corpo no estacionamento.'],
        ['All-in', 'Uma aposta impossível muda o dono da mesa principal.'],
        ['Fichas marcadas', 'Alguém está lavando dinheiro pelas roletas.'],
        ['Lavagem', 'O prefeito tem uma dívida, e o cassino tem a lista.'],
        ['Blefe', 'Duas mulheres, uma mesa e nenhuma carta à vista.'],
        ['Roleta-russa', 'A última rodada não aceita desistências.'],
      ],
      art: { motif: 'roulette', c: ['#03120b', '#0c3a24', '#e8c35b'] },
    },
    {
      id: 'exit51', type: 'series', title: 'Exit 51',
      logo: ['', 'Exit 51', ''],
      year: 2024, seasons: 1, rating: 14, ratingWhy: 'Tensão, temas sensíveis',
      genres: ['Ficção científica', 'Mistério', 'Suspense'], universe: 'originais',
      leaving: '2026-12-31',
      tagline: 'A pesquisa nunca foi sobre o deserto.',
      synopsis: 'Uma turma de estudantes parte para uma pesquisa de campo no deserto, na altura da saída 51 da rodovia. Os instrumentos falham, os dias se repetem e as anotações começam a aparecer escritas com a letra deles mesmos. Aos poucos, eles entendem que a amostra sob análise são eles.',
      cast: ['Lisa', 'Calam Lynch', 'Becky G'],
      quotes: ['Essa é a minha letra. Mas eu não escrevi isso.', 'Hoje é terça. Ontem também foi.', 'Quem está fazendo a pesquisa, afinal?'],
      episodes: [
        ['Saída 51', 'A van para onde o mapa termina.'],
        ['Leituras erradas', 'Os sensores registram sete pessoas. Eles são seis.'],
        ['Déjà-vu', 'O mesmo dia, com uma diferença pequena e terrível.'],
        ['Caderno de campo', 'As anotações chegam antes dos acontecimentos.'],
        ['Amostra', 'Alguém do grupo sabia desde o começo.'],
        ['Controle', 'Do outro lado do vidro, alguém toma notas.'],
      ],
      art: { motif: 'desert', c: ['#190c06', '#7a3412', '#ffb35c'] },
    },
    {
      id: 'ahs', type: 'series', title: 'American Horror Story: Witchcraft',
      logo: ['American Horror Story', 'Witchcraft', ''],
      year: 2026, seasons: 1, rating: 16, ratingWhy: 'Violência, temas sensíveis, conteúdo sexual',
      genres: ['Terror', 'Sobrenatural', 'Drama'], universe: 'terror', original: true, isNew: true,
      tagline: 'Só pode haver uma Suprema.',
      connection: 'Do universo de American Horror Story. Um crossover com Moonchildrens, parceria com a FX, não está descartado.',
      synopsis: 'Uma nova leva de bruxas chega à Academia Robichaux, em Nova Orleans, no ano em que os sinais anunciam o surgimento de uma nova Suprema. Enquanto o conselho tenta descobrir quem carrega o dom, a rivalidade entre as alunas ferve, e os poderes das jovens bruxas ficam mais fortes, mais sedutores e cada vez mais nocivos. Em Robichaux, coroar uma Suprema sempre exigiu um funeral.',
      cast: ['Gabbriette', 'Eva Green', 'Mikey Madison', 'Charli XCX', 'Milly Alcock', 'Clara Moneke'],
      quotes: ['Uma Suprema não pede licença. Ela sobrevive.', 'Toda bruxa nesta casa quer a coroa. Nenhuma quer o preço.', 'O poder está crescendo, e ninguém aqui sabe como desligá-lo.'],
      episodes: [
        ['Sangue novo', 'Seis garotas atravessam os portões de Robichaux. Nem todas sairão.'],
        ['Os sinais', 'A Suprema atual adoece, e as velas da academia se acendem sozinhas.'],
        ['Transmutação', 'Uma aluna desaparece no meio da aula e reaparece onde não deveria.'],
        ['Vexação', 'Um feitiço de rivalidade sai do controle durante o baile de inverno.'],
        ['Descida', 'Para provar seu valor, uma delas precisa voltar do mundo dos mortos.'],
        ['A coroação', 'O conselho escolhe. O poder discorda.'],
      ],
      art: { motif: 'witch', c: ['#07060c', '#1f1430', '#b79cff'] },
    },
    {
      id: 'cursedfate', type: 'series', title: 'Cursed Fate',
      logo: ['', 'Cursed Fate', ''],
      year: 2026, seasons: 1, rating: 18, ratingWhy: 'Violência extrema, terror intenso',
      genres: ['Terror', 'Slasher', 'Sobrenatural'], universe: 'terror', original: true, isNew: true,
      tagline: 'A carta já foi tirada.',
      synopsis: 'Numa noite qualquer, um grupo de amigos abre as cartas de um tarô antigo encontrado num brechó, só por diversão. Na manhã seguinte, a primeira carta se cumpre. Agora os Arcanos, distorcidos, famintos e impossíveis de enganar, caçam cada um deles na ordem em que foram tirados. Um slasher sobrenatural em que o destino já está na mesa, e embaralhar de novo não é uma opção.',
      cast: ['Olivia Cooke', 'Wolfgang Novogratz', 'Jamie Chung', 'Michelle Trachtenberg'],
      memoriam: { 'Michelle Trachtenberg': '1985–2025' },
      quotes: ['Não é um jogo se as cartas sabem o seu nome.', 'A Torre caiu. Quem é o próximo?', 'Você não escolhe a carta. A carta escolhe você.'],
      episodes: [
        ['A tiragem', 'Seis amigos, seis cartas e uma vela que se recusa a apagar.'],
      ],
      locked: 5,
      art: { motif: 'tarot', c: ['#08060d', '#241532', '#e0b65c'] },
    },
    {
      id: 'elite', type: 'series', title: 'Elite: New Class',
      logo: ['Elite', 'New Class', ''],
      year: 2026, seasons: 1, rating: 18, ratingWhy: 'Sexo, drogas, violência',
      genres: ['Drama', 'Suspense', 'Mistério'], universe: 'originais', partner: 'Netflix', isNew: true,
      tagline: 'Todo mundo tem um segredo. Alguém tem um corpo.',
      synopsis: 'Uma nova turma chega ao colégio mais exclusivo do país, e com ela os segredos que o dinheiro sempre conseguiu esconder. Entre festas que terminam tarde demais, relações proibidas e alianças que mudam a cada intervalo, uma morte na noite de boas-vindas coloca todos sob suspeita. Ninguém ali é inocente; só está bem-vestido.',
      cast: ['Ben Hardy', 'Alexa Demie', 'Sabrina Carpenter', 'Manu Rios'],
      quotes: ['Aqui ninguém pergunta quanto custa. Pergunta quem paga.', 'Um segredo dura até a próxima festa.', 'Ela não morreu na piscina. Foi levada até lá.'],
      episodes: [
        ['Boas-vindas', 'A festa de abertura termina com sirenes e uma vaga a menos na turma.'],
        ['Uniforme', 'Todos parecem iguais de gravata. Ninguém é.'],
        ['Festa privada', 'Um convite anônimo leva os novatos a uma casa sem endereço.'],
        ['Álibi', 'Três versões da mesma noite, e nenhuma bate.'],
        ['Exposto', 'Um vídeo vaza no grupo da escola e derruba a primeira máscara.'],
        ['Formatura', 'A verdade sobe ao palco antes do diploma.'],
      ],
      art: { motif: 'school', c: ['#03070f', '#0b1f33', '#ff3d6e'] },
    },
    {
      id: 'moonchildrens', type: 'series', title: 'Moonchildrens',
      logo: ['American Horror Story', 'Moonchildrens', ''],
      year: 2026, seasons: 1, rating: 16, ratingWhy: 'Violência, temas sensíveis, conteúdo perturbador',
      genres: ['Terror', 'Ocultismo', 'Drama'], universe: 'terror', partner: 'FX', isNew: true,
      tagline: 'A lua sempre responde. E sempre cobra.',
      synopsis: 'Num vilarejo litorâneo onde a maré parece obedecer a um calendário antigo, um coven nada convencional cultua uma deusa da lua que mais ninguém lembra. Elas dançam descalças na areia nas noites de lua cheia, guardam o próprio sangue em potes de vidro e não tomam nenhuma decisão sem consultar o reflexo da lua na água. Quando os sinais indicam que a deusa está prestes a responder, o coven precisa descobrir até onde vai a sua devoção.',
      connection: 'Do universo de American Horror Story. Um crossover com American Horror Story: Witchcraft, da Excalibur, não está descartado.',
      cast: ['Maggie Lindemann', 'Mia Goth', 'Madison Beer', 'Tyla'],
      quotes: ['Ela não é uma lenda. Ela só estava dormindo.', 'Toda maré leva alguma coisa. Esta vai levar uma de nós.', 'Não reze para a lua. Ofereça.'],
      episodes: [
        ['Lua nova', 'Uma forasteira chega ao vilarejo na noite em que a maré não sobe.'],
        ['Maré baixa', 'O coven a convida para a primeira dança na areia.'],
        ['Os potes de vidro', 'Cada irmã guarda um pedaço de si. Uma delas guarda de outra pessoa.'],
        ['Eclipse', 'Por uma noite, a deusa fica em silêncio, e o coven entra em pânico.'],
        ['A visita', 'Uma bruxa de Nova Orleans aparece perguntando pela lua.'],
        ['Lua cheia', 'A deusa responde. Ninguém estava pronta para a resposta.'],
      ],
      art: { motif: 'mooncult', c: ['#04060d', '#141a33', '#cfd8ff'] },
    },
    {
      id: 'genv', type: 'series', title: 'Gen V: Sentinels of Liberty',
      logo: ['Gen V', 'Sentinels of Liberty', ''],
      year: 2026, seasons: 2, rating: 18, ratingWhy: 'Violência extrema, sexo, drogas, linguagem imprópria',
      genres: ['Super-heróis', 'Ação', 'Drama', 'Sátira'], universe: 'originais', partner: 'Prime', isNew: true, newSeason: true,
      tagline: 'Heróis se formam. Estrelas são fabricadas.',
      synopsis: 'Na Universidade Godolkin, onde a Vought forma a próxima geração de super-heróis, um grupo de superes promissores disputa cada holofote, cada ranking e cada contrato. Ser herói ali não é só salvar pessoas: é ser escolhido. E quanto mais perto do topo eles chegam, mais entendem a promessa que vem junto com a fama: para quem vence, não existe limite algum.',
      connection: 'Do universo de The Boys.',
      cast: ['Rudy Pankow', 'Jessica Alexander', 'Chico Lachowski', 'Esme Creed-Miles', 'Nuno Gallego', 'Dove Cameron'],
      quotes: ['Aqui ninguém quer salvar o mundo. Querem ser vistos salvando.', 'Sorria. A Vought está filmando.', 'Herói é quem a gente decide que é herói.'],
      episodes: [
        ['Calouros', 'A Godolkin abre as portas para a turma mais promissora em anos, e para as câmeras da Vought.'],
        ['Ranking', 'Um placar público decide quem vale um contrato. E quem vira nota de rodapé.'],
        ['Ensaio fotográfico', 'Cinco alunos posam como equipe antes de saber se confiam uns nos outros.'],
        ['Sem limites', 'Uma missão sem roteiro mostra até onde cada um está disposto a ir.'],
        ['Coletiva', 'A versão oficial chega antes da verdade.'],
        ['Sentinelas da Liberdade', 'A estreia da equipe tem plateia, patrocínio e um preço.'],
      ],
      art: { motif: 'supes', c: ['#05070f', '#16233f', '#ffc83d'] },
      // a 2ª temporada troca sinopse, capa e episódios no modal
      moreSeasons: [
        {
          tagline: 'Cinco viraram equipe. Agora são sete.',
          synopsis: 'Depois de ascenderem como Sentinelas da Liberdade, Maurício, Evelyn, Greg, Poly e Savage Girl se deparam com uma exigência da Vought: inserir dois novos superes na equipe, queiram eles ou não. E logo vão perceber que os novos colegas têm opiniões bastante pessoais sobre o que significa ser um super-herói.',
          quotes: ['Ninguém pediu a nossa opinião. Nunca pedem.', 'Você chama isso de heroísmo. Eu chamo de marketing.', 'Respira. As cores param depois de um tempo.'],
          episodes: [
            ['Alucinógeno', 'Os dois novos integrantes chegam com câmeras atrás e convicções próprias. A primeira missão juntos sai do controle, e da realidade.'],
          ],
          art: { motif: 'supes2', c: ['#06030d', '#1b0c2e', '#4db8ff'] },
        },
      ],
    },
  ];

  const SOON = [
    { id: 'chbxmas', title: 'Camp Half Blood: A Christmas Tale', logo: ['', 'Camp Half Blood', 'A Christmas Tale'], type: 'movie', date: '2026-12-20', universe: 'halfblood', genres: ['Fantasia', 'Família'],
      blurb: 'O Olimpo fecha para as festas, o acampamento fica coberto de neve e alguém deixa embaixo da árvore um presente que nunca deveria ter sido aberto.',
      art: { motif: 'olympus', variant: 'snow', c: ['#06192a', '#0e3b39', '#ffd56b'] } },
    { id: 'hhwinter', title: 'Higgins Haven: The Winter Chapter', logo: ['Higgins Haven', 'The Winter Chapter', ''], type: 'movie', date: '2027-01-16', universe: 'higgins', genres: ['Terror', 'Slasher'],
      blurb: 'Outro grupo de amigos, uma cabana isolada nas montanhas Apalaches e uma nevasca que fecha todas as estradas. The Winter Chapter não continua a história do primeiro filme: traz novas vítimas, um novo inverno e a mesma violência sem piedade que tornou Higgins Haven uma lenda. Desta vez, o sangue congela antes de chegar ao chão.',
      art: { motif: 'lake', variant: 'winter', c: ['#040e18', '#183150', '#cfe8ff'] } },
    { id: 'targaryen', title: 'Game of Thrones: Targaryen Dynasty', logo: ['Game of Thrones', 'Targaryen Dynasty', ''], type: 'series', date: '2027-02-12', universe: 'westeros', genres: ['Fantasia épica', 'Drama'],
      blurb: 'Uma ninhada de irmãos Targaryen cresce lado a lado, unida pelo sangue e dividida por quase todo o resto. Entre ciúmes, afetos que não deveriam existir e a sombra de dragões ainda pequenos demais para voar, os laços entre eles se complicam a cada ano, e a família que deveria governar o reino começa a disputar a si mesma.',
      art: { motif: 'crown', variant: 'flame', c: ['#0a0204', '#3a0508', '#ff5a2a'] } },
    { id: 'scream2', title: 'Scream II', logo: ['', 'Scream', 'II'], type: 'series', date: '2027-03-05', universe: 'terror', genres: ['Terror', 'Slasher'],
      blurb: 'Nova cidade. Mesmas regras. Ele ainda está ligando, e agora sabe que você conhece o roteiro.',
      art: { motif: 'slash', variant: 'two', c: ['#0a0a0a', '#2a0a0d', '#ff2b3d'] } },
    { id: 'hungergames', title: 'Hunger Games: Snow Lands on Top', logo: ['Hunger Games', 'Snow Lands on Top', ''], type: 'movie', date: '2027-03-26', universe: 'originais', genres: ['Ficção científica', 'Drama'],
      blurb: 'Em homenagem ao presidente Snow, a Capital leva a 68ª edição dos Jogos Vorazes para o polo ártico: uma arena de gelo eterno, noites que duram dias e um frio que mata tão rápido quanto qualquer tributo. Vinte e quatro jovens, um único vencedor e um espetáculo pensado para lembrar Panem de quem manda no inverno.',
      art: { motif: 'arena', c: ['#06101a', '#1b3448', '#e8f6ff'] } },
    { id: 'dnd', title: 'Dungeons & Dragons', logo: ['', 'Dungeons', '& Dragons'], type: 'movie', date: '2027-05-07', universe: 'originais', genres: ['Fantasia sombria', 'Ação', 'Suspense'],
      blurb: 'Os detalhes ainda estão guardados a sete chaves. O que se sabe é que será uma releitura adulta e atual das criaturas clássicas de Dungeons & Dragons, longe da mesa de jogo e muito perto do sobrenatural.',
      art: { motif: 'city', c: ['#04060a', '#151b26', '#ff7a2f'] } },
    { id: 'supernatural', title: 'Supernatural', logo: ['', 'Supernatural', ''], type: 'series', date: '2027-06-18', universe: 'terror', genres: ['Sobrenatural', 'Drama'],
      blurb: 'Pouco foi revelado até agora. Sabe-se apenas que a nova série da Kendall Studios vai mergulhar no mundo das criaturas sobrenaturais: o que caça à noite, o que muda com a lua e o que nunca deveria ter acordado.',
      art: { motif: 'moonwood', c: ['#05070a', '#16202a', '#d8323f'] } },
    { id: 'godsmonsters', title: 'Gods & Monsters', logo: ['Crimson Circle', 'Gods', '& Monsters'], type: 'series', date: '2027-08-13', universe: 'terror', genres: ['Fantasia sombria', 'Magia', 'Sobrenatural'],
      blurb: 'Raina Elson passou a vida escondendo o nome que as bruxas só pronunciam em voz baixa: Circe. Agora ela vai atrás do Coven Carmesim, o círculo que a marcou com sangue, e não pretende deixar nada de pé. O que começa como acerto de contas desperta uma magia antiga demais para ser contida, e a catástrofe que vem a seguir não tem precedentes.',
      art: { motif: 'sigil', c: ['#0b0210', '#34092a', '#e0306a'] } },
  ];

  const STUDIOS = [
    { id: 'kendall', name: 'Kendall Studios', line: 'Terror, lendas e o sobrenatural', art: { motif: 'studio', variant: 'kendall', c: ['#0a0805', '#2b2112', '#e6bb5e'] } },
    { id: 'meliplus', name: 'Meli+', line: 'Prestígio, fantasia e suspense', art: { motif: 'studio', variant: 'meli', c: ['#110410', '#3a0c33', '#ff6fb1'] } },
    { id: 'excalibur', name: 'Excalibur', line: 'Mundos épicos e grandes aventuras', art: { motif: 'studio', variant: 'excalibur', c: ['#040a14', '#11243d', '#9cc9ff'] } },
    { id: 'pamazon', name: 'Pamazon', line: 'Apostas altas e jogos perigosos', art: { motif: 'studio', variant: 'pamazon', c: ['#03100b', '#0e3323', '#ffb24d'] } },
    { id: 'a25', name: 'A25', line: 'Cinema de autor e distopias', art: { motif: 'studio', variant: 'a25', c: ['#060606', '#171717', '#f3efe6'] } },
    { id: 'partners', name: 'Parcerias', line: 'Coproduções e independentes', art: { motif: 'studio', variant: 'partners', c: ['#05070d', '#1a1d2b', '#d9dde8'] } },
  ];

  // a que estúdio cada título pertence (Cursed Fate é uma coprodução Pamazon + A25)
  const STUDIO_OF = {
    hh: ['kendall'], hhwinter: ['kendall'], supernatural: ['kendall'],
    possession: ['meliplus'], melody: ['meliplus'], got5: ['meliplus'], targaryen: ['meliplus'], melicut: ['meliplus'], scream: ['meliplus'], scream2: ['meliplus'],
    chb: ['excalibur'], chb2: ['excalibur'], chbxmas: ['excalibur'], hotel: ['excalibur'], odessa: ['excalibur'], dnd: ['excalibur'], ahs: ['excalibur'],
    cassino: ['pamazon'], runeterra: ['pamazon'], cursedfate: ['pamazon', 'a25'],
    exit51: ['a25'], hungergames: ['a25'],
  };

  [...TITLES, ...SOON].forEach(t => { t.studios = STUDIO_OF[t.id] || []; });
  SOON.find(t => t.id === 'godsmonsters').negotiating = true;

  // episódios ficam com duração e o número para o player
  // n = posição geral (usada no progresso); s/sn = temporada e número dentro dela
  TITLES.filter(t => t.type === 'series').forEach(t => {
    const extra = t.moreSeasons || [];
    let g = 0;
    t.episodes = [t.episodes, ...extra.map(x => x.episodes)].flatMap((list, si) => list.map(([name, line], i) => {
      const n = ++g;
      return { n, s: si + 1, sn: i + 1, name, line, runtime: 44 + (((n - 1) * 7 + t.id.length) % 14) };
    }));
    t.seasonList = [{ n: 1, tagline: t.tagline, synopsis: t.synopsis, quotes: t.quotes, art: t.art }, ...extra.map((x, i) => ({ ...x, n: i + 2 }))];
    delete t.moreSeasons;
  });

  const TOP10 = ['chb2', 'possession', 'hh', 'got5', 'crimson', 'melody', 'odessa', 'scream', 'chb', 'cassino'];
  const HERO = ['chb2', 'crimson', 'possession', 'got5', 'odessa'];

  // capas pintadas em assets/covers/<id>.webp (e sm/ para os cards); sem a imagem, cai no desenho vetorial
  const COVERS = ['chb2', 'chb', 'melicut', 'hh', 'crimson', 'got5', 'odessa', 'hotel', 'possession', 'melody', 'scream', 'runeterra', 'cassino', 'exit51', 'ahs', 'cursedfate', 'elite', 'moonchildrens', 'genv', 'genv2',
    'chbxmas', 'hhwinter', 'targaryen', 'scream2', 'hungergames', 'dnd', 'supernatural', 'godsmonsters',
    'u_kendall', 'u_meliplus', 'u_excalibur', 'u_pamazon', 'u_a25', 'u_partners', 'chb2_hero', 'got5_hero', 'got5_live'];
  const COVER_V = 202612092329;

  return { TITLES, SOON, STUDIOS, TOP10, HERO, RATING, COVERS, COVER_V };
})();
