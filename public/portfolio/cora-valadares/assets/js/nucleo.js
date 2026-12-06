// Núcleo da página da nutricionista: GSAP + ScrollTrigger + rolagem suave (Lenis) e os ganchos da gravação.
// Todo módulo importa daqui: import { Nutri } from "./nucleo.js";

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger, window.SplitText);

const raiz = document.documentElement;
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
const toque = matchMedia("(hover: none), (pointer: coarse)").matches;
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

const curva = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Rolagem até um elemento (ou posição) com duração que cresce com a distância (1,2 s a 2,8 s).
function rolarPara(alvo, opcoes = {}) {
  let destino;
  if (typeof alvo === "number") destino = alvo;
  else {
    const el = typeof alvo === "string" ? document.querySelector(alvo) : alvo;
    if (!el) return;
    const base = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
    destino = base.getBoundingClientRect().top + (lenis ? lenis.scroll : scrollY);
  }
  destino += opcoes.offset || 0;
  if (lenis) {
    const duracao = opcoes.duration ?? Math.min(2.8, Math.max(1.2, Math.abs(destino - lenis.scroll) / 3800));
    lenis.scrollTo(destino, { duration: duracao, easing: curva, immediate: !!opcoes.immediate, force: true });
  } else scrollTo({ top: destino, behavior: reduz || opcoes.immediate ? "auto" : "smooth" });
}

// Pulo: quando a posição muda muito de uma vez, avisa os módulos para mostrarem a seção pronta.
let ultimoY = scrollY, pendente = false;
function conferirPulo() {
  const y = lenis ? lenis.scroll : scrollY;
  if (Math.abs(y - ultimoY) > innerHeight * 0.9 && !pendente) {
    pendente = true;
    requestAnimationFrame(() => {
      ScrollTrigger.update();
      document.dispatchEvent(new CustomEvent("nutri:pulo"));
      requestAnimationFrame(() => { document.dispatchEvent(new CustomEvent("nutri:pulo")); pendente = false; });
    });
  }
  ultimoY = y;
}
if (lenis) lenis.on("scroll", conferirPulo);
addEventListener("scroll", conferirPulo, { passive: true });
addEventListener("load", () => { if (scrollY > innerHeight * 0.5) document.dispatchEvent(new CustomEvent("nutri:pulo")); });

// "Pronto" para a gravação: fontes prontas, foto da abertura decodificada e réguas montadas.
const prontos = { abertura: false, diferenca: false, rotinas: false, processo: false, secoes: false };
function marcarPronto(nome) {
  if (prontos[nome]) return;
  prontos[nome] = true;
  if (Object.values(prontos).every(Boolean)) {
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      window.__pronto = true;
      document.dispatchEvent(new CustomEvent("nutri:pronto"));
    });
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

// Entrada padrão: 16 px com fade
function entrada(els, extra = {}) {
  return gsap.fromTo(els, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08, overwrite: "auto", ...extra });
}

export const Nutri = { gsap, ScrollTrigger, lenis, reduz, toque, gravando, raiz, rolarPara, marcarPronto, avisar, entrada };
window.Nutri = Nutri;

// Recalcula posições quando fontes e imagens mudam as alturas
function recalcular() { ScrollTrigger.sort(); ScrollTrigger.refresh(); }
document.fonts?.ready.then(recalcular);
addEventListener("load", recalcular);
let esperaFonte = 0;
document.fonts?.addEventListener?.("loadingdone", () => { clearTimeout(esperaFonte); esperaFonte = setTimeout(recalcular, 150); });

// pausa as animações em CSS com a aba escondida
document.addEventListener("visibilitychange", () => document.body.classList.toggle("pausado", document.hidden));
