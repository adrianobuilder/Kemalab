import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CLIENT_PARTNERS,
  IMPACT_METRICS,
  type ClientPartner,
} from '../data/kemalabData';
import {
  computeMarqueeVelocity,
  formatAnimatedMetric,
  parseMetricSpec,
} from '../utils/motionSitesSectionsEngine';
import { resolveUiTransition } from '../utils/motionTokens';
import { EditorialReveal } from './EditorialReveal';
import { TestimonialsDistillScanner } from './TestimonialsDistillScanner';

const METRIC_BAR_RATIOS = [0.92, 0.84, 0.96, 0.89];

interface ProofMetricsSectionProps {
  reducedMotion?: boolean;
}

export function ProofMetricsSection({ reducedMotion = false }: ProofMetricsSectionProps) {
  const [activePartner, setActivePartner] = useState<ClientPartner>(CLIENT_PARTNERS[0]);
  const [hoveredMetricIdx, setHoveredMetricIdx] = useState<number | null>(null);
  const [odometerProgress, setOdometerProgress] = useState(0);

  const ribbonSectionRef = useRef<HTMLDivElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);
  const metricsGridRef = useRef<HTMLDivElement>(null);
  const hoveredRibbonRef = useRef(false);

  const metricSpecs = useMemo(
    () =>
      IMPACT_METRICS.map((m, i) =>
        parseMetricSpec(m.value, METRIC_BAR_RATIOS[i] ?? 0.85),
      ),
    [],
  );

  // 1. Velocity-Reactive Dual Marquee Ribbon (pauses off-screen & respects reduced motion)
  useEffect(() => {
    const container = ribbonSectionRef.current;
    const row1 = row1Ref.current;
    const row2 = row2Ref.current;
    if (!container || !row1 || !row2) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let inView = true;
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

      if (inView && !prefersReduced) {
        const curScrollY = window.scrollY;
        const instantScrollVel = dt > 0 ? (curScrollY - lastScrollY) / dt : 0;
        lastScrollY = curScrollY;
        smoothScrollVel += (instantScrollVel - smoothScrollVel) * Math.min(1, dt * 8);

        const half1 = row1.scrollWidth / 2 || 800;
        const half2 = row2.scrollWidth / 2 || 800;

        const v1 = computeMarqueeVelocity(
          -42,
          smoothScrollVel,
          hoveredRibbonRef.current,
          false,
        );
        const v2 = computeMarqueeVelocity(
          34,
          smoothScrollVel,
          hoveredRibbonRef.current,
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
  }, []);

  // 2. Kinetic Odometer Reveal on Viewport Entry
  useEffect(() => {
    const grid = metricsGridRef.current;
    if (!grid) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setOdometerProgress(1);
      return;
    }

    let started = false;
    let rafId = 0;

    const startCounter = () => {
      if (started) return;
      started = true;
      const startTs = performance.now();
      const durationMs = 1150;

      const step = (now: number) => {
        const p = Math.min(1, (now - startTs) / durationMs);
        setOdometerProgress(p);
        if (p < 1) {
          rafId = window.requestAnimationFrame(step);
        }
      };
      rafId = window.requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          startCounter();
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(grid);

    return () => {
      io.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleMetricMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 100;
    const my = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
    el.style.setProperty('--my', `${my.toFixed(1)}%`);
  };

  const row1Partners = [...CLIENT_PARTNERS, ...CLIENT_PARTNERS];
  const row2Partners = [...CLIENT_PARTNERS.slice().reverse(), ...CLIENT_PARTNERS.slice().reverse()];

  return (
    <section
      id="resultados"
      className="editorial-section editorial-section-flush-bottom surface-alabaster"
      data-surface="alabaster"
      aria-label="Prova social, clientes, métricas de impacto e depoimentos"
    >
      <div className="editorial-container">
        {/* 01 · Marcas atendidas — MotionSites Velocity-Reactive Dual Ribbon */}
        <div
          ref={ribbonSectionRef}
          className="partners-velocity-block"
          onMouseEnter={() => {
            hoveredRibbonRef.current = true;
          }}
          onMouseLeave={() => {
            hoveredRibbonRef.current = false;
          }}
        >
          <div className="partners-velocity-head">
            <span className="section-index-label">01 · Marcas atendidas</span>
            <div className="partners-whisper-detail" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activePartner.name}
                  className="partners-whisper-row"
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={resolveUiTransition('micro', reducedMotion)}
                >
                  <strong className="partners-whisper-brand">{activePartner.name}</strong>
                  <span className="partners-whisper-sep" aria-hidden="true">·</span>
                  <span>{activePartner.scope}</span>
                  <span className="partners-whisper-sep" aria-hidden="true">·</span>
                  <span className="partners-whisper-result">{activePartner.result}</span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div
            className="velocity-marquee-viewport"
            aria-label="Clientes e parceiros da KemaLab"
          >
            <div ref={row1Ref} className="velocity-marquee-track">
              {row1Partners.map((partner, idx) => (
                <button
                  key={`r1-${partner.name}-${idx}`}
                  type="button"
                  className={`velocity-brand-item${
                    activePartner.name === partner.name ? ' is-selected' : ''
                  }`}
                  onMouseEnter={() => setActivePartner(partner)}
                  onFocus={() => setActivePartner(partner)}
                  onClick={() => setActivePartner(partner)}
                >
                  <span className="velocity-brand-name">{partner.name}</span>
                  <span className="velocity-brand-sector">{partner.sector}</span>
                </button>
              ))}
            </div>

            <div
              ref={row2Ref}
              className="velocity-marquee-track is-secondary"
              aria-hidden="true"
            >
              {row2Partners.map((partner, idx) => (
                <span
                  key={`r2-${partner.name}-${idx}`}
                  className="velocity-brand-ghost"
                  onMouseEnter={() => setActivePartner(partner)}
                >
                  <span className="velocity-ghost-dot" />
                  <span>{partner.name}</span>
                  <span className="velocity-ghost-outcome">{partner.result}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 02 · Impacto mensurável — MotionSites Kinetic Odometer & Specular Hairline Grid */}
        <div className="metrics-block">
          <EditorialReveal reducedMotion={reducedMotion} className="section-split-header metrics-split-top">
            <div>
              <span className="section-index-label">02 · Impacto mensurável</span>
              <h2 className="editorial-heading-dark">
                Design autoral medido em{' '}
                <span className="editorial-serif-dark">receita</span> e velocidade.
              </h2>
            </div>
            <p className="metrics-editorial-note">
              Indicadores consolidados dos últimos 18 meses em produção com
              clientes de saúde, arquitetura, finanças e serviços B2B.
            </p>
          </EditorialReveal>

          <div
            ref={metricsGridRef}
            className="metrics-grid metrics-spotlight-grid"
            data-testid="impact-odometer-grid"
          >
            {IMPACT_METRICS.map((metric, idx) => {
              const spec = metricSpecs[idx];
              const displayValue = formatAnimatedMetric(spec, odometerProgress);
              const isDimmed = hoveredMetricIdx !== null && hoveredMetricIdx !== idx;

              return (
                <div
                  key={metric.label}
                  className={`metric-cell metric-spotlight-cell${
                    isDimmed ? ' is-dimmed' : ''
                  }`}
                  onMouseMove={handleMetricMouseMove}
                  onMouseEnter={() => setHoveredMetricIdx(idx)}
                  onMouseLeave={() => setHoveredMetricIdx(null)}
                >
                  <div className="metric-cell-top">
                    <span className="metric-index-num">0{idx + 1}</span>
                    <span className="metric-hairline-track" aria-hidden="true">
                      <span
                        className="metric-hairline-fill"
                        style={{
                          transform: `scaleX(${(spec.barRatio * odometerProgress).toFixed(3)})`,
                        }}
                      />
                    </span>
                  </div>
                  <div className="metric-figure">{displayValue}</div>
                  <div className="metric-label">{metric.label}</div>
                  <p className="metric-context">{metric.context}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 03 · Depoimentos — Distill Scanner Belt + 8-Testimonial Editorial Archive */}
      <TestimonialsDistillScanner reducedMotion={reducedMotion} />
    </section>
  );
}
