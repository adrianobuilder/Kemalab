import { useEffect } from 'react';
import type { PortfolioCase } from '../data/kemalabData';
import { buildWhatsAppUrl } from '../utils/choreography';

interface LightboxModalProps {
  activeCase: PortfolioCase | null;
  onClose: () => void;
}

export function LightboxModal({ activeCase, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!activeCase) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCase, onClose]);

  if (!activeCase) return null;

  const whatsappHref = buildWhatsAppUrl(activeCase.whatsappPrompt);

  return (
    <div
      id="lightbox"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="lightbox-dialog">
        <div className="lightbox-media">
          <img
            src={activeCase.image}
            alt={activeCase.alt}
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="lightbox-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="lightbox-top">
              <div>
                <div className="lightbox-kicker">
                  {activeCase.category} · {activeCase.year}
                </div>
                <h2 id="lightbox-title" className="lightbox-title">
                  {activeCase.title}
                </h2>
              </div>
              <button
                type="button"
                className="lightbox-close"
                onClick={onClose}
                aria-label="Fechar detalhes do projeto"
              >
                ×
              </button>
            </div>

            <p className="lightbox-text">{activeCase.summary}</p>

            <div>
              <h3 className="lightbox-section-label">Arquitetura & Entrega</h3>
              <p className="lightbox-text">{activeCase.architecture}</p>
            </div>

            <div className="lightbox-deliverables">
              {activeCase.deliverables.map((item, idx) => (
                <span key={item}>
                  {idx > 0 ? '· ' : ''}
                  {item}
                </span>
              ))}
            </div>
          </div>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="lightbox-cta"
          >
            Quero um projeto assim ↗
          </a>
        </div>
      </div>
    </div>
  );
}
