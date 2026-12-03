import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { LEGAL_DOCUMENTS } from '../data/legalDocumentsData';
import {
  AGENCY_EMAIL,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '../utils/choreography';
import type { LegalPageId } from '../utils/legalRoutes';
import { resolveIndicatorTransition } from '../utils/motionTokens';

interface LegalDocumentPageProps {
  docId: LegalPageId;
  reducedMotion: boolean;
  onSelectLegal: (docId: LegalPageId) => void;
  onNavigateHome: (target?: string) => void;
  onCopyEmail: () => void;
}

export function LegalDocumentPage({
  docId,
  reducedMotion,
  onSelectLegal,
  onNavigateHome,
  onCopyEmail,
}: LegalDocumentPageProps) {
  const doc = LEGAL_DOCUMENTS[docId];
  const [activeSectionId, setActiveSectionId] = useState<string>(
    doc.sections[0]?.id ?? ''
  );

  useEffect(() => {
    setActiveSectionId(doc.sections[0]?.id ?? '');
  }, [doc]);

  // Quiet scroll-spy for the left sticky table of contents
  useEffect(() => {
    const updateActive = () => {
      const offset = 156;
      let current = doc.sections[0]?.id ?? '';
      for (const section of doc.sections) {
        const el = document.getElementById(`legal-${section.id}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = section.id;
        }
      }
      setActiveSectionId(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, [doc]);

  const scrollToClause = (sectionId: string) => {
    const el = document.getElementById(`legal-${sectionId}`);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 112;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const whatsappHref = buildWhatsAppUrl(
    `Olá, Agência KemaLab! Tenho uma dúvida sobre ${doc.title}.`
  );

  return (
    <div
      className="legal-page-root surface-alabaster"
      data-surface="alabaster"
      data-testid={`legal-page-${doc.id}`}
    >
      <div className="legal-shell">
        {/* Top utility bar: back to site + segmented document switch */}
        <div className="legal-topbar">
          <button
            type="button"
            className="legal-back-btn"
            onClick={() => onNavigateHome('top')}
          >
            <span aria-hidden="true">←</span>
            <span>Voltar para a KemaLab</span>
          </button>

          <div
            className="legal-doc-switch"
            role="tablist"
            aria-label="Alternar documento institucional"
          >
            <button
              type="button"
              role="tab"
              aria-selected={docId === 'privacidade'}
              className={`legal-switch-btn${docId === 'privacidade' ? ' is-active' : ''}`}
              onClick={() => onSelectLegal('privacidade')}
            >
              {docId === 'privacidade' && (
                <motion.span
                  layoutId="legal-doc-switch-pill"
                  className="legal-switch-pill"
                  transition={resolveIndicatorTransition(reducedMotion)}
                  aria-hidden="true"
                />
              )}
              <span className="legal-switch-label">Política de Privacidade</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={docId === 'termos'}
              className={`legal-switch-btn${docId === 'termos' ? ' is-active' : ''}`}
              onClick={() => onSelectLegal('termos')}
            >
              {docId === 'termos' && (
                <motion.span
                  layoutId="legal-doc-switch-pill"
                  className="legal-switch-pill"
                  transition={resolveIndicatorTransition(reducedMotion)}
                  aria-hidden="true"
                />
              )}
              <span className="legal-switch-label">Termos de Uso</span>
            </button>
          </div>
        </div>

        {/* Institutional Editorial Masthead */}
        <header className="legal-masthead">
          <div className="legal-meta-line">
            <span>{doc.kicker}</span>
            <span aria-hidden="true">·</span>
            <span>{doc.referenceLaw}</span>
            <span aria-hidden="true">·</span>
            <span>Atualizado em {doc.updatedAt}</span>
          </div>

          <h1 className="legal-title">{doc.title}</h1>
          <p className="legal-subtitle">{doc.subtitle}</p>
          <p className="legal-summary">{doc.summary}</p>
        </header>

        {/* Two-column editorial reading layout */}
        <div className="legal-body-grid">
          <aside className="legal-rail" aria-label="Índice e ficha institucional">
            <nav className="legal-toc" aria-label={`Índice de ${doc.title}`}>
              <span className="legal-rail-heading">Índice do documento</span>
              <ol className="legal-toc-list">
                {doc.sections.map((section) => (
                  <li key={section.id}>
                    <button
                      type="button"
                      className={`legal-toc-link${activeSectionId === section.id ? ' is-active' : ''}`}
                      onClick={() => scrollToClause(section.id)}
                    >
                      <span className="legal-toc-num">{section.index}</span>
                      <span className="legal-toc-label">{section.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>

            <dl className="legal-accession-dl">
              <div className="legal-accession-row">
                <dt>Controlador</dt>
                <dd>Agência KemaLab</dd>
              </div>
              <div className="legal-accession-row">
                <dt>Jurisdição</dt>
                <dd>{doc.jurisdiction}</dd>
              </div>
              <div className="legal-accession-row">
                <dt>Revisão</dt>
                <dd>{doc.updatedAt}</dd>
              </div>
              <div className="legal-accession-row">
                <dt>Canal LGPD</dt>
                <dd>
                  <button
                    type="button"
                    className="legal-inline-action"
                    onClick={onCopyEmail}
                    aria-label={`Copiar e-mail ${AGENCY_EMAIL}`}
                  >
                    {AGENCY_EMAIL}
                  </button>
                </dd>
              </div>
            </dl>
          </aside>

          <article className="legal-article">
            {doc.sections.map((section) => (
              <section
                key={section.id}
                id={`legal-${section.id}`}
                className="legal-clause"
                aria-labelledby={`legal-heading-${section.id}`}
              >
                <div className="legal-clause-header">
                  <span className="legal-clause-index">{section.index}</span>
                  <h2
                    id={`legal-heading-${section.id}`}
                    className="legal-clause-title"
                  >
                    {section.title}
                  </h2>
                </div>

                <div className="legal-clause-prose">
                  {section.paragraphs.map((paragraph, pIndex) => (
                    <p key={pIndex}>{paragraph}</p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="legal-clause-list">
                      {section.bullets.map((item, bIndex) => (
                        <li key={bIndex}>{item}</li>
                      ))}
                    </ul>
                  )}

                  {section.note && (
                    <p className="legal-clause-note">{section.note}</p>
                  )}
                </div>
              </section>
            ))}

            {/* Bottom companion document bridge */}
            <div className="legal-companion-strip">
              <div className="legal-companion-copy">
                <span className="legal-rail-heading">Documento complementar</span>
                <h3>{doc.companionLabel}</h3>
                <p>{doc.companionSummary}</p>
              </div>

              <div className="legal-companion-actions">
                <button
                  type="button"
                  className="legal-btn-secondary"
                  onClick={() => onSelectLegal(doc.companionId)}
                >
                  Ler {doc.companionLabel} →
                </button>
                <button
                  type="button"
                  className="legal-btn-primary"
                  onClick={() => onNavigateHome('#diagnostico')}
                >
                  Falar com a KemaLab ↗
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>

      {/* Quiet Obsidian Institutional Footer */}
      <footer className="legal-footer surface-obsidian" data-surface="obsidian">
        <div className="legal-footer-inner">
          <span>© 2026 Agência KemaLab — São Paulo, SP</span>
          <div className="legal-footer-links">
            <button
              type="button"
              className={`footer-link${docId === 'privacidade' ? ' is-current' : ''}`}
              onClick={() => onSelectLegal('privacidade')}
              aria-current={docId === 'privacidade' ? 'page' : undefined}
            >
              Privacidade
            </button>
            <button
              type="button"
              className={`footer-link${docId === 'termos' ? ' is-current' : ''}`}
              onClick={() => onSelectLegal('termos')}
              aria-current={docId === 'termos' ? 'page' : undefined}
            >
              Termos de Uso
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              WhatsApp {WHATSAPP_DISPLAY}
            </a>
            <button
              type="button"
              className="footer-link"
              onClick={onCopyEmail}
              aria-label={`Copiar e-mail ${AGENCY_EMAIL}`}
            >
              {AGENCY_EMAIL}
            </button>
            <button
              type="button"
              className="footer-link"
              onClick={() => onNavigateHome('top')}
            >
              Início ↑
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
