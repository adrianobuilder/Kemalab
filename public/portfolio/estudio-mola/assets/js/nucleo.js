// Núcleo do Estúdio Mola: GSAP + ScrollTrigger + rolagem suave (Lenis) e os ganchos da gravação.
// Todo módulo importa daqui: import { Mola } from "./nucleo.js";

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger, window.SplitText, window.CustomEase);

const raiz = document.documentElement;
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
const toque = matchMedia("(pointer: coarse)").matches;
const gravando = /[?&]gravar=1/.test(location.search);

// Rolagem suave ligada ao ScrollTrigger
let lenis = null;
if (!reduz && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
window.lenis = lenis; // gancho da gravação de reserva

// Links do menu: rolagem suave com duração que cresce com a distância (1,2 s a 2,8 s).
function rolarPara(alvo, opcoes = {}) {
  const el = typeof alvo === "string" ? document.querySelector(alvo) : alvo;
  if (!el) return;
  if (lenis) {
    const base = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
    const destino = base.getBoundingClientRect().top + scrollY + (opcoes.offset || 0);
    const duracao = Math.min(2.8, Math.max(1.2, Math.abs(destino - scrollY) / 3800));
    lenis.scrollTo(destino, { duration: duracao, easing: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2), ...opcoes, offset: 0 });
  } else el.scrollIntoView({ behavior: reduz ? "auto" : "smooth" });
}

// Pulo: quando a posição muda muito de uma vez (scrollTo imediato, âncora, recarregar no meio),
// avisa os módulos para mostrarem a seção já pronta, sem esperar a próxima rolagem.
let ultimoY = scrollY, pendente = false;
function conferirPulo() {
  const y = lenis ? lenis.scroll : scrollY;
  if (Math.abs(y - ultimoY) > innerHeight * 0.9 && !pendente) {
    pendente = true;
    requestAnimationFrame(() => {
      ScrollTrigger.update();
      document.dispatchEvent(new CustomEvent("mola:pulo"));
      requestAnimationFrame(() => { document.dispatchEvent(new CustomEvent("mola:pulo")); pendente = false; });
    });
  }
  ultimoY = y;
}
if (lenis) lenis.on("scroll", conferirPulo);
addEventListener("scroll", conferirPulo, { passive: true });
addEventListener("load", () => { if (scrollY > innerHeight * 0.5) document.dispatchEvent(new CustomEvent("mola:pulo")); });

// "Pronto" para a gravação: abertura (vídeo carregado, falhou ou estática) + coluna (primeiro quadro desenhado).
const prontos = { abertura: false, coluna: false };
function marcarPronto(nome) {
  if (prontos[nome]) return;
  prontos[nome] = true;
  if (Object.values(prontos).every(Boolean)) {
    window.__pronto = true;
    document.dispatchEvent(new CustomEvent("mola:pronto"));
  }
}
// rede de segurança: nada trava o gancho para sempre
setTimeout(() => { Object.keys(prontos).forEach(marcarPronto); }, 15000);

// Aviso curto (os botões de WhatsApp são de demonstração)
let avisoTempo = 0;
function avisar(texto) {
  const el = document.querySelector(".aviso");
  if (!el) return;
  el.hidden = false;
  el.textContent = texto;
  el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
  clearTimeout(avisoTempo);
  avisoTempo = setTimeout(() => { el.hidden = true; }, 4200);
}

export const Mola = { gsap, ScrollTrigger, lenis, reduz, toque, gravando, raiz, rolarPara, marcarPronto, avisar };
window.Mola = Mola;

// Recalcula posições quando fontes e imagens mudam as alturas
function recalcular() { ScrollTrigger.sort(); ScrollTrigger.refresh(); }
document.fonts?.ready.then(recalcular);
addEventListener("load", recalcular);
let esperaFonte = 0;
document.fonts?.addEventListener?.("loadingdone", () => { clearTimeout(esperaFonte); esperaFonte = setTimeout(recalcular, 150); });

// pausa as animações em CSS com a aba escondida
document.addEventListener("visibilitychange", () => document.body.classList.toggle("pausado", document.hidden));
