// Abertura: o vídeo anda com a rolagem (padrão da skill site-de-10k: Blob, interpolação, seek travado, faixas).
import { clamp, smooth, rng, marcarPronto, gravando } from "./nucleo.js";

const VIDEO_URL = "assets/video/abertura-scrub.mp4";
const VIDEO_BYTES = 4136009;
const POSTER = "assets/img/abertura-poster.webp";
const POSTER_CEL = "assets/img/abertura-cel.webp";

const GATES = [
  "(max-width: 720px)",
  "(orientation: portrait) and (max-width: 1024px)",
  "(orientation: portrait) and (pointer: coarse)",
  "(orientation: landscape) and (pointer: coarse) and (max-height: 560px)",
  "(prefers-reduced-motion: reduce)"
];

let sec, palco, video, posterEl, anel, faixas = [];
let topo = 0, alcance = 1;
let alvo = 0, mostrado = 0, rafId = null, ultimo = 0;
let seekOcupado = false, tempoPendente = null;
let naTela = true, scrubLigado = false, heroIniciado = false;
let cargaK = gravando ? 1 : 0;
let naAberturaCache = null, rolouCache = null;

/* ---------- divisão do texto em palavras e letras (offsets com semente) */
function dividir(el, modo, semente) {
  const texto = el.textContent.trim();
  const r = rng(semente);
  el.textContent = "";
  const leitor = document.createElement("span");
  leitor.className = "so-leitor";
  leitor.textContent = texto;
  const vis = document.createElement("span");
  vis.className = "dividido";
  vis.setAttribute("aria-hidden", "true");
  const palavras = texto.split(/\s+/);
  const totalC = texto.replace(/\s+/g, "").length;
  let ci = 0;
  palavras.forEach((p, wi) => {
    const w = document.createElement("span");
    w.className = "w";
    if (modo === "aproximar" || modo === "subir") w.style.setProperty("--th", (wi / palavras.length * (modo === "subir" ? 0.36 : 0.42)).toFixed(3));
    [...p].forEach((ch) => {
      const c = document.createElement("span");
      c.className = "c";
      c.textContent = ch;
      const base = ci / Math.max(1, totalC);
      if (modo === "desfoque") c.style.setProperty("--th", (base * 0.5 + r() * 0.08).toFixed(3));
      if (modo === "acender") c.style.setProperty("--th", (base * 0.58 + r() * 0.06).toFixed(3));
      w.append(c);
      ci++;
    });
    vis.append(w);
    if (wi < palavras.length - 1) vis.append(" ");
  });
  el.append(leitor, vis);
}

/* ---------- geometria da rolagem */
function medir() {
  const r = sec.getBoundingClientRect();
  topo = r.top + scrollY;
  alcance = Math.max(1, sec.offsetHeight - innerHeight);
}
const progressoHero = () => clamp((scrollY - topo) / alcance, 0, 1);

/* ---------- seek travado */
function pedirSeek(t) {
  if (!video.duration) return;
  if (seekOcupado) { tempoPendente = t; return; }
  if (Math.abs(video.currentTime - t) < 0.002) return;
  seekOcupado = true;
  video.currentTime = t;
}

/* ---------- faixas de legenda */
function atualizarFaixas(p) {
  faixas.forEach((f, i) => {
    const { a, b } = f;
    const r = Math.min(0.03, (b - a) / 3);
    const entra = i === 0 ? 1 : smooth(p, a, a + r);
    const sai = i === faixas.length - 1 ? 1 : 1 - smooth(p, b - r, b);
    const op = entra * sai;
    const rampa = f.rampa || Math.min(0.05, (b - a) * 0.35);
    let k = clamp((p - a) / rampa, 0, 1);
    if (i === 0) k = Math.max(k, cargaK);
    const opR = Math.round(op * 1000) / 1000;
    if (opR !== f.op) { f.op = opR; f.el.style.opacity = opR; f.el.style.visibility = opR < 0.005 ? "hidden" : "visible"; }
    if (Math.abs(k - f.k) > 0.008 || (k === 1 && f.k !== 1) || (k === 0 && f.k !== 0)) { f.k = k; f.el.style.setProperty("--k", k.toFixed(3)); }
  });
  const rolou = p > 0.03;
  if (rolou !== rolouCache) { rolouCache = rolou; palco.classList.toggle("rolou", rolou); }
  const na = p < 0.985 && naTela;
  if (na !== naAberturaCache) { naAberturaCache = na; document.body.classList.toggle("na-abertura", na); }
}

/* ---------- laço que descansa */
function tick(agora) {
  const dt = Math.min(100, agora - (ultimo || agora));
  ultimo = agora;
  const k = 0.14;
  mostrado += (alvo - mostrado) * (1 - Math.pow(1 - k, dt / 16.667));
  if (Math.abs(alvo - mostrado) < 0.0005) { mostrado = alvo; rafId = null; ultimo = 0; }
  else rafId = requestAnimationFrame(tick);
  if (video.duration) pedirSeek(mostrado * (video.duration - 0.05));
  atualizarFaixas(mostrado);
}
function aoRolar() {
  if (!scrubLigado) return;
  alvo = progressoHero();
  if (rafId === null && naTela) rafId = requestAnimationFrame(tick);
}

/* ---------- vídeo como Blob com anel honesto */
async function carregarBlob() {
  const ctrl = new AbortController();
  let vigia = setTimeout(() => ctrl.abort(), 20000);
  const res = await fetch(VIDEO_URL, { priority: "low", signal: ctrl.signal });
  if (!res.ok) throw new Error("vídeo " + res.status);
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
    const fr = Math.min(1, veio / total);
    const agora = performance.now();
    if (agora - ultimoAnel > 100 || fr === 1) { ultimoAnel = agora; anel.style.setProperty("--ld", Math.round(126 * (1 - fr))); }
  }
  clearTimeout(vigia);
  anel.style.setProperty("--ld", 0);
  video.src = URL.createObjectURL(new Blob(partes, { type: "video/mp4" }));
  video.load();
  video.addEventListener("canplay", () => {
    medir();
    mostrado = alvo = progressoHero();
    pedirSeek(mostrado * (video.duration - 0.05));
    palco.classList.add("video-pronto");
    marcarPronto("video");
  }, { once: true });
}
function falhouVideo(err) {
  if (err) console.warn("Abertura sem vídeo:", err.message || err);
  palco.classList.add("video-falhou");
  marcarPronto("video");
}

function iniciarHeroUmaVez() {
  if (heroIniciado) return;
  heroIniciado = true;
  posterEl.style.backgroundImage = `url('${POSTER}')`;
  let comecou = false;
  const comecar = () => { if (comecou) return; comecou = true; carregarBlob().catch(falhouVideo); };
  const img = new Image();
  img.onload = comecar; img.onerror = comecar; img.src = POSTER;
  setTimeout(comecar, 4000);
}

function ligarScrub() {
  if (scrubLigado) return;
  scrubLigado = true;
  iniciarHeroUmaVez();
  medir();
  addEventListener("scroll", aoRolar, { passive: true });
  faixas.forEach((f) => { f.op = -1; f.k = -1; });
  atualizarFaixas(progressoHero());
  aoRolar();
}
function desligarScrub() {
  scrubLigado = false;
  removeEventListener("scroll", aoRolar);
  if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
  // hero estático: foto parada em alta resolução e legendas assentadas
  const cel = matchMedia("(max-aspect-ratio: 1/1)").matches;
  posterEl.style.backgroundImage = `url('${cel ? POSTER_CEL : POSTER}')`;
  faixas.forEach((f) => { f.el.style.opacity = ""; f.el.style.visibility = ""; f.el.style.removeProperty("--k"); f.op = -1; f.k = -1; });
  document.body.classList.remove("na-abertura");
  naAberturaCache = null;
  marcarPronto("video");
}
function aplicarModo() {
  if (GATES.some((q) => matchMedia(q).matches)) desligarScrub();
  else ligarScrub();
}

export function iniciarAbertura() {
  sec = document.getElementById("topo");
  if (!sec) return;
  palco = sec.querySelector(".abertura__palco");
  video = sec.querySelector(".abertura__video");
  posterEl = sec.querySelector(".abertura__poster");
  anel = sec.querySelector(".abertura__anel");

  sec.querySelectorAll(".faixa").forEach((el, i) => {
    const [a, b] = el.dataset.faixa.split(",").map(Number);
    const modo = el.dataset.entrada;
    el.querySelectorAll("[data-dividir]").forEach((t, j) => dividir(t, modo, 101 + i * 17 + j));
    faixas.push({ el, a, b, rampa: Number(el.dataset.ramp) || 0, op: -1, k: -1 });
  });

  video.addEventListener("seeked", () => {
    seekOcupado = false;
    if (tempoPendente !== null) { const t = tempoPendente; tempoPendente = null; pedirSeek(t); }
  });
  video.addEventListener("error", () => { seekOcupado = false; tempoPendente = null; if (!palco.classList.contains("video-pronto")) falhouVideo(new Error("erro no vídeo")); });

  new IntersectionObserver((ent) => {
    naTela = ent[0].isIntersecting;
    if (naTela) aoRolar();
    else if (scrubLigado) { naAberturaCache = null; document.body.classList.remove("na-abertura"); }
  }).observe(sec);

  addEventListener("resize", () => { if (scrubLigado) { medir(); aoRolar(); } }, { passive: true });
  const MQLS = GATES.map((q) => matchMedia(q));
  MQLS.forEach((m) => m.addEventListener("change", aplicarModo));
  aplicarModo();

  // a primeira faixa monta sozinha no carregamento e passa o bastão para a rolagem
  if (!gravando && scrubLigado) {
    const t0 = performance.now() + 250;
    const subir = (agora) => {
      cargaK = clamp((agora - t0) / 1500, 0, 1);
      if (scrubLigado) atualizarFaixas(mostrado);
      if (cargaK < 1) requestAnimationFrame(subir);
    };
    requestAnimationFrame(subir);
  }
}
