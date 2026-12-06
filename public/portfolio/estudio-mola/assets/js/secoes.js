// Seções do Estúdio Mola: títulos que entram por linha, passos em sequência, a mola do método,
// traços que se desenham, galeria horizontal, planos com a mola que comprime, dúvidas e formulário.

import { Mola } from "./nucleo.js";

const { gsap, ScrollTrigger, reduz, avisar, rolarPara } = Mola;
const SplitText = window.SplitText;

/* ------------------------------------------------------------------ títulos por linha */
const revelacoes = new Map(); // título -> animação de entrada (para fechar na hora num pulo)
document.querySelectorAll("[data-revela]").forEach((el) => {
  if (reduz || !SplitText) return;
  SplitText.create(el, {
    type: "lines", mask: "lines", autoSplit: true,
    onSplit: (self) => {
      const jaVisto = revelacoes.get(el)?.progress() === 1;
      const tw = gsap.from(self.lines, {
        yPercent: 115, rotate: 2, transformOrigin: "0% 100%", duration: 1.25, ease: "expo.out", stagger: 0.09,
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
      if (jaVisto) tw.progress(1);
      revelacoes.set(el, tw);
      return tw;
    }
  });
});

/* ------------------------------------------------------------------ entradas em sequência */
const io = new IntersectionObserver((entradas) => {
  const novos = entradas.filter((e) => e.isIntersecting).map((e) => e.target);
  novos.forEach((el, i) => {
    el.style.transitionDelay = `${i * 110}ms`;
    el.classList.add("in");
    io.unobserve(el);
    setTimeout(() => { el.style.transitionDelay = ""; }, 1400 + i * 110); // aposenta o atraso (o hover não espera)
  });
}, { rootMargin: "0px 0px -6% 0px" });
document.querySelectorAll("[data-sobe]").forEach((el) => (reduz ? el.classList.add("in") : io.observe(el)));

/* ------------------------------------------------------------------ pulo imediato: a seção chega pronta */
function instantaneo(el) {
  el.classList.add("sem-transicao");
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("sem-transicao")));
}
function revelarNaTela() {
  const limite = innerHeight * 1.02;
  document.querySelectorAll("[data-sobe]:not(.in)").forEach((el) => {
    if (el.getBoundingClientRect().top < limite) { instantaneo(el); el.style.transitionDelay = ""; el.classList.add("in"); io.unobserve(el); }
  });
  document.querySelectorAll(".cartao__coluna:not(.in)").forEach((svg) => {
    if (svg.getBoundingClientRect().top < limite) { instantaneo(svg); svg.classList.add("in"); }
  });
  revelacoes.forEach((tw, el) => { if (el.getBoundingClientRect().top < innerHeight * 0.95 && tw.progress() < 1) tw.progress(1); });
  ScrollTrigger.getAll().forEach((st) => { const tw = st.getTween?.(); if (tw && tw.progress() < 1) tw.progress(1); });
}
document.addEventListener("mola:pulo", revelarNaTela);

/* ------------------------------------------------------------------ equipe: iniciais dentro de uma mola (SVG) */
document.querySelectorAll(".pessoa__mono").forEach((svg) => {
  const voltas = Number(svg.dataset.voltas) || 5;
  const x0 = 28, x1 = 272, yc = 104, A = 74, passos = 36;
  const B = Math.min(30, ((x1 - x0) / voltas) * 0.55); // largura de cada volta: mola vista um pouco de lado
  const n = voltas * passos;
  let dF = "", dT = "", antes = null, px = 0, py = 0;
  for (let i = 0; i <= n; i++) {
    const fi = (i / passos) * Math.PI * 2;
    const x = x0 + (x1 - x0) * (i / n) + B * Math.sin(fi);
    const y = yc - A * Math.cos(fi);
    const frente = Math.sin(fi) >= 0; // a metade da volta que passa na frente das letras
    const p = `${x.toFixed(1)} ${y.toFixed(1)}`;
    if (frente !== antes) { const m = i ? `M${px.toFixed(1)} ${py.toFixed(1)}` : `M${p}`; if (frente) dF += m; else dT += m; antes = frente; }
    if (frente) dF += "L" + p; else dT += "L" + p;
    px = x; py = y;
  }
  const frente = svg.querySelector(".pessoa__mola--frente"), tras = svg.querySelector(".pessoa__mola--tras");
  frente.setAttribute("d", dF);
  tras.setAttribute("d", dT);
  [frente, tras].forEach((c) => c.style.setProperty("--L", Math.ceil(c.getTotalLength()) + 2));
});

/* ------------------------------------------------------------------ a mola do método (desenhada por código) */
(function molaMetodo() {
  const svg = document.querySelector(".metodo__mola");
  const lista = document.querySelector(".metodo__passos");
  if (!svg || !lista) return;
  const guia = svg.querySelector(".metodo__mola-guia");
  const traco = svg.querySelector(".metodo__mola-traco");
  let comp = 0, st = null;
  function desenhar() {
    const h = lista.offsetHeight, w = svg.clientWidth || 70;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const cx = w / 2, A = Math.min(22, w * 0.32), B = A * 0.42, passo = 30;
    const voltas = Math.max(4, Math.floor((h - 20) / passo));
    let d = "";
    const n = voltas * 24;
    for (let i = 0; i <= n; i++) {
      const fi = (i / 24) * Math.PI * 2;
      const x = cx + A * Math.sin(fi);
      const y = 10 + (h - 20) * (i / n) + B * Math.cos(fi) - B;
      d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    guia.setAttribute("d", d);
    traco.setAttribute("d", d);
    comp = traco.getTotalLength();
    traco.style.strokeDasharray = comp;
    traco.style.strokeDashoffset = reduz ? 0 : comp * (1 - (st ? st.progress : 0));
  }
  desenhar();
  if (!reduz) {
    st = ScrollTrigger.create({
      trigger: lista, start: "top 70%", end: "bottom 60%", scrub: 0.6,
      onUpdate: (s) => { traco.style.strokeDashoffset = comp * (1 - s.progress); }
    });
  }
  ScrollTrigger.addEventListener("refreshInit", desenhar);

  // a foto da avaliação abre com a rolagem
  const foto = document.querySelector(".metodo__foto-mascara");
  if (foto && !reduz) {
    gsap.fromTo(foto, { clipPath: "inset(14% 10% 14% 10% round 28px)" }, {
      clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none",
      scrollTrigger: { trigger: ".metodo__corpo", start: "top 80%", end: "top 20%", scrub: 0.8 }
    });
    gsap.fromTo(foto.querySelector("img"), { scale: 1.22 }, {
      scale: 1.02, ease: "none",
      scrollTrigger: { trigger: ".metodo__corpo", start: "top 80%", end: "bottom 30%", scrub: 0.8 }
    });
  }
})();

/* ------------------------------------------------------------------ mini colunas dos cartões (para quem é) */
// Cada cartão desenha uma coluna de lado, vértebra por vértebra, com a região do caso acesa.
(function miniColunas() {
  const NS = "http://www.w3.org/2000/svg";
  const T = [0, 0.08, 0.17, 0.38, 0.62, 0.73, 0.84], Z = [0.1, 0.32, 0.02, -0.42, -0.05, 0.3, 0.02];
  const zEm = (t) => {
    for (let k = 0; k < T.length - 1; k++) {
      if (t <= T[k + 1]) { const u = (t - T[k]) / (T[k + 1] - T[k]); const s = u * u * (3 - 2 * u); return Z[k] + (Z[k + 1] - Z[k]) * s; }
    }
    return Z[Z.length - 1];
  };
  document.querySelectorAll(".cartao__coluna").forEach((svg) => {
    const dest = svg.dataset.destaque;
    const N = 24, y0 = 6, y1 = 120;
    const alt = Array.from({ length: N }, (_, i) => (i < 7 ? 3.4 : i < 19 ? 4.1 + (i - 7) * 0.06 : 5.6));
    const esc = (y1 - y0) / alt.reduce((a, b) => a + b, 0);
    const xEm = (y) => 35 + zEm(((y - y0) / (y1 - y0)) * 0.84) * 30;
    let y = y0;
    for (let i = 0; i < N; i++) {
      const h = alt[i] * esc, yc = y + h / 2, x = xEm(yc);
      const ang = Math.atan2(xEm(yc + 1) - x, 1) * 180 / Math.PI;
      const w = i < 7 ? 9 + i * 0.35 : i < 19 ? 11.5 + (i - 7) * 0.3 : 16 + (i - 19) * 0.45;
      const reg = i < 7 ? "cervical" : i < 19 ? "toracica" : "lombar";
      const acesa = dest === "todas" || dest === reg || (dest === "cervical" && i < 9);
      const g = document.createElementNS(NS, "g");
      g.setAttribute("transform", `rotate(${(-ang).toFixed(1)} ${x.toFixed(1)} ${yc.toFixed(1)})`);
      const r = document.createElementNS(NS, "rect");
      r.setAttribute("x", (x - w / 2).toFixed(1)); r.setAttribute("y", (yc - (h - 1.5) / 2).toFixed(1));
      r.setAttribute("width", w.toFixed(1)); r.setAttribute("height", (h - 1.5).toFixed(1)); r.setAttribute("rx", "2.2");
      r.setAttribute("class", "mv" + (acesa ? " mv--acesa" : ""));
      r.style.setProperty("--i", N - 1 - i);
      g.append(r); svg.append(g);
      y += h;
    }
    const sx = xEm(y1), sy = y1 + 1;
    const sac = document.createElementNS(NS, "path");
    sac.setAttribute("d", `M${(sx - 10).toFixed(1)} ${sy} L${(sx + 10).toFixed(1)} ${sy} Q${(sx + 7).toFixed(1)} ${sy + 13} ${(sx - 3).toFixed(1)} ${sy + 24} Q${(sx - 9).toFixed(1)} ${sy + 13} ${(sx - 10).toFixed(1)} ${sy} Z`);
    sac.setAttribute("class", "mv mv--sacro" + (dest === "todas" ? " mv--acesa" : ""));
    sac.style.setProperty("--i", 0);
    svg.append(sac);
    if (dest === "cruz") {
      const c = document.createElementNS(NS, "path");
      c.setAttribute("d", "M54 92h12M60 86v12");
      c.setAttribute("class", "mv-cruz");
      svg.append(c);
    }
    if (reduz) svg.classList.add("in");
    else ScrollTrigger.create({ trigger: svg, start: "top 88%", once: true, onEnter: () => svg.classList.add("in") });
  });
})();

/* ------------------------------------------------------------------ galeria horizontal (computador) */
(function galeria() {
  const secao = document.querySelector(".estudio");
  const trilho = document.querySelector(".estudio__trilho");
  if (!secao || !trilho) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
    const dist = () => Math.max(0, trilho.scrollWidth - innerWidth);
    const tw = gsap.to(trilho, {
      x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: secao, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.9, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    secao.querySelectorAll(".quadro img").forEach((img) => {
      gsap.fromTo(img, { xPercent: -5 }, {
        xPercent: 5, ease: "none",
        scrollTrigger: { trigger: img.closest(".quadro"), containerAnimation: tw, start: "left right", end: "right left", scrub: true }
      });
    });
    return () => gsap.set(trilho, { clearProps: "x" });
  });
})();

/* ------------------------------------------------------------------ planos: seletor e a mola que comprime */
(function planos() {
  const sel = document.querySelector(".planos__seletor");
  if (!sel) return;
  const botoes = [...sel.querySelectorAll("[data-plano]")];
  const marcador = sel.querySelector(".planos__marcador");
  const para = document.querySelector(".planos__para");
  const itens = document.querySelector(".planos__itens");
  const fio = document.querySelector(".planos__mola-fio");
  const tras = document.querySelector(".planos__mola-tras");
  const topo = document.querySelector(".planos__mola-topo");
  const PLANOS = {
    1: { para: "Para manter o que você já conquistou ou começar devagar.", itens: ["1 aula de 55 min por semana", "Avaliação inicial e reavaliação a cada 8 semanas", "Reposição de 1 falta por mês"], topo: 22 },
    2: { para: "Um ritmo bom para quem chega com dor e quer acompanhar de perto.", itens: ["2 aulas de 55 min por semana", "Avaliação inicial e reavaliação a cada 8 semanas", "Reposição de até 2 faltas por mês"], topo: 96 },
    3: { para: "Para fases de recuperação, com liberação médica quando precisar.", itens: ["3 aulas de 55 min por semana", "Avaliação inicial e reavaliação a cada 6 semanas", "Reposição de até 3 faltas por mês"], topo: 170 }
  };
  const BASE = 404, VOLTAS = 9;
  const estado = { topo: 96 };
  function desenharMola() { // fio da frente claro e grosso, fio de trás escuro: parece uma mola de verdade
    const top = estado.topo + 12, alt = BASE - 12 - top;
    let dF = "", dT = "", antes = null, px = 0, py = 0;
    const n = VOLTAS * 28;
    for (let i = 0; i <= n; i++) {
      const fi = (i / 28) * Math.PI * 2;
      const x = 110 + 64 * Math.sin(fi);
      const y = top + alt * (i / n) + 9 * Math.cos(fi) - 9;
      const frente = Math.cos(fi) > 0;
      const p = x.toFixed(1) + " " + y.toFixed(1);
      if (frente !== antes) { const m = i ? `M${px.toFixed(1)} ${py.toFixed(1)}` : `M${p}`; if (frente) dF += m; else dT += m; antes = frente; }
      if (frente) dF += "L" + p; else dT += "L" + p;
      px = x; py = y;
    }
    fio.setAttribute("d", dF);
    tras.setAttribute("d", dT);
    topo.setAttribute("y1", estado.topo); topo.setAttribute("y2", estado.topo);
  }
  desenharMola();
  function escolher(n, anima = true) {
    const p = PLANOS[n];
    botoes.forEach((b, i) => {
      const sim = b.dataset.plano === String(n);
      b.setAttribute("aria-checked", String(sim));
      b.tabIndex = sim ? 0 : -1;
      if (sim) marcador.style.transform = `translateX(${i * 100}%)`;
    });
    const trocar = () => {
      para.textContent = p.para;
      itens.innerHTML = p.itens.map((t) => `<li>${t}</li>`).join("");
    };
    if (anima && !reduz) {
      gsap.timeline()
        .to([para, itens], { autoAlpha: 0, y: -8, duration: 0.22, ease: "power2.in", onComplete: trocar })
        .to([para, itens], { autoAlpha: 1, y: 0, duration: 0.5, ease: "expo.out" });
      gsap.to(estado, { topo: p.topo, duration: 1.1, ease: "elastic.out(1, 0.45)", onUpdate: desenharMola });
    } else { trocar(); estado.topo = p.topo; desenharMola(); }
  }
  botoes.forEach((b) => b.addEventListener("click", () => escolher(b.dataset.plano)));
  sel.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const atual = botoes.findIndex((b) => b.getAttribute("aria-checked") === "true");
    const prox = (atual + (e.key === "ArrowRight" ? 1 : -1) + botoes.length) % botoes.length;
    escolher(botoes[prox].dataset.plano); botoes[prox].focus(); e.preventDefault();
  });
  escolher(2, false);
  if (!reduz) { // a mola chega esticando quando a seção aparece
    estado.topo = 300; desenharMola();
    ScrollTrigger.create({ trigger: ".planos", start: "top 70%", once: true, onEnter: () => gsap.to(estado, { topo: PLANOS[2].topo, duration: 1.6, ease: "elastic.out(1, 0.4)", onUpdate: desenharMola }) });
  }
})();

/* ------------------------------------------------------------------ dúvidas: palavra vazada e resposta que abre com mola */
if (!reduz) {
  gsap.fromTo(".duvidas__fundo", { xPercent: 4 }, {
    xPercent: -16, ease: "none",
    scrollTrigger: { trigger: ".duvidas", start: "top bottom", end: "bottom top", scrub: 0.6 }
  });
}
document.querySelectorAll(".duvida").forEach((det) => {
  const sum = det.querySelector("summary");
  const resp = det.querySelector(".duvida__resposta");
  sum.addEventListener("click", (e) => {
    if (reduz) return;
    e.preventDefault();
    gsap.killTweensOf([resp, resp.querySelector("p")]);
    if (det.open) {
      gsap.fromTo(resp, { height: resp.offsetHeight }, { height: 0, duration: 0.42, ease: "power3.inOut", onComplete: () => { det.open = false; gsap.set(resp, { clearProps: "height" }); ScrollTrigger.refresh(); } });
    } else {
      det.open = true;
      gsap.fromTo(resp, { height: 0 }, { height: "auto", duration: 1.05, ease: "elastic.out(1, 0.55)", onComplete: () => { gsap.set(resp, { clearProps: "height" }); ScrollTrigger.refresh(); } });
      gsap.fromTo(resp.querySelector("p"), { y: -16, scaleY: 0.86, autoAlpha: 0, transformOrigin: "50% 0%" }, { y: 0, scaleY: 1, autoAlpha: 1, duration: 0.9, ease: "back.out(2.2)", delay: 0.04 });
    }
  });
});

/* ------------------------------------------------------------------ formulário (demonstração) */
// Página de demonstração: o envio fica só na tela. Nenhum dado sai do navegador.
(function formulario() {
  const form = document.querySelector(".formulario");
  if (!form) return;
  const erro = form.querySelector(".formulario__erro");
  const campos = form.querySelector(".formulario__campos");
  const ok = form.querySelector(".formulario__ok");
  const zap = form.elements.zap;
  zap.addEventListener("input", () => {
    const d = zap.value.replace(/\D/g, "").slice(0, 11);
    let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    zap.value = v;
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = form.elements.nome.value.trim();
    const digitos = zap.value.replace(/\D/g, "");
    form.elements.nome.setAttribute("aria-invalid", String(!nome));
    zap.setAttribute("aria-invalid", String(digitos.length < 10));
    if (!nome || digitos.length < 10) {
      erro.hidden = false;
      erro.textContent = !nome ? "Escreva seu nome para a gente saber com quem falar." : "Confira o WhatsApp: são 10 ou 11 números com o DDD.";
      (!nome ? form.elements.nome : zap).focus();
      return;
    }
    erro.hidden = true;
    ok.querySelector(".formulario__ok-nome").textContent = ", " + nome.split(" ")[0];
    const mostrar = () => { campos.hidden = true; ok.hidden = false; ok.focus(); };
    if (reduz) return mostrar();
    gsap.to(campos, { autoAlpha: 0, y: -10, duration: 0.3, ease: "power2.in", onComplete: () => { mostrar(); gsap.from(ok, { autoAlpha: 0, y: 14, duration: 0.7, ease: "expo.out" }); } });
  });
})();

/* ------------------------------------------------------------------ links internos e WhatsApp de demonstração */
document.addEventListener("click", (ev) => {
  const zap = ev.target.closest("[data-zap]");
  if (zap) {
    ev.preventDefault();
    avisar("Demonstração: o WhatsApp deste estúdio fictício seria (00) 00000-0000.");
    return;
  }
  const a = ev.target.closest('a[href^="#"]');
  if (!a || ev.metaKey || ev.ctrlKey) return;
  const href = a.getAttribute("href");
  if (href.length < 2 || href === "#main") return;
  const alvo = document.querySelector(href);
  if (!alvo) return;
  ev.preventDefault();
  rolarPara(alvo, href === "#coluna" ? { offset: innerHeight * 0.02 } : {});
  history.replaceState(null, "", href);
});
