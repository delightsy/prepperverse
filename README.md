# Prepperverse

Site estático (HTML/CSS/JS puro, sem build).

## Rodar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

Atalhos: `#perfis` pula a intro; `#catalogo` abre direto no catálogo com o primeiro perfil.

## Fluxo

1. **Intro "Prepperverse Original"**: linha de luz, letreiro saindo do desfoque, "ORIGINAL", brilho que atravessa as letras e um flash ao final. Pode ser pulada com o botão, Enter, Espaço ou Esc.
2. **Quem está assistindo?**: perfis com cor própria; o fundo (estrelas, aurora e spotlight) assume a cor do perfil em foco.
3. **Boas-vindas** depois de escolher um perfil.
4. **Catálogo**: destaque rotativo (Camp Half Blood II como lançamento), fileiras, Top 10, selos "<Estúdio> Original", estúdios (Kendall Studios, Meli+, Excalibur, Pamazon, A25 e Parcerias),
   Filmes, Séries, Em breve (com lembretes), Minha lista, busca (`/`), detalhes com episódios e extras (Gen V tem duas temporadas, com capa, sinopse e episódios próprios em cada uma),
   e um player simulado com legendas, avançar/voltar e próximo episódio.

## Catálogo

- `js/catalog-data.js`: títulos, sinopses, elenco, episódios e datas de estreia.
- `js/catalog-art.js`: artes animadas em SVG geradas para cada título (provisórias até chegarem as mídias).
- `js/catalog.js`: interface e interações.
- `css/catalog.css`: visual do catálogo.

O progresso, a lista, os lembretes e as curtidas ficam salvos por perfil no `localStorage`
(chave `prepperverse.catalog.<perfil>.v1`).

## Ícones dos perfis

Os personagens ficam em `assets/avatars/`:

- `recortes/<nome>.png`: recorte em tamanho original, com fundo transparente.
- `<nome>.png`: figura já posicionada para o círculo (a área extra acima/abaixo é o que "vaza").
- `<nome>-mask.png`: máscara que define o que pode aparecer fora do círculo (cabeça, a mão da Pam).

Os ícones disponíveis estão em `AVATARS` (`js/app.js`), e cada perfil aponta para um deles
(`avatar: 'amber'`) ou usa a inicial do nome (`avatar: null`). O ícone pode ser trocado em
"Gerenciar perfis" → tocar no perfil → **Ícone**.

As edições ficam salvas no `localStorage` do navegador (chave `prepperverse.profiles.v2`).
Apague essa chave para voltar aos perfis padrão.

## Jogo: Fúria do Olimpo

Jogo de luta 1v1 em `jogo/` (abra `http://localhost:8000/jogo/`). Benjamin e Chloe, filhos de Zeus,
com golpes, especiais, super, bênçãos e golpe final. Dá para jogar contra a CPU, em dois no mesmo
teclado, com controle ou pelos botões na tela do celular.

- `jogo/js/fighters.js`: personagens, golpes, dano e poses.
- `jogo/js/draw.js`: visual dos personagens.
- `jogo/js/main.js`: rounds, efeitos, golpes finais, menus e HUD.
- `jogo/js/ai.js`: CPU. `jogo/js/stage.js`: cenário. `jogo/img/`: retratos.
