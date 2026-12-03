import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_ASSETS, STRATA_STEPS } from '../data/kemalabData';
import { computeStrataDeckTransforms } from '../utils/motionSitesSectionsEngine';
import {
  resolveIndicatorTransition,
  resolveUiTransition,
} from '../utils/motionTokens';
import { EditorialReveal } from './EditorialReveal';

interface StrataChapterProps {
  activeStep: 0 | 1 | 2;
  reducedMotion: boolean;
  onSelectStep: (step: 0 | 1 | 2) => void;
}

const LAYER_META = [
  {
    tag: '01 · SITES & LPS',
    title: 'Sites & Landing Pages',
    sub: 'Institucional · Conversão · SEO Local',
  },
  {
    tag: '02 · AUTOMAÇÃO',
    title: 'Atendimento WhatsApp 24h',
    sub: 'WhatsApp Cloud API · n8n · IA',
  },
  {
    tag: '03 · CRM & FUNIL',
    title: 'Pipeline Comercial',
    sub: 'HubSpot · Pipedrive · Kommo · RD',
  },
] as const;

export function StrataChapter({
  activeStep,
  reducedMotion,
  onSelectStep,
}: StrataChapterProps) {
  const stepData = STRATA_STEPS[activeStep] ?? STRATA_STEPS[0];
  const [pointerTilt, setPointerTilt] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  const deck = useMemo(
    () =>
      computeStrataDeckTransforms(
        activeStep,
        pointerTilt.x,
        pointerTilt.y,
        reducedMotion,
      ),
    [activeStep, pointerTilt.x, pointerTilt.y, reducedMotion],
  );

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointerTilt({ x: nx, y: ny });
  };

  const handleStageMouseLeave = () => {
    setPointerTilt({ x: 0, y: 0 });
  };

  const textTransition = resolveUiTransition('fast', reducedMotion);
  const indicatorTransition = resolveIndicatorTransition(reducedMotion);

  return (
    <section
      id="engenharia"
      className="editorial-section surface-obsidian strata-section"
      data-surface="obsidian"
      aria-label="Ecossistema em três camadas da Agência KemaLab"
      data-active-step={activeStep}
    >
      <div className="editorial-container">
        <EditorialReveal reducedMotion={reducedMotion} className="strata-section-header">
          <div>
            <div className="strata-section-kicker">04 · Ecossistema Integrado</div>
            <p className="strata-section-hint">
              Clique nas camadas para ver como site, automação e CRM trabalham juntos.
            </p>
          </div>
          <span className="strata-active-readout">
            CAMADA {stepData.number} / 03
          </span>
        </EditorialReveal>

        <div className="strata-grid">
          {/* 3D Exploded Isometric Glass Strata Stage */}
          <div
            ref={stageRef}
            className="strata-visual-frame strata-deck-stage"
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            data-testid="strata-3d-deck"
          >
            <img
              src={BRAND_ASSETS.strataLayers}
              alt="Três camadas isométricas de vidro fumê com linhas douradas representando sites, automação e CRM"
              className="strata-visual-img strata-bg-atmosphere"
              referrerPolicy="no-referrer"
              style={{
                transform: `scale(${(stepData.scale + 0.04).toFixed(2)}) translate3d(${(
                  pointerTilt.x * -10
                ).toFixed(1)}px, ${(stepData.focalOffsetY + pointerTilt.y * -8).toFixed(1)}px, 0)`,
              }}
            />
            <div className="strata-visual-overlay" aria-hidden="true" />
            <div className="strata-grid-floor" aria-hidden="true" />

            <div
              className="strata-iso-rig"
              style={{
                transform: `rotateX(${deck.stageRotateX}deg) rotateY(${deck.stageRotateY}deg) rotateZ(${deck.stageRotateZ}deg)`,
              }}
            >
              {deck.layers.map((layer) => {
                const meta = LAYER_META[layer.index];
                return (
                  <button
                    key={meta.tag}
                    type="button"
                    className={`strata-glass-plane${layer.isActive ? ' is-active' : ' is-recessed'}`}
                    style={{
                      transform: `translate3d(0, ${layer.translateY}px, ${layer.translateZ}px)`,
                      opacity: layer.opacity,
                    }}
                    onClick={() => onSelectStep(layer.index)}
                    aria-pressed={layer.isActive}
                    aria-label={`Inspecionar ${meta.tag}: ${meta.title}`}
                  >
                    <span className="strata-plane-grid" aria-hidden="true" />
                    <span className="strata-plane-header">
                      <span className="strata-plane-tag">{meta.tag}</span>
                      <span className="strata-plane-node" aria-hidden="true" />
                    </span>
                    <span className="strata-plane-title">{meta.title}</span>
                    <span className="strata-plane-sub">{meta.sub}</span>
                  </button>
                );
              })}
            </div>

            <div className="strata-stage-caption">
              <span>SISTEMA EM 3 CAMADAS</span>
              <span>VISÃO INTEGRADA · INTERATIVO</span>
            </div>
          </div>

          <div className="strata-content">
            <div className="strata-steps-row" role="tablist" aria-label="Camadas da solução">
              {STRATA_STEPS.map((step, idx) => {
                const stepIdx = idx as 0 | 1 | 2;
                const isSelected = activeStep === stepIdx;
                return (
                  <button
                    key={step.number}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Selecionar camada ${step.number}: ${step.title}`}
                    className={`strata-step-btn${isSelected ? ' is-active' : ''}`}
                    onClick={() => onSelectStep(stepIdx)}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="strata-active-step-disc"
                        className="strata-step-disc"
                        transition={indicatorTransition}
                        aria-hidden="true"
                      />
                    )}
                    <span className="strata-step-num">{step.number}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={stepData.number}
                className="strata-copy-panel"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={textTransition}
              >
                <div>
                  <div className="strata-kicker">{stepData.kicker}</div>
                  <h2 className="strata-title">{stepData.title}</h2>
                </div>

                <p className="strata-body">{stepData.description}</p>

                <div className="strata-metrics">
                  <div className="strata-metric-item">
                    <span className="strata-metric-label">Diferencial</span>
                    <span className="strata-metric-val">{stepData.metrics[0]}</span>
                  </div>
                  <div className="strata-metric-item">
                    <span className="strata-metric-label">Fundação</span>
                    <span className="strata-metric-val">{stepData.metrics[1]}</span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
