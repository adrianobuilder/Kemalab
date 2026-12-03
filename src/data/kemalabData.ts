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
  { id: 'resultados', label: 'RESULTADOS', menuIndex: '03', menuLabel: 'Resultados & Depoimentos', target: '#resultados' },
  { id: 'engenharia', label: 'SOLUÇÕES', menuIndex: '04', menuLabel: 'Soluções, Serviços & Stack', target: '#engenharia' },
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
    category: 'Landing Page & CRM · Rede Fitness',
    year: '2026',
    metric: '+68% conversão de leads em matrículas',
    image: '/src/assets/images/case_kfit_mockup_1795982209877.jpg',
    alt: 'Apresentação da landing page e painel CRM comercial da K Fit em laptop e smartphones',
    summary:
      'Landing page de alta conversão conectada a um funil CRM comercial e qualificação imediata no WhatsApp, organizando cada novo lead da campanha até a matrícula fechada.',
    architecture:
      'Landing page ultra-rápida integrada via n8n ao WhatsApp Cloud API e CRM comercial com etapas de funil, alertas para consultores e acompanhamento de conversão.',
    deliverables: ['Landing Page de Conversão', 'Automação WhatsApp + n8n', 'Implantação de CRM'],
    whatsappPrompt: 'Olá, Agência KemaLab! Vi o case K Fit no portfólio e quero estruturar landing page, automação e CRM para o meu negócio.',
  },
  aurum: {
    id: 'aurum',
    title: 'Clínica Aurum',
    category: 'Site Institucional · Odontologia Estética',
    year: '2026',
    metric: '3,4x mais agendamentos qualificados',
    image: '/src/assets/images/case_aurum_mockup_1795982210481.jpg',
    alt: 'Apresentação editorial do site institucional da Clínica Aurum em monitor minimalista',
    summary:
      'Site institucional editorial criado para posicionar a clínica no segmento de alto padrão em São Paulo, unindo direção de arte serena, prova clínica e triagem direta no WhatsApp.',
    architecture:
      'Carregamento sub-segundo em mobile e desktop, SEO local estruturado para buscas de alto valor no Google e fluxo direto de pré-agendamento.',
    deliverables: ['Site Institucional Autoral', 'Copywriting de Conversão', 'SEO Local São Paulo'],
    whatsappPrompt: 'Olá, Agência KemaLab! Vi o case Clínica Aurum no portfólio e quero um site institucional de alto padrão para meu negócio.',
  },
  atlas: {
    id: 'atlas',
    title: 'Studio Atlas',
    category: 'Site Institucional · Arquitetura Contemporânea',
    year: '2026',
    metric: '99/100 Performance · Core Web Vitals',
    image: '/src/assets/images/case_atlas_mockup_1795982209570.jpg',
    alt: 'Site institucional minimalista do Studio Atlas com linhas douradas e fotografia arquitetônica',
    summary:
      'Site institucional de rigor editorial desenhado para valorizar obras residenciais e corporativas com grid preciso, navegação leve e captação qualificada de novos projetos.',
    architecture:
      'Imagens otimizadas com carregamento progressivo, SEO técnico completo e integração direta dos formulários de orçamento com o funil comercial.',
    deliverables: ['Site Institucional Editorial', 'Galeria de Obras Otimizada', 'Captação Integrada ao CRM'],
    whatsappPrompt: 'Olá, Agência KemaLab! Vi o case Studio Atlas no portfólio e quero elevar o posicionamento digital da minha marca.',
  },
  veloflow: {
    id: 'veloflow',
    title: 'VeloFlow IA',
    category: 'Automação & CRM · WhatsApp + n8n',
    year: '2026',
    metric: 'Resposta comercial em < 8 segundos',
    image: '/src/assets/images/case_veloflow_mockup_1795982211111.jpg',
    alt: 'Visualização isométrica 3D em vidro fumê e fibras douradas da arquitetura de automação VeloFlow',
    summary:
      'Atendimento comercial inteligente 24h via WhatsApp capaz de qualificar leads, responder dúvidas, consultar agenda e atualizar o CRM sem intervenção manual.',
    architecture:
      'Orquestração n8n + WhatsApp Cloud API + agentes treinados no tom da marca com roteamento humano e sincronização em tempo real no CRM.',
    deliverables: ['Agente WhatsApp 24h', 'Fluxos n8n + CRM', 'Alertas Comerciais Instantâneos'],
    whatsappPrompt: 'Olá, Agência KemaLab! Vi o case VeloFlow no portfólio e quero automatizar meu WhatsApp e integrar meu CRM.',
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
    sector: 'Rede Fitness',
    scope: 'Landing Page + Automação & CRM',
    result: '+68% conversão de leads em matrículas',
  },
  {
    name: 'CLÍNICA AURUM',
    sector: 'Odontologia Estética',
    scope: 'Site Institucional + Triagem WhatsApp',
    result: '3,4× mais agendamentos particulares',
  },
  {
    name: 'STUDIO ATLAS',
    sector: 'Arquitetura',
    scope: 'Site Institucional Editorial',
    result: '99/100 Core Web Vitals · +2,2× propostas',
  },
  {
    name: 'VELOFLOW',
    sector: 'Serviços B2B',
    scope: 'Automação WhatsApp 24h + n8n + CRM',
    result: 'Resposta comercial em < 8 segundos',
  },
  {
    name: 'VÉRTICE CAPITAL',
    sector: 'Gestão Patrimonial',
    scope: 'Site Institucional de Alta Confiança',
    result: '+185% reuniões qualificadas B2B',
  },
  {
    name: 'NORDIC DERMA',
    sector: 'Medicina Estética',
    scope: 'Landing Page + SEO Local São Paulo',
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
    context: 'Sites institucionais, landing pages, automações e CRMs ativos no Brasil.',
  },
  {
    value: '7 dias',
    label: 'Prazo médio de entrega',
    context: 'Do diagnóstico à publicação com SEO técnico e performance acima de 95.',
  },
  {
    value: '3,1×',
    label: 'Mais leads qualificados',
    context: 'Média em 90 dias após novo posicionamento, landing page e triagem.',
  },
  {
    value: '< 10s',
    label: 'Resposta no WhatsApp',
    context: 'Atendimento automático 24/7 integrado ao CRM e à agenda da equipe.',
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
      'Nosso site antigo não refletia o valor das consultas e perdíamos pacientes já no primeiro acesso. A KemaLab refez toda a narrativa visual e conectou o agendamento direto ao WhatsApp.',
    outcome: '3,4× mais agendamentos particulares nos primeiros 60 dias',
    author: 'Dr. Henrique Valente',
    role: 'Sócio-Diretor',
    company: 'Clínica Aurum · São Paulo',
  },
  {
    quote:
      'Nossos anúncios geravam cliques, mas os leads se perdiam no WhatsApp. A KemaLab criou a nova landing page, automatizou a triagem e organizou todo o funil no CRM em poucos dias.',
    outcome: '+68% de conversão de leads em matrículas no primeiro trimestre',
    author: 'Rafael Mendes',
    role: 'Fundador & CEO',
    company: 'K Fit Performance · São Paulo',
  },
  {
    quote:
      'A precisão estética e o cuidado com cada detalhe tipográfico colocaram nosso escritório no mesmo patamar visual dos grandes estúdios internacionais — com carregamento instantâneo.',
    outcome: '99/100 em performance · +2,2× propostas corporativas',
    author: 'Camila Ferraz',
    role: 'Arquiteta Titular',
    company: 'Studio Atlas · Jardins, SP',
  },
  {
    quote:
      'Antes deixávamos oportunidades esfriarem fora do horário comercial. Hoje nossa automação qualifica no WhatsApp com o tom exato da marca, registra no CRM e aciona o vendedor certo na hora.',
    outcome: 'Resposta comercial em < 8 segundos · zero lead perdido à noite',
    author: 'Lucas Peixoto',
    role: 'Diretor Comercial',
    company: 'VeloFlow B2B · São Paulo',
  },
  {
    quote:
      'No mercado financeiro a primeira impressão define se o investidor confia na casa. A entrega em 10 dias úteis elevou nossa autoridade digital e multiplicou as reuniões qualificadas.',
    outcome: '+185% reuniões qualificadas B2B em 45 dias',
    author: 'Eduardo Prado',
    role: 'Sócio-Fundador',
    company: 'Vértice Capital · Faria Lima',
  },
  {
    quote:
      'Saímos da invisibilidade no Google para uma agenda cheia de procedimentos particulares. A combinação de landing page editorial com triagem inteligente no WhatsApp transformou nossa captação.',
    outcome: '+3,1× consultas particulares de alto ticket',
    author: 'Dra. Sofia Alencar',
    role: 'Diretora Clínica',
    company: 'Nordic Derma · São Paulo',
  },
  {
    quote:
      'Nossa equipe comercial dependia de planilhas e e-mails trocados o dia inteiro. A KemaLab integrou nossa landing page B2B ao CRM com automações no n8n e cortou o retrabalho pela metade.',
    outcome: '−62% no tempo médio de cotação B2B em 30 dias',
    author: 'Marcelo Tavares',
    role: 'Diretor de Operações',
    company: 'Lúmen Logística · Campinas, SP',
  },
  {
    quote:
      'Além de um site institucional com direção de arte impecável, o fluxo de follow-up e atendimento automático no WhatsApp conectado ao CRM multiplicou nossos pedidos sem aumentar a equipe.',
    outcome: '+142% pedidos via WhatsApp · 0,5s carregamento mobile',
    author: 'Beatriz Nogueira',
    role: 'Cofundadora',
    company: 'Casa Brava Café · Belo Horizonte, MG',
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
    kicker: '01 — SITES & LANDING PAGES',
    title: 'DESIGN EDITORIAL & CONVERSÃO',
    description:
      'Sites institucionais e landing pages autorais com hierarquia tipográfica precisa, copy comercial direta e carregamento instantâneo no celular.',
    metrics: ['5 a 14 dias', 'SEO Técnico'],
    scale: 1.0,
    focalOffsetY: -6,
  },
  {
    number: '02',
    kicker: '02 — AUTOMAÇÃO & WHATSAPP',
    title: 'ATENDIMENTO INTELIGENTE 24H',
    description:
      'Fluxos no n8n e agentes treinados com o tom da sua marca no WhatsApp — qualificando leads, respondendo dúvidas e agendando reuniões a qualquer hora.',
    metrics: ['Resposta < 10s', 'WhatsApp + n8n'],
    scale: 1.07,
    focalOffsetY: 0,
  },
  {
    number: '03',
    kicker: '03 — CRM & PIPELINE',
    title: 'FUNIL COMERCIAL INTEGRADO',
    description:
      'Cada lead captado no site ou WhatsApp entra automaticamente no seu CRM (HubSpot, Pipedrive, Kommo ou RD) com histórico completo e cadência de follow-up.',
    metrics: ['Zero lead perdido', 'Pipeline Vivo'],
    scale: 1.13,
    focalOffsetY: 6,
  },
];

export type ServiceCategory = 'Todos' | 'Sites & LPs' | 'Automação' | 'CRM';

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
    category: 'Sites & LPs',
    name: 'Sites Institucionais Autorais',
    deliverable: 'Posicionamento de marca, direção de arte exclusiva e estrutura pronta para ranquear',
    stack: 'React · TypeScript · SEO Técnico · Vercel Edge',
    timeline: '7–14 dias',
    previewImage: '/src/assets/images/case_aurum_mockup_1795982210481.jpg',
    previewTag: 'Case: Clínica Aurum · 3,4× agendamentos',
    highlights: [
      'Design exclusivo sob medida, sem templates genéricos',
      'Experiência rápida e responsiva em desktop e celular',
      'Copy institucional estruturada para elevar o ticket médio',
    ],
  },
  {
    index: '02',
    category: 'Sites & LPs',
    name: 'Landing Pages de Alta Conversão',
    deliverable: 'Páginas focadas em tráfego pago, captação de leads e SEO local',
    stack: 'Core Web Vitals · GA4 · Meta Pixel · Google Ads',
    timeline: '5–7 dias',
    previewImage: '/src/assets/images/case_atlas_mockup_1795982209570.jpg',
    previewTag: 'Case: Studio Atlas · 99/100 Performance',
    highlights: [
      'Carregamento abaixo de 1 segundo no 4G brasileiro',
      'Estrutura persuasiva alinhada aos seus anúncios',
      'Rastreamento completo de eventos e envio direto ao CRM',
    ],
  },
  {
    index: '03',
    category: 'Automação',
    name: 'Agentes Comerciais 24h no WhatsApp',
    deliverable: 'Triagem automática, agendamento de reuniões e transbordo humano',
    stack: 'WhatsApp Cloud API · n8n · Gemini / OpenAI',
    timeline: '7–12 dias',
    previewImage: '/src/assets/images/case_veloflow_mockup_1795982211111.jpg',
    previewTag: 'Case: VeloFlow · Resposta < 8s',
    highlights: [
      'Atendimento treinado com o tom real da sua empresa',
      'Qualificação de interesse, orçamento e agendamento automático',
      'Transferência imediata para o vendedor em leads quentes',
    ],
  },
  {
    index: '04',
    category: 'Automação',
    name: 'Fluxos de Automação & Follow-up (n8n)',
    deliverable: 'Rotinas automáticas de nutrição, alertas internos e eliminação de tarefas manuais',
    stack: 'n8n · Webhooks · Google Calendar · APIs Comerciais',
    timeline: '5–10 dias',
    previewImage: '/src/assets/images/strata_isometric_layers_1795982205307.jpg',
    previewTag: 'Operação conectada · Zero retrabalho',
    highlights: [
      'Follow-ups automáticos para recuperar leads que pararam de responder',
      'Confirmações de reunião e lembretes automáticos via WhatsApp',
      'Conexão direta entre formulários, planilhas, agenda e equipe',
    ],
  },
  {
    index: '05',
    category: 'CRM',
    name: 'Implantação & Estruturação de CRM',
    deliverable: 'Configuração de funis, etapas de venda, permissões e dashboards comerciais',
    stack: 'HubSpot · Pipedrive · Kommo · RD Station CRM',
    timeline: '7–14 dias',
    previewImage: '/src/assets/images/case_kfit_mockup_1795982209877.jpg',
    previewTag: 'Case: K Fit · +68% conversão de leads',
    highlights: [
      'Desenho completo do funil conforme o ciclo real da sua venda',
      'Campos obrigatórios, motivos de perda e visão clara de receita',
      'Treinamento objetivo para a equipe comercial operar no dia um',
    ],
  },
  {
    index: '06',
    category: 'CRM',
    name: 'Integração Site, WhatsApp & Pipeline',
    deliverable: 'Jornada única: lead entra na página, qualifica no WhatsApp e cai pronto no CRM',
    stack: 'Landing Page · WhatsApp API · n8n · CRM',
    timeline: '5–10 dias',
    previewImage: '/src/assets/images/hero_liquid_sculpture_1795982204143.jpg',
    previewTag: 'Pipeline autônomo · Zero lead perdido',
    highlights: [
      'Origem da campanha (UTM) registrada automaticamente no card do lead',
      'Distribuição automática de oportunidades entre vendedores',
      'Histórico centralizado de conversas e alertas em tempo real',
    ],
  },
];

export interface TechStackItem {
  index: string;
  name: string;
  layer: string;
  detail: string;
}

export const TECH_STACK_ITEMS: TechStackItem[] = [
  { index: '01', name: 'React', layer: 'Interface', detail: 'Sites rápidos e responsivos' },
  { index: '02', name: 'TypeScript', layer: 'Qualidade', detail: 'Código limpo e sustentável' },
  { index: '03', name: 'Tailwind CSS', layer: 'Layout', detail: 'Precisão visual em qualquer tela' },
  { index: '04', name: 'Figma', layer: 'Direção de Arte', detail: 'Protótipos desktop e mobile' },
  { index: '05', name: 'Vercel Edge', layer: 'Hospedagem', detail: 'Carregamento global sub-segundo' },
  { index: '06', name: 'SEO Técnico & GA4', layer: 'Aquisição', detail: 'Google local e rastreamento' },
  { index: '07', name: 'n8n', layer: 'Automação', detail: 'Fluxos comerciais autônomos' },
  { index: '08', name: 'WhatsApp Cloud API', layer: 'Atendimento', detail: 'API oficial Meta 24h' },
  { index: '09', name: 'Gemini & OpenAI', layer: 'IA Aplicada', detail: 'Agentes treinados na marca' },
  { index: '10', name: 'HubSpot & Pipedrive', layer: 'CRM Comercial', detail: 'Pipelines, etapas e metas' },
  { index: '11', name: 'Kommo & RD Station', layer: 'CRM & WhatsApp', detail: 'Funil integrado ao atendimento' },
];

export const TECH_STACK_LIST = TECH_STACK_ITEMS.map((item) => item.name);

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
    title: 'Diagnóstico & Estratégia',
    summary:
      'Mapeamos sua oferta, objeções comerciais, jornada do cliente e integrações para fechar escopo e cronograma com clareza.',
    deliverables: ['Mapa de conversão & copy', 'Desenho do funil e automações', 'Cronograma fechado'],
    visibility: 'Reunião de alinhamento + documento claro de escopo',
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
      'Criamos a identidade visual do projeto — tipografia, hierarquia e ritmo de leitura — aprovada em protótipo desktop e mobile.',
    deliverables: ['Design editorial sob medida', 'Protótipo desktop e mobile', 'Revisão rápida sem ruído'],
    visibility: 'Link interativo validado diretamente com a liderança',
    backdropImage: '/src/assets/images/case_atlas_mockup_1795982209570.jpg',
  },
  {
    step: '03',
    timeframe: 'Dias 06–12',
    shortWindow: 'D06–12',
    dayStart: 6,
    dayEnd: 12,
    title: 'Site, Automação & CRM',
    summary:
      'Construímos o site ou landing page, conectamos os fluxos no WhatsApp/n8n e estruturamos o pipeline no CRM com testes reais.',
    deliverables: ['Site ou LP de alta velocidade', 'Automações WhatsApp + n8n', 'CRM integrado e testado'],
    visibility: 'Ambiente de homologação atualizado a cada etapa',
    backdropImage: '/src/assets/images/case_kfit_mockup_1795982209877.jpg',
  },
  {
    step: '04',
    timeframe: 'Go-Live & Escala',
    shortWindow: 'GO-LIVE',
    dayStart: 12,
    dayEnd: 14,
    title: 'Publicação, Google & Suporte',
    summary:
      'Publicamos no seu domínio com SSL, configuramos SEO e métricas no Google e acompanhamos os primeiros 30 dias em produção.',
    deliverables: ['Publicação em domínio próprio', 'SEO técnico & eventos GA4', '30 dias de acompanhamento'],
    visibility: 'Entrega integral dos acessos + suporte direto no WhatsApp',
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
      'Formado em Tecnologia da Informação com especialização em IA, fundou a KemaLab para unir sites de alto padrão, automação comercial e CRM — ajudando empresas a vender mais com previsibilidade.',
    disciplineTag: 'Especialista em IA',
    plateImage: '/src/assets/images/adriano_silva_studio_1796006978349.jpg',
    plateAlt: 'Retrato editorial de Adriano Silva, Fundador da Agência KemaLab e Especialista em Inteligência Artificial, no estúdio em São Paulo',
    plateCaption: 'Adriano Silva · Fundador & Especialista em IA',
  },
  {
    name: 'Núcleo de Direção de Arte',
    role: 'Sites Institucionais, Landing Pages & Copy',
    focus: 'Identidade visual autoral, leitura clara no celular e copy comercial orientada a elevar o ticket médio.',
    disciplineTag: 'Direção Editorial',
    plateImage: '/src/assets/images/studio_art_direction_1795997847489.jpg',
    plateAlt: 'Mesa de direção de arte em travertino com estudos tipográficos e materiais minimalistas',
    plateCaption: 'Tipografia, Direção de Arte & Conversão',
  },
  {
    name: 'Núcleo de Automação & CRM',
    role: 'WhatsApp API, n8n & Funil de Vendas',
    focus: 'Atendimento automático 24h, integração de canais e pipelines de CRM organizados para não perder nenhum lead.',
    disciplineTag: 'Automação & CRM',
    plateImage: '/src/assets/images/studio_growth_systems_1795997848043.jpg',
    plateAlt: 'Ambiente executivo noturno de automação e CRM com luminária em bronze e vidro escuro',
    plateCaption: 'WhatsApp 24h · n8n & Funil Comercial',
  },
];

export const STUDIO_PRINCIPLES = [
  {
    index: '01',
    title: 'Propriedade total',
    text: 'Site, domínio, contas de CRM e fluxos de automação ficam 100% em nome da sua empresa — sem amarração ou plataforma fechada.',
  },
  {
    index: '02',
    title: 'Contato direto com quem executa',
    text: 'Você fala diretamente com quem projeta seu site, configura sua automação e organiza seu CRM, sem telefone sem fio.',
  },
  {
    index: '03',
    title: 'Estética orientada a vendas',
    text: 'Design bonito sem resultado é enfeite. Cada página, chamada e fluxo no WhatsApp existe para gerar confiança e fechar negócio.',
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
    question: 'Qual é o prazo real de entrega de um site, landing page, automação ou CRM?',
    answer:
      'Landing pages de alta conversão ficam prontas entre 5 e 7 dias corridos. Sites institucionais autorais levam de 7 a 14 dias. Projetos de automação no WhatsApp (n8n) e implantação de CRM são entregues entre 5 e 14 dias, conforme o número de integrações.',
  },
  {
    id: 'investimento',
    question: 'Como funciona o investimento e o pagamento dos projetos?',
    answer:
      'Trabalhamos com escopo fechado e transparência antes de começar: após o diagnóstico, enviamos proposta com entregáveis e prazo exatos. O pagamento é dividido em marcos simples (entrada, aprovação visual e entrega final).',
  },
  {
    id: 'propriedade',
    question: 'O site, o domínio, as automações e o CRM ficam no nome da minha empresa?',
    answer:
      'Sim, 100%. Tudo é entregue nas contas oficiais da sua empresa — código do site, domínio, hospedagem, workflows do n8n e acesso administrativo do CRM — sem taxas escondidas ou bloqueio proprietário.',
  },
  {
    id: 'whatsapp-ia',
    question: 'Como funciona a automação no WhatsApp sem parecer robótica?',
    answer:
      'Configuramos os fluxos e agentes com o tom de voz real da sua marca e a base de informações do seu negócio. Eles qualificam o lead, agendam horários, registram tudo no CRM e transferem para o seu time humano sempre que necessário.',
  },
  {
    id: 'crm-existente',
    question: 'Vocês integram com o CRM que minha empresa já usa ou implantam do zero?',
    answer:
      'Fazemos os dois. Integramos seu site e WhatsApp ao CRM que você já opera (HubSpot, Pipedrive, Kommo, RD Station e outros) ou estruturamos o funil do zero com etapas claras e treinamento para a equipe.',
  },
  {
    id: 'remoto',
    question: 'A KemaLab fica em São Paulo, mas atende empresas de outros estados?',
    answer:
      'Sim. Nossa base fica em São Paulo, SP, e atendemos clientes em todo o Brasil e empresas brasileiras no exterior, com reuniões por vídeo, entregas organizadas e canal direto no WhatsApp.',
  },
];

export const DELIVERY_STEPS = [
  { index: '01', label: 'Diagnóstico comercial' },
  { index: '02', label: 'Direção de arte & copy' },
  { index: '03', label: 'Automação & CRM' },
  { index: '04', label: 'Publicação & Google' },
];

export const DIAGNOSTIC_SCOPES = [
  'Site Institucional',
  'Landing Page',
  'Automação & CRM',
] as const;
