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

Coloque as imagens em `assets/avatars/` e preencha o campo `avatar` em `DEFAULT_PROFILES` (`js/app.js`):

```js
{ id: 'amber', name: 'Amber', color: '#ffb547', avatar: 'assets/avatars/amber.png' },
```

As edições feitas em "Gerenciar perfis" ficam salvas no `localStorage` do navegador
(chave `prepperverse.profiles.v1`). Apague essa chave para voltar aos perfis padrão.
