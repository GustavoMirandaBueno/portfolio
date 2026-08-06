/* ============================================================
   DADOS — CURSOS
   ============================================================ */
const cursos = [
  { titulo:"Auxiliar Administrativo", instituicao:"CNI", ano:2024, duracao:"Longa (101–360h)" },
  { titulo:"Auxiliar Financeiro", instituicao:"CNI", ano:2024, duracao:"Longa (101–360h)" },
  { titulo:"PowerPoint", instituicao:"CNI", ano:2024, duracao:"Longa (101–360h)" },
  { titulo:"Word", instituicao:"CNI", ano:2024, duracao:"Longa (101–360h)" },
  { titulo:"Excel", instituicao:"CNI", ano:2024, duracao:"Longa (101–360h)" },
  { titulo:"Vendas", instituicao:"CNI", ano:2024, duracao:"Longa (101–360h)" },
  { titulo:"Telemarketing", instituicao:"CNI", ano:2024, duracao:"Longa (101–360h)" },
  { titulo:"Inglês", instituicao:"Fluency", ano:2025, duracao:"Longa (101–360h)" },
  { titulo:"Sono", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Motivação e Autoconhecimento", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Aprendizagem", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Exercícios e Esportes", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Vícios", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Alimentação", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Comportamentos", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Competências Emocionais", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Marketing — Luana Carolina", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Inglês na Prática — Lucas Diniz", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Nutrição 2.0 — Lincoln Almeida", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Autogestão 2.0 — Mateus Paderes", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Neurociência da Infância — Daiane França", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Inglês Instrumental 2.0 — Sara Rocha", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Memória & Atenção — Fábio Perin", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Personalidade — Renato Silva", instituicao:"Reservatório de Dopamina", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Empreendedorismo — G4", instituicao:"G4 Educação", ano:2025, duracao:"Curta (até 10h)" },
  { titulo:"Java completo: OO, UML, JDBC, JavaFX, Spring Boot, JPA, Hibernate, MySQL e MongoDB", instituicao:"Udemy", ano:2025, duracao:"54 horas" },
  { titulo:"Introdução ao Web Hacking", instituicao:"Udemy", ano:2025, duracao:"11 horas" },
  { titulo:"Entrevista de Sucesso", instituicao:"Edoofica", ano:2026, duracao:"Curta (até 10h)" },
  { titulo:"Aprendendo a Aprender", instituicao:"Edoofica", ano:2026, duracao:"Curta (até 10h)" },
  { titulo:"Direito dos Jovens Trabalhadores", instituicao:"Edoofica", ano:2026, duracao:"Curta (até 10h)" },
  { titulo:"JavaScript", instituicao:"Curso em Vídeo", ano:2025, duracao:"Longa (101–360h)" },
  { titulo:"Algoritmos e Lógica de Programação", instituicao:"Curso em Vídeo", ano:2025, duracao:"Longa (101–360h)" },
  { titulo:"Windows, Linux e macOS", instituicao:"Udemy", ano:2025, duracao:"Longa (101–360h)" }
];

if('scrollRestoration' in history) history.scrollRestoration = 'manual';
if(!location.hash || location.hash === '#topo') scrollTo(0, 0);
addEventListener('pageshow', () => { if(!location.hash || location.hash === '#topo') scrollTo(0, 0) });

/* ============================================================
   CURSOS — catálogo com busca + filtro por instituição combinados
   ============================================================ */
function montarCursos(){
  const container = document.getElementById('card-catalog');
  const row = document.getElementById('filterRow');
  const search = document.getElementById('courseSearch');
  const toggle = document.getElementById('toggleCourses');
  const highlightsToggle = document.getElementById('showCourseHighlights');
  const toolbar = document.getElementById('courseToolbar');
  if(!container || !row) return;

  const destaques = [
    'Auxiliar Administrativo',
    'Auxiliar Financeiro',
    'Vendas',
    'Direito dos Jovens Trabalhadores',
    'Excel',
    'Word',
    'PowerPoint',
    'Windows, Linux e macOS',
    'Algoritmos e Lógica de Programação',
    'JavaScript',
    'Java completo: OO, UML, JDBC, JavaFX, Spring Boot, JPA, Hibernate, MySQL e MongoDB',
    'Introdução ao Web Hacking',
    'Inglês'
  ];
  const posicaoDestaque = titulo => {
    const posicao = destaques.indexOf(titulo);
    return posicao < 0 ? 999 : posicao;
  };
  const ordenados = [...cursos].sort((a,b) => posicaoDestaque(a.titulo) - posicaoDestaque(b.titulo) || (b.ano||0) - (a.ano||0) || a.titulo.localeCompare(b.titulo));
  container.classList.add('is-compact');
  container.innerHTML = ordenados.map((c,i) => {
    const destaque = destaques.includes(c.titulo);
    const duracaoExata = /^\d+ horas$/i.test(c.duracao || '') ? `<span><b>Carga horária:</b> ${c.duracao}</span>` : '';
    return `<article class="course-card${destaque ? ' is-featured' : ''}" data-index="${i}" data-featured="${destaque}"><p class="course-card__year">${c.ano||'Ano não informado'}</p><h3 class="course-card__title">${c.titulo}</h3><div class="course-card__meta"><span><b>Instituição:</b> ${c.instituicao}</span>${duracaoExata}</div></article>`;
  }).join('');

  const inst = ['Todos', ...new Set(cursos.map(c => c.instituicao))];
  row.setAttribute('aria-label', 'Filtrar cursos por instituição');
  row.innerHTML = inst.map((i,n) => `<button class="filter-chip ${n===0?'is-active':''}" data-filter="${i}" type="button" aria-pressed="${n===0}">${i}</button>`).join('');

  const cards = [...container.children];
  let filtroAtivo = 'Todos';
  let termoBusca = '';
  let expandido = false;

  const aplicarFiltros = () => {
    let visiveis = 0;
    cards.forEach((card, index) => {
      const curso = ordenados[index];
      const combinaInstituicao = filtroAtivo === 'Todos' || curso.instituicao === filtroAtivo;
      const combinaBusca = !termoBusca || curso.titulo.toLowerCase().includes(termoBusca);
      const combinaModo = expandido || card.dataset.featured === 'true';
      const show = combinaModo && combinaInstituicao && combinaBusca;
      card.classList.toggle('is-hidden', !show);
      if(show) visiveis++;
    });
    let vazio = container.querySelector('.no-results');
    if(visiveis === 0){
      if(!vazio){
        vazio = document.createElement('p');
        vazio.className = 'no-results';
        vazio.innerHTML = '<i class="bi bi-search" aria-hidden="true"></i> Nenhum curso encontrado.';
        container.appendChild(vazio);
      }
    } else if(vazio){
      vazio.remove();
    }
  };

  row.addEventListener('click', e => {
    const btn = e.target.closest('.filter-chip');
    if(!btn) return;
    row.querySelectorAll('.filter-chip').forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-pressed','false') });
    btn.classList.add('is-active');
    btn.setAttribute('aria-pressed','true');
    filtroAtivo = btn.dataset.filter;
    aplicarFiltros();
  });

  if(search){
    search.addEventListener('input', () => {
      termoBusca = search.value.trim().toLowerCase();
      aplicarFiltros();
    });
  }

  const atualizarModo = proximoModo => {
    expandido = proximoModo === 'todos';
    toggle?.setAttribute('aria-expanded', String(expandido));
    toggle?.setAttribute('aria-pressed', String(expandido));
    toggle?.classList.toggle('is-active', expandido);
    highlightsToggle?.setAttribute('aria-pressed', String(!expandido));
    highlightsToggle?.classList.toggle('is-active', !expandido);
    toolbar.hidden = !expandido;
    container.classList.toggle('is-compact', !expandido);
    if(!expandido){
      filtroAtivo = 'Todos';
      termoBusca = '';
      if(search) search.value = '';
      row.querySelectorAll('.filter-chip').forEach((chip, index) => {
        chip.classList.toggle('is-active', index === 0);
        chip.setAttribute('aria-pressed', String(index === 0));
      });
    }
    aplicarFiltros();
  };

  toggle?.addEventListener('click', () => atualizarModo('todos'));
  highlightsToggle?.addEventListener('click', () => atualizarModo('destaques'));

  aplicarFiltros();
}

/* ============================================================
   NÚMEROS — contadores animados calculados a partir dos dados reais
   ============================================================ */
function contarNumeros(){
  const grid = document.getElementById('statsGrid');
  if(!grid) return;
  const instituicoes = new Set(cursos.map(c => c.instituicao)).size;
  const valores = { cursos: cursos.length, instituicoes, projetos: window.PORTFOLIO_PROJECT_FOLDERS?.length || 3, idiomas: 2 };
  grid.querySelectorAll('[data-stat]').forEach(el => { el.dataset.target = valores[el.dataset.stat] ?? 0 });

  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anima = el => {
    const alvo = parseInt(el.dataset.target, 10) || 0;
    if(reduzido){ el.textContent = alvo; return }
    const duracao = 1100;
    const inicio = performance.now();
    const passo = agora => {
      const p = Math.min(1, (agora - inicio) / duracao);
      const facilitado = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(alvo * facilitado);
      if(p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };

  if(!('IntersectionObserver' in window)){ grid.querySelectorAll('[data-stat]').forEach(anima); return }
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if(entry.isIntersecting){ anima(entry.target); io.unobserve(entry.target) }
  }), { threshold: .5 });
  grid.querySelectorAll('[data-stat]').forEach(el => io.observe(el));
}

/* ============================================================
   PROJETOS — cada pasta fornece sua própria configuração
   ============================================================ */
function caminhoDoProjeto(pasta, endereco = 'index.html'){
  const pastaValida = /^[0-9]+_[a-z0-9_-]+$/i.test(String(pasta || ''));
  const partes = String(endereco || 'index.html').replace(/^\.\//, '').split('/');
  const enderecoValido = partes.length && !partes.includes('..') && !partes.includes('');
  if(!pastaValida || !enderecoValido) return '';
  return `./projetos/${pasta}/${partes.map(encodeURIComponent).join('/')}`;
}

function carregarConfigDoProjeto(pasta){
  return new Promise((resolve, reject) => {
    const existentes = window.PORTFOLIO_PROJECT_CONFIGS || [];
    const pronta = existentes.find(projeto => projeto.folder === pasta);
    if(pronta){ resolve(pronta); return }

    const script = document.createElement('script');
    script.src = `./projetos/${encodeURIComponent(pasta)}/config.js?v=20260805-final-modular-2`;
    script.async = true;
    script.onload = () => {
      const config = (window.PORTFOLIO_PROJECT_CONFIGS || []).find(projeto => projeto.folder === pasta);
      if(config) resolve(config);
      else reject(new Error(`A configuração de ${pasta} não registrou o projeto.`));
    };
    script.onerror = () => reject(new Error(`Não foi possível carregar projetos/${pasta}/config.js.`));
    document.head.appendChild(script);
  });
}

async function carregarProjetos(){
  const lista = document.getElementById('projectsList');
  if(!lista) return;

  const criar = (tag, classe, texto) => {
    const elemento = document.createElement(tag);
    if(classe) elemento.className = classe;
    if(texto !== undefined) elemento.textContent = texto;
    return elemento;
  };

  const pastas = Array.isArray(window.PORTFOLIO_PROJECT_FOLDERS)
    ? [...new Set(window.PORTFOLIO_PROJECT_FOLDERS)]
    : [];

  if(!pastas.length){
    lista.replaceChildren(criar('p', 'project-empty', 'Novos projetos estão em preparação.'));
    lista.setAttribute('aria-busy', 'false');
    return;
  }

  const resultados = await Promise.allSettled(pastas.map(carregarConfigDoProjeto));
  const projetos = resultados
    .filter(resultado => resultado.status === 'fulfilled')
    .map(resultado => resultado.value)
    .sort((a, b) => {
      const ordemA = Number(a.order ?? parseInt(a.folder, 10)) || 999;
      const ordemB = Number(b.order ?? parseInt(b.folder, 10)) || 999;
      return ordemA - ordemB;
    });

  resultados
    .filter(resultado => resultado.status === 'rejected')
    .forEach(resultado => console.error('[projetos]', resultado.reason));

  if(!projetos.length){
    const aviso = criar('div', 'project-empty');
    aviso.append(
      criar('i', 'bi bi-exclamation-circle'),
      criar('p', '', 'Os projetos não puderam ser carregados agora.'),
      criar('a', '', 'Ver projetos no GitHub')
    );
    const link = aviso.querySelector('a');
    link.href = 'https://github.com/GustavoMirandaBueno';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    lista.replaceChildren(aviso);
    lista.setAttribute('aria-busy', 'false');
    return;
  }

  const fragmento = document.createDocumentFragment();
  projetos.forEach(projeto => {
    const visualConfig = projeto.visual || {};
    const cores = visualConfig.colors || {};
    const card = criar('article', 'project-card interactive-card gold-accent');
    card.dataset.featured = projeto.featured ? 'true' : 'false';
    card.dataset.category = projeto.category || 'Outros';
    if(cores.accent){ card.style.setProperty('--project-accent', cores.accent); card.style.setProperty('--accent', cores.accent) }
    if(cores.secondary){ card.style.setProperty('--project-secondary', cores.secondary); card.style.setProperty('--accent-2', cores.secondary) }

    const visual = criar('div', 'project-card__visual project-card__visual--config');
    visual.setAttribute('aria-hidden', 'true');
    const propriedades = {
      '--project-accent': cores.accent,
      '--project-secondary': cores.secondary,
      '--project-bg-start': cores.background_start,
      '--project-bg-end': cores.background_end,
      '--project-glow-primary': cores.glow_primary,
      '--project-glow-secondary': cores.glow_secondary
    };
    Object.entries(propriedades).forEach(([nome, valor]) => { if(valor) visual.style.setProperty(nome, valor) });

    if(visualConfig.cover_image){
      const enderecoCapa = caminhoDoProjeto(projeto.folder, visualConfig.cover_image);
      if(enderecoCapa){
        const capa = criar('img', 'project-card__cover');
        capa.src = enderecoCapa;
        capa.alt = '';
        capa.loading = 'lazy';
        capa.decoding = 'async';
        capa.style.objectPosition = visualConfig.cover_position || 'center';
        visual.classList.add('has-cover');
        visual.appendChild(capa);
      }
    }

    const barra = criar('span', 'project-browser-bar');
    barra.append(criar('i'), criar('i'), criar('i'));
    visual.appendChild(barra);

    if(visualConfig.type === 'monogram'){
      const monograma = criar('div', 'project-monogram', visualConfig.monogram || projeto.project_name?.slice(0, 2) || 'PR');
      monograma.appendChild(criar('span', '', '.'));
      visual.appendChild(monograma);
    }else{
      const marca = criar('div', 'chat-project-mark');
      marca.append(
        criar('i', `bi ${visualConfig.icon || 'bi-window'}`),
        criar('span', '', visualConfig.title || projeto.project_name)
      );
      visual.appendChild(marca);
    }

    const rotulo = criar('p');
    const linhas = Array.isArray(visualConfig.label_lines) && visualConfig.label_lines.length
      ? visualConfig.label_lines
      : [projeto.project_name];
    linhas.forEach((linha, indice) => {
      if(indice) rotulo.appendChild(document.createElement('br'));
      rotulo.appendChild(document.createTextNode(linha));
    });
    visual.appendChild(rotulo);

    const conteudo = criar('div', 'project-card__content');
    conteudo.append(
      criar('p', 'kicker', projeto.kicker || 'Projeto pessoal'),
      criar('h3', '', projeto.project_name || 'Projeto'),
      criar('p', '', projeto.bio || '')
    );

    const tecnologias = criar('ul', 'project-tags');
    tecnologias.setAttribute('aria-label', 'Tecnologias e características do projeto');
    (projeto.technologies || []).forEach(item => tecnologias.appendChild(criar('li', '', item)));
    if(tecnologias.children.length) conteudo.appendChild(tecnologias);

    const acoes = criar('div', 'project-actions');
    const demo = projeto.actions?.test_demo;
    const linkExterno = projeto.actions?.open_link;

    if(demo?.enabled){
      const enderecoDemo = caminhoDoProjeto(projeto.folder, demo.home_page_address || 'index.html');
      if(enderecoDemo){
        const botaoDemo = criar('a', 'btn btn--primary magnetic js-project-demo');
        botaoDemo.href = enderecoDemo;
        botaoDemo.dataset.demoName = projeto.project_name || 'Projeto';
        botaoDemo.dataset.demoIcon = visualConfig.icon || 'bi-window';
        botaoDemo.dataset.demoAccent = cores.accent || '#f0bd68';
        botaoDemo.dataset.demoSecondary = cores.secondary || '#8aa9ff';
        const icone = criar('i', `bi ${demo.button_icon || 'bi-play-circle-fill'}`);
        icone.setAttribute('aria-hidden', 'true');
        botaoDemo.append(icone, document.createTextNode(` ${demo.button_name || 'Testar demonstração'}`));
        acoes.appendChild(botaoDemo);
      }
    }

    if(linkExterno?.enabled && linkExterno.address){
      const botaoLink = criar('a', 'btn btn--ghost magnetic');
      botaoLink.href = linkExterno.address;
      if(linkExterno.new_tab !== false){ botaoLink.target = '_blank'; botaoLink.rel = 'noopener noreferrer' }
      const icone = criar('i', `bi ${linkExterno.button_icon || 'bi-box-arrow-up-right'}`);
      icone.setAttribute('aria-hidden', 'true');
      botaoLink.append(icone, document.createTextNode(` ${linkExterno.button_name || 'Abrir projeto'}`));
      acoes.appendChild(botaoLink);
    }

    if(acoes.children.length) conteudo.appendChild(acoes);
    card.append(visual, conteudo);
    fragmento.appendChild(card);
  });

  lista.replaceChildren(fragmento);
  lista.setAttribute('aria-busy', 'false');

  const controles = document.getElementById('projectViewControls');
  const status = document.getElementById('projectViewStatus');
  const aplicarVisualizacao = modo => {
    const somenteDestaques = modo !== 'all';
    const cards = [...lista.querySelectorAll('.project-card')];
    cards.forEach(card => { card.hidden = somenteDestaques && card.dataset.featured !== 'true' });
    const visiveis = cards.filter(card => !card.hidden).length;
    if(status) status.textContent = somenteDestaques
      ? `${visiveis} projetos em destaque de ${cards.length} disponíveis`
      : `${cards.length} projetos disponíveis para explorar`;
    controles?.querySelectorAll('[data-project-view]').forEach(botao => {
      const ativo = botao.dataset.projectView === modo;
      botao.classList.toggle('is-active', ativo);
      botao.setAttribute('aria-pressed', String(ativo));
    });
  };
  if(controles && !controles.dataset.ready){
    controles.dataset.ready = 'true';
    controles.addEventListener('click', evento => {
      const botao = evento.target.closest('[data-project-view]');
      if(botao) aplicarVisualizacao(botao.dataset.projectView);
    });
  }
  aplicarVisualizacao('featured');

  const contador = document.querySelector('[data-stat="projetos"]');
  if(contador){
    const total = projetos.length;
    contador.dataset.target = String(total);
    contador.textContent = String(total);
  }
}

/* ============================================================
   DEMONSTRAÇÕES — página configurada aberta dentro do portfólio
   ============================================================ */
function demonstracoesProjetos(){
  const modal = document.getElementById('projectDemo');
  const frame = document.getElementById('projectDemoFrame');
  const titulo = document.getElementById('projectDemoTitle');
  const marca = document.getElementById('projectDemoMark');
  const externo = document.getElementById('projectDemoExternal');
  const fechar = document.getElementById('projectDemoClose');
  const stage = document.getElementById('projectDemoStage');
  if(!modal || !frame || !titulo || !marca || !externo || !fechar || !stage) return;

  let gatilhoAtual = null;
  let timerLimpeza = 0;

  const limpar = () => {
    clearTimeout(timerLimpeza);
    frame.src = 'about:blank';
    stage.classList.remove('is-loading');
    document.body.classList.remove('has-project-demo');
    modal.style.removeProperty('--demo-accent');
    modal.style.removeProperty('--demo-secondary');
    gatilhoAtual?.focus({ preventScroll: true });
    gatilhoAtual = null;
  };

  const fecharModal = () => {
    if(typeof modal.close === 'function' && modal.open) modal.close();
    else{
      modal.removeAttribute('open');
      limpar();
    }
  };

  document.addEventListener('click', evento => {
    const botao = evento.target.closest('.js-project-demo');
    if(!botao) return;
    evento.preventDefault();
    clearTimeout(timerLimpeza);
    gatilhoAtual = botao;

    const nome = botao.dataset.demoName || 'Projeto';
    const icone = botao.dataset.demoIcon || 'bi-window';
    const endereco = botao.href;
    titulo.textContent = nome;
    marca.innerHTML = `<i class="bi ${icone}" aria-hidden="true"></i>`;
    frame.title = `Demonstração do projeto ${nome}`;
    externo.href = endereco;
    modal.style.setProperty('--demo-accent', botao.dataset.demoAccent || '#f0bd68');
    modal.style.setProperty('--demo-secondary', botao.dataset.demoSecondary || '#8aa9ff');
    stage.classList.add('is-loading');
    document.body.classList.add('has-project-demo');

    if(typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    frame.src = endereco;
  });

  frame.addEventListener('load', () => {
    if(frame.src !== 'about:blank') stage.classList.remove('is-loading');
  });
  fechar.addEventListener('click', fecharModal);
  modal.addEventListener('click', evento => { if(evento.target === modal) fecharModal() });
  modal.addEventListener('close', () => { timerLimpeza = setTimeout(limpar, 120) });
}

/* ============================================================
   REVEAL ON SCROLL
   ============================================================ */
function revelar(){
  const els = document.querySelectorAll('[data-reveal], .section');
  if(!('IntersectionObserver' in window)){ els.forEach(e => e.classList.add('is-visible')); return }
  document.documentElement.classList.add('reveal-ready');
  try{
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if(e.isIntersecting){ e.target.classList.add('is-visible'); io.unobserve(e.target) }
    }), { threshold: .08, rootMargin: '0px 0px -30px' });
    els.forEach(e => io.observe(e));
  }catch{
    document.documentElement.classList.remove('reveal-ready');
    els.forEach(e => e.classList.add('is-visible'));
  }
}

/* ============================================================
   PROGRESS BAR
   ============================================================ */
function progresso(){
  const bar = document.getElementById('progressBar');
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max ? scrollY / max * 100 : 0) + '%';
    ticking = false;
  };
  addEventListener('scroll', () => { if(!ticking){ requestAnimationFrame(update); ticking = true } }, { passive: true });
  update();
}

/* ============================================================
   MENU MOBILE
   ============================================================ */
function menu(){
  const toggle = document.getElementById('navToggle'), links = document.getElementById('navLinks');
  if(!toggle || !links) return;
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    links.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }));
}

/* ============================================================
   SCROLLSPY
   ============================================================ */
function scrollSpy(){
  const links = [...document.querySelectorAll('[data-nav]')];
  const sections = links.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
  if(!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if(e.isIntersecting){ links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id)) }
  }), { rootMargin: '-42% 0px -48%' });
  sections.forEach(s => io.observe(s));
}

/* ============================================================
   FILTRO DE HABILIDADES
   ============================================================ */
function filtrarHabilidades(){
  const tabs = [...document.querySelectorAll('[data-skill-tab]')];
  const cards = [...document.querySelectorAll('[data-category]')];
  const status = document.getElementById('skillFilterStatus');
  const toggle = document.getElementById('toggleSkills');
  const highlightsToggle = document.getElementById('showSkillHighlights');
  const tabsContainer = document.getElementById('skillTabs');
  const grid = document.getElementById('skillsGrid');
  let expandido = false;
  const aplicar = tab => {
    tabs.forEach(t => { const active = t === tab; t.classList.toggle('is-active', active); t.setAttribute('aria-selected', String(active)) });
    const f = tab.dataset.skillTab;
    let total = 0;
    cards.forEach(c => {
      const combinaFiltro = f === 'todos' || c.dataset.category === f;
      const combinaModo = expandido || c.hasAttribute('data-featured');
      const show = combinaFiltro && combinaModo;
      c.classList.toggle('is-hidden', !show);
      if(show) total++;
    });
    if(status) status.textContent = expandido ? `${total} ${total === 1 ? 'habilidade exibida' : 'habilidades exibidas'}` : '6 competências principais em destaque';
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => aplicar(tab));
    tab.addEventListener('keydown', e => {
      if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].focus();
      aplicar(tabs[next]);
    });
  });
  const atualizarModo = proximoModo => {
    expandido = proximoModo === 'todas';
    toggle.setAttribute('aria-expanded', String(expandido));
    toggle.setAttribute('aria-pressed', String(expandido));
    toggle.classList.toggle('is-active', expandido);
    highlightsToggle?.setAttribute('aria-pressed', String(!expandido));
    highlightsToggle?.classList.toggle('is-active', !expandido);
    tabsContainer.hidden = !expandido;
    grid?.classList.toggle('is-compact', !expandido);
    aplicar(tabs[0]);
  };
  toggle?.addEventListener('click', () => atualizarModo('todas'));
  highlightsToggle?.addEventListener('click', () => atualizarModo('destaques'));
  if(tabs[0]) aplicar(tabs[0]);
}

/* ============================================================
   TILT DA FOTO + GLOW DO HERO + TILT DOS CARDS
   ============================================================ */
function interacoesLeves(){
  if(!matchMedia('(pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const hero = document.querySelector('.hero'), glow = document.getElementById('heroGlow'), frame = document.getElementById('photoFrame');
  let raf = 0, last;
  if(hero) hero.addEventListener('pointermove', e => {
    last = e;
    if(raf) return;
    raf = requestAnimationFrame(() => {
      const r = hero.getBoundingClientRect(), x = last.clientX - r.left, y = last.clientY - r.top;
      if(glow){ glow.style.setProperty('--gx', x + 'px'); glow.style.setProperty('--gy', y + 'px') }
      if(frame){ frame.style.setProperty('--ry', ((x / r.width) - .72) * 8 + 'deg'); frame.style.setProperty('--rx', -((y / r.height) - .42) * 7 + 'deg') }
      raf = 0;
    });
  });
  hero?.addEventListener('pointerleave', () => { frame?.style.setProperty('--rx','0deg'); frame?.style.setProperty('--ry','0deg') });

  let cardRaf = 0, cardEvent;
  document.addEventListener('pointermove', e => {
    const card = e.target.closest('.interactive-card');
    if(!card) return;
    cardEvent = { card, x: e.clientX, y: e.clientY };
    if(cardRaf) return;
    cardRaf = requestAnimationFrame(() => {
      const r = cardEvent.card.getBoundingClientRect();
      cardEvent.card.style.setProperty('--mx', cardEvent.x - r.left + 'px');
      cardEvent.card.style.setProperty('--my', cardEvent.y - r.top + 'px');
      cardRaf = 0;
    });
  }, { passive: true });
}

/* ============================================================
   CURSOR CUSTOMIZADO
   ============================================================ */
function cursorCustomizado(){
  if(!matchMedia('(pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const dot = document.createElement('div'), ring = document.createElement('div');
  dot.className = 'cursor-dot'; ring.className = 'cursor-ring';
  dot.setAttribute('aria-hidden','true'); ring.setAttribute('aria-hidden','true');
  document.body.append(dot, ring);
  document.body.classList.add('has-custom-cursor');
  let rx = -100, ry = -100;
  addEventListener('pointermove', e => {
    dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
    rx = e.clientX; ry = e.clientY;
  }, { passive: true });
  const tick = () => { ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`; requestAnimationFrame(tick) };
  requestAnimationFrame(tick);
  document.addEventListener('pointerover', e => {
    ring.classList.toggle('is-active', !!e.target.closest('a, button, .interactive-card, input'));
  });
  document.addEventListener('pointerleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0' });
  document.addEventListener('pointerenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1' });
}

/* ============================================================
   FOTO — fallback em caso de falha ao carregar
   ============================================================ */
function tratarFoto(){
  const img = document.querySelector('.photo-frame img');
  if(!img) return;
  img.addEventListener('error', () => { img.hidden = true });
  if(img.complete && !img.naturalWidth) img.hidden = true;
}

/* ============================================================
   TOAST — feedback de ações rápidas
   ============================================================ */
function criarToast(){
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role','status');
  el.setAttribute('aria-live','polite');
  document.body.appendChild(el);
  let timer;
  return (mensagem, icone = 'bi-check-circle-fill') => {
    clearTimeout(timer);
    el.innerHTML = `<i class="bi ${icone}" aria-hidden="true"></i> ${mensagem}`;
    el.classList.add('is-visible');
    timer = setTimeout(() => el.classList.remove('is-visible'), 2400);
  };
}

/* ============================================================
   COPIAR E-MAIL / TELEFONE
   ============================================================ */
function copiarContato(mostrarToast){
  const copiarComoFallback = valor => {
    const campo = document.createElement('textarea');
    campo.value = valor;
    campo.setAttribute('readonly', '');
    campo.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none';
    document.body.appendChild(campo);
    campo.select();
    try{ document.execCommand('copy') }catch{}
    campo.remove();
  };
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const valor = btn.dataset.copy;
      mostrarToast(`Copiado: ${valor}`);
      if(navigator.clipboard?.writeText && window.isSecureContext){
        navigator.clipboard.writeText(valor).catch(() => copiarComoFallback(valor));
      }else{
        copiarComoFallback(valor);
      }
    });
  });
}

/* ============================================================
   NAVEGAÇÃO SUAVE
   ============================================================ */
function navegacaoSuave(){
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if(!link) return;
    const id = link.getAttribute('href');
    if(!id || id === '#') return;
    const destino = document.querySelector(id);
    if(!destino) return;
    e.preventDefault();
    destino.scrollIntoView({ behavior: reduzir ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', location.pathname + location.search);
  });
}

/* ============================================================
   VOLTAR AO TOPO
   ============================================================ */
function botaoTopo(){
  const btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.type = 'button';
  btn.setAttribute('aria-label','Voltar ao topo');
  btn.innerHTML = '<i class="bi bi-arrow-up" aria-hidden="true"></i>';
  document.body.appendChild(btn);
  let ticking = false;
  const update = () => { btn.classList.toggle('is-visible', scrollY > 700); ticking = false };
  addEventListener('scroll', () => { if(!ticking){ requestAnimationFrame(update); ticking = true } }, { passive: true });
  btn.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
}

/* ============================================================
   EFEITO DE CLIQUE (RIPPLE)
   ============================================================ */
function efeitoClique(){
  document.addEventListener('pointerdown', e => {
    const alvo = e.target.closest('.btn,.skill-tab,.filter-chip');
    if(!alvo) return;
    const r = alvo.getBoundingClientRect();
    alvo.style.setProperty('--click-x', `${e.clientX - r.left}px`);
    alvo.style.setProperty('--click-y', `${e.clientY - r.top}px`);
    alvo.classList.remove('is-rippling');
    void alvo.offsetWidth;
    alvo.classList.add('is-rippling');
    setTimeout(() => alvo.classList.remove('is-rippling'), 650);
  });
}

/* ============================================================
   EASTER EGG — Konami Code
   ============================================================ */
function easterEgg(mostrarToast){
  const sequencia = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let posicao = 0;
  const cores = ['#f0bd68','#8aa9ff','#60d6a7','#f4f1e9'];
  const confete = () => {
    const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduzido){ mostrarToast('Modo desenvolvedor ativado!', 'bi-code-slash'); return }
    for(let i = 0; i < 60; i++){
      const p = document.createElement('span');
      p.className = 'confetti';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.width = p.style.height = 6 + Math.random() * 6 + 'px';
      p.style.background = cores[Math.floor(Math.random() * cores.length)];
      p.style.animationDuration = 2.6 + Math.random() * 1.8 + 's';
      p.style.animationDelay = Math.random() * .4 + 's';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 5000);
    }
    mostrarToast('Modo desenvolvedor ativado! Obrigado por explorar o código 👋', 'bi-stars');
  };
  addEventListener('keydown', e => {
    posicao = e.key === sequencia[posicao] ? posicao + 1 : (e.key === sequencia[0] ? 1 : 0);
    if(posicao === sequencia.length){ posicao = 0; confete() }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const mostrarToast = criarToast();
  montarCursos();
  contarNumeros();
  carregarProjetos();
  demonstracoesProjetos();
  revelar();
  progresso();
  menu();
  scrollSpy();
  filtrarHabilidades();
  interacoesLeves();
  cursorCustomizado();
  tratarFoto();
  navegacaoSuave();
  botaoTopo();
  efeitoClique();
  copiarContato(mostrarToast);
  easterEgg(mostrarToast);
});
