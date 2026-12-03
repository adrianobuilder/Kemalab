import { useEffect, useRef, useState } from 'react';
import studioArtImg from '../assets/images/studio_art_direction_1795997847489.jpg';
import studioGrowthImg from '../assets/images/studio_growth_systems_1795997848043.jpg';
import {
  DISTILL_MEDIA,
  DISTILL_TESTIMONIAL_CARDS,
  DISSOLVE_PALETTE,
  computeBeltOffsetForCard,
  computeBeltStep,
  computeCardSlice,
  computeInitialBeltOffset,
  computePixelDissolveProbability,
  computeSavedPercent,
  computeScannerLineX,
  distillHash,
  formatSavedCounter,
  pickDissolvePaletteColor,
  wrapCardX,
  type DistillCardKind,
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

const CARD_BACKDROP_MAP: Record<DistillCardKind, string> = {
  home: DISTILL_MEDIA.dunes,
  price: DISTILL_MEDIA.foundry,
  case: DISTILL_MEDIA.mineral,
  vision: DISTILL_MEDIA.mesa,
  alloy: DISTILL_MEDIA.fire,
  journal: DISTILL_MEDIA.saltflat,
  ledger: studioGrowthImg,
  atelier: studioArtImg,
};

function DistillCardFace({ card }: { card: DistillTestimonialCard }) {
  const backdropUrl = CARD_BACKDROP_MAP[card.id];

  return (
    <figure className="distill-card-inner distill-photo-card">
      <div
        className={`distill-photo-bg ${
          card.id === 'alloy' ? 'is-warm-toned' : ''
        }`}
        style={{ backgroundImage: `url(${backdropUrl})` }}
        aria-hidden="true"
      />
      <div className="distill-photo-scrim" aria-hidden="true" />
      <div className="distill-photo-content">
        <blockquote className="distill-photo-quote">“{card.quote}”</blockquote>
        <figcaption className="distill-photo-author">
          <strong>{card.author}</strong>
          <span>
            {card.role} · {card.company}
          </span>
        </figcaption>
      </div>
    </figure>
  );
}

export function TestimonialsDistillScanner({
  reducedMotion = false,
}: {
  reducedMotion?: boolean;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const beltRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const codeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const counterNumRef = useRef<HTMLSpanElement | null>(null);
  const counterPctRef = useRef<HTMLSpanElement | null>(null);
  const focusCardRef = useRef<((index: number) => void) | null>(null);
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const stage = stageRef.current;
    const belt = beltRef.current;
    const canvas = canvasRef.current;
    if (!stage || !belt || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const getReducedMotion = () =>
      reducedMotionRef.current ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let viewportW = stage.clientWidth || window.innerWidth;
    let cw = 662;
    let ch = 421;
    let gap = 68;
    let lineX = viewportW / 2;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let beltH = ch + 140;

    let off = 0;
    let vel = getReducedMotion() ? 0 : -0.075 * viewportW;
    let hover = 0;
    let isHovered = false;
    let isDragging = false;
    let pointerId: number | null = null;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let gestureLock: 'none' | 'horizontal' | 'vertical' = 'none';
    let lastClientX = 0;
    let lastPointerTime = 0;
    let inView = true;
    let targetGlideOff: number | null = null;
    let holdTimer = 0;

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
      const gapRatio =
        viewportW <= 767 ? 0.07 : viewportW <= 1024 ? 0.055 : 0.0475;
      gap = viewportW * gapRatio;
      lineX = computeScannerLineX(viewportW);
      beltH = belt.clientHeight || ch + 140;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.round(viewportW * dpr));
      canvas.height = Math.max(1, Math.round(beltH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (resetOffset) {
        off = computeInitialBeltOffset(viewportW, cw);
        vel = getReducedMotion() ? 0 : -0.075 * viewportW;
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
      const dissolveRadius = 0.24 * cw;
      const totalRows = Math.ceil(ch / 3);
      const twinkleTick = Math.floor(elapsedSeconds * 9) + 97;

      for (let i = 0; i < count; i++) {
        const x = positions[i];
        const slice = computeCardSlice(x, cw, lineX);
        if (slice.cut <= 0 || !slice.rightEdgePastLine) continue;

        // 1. Warm champagne-gold haze spilling onto the card side
        const hazeW = Math.min(130, x + cw - lineX);
        if (hazeW > 0) {
          const grad = ctx.createLinearGradient(lineX, 0, lineX + 130, 0);
          grad.addColorStop(0, 'rgba(201, 165, 114, 0.34)');
          grad.addColorStop(1, 'rgba(201, 165, 114, 0)');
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

            if (!getReducedMotion()) {
              const blink = distillHash(gx, row, twinkleTick);
              if (blink < 0.22) continue;
            }

            const h2 = distillHash(row, gx, i + 31);
            const size = 1.1 + h2 * 1.7;
            const jitterX = getReducedMotion() ? 0 : (h1 - 0.5) * 1.6;
            const jitterY = getReducedMotion() ? 0 : (h2 - 0.5) * 1.6;

            ctx.fillStyle = pickDissolvePaletteColor(dist, h2);
            ctx.fillRect(sx + jitterX, cardTop + row * 3 + jitterY, size, size);
          }
        }

        // 3. Free embers drifting over the code side
        if (!getReducedMotion()) {
          for (let s = 0; s < 3; s++) {
            if (Math.random() < 0.7 && sparks.length < 180) {
              sparks.push({
                x: lineX + Math.random() * 28,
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

      if (!getReducedMotion() && sparks.length > 0) {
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
      const reduced = getReducedMotion();
      if (targetGlideOff !== null && !isDragging) {
        const delta = targetGlideOff - off;
        if (reduced || Math.abs(delta) < 0.75) {
          off = targetGlideOff;
          targetGlideOff = null;
          vel = 0;
          holdTimer = reduced ? 0 : 4.5;
        } else {
          const step = delta * Math.min(1, dt * 8.5);
          off += step;
          vel = step / Math.max(dt, 0.008);
        }
      } else if (holdTimer > 0 && !isDragging) {
        holdTimer = Math.max(0, holdTimer - dt);
        vel = 0;
      } else {
        const nextMotion = computeBeltStep(
          { off, vel, hover },
          {
            dt,
            viewportWidth: viewportW,
            isHovered,
            isDragging,
            reducedMotion: reduced,
          },
        );
        off = nextMotion.off;
        vel = nextMotion.vel;
        hover = nextMotion.hover;
      }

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
            const fadeEnd = (slice.cut + 22).toFixed(2);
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

      // Counter badge + active rail index update (only triggers React state on index change;
      // preserve user-selected card index while gliding to or holding a focused card)
      const isHoldingSelection = targetGlideOff !== null || holdTimer > 0;
      if (crossingIndex >= 0 && !isHoldingSelection) {
        const cardData = DISTILL_TESTIMONIAL_CARDS[crossingIndex];
        const savedTotal = cardData.originalTokens - cardData.distilledTokens;
        const targetSaved = Math.round(
          savedTotal * Math.max(0.18, crossingProgress),
        );

        if (crossingIndex !== activeCardIndex) {
          activeCardIndex = crossingIndex;
          shownSaved = targetSaved;
          setActiveIndex(crossingIndex);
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

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isHovered = true;
    };
    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isHovered = false;
    };

    focusCardRef.current = (index: number) => {
      const span = cw + gap;
      const period = span * DISTILL_TESTIMONIAL_CARDS.length;
      const rawTarget = computeBeltOffsetForCard(index, viewportW, cw, span);
      holdTimer = 0;
      activeCardIndex = index;
      const cardData = DISTILL_TESTIMONIAL_CARDS[index];
      if (cardData) {
        const saved = cardData.originalTokens - cardData.distilledTokens;
        shownSaved = saved;
        if (counterNumRef.current) {
          counterNumRef.current.textContent = formatSavedCounter(saved);
        }
        if (counterPctRef.current) {
          counterPctRef.current.textContent = `${computeSavedPercent(
            cardData.originalTokens,
            cardData.distilledTokens,
          )}% menos`;
        }
      }
      if (period > 0) {
        const diff =
          ((((rawTarget - off) % period) + period * 1.5) % period) -
          period * 0.5;
        targetGlideOff = off + diff;
      } else {
        targetGlideOff = rawTarget;
      }
      if (getReducedMotion()) {
        off = targetGlideOff;
        targetGlideOff = null;
        vel = 0;
        renderFrame(0.016, performance.now() / 1000);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointerId = e.pointerId;
      pointerStartX = e.clientX;
      pointerStartY = e.clientY;
      lastClientX = e.clientX;
      lastPointerTime = performance.now();

      if (e.pointerType === 'touch') {
        // Defer drag lock until horizontal intent is confirmed so vertical page scroll stays native
        gestureLock = 'none';
        isDragging = false;
        return;
      }

      gestureLock = 'horizontal';
      targetGlideOff = null;
      holdTimer = 0;
      isDragging = true;
      belt.classList.add('is-grabbing');
      try {
        belt.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic pointer events
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId) {
        return;
      }
      if (gestureLock === 'vertical') return;

      if (gestureLock === 'none') {
        const totalDx = Math.abs(e.clientX - pointerStartX);
        const totalDy = Math.abs(e.clientY - pointerStartY);
        if (totalDx < 6 && totalDy < 6) return;
        if (totalDy > totalDx) {
          gestureLock = 'vertical';
          return;
        }
        gestureLock = 'horizontal';
        targetGlideOff = null;
        holdTimer = 0;
        isDragging = true;
        belt.classList.add('is-grabbing');
        try {
          belt.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture failure
        }
      }

      if (!isDragging) return;
      const now = performance.now();
      const dx = e.clientX - lastClientX;
      const dtMs = Math.max(8, now - lastPointerTime);
      off += dx;
      const instVel = (dx / dtMs) * 1000;
      vel = instVel * 0.8 + vel * 0.2;
      lastClientX = e.clientX;
      lastPointerTime = now;
      if (getReducedMotion()) {
        renderFrame(0.016, now / 1000);
      }
    };

    const endDrag = (e: PointerEvent) => {
      if (pointerId !== null && e.pointerId !== pointerId) return;
      const wasDragging = isDragging;
      isDragging = false;
      gestureLock = 'none';
      belt.classList.remove('is-grabbing');
      if (pointerId !== null && wasDragging) {
        try {
          belt.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      }
      pointerId = null;
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        targetGlideOff = null;
        holdTimer = 0;
        vel += -e.deltaX * 6;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        targetGlideOff = null;
        holdTimer = 0;
        off += 120;
        vel = 260;
        if (getReducedMotion()) renderFrame(0.016, performance.now() / 1000);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        targetGlideOff = null;
        holdTimer = 0;
        off -= 120;
        vel = -260;
        if (getReducedMotion()) renderFrame(0.016, performance.now() / 1000);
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
      focusCardRef.current = null;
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

  const handleSelectCard = (index: number) => {
    const total = DISTILL_TESTIMONIAL_CARDS.length;
    const normalized = ((index % total) + total) % total;
    setActiveIndex(normalized);
    focusCardRef.current?.(normalized);
  };

  const activeCard =
    DISTILL_TESTIMONIAL_CARDS[activeIndex] ?? DISTILL_TESTIMONIAL_CARDS[0];

  return (
    <div
      id="depoimentos"
      ref={stageRef}
      className="distill-testimonials-stage"
      data-testid="distill-testimonials-stage"
      aria-label="Depoimentos de clientes com scanner comparativo"
    >
      {/* Editorial header */}
      <div className="distill-hero-grid">
        <div className="distill-hero-left">
          <div className="distill-eyebrow">03 · DEPOIMENTOS</div>
          <h2 className="distill-headline">
            Feito para pessoas.
            <br />
            <em>Validado em receita.</em>
          </h2>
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

      {/* Glowing vertical champagne-gold scanner line at exact horizontal center */}
      <div className="distill-scan" aria-hidden="true">
        <i />
        <b />
      </div>

      {/* Interactive conveyor belt carrying all 8 testimonial cards */}
      <div
        ref={beltRef}
        className="distill-belt"
        tabIndex={0}
        role="region"
        aria-label="Esteira interativa com 8 depoimentos — arraste para a esquerda ou direita para inspecionar"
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

        {/* Layer 2: 8 pure photo + testimonial cards right of scanner */}
        <div className="distill-cards">
          {DISTILL_TESTIMONIAL_CARDS.map((card, index) => (
            <div
              key={card.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              className="distill-card"
              aria-label={`Depoimento ${card.index} de 08: ${card.author}, ${card.role} na ${card.company}`}
            >
              <DistillCardFace card={card} />
            </div>
          ))}
        </div>

        {/* Layer 3: Real-time 2D canvas haze, dithered pixel dissolve, and sparks */}
        <canvas ref={canvasRef} className="distill-fx" aria-hidden="true" />
      </div>

      {/* Compact inline 8-card selector rail inside section 03 */}
      <div
        className="distill-rail"
        data-testid="distill-rail"
        aria-label="Navegação entre os 8 depoimentos da esteira"
      >
        <div className="distill-rail-caption">
          <span className="distill-rail-count">{activeCard.index} / 08</span>
          <span className="distill-rail-sep" aria-hidden="true">
            ·
          </span>
          <strong className="distill-rail-brand">{activeCard.company}</strong>
          <span className="distill-rail-author">— {activeCard.author}</span>
        </div>

        <div className="distill-rail-controls">
          <button
            type="button"
            className="distill-rail-arrow"
            aria-label="Depoimento anterior"
            onClick={() => handleSelectCard(activeIndex - 1)}
          >
            ←
          </button>

          <div
            className="distill-rail-indices"
            role="tablist"
            aria-label="Selecionar card de depoimento"
          >
            {DISTILL_TESTIMONIAL_CARDS.map((card, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Ver depoimento ${card.index}: ${card.author}, ${card.company}`}
                  className={`distill-rail-idx ${isSelected ? 'is-active' : ''}`}
                  onClick={() => handleSelectCard(idx)}
                >
                  {card.index}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="distill-rail-arrow"
            aria-label="Próximo depoimento"
            onClick={() => handleSelectCard(activeIndex + 1)}
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}
