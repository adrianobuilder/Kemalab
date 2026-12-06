// Seção O processo, no aplicativo: uma cena presa à rolagem com o celular como peça principal.
// A rolagem passa pelas 4 etapas (1ª consulta, plano inicial, ajustes, vira hábito) e o celular
// mostra cada uma. Os 4 botões trocam a rotina dentro do mesmo celular, em qualquer etapa.
// Tudo é desenhado a partir de um número só, o progresso da cena (render(P)), então ir e voltar
// com a rolagem nunca deixa a tela num estado errado.
import { Nutri } from "./nucleo.js";
import { ROTINAS, ORDEM_ROTINAS, PASSOS, horaTexto } from "./dados.js";
import { rolo, rolar } from "./rolo.js";

const { gsap, ScrollTrigger, lenis, reduz, marcarPronto } = Nutri;
const secao = document.getElementById("processo");
const palco = secao.querySelector("[data-cena-palco]");
const listaPassos = secao.querySelector("[data-passos]");
const caixaBotoes = secao.querySelector("[data-botoes]");
const frase = secao.querySelector("[data-frase]");
const foneLugar = secao.querySelector("[data-fone-lugar]");
const fone = secao.querySelector("[data-fone]");
const reflexo = fone.querySelector(".fone__reflexo");
const corpo = secao.querySelector("[data-app-corpo]");
const chip = secao.querySelector("[data-app-chip]");
const trocaDia = [...secao.querySelector("[data-app-dia]").children];
const trocaTitulo = [...secao.querySelector("[data-app-titulo]").children];
const meta = secao.querySelector("[data-app-meta]");
const folha = secao.querySelector("[data-app-folha]");
const balaoEu = secao.querySelector("[data-balao-eu]");
const balaoCora = secao.querySelector("[data-balao-cora]");
const abaHoje = secao.querySelector('[data-aba="hoje"]');
const abaMsg = secao.querySelector('[data-aba="msg"]');
const CURTO = { escritorio: "Escritório", plantao: "Plantão", treino6: "Treino 6h", filhos: "Filhos" };
// onde cada etapa fica "parada" (para os cliques e os ganchos)
const PONTO_DA_ETAPA = [0.17, 0.45, 0.635, 0.95];

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const faixa = (p, a, b) => clamp01((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const suave = gsap.parseEase("power2.inOut");
const sai = gsap.parseEase("power3.out");
const criar = (pai, tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; pai?.append(e); return e; };

/* ------------------------------------------------------------------ etapas (lista numerada) */
const passos = PASSOS.map((p, i) => {
  const li = listaPassos.children[i];
  li.innerHTML = `<h3 class="passo__topo"><button type="button" aria-controls="passo-${i}"><span class="passo__n">0${i + 1}</span><span class="passo__nome"><span class="passo__quando">${p.quando}</span><span class="passo__titulo">${p.titulo}</span></span></button></h3><div class="passo__corpo" id="passo-${i}"><div><p class="passo__titulo-cel" aria-hidden="true">${p.titulo}</p><p>${p.texto}</p></div></div>`;
  return { li, botao: li.querySelector("button") };
});
let passoAtivo = -1;
function marcarPasso(n) {
  if (n === passoAtivo) return;
  passoAtivo = n;
  passos.forEach((p, i) => {
    p.li.classList.toggle("is-ativo", i === n);
    p.li.classList.toggle("is-feito", i < n);
    p.botao.setAttribute("aria-current", i === n ? "step" : "false");
  });
}

/* ------------------------------------------------------------------ botões de rotina */
let atual = "escritorio";
let rotina = ROTINAS[atual];
const botoes = ORDEM_ROTINAS.map((id) => {
  const r = ROTINAS[id];
  const b = criar(caixaBotoes, "button", "rotina-botao");
  b.type = "button";
  b.dataset.rotina = id;
  b.setAttribute("aria-pressed", String(id === atual));
  b.innerHTML = `<span class="rotina-botao__titulo">${r.titulo}</span><span class="rotina-botao__sub">${r.sub}</span><span class="rotina-botao__curto">${CURTO[id]}</span>`;
  return b;
});

/* ------------------------------------------------------------------ itens do celular */
const MAX_AG = 5;
const G = { r1: 58, g1: 12, r2: 26, c2: 62, g2: 6, c4: 74, g4: 10 };
const ags = Array.from({ length: MAX_AG }, () => {
  const el = criar(corpo, "div", "ag");
  const hora = criar(el, "span", "ag__hora");
  const bloco = criar(el, "span", "ag__bloco");
  const txt = criar(bloco, "span", "ag__txt");
  const sub = criar(bloco, "span", "ag__sub");
  return { el, hora, bloco, txt, sub, f: -1 };
});
const refs = Array.from({ length: 4 }, () => {
  const el = criar(corpo, "div", "ref");
  const hora = criar(el, "span", "ref__hora");
  const txt = criar(el, "span", "ref__txt");
  const nome = criar(txt, "span", "ref__nome");
  const prato = criar(txt, "span", "ref__prato");
  const tag = criar(el, "span", "ref__tag", "ajuste da semana 3");
  return { el, hora, txt, nome, prato, tag, rolo: null, trocando: false };
});

const textoAgenda = (a) => ({
  hora: a.ate ? `até ${horaTexto(a.b)}` : horaTexto(a.h),
  txt: a.txt,
  sub: [a.ate ? "" : a.b != null ? `das ${horaTexto(a.h)} às ${horaTexto(a.b)}` : "", a.extra || ""].filter(Boolean).join(" · ")
});
// a hora de cada refeição é sempre um "rolo" de duas posições: a de antes e a depois do ajuste
function montarHora(j, r) {
  const m = r.refeicoes[j];
  const depois = r.ajuste && r.ajuste.k === m.k ? r.ajuste.para : m.h;
  refs[j].rolo = rolo(refs[j].hora, horaTexto(m.h), horaTexto(depois));
  refs[j].ajustada = depois !== m.h;
}
function escreverTudo(r) {
  r.agenda.forEach((a, i) => { const t = textoAgenda(a); ags[i].hora.textContent = t.hora; ags[i].txt.textContent = t.txt; ags[i].sub.textContent = t.sub; ags[i].el.dataset.tipo = a.tipo; });
  r.refeicoes.forEach((m, j) => { refs[j].nome.textContent = m.nome; refs[j].prato.textContent = m.prato; montarHora(j, r); });
  chip.textContent = r.chip;
  frase.textContent = r.frase;
  balaoEu.textContent = r.ajuste.pede;
  balaoCora.textContent = r.ajuste.responde;
  fone.setAttribute("aria-label", `Aplicativo de demonstração, rotina ${r.titulo.toLowerCase()}: ${r.refeicoes.map((m) => `${horaTexto(m.h)} ${m.nome.toLowerCase()}, ${m.prato}`).join("; ")}.`);
}

/* ------------------------------------------------------------------ posições (calculadas por rotina) */
function calcLayout(r) {
  const nA = r.agenda.length;
  const L = { a: [], m: [] };
  const lista = [
    ...r.agenda.map((a, i) => ({ t: "a", i, h: a.h })),
    ...r.refeicoes.map((m, j) => ({ t: "m", i: j, h: m.h }))
  ].sort((x, y) => x.h - y.h || (x.t === "m" ? -1 : 1));
  let y = 0;
  lista.forEach((it) => {
    if (it.t === "a") { L.a[it.i] = { y1: it.i * (G.r1 + G.g1), y2: y, on: 1 }; y += G.r2 + G.g2; }
    else { L.m[it.i] = { y2: y, y4: it.i * (G.c4 + G.g4) }; y += G.c2 + G.g2; }
  });
  for (let i = nA; i < MAX_AG; i++) L.a[i] = { y1: i * (G.r1 + G.g1), y2: Math.max(0, y - G.r2), on: 0 };
  return L;
}
let Lvelho = null, Lnovo = calcLayout(rotina);
const mistura = { t: 1 };
function layoutAtual() {
  if (mistura.t >= 1 || !Lvelho) return Lnovo;
  const t = mistura.t, mix = (A, B) => { const o = {}; for (const k in B) o[k] = lerp(A[k] ?? B[k], B[k], t); return o; };
  return { a: Lnovo.a.map((b, i) => mix(Lvelho.a[i], b)), m: Lnovo.m.map((b, j) => mix(Lvelho.m[j], b)) };
}

/* ------------------------------------------------------------------ desenho a partir do progresso */
let P = 0, ultimoAba = null, kFone = 1;
function render(p = P) {
  P = p;
  const L = layoutAtual();
  marcarPasso(p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3);

  // 1. 1ª consulta: a agenda do dia vai sendo preenchida, linha por linha
  const a1 = faixa(p, -0.04, 0.17);
  // 2. plano inicial: as linhas encolhem e as refeições entram nos intervalos
  const c = suave(faixa(p, 0.26, 0.35));
  const ent = faixa(p, 0.29, 0.44);
  // 3. ajustes: a conversa sobe, a hora do lanche rola para o novo horário
  const sobe = sai(faixa(p, 0.51, 0.55)), desce = suave(faixa(p, 0.665, 0.69));
  const folhaP = sobe * (1 - desce);
  const b1 = sai(faixa(p, 0.54, 0.57)), b2 = sai(faixa(p, 0.58, 0.61));
  const adj = suave(faixa(p, 0.685, 0.72));
  // 4. vira hábito: somem os horários e a agenda, ficam só os pratos
  const hab = suave(faixa(p, 0.77, 0.88));

  ags.forEach((g, i) => {
    const l = L.a[i];
    const f = sai(clamp01(a1 * (rotina.agenda.length + 1) - i));
    const op = l.on * Math.min(1, f * 1.6) * (1 - hab);
    const y = lerp(l.y1, l.y2, c);
    const h = lerp(G.r1, G.r2, c);
    g.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    g.el.style.height = `${h.toFixed(1)}px`;
    g.el.style.opacity = op.toFixed(3);
    g.el.style.visibility = op < 0.01 ? "hidden" : "visible";
    if (Math.abs(f - g.f) > 0.002) { g.f = f; g.bloco.style.clipPath = f >= 1 ? "none" : `inset(0 ${((1 - f) * 100).toFixed(1)}% 0 0 round 10px)`; }
    g.sub.style.opacity = (1 - Math.min(1, c * 2)).toFixed(3);
  });
  refs.forEach((r, j) => {
    const l = L.m[j];
    const e = sai(clamp01(ent * 5 - j));
    const y = lerp(l.y2, l.y4, hab);
    r.el.style.transform = `translate3d(${((1 - e) * 28).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    r.el.style.height = `${lerp(G.c2, G.c4, hab).toFixed(1)}px`;
    r.el.style.opacity = e.toFixed(3);
    r.el.style.visibility = e < 0.01 ? "hidden" : "visible";
    r.el.style.setProperty("--hw", `${lerp(52, 0, hab).toFixed(1)}px`);
    r.hora.style.opacity = (1 - Math.min(1, hab * 2)).toFixed(3);
    if (!r.trocando && r.rolo) r.rolo.set(adj);
    const tagOp = r.ajustada ? adj * (1 - hab) : 0;
    r.tag.style.opacity = tagOp.toFixed(3);
    r.el.classList.toggle("is-destaque", tagOp > 0.5);
  });

  trocaDia[0].style.opacity = (1 - c).toFixed(3); trocaDia[1].style.opacity = c.toFixed(3);
  trocaTitulo[0].style.opacity = (1 - c).toFixed(3); trocaTitulo[1].style.opacity = c.toFixed(3);
  folha.style.transform = `translate3d(0, ${((1 - folhaP) * 110).toFixed(2)}%, 0)`;
  balaoEu.style.opacity = b1.toFixed(3); balaoEu.style.transform = `translate3d(0, ${((1 - b1) * 8).toFixed(1)}px, 0)`;
  balaoCora.style.opacity = b2.toFixed(3); balaoCora.style.transform = `translate3d(0, ${((1 - b2) * 8).toFixed(1)}px, 0)`;
  const aba = folhaP > 0.5 ? "msg" : "hoje";
  if (aba !== ultimoAba) { ultimoAba = aba; abaHoje.classList.toggle("is-ativa", aba === "hoje"); abaMsg.classList.toggle("is-ativa", aba === "msg"); }
  meta.style.opacity = hab.toFixed(3);
  meta.style.transform = `translate3d(0, ${((1 - hab) * 8).toFixed(1)}px, 0)`;

  // o vidro: inclinação suave (até 8 graus) e um reflexo que anda com a rolagem
  const ry = reduz ? 0 : lerp(-8, 0, suave(clamp01(p / 0.9)));
  const dx = -(160 - 160 * kFone);
  fone.style.transform = `translate3d(${dx.toFixed(1)}px, 0, 0) scale(${kFone}) rotateY(${ry.toFixed(2)}deg)`;
  reflexo.style.transform = `translate3d(0, ${lerp(-30, 12, p).toFixed(2)}%, 0)`;
}

/* ------------------------------------------------------------------ troca de rotina */
let trocaTl = null;
function trocar(id, instantaneo = false) {
  if (!ROTINAS[id]) return;
  if (trocaTl) { trocaTl.progress(1); trocaTl = null; }
  if (id === atual) return;
  atual = id;
  const novo = ROTINAS[id];
  botoes.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.rotina === id)));
  Lvelho = layoutAtual();
  Lnovo = calcLayout(novo);
  const velho = rotina;
  rotina = novo;

  if (instantaneo || reduz) {
    mistura.t = 1;
    escreverTudo(novo);
    render(P);
    return;
  }
  const tl = gsap.timeline({ onComplete: () => { if (trocaTl === tl) trocaTl = null; } });
  trocaTl = tl;
  mistura.t = 0;
  tl.to(mistura, { t: 1, duration: 0.7, ease: "power2.inOut", onUpdate: () => render(P) }, 0.1);
  // cada cartão troca sozinho: sai (0,15 s, y -8) e entra (0,4 s, y 8 > 0); a hora rola
  refs.forEach((r, j) => {
    const t = j * 0.06, m = novo.refeicoes[j];
    tl.to(r.txt, { autoAlpha: 0, y: -8, duration: 0.15, ease: "power1.in" }, t)
      .call(() => { r.nome.textContent = m.nome; r.prato.textContent = m.prato; }, null, t + 0.15)
      .fromTo(r.txt, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out", immediateRender: false }, t + 0.16);
    // hora: o que está na tela agora rola para o horário novo (já considerando o ajuste)
    const vm = velho.refeicoes[j];
    const agora = horaTexto(r.ajustada && P >= 0.703 ? velho.ajuste.para : vm.h);
    const depoisAjuste = novo.ajuste.k === m.k ? novo.ajuste.para : m.h;
    const destino = horaTexto(depoisAjuste !== m.h && P >= 0.703 ? depoisAjuste : m.h);
    r.trocando = true;
    tl.call(() => {
      r.hora.setAttribute("aria-label", agora);
      rolar(gsap, r.hora, destino, { duration: 0.45, stagger: 0.03, fim: () => { r.trocando = false; montarHora(j, novo); render(P); } });
    }, null, t);
  });
  ags.forEach((g, i) => {
    const a = novo.agenda[i];
    const t = i * 0.05;
    tl.to([g.hora, g.bloco], { autoAlpha: 0, y: -6, duration: 0.15, ease: "power1.in" }, t);
    tl.call(() => {
      if (a) { const tx = textoAgenda(a); g.hora.textContent = tx.hora; g.txt.textContent = tx.txt; g.sub.textContent = tx.sub; g.el.dataset.tipo = a.tipo; }
    }, null, t + 0.15);
    tl.fromTo([g.hora, g.bloco], { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out", immediateRender: false }, t + 0.16);
  });
  tl.to([chip, frase], { autoAlpha: 0, duration: 0.15 }, 0)
    .call(() => { chip.textContent = novo.chip; frase.textContent = novo.frase; balaoEu.textContent = novo.ajuste.pede; balaoCora.textContent = novo.ajuste.responde; fone.setAttribute("aria-label", `Aplicativo de demonstração, rotina ${novo.titulo.toLowerCase()}.`); }, null, 0.15)
    .to([chip, frase], { autoAlpha: 1, duration: 0.35 }, 0.18);
  tl.call(() => { ags.forEach((g) => gsap.set([g.hora, g.bloco], { clearProps: "opacity,visibility,transform" })); render(P); }, null, 0.8);
}
botoes.forEach((b) => b.addEventListener("click", () => trocar(b.dataset.rotina)));

/* ------------------------------------------------------------------ tamanho do celular */
function medirFone() {
  const largo = innerWidth >= 1024;
  let k;
  if (largo) k = Math.min(1, (innerHeight - 72) / 656);
  else {
    // o palco preso tem a altura travada pelo ScrollTrigger: mede pelo conteúdo (do topo das etapas ao aviso)
    const aviso = secao.querySelector(".cena__aviso");
    const conteudo = aviso.getBoundingClientRect().bottom - listaPassos.getBoundingClientRect().top + 12;
    const outros = conteudo - foneLugar.getBoundingClientRect().height;
    const larg = palco.clientWidth || innerWidth - 40;
    k = Math.min(1, (innerHeight - outros - 14) / 656, larg / 320);
  }
  kFone = Math.max(0.55, +k.toFixed(4));
  foneLugar.style.setProperty("--k", kFone);
  render(P);
}

/* ------------------------------------------------------------------ montagem */
escreverTudo(rotina);
medirFone();
render(0);

let st = null;
const proxy = { p: 0 };
if (reduz) {
  // sem movimento: as etapas viram abas e o celular mostra a etapa escolhida, parado
  render(PONTO_DA_ETAPA[1]);
  passos.forEach((p, i) => p.botao.addEventListener("click", () => render(PONTO_DA_ETAPA[i])));
  addEventListener("resize", medirFone);
} else {
  const anim = gsap.fromTo(proxy, { p: 0 }, { p: 1, ease: "none", paused: true });
  // o ScrollTrigger move a animação sem eventos quando a rolagem pula (link, gancho, refresh):
  // a tela é desenhada a cada quadro em que o progresso mudou, e nunca fica para trás
  let pDesenhado = -1;
  gsap.ticker.add(() => { if (proxy.p !== pDesenhado) { pDesenhado = proxy.p; render(proxy.p); } });
  const mm = gsap.matchMedia();
  mm.add({ largo: "(min-width: 1024px)", estreito: "(max-width: 1023px)" }, (ctx) => {
    const { largo } = ctx.conditions;
    if (largo) secao.classList.add("is-presa");
    requestAnimationFrame(medirFone);
    st = ScrollTrigger.create({
      trigger: largo ? secao : palco, pin: true, start: "top top",
      end: "+=300%", scrub: 0.6, anticipatePin: 1, animation: anim, invalidateOnRefresh: true,
      onRefreshInit: () => medirFone(),
      // no celular a nav sai da frente enquanto o palco está preso (ele ocupa a tela inteira)
      onToggle: (s) => { if (!largo) document.body.classList.toggle("palco-preso", s.isActive); }
    });
    return () => { secao.classList.remove("is-presa"); document.body.classList.remove("palco-preso"); st = null; };
  });
  addEventListener("resize", () => requestAnimationFrame(medirFone));

  function irPara(n) {
    if (!st) return;
    const y = st.start + PONTO_DA_ETAPA[n] * (st.end - st.start);
    if (lenis) lenis.scrollTo(y, { duration: 1.1, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), force: true });
    else scrollTo({ top: y, behavior: "smooth" });
  }
  passos.forEach((p, i) => p.botao.addEventListener("click", () => irPara(i)));
  window.__processo = { acender: (n) => irPara(Math.max(0, Math.min(3, (n | 0) - 1))), etapa: (n) => irPara(Math.max(0, Math.min(3, (n | 0) - 1))), st: () => st };

  // entrada (uma vez): o celular sobe 24 px, os botões e as etapas entram em sequência
  const entram = [...secao.querySelectorAll(".cena__cabeca .texto, .passo, .cena__aviso, .cena__rotinas-rotulo, .rotina-botao, .cena__frase")];
  gsap.set(entram, { autoAlpha: 0, y: 16 });
  gsap.set(foneLugar, { autoAlpha: 0, y: 24 });
  let feito = false;
  const entrar = (rapido) => {
    if (feito) return;
    feito = true;
    if (rapido) { gsap.set([...entram, foneLugar], { autoAlpha: 1, y: 0 }); return; }
    gsap.to(entram, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05, delay: 0.1 });
    gsap.to(foneLugar, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", delay: 0.2 });
  };
  ScrollTrigger.create({ trigger: secao, start: "top 70%", once: true, onEnter: () => entrar(false) });
  document.addEventListener("nutri:pulo", () => { if (secao.getBoundingClientRect().top < innerHeight * 0.5) entrar(true); });
}
if (reduz) window.__processo = { acender: (n) => render(PONTO_DA_ETAPA[Math.max(0, Math.min(3, (n | 0) - 1))]), etapa: () => {}, st: () => null };

/* ------------------------------------------------------------------ ganchos da gravação */
const dia = window.__dia = window.__dia || {};
dia.rotina = (id) => { if (typeof id === "number") id = ORDEM_ROTINAS[id - 1]; trocar(id); };
Object.defineProperty(dia, "atual", { get: () => atual, configurable: true });
window.__rotina = (n) => trocar(ORDEM_ROTINAS[Math.max(1, Math.min(4, n | 0)) - 1]);
document.fonts?.ready.then(() => { medirFone(); ScrollTrigger.refresh(); });
marcarPronto("rotinas");
marcarPronto("processo");
