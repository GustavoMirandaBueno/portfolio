# Private Chat — Demonstração Interativa

Uma demonstração pública e sem servidor do **Private Chat**, projeto de mensagens criado por **Gustavo Miranda Bueno**.

Esta versão foi preparada para funcionar diretamente no GitHub Pages. Ela reproduz os principais fluxos e interfaces do projeto oficial, mas mantém contas, perfis, grupos, mensagens e arquivos exclusivamente no navegador de cada visitante.

[Acessar demonstração](https://gustavomirandabueno.github.io/portfolio/projetos/1_private-chat/) · [Conhecer o projeto oficial](https://github.com/GustavoMirandaBueno/private-messages)

## Sobre o projeto

O Private Chat explora conceitos de comunicação privada, autenticação, organização de conversas, grupos, perfis e compartilhamento de arquivos.

Na demonstração, o perfil **Gustavo** funciona como um assistente interativo: ele apresenta os recursos disponíveis e explica a diferença entre o funcionamento local e a versão completa.

## Principais recursos

- criação de conta e login demonstrativos;
- opção de manter o login no dispositivo;
- edição de nome, descrição e foto do perfil;
- visualização ampliada de fotos e perfis;
- conversa individual com o assistente Gustavo;
- criação e personalização de grupos;
- inclusão do perfil Gustavo como membro disponível;
- edição de nome, descrição, foto e convite do grupo;
- envio, resposta e exclusão local de mensagens;
- envio de imagens, vídeos, documentos e arquivos de áudio;
- gravação de áudio pelo microfone;
- pesquisa de conversas;
- interface responsiva para computadores e celulares;
- suporte a `prefers-reduced-motion`.

## Como a demonstração funciona

Não existe comunicação com um servidor nesta versão.

- contas, perfis, conversas e configurações usam o armazenamento local do navegador;
- documentos, imagens, vídeos e áudios usam o IndexedDB;
- as respostas do perfil Gustavo são geradas pelo próprio código da página;
- os dados permanecem apenas no navegador em que foram criados;
- limpar os dados do site também remove a conta e o histórico demonstrativos.

> **Importante:** utilize uma senha criada somente para esta demonstração. Não reutilize senhas pessoais ou usadas em outros serviços.

## Demonstração e versão oficial

| Recurso | Demonstração | Versão oficial |
| --- | --- | --- |
| Cadastro e login | Local no navegador | Autenticação pelo Supabase |
| Mensagens | Somente no dispositivo | Sincronização em tempo real |
| Grupos | Simulação local completa | Grupos compartilhados entre usuários |
| Arquivos e áudios | IndexedDB | Armazenamento remoto |
| Comunicação entre aparelhos | Não | Sim |
| Servidor ou banco de dados | Não utiliza | Supabase |

A implementação completa está disponível no repositório [GustavoMirandaBueno/private-messages](https://github.com/GustavoMirandaBueno/private-messages).

## Tecnologias utilizadas

- HTML5;
- CSS3;
- JavaScript;
- LocalStorage e SessionStorage;
- IndexedDB;
- Web Crypto API;
- MediaRecorder API;
- GitHub Pages.

## Executando localmente

O projeto não exige instalação ou dependências. Basta baixar os arquivos e abrir o `index.html` em um navegador moderno.

Alguns navegadores liberam o microfone somente em páginas servidas por HTTPS. Na publicação pelo GitHub Pages, a gravação funciona após a autorização do visitante.

## Estrutura

```text
1_private-chat/
├── assets/                 # Foto utilizada no perfil demonstrativo
├── icons/                  # Ícone do aplicativo
├── styles/                 # Estilos da interface, login e demonstração
├── config.js               # Conteúdo e comportamento do card no portfólio
├── demo.js                 # Dados locais e interações do aplicativo
├── index.html              # Página principal
├── manifest.webmanifest    # Configuração para instalação no dispositivo
└── .nojekyll               # Publicação direta no GitHub Pages
```

## Objetivo

Esta demonstração pode ser executada dentro do portfólio ou em uma página separada. Ela permite que recrutadores e visitantes conheçam a experiência do Private Chat sem precisar configurar banco de dados, servidor ou variáveis de ambiente. Não substitui a versão oficial e não deve ser utilizada para conversas reais ou armazenamento de informações sensíveis.

## Autor

**Gustavo Miranda Bueno**

- [Portfólio](https://gustavomirandabueno.github.io/portfolio/)
- [GitHub](https://github.com/GustavoMirandaBueno)
