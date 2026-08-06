# Catálogo de projetos

Esta pasta concentra os projetos exibidos no portfólio. Cada projeto fica isolado em uma pasta numerada e controla o próprio card por meio de um `config.js`.

## Adicionar um projeto

1. Crie uma pasta seguindo o padrão `NUMERO_nome`, por exemplo `4_sistema-financeiro`.
2. Coloque nela o projeto executável e um arquivo `config.js` baseado no Private Chat.
3. Adicione o nome da pasta em `catalog.js`.

O número define uma referência visual para organização. A ordem final é controlada pela propriedade `order` do `config.js`.

## Demonstração interna

Para abrir o projeto dentro do portfólio:

```js
test_demo: {
  enabled: true,
  button_name: 'Testar demonstração',
  button_icon: 'bi-play-circle-fill',
  home_page_address: 'index.html'
}
```

O endereço pode apontar para uma subpasta, como `paginas/principal.html`. O site sempre resolve o caminho a partir da pasta do projeto.

## Link externo

Para exibir um botão que leva a um repositório ou site externo:

```js
open_link: {
  enabled: true,
  button_name: 'Ver repositório',
  button_icon: 'bi-github',
  address: 'https://github.com/usuario/repositorio',
  new_tab: true
}
```

As duas ações são independentes. Quando uma delas estiver com `enabled: false`, seu botão não será criado.

## Aparência

A propriedade `visual` aceita ícone, imagem opcional, textos do painel e cores próprias. O portfólio combina essas cores automaticamente no fundo, nos detalhes e nos botões do card, mantendo o mesmo padrão visual entre projetos diferentes.

O `catalog.js` é necessário porque páginas estáticas não conseguem descobrir ou listar pastas automaticamente no navegador. Adicionar uma linha nesse catálogo é a única etapa manual além de criar a pasta do projeto.
