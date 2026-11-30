import { useState, type FormEvent } from 'react';
import { DELIVERY_STEPS, DIAGNOSTIC_SCOPES } from '../data/kemalabData';
import {
  AGENCY_EMAIL,
  WHATSAPP_DISPLAY,
  buildDiagnosticWhatsAppUrl,
  buildWhatsAppUrl,
  validateDiagnosticForm,
} from '../utils/choreography';

interface ContactChapterProps {
  onCopyEmail: () => void;
  onJumpTop: () => void;
  onNotify: (message: string) => void;
}

export function ContactChapter({
  onCopyEmail,
  onJumpTop,
  onNotify,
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

  return (
    <section
      id="diagnostico"
      className="editorial-section contact-section surface-obsidian"
      data-surface="obsidian"
      aria-label="Solicitar diagnóstico comercial com a Agência KemaLab"
    >
      <div className="editorial-container contact-inner">
        <div className="contact-main-grid">
          <div>
            <span className="section-index-label is-gold">09 · Diagnóstico Comercial</span>
            <h2 className="contact-headline" style={{ marginTop: '14px' }}>
              VAMOS CONSTRUIR SUA PRÓXIMA{' '}
              <span className="hero-serif-accent">vitrine</span> DIGITAL.
            </h2>

            <div className="delivery-strip" aria-label="Etapas de entrega">
              {DELIVERY_STEPS.map((step) => (
                <div key={step.index} className="delivery-step">
                  <span className="delivery-index">{step.index}</span>
                  <span className="delivery-label">{step.label}</span>
                </div>
              ))}
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div>
              <span className="scope-group-label" id="scope-label">
                Escopo do projeto
              </span>
              <div className="scope-tabs" role="radiogroup" aria-labelledby="scope-label">
                {DIAGNOSTIC_SCOPES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={scope === item}
                    className={`scope-tab${scope === item ? ' is-active' : ''}`}
                    onClick={() => {
                      setScope(item);
                      setPreparedUrl(null);
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="underline-field">
              <label htmlFor="diag-name" className="underline-label">
                Seu nome
              </label>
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
              {errors.name && (
                <span className="field-error" role="alert">
                  {errors.name}
                </span>
              )}
            </div>

            <div className="underline-field">
              <label htmlFor="diag-company" className="underline-label">
                Sua empresa ou segmento
              </label>
              <input
                id="diag-company"
                name="company"
                type="text"
                autoComplete="organization"
                placeholder="Ex.: Clínica estética, SaaS B2B, escritório de arquitetura"
                className="underline-input"
                value={company}
                aria-invalid={Boolean(errors.company)}
                onChange={(event) => {
                  setCompany(event.target.value);
                  if (errors.company) setErrors((prev) => ({ ...prev, company: undefined }));
                }}
              />
              {errors.company && (
                <span className="field-error" role="alert">
                  {errors.company}
                </span>
              )}
            </div>

            <button type="submit" className="editorial-submit-btn">
              <span>INICIAR DIAGNÓSTICO NO WHATSAPP</span>
              <span aria-hidden="true">↗</span>
            </button>

            {preparedUrl && (
              <div className="whatsapp-ready-box" role="status">
                <span>Diagnóstico pronto para {name.trim()} ({scope}).</span>
                <a
                  href={preparedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="whatsapp-direct-link"
                >
                  Abrir no WhatsApp {WHATSAPP_DISPLAY} ↗
                </a>
              </div>
            )}
          </form>
        </div>

        <footer className="contact-footer">
          <span>© 2026 Agência KemaLab — São Paulo, SP</span>
          <div className="contact-footer-actions">
            <a
              href={footerWhatsappHref}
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
              onClick={onJumpTop}
              aria-label="Voltar ao topo da página"
            >
              Topo ↑
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
