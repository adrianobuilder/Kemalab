// Manhã Solar · núcleo da página: rolagem suave, cursor, botões magnéticos, céu de fundo,
// entradas de texto, a casa 3D com o simulador, o formulário e o modo Raio-X.
import { ligarAbertura } from "./abertura.js";
import { ligarSimulador } from "./simulador.js";

const raiz = document.documentElement;
const params = new URLSearchParams(location.search);
const gravando = params.has("gravar");
if (gravando) raiz.classList.add("gravando");
const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouseFino = matchMedia("(hover: hover) and (pointer: fine)").matches;
const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger, window.SplitText, window.DrawSVGPlugin);
gsap.defaults({ ease: "expo.out", duration: 1 });

/* ------------------------------------------------------------------ prontidão (para a gravação de reserva) */
let aberturaPronta = false, casaPronta = false;
const marcarPronto = () => { if (aberturaPronta && casaPronta) { window.__pronto = true; raiz.classList.add("pronto"); } };
window.__pronto = false;

/* ------------------------------------------------------------------ rolagem suave (Lenis) */
let lenis = null;
if (!reduzMovimento && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, autoRaf: false });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
window.lenis = lenis || {
  scrollTo(alvo, o = {}) {
    const y = typeof alvo === "number" ? alvo : (typeof alvo === "string" ? document.querySelector(alvo) : alvo)?.getBoundingClientRect().top + scrollY + (o.offset || 0);
    scrollTo({ top: y, behavior: o.immediate ? "auto" : "smooth" });
  },
};
function rolarPara(alvo, offset = 0) {
  const el = typeof alvo === "string" ? document.querySelector(alvo) : alvo;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView({ behavior: reduzMovimento ? "auto" : "smooth" });
}
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href");
  if (id.length < 2) return;
  const alvo = document.querySelector(id);
  if (!alvo) return;
  e.preventDefault();
  rolarPara(alvo, id === "#simulador" ? 0 : -10);
  if (id === "#main") alvo.focus({ preventScroll: true });
});

/* ------------------------------------------------------------------ menu, progresso, céu */
const nav = document.querySelector("[data-nav]");
{
  let ultimoY = scrollY;
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate(st) {
      const y = st.scroll();
      const topo = document.getElementById("topo");
      const passouAbertura = y > (topo ? topo.offsetHeight - innerHeight * 0.9 : 200);
      nav.classList.toggle("is-solida", passouAbertura);
      nav.classList.toggle("is-escondida", y > ultimoY && y > 400 && !nav.matches(":focus-within"));
      ultimoY = y;
      document.querySelector(".progresso i")?.style.setProperty("transform", `scaleX(${st.progress.toFixed(4)})`);
    },
  });
}
const CEUS = {
  madrugada: ["#0d1430", "#24264d", "#e48a5f"],
  manha: ["#152447", "#3d4f7c", "#f2b277"],
  dia: ["#f3e9d8", "#efe0c6", "#f4c26b"],
  tarde: ["#21152a", "#4a2a3a", "#ef8a5e"],
  noite: ["#0b1027", "#151b3c", "#5d6bb3"],
};
document.querySelectorAll("[data-ceu]").forEach((sec) => {
  const cores = CEUS[sec.dataset.ceu];
  if (!cores) return;
  const aplicar = () => gsap.to(raiz, { "--ceu-a": cores[0], "--ceu-b": cores[1], "--ceu-luz": cores[2], duration: 1.2, ease: "power2.out", overwrite: "auto" });
  ScrollTrigger.create({ trigger: sec, start: "top 55%", end: "bottom 55%", onEnter: aplicar, onEnterBack: aplicar });
});

/* ------------------------------------------------------------------ cursor próprio e botões magnéticos */
if (mouseFino && !reduzMovimento && !gravando) {
  const c = document.createElement("div");
  c.className = "cursor"; c.setAttribute("aria-hidden", "true");
  c.innerHTML = '<span class="cursor__sol"></span><span class="cursor__anel"></span><span class="cursor__texto"></span>';
  document.body.append(c);
  raiz.classList.add("tem-cursor");
  const xs = gsap.quickTo(c, "x", { duration: 0.35, ease: "power3.out" }), ys = gsap.quickTo(c, "y", { duration: 0.35, ease: "power3.out" });
  const texto = c.querySelector(".cursor__texto");
  addEventListener("pointermove", (e) => { xs(e.clientX); ys(e.clientY); }, { passive: true });
  document.addEventListener("pointerover", (e) => {
    const alvo = e.target.closest("a, button, summary, label, input, select, [data-cursor]");
    c.classList.toggle("is-link", !!alvo);
    const t = alvo?.closest("[data-cursor]")?.dataset.cursor || "";
    c.classList.toggle("is-texto", !!t); texto.textContent = t;
  });
  document.addEventListener("pointerleave", () => c.classList.add("is-fora"));
  document.addEventListener("pointerenter", () => c.classList.remove("is-fora"));
}
if (mouseFino && !reduzMovimento) {
  document.querySelectorAll("[data-magnetico]").forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.28); yTo((e.clientY - r.top - r.height / 2) * 0.36); });
    el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
  });
}

/* ------------------------------------------------------------------ entradas de texto e blocos */
document.fonts?.ready.then(() => {
  document.querySelectorAll("[data-revela]").forEach((el) => {
    if (reduzMovimento) return;
    const s = new window.SplitText(el, { type: "lines", mask: "lines", linesClass: "linha" });
    gsap.from(s.lines, { yPercent: 115, duration: 1.3, stagger: 0.09, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 86%" } });
  });
  ScrollTrigger.refresh();
});
document.querySelectorAll("[data-surge]").forEach((grupo) => {
  const filhos = grupo.dataset.surge === "filhos" ? [...grupo.children] : [grupo];
  if (reduzMovimento) return;
  gsap.from(filhos, { y: 46, autoAlpha: 0, duration: 1.2, stagger: 0.09, ease: "expo.out", scrollTrigger: { trigger: grupo, start: "top 88%" } });
});

/* ------------------------------------------------------------------ abertura */
ligarAbertura({ aoPronto: () => { aberturaPronta = true; marcarPronto(); } });

/* ------------------------------------------------------------------ a casa 3D e o simulador */
const secCasa = document.getElementById("simulador");
const canvas = secCasa?.querySelector(".casa__canvas");
const form = document.getElementById("sim");
let casa = null;
const hudHora = secCasa?.querySelector("[data-sol-hora]");
const hudFase = secCasa?.querySelector("[data-sol-fase]");
const hudPonto = secCasa?.querySelector(".curva__ponto");
const hudRastro = secCasa?.querySelector(".curva__rastro");
let ultimoHud = 0;
function hudDoSol(p) {
  const agora = performance.now();
  if (agora - ultimoHud < 90) return;
  ultimoHud = agora;
  const min = Math.round(6 * 60 + p * 12 * 60);
  const txt = `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
  if (hudHora && hudHora.textContent !== txt) hudHora.textContent = txt;
  const fase = p < 0.07 ? "o sol nasce" : p < 0.4 ? "manhã" : p < 0.6 ? "sol alto" : p < 0.92 ? "tarde" : "o sol se põe";
  if (hudFase && hudFase.textContent !== fase) hudFase.textContent = fase;
  if (hudPonto) {
    const x = 8 + p * 284, y = 92 - Math.pow(Math.sin(Math.PI * p), 1.5) * 76;
    hudPonto.setAttribute("cx", x.toFixed(1)); hudPonto.setAttribute("cy", y.toFixed(1));
    hudRastro?.style.setProperty("--p", p.toFixed(3));
  }
}

async function ligarCasa() {
  if (!canvas) return;
  let teste = null;
  try { teste = document.createElement("canvas").getContext("webgl2"); } catch (_) {}
  if (!teste) { secCasa.classList.add("sem-3d"); casaPronta = true; marcarPronto(); return; }
  const { criarCasa } = await import("./casa3d.js");
  const rotulos = [...secCasa.querySelectorAll("[data-rotulo]")].map((el) => ({ el, pos: el.dataset.rotulo.split(",").map(Number) }));
  casa = criarCasa(canvas, { rotulos, aoQuadro: hudDoSol });
  window.__casa = casa;
  const ajustarLente = () => casa.setDeslocamento(innerWidth >= 1100 ? 0.3 : innerWidth >= 900 ? 0.18 : 0);
  ajustarLente(); addEventListener("resize", ajustarLente);
  casa.pronto.then(() => { casaPronta = true; marcarPronto(); secCasa.classList.add("casa-pronta"); });
  const largo = matchMedia("(min-width: 901px)");
  ScrollTrigger.create({
    trigger: secCasa,
    start: () => (largo.matches ? "top top" : "top bottom"),
    end: () => (largo.matches ? "bottom bottom" : "bottom top"),
    invalidateOnRefresh: true,
    onUpdate: (st) => casa.setDia(0.03 + st.progress * 0.94),
  });
  if (form) ligarSimulador(form, casa).atualizar();
}
if (form && !canvas) ligarSimulador(form, null).atualizar();
ligarCasa();

// botão do caminho da energia, dentro da seção
const botaoEnergia = secCasa?.querySelector("[data-energia]");
botaoEnergia?.addEventListener("click", () => {
  const ligado = botaoEnergia.getAttribute("aria-pressed") !== "true";
  botaoEnergia.setAttribute("aria-pressed", String(ligado));
  secCasa.classList.toggle("energia-ligada", ligado);
  casa?.setRaioX(ligado);
});

// o valor simulado vai junto para o formulário final
document.addEventListener("simulou", (e) => {
  const campo = document.getElementById("f-conta");
  if (campo && !campo.dataset.mexeu) campo.value = Math.round(e.detail.conta);
});
document.getElementById("f-conta")?.addEventListener("input", (e) => (e.target.dataset.mexeu = "1"));

/* ------------------------------------------------------------------ como funciona: o caminho do sol */
{
  const arco = document.querySelector(".passos__arco-linha");
  const passos = [...document.querySelectorAll(".passo")];
  const sol = document.querySelector(".passos__sol");
  const icones = passos.map((p) => [...p.querySelectorAll(".passo__icone > *")]);
  const desenhados = new Set();
  const acender = (i) => {
    passos[i].classList.add("is-aceso");
    if (desenhados.has(i) || reduzMovimento) return;
    desenhados.add(i);
    gsap.fromTo(icones[i], { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.1, stagger: 0.12, ease: "power2.inOut" });
  };
  if (arco && !reduzMovimento) {
    icones.forEach((lista) => gsap.set(lista, { drawSVG: "0%" }));
    const total = arco.getTotalLength();
    gsap.fromTo(arco, { drawSVG: "0%" }, {
      drawSVG: "100%", ease: "none",
      scrollTrigger: {
        trigger: ".passos", start: "top 72%", end: "bottom 62%", scrub: 0.6,
        onUpdate: (st) => {
          const pt = arco.getPointAtLength(total * st.progress);
          sol?.style.setProperty("--sx", `${(pt.x / 1200) * 100}%`);
          sol?.style.setProperty("--sy", `${(pt.y / 260) * (arco.ownerSVGElement?.getBoundingClientRect().height || 300)}px`);
          passos.forEach((p, i) => { if (st.progress >= (i + 0.5) / passos.length - 0.08) acender(i); else p.classList.remove("is-aceso"); });
        },
      },
    });
  } else passos.forEach((p, i) => acender(i));
}

/* ------------------------------------------------------------------ a obra: parallax nas fotos */
if (!reduzMovimento) {
  document.querySelectorAll("[data-paralaxe]").forEach((fig) => {
    const img = fig.querySelector("img");
    const f = parseFloat(fig.dataset.paralaxe) || 10;
    gsap.fromTo(img, { yPercent: -f }, { yPercent: f, ease: "none", scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true } });
  });
}

/* ------------------------------------------------------------------ cartões com luz que segue o mouse */
document.querySelectorAll("[data-luz]").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

/* ------------------------------------------------------------------ formulário e aviso */
const aviso = document.querySelector(".aviso");
let avisoT = null;
function avisar(txt) {
  if (!aviso) return;
  aviso.textContent = txt; aviso.classList.add("is-visivel");
  clearTimeout(avisoT); avisoT = setTimeout(() => aviso.classList.remove("is-visivel"), 4200);
}
document.querySelectorAll("[data-whats]").forEach((b) => b.addEventListener("click", (e) => {
  e.preventDefault();
  avisar("Número de exemplo (00). Numa página de verdade, este botão abre o WhatsApp da empresa.");
}));
const formVisita = document.getElementById("visita");
formVisita?.addEventListener("submit", (e) => {
  // página de demonstração: o envio fica só no navegador, nada vai para servidor nenhum
  e.preventDefault();
  if (!formVisita.checkValidity()) { formVisita.classList.add("is-tentou"); formVisita.querySelector(":invalid")?.focus(); return; }
  const nome = (formVisita.querySelector("#f-nome").value || "").trim().split(" ")[0];
  formVisita.classList.add("is-enviado");
  const ok = formVisita.querySelector(".visita__ok");
  ok.querySelector("[data-nome]").textContent = nome || "tudo certo";
  ok.hidden = false; ok.focus();
});

/* ------------------------------------------------------------------ modo Raio-X */
const NOMES_SECAO = { topo: "Abertura", simulador: "Casa 3D e simulador", como: "Como funciona", obra: "A obra", incluso: "No contrato", perguntas: "Perguntas", final: "Visita técnica" };
const GLOBAIS = [
  "Rolagem suave (Lenis)",
  "Céu de fundo que muda de cor com a rolagem (GSAP ScrollTrigger)",
  "Grão de filme por cima de tudo (SVG feTurbulence)",
  "Cursor de sol que segue o mouse (GSAP quickTo)",
  "Botões magnéticos",
  "Barra de progresso da rolagem",
  "Menu que some ao descer e volta ao subir",
  "Modo Raio-X (este painel)",
];
const separar = (t) => (t || "").split(/\s+·\s+/).map((s) => s.trim()).filter(Boolean);
const nomeDe = (sec) => sec.dataset.raioxNome || NOMES_SECAO[sec.id] || sec.querySelector("h2")?.textContent.trim().slice(0, 40) || sec.id || "Seção";
const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const raiox = { ligado: false, camada: null, painel: null, botao: null, secoes: [], itens: [], tick: null };

function raioxMontarCamada() {
  raiox.camada?.remove();
  const camada = document.createElement("div");
  camada.className = "raiox-camada"; camada.setAttribute("aria-hidden", "true");
  raiox.secoes = [...document.querySelectorAll("section[data-raiox]")].map((el) => {
    const rot = document.createElement("div"); rot.className = "raiox-secao";
    rot.innerHTML = `<b>${esc(nomeDe(el))}</b>` + separar(el.dataset.raiox).map((t) => `<span>${esc(t)}</span>`).join("");
    camada.append(rot);
    return { el, rot, h: 0 };
  });
  raiox.itens = [...document.querySelectorAll("[data-raiox-item]")].map((el) => {
    const rot = document.createElement("div"); rot.className = "raiox-item"; rot.textContent = el.dataset.raioxItem;
    camada.append(rot);
    return { el, rot, sec: raiox.secoes.find((s) => s.el.contains(el)) };
  });
  document.body.append(camada);
  raiox.camada = camada;
}
function raioxMontarPainel() {
  raiox.painel?.remove();
  const mapa = new Map();
  const add = (t, s) => { if (!mapa.has(t)) mapa.set(t, new Set()); mapa.get(t).add(s); };
  document.querySelectorAll("section[data-raiox]").forEach((sec) => separar(sec.dataset.raiox).forEach((t) => add(t, sec)));
  GLOBAIS.forEach((t) => add(t, "pagina"));
  const linhas = [...mapa.entries()].map(([t, secs]) => {
    const chips = [...secs].map((s) => (s === "pagina"
      ? '<span class="raiox-painel__chip raiox-painel__chip--pagina">página inteira</span>'
      : `<button type="button" class="raiox-painel__chip" data-ir="#${s.id}">${esc(nomeDe(s))}</button>`)).join("");
    const ids = [...secs].map((x) => (x === "pagina" ? "pagina" : x.id || "")).join(" ");
    return `<li data-secoes="${ids}"><span class="raiox-painel__tec">${esc(t)}</span><span class="raiox-painel__onde">${chips}</span></li>`;
  }).join("");
  const p = document.createElement("aside");
  p.className = "raiox-painel"; p.setAttribute("aria-label", "Como este site foi feito"); p.setAttribute("data-lenis-prevent", "");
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
      <p class="raiox-painel__texto">Feito pelo Claude Code numa conversa: abertura gerada no Seedance 2.5 (Magnific) a partir de uma imagem do Nano Banana Pro, fotos no Nano Banana Pro, casa 3D escrita em código com Three.js, céu físico com o sol de verdade, animação com GSAP e rolagem com Lenis. O simulador faz a conta no navegador, com fonte e data de cada premissa.</p>
      <ol class="raiox-painel__lista">${linhas}</ol>
      <p class="raiox-painel__dica">Aperte <kbd>X</kbd> para ligar e desligar. Cada contorno tracejado na página é uma técnica.</p>
    </div>`;
  document.body.append(p);
  raiox.painel = p;
  const alca = p.querySelector(".raiox-painel__alca");
  if (matchMedia("(max-width: 700px)").matches) { p.classList.add("raiox-painel--recolhido"); alca.setAttribute("aria-expanded", "false"); }
  alca.addEventListener("click", () => { const rec = p.classList.toggle("raiox-painel--recolhido"); alca.setAttribute("aria-expanded", String(!rec)); });
  p.querySelector(".raiox-painel__fechar").addEventListener("click", () => alternarRaiox(false));
  p.addEventListener("click", (e) => { const b = e.target.closest("[data-ir]"); if (b) rolarPara(b.dataset.ir); });
}
let raioxAtual = null;
function raioxSeguir(sec) {
  if (!raiox.painel || sec === raioxAtual) return;
  raioxAtual = sec;
  const id = sec?.id || "";
  let primeiro = null;
  raiox.painel.querySelectorAll(".raiox-painel__lista li").forEach((li) => {
    const sim = !!id && li.dataset.secoes.split(" ").includes(id);
    li.classList.toggle("is-atual", sim);
    if (sim && !primeiro) primeiro = li;
  });
  const corpo = raiox.painel.querySelector(".raiox-painel__corpo");
  if (primeiro && corpo && !raiox.painel.matches(":hover")) corpo.scrollTo({ top: primeiro.offsetTop - 16, behavior: reduzMovimento ? "auto" : "smooth" });
}
function raioxPosicionar() {
  const navH = (nav?.getBoundingClientRect().bottom || 0) + 8;
  const vh = innerHeight, vw = innerWidth;
  const margem = vw < 700 ? 10 : 18;
  const limiteDireita = raiox.painel && vw > 700 ? raiox.painel.getBoundingClientRect().left - 12 : vw;
  raiox.secoes.forEach((s) => {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < navH + 40 || r.top > vh - 40 || r.height === 0) { s.rot.style.visibility = "hidden"; s.visivel = false; return; }
    s.h = s.rot.offsetHeight;
    const top = Math.min(Math.max(r.top + margem, navH), r.bottom - s.h - margem);
    s.rot.style.maxWidth = `${Math.max(240, limiteDireita - margem * 2)}px`;
    s.rot.style.visibility = "visible";
    s.rot.style.transform = `translate3d(${Math.max(margem, r.left + margem)}px, ${top}px, 0)`;
    s.fundo = top + s.h; s.visivel = true;
  });
  const meio = vh / 2;
  const naTela = raiox.secoes.find((s) => { const r = s.el.getBoundingClientRect(); return r.top <= meio && r.bottom >= meio; });
  raioxSeguir(naTela?.el || null);
  raiox.itens.forEach((i) => {
    const r = i.el.getBoundingClientRect();
    const visivel = r.width > 0 && r.bottom > navH && r.top < vh && r.right > 0 && r.left < vw && getComputedStyle(i.el).visibility !== "hidden";
    if (!visivel) { i.rot.style.visibility = "hidden"; return; }
    const w = i.rot.offsetWidth, h = i.rot.offsetHeight;
    const x = Math.min(Math.max(r.left, 6), limiteDireita - w - 6);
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
  // o Raio-X da página também acende o caminho da energia dentro da casa
  casa?.setRaioX(ligar || botaoEnergia?.getAttribute("aria-pressed") === "true");
  secCasa?.classList.toggle("energia-ligada", ligar || botaoEnergia?.getAttribute("aria-pressed") === "true");
  if (ligar) {
    raioxMontarCamada(); raioxMontarPainel();
    raiox.tick = raioxPosicionar; gsap.ticker.add(raiox.tick);
    if (!reduzMovimento) {
      const cel = matchMedia("(max-width: 700px)").matches;
      gsap.from(raiox.painel, { xPercent: cel ? 0 : 105, yPercent: cel ? 100 : 0, duration: 0.7, ease: "expo.out" });
      gsap.from(raiox.camada.children, { autoAlpha: 0, y: 8, stagger: 0.015, duration: 0.4, ease: "power2.out", delay: 0.1 });
    }
  } else {
    gsap.ticker.remove(raiox.tick);
    raiox.camada?.remove(); raiox.painel?.remove();
    raiox.camada = raiox.painel = null; raiox.secoes = []; raiox.itens = []; raioxAtual = null;
  }
}
{
  const b = document.createElement("button");
  b.type = "button"; b.className = "raiox-botao"; b.setAttribute("aria-pressed", "false"); b.setAttribute("data-cursor", "ver por dentro");
  b.innerHTML = '<span class="raiox-botao__icone" aria-hidden="true"></span><span>Raio-X</span><kbd aria-hidden="true">X</kbd>';
  b.title = "Mostrar como este site foi feito (tecla X)";
  b.addEventListener("click", () => alternarRaiox());
  document.body.append(b);
  raiox.botao = b;
  addEventListener("keydown", (e) => {
    if (e.key !== "x" && e.key !== "X") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t.closest?.("input, textarea, select, [contenteditable='true']") || t.isContentEditable) return;
    alternarRaiox();
  });
  const topo = document.getElementById("topo");
  if (topo) {
    const marcar = (st) => document.body.classList.toggle("na-abertura", st.progress < 1);
    ScrollTrigger.create({ trigger: topo, start: "top top", end: "bottom 60%", onUpdate: marcar, onRefresh: marcar });
    document.body.classList.toggle("na-abertura", scrollY < topo.offsetHeight * 0.5);
  }
}
window.raioX = (on) => alternarRaiox(on === undefined ? undefined : !!on);

/* ------------------------------------------------------------------ pausa animações em aba escondida */
document.addEventListener("visibilitychange", () => document.body.classList.toggle("pausado", document.hidden));
addEventListener("load", () => ScrollTrigger.refresh());
