import type { RefObject } from 'react';
import { BRAND_ASSETS } from '../data/kemalabData';

interface HeroChapterProps {
  loaderGlowRef: RefObject<HTMLDivElement | null>;
  loaderMetaRef: RefObject<HTMLDivElement | null>;
  loaderBarFillRef: RefObject<HTMLDivElement | null>;
  heroVidWrapRef: RefObject<HTMLDivElement | null>;
  heroMediaLayerRef: RefObject<HTMLDivElement | null>;
  giantWordRef: RefObject<HTMLDivElement | null>;
  heroUiRef: RefObject<HTMLDivElement | null>;
  onNavigate: (target: string) => void;
  onMediaReady: () => void;
}

const MONUMENTAL_LETTERS = [
  { char: 'K', accent: false },
  { char: 'E', accent: false },
  { char: 'M', accent: false },
  { char: 'A', accent: false },
  { char: 'L', accent: true },
  { char: 'A', accent: true },
  { char: 'B', accent: true },
];

export function HeroChapter({
  loaderGlowRef,
  loaderMetaRef,
  loaderBarFillRef,
  heroVidWrapRef,
  heroMediaLayerRef,
  giantWordRef,
  heroUiRef,
  onNavigate,
  onMediaReady,
}: HeroChapterProps) {
  return (
    <>
      <div id="loader-glow" ref={loaderGlowRef} aria-hidden="true" />
      <div id="loader-meta" ref={loaderMetaRef} aria-hidden="true">
        <span className="loader-label">AGÊNCIA KEMALAB • SÃO PAULO</span>
        <span className="loader-bar-track">
          <span id="loader-bar-fill" ref={loaderBarFillRef} />
        </span>
      </div>

      <div id="hero-vid-wrap" ref={heroVidWrapRef}>
        <div className="hero-media-layer" ref={heroMediaLayerRef}>
          <img
            src={BRAND_ASSETS.heroSculpture}
            alt="Escultura 3D em vidro líquido fumê e fitas douradas champagne da Agência KemaLab"
            className="hero-sculpture-img"
            referrerPolicy="no-referrer"
            onLoad={onMediaReady}
          />
          <div className="hero-ambient-sheen" aria-hidden="true" />
        </div>
      </div>

      <section id="hero-ui" ref={heroUiRef} aria-label="Apresentação Agência KemaLab">
        <div className="hero-editorial-band">
          <p className="hero-whisper-statement">
            Sites, Automação &amp; CRM{' '}
            <span className="hero-serif-accent">sob medida</span>
          </p>

          <div className="hero-whisper-right">
            <span className="hero-location-note">São Paulo · BR</span>
            <button
              type="button"
              className="hero-editorial-trigger"
              onClick={() => onNavigate('#diagnostico')}
            >
              <span>Iniciar projeto</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>

        <h1 id="giant-word" ref={giantWordRef} className="monumental-wordmark">
          <span className="sr-only">Agência KemaLab — Sites Institucionais, Landing Pages, Automação e CRM</span>
          <span className="giant-word-inner" aria-hidden="true">
            {MONUMENTAL_LETTERS.map((item, idx) => (
              <span
                key={`${item.char}-${idx}`}
                className={`giant-letter${item.accent ? ' is-gold' : ''}`}
                style={{ transitionDelay: `${0.055 * idx}s` }}
              >
                {item.char}
              </span>
            ))}
          </span>
        </h1>
      </section>
    </>
  );
}
