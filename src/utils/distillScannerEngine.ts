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
  '#FF4A12',
  '#FF5A1F',
  '#FF6B2C',
  '#FF8A3D',
  '#FFB06A',
  '#FFD9B5',
  '#FFF3E6',
] as const;

export type DistillCardKind = 'home' | 'price' | 'case' | 'vision' | 'alloy' | 'journal';

export interface DistillTestimonialCard {
  id: DistillCardKind;
  brand: string;
  navItems: [string, string, string];
  activeNavIndex?: number;
  originalTokens: number;
  distilledTokens: number;
  url: string;
  htmlCode: string;
  author: string;
  role: string;
  company: string;
}

export const DISTILL_TESTIMONIAL_CARDS: DistillTestimonialCard[] = [
  {
    id: 'home',
    brand: 'Clínica Aurum',
    navItems: ['SITE', 'CONVERSÃO', 'SÃO PAULO'],
    originalTokens: 70411,
    distilledTokens: 6140,
    url: 'clinicaaurum.com.br/',
    author: 'Dr. Henrique Valente',
    role: 'Sócio-Diretor',
    company: 'Clínica Aurum · São Paulo',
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
  <li>Direção de arte editorial</li>
  <li>Copywriting de conversão</li>
  <li>SEO local São Paulo</li>
</ul>
<a href="#diagnostico">Solicitar diagnóstico</a>`,
  },
  {
    id: 'price',
    brand: 'K Fit SaaS',
    navItems: ['PRODUTO', 'RETENÇÃO', 'SAAS'],
    activeNavIndex: 1,
    originalTokens: 41208,
    distilledTokens: 4960,
    url: 'kfit.app/plataforma',
    author: 'Rafael Mendes',
    role: 'Fundador & CEO',
    company: 'K Fit Plataforma SaaS',
    htmlCode: `<h1>K Fit — Plataforma SaaS</h1>
<p>“Precisávamos tirar o produto do
papel com arquitetura séria, sem
gambiarras. Tudo rodando liso.”</p>
<h2>Retenção — +68% em 90 dias</h2>
<ul>
  <li>Stack: React 19 + Supabase</li>
  <li>Experiência: Mobile-first</li>
  <li>Cobrança: Recorrência nativa</li>
</ul>
<h2>Impacto — Rafael Mendes, CEO</h2>
<ul>
  <li>Painel do treinador em tempo real</li>
  <li>Área do aluno responsiva</li>
  <li>Onboarding via WhatsApp</li>
  <li>Código 100% proprietário</li>
</ul>`,
  },
  {
    id: 'case',
    brand: 'Studio Atlas',
    navItems: ['OBRAS', 'EDITORIAL', 'JARDINS'],
    originalTokens: 98432,
    distilledTokens: 6300,
    url: 'studioatlas.arq.br/cases',
    author: 'Camila Ferraz',
    role: 'Arquiteta Titular',
    company: 'Studio Atlas · Jardins, SP',
    htmlCode: `<h1>Depoimento: Studio Atlas</h1>
<p>“A precisão estética colocou nosso
escritório no patamar dos grandes
estúdios internacionais.”</p>
<h2>O desafio</h2>
<p>Portfólio lento que não traduzia o
rigor arquitetônico das obras.</p>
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
    brand: 'VeloFlow IA',
    navItems: ['AGENTES', 'AUTOMAÇÃO', 'CRM'],
    activeNavIndex: 1,
    originalTokens: 55870,
    distilledTokens: 8215,
    url: 'veloflow.io/whatsapp-ia',
    author: 'Lucas Peixoto',
    role: 'Diretor Comercial',
    company: 'VeloFlow B2B · SP',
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
    brand: 'Vértice Capital',
    navItems: ['GESTÃO', 'IMPACTO', 'SOBRE'],
    originalTokens: 63904,
    distilledTokens: 5512,
    url: 'verticecapital.com.br/',
    author: 'Eduardo Prado',
    role: 'Sócio-Fundador',
    company: 'Vértice Capital · Faria Lima',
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
  <li>Flagship editorial institucional</li>
</ul>
<a href="#diagnostico">Ver arquitetura</a>`,
  },
  {
    id: 'journal',
    brand: 'Nordic Derma',
    navItems: ['CLÍNICA', 'RESULTADOS', 'SEO'],
    activeNavIndex: 1,
    originalTokens: 47316,
    distilledTokens: 7602,
    url: 'nordicderma.com.br/relato',
    author: 'Dra. Sofia Alencar',
    role: 'Diretora Clínica',
    company: 'Nordic Derma · São Paulo',
    htmlCode: `<h1>Nordic Derma — Relato</h1>
<p>Da invisibilidade no Google à agenda
cheia de procedimentos de alto ticket.</p>
<article>
  <h2>Antes: site genérico lento</h2>
  <time>Mês 01</time>
</article>
<article>
  <h2>Entrega: flagship + triagem IA</h2>
  <time>Dia 09</time>
</article>
<article>
  <h2>Resultado: +3,1x consultas</h2>
  <time>Dra. Sofia Alencar</time>
</article>`,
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
 * Computes initial belt offset so card 0 is ~12% past the center scanner line on load.
 */
export function computeInitialBeltOffset(viewportWidth: number, cardWidth: number): number {
  return viewportWidth / 2 - 0.62 * cardWidth;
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
