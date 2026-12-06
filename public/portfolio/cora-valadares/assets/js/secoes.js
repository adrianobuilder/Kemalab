// Entradas das seções: títulos por linha com máscara, fotos que se revelam por máscara,
// números que rolam dígito por dígito e fade de 16 px só no texto corrido.
// Também: perguntas que abrem com altura e opacidade, formulário de demonstração e links do menu.
import { Nutri } from "./nucleo.js";
import { prepararEntrada } from "./rolo.js";

const { gsap, ScrollTrigger, reduz, avisar, marcarPronto, entrada } = Nutri;

if (!reduz) {
  /* ------------------------------------------------------------------ títulos h2: linha por linha, com máscara */
  const titulos = [...document.querySelectorAll("h2[data-linhas]")];
  gsap.set(titulos, { autoAlpha: 0 });
  const prepararTitulos = () => titulos.forEach((h) => {
    if (!window.SplitText) { ScrollTrigger.create({ trigger: h, start: "top 88%", once: true, onEnter: () => entrada(h) }); return; }
    let feito = false;
    window.SplitText.create(h, {
      type: "lines", mask: "lines", linesClass: "linha-mascara", autoSplit: true,
      onSplit(self) {
        gsap.set(h, { autoAlpha: 1 });
        if (feito) return;
        gsap.set(self.lines, { yPercent: 105 });
        return gsap.to(self.lines, {
          yPercent: 0, duration: 0.9, ease: "power3.out", stagger: 0.09,
          scrollTrigger: { trigger: h, start: "top 88%", once: true },
          onComplete: () => { feito = true; }
        });
      }
    });
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { prepararTitulos(); ScrollTrigger.refresh(); });

  /* ------------------------------------------------------------------ fotos: revelação por máscara, sem passar do ponto */
  document.querySelectorAll("[data-revela]").forEach((fig) => {
    const img = fig.querySelector("img");
    gsap.set(fig, { clipPath: "inset(100% 0% 0% 0% round 16px)" });
    gsap.set(img, { scale: 1.06 });
    ScrollTrigger.create({
      trigger: fig, start: "top 85%", once: true,
      onEnter: () => {
        gsap.to(fig, { clipPath: "inset(0% 0% 0% 0% round 16px)", duration: 0.9, ease: "power3.out" });
        gsap.to(img, { scale: 1, duration: 0.9, ease: "power3.out" });
      }
    });
  });

  /* ------------------------------------------------------------------ números das receitas: dígitos que rolam */
  document.querySelectorAll(".receita").forEach((card, i) => {
    const digitos = [...card.querySelectorAll("[data-rola]")].map((dd) => prepararEntrada(dd));
    const textos = [...card.querySelectorAll(".receita__quando, .titulo-cartao, .receita__texto, .fichas dt")];
    gsap.set(digitos.flat(), { yPercent: 105 });
    gsap.set(textos, { autoAlpha: 0, y: 16 });
    ScrollTrigger.create({
      trigger: card, start: "top 80%", once: true,
      onEnter: () => {
        entrada(textos, { delay: 0.25 + i * 0.08, stagger: 0.06 });
        digitos.forEach((d, n) => gsap.to(d, { yPercent: 0, duration: 0.5, ease: "power3.out", stagger: 0.03, delay: 0.55 + i * 0.08 + n * 0.08 }));
      }
    });
  });

  /* ------------------------------------------------------------------ texto corrido: 16 px com fade */
  const padrao = [
    "#receitas .cabeca .rotulo", "#receitas .cabeca__dir",
    ".sobre__texto > :not(h2)", "#duvidas .cabeca > :not(h2)", ".duvidas__lista details",
    ".contato__texto > :not(h2)"
  ].join(", ");
  const els = [...document.querySelectorAll(padrao)];
  gsap.set(els, { autoAlpha: 0, y: 16 });
  ScrollTrigger.batch(els, { start: "top 88%", once: true, onEnter: (lote) => entrada(lote, { stagger: lote.length > 6 ? 0.05 : 0.08 }) });

  // formulário: bloco grande, 0,8 s
  const form = document.querySelector(".contato__form");
  gsap.set(form, { autoAlpha: 0, y: 24 });
  ScrollTrigger.create({ trigger: form, start: "top 85%", once: true, onEnter: () => entrada(form, { duration: 0.8 }) });

  // pulo direto: tudo que já passou aparece pronto
  const pronto = (lista, v) => { if (lista.length) gsap.set(lista, v); };
  document.addEventListener("nutri:pulo", () => {
    document.querySelectorAll("#receitas, #sobre, #duvidas, #contato").forEach((s) => {
      if (s.getBoundingClientRect().top >= innerHeight) return;
      pronto(s.querySelectorAll(".cabeca .rotulo, .cabeca__dir, .sobre__texto > :not(h2), .cabeca > :not(h2), .duvidas__lista details, .contato__texto > :not(h2), .contato__form, .receita__quando, .titulo-cartao, .receita__texto, .fichas dt"), { autoAlpha: 1, y: 0 });
      pronto(s.querySelectorAll("[data-revela]"), { clipPath: "inset(0% 0% 0% 0% round 16px)" });
      pronto(s.querySelectorAll("[data-revela] img"), { scale: 1 });
      pronto(s.querySelectorAll("[data-rola] .rolo__col > span"), { yPercent: 0 });
      pronto(s.querySelectorAll("h2[data-linhas], h2[data-linhas] .linha-mascara"), { autoAlpha: 1, yPercent: 0 });
    });
  });
}

/* ------------------------------------------------------------------ dúvidas: abre com altura e opacidade */
document.querySelectorAll(".duvidas__lista details").forEach((d) => {
  const sum = d.querySelector("summary");
  const resp = d.querySelector(".resposta");
  let tw = null;
  sum.addEventListener("click", (e) => {
    e.preventDefault();
    tw?.kill();
    if (!d.open || !d.classList.contains("is-aberta")) {
      d.open = true;
      d.classList.add("is-aberta");
      if (reduz) return;
      tw = gsap.fromTo(resp, { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.6, ease: "power2.out", onComplete: () => { gsap.set(resp, { clearProps: "height" }); ScrollTrigger.refresh(); } });
    } else {
      d.classList.remove("is-aberta");
      if (reduz) { d.open = false; return; }
      tw = gsap.to(resp, { height: 0, autoAlpha: 0, duration: 0.4, ease: "power2.inOut", onComplete: () => { d.open = false; gsap.set(resp, { clearProps: "height,opacity,visibility" }); ScrollTrigger.refresh(); } });
    }
  });
});

/* ------------------------------------------------------------------ formulário de demonstração */
const formulario = document.querySelector("[data-form]");
formulario?.addEventListener("submit", (e) => {
  e.preventDefault();
  const ok = formulario.querySelector(".contato__ok");
  const nome = formulario.elements.nome.value.trim().replace(/[<>&"]/g, "").slice(0, 40);
  ok.hidden = false;
  ok.textContent = `Simulação concluída${nome ? ", " + nome : ""}. Nenhum dado foi enviado.`;
  if (!reduz) gsap.fromTo(ok, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" });
  ScrollTrigger.refresh();
});
document.querySelectorAll("[data-whats]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); avisar("Botão de demonstração: numa página de verdade, ele abre o WhatsApp do consultório."); }));

/* ------------------------------------------------------------------ links do menu com rolagem suave */
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
  const alvo = a.getAttribute("href");
  if (alvo.length < 2 || !document.querySelector(alvo)) return;
  e.preventDefault();
  Nutri.rolarPara(alvo === "#rotinas" ? "#processo" : alvo);
}));

marcarPronto("secoes");
