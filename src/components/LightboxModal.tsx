import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { PortfolioCase } from '../data/kemalabData';
import { buildWhatsAppUrl } from '../utils/choreography';
import { resolveSurfaceEntry, resolveUiTransition } from '../utils/motionTokens';

interface LightboxModalProps {
  activeCase: PortfolioCase | null;
  reducedMotion?: boolean;
  onClose: () => void;
}

export function LightboxModal({
  activeCase,
  reducedMotion = false,
  onClose,
}: LightboxModalProps) {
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

  const surfaceMotion = resolveSurfaceEntry(reducedMotion, 10);
  const transition = resolveUiTransition('ui', reducedMotion);

  return (
    <AnimatePresence>
      {activeCase && (
        <motion.div
          id="lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={resolveUiTransition('fast', reducedMotion)}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            className="lightbox-dialog"
            initial={surfaceMotion.initial}
            animate={surfaceMotion.animate}
            exit={surfaceMotion.exit}
            transition={transition}
          >
            <div className="lightbox-media">
              <img
                src={activeCase.image}
                alt={activeCase.alt}
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="lightbox-body">
              <div className="lightbox-body-content">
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
                  <h3 className="lightbox-section-label">Arquitetura &amp; Entrega</h3>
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
                href={buildWhatsAppUrl(activeCase.whatsappPrompt)}
                target="_blank"
                rel="noopener noreferrer"
                className="lightbox-cta"
              >
                <span>Quero um projeto assim</span>
                <span className="cta-arrow-glyph" aria-hidden="true">↗</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
