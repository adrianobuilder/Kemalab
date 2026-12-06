// A linha do dia: régua de 6h a 24h em HTML e CSS (só na seção A diferença). Toda posição é guardada em horas
// (--h, --a, --b) e o CSS converte em porcentagem. Deslizar um ponto = tween de --h.
import { horaTexto } from "./dados.js";

const INI = 6, FIM = 24, SPAN = FIM - INI;
const PADRAO = {
  // só 6h, 12h, 18h e 24h no eixo: as horas que importam são as das refeições
  grande:   { horas: [6, 12, 18, 24], marcas: "todas", cada: 6, rotulos: true },
  vertical: { horas: [6, 12, 18, 24], marcas: "todas", cada: 6, rotulos: true }
};

const criar = (pai, tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  pai && pai.append(e);
  return e;
};
const num = (el, v) => parseFloat(el.style.getPropertyValue(v));

export function montarRegua(el, op = {}) {
  const variante = op.variante || "grande";
  const cfg = { ...PADRAO[variante], ...op };
  el.classList.add("regua", `regua--${variante}`, `regua--${op.tema || "claro"}`);
  el.innerHTML = "";

  const camadaBarras = criar(el, "div", "regua__barras");
  const camadaRot = cfg.rotulos ? criar(el, "div", "regua__rotulos") : null;
  const eixo = criar(el, "i", "regua__eixo");
  const camadaMarcas = cfg.marcas ? criar(el, "div", "regua__marcas") : null;
  const camadaHoras = cfg.horas.length ? criar(el, "div", "regua__horas") : null;
  const camadaPontos = criar(el, "div", "regua__pontos");
  const camadaNotas = criar(el, "div", "regua__notas");
  [eixo, camadaMarcas, camadaHoras].forEach((x) => x && x.setAttribute("aria-hidden", "true"));
  el.querySelectorAll(":scope > div").forEach((d) => d.setAttribute("aria-hidden", "true"));

  const marcas = [];
  if (camadaMarcas) for (let h = INI; h <= FIM; h++) {
    const maior = (h - INI) % (cfg.cada || 3) === 0;
    if (cfg.marcas === "maiores" && !maior) continue;
    const m = criar(camadaMarcas, "i", maior ? "maior" : "");
    m.style.setProperty("--h", h);
    marcas.push(m);
  }
  const horas = (cfg.horas || []).map((h, i, arr) => {
    const s = criar(camadaHoras, "span", i === 0 ? "primeira" : i === arr.length - 1 ? "ultima" : "", horaTexto(h));
    s.style.setProperty("--h", h);
    if (op.horasCelular && !op.horasCelular.includes(h)) s.classList.add("so-largo");
    return s;
  });

  const barras = new Map(), pontos = new Map(), notas = new Map();

  function addBarra(d) {
    const b = criar(camadaBarras, "span", "regua__barra");
    b.dataset.chave = d.k; b.dataset.tipo = d.tipo || "trabalho";
    b.style.setProperty("--a", d.a); b.style.setProperty("--b", d.b);
    b.classList.toggle("aberto-ini", !!d.abertoIni);
    b.classList.toggle("aberto-fim", !!d.abertoFim);
    let rot = null;
    if (camadaRot && d.rot) {
      rot = criar(camadaRot, "b", "regua__rot", d.rot);
      rot.dataset.chave = d.k;
      rot.style.setProperty("--h", d.rotuloEm ?? (d.a + d.b) / 2);
    }
    const item = { el: b, rot, d };
    barras.set(d.k, item);
    return item;
  }
  function addPonto(k, h) {
    const p = criar(camadaPontos, "i", "regua__ponto");
    p.dataset.chave = k;
    p.dataset.alvo = h;
    p.style.setProperty("--h", h);
    pontos.set(k, p);
    return p;
  }
  function addNota(k, h, hora, nome) {
    const n = criar(camadaNotas, "span", "regua__nota");
    n.dataset.chave = k;
    n.style.setProperty("--h", h);
    n.innerHTML = `<b>${hora ?? horaTexto(h)}</b><span>${nome ?? ""}</span>`;
    notas.set(k, n);
    return n;
  }
  (op.barras || []).forEach(addBarra);
  (op.pontos || []).forEach((p) => addPonto(p.k, p.h));
  (op.notas || []).forEach((n) => addNota(n.k, n.h, n.hora, n.nome));

  // regra do rótulo (dentro ou acima da barra) e notas que encostam na borda
  function medir() {
    const vertical = variante === "vertical";
    const W = el.clientWidth;
    if (!W) return;
    barras.forEach(({ el: b, rot, d }) => {
      if (!rot) return;
      const a = d.a, bb = d.b;
      const hc = d.rotuloEm ?? (a + bb) / 2;
      rot.style.setProperty("--h", hc);
      if (vertical) { rot.classList.add("is-fora"); return; }
      const tw = rot.offsetWidth, bw = ((bb - a) / SPAN) * W;
      const dentro = bw >= tw + 12;
      rot.classList.toggle("is-dentro", dentro);
      rot.classList.toggle("is-fora", !dentro);
      let dx = 0;
      if (!dentro) {
        const x = ((hc - INI) / SPAN) * W;
        if (x - tw / 2 < 0) dx = tw / 2 - x;
        else if (x + tw / 2 > W) dx = W - (x + tw / 2);
      }
      rot.style.setProperty("--dx", `${dx.toFixed(1)}px`);
    });
    if (!vertical) notas.forEach((n) => encostar(n, W));
  }
  function encostar(n, W) {
    W = W || el.clientWidth;
    if (!W) return;
    const h = num(n, "--h"), tw = n.offsetWidth, x = ((h - INI) / SPAN) * W;
    // nota ancorada cresce para um lado só (ver DIFERENCA.ancora)
    const base = n.classList.contains("ancora-dir") ? -tw / 2 + 10 : n.classList.contains("ancora-esq") ? tw / 2 - 10 : 0;
    const esq = x - tw / 2 + base;
    let dx = base;
    if (esq < 0) dx = base - esq;
    else if (esq + tw > W) dx = base + W - (esq + tw);
    n.style.setProperty("--dx", `${dx.toFixed(1)}px`);
  }

  let espera = 0;
  const aoRedimensionar = () => { clearTimeout(espera); espera = setTimeout(medir, 150); };
  addEventListener("resize", aoRedimensionar);
  document.fonts?.ready.then(medir);
  requestAnimationFrame(medir);

  return { el, variante, eixo, marcas, horas, barras, pontos, notas, camadaBarras, camadaPontos, camadaNotas, camadaRot, addBarra, addPonto, addNota, medir, encostar };
}

// Desenho de entrada: eixo e barras crescem da esquerda (ou de cima), pontos saem de 6h
export function desenhar(gsap, r, { atraso = 0, pontos = true, notas = true } = {}) {
  const vertical = r.variante === "vertical";
  const eixoProp = vertical ? "scaleY" : "scaleX";
  const tl = gsap.timeline({ delay: atraso });
  tl.fromTo(r.eixo, { [eixoProp]: 0 }, { [eixoProp]: 1, duration: 0.9, ease: "power2.inOut" }, 0);
  if (r.marcas.length || r.horas.length) tl.fromTo([...r.marcas, ...r.horas], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, stagger: 0.03, ease: "none" }, 0.15);
  const barras = [...r.barras.values()].map((b) => b.el);
  if (barras.length) tl.fromTo(barras, { [eixoProp]: 0 }, { [eixoProp]: 1, duration: 0.9, ease: "power2.inOut", stagger: 0.06 }, 0.1);
  const rots = [...r.barras.values()].map((b) => b.rot).filter(Boolean);
  if (rots.length) tl.fromTo(rots, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, stagger: 0.05 }, 0.7);
  if (pontos && r.pontos.size) {
    const ps = [...r.pontos.values()];
    tl.fromTo(ps, { "--e": 0 }, { "--e": 1, duration: 0.8, ease: "power2.inOut", stagger: 0.05 }, 0.5)
      .fromTo(ps, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: "none", stagger: 0.05 }, 0.5);
  }
  if (notas && r.notas.size) tl.fromTo([...r.notas.values()], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 }, 1.1);
  return tl;
}

// Estado final, sem animação (movimento reduzido ou pulo)
export function pronta(gsap, r) {
  const vertical = r.variante === "vertical";
  gsap.set([r.eixo, ...[...r.barras.values()].map((b) => b.el)], { [vertical ? "scaleY" : "scaleX"]: 1 });
  gsap.set([...r.marcas, ...r.horas, ...[...r.barras.values()].map((b) => b.rot).filter(Boolean), ...r.pontos.values(), ...r.notas.values()], { autoAlpha: 1, y: 0 });
}
