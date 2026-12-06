import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_ASSETS, DELIVERY_STEPS, DIAGNOSTIC_SCOPES } from '../data/kemalabData';
import {
  AGENCY_EMAIL,
  WHATSAPP_DISPLAY,
  buildDiagnosticWhatsAppUrl,
  buildWhatsAppUrl,
  validateDiagnosticForm,
} from '../utils/choreography';
import type { LegalPageId } from '../utils/legalRoutes';
import {
  resolveIndicatorTransition,
  resolveUiTransition,
} from '../utils/motionTokens';
import { EditorialReveal } from './EditorialReveal';

interface ContactChapterProps {
  reducedMotion?: boolean;
  onNavigate: (target: string) => void;
  onCopyEmail: () => void;
  onJumpTop: () => void;
  onNotify: (message: string) => void;
  onOpenLegal: (page: LegalPageId) => void;
}

const FOOTER_NAV_LINKS = [
  { label: 'Portfólio & Cases', target: '#projetos' },
  { label: 'Soluções & Serviços', target: '#engenharia' },
  { label: 'Nosso Processo', target: '#processo' },
  { label: 'Perguntas Frequentes', target: '#faq' },
] as const;

export function ContactChapter({
  reducedMotion = false,
  onNavigate,
  onCopyEmail,
  onJumpTop,
  onNotify,
  onOpenLegal,
}: ContactChapterProps) {
  const [scope, setScope] = useState<string>(DIAGNOSTIC_SCOPES[0]);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [errors, setErrors] = useState<{ name?: string; company?: string }>({});
  const [preparedUrl, setPreparedUrl] = useState<string | null>(null);

  const footerWhatsappHref = buildWhatsAppUrl(
    'Olá, Agência KemaLab! Gostaria de conversar sobre um novo projeto digital.'
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateDiagnosticForm({ name, company, scope });
    if (!validation.valid) {
      setErrors(validation.errors);
      setPreparedUrl(null);
      return;
    }

    setErrors({});
    const url = buildDiagnosticWhatsAppUrl({ name, company, scope });
    setPreparedUrl(url);
    onNotify('Mensagem de diagnóstico preparada para o WhatsApp da KemaLab.');
  };

  const indicatorTransition = resolveIndicatorTransition(reducedMotion);
  const feedbackTransition = resolveUiTransition('fast', reducedMotion);

  return (
    <section
      id="diagnostico"
      className="editorial-section contact-section surface-alabaster"
      data-surface="alabaster"
      aria-label="Solicitar diagnóstico comercial com a Agência KemaLab"
    >
      <div className="editorial-container contact-inner">
        <div className="contact-main-grid">
          <EditorialReveal reducedMotion={reducedMotion}>
            <span className="section-index-label">09 · Diagnóstico Comercial</span>
            <h2 className="contact-headline">
              VAMOS CONSTRUIR SUA PRÓXIMA{' '}
              <span className="editorial-serif-dark">vitrine</span> DIGITAL.
            </h2>

            <div className="delivery-strip" aria-label="Etapas de entrega">
              {DELIVERY_STEPS.map((step) => (
                <div key={step.index} className="delivery-step">
                  <span className="delivery-index">{step.index}</span>
                  <span className="delivery-label">{step.label}</span>
                </div>
              ))}
            </div>
          </EditorialReveal>

          <form className="contact-form contact-form-surface" onSubmit={handleSubmit} noValidate>
            <div>
              <span className="scope-group-label" id="scope-label">
                Escopo do projeto
              </span>
              <div className="scope-tabs" role="radiogroup" aria-labelledby="scope-label">
                {DIAGNOSTIC_SCOPES.map((item) => {
                  const isActive = scope === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      className={`scope-tab${isActive ? ' is-active' : ''}`}
                      onClick={() => {
                        setScope(item);
                        setPreparedUrl(null);
                      }}
                    >
                      <span>{item}</span>
                      {isActive && (
                        <motion.span
                          layoutId="contact-scope-underline"
                          className="scope-tab-bar"
                          transition={indicatorTransition}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="underline-field">
              <label htmlFor="diag-name" className="underline-label">
                Seu nome
              </label>
              <div className="underline-input-wrap">
                <input
                  id="diag-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Ex.: Mariana Costa"
                  className="underline-input"
                  value={name}
                  aria-invalid={Boolean(errors.name)}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                />
                <span className="underline-focus-bar" aria-hidden="true" />
              </div>
              <AnimatePresence>
                {errors.name && (
                  <motion.span
                    key="error-name"
                    className="field-error"
                    role="alert"
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={feedbackTransition}
                  >
                    {errors.name}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <div className="underline-field">
              <label htmlFor="diag-company" className="underline-label">
                Sua empresa ou segmento
              </label>
              <div className="underline-input-wrap">
                <input
                  id="diag-company"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  placeholder="Ex.: Clínica estética, escritório de arquitetura, serviços B2B"
                  className="underline-input"
                  value={company}
                  aria-invalid={Boolean(errors.company)}
                  onChange={(event) => {
                    setCompany(event.target.value);
                    if (errors.company) setErrors((prev) => ({ ...prev, company: undefined }));
                  }}
                />
                <span className="underline-focus-bar" aria-hidden="true" />
              </div>
              <AnimatePresence>
                {errors.company && (
                  <motion.span
                    key="error-company"
                    className="field-error"
                    role="alert"
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={feedbackTransition}
                  >
                    {errors.company}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <button type="submit" className="editorial-submit-btn">
              <span>INICIAR DIAGNÓSTICO NO WHATSAPP</span>
              <span className="cta-arrow-glyph" aria-hidden="true">↗</span>
            </button>

            <AnimatePresence>
              {preparedUrl && (
                <motion.div
                  key="whatsapp-ready"
                  className="whatsapp-ready-box"
                  role="status"
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={feedbackTransition}
                >
                  <span>Diagnóstico pronto para {name.trim()} ({scope}).</span>
                  <a
                    href={preparedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="whatsapp-direct-link"
                  >
                    Abrir no WhatsApp {WHATSAPP_DISPLAY} ↗
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

        <footer className="contact-footer" aria-label="Rodapé da Agência KemaLab">
          <div className="footer-grid">
            <div className="footer-brand-col">
              <button
                type="button"
                className="footer-brand-btn"
                onClick={onJumpTop}
                aria-label="Agência KemaLab — Voltar ao início"
              >
                <img
                  src={BRAND_ASSETS.logoDark}
                  alt="Agência KemaLab"
                  className="footer-logo-img"
                  referrerPolicy="no-referrer"
                />
              </button>
              <p className="footer-brand-desc">
                Sites institucionais, landing pages de alta conversão, automação comercial no
                WhatsApp e CRM integrado.
              </p>
              <span className="footer-brand-loc">São Paulo, SP · Brasil &amp; Global</span>
            </div>

            <nav className="footer-col" aria-label="Links de navegação do rodapé">
              <span className="footer-col-title">Navegação</span>
              <ul className="footer-col-list">
                {FOOTER_NAV_LINKS.map((item) => (
                  <li key={item.target}>
                    <button
                      type="button"
                      className="footer-item-link"
                      onClick={() => onNavigate(item.target)}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="footer-col">
              <span className="footer-col-title">Contato</span>
              <ul className="footer-col-list">
                <li>
                  <a
                    href={footerWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-item-link"
                  >
                    <span>WhatsApp {WHATSAPP_DISPLAY}</span>
                    <span className="footer-ext-arrow" aria-hidden="true">↗</span>
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-item-link"
                    onClick={onCopyEmail}
                    aria-label={`Copiar e-mail ${AGENCY_EMAIL}`}
                  >
                    {AGENCY_EMAIL}
                  </button>
                </li>
                <li className="footer-item-note">Seg–Sex · 09h às 18h (BRT)</li>
              </ul>
            </div>

            <div className="footer-col">
              <span className="footer-col-title">Legal</span>
              <ul className="footer-col-list">
                <li>
                  <a
                    href="/privacidade"
                    className="footer-item-link"
                    onClick={(event) => {
                      event.preventDefault();
                      onOpenLegal('privacidade');
                    }}
                  >
                    Política de Privacidade
                  </a>
                </li>
                <li>
                  <a
                    href="/termos"
                    className="footer-item-link"
                    onClick={(event) => {
                      event.preventDefault();
                      onOpenLegal('termos');
                    }}
                  >
                    Termos de Uso
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <span className="footer-copyright">
              © 2026 Agência KemaLab. Todos os direitos reservados.
            </span>
            <button
              type="button"
              className="footer-top-btn"
              onClick={onJumpTop}
              aria-label="Voltar ao topo da página"
            >
              <span>Voltar ao topo</span>
              <span className="footer-top-arrow" aria-hidden="true">↑</span>
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
