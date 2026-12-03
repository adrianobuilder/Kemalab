import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  SERVICE_MATRIX,
  TECH_STACK_ITEMS,
  type ServiceCategory,
  type TechStackItem,
} from '../data/kemalabData';
import { computeMarqueeVelocity } from '../utils/motionSitesSectionsEngine';
import {
  resolveIndicatorTransition,
  resolveUiTransition,
} from '../utils/motionTokens';
import { EditorialReveal } from './EditorialReveal';

const CATEGORIES: ServiceCategory[] = [
  'Todos',
  'Sites & LPs',
  'Automação',
  'CRM',
];

interface ServicesStackSectionProps {
  reducedMotion?: boolean;
}

export function ServicesStackSection({
  reducedMotion = false,
}: ServicesStackSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('Todos');
  const [activeIndex, setActiveIndex] = useState<string>(SERVICE_MATRIX[0].index);
  const [expandedIndex, setExpandedIndex] = useState<string | null>(SERVICE_MATRIX[0].index);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [activeTech, setActiveTech] = useState<TechStackItem>(TECH_STACK_ITEMS[0]);

  const stackRibbonRef = useRef<HTMLDivElement>(null);
  const stackRow1Ref = useRef<HTMLDivElement>(null);
  const stackRow2Ref = useRef<HTMLDivElement>(null);
  const stackHoveredRef = useRef(false);

  const stackRow1Items = useMemo(() => [...TECH_STACK_ITEMS, ...TECH_STACK_ITEMS], []);
  const stackRow2Items = useMemo(() => {
    const reversed = TECH_STACK_ITEMS.slice().reverse();
    return [...reversed, ...reversed];
  }, []);

  // Velocity-Reactive Dual Marquee Ribbon for Stack & Integrações (mirrors 01 · Marcas atendidas)
  useEffect(() => {
    const container = stackRibbonRef.current;
    const row1 = stackRow1Ref.current;
    const row2 = stackRow2Ref.current;
    if (!container || !row1 || !row2) return;

    const prefersReduced =
      reducedMotion ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced) {
      row1.style.transform = 'translate3d(0, 0, 0)';
      row2.style.transform = 'translate3d(0, 0, 0)';
      return;
    }

    let inView = false;
    let rafId = 0;
    let lastTime = performance.now();
    let lastScrollY = window.scrollY;
    let smoothScrollVel = 0;
    let x1 = 0;
    let x2 = 0;

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: '120px 0px' },
    );
    io.observe(container);

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (inView) {
        const curScrollY = window.scrollY;
        const instantScrollVel = dt > 0 ? (curScrollY - lastScrollY) / dt : 0;
        lastScrollY = curScrollY;
        smoothScrollVel += (instantScrollVel - smoothScrollVel) * Math.min(1, dt * 8);

        const half1 = row1.scrollWidth / 2 || 960;
        const half2 = row2.scrollWidth / 2 || 960;

        const v1 = computeMarqueeVelocity(
          -40,
          smoothScrollVel,
          stackHoveredRef.current,
          false,
        );
        const v2 = computeMarqueeVelocity(
          32,
          smoothScrollVel,
          stackHoveredRef.current,
          false,
        );

        x1 = (x1 + v1 * dt) % half1;
        if (x1 > 0) x1 -= half1;

        x2 = (x2 + v2 * dt) % half2;
        if (x2 > 0) x2 -= half2;

        row1.style.transform = `translate3d(${x1.toFixed(2)}px, 0, 0)`;
        row2.style.transform = `translate3d(${x2.toFixed(2)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [reducedMotion]);

  const visibleRows =
    selectedCategory === 'Todos'
      ? SERVICE_MATRIX
      : SERVICE_MATRIX.filter((row) => row.category === selectedCategory);

  const previewRow =
    visibleRows.find((r) => r.index === activeIndex) ?? visibleRows[0] ?? SERVICE_MATRIX[0];

  const handleCategoryChange = (category: ServiceCategory) => {
    setSelectedCategory(category);
    const nextRows =
      category === 'Todos'
        ? SERVICE_MATRIX
        : SERVICE_MATRIX.filter((row) => row.category === category);
    if (nextRows.length > 0) {
      setActiveIndex(nextRows[0].index);
      setExpandedIndex(nextRows[0].index);
    }
  };

  const handleJumpToDiagnostic = () => {
    const el = document.getElementById('diagnostico');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const indicatorTransition = resolveIndicatorTransition(reducedMotion);
  const crossfadeTransition = resolveUiTransition('ui', reducedMotion);

  return (
    <section
      id="servicos"
      className="editorial-section surface-obsidian"
      data-surface="obsidian"
      aria-label="Matriz de serviços, stack e integrações"
    >
      <div className="editorial-container">
        <EditorialReveal reducedMotion={reducedMotion} className="matrix-header-row">
          <div>
            <span className="section-index-label is-gold">05 · Serviços &amp; Ferramentas</span>
            <h2 className="editorial-heading-light">
              Do site autoral ao{' '}
              <span className="hero-serif-accent">CRM</span> em operação.
            </h2>
          </div>

          <div className="underline-tabs" role="tablist" aria-label="Filtrar serviços por especialidade">
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`underline-tab${isSelected ? ' is-active' : ''}`}
                  onClick={() => handleCategoryChange(category)}
                >
                  <span>{category}</span>
                  {isSelected && (
                    <motion.span
                      layoutId="services-tab-underline"
                      className="underline-tab-bar"
                      transition={indicatorTransition}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </EditorialReveal>

        {/* Editorial Index Hover-Reveal Stage (Split Directory + Sticky Visual Preview) */}
        <div className="matrix-editorial-stage">
          <div
            className="matrix-table"
            role="region"
            aria-live="polite"
            onMouseLeave={() => setHoveredRow(null)}
          >
            {visibleRows.map((row) => {
              const isActive = previewRow.index === row.index;
              const isExpanded = expandedIndex === row.index;
              const isDimmed = hoveredRow !== null && hoveredRow !== row.index && !isExpanded;
              const drawerId = `service-drawer-${row.index}`;

              return (
                <div
                  key={row.index}
                  className={`matrix-item-shell${isActive ? ' is-hovered' : ''}${
                    isExpanded ? ' is-expanded' : ''
                  }${isDimmed ? ' is-dimmed' : ''}`}
                  onMouseEnter={() => {
                    setActiveIndex(row.index);
                    setHoveredRow(row.index);
                  }}
                >
                  <button
                    type="button"
                    className="matrix-row-trigger"
                    aria-expanded={isExpanded}
                    aria-controls={drawerId}
                    onClick={() => {
                      setActiveIndex(row.index);
                      setExpandedIndex((prev) => (prev === row.index ? null : row.index));
                    }}
                  >
                    <span className="matrix-index">{row.index}</span>
                    <div className="matrix-main">
                      <h3 className="matrix-title">{row.name}</h3>
                      <p className="matrix-deliverable">{row.deliverable}</p>
                    </div>
                    <div className="matrix-timeline-wrap">
                      <span className="matrix-timeline">{row.timeline}</span>
                      <span className="matrix-expand-glyph" aria-hidden="true">
                        <span className="matrix-plus-icon">+</span>
                      </span>
                    </div>
                  </button>

                  <div
                    id={drawerId}
                    className={`matrix-drawer-collapse${isExpanded ? ' is-open' : ''}`}
                    aria-hidden={!isExpanded}
                  >
                    <div className="matrix-drawer-overflow">
                      <div className="matrix-detail-drawer">
                        <figure className="matrix-inline-preview">
                          <div className="matrix-inline-media">
                            <img
                              src={row.previewImage}
                              alt={`Exemplo de entrega KemaLab para ${row.name}`}
                              className="matrix-inline-img"
                              loading="lazy"
                              referrerPolicy="no-referrer"
                            />
                            <div className="matrix-inline-scrim" aria-hidden="true" />
                            <div className="matrix-inline-overlay">
                              <span className="matrix-inline-category">
                                {row.index} · {row.category}
                              </span>
                              <span className="matrix-inline-case">{row.previewTag}</span>
                            </div>
                          </div>
                        </figure>
                        <div className="matrix-detail-stack">{row.stack}</div>
                        <ul className="matrix-detail-highlights">
                          {row.highlights.map((hl) => (
                            <li key={hl}>{hl}</li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          className="matrix-scope-cta"
                          tabIndex={isExpanded ? 0 : -1}
                          onClick={handleJumpToDiagnostic}
                        >
                          <span>Solicitar este escopo</span>
                          <span className="cta-arrow-glyph" aria-hidden="true">↗</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Editorial Visual Preview Card with smooth crossfade */}
          <aside
            className="matrix-preview-rail"
            aria-label={`Prévia do serviço ${previewRow.name}`}
          >
            <div className="matrix-preview-card">
              <div className="matrix-preview-media-shell">
                <div className="matrix-preview-media">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.img
                      key={previewRow.previewImage}
                      src={previewRow.previewImage}
                      alt={`Exemplo de entrega KemaLab para ${previewRow.name}`}
                      className="matrix-preview-img"
                      referrerPolicy="no-referrer"
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
                      transition={crossfadeTransition}
                    />
                  </AnimatePresence>
                  <div className="matrix-preview-scrim" aria-hidden="true" />
                  <span className="matrix-preview-index">
                    {previewRow.index} · {previewRow.category}
                  </span>
                </div>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={previewRow.index}
                  className="matrix-preview-body"
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={resolveUiTransition('fast', reducedMotion)}
                >
                  <div className="matrix-preview-tag">{previewRow.previewTag}</div>
                  <h3 className="matrix-preview-name">{previewRow.name}</h3>
                  <p className="matrix-preview-stack">{previewRow.stack}</p>
                  <div className="matrix-preview-foot">
                    <span>Prazo médio: {previewRow.timeline}</span>
                    <button
                      type="button"
                      className="matrix-preview-link"
                      onClick={handleJumpToDiagnostic}
                    >
                      <span>Diagnóstico</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </aside>
        </div>

        {/* Stack & Integrações — Velocity-Reactive Continuous Dual Marquee */}
        <div
          ref={stackRibbonRef}
          className="stack-velocity-block"
          onMouseEnter={() => {
            stackHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            stackHoveredRef.current = false;
          }}
        >
          <div className="stack-velocity-head">
            <div className="stack-velocity-meta">
              <span className="section-index-label is-gold">Stack &amp; Integrações</span>
              <span className="stack-velocity-sep" aria-hidden="true">·</span>
              <span className="stack-ledger-count">
                {String(TECH_STACK_ITEMS.length).padStart(2, '0')} tecnologias em produção
              </span>
            </div>

            <div className="stack-whisper-detail" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeTech.name}
                  className="stack-whisper-row"
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={resolveUiTransition('micro', reducedMotion)}
                >
                  <strong className="stack-whisper-name">{activeTech.name}</strong>
                  <span className="stack-whisper-sep" aria-hidden="true">·</span>
                  <span>{activeTech.layer}</span>
                  <span className="stack-whisper-sep" aria-hidden="true">·</span>
                  <span className="stack-whisper-result">{activeTech.detail}</span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div
            className="stack-marquee-viewport"
            role="region"
            aria-label="Tecnologias e integrações utilizadas pela KemaLab"
          >
            <div ref={stackRow1Ref} className="stack-marquee-track">
              {stackRow1Items.map((tech, idx) => (
                <button
                  key={`stack-r1-${tech.name}-${idx}`}
                  type="button"
                  className={`stack-marquee-item${
                    activeTech.name === tech.name ? ' is-selected' : ''
                  }`}
                  onMouseEnter={() => setActiveTech(tech)}
                  onFocus={() => setActiveTech(tech)}
                  onClick={() => setActiveTech(tech)}
                >
                  <span className="stack-marquee-idx">{tech.index}</span>
                  <span className="stack-marquee-name">{tech.name}</span>
                  <span className="stack-marquee-layer">{tech.layer}</span>
                </button>
              ))}
            </div>

            <div
              ref={stackRow2Ref}
              className="stack-marquee-track is-secondary"
              aria-hidden="true"
            >
              {stackRow2Items.map((tech, idx) => (
                <span
                  key={`stack-r2-${tech.name}-${idx}`}
                  className="stack-marquee-ghost"
                  onMouseEnter={() => setActiveTech(tech)}
                >
                  <span className="stack-ghost-sep" aria-hidden="true">·</span>
                  <span className="stack-ghost-name">{tech.name}</span>
                  <span className="stack-ghost-detail">{tech.detail}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
