const products = [
  { sku: 'ELT-1048', name: 'Mouse sem fio Ergo M2', cat: 'Eletrônicos', stock: 8, min: 15, price: 'R$ 129,90', status: 'Crítico' },
  { sku: 'ESC-2081', name: 'Caderno executivo A5', cat: 'Escritório', stock: 42, min: 20, price: 'R$ 34,90', status: 'Disponível' },
  { sku: 'ELT-1055', name: 'Teclado mecânico Key Pro', cat: 'Eletrônicos', stock: 6, min: 10, price: 'R$ 289,90', status: 'Baixo' },
  { sku: 'ORG-3014', name: 'Caixa organizadora 28L', cat: 'Organização', stock: 31, min: 12, price: 'R$ 59,90', status: 'Disponível' },
  { sku: 'ESC-2112', name: 'Papel sulfite A4 — 500fls', cat: 'Escritório', stock: 74, min: 30, price: 'R$ 27,50', status: 'Disponível' },
  { sku: 'ELT-1073', name: 'Hub USB-C 7 em 1', cat: 'Eletrônicos', stock: 3, min: 12, price: 'R$ 219,00', status: 'Crítico' }
];

const orders = [
  ['#PED-1042', 'Studio Norte Ltda.', '05 ago, 2026', 'R$ 1.849,50', 'Em separação'],
  ['#PED-1041', 'Marina Carvalho', '05 ago, 2026', 'R$ 428,70', 'Aguardando'],
  ['#PED-1040', 'Ponto Criativo Co.', '04 ago, 2026', 'R$ 3.216,00', 'Enviado'],
  ['#PED-1039', 'Eduardo Lima', '04 ago, 2026', 'R$ 579,80', 'Concluído'],
  ['#PED-1038', 'Agência Aurora', '03 ago, 2026', 'R$ 892,30', 'Concluído']
];

const categories = [
  ['Eletrônicos', 86, 'R$ 35.405', 'blue'],
  ['Escritório', 64, 'R$ 23.610', 'mint'],
  ['Organização', 42, 'R$ 15.178', 'purple'],
  ['Embalagens', 31, 'R$ 6.940', 'yellow'],
  ['Outros', 25, 'R$ 3.187', 'orange']
];

const suppliers = [
  ['AP', 'Alpha Papelaria', 'Papelaria e escritório', 'Paula Mendes', '(11) 99842-2210'],
  ['TN', 'Tech Nova Distribuidora', 'Eletrônicos', 'Ricardo Nunes', '(11) 3456-8900'],
  ['OS', 'Office Supply Brasil', 'Suprimentos', 'Camila Torres', '(21) 99311-7802'],
  ['OB', 'OrganizaBem', 'Organização', 'Diego Moura', '(31) 99280-6401']
];

const movements = [
  ['Entrada', 'Caderno executivo A5', '+ 30', 'Compra • Alpha Papelaria', 'Hoje, 09:42'],
  ['Saída', 'Mouse sem fio Ergo M2', '− 4', 'Pedido #PED-1042', 'Hoje, 09:18'],
  ['Saída', 'Hub USB-C 7 em 1', '− 2', 'Pedido #PED-1041', 'Hoje, 08:55'],
  ['Entrada', 'Papel sulfite A4 — 500fls', '+ 50', 'Compra • Office Supply', 'Ontem, 16:27'],
  ['Ajuste', 'Caixa organizadora 28L', '− 1', 'Avaria no inventário', 'Ontem, 14:03']
];

const content = document.querySelector('#content');
const sidebar = document.querySelector('#sidebar');
const overlay = document.querySelector('#overlay');
const backdrop = document.querySelector('#modalBackdrop');
const modalForm = document.querySelector('#modalForm');
const modalTitle = document.querySelector('#modalTitle');
const modalDescription = document.querySelector('#modalDescription');
const modalFields = document.querySelector('#modalFields');
const modalSubmit = document.querySelector('#modalSubmit');
const cancelModalButton = document.querySelector('#cancelModal');
const toast = document.querySelector('#toast');
const toastMessage = document.querySelector('#toastMessage');
const toastIcon = document.querySelector('#toastIcon');

let current = 'dashboard';
let modalState = { mode: 'form', type: '' };
let productPage = 1;
let alertSeen = false;
let reportPeriod = '01 jul – 05 ago';
let toastTimer = 0;

const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
})[char]);

const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const status = value => `<span class="status ${normalize(value).replaceAll(' ', '-')}"><i></i>${escapeHtml(value)}</span>`;
const head = (title, sub, action = '') => `<div class="page-head"><div><h1>${title}</h1><p>${sub}</p></div>${action}</div>`;

function showToast(message, icon = '✓') {
  clearTimeout(toastTimer);
  toastMessage.textContent = message;
  toastIcon.textContent = icon;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2800);
}

function productRows(list = products) {
  if (!list.length) return '<tr><td colspan="7"><div class="empty-state">Nenhum produto encontrado com esses filtros.</div></td></tr>';
  return list.map(product => `<tr>
    <td><div class="product-cell"><span>${product.cat === 'Eletrônicos' ? '⌁' : '□'}</span><strong>${escapeHtml(product.name)}</strong></div></td>
    <td>${escapeHtml(product.sku)}</td><td>${escapeHtml(product.cat)}</td>
    <td><strong>${product.stock}</strong> <small>/ mín. ${product.min}</small></td>
    <td>${escapeHtml(product.price)}</td><td>${status(product.status)}</td>
    <td><button type="button" class="dots" data-detail="product" data-record="${escapeHtml(product.sku)}" aria-label="Ver detalhes de ${escapeHtml(product.name)}">•••</button></td>
  </tr>`).join('');
}

function orderRows(list = orders) {
  if (!list.length) return '<tr><td colspan="7"><div class="empty-state">Nenhum pedido encontrado.</div></td></tr>';
  return list.map(order => {
    const index = orders.indexOf(order);
    return `<tr><td><strong>${escapeHtml(order[0])}</strong></td><td>${escapeHtml(order[1])}</td><td>${escapeHtml(order[2])}</td><td>${index + 2}</td><td><strong>${escapeHtml(order[3])}</strong></td><td>${status(order[4])}</td><td><button type="button" class="dots" data-detail="order" data-record="${escapeHtml(order[0])}" aria-label="Ver detalhes do pedido ${escapeHtml(order[0])}">•••</button></td></tr>`;
  }).join('');
}

function movementRows(list = movements) {
  if (!list.length) return '<div class="empty-state">Nenhuma movimentação encontrada.</div>';
  return list.map((movement, index) => `<div class="movement-row">
    <span class="move-icon ${normalize(movement[0])}">${movement[0] === 'Entrada' ? '↓' : movement[0] === 'Saída' ? '↑' : '↻'}</span>
    <div><strong>${escapeHtml(movement[1])}</strong><small>${escapeHtml(movement[3])}</small></div>
    <span class="move-type">${escapeHtml(movement[0])}</span>
    <b class="${movement[2].includes('+') ? 'green-text' : ''}">${escapeHtml(movement[2])} un.</b>
    <time>${escapeHtml(movement[4])}</time>
    <button type="button" class="row-detail" data-detail="movement" data-record="${index}" aria-label="Ver detalhes da movimentação">Ver</button>
  </div>`).join('');
}

function toolbar(context, placeholder) {
  const filters = context === 'products'
    ? `<select id="categoryFilter" aria-label="Filtrar por categoria"><option value="">Todas as categorias</option><option>Eletrônicos</option><option>Escritório</option><option>Organização</option></select><select id="statusFilter" aria-label="Filtrar por status"><option value="">Todos os status</option><option>Disponível</option><option>Baixo</option><option>Crítico</option></select>`
    : context === 'orders'
      ? `<select id="statusFilter" aria-label="Filtrar pedidos por status"><option value="">Todos os status</option><option>Aguardando</option><option>Em separação</option><option>Enviado</option><option>Concluído</option></select>`
      : `<select id="typeFilter" aria-label="Filtrar movimentações por tipo"><option value="">Todos os tipos</option><option>Entrada</option><option>Saída</option><option>Ajuste</option></select>`;
  return `<div class="toolbar" data-context="${context}"><div class="local-search"><span>⌕</span><input id="tableSearch" type="search" aria-label="${escapeHtml(placeholder)}" placeholder="${escapeHtml(placeholder)}"></div>${filters}</div>`;
}

function chartBars(period = '7') {
  const data = {
    '7': [46, 72, 55, 84, 63, 92, 77],
    '30': [68, 52, 79, 64, 88, 71, 95],
    '90': [54, 76, 67, 91, 73, 86, 98]
  }[period] || [46, 72, 55, 84, 63, 92, 77];
  const labels = period === '7' ? ['30 jul', '31 jul', '01 ago', '02 ago', '03 ago', '04 ago', 'Hoje'] : period === '30' ? ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', '25 jul', '01 ago', 'Hoje'] : ['Mai', 'Jun', 'Jul', 'Sem 1', 'Sem 2', 'Sem 3', 'Hoje'];
  return data.map((value, index) => `<div><i style="height:${value}%"></i><small>${labels[index]}</small></div>`).join('');
}

const pages = {
  dashboard: () => `${head('Bom dia, Gustavo!', 'Aqui está o resumo da sua operação hoje.', '<div class="head-actions"><button type="button" class="secondary" data-action="export-pdf">↗ Exportar relatório</button><button type="button" class="primary" data-modal="produto">＋ Novo produto</button></div>')}
    <section class="metrics">
      <div class="metric card"><div class="metric-icon blue">□</div><div class="metric-label">Produtos cadastrados</div><div class="metric-value">${248 + products.length - 6}</div><div class="metric-foot"><small>12 adicionados este mês</small><b class="green-text">↗ 5,1%</b></div></div>
      <div class="metric card"><div class="metric-icon green">▣</div><div class="metric-label">Valor em estoque</div><div class="metric-value">R$ 84.320</div><div class="metric-foot"><small>Atualizado agora</small><b class="green-text">↗ 8,4%</b></div></div>
      <div class="metric card"><div class="metric-icon purple">▤</div><div class="metric-label">Pedidos no mês</div><div class="metric-value">${136 + orders.length - 5}</div><div class="metric-foot"><small>32 em andamento</small><b class="green-text">↗ 12,2%</b></div></div>
      <div class="metric card"><div class="metric-icon orange">!</div><div class="metric-label">Estoque baixo</div><div class="metric-value">${products.filter(product => product.stock < product.min).length} itens</div><div class="metric-foot"><small>Precisam de reposição</small><button type="button" class="metric-link" data-go="alertas">Ver alertas</button></div></div>
    </section>
    <section class="dashboard-grid"><div class="card chart-card"><div class="card-head"><div><h2>Movimentação de estoque</h2><p>Entradas e saídas no período</p></div><select id="chartPeriod" aria-label="Período do gráfico"><option value="7">Últimos 7 dias</option><option value="30">Últimos 30 dias</option><option value="90">Últimos 90 dias</option></select></div><div class="bar-chart" id="barChart">${chartBars()}</div></div><div class="card donut-card"><div class="card-head"><div><h2>Estoque por categoria</h2><p>Distribuição do valor total</p></div></div><div class="donut-wrap"><div class="donut"><span><b>R$ 84,3 mil</b><small>Valor total</small></span></div><div class="legend"><p><i class="dot blue"></i>Eletrônicos <b>42%</b></p><p><i class="dot mint"></i>Escritório <b>28%</b></p><p><i class="dot purple"></i>Organização <b>18%</b></p><p><i class="dot yellow"></i>Outros <b>12%</b></p></div></div></div></section>
    <div class="card table-card"><div class="card-head"><div><h2>Pedidos recentes</h2><p>Acompanhe as últimas solicitações</p></div><button type="button" class="link" data-go="pedidos">Ver todos →</button></div><div class="table-scroll"><table><thead><tr><th>PEDIDO</th><th>CLIENTE</th><th>DATA</th><th>ITENS</th><th>TOTAL</th><th>STATUS</th><th></th></tr></thead><tbody>${orderRows(orders.slice(0, 4))}</tbody></table></div></div>`,

  produtos: () => `${head('Produtos', 'Gerencie seu catálogo e acompanhe os níveis de estoque.', '<button type="button" class="primary" data-modal="produto">＋ Novo produto</button>')}<div class="card data-card">${toolbar('products', 'Buscar por nome ou SKU...')}<div class="table-scroll"><table><thead><tr><th>PRODUTO</th><th>SKU</th><th>CATEGORIA</th><th>ESTOQUE</th><th>PREÇO</th><th>STATUS</th><th></th></tr></thead><tbody id="tableBody"></tbody></table></div><div class="table-footer" id="productFooter"></div></div>`,

  categorias: () => `${head('Categorias', 'Organize os produtos e entenda a composição do estoque.', '<button type="button" class="primary" data-modal="categoria">＋ Nova categoria</button>')}<div class="category-grid">${categories.map((category, index) => `<div class="card category-card"><div class="category-icon ${category[3]}">◇</div><button type="button" class="dots" data-detail="category" data-record="${index}" aria-label="Ver detalhes da categoria ${escapeHtml(category[0])}">•••</button><h3>${escapeHtml(category[0])}</h3><p>${category[1]} produtos cadastrados</p><div><span>Valor em estoque</span><b>${escapeHtml(category[2])}</b></div><div class="mini-bar"><i class="${category[3]}" style="width:${Math.min(category[1], 100)}%"></i></div></div>`).join('')}</div>`,

  fornecedores: () => `${head('Fornecedores', 'Centralize contatos, compras e desempenho dos parceiros.', '<button type="button" class="primary" data-modal="fornecedor">＋ Novo fornecedor</button>')}<div class="supplier-grid">${suppliers.map((supplier, index) => `<div class="card supplier-card"><div class="supplier-title"><span>${escapeHtml(supplier[0])}</span><div><h3>${escapeHtml(supplier[1])}</h3><p>${escapeHtml(supplier[2])}</p></div><button type="button" class="dots" data-detail="supplier" data-record="${index}" aria-label="Opções de ${escapeHtml(supplier[1])}">•••</button></div><dl><div><dt>Contato</dt><dd>${escapeHtml(supplier[3])}</dd></div><div><dt>Telefone</dt><dd>${escapeHtml(supplier[4])}</dd></div><div><dt>Status</dt><dd>Ativo</dd></div></dl><button type="button" class="secondary full" data-detail="supplier" data-record="${index}">Ver detalhes</button></div>`).join('')}</div>`,

  movimentacoes: () => `${head('Movimentações de estoque', 'Histórico completo de entradas, saídas e ajustes.', '<button type="button" class="primary" data-modal="movimentação">＋ Nova movimentação</button>')}<div class="card data-card">${toolbar('movements', 'Buscar produto...')}<div class="movement-list" id="movementList">${movementRows()}</div></div>`,

  pedidos: () => `${head('Pedidos', 'Acompanhe vendas, pagamentos e entregas.', '<button type="button" class="primary" data-modal="pedido">＋ Novo pedido</button>')}<section class="summary-strip"><div><small>AGUARDANDO</small><b>${orders.filter(order => order[4] === 'Aguardando').length + 7}</b></div><div><small>EM SEPARAÇÃO</small><b>${orders.filter(order => order[4] === 'Em separação').length + 11}</b></div><div><small>ENVIADOS</small><b>${orders.filter(order => order[4] === 'Enviado').length + 6}</b></div><div><small>FATURAMENTO DO MÊS</small><b>R$ 32.740</b></div></section><div class="card data-card">${toolbar('orders', 'Buscar pedido ou cliente...')}<div class="table-scroll"><table><thead><tr><th>PEDIDO</th><th>CLIENTE</th><th>DATA</th><th>ITENS</th><th>TOTAL</th><th>STATUS</th><th></th></tr></thead><tbody id="tableBody">${orderRows()}</tbody></table></div></div>`,

  alertas: () => `${head('Alertas de estoque', 'Priorize reposições para manter sua operação fluindo.', alertSeen ? '<button type="button" class="secondary" disabled>✓ Alertas revisados</button>' : '<button type="button" class="secondary" data-action="mark-alerts">✓ Marcar todos como vistos</button>')}<div class="alert-banner ${alertSeen ? 'is-reviewed' : ''}"><span>${alertSeen ? '✓' : '!'}</span><div><strong>${alertSeen ? 'Alertas revisados' : '3 produtos precisam da sua atenção'}</strong><p>${alertSeen ? 'Você conferiu os itens abaixo. As necessidades de reposição continuam disponíveis.' : 'O estoque atual está abaixo do nível mínimo configurado.'}</p></div></div><div class="alerts-grid">${products.filter(product => product.stock < product.min).map(product => `<div class="card alert-product"><div class="alert-top"><span class="product-icon">⌁</span>${status(product.status)}</div><h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(product.sku)} · ${escapeHtml(product.cat)}</p><div class="stock-numbers"><div><small>Atual</small><b>${product.stock} un.</b></div><div><small>Mínimo</small><b>${product.min} un.</b></div><div><small>Comprar</small><b>${product.min * 2 - product.stock} un.</b></div></div><button type="button" class="primary full" data-modal="pedido de compra" data-product="${escapeHtml(product.name)}">Criar pedido de compra</button></div>`).join('')}</div>`,

  relatorios: () => `${head('Relatórios', 'Transforme os dados do estoque em decisões melhores.', `<div class="head-actions"><button type="button" class="secondary" data-action="select-period">▣ ${escapeHtml(reportPeriod)}</button><button type="button" class="primary" data-action="export-pdf">↗ Exportar PDF</button></div>`)}<section class="metrics"><div class="metric card"><div class="metric-icon green">↗</div><div class="metric-label">Giro de estoque</div><div class="metric-value">3,8x</div><div class="metric-foot"><small>Meta mensal: 4,0x</small><b class="green-text">↗ 0,4</b></div></div><div class="metric card"><div class="metric-icon blue">◷</div><div class="metric-label">Tempo médio em estoque</div><div class="metric-value">23 dias</div><div class="metric-foot"><small>Últimos 90 dias</small><b>↘ 2 dias</b></div></div><div class="metric card"><div class="metric-icon purple">◎</div><div class="metric-label">Ticket médio</div><div class="metric-value">R$ 240,74</div><div class="metric-foot"><small>136 pedidos</small><b class="green-text">↗ 6,8%</b></div></div><div class="metric card"><div class="metric-icon orange">×</div><div class="metric-label">Ruptura de estoque</div><div class="metric-value">1,2%</div><div class="metric-foot"><small>3 ocorrências</small><b>Meta &lt; 2%</b></div></div></section><section class="dashboard-grid"><div class="card bars-card"><div class="card-head"><div><h2>Produtos mais vendidos</h2><p>Quantidade vendida no período</p></div></div>${[95, 82, 68, 54, 43].map((value, index) => `<div class="bar-row"><span>${index + 1}</span><p>${escapeHtml(products[index]?.name || 'Produto')}</p><div><i style="width:${value}%"></i></div><b>${value} un.</b></div>`).join('')}</div><div class="card report-summary"><div class="card-head"><div><h2>Resumo financeiro</h2><p>Visão consolidada</p></div></div><div><span>Receita com pedidos</span><b>R$ 32.740,80</b></div><div><span>Custo dos produtos</span><b>R$ 19.218,40</b></div><div><span>Margem bruta</span><b class="green-text">R$ 13.522,40</b></div><hr><div class="big-margin"><span>Margem média</span><b>41,3%</b></div></div></section>`
};

function render(page = current) {
  current = pages[page] ? page : 'dashboard';
  content.innerHTML = pages[current]();
  document.querySelectorAll('#mainNav button[data-page]').forEach(button => button.classList.toggle('active', button.dataset.page === current));
  bindPageControls();
  content.focus?.({ preventScroll: true });
}

function updateProductTable() {
  const tbody = document.querySelector('#tableBody');
  const footer = document.querySelector('#productFooter');
  if (!tbody || !footer) return;
  const query = normalize(document.querySelector('#tableSearch')?.value);
  const category = document.querySelector('#categoryFilter')?.value || '';
  const selectedStatus = document.querySelector('#statusFilter')?.value || '';
  const filtered = products.filter(product => normalize(`${product.name} ${product.sku} ${product.cat}`).includes(query) && (!category || product.cat === category) && (!selectedStatus || product.status === selectedStatus));
  const perPage = 2;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  productPage = Math.min(productPage, totalPages);
  const start = (productPage - 1) * perPage;
  const visible = filtered.slice(start, start + perPage);
  tbody.innerHTML = productRows(visible);
  const pagesMarkup = Array.from({ length: totalPages }, (_, index) => `<button type="button" data-product-page="${index + 1}" class="${productPage === index + 1 ? 'current' : ''}" aria-label="Ir para a página ${index + 1}" ${productPage === index + 1 ? 'aria-current="page"' : ''}>${index + 1}</button>`).join('');
  footer.innerHTML = `<span>${filtered.length ? `Mostrando ${start + 1}–${start + visible.length} de ${filtered.length} produtos demonstrativos` : 'Nenhum produto encontrado'}</span><div><button type="button" data-product-page="prev" aria-label="Página anterior" ${productPage === 1 ? 'disabled' : ''}>‹</button>${pagesMarkup}<button type="button" data-product-page="next" aria-label="Próxima página" ${productPage === totalPages ? 'disabled' : ''}>›</button></div>`;
}

function updateOrderTable() {
  const tbody = document.querySelector('#tableBody');
  if (!tbody) return;
  const query = normalize(document.querySelector('#tableSearch')?.value);
  const selectedStatus = document.querySelector('#statusFilter')?.value || '';
  tbody.innerHTML = orderRows(orders.filter(order => normalize(order.join(' ')).includes(query) && (!selectedStatus || order[4] === selectedStatus)));
}

function updateMovementList() {
  const list = document.querySelector('#movementList');
  if (!list) return;
  const query = normalize(document.querySelector('#tableSearch')?.value);
  const type = document.querySelector('#typeFilter')?.value || '';
  list.innerHTML = movementRows(movements.filter(movement => normalize(movement.join(' ')).includes(query) && (!type || movement[0] === type)));
}

function bindPageControls() {
  if (current === 'produtos') {
    productPage = 1;
    updateProductTable();
    document.querySelector('#tableSearch')?.addEventListener('input', () => { productPage = 1; updateProductTable(); });
    document.querySelector('#categoryFilter')?.addEventListener('change', () => { productPage = 1; updateProductTable(); });
    document.querySelector('#statusFilter')?.addEventListener('change', () => { productPage = 1; updateProductTable(); });
  }
  if (current === 'pedidos') {
    document.querySelector('#tableSearch')?.addEventListener('input', updateOrderTable);
    document.querySelector('#statusFilter')?.addEventListener('change', updateOrderTable);
  }
  if (current === 'movimentacoes') {
    document.querySelector('#tableSearch')?.addEventListener('input', updateMovementList);
    document.querySelector('#typeFilter')?.addEventListener('change', updateMovementList);
  }
  document.querySelector('#chartPeriod')?.addEventListener('change', event => {
    document.querySelector('#barChart').innerHTML = chartBars(event.target.value);
    showToast(`Gráfico atualizado para ${event.target.options[event.target.selectedIndex].text}.`, '↻');
  });
}

function closeMenu() {
  sidebar.classList.remove('open');
  overlay.classList.remove('show');
}

function formFields(type, productName = '') {
  const key = normalize(type);
  if (key === 'produto') return `<label>Nome do produto<input id="recordName" required autofocus placeholder="Ex.: Monitor ultrawide"></label><div class="form-grid"><label>Categoria<select id="recordCategory"><option>Eletrônicos</option><option>Escritório</option><option>Organização</option></select></label><label>Quantidade<input id="recordQuantity" type="number" min="0" value="1" required></label></div><label>Preço<input id="recordPrice" placeholder="R$ 0,00" value="R$ 0,00"></label>`;
  if (key === 'categoria') return `<label>Nome da categoria<input id="recordName" required autofocus placeholder="Ex.: Informática"></label><label>Descrição<textarea id="recordNotes" placeholder="Descreva o tipo de produto"></textarea></label>`;
  if (key === 'fornecedor') return `<label>Nome do fornecedor<input id="recordName" required autofocus placeholder="Razão social ou nome"></label><div class="form-grid"><label>Contato<input id="recordContact" required placeholder="Nome do contato"></label><label>Telefone<input id="recordPhone" required placeholder="(00) 00000-0000"></label></div>`;
  if (key === 'movimentacao') return `<label>Produto<input id="recordName" required autofocus placeholder="Nome do produto"></label><div class="form-grid"><label>Tipo<select id="recordMovementType"><option>Entrada</option><option>Saída</option><option>Ajuste</option></select></label><label>Quantidade<input id="recordQuantity" type="number" min="1" value="1" required></label></div><label>Motivo<input id="recordNotes" placeholder="Compra, pedido ou inventário"></label>`;
  if (key === 'pedido' || key === 'pedido de compra') return `<label>${key === 'pedido' ? 'Cliente' : 'Produto para reposição'}<input id="recordName" required autofocus value="${escapeHtml(productName)}" placeholder="${key === 'pedido' ? 'Nome do cliente' : 'Produto'}"></label><div class="form-grid"><label>Quantidade<input id="recordQuantity" type="number" min="1" value="1" required></label><label>Valor estimado<input id="recordPrice" value="R$ 0,00" required></label></div><label>Observações<textarea id="recordNotes" placeholder="Informações adicionais"></textarea></label>`;
  if (key === 'periodo') return `<label>Período do relatório<select id="recordPeriod" autofocus><option>01 jul – 05 ago</option><option>Últimos 30 dias</option><option>Últimos 90 dias</option><option>Este ano</option></select></label>`;
  return `<label>Nome / descrição<input id="recordName" required autofocus placeholder="Digite as informações"></label><label>Observações<textarea id="recordNotes" placeholder="Informações adicionais"></textarea></label>`;
}

function openFormModal(type, productName = '') {
  modalState = { mode: 'form', type };
  modalTitle.textContent = normalize(type) === 'periodo' ? 'Selecionar período' : `Novo ${type}`;
  modalDescription.textContent = normalize(type) === 'periodo' ? 'Escolha o intervalo usado nos indicadores.' : 'Preencha os campos para incluir um registro nesta demonstração.';
  modalFields.innerHTML = formFields(type, productName);
  modalSubmit.hidden = false;
  modalSubmit.textContent = normalize(type) === 'periodo' ? 'Aplicar' : 'Salvar';
  cancelModalButton.textContent = 'Cancelar';
  backdrop.hidden = false;
  requestAnimationFrame(() => modalFields.querySelector('[autofocus]')?.focus());
}

function openInfoModal(title, description, html) {
  modalState = { mode: 'info', type: '' };
  modalTitle.textContent = title;
  modalDescription.textContent = description;
  modalFields.innerHTML = html;
  modalSubmit.hidden = true;
  cancelModalButton.textContent = 'Fechar';
  backdrop.hidden = false;
  document.querySelector('#closeModal').focus();
}

function closeModal() {
  backdrop.hidden = true;
  modalFields.replaceChildren();
}

function showDetails(kind, record) {
  if (kind === 'product') {
    const product = products.find(item => item.sku === record);
    if (!product) return;
    openInfoModal(product.name, 'Detalhes do produto selecionado.', `<dl class="detail-list"><div><dt>SKU</dt><dd>${escapeHtml(product.sku)}</dd></div><div><dt>Categoria</dt><dd>${escapeHtml(product.cat)}</dd></div><div><dt>Estoque</dt><dd>${product.stock} unidades</dd></div><div><dt>Mínimo</dt><dd>${product.min} unidades</dd></div><div><dt>Preço</dt><dd>${escapeHtml(product.price)}</dd></div><div><dt>Status</dt><dd>${status(product.status)}</dd></div></dl>`);
  }
  if (kind === 'order') {
    const order = orders.find(item => item[0] === record);
    if (!order) return;
    openInfoModal(`Pedido ${order[0]}`, 'Acompanhamento da solicitação.', `<dl class="detail-list"><div><dt>Cliente</dt><dd>${escapeHtml(order[1])}</dd></div><div><dt>Data</dt><dd>${escapeHtml(order[2])}</dd></div><div><dt>Total</dt><dd>${escapeHtml(order[3])}</dd></div><div><dt>Status</dt><dd>${status(order[4])}</dd></div></dl>`);
  }
  if (kind === 'category') {
    const category = categories[Number(record)];
    if (!category) return;
    openInfoModal(category[0], 'Resumo da categoria.', `<dl class="detail-list"><div><dt>Produtos cadastrados</dt><dd>${category[1]}</dd></div><div><dt>Valor em estoque</dt><dd>${escapeHtml(category[2])}</dd></div><div><dt>Participação visual</dt><dd>${Math.min(category[1], 100)}%</dd></div></dl>`);
  }
  if (kind === 'supplier') {
    const supplier = suppliers[Number(record)];
    if (!supplier) return;
    openInfoModal(supplier[1], 'Informações do fornecedor.', `<dl class="detail-list"><div><dt>Segmento</dt><dd>${escapeHtml(supplier[2])}</dd></div><div><dt>Contato</dt><dd>${escapeHtml(supplier[3])}</dd></div><div><dt>Telefone</dt><dd>${escapeHtml(supplier[4])}</dd></div><div><dt>Status</dt><dd><span class="status disponivel"><i></i>Ativo</span></dd></div></dl>`);
  }
  if (kind === 'movement') {
    const movement = movements[Number(record)];
    if (!movement) return;
    openInfoModal(`${movement[0]} de estoque`, 'Detalhes da movimentação selecionada.', `<dl class="detail-list"><div><dt>Produto</dt><dd>${escapeHtml(movement[1])}</dd></div><div><dt>Quantidade</dt><dd>${escapeHtml(movement[2])} unidades</dd></div><div><dt>Origem</dt><dd>${escapeHtml(movement[3])}</dd></div><div><dt>Data</dt><dd>${escapeHtml(movement[4])}</dd></div></dl>`);
  }
}

function saveModalRecord() {
  const type = normalize(modalState.type);
  const name = document.querySelector('#recordName')?.value.trim() || '';
  const quantity = Math.max(0, Number(document.querySelector('#recordQuantity')?.value || 0));
  const price = document.querySelector('#recordPrice')?.value.trim() || 'R$ 0,00';
  if (type === 'produto') {
    const category = document.querySelector('#recordCategory').value;
    products.unshift({ sku: `NOV-${String(1000 + products.length)}`, name, cat: category, stock: quantity, min: 5, price, status: quantity < 5 ? 'Baixo' : 'Disponível' });
    current = 'produtos';
  } else if (type === 'categoria') {
    categories.unshift([name, 0, 'R$ 0,00', 'blue']);
    current = 'categorias';
  } else if (type === 'fornecedor') {
    const initials = name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
    suppliers.unshift([initials || 'NF', name, 'Novo parceiro', document.querySelector('#recordContact').value.trim(), document.querySelector('#recordPhone').value.trim()]);
    current = 'fornecedores';
  } else if (type === 'movimentacao') {
    const movementType = document.querySelector('#recordMovementType').value;
    const sign = movementType === 'Entrada' ? '+' : '−';
    movements.unshift([movementType, name, `${sign} ${quantity}`, document.querySelector('#recordNotes').value.trim() || 'Registro manual', 'Agora']);
    current = 'movimentacoes';
  } else if (type === 'pedido' || type === 'pedido de compra') {
    const nextNumber = 1043 + orders.length - 5;
    orders.unshift([`#PED-${nextNumber}`, name, '05 ago, 2026', price, 'Aguardando']);
    current = 'pedidos';
  } else if (type === 'periodo') {
    reportPeriod = document.querySelector('#recordPeriod').value;
    current = 'relatorios';
  }
  closeModal();
  render(current);
  showToast(type === 'periodo' ? 'Período do relatório atualizado.' : 'Registro salvo nesta demonstração.');
}

function createPdfBlob() {
  const clean = value => normalize(value).replace(/[^a-z0-9 .,:;#%$\-/]/g, '');
  const lines = [
    'GmbStock - Relatorio demonstrativo',
    `Periodo: ${reportPeriod}`,
    `Produtos cadastrados: ${248 + products.length - 6}`,
    'Valor em estoque: R$ 84.320,00',
    `Pedidos no mes: ${136 + orders.length - 5}`,
    `Itens abaixo do minimo: ${products.filter(product => product.stock < product.min).length}`,
    'Giro de estoque: 3,8x',
    'Margem media: 41,3%'
  ].map(clean);
  const escapePdf = value => value.replace(/([\\()])/g, '\\$1');
  const stream = ['BT', '/F1 18 Tf', '50 790 Td', `(${escapePdf(lines[0])}) Tj`, '/F1 11 Tf', ...lines.slice(1).flatMap(line => ['0 -30 Td', `(${escapePdf(line)}) Tj`]), 'ET'].join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => { offsets.push(pdf.length); pdf += `${index + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n `).join('\n')}\ntrailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

function exportPdf() {
  const url = URL.createObjectURL(createPdfBlob());
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Relatorio-GmbStock.pdf';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Relatório PDF gerado com sucesso.', '↓');
}

function handleAction(action) {
  if (action === 'help') openInfoModal('Central da demonstração', 'Explore os recursos sem depender de servidor.', '<div class="info-copy"><p>Use o menu para navegar entre produtos, categorias, fornecedores, movimentações, pedidos, alertas e relatórios.</p><p>Cadastros feitos aqui permanecem somente durante esta visita. Os relatórios podem ser baixados em PDF.</p></div>');
  if (action === 'profile') openInfoModal('Gustavo Miranda Bueno', 'Perfil demonstrativo do administrador.', '<dl class="detail-list"><div><dt>Função</dt><dd>Administrador</dd></div><div><dt>Empresa</dt><dd>GmbStock</dd></div><div><dt>Acesso</dt><dd>Gestão completa do estoque</dd></div><div><dt>Ambiente</dt><dd>Demonstração local</dd></div></dl>');
  if (action === 'notifications') openInfoModal('Notificações', 'Três atualizações recentes.', '<ul class="notification-list"><li><b>Estoque crítico</b><span>Hub USB-C precisa de reposição.</span></li><li><b>Novo pedido</b><span>Pedido #PED-1042 entrou em separação.</span></li><li><b>Entrada confirmada</b><span>30 cadernos foram adicionados ao estoque.</span></li></ul>');
  if (action === 'export-pdf') exportPdf();
  if (action === 'mark-alerts') { alertSeen = true; render('alertas'); showToast('Todos os alertas foram marcados como vistos.'); }
  if (action === 'select-period') openFormModal('período');
}

function performGlobalSearch(query) {
  const term = normalize(query.trim());
  if (!term) { showToast('Digite algo para iniciar a busca.', '⌕'); return; }
  const productMatches = products.some(product => normalize(`${product.name} ${product.sku} ${product.cat}`).includes(term));
  const orderMatches = orders.some(order => normalize(order.join(' ')).includes(term));
  const supplierMatches = suppliers.some(supplier => normalize(supplier.join(' ')).includes(term));
  if (productMatches) {
    render('produtos');
    const field = document.querySelector('#tableSearch');
    field.value = query;
    field.dispatchEvent(new Event('input'));
    showToast('Resultados encontrados em Produtos.', '⌕');
  } else if (orderMatches) {
    render('pedidos');
    const field = document.querySelector('#tableSearch');
    field.value = query;
    field.dispatchEvent(new Event('input'));
    showToast('Resultados encontrados em Pedidos.', '⌕');
  } else if (supplierMatches) {
    render('fornecedores');
    document.querySelectorAll('.supplier-card').forEach((card, index) => card.hidden = !normalize(suppliers[index].join(' ')).includes(term));
    showToast('Resultados encontrados em Fornecedores.', '⌕');
  } else {
    showToast('Nenhum resultado encontrado.', '!');
  }
}

document.addEventListener('click', event => {
  const navButton = event.target.closest('#mainNav button[data-page]');
  if (navButton) { render(navButton.dataset.page); closeMenu(); return; }

  const goButton = event.target.closest('[data-go]');
  if (goButton) { render(goButton.dataset.go); return; }

  const modalButton = event.target.closest('[data-modal]');
  if (modalButton) { openFormModal(modalButton.dataset.modal, modalButton.dataset.product || ''); return; }

  const actionButton = event.target.closest('[data-action]');
  if (actionButton) { handleAction(actionButton.dataset.action); return; }

  const detailButton = event.target.closest('[data-detail]');
  if (detailButton) { showDetails(detailButton.dataset.detail, detailButton.dataset.record); return; }

  const pageButton = event.target.closest('[data-product-page]');
  if (pageButton && !pageButton.disabled) {
    const value = pageButton.dataset.productPage;
    if (value === 'prev') productPage -= 1;
    else if (value === 'next') productPage += 1;
    else productPage = Number(value);
    updateProductTable();
  }
});

document.querySelector('#menuBtn').addEventListener('click', () => { sidebar.classList.add('open'); overlay.classList.add('show'); });
document.querySelector('#closeMenu').addEventListener('click', closeMenu);
overlay.addEventListener('click', closeMenu);
document.querySelector('#closeModal').addEventListener('click', closeModal);
cancelModalButton.addEventListener('click', closeModal);
backdrop.addEventListener('click', event => { if (event.target === backdrop) closeModal(); });
modalForm.addEventListener('submit', event => {
  event.preventDefault();
  if (modalState.mode === 'form') saveModalRecord();
});

const globalSearch = document.querySelector('#globalSearch');
globalSearch.addEventListener('keydown', event => { if (event.key === 'Enter') performGlobalSearch(globalSearch.value); });
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); globalSearch.focus(); }
  if (event.key === 'Escape') { if (!backdrop.hidden) closeModal(); else closeMenu(); }
});

render();
