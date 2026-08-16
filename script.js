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
  { titulo:"Java completo: OO, UML, JDBC, JavaFX, Spring Boot, JPA, Hibernate, MySQL e MongoDB", instituicao:"Udemy", ano:2025, duracao:"54 horas" },
  { titulo:"Introdução ao Web Hacking", instituicao:"Udemy", ano:2025, duracao:"11 horas" },
  { titulo:"Entrevista de Sucesso", instituicao:"Edoofica", ano:2026, duracao:"Curta (até 10h)" },
  { titulo:"Aprendendo a Aprender", instituicao:"Edoofica", ano:2026, duracao:"Curta (até 10h)" },
  { titulo:"Direito dos Jovens Trabalhadores", instituicao:"Edoofica", ano:2026, duracao:"Curta (até 10h)" },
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
    'Java completo: OO, UML, JDBC, JavaFX, Spring Boot, JPA, Hibernate, MySQL e MongoDB',
    'Introdução ao Web Hacking'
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
