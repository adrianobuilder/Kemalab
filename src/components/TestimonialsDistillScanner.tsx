import { useEffect, useRef } from 'react';
import {
  DISTILL_MEDIA,
  DISTILL_TESTIMONIAL_CARDS,
  DISSOLVE_PALETTE,
  computeBeltStep,
  computeCardSlice,
  computeInitialBeltOffset,
  computePixelDissolveProbability,
  computeSavedPercent,
  distillHash,
  formatSavedCounter,
  pickDissolvePaletteColor,
  wrapCardX,
  type DistillTestimonialCard,
} from '../utils/distillScannerEngine';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
}

function CardBrandLogo({ dark = false }: { dark?: boolean }) {
  return (
    <svg
      className="distill-k-mark"
      viewBox="0 0 54 42"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 38L20 8L36 38"
        stroke={dark ? '#121A2A' : 'currentColor'}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 38L35 12L50 38"
        stroke={dark ? '#121A2A' : 'currentColor'}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CardHeader({
  card,
  darkInk = false,
  brownInk = false,
}: {
  card: DistillTestimonialCard;
  darkInk?: boolean;
  brownInk?: boolean;
}) {
  return (
    <div
      className={`distill-k-nav ${darkInk ? 'is-dark-ink' : ''} ${
        brownInk ? 'is-brown-ink' : ''
      }`}
    >
      <div className="distill-k-brand">
        <CardBrandLogo dark={darkInk} />
        <span>{card.brand}</span>
      </div>
      <div className="distill-k-menu" aria-hidden="true">
        {card.navItems.map((item, idx) => (
          <span
            key={item}
            className={card.activeNavIndex === idx ? 'is-ringed' : undefined}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function DistillCardFace({ card }: { card: DistillTestimonialCard }) {
  switch (card.id) {
    case 'home':
      return (
        <div
          className="distill-card-inner distill-card-home"
          style={{ backgroundImage: `url(${DISTILL_MEDIA.dunes})` }}
        >
          <div className="distill-home-veil" aria-hidden="true" />
          <CardHeader card={card} />
          <div className="distill-home-bottom">
            <div className="distill-home-stats">
              <div className="distill-home-stat">
                <strong>3,4×</strong>
                <span>mais agendamentos</span>
              </div>
              <div className="distill-home-divider" aria-hidden="true" />
              <div className="distill-home-stat">
                <strong>60d</strong>
                <span>payback direto</span>
              </div>
            </div>
            <div className="distill-home-quote">
              <p>
                “A KemaLab refez toda a narrativa visual e conectou o agendamento
                direto ao WhatsApp.”
              </p>
              <span>Dr. Henrique Valente · Sócio-Diretor</span>
            </div>
          </div>
        </div>
      );

    case 'price':
      return (
        <div className="distill-card-inner distill-card-price">
          <CardHeader card={card} brownInk />
          <div className="distill-price-hero">
            <span className="distill-price-plus">+</span>68%
          </div>
          <div className="distill-price-sub">RETENÇÃO ATIVA · 90 DIAS</div>
          <div className="distill-price-plans">
            <div className="distill-price-row">
              <span>Autor</span>
              <strong>Rafael Mendes, CEO</strong>
            </div>
            <div className="distill-price-row">
              <span>Arquitetura</span>
              <strong>React + Supabase</strong>
            </div>
            <div className="distill-price-row">
              <span>Recorrência</span>
              <strong>100% em produção</strong>
            </div>
          </div>
          <div className="distill-price-quote-pill">
            “Painel web e app do aluno rodando liso.”
          </div>
        </div>
      );

    case 'case':
      return (
        <div className="distill-card-inner distill-card-case">
          <div
            className="distill-case-bg"
            style={{ backgroundImage: `url(${DISTILL_MEDIA.mineral})` }}
            aria-hidden="true"
          />
          <div className="distill-case-veil" aria-hidden="true" />
          <CardHeader card={card} />
          <div className="distill-case-kicker">
            DEPOIMENTO · CAMILA FERRAZ · ARQUITETA TITULAR
          </div>
          <h3 className="distill-case-title">
            “A precisão estética colocou nosso escritório no mesmo patamar dos
            grandes estúdios internacionais.”
          </h3>
          <div className="distill-case-stats">
            <div>
              <strong>99</strong>
              <span>Core Web Vitals</span>
            </div>
            <div>
              <strong>2,2×</strong>
              <span>propostas B2B</span>
            </div>
            <div>
              <strong>0,6s</strong>
              <span>abertura global</span>
            </div>
          </div>
        </div>
      );

    case 'vision':
      return (
        <div className="distill-card-inner distill-card-vision">
          <CardHeader card={card} />
          <div className="distill-vision-row">
            <div
              className="distill-vision-tile"
              style={{ backgroundImage: `url(${DISTILL_MEDIA.foundry})` }}
              aria-hidden="true"
            />
            <div
              className="distill-vision-tile"
              style={{ backgroundImage: `url(${DISTILL_MEDIA.mesa})` }}
              aria-hidden="true"
            />
            <blockquote className="distill-vision-quote">
              “Nossa operação responde em segundos:{' '}
              <em>nenhum lead esfria fora do horário.</em>”
            </blockquote>
          </div>
          <div className="distill-vision-footer">
            <span>
              Lucas Peixoto · Diretor Comercial
              <br />
              VeloFlow B2B · São Paulo
            </span>
            <span>n8n + WhatsApp · &lt; 8s</span>
          </div>
        </div>
      );

    case 'alloy':
      return (
        <div className="distill-card-inner distill-card-alloy">
          <div
            className="distill-alloy-bg"
            style={{ backgroundImage: `url(${DISTILL_MEDIA.fire})` }}
            aria-hidden="true"
          />
          <div className="distill-alloy-veil" aria-hidden="true" />
          <CardHeader card={card} />
          <div className="distill-alloy-bottom">
            <div className="distill-alloy-headline">
              Autoridade
              <br />
              <em>imediata.</em>
            </div>
            <div className="distill-alloy-specs">
              <div>
                <span>Sócio</span>
                <strong>Eduardo Prado</strong>
              </div>
              <div>
                <span>Conversão</span>
                <strong>+185% reuniões</strong>
              </div>
              <div>
                <span>Entrega</span>
                <strong>10 dias úteis ↗</strong>
              </div>
            </div>
          </div>
        </div>
      );

    case 'journal':
      return (
        <div className="distill-card-inner distill-card-journal">
          <CardHeader card={card} darkInk />
          <div className="distill-journal-title">
            Nordic Derma
            <br />
            <em>do anonimato à agenda cheia</em>
          </div>
          <div className="distill-journal-posts">
            <div className="distill-journal-post">
              <div
                className="distill-journal-thumb"
                style={{ backgroundImage: `url(${DISTILL_MEDIA.saltflat})` }}
                aria-hidden="true"
              />
              <span>ANTES</span>
              <strong>Site genérico sem presença no Google</strong>
            </div>
            <div className="distill-journal-post">
              <div
                className="distill-journal-thumb"
                style={{ backgroundImage: `url(${DISTILL_MEDIA.mesa})` }}
                aria-hidden="true"
              />
              <span>ENTREGA</span>
              <strong>Flagship editorial + WhatsApp IA</strong>
            </div>
            <div className="distill-journal-post">
              <div
                className="distill-journal-thumb"
                style={{ backgroundImage: `url(${DISTILL_MEDIA.dunes})` }}
                aria-hidden="true"
              />
              <span>DRA. SOFIA ALENCAR</span>
              <strong>+3,1× consultas particulares</strong>
            </div>
          </div>
        </div>
      );
  }
}

export function TestimonialsDistillScanner() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const beltRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const codeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const counterNumRef = useRef<HTMLSpanElement | null>(null);
  const counterPctRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const belt = beltRef.current;
    const canvas = canvasRef.current;
    if (!stage || !belt || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let viewportW = stage.clientWidth || window.innerWidth;
    let cw = 662;
    let ch = 421;
    let gap = 68;
    let lineX = viewportW / 2;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let beltH = ch + 140;

    let off = 0;
    let vel = prefersReducedMotion ? 0 : -0.075 * viewportW;
    let hover = 0;
    let isHovered = false;
    let isDragging = false;
    let pointerId: number | null = null;
    let lastClientX = 0;
    let lastPointerTime = 0;
    let inView = true;

    let activeCardIndex = 0;
    let shownSaved = 0;
    let sparks: Spark[] = [];

    const measure = (resetOffset = false) => {
      viewportW = stage.clientWidth || window.innerWidth;
      const firstCard = cardRefs.current[0];
      if (firstCard) {
        const rect = firstCard.getBoundingClientRect();
        if (rect.width > 10 && rect.height > 10) {
          cw = rect.width;
          ch = rect.height;
        }
      }
      const isMobile = viewportW <= 767;
      gap = viewportW * (isMobile ? 0.07 : 0.0475);
      lineX = viewportW / 2;
      beltH = belt.clientHeight || ch + 140;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.round(viewportW * dpr));
      canvas.height = Math.max(1, Math.round(beltH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (resetOffset) {
        off = computeInitialBeltOffset(viewportW, cw);
        vel = prefersReducedMotion ? 0 : -0.075 * viewportW;
      }
    };

    measure(true);

    const drawFx = (
      positions: number[],
      dt: number,
      elapsedSeconds: number,
    ) => {
      ctx.clearRect(0, 0, viewportW, beltH);
      const cardTop = 70;
      const count = DISTILL_TESTIMONIAL_CARDS.length;
      const dissolveRadius = 0.3 * cw;
      const totalRows = Math.ceil(ch / 3);
      const twinkleTick = Math.floor(elapsedSeconds * 9) + 97;

      for (let i = 0; i < count; i++) {
        const x = positions[i];
        const slice = computeCardSlice(x, cw, lineX);
        if (slice.cut <= 0 || !slice.rightEdgePastLine) continue;

        // 1. Orange haze spilling onto the card side
        const hazeW = Math.min(150, x + cw - lineX);
        if (hazeW > 0) {
          const grad = ctx.createLinearGradient(lineX, 0, lineX + 150, 0);
          grad.addColorStop(0, 'rgba(255, 96, 40, 0.42)');
          grad.addColorStop(1, 'rgba(255, 96, 40, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(lineX, cardTop, hazeW, ch);
        }

        // 2. Dithered particles anchored in card-local 3px grid
        const gxStart = Math.max(0, Math.floor(slice.cut / 3));
        const gxEnd = Math.min(
          Math.ceil(cw / 3),
          Math.ceil((slice.cut + dissolveRadius) / 3),
        );

        for (let gx = gxStart; gx <= gxEnd; gx++) {
          const sx = x + gx * 3;
          const dist = sx - lineX;
          if (dist < 0 || dist >= dissolveRadius) continue;

          const prob = computePixelDissolveProbability(dist, dissolveRadius);
          if (prob <= 0.01) continue;

          for (let row = -5; row <= totalRows + 5; row++) {
            const inside = row >= 0 && row < totalRows;
            let threshold = prob * 0.92;
            if (!inside) {
              const outsideDist = row < 0 ? -row : row - totalRows + 1;
              threshold = prob * 0.16 * Math.max(0, 1 - outsideDist / 6);
            }
            const h1 = distillHash(gx, row, i);
            if (h1 >= threshold) continue;

            if (!prefersReducedMotion) {
              const blink = distillHash(gx, row, twinkleTick);
              if (blink < 0.22) continue;
            }

            const h2 = distillHash(row, gx, i + 31);
            const size = 1.1 + h2 * 1.7;
            const jitterX = prefersReducedMotion ? 0 : (h1 - 0.5) * 1.6;
            const jitterY = prefersReducedMotion ? 0 : (h2 - 0.5) * 1.6;

            ctx.fillStyle = pickDissolvePaletteColor(dist, h2);
            ctx.fillRect(sx + jitterX, cardTop + row * 3 + jitterY, size, size);
          }
        }

        // 3. Free embers drifting over the code side
        if (!prefersReducedMotion) {
          for (let s = 0; s < 3; s++) {
            if (Math.random() < 0.7 && sparks.length < 180) {
              sparks.push({
                x: lineX + Math.random() * 30,
                y: cardTop - 10 + Math.random() * (ch + 20),
                vx: -30 + Math.random() * 70 + vel * 0.6,
                vy: (Math.random() - 0.5) * 50,
                size: 0.8 + Math.random() * 1.8,
                color:
                  DISSOLVE_PALETTE[
                    Math.floor(Math.random() * DISSOLVE_PALETTE.length)
                  ],
                life: 0.3 + Math.random() * 0.8,
              });
            }
          }
        }
      }

      if (!prefersReducedMotion && sparks.length > 0) {
        const nextSparks: Spark[] = [];
        for (let i = 0; i < sparks.length; i++) {
          const sp = sparks[i];
          sp.life -= dt;
          if (sp.life <= 0) continue;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          ctx.globalAlpha = Math.min(1, sp.life * 2.2);
          ctx.fillStyle = sp.color;
          ctx.fillRect(sp.x, sp.y, sp.size, sp.size);
          nextSparks.push(sp);
        }
        ctx.globalAlpha = 1;
        sparks = nextSparks;
      }
    };

    const renderFrame = (dt: number, elapsedSeconds: number) => {
      const nextMotion = computeBeltStep(
        { off, vel, hover },
        {
          dt,
          viewportWidth: viewportW,
          isHovered,
          isDragging,
          reducedMotion: prefersReducedMotion,
        },
      );
      off = nextMotion.off;
      vel = nextMotion.vel;
      hover = nextMotion.hover;

      const span = cw + gap;
      const count = DISTILL_TESTIMONIAL_CARDS.length;
      const positions: number[] = new Array(count);
      const radiusCss = viewportW <= 767 ? '14px' : '1.6vw';

      let crossingIndex = -1;
      let crossingProgress = 0;

      for (let i = 0; i < count; i++) {
        const x = wrapCardX(off, i, span, count);
        positions[i] = x;
        const slice = computeCardSlice(x, cw, lineX);

        const cardEl = cardRefs.current[i];
        if (cardEl) {
          cardEl.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
          if (slice.cut > 0) {
            const cutPx = slice.cut.toFixed(2);
            const fadeEnd = (slice.cut + 26).toFixed(2);
            cardEl.style.clipPath = `inset(0 0 0 ${cutPx}px round 0 ${radiusCss} ${radiusCss} 0)`;
            const maskStr = `linear-gradient(90deg, transparent ${cutPx}px, #000 ${fadeEnd}px)`;
            cardEl.style.maskImage = maskStr;
            cardEl.style.webkitMaskImage = maskStr;
          } else {
            cardEl.style.clipPath = '';
            cardEl.style.maskImage = '';
            cardEl.style.webkitMaskImage = '';
          }
        }

        const codeEl = codeRefs.current[i];
        if (codeEl) {
          codeEl.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
          if (slice.hasLeftReveal) {
            codeEl.style.visibility = 'visible';
            codeEl.style.clipPath = `inset(0 ${Math.max(0, cw - slice.cut).toFixed(2)}px 0 0)`;
          } else {
            codeEl.style.visibility = 'hidden';
            codeEl.style.clipPath = 'inset(0 100% 0 0)';
          }
        }

        if (slice.isCrossing) {
          crossingIndex = i;
          crossingProgress = slice.progress;
        }
      }

      // Counter badge update
      if (crossingIndex >= 0) {
        const cardData = DISTILL_TESTIMONIAL_CARDS[crossingIndex];
        const savedTotal = cardData.originalTokens - cardData.distilledTokens;
        const targetSaved = Math.round(savedTotal * crossingProgress);

        if (crossingIndex !== activeCardIndex) {
          activeCardIndex = crossingIndex;
          shownSaved = targetSaved;
          if (counterPctRef.current) {
            counterPctRef.current.textContent = `${computeSavedPercent(
              cardData.originalTokens,
              cardData.distilledTokens,
            )}% menos`;
          }
        } else {
          shownSaved += (targetSaved - shownSaved) * Math.min(1, dt * 14);
        }

        if (counterNumRef.current) {
          counterNumRef.current.textContent = formatSavedCounter(shownSaved);
        }
      }

      drawFx(positions, dt, elapsedSeconds);
    };

    // Initial synchronous draw so SSR/first-paint frame is already populated
    renderFrame(0.016, 0);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (inView) {
        renderFrame(dt, now / 1000);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
      },
      { rootMargin: '120px 0px' },
    );
    io.observe(stage);

    const onResize = () => measure(false);

    const onPointerEnter = () => {
      isHovered = true;
    };
    const onPointerLeave = () => {
      isHovered = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      pointerId = e.pointerId;
      lastClientX = e.clientX;
      lastPointerTime = performance.now();
      belt.classList.add('is-grabbing');
      try {
        belt.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic pointer events
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging || (pointerId !== null && e.pointerId !== pointerId)) return;
      const now = performance.now();
      const dx = e.clientX - lastClientX;
      const dtMs = Math.max(8, now - lastPointerTime);
      off += dx;
      const instVel = (dx / dtMs) * 1000;
      vel = instVel * 0.8 + vel * 0.2;
      lastClientX = e.clientX;
      lastPointerTime = now;
      if (prefersReducedMotion) {
        renderFrame(0.016, now / 1000);
      }
    };

    const endDrag = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      belt.classList.remove('is-grabbing');
      if (pointerId !== null) {
        try {
          belt.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
        pointerId = null;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        vel += -e.deltaX * 6;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        off += 120;
        vel = 260;
        if (prefersReducedMotion) renderFrame(0.016, performance.now() / 1000);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        off -= 120;
        vel = -260;
        if (prefersReducedMotion) renderFrame(0.016, performance.now() / 1000);
      }
    };

    window.addEventListener('resize', onResize);
    belt.addEventListener('pointerenter', onPointerEnter);
    belt.addEventListener('pointerleave', onPointerLeave);
    belt.addEventListener('pointerdown', onPointerDown);
    belt.addEventListener('pointermove', onPointerMove);
    belt.addEventListener('pointerup', endDrag);
    belt.addEventListener('pointercancel', endDrag);
    belt.addEventListener('wheel', onWheel, { passive: false });
    belt.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      belt.removeEventListener('pointerenter', onPointerEnter);
      belt.removeEventListener('pointerleave', onPointerLeave);
      belt.removeEventListener('pointerdown', onPointerDown);
      belt.removeEventListener('pointermove', onPointerMove);
      belt.removeEventListener('pointerup', endDrag);
      belt.removeEventListener('pointercancel', endDrag);
      belt.removeEventListener('wheel', onWheel);
      belt.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleJumpToDiagnostic = () => {
    const el = document.getElementById('diagnostico');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      id="depoimentos"
      ref={stageRef}
      className="distill-testimonials-stage"
      data-testid="distill-testimonials-stage"
      aria-label="Depoimentos de clientes em produção com scanner comparativo"
    >
      {/* Top two-column Distill editorial header */}
      <div className="distill-hero-grid">
        <div className="distill-hero-left">
          <div className="distill-eyebrow">03 · DEPOIMENTOS EM PRODUÇÃO</div>
          <h2 className="distill-headline">
            Feito para pessoas.
            <br />
            <em>Validado em receita.</em>
          </h2>
        </div>

        <div className="distill-hero-right">
          <p className="distill-paragraph">
            Cada projeto da KemaLab une direção de arte autoral a código
            enxuto e orientado à conversão — sem peso morto. Passe o cursor ou
            arraste a esteira para reconstruir cada entrega e ler o relato real
            de quem já opera em produção.
          </p>
          <button
            type="button"
            className="distill-cta-btn"
            onClick={handleJumpToDiagnostic}
          >
            Solicitar diagnóstico
          </button>
        </div>
      </div>

      {/* Floating counter badge riding above the scanner line */}
      <div className="distill-badge" aria-live="off">
        <span className="distill-badge-label">Redução de peso &amp; ruído</span>
        <div className="distill-badge-pill">
          <span ref={counterNumRef} className="distill-badge-num">
            −7,713
          </span>
          <span ref={counterPctRef} className="distill-badge-pct">
            91% menos
          </span>
        </div>
      </div>

      {/* Glowing vertical orange scanner line at exact horizontal center */}
      <div className="distill-scan" aria-hidden="true">
        <i />
        <b />
      </div>

      {/* Interactive conveyor belt */}
      <div
        ref={beltRef}
        className="distill-belt"
        tabIndex={0}
        role="region"
        aria-label="Esteira interativa de depoimentos — arraste para a esquerda ou direita para inspecionar"
        data-testid="distill-belt"
      >
        {/* Layer 1: Monospace HTML source revealed left of scanner */}
        <div className="distill-codes" aria-hidden="true">
          {DISTILL_TESTIMONIAL_CARDS.map((card, index) => (
            <div
              key={`code-${card.id}`}
              ref={(el) => {
                codeRefs.current[index] = el;
              }}
              className="distill-code-block"
            >
              <pre className="distill-code-html">{card.htmlCode}</pre>
              <pre className="distill-code-meta">
                {`<!-- otimizado: ${card.distilledTokens.toLocaleString('en-US')} tokens -->\n<!-- original: ${card.originalTokens.toLocaleString('en-US')} tokens -->\n<!-- ${card.url} -->`}
              </pre>
            </div>
          ))}
        </div>

        {/* Layer 2: Visual website / testimonial cards right of scanner */}
        <div className="distill-cards">
          {DISTILL_TESTIMONIAL_CARDS.map((card, index) => (
            <div
              key={card.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              className="distill-card"
              aria-label={`Depoimento de ${card.author}, ${card.role} na ${card.company}`}
            >
              <DistillCardFace card={card} />
            </div>
          ))}
        </div>

        {/* Layer 3: Real-time 2D canvas haze, dithered pixel dissolve, and sparks */}
        <canvas ref={canvasRef} className="distill-fx" aria-hidden="true" />
      </div>
    </div>
  );
}
