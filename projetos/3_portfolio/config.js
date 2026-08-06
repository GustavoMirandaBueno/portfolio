window.PORTFOLIO_PROJECT_CONFIGS = window.PORTFOLIO_PROJECT_CONFIGS || [];

window.PORTFOLIO_PROJECT_CONFIGS.push({
  folder: '3_portfolio',
  order: 3,
  project_name: 'Portfólio profissional',
  kicker: 'Projeto pessoal • 2025',
  category: 'Web',
  featured: true,
  bio: 'Este próprio site, criado para transformar meu currículo em uma experiência clara e interativa. Reúne navegação responsiva, filtros, pesquisa, acessibilidade, animações e um catálogo modular de projetos.',

  technologies: [
    'HTML',
    'CSS',
    'JavaScript',
    'Acessibilidade',
    'GitHub Pages'
  ],

  visual: {
    type: 'monogram',
    monogram: 'GM',
    label_lines: [
      'PORTFÓLIO RESPONSIVO',
      '+ EXPERIÊNCIA INTERATIVA'
    ],
    cover_image: '',
    colors: {
      accent: '#f0bd68',
      secondary: '#8aa9ff',
      background_start: '#141b2e',
      background_end: '#090e19',
      glow_primary: 'rgba(240, 189, 104, 0.28)',
      glow_secondary: 'rgba(138, 169, 255, 0.22)'
    }
  },

  /* O portfólio já é a página atual, então não recebe um botão redundante. */
  actions: {
    test_demo: { enabled: false },
    open_link: { enabled: false }
  }
});
