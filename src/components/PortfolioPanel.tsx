import type { RefObject } from 'react';
import {
  PORTFOLIO_CASES,
  PORTFOLIO_PAIRS,
  type PortfolioCase,
} from '../data/kemalabData';

interface PortfolioPanelProps {
  panelRef: RefObject<HTMLElement | null>;
  panelHeaderRef: RefObject<HTMLDivElement | null>;
  portfolioGridRef: RefObject<HTMLDivElement | null>;
  tileLeftRef: RefObject<HTMLButtonElement | null>;
  tileRightRef: RefObject<HTMLButtonElement | null>;
  tileDarkRef: RefObject<HTMLDivElement | null>;
  activePairIndex: number;
  onSelectPair: (index: number) => void;
  onOpenCase: (caseItem: PortfolioCase) => void;
  onNavigate: (target: string) => void;
}

export function PortfolioPanel({
  panelRef,
  panelHeaderRef,
  portfolioGridRef,
  tileLeftRef,
  tileRightRef,
  tileDarkRef,
  activePairIndex,
  onSelectPair,
  onOpenCase,
  onNavigate,
}: PortfolioPanelProps) {
  const pair = PORTFOLIO_PAIRS[activePairIndex] ?? PORTFOLIO_PAIRS[0];
  const leftCase = PORTFOLIO_CASES[pair.leftId];
  const rightCase = PORTFOLIO_CASES[pair.rightId];

  return (
    <section
      id="panel"
      ref={panelRef}
      aria-label="Portfólio e cases selecionados da Agência KemaLab"
    >
      <div className="panel-header" ref={panelHeaderRef}>
        <div className="panel-title-group">
          <h2 className="panel-heading">
            <span className="panel-heading-thin">NOSSO </span>
            <span className="panel-heading-bold">PORTFÓLIO</span>
          </h2>
          <p className="panel-subtitle">
            Projetos desenhados com rigor editorial e engenharia focada em conversão, retenção e
            velocidade comercial.
          </p>
        </div>

        <div className="pair-switcher" role="tablist" aria-label="Alternar cases do portfólio">
          {PORTFOLIO_PAIRS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activePairIndex === idx}
              className={`pair-btn${activePairIndex === idx ? ' is-active' : ''}`}
              onClick={() => onSelectPair(idx)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="portfolio-grid" ref={portfolioGridRef}>
        <button
          id="tile-left"
          ref={tileLeftRef}
          type="button"
          className="p-tile"
          onClick={() => onOpenCase(leftCase)}
          aria-label={`Abrir detalhes do case ${leftCase.title}`}
        >
          <img
            src={leftCase.image}
            alt={leftCase.alt}
            className="p-tile-img"
            referrerPolicy="no-referrer"
          />
          <div className="p-tile-scrim">
            <span className="p-tile-meta">{leftCase.category}</span>
            <div className="p-tile-row">
              <h3 className="p-tile-title">{leftCase.title}</h3>
              <span className="p-tile-metric">{leftCase.metric}</span>
            </div>
          </div>
        </button>

        <div id="tile-dark" ref={tileDarkRef}>
          <div>
            <h3 className="manifesto-heading">Por que marcas escolhem a KemaLab?</h3>
            <p className="manifesto-copy" style={{ marginTop: '10px' }}>
              Unimos direção de arte autoral, código limpo em React e automação inteligente no
              WhatsApp em uma única equipe sênior — sem templates prontos e sem retrabalho.
            </p>
          </div>
          <button
            type="button"
            className="manifesto-cta"
            onClick={() => onNavigate('#diagnostico')}
          >
            AGENDAR DIAGNÓSTICO →
          </button>
        </div>

        <button
          id="tile-right"
          ref={tileRightRef}
          type="button"
          className="p-tile"
          onClick={() => onOpenCase(rightCase)}
          aria-label={`Abrir detalhes do case ${rightCase.title}`}
        >
          <img
            src={rightCase.image}
            alt={rightCase.alt}
            className="p-tile-img"
            referrerPolicy="no-referrer"
          />
          <div className="p-tile-scrim">
            <span className="p-tile-meta">{rightCase.category}</span>
            <div className="p-tile-row">
              <h3 className="p-tile-title">{rightCase.title}</h3>
              <span className="p-tile-metric">{rightCase.metric}</span>
            </div>
          </div>
        </button>
      </div>
    </section>
  );
}
