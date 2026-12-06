// Entrada: liga cada parte da página. A maquete 3D carrega depois que a abertura está de pé.
import "./nucleo.js";
import { iniciarAbertura } from "./abertura.js";
import { iniciarEfeitos } from "./efeitos.js";
import { iniciarSecoes } from "./secoes.js";
import { marcarPronto } from "./nucleo.js";

iniciarEfeitos();
iniciarAbertura();
iniciarSecoes();

let tresIniciado = false;
function iniciarTres() {
  if (tresIniciado) return;
  tresIniciado = true;
  import("./planta3d.js")
    .then((m) => m.iniciarPlanta())
    .catch((err) => {
      console.warn("Maquete 3D indisponível:", err);
      document.querySelector("[data-carregando]")?.replaceChildren("A maquete 3D não abriu neste navegador.");
      marcarPronto("tres");
    });
}
// começa quando a página assentou, ou antes se a pessoa já estiver chegando perto
addEventListener("load", () => setTimeout(iniciarTres, 600), { once: true });
const sec = document.getElementById("planta");
if (sec) new IntersectionObserver((ent, obs) => { if (ent.some((e) => e.isIntersecting)) { iniciarTres(); obs.disconnect(); } }, { rootMargin: "1200px 0px" }).observe(sec);
