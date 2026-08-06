# Portfólio — Gustavo Miranda Bueno

Portfólio profissional desenvolvido para apresentar meu perfil, minha formação, minhas habilidades e meus projetos de maneira clara, moderna e interativa.

O site reúne minha preparação para a primeira oportunidade profissional como Jovem Aprendiz, com foco nas áreas administrativa, atendimento e tecnologia.

## Demonstração

**Acesse o portfólio:** [gustavomirandabueno.github.io/portfolio](https://gustavomirandabueno.github.io/portfolio/)

## Principais recursos

- Apresentação profissional objetiva e responsiva.
- Seção de projetos gerada automaticamente a partir de arquivos de configuração.
- Demonstrações abertas dentro do próprio portfólio, com opção de tela separada.
- Habilidades organizadas por destaques e categorias.
- Catálogo de cursos com pesquisa e filtros.
- Currículo disponível para download.
- Contato direto por WhatsApp e e-mail.
- Animações e interações adaptadas para diferentes dispositivos.
- Suporte à preferência de movimento reduzido do sistema.
- Estrutura semântica e recursos de acessibilidade.

## Projetos apresentados

### Portfólio profissional interativo

Este próprio site, desenvolvido para transformar meu currículo em uma experiência mais completa para recrutadores. Inclui navegação responsiva, filtros, pesquisa, animações e apresentação organizada das informações.

### Private Chat

Aplicação de mensagens com autenticação, conversas diretas, grupos, envio de mídias e recursos em tempo real. A versão demonstrativa funciona diretamente no navegador, sem depender de servidor, e pode ser experimentada sem sair do portfólio.

- [Testar a demonstração](https://gustavomirandabueno.github.io/portfolio/projetos/1_private-chat/)
- [Conhecer a versão completa](https://github.com/GustavoMirandaBueno/private-messages)

### GmbStock

Dashboard demonstrativo para gestão de estoque, produtos, fornecedores, movimentações, pedidos, alertas e relatórios. A versão pública funciona sem servidor, permite testar cadastros e filtros e gera um relatório em PDF diretamente no navegador.

- [Testar o GmbStock](https://gustavomirandabueno.github.io/portfolio/projetos/2_gmbstock/)

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript
- Bootstrap Icons
- Git e GitHub
- GitHub Pages

## Estrutura do projeto

```text
portfolio/
├── assets/
│   ├── curriculo-gustavo.pdf
│   ├── foto-gustavo-profissional-v5.png
│   └── ícones do site
├── projetos/
│   ├── catalog.js                  # Ordem e pastas dos projetos
│   ├── 1_private-chat/
│   │   ├── config.js               # Textos, cores, botões e página inicial
│   │   ├── index.html              # Demonstração executável
│   │   └── arquivos da aplicação
│   ├── 2_gmbstock/
│   │   ├── config.js               # Card e endereço da demonstração
│   │   ├── index.html              # Dashboard demonstrativo
│   │   ├── script.js               # Cadastros, buscas, filtros e relatórios
│   │   └── style.css                # Interface responsiva
│   └── 3_portfolio/
│       └── config.js               # Card do próprio portfólio, sem botão redundante
├── .nojekyll
├── favicon.ico
├── index.html
├── script.js
└── style.css
```

## Como os projetos são carregados

Cada projeto possui uma pasta numerada dentro de `projetos/` e um `config.js` próprio. Esse arquivo define o conteúdo do card, as tecnologias, as cores, a imagem opcional e quais ações devem aparecer.

- `test_demo.enabled: true` abre a página indicada em `home_page_address` dentro do portfólio;
- `open_link.enabled: true` exibe um botão para um endereço externo, como um repositório;
- as duas ações são independentes e só aparecem quando estão habilitadas;
- `projetos/catalog.js` informa ao site quais pastas carregar e em qual ordem.

O formato usa JavaScript em vez de uma busca automática por pastas porque navegadores e o GitHub Pages não permitem listar diretórios. Assim, o catálogo funciona tanto publicado quanto ao abrir o `index.html` diretamente no computador.

## Executar localmente

O projeto é estático e não precisa de instalação ou servidor. Basta baixar os arquivos e abrir `index.html` em um navegador. Para testar recursos como microfone com todas as permissões disponíveis, é recomendável usar a versão publicada em HTTPS.

## Objetivo

Mais do que reunir informações de um currículo, este projeto demonstra iniciativa, atenção aos detalhes e aplicação prática dos meus conhecimentos em desenvolvimento web.

## Autor

**Gustavo Miranda Bueno**

- [Portfólio](https://gustavomirandabueno.github.io/portfolio/)
- [GitHub](https://github.com/GustavoMirandaBueno)
