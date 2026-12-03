import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PROCESS_PHASES,
  STUDIO_LEADERSHIP,
  STUDIO_PRINCIPLES,
} from '../data/kemalabData';
import {
  clamp,
  stepCriticallyDampedSpring,
  stepTrailingInertia,
  type SpringState,
} from '../utils/choreography';
import {
  computeLumenProcessState,
  easeOutCubicLumen,
  lerpRect,
  type RectBox,
} from '../utils/lumenProcessEngine';
import {
  computeAtelierDeckTransforms,
  computeCronogramaRuler,
} from '../utils/motionSitesSectionsEngine';
import {
  resolveIndicatorTransition,
  resolveUiTransition,
} from '../utils/motionTokens';
import { EditorialReveal } from './EditorialReveal';

interface ProcessStudioSectionProps {
  reducedMotion: boolean;
  onNavigate: (target: string) => void;
  onSurfaceChange?: () => void;
}

const TILE_LEFT_IMG = '/src/assets/images/case_kfit_mockup_1795982209877.jpg';
const TILE_RIGHT_IMG = '/src/assets/images/case_veloflow_mockup_1795982211111.jpg';
const BACKDROP_IMG = '/src/assets/images/strata_isometric_layers_1795982205307.jpg';

interface MeasuredSlots {
  title1: RectBox;
  title2: RectBox;
  copy1: RectBox;
  copy2: RectBox;
  disc1: RectBox;
  disc2: RectBox;
  tileL1: RectBox;
  tileL2: RectBox;
  tileR1: RectBox;
  tileR2: RectBox;
  card2: RectBox;
  panelW: number;
}

function measureRelative(el: HTMLElement | null, panelRect: DOMRect): RectBox {
  if (!el) return { left: 0, top: 0, width: 144, height: 144 };
  const r = el.getBoundingClientRect();
  return {
    left: r.left - panelRect.left,
    top: r.top - panelRect.top,
    width: r.width,
    height: r.height,
  };
}

export function ProcessStudioSection({
  reducedMotion,
  onNavigate,
  onSurfaceChange,
}: ProcessStudioSectionProps) {
  const [selectedPhaseIdx, setSelectedPhaseIdx] = useState(0);
  const activePhase = PROCESS_PHASES[selectedPhaseIdx] ?? PROCESS_PHASES[0];

  const trackRef = useRef<HTMLDivElement>(null);
  const backdropContentRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Moving panel elements
  const titleElRef = useRef<HTMLHeadingElement>(null);
  const copyCenterElRef = useRef<HTMLParagraphElement>(null);
  const copyLeftElRef = useRef<HTMLParagraphElement>(null);
  const discoverElRef = useRef<HTMLButtonElement>(null);
  const tileLElRef = useRef<HTMLDivElement>(null);
  const tileRElRef = useRef<HTMLDivElement>(null);
  const textCardElRef = useRef<HTMLDivElement>(null);

  // Invisible measuring slots (Step 1 peek & Step 2 docked grid)
  const slotTitle1Ref = useRef<HTMLDivElement>(null);
  const slotTitle2Ref = useRef<HTMLDivElement>(null);
  const slotCopy1Ref = useRef<HTMLDivElement>(null);
  const slotCopy2Ref = useRef<HTMLDivElement>(null);
  const slotDisc1Ref = useRef<HTMLDivElement>(null);
  const slotDisc2Ref = useRef<HTMLDivElement>(null);
  const slotTileL1Ref = useRef<HTMLDivElement>(null);
  const slotTileL2Ref = useRef<HTMLDivElement>(null);
  const slotTileR1Ref = useRef<HTMLDivElement>(null);
  const slotTileR2Ref = useRef<HTMLDivElement>(null);
  const slotCard2Ref = useRef<HTMLDivElement>(null);

  const springRef = useRef<SpringState>({ value: 0, velocity: 0 });
  const trailRef = useRef({ leftRot: -12, rightRot: 12, cardK: 0 });
  const onSurfaceChangeRef = useRef(onSurfaceChange);
  onSurfaceChangeRef.current = onSurfaceChange;

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let slots: MeasuredSlots | null = null;
    let lastAppliedP = -1;
    let lastLeftRot = -999;
    let lastRightRot = -999;
    let lastCardK = -999;
    let lastPanelCoversHeader = false;
    let forceApply = true;

    const measureSlots = () => {
      const panelEl = panelRef.current;
      if (!panelEl) return;
      const panelRect = panelEl.getBoundingClientRect();
      slots = {
        title1: measureRelative(slotTitle1Ref.current, panelRect),
        title2: measureRelative(slotTitle2Ref.current, panelRect),
        copy1: measureRelative(slotCopy1Ref.current, panelRect),
        copy2: measureRelative(slotCopy2Ref.current, panelRect),
        disc1: measureRelative(slotDisc1Ref.current, panelRect),
        disc2: measureRelative(slotDisc2Ref.current, panelRect),
        tileL1: measureRelative(slotTileL1Ref.current, panelRect),
        tileL2: measureRelative(slotTileL2Ref.current, panelRect),
        tileR1: measureRelative(slotTileR1Ref.current, panelRect),
        tileR2: measureRelative(slotTileR2Ref.current, panelRect),
        card2: measureRelative(slotCard2Ref.current, panelRect),
        panelW: panelRect.width || window.innerWidth,
      };
      forceApply = true;
    };

    measureSlots();
    const onResize = () => measureSlots();
    window.addEventListener('resize', onResize, { passive: true });

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const trackEl = trackRef.current;
      if (!trackEl || !slots) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const rect = trackEl.getBoundingClientRect();
      const maxTravel = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const rawScrollInTrack = clamp(-rect.top, 0, maxTravel);

      const omega = reducedMotion ? 40 : 7.0;
      springRef.current = stepCriticallyDampedSpring(springRef.current, rawScrollInTrack, dt, omega);
      const P = clamp(springRef.current.value / maxTravel, 0, 1);

      const isMobile = window.innerWidth <= 900;
      const state = computeLumenProcessState(P, isMobile);

      // Trailing inertia for tile straightening (-12°/+12° -> 0°) and dark card slide-in
      const trailFactor = reducedMotion ? 1 : 0.14;
      trailRef.current.leftRot = stepTrailingInertia(
        trailRef.current.leftRot,
        state.tileLeftRotTarget,
        dt,
        trailFactor
      );
      trailRef.current.rightRot = stepTrailingInertia(
        trailRef.current.rightRot,
        state.tileRightRotTarget,
        dt,
        trailFactor
      );
      trailRef.current.cardK = stepTrailingInertia(
        trailRef.current.cardK,
        state.textCardTargetK,
        dt,
        trailFactor
      );

      const changed =
        forceApply ||
        Math.abs(P - lastAppliedP) > 0.0004 ||
        Math.abs(trailRef.current.leftRot - lastLeftRot) > 0.008 ||
        Math.abs(trailRef.current.rightRot - lastRightRot) > 0.008 ||
        Math.abs(trailRef.current.cardK - lastCardK) > 0.0008;

      if (changed) {
        forceApply = false;
        lastAppliedP = P;
        lastLeftRot = trailRef.current.leftRot;
        lastRightRot = trailRef.current.rightRot;
        lastCardK = trailRef.current.cardK;

        if (state.panelCoversHeader !== lastPanelCoversHeader) {
          lastPanelCoversHeader = state.panelCoversHeader;
          trackEl.dataset.surface = state.panelCoversHeader ? 'alabaster' : 'obsidian';
          onSurfaceChangeRef.current?.();
        }

        // 1. Dark Forming Backdrop
        if (backdropContentRef.current) {
          const y = reducedMotion ? 0 : state.backdropShiftPx;
          backdropContentRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
          backdropContentRef.current.style.opacity = state.backdropOpacity.toFixed(3);
        }

        // 2. Rising Cream Rounded Panel
        if (panelRef.current) {
          panelRef.current.style.transform = `translate3d(0, ${state.panelTopVh.toFixed(3)}vh, 0)`;
          panelRef.current.style.borderRadius = `${state.panelRadiusPx.toFixed(1)}px ${state.panelRadiusPx.toFixed(1)}px 0 0`;
        }

        const g = state.gridProgress;

        // 3. Title: centered Step 1 -> top-left Step 2 with scale
        if (titleElRef.current) {
          const tRect = lerpRect(slots.title1, slots.title2, g);
          titleElRef.current.style.transform = `translate3d(${tRect.left.toFixed(2)}px, ${tRect.top.toFixed(2)}px, 0) scale(${state.titleScale.toFixed(4)})`;
        }

        // 4. Copy: centered fades out, left-aligned fades in over g 0.38 -> 0.46
        const cRect = lerpRect(slots.copy1, slots.copy2, g);
        if (copyCenterElRef.current) {
          copyCenterElRef.current.style.transform = `translate3d(${cRect.left.toFixed(2)}px, ${cRect.top.toFixed(2)}px, 0)`;
          copyCenterElRef.current.style.opacity = state.copyCenteredOpacity.toFixed(3);
        }
        if (copyLeftElRef.current) {
          copyLeftElRef.current.style.transform = `translate3d(${cRect.left.toFixed(2)}px, ${cRect.top.toFixed(2)}px, 0)`;
          copyLeftElRef.current.style.opacity = state.copyLeftOpacity.toFixed(3);
        }

        // 5. Discover link translates between slots
        if (discoverElRef.current) {
          const dRect = lerpRect(slots.disc1, slots.disc2, g);
          discoverElRef.current.style.transform = `translate3d(${dRect.left.toFixed(2)}px, ${dRect.top.toFixed(2)}px, 0)`;
        }

        // 6. Tile L & Tile R: real left/top/width/height morph + trailing rotation
        if (tileLElRef.current) {
          const rL = lerpRect(slots.tileL1, slots.tileL2, g);
          tileLElRef.current.style.left = `${rL.left.toFixed(2)}px`;
          tileLElRef.current.style.top = `${rL.top.toFixed(2)}px`;
          tileLElRef.current.style.width = `${rL.width.toFixed(2)}px`;
          tileLElRef.current.style.height = `${rL.height.toFixed(2)}px`;
          tileLElRef.current.style.transform = `rotate(${trailRef.current.leftRot.toFixed(3)}deg)`;
        }

        if (tileRElRef.current) {
          const rR = lerpRect(slots.tileR1, slots.tileR2, g);
          tileRElRef.current.style.left = `${rR.left.toFixed(2)}px`;
          tileRElRef.current.style.top = `${rR.top.toFixed(2)}px`;
          tileRElRef.current.style.width = `${rR.width.toFixed(2)}px`;
          tileRElRef.current.style.height = `${rR.height.toFixed(2)}px`;
          tileRElRef.current.style.transform = `rotate(${trailRef.current.rightRot.toFixed(3)}deg)`;
        }

        // 7. Dark Editorial Card slides in smoothly from off-screen right
        if (textCardElRef.current) {
          const slideDist = Math.max(260, slots.panelW - slots.card2.left + 40);
          const tx = (1 - easeOutCubicLumen(trailRef.current.cardK)) * slideDist;
          textCardElRef.current.style.left = `${slots.card2.left.toFixed(2)}px`;
          textCardElRef.current.style.top = `${slots.card2.top.toFixed(2)}px`;
          textCardElRef.current.style.width = `${slots.card2.width.toFixed(2)}px`;
          textCardElRef.current.style.height = `${slots.card2.height.toFixed(2)}px`;
          textCardElRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
          textCardElRef.current.style.opacity = trailRef.current.cardK > 0.01 ? '1' : '0';
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <section id="processo" className="lumen-process-wrapper" aria-label="Processo de trabalho e Sobre o Estúdio KemaLab">
      {/* PART A: Lumen & Wick Scroll-Linked Forming Process Stage (2-Step Rising Cream Panel + Tilting Editorial Grid) */}
      <div id="processo-track" ref={trackRef} data-surface="obsidian">
        <div className="lumen-stage">
          {/* Dark Forming Backdrop */}
          <div className="lumen-backdrop" aria-hidden="true">
            <img src={BACKDROP_IMG} alt="" className="lumen-backdrop-img" />
            <div className="lumen-amber-glow" />
            <div className="lumen-backdrop-vignette" />
          </div>

          <div className="lumen-backdrop-ui" ref={backdropContentRef}>
            <div className="lumen-backdrop-meta">
              <span className="lumen-kicker">06 · Do Briefing ao Go-Live</span>
              <span className="lumen-meta-sep" aria-hidden="true">/</span>
              <span className="lumen-meta-loc">4 fases · São Paulo</span>
            </div>
            <h2 className="lumen-backdrop-title">PROCESSO</h2>
            <p className="lumen-backdrop-lead">
              Cada site, landing page, automação e CRM nasce sob um método fechado,
              transparente e previsível.
            </p>
            <span className="lumen-scroll-cue">Role para revelar o método ↓</span>
          </div>

          {/* Rising Warm Cream Rounded Panel (#f3e7d5) */}
          <div className="lumen-panel" ref={panelRef}>
            {/* Invisible Measuring Slots (Step 1 Peek & Step 2 Editorial Grid) */}
            <div className="lumen-slot slot-title-1" ref={slotTitle1Ref} aria-hidden="true" />
            <div className="lumen-slot slot-title-2" ref={slotTitle2Ref} aria-hidden="true" />
            <div className="lumen-slot slot-copy-1" ref={slotCopy1Ref} aria-hidden="true" />
            <div className="lumen-slot slot-copy-2" ref={slotCopy2Ref} aria-hidden="true" />
            <div className="lumen-slot slot-disc-1" ref={slotDisc1Ref} aria-hidden="true" />
            <div className="lumen-slot slot-disc-2" ref={slotDisc2Ref} aria-hidden="true" />
            <div className="lumen-slot slot-tile-l1" ref={slotTileL1Ref} aria-hidden="true" />
            <div className="lumen-slot slot-tile-l2" ref={slotTileL2Ref} aria-hidden="true" />
            <div className="lumen-slot slot-tile-r1" ref={slotTileR1Ref} aria-hidden="true" />
            <div className="lumen-slot slot-tile-r2" ref={slotTileR2Ref} aria-hidden="true" />
            <div className="lumen-slot slot-card-2" ref={slotCard2Ref} aria-hidden="true" />

            {/* Live Interpolated Elements */}
            <h2 className="lumen-panel-title" ref={titleElRef}>
              <span className="lumen-title-thin">NOSSO </span>
              <span className="lumen-title-bold">PROCESSO</span>
            </h2>

            <p className="lumen-panel-copy is-centered" ref={copyCenterElRef}>
              Do diagnóstico à publicação. Acompanhamento direto e entregas
              claras em cada etapa.
            </p>
            <p className="lumen-panel-copy is-left" ref={copyLeftElRef} aria-hidden="true">
              Do diagnóstico à publicação. Acompanhamento direto e entregas
              claras em cada etapa.
            </p>

            <button
              type="button"
              className="lumen-panel-discover"
              ref={discoverElRef}
              onClick={() => onNavigate('#diagnostico')}
            >
              <span>AGENDAR DIAGNÓSTICO</span>
              <span aria-hidden="true">→</span>
            </button>

            {/* Left Tilted -> Growing Large Photo Tile (Fases 01 & 02) */}
            <div className="lumen-tile lumen-tile-left" ref={tileLElRef}>
              <img
                src={TILE_LEFT_IMG}
                alt="Prototipagem e direção de arte autoral da Agência KemaLab"
                className="lumen-tile-img"
              />
              <div className="lumen-tile-scrim">
                <span className="lumen-tile-badge" aria-hidden="true">↗</span>
                <div className="lumen-tile-caption">
                  <span className="lumen-tile-kicker">01 — 02 · Dias 01 a 05</span>
                  <h3 className="lumen-tile-heading">Diagnóstico, Copy &amp; Direção de Arte</h3>
                  <p className="lumen-tile-desc">
                    Arquitetura de conversão e protótipo navegável desktop + mobile aprovado sem ruído.
                  </p>
                </div>
              </div>
            </div>

            {/* Dark Editorial Text Card (#221d18) sliding from off-screen right */}
            <div className="lumen-dark-card" ref={textCardElRef}>
              <div className="lumen-dark-card-top">
                <span className="lumen-dark-card-kicker">
                  Etapa {activePhase.step} · {activePhase.timeframe}
                </span>
                <span className="lumen-plus-circle" aria-hidden="true">+</span>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activePhase.step}
                  className="lumen-dark-card-copy"
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                  transition={resolveUiTransition('fast', reducedMotion)}
                >
                  <h3 className="lumen-dark-card-heading">{activePhase.title}</h3>
                  <p className="lumen-dark-card-body">{activePhase.summary}</p>
                </motion.div>
              </AnimatePresence>

              <div className="lumen-dark-card-footer">
                <div className="lumen-phase-tabs" role="tablist" aria-label="Alternar etapas do processo">
                  {PROCESS_PHASES.map((phase, idx) => {
                    const isSelected = selectedPhaseIdx === idx;
                    return (
                      <button
                        key={phase.step}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        className={`lumen-phase-tab${isSelected ? ' is-active' : ''}`}
                        onClick={() => setSelectedPhaseIdx(idx)}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="lumen-phase-active-pill"
                            className="lumen-phase-tab-bg"
                            transition={resolveIndicatorTransition(reducedMotion)}
                            aria-hidden="true"
                          />
                        )}
                        <span className="lumen-phase-tab-label">{phase.step}</span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="lumen-dark-card-link"
                  onClick={() => onNavigate('#diagnostico')}
                >
                  <span>Iniciar agora</span>
                  <span className="cta-arrow-glyph" aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            {/* Right Tilted -> Growing Bottom-Right Photo Tile (Fases 03 & 04) */}
            <div className="lumen-tile lumen-tile-right" ref={tileRElRef}>
              <img
                src={TILE_RIGHT_IMG}
                alt="Desenvolvimento de sites, automação WhatsApp e CRM integrado"
                className="lumen-tile-img"
              />
              <div className="lumen-tile-scrim">
                <span className="lumen-tile-badge" aria-hidden="true">→</span>
                <div className="lumen-tile-caption">
                  <span className="lumen-tile-kicker">03 — 04 · Dias 06 ao Go-Live</span>
                  <h3 className="lumen-tile-heading">Site, Automação &amp; CRM</h3>
                  <p className="lumen-tile-desc">
                    Páginas velozes, fluxos no WhatsApp/n8n, CRM integrado e 30 dias de suporte.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PART B: Cronograma (Obsidian Expanding Monoliths) & 07 · O Estúdio (Swiss Gallery Atelier Deck) */}
      <StudioAndTimelinePartB reducedMotion={reducedMotion} onNavigate={onNavigate} />
    </section>
  );
}

function formatSaoPauloTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toTimeString().slice(0, 8);
  }
}

function StudioAndTimelinePartB({
  reducedMotion,
  onNavigate,
}: {
  reducedMotion: boolean;
  onNavigate: (target: string) => void;
}) {
  const [expandedPhaseIdx, setExpandedPhaseIdx] = useState<number>(0);
  const [activeLeaderIdx, setActiveLeaderIdx] = useState<number>(0);
  const [spTime, setSpTime] = useState<string>(() => formatSaoPauloTime(new Date()));

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSpTime(formatSaoPauloTime(new Date()));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const activePhase = PROCESS_PHASES[expandedPhaseIdx] ?? PROCESS_PHASES[0];
  const rulerSpan = computeCronogramaRuler(activePhase.dayStart, activePhase.dayEnd, 16);
  const deckTransforms = computeAtelierDeckTransforms(
    activeLeaderIdx,
    STUDIO_LEADERSHIP.length,
    reducedMotion,
  );
  const activeLeader = STUDIO_LEADERSHIP[activeLeaderIdx] ?? STUDIO_LEADERSHIP[0];

  const handleStepPhase = (delta: number) => {
    setExpandedPhaseIdx(
      (prev) => (prev + delta + PROCESS_PHASES.length) % PROCESS_PHASES.length,
    );
  };

  const handleStepLeader = (delta: number) => {
    setActiveLeaderIdx(
      (prev) => (prev + delta + STUDIO_LEADERSHIP.length) % STUDIO_LEADERSHIP.length,
    );
  };

  return (
    <>
      {/* CRONOGRAMA & ENTREGÁVEIS — Obsidian Expanding Monolith Accordion + Day-Scale Gantt Ruler */}
      <div
        id="cronograma"
        className="editorial-section surface-obsidian crono-section"
        data-surface="obsidian"
        data-testid="cronograma-monoliths"
      >
        <div className="editorial-container">
          <EditorialReveal reducedMotion={reducedMotion} className="crono-header">
            <div>
              <span className="section-index-label is-gold">Cronograma &amp; Entregáveis</span>
              <h2 className="editorial-heading-light">
                Do primeiro briefing ao{' '}
                <span className="hero-serif-accent">go-live</span> sem pontos cegos.
              </h2>
            </div>

            <div className="crono-nav-controls">
              <span className="crono-counter" aria-live="polite">
                {activePhase.step} / 0{PROCESS_PHASES.length} · {activePhase.timeframe}
              </span>
              <div className="crono-stepper">
                <button
                  type="button"
                  className="crono-step-btn"
                  aria-label="Fase anterior do cronograma"
                  onClick={() => handleStepPhase(-1)}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="crono-step-btn"
                  aria-label="Próxima fase do cronograma"
                  onClick={() => handleStepPhase(1)}
                >
                  →
                </button>
              </div>
            </div>
          </EditorialReveal>

          {/* 4 Expanding Architectural Obsidian Monoliths */}
          <div className="crono-monoliths-stage">
            {PROCESS_PHASES.map((phase, idx) => {
              const isExpanded = idx === expandedPhaseIdx;

              return (
                <article
                  key={phase.step}
                  className={`crono-monolith${isExpanded ? ' is-expanded' : ''}`}
                >
                  {isExpanded ? (
                    <div className="crono-expanded-body">
                      <img
                        src={phase.backdropImage}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="crono-backdrop-img"
                      />
                      <div className="crono-backdrop-scrim" aria-hidden="true" />

                      <motion.div
                        key={phase.step}
                        className="crono-expanded-inner"
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={resolveUiTransition('ui', reducedMotion)}
                      >
                        <div className="crono-expanded-top">
                          <span className="crono-expanded-num">{phase.step}</span>
                          <span className="crono-expanded-window">{phase.timeframe}</span>
                        </div>

                        <div className="crono-expanded-main">
                          <h3 className="crono-expanded-title">{phase.title}</h3>
                          <p className="crono-expanded-summary">{phase.summary}</p>

                          <div className="crono-deliverables-block">
                            <span className="crono-sub-label">Entregáveis da fase</span>
                            <ul className="crono-deliverables-list">
                              {phase.deliverables.map((item, dIdx) => (
                                <li key={item}>
                                  <span className="crono-deliverable-idx">0{dIdx + 1}</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="crono-expanded-footer">
                          <div>
                            <span className="crono-sub-label">Acompanhamento do cliente</span>
                            <p className="crono-visibility-line">{phase.visibility}</p>
                          </div>
                          <button
                            type="button"
                            className="crono-cta-link"
                            onClick={() => onNavigate('#diagnostico')}
                          >
                            <span>Iniciar etapa {phase.step}</span>
                            <span className="cta-arrow-glyph" aria-hidden="true">→</span>
                          </button>
                        </div>
                      </motion.div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="crono-collapsed-trigger"
                      aria-expanded="false"
                      aria-label={`Expandir etapa ${phase.step}: ${phase.title} (${phase.timeframe})`}
                      onClick={() => setExpandedPhaseIdx(idx)}
                    >
                      <span className="crono-collapsed-num">{phase.step}</span>
                      <span className="crono-collapsed-title">{phase.title}</span>
                      <span className="crono-collapsed-window">{phase.shortWindow}</span>
                    </button>
                  )}
                </article>
              );
            })}
          </div>

          {/* Day-Scale Architectural Gantt Ruler (GPU-composited transform bar) */}
          <div className="crono-ruler" aria-label="Linha temporal em dias do projeto">
            <div className="crono-ruler-track" aria-hidden="true">
              <div
                className="crono-ruler-active-span"
                style={{
                  transform: `translate3d(${rulerSpan.startPct}%, 0, 0) scaleX(${(rulerSpan.widthPct / 100).toFixed(4)})`,
                }}
              />
            </div>

            <div className="crono-ruler-stops">
              {PROCESS_PHASES.map((phase, idx) => {
                const isActive = idx === expandedPhaseIdx;
                return (
                  <button
                    key={phase.step}
                    type="button"
                    className={`crono-ruler-stop${isActive ? ' is-active' : ''}`}
                    onClick={() => setExpandedPhaseIdx(idx)}
                  >
                    <span className="crono-ruler-step">{phase.step}</span>
                    <span className="crono-ruler-label">{phase.timeframe}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 07 · O ESTÚDIO — Swiss Gallery Stone Atelier + Live SP Clock + Interactive 3D Photo Plate Stack */}
      <div
        id="estudio"
        className="editorial-section surface-alabaster atelier-section"
        data-surface="alabaster"
        data-testid="studio-atelier-section"
      >
        <div className="editorial-container">
          <EditorialReveal reducedMotion={reducedMotion} className="atelier-top-bar">
            <div className="atelier-heading-col">
              <span className="section-index-label">07 · O Estúdio</span>
              <h2 className="atelier-display-heading">
                Pequena por escolha.{' '}
                <span className="editorial-serif-dark">Sênior</span> por princípio.
              </h2>
            </div>

            <div className="atelier-clock-box">
              <div className="atelier-clock-row">
                <span className="atelier-clock-city">São Paulo, BR</span>
                <span aria-hidden="true">·</span>
                <span className="atelier-clock-time" data-testid="studio-sp-clock">
                  {spTime} BRT
                </span>
              </div>
              <p className="atelier-clock-sub">
                Operação direta para todo o Brasil e clientes internacionais
              </p>
            </div>
          </EditorialReveal>

          <div className="atelier-stage-grid">
            {/* Left: Interactive 3D Physical Studio Photo Plate Stack */}
            <div className="atelier-deck-column">
              <div
                className="atelier-deck-stage"
                data-testid="studio-atelier-deck"
              >
                {STUDIO_LEADERSHIP.map((leader, idx) => {
                  const t = deckTransforms[idx];
                  return (
                    <button
                      key={leader.name}
                      type="button"
                      className={`atelier-plate${t.isFront ? ' is-front' : ''}`}
                      aria-label={
                        t.isFront
                          ? `Próxima fotografia do estúdio (atual: ${leader.name})`
                          : `Trazer para frente: ${leader.name} — ${leader.disciplineTag}`
                      }
                      style={{
                        zIndex: t.zIndex,
                        opacity: t.opacity,
                        transform: `translate3d(${t.translateX}px, ${t.translateY}px, 0) rotate(${t.rotateDeg}deg) scale(${t.scale})`,
                      }}
                      onClick={() => {
                        if (t.isFront) {
                          handleStepLeader(1);
                        } else {
                          setActiveLeaderIdx(idx);
                        }
                      }}
                    >
                      <img
                        src={leader.plateImage}
                        alt={leader.plateAlt}
                        referrerPolicy="no-referrer"
                        className="atelier-plate-img"
                      />
                      <div className="atelier-plate-scrim" aria-hidden="true" />
                      <div className="atelier-plate-caption">
                        <span className="atelier-plate-num">
                          0{idx + 1} / 0{STUDIO_LEADERSHIP.length}
                        </span>
                        <span className="atelier-plate-text">{leader.plateCaption}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="atelier-deck-controls">
                <span className="atelier-deck-meta">
                  0{activeLeaderIdx + 1} / 0{STUDIO_LEADERSHIP.length} · {activeLeader.disciplineTag}
                </span>
                <div className="atelier-deck-btns">
                  <button
                    type="button"
                    className="atelier-deck-nav-btn"
                    aria-label="Foto anterior do estúdio"
                    onClick={() => handleStepLeader(-1)}
                  >
                    ← Anterior
                  </button>
                  <button
                    type="button"
                    className="atelier-deck-nav-btn"
                    aria-label="Próxima foto do estúdio"
                    onClick={() => handleStepLeader(1)}
                  >
                    Próxima →
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Crisp Manifesto Statement + Synced Leadership & Nuclei Dossier */}
            <div className="atelier-dossier-col">
              <p className="atelier-lead-statement">
                A Agência KemaLab nasceu em São Paulo para unir design editorial de alto padrão a
                vendas previsíveis: sites institucionais, landing pages, automação no WhatsApp e CRM
                integrado.
              </p>

              <div className="atelier-nuclei-header">
                <span className="section-index-label">Liderança &amp; Núcleos</span>
                <span className="atelier-coords">23°33&apos;S · 46°38&apos;W</span>
              </div>

              <div className="atelier-nuclei-list">
                {STUDIO_LEADERSHIP.map((leader, idx) => {
                  const isActive = idx === activeLeaderIdx;
                  return (
                    <button
                      key={leader.name}
                      type="button"
                      className={`atelier-nucleus-btn${isActive ? ' is-active' : ''}`}
                      aria-expanded={isActive}
                      onClick={() => setActiveLeaderIdx(idx)}
                      onMouseEnter={() => setActiveLeaderIdx(idx)}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="atelier-nucleus-active-bg"
                          className="atelier-nucleus-active-bg"
                          transition={resolveIndicatorTransition(reducedMotion)}
                          aria-hidden="true"
                        />
                      )}
                      <div className="atelier-nucleus-content">
                        <div className="atelier-nucleus-top">
                          <div className="atelier-nucleus-title-wrap">
                            <span className="atelier-nucleus-idx">0{idx + 1}</span>
                            <h3 className="atelier-nucleus-name">{leader.name}</h3>
                          </div>
                          <span className="atelier-nucleus-role">{leader.role}</span>
                        </div>
                        <p className="atelier-nucleus-focus">{leader.focus}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="atelier-action-bar">
                <span className="atelier-action-note">
                  Contato direto com quem projeta seu site, automação e CRM
                </span>
                <button
                  type="button"
                  className="atelier-primary-btn"
                  onClick={() => onNavigate('#diagnostico')}
                >
                  <span>Falar com a liderança</span>
                  <span className="cta-arrow-glyph" aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3-Column Swiss Architectural Principles Strip */}
          <div className="atelier-principles-strip">
            {STUDIO_PRINCIPLES.map((principle) => (
              <div key={principle.title} className="atelier-principle-col">
                <span className="atelier-principle-idx">{principle.index}</span>
                <h3 className="atelier-principle-title">{principle.title}</h3>
                <p className="atelier-principle-text">{principle.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
