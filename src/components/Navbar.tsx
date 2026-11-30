import { BRAND_ASSETS, NAV_CHAPTERS, TOP_NAV_IDS } from '../data/kemalabData';
import type { HeaderTheme } from '../utils/choreography';

interface NavbarProps {
  theme: HeaderTheme;
  activeChapterId: string;
  menuOpen: boolean;
  onNavigate: (target: string) => void;
  onToggleMenu: () => void;
}

export function Navbar({
  theme,
  activeChapterId,
  menuOpen,
  onNavigate,
  onToggleMenu,
}: NavbarProps) {
  const navLinks = NAV_CHAPTERS.filter((chapter) =>
    (TOP_NAV_IDS as readonly string[]).includes(chapter.id)
  );
  const resolvedTheme = menuOpen ? 'light' : theme;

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
        {navLinks.map((chapter) => (
          <button
            key={chapter.id}
            type="button"
            className={`nav-link${activeChapterId === chapter.id ? ' is-active' : ''}`}
            onClick={() => onNavigate(chapter.target)}
          >
            {chapter.label}
          </button>
        ))}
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
