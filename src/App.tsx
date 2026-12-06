/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ContactChapter } from './components/ContactChapter';
import { CustomCursor } from './components/CustomCursor';
import { EmbersHeroCinema } from './components/EmbersHeroCinema';
import { FaqSection } from './components/FaqSection';
import { LegalDocumentPage } from './components/LegalDocumentPage';
import { LightboxModal } from './components/LightboxModal';
import { MenuOverlay } from './components/MenuOverlay';
import { Navbar } from './components/Navbar';
import { PortfolioShowcase } from './components/PortfolioShowcase';
import { ProcessStudioSection } from './components/ProcessStudioSection';
import { ProofMetricsSection } from './components/ProofMetricsSection';
import { ServicesStackSection } from './components/ServicesStackSection';
import { StrataChapter } from './components/StrataChapter';
import type { PortfolioCase } from './data/kemalabData';
import {
  AGENCY_EMAIL,
  clamp,
  resolveHeaderThemeFromBands,
  type HeaderTheme,
  type SectionSurfaceBand,
} from './utils/choreography';
import {
  getRoutePath,
  getRouteTitle,
  parseAppRoute,
  type AppRoute,
  type LegalPageId,
} from './utils/legalRoutes';
import { resolveSurfaceEntry, resolveUiTransition } from './utils/motionTokens';

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined'
      ? parseAppRoute(window.location.pathname, window.location.hash)
      : 'home'
  );
  const [headerTheme, setHeaderTheme] = useState<HeaderTheme>(() =>
    typeof window !== 'undefined' &&
    parseAppRoute(window.location.pathname, window.location.hash) !== 'home'
      ? 'dark'
      : 'light'
  );
  const [activeChapterId, setActiveChapterId] = useState<string>('hero');
  const [menuOpen, setMenuOpen] = useState(false);
  const [strataStep, setStrataStep] = useState<0 | 1 | 2>(0);
  const [activeCase, setActiveCase] = useState<PortfolioCase | null>(null);
  const closeActiveCase = useCallback(() => setActiveCase(null), []);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [autostart, setAutostart] = useState(false);
  const previousPortfolio = new URLSearchParams(window.location.search).get('portfolio') === 'anterior';

  const progressRailRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const headerThemeRef = useRef<HeaderTheme>(headerTheme);
  const activeChapterRef = useRef<string>('hero');
  const diveProgressRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);
  const pendingHomeTargetRef = useRef<string | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const params = new URLSearchParams(window.location.search);
    setReducedMotion(prefersReduced);
    setAutostart(params.get('autostart') === '1');
  }, []);

  // Sync document.title and browser history popstate/hashchange
  useEffect(() => {
    document.title = getRouteTitle(route);
  }, [route]);

  useEffect(() => {
    const syncFromLocation = () => {
      const nextRoute = parseAppRoute(window.location.pathname, window.location.hash);
      setRoute(nextRoute);
      setMenuOpen(false);
      setActiveCase(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  }, []);

  const handleCopyEmail = useCallback(() => {
    const finish = () => showToast(`E-mail copiado: ${AGENCY_EMAIL}`);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(AGENCY_EMAIL).then(finish).catch(() => {
        showToast(`E-mail de contato: ${AGENCY_EMAIL}`);
      });
    } else {
      showToast(`E-mail de contato: ${AGENCY_EMAIL}`);
    }
  }, [showToast]);

  const scrollToHomeTarget = useCallback(
    (target: string, instant = false) => {
      const behavior: ScrollBehavior = instant || reducedMotion ? 'auto' : 'smooth';

      if (target === 'top') {
        window.scrollTo({ top: 0, behavior });
        return;
      }

      if (target === 'portfolio' || (target === '#projetos' && !previousPortfolio)) {
        const trackEl = document.getElementById('cinema-dive-track');
        if (trackEl) {
          const maxDiveScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
          window.scrollTo({ top: Math.round(maxDiveScroll * 0.96), behavior });
        }
        return;
      }

      const sectionEl = document.querySelector<HTMLElement>(target);
      if (sectionEl) {
        const top = sectionEl.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top, behavior });
      }
    },
    [reducedMotion, previousPortfolio]
  );

  useEffect(() => {
    if (route !== 'home' || window.location.hash !== '#projetos') return;
    const frame = window.requestAnimationFrame(() => scrollToHomeTarget('#projetos', true));
    return () => window.cancelAnimationFrame(frame);
  }, [route, scrollToHomeTarget]);

  const openLegalPage = useCallback((page: LegalPageId) => {
    const nextPath = getRoutePath(page);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ route: page }, '', nextPath);
    }
    pendingHomeTargetRef.current = null;
    setMenuOpen(false);
    setActiveCase(null);
    setRoute(page);
    setActiveChapterId('');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToTarget = useCallback(
    (target: string) => {
      if (route !== 'home') {
        if (window.location.pathname !== '/') {
          window.history.pushState({ route: 'home' }, '', '/');
        }
        pendingHomeTargetRef.current = target;
        setRoute('home');
        return;
      }

      scrollToHomeTarget(target);
    },
    [route, scrollToHomeTarget]
  );

  // Close menu with Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const refreshHeaderSurfaceRef = useRef<(() => void) | null>(null);

  // Execute deferred scroll target after switching back from a legal page to home
  useEffect(() => {
    if (route === 'home' && pendingHomeTargetRef.current) {
      const target = pendingHomeTargetRef.current;
      pendingHomeTargetRef.current = null;
      const frame = window.requestAnimationFrame(() => {
        scrollToHomeTarget(target, target === 'top');
        refreshHeaderSurfaceRef.current?.();
      });
      return () => window.cancelAnimationFrame(frame);
    }
    const frame = window.requestAnimationFrame(() => {
      refreshHeaderSurfaceRef.current?.();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [route, scrollToHomeTarget]);

  // Surface-aware Header Inversion, Active Nav Chapter & Global Progress Rail
  useEffect(() => {
    let rafId = 0;

    const updateScrollMetrics = () => {
      rafId = 0;
      const totalMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const totalP = clamp(window.scrollY / totalMaxScroll, 0, 1);

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleY(${totalP.toFixed(4)})`;
      }

      const surfaceNodes = document.querySelectorAll<HTMLElement>('[data-surface]');
      const bands: SectionSurfaceBand[] = [];
      surfaceNodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        const surface = node.dataset.surface === 'alabaster' ? 'alabaster' : 'obsidian';
        bands.push({
          id: node.id,
          top: rect.top,
          bottom: rect.bottom,
          surface,
        });
      });

      const resolvedTheme = resolveHeaderThemeFromBands(bands, 38);
      if (resolvedTheme !== headerThemeRef.current) {
        headerThemeRef.current = resolvedTheme;
        setHeaderTheme(resolvedTheme);
      }

      if (progressRailRef.current) {
        progressRailRef.current.classList.toggle('is-dark', resolvedTheme === 'dark');
      }

      if (route !== 'home') {
        if (activeChapterRef.current !== '') {
          activeChapterRef.current = '';
          setActiveChapterId('');
        }
        return;
      }

      let chapterId = diveProgressRef.current >= 0.62 ? 'portfolio' : 'hero';
      const activeBand = bands.find((b) => b.top <= 140 && b.bottom > 140);
      if (activeBand) {
        if (activeBand.id === 'cinema-dive-track') {
          chapterId = diveProgressRef.current >= 0.62 ? 'portfolio' : 'hero';
        } else if (activeBand.id === 'resultados' || activeBand.id === 'projetos') {
          chapterId = 'portfolio';
        } else if (activeBand.id === 'engenharia' || activeBand.id === 'servicos') {
          chapterId = 'engenharia';
        } else if (
          activeBand.id === 'processo-track' ||
          activeBand.id === 'processo' ||
          activeBand.id === 'cronograma' ||
          activeBand.id === 'estudio' ||
          activeBand.id === ''
        ) {
          chapterId = 'processo';
        } else if (activeBand.id === 'faq' || activeBand.id === 'diagnostico') {
          chapterId = 'diagnostico';
        }
      }

      if (chapterId !== activeChapterRef.current) {
        activeChapterRef.current = chapterId;
        setActiveChapterId(chapterId);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollMetrics);
      }
    };

    refreshHeaderSurfaceRef.current = scheduleUpdate;
    updateScrollMetrics();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      refreshHeaderSurfaceRef.current = null;
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [route]);

  const toastMotion = resolveSurfaceEntry(reducedMotion, 12);

  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor />

      <div id="progress-rail" ref={progressRailRef} aria-hidden="true">
        <div id="progress-fill" ref={progressFillRef} />
      </div>

      <Navbar
        theme={headerTheme}
        activeChapterId={activeChapterId}
        menuOpen={menuOpen}
        reducedMotion={reducedMotion}
        onNavigate={(target) => {
          setMenuOpen(false);
          navigateToTarget(target);
        }}
        onToggleMenu={() => setMenuOpen((prev) => !prev)}
      />

      <MenuOverlay
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={navigateToTarget}
        onCopyEmail={handleCopyEmail}
        onOpenLegal={openLegalPage}
      />

      <main id="app-main">
        {route === 'home' ? (
          <>
            {/* Act 1: Embers Foundry Hero -> AERIS Exponential Inward Zoom Dive -> Showcase */}
            <EmbersHeroCinema
              reducedMotion={reducedMotion}
              autostart={autostart}
              onDiveProgress={(p) => {
                diveProgressRef.current = p;
              }}
              onExploreDive={() => navigateToTarget('portfolio')}
              onOpenCase={setActiveCase}
              previousPortfolio={previousPortfolio}
              onContinueDown={() => navigateToTarget('#resultados')}
            />

            {/* Act 2: Consolidated Specialist Agency Flagship Sections */}
            {previousPortfolio && <PortfolioShowcase />}
            <ProofMetricsSection reducedMotion={reducedMotion} />

            <StrataChapter
              activeStep={strataStep}
              reducedMotion={reducedMotion}
              onSelectStep={setStrataStep}
            />

            <ServicesStackSection reducedMotion={reducedMotion} />

            <ProcessStudioSection
              reducedMotion={reducedMotion}
              onNavigate={navigateToTarget}
              onSurfaceChange={() => refreshHeaderSurfaceRef.current?.()}
            />

            <FaqSection reducedMotion={reducedMotion} onNavigate={navigateToTarget} />

            <ContactChapter
              reducedMotion={reducedMotion}
              onNavigate={navigateToTarget}
              onCopyEmail={handleCopyEmail}
              onJumpTop={() => navigateToTarget('top')}
              onNotify={showToast}
              onOpenLegal={openLegalPage}
            />
          </>
        ) : (
          <LegalDocumentPage
            docId={route}
            reducedMotion={reducedMotion}
            onSelectLegal={openLegalPage}
            onNavigateHome={(target = 'top') => navigateToTarget(target)}
            onCopyEmail={handleCopyEmail}
          />
        )}
      </main>

      <LightboxModal
        activeCase={activeCase}
        reducedMotion={reducedMotion}
        onClose={closeActiveCase}
      />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key="global-toast"
            className="toast-banner"
            role="status"
            aria-live="polite"
            initial={toastMotion.initial}
            animate={toastMotion.animate}
            exit={toastMotion.exit}
            transition={resolveUiTransition('fast', reducedMotion)}
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
