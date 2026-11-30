import { useState } from 'react';
import { FAQ_ITEMS } from '../data/kemalabData';

interface FaqSectionProps {
  onNavigate: (target: string) => void;
}

export function FaqSection({ onNavigate }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section
      id="faq"
      className="editorial-section surface-obsidian"
      data-surface="obsidian"
      aria-label="Perguntas frequentes e qualificação de escopo"
    >
      <div className="editorial-container">
        <div className="faq-grid">
          <div className="faq-left">
            <span className="section-index-label is-gold">08 · FAQ &amp; Escopo</span>
            <h2 className="editorial-heading-light">
              Transparência antes do{' '}
              <span className="hero-serif-accent">primeiro</span> passo.
            </h2>
            <p className="faq-intro">
              Prazos, investimento, propriedade do código e como conduzimos cada entrega sem
              surpresas.
            </p>
            <button
              type="button"
              className="hero-editorial-trigger"
              onClick={() => onNavigate('#diagnostico')}
            >
              <span>Falar sobre o meu projeto</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>

          <div className="faq-list">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              return (
                <div key={item.id} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span className="faq-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="faq-question">{item.question}</span>
                    <span className="faq-icon" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  <div
                    id={panelId}
                    className="faq-answer-wrap"
                    hidden={!isOpen}
                  >
                    <p className="faq-answer">{item.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
