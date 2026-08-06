(function () {
  const field = (key, label, type = 'text', options = [], extra = {}) => ({ key, label, type, options, ...extra });
  const colors = [
    ['#f0bd68', '#8aa9ff', '#1a2033', '#090e19'],
    ['#55d6a9', '#4aa8ff', '#102b2a', '#071615'],
    ['#ff8e6e', '#f5c05b', '#342019', '#160d0a'],
    ['#9d8cff', '#5cc8ff', '#211b3d', '#0d0b1c'],
    ['#45c8d8', '#80e2a7', '#102d35', '#07161c']
  ];

  function project(definition) {
    const palette = colors[(definition.order - 4) % colors.length];
    const [accent, secondary, backgroundStart, backgroundEnd] = palette;
    return {
      folder: definition.folder,
      order: definition.order,
      project_name: definition.name,
      kicker: `Demonstração empresarial • 2026`,
      bio: definition.bio,
      category: definition.category,
      featured: Boolean(definition.featured),
      technologies: ['JavaScript', 'CRUD local', 'Filtros', 'Responsivo', definition.highlight],
      visual: {
        type: 'icon',
        icon: definition.icon,
        title: definition.name,
        label_lines: definition.label,
        cover_image: '',
        colors: {
          accent,
          secondary,
          background_start: backgroundStart,
          background_end: backgroundEnd,
          glow_primary: `${accent}55`,
          glow_secondary: `${secondary}38`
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
      },
      app: {
        description: definition.description,
        entity: definition.entity,
        entities: definition.entities,
        idPrefix: definition.idPrefix,
        statuses: definition.statuses,
        fields: definition.fields,
        records: definition.records,
        insight: definition.insight,
        accent,
        secondary
      }
    };
  }

  window.BUSINESS_PROJECTS = {
    '4_gmbflow': project({
      folder: '4_gmbflow', order: 4, name: 'GmbFlow', category: 'Produtividade', featured: true,
      icon: 'bi-kanban-fill', label: ['GESTÃO DE TAREFAS', '+ FLUXO KANBAN'], highlight: 'Kanban', idPrefix: 'TF',
      bio: 'Organização de tarefas, responsáveis, prioridades e prazos em um fluxo visual para equipes.',
      description: 'Acompanhe entregas da equipe e mova cada atividade até a conclusão.', entity: 'tarefa', entities: 'tarefas',
      statuses: ['Planejada', 'Em andamento', 'Em revisão', 'Concluída'],
      fields: [field('title','Tarefa'), field('responsible','Responsável'), field('priority','Prioridade','select',['Baixa','Média','Alta','Crítica']), field('due','Prazo','date')],
      records: [
        {id:'TF-104',title:'Revisar relatório mensal',responsible:'Gustavo',priority:'Alta',due:'2026-08-08',status:'Em andamento'},
        {id:'TF-105',title:'Atualizar cadastro de fornecedores',responsible:'Marina',priority:'Média',due:'2026-08-10',status:'Planejada'},
        {id:'TF-106',title:'Validar planilha financeira',responsible:'Gustavo',priority:'Crítica',due:'2026-08-07',status:'Em revisão'},
        {id:'TF-107',title:'Organizar documentos digitais',responsible:'Lucas',priority:'Baixa',due:'2026-08-12',status:'Concluída'}
      ], insight: 'Priorize atividades críticas e acompanhe gargalos antes do vencimento.'
    }),
    '5_caixa360': project({
      folder:'5_caixa360',order:5,name:'Caixa360',category:'Financeiro',featured:true,
      icon:'bi-graph-up-arrow',label:['CONTROLE FINANCEIRO','+ FLUXO DE CAIXA'],highlight:'Finanças',idPrefix:'LC',
      bio:'Controle de receitas, despesas, categorias e vencimentos com visão clara do fluxo de caixa.',
      description:'Registre lançamentos e acompanhe a saúde financeira da operação.',entity:'lançamento',entities:'lançamentos',
      statuses:['Previsto','Pago','Recebido','Atrasado'],
      fields:[field('title','Descrição'),field('category','Categoria','select',['Vendas','Serviços','Fornecedores','Impostos','Operacional']),field('amount','Valor','number',[],{format:'currency'}),field('due','Vencimento','date')],
      records:[
        {id:'LC-301',title:'Venda corporativa',category:'Vendas',amount:4850,due:'2026-08-06',status:'Recebido'},
        {id:'LC-302',title:'Assinaturas de software',category:'Operacional',amount:740,due:'2026-08-09',status:'Previsto'},
        {id:'LC-303',title:'Pagamento fornecedor Alfa',category:'Fornecedores',amount:2180,due:'2026-08-05',status:'Atrasado'},
        {id:'LC-304',title:'Consultoria administrativa',category:'Serviços',amount:3200,due:'2026-08-12',status:'Previsto'}
      ],insight:'Visualize compromissos futuros e trate lançamentos atrasados primeiro.'
    }),
    '6_atende-mais': project({
      folder:'6_atende-mais',order:6,name:'Atende+',category:'Atendimento',featured:true,
      icon:'bi-headset',label:['CENTRAL DE ATENDIMENTO','+ GESTÃO DE CHAMADOS'],highlight:'SLA',idPrefix:'CH',
      bio:'Central de chamados com prioridade, responsável, canal e acompanhamento de atendimento.',
      description:'Organize solicitações de clientes e acompanhe cada chamado até a solução.',entity:'chamado',entities:'chamados',
      statuses:['Novo','Em atendimento','Aguardando cliente','Resolvido'],
      fields:[field('title','Assunto'),field('customer','Cliente'),field('channel','Canal','select',['WhatsApp','E-mail','Telefone','Portal']),field('priority','Prioridade','select',['Baixa','Média','Alta','Urgente'])],
      records:[
        {id:'CH-820',title:'Dúvida sobre entrega',customer:'Mercado Central',channel:'WhatsApp',priority:'Alta',status:'Em atendimento'},
        {id:'CH-821',title:'Atualização cadastral',customer:'Ana Ribeiro',channel:'E-mail',priority:'Baixa',status:'Novo'},
        {id:'CH-822',title:'Acesso ao portal',customer:'Grupo Horizonte',channel:'Telefone',priority:'Urgente',status:'Aguardando cliente'},
        {id:'CH-823',title:'Segunda via de documento',customer:'Paulo Lima',channel:'Portal',priority:'Média',status:'Resolvido'}
      ],insight:'Chamados urgentes e novos ficam visíveis para reduzir o tempo de primeira resposta.'
    }),
    '7_vendaflow-crm': project({
      folder:'7_vendaflow-crm',order:7,name:'VendaFlow CRM',category:'Comercial',icon:'bi-funnel-fill',label:['PIPELINE COMERCIAL','+ GESTÃO DE CLIENTES'],highlight:'CRM',idPrefix:'OP',
      bio:'Pipeline de oportunidades com empresas, valores, responsáveis e próximas ações comerciais.',
      description:'Acompanhe negociações desde o primeiro contato até o fechamento.',entity:'oportunidade',entities:'oportunidades',
      statuses:['Prospecção','Qualificação','Proposta','Fechada'],
      fields:[field('title','Oportunidade'),field('company','Empresa'),field('amount','Valor estimado','number',[],{format:'currency'}),field('owner','Responsável')],
      records:[
        {id:'OP-041',title:'Plano de atendimento',company:'Vila Norte',amount:7800,owner:'Gustavo',status:'Proposta'},
        {id:'OP-042',title:'Automação de estoque',company:'Comercial Nunes',amount:12600,owner:'Bianca',status:'Qualificação'},
        {id:'OP-043',title:'Dashboard financeiro',company:'Orbe Serviços',amount:5400,owner:'Gustavo',status:'Prospecção'},
        {id:'OP-044',title:'Portal interno',company:'Lumi Transportes',amount:9200,owner:'Caio',status:'Fechada'}
      ],insight:'Concentre o acompanhamento nas propostas abertas de maior valor.'
    }),
    '8_agendapro': project({
      folder:'8_agendapro',order:8,name:'AgendaPro',category:'Atendimento',icon:'bi-calendar2-check-fill',label:['AGENDA INTELIGENTE','+ CONFIRMAÇÕES'],highlight:'Agenda',idPrefix:'AG',
      bio:'Agendamentos com serviço, cliente, profissional, data e confirmação em uma agenda simples.',
      description:'Organize horários e reduza conflitos de atendimento.',entity:'agendamento',entities:'agendamentos',
      statuses:['Pendente','Confirmado','Em atendimento','Concluído'],
      fields:[field('title','Serviço'),field('customer','Cliente'),field('professional','Profissional'),field('due','Data e horário','datetime-local')],
      records:[
        {id:'AG-210',title:'Reunião de diagnóstico',customer:'Empresa Sol',professional:'Gustavo',due:'2026-08-07T09:30',status:'Confirmado'},
        {id:'AG-211',title:'Apresentação comercial',customer:'Grupo Atlas',professional:'Marina',due:'2026-08-07T14:00',status:'Pendente'},
        {id:'AG-212',title:'Revisão de processo',customer:'Loja Horizonte',professional:'Gustavo',due:'2026-08-08T10:00',status:'Em atendimento'},
        {id:'AG-213',title:'Treinamento de equipe',customer:'Norte Distribuição',professional:'Lucas',due:'2026-08-09T15:30',status:'Concluído'}
      ],insight:'Confirme os agendamentos pendentes para diminuir faltas e horários ociosos.'
    }),
    '9_orcafacil': project({
      folder:'9_orcafacil',order:9,name:'OrçaFácil',category:'Comercial',icon:'bi-receipt-cutoff',label:['ORÇAMENTOS RÁPIDOS','+ CONTROLE COMERCIAL'],highlight:'Orçamentos',idPrefix:'OR',
      bio:'Criação e acompanhamento de orçamentos com cliente, valor, validade e situação comercial.',
      description:'Centralize propostas e acompanhe quais orçamentos precisam de retorno.',entity:'orçamento',entities:'orçamentos',
      statuses:['Rascunho','Enviado','Aprovado','Recusado'],
      fields:[field('title','Descrição'),field('customer','Cliente'),field('amount','Valor total','number',[],{format:'currency'}),field('due','Validade','date')],
      records:[
        {id:'OR-611',title:'Implantação administrativa',customer:'Café Imperial',amount:6400,due:'2026-08-15',status:'Enviado'},
        {id:'OR-612',title:'Treinamento Office',customer:'Rede Ponto',amount:2800,due:'2026-08-18',status:'Rascunho'},
        {id:'OR-613',title:'Painel de indicadores',customer:'Via Centro',amount:5100,due:'2026-08-20',status:'Aprovado'},
        {id:'OR-614',title:'Organização documental',customer:'Lima Contábil',amount:1900,due:'2026-08-12',status:'Recusado'}
      ],insight:'Orçamentos enviados sem retorno merecem uma próxima ação comercial.'
    }),
    '10_compracerta': project({
      folder:'10_compracerta',order:10,name:'CompraCerta',category:'Compras',icon:'bi-cart-check-fill',label:['SOLICITAÇÕES DE COMPRA','+ APROVAÇÕES'],highlight:'Compras',idPrefix:'SC',
      bio:'Solicitações de compra com departamento, fornecedor, valor e fluxo de aprovação.',
      description:'Dê visibilidade às compras internas e evite solicitações perdidas.',entity:'solicitação',entities:'solicitações',
      statuses:['Solicitada','Em cotação','Aprovada','Comprada'],
      fields:[field('title','Item ou serviço'),field('department','Departamento'),field('supplier','Fornecedor'),field('amount','Valor estimado','number',[],{format:'currency'})],
      records:[
        {id:'SC-155',title:'Monitores 24 polegadas',department:'Tecnologia',supplier:'Tech Mais',amount:4600,status:'Em cotação'},
        {id:'SC-156',title:'Material de escritório',department:'Administrativo',supplier:'Papelaria Sul',amount:870,status:'Aprovada'},
        {id:'SC-157',title:'Uniformes da equipe',department:'Operações',supplier:'Malha Forte',amount:3150,status:'Solicitada'},
        {id:'SC-158',title:'Licenças de software',department:'Financeiro',supplier:'Cloud Brasil',amount:2280,status:'Comprada'}
      ],insight:'Compare itens em cotação e acompanhe aprovações para evitar atrasos operacionais.'
    }),
    '11_doctrack': project({
      folder:'11_doctrack',order:11,name:'DocTrack',category:'Administrativo',icon:'bi-folder-check',label:['CONTROLE DOCUMENTAL','+ PROTOCOLOS'],highlight:'Documentos',idPrefix:'DC',
      bio:'Protocolo de documentos com tipo, responsável, prazo e histórico de andamento.',
      description:'Acompanhe documentos importantes e seus vencimentos em um só lugar.',entity:'documento',entities:'documentos',
      statuses:['Recebido','Em análise','Pendente','Arquivado'],
      fields:[field('title','Documento'),field('category','Tipo','select',['Contrato','Fiscal','Pessoal','Operacional']),field('responsible','Responsável'),field('due','Vencimento','date')],
      records:[
        {id:'DC-901',title:'Contrato de prestação',category:'Contrato',responsible:'Jurídico',due:'2026-09-02',status:'Em análise'},
        {id:'DC-902',title:'Certidão negativa',category:'Fiscal',responsible:'Financeiro',due:'2026-08-22',status:'Pendente'},
        {id:'DC-903',title:'Ficha de integração',category:'Pessoal',responsible:'RH',due:'2026-08-11',status:'Recebido'},
        {id:'DC-904',title:'Procedimento de estoque',category:'Operacional',responsible:'Gustavo',due:'2026-10-01',status:'Arquivado'}
      ],insight:'Vencimentos próximos e documentos pendentes são destacados para evitar riscos.'
    }),
    '12_peoplehub': project({
      folder:'12_peoplehub',order:12,name:'PeopleHub',category:'Pessoas',icon:'bi-people-fill',label:['GESTÃO DE PESSOAS','+ DEPARTAMENTOS'],highlight:'RH',idPrefix:'CL',
      bio:'Cadastro de colaboradores com departamento, cargo, gestor e situação profissional.',
      description:'Consulte rapidamente a estrutura da equipe e seus dados organizacionais.',entity:'colaborador',entities:'colaboradores',
      statuses:['Ativo','Em férias','Afastado','Desligado'],
      fields:[field('title','Nome completo'),field('department','Departamento','select',['Administrativo','Comercial','Financeiro','Tecnologia','Operações']),field('role','Cargo'),field('manager','Gestor')],
      records:[
        {id:'CL-071',title:'Amanda Souza',department:'Administrativo',role:'Assistente',manager:'Carla Nunes',status:'Ativo'},
        {id:'CL-072',title:'Bruno Matos',department:'Comercial',role:'Consultor',manager:'Paulo Reis',status:'Em férias'},
        {id:'CL-073',title:'Carla Nunes',department:'Financeiro',role:'Coordenadora',manager:'Diretoria',status:'Ativo'},
        {id:'CL-074',title:'Diego Alves',department:'Tecnologia',role:'Analista',manager:'Renata Melo',status:'Afastado'}
      ],insight:'Tenha uma visão atualizada de disponibilidade e distribuição dos colaboradores.'
    }),
    '13_pontosimples': project({
      folder:'13_pontosimples',order:13,name:'PontoSimples',category:'Pessoas',icon:'bi-clock-history',label:['JORNADA DE TRABALHO','+ REGISTROS LOCAIS'],highlight:'Ponto',idPrefix:'PT',
      bio:'Registro demonstrativo de jornada com colaborador, data, entrada, saída e situação.',
      description:'Acompanhe marcações diárias e identifique registros que precisam de ajuste.',entity:'registro',entities:'registros',
      statuses:['Completo','Em andamento','Ajuste solicitado','Aprovado'],
      fields:[field('title','Colaborador'),field('date','Data','date'),field('start','Entrada','time'),field('end','Saída','time')],
      records:[
        {id:'PT-501',title:'Amanda Souza',date:'2026-08-06',start:'08:02',end:'17:05',status:'Completo'},
        {id:'PT-502',title:'Bruno Matos',date:'2026-08-06',start:'08:15',end:'',status:'Em andamento'},
        {id:'PT-503',title:'Carla Nunes',date:'2026-08-05',start:'07:58',end:'16:46',status:'Aprovado'},
        {id:'PT-504',title:'Diego Alves',date:'2026-08-05',start:'09:21',end:'17:34',status:'Ajuste solicitado'}
      ],insight:'Registros incompletos ou com ajuste ficam visíveis para conferência.'
    }),
    '14_manutencao360': project({
      folder:'14_manutencao360',order:14,name:'Manutenção360',category:'Operações',icon:'bi-tools',label:['ORDENS DE SERVIÇO','+ MANUTENÇÃO'],highlight:'Ativos',idPrefix:'OS',
      bio:'Ordens de serviço para equipamentos com tipo, técnico, custo e andamento da manutenção.',
      description:'Controle manutenções corretivas e preventivas sem perder prazos.',entity:'ordem de serviço',entities:'ordens de serviço',
      statuses:['Aberta','Agendada','Em execução','Finalizada'],
      fields:[field('title','Equipamento'),field('maintenance','Tipo','select',['Preventiva','Corretiva','Inspeção']),field('technician','Técnico'),field('amount','Custo estimado','number',[],{format:'currency'})],
      records:[
        {id:'OS-330',title:'Impressora setor fiscal',maintenance:'Corretiva',technician:'Rafael',amount:480,status:'Em execução'},
        {id:'OS-331',title:'Ar-condicionado recepção',maintenance:'Preventiva',technician:'ClimaTec',amount:320,status:'Agendada'},
        {id:'OS-332',title:'Empilhadeira 02',maintenance:'Inspeção',technician:'Mecânica Sul',amount:690,status:'Aberta'},
        {id:'OS-333',title:'Notebook comercial',maintenance:'Corretiva',technician:'TI interno',amount:260,status:'Finalizada'}
      ],insight:'Ordens abertas e equipamentos críticos devem receber prioridade operacional.'
    }),
    '15_qualicheck': project({
      folder:'15_qualicheck',order:15,name:'QualiCheck',category:'Qualidade',icon:'bi-clipboard2-check-fill',label:['CHECKLISTS E AUDITORIAS','+ QUALIDADE'],highlight:'Auditoria',idPrefix:'QA',
      bio:'Checklists de qualidade com setor, auditor, pontuação e tratamento de não conformidades.',
      description:'Padronize verificações e acompanhe planos de correção.',entity:'auditoria',entities:'auditorias',
      statuses:['Planejada','Em execução','Correção necessária','Aprovada'],
      fields:[field('title','Checklist'),field('department','Setor'),field('auditor','Auditor'),field('score','Pontuação','number')],
      records:[
        {id:'QA-080',title:'Organização do estoque',department:'Logística',auditor:'Gustavo',score:86,status:'Correção necessária'},
        {id:'QA-081',title:'Atendimento ao cliente',department:'Comercial',auditor:'Marina',score:94,status:'Aprovada'},
        {id:'QA-082',title:'Documentação fiscal',department:'Financeiro',auditor:'Carla',score:0,status:'Planejada'},
        {id:'QA-083',title:'Segurança de acesso',department:'Tecnologia',auditor:'Diego',score:72,status:'Em execução'}
      ],insight:'Pontuações baixas indicam onde concentrar planos de melhoria.'
    }),
    '16_rotaestoque': project({
      folder:'16_rotaestoque',order:16,name:'RotaEstoque',category:'Logística',icon:'bi-boxes',label:['SEPARAÇÃO DE PEDIDOS','+ CONFERÊNCIA'],highlight:'Picking',idPrefix:'PK',
      bio:'Fluxo de separação de pedidos com rota, responsável, quantidade e conferência final.',
      description:'Organize o picking e acompanhe pedidos até a expedição.',entity:'separação',entities:'separações',
      statuses:['Na fila','Separando','Conferência','Expedido'],
      fields:[field('title','Pedido'),field('route','Rota'),field('responsible','Separador'),field('items','Itens','number')],
      records:[
        {id:'PK-721',title:'Pedido #1048',route:'A-01 → B-04',responsible:'Caio',items:12,status:'Separando'},
        {id:'PK-722',title:'Pedido #1049',route:'C-02 → D-01',responsible:'Nina',items:7,status:'Na fila'},
        {id:'PK-723',title:'Pedido #1050',route:'A-03 → C-05',responsible:'Caio',items:19,status:'Conferência'},
        {id:'PK-724',title:'Pedido #1047',route:'B-02 → D-03',responsible:'Luan',items:5,status:'Expedido'}
      ],insight:'Acompanhe filas e conferências para reduzir o tempo de expedição.'
    }),
    '17_insightbi': project({
      folder:'17_insightbi',order:17,name:'InsightBI',category:'Análise',icon:'bi-bar-chart-fill',label:['INDICADORES DE NEGÓCIO','+ ANÁLISE VISUAL'],highlight:'Indicadores',idPrefix:'IN',
      bio:'Painel de indicadores com área, responsável, meta, resultado e situação do período.',
      description:'Reúna indicadores essenciais e identifique metas que precisam de ação.',entity:'indicador',entities:'indicadores',
      statuses:['Não iniciado','Em acompanhamento','Meta atingida','Abaixo da meta'],
      fields:[field('title','Indicador'),field('department','Área'),field('target','Meta','number'),field('result','Resultado','number')],
      records:[
        {id:'IN-011',title:'Tempo médio de atendimento',department:'Suporte',target:15,result:18,status:'Abaixo da meta'},
        {id:'IN-012',title:'Conversão de propostas',department:'Comercial',target:32,result:36,status:'Meta atingida'},
        {id:'IN-013',title:'Acurácia de estoque',department:'Logística',target:98,result:96,status:'Em acompanhamento'},
        {id:'IN-014',title:'Documentos digitalizados',department:'Administrativo',target:500,result:0,status:'Não iniciado'}
      ],insight:'Indicadores abaixo da meta devem gerar uma ação com responsável e prazo.'
    }),
    '18_treinahub': project({
      folder:'18_treinahub',order:18,name:'TreinaHub',category:'Pessoas',icon:'bi-mortarboard-fill',label:['TRILHAS DE TREINAMENTO','+ PROGRESSO'],highlight:'LMS',idPrefix:'TR',
      bio:'Trilhas internas de treinamento com participante, área, progresso e conclusão.',
      description:'Acompanhe o desenvolvimento da equipe em treinamentos essenciais.',entity:'matrícula',entities:'matrículas',
      statuses:['Não iniciado','Em andamento','Avaliação','Concluído'],
      fields:[field('title','Treinamento'),field('student','Participante'),field('department','Área'),field('progress','Progresso (%)','number')],
      records:[
        {id:'TR-401',title:'Excel para rotinas administrativas',student:'Amanda',department:'Administrativo',progress:72,status:'Em andamento'},
        {id:'TR-402',title:'Atendimento de excelência',student:'Bruno',department:'Comercial',progress:100,status:'Concluído'},
        {id:'TR-403',title:'Segurança da informação',student:'Carla',department:'Financeiro',progress:40,status:'Em andamento'},
        {id:'TR-404',title:'Integração de novos colaboradores',student:'Diego',department:'Tecnologia',progress:0,status:'Não iniciado'}
      ],insight:'Identifique treinamentos parados e acompanhe a evolução de cada participante.'
    }),
    '19_reembolsa': project({
      folder:'19_reembolsa',order:19,name:'Reembolsa',category:'Financeiro',icon:'bi-wallet2',label:['DESPESAS CORPORATIVAS','+ APROVAÇÃO'],highlight:'Reembolsos',idPrefix:'RB',
      bio:'Solicitações de reembolso com colaborador, categoria, valor e fluxo de aprovação.',
      description:'Organize despesas corporativas e acompanhe aprovações com transparência.',entity:'reembolso',entities:'reembolsos',
      statuses:['Enviado','Em análise','Aprovado','Pago'],
      fields:[field('title','Descrição'),field('employee','Colaborador'),field('category','Categoria','select',['Transporte','Alimentação','Hospedagem','Materiais']),field('amount','Valor','number',[],{format:'currency'})],
      records:[
        {id:'RB-261',title:'Visita ao cliente',employee:'Bruno',category:'Transporte',amount:86.5,status:'Em análise'},
        {id:'RB-262',title:'Almoço em treinamento',employee:'Amanda',category:'Alimentação',amount:54.9,status:'Aprovado'},
        {id:'RB-263',title:'Compra emergencial',employee:'Gustavo',category:'Materiais',amount:129.8,status:'Enviado'},
        {id:'RB-264',title:'Viagem comercial',employee:'Marina',category:'Hospedagem',amount:420,status:'Pago'}
      ],insight:'Solicitações em análise ficam centralizadas para acelerar o reembolso.'
    }),
    '20_api-watch': project({
      folder:'20_api-watch',order:20,name:'API Watch',category:'Tecnologia',icon:'bi-activity',label:['MONITOR DE SERVIÇOS','+ DISPONIBILIDADE'],highlight:'APIs',idPrefix:'SV',
      bio:'Monitor demonstrativo de serviços com ambiente, latência, disponibilidade e estado atual.',
      description:'Acompanhe serviços essenciais e identifique rapidamente instabilidades.',entity:'serviço',entities:'serviços',
      statuses:['Operacional','Instável','Em manutenção','Indisponível'],
      fields:[field('title','Serviço'),field('environment','Ambiente','select',['Produção','Homologação','Desenvolvimento']),field('latency','Latência (ms)','number'),field('uptime','Disponibilidade (%)','number')],
      records:[
        {id:'SV-001',title:'API de autenticação',environment:'Produção',latency:118,uptime:99.98,status:'Operacional'},
        {id:'SV-002',title:'Serviço de notificações',environment:'Produção',latency:640,uptime:98.74,status:'Instável'},
        {id:'SV-003',title:'Gateway de pagamentos',environment:'Homologação',latency:0,uptime:99.12,status:'Em manutenção'},
        {id:'SV-004',title:'API de relatórios',environment:'Desenvolvimento',latency:210,uptime:97.9,status:'Operacional'}
      ],insight:'Latência alta e indisponibilidade exigem investigação antes de afetar usuários.'
    })
  };
})();
