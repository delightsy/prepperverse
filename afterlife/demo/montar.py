"""Monta a demonstração (sem servidor) numa pasta: python3 demo/montar.py <destino>"""
import pathlib, shutil, sys
raiz = pathlib.Path(__file__).resolve().parent.parent
saida = pathlib.Path(sys.argv[1])
shutil.copytree(raiz / 'public', saida, dirs_exist_ok=True)
(saida / 'server').mkdir(exist_ok=True)
for n in ('mesa', 'mundo', 'regras', 'textos', 'mestre-reserva'):
    shutil.copy(raiz / 'server' / f'{n}.js', saida / 'server')
for n in ('demo', 'cripto'):
    shutil.copy(raiz / 'demo' / f'{n}.js', saida / 'js')
p = saida / 'index.html'
s = p.read_text()
def troca(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
troca('<title>Afterlife</title>', '<title>Afterlife</title>\n<meta name="claude:search" content="Demonstração jogável de Afterlife, um RPG de mistério sobrenatural em português. A pessoa cria um personagem, escolhe ações, rola dados, explora um mapa ilustrado e conversa no chat com dois companheiros controlados pelo jogo. Abertura em filme 3D: velas se acendem até um grimório que se abre e mostra bruxa, vampiro, lobisomem e duplicata, até o logo de metal. Jogo narrativo, aventura de texto, RPG de mesa.">')
troca('<script type="module" src="js/app.js">', '<script type="importmap">{"imports":{"node:crypto":"./js/cripto.js"}}</script>\n<script type="module">import "./js/demo.js"; await import("./js/app.js");')
troca('</head>', '<style>#nota-demo{display:none}[data-tela=casa] #nota-demo{display:block;position:relative;max-width:1080px;margin:auto;padding:0 20px 32px;color:var(--nevoa)}#topo [title="Copiar convite"]{display:none}</style>\n</head>')
troca('<main id="jogo" hidden></main>', '<main id="jogo" hidden></main>\n<p id="nota-demo">Demonstração para uma pessoa: abra uma mesa e dois companheiros controlados pelo jogo se sentam com você. A partida não fica salva.</p>')
p.write_text(s)
