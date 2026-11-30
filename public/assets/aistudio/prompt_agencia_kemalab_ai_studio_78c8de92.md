# Agência KemaLab — Master Recreation Prompt (Google AI Studio)

Build a single-file, Awwwards-grade, scroll-choreographed cinematic agency website for **Agência KemaLab** (a digital engineering agency in São Paulo, Brazil specializing in high-conversion websites, custom SaaS web apps, and AI/WhatsApp automation).

No CSS frameworks (no Tailwind, no Bootstrap), no generic rounded SaaS cards, no clutter, no stock clichés. All styling lives in one `<style>` block and all choreography lives in one `<script>` at the end of `<body>`. Every visible layer lives inside a fixed full-viewport stage (`#stage`), driven by a critically damped spring following a `520vh` empty `#track` spacer. Everything is scroll-linked and reverses cleanly when scrolling back up.

---

## 1. Brand Identity, Assets & Real Contacts

Replace the local filenames below with your own uploaded files in Google AI Studio (or place them in `/assets/` when deploying to Vercel):

| Role | Filename / Asset | Notes |
|---|---|---|
| Brand Logo | `assets/kemalab-logo.png` | Transparent PNG of the minimalist `kemalab` wordmark (`kema` in white `#FFFFFF`, `lab` + two 4-point sparkles in champagne gold `#D3B38A`). Automatically inverted (`filter: invert(1) contrast(1.2)`) when the header sits over the light alabaster panel. |
| Hero Background Video | `assets/hero-bg.mp4` | 16:9, muted, loop, playsinline, no audio. Sculptural 3D liquid glass & brushed champagne gold ribbons floating on deep obsidian `#010101`, weighted to the right with clean dark negative space on the left. |
| Hero Video Poster | `assets/hero-poster.jpg` | First-frame 16:9 fallback image of the Hero sculpture. |
| Strata 3D Video (Chapter 3) | `assets/strata-3d.mp4` | 16:9, muted, loop, playsinline, no audio. Three translucent smoked-glass isometric plates stacked vertically on `#0A0B0E` with glowing champagne gold data lines pulsing between layers. |
| Portfolio Case 1 (K Fit) | `assets/case-kfit.jpg` | Dark studio mockup of matte black laptop + two smartphones showing K Fit dark-mode UI. |
| Portfolio Case 2 (Clínica Aurum) | `assets/case-aurum.jpg` | Luxury aesthetic dental clinic web presentation in dark & warm gold. |
| Portfolio Case 3 (Studio Atlas) | `assets/case-atlas.jpg` | Minimalist architectural web showcase in dark obsidian & fine gold grid lines. |
| Portfolio Case 4 (VeloFlow IA) | `assets/case-veloflow.jpg` | 3D isometric glass layers representing WhatsApp AI & n8n automation. |

**Real Business Contacts (wire into every CTA & footer):**
- **Agency Name:** Agência KemaLab
- **Location:** São Paulo, SP — Atendimento para todo o Brasil
- **WhatsApp:** `(11) 96652-4658` → `https://wa.me/5511966524658?text=...`
- **Email:** `contato.kemalab@gmail.com`

---

## 2. Fonts & Design Tokens

Load via Google Fonts (`preconnect` + stylesheet):
`https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,300..600&family=Instrument+Serif:ital@0;1&family=Inter:wght@100;300;400;500;600&display=swap`

- **Display & Giant Wordmark:** `"Archivo"`, sans-serif (`font-stretch: 100%–125%`, weights `300`, `400`, `600`).
- **Editorial Italic Accents & Menu Links:** `"Instrument Serif"`, Georgia, serif (`400`, normal & italic).
- **UI, Nav, Body & Light Display:** `"Inter"`, sans-serif (`100`, `300`, `400`, `500`, `600`).

**CSS Custom Properties (`:root`):**
```css
--obsidian: #080809;
--obsidian-2: #121110;
--paper: #F2ECE4;
--ink: #141210;
--light: #EDE7DF;
--gold: #D3B38A;
--gold-soft: rgba(211, 179, 138, 0.42);
--line-dark: rgba(237, 231, 223, 0.16);
--line-light: rgba(20, 18, 16, 0.14);
--ease-out: cubic-bezier(.16, 1, .3, 1);
--ease-film: cubic-bezier(.88, .08, .48, .84);
--pad: clamp(18px, 2.5vw, 38px);
```

- Universal reset: `margin: 0; padding: 0; box-sizing: border-box;`
- `html, body`: `background: var(--obsidian); color: var(--light); -webkit-font-smoothing: antialiased; overscroll-behavior: none; overflow-x: hidden;`
- `body.locked`: `overflow: hidden; height: 100vh; height: 100dvh;` (unlocked once the opening animation finishes).

---

## 3. Page Layers & DOM Structure (Back to Front)

1. **`#cursor`**: Fixed `10×10px` champagne gold dot (`mix-blend-mode: difference`, `z-index: 300`, `pointer-events: none`) that expands smoothly to `38×38px` when hovering any `a`, `button`, or `.p-tile`. Hidden on `(hover: none)` and `(pointer: coarse)`.
2. **`#progress-rail`**: Fixed right-edge vertical hairline (`right: 12px; top: 50%; transform: translateY(-50%); width: 2px; height: 96px; z-index: 85`) with inner `#progress-fill` driven by normalized scroll `P` (`0% → 100%`). Hidden below `900px`.
3. **`header#nav`** (`z-index: 80`, fixed top, `height: 74px`, `1px` bottom hairline at `0.16` opacity):
   - Left: `.nav-logo` button with `assets/kemalab-logo.png` (`height: 24px`), jumps to `P = 0`.
   - Center: uppercase links (`PORTFÓLIO` → `0.33`, `ENGENHARIA` → `0.64`, `DIAGNÓSTICO` → `0.96`), `11.5px`, `letter-spacing: 0.16em`, `font-weight: 500`.
   - Right: `#menu-btn` (`MENU` + two `1.5px` horizontal bars that morph into an `X` on `.menu-open`, min touch target `44px`).
   - Theme inversion: starts dark ink on cream loader, switches to `.is-light` (`#EDE7DF`) on obsidian chapters, and automatically toggles `.is-dark` (`#141210`) while the alabaster panel covers the top (`0.22 < P < 0.49`).
4. **`#menu-overlay`** (`z-index: 75`): Fullscreen dark blur overlay (`rgba(8,8,9,0.96)`, `backdrop-filter: blur(18px)`) with giant `Instrument Serif` chapter links (`01 — Início`, `02 — Portfólio & Cases`, `03 — Engenharia SaaS & IA`, `04 — Solicitar Diagnóstico`) and direct WhatsApp + email footer.
5. **`#track`**: Empty div, `height: 520vh; pointer-events: none;`. Drives native scroll.
6. **`main#stage`** (`position: fixed; inset: 0; overflow: hidden; background: var(--paper); z-index: 1`), holding:
   - **Loader Ambient (`z-index: 2–3`):** `#loader-glow` radial champagne glow behind the initial video tile + `#loader-meta` (`AGÊNCIA KEMALAB • SÃO PAULO` + `140×1px` animated hairline bar).
   - **Chapter 1 — Hero Cinema (`z-index: 5–10`):**
     - `#hero-vid-wrap`: Fullscreen `assets/hero-bg.mp4` (`object-fit: cover; opacity: 0.88`) with directional dark gradient vignette (`::after`) for crisp legibility on the left. Starts clipped as a centered portrait/cinematic tile (`clip-path: inset(26% 39% 26% 39% round 8px)` on desktop; `28% 22%` on mobile).
     - `#giant-word` (`z-index: 7`): Edge-to-edge giant `"KEMALAB"` in `Archivo` (`font-stretch: 125%; font-weight: 600; font-size: clamp(72px, 19.2vw, 310px); letter-spacing: -0.04em; color: rgba(237,231,223,0.13)`), split into per-letter `<span>` elements rising with staggered `0.06s` delays.
     - `#hero-ui` (`z-index: 10`):
       - Top-left masked `<h1>`: `"SITES, SAAS E AUTOMAÇÃO COM precisão QUE FECHA CLIENTES."` (`precisão` in italic `Instrument Serif` champagne gold `#D3B38A`), revealed via vertical slide out of `overflow: hidden`.
       - Top-right concise deck (`max-width: 260px`) + hairline `"SOLICITAR DIAGNÓSTICO →"` button jumping to `P = 0.96`.
       - Bottom 4 numbered editorial captions separated by `1px` top hairline (`01 Sites de Conversão / Entrega ágil em 7 dias`, `02 Produtos SaaS / React, Lovable & Supabase`, `03 Automação & IA / Atendimento 24h no WhatsApp`, `04 Google & Autoridade / SEO local pronto para ranquear`). Clicking any caption smoothly scrolls to its chapter.
   - **Chapter 2 — Rising Alabaster Panel & Morphing Portfolio (`#panel`, `z-index: 25`):**
     - Warm alabaster `#F2ECE4` panel (`height: 92vh; border-radius: 28px 28px 0 0; box-shadow: 0 -24px 80px rgba(0,0,0,0.45)`), rising from `102vh` to `8vh` and exiting upward into Chapter 3.
     - Header row: `NOSSO PORTFÓLIO` (`NOSSO` in Inter 100 + `PORTFÓLIO` in Inter 600, `clamp(34px, 5.4vw, 84px)`), concise editorial copy, and minimal pill pair switcher (`K Fit + Aurum` / `Studio Atlas + VeloFlow`).
     - Asymmetric 3-piece editorial grid:
       - `#tile-left` (large left column, spanning 2 rows): starts tilted `-9deg` and straightens to `0deg` with trailing spring inertia (`trail = 1 - (1 - 0.14)^(dt*60)`). Clicking opens `#lightbox`.
       - `#tile-dark` (top-right obsidian `#161412` manifesto block): slides in from `+90px` right as the grid settles; `Instrument Serif` headline *"Por que marcas escolhem a KemaLab?"*, concise copy, and `"AGENDAR DIAGNÓSTICO →"` footer link.
       - `#tile-right` (bottom-right tile): starts tilted `+9deg` and straightens to `0deg` with trailing spring inertia. Clicking opens `#lightbox`.
   - **Chapter 3 — 3D Strata Engineering (`#strata-scene`, `z-index: 35`):**
     - Deep obsidian `#080809` split layout (`1.15fr 0.85fr`):
       - Left: `16/10` framed `assets/strata-3d.mp4` (`border: 1px solid var(--line-dark); border-radius: 18px`) that subtly scales (`1.00 → 1.07 → 1.13`) per active layer.
       - Right: 3 circular step indicators (`01`, `02`, `03`), kicker, uppercase `Archivo` title with **scramble/decode character animation** (random `A–Z, 0–9` resolving left to right over 16 frames × 28ms), body copy, and 2 hairline metrics.
       - Steps (driven automatically by scroll across `P = 0.56 → 0.80`, or manually by clicking `01 / 02 / 03`):
         1. `01 — CAMADA DE INTERFACE` / `DESIGN EDITORIAL & CONVERSÃO` (`Até 7 dias` • `SEO Técnico`)
         2. `02 — CAMADA DE PRODUTO SAAS` / `ENGENHARIA ESCALÁVEL EM REACT` (`Stack Moderna` • `Mobile-First`)
         3. `03 — CAMADA DE AUTOMAÇÃO & IA` / `ATENDIMENTO INTELIGENTE 24H` (`Resposta < 10s` • `n8n + CRM`)
   - **Chapter 4 — Closing Studio & Direct WhatsApp Diagnostic (`#contact-scene`, `z-index: 45`):**
     - Deep obsidian `#0A0908` two-column studio layout:
       - Left: editorial headline *"VAMOS CONSTRUIR SUA PRÓXIMA vitrine DIGITAL."* + 4-step hairline delivery strip (`01 Diagnóstico comercial`, `02 Direção de arte & copy`, `03 Engenharia & IA`, `04 Deploy & Google`).
       - Right: minimalist scope pill selector (`Site de Conversão`, `Produto SaaS`, `Automação & IA`), underline-only inputs (`Seu nome`, `Sua empresa ou segmento`), and champagne-gold CTA `"INICIAR NO WHATSAPP →"` that constructs a clean pre-filled URL to `https://wa.me/5511966524658?text=...`.
       - Bottom hairline footer: `© 2026 Agência KemaLab — São Paulo, SP`, clickable WhatsApp `(11) 96652-4658`, click-to-copy email `contato.kemalab@gmail.com` (with in-page toast, never `alert()`), and `Topo ↑` jump button.
7. **`#lightbox`** (`z-index: 120`): Fullscreen dark blur modal displaying the clicked portfolio case's full mockup, category, summary, technical architecture (`Arquitetura & Entrega`), `ESC` / backdrop close, and pre-filled WhatsApp CTA `"Quero um projeto assim ↗"`.

---

## 4. Intro & Spring-Smoothed Scroll Choreography (Single `rAF` Loop)

### Opening Animation (runs once on `canplay` or 700ms failsafe)
- `0.00s → 0.52s`: Warm alabaster screen, centered clipped Hero video playing inside its champagne glow, loading hairline fills to `100%`.
- `0.52s → 1.44s`: `clip-path: inset(...)` expands smoothly with cubic S-curve to full-bleed `0% 0% 0% 0% round 0px`; loader glow and caption fade out; header switches to `.is-light` at `grow > 0.55`.
- `1.25s`: Add `body.revealed` to trigger masked vertical reveals on the Hero headline, side copy, giant `KEMALAB` letters, and 4 bottom captions.
- `1.52s`: Remove `body.locked` so scrolling begins cleanly.

### Critically Damped Spring Scroll (`ω = 6.4`, or `40` under `prefers-reduced-motion`)
On every animation frame, update `currentScroll` toward `window.scrollY` with zero overshoot, compute normalized progress `P = clamp(currentScroll / maxScroll, 0, 1)`, and map:
- `0.01 → 0.22`: Hero UI translates upward (`-110px`), fades out, and applies subtle optical blur (`0 → 7px`); giant `KEMALAB` parallax-drifts (`-65px`).
- `0.04 → 0.28`: Alabaster `#panel` rises from `102vh` to `8vh` (`easeOutCubic`).
- `0.14 → 0.30`: Portfolio tiles straighten from `-9deg / +9deg` to `0deg` with trailing inertia while `#tile-dark` slides in from `+90px`.
- `0.44 → 0.55`: `#panel` exits upward (`-104vh`) as `#strata-scene` fades and glides in (`0.46 → 0.56`).
- `0.56 → 0.80`: Scroll drives Strata steps `01 → 02 → 03` with scramble/decode title transitions.
- `0.79 → 0.93`: `#strata-scene` exits as `#contact-scene` rises cleanly into place.

---

## 5. Responsive & Accessibility Requirements
- Breakpoints at `≤ 900px` (stacked grid, mobile menu drawer, disable desktop tile tilt) and `≤ 520px` (compact bottom captions, clean tap targets ≥ `44px`, zero horizontal overflow).
- `prefers-reduced-motion: reduce`: skip intro expansion, jump directly to revealed state, disable scramble animation, stiffen spring (`ω = 40`).
- Every link, tab, step button, modal close, email copy button, and WhatsApp CTA must work with zero dead controls and zero console errors.
