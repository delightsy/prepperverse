# Afterlife

RPG de mistério para 2 a 6 pessoas, jogado por chat. O sino da Matriz voltou a tocar sem corda, e o grupo tem doze badaladas para descobrir quem ele está chamando.

História, personagens, mapa, visual e trilha são originais.

## Rodar

Precisa de Node 20 ou mais novo.

```bash
cd afterlife
npm install
npm start          # http://localhost:3000
npm test
```

Para testar sozinho, abra duas abas: cada uma é uma pessoa.

## Mestre de IA

Sem chave, o jogo funciona com o **mestre de reserva**: textos prontos, que não reagem ao chat. Com uma chave da API da Anthropic (platform.claude.com), o **mestre de IA** lê o que o grupo escreve, inventa as escolhas de cada rodada, lembra de promessas e manda sussurros secretos.

```bash
ANTHROPIC_API_KEY=... npm start
```

| Variável | Para quê | Padrão |
|---|---|---|
| `ANTHROPIC_API_KEY` | liga o mestre de IA | desligado |
| `MESTRE_MODELO` | modelo usado | `claude-opus-5-6` |
| `MAX_MESAS` | mesas ao mesmo tempo | 100 |
| `PORT` | porta | 3000 |

Cada rodada é uma chamada paga, e uma partida tem cerca de dez. Num site público, defina um limite de gasto no painel da Anthropic. Se a IA falhar ou demorar, o mestre de reserva assume a rodada.

O modelo padrão exige retenção de dados por 30 dias na Anthropic. O pedido usa `fallbacks: "default"`: se o modelo recusar uma cena, outro tenta no lugar.

## Publicar

É um servidor com WebSocket, então GitHub Pages não serve. Num serviço como Render, Railway ou Fly: diretório `afterlife`, instalação `npm install`, início `npm start`, e a chave como variável secreta. Use **uma única instância**: as mesas ficam na memória e somem quando o servidor reinicia.

## Demonstração sem servidor

`python3 demo/montar.py <pasta>` gera uma versão estática para uma pessoa, com dois companheiros controlados pelo jogo e o mestre de reserva.

## Como se joga

- Todos escolhem ao mesmo tempo: uma das quatro opções, uma ação livre ou uma viagem pelo mapa.
- O servidor rola 1d20 + atributo contra 9, 12 ou 15. Quem faz a mesma escolha no mesmo lugar se ajuda (+2 cada).
- Vida zerada tira a pessoa por uma rodada. Com Sombra 6, toda rolagem perde 2.
- Cada rodada soma uma badalada. Juntando as pistas a tempo, o grupo chega à torre e decide o final (quatro rotas, com vitória ou derrota).

## Arquivos

- `server/mundo.js`: lugares, linhagens, pistas e o segredo (contém spoilers)
- `server/textos.js`: textos do mestre de reserva (spoilers)
- `server/regras.js`, `server/mesa.js`: dados, custos e rodadas
- `server/mestre-ia.js`: instruções e formato de resposta da IA
- `public/filme/`: abertura pronta (em pé e deitada), renderizada com os scripts de `filme/`; `public/js/som.js`: trilha do jogo, gerada ao vivo; `mapa.js`: mapa; `app.js`: interface

Fontes Cinzel, Cinzel Decorative, Gloock, Alegreya e Alegreya Sans, sob a SIL Open Font License 1.1.

## Refazer a abertura

Os scripts em `filme/` usam Blender como módulo (`pip install bpy==5.2.6 numpy pillow opencv-python-headless scipy shapely skia-pathops fonttools brotli`, Python 3.13). Ordem: baixar os modelos em `obj/` e as fontes em `f/`, `gravura.py`, `paginas.py`, `render.py <P|L> <cena>`, `trilha.py`, `pos.py <P|L> saida.mp4`.

## Créditos da abertura

Modelos 3D sob CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), com materiais, pelo, luz e pose alterados:

- "Werewolf", de C-List: https://sketchfab.com/3d-models/e9eac2b701e646c5a549d72acc399962
- "Werewolf bust", de João Lacerda: https://sketchfab.com/3d-models/fc71a39d7ace4631a5d7ac4d6cb39903
- "vampire", de verena boeck: https://sketchfab.com/3d-models/28f9b79a73fc49ebbfe95f9f4d24ff7b
- "Veiled Vestal (Raffaele Monti)", de light_heists: https://sketchfab.com/3d-models/d4714df6a4a84e2ead5cf99abd5592c4
- "Lisa - Woman Head with BlendShapes", de skullvez: https://sketchfab.com/3d-models/7670d1c2742b4188a989f1b3205a628b
- "Bat Animation Fly", de Zinaida.Kovrova: https://sketchfab.com/3d-models/f72642a034744cf5966f29a85eba4d05
- "Human Skull", de Sergey Egelsky: https://sketchfab.com/3d-models/b0251e48e906418ebae34b7f811ca065

Grimório, velas, páginas, gravuras, espelho, logo e trilha foram feitos para este jogo.
