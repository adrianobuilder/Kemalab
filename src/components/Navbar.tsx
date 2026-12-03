import { motion } from 'motion/react';
import { BRAND_ASSETS, NAV_CHAPTERS, TOP_NAV_IDS } from '../data/kemalabData';
import type { HeaderTheme } from '../utils/choreography';
import { resolveIndicatorTransition } from '../utils/motionTokens';

interface NavbarProps {
  theme: HeaderTheme;
  activeChapterId: string;
  menuOpen: boolean;
  reducedMotion?: boolean;
  onNavigate: (target: string) => void;
  onToggleMenu: () => void;
}

export function Navbar({
  theme,
  activeChapterId,
  menuOpen,
  reducedMotion = false,
  onNavigate,
  onToggleMenu,
}: NavbarProps) {
  const navLinks = NAV_CHAPTERS.filter((chapter) =>
    (TOP_NAV_IDS as readonly string[]).includes(chapter.id)
  );
  const resolvedTheme = menuOpen ? 'light' : theme;
  const indicatorTransition = resolveIndicatorTransition(reducedMotion);

  return (
    <header
      id="nav"
      className={resolvedTheme === 'dark' ? 'is-dark' : 'is-light'}
      data-theme={resolvedTheme}
    >
      <button
        type="button"
        className="nav-logo"
        onClick={() => onNavigate('top')}
        aria-label="Agência KemaLab — Voltar ao início"
      >
        <span className="logo-frame">
          <img
            src={BRAND_ASSETS.logoLight}
            alt="Logomarca Agência KemaLab"
            className="logo-img logo-img-light"
            referrerPolicy="no-referrer"
          />
          <img
            src={BRAND_ASSETS.logoDark}
            alt=""
            aria-hidden="true"
            className="logo-img logo-img-dark"
            referrerPolicy="no-referrer"
          />
        </span>
      </button>

      <nav className="nav-links" aria-label="Navegação principal">
        {navLinks.map((chapter) => {
          const isActive = activeChapterId === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              className={`nav-link${isActive ? ' is-active' : ''}`}
              aria-current={isActive ? 'location' : undefined}
              onClick={() => onNavigate(chapter.target)}
            >
              <span>{chapter.label}</span>
              {isActive && (
                <motion.span
                  layoutId="nav-active-underline"
                  className="nav-link-indicator"
                  transition={indicatorTransition}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </nav>

      <button
        id="menu-btn"
        type="button"
        className={menuOpen ? 'menu-open' : ''}
        onClick={onToggleMenu}
        aria-expanded={menuOpen}
        aria-controls="menu-overlay"
        aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
      >
        <span>{menuOpen ? 'FECHAR' : 'MENU'}</span>
        <span className="menu-bars" aria-hidden="true">
          <span />
          <span />
        </span>
      </button>
    </header>
  );
}
