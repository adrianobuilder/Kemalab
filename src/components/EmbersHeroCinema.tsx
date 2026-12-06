import { useCallback, useEffect, useRef, useState } from 'react';
import { PORTFOLIO_CASES, type PortfolioCase } from '../data/kemalabData';
import { PORTFOLIO_DEMOS, PORTFOLIO_DEMO_FEATURES } from '../data/portfolioDemos';
import { clamp, stepCriticallyDampedSpring, type SpringState } from '../utils/choreography';
import {
  EMBERS_ASSETS,
  EMBERS_EASINGS,
  KEMALAB_LETTER_DELAYS,
  KEMALAB_WORD,
  TRANSPARENT_PIXEL_DATA_URI,
  cleanMoundsImageToBlobUrl,
  computeEmbersDiveState,
  shouldLoadDeferredHeroMedia,
} from '../utils/embersEngine';

interface EmbersHeroCinemaProps {
  reducedMotion: boolean;
  autostart: boolean;
  onDiveProgress?: (progress: number) => void;
  onExploreDive: () => void;
  onOpenCase: (item: PortfolioCase) => void;
  onContinueDown: () => void;
  previousPortfolio: boolean;
}

const FEATURED_SHOWCASE_CASES: PortfolioCase[] = [
  PORTFOLIO_CASES.kfit,
  PORTFOLIO_CASES.aurum,
  PORTFOLIO_CASES.atlas,
];

const FULL_SHOWCASE: PortfolioCase[] = [
  ...PORTFOLIO_DEMOS.map((project): PortfolioCase => ({
    id: project.id,
    title: project.title,
    category: project.type,
    year: '2026',
    metric: 'Demonstração navegável',
    image: project.image,
    alt: `Prévia da página de abertura do site ${project.title}`,
    summary: project.description,
    architecture: 'Demonstração com uma marca fictícia. Os formulários e contatos são simulados.',
    deliverables: PORTFOLIO_DEMO_FEATURES[project.id],
    whatsappPrompt: `Olá, KemaLab! Vi o projeto ${project.title} e gostaria de conversar sobre um site para meu negócio.`,
    demoUrl: project.link,
  })),
  PORTFOLIO_CASES.aurum,
  PORTFOLIO_CASES.atlas,
  ...Object.values(PORTFOLIO_CASES)
    .filter((project) => !project.demoUrl)
    .map((project): PortfolioCase => ({
      ...project,
      metric: 'Prévia visual',
      previewOnly: true,
    })),
];
function cancelAllAnimations(el: HTMLElement | null): void {
  if (!el || typeof el.getAnimations !== 'function') return;
  for (const anim of el.getAnimations()) {
    anim.cancel();
  }
}

function readCurrentMediaContext(hasDetectedScrollFrame: boolean) {
  if (typeof window === 'undefined') {
    return {
      viewportWidth: 1440,
      isCoarsePointer: false,
      scrollY: 0,
      hasDetectedScrollFrame,
    };
  }
  const isCoarsePointer =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false;
  return {
    viewportWidth: window.innerWidth,
    isCoarsePointer,
    scrollY: window.scrollY,
    hasDetectedScrollFrame,
  };
}

export function EmbersHeroCinema({
  reducedMotion,
  autostart,
  onDiveProgress,
  onExploreDive,
  onOpenCase,
  onContinueDown,
  previousPortfolio,
}: EmbersHeroCinemaProps) {
  const [moundsUrl, setMoundsUrl] = useState<string>(EMBERS_ASSETS.moundsCutout);
  const [introStarted, setIntroStarted] = useState<boolean>(reducedMotion || autostart);
  const [hiResLoaded, setHiResLoaded] = useState<boolean>(() =>
    shouldLoadDeferredHeroMedia(readCurrentMediaContext(false))
  );

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const plateH1Ref = useRef<HTMLImageElement>(null);
  const plateS2Ref = useRef<HTMLImageElement>(null);
  const fgRef = useRef<HTMLDivElement>(null);
  const moundLeftRef = useRef<HTMLImageElement>(null);
  const moundRightRef = useRef<HTMLImageElement>(null);
  const letterRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const whisperWrapRef = useRef<HTMLDivElement>(null);
  const whisperInnerRef = useRef<HTMLDivElement>(null);

  const s2WrapRef = useRef<HTMLDivElement>(null);
  const s2TitleRef = useRef<HTMLHeadingElement>(null);
  const s2BodyRef = useRef<HTMLParagraphElement>(null);
  const s2ArrowRef = useRef<HTMLButtonElement>(null);
  const s2CardRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const showcaseRef = useRef<HTMLDivElement>(null);
  const [galleryEdges, setGalleryEdges] = useState({ start: true, end: false });
  const showcaseCases = previousPortfolio ? FEATURED_SHOWCASE_CASES : FULL_SHOWCASE;
  const updateGalleryEdges = useCallback(() => {
    const el = showcaseRef.current;
    if (!el) return;
    const start = el.scrollLeft < 4;
    const end = el.scrollWidth - el.clientWidth - el.scrollLeft < 4;
    setGalleryEdges((prev) => prev.start === start && prev.end === end ? prev : { start, end });
  }, []);
  useEffect(() => {
    if (previousPortfolio || !showcaseRef.current) return;
    const observer = new ResizeObserver(updateGalleryEdges);
    observer.observe(showcaseRef.current);
    return () => observer.disconnect();
  }, [previousPortfolio, updateGalleryEdges]);
  const slideGallery = (direction: number) => {
    const el = showcaseRef.current;
    const card = el?.firstElementChild;
    if (!el || !card) return;
    const gap = Number.parseFloat(window.getComputedStyle(el).columnGap) || 0;
    el.scrollBy({
      left: (card.getBoundingClientRect().width + gap) * direction,
      behavior: reducedMotion ? 'instant' : 'smooth',
    });
  };

  const introDoneRef = useRef<boolean>(reducedMotion || autostart);
  const hiResLoadedRef = useRef<boolean>(hiResLoaded);
  const springRef = useRef<SpringState>({ value: 0, velocity: 0 });
  const onDiveProgressRef = useRef(onDiveProgress);
  onDiveProgressRef.current = onDiveProgress;

  const unlockHiResMedia = useCallback(() => {
    if (hiResLoadedRef.current) return;
    hiResLoadedRef.current = true;
    setHiResLoaded(true);
  }, []);

  // Mobile lazy-loading gate: defer high-res secondary plates & case cards until the
  // first scroll frame is detected on mobile viewports (eager on desktop).
  useEffect(() => {
    if (hiResLoadedRef.current) return;

    let scrollFrameRaf = 0;

    const triggerAfterFirstScrollFrame = () => {
      if (hiResLoadedRef.current || scrollFrameRaf) return;
      scrollFrameRaf = window.requestAnimationFrame(() => {
        scrollFrameRaf = 0;
        if (shouldLoadDeferredHeroMedia(readCurrentMediaContext(true))) {
          unlockHiResMedia();
        }
      });
    };

    const onScroll = () => {
      if (window.scrollY > 0) {
        triggerAfterFirstScrollFrame();
      }
    };

    const onResize = () => {
      if (shouldLoadDeferredHeroMedia(readCurrentMediaContext(false))) {
        unlockHiResMedia();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (scrollFrameRaf) {
        window.cancelAnimationFrame(scrollFrameRaf);
      }
    };
  }, [unlockHiResMedia]);

  // 1. Embers Foundry load sequence: clean mounds PNG green fringe + entrance choreography
  useEffect(() => {
    let active = true;
    let blobUrlToRevoke: string | null = null;
    const timers: number[] = [];

    const heroDecodePromise = new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = EMBERS_ASSETS.heroPlate;
    });

    const fontsPromise =
      typeof document !== 'undefined' && 'fonts' in document
        ? document.fonts.ready.then(() => undefined).catch(() => undefined)
        : Promise.resolve();

    const moundsPromise = cleanMoundsImageToBlobUrl(EMBERS_ASSETS.moundsCutout).then((url) => {
      if (!active) {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
        return;
      }
      if (url.startsWith('blob:')) {
        blobUrlToRevoke = url;
      }
      setMoundsUrl(url);
    });

    const clearIntroAnimations = () => {
      cancelAllAnimations(plateH1Ref.current);
      cancelAllAnimations(moundLeftRef.current);
      cancelAllAnimations(moundRightRef.current);
      cancelAllAnimations(whisperInnerRef.current);
      for (const el of letterRefs.current) cancelAllAnimations(el);
    };

    if (reducedMotion || autostart) {
      introDoneRef.current = true;
      setIntroStarted(true);
      document.body.classList.add('revealed');
    } else {
      let started = false;
      const startIntro = () => {
        if (started || !active) return;
        started = true;
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            if (!active) return;
            setIntroStarted(true);
            document.body.classList.add('revealed');

            // If user already scrolled before intro finished, hand off directly to scroll-dive
            if (window.scrollY > 4) {
              introDoneRef.current = true;
              return;
            }

            if (plateH1Ref.current) {
              plateH1Ref.current.animate(
                [{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }],
                { duration: 1350, easing: EMBERS_EASINGS.QOUT, fill: 'none' }
              );
            }

            if (moundRightRef.current) {
              moundRightRef.current.animate(
                [{ transform: 'translate3d(45%, 0, 0)' }, { transform: 'translate3d(0%, 0, 0)' }],
                { delay: 0, duration: 1700, easing: EMBERS_EASINGS.QOUT, fill: 'none' }
              );
            }

            if (moundLeftRef.current) {
              moundLeftRef.current.animate(
                [{ transform: 'translate3d(-45%, 0, 0)' }, { transform: 'translate3d(0%, 0, 0)' }],
                { delay: 40, duration: 1700, easing: EMBERS_EASINGS.QOUT, fill: 'none' }
              );
            }

            if (whisperInnerRef.current) {
              whisperInnerRef.current.animate(
                [
                  { transform: 'translate3d(0, -110%, 0)', opacity: 0 },
                  { transform: 'translate3d(0, 0, 0)', opacity: 1 },
                ],
                { delay: 380, duration: 820, easing: EMBERS_EASINGS.COUT, fill: 'none' }
              );
            }

            letterRefs.current.forEach((el, idx) => {
              if (!el) return;
              const letterDelay = 600 + (KEMALAB_LETTER_DELAYS[idx] ?? idx * 70);
              el.animate(
                [
                  { opacity: 0, transform: 'translate3d(0, 0.06em, 0)' },
                  { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                ],
                { delay: letterDelay, duration: 450, easing: EMBERS_EASINGS.COUT, fill: 'both' }
              );
            });

            const doneId = window.setTimeout(() => {
              if (!active) return;
              clearIntroAnimations();
              introDoneRef.current = true;
            }, 1750);
            timers.push(doneId);
          });
        });
      };

      const failsafeId = window.setTimeout(startIntro, 2000);
      timers.push(failsafeId);

      Promise.all([fontsPromise, heroDecodePromise, moundsPromise]).then(() => {
        window.clearTimeout(failsafeId);
        startIntro();
      });
    }

    const onEarlyScroll = () => {
      if (!introDoneRef.current && window.scrollY > 4) {
        clearIntroAnimations();
        introDoneRef.current = true;
      }
    };
    window.addEventListener('scroll', onEarlyScroll, { passive: true });

    return () => {
      active = false;
      window.removeEventListener('scroll', onEarlyScroll);
      for (const id of timers) window.clearTimeout(id);
      if (blobUrlToRevoke) {
        URL.revokeObjectURL(blobUrlToRevoke);
      }
    };
  }, [autostart, reducedMotion]);

  // 2. Single Critically-Damped Spring rAF Loop for AERIS-style Exponential Inward Zoom Dive
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastAppliedP = -1;
    let forceApply = true;

    const onResize = () => {
      forceApply = true;
    };
    window.addEventListener('resize', onResize, { passive: true });

    const applyDiveState = (P: number) => {
      const dive = computeEmbersDiveState(P, window.innerHeight);

      if (stageRef.current) {
        stageRef.current.dataset.diveProgress = P.toFixed(3);
        stageRef.current.dataset.cinemaState = dive.s2Interactive ? 's2' : 'hero';
      }

      if (onDiveProgressRef.current) {
        onDiveProgressRef.current(P);
      }

      // Hero background plate: exponential 2^f inward zoom straight into the center portal
      if (plateH1Ref.current) {
        const visible = dive.heroPlateOpacity > 0.004;
        plateH1Ref.current.style.visibility = visible ? 'visible' : 'hidden';
        plateH1Ref.current.style.transform = `scale(${dive.heroPlateScale.toFixed(4)})`;
        plateH1Ref.current.style.opacity = dive.heroPlateOpacity.toFixed(3);
      }

      // Nested inner portal plate (Section 2 courtyard emerging from inside the glowing gate)
      if (plateS2Ref.current) {
        const visible = dive.s2PlateOpacity > 0.004;
        plateS2Ref.current.style.visibility = visible ? 'visible' : 'hidden';
        plateS2Ref.current.style.transform = `scale(${dive.s2PlateScale.toFixed(4)})`;
        plateS2Ref.current.style.opacity = dive.s2PlateOpacity.toFixed(3);

        if (dive.s2MaskInnerPct >= 115) {
          plateS2Ref.current.style.maskImage = 'none';
          plateS2Ref.current.style.webkitMaskImage = 'none';
        } else {
          const mask = `radial-gradient(circle at 50% 50%, #000 ${dive.s2MaskInnerPct.toFixed(1)}%, transparent ${dive.s2MaskOuterPct.toFixed(1)}%)`;
          plateS2Ref.current.style.maskImage = mask;
          plateS2Ref.current.style.webkitMaskImage = mask;
        }
      }

      // Foreground rock mounds + giant KEMALAB wordmark
      if (fgRef.current) {
        fgRef.current.style.visibility = dive.moundOpacity > 0.004 ? 'visible' : 'hidden';
      }

      if (moundLeftRef.current) {
        moundLeftRef.current.style.transform = `translate3d(${dive.moundLeftX.toFixed(2)}%, 0, 0) scale(${dive.moundScale.toFixed(4)})`;
        moundLeftRef.current.style.opacity = dive.moundOpacity.toFixed(3);
      }

      if (moundRightRef.current) {
        moundRightRef.current.style.transform = `translate3d(${dive.moundRightX.toFixed(2)}%, 0, 0) scale(${dive.moundScale.toFixed(4)})`;
        moundRightRef.current.style.opacity = dive.moundOpacity.toFixed(3);
      }

      letterRefs.current.forEach((el, idx) => {
        if (!el) return;
        const drop = dive.letterDropPcts[idx] ?? 0;
        const op = dive.letterOpacities[idx] ?? 1;
        el.style.transform = `translate3d(0, ${drop.toFixed(2)}%, 0)`;
        el.style.opacity = op.toFixed(3);
      });

      // Clean State 1 whisper bar
      if (whisperWrapRef.current) {
        whisperWrapRef.current.style.visibility = dive.whisperOpacity > 0.004 ? 'visible' : 'hidden';
        whisperWrapRef.current.style.pointerEvents = dive.h1Interactive ? 'auto' : 'none';
      }
      if (whisperInnerRef.current) {
        whisperInnerRef.current.style.transform = `translate3d(0, ${dive.whisperY.toFixed(2)}px, 0)`;
        whisperInnerRef.current.style.opacity = dive.whisperOpacity.toFixed(3);
      }

      // Section 2 Showcase UI (glide-then-settle out of the dive)
      if (s2WrapRef.current) {
        const s2Vis = dive.s2TitleOpacity > 0.004 || dive.s2CardOpacities[0] > 0.004;
        s2WrapRef.current.style.visibility = s2Vis ? 'visible' : 'hidden';
        s2WrapRef.current.style.pointerEvents = dive.s2Interactive ? 'auto' : 'none';
        s2WrapRef.current.setAttribute('aria-hidden', dive.s2Interactive ? 'false' : 'true');
        s2WrapRef.current.inert = !dive.s2Interactive;
      }

      if (s2TitleRef.current) {
        const y = reducedMotion ? 0 : dive.s2TitleY;
        s2TitleRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        s2TitleRef.current.style.opacity = dive.s2TitleOpacity.toFixed(3);
      }

      if (s2BodyRef.current) {
        const y = reducedMotion ? 0 : dive.s2BodyY;
        s2BodyRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        s2BodyRef.current.style.opacity = dive.s2BodyOpacity.toFixed(3);
      }

      if (s2ArrowRef.current) {
        const y = reducedMotion ? 0 : dive.s2ArrowY;
        s2ArrowRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        s2ArrowRef.current.style.opacity = dive.s2ArrowOpacity.toFixed(3);
      }

      s2CardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const beat = Math.min(idx, dive.s2CardOpacities.length - 1);
        const y = reducedMotion ? 0 : dive.s2CardYs[beat] ?? 0;
        const op = dive.s2CardOpacities[beat] ?? 0;
        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        el.style.opacity = op.toFixed(3);
      });
    };

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const trackEl = trackRef.current;
      const maxDiveScroll = trackEl
        ? Math.max(1, trackEl.offsetHeight - window.innerHeight)
        : Math.max(1, window.innerHeight * 1.6);

      const targetScroll = clamp(window.scrollY, 0, maxDiveScroll);
      if (!hiResLoadedRef.current && targetScroll > 0) {
        unlockHiResMedia();
      }
      const omega = reducedMotion ? 40 : 7.2;

      springRef.current = stepCriticallyDampedSpring(springRef.current, targetScroll, dt, omega);
      const P = clamp(springRef.current.value / maxDiveScroll, 0, 1);

      if (introDoneRef.current && (forceApply || Math.abs(P - lastAppliedP) > 0.0004)) {
        forceApply = false;
        lastAppliedP = P;
        applyDiveState(P);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    // Apply initial P = 0 frame cleanly when autostart/reducedMotion
    if (introDoneRef.current) {
      applyDiveState(0);
      lastAppliedP = 0;
    }

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, unlockHiResMedia]);

  const stageClass = [
    'embers-stage',
    !introStarted ? 'pre' : '',
    reducedMotion ? 'rm' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div id="cinema-dive-track" ref={trackRef} data-surface="obsidian">
      <section
        id="cinema-hero"
        ref={stageRef}
        className={stageClass}
        data-cinema-state="hero"
        data-dive-progress="0.000"
        data-hires-loaded={hiResLoaded ? 'true' : 'false'}
        aria-label="Apresentação Agência KemaLab"
      >
        {/* Layer 1: Straight-on Courtyard Hero Plate — zooms exponentially inward (2^f) */}
        <img
          ref={plateH1Ref}
          src={EMBERS_ASSETS.heroPlate}
          alt="Pátio arquitetônico escuro com portal metálico e disco incandescente da Agência KemaLab"
          className="embers-plate plate-h1"
          fetchPriority="high"
          decoding="async"
        />

        {/* Layer 2: Nested Inner Portal Plate — lazy-loaded after first scroll frame on mobile */}
        <img
          ref={plateS2Ref}
          src={hiResLoaded ? EMBERS_ASSETS.section2Plate : TRANSPARENT_PIXEL_DATA_URI}
          data-lazy-src={EMBERS_ASSETS.section2Plate}
          alt=""
          aria-hidden="true"
          className="embers-plate plate-s2"
          loading="lazy"
          decoding="async"
        />

        {/* Layer 3: Atmospheric Shade Gradient */}
        <div className="embers-shade" aria-hidden="true" />

        {/* Layer 4: Foreground Depth Box — Giant KEMALAB tucked BEHIND the two charcoal rock mounds */}
        <div className="embers-fg" ref={fgRef} aria-hidden="true">
          <div className="embers-word">
            <span className="embers-word-scale">
              {KEMALAB_WORD.map((char, idx) => (
                <span
                  key={`${char}-${idx}`}
                  ref={(el) => {
                    letterRefs.current[idx] = el;
                  }}
                  className={`embers-letter${idx >= 4 ? ' is-copper' : ''}`}
                >
                  {char}
                </span>
              ))}
            </span>
          </div>

          <img
            ref={moundLeftRef}
            src={moundsUrl}
            crossOrigin="anonymous"
            alt=""
            className="embers-mound mound-l"
          />
          <img
            ref={moundRightRef}
            src={moundsUrl}
            crossOrigin="anonymous"
            alt=""
            className="embers-mound mound-r"
          />
        </div>

        {/* Layer 5: State 1 Clean Whisper Editorial Bar (Zero text clutter) */}
        <div className="embers-h1-clean" ref={whisperWrapRef}>
          <h1 className="sr-only">Agência KemaLab — Sites Institucionais, Landing Pages, Automação e CRM</h1>
          <div className="embers-whisper-mask">
            <div className="embers-whisper-bar" ref={whisperInnerRef}>
              <p className="embers-whisper-statement">
                Sites, Automação &amp; CRM <span className="embers-serif-accent">sob medida</span>
              </p>
              <div className="embers-whisper-right">
                <span className="embers-location">São Paulo · BR</span>
                <button
                  type="button"
                  className="embers-explore-link"
                  onClick={() => {
                    unlockHiResMedia();
                    onExploreDive();
                  }}
                >
                  <span>Explorar</span>
                  <span aria-hidden="true">↓</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Layer 6: State 2 — Courtyard Showcase emerging right out of the inward zoom dive */}
        <div className="embers-s2" ref={s2WrapRef} aria-hidden="true">
          <h2 className="embers-s2-title" ref={s2TitleRef}>
            SITES &amp;
            <br />
            AUTOMAÇÃO
            <br />
            QUE VENDEM.
          </h2>

          <p className="embers-s2-body" ref={s2BodyRef}>
            Sites institucionais, landing pages de alta conversão, automação no WhatsApp e CRM
            integrado — criados em São Paulo para transformar visitas em vendas.
          </p>

          <button
            type="button"
            className="embers-s2-arrow-btn"
            ref={s2ArrowRef}
            onClick={onContinueDown}
            aria-label="Continuar para resultados e métricas"
          >
            <svg viewBox="0 0 26 26" className="embers-s2-arrow-svg" aria-hidden="true">
              <line x1="3" y1="23" x2="23" y2="3" />
              <polyline points="8 3 23 3 23 18" />
            </svg>
            <span className="embers-s2-continue-label">Resultados &amp; Processo ↓</span>
          </button>

          <div className={previousPortfolio ? 'embers-portfolio-previous' : 'embers-portfolio-gallery'}>
            {!previousPortfolio && (
              <div className="embers-portfolio-toolbar">
                <p><strong>Portfólio</strong><span>{showcaseCases.length} projetos</span></p>
                <div className="embers-portfolio-controls">
                  <button type="button" aria-label="Projetos anteriores" disabled={galleryEdges.start} onClick={() => slideGallery(-1)}>‹</button>
                  <button type="button" aria-label="Próximos projetos" disabled={galleryEdges.end} onClick={() => slideGallery(1)}>›</button>
                </div>
              </div>
            )}
          <div
            className={`embers-s2-cards${previousPortfolio ? '' : ' embers-s2-cards--scroll'}`}
            role="group"
            aria-label="Projetos da Agência KemaLab"
            ref={showcaseRef}
            onScroll={previousPortfolio ? undefined : updateGalleryEdges}
          >
            {showcaseCases.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                ref={(el) => {
                  s2CardRefs.current[idx] = el;
                }}
                className="embers-card"
                onClick={() => onOpenCase(item)}
                aria-label={`Abrir detalhes de ${item.title}`}
              >
                <span
                  className="embers-card-img"
                  data-lazy-src={item.image}
                  style={hiResLoaded ? { backgroundImage: `url(${item.image})` } : undefined}
                />
                <span className="embers-card-grad" aria-hidden="true" />
                <span className="embers-card-meta">
                  <span className="embers-card-kicker">{item.category}</span>
                  <span className="embers-card-label">{item.title}</span>
                  <span className="embers-card-metric">{item.metric}</span>
                </span>
              </button>
            ))}
          </div>
          </div>
        </div>
      </section>
    </div>
  );
}
