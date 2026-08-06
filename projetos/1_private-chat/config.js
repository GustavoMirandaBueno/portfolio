window.PORTFOLIO_PROJECT_CONFIGS = window.PORTFOLIO_PROJECT_CONFIGS || [];

window.PORTFOLIO_PROJECT_CONFIGS.push({
  folder: '1_private-chat',
  order: 1,
  project_name: 'Private Chat',
  kicker: 'Projeto pessoal • 2025',
  category: 'Comunicação',
  featured: true,
  bio: 'Aplicação de mensagens com autenticação, conversas diretas, grupos, mídias e recursos em tempo real. A demonstração funciona sem servidor e mantém contas, mensagens e arquivos somente no navegador do visitante.',

  technologies: [
    'JavaScript',
    'Supabase',
    'Realtime',
    'PWA',
    'Armazenamento local'
  ],

  visual: {
    type: 'icon',
    icon: 'bi-chat-dots-fill',
    title: 'Private Chat',
    label_lines: [
      'CHAT EM TEMPO REAL',
      '+ DEMONSTRAÇÃO LOCAL'
    ],

    /* Opcional: informe uma imagem relativa à pasta do projeto. */
    cover_image: '',
    cover_position: 'center',

    colors: {
      accent: '#22d3a6',
      secondary: '#38bdf8',
      background_start: '#0d1f27',
      background_end: '#071017',
      glow_primary: 'rgba(34, 211, 166, 0.30)',
      glow_secondary: 'rgba(56, 189, 248, 0.22)'
    }
  },

  actions: {
    test_demo: {
      enabled: true,
      button_name: 'Testar demonstração',
      button_icon: 'bi-play-circle-fill',

      /* Pode ser index.html, paginas/principal.html ou qualquer página local. */
      home_page_address: 'index.html'
    },

    open_link: {
      enabled: true,
      button_name: 'Ver repositório',
      button_icon: 'bi-github',
      address: 'https://github.com/GustavoMirandaBueno/private-messages',
      new_tab: true
    }
  }
});
