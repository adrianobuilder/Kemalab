// Efeitos globais: nav viva, barra de progresso, cursor próprio, botões magnéticos,
// a luz de cobogó que atravessa a página e o MODO RAIO-X (botão e tecla X).
import { gsap, ScrollTrigger, lenis, reduz, mouseFino, gravando, rolarPara } from "./nucleo.js";

const raiz = document.documentElement;

/* ------------------------------------------------ nav */
function ligarNav() {
  const nav = document.querySelector("[data-nav]");
  if (!nav) return;
  const topo = document.getElementById("topo");
  let barra = null, escondida = null, escura = null;
  const set = (cls, v, atual) => { if (v !== atual) nav.classList.toggle(cls, v); return v; };
  const escuras = [...document.querySelectorAll("#planta, #antes-depois, #metodo, #contato, .rodape")];
  let ultimoY = scrollY;
  const atualizar = () => {
    const y = scrollY;
    const fimTopo = topo ? topo.offsetTop + topo.offsetHeight - innerHeight * 0.5 : innerHeight;
    barra = set("nav--barra", y > fimTopo, barra);
    const desce = y > ultimoY + 2, sobe = y < ultimoY - 2;
    if (y > fimTopo + 200 && desce) escondida = set("nav--escondida", true, escondida);
    else if (sobe || y < fimTopo) escondida = set("nav--escondida", false, escondida);
    ultimoY = y;
    const meio = 40;
    const sobreEscura = escuras.some((el) => { const r = el.getBoundingClientRect(); return r.top <= meio && r.bottom >= meio; });
    escura = set("nav--escura", sobreEscura, escura);
  };
  addEventListener("scroll", atualizar, { passive: true });
  addEventListener("resize", atualizar, { passive: true });
  atualizar();
  // link ativo
  const links = [...nav.querySelectorAll(".nav__links a")];
  links.forEach((a) => {
    const s = document.querySelector(a.getAttribute("href"));
    if (!s) return;
    ScrollTrigger.create({ trigger: s, start: "top 45%", end: "bottom 45%", onToggle: (st) => a.classList.toggle("ativo", st.isActive) });
  });
}

/* ------------------------------------------------ barra de progresso */
function ligarProgresso() {
  const b = document.createElement("div");
  b.className = "progresso";
  b.setAttribute("aria-hidden", "true");
  document.body.append(b);
  const set = gsap.quickSetter(b, "scaleX");
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: (st) => set(st.progress) });
}

/* ------------------------------------------------ cursor próprio (só mouse) */
function ligarCursor() {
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
  }, { passive: true });
  document.addEventListener("pointerover", (ev) => {
    const t = ev.target;
    const rot = t.closest("[data-cursor]");
    if (rot) return setEstado("rotulo", rot.dataset.cursor);
    if (t.tagName === "CANVAS" && t.closest("#planta")) return setEstado("rotulo", "arraste");
    if (t.closest("input, textarea, select")) return setEstado("escondido");
    if (t.closest("a, button, summary, label, [role='slider']")) return setEstado("link");
    setEstado("");
  });
  document.addEventListener("pointerleave", () => c.classList.remove("cursor--visivel"));
  document.addEventListener("pointerdown", () => c.classList.add("cursor--aperta"));
  document.addEventListener("pointerup", () => c.classList.remove("cursor--aperta"));
}

/* ------------------------------------------------ botões magnéticos */
function ligarMagneticos() {
  if (!mouseFino || reduz) return;
  const ativos = new Map();
  let atual = null;
  document.addEventListener("pointermove", (ev) => {
    if (ev.pointerType !== "mouse") return;
    const el = ev.target.closest(".botao, [data-magnetico]");
    if (atual && atual !== el) { const s = ativos.get(atual); if (s) { s.tx = 0; s.ty = 0; } atual = null; }
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
    const m = Math.min(16, Math.max(r.width, r.height) * 0.16);
    const s = ativos.get(el) || { x: 0, y: 0 };
    s.tx = gsap.utils.clamp(-m, m, dx * 0.32);
    s.ty = gsap.utils.clamp(-m, m, dy * 0.32);
    ativos.set(el, s); atual = el;
  }, { passive: true });
  gsap.ticker.add(() => {
    ativos.forEach((s, el) => {
      s.x += (s.tx - s.x) * 0.16; s.y += (s.ty - s.y) * 0.16;
      if (el !== atual && Math.abs(s.x) < 0.05 && Math.abs(s.y) < 0.05) { el.style.translate = ""; ativos.delete(el); return; }
      el.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
    });
  });
}

/* ------------------------------------------------ luz de cobogó (assinatura) */
function ligarLuzCobogo() {
  const camada = document.querySelector(".luz-cobogo");
  if (!camada || matchMedia("(max-width: 720px)").matches) return;
  const secs = [...document.querySelectorAll("section[data-luz]")];
  let luz = -1;
  const atualizar = () => {
    const y = scrollY;
    // a sombra desliza devagar, como o sol andando
    camada.style.setProperty("--lx", (-(y * 0.12) % 168).toFixed(1) + "px");
    camada.style.setProperty("--ly", ((y * 0.05) % 168).toFixed(1) + "px");
    camada.style.setProperty("--mx", (40 + 30 * Math.sin(y / 2600)).toFixed(1) + "%");
    const meio = innerHeight * 0.5;
    const on = secs.some((s) => { const r = s.getBoundingClientRect(); return r.top < meio && r.bottom > meio * 0.6; }) ? 1 : 0;
    if (on !== luz) { luz = on; camada.style.setProperty("--luz", on ? ".72" : "0"); }
  };
  addEventListener("scroll", atualizar, { passive: true });
  atualizar();
}

/* ------------------------------------------------ MODO RAIO-X */
const NOMES = { topo: "Abertura", estudio: "O estúdio", planta: "A planta que vira casa", "antes-depois": "Antes e depois", projetos: "Projetos", metodo: "Método", proposta: "Proposta", perguntas: "Perguntas", contato: "Contato" };
const GLOBAIS = [
  "Rolagem suave (Lenis)",
  "Animações com GSAP e ScrollTrigger",
  "Sombra de cobogó que atravessa a página (SVG com máscara e perspectiva)",
  "Grão de filme por cima de tudo (SVG feTurbulence)",
  "Cursor próprio que segue o mouse com atraso",
  "Botões magnéticos",
  "Menu que some ao descer e volta ao subir",
  "Barra de progresso da rolagem",
  "Modo Raio-X (este painel)"
];
const separar = (t) => (t || "").split(/\s+·\s+/).map((s) => s.trim()).filter(Boolean);
const nomeDe = (s) => s.dataset.raioxNome || NOMES[s.id] || s.querySelector("h2")?.textContent.trim().slice(0, 40) || (s.classList.contains("rodape") ? "Rodapé" : "Seção");
const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const raiox = { ligado: false, camada: null, painel: null, botao: null, secoes: [], itens: [], tick: null };
const alvos = () => [...document.querySelectorAll("section[data-raiox], footer[data-raiox]")];

function montarCamada() {
  raiox.camada?.remove();
  const camada = document.createElement("div");
  camada.className = "raiox-camada";
  camada.setAttribute("aria-hidden", "true");
  raiox.secoes = alvos().map((el) => {
    const rot = document.createElement("div");
    rot.className = "raiox-secao";
    rot.innerHTML = `<b>${esc(nomeDe(el))}</b>` + separar(el.dataset.raiox).map((t) => `<span>${esc(t)}</span>`).join("");
    camada.append(rot);
    return { el, rot };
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
  alvos().forEach((s) => separar(s.dataset.raiox).forEach((t) => add(t, s)));
  GLOBAIS.forEach((t) => add(t, "pagina"));
  const linhas = [...mapa.entries()].map(([t, secs]) => {
    const chips = [...secs].map((s) => s === "pagina"
      ? '<span class="raiox-painel__chip raiox-painel__chip--pagina">página inteira</span>'
      : `<button type="button" class="raiox-painel__chip" data-ir="${s.id ? "#" + s.id : ""}">${esc(nomeDe(s))}</button>`).join("");
    const ids = [...secs].map((x) => (x === "pagina" ? "pagina" : x.id || "rodape")).join(" ");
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
        <em>${mapa.size} técnicas em ${alvos().length} partes</em>
      </button>
      <button type="button" class="raiox-painel__fechar" aria-label="Desligar o Raio-X">×</button>
    </header>
    <div class="raiox-painel__corpo">
      <p class="raiox-painel__texto">Feito pelo Claude Code numa conversa: abertura gerada no Seedance 2.5 (Magnific), imagens no Nano Banana Pro, maquete 3D em Three.js com móveis e luz da Poly Haven (CC0), animação com GSAP, rolagem com Lenis. Sem construtor de sites e sem template.</p>
      <ol class="raiox-painel__lista">${linhas}</ol>
      <p class="raiox-painel__dica">Aperte <kbd>X</kbd> para ligar e desligar. Cada contorno tracejado é uma técnica. Na maquete 3D, o Raio-X mostra a planta azul.</p>
    </div>`;
  document.body.append(p);
  raiox.painel = p;
  const alca = p.querySelector(".raiox-painel__alca");
  if (matchMedia("(max-width: 700px)").matches) { p.classList.add("raiox-painel--recolhido"); alca.setAttribute("aria-expanded", "false"); }
  alca.addEventListener("click", () => { const rec = p.classList.toggle("raiox-painel--recolhido"); alca.setAttribute("aria-expanded", String(!rec)); });
  p.querySelector(".raiox-painel__fechar").addEventListener("click", () => alternar(false));
  p.addEventListener("click", (e) => { const b = e.target.closest("[data-ir]"); if (b && b.dataset.ir) rolarPara(b.dataset.ir); });
}

let atualSec = null;
function seguir(sec) {
  if (!raiox.painel || sec === atualSec) return;
  atualSec = sec;
  const id = sec ? (sec.id || "rodape") : "";
  let primeiro = null;
  raiox.painel.querySelectorAll(".raiox-painel__lista li").forEach((li) => {
    const sim = !!id && li.dataset.secoes.split(" ").includes(id);
    li.classList.toggle("is-atual", sim);
    if (sim && !primeiro) primeiro = li;
  });
  const corpo = raiox.painel.querySelector(".raiox-painel__corpo");
  if (primeiro && corpo && !raiox.painel.matches(":hover")) corpo.scrollTo({ top: primeiro.offsetTop - 16, behavior: reduz ? "auto" : "smooth" });
}

function posicionar() {
  const navH = (document.querySelector("[data-nav]")?.getBoundingClientRect().bottom || 0) + 8;
  const vh = innerHeight, vw = innerWidth, m = vw < 700 ? 10 : 18;
  raiox.secoes.forEach((s) => {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < navH + 40 || r.top > vh - 40 || r.height === 0) { s.rot.style.visibility = "hidden"; s.visivel = false; return; }
    const h = s.rot.offsetHeight;
    const top = Math.min(Math.max(r.top + m, navH), r.bottom - h - m);
    s.rot.style.visibility = "visible";
    s.rot.style.transform = `translate3d(${Math.max(m, r.left + m)}px, ${top}px, 0)`;
    s.fundo = top + h; s.visivel = true;
  });
  const naTela = raiox.secoes.find((s) => { const r = s.el.getBoundingClientRect(); return r.top <= vh / 2 && r.bottom >= vh / 2; });
  seguir(naTela?.el || null);
  raiox.itens.forEach((i) => {
    const r = i.el.getBoundingClientRect();
    const vis = r.width > 0 && r.bottom > navH && r.top < vh && r.right > 0 && r.left < vw;
    if (!vis) { i.rot.style.visibility = "hidden"; return; }
    const w = i.rot.offsetWidth, h = i.rot.offsetHeight;
    const x = Math.min(Math.max(r.left, 6), vw - w - 6);
    let y = Math.min(Math.max(r.top - h - 4, navH), vh - h - 6);
    if (i.sec?.visivel && y < i.sec.fundo + 6) y = Math.min(i.sec.fundo + 6, vh - h - 6);
    i.rot.style.visibility = "visible";
    i.rot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  });
}

function alternar(forcar) {
  const ligar = typeof forcar === "boolean" ? forcar : !raiox.ligado;
  if (ligar === raiox.ligado) return;
  raiox.ligado = ligar;
  raiz.classList.toggle("raiox", ligar);
  raiox.botao?.setAttribute("aria-pressed", String(ligar));
  document.dispatchEvent(new CustomEvent("raiox", { detail: { ligado: ligar } }));
  if (ligar) {
    montarCamada(); montarPainel();
    raiox.tick = posicionar;
    gsap.ticker.add(raiox.tick);
    if (!reduz) {
      const cel = matchMedia("(max-width: 700px)").matches;
      gsap.from(raiox.painel, { xPercent: cel ? 0 : 105, yPercent: cel ? 100 : 0, duration: 0.7, ease: "expo.out" });
      gsap.from(raiox.camada.children, { autoAlpha: 0, y: 8, stagger: 0.015, duration: 0.4, ease: "power2.out", delay: 0.1 });
    }
  } else {
    gsap.ticker.remove(raiox.tick);
    raiox.camada?.remove(); raiox.painel?.remove();
    raiox.camada = raiox.painel = null; raiox.secoes = []; raiox.itens = []; atualSec = null;
  }
}

function ligarRaiox() {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "raiox-botao";
  b.setAttribute("aria-pressed", "false");
  b.setAttribute("data-cursor", "ver por dentro");
  b.title = "Mostrar como este site foi feito (tecla X)";
  b.innerHTML = '<span class="raiox-botao__icone" aria-hidden="true"></span><span>Raio-X</span><kbd aria-hidden="true">X</kbd>';
  b.addEventListener("click", () => alternar());
  document.body.append(b);
  raiox.botao = b;
  addEventListener("keydown", (e) => {
    if ((e.key !== "x" && e.key !== "X") || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t.closest?.("input, textarea, select, [contenteditable]") || t.isContentEditable) return;
    alternar();
  });
  // dica uma vez por visita, depois da abertura
  let feita = false;
  try { feita = sessionStorage.getItem("cal-raiox-dica") === "1"; } catch (_) {}
  if (!feita && !gravando) {
    const mostrar = () => {
      if (raiox.ligado) return;
      if (document.body.classList.contains("na-abertura")) { setTimeout(mostrar, 3000); return; }
      b.classList.add("raiox-botao--dica");
      try { sessionStorage.setItem("cal-raiox-dica", "1"); } catch (_) {}
      setTimeout(() => b.classList.remove("raiox-botao--dica"), 5600);
    };
    setTimeout(mostrar, 6000);
  }
  window.raioX = (v) => alternar(typeof v === "boolean" ? v : undefined);
}

export function iniciarEfeitos() {
  ligarNav();
  ligarProgresso();
  ligarCursor();
  ligarMagneticos();
  ligarLuzCobogo();
  ligarRaiox();
  void lenis;
}
