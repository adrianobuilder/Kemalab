// Abertura: foto da clínica em tela cheia (pré-carregada) e título que entra por linha, com máscara.
// A linha do dia aparece pela primeira vez grande, na seção A diferença, onde tem explicação.
import { Nutri } from "./nucleo.js";
import { DADOS } from "./dados.js";

const { gsap, reduz, marcarPronto } = Nutri;

document.querySelectorAll("[data-dado]").forEach((el) => { const v = DADOS[el.dataset.dado]; if (typeof v === "string") el.textContent = v; });
document.title = `${DADOS.nome} · ${DADOS.profissao}`;

const secao = document.getElementById("topo");
const texto = secao.querySelector(".abertura__texto");
const titulo = secao.querySelector(".abertura__titulo");
const img = secao.querySelector(".abertura__foto");

// troca de foto a um nome de arquivo de distância (dados.js)
if (DADOS.fotoAbertura && !img.getAttribute("src").includes(DADOS.fotoAbertura)) {
  const f = DADOS.fotoAbertura;
  img.srcset = `assets/img/${f}-1600.webp 1600w, assets/img/${f}-2400.webp 2400w`;
  img.src = `assets/img/${f}-1600.webp`;
}
if (DADOS.foco) secao.style.setProperty("--foco", DADOS.foco);
if (DADOS.focoCel) secao.style.setProperty("--foco-cel", DADOS.focoCel);

let divisao = null, tl = null;
function entrar() {
  tl?.progress(1).kill();
  const partes = [...texto.children];
  gsap.set(partes, { autoAlpha: 1 });
  if (reduz) return;
  if (divisao) { divisao.revert(); divisao = null; }
  if (window.SplitText) divisao = new window.SplitText(titulo, { type: "lines", linesClass: "linha-titulo", mask: "lines" });
  const linhas = divisao ? divisao.lines : [titulo];
  tl = gsap.timeline({ onComplete: () => { divisao?.revert(); divisao = null; } })
    .fromTo(texto.querySelector(".abertura__rotulo"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, 0.1)
    .fromTo(linhas, { yPercent: 105 }, { yPercent: 0, duration: 1, ease: "power3.out", stagger: 0.1 }, 0.18)
    .fromTo([texto.querySelector(".abertura__apoio"), texto.querySelector(".abertura__botoes"), texto.querySelector(".abertura__registro")], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 }, 0.6);
}

async function iniciar() {
  try { await document.fonts.ready; } catch (_) {}
  entrar();
  window.__abertura = { entrar };
  try { await img.decode(); } catch (_) {}
  marcarPronto("abertura");
}
iniciar();
