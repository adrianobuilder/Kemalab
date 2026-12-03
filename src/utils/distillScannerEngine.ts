export const DISTILL_MEDIA = {
  dunes:
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/0e201fcd-ffc0-46a0-bd06-faa07bf0e84b.webp',
  foundry:
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/e80ba08d-d7b6-4b27-b0cd-8d0ad09c788c.webp',
  mineral:
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/2bebad68-8177-446a-9550-d64074166364.webp',
  mesa:
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/62b0d7c1-3eb7-44bd-9b19-57b975fb250f.webp',
  fire:
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/156ff74d-ee37-4443-8f3a-11ae2095ed4c.webp',
  saltflat:
    'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/7b6ad638-89ec-4dec-be74-d36fbff3ea53.webp',
} as const;

export const DISSOLVE_PALETTE = [
  '#7E5D32',
  '#9C7847',
  '#B68E56',
  '#CFA872',
  '#DFC298',
  '#EFE0C8',
  '#FAF5EC',
] as const;

export type DistillCardKind =
  | 'home'
  | 'price'
  | 'case'
  | 'vision'
  | 'alloy'
  | 'journal'
  | 'ledger'
  | 'atelier';

export type TestimonialCategory = 'Todos' | 'Sites' | 'Landing Pages' | 'Automação & CRM';

export interface DistillTestimonialCard {
  id: DistillCardKind;
  index: string;
  category: Exclude<TestimonialCategory, 'Todos'>;
  brand: string;
  navItems: [string, string, string];
  activeNavIndex?: number;
  originalTokens: number;
  distilledTokens: number;
  url: string;
  htmlCode: string;
  quote: string;
  outcome: string;
  metricBadge: string;
  author: string;
  role: string;
  company: string;
  city: string;
}

export const DISTILL_TESTIMONIAL_CARDS: DistillTestimonialCard[] = [
  {
    id: 'home',
    index: '01',
    category: 'Sites',
    brand: 'Clínica Aurum',
    navItems: ['SITE', 'CONVERSÃO', 'SÃO PAULO'],
    originalTokens: 70411,
    distilledTokens: 6140,
    url: 'clinicaaurum.com.br/',
    quote:
      'Nosso site antigo não refletia o valor das consultas e perdíamos pacientes já no primeiro acesso. A KemaLab refez toda a narrativa visual e conectou o agendamento direto ao WhatsApp.',
    outcome: '3,4× mais agendamentos particulares nos primeiros 60 dias',
    metricBadge: '3,4× agendamentos',
    author: 'Dr. Henrique Valente',
    role: 'Sócio-Diretor',
    company: 'Clínica Aurum',
    city: 'São Paulo, SP',
    htmlCode: `<h1>Clínica Aurum — Depoimento</h1>
<p>“Nosso site antigo não refletia o
valor das consultas. A KemaLab refez
a narrativa e conectou ao WhatsApp.”</p>
<h2>Resultado em 60 dias</h2>
<ul>
  <li>Agendamentos: 3,4x particulares</li>
  <li>Carregamento: 0,7s mobile</li>
  <li>Triagem: WhatsApp direto 24h</li>
  <li>Autor: Dr. Henrique Valente</li>
</ul>
<h2>Entrega KemaLab</h2>
<ul>
  <li>Site institucional autoral</li>
  <li>Copywriting de conversão</li>
  <li>SEO local São Paulo</li>
</ul>
<a href="#diagnostico">Solicitar diagnóstico</a>`,
  },
  {
    id: 'price',
    index: '02',
    category: 'Automação & CRM',
    brand: 'K Fit Performance',
    navItems: ['LANDING PAGE', 'CRM', 'WHATSAPP'],
    activeNavIndex: 1,
    originalTokens: 41208,
    distilledTokens: 4960,
    url: 'kfitperformance.com.br/campanha',
    quote:
      'Nossos anúncios geravam cliques, mas os leads se perdiam no WhatsApp. A KemaLab criou a nova landing page, automatizou a triagem e organizou todo o funil no CRM em poucos dias.',
    outcome: '+68% conversão de leads em matrículas no primeiro trimestre',
    metricBadge: '+68% conversão',
    author: 'Rafael Mendes',
    role: 'Fundador & CEO',
    company: 'K Fit Performance',
    city: 'São Paulo, SP',
    htmlCode: `<h1>K Fit — Landing Page &amp; CRM</h1>
<p>“Os leads pararam de se perder no
WhatsApp. Hoje cada clique entra
qualificado direto no nosso CRM.”</p>
<h2>Conversão — +68% em 90 dias</h2>
<ul>
  <li>Página: Landing Page sub-segundo</li>
  <li>Triagem: WhatsApp API + n8n</li>
  <li>Pipeline: CRM comercial integrado</li>
</ul>
<h2>Impacto — Rafael Mendes, CEO</h2>
<ul>
  <li>Leads com UTM direto no funil</li>
  <li>Follow-up automático no WhatsApp</li>
  <li>Alertas em tempo real para equipe</li>
</ul>`,
  },
  {
    id: 'case',
    index: '03',
    category: 'Sites',
    brand: 'Studio Atlas',
    navItems: ['OBRAS', 'EDITORIAL', 'JARDINS'],
    originalTokens: 98432,
    distilledTokens: 6300,
    url: 'studioatlas.arq.br/cases',
    quote:
      'A precisão estética e o cuidado com cada detalhe tipográfico colocaram nosso escritório no mesmo patamar visual dos grandes estúdios internacionais — com carregamento instantâneo.',
    outcome: '99/100 em Core Web Vitals · 2,2× mais propostas corporativas',
    metricBadge: '99/100 performance',
    author: 'Camila Ferraz',
    role: 'Arquiteta Titular',
    company: 'Studio Atlas',
    city: 'Jardins, SP',
    htmlCode: `<h1>Depoimento: Studio Atlas</h1>
<p>“A precisão estética colocou nosso
escritório no patamar dos grandes
estúdios internacionais.”</p>
<h2>O desafio</h2>
<p>Site institucional lento que não
traduzia o rigor das obras.</p>
<h2>O resultado</h2>
<ul>
  <li>99/100 em Core Web Vitals</li>
  <li>2,2x propostas corporativas</li>
  <li>0,6s carregamento inicial</li>
</ul>
<p>“Cada detalhe tipográfico importa.”
— Camila Ferraz, Arquiteta Titular</p>`,
  },
  {
    id: 'vision',
    index: '04',
    category: 'Automação & CRM',
    brand: 'VeloFlow',
    navItems: ['WHATSAPP', 'AUTOMAÇÃO', 'CRM'],
    activeNavIndex: 1,
    originalTokens: 55870,
    distilledTokens: 8215,
    url: 'veloflow.com.br/automacao',
    quote:
      'Antes deixávamos oportunidades esfriarem fora do horário comercial. Hoje nossa automação qualifica no WhatsApp com o tom exato da marca, registra no CRM e aciona o vendedor certo na hora.',
    outcome: 'Resposta comercial em < 8 segundos · zero lead perdido à noite',
    metricBadge: '< 8s no WhatsApp',
    author: 'Lucas Peixoto',
    role: 'Diretor Comercial',
    company: 'VeloFlow B2B',
    city: 'São Paulo, SP',
    htmlCode: `<article>
<h1>VeloFlow — Automação 24h</h1>
<p>“Nossa operação responde em menos
de 8 segundos sem parecer robótica.”</p>
<p>Agentes treinados com o tom real da
marca, integrados ao n8n, agenda e
CRM sem perder nenhum lead quente.</p>
<h2>Ganhos medidos</h2>
<ol>
  <li>Resposta comercial em &lt; 8s</li>
  <li>Zero leads perdidos à noite</li>
  <li>Transbordo humano instantâneo</li>
</ol>
</article>`,
  },
  {
    id: 'alloy',
    index: '05',
    category: 'Sites',
    brand: 'Vértice Capital',
    navItems: ['GESTÃO', 'IMPACTO', 'SOBRE'],
    originalTokens: 63904,
    distilledTokens: 5512,
    url: 'verticecapital.com.br/',
    quote:
      'No mercado financeiro a primeira impressão define se o investidor confia na casa. A entrega em 10 dias úteis elevou nossa autoridade digital e multiplicou as reuniões qualificadas.',
    outcome: '+185% reuniões qualificadas B2B em 45 dias',
    metricBadge: '+185% reuniões B2B',
    author: 'Eduardo Prado',
    role: 'Sócio-Fundador',
    company: 'Vértice Capital',
    city: 'Faria Lima, SP',
    htmlCode: `<h1>Vértice Capital</h1>
<p>“Autoridade imediata desde o
primeiro acesso do investidor.”</p>
<h2>Especificação</h2>
<ul>
  <li>Reuniões B2B: +185% qualificadas</li>
  <li>Prazo de entrega: 10 dias úteis</li>
  <li>Performance: 98/100 Lighthouse</li>
  <li>Código limpo: −91% peso extra</li>
</ul>
<h2>Escopo</h2>
<ul>
  <li>Site institucional editorial</li>
</ul>
<a href="#diagnostico">Solicitar diagnóstico</a>`,
  },
  {
    id: 'journal',
    index: '06',
    category: 'Landing Pages',
    brand: 'Nordic Derma',
    navItems: ['CLÍNICA', 'LANDING PAGE', 'SEO'],
    activeNavIndex: 1,
    originalTokens: 47316,
    distilledTokens: 7602,
    url: 'nordicderma.com.br/relato',
    quote:
      'Saímos da invisibilidade no Google para uma agenda cheia de procedimentos particulares. A combinação de landing page editorial com triagem inteligente no WhatsApp transformou nossa captação.',
    outcome: '+3,1× consultas particulares de alto ticket',
    metricBadge: '+3,1× consultas',
    author: 'Dra. Sofia Alencar',
    role: 'Diretora Clínica',
    company: 'Nordic Derma',
    city: 'São Paulo, SP',
    htmlCode: `<h1>Nordic Derma — Relato</h1>
<p>Da invisibilidade no Google à agenda
cheia de procedimentos de alto ticket.</p>
<article>
  <h2>Antes: página genérica lenta</h2>
  <time>Mês 01</time>
</article>
<article>
  <h2>Entrega: LP editorial + WhatsApp</h2>
  <time>Dia 07</time>
</article>
<article>
  <h2>Resultado: +3,1x consultas</h2>
  <time>Dra. Sofia Alencar</time>
</article>`,
  },
  {
    id: 'ledger',
    index: '07',
    category: 'Automação & CRM',
    brand: 'Lúmen Logística',
    navItems: ['LANDING PAGE', 'CRM', 'N8N'],
    activeNavIndex: 1,
    originalTokens: 82640,
    distilledTokens: 6910,
    url: 'lumenlogistica.com.br/cotacao',
    quote:
      'Nossa equipe comercial dependia de planilhas e e-mails trocados o dia inteiro. A KemaLab integrou nossa landing page B2B ao CRM com automações no n8n e cortou o retrabalho pela metade.',
    outcome: '−62% no tempo médio de cotação B2B em 30 dias',
    metricBadge: '−62% tempo cotação',
    author: 'Marcelo Tavares',
    role: 'Diretor de Operações',
    company: 'Lúmen Logística',
    city: 'Campinas, SP',
    htmlCode: `<h1>Lúmen Logística — LP &amp; CRM B2B</h1>
<p>“Saímos de planilhas soltas para um
funil integrado com n8n e CRM que
cortou nosso retrabalho pela metade.”</p>
<h2>Arquitetura entregue</h2>
<ul>
  <li>Tempo de cotação: −62% em 30 dias</li>
  <li>Fluxo: Landing Page + n8n + CRM</li>
  <li>Alertas automáticos no WhatsApp</li>
</ul>
<p>— Marcelo Tavares, Dir. Operações</p>`,
  },
  {
    id: 'atelier',
    index: '08',
    category: 'Landing Pages',
    brand: 'Casa Brava Café',
    navItems: ['SITE', 'WHATSAPP', 'CRM'],
    activeNavIndex: 1,
    originalTokens: 59120,
    distilledTokens: 5340,
    url: 'casabravacafe.com.br/',
    quote:
      'Além de um site institucional com direção de arte impecável, o fluxo de follow-up e atendimento automático no WhatsApp conectado ao CRM multiplicou nossos pedidos sem aumentar a equipe.',
    outcome: '+142% pedidos via WhatsApp · 0,5s carregamento mobile',
    metricBadge: '+142% pedidos',
    author: 'Beatriz Nogueira',
    role: 'Cofundadora',
    company: 'Casa Brava Café',
    city: 'Belo Horizonte, MG',
    htmlCode: `<h1>Casa Brava Café — Site &amp; CRM</h1>
<p>“A direção de arte e o follow-up
inteligente no WhatsApp multiplicaram
nossos pedidos sem aumentar a equipe.”</p>
<h2>Indicadores em produção</h2>
<ul>
  <li>Pedidos WhatsApp: +142% em 90 dias</li>
  <li>Mobile LCP: 0,5s em 4G</li>
  <li>Follow-up via n8n + CRM</li>
</ul>
<p>— Beatriz Nogueira, Cofundadora</p>`,
  },
];

export interface BeltMotionState {
  off: number;
  vel: number;
  hover: number;
}

export interface BeltStepInput {
  dt: number;
  viewportWidth: number;
  isHovered: boolean;
  isDragging: boolean;
  reducedMotion: boolean;
}

export interface CardSliceMetrics {
  cut: number;
  progress: number;
  isCrossing: boolean;
  hasLeftReveal: boolean;
  rightEdgePastLine: boolean;
}

/**
 * Exact 32-bit deterministic hash from the Distill specification.
 * Returns a float in [0, 1).
 */
export function distillHash(a: number, b: number, c: number): number {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Mathematical positive modulo for seamless conveyor belt wrapping.
 */
export function positiveMod(value: number, modulus: number): number {
  if (modulus <= 0) return 0;
  return ((value % modulus) + modulus) % modulus;
}

/**
 * Computes wrapped screen X for card i on a conveyor of `count` cards.
 */
export function wrapCardX(
  offset: number,
  index: number,
  span: number,
  count: number,
): number {
  const period = span * count;
  if (period <= 0) return 0;
  const x = positiveMod(offset + index * span + span, period) - span;
  return x === 0 ? 0 : x;
}

/**
 * Returns the responsive X coordinate of the scanner line:
 * - Phones (<= 767px): 8% from left edge so full testimonial card fits unobstructed
 * - Tablets (768..1024px): 20% from left edge so card + left dissolve beam coexist
 * - Desktop (> 1024px): 50% center split
 */
export function computeScannerLineX(viewportWidth: number): number {
  if (viewportWidth <= 767) return Math.round(viewportWidth * 0.08);
  if (viewportWidth <= 1024) return Math.round(viewportWidth * 0.2);
  return viewportWidth / 2;
}

/**
 * Computes initial belt offset:
 * - Desktop (> 1024px): card 0 starts ~12% past the center scanner line on load.
 * - Mobile & Tablet (<= 1024px): card 0 starts cleanly right of the scanner beam inside the viewport.
 */
export function computeInitialBeltOffset(viewportWidth: number, cardWidth: number): number {
  if (viewportWidth <= 1024) {
    const lineX = computeScannerLineX(viewportWidth);
    const margin = viewportWidth <= 767 ? 12 : 18;
    const maxCardX = Math.max(margin, viewportWidth - cardWidth - margin);
    return Math.min(lineX + margin, maxCardX);
  }
  return viewportWidth / 2 - 0.62 * cardWidth;
}

/**
 * Computes the belt offset that places card `index` in the showcase position
 * unobstructed to the right of the scanner line and inside the viewport bounds.
 */
export function computeBeltOffsetForCard(
  index: number,
  viewportWidth: number,
  cardWidth: number,
  span: number,
): number {
  if (viewportWidth <= 1024) {
    const lineX = computeScannerLineX(viewportWidth);
    const margin = viewportWidth <= 767 ? 12 : 18;
    const maxCardX = Math.max(margin, viewportWidth - cardWidth - margin);
    const desiredCardX = Math.min(lineX + margin, maxCardX);
    return desiredCardX - index * span;
  }
  const desiredCardX = viewportWidth / 2 + 18;
  return desiredCardX - index * span;
}

/**
 * Steps the conveyor belt physics: hover slowdown to 35%, exponential inertia easing,
 * and reduced-motion stillness.
 */
export function computeBeltStep(
  state: BeltMotionState,
  input: BeltStepInput,
): BeltMotionState {
  const dt = Math.min(Math.max(input.dt, 0), 0.05);
  const targetHover = input.isHovered ? 1 : 0;
  const hoverStep = Math.min(1, dt * 4);
  const nextHover =
    state.hover + (targetHover - state.hover) * hoverStep;

  if (input.isDragging) {
    return {
      off: state.off,
      vel: state.vel,
      hover: nextHover,
    };
  }

  const autoSpeed = input.reducedMotion ? 0 : -0.075 * input.viewportWidth;
  const targetVel = autoSpeed * (1 - 0.65 * nextHover);
  const blend = 1 - Math.exp(-2.2 * dt);
  const nextVel = state.vel + (targetVel - state.vel) * blend;
  const nextOff = state.off + nextVel * dt;

  return {
    off: nextOff === 0 ? 0 : nextOff,
    vel: nextVel === 0 ? 0 : nextVel,
    hover: nextHover < 0.0001 ? 0 : nextHover > 0.9999 ? 1 : nextHover,
  };
}

/**
 * Computes exact slice/clip measurements for a card relative to the scanner line `lineX`.
 */
export function computeCardSlice(
  cardX: number,
  cardWidth: number,
  lineX: number,
): CardSliceMetrics {
  const rawCut = lineX - cardX;
  const cut = Math.max(0, Math.min(cardWidth, rawCut));
  const progress = cardWidth > 0 ? cut / cardWidth : 0;
  const rightEdgePastLine = cardX + cardWidth > lineX;
  return {
    cut: cut === 0 ? 0 : cut,
    progress,
    isCrossing: cut > 0 && cut < cardWidth,
    hasLeftReveal: cut > 0,
    rightEdgePastLine,
  };
}

/**
 * Computes the particle activation probability at distance `d` right of the scanner line.
 */
export function computePixelDissolveProbability(
  distanceFromLine: number,
  dissolveRadius: number,
): number {
  if (dissolveRadius <= 0 || distanceFromLine < 0 || distanceFromLine >= dissolveRadius) {
    return 0;
  }
  return Math.pow(1 - distanceFromLine / dissolveRadius, 1.7);
}

/**
 * Selects the orange/white-hot palette color for a particle based on distance from the scanner line.
 */
export function pickDissolvePaletteColor(distanceFromLine: number, h2: number): string {
  const clampedH2 = Math.max(0, Math.min(0.999999, h2));
  if (distanceFromLine <= 10) {
    const idx = 4 + Math.floor(clampedH2 * 3);
    return DISSOLVE_PALETTE[idx];
  }
  const idx = Math.floor(clampedH2 * clampedH2 * DISSOLVE_PALETTE.length);
  return DISSOLVE_PALETTE[idx];
}

/**
 * Formats token savings with true Unicode minus (U+2212) and en-US comma separators.
 */
export function formatSavedCounter(value: number): string {
  const rounded = Math.max(0, Math.round(value));
  return `\u2212${rounded.toLocaleString('en-US')}`;
}

/**
 * Computes percentage reduction for a card (e.g. 91).
 */
export function computeSavedPercent(original: number, distilled: number): number {
  if (original <= 0) return 0;
  return Math.round(((original - distilled) / original) * 100);
}
