// Seção 2, A diferença: cena presa à rolagem. A dieta de 3 em 3 horas cai em cima da rotina
// (trânsito, reunião, treino); depois os pontos deslizam para os intervalos do dia, deixando
// um rastro do horário antigo, e viram 4 refeições com o motivo de cada horário.
import { Nutri } from "./nucleo.js";
import { ROTINAS, DIFERENCA, horaTexto } from "./dados.js";
import { montarRegua, desenhar, pronta } from "./regua.js";

const { gsap, ScrollTrigger, lenis, reduz, marcarPronto, entrada } = Nutri;
const secao = document.getElementById("diferenca");
const grade = secao.querySelector(".diferenca__grade");
const cabeca = secao.querySelector(".diferenca__cabeca");
const palco = secao.querySelector("[data-palco]");
const cartao = secao.querySelector("[data-cartao-dif]");
const seletor = secao.querySelector(".seletor");
const botoes = [...seletor.querySelectorAll(".seletor__botao")];
const indicador = seletor.querySelector(".seletor__indicador");
const dica = secao.querySelector(".diferenca__dica");
const corChoque = secao.querySelector(".diferenca__cor-choque");
const corA = secao.querySelector(".diferenca__cor-refeicao .cor-a");
const corB = secao.querySelector(".diferenca__cor-refeicao .cor-b");
const legA = secao.querySelector('[data-leg="a"]');
const legM = secao.querySelector('[data-leg="m"]');
const legB = secao.querySelector('[data-leg="b"]');
const rotina = ROTINAS[DIFERENCA.rotina];
// tempos da cena (progresso de 0 a 1)
const T = { choques: [0.05, 0.12, 0.19], legA: 0.26, sai: 0.36, desliza: [0.40, 0.60], vira: 0.60, notas: 0.60, legB: 0.62 };

function criar(tag, cls, pai, txt) {
  const e = document.createElement(tag);
  e.className = cls;
  if (txt != null) e.textContent = txt;
  pai?.append(e);
  return e;
}

// uma cena = uma régua (deitada ou em pé) com os pontos da dieta, os choques e as notas do plano
function montarCena(alvo, variante) {
  const vertical = variante === "vertical";
  const r = montarRegua(alvo, { variante, tema: "claro", barras: rotina.barras });
  // o rastro e o lugar antigo de cada ponto ficam embaixo dos pontos
  const rastros = DIFERENCA.dieta.map((h) => { const e = criar("i", "rastro em-faixa"); e.style.setProperty("--a", h); e.style.setProperty("--b", h); return e; });
  const fantasmas = DIFERENCA.dieta.map((h) => { const e = criar("i", "ponto-fantasma em-hora"); e.style.setProperty("--h", h); return e; });
  r.camadaPontos.prepend(...rastros, ...fantasmas);
  const pontos = DIFERENCA.dieta.map((h, i) => {
    const p = r.addPonto(`d${i}`, h);
    p.classList.add("ponto-dieta");
    p.innerHTML = '<i class="pv"></i><i class="pc"></i><i class="pf"></i>';
    return p;
  });
  const horas = DIFERENCA.dieta.map((h) => {
    const s = criar("span", "hora-dieta em-hora", r.camadaNotas, horaTexto(h));
    criar("i", "risco", s);
    s.style.setProperty("--h", h);
    return s;
  });
  const choques = Object.keys(DIFERENCA.choques).map(Number).map((h) => {
    const ret = criar("i", "choque-ret em-hora", r.camadaBarras);
    const traco = criar("i", "choque-traco em-hora", r.el);
    const pil = criar("span", "choque-pilula em-hora", r.camadaNotas, DIFERENCA.choques[h]);
    criar("i", "risco", pil);
    [ret, traco, pil].forEach((e) => e.style.setProperty("--h", h));
    return { h, ret, traco, pil, idx: DIFERENCA.dieta.indexOf(h), barra: DIFERENCA.choqueBarra[h] };
  });
  rotina.refeicoes.forEach((m) => {
    const n = r.addNota(m.k, m.h, horaTexto(m.h), m.nome);
    const a = DIFERENCA.ancora[m.k];
    if (a) n.classList.add(`ancora-${a}`);
  });
  const notas = [...r.notas.values()];
  // horas do eixo que ficam a menos de 1 h de uma refeição do plano saem no estado B
  const perto = r.horas.filter((s) => rotina.refeicoes.some((m) => Math.abs(m.h - parseFloat(s.style.getPropertyValue("--h"))) < 1));
  const riscos = [...horas, ...choques.map((c) => c.pil)];

  function medir() {
    r.medir();
    const W = r.el.clientWidth;
    if (!W) return;
    if (!vertical) { choques.forEach((c) => r.encostar(c.pil, W)); horas.forEach((s) => r.encostar(s, W)); return; }
    // em pé: o traço tracejado sai do fim da pílula e vai até a barra (ou para antes do nome dela)
    const py = parseFloat(getComputedStyle(r.el).getPropertyValue("--py")) || 16;
    choques.forEach((c) => {
      const x = 64 + c.pil.offsetWidth + 8;
      const y = 8 + (c.h - 6) * py;
      const b = r.barras.get(c.barra);
      let fim = W - 24 - 4;
      if (b?.rot) {
        const yr = 8 + (parseFloat(b.rot.style.getPropertyValue("--h")) - 6) * py;
        if (Math.abs(yr - y) < 14) fim = W - 32 - b.rot.offsetWidth - 8;
      }
      c.traco.style.setProperty("--x", `${x}px`);
      c.traco.style.setProperty("--w", `${Math.max(8, fim - x)}px`);
    });
  }

  // estado inicial (A sem choques ainda)
  gsap.set(pontos, { scale: 0.875 });
  gsap.set([...choques.map((c) => c.ret), ...choques.map((c) => c.traco), ...choques.map((c) => c.pil), ...notas, ...rastros, ...fantasmas], { autoAlpha: 0 });

  const desenho = vertical ? "scaleX" : "scaleY";
  const tl = gsap.timeline({ defaults: { ease: "none", immediateRender: false } });
  tl.set({}, {}, 1);
  choques.forEach((c, n) => {
    const t = T.choques[n];
    tl.fromTo(pontos[c.idx].querySelector(".pc"), { opacity: 0 }, { opacity: 1, duration: 0.03 }, t)
      .fromTo(horas[c.idx], { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.02 }, t)
      .fromTo(c.ret, { autoAlpha: 0, scaleY: 0 }, { autoAlpha: 1, scaleY: 1, duration: 0.04, ease: "power2.inOut" }, t)
      .fromTo(c.traco, { autoAlpha: 0, [desenho]: 0 }, { autoAlpha: 1, [desenho]: 1, duration: 0.04, ease: "power2.inOut" }, t + 0.02)
      .fromTo(c.pil, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.05, ease: "power3.out" }, t + 0.02);
  });
  // 0,36 a 0,40: os choques saem; os horários antigos ficam riscados enquanto os pontos andam
  const pilulasVisiveis = [...choques.map((c) => c.pil), ...horas.filter((_, i) => !choques.some((c) => c.idx === i))];
  tl.fromTo(choques.flatMap((c) => [c.ret, c.traco]), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.04 }, T.sai)
    .fromTo(choques.map((c) => pontos[c.idx].querySelector(".pc")), { opacity: 1 }, { opacity: 0, duration: 0.04 }, T.sai)
    .fromTo(riscos.map((s) => s.querySelector(".risco")), { scaleX: 0 }, { scaleX: 1, duration: 0.04, ease: "power2.inOut", stagger: 0.004 }, T.sai)
    .fromTo(pilulasVisiveis, { opacity: 1 }, { opacity: 0.55, duration: 0.04 }, T.sai + 0.02)
    .fromTo(fantasmas, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, T.sai + 0.02)
    .fromTo(rastros, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, T.desliza[0])
    // 0,60: os riscados, os lugares antigos e os rastros saem
    .fromTo(pilulasVisiveis, { autoAlpha: 0.55 }, { autoAlpha: 0, duration: 0.04 }, T.vira - 0.01)
    .fromTo([...fantasmas, ...rastros], { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.06 }, T.vira + 0.01)
    .fromTo(perto, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.04 }, T.vira);
  // os pontos de 10h e 22h chegam em cima do vizinho e somem; os outros viram refeição (oliva)
  const [d0, d1] = T.desliza, dur = d1 - d0;
  pontos.forEach((p, i) => {
    if (DIFERENCA.somem.includes(i)) tl.fromTo(p, { autoAlpha: 1 }, { autoAlpha: 0, duration: dur * 0.2 }, d1 - dur * 0.2);
    else tl.fromTo(p.querySelector(".pf"), { opacity: 0 }, { opacity: 1, duration: dur * 0.3 }, d1 - dur * 0.3)
      .fromTo(p, { scale: 0.875 }, { scale: 1, duration: dur * 0.3 }, d1 - dur * 0.3);
  });
  // 0,60 a 0,70: as notas das 4 refeições entram, com o motivo de cada horário
  tl.fromTo(notas, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.05, stagger: 0.025, ease: "power3.out" }, T.notas);

  // a hora de cada ponto vem do progresso da cena (não de um tween): nunca se perde num refresh
  const curva = gsap.parseEase("power2.inOut");
  function posicionar(prog) {
    const k = curva(Math.min(1, Math.max(0, (prog - d0) / dur)));
    pontos.forEach((p, i) => {
      const h0 = DIFERENCA.dieta[i], h = h0 + (DIFERENCA.destino[i] - h0) * k;
      p.style.setProperty("--h", h.toFixed(4));
      rastros[i].style.setProperty("--a", Math.min(h0, h).toFixed(4));
      rastros[i].style.setProperty("--b", Math.max(h0, h).toFixed(4));
    });
  }
  posicionar(0);

  return { r, vertical, pontos, horas, choques, notas, tl, medir, posicionar };
}

const cenaH = montarCena(secao.querySelector("[data-dif-h]"), "grande");
const cenaV = montarCena(secao.querySelector("[data-dif-v]"), "vertical");
const cenas = [cenaH, cenaV];
const medirTudo = () => { cenas.forEach((c) => c.medir()); posicionarIndicador(false); };
let esperaMedir = 0;
addEventListener("resize", () => { clearTimeout(esperaMedir); esperaMedir = setTimeout(medirTudo, 160); });
document.fonts?.ready.then(medirTudo);
requestAnimationFrame(medirTudo);

/* ------------------------------------------------------------------ seletor */
let estado = 0;
function posicionarIndicador(animar = true) {
  const b = botoes[estado];
  if (!b.offsetWidth) return;
  const alvo = { x: b.offsetLeft, width: b.offsetWidth };
  if (animar && !reduz) gsap.to(indicador, { ...alvo, duration: 0.6, ease: "power2.inOut", overwrite: true });
  else gsap.set(indicador, alvo);
}
function aplicarEstado(e) {
  if (e === estado) return;
  estado = e;
  botoes.forEach((b, i) => b.setAttribute("aria-pressed", String(i === e)));
  posicionarIndicador(true);
  gsap.to(dica, { autoAlpha: e ? 0 : 1, duration: 0.2, overwrite: true });
}

/* ------------------------------------------------------------------ movimento reduzido: as duas réguas paradas */
if (reduz) {
  palco.querySelector(".diferenca__controles").hidden = true;
  const titulo = (t) => { const p = criar("p", "rotulo diferenca__estado"); p.innerHTML = `<svg class="rotulo__marca" viewBox="0 0 24 8" aria-hidden="true"><use href="#marca" width="24" height="8"/></svg>${t}`; return p; };
  cartao.before(titulo("Dieta pronta"));
  cartao.after(legA);
  legA.style.marginTop = "24px";
  const cartaoB = criar("div", "regua-cartao");
  const hB = criar("div", "diferenca__regua", cartaoB), vB = criar("div", "diferenca__regua-v", cartaoB);
  legA.after(titulo("Plano da Cora"));
  legA.nextElementSibling.after(cartaoB);
  cartaoB.after(legB);
  legB.style.marginTop = "24px";
  const cenaBH = montarCena(hB, "grande"), cenaBV = montarCena(vB, "vertical");
  [...cenas, cenaBH, cenaBV].forEach((c) => pronta(gsap, c.r));
  [cenaH, cenaV].forEach((c) => { c.tl.progress(1).progress(0.34).pause(); c.posicionar(0.34); gsap.set(c.notas, { autoAlpha: 0 }); });
  [cenaBH, cenaBV].forEach((c) => { c.tl.progress(1).pause(); c.posicionar(1); });
  cenas.push(cenaBH, cenaBV);
  gsap.set([legA, legB], { autoAlpha: 1 });
  secao.querySelector(".diferenca__legendas").remove();
  window.__dia = Object.assign(window.__dia || {}, { diferenca: () => Nutri.rolarPara(secao) });
  marcarPronto("diferenca");
} else {
  /* ------------------------------------------------------------------ cena presa */
  const master = gsap.timeline({ paused: true, defaults: { ease: "none", immediateRender: false } });
  master.add(cenaH.tl, 0).add(cenaV.tl, 0);
  master.fromTo(legA, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.05, ease: "power3.out" }, T.legA)
    .fromTo(legA, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.03 }, T.sai)
    .fromTo(legM, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.04, ease: "power3.out" }, T.sai + 0.03)
    .fromTo(legM, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.03 }, T.legB - 0.02)
    .fromTo(legB, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.05, ease: "power3.out" }, T.legB)
    // legenda das cores: o choque sai (é o primeiro item, a borda direita não muda) e a refeição troca de cor
    .fromTo(corChoque, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.04 }, T.sai)
    .fromTo(corA, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.03 }, T.vira)
    .fromTo(corB, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, T.vira + 0.01)
    .set({}, {}, 1);
  gsap.set([legA, legM, legB, corB], { autoAlpha: 0 });
  let dicaFeita = false, pFeito = -1;
  // a cada quadro em que o progresso mudou (o ScrollTrigger move a timeline sem eventos num pulo)
  gsap.ticker.add(() => {
    const p = master.progress();
    if (p === pFeito) return;
    pFeito = p;
    cenaH.posicionar(p); cenaV.posicionar(p);
    aplicarEstado(p >= T.vira ? 1 : 0);
    if (!dicaFeita && p > 0.95) { dicaFeita = true; document.dispatchEvent(new CustomEvent("nutri:dica")); }
  });

  // entrada (uma vez): cabeça, depois barras que se desenham e os 6 pontos que saem de 6h
  const partesCabeca = [...cabeca.children].filter((e) => !e.matches("[data-linhas]"));
  gsap.set(partesCabeca, { autoAlpha: 0, y: 16 });
  const entradas = cenas.map((c) => desenhar(gsap, c.r, { pontos: true, notas: false }).pause(0));
  let entrou = false;
  function terminarEntrada() {
    if (entrou) return;
    entrou = true;
    const p = master.progress();
    entradas.forEach((e) => e.progress(1));
    gsap.set(partesCabeca, { autoAlpha: 1, y: 0 });
    master.progress(0).progress(p);
  }
  ScrollTrigger.create({ trigger: secao, start: "top 75%", once: true, onEnter: () => entrada(partesCabeca) });
  ScrollTrigger.create({
    trigger: secao, start: "top 55%", once: true,
    onEnter: () => {
      if (master.progress() > 0.3) return terminarEntrada();
      entradas.forEach((e) => e.eventCallback("onComplete", () => { const p = master.progress(); master.progress(0).progress(p); }).play());
      entrou = true;
    }
  });
  document.addEventListener("nutri:pulo", () => {
    ScrollTrigger.update();
    if (secao.getBoundingClientRect().top < innerHeight * 0.5 && !entrou) terminarEntrada();
  });

  let st = null;
  const mm = gsap.matchMedia();
  mm.add({ largo: "(min-width: 768px)", alto: "(min-height: 700px)", altoCel: "(min-height: 760px)" }, (ctx) => {
    const { largo, alto, altoCel } = ctx.conditions;
    secao.classList.add("is-presa");
    const cabe = (largo ? alto : altoCel) && grade.offsetHeight + 24 <= innerHeight;
    if (!cabe) secao.classList.remove("is-presa");
    st = ScrollTrigger.create({
      trigger: cabe ? secao : palco, pin: true, start: cabe ? "top top" : "center center",
      end: largo ? "+=120%" : "+=110%", scrub: 0.6, anticipatePin: 1, animation: master, invalidateOnRefresh: true
    });
    requestAnimationFrame(medirTudo);
    return () => { secao.classList.remove("is-presa"); st = null; };
  });

  function irPara(e) {
    if (!st) return;
    const y = st.start + (e ? 0.9 : 0.28) * (st.end - st.start);
    if (lenis) lenis.scrollTo(y, { duration: 1.2, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), force: true });
    else scrollTo({ top: y, behavior: "smooth" });
  }
  botoes.forEach((b) => b.addEventListener("click", () => irPara(+b.dataset.estado)));
  window.__dia = Object.assign(window.__dia || {}, { diferenca: (e) => irPara(e ? 1 : 0), diferencaST: () => st, diferencaTL: master });
  marcarPronto("diferenca");
}
