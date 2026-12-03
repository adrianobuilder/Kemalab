import { NAV_CHAPTERS } from '../data/kemalabData';
import { AGENCY_EMAIL, WHATSAPP_DISPLAY, buildWhatsAppUrl } from '../utils/choreography';

import type { LegalPageId } from '../utils/legalRoutes';

interface MenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (target: string) => void;
  onCopyEmail: () => void;
  onOpenLegal: (page: LegalPageId) => void;
}

export function MenuOverlay({
  isOpen,
  onClose,
  onNavigate,
  onCopyEmail,
  onOpenLegal,
}: MenuOverlayProps) {
  const whatsappHref = buildWhatsAppUrl(
    'Olá, Agência KemaLab! Quero agendar um diagnóstico comercial para meu próximo projeto digital.'
  );

  return (
    <div
      id="menu-overlay"
      className={isOpen ? 'is-open' : ''}
      aria-hidden={!isOpen}
      role="dialog"
      aria-modal={isOpen}
      aria-label="Menu de navegação"
    >
      <nav className="menu-nav-list" aria-label="Capítulos da Agência KemaLab">
        {NAV_CHAPTERS.map((chapter, idx) => (
          <button
            key={chapter.id}
            type="button"
            className="menu-chapter-btn"
            style={{ transitionDelay: isOpen ? `${0.04 + idx * 0.045}s` : '0s' }}
            tabIndex={isOpen ? 0 : -1}
            onClick={() => {
              onClose();
              onNavigate(chapter.target);
            }}
          >
            <span className="menu-chapter-index">{chapter.menuIndex} —</span>
            <span className="menu-chapter-title">{chapter.menuLabel}</span>
          </button>
        ))}
      </nav>

      <div className="menu-footer">
        <span>São Paulo, SP — Atendimento para todo o Brasil</span>
        <div className="menu-footer-links">
          <a
            href="/privacidade"
            className="menu-footer-link"
            tabIndex={isOpen ? 0 : -1}
            onClick={(event) => {
              event.preventDefault();
              onClose();
              onOpenLegal('privacidade');
            }}
          >
            Privacidade
          </a>
          <a
            href="/termos"
            className="menu-footer-link"
            tabIndex={isOpen ? 0 : -1}
            onClick={(event) => {
              event.preventDefault();
              onClose();
              onOpenLegal('termos');
            }}
          >
            Termos de Uso
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="menu-footer-link"
            tabIndex={isOpen ? 0 : -1}
          >
            WhatsApp {WHATSAPP_DISPLAY} ↗
          </a>
          <button
            type="button"
            className="menu-footer-link"
            onClick={onCopyEmail}
            tabIndex={isOpen ? 0 : -1}
          >
            {AGENCY_EMAIL}
          </button>
        </div>
      </div>
    </div>
  );
}
