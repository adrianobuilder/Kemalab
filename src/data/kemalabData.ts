export const BRAND_ASSETS = {
  logo: '/assets/aistudio/kemalab-logo-light.png',
  logoLight: '/assets/aistudio/kemalab-logo-light.png',
  logoDark: '/assets/aistudio/kemalab-logo-dark.png',
  heroSculpture: '/src/assets/images/hero_liquid_sculpture_1795982204143.jpg',
  strataLayers: '/src/assets/images/strata_isometric_layers_1795982205307.jpg',
};

export interface NavChapter {
  id: string;
  label: string;
  menuIndex: string;
  menuLabel: string;
  target: string;
}

export const NAV_CHAPTERS: NavChapter[] = [
  { id: 'hero', label: 'INÍCIO', menuIndex: '01', menuLabel: 'Início', target: 'top' },
  { id: 'portfolio', label: 'PORTFÓLIO', menuIndex: '02', menuLabel: 'Portfólio & Cases', target: 'portfolio' },
  { id: 'resultados', label: 'RESULTADOS', menuIndex: '03', menuLabel: 'Prova Social & Métricas', target: '#resultados' },
  { id: 'engenharia', label: 'ENGENHARIA', menuIndex: '04', menuLabel: 'Engenharia, Serviços & Stack', target: '#engenharia' },
  { id: 'processo', label: 'PROCESSO', menuIndex: '05', menuLabel: 'Processo & O Estúdio', target: '#processo' },
  { id: 'faq', label: 'FAQ', menuIndex: '06', menuLabel: 'Perguntas Frequentes', target: '#faq' },
  { id: 'diagnostico', label: 'DIAGNÓSTICO', menuIndex: '07', menuLabel: 'Solicitar Diagnóstico', target: '#diagnostico' },
];

export const TOP_NAV_IDS = ['portfolio', 'engenharia', 'processo', 'diagnostico'] as const;

export interface PortfolioCase {
  id: string;
  title: string;
  category: string;
  year: string;
  metric: string;
  image: string;
  alt: string;
  summary: string;
  architecture: string;
  deliverables: string[];
  whatsappPrompt: string;
}

export const PORTFOLIO_CASES: Record<'kfit' | 'aurum' | 'atlas' | 'veloflow', PortfolioCase> = {
  kfit: {
    id: 'kfit',
    title: 'K Fit',
    category: 'Produto SaaS · Fitness & Retenção',
    year: '2026',
    metric: '+68% retenção ativa em 90 dias',
    image: '/src/assets/images/case_kfit_mockup_1795982209877.jpg',
    alt: 'Mockup de estúdio escuro da plataforma SaaS K Fit em laptop e dois smartphones',
    summary:
      'Plataforma SaaS completa de prescrição de treinos e acompanhamento de alunos com painéis de evolução em tempo real, área do assinante mobile-first e cobrança recorrente integrada.',
    architecture:
      'React + TypeScript + Supabase Auth/Postgres com sincronização em tempo real, design system dark-mode de alta legibilidade e onboarding automatizado via WhatsApp.',
    deliverables: ['Design System Dark Mode', 'Web App SaaS Responsivo', 'Painel do Treinador & Aluno'],
    whatsappPrompt: 'Olá, Agência KemaLab! Vi o case K Fit no portfólio e quero desenvolver um produto SaaS nesse nível.',
  },
  aurum: {
    id: 'aurum',
    title: 'Clínica Aurum',
    category: 'Site de Conversão · Odontologia Estética',
    year: '2026',
    metric: '3,4x mais agendamentos qualificados',
    image: '/src/assets/images/case_aurum_mockup_1795982210481.jpg',
    alt: 'Apresentação editorial do site de luxo da Clínica Aurum em monitor minimalista',
    summary:
      'Experiência digital editorial criada para posicionar a clínica no segmento de alto padrão em São Paulo, combinando direção de arte serena, prova clínica e triagem imediata no WhatsApp.',
    architecture:
      'Arquitetura ultra-rápida com carregamento sub-segundo, SEO local estruturado para buscas de alto valor no Google e fluxo direto de pré-agendamento.',
    deliverables: ['Direção de Arte Editorial', 'Copywriting de Conversão', 'SEO Local São Paulo'],
    whatsappPrompt: 'Olá, Agência KemaLab! Vi o case Clínica Aurum no portfólio e quero um site de alto padrão para meu negócio.',
  },
  atlas: {
    id: 'atlas',
    title: 'Studio Atlas',
    category: 'Vitrine Editorial · Arquitetura Contemporânea',
    year: '2026',
    metric: '99/100 Performance · Core Web Vitals',
    image: '/src/assets/images/case_atlas_mockup_1795982209570.jpg',
    alt: 'Vitrine digital minimalista do Studio Atlas com linhas douradas e fotografia arquitetônica',
    summary:
      'Portfólio arquitetônico de rigor suíço desenhado para valorizar grandes projetos residenciais e corporativos com ritmo editorial, grid geométrico fino e transições cinematográficas.',
    architecture:
      'Engine de mídia otimizada com carregamento progressivo, navegação fluida orientada por gestos e CMS enxuto para publicação contínua de obras.',
    deliverables: ['Identidade Web Arquitetônica', 'Coreografia de Scroll', 'Galeria de Obras em Alta Resolução'],
    whatsappPrompt: 'Olá, Agência KemaLab! Vi o case Studio Atlas no portfólio e quero elevar o posicionamento digital da minha marca.',
  },
  veloflow: {
    id: 'veloflow',
    title: 'VeloFlow IA',
    category: 'Automação & IA · WhatsApp + CRM',
    year: '2026',
    metric: 'Resposta comercial em < 8 segundos',
    image: '/src/assets/images/case_veloflow_mockup_1795982211111.jpg',
    alt: 'Visualização isométrica 3D em vidro fumê e fibras douradas da arquitetura VeloFlow IA',
    summary:
      'Sistema de atendimento comercial inteligente 24h via WhatsApp capaz de qualificar leads, responder dúvidas técnicas, consultar agenda e atualizar o CRM sem intervenção manual.',
    architecture:
      'Orquestração n8n + API oficial do WhatsApp + agentes de IA com base de conhecimento controlada, roteamento humano inteligente e painel de métricas.',
    deliverables: ['Agente de Qualificação 24h', 'Integração n8n + CRM', 'Alertas Comerciais em Tempo Real'],
    whatsappPrompt: 'Olá, Agência KemaLab! Vi o case VeloFlow IA no portfólio e quero automatizar meu atendimento no WhatsApp com IA.',
  },
};

export interface PortfolioPair {
  id: string;
  label: string;
  leftId: keyof typeof PORTFOLIO_CASES;
  rightId: keyof typeof PORTFOLIO_CASES;
}

export const PORTFOLIO_PAIRS: PortfolioPair[] = [
  { id: 'pair-1', label: 'K Fit + Aurum', leftId: 'kfit', rightId: 'aurum' },
  { id: 'pair-2', label: 'Studio Atlas + VeloFlow', leftId: 'atlas', rightId: 'veloflow' },
];

export interface ClientPartner {
  name: string;
  sector: string;
  scope: string;
  result: string;
}

export const CLIENT_PARTNERS: ClientPartner[] = [
  {
    name: 'K FIT',
    sector: 'SaaS Fitness',
    scope: 'Plataforma Web + App Mobile-First',
    result: '+68% retenção ativa em 90 dias',
  },
  {
    name: 'CLÍNICA AURUM',
    sector: 'Odontologia Estética',
    scope: 'Site Editorial + Triagem WhatsApp',
    result: '3,4× mais agendamentos particulares',
  },
  {
    name: 'STUDIO ATLAS',
    sector: 'Arquitetura',
    scope: 'Vitrine Editorial & Coreografia de Scroll',
    result: '99/100 Core Web Vitals · +2,2× propostas',
  },
  {
    name: 'VELOFLOW',
    sector: 'Automação B2B',
    scope: 'Agentes de IA 24h + n8n + CRM',
    result: 'Resposta comercial em < 8 segundos',
  },
  {
    name: 'VÉRTICE CAPITAL',
    sector: 'Gestão Patrimonial',
    scope: 'Flagship Institucional de Alta Confiança',
    result: '+185% reuniões qualificadas B2B',
  },
  {
    name: 'NORDIC DERMA',
    sector: 'Medicina Estética',
    scope: 'Reposicionamento + SEO Local São Paulo',
    result: '+3,1× consultas de alto ticket',
  },
];

export interface ImpactMetric {
  value: string;
  label: string;
  context: string;
}

export const IMPACT_METRICS: ImpactMetric[] = [
  {
    value: '42+',
    label: 'Projetos em produção',
    context: 'Sites autorais, plataformas SaaS e fluxos de IA ativos no Brasil.',
  },
  {
    value: '7 dias',
    label: 'Prazo médio de site',
    context: 'Do diagnóstico comercial ao deploy com SEO técnico e Core Web Vitals.',
  },
  {
    value: '3,1×',
    label: 'Mais leads qualificados',
    context: 'Média observada em 90 dias após reposicionamento editorial + triagem.',
  },
  {
    value: '< 10s',
    label: 'Resposta no WhatsApp',
    context: 'Atendimento autônomo 24/7 integrado ao CRM e agenda da equipe.',
  },
];

export interface Testimonial {
  quote: string;
  outcome: string;
  author: string;
  role: string;
  company: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'Nosso site antigo não refletia o valor das consultas e perdíamos pacientes no primeiro contato. A KemaLab refez toda a narrativa visual e conectou o agendamento direto ao WhatsApp.',
    outcome: '3,4× mais agendamentos particulares nos primeiros 60 dias',
    author: 'Dr. Henrique Valente',
    role: 'Sócio-Diretor',
    company: 'Clínica Aurum · São Paulo',
  },
  {
    quote:
      'Precisávamos tirar o produto do papel com arquitetura séria, sem gambiarras. Em poucas semanas tínhamos painel web, área do aluno mobile-first e recorrência rodando liso.',
    outcome: '+68% de retenção ativa no primeiro trimestre',
    author: 'Rafael Mendes',
    role: 'Fundador & CEO',
    company: 'K Fit Plataforma SaaS',
  },
  {
    quote:
      'A precisão estética e o cuidado com cada detalhe tipográfico colocaram nosso escritório no mesmo patamar visual dos grandes estúdios internacionais.',
    outcome: '99/100 em performance · +2,2× propostas corporativas',
    author: 'Camila Ferraz',
    role: 'Arquiteta Titular',
    company: 'Studio Atlas · Jardins, SP',
  },
];

export interface StrataStep {
  number: string;
  kicker: string;
  title: string;
  description: string;
  metrics: [string, string];
  scale: number;
  focalOffsetY: number;
}

export const STRATA_STEPS: StrataStep[] = [
  {
    number: '01',
    kicker: '01 — CAMADA DE INTERFACE',
    title: 'DESIGN EDITORIAL & CONVERSÃO',
    description:
      'Direção de arte sob medida com hierarquia tipográfica cirúrgica, copy comercial orientada a fechamento e performance técnica preparada para dominar o Google local.',
    metrics: ['Até 7 dias', 'SEO Técnico'],
    scale: 1.0,
    focalOffsetY: -6,
  },
  {
    number: '02',
    kicker: '02 — CAMADA DE PRODUTO SAAS',
    title: 'ENGENHARIA ESCALÁVEL EM REACT',
    description:
      'Arquitetura limpa em React, TypeScript e Supabase construída para suportar crescimento real: autenticação segura, painéis rápidos e experiência nativa em qualquer tela.',
    metrics: ['Stack Moderna', 'Mobile-First'],
    scale: 1.07,
    focalOffsetY: 0,
  },
  {
    number: '03',
    kicker: '03 — CAMADA DE AUTOMAÇÃO & IA',
    title: 'ATENDIMENTO INTELIGENTE 24H',
    description:
      'Agentes treinados com o tom da sua marca integrados ao WhatsApp e CRM via n8n — qualificando oportunidades, agendando reuniões e eliminando leads perdidos fora do horário.',
    metrics: ['Resposta < 10s', 'n8n + CRM'],
    scale: 1.13,
    focalOffsetY: 6,
  },
];

export type ServiceCategory = 'Todos' | 'Interfaces' | 'Produtos SaaS' | 'IA & Automação';

export interface ServiceRow {
  index: string;
  category: Exclude<ServiceCategory, 'Todos'>;
  name: string;
  deliverable: string;
  stack: string;
  timeline: string;
  previewImage: string;
  previewTag: string;
  highlights: [string, string, string];
}

export const SERVICE_MATRIX: ServiceRow[] = [
  {
    index: '01',
    category: 'Interfaces',
    name: 'Sites Institucionais & Flagships',
    deliverable: 'Direção de arte autoral, coreografia de scroll e copy de conversão',
    stack: 'React · TypeScript · Motion · Vercel Edge',
    timeline: '7–14 dias',
    previewImage: '/src/assets/images/case_aurum_mockup_1795982210481.jpg',
    previewTag: 'Case: Clínica Aurum · 3,4× agendamentos',
    highlights: [
      'Arquitetura visual exclusiva sem templates genéricos',
      'Coreografia de scroll suave em 60fps desktop e mobile',
      'Copy comercial estruturada para elevar o ticket médio',
    ],
  },
  {
    index: '02',
    category: 'Interfaces',
    name: 'Landing Pages de Alta Conversão & SEO Local',
    deliverable: 'Arquitetura sub-segundo, Schema.org e rastreamento comercial completo',
    stack: 'Vite · Core Web Vitals · GA4 · Google Business',
    timeline: '5–7 dias',
    previewImage: '/src/assets/images/case_atlas_mockup_1795982209570.jpg',
    previewTag: 'Case: Studio Atlas · 99/100 Performance',
    highlights: [
      'Carregamento abaixo de 1 segundo no 4G brasileiro',
      'Dados estruturados Schema.org e SEO técnico local',
      'Eventos GA4, Meta Pixel e atribuição direta no WhatsApp',
    ],
  },
  {
    index: '03',
    category: 'Produtos SaaS',
    name: 'MVPs & Plataformas SaaS Sob Medida',
    deliverable: 'Área autenticada, dashboards em tempo real e cobrança recorrente',
    stack: 'React 19 · Next.js · Supabase · PostgreSQL · Stripe',
    timeline: '3–6 semanas',
    previewImage: '/src/assets/images/case_kfit_mockup_1795982209877.jpg',
    previewTag: 'Case: K Fit SaaS · +68% retenção ativa',
    highlights: [
      'Autenticação segura com níveis de acesso (RLS)',
      'Painéis reativos, gráficos e fluxos mobile-first',
      'Assinaturas recorrentes Stripe/Pix com webhooks confiáveis',
    ],
  },
  {
    index: '04',
    category: 'Produtos SaaS',
    name: 'Design Systems & Portais de Cliente',
    deliverable: 'Biblioteca de componentes reutilizáveis, controle de papéis e APIs',
    stack: 'Figma · TypeScript · REST / Webhooks · RLS',
    timeline: '2–4 semanas',
    previewImage: '/src/assets/images/strata_isometric_layers_1795982205307.jpg',
    previewTag: 'Arquitetura modular · Escalável',
    highlights: [
      'Tokens visuais e biblioteca tipada em React/TypeScript',
      'Portais B2B com documentos, status e faturas em tempo real',
      'Documentação viva e 100% de propriedade do repositório',
    ],
  },
  {
    index: '05',
    category: 'IA & Automação',
    name: 'Agentes Comerciais 24h no WhatsApp',
    deliverable: 'Qualificação automática, envio de propostas e transbordo humano',
    stack: 'WhatsApp Cloud API · n8n · Gemini / OpenAI',
    timeline: '7–12 dias',
    previewImage: '/src/assets/images/case_veloflow_mockup_1795982211111.jpg',
    previewTag: 'Case: VeloFlow IA · Resposta < 8s',
    highlights: [
      'Base de conhecimento treinada no tom exato da sua marca',
      'Qualificação de orçamento, urgência e agendamento automático',
      'Transbordo silencioso para vendedor humano em leads quentes',
    ],
  },
  {
    index: '06',
    category: 'IA & Automação',
    name: 'Integração CRM, Agenda & Pipeline',
    deliverable: 'Sincronização de leads, follow-ups inteligentes e alertas em tempo real',
    stack: 'n8n · Pipedrive / HubSpot · Google Calendar · Webhooks',
    timeline: '5–10 dias',
    previewImage: '/src/assets/images/hero_liquid_sculpture_1795982204143.jpg',
    previewTag: 'Pipeline autônomo · Zero lead perdido',
    highlights: [
      'Registro automático no Pipedrive, HubSpot ou RD Station',
      'Cadência inteligente de follow-up sem intervenção manual',
      'Alertas comerciais instantâneos e painel de conversão',
    ],
  },
];

export const TECH_STACK_LIST = [
  'React 19',
  'Next.js',
  'TypeScript',
  'Supabase',
  'PostgreSQL',
  'n8n',
  'WhatsApp Cloud API',
  'Gemini & OpenAI',
  'Figma',
  'Vercel Edge',
  'SEO Técnico',
];

export interface ProcessPhase {
  step: string;
  timeframe: string;
  shortWindow: string;
  dayStart: number;
  dayEnd: number;
  title: string;
  summary: string;
  deliverables: string[];
  visibility: string;
  backdropImage: string;
}

export const PROCESS_PHASES: ProcessPhase[] = [
  {
    step: '01',
    timeframe: 'Dias 01–02',
    shortWindow: 'D01–02',
    dayStart: 1,
    dayEnd: 2,
    title: 'Diagnóstico & Arquitetura',
    summary:
      'Mapeamos sua oferta, objeções comerciais, jornada do cliente e metas de aquisição para definir escopo fechado antes de qualquer linha de código.',
    deliverables: ['Mapa de conversão & copy', 'Arquitetura de dados e integrações', 'Cronograma fechado'],
    visibility: 'Reunião de alinhamento + documento vivo de escopo',
    backdropImage: '/src/assets/images/case_aurum_mockup_1795982210481.jpg',
  },
  {
    step: '02',
    timeframe: 'Dias 03–05',
    shortWindow: 'D03–05',
    dayStart: 3,
    dayEnd: 5,
    title: 'Direção de Arte & Protótipo',
    summary:
      'Criamos o sistema visual autoral da marca — tipografia, ritmo de scroll, contraste e microinterações — aprovado diretamente em protótipo navegável.',
    deliverables: ['Identidade web sob medida', 'Protótipo desktop e mobile', 'Revisão cirúrgica sem ruído'],
    visibility: 'Link interativo comentado diretamente com a liderança',
    backdropImage: '/src/assets/images/case_atlas_mockup_1795982209570.jpg',
  },
  {
    step: '03',
    timeframe: 'Dias 06–14',
    shortWindow: 'D06–14',
    dayStart: 6,
    dayEnd: 14,
    title: 'Engenharia, SaaS & IA',
    summary:
      'Construímos o front-end, back-end em Supabase e os fluxos de automação no WhatsApp/n8n com testes automatizados e performance acima de 95 no Lighthouse.',
    deliverables: ['Código limpo em React/TypeScript', 'Automações n8n + CRM validadas', 'Homologação em ambiente real'],
    visibility: 'URL de staging atualizada a cada marco entregue',
    backdropImage: '/src/assets/images/case_kfit_mockup_1795982209877.jpg',
  },
  {
    step: '04',
    timeframe: 'Go-Live & Escala',
    shortWindow: 'GO-LIVE',
    dayStart: 14,
    dayEnd: 16,
    title: 'Deploy, Google & Acompanhamento',
    summary:
      'Publicamos no seu domínio com SSL, indexação técnica no Google, treinamento rápido da equipe e janela dedicada de ajustes pós-lançamento.',
    deliverables: ['Deploy em domínio próprio', 'SEO técnico & eventos configurados', '30 dias de acompanhamento'],
    visibility: 'Entrega 100% do repositório + suporte direto no WhatsApp',
    backdropImage: '/src/assets/images/case_veloflow_mockup_1795982211111.jpg',
  },
];

export interface StudioLeader {
  name: string;
  role: string;
  focus: string;
  disciplineTag: string;
  plateImage: string;
  plateAlt: string;
  plateCaption: string;
}

export const STUDIO_LEADERSHIP: StudioLeader[] = [
  {
    name: 'Adriano Silva',
    role: 'Fundador · Especialista em Inteligência Artificial',
    focus:
      'Formado em Tecnologia da Informação com especialização em Inteligência Artificial, fundou a KemaLab para tirar do papel a visão de empresários e empreendedores — transformando sonhos em negócios digitais reais, com direção estratégica para alavancar pequenas, médias e grandes empresas no Brasil e no mundo.',
    disciplineTag: 'Especialista em IA',
    plateImage: '/src/assets/images/adriano_silva_studio_1796006978349.jpg',
    plateAlt: 'Retrato editorial de Adriano Silva, Fundador da Agência KemaLab e Especialista em Inteligência Artificial, no estúdio em São Paulo',
    plateCaption: 'Adriano Silva · Fundador & Especialista em IA',
  },
  {
    name: 'Núcleo de Direção de Arte',
    role: 'Design Editorial, Motion & Conversão',
    focus: 'Sistemas visuais autorais, coreografia de scroll e interfaces pensadas para elevar o ticket médio.',
    disciplineTag: 'Direção Editorial',
    plateImage: '/src/assets/images/studio_art_direction_1795997847489.jpg',
    plateAlt: 'Mesa de direção de arte em travertino com estudos tipográficos suíços e materiais minimalistas',
    plateCaption: 'Tipografia, Grid Suíço & Coreografia de Motion',
  },
  {
    name: 'Núcleo de Performance & Growth',
    role: 'SEO Técnico, Analytics & Integrações',
    focus: 'Core Web Vitals, posicionamento local no Google e pipelines automatizados conectados ao CRM.',
    disciplineTag: 'Performance & CRM',
    plateImage: '/src/assets/images/studio_growth_systems_1795997848043.jpg',
    plateAlt: 'Ambiente executivo noturno de engenharia e performance com luminária em bronze e vidro escuro',
    plateCaption: 'Core Web Vitals · Aquisição & Automação Comercial',
  },
];

export const STUDIO_PRINCIPLES = [
  {
    index: '01',
    title: 'Propriedade total',
    text: 'Código, domínio, banco de dados e automações ficam 100% em nome da sua empresa — zero dependência de plataforma fechada.',
  },
  {
    index: '02',
    title: 'Sênior do início ao fim',
    text: 'Você fala diretamente com quem projeta e programa o seu produto, sem repasses para equipes juniores ou atendimento engessado.',
  },
  {
    index: '03',
    title: 'Estética que vende',
    text: 'Beleza sem resultado é enfeite. Cada transição, headline e fluxo no WhatsApp existe para acelerar confiança e fechamento.',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'prazo',
    question: 'Qual é o prazo real de entrega de um site, SaaS ou automação?',
    answer:
      'Sites de conversão e landing pages autorais são entregues entre 7 e 14 dias corridos após o briefing. Automações de WhatsApp com IA levam de 7 a 12 dias. Produtos SaaS sob medida operam em entregas semanais com primeira versão funcional entre 3 e 6 semanas.',
  },
  {
    id: 'investimento',
    question: 'Qual é a faixa de investimento e como funciona o pagamento?',
    answer:
      'Trabalhamos com escopo fechado e transparência antes de iniciar: projetos de sites autorais partem de R$ 3.500, automações comerciais de IA a partir de R$ 2.800 e plataformas SaaS sob medida conforme arquitetura. O pagamento é dividido em marcos claros (entrada + aprovação + entrega).',
  },
  {
    id: 'propriedade',
    question: 'O código, o domínio e as automações pertencem à minha empresa?',
    answer:
      'Sim, 100%. Ao final do projeto transferimos o repositório Git, acessos de hospedagem, banco Supabase e workflows do n8n para as contas oficiais da sua empresa, sem mensalidades ocultas ou bloqueio proprietário.',
  },
  {
    id: 'whatsapp-ia',
    question: 'Como funciona o atendimento 24h com IA no WhatsApp sem parecer robótico?',
    answer:
      'Treinamos o agente com a base de conhecimento real da sua empresa, regras de qualificação e tom de voz natural. Ele tira dúvidas, agenda horários e registra tudo no CRM — e transfere imediatamente para sua equipe humana quando identifica oportunidade quente ou caso complexo.',
  },
  {
    id: 'suporte',
    question: 'Vocês oferecem suporte e evolução contínua após o lançamento?',
    answer:
      'Todo projeto inclui 30 dias de garantia técnica e ajustes finos pós-go-live. Para empresas que desejam evoluir novas funcionalidades, campanhas ou automações mensalmente, oferecemos planos de sustentação e sprint contínuo sem fidelidade abusiva.',
  },
  {
    id: 'remoto',
    question: 'A KemaLab fica em São Paulo, mas atende empresas de outros estados?',
    answer:
      'Sim. Nossa sede operacional é em São Paulo, SP, mas conduzimos todo o processo de forma remota e estruturada para clientes em todo o Brasil e empresas brasileiras no exterior, com reuniões por vídeo e canal direto no WhatsApp.',
  },
];

export const DELIVERY_STEPS = [
  { index: '01', label: 'Diagnóstico comercial' },
  { index: '02', label: 'Direção de arte & copy' },
  { index: '03', label: 'Engenharia & IA' },
  { index: '04', label: 'Deploy & Google' },
];

export const DIAGNOSTIC_SCOPES = [
  'Site de Conversão',
  'Produto SaaS',
  'Automação & IA',
] as const;
