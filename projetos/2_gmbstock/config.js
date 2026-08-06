window.PORTFOLIO_PROJECT_CONFIGS = window.PORTFOLIO_PROJECT_CONFIGS || [];

window.PORTFOLIO_PROJECT_CONFIGS.push({
  folder: '2_gmbstock',
  order: 2,
  project_name: 'GmbStock',
  kicker: 'Sistema de gestão • 2025',
  category: 'Operações',
  featured: true,
  bio: 'Dashboard demonstrativo para gestão de produtos, categorias, fornecedores, movimentações, pedidos, alertas e relatórios. A versão pública funciona inteiramente no navegador e permite testar os principais fluxos sem servidor.',

  technologies: [
    'JavaScript',
    'Dashboard responsivo',
    'Gestão de estoque',
    'Filtros e relatórios',
    'Demonstração local'
  ],

  visual: {
    type: 'icon',
    icon: 'bi-box-seam-fill',
    title: 'GmbStock',
    label_lines: [
      'GESTÃO DE ESTOQUE',
      '+ DASHBOARD INTERATIVO'
    ],
    cover_image: '',
    colors: {
      accent: '#6f8cff',
      secondary: '#8c67dd',
      background_start: '#172344',
      background_end: '#0b1225',
      glow_primary: 'rgba(111, 140, 255, 0.34)',
      glow_secondary: 'rgba(140, 103, 221, 0.25)'
    }
  },

  actions: {
    test_demo: {
      enabled: true,
      button_name: 'Testar sistema',
      button_icon: 'bi-play-circle-fill',
      home_page_address: 'index.html'
    },
    open_link: { enabled: false }
  }
});
