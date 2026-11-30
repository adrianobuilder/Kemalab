import { useEffect, useMemo, useRef, useState } from 'react';
import { BRAND_ASSETS, STRATA_STEPS } from '../data/kemalabData';
import { getScrambledText } from '../utils/choreography';
import { computeStrataDeckTransforms } from '../utils/motionSitesSectionsEngine';

interface StrataChapterProps {
  activeStep: 0 | 1 | 2;
  reducedMotion: boolean;
  onSelectStep: (step: 0 | 1 | 2) => void;
}

const TOTAL_SCRAMBLE_FRAMES = 16;

const LAYER_META = [
  {
    tag: '01 · INTERFACE',
    title: 'Direção Editorial & Motion',
    sub: 'React 19 · SEO Técnico · Core Web Vitals',
  },
  {
    tag: '02 · PRODUTO SAAS',
    title: 'Engenharia Full-Stack',
    sub: 'TypeScript · Supabase · RLS · Stripe',
  },
  {
    tag: '03 · IA & WHATSAPP',
    title: 'Orquestração Autônoma 24h',
    sub: 'n8n · WhatsApp Cloud API · CRM',
  },
] as const;

export function StrataChapter({
  activeStep,
  reducedMotion,
  onSelectStep,
}: StrataChapterProps) {
  const stepData = STRATA_STEPS[activeStep] ?? STRATA_STEPS[0];
  const [decodedTitle, setDecodedTitle] = useState(stepData.title);
  const [pointerTilt, setPointerTilt] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) {
      setDecodedTitle(stepData.title);
      return;
    }

    let frame = 0;
    setDecodedTitle(getScrambledText(stepData.title, 0, TOTAL_SCRAMBLE_FRAMES));

    const timer = window.setInterval(() => {
      frame += 1;
      setDecodedTitle(getScrambledText(stepData.title, frame, TOTAL_SCRAMBLE_FRAMES));
      if (frame >= TOTAL_SCRAMBLE_FRAMES) {
        window.clearInterval(timer);
      }
    }, 28);

    return () => window.clearInterval(timer);
  }, [stepData.title, reducedMotion]);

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

  return (
    <section
      id="engenharia"
      className="editorial-section surface-obsidian strata-section"
      data-surface="obsidian"
      aria-label="Engenharia em três camadas da Agência KemaLab"
      data-active-step={activeStep}
    >
      <div className="editorial-container">
        <div className="strata-section-header">
          <div>
            <div className="strata-section-kicker">04 · Arquitetura Proprietária</div>
            <p className="strata-section-hint">
              Clique ou navegue pelas camadas isométricas para inspecionar a pilha técnica.
            </p>
          </div>
          <span className="strata-active-readout">
            CAMADA {stepData.number} / 03
          </span>
        </div>

        <div className="strata-grid">
          {/* MotionSites 3D Exploded Isometric Glass Strata Stage */}
          <div
            ref={stageRef}
            className="strata-visual-frame strata-deck-stage"
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            data-testid="strata-3d-deck"
          >
            <img
              src={BRAND_ASSETS.strataLayers}
              alt="Três camadas isométricas de vidro fumê com linhas de dados douradas representando interface, SaaS e automação"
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
              <span>ARQUITETURA EM 3 CAMADAS</span>
              <span>EXPLODED STACK · INTERATIVO</span>
            </div>
          </div>

          <div className="strata-content">
            <div className="strata-steps-row" role="tablist" aria-label="Camadas de engenharia">
              {STRATA_STEPS.map((step, idx) => {
                const stepIdx = idx as 0 | 1 | 2;
                return (
                  <button
                    key={step.number}
                    type="button"
                    role="tab"
                    aria-selected={activeStep === stepIdx}
                    aria-label={`Selecionar camada ${step.number}: ${step.title}`}
                    className={`strata-step-btn${activeStep === stepIdx ? ' is-active' : ''}`}
                    onClick={() => onSelectStep(stepIdx)}
                  >
                    {step.number}
                  </button>
                );
              })}
            </div>

            <div>
              <div className="strata-kicker">{stepData.kicker}</div>
              <h2 className="strata-title" style={{ marginTop: '10px' }}>
                {decodedTitle}
              </h2>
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
          </div>
        </div>
      </div>
    </section>
  );
}
