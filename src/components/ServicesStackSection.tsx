import { useState } from 'react';
import {
  SERVICE_MATRIX,
  TECH_STACK_LIST,
  type ServiceCategory,
} from '../data/kemalabData';

const CATEGORIES: ServiceCategory[] = [
  'Todos',
  'Interfaces',
  'Produtos SaaS',
  'IA & Automação',
];

export function ServicesStackSection() {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('Todos');
  const [activeIndex, setActiveIndex] = useState<string>(SERVICE_MATRIX[0].index);
  const [expandedIndex, setExpandedIndex] = useState<string | null>(SERVICE_MATRIX[0].index);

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
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="servicos"
      className="editorial-section surface-obsidian"
      data-surface="obsidian"
      aria-label="Matriz de serviços, stack e integrações"
    >
      <div className="editorial-container">
        <div className="matrix-header-row">
          <div>
            <span className="section-index-label is-gold">05 · Matriz de Serviços &amp; Stack</span>
            <h2 className="editorial-heading-light">
              Da interface editorial à{' '}
              <span className="hero-serif-accent">infraestrutura</span> em produção.
            </h2>
          </div>

          <div className="underline-tabs" role="tablist" aria-label="Filtrar serviços por especialidade">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`underline-tab${selectedCategory === category ? ' is-active' : ''}`}
                onClick={() => handleCategoryChange(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* MotionSites Editorial Index Hover-Reveal Stage (Split Directory + Sticky Visual Preview) */}
        <div className="matrix-editorial-stage">
          <div className="matrix-table" role="region" aria-live="polite">
            {visibleRows.map((row) => {
              const isActive = previewRow.index === row.index;
              const isExpanded = expandedIndex === row.index;

              return (
                <div
                  key={row.index}
                  className={`matrix-item-shell${isActive ? ' is-hovered' : ''}${
                    isExpanded ? ' is-expanded' : ''
                  }`}
                  onMouseEnter={() => setActiveIndex(row.index)}
                >
                  <button
                    type="button"
                    className="matrix-row-trigger"
                    aria-expanded={isExpanded}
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
                        {isExpanded ? '−' : '+'}
                      </span>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="matrix-detail-drawer">
                      <div className="matrix-detail-stack">{row.stack}</div>
                      <ul className="matrix-detail-highlights">
                        {row.highlights.map((hl) => (
                          <li key={hl}>{hl}</li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        className="matrix-scope-cta"
                        onClick={handleJumpToDiagnostic}
                      >
                        Solicitar este escopo <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sticky Editorial Visual Preview Card tracking hovered/selected service */}
          <aside
            className="matrix-preview-rail"
            aria-label={`Prévia do serviço ${previewRow.name}`}
          >
            <div className="matrix-preview-card">
              <div className="matrix-preview-media">
                <img
                  key={previewRow.previewImage}
                  src={previewRow.previewImage}
                  alt={`Exemplo de entrega KemaLab para ${previewRow.name}`}
                  className="matrix-preview-img"
                  referrerPolicy="no-referrer"
                />
                <div className="matrix-preview-scrim" aria-hidden="true" />
                <span className="matrix-preview-index">
                  {previewRow.index} · {previewRow.category}
                </span>
              </div>

              <div className="matrix-preview-body">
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
                    Diagnóstico →
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Kinetic Stack Strip */}
        <div className="stack-kinetic-strip">
          <span className="section-index-label">Stack &amp; Integrações</span>
          <div className="stack-ticker-mask">
            <div className="stack-ticker-track">
              {[...TECH_STACK_LIST, ...TECH_STACK_LIST].map((tech, idx) => (
                <span key={`${tech}-${idx}`} className="stack-ticker-token">
                  {tech}
                  <span className="stack-ticker-sep" aria-hidden="true">·</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
