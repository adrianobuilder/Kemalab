// Seções: texto por linha, entradas, monograma, antes e depois, parallax, linha do método, perguntas e formulário.
import { gsap, ScrollTrigger, SplitText, reduz, clamp } from "./nucleo.js";

function linhas() {
  const els = [...document.querySelectorAll("[data-linhas]")];
  if (reduz) return;
  const fazer = () => els.forEach((el) => {
    SplitText.create(el, {
      type: "lines", mask: "lines", autoSplit: true, linesClass: "linha",
      onSplit(self) {
        return gsap.from(self.lines, { yPercent: 112, duration: 1.25, stagger: 0.09, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 87%", once: true } });
      }
    });
  });
  (document.fonts?.ready || Promise.resolve()).then(fazer);
}

function surgir() {
  const els = [...document.querySelectorAll("[data-surgir]")];
  if (reduz) { els.forEach((e) => e.classList.add("in")); return; }
  const io = new IntersectionObserver((ent) => ent.forEach((e) => {
    if (!e.isIntersecting) return;
    const irmaos = [...e.target.parentElement.children].filter((x) => x.hasAttribute("data-surgir"));
    const i = Math.max(0, irmaos.indexOf(e.target));
    e.target.style.transitionDelay = (i * 0.09).toFixed(2) + "s";
    e.target.classList.add("in");
    setTimeout(() => (e.target.style.transitionDelay = ""), 1800);
    io.unobserve(e.target);
  }), { rootMargin: "0px 0px -10% 0px" });
  els.forEach((e) => io.observe(e));
}

function monograma() {
  const c = document.querySelector(".estudio__mono .desenhar");
  if (!c || reduz) return;
  const len = c.getTotalLength();
  gsap.set(c, { strokeDasharray: len, strokeDashoffset: len });
  gsap.to(c, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", scrollTrigger: { trigger: c, start: "top 85%", once: true } });
}

function antesDepois() {
  const fig = document.querySelector("[data-comparar]");
  if (!fig) return;
  const alca = fig.querySelector(".comparar__alca");
  let v = 50, arrastando = false;
  const set = (pct) => {
    v = clamp(pct, 0, 100);
    fig.style.setProperty("--corte", v.toFixed(2) + "%");
    alca.setAttribute("aria-valuenow", Math.round(v));
  };
  const deX = (x) => { const r = fig.getBoundingClientRect(); return ((x - r.left) / r.width) * 100; };
  alca.addEventListener("pointerdown", (e) => { arrastando = true; alca.setPointerCapture(e.pointerId); intro?.kill(); });
  alca.addEventListener("pointermove", (e) => { if (arrastando) set(deX(e.clientX)); });
  alca.addEventListener("pointerup", () => (arrastando = false));
  alca.addEventListener("pointercancel", () => (arrastando = false));
  fig.addEventListener("click", (e) => { if (e.target === alca || alca.contains(e.target)) return; intro?.kill(); gsap.to({ x: v }, { x: deX(e.clientX), duration: 0.7, ease: "expo.out", onUpdate() { set(this.targets()[0].x); } }); });
  alca.addEventListener("keydown", (e) => {
    const passo = e.shiftKey ? 10 : 3;
    if (e.key === "ArrowLeft") { set(v - passo); e.preventDefault(); }
    if (e.key === "ArrowRight") { set(v + passo); e.preventDefault(); }
    if (e.key === "Home") { set(0); e.preventDefault(); }
    if (e.key === "End") { set(100); e.preventDefault(); }
  });
  let intro = null;
  if (!reduz) {
    const o = { x: 92 };
    set(92);
    intro = gsap.timeline({ scrollTrigger: { trigger: fig, start: "top 62%", once: true } })
      .to(o, { x: 14, duration: 1.8, ease: "power3.inOut", onUpdate: () => set(o.x) })
      .to(o, { x: 50, duration: 1.3, ease: "power3.inOut", onUpdate: () => set(o.x) });
  }
  window.__compararPara = (pct, dur = 1) => gsap.to({ x: v }, { x: pct, duration: dur, ease: "power2.inOut", onUpdate() { set(this.targets()[0].x); } });
}

function parallax() {
  if (reduz) return;
  document.querySelectorAll("[data-parallax]").forEach((img) => {
    gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });
}

function metodo() {
  const box = document.querySelector(".etapas");
  if (!box) return;
  const svg = box.querySelector(".etapas__linha");
  const linha = svg.querySelector("line");
  const etapas = [...box.querySelectorAll(".etapa")];
  const medir = () => { const h = svg.getBoundingClientRect().height; svg.style.setProperty("--len", Math.max(1, h).toFixed(0)); linha.setAttribute("y2", h); };
  medir();
  addEventListener("resize", medir, { passive: true });
  ScrollTrigger.create({
    trigger: box, start: "top 60%", end: "bottom 60%", scrub: reduz ? false : 0.6,
    onUpdate: (st) => svg.style.setProperty("--p", st.progress.toFixed(3)),
    onRefresh: (st) => svg.style.setProperty("--p", st.progress.toFixed(3))
  });
  etapas.forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 62%", onEnter: () => el.classList.add("acesa"), onLeaveBack: () => el.classList.remove("acesa") }));
  if (reduz) { etapas.forEach((e) => e.classList.add("acesa")); svg.style.setProperty("--p", 1); }
}

function detalhe() {
  const d = document.querySelector("[data-detalhe]");
  if (!d) return;
  if (reduz) { d.classList.add("in"); return; }
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { d.classList.add("in"); o.disconnect(); } }, { rootMargin: "0px 0px -15% 0px" }).observe(d);
}

function perguntas() {
  document.querySelectorAll(".faq details").forEach((d) => {
    const s = d.querySelector("summary"), corpo = d.querySelector("div");
    s.addEventListener("click", (e) => {
      if (reduz) return;
      e.preventDefault();
      if (d.open) {
        gsap.to(corpo, { height: 0, opacity: 0, duration: 0.45, ease: "power2.inOut", onComplete: () => { d.open = false; gsap.set(corpo, { clearProps: "all" }); ScrollTrigger.refresh(); } });
      } else {
        d.open = true;
        gsap.fromTo(corpo, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: 0.6, ease: "expo.out", onComplete: () => ScrollTrigger.refresh() });
      }
    });
  });
}

function formulario() {
  const f = document.querySelector("[data-form]");
  if (!f) return;
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    // página de demonstração: nada sai do navegador
    let ok = true;
    f.querySelectorAll("[required]").forEach((i) => { const v = i.value.trim().length > 1; i.classList.toggle("invalido", !v); if (!v) ok = false; });
    if (!ok) { f.querySelector(".invalido")?.focus(); return; }
    const msg = f.querySelector(".form__ok");
    msg.hidden = false;
    if (!reduz) gsap.from(msg, { y: 10, opacity: 0, duration: 0.6, ease: "expo.out" });
    f.querySelector('button[type="submit"]').textContent = "Pedido registrado";
  });
}

export function iniciarSecoes() {
  linhas();
  surgir();
  monograma();
  antesDepois();
  parallax();
  metodo();
  detalhe();
  perguntas();
  formulario();
  addEventListener("load", () => ScrollTrigger.refresh());
}
