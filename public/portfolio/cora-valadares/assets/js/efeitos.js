// Efeitos globais da página: nav viva, barra de progresso, cursor próprio, botões magnéticos
// e o MODO RAIO-X (botão e tecla X).

import { Nutri } from "./nucleo.js";

const { gsap, ScrollTrigger, lenis, reduz, gravando, raiz, rolarPara } = Nutri;
const mouseFino = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ------------------------------------------------------------------ 1. nav */
(function nav() {
  const el = document.querySelector("[data-nav]");
  const topo = document.getElementById("topo");
  let barra = null, escondida = false;
  // o fundo com desfoque entra logo na primeira rolagem: o texto da abertura nunca passa por baixo da marca
  const limite = () => (innerWidth < 900 ? 8 : 40);
  const setBarra = (v) => { if (v !== barra) { barra = v; el.classList.toggle("nav--barra", v); } };
  const setEsconde = (v) => { if (v !== escondida) { escondida = v; el.classList.toggle("nav--escondida", v); } };
  setBarra(scrollY > limite());
  ScrollTrigger.addEventListener("refresh", () => setBarra(scrollY > limite()));
  ScrollTrigger.create({
    start: 0, end: "max", refreshPriority: -2,
    onUpdate: (st) => {
      const y = st.scroll();
      setBarra(y > limite());
      if (el.contains(document.activeElement)) return setEsconde(false);
      if (st.direction > 0 && y > innerHeight * 0.9 && Math.abs(st.getVelocity()) > 30) setEsconde(true);
      else if (st.direction < 0) setEsconde(false);
    }
  });
  el.addEventListener("focusin", () => setEsconde(false));
  el.querySelectorAll(".nav__links a").forEach((a) => {
    const alvo = document.querySelector(a.getAttribute("href"));
    if (!alvo) return;
    ScrollTrigger.create({ trigger: alvo, start: "top 45%", end: "bottom 45%", refreshPriority: -1, onToggle: (st) => (st.isActive ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")) });
  });
})();

/* ------------------------------------------------------------------ 2. barra de progresso */
(function progresso() {
  const b = document.createElement("div");
  b.className = "progresso";
  b.setAttribute("aria-hidden", "true");
  b.innerHTML = "<i></i>";
  document.body.append(b);
  const i = b.firstChild;
  const set = (p) => { i.style.transform = `translateX(${((p - 1) * 100).toFixed(3)}%)`; };
  set(0);
  ScrollTrigger.create({ start: 0, end: "max", refreshPriority: -2, onUpdate: (st) => set(st.progress) });
})();

/* ------------------------------------------------------------------ 3. cursor próprio (só mouse) */
(function cursor() {
  if (!mouseFino || reduz || gravando) return;
  const c = document.createElement("div");
  c.className = "cursor";
  c.setAttribute("aria-hidden", "true");
  c.innerHTML = '<span class="cursor__bola"></span><span class="cursor__texto"></span>';
  document.body.append(c);
  raiz.classList.add("tem-cursor");
  const texto = c.querySelector(".cursor__texto");
  const xTo = gsap.quickTo(c, "x", { duration: 0.42, ease: "power3.out" });
  const yTo = gsap.quickTo(c, "y", { duration: 0.42, ease: "power3.out" });
  let estado = "";
  const setEstado = (e, rot = "") => { if (e === estado && texto.textContent === rot) return; estado = e; c.dataset.estado = e; texto.textContent = rot; };
  addEventListener("pointermove", (ev) => {
    if (ev.pointerType !== "mouse") return;
    if (!c.classList.contains("cursor--visivel")) { gsap.set(c, { x: ev.clientX, y: ev.clientY }); c.classList.add("cursor--visivel"); }
    xTo(ev.clientX); yTo(ev.clientY);
    const t = ev.target;
    const rot = t.closest?.("[data-cursor]");
    if (rot) return setEstado("rotulo", rot.dataset.cursor);
    if (t.closest?.("input, textarea, select")) return setEstado("escondido");
    if (t.closest?.("a, button, label, summary, [role='radio']")) return setEstado("link");
    setEstado("");
  }, { passive: true });
  document.addEventListener("pointerleave", () => c.classList.remove("cursor--visivel"));
  document.addEventListener("pointerdown", () => c.classList.add("cursor--aperta"));
  document.addEventListener("pointerup", () => c.classList.remove("cursor--aperta"));
})();

/* ------------------------------------------------------------------ 4. botões magnéticos */
(function magneticos() {
  if (!mouseFino || reduz) return;
  const ativos = new Map();
  let atual = null;
  document.addEventListener("pointermove", (ev) => {
    if (ev.pointerType !== "mouse") return;
    const el = ev.target.closest?.(".botao, [data-magnetico]");
    if (atual && atual !== el) { const s = ativos.get(atual); if (s) { s.tx = 0; s.ty = 0; } atual = null; }
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
    const m = Math.min(6, Math.max(r.width, r.height) * 0.12);
    const s = ativos.get(el) || { x: 0, y: 0 };
    s.tx = gsap.utils.clamp(-m, m, dx * 0.3);
    s.ty = gsap.utils.clamp(-m, m, dy * 0.3);
    ativos.set(el, s); atual = el;
  }, { passive: true });
  gsap.ticker.add(() => {
    ativos.forEach((s, el) => {
      s.x += (s.tx - s.x) * 0.16; s.y += (s.ty - s.y) * 0.16;
      if (el !== atual && Math.abs(s.x) < 0.05 && Math.abs(s.y) < 0.05) { el.style.translate = ""; ativos.delete(el); return; }
      el.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
    });
  });
})();

/* ------------------------------------------------------------------ 6. MODO RAIO-X */
const GLOBAIS = [
  "Rolagem suave (Lenis)",
  "Animações presas à rolagem (GSAP ScrollTrigger)",
  "Títulos que entram por linha, com máscara (GSAP SplitText)",
  "Fotos que se revelam por máscara (clip-path)",
  "Grão de filme por cima de tudo (SVG feTurbulence)",
  "Cursor próprio que segue o mouse com atraso",
  "Botões magnéticos que puxam para o mouse",
  "Barra de progresso da rolagem",
  "Modo Raio-X (este painel)"
];
const separar = (t) => (t || "").split(/\s+·\s+/).map((s) => s.trim()).filter(Boolean);
const nomeDe = (sec) => sec.dataset.raioxNome || sec.querySelector("h2")?.textContent.trim().slice(0, 40) || sec.id || "Seção";
const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const raiox = { ligado: false, camada: null, painel: null, botao: null, secoes: [], itens: [], tick: null, atual: null };

function montarCamada() {
  raiox.camada?.remove();
  const camada = document.createElement("div");
  camada.className = "raiox-camada";
  camada.setAttribute("aria-hidden", "true");
  raiox.secoes = [...document.querySelectorAll("section[data-raiox]")].map((el) => {
    const rot = document.createElement("div");
    rot.className = "raiox-secao";
    rot.innerHTML = `<b>${esc(nomeDe(el))}</b>` + separar(el.dataset.raiox).map((t) => `<span>${esc(t)}</span>`).join("");
    camada.append(rot);
    return { el, rot, h: 0 };
  });
  raiox.itens = [...document.querySelectorAll("[data-raiox-item]")].map((el) => {
    const rot = document.createElement("div");
    rot.className = "raiox-item";
    rot.textContent = el.dataset.raioxItem;
    camada.append(rot);
    return { el, rot, sec: raiox.secoes.find((s) => s.el.contains(el)) };
  });
  document.body.append(camada);
  raiox.camada = camada;
}
function montarPainel() {
  raiox.painel?.remove();
  const mapa = new Map();
  const add = (t, s) => { if (!mapa.has(t)) mapa.set(t, new Set()); mapa.get(t).add(s); };
  document.querySelectorAll("section[data-raiox]").forEach((sec) => separar(sec.dataset.raiox).forEach((t) => add(t, sec)));
  GLOBAIS.forEach((t) => add(t, "pagina"));
  const linhas = [...mapa.entries()].map(([t, secs]) => {
    const chips = [...secs].map((s) => (s === "pagina"
      ? `<span class="raiox-painel__chip raiox-painel__chip--pagina">página inteira</span>`
      : `<button type="button" class="raiox-painel__chip" data-ir="#${s.id}">${esc(nomeDe(s))}</button>`)).join("");
    const ids = [...secs].map((x) => (x === "pagina" ? "pagina" : x.id)).join(" ");
    return `<li data-secoes="${ids}"><span class="raiox-painel__tec">${esc(t)}</span><span class="raiox-painel__onde">${chips}</span></li>`;
  }).join("");
  const p = document.createElement("aside");
  p.className = "raiox-painel";
  p.setAttribute("aria-label", "Como este site foi feito");
  p.setAttribute("data-lenis-prevent", "");
  p.innerHTML = `
    <header class="raiox-painel__topo">
      <button type="button" class="raiox-painel__alca" aria-expanded="true">
        <span class="raiox-painel__olho">Raio-X</span>
        <strong>Como este site foi feito</strong>
        <em>${mapa.size} técnicas em ${document.querySelectorAll("section[data-raiox]").length} seções</em>
      </button>
      <button type="button" class="raiox-painel__fechar" aria-label="Desligar o Raio-X">×</button>
    </header>
    <div class="raiox-painel__corpo">
      <p class="raiox-painel__texto">Feito pelo Claude Code numa conversa, sem vídeo: fotos geradas no Nano Banana Pro (Magnific), linha do dia e aplicativo de demonstração feitos só com HTML, CSS e SVG, animação com GSAP e rolagem com Lenis. Marca, pessoa e números fictícios.</p>
      <ol class="raiox-painel__lista">${linhas}</ol>
      <p class="raiox-painel__dica">Aperte <kbd>X</kbd> para ligar e desligar. Cada contorno tracejado na página é uma técnica.</p>
    </div>`;
  document.body.append(p);
  raiox.painel = p;
  const alca = p.querySelector(".raiox-painel__alca");
  if (matchMedia("(max-width: 700px)").matches) { p.classList.add("raiox-painel--recolhido"); alca.setAttribute("aria-expanded", "false"); }
  alca.addEventListener("click", () => { const r = p.classList.toggle("raiox-painel--recolhido"); alca.setAttribute("aria-expanded", String(!r)); });
  p.querySelector(".raiox-painel__fechar").addEventListener("click", () => alternarRaiox(false));
  p.addEventListener("click", (e) => { const b = e.target.closest("[data-ir]"); if (b) rolarPara(b.dataset.ir); });
}
function seguir(sec) {
  if (!raiox.painel || sec === raiox.atual) return;
  raiox.atual = sec;
  const id = sec?.id || "";
  let primeiro = null;
  raiox.painel.querySelectorAll(".raiox-painel__lista li").forEach((li) => {
    const sim = !!id && li.dataset.secoes.split(" ").includes(id);
    li.classList.toggle("is-atual", sim);
    if (sim && !primeiro) primeiro = li;
  });
  const corpo = raiox.painel.querySelector(".raiox-painel__corpo");
  if (primeiro && corpo && !raiox.painel.matches(":hover")) corpo.scrollTo({ top: primeiro.offsetTop - 16, behavior: "smooth" });
}
function posicionar() {
  const navH = (document.querySelector("[data-nav]")?.getBoundingClientRect().bottom || 0) + 8;
  const vh = innerHeight, vw = innerWidth, margem = vw < 700 ? 10 : 18;
  const painelL = raiox.painel && vw > 700 ? raiox.painel.getBoundingClientRect().left - 12 : vw;
  raiox.secoes.forEach((s) => {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < navH + 40 || r.top > vh - 40 || r.height === 0) { s.rot.style.visibility = "hidden"; s.visivel = false; return; }
    s.h = s.rot.offsetHeight;
    s.rot.style.maxWidth = `${Math.max(240, painelL - margem * 2)}px`;
    const top = Math.min(Math.max(r.top + margem, navH), r.bottom - s.h - margem);
    s.rot.style.visibility = "visible";
    s.rot.style.transform = `translate3d(${Math.max(margem, r.left + margem)}px, ${top}px, 0)`;
    s.fundo = top + s.h; s.visivel = true;
  });
  const meio = vh / 2;
  const naTela = raiox.secoes.find((s) => { const r = s.el.getBoundingClientRect(); return r.top <= meio && r.bottom >= meio; });
  seguir(naTela?.el || null);
  raiox.itens.forEach((i) => {
    const r = i.el.getBoundingClientRect();
    const vis = r.width > 0 && r.bottom > navH && r.top < vh && r.right > 0 && r.left < vw && getComputedStyle(i.el).visibility !== "hidden";
    if (!vis) { i.rot.style.visibility = "hidden"; return; }
    const w = i.rot.offsetWidth, h = i.rot.offsetHeight;
    const x = Math.min(Math.max(r.left, 6), Math.min(vw, painelL) - w - 6);
    let y = Math.min(Math.max(r.top - h - 4, navH), vh - h - 6);
    if (i.sec?.visivel && y < i.sec.fundo + 6 && r.bottom > i.sec.fundo + h + 12) y = i.sec.fundo + 6;
    i.rot.style.visibility = "visible";
    i.rot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  });
}
function alternarRaiox(forcar) {
  const ligar = typeof forcar === "boolean" ? forcar : !raiox.ligado;
  if (ligar === raiox.ligado) return;
  raiox.ligado = ligar;
  raiz.classList.toggle("raiox", ligar);
  raiox.botao?.setAttribute("aria-pressed", String(ligar));
  document.dispatchEvent(new CustomEvent("nutri:raiox", { detail: ligar }));
  if (ligar) {
    montarCamada(); montarPainel();
    raiox.tick = posicionar;
    gsap.ticker.add(raiox.tick);
    if (!reduz) {
      const cel = matchMedia("(max-width: 700px)").matches;
      gsap.from(raiox.painel, { xPercent: cel ? 0 : 105, yPercent: cel ? 100 : 0, duration: 0.7, ease: "power3.out" });
      gsap.from(raiox.camada.children, { autoAlpha: 0, y: 8, stagger: 0.015, duration: 0.4, ease: "power2.out", delay: 0.1 });
    }
  } else {
    gsap.ticker.remove(raiox.tick);
    raiox.camada?.remove(); raiox.painel?.remove();
    raiox.camada = raiox.painel = null; raiox.secoes = []; raiox.itens = []; raiox.atual = null;
  }
}
(function ligarRaiox() {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "raiox-botao";
  b.setAttribute("aria-pressed", "false");
  b.setAttribute("data-cursor", "ver por dentro");
  b.innerHTML = '<span class="raiox-botao__icone" aria-hidden="true"></span><span>Raio-X</span><kbd aria-hidden="true">X</kbd>';
  b.title = "Mostrar como este site foi feito (tecla X)";
  b.addEventListener("click", () => alternarRaiox());
  document.body.append(b);
  raiox.botao = b;
  // nunca cobre um botão da página: se algum clicável passa embaixo dele, ele sai da frente
  const clicaveis = "a.botao, button:not(.raiox-botao), input, textarea, select, summary, label, .nav a, .fone, .regua, .rotina-botao, .rodape p, .final__form, .passo, .cena__botoes";
  let espera = 0;
  const conferir = () => {
    if (raiox.ligado) { b.classList.remove("raiox-botao--abre-alas"); return; }
    const r = b.getBoundingClientRect(), m = 10;
    let cobre = false;
    for (const el of document.querySelectorAll(clicaveis)) {
      if (el.closest(".raiox-painel") || el.closest("#topo")) continue;
      const q = el.getBoundingClientRect();
      if (q.width && q.right > r.left - m && q.left < r.right + m && q.bottom > r.top - m && q.top < r.bottom + m) { cobre = true; break; }
    }
    b.classList.toggle("raiox-botao--abre-alas", cobre);
  };
  const agendar = () => { if (espera) return; espera = requestAnimationFrame(() => { espera = 0; conferir(); }); };
  addEventListener("scroll", agendar, { passive: true });
  addEventListener("resize", agendar);
  if (lenis) lenis.on("scroll", agendar);
  setTimeout(conferir, 600); setTimeout(conferir, 2500);
  addEventListener("keydown", (e) => {
    if ((e.key !== "x" && e.key !== "X") || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t.closest?.("input, textarea, select, [contenteditable='true'], [contenteditable='']") || t.isContentEditable) return;
    alternarRaiox();
  });
  // escondido na abertura
  const topo = document.getElementById("topo");
  document.body.classList.add("na-abertura");
  ScrollTrigger.create({
    trigger: topo, start: "top bottom", end: "bottom 65%",
    onToggle: (st) => { document.body.classList.toggle("na-abertura", st.isActive); agendar(); }
  });
  if (topo.getBoundingClientRect().bottom < innerHeight * 0.65) document.body.classList.remove("na-abertura");
  // dica uma vez por visita
  let feita = gravando;
  try { feita = feita || sessionStorage.getItem("nutri-raiox-dica") === "1"; } catch (_) {}
  if (feita) return;
  // no fim da cena A diferença (progresso 0,95), quando o canto de baixo está livre
  document.addEventListener("nutri:dica", () => {
    if (raiox.ligado || feita) return;
    feita = true;
    b.classList.add("raiox-botao--dica");
    try { sessionStorage.setItem("nutri-raiox-dica", "1"); } catch (_) {}
    setTimeout(() => b.classList.remove("raiox-botao--dica"), 5500);
  });
})();

window.raioX = (ligar) => alternarRaiox(typeof ligar === "boolean" ? ligar : undefined); // gancho da gravação
