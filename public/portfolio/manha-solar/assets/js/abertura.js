// Manhã Solar · abertura. Vídeo do Seedance 2.5 que anda com a rolagem (padrão da skill site-de-10k):
// busca como Blob com anel honesto, tempo interpolado num laço que descansa, seeks travados,
// faixas de legenda ritmadas em distância de rolagem e cinco portões para o modo estático.

const GATES = [
  "(max-width: 720px)",
  "(orientation: portrait) and (max-width: 1024px)",
  "(orientation: portrait) and (pointer: coarse)",
  "(orientation: landscape) and (pointer: coarse) and (max-height: 560px)",
  "(prefers-reduced-motion: reduce)",
];
const VIDEO_URL = "assets/video/abertura-scrub.mp4";
const VIDEO_BYTES = 6357443;
const VIDEO_CEL = "assets/video/abertura-celular.mp4";
const IMG = {
  poster: "assets/img/abertura-poster.webp",
  fim: "assets/img/abertura-fim.webp",
  celPoster: "assets/img/abertura-cel-poster.webp",
  celFim: "assets/img/abertura-cel-fim.webp",
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const smoothstep = (p, e0, e1) => { const t = clamp((p - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// divide o texto em palavras (.w) e letras (.c), com uma cópia só para leitor de tela
function dividir(el, seed, modo) {
  const r = rng(seed);
  const texto = el.textContent.replace(/\s+/g, " ").trim();
  const sr = document.createElement("span"); sr.className = "so-leitor"; sr.textContent = texto;
  const vis = document.createElement("span"); vis.setAttribute("aria-hidden", "true"); vis.className = "dividido";
  const palavras = texto.split(" ");
  const totalC = texto.replace(/ /g, "").length;
  let ic = 0;
  palavras.forEach((p, iw) => {
    const w = document.createElement("span"); w.className = "w";
    w.style.setProperty("--th", (modo === "assenta" ? (iw / palavras.length) * 0.5 : (iw / palavras.length) * 0.42 + r() * 0.04).toFixed(3));
    for (const ch of p) {
      const c = document.createElement("span"); c.className = "c"; c.textContent = ch;
      const ordem = ic / Math.max(1, totalC);
      c.style.setProperty("--th", (modo === "varredura" ? ordem * 0.55 + r() * 0.05 : ordem * 0.3 + r() * 0.12).toFixed(3));
      c.style.setProperty("--jx", `${((r() - 0.5) * 18).toFixed(1)}px`);
      ic++;
      w.append(c);
    }
    vis.append(w);
    if (iw < palavras.length - 1) vis.append(" ");
  });
  el.textContent = "";
  el.append(sr, vis);
}

export function ligarAbertura({ aoPronto } = {}) {
  const secao = document.getElementById("topo");
  if (!secao) return;
  const palco = secao.querySelector(".abertura__palco");
  const video = secao.querySelector(".abertura__video");
  const poster = secao.querySelector(".abertura__poster");
  const anel = secao.querySelector(".abertura__anel");
  const hud = secao.querySelector("[data-hud-hora]");
  const hudFase = secao.querySelector("[data-hud-fase]");
  const faixas = [...secao.querySelectorAll("[data-faixa]")].map((el, i) => {
    const [a, b] = el.dataset.faixa.split(",").map(Number);
    el.querySelectorAll("[data-dividir]").forEach((t, j) => dividir(t, 17 + i * 31 + j * 7, el.dataset.entrada));
    return { el, a, b, i, ramp: el.dataset.ramp ? +el.dataset.ramp : null, op: -1, k: -1, ultima: i === 0 ? false : null };
  });
  const ultimaFaixa = faixas.length - 1;

  let prontoAvisado = false;
  const avisarPronto = () => { if (!prontoAvisado) { prontoAvisado = true; aoPronto?.(); } };

  /* ---------- modo rolagem (computador) */
  let scrubOn = false;
  let target = 0, shown = 0, rafId = null, lastTick = 0, naTela = true;
  let seekBusy = false, pendingTime = null;
  let loadK = 0, loadStart = 0;

  const heroProgress = () => {
    const r = secao.getBoundingClientRect();
    const total = secao.offsetHeight - innerHeight;
    return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
  };

  function requestSeek(t) {
    if (!video.duration || !isFinite(video.duration)) return;
    if (seekBusy) { pendingTime = t; return; }
    seekBusy = true;
    video.currentTime = Math.min(video.duration - 0.04, Math.max(0, t));
  }
  video.addEventListener("seeked", () => {
    seekBusy = false;
    if (pendingTime !== null) { const t = pendingTime; pendingTime = null; requestSeek(t); }
  });
  video.addEventListener("error", () => { seekBusy = false; pendingTime = null; palco.classList.add("video-falhou"); avisarPronto(); });

  let ultimoHud = "", ultimoHudT = 0;
  function atualizarHud(p, agora) {
    if (!hud) return;
    if (agora - ultimoHudT < 100) return;
    const min = Math.round(5 * 60 + 38 + p * 46);
    const txt = `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
    const fase = p < 0.32 ? "hora azul" : p < 0.62 ? "o sol nasce" : "as placas acordam";
    if (txt !== ultimoHud) { ultimoHud = txt; ultimoHudT = agora; hud.textContent = txt; }
    if (hudFase && hudFase.textContent !== fase) hudFase.textContent = fase;
  }

  function atualizarFaixas(p) {
    for (const f of faixas) {
      const { a, b, i } = f;
      const borda = Math.min(0.02, (b - a) / 3);
      let op = (i === 0 ? 1 : smoothstep(p, a, a + borda)) * (i === ultimaFaixa ? 1 : 1 - smoothstep(p, b - borda, b));
      const rampa = f.ramp || Math.min(0.025, (b - a) * 0.35);
      let k = clamp((p - a) / rampa, 0, 1);
      if (i === 0) k = Math.max(k, loadK);
      if (i === 0 && p > b) op = 0;
      if (Math.abs(op - f.op) > 0.004 || (op === 0) !== (f.op === 0)) { f.op = op; f.el.style.opacity = op.toFixed(3); f.el.style.visibility = op < 0.003 ? "hidden" : "visible"; f.el.classList.toggle("is-ativa", op > 0.5); }
      if (Math.abs(k - f.k) > 0.008 || (k === 1 && f.k !== 1) || (k === 0 && f.k !== 0)) { f.k = k; f.el.style.setProperty("--k", k.toFixed(3)); }
    }
  }

  function tick(now) {
    if (!scrubOn) { rafId = null; lastTick = 0; return; }
    const dt = Math.min(100, now - (lastTick || now));
    lastTick = now;
    const kS = 0.16;
    shown += (target - shown) * (1 - Math.pow(1 - kS, dt / 16.667));
    // rampa de montagem da primeira faixa no carregamento
    if (loadK < 1) { if (!loadStart) loadStart = now; loadK = clamp((now - loadStart) / 1500, 0, 1); }
    const parado = Math.abs(target - shown) < 0.0005;
    if (parado) shown = target;
    requestSeek(shown * (video.duration || 0));
    const rolou = shown > 0.03;
    if (rolou !== palco.classList.contains("rolou")) palco.classList.toggle("rolou", rolou);
    atualizarFaixas(shown);
    atualizarHud(shown, now);
    if (parado && loadK >= 1) { rafId = null; lastTick = 0; }
    else rafId = requestAnimationFrame(tick);
  }
  function onScroll() {
    if (!scrubOn) return;
    target = heroProgress();
    if (rafId === null && naTela) rafId = requestAnimationFrame(tick);
  }

  let iniciado = false;
  function initHeroOnce() {
    if (iniciado) return; iniciado = true;
    poster.style.backgroundImage = `url('${IMG.poster}')`;
    let comecou = false;
    const comecar = () => { if (comecou) return; comecou = true; carregarBlob().catch(falhar); };
    const img = new Image(); img.onload = comecar; img.onerror = comecar; img.src = IMG.poster;
    setTimeout(comecar, 4000);
  }
  async function carregarBlob() {
    const ctrl = new AbortController();
    let vigia = setTimeout(() => ctrl.abort(), 20000);
    const res = await fetch(VIDEO_URL, { priority: "low", signal: ctrl.signal });
    if (!res.ok) throw new Error("video " + res.status);
    const total = Number(res.headers.get("Content-Length")) || VIDEO_BYTES;
    const leitor = res.body.getReader();
    const pedacos = []; let veio = 0, ultimoAnel = 0;
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      clearTimeout(vigia); vigia = setTimeout(() => ctrl.abort(), 20000);
      pedacos.push(value); veio += value.length;
      const frac = Math.min(1, veio / total), agora = performance.now();
      if (agora - ultimoAnel > 100 || frac === 1) { ultimoAnel = agora; anel?.style.setProperty("--ld", Math.round(126 * (1 - frac))); }
    }
    clearTimeout(vigia);
    anel?.style.setProperty("--ld", 0);
    video.src = URL.createObjectURL(new Blob(pedacos, { type: "video/mp4" }));
    video.load();
    video.addEventListener("canplay", () => {
      requestSeek(heroProgress() * video.duration);
      palco.classList.add("video-pronto");
      avisarPronto();
    }, { once: true });
  }
  function falhar() { palco.classList.add("video-falhou"); avisarPronto(); }

  /* ---------- modo estático (celular, tablet em pé, movimento reduzido) */
  let estaticoPronto = false;
  function montarEstatico() {
    const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const estreito = matchMedia("(max-width: 720px), (orientation: portrait)").matches;
    faixas.forEach((f) => { f.el.style.opacity = ""; f.el.style.visibility = ""; f.el.style.setProperty("--k", "1"); });
    if (reduz) {
      poster.style.backgroundImage = `url('${estreito ? IMG.celFim : IMG.fim}')`;
      palco.classList.add("estatico-parado");
      atualizarHud(1, performance.now() + 1000);
      avisarPronto();
      return;
    }
    poster.style.backgroundImage = `url('${estreito ? IMG.celPoster : IMG.poster}')`;
    if (estaticoPronto) return; estaticoPronto = true;
    const v = document.createElement("video");
    v.className = "abertura__video-cel"; v.muted = true; v.playsInline = true; v.autoplay = true; v.preload = "auto";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.tabIndex = -1;
    v.src = estreito ? VIDEO_CEL : VIDEO_URL;
    v.addEventListener("playing", () => { palco.classList.add("cel-tocando"); avisarPronto(); }, { once: true });
    v.addEventListener("error", avisarPronto, { once: true });
    v.addEventListener("ended", () => palco.classList.add("cel-fim"));
    v.addEventListener("timeupdate", () => { if (v.duration) atualizarHud(v.currentTime / v.duration, performance.now()); });
    poster.after(v);
    v.play?.().catch(() => avisarPronto());
    setTimeout(avisarPronto, 3000);
  }

  /* ---------- portões ao vivo */
  function enableScrub() {
    if (scrubOn) return; scrubOn = true;
    initHeroOnce();
    addEventListener("scroll", onScroll, { passive: true });
    faixas.forEach((f) => { f.op = -1; f.k = -1; });
    atualizarFaixas(heroProgress());
    onScroll();
  }
  function disableScrub() {
    if (!scrubOn) { montarEstatico(); return; }
    scrubOn = false;
    removeEventListener("scroll", onScroll);
    if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    montarEstatico();
  }
  function applyHeroMode() {
    if (GATES.some((q) => matchMedia(q).matches)) disableScrub();
    else enableScrub();
  }
  const MQLS = GATES.map((q) => matchMedia(q));
  MQLS.forEach((m) => m.addEventListener("change", applyHeroMode));
  new IntersectionObserver(([e]) => { naTela = e.isIntersecting; if (naTela) onScroll(); }).observe(secao);
  applyHeroMode();
}
