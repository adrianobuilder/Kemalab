// Abertura do Estúdio Mola: vídeo do Seedance 2.5 que anda com a rolagem (padrão da skill site-de-10k,
// references/pipeline-scrub.md): Blob com anel, tempo interpolado num loop que descansa, seek travado,
// DOM só na mudança, faixas de legenda ritmadas em distância de rolagem e os 5 portões da abertura estática.

import { Mola } from "./nucleo.js";

const { gsap, ScrollTrigger, raiz, marcarPronto } = Mola;
const secao = document.getElementById("topo");
const video = secao.querySelector(".abertura__video");
const poster = secao.querySelector(".abertura__poster");
const anel = secao.querySelector(".abertura__anel");

const VIDEO_URL = "assets/video/abertura-scrub.mp4";
const VIDEO_BYTES = 3743427; // tamanho real, para o anel quando falta Content-Length
const POSTER_URL = "assets/video/abertura-poster.jpg";

/* ------------------------------------------------------------------ divisão do texto (uma vez) */
function rng(semente) {
  let s = semente >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
function dividir(el, tipo, semente) {
  const texto = el.textContent.replace(/\s+/g, " ").trim();
  const r = rng(semente);
  el.textContent = "";
  const sr = document.createElement("span");
  sr.className = "sr";
  sr.textContent = texto;
  el.append(sr);

  const montarPalavras = (comLetras) => {
    const vis = document.createElement("span");
    vis.className = "split-visual";
    vis.setAttribute("aria-hidden", "true");
    const palavras = texto.split(" ");
    const total = texto.replace(/\s/g, "").length;
    let ci = 0;
    palavras.forEach((p, wi) => {
      const w = document.createElement("span");
      w.className = "w";
      const thPalavra = tipo === "sobe" ? wi * 0.2 : (wi / palavras.length) * 0.5;
      w.style.setProperty("--th", thPalavra.toFixed(3));
      if (comLetras) {
        [...p].forEach((ch) => {
          const c = document.createElement("span");
          c.className = "c";
          c.textContent = ch;
          c.style.setProperty("--th", ((ci / total) * 0.55 + r() * 0.06).toFixed(3));
          c.style.setProperty("--jx", ((0.35 + r() * 0.6) * (r() < 0.5 ? -1 : 1)).toFixed(2) + "em");
          w.append(c);
          ci++;
        });
      } else w.textContent = p;
      vis.append(w);
      if (wi < palavras.length - 1) vis.append(document.createTextNode(" "));
    });
    return vis;
  };

  if (tipo === "desfoque") {
    const pilha = document.createElement("span");
    pilha.className = "split-pilha";
    pilha.setAttribute("aria-hidden", "true");
    const suave = document.createElement("span");
    suave.className = "split-suave";
    suave.textContent = texto;
    const nitido = document.createElement("span");
    nitido.className = "split-nitido";
    nitido.textContent = texto;
    pilha.append(suave, nitido);
    el.append(pilha);
  } else el.append(montarPalavras(tipo === "grade"));
}
secao.querySelectorAll("[data-split]").forEach((el, i) => dividir(el, el.dataset.split, 7 + i * 31));

/* ------------------------------------------------------------------ faixas */
const faixas = [...secao.querySelectorAll(".faixa")].map((el, i, todas) => {
  const a = Number(el.dataset.a), b = Number(el.dataset.b);
  return {
    el, a, b,
    ramp: el.dataset.ramp ? Number(el.dataset.ramp) : Math.min(0.06, (b - a) * 0.35),
    borda: Math.min(0.045, (b - a) / 3),
    primeira: i === 0, ultima: i === todas.length - 1,
    op: -1, k: -1
  };
});
const smooth = (p, e0, e1) => { const t = Math.min(1, Math.max(0, (p - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
let cargaK = 0; // rampa única de carregamento da faixa 1

function atualizarFaixas(p) {
  for (const f of faixas) {
    const entra = f.primeira ? 1 : smooth(p, f.a, f.a + f.borda);
    const sai = f.ultima ? 1 : 1 - smooth(p, f.b - f.borda, f.b);
    let op = entra * sai;
    let k = clamp((p - f.a) / f.ramp, 0, 1);
    if (f.primeira) k = Math.max(k, cargaK);
    if (f.ultima && p >= f.b) k = 1;
    op = Math.round(op * 250) / 250;
    k = Math.round(k * 125) / 125;
    if (op !== f.op) { f.op = op; f.el.style.opacity = op; f.el.style.visibility = op > 0.002 ? "visible" : "hidden"; }
    if (k !== f.k) { f.k = k; f.el.style.setProperty("--k", k); }
  }
}
function soltarFaixas() { // modo estático: o CSS mostra tudo pronto
  faixas.forEach((f) => { f.el.style.removeProperty("opacity"); f.el.style.removeProperty("visibility"); f.el.style.removeProperty("--k"); f.op = -1; f.k = -1; });
}

/* ------------------------------------------------------------------ progresso e seek travado */
function progresso() {
  const total = secao.offsetHeight - innerHeight;
  if (total <= 0) return 0;
  return clamp(-secao.getBoundingClientRect().top / total, 0, 1);
}
let seekOcupado = false, tempoPendente = null;
function pedirSeek(t) {
  if (!video.duration || !isFinite(video.duration)) return;
  t = clamp(t, 0, video.duration - 0.04);
  if (seekOcupado) { tempoPendente = t; return; }
  if (Math.abs(video.currentTime - t) < 0.004) return;
  seekOcupado = true;
  video.currentTime = t;
}
video.addEventListener("seeked", () => {
  seekOcupado = false;
  if (tempoPendente !== null) { const t = tempoPendente; tempoPendente = null; pedirSeek(t); }
});
video.addEventListener("error", () => { seekOcupado = false; tempoPendente = null; falhouVideo(); });

/* ------------------------------------------------------------------ loop que descansa */
let alvo = 0, mostrado = 0, rafId = null, ultimo = 0, naTela = true, rolou = false;
function tick(agora) {
  const dt = Math.min(100, agora - (ultimo || agora));
  ultimo = agora;
  mostrado += (alvo - mostrado) * (1 - Math.pow(1 - 0.14, dt / 16.667));
  if (Math.abs(alvo - mostrado) < 0.0005) { mostrado = alvo; rafId = null; ultimo = 0; }
  else rafId = requestAnimationFrame(tick);
  pedirSeek(mostrado * (video.duration || 0));
  atualizarFaixas(mostrado);
}
function aoRolar() {
  alvo = progresso();
  const r = alvo > 0.025;
  if (r !== rolou) { rolou = r; secao.classList.toggle("abertura--rolou", r); }
  if (rafId === null && naTela) rafId = requestAnimationFrame(tick);
}
new IntersectionObserver(([e]) => {
  naTela = e.isIntersecting;
  if (naTela && scrubLigado) aoRolar();
}).observe(secao);

/* ------------------------------------------------------------------ carregamento (pôster primeiro, depois o Blob) */
let iniciado = false;
function iniciarUmaVez() {
  if (iniciado) return;
  iniciado = true;
  poster.style.backgroundImage = `url("${POSTER_URL}")`;
  let comecou = false;
  const comecar = () => { if (comecou) return; comecou = true; carregarBlob().catch(falhouVideo); };
  const img = new Image();
  img.onload = comecar; img.onerror = comecar; img.src = POSTER_URL;
  setTimeout(comecar, 4000);
  // a faixa 1 abre montada
  gsap.to({ v: 0 }, { v: 1, duration: 1.5, delay: 0.25, ease: "power2.out", onUpdate() { cargaK = this.targets()[0].v; if (scrubLigado) atualizarFaixas(mostrado); } });
}
async function carregarBlob() {
  const ctrl = new AbortController();
  let vigia = setTimeout(() => ctrl.abort(), 20000);
  const res = await fetch(VIDEO_URL, { priority: "low", signal: ctrl.signal });
  if (!res.ok || !res.body) throw new Error("vídeo indisponível");
  const total = Number(res.headers.get("Content-Length")) || VIDEO_BYTES;
  const leitor = res.body.getReader();
  const partes = [];
  let veio = 0, ultimoAnel = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    clearTimeout(vigia);
    vigia = setTimeout(() => ctrl.abort(), 20000);
    partes.push(value);
    veio += value.length;
    const fr = Math.min(1, veio / total), agora = performance.now();
    if (agora - ultimoAnel > 100 || fr === 1) { ultimoAnel = agora; anel.style.setProperty("--ld", Math.round(126 * (1 - fr))); }
  }
  clearTimeout(vigia);
  anel.style.setProperty("--ld", 0);
  video.src = URL.createObjectURL(new Blob(partes, { type: "video/mp4" }));
  video.load();
  video.addEventListener("loadeddata", () => {
    pedirSeek(progresso() * video.duration);
    secao.classList.add("video-pronto");
    marcarPronto("abertura");
  }, { once: true });
}
function falhouVideo() {
  secao.classList.add("video-falhou");
  video.removeAttribute("src");
  video.style.display = "none";
  marcarPronto("abertura");
}

/* ------------------------------------------------------------------ portões (decididos ao vivo) */
const PORTOES = [
  "(max-width: 720px)",
  "(orientation: portrait) and (max-width: 1024px)",
  "(orientation: portrait) and (pointer: coarse)",
  "(orientation: landscape) and (pointer: coarse) and (max-height: 560px)",
  "(prefers-reduced-motion: reduce)"
];
let scrubLigado = false;
function ligarScrub() {
  if (scrubLigado) return;
  scrubLigado = true;
  raiz.classList.add("scrub-on");
  iniciarUmaVez();
  addEventListener("scroll", aoRolar, { passive: true });
  faixas.forEach((f) => { f.op = -1; f.k = -1; });
  ScrollTrigger.refresh();
  mostrado = alvo = progresso();
  atualizarFaixas(mostrado);
  aoRolar();
}
function desligarScrub() {
  scrubLigado = false;
  raiz.classList.remove("scrub-on");
  removeEventListener("scroll", aoRolar);
  if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
  soltarFaixas();
  ScrollTrigger.refresh();
  marcarPronto("abertura"); // estática já está pronta
}
function aplicarModo() {
  if (PORTOES.some((q) => matchMedia(q).matches)) desligarScrub();
  else ligarScrub();
}
const LISTAS = PORTOES.map((q) => matchMedia(q));
LISTAS.forEach((m) => m.addEventListener("change", aplicarModo));
aplicarModo();

/* ------------------------------------------------------------------ o botão do Raio-X espera a abertura passar */
ScrollTrigger.create({
  trigger: secao, start: "top top", end: "bottom 60%",
  onToggle: (st) => document.body.classList.toggle("na-abertura", st.isActive)
});
document.body.classList.toggle("na-abertura", scrollY < secao.offsetHeight * 0.6);
