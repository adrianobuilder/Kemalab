// Núcleo: GSAP, ScrollTrigger, Lenis, flags e o estado "pronto" para a gravação.
const { gsap, ScrollTrigger, SplitText, Lenis } = window;
gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };
export const params = new URLSearchParams(location.search);
export const gravando = params.has("gravar");
export const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const mouseFino = matchMedia("(hover: hover) and (pointer: fine)").matches;

const raiz = document.documentElement;
raiz.classList.add("js");
if (gravando) raiz.classList.add("gravando");

// rolagem suave
export let lenis = null;
if (!reduz) {
  lenis = new Lenis({ lerp: 0.095, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
window.lenis = lenis;

export function rolarPara(alvo, opcoes = {}) {
  const el = typeof alvo === "string" ? document.querySelector(alvo) : alvo;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4), ...opcoes });
  else el.scrollIntoView({ behavior: reduz ? "auto" : "smooth" });
}

// âncoras internas passam pelo Lenis
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href");
  if (id.length < 2) return;
  const alvo = document.querySelector(id);
  if (!alvo) return;
  e.preventDefault();
  rolarPara(alvo);
  history.replaceState(null, "", id);
});

// "pronto" para a gravação de reserva: vídeo da abertura + maquete 3D
const estado = { video: false, tres: false };
export function marcarPronto(chave) {
  estado[chave] = true;
  if (estado.video && estado.tres && !window.__pronto) {
    window.__pronto = true;
    document.dispatchEvent(new CustomEvent("pronto"));
  }
}
window.__pronto = false;

// pausa animações em aba escondida
document.addEventListener("visibilitychange", () => document.body.classList.toggle("pausado", document.hidden));

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const smooth = (p, e0, e1) => { const t = clamp((p - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
export function rng(semente) { let s = semente >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
