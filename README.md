# Prepperverse

Site estático (HTML/CSS/JS puro, sem build).

## Rodar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

Dica: `http://localhost:8000/#perfis` pula a intro.

## Fluxo

1. **Intro "Prepperverse Original"**: linha de luz, letreiro saindo do desfoque, "ORIGINAL", brilho que atravessa as letras e um flash ao final. Pode ser pulada com o botão, Enter, Espaço ou Esc.
2. **Quem está assistindo?**: perfis com cor própria; o fundo (estrelas, aurora e spotlight) assume a cor do perfil em foco.
3. **Boas-vindas** depois de escolher um perfil.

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
