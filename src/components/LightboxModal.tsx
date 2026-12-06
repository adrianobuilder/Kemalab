import { useEffect, useRef } from 'react';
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
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!activeCase) return;
    const previousFocus = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'Tab') {
        const items = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]') ?? []);
        const first = items[0];
        const last = items.at(-1);
        if (first && last && event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (first && last && !event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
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
            ref={dialogRef}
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
                      {activeCase.category} · {activeCase.demoUrl ? 'Demonstração' : activeCase.previewOnly ? 'Prévia visual' : activeCase.year}
                    </div>
                    <h2 id="lightbox-title" className="lightbox-title">
                      {activeCase.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    ref={closeRef}
                    className="lightbox-close"
                    onClick={onClose}
                    aria-label="Fechar detalhes do projeto"
                  >
                    ×
                  </button>
                </div>

                <p className="lightbox-text">{activeCase.summary}</p>

                <div>
                  <h3 className="lightbox-section-label">{activeCase.demoUrl ? 'Sobre a demonstração' : 'Arquitetura & Entrega'}</h3>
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

              {activeCase.demoUrl ? (
                <a href={activeCase.demoUrl} className="lightbox-cta">
                  Ver site de demonstração
                </a>
              ) : activeCase.previewOnly ? (
                <p className="lightbox-text">Este projeto ainda não tem uma demonstração navegável.</p>
              ) : (
              <a
                href={buildWhatsAppUrl(activeCase.whatsappPrompt)}
                target="_blank"
                rel="noopener noreferrer"
                className="lightbox-cta"
              >
                <span>Quero um projeto assim</span>
                <span className="cta-arrow-glyph" aria-hidden="true">↗</span>
              </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
