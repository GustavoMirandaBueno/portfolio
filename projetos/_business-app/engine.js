(function () {
  'use strict';

  const app = document.getElementById('app');
  const parts = location.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  const last = parts.at(-1) || '';
  const folder = last.includes('.') ? parts.at(-2) : last;
  const project = window.BUSINESS_PROJECTS?.[folder];

  if (!project?.app) {
    app.className = 'fatal';
    app.innerHTML = '<strong>Demonstração não encontrada</strong><p>Abra este projeto pelo catálogo do portfólio.</p>';
    return;
  }

  const config = project.app;
  const storageKey = `gmb-business-demo:${folder}:records:v1`;
  const themeKey = 'gmb-business-demo:theme';
  let view = 'dashboard';
  let query = '';
  let statusFilter = 'Todos';
  let records = loadRecords();

  document.title = `${project.project_name} — Demonstração`;
  document.documentElement.style.setProperty('--accent', config.accent);
  document.documentElement.style.setProperty('--secondary', config.secondary);
  document.documentElement.dataset.theme = safeStorageGet(themeKey) || 'dark';

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(config.records));
  }

  function safeStorageGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function loadRecords() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return Array.isArray(saved) ? saved : cloneDefaults();
    } catch {
      return cloneDefaults();
    }
  }

  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(records)); } catch { /* A demonstração continua na memória. */ }
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  }

  function normalize(value) {
    return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function fieldFor(key) {
    return config.fields.find(field => field.key === key);
  }

  function formatValue(field, value) {
    if (value === '' || value === null || value === undefined) return 'Não informado';
    if (field?.format === 'currency') return new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'}).format(Number(value) || 0);
    if (field?.type === 'date') {
      const date = new Date(`${value}T12:00:00`);
      return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('pt-BR');
    }
    if (field?.type === 'datetime-local') {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('pt-BR', {dateStyle:'short',timeStyle:'short'});
    }
    return String(value);
  }

  function statusClass(status) {
    const index = Math.max(0, config.statuses.indexOf(status));
    return `status-${Math.min(index, 3)}`;
  }

  function filteredRecords() {
    const term = normalize(query);
    return records.filter(record => {
      const matchesTerm = !term || normalize(Object.values(record).join(' ')).includes(term);
      const matchesStatus = statusFilter === 'Todos' || record.status === statusFilter;
      return matchesTerm && matchesStatus;
    });
  }

  function metricData() {
    const finalStatus = config.statuses.at(-1);
    const attentionStatus = config.statuses.at(-2);
    return [
      {label:`Total de ${config.entities}`,value:records.length,note:'Dados desta demonstração',tone:'blue',filter:'Todos'},
      {label:'Em andamento',value:records.filter(record => ![config.statuses[0], finalStatus].includes(record.status)).length,note:'Registros em fluxo',tone:'purple',filter:''},
      {label:finalStatus,value:records.filter(record => record.status === finalStatus).length,note:'Última etapa do processo',tone:'green',filter:finalStatus},
      {label:'Requer atenção',value:records.filter(record => record.status === attentionStatus).length,note:attentionStatus,tone:'orange',filter:attentionStatus}
    ];
  }

  function appShell() {
    app.className = 'app-shell';
    app.innerHTML = `
      <aside class="sidebar" id="sidebar">
        <div class="brand"><span>${escapeHtml(project.project_name.slice(0,2).toUpperCase())}</span><div><strong>${escapeHtml(project.project_name)}</strong><small>Demonstração local</small></div></div>
        <nav aria-label="Navegação principal">
          <p>VISÃO DO SISTEMA</p>
          <button class="is-active" type="button" data-view="dashboard"><i aria-hidden="true">⌂</i>Visão geral</button>
          <button type="button" data-view="records"><i aria-hidden="true">▤</i>${escapeHtml(capitalize(config.entities))}</button>
          <button type="button" data-view="analytics"><i aria-hidden="true">⌁</i>Análises</button>
        </nav>
        <div class="demo-note"><strong>Ambiente demonstrativo</strong><p>Os dados ficam somente neste navegador.</p><button type="button" data-action="help">Como testar</button></div>
        <div class="sidebar-actions">
          <button type="button" data-action="reset">Restaurar dados</button>
          <a href="../../index.html#projetos" target="_parent">Voltar ao portfólio</a>
        </div>
      </aside>
      <button class="sidebar-overlay" type="button" data-action="close-menu" aria-label="Fechar menu"></button>
      <main>
        <header class="topbar">
          <button class="icon-button menu-button" type="button" data-action="menu" aria-label="Abrir menu">☰</button>
          <label class="global-search"><span aria-hidden="true">⌕</span><input id="globalSearch" type="search" placeholder="Buscar em ${escapeHtml(config.entities)}…" aria-label="Busca global"></label>
          <div class="top-actions">
            <button class="icon-button" type="button" data-action="theme" aria-label="Alternar tema">◐</button>
            <button class="profile-button" type="button" data-action="about"><span>GMB</span><strong>Gustavo</strong></button>
          </div>
        </header>
        <div class="content" id="content"></div>
      </main>
      <dialog class="modal" id="modal"><div class="modal-card"><header><div><small id="modalEyebrow">REGISTRO</small><h2 id="modalTitle">Novo registro</h2></div><button type="button" data-action="close-modal" aria-label="Fechar">×</button></header><div id="modalBody"></div></div></dialog>
      <div class="toast" id="toast" role="status" aria-live="polite" hidden></div>`;
  }

  function capitalize(value) {
    return value ? value.charAt(0).toUpperCase() + value.slice(1) : '';
  }

  function pageHeader(title, description, actions = true) {
    return `<div class="page-head"><div><p>${escapeHtml(project.category)} · SISTEMA DEMONSTRATIVO</p><h1>${escapeHtml(title)}</h1><span>${escapeHtml(description)}</span></div>${actions ? '<div class="head-actions"><button class="secondary" type="button" data-action="export">Exportar CSV</button><button class="primary" type="button" data-action="new">＋ Novo registro</button></div>' : ''}</div>`;
  }

  function metricsMarkup() {
    return `<section class="metrics">${metricData().map(item => `<button class="metric ${item.tone}" type="button" data-metric-filter="${escapeHtml(item.filter)}"><span>${escapeHtml(item.label)}</span><strong>${item.value}</strong><small>${escapeHtml(item.note)}</small></button>`).join('')}</section>`;
  }

  function miniTable(source, limit = 5) {
    const columns = config.fields.slice(0, 3);
    if (!source.length) return '<div class="empty"><strong>Nenhum registro encontrado</strong><p>Ajuste os filtros ou crie um novo registro.</p></div>';
    return `<div class="table-wrap"><table><thead><tr><th>ID</th>${columns.map(field => `<th>${escapeHtml(field.label)}</th>`).join('')}<th>Status</th><th><span class="sr-only">Ações</span></th></tr></thead><tbody>${source.slice(0, limit).map(record => `<tr><td><b>${escapeHtml(record.id)}</b></td>${columns.map(field => `<td>${escapeHtml(formatValue(field, record[field.key]))}</td>`).join('')}<td><span class="status ${statusClass(record.status)}">${escapeHtml(record.status)}</span></td><td><button class="row-action" type="button" data-detail="${escapeHtml(record.id)}">Ver detalhes</button></td></tr>`).join('')}</tbody></table></div>`;
  }

  function dashboard() {
    const recent = [...records].slice(-5).reverse();
    const counts = config.statuses.map(status => ({status,count:records.filter(record => record.status === status).length}));
    const max = Math.max(...counts.map(item => item.count), 1);
    return `${pageHeader(`Olá, Gustavo`, config.description)}${metricsMarkup()}
      <section class="dashboard-grid">
        <article class="panel"><div class="panel-head"><div><h2>Distribuição do fluxo</h2><p>${escapeHtml(capitalize(config.entities))} por etapa</p></div><button type="button" data-view="analytics">Ver análise</button></div><div class="bars">${counts.map((item,index) => `<div><span>${escapeHtml(item.status)}</span><i><b style="width:${Math.max(8,(item.count/max)*100)}%;--bar-index:${index}"></b></i><strong>${item.count}</strong></div>`).join('')}</div></article>
        <article class="panel focus"><small>FOCO RECOMENDADO</small><h2>${escapeHtml(config.insight)}</h2><p>Use os filtros e os detalhes para acompanhar os próximos passos.</p><button class="text-button" type="button" data-view="records">Abrir ${escapeHtml(config.entities)} →</button></article>
      </section>
      <article class="panel"><div class="panel-head"><div><h2>Atualizações recentes</h2><p>Últimos registros da demonstração</p></div><button type="button" data-view="records">Ver todos</button></div>${miniTable(recent)}</article>`;
  }

  function recordsPage() {
    const result = filteredRecords();
    return `${pageHeader(capitalize(config.entities), `Gerencie ${config.entities} e acompanhe cada etapa do processo.`)}
      <article class="panel records-panel">
        <div class="toolbar"><label><span aria-hidden="true">⌕</span><input id="tableSearch" type="search" value="${escapeHtml(query)}" placeholder="Pesquisar ${escapeHtml(config.entities)}…" aria-label="Pesquisar registros"></label><select id="statusFilter" aria-label="Filtrar por status"><option>Todos</option>${config.statuses.map(status => `<option${status === statusFilter ? ' selected' : ''}>${escapeHtml(status)}</option>`).join('')}</select><p>${result.length} de ${records.length} registros</p></div>
        ${miniTable(result, 100)}
      </article>`;
  }

  function analyticsPage() {
    const counts = config.statuses.map(status => ({status,count:records.filter(record => record.status === status).length}));
    const max = Math.max(...counts.map(item => item.count), 1);
    const optionField = config.fields.find(field => field.type === 'select');
    const groups = optionField ? [...new Set(records.map(record => record[optionField.key]).filter(Boolean))].map(value => ({value,count:records.filter(record => record[optionField.key] === value).length})) : [];
    return `${pageHeader('Análises', `Indicadores calculados a partir dos ${records.length} registros atuais.`, false)}${metricsMarkup()}
      <section class="analytics-grid"><article class="panel"><div class="panel-head"><div><h2>Etapas do processo</h2><p>Distribuição por status</p></div></div><div class="big-bars">${counts.map((item,index) => `<div><header><span>${escapeHtml(item.status)}</span><strong>${item.count}</strong></header><i><b style="width:${Math.max(5,(item.count/max)*100)}%;--bar-index:${index}"></b></i></div>`).join('')}</div></article>
      <article class="panel"><div class="panel-head"><div><h2>${escapeHtml(optionField?.label || 'Resumo operacional')}</h2><p>Distribuição dos registros</p></div></div>${groups.length ? `<div class="group-list">${groups.map(group => `<div><span>${escapeHtml(group.value)}</span><strong>${group.count}</strong></div>`).join('')}</div>` : `<div class="insight-card"><small>LEITURA DO CENÁRIO</small><p>${escapeHtml(config.insight)}</p></div>`}</article></section>
      <article class="panel recommendation"><span aria-hidden="true">◎</span><div><small>RECOMENDAÇÃO DO PAINEL</small><h2>${escapeHtml(config.insight)}</h2><p>Esta recomendação é gerada localmente a partir do contexto demonstrativo do projeto.</p></div></article>`;
  }

  function render(nextView = view) {
    view = nextView;
    const content = document.getElementById('content');
    content.innerHTML = view === 'records' ? recordsPage() : view === 'analytics' ? analyticsPage() : dashboard();
    document.querySelectorAll('[data-view]').forEach(button => button.classList.toggle('is-active', button.dataset.view === view));
    closeMenu();
  }

  function inputMarkup(field) {
    const required = ' required';
    const id = `field-${field.key}`;
    if (field.type === 'select') return `<label for="${escapeHtml(id)}"><span>${escapeHtml(field.label)}</span><select id="${escapeHtml(id)}" name="${escapeHtml(field.key)}"${required}><option value="">Selecione</option>${field.options.map(option => `<option>${escapeHtml(option)}</option>`).join('')}</select></label>`;
    return `<label for="${escapeHtml(id)}"><span>${escapeHtml(field.label)}</span><input id="${escapeHtml(id)}" name="${escapeHtml(field.key)}" type="${escapeHtml(field.type)}"${field.type === 'number' ? ' step="any"' : ''}${required}></label>`;
  }

  function openNewModal() {
    const modal = document.getElementById('modal');
    document.getElementById('modalEyebrow').textContent = 'NOVO REGISTRO';
    document.getElementById('modalTitle').textContent = `Cadastrar ${config.entity}`;
    document.getElementById('modalBody').innerHTML = `<form id="recordForm"><div class="form-grid">${config.fields.map(inputMarkup).join('')}</div><div class="modal-actions"><button class="secondary" type="button" data-action="close-modal">Cancelar</button><button class="primary" type="submit">Salvar registro</button></div></form>`;
    modal.showModal();
    modal.querySelector('input,select')?.focus();
  }

  function openDetail(id) {
    const record = records.find(item => item.id === id);
    if (!record) return;
    const modal = document.getElementById('modal');
    document.getElementById('modalEyebrow').textContent = record.id;
    document.getElementById('modalTitle').textContent = record[config.fields[0].key] || capitalize(config.entity);
    document.getElementById('modalBody').innerHTML = `<dl class="details">${config.fields.map(field => `<div><dt>${escapeHtml(field.label)}</dt><dd>${escapeHtml(formatValue(field, record[field.key]))}</dd></div>`).join('')}<div><dt>Status atual</dt><dd><span class="status ${statusClass(record.status)}">${escapeHtml(record.status)}</span></dd></div></dl><div class="modal-actions"><button class="secondary" type="button" data-action="close-modal">Fechar</button><button class="primary" type="button" data-advance="${escapeHtml(record.id)}">Avançar etapa</button></div>`;
    modal.showModal();
  }

  function openInfo(title, eyebrow, html) {
    const modal = document.getElementById('modal');
    document.getElementById('modalEyebrow').textContent = eyebrow;
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = `<div class="info-copy">${html}</div><div class="modal-actions"><button class="primary" type="button" data-action="close-modal">Entendi</button></div>`;
    modal.showModal();
  }

  function closeModal() {
    const modal = document.getElementById('modal');
    if (modal.open) modal.close();
  }

  function saveRecord(form) {
    const data = Object.fromEntries(new FormData(form));
    config.fields.filter(field => field.type === 'number').forEach(field => { data[field.key] = Number(data[field.key]); });
    const next = records.reduce((highest, record) => Math.max(highest, Number(String(record.id).split('-').at(-1)) || 0), 0) + 1;
    records.push({id:`${config.idPrefix}-${String(next).padStart(3,'0')}`,...data,status:config.statuses[0]});
    persist();
    closeModal();
    render('records');
    showToast('Registro salvo com sucesso.');
  }

  function advanceRecord(id) {
    const record = records.find(item => item.id === id);
    if (!record) return;
    const current = config.statuses.indexOf(record.status);
    record.status = config.statuses[Math.min(current + 1, config.statuses.length - 1)];
    persist();
    closeModal();
    render(view);
    showToast(`Status atualizado para “${record.status}”.`);
  }

  function exportCsv() {
    const headers = ['ID', ...config.fields.map(field => field.label), 'Status'];
    const rows = records.map(record => [record.id, ...config.fields.map(field => record[field.key] ?? ''), record.status]);
    const csv = [headers, ...rows].map(row => row.map(value => `"${String(value).replace(/"/g,'""')}"`).join(';')).join('\n');
    const blob = new Blob([`\ufeff${csv}`], {type:'text/csv;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${folder}-dados.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    showToast('Arquivo CSV gerado com sucesso.');
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => { toast.hidden = true; }, 2800);
  }

  function openMenu() { document.body.classList.add('menu-open'); }
  function closeMenu() { document.body.classList.remove('menu-open'); }

  appShell();
  render();

  document.addEventListener('click', event => {
    const viewButton = event.target.closest('[data-view]');
    if (viewButton) { render(viewButton.dataset.view); return; }
    const detailButton = event.target.closest('[data-detail]');
    if (detailButton) { openDetail(detailButton.dataset.detail); return; }
    const advanceButton = event.target.closest('[data-advance]');
    if (advanceButton) { advanceRecord(advanceButton.dataset.advance); return; }
    const metric = event.target.closest('[data-metric-filter]');
    if (metric) { statusFilter = metric.dataset.metricFilter || 'Todos'; render('records'); return; }
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    if (action === 'new') openNewModal();
    if (action === 'export') exportCsv();
    if (action === 'close-modal') closeModal();
    if (action === 'menu') openMenu();
    if (action === 'close-menu') closeMenu();
    if (action === 'theme') {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(themeKey, next); } catch { /* sem persistência */ }
    }
    if (action === 'reset' && confirm('Restaurar os dados originais desta demonstração?')) {
      records = cloneDefaults(); persist(); query = ''; statusFilter = 'Todos'; render('dashboard'); showToast('Dados demonstrativos restaurados.');
    }
    if (action === 'help') openInfo('Como testar', 'DEMONSTRAÇÃO LOCAL', `<p>Crie ${escapeHtml(config.entities)}, pesquise, filtre por status, abra detalhes e avance etapas. Você também pode exportar os dados em CSV.</p><p>Nenhuma informação é enviada para um servidor: tudo permanece neste navegador.</p>`);
    if (action === 'about') openInfo('Gustavo Miranda Bueno', 'AUTOR DO PROJETO', '<p>Projeto demonstrativo criado para apresentar organização de dados, lógica de interface, eventos, filtros e persistência local em JavaScript.</p><p>Os dados exibidos são fictícios e servem apenas para teste.</p>');
  });

  document.addEventListener('submit', event => {
    if (event.target.id === 'recordForm') { event.preventDefault(); saveRecord(event.target); }
  });

  document.addEventListener('input', event => {
    if (event.target.matches('#globalSearch,#tableSearch')) {
      query = event.target.value;
      if (view !== 'records') render('records'); else render('records');
      const input = document.getElementById('tableSearch');
      if (input) { input.focus(); input.setSelectionRange(input.value.length,input.value.length); }
    }
  });

  document.addEventListener('change', event => {
    if (event.target.id === 'statusFilter') { statusFilter = event.target.value; render('records'); }
  });

  document.getElementById('modal').addEventListener('click', event => {
    if (event.target === event.currentTarget) closeModal();
  });
})();
